#!/usr/bin/env node
/* Mỗi lượt: đi các nhánh bằng engine thật, lưu/mở lại mỗi bước, rồi đi liền tuyến chính.
   500 lượt là kiểm tra tự động, không thay cho đọc biên tập văn chương. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { auditGraph } = require('./lib/quest-graph.cjs');
const H = require('../engine/game.js');
const CHAIN = require('../data/quest-chain.js');
const OPENING = require('../data/opening-story.js');
const ORIGIN = require('../data/origin-story.js');
const NOW = 1_800_000_000_000;
const BASE = H.createCharacter({
  name: 'Vân Hà', gender: 'nam', age: 18, race: 'pham', roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, path: 'phap', branch: ''
}, NOW, () => .99);
const make = () => new H.Game(structuredClone(BASE), () => .99);

function satisfy(s, c, variation) {
  if (!c) return;
  if (c.all) for (const child of c.all) satisfy(s, child, variation);
  else if (c.any) satisfy(s, c.any[variation % c.any.length], variation);
  else if (c.done) s.chain.done[c.done] = true;
  else if (c.pick) s.chain.picks[c.pick] = c.option;
  else if (c.var) s.chain.vars[c.var] = c.min ?? c.max;
  else if (c.flag) s.chain.vars[c.flag] = 1;
  else if (c.realm && (s.realm < c.realm[0] || (s.realm === c.realm[0] && s.stage < c.realm[1])))
    [s.realm, s.stage] = c.realm;
  else if (c.never) throw Error('Không thể kiểm một nhiệm vụ bị khóa vĩnh viễn.');
}

function runAudit(runs = 500) {
  assert.ok(Number.isInteger(runs) && runs > 0 && runs <= 10000, 'Số lượt không hợp lệ');
  const graph = auditGraph(CHAIN), visited = new Set(), paths = new Set();
  let commands = 0, saves = 0, completed = 0, openingScenes = 0, originParts = 0, maxVars = 0, memoryChecks = 0;
  assert.equal(ORIGIN.length, 8, 'Khởi nguyên, nhập thế và châm ngôn phải khớp tám cảnh intro');
  for (const [id, st] of Object.entries(CHAIN.STAGES))
    assert.ok(fs.existsSync(path.join(__dirname, '../media/assets/backgrounds/story', st.bg + '.webp')), id + ': mất nền');

  function play(g, id, steps) {
    const q = CHAIN.QUESTS[id];
    assert.ok(['ready', 'active'].includes(H.chainStatus(g.s, id)), id + ': chưa mở');
    let expectedStone = g.s.stone;
    for (const [i, step] of steps.entries()) {
      assert.equal(H.chainStage(g.s, id), step.stage, id + ': sai cảnh hiện tại');
      assert.ok(H.chainLines(g.s, step.stage).length, step.stage + ': thiếu lời sau khôi phục');
      const current = CHAIN.STAGES[step.stage], choice = current.choices.find(c => c.id === step.option);
      const before = JSON.stringify(g.s.chain);
      assert.throws(() => g.questChoose({ quest: id, stage: step.stage, option: 'Z' }), /hợp lệ/);
      assert.equal(JSON.stringify(g.s.chain), before, 'Lựa chọn sai làm đổi tiến trình');
      const oldZone = g.s.zone;
      g.s.zone = (q.zone + 1) % 5;
      assert.throws(() => g.questChoose({ quest: id, stage: step.stage, option: step.option }), /Hãy tới/);
      g.s.zone = oldZone;
      for (const f of choice.fx) if (f.key === 'linh_thach') expectedStone = Math.max(0, expectedStone + f.delta);
      const result = g.questChoose({ quest: id, stage: step.stage, option: step.option });
      commands++; visited.add(step.stage + '/' + step.option);
      const final = i === steps.length - 1;
      assert.equal(result.done, final, id + ': hoàn thành quá sớm hoặc bị cụt');
      assert.equal(result.next, final ? null : steps[i + 1].stage, id + ': sai đường đi');
      if (final) { expectedStone += q.reward.stone; completed++; }
      assert.equal(g.s.stone, expectedStone, id + ': tiền hoặc thưởng không đúng');
      const saved = JSON.parse(JSON.stringify(g.s.chain));
      g.s.chain = H.chainNormalize(saved);
      assert.deepEqual(g.s.chain, saved, step.stage + ': mất dữ liệu khi lưu'); saves++;
      maxVars = Math.max(maxVars, Object.keys(saved.vars).length);
      if (!final) {
        assert.equal(H.chainStatus(g.s, id), 'active', step.stage + ': khóa giữa nhiệm vụ');
        const after = JSON.stringify(g.s.chain);
        assert.throws(() => g.questChoose({ quest: id, stage: step.stage, option: step.option }), /bước hiện tại/);
        assert.equal(JSON.stringify(g.s.chain), after, 'Lặp lệnh cũ làm đổi tiến trình');
      }
    }
    assert.equal(H.chainStatus(g.s, id), 'done');
    const stone = g.s.stone, before = JSON.stringify(g.s.chain);
    assert.throws(() => g.questChoose({ quest: id, ...steps.at(-1) }), /đã hoàn thành/);
    assert.equal(g.s.stone, stone, id + ': nhận thưởng lần hai');
    assert.equal(JSON.stringify(g.s.chain), before, id + ': lặp kết thúc làm đổi tiến trình');
  }

  for (let run = 0; run < runs; run++) {
    for (const [i, [id, q]] of Object.entries(CHAIN.QUESTS).entries()) {
      const g = make(); [g.s.realm, g.s.stage] = q.realm; g.s.zone = q.zone;
      satisfy(g.s, q.when, run);
      const index = (run + i * 7) % graph.paths[id].length;
      play(g, id, graph.paths[id][index]); paths.add(id + '/' + index);
    }
    // Đi liên tục để phát hiện cờ bị mất do tổng số biến hoặc ký ức trái tuyến.
    const g = make();
    for (const [id, q] of Object.entries(CHAIN.QUESTS).filter(([, q]) => q.kind === 'main').sort((a, b) => a[1].order - b[1].order)) {
      [g.s.realm, g.s.stage] = q.realm; g.s.zone = q.zone;
      play(g, id, graph.paths[id][run % graph.paths[id].length]);
    }
    for (const id of ['hq_38_la_thu_khong_gui', 'hq_39_so_no_mac_tieu', 'hq_40_den_ben_doi']) {
      g.s.zone = CHAIN.QUESTS[id].zone;
      play(g, id, graph.paths[id][run % graph.paths[id].length]);
    }
    if (g.s.chain.picks.mq_06_s1 === 'B') {
      assert.equal(H.chainStatus(g.s, 'hq_03_thanh_tay_hoang_phong'), 'locked', 'Người đã chết không được mở tuyến chữa trị');
      assert.match(H.chainLines(g.s, 'mq_07_s1')[0].text, /Chuyện riêng không còn gì để nói; Hoàng Phong Tử, ta vẫn nhớ/, 'Quên hậu quả ở Chấp Pháp Đường');
    }
    for (const [id, stage] of Object.entries(CHAIN.STAGES)) for (const row of stage.recalls || []) {
      const memory = { chain: H.chainDefault(), realm: 0, stage: 1 };
      const fallback = stage.recalls.find(r => H.chainCondition(memory, r.when));
      assert.deepEqual(H.chainLines(memory, id), fallback ? [...fallback.lines, ...stage.lines] : stage.lines,
        id + ': lời mở cảnh không khớp trạng thái mặc định'); memoryChecks++;
      satisfy(memory, row.when, run);
      memory.chain = H.chainNormalize(JSON.parse(JSON.stringify(memory.chain)));
      assert.deepEqual(H.chainLines(memory, id), [...row.lines, ...stage.lines], id + ': quên chuyện đã xảy ra'); memoryChecks++;
    }
    for (const gender of ['nam', 'nu']) for (const kind of OPENING.KINDS) {
      for (const sectId of kind === 'sect' ? Object.keys(OPENING.SECT_HOST) : [null]) {
        const scene = OPENING.build(kind, { name: 'Vân Hà', gender, sectId }); openingScenes++;
        for (const l of scene.lines) {
          assert.ok(l.text && !/[{}]|\p{Script=Han}|�/u.test(l.text), kind + ': lỗi lời mở đầu');
          assert.equal(l.text, l.text.normalize('NFC'));
        }
      }
    }
    for (const scene of ORIGIN) for (const text of scene.parts) {
      assert.ok(text && text.length < 800 && !/[{}]|\p{Script=Han}|�/u.test(text), 'Lỗi lời kể khởi nguyên');
      assert.equal(text, text.normalize('NFC')); originParts++;
    }
  }
  if (runs >= Math.max(...Object.values(graph.paths).map(xs => xs.length))) {
    assert.equal(visited.size, graph.choices, 'Chưa đi hết lựa chọn');
    assert.equal(paths.size, graph.pathsCount, 'Chưa đi hết đường kết thúc');
  }
  return { runs, quests: graph.quests, stages: graph.stages, choices: graph.choices, memories: graph.recalls,
    terminalPaths: graph.pathsCount, coveredPaths: paths.size, coveredChoices: visited.size,
    completed, commands, saves, openingScenes, originParts, memoryChecks, maxVars, result: 'pass' };
}

if (require.main === module) {
  const args = process.argv.slice(2), n = args.indexOf('--runs'), out = args.indexOf('--output');
  const report = runAudit(n < 0 ? 500 : Number(args[n + 1]));
  if (out >= 0) fs.writeFileSync(args[out + 1], JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
}
module.exports = { runAudit };
