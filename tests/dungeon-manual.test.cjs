/* Bí cảnh tương tác: công pháp ngoại tu là chiêu chính (tốn linh lực, hồi chiêu theo lượt, chiêu tấn công tốn thể lực). */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const STARTERS = (g => g.PATHS[g.DEFAULT_PATH].starter)(require('../engine/game.js')); /* công pháp khởi đầu của đạo lộ mặc định */
const H = require('../engine/game.js');
const M = H.MANUALS;

const NOW = 1800000000000;
const profile = { name: 'Lý Vô Kỵ', gender: 'nam', age: 18, race: 'pham', roots: [72, 61, 45, 44, 33], rootType: 'Song', talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, destiny: 'exp' };
const books = H.ITEMS.filter(x => x.kind === 'BT' && M.school(x) === 'ngoai' && !x.designOnly);
const attackBook = books.find(x => M.skillOf(x)?.kind === 'attack' && !STARTERS.includes(x.code));

function inRun(code) {
  const g = new H.Game(H.createCharacter(profile, NOW, () => 0), () => 0);
  g.rng = () => .5;
  g.s.hp = g.stats(NOW).HP; g.s.mp = g.maxMp();
  if(code) {g.add(code);g.learn({code},NOW);}
  g.enterDungeon({ id: H.DUNGEONS[0].id }, NOW);
  return g;
}
const equip = (g, code) => { g.add(code); g.learn({ code }, NOW); };

test('công pháp tấn công trong bí cảnh: trừ linh lực và thể lực, đặt hồi chiêu, gây sát thương', () => {
  const g = inRun(attackBook.code);
  const run = g.s.dungeon.run, mp0 = g.s.mp, sta0 = run.sta, hp0 = run.enemyHp;
  const out = g.dungeonAct({ action: 'manual', code: attackBook.code }, NOW);
  assert.ok(g.s.mp < mp0, 'tốn linh lực');
  assert.equal(sta0 - run.sta, H.DUNGEON_RUN.attack - H.DUNGEON_RUN.passiveGain, 'tốn thể lực như một đòn thường rồi hồi theo lượt');
  assert.ok(out.dealt > 0 && run.enemyHp < hp0);
  assert.ok(run.cd['m:' + attackBook.code] > 0, 'đã đặt hồi chiêu');
});

test('hồi chiêu giảm mỗi lượt và dùng lại khi còn hồi thì bị từ chối', () => {
  const g = inRun(attackBook.code);
  g.dungeonAct({ action: 'manual', code: attackBook.code }, NOW);
  const left = g.s.dungeon.run.cd['m:' + attackBook.code];
  assert.throws(() => g.dungeonAct({ action: 'manual', code: attackBook.code }, NOW), /hồi/);
  g.s.hp = g.stats(NOW).HP;
  g.dungeonAct({ action: 'guard' }, NOW);
  assert.equal(g.s.dungeon.run.cd['m:' + attackBook.code], left - 1);
});

test('công pháp chưa đặt vào ô hoặc thiếu linh lực thì bị từ chối, không đổi trạng thái', () => {
  const g = inRun();
  assert.throws(() => g.dungeonAct({ action: 'manual', code: attackBook.code }, NOW), /đặt công pháp/);
  const prepared = inRun(attackBook.code);
  g.s.learned = prepared.s.learned; g.s.activeManuals = prepared.s.activeManuals;
  g.s.mp = 0;
  const before = JSON.stringify(g.s.dungeon.run);
  assert.throws(() => g.dungeonAct({ action: 'manual', code: attackBook.code }, NOW), /Linh lực/);
  assert.equal(JSON.stringify(g.s.dungeon.run), before);
});

test('chiêu tấn công cần đủ thể lực, thiếu thì từ chối', () => {
  const g = inRun(attackBook.code);
  g.s.dungeon.run.sta = H.DUNGEON_RUN.attack - 1;
  assert.throws(() => g.dungeonAct({ action: 'manual', code: attackBook.code }, NOW), /thể lực/);
});

test('bí cảnh: pháp bảo kích hoạt cho hộ thuẫn và có hồi chiêu', () => {
  const code = H.ITEMS.find(x => H.DESIGN.effects[x.code]?.['điều kiện kích hoạt'] === 'khi kích hoạt' && H.DESIGN.effects[x.code]['hiệu ứng'] === 'giáp ảo')?.code;
  assert.ok(code, 'có pháp bảo giáp ảo trong dữ liệu');
  const g = inRun(); g.add(code); g.s.equipment.push(code);
  const run = g.s.dungeon.run;
  g.dungeonAct({ action: 'artifact', code }, NOW);
  assert.ok(run.cd['a:' + code] > 0, 'đã đặt hồi chiêu');
  assert.ok(g.s.dungeon.run.log.some(t => /hộ thuẫn/.test(t)));
  assert.throws(() => g.dungeonAct({ action: 'artifact', code }, NOW), /hồi/);
  assert.throws(() => g.dungeonAct({ action: 'artifact', code: 'KHONG-CO' }, NOW), /không có kỹ năng/);
});

test('bí cảnh: đan hồi phục dùng được, đan khác bị từ chối', () => {
  const pill = H.ITEMS.find(x => x.kind === 'PILL' && x.effect === 'HOI_HP' && x.tier <= 1);
  assert.ok(pill, 'có đan hồi sinh lực');
  const g = inRun(); g.add(pill.code, 1);
  g.s.hp = g.stats(NOW).HP * .3;
  const hp0 = g.s.hp;
  g.dungeonAct({ action: 'item', code: pill.code }, NOW);
  assert.ok(g.s.hp > hp0 - 1, 'sinh lực không giảm sau khi uống đan (trừ đòn địch)');
  assert.equal(g.count(pill.code), 0, 'đan bị tiêu hao');
  const other = H.ITEMS.find(x => x.kind === 'PILL' && x.effect === 'CHIEN_DAU');
  if (other) { g.add(other.code, 1); assert.throws(() => g.dungeonAct({ action: 'item', code: other.code }, NOW), /đan hồi phục/); }
});
