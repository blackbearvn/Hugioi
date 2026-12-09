'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');

test('catalog phân chia đủ vật phẩm bằng nhóm công dụng độc lập rank và quality', () => {
  assert.ok(Array.isArray(H.ITEM_GROUPS));
  assert.ok(Array.isArray(H.ITEM_CATEGORIES));
  assert.equal(H.ITEMS.length, 791);
  const systemItems = [...H.ITEM_SYSTEM2.EQUIPMENT, ...H.ITEM_SYSTEM2.PILLS, ...H.ITEM_SYSTEM2.BRANCH_MANUALS, ...H.ITEM_SYSTEM2.NOI_MANUALS, ...H.ITEM_SYSTEM2.PROFESSION_BOOKS];
  assert.equal(systemItems.length, 83);
  assert.equal(new Set(H.ITEMS.map(x => x.code)).size, H.ITEMS.length);
  for (const x of systemItems) assert.ok(H.ITEMS.some(item => item.code === x.code && item.system2), x.code);
  const groups = new Set(H.ITEM_GROUPS.map(x => x.id));
  const categories = new Map(H.ITEM_CATEGORIES.map(x => [x.id, x]));
  for (const x of H.ITEMS) {
    const c = H.itemClassification(x);
    assert.ok(groups.has(c.group), x.code);
    assert.equal(categories.get(c.category)?.group, c.group, x.code);
    assert.deepEqual(c, H.item(x.code).classification, x.code);
    assert.ok(c.sources.length > 0, x.code);
    assert.equal(new Set(c.sources).size, c.sources.length, x.code);
    assert.ok(c.paths.every(p => ['kiem', 'the', 'phap', 'dan', 'ma'].includes(p)), x.code);
    assert.ok(c.professions.every(p => ['dan', 'khi', 'phu', 'dien'].includes(p)), x.code);
  }
});

test('vật liệu hạt, quặng, giấy, tín vật và yêu đan không bị nhập một loại', () => {
  for (const [code, category] of Object.entries({
    'MAT-001': 'seed', 'MAT-002': 'ore', 'MAT-003': 'paper', 'MAT-004': 'beast',
    'MAT-007': 'token', 'MAT-014': 'wood', 'MAT-018': 'formation', 'MAT-035': 'ink'
  })) assert.equal(H.item(code).classification.category, category, code);
  assert.equal(H.item('SEED-HERB-001').classification.category, 'seed');
  assert.equal(H.item('INK-HG').classification.category, 'ink');
});

test('phân loại sách khớp hệ ngoại tu, nội tu và nghề đang vận hành', () => {
  for (const x of H.ITEMS.filter(x => x.kind === 'BT')) {
    const c = H.itemClassification(x), school = H.MANUALS.school(x);
    assert.equal(c.group, 'manual');
    assert.equal(c.category, { ngoai: 'combat-manual', noi: 'cultivation-manual', nghe: 'profession-manual' }[school], x.code);
    if (school === 'nghe') assert.ok(c.professions.includes(H.MANUALS.trade(x)), x.code);
    if (x.bodyOnly) assert.deepEqual(c.paths, ['the'], x.code);
  }
});

test('khóa phẩm chất cũ giữ công dụng và chỉ thay thuộc tính phẩm chất', () => {
  for (const x of H.ITEMS) {
    const upgraded = H.item(H.keyFor(x.code, 4));
    assert.equal(upgraded.code, x.code);
    assert.equal(upgraded.rank, x.rank);
    assert.equal(upgraded.tier, x.tier);
    assert.equal(upgraded.quality, 5);
    assert.deepEqual(upgraded.classification, x.classification);
  }
});

test('lọc vật phẩm dùng cùng danh mục, nhận đồ dùng chung và không đổi catalog', () => {
  assert.equal(typeof H.selectItems, 'function');
  const before = H.ITEMS.map(x => x.code);
  const supplies = H.selectItems({ group: 'consumable', category: 'recovery', path: 'kiem' });
  assert.ok(supplies.some(x => x.code === 'PILL-001'));
  assert.ok(supplies.every(x => x.kind === 'PILL' && ['HOI_PHUC', 'HOI_HP', 'HOI_MP'].includes(x.effect)));
  const ore = H.selectItems({ category: 'ore', profession: 'khi' });
  assert.ok(ore.some(x => x.code === 'MAT-002'));
  assert.ok(!ore.some(x => ['MAT-001', 'MAT-003', 'MAT-007'].includes(x.code)));
  const body = H.selectItems({ group: 'equipment', path: 'the' });
  assert.ok(body.some(x => x.bodyOnly));
  assert.ok(!H.selectItems({ path: 'phap' }).some(x => x.bodyOnly));
  assert.deepEqual(H.selectItems({ category: 'khong-co' }), []);
  assert.deepEqual(H.selectItems({ path: 'khong-co' }), []);
  assert.deepEqual(H.ITEMS.map(x => x.code), before);
});

test('nguồn nhận vật phẩm khớp shop, chế tạo, linh điền và kỳ ngộ thật', () => {
  const sources = code => H.item(code).classification.sources;
  assert.ok(sources('PILL-001').includes('Luyện đan'));
  assert.ok(sources('EQ-001').includes('Luyện khí'));
  assert.ok(sources('HERB-001').includes('Linh điền'));
  assert.ok(sources('MAT-002').includes('Kỳ ngộ · Linh tài'));
  assert.ok(sources('SEED-HERB-001').includes('Tàng Bảo Các'));
  assert.deepEqual(sources('QITEM-HD-01'), ['Kỳ ngộ tại Đạo Tổ']);
  assert.equal(H.itemClassification(null), null);
  assert.equal(H.itemClassification({ code: 'khong-co' }), null);
});

test('lọc Pháp tu gồm gợi ý của nhánh Kiếm và Đan, không gồm đồ riêng Thể', () => {
  const parent = new Set(H.selectItems({ path: 'phap' }).map(x => x.code));
  for (const branch of ['kiem', 'dan']) {
    for (const x of H.selectItems({ path: branch })) assert.ok(parent.has(x.code), branch + ': ' + x.code);
  }
  assert.ok(H.selectItems({ category: 'weapon', path: 'kiem' }).length > 0);
  assert.ok(!H.selectItems({ path: 'phap' }).some(x => x.bodyOnly));
});
