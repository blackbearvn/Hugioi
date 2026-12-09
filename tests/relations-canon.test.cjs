'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const D = require('../data/relations.js');
const NOW = 1_800_000_000_000;
const make = () => new H.Game(H.createCharacter({
  name: 'An Hà', gender: 'nu', age: 18, race: 'pham', path: 'the', branch: 'ba_the',
  roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }
}, NOW, () => .99), () => .99);
const recollect = (npc, stage, option, flag) => {
  const g = make();
  if (stage) g.s.chain.picks[stage] = option;
  if (flag) g.s.chain.vars[flag] = 1;
  return H.relationInfo(g.s, npc).memories.map(m => m.text).join(' ');
};

test('ký ức các nhánh cũ gọi lại đúng việc của canon Lạc Hà, không kể lại phiên bản cũ', () => {
  const mac = recollect('mac_truong_canh', null, null, 'giu_duoc_tran_thu');
  assert.match(mac, /trận bàn|hộ đài/);
  assert.doesNotMatch(mac, /rễ|trận thụ/);
  assert.match(recollect('mac_truong_canh', 'mq_04_s1', 'C'), /trận bàn/);
  const vòng = recollect('to_van_han', 'mq_01_s1', 'B');
  assert.match(vòng, /đường vòng/);
  assert.doesNotMatch(vòng, /bỏ chạy/);
  assert.match(recollect('hach_lien_nhu', 'mq_05_s1', 'A'), /đoàn|trẻ/);
  assert.match(recollect('hach_lien_nhu', 'mq_05_s1', 'B'), /khói|suối/);
  assert.match(recollect('hach_lien_nhu', 'mq_05_s1', 'C'), /Cốt Ngọc/);
  assert.match(recollect('hach_lien_cot', 'mq_05_s2', 'A'), /ba.*quyền/);
  assert.match(recollect('hach_lien_cot', 'mq_05_s2', 'C'), /Bạch Hổ/);
  assert.match(recollect('to_van_han', 'mq_06_s1', 'B'), /hạ sát Hoàng Phong Tử/);
  const rút = recollect('to_van_han', 'mq_07_s1', 'B');
  assert.match(rút, /rút linh lực ngoại trận/);
  assert.match(rút, /Thẩm Mặc/);
  assert.match(rút, /bị thương/);
  const g = make(); g.s.chain.done.mq_07_hoa_than_kiep = NOW;
  const thẩm = H.relationInfo(g.s, 'tham_mac').memories.map(m => m.text).join(' ');
  assert.match(thẩm, /chưa rõ|chưa.*khẳng định/);
  assert.doesNotMatch(thẩm, /đã.*bước qua giới môn/);
});

test('hồ sơ và lời thân thiết dùng được trước mọi việc phụ với đạo thân nữ Thể tu', () => {
  for (const p of Object.values(D.profiles)) {
    assert.notEqual(p.bio, p.greeting, p.id + ': tiểu sử tách khỏi lời chào');
    for (const text of [p.bio, p.greeting, p.close].filter(Boolean)) {
      assert.equal(text, text.normalize('NFC'), p.id);
      assert.ok(text.length <= 260, p.id);
      assert.doesNotMatch(text, /Ngươi.*giúp dưới Hàn Tuyền|như ngươi nói|Chỗ ngươi đánh dấu|ngươi bảo sẽ kể|kiếm bớt run|Đồ đệ về/iu, p.id);
    }
    if (p.reserved) continue;
    const g = make();
    g.s.relations.contacts[p.id] = { metAt: NOW, favor: 100, day: D.dayOf(NOW), gifts: 0, visits: 0, discussions: 0 };
    if (p.kind === 'town') g.s.npcAffinities[p.id] = 55;
    assert.equal(H.relationInfo(g.s, p.id).memories.length, 0);
    const response = g.relationInteract({ id: p.id, action: 'visit' }, NOW);
    assert.equal(response.lines[0].text, p.close, p.id);
  }
});

test('ký ức chỉ xuất hiện theo lựa chọn đã lưu, mâu thuẫn vẫn chặn quan hệ sau khôi phục', () => {
  const g = make();
  g.s.chain.picks.mq_05_s1 = 'C';
  g.s.chain.picks.mq_07_s1 = 'B';
  g.s.relations.contacts.hach_lien_nhu = { metAt: NOW, favor: 100, day: D.dayOf(NOW), visits: 0, gifts: 0, discussions: 0 };
  const restored = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
  const nhu = H.relationInfo(restored, 'hach_lien_nhu');
  assert.equal(nhu.score, 19);
  assert.ok(nhu.memories.some(m => m.id === 'cuop-ngoc'));
  assert.ok(!nhu.memories.some(m => ['cuu-tre', 'hoa-mu'].includes(m.id)));
  assert.ok(!nhu.actions.visit.available && !nhu.actions.gift.available);
  const van = H.relationInfo(restored, 'to_van_han');
  assert.ok(van.memories.some(m => m.id === 'rut-tran'));
  assert.ok(!van.memories.some(m => m.id === 'ha-sat'));
});
