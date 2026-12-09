'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const A = require('../data/adventures.js');
const NOW = 1_800_000_000_000;

test('lời dẫn bí cảnh và cơ duyên chung không gán giới tính, kiếm hay kết cục truyện cho đạo thân', () => {
  for (const entry of [...A.DUNGEONS, ...A.ENCOUNTERS]) {
    assert.ok(entry.desc && entry.desc.length <= 220, entry.id);
    assert.equal(entry.desc, entry.desc.normalize('NFC'), entry.id);
    assert.doesNotMatch(entry.desc, /Tiêu Ngọc|chàng|công tử|thiếu hiệp|sư huynh|thanh kiếm của ngươi|ngươi[^.!?]*(?:rút|tuốt) kiếm|bước vào tầng giới vực|đã bước sang[^.!?]*(?:giới|cảnh)/iu, entry.id);
  }
});

test('cơ duyên ghi đúng lời dẫn trước và sau tai họa Lạc Hà, không tự đổi chương hay giới vực', () => {
  for (const afterQ5 of [false, true]) {
    const g = new H.Game(H.createCharacter({ name: 'An Hà', gender: afterQ5 ? 'nu' : 'nam', age: 18,
      race: 'pham', path: afterQ5 ? 'the' : H.DEFAULT_PATH, branch: afterQ5 ? 'ba_the' : '',
      roots: [72, 61, 45, 44, 33], rootType: 'Song',
      talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }
    }, NOW, () => .99), () => .99);
    if (afterQ5) {
      g.s.chain.done.mq_05_huyet_cot_bach_ho = NOW;
      g.s.chain.vars.ng_tieu_hon = 1;
    }
    const chain = JSON.stringify(g.s.chain), realm = g.s.realm;
    for (const encounter of A.ENCOUNTERS) {
      const result = g.resolveEncounter(encounter, NOW);
      assert.ok(result.text.startsWith(encounter.desc + ' '), encounter.id);
      assert.equal(g.s.encounter.journal[encounter.id].count, 1, encounter.id);
    }
    assert.equal(g.s.realm, realm);
    assert.equal(JSON.stringify(g.s.chain), chain);
    const restored = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
    assert.equal(restored.encounter.total, A.ENCOUNTERS.length);
    for (const entry of restored.encounter.recent) {
      const encounter = A.ENCOUNTERS.find(e => e.id === entry.id);
      assert.ok(entry.text.startsWith(encounter.desc + ' '), entry.id);
    }
  }
});
