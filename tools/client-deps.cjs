#!/usr/bin/env node
/* Bản đồ phụ thuộc của client (chuẩn bị chuyển sang ES modules).
   Mỗi script classic "cung cấp" các global HU_* mà nó gán, và "dùng" các HU_* còn lại.
   In ra: module cung cấp, module dùng, và các phụ thuộc đi ngược thứ tự nạp (cần xử lý trước khi chuyển sang import).
   Chạy: node tools/client-deps.cjs [--json] */
const fs = require('node:fs'), path = require('node:path');
const base = path.join(__dirname, '..');
const classic = JSON.parse(fs.readFileSync(path.join(base, 'client/classic-scripts.json'), 'utf8'));
/* data/ + engine/ đã là ES module, nạp trước qua client/engine-entry.js; client classic nạp sau. */
const entryFiles = (name, prefix) => [...fs.readFileSync(path.join(base, 'client', name), 'utf8').matchAll(/^import '(\.\.?\/[^']+)';$/gm)]
  .map(m => path.posix.normalize((prefix + m[1]).replace(/^\.\//, '')));
/* Thứ tự nạp thật: landing (ESM) → engine+dữ liệu (ESM) → hạ tầng chơi (ESM) → script classic còn lại. */
/* Theo import tĩnh của từng module (depth-first, đúng thứ tự ES module sẽ chạy). */
const expand = (files, seen = new Set(), out = []) => {
  for (const f of files) {
    if (seen.has(f)) continue;
    seen.add(f);
    const text = fs.readFileSync(path.join(base, f), 'utf8');
    const deps = [...text.matchAll(/^\s*import\s+(?:[\w$]+\s+from\s+)?'(\.[^']+)';/gm)].map(m => path.posix.join(path.posix.dirname(f), m[1]));
    expand(deps, seen, out);
    out.push(f);
  }
  return out;
};
const seenEsm = new Set();
const order = [...expand([...entryFiles('landing-entry.js', 'client/'), ...entryFiles('engine-entry.js', 'client/'), ...entryFiles('session-entry.js', 'client/'), ...entryFiles('ui-entry.js', 'client/')], seenEsm),
  ...classic.filter(f => !seenEsm.has(f))];
const NAME = /\bHU_[A-Z0-9_]+\b/g;
const ASSIGN = /\b(?:root|window|globalThis|self)\.(HU_[A-Z0-9_]+)\s*(?:\|\||\?\?)?=(?!=)/g;
const DEFINE = /defineProperty\(\s*(?:root|window|globalThis|self)\s*,\s*['"](HU_[A-Z0-9_]+)['"]/g;
const info = order.map((file, index) => {
  const src = fs.readFileSync(path.join(base, file), 'utf8');
  const provides = new Set([...src.matchAll(ASSIGN)].map(m => m[1]).concat([...src.matchAll(DEFINE)].map(m => m[1])));
  const mentions = new Set(src.match(NAME) || []);
  return { file, index, provides, uses: new Set([...mentions].filter(n => !provides.has(n))) };
});
const owner = new Map();
for (const m of info) for (const n of m.provides) if (!owner.has(n)) owner.set(n, m);
const backwards = [], unresolved = new Map();
for (const m of info) for (const n of m.uses) {
  const o = owner.get(n);
  if (!o) { (unresolved.get(n) || unresolved.set(n, []).get(n)).push(m.file); continue; }
  if (o.index > m.index) backwards.push({ user: m.file, name: n, provider: o.file });
}
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ modules: info.map(m => ({ file: m.file, provides: [...m.provides], uses: [...m.uses] })),
    backwards, unresolved: Object.fromEntries(unresolved) }, null, 2));
} else {
  console.log(`${info.length} script, ${owner.size} global HU_* được cung cấp`);
  console.log(`Phụ thuộc đi ngược thứ tự nạp (chỉ ổn nếu dùng lười trong hàm): ${backwards.length}`);
  for (const b of backwards) console.log(`  ${b.user} dùng ${b.name} ← ${b.provider}`);
  console.log(`Global không có nơi cung cấp trong danh sách: ${unresolved.size}`);
  for (const [n, f] of unresolved) console.log(`  ${n} (${f.length} file, vd ${f[0]})`);
}
