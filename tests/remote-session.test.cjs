/* RemoteSession gọi HTTP API thật; chỉ tài khoản và kho dữ liệu dùng fixture local. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { readFileSync } = require('node:fs');
const { webcrypto } = require('node:crypto');
const vm = require('node:vm');
const { setup, C } = require('./helpers/play.js');
const H = require('../engine/game.js');
const { createGameApi } = require('../tools/ci-server/game-api.js');
const { createRouter } = require('../tools/ci-server/router.js');
const source = require('./helpers/client-source.js').clientSource('client/session/remote-session.js');

async function fixture(t) {
  const state = await setup();
  const token = 'remote-session-test-token';
  let authDeleted = false, loggedOut = false;
  const api = createGameApi({
    accountAdmin: { deleteUser: async () => { await state.repo.deleteOwnerData(state.owner); authDeleted = true; } },
    service: state.service,
    resolvePrincipal: async req => !authDeleted && req.headers.authorization === 'Bearer ' + token
      ? { accountId: state.owner, via: 'test' } : null
  });
  const server = http.createServer(createRouter(api));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    state.repo.close();
  });
  const context = vm.createContext({
    // Command literals originate inside this VM; bridge their prototype into
    // Node before the real protocol validator, as JSON transport does.
    HU_GAME: H, HU_COMMANDS: { ...C, validate: command => C.validate(JSON.parse(JSON.stringify(command))) },
    HU_API_BASE: 'http://127.0.0.1:' + server.address().port + '/api/v1',
    AbortSignal, AbortController, setTimeout, clearTimeout, crypto: webcrypto
  });
  vm.runInContext(source, context, { filename: 'client/session/remote-session.js' });
  const session = new context.HU_REMOTE_SESSION.RemoteSession({
    fetchImpl: fetch, clock: () => state.clock.now,
    auth: { accessToken: async () => token, logout: async () => { loggedOut = true; } }
  });
  await session.connect({ id: state.owner });
  return { ...state, session, apiBase: 'http://127.0.0.1:' + server.address().port + '/api/v1', deleted: () => authDeleted, loggedOut: () => loggedOut };
}

test('client giữ nhánh Đan tu khi tạo, lưu và kết nối lại', async t => {
  const f = await fixture(t);
  await f.session.create({ name: 'Vân Đan', gender: 'nu', talent: { ngoTinh: 8 }, path: 'phap', branch: 'dan' });
  assert.equal(f.session.game.s.path, 'phap');
  assert.equal(f.session.game.s.branch, 'dan');
  assert.equal((await f.repo.get(f.session.playerId)).state.branch, 'dan');
  await f.session.connect({ id: f.owner });
  assert.equal(f.session.game.s.branch, 'dan');
});

test('client cũ không gửi nhánh vẫn tạo được Pháp tu thường', async t => {
  const f = await fixture(t);
  await f.session.create({ name: 'Vân Pháp', gender: 'nam', talent: { ngoTinh: 8 }, path: 'phap' });
  assert.equal(f.session.ready, true);
  assert.equal(f.session.game.s.path, 'phap');
  assert.equal(f.session.game.s.branch, '');
});

test('Kiếm là nhánh Pháp qua tạo nhân vật, đổi nhánh và kết nối lại HTTP thật', async t => {
  const f = await fixture(t);
  await f.session.create({ name: 'Kiếm Phá', gender: 'nu', talent: { ngoTinh: 8 }, path: 'phap', branch: 'kiem' });
  assert.equal(f.session.game.s.path, 'phap');
  assert.equal(f.session.game.s.branch, 'kiem');
  assert.ok(f.session.game.s.activeManuals.includes('BT-038'));
  const id = f.session.playerId, record = await f.repo.get(id);
  record.state.realm = 1; record.state.stone = 1e6;
  f.repo.testSetRawState(id, JSON.stringify(record.state));
  await f.session.connect({ id: f.owner });
  const before = (await f.repo.get(id)).state;
  const cost = f.session.game.branchSwitchCost();
  await f.session.dispatch('switchBranch', { branch: 'dan' });
  const dan = (await f.repo.get(id)).state;
  assert.equal(dan.branch, 'dan');
  assert.equal(dan.stone, before.stone - cost);
  assert.deepEqual(dan.learned, before.learned);
  assert.deepEqual(dan.equipment, before.equipment);
  await assert.rejects(f.session.dispatch('switchBranch', { branch: 'kiem' }), /chờ thêm/);
  f.clock.now += 86400001;
  await f.session.dispatch('switchBranch', { branch: 'kiem' });
  await f.session.connect({ id: f.owner });
  assert.equal(f.session.game.s.path, 'phap');
  assert.equal(f.session.game.s.branch, 'kiem');
  assert.deepEqual(f.session.game.s.learned, before.learned);
});

test('client không làm mất nhánh khiến máy chủ chấp nhận hồ sơ sai đạo lộ', async t => {
  const f = await fixture(t);
  const profile = { name: 'Vân Kiếm', gender: 'nam', talent: { ngoTinh: 8 }, path: 'kiem', branch: 'dan' };
  await assert.rejects(f.session.create(profile), { code: 'INVALID_PROFILE' });
  assert.equal(f.session.playerId, null);
  assert.equal(f.session.game.s.created, false);
  await f.session.create({ ...profile, branch: '' });
  assert.equal(f.session.game.s.path, 'phap');
  assert.equal(f.session.game.s.branch, 'kiem');
});


test('xóa tài khoản qua HTTP xóa Auth, đăng xuất và dọn toàn bộ phiên client', async t => {
  const f = await fixture(t);
  await f.session.create({ name: 'Vân Lam', gender: 'nu', talent: { ngoTinh: 8 } });
  const player = f.session.playerId;
  f.session.pavilion = { version: 2, balance: 123, upgrades: { ngoTinh: 1 } };
  await f.session.deleteAccount();
  assert.equal(f.deleted(), true);
  assert.equal(f.loggedOut(), true);
  assert.equal(await f.repo.get(player), null);
  assert.equal(f.session.accountId, null);
  assert.equal(f.session.playerId, null);
  assert.equal(f.session.pavilion.balance, 0);
  const denied = await fetch(f.apiBase + '/bootstrap', { headers: { authorization: 'Bearer remote-session-test-token' } });
  assert.equal(denied.status, 401);
});
