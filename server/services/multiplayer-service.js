/* Player relationships, asynchronous arena and shared sect membership. */
'use strict';
const crypto = require('node:crypto');
const H = require('../../engine/game.js');
const C = require('../../engine/protocol/commands.js');
const { GameError } = require('../errors.js');
const { canonical, snapshot, assertStateSafe, seededRng } = require('./player-service.js');
const { ONLINE_GRACE_MS } = require('../presence-config.js');
const { loadPlayerState } = require('./player-state.js');

const DAY = 86400000, GIFT_CD = 60000;
const TUTORING = Object.freeze({ fee: 100, batches: 3, chance: .08, duration: 3600000 });
const TUTORING_ACTIONS = ['requestTutoring', 'acceptTutoring', 'declineTutoring', 'cancelTutoring'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIONS = { partner: ['gift', 'invite', 'accept', 'decline', 'cancel', 'cultivate', 'break', ...TUTORING_ACTIONS], arena: ['duel'] };
const fail = (message, code = 'GAME_RULE_VIOLATION') => { throw new GameError(code, message); };
const support = state => state.alchemySupport || { offer: null, boost: null, readyAt: 0 };
const isTutor = state => state.path === 'dan' || state.path === 'phap' && state.branch === 'dan';
const validOffer = (offer, learner, tutor, now) => !!offer && offer.tutorId === tutor.ownerId &&
  offer.tutorPlayerId === tutor.id && offer.learnerPlayerId === learner.id &&
  Number.isFinite(offer.at) && offer.at <= now && now < offer.at + TUTORING.duration;
const publicPerson = record => {
  const g = new H.Game(record.state);
  return { id: record.ownerId, playerId: record.id, name: record.name, gender: record.state.gender,
    realm: record.state.realm, stage: record.state.stage, path: record.state.path || '',
    power: Math.round(g.stats().CP), rating: record.state.social.pvp.rating };
};

class MultiplayerService {
  constructor({ repository, clock = Date.now, contentVersion = 'dev', onlineGraceMs = ONLINE_GRACE_MS } = {}) {
    if (typeof repository?.socialTransact !== 'function') throw Error('MultiplayerService cần socialTransact().');
    this.repo = repository; this.clock = clock; this.contentVersion = contentVersion; this.onlineGraceMs = onlineGraceMs;
  }

  read(ownerId, domain) {
    if (!['partner', 'arena', 'sect'].includes(domain)) fail('Mục giao du không hợp lệ.', 'INVALID_REQUEST');
    return this.#run(ownerId, domain, null);
  }

  async act(ownerId, domain, body) {
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.keys(body).some(k => !['action', 'id', 'requestId', 'playerId', 'targetPlayerId'].includes(k)) ||
        !ACTIONS[domain]?.includes(body.action) || typeof body.id !== 'string' || !UUID.test(body.id) ||
        typeof body.playerId !== 'string' || !UUID.test(body.playerId) ||
        typeof body.targetPlayerId !== 'string' || !UUID.test(body.targetPlayerId) ||
        typeof body.requestId !== 'string' || !/^[A-Za-z0-9_-]{8,128}$/.test(body.requestId))
      fail('Thao tác giao du không hợp lệ.', 'INVALID_REQUEST');
    return this.#run(ownerId, domain, { ...body, id: body.id.toLowerCase(),
      playerId: body.playerId.toLowerCase(), targetPlayerId: body.targetPlayerId.toLowerCase() });
  }

  async #run(ownerId, domain, body) {
    const requestedAt = this.clock(), fingerprint = body && crypto.createHash('sha256').update(canonical({ domain, ...body })).digest('hex');
    // Withdrawing my own offer must remain possible after a friend deletes,
    // replaces or blocks their character. Lock and save only the sender here.
    const cancellingTutoring = domain === 'partner' && body?.action === 'cancelTutoring';
    return this.repo.socialTransact(ownerId, cancellingTutoring ? null : body?.id || null, async tx => {
      const now = Math.max(requestedAt, this.clock());
      const mine = tx.records.get(ownerId);
      if (!mine) fail('Cần có đạo thân để giao du.', 'PLAYER_NOT_FOUND');
      if (body && mine.id !== body.playerId) fail('Đạo thân đã thay đổi, hãy tải lại Giao du.', 'PLAYER_NOT_FOUND');
      // Current authoritative saves already follow the schema. Normalizing at
      // wall time here would expire paused combat effects before sync shifts them.
      for (const rec of tx.records.values()) {
        rec.state = loadPlayerState(rec, now);
        rec.state.alchemySupport ||= { offer: null, boost: null, readyAt: 0 };
      }
      const game = new H.Game(mine.state);
      if (domain === 'sect') {
        if (game.isDead()) fail('Đạo thân đã tọa hóa.', 'PLAYER_DEAD');
        if (!mine.state.sect.joined) fail('Hãy gia nhập tông môn trước khi gặp đồng môn.');
      } else this.#feature(game);

      let result, replayed = false;
      // Check receipts before checking death/cooldowns: even a fatal duel must
      // be replayable if the network dropped its first successful response.
      const prior = body && await tx.receipt(body.requestId);
      if (prior) {
        if (prior.fingerprint !== fingerprint) fail('Mã giao dịch đã dùng cho thao tác khác.', 'REQUEST_ID_REUSED');
        if (prior.response.playerId !== mine.id) fail('Giao dịch thuộc đạo thân cũ.', 'REQUEST_ID_REUSED');
        result = prior.response.result; replayed = true;
      } else if (body) {
        if (game.isDead()) fail('Đạo thân đã tọa hóa.', 'PLAYER_DEAD');
        if (body.id === ownerId) fail('Không thể giao du với chính mình.');
        if (cancellingTutoring) result = await this.#cancelTutoring(tx, mine, body, now);
        else {
          const target = tx.records.get(body.id);
          if (!target) fail('Không tìm thấy đạo hữu này.', 'NOT_FOUND');
          if (target.id !== body.targetPlayerId) fail('Đạo thân đối phương đã thay đổi. Hãy làm mới danh sách.', 'NOT_FOUND');
          const otherGame = new H.Game(target.state);
          if (otherGame.isDead()) fail('Đối phương đã tọa hóa.', 'PLAYER_DEAD');
          this.#feature(otherGame);
          if (await tx.blocked(body.id)) fail('Không thể giao du với đạo hữu này.');
          if (domain === 'partner') {
            if (!(await tx.areFriends(body.id))) fail('Hai người cần là bạn bè trước khi giao du.');
            result = TUTORING_ACTIONS.includes(body.action)
              ? await this.#tutoring(tx, mine, target, body.action, now)
              : await this.#partner(tx, mine, target, body.action, now);
          } else result = await this.#duel(tx, mine, target, now);
        }
        await tx.addReceipt({ requestId: body.requestId, fingerprint,
          response: { playerId: mine.id, result }, expiresAt: now + 30 * DAY });
      }
      const data = domain === 'partner' ? await this.#partners(tx, mine, now)
        : domain === 'arena' ? { opponents: game.isDead() ? [] : await tx.opponents(mine.state.realm),
          history: await tx.history(), pvp: mine.state.social.pvp, readyAt: mine.state.social.pvp.lastAt + H.PVP_CD }
          : await tx.roster(mine.state.sect.id);
      return { protocolVersion: C.VERSION, schemaVersion: H.VERSION, contentVersion: this.contentVersion,
        serverTime: now, revision: mine.revision, playerId: mine.id, state: snapshot(mine.state),
        domain, data, result, replayed, died: new H.Game(mine.state).isDead() };
    }, { now: requestedAt });
  }

  #feature(game) {
    if (game.s.realm < H.FEATURES.social.realm) fail('Giao du mở ở ' + H.F.REALMS[H.FEATURES.social.realm] + '.');
  }

  async #save(tx, rec, now) {
    assertStateSafe(rec.state, 65536);
    rec.revision++;
    rec.schemaVersion = H.VERSION; rec.contentVersion = this.contentVersion;
    await tx.save(rec, now);
  }

  async #partners(tx, mine, now) {
    const contacts = (await tx.contacts()).map(({ record, bond }) => ({ ...publicPerson(record),
      affinity: bond?.affinity || 0,
      giftAt: (bond && (bond.playerA === mine.id ? bond.giftAtA : bond.giftAtB)) || 0,
      incoming: bond?.requestedBy === record.id && now < bond.requestedAt + DAY,
      outgoing: bond?.requestedBy === mine.id && now < bond.requestedAt + DAY,
      requestExpiresAt: bond?.requestedBy ? bond.requestedAt + DAY : 0,
      partnered: !!record.state.social.partner,
      bindCost: H.giftCost({ realm: record.state.realm }) * H.PARTNER.bindMult,
      giftCost: H.giftCost({ realm: record.state.realm }),
      tutor: isTutor(record.state),
      incomingTutoring: isTutor(mine.state) && validOffer(support(record.state).offer, record, mine, now),
      outgoingTutoring: validOffer(support(mine.state).offer, mine, record, now)
    }));
    return { partner: mine.state.social.partner, rebindAt: mine.state.social.partnerRebindAt,
      tutoring: { ...support(mine.state), ...TUTORING },
      contacts, rules: { minAffinity: H.PARTNER.minAffinity, giftCooldown: GIFT_CD,
        cultivateCooldown: H.PARTNER.songTuCd, rebindCooldown: H.PARTNER.rebindCd } };
  }

  async #cancelTutoring(tx, mine, body, now) {
    const state = mine.state.alchemySupport, offer = state.offer;
    if (!offer || offer.tutorId !== body.id || offer.tutorPlayerId !== body.targetPlayerId ||
        offer.learnerPlayerId !== mine.id) fail('Không có lời nhờ luyện đan này.');
    state.offer = null;
    await this.#save(tx, mine, now);
    return { action: 'cancelTutoring' };
  }

  async #tutoring(tx, mine, other, action, now) {
    const learner = action === 'requestTutoring' ? mine : other;
    const tutor = learner === mine ? other : mine;
    const state = learner.state.alchemySupport;
    if (action === 'requestTutoring') {
      if (!isTutor(tutor.state)) fail('Chỉ Đan tu mới nhận hỗ trợ luyện đan.');
      if (state.offer && now < state.offer.at + TUTORING.duration) fail('Đã có lời nhờ đang chờ trả lời.');
      if (state.boost?.remaining > 0) fail('Hãy dùng hết số mẻ đang được hỗ trợ trước.');
      if (now < state.readyAt) fail('Lần hỗ trợ trước còn điều tức một giờ.');
      if (learner.state.stone < TUTORING.fee) fail('Không đủ linh thạch trả phí hỗ trợ.');
      state.offer = { tutorId: tutor.ownerId, tutorPlayerId: tutor.id, learnerPlayerId: learner.id, at: now };
      await this.#save(tx, learner, now);
      return { action, fee: TUTORING.fee, expiresAt: now + TUTORING.duration };
    }
    if (!isTutor(tutor.state)) fail('Chỉ Đan tu được nhờ mới có thể trả lời.');
    if (!validOffer(state.offer, learner, tutor, now)) fail('Không có lời nhờ luyện đan còn hiệu lực.');
    if (action === 'declineTutoring') {
      state.offer = null;
      await this.#save(tx, learner, now);
      return { action };
    }
    if (state.boost?.remaining > 0) fail('Đạo hữu đã có hỗ trợ luyện đan.');
    if (now < state.readyAt) fail('Đạo hữu còn điều tức sau lần hỗ trợ trước.');
    if (learner.state.stone < TUTORING.fee) fail('Đạo hữu không còn đủ linh thạch trả phí hỗ trợ.');
    if (!Number.isFinite(tutor.state.stone + TUTORING.fee) || tutor.state.stone + TUTORING.fee > 1e100)
      fail('Linh thạch của Đan tu đã đạt giới hạn.');
    learner.state.stone -= TUTORING.fee;
    tutor.state.stone += TUTORING.fee;
    state.offer = null;
    state.boost = { remaining: TUTORING.batches, tutorPlayerId: tutor.id, tutorName: tutor.name };
    state.readyAt = now + TUTORING.duration;
    new H.Game(learner.state).log(tutor.name + ' hỗ trợ canh lửa ' + TUTORING.batches + ' mẻ; phí ' + TUTORING.fee + ' linh thạch.');
    new H.Game(tutor.state).log('Nhận hỗ trợ luyện đan cho ' + learner.name + ' · +' + TUTORING.fee + ' linh thạch.');
    await this.#save(tx, learner, now);
    await this.#save(tx, tutor, now);
    return { action, fee: TUTORING.fee, batches: TUTORING.batches, chance: TUTORING.chance, learner: learner.name };
  }

  async #partner(tx, mine, other, action, now) {
    const a = mine.state.social, b = other.state.social;
    let bond = await tx.relationship(other.id);
    if (!bond) {
      const [playerA, playerB] = [mine.id, other.id].sort();
      bond = { playerA, playerB, affinity: 0, giftAtA: 0, giftAtB: 0, requestedBy: null, requestedAt: 0 };
    }
    const together = a.partner?.kind === 'player' && a.partner.playerId === other.id && b.partner?.playerId === mine.id;
    let result = { action };
    if (action === 'gift') {
      const key = bond.playerA === mine.id ? 'giftAtA' : 'giftAtB';
      if (bond[key] && now < bond[key] + GIFT_CD) fail('Vừa tặng lễ, hãy chờ điều tức một phút.');
      if (bond.affinity >= 100) fail('Tình nghĩa đã viên mãn.');
      const g = new H.Game(mine.state), cost = H.giftCost({ realm: other.state.realm });
      if (mine.state.stone < cost) fail('Không đủ linh thạch để tặng lễ.');
      g.spend(cost);
      bond.affinity = Math.min(100, bond.affinity + Math.floor(10 * (1 + H.PAVILION.bonus(mine.state.pavilion?.tuongMao))));
      bond[key] = now;
      if (together) { a.partner.affinity = b.partner.affinity = bond.affinity; await this.#save(tx, other, now); }
      await this.#save(tx, mine, now);
      result = { action, affinity: bond.affinity, cost };
    } else if (action === 'invite' || action === 'accept') {
      if (action === 'accept' && (bond.requestedBy !== other.id || now >= bond.requestedAt + DAY))
        fail('Không có lời mời kết duyên còn hiệu lực.');
      if (a.partner || b.partner) fail('Một trong hai người đã có đạo lữ.');
      if (now < Math.max(a.partnerRebindAt, b.partnerRebindAt)) fail('Vừa ly duyên, hãy chờ đạo tâm bình ổn.');
      if (bond.affinity < H.PARTNER.minAffinity) fail('Cần tình nghĩa từ ' + H.PARTNER.minAffinity + ' để kết duyên.');
      if (action === 'invite') {
        if (bond.requestedBy && now < bond.requestedAt + DAY) fail('Đã có lời mời kết duyên, hãy phản hồi lời mời đó.');
        bond.requestedBy = mine.id; bond.requestedAt = now;
      } else {
        if (bond.requestedBy !== other.id || now >= bond.requestedAt + DAY) fail('Không có lời mời kết duyên còn hiệu lực.');
        const costA = H.giftCost({ realm: other.state.realm }) * H.PARTNER.bindMult;
        const costB = H.giftCost({ realm: mine.state.realm }) * H.PARTNER.bindMult;
        if (mine.state.stone < costA || other.state.stone < costB) fail('Một trong hai người không đủ linh thạch làm lễ kết duyên.');
        mine.state.stone -= costA; other.state.stone -= costB;
        const partner = rec => ({ kind: 'player', id: rec.ownerId, playerId: rec.id, name: rec.name,
          gender: rec.state.gender, realm: rec.state.realm, path: rec.state.path || '',
          affinity: bond.affinity, since: now, songTuAt: 0, sessions: 0 });
        a.partner = partner(other); b.partner = partner(mine);
        bond.requestedBy = null; bond.requestedAt = 0;
        await this.#save(tx, other, now); await this.#save(tx, mine, now);
      }
    } else if (action === 'decline' || action === 'cancel') {
      if (bond.requestedBy !== (action === 'cancel' ? mine.id : other.id)) fail('Lời mời không còn tồn tại.');
      bond.requestedBy = null; bond.requestedAt = 0;
    } else {
      if (!together) fail('Hai người chưa kết duyên.');
      if (action === 'cultivate') {
        if (now < Math.max(a.partner.songTuAt, b.partner.songTuAt)) fail('Đạo lữ đang điều tức, hãy chờ thêm.');
        const ga = new H.Game(mine.state), gb = new H.Game(other.state);
        if (mine.state.qi >= ga.need() && other.state.qi >= gb.need()) fail('Tu vi cả hai đã đầy.');
        const gain = ga.gainExp(ga.discussGain() * H.PARTNER.songTuMult * (1 + bond.affinity / 100));
        const otherGain = gb.gainExp(gb.discussGain() * H.PARTNER.songTuMult * (1 + bond.affinity / 100));
        bond.affinity = Math.min(100, bond.affinity + 1);
        const sessions = Math.max(a.partner.sessions, b.partner.sessions) + 1;
        for (const p of [a.partner, b.partner]) Object.assign(p, { songTuAt: now + H.PARTNER.songTuCd, sessions, affinity: bond.affinity });
        result = { action, gain, otherGain, affinity: bond.affinity, songTuAt: now + H.PARTNER.songTuCd };
      } else {
        a.partner = b.partner = null;
        a.partnerRebindAt = b.partnerRebindAt = now + H.PARTNER.rebindCd;
        bond.affinity = Math.min(bond.affinity, H.PARTNER.breakAffinity);
        result = { action, affinity: bond.affinity, rebindAt: a.partnerRebindAt };
      }
      await this.#save(tx, other, now); await this.#save(tx, mine, now);
    }
    await tx.saveRelationship(bond);
    return result;
  }

  async #duel(tx, mine, other, now) {
    if (mine.state.realm !== other.state.realm) fail('Chỉ có thể khiêu chiến người cùng cảnh giới.');
    const conflict = C.activityConflict(mine.state, 'duel');
    if (conflict) fail(conflict);
    if (mine.state.exploration?.active || mine.state.dungeon?.active || mine.state.dungeon?.run || mine.state.tribulation?.active)
      fail('Hãy kết thúc giao chiến hoặc thử thách hiện tại trước khi lên Sinh Tử Đài.');
    now = Math.max(now, mine.lastSeenAt, mine.state.lastUpdate);
    const rng = seededRng(mine.rngSeed, mine.rngCounter), game = new H.Game(mine.state, rng);
    game.advance(now, !!mine.state.presencePaused || now - mine.lastSeenAt > this.onlineGraceMs);
    mine.state.presencePaused = false; mine.lastSeenAt = now;
    if (game.isDead()) {
      mine.rngCounter = rng.counter();
      await this.#save(tx,mine,now);
      return { canceled: true, died: true, win: false, delta: 0, opponent: publicPerson(other),
        message: 'Đạo thân đã tọa hóa khi cập nhật tiến trình; trận đấu chưa bắt đầu.' };
    }
    const pvp = mine.state.social.pvp;
    if (now < pvp.lastAt + H.PVP_CD) fail('Cần điều tức trước khi tái đấu.');
    const my = game.stats().CP, power = new H.Game(other.state).stats().CP;
    const win = rng() < H.F.win_probability(my, power, 3);
    const delta = win ? 18 + Math.floor(rng() * 8) : -(12 + Math.floor(rng() * 8));
    pvp.mode = 'players'; pvp.rating = Math.max(0, Math.min(5000, pvp.rating + delta));
    pvp.best = Math.max(pvp.best, pvp.rating); pvp.lastAt = now;
    if (win) { pvp.wins++; pvp.streak++; } else { pvp.losses++; pvp.streak = 0; }
    const reward = win ? Math.max(1, Math.round(H.F.loot_linh_thach(mine.state.realm, 'tinh anh') * 2)) : 0;
    const exp = win ? game.gainExp(Math.max(1, game.need() * .01)) : 0;
    mine.state.stone += reward;
    if (!win) { mine.state.hp = 0; if (!game.guardianSave(now)) game.markDeath('pvp', now); }
    mine.rngCounter = rng.counter();
    const result = { win, died: game.isDead(), delta, rating: pvp.rating, best: pvp.best, reward, exp,
      my, power, opponent: publicPerson(other) };
    await this.#save(tx, mine, now);
    await tx.addMatch({ id: crypto.randomUUID(), challengerId: mine.id, defenderId: other.id,
      at: now, result });
    return result;
  }
}

module.exports = { MultiplayerService, GIFT_CD };
