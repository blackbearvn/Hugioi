/* Đấu giá người chơi: giữ đồ/tiền trong server và quyết toán đúng một lần. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const { MemoryPlayers } = require('./helpers/memory-players.js');
const { PlayerService } = require('../server/services/player-service.js');
const { DailyService } = require('../server/services/daily-service.js');
const { AuctionService } = require('../server/services/auction-service.js');

const EQ = H.ITEMS.find(x => x.kind === 'EQ' && x.tier === 0).code;

async function fixture() {
  const repo = new MemoryPlayers(), clock = { now: 1_800_000_000_000 };
  const players = new PlayerService({ repository: repo, clock: () => clock.now, contentVersion: 'test', onError: e => { throw e; } });
  const daily = new DailyService({ repository: repo, playerService: players, clock: () => clock.now, contentVersion: 'test' });
  const auction = new AuctionService({ repository: repo, clock: () => clock.now });
  let serial = 0;
  async function create(ownerId, { realm = 0, items = {} } = {}) {
    const ticket = await players.previewCreation(ownerId);
    const made = await players.createPlayer(ownerId, { ticketId: ticket.ticketId, name: 'Hữu ' + (++serial), gender: 'nu', talent: { ngoTinh: 8 } });
    const rec = await repo.get(made.playerId);
    await repo.transact(rec.id, async () => {
      const state = structuredClone(rec.state);
      state.stone = 100_000;
      state.realm = realm;
      state.bag[EQ] = 2;
      Object.assign(state.bag, items);
      state.equipment = [];
      return { save: { state, revision: rec.revision + 1, rngCounter: rec.rngCounter, lastSeenAt: clock.now, schemaVersion: rec.schemaVersion, contentVersion: 'test' } };
    });
    return { ownerId, id: made.playerId };
  }
  return { repo, clock, auction, daily, create };
}

for (const variant of [1, 2]) for (const ending of ['cancel', 'unsold', 'sold']) {
  test(`đấu giá ${ending} giữ nguyên phẩm chất và dòng phụ ${variant} tới khi nhận thư`, async () => {
    const t = await fixture(), code = 'EQ-DL-001@4~' + variant;
    const seller = await t.create('variant-seller', { realm: 2, items: { [code]: 1 } });
    const buyer = await t.create('variant-buyer', { realm: 2 });
    const lot = (await t.auction.act(seller.ownerId, {
      action: 'create', requestId: 'variant-create-01', code, startingBid: 100
    })).lots[0];
    assert.equal(lot.itemCode, code);
    assert.equal((await t.repo.get(seller.id)).state.bag[code] || 0, 0);
    if (ending === 'cancel') {
      await t.auction.act(seller.ownerId, { action: 'cancel', requestId: 'variant-cancel-01', lotId: lot.id });
    } else {
      if (ending === 'sold') await t.auction.act(buyer.ownerId, {
        action: 'bid', requestId: 'variant-bid-001', lotId: lot.id, amount: 100
      });
      t.clock.now += 3600000;
      await t.auction.list(seller.ownerId);
    }
    const recipient = ending === 'sold' ? buyer : seller;
    const mail = (await t.daily.mail(recipient.ownerId)).mail.items.find(m =>
      m.attachments.items.some(i => i.key === code));
    assert.ok(mail, 'thư phải chứa đúng biến thể đã ký gửi');
    await t.daily.claimMail(recipient.ownerId, { requestId: 'variant-claim-01', mailId: mail.id });
    const state = (await t.repo.get(recipient.id)).state;
    assert.equal(state.bag[code], 1);
    assert.equal(state.bag['EQ-DL-001'] || 0, 0);
  });
}

test('đăng lô giữ đúng một pháp bảo và trả lại toàn bộ đồ khi không có giá', async () => {
  const t = await fixture(), seller = await t.create('seller');
  const before = await t.repo.get(seller.id);
  const created = await t.auction.act(seller.ownerId, { action: 'create', requestId: 'auction-create-01', code: EQ, startingBid: 100 });
  assert.equal(created.result.startingBid, 100);
  assert.equal(created.lots[0].sellerName, before.name);
  assert.equal((await t.repo.get(seller.id)).state.bag[EQ], 1);

  t.clock.now += 60 * 60 * 1000;
  await t.auction.list(seller.ownerId);
  const mail = (await t.daily.mail(seller.ownerId)).mail.items.find(m => m.title.includes('Đấu giá') && m.attachments.items.some(i => i.key === EQ));
  assert.ok(mail, 'lô hết hạn không giá trả vật phẩm qua thư');
  await t.daily.claimMail(seller.ownerId, { requestId: 'auction-mail-001', mailId: mail.id });
  assert.equal((await t.repo.get(seller.id)).state.bag[EQ], 2);
  await t.auction.list(seller.ownerId);
  assert.equal((await t.daily.mail(seller.ownerId)).mail.items.filter(m => m.id === mail.id).length, 1);
});

test('trả giá cạnh tranh giữ tiền, hoàn người bị vượt và giao tiền/đồ một lần', async () => {
  const t = await fixture(), seller = await t.create('seller'), first = await t.create('first'), winner = await t.create('winner');
  const lot = (await t.auction.act(seller.ownerId, { action: 'create', requestId: 'auction-create-02', code: EQ, startingBid: 1000 })).lots[0];
  const firstBefore = (await t.repo.get(first.id)).state.stone;
  const winnerItemsBefore = (await t.repo.get(winner.id)).state.bag[EQ] || 0;
  await t.auction.act(first.ownerId, { action: 'bid', requestId: 'auction-bid-001', lotId: lot.id, amount: 1000 });
  assert.equal((await t.repo.get(first.id)).state.stone, firstBefore - 1000);
  await assert.rejects(t.auction.act(first.ownerId, { action: 'bid', requestId: 'auction-bid-002', lotId: lot.id, amount: 1000 }), /giá|tối thiểu|1050/i);

  const winnerBefore = (await t.repo.get(winner.id)).state.stone;
  await t.auction.act(winner.ownerId, { action: 'bid', requestId: 'auction-bid-003', lotId: lot.id, amount: 1050 });
  assert.equal((await t.repo.get(winner.id)).state.stone, winnerBefore - 1050);
  const refund = (await t.daily.mail(first.ownerId)).mail.items.find(m => m.title.toLocaleLowerCase('vi').includes('hoàn') && m.attachments.stone === 1000);
  assert.ok(refund, 'người bị vượt giá nhận lại linh thạch');
  await t.daily.claimMail(first.ownerId, { requestId: 'auction-refund-001', mailId: refund.id });
  assert.equal((await t.repo.get(first.id)).state.stone, firstBefore);

  t.clock.now += 60 * 60 * 1000;
  await t.auction.list(seller.ownerId);
  const winnerMail = (await t.daily.mail(winner.ownerId)).mail.items.find(m => m.attachments.items.some(i => i.key === EQ));
  const sellerMail = (await t.daily.mail(seller.ownerId)).mail.items.find(m => m.attachments.stone === 1050);
  assert.ok(winnerMail && sellerMail);
  await t.daily.claimMail(winner.ownerId, { requestId: 'auction-winner-mail', mailId: winnerMail.id });
  await t.daily.claimMail(seller.ownerId, { requestId: 'auction-seller-mail', mailId: sellerMail.id });
  assert.equal((await t.repo.get(winner.id)).state.bag[EQ], winnerItemsBefore + 1);
  assert.equal((await t.repo.get(seller.id)).state.stone, 100_000 + 1050);
  await t.auction.list(seller.ownerId);
  assert.equal((await t.daily.mail(winner.ownerId)).mail.items.filter(m => m.id === winnerMail.id).length, 1);
});

test('cấm tự trả giá, trả giá sai bước/cảnh giới và hủy lô đã có người trả', async () => {
  const t = await fixture(), seller = await t.create('seller'), buyer = await t.create('buyer');
  const lot = (await t.auction.act(seller.ownerId, { action: 'create', requestId: 'auction-create-03', code: EQ, startingBid: 1000 })).lots[0];
  await assert.rejects(t.auction.act(seller.ownerId, { action: 'bid', requestId: 'auction-bid-010', lotId: lot.id, amount: 1000 }), /chính mình|của mình/i);
  await assert.rejects(t.auction.act(buyer.ownerId, { action: 'bid', requestId: 'auction-bid-011', lotId: lot.id, amount: 999 }), /giá|tối thiểu|1000/i);
  await t.auction.act(buyer.ownerId, { action: 'bid', requestId: 'auction-bid-012', lotId: lot.id, amount: 1000 });
  await assert.rejects(t.auction.act(seller.ownerId, { action: 'cancel', requestId: 'auction-cancel-01', lotId: lot.id }), /đã có|đang được trả/i);
  t.clock.now += 60 * 60 * 1000;
  await t.auction.list(seller.ownerId);
  const buyerRec = await t.repo.get(buyer.id);
  await t.repo.transact(buyer.id, async () => {
    const state = structuredClone(buyerRec.state); state.realm = 1;
    return { save: { state, revision: buyerRec.revision + 1, rngCounter: buyerRec.rngCounter, lastSeenAt: t.clock.now, schemaVersion: buyerRec.schemaVersion, contentVersion: 'test' } };
  });
  const otherLot = (await t.auction.act(seller.ownerId, { action: 'create', requestId: 'auction-create-04', code: EQ, startingBid: 100 })).lots[0];
  await assert.rejects(t.auction.act(buyer.ownerId, { action: 'bid', requestId: 'auction-bid-013', lotId: otherLot.id, amount: 100 }), /cảnh giới/i);
});

test('mỗi tài khoản chỉ ký gửi một lô đang mở và request gửi lại không trừ vật phẩm lần hai', async () => {
  const t = await fixture(), seller = await t.create('seller');
  const body = { action: 'create', requestId: 'auction-create-05', code: EQ, startingBid: 500 };
  const first = await t.auction.act(seller.ownerId, body);
  const replay = await t.auction.act(seller.ownerId, body);
  assert.equal(replay.replayed, true);
  assert.equal(replay.result.lotId, first.result.lotId);
  assert.equal((await t.repo.get(seller.id)).state.bag[EQ], 1);
  await assert.rejects(t.auction.act(seller.ownerId, { ...body, code: 'EQ-002' }), /Mã giao dịch/i);
});

test('hủy lô chưa có giá trả pháp bảo qua thư', async () => {
  const t = await fixture(), seller = await t.create('seller');
  const lot = (await t.auction.act(seller.ownerId, { action: 'create', requestId: 'auction-create-06', code: EQ, startingBid: 100 })).lots[0];
  await t.auction.act(seller.ownerId, { action: 'cancel', requestId: 'auction-cancel-02', lotId: lot.id });
  const mail = (await t.daily.mail(seller.ownerId)).mail.items.find(m => m.attachments.items.some(i => i.key === EQ));
  assert.ok(mail);
  await t.daily.claimMail(seller.ownerId, { requestId: 'auction-cancel-mail', mailId: mail.id });
  assert.equal((await t.repo.get(seller.id)).state.bag[EQ], 2);
});

// Current-schema saves are authoritative even while combat timers are paused.
for (const action of ['list', 'create', 'bid']) {
  test(`đấu giá ${action} giữ shield/ward đang tạm dừng trong phản hồi và save`, async () => {
    const t = await fixture(), seller = await t.create('seller'), buyer = await t.create('buyer');
    const lot = (await t.auction.act(seller.ownerId, { action: 'create', requestId: 'effects-setup-01', code: EQ, startingBid: 100 })).lots[0];
    const actor = action === 'bid' ? buyer : seller;
    const rec = await t.repo.get(actor.id), state = structuredClone(rec.state);
    state.presencePaused = true;
    state.designCombat.shield = 123;
    state.designCombat.shieldEnd = t.clock.now + 1000;
    state.designCombat.ward = { reduce: 0.25, end: t.clock.now + 1000 };
    t.repo.testSetRawState(actor.id, JSON.stringify(state));
    t.clock.now += 2000;
    if (action === 'create') await t.auction.act(seller.ownerId, { action: 'cancel', requestId: 'effects-cancel-01', lotId: lot.id });
    const before = await t.repo.get(actor.id);
    const body = action === 'create'
      ? { action, requestId: 'effects-create-01', code: EQ, startingBid: 100 }
      : { action, requestId: 'effects-bid-001', lotId: lot.id, amount: 100 };
    const out = action === 'list' ? await t.auction.list(actor.ownerId) : await t.auction.act(actor.ownerId, body);
    assert.deepEqual(out.state.designCombat, state.designCombat);
    const saved = await t.repo.get(actor.id);
    assert.deepEqual(saved.state.designCombat, state.designCombat);
    assert.equal(saved.revision, before.revision + (action === 'list' ? 0 : 1));
    if (action !== 'list') {
      const replay = await t.auction.act(actor.ownerId, body);
      assert.equal(replay.replayed, true);
      assert.deepEqual(replay.state.designCombat, state.designCombat);
      assert.equal((await t.repo.get(actor.id)).revision, saved.revision);
    }
  });
}

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

for (const boundary of ['account', 'lot']) {
  test(`giá chờ khóa ${boundary} đến đúng endsAt không trừ tiền hay đổi người dẫn`, async () => {
    const t = await fixture(), seller = await t.create('seller'), first = await t.create('first'), late = await t.create('late');
    const lot = (await t.auction.act(seller.ownerId, { action: 'create', requestId: 'expiry-create-01', code: EQ, startingBid: 1000 })).lots[0];
    await t.auction.act(first.ownerId, { action: 'bid', requestId: 'expiry-first-001', lotId: lot.id, amount: 1000 });
    t.clock.now = lot.endsAt - 1;
    const entered = deferred(), release = deferred();
    let blocker;
    if (boundary === 'account') {
      // MemoryPlayers.run holds the real FIFO transaction lock before the bid queues.
      blocker = t.repo.run(async () => { entered.resolve(); await release.promise; });
      await entered.promise;
    } else {
      // The memory repository has no row locks: delay only the real getForUpdate call.
      const transact = t.repo.accountTransact.bind(t.repo);
      t.repo.accountTransact = (ownerId, fn, options) => transact(ownerId, async tx => {
        const get = tx.auction.getForUpdate;
        tx.auction.getForUpdate = async id => {
          entered.resolve();
          await release.promise;
          return get(id);
        };
        return fn(tx);
      }, options);
    }
    const before = await t.repo.get(late.id);
    const body = { action: 'bid', requestId: 'expiry-late-001', lotId: lot.id, amount: 1050 };
    const pending = t.auction.act(late.ownerId, body);
    if (boundary === 'lot') await entered.promise;
    t.clock.now = lot.endsAt;
    release.resolve();
    if (blocker) await blocker;
    const out = await pending;
    assert.equal(out.result.action, 'expired');
    assert.equal(out.serverTime, lot.endsAt);
    assert.deepEqual(out.lots, []);
    const after = await t.repo.get(late.id);
    assert.equal(after.state.stone, before.state.stone);
    assert.equal(after.revision, before.revision);
    const settled = t.repo.s.auctions.get(lot.id);
    assert.equal(settled.leaderOwner, first.ownerId);
    assert.equal(settled.currentBid, 1000);
    assert.equal(settled.bidCount, 1);
    assert.equal(settled.status, 'sold');
    assert.equal(settled.settledAt, lot.endsAt);
    assert.equal(t.repo.s.mail.size, 2);
    assert.ok([...t.repo.s.mail.values()].every(m => m.createdAt === lot.endsAt));
    t.clock.now++;
    const replay = await t.auction.act(late.ownerId, body);
    assert.equal(replay.replayed, true);
    assert.deepEqual(replay.result, out.result);
    assert.equal((await t.repo.get(late.id)).revision, before.revision);
    assert.equal(t.repo.s.mail.size, 2);
  });
}

test('đấu giá vẫn chuẩn hóa save schema cũ khi đọc và ghi', async () => {
  const t = await fixture(), seller = await t.create('seller');
  const row = t.repo.s.players.get(seller.id), state = JSON.parse(row.state);
  row.schemaVersion = 11;
  state.version = 11;
  delete state.designCombat;
  t.repo.testSetRawState(seller.id, JSON.stringify(state));
  const listed = await t.auction.list(seller.ownerId);
  assert.equal(listed.state.version, H.VERSION);
  assert.equal(listed.state.designCombat.shield, 0);
  await t.auction.act(seller.ownerId, { action: 'create', requestId: 'legacy-create-01', code: EQ, startingBid: 100 });
  const saved = await t.repo.get(seller.id);
  assert.equal(saved.schemaVersion, H.VERSION);
  assert.equal(saved.state.version, H.VERSION);
  assert.equal(saved.state.designCombat.shield, 0);
});
