'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const { createGameApi } = require('../tools/ci-server/game-api.js');
const { createRouter } = require('../tools/ci-server/router.js');
const { fixture } = require('./helpers/multiplayer.js');

async function online(t) {
  const f = await fixture(), a = await f.create(), b = await f.create();
  await f.bond(a, b);
  const api = createGameApi({ service: f.service, multiplayerService: f.social,
    resolvePrincipal: async req => req.headers.authorization === 'Bearer multiplayer-test'
      ? { accountId: a.owner } : null });
  const server = http.createServer(createRouter(api));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/v1';
  const env = vm.createContext({ HU_GAME: H, HU_COMMANDS: C, HU_API_BASE: base,
    AbortSignal, AbortController, setTimeout, clearTimeout, crypto: webcrypto });
  vm.runInContext(require('./helpers/client-source.js').clientSource('client/session/remote-session.js'), env);
  const session = new env.HU_REMOTE_SESSION.RemoteSession({ fetchImpl: fetch, clock: () => f.clock.now,
    auth: { accessToken: async () => 'multiplayer-test' } });
  await session.connect({ id: a.owner });
  return { ...f, a, b, base, session };
}

test('RemoteSession/HTTP tải đạo lữ thật, song tu và áp revision máy chủ', async t => {
  const f = await online(t);
  const partner = await f.session.loadSocial('partner');
  assert.equal(partner.partner.playerId, f.b.id);
  assert.equal(f.session.multiplayer.partner.partner.playerId, f.b.id);
  const before = f.session.revision;
  const result = await f.session.socialAct('partner', 'cultivate', { id: f.b.owner });
  assert.ok(result.gain > 0);
  assert.equal(f.session.revision, before + 1);
  assert.equal(f.session.game.s.social.partner.sessions, 1);
  assert.equal((await f.b.state()).social.partner.sessions, 1);
  const arena = await f.session.loadSocial('arena');
  assert.equal(arena.opponents[0].playerId, f.b.id);
  const forbidden = await fetch(f.base + '/social/arena');
  assert.equal(forbidden.status, 401);
});

test('RemoteSession giữ requestId khi phản hồi thất lạc sau khi server đã thưởng', async t => {
  const f = await online(t), original = f.session.fetch;
  let dropped = false;
  const requestIds = [];
  f.session.fetch = async (url, init) => {
    if (url.endsWith('/social/partner') && init.method === 'POST') {
      requestIds.push(JSON.parse(init.body).requestId);
      const response = await original(url, init);
      if (!dropped) { dropped = true; throw new TypeError('connection dropped after commit'); }
      return response;
    }
    return original(url, init);
  };
  const result = await f.session.socialAct('partner', 'cultivate', { id: f.b.owner });
  assert.ok(result.gain > 0);
  assert.equal(requestIds.length, 2);
  assert.equal(requestIds[0], requestIds[1]);
  assert.equal((await f.a.state()).social.partner.sessions, 1);
  assert.equal((await f.b.state()).social.partner.sessions, 1);
});

test('RemoteSession không giữ dữ liệu xã hội khi ngắt phiên', async t => {
  const f = await online(t);
  await f.session.loadSocial('partner');
  f.session.disconnect();
  assert.equal(f.session.multiplayer.partner, undefined);
  assert.equal(f.session.socialLoadedAt.partner, undefined);
});

test('không gửi giao dịch với token tài khoản mới nếu phiên đổi trong lúc lấy token', async t => {
  const f = await online(t);
  let releaseToken, entered;
  const started = new Promise(resolve => { entered = resolve; });
  f.session.auth.accessToken = async () => { entered(); return new Promise(resolve => { releaseToken = resolve; }); };
  let posted = 0;
  const original = f.session.fetch;
  f.session.fetch = (url, init) => { if (init.method === 'POST') posted++; return original(url, init); };
  const pending = f.session.socialAct('partner', 'cultivate', { id: f.b.owner });
  await started;
  f.session.disconnect();
  releaseToken('multiplayer-test');
  await assert.rejects(pending, /Phiên chơi/);
  assert.equal(posted, 0);
  assert.equal((await f.b.state()).social.partner.sessions, 0);
});
