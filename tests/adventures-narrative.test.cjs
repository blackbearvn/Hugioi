'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const A = require('../data/adventures.js');
const NOW = 1_800_000_000_000;

test('lời dẫn bí cảnh và cơ duyên chung không gán giới tính, kiếm hay kết cục truyện cho đạo thân', () => {
  for (const entry of [...A.DUNGEONS, ...A.ENCOUNTERS]) {
    assert.ok(entry.desc && entry.desc.length <= 220, entry.id);
    assert.equal(entry.desc, entry.desc.normalize('NFC'), entry.id);
    assert.doesNotMatch(entry.desc, /Tiêu Ngọc|chàng|công tử|thiếu hiệp|sư huynh|thanh kiếm của ngươi|ngươi[^.!?]*(?:rút|tuốt) kiếm|bước vào tầng giới vực|đã bước sang[^.!?]*(?:giới|cảnh)/iu, entry.id);
  }
});
