/* Mọi đường dẫn ảnh công khai phải đọc được sau khi tổ chức lại tài nguyên. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const vm = require('node:vm');
const H = require('../engine/game.js');
const { packMedia, GROUPS } = require('../tools/pack-media.cjs');
const { resolveAllowed } = require('../tools/ci-server/static.js');
const ROOT = path.resolve(__dirname, '..');
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const file = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});
const env = {};
env.window = env;
vm.createContext(env);
for (const file of ['asset-index', 'item-index', 'assets', 'custom-media'])
  vm.runInContext(require('./helpers/client-source.js').clientSource('client/assets/' + file + '.js'), env);
const A = env.HU_ASSETS, M = env.HU_CUSTOM_MEDIA;

function exists(src) {
  assert.equal(typeof src, 'string');
  assert.match(src, /^media\//);
  const file = path.resolve(ROOT, src);
  assert.ok(file.startsWith(path.join(ROOT, 'media') + path.sep), src);
  assert.ok(fs.existsSync(file) && fs.statSync(file).isFile(), 'Thiếu tài nguyên: ' + src);
}

test('tên ảnh đồng nhất: không dấu, chữ thường và snake_case; frame chỉ đánh số', () => {
  for (const file of walk(path.join(ROOT, 'media/assets'))) {
    if (!/\.(?:png|webp|svg|gif)$/i.test(file)) continue;
    assert.match(path.basename(file), /^(?:[1-9]\d*|[a-z][a-z0-9]*(?:_[a-z0-9]+)*)\.(?:png|webp|svg|gif)$/, path.relative(ROOT, file));
  }
});

test('atlas Thể tu được phân nhóm công pháp/pháp bảo và đồng bộ tên file với metadata', () => {
  for (const [code, sheet] of [['BT-BODY-001', 'cong_phap/the_tu.webp'], ['EQ-BODY-001', 'phap_bao/the_tu.webp']]) {
    assert.equal(A.itemTile(code).sheet, sheet);
    assert.ok(A.itemImg(code).style.includes('media/assets/items/' + sheet));
    exists('media/assets/items/' + sheet);
  }
  for (const sheet of Object.keys(env.HU_ITEM_INDEX.sheets)) {
    assert.match(sheet, /^[a-z_]+\/[a-z0-9_]+\.webp$/);
    exists('media/assets/items/' + sheet);
  }
});

test('frame chỉ dùng số từ một, không thêm tiền tố hay số không ở đầu, giữ thứ tự vòng lặp', () => {
  const cases = [[0, '1.webp'], [1, '2.webp'], [5, '6.webp'], [6, '1.webp'], [-1, '6.webp']];
  for (const [frame, file] of cases)
    assert.equal(A.heroSrc('nam', 0, 'dung_yen', frame), 'media/assets/characters/player/nam/thien_dinh/' + file);
  assert.ok(A.enemySrc(0, 'thường', 'dung_yen', 0).endsWith('/1.webp'));
  assert.equal(A.enemySrc(0, 'thường', 'tan_cong', 3), A.enemySrc(0, 'thường', 'dung_yen', 0));
  assert.equal(A.enemyFrames(0, 'thường', 'tu_vong'), 1);
  const frames = A.vfxFrames('loi_kiep', 'ha_gioi');
  assert.ok(frames[0].endsWith('/1.webp'));
  assert.ok(frames.at(-1).endsWith('/8.webp'));
});

test('media chỉ chứa tài nguyên runtime, các bảng tính và tài liệu gốc được tách riêng', () => {
  const allowed = new Set(['.webp', '.svg', '.gif', '.mp3', '.mp4', '.woff2']);
  const authoring = walk(path.join(ROOT, 'media')).filter(file =>
    !allowed.has(path.extname(file).toLowerCase()) && path.basename(file) !== 'atlas.json');
  assert.deepEqual(authoring.map(file => path.relative(ROOT, file)), []);
});

test('tài liệu gốc được giữ riêng và bảng tra cứu vẫn mở đúng ảnh sau khi chuyển', () => {
  const source = path.join(ROOT, 'asset-sources');
  assert.ok(fs.existsSync(source));
  for (const file of walk(source)) {
    const relative = path.relative(ROOT, file).split(path.sep).join('/');
    assert.equal(resolveAllowed('/' + relative).status, 404, relative);
  }
  const file = path.join(source, 'catalogs/items.html'), html = fs.readFileSync(file, 'utf8');
  const base = html.match(/<base href="([^"]+)">/);
  assert.ok(base, 'bảng tra cứu cần gốc ảnh tương đối với vị trí mới');
  const refs = [...html.matchAll(/(?:url\(|src=")([^\s)"']+\.(?:png|webp|svg|gif))/g)];
  assert.ok(refs.length > 0);
  for (const [, src] of refs) assert.ok(fs.existsSync(path.resolve(path.dirname(file), base[1], src)), src);
  for (const [, href] of html.matchAll(/<a\b[^>]*href="([^"#]+)"/g))
    assert.ok(fs.existsSync(path.resolve(path.dirname(file), base[1], href)), href);
});

test('hình nền, bản đồ và UI đều có tệp thật', () => {
  for (const src of new Set([...Object.values(A.BG), ...Object.values(A.MAPS),
    ...A.INTRO, ...Object.values(A.MONEY), A.FLOAT_DAMAGE.src])) exists(src);
  for (let i = 1; i <= 13; i++) exists(A.menuIcon(i));
  for (let i = 1; i <= 11; i++) exists(A.farm(i));
  for (const season of ['spring', 'summer', 'autumn', 'winter'])
    for (let frame = 0; frame < 3; frame++) exists(A.seasonSprite(season, frame));
});

test('nền chiến đấu trỏ đến đúng ảnh theo từng địa điểm', () => {
  assert.equal(A.BG.combat, 'media/assets/backgrounds/chien_truong_rung_linh.webp');
  assert.equal(A.BG.dungeon, 'media/assets/backgrounds/bi_canh_co_dai.webp');
  assert.equal(A.BG.arena, 'media/assets/backgrounds/dau_truong_tong_mon.webp');
  for (const key of ['combat', 'dungeon', 'arena']) exists(A.BG[key]);
});

test('màn tạo nhân vật dùng nền 1280x720 chung trên mọi hướng màn hình', () => {
  assert.equal(A.BG.create, 'media/assets/backgrounds/tao_ngang.webp');
  assert.equal(A.BG.createPortrait, A.BG.create);
  exists(A.BG.create);
});

test('Phàm Nhân và châm ngôn cùng dùng nền làng do người dùng cung cấp', () => {
  assert.equal(A.INTRO.length, 8);
  assert.equal(A.INTRO[6], 'media/assets/story/intro/pham_nhan.webp');
  assert.equal(A.INTRO[7], A.INTRO[6]);
  exists(A.INTRO[6]);
  assert.doesNotMatch(A.INTRO.at(-2), /tam_gioi/);
  assert.doesNotMatch(A.INTRO.at(-1), /tam_gioi/);
  exists(A.INTRO.at(-1));
});

test('toàn bộ frame nhân vật và ảnh đại diện của cả hai giới tính đọc được', () => {
  for (const gender of ['nam', 'nu']) {
    exists(A.heroPortrait(gender));
    for (const action of ['dung_yen', 'di_chuyen', 'tan_cong', 'tu_vong', 'dung_chien'])
      for (let frame = 0; frame < A.heroFrames(action); frame++) exists(A.heroSrc(gender, 0, action, frame));
  }
});

test('mọi tổ hợp vùng, loại quái và động tác trỏ đúng các frame ảnh', () => {
  for (let zone = 0; zone < 14; zone++)
    for (const kind of ['thường', 'tinh anh', 'boss', 'boss kiếp'])
      for (const action of ['dung_yen', 'tan_cong', 'tu_vong'])
        for (let frame = 0; frame < A.enemyFrames(zone, kind, action); frame++) exists(A.enemySrc(zone, kind, action, frame));
});

test('các bộ hiệu ứng vẫn có đủ từng frame đã khai báo', () => {
  function check(kind, value, prefix = []) {
    for (const [key, node] of Object.entries(value)) {
      const parts = [...prefix, key];
      if (typeof node === 'number') {
        const frames = A.vfxFrames(kind, parts.join('/'));
        assert.equal(frames.length, node);
        frames.forEach(exists);
      } else check(kind, node, parts);
    }
  }
  for (const [kind, value] of Object.entries(A.VFX)) check(kind, value);
});

test('mọi ảnh vật phẩm đã ánh xạ đều đọc được', () => {
  for (const code of Object.keys(env.HU_ITEM_INDEX.items)) {
    const image = A.itemImg(code);
    if (image.src.startsWith('media/')) exists(image.src);
    else {
      const match = image.style.match(/background-image:url\("([^"]+)"\)/);
      assert.ok(match, 'Không dựng được ảnh vật phẩm: ' + code);
      exists(match[1]);
    }
  }
});

test('metadata atlas trỏ đến ảnh thật, kể cả các sheet từng được đổi từ PNG sang WebP', () => {
  const atlas = JSON.parse(fs.readFileSync(path.join(ROOT, A.BASE, 'items/atlas.json'), 'utf8'));
  for (const entry of Object.values(atlas.items)) exists(A.BASE + entry.image);
});

test('nghề phụ và kinh mạch có đủ ảnh động, ảnh tĩnh và bản dự phòng', () => {
  Object.values(M.backgrounds).forEach(exists); exists(M.furnace);
  for (const gender of ['nam', 'nu']) {
    for (const job of ['dan', 'khi', 'phu'])
      for (const animate of [true, false]) exists(M.workshop(gender, job, animate));
    for (const tone of ['xanh', 'vang']) {
      exists(M.meridian(gender, tone)); exists(M.meridianFallback(gender, tone));
    }
  }
});

test('URL ảnh và font trong HTML/CSS không bị hỏng sau khi chuyển thư mục', () => {
  const files = [path.join(ROOT, 'index.html'), ...walk(path.join(ROOT, 'css')).filter(file => file.endsWith('.css'))];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const refs = [...text.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/g)].map(match => match[2]);
    if (file.endsWith('.html')) refs.push(...[...text.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]));
    for (const ref of refs) {
      if (/^(?:data:|https?:|#)/.test(ref)) continue;
      const pathname = ref.split(/[?#]/)[0];
      const target = path.resolve(pathname.startsWith('/') ? ROOT : path.dirname(file), pathname.replace(/^\//, ''));
      if (target.startsWith(path.join(ROOT, 'media') + path.sep))
        assert.ok(fs.existsSync(target), path.relative(ROOT, file) + ': ' + ref);
    }
  }
});

test('phần mở rộng ảnh khớp định dạng thật, ảnh raster dùng WebP', () => {
  for (const file of walk(path.join(ROOT, 'media'))) {
    const ext = path.extname(file).toLowerCase();
    if (!['.webp', '.gif'].includes(ext)) continue;
    const bytes = fs.readFileSync(file), name = path.relative(ROOT, file);
    if (ext === '.webp') {
      assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', name);
      assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', name);
    } else assert.match(bytes.subarray(0, 6).toString(), /^GIF8[79]a$/, name);
  }
});

test('gói phát hành giải mã đúng từng byte của ảnh nhân vật thật', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'hu-assets-pack-'));
  try {
    for (const group of GROUPS) {
      const dir = path.join(ROOT, group.prefix);
      assert.ok(fs.existsSync(dir), 'Nhóm đóng gói phải trỏ đến thư mục ảnh thật');
      fs.cpSync(dir, path.join(out, group.prefix), { recursive: true });
    }
    const config = packMedia({ root: ROOT, out, log: () => {} });
    assert.ok(config.length > GROUPS.length, 'gói được tách theo giới tính/đạo lộ/động tác');
    for (const pack of config) {
      const mask = Buffer.from(pack.k[1], 'base64');
      const key = Buffer.from(Buffer.from(pack.k[0], 'base64').map((byte, i) => byte ^ mask[i]));
      const raw = fs.readFileSync(path.join(out, pack.file));
      const decipher = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12));
      decipher.setAuthTag(raw.subarray(-16));
      const plain = Buffer.concat([decipher.update(raw.subarray(12, -16)), decipher.final()]);
      const length = plain.readUInt32LE(0), index = JSON.parse(plain.subarray(4, 4 + length));
      for (const [file, [offset, size]] of Object.entries(index))
        assert.ok(plain.subarray(4 + length + offset, 4 + length + offset + size)
          .equals(fs.readFileSync(path.join(ROOT, pack.prefix, file))), file);
    }
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
