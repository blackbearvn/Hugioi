/* Khắc văn và tôi cốt dùng cùng lệnh nâng cấp, với tiến độ và hiệu lực riêng. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const NOW = 1_800_000_000_000;
const make = (system = 'the', branch = '') => {
  const s = H.createCharacter({ name: 'Vân Cốt', gender: 'nam', age: 18, race: 'pham', talent: { ngoTinh: 8 },
    path: system === 'the' ? 'the' : 'phap', branch: system === 'the' ? branch : system }, NOW, () => .5);
  s.stone = 1e9;
  return new H.Game(s, () => .99);
};
const close = (a, b, label = '') => assert.ok(Math.abs(a - b) < Math.max(1, Math.abs(b)) * 1e-11, `${label}: ${a} ≈ ${b}`);
const upgrade = (g, system, track) => C.execute(g, { type: 'upgradeCultivation', payload: { system, track } }, NOW);
const rawHit = (atk, def, multiplier = 1, penetration = 0) => Math.max(1, multiplier * atk * atk / (atk + def * (1 - penetration)));

test('sáu vị trí Linh Cốt cung cấp hai nhánh riêng với đúng tên, chữ khắc và part', () => {
  const info = make().cultivationInfo();
  for (const [part, primary, name, runeName, glyph] of [
    ['head', 'head', 'Đầu Cốt', 'Trấn', '鎮'], ['torso', 'blood', 'Thân Cốt', 'Sinh', '生'],
    ['left_arm', 'guard', 'Tả Tí Cốt', 'Kiên', '堅'], ['right_arm', 'right_arm', 'Hữu Tí Cốt', 'Cương', '剛'],
    ['left_leg', 'left_leg', 'Tả Thối Cốt', 'Hộ', '護'], ['right_leg', 'circulation', 'Hữu Thối Cốt', 'Tật', '疾']
  ]) {
    const temper = info.tracks.find(t => t.id === primary), rune = info.tracks.find(t => t.id === 'rune_' + part);
    assert.ok(temper); assert.ok(rune);
    assert.equal(temper.mode, 'temper'); assert.equal(temper.part, part); assert.equal(temper.name, name);
    assert.equal(rune.mode, 'inscribe'); assert.equal(rune.part, part); assert.equal(rune.name, runeName); assert.equal(rune.glyph, glyph);
    assert.equal(info.tracks.filter(t => t.part === part).length, 2);
  }
});

test('năm kiếm văn có ID riêng, đúng chữ và mô tả hiệu lực kế tiếp', () => {
  const info = make('kiem').cultivationInfo();
  for (const [id, name, glyph, effect] of [
    ['rune_phong', 'Phong', '鋒', 'Công kích +0,4%'], ['rune_pha', 'Phá', '破', 'Xuyên phòng thủ +0,3 điểm phần trăm'],
    ['rune_tat', 'Tật', '疾', 'Né tránh +0,15 điểm phần trăm'], ['rune_tram', 'Trảm', '斬', 'Sát thương bạo kích +0,5 điểm phần trăm'],
    ['rune_sat', 'Sát', '殺', 'Bạo kích +0,1 điểm phần trăm']
  ]) {
    const rune = info.tracks.find(t => t.id === id);
    assert.ok(rune); assert.equal(rune.name, name); assert.equal(rune.glyph, glyph); assert.equal(rune.mode, 'inscribe');
    assert.equal(rune.nextEffect, effect); assert.ok(rune.description.length > 0);
  }
});

for (const [track, metric, amount, additive = false] of [
  ['head', g => g.stats().DEF, 1.003], ['blood', g => g.stats().HP, 1.01],
  ['guard', g => g.stats().DEF, 1.01], ['right_arm', g => g.stats().ATK, 1.005],
  ['left_leg', g => g.stats().DODGE, .0015, true], ['circulation', g => g.rate(), 1.005],
  ['rune_head', g => g.stats().HP, 1.002], ['rune_torso', g => g.healPower(), .005, true],
  ['rune_left_arm', g => g.stats().DEF, 1.004], ['rune_right_arm', g => g.stats().ATK, 1.004],
  ['rune_left_leg', g => g.stats().DODGE, .001, true], ['rune_right_leg', g => g.stats().DODGE, .0015, true]
]) test('Linh Cốt: ' + track + ' tiêu đúng giá, tăng hiệu lực và chỉ lưu một nhánh', () => {
  const g = make(), before = metric(g), progress = structuredClone(g.s.cultivation), stone = g.s.stone;
  const offered = g.cultivationInfo().tracks.find(t => t.id === track);
  assert.ok(offered, 'track is available before paying');
  const out = upgrade(g, 'the', track);
  assert.equal(g.s.stone, stone - offered.cost); assert.equal(out.cost, offered.cost); assert.equal(out.level, 1);
  progress.the[track] = 1;
  assert.deepEqual(g.s.cultivation, progress);
  close(metric(g), additive ? before + amount : before * amount, track);
});

for (const [track, metric, amount, additive = false] of [
  ['rune_phong', g => g.stats().ATK, 1.004], ['rune_pha', g => g.cultivationBonuses().penetration, .003, true],
  ['rune_tat', g => g.stats().DODGE, .0015, true], ['rune_tram', g => g.stats().CRIT_DMG, .005, true],
  ['rune_sat', g => g.stats().CRIT, .001, true]
]) test('Kiếm Linh: ' + track + ' được nâng độc lập và áp trợ lực thật', () => {
  const g = make('kiem'), before = metric(g), progress = structuredClone(g.s.cultivation), stone = g.s.stone;
  const offered = g.cultivationInfo().tracks.find(t => t.id === track);
  assert.ok(offered, 'rune is offered by the authoritative model');
  upgrade(g, 'kiem', track);
  progress.kiem[track] = 1;
  assert.deepEqual(g.s.cultivation, progress); assert.equal(g.s.stone, stone - offered.cost);
  close(metric(g), additive ? before + amount : before * amount, track);
});

test('bản lưu ba nhánh cũ bảo toàn mức và hiệu lực, các nhánh mới bắt đầu bằng không', () => {
  const g = make();
  g.s.cultivation = { dan: { fire: 4, control: 5, nurture: 6 }, kiem: { edge: 7, heart: 8, resonance: 9 },
    phap: { script: 10, power: 11, focus: 12 }, the: { blood: 13, guard: 14, circulation: 15 } };
  const old = structuredClone(g.s.cultivation), state = H.normalize(g.s, NOW);
  for (const [system, tracks] of Object.entries(old)) {
    for (const [id, level] of Object.entries(tracks)) assert.equal(state.cultivation[system][id], level);
    for (const [id, level] of Object.entries(state.cultivation[system])) if (!Object.hasOwn(tracks, id)) assert.equal(level, 0);
  }
  const before = g.stats(), loaded = new H.Game(state);
  assert.deepEqual(loaded.stats(), before); assert.equal(loaded.rate(), g.rate());
  assert.deepEqual(H.normalize(state, NOW).cultivation, state.cultivation);
});

for (const [system, track] of [['the', 'head'], ['the', 'rune_right_leg'], ['kiem', 'rune_pha']]) {
  test(system + '/' + track + ': thiếu tiền, trần, hệ cũ và payload giả không thay đổi trạng thái', () => {
    const g = make(system), payload = { system, track };
    const rejected = (value, pattern) => {
      const before = structuredClone(g.s);
      assert.throws(() => C.execute(g, { type: 'upgradeCultivation', payload: value }, NOW), pattern);
      assert.deepEqual(g.s, before);
    };
    g.s.stone = 0; rejected(payload, /đủ/);
    g.s.stone = 1e9; g.s.cultivation[system][track] = 2; rejected(payload, /cảnh giới/);
    g.s.realm = 13; g.s.cultivation[system][track] = 20; rejected(payload, /viên mãn/);
    rejected({ ...payload, system: 'phap' }, /thay đổi/);
    rejected({ ...payload, track: '__proto__' }, /không hợp lệ/);
    rejected({ ...payload, cost: 0 }, /không hợp lệ/);
    rejected({ ...payload, mode: 'inscribe' }, /không hợp lệ/);
  });
}

test('khóa hoạt động áp dụng nguyên vẹn cho khắc văn mới qua giao thức và lời gọi trực tiếp', () => {
  for (const lock of [
    g => { g.s.retreat.active = { end: NOW + 10000 }; },
    g => { g.s.exploration.active = { kind: 'monster', end: NOW + 10000 }; },
    g => { g.s.dungeon.run = { turn: 1 }; },
    g => { g.s.craftQueue = [{ end: NOW + 10000 }]; }
  ]) {
    const g = make(), payload = { system: 'the', track: 'rune_right_leg' }; lock(g);
    const before = structuredClone(g.s);
    assert.throws(() => upgrade(g, 'the', payload.track));
    assert.throws(() => g.upgradeCultivation(payload, NOW));
    assert.deepEqual(g.s, before);
  }
});

test('mức giả vượt 20 vẫn bị chặn trong chỉ số, giữ trần né và bạo kích hiện hành', () => {
  const sword = make('kiem'), swordBase = sword.stats(), interval = sword.attackInterval();
  for (const id of ['edge', 'heart', 'rune_phong', 'rune_pha', 'rune_tat', 'rune_tram', 'rune_sat']) sword.s.cultivation.kiem[id] = 1e9;
  close(sword.stats().ATK / swordBase.ATK, 1.28); close(sword.stats().CRIT - swordBase.CRIT, .06);
  close(sword.stats().CRIT_DMG - swordBase.CRIT_DMG, .1); close(sword.cultivationBonuses().penetration, .06);
  close(sword.stats().DODGE - swordBase.DODGE, .03); assert.equal(sword.stats().SPD, swordBase.SPD); assert.equal(sword.attackInterval(), interval);
  const body = make(), base = body.stats();
  for (const id of ['head', 'blood', 'guard', 'right_arm', 'left_leg', 'circulation', 'rune_head', 'rune_torso', 'rune_left_arm', 'rune_right_arm', 'rune_left_leg', 'rune_right_leg']) body.s.cultivation.the[id] = 1e9;
  close(body.stats().ATK / base.ATK, 1.18); close(body.stats().HP / base.HP, 1.24); close(body.stats().DEF / base.DEF, 1.34);
  close(body.stats().DODGE - base.DODGE, .08); close(body.healPower(), 1.1); assert.equal(body.stats().SPD, base.SPD);
  assert.equal(Object.hasOwn(body.cultivationBonuses(), 'speed'), false); assert.equal(Object.hasOwn(body.cultivationBonuses(), 'resist'), false);
  body.s.designCombat.buffs.push({ type: 'dodge', value: 2, end: NOW + 10000 });
  assert.equal(body.stats().DODGE, .6);
  sword.s.talent.vanKhi = 1e9; assert.equal(sword.stats().CRIT, .75);
});

test('mô tả Đầu Cốt, Trấn và Tật khớp hiệu lực sinh tồn đang có trong trò chơi', () => {
  for (const [system, id, effect, description] of [
    ['the', 'head', 'Phòng thủ +0,3%', /phòng thủ/], ['the', 'rune_head', 'Sinh lực tối đa +0,2%', /sinh lực/],
    ['the', 'rune_right_leg', 'Né tránh +0,15 điểm phần trăm', /thân pháp.*né tránh/],
    ['kiem', 'rune_tat', 'Né tránh +0,15 điểm phần trăm', /thân pháp.*né tránh/]
  ]) {
    const track = make(system).cultivationInfo().tracks.find(t => t.id === id);
    assert.equal(track.nextEffect, effect); assert.match(track.description, description);
  }
});

function fighting(mode) {
  const g = make('kiem'); upgrade(g, 'kiem', 'rune_pha'); upgrade(g, 'kiem', 'rune_tram');
  const enemy = { name: 'Mộc Nhân', kind: 'thường', HP: 10000, maxHp: 10000, ATK: 2, atk: 2, DEF: 80, def: 80,
    CRIT: 0, crit: 0, CRIT_DMG: 1.5, critDmg: 1.5, DODGE: 0, dodge: 0, element: -1, boss: false, id: '', skill: '' };
  g.affinity = () => 0; g.battleElemental = () => 1;
  if (mode === 'explore') {
    g.battleEnemy = () => enemy;
    const event = { kind: 'monster', name: enemy.name, start: NOW, end: NOW + 600000, cleared: false, choice: 0 };
    g.s.exploration.active = event; g.startBattle(event, NOW).intent = 'light';
  } else if (mode === 'dungeon') {
    g.runEnemy = () => enemy; g.enterDungeon({ id: H.DUNGEONS[0].id }, NOW); g.s.dungeon.run.intent = 'light';
  } else { g.enemy = () => enemy; g.s.enemyHp = enemy.HP; }
  const book = g.s.activeManuals.find(code => H.MANUALS.skillOf(H.item(code))?.kind === 'attack');
  assert.ok(book);
  let i = 0; g.rng = () => [.99, 0, .99, .99][i++] ?? .99;
  return { g, book };
}

for (const mode of ['explore', 'dungeon', 'legacy']) test(mode + ': Phá và Trảm tăng sát thương đòn thường và công pháp thật', () => {
  for (const action of ['attack', 'manual']) {
    const { g, book } = fighting(mode), st = g.stats();
    const multiplier = action === 'manual' ? H.MANUALS.attackMultiplier(H.MANUALS.skillOf(H.item(book)), g.manualPower(book)) : 1;
    const payload = { action, ...(action === 'manual' ? { code: book } : {}) };
    const out = mode === 'explore' ? g.battleAct(payload, NOW) : mode === 'dungeon' ? g.dungeonAct(payload, NOW)
      : action === 'manual' ? g.castManual({ code: book }, NOW) : g._strike(1, NOW, true);
    close(out.dealt ?? out.damage, rawHit(st.ATK, 80, multiplier, .003) * 1.505, action);
  }
});

test('xuyên thủ kiếm văn cộng với xuyên thủ công pháp nhưng tổng không vượt 100%', () => {
  const g = make('kiem'); upgrade(g, 'kiem', 'rune_pha'); const st = g.stats();
  close(g.combatAttack(st, { DEF: 80 }, 1, false, { penetration: .1 }).damage, rawHit(st.ATK, 80, 1, .103));
  close(g.combatAttack(st, { DEF: 80 }, 1, false, { penetration: 2 }).damage, st.ATK);
});

function currentFight(system, mode, track) {
  const g = make(system), hp = g.stats().HP;
  if (track) upgrade(g, system, track);
  g.s.hp = hp * .6;
  if (mode === 'explore') {
    const event = { kind: 'monster', name: g.enemy().name, start: NOW, end: NOW + 600000, cleared: false, choice: 0 };
    g.s.exploration.active = event; g.startBattle(event, NOW).intent = 'light';
    assert.ok(g.battleEnemy().designId, 'the battle uses a currently shipped enemy');
  } else {
    g.enterDungeon({ id: H.DUNGEONS[0].id }, NOW); g.s.dungeon.run.intent = 'light';
  }
  return g;
}
function currentAct(g, mode, action, values) {
  let i = 0; g.rng = () => values[i++] ?? .99;
  return C.execute(g, { type: mode === 'explore' ? 'battleAct' : 'dungeonAct', payload: { action } }, NOW);
}

for (const mode of ['explore', 'dungeon']) {
  for (const [system, track, action, key, lower = false, values = [.99, .99, .99, .99]] of [
    ['kiem', 'rune_phong', 'attack', 'dealt'], ['kiem', 'rune_pha', 'attack', 'dealt'],
    ['kiem', 'rune_tat', 'attack', 'taken', true, [.99, .99, .00075, .99]],
    ['kiem', 'rune_tram', 'attack', 'dealt', false, [.99, 0, .99, .99]],
    ['kiem', 'rune_sat', 'attack', 'dealt', false, [.99, .0505, .99, .99]],
    ['the', 'head', 'attack', 'taken', true], ['the', 'right_arm', 'attack', 'dealt'],
    ['the', 'left_leg', 'attack', 'taken', true, [.99, .99, .00075, .99]],
    ['the', 'rune_head', 'heal', 'healed'], ['the', 'rune_torso', 'heal', 'healed'],
    ['the', 'rune_left_arm', 'attack', 'taken', true], ['the', 'rune_right_arm', 'attack', 'dealt'],
    ['the', 'rune_left_leg', 'attack', 'taken', true, [.99, .99, .0005, .99]],
    ['the', 'rune_right_leg', 'attack', 'taken', true, [.99, .99, .00075, .99]]
  ]) test(mode + ': mua ' + track + ' có lợi ích ngay trước đối thủ hiện hành', () => {
    const plain = currentFight(system, mode), trained = currentFight(system, mode, track);
    const before = currentAct(plain, mode, action, values), after = currentAct(trained, mode, action, values);
    assert.ok(lower ? after[key] < before[key] : after[key] > before[key], `${track}: ${key} ${before[key]} → ${after[key]}`);
    if (track === 'rune_tat' || track === 'rune_right_leg') {
      assert.equal(after.taken, 0); assert.equal(trained.stats().SPD, plain.stats().SPD);
    }
  });
}

function seeded(seed) {
  let value = seed >>> 0;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}

// Snapshot trước hệ thuộc tính giữ nguyên RNG cũ; chuyến mới có né/bạo/liên kích của boss.
const legacyDungeonSnapshot = snapshot => {
  for (const key of ['ACCURACY', 'CRIT_RESIST', 'COMBO_RESIST', 'COMBO_CHANCE', 'COMBO_DMG']) delete snapshot.stats[key];
  return snapshot;
};
// Mỗi hạt đặt đúng phiên bản công thức sát ranh giới số đòn; một lần mua tiết kiệm một đòn phản kích.
for (const legacy of [true, false]) for (const [track, seed] of legacy ? [['rune_pha', 209], ['rune_tram', 229]] : [['rune_pha', 229], ['rune_tram', 25]]) test('bí cảnh tự động ' + (legacy ? 'snapshot cũ: ' : 'thuộc tính mới: ') + track + ' thay đổi kết quả với cùng hạt ngẫu nhiên', () => {
  const plain = make('kiem'), trained = make('kiem'), d = H.DUNGEONS[0];
  upgrade(trained, 'kiem', track);
  const before = plain.startDungeon({ id: d.id }, NOW), after = trained.startDungeon({ id: d.id }, NOW);
  if (legacy) { legacyDungeonSnapshot(before); legacyDungeonSnapshot(after); }
  const a = plain.simulateDungeon(d, before, seeded(seed)), b = trained.simulateDungeon(d, after, seeded(seed));
  assert.equal(b.floors, a.floors); assert.ok(b.hp > a.hp, 'one paid rune must improve the existing dungeon result');
});

test('bí cảnh tự động giữ nguyên kết quả và số lần rút RNG khi chưa mua kiếm văn mới', () => {
  for (const [rootType, roll, hp, count] of [
    ['', .01, 49.01664801143104, 34], ['', .73, 36.54207230462153, 40],
    ['Hỗn Độn', .01, 94.76, 28], ['Hỗn Độn', .73, 53.00056938126514, 34]
  ]) {
    const g = make('kiem'), d = H.DUNGEONS[0]; g.s.rootType = rootType;
    const snapshot = legacyDungeonSnapshot(g.startDungeon({ id: d.id }, NOW));
    let calls = 0; const out = g.simulateDungeon(d, snapshot, () => { calls++; return roll; });
    assert.equal(out.floors, 5); close(out.hp, hp, 'unchanged dungeon health'); assert.equal(calls, count);
    const old = structuredClone(snapshot); delete old.cultivationCombat;
    calls = 0; assert.deepEqual(g.simulateDungeon(d, old, () => { calls++; return roll; }), out); assert.equal(calls, count);
  }
});

test('snapshot bí cảnh đóng băng kiếm văn, giữ sau lưu/tải và không đọc lại nhánh hoặc mức hiện tại', () => {
  const g = make('kiem'), d = H.DUNGEONS[0];
  upgrade(g, 'kiem', 'rune_pha'); upgrade(g, 'kiem', 'rune_tram');
  const snapshot = g.startDungeon({ id: d.id }, NOW);
  assert.deepEqual(snapshot.cultivationCombat, { penetration: .003, critDamage: .005 });
  const before = structuredClone(g.s), saved = H.normalize(before, NOW), loaded = new H.Game(saved);
  assert.deepEqual(saved.dungeon.active.cultivationCombat, snapshot.cultivationCombat);
  const result = g.simulateDungeon(d, snapshot, seeded(229));
  const plain = make('kiem'), old = plain.startDungeon({ id: d.id }, NOW);
  assert.ok(result.hp > plain.simulateDungeon(d, old, seeded(229)).hp, 'this seed observes the captured rune benefit');
  assert.deepEqual(loaded.simulateDungeon(d, saved.dungeon.active, seeded(229)), result);
  g.s.cultivation.kiem.rune_pha = 20; g.s.cultivation.kiem.rune_tram = 20; g.s.branch = 'dan';
  assert.deepEqual(g.simulateDungeon(d, snapshot, seeded(229)), result);
  assert.deepEqual(snapshot, before.dungeon.active);
});

test('chuẩn hóa snapshot chỉ giữ hai trợ lực kiếm văn hữu hạn, có trần và thuộc tính riêng', () => {
  const g = make('kiem'), d = H.DUNGEONS[0]; g.startDungeon({ id: d.id }, NOW);
  for (const [raw, expected] of [
    [{ penetration: Infinity, critDamage: NaN, attack: 100 }, { penetration: 0, critDamage: 0 }],
    [{ penetration: -3, critDamage: '5' }, { penetration: 0, critDamage: 0 }],
    [{ penetration: 20, critDamage: 20 }, { penetration: 1, critDamage: 8.5 }],
    [Object.create({ penetration: .5, critDamage: 5 }), { penetration: 0, critDamage: 0 }]
  ]) {
    g.s.dungeon.active.cultivationCombat = raw;
    const state = H.normalize(g.s, NOW);
    assert.deepEqual(state.dungeon.active.cultivationCombat, expected);
    assert.deepEqual(H.normalize(state, NOW).dungeon.active.cultivationCombat, expected);
  }
  delete g.s.dungeon.active.cultivationCombat;
  assert.deepEqual(H.normalize(g.s, NOW).dungeon.active.cultivationCombat, { penetration: 0, critDamage: 0 });
});

test('mô phỏng snapshot Thể dùng hồ sơ đã chụp, không nhận xuyên thủ kiếm văn từ nhân vật hiện tại', () => {
  const body = make('the', 'ba_the'), sword = make('kiem'), d = H.DUNGEONS[0];
  upgrade(sword, 'kiem', 'rune_pha'); upgrade(sword, 'kiem', 'rune_pha');
  const snapshot = body.startDungeon({ id: d.id }, NOW), result = body.simulateDungeon(d, snapshot, seeded(5678));
  assert.deepEqual(sword.simulateDungeon(d, snapshot, seeded(5678)), result);
  const old = structuredClone(snapshot); delete old.cultivationCombat;
  assert.deepEqual(sword.simulateDungeon(d, old, seeded(5678)), result);
  const loaded = H.normalize(body.s, NOW);
  assert.deepEqual(sword.simulateDungeon(d, loaded.dungeon.active, seeded(5678)), result);
});
