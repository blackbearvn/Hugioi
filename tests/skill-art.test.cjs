'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { clientSource } = require('./helpers/client-source.js');
const H = require('../engine/game.js');
const A = require('../client/assets/assets.js');
const ROOT = path.resolve(__dirname, '..');
const exists = src => assert.ok(fs.existsSync(path.join(ROOT, src)), src);

test('125 kỹ năng dùng ô 32×32 duy nhất trong một atlas WebP chung, linh thú giữ ảnh riêng', () => {
  const skills = Array.from({ length: 100 }, (_, i) => A.skillIcon(i + 1));
  const ultimates = Array.from({ length: 25 }, (_, i) => A.ultimateIcon(i + 1));
  const beasts = H.BEASTS.ALL.map(b => A.beastIcon(b.icon));
  const tiles = skills.concat(ultimates), atlas = A.SKILL_ATLAS;
  assert.equal(atlas.iconSize, 32);
  assert.equal(atlas.count, 125);
  assert.equal(new Set(tiles.map(t => t.src)).size, 1);
  assert.equal(new Set(tiles.map(t => t.x + ':' + t.y)).size, 125);
  assert.equal(new Set(beasts).size, 25);
  beasts.forEach(exists);
  const source = tiles[0].src;
  exists(source);
  const bytes = fs.readFileSync(path.join(ROOT, source));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.equal(bytes.toString('ascii', 12, 16), 'VP8L', 'Atlas phải là WebP lossless');
  const bits = bytes.readUInt32LE(21);
  assert.equal((bits & 0x3fff) + 1, atlas.columns * 32);
  assert.equal(((bits >>> 14) & 0x3fff) + 1, atlas.rows * 32);
  tiles.forEach((tile, index) => {
    assert.equal(tile.index, index);
    assert.equal(tile.width, 32); assert.equal(tile.height, 32);
    assert.equal(tile.x % 32, 0); assert.equal(tile.y % 32, 0);
    assert.ok(tile.x >= 0 && tile.x + 32 <= atlas.columns * 32);
    assert.ok(tile.y >= 0 && tile.y + 32 <= atlas.rows * 32);
    assert.ok(tile.style.includes(`background-position:-${tile.x}px -${tile.y}px`));
  });
  assert.equal(A.skillIcon(100).index, 99);
  assert.equal(A.ultimateIcon(1).index, 100, 'Tuyệt kỹ nối tiếp kỹ năng thường trong cùng atlas');
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'media/assets/ui/skills')), ['skill_atlas.webp']);
  assert.equal(A.SKILL_ART.ULTIMATES.length, 25);
  assert.equal(H.BEASTS.ALL.length, 25);
  assert.notEqual(source, A.menuIcon(1));
});

test('công pháp chọn icon theo hiệu quả và nguyên tố đã có, mọi phẩm chất đều tìm được ảnh', () => {
  for (const x of Object.values(H.BY_ID).filter(x => x.kind === 'BT')) {
    for (let sub = 0; sub < 5; sub++) exists(A.manualIcon({ ...x, sub }).src);
  }
  assert.deepEqual(A.manualIcon({ name: 'Cửu Thiên Thần Lôi' }), A.ultimateIcon(8));
  assert.deepEqual(A.manualIcon({ name: 'Vạn Mộc Hồi Xuân' }), A.ultimateIcon(9));
  const attack = A.manualIcon(H.item('BT-002')), guard = A.manualIcon(H.item('BT-003'));
  assert.notEqual(attack.index, guard.index);
  for (const path of ['phap', 'the']) for (const action of ['attack', 'power', 'guard', 'heal', 'demon']) exists(A.combatIcon(action, path).src);
});

test('ảnh kỹ năng giữ tọa độ atlas; ảnh sách và chi tiết dùng đúng crop vật phẩm', () => {
  const env = { HU_GAME: H, HU_ASSETS: A,
    HU_REMOTE_SESSION: { RemoteSession: class { subscribe() {} } },
    HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) },
    document: { addEventListener() {}, getElementById: () => null, querySelectorAll: () => [] } }; env.window = env;
  vm.runInNewContext(clientSource('client/ui/core.js'), env);
  const kit = env.HU_UI.kit;
  const book = 'BT-003@4', skill = A.manualIcon(H.item(book), 4);
  const html = kit.skillImg(book, '', 4);
  assert.ok(html.includes('data-skill-icon="' + skill.index + '"'));
  assert.ok(html.includes(`background-position:-${skill.x}px -${skill.y}px`));
  assert.doesNotMatch(html, /<img|\/thuong\/|\/tuyet_ky\//);
  const guard = A.combatIcon('guard');
  assert.ok(kit.skillArt(guard).includes('data-skill-icon="' + guard.index + '"'));
  assert.match(kit.img(book), /items\/icons\/cong_phap\//);
  assert.ok(kit.img(book, '', true).includes(A.itemDetailImg(H.item(book)).src), 'chi tiết dùng đúng ảnh cắt riêng');
});
