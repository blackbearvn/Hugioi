/* Thể tu: ba tiểu cảnh giới, đột phá có ba mức thất bại, khiếu huyệt và Niết Bàn bảo mệnh. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const F = H.F;
const NOW = 1_800_000_000_000;
const profile = (path = 'the') => ({
  name: 'Vân Lam', gender: 'nam', age: 18, race: 'pham',
  roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, path
});
const game = (path = 'the', rng = () => 0) => new H.Game(H.createCharacter(profile(path), NOW, () => 0), rng);

test('Thể tu khởi đầu ở Luyện Bì Nhục Sơ kỳ và có ba tiểu cảnh giới', () => {
  const g = game();
  assert.equal(g.s.path, 'the');
  assert.equal(g.s.realm, 0);
  assert.equal(g.s.stage, 1);
  assert.equal(g.stageMax(), 3);
  assert.equal(g.realmLabel(), 'Luyện Bì Nhục · Sơ kỳ');
  assert.equal(F.body_of(3).name, 'Khai Khiếu Cảnh');
});

test('bậc nội dung dùng chung vẫn ánh xạ đúng sang tên Thể tu', () => {
  assert.equal(H.realmName(0, 'the'), 'Luyện Bì Nhục');
  assert.equal(H.realmName(5, 'the'), 'Khí Huyết Pháp Tướng');
  assert.equal(H.realmName(6, 'the'), 'Niết Bàn Bất Diệt');
  assert.equal(H.realmName(8, 'the'), 'Vô Cấu Đạo Thể');
  assert.equal(H.nextRealmName(3, 'the'), 'Ngọc Cốt Kim Thân');
  assert.equal(H.realmName(3), F.REALMS[3]);
});

test('Thể tu tự lên Trung kỳ khi khí huyết đầy, không cần bấm đột phá', () => {
  const g = game();
  g.s.qi = g.need();
  assert.equal(g.autoStage(), true);
  assert.equal(g.s.stage, 2);
  assert.equal(g.s.qi, 0);
});

test('đại cảnh giới Thể tu thành công đổi bậc và giữ tên riêng', () => {
  const g = game('the', () => 0);
  g.s.realm = 0; g.s.stage = 3; g.s.zone = 0; g.s.qi = g.need(); g.s.shield = 0; g.s.rootType = 'Kim';
  const r = g.breakthrough({}, NOW);
  assert.equal(r.success, true);
  assert.equal(g.s.realm, 1);
  assert.equal(g.s.stage, 1);
  assert.equal(g.realmLabel(), 'Dịch Cân Đoán Cốt · Sơ kỳ');
});

test('thất bại nhẹ mất khí huyết nhưng không trọng thương', () => {
  const g = game();
  g.s.realm = 4; g.s.stage = 3; g.s.qi = g.need(); g.s.hp = g.stats().HP;
  const r = g.bodyFail('light', NOW);
  assert.equal(r.died, false);
  assert.equal(g.s.bodyInjury, null);
  assert.ok(g.s.qi < g.need());
  assert.equal(g.s.pity, 1);
  g.s.qi = g.need();
  g.bodyFail('light', NOW);
  assert.equal(g.s.pity, 2);
});

test('thất bại nặng tạo trọng thương có thời hạn và giảm tốc rèn thân', () => {
  const g = game();
  g.s.realm = 4; g.s.stage = 3; g.s.qi = g.need(); g.s.hp = g.stats().HP;
  const before = g.rate();
  const r = g.bodyFail('heavy', NOW);
  assert.equal(r.tier, 'heavy');
  assert.ok(g.s.bodyInjury && g.s.bodyInjury.end > NOW);
  assert.ok(g.rate() < before);
});

test('đại bại chỉ chết theo xác suất, không chết chắc', () => {
  const safe = game('the', () => 0.999999);
  safe.s.realm = 5; safe.s.stage = 3; safe.s.qi = safe.need(); safe.s.hp = safe.stats().HP;
  const alive = safe.bodyFail('critical', NOW);
  assert.equal(alive.died, false);
  assert.ok(safe.s.bodyInjury);
  const doomed = game('the', () => 0);
  doomed.s.realm = 5; doomed.s.stage = 3; doomed.s.qi = doomed.need(); doomed.s.hp = doomed.stats().HP;
  const dead = doomed.bodyFail('critical', NOW);
  assert.equal(dead.died, true);
  assert.equal(doomed.s.hp, 0);
  assert.equal(doomed.s.death.cause, 'body');
});

test('Phi Thăng Lôi Kiếp chỉ xuất hiện ở Hoán Huyết Hậu kỳ', () => {
  const g = game();
  g.s.realm = 2; g.s.stage = 3; g.s.qi = g.need();
  const events = g.tribulation();
  assert.equal(events.length, 1);
  assert.match(events[0].name, /Phi Thăng/);
  assert.equal(F.body_ascension_bolts(2).length, 6);
  assert.equal(F.body_ascension(5).bolts, 9);
  assert.equal(F.body_ascension(3), null);
});

test('vượt Phi Thăng Lôi Kiếp đủ hộ thuẫn thì vào Khai Khiếu Cảnh', () => {
  const g = game('the', () => 0);
  g.s.realm = 2; g.s.stage = 3; g.s.qi = g.need();
  g.s.hp = g.stats().HP; g.s.shield = 2; g.s.rootType = 'Kim';
  const r = g.breakthrough({}, NOW);
  assert.equal(r.success, true);
  assert.equal(g.s.realm, 3);
  assert.equal(g.realmLabel(), 'Khai Khiếu Cảnh · Sơ kỳ');
});

test('khiếu huyệt mở theo tiến độ Khai Khiếu và tối đa 9 mỗi hướng', () => {
  const g = game();
  g.s.realm = 3; g.s.stage = 1;
  assert.equal(g.acupointCap(), 12);
  for (let i = 0; i < 9; i++) g.openAcupoint({ group: 'atk' });
  assert.throws(() => g.openAcupoint({ group: 'atk' }), /tối đa 9/);
  for (let i = 0; i < 3; i++) g.openAcupoint({ group: 'def' });
  assert.throws(() => g.openAcupoint({ group: 'heal' }), /đủ 12/);
  g.s.realm = 4;
  assert.equal(g.acupointCap(), 36);
});

test('72 khiếu mở rộng mở từ Vô Cấu và đủ 108 khiếu', () => {
  const g = game();
  assert.equal(F.BODY.ACUPOINTS.length, 108);
  for (const group of Object.keys(F.BODY.ACUPOINT_GROUPS))
    assert.equal(F.BODY.ACUPOINTS.filter(x => x.group === group).length, 27);
  g.s.realm = 9; g.s.stage = 1; g.s.acupoints = { atk: 9, def: 9, heal: 9, speed: 9 };
  assert.equal(g.acupointCap(), 54);
  assert.equal(g.acupointGroupCap(), 27);
  for (let i = 0; i < 18; i++) g.openAcupoint({ group: 'atk' });
  assert.throws(() => g.openAcupoint({ group: 'atk' }), /đủ 54|tối đa 27/);
  assert.equal(g.s.acupoints.atk, 27);
  g.s.realm = 11; g.s.stage = 1;
  assert.equal(g.acupointCap(), 108);
  for (const group of ['def', 'heal', 'speed']) for (let i = 0; i < 18; i++) g.openAcupoint({ group });
  assert.equal(Object.values(g.s.acupoints).reduce((a, b) => a + b, 0), 108);
  assert.throws(() => g.openAcupoint({ group: 'atk' }), /đủ 108/);
});

test('bản lưu cũ chỉ có 36 khiếu không bị nhảy lên 108', () => {
  const g = game();
  g.s.realm = 9; g.s.stage = 1;
  const raw = structuredClone(g.s);
  raw.acupoints = { atk: 27, def: 27, heal: 27, speed: 27 };
  const n = H.normalize(raw, NOW);
  assert.equal(Object.values(n.acupoints).reduce((a, b) => a + b, 0), 54);
  assert.equal(n.acupoints.atk, 27);
  assert.equal(n.acupoints.def, 9);
});

test('Thể tu dùng bảng thọ nguyên riêng, không dùng chung Pháp tu', () => {
  const g = game();
  assert.ok(F.body_lifespan(0) > F.lifespan(0));
  assert.ok(F.body_lifespan(11) > F.lifespan(11));
  g.s.realm = 3; g.s.path = 'the'; g.s.race = 'pham';
  const info = g.lifeInfo();
  assert.equal(info.max, Math.round(F.body_lifespan(3) * (H.RACE_LIFE.pham || 1)));
  assert.equal(info.pace, F.body_aging_speed(3));
  const plain = game('phap');
  plain.s.realm = 3;
  assert.notEqual(plain.lifeInfo().pace, info.pace);
  assert.ok(plain.lifeInfo().max < info.max);
});

test('Thể tu có công pháp và pháp bảo riêng; đạo lộ khác không dùng được', () => {
  const body = game();
  body.s.realm = 3;
  const first = H.item('BT-BODY-001'), armor = H.item('EQ-BODY-001');
  assert.ok(first.bodyOnly && armor.bodyOnly);
  body.add(first.code); body.learn({ code: first.code });
  assert.ok(body.manualEffects().rate > 0);
  assert.ok(body.s.activeManuals.includes(first.code));
  const before = body.stats().HP;
  body.add(armor.code); body.equip({ code: armor.code });
  assert.ok(body.stats().HP > before);
  const other = game('phap');
  other.add(first.code); other.add(armor.code);
  assert.throws(() => other.learn({ code: first.code }), /Thể tu/);
  assert.throws(() => other.equip({ code: armor.code }), /Thể tu/);
  assert.throws(() => other.buy({ code: first.code }), /Thể tu/);
});

test('Niết Bàn Bất Diệt giữ 10% sinh lực một lần mỗi giờ', () => {
  const g = game();
  g.s.realm = 7; g.s.stage = 1; g.s.hp = 0;
  assert.equal(g.guardianSave(NOW), true);
  assert.ok(g.s.hp > 0 && g.s.hp <= g.stats().HP * 0.1 + 1);
  g.s.hp = 0;
  assert.equal(g.guardianSave(NOW + 1000), false);
  assert.equal(g.guardianSave(NOW + F.BODY.GUARDIAN_COOLDOWN + 1), true);
});

test('bản lưu Thể tu được chuẩn hóa lại khiếu huyệt và trọng thương', () => {
  const g = game();
  const raw = structuredClone(g.s);
  raw.realm = 3; raw.stage = 2; raw.acupoints = { atk: 9, def: 9, heal: 9, speed: 9 };
  raw.bodyInjury = { rate: 0.2, end: NOW + 60_000 };
  const s = H.normalize(raw, NOW, H.Game);
  assert.equal(s.realm, 3);
  assert.equal(s.acupoints.atk, 9);
  assert.ok(Object.values(s.acupoints).reduce((a, b) => a + b, 0) <= 24);
  assert.ok(s.bodyInjury && s.bodyInjury.end > NOW);
});

test('Đan tu đã đóng ở màn tạo nhân vật và là nhánh Pháp tu', () => {
  assert.equal(H.PATHS.dan.open, false);
  assert.equal(H.PHAP_BRANCHES.dan.name, 'Đan tu');
  assert.throws(() => H.createCharacter(profile('dan'), NOW, () => 0), /Đạo lộ/);
});
