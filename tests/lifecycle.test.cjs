/* Vòng đời: tạo → chơi → chết/xóa → tạo lại → xóa dữ liệu → xóa tài khoản. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup, C } = require('./helpers/play.js');

test('tài khoản mới chưa có nhân vật', async () => {
  const t = await setup();
  assert.equal((await t.service.bootstrap(t.owner)).player, null);
});

test('chết thì mọi lệnh bị từ chối, chỉ bắt đầu lại được', async () => {
  const t = await setup(); await t.create();
  await assert.rejects(t.service.resetAfterDeath(t.owner, t.id), { code: 'GAME_RULE_VIOLATION' }, 'còn sống thì không reset');
  await t.patch(s => { s.death = { cause: 'lifespan', at: t.clock.now }; });
  await assert.rejects(t.cmd('strike'), { code: 'PLAYER_DEAD' });
  await t.service.resetAfterDeath(t.owner, t.id);
  assert.equal((await t.service.bootstrap(t.owner)).player, null);
});

test('xuất dữ liệu cá nhân rồi xóa dữ liệu game', async () => {
  const t = await setup(); await t.create();
  const data = await t.service.exportData(t.owner);
  assert.ok(data.player);
  assert.ok(!JSON.stringify(data).includes('rngSeed'), 'không lộ hạt giống ngẫu nhiên');
  await assert.rejects(t.service.eraseData(t.owner, { confirm: 'sai' }));
  await t.service.eraseData(t.owner, { confirm: 'delete-my-game-data' });
  assert.equal((await t.service.bootstrap(t.owner)).player, null);
});

test('xóa tài khoản gọi Auth đúng một lần, để FK cascade dọn dữ liệu', async () => {
  const t = await setup(); await t.create();
  let deleted = 0;
  await assert.rejects(t.service.deleteAccount(t.owner, { confirm: 'sai' }, { deleteUser: async () => { deleted++; await t.repo.deleteOwnerData(t.owner); } }));
  await t.service.deleteAccount(t.owner, { confirm: 'delete-my-account' }, { deleteUser: async () => { deleted++; await t.repo.deleteOwnerData(t.owner); } });
  assert.equal(deleted, 1);
  assert.equal((await t.service.bootstrap(t.owner)).player, null);
});
