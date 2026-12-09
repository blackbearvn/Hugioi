'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const CHAIN = require('../data/quest-chain.js');
const expansion = require('../asset-sources/story/quest-expansion.cjs');
const { auditGraph } = require('../tools/lib/quest-graph.cjs');
const { runAudit } = require('../tools/story-audit.cjs');

test('toàn bộ cảnh và lựa chọn tới được, không có vòng lặp hay lối sang nhầm nhiệm vụ', () => {
  const report = auditGraph(CHAIN);
  assert.equal(report.quests, 47);
  assert.equal(report.stages, 112);
  assert.equal(report.pathsCount, 513);
  for (const stage of Object.keys(expansion.routes).filter(id => id.endsWith('_s1'))) {
    const targets = CHAIN.STAGES[stage].choices.map(c => c.goto);
    assert.equal(new Set(targets).size, 3, stage + ': các lựa chọn đầu phải tới những cảnh khác nhau');
  }
});

test('bộ kiểm truyện bắt cảnh cụt, cảnh không thể tới, vòng lặp và lối chéo', () => {
  for (const target of ['khong_co', 'mq_01_s1', 'mq_02_s1', 'END_GAME']) {
    const data = structuredClone(CHAIN);
    data.STAGES.mq_01_s1.choices[0].goto = target;
    assert.throws(() => auditGraph(data), /sai cảnh|vòng lặp|không thể tới/);
  }
});

test('ghép lại bản mở rộng không lặp cảnh hoặc đổi ID của bản lưu cũ', () => {
  const data = structuredClone(CHAIN);
  expansion.apply(data);
  const once = structuredClone(data);
  expansion.apply(data);
  assert.deepEqual(data, once);
  for (let n = 1; n <= 7; n++) for (let s = 1; s <= 2; s++)
    assert.ok(data.STAGES[`mq_0${n}_s${s}`], 'Phải giữ ID cảnh cũ');
});

test('ký ức ưu tiên hậu quả gây tổn thương và giữ nguyên sau lưu/mở lại', () => {
  const s = { chain: H.chainDefault() };
  s.chain.done.hq_40_den_ben_doi = true;
  s.chain.picks.mq_06_s1 = 'B';
  const before = H.chainLines(s, 'mq_07_s1');
  assert.match(before[0].text, /Chuyện riêng không còn gì để nói; Hoàng Phong Tử, ta vẫn nhớ/);
  s.chain = H.chainNormalize(JSON.parse(JSON.stringify(s.chain)));
  assert.deepEqual(H.chainLines(s, 'mq_07_s1'), before);
  s.chain.picks.mq_06_s1 = 'A';
  assert.match(H.chainLines(s, 'mq_07_s1')[0].text, /bến đò/);
  assert.deepEqual(H.chainLines(s, 'khong_co'), []);
});

test('mở lại cảnh cũ đang dở tiếp tục được tới kết thúc mới, không nhận thưởng lặp', () => {
  const id = 'mq_01_hon_dang_bach_thao';
  const s = { chain: H.chainNormalize({ at: { [id]: 'mq_01_s2' }, picks: { mq_01_s1: 'A' } }),
    stone: 0, zone: 0, realm: 0, stage: 1 };
  const g = { s, log() {} };
  const old = H.Game.prototype.questChoose.call(g, { quest: id, stage: 'mq_01_s2', option: 'A' });
  assert.equal(old.next, 'mq_01_quan_tra');
  const result = H.Game.prototype.questChoose.call(g, { quest: id, stage: old.next, option: 'A' });
  assert.equal(result.done, true);
  assert.equal(g.s.stone, CHAIN.QUESTS[id].reward.stone);
  assert.throws(() => H.Game.prototype.questChoose.call(g, { quest: id, stage: old.next, option: 'A' }), /đã hoàn thành/);
});

test('duyệt đủ mọi đường kết thúc bằng engine, lưu lại mỗi bước và đi nối cả bảy tuyến', () => {
  const report = runAudit(36);
  assert.equal(report.result, 'pass');
  assert.equal(report.coveredChoices, report.choices);
  assert.equal(report.coveredPaths, report.terminalPaths);
  assert.equal(report.commands, report.saves);
});
