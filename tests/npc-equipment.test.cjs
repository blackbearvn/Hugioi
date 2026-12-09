'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const E = require('../engine/npc-equipment.js');
const D = require('../data/npc-equipment.js');
const NOW = 1800000000000;

test('mọi NPC có một bộ riêng, đủ bốn ô, tên riêng và ảnh pháp bảo hợp lệ', () => {
  assert.deepEqual(Object.keys(D.SETS).sort(), Object.keys(H.RELATIONS.profiles).sort());
  const names = new Set(), codes = new Set(), setNames = new Set();
  for (const id of Object.keys(D.SETS)) {
    const set = E.loadout(id);
    assert.equal(set.pieces.length, 4);
    assert.deepEqual(set.pieces.map(p => p.slot), D.SLOTS.map(s => s.id));
    assert.ok(set.realm >= 0 && set.realm < H.F.REALMS.length);
    assert.ok(set.stage >= 1 && set.stage <= H.F.STAGES[set.realm]);
    assert.ok(!setNames.has(set.name)); setNames.add(set.name);
    for (const p of set.pieces) {
      assert.equal(p.owner, id);
      assert.equal(p.kind, 'EQ');
      assert.equal(p.rank, H.SCHEMA.rankForTier(set.realm));
      assert.equal(p.qualityLabel, H.SCHEMA.qualityLabel(p.quality));
      assert.ok(p.quality >= 1 && p.quality <= 5);
      assert.equal(H.item(p.icon)?.kind, 'EQ', p.icon);
      assert.ok(p.lore.length > 30);
      assert.ok(!codes.has(p.code)); codes.add(p.code);
      assert.ok(!names.has(p.name), p.name); names.add(p.name);
      for (const key of ['HP', 'ATK', 'DEF', 'SPD']) assert.ok(Number.isFinite(p.stats[key]) && p.stats[key] >= 0, id + ':' + key);
      for (const key of ['HP', 'ATK', 'DEF']) assert.ok(p.stats[key] >= 1, id + ':' + key);
    }
  }
  assert.equal(codes.size, 104);
});

test('ngưỡng hai/bốn món được tính thật, slot trùng hoặc slot giả không cộng thêm chỉ số', () => {
  const empty = E.loadout('to_van_han', null, []), one = E.loadout('to_van_han', null, ['weapon']);
  const two = E.loadout('to_van_han', null, ['weapon', 'armor']);
  const four = E.loadout('to_van_han');
  assert.ok(empty.bonuses.every(b => !b.active));
  assert.deepEqual(empty.stats, empty.base);
  assert.deepEqual(empty.bonus, { HP: 0, ATK: 0, DEF: 0, SPD: 0 });
  assert.ok(one.bonuses.every(b => !b.active));
  assert.deepEqual(two.bonuses.map(b => b.active), [true, false]);
  assert.deepEqual(four.bonuses.map(b => b.active), [true, true]);
  assert.equal(two.stats.ATK, Math.round((two.base.ATK + two.flat.ATK) * 1.06));
  assert.equal(four.stats.ATK, Math.round((four.base.ATK + four.flat.ATK) * 1.1));
  assert.equal(four.stats.SPD, Math.round((four.base.SPD + four.flat.SPD) * 1.06 * 100) / 100);
  assert.ok(four.stats.ATK > two.stats.ATK && two.stats.ATK > one.stats.ATK);
  assert.deepEqual(E.loadout('to_van_han', null, ['weapon', 'weapon', 'fake']), one);
  assert.equal(four.power, Math.round(H.F.combat_power(four.stats.HP, four.stats.ATK, four.stats.DEF)));
});

test('vũ khí thiên công, giáp thiên thủ; hướng trang bị khác nhau giữa kiếm tu và hộ vệ', () => {
  const sword = E.loadout('to_van_han'), guard = E.loadout('trieu_thiet_son');
  assert.equal(sword.realm, guard.realm); assert.equal(sword.stage, guard.stage);
  assert.ok(sword.bonuses.some(b => b.stats.ATK));
  assert.ok(guard.bonuses.some(b => b.stats.DEF));
  assert.ok(guard.stats.HP > sword.stats.HP);
  assert.ok(guard.stats.DEF > sword.stats.DEF);
  assert.ok(sword.stats.ATK > guard.stats.ATK);
  assert.ok(sword.stats.SPD > guard.stats.SPD);
  assert.ok(sword.pieces[0].stats.ATK > sword.pieces[1].stats.ATK);
  assert.ok(sword.pieces[1].stats.DEF > sword.pieces[0].stats.DEF);
});

test('trang bị NPC không tăng theo người chơi và chỉ lộ sau khi đã gặp', () => {
  const s = H.create(NOW);
  assert.equal(H.npcEquipment(s, 'NPC001'), null);
  const g = new H.Game(s, () => .9);
  g.relationInteract({ id: 'NPC001', action: 'meet' }, NOW);
  const before = H.npcEquipment(s, 'NPC001');
  s.realm = 13; s.stage = 3; s.equipment = ['EQ-107']; s.relations.contacts.NPC001.favor = 100;
  s.relations.contacts.NPC001.equipment = ['EQ-107'];
  assert.deepEqual(H.npcEquipment(s, 'NPC001'), before);
  for (const id of ['__proto__', 'constructor', 'NPC999']) {
    assert.equal(E.loadout(id), null);
    assert.equal(H.npcEquipment(s, id), null);
  }
});

test('Tần Phong chỉ thay bộ Thanh Mộc khi lựa chọn cứu người đã được lưu', () => {
  const saved = { picks: { hq_02_s1: 'A' }, done: {} }, before = JSON.stringify(saved);
  const normal = E.loadout('tan_phong'), rescued = E.loadout('tan_phong', saved);
  assert.equal(normal.name, 'Tàn Huyết Quy Lộ');
  assert.equal(rescued.name, 'Thanh Mộc Quy Lộ');
  assert.equal(rescued.style, 'Mộc pháp');
  assert.ok(rescued.pieces.every(p => !p.name.includes('Huyết Đàn')));
  assert.ok(rescued.note.includes('được cứu'));
  for (const option of ['B', 'C']) assert.deepEqual(E.loadout('tan_phong', { picks: { hq_02_s1: option } }), normal);
  assert.equal(JSON.stringify(saved), before);
});

test('cổ phù chỉ về Lam gia khi được trả; người giữ phù không mất các món khác', () => {
  const normal = E.loadout('lam_nguyet_nhi');
  const returned = E.loadout('lam_nguyet_nhi', { picks: { hq_01_s2: 'A' } });
  assert.equal(returned.pieces.find(p => p.slot === 'jewel').name, 'Hàn Tuyền Cổ Phù');
  assert.ok(returned.pieces.find(p => p.slot === 'jewel').stats.HP > normal.pieces.find(p => p.slot === 'jewel').stats.HP);
  for (const slot of ['weapon', 'armor', 'treasure']) assert.deepEqual(returned.pieces.find(p => p.slot === slot), normal.pieces.find(p => p.slot === slot));
  assert.deepEqual(E.loadout('lam_nguyet_nhi', { picks: { hq_01_s2: 'B' } }), normal);
});

test('ngọc dưỡng thần chỉ được thay sau thanh tẩy; bản lưu giữ đúng nhánh trang bị', () => {
  const s = H.create(NOW); s.created = true;
  s.chain.picks.mq_06_s1 = 'A';
  const before = H.npcEquipment(s, 'hoang_phong_tu');
  s.chain.done.hq_03_thanh_tay_hoang_phong = true;
  const after = H.npcEquipment(s, 'hoang_phong_tu');
  assert.equal(after.pieces.find(p => p.slot === 'jewel').name, 'Tĩnh Thất Dưỡng Thần Bội');
  assert.notDeepEqual(after.pieces, before.pieces);
  const restored = H.normalize(JSON.parse(JSON.stringify(s)), NOW);
  assert.deepEqual(H.npcEquipment(restored, 'hoang_phong_tu'), after);
});

test('đồ NPC không đi vào mua bán, trang bị hoặc lễ vật của đạo thân người chơi', () => {
  const g = new H.Game(H.create(NOW), () => .9); g.s.created = true;
  g.relationInteract({ id: 'NPC001', action: 'meet' }, NOW);
  const key = E.loadout('NPC001').pieces[0].code;
  const before = structuredClone(g.s);
  assert.equal(H.item(key), null);
  assert.throws(() => g.buy({ code: key, count: 1 }, NOW));
  assert.throws(() => g.equip({ code: key }, NOW));
  assert.throws(() => g.relationInteract({ id: 'NPC001', action: 'gift', code: key }, NOW));
  assert.deepEqual(g.s, before);
});

test('bảng gốc và kết quả truy vấn độc lập; sửa hồ sơ trả về không đổi đồ NPC khác', () => {
  assert.ok(Object.isFrozen(D.SETS.NPC001.pieces[0]));
  const before = E.loadout('NPC001'), modified = E.loadout('NPC001');
  modified.pieces[0].name = 'Tên giả'; modified.pieces[0].stats.ATK = 999999;
  modified.bonuses[0].stats.SPD = 99;
  assert.deepEqual(E.loadout('NPC001'), before);
  const beforeVariant = E.loadout('tan_phong', { picks: { hq_02_s1: 'A' } });
  beforeVariant.pieces[0].lore = 'Lời giả';
  assert.notEqual(E.loadout('tan_phong', { picks: { hq_02_s1: 'A' } }).pieces[0].lore, 'Lời giả');
});
