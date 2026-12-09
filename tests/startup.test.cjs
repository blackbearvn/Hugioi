'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { stripTypeScriptTypes } = require('node:module');
const read = file => require('./helpers/client-source.js').clientSource(file);
const scripts = JSON.parse(read('client/classic-scripts.json')).map(file => '/' + file);
const tick = () => new Promise(setImmediate);

function startup({ fail } = {}) {
  const loaded = [], ready = [];
  let prepareGame;
  const sandbox = vm.createContext({
    scripts, console,
    document: {
      createElement: () => ({}), getElementById: () => null,
      head: { append(script) {
        loaded.push(script.src);
        assert.equal(script.async, false, 'classic scripts must execute in manifest order');
        if (script.src.endsWith('/main.js')) { sandbox.HU_GAME = { READY: true }; sandbox.HU_UI = { booted: true }; }
        queueMicrotask(() => script.src === fail ? script.onerror() : script.onload());
      } }
    },
    HU_LOADER: { engineReady: state => ready.push(state.ready) },
    /* import() lười của ES module entry: ghi lại thứ tự, landing dựng HU_AUTH giả. */
    loadEntry: async name => {
      loaded.push('entry:' + name);
      if (name === 'ui') { sandbox.HU_GAME = { READY: true }; sandbox.HU_UI = { booted: true }; }
      if (name === 'landing') sandbox.HU_AUTH = { boot: options => { prepareGame = options.prepareGame; } };
    },
  });
  sandbox.window = sandbox;
  const code = stripTypeScriptTypes(read('client/startup.ts').replace(/^import .+;\n/gm, ''))
    .replaceAll('import.meta.env.MODE', "'ci'").replace(/import\('\.\/([a-z]+)-entry\.js'\)/g, "loadEntry('$1')");
  vm.runInContext(code, sandbox);
  return { loaded, ready, sandbox, prepare: () => prepareGame() };
}

test('login loads independently; concurrent game entry loads the remaining ordered scripts once', async () => {
  const f = startup();
  await tick();
  assert.deepEqual(f.loaded, ['entry:landing'], 'đăng nhập chỉ nạp điểm vào landing');
  assert.deepEqual(f.ready, [true]);
  const initial = [...f.loaded];
  const first = f.prepare();
  assert.equal(f.prepare(), first);
  await first;
  assert.deepEqual(f.loaded.slice(initial.length), [...scripts, 'entry:engine', 'entry:session', 'entry:ui']);
  assert.ok(f.loaded.every(src => !/^\/(data|engine)\//.test(src)));
  assert.equal(f.sandbox.HU_UI.booted, true);
});

test('failed game loading stays rejected without re-executing a partial engine', async () => {
  const f = startup({ fail: '/client/assets/packs.js' });
  await tick();
  await assert.rejects(f.prepare(), /Hãy tải lại trang/);
  const count = f.loaded.length;
  await assert.rejects(f.prepare(), /Hãy tải lại trang/);
  assert.equal(f.loaded.length, count);
});

test('loader chuẩn bị ảnh entry độc lập, không cần danh sách asset toàn game', async () => {
  const requested = [];
  const video = { poster: 'http://fixture/loading.webp', paused: true, plays: 0,
    play() { this.paused = false; this.plays++; return Promise.resolve(); }, pause() { this.paused = true; } };
  const part = () => ({ style: {}, textContent: '', setAttribute() {}, classList: { add() {}, remove() {} } });
  const nodes = new Map();
  const loading = { ...part(), querySelector(selector) {
    if (selector === '.loading-logo') return { currentSrc: 'http://fixture/logo.webp' };
    if (selector === '.loading-video') return video;
    if (!nodes.has(selector)) nodes.set(selector, part());
    return nodes.get(selector);
  } };
  const env = { document: { getElementById: id => id === 'loading' ? loading : null,
    querySelector: () => ({ poster: 'http://fixture/login.webp' }), body: { classList: { remove() {} } } },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, Event, dispatchEvent() {},
    Image: class { set src(value) { requested.push(value); queueMicrotask(() => this.onload?.()); } decode() { return Promise.resolve(); } } };
  env.window = env;
  vm.runInNewContext(read('client/platform/loader.js'), env);
  assert.equal(video.plays, 1, 'video loading phát ngay trong lần mở trang đầu tiên');
  await tick();
  env.HU_LOADER.engineReady({ ready: true });
  assert.equal(env.HU_LOADER.status.assetsTotal, 2);
  assert.equal(env.HU_LOADER.status.assetsFailed, 0);
  assert.equal(env.HU_LOADER.status.finished, true);
  assert.equal(video.paused, true, 'video loading dừng khi hoàn tất chuẩn bị');
  assert.deepEqual(new Set(requested), new Set(['http://fixture/logo.webp', 'http://fixture/login.webp', 'http://fixture/loading.webp']));
});

function authFixture({ prepareGame, restored } = {}) {
  const nodes = new Map(), listeners = new Map();
  const $ = id => {
    if (!nodes.has(id)) nodes.set(id, {
      hidden: id !== 'authGate', value: 'fixture', dataset: {},
      querySelectorAll: () => [], setAttribute() {}, removeAttribute() {}, reset() {}, focus() {},
      addEventListener(type, fn) { listeners.set(id + ':' + type, fn); }
    });
    return nodes.get(id);
  };
  const sandbox = vm.createContext({
    document: { getElementById: $, querySelectorAll: () => [], body: { toggleAttribute() {}, classList: { remove() {} } } },
    location: { protocol: 'https:' }, fetch() {},
    HU_SUPABASE: { user: async () => restored, validEmail: () => true,
      accepted: async () => new Set(['privacy', 'release_terms']), login: async () => ({ id: 'fixture-user' }) }
  });
  vm.runInContext(read('client/auth/auth.js'), sandbox);
  const events = [];
  sandbox.HU_AUTH.boot({ prepareGame: () => prepareGame(sandbox, events, $),
    onEnter: () => assert.fail('stale entry callback'), onExit: () => events.push('exit') });
  return { sandbox, events, $, login: () => listeners.get('authForm:submit')({ preventDefault() {} }) };
}

test('authenticated entry waits for game boot and uses the newly registered lifecycle', async () => {
  const f = authFixture({ prepareGame: async (sandbox, events) => {
    events.push('prepare');
    await tick();
    sandbox.HU_AUTH.boot({ onEnter: async account => { events.push('enter:' + account.id); } });
  } });
  await f.login();
  assert.deepEqual(f.events, ['prepare', 'enter:fixture-user']);
  assert.equal(f.$('authGate').hidden, true);
  assert.equal(f.sandbox.HU_AUTH.account.id, 'fixture-user');
});

test('failed preparation keeps login visible and does not retain the account', async () => {
  const f = authFixture({ prepareGame: async () => { throw Error('Không tải được trò chơi. Hãy tải lại trang.'); } });
  await f.login();
  assert.deepEqual(f.events, ['exit']);
  assert.equal(f.$('authGate').hidden, false);
  assert.equal(f.sandbox.HU_AUTH.account, null);
  assert.match(f.$('authMessage').textContent, /Hãy tải lại trang/);
});

test('a restored account also waits for game preparation', async () => {
  const f = authFixture({ restored: { id: 'restored-user' }, prepareGame: async (sandbox, events) => {
    events.push('prepare');
    sandbox.HU_AUTH.boot({ onEnter: async account => events.push('enter:' + account.id) });
  } });
  await tick();
  assert.deepEqual(f.events, ['prepare', 'enter:restored-user']);
  assert.equal(f.$('authGate').hidden, true);
});

test('background videos autoplay, pause offscreen and resume with their screen', () => {
  const listeners = {}, observers = [];
  const video = () => ({ paused: true, poster: '', src: 'video.mp4', dataset: { poster: 'poster.webp' }, plays: 0,
    getAttribute(k) { return this[k]; }, removeAttribute(k) { this[k] = ''; }, load() {},
    play() { this.paused = false; this.plays++; return Promise.resolve(); }, pause() { this.paused = true; } });
  const login = video(), menu = video();
  const sections = { authGate: { hidden: false, querySelector: () => login }, mainMenu: { hidden: true, querySelector: () => menu } };
  const doc = { hidden: false, getElementById: id => sections[id], addEventListener: (type, fn) => { listeners[type] = fn; } };
  vm.runInNewContext(read('client/platform/background-video.js'), {
    document: doc, addEventListener() {}, MutationObserver: class { constructor(fn) { observers.push(fn); } observe() {} }
  });
  assert.equal(login.plays, 1, 'đăng nhập phát video trước tương tác đầu tiên');
  assert.equal(menu.plays, 0, 'menu chưa mở không phát video');
  assert.equal(menu.poster, 'poster.webp');
  listeners.pointerdown();
  assert.equal(login.plays, 1);
  sections.authGate.hidden = true; sections.mainMenu.hidden = false; observers[0]();
  assert.equal(login.paused, true);
  assert.equal(menu.plays, 1);
  assert.equal(menu.poster, 'poster.webp');
  doc.hidden = true; listeners.visibilitychange();
  assert.equal(menu.paused, true);
  doc.hidden = false; listeners.visibilitychange();
  assert.equal(menu.plays, 2);
});
