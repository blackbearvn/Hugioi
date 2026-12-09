'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const H = require('../engine/game.js');
const { PlayerService } = require('../server/services/player-service.js');
const { MemorySectWork } = require('./helpers/memory-sect-work.js');

async function fixture(start = Date.UTC(2026, 10, 25, 12)) {
  const { SectWorkService } = require('../server/services/sect-work-service.js');
  const repo = new MemorySectWork(), clock = { now: start };
  const players = new PlayerService({ repository: repo, clock: () => clock.now, contentVersion: 'test' });
  const service = new SectWorkService({ repository: repo, clock: () => clock.now, contentVersion: 'test' });
  let serial = 0;
  async function create(owner = crypto.randomUUID(), sect = 'thanhvan') {
    const ticket = await players.previewCreation(owner);
    const made = await players.createPlayer(owner, { ticketId: ticket.ticketId, name: 'Hữu ' + (++serial), gender: 'nu', talent: { ngoTinh: 8 } });
    const p = { owner, id: made.playerId, state: async () => (await repo.get(made.playerId)).state };
    p.patch = fn => { const row = repo.s.players.get(p.id), state = JSON.parse(row.state); fn(state); row.state = JSON.stringify(state); row.revision++; };
    p.patch(state => { state.sect.joined = !!sect; state.sect.id = sect || ''; state.hp = 1000; });
    return p;
  }
  async function read(p) { return service.read(p.owner); }
  async function supply(p, slotIndex = 0, quantity = 1, requestId = crypto.randomUUID(), override = {}) {
    const view = await read(p), slot = view.data.project.slots[slotIndex], code = slot.codes[0];
    p.patch(state => { state.bag[code] = (state.bag[code] || 0) + quantity; });
    return service.act(p.owner, { action: 'supply', playerId: p.id, projectId: view.data.project.id, code, quantity, requestId, ...override });
  }
  const claim = async (p, projectId, requestId = crypto.randomUUID()) => service.act(p.owner, { action: 'claim', playerId: p.id, projectId, requestId });
  return { repo, clock, players, service, create, read, supply, claim };
}

test('sect work reads real shared progress without advancing gameplay; unaffiliated players can see factions', async () => {
  const f = await fixture(), p = await f.create(undefined, '');
  const before = await f.repo.get(p.id);
  f.clock.now += 3600000;
  const response = await f.read(p);
  assert.equal(response.playerId, p.id);
  assert.equal(response.domain, 'sect-work');
  assert.equal(response.data.project, null);
  assert.equal(response.data.factions.length, 3);
  assert.deepEqual(response.data.factions.map(x => x.standing), ['Khách lạ', 'Khách lạ', 'Khách lạ']);
  assert.deepEqual(response.data.contributors, []);
  assert.equal(response.revision, before.revision);
  assert.equal((await f.repo.get(p.id)).lastSeenAt, before.lastSeenAt);
  assert.equal((await p.state()).progress.meditate, before.state.progress.meditate);
});

test('supply consumes the exact quality key and awards merit, reputation and revision exactly once', async () => {
  const f = await fixture(), p = await f.create(), view = await f.read(p);
  const code = view.data.project.slots[0].codes[0] + '@4';
  p.patch(s => { s.bag[code] = 3; s.bag[view.data.project.slots[0].codes[0]] = 7; });
  const before = await f.repo.get(p.id), requestId = crypto.randomUUID();
  const body = { action: 'supply', playerId: p.id, projectId: view.data.project.id, code, quantity: 2, requestId };
  const first = await f.service.act(p.owner, body);
  assert.equal(first.state.bag[code], 1);
  assert.equal(first.state.bag[view.data.project.slots[0].codes[0]], 7);
  assert.equal(first.state.sect.contribution, 10);
  assert.equal(first.state.sect.earned, 10);
  assert.equal(first.revision, before.revision + 1);
  assert.equal(first.data.project.slots[0].supplied, 2);
  assert.equal(first.data.participation.supplied, 2);
  assert.equal(first.data.participation.remaining, 1);
  assert.equal(first.data.factions[0].reputation, 2);
  assert.deepEqual(first.data.contributors, [{ name: before.name, units: 2 }]);
  assert.equal((await f.repo.get(p.id)).lastSeenAt, before.lastSeenAt);
  const replay = await f.service.act(p.owner, body);
  assert.equal(replay.replayed, true);
  assert.equal(replay.revision, first.revision);
  assert.equal(replay.state.sect.contribution, 10);
  assert.equal(replay.data.factions[0].reputation, 2);
  await assert.rejects(f.service.act(p.owner, { ...body, quantity: 1 }), e => e.code === 'REQUEST_ID_REUSED');
});

test('daily cap is shared across sects and survives death and replacement characters', async () => {
  const f = await fixture(), p = await f.create();
  await f.supply(p, 0, 2);
  p.patch(s => { s.sect.id = 'vanduoc'; });
  assert.equal((await f.read(p)).data.participation.remaining, 1);
  await f.supply(p, 0, 1);
  p.patch(s => { s.death = { cause: 'pvp', at: f.clock.now }; s.hp = 0; });
  await f.repo.deletePlayer(p.owner, p.id);
  const next = await f.create(p.owner, 'huyetsat');
  assert.equal((await f.read(next)).data.participation.remaining, 0);
  await assert.rejects(f.supply(next, 1), /hạn mức|tối đa|ba đơn vị/i);
  assert.equal((await next.state()).sect.contribution, 0);
  const factions = (await f.read(next)).data.factions;
  assert.equal(factions[0].reputation, 2);
  assert.equal(factions[2].reputation, 1);
});

test('completion claim requires an actual contribution by the current character and is paid once per account/project', async () => {
  const f = await fixture(), a = await f.create(), b = await f.create(), stranger = await f.create();
  await f.supply(a, 0, 2); await f.supply(a, 1, 1);
  await f.supply(b, 1, 1);
  const complete = await f.supply(b, 2, 2), projectId = complete.data.project.id;
  assert.ok(complete.data.project.completedAt);
  assert.equal(complete.data.participation.canClaim, true);
  await assert.rejects(f.claim(stranger, projectId), /góp|đóng góp/i);
  const requestId = crypto.randomUUID();
  const claimed = await f.claim(a, projectId, requestId);
  assert.equal(claimed.state.sect.contribution, 25);
  assert.equal(claimed.data.participation.claimed, true);
  assert.equal((await f.claim(a, projectId, requestId)).state.sect.contribution, 25);
  await assert.rejects(f.claim(a, projectId), /đã nhận/i);
  a.patch(s => { s.death = { cause: 'pvp', at: f.clock.now }; s.hp = 0; });
  await f.repo.deletePlayer(a.owner, a.id);
  const reborn = await f.create(a.owner);
  await assert.rejects(f.claim(reborn, projectId), /góp|đạo thân|đã nhận/i);
  assert.equal((await f.read(reborn)).data.project.slots.reduce((n, s) => n + s.supplied, 0), 6);
});

test('a new character cannot collect an unclaimed bonus earned by a deleted character', async () => {
  const f = await fixture(), a = await f.create(), b = await f.create();
  await f.supply(a, 0, 2); await f.supply(a, 1, 1); await f.supply(b, 1, 1);
  const complete = await f.supply(b, 2, 2);
  a.patch(s => { s.death = { cause: 'pvp', at: f.clock.now }; s.hp = 0; });
  await f.repo.deletePlayer(a.owner, a.id);
  const next = await f.create(a.owner);
  assert.equal((await f.read(next)).data.participation.canClaim, false);
  await assert.rejects(f.claim(next, complete.data.project.id), /góp|đạo thân/i);
});

test('UTC+7 rollover opens a fresh project and budget but keeps faction reputation', async () => {
  const f = await fixture(Date.UTC(2026, 10, 25, 16, 59, 59)), p = await f.create();
  const first = await f.supply(p, 0, 2);
  assert.equal(first.data.project.day, '2026-11-25');
  f.clock.now += 1000;
  const next = await f.read(p);
  assert.equal(next.data.project.day, '2026-11-26');
  assert.notEqual(next.data.project.id, first.data.project.id);
  assert.equal(next.data.participation.remaining, 3);
  assert.equal(next.data.factions[0].reputation, 2);
  await assert.rejects(f.service.act(p.owner, { action: 'supply', playerId: p.id, projectId: first.data.project.id,
    code: first.data.project.slots[0].codes[0], quantity: 1, requestId: crypto.randomUUID() }), /ngày|cũ|hết/i);
});

test('racing for the final unit consumes and rewards only one contribution', async () => {
  const f = await fixture(), a = await f.create(), b = await f.create(), c = await f.create(), d = await f.create();
  await f.supply(a, 0, 2); await f.supply(a, 1, 1); await f.supply(b, 1, 1); await f.supply(b, 2, 1);
  const view = await f.read(c), code = view.data.project.slots[2].codes[0];
  for (const p of [c, d]) p.patch(s => { s.bag[code] = 1; });
  const results = await Promise.allSettled([c, d].map(p => f.service.act(p.owner, { action: 'supply', playerId: p.id,
    projectId: view.data.project.id, code, quantity: 1, requestId: crypto.randomUUID() })));
  assert.equal(results.filter(x => x.status === 'fulfilled').length, 1);
  assert.equal((await f.read(c)).data.project.slots[2].supplied, 2);
  assert.equal((await c.state()).sect.contribution + (await d.state()).sect.contribution, 5);
  assert.equal(((await c.state()).bag[code] || 0) + ((await d.state()).bag[code] || 0), 1);
});

test('storage failure rolls back items, shared progress, merit and reputation together', async () => {
  const f = await fixture(), p = await f.create(), view = await f.read(p), code = view.data.project.slots[0].codes[0];
  p.patch(s => { s.bag[code] = 2; });
  const before = await f.repo.get(p.id);
  f.repo.failContribution = true;
  await assert.rejects(f.service.act(p.owner, { action: 'supply', playerId: p.id, projectId: view.data.project.id,
    code, quantity: 1, requestId: crypto.randomUUID() }), /forced contribution failure/);
  assert.deepEqual(await f.repo.get(p.id), before);
  const after = await f.read(p);
  assert.equal(after.data.project.slots[0].supplied, 0);
  assert.equal(after.data.factions[0].reputation, 0);
  assert.equal(after.data.participation.remaining, 3);
});

test('faction relationships reveal only known demonic status and standing follows earned reputation', async () => {
  const f = await fixture(), p = await f.create();
  p.patch(s => { s.demon = { active: true, known: false, origin: 'heart_demon', path: 'kiem', at: f.clock.now }; });
  assert.deepEqual((await f.read(p)).data.factions.map(x => x.relation), ['Đồng môn', 'Trung lập', 'Trung lập']);
  p.patch(s => { s.demon.known = true; });
  assert.deepEqual((await f.read(p)).data.factions.map(x => x.relation), ['Đối địch', 'Dung nạp', 'Trung lập']);
  for (const [reputation, standing] of [[0, 'Khách lạ'], [4, 'Khách lạ'], [5, 'Quen mặt'], [20, 'Tín nhiệm'], [60, 'Trọng vọng']]) {
    f.repo.s.factionReputation.set(p.owner + '|thanhvan', { ownerId: p.owner, sectId: 'thanhvan', reputation });
    assert.equal((await f.read(p)).data.factions[0].standing, standing);
  }
});

test('forged fields, non-integer quantities, missing membership and stale character identities are rejected', async () => {
  const f = await fixture(), p = await f.create(), v = await f.read(p);
  const body = { action: 'supply', playerId: p.id, projectId: v.data.project.id,
    code: v.data.project.slots[0].codes[0], quantity: 1, requestId: crypto.randomUUID() };
  for (const override of [{ quantity: 0 }, { quantity: .5 }, { quantity: -1 }, { quantity: '1' }, { quantity: 100 },
    { merit: 999 }, { ownerId: crypto.randomUUID() }, { day: '2099-01-01' }])
    await assert.rejects(f.service.act(p.owner, { ...body, ...override }), e => e.code === 'INVALID_REQUEST');
  await assert.rejects(f.service.act(p.owner, { ...body, code: 'MAT-001' }), /vật tư|vật phẩm/i);
  await assert.rejects(f.service.act(p.owner, { ...body, playerId: crypto.randomUUID() }), e => e.code === 'PLAYER_NOT_FOUND');
  p.patch(s => { s.sect.joined = false; s.sect.id = ''; });
  await assert.rejects(f.service.act(p.owner, body), /tông môn/i);
});

test('queued reads and supplies preserve a newer sync checkpoint without counting its elapsed second again', async () => {
  const f = await fixture(), p = await f.create(), initial = await f.read(p), startedAt = f.clock.now;
  const body = { action: 'supply', playerId: p.id, projectId: initial.data.project.id,
    code: 'MAT-002', quantity: 1, requestId: crypto.randomUUID() };
  p.patch(s => { s.bag['MAT-002'] = 2; });
  let entered, release;
  const locked = new Promise(resolve => { entered = resolve; });
  const blocker = f.repo.run(async () => { entered(); await new Promise(resolve => { release = resolve; }); });
  await locked;
  f.clock.now = startedAt + 1000;
  const syncing = f.players.sync(p.owner, p.id);
  f.clock.now = startedAt;
  const reading = f.read(p), supplying = f.service.act(p.owner, body);
  release();
  await blocker;
  const [synced, read, supplied] = await Promise.all([syncing, reading, supplying]);
  assert.equal(synced.state.progress.meditate, 1);
  for (const response of [read, supplied]) {
    assert.equal(response.state.lastUpdate, startedAt + 1000);
    assert.equal(response.serverTime, startedAt + 1000);
    assert.equal(response.state.progress.meditate, 1);
    assert.equal(response.state.tick, 1);
  }
  const saved = await f.repo.get(p.id);
  assert.equal(saved.state.lastUpdate, startedAt + 1000);
  assert.equal(saved.lastSeenAt, startedAt + 1000);
  f.clock.now = startedAt + 2000;
  const next = await f.players.sync(p.owner, p.id);
  assert.equal(next.state.progress.meditate, 2);
  assert.equal(next.state.tick, 2);
});

test('reading and supplying preserve paused shield and ward timers for the later offline sync', async () => {
  const f = await fixture(), p = await f.create(), startedAt = f.clock.now;
  p.patch(s => {
    s.presencePaused = true; s.bag['MAT-002'] = 2;
    Object.assign(s.designCombat, { shield: 100, shieldEnd: startedAt + 30000, ward: { reduce: .15, end: startedAt + 30000 } });
  });
  const before = await f.repo.get(p.id);
  f.clock.now += 3600000;
  const read = await f.read(p);
  assert.deepEqual(read.state.designCombat, before.state.designCombat);
  const supplied = await f.service.act(p.owner, { action: 'supply', playerId: p.id,
    projectId: read.data.project.id, code: 'MAT-002', quantity: 1, requestId: crypto.randomUUID() });
  assert.deepEqual(supplied.state.designCombat, before.state.designCombat);
  assert.equal(supplied.state.lastUpdate, startedAt);
  assert.equal((await f.repo.get(p.id)).lastSeenAt, startedAt);
  const synced = await f.players.sync(p.owner, p.id);
  assert.equal(synced.state.designCombat.shield, 100);
  assert.equal(synced.state.designCombat.shieldEnd, startedAt + 3630000);
  assert.deepEqual(synced.state.designCombat.ward, { reduce: .15, end: startedAt + 3630000 });
  assert.equal(synced.state.progress.meditate, 0);
  assert.equal(synced.state.tick, 0);
});

test('queued intents use the locked UTC+7 day while successful receipts replay with the current day view', async () => {
  const f = await fixture(Date.UTC(2026, 10, 25, 16, 59, 59)), p = await f.create();
  const priorId = crypto.randomUUID(), first = await f.supply(p, 0, 1, priorId), startedAt = f.clock.now;
  p.patch(s => { s.bag['MAT-002'] = 2; });
  const original = { action: 'supply', playerId: p.id, projectId: first.data.project.id,
    code: 'MAT-002', quantity: 1, requestId: priorId };
  let entered, release;
  const locked = new Promise(resolve => { entered = resolve; });
  const blocker = f.repo.run(async () => { entered(); await new Promise(resolve => { release = resolve; }); });
  await locked;
  const results = Promise.allSettled([
    f.service.act(p.owner, { ...original, requestId: crypto.randomUUID() }),
    f.service.act(p.owner, original)
  ]);
  f.clock.now = startedAt + 1000;
  release();
  await blocker;
  const [intent, replay] = await results;
  assert.equal(intent.status, 'rejected');
  assert.match(intent.reason.message, /đổi ngày/i);
  assert.equal(replay.status, 'fulfilled');
  assert.equal(replay.value.replayed, true);
  assert.equal(replay.value.serverTime, startedAt + 1000);
  assert.equal(replay.value.data.project.day, '2026-11-26');
  assert.equal(replay.value.data.participation.remaining, 3);
  assert.equal(replay.value.data.factions[0].reputation, 1);
  assert.equal((await p.state()).bag['MAT-002'], 2);
  assert.equal((await p.state()).lastUpdate, startedAt);
});

module.exports = { fixture };
