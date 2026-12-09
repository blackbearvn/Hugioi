const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

test('mọi người nói trong truyện mở đầu đều có chân dung và tệp ảnh tồn tại', () => {
  const { PORTRAITS } = require('../data/story.js');
  for (const file of Object.values(PORTRAITS))
    assert.ok(fs.existsSync(path.join(ROOT, 'media/assets/characters/npcs/ha_gioi', file + '.webp')), file);
});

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

test('bảng nhiệm vụ máy tính được nạp: script, CSS và hai tab', () => {
  const scripts = require('./helpers/load-order.js').loadOrder();
  assert.ok(scripts.includes('client/ui/quest-dock.js'));
  assert.match(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), /css\/quest-dock\.css/);
  const js = fs.readFileSync(path.join(ROOT, 'client/ui/quest-dock.js'), 'utf8');
  for (const id of ['side', 'daily']) assert.ok(js.includes("['" + id + "'"), id);
  const css = fs.readFileSync(path.join(ROOT, 'css/quest-dock.css'), 'utf8');
  assert.match(css, /repeat\(5,minmax\(0,1fr\)\)/);
});
