/* Kiểm tra dữ liệu truyện trước khi ghi runtime; không phụ thuộc engine. */
'use strict';
const assert = require('node:assert/strict');

function auditGraph(data) {
  const { QUESTS: quests, STAGES: stages, LOCS: locs } = data;
  const paths = {}, texts = [], lineIds = new Set();
  let choices = 0, recalls = 0;
  const copy = (text, at, max = 800) => {
    assert.equal(typeof text, 'string', at);
    assert.ok(text.trim() && text.length <= max, at + ': văn bản trống hoặc quá dài');
    assert.equal(text, text.normalize('NFC'), at + ': Unicode chưa chuẩn hóa');
    assert.ok(!/\p{Script=Han}|\b(?:loc|npc|sub)_[a-z_]+|\bMC\b|[{}]|�/u.test(text), at + ': sót ký hiệu biên tập');
    texts.push(text);
  };
  const lines = (rows, at) => {
    assert.ok(Array.isArray(rows) && rows.length, at + ': thiếu lời thoại');
    for (const [i, row] of rows.entries()) {
      if (data.CANON?.version >= 2) {
        assert.match(row.id || '', /^dlg_[a-z0-9_]+$/, at + ': thiếu ID dòng');
        assert.ok(!lineIds.has(row.id), at + ': trùng ID dòng ' + row.id);
        lineIds.add(row.id);
      }
      assert.ok(typeof row.who === 'string' && row.who.trim(), at + ': thiếu người nói');
      copy(row.text, at + '/' + i);
    }
  };
  function condition(c, at) {
    if (!c) return;
    if (c.all || c.any) {
      assert.ok((c.all || c.any).length, at);
      for (const child of c.all || c.any) condition(child, at);
    } else if (c.not) condition(c.not, at);
    else if (c.done) assert.ok(quests[c.done], at + ': nhiệm vụ điều kiện không tồn tại');
    else if (c.pick) assert.ok(stages[c.pick]?.choices.some(x => x.id === c.option), at + ': lựa chọn điều kiện không tồn tại');
    else if (c.realm) assert.ok(c.realm[0] >= 0 && c.realm[0] <= 4 && c.realm[1] >= 1 && c.realm[1] <= 9, at);
    else if (c.compare) {
      assert.match(c.compare.left, /^[a-z0-9_]{2,48}$/, at);
      assert.match(c.compare.right, /^[a-z0-9_]{2,48}$/, at);
      assert.ok(['gt', 'gte', 'lt', 'lte', 'eq'].includes(c.compare.op), at + ': phép so sánh không được hỗ trợ');
    } else if (c.var) {
      assert.match(c.var, /^[a-z0-9_]{2,48}$/, at);
      assert.ok(Number.isFinite(c.min) || Number.isFinite(c.max), at + ': thiếu khoảng số');
      assert.ok(c.min == null || Number.isFinite(c.min), at);
      assert.ok(c.max == null || Number.isFinite(c.max), at);
      assert.ok(c.min == null || c.max == null || c.min <= c.max, at + ': khoảng đảo');
    } else assert.ok(c.never || c.flag, at + ': điều kiện không được hỗ trợ');
  }
  for (const [qid, q] of Object.entries(quests)) {
    assert.ok(locs[q.loc] && locs[q.loc].zone === q.zone, qid + ': sai vùng');
    assert.ok(q.stages.includes(q.first), qid + ': thiếu cảnh đầu');
    assert.equal(new Set(q.stages).size, q.stages.length, qid + ': lặp cảnh trong danh sách');
    copy(q.name, qid + '/name'); copy(q.summary, qid + '/summary');
    condition({ realm: q.realm }, qid); condition(q.when, qid);
    assert.ok(Number.isFinite(q.reward.stone) && q.reward.stone >= 0, qid + ': thưởng sai');
    const visited = new Set(), endings = [];
    function visit(id, trail = [], seen = new Set()) {
      assert.ok(q.stages.includes(id) && stages[id]?.quest === qid, qid + ': sai cảnh ' + id);
      assert.ok(!seen.has(id), qid + ': vòng lặp tại ' + id);
      visited.add(id);
      const nextSeen = new Set([...seen, id]);
      for (const c of stages[id].choices) {
        const nextTrail = [...trail, { stage: id, option: c.id }];
        if (c.goto === 'END_GAME') endings.push(nextTrail);
        else visit(c.goto, nextTrail, nextSeen);
      }
    }
    visit(q.first);
    assert.equal(visited.size, q.stages.length, qid + ': có cảnh không thể tới');
    paths[qid] = endings;
  }
  for (const [id, stage] of Object.entries(stages)) {
    assert.ok(quests[stage.quest]?.stages.includes(id), id + ': cảnh không thuộc danh sách nhiệm vụ');
    copy(stage.place, id + '/place');
    assert.match(stage.bg, /^[a-z0-9_]+$/, id + ': tên nền sai');
    lines(stage.lines, id);
    assert.ok(stage.choices.length >= 2 && stage.choices.length <= 3, id + ': số lựa chọn sai');
    assert.equal(new Set(stage.choices.map(c => c.id)).size, stage.choices.length, id + ': trùng phím');
    for (const c of stage.choices) {
      assert.ok(['A', 'B', 'C'].includes(c.id), id + ': phím sai');
      copy(c.text, id + '/' + c.id, 200);
      lines(c.react, id + '/' + c.id);
      if (data.CANON?.version >= 2) assert.ok(c.react.some(l => l.id === c.callback), id + ': callback chưa được dựng');
      for (const effect of c.fx) {
        assert.match(effect.key, /^[a-z0-9_]{2,48}$/, id + ': cờ không lưu được');
        assert.ok(Number.isFinite(effect.delta), id + ': hiệu ứng sai');
        condition(effect.when, id + '/' + c.id + '/fx');
      }
      choices++;
    }
    for (const row of stage.recalls || []) {
      condition(row.when, id + '/recall'); lines(row.lines, id + '/recall'); recalls++;
    }
  }
  return { paths, quests: Object.keys(quests).length, stages: Object.keys(stages).length, choices, recalls,
    pathsCount: Object.values(paths).reduce((n, xs) => n + xs.length, 0), textCount: texts.length };
}

module.exports = { auditGraph };
