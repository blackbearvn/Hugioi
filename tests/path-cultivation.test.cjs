/* Đạo thân bồi dưỡng hệ riêng: chi phí và hiệu lực do máy chủ quyết định. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const { setup } = require('./helpers/play.js');
const NOW = 1_800_000_000_000;
const make = (id = 'phap') => {
  const s = H.createCharacter({ name: 'Vân Lam', gender: 'nam', age: 18, race: 'pham',
    talent: { ngoTinh: 8 }, path: id === 'the' ? 'the' : 'phap', branch: ['dan', 'kiem'].includes(id) ? id : '' }, NOW, () => .5);
  return new H.Game(s, () => .5);
};
const close = (a, b) => assert.ok(Math.abs(a - b) < Math.max(1, Math.abs(b)) * 1e-11, `${a} ≈ ${b}`);

test('mỗi đạo lộ nhận đúng hệ và nhân vật mới chưa có trợ lực', () => {
  for (const [id, name, verb, count] of [
    ['dan', 'Linh Hỏa', 'Tôi luyện', 3], ['kiem', 'Kiếm Linh', 'Tôi luyện', 8],
    ['phap', 'Đạo Ấn', 'Độ tinh xảo', 3], ['the', 'Linh Cốt', 'Tôi cốt', 12]
  ]) {
    const g = make(id), info = g.cultivationInfo();
    assert.equal(info.id, id); assert.equal(info.name, name); assert.equal(info.verb, verb); assert.equal(info.tracks.length, count);
    assert.ok(info.tracks.every(t => t.level === 0 && t.cap === 2 && t.max === 20));
    assert.ok(info.tracks.every(t => t.effect === 'Chưa tăng cường'));
    assert.ok(Object.values(g.cultivationBonuses()).every(v => v === 0));
    for (const definition of H.CULTIVATION.systems[id].tracks) {
      const track = info.tracks.find(t => t.id === definition.id);
      assert.ok(['temper', 'inscribe', 'refine'].includes(track.mode));
      for (const key of ['name', 'description', 'mode', 'glyph', 'part']) assert.equal(track[key], definition[key], definition.id + ' ' + key);
    }
    assert.ok(info.tracks.filter(t => !t.id.startsWith('rune_')).every(t => t.mode === (id === 'phap' ? 'refine' : 'temper')));
    for (const legacy of ['kiem', 'dan']) assert.equal(H.CULTIVATION.systemId({ path: legacy }), legacy);
  }
  assert.equal(new H.Game(H.create(NOW)).cultivationInfo(), null);
});

test('nâng một bậc thu đúng giá được báo và tăng hiệu lực thật của Đạo Ấn', () => {
  const g = make(), beforeMp = g.maxMp(), beforeAttack = g.stats().ATK, t = g.cultivationInfo().tracks[0], oldStone = g.s.stone;
  const out = C.execute(g, { type: 'upgradeCultivation', payload: { system: 'phap', track: t.id } }, NOW);
  assert.equal(g.s.stone, oldStone - t.cost); assert.equal(out.level, 1); assert.equal(g.s.cultivation.phap[t.id], 1);
  close(g.stats().ATK / beforeAttack, 1.01); assert.equal(g.maxMp(), beforeMp);
  C.execute(g, { type: 'upgradeCultivation', payload: { system: 'phap', track: 'power' } }, NOW);
  close(g.maxMp() / beforeMp, 1.01);
});

test('không đủ tiền, quá trần, sai hệ, sai track và payload giả đều không mất tiến độ', () => {
  const g = make('dan');
  for (const payload of [{ system: 'phap', track: 'script' }, { system: 'dan', track: 'script' },
    { system: '__proto__', track: 'fire' }, { system: 'dan', track: '__proto__' },
    { system: 'dan', track: 'fire', cost: 0 }]) {
    const before = structuredClone(g.s);
    assert.throws(() => C.execute(g, { type: 'upgradeCultivation', payload }, NOW));
    assert.deepEqual(g.s, before);
  }
  g.s.stone = 0;
  let before = structuredClone(g.s);
  assert.throws(() => g.upgradeCultivation({ system: 'dan', track: 'fire' }, NOW), /đủ/);
  assert.deepEqual(g.s, before);
  g.s.stone = 1e12; g.s.cultivation.dan.fire = 2; before = structuredClone(g.s);
  assert.throws(() => g.upgradeCultivation({ system: 'dan', track: 'fire' }, NOW), /cảnh giới/);
  assert.deepEqual(g.s, before);
  g.s.realm = 13; g.s.cultivation.dan.fire = 20; before = structuredClone(g.s);
  assert.throws(() => g.upgradeCultivation({ system: 'dan', track: 'fire' }, NOW), /viên mãn/);
  assert.deepEqual(g.s, before);
});

test('luật khóa hoạt động áp dụng cả lệnh trực tiếp và lệnh qua giao thức', () => {
  const g = make(); g.s.retreat.active = { end: NOW + 10000 };
  const before = structuredClone(g.s), payload = { system: 'phap', track: 'script' };
  assert.throws(() => g.upgradeCultivation(payload, NOW), /bế quan/);
  assert.throws(() => C.execute(g, { type: 'upgradeCultivation', payload }, NOW), /bế quan/);
  assert.deepEqual(g.s, before);
  const raw = new H.Game(H.create(NOW));
  assert.throws(() => raw.upgradeCultivation(payload, NOW), /Chưa tạo/);
});

test('Linh Hỏa tăng thành đan và hồi phục; không vượt trần thành công 95%', () => {
  const g = make('dan'), rate = g.rate(), heal = g.healPower(), chance = g.craftChance(0);
  g.s.cultivation.dan = { fire: 2, control: 2, nurture: 2 };
  close(g.craftChance(0), chance + .005); close(g.rate() / rate, 1.01); close(g.healPower(), heal + .01);
  g.s.alchemySkill = 15; g.s.cultivation.dan.fire = 20;
  assert.equal(g.craftChance(0), .95);
});

test('Kiếm Linh tăng công kích và bạo kích; Linh Cốt giữ trợ lực sinh lực và phòng thủ cũ', () => {
  const sword = make('kiem'), base = sword.stats(), swordRate = sword.rate();
  sword.s.cultivation.kiem = { edge: 2, heart: 2, resonance: 2 };
  close(sword.stats().ATK / base.ATK, 1.02); close(sword.stats().CRIT, base.CRIT + .004); close(sword.rate() / swordRate, 1.01);
  const body = make('the'), before = body.stats(), bodyRate = body.rate();
  body.s.cultivation.the = { blood: 2, guard: 2, circulation: 2 };
  close(body.stats().HP / before.HP, 1.02); close(body.stats().DEF / before.DEF, 1.02); close(body.rate() / bodyRate, 1.01);
  assert.equal(body.stats().ATK, before.ATK);
});

test('đổi nhánh bảo toàn các hệ đã luyện, chỉ hệ hiện tại phát huy hiệu lực', () => {
  const g = make('dan'); g.s.realm = 2; g.s.stone = 1e9;
  g.upgradeCultivation({ system: 'dan', track: 'fire' }, NOW);
  g.s.cultivation.kiem.edge = 2;
  g.s.cultivation.kiem.rune_tat = 2;
  g.s.cultivation.the.rune_right_arm = 1;
  const stored = structuredClone(g.s.cultivation);
  g.switchBranch({ branch: 'kiem' }, NOW);
  assert.equal(g.cultivationInfo().id, 'kiem'); assert.equal(g.cultivationBonuses().alchemyChance, 0); close(g.cultivationBonuses().attack, .02);
  close(g.cultivationBonuses().dodge, .003);
  assert.deepEqual(g.s.cultivation, stored);
  const persisted = H.normalize(g.s, NOW); assert.deepEqual(persisted.cultivation, stored);
  const loaded = new H.Game(persisted);
  assert.equal(loaded.cultivationInfo().id, 'kiem');
  g.s.branchChangedAt = 0; g.switchBranch({ branch: 'dan' }, NOW + 1);
  close(g.cultivationBonuses().alchemyChance, .0025); assert.equal(g.cultivationBonuses().attack, 0);
  assert.equal(g.cultivationBonuses().dodge, 0); assert.deepEqual(g.s.cultivation, stored);
});

test('bản lưu cũ mặc định bằng không; giới hạn mức và loại bỏ khóa giả, giá trị không hữu hạn', () => {
  const old = make().s; delete old.cultivation;
  assert.ok(Object.values(H.normalize(old, NOW).cultivation).every(s => Object.values(s).every(v => v === 0)));
  const raw = make().s;
  raw.cultivation = JSON.parse('{"dan":{"fire":999,"control":-3,"nurture":"8","__proto__":{"polluted":true}},"kiem":{"edge":3.9,"heart":null,"resonance":5},"unknown":{"x":20}}');
  Object.assign(raw.cultivation.kiem, { rune_phong: 3.9, rune_pha: Infinity, rune_tat: -2, rune_tram: 999, rune_sat: '6' });
  raw.cultivation.phap = { script: Infinity, power: NaN, focus: 2 };
  raw.cultivation.the = Object.create({ blood: 20, head: 20, rune_head: 20, rune_right_leg: 20 });
  const state = H.normalize(raw, NOW);
  assert.deepEqual(state.cultivation.dan, { fire: 20, control: 0, nurture: 0 });
  assert.deepEqual(state.cultivation.kiem, { edge: 3, heart: 0, resonance: 5,
    rune_phong: 3, rune_pha: 0, rune_tat: 0, rune_tram: 20, rune_sat: 0 });
  assert.deepEqual(state.cultivation.phap, { script: 0, power: 0, focus: 2 });
  assert.deepEqual(state.cultivation.the, { head: 0, blood: 0, guard: 0, right_arm: 0, left_leg: 0, circulation: 0,
    rune_head: 0, rune_torso: 0, rune_left_arm: 0, rune_right_arm: 0, rune_left_leg: 0, rune_right_leg: 0 });
  assert.equal(Object.hasOwn(state.cultivation, 'unknown'), false); assert.equal({}.polluted, undefined);
  assert.deepEqual(H.normalize(state, NOW).cultivation, state.cultivation);
});

for (const [system, selected] of [['dan', 'fire'], ['kiem', 'rune_pha'], ['the', 'rune_right_leg']]) {
  test(system + ': retry cùng request chỉ thu linh thạch một lần và tiến độ còn sau tải lại', async () => {
    const t = await setup(); await t.create('Vân Lam', { path: system === 'the' ? 'the' : 'phap', branch: system === 'the' ? '' : system });
    const first = await t.state(), info = new H.Game(first).cultivationInfo(), track = info.tracks.find(t => t.id === selected);
    assert.ok(track, 'server offers the selected persistent track');
    const command = { protocolVersion: C.VERSION, requestId: 'cultivate-once-001', expectedRevision: t.rev,
      type: 'upgradeCultivation', payload: { system: info.id, track: track.id } };
    const a = await t.service.command(t.owner, t.id, command), b = await t.service.command(t.owner, t.id, command);
    assert.equal(b.revision, a.revision);
    const loaded = await t.state();
    assert.equal(loaded.stone, first.stone - track.cost); assert.equal(loaded.cultivation[system][selected], 1);
    assert.deepEqual(H.normalize(loaded, NOW).cultivation, loaded.cultivation);
  });
}
