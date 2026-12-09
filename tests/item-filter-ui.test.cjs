'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const D = require('../client/ui/world-atlas-data.js');

function fixture() {
  const game = new H.Game(H.create(1800000000000));
  Object.assign(game.s, { created: true, realm: 3, name: 'Vân Lam', bag: { 'MAT-001@4': 2, 'MAT-002': 3, 'MAT-003': 4, 'PILL-001': 2 }, equipment: [] });
  const session = { game, playerId: '10000000-0000-4000-8000-00000000000a', accountId: 'owner', pavilion: {}, subscribe() {} };
  const nodes = new Map(), listeners = new Map();
  const document = { getElementById: id => nodes.get(id) || null, querySelectorAll: () => [], querySelector: () => null,
    addEventListener: (name, fn) => { if (!listeners.has(name)) listeners.set(name, []); listeners.get(name).push(fn); }, baseURI: 'http://local/' };
  const env = { HU_GAME: H, HU_COMMANDS: C, HU_WORLD_ATLAS: D, document, HU_UI: {}, HU_ASSETS: { BG: {}, heroPortrait: () => '', classArt: () => '', artBranch: () => '', heroSrc: () => '',
    worldOf: id => id < 5 ? 'ha_gioi' : id < 9 ? 'linh_gioi' : 'tien_gioi',
    WORLD_NAME: { ha_gioi: 'Hạ Giới', linh_gioi: 'Linh Giới', tien_gioi: 'Tiên Giới' },
    itemImg: () => ({ src: '/item.webp' }), itemDetailImg: () => ({ src: '/detail.webp' }), moneyIcon: () => '/money.webp' },
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } },
    HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) } }; env.window = env;
  for (const file of ['client/ui/core.js', 'client/ui/screens/character.js', 'client/ui/screens/world.js', 'client/ui/item-tip.js'])
    vm.runInNewContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
  const ui = env.HU_UI;
  ui.worldLocation = { id: 'market-truong-ha', route: 'world:shop', world: 'ha_gioi', zone: 0, player: 'owner:10000000-0000-4000-8000-00000000000a' };
  ui.worldMap = { render: () => '<section class="world-atlas">Bản đồ</section>' };
  ui.refresh = () => {};
  ui.windows = { has: () => false };
  const filter = (kind,field,value) => (listeners.get('change') || []).forEach(fn => fn({ target: { value, dataset: { [kind + 'Filter']: field }, matches: selector => selector === '[data-' + kind + '-filter]' } }));
  const pill = value => (listeners.get('click') || []).forEach(fn => fn({ target: { closest: selector => selector === '[data-bag-group]' ? { dataset: { bagGroup: value } } : null } }));
  const choose = (field,value) => field === 'group' ? pill(value) : filter('bag',field,value);
  const items = () => Array.from(ui.screens.character.render('bag').matchAll(/data-drag-item="([^"]+)"/g), m => m[1]);
  return { ui, game, session, nodes, choose, items, filter };
}

test('túi lọc đúng hạt/quặng từ catalog và giữ khóa phẩm chất', () => {
  const f = fixture();
  const initial = f.ui.screens.character.render('bag');
  assert.match(initial, /data-bag-group="material"/);
  assert.match(initial, /data-act="attributesOpen"/);
  assert.doesNotMatch(initial, /class="attr-panel"/);
  assert.match(initial, /data-bag-filter-toggle/);
  assert.doesNotMatch(initial, /data-bag-filter="category"/, 'bộ lọc nâng cao thu gọn mặc định');
  f.ui.view.bagFilterOpen = true;
  const opened = f.ui.screens.character.render('bag');
  assert.match(opened, /data-bag-filter="category"/);
  assert.match(opened, /data-bag-filter="path"/);
  f.ui.view.bagFilterOpen = false;
  f.choose('group','material'); f.choose('category','seed');
  assert.deepEqual(f.items(), ['MAT-001@4']);
  f.choose('category','ore');
  assert.deepEqual(f.items(), ['MAT-002']);
});

test('đổi nhóm bỏ loại con cũ, lọc đạo lộ vẫn giữ vật phẩm dùng chung', () => {
  const f = fixture();
  f.choose('group','material'); f.choose('category','ore'); f.choose('path','kiem');
  assert.deepEqual(f.items(), ['MAT-002']);
  f.choose('group','consumable');
  assert.deepEqual(f.items(), ['PILL-001']);
  f.choose('group','');
  assert.ok(f.items().includes('MAT-001@4'));
  assert.ok(f.items().includes('MAT-003'));
});

test('cửa sổ vật phẩm trên mobile hiện loại công dụng và đường kiếm vật phẩm', () => {
  const f = fixture();
  let dialog;
  f.ui.modal = (title, body) => { dialog = { title, body }; };
  f.ui.actions.itemPop(null, { select: 'MAT-001@4' });
  assert.match(dialog.body, /Hạt giống/);
  assert.match(dialog.body, /Tàng Bảo Các/);
  assert.match(dialog.body, /Kỳ ngộ/);
});

test('tooltip phân loại từ catalog và hiện nguồn nhận cùng gợi ý đạo lộ', () => {
  const f = fixture();
  const tip = { innerHTML: '', hidden: true, style: {}, offsetWidth: 280, offsetHeight: 200, setAttribute() {} };
  f.nodes.set('itemTip',tip);
  const cell = { dataset: { select: 'MAT-001@4' }, setAttribute() {}, removeAttribute() {},
    getBoundingClientRect: () => ({ left: 20, right: 60, top: 100, width: 40, height: 40 }) };
  f.ui.itemTip.showItemTip(cell);
  assert.match(tip.innerHTML, /Hạt giống/);
  assert.match(tip.innerHTML, /Tàng Bảo Các/);
  assert.match(tip.innerHTML, /Dùng chung/);
});

test('chi tiết túi và cửa hàng hiện cảnh giới số của nguyên liệu theo đạo lộ', () => {
  const f = fixture();
  let dialog;
  f.ui.modal = (title,body) => { dialog = { title,body }; };
  for (const [path,realm] of [['phap','Luyện Khí'],['the','Luyện Bì Nhục']]) {
    f.game.s.path = path;
    f.ui.actions.itemPop(null,{ select:'MAT-002' });
    assert.match(dialog.body,new RegExp('Cảnh giới yêu cầu[\\s\\S]*?' + realm));
    f.filter('shop','group','material'); f.filter('shop','category','ore');
    f.ui.screens.world.render('shop');
    assert.match(f.ui.peek.get('shop:MAT-002').body,new RegExp('Cảnh giới yêu cầu[\\s\\S]*?' + realm));
  }
});

test('cửa hàng dùng cùng nhóm công dụng và làm mới loại con khi đổi nhóm', () => {
  const f = fixture();
  f.game.s.realm = 0;
  f.ui.view.category = 'Đan dược';
  f.filter('shop','group','material'); f.filter('shop','category','ore');
  let html = f.ui.screens.world.render('shop');
  assert.match(html, /data-shop-filter="group"/);
  assert.match(html, /Quặng Linh Thiết/);
  assert.doesNotMatch(html, /shop-card-name[^>]*>Hạt Linh Thảo/);
  f.filter('shop','group','consumable'); f.filter('shop','category','recovery'); f.filter('shop','path','kiem');
  html = f.ui.screens.world.render('shop');
  assert.match(html, /Huyết Châu Đan/);
  assert.doesNotMatch(html, /shop-card-name[^>]*>Quặng Linh Thiết/);
});
