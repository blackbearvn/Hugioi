'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createDialogueTyper } = require('../client/ui/dialogue-typewriter.js');

function fixture() {
  const timers = new Map();
  let nextId = 0, reduced = false;
  const doc = { createElement: () => node() };
  function node() {
    let text = '';
    return {
      ownerDocument: doc, isConnected: true, children: [], attributes: {},
      set textContent(value) { text = value; this.children = []; },
      get textContent() { return this.children.length ? this.children.map(child => child.textContent).join('') : text; },
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { text = ''; this.children = children; },
      setAttribute(name, value) { this.attributes[name] = value; }
    };
  }
  const element = node();
  const typer = createDialogueTyper({
    isReduced: () => reduced,
    schedule: (callback, delay) => { const id = ++nextId; timers.set(id, { callback, delay }); return id; },
    unschedule: id => timers.delete(id)
  });
  const tick = () => {
    const [id, entry] = timers.entries().next().value || [];
    if (!entry) return;
    timers.delete(id); entry.callback();
  };
  return { element, typer, timers, tick, node, reduce: value => { reduced = value; },
    visible: () => element.children[0]?.children[1]?.textContent ?? element.textContent };
}

test('chữ hiện dần, lần bấm đầu hiện hết và dừng timer, không gọi hoàn tất hai lần', () => {
  const f = fixture(), text = 'Xin chào, đạo hữu!';
  let completed = 0;
  f.typer.start(f.element, text, () => completed++);
  assert.equal(f.typer.typing, true);
  assert.equal(f.visible(), 'X');
  assert.equal(f.element.children[0].children[0].textContent, text, 'lớp giữ chiều cao và nội dung cho trình đọc màn hình');
  assert.equal(f.element.children[0].children[1].attributes['aria-hidden'], 'true');
  f.tick(); assert.equal(f.visible(), 'Xi');
  assert.equal(f.typer.finish(), true);
  assert.equal(f.element.textContent, text);
  assert.equal(f.typer.typing, false);
  assert.equal(f.timers.size, 0);
  assert.equal(f.typer.finish(), false);
  assert.equal(completed, 1);
});

test('không tách dấu tiếng Việt dạng tổ hợp hoặc emoji nhiều mã Unicode', () => {
  const f = fixture(), text = 'a\u0301👩‍🚀đe\u0302\u0309';
  f.typer.start(f.element, text);
  assert.equal(f.visible(), 'a\u0301');
  f.tick(); assert.equal(f.visible(), 'a\u0301👩‍🚀');
  f.tick(); assert.equal(f.visible(), 'a\u0301👩‍🚀đ');
  f.tick(); assert.equal(f.visible(), text);
  assert.equal(f.typer.typing, false);
});

test('đổi câu hủy tác vụ cũ, callback cũ không làm hỏng câu mới', () => {
  const f = fixture(); let staleDone = 0;
  f.typer.start(f.element, 'Câu cũ chưa xong.', () => staleDone++);
  const stale = [...f.timers.values()][0].callback;
  const replacement = f.node();
  f.typer.start(replacement, 'Câu mới.');
  stale();
  assert.equal(staleDone, 0);
  assert.equal(f.element.textContent, 'Câu cũ chưa xong.');
  assert.equal(replacement.children[0].children[1].textContent, 'C');
  assert.equal(f.timers.size, 1);
  f.typer.cancel();
  assert.equal(replacement.textContent, 'Câu mới.');
  assert.equal(f.timers.size, 0);
});

test('đóng hội thoại hoặc gỡ phần tử ngừng chạy và không gọi callback hoàn tất', () => {
  const f = fixture(); let completed = 0;
  f.typer.start(f.element, 'Đang nói...', () => completed++);
  f.typer.cancel(); f.tick();
  assert.equal(f.typer.typing, false);
  assert.equal(completed, 0);
  f.typer.start(f.element, 'Câu khác.', () => completed++);
  f.element.isConnected = false; f.tick();
  assert.equal(f.typer.typing, false);
  assert.equal(f.timers.size, 0);
  assert.equal(completed, 0);
});

test('giảm chuyển động hiện đủ câu ngay, kể cả khi đổi thiết lập giữa chừng', () => {
  const f = fixture(); let completed = 0;
  f.reduce(true); f.typer.start(f.element, 'Câu đầy đủ.', () => completed++);
  assert.equal(f.element.textContent, 'Câu đầy đủ.');
  assert.equal(f.timers.size, 0);
  assert.equal(completed, 1);
  f.reduce(false); f.typer.start(f.element, 'Câu tiếp theo.', () => completed++);
  f.reduce(true); f.tick();
  assert.equal(f.element.textContent, 'Câu tiếp theo.');
  assert.equal(f.typer.typing, false);
  assert.equal(completed, 2);
});

test('kết thúc tự nhiên và câu rỗng chỉ gọi hoàn tất một lần, không giữ timer', () => {
  const f = fixture(); let completed = 0;
  f.typer.start(f.element, 'Có.', () => completed++);
  while (f.timers.size) f.tick();
  assert.equal(f.element.textContent, 'Có.');
  assert.equal(completed, 1);
  f.typer.start(f.element, '', () => completed++);
  assert.equal(f.typer.typing, false);
  assert.equal(f.timers.size, 0);
  assert.equal(completed, 2);
});
