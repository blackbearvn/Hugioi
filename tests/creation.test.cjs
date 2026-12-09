/* Tạo nhân vật: phiếu khởi nguyên, tên, thiên phú. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');
const H = require('../engine/game.js');

test('tạo nhân vật hợp lệ: bắt đầu ở Luyện Khí tầng 1 với hành trang khởi đầu', async () => {
  const t = await setup(), made = await t.create('Vân Lam');
  assert.equal(made.state.name, 'Vân Lam');
  assert.equal(made.state.realm, 0);
  assert.equal(made.state.stage, 1);
  assert.ok(made.state.stone > 0 && Object.keys(made.state.bag).length > 0);
});

test('Pháp tu chọn được nhánh Đan tu; đạo lộ khác không nhận nhánh', async () => {
  const t = await setup(), made = await t.create('Luyện Đ', { path: 'phap', branch: 'dan' });
  assert.equal(made.state.path, 'phap');
  assert.equal(made.state.branch, 'dan');
  const other = await setup('owner-2');
  await assert.rejects(other.create('Kiếm Đan', { path: 'kiem', branch: 'dan' }), /nhánh/i);
});

test('Đan tu có hiệu lực luyện đan và hồi phục thật, không chỉ là nhãn', () => {
  const base = { name: 'Đan Sư', gender: 'nam', age: 18, race: 'pham', points: 8, talent: { ngoTinh: 8 }, path: 'phap' };
  const now = 1800000000000;
  const dan = new H.Game(H.createCharacter({ ...base, branch: 'dan' }, now, () => 0), () => 0);
  const plain = new H.Game(H.createCharacter({ ...base, branch: '' }, now, () => 0), () => 0);
  assert.ok(dan.branchDefinition().alchemy > 0);
  assert.ok(dan.craftChance(0) > plain.craftChance(0));
  assert.ok(dan.healPower() > plain.healPower());
});

test('Pháp tu đổi nhánh giữa chừng có phí và thời gian chờ', () => {
  const now = 1800000000000;
  const base = { name: 'Đổi Nhán', gender: 'nam', age: 18, race: 'pham', points: 8, talent: { ngoTinh: 8 }, path: 'phap' };
  const g = new H.Game(H.createCharacter(base, now, () => 0), () => 0);
  g.s.realm = 0; g.s.stone = 10000;
  assert.throws(() => g.switchBranch({ branch: 'dan' }, now), /Trúc Cơ/);
  g.s.realm = 2;
  const cost = g.branchSwitchCost();
  assert.ok(cost >= 300);
  g.s.stone = cost + 10;
  const before = g.s.stone;
  assert.equal(g.switchBranch({ branch: 'dan' }, now).branch, 'dan');
  assert.equal(g.s.stone, before - cost);
  assert.ok(g.branchDefinition().alchemy > 0);
  assert.throws(() => g.switchBranch({ branch: '' }, now), /chờ thêm/);
  g.s.stone = cost + 10;
  assert.equal(g.switchBranch({ branch: '' }, now + 86400001).branch, '');
  assert.equal(g.branchDefinition(), null);
});

test('mở lại màn tạo dùng lại phiếu cũ, không tốn thêm lượt gieo', async () => {
  const t = await setup(), a = await t.service.previewCreation(t.owner), b = await t.service.previewCreation(t.owner);
  assert.equal(a.ticketId, b.ticketId);
  assert.equal(b.reused, true);
});

test('từ chối phiếu giả, tên rỗng, thiếu điểm thiên phú và phiếu đã dùng', async () => {
  const t = await setup(), ticket = await t.service.previewCreation(t.owner);
  const create = body => t.service.createPlayer(t.owner, { gender: 'nam', talent: { ngoTinh: 8 }, ...body });
  await assert.rejects(create({ ticketId: 'fake', name: 'Vân Lam' }));
  await assert.rejects(create({ ticketId: ticket.ticketId, name: '' }));
  await assert.rejects(create({ ticketId: ticket.ticketId, name: 'Vân Lam', talent: { ngoTinh: 3 } }), /8 điểm/);
  await create({ ticketId: ticket.ticketId, name: 'Lam Một' });
  await assert.rejects(create({ ticketId: ticket.ticketId, name: 'Lam Hai' }));
});

test('đã có nhân vật thì không xin phiếu mới', async () => {
  const t = await setup(); await t.create();
  await assert.rejects(t.service.previewCreation(t.owner), { code: 'PLAYER_EXISTS' });
});

test('mỗi nút xúc xắc chỉ đổi đúng ô của nó và vẫn tính một lượt gieo', async () => {
  const t = await setup(), base = await t.service.previewCreation(t.owner);
  const keep = (a, b, keys) => keys.forEach(k => assert.deepEqual(a.preview[k], b.preview[k], k));
  let prev = base;
  for (const [kind, same, differs] of [
    ['age', ['race'], 'age'],
    ['race', ['age'], 'race']
  ]) {
    const next = await t.service.previewCreation(t.owner, { fresh: true, reroll: kind });
    assert.notEqual(next.ticketId, prev.ticketId);
    keep(prev, next, same);
    assert.ok(differs in next.preview);
    prev = next;
  }
  await assert.rejects(t.service.previewCreation(t.owner, { fresh: true, reroll: 'name' }), { code: 'INVALID_REQUEST' });
});

test('đạo hiệu dài tối đa 12 ký tự và tên ngẫu nhiên luôn hợp lệ', () => {
  const H = require('../data/character.js');
  assert.equal(H.NAME_MAX, 8);
  assert.equal(H.cleanName('a'.repeat(9)), null);
  assert.equal(H.cleanName('Vân Lam'), 'Vân Lam');
  for (let i = 0; i < 300; i++) assert.ok(H.cleanName(H.randomName(i % 2 ? 'nu' : 'nam')), 'tên ngẫu nhiên không hợp lệ');
});
