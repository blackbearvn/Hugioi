#!/usr/bin/env node
/* Local-only browser QA: real PlayerService/API, in-memory players and a controlled clock.
   HU_CI_DIST=1 node tools/study-fixture.cjs. Never imported by production. */
'use strict';
const http = require('node:http');
const H = require('../engine/game.js');
const { PlayerService } = require('../server/services/player-service.js');
const { DailyService } = require('../server/services/daily-service.js');
const { MemoryPlayers } = require('../tests/helpers/memory-players.js');
const { computeContentVersion } = require('../server/content-version.js');
const { createGameApi } = require('./ci-server/game-api.js');
const { createRouter, json } = require('./ci-server/router.js');
const repo = new MemoryPlayers(), contentVersion = computeContentVersion();
const clock = { now: Date.now() }, contexts = new Map();
const service = new PlayerService({ repository: repo, clock: () => clock.now, contentVersion });
const daily = new DailyService({ repository: repo, playerService: service, clock: () => clock.now, contentVersion });
const names = ['Vân Hà', 'Vân Vũ', 'Vân An', 'Thạch Hà'];
async function patch(id, fn) {
  return repo.transact(id, async ({ record: rec }) => {
    const state = structuredClone(rec.state); fn(state);
    return { save: { state, revision: rec.revision + 1, rngCounter: rec.rngCounter,
      lastSeenAt: clock.now, schemaVersion: rec.schemaVersion, contentVersion }, value: null };
  });
}
async function seed(owner) {
  if (!contexts.has(owner)) contexts.set(owner, (async () => {
    const index = contexts.size, body = owner.endsWith('_body');
    const ticket = await service.previewCreation(owner);
    const made = await service.createPlayer(owner, { ticketId: ticket.ticketId,
      name: names[index] || 'Vân Sơn', gender: 'nu', talent: { ngoTinh: 8 } });
    let code;
    await patch(made.playerId, s => {
      Object.assign(s, { path: body ? 'the' : 'phap', branch: body ? 'kim_than' : 'kiem',
        realm: 3, stage: H.F.STAGES[3], learned: {}, activeManuals: [], stone: 1e12, study: H.STUDY.defaults() });
      const g = new H.Game(s);
      const book = body ? H.ITEMS.find(x => x.kind === 'BT' && x.system2?.branchId === 'kim_than' && x.tier <= 3)
        : H.item('BT-014');
      code = book.code; s.learned[code] = .05;
      if (!body) { s.learned['BT-013'] = .05; s.activeManuals = ['BT-013']; }
      s.progress.meditate = 60; s.qi = g.need(); s.hp = g.stats().HP; s.mp = g.maxMp();
    });
    return { id: made.playerId, code };
  })());
  return contexts.get(owner);
}
const api = createGameApi({ service, dailyService: daily, limiter: { take: () => ({ ok: true }) },
  resolvePrincipal: async req => {
    const match = /^Bearer (ci-access-token-[A-Za-z0-9_-]{4,100})$/.exec(String(req.headers.authorization || ''));
    if (!match) return null;
    await seed(match[1]); return { accountId: match[1], via: 'test' };
  }, log: e => console.error('[study fixture]', e) });
const router = createRouter(api);
const server = http.createServer(async (req, res) => {
  if (!(req.url || '').startsWith('/__study/')) return router(req, res);
  try {
    const owner = decodeURIComponent(req.url.slice('/__study/'.length));
    if (!/^ci-access-token-[A-Za-z0-9_-]{4,100}$/.test(owner)) return json(res, 400, { error: 'fixture owner' });
    const ctx = await seed(owner);
    if (req.method === 'POST') {
      let raw = ''; for await (const chunk of req) raw += chunk;
      const body = JSON.parse(raw);
      if (body.action === 'advance') {
        if (!(body.seconds > 0 && body.seconds <= 3600)) throw Error('fixture seconds');
        clock.now += body.seconds * 1000;
        await service.sync(owner, ctx.id, {});
      } else if (body.action === 'near') await patch(ctx.id, s => { s.learned[ctx.code] = .9995; });
      else throw Error('fixture action');
    }
    return json(res, 200, { code: ctx.code, snapshot: await service.state(owner, ctx.id) });
  } catch (e) { console.error(e); json(res, 500, { error: e.message }); }
});
server.listen(8001, '127.0.0.1', () => console.log('Study QA fixture: http://127.0.0.1:8001 (memory/controlled clock)'));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
