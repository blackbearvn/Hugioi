/* Test vm chạy script client như classic. Module ES (đã chuyển ở bước 2) được esbuild gói thành IIFE giống bản build:
   cùng mã nguồn, cùng hiệu ứng gán root.HU_*; chỉ khác là không có import/export. */
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const ROOT = path.resolve(__dirname, '../..');
const MARK = /^(?:import |export |const root = typeof window)/m;
const cache = new Map();
/* Các file giao diện import UI từ core.js. Trong test, core.js không được gói lại: UI là đối tượng test dựng sẵn
   (hoặc do core.js chạy trước trong cùng context), nên import đó được thay bằng global HU_UI của context. */
const CORE_IMPORT = /^import UI from '[^']*core\.js';\s*$/m;
const GLOBAL_UI = "const UI = (typeof window !== 'undefined' ? window : globalThis).HU_UI;";
function clientSource(file) {
  const abs = path.resolve(ROOT, file);
  const text = fs.readFileSync(abs, 'utf8');
  if (!/\.js$/.test(file) || !MARK.test(text)) return text;
  if (!cache.has(abs)) cache.set(abs, esbuild.buildSync({
    stdin: { contents: text.replace(CORE_IMPORT, GLOBAL_UI), resolveDir: path.dirname(abs), sourcefile: abs, loader: 'js' },
    bundle: true, format: 'iife', write: false, logLevel: 'silent', charset: 'utf8', target: 'es2020',
    jsx: 'automatic', jsxImportSource: 'preact', loader: { '.jsx': 'jsx' }, nodePaths: [path.join(ROOT, 'node_modules')]
  }).outputFiles[0].text);
  return cache.get(abs);
}
module.exports = { clientSource };
