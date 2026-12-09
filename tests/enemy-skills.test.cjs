'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const NOW = 1800000000000;
function fight(kind = 'boss', zone = 0) {
  const g = new H.Game(H.create(NOW), () => .99);
  g.s.created = true; g.s.zone = zone; g.s.enemyKind = kind;
  g.s.hp = g.stats().HP; g.s.mp = g.maxMp();
  const e = { kind: 'monster', name: g.enemy().name, start: NOW, end: NOW + 600000, choice: 0, cleared: false };
  g.s.exploration = { active: e };
  const b = g.startBattle(e, NOW);
  return { g, b: b || e.battle, e };
}
test('hồ sơ bao phủ toàn bộ loài và thủ lĩnh bí cảnh với chiêu có cách đối phó', () => {
  assert.ok(H.ENEMIES, 'có dữ liệu hồ sơ có cấu trúc');
  for (const [id, name] of Object.entries(H.ENEMY_ART_NAMES)) {
    const p = H.ENEMIES.profiles[id];
    assert.equal(p?.name, name, id);
    assert.ok(p.lore && p.habitat && p.role);
    assert.ok(p.skills.length >= 2);
    for (const k of p.skills) assert.ok(k.counter && k.telegraph && k.multiplier > 0 && k.cost >= 0 && k.cooldown >= 0);
  }
  const g = fight().g;
  for (const d of H.DUNGEONS) {
    const enemy = g.runEnemy(d, d.floors);
    assert.equal(H.ENEMIES.profiles[enemy.profileId]?.name, d.boss, d.id);
  }
});
test('chiêu đã báo giữ nguyên khi máu boss vượt ngưỡng; chiêu sau mới đổi giai đoạn', () => {
  const { g, b } = fight();
  assert.ok(b.enemyAI, 'trận có trạng thái AI');
  const enemy = g.battleEnemy(), before = g.enemyMove(b, enemy);
  b.enemyHp = b.enemyMax * .18;
  assert.equal(g.enemyMove(b, enemy).id, before.id);
  assert.equal(b.enemyAI.phase, 0);
  g.enemyTurnEnd(b, enemy, before, true);
  assert.equal(b.enemyAI.phase, 2);
  assert.equal(g.enemyMove(b, enemy).unlockPhase, 2);
});
test('yêu khí và hồi chiêu giới hạn việc dùng thần thông; bị khống chế không tiêu khí', () => {
  const { g, b } = fight(); const enemy = g.battleEnemy();
  const basic = g.enemyMove(b, enemy);
  g.enemyTurnEnd(b, enemy, basic, true);
  const skill = g.enemyMove(b, enemy);
  assert.ok(skill.cost > 0);
  const mp = b.enemyAI.mp;
  g.enemyTurnEnd(b, enemy, skill, false);
  assert.equal(b.enemyAI.mp, Math.min(100, mp + 12));
  assert.equal(b.enemyAI.cooldowns[skill.id] || 0, 0);
  const again = g.enemyMove(b, enemy);
  g.enemyTurnEnd(b, enemy, again, true);
  assert.ok(b.enemyAI.mp < 100);
  assert.ok(b.enemyAI.cooldowns[again.id] > 0);
  assert.notEqual(g.enemyMove(b, enemy).id, again.id);
});
test('thủ thế chặn độc kèm chiêu, không cộng dồn độc cùng nguồn', () => {
  const { g, b } = fight('thường', 4), enemy = g.battleEnemy();
  const skill = H.ENEMIES.profiles[enemy.profileId].skills[1];
  assert.equal(skill.effect.type, 'poison');
  b.guard = true;
  g.enemyMoveEffect(b, enemy, skill, 20, NOW);
  assert.equal(b.statuses.length, 0);
  b.guard = false;
  g.enemyMoveEffect(b, enemy, skill, 20, NOW);
  g.enemyMoveEffect(b, enemy, skill, 20, NOW);
  assert.equal(b.statuses.length, 1);
  assert.equal(b.statuses[0].turns, 2);
});
test('lưu/tải giữ chiêu đã báo, yêu khí và hồi chiêu; save cũ vẫn đánh tiếp', () => {
  const { g, b } = fight(); const enemy = g.battleEnemy();
  g.enemyTurnEnd(b, enemy, g.enemyMove(b, enemy), true);
  const loaded = H.normalize(structuredClone(g.s), NOW);
  assert.deepEqual(loaded.exploration.active.battle.enemyAI, b.enemyAI);
  delete b.enemyAI;
  assert.doesNotThrow(() => g.battleAct({ action: 'guard' }, NOW));
  assert.ok(b.enemyAI);
});
test('sang tầng bí cảnh đặt lại AI của đối thủ ở cả đường vật phẩm mới và cũ', () => {
  for (const modern of [false, true]) {
    const { g } = fight();
    g.s.exploration.active = null;
    g.enterDungeon({ id: 'moc' }, NOW);
    const b = g.s.dungeon.run;
    assert.ok(b.enemyAI);
    b.enemyAI.mp = 1; b.enemyAI.cooldowns.garbage = 99;
    b.enemyHp = 1;
    if (modern) g.s.itemSystem.prepared = true;
    g.dungeonAct({ action: 'attack' }, NOW);
    assert.equal(b.floor, 2);
    assert.equal(b.enemyAI.mp, 100);
    assert.deepEqual(b.enemyAI.cooldowns, {});
    assert.equal(g.enemyMove(b, g.runEnemy(H.DUNGEONS[0], 2)).cost, 0);
  }
});
