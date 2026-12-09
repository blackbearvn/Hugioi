/* Chuỗi nhiệm vụ gắn bản đồ: điều kiện, lựa chọn có xác thực, thưởng, khôi phục bản lưu. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const CHAIN = require('../data/quest-chain.js');
const NOW = 1_800_000_000_000;
const make = () => new H.Game(H.createCharacter({
  name: 'Vân Kiếm', gender: 'nam', age: 18, race: 'pham', roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, path: 'phap', branch: ''
}, NOW, () => .99), () => .99);
const choose = (g, quest, option) => g.questChoose({ quest, stage: H.chainStage(g.s, quest), option });

test('dữ liệu: mọi nhiệm vụ trỏ đúng màn, vùng và có lựa chọn hợp lệ', () => {
  for (const [id, q] of Object.entries(CHAIN.QUESTS)) {
    assert.ok(q.stages.every(s => CHAIN.STAGES[s]?.quest === id), id);
    assert.ok(q.zone >= 0 && q.zone <= 4, id);
    assert.ok(Object.hasOwn(CHAIN.LOCS, q.loc), id);
  }
  for (const [id, s] of Object.entries(CHAIN.STAGES)) {
    assert.ok(s.lines.length && s.choices.length, id);
    for (const c of s.choices) assert.ok(['A', 'B', 'C'].includes(c.id) && c.text, id);
  }
});

test('nhiệm vụ đầu mở từ đầu; nhiệm vụ sau bị khóa tới khi xong và đủ cảnh giới', () => {
  const g = make();
  assert.equal(H.chainStatus(g.s, 'mq_01_hon_dang_bach_thao'), 'ready');
  assert.equal(H.chainStatus(g.s, 'mq_02_lo_thuoc_nhiem_ta'), 'locked');
});

test('questChoose đi hết nhiệm vụ: ghi lựa chọn, đổi biến, trả thưởng, mở nhiệm vụ kế', () => {
  const g = make(), id = 'mq_01_hon_dang_bach_thao', stone = g.s.stone;
  const first = CHAIN.QUESTS[id].first;
  const r1 = choose(g, id, 'A');
  assert.equal(r1.done, false); assert.notEqual(r1.next, first);
  assert.equal(H.chainStatus(g.s, id), 'active');
  assert.equal(g.s.chain.picks[first], 'A');
  assert.ok(g.s.chain.vars.trong_nghia >= 1 && g.s.chain.vars.rep_thanh_van_kiem_tong >= 10);
  let result = r1, steps = 1;
  while (!result.done && steps++ < CHAIN.QUESTS[id].stages.length) result = choose(g, id, 'A');
  assert.equal(result.done, true);
  assert.equal(steps, 4);
  assert.equal(H.chainStatus(g.s, id), 'done');
  assert.equal(g.s.stone, stone + CHAIN.QUESTS[id].reward.stone);
  g.s.realm = 0; g.s.stage = 4;
  assert.equal(H.chainStatus(g.s, 'mq_02_lo_thuoc_nhiem_ta'), 'ready');
});

test('questChoose từ chối sai vùng, sai bước, nhiệm vụ khóa và lựa chọn lạ', () => {
  const g = make(), id = 'mq_01_hon_dang_bach_thao';
  assert.throws(() => g.questChoose({ quest: id, stage: CHAIN.QUESTS[id].stages[1], option: 'A' }), /bước hiện tại/);
  assert.throws(() => g.questChoose({ quest: 'mq_02_lo_thuoc_nhiem_ta', stage: 'mq_02_s1', option: 'A' }), /điều kiện/);
  assert.throws(() => g.questChoose({ quest: 'khong_co', stage: 'x', option: 'A' }), /Không tìm thấy/);
  g.s.zone = 3;
  assert.throws(() => choose(g, id, 'A'), /Hãy tới/);
});

test('lệnh qua protocol: tải trọng sai bị chặn', () => {
  const P = require('../engine/protocol/commands.js');
  assert.ok(P.types.includes('questChoose'));
  assert.throws(() => P.validate({ type: 'questChoose', payload: { quest: 'a', stage: 'b', option: 'Z' } }));
  assert.doesNotThrow(() => P.validate({ type: 'questChoose', payload: { quest: 'a', stage: 'b', option: 'A' } }));
});

test('bản lưu: chỉ khôi phục id hợp lệ và kẹp giá trị', () => {
  const g = make();
  g.s.chain = { done: { mq_01_hon_dang_bach_thao: true, bay: true }, at: { mq_02_lo_thuoc_nhiem_ta: 'mq_02_s2', mq_03_dau_gia_van_bao: 'nope' },
    picks: { mq_01_s1: 'A', mq_01_s2: 'Z' }, vars: { sat_khi: 9999, 'BAD KEY': 5, rep_x: -500 } };
  const back = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
  assert.deepEqual(back.chain.done, { mq_01_hon_dang_bach_thao: true });
  assert.deepEqual(back.chain.at, { mq_02_lo_thuoc_nhiem_ta: 'mq_02_s2' });
  assert.deepEqual(back.chain.picks, { mq_01_s1: 'A' });
  assert.deepEqual(back.chain.vars, { ...CHAIN.CANON.statDefaults, sat_khi: 100, rep_x: -100 });
});

test('bản đồ: mỗi địa điểm có nhiệm vụ đều có điểm nhiệm vụ đúng vùng', () => {
  const atlas = require('../client/ui/world-atlas-data.js');
  for (const [loc, info] of Object.entries(CHAIN.LOCS)) {
    const place = atlas.places.find(p => p.questLoc === loc);
    assert.ok(place, loc);
    assert.equal(place.zone, info.zone, loc);
    assert.equal(place.route, 'quest:board');
  }
});

test('nhiệm vụ phụ: có lời thoại, không lọt id thô vào văn bản, goto hợp lệ', () => {
  const sides = Object.entries(CHAIN.QUESTS).filter(([, q]) => q.kind === 'side');
  assert.ok(sides.length >= 17);
  for (const [id, q] of sides) {
    assert.ok(q.summary && q.reward.stone > 0, id);
    for (const sid of q.stages) {
      const st = CHAIN.STAGES[sid];
      assert.ok(st.lines.length >= 5 && st.choices.length >= 2, sid);
      for (const c of st.choices) {
        assert.ok(c.react.length, sid + c.id);
        for (const l of [...st.lines, ...c.react]) assert.ok(!/\b(?:loc|npc|sub)_[a-z_]+/.test(l.text), sid);
        assert.ok(c.goto === 'END_GAME' || CHAIN.STAGES[c.goto]?.quest === id, sid + c.goto);
      }
    }
  }
});
