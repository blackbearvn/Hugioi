'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { H, NOW, student } = require('./helpers/study.cjs');
const A = require('../client/assets/assets.js');
const { clientSource } = require('./helpers/client-source.js');
function fixture() {
  const { g, key } = student(), session = { game: g, subscribe() {}, serverNow: () => NOW };
  const env = { HU_GAME: H, HU_ASSETS: A, HU_UI: {}, document: { getElementById() {}, querySelectorAll: () => [], addEventListener() {}, baseURI: 'http://local/' },
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } },
    HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) } };
  env.window = env;
  for (const file of ['client/ui/core.js', 'client/ui/screens/idle.js']) vm.runInNewContext(clientSource(file), env);
  const ui = env.HU_UI; ui.toast = () => {}; ui.go = () => {}; ui.refresh = () => {}; ui.current = 'retreat';
  return { g, key, ui };
}
test('Bế quan cho chọn sách dự phòng, hiện đánh đổi/ETA và nguồn hỗ trợ dù tu vi đầy', () => {
  const { g, key, ui } = fixture(); g.s.activeManuals = [];
  g.s.stage = H.F.STAGES[g.s.realm]; g.s.qi = g.need();
  ui.view.retreatMode = 'study'; ui.view.studyCode = key;
  const html = ui.screens.retreat.render();
  assert.match(html, /data-study-book/); assert.ok(html.includes('value="' + key + '" selected'));
  assert.match(html, /25%/); assert.match(html, /Dự kiến viên mãn/);
  assert.match(html, /Ngộ Tính hậu thiên/); assert.match(html, /data-act="studyBuy"/);
  assert.match(html, /data-act="studyMentor"/);
  assert.doesNotMatch(html, /data-act="retreatStart"[^>]*disabled/);
});
test('Lệnh nhập quan chỉ gửi mã sách/phương thức/thời lượng đã chọn, không gửi hệ số', async () => {
  const { key, ui } = fixture(); const sent = [];
  ui.command = async (...args) => sent.push(args);
  ui.view.retreatMode = 'study'; ui.view.studyCode = key;
  await ui.actions.retreatStart(null, { duration: '7200' });
  assert.deepEqual(JSON.parse(JSON.stringify(sent)), [['startRetreat', { duration: 7200, mode: 'study', code: key }]]);
});
test('Báo cáo Tham ngộ ghi tiến độ sách và tự xuất quan khi viên mãn', () => {
  const { g, key, ui } = fixture();
  g.s.learned[key] = .999;
  g.startRetreat({ mode: 'study', code: key, duration: 7200 }, NOW);
  g.advance(NOW + 60000);
  const html = ui.screens.retreat.render();
  assert.match(html, /Công pháp đã thuần thục 100%/);
  assert.match(html, /99,9%.*100%/);
  assert.match(html, /data-go="character:skills"/);
});
test('Mô tả hỗ trợ giữ đúng20%/120phút ở mọi phẩm, kỳ trân giải thích mốc cùng họ', () => {
  const { ui } = fixture();
  for (const key of ['PILL-STUDY-001', 'PILL-STUDY-001@4']) {
    assert.match(ui.kit.pillEffectText(H.item(key)), /20%.*120 phút/);
    assert.match(JSON.stringify(ui.kit.itemEffectSections(H.item(key))), /50%/);
  }
  assert.match(JSON.stringify(ui.kit.itemEffectSections(H.item('GFT-STUDY-002'))), /cùng họ/i);
});
