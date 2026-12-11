/* Điểm danh hằng ngày và hộp thư ở cấp tài khoản. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');

test('điểm danh được một lần mỗi ngày', async () => {
  const t = await setup(); await t.create();
  const first = await t.daily.checkIn(t.owner, { requestId: 'checkin-0001' });
  assert.equal(first.checkin.checkedToday, true);
  assert.equal(first.checkin.streak, 1);
  const again = await t.daily.checkIn(t.owner, { requestId: 'checkin-0002' }).catch(() => null);
  assert.ok(!again || again.checkin.streak === 1, 'điểm danh lần hai không tăng chuỗi');
});

test('hộp thư có thư chào mừng', async () => {
  const t = await setup(); await t.create();
  const mail = await t.daily.mail(t.owner);
  assert.ok(mail.mail.items.length > 0);
  assert.ok(mail.mail.items[0].title);
});
