'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const NOW = 1_800_000_000_000;

function fixture(system = 'phap') {
  const game = new H.Game(H.createCharacter({ name: 'Vân Lam', gender: 'nu', age: 18, race: 'pham',
    path: system === 'the' ? 'the' : 'phap', branch: ['dan', 'kiem'].includes(system) ? system : '',
    talent: { ngoTinh: 8 } }, NOW, () => .5), () => .5);
  game.s.stone = 1e9;
  const session = { game, playerId: 'player-a', accountId: 'owner', pavilion: {}, subscribe() {}, serverNow: () => Date.now() };
  const nodes = new Map(), commands = [], toasts = [];
  const node = id => {
    if (!nodes.has(id)) nodes.set(id, { innerHTML: '', textContent: '', value: '', hidden: false, disabled: false,
      focus() {}, style: { setProperty() {} }, classList: { toggle() {}, add() {}, remove() {} },
      setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelector() { return null; } });
    return nodes.get(id);
  };
  const env = { HU_GAME: H, HU_COMMANDS: C, HU_UI: {},
    document: { getElementById: node, querySelectorAll: () => [], querySelector: () => null,
      addEventListener() {}, baseURI: 'http://local/' },
    HU_ASSETS: { BG: {}, heroPortrait: () => '', classArt: () => '', artBranch: () => '', heroSrc: () => '',
      itemImg: () => ({ src: '/item.webp' }), moneyIcon: () => '/money.webp',
      uiIconClass: () => 'hu-game-icon', uiIcon: () => '<span class="hu-game-icon" aria-hidden="true"></span>',
      cultivationArt: (kind, gender, stage) => '/cultivation/' + kind + '-' + gender + '-' + stage + '.webp' },
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } },
    HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) } };
  env.window = env;
  for (const file of ['client/ui/core.js', 'client/ui/path-cultivation-panel.js', 'client/ui/screens/character.js', 'client/ui/boot.js'])
    vm.runInNewContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
  const ui = env.HU_UI;
  ui.command = async (type, payload) => {
    commands.push({ type, payload: structuredClone(payload) });
    return C.execute(game, { type, payload: structuredClone(payload) }, NOW);
  };
  ui.refresh = () => {};
  ui.toast = (...args) => toasts.push(args);
  ui.isReduced = () => true;
  return { ui, game, node, commands, toasts };
}
const selectedTrack = html => /data-selected-track="([^"]+)"/.exec(html)?.[1];

test('each path renders its named central illustration and functional upgrade detail', () => {
  for (const [system, label, art] of [
    ['dan', 'Linh Hỏa', 'fire'], ['kiem', 'Kiếm Linh', 'sword'], ['phap', 'Đạo Ấn', 'seal'], ['the', 'Linh Cốt', 'bone']
  ]) {
    const f = fixture(system), screen = f.ui.screens.character, html = screen.render('roots');
    assert.match(html, new RegExp(label));
    assert.match(html, new RegExp('data-cultivation="' + art + '"'));
    assert.match(html, /class="cultivation-art-image"/);
    assert.match(html, /data-act="upgradeCultivation"/);
    assert.match(html, /Đang có/);
    assert.match(html, /Bước kế/);
    assert.match(html, /Căn cơ linh căn/);
    assert.doesNotMatch(html, /cultivation-art-strip|Hiệu lực dự kiến|Viên mãn dự kiến/);
    assert.equal(screen.tabs.find(x => x.id === 'roots').label, label);
  }
});

test('the five illustrations follow realm milestones rather than the highest purchased level', () => {
  const f = fixture('kiem');
  f.game.s.cultivation.kiem.edge = 20;
  for (const [realm, stage] of [[0,0],[1,0],[2,1],[3,1],[4,2],[5,3],[8,3],[9,4],[13,4]]) {
    f.game.s.realm = realm;
    const html = f.ui.pathCultivation.render();
    assert.match(html, new RegExp('data-cultivation-art="sword" data-stage="' + stage + '"'));
    assert.ok(html.includes('src="/cultivation/sword-nu-' + stage + '.webp"'));
    for (const label of ['Luyện Khí', 'Kim Đan', 'Hóa Thần', 'Linh Giới', 'Tiên Giới']) assert.ok(html.includes(label));
  }
});

test('sword rune selection changes context and upgrades only the selected real rune', async () => {
  const f = fixture('kiem');
  f.ui.actions.cultivationMode(null, { system: 'kiem', mode: 'inscribe' });
  let html = f.ui.pathCultivation.render();
  for (const glyph of ['鋒', '破', '疾', '斬', '殺']) assert.ok(html.includes(glyph));
  f.ui.actions.cultivationRune(null, { system: 'kiem', rune: 'rune_sat' });
  html = f.ui.pathCultivation.render();
  assert.equal(selectedTrack(html), 'rune_sat');
  assert.match(html, /Khắc văn/);
  const before = f.game.s.stone;
  await f.ui.actions.upgradeCultivation(null, { system: 'kiem', track: 'rune_sat' });
  assert.deepEqual(f.commands, [{ type: 'upgradeCultivation', payload: { system: 'kiem', track: 'rune_sat' } }]);
  assert.equal(f.game.s.cultivation.kiem.rune_sat, 1);
  assert.equal(f.game.s.cultivation.kiem.rune_phong, 0);
  assert.equal(f.game.s.cultivation.kiem.edge, 0);
  assert.ok(f.game.s.stone < before);
});

test('six body parts switch between their own temper and inscription tracks', async () => {
  const f = fixture('the');
  let html = f.ui.pathCultivation.render();
  for (const part of ['head', 'torso', 'left_arm', 'right_arm', 'left_leg', 'right_leg'])
    assert.ok(html.includes('data-part="' + part + '"'), part);
  for (const name of ['Đầu Cốt', 'Thân Cốt', 'Tả Tí Cốt', 'Hữu Tí Cốt', 'Tả Thối Cốt', 'Hữu Thối Cốt'])
    assert.ok(html.includes(name));
  f.ui.actions.cultivationPart(null, { system: 'the', part: 'right_arm' });
  assert.equal(selectedTrack(f.ui.pathCultivation.render()), 'right_arm');
  await f.ui.actions.upgradeCultivation(null, { system: 'the', track: 'right_arm' });
  f.ui.actions.cultivationMode(null, { system: 'the', mode: 'inscribe' });
  assert.equal(selectedTrack(f.ui.pathCultivation.render()), 'rune_right_arm');
  await f.ui.actions.upgradeCultivation(null, { system: 'the', track: 'rune_right_arm' });
  assert.equal(f.game.s.cultivation.the.right_arm, 1);
  assert.equal(f.game.s.cultivation.the.rune_right_arm, 1);
  assert.equal(f.game.s.cultivation.the.blood, 0);
  assert.equal(f.game.s.cultivation.the.rune_head, 0);
});

test('changing path cannot reuse previous selections or dispatch a stale upgrade', async () => {
  const f = fixture('kiem');
  f.ui.actions.cultivationRune(null, { system: 'kiem', rune: 'rune_sat' });
  f.game.s.branch = 'dan';
  await f.ui.actions.upgradeCultivation(null, { system: 'kiem', track: 'rune_sat' });
  assert.equal(f.commands.length, 0);
  assert.equal(selectedTrack(f.ui.pathCultivation.render()), 'fire');
  f.game.s.path = 'the'; f.game.s.branch = '';
  assert.equal(selectedTrack(f.ui.pathCultivation.render()), 'blood');
  const signature = f.ui.pathCultivation.signature();
  f.ui.actions.cultivationPart(null, { system: 'kiem', part: 'head' });
  f.ui.actions.cultivationMode(null, { system: 'the', mode: '__proto__' });
  f.ui.actions.cultivationPart(null, { system: 'the', part: '__proto__' });
  assert.equal(f.ui.pathCultivation.signature(), signature);
});

test('affordability and realm changes refresh the detail and explain disabled upgrades', () => {
  const f = fixture('phap');
  const funded = f.ui.pathCultivation.signature();
  f.game.s.stone = 0;
  assert.notEqual(f.ui.pathCultivation.signature(), funded);
  const html = f.ui.pathCultivation.render();
  assert.match(html, /disabled/);
  assert.match(html, /Chưa đủ/);
  const poor = f.ui.pathCultivation.signature();
  f.game.s.realm = 5;
  assert.notEqual(f.ui.pathCultivation.signature(), poor);
});

test('pending upgrade clicks dispatch once and unlock after the authoritative result', async () => {
  const f = fixture('dan');
  let finish;
  f.ui.command = (type, payload) => {
    f.commands.push({ type, payload: structuredClone(payload) });
    return new Promise(resolve => { finish = () => resolve(C.execute(f.game, { type, payload: structuredClone(payload) }, NOW)); });
  };
  const first = f.ui.actions.upgradeCultivation(null, { system: 'dan', track: 'fire' });
  const second = f.ui.actions.upgradeCultivation(null, { system: 'dan', track: 'fire' });
  assert.equal(f.commands.length, 1);
  assert.match(f.ui.pathCultivation.render(), /Đang tôi luyện/);
  finish();
  await Promise.all([first, second]);
  assert.equal(f.game.s.cultivation.dan.fire, 1);
  assert.doesNotMatch(f.ui.pathCultivation.render(), /Đang tôi luyện/);
});
