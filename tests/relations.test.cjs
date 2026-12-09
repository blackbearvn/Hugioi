'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const H = require('../engine/game.js');
const P = require('../engine/protocol/commands.js');
const D = require('../data/relations.js');
const { setup } = require('./helpers/play.js');
const NOW = 1_800_000_000_000;
const make = () => new H.Game(H.createCharacter({ name: 'Vân Hà', gender: 'nu', age: 18, race: 'pham', roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, path: 'phap', branch: '' }, NOW, () => .99), () => .99);
const interact = (g, id, action, code, now = g.s.lastUpdate) => g.relationInteract({ id, action, ...(code ? { code } : {}) }, now);

test('26 hồ sơ có ảnh thật, ký ức và nhiệm vụ trỏ tới nội dung tồn tại', () => {
  assert.equal(Object.keys(D.profiles).length, 26);
  const check = c => {
    if (c.all || c.any) (c.all || c.any).forEach(check);
    else if (c.pick) assert.ok(H.QUEST_CHAIN.STAGES[c.pick]?.choices.some(x => x.id === c.option), c.pick);
    else if (c.done) assert.ok(H.QUEST_CHAIN.QUESTS[c.done], c.done);
    else assert.ok(c.flag);
  };
  for (const p of Object.values(D.profiles)) {
    assert.ok(fs.existsSync(p.face), p.id);
    assert.ok(p.name && p.greeting);
    if (p.likes) assert.ok(H.item(p.likes), p.id);
    for (const q of p.quests) assert.ok(H.QUEST_CHAIN.QUESTS[q], q);
    p.memories.forEach(m => check(m.when));
    p.absent.forEach(a => check(a.when));
  }
});

test('gặp mặt, hỏi thăm, tặng lễ dùng chung thiện cảm cũ và mở đúng cấp trò chuyện', () => {
  const g = make();
  assert.equal(H.relationInfo(g.s, 'NPC001').known, false);
  interact(g, 'NPC001', 'meet');
  assert.equal(H.relationInfo(g.s, 'NPC001').known, true);
  assert.equal(interact(g, 'NPC001', 'visit').change, 3);
  assert.equal(interact(g, 'NPC001', 'gift', 'HERB-001').change, 5);
  assert.equal(g.s.npcAffinities.NPC001, 8);
  assert.equal(H.relationInfo(g.s, 'NPC001').label, 'Sơ giao');
  g.s.npcAffinities.NPC001 = 20;
  assert.equal(H.relationInfo(g.s, 'NPC001').label, 'Quen biết');
  assert.doesNotThrow(() => g.storyMark({ id: H.STORY.NPCS.NPC001.familiar.id }));
  assert.throws(() => g.storyMark({ id: H.STORY.NPCS.NPC001.confidant.id }), /Thiện cảm/);
  const restored = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW);
  assert.deepEqual(restored.relations, g.s.relations);
  assert.equal(H.relationInfo(restored, 'NPC001').score, 20);
});

test('lượt hỏi thăm và tặng lễ không thể vượt giới hạn, kể cả qua lệnh npcGift cũ', () => {
  const g = make();
  interact(g, 'NPC001', 'meet'); interact(g, 'NPC001', 'visit');
  const before = structuredClone(g.s);
  assert.throws(() => interact(g, 'NPC001', 'visit'), /hết lượt/);
  assert.deepEqual(g.s, before);
  for (let i = 0; i < 3; i++) g.npcGift({ id: 'NPC001', code: 'HERB-001' }, NOW);
  const after = structuredClone(g.s);
  assert.throws(() => g.npcGift({ id: 'NPC001', code: 'HERB-001' }, NOW), /hết lượt/);
  assert.deepEqual(g.s, after);
});

test('lượt đổi đúng nửa đêm UTC+7 và giữ số đã dùng sau khi tải lại', () => {
  const g = make(), boundary = H.relationInfo(g.s, 'NPC001').resetAt;
  interact(g, 'NPC001', 'meet', null, boundary - 1000);
  interact(g, 'NPC001', 'visit', null, boundary - 1000);
  g.s = H.normalize(g.s, boundary - 1);
  assert.equal(H.relationInfo(g.s, 'NPC001', boundary - 1).actions.visit.available, false);
  assert.equal(H.relationInfo(g.s, 'NPC001', boundary).actions.visit.available, true);
  assert.equal(interact(g, 'NPC001', 'visit', null, boundary).change, 3);
  assert.equal(g.s.relations.contacts.NPC001.visits, 1);
});

test('quà lạ không tăng thiện cảm, quà ghét giảm; quà thiếu hoặc đang trang bị không bị tiêu', () => {
  const g = make(); interact(g, 'NPC001', 'meet'); g.s.npcAffinities.NPC001 = 20;
  const stock = g.count('HERB-002');
  assert.equal(interact(g, 'NPC001', 'gift', 'HERB-002').change, 0);
  assert.equal(g.count('HERB-002'), stock - 1);
  g.s.equipment.push('EQ-001');
  const before = structuredClone(g.s);
  assert.throws(() => interact(g, 'NPC001', 'gift', 'EQ-001'), /tháo pháp bảo/);
  assert.throws(() => interact(g, 'NPC001', 'gift', 'EQ-999999'), /lễ vật/);
  assert.deepEqual(g.s, before);
  g.s.equipment = [];
  assert.equal(interact(g, 'NPC001', 'gift', 'EQ-001').change, -5);
  assert.equal(g.s.npcAffinities.NPC001, 15);
});

test('nhân vật truyện chỉ kết giao sau khi gặp; Lam gia có lối gặp trước điều kiện thiện cảm', () => {
  const g = make();
  assert.throws(() => interact(g, 'to_van_han', 'meet'), /cốt truyện/);
  g.s.chain.picks.mq_01_s1 = 'A';
  assert.equal(H.relationInfo(g.s, 'to_van_han').known, true);
  assert.equal(H.relationInfo(g.s, 'to_van_han').score, 20);
  assert.equal(interact(g, 'to_van_han', 'visit').change, 3);
  g.s.realm = 2; g.s.zone = 0;
  assert.throws(() => interact(g, 'lam_nguyet_nhi', 'meet'), /Tới Huyền Băng Cốc/);
  g.s.zone = H.QUEST_CHAIN.LOCS.loc_huyen_bang_coc.zone;
  interact(g, 'lam_nguyet_nhi', 'meet');
  assert.equal(H.relationInfo(g.s, 'lam_nguyet_nhi').known, true);
  g.s.relations.contacts.lam_nguyet_nhi.favor = 25;
  assert.equal(H.chainStatus(g.s, 'hq_01_day_han_tuyen'), 'ready');
});

test('ký ức hạ sát, hút trận và cướp ngọc giới hạn quan hệ dù đã có nhiều thiện cảm', () => {
  const g = make();
  for (const [id, stage, option] of [['to_van_han', 'mq_06_s1', 'B'], ['to_van_han', 'mq_07_s1', 'B'], ['hach_lien_nhu', 'mq_05_s1', 'C']]) {
    g.s.chain.picks[stage] = option;
    g.s.relations.contacts[id] = { metAt: NOW, favor: 100, day: D.dayOf(NOW), gifts: 0, visits: 0, discussions: 0 };
    const r = H.relationInfo(g.s, id);
    assert.ok(r.grievance && r.score <= 19);
    const before = structuredClone(g.s);
    assert.throws(() => interact(g, id, 'gift', D.profiles[id].likes));
    assert.deepEqual(g.s, before);
  }
});

test('người đã chết không xuất hiện trở lại và không thể hỏi thăm hay tặng quà', () => {
  const g = make();
  for (const [id, stage] of [['hoang_phong_tu', 'mq_06_s1'], ['tan_phong', 'hq_02_s1']]) {
    g.s.chain.picks[stage] = 'B';
    assert.equal(H.relationInfo(g.s, id).label, 'Đã mất');
    for (const action of ['meet', 'visit', 'gift', 'discuss']) assert.throws(() => interact(g, id, action, action === 'gift' ? 'PILL-001' : null), /không thể gặp lại/i);
  }
});

test('Tần Phong rời vùng theo lựa chọn đổi sơ đồ thì không xuất hiện ở Thanh Mộc Cốc', () => {
  const g = make();
  g.s.chain.picks.hq_02_s1 = 'C';
  const r = H.relationInfo(g.s, 'tan_phong');
  assert.equal(r.label, 'Đã rời đi');
  assert.ok(r.memories.some(m => m.id === 'roi-di'));
  assert.ok(Object.values(r.actions).every(a => !a.available));
  assert.throws(() => interact(g, 'tan_phong', 'visit'), /rời khỏi vùng/);
});

test('thỉnh giáo cần tín nhiệm, có trần ngày, không nhận tu vi khi đầy hoặc đang giao chiến', () => {
  const g = make(); interact(g, 'NPC002', 'meet');
  assert.throws(() => interact(g, 'NPC002', 'discuss'), /thiện cảm 55/);
  g.s.npcAffinities.NPC002 = 55;
  g.s.auto = true;
  assert.throws(() => interact(g, 'NPC002', 'discuss'), /giao chiến/);
  g.s.auto = false; g.s.qi = g.need();
  assert.throws(() => interact(g, 'NPC002', 'discuss'), /đầy/);
  assert.equal(g.s.relations.contacts.NPC002.discussions, 0);
  g.s.qi = 0;
  assert.ok(interact(g, 'NPC002', 'discuss').gain > 0);
  assert.throws(() => interact(g, 'NPC002', 'discuss'), /hết lượt/);
});

test('việc đã nhận vẫn đi tiếp nếu lựa chọn làm mất thiện cảm giữa chừng', () => {
  const g = make(), id = 'hq_22_dan_phuong_thanh_tam'; g.s.realm = 2; g.s.zone = 0;
  g.s.chain.vars.hao_cam_luc_duoc_tran = 30;
  g.questChoose({ quest: id, stage: 'hq_22_dan_phuong_thanh_tam_s1', option: 'C' });
  assert.ok(H.relationInfo(g.s, 'luc_duoc_tran').score < 30);
  assert.equal(H.chainStatus(g.s, id), 'active');
  assert.equal(g.questChoose({ quest: id, stage: 'hq_22_dan_phuong_thanh_tam_s2', option: 'A' }).done, true);
});

test('theo dõi không biến nhân vật chưa gặp thành đã quen; bản lưu chỉ giữ ID và lịch sử hợp lệ', () => {
  const g = make();
  g.relationPin({ id: 'to_van_han', pinned: true }, NOW);
  assert.equal(H.relationInfo(g.s, 'to_van_han').known, false);
  assert.equal(H.relationInfo(g.s, 'to_van_han').pinned, true);
  const saved = D.normalize({ contacts: { NPC001: { favor: 999, metAt: Infinity, gifts: Infinity, pinned: true }, stranger: { favor: 100 } },
    history: Array.from({ length: 40 }, () => ({ id: 'NPC001', action: 'gift', delta: 999, at: NOW, code: 'HERB-001' })) }, NOW);
  assert.equal(saved.contacts.NPC001.favor, 100);
  assert.equal(saved.contacts.NPC001.metAt, 0);
  assert.equal(saved.contacts.NPC001.gifts, 0);
  assert.equal(saved.contacts.stranger, undefined);
  assert.equal(saved.history.length, D.RULES.historyLimit);
  assert.equal(saved.history[0].delta, 100);
});

test('protocol chỉ nhận ID/hành động; không nhận điểm, thời gian hay phần thưởng do client gửi', () => {
  assert.doesNotThrow(() => P.validate({ type: 'relationInteract', payload: { id: 'NPC001', action: 'visit' } }));
  for (const extra of [{ affinity: 100 }, { now: NOW }, { reward: 999 }])
    assert.throws(() => P.validate({ type: 'relationInteract', payload: { id: 'NPC001', action: 'visit', ...extra } }));
  assert.throws(() => P.validate({ type: 'relationPin', payload: { id: 'NPC001', pinned: 'true' } }));
  assert.throws(() => P.validate({ type: 'relationInteract', payload: { id: 'NPC001', action: 'force' } }));
});

test('máy chủ lưu quan hệ, từ chối lặp lượt và replay receipt không tiêu quà hai lần', async () => {
  const t = await setup(); await t.create();
  await t.cmd('relationInteract', { id: 'NPC001', action: 'meet' });
  await t.cmd('relationInteract', { id: 'NPC001', action: 'visit' });
  const stock = (await t.state()).bag['HERB-001'];
  const body = { protocolVersion: P.VERSION, requestId: 'relationship-gift-receipt', expectedRevision: t.rev,
    type: 'relationInteract', payload: { id: 'NPC001', action: 'gift', code: 'HERB-001' } };
  const first = await t.service.command(t.owner, t.id, body);
  const replay = await t.service.command(t.owner, t.id, body);
  assert.equal(replay.replayed, true);
  assert.deepEqual(replay.result, first.result);
  t.rev = first.revision;
  const s = await t.state();
  assert.equal(s.bag['HERB-001'], stock - 1);
  assert.equal(s.npcAffinities.NPC001, 8);
  assert.equal(s.relations.contacts.NPC001.gifts, 1);
  await assert.rejects(t.cmd('relationInteract', { id: 'NPC001', action: 'visit' }), /hết lượt/);
  const loaded = await t.service.sync(t.owner, t.id, {});
  assert.equal(loaded.state.relations.contacts.NPC001.visits, 1);
  assert.equal(loaded.state.npcAffinities.NPC001, 8);
});
