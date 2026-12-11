const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

test('mỗi sách Tàng Kinh Các có bìa trong lưới 5×5 của luyen_dan.webp', () => {
  const adventures = require('../data/adventures.js');
  const books = adventures.SECT_BOOKS || adventures.data?.SECT_BOOKS;
  assert.equal(books.length, 12);
  for (const book of books) {
    assert.ok(Array.isArray(book.cover) && book.cover.every(n => Number.isInteger(n) && n >= 0 && n < 5), book.id);
  }
  assert.equal(new Set(books.map(b => b.cover.join(','))).size, books.length, 'bìa không được trùng nhau');
  assert.ok(fs.existsSync(path.join(ROOT, 'media/assets/items/bi_tich/luyen_dan.webp')));
});

