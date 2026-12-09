/* Tên và tọa độ lấy độc lập từ TXT chủ dự án cung cấp, không từ bảng runtime. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../engine/game.js');
const ROOT = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(ROOT, 'asset-sources/items/linh_thao/xianxia_herb_names_81.txt'), 'utf8');
const names = [...source.matchAll(/^(\d+)\. R(\d+)C(\d+) \| (.+)$/gm)]
  .map(([, slot, row, column, name]) => ({ slot: +slot, row: +row, column: +column, name }));
const sheet = 'linh_thao/chung_02.webp';

const env = { HU_GAME: H };
env.window = env;
for (const file of ['item-index', 'asset-index', 'assets'])
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/assets/' + file + '.js'), env);

test('81 linh thảo trong TXT tra được theo tên, không ghi đè mã linh thảo cũ', () => {
  assert.equal(names.length, 81);
  const old = require('../data/items.js').filter(x => x.kind === 'HERB');
  for (const herb of old) {
    assert.equal(H.item(herb.code).name, herb.name, herb.code);
    assert.equal(env.HU_ITEM_INDEX.items[herb.code], 'linh_thao/chung.webp#' + herb.sourceNumber);
  }
  for (const { name } of names) {
    const matches = H.ITEMS.filter(x => x.kind === 'HERB' && x.name === name);
    assert.equal(matches.length, 1, name);
    assert.equal(matches[0].classification.category, 'herb', name);
    assert.ok(H.selectItems({ category: 'herb' }).some(x => x.code === matches[0].code), name);
  }
});

test('ảnh giao diện và metadata trỏ đúng 81 ô 128px của atlas 9×9', () => {
  const atlas = require('../media/assets/items/atlas.json');
  assert.deepEqual(Array.from(env.HU_ITEM_INDEX.sheets[sheet] || []), [9, 9]);
  assert.deepEqual(atlas.sheets[sheet], { columns: 9, rows: 9, count: 81 });
  for (const { name, slot, row, column } of names) {
    const herb = H.ITEMS.find(x => x.kind === 'HERB' && x.name === name);
    assert.ok(herb, name);
    const tile = env.HU_ASSETS.itemTile(herb);
    assert.equal(tile.sheet, sheet, name);
    assert.equal(tile.id, slot, name);
    assert.equal(tile.column, column, name);
    assert.equal(tile.row, row, name);
    assert.ok(env.HU_ASSETS.itemImg(herb).style.includes('media/assets/items/' + sheet), name);
    assert.deepEqual(atlas.items[herb.code], {
      name, group: 'Linh thảo', image: 'items/' + sheet, slot, row, column
    }, name);
  }
});

test('vùng cắt lấy trọn cây vượt lưới và bỏ chi tiết của hàng liền trước', () => {
  // Biên của thân/cánh cây được đo từ alpha ảnh nguồn, độc lập với metadata.
  for (const [code, bounds, previousBottom] of [
    ['HERB-081', [14, 17, 136, 125], null],
    ['HERB-099', [13, 277, 130, 391], 263],
    ['HERB-117', [11, 528, 136, 646], 516],
    ['HERB-159', [775, 1016, 891, 1137], 1013]
  ]) {
    const tile = env.HU_ASSETS.itemTile(code);
    assert.equal(tile.custom, true, code);
    assert.ok(tile.x <= bounds[0] && tile.y <= bounds[1], code + ': thiếu đầu cây');
    assert.ok(tile.x + tile.width >= bounds[2] && tile.y + tile.height >= bounds[3], code + ': thiếu cánh/rễ');
    if (previousBottom != null) assert.ok(tile.y > previousBottom, code + ': lẫn cây hàng trên');
    assert.ok(env.HU_ASSETS.itemImg(code).style.includes('clip-path:inset('), code);
  }
});
