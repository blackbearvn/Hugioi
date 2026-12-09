/* Bốn atlas 5x5: 100 tên, 98 vật phẩm mới (2 đan trùng tên dùng lại mã cũ), đúng ô ảnh. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../engine/game.js');
const ROOT = path.join(__dirname, '..');

const CP = [
  'Luyện Thể Quyết', 'Hổ Hình Quyền', 'Kim Cang Công', 'Thiết Bố Sam', 'Quy Tức Pháp',
  'Dịch Cân Kinh', 'Đạp Vân Bộ', 'Thổ Nạp Thuật', 'Súc Cốt Công', 'Tẩy Tủy Kinh',
  'Quy Nguyên Công', 'Thái Cực Bộ', 'Lăng Không Bộ', 'Phá Nhạc Quyền', 'Kim Thân Quyết',
  'Thần Hành Quyết', 'Long Tượng Quyết', 'Vô Ảnh Bộ', 'Hỗn Nguyên Quyết', 'Cửu Chuyển Công',
  'Thiên Nhiên Công', 'Long Ngâm Quyết', 'Thiên Cương Quyết', 'Huyền Thiên Quyết', 'Tạo Hóa Quyết'
];
const PB = [
  'Bạch Bố Hộ Thể Đai', 'Hắc Thiết Giới', 'Thanh Đồng Hồ Lô', 'Thiết Lân Hộ Uyển', 'Âm Dương Ngọc Bội',
  'Trấn Thân Phù Bài', 'Bích Ngọc Tụ Khí Hồ Lô', 'Lam Tinh Giới Chỉ', 'Huyền Văn Công Pháp Thư', 'Trấn Sơn Đồng Linh',
  'Bích Hải Linh Châu', 'Thanh Vân Chiến Bào', 'Phá Sơn Trọng Kiếm', 'Tử Tinh Hộ Mạch Châu', 'Kim Văn Hộ Tâm Bài',
  'Hỗn Nguyên Cổ Đỉnh', 'Đạp Vân Chiến Ngoa', 'Long Hoàng Kim Trâm', 'Sơn Hà Cẩm Quyển', 'Cửu Diệu Minh Châu',
  'Song Sinh Bích Ngọc Hồ', 'Huyền Hoàng Kim Quan', 'Cửu Long Tụ Linh Lô', 'Long Hồn Trọng Kiếm', 'Tạo Hóa Thần Luân'
];
const BTLD = [
  'Đan Đạo Cơ Sở', 'Nhập Môn Luyện Đan', 'Đan Đạo Trúc Cơ', 'Linh Thảo Biện Giải', 'Đan Đạo Tiểu Thành',
  'Linh Dược Trung Thành', 'Đại Thành Đan Kinh', 'Đan Đạo Viên Mãn', 'Hóa Đan Chân Giải', 'Thiên Kiếp Đan Luận',
  'Huyền Diệu Đan Kinh', 'Tạo Hóa Đan Quyển', 'Đại Đạo Đan Kinh', 'Vô Thượng Đan Điển', 'Chí Tôn Đan Thư',
  'Sơ Cấp Đan Phương', 'Trung Cấp Đan Phương', 'Cao Cấp Đan Phương', 'Đỉnh Cấp Đan Phương', 'Vô Song Đan Phương',
  'Luyện Đan Bí Thuật', 'Luyện Đan Bảo Điển', 'Luyện Đan Chân Kinh', 'Luyện Đan Đại Điển', 'Chí Tôn Luyện Đan Quyết'
];
const DD = [
  'Hoàng Thổ Đan', 'Ngọc Tủy Đan', 'Thanh Diệp Đan', 'Bạch Vân Đan', 'Xích Nham Đan',
  'Kim Văn Đan', 'Thanh Mộc Đan', 'Băng Phách Đan', 'Tử Ngọc Đan', 'Bích Hải Đan',
  'Hàn Nguyệt Đan', 'Bạch Ngọc Linh Đan', 'Xích Viêm Đan', 'Huyền Tinh Đan', 'Kim Tủy Đan',
  'Thanh Liên Đan', 'Băng Liên Đan', 'Tử Kim Đan', 'Thái Dương Đan', 'Long Tủy Đan',
  'Cửu U Đan', 'Thanh Long Đan', 'Đại Nhật Kim Đan', 'Tử Vi Tinh Đan', 'Tạo Hóa Kim Đan'
];
const SHEET = { CP: 'cong_phap/the_tu.webp', PB: 'phap_bao/the_tu.webp', BTLD: 'bi_tich/luyen_dan.webp', DD: 'dan_duoc/chung_03.webp' };
const code = (prefix, i) => prefix + String(i + 1).padStart(3, '0');
const all = [['CP', CP], ['PB', PB], ['BTLD', BTLD], ['DD', DD]];

function uiFixture() {
  const env = { HU_GAME: H, document: { getElementById: () => null, querySelectorAll: () => [], baseURI: 'http://local/' } };
  env.window = env;
  for (const file of ['client/assets/item-index.js', 'client/assets/asset-index.js', 'client/assets/assets.js'])
    vm.runInNewContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
  return { assets: env.HU_ASSETS, index: env.HU_ITEM_INDEX };
}

test('100 tên atlas có đủ, đúng thứ tự, không trùng trong từng nhóm', () => {
  for (const [key, names] of all) assert.equal(names.length, 25, key);
  assert.equal(new Set([...CP, ...PB, ...BTLD, ...DD]).size, 100);
  for (const [i, name] of CP.entries()) assert.equal(H.item(code('BT-BODY-', i)).name, name);
  for (const [i, name] of PB.entries()) assert.equal(H.item(code('EQ-BODY-', i)).name, name);
  for (const [i, name] of BTLD.entries()) assert.equal(H.item(code('BT-ALCH-', i)).name, name);
  for (const name of DD) assert.equal(H.ITEMS.filter(x => x.kind === 'PILL' && x.name === name).length, 1, name);
});

test('98 vật phẩm mới dùng đúng ô 5x5, index và atlas cùng tên', () => {
  const { index, assets: A } = uiFixture();
  const atlas = require('../media/assets/items/atlas.json');
  for (const [key, names] of all) {
    assert.equal(index.sheets[SHEET[key]].join(','), '5,5', key);
    assert.deepEqual(atlas.sheets[SHEET[key]], { columns: 5, rows: 5, count: 25 }, key);
    for (const [i, name] of names.entries()) {
      const x = H.ITEMS.find(y => y.name === name && (key === 'DD' ? y.kind === 'PILL' : true));
      assert.ok(x, key + ' ' + name);
      const cell = i + 1, ref = SHEET[key] + '#' + cell;
      assert.equal(index.items[x.code], ref, x.code);
      const meta = atlas.items[x.code];
      assert.equal(meta.name, name, x.code);
      assert.equal(meta.image, 'items/' + SHEET[key], x.code);
      assert.equal(meta.slot, cell, x.code);
      assert.equal(meta.row, Math.floor(i / 5) + 1, x.code);
      assert.equal(meta.column, i % 5 + 1, x.code);
      const tile = A.itemTile(x);
      assert.equal(tile.sheet, SHEET[key], x.code);
      assert.equal(tile.id, cell, x.code);
      assert.ok(A.itemImg(x).style.includes('media/assets/items/' + SHEET[key]), x.code);
    }
  }
});

test('Thể tu chỉ dùng công pháp/pháp bảo Thể tu; bí tịch đan mở nghề, đan có công thức riêng', () => {
  const bodyBooks = H.ITEMS.filter(x => /^BT-BODY-/.test(x.code));
  const bodyGear = H.ITEMS.filter(x => /^EQ-BODY-/.test(x.code));
  assert.equal(bodyBooks.length, 25); assert.equal(bodyGear.length, 25);
  for (const x of bodyBooks) {
    assert.equal(x.bodyOnly, true, x.code);
    assert.equal(H.MANUALS.school(x), 'noi', x.code);
    assert.equal(x.design['hiệu ứng thể tu'].rate > 0, true, x.code);
  }
  for (const x of bodyGear) {
    assert.equal(x.bodyOnly, true, x.code);
    assert.ok(H.DESIGN.forge[x.code]?.herb, x.code);
    assert.ok(H.DESIGN.effects[x.code], x.code);
  }
  for (const x of H.ITEMS.filter(y => /^BT-ALCH-/.test(y.code))) assert.equal(H.MANUALS.trade(x), 'dan', x.code);
  const seen = new Set();
  for (const x of H.ITEMS.filter(y => /^PILL-0(6[1-9]|7\d|8[0-3])$/.test(y.code))) {
    assert.ok(!seen.has(x.recipe), x.code); seen.add(x.recipe);
  }
});

test('bốn ảnh atlas là WebP thật và có kích thước 640x640', () => {
  for (const sheet of Object.values(SHEET)) {
    const data = fs.readFileSync(path.join(ROOT, 'media/assets/items/' + sheet));
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', sheet);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', sheet);
    let width = 0, height = 0;
    if (data.toString('ascii', 12, 16) === 'VP8X') { width = data.readUIntLE(24, 3) + 1; height = data.readUIntLE(27, 3) + 1; }
    else if (data.toString('ascii', 12, 16) === 'VP8 ') { width = data.readUInt16LE(26) & 0x3fff; height = data.readUInt16LE(28) & 0x3fff; }
    else if (data.toString('ascii', 12, 16) === 'VP8L') { const b = data.readUInt32LE(21); width = (b & 0x3fff) + 1; height = ((b >> 14) & 0x3fff) + 1; }
    assert.equal(width, 640, sheet + ' width'); assert.equal(height, 640, sheet + ' height');
  }
});
