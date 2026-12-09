/* Nạp bản lưu chỉ kẹp dữ liệu sai; không tự khai khiếu hay chuyển điểm giữa các nhóm. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const { setup } = require('./helpers/play.js');
const NOW = 1_800_000_000_000;
const base = () => H.createCharacter({
  name: 'Vân Thể', gender: 'nam', age: 18, race: 'pham', path: 'the', talent: { canCot: 8 }
}, NOW, () => 0);

for (const { name, realm, stage, points } of [
  { name: 'Khai Khiếu Sơ', realm: 3, stage: 1, points: { atk: 2, def: 0, heal: 1, speed: 0 } },
  { name: 'Khai Khiếu Trung', realm: 3, stage: 2, points: { atk: 9, def: 2, heal: 0, speed: 1 } },
  { name: 'Khai Khiếu Hậu chưa mở khiếu', realm: 3, stage: 3, points: { atk: 0, def: 0, heal: 0, speed: 0 } },
  { name: 'Ngọc Cốt', realm: 4, stage: 1, points: { atk: 6, def: 7, heal: 8, speed: 9 } },
  { name: 'Vô Cấu chỉ có khiếu chính', realm: 9, stage: 1, points: { atk: 9, def: 9, heal: 9, speed: 9 } },
  { name: 'Vô Cấu Sơ thiên về tốc độ', realm: 9, stage: 1, points: { atk: 9, def: 9, heal: 9, speed: 18 } },
  { name: 'Vô Cấu Trung thiên về phòng thủ', realm: 9, stage: 2, points: { atk: 9, def: 27, heal: 12, speed: 9 } },
  { name: 'Vô Cấu Hậu chưa dùng hết khiếu', realm: 9, stage: 3, points: { atk: 18, def: 18, heal: 9, speed: 27 } },
  { name: 'Hỗn Nguyên chưa đủ 108 khiếu', realm: 11, stage: 1, points: { atk: 9, def: 18, heal: 22, speed: 27 } }
]) {
  test('nạp và nạp lại giữ đúng khiếu huyệt: ' + name, () => {
    const raw = { ...base(), realm, stage, acupoints: { ...points } };
    const state = H.normalize(raw, NOW);
    assert.deepEqual(state.acupoints, points);
    const reloaded = H.normalize(JSON.parse(JSON.stringify(state)), NOW + 1000);
    assert.deepEqual(reloaded.acupoints, points);
    assert.deepEqual(raw.acupoints, points, 'không sửa ngầm bản lưu đầu vào');
  });
}

test('bản lưu thiếu khiếu huyệt không được tự cấp khiếu ở cảnh giới cao', () => {
  const raw = { ...base(), realm: 11, stage: 1 };
  delete raw.acupoints;
  assert.deepEqual(H.normalize(raw, NOW).acupoints, { atk: 0, def: 0, heal: 0, speed: 0 });
});

test('khiếu mở rộng chưa đủ bốn hướng chính bị kẹp mà không tự bù hướng thiếu', () => {
  const raw = { ...base(), realm: 9, stage: 1, acupoints: { atk: 27, def: 9, heal: 9, speed: 8 } };
  assert.deepEqual(H.normalize(raw, NOW).acupoints, { atk: 9, def: 9, heal: 9, speed: 8 });
});

test('bản lưu vượt trần giữ khiếu chính trước rồi mới kẹp khiếu mở rộng', () => {
  const raw = { ...base(), realm: 9, stage: 1, acupoints: { atk: 27, def: 27, heal: 27, speed: 27 } };
  assert.deepEqual(H.normalize(raw, NOW).acupoints, { atk: 27, def: 9, heal: 9, speed: 9 });
});

test('di trú bản lưu rồi sync và mở khiếu chỉ thay đúng nhóm được chọn', async () => {
  const f = await setup();
  await f.create('Vân Thể', { path: 'the' });
  const rec = await f.repo.get(f.id);
  await f.repo.transact(f.id, async () => ({
    save: {
      state: { ...rec.state, version: 9, realm: 9, stage: 1, acupoints: { atk: 9, def: 9, heal: 9, speed: 18 } },
      revision: rec.revision + 1, rngCounter: rec.rngCounter, lastSeenAt: rec.lastSeenAt,
      schemaVersion: 9, contentVersion: 'test'
    }
  }));
  f.rev = rec.revision + 1;
  const synced = await f.tick(20);
  assert.deepEqual(synced.state.acupoints, { atk: 9, def: 9, heal: 9, speed: 18 });
  const opened = await f.cmd('openAcupoint', { group: 'def' });
  assert.deepEqual(opened.state.acupoints, { atk: 9, def: 10, heal: 9, speed: 18 });
  const resynced = await f.tick(20);
  assert.deepEqual(resynced.state.acupoints, { atk: 9, def: 10, heal: 9, speed: 18 });
  assert.deepEqual((await f.state()).acupoints, { atk: 9, def: 10, heal: 9, speed: 18 });
});
