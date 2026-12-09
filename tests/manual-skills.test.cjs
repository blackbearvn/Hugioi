'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');
H.SHOP_ENFORCE = false; // các bài kiểm thử này mua món bất kỳ; kệ hàng ngẫu nhiên có bài riêng
const C = require('../engine/protocol/commands.js');
const A = require('../client/assets/assets.js');
const M = H.MANUALS;
const { setup } = require('./helpers/play.js');
const { clientSource } = require('./helpers/client-source.js');
const NOW = 1_800_000_000_000;
const make = () => new H.Game(H.createCharacter({ name: 'Vân Hà', gender: 'nu', race: 'pham', age: 18,
  talent: { ngoTinh: 8 }, path: 'phap' }, NOW, () => .99), () => .99);
const learn = (g, code) => { g.add(code); g.learn({ code }, NOW); };
const issue = (g, type, payload) => C.execute(g, { type, payload }, NOW);

test('mọi công pháp mở đúng 1–5 kỹ năng theo Hạ, Trung, Thượng, Cực, Tuyệt phẩm', () => {
  for (const x of H.ITEMS.filter(x => x.kind === 'BT')) {
    for (let sub = 0; sub < 5; sub++) {
      const book = H.item(H.keyFor(x.code, sub)), skills = M.skillsOf(book);
      assert.equal(skills.length, M.school(book) === 'nghe' ? 0 : sub + 1, book.key);
      assert.ok(skills.length <= 5);
      skills.forEach((k, i) => {
        assert.equal(k.index, i); assert.equal(k.qualityRequired, i + 1);
        assert.ok(k.name && M.describeSkill(k));
        assert.ok(fs.existsSync(A.manualIcon(book, i).src));
      });
      if (M.school(book) === 'noi') assert.ok(Math.abs(skills.reduce((n, k) => n + k.share, 0) - 1) < 1e-10);
    }
  }
  assert.equal(new Set(M.skillsOf(H.item('BT-003@4')).map(k => A.manualIcon(H.item('BT-003@4'), k.index).index)).size, 5);
  assert.equal(M.skillOf(H.item('BT-002@0'), 1), null);
  assert.equal(M.skillOf(H.item('BT-002@4'), 5), null);
});

test('chiêu cùng công pháp dùng phí và hồi chiêu độc lập; bản lưu giữ cả khóa cũ lẫn khóa mới', () => {
  const g = make(), code = 'BT-003@4'; learn(g, code);
  const before = g.s.mp, cost = g.manualCost(code, 4);
  issue(g, 'castManual', { code, skillIndex: 4 });
  assert.equal(g.s.mp, before - cost);
  assert.ok(g.s.designCombat.manualCooldowns[M.cooldownKey(code, 4)] > NOW);
  assert.equal(g.s.designCombat.manualCooldowns[code], undefined);
  issue(g, 'castManual', { code });
  assert.ok(g.s.designCombat.manualCooldowns[code] > NOW);
  const saved = structuredClone(g.s);
  assert.throws(() => issue(g, 'castManual', { code, skillIndex: 4 }), /hồi chiêu/);
  assert.deepEqual(g.s, saved);
  assert.deepEqual(H.normalize(JSON.parse(JSON.stringify(g.s)), NOW).designCombat.manualCooldowns, g.s.designCombat.manualCooldowns);
});

test('không thể thi triển chiêu vượt phẩm chất hoặc gửi skillIndex ngoài 0–4', () => {
  const g = make(), code = 'BT-003@0'; learn(g, code);
  const saved = structuredClone(g.s);
  assert.throws(() => issue(g, 'castManual', { code, skillIndex: 4 }), /chưa mở/);
  assert.deepEqual(g.s, saved);
  for (const skillIndex of [-1, 5, 99, '1', 1.5, null]) for (const type of ['castManual', 'battleAct', 'dungeonAct']) {
    const payload = { code, skillIndex, ...(type === 'castManual' ? {} : { action: 'manual' }) };
    assert.throws(() => C.validate({ type, payload }), { code: 'INVALID_COMMAND' });
  }
});

test('cả năm chiêu xuất hiện trong thanh chiến đấu, được nhóm theo công pháp và có ID riêng', () => {
  const g = make(), code = 'BT-003@4'; g.s.activeManuals = []; learn(g, code);
  const ui = { s: () => g.s, g: () => g, kit: { $() {}, esc: String, num: String,
    img: () => '', skillImg: (code, cls, i) => '<span data-skill-icon="' + A.manualIcon(H.item(code), i).index + '"></span>' },
    resourceLabels: () => ({ mp: 'Linh lực' }) };
  const env = { HU_GAME: H, HU_ASSETS: A, HU_UI: ui, document: { addEventListener() {} } }; env.window = env;
  vm.runInNewContext(clientSource('client/ui/battle-stage.js'), env);
  const rows = ui.stage.manualRows({ ['m:' + M.cooldownKey(code, 4)]: 2 });
  assert.equal(rows.length, 5);
  assert.equal(rows[4].cd, 2); assert.equal(rows[0].cd, 0);
  const html = ui.stage.manualDeck(rows);
  assert.equal((html.match(/class="battle-skill /g) || []).length, 5);
  for (let index = 0; index < 5; index++) assert.ok(html.includes('data-skill-index="' + index + '"'));
  assert.ok(html.includes('data-manual="' + code + '"'));
  const four = H.ITEMS.filter(x => x.kind === 'BT' && M.school(x) === 'ngoai' && x.tier <= 1 && !x.designOnly && !x.bodyOnly).slice(0, 4);
  assert.equal(four.length, 4);
  g.s.activeManuals = []; g.s.learned = {};
  four.forEach(x => learn(g, H.keyFor(x.code, 4)));
  const full = ui.stage.manualRows(), fullHtml = ui.stage.manualDeck(full);
  assert.equal(full.length, 20);
  assert.equal((fullHtml.match(/class="battle-skill /g) || []).length, 20);
  assert.equal((fullHtml.match(/class="battle-technique-group"/g) || []).length, 4);
});

test('trận lịch luyện dùng đúng chiêu đã chọn và giữ hồi chiêu của từng chiêu khi tải lại', () => {
  const g = make(), code = 'BT-003@4'; learn(g, code);
  const rolls = [.1, .1, .99]; let n = 0;
  g.rng = () => rolls[Math.min(n++, rolls.length - 1)];
  g.startExploration({}, NOW); g.exploreChoice({ index: 0 }, NOW);
  const before = g.s.mp, cost = g.manualCost(code, 4);
  issue(g, 'battleAct', { action: 'manual', code, skillIndex: 4 });
  const battle = g.s.exploration.active.battle;
  assert.ok(battle.cd['m:' + M.cooldownKey(code, 4)] > 0);
  assert.ok(!battle.cd['m:' + code]);
  assert.equal(g.s.mp, before - cost);
  assert.ok(battle.log.some(line => line.includes(M.skillOf(H.item(code), 4).name)));
  const loaded = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
  assert.deepEqual(loaded.exploration.active.battle.cd, battle.cd);
});

test('bí cảnh dùng chiêu thứ năm, không khóa các chiêu còn lại của cùng công pháp', () => {
  const g = make(), code = 'BT-003@4'; learn(g, code);
  g.enterDungeon({ id: 'moc' }, NOW);
  issue(g, 'dungeonAct', { action: 'manual', code, skillIndex: 4 });
  assert.ok(g.s.dungeon.run.cd['m:' + M.cooldownKey(code, 4)] > 0);
  assert.ok(!g.s.dungeon.run.cd['m:' + code]);
  const before = structuredClone(g.s);
  assert.throws(() => issue(g, 'dungeonAct', { action: 'manual', code, skillIndex: 4 }), /hồi/);
  assert.deepEqual(g.s, before);
  issue(g, 'dungeonAct', { action: 'manual', code, skillIndex: 1 });
  assert.ok(g.s.dungeon.run.cd['m:' + M.cooldownKey(code, 1)] > 0);
  assert.deepEqual(H.normalize(JSON.parse(JSON.stringify(g.s)), NOW).dungeon.run.cd, g.s.dungeon.run.cd);
});

test('tự chiến chọn đúng chỉ số chiêu đang sẵn sàng trong cùng một công pháp', () => {
  const B = require('../client/ui/auto-battle.js');
  const result = B.choose({ mode: 'explore', hp: 100, maxHp: 100, mp: 100, maxMp: 100,
    manuals: [{ code: 'BT-002@4', skillIndex: 0, kind: 'attack', cd: 2, mpCost: 5, damage: 2 },
      { code: 'BT-002@4', skillIndex: 4, kind: 'attack', cd: 0, mpCost: 10, damage: 3 }] });
  assert.equal(result.code, 'BT-002@4'); assert.equal(result.skillIndex, 4);
});

test('PlayerService kiểm tra phẩm chất, trừ phí và giữ hồi chiêu của kỹ năng qua đồng bộ', async () => {
  const ctx = await setup(); await ctx.create();
  await ctx.patch(s => { s.stone = 1e6; });
  const code = 'BT-003@4';
  await ctx.cmd('buy', { code }); await ctx.cmd('learn', { code });
  await ctx.cmd('castManual', { code, skillIndex: 4 });
  const state = await ctx.state(), key = M.cooldownKey(code, 4);
  assert.ok(state.designCombat.manualCooldowns[key] > ctx.clock.now);
  await ctx.tick(1);
  assert.equal((await ctx.state()).designCombat.manualCooldowns[key], state.designCombat.manualCooldowns[key]);
});
