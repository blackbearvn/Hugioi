'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const origin = import('../data/origin-story.js');
const BRANCHES = [
  ['phap', '', 'Nho tu'],
  ...Object.entries(H.branchesFor('phap')).filter(([key]) => key).map(([key, value]) => ['phap', key, value.name]),
  ...Object.entries(H.branchesFor('the')).map(([key, value]) => ['the', key, value.name])
];

test('intro dùng cảnh Phàm Nhân theo giới tính cho đủ tám nhánh trước cảnh châm ngôn', async () => {
  const { build, default: defaults } = await origin;
  const endings = { nam: new Set(), nu: new Set() };
  assert.equal(BRANCHES.length, 8);
  for (const gender of ['nam', 'nu']) for (const [path, branch] of BRANCHES) {
    const scenes = build({ name: 'Vân Hà', gender, path, branch });
    assert.equal(scenes.length, 8);
    assert.deepEqual(scenes.slice(0, 6), defaults.slice(0, 6));
    const ending = scenes.at(-2);
    assert.equal(ending.kind, 'character');
    assert.equal(scenes.at(-1).kind, 'quote');
    assert.equal(ending.parts.length, 5);
    const narrated = ending.parts.join(' ');
    assert.ok(narrated.includes(gender === 'nu' ? 'thiếu nữ' : 'thiếu niên'));
    assert.doesNotMatch(narrated, gender === 'nu' ? /thiếu niên/iu : /thiếu nữ/iu);
    for (const text of scenes.flatMap(scene => scene.parts)) {
      assert.equal(text, text.normalize('NFC'));
      assert.doesNotMatch(text, /\d|%|undefined|null|[{}]|\p{Script=Han}|�/u);
      assert.doesNotMatch(text, /\b(?:ngươi|bạn|hãy)\b/iu, 'lời dẫn kể ở ngôi thứ ba, không nói trực tiếp với người chơi');
      assert.ok(text.length < 300, 'lời dẫn đủ gọn cho cảnh intro trên điện thoại');
    }
    endings[gender].add(narrated);
  }
  for (const variants of Object.values(endings)) assert.equal(variants.size, 1, 'các nhánh cùng xuất thân phàm nhân');
});

test('hồ sơ thiếu giới tính dùng lời dẫn trung tính, nhánh không làm đổi xuất thân', async () => {
  const { build } = await origin;
  const fallback = profile => {
    const parts = build(profile).at(-2).parts;
    assert.ok(parts[1].includes('người trẻ'));
    assert.doesNotMatch(parts.join(' '), /thiếu niên|thiếu nữ/iu);
    assert.deepEqual(parts, build().at(-2).parts);
    assert.doesNotMatch(parts.join(' '), /undefined|null|\[object Object\]/);
  };
  for (const profile of [undefined, null, {}, { gender: 'khac' }, { path: 'phap', branch: 'kim_than' }, { path: '__proto__', branch: 'constructor' }])
    fallback(profile);
  for (const branch of ['', 'kiem', 'constructor', '__proto__']) fallback({ path: 'the', branch });
});

test('xuất thân intro được khôi phục theo lời dẫn cũ', async () => {
  const { build } = await origin;
  for (const gender of ['nam', 'nu']) {
    const text = build({ gender }).at(-2).parts.join(' ');
    for (const motif of ['gia đình nông hộ bình thường', 'ngày ngày theo cha mẹ làm việc', 'không có xuất thân hiển hách', 'một sự việc tình cờ xảy ra', 'Một đoạn nhân duyên mới']) assert.ok(text.includes(motif), motif);
    assert.doesNotMatch(text, /gia tộc sa sút|chủ nợ|tạp dịch ở Lạc Hà|Tiêu Ngọc/);
  }
});

test('dựng lại intro không lẫn giới tính hoặc thay đổi hồ sơ và lời dẫn dùng chung', async () => {
  const { build } = await origin;
  const profile = Object.freeze({ name: 'An Ha\u0300', gender: 'nu', path: 'phap', branch: 'cam_tu' });
  const first = build(profile);
  assert.ok(first.at(-2).parts[1].includes('thiếu nữ'));
  assert.equal(profile.name, 'An Ha\u0300');
  first[0].parts[0] = 'đã đổi';
  first.at(-2).parts[1] = 'đã đổi xuất thân';
  const second = build({ name: 'Bạch Sơn', gender: 'nam', path: 'the', branch: 'ba_the' });
  assert.notEqual(second[0].parts[0], 'đã đổi');
  assert.ok(second.at(-2).parts[1].includes('thiếu niên'));
  assert.doesNotMatch(second.at(-2).parts.join(' '), /thiếu nữ|Cầm tu|Bá Thể|đã đổi/iu);
});

test('cảnh châm ngôn giữ nguyên câu được chọn và không lẫn hồ sơ nhân vật', async () => {
  const { build } = await origin;
  const quote = build().at(-1);
  assert.equal(quote.kind, 'quote');
  assert.equal(quote.columns.length, 5);
  assert.deepEqual(quote.parts, [quote.columns.join(' ')]);
  assert.equal(quote.parts[0], 'Rượu ngon dễ tìm, tri kỷ khó gặp; núi cao sông dài, người cùng đi mới là phong cảnh đẹp nhất');
  assert.equal(quote.attribution, '');
  const changed = build({ name: 'Bạch Sơn', gender: 'nam', path: 'the', branch: 'ba_the' });
  changed.at(-1).columns[0] = 'đã đổi';
  assert.deepEqual(build({ path: 'phap', branch: 'kiem' }).at(-1), quote);
});

test('công cụ kiểm truyện vẫn đọc được tám cảnh mặc định qua CommonJS', () => {
  const scenes = require('../data/origin-story.js');
  assert.ok(Array.isArray(scenes));
  assert.equal(scenes.length, 8);
  assert.equal(scenes.reduce((count, scene) => count + scene.parts.length, 0), 42);
});
