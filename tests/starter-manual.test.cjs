/* Đạo lộ: nhân vật mới chọn đạo lộ, nhận đúng công pháp khởi đầu đã vận; đạo lộ lạ hoặc chưa mở bị từ chối. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');
const H = require('../engine/game.js');

const openPaths = Object.entries(H.PATHS).filter(([, p]) => p.open);

for (const [key, path] of openPaths) {
  test(`đạo lộ ${path.name}: có công pháp khởi đầu đã vận, có ít nhất một chiêu tấn công`, async () => {
    const t = await setup(); await t.create('Vân Lam', { path: key });
    const s = await t.state();
    assert.equal(s.path, key);
    for (const code of path.starter) {
      assert.equal(H.MANUALS.school(H.item(code)), 'ngoai');
      assert.ok(code in s.learned, code + ' đã lĩnh ngộ');
      assert.ok(s.activeManuals.includes(code), code + ' đã đặt vào ô');
      assert.ok(!(s.bag[code] > 0), code + ' đã dùng hết bí tịch');
    }
    assert.ok(path.starter.some(c => H.MANUALS.skillOf(H.item(c)).kind === 'attack'), 'có chiêu tấn công');
  });
}

test('không chọn đạo lộ thì mặc định Pháp tu', async () => {
  const t = await setup(); await t.create();
  assert.equal((await t.state()).path, H.DEFAULT_PATH);
});

test('đạo lộ lạ hoặc chưa mở bị từ chối', async () => {
  const closed = Object.keys(H.PATHS).find(k => !H.PATHS[k].open && k !== 'kiem');
  for (const bad of ['khong-co', closed, '__proto__']) {
    const t = await setup();
    await assert.rejects(() => t.create('Vân Lam', { path: bad }), /Đạo lộ|INVALID_PROFILE/, String(bad));
  }
});

test('nhân vật cũ chưa có đạo lộ vẫn tải được, path rỗng', () => {
  const s = H.create(Date.now());
  assert.equal(s.path, '');
});
