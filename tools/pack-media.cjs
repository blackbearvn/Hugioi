/* Đóng gói tài nguyên ảnh thành tệp .bin mã hóa cho bản dựng phát hành.
 * Mỗi thư mục động tác thành một tệp: [IV 12 byte][AES-256-GCM(độ dài chỉ mục u32 | chỉ mục JSON | dữ liệu)].
 * Tệp rời của nhóm bị xóa khỏi dist/, cấu hình (đường dẫn gói, khóa chia đôi) ghi vào dist/client/assets/packs.js.
 * Khóa nằm trong mã client vì trình duyệt phải giải mã để vẽ; đây là rào cản chứ không phải bảo mật tuyệt đối.
 * Key nằm trong client: mã hóa chỉ che cách lưu ảnh. Key/IV mặc định gắn với nội dung để giữ cache giữa các build. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

/* Chỉ gom ảnh chỉ được nạp qua HU_ASSETS.mediaSrc. Tệp bị tham chiếu thẳng từ HTML/CSS/loader
   (ảnh chân dung, khung nhập định đầu tiên) để lại dạng tệp rời. */
const GROUPS = [
  {
    id: 'player',
    prefix: 'media/assets/characters/player/',
    include: /\.webp$/i,
    keepLoose: /(?:^|\/)chan_dung\.webp$|(?:^|\/)thien_dinh\/1\.webp$/i
  }
];

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

function packMedia({ root, out, log = console.log }) {
  const keyHex = process.env.MEDIA_PACK_KEY;
  if (keyHex && !/^[0-9a-f]{64}$/i.test(keyHex)) throw Error('MEDIA_PACK_KEY phải gồm 64 ký tự hex.');
  if (!keyHex) log('CẢNH BÁO: chưa đặt MEDIA_PACK_KEY — khóa gói media đang suy ra từ nội dung (chỉ chống sao chép thông thường). Đặt key bí mật trong env của hệ thống build để mỗi lần phát hành một khóa.');
  else log('MEDIA_PACK_KEY: dùng khóa bí mật từ env để đóng gói media.');
  const config = [];
  for (const group of GROUPS) {
    const dir = path.join(root, group.prefix);
    if (!fs.existsSync(dir)) continue;
    const all = [...walk(dir)].map(f => ({ full: f, rel: path.relative(dir, f).split(path.sep).join('/') }))
      .filter(f => group.include.test(f.rel))
      .sort((a, b) => a.rel.localeCompare(b.rel));
    const buckets = new Map();
    for (const file of all) {
      const folder = file.rel.slice(0, file.rel.lastIndexOf('/') + 1);
      if (!buckets.has(folder)) buckets.set(folder, []);
      buckets.get(folder).push(file);
    }
    for (const [folder, entries] of buckets) {
      const files = entries.filter(f => !group.keepLoose.test(f.rel));
      if (!files.length) continue;
      const index = {}, blobs = [];
      let offset = 0;
      for (const f of files) {
        const data = fs.readFileSync(f.full);
        index[f.rel.slice(folder.length)] = [offset, data.length];
        blobs.push(data); offset += data.length;
      }
      const head = Buffer.from(JSON.stringify(index));
      const len = Buffer.alloc(4); len.writeUInt32LE(head.length);
      const plain = Buffer.concat([len, head, ...blobs]);
      const digest = crypto.createHash('sha256').update(plain).digest();
      const key = keyHex ? Buffer.from(keyHex, 'hex')
        : crypto.createHash('sha256').update('hu-media-pack-key-v2\0').update(digest).digest();
      const mask = crypto.createHash('sha256').update('hu-media-pack-mask-v2\0').update(key).digest();
      const k = [Buffer.from(key.map((v, i) => v ^ mask[i])).toString('base64'), mask.toString('base64')];
      // Cùng plaintext dùng lại ciphertext; plaintext khác có nonce khác kể cả khi đặt MEDIA_PACK_KEY.
      const iv = crypto.createHmac('sha256', key).update(digest).digest().subarray(0, 12);
      const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
      const body = Buffer.concat([cipher.update(plain), cipher.final()]);
      const packed = Buffer.concat([iv, body, cipher.getAuthTag()]);
      const name = group.id + '_' + folder.replace(/\/$/, '').replaceAll('/', '_') + '.' + crypto.createHash('sha256').update(packed).digest('hex').slice(0, 10) + '.bin';
      fs.mkdirSync(path.join(out, 'media', 'pk'), { recursive: true });
      fs.writeFileSync(path.join(out, 'media', 'pk', name), packed);
      for (const f of files) fs.rmSync(path.join(out, group.prefix, f.rel), { force: true });
      /* Bảng liệt kê khung hình không client nào đọc, không cần phục vụ công khai. */
      fs.rmSync(path.join(out, group.prefix, 'manifest.json'), { force: true });
      config.push({ prefix: group.prefix + folder, file: 'media/pk/' + name, k,
        loose: entries.filter(f => group.keepLoose.test(f.rel)).map(f => f.rel.slice(folder.length)) });
      log(`Gói ${group.id}/${folder}: ${files.length} ảnh → media/pk/${name} (${packed.length} byte, mã hóa AES-256-GCM).`);
    }
  }
  const target = path.join(out, 'client', 'assets', 'packs.js');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, '(function(r){r.HU_PACKS=' + JSON.stringify(config) + ';})(typeof window!=="undefined"?window:globalThis);\n');
  return config;
}

module.exports = { packMedia, GROUPS };
