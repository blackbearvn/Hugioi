'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const NOW = 1_800_000_000_000;
const choices = {
  NPC001: ['de-dau', 'n001-tim-ve'], NPC002: ['ho-tran', 'len-duong'],
  NPC003: ['ke-chuyen', 'ti-thi'], NPC004: ['ke-que', 'giu-rieng'],
  NPC005: ['noi-that', 'can-than'], NPC010: ['hen-gap', 'chua-biet'],
  NPC011: ['giu-ky-vat', 'n011-giu-loi'], NPC012: ['ke-cho', 'khong-hen'],
  NPC013: ['tim-nguon', 'giu-hua'], NPC014: ['tim-van', 'giu-dao']
};
const make = () => new H.Game(H.createCharacter({
  name: 'An Hà', gender: 'nu', age: 18, race: 'pham', path: 'the', branch: 'ba_the',
  roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }
}, NOW, () => .99), () => .99);

test('mọi chủ đề và lựa chọn thị trấn cũ vẫn đọc, lưu và khóa lựa chọn qua engine thật', () => {
  assert.deepEqual(Object.keys(H.STORY.NPCS).sort(), Object.keys(choices).sort());
  for (const [npcId, optionIds] of Object.entries(choices)) {
    const tiers = H.STORY.NPCS[npcId];
    assert.deepEqual(tiers.confidant.choices.map(c => c.id), optionIds);
    for (const option of optionIds) {
      const g = make();
      g.s.npcAffinities[npcId] = 55;
      for (const [tier, suffix] of [['stranger', 'xa-la'], ['familiar', 'quen-biet'], ['confidant', 'tri-ky']]) {
        const id = 'npc-' + npcId + '-' + suffix;
        assert.equal(tiers[tier].id, id);
        g.storyMark({ id });
      }
      g.storyMark({ id: tiers.confidant.id, option });
      const restored = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
      assert.deepEqual(restored.story, g.s.story);
      const again = new H.Game(restored, () => .99);
      assert.doesNotThrow(() => again.storyMark({ id: tiers.confidant.id, option }));
      assert.throws(() => again.storyMark({ id: tiers.confidant.id, option: optionIds.find(id => id !== option) }), /không thể đổi/);
    }
  }
});

test('hội thoại không kể thay lựa chọn cốt truyện chưa xảy ra và có ID gọi lại rõ ràng', () => {
  const ids = new Set();
  for (const [npcId, tiers] of Object.entries(H.STORY.NPCS)) for (const scene of Object.values(tiers)) {
    for (const line of scene.lines) {
      assert.ok(line.id, scene.id);
      assert.ok(!ids.has(line.id), line.id); ids.add(line.id);
      assert.ok(['narrator', 'npc', 'player'].includes(line.who));
      assert.ok(line.text && line.text.length <= 240, line.id);
      assert.equal(line.text, line.text.normalize('NFC'));
      assert.doesNotMatch(line.text, /[{}]|�|\p{Script=Han}/u);
      assert.doesNotMatch(line.text, /ngươi đã cứu|ngươi gửi đồ về nhà đều|vụ khe đá|biến cố ở Bách Thảo/iu);
    }
    for (const choice of scene.choices || []) {
      assert.ok(choice.reply && choice.replyId, scene.id + '/' + choice.id);
      assert.ok(!ids.has(choice.replyId), choice.replyId); ids.add(choice.replyId);
    }
    assert.ok(tiers.confidant.lines.some(l => l.who === 'npc'), npcId + ': thỉnh giáo cần lời NPC');
  }
});

test('mọi lời thỉnh giáo thị trấn vẫn chạy độc lập với MC Thể tu và không đổi phần thưởng', () => {
  for (const npcId of Object.keys(choices)) {
    const g = make();
    g.s.npcAffinities[npcId] = 55;
    const before = g.s.qi;
    const response = g.relationInteract({ id: npcId, action: 'discuss' }, NOW);
    assert.equal(response.lines.length, 1);
    assert.equal(response.lines[0].text, H.STORY.NPCS[npcId].confidant.lines.find(l => l.who === 'npc').text);
    assert.ok(response.gain > 0 && g.s.qi > before, npcId);
  }
});
