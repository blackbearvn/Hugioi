/* Tàng Bảo Các: mỗi loại tối đa 7 món ngẫu nhiên theo đạo hữu và theo giờ, phẩm càng cao càng hiếm. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');

const game = (createdAt = 1700000000000, realm = 2) => {
  const g = new H.Game(H.create(createdAt));
  g.s.createdAt = createdAt; g.s.realm = realm; g.s.zone = 0;
  return g;
};
const HOUR = H.SHOP_ROTATION_MS, T0 = 1700000000000;

test('mỗi loại công dụng chỉ bày tối đa 7 món, không trùng mã', () => {
  const g = game(), stock = g.shopStock(T0), perCategory = {};
  assert.ok(stock.length > 0);
  for (const key of stock) {
    const cat = H.itemClassification(H.item(key)).category;
    (perCategory[cat] ||= []).push(H.item(key).code);
  }
  for (const [cat, codes] of Object.entries(perCategory)) {
    assert.ok(codes.length <= H.SHOP_PER_CATEGORY, cat);
    assert.equal(new Set(codes).size, codes.length, 'không trùng mã trong ' + cat);
  }
});

test('kệ hàng ổn định trong một giờ, đổi khi sang giờ mới và khác nhau giữa hai đạo hữu', () => {
  const a = game(T0), b = game(T0 + 777);
  const bucketStart = Math.floor(T0 / HOUR) * HOUR;
  assert.deepEqual(a.shopStock(bucketStart), a.shopStock(bucketStart + HOUR - 1));
  assert.notDeepEqual(a.shopStock(bucketStart), a.shopStock(bucketStart + HOUR));
  assert.notDeepEqual(a.shopStock(bucketStart), b.shopStock(bucketStart));
});

test('phẩm chất càng cao càng hiếm trong kệ hàng', () => {
  const counts = [0, 0, 0, 0, 0];
  for (let i = 0; i < 60; i++) {
    const g = game(T0 + i * 31);
    for (const key of g.shopStock(T0)) {
      const x = H.item(key);
      if (['PILL', 'EQ', 'BT', 'TAL'].includes(x.kind)) counts[x.sub]++;
    }
  }
  for (let q = 1; q < counts.length; q++) assert.ok(counts[q] <= counts[q - 1], 'phẩm ' + q + ' không nhiều hơn phẩm ' + (q - 1) + ': ' + counts);
  assert.ok(counts[0] > counts[4] * 3, counts.join(','));
});

test('chỉ mua được món đang có trên kệ (có ân hạn 60 giây sau khi kệ đổi)', () => {
  const g = game(T0); g.s.stone = 1e9;
  const now = Math.floor(T0 / HOUR) * HOUR + 5000, stock = g.shopStock(now);
  const out = H.ITEMS.find(x => x.kind === 'HERB' && x.tier <= 3 && !stock.includes(x.code));
  assert.ok(out);
  assert.throws(() => g.buy({ code: out.code }, now), /không còn trong Tàng Bảo Các/);
  const before = g.s.stone;
  g.buy({ code: stock[0] }, now);
  assert.ok(g.s.stone < before);
  const next = now + HOUR - 5000 + 1000;
  const old = g.shopStock(now)[0];
  if (!g.shopStock(next).includes(old)) g.buy({ code: old }, next); // trong 60 giây ân hạn
});
