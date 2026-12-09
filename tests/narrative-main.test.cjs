'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const D = require('../data/quest-chain.js');
const main = Object.entries(D.QUESTS).filter(([, q]) => q.kind === 'main').sort((a, b) => a[1].order - b[1].order);
const make = (quest, vars = {}) => {
  const q = D.QUESTS[quest];
  const s = { chain: H.chainNormalize({ vars }), realm: q.realm[0], stage: q.realm[1], zone: q.zone, stone: 0 };
  for (const [id] of main) { if (id === quest) break; s.chain.done[id] = true; }
  return { s, log() {} };
};
const choose = (g, quest, option) => H.Game.prototype.questChoose.call(g, { quest, stage: H.chainStage(g.s, quest), option });

test('canon Tiêu Ngọc có đủ chặng tới hồi sinh, khóa chuẩn tách khỏi khóa save cũ', () => {
  assert.equal(main.length, 11);
  for (const [id, q] of Object.entries(D.QUESTS)) {
    assert.match(q.canonicalId, /^q_(main|side|hid|daily|weekly|event)_[a-z0-9_]+$/, id);
    for (const sid of q.stages) {
      for (const l of D.STAGES[sid].lines) assert.ok(l.id, sid);
      for (const c of D.STAGES[sid].choices) {
        assert.ok(c.callback && c.react.some(l => l.id === c.callback), sid + '/' + c.id);
      }
    }
  }
  const text = main.flatMap(([, q]) => q.stages.flatMap(id => D.STAGES[id].lines.map(l => l.text))).join('\n');
  for (const name of ['Tiêu Ngọc', 'Trần Bình', 'Diệp Lăng', 'Cổ Hoàng', 'Kiếm Vô Ngân', 'Tô Mộc Thanh', 'Dưỡng Hồn Ngọc']) assert.ok(text.includes(name), name);
  assert.deepEqual(D.QUESTS.mq_05_huyet_cot_bach_ho.realm, [1, 7]);
  assert.deepEqual(D.QUESTS.mq_06_chap_phap_thanh_van.realm, [3, 1]);
  assert.deepEqual(D.QUESTS.mq_07_hoa_than_kiep.realm, [4, 1]);
});

test('thua Diệp Lăng vẫn tới kết thúc và mở tai họa, không sửa HP hoặc bắt chờ', () => {
  const id = 'mq_04_thanh_moc_thanh_long', g = make(id);
  g.s.hp = 67;
  assert.equal(choose(g, id, 'B').next, 'mq_04_gia_tin');
  choose(g, id, 'A'); choose(g, id, 'A'); choose(g, id, 'A');
  assert.equal(g.s.chain.done[id], true);
  assert.equal(g.s.hp, 67);
  assert.equal(g.s.chain.vars.ng_dai_hoi_thua, 1);
  assert.ok(H.chainLines(g.s, 'mq_05_s1').some(l => /Huyết Sát Lâm/.test(l.text)));
  g.s.stage = 7;
  assert.equal(H.chainStatus(g.s, 'mq_05_huyet_cot_bach_ho'), 'ready');
});

test('Tâm Ma phân loại bằng trạng thái trước lựa chọn, sơ tâm kiên định luôn có lối cứu', () => {
  const id = 'q_main_tam_ma_so_tam';
  assert.ok(D.QUESTS[id]);
  for (const [vars, option, ma] of [
    [{ ng_dao_tam: 49, ng_sat_phat: 70, ng_an_nhan: 10 }, 'B', 1],
    [{ ng_dao_tam: 50, ng_sat_phat: 70, ng_an_nhan: 10 }, 'B', 0],
    [{ ng_dao_tam: 20, ng_sat_phat: 90, ng_an_nhan: 0 }, 'A', 0],
    [{ ng_dao_tam: 20, ng_sat_phat: 10, ng_an_nhan: 10 }, 'B', 0]
  ]) {
    const g = make(id, vars);
    choose(g, id, option);
    assert.equal(g.s.chain.vars.ng_ma_anh || 0, ma);
    g.s.chain = H.chainNormalize(JSON.parse(JSON.stringify(g.s.chain)));
    assert.equal(g.s.chain.vars.ng_ma_anh || 0, ma);
    choose(g, id, 'A'); choose(g, id, 'A');
    assert.equal(g.s.chain.vars.ng_ma_anh || 0, 0, 'Tẩy Tủy Đoạn Ma là lối cứu vãn');
    assert.equal(g.s.chain.done[id], true);
  }
});

test('số liệu truyện có mặc định cho save cũ, kẹp đúng và không tạo lại thưởng', () => {
  const old = H.chainNormalize({ done: { mq_07_hoa_than_kiep: true }, vars: { ng_dao_tam: -1, ng_sat_phat: 500 } });
  assert.equal(old.vars.ng_dao_tam, 0);
  assert.equal(old.vars.ng_sat_phat, 100);
  assert.equal(H.chainDefault().vars.ng_dao_tam, 50);
  const g = make('q_main_ngoc_tieu_tai_sinh');
  g.s.chain = old;
  assert.equal(H.chainStatus(g.s, 'q_main_ngoc_tieu_tai_sinh'), 'ready', 'người đã hoàn tất truyện cũ không bị khóa ngược');
  assert.throws(() => choose(g, 'mq_07_hoa_than_kiep', 'A'), /đã hoàn thành/);
  assert.equal(g.s.stone, 0);
});

test('save nhiều tuyến vẫn giữ cờ hồi sinh cuối truyện và cờ nhị phân đúng miền', () => {
  const keys = [...new Set(Object.values(D.STAGES).flatMap(s => s.choices.flatMap(c => c.fx.map(fx => fx.key))))];
  const vars = Object.fromEntries(keys.map(key => [key, 1]));
  vars.ng_hoi_sinh_xong = 1;
  vars.ng_ma_anh = 99;
  assert.ok(keys.length > 80, 'nội dung đã vượt giới hạn biến của bản cũ');
  const restored = H.chainNormalize({ vars });
  assert.equal(restored.vars.ng_hoi_sinh_xong, 1, 'không làm mất cờ cuối truyện do vị trí trong object');
  assert.equal(restored.vars.ng_ma_anh, 1, 'cờ true không được thành bộ đếm 99');
});

test('ân tông chủ 60 là ngưỡng cứu viện; đường thiện ý thực sự đạt được ngưỡng ấy', () => {
  const below = make('mq_05_huyet_cot_bach_ho', { ng_than_an: 59 });
  const enough = make('mq_05_huyet_cot_bach_ho', { ng_than_an: 60 });
  assert.match(H.chainLines(below.s, 'mq_05_s2')[0].text, /Hách Liên Như|lối cũ/);
  assert.match(H.chainLines(enough.s, 'mq_05_s2')[0].text, /tông chủ|Tông chủ/);
  const g = make(main[0][0]);
  for (const [id, q] of main.slice(0, 4)) {
    g.s.realm = q.realm[0]; g.s.stage = q.realm[1]; g.s.zone = q.zone;
    for (let steps = 0; !g.s.chain.done[id] && steps < 10; steps++) choose(g, id, 'A');
    assert.equal(g.s.chain.done[id], true, id);
    g.s.chain = H.chainNormalize(JSON.parse(JSON.stringify(g.s.chain)));
  }
  assert.ok(g.s.chain.vars.ng_than_an >= 60, 'không cần tự chèn chỉ số vào save để gặp cứu viện');
});

test('xem lại chọn được nhánh khác, không sửa save, nhật ký hoặc linh thạch', () => {
  const id = 'mq_04_thanh_moc_thanh_long', g = make(id);
  assert.equal(H.chainReplay(g.s, id), null, 'chưa hoàn thành thì phải chơi thật');
  choose(g, id, 'B');
  while (!g.s.chain.done[id]) choose(g, id, 'A');
  const before = JSON.stringify(g.s);
  const freeze = obj => { Object.freeze(obj); for (const value of Object.values(obj)) if (value && typeof value === 'object' && !Object.isFrozen(value)) freeze(value); };
  freeze(g.s);
  const replay = H.chainReplay(g.s, id);
  assert.equal(replay.scene().stage, D.QUESTS[id].first);
  assert.equal(replay.choose('A').stage, 'mq_04_re_cay', 'không bị nhánh B đã lưu chi phối');
  let scene = replay.scene();
  for (let steps = 0; scene.stage && steps < 10; steps++) scene = replay.choose('A');
  assert.equal(scene.done, true);
  assert.throws(() => replay.choose('A'), /không hợp lệ/);
  assert.equal(JSON.stringify(g.s), before);
});
