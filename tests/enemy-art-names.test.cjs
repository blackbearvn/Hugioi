/* Tên quái hiển thị phải khớp ảnh quái: engine (enemyArt) và client (enemyDir) chọn cùng một loài. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');

const env = {}; env.window = env; vm.createContext(env);
for (const file of ['asset-index', 'assets'])
  vm.runInContext(require('./helpers/client-source.js').clientSource('client/assets/' + file + '.js'), env);
const A = env.HU_ASSETS;

test('engine và client chọn cùng một loài cho mọi vùng và loại quái', () => {
  for (let zone = 0; zone < 14; zone++)
    for (const kind of ['thường', 'tinh anh', 'boss', 'boss kiếp']) {
      const path = A.enemyPath(zone, kind);
      assert.equal(path.split('/').pop(), H.enemyArt(zone, kind), `${zone}/${kind}`);
      assert.ok(fs.existsSync(path + '/dung_yen/1.webp'), path);
    }
});

test('mỗi ảnh quái có tên riêng, không trùng nhau', () => {
  const names = Object.values(H.ENEMY_ART_NAMES);
  assert.equal(new Set(names).size, names.length);
  for (let zone = 0; zone < 14; zone++)
    for (const kind of ['thường', 'tinh anh', 'boss', 'boss kiếp'])
      assert.ok(H.ENEMY_ART_NAMES[H.enemyArt(zone, kind)], `${zone}/${kind}`);
});

test('tên quái trong trận lấy theo ảnh', () => {
  const g = new H.Game(H.create(1700000000000), () => 0.5);
  g.s.zone = 0; g.s.enemyKind = 'thường';
  assert.equal(g.enemy().name, 'U Minh Lang');
  g.s.zone = 4; g.s.enemyKind = 'boss';
  assert.equal(g.enemy().name, 'Cửu Vĩ Thiên Hồ');
});
