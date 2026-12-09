'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { clientSource } = require('./helpers/client-source.js');
const SCENES = require('../data/origin-story.js');
const QUOTE = SCENES.at(-1);
const WORDS = QUOTE.parts[0].split(/\s+/);
const PRELUDE_PARTS = SCENES.slice(0, -1).reduce((n, scene) => n + scene.parts.length, 0);

function fakeClock() {
  let now = 0, id = 0;
  const jobs = new Map();
  const earliest = () => [...jobs].sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
  const clock = {
    now: () => now,
    setTimeout(fn, ms = 0) { const key = ++id; jobs.set(key, { at: now + ms, fn }); return key; },
    clearTimeout(key) { jobs.delete(key); },
    advance(ms) {
      const end = now + ms;
      let job;
      while ((job = earliest()) && job[1].at <= end) {
        now = job[1].at; jobs.delete(job[0]); job[1].fn();
      }
      now = end;
    },
    next() { const job = earliest(); assert.ok(job, 'phải có lịch chạy tiếp'); clock.advance(job[1].at - now); },
    delay: () => earliest()?.[1].at - now,
    pending: () => jobs.size
  };
  return clock;
}

function classList(initial = '') {
  const values = new Set(initial.split(/\s+/).filter(Boolean));
  return { contains: value => values.has(value), add: value => values.add(value), remove: value => values.delete(value),
    toggle(value, force) { const on = force === undefined ? !values.has(value) : force; on ? values.add(value) : values.delete(value); return on; } };
}

function fixture(reduced = false) {
  const clock = fakeClock(), nodes = new Map(), events = new Map();
  const eventTarget = handlers => ({
    addEventListener(type, fn) { handlers.set(type, fn); },
    removeEventListener(type, fn) { if (handlers.get(type) === fn) handlers.delete(type); },
    emit(type, event = {}) { handlers.get(type)?.(event); }
  });
  const element = () => {
    let html = '', words = [];
    const attrs = new Map(), handlers = new Map();
    return { ...eventTarget(handlers), id: '', dataset: {}, style: {}, inert: false, disabled: false, classList: classList(),
      get innerHTML() { return html; },
      set innerHTML(value) {
        html = value;
        words = [...value.matchAll(/<span class="(w(?: [^"]*)?)">([^<]*)<\/span>/g)]
          .map(([, classes, text]) => ({ classList: classList(classes), textContent: text }));
      },
      setAttribute(key, value) { attrs.set(key, value); },
      getAttribute: key => attrs.get(key),
      getAnimations: () => [], animate: () => ({ cancel() {}, pause() {}, play() {} }),
      querySelectorAll(selector) { return selector === '.intro-image' ? images : selector === '.w' ? words : []; },
      focus() { document.activeElement = this; }, remove() { nodes.delete(this.id); }
    };
  };
  const images = [element(), element()];
  const node = id => { if (!nodes.has(id)) nodes.set(id, Object.assign(element(), { id })); return nodes.get(id); };
  const document = { ...eventTarget(events), hidden: false, createElement: element, body: Object.assign(element(), {
    append(el) { nodes.set(el.id, el); }
  }) };
  const ui = { kit: { $: node }, isReduced: () => reduced, action() {} };
  const env = { HU_UI: ui, HU_ASSETS: { INTRO: SCENES.map((_, i) => '/scene-' + i + '.webp') }, document,
    performance: { now: clock.now }, setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout,
    Image: class { set src(value) { this.value = value; } } };
  env.window = env;
  vm.runInNewContext(clientSource('client/ui/onboarding.js'), env);
  return { ui, node, clock, document, events,
    quote() { for (let i = 0; i < PRELUDE_PARTS * 2; i++) node('introNext').emit('click'); },
    visible: () => node('introCaption').querySelectorAll('.w').filter(w => w.classList.contains('on')).map(w => w.textContent),
    async close() { const result = ui.intro.close(); clock.advance(500); await result; }
  };
}

test('mỗi đoạn cần hai lần bấm: hiện đủ lời, chờ đọc rồi mới chuyển, kể cả qua cảnh mới', async () => {
  const f = fixture();
  const done = f.ui.intro.play();
  for (const [index, scene] of SCENES.entries()) for (const [part, text] of scene.parts.entries()) {
    const el = f.node('storyIntro');
    const position = { scene: String(index + 1), part: String(part + 1) };
    assert.equal(el.dataset.scene, position.scene);
    assert.equal(el.dataset.part, position.part);
    assert.deepEqual(f.visible(), [], 'đoạn mới bắt đầu hiệu ứng chữ');
    assert.equal(f.node('introHint').textContent, '');
    f.clock.next();
    f.node('introNext').emit('click');
    assert.deepEqual(f.visible(), text.split(/\s+/));
    assert.equal(el.dataset.scene, position.scene, 'lần bấm đầu không được đổi cảnh');
    assert.equal(el.dataset.part, position.part, 'lần bấm đầu không được đổi đoạn');
    assert.equal(f.node('introHint').textContent, 'Bấm màn hình để tiếp tục...');
    f.clock.advance(600000);
    assert.equal(el.dataset.scene, position.scene);
    assert.equal(el.dataset.part, position.part);
    assert.equal(f.clock.pending(), 0, 'không còn lịch tự chuyển sau khi hiện đủ chữ');
    f.node('introNext').emit('click');
  }
  await done;
  assert.equal(f.node('introNext').disabled, true);
  await f.close();
});

test('chữ tự hiện xong hoặc giảm chuyển động vẫn chờ đủ hai lần bấm', async () => {
  for (const reduced of [false, true]) {
    const f = fixture(reduced);
    const done = f.ui.intro.play();
    f.clock.advance(600000);
    assert.deepEqual(f.visible(), SCENES[0].parts[0].split(/\s+/));
    assert.equal(f.node('storyIntro').dataset.part, '1');
    assert.equal(f.clock.pending(), 0);
    f.node('introNext').emit('click');
    f.clock.advance(600000);
    assert.equal(f.node('storyIntro').dataset.part, '1');
    f.document.hidden = true; f.document.emit('visibilitychange');
    f.document.hidden = false; f.document.emit('visibilitychange');
    assert.equal(f.clock.pending(), 0, 'quay lại tab không được tự chạy tiếp');
    f.node('introNext').emit('click');
    assert.equal(f.node('storyIntro').dataset.part, '2');
    f.node('storyIntro').emit('keydown', { key: 'Escape', preventDefault() {}, stopPropagation() {} });
    await done; await f.close();
  }
});

test('Enter và Space cùng hiện đủ lời trước khi chuyển, giữ phím không bỏ qua đoạn', async () => {
  const f = fixture();
  const done = f.ui.intro.play();
  const el = f.node('storyIntro');
  const press = (key, repeat = false) => el.emit('keydown', { key, repeat, target: el, preventDefault() {} });
  for (const [part, key] of [[1, 'Enter'], [2, ' ']]) {
    press(key);
    assert.equal(el.dataset.part, String(part));
    assert.deepEqual(f.visible(), SCENES[0].parts[part - 1].split(/\s+/));
    press(key, true);
    assert.equal(el.dataset.part, String(part));
    press(key);
    assert.equal(el.dataset.part, String(part + 1));
    assert.deepEqual(f.visible(), []);
  }
  el.emit('keydown', { key: 'Escape', preventDefault() {}, stopPropagation() {} });
  await done; await f.close();
});

test('châm ngôn chỉ xuất hiện sau phần nhân vật, hiện theo thứ tự cột và chờ người chơi', async () => {
  const f = fixture();
  const done = f.ui.intro.play({ name: 'Vân Hà', gender: 'nu', path: 'phap', branch: '' });
  const narrationInterval = f.clock.delay();
  assert.equal(f.node('storyIntro').dataset.presentation, 'narration');
  f.quote();
  assert.equal(f.node('storyIntro').dataset.presentation, 'quote');
  assert.ok(f.clock.delay() > narrationInterval, 'câu kết có nhịp hiện chữ chậm hơn lời dẫn');
  assert.equal(f.node('introCaption').innerHTML.match(/class="intro-quote-column"/g).length, QUOTE.columns.length);
  assert.equal(f.node('introNarration').textContent, QUOTE.parts[0]);
  assert.doesNotMatch(f.node('introCaption').innerHTML, /intro-quote-source/);
  assert.deepEqual(f.visible(), []);
  for (let count = 1; count <= WORDS.length; count++) {
    f.clock.next();
    assert.deepEqual(f.visible(), WORDS.slice(0, count));
  }
  assert.equal(f.node('storyIntro').classList.contains('quote-complete'), true);
  f.clock.advance(600000);
  assert.equal(f.node('storyIntro').dataset.presentation, 'quote');
  f.node('introNext').emit('click');
  assert.equal(f.node('storyIntro').dataset.presentation, 'quote');
  f.node('introNext').emit('click');
  await done;
  assert.equal(f.node('introNext').disabled, true);
  assert.equal(f.node('storyIntro').dataset.presentation, 'narration');
  assert.doesNotMatch(f.node('introCaption').innerHTML, /intro-quote-columns/);
  await f.close();
  assert.equal(f.clock.pending(), 0);
  assert.equal(f.events.has('visibilitychange'), false);
});

test('ẩn thẻ sẽ tạm dừng, lần chạm đầu hiện đủ châm ngôn, lần sau mới tiếp tục', async () => {
  const f = fixture();
  const done = f.ui.intro.play({ name: 'Bạch Sơn', gender: 'nam', path: 'the', branch: 'ba_the' });
  f.quote(); f.clock.next();
  f.document.hidden = true; f.document.emit('visibilitychange');
  f.clock.advance(10000);
  assert.deepEqual(f.visible(), WORDS.slice(0, 1));
  f.document.hidden = false; f.document.emit('visibilitychange'); f.clock.next();
  assert.deepEqual(f.visible(), WORDS.slice(0, 2));
  f.node('introNext').emit('click');
  assert.deepEqual(f.visible(), WORDS);
  assert.equal(f.ui.intro.active, true);
  assert.equal(f.node('storyIntro').dataset.presentation, 'quote');
  f.node('introNext').emit('click');
  await done; await f.close();
  assert.equal(f.clock.pending(), 0);
});

test('giảm chuyển động hiển thị trọn câu và Escape vẫn kết thúc được cảnh cuối', async () => {
  const f = fixture(true);
  const done = f.ui.intro.play();
  f.quote();
  assert.deepEqual(f.visible(), WORDS);
  assert.equal(f.node('storyIntro').classList.contains('quote-complete'), true);
  f.node('storyIntro').emit('keydown', { key: 'Escape', preventDefault() {}, stopPropagation() {} });
  await done; await f.close();
  assert.equal(f.ui.intro.active, false);
  assert.equal(f.clock.pending(), 0);
});

test('Bỏ qua kết thúc ngay ở lời dẫn đang chạy, lúc đọc và câu kết, dọn lịch khi đóng', async () => {
  for (const stage of ['typing', 'reading', 'quote', 'reduced']) {
    const f = fixture(stage === 'reduced');
    let completed = 0;
    const done = f.ui.intro.play().then(() => completed++);
    if (stage === 'reading') f.node('introNext').emit('click');
    if (stage === 'quote') f.quote();
    assert.match(f.node('storyIntro').innerHTML, /id="introSkip"[^>]*>Bỏ qua\.\.\.<\/button>/);
    f.node('introSkip').emit('click');
    f.node('introSkip').emit('click');
    await done;
    assert.equal(completed, 1);
    assert.equal(f.node('introNext').disabled, true);
    assert.equal(f.node('introSkip').disabled, true);
    assert.equal(f.clock.pending(), 0);
    await f.close();
    assert.equal(f.events.has('visibilitychange'), false);
    assert.equal(f.ui.intro.active, false);
    assert.equal(f.node('welcome').inert, false);
  }
});

test('Tab và Shift+Tab tới được cả nút Bỏ qua lẫn nút chuyển đoạn trong intro', async () => {
  const f = fixture();
  const done = f.ui.intro.play();
  const intro = f.node('storyIntro'), skip = f.node('introSkip'), next = f.node('introNext');
  const tab = (target, shiftKey = false) => intro.emit('keydown', { key: 'Tab', target, shiftKey, preventDefault() {} });
  tab(intro); assert.equal(f.document.activeElement, skip);
  tab(skip); assert.equal(f.document.activeElement, next);
  tab(next); assert.equal(f.document.activeElement, skip);
  tab(skip, true); assert.equal(f.document.activeElement, next);
  skip.emit('click'); await done;
  tab(next); assert.equal(f.document.activeElement, intro);
  await f.close();
});
