/* Tự động giao chiến chạy trên engine thật: chính sách chọn hành động, engine xác nhận. Không được tự dừng giữa chừng
   chỉ vì công pháp đang hồi chiêu, và không bao giờ gửi một lệnh mà engine từ chối. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers/play.js');
const H = require('../engine/game.js');
const { choose } = require('../client/ui/auto-battle.js');

const ctxOf = (g, b) => {
  const s = g.s, st = g.stats();
  const manuals = s.activeManuals.filter(k => H.MANUALS.school(H.item(k)) === 'ngoai').map(code => {
    const sk = H.MANUALS.skillOf(H.item(code));
    return { code, kind: sk.kind, cd: b.cd['m:' + code] || 0, mpCost: g.manualCost(code), damage: sk.kind === 'attack' ? H.MANUALS.attackMultiplier(sk, g.manualPower(code)) : 0 };
  });
  return { mode: 'explore', hp: s.hp, maxHp: st.HP, mp: s.mp, maxMp: g.maxMp(), heavy: b.intent === 'heavy', manuals, artifacts: [], items: [], over: b.state !== 'active' };
};

async function fight(codes, enemyScale) {
  const t = await setup(); await t.create();
  const now = t.clock.now, g = new H.Game(structuredClone(await t.state()));
  g.s.lastUpdate = now;
  const seq = [.1, .1, .99]; let i = 0;
  g.rng = () => seq[Math.min(seq.length - 1, i++)];
  g.startExploration({}, now);
  g.s.enemyKind = 'thường'; g.exploreChoice({ index: 0 }, now);
  g.rng = () => .5;
  g.s.hp = g.stats(now).HP; g.s.mp = g.maxMp();
  g.s.activeManuals = [];
  for (const c of codes) { g.s.learned[c] = g.s.learned[c] || { level: 1, exp: 0 }; g.s.activeManuals.push(c); }
  const b = g.s.exploration.active.battle;
  b.enemyMax = b.enemyHp = b.enemyMax * enemyScale;
  return { g, b, now };
}

test('một công pháp tấn công: tự động vẫn đánh tiếp qua lượt hồi chiêu bằng Thủ thế, không tự dừng và không gửi lệnh bị từ chối', async () => {
  const { g, b, now } = await fight(['BT-002'], 6);
  let attacks = 0, waits = 0;
  for (let n = 0; n < 40 && b.state === 'active'; n++) {
    const pick = choose(ctxOf(g, b));
    if (!pick) break;
    assert.ok(['manual', 'guard'].includes(pick.action), pick.action);
    g.battleAct({ action: pick.action, ...(pick.code ? { code: pick.code } : {}) }, now);
    pick.action === 'manual' ? attacks++ : waits++;
  }
  assert.ok(attacks >= 3, 'đánh nhiều lượt, không dừng sau lượt đầu (đã đánh ' + attacks + ')');
  assert.ok(waits >= 1, 'có chờ hồi chiêu bằng Thủ thế');
});

test('tự động chỉ dừng khi hết linh lực hoặc trận kết thúc, không dừng vì hồi chiêu', async () => {
  const { g, b, now } = await fight(['BT-002', 'BT-003'], 3);
  let stopped = null;
  for (let n = 0; n < 80 && b.state === 'active'; n++) {
    const pick = choose(ctxOf(g, b));
    if (!pick) { stopped = { mp: g.s.mp, cd: { ...b.cd } }; break; }
    g.battleAct({ action: pick.action, ...(pick.code ? { code: pick.code } : {}) }, now);
  }
  if (stopped) {
    const cost = Math.min(...['BT-002', 'BT-003'].map(c => g.manualCost(c)));
    assert.ok(stopped.mp < cost || g.s.hp / g.stats().HP < .4, 'dừng chỉ vì thiếu linh lực hoặc sinh lực thấp: ' + JSON.stringify(stopped));
  } else assert.notEqual(b.state, 'active');
});
