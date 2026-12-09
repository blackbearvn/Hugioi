'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { clientSource } = require('./helpers/client-source.js');

test('tu vi chỉ cập nhật phần trang trí cục bộ, không làm đổi biến toàn cây game', () => {
  const style = () => ({ values: {}, setProperty(k, v) { this.values[k] = v; } });
  const game = { style: style(), classList: { contains: () => false }, removeAttribute() {} };
  const avatar = { style: style() }, bar = { style: style() };
  const fill = { style: { width: '25%' }, parentElement: bar };
  const html = { style: style() }; let observer;
  const document = { documentElement: html, hidden: false,
    getElementById: id => ({ game, topQiFill: fill })[id] || null,
    querySelector: selector => selector === '.status-avatar' ? avatar : null, addEventListener() {} };
  const env = { document, MutationObserver: class { constructor(fn) { observer = fn; } observe() {} },
    matchMedia: () => ({ matches: false }), setTimeout: () => 0 };
  env.window = env;
  vm.runInNewContext(clientSource('client/ui/tien-khi.js'), env);
  assert.deepEqual(html.style.values, {}, 'không vô hiệu style trên documentElement');
  assert.deepEqual(game.style.values, {}, 'không vô hiệu style trên toàn game');
  assert.equal(avatar.style.values['--linh'], '0.250');
  assert.equal(bar.style.values['--linh'], '0.250');
  assert.equal(fill.style.transform, 'scaleX(0.25)');
  fill.style.width = '60%'; observer();
  assert.equal(bar.style.values['--linh'], '0.600');
  assert.equal(fill.style.transform, 'scaleX(0.6)');
  assert.equal(fill.style.width, '60%', 'giữ nguyên giá trị tiến độ cho các bên đọc');
});

test('nền đăng nhập tự phát cả mobile và desktop; rời màn thì dừng buffer video', () => {
  for (const compact of [true, false]) {
    const listeners = {}; let sync, plays = 0, loads = 0;
    const video = { src: 'login.mp4', paused: true, dataset: {}, poster: 'poster.webp',
      getAttribute: k => k === 'src' ? video.src : null, removeAttribute(k) { if (k === 'src') this.src = ''; },
      setAttribute(k, v) { this[k] = v; }, play() { plays++; this.paused = false; return Promise.resolve(); },
      pause() { this.paused = true; }, load() { loads++; } };
    const section = { hidden: false, querySelector: () => video };
    const document = { hidden: false, getElementById: id => id === 'authGate' ? section : null,
      addEventListener: (t, fn) => { listeners[t] = fn; } };
    const env = { document, navigator: { connection: { saveData: compact, effectiveType: compact ? '3g' : '4g' } },
      matchMedia: query => ({ matches: query.includes('max-width') && compact }), addEventListener() {},
      MutationObserver: class { constructor(fn) { sync = fn; } observe() {} } };
    env.window = env;
    vm.runInNewContext(clientSource('client/platform/background-video.js'), env);
    assert.equal(plays, 1, 'không chặn video theo màn nhỏ hay kết nối');
    section.hidden = true; sync();
    assert.equal(video.src, '', 'pause thôi chưa ngăn buffer tiếp');
    assert.ok(loads > 0);
    section.hidden = false; sync();
    assert.equal(video.src, 'login.mp4', 'quay lại màn vẫn phát được video');
    assert.equal(plays, 2);
  }
});

test('nhạc mobile đợi phiên chơi sẵn sàng, không tải bài menu rồi bỏ giữa chừng', () => {
  const listeners = {}; let audio, inGame = false;
  const UI = { store: { ready: false }, s: () => ({ settings: {} }) };
  const document = { hidden: false, body: { classList: { contains: () => inGame } },
    getElementById: () => null, addEventListener: (t, fn) => { listeners[t] = fn; } };
  const env = { HU_UI: UI, document, matchMedia: () => ({ matches: true }), addEventListener() {},
    setInterval: () => 0, clearInterval() {}, setTimeout: () => 0,
    Audio: class { constructor() { audio = this; } setAttribute() {} addEventListener() {} play() { return Promise.resolve(); } } };
  env.window = env;
  vm.runInNewContext(clientSource('client/platform/audio.js'), env);
  listeners.pointerdown();
  assert.equal(UI.audio.current(), '', 'chưa vào game thì không khởi động tải MP3');
  UI.store.ready = true; inGame = true; UI.audio.sync();
  assert.equal(UI.audio.current(), 'vo_uu');
  assert.ok(audio.src.endsWith('vo_uu.mp3'));
});

function sceneFixture(mode = 'auto') {
  const classes = new Set();
  const state = { created: true, settings: { motionMode: mode, seasonEffects: true, combatEffects: true } };
  const note = { textContent: '' };
  const nodes = { motionStatus: note };
  const UI = { current: 'idle', s: () => state, kit: { $: id => nodes[id] || null, $$: () => [] } };
  const env = { HU_UI: UI, HU_ASSETS: {}, document: { hidden: false, body: { classList: {
    contains: c => classes.has(c), add: c => classes.add(c), remove: c => classes.delete(c),
    toggle(c, value) { if (value) classes.add(c); else classes.delete(c); }
  } } }, matchMedia: () => ({ matches: false }) };
  env.window = env;
  vm.runInNewContext(clientSource('client/ui/scene-fx.js'), env);
  assert.equal(typeof UI.sampleFrame, 'function', 'chế độ tự động cần theo dõi nhịp khung hình');
  return { UI, classes, state, note, nodes, document: env.document };
}

test('auto chỉ giảm trang trí sau các cửa sổ chậm liên tục, không đổi logic/trạng thái nhân vật', () => {
  const f = sceneFixture(), before = JSON.stringify(f.state);
  for (let t = 0; t <= 4000; t += 16) f.UI.sampleFrame(t, true);
  assert.equal(f.classes.has('ambient-low-fx'), false);
  for (let t = 4050; t <= 8050; t += 50) f.UI.sampleFrame(t, true);
  assert.equal(f.classes.has('ambient-low-fx'), true);
  assert.equal(f.UI.isReduced(), false, 'không dừng hoạt ảnh nhân vật như chế độ reduced');
  assert.equal(JSON.stringify(f.state), before);
  assert.match(f.note.textContent, /trang trí/);
  f.state.settings.motionMode = 'full'; f.UI.applySettings();
  assert.equal(f.classes.has('ambient-low-fx'), false, 'tôn trọng lựa chọn đầy đủ ngay lập tức');
  for (let t = 8100; t < 13000; t += 50) f.UI.sampleFrame(t, true);
  assert.equal(f.classes.has('ambient-low-fx'), false);
});

test('auto không coi thời gian ẩn tab hoặc không chơi là giật khung hình', () => {
  const f = sceneFixture();
  for (let t = 0; t <= 1600; t += 50) f.UI.sampleFrame(t, true);
  f.UI.sampleFrame(20000, false);
  for (let t = 20050; t <= 21650; t += 50) f.UI.sampleFrame(t, true);
  assert.equal(f.classes.has('ambient-low-fx'), false);
});

test('auto đo bản đồ đã tải và đứng yên; bỏ cửa sổ mở đầu, modal, thao tác và tab ẩn', () => {
  for (const transient of ['opening', 'intro', 'modal', 'gesture', 'hidden']) {
    const f = sceneFixture(); let settled = true;
    f.UI.current = 'world'; f.UI.tabOf = () => 'map';
    f.UI.worldMap = { isSettled: () => settled };
    if (transient === 'opening') f.UI.opening = { active: true };
    if (transient === 'intro') f.UI.intro = { active: true };
    if (transient === 'modal') f.nodes.modalLayer = { hidden: false };
    if (transient === 'gesture') settled = false;
    if (transient === 'hidden') f.document.hidden = true;
    for (let t = 0; t <= 6000; t += 50) f.UI.sampleFrame(t, true);
    assert.equal(f.classes.has('ambient-low-fx'), false, transient);
    f.UI.opening = f.UI.intro = null; f.nodes.modalLayer = { hidden: true };
    settled = true; f.document.hidden = false;
    for (let t = 6050; t <= 11050; t += 50) f.UI.sampleFrame(t, true);
    assert.equal(f.classes.has('ambient-low-fx'), true, 'bản đồ ổn định cần được đo: ' + transient);
  }
});

test('auto không cộng dồn cửa sổ chậm qua chuyển màn hoặc tính khoảng tải đầu màn', () => {
  const f = sceneFixture();
  for (let t = 0; t <= 2700; t += 50) f.UI.sampleFrame(t, true);
  f.UI.current = 'world'; f.UI.tabOf = () => 'map'; f.UI.worldMap = { isSettled: () => true };
  for (let t = 2750; t <= 5450; t += 50) f.UI.sampleFrame(t, true);
  assert.equal(f.classes.has('ambient-low-fx'), false, 'mỗi cảnh cần hai cửa sổ riêng sau khi ổn định');
  for (let t = 5500; t <= 7100; t += 50) f.UI.sampleFrame(t, true);
  assert.equal(f.classes.has('ambient-low-fx'), true);
});
