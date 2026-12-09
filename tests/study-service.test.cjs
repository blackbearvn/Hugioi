'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup, C } = require('./helpers/play.js');
const { H, student, close } = require('./helpers/study.cjs');

async function fixture() {
  const t = await setup(); await t.create();
  const { g, key } = student();
  await t.patch(s => Object.assign(s, { realm: 3, stage: 1, qi: 0, stone: 1e12,
    progress: { ...s.progress, meditate: 60 }, learned: { [key]: .05 }, activeManuals: [key],
    path: 'phap', branch: 'kiem', study: H.STUDY.defaults() }));
  return { t, key, mentor: g.studyMentors(key).find(m => m.eligible) };
}

test('PlayerService: save V12 trước Tham ngộ nhận mặc định mà không dời timer', async () => {
  const { t, key } = await fixture();
  await t.patch(s => { delete s.study; });
  const old = await t.state();
  const loaded = await t.service.state(t.owner, t.id);
  assert.deepEqual(loaded.state.study, H.STUDY.defaults());
  assert.equal(loaded.state.lastUpdate, old.lastUpdate);
  assert.deepEqual(loaded.state.retreat, old.retreat);
  await t.tick(1);
  assert.deepEqual((await t.state()).study, H.STUDY.defaults());
  await t.cmd('buyStudyItem', { code: 'PILL-STUDY-001' });
  await t.cmd('use', { code: 'PILL-STUDY-001' });
  await t.cmd('startRetreat', { mode: 'study', code: key, duration: 1800 });
  await t.tick(10);
  assert.equal((await t.state()).study.pill.remaining, 7190);
});

test('PlayerService: mua/dùng kỳ trân, giảng đạo, nhập quan và tải lại giữ ledger/đồng hồ', async () => {
  const { t, key, mentor } = await fixture();
  await t.cmd('buyStudyItem', { code: 'GFT-STUDY-001' });
  await t.cmd('use', { code: 'GFT-STUDY-001' });
  await t.cmd('buyStudyItem', { code: 'PILL-STUDY-001' });
  await t.cmd('use', { code: 'PILL-STUDY-001' });
  await t.cmd('studyMentor', { id: mentor.id, code: key, action: 'lecture' });
  const before = await t.state(), info = new H.Game(before).studyInfo(key);
  await t.cmd('startRetreat', { mode: 'study', code: key, duration: 7200 });
  await t.tick(20);
  const after = await t.state();
  close(after.learned[key], before.learned[key] + info.rate * 20);
  assert.equal(after.study.families.minh_tam, 1);
  assert.equal(after.study.pill.remaining, 7180);
  assert.equal(after.study.lecture.remaining, 7180);
  const loaded = H.normalize(JSON.parse(JSON.stringify(after)), t.clock.now);
  assert.equal(loaded.retreat.active.mode, 'study');
  assert.equal(loaded.retreat.active.code, key);
  assert.deepEqual(loaded.study, after.study);
  const end = after.retreat.active.end, age = after.age;
  await t.tick(3600);
  const paused = await t.state();
  close(paused.learned[key], after.learned[key]); close(paused.age, age);
  assert.equal(paused.study.pill.remaining, 7180);
  assert.equal(paused.retreat.active.end, end + 3600000);
  await t.tick(10);
  assert.equal((await t.state()).study.pill.remaining, 7170);
});

test('PlayerService: request gửi lại không mua/giảng/truyền dạy hai lần', async () => {
  const { t, key, mentor } = await fixture();
  for (const [type, payload] of [
    ['buyStudyItem', { code: 'PILL-STUDY-001' }],
    ['studyMentor', { id: mentor.id, code: key, action: 'lecture' }],
    ['studyMentor', { id: mentor.id, code: key, action: 'transmission' }]
  ]) {
    if (payload.action === 'transmission') await t.patch(s => { s.learned[key] = 1; });
    const request = { protocolVersion: C.VERSION, requestId: 'study-' + type + '-' + (payload.action || 'buy'),
      expectedRevision: t.rev, type, payload };
    const first = await t.service.command(t.owner, t.id, request);
    t.rev = first.revision;
    const state = await t.state();
    const replay = await t.service.command(t.owner, t.id, request);
    assert.equal(replay.revision, first.revision);
    assert.deepEqual(await t.state(), state);
  }
});

test('PlayerService: bỏ payload giá/hệ số giả; lệnh bị từ chối không tiêu tài nguyên', async () => {
  const { t, key, mentor } = await fixture();
  for (const [type, payload] of [
    ['buyStudyItem', { code: 'PILL-STUDY-001', cost: 0 }],
    ['studyMentor', { id: mentor.id, code: key, action: 'lecture', bonus: 10 }],
    ['startRetreat', { mode: 'study', code: key, duration: 7200, rate: 100 }]
  ]) await assert.rejects(t.cmd(type, payload), { code: 'INVALID_COMMAND' });
  const before = await t.state();
  await assert.rejects(t.cmd('buyStudyItem', { code: 'GFT-STUDY-006' }), { code: 'GAME_RULE_VIOLATION' });
  await assert.rejects(t.cmd('studyMentor', { id: mentor.id, code: key, action: 'transmission' }), { code: 'GAME_RULE_VIOLATION' });
  assert.deepEqual(await t.state(), before);
  await t.cmd('startRetreat', { mode: 'study', code: key, duration: 7200 });
  await assert.rejects(t.cmd('buyStudyItem', { code: 'PILL-STUDY-001' }), { code: 'GAME_RULE_VIOLATION' });
  assert.equal((await t.state()).stone, before.stone);
});

test('Kiếp mới reset hậu thiên/hỗ trợ, không xóa Ngộ Tính Thiên Mệnh Các', async () => {
  const t = await setup(), starter = Object.keys(H.PAVILION.starter)[0];
  const first = await t.service.pavilionPurchase(t.owner, { kind: 'starter', key: starter, requestId: 'study-starter', expectedVersion: 0 });
  await t.service.pavilionPurchase(t.owner, { kind: 'upgrade', key: 'ngoTinh', requestId: 'study-pavilion', expectedVersion: first.pavilion.version });
  await t.create();
  await t.patch(s => {
    s.study = { families: { minh_tam: 2 }, transmissions: { lieu_dao_huyen: true },
      pill: { code: 'PILL-STUDY-001', remaining: 100 }, lecture: null };
    s.death = { cause: 'lifespan', at: t.clock.now };
  });
  await t.service.resetAfterDeath(t.owner, t.id); await t.create('Vân Hà');
  const next = await t.state();
  assert.deepEqual(next.study, H.STUDY.defaults());
  assert.equal(next.pavilion.ngoTinh, 1);
});
