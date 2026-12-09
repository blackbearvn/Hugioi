'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { H, NOW, student, close } = require('./helpers/study.cjs');
const start = (g, key, duration = 7200) => g.startRetreat({ mode: 'study', code: key, duration }, NOW);

test('Sách viên mãn kết thúc lời giảng đúng cuốn để thỉnh giáo công pháp tiếp theo', () => {
  const { g, key } = student();
  const mentor = g.studyMentors(key).find(m => m.eligible);
  g.studyMentor({ id: mentor.id, code: key, action: 'lecture' });
  const seconds = g.studyInfo(key).seconds;
  assert.ok(seconds < 7200);
  start(g, key); g.advance(NOW + seconds * 1000 + 1);
  assert.equal(g.s.retreat.report.reason, 'mastered');
  assert.equal(g.s.study.lecture, null);
  g.acknowledgeRetreat();
  const other = 'BT-013'; g.s.learned[other] = .05;
  g.studyMentor({ id: mentor.id, code: other, action: 'lecture' });
  assert.equal(g.s.study.lecture.code, other);
  assert.equal(g.s.study.lecture.remaining, 7200);
  g.s.study.lecture = null;
  const stone = g.s.stone;
  assert.throws(() => g.studyMentor({ id: mentor.id, code: key, action: 'lecture' }), /100%|viên mãn/);
  assert.equal(g.s.stone, stone);
  g.s.study.lecture = { id: mentor.id, code: key, remaining: 1200 };
  assert.equal(H.normalize(g.s, NOW).study.lecture, null, 'khôi phục save có lời giảng đã hết mục đích');
});

test('Tham ngộ chỉ tăng sách được chọn×2, tu vi×0,25 và thọ nguyên giữ nguyên', () => {
  const { g, key } = student();
  const other = H.ITEMS.find(x => x.kind === 'BT' && x.tier === 2 && !x.bodyOnly && !x.system2 && H.MANUALS.school(x) !== 'nghe').code;
  g.s.learned[other] = .1; g.s.activeManuals.push(other);
  const ordinary = new H.Game(structuredClone(g.s), () => .99);
  const beforeAge = g.s.age, rate = g.studyInfo(key).rate;
  start(g, key); g.advance(NOW + 10000); ordinary.advance(NOW + 10000);
  close(g.s.learned[key], .05 + rate * 10);
  close(g.s.learned[other], .1);
  close(g.s.totalRunExp, ordinary.s.totalRunExp * .25);
  close(g.s.age - beforeAge, ordinary.s.age - beforeAge);
  assert.equal(g.s.retreat.active.mode, 'study');
});

test('Hỗ trợ đếm giây Tham ngộ thực tế, tách đúng điểm hết từng nhóm trong một tick', () => {
  const { g, key } = student();
  const mentor = g.studyMentors(key).find(m => m.eligible);
  g.s.study.pill = { code: 'PILL-STUDY-001', remaining: 10 };
  g.s.study.lecture = { id: mentor.id, code: key, remaining: 20 };
  const basis = g.studyInfo(key).baseRate * 2;
  start(g, key); g.advance(NOW + 30000);
  close(g.s.learned[key], .05 + basis * (10 * 1.62 + 10 * 1.42 + 10 * 1.12));
  assert.equal(g.s.study.pill, null); assert.equal(g.s.study.lecture, null);
  close(g.s.retreat.active.seconds, 30);
});

test('Offline đóng băng học/hỗ trợ/tuổi và dời đúng giờ xuất quan; save tải lại giữ chế độ', () => {
  const { g, key } = student();
  g.s.study.pill = { code: 'PILL-STUDY-001', remaining: 7200 };
  start(g, key);
  const age = g.s.age, end = g.s.retreat.active.end;
  g.advance(NOW + 3600000, true);
  close(g.s.learned[key], .05); close(g.s.age, age);
  assert.equal(g.s.study.pill.remaining, 7200);
  assert.equal(g.s.retreat.active.end, end + 3600000);
  const loaded = new H.Game(H.normalize(g.s, NOW + 3600000), () => .99);
  assert.equal(loaded.s.retreat.active.mode, 'study');
  assert.equal(loaded.s.retreat.active.code, key);
  loaded.advance(NOW + 3610000);
  close(loaded.s.study.pill.remaining, 7190);
});

test('Tu vi đầy vẫn được Tham ngộ; sách100% tự xuất quan và giữ tiến độ, thời gian dư về học thường', () => {
  const { g, key } = student();
  g.s.stage = H.F.STAGES[g.s.realm]; g.s.qi = g.need();
  assert.throws(() => g.startRetreat({ duration: 7200 }, NOW), /viên mãn/);
  g.s.learned[key] = .999;
  g.s.study.pill = { code: 'PILL-STUDY-001', remaining: 7200 };
  const eta = g.studyInfo(key).seconds;
  const other = H.ITEMS.find(x => x.kind === 'BT' && x.tier === 2 && !x.bodyOnly && !x.system2 && H.MANUALS.school(x) !== 'nghe').code;
  g.s.learned[other] = .1; g.s.activeManuals.push(other);
  const otherRate = g.studyInfo(other, false).rate;
  start(g, key); g.advance(NOW + (eta + 20) * 1000);
  assert.equal(g.s.learned[key], 1);
  assert.equal(g.s.retreat.active, null); assert.equal(g.s.retreat.report.reason, 'mastered');
  assert.ok(Math.abs(g.s.retreat.report.seconds - eta) < 1e-6, 'sai số đồng hồ dưới một micro giây');
  close(g.s.retreat.report.masteryStart, .999);
  close(g.s.retreat.report.masteryEnd, 1);
  close(g.s.learned[other], .1 + otherRate * 20);
  close(g.s.study.pill.remaining, 7200 - eta);
});

test('Hết phiên/dừng sớm giữ học và hỗ trợ còn lại; giảng khác phẩm không bị tiêu hao', () => {
  const { g, key } = student(8);
  const mentor = g.studyMentors(key).find(m => m.eligible);
  g.s.learned[key + '@4'] = .05;
  g.s.study.lecture = { id: mentor.id, code: key + '@4', remaining: 7200 };
  start(g, key, 1800); g.advance(NOW + 1800000);
  assert.equal(g.s.retreat.report.reason, 'finished');
  assert.equal(g.s.study.lecture.remaining, 7200);
  const mastery = g.s.learned[key];
  g.acknowledgeRetreat(); g.startRetreat({ mode: 'study', code: key, duration: 7200 }, NOW + 1800000);
  g.advance(NOW + 1810000); g.stopRetreat({}, NOW + 1810000);
  assert.ok(g.s.learned[key] > mastery); assert.equal(g.s.retreat.report.reason, 'manual');
});

test('Một tick dài và nhiều tick ngắn cho cùng học, hỗ trợ, tu vi và báo cáo', () => {
  const { g, key } = student(); g.s.learned[key] = .99;
  const mentor = g.studyMentors(key).find(m => m.eligible);
  g.s.study.pill = { code: 'PILL-STUDY-001', remaining: 13 };
  g.s.study.lecture = { id: mentor.id, code: key, remaining: 29 };
  start(g, key);
  const b = new H.Game(structuredClone(g.s), () => .99);
  g.advance(NOW + 120000);
  for (let i = 1; i <= 120; i++) b.advance(NOW + i * 1000);
  close(g.s.learned[key], b.s.learned[key]); close(g.s.totalRunExp, b.s.totalRunExp);
  close(g.s.age, b.s.age); close(g.s.retreat.report.seconds, b.s.retreat.report.seconds);
  assert.deepEqual(g.s.study, b.s.study); assert.equal(g.s.retreat.report.reason, 'mastered');
});

test('Từ chối sách không hợp lệ, chuẩn bị chưa đủ, phiên chồng và schema gửi hệ số giả', () => {
  const { g, key } = student();
  assert.throws(() => start(g, 'BT-900'), /công pháp|nghề/);
  g.s.learned[key] = 1; assert.throws(() => start(g, key), /100%/);
  g.s.learned[key] = .05; g.s.progress.meditate = 0;
  assert.throws(() => start(g, key), /60 giây/);
  g.s.progress.meditate = 60; start(g, key);
  assert.throws(() => g.studyMentor({ id: H.STUDY.MENTORS[0].id, code: key, action: 'lecture' }), /hoạt động/);
  assert.throws(() => H.COMMANDS.validate({ type: 'startRetreat', payload: { mode: 'study', code: key, duration: 7200, bonus: 99 } }), /không hợp lệ/);
});

test('Hỗ trợ có giây lẻ không để dư phân số gây lặp vô hạn ở ranh giới đồng hồ', () => {
  for (const remaining of [10.123456789, 3e-8]) {
    const { g, key } = student();
    g.s.study.pill = { code: 'PILL-STUDY-001', remaining };
    start(g, key); g.advance(NOW + 20000);
    assert.equal(g.s.study.pill, null);
    close(g.s.retreat.active.seconds, 20);
  }
});
