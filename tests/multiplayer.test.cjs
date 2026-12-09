'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');

const { fixture } = require('./helpers/multiplayer.js');

test('đạo lữ cần tình nghĩa, lời mời và chấp nhận từ đúng người; cả hai trả phí một lần', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create(), c = await t.create();
  await assert.rejects(t.act(a, 'partner', 'gift', b), /bạn bè/);
  t.friend(a, b); t.friend(b, c);
  await assert.rejects(t.act(a, 'partner', 'invite', b), /80|tình nghĩa/);
  for (let i = 0; i < 8; i++) { await t.act(a, 'partner', 'gift', b); t.clock.now += 60000; }
  await t.act(a, 'partner', 'invite', b);
  assert.equal((await a.state()).social.partner, null);
  await assert.rejects(t.act(a, 'partner', 'accept', b), /lời mời/);
  await assert.rejects(t.act(c, 'partner', 'accept', b), /lời mời/);
  const beforeA = (await a.state()).stone, beforeB = (await b.state()).stone;
  const id = crypto.randomUUID();
  const accepted = await t.act(b, 'partner', 'accept', a, id);
  assert.equal(accepted.data.partner.playerId, a.id);
  assert.equal((await a.state()).social.partner.playerId, b.id);
  assert.equal((await a.state()).stone, beforeA - 2340);
  assert.equal((await b.state()).stone, beforeB - 2340);
  const replay = await t.act(b, 'partner', 'accept', a, id);
  assert.equal(replay.replayed, true);
  assert.equal((await a.state()).stone, beforeA - 2340);
  await assert.rejects(t.act(b, 'partner', 'break', a, id), e => e.code === 'REQUEST_ID_REUSED');
});

test('song tu cập nhật cả hai revision, chỉ phát thưởng một lần và dùng chung hồi chiêu', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await t.bond(a, b);
  const beforeA = await t.repo.get(a.id), beforeB = await t.repo.get(b.id), id = crypto.randomUUID();
  const result = await t.act(a, 'partner', 'cultivate', b, id);
  assert.ok(result.result.gain > 0);
  assert.ok((await a.state()).qi > beforeA.state.qi);
  assert.ok((await b.state()).qi > beforeB.state.qi);
  assert.equal((await t.repo.get(a.id)).revision, beforeA.revision + 1);
  assert.equal((await t.repo.get(b.id)).revision, beforeB.revision + 1);
  const qi = (await a.state()).qi;
  await t.act(a, 'partner', 'cultivate', b, id);
  assert.equal((await a.state()).qi, qi);
  await assert.rejects(t.act(b, 'partner', 'cultivate', a), /điều tức/);
  t.clock.now += 600000;
  await t.act(b, 'partner', 'cultivate', a);
  assert.equal((await a.state()).social.partner.sessions, 2);
});

test('ly duyên áp thời gian chờ cho hai người; không thể dùng lệnh NPC để lấy thưởng', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await t.bond(a, b);
  await t.act(a, 'partner', 'break', b);
  for (const p of [a, b]) {
    const state = await p.state();
    assert.equal(state.social.partner, null);
    assert.equal(state.social.partnerRebindAt, t.clock.now + 86400000);
    const rec = await t.repo.get(p.id);
    for (const type of ['bindPartner', 'songTu', 'breakPartner', 'duel'])
      await assert.rejects(t.service.command(p.owner, p.id, { protocolVersion: C.VERSION, requestId: crypto.randomUUID(), expectedRevision: rec.revision, type, payload: ['bindPartner', 'duel'].includes(type) ? { id: 'trieu-nguyet' } : {} }), /Hãy mở Đạo lữ.*Sinh Tử Đài/);
  }
});

test('kết duyên thiếu tiền rollback toàn bộ; không chiếm hai đạo lữ khi chấp nhận cạnh tranh', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create(), c = await t.create();
  t.friend(a, b); t.friend(c, b);
  for (let i = 0; i < 8; i++) {
    await t.act(a, 'partner', 'gift', b); await t.act(c, 'partner', 'gift', b); t.clock.now += 60000;
  }
  await t.act(a, 'partner', 'invite', b); await t.act(c, 'partner', 'invite', b);
  await b.patch(s => { s.stone = 0; });
  const before = (await a.state()).stone;
  await assert.rejects(t.act(b, 'partner', 'accept', a), /linh thạch/);
  assert.equal((await a.state()).stone, before);
  assert.equal((await a.state()).social.partner, null);
  await b.patch(s => { s.stone = 1e8; });
  const results = await Promise.allSettled([t.act(b, 'partner', 'accept', a), t.act(b, 'partner', 'accept', c)]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  assert.equal([await a.state(), await c.state()].filter(s => s.social.partner).length, 1);
});

test('đạo lữ mất hiệu lực khi đối phương tọa hóa, thay nhân vật hoặc chặn nhau', async () => {
  for (const reason of ['death', 'reborn', 'block', 'unfriend']) {
    const t = await fixture(), a = await t.create(), b = await t.create();
    await t.bond(a, b);
    assert.ok(new H.Game(await a.state()).partnerRate() > 0);
    if (reason === 'death') await b.patch(s => { s.death = { cause: 'pvp', at: t.clock.now }; s.hp = 0; });
    if (reason === 'reborn') t.repo.dropPlayer(b.id);
    if (reason === 'block') t.repo.s.friendBlocks.add([a.owner, b.owner].sort().join('|'));
    if (reason === 'unfriend') t.repo.s.friendships.delete([a.owner, b.owner].sort().join('|'));
    assert.equal((await a.state()).social.partner, null, reason);
    assert.equal(new H.Game(await a.state()).partnerRate(), 0, reason);
  }
});

test('lời mời hết hạn, tự tặng lễ và gửi trường ngoài hợp đồng bị từ chối', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await t.bond(a, b);
  await assert.rejects(t.act(a, 'partner', 'gift', a), /chính mình/);
  await assert.rejects(t.social.act(a.owner, 'partner', { action: 'gift', id: b.owner, playerId: a.id, targetPlayerId: b.id, requestId: crypto.randomUUID(), affinity: 100 }), e => e.code === 'INVALID_REQUEST');
  await t.act(a, 'partner', 'break', b);
  t.clock.now += 86400000;
  for (let i = 0; i < 5; i++) { await t.act(a, 'partner', 'gift', b); t.clock.now += 60000; }
  await t.act(a, 'partner', 'invite', b);
  t.clock.now += 86400001;
  await assert.rejects(t.act(b, 'partner', 'accept', a), /lời mời|hết hạn/);
});

test('Sinh Tử Đài chỉ trả người thật cùng cảnh giới, không lộ state/seed hoặc tạo đối thủ giả', async () => {
  const t = await fixture(), a = await t.create();
  assert.deepEqual((await t.social.read(a.owner, 'arena')).data.opponents, []);
  const b = await t.create(), c = await t.create(), d = await t.create();
  await c.patch(s => { s.realm = 4; });
  await d.patch(s => { s.death = { cause: 'pvp', at: t.clock.now }; s.hp = 0; });
  const data = (await t.social.read(a.owner, 'arena')).data;
  assert.deepEqual(data.opponents.map(p => p.id), [b.owner]);
  assert.ok(data.opponents[0].power > 0);
  assert.doesNotMatch(JSON.stringify(data), /rngSeed|rngCounter|"bag"|"state"/);
  await assert.rejects(t.act(a, 'arena', 'duel', a), /chính mình/);
  await assert.rejects(t.act(a, 'arena', 'duel', c), /cảnh giới/);
  await assert.rejects(t.act(a, 'arena', 'duel', d), /tọa hóa/);
});

test('đấu người thật dùng chiến lực thật, lưu lịch sử, giữ requestId và không sửa đối thủ thụ động', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await a.patch(s => { s.realm = 3; s.stage = 10; s.pavilion.canCot = 20; });
  const before = await t.repo.get(b.id), id = crypto.randomUUID();
  // Chọn seed đầu tiên tạo kết quả thắng để kiểm tra nhánh thưởng mà không thay RNG production.
  const { seededRng } = require('../server/services/player-service.js');
  const probability = H.F.win_probability(new H.Game(await a.state()).stats().CP, new H.Game(await b.state()).stats().CP, 3);
  const row = t.repo.s.players.get(a.id);
  for (let i = 0; i < 1000; i++) { const seed = i.toString(16).padStart(64, '0'); if (seededRng(seed, 0)() < probability) { row.rngSeed = seed; row.rngCounter = 0; break; } }
  const duel = await t.act(a, 'arena', 'duel', b, id);
  assert.equal(duel.result.win, true);
  assert.equal(duel.result.opponent.playerId, b.id);
  assert.ok(duel.result.reward > 0);
  assert.equal(duel.data.history.length, 1);
  const replay = await t.act(a, 'arena', 'duel', b, id);
  assert.equal(replay.replayed, true);
  assert.equal(replay.data.history.length, 1);
  assert.equal((await t.repo.get(b.id)).revision, before.revision);
  await assert.rejects(t.act(a, 'arena', 'duel', b), /điều tức|chờ/);
});

test('cộng đồng tông môn đọc thành viên thật và cập nhật khi quyên góp, rời tông hoặc chết', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create(), c = await t.create();
  for (const p of [a, b]) await p.patch(s => { s.sect.joined = true; s.sect.id = 'huyetsat'; s.sect.earned = 100; });
  await c.patch(s => { s.sect.joined = true; s.sect.id = 'thanhvan'; s.sect.earned = 900; });
  let data = (await t.social.read(a.owner, 'sect')).data;
  assert.equal(data.memberCount, 2);
  assert.equal(data.totalContribution, 200);
  assert.deepEqual(new Set(data.members.map(m => m.id)), new Set([a.owner, b.owner]));
  await b.patch(s => { s.sect.earned += 50; });
  data = (await t.social.read(a.owner, 'sect')).data;
  assert.equal(data.totalContribution, 250);
  assert.equal(data.me.rank, 2);
  await b.patch(s => { s.death = { cause: 'combat', at: t.clock.now }; s.hp = 0; });
  data = (await t.social.read(a.owner, 'sect')).data;
  assert.equal(data.memberCount, 1);
  assert.equal(data.totalContribution, 100);
  await a.patch(s => { s.sect.joined = false; s.sect.id = ''; });
  await assert.rejects(t.social.read(a.owner, 'sect'), /tông môn/);
});

module.exports = { fixture };

test('di trú V10 loại buff đạo lữ và danh vọng NPC, giữ bản lưu chính thức khi nạp lại', async () => {
  const t = await fixture(), a = await t.create();
  const state = await a.state(); state.version = 10;
  state.social.partner = { id: 'trieu-nguyet', since: t.clock.now, songTuAt: 0, sessions: 99 };
  state.social.friends['trieu-nguyet'] = { affinity: 100, metAt: t.clock.now };
  state.social.pvp = { rating: 4999, wins: 9999, losses: 0, streak: 9999, best: 4999, lastAt: 0 };
  const migrated = H.normalize(state, t.clock.now);
  assert.equal(migrated.social.partner, null);
  assert.equal(migrated.social.pvp.rating, 1000);
  assert.equal(migrated.social.pvp.wins, 0);
  migrated.social.pvp.rating = 1234; migrated.social.pvp.wins = 8;
  assert.equal(H.normalize(migrated, t.clock.now).social.pvp.rating, 1234);
  assert.equal(H.normalize(migrated, t.clock.now).social.pvp.wins, 8);
});

test('thua Sinh Tử Đài ghi tọa hóa và gửi lại trận tử vong không áp dụng hai lần', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  const { seededRng } = require('../server/services/player-service.js');
  const probability = H.F.win_probability(new H.Game(await a.state()).stats().CP, new H.Game(await b.state()).stats().CP, 3);
  const row = t.repo.s.players.get(a.id);
  for (let i = 0; i < 100; i++) {
    const seed = i.toString(16).padStart(64, '0');
    if (seededRng(seed, 0)() >= probability) { row.rngSeed = seed; row.rngCounter = 0; break; }
  }
  const id = crypto.randomUUID(), beforeB = await t.repo.get(b.id);
  const result = await t.act(a, 'arena', 'duel', b, id);
  assert.equal(result.result.win, false);
  assert.equal(result.died, true);
  assert.equal((await a.state()).death.cause, 'pvp');
  assert.equal((await t.act(a, 'arena', 'duel', b, id)).replayed, true);
  assert.equal((await t.repo.get(b.id)).revision, beforeB.revision);
  assert.equal(result.data.history.length, 1);
});

test('gameplay sync gỡ buff khi đối phương đã chết, không đợi mở lại Giao du', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await t.bond(a, b);
  await b.patch(s => { s.death = { cause: 'combat', at: t.clock.now }; s.hp = 0; });
  const synced = await t.service.sync(a.owner, a.id, {});
  assert.equal(synced.state.social.partner, null);
  assert.equal(new H.Game(synced.state).partnerRate(), 0);
});

test('giao dịch cũ không áp vào đạo thân mới của cùng tài khoản', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  t.friend(a, b);
  const body = { action: 'duel', id: b.owner, playerId: a.id, targetPlayerId: b.id, requestId: crypto.randomUUID() };
  const old = structuredClone(t.repo.s.players.get(a.id));
  t.repo.dropPlayer(a.id);
  old.id = crypto.randomUUID(); t.repo.s.players.set(old.id, old);
  await assert.rejects(t.social.act(a.owner, 'arena', body), e => e.code === 'PLAYER_NOT_FOUND');
  assert.equal(t.repo.s.players.get(old.id).revision, old.revision);
});

test('ý định thiếu định danh đạo thân bị từ chối trước khi đấu', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await assert.rejects(t.social.act(a.owner, 'arena', { action: 'duel', id: b.owner, requestId: crypto.randomUUID() }), e => e.code === 'INVALID_REQUEST');
  assert.equal((await a.state()).social.pvp.wins + (await a.state()).social.pvp.losses, 0);
});

test('quan hệ đã mất hiệu lực không phục hồi khi kết bạn lại', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await t.bond(a, b);
  const revision = (await t.repo.get(a.id)).revision;
  t.repo.s.friendships.delete([a.owner,b.owner].sort().join('|'));
  assert.equal((await t.social.read(a.owner, 'partner')).data.partner, null);
  t.friend(a, b);
  const again = await t.social.read(a.owner, 'partner');
  assert.equal(again.data.partner, null);
  assert.ok(again.revision > revision);
});

test('hồi chiêu trận mới sau một ngày ngoại tuyến không bị sync dời thêm một ngày', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  const { seededRng } = require('../server/services/player-service.js');
  const row = t.repo.s.players.get(a.id);
  for (let i=0;i<100;i++) { const seed=i.toString(16).padStart(64,'0'); if(seededRng(seed,0)()<.5){ row.rngSeed=seed; break; } }
  t.clock.now += 86400000;
  await t.act(a, 'arena', 'duel', b);
  assert.equal((await a.state()).social.pvp.lastAt, t.clock.now);
  await t.service.sync(a.owner,a.id,{});
  assert.equal((await a.state()).social.pvp.lastAt, t.clock.now);
});

test('không lên Sinh Tử Đài khi đang tham gia bí cảnh tự động', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await a.patch(s => { new H.Game(s,()=>.5).startDungeon({id:H.DUNGEONS[0].id},t.clock.now); });
  await assert.rejects(t.act(a,'arena','duel',b), /giao chiến|bí cảnh|thử thách/);
});

test('Niết Bàn cứu người thua đúng một lần và giữ hồi chiêu sau đồng bộ', async () => {
  const t=await fixture(),a=await t.create(),b=await t.create();
  // Cùng xuất thân để lực chiến bằng nhau; ngưỡng gieo thua 0,5 không phụ thuộc hồ sơ ngẫu nhiên.
  await a.patch(s=>{s.path='the';s.race='pham';s.realm=7;s.stage=1;});
  await b.patch(s=>{s.path='the';s.race='pham';s.realm=7;s.stage=1;});
  const {seededRng}=require('../server/services/player-service.js');
  const forceLoss=()=>{const row=t.repo.s.players.get(a.id);for(let i=0;i<100;i++){const seed=i.toString(16).padStart(64,'0');if(seededRng(seed,0)()>=.5){row.rngSeed=seed;row.rngCounter=0;break;}}};
  forceLoss();t.clock.now+=86400000;
  const first=await t.act(a,'arena','duel',b);
  assert.equal(first.result.win,false);assert.equal(first.died,false);assert.ok(first.state.hp>0);
  assert.equal(first.state.guardianReadyAt,t.clock.now+3600000);
  await t.service.sync(a.owner,a.id,{});
  assert.equal((await a.state()).guardianReadyAt,t.clock.now+3600000);
  t.clock.now+=25000;forceLoss();
  const second=await t.act(a,'arena','duel',b);
  assert.equal(second.died,true);
});

test('xuất dữ liệu có quan hệ/trận đấu và xóa dữ liệu game dọn quan hệ liên quan', async () => {
  const t=await fixture(),a=await t.create(),b=await t.create();
  await t.bond(a,b);
  await t.act(a,'arena','duel',b);
  const data=await t.service.exportData(a.owner);
  assert.equal(data.relationships.length,1);assert.equal(data.arenaMatches.length,1);
  assert.doesNotMatch(JSON.stringify(data),/rngSeed|rng_seed/);
  await t.service.eraseData(a.owner,{confirm:'delete-my-game-data'});
  assert.equal(t.repo.s.relationships.size,0);assert.equal(t.repo.s.arenaMatches.size,0);
  assert.equal((await b.state()).social.partner,null);
});
