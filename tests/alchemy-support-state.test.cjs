'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const { setup } = require('./helpers/play.js');
const tutorId = '00000000-0000-4000-8000-000000000001';
const tutorPlayerId = '00000000-0000-4000-8000-000000000002';
const learnerPlayerId = '00000000-0000-4000-8000-000000000003';
test('hỗ trợ luyện đan giữ lời mời và số mẻ qua chuẩn hóa, không tác động timer online', async () => {
  const t = await setup(); await t.create(); const s = await t.state(), now = t.clock.now;
  s.alchemySupport = { offer: { tutorId, tutorPlayerId, learnerPlayerId, at: now - 1000 },
    boost: { remaining: 2, tutorPlayerId, tutorName: 'Bạch Vân' }, readyAt: now + 3600000 };
  const saved = H.normalize(s, now);
  assert.deepEqual(saved.alchemySupport, s.alchemySupport);
  new H.Game(saved).advance(now + 7200000, true);
  assert.equal(saved.alchemySupport.boost.remaining, 2);
  assert.equal(saved.alchemySupport.readyAt, now + 3600000);
});
test('hỗ trợ mặc định rỗng và loại ID sai, số mẻ vô hạn khi phục hồi', async () => {
  const t = await setup(); await t.create(); const s = await t.state(), now = t.clock.now;
  assert.deepEqual(H.normalize(s, now).alchemySupport, { offer: null, boost: null, readyAt: 0 });
  s.alchemySupport = { offer: { tutorId: 'fake', tutorPlayerId, learnerPlayerId, at: now },
    boost: { remaining: Infinity, tutorPlayerId, tutorName: '<script>' }, readyAt: Infinity };
  const x = H.normalize(s, now).alchemySupport;
  assert.equal(x.offer, null); assert.equal(x.boost, null); assert.equal(x.readyAt, 0);
});
