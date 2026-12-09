'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');

function fixture({ delayed = false } = {}) {
  const rafs = new Map(), timers = new Map(), listeners = new Map();
  const state = { path: 'the', settings: { combatEffects: true } };
  let serial = 0, reduced = false, clock = 0;
  let releaseDecode;
  const decoded = delayed ? new Promise(resolve => { releaseDecode = resolve; }) : Promise.resolve();
  const host = { isConnected: true, children: [], append(el) { el.parent = this; this.children.push(el); } };
  const document = { hidden: false, addEventListener: (name, fn) => listeners.set(name, fn),
    createElement: () => ({ style: {}, setAttribute() {}, remove() { this.parent.children = this.parent.children.filter(el => el !== this); } }) };
  const env = { document, Date: class extends Date { static now() { return clock; } },
    Image: class Image { decode() { return decoded; } },
    HU_UI: { s: () => state, isReduced: () => reduced },
    requestAnimationFrame: fn => { rafs.set(++serial, fn); return serial; },
    cancelAnimationFrame: id => rafs.delete(id),
    setTimeout: (fn, ms) => { timers.set(++serial, { fn, ms }); return serial; },
    clearTimeout: id => timers.delete(id) };
  env.window = env; vm.createContext(env);
  for (const file of ['client/assets/assets.js', 'client/ui/vfx.js'])
    vm.runInContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
  return { env, A: env.HU_ASSETS, vfx: env.HU_UI.vfx, state, host, document, timers,
    time: value => { clock = value; },
    decode: () => releaseDecode?.(),
    load: file => vm.runInContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file }),
    reduced: value => { reduced = value; },
    hidden() { document.hidden = true; listeners.get('visibilitychange')(); },
    tick(time) { const tasks = [...rafs.values()]; rafs.clear(); tasks.forEach(fn => fn(time)); } };
}

const SKILLS = { ban_tay: [30, 1250], kim_an: [26, 1182], muc_son: [38, 3900], thien_thach: [36, 1286] };

test('bốn WebP skill giữ đủ frame đánh số và thời lượng của ảnh động gốc', () => {
  const { A } = fixture();
  for (const [name, [count, duration]] of Object.entries(SKILLS)) {
    const frames = A.vfxFrames('ky_nang', name), timing = A.vfxDurations('ky_nang', name);
    assert.equal(frames.length, count, name);
    assert.equal(timing.length, count);
    assert.equal(timing.reduce((a, b) => a + b, 0), duration);
    assert.deepEqual(Array.from(A.vfxFrames('hu_gioi', name)), Array.from(frames));
    frames.forEach((src, i) => {
      assert.equal(src, `media/assets/effects/ky_nang/${name}/${i + 1}.webp`);
      assert.ok(fs.existsSync(path.join(ROOT, src)), src);
    });
    assert.equal(A.preloadVfx('ky_nang', name), A.preloadVfx('hu_gioi', name));
  }
});

test('chọn skill theo đạo lộ và hệ công pháp, giữ hiệu ứng vật phẩm cũ', () => {
  const { A } = fixture();
  for (const [action, daoLo, element, expected] of [
    ['attack', 'the', '', 'ban_tay'], ['power', 'the', '', 'kim_an'],
    ['attack', 'phap', '', 'nhan_vat'], ['power', 'phap', '', 'thien_thach'],
    ['manual', 'phap', 'hỏa', 'thien_thach'], ['manual', 'phap', 'thổ', 'thien_thach'],
    ['manual', 'phap', 'kim', 'kim_an'], ['manual', 'phap', 'thủy', 'muc_son'],
    ['manual', 'phap', '', 'muc_son'], ['manual', 'the', '', 'ban_tay'],
    ['item', 'the', 'hỏa', 'linh_khi'], ['artifact', 'the', '', 'linh_khi']
  ]) assert.equal(A.combatVfx(action, daoLo, element), expected);
});

test('Mực sơn phát đủ 38 frame, giữ 200 ms ở frame cuối và dọn sạch khi xong', async () => {
  const f = fixture(), ended = [], imgs = f.A.preloadVfx('ky_nang', 'muc_son');
  const handle = f.vfx.play(f.host, { kind: 'ky_nang', variant: 'muc_son', onDone: done => ended.push(done) });
  assert.ok(handle);
  await new Promise(resolve => setImmediate(resolve));
  for (let i = 0; i < 38; i++) { f.tick(1000 + i * 100); assert.equal(handle.el.src, imgs[i].src); }
  f.tick(4899); assert.equal(handle.el.src, imgs[37].src); assert.equal(f.host.children.length, 1);
  f.tick(4900); assert.equal(f.host.children.length, 0); assert.deepEqual(ended, [true]);
  handle.stop(); assert.deepEqual(ended, [true]);
});

test('skill có thể phát lại từ frame đầu, dừng khi ẩn tab hoặc tắt hiệu ứng', async () => {
  const f = fixture(), opts = { kind: 'ky_nang', variant: 'ban_tay' };
  const first = f.vfx.play(f.host, opts); assert.ok(first);
  await new Promise(resolve => setImmediate(resolve));
  f.tick(1000); f.tick(1400);
  assert.notEqual(first.el.src, f.A.vfxSrc('ky_nang', 'ban_tay', 0));
  first.stop();
  const next = f.vfx.play(f.host, opts); assert.ok(next);
  assert.equal(next.el.src, f.A.vfxSrc('ky_nang', 'ban_tay', 0));
  await new Promise(resolve => setImmediate(resolve));
  f.tick(2000); f.state.settings.combatEffects = false; f.tick(2016);
  assert.equal(f.host.children.length, 0);
  assert.equal(f.vfx.play(f.host, opts), null);
  f.state.settings.combatEffects = true; f.reduced(true);
  assert.equal(f.vfx.play(f.host, opts), null);
  f.reduced(false); assert.ok(f.vfx.play(f.host, opts)); f.hidden();
  assert.equal(f.host.children.length, 0);
});

test('sân giao chiến dùng đạo lộ của người đang ra chiêu và chờ skill dài phát hết', () => {
  const f = fixture(), effects = [], classes = { add() {}, remove() {} };
  const actor = { closest: () => ({ classList: classes }) };
  const arena = { classList: classes, querySelector: () => null, closest: () => null };
  f.env.HU_UI.kit = { $: id => id === 'battleArena' ? arena : actor, esc: String, num: String };
  f.vfx.effect = name => { effects.push(name); };
  f.load('client/ui/battle-stage.js');
  for (const [daoLo, action, element, expected] of [
    ['the', 'attack', '', 'ban_tay'], ['the', 'power', '', 'kim_an'],
    ['phap', 'manual', 'thủy', 'muc_son'], ['phap', 'manual', 'hỏa', 'thien_thach']
  ]) {
    f.state.path = daoLo === 'the' ? 'phap' : 'the';
    const stage = f.env.HU_UI.stage.create({ heroPath: () => daoLo, heroFrames: () => [], foeFrames: () => [] });
    f.time(0); effects.length = 0;
    stage.play({ action, element, dealt: 10 });
    [...f.timers.values()].find(timer => timer.ms === 0).fn();
    assert.equal(effects[0], expected);
    if (expected === 'muc_son') { f.time(3800); assert.equal(stage.busy(), true); f.time(4100); assert.equal(stage.busy(), false); }
    stage.stop(); f.timers.clear();
  }
});

test('lượt đánh chờ ảnh tải lần đầu rồi mới tính hết thời gian skill', async () => {
  const f = fixture({ delayed: true }), classes = { add() {}, remove() {} };
  const actor = { closest: () => ({ classList: classes }) };
  const arena = { classList: classes, querySelector: () => null, closest: () => null };
  f.env.HU_UI.kit = { $: id => id === 'battleArena' ? arena : actor, esc: String, num: String };
  f.vfx.effect = (name, target, opts) => f.vfx.play(f.host, { kind: 'hu_gioi', variant: name, ...opts });
  f.load('client/ui/battle-stage.js');
  const stage = f.env.HU_UI.stage.create({ heroPath: () => 'phap', heroFrames: () => [], foeFrames: () => [] });
  stage.play({ action: 'manual', element: 'thủy', dealt: 10 });
  [...f.timers.values()].find(timer => timer.ms === 0).fn();
  f.time(4001); assert.equal(stage.busy(), true, 'không mở lượt mới khi ảnh còn đang tải');
  f.decode(); await new Promise(resolve => setImmediate(resolve));
  f.tick(5000); f.tick(8899); assert.equal(stage.busy(), true, 'đợi hết frame cuối sau khi tải');
  f.tick(8900); assert.equal(stage.busy(), false);
  stage.stop();
});

test('tốc độ ×2 giảm đồng thời thời lượng VFX và nhịp của sân giao chiến', async () => {
  const f = fixture(), ended = [];
  const effect = f.vfx.play(f.host, { kind: 'ky_nang', variant: 'muc_son', playbackRate: 2, onDone: done => ended.push(done) });
  await new Promise(resolve => setImmediate(resolve));
  f.tick(1000); f.tick(2850);
  assert.equal(effect.el.src, f.A.vfxSrc('ky_nang', 'muc_son', 37));
  assert.deepEqual(ended, []); f.tick(2950); assert.deepEqual(ended, [true]);
  const classes = { add() {}, remove() {} }, arena = { classList: classes, querySelector: () => null, closest: () => null };
  const actor = { closest: () => ({ classList: classes }) };
  f.env.HU_UI.kit = { $: id => id === 'battleArena' ? arena : actor, esc: String, num: String };
  let rate;
  f.vfx.effect = (name, target, opts) => { rate = opts.playbackRate; };
  f.load('client/ui/battle-stage.js');
  const stage = f.env.HU_UI.stage.create({ heroPath: () => 'phap', playbackRate: () => 2, heroFrames: () => [], foeFrames: () => [] });
  stage.play({ action: 'manual', element: 'thủy', dealt: 10 });
  [...f.timers.values()].find(timer => timer.ms === 0).fn();
  assert.equal(rate, 2); assert.equal(stage.remaining(), 2000);
  f.time(2001); assert.equal(stage.busy(), false); stage.stop();
});

test('dừng sân để bỏ qua trận hủy ngay cả skill còn đang tải', () => {
  const f = fixture({ delayed: true }), classes = { add() {}, remove() {} };
  const actor = { closest: () => ({ classList: classes }) };
  const arena = { classList: classes, querySelector: () => null, closest: () => null };
  f.env.HU_UI.kit = { $: id => id === 'battleArena' ? arena : actor, esc: String, num: String };
  f.vfx.effect = (name, target, opts) => f.vfx.play(f.host, { kind: 'hu_gioi', variant: name, ...opts });
  f.load('client/ui/battle-stage.js');
  const stage = f.env.HU_UI.stage.create({ heroPath: () => 'phap', heroFrames: () => [], foeFrames: () => [] });
  stage.play({ action: 'manual', element: 'thủy', dealt: 10 });
  [...f.timers.values()].find(timer => timer.ms === 0).fn();
  assert.equal(stage.busy(), true);assert.equal(f.host.children.length, 1);
  stage.stop();assert.equal(stage.busy(), false);assert.equal(f.host.children.length, 0);
  assert.equal(stage.remaining(), 0);f.decode();
});
