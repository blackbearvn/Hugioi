'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');

async function expiredReward(t, attachments = { stone: 17, items: { 'HERB-001@2': 3 } }) {
  await t.repo.accountTransact(t.owner, async tx => {
    await tx.mail.insert([{ id: 'expired-reward', kind: 'event', title: 'Quà hết hạn', body: '',
      attachments, createdAt: t.clock.now - 1000, expiresAt: t.clock.now }]);
    return { value: null };
  }, { now: t.clock.now - 1 });
}

test('hết hạn tự chuyển đúng quà, giữ biến thể, không đổi đồng hồ và không phát hai lần', async () => {
  const t = await setup(); await t.create();
  const before = await t.repo.get(t.id);
  await expiredReward(t);
  const first = await t.service.bootstrap(t.owner);
  assert.equal(first.snapshot.state.stone, before.state.stone + 17);
  assert.equal(first.snapshot.state.bag['HERB-001@2'], 3);
  assert.equal((await t.repo.get(t.id)).lastSeenAt, before.lastSeenAt);
  assert.equal((await t.repo.get(t.id)).revision, before.revision + 1);
  await Promise.all([t.service.bootstrap(t.owner), t.daily.mail(t.owner)]);
  assert.equal((await t.state()).stone, before.state.stone + 17);
  assert.equal(t.repo.s.mail.get('expired-reward').claimedAt, t.clock.now);
});

test('chưa có nhân vật thì giữ quà hết hạn, tạo nhân vật sẽ nhận đủ', async () => {
  const t = await setup(); await expiredReward(t);
  await t.service.bootstrap(t.owner);
  assert.equal(t.repo.s.mail.get('expired-reward').claimedAt, null);
  await t.create(); const before = await t.state();
  await t.service.bootstrap(t.owner);
  assert.equal((await t.state()).stone, before.stone + 17);
});

test('dọn thư hoặc xóa dữ liệu game không đặt lại quyền nhận quà và hạn mức gieo', async () => {
  const t = await setup(); await t.create();
  await t.daily.mail(t.owner);
  t.repo.s.mail.clear(); // lịch sử thư đã được retention dọn
  assert.equal((await t.daily.mail(t.owner)).mail.items.length, 0);
  for (let i = 0; i < 4; i++) {
    // Tạo fixture đủ 5 lượt mà không cho phép xóa nhân vật sống qua repository.
    const ticket = [...t.repo.s.tickets.values()][0];
    t.repo.s.tickets.set('quota-' + i, { ...ticket, id: 'quota-' + i });
  }
  await t.service.eraseData(t.owner, { confirm: 'delete-my-game-data' });
  assert.equal((await t.daily.mail(t.owner)).mail.items.length, 0);
  await assert.rejects(t.service.previewCreation(t.owner, { fresh: true }), { code: 'RATE_LIMITED' });
});

test('xóa Auth thất bại hoặc chưa cấu hình phải giữ nguyên nhân vật, thư và lượt gieo', async () => {
  const t = await setup(); await t.create(); await t.daily.mail(t.owner);
  const before = structuredClone(t.repo.s);
  await assert.rejects(t.service.deleteAccount(t.owner, { confirm: 'delete-my-account' }), { code: 'NOT_IMPLEMENTED' });
  assert.deepEqual(t.repo.s, before);
  await assert.rejects(t.service.deleteAccount(t.owner, { confirm: 'delete-my-account' }, {
    deleteUser: async () => { throw Error('Auth unavailable'); }
  }), /Auth unavailable/);
  assert.deepEqual(t.repo.s, before);
});

test('repository không cho phép xóa nhân vật sống bằng cờ legacy', async () => {
  const t = await setup(); await t.create();
  await assert.rejects(t.repo.deletePlayer(t.owner, t.id, { allowAlive: true }), { code: 'GAME_RULE_VIOLATION' });
  assert.ok(await t.state());
});
