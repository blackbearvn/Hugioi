'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');

const NOW = 1800000000000;
const OWNER = '00000000-0000-4000-8000-00000000000a';
const PLAYER = '10000000-0000-4000-8000-00000000000a';
const PROJECT = '20000000-0000-4000-8000-00000000000a';
const data = () => ({ project: { id: PROJECT, day: '2027-01-15', sectId: 'huyetsat', title: 'Dựng dược viên', completedAt: 0,
  slots: [{ id: 'herbs', label: 'Linh thảo', required: 2, supplied: 0, codes: ['HERB-001'], perUnit: 1 }] },
  participation: { supplied: 0, remaining: 3, canClaim: false, claimed: false }, contributors: [],
  factions: [{ id: 'huyetsat', name: 'Huyết Sát Môn', alignment: 'Ma đạo', reputation: 2, standing: 'Khách lạ', relation: 'Đồng môn' }],
  rules: { dailyCap: 3, meritPerUnit: 5, completionMerit: 10 } });

function fixture() {
  const context = vm.createContext({ HU_GAME: H, HU_COMMANDS: C, crypto: webcrypto, AbortSignal, AbortController, setTimeout, clearTimeout });
  vm.runInContext(require('./helpers/client-source.js').clientSource('client/session/remote-session.js'), context);
  const calls = [];
  const session = new context.HU_REMOTE_SESSION.RemoteSession({ clock: () => NOW, auth: { accessToken: async () => 'original-token' },
    fetchImpl: async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200, json: async () => response() }; } });
  session.accountId = OWNER; session.playerId = PLAYER; session.serverContentVersion = 'test';
  session.game.s.created = true; session.game.s.realm = 3; session.game.s.sect.joined = true; session.game.s.sect.id = 'huyetsat';
  session.game.s.bag['HERB-001@4'] = 3;
  const response = () => ({ protocolVersion: C.VERSION, schemaVersion: H.VERSION, contentVersion: 'test',
    serverTime: NOW, revision: 4, playerId: PLAYER, domain: 'sect-work', state: structuredClone(session.game.s), data: data(),
    result: { action: 'supply', code: 'HERB-001@4', quantity: 2, units: 2, merit: 10 } });
  return { session, calls, response };
}

test('tải công trình qua social cache và áp snapshot có revision từ máy chủ', async () => {
  const f = fixture();
  const work = await f.session.loadSocial('sect-work');
  assert.ok(work?.project, 'sect-work must be a supported social domain');
  assert.equal(work.project.id, PROJECT);
  assert.equal(f.session.revision, 4);
  assert.equal(f.session.multiplayer['sect-work'].participation.remaining, 3);
  await f.session.loadSocial('sect-work');
  assert.equal(f.calls.length, 1);
});

test('góp đúng biến thể và số lượng; retry giữ receipt và định danh đạo thân', async () => {
  const f = fixture();
  assert.equal(typeof f.session.sectWorkAct, 'function');
  const bodies = [];
  f.session.fetch = async (url, init) => {
    assert.ok(url.endsWith('/social/sect-work'));
    bodies.push(JSON.parse(init.body));
    if (bodies.length === 1) throw new TypeError('lost committed response');
    return { ok: true, status: 200, json: async () => f.response() };
  };
  const result = await f.session.sectWorkAct('supply', { projectId: PROJECT, code: 'HERB-001@4', quantity: 2, playerId: PLAYER });
  assert.equal(result.merit, 10);
  assert.equal(bodies.length, 2);
  assert.deepEqual(bodies[0], bodies[1]);
  assert.equal(bodies[0].playerId, PLAYER);
  assert.equal(bodies[0].code, 'HERB-001@4');
  assert.equal(bodies[0].quantity, 2);
  assert.match(bodies[0].requestId, /^[0-9a-f-]{36}$/);
});

test('giao dịch xếp hàng không chạy sau khi chuyển đạo thân', async () => {
  const f = fixture();
  assert.equal(typeof f.session.sectWorkAct, 'function');
  let release, entered;
  const started = new Promise(resolve => { entered = resolve; });
  f.session.run(() => new Promise(resolve => { release = resolve; entered(); }));
  await started;
  const pending = f.session.sectWorkAct('claim', { projectId: PROJECT });
  f.session.disconnect();
  release();
  await assert.rejects(pending, /Phiên chơi|đạo thân/i);
  assert.equal(f.calls.length, 0);
});

test('xác nhận thuộc đạo thân cũ không thể góp đồ của đạo thân hiện tại', async () => {
  const f = fixture();
  assert.equal(typeof f.session.sectWorkAct, 'function');
  await assert.rejects(f.session.sectWorkAct('supply', { projectId: PROJECT, code: 'HERB-001', quantity: 1,
    playerId: '10000000-0000-4000-8000-00000000000b' }), /đạo thân|Phiên chơi/i);
  assert.equal(f.calls.length, 0);
});

test('không gửi lại góp công trình bằng token phiên mới khi đang lấy token', async () => {
  const f = fixture();
  assert.equal(typeof f.session.sectWorkAct, 'function');
  let entered, release;
  const started = new Promise(resolve => { entered = resolve; });
  f.session.auth.accessToken = async () => { entered(); return new Promise(resolve => { release = resolve; }); };
  const pending = f.session.sectWorkAct('supply', { projectId: PROJECT, code: 'HERB-001@4', quantity: 1 });
  await started;
  f.session.disconnect();
  release('new-account-token');
  await assert.rejects(pending, /Phiên chơi|đạo thân/i);
  assert.equal(f.calls.length, 0);
});

test('RemoteSession tích hợp dịch vụ công trình thật: tiêu đúng phẩm chất, nhận cống hiến và giữ heartbeat', async () => {
  const { PlayerService } = require('../server/services/player-service.js');
  const { SectWorkService } = require('../server/services/sect-work-service.js');
  const { MemorySectWork } = require('./helpers/memory-sect-work.js');
  const repo = new MemorySectWork(), players = new PlayerService({ repository: repo, clock: () => NOW, contentVersion: 'test' });
  const service = new SectWorkService({ repository: repo, clock: () => NOW, contentVersion: 'test' });
  const ticket = await players.previewCreation(OWNER);
  const player = await players.createPlayer(OWNER, { ticketId: ticket.ticketId, name: 'Vân Lam', gender: 'nu', talent: { ngoTinh: 8 } });
  const row = repo.s.players.get(player.playerId), state = JSON.parse(row.state);
  state.sect.joined = true; state.sect.id = 'thanhvan'; state.bag['MAT-002@4'] = 2; state.bag['MAT-002'] = 1;
  row.state = JSON.stringify(state);
  const f = fixture(); f.session.playerId = player.playerId; f.session.game = new H.Game(structuredClone(state));
  f.session.fetch = async (url,init) => {
    assert.ok(url.endsWith('/social/sect-work'));
    const response = init.method === 'POST' ? await service.act(OWNER,JSON.parse(init.body)) : await service.read(OWNER);
    return new Response(JSON.stringify(response),{ status: 200, headers: { 'content-type': 'application/json' } });
  };
  const work = await f.session.loadSocial('sect-work');
  await f.session.sectWorkAct('supply', { projectId: work.project.id, code: 'MAT-002@4', quantity: 2 });
  assert.equal(f.session.game.count('MAT-002@4'),0);
  assert.equal(f.session.game.count('MAT-002'),1);
  assert.equal(f.session.game.s.sect.contribution,10);
  assert.equal(f.session.multiplayer['sect-work'].participation.remaining,1);
  assert.equal((await repo.get(player.playerId)).lastSeenAt,NOW);
});
