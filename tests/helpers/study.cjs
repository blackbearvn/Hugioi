'use strict';
const assert = require('node:assert/strict');
const { H, NOW, make } = require('./item-system.cjs');
function student(realm = 3) {
  const g = make('kiem');
  Object.assign(g.s, { realm, stage: 1, qi: 0, totalRunExp: 0 });
  g.s.progress.meditate = 60;
  // Không chọn nội công TOC: tốc độ tu vi của sách đó đổi theo thuần thục,
  // trong khi các ca này cần cô lập đồng hồ Tham ngộ với tốc độ tu vi cố định.
  const x = H.ITEMS.find(x => x.kind === 'BT' && !x.system2 && !x.bodyOnly && x.tier === realm && x.effect === 'SAT');
  assert.ok(x, 'fixture có sách cùng bậc');
  g.s.learned[x.code] = .05; g.s.activeManuals = [x.code];
  return { g, key: x.code };
}
const close = (a, b, message) => assert.ok(Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(b)), message || `${a} ≈ ${b}`);
module.exports = { H, NOW, student, close };
