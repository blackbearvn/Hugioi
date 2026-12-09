'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function fixture() {
  let clock = 1000, serial = 0, reduced = false;
  const timers = new Map(), listeners = new Map(), state = { settings: { combatEffects: true } };
  class Element {
    constructor() {
      this.children = []; this.attributes = {}; this.dataset = {}; this.className = ''; this.content = '';
      this.style = { setProperty(name, value) { this[name] = value; }, getPropertyValue(name) { return this[name] || ''; } };
      this.classList = { add: (...names) => { this.className += ' ' + names.join(' '); }, contains: name => this.className.split(/\s+/).includes(name) };
      this.offsetWidth = 150;
    }
    append(...nodes) { nodes.forEach(node => { node.parent = this; this.children.push(node); }); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); }
    contains(el) { return this === el || this.children.some(child => child.contains(el)); }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return this.attributes[name]; }
    set textContent(text) { this.content = String(text); this.children = []; }
    get textContent() { return this.content + this.children.map(node => node.textContent).join(''); }
    getClientRects() { return [this.getBoundingClientRect()]; }
    getBoundingClientRect() { return this.rect || { left: 0, top: 0, width: 390, height: 420, bottom: 420 }; }
  }
  const host = new Element(), self = new Element(), foe = new Element();
  self.rect = { left: 12, top: 180, width: 150, height: 180, bottom: 360 };
  foe.rect = { left: 245, top: 210, width: 125, height: 140, bottom: 350 };
  const nodes = { '#battleVfx': host, '#battleSelf': self, '#battleFoeSprite': foe };
  const document = { hidden: false, createElement: () => new Element(), querySelector: selector => nodes[selector],
    addEventListener: (name, fn) => listeners.set(name, fn) };
  const env = { document, innerWidth: 390, Date: class extends Date { static now() { return clock; } },
    Image: class Image { constructor() { this.complete = true; this.naturalWidth = 1592; } },
    HU_UI: { s: () => state, isReduced: () => reduced, kit: { num: String } },
    setTimeout: (fn, ms) => { timers.set(++serial, { fn, ms }); return serial; }, clearTimeout: id => timers.delete(id) };
  env.window = env; vm.createContext(env);
  for (const file of ['client/assets/assets.js', 'client/ui/vfx.js'])
    vm.runInContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
  const descendants = (el, name) => el.children.flatMap(child => [...(child.classList.contains(name) ? [child] : []), ...descendants(child, name)]);
  return { A: env.HU_ASSETS, vfx: env.HU_UI.vfx, host, state, timers, descendants,
    reduced: value => { reduced = value; }, time: value => { clock = value; },
    hidden() { document.hidden = true; listeners.get('visibilitychange')(); },
    expire() { const tasks = [...timers.values()]; timers.clear(); tasks.forEach(timer => timer.fn()); } };
}

test('sát thương gây ra và nhận vào có hướng riêng, bạo kích có nhãn rõ ràng', () => {
  const f = fixture();
  const dealt = f.vfx.floatNumber(2500, 'battleFoe', 'damage');
  const taken = f.vfx.floatNumber(750, 'battleSelf', 'damage');
  const crit = f.vfx.floatNumber(12500, 'battleFoe', 'crit');
  assert.ok(dealt.classList.contains('outgoing')); assert.ok(taken.classList.contains('incoming'));
  assert.notEqual(dealt.style['--fd-dx'], taken.style['--fd-dx']);
  assert.equal(f.descendants(crit, 'fd-caption')[0].textContent, 'BẠO KÍCH');
  assert.match(crit.getAttribute('aria-label'), /12\.500/);
});

test('dame thường và bạo kích hiện đủ mọi chữ số, không dùng đơn vị hay số mũ', () => {
  const f = fixture();
  for (const kind of ['damage', 'crit']) {
    const el = f.vfx.floatNumber(12500000, 'battleFoe', kind), row = kind === 'crit' ? 1 : 0;
    assert.equal(f.descendants(el, 'fd-unit').length, 0);
    assert.deepEqual(f.descendants(el, 'fd-punctuation').map(part => part.textContent), ['.', '.']);
    assert.deepEqual(f.descendants(el, 'fd-glyph').map(part => part.style.backgroundPosition),
      [...'-12500000'].map(char => f.A.floatGlyph(char, row).backgroundPosition));
    assert.match(el.getAttribute('aria-label'), /12\.500\.000/);
  }
  const huge = f.vfx.floatNumber(1.8e25, 'battleFoe', 'damage');
  assert.equal(f.descendants(huge, 'fd-unit').length, 0);
  assert.equal(f.descendants(huge, 'fd-glyph').length, 27);
  assert.equal(f.descendants(huge, 'fd-punctuation').length, 8);
  assert.match(huge.getAttribute('aria-label'), /18\.000\.000\.000\.000\.000\.000\.000\.000/);
});

test('các số liên tiếp tách vị trí, giới hạn sáu số trên mỗi mục tiêu và giải phóng vị trí', () => {
  const f = fixture();
  const first = f.vfx.floatNumber(10, 'battleFoe');
  const second = f.vfx.floatNumber(20, 'battleFoe');
  const third = f.vfx.floatNumber(30, 'battleFoe');
  assert.notEqual(first.style.top, second.style.top); assert.notEqual(second.style.top, third.style.top);
  assert.notEqual(first.style.left, second.style.left);
  for (let i = 0; i < 20; i++) f.vfx.floatNumber(100 + i, 'battleFoe');
  assert.equal(f.host.children.length, 6);
  f.vfx.clearAll();assert.equal(f.host.children.length, 0);
  const fresh = f.vfx.floatNumber(40, 'battleFoe'); assert.equal(fresh.style.top, first.style.top);
});

test('giảm chuyển động và tắt hiệu ứng vẫn hiện số tĩnh, hồi phục giữ dấu cộng', () => {
  const f = fixture(); f.reduced(true);
  const crit = f.vfx.floatNumber(123, 'battleFoe', 'crit');
  assert.ok(crit.classList.contains('static'));
  f.reduced(false); f.state.settings.combatEffects = false;
  assert.ok(f.vfx.floatNumber(15, 'battleSelf').classList.contains('static'));
  const heal = f.vfx.floatNumber(300, 'battleSelf', 'heal');
  assert.match(heal.getAttribute('aria-label'), /Hồi phục/);
  assert.ok(heal.classList.contains('heal')); assert.ok(!heal.classList.contains('incoming'));
});

test('giá trị không hợp lệ hoặc hiệu ứng đã tắt không tạo số, timer và vị trí thừa', () => {
  const f = fixture();
  for (const value of [0, NaN, Infinity, -Infinity, undefined]) assert.equal(f.vfx.floatNumber(value, 'battleFoe'), null);
  assert.equal(f.vfx.floatNumber(12, 'battleFoe', 'qi', { enabled: () => false }), null);
  assert.equal(f.host.children.length, 0); assert.equal(f.timers.size, 0);
});

test('số vẫn đọc được khi thiếu atlas và tự dọn khi hết thời gian hoặc ẩn tab', () => {
  const f = fixture(); f.A.FLOAT_DAMAGE = null;
  const fallback = f.vfx.floatNumber(1234, 'battleFoe', 'damage');
  assert.ok(fallback);assert.equal(f.descendants(fallback, 'fd-value')[0].textContent, '-1.234');
  f.expire();assert.equal(f.host.children.length, 0);
  f.vfx.floatNumber(500, 'battleSelf', 'heal');f.hidden();assert.equal(f.host.children.length, 0);
  assert.equal(f.timers.size, 0);
});

test('ảnh chữ đang tải hoặc tải lỗi dùng chữ dự phòng, ảnh tải xong dùng lại atlas', () => {
  const f = fixture(), atlas = f.A.preloadFloatDamage();
  atlas.complete = false;
  const loading = f.vfx.floatNumber(800, 'battleFoe');
  assert.equal(f.descendants(loading, 'fd-value')[0]?.textContent, '-800');
  atlas.complete = true; atlas.naturalWidth = 0;
  assert.equal(f.descendants(f.vfx.floatNumber(900, 'battleFoe'), 'fd-value')[0]?.textContent, '-900');
  atlas.naturalWidth = 1592;
  assert.equal(f.descendants(f.vfx.floatNumber(1000, 'battleFoe'), 'fd-glyph').length, 5);
});
