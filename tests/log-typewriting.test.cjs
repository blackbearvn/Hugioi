'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const { setup } = require('./helpers/play.js');

function fixture({ reduced = false } = {}) {
  const timers = new Map(), listeners = new Map();
  let timerId = 0;
  class Element {
    constructor() {
      this.children = []; this.content = ''; this.scrollTop = 0; this.clientHeight = 100;
      this.classList = { add() {}, remove() {}, toggle() {} };
    }
    append(...nodes) { for (const node of nodes) { node.parent = this; this.children.push(node); } }
    remove() { this.parent.children = this.parent.children.filter(node => node !== this); }
    get childElementCount() { return this.children.length; }
    get firstElementChild() { return this.children[0]; }
    get scrollHeight() { return this.children.length * 24; }
    get textContent() { return this.content + this.children.map(node => node.textContent).join(''); }
    set textContent(text) { this.content = text; this.children = []; }
    set innerHTML(text) { assert.equal(text, ''); this.content = ''; this.children = []; }
    setAttribute() {}
    addEventListener() {}
  }
  const feed = new Element();
  const document = { body: new Element(), hidden: false,
    createElement: () => new Element(),
    addEventListener: (type, callback) => listeners.set(type, callback) };
  const env = { HU_GAME: H, HU_COMMANDS: C, HU_ASSETS: {}, document,
    setTimeout: callback => { timers.set(++timerId, callback); return timerId; },
    clearTimeout: id => timers.delete(id),
    localStorage: { getItem: () => null, setItem() {} } };
  const context = vm.createContext(env);
  const load = file => vm.runInContext(require('./helpers/client-source.js').clientSource(file), context, { filename: file });
  load('client/session/remote-session.js');
  const session = new env.HU_REMOTE_SESSION.RemoteSession({ clock: () => 1800000000000 });
  session.accountId = 'account-a'; session.playerId = 'player-a'; session.serverContentVersion = 'test';
  session.game.s.created = true; session.game.s.createdAt = 1800000000000;
  session.game.s.logs = ['Dòng lịch sử cũ.'];
  const UI = env.HU_UI = { session, store: {}, release: { chat: true },
    kit: { $: id => id === 'logFeed' ? feed : null },
    s: () => session.game.s, isReduced: () => reduced };
  load('client/ui/log-panel.js');
  UI.logPanel.buildLog();
  return { UI, session, document, feed, timers,
    texts: () => feed.children.map(entry => entry.children.at(-1).textContent),
    apply(logs = [], patch = () => {}) {
      const state = structuredClone(session.game.s);
      state.logs = [...logs].reverse().concat(state.logs); patch(state);
      session.apply({ protocolVersion: C.VERSION, schemaVersion: H.VERSION, contentVersion: 'test',
        revision: session.revision + 1, state, logs });
      UI.logPanel.syncLogOwner();
    },
    advance(steps = 1) {
      while (steps-- && timers.size) {
        const [id, callback] = timers.entries().next().value;
        timers.delete(id); callback();
      }
    },
    visible(value) { document.hidden = !value; listeners.get('visibilitychange')?.(); }
  };
}

const message = 'Đạo hữu nhận được linh thạch sau một chuyến lịch luyện bình an trở về sơn môn.';

test('log từ snapshot máy chủ hiện dần và giữ nguyên các dòng lịch sử', () => {
  const f = fixture(), history = f.feed.children[0];
  f.apply([message]);
  assert.equal(f.feed.children[0], history, 'đồng bộ cùng nhân vật không dựng lại nhật ký');
  const first = f.texts().at(-1);
  assert.ok(first.length > 0 && first.length < message.length, 'tin mới bắt đầu bằng một phần văn bản');
  assert.ok(message.startsWith(first));
  f.advance();
  assert.ok(f.texts().at(-1).length > first.length, 'chữ tiếp tục xuất hiện theo thời gian');
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', message]);
  assert.equal(f.timers.size, 0, 'không chạy timer khi đã gõ xong');
});

test('snapshot tiếp theo không cắt ngang lời đang gõ hoặc xóa thông báo của giao diện', () => {
  const f = fixture();
  f.UI.logPanel.queueLog(message, { source: 'toast' });
  f.advance(2);
  const entry = f.feed.children.at(-1), partial = f.texts().at(-1);
  f.apply();
  assert.equal(f.feed.children.at(-1), entry);
  assert.equal(f.texts().at(-1), partial);
  f.advance(200);
  assert.equal(f.texts().at(-1), message);
});

const completion = 'Luyện thành 3 Huyết Châu Đan · Hạ phẩm.';

test('log chỉ có trong lịch sử snapshot vẫn được gõ dần mà không dựng lại các dòng cũ', () => {
  const f = fixture(), history = f.feed.children[0];
  f.apply([], state => state.logs.unshift(completion));
  assert.ok(f.feed.children[0] === history);
  const partial = f.texts().at(-1);
  assert.ok(completion.startsWith(partial) && partial.length < completion.length);
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', completion]);
});

test('bổ sung log thiếu từ snapshot không lặp lại các dòng đã nhận qua sự kiện log', () => {
  const f = fixture();
  f.apply([message], state => state.logs.unshift(completion));
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', message, completion]);
});

test('log cũ được bù từ snapshot phải đứng trước sự kiện mới nhận cùng phản hồi', () => {
  const f = fixture();
  f.apply([message], state => state.logs.splice(1, 0, completion));
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', completion, message]);
});

test('gộp lịch sử giữ đủ lần xuất hiện khi dòng cũ và dòng mới trùng nội dung', () => {
  const f = fixture();
  f.apply([completion, message], state => state.logs.splice(2, 0, message));
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', message, completion, message]);
});

test('log chỉ có trong sự kiện vẫn giữ thứ tự giữa các dòng đã lưu trong lịch sử', () => {
  const f = fixture(), bonus = 'Đột phá đại cảnh giới · nhận +10 Thiên Tinh.';
  f.apply([message, bonus, completion], state => { state.logs = state.logs.filter(text => text !== bonus); });
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', message, bonus, completion]);
});

test('lịch sử bị giới hạn không đẩy các sự kiện cũ xuống dưới sự kiện mới', () => {
  const f = fixture(), events = ['Tin một.', 'Tin hai.', 'Tin ba.', 'Tin bốn.', 'Tin năm.', 'Tin sáu.'];
  f.apply(events, state => { state.logs = state.logs.slice(0, 3); });
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', ...events]);
});

test('log chỉ có trong snapshot xếp sau thông báo giao diện đang gõ', () => {
  const f = fixture();
  f.UI.logPanel.queueLog(message, { source: 'toast' });
  const entry = f.feed.children.at(-1);
  f.apply([], state => state.logs.unshift(completion));
  assert.ok(f.feed.children[1] === entry);
  assert.ok(f.texts()[1].length < message.length);
  f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', message, completion]);
});

test('hai lần cùng nội dung ở hai snapshot vẫn là hai sự kiện riêng', () => {
  const f = fixture();
  f.apply([message]); f.advance(200);
  f.apply([], state => state.logs.unshift(message)); f.advance(200);
  assert.deepEqual(f.texts(), ['Dòng lịch sử cũ.', message, message]);
});

test('hoàn tất luyện đan khi pause được gõ sau resume dù hai phản hồi không có log sự kiện', async t => {
  const p = await setup(); t.after(() => p.repo.close());
  await p.create('Vân Tự');
  await p.patch(state => { state.craftQueue = [{ code: 'PILL-001', end: p.clock.now + 1000, success: .95, quality: 0 }]; });
  const initial = await p.service.state(p.owner, p.id), f = fixture();
  f.session.accountId = p.owner; f.session.playerId = p.id;
  f.session.game = new H.Game(initial.state); f.session.revision = initial.revision;
  f.UI.logPanel.buildLog();
  const history = [...f.feed.children];
  p.clock.now += 2000;
  const paused = await p.service.pause(p.owner, p.id), result = paused.state.logs[0];
  assert.deepEqual(paused.logs, []);
  assert.notEqual(result, initial.state.logs[0]);
  f.visible(false); f.session.apply(paused); f.visible(true); f.UI.logPanel.syncLogOwner();
  const resumed = await p.service.sync(p.owner, p.id, { lastRevision: paused.revision });
  assert.deepEqual(resumed.logs, []);
  f.session.apply(resumed); f.UI.logPanel.syncLogOwner(); f.advance(500);
  assert.equal(f.texts().filter(text => text === result).length, 1);
  assert.ok(history.every((row, index) => f.feed.children[index] === row));
  assert.equal(f.timers.size, 0);
});

for (const change of ['accountId', 'playerId', 'createdAt']) {
  test('đổi ' + change + ' thay lịch sử và hủy nhịp gõ của đạo thân cũ', () => {
    const f = fixture();
    f.UI.logPanel.queueLog(message, { source: 'toast' });
    assert.ok(f.timers.size > 0);
    if (change !== 'createdAt') f.session[change] += '-new';
    f.apply([], state => { state.logs = ['Lịch sử của đạo thân mới.']; if (change === 'createdAt') state.createdAt++; });
    assert.deepEqual(f.texts(), ['Lịch sử của đạo thân mới.']);
    assert.equal(f.timers.size, 0, 'hẹn giờ cũ không được tồn tại qua lần đổi nhân vật');
    f.apply([message]);
    f.advance(200);
    assert.equal(f.texts().at(-1), message, 'tin cùng nội dung ở đạo thân mới không bị lọc nhầm là trùng');
  });
}

test('giảm chuyển động hiển thị toàn bộ tin mới ngay mà không cần timer', () => {
  const f = fixture({ reduced: true });
  f.apply([message]);
  assert.equal(f.texts().at(-1), message);
  assert.equal(f.timers.size, 0);
});

test('tab ẩn tạm dừng gõ chữ và tiếp tục khi quay lại', () => {
  const f = fixture();
  f.apply([message]);
  f.visible(false); f.advance();
  const partial = f.texts().at(-1);
  assert.ok(partial.length < message.length);
  assert.equal(f.timers.size, 0);
  f.visible(true); f.advance(200);
  assert.equal(f.texts().at(-1), message);
});
