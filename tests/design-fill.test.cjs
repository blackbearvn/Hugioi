/* Dữ liệu thiết kế: mọi đan có đan phương riêng, mọi pháp bảo có thông số và công thức rèn, mọi ngoại tu có chiêu. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');

test('mỗi pháp bảo có thông số theo loại và công thức rèn', () => {
  const eq = H.ITEMS.filter(x => x.kind === 'EQ');
  for (const x of eq) {
    const d = x.design;
    assert.ok(d && d.group === 'pháp bảo', x.code + ' thiếu thông số');
    const stats = ['hp cộng', 'mp cộng', 'atk cộng', 'def cộng'].map(k => d[k]);
    if (x.system2) {
      assert.ok(stats.every(n => Number.isFinite(n) && n >= 0) && stats.some(n => n > 0), x.code + ' thiếu ngân sách thuộc tính');
      const fields = { HP:'hp cộng', MP:'mp cộng', ATK:'atk cộng', DEF:'def cộng' };
      for (const [stat, amount] of Object.entries(x.system2.baseStats)) assert.equal(d[fields[stat]],amount,x.code + ' thuộc tính gốc lệch thiết kế');
    } else assert.ok(d['hp cộng'] > 0 && d['atk cộng'] > 0 && d['def cộng'] > 0, x.code + ' thiếu thông số');
    if (x.system2) {
      const recipe = x.system2.recipe;
      for (const r of [recipe.main, recipe.alternative]) {
        assert.equal(H.item(r.material)?.kind, 'MAT', x.code + ' thiếu linh tài công thức');
        assert.ok(Number.isInteger(r.countAtQuality1) && r.countAtQuality1 > 0, x.code + ' thiếu định lượng');
      }
      assert.equal(recipe.output, 1); assert.equal(recipe.success, 1);
      for (const affix of [x.system2.affix, x.system2.alternateAffix]) {
        assert.ok(H.ITEM_SYSTEM2.AFFIXES.some(v => v.id === affix.id));
        assert.ok(affix.value > 0); assert.equal(affix.minQuality, 2);
      }
      assert.ok(H.ITEM_SYSTEM2.SETS.some(set => set.id === x.system2.setId && set.equipmentCodes.includes(x.code)));
    } else {
      assert.ok(H.DESIGN.forge[x.code]?.herb, x.code + ' thiếu công thức rèn');
      assert.ok(H.DESIGN.effects[x.code], x.code + ' thiếu hiệu ứng');
    }
  }
  const weapon = eq.find(x => x.design.loại === 'vũ khí' && x.tier === 8), armor = eq.find(x => x.design.loại === 'giáp' && x.tier === 8);
  if (weapon && armor) assert.ok(weapon.design['atk cộng'] / weapon.design['def cộng'] > armor.design['atk cộng'] / armor.design['def cộng']);
});

test('mỗi ngoại tu có chiêu thức hợp lệ', () => {
  for (const x of H.ITEMS.filter(y => y.kind === 'BT' && H.MANUALS.school(y) === 'ngoai')) {
    for (const k of H.MANUALS.skillsOf(H.item(H.keyFor(x.code,4)))) {
      assert.ok(['attack', 'guard', 'heal', 'evade', 'utility'].includes(k.kind) && k.cooldown > 0, x.code);
      if (k.kind === 'attack') assert.ok(k.multiplier > 1);
      if (k.kind === 'guard' || k.kind === 'heal') assert.ok(k.value > 0 || k.healPct > 0, x.code);
      if (k.kind === 'utility') assert.ok(k.cleanse && k.rider, x.code + ' hỗ trợ cần mô tả và hiệu ứng');
      if (k.oncePerBattle) assert.ok(k.ultimate && k.index === 4, x.code);
    }
  }
});

test('mỗi phù và đan có công thức riêng', () => {
  for (const x of H.ITEMS.filter(y => y.kind === 'TAL' && !H.DESIGN.talisman[y.code])) assert.ok(H.DESIGN.forge[x.code]?.herb && H.DESIGN.forge[x.code]?.ink, x.code);
  const gcd = (a, b) => b ? gcd(b, a % b) : a, seen = new Set();
  for (const x of H.ITEMS.filter(y => y.kind === 'PILL')) {
    const e = Object.entries(x.recipe.herbs), g = e.map(([, n]) => n).reduce(gcd);
    const sig = e.map(([k, n]) => k + ':' + n / g).sort().join('+');
    assert.ok(!seen.has(sig), x.code + ' trùng đan phương');
    seen.add(sig);
  }
});
