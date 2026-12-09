/* esbuild: bundle CommonJS core + engine/data (ES modules) thành ESM duy nhất cho Deno.
   Tính content version ở BUILD TIME, không fs/runtime, không thay đổi engine/rules. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const { computeContentVersion } = require('../server/content-version.js');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'supabase/functions/api/game.bundle.mjs');
const LIMIT = 20 * 1024 * 1024;
const version = computeContentVersion(ROOT);
/* Server (CommonJS) gọi require() lên data/ và engine/ (ES module). Node tự bóc export 'module.exports';
   esbuild thì không, nên require-call được dẫn qua một shim trả đúng giá trị mặc định. */
const plugin = { name: 'esm-require-shim', setup(build) {
  build.onResolve({ filter: /^\.{1,2}\// }, async args => {
    if (args.kind !== 'require-call' || args.namespace === 'hu-shim') return;
    const r = await build.resolve(args.path, { kind: 'import-statement', resolveDir: args.resolveDir, importer: args.importer });
    if (r.errors.length || !/[/\\](data|engine)[/\\][^/\\]+(?:[/\\][^/\\]+)?\.js$/.test(r.path)) return;
    return { path: r.path, namespace: 'hu-shim', pluginData: { resolveDir: path.dirname(r.path) } };
  });
  build.onLoad({ filter: /.*/, namespace: 'hu-shim' }, args => ({
    contents: `import m from ${JSON.stringify(args.path)}; module.exports = m;`, loader: 'js', resolveDir: args.pluginData.resolveDir }));
}};
async function main() {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, 'supabase/functions/api/_bundle_entry.mjs')],
    outfile: OUT, bundle: true, format: 'esm', platform: 'node', target: 'node24',
    minify: true, treeShaking: true, metafile: true,
    define: { __HU_CONTENT_VERSION__: JSON.stringify(version) },
    plugins: [plugin],
    banner: { js: `import { createRequire as huCreateRequire } from "node:module"; import { Buffer as huBuffer } from "node:buffer"; const require = huCreateRequire(import.meta.url); globalThis.Buffer ??= huBuffer;` },
    legalComments: 'none', charset: 'utf8', sourcemap: false,
    logLevel: 'warning'
  });
  const size = fs.statSync(OUT).size;
  const engineCount = Object.keys(result.metafile.inputs).filter(p => /(^|[/\\])engine[/\\]/.test(p)).length;
  const dataCount = Object.keys(result.metafile.inputs).filter(p => /(^|[/\\])data[/\\]/.test(p)).length;
  if (!engineCount || !dataCount) throw Error('Bundle thiếu engine hoặc data.');
  if (size > LIMIT) throw Error('Bundle Edge vượt 20 MiB.');
  console.log(JSON.stringify({
    artifact: path.relative(ROOT, OUT), bytes: size,
    mib: +(size / 1048576).toFixed(3), contentVersion: version,
    engineModules: engineCount, dataModules: dataCount
  }));
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
