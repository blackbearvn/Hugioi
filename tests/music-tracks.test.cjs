'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('mọi bản nhạc ở client đều được engine chấp nhận và có file', () => {
  const audio = read('client/platform/audio.js');
  const ids = [...audio.matchAll(/\{ id: '([a-z_]+)', title: '[^']+', src: '([^']+)' \}/g)];
  assert.ok(ids.length >= 2);
  const rules = read('engine/rules/time.js'), player = read('engine/state/player.js');
  for (const [, id, src] of ids) {
    assert.ok(rules.includes("'" + id + "'"), id + ' phải nằm trong danh sách hợp lệ của setPreference');
    assert.ok(player.includes("'" + id + "'"), id + ' phải được giữ lại khi nạp bản lưu');
    assert.ok(fs.existsSync(path.join(__dirname, '..', src)), src + ' phải tồn tại');
  }
});
