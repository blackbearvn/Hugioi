'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const env = { HU_GAME: require('../engine/game.js') };
env.window = env;
for (const file of ['client/assets/asset-index.js', 'client/assets/item-index.js', 'client/assets/assets.js'])
  vm.runInNewContext(require('./helpers/client-source.js').clientSource(file), env, { filename: file });
const A = env.HU_ASSETS;
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const file = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});

test('runtime assets contain no PNG files after WebP migration', () => {
  const pngs = walk(path.join(ROOT, 'media/assets')).filter(file => path.extname(file).toLowerCase() === '.png');
  assert.deepEqual(pngs.map(file => path.relative(ROOT, file)), []);
});

test('runtime animation and menu asset helpers return WebP paths', () => {
  assert.match(A.enemySrc(0, 'thường', 'dung_yen', 0), /\.webp$/);
  assert.match(A.seasonSprite('spring', 0), /\.webp$/);
  assert.ok(A.vfxFrames('loi_kiep', 'ha_gioi').every(file => file.endsWith('.webp')));
  assert.match(A.FLOAT_DAMAGE.src, /\.webp$/);
  assert.equal(A.cultivationArt('fire'), 'media/assets/effects/progression/linh_hoa_atlas.webp');
  assert.equal(A.cultivationArt('sword', 'nu'), 'media/assets/effects/progression/kiem_linh_nu.webp');
  for (const kind of ['fire', 'sword', 'seal', 'bone'])
    assert.match(A.cultivationArt(kind, 'nu', 0), /\.webp$/);
});

test('provided 5 by 6 system icon sheet renders old and symbolic icon names', () => {
  assert.equal(typeof A.uiIcon, 'function');
  const legacy = A.uiIcon('bieu_tuong_03');
  const symbolic = A.uiIcon('⚗');
  assert.match(legacy, /class="hu-game-icon hu-game-icon--\d{2}"/);
  assert.match(symbolic, /class="hu-game-icon hu-game-icon--\d{2}"/);
  assert.doesNotMatch(legacy + symbolic, /\.png/);
  assert.ok(fs.existsSync(path.join(ROOT, 'media/assets/ui/icons/system.webp')));
});

test('new talisman atlas maps 25 items while later talismans keep their existing sheet', () => {
  const index = env.HU_ITEM_INDEX;
  assert.deepEqual(Array.from(index.sheets['phu_luc/chung_02.webp']), [5, 5]);
  for (let i = 1; i <= 25; i++)
    assert.equal(index.items['TAL-' + String(i).padStart(3, '0')], 'phu_luc/chung_02.webp#' + i);
  for (let i = 26; i <= 36; i++)
    assert.equal(index.items['TAL-' + String(i).padStart(3, '0')], 'phu_luc/chung.webp#' + i);
  assert.ok(fs.existsSync(path.join(ROOT, 'media/assets/items/phu_luc/chung_02.webp')));
});
