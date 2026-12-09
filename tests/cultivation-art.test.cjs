'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const A = require('../client/assets/assets.js');

const ROOT = path.resolve(__dirname, '..');
const PROGRESSION = 'media/assets/effects/progression/';

function illustration(src) {
  const bytes = fs.readFileSync(path.join(ROOT, src));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', src);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', src);
  const type = bytes.toString('ascii', 12, 16);
  if (type === 'VP8X') return {
    bytes,
    width: bytes.readUIntLE(24, 3) + 1,
    height: bytes.readUIntLE(27, 3) + 1,
    alpha: !!(bytes[20] & 0x10)
  };
  assert.equal(type, 'VP8L', 'Stage illustrations must preserve transparency: ' + src);
  const bits = bytes.readUInt32LE(21);
  return { bytes, width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1, alpha: !!(bits & 0x10000000) };
}

test('legacy fire and gender-specific sword strips remain available without a stage', () => {
  assert.equal(A.cultivationArt('fire'), PROGRESSION + 'linh_hoa_atlas.webp');
  assert.equal(A.cultivationArt('fire', 'nu'), PROGRESSION + 'linh_hoa_atlas.webp');
  assert.equal(A.cultivationArt('sword'), PROGRESSION + 'kiem_linh_nam.webp');
  assert.equal(A.cultivationArt('sword', 'nu'), PROGRESSION + 'kiem_linh_nu.webp');
});

for (const [kind, folders] of [
  ['fire', ['linh_hoa/']],
  ['sword', ['kiem_linh/nam/', 'kiem_linh/nu/']],
  ['seal', ['phu_luc/']]
]) {
  test(kind + ' stages resolve to five distinct transparent runtime illustrations', () => {
    for (const folder of folders) {
      const gender = folder.includes('/nu/') ? 'nu' : 'nam';
      const paths = [], hashes = [];
      for (let stage = 0; stage < 5; stage++) {
        const src = A.cultivationArt(kind, gender, stage);
        assert.equal(src, PROGRESSION + folder + (stage + 1) + '.webp');
        const { bytes, width, height, alpha } = illustration(src);
        assert.ok(Math.max(width, height) >= 400 && Math.max(width, height) <= 600,
          src + ' must be one display-sized illustration, not its source sheet');
        assert.equal(alpha, true, src + ' alpha');
        assert.ok(bytes.length < 400_000, src + ' runtime byte budget');
        paths.push(src);
        hashes.push(crypto.createHash('sha256').update(bytes).digest('hex'));
      }
      assert.equal(new Set(paths).size, 5);
      assert.equal(new Set(hashes).size, 5, kind + ' must not repeat one crop for every stage');
    }
  });
}

test('sword stages honor gender while fire and seal stages share their source art', () => {
  for (let stage = 0; stage < 5; stage++) {
    const male = A.cultivationArt('sword', 'nam', stage);
    const female = A.cultivationArt('sword', 'nu', stage);
    assert.notEqual(male, female);
    assert.notDeepEqual(fs.readFileSync(path.join(ROOT, male)), fs.readFileSync(path.join(ROOT, female)));
    assert.equal(A.cultivationArt('sword', 'unknown', stage), male);
    assert.equal(A.cultivationArt('fire', 'nu', stage), A.cultivationArt('fire', 'nam', stage));
    assert.equal(A.cultivationArt('seal', 'nu', stage), A.cultivationArt('seal', 'nam', stage));
  }
});

test('stage indices clamp and normalize safely before choosing a single illustration', () => {
  const cases = [
    [-9, 1], [-Infinity, 1], [0, 1], [1.9, 2], ['3', 4], [4, 5], [99, 5], [Infinity, 5],
    [NaN, 1], [null, 1], ['', 1], ['invalid', 1], [{}, 1], [Symbol('invalid'), 1]
  ];
  for (const [kind, folder] of [['fire', 'linh_hoa/'], ['sword', 'kiem_linh/nu/'], ['seal', 'phu_luc/']])
    for (const [stage, frame] of cases)
      assert.equal(A.cultivationArt(kind, 'nu', stage), PROGRESSION + folder + frame + '.webp');
  assert.equal(A.cultivationArt('seal'), PROGRESSION + 'phu_luc/1.webp');
  assert.equal(A.cultivationArt('unknown', 'nu', 3), '');
});

test('bone and meridian art reuse the supplied gender-specific gold seated bodies', () => {
  for (const gender of ['nam', 'nu']) {
    const src = 'media/assets/ui/meridians/' + gender + '_vang.webp';
    for (const stage of [undefined, 0, 2, 4, NaN]) {
      assert.equal(A.cultivationArt('bone', gender, stage), src);
      assert.equal(A.cultivationArt('meridian', gender, stage), src);
    }
    assert.ok(fs.existsSync(path.join(ROOT, src)));
  }
  assert.equal(A.cultivationArt('bone'), 'media/assets/ui/meridians/nam_vang.webp');
  assert.equal(A.cultivationArt('bone', 'invalid', 4), 'media/assets/ui/meridians/nam_vang.webp');
  assert.equal(A.uiIconIndex('bone'), A.uiIconIndex('meridian'));
});
