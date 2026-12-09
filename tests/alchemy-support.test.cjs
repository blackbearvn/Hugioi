'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const H = require('../engine/game.js');
const { fixture } = require('./helpers/multiplayer.js');

async function pair() {
  const t = await fixture(), learner = await t.create(), tutor = await t.create();
  await tutor.patch(s => { s.path = 'phap'; s.branch = 'dan'; });
  t.friend(learner, tutor);
  return { t, learner, tutor };
}

test('nhờ luyện đan cần Đan tu và bạn bè, không trừ phí trước khi chấp nhận', async () => {
  const { t, learner, tutor } = await pair();
  const a = await learner.state(), b = await tutor.state();
  const requested = await t.act(learner, 'partner', 'requestTutoring', tutor);
  assert.equal(requested.state.stone, a.stone);
  assert.equal((await tutor.state()).stone, b.stone);
  assert.equal(requested.state.alchemySupport.offer.tutorPlayerId, tutor.id);
  assert.equal(requested.data.tutoring.fee, 100);
  assert.equal((await t.social.read(tutor.owner, 'partner')).data.contacts.find(c => c.id === learner.owner).incomingTutoring, true);
  await assert.rejects(t.act(learner, 'partner', 'requestTutoring', tutor), /đang chờ/i);
});

test('hai bên đồng ý mới chuyển đúng phí và cấp ba mẻ, replay không trả phí lại', async () => {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  const beforeA = await learner.state(), beforeB = await tutor.state(), requestId = crypto.randomUUID();
  const accepted = await t.act(tutor, 'partner', 'acceptTutoring', learner, requestId);
  assert.equal(accepted.result.action, 'acceptTutoring');
  const afterA = await learner.state(), afterB = await tutor.state();
  assert.equal(afterA.stone, beforeA.stone - 100);
  assert.equal(afterB.stone, beforeB.stone + 100);
  assert.equal(afterA.alchemySupport.offer, null);
  assert.deepEqual(afterA.alchemySupport.boost, { remaining: 3, tutorPlayerId: tutor.id, tutorName: afterB.name });
  assert.equal(afterA.alchemySupport.readyAt, t.clock.now + 3600000);
  t.clock.now += 7200000;
  assert.equal((await t.act(tutor, 'partner', 'acceptTutoring', learner, requestId)).replayed, true);
  assert.equal((await learner.state()).stone, afterA.stone);
  assert.equal((await tutor.state()).stone, afterB.stone);
});

test('chỉ Đan tu được nhờ mới chấp nhận, không được tự đồng ý hoặc nhận thay', async () => {
  const { t, learner, tutor } = await pair(), stranger = await t.create();
  await stranger.patch(s => { s.path = 'phap'; s.branch = 'dan'; }); t.friend(learner, stranger);
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  await assert.rejects(t.act(learner, 'partner', 'acceptTutoring', tutor), /lời nhờ|Đan tu/i);
  await assert.rejects(t.act(stranger, 'partner', 'acceptTutoring', learner), /lời nhờ/i);
  await tutor.patch(s => { s.branch = 'kiem'; });
  await assert.rejects(t.act(tutor, 'partner', 'acceptTutoring', learner), /Đan tu/i);
  assert.equal((await learner.state()).alchemySupport.boost, null);
});

test('lời nhờ hết hạn, thiếu phí, chặn hoặc đổi đạo thân không cấp hỗ trợ', async () => {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  await learner.patch(s => { s.stone = 99; });
  await assert.rejects(t.act(tutor, 'partner', 'acceptTutoring', learner), /linh thạch/i);
  assert.equal((await learner.state()).alchemySupport.boost, null);
  await learner.patch(s => { s.stone = 1000; });
  t.repo.s.friendBlocks.add([learner.owner, tutor.owner].sort().join('|'));
  await assert.rejects(t.act(tutor, 'partner', 'acceptTutoring', learner), /giao du/i);
  t.repo.s.friendBlocks.clear();
  t.clock.now += 3600000;
  await assert.rejects(t.act(tutor, 'partner', 'acceptTutoring', learner), /hiệu lực/i);
  assert.equal((await learner.state()).stone, 1000);
  const oldId = tutor.id;
  const row = t.repo.s.players.get(oldId); t.repo.s.players.delete(oldId);
  row.id = crypto.randomUUID(); t.repo.s.players.set(row.id, row);
  await t.act(learner, 'partner', 'cancelTutoring', tutor);
  assert.equal((await learner.state()).alchemySupport.offer, null);
});

for (const condition of ['deleted', 'replaced', 'unfriended', 'blocked', 'dead']) {
  test('người gửi tự hủy lời nhờ khi Đan tu ' + condition + ', không sửa đối phương và có thể nhờ người mới', async () => {
    const { t, learner, tutor } = await pair();
    await t.act(learner, 'partner', 'requestTutoring', tutor);
    let targetId = tutor.id;
    if (condition === 'deleted') t.repo.dropPlayer(tutor.id);
    if (condition === 'replaced') {
      const old = t.repo.s.players.get(tutor.id); t.repo.s.players.delete(tutor.id);
      targetId = crypto.randomUUID(); old.id = targetId; t.repo.s.players.set(targetId, old);
    }
    if (condition === 'unfriended') t.repo.s.friendships.clear();
    if (condition === 'blocked') t.repo.s.friendBlocks.add([learner.owner, tutor.owner].sort().join('|'));
    if (condition === 'dead') await tutor.patch(s => { s.death = { cause: 'combat', at: t.clock.now }; s.hp = 0; });
    const beforeOther = structuredClone(t.repo.s.players.get(targetId));
    const beforeMoney = (await learner.state()).stone, cancelId = crypto.randomUUID();
    await t.act(learner, 'partner', 'cancelTutoring', tutor, cancelId);
    assert.equal((await learner.state()).alchemySupport.offer, null);
    assert.equal((await learner.state()).stone, beforeMoney);
    assert.deepEqual(t.repo.s.players.get(targetId), beforeOther, 'cancel must never save the other character');
    assert.equal((await t.act(learner, 'partner', 'cancelTutoring', tutor, cancelId)).replayed, true);
    const nextTutor = await t.create();
    await nextTutor.patch(s => { s.path = 'phap'; s.branch = 'dan'; }); t.friend(learner, nextTutor);
    await t.act(learner, 'partner', 'requestTutoring', nextTutor);
    assert.equal((await learner.state()).alchemySupport.offer.tutorPlayerId, nextTutor.id);
    // An old successful retry can acknowledge cancellation, but cannot erase a newer offer.
    await t.act(learner, 'partner', 'cancelTutoring', tutor, cancelId);
    assert.equal((await learner.state()).alchemySupport.offer.tutorPlayerId, nextTutor.id);
  });
}

test('hủy lời nhờ vẫn khớp đạo thân người gửi và đúng ID gốc trong lời nhờ', async () => {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  const body = { action: 'cancelTutoring', id: tutor.owner, targetPlayerId: tutor.id,
    playerId: learner.id, requestId: crypto.randomUUID() };
  await assert.rejects(t.social.act(learner.owner, 'partner', { ...body, targetPlayerId: crypto.randomUUID() }), /lời nhờ/i);
  assert.ok((await learner.state()).alchemySupport.offer);
  const row = t.repo.s.players.get(learner.id); t.repo.s.players.delete(learner.id);
  row.id = crypto.randomUUID(); t.repo.s.players.set(row.id, row);
  await assert.rejects(t.social.act(learner.owner, 'partner', body), e => e.code === 'PLAYER_NOT_FOUND');
  await assert.rejects(t.social.act(learner.owner, 'partner', { ...body, playerId: row.id }), /lời nhờ/i);
});

test('từ chối, hủy và lời nhờ không phải bạn bè không làm phát sinh tiền hoặc boost', async () => {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  await t.act(tutor, 'partner', 'declineTutoring', learner);
  assert.equal((await learner.state()).alchemySupport.offer, null);
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  await t.act(learner, 'partner', 'cancelTutoring', tutor);
  assert.equal((await learner.state()).alchemySupport.offer, null);
  t.repo.s.friendships.clear();
  await assert.rejects(t.act(learner, 'partner', 'requestTutoring', tutor), /bạn bè/i);
  assert.equal((await learner.state()).alchemySupport.boost, null);
});

test('không cộng dồn hỗ trợ và còn điều tức dù ba mẻ đã dùng hết', async () => {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  await t.act(tutor, 'partner', 'acceptTutoring', learner);
  await assert.rejects(t.act(learner, 'partner', 'requestTutoring', tutor), /hỗ trợ|điều tức/i);
  await learner.patch(s => { s.alchemySupport.boost = null; });
  await assert.rejects(t.act(learner, 'partner', 'requestTutoring', tutor), /điều tức/i);
  t.clock.now += 3600000;
  await t.act(learner, 'partner', 'requestTutoring', tutor);
});

test('đọc Giao du không hết timer mô phỏng của bản lưu hiện hành', async () => {
  const { t, learner } = await pair();
  const before = t.clock.now;
  await learner.patch(s => { s.designCombat.shield = 12; s.designCombat.shieldEnd = before + 30000; });
  t.clock.now += 3600000;
  const read = await t.social.read(learner.owner, 'partner');
  assert.equal(read.state.designCombat.shield, 12);
  assert.equal(read.state.designCombat.shieldEnd, before + 30000);
});

async function crafting() {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  await t.act(tutor, 'partner', 'acceptTutoring', learner);
  const state = await learner.state();
  state.borrowedBook = 'dan_ha'; state.alchemySkill = 0; state.craftBoost = 0;
  const g = new H.Game(state, () => .5);
  for (const [code, count] of Object.entries(g.recipe('PILL-001').herbs)) g.add(code, count * 10);
  return { g, now: t.clock.now };
}

test('tăng tám điểm phần trăm tối đa 95%, dùng đúng ba mẻ lúc xếp lò', async () => {
  const { g, now } = await crafting();
  const clean = new H.Game(structuredClone(g.s), () => .5); clean.s.alchemySupport.boost = null;
  const base = clean.craftChance(0);
  assert.ok(Math.abs(g.craftChance(0) - Math.min(.95, base + .08)) < 1e-10);
  g.s.alchemySupport.boost.remaining = 2;
  g.craft({ code: 'PILL-001', count: 3 }, now);
  assert.equal(g.s.alchemySupport.boost, null);
  assert.deepEqual(g.s.craftQueue.map(j => j.success), [Math.min(.95, base + .08), Math.min(.95, base + .08), base]);
  g.s.alchemySupport.boost = { remaining: 3, tutorPlayerId: crypto.randomUUID(), tutorName: 'Đan Sư' };
  g.s.alchemySkill = 100;
  assert.equal(g.craftChance(0), .95);
});

test('mẻ bị từ chối không hao hỗ trợ; mẻ thất bại vẫn tính đã được hỗ trợ', async () => {
  const { g, now } = await crafting();
  g.s.bag = {};
  assert.throws(() => g.craft({ code: 'PILL-001' }, now), /Thiếu/i);
  assert.equal(g.s.alchemySupport.boost.remaining, 3);
  for (const [code, count] of Object.entries(g.recipe('PILL-001').herbs)) g.add(code, count);
  g.craft({ code: 'PILL-001' }, now);
  assert.equal(g.s.alchemySupport.boost.remaining, 2);
  g.s.craftQueue[0].success = 0;
  g.finishJobs(g.s.craftQueue[0].end);
  assert.equal(g.s.alchemySupport.boost.remaining, 2);
});

test('luyện thủ công đúng công thức dùng một lượt hỗ trợ, thử sai không xếp mẻ không hao lượt', async () => {
  const { g, now } = await crafting();
  const r = g.recipe('PILL-001');
  const result = g.mixCraft({ mix: r.herbs }, now);
  assert.equal(result.outcome, 'brew');
  assert.equal(g.s.alchemySupport.boost.remaining, 2);
  g.add('HERB-001', 1);
  assert.equal(g.mixCraft({ mix: { 'HERB-001': 1 } }, now).outcome, 'waste');
  assert.equal(g.s.alchemySupport.boost.remaining, 2);
});

test('trạng thái hỗ trợ hợp lệ sống qua nạp lại; dữ liệu không hợp lệ bị loại', async () => {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  let loaded = H.normalize(await learner.state(), t.clock.now);
  assert.equal(loaded.alchemySupport.offer.tutorPlayerId, tutor.id);
  await t.act(tutor, 'partner', 'acceptTutoring', learner);
  loaded = H.normalize(await learner.state(), t.clock.now);
  assert.equal(loaded.alchemySupport.boost.remaining, 3);
  const raw = await learner.state();
  raw.alchemySupport = { offer: { tutorId: 'bad', tutorPlayerId: tutor.id, learnerPlayerId: learner.id, at: t.clock.now },
    boost: { remaining: Infinity, tutorPlayerId: 'not-an-id', tutorName: '<bad>' }, readyAt: Infinity };
  loaded = H.normalize(raw, t.clock.now);
  assert.equal(loaded.alchemySupport.offer, null);
  assert.equal(loaded.alchemySupport.boost, null);
  assert.equal(loaded.alchemySupport.readyAt, 0);
});

test('hai lần nhận đồng thời chỉ một lần chuyển phí', async () => {
  const { t, learner, tutor } = await pair();
  await t.act(learner, 'partner', 'requestTutoring', tutor);
  const before = (await learner.state()).stone;
  const results = await Promise.allSettled([
    t.act(tutor, 'partner', 'acceptTutoring', learner),
    t.act(tutor, 'partner', 'acceptTutoring', learner)
  ]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  assert.equal((await learner.state()).stone, before - 100);
});

test('Đan tu biết hai đan phương cộng đồng không cần mượn sách và không mở công thức khác', async () => {
  const t = await fixture(), learner = await t.create();
  const state = await learner.state(), g = new H.Game(state, () => .5);
  g.s.borrowedBook = '';
  g.s.path = 'phap'; g.s.branch = 'kiem';
  assert.equal(g.hasCraftRecipe('PILL-001'), false);
  g.s.branch = 'dan';
  assert.equal(g.hasCraftRecipe('PILL-001'), true);
  assert.equal(g.hasCraftRecipe('PILL-002'), true);
  assert.equal(g.hasCraftRecipe('PILL-003'), false);
  const recipe = g.recipe('PILL-001');
  for (const [code, count] of Object.entries(recipe.herbs)) g.add(code, count);
  g.craft({ code: 'PILL-001' }, t.clock.now);
  assert.equal(g.s.craftQueue[0].code, 'PILL-001');
});
