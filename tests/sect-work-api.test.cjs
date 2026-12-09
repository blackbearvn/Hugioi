'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const http = require('node:http');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { PlayerService } = require('../server/services/player-service.js');
const { SectWorkService } = require('../server/services/sect-work-service.js');
const { MemorySectWork } = require('./helpers/memory-sect-work.js');
const { createGameApi } = require('../tools/ci-server/game-api.js');
const { createRouter } = require('../tools/ci-server/router.js');

function edgeModule(file) {
  const env = { exports: {}, Headers, Request, TextDecoder, Uint8Array, require: name => {
    if (name === './game.bundle.mjs') return require('../server/errors.js');
    throw Error('Unexpected dependency ' + name);
  } };
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(source, env);
  return env.exports;
}

test('authenticated sect-work HTTP consumes supplies once and derives the account from authentication', async t => {
  const repo = new MemorySectWork(), now = Date.UTC(2026, 10, 25, 12), owner = crypto.randomUUID();
  const service = new PlayerService({ repository: repo, clock: () => now, contentVersion: 'test' });
  const sectWorkService = new SectWorkService({ repository: repo, clock: () => now, contentVersion: 'test' });
  const ticket = await service.previewCreation(owner);
  const player = await service.createPlayer(owner, { ticketId: ticket.ticketId, name: 'Đạo Hữu', gender: 'nu', talent: { ngoTinh: 8 } });
  const row = repo.s.players.get(player.playerId), state = JSON.parse(row.state);
  state.sect.joined = true; state.sect.id = 'thanhvan'; state.bag['MAT-002'] = 3; row.state = JSON.stringify(state);
  const api = createGameApi({ service, sectWorkService,
    resolvePrincipal: async req => req.headers.authorization === 'Bearer sect-work-token' ? { accountId: owner } : null });
  const server = http.createServer(createRouter(api));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/v1/social/sect-work`;
  const request = (body, token = 'sect-work-token') => fetch(url, { method: body ? 'POST' : 'GET',
    headers: { authorization: 'Bearer ' + token, ...(body ? { 'content-type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}) });
  assert.equal((await request(null, 'bad-token')).status, 401);
  const response = await request();
  assert.equal(response.status, 200);
  const initial = await response.json();
  assert.equal(initial.data.project.slots.length, 3);
  const body = { action: 'supply', playerId: player.playerId, projectId: initial.data.project.id,
    code: 'MAT-002', quantity: 2, requestId: crypto.randomUUID() };
  const supplied = await request(body);
  assert.equal(supplied.status, 200);
  assert.equal((await supplied.json()).state.sect.contribution, 10);
  const replay = await (await request(body)).json();
  assert.equal(replay.replayed, true);
  assert.equal(replay.data.participation.remaining, 1);
  const forged = await request({ ...body, requestId: crypto.randomUUID(), ownerId: crypto.randomUUID() });
  assert.equal(forged.status, 400);
  assert.equal((await repo.get(player.playerId)).state.bag['MAT-002'], 1);
});

test('Edge router exposes sect-work at all deployed prefixes and quota shares the multiplayer budget', () => {
  const { routeOf } = edgeModule('supabase/functions/api/http.ts');
  for (const prefix of ['', '/api', '/api/v1', '/functions/v1/api']) {
    assert.equal(routeOf('GET', prefix + '/social/sect-work')?.name, 'sectWork');
    assert.equal(routeOf('POST', prefix + '/social/sect-work')?.name, 'sectWork');
    assert.equal(routeOf('PUT', prefix + '/social/sect-work'), null);
  }
  const { createEdgeRateLimiter } = edgeModule('supabase/functions/api/api-rate-limit.ts');
  let now = 0;
  const limiter = createEdgeRateLimiter({ clock: () => now });
  for (let i = 0; i < 12; i++) assert.equal(limiter.take('a', i % 2 ? 'sectWork' : 'partner').ok, true);
  assert.equal(limiter.take('a', 'sectWork').ok, false);
  assert.equal(limiter.take('b', 'sectWork').ok, true);
  now += 2000;
  assert.equal(limiter.take('a', 'sectWork').ok, true);
});
