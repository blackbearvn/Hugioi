'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');

function visibleRows(path = 'phap', branch = '') {
  const s = H.createCharacter({ name: 'Vân Pháp', gender: 'nu', race: 'pham', age: 18, path, branch,
    roots: [72,61,45,44,33], rootType:'Song', talent:{ ngoTinh:8 } },1800000000000,() => .5);
  const g = new H.Game(s), UI = {
    s:() => s, g:() => g,
    resourceLabels: currentPath => currentPath === 'the' ? { hp: 'Khí huyết', mp: 'Chiến ý' } : { hp: 'Sinh lực', mp: 'Linh lực' },
    kit:{ $:() => null, esc:String, num:String, img:() => '' }
  };
  const env = { HU_GAME:H, HU_UI:UI, HU_ASSETS:{}, document:{ addEventListener(){} }, setTimeout, clearTimeout }; env.window = env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/ui/battle-stage.js'),env);
  return { s,g,rows:() => UI.stage.manualRows() };
}

test('thẻ công pháp thật hiện đúng uy lực starter và không khóa khi Pháp đủ phí đã giảm', () => {
  const f = visibleRows(), skill = H.MANUALS.skillOf(H.item('BT-006'));
  f.s.mp = f.g.manualCost('BT-006');
  const row = f.rows().find(x => x.code === 'BT-006');
  assert.equal(row.off,false);
  assert.equal(row.hint,'Sát thương ×' + H.MANUALS.attackMultiplier(skill,f.g.manualPower('BT-006')).toFixed(2));
  assert.equal(row.cost,(100 * f.g.manualCost('BT-006') / f.g.maxMp()).toFixed(1).replace(/\.0$/,'') + '% linh lực');
  f.s.mp -= .001;
  assert.equal(f.rows().find(x => x.code === 'BT-006').off,true);
});

test('thẻ hồi phục thật cộng đúng hiệu lực nhánh Đan và linh căn', () => {
  const f = visibleRows('phap','dan');
  f.g.add('BT-CP-900'); f.g.learn({ code:'BT-CP-900' },1800000000000);
  const skill = H.MANUALS.skillOf(H.item('BT-CP-900'));
  assert.equal(f.rows().find(x => x.code === 'BT-CP-900').hint,
    'Hồi ' + String(skill.value * f.g.manualPower('BT-CP-900') * f.g.healPower()) + ' sinh lực');
});

for (const mode of ['explore','dungeon']) test('tự chiến ' + mode + ' dùng đúng phí Pháp tu và uy lực công pháp mới học', () => {
  const s = H.createCharacter({ name: 'Vân Pháp', gender: 'nu', race: 'pham', age: 18, path: 'phap', talent: { ngoTinh: 8 } }, 1800000000000, () => .5);
  const g = new H.Game(s), actions = new Map(), timers = [];
  s.exploration.active = { battle: { state: 'active', cd: {} } };
  s.dungeon.run = { id: H.DUNGEONS[0].id, cd: {}, floor: 1 };
  let context;
  const stage = { create: () => ({ busy: () => false, mount() {} }), autoKit: { load: () => ({ on: false }), save() {} }, artifactRows: () => [], pillRows: () => [], manualRows: visibleRows().rows };
  const ui = { stage, s: () => s, g: () => g, data: {}, view: {}, session: {}, kit: { $: () => ({}) },
    register() {}, action: (name,fn) => actions.set(name,fn) };
  const env = { HU_GAME: H, HU_UI: ui, HU_ASSETS: {}, HU_AUTO_BATTLE: { choose: ctx => { context = ctx; return null; } },
    setTimeout: fn => { timers.push(fn); return timers.length; }, clearTimeout() {}, document: { hidden: false, addEventListener() {}, querySelector: selector => selector === '.run-panel' ? {} : null } };
  env.window = env;
  const file = mode === 'explore' ? 'client/ui/screens/combat.js' : 'client/ui/screens/adventures.js';
  vm.runInNewContext(require('./helpers/client-source.js').clientSource(file),env);
  actions.get(mode === 'explore' ? 'battleAuto' : 'runAuto')(null,{ auto: 'on' });
  timers.shift()();
  const skill = context.manuals.find(m => m.code === 'BT-006');
  assert.ok(skill);
  assert.ok(Math.abs(skill.mpCost - 7.2864) < 1e-8, 'Pháp tu discount must match server cost');
  assert.ok(Math.abs(skill.damage - 1.1575) < 1e-8, 'newly learned attack retains its basic attack floor');
});
