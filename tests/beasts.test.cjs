'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const { setup } = require('./helpers/play.js');
const NOW = 1_800_000_000_000;
const make = (path = 'phap') => new H.Game(H.createCharacter({ name: 'Vân Hà', gender: 'nu', age: 18, race: 'pham',
  talent: { ngoTinh: 8 }, path, branch: '' }, NOW, () => .99), () => .99);
const command = (g, type, payload = {}) => C.execute(g, { type, payload }, NOW);

test('linh khế đầu tiên miễn phí, chỉ nhận một lần và con thứ hai dùng giá engine', () => {
  const g = make(), stone = g.s.stone;
  const first = command(g, 'tameBeast', { id: 'ngoc_tho' });
  assert.equal(first.cost, 0);
  assert.equal(g.s.stone, stone);
  assert.equal(g.activeBeast().id, 'ngoc_tho');
  assert.equal(g.beastInfo('bach_ho').free, false);
  const cost = g.beastInfo('bach_ho').cost;
  command(g, 'tameBeast', { id: 'bach_ho' });
  assert.equal(g.s.stone, stone - cost);
  assert.equal(g.activeBeast().id, 'ngoc_tho');
  const before = structuredClone(g.s);
  assert.throws(() => command(g, 'tameBeast', { id: 'ngoc_tho' }), /Đã kết linh khế/);
  assert.deepEqual(g.s, before);
});

test('linh thú ngoài nhóm khởi đầu có giá, cảnh giới và thiếu tiền không làm mất tài nguyên', () => {
  const g = make();
  assert.ok(g.beastInfo('thuc_thiet').cost > 0);
  for (const id of ['phuong_hoang', 'ma_long']) {
    const before = structuredClone(g.s);
    assert.throws(() => command(g, 'tameBeast', { id }), /Cần đạt/);
    assert.deepEqual(g.s, before);
  }
  g.s.stone = 0;
  const before = structuredClone(g.s);
  assert.throws(() => command(g, 'tameBeast', { id: 'thuc_thiet' }), /Chưa đủ/);
  assert.deepEqual(g.s, before);
  assert.doesNotThrow(() => command(g, 'tameBeast', { id: 'bach_ho' }));
});

test('dưỡng thành trừ đúng giá, chặn cấp theo cảnh giới và giữ tiến độ khi tải lại', () => {
  const g = make(); command(g, 'tameBeast', { id: 'ngoc_tho' });
  let before = g.s.stone, cost = g.beastInfo('ngoc_tho').trainCost;
  command(g, 'trainBeast', { id: 'ngoc_tho' });
  assert.equal(g.s.beasts.owned.ngoc_tho.level, 2);
  assert.equal(g.s.stone, before - cost);
  command(g, 'trainBeast', { id: 'ngoc_tho' });
  const full = structuredClone(g.s);
  assert.throws(() => command(g, 'trainBeast', { id: 'ngoc_tho' }), /đại cảnh giới/);
  assert.deepEqual(g.s, full);
  g.s = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
  assert.deepEqual(g.s.beasts, full.beasts);
  g.s.realm = 1; g.s.stone = 1e12;
  assert.equal(g.beastInfo('ngoc_tho').canTrain, true);
  command(g, 'trainBeast', { id: 'ngoc_tho' });
  assert.equal(g.activeBeast().level, 4);
});

test('chỉ một linh thú xuất chiến tăng chỉ số và tốc độ tu luyện cho cả Pháp tu và Thể tu', () => {
  for (const path of ['phap', 'the']) {
    const g = make(path), st = g.stats(), rate = g.rate();
    command(g, 'tameBeast', { id: 'ngoc_tho' });
    assert.ok(Math.abs(g.stats().HP / st.HP - 1.04) < 1e-10);
    assert.ok(Math.abs(g.rate() / rate - 1.025) < 1e-10);
    assert.equal(g.stats().ATK, st.ATK);
    command(g, 'tameBeast', { id: 'bach_ho' });
    assert.equal(g.stats().ATK, st.ATK);
    command(g, 'deployBeast', { id: 'bach_ho' });
    assert.ok(Math.abs(g.stats().ATK / st.ATK - 1.025) < 1e-10);
    assert.equal(g.stats().HP, st.HP);
    assert.equal(g.rate(), rate);
    command(g, 'recallBeast');
    assert.deepEqual(g.stats(), st);
    assert.equal(g.rate(), rate);
    assert.equal(Object.keys(g.s.beasts.owned).length, 2);
  }
});

test('xuất chiến và về nghỉ không hồi máu, chỉ kẹp máu nếu sinh lực tối đa giảm', () => {
  const g = make(); command(g, 'tameBeast', { id: 'ngoc_tho' });
  g.s.hp = g.stats().HP;
  command(g, 'recallBeast');
  assert.equal(g.s.hp, g.stats().HP);
  g.s.hp = 5;
  command(g, 'deployBeast', { id: 'ngoc_tho' });
  assert.equal(g.s.hp, 5);
  command(g, 'recallBeast');
  assert.equal(g.s.hp, 5);
});

test('dưỡng thành viên mãn ở cấp 20 và không thể tiêu tiền để vượt trần', () => {
  const g = make(); g.s.realm = 13; g.s.stone = 1e100;
  command(g, 'tameBeast', { id: 'phuong_hoang' });
  for (let i = 1; i < H.BEASTS.MAX_LEVEL; i++) command(g, 'trainBeast', { id: 'phuong_hoang' });
  assert.equal(g.activeBeast().level, 20);
  assert.equal(g.beastInfo('phuong_hoang').trainCost, null);
  const before = structuredClone(g.s);
  assert.throws(() => command(g, 'trainBeast', { id: 'phuong_hoang' }), /viên mãn/);
  assert.deepEqual(g.s, before);
  assert.deepEqual(H.normalize(JSON.parse(JSON.stringify(g.s)), NOW).beasts, before.beasts);
});

test('mọi thay đổi linh khế bị chặn giữa trận, chuyến đi, luyện đan và bế quan', () => {
  const blocks = [s => { s.auto = true; }, s => { s.exploration.active = { id: 'test' }; },
    s => { s.dungeon.run = { id: 'test' }; }, s => { s.dungeon.active = { id: 'test' }; },
    s => { s.sect.mission = { id: 'test' }; }, s => { s.retreat.active = { id: 'test' }; },
    s => { s.craftQueue = [{ code: 'PILL-001' }]; }];
  for (const block of blocks) {
    const g = make(); command(g, 'tameBeast', { id: 'ngoc_tho' });
    block(g.s);
    const before = structuredClone(g.s);
    for (const [type, payload] of [['tameBeast', { id: 'bach_ho' }], ['trainBeast', { id: 'ngoc_tho' }],
      ['deployBeast', { id: 'ngoc_tho' }], ['recallBeast', {}]]) {
      assert.throws(() => command(g, type, payload));
      assert.throws(() => g[type](payload, NOW));
      assert.deepEqual(g.s, before);
    }
  }
});

test('lệnh chỉ nhận ID có trong đồ giám, không nhận giá hay chỉ số do client gửi', () => {
  for (const type of ['tameBeast', 'trainBeast', 'deployBeast']) {
    for (const id of ['fake', '__proto__', 'constructor', '', 1])
      assert.throws(() => C.validate({ type, payload: { id } }), { code: 'INVALID_COMMAND' });
    assert.throws(() => C.validate({ type, payload: { id: 'ngoc_tho', cost: 0 } }), { code: 'INVALID_COMMAND' });
  }
  const g = make();
  for (const type of ['tameBeast', 'trainBeast', 'deployBeast']) assert.throws(() => g[type]({ id: '__proto__' }, NOW));
  assert.throws(() => command(g, 'trainBeast', { id: 'ngoc_tho' }), /Chưa kết/);
  assert.throws(() => command(g, 'deployBeast', { id: 'ngoc_tho' }), /Chưa kết/);
});

test('bản lưu cũ nhận trạng thái rỗng, dữ liệu lạ và cấp vượt trần bị làm sạch', () => {
  const g = make(); delete g.s.beasts;
  assert.deepEqual(H.normalize(g.s, NOW).beasts, { active: '', owned: {} });
  g.s.beasts = { active: 'fake', owned: { fake: { level: 2 }, ngoc_tho: { level: 999 },
    bach_ho: { level: Infinity }, tien_hac: { level: '2' }, phuong_hoang: { level: 1 } } };
  assert.deepEqual(H.normalize(g.s, NOW).beasts, { active: '', owned: { ngoc_tho: { level: 3 } } });
});

test('linh khế đi qua PlayerService và đồng bộ lại vẫn giữ cấp, giá và con xuất chiến', async () => {
  const ctx = await setup(); await ctx.create();
  const initial = await ctx.state();
  await ctx.cmd('tameBeast', { id: 'ngoc_tho' });
  await ctx.cmd('trainBeast', { id: 'ngoc_tho' });
  const state = await ctx.state();
  assert.equal(state.beasts.active, 'ngoc_tho');
  assert.equal(state.beasts.owned.ngoc_tho.level, 2);
  assert.equal(initial.stone - state.stone, 15);
  await ctx.tick(1);
  assert.deepEqual((await ctx.state()).beasts, state.beasts);
  await ctx.cmd('recallBeast');
  assert.equal((await ctx.state()).beasts.active, '');
});
