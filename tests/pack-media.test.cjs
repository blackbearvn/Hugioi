/* Gói tài nguyên mã hóa: giải mã lại đúng từng ảnh và không để lại tệp rời trong dist. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { packMedia, GROUPS } = require('../tools/pack-media.cjs');

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-'));
  const g = GROUPS[0], dir = path.join(root, g.prefix);
  const files = { 'nam/di_bo/1.webp': 'AAAA', 'nam/di_bo/2.webp': 'BBBBBB', 'nam/chan_dung.webp': 'PORT', 'nam/thien_dinh/1.webp': 'IDLE0', 'nam/thien_dinh/2.webp': 'IDLE1', 'manifest.json': '{}' };
  for (const [rel, data] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), data); }
  const out = path.join(root, 'dist');
  fs.cpSync(path.join(root, 'media'), path.join(out, 'media'), { recursive: true });
  return { root, out, g, files };
}

function unpack(out, pack) {
  const mask = Buffer.from(pack.k[1], 'base64');
  const key = Buffer.from(Buffer.from(pack.k[0], 'base64').map((v, i) => v ^ mask[i]));
  const raw = fs.readFileSync(path.join(out, pack.file));
  const d = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12));
  d.setAuthTag(raw.subarray(-16));
  const plain = Buffer.concat([d.update(raw.subarray(12, -16)), d.final()]);
  const n = plain.readUInt32LE(0);
  return { raw, plain, index: JSON.parse(plain.subarray(4, 4 + n)), base: 4 + n };
}

test('gói giải mã lại đúng từng ảnh; tệp rời của nhóm bị gỡ, tệp tham chiếu trực tiếp được giữ', () => {
  const { root, out, g, files } = fixture();
  try {
    const cfg = packMedia({ root, out, log: () => {} });
    assert.equal(cfg.length, 2, 'không ghép ảnh đi bộ vào gói nhập định');
    const recovered = {};
    for (const pack of cfg) {
      const { raw, plain, index, base } = unpack(out, pack);
      for (const [rel, [off, len]] of Object.entries(index))
        recovered[pack.prefix.slice(g.prefix.length) + rel] = plain.subarray(base + off, base + off + len).toString();
      assert.ok(!raw.includes(Buffer.from('BBBBBB')));
    }
    assert.deepEqual(recovered, { 'nam/di_bo/1.webp': 'AAAA', 'nam/di_bo/2.webp': 'BBBBBB', 'nam/thien_dinh/2.webp': 'IDLE1' });
    assert.deepEqual(cfg.find(p => p.prefix.endsWith('/thien_dinh/')).loose, ['1.webp']);
    const left = rel => fs.existsSync(path.join(out, g.prefix, rel));
    assert.equal(left('nam/di_bo/1.webp'), false);
    assert.equal(left('manifest.json'), false);
    assert.equal(left('nam/chan_dung.webp'), true);
    assert.equal(left('nam/thien_dinh/1.webp'), true);
    assert.match(fs.readFileSync(path.join(out, 'client/assets/packs.js'), 'utf8'), /HU_PACKS=\[/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('build lại ảnh không đổi giữ nguyên URL/bytes; đổi một động tác chỉ vô hiệu cache gói đó', () => {
  const { root, out, g } = fixture();
  try {
    const a = packMedia({ root, out, log() {} });
    const bytes = a.map(p => fs.readFileSync(path.join(out, p.file)));
    const b = packMedia({ root, out, log() {} });
    assert.deepEqual(b, a);
    b.forEach((p, i) => assert.deepEqual(fs.readFileSync(path.join(out, p.file)), bytes[i]));
    fs.writeFileSync(path.join(root, g.prefix, 'nam/di_bo/2.webp'), 'CHANGED');
    const c = packMedia({ root, out, log() {} });
    const byPrefix = list => Object.fromEntries(list.map(p => [p.prefix, p.file]));
    assert.equal(byPrefix(c)[g.prefix + 'nam/thien_dinh/'], byPrefix(a)[g.prefix + 'nam/thien_dinh/']);
    assert.notEqual(byPrefix(c)[g.prefix + 'nam/di_bo/'], byPrefix(a)[g.prefix + 'nam/di_bo/']);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('khung đầu tệp rời xuất hiện khi gói hoạt ảnh còn chờ', () => {
  const vm = require('node:vm');
  const first = 'media/assets/characters/player/nam/thien_dinh/1.webp';
  const env = { document: {}, location: { protocol: 'https:' }, URL: { createObjectURL: () => 'blob:ready' },
    fetch: () => new Promise(() => {}), crypto: crypto.webcrypto, Blob, TextDecoder,
    atob: s => Buffer.from(s, 'base64').toString('binary'), HU_PACKS: [{
      prefix: 'media/assets/characters/player/nam/thien_dinh/', loose: ['1.webp'], file: 'idle.bin', k: ['AA==', 'AA==']
    }] };
  env.window = env; vm.createContext(env);
  for (const file of ['asset-index', 'item-index', 'assets'])
    vm.runInContext(require('./helpers/client-source.js').clientSource('client/assets/' + file + '.js'), env);
  assert.equal(env.HU_ASSETS.mediaSrc(first), first, 'không chờ giải mã gói để thử tệp rời');
  assert.equal(env.HU_ASSETS.mediaSrc(first.replace('1.webp', '2.webp')), first, 'dùng khung đầu khi phần hoạt ảnh chưa về');
});

test('khóa cố định qua MEDIA_PACK_KEY cho cùng khóa; khóa sai định dạng bị từ chối', () => {
  const { root, out } = fixture();
  try {
    process.env.MEDIA_PACK_KEY = 'ab'.repeat(32);
    const a = packMedia({ root, out, log: () => {} });
    const key = Buffer.from(Buffer.from(a[0].k[0], 'base64').map((v, i) => v ^ Buffer.from(a[0].k[1], 'base64')[i]));
    assert.equal(key.toString('hex'), 'ab'.repeat(32));
    process.env.MEDIA_PACK_KEY = 'xyz';
    assert.throws(() => packMedia({ root, out, log: () => {} }), /64 ký tự hex/);
  } finally { delete process.env.MEDIA_PACK_KEY; fs.rmSync(root, { recursive: true, force: true }); }
});
