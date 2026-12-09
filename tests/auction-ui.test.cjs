/* The auction tab renders real server lots and account-owned listing controls. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const D = require('../client/ui/world-atlas-data.js');

const NOW = 1_800_000_000_000;
const profile = { name: 'Vân Lam', gender: 'nu', age: 18, race: 'pham', roots: [72, 61, 45, 44, 33], rootType: 'Song', talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, destiny: 'exp' };

function screenFor(auction, { zone = 4, realm = 4, locationId = 'market-thien-tan', route = 'world:auction' } = {}) {
  const code = H.ITEMS.find(x => x.kind === 'EQ' && x.tier === realm)?.code;
  const game = new H.Game(H.createCharacter(profile, NOW, () => .5), () => .5);
  game.s.zone = zone;
  game.s.realm = realm;
  game.s.stone = 5000;
  if (code) game.s.bag[code] = 2;
  const session = { game, auction, accountId: 'account-test', pavilion: { balance: 0 }, subscribe() {}, loadAuction: async () => auction };
  const ui = {}, assets = {
    BG: { forge: '', talisman: '', tribulation: '', home: '' }, farm: () => '',
    itemImg: () => ({ src: '/item.webp' }), itemDetailImg: () => ({ src: '/detail.webp' }), moneyIcon: () => '/money.webp',
    worldOf: id => id < 5 ? 'ha_gioi' : id < 9 ? 'linh_gioi' : 'tien_gioi',
    WORLD_NAME: { ha_gioi: 'Hạ Giới', linh_gioi: 'Linh Giới', tien_gioi: 'Tiên Giới' }
  };
  const env = {
    HU_GAME: H, HU_COMMANDS: C, HU_ASSETS: assets, HU_WORLD_ATLAS: D, HU_UI: ui,
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } },
    HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) },
    document: { getElementById: () => null, querySelectorAll: () => [], addEventListener() {}, baseURI: 'http://local/' }
  };
  env.window = env;
  const load = file => vm.runInNewContext(require('./helpers/client-source.js').clientSource(path.join(__dirname, '..', file)), env, { filename: file });
  load('client/ui/core.js');
  ui.worldLocation = { id: locationId, route, world: D.get(locationId)?.world, zone, player: 'account-test:' };
  ui.worldMap = { render: () => '<section class="world-atlas">Bản đồ</section>', mount() {}, update() {} };
  ui.adventure = { mountRun() {}, update() {}, dungeons: ({ id } = {}) => `<div class="map-dungeon">${id || 'all'}</div>`, runBusy: () => false };
  ui.windows = { has: () => false, render() {} };
  load('client/ui/screens/world.js');
  return { ui, session, code };
}

test('auction tab shows live player listings, price rules, and eligible seller controls', () => {
  const eqCode = H.ITEMS.find(x => x.kind === 'EQ' && x.tier === 0).code;
  const { ui } = screenFor({ lots: [{
    id: 'lot-buyer', sellerName: 'Nguyệt', itemCode: eqCode, itemName: H.item(eqCode).name,
    realm: 0, startingBid: 100, currentBid: 100, nextBid: 105, bidCount: 0,
    createdAt: NOW, endsAt: NOW + 3600000, sellerYou: false, leadingYou: false
  }] });
  const html = ui.screens.world.render('auction');
  assert.match(html, /pháp bảo cùng các đạo hữu/);
  assert.match(html, /Thiên Tân Thương Phố/);
  assert.match(html, /Khu đấu giá · Hạ Giới/);
  assert.match(html, /60 phút/);
  assert.match(html, /cao hơn ít nhất 5%/);
  assert.match(html, /data-act="auctionBid"/);
  assert.match(html, /data-auction-item/);
  assert.match(html, /data-auction-price/);
  assert.doesNotMatch(html, /Phiên mô phỏng|Đặt mỗi lô một lần/);
});

test('opening a dungeon from the map shows only the mapped dungeon; direct legacy tabs return to the map', () => {
  const { ui } = screenFor({ lots: [] }, { zone: 1, realm: 1, locationId: 'dungeon-hoa', route: 'world:dungeons' });
  const html = ui.screens.world.render('dungeons');
  assert.match(html, /Xích Viêm Động/);
  assert.match(html, /map-dungeon">hoa/);
  assert.doesNotMatch(html, /all/);
  ui.worldLocation = null;
  const fallback = ui.screens.world.render('dungeons');
  assert.match(fallback, /class="world-atlas"/);
  assert.equal(ui.tabState.world, 'map');
});

test('the shop title and stock are bound to the selected named market', () => {
  const { ui } = screenFor({ lots: [] }, { zone: 0, realm: 0, locationId: 'market-truong-ha', route: 'world:shop' });
  const html = ui.screens.world.render('shop');
  assert.match(html, /Trường Hà Tiên Phường/);
  assert.match(html, /Tàng Bảo Các tại/);
  assert.match(html, /data-shop-filter/);
});

test('own open lot offers cancellation only before a bid exists', () => {
  const eqCode = H.ITEMS.find(x => x.kind === 'EQ' && x.tier === 0).code;
  const { ui } = screenFor({ lots: [{
    id: 'lot-owner', sellerName: 'Vân Lam', itemCode: eqCode, itemName: H.item(eqCode).name,
    realm: 0, startingBid: 100, currentBid: 100, nextBid: 100, bidCount: 0,
    createdAt: NOW, endsAt: NOW + 3600000, sellerYou: true, leadingYou: false
  }] });
  let html = ui.screens.world.render('auction');
  assert.match(html, /data-act="auctionCancel"/);
  const { ui: busyUi } = screenFor({ lots: [{
    id: 'lot-busy', sellerName: 'Vân Lam', itemCode: eqCode, itemName: H.item(eqCode).name,
    realm: 0, startingBid: 100, currentBid: 105, nextBid: 111, bidCount: 1,
    createdAt: NOW, endsAt: NOW + 3600000, sellerYou: true, leadingYou: false
  }] });
  html = busyUi.screens.world.render('auction');
  assert.match(html, /chờ chốt phiên/);
  assert.doesNotMatch(html, /data-act="auctionCancel"/);
});
