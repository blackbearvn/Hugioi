'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ENGINE = require('../engine/game.js');

function fixture(branch = 'kiem') {
  const H = ENGINE;
  const game = new ENGINE.Game(ENGINE.create(1800000000000));
  Object.assign(game.s, { created: true, name: 'Vân Kiếm', path: 'phap', branch, realm: 3, stone: 1e8 });
  let localNow = 1800000000000, serverNow = localNow;
  const session = { game, playerId: '10000000-0000-4000-8000-00000000000a', accountId: 'owner', pavilion: {},
    serverNow: () => serverNow, subscribe() {} };
  const nodes = new Map();
  const node = id => {
    if (!nodes.has(id)) nodes.set(id, { innerHTML: '', textContent: '', value: '', hidden: false, disabled: false,
      classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelector() { return null; } });
    return nodes.get(id);
  };
  const document = { getElementById: node, querySelectorAll: () => [], querySelector: () => null,
    addEventListener() {}, baseURI: 'http://local/' };
  const env = { HU_GAME: H, document, HU_UI: {}, HU_ASSETS: { BG: {}, heroPortrait: () => '', classArt: () => '', artBranch: () => '', heroSrc: () => '',
    itemImg: () => ({ src: '/item.webp' }), moneyIcon: () => '/money.webp' },
    Date: class extends Date { static now() { return localNow; } },
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } },
    HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) } };
  env.window = env;
  for (const file of ['client/ui/core.js', 'client/ui/screens/character.js', 'client/ui/boot.js'])
    vm.runInNewContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
  return { H, game, session, ui: env.HU_UI, node, setClock: (local, server) => { localNow = local; serverNow = server; } };
}

test('màn tạo hiện bốn nhánh Pháp với lời giới thiệu ngắn, không liệt kê chỉ số', () => {
  const f = fixture(), creation = f.ui.creation();
  Object.assign(creation, { path: 'phap', branch: 'kiem' });
  f.ui.renderCreation();
  assert.doesNotMatch(f.node('pathGrid').innerHTML, /data-path="kiem"/);
  assert.match(f.node('branchPicker').innerHTML, /data-branch="kiem"[^>]*aria-checked="true"/);
  for (const [branch, name, style] of [['', 'Nho tu', /Đọc sách.*hạo nhiên khí.*đạo lý/], ['kiem', 'Kiếm tu', /kiếm đạo/], ['dan', 'Đan tu', /luyện đan/], ['cam_tu', 'Cầm tu', /tiếng đàn/]]) {
    creation.branch = branch;
    f.ui.renderCreation();
    const hint = f.node('pathHint').textContent;
    assert.equal(f.node('creationPathName').textContent, 'Pháp tu');
    assert.equal(f.node('creationBranchName').textContent, name);
    assert.doesNotMatch(hint, /^Pháp tu · /);
    assert.match(hint, style);
    assert.doesNotMatch(hint, /\d|%|Công pháp khởi đầu/);
    assert.ok(hint.length < 170);
    for (const [, title] of f.node('branchPicker').innerHTML.matchAll(/title="([^"]*)"/g)) assert.doesNotMatch(title, /\d|%/);
  }
});

test('màn nhân vật không còn thẻ Nhánh tu và không có nút đổi nhánh', () => {
  const f = fixture(), screen = f.ui.screens.character;
  const html = screen.render('stats');
  assert.doesNotMatch(html, /class="char-header"|class="char-meters"/);
  assert.doesNotMatch(html, /branch-card|Nhánh tu|data-act="switchBranch"/);
  assert.doesNotMatch(html, /Luyện đan \+NaN/);
});

test('đổi nhánh giữ nguyên lựa chọn Kiếm trong xác nhận và lệnh gửi máy chủ', async () => {
  const f = fixture('dan');
  let dialog, command;
  f.ui.modal = (title, body, confirm) => { dialog = { title, body, confirm }; };
  f.ui.command = async (type, payload) => { command = { type, payload }; return { name: 'Kiếm tu' }; };
  f.ui.toast = () => {};
  f.ui.actions.switchBranch(null, { branch: 'kiem' });
  assert.match(dialog.body, /Kiếm tu/);
  await dialog.confirm();
  assert.equal(command.type, 'switchBranch');
  assert.equal(command.payload.branch, 'kiem');
  dialog = null;
  f.ui.actions.switchBranch(null, { branch: 'khong_hop_le' });
  assert.equal(dialog, null, 'invalid keys must not silently switch to the base branch');
});

test('màn nhân vật không còn thẻ Ma đạo dù đã nhập Ma', () => {
  const f = fixture();
  f.game.s.demon = { active: true, origin: 'heart_demon', known: true };
  const html = f.ui.screens.character.render('stats');
  assert.doesNotMatch(html, /Ma Kiếm Trảm Hồn|sheet-demon|Nhập Ma/);
});
