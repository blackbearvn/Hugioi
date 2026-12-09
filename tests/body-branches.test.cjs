'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');

const NOW = 1_800_000_000_000;
const BODY_KEYS = ['kim_than', 'ba_the', 'huyen_anh', 'cuong_bao_chien_the'];
const profile = (branch = '') => ({
  name: 'Vân Thể', gender: 'nam', age: 18, race: 'pham', path: 'the', branch, talent: { canCot: 8 }
});
const make = (branch = '') => new H.Game(H.createCharacter(profile(branch), NOW, () => .5), () => .5);
const close = (a, b, label = '') => assert.ok(Math.abs(a - b) < 1e-9, `${label}: ${a} ≠ ${b}`);

test('Thể tu có đúng bốn nhánh chính và mỗi nhánh tạo được nhân vật', () => {
  assert.deepEqual(Object.keys(H.BODY_BRANCHES), BODY_KEYS);
  assert.deepEqual(BODY_KEYS.map(key => H.BODY_BRANCHES[key].name), ['Kim Thân', 'Bá Thể', 'Huyễn Ảnh', 'Cuồng Bạo Chiến Thể']);
  for (const branch of BODY_KEYS) {
    const g = make(branch);
    assert.equal(g.s.branch, branch);
    assert.ok(g.s.activeManuals.some(code => H.MANUALS.skillOf(H.item(code))?.kind === 'attack'));
  }
});

test('từ chối nhánh chéo, id giả, thể chất nguyên tố và nhánh Thể không nằm trong danh sách mới', () => {
  for (const branch of ['kiem', 'dan', 'constructor', '__proto__'])
    assert.throws(() => H.createCharacter(profile(branch), NOW, () => .5), /nhánh/i);
  assert.throws(() => H.createCharacter({ ...profile('kim_than'), bodyElement: 'loi' }, NOW, () => .5), /Thể tu/);
  assert.throws(() => H.createCharacter({ ...profile('ba_the'), path: 'phap' }, NOW, () => .5), /nhánh/i);
});

test('bản lưu cũ được quy về nhánh mới gần nhất và bỏ thể chất nguyên tố đã ngừng dùng', () => {
  for (const [oldBranch, newBranch] of Object.entries({ du_than: 'huyen_anh', huyet_the: 'cuong_bao_chien_the', linh_the: 'huyen_anh' })) {
    const raw = Object.assign(H.create(NOW), { created: true, path: 'the', branch: oldBranch, bodyElement: 'thach' });
    const saved = H.normalize(raw, NOW);
    assert.equal(saved.branch, newBranch);
    assert.equal(saved.bodyElement, '');
  }
});

test('các nhánh có hệ số chỉ số và vai trò riêng, không đổi tốc độ tu luyện hay chiến ý nền', () => {
  const base = make('').stats();
  const expected = {
    kim_than: [1.18, .90, 1.28, .90, 0, 0],
    ba_the: [1, 1.22, .90, .96, 0, .20],
    huyen_anh: [.92, 1.04, .92, 1.24, .10, 0],
    cuong_bao_chien_the: [1.15, 1.10, .95, 1, 0, 0]
  };
  for (const branch of BODY_KEYS) {
    const g = make(branch), st = g.stats();
    const [hp, atk, def, spd, dodge, critDamage] = expected[branch];
    for (const [key, factor] of [['HP', hp], ['ATK', atk], ['DEF', def], ['SPD', spd]]) close(st[key] / base[key], factor, branch + ' ' + key);
    close(st.DODGE - base.DODGE, dodge, branch + ' né tránh');
    close(st.CRIT_DMG - base.CRIT_DMG, critDamage, branch + ' bạo kích');
    assert.equal(g.need(), make('').need());
    assert.equal(g.rate(), make('').rate());
    assert.equal(g.maxMp(), make('').maxMp());
  }
});

test('Kim Thân giảm sát thương, Bá Thể xuyên thủ, Huyễn Ảnh liên kích, Cuồng Bạo tăng lực theo khí huyết đã mất', () => {
  const target = { DEF: 100, def: 100 };
  assert.equal(make('kim_than').bodyIncomingReduction(), .08);
  assert.equal(H.BODY_BRANCHES.ba_the.traits.penetration, .18);
  const illusion = make('huyen_anh'), illusionHit = illusion.combatAttack(illusion.stats(), target, 1, false, { rng: () => 0 });
  assert.ok(illusionHit.combo > 0);
  const rage = make('cuong_bao_chien_the'), st = rage.stats();
  const full = rage.combatAttack(st, target, 1, false, { hp: st.HP, rng: () => 1 });
  const wounded = rage.combatAttack(st, target, 1, false, { hp: st.HP / 2, rng: () => 1 });
  assert.ok(wounded.damage > full.damage);
  close(rage.bodyLifesteal(100, st.HP, st.HP / 2), Math.min(100 * .07 * rage.healPower(), st.HP * .02));
});

test('đổi nhánh chỉ chấp nhận bốn lựa chọn, thu phí và không cho quay về Thể thuần', () => {
  const g = make('kim_than');
  g.s.realm = 1; g.s.stone = 1e8; g.s.branchChangedAt = NOW - 86400001;
  const before = g.s.stone;
  const result = g.switchBranch({ branch: 'huyen_anh' }, NOW);
  assert.equal(result.branch, 'huyen_anh');
  assert.ok(g.s.stone < before);
  assert.throws(() => g.switchBranch({ branch: '' }, NOW + 172800000), /bốn nhánh/);
  assert.throws(() => g.switchBranch({ branch: 'linh_the' }, NOW + 172800000), /nhánh/i);
  assert.throws(() => g.switchBranch({ branch: 'ba_the', bodyElement: 'loi' }, NOW + 172800000), /nguyên tố/i);
  assert.deepEqual(C.validate({ type: 'switchBranch', payload: { branch: 'cuong_bao_chien_the' } }).payload,
    { branch: 'cuong_bao_chien_the' });
  for (const payload of [{ branch: 'linh_the' }, { branch: '', bodyElement: 'loi' }])
    assert.throws(() => C.validate({ type: 'switchBranch', payload }));
});
