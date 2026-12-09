'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { clientSource } = require('./helpers/client-source.js');

const message = (id, more = {}) => ({ id: String(id), channel: 'world', senderId: 'other', name: 'Vân', realm: 0,
  text: 'Tin ' + id, at: 1700000000000 + id, ...more });
function fixture() {
  const timers = [];
  const env = { location: { protocol: 'https:' }, HU_SUPABASE: { accessToken: async () => 'token' },
    document: { hidden: false }, navigator: { onLine: true }, setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout() {}, Date };
  env.window = env;
  vm.runInNewContext(clientSource('client/session/chat-session.js'), env);
  const session = new env.HU_CHAT_SESSION.ChatSession();
  session.wanted = true; session.state.status = 'online'; session.state.self = { id: 'me', name: 'Ta' };
  const snapshots = [];
  session.subscribe(state => snapshots.push(JSON.parse(JSON.stringify(state))));
  return { session, snapshots, timers, env };
}

test('một poll 20 tin chỉ xuất bản trạng thái hoàn chỉnh một lần, giữ cursor và nhịp poll', async () => {
  const f = fixture(), s = f.session;
  s.state.messages = Array.from({ length: 80 }, (_, i) => message(i + 1)); s.cursor = '80';
  s.request = async (path, method, body) => {
    assert.equal(path, 'chat/poll'); assert.equal(method, 'POST');
    assert.deepEqual(JSON.parse(JSON.stringify(body)), { since: 80, channel: 'world' });
    return { messages: Array.from({ length: 20 }, (_, i) => message(i + 81)), cursor: '105', online: 12, hasMore: true };
  };
  await s.poll(s.generation);
  assert.equal(f.snapshots.length, 1);
  assert.equal(f.snapshots[0].messages.length, 100);
  assert.equal(f.snapshots[0].online, 12); assert.equal(f.snapshots[0].status, 'online');
  assert.equal(s.cursor, '105'); assert.equal(f.timers.at(-1).ms, 1800);
});

test('poll loại trùng/kênh lạ, thay pending và giữ 100 tin cuối', async () => {
  const f = fixture(), s = f.session;
  s.state.messages = Array.from({ length: 100 }, (_, i) => message(i + 1));
  s.state.messages.push(message('pending:one', { senderId: 'me', text: 'Xin chào', pending: true }));
  s.request = async () => ({ messages: [message(100), message(999, { channel: 'sect' }),
    message(101, { senderId: 'me', text: 'Xin chào' }), message(101), message(102)], cursor: '102', online: 2 });
  await s.poll(s.generation);
  assert.equal(f.snapshots.length, 1); assert.equal(s.state.messages.length, 100);
  assert.equal(s.state.messages[0].id, '3');
  assert.deepEqual(Array.from(s.state.messages.slice(-2), m => m.id), ['101', '102']);
  assert.ok(s.state.messages.every(m => !m.pending && m.channel === 'world'));
  assert.equal(f.timers.at(-1).ms, 10000);
});

test('receive trực tiếp vẫn thông báo ngay, poll rỗng vẫn cập nhật online', async () => {
  const f = fixture(), s = f.session;
  s.receive(message(1)); assert.equal(f.snapshots.length, 1);
  s.receive(message(1)); s.receive(message(2, { channel: 'sect' }));
  assert.equal(f.snapshots.length, 1);
  s.request = async () => ({ messages: [], cursor: '1', online: 7 });
  await s.poll(s.generation);
  assert.equal(f.snapshots.length, 2); assert.equal(f.snapshots.at(-1).online, 7);
});

test('đổi kênh giữa request bỏ kết quả cũ; lỗi poll vẫn báo offline và retry', async () => {
  const f = fixture(), s = f.session; let resolve;
  s.request = () => new Promise(r => { resolve = r; });
  const pending = s.poll(s.generation);
  s.stopTransport(); s.channel = 'sect';
  resolve({ messages: [message(1)], cursor: '1', online: 9 }); await pending;
  assert.equal(f.snapshots.length, 0); assert.equal(s.state.messages.length, 0); assert.equal(s.cursor, '0');
  s.request = async () => { throw Error('Mất mạng'); };
  await s.poll(s.generation);
  assert.equal(f.snapshots.length, 1); assert.equal(s.state.status, 'offline');
  assert.equal(s.state.error, 'Mất mạng'); assert.equal(f.timers.at(-1).ms, 2000);
});
