/* Schema 5 loại: những loại đã đạt phải giữ nguyên; loại còn thiếu thì chỉ được thiếu đúng chỗ đã biết. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ITEMS } = require('../data/catalog.js');

const load = () => import('../tools/item-schemas.mjs');

test('đan dược, phù lục, linh thảo đạt schema', async () => {
  const { validateKind } = await load();
  for (const key of ['DAN_DUOC', 'PHU_LUC', 'LINH_THAO']) {
    const { total, errors } = validateKind(key, ITEMS);
    assert.ok(total > 0, key + ' không có mục nào');
    assert.deepEqual(errors, [], key + ' có lỗi schema');
  }
});

test('công pháp ngoại tu: mọi chiêu có đúng trường giá trị theo công dụng', async () => {
  const { validateKind } = await load();
  const { errors } = validateKind('CONG_PHAP', ITEMS);
  const real = errors.filter(e => !/description quá ngắn/.test(e.message));
  assert.deepEqual(real, []);
});

test('bí tịch: chỉ được thiếu bảng design, không có lỗi khác', async () => {
  const { validateKind } = await load();
  for (const key of ['CONG_PHAP_NOI', 'BI_TICH_NOI', 'BI_TICH_NGHE']) {
    const { errors } = validateKind(key, ITEMS);
    const other = errors.filter(e => !/thiếu bảng design/.test(e.message));
    assert.deepEqual(other, [], key);
  }
});
