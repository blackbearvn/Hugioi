'use strict';
/* Thần thông dựng bằng CSS/SVG (client/ui/spell-vfx.js): chọn chiêu theo hệ, nhịp theo tốc độ trận,
   vòng đời trên DOM giả, và việc sân giao chiến dùng nó (có đường lui về chuỗi ảnh). */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { clientSource } = require('./helpers/client-source.js');

class El {
  constructor(env) {
    this.env = env; this.children = []; this.parent = null; this.className = ''; this.dataset = {}; this.attrs = {};
    this.style = { setProperty: () => {} };
    this.classList = { add: c => { this.className += ' ' + c; }, remove() {}, contains: () => false };
    this.width = null; this.height = null;
  }
  /* Phần tử hiệu ứng phủ kín (inset:0) khung chứa, nên lấy kích thước từ khung. */
  get clientWidth() { return this.width ?? this.parent?.clientWidth ?? 1000; }
  set clientWidth(v) { this.width = v; }
  get clientHeight() { return this.height ?? this.parent?.clientHeight ?? 520; }
  set clientHeight(v) { this.height = v; }
  append(...kids) { kids.forEach(k => { k.remove(); k.parent = this; this.children.push(k); }); }
  prepend(k) { this.append(k); }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  replaceChildren() { this.children.forEach(c => { c.parent = null; }); this.children = []; }
  setAttribute(name, value) { this.attrs[name] = value; }
  querySelector() { return new El(this.env); }
  get childElementCount() { return this.children.length; }
  set innerHTML(value) { this.html = value; }
  animate(frames, options) {
    const animation = { frames, options, playbackRate: 1, cancelled: false, cancel() { this.cancelled = true; }, finished: new Promise(() => {}) };
    this.env.animations.push(animation);
    return animation;
  }
}

function fixture({ effects = true, width = 1280 } = {}) {
  const rafs = new Map(), timers = new Map(), listeners = {};
  let serial = 0, clock = 0;
  const env = { animations: [], innerWidth: width, listeners };
  const host = new El(env);
  const state = { path: 'phap', settings: { combatEffects: true } };
  const calls = { effect: [], hidden: false };
  env.document = { get hidden() { return calls.hidden; }, addEventListener: (name, fn) => { listeners[name] = fn; },
    createElement: () => new El(env), createElementNS: () => new El(env) };
  env.Date = class extends Date { static now() { return clock; } };
  env.requestAnimationFrame = fn => { rafs.set(++serial, fn); return serial; };
  env.cancelAnimationFrame = id => rafs.delete(id);
  env.setTimeout = (fn, ms) => { timers.set(++serial, { fn, ms }); return serial; };
  env.clearTimeout = id => timers.delete(id);
  let reduced = false;
  const fullPosition = target => ({ host, x: target === 'battleFoe' ? 800 : 220, y: target === 'battleFoe' ? 240 : 270, height: 90, battle: true });
  env.position = fullPosition;
  const classes = { add() {}, remove() {} };
  const actor = { closest: () => ({ classList: classes }) };
  const arena = { classList: classes, querySelector: () => null, closest: () => null };
  env.HU_UI = {
    s: () => state, isReduced: () => reduced,
    kit: { $: id => id === 'battleArena' ? arena : actor, esc: String, num: String },
    vfx: { effectsEnabled: () => effects && !reduced, position: target => env.position(target), effect: name => { calls.effect.push(name); } }
  };
  env.window = env;
  vm.createContext(env);
  const load = file => vm.runInContext(clientSource(file), env, { filename: file });
  load('client/ui/spell-vfx.js');
  return { env, host, spell: env.HU_UI.spell, calls, state, load, reduced: v => { reduced = v; },
    time: v => { clock = v; }, timers,
    tick(time) { const tasks = [...rafs.values()]; rafs.clear(); tasks.forEach(fn => fn(time)); },
    runTimer: ms => { const hit = [...timers.entries()].find(([, t]) => t.ms === ms); assert.ok(hit, 'timer ' + ms); timers.delete(hit[0]); hit[1].fn(); },
    treeSize: () => { const count = el => 1 + el.children.reduce((n, c) => n + count(c), 0); return count(host) - 1; } };
}

test('chọn thần thông theo hệ công pháp, kể cả khi hệ có hoặc không dấu', () => {
  const { spell } = fixture();
  for (const [element, id] of [['kim', 'sword'], ['hỏa', 'fire'], ['hoa', 'fire'], ['lôi', 'thunder'], ['thủy', 'ice'], ['thuy', 'ice']])
    assert.equal(spell.pick({ action: 'manual', element, dealt: 5 }, 'phap'), id, element);
  for (const element of ['thổ', 'mộc', 'phong', 'quang', ''])
    assert.equal(spell.pick({ action: 'manual', element, dealt: 5 }, 'phap'), null, 'giữ chuỗi ảnh cho ' + element);
  assert.equal(spell.pick({ action: 'manual', element: 'hỏa', dealt: 5 }, 'the'), null, 'thể tu giữ chuỗi ảnh');
  assert.equal(spell.pick({ action: 'attack', element: 'hỏa', dealt: 5 }, 'phap'), null);
  assert.equal(spell.pick({ action: 'manual', skillKind: 'guard', dealt: 0, healed: 0 }, 'phap'), 'shield');
  assert.equal(spell.pick({ action: 'manual', skillKind: 'heal', healed: 40 }, 'phap'), 'heal');
  assert.equal(spell.pick({ action: 'manual', skillKind: 'attack', dealt: 0 }, 'phap'), null, 'đòn trượt không hiện khiên');
  assert.equal(spell.pick({ action: 'manual', skillKind: 'evade', dealt: 0 }, 'phap'), null);
});

test('thời lượng và lúc trúng đòn co theo tốc độ trận', () => {
  const { spell } = fixture();
  assert.equal(spell.duration('sword', 1), 8000 / 1.25);
  assert.equal(spell.duration('sword', 2), 8000 / 2.5);
  assert.equal(spell.impact('fire', 1), 2720 / 1.25);
  assert.ok(spell.impact('thunder', 1) < spell.impact('ice', 1) && spell.impact('ice', 1) < spell.impact('fire', 1));
  assert.equal(spell.impact('heal', 1), 0);
  assert.equal(spell.duration('nope', 1), 0);
  for (const id of Object.keys(spell.skills)) assert.ok(spell.impact(id, 1) <= spell.duration(id, 1), id);
});

test('sáu thần thông dựng phần tử, không vượt trần 240 và tự dọn khi hết giờ', () => {
  for (const id of ['sword', 'fire', 'thunder', 'ice', 'shield', 'heal']) {
    const f = fixture(), done = [];
    const handle = f.spell.cast(id, { onDone: ok => done.push(ok) });
    assert.ok(handle, id);
    assert.equal(f.host.children.length, 1, id);
    assert.ok(f.env.animations.length > 5, id + ' có animation');
    assert.ok(f.treeSize() > 5, id + ' có phần tử hiệu ứng');
    const layer = f.host.children[0].children[0].children[0];
    assert.ok(layer.children.length <= 240, id + ' vượt trần phần tử: ' + layer.children.length);
    f.tick(1000);
    assert.deepEqual(done, []);
    f.tick(1000 + f.spell.duration(id, 1) - 5); assert.deepEqual(done, [], id + ' chưa hết giờ');
    f.tick(1000 + f.spell.duration(id, 1) + 5);
    assert.deepEqual(done, [true], id);
    assert.equal(f.host.children.length, 0, id + ' phải gỡ phần tử gốc');
    assert.ok(f.env.animations.every(a => a.cancelled), id + ' phải hủy hết animation');
  }
});

test('dừng giữa chừng báo chưa hoàn tất và dọn sạch; rời thẻ cũng dừng', () => {
  const f = fixture(), done = [];
  const handle = f.spell.cast('thunder', { onDone: ok => done.push(ok) });
  f.tick(100);
  handle.stop(); handle.stop();
  assert.deepEqual(done, [false]);
  assert.equal(f.host.children.length, 0);
  assert.ok(f.env.animations.every(a => a.cancelled));
});

test('rời thẻ trình duyệt dừng mọi thần thông đang chạy', () => {
  const f = fixture(), done = [];
  f.spell.cast('fire', { onDone: ok => done.push(ok) });
  f.spell.cast('heal', { onDone: ok => done.push(ok) });
  assert.equal(f.host.children.length, 2);
  Object.defineProperty(f.env.document, 'hidden', { get: () => true });
  f.env.listeners.visibilitychange();
  assert.deepEqual(done, [false, false]);
  assert.equal(f.host.children.length, 0);
});

test('từ chối phát khi tắt hiệu ứng, thẻ ẩn, thiếu sân hoặc đã có hai chiêu', () => {
  assert.equal(fixture({ effects: false }).spell.cast('fire'), null);
  const hidden = fixture();
  Object.defineProperty(hidden.env.document, 'hidden', { get: () => true });
  assert.equal(hidden.spell.cast('fire'), null);
  const missing = fixture();
  missing.env.position = () => null;
  assert.equal(missing.spell.cast('fire'), null);
  const sized = fixture();
  sized.host.clientWidth = 0;
  assert.equal(sized.spell.cast('fire'), null);
  assert.equal(sized.host.children.length, 0, 'không để phần tử mồ côi khi khung chưa có kích thước');
  const busy = fixture();
  assert.ok(busy.spell.cast('fire')); assert.ok(busy.spell.cast('ice'));
  assert.equal(busy.spell.cast('sword'), null);
  assert.equal(busy.spell.cast('nope'), null);
});

test('va chạm gọi onShake đúng nhịp theo tốc độ thay vì rung lớp hiệu ứng', () => {
  const f = fixture(), shakes = [];
  f.spell.cast('fire', { rate: 2, onShake: (strength, ms) => shakes.push([strength, ms]) });
  const ms = 2720 / (1.25 * 2);
  f.runTimer(ms);
  assert.equal(shakes.length, 1);
  assert.ok(shakes[0][0] > 0 && shakes[0][1] > 0);
});

/* ---------- sân giao chiến ---------- */
function stageFixture(options) {
  const f = fixture(options);
  f.load('client/ui/battle-stage.js');
  const stage = f.env.HU_UI.stage.create({ heroPath: () => f.state.path, heroFrames: () => [], foeFrames: () => [] });
  const play = (p, at = 0) => { f.time(0); f.calls.effect.length = 0; stage.play(p); f.runTimer(at); };
  return { ...f, stage, play };
}

test('đòn công pháp hệ hỏa dùng thần thông thay chuỗi ảnh và giữ lượt đến hết chiêu', () => {
  const f = stageFixture(), done = [];
  f.play({ action: 'manual', element: 'hỏa', dealt: 30 });
  assert.deepEqual(f.calls.effect, [], 'không phát chuỗi ảnh');
  assert.equal(f.host.children.length, 1);
  const hold = Math.max(1600 * 1.7, f.spell.duration('fire', 1) + 700, f.spell.impact('fire', 1) + 2600);
  assert.equal(f.stage.remaining(), hold);
  f.time(hold - 10); assert.equal(f.stage.busy(), true);
  f.tick(100); f.tick(100 + f.spell.duration('fire', 1) + 5);
  assert.equal(f.host.children.length, 0);
  f.time(hold + 10); assert.equal(f.stage.busy(), false);
  f.stage.stop();
});

test('dừng sân hủy luôn thần thông đang chạy', () => {
  const f = stageFixture();
  f.play({ action: 'manual', element: 'kim', dealt: 12 });
  assert.equal(f.host.children.length, 1);
  assert.equal(f.stage.busy(), true);
  f.stage.stop();
  assert.equal(f.host.children.length, 0);
  assert.equal(f.stage.busy(), false);
});

test('tốc độ trận ×2 rút ngắn thần thông và nhịp giữ lượt', () => {
  const f = fixture(); f.load('client/ui/battle-stage.js');
  const stage = f.env.HU_UI.stage.create({ heroPath: () => 'phap', playbackRate: () => 2, heroFrames: () => [], foeFrames: () => [] });
  f.time(0); stage.play({ action: 'manual', element: 'lôi', dealt: 8 }); f.runTimer(0);
  assert.equal(f.host.children.length, 1);
  assert.equal(stage.remaining(), Math.max(1600 * 1.7 / 2, f.spell.duration('thunder', 2) + 700, f.spell.impact('thunder', 2) + 2600));
  assert.ok(stage.remaining() < Math.max(1600 * 1.7, f.spell.duration('thunder', 1) + 700, f.spell.impact('thunder', 1) + 2600));
  stage.stop();
});

test('khiên và hồi phục dùng thần thông hỗ trợ ở người ra chiêu', () => {
  for (const [event, effect] of [[{ action: 'manual', skillKind: 'guard', dealt: 0, healed: 0 }, 'shield'], [{ action: 'manual', skillKind: 'heal', dealt: 0, healed: 60 }, 'heal']]) {
    const f = stageFixture();
    f.play(event, effect === 'heal' ? 120 * 1.7 : 0);
    assert.equal(f.host.children.length, 1, effect);
    assert.equal(f.host.children[0].children[0].children[0].children.length > 0, true, effect);
    assert.deepEqual(f.calls.effect, [], effect + ' không phát chuỗi ảnh');
    f.stage.stop();
  }
});

test('không phát được thì rơi về chuỗi ảnh cũ; thể tu, hệ khác và giảm chuyển động cũng vậy', () => {
  const missing = stageFixture(); missing.env.position = () => null;
  missing.play({ action: 'manual', element: 'hỏa', dealt: 30 });
  assert.equal(missing.calls.effect[0], 'linh_khi', 'thiếu vị trí sân → chuỗi ảnh');
  const body = stageFixture(); body.state.path = 'the';
  body.play({ action: 'manual', element: 'hỏa', dealt: 30 });
  assert.equal(body.calls.effect[0], 'linh_khi'); assert.equal(body.host.children.length, 0);
  const earth = stageFixture();
  earth.play({ action: 'manual', element: 'thổ', dealt: 30 });
  assert.equal(earth.calls.effect[0], 'linh_khi'); assert.equal(earth.host.children.length, 0);
  const calm = stageFixture(); calm.reduced(true);
  calm.stage.play({ action: 'manual', element: 'hỏa', dealt: 30 });
  assert.equal(calm.host.children.length, 0);
  assert.equal(calm.stage.remaining(), 120);
  for (const f of [missing, body, earth, calm]) f.stage.stop();
});
