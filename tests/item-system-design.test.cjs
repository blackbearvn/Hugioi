'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const SYS = require('../data/item-system-2.js');
const C = require('../data/catalog.js');
const F = require('../data/formulas.js');
const B = require('../data/balance.js');
const specPath = path.join(__dirname, '../asset-sources/items/system/design.json');
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));

test('generated policy limits direct forge to quality 3 and preserves risky high-quality upgrades', () => {
  assert.equal(SYS.POLICY?.maxForgeQuality, 3);
  assert.deepEqual(SYS.POLICY.qualityUpgradeSuccess, [1, 1, .6, .3]);
  assert.deepEqual(SYS.POLICY.equipmentMultiplier, [1, 2, 4, 8, 16]);
  assert.deepEqual(SYS.POLICY.qualityPotency, [1, 1.1, 1.22, 1.36, 1.5]);
  assert.equal(SYS.POLICY.pricing.pillSaleRatio, .25);
  assert.equal(SYS.POLICY.pricing.maxNpcDiscount, .3);
  assert.equal(spec.recipes.rules.equipment.maxForgeQuality, 3);
});

test('runtime branch conditions retain the actual empty Nho player branch', () => {
  assert.equal(SYS.BRANCHES?.length, 8);
  assert.deepEqual(SYS.BRANCHES.find(b => b.id === 'nho').condition, { path: 'phap', branch: '' });
  for (const b of SYS.BRANCHES) assert.equal(b.condition.path, b.path);
});

test('every equipment piece preserves its original affix and adds one different role-valid alternate', () => {
  const v1 = JSON.parse(fs.readFileSync(path.join(__dirname, '../asset-sources/items/system/base-design.json'), 'utf8'));
  assert.equal(SYS.EQUIPMENT.length, 32);
  for (const e of SYS.EQUIPMENT) {
    const original = v1.equipment.find(x => x.code === e.code);
    assert.deepEqual(e.system2.affix, original.affix);
    assert.deepEqual(e.system2.baseStats, original.baseStats);
    assert.ok(e.system2.alternateAffix, e.code);
    assert.notEqual(e.system2.alternateAffix.id, e.system2.affix.id, e.code);
    const pairs = {
      weapon: ['aff_dao_penetration', 'aff_dao_crit_damage'],
      armor: ['aff_dao_damage_reduction', 'aff_dao_control_duration'],
      accessory: ['aff_dao_crit', 'aff_dao_healing'],
      artifact: ['aff_dao_manual_cost', 'aff_dao_penetration']
    };
    assert.equal(e.system2.alternateAffix.id, pairs[e.slotRole].find(id => id !== original.affix.id));
    assert.ok(SYS.AFFIXES.some(a => a.id === e.system2.alternateAffix.id), e.code);
    assert.equal(e.system2.alternateAffix.minQuality, 2);
  }
});

test('economic audit covers every talisman at maximum profession yields 2/3/4 with negative cycles', () => {
  const talismans = C.ITEMS.filter(x => x.kind === 'TAL');
  assert.equal(talismans.length, 37);
  const rows = spec.antiArbitrage.filter(x => x.category === 'talisman');
  assert.equal(rows.length, 37 * 5 * 3);
  for (const t of talismans) {
    const cases = rows.filter(x => x.code === t.code);
    for (let sub = 0; sub < 5; sub++) assert.deepEqual(cases.filter(x => x.outputSub === sub).map(x => x.yield), [2, 3, 4], t.code);
    for (const row of cases) {
      assert.equal(row.npcDiscount, .3);
      assert.equal(row.feeDiscount, .25);
      assert.equal(row.inkDiscount, .2);
      assert.ok(row.outputSub >= 0 && row.outputSub <= 4);
      assert.ok(row.ingredients.herb.code);
      assert.ok(row.ingredients.ink.count > 0);
      assert.ok(row.fee > 0);
      const scale = row.yield * 2 ** row.outputSub;
      assert.equal(row.ingredients.herb.count, 2 * scale);
      assert.equal(row.ingredients.paper.count, scale);
      assert.equal(row.ingredients.ink.count, Math.ceil(scale * .8));
      const unitCost = code => {
        const x = C.item(code);
        const value = x.kind === 'HERB' ? F.herb_price(x.tier, 0, B.HERB_AGE[x.tier][0]) : F.price_ha(x.tier, 0);
        return F.shop_buy_price(value) * .7;
      };
      const cheapestHerb = C.ITEMS.filter(x => x.kind === 'HERB' && x.tier === t.tier)
        .reduce((min, x) => Math.min(min, unitCost(x.code)), Infinity);
      assert.equal(unitCost(row.ingredients.herb.code), cheapestHerb);
      assert.equal(row.materialCost, Object.values(row.ingredients).reduce((sum, x) => sum + x.count * unitCost(x.code), 0));
      assert.equal(row.fee, .05 * row.yield * F.price_ha(t.tier, row.outputSub) * .75);
      assert.equal(row.sell, row.yield * .4 * F.price_ha(t.tier, row.outputSub));
      assert.equal(row.cost, row.materialCost + row.fee);
      assert.ok(row.margin > 0 && row.cost > row.sell, t.code + ': ' + row.margin);
    }
  }
  const fixture = rows.find(x => x.code === 'TAL-001' && x.outputSub === 0 && x.yield === 2);
  assert.equal(fixture.ingredients.herb.count, 4);
  assert.equal(fixture.ingredients.paper.count, 2);
  assert.equal(fixture.ingredients.ink.count, 2);
  assert.equal(fixture.fee, 3.75);
  assert.equal(fixture.sell, 40);
  assert.equal(fixture.materialCost, 226.8);
  assert.equal(fixture.cost, 230.55);
  assert.ok(spec.antiArbitrage.every(x => x.ok && x.cost > x.sell));
});

test('new branch manuals permit opposite-path learning without changing body equipment gates', () => {
  assert.equal(SYS.BRANCH_MANUALS.length, 8);
  assert.ok(SYS.BRANCH_MANUALS.every(m => !m.bodyOnly));
  assert.ok(SYS.EQUIPMENT.filter(e => e.path === 'the').every(e => e.bodyOnly));
});

test('enlightenment uses available same-tier catalysts and a book-value fee', () => {
  const policy = SYS.POLICY.enlightenment;
  assert.ok(policy, 'generated enlightenment policy is required');
  assert.equal(policy.catalystByTier[2], 'MAT-009');
  assert.equal(policy.catalystByTier[13], 'MAT-052');
  assert.equal(policy.catalystCount, 1);
  assert.equal(policy.feeMultiplier, 1);
  assert.equal(F.price_ha(2, 4) * policy.feeMultiplier, 8000000);
  for (let tier = 0; tier <= 13; tier++) {
    const catalyst = C.item(policy.catalystByTier[tier]);
    assert.equal(catalyst?.kind, 'MAT', 'tier ' + tier);
    assert.equal(catalyst.tier, tier);
    const first = C.ITEMS.find(x => x.kind === 'MAT' && x.tier === tier);
    assert.equal(catalyst.code, tier === 13 ? 'MAT-052' : first.code);
  }
  for (const book of SYS.BRANCH_MANUALS) {
    const catalyst = C.item(policy.catalystByTier[book.tier]);
    assert.ok(catalyst.tier <= book.tier, book.code + ' catalyst exceeds its own tier');
  }
  assert.deepEqual(spec.policy.enlightenment, policy);
});
