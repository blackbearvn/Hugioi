'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { clientSource } = require('./helpers/client-source.js');
const { tourStops } = require('../client/ui/novice-tour.js');

function fixture(storage = new Map(), storageBlocked = false) {
  const nodes = new Map(), targets = new Map(), calls = { go: [], focus: [], toast: [] };
  const events = new Map(), clock = { now: 1000 };
  const document = { hidden: false, activeElement: null,
    addEventListener(type, fn) { const listeners = events.get(type) || new Set(); listeners.add(fn); events.set(type, listeners); },
    removeEventListener(type, fn) { events.get(type)?.delete(fn); },
    emit(type, event = {}) { for (const fn of events.get(type) || []) fn(event); } };
  class Element {
    constructor() {
      this.id = ''; this.hidden = false; this.isConnected = false; this.dataset = {}; this.attrs = {}; this.listeners = {};
      this.children = []; this.parent = null; this.textContent = ''; this.disabled = false; this.style = {};
      const classes = new Set();
      this.classList = { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name),
        toggle(name, value = !classes.has(name)) { value ? classes.add(name) : classes.delete(name); return value; } };
    }
    setAttribute(name, value) { this.attrs[name] = String(value); }
    addEventListener(type, fn) { this.listeners[type] = fn; }
    emit(type, extra = {}) { this.listeners[type]?.({ target: this, currentTarget: this, stopPropagation() {}, ...extra }); }
    append(el) { this.children.push(el); el.parent = this; el.isConnected = true; if (el.id) nodes.set(el.id, el); }
    remove() { this.isConnected = false; nodes.delete(this.id); for (const child of this.children) child.remove(); }
    contains(el) { return !!el && (el === this || this.children.some(child => child.contains(el))); }
    focus() { document.activeElement = this; }
    closest() { return this.hidden ? this : null; }
    getClientRects() { return this.isConnected && !this.hidden ? [this.getBoundingClientRect()] : []; }
    getBoundingClientRect() { return { top: 100, left: 50, width: 200, height: 80 }; }
    scrollIntoView() {}
    set innerHTML(html) {
      for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) { const el = new Element(); el.id = id; this.append(el); }
    }
  }
  const node = id => nodes.get(id);
  document.body = new Element();
  document.createElement = () => new Element();
  document.querySelectorAll = selector => targets.has(selector) ? [targets.get(selector)] : [];
  for (const id of ['game', 'modalLayer', 'stage']) { const el = new Element(); el.id = id; document.body.append(el); }
  node('modalLayer').hidden = true;
  const s = { created: true, name: 'Vân Lam', createdAt: 1234, path: 'phap', realm: 0, zone: 0,
    qi: 0, progress: { meditate: 0 }, sect: { joined: false } };
  const quest = { id: 'novice_meditate', name: 'Tĩnh tâm', go: 'idle' };
  let info = { quest, index: 0, ready: false };
  const ui = { kit: { $: node }, store: { ready: true }, session: { playerId: 'one' }, actions: {}, tabState: {}, current: 'idle',
    s: () => s, g: () => ({ noviceQuestInfo: () => info }), action(name, fn) { this.actions[name] = fn; },
    windows: { has: () => false }, toast: (...args) => calls.toast.push(args),
    worldMap: { focus: id => calls.focus.push(id) } };
  const renderTargets = () => {
    for (const target of targets.values()) target.isConnected = false;
    targets.clear();
    for (const step of tourStops(s).filter(step => step.page === ui.current + (ui.tabState[ui.current] ? ':' + ui.tabState[ui.current] : ''))) {
      const el = new Element(); el.isConnected = true; targets.set(step.target, el);
    }
  };
  ui.go = page => { calls.go.push(page); const [screen, tab] = page.split(':'); ui.current = screen; ui.tabState[screen] = tab; renderTargets(); };
  const env = { HU_UI: ui, HU_GAME: { NOVICE_QUESTS: [quest] }, HU_WORLD_ATLAS: { places: [
    { id: 'local-market', route: 'world:shop', zone: 0, realm: 0 },
    { id: 'far-market', route: 'world:shop', zone: 1, realm: 1 }
  ] }, document, requestAnimationFrame: fn => fn(), innerWidth: 1280, innerHeight: 720,
    Date: { now: () => clock.now },
    localStorage: { getItem(key) { if (storageBlocked) throw Error('blocked'); return storage.get(key) || null; },
      setItem(key, value) { if (storageBlocked) throw Error('blocked'); storage.set(key, value); } } };
  env.window = env;
  vm.runInNewContext(clientSource('client/ui/onboarding.js'), env);
  const visit = id => {
    const steps = tourStops(s), desired = steps.findIndex(step => step.id === id);
    for (let n = 0; n < steps.length * 2; n++) {
      if (!ui.tutorial.touring) ui.tutorial.tour();
      const at = steps.findIndex(step => step.id === node('noviceGuide').dataset.step);
      if (at === desired) return;
      node('noviceGuideAdvance').emit('click');
    }
    throw Error('Không tới được ' + id);
  };
  return { ui, s, node, document, storage, calls, targets, renderTargets, visit, clock,
    info(value) { info = value; }, click: id => node(id).emit('click') };
}

test('Linh Hồ tự mở từng nơi và chỉ bằng mũi tên, không cần bảng chọn khu vực', () => {
  const f = fixture(), before = JSON.stringify(f.s);
  assert.equal(f.ui.tutorial.start(), true);
  assert.match(f.node('noviceGuideText').textContent, /Theo bổn hồ nào/);
  assert.equal(f.calls.go.at(-1), 'idle');
  f.click('noviceGuideAdvance');
  assert.equal(f.calls.go.at(-1), 'character:bag');
  assert.equal(f.node('noviceGuidePlaces'), undefined);
  assert.equal(f.node('noviceGuideTitle'), undefined);
  assert.equal(f.node('noviceGuideCount'), undefined);
  assert.equal(f.node('noviceGuidePointer').hidden, false);
  assert.match(f.node('noviceGuideArrow').attrs.d, /^M/);
  f.visit('market');
  assert.equal(f.calls.go.at(-1), 'world:map');
  assert.equal(f.calls.focus.at(-1), 'local-market');
  assert.equal(f.node('noviceGuide').dataset.step, 'market');
  assert.equal(JSON.stringify(f.s), before, 'tham quan không thay đổi trạng thái game');
});

test('tải lại tiếp tục đúng điểm dừng; Để sau được tôn trọng và gọi Linh Hồ mở lại được', () => {
  const f = fixture(); f.ui.tutorial.start(); f.visit('library');
  const reload = fixture(f.storage); reload.ui.tutorial.resume();
  assert.equal(reload.node('noviceGuide').dataset.step, 'library');
  reload.click('noviceGuideHide');
  assert.equal(reload.ui.tutorial.resume(), false);
  const hiddenReload = fixture(f.storage);
  assert.equal(hiddenReload.ui.tutorial.resume(), false);
  assert.equal(hiddenReload.ui.tutorial.tour(), true);
  assert.equal(hiddenReload.node('noviceGuide').dataset.step, 'library');
});

test('tiến độ và lựa chọn ẩn tách theo tài khoản, nhân vật và lần tạo lại', () => {
  const f = fixture(); f.ui.tutorial.start(); f.visit('garden');
  f.ui.session.playerId = 'two'; f.ui.tutorial.update();
  assert.equal(f.ui.tutorial.active, false);
  f.ui.tutorial.resume();
  assert.equal(f.node('noviceGuide').dataset.step, 'cultivation');
  f.click('noviceGuideHide');
  f.s.createdAt++;
  assert.equal(f.ui.tutorial.resume(), true);
  assert.equal(f.node('noviceGuide').dataset.step, 'cultivation');
});

test('hoàn tất tham quan chuyển sang nhiệm vụ; xem lại vẫn dùng được sau khi hết nhiệm vụ', () => {
  const f = fixture(); f.ui.tutorial.start(); f.visit('settings'); f.click('noviceGuideAdvance');
  assert.equal(f.ui.tutorial.touring, false);
  assert.match(f.node('noviceGuideText').textContent, /Nhập định đủ 60 giây/);
  f.ui.tutorial.close(); f.ui.tutorial.resume();
  assert.equal(f.ui.tutorial.touring, false);
  f.info({ quest: null }); f.ui.tutorial.update();
  assert.equal(f.ui.tutorial.active, false);
  assert.equal(f.ui.tutorial.tour(), true);
  assert.equal(f.node('noviceGuide').dataset.step, 'cultivation');
  f.visit('settings'); f.click('noviceGuideAdvance');
  assert.equal(f.ui.tutorial.active, false);
  assert.equal(f.ui.current, 'idle', 'hết nhiệm vụ thì trở về tu luyện');
  assert.equal(f.ui.tutorial.resume(), false);
});

test('nhận thưởng sau tham quan luôn mở tab hành trình dù trước đó đã xem Hộp thư', () => {
  const f = fixture(); f.ui.tutorial.start();
  const quest = f.ui.g().noviceQuestInfo().quest;
  f.info({ quest, index: 0, ready: true });
  f.visit('mail'); f.visit('settings'); f.click('noviceGuideAdvance');
  assert.equal(f.calls.go.at(-1), 'quests:story');
  assert.equal(f.ui.tabState.quests, 'story');
});

test('bong bóng chỉ có tên, ảnh đại diện, lời dẫn và nút ẩn; gọi lại tiếp tục đúng nơi', () => {
  const f = fixture(); f.ui.tutorial.start(); f.visit('beasts'); f.click('noviceGuideHide');
  const reload = fixture(f.storage); reload.ui.tutorial.resume();
  assert.equal(reload.ui.tutorial.active, false);
  reload.ui.actions.tutorial();
  assert.equal(reload.node('noviceGuide').dataset.step, 'beasts');
  assert.equal(reload.node('noviceGuideTip'), undefined);
  assert.equal(reload.node('noviceGuideNext'), undefined);
  assert.equal(reload.node('noviceGuideAuto'), undefined);
});

test('hội thoại, hộp thoại, độ kiếp và luyện chế tạm ẩn hướng dẫn và chặn chuyển điểm', () => {
  const f = fixture(); f.ui.tutorial.start();
  for (const block of ['dialogue', 'modal', 'tribulation', 'craft', 'tab']) {
    if (block === 'dialogue') f.document.body.classList.add('hu-dialogue-open');
    if (block === 'modal') f.node('modalLayer').hidden = false;
    if (block === 'tribulation') f.ui.tribulation = { active: true };
    if (block === 'craft') f.ui.craftPage = { navigationLocked: () => true };
    if (block === 'tab') f.document.hidden = true;
    f.ui.tutorial.update();
    assert.equal(f.node('noviceGuide').hidden, true, block);
    const count = f.calls.go.length;
    f.click('noviceGuideAdvance');
    assert.equal(f.calls.go.length, count, block);
    assert.equal(f.ui.tutorial.tour(), false, block);
    f.document.body.classList.remove('hu-dialogue-open'); f.node('modalLayer').hidden = true;
    f.ui.tribulation = {}; f.ui.craftPage = {}; f.document.hidden = false;
    f.ui.tutorial.update();
    assert.equal(f.node('noviceGuide').hidden, false);
    assert.equal(f.node('noviceGuide').dataset.step, 'cultivation');
  }
});

test('đánh dấu theo DOM mới sau refresh, bỏ dấu khi người chơi tự chuyển trang', () => {
  const f = fixture(); f.ui.tutorial.start();
  const old = f.targets.get('.status-progress'); assert.equal(old.classList.contains('novice-guide-target'), true);
  f.renderTargets(); f.ui.tutorial.update();
  const current = f.targets.get('.status-progress');
  assert.notEqual(current, old); assert.equal(old.classList.contains('novice-guide-target'), false);
  assert.equal(current.classList.contains('novice-guide-target'), true);
  f.ui.go('character:bag'); f.ui.tutorial.update();
  assert.equal(current.classList.contains('novice-guide-target'), false);
  f.click('noviceGuideAdvance'); assert.equal(f.node('noviceGuide').dataset.step, 'inventory');
});

test('localStorage bị chặn vẫn giữ tiến độ và lựa chọn ẩn trong phiên', () => {
  const f = fixture(new Map(), true); f.ui.tutorial.start(); f.visit('alchemy'); f.click('noviceGuideHide');
  assert.equal(f.ui.tutorial.resume(), false);
  f.ui.tutorial.tour();
  assert.equal(f.node('noviceGuide').dataset.step, 'alchemy');
});

test('Escape trong hướng dẫn đóng được; Thể tu có lời dẫn đúng khí huyết', () => {
  const f = fixture(); f.s.path = 'the'; f.ui.tutorial.start();
  assert.match(f.node('noviceGuideText').textContent, /khí huyết/);
  f.visit('breakthrough'); assert.match(f.node('noviceGuideText').textContent, /Thể tu/);
  f.node('noviceGuide').emit('keydown', { key: 'Escape' });
  assert.equal(f.ui.tutorial.active, false);
});

test('đọc xong Linh Hồ tự dẫn sang nơi kế tiếp; khi người chơi thao tác thì tạm dừng', () => {
  const f = fixture(); f.ui.tutorial.start();
  const tick = () => { f.clock.now += 1000; f.ui.tutorial.update(); };
  for (let n = 0; n < 30 && f.node('noviceGuide').dataset.step === 'cultivation'; n++) tick();
  assert.equal(f.node('noviceGuide').dataset.step, 'inventory');
  assert.equal(f.calls.go.at(-1), 'character:bag');
  f.document.emit('pointerdown', { target: f.node('stage') });
  for (let n = 0; n < 40; n++) tick();
  assert.equal(f.node('noviceGuide').dataset.step, 'inventory');
  f.ui.tutorial.tour();
  for (let n = 0; n < 30 && f.node('noviceGuide').dataset.step === 'inventory'; n++) tick();
  assert.equal(f.node('noviceGuide').dataset.step, 'manuals');
});

test('thao tác vào game tạm dừng tự dẫn; ẩn thẻ không âm thầm bỏ qua lời giải thích', () => {
  const f = fixture(); f.ui.tutorial.start();
  f.document.hidden = true; f.document.emit('visibilitychange');
  f.clock.now += 600000;
  f.document.hidden = false; f.document.emit('visibilitychange');
  assert.equal(f.node('noviceGuide').dataset.step, 'cultivation');
  f.document.emit('pointerdown', { target: f.node('stage') });
  for (let n = 0; n < 60; n++) { f.clock.now += 1000; f.ui.tutorial.update(); }
  assert.equal(f.node('noviceGuide').dataset.step, 'cultivation');
  f.ui.tutorial.close();
  assert.equal(f.node('noviceGuidePointer'), undefined);
});
