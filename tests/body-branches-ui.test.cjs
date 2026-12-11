'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');

const NOW = 1_800_000_000_000;
const BODY_KEYS = Object.keys(H.BODY_BRANCHES);
const plain = value => JSON.parse(JSON.stringify(value));

function fixture({ branch = '', path = 'the', gender = 'nam' } = {}) {
  const game = new H.Game(H.create(NOW));
  Object.assign(game.s, { created: true, name: 'Linh An', path, branch, gender, realm: 3, stone: 1e8 });
  let localNow = NOW, serverNow = NOW, authHandlers;
  const profiles = [], intros = [], commands = [], dialogs = [], notices = [], nodes = new Map();
  const node = id => {
    if (!nodes.has(id)) {
      const handlers = new Map(), attrs = new Map();
      nodes.set(id, { id, innerHTML: '', textContent: '', value: '', hidden: false, disabled: false,
        open: false, dataset: {}, style: {}, classList: { toggle() {}, add() {}, remove() {} },
        setAttribute(key, value) { attrs.set(key, String(value)); }, getAttribute(key) { return attrs.get(key); },
        removeAttribute(key) { attrs.delete(key); },
        addEventListener(type, handler) { handlers.set(type, [...(handlers.get(type) || []), handler]); },
        async emit(type, event = {}) { for (const handler of handlers.get(type) || []) await handler(event); },
        querySelector() { return null; }, querySelectorAll() { return []; }, focus() {},
        showModal() { this.open = true; }, close() { this.open = false; }
      });
    }
    return nodes.get(id);
  };
  const genderNodes = ['nam', 'nu'].map(key => Object.assign(node('gender-' + key), { dataset: { gender: key } }));
  const artNodes = [0, 1, 2].map(index => node('art-' + index));
  const session = { game, accountId: 'owner', playerId: '10000000-0000-4000-8000-00000000000a', pavilion: {},
    serverNow: () => serverNow, subscribe() {}, loadDaily: async () => {},
    async create(profile) { profiles.push(plain(profile)); this.playerId = '10000000-0000-4000-8000-00000000000b'; return game; }
  };
  const store = { ready: false, locked: false, dispatch() {}, preference() {}, write() {}, load: () => null,
    async setAccount(id) { session.accountId = id; session.playerId = null; session.ticket = { ticketId: 'creation-ticket', preview: {} }; }
  };
  const document = { getElementById: node, querySelectorAll: selector => selector === '[data-gender]' ? genderNodes : selector === '.cs-art-img' ? artNodes : [],
    querySelector: () => null, addEventListener() {}, body: node('body'), hidden: false, baseURI: 'http://local/' };
  const env = { HU_GAME: H, document, HU_UI: {}, HU_ASSETS: { BG: {},
    classArt: (kind, sex, branch) => branch ? '/art/' + sex + '/' + branch + '.webp' : '',
    artBranch: (rootPath, branch) => branch || (rootPath === 'phap' ? 'nho_tu' : ''), INTRO: ['/intro.webp'], zoneBg: () => '/zone.webp',
    heroPortrait: (sex, realm, rootPath) => '/portrait/' + sex + '/' + rootPath,
    heroSrc: (sex, realm, action, frame, rootPath) => '/hero/' + sex + '/' + rootPath,
    itemImg: () => ({ src: '/item.webp' }), moneyIcon: () => '/money.webp' },
    Date: class extends Date { static now() { return localNow; } },
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } },
    HU_REMOTE_STORE: { createStore: () => store }, HU_AUTH: { boot(handlers) { authHandlers = handlers; } },
    HU_LOADER: { enter: async (images, check) => check() },
    location: { hash: '', pathname: '/', search: '' }, matchMedia: () => ({ matches: true }), addEventListener() {}
  };
  env.window = env;
  for (const file of ['client/ui/core.js', 'client/ui/screens/character.js', 'client/ui/boot.js'])
    vm.runInNewContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
  const ui = env.HU_UI;
  ui.modal = (title, body, confirm) => dialogs.push({ title, body, confirm });
  ui.command = async (type, payload) => { commands.push({ type, payload: plain(payload) }); return { name: 'Linh An' }; };
  ui.toast = message => notices.push(message);
  ui.intro = { play: async profile => { intros.push(plain(profile)); }, focus() {}, close: async () => {} };
  ui.tutorial = { start() {} }; ui.applySettings = () => {}; ui.go = () => {};
  const click = async (id, dataset) => {
    const target = { dataset, disabled: false, closest(selector) {
      return Object.keys(dataset).some(key => selector.includes('[data-' + key.replace(/[A-Z]/g, x => '-' + x.toLowerCase()) + ']')) ? this : null;
    } };
    await node(id).emit('click', { target });
  };
  return { game, ui, node, artNodes, session, profiles, intros, commands, dialogs, notices, click,
    setClock(local, server) { localNow = local; serverNow = server; },
    async openCreation() {
      ui.boot();
      await authHandlers.onEnter({ id: 'owner', email: 'body@example.invalid' });
      await node('menuStart').emit('click');
      Object.assign(ui.creation(), { name: 'Linh An', talent: { tuongMao: 0, phucDuyen: 0, canCot: 0, ngoTinh: 8, vanKhi: 0 }, points: 0 });
      ui.renderCreation();
    },
    submit: () => node('createForm').emit('submit', { preventDefault() {} })
  };
}

test('màn tạo có bốn nhánh Thể tu, tự chọn nhánh đầu tiên và dùng tranh nhánh thay ảnh thiền', async () => {
  const f = fixture();
  await f.openCreation();
  Object.assign(f.ui.creation(), { path: 'the', branch: '' });
  f.ui.renderCreation();
  const html = f.node('branchPicker').innerHTML;
  assert.deepEqual([...html.matchAll(/data-branch="([^"]+)"/g)].map(x => x[1]), BODY_KEYS);
  assert.doesNotMatch(html, /Thể thuần|data-branch=""|data-body-element/);
  assert.equal(f.ui.creation().branch, BODY_KEYS[0]);
  assert.equal(f.node('startNew').disabled, false);
  assert.equal(f.node('creationPathName').textContent, 'Thể tu');
  assert.equal(f.node('creationBranchName').textContent, H.BODY_BRANCHES[BODY_KEYS[0]].name);
  assert.match(html, new RegExp('data-branch="' + BODY_KEYS[0] + '"[^>]*aria-checked="true"'));
  for (const image of f.artNodes) {
    assert.equal(image.src, '/art/nam/' + BODY_KEYS[0] + '.webp');
    assert.equal(image.hidden, false);
    assert.doesNotMatch(image.src, /thien_dinh/);
  }
  const introStyles = {
    kim_than: /nhục thân.*kim thân/,
    ba_the: /Khí huyết.*long tượng/,
    huyen_anh: /huyễn ảnh.*hư thực/,
    cuong_bao_chien_the: /máu lửa.*chiến ý/
  };
  for (const key of BODY_KEYS) {
    assert.ok(html.includes(H.BODY_BRANCHES[key].name));
    assert.ok(!html.includes(H.BODY_BRANCHES[key].desc), 'tooltip không còn liệt kê chỉ số');
    await f.click('branchPicker', { branch: key });
    const intro = f.node('pathHint').textContent;
    assert.equal(f.node('creationBranchName').getAttribute('aria-label'), H.BODY_BRANCHES[key].name);
    assert.match(intro, introStyles[key]);
    assert.doesNotMatch(intro, /^Thể tu · /);
    assert.doesNotMatch(intro, /\d|%|Công pháp khởi đầu/);
    assert.ok(intro.length < 170, 'giới thiệu nhánh đủ ngắn cho màn tạo nhân vật');
  }
  for (const [, title] of html.matchAll(/title="([^"]*)"/g)) assert.doesNotMatch(title, /\d|%/);
  await f.click('branchPicker', { branch: 'huyen_anh' });
  assert.equal(f.ui.creation().branch, 'huyen_anh');
  assert.equal(f.node('startNew').disabled, false);
});

test('đổi đạo lộ giữ riêng nhánh đã chọn, kể cả Pháp tu gốc; đổi giới tính chỉ đổi tranh', async () => {
  const f = fixture();
  await f.openCreation();
  await f.click('pathGrid', { path: 'the' });
  assert.equal(f.ui.creation().branch, BODY_KEYS[0]);
  assert.equal(f.node('startNew').disabled, false);
  await f.click('branchPicker', { branch: 'huyen_anh' });
  await f.click('pathGrid', { path: 'phap' });
  assert.equal(f.ui.creation().branch, '', 'Pháp tu gốc vẫn là lựa chọn hợp lệ');
  assert.equal(f.artNodes[0].src, '/art/nam/nho_tu.webp');
  await f.click('branchPicker', { branch: 'kiem' });
  await f.click('pathGrid', { path: 'the' });
  assert.equal(f.ui.creation().branch, 'huyen_anh');
  assert.equal(f.artNodes[0].src, '/art/nam/huyen_anh.webp');
  await f.click('pathGrid', { path: 'phap' });
  assert.equal(f.ui.creation().branch, 'kiem');
  await f.click('pathGrid', { path: 'the' });
  await f.node('gender-nu').emit('click');
  assert.equal(f.ui.creation().branch, 'huyen_anh');
  assert.ok(f.artNodes.every(image => image.src === '/art/nu/huyen_anh.webp'));
});

test('nhánh Thể tu mặc định được gửi khi tạo đạo thân, bộ nhớ chọn nhánh chỉ ở giao diện', async () => {
  const f = fixture();
  await f.openCreation();
  await f.click('pathGrid', { path: 'the' });
  await f.submit();
  assert.equal(f.profiles.length, 1, f.notices.join('; '));
  assert.equal(f.profiles[0].path, 'the');
  assert.equal(f.profiles[0].branch, BODY_KEYS[0]);
  assert.equal(Object.hasOwn(f.profiles[0], 'branchByPath'), false);
});

test('màn tạo gọi trường Xuất thân và gửi nhánh đã chọn, không gửi cấu hình thể chất cũ', async () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /<label for="raceValue">Xuất thân/);
  assert.doesNotMatch(html, /Thần thể|thần thể/);
  const f = fixture();
  await f.openCreation();
  Object.assign(f.ui.creation(), { path: 'the', branch: 'cuong_bao_chien_the' });
  await f.submit();
  assert.equal(f.profiles.length, 1, f.notices.join('; '));
  assert.equal(f.profiles[0].branch, 'cuong_bao_chien_the');
  assert.equal(Object.hasOwn(f.profiles[0], 'bodyElement'), false);
  assert.ok(f.node('raceValue').innerHTML.includes(H.originName(f.ui.creation().race)));
});

test('intro nhận hồ sơ đã chốt của cả tám nhánh trước khi tạo đạo thân', async () => {
  const selections = [
    { path: 'phap', branch: '' },
    ...Object.keys(H.branchesFor('phap')).filter(Boolean).map(branch => ({ path: 'phap', branch })),
    ...BODY_KEYS.map(branch => ({ path: 'the', branch }))
  ];
  assert.equal(selections.length, 8);
  for (const selection of selections) {
    const f = fixture();
    await f.openCreation();
    Object.assign(f.ui.creation(), selection, { gender: 'nu' });
    await f.submit();
    assert.equal(f.intros.length, 1, f.notices.join('; '));
    assert.equal(f.intros[0].name, 'Linh An');
    assert.equal(f.intros[0].gender, 'nu');
    assert.equal(f.intros[0].path, selection.path);
    assert.equal(f.intros[0].branch, selection.branch);
    assert.deepEqual(f.intros[0], f.profiles[0]);
  }
});

test('màn tạo từ chối nhánh thiếu hoặc sai đạo lộ trước khi gửi hồ sơ', async () => {
  for (const selection of [
    { path: 'the', branch: '' }, { path: 'the', branch: 'linh_the' }, { path: 'the', branch: 'constructor' },
    { path: 'phap', branch: 'ba_the' }, { path: 'ma', branch: '' }
  ]) {
    const f = fixture();
    await f.openCreation();
    Object.assign(f.ui.creation(), selection);
    await f.submit();
    assert.equal(f.profiles.length, 0, JSON.stringify(selection));
    assert.ok(f.notices.length > 0);
  }
});

test('Đạo Ấn không còn thẻ Nhánh tu/Ma đạo/Nhân quả nhưng giữ nhãn Khí huyết/Chiến ý của Thể tu', () => {
  for (const branch of BODY_KEYS) {
    const f = fixture({ branch }), html = f.ui.screens.character.render('stats');
    assert.doesNotMatch(html, /class="char-header"|class="char-meters"/);
    assert.doesNotMatch(html, /branch-card|Nhánh tu|Ma đạo|Nhân quả|Chuyển sang/);
    assert.match(html, /Khí huyết tối đa/);
    assert.match(html, /Chiến ý tối đa/);
    assert.doesNotMatch(html, /Thể thuần|Linh Thể|data-body-element/);
  }
});

test('đổi nhánh chỉ gửi một trong bốn nhánh và không thể chuyển về Thể thuần', async () => {
  const f = fixture({ branch: 'kim_than' });
  f.ui.actions.switchBranch(null, { branch: 'cuong_bao_chien_the' });
  assert.equal(f.dialogs.length, 1);
  assert.match(f.dialogs[0].body, /Cuồng Bạo Chiến Thể/);
  await f.dialogs[0].confirm();
  assert.deepEqual(f.commands[0], { type: 'switchBranch', payload: { branch: 'cuong_bao_chien_the' } });
  f.ui.actions.switchBranch(null, { branch: '' });
  f.ui.actions.switchBranch(null, { branch: 'linh_the' });
  assert.equal(f.dialogs.length, 1);
});

test('RemoteSession gửi nhánh Thể tu mà không gửi thể chất nguyên tố cũ', async () => {
  const env = { HU_GAME: H, HU_COMMANDS: C, AbortSignal, AbortController, setTimeout, clearTimeout };
  env.window = env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/session/remote-session.js'), env);
  let sent;
  const state = Object.assign(H.create(NOW), { created: true, path: 'the', branch: 'huyen_anh' });
  const session = new env.HU_REMOTE_SESSION.RemoteSession({ clock: () => NOW, auth: { accessToken: async () => 'fixture-token' },
    fetchImpl: async (url, options) => {
      sent = { url, method: options.method, body: JSON.parse(options.body) };
      return { ok: true, json: async () => ({ playerId: '10000000-0000-4000-8000-00000000000a', state, revision: 1,
        protocolVersion: C.VERSION, schemaVersion: H.VERSION, contentVersion: '', serverTime: NOW }) };
    } });
  session.accountId = 'owner'; session.ticket = { ticketId: 'creation-ticket' };
  await session.create({ name: 'Linh An', gender: 'nu', talent: { ngoTinh: 8 }, path: 'the', branch: 'huyen_anh' });
  assert.equal(sent.url, '/api/v1/players');
  assert.equal(sent.body.branch, 'huyen_anh');
  assert.equal(Object.hasOwn(sent.body, 'bodyElement'), false);
});
