'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');

function fixture() {
  const state = H.create(Date.now()); state.created = true; state.realm = 3;
  const actions = new Map(), calls = [];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const data = { contacts: [{ id: 'tutor-owner', playerId: 'tutor-character', name: '<Đan sư>', gender: 'nu', realm: 3,
    stage: 1, affinity: 0, tutor: true, giftAt: 0, giftCost: 100, bindCost: 1000 }], rebindAt: 0,
    tutoring: { fee: 100, batches: 3, chance: .08, duration: 3600000, offer: null, boost: null, readyAt: 0 } };
  const UI = { s: () => state, g: () => new H.Game(state), action: (id, fn) => actions.set(id, fn),
    session: { playerId: 'learner-character', multiplayer: { partner: data }, socialErrors: {}, socialLoadedAt: {}, socialPending: {},
      socialAct: async (...args) => { calls.push(args); return { action: args[1] }; }, loadSocial: async () => data },
    kit: { esc, num: String, pct: x => x * 100 + '%', money: String, moneyHTML: String,
      row: (k, v) => '<p>' + k + ':' + v + '</p>', card: (t, b) => '<article><h3>' + t + '</h3>' + b + '</article>',
      btn: (label, act, attrs = '', disabled = false) => '<button data-act="' + act + '" ' + attrs + (disabled ? ' disabled' : '') + '>' + label + '</button>',
      empty: String, live: String }, windows: { has: () => false }, tabState: {}, toast() {}, KEEP: Symbol(),
    modal: (title, body, confirm) => { UI.dialog = { title, body, confirm }; } };
  const env = { HU_UI: UI, HU_GAME: H, HU_ASSETS: { heroPortrait: () => '/hero.webp' }, setInterval() {} }; env.window = env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/ui/social-panels.js'), env);
  return { UI, state, data, actions, calls };
}

test('hỗ trợ luyện đan hiển thị Đan tu thật, phí và số mẻ, không cần là đạo lữ', () => {
  const f = fixture(), html = f.UI.multiplayer.render('partner');
  assert.match(html, /Nhờ luyện đan/);
  assert.match(html, /tutoringRequest/);
  assert.match(html, /100/); assert.match(html, /3 mẻ/);
  assert.match(html, /8 điểm phần trăm/);
  assert.match(html, /&lt;Đan sư&gt;/);
  assert.doesNotMatch(html, /<Đan sư>/);
});

test('xác nhận lời nhờ giữ nguyên hai đạo thân đã xem và nói rõ chỉ trừ phí khi được nhận', async () => {
  const f = fixture();
  await f.actions.get('tutoringRequest')(null, { id: 'tutor-owner' });
  assert.equal(f.calls.length, 0);
  assert.match(f.UI.dialog.body, /100/);
  assert.match(f.UI.dialog.body, /chấp nhận/);
  f.data.contacts[0] = { ...f.data.contacts[0], playerId: 'new-tutor' };
  await f.UI.dialog.confirm();
  assert.equal(f.calls[0][1], 'requestTutoring');
  assert.equal(f.calls[0][2].targetPlayerId, 'tutor-character');
  assert.equal(f.calls[0][2].playerId, 'learner-character');
});

test('Đan tu thấy lời nhờ với thao tác nhận hoặc từ chối, người học thấy số mẻ còn lại', () => {
  const f = fixture(); f.state.path = 'phap'; f.state.branch = 'dan';
  f.data.contacts[0].incomingTutoring = true;
  let html = f.UI.multiplayer.render('partner');
  assert.match(html, /tutoringAccept/); assert.match(html, /tutoringDecline/);
  f.state.alchemySupport = { offer: null, boost: { remaining: 2, tutorName: 'Lục Thanh Trúc' }, readyAt: 0 };
  html = f.UI.multiplayer.render('partner');
  assert.match(html, /2 mẻ/); assert.match(html, /Lục Thanh Trúc/);
});

test('người gửi luôn có nút hủy bằng ID gốc khi contact mất hoặc thay nhân vật', async () => {
  const f = fixture();
  f.state.alchemySupport = { offer: { tutorId: 'tutor-owner', tutorPlayerId: 'original-tutor',
    learnerPlayerId: 'learner-character', at: Date.now() }, boost: null, readyAt: 0 };
  f.data.contacts = [];
  const html = f.UI.multiplayer.render('partner');
  assert.match(html, /tutoringCancel/);
  assert.match(html, /original-tutor/);
  f.data.contacts = [{ id: 'tutor-owner', playerId: 'replacement-tutor', tutor: false }];
  await f.actions.get('tutoringCancel')(null, {});
  assert.equal(f.calls[0][1], 'cancelTutoring');
  assert.equal(f.calls[0][2].id, 'tutor-owner');
  assert.equal(f.calls[0][2].targetPlayerId, 'original-tutor');
  assert.equal(f.calls[0][2].playerId, 'learner-character');
});
