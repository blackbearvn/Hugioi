'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const NOW = 1_800_000_000_000;
const make = (path = 'phap', realm = 0, stage = 1) => {
  const g = new H.Game(H.createCharacter({
    name: 'Vân Lam', gender: 'nam', age: 18, race: 'pham',
    roots: [72, 61, 45, 44, 33], rootType: 'Song',
    talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 },
    path: ['dan', 'kiem'].includes(path) ? 'phap' : path, branch: ['dan', 'kiem'].includes(path) ? path : ''
  }, NOW, () => .99), () => .99);
  Object.assign(g.s, { realm, stage, zone: realm, auto: false });
  g.s.hp = g.stats().HP; g.s.mp = g.maxMp();
  return g;
};
const battle = g => {
  g.s.enemyKind = 'boss';
  const e = { kind: 'monster', name: 'Đối thủ', start: NOW, end: NOW + 600_000, choice: 0 };
  g.s.exploration.active = e;
  return g.startBattle(e, NOW);
};
const equipManual = (g, code) => { g.add(code); g.learn({ code }, NOW); };
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * 1e-10, `${actual} ≠ ${expected}`);

test('Thể Hậu kỳ còn giữ ưu thế sinh tồn ở cùng tiến độ nội dung', () => {
  for (const [realm, commonStage] of [[0, 13], [2, 4], [4, 4], [11, 4]]) {
    const body = make('the', realm, 3).stats(), mage = make('phap', realm, commonStage).stats();
    const sword = make('kiem', realm, commonStage).stats();
    assert.ok(body.HP > mage.HP * 1.25, 'Thể phải nhiều máu ở bậc ' + realm);
    assert.ok(body.DEF > mage.DEF * 1.15, 'Thể phải nhiều thủ ở bậc ' + realm);
    assert.ok(body.ATK < sword.ATK, 'Kiếm giữ ưu thế công kích ở bậc ' + realm);
  }
});

test('quái của Thể dùng cùng tầng nội dung với các đạo lộ khác', () => {
  for (const [realm, bodyStage, commonStage] of [[0, 2, 7], [0, 3, 13], [2, 2, 3], [2, 3, 4], [11, 3, 4]]) {
    const body = make('the', realm, bodyStage), mage = make('phap', realm, commonStage);
    for (const g of [body, mage]) g.s.enemyKind = 'boss';
    for (const field of ['HP', 'ATK', 'DEF']) near(body.enemy()[field], mage.enemy()[field]);
    for (const field of ['maxHp', 'atk', 'def']) near(body.battleEnemy()[field], mage.battleEnemy()[field]);
  }
});

test('Kiếm đổi máu và thủ lấy công kích; Pháp có linh lực và hiệu suất thi triển', () => {
  const sword = make('kiem'), mage = make('phap'), a = sword.stats(), b = mage.stats();
  assert.ok(a.ATK > b.ATK * 1.1);
  assert.ok(a.HP < b.HP && a.DEF < b.DEF);
  assert.ok(mage.maxMp() > sword.maxMp() * 1.2);
  for (const g of [sword, mage]) equipManual(g, 'BT-002');
  const cost = g => { const max = g.maxMp(); g.battleManual(battle(g), 'BT-002'); return (max - g.s.mp) / max; };
  assert.ok(cost(mage) < cost(sword) * .95);
});

test('Đan đổi một phần công kích lấy hồi phục, không là nâng cấp miễn phí của Pháp', () => {
  const mage = make('phap'), dan = make('dan');
  assert.ok(dan.stats().ATK < mage.stats().ATK);
  assert.ok(dan.stats().HP > mage.stats().HP);
  assert.ok(dan.healPower() > mage.healPower());
});

for (const path of ['the', 'kiem', 'phap']) {
  test('công pháp starter vừa học đáng dùng hơn đòn thường ở trận trung tính: ' + path, () => {
    const g = make(path), basic = make(path), code = (g.branchDefinition()?.starter || H.PATHS[g.s.path].starter).find(c => H.MANUALS.skillOf(H.item(c)).kind === 'attack');
    const spell = g.battleManual(battle(g), code);
    battle(basic);
    const hit = basic.battleAct({ action: 'attack' }, NOW);
    assert.ok(spell.dealt > hit.dealt * 1.05, `${path}: ${spell.dealt} so với ${hit.dealt}`);
    assert.ok(g.s.mp < g.maxMp(), 'chiêu vẫn tiêu hao linh lực');
  });
}

function recover(path, mode, points = 0) {
  const g = make(path, 3, 3);
  g.s.acupoints.heal = points;
  equipManual(g, 'BT-CP-900');
  const artifact = H.ITEMS.find(x => x.kind === 'EQ' && H.DESIGN.effects[x.code]?.['hiệu ứng'] === 'hồi máu');
  if (mode.includes('artifact')) g.s.equipment = [artifact.code];
  const max = g.stats().HP;
  g.s.hp = max * .1; g.s.mp = g.maxMp();
  const before = g.s.hp;
  if (mode === 'passive') { g.advance(NOW + 1000, false); return (g.s.hp - before) / max; }
  if (mode === 'encounter') {
    const event = H.ENCOUNTERS.find(x => x.effect === 'heal');
    g.resolveEncounter(event, NOW);
    return (g.s.hp - before) / max;
  }
  if (mode === 'pill') {
    const pill = H.ITEMS.find(x => x.kind === 'PILL' && x.effect === 'HOI_HP' && x.tier === 3), key = pill.code + '@0';
    g.add(key);
    return g.battleUseItem({}, key).healed / max;
  }
  if (mode === 'inventory') {
    const pill = H.ITEMS.find(x => x.kind === 'PILL' && x.effect === 'HOI_HP' && x.tier === 3), key = pill.code + '@0';
    g.add(key); g.use({ code: key }, NOW);
    return (g.s.hp - before) / max;
  }
  if (mode === 'manual') return g.battleManual(battle(g), 'BT-CP-900').healed;
  if (mode === 'cast') { g.castManual({ code: 'BT-CP-900' }, NOW); return g.s.hp - before; }
  if (mode === 'skill') { g.skill({ index: 2 }, NOW); return (g.s.hp - before) / max; }
  if (mode === 'battle') { battle(g); return g.battleAct({ action: 'heal' }, NOW).healed / max; }
  if (mode === 'artifact') {
    g.activateArtifact({ code: artifact.code }, NOW); g.tickDefinedCombat(NOW + 6000);
    return g.s.hp - before;
  }
  if (mode === 'battle-artifact') {
    battle(g);
    const out = g.battleAct({ action: 'artifact', code: artifact.code }, NOW);
    return g.s.hp - before + out.taken;
  }
  const d = H.DUNGEONS.find(x => x.realm === 0);
  g.s.hp = max;
  g.enterDungeon({ id: d.id }, NOW);
  g.s.hp = before;
  const out = g.dungeonAct(mode === 'dungeon-manual' ? { action: 'manual', code: 'BT-CP-900' }
    : mode === 'dungeon-artifact' ? { action: 'artifact', code: artifact.code } : { action: 'heal' }, NOW);
  return mode === 'dungeon-artifact' ? g.s.hp - before + out.taken
    : mode === 'dungeon-manual' ? out.healed : out.healed / max;
}

for (const mode of ['pill', 'inventory', 'manual', 'cast', 'skill', 'battle', 'artifact', 'battle-artifact', 'dungeon', 'dungeon-manual', 'dungeon-artifact', 'passive', 'encounter']) {
  test('bonus Đan áp dụng đúng một lần khi hồi phục: ' + mode, () => {
    const plain = recover('phap', mode), dan = recover('dan', mode);
    assert.ok(plain > 0);
    near(dan / plain, 26 / 23); // Mộc +15%, Đan thêm 15 điểm phần trăm.
  });
}

test('khiếu Hồi của Thể tăng hiệu lực hồi phục ngoài phần HP tối đa', () => {
  near(recover('the', 'battle', 9) / recover('the', 'battle', 0), 124 / 115);
  near(recover('the', 'manual', 9) / recover('the', 'manual', 0), 124 / 115);
});

test('Ma kỹ Pháp có lợi ích sát thương bù lại chi phí và Tâm Ma', () => {
  const demon = make('phap', 2, 4), normal = make('phap', 2, 4);
  demon.enterDemon({ origin: 'demonic_manual' });
  const mind = demon.s.tamMa;
  battle(demon); battle(normal);
  const ma = demon.battleAct({ action: 'demon' }, NOW), power = normal.battleAct({ action: 'power' }, NOW);
  assert.ok(ma.dealt > power.dealt * 1.1);
  assert.ok(demon.s.mp / demon.maxMp() < normal.s.mp / normal.maxMp());
  assert.ok(demon.s.tamMa > mind);
});

test('CP nhận công pháp chiến đấu đang vận, có giới hạn và không cộng trùng', () => {
  const g = make('phap', 4, 4);
  g.s.activeManuals = [];
  const base = g.stats();
  for (const code of ['BT-018@4', 'BT-062@4', 'BT-066@4', 'BT-019@4']) equipManual(g, code);
  const geared = g.stats();
  assert.ok(geared.CP > base.CP * 1.02, 'đấu trường phải thấy công pháp đang vận');
  assert.ok(geared.CP <= base.CP * 1.20 + 1e-8, 'công pháp không lấn át ngân sách chỉ số');
  for (const stat of ['HP', 'ATK', 'DEF']) near(geared[stat], base[stat]);
  g.s.activeManuals.push(...g.s.activeManuals);
  near(g.stats().CP, geared.CP);
  g.s.activeManuals = [];
  near(g.stats().CP, base.CP);
});

test('bí tịch tốc tu và nghề không bị tính thành sát thương đấu trường', () => {
  const g = make('phap'); g.s.activeManuals = [];
  const before = g.stats().CP;
  equipManual(g, 'BT-001'); equipManual(g, 'BT-004');
  assert.ok(g.rate() > make('phap').rate());
  near(g.stats().CP, before);
});

test('ngân sách rèn Thể bám thời gian tích lũy đến mốc chung, kể cả bậc nhảy qua', () => {
  let bodyTime = 0, mageTime = 0;
  for (let realm = 0; realm <= 11; realm++) {
    if (H.BODY.SLOTS.includes(realm)) {
      if (realm > 0) {
        const ratio = bodyTime / mageTime;
        assert.ok(ratio >= .85 && ratio <= 1.20, `mở nội dung ${realm}: Thể/Pháp = ${ratio}`);
      }
      for (let stage = 1; stage <= 3; stage++) { const g = make('the', realm, stage); bodyTime += g.need() / g.rate(); }
    }
    for (let stage = 1; stage <= H.F.STAGES[realm]; stage++) { const g = make('phap', realm, stage); mageTime += g.need() / g.rate(); }
  }
});

test('ngân sách tuổi Thể đủ rèn tới đỉnh mỗi cảnh giới khi không gặp thất bại', () => {
  let age = 18;
  for (const realm of H.BODY.SLOTS) {
    for (let stage = 1; stage <= 3; stage++) {
      const g = make('the', realm, stage);
      age += g.need() / g.rate() * g.lifeInfo().pace;
      assert.ok(age < g.maxLife(), 'thọ nguyên cạn trước Hậu kỳ bậc ' + realm);
    }
  }
});

test('khiếu cuối game không làm Thể vừa kết liễu nhanh hơn Pháp vừa chịu đòn tốt hơn', () => {
  const { sample } = require('../tools/simulate-paths.cjs');
  for (const realm of [4, 7, 11]) {
    const mage = sample({ path: 'phap', realm }, 24), body = sample({ path: 'the', realm }, 24);
    assert.ok(body.win >= .85 && body.hp > mage.hp, 'Thể giữ khả năng sống sót ở bậc ' + realm);
    assert.ok(body.turns > mage.turns * 1.08, 'Thể cần đánh lâu hơn ở bậc ' + realm);
  }
});

test('bốn pháp bảo chung cuối game không vượt qua đánh đổi công kích và hình thái Thể', () => {
  const { make: built } = require('../tools/simulate-paths.cjs');
  const body = built('the', 11), mage = built('phap', 11), bareBody = body.stats(), bareMage = mage.stats();
  for (const g of [body, mage]) {
    for (const code of ['EQ-072@4', 'EQ-068@4', 'EQ-071@4', 'EQ-067@4']) { g.add(code); g.equip({ code }, NOW); }
    assert.equal(g.s.equipment.length, 4, 'dùng đúng bốn món hợp lệ qua luật trang bị');
  }
  const gearedBody = body.stats(), gearedMage = mage.stats();
  assert.ok(gearedBody.ATK < gearedMage.ATK * .8, 'Thể đủ khiếu vẫn đổi sát thương lấy sinh tồn khi mặc đồ');
  for (const stat of ['HP', 'ATK', 'DEF']) near(gearedBody[stat] / gearedMage[stat], bareBody[stat] / bareMage[stat]);
  for (const stat of ['CRIT', 'DODGE', 'STA']) near(gearedBody[stat], gearedMage[stat]);
});

test('hình thái Thể tác động nhất quán lên lợi tức trang bị với mọi loại linh căn', () => {
  for (const [rootType, roots, rootSub] of [
    ['Vô', [20, 20, 20, 20, 20], ''],
    ['Ngụy', [75, 75, 75, 75, 75], ''],
    ['Tứ hành', [75, 75, 75, 75, 25], ''],
    ['Tam hành', [75, 75, 75, 25, 25], ''],
    ['Song', [75, 75, 25, 25, 25], ''],
    ['Thiên', [75, 25, 25, 25, 25], ''],
    ['Dị', [25, 25, 75, 25, 25], 'bang'],
    ['Dị', [25, 25, 75, 25, 25], 'loi'],
    ['Dị', [25, 25, 75, 25, 25], 'phong'],
    ['Dị', [25, 75, 25, 25, 25], 'doc'],
    ['Hỗn Độn', [75, 75, 75, 75, 75], '']
  ]) {
    const body = make('the', 11, 3), mage = make('phap', 11, 4);
    for (const g of [body, mage]) Object.assign(g.s, { rootType, roots: [...roots], rootSub });
    const beforeBody = body.stats(), beforeMage = mage.stats();
    for (const g of [body, mage]) { g.add('EQ-072@4'); g.equip({ code: 'EQ-072@4' }, NOW); }
    const afterBody = body.stats(), afterMage = mage.stats();
    for (const stat of ['HP', 'ATK', 'DEF']) near(afterBody[stat] / afterMage[stat], beforeBody[stat] / beforeMage[stat]);
  }
});

test('bộ bốn pháp bảo Tuyệt không làm Thể vừa bền hơn vừa hạ boss nhanh vượt Pháp', () => {
  const { sample } = require('../tools/simulate-paths.cjs');
  for (const realm of [0, 4, 11]) {
    const mage = sample({ path: 'phap', realm, gear: true }, 32), body = sample({ path: 'the', realm, gear: true }, 32);
    assert.equal(body.equipment.length, 4);
    assert.deepEqual(body.equipment, mage.equipment, 'cùng ngân sách trang bị');
    assert.ok(body.win >= .85 && body.hp >= mage.hp, 'Thể giữ sinh tồn khi có trang bị ở bậc ' + realm);
    // Đồ mạnh có thể khiến cả hai kết liễu trong một lượt; chừa biên cho làm tròn
    // số lượt, né và bạo kích, thay vì ép một khoảng chênh lệch hẹp khi boss quá yếu.
    assert.ok(body.turns >= mage.turns * .9, 'Thể không được kết liễu nhanh vượt Pháp khi có trang bị ở bậc ' + realm);
  }
});
