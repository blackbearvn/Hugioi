'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { H, NOW, student, close } = require('./helpers/study.cjs');

test('Ngộ Tính học cộng tuyến tính, giữ riêng bẩm sinh/hậu thiên và thưởng Thiên Mệnh', () => {
  const { g, key } = student();
  close(g.studyInfo(key).permanent, .12);
  close(g.studyInfo(key).seconds / 60, 102.85219558463414);
  g.s.study.families.minh_tam = 2;
  g.s.pavilion.ngoTinh = 20;
  close(g.insightInfo().acquired, 2);
  close(g.studyInfo(key).permanent, .65);
  const qiRate = g.rate(NOW);
  g.s.study.families.dao_van = 2;
  close(g.rate(NOW), qiRate, 'hậu thiên mới không đổi tốc độ tu luyện cũ');
  assert.equal(g.s.talent.ngoTinh, 8);
});

test('Mốc học lấy bậc sách; lợi thế chênh bậc tăng25% và dừng ở×2', () => {
  const { g, key } = student(1);
  const baseline = g.studyInfo(key).baseRate;
  g.s.realm = 2;
  close(g.studyInfo(key).baseRate, baseline);
  close(g.studyInfo(key).catchup, 1.25);
  g.s.realm = 12;
  close(g.studyInfo(key).catchup, 2);
  close(g.studyInfo(key, false).rate, baseline * 2 * 1.12);
});

test('Kỳ trân cùng họ chỉ bù chênh, bản sao/phẩm chất khác không nhận lặp', () => {
  const { g } = student(4);
  g.add('GFT-STUDY-001'); g.add('GFT-STUDY-002'); g.add('GFT-STUDY-002@4');
  g.use({ code: 'GFT-STUDY-001' }, NOW);
  assert.equal(g.insightInfo().acquired, 1);
  g.use({ code: 'GFT-STUDY-002' }, NOW);
  assert.equal(g.insightInfo().acquired, 2);
  assert.throws(() => g.use({ code: 'GFT-STUDY-002@4' }, NOW), /mốc|lĩnh ngộ|cùng họ/);
  assert.equal(g.count('GFT-STUDY-002@4'), 1, 'lỗi không tiêu hao vật phẩm');
  assert.equal(g.s.talent.ngoTinh, 8);
});

test('Nguồn hỗ trợ mua xác định bằng giá engine; đan và giảng đạo cộng20%+30%', () => {
  const { g, key } = student();
  const before = g.s.stone;
  const cost = g.buyStudyItem({ code: 'PILL-STUDY-001' }, NOW);
  close(before - g.s.stone, cost);
  assert.equal(g.count('PILL-STUDY-001'), 1);
  g.use({ code: 'PILL-STUDY-001' }, NOW);
  close(g.studyInfo(key).temporary, .2);
  close(g.studyInfo(key).seconds / 60, 87.26852990044884);
  const mentor = g.studyMentors(key).find(m => m.eligible);
  assert.ok(mentor && mentor.realm >= H.item(key).tier + 1);
  g.studyMentor({ id: mentor.id, code: key, action: 'lecture' }, NOW);
  close(g.studyInfo(key).temporary, .5);
  close(g.studyInfo(key).seconds / 60, 71.10769068554984);
  close(g.studyInfo(key, false).temporary, 0);
  assert.equal(g.s.study.pill.remaining, 7200);
  assert.equal(g.s.study.lecture.remaining, 7200);
  assert.throws(() => g.studyMentor({ id: mentor.id, code: key, action: 'lecture' }, NOW), /giảng|hiệu lực/);
});

test('Giảng đạo gắn đúng sách/phẩm; truyền dạy độc nhất đòi100% và chung trần10', () => {
  const { g, key } = student();
  const mentor = g.studyMentors(key).find(m => m.eligible);
  assert.throws(() => g.studyMentor({ id: mentor.id, code: key, action: 'transmission' }, NOW), /100%|viên mãn/);
  g.studyMentor({ id: mentor.id, code: key, action: 'lecture' }, NOW);
  g.s.learned[key + '@4'] = .2;
  close(g.studyInfo(key + '@4').temporary, 0);
  g.s.learned[key] = 1;
  g.studyMentor({ id: mentor.id, code: key, action: 'transmission' }, NOW);
  assert.equal(g.insightInfo().acquired, 1);
  assert.throws(() => g.studyMentor({ id: mentor.id, code: key, action: 'transmission' }, NOW), /một lần|truyền dạy/);
  for (const m of H.STUDY.MENTORS) g.s.study.transmissions[m.id] = true;
  for (const family of ['minh_tam', 'dao_van', 'tien_tuy']) g.s.study.families[family] = 2;
  assert.equal(g.insightInfo().acquired, 10);
  g.add('GFT-STUDY-001');
  assert.throws(() => g.use({ code: 'GFT-STUDY-001' }, NOW), /10|tối đa/);
});

test('Dùng bản sao bí tịch đạt100% giải phóng lời giảng đúng cuốn, giữ đan và giảng khác phẩm', () => {
  const { g, key } = student();
  const mentor = g.studyMentors(key).find(m => m.eligible);
  g.s.learned[key] = .9; g.add(key, 2);
  g.s.study.pill = { code: 'PILL-STUDY-001', remaining: 7200 };
  g.studyMentor({ id: mentor.id, code: key, action: 'lecture' });
  g.learn({ code: key }, NOW);
  assert.equal(g.s.study.lecture.code, key, 'chưa100% vẫn giữ hỗ trợ');
  g.learn({ code: key }, NOW);
  assert.equal(g.s.learned[key], 1);
  assert.equal(g.s.study.lecture, null, 'sách viên mãn không giữ lời giảng đã hết tác dụng');
  assert.equal(g.s.study.pill.remaining, 7200);
  const other = 'BT-013'; g.s.learned[other] = .95; g.add(other);
  g.studyMentor({ id: mentor.id, code: other, action: 'lecture' });
  g.s.learned[key + '@4'] = .95; g.add(key + '@4');
  g.learn({ code: key + '@4' }, NOW);
  assert.equal(g.s.study.lecture.code, other, 'học sách khác không xóa nhầm lời giảng');
  g.learn({ code: other }, NOW);
  assert.equal(g.s.study.lecture, null);
});

test('Điều kiện sách, cao nhân, cảnh giới và hoạt động được kiểm tại engine', () => {
  const { g, key } = student();
  const enemyBook = H.ITEMS.find(x => x.kind === 'BT' && x.system2?.branchId === 'kim_than');
  g.s.learned[enemyBook.code] = .2;
  assert.equal(g.studyInfo(enemyBook.code).eligible, false);
  assert.equal(g.studyInfo('BT-900').eligible, false, 'sách nghề không Tham ngộ');
  const tooLow = H.STUDY.MENTORS.find(m => m.realm === 1 && m.path === 'phap');
  assert.throws(() => g.studyMentor({ id: tooLow.id, code: key, action: 'lecture' }, NOW), /cao nhân|cảnh giới|phạm vi/);
  assert.throws(() => g.buyStudyItem({ code: 'GFT-STUDY-006' }, NOW), /cảnh giới/i);
  const bag = structuredClone(g.s.bag), stone = g.s.stone;
  g.s.exploration.active = { id: 'busy' };
  assert.throws(() => g.buyStudyItem({ code: 'PILL-STUDY-001' }, NOW), /hoạt động|ủy thác/);
  assert.deepEqual(g.s.bag, bag); assert.equal(g.s.stone, stone);
});

test('Normalize save cũ mặc định rỗng; điểm/hệ số giả bị bỏ, ledger và hỗ trợ có giới hạn', () => {
  const { g, key } = student();
  const old = structuredClone(g.s); delete old.study;
  assert.equal(new H.Game(H.normalize(old, NOW)).insightInfo().acquired, 0);
  g.s.study = { acquired: 999, families: { minh_tam: 99, fake: 99 }, transmissions: { fake: true },
    pill: { code: 'PILL-STUDY-001', remaining: 1e99, bonus: 99 },
    lecture: { id: 'fake', code: key, remaining: 7200, bonus: 99 } };
  const loaded = new H.Game(H.normalize(g.s, NOW));
  assert.equal(loaded.insightInfo().acquired, 2);
  assert.equal(loaded.s.study.pill.remaining, 7200);
  close(loaded.studyInfo(key).temporary, .2);
  assert.equal(loaded.s.study.lecture, null);
  assert.deepEqual(Object.keys(loaded.s.study.families), ['minh_tam']);
});

test('Thể tu tham ngộ sách dự phòng đúng đạo lộ và nhận giảng từ cao nhân Thể tu', () => {
  const g = require('./helpers/item-system.cjs').make('kim_than');
  g.s.realm = 3; g.s.progress.meditate = 60;
  const x = H.ITEMS.find(x => x.kind === 'BT' && x.bodyOnly && x.tier === 3);
  assert.ok(x); g.s.learned[x.code] = .05; g.s.activeManuals = [];
  assert.ok(g.studyInfo(x.code).eligible);
  const m = g.studyMentors(x.code).find(m => m.eligible);
  assert.equal(m.path, 'the'); g.studyMentor({ id: m.id, code: x.code, action: 'lecture' });
  g.startRetreat({ mode: 'study', code: x.code, duration: 1800 }, NOW);
  g.advance(NOW + 10000);
  assert.ok(g.s.learned[x.code] > .05);
  assert.equal(g.s.study.lecture.remaining, 7190);
});

test('Đan Tham ngộ chỉ chuẩn bị ngoài trận, bị từ chối không tiêu hao', () => {
  const { g } = student(); g.add('PILL-STUDY-001');
  assert.throws(() => g.battleUseItem({}, 'PILL-STUDY-001'), /không dùng trong giao chiến/);
  assert.equal(g.count('PILL-STUDY-001'), 1);
});

test('Thanh Tâm Ngộ Pháp Đan có đan phương riêng, chế tác thật và dùng được ở phẩm sinh ra', () => {
  const { g } = student();
  g.s.borrowedBook = H.SECT_BOOKS.find(b => b.kind === 'PILL' && b.minRealm <= 1 && b.maxRealm >= 1).id;
  g.add('HERB-001', 3); g.add('HERB-002', 5);
  const result = g.mixCraft({ mix: { 'HERB-001': 3, 'HERB-002': 5 } }, NOW);
  assert.equal(result.code, 'PILL-STUDY-001');
  assert.equal(g.s.craftQueue[0].code, 'PILL-STUDY-001');
  g.rng = () => 0; g.advance(g.s.craftQueue[0].end);
  const key = Object.keys(g.s.bag).find(k => H.item(k)?.code === 'PILL-STUDY-001');
  assert.ok(key); g.use({ code: key }, g.s.lastUpdate);
  assert.equal(g.s.study.pill.remaining, 7200);
});

