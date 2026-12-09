'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');

test('font dùng lúc vào game dưới 150 KB, giữ bản đầy đủ để tải ký tự Hán còn thiếu', () => {
  const dir = path.join(ROOT, 'media/fonts');
  assert.ok(fs.statSync(path.join(dir, 'zcool-xiaowei-regular.woff2')).size < 150000);
  assert.ok(fs.existsSync(path.join(dir, 'zcool-xiaowei-full.woff2')));
});

test('icon thật tải lười, atlas chi tiết mặc định không đổi, túi khởi đầu dưới 300 KB', () => {
  const env = {}; env.window = env; vm.createContext(env);
  for (const file of ['asset-index', 'item-index', 'assets'])
    vm.runInContext(require('./helpers/client-source.js').clientSource('client/assets/' + file + '.js'), env);
  let checked = 0;
  for (const code of Object.keys(env.HU_ITEM_INDEX.items)) {
    const full = env.HU_ASSETS.itemImg(code), thumb = env.HU_ASSETS.itemImg(code, true);
    if (!full.style) continue;
    assert.equal(thumb.style, '', 'ảnh thật ở src để native loading=lazy có tác dụng');
    assert.ok(thumb.src.includes('/items/icons/'), code);
    assert.ok(fs.existsSync(path.join(ROOT, thumb.src)), code);
    assert.ok(full.style.includes('/items/' + env.HU_ASSETS.itemTile(code).sheet), code);
    checked++;
  }
  assert.ok(checked > 100);
  const H = require('../engine/game.js');
  const state = H.createCharacter({ name: 'Vân Lam', gender: 'nam', age: 18, race: 'pham',
    points: 8, talent: { ngoTinh: 8 }, path: 'phap' }, 1800000000000, () => 0);
  const files = new Set(Object.keys(state.bag).map(key => env.HU_ASSETS.itemImg(H.item(key), true).src));
  const bytes = [...files].reduce((n, src) => n + fs.statSync(path.join(ROOT, src)).size, 0);
  assert.ok(bytes < 300000, String(bytes));
});

test('popup dùng một ô ảnh thật; crop riêng giữ độ phân giải gốc cho rect không đều', () => {
  const env = {}; env.window = env; vm.createContext(env);
  for (const file of ['asset-index', 'item-index', 'assets'])
    vm.runInContext(require('./helpers/client-source.js').clientSource('client/assets/' + file + '.js'), env);
  assert.equal(typeof env.HU_ASSETS.itemDetailImg, 'function');
  for (const [code, ref] of Object.entries(env.HU_ITEM_INDEX.items)) {
    const detail = env.HU_ASSETS.itemDetailImg(code);
    assert.equal(detail.style, '', code);
    assert.ok(fs.existsSync(path.join(ROOT, detail.src)), code);
    if (!ref.includes('#')) continue;
    const tile = env.HU_ASSETS.itemTile(code);
    assert.ok(detail.src.includes(tile.custom ? '/items/details/' : '/items/icons/'), code);
    assert.ok(fs.statSync(path.join(ROOT, detail.src)).size < 160000, code);
  }
  assert.equal(env.HU_ASSETS.itemDetailImg('khong_ton_tai').src, env.HU_ASSETS.itemImg('khong_ton_tai').src);
});

test('bản đồ runtime đạt ngân sách theo độ phân giải; giữ nguyên bản vẽ gốc', () => {
  for (const world of ['ha_gioi', 'linh_gioi', 'tien_gioi']) {
    const master = path.join(ROOT, 'media/assets/maps', world + '.webp');
    const runtime = path.join(ROOT, 'media/assets/maps/runtime', world + '.webp');
    assert.ok(fs.existsSync(master), world);
    assert.ok(fs.statSync(runtime).size < (world === 'linh_gioi' ? 1800000 : 900000), world);
    assert.ok(fs.statSync(runtime).size < fs.statSync(master).size, world);
  }
});
