/* AuctionService — server-authoritative player auctions with transactional escrow. */
'use strict';

const crypto = require('node:crypto');
const H = require('../../engine/game.js');
const { loadPlayerState } = require('./player-state.js');
const C = require('../../engine/protocol/commands.js');
const { GameError } = require('../errors.js');
const { snapshot, assertStateSafe, canonical } = require('./player-service.js');

const DURATION_MS = 60 * 60 * 1000;
const MIN_BID_RATE = 0.05;
const MAX_PRICE = 1_000_000_000_000;
const MAX_OPEN_PER_OWNER = 1;
const SETTLE_BATCH = 25;
const RECEIPT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const REQUEST_ID = /^[A-Za-z0-9_-]{8,128}$/;
const isPlain = v => !!v && typeof v === 'object' && !Array.isArray(v) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(v));

function onlyKeys(body, allowed) {
  if (!isPlain(body) || Object.keys(body).some(k => !allowed.includes(k)))
    throw new GameError('INVALID_REQUEST', 'Yêu cầu đấu giá không hợp lệ.');
}

function validPrice(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= MAX_PRICE;
}

function nextBid(lot) {
  if (!lot.leaderOwner) return lot.startingBid;
  return lot.currentBid + Math.max(1, Math.ceil(lot.currentBid * MIN_BID_RATE));
}

class AuctionService {
  constructor({ repository, clock = Date.now, contentVersion = 'dev', receiptTtlMs = RECEIPT_TTL_MS } = {}) {
    if (!repository || typeof repository.accountTransact !== 'function')
      throw Error('AuctionService cần PlayerRepository.accountTransact().');
    this.repo = repository;
    this.clock = clock;
    this.contentVersion = contentVersion;
    this.receiptTtlMs = receiptTtlMs;
  }

  async list(ownerId) {
    const requestedAt = this.clock();
    return this.repo.accountTransact(ownerId, async tx => {
      let now = this.clock();
      await this.#settleExpired(tx, now);
      now = this.clock();
      const lots = await tx.auction.open(now, 100);
      const player = tx.player;
      const state = player ? loadPlayerState(player, now) : null;
      return { value: this.#envelope(now, state, player?.revision ?? null, lots, ownerId) };
    }, { now: requestedAt });
  }

  async act(ownerId, body) {
    onlyKeys(body, ['action', 'requestId', 'code', 'startingBid', 'lotId', 'amount']);
    if (!['create', 'bid', 'cancel'].includes(body.action) ||
        typeof body.requestId !== 'string' || !REQUEST_ID.test(body.requestId))
      throw new GameError('INVALID_REQUEST', 'Thao tác hoặc mã giao dịch đấu giá không hợp lệ.');
    if (body.action === 'create' && (typeof body.code !== 'string' || !validPrice(body.startingBid)))
      throw new GameError('INVALID_REQUEST', 'Vật phẩm hoặc giá khởi điểm không hợp lệ.');
    if ((body.action === 'bid' || body.action === 'cancel') &&
        (typeof body.lotId !== 'string' || body.lotId.length > 64))
      throw new GameError('INVALID_REQUEST', 'Mã lô đấu giá không hợp lệ.');
    if (body.action === 'bid' && !validPrice(body.amount))
      throw new GameError('INVALID_REQUEST', 'Giá trả không hợp lệ.');
    if (body.action !== 'create' && (body.code !== undefined || body.startingBid !== undefined) ||
        body.action !== 'bid' && body.amount !== undefined ||
        body.action === 'create' && body.lotId !== undefined ||
        body.action === 'bid' && body.lotId === undefined ||
        body.action === 'cancel' && body.amount !== undefined)
      throw new GameError('INVALID_REQUEST', 'Các trường gửi lên không khớp thao tác đấu giá.');

    const requestedAt = this.clock();
    const fingerprint = crypto.createHash('sha256').update(canonical(body)).digest('hex');
    return this.repo.accountTransact(ownerId, async tx => {
      let now = this.clock();
      await this.#settleExpired(tx, now);
      now = this.clock();
      const prior = await tx.receipt(body.requestId);
      const player = tx.player;
      const state = player ? loadPlayerState(player, now) : null;
      if (prior) {
        if (prior.fingerprint !== fingerprint)
          throw new GameError('REQUEST_ID_REUSED', 'Mã giao dịch này đã dùng cho thao tác khác.');
        const lots = await tx.auction.open(now, 100);
        return { value: this.#envelope(now, state, player?.revision ?? null, lots, ownerId, prior.response?.result, true) };
      }

      let result, changed = false;
      if (body.action === 'create') {
        const game = this.#requireLivingPlayer(player, state, now);
        if (await tx.auction.openCount(ownerId) >= MAX_OPEN_PER_OWNER)
          throw new GameError('GAME_RULE_VIOLATION', 'Bạn đã có một lô đấu giá đang mở.');
        const item = H.item(body.code);
        if (!item || item.kind !== 'EQ' || item.tier !== state.realm ||
            (item.bodyOnly && !game.isBody()))
          throw new GameError('GAME_RULE_VIOLATION', 'Chỉ có thể ký gửi pháp bảo cùng cảnh giới.');
        if (state.equipment.includes(body.code))
          throw new GameError('GAME_RULE_VIOLATION', 'Hãy tháo pháp bảo trước khi ký gửi.');
        game.take(body.code);
        const lot = {
          id: crypto.randomUUID(), sellerOwner: ownerId, sellerName: player.name,
          itemCode: body.code, realm: state.realm, startingBid: body.startingBid,
          currentBid: body.startingBid, leaderOwner: null, bidCount: 0,
          createdAt: now, endsAt: now + DURATION_MS, status: 'open', settledAt: null
        };
        await tx.auction.insert(lot);
        result = { action: 'create', lotId: lot.id, startingBid: lot.startingBid, endsAt: lot.endsAt };
        changed = true;
      } else {
        const lot = await tx.auction.getForUpdate(body.lotId);
        // A queued request must recheck expiry after acquiring the lot lock.
        now = this.clock();
        if (!lot) throw new GameError('NOT_FOUND', 'Lô đấu giá không còn mở.');
        if (lot.status === 'open' && now >= lot.endsAt)
          await this.#settleLots(tx, [lot], now);
        if (lot.status !== 'open') {
          if (lot.endsAt > now || !['sold', 'returned'].includes(lot.status))
            throw new GameError('NOT_FOUND', 'Lô đấu giá không còn mở.');
          result = { action: 'expired', lotId: lot.id, message: 'Phiên đấu giá đã kết thúc; kết quả đã được gửi qua hộp thư.' };
        } else if (body.action === 'bid') {
          const game = this.#requireLivingPlayer(player, state, now);
          if (lot.sellerOwner === ownerId) throw new GameError('GAME_RULE_VIOLATION', 'Không thể trả giá cho lô của mình.');
          if (state.realm !== lot.realm) throw new GameError('GAME_RULE_VIOLATION', 'Chỉ người cùng cảnh giới mới trả giá được.');
          const item = H.item(lot.itemCode);
          if (!item || (item.bodyOnly && !game.isBody()))
            throw new GameError('GAME_RULE_VIOLATION', 'Pháp bảo này không phù hợp với đạo thể của bạn.');
          const minimum = nextBid(lot);
          if (body.amount < minimum)
            throw new GameError('GAME_RULE_VIOLATION', 'Giá trả tiếp theo phải từ ' + minimum + ' linh thạch.');
          const sameLeader = lot.leaderOwner === ownerId;
          const charge = body.amount - (sameLeader ? lot.currentBid : 0);
          game.spend(charge);
          if (lot.leaderOwner && !sameLeader) {
            await this.#mail(tx, lot.leaderOwner, now, 'Hoàn linh thạch đấu giá',
              'Bạn đã bị vượt giá ở ' + item.name + '. Toàn bộ số linh thạch giữ cho giá cũ được hoàn lại.',
              { stone: lot.currentBid, items: {} });
          }
          lot.currentBid = body.amount;
          lot.leaderOwner = ownerId;
          lot.bidCount++;
          await tx.auction.update(lot);
          result = { action: 'bid', lotId: lot.id, amount: body.amount, charged: charge, nextBid: nextBid(lot) };
          changed = true;
        } else {
          if (lot.sellerOwner !== ownerId) throw new GameError('FORBIDDEN', 'Chỉ người đăng lô mới được hủy.');
          if (lot.leaderOwner) throw new GameError('GAME_RULE_VIOLATION', 'Lô đã có người trả giá, không thể hủy.');
          lot.status = 'cancelled';
          lot.settledAt = now;
          await tx.auction.update(lot);
          const item = H.item(lot.itemCode);
          await this.#mail(tx, ownerId, now, 'Đấu giá đã hủy',
            'Pháp bảo ký gửi được trả lại vì bạn đã hủy lô đấu giá.', { stone: 0, items: { [lot.itemCode]: 1 } });
          result = { action: 'cancel', lotId: lot.id, itemName: item?.name || lot.itemCode };
        }
      }

      let save;
      if (changed) {
        assertStateSafe(state, 65536);
        save = {
          state, revision: player.revision + 1, rngCounter: player.rngCounter,
          schemaVersion: H.VERSION, contentVersion: this.contentVersion
        };
      }
      const lots = await tx.auction.open(now, 100);
      const value = this.#envelope(now, state, save?.revision ?? player?.revision ?? null, lots, ownerId, result);
      return {
        ...(save ? { save } : {}),
        receipt: {
          requestId: body.requestId, fingerprint, revision: save?.revision ?? player?.revision ?? 0,
          response: { result }, expiresAt: now + this.receiptTtlMs
        },
        value
      };
    }, { now: requestedAt });
  }

  #requireLivingPlayer(player, state, now) {
    if (!player || !state) throw new GameError('PLAYER_NOT_FOUND', 'Cần có đạo thân để tham gia đấu giá.');
    const game = new H.Game(state);
    if (game.isDead()) throw new GameError('PLAYER_DEAD', 'Đạo thân đã tọa hóa; hãy trở về Khởi Nguyên.');
    return game;
  }

  async #settleExpired(tx, now) {
    const lots = await tx.auction.expired(now, SETTLE_BATCH);
    await this.#settleLots(tx, lots, this.clock());
  }

  async #settleLots(tx, lots, now) {
    if (!lots.length) return;
    const deliveries = [];
    for (const lot of lots) {
      const item = H.item(lot.itemCode);
      if (lot.leaderOwner) {
        deliveries.push(this.#delivery(lot.leaderOwner, now, 'Thắng đấu giá',
          'Bạn đã thắng lô ' + (item?.name || lot.itemCode) + '. Pháp bảo được gửi kèm thư.',
          { stone: 0, items: { [lot.itemCode]: 1 } }));
        deliveries.push(this.#delivery(lot.sellerOwner, now, 'Bán pháp bảo thành công',
          'Lô ' + (item?.name || lot.itemCode) + ' đã kết thúc. Linh thạch được gửi kèm thư.',
          { stone: lot.currentBid, items: {} }));
        lot.status = 'sold';
      } else {
        deliveries.push(this.#delivery(lot.sellerOwner, now, 'Đấu giá không có người mua',
          'Phiên đấu giá đã kết thúc mà không có người trả giá. Pháp bảo được gửi lại qua thư.',
          { stone: 0, items: { [lot.itemCode]: 1 } }));
        lot.status = 'returned';
      }
      lot.settledAt = now;
    }
    await tx.auction.settle(lots, deliveries);
  }

  #delivery(ownerId, now, title, body, attachments) {
    return {
      id: crypto.randomUUID(), ownerId, seedKey: null, kind: 'event', title, body,
      attachments, createdAt: now, expiresAt: null
    };
  }

  async #mail(tx, ownerId, now, title, body, attachments) {
    await tx.mail.insertFor(ownerId, [this.#delivery(ownerId, now, title, body, attachments)]);
  }

  #envelope(now, state, revision, lots, ownerId, result, replayed = false) {
    const out = {
      protocolVersion: C.VERSION, schemaVersion: H.VERSION, contentVersion: this.contentVersion,
      serverTime: now, revision, lots: lots.map(lot => ({
        id: lot.id, sellerName: lot.sellerName, itemCode: lot.itemCode,
        itemName: H.item(lot.itemCode)?.name || lot.itemCode, realm: lot.realm,
        startingBid: lot.startingBid, currentBid: lot.currentBid,
        nextBid: nextBid(lot), bidCount: lot.bidCount, createdAt: lot.createdAt,
        endsAt: lot.endsAt, sellerYou: lot.sellerOwner === ownerId,
        leadingYou: lot.leaderOwner === ownerId
      }))
    };
    if (state) out.state = snapshot(state);
    if (result !== undefined) out.result = result;
    if (replayed) out.replayed = true;
    return out;
  }
}

module.exports = { AuctionService, DURATION_MS, MIN_BID_RATE, MAX_PRICE, nextBid };
