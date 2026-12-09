'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const H = require('../engine/game.js');
const source = require('./helpers/client-source.js').clientSource;

function fixture() {
  const g = new H.Game(H.create(1800000000000), () => .9); g.s.created = true;
  const nodes = new Map(), calls = [], scenes = [];
  const session = { game: g, playerId: 'first-character', accountId: 'account', serverNow: () => g.s.lastUpdate, serverOffset: 0, subscribe() {} };
  const document = { addEventListener() {}, querySelectorAll: () => [], querySelector: () => null,
    getElementById: id => nodes.get(id), baseURI: 'http://local/' };
  const UI = { current: 'relations' };
  const env = { HU_GAME: H, HU_UI: UI, HU_ASSETS: { BG: {}, itemImg: () => ({ src: '/item.webp' }), moneyIcon: () => '', heroPortrait: () => '' },
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } },
    HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) }, document, setInterval() {}, clearInterval() {}, URL };
  env.window = env;
  for (const file of ['client/ui/core.js', 'client/ui/screens/world.js', 'client/ui/screens/more.js', 'client/ui/screens/relations.js'])
    vm.runInNewContext(source(file), env, { filename: file });
  UI.tabState.relations = 'characters';
  UI.current = 'relations';
  UI.windows = { has: () => false };
  UI.toast = () => {};
  UI.dialogue = { openScene: scene => scenes.push(scene) };
  UI.command = async (type, payload) => { calls.push({ type, payload }); return g[type](payload, g.s.lastUpdate); };
  return { ui: UI, g, session, nodes, calls, scenes };
}

test('Quan hệ hiện đủ nhân vật, danh sách tìm kiếm và nút gặp mặt cho người mới', () => {
  const f = fixture(), html = f.ui.screens.relations.render('characters');
  assert.equal((html.match(/data-act="relationSelect"/g) || []).length, 26);
  assert.match(html, /id="relationSearch"/);
  assert.match(html, /data-filter="strained"/);
  assert.match(html, /data-kind="meet"/);
  assert.match(html, /Nhân vật/); assert.match(html, /Hảo hữu/); assert.match(html, /Đạo lữ/);
});

test('hồ sơ đổi theo quan hệ thật, có việc riêng, ký ức và lý do bị từ chối', () => {
  const f = fixture();
  f.g.s.chain.picks.mq_01_s1 = 'A'; f.g.s.chain.picks.mq_06_s1 = 'B';
  f.ui.actions.relationSelect(null, { id: 'to_van_han' });
  const html = f.ui.screens.relations.render('characters');
  assert.match(html, /Rạn nứt/);
  assert.match(html, /tặng quà|Lễ vật/i);
  assert.match(html, /hạ sát Hoàng Phong Tử/);
  const quest = H.QUEST_CHAIN.QUESTS.hq_38_la_thu_khong_gui;
  assert.ok(quest.name.length > 0);
  assert.ok(html.includes(quest.name), 'hồ sơ hiển thị đúng tên hiện hành của nhiệm vụ riêng');
  assert.match(html, /data-kind="gift" disabled/);
});

test('giao dịch đang chờ không gửi lặp, lỗi giữ quyền thử lại và không mở cảnh giả', async () => {
  const f = fixture(); let reject;
  f.ui.command = () => { f.calls.push('request'); return new Promise((_, no) => { reject = no; }); };
  const action = f.ui.actions.relationAct(null, { id: 'NPC001', kind: 'meet' });
  await f.ui.actions.relationAct(null, { id: 'NPC001', kind: 'meet' });
  assert.equal(f.calls.length, 1);
  reject(Error('Mạng tạm thời gián đoạn')); await action;
  assert.equal(f.scenes.length, 0);
  assert.match(f.ui.screens.relations.render('characters'), /role="alert">Mạng tạm thời gián đoạn/);
  f.ui.command = async (_, p) => f.g.relationInteract(p);
  await f.ui.actions.relationAct(null, { id: 'NPC001', kind: 'meet' });
  assert.equal(f.scenes.length, 1);
});

test('phản hồi về muộn không mở hội thoại sau khi chuyển trang hoặc đổi đạo thân', async () => {
  for (const change of ['page', 'character']) {
    const f = fixture(); let resolve;
    f.ui.command = () => new Promise(ok => { resolve = ok; });
    const action = f.ui.actions.relationAct(null, { id: 'NPC001', kind: 'meet' });
    if (change === 'page') f.ui.current = 'world';
    else f.session.playerId = 'second-character';
    resolve({ bg: 'phuong_thi', lines: [{ who: 'Trần Minh', text: 'Ngồi xuống đã.' }], level: 'Xa lạ', change: 0 });
    await action;
    assert.equal(f.scenes.length, 0, change);
  }
});

test('đổi đạo thân xóa lựa chọn hồ sơ, bộ lọc và thông báo của phiên trước', () => {
  const f = fixture();
  f.ui.actions.relationFilter(null, { filter: 'strained' });
  f.ui.actions.relationSelect(null, { id: 'to_van_han' });
  f.session.playerId = 'next-character';
  const html = f.ui.screens.relations.render('characters');
  assert.match(html, /data-filter="all" aria-pressed="true"/);
  assert.match(html, /aria-label="Hồ sơ Trần Minh"/);
  assert.doesNotMatch(html, /relations-page shows-detail/);
});

test('Hảo hữu và Đạo lữ giữ điều kiện mở, không tải API ở nhân vật mới', () => {
  const f = fixture();
  assert.match(f.ui.screens.relations.render('online'), /Chưa mở/);
  assert.match(f.ui.screens.relations.render('partner'), /Chưa mở/);
  assert.doesNotThrow(() => f.ui.screens.relations.mount('online'));
  assert.doesNotThrow(() => f.ui.screens.relations.mount('partner'));
  assert.equal(f.calls.length, 0);
});

test('hồ sơ đã gặp có đủ bốn món, bộ hai/bốn món và mô tả đồ thuộc đúng NPC', () => {
  const f = fixture();
  assert.match(f.ui.screens.relations.render('characters'), /Gặp nhân vật để biết/);
  assert.doesNotMatch(f.ui.screens.relations.render('characters'), /class="npc-gear-piece"/);
  f.g.relationInteract({ id: 'NPC001', action: 'meet' });
  const html = f.ui.screens.relations.render('characters');
  assert.match(html, /Hành Trang Lạc Phong/);
  assert.match(html, /class="npc-loadout-heading"><b>Trang bị<\/b><small>/);
  assert.match(html, /Lạc Phong Đoản Cung/);
  assert.equal((html.match(/class="npc-gear-piece"/g) || []).length, 4);
  assert.match(html, /2 món/); assert.match(html, /4 món/);
  assert.doesNotMatch(html, /npc-gear[^>]*data-select=/);
  f.g.s.chain.picks.hq_02_s1 = 'A';
  f.ui.actions.relationSelect(null, { id: 'tan_phong' });
  const rescued = f.ui.screens.relations.render('characters');
  assert.match(rescued, /Thanh Mộc Quy Lộ/);
  assert.match(rescued, /Thanh Mộc Phân Dược Đao/);
  assert.doesNotMatch(rescued, /Huyết Đàn Đoản Đao/);
});

test('hồ sơ người đã mất ghi trang bị lần gặp cuối và không có hành động lấy đồ', () => {
  const f = fixture(); f.g.s.chain.picks.mq_06_s1 = 'B';
  f.ui.actions.relationSelect(null, { id: 'hoang_phong_tu' });
  const html = f.ui.screens.relations.render('characters');
  assert.match(html, /Trang bị lần gặp cuối/);
  assert.match(html, /Chấp Pháp Trấn Tà/);
  assert.doesNotMatch(html, /data-act="relationAct"/);
  assert.doesNotMatch(html, /data-act="(?:equip|buy|loot|npcLoot)"/);
});
