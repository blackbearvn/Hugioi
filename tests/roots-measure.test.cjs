/* Linh căn: không gieo khi tạo, đo một lần tại Vấn Linh Đài rồi cố định. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');
const H = require('../engine/game.js');

test('nhân vật mới chưa có linh căn và chưa thể gia nhập tông môn', async () => {
  const t = await setup();
  const made = await t.create('Vô Căn');
  assert.equal(made.state.rootMeasured, false);
  assert.deepEqual(made.state.roots, []);
  assert.equal(made.state.rootType, '');
  await assert.rejects(t.cmd('joinSect', { id: 'thanhvan' }), /đo linh căn/i);
});

test('đo linh căn lần đầu trả kết quả hợp lệ và đo lại không đổi', async () => {
  const t = await setup();
  await t.create('Vô Căn');
  const first = await t.cmd('measureRoots');
  assert.equal(first.state.rootMeasured, true);
  assert.equal(first.state.roots.length, 5);
  assert.ok(first.state.rootType);
  assert.ok(first.state.rootType !== 'Hỗn Độn');
  const again = await t.cmd('measureRoots');
  assert.deepEqual(again.state.roots, first.state.roots);
  assert.equal(again.state.rootType, first.state.rootType);
  assert.equal(again.state.rootSub, first.state.rootSub);
});

test('Vô linh căn là kết quả riêng, không bị nhận nhầm là Thiên linh căn', () => {
  const r = H.rollRoots(() => 0);
  assert.equal(r.rootType, 'Vô');
  assert.equal(H.rootLabel('Vô', ''), 'Vô linh căn');
  assert.equal(H.F.LINH_CAN_RATE['Vô'], .35);
  assert.ok(H.F.cultivation_rate(0, 0, [], 'Vô') > 0);
});

test('đo xong mới được chọn tông môn; tán tu vẫn đi tiếp được', async () => {
  const t = await setup();
  await t.create('Tán Tu');
  await t.cmd('measureRoots');
  // Huyết Sát nhận mọi linh căn, kể cả kết quả Vô/Ngụy được gieo ngẫu nhiên.
  const joined = await t.cmd('joinSect', { id: 'huyetsat' });
  assert.equal(joined.state.sect.joined, true);
  assert.ok(joined.state.sect.discipleClass);
});
