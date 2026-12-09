'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('character creation copy keeps path hint focused on the selected branch', () => {
  const source = read('client/ui/boot.js');
  assert.match(source, /const hint = \$\('pathHint'\);/);
  assert.doesNotMatch(source, /Tu hành bằng khí huyết, rèn thân và khai khiếu; các nhánh dùng chung/);
  assert.doesNotMatch(source, /Tu hành bằng tu vi và linh căn; các nhánh dùng chung/);
  assert.doesNotMatch(source, /\(branch\?\.desc \|\| cur\.desc\)/);
  assert.match(source, /branchIntroFor\(creation\.path, creation\.branch\)/);
});

test('race comparison rows use numbers without repeating prose descriptions', () => {
  const source = read('client/ui/boot.js');
  assert.doesNotMatch(source, /esc\(RACE_DESC\[id\] \|\| ''\)/);
  assert.match(source, /race-fx/);
});

test('dungeon list leaves long lore for the selected detail view', () => {
  const source = read('client/ui/screens/adventures.js');
  const start = source.indexOf('const items = H.DUNGEONS.filter(d => !id || d.id === id).map(d => {');
  const end = source.indexOf('return `<div class="bc">', start);
  assert.ok(start >= 0 && end > start, 'dungeon cards should remain in the list renderer');
  assert.doesNotMatch(source.slice(start, end), /H\.STORY\.DUNGEONS\[d\.id\]\?\.intro/);
});

test('empty destiny state does not repeat the purchase timing rule', () => {
  const source = read('client/ui/screens/meta.js');
  assert.doesNotMatch(source, /Đạo thân này không mang Dấu ấn Thiên Mệnh\. Dấu ấn chỉ có thể mua trước khi lập đạo thân/);
  assert.match(source, /Đạo thân này không mang Dấu ấn Thiên Mệnh/);
});
