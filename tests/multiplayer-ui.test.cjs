'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');

function fixture(data = {}) {
  const state = H.create(Date.now()); state.created = true; state.realm = 3;
  state.sect.joined = true; state.sect.id = 'huyetsat';
  const actions = new Map(), calls = [];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const UI = { s: () => state, g: () => new H.Game(state), action: (id, fn) => actions.set(id, fn),
    session: { multiplayer: data, socialErrors: {}, socialLoadedAt: {}, socialPending: {},
      socialAct: async (...args) => { calls.push(args); return { action: args[1] }; },
      loadSocial: async domain => { calls.push(['load', domain]); return data[domain]; } },
    kit: { esc, num: String, pct: x => String(x * 100) + '%', money: String, moneyHTML: String,
      row: (k,v) => '<p>' + k + ':' + v + '</p>', card: (t,b) => '<article><h3>' + t + '</h3>' + b + '</article>',
      btn: (label,act,attrs='',disabled=false) => '<button data-act="' + act + '" ' + attrs + (disabled ? ' disabled' : '') + '>' + label + '</button>',
      empty: String, live: String },
    windows: { has: () => false }, tabState: {}, toast() {}, KEEP: Symbol('keep'),
    modal: (title, body, confirm) => { UI.dialog = { title, body, confirm }; } };
  const env = { HU_UI: UI, HU_GAME: H, HU_COMMANDS: C, HU_ASSETS: { heroPortrait: () => '/hero.webp' },
    document: { hidden: false }, setInterval() {} };
  env.window = env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/ui/social-panels.js'), env);
  return { UI, state, actions, calls };
}

test('đạo lữ render đúng lời mời từ người thật và thoát HTML trong đạo hiệu', () => {
  const f = fixture({ partner: { contacts: [{ id: 'owner-b', playerId: 'player-b', name: '<img src=x onerror=alert(1)>',
    gender: 'nu', realm: 3, stage: 1, affinity: 80, incoming: true, bindCost: 2340, giftCost: 390 }], rebindAt: 0 } });
  const html = f.UI.multiplayer.render('partner');
  assert.match(html, /socialAccept/);
  assert.match(html, /socialDecline/);
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /<img src=x|trieu-nguyet|Triệu Nguyệt/);
});

test('không tạo đối thủ NPC khi sàn vắng người và luôn có thao tác tải lại khi lỗi', () => {
  const f = fixture({ arena: { opponents: [], history: [], pvp: { rating: 1000, wins: 0, losses: 0 }, readyAt: 0 } });
  let html = f.UI.multiplayer.render('arena');
  assert.match(html, /Chưa có.*cùng cảnh giới/);
  assert.doesNotMatch(html, /arenaDuel|Hành Chu|Liễu Yên/);
  f.UI.session.socialErrors.arena = 'Mất kết nối';
  html = f.UI.multiplayer.render('arena');
  assert.match(html, /role="alert"/);
  assert.match(html, /socialRefresh/);
});

test('khiêu chiến phải xác nhận rủi ro trước khi gửi lệnh máy chủ', async () => {
  const f = fixture({ arena: { opponents: [{ id: 'owner-b', playerId: 'player-b', name: 'Nguyệt', realm: 3, stage: 1, power: 1234 }], history: [], pvp: {}, readyAt: 0 } });
  await f.actions.get('arenaDuel')(null, { id: 'owner-b' });
  assert.deepEqual(f.calls, []);
  assert.match(f.UI.dialog.body, /tọa hóa/);
  assert.match(f.UI.dialog.body, /Nguyệt/);
});

test('Đồng môn hiện tổng cộng đồng và chỉ danh sách máy chủ trả về', () => {
  const f = fixture({ sect: { sectId: 'huyetsat', memberCount: 2, totalContribution: 250,
    me: { name: 'Vân Lam', contribution: 100 }, members: [{ id: 'b', name: 'Nguyệt', realm: 3, stage: 1, power: 100, contribution: 150, you: false }] } });
  const html = f.UI.multiplayer.render('sect');
  assert.match(html, /250/);
  assert.match(html, /Nguyệt/);
  assert.match(html, /socialRefresh/);
});

test('mount dữ liệu đã cache không render lại và không tạo vòng lặp tải API', async () => {
  const f = fixture({ partner: { contacts: [] } });
  f.UI.session.ready = true;
  let renders = 0;
  f.UI.windows = { has: () => true, render: () => { renders++; } };
  f.UI.tabState.more = 'partner';
  await f.UI.multiplayer.mount('partner');
  await f.UI.multiplayer.mount('partner');
  assert.equal(renders, 0);
});

test('xác nhận trận đấu giữ đúng đạo thân đã xem dù danh sách tự cập nhật', async () => {
  const f=fixture({arena:{opponents:[{id:'b',playerId:'old-character',name:'Nguyệt',realm:3,power:123}],history:[],pvp:{},readyAt:0}});
  f.UI.session.playerId='my-character';
  f.UI.session.socialAct=async(...args)=>{f.calls.push(args);return null;};
  await f.actions.get('arenaDuel')(null,{id:'b'});
  f.UI.session.multiplayer.arena.opponents=[{id:'b',playerId:'new-character',name:'New',realm:3,power:999}];
  await f.UI.dialog.confirm();
  assert.equal(f.calls[0][2].targetPlayerId,'old-character');
  assert.equal(f.calls[0][2].playerId,'my-character');
});
