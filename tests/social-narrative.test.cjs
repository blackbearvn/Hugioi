'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const S = require('../data/social.js');
const NOW = 1_800_000_000_000;
const make = () => new H.Game(H.createCharacter({ name: 'An Hà', gender: 'nu', age: 18, race: 'pham',
  path: 'the', branch: 'ba_the', roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }
}, NOW, () => .99), () => .99);

test('lời chào đạo hữu không mặc định đạo thân cầm kiếm, bị thương hay vừa bế quan', () => {
  const ids = new Set();
  for (const p of [...S.FRIENDS, ...S.DAO]) {
    assert.ok(p.lineId && !ids.has(p.lineId), p.id); ids.add(p.lineId);
    assert.equal(p.line, p.line.normalize('NFC'));
    assert.doesNotMatch(p.line, /ngươi lại tới luyện kiếm|vết thương cũ|lần bế quan này|[{}]|�/iu);
  }
  for (const steps of Object.values(S.NPC_QUESTS)) for (const step of steps) {
    assert.doesNotMatch(step.name, /tay kiếm|lời hẹn cuối|dị bảo/iu);
    assert.ok(step.name && step.desc);
  }
});

test('cả năm vai trò giữ ba bước yêu cầu và thưởng thật cho đạo thân Thể tu', () => {
  const seen = new Set();
  for (const [id, npc] of Object.entries(H.DESIGN.npc)) {
    const role = npc['vai trò'];
    if (!S.NPC_QUESTS[role] || seen.has(role)) continue;
    seen.add(role);
    const g = make(); g.s.npcAffinities[id] = 55;
    for (let step = 0; step < 3; step++) {
      const info = g.npcQuestInfo(id), need = info.def.need;
      assert.equal(info.step, step);
      assert.equal(info.def, S.NPC_QUESTS[role][step]);
      if (need.type === 'kill') {
        assert.equal(g.npcQuest({ id }).accepted, true);
        assert.throws(() => g.npcQuest({ id }), /Chưa đủ/);
        g.s.progress.kill += need.count;
      } else if (need.type === 'gift') g.add(npc.likes, need.count);
      else g.s.stone += info.cost;
      const before = g.s.npcAffinities[id], cost = need.type === 'stone' ? info.cost : 0, stock = g.s.stone;
      const result = g.npcQuest({ id });
      assert.equal(result.completed, true);
      assert.ok(result.text.includes(info.def.name));
      assert.equal(result.finished, step === 2);
      assert.equal(g.s.npcAffinities[id], Math.min(100, before + info.def.reward.affinity));
      if (cost) assert.equal(g.s.stone, stock - cost);
    }
    assert.equal(g.npcQuestInfo(id).done, true);
    const restored = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
    assert.equal(restored.npcQuests[id].step, 3);
  }
  assert.deepEqual([...seen].sort(), Object.keys(S.NPC_QUESTS).sort());
});
