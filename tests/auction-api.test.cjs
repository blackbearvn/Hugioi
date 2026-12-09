/* Local authenticated HTTP entry point for the player auction. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const H = require('../engine/game.js');
const { MemoryPlayers } = require('./helpers/memory-players.js');
const { PlayerService } = require('../server/services/player-service.js');
const { AuctionService } = require('../server/services/auction-service.js');
const { createGameApi } = require('../tools/ci-server/game-api.js');
const { createRouter } = require('../tools/ci-server/router.js');

test('authenticated HTTP auction lists and creates a server-held item; identity comes from bearer token', async t => {
  const repo = new MemoryPlayers(), now = 1_800_000_000_000;
  const service = new PlayerService({ repository: repo, clock: () => now, contentVersion: 'test', onError: e => { throw e; } });
  const auctionService = new AuctionService({ repository: repo, clock: () => now, contentVersion: 'test' });
  let serial = 0;
  async function create(ownerId) {
    const ticket = await service.previewCreation(ownerId);
    const made = await service.createPlayer(ownerId, { ticketId: ticket.ticketId, name: 'Hữu ' + (++serial), gender: 'nu', talent: { ngoTinh: 8 } });
    const rec = await repo.get(made.playerId), state = structuredClone(rec.state);
    const code = H.ITEMS.find(x => x.kind === 'EQ' && x.tier === 0).code;
    state.bag[code] = 1; state.stone = 1000;
    await repo.transact(rec.id, async () => ({
      save: { state, revision: rec.revision + 1, rngCounter: rec.rngCounter, lastSeenAt: now, schemaVersion: rec.schemaVersion, contentVersion: 'test' }
    }));
    return { id: made.playerId, code };
  }
  const seller = await create('account-seller');
  const api = createGameApi({ service, auctionService,
    resolvePrincipal: async req => /^Bearer ci-access-token-(account-[a-z]+)$/.exec(req.headers.authorization || '')?.[1]
      ? { accountId: /^Bearer ci-access-token-(account-[a-z]+)$/.exec(req.headers.authorization).at(-1) } : null
  });
  const server = http.createServer(createRouter(api));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await repo.close(); });
  const base = `http://127.0.0.1:${server.address().port}/api/v1/social/auction`;
  const fetchAs = (ownerId, body) => fetch(base, {
    method: body ? 'POST' : 'GET',
    headers: { ...(ownerId ? { authorization: 'Bearer ci-access-token-' + ownerId } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const unauthorized = await fetchAs('', null);
  assert.equal(unauthorized.status, 401);
  const listed = await fetchAs('account-seller', null);
  assert.equal(listed.status, 200);
  assert.deepEqual((await listed.json()).lots, []);

  const created = await fetchAs('account-seller', { action: 'create', requestId: 'auction-http-001', code: seller.code, startingBid: 500 });
  assert.equal(created.status, 200);
  const payload = await created.json();
  assert.equal(payload.result.action, 'create');
  assert.equal(payload.lots.length, 1);
  assert.equal(payload.state.bag[seller.code], undefined);
  assert.equal(payload.lots[0].sellerYou, true);

  const forged = await fetchAs('account-seller', { action: 'create', requestId: 'auction-http-002', ownerId: 'account-other', code: seller.code, startingBid: 500 });
  assert.equal(forged.status, 400);
  assert.equal((await repo.get(seller.id)).state.bag[seller.code], undefined);
});
