/* Tự động giao chiến: chính sách chọn hành động mỗi lượt (chỉ công pháp, pháp bảo, đan dược). */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { choose } = require('../client/ui/auto-battle.js');

const base = (over = {}) => ({
  mode: 'explore', hp: 900, maxHp: 1000, mp: 500, maxMp: 500, heavy: false,
  manuals: [], artifacts: [], items: [], ...over
});
const pick = c => [c.action, c.code];
const atk = { code: 'BT-2', kind: 'attack', cd: 0, mpCost: 30, damage: 2 };

test('không có công pháp, pháp bảo hay đan thì không chọn gì (tự động dừng)', () => {
  assert.equal(choose(base()), null);
  assert.equal(choose(base({ hp: 300 })), null);
});

test('trận đã kết thúc thì không chọn gì', () => {
  assert.equal(choose(base({ over: true })), null);
  assert.equal(choose(null), null);
});

test('sắp gục: đan hồi phục trước, rồi công pháp hồi, rồi pháp bảo hồi', () => {
  const pill = { code: 'PILL-1', n: 2, restores: 'hp' };
  const heal = { code: 'BT-9', kind: 'heal', cd: 0, mpCost: 40 };
  const art = { code: 'PB-1', kind: 'heal', cd: 0 };
  assert.deepEqual(pick(choose(base({ hp: 300, items: [pill], manuals: [heal], artifacts: [art] }))), ['item', 'PILL-1']);
  assert.deepEqual(pick(choose(base({ hp: 300, manuals: [heal], artifacts: [art] }))), ['manual', 'BT-9']);
  assert.deepEqual(pick(choose(base({ hp: 300, artifacts: [art] }))), ['artifact', 'PB-1']);
  assert.equal(choose(base({ hp: 300, artifacts: [{ ...art, cd: 2 }] })), null);
});

test('tắt dùng vật phẩm thì không trả về đan; tắt kỹ năng thì không thi triển công pháp hay pháp bảo', () => {
  const pill = { code: 'PILL-1', n: 2, restores: 'hp' };
  assert.equal(choose(base({ hp: 300, items: [pill] }), { items: false }), null);
  assert.equal(choose(base({ manuals: [atk], artifacts: [{ code: 'PB-1', kind: 'guard', cd: 0 }] }), { skills: false }), null);
  assert.deepEqual(pick(choose(base({ manuals: [atk] }))), ['manual', 'BT-2']);
});

test('chọn công pháp công kích mạnh nhất đang sẵn sàng, bỏ qua chiêu đang hồi hoặc thiếu linh lực', () => {
  const list = [
    { code: 'A', kind: 'attack', cd: 0, mpCost: 30, damage: 1.5 },
    { code: 'B', kind: 'attack', cd: 0, mpCost: 30, damage: 3 },
    { code: 'C', kind: 'attack', cd: 2, mpCost: 30, damage: 9 },
    { code: 'D', kind: 'attack', cd: 0, mpCost: 9999, damage: 9 }
  ];
  assert.equal(choose(base({ manuals: list })).code, 'B');
});

test('linh lực thấp thì uống đan hồi linh; địch dồn đòn nặng khi sinh lực chưa dày thì phòng ngự bằng công pháp hoặc pháp bảo', () => {
  assert.deepEqual(pick(choose(base({ mp: 30, items: [{ code: 'MP-1', n: 1, restores: 'mp' }] }))), ['item', 'MP-1']);
  const guard = { code: 'BT-5', kind: 'guard', cd: 0, mpCost: 20 };
  assert.deepEqual(pick(choose(base({ hp: 600, heavy: true, manuals: [guard, atk] }))), ['manual', 'BT-5']);
  assert.deepEqual(pick(choose(base({ hp: 600, heavy: true, artifacts: [{ code: 'PB-2', kind: 'guard', cd: 0 }] }))), ['artifact', 'PB-2']);
  assert.deepEqual(pick(choose(base({ hp: 950, heavy: true, manuals: [guard, atk] }))), ['manual', 'BT-2']);
});

test('pháp bảo hồi phục chỉ dùng khi sinh lực dưới 70%; pháp bảo khác dùng ngay khi sẵn sàng', () => {
  const heal = { code: 'PB-1', kind: 'heal', cd: 0 }, ward = { code: 'PB-2', kind: 'guard', cd: 0 };
  assert.equal(choose(base({ hp: 900, artifacts: [heal] })), null);
  assert.deepEqual(pick(choose(base({ hp: 600, artifacts: [heal] }))), ['artifact', 'PB-1']);
  assert.deepEqual(pick(choose(base({ hp: 900, artifacts: [heal, ward] }))), ['artifact', 'PB-2']);
});

test('bí cảnh: chỉ dùng công pháp; chiêu tấn công cần đủ thể lực, hết lựa chọn thì dừng', () => {
  const R = { attack: 10, power: 24, healMp: .18 };
  const dg = (over = {}) => ({ mode: 'dungeon', run: R, hp: 900, maxHp: 1000, mp: 500, maxMp: 500, sta: 100, heavy: false, manuals: [], ...over });
  assert.equal(choose(dg()), null);
  assert.deepEqual(pick(choose(dg({ manuals: [atk] }))), ['manual', 'BT-2']);
  assert.equal(choose(dg({ manuals: [atk] }), { skills: false }), null);
  assert.deepEqual(pick(choose(dg({ manuals: [{ ...atk, cd: 2 }] }))), ['guard', undefined], 'chiêu đang hồi thì thủ thế chờ');
  assert.deepEqual(pick(choose(dg({ manuals: [atk], sta: 5 }))), ['guard', undefined], 'thiếu thể lực thì không gọi công pháp tấn công, thủ thế để hồi thể lực');
  const heal = { code: 'BT-9', kind: 'heal', cd: 0, mpCost: 40 };
  assert.deepEqual(pick(choose(dg({ hp: 300, manuals: [heal, atk] }))), ['manual', 'BT-9']);
  assert.deepEqual(pick(choose(dg({ sta: 5, manuals: [heal, atk] }))), ['manual', 'BT-9'], 'hết thể lực vẫn dùng được công pháp hỗ trợ');
});

test('chỉ chờ được khi chiêu tấn công đủ linh lực: thủ thế chờ hồi chiêu; hết linh lực, tắt kỹ năng hoặc sinh lực thấp thì dừng', () => {
  const cooling = { ...atk, cd: 1 };
  assert.deepEqual(pick(choose(base({ manuals: [cooling] }))), ['guard', undefined]);
  assert.equal(choose(base({ manuals: [cooling], mp: 5 })), null, 'linh lực không tự hồi nên chờ cũng vô ích');
  assert.equal(choose(base({ manuals: [cooling] }), { skills: false }), null);
  assert.equal(choose(base({ hp: 300, manuals: [cooling] })), null, 'sinh lực thấp: dừng để người chơi tự quyết');
  assert.equal(choose(base({ manuals: [{ code: 'BT-9', kind: 'heal', cd: 1, mpCost: 40 }] })), null, 'chỉ chờ chiêu tấn công, không chờ chiêu hồi phục khi sinh lực đầy');
  assert.deepEqual(pick(choose(base({ manuals: [cooling], artifacts: [{ code: 'PB-2', kind: 'guard', cd: 0 }] }))), ['artifact', 'PB-2'], 'có pháp bảo dùng được thì dùng, chưa cần chờ');
});
