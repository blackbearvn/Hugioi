/* Thử tuyển tông môn: đo linh căn/thể chất ngay khi ứng tuyển, đạt thì nhập môn, không đạt thì vẫn là tán tu. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');

const game = (type, path = 'phap', extra = {}) => {
  const g = new H.Game(H.create(1700000000000), () => 0.5);
  Object.assign(g.s, { rootMeasured: true, rootType: type, rootSub: '', roots: [70, 20, 20, 20, 20], path, ...extra });
  return g;
};

test('ứng tuyển khi chưa đo: tự đo rồi tông quyết định ngay', () => {
  const g = new H.Game(H.create(1700000000000), () => 0.5);
  assert.equal(g.s.rootMeasured, false);
  const r = g.sectTrial({ id: 'huyetsat' });
  assert.equal(r.first, true);
  assert.equal(g.s.rootMeasured, true);
  assert.equal(r.accepted, !!H.sectDiscipleForRoot(g.s.rootType, 'huyetsat'));
  assert.equal(g.s.sect.joined, r.accepted);
});

test('đạt: vào tông với danh phận theo căn cơ', () => {
  const g = game('Thiên'), r = g.sectTrial({ id: 'thanhvan' });
  assert.equal(r.accepted, true);
  assert.equal(g.s.sect.joined, true);
  assert.equal(g.s.sect.id, 'thanhvan');
  assert.equal(r.disciple.id, 'than_truyen');
});

test('không đạt: vẫn là tán tu và thử được tông khác', () => {
  const g = game('Ngụy'), refused = g.sectTrial({ id: 'thanhvan' });
  assert.equal(refused.accepted, false);
  assert.equal(refused.reason, 'can_co');
  assert.equal(g.s.sect.joined, false);
  const ok = g.sectTrial({ id: 'huyetsat' });
  assert.equal(ok.accepted, true);
  assert.equal(g.s.sect.id, 'huyetsat');
});

test('Thanh Vân từ chối người đã lộ ma khí', () => {
  const g = game('Thiên', 'phap', { demon: { active: true, known: true, origin: 'heart_demon' } });
  const r = g.sectTrial({ id: 'thanhvan' });
  assert.equal(r.accepted, false);
  assert.equal(r.reason, 'ma_khi');
});

test('đã là đệ tử thì không thử tuyển lại', () => {
  const g = game('Thiên'); g.sectTrial({ id: 'thanhvan' });
  assert.throws(() => g.sectTrial({ id: 'huyetsat' }), /Đã là đệ tử/);
});

test('thể tu: tên thể chất theo cùng thang linh căn', () => {
  const name = (type, sub = '', roots = []) => H.bodyConstitution(type, sub, roots).name;
  assert.equal(name('Vô'), 'Phàm Thai · Nhược Thể');
  assert.equal(name('Tứ hành'), 'Bình Phàm Tạp Thể');
  assert.equal(name('Tam hành'), 'Cương Kiện Thể');
  assert.equal(name('Song'), 'Linh Nhục Thể');
  assert.equal(name('Thiên', '', [70, 20, 20, 20, 20]), 'Cương Kim Thể');
  assert.equal(name('Thiên', '', [20, 20, 20, 90, 20]), 'Thuần Dương Thể');
  assert.equal(name('Dị', 'loi'), 'Lôi Thể');
  assert.equal(name('Hỗn Độn'), 'Hỗn Độn Thể');
});
