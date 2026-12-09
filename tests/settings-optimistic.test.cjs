'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('cài đặt lưu kiểu lạc quan qua hàng đợi, không đọc giá trị cũ khi chờ máy chủ', () => {
  const core = read('client/ui/core.js');
  assert.match(core, /UI\.savePreference = /);
  // Đổi giá trị trên màn hình trước khi gửi lệnh, rồi mới đồng bộ trình phát/hiệu ứng.
  assert.ok(core.indexOf('putSetting(key, value);') < core.indexOf('UI.audio?.sync?.();', core.indexOf('UI.savePreference = ')));
  assert.match(core, /prev: queued \? queued\.prev : st\[key\]/);
  assert.match(core, /Lưu cài đặt thất bại/);
});

test('công tắc hiển thị và âm thanh đều đi qua savePreference', () => {
  const boot = read('client/ui/boot.js');
  const audio = read('client/platform/audio.js');
  const bind = boot.slice(boot.indexOf('function bindSettings'), boot.indexOf('async function importSave'));
  assert.match(bind, /UI\.savePreference/);
  assert.doesNotMatch(bind, /UI\.preference\(/);
  const commit = audio.slice(audio.indexOf('const commit = '), audio.indexOf("document.addEventListener('input'"));
  assert.match(commit, /UI\.savePreference\(key, value\)/);
  assert.doesNotMatch(commit, /UI\.store\.locked/);
});
