/* Mở tab Đạo hữu không gọi API khi nhân vật chưa đạt cảnh giới mở tính năng. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');
const source = require('./helpers/client-source.js').clientSource('client/ui/screens/more.js');

function fixture(stage) {
  const calls = [], registrations = new Map();
  const state = { created: true, realm: 0, stage, social: { friends: {}, pvp: { lastAt: 0 } } };
  const session = {
    accountId: 'account-fixture',
    request(path, method, body) {
      calls.push({ path, method, body });
      return Promise.resolve(body.action === 'suggest'
        ? { suggestions: [], nextAt: Date.now() + 30000 }
        : { friends: [], incoming: [], outgoing: [], blocked: [], limits: { friends: 50 } });
    }
  };
  const UI = {
    KEEP: Symbol('keep'), session,
    s: () => state,
    g: () => ({ featureOpen: () => false }),
    register: screen => registrations.set(screen.id, screen),
    action() {},
    release: { allowed: () => true, tabs: items => items, notice: () => '' },
    kit: {
      esc: String, num: String, money: String, moneyHTML: String, pct: String,
      row: () => '', btn: () => '', card: () => '', empty: () => '', tabs: () => '', live: () => ''
    },
    stage: {}, tabState: {}, windows: { has: () => false }, toast() {}
  };
  const context = vm.createContext({
    HU_GAME: H, HU_UI: UI, HU_ASSETS: { BG: { ranking: '' } },
    document: { addEventListener() {} },
    setInterval() { return 1; }, clearInterval() {}
  });
  context.window = context;
  vm.runInContext(source, context, { filename: 'client/ui/screens/more.js' });
  return { calls, screen: registrations.get('more') };
}

test('tab Đạo hữu đang khóa không tải danh sách hay gợi ý từ server', async () => {
  const f = fixture(2);
  f.screen.mount('online');
  await new Promise(setImmediate);
  assert.deepEqual(f.calls, []);
});

test('tab Đạo hữu chỉ tải danh sách và gợi ý sau khi đạt Luyện Khí viên mãn', async () => {
  const f = fixture(H.F.STAGES[0]);
  f.screen.mount('online');
  await new Promise(setImmediate);
  assert.deepEqual(f.calls.map(call => call.body.action).sort(), ['list', 'suggest']);
});
