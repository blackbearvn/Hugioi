/* Tông môn: gia nhập, rời tông. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');
const H = require('../engine/game.js');

test('gia nhập tông môn rồi rời tông', async () => {
  const t = await setup(); await t.create();
  await t.cmd('measureRoots');
  const id = 'huyetsat'; // Nhận mọi linh căn; bài này chỉ kiểm tra vòng gia nhập/rời tông.
  await t.cmd('joinSect', { id });
  assert.equal((await t.state()).sect.joined, true);
  assert.equal((await t.state()).sect.id, id);
  await t.cmd('leaveSect');
  assert.equal((await t.state()).sect.joined, false);
});

test('mỗi tông có tiêu chuẩn riêng: Thanh Vân từ chối Ngụy linh căn, Huyết Sát nhận', async () => {
  const t = await setup(); await t.create();
  await t.patch(st => { st.rootMeasured = true; st.roots = [65, 20, 20, 20, 20]; st.rootType = 'Ngụy'; st.rootSub = ''; });
  await assert.rejects(t.cmd('joinSect', { id: 'thanhvan' }), /không nhận linh căn/);
  const joined = await t.cmd('joinSect', { id: 'huyetsat' });
  assert.equal(joined.state.sect.discipleClass, 'ngoai_mon');
});

test('tông môn không tồn tại bị từ chối', async () => {
  const t = await setup(); await t.create();
  await assert.rejects(t.cmd('joinSect', { id: 'khong-co' }), /không hợp lệ/);
});

