/* Nhập Ma V1: nguồn, giữ đạo lộ, Ma kỹ và Tâm Ma. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');
const H = require('../engine/game.js');

async function fresh() {
  const t = await setup(); await t.create('Ma Tu');
  const now = t.clock.now, g = new H.Game(structuredClone(await t.state()));
  g.s.lastUpdate = now;
  return { t, g, now };
}

function fight(g, now) {
  const seq = [.1, .1, .99]; let i = 0;
  g.rng = () => seq[Math.min(seq.length - 1, i++)];
  g.startExploration({}, now);
  g.s.enemyKind = 'thường';
  g.exploreChoice({ index: 0 }, now);
  g.rng = () => .99;
  g.s.hp = g.stats(now).HP; g.s.mp = g.maxMp();
  return g.s.exploration.active.battle;
}

test('chưa đủ Tâm Ma thì không nhập Ma từ Tâm Ma', async () => {
  const { g } = await fresh();
  assert.equal(g.demonOrigin(), null);
  assert.throws(() => g.enterDemon({ origin: 'heart_demon' }), /Tâm Ma/i);
});

test('lệnh Nhập Ma đi qua máy chủ và lưu trạng thái', async () => {
  const t = await setup(); await t.create('Ma Tu');
  await t.patch(st => { st.tamMa = H.DEMON.threshold; });
  const out = await t.cmd('enterDemon', { origin: 'heart_demon' });
  assert.equal(out.state.demon.active, true);
  assert.equal(out.state.demon.origin, 'heart_demon');
  assert.ok(out.state.karma.log.some(e => e.key === 'nhap_ma'));
});

test('Tâm Ma đủ cao mở nguồn Tâm Ma, giữ đạo lộ và mở Ma kỹ', async () => {
  const { g, now } = await fresh();
  g.s.tamMa = H.DEMON.threshold;
  assert.equal(g.demonOrigin(), 'heart_demon');
  const out = g.enterDemon({ origin: 'heart_demon' });
  assert.equal(out.active, true);
  assert.equal(g.s.demon.origin, 'heart_demon');
  assert.equal(g.s.demon.path, g.s.path);
  assert.ok(g.s.demon.active);
  assert.ok(g.s.tamMa > H.DEMON.threshold);
  assert.equal(g.s.karma.flags.nhap_ma, 'heart_demon');
  assert.ok(out.skill.name);
});

test('Ma kỹ gây sát thương, trừ linh lực, tăng Tâm Ma và có hồi chiêu', async () => {
  const { g, now } = await fresh();
  g.s.tamMa = H.DEMON.threshold;
  g.enterDemon({ origin: 'heart_demon' });
  const b = fight(g, now), mp = g.s.mp, enemy = b.enemyHp, tam = g.s.tamMa;
  const out = g.battleAct({ action: 'demon' }, now);
  assert.ok(out.dealt > 0);
  assert.ok(g.s.mp < mp);
  assert.ok(b.enemyHp < enemy);
  assert.ok(g.s.tamMa >= tam);
  assert.equal(g.s.demon.known, true);
  assert.ok(b.cd.demon > 0);
  assert.throws(() => g.battleAct({ action: 'demon' }, now), /hồi/i);
});

test('ma khí đã lộ bị Thanh Vân từ chối, Huyết Sát vẫn nhận', async () => {
  const t = await setup(); await t.create('Ma Tu');
  await t.patch(st => {
    st.rootMeasured = true; st.roots = [70, 60, 30, 30, 30]; st.rootType = 'Song';
    st.demon = { active: true, origin: 'heart_demon', path: st.path, known: true, at: st.lastUpdate };
  });
  await assert.rejects(t.cmd('joinSect', { id: 'thanhvan' }), /ma khí/i);
  const joined = await t.cmd('joinSect', { id: 'huyetsat' });
  assert.equal(joined.state.sect.joined, true);
});

test('ma khí lộ ra: Thanh Vân trục xuất, Huyết Sát thưởng cống hiến', async () => {
  const { g } = await fresh();
  g.s.demon = { active: true, origin: 'heart_demon', path: g.s.path, known: true, at: g.s.lastUpdate };
  g.s.sect = { ...H.sectDefault(), joined: true, id: 'thanhvan' };
  g.demonExpose();
  assert.equal(g.s.sect.joined, false);
  assert.ok(g.s.karma.flags.bi_tong_mon_truc_xuat);
  g.s.sect = { ...H.sectDefault(), joined: true, id: 'huyetsat', contribution: 10 };
  g.demonExpose();
  assert.equal(g.s.sect.contribution, 60);
  assert.ok(g.s.karma.flags.huyet_sat_hoan_nghenh);
});

test('ma khí đã lộ khiến NPC chính đạo từ chối giao dịch', async () => {
  const { g } = await fresh();
  g.s.demon = { active: true, origin: 'heart_demon', path: g.s.path, known: true, at: g.s.lastUpdate };
  g.s.stone = 1e12;
  assert.throws(() => g.npcOffer({ id: 'NPC002' }), /ma khí/i);
  const gift = H.DESIGN.npc.NPC002.likes;
  g.add(gift);
  assert.throws(() => g.npcGift({ id: 'NPC002', code: gift }), /ma khí/i);
});

test('Ma kỹ mỗi đạo lộ dùng đúng chiêu của đạo lộ đó', async () => {
  for (const path of ['the', 'phap', 'kiem']) {
    const { g, now } = await fresh();
    g.s.path = path === 'kiem' ? 'phap' : path; g.s.branch = path === 'kiem' ? 'kiem' : '';
    g.s.realm = 2; g.s.tamMa = H.DEMON.threshold;
    g.enterDemon({ origin: 'heart_demon' });
    const b = fight(g, now);
    g.battleAct({ action: 'demon' }, now);
    assert.ok(b.log.some(line => line.includes(H.DEMON.skills[path].name)), path);
    assert.ok(b.enemyHp < b.enemyMax);
  }
});
