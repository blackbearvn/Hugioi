'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const { clientSource } = require('./helpers/client-source.js');

function fixture() {
  let locked = false, calls = 0, tokenReads = 0;
  const events = new EventTarget();
  const context = vm.createContext({
    HU_GAME: H, HU_COMMANDS: C, AbortSignal, AbortController, setTimeout, clearTimeout,
    location: { protocol: 'https:' },
    HU_SECURITY: {
      get locked() { return locked; },
      assertPlayable() {
        if (locked) throw Object.assign(Error('Phiên chơi tạm khóa.'), { code: 'SECURITY_LOCKED', permanent: true });
      }
    },
    HU_SUPABASE: { accessToken: async () => { tokenReads++; return 'test-token'; } },
    fetch: async () => { calls++; return { ok: true, json: async () => ({ accepted: true }) }; },
    addEventListener: events.addEventListener.bind(events)
  });
  for (const file of ['client/session/remote-session.js', 'client/session/chat-session.js', 'client/persistence/remote-store.js'])
    vm.runInContext(clientSource(file), context, { filename: file });
  const session = new context.HU_REMOTE_SESSION.RemoteSession();
  return {
    context, session, chat: new context.HU_CHAT_SESSION.ChatSession(),
    lock() { locked = true; events.dispatchEvent(new Event('hu:security-locked')); },
    get calls() { return calls; }, get tokenReads() { return tokenReads; }
  };
}

test('a locked game rejects direct API operations before reading credentials', async () => {
  const f = fixture(); f.lock();
  await assert.rejects(f.session.request('/creation/preview', 'POST', {}), { code: 'SECURITY_LOCKED' });
  await assert.rejects(f.chat.request('chat/send', 'POST', { text: 'test' }), { code: 'SECURITY_LOCKED' });
  assert.equal(f.tokenReads, 0);
  assert.equal(f.calls, 0);
});

test('locking during token refresh prevents both gameplay and chat requests from leaving', async () => {
  for (const kind of ['session', 'chat']) {
    const f = fixture(); let resolveToken;
    f.context.HU_SUPABASE.accessToken = () => new Promise(resolve => { resolveToken = resolve; });
    const request = f[kind].request(kind === 'chat' ? 'chat/send' : '/players/test/commands', 'POST', {});
    f.lock(); resolveToken('refreshed-token');
    await assert.rejects(request, { code: 'SECURITY_LOCKED' });
    assert.equal(f.calls, 0);
  }
});

test('locking rejects queued work while preserving the result of an already sent request', async () => {
  const f = fixture(); let finish, sent = 0;
  const response = () => ({ ok: true, json: async () => ({ accepted: true }) });
  f.session.fetch = async () => {
    if (++sent > 1) return response();
    return new Promise(resolve => { finish = () => resolve(response()); });
  };
  const first = f.session.run(() => f.session.request('/first', 'POST', {}));
  const queued = f.session.run(() => f.session.request('/second', 'POST', {}));
  await new Promise(resolve => setImmediate(resolve));
  f.lock(); finish();
  assert.equal((await first).accepted, true);
  await assert.rejects(queued, { code: 'SECURITY_LOCKED' });
  assert.equal(sent, 1);
});

test('locking stops resume/chat polling without disconnecting or deleting the player', async () => {
  const f = fixture();
  f.session.accountId = 'account'; f.session.playerId = 'player';
  f.session.predictable = true; f.session.scheduleResume(15000);
  f.chat.wanted = true; f.chat.schedule(f.chat.generation, 15000);
  f.lock();
  try {
    assert.equal(f.session.paused, true);
    assert.equal(f.session.predictable, false);
    assert.equal(f.session.resumeTimer, null);
    assert.equal(f.session.accountId, 'account');
    assert.equal(f.session.playerId, 'player');
    assert.equal(f.chat.wanted, false);
    assert.equal(f.chat.timer, null);
    await assert.rejects(f.session.synchronize(true), { code: 'SECURITY_LOCKED' });
    assert.equal(f.calls, 0);
  } finally {
    clearTimeout(f.session.resumeTimer); clearTimeout(f.chat.timer);
  }
});

test('a sync response received after locking updates the snapshot without resuming play', async () => {
  const f = fixture(); let finish;
  const state = H.create(Date.now()); state.created = true;
  f.session.accountId = 'account'; f.session.playerId = 'player';
  f.session.fetch = () => new Promise(resolve => {
    finish = () => resolve({ ok: true, json: async () => ({
      protocolVersion: C.VERSION, schemaVersion: H.VERSION, contentVersion: '',
      revision: 1, state, serverTime: state.lastUpdate, nextSyncInMs: 20000
    }) });
  });
  const sync = f.session.synchronize(true);
  await new Promise(resolve => setImmediate(resolve));
  f.lock(); finish(); await sync;
  assert.equal(f.session.revision, 1);
  assert.equal(f.session.game.s.created, true);
  assert.equal(f.session.paused, true);
  assert.equal(f.session.predictable, false);
});

test('the UI store stops commands and catch-up when the security lock is active', async () => {
  const f = fixture(); let commands = 0, syncs = 0;
  f.session.dispatch = async () => { commands++; };
  f.session.synchronize = async () => { syncs++; };
  const store = f.context.HU_REMOTE_STORE.createStore(f.session, () => {});
  store.ready = true;
  await store.dispatch('test', {});
  f.lock();
  await assert.rejects(store.dispatch('test', {}), { code: 'SECURITY_LOCKED' });
  assert.equal(store.locked, true);
  assert.equal(store.catchUp(), null);
  assert.equal(store.syncOnce(), null);
  assert.equal(commands, 1); assert.equal(syncs, 0);
});
