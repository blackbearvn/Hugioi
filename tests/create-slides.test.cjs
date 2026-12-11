'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { clientSource } = require('./helpers/client-source.js');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

function fixture({ mobile = false, name = '' } = {}) {
  const observers = new Map(), toasts = [];
  const document = { activeElement: null };
  function element(tag = 'div', dataset = {}) {
    const classes = new Set(), attributes = new Map(), listeners = new Map();
    return {
      dataset, hidden: false, inert: false, value: '', textContent: '',
      classList: {
        add: key => classes.add(key), remove: key => classes.delete(key), contains: key => classes.has(key),
        toggle(key, on = !classes.has(key)) { on ? classes.add(key) : classes.delete(key); }
      },
      setAttribute: (key, value) => attributes.set(key, String(value)),
      getAttribute: key => attributes.get(key) ?? null,
      removeAttribute: key => attributes.delete(key),
      addEventListener(type, listener) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(listener);
      },
      fire(type, detail = {}) {
        const event = { target: this, preventDefault() { this.defaultPrevented = true; }, ...detail };
        for (const listener of listeners.get(type) || []) listener(event);
        return event;
      },
      focus() { document.activeElement = this; this.fire('focus'); },
      blur() { if (document.activeElement === this) document.activeElement = null; },
      closest(selector) { return selector.split(',').some(part => part.trim() === tag) ? this : null; },
      scrollTo() {}
    };
  }

  const welcome = element(), screen = element(), form = element('form');
  const steps = [1, 2, 3].map(step => element('div', { step: String(step) }));
  const back = element('button'), next = element('button');
  const dots = [1, 2, 3].map(dot => {
    const li = element('li', { dot: String(dot) }), button = element('button');
    button.parentElement = li;
    li.querySelector = selector => selector === 'button' ? button : null;
    return li;
  });
  const nav = element();
  nav.querySelector = selector => ({ '.cs-back': back, '.cs-next': next })[selector] || null;
  nav.querySelectorAll = selector => selector === '[data-dot]' ? dots : selector === '[data-dot] button' ? dots.map(li => li.querySelector('button')) : [];
  welcome.querySelector = selector => selector === '.create-screen' ? screen : null;
  form.querySelectorAll = selector => selector === '.cs-step' ? steps : [];
  form.appendChild = child => { assert.equal(child, nav); };
  const nameInput = element('input'), nameNote = element(), pointsValue = element(), title = element('h1');
  nameInput.value = name;
  nameNote.hidden = true;
  const elements = { welcome, createForm: form, nameInput, nameNote, pointsValue, welcomeTitle: title };
  document.getElementById = id => elements[id] || null;
  document.createElement = () => nav;
  const UI = { toast: (...args) => toasts.push(args) };
  vm.runInNewContext(clientSource('client/ui/create-slides.js'), {
    document, HU_UI: UI,
    HU_GAME: { cleanName: value => value && value.trim().length >= 2 && value.trim().length <= 8 ? value.trim() : '' },
    matchMedia: () => ({ matches: mobile, addEventListener() {} }),
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(target) {
        if (!observers.has(target)) observers.set(target, []);
        observers.get(target).push(this.callback);
      }
    }
  }, { filename: 'create-slides.js' });
  return {
    UI, document, welcome, screen, form, steps, back, next, dots, nameInput, nameNote, pointsValue, toasts,
    notify(target) { for (const callback of observers.get(target) || []) callback(); }
  };
}

function assertStep(f, current) {
  assert.equal(f.UI.createSlides.step, current);
  assert.equal(f.screen.dataset.step, String(current));
  assert.equal(f.back.hidden, current === 1);
  assert.equal(f.next.hidden, current === 3);
  for (const [index, step] of f.steps.entries()) {
    assert.equal(step.inert, index + 1 !== current);
    assert.equal(step.getAttribute('aria-hidden'), String(index + 1 !== current));
  }
}

test('một biểu mẫu gồm đạo lộ/giới tính, đạo hiệu, rồi thiên phú', () => {
  const html = read('index.html');
  const start = html.indexOf('<form id="createForm"');
  const form = html.slice(start, html.indexOf('</form>', start));
  assert.equal((html.match(/<form id="createForm"/g) || []).length, 1);
  const starts = [...form.matchAll(/<div class="cs-step\b[^"]*" data-step="([123])"/g)];
  assert.deepEqual(starts.map(match => +match[1]), [1, 2, 3]);
  const steps = starts.map((match, index) => form.slice(match.index, starts[index + 1]?.index));
  for (const id of ['pathGrid', 'branchPicker']) assert.match(steps[0], new RegExp(`id="${id}"`));
  assert.deepEqual([...steps[0].matchAll(/data-gender="([^"]+)"/g)].map(match => match[1]), ['nam', 'nu']);
  for (const id of ['nameInput', 'nameNote', 'creationShopOpen']) assert.match(steps[1], new RegExp(`id="${id}"`));
  for (const id of ['pointsValue', 'statGrid', 'startNew']) assert.match(steps[2], new RegExp(`id="${id}"`));
});

test('slide tạo đạo thân được nạp trước boot.js và có CSS riêng', () => {
  const list = require('./helpers/load-order.js').loadOrder();
  const scripts = Array.isArray(list) ? list : list.scripts;
  assert.ok(scripts.indexOf('client/ui/create-slides.js') > -1);
  assert.ok(scripts.indexOf('client/ui/create-slides.js') < scripts.indexOf('client/ui/boot.js'));
  assert.match(read('index.html'), /css\/create-slides\.css/);
});

test('nền 1280x720 của màn tạo nhân vật giữ nguyên cả ở hướng dọc', () => {
  const css = read('css/create-slides.css');
  assert.match(css, /#welcome \.welcome-bg\{[^}]*tao_ngang\.webp/);
  assert.doesNotMatch(css, /tao_doc\.webp/);
});

test('máy tính và điện thoại cùng mở bước đạo lộ, chỉ bước hiện tại được tương tác', () => {
  for (const mobile of [false, true]) {
    const f = fixture({ mobile });
    assert.equal(f.UI.createSlides.enabled, true);
    assert.equal(f.welcome.classList.contains('cs-slides'), true);
    assertStep(f, 1);
    f.next.fire('click');
    assertStep(f, 2);
    f.back.fire('click');
    assertStep(f, 1);
  }
});

test('đạo hiệu sai cho phép tới bước nhập tên nhưng chặn sang thiên phú và focus đúng ô', () => {
  const f = fixture({ name: 'a' });
  f.next.fire('click');
  assertStep(f, 2);
  f.next.fire('click');
  assertStep(f, 2);
  assert.equal(f.document.activeElement, f.nameInput);
  assert.equal(f.toasts.length, 1);
  assert.equal(f.toasts[0][1].type, 'danger');
  f.nameInput.value = 'Vân Linh';
  f.next.fire('click');
  assertStep(f, 3);
  f.back.fire('click');
  assertStep(f, 2);
  assert.equal(f.nameInput.value, 'Vân Linh');
});

test('go có thể đưa về bước lỗi', () => {
  const f = fixture();
  f.next.fire('click');
  assertStep(f, 2);
  assert.equal(f.UI.createSlides.go(3), false);
  assertStep(f, 2);
  assert.equal(f.UI.createSlides.go(3, true), true);
  assertStep(f, 3);
  f.UI.createSlides.go(-5, true);
  assertStep(f, 1);
  f.nameInput.value = 'Vân Linh';
  f.next.fire('click');
  assertStep(f, 2);
  f.next.fire('click');
  assertStep(f, 3);
});

test('Enter chuyển bước, chặn tên sai và giữ phím cho nút hoặc bộ gõ', () => {
  const f = fixture();
  const composing = f.form.fire('keydown', { key: 'Enter', isComposing: true, target: f.nameInput });
  assert.equal(composing.defaultPrevented, undefined);
  assertStep(f, 1);
  const button = f.form.fire('keydown', { key: 'Enter', target: f.next });
  assert.equal(button.defaultPrevented, undefined);
  assertStep(f, 1);
  assert.equal(f.form.fire('keydown', { key: 'Enter', target: f.nameInput }).defaultPrevented, true);
  assertStep(f, 2);
  f.form.fire('keydown', { key: 'Enter', target: f.nameInput });
  assertStep(f, 2);
  f.nameInput.value = 'Huyền Vi';
  f.form.fire('keydown', { key: 'Enter', target: f.nameInput });
  assertStep(f, 3);
  assert.equal(f.form.fire('keydown', { key: 'Enter', target: f.nameInput }).defaultPrevented, undefined);
});

test('lỗi gửi biểu mẫu dẫn tới đúng bước và mở lại màn tạo luôn trở về đạo lộ', () => {
  const f = fixture();
  f.UI.createSlides.go(3, true);
  f.nameNote.hidden = false;
  f.notify(f.nameNote);
  assertStep(f, 2);
  f.pointsValue.focus();
  assertStep(f, 3);
  f.nameInput.focus();
  f.welcome.hidden = true;
  f.notify(f.welcome);
  assertStep(f, 3);
  f.welcome.hidden = false;
  f.notify(f.welcome);
  assertStep(f, 1);
  assert.equal(f.document.activeElement, null);
  f.notify(f.nameNote);
  assertStep(f, 1);
});

test('vuốt ngang đổi bước và vẫn kiểm tra tên; vuốt trên ô nhập hoặc kéo dọc giữ nguyên', () => {
  const f = fixture();
  function swipe(target, dx, dy = 0) {
    f.screen.fire('touchstart', { target, touches: [{ clientX: 180, clientY: 140 }] });
    f.screen.fire('touchend', { target, changedTouches: [{ clientX: 180 + dx, clientY: 140 + dy }] });
  }
  swipe(f.nameInput, -120);
  assertStep(f, 1);
  swipe(f.screen, -120, 140);
  assertStep(f, 1);
  swipe(f.screen, -120);
  assertStep(f, 2);
  swipe(f.screen, -120);
  assertStep(f, 2);
  f.nameInput.value = 'Huyền Vi';
  swipe(f.screen, -120);
  assertStep(f, 3);
  swipe(f.screen, 120);
  assertStep(f, 2);
});
