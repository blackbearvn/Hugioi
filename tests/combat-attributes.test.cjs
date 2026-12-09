'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { H, NOW, make, battle, set } = require('./helpers/item-system.cjs');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('opposing attributes subtract percentage points after caps, never making negative rolls', () => {
  const R = H.COMBAT_ATTRIBUTES;
  assert.deepEqual(R.rates({ CRIT: .7, ACCURACY: .1, COMBO_CHANCE: .3 },
    { DODGE: .15, CRIT_RESIST: .2, COMBO_RESIST: .06 }), { dodge: .15 - .1, crit: .7 - .2, combo: .3 - .06 });
  assert.deepEqual(R.rates({ CRIT: 9, ACCURACY: 9, COMBO_CHANCE: 9 },
    { DODGE: .9, CRIT_RESIST: 9, COMBO_RESIST: 9 }, { crit: .5 }), { dodge: .6 - .2, crit: .75 - .3, combo: .4 - .2 });
  assert.deepEqual(R.rates({ CRIT: .01, COMBO_CHANCE: .01 }, { CRIT_RESIST: .2, COMBO_RESIST: .1 }), { dodge: 0, crit: 0, combo: 0 });
});

test('all eight branches can trade one affix per role for the new attributes; old keys stay valid', () => {
  for (const definition of H.ITEM_SYSTEM2.SETS) {
    const g = make(definition.branchId); set(g, definition.branchId);
    for (const c of definition.equipmentCodes) {
      assert.ok(H.item(c + '@1')); assert.ok(H.item(c + '@1~1'));
      assert.ok(H.item(c + '@1~2')); assert.equal(H.item(c + '@0~2'), null);
      assert.equal(H.item(c + '@1~3'), null);
    }
    g.s.equipment = definition.equipmentCodes.map(c => c + '@1~2');
    const st = g.stats(NOW);
    near(st.ACCURACY, .02); near(st.CRIT_RESIST, .04); near(st.COMBO_RESIST, .06);
    near(st.COMBO_CHANCE, definition.branchId === 'huyen_anh' ? .30 : .04);
    near(st.COMBO_DMG, definition.branchId === 'huyen_anh' ? .45 : .35);
    const bon = g.itemBonuses(NOW);
    assert.equal(bon.manualDamage, 0); // new affix replaces, never silently stacks with the old one
  }
  assert.equal(H.item('EQ-001@1~2'), null);
});

test('affix eligibility still expires outside its branch and resonance tier', () => {
  const g = make(); g.s.equipment = ['EQ-DL-001@1~2'];
  near(g.stats().ACCURACY, .02);
  g.s.branch = 'kiem'; near(g.stats().ACCURACY, 0);
  g.s.branch = ''; g.s.realm = 4; near(g.stats().ACCURACY, 0);
});

test('a non-body main hit can combo once; anti-combo cancels the natural roll', () => {
  const g = make(); g.s.equipment = ['EQ-DL-004@1~2'];
  const st = g.stats(), target = { DEF: st.DEF };
  g.rng = () => .03;
  const hit = g.combatAttack(st, target, 2, true);
  const primary = H.F.damage(st.ATK, st.DEF, 2, 0, true, st.CRIT_DMG);
  near(hit.combo, H.F.damage(st.ATK, st.DEF, 2 * .35, 0, false, st.CRIT_DMG));
  near(hit.damage, primary + hit.combo);
  assert.equal(g.combatAttack(st, { ...target, COMBO_RESIST: .06 }, 2, true).combo, undefined);
  assert.equal(g.combatAttack(st, target, 2, true, { noCombo: true }).combo, undefined);
});

test('a missed main hit cannot combo or create marks; guaranteed follow-up takes the same slot', () => {
  const g = make('huyen_anh'); set(g, 'huyen_anh'); const b = battle(g);
  g.rng = () => 0;
  const missed = g.itemAttack(b, { DEF: 0, DODGE: .6 });
  assert.equal(missed.dealt, 0); assert.equal(missed.combo, undefined);
  const c = g.itemContext(b); c.shadowEnd = c.action + 1;
  const follow = g.itemAttack(b, { DEF: 100, COMBO_RESIST: .2 });
  near(follow.combo, H.F.damage(g.stats().ATK, 100, 1, 0, false, g.stats().CRIT_DMG) * .30);
});

test('combat power counts natural combo exactly once and values opposing stats without RNG', () => {
  const g = make(), base = g.stats();
  assert.equal(H.COMBAT_ATTRIBUTES.powerFactor(base), 1);
  g.s.equipment = ['EQ-DL-004@1~2'];
  const st = g.stats(), plain = { ...st, COMBO_CHANCE: 0 };
  near(H.COMBAT_ATTRIBUTES.powerFactor(st), Math.sqrt((1 + st.CRIT * (st.CRIT_DMG - 1) + .04 * .35) / (1 + st.CRIT * (st.CRIT_DMG - 1))));
  assert.ok(st.CP > H.F.combat_power(plain.HP, plain.ATK, plain.DEF, plain.CRIT, plain.CRIT_DMG));
  const body = make('huyen_anh'), bst = body.stats();
  near(bst.COMBO_CHANCE, .22); near(bst.COMBO_DMG, .45);
  assert.ok(H.COMBAT_ATTRIBUTES.powerFactor({ ...base, CRIT_RESIST: .04, COMBO_RESIST: .06, ACCURACY: .02 }) > 1);
});

test('reroll cycles all three variants, and upgrading preserves the third variant', () => {
  const g = make(); g.add('EQ-DL-001@1'); g.add('MAT-035', 3); g.add('MAT-013', 1); g.add('MAT-001', 1000);
  let key = 'EQ-DL-001@1';
  for (const index of [1, 2, 0]) {
    const q = g.workshopQuote('rerollAffix', { code: key });
    near(H.item(q.outputKey).affixIndex, index);
    g.rerollAffix({ code: key }, NOW); key = q.outputKey;
    assert.equal(g.count(key), 1);
  }
  g.add('EQ-DL-001@1~2');
  const q = g.workshopQuote('upgradeEquipment', { code: 'EQ-DL-001@1~2' });
  assert.equal(H.item(q.outputKey).affixIndex, 2);
});

test('enemy combo is opposed in actual incoming combat and never borrows the player body traits', () => {
  const g = make('ba_the'), b = battle(g), st = g.stats();
  const enemy = { ATK: 100, CRIT: 0, COMBO_CHANCE: .08, COMBO_DMG: .35 };
  g.rng = () => .021;
  const plain = H.F.damage(100, st.DEF, 1, 0, false, 1.5);
  near(g.enemyCombatDamage(enemy, st, 1, false), plain + H.F.damage(100, st.DEF, .35, 0, false, 1.5));
  near(g.enemyCombatDamage(enemy, { ...st, COMBO_RESIST: .06 }, 1, false), plain);
  assert.equal(H.COMBAT_ATTRIBUTES.enemy('thường').COMBO_CHANCE, 0);
  near(H.COMBAT_ATTRIBUTES.enemy('boss').COMBO_CHANCE, .12);
});

test('accuracy and critical resistance apply to actual attacks before natural combo', () => {
  const g = make(); g.s.equipment = ['EQ-DL-001@1~2']; const b = battle(g);
  g.rng = () => .015;
  const target = { DEF: 100, DODGE: .03, CRIT_RESIST: .3 };
  const hit = g.itemAttack(b, target);
  assert.ok(hit.dealt > 0); assert.equal(hit.crit, false);
  g.s.equipment = [];
  assert.equal(g.itemAttack(b, target).dealt, 0);
});

test('natural combo adds no lifesteal or extra manual marks', () => {
  const g = make('kiem'); set(g, 'kiem');
  g.s.equipment[3] = 'EQ-DL-008@1~2'; const b = battle(g);
  g.rng = () => .03; g.s.hp = g.stats().HP / 2;
  const out = g.itemAttack(b, { DEF: 100 }, { manual: true, lifesteal: .01 });
  assert.ok(out.combo > 0); assert.equal(b.itemSystem.marks, 1);
  near(out.healed, (out.dealt - out.combo) * .01 * g.healPower());
});

test('equipment realtime adapter preserves enemy skill damage, boss phase and bleed', () => {
  for (const boss of [false, true]) {
    const g = make(); g.s.equipment = ['EQ-DL-001@1~2']; g.s.hp = g.stats().HP;
    const enemy = { ATK: 30, DEF: 100, HP: 1e8, CRIT: 0, CRIT_DMG: 1.5, DODGE: 0, element: -1,
      designId: boss ? 'BS001' : 'M-test', skill: '200% ATK, chảy máu 2% hp hiện tại/giây trong 3 giây' };
    g.enemy = () => enemy; g.s.enemyHp = enemy.HP * .1; g.rng = () => .99;
    const out = g._strike(1, NOW, true);
    const phase = boss ? H.DESIGN.phase('BS001', g.s.enemyHp / enemy.HP)?.multiplier || 1 : 2;
    near(out.taken, H.F.damage(enemy.ATK, g.stats().DEF, phase * (1 - g.rootEffects().reduction), 0, false, 1.5));
    assert.equal(g.s.designCombat.bleed.pct, .02);
    assert.equal(g.s.designCombat.bleed.end, NOW + 3000);
  }
});

test('dungeon power uses stamina with zero MP; insufficient stamina changes no state', () => {
  const g = make(); g.s.equipment = ['EQ-DL-001@1~2'];
  const d = H.DUNGEONS.find(x => x.realm === g.s.realm), run = g.enterDungeon({ id: d.id }, NOW);
  run.enemyHp = run.enemyMax = 1e8; g.s.mp = 0;
  const before = run.sta;
  assert.ok(g.dungeonAct({ action: 'power' }, NOW).dealt > 0);
  assert.equal(g.s.mp, 0); assert.equal(run.sta, before - H.DUNGEON_RUN.power + H.DUNGEON_RUN.passiveGain);
  run.sta = H.DUNGEON_RUN.power - 1;
  const state = JSON.stringify(g.s);
  assert.throws(() => g.dungeonAct({ action: 'power' }, NOW), /thể lực/);
  assert.equal(JSON.stringify(g.s), state);
});

test('dungeon entry freezes all combat attributes across save/load and gear changes', () => {
  const g = make(); set(g, 'nho'); g.s.equipment = g.s.equipment.map(k => k + '~2');
  for (const k of g.s.equipment) g.add(k);
  const d = H.DUNGEONS.find(x => x.realm === g.s.realm), snapshot = g.startDungeon({ id: d.id }, NOW);
  const saved = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
  for (const k of ['ACCURACY', 'CRIT_RESIST', 'COMBO_RESIST', 'COMBO_CHANCE', 'COMBO_DMG', 'CRIT_DMG'])
    near(saved.dungeon.active.stats[k], snapshot.stats[k]);
  const restored = new H.Game(saved, () => .99);
  const simulate = game => { let n = 0; return game.simulateDungeon(d, game.s.dungeon.active, () => (++n % 13) / 13); };
  const first = simulate(restored);
  restored.s.equipment = []; restored.s.path = 'the'; restored.s.branch = 'cuong_bao_chien_the';
  assert.deepEqual(simulate(restored), first);
  // Old snapshots keep their old deterministic rules instead of borrowing current gear.
  for (const k of ['ACCURACY', 'CRIT_RESIST', 'COMBO_RESIST', 'COMBO_CHANCE', 'COMBO_DMG']) delete snapshot.stats[k];
  const old = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW).dungeon.active.stats;
  assert.equal(Object.hasOwn(old, 'COMBO_CHANCE'), false);
});
