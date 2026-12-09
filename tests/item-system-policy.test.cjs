'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const NOW = 1_800_000_000_000;

function make(branch = 'nho') {
  const body = ['kim_than', 'ba_the', 'huyen_anh', 'cuong_bao_chien_the'].includes(branch);
  const s = H.createCharacter({ name: 'Vân Hà', gender: 'nu', race: 'pham', age: 18,
    talent: { ngoTinh: 8 }, path: body ? 'the' : 'phap', branch: branch === 'nho' ? '' : branch }, NOW, () => .99);
  const g = new H.Game(s, () => .99);
  s.realm = 2; s.stage = 1; s.learned = {}; s.activeManuals = []; s.equipment = []; s.bag = {};
  s.stone = 1e12; s.hp = g.stats().HP; s.mp = g.maxMp();
  return g;
}

test('new equipment and custom pills use their own valuation, not the legacy 2^sub pill price', () => {
  const g = make();
  assert.equal(g.price('EQ-DL-001'), 1_500_000);
  assert.equal(g.price('EQ-DL-001@4'), 24_000_000);
  assert.equal(g.price('PILL-DL-001'), 500_000);
  assert.equal(g.price('PILL-DL-001@4'), 750_000);
});

test('NPC sale credits 25 percent for new pills and 40 percent for new equipment', () => {
  const g = make();
  for (const [key, want] of [['PILL-DL-001', 125_000], ['PILL-DL-001@4', 187_500], ['EQ-DL-001', 600_000]]) {
    g.add(key); const before = g.s.stone;
    assert.equal(g.sell({ code: key }, NOW), want, key);
    assert.equal(g.s.stone, before + want, key);
    assert.equal(g.count(key), 0);
  }
});

test('legacy item prices and sale behavior remain compatible', () => {
  const g = make();
  assert.equal(g.price('PILL-001'), 50);
  assert.equal(g.price('PILL-001@4'), 800);
  g.add('PILL-001@4');
  assert.equal(g.sell({ code: 'PILL-001@4' }, NOW), 320);
});

test('Nho active manuals match the actual empty player branch', () => {
  const g = make();
  assert.equal(g.manualAffinity(H.item('BT-DL-001')), 1);
  g.s.learned['BT-DL-001'] = 1;
  assert.equal(g.manualPower('BT-DL-001'), 1);
  g.s.branch = 'kiem';
  assert.equal(g.manualAffinity(H.item('BT-DL-001')), .85);
});

test('wrong-path manuals can be learned but retain the opposite affinity penalty', () => {
  const g = make(); g.add('BT-DL-005');
  assert.doesNotThrow(() => g.learn({ code: 'BT-DL-005' }, NOW));
  assert.equal(g.manualAffinity(H.item('BT-DL-005')), .6);
});

test('a four-role set with one Ha piece grants only its two-piece bonus', () => {
  const g = make();
  g.s.equipment = ['EQ-DL-001@1', 'EQ-DL-002@1', 'EQ-DL-003@1', 'EQ-DL-004'];
  const b = g.itemBonuses(NOW), info = g.itemSetInfo(NOW).find(x => x.branchId === 'nho');
  assert.equal(b.maxMp, .09);
  assert.equal(info.count, 4);
  assert.equal(info.qualityCount, 3);
  assert.equal(info.active2, true);
  assert.equal(info.active4, false);
});

test('a complete Trung set activates its mechanic only on its matching branch', () => {
  const g = make();
  g.s.equipment = ['EQ-DL-001@1', 'EQ-DL-002@1', 'EQ-DL-003@1', 'EQ-DL-004@1'];
  assert.equal(g.itemSetInfo(NOW).find(x => x.branchId === 'nho').active4, true);
  assert.equal(g.itemBonuses(NOW).manualDamage, .02);
  g.s.branch = 'kiem';
  assert.equal(g.itemSetInfo(NOW).find(x => x.branchId === 'nho').active4, false);
  assert.equal(g.itemBonuses(NOW).maxMp, 0);
  assert.equal(g.itemBonuses(NOW).manualDamage, 0);
});

test('duplicate equipment roles never count as two set pieces', () => {
  const g = make(); g.s.equipment = ['EQ-DL-001@1', 'EQ-DL-001@2'];
  const info = g.itemSetInfo(NOW).find(x => x.branchId === 'nho');
  assert.equal(info.count, 1);
  assert.equal(info.active2, false);
  assert.equal(info.active4, false);
});

test('old-tier set bonuses expire in the correct Phap and The progression windows', () => {
  const g = make(); g.s.equipment = ['EQ-DL-001@1', 'EQ-DL-002@1'];
  g.s.realm = 3;
  assert.equal(g.itemSetInfo(NOW).find(x => x.branchId === 'nho').active2, true);
  g.s.realm = 4;
  assert.equal(g.itemSetInfo(NOW).find(x => x.branchId === 'nho').active2, false);
  const body = make('kim_than'); body.s.equipment = ['EQ-DL-017@1', 'EQ-DL-018@1'];
  body.s.realm = 3;
  assert.equal(body.itemSetInfo(NOW).find(x => x.branchId === 'kim_than').active2, true);
  body.s.realm = 4;
  assert.equal(body.itemSetInfo(NOW).find(x => x.branchId === 'kim_than').active2, false);
});

test('alternate-affix inventory keys preserve quality and do not mutate other copies', () => {
  const original = H.item('EQ-DL-001@1'), alternate = H.item('EQ-DL-001@1~1');
  assert.ok(alternate);
  assert.equal(alternate.code, 'EQ-DL-001');
  assert.equal(alternate.sub, 1);
  assert.equal(alternate.affixIndex, 1);
  assert.equal(H.keyFor('EQ-DL-001', 1, 1), 'EQ-DL-001@1~1');
  assert.equal(H.item('EQ-DL-001@1').affixIndex, 0);
  assert.equal(original.system2.affix.id, 'aff_dao_manual_damage');
  for (const key of ['EQ-001@1~1', 'PILL-DL-001@1~1', 'EQ-DL-001@0~1', 'EQ-DL-001@1~3', 'EQ-DL-001@1~1~1'])
    assert.equal(H.item(key), null, key);
});

module.exports = { make, NOW };
