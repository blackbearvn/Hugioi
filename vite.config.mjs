import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { defineConfig, loadEnv } from 'vite';
import { transform } from 'esbuild';
import staticFiles from './tools/ci-server/static.js';
import media from './tools/pack-media.cjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const scripts = JSON.parse(fs.readFileSync(new URL('./client/classic-scripts.json', import.meta.url), 'utf8'));
const cspSlot = '%HU_SUPABASE_CSP%';
/* Mã phiên bản của lần build này: commit CI nếu có, không thì commit git hiện tại, cuối cùng là thời điểm build. */
function buildId() {
  const env = process.env, ci = env.WORKERS_CI_COMMIT_SHA || env.CF_PAGES_COMMIT_SHA || env.GITHUB_SHA;
  if (ci) return String(ci).slice(0, 12);
  try { return execSync('git rev-parse --short=12 HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); }
  catch { return 'b' + Date.now().toString(36); }
}

function jwtRole(key) {
  try { return JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role; }
  catch { return undefined; }
}

export default defineConfig(({ mode, command }) => {
  const names = ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'HCAPTCHA_SITEKEY'];
  const env = loadEnv(mode, root, [...names, ...names.map(name => 'VITE_' + name)]);
  const value = name => (env['VITE_' + name] ?? env[name] ?? '').trim();
  const url = value('SUPABASE_URL').replace(/\/+$/, '');
  const key = value('SUPABASE_PUBLISHABLE_KEY');
  const captcha = value('HCAPTCHA_SITEKEY');
  if (url && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))
    throw new Error('VITE_SUPABASE_URL phải là https://<project>.supabase.co');
  if (key && !/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(key) && jwtRole(key) !== 'anon')
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY phải là khóa publishable hoặc anon JWT.');
  if (key.startsWith('sb_secret_'))
    throw new Error('Không dùng khóa bí mật cho frontend.');
  if (captcha && !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(captcha))
    throw new Error('VITE_HCAPTCHA_SITEKEY không hợp lệ.');

  const build = buildId();
  const withCsp = html => html.replaceAll(cspSlot, url);
  const withoutHtmlComments = html => html.replace(/<!--[\s\S]*?-->/g, '');
  return {
    oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
    root,
    publicDir: false,
    envPrefix: [],
    define: {
      ...Object.fromEntries([url, key, captcha].map((value, index) => [
        'import.meta.env.VITE_' + names[index], JSON.stringify(value)
      ])),
      'import.meta.env.VITE_BUILD_ID': JSON.stringify(build)
    },
    build: {
      minify: true, cssMinify: true, sourcemap: false,
      assetsInlineLimit: 0, target: 'es2020',
      rolldownOptions: { output: { comments: false } }
    },
    plugins: [{
      name: 'hu-classic-frontend',
      resolveId(id) {
        if (id === 'virtual:hu-classic-scripts') return '\0' + id;
      },
      load(id) {
        if (id === '\0virtual:hu-classic-scripts')
          return 'export default ' + JSON.stringify(scripts.map(file => '/' + file));
      },
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          // Dev HMR uses a same-origin WebSocket. Production keeps the original policy.
          const page = withCsp(html);
          return command === 'serve'
            ? page.replace("connect-src 'self'", "connect-src 'self' ws://127.0.0.1:* ws://localhost:*")
            : withoutHtmlComments(page);
        }
      },
      async writeBundle(options) {
        const out = options.dir;
        const copy = (rel, contents) => {
          const dest = path.join(out, rel);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          if (contents === undefined) fs.copyFileSync(path.join(root, rel), dest);
          else fs.writeFileSync(dest, contents);
        };
        const { ALLOWED, DENIED_PART, DENIED_PATH } = staticFiles;
        function copyMedia(dir) {
          for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
            const rel = dir + '/' + entry.name;
            const url = '/' + rel;
            if (DENIED_PART.test(url) || DENIED_PATH.test(url)) continue;
            if (entry.isDirectory()) copyMedia(rel);
            else if (entry.isFile() && ALLOWED.test(url)) copy(rel);
          }
        }
        copyMedia('media');
        copy('css/legal.css', (await transform(fs.readFileSync(path.join(root, 'css/legal.css'), 'utf8'), {
          loader: 'css', minify: true, legalComments: 'none', target: 'es2020'
        })).code);
        for (const file of ['client/legal/privacy.html', 'client/legal/release.html'])
          copy(file, withoutHtmlComments(fs.readFileSync(path.join(root, file), 'utf8')));
        copy('robots.txt');
        copy('version.json', JSON.stringify({ build, builtAt: new Date().toISOString() }) + '\n');
        media.packMedia({ root, out });
        await Promise.all(scripts.map(async file => {
          const allowed = ALLOWED.test('/' + file) && !DENIED_PART.test('/' + file)
            && !DENIED_PATH.test('/' + file);
          if (!allowed || !/^(client|data|engine)\/[\w/-]+\.js$/.test(file))
            throw new Error('Invalid classic script path: ' + file);
          const source = fs.readFileSync(file === 'client/assets/packs.js'
            ? path.join(out, file) : path.join(root, file), 'utf8');
          const code = (await transform(source, { minify: true, legalComments: 'none', target: 'es2020' })).code;
          copy(file, code);
        }));
        copy('_headers', withCsp(fs.readFileSync(path.join(root, '_headers'), 'utf8')));
        /* Banner giữ quyền ở đầu mọi bundle JS/CSS của bản release. */
        const banner = '/* Hư Giới — © 2026. Bảo lưu mọi quyền. Cấm sao chép, trích xuất tài nguyên hoặc phát hành lại khi chưa được phép. */\n';
        const bannerTarget = file => {
          const dest = path.join(out, file);
          if (!fs.existsSync(dest)) return;
          const current = fs.readFileSync(dest, 'utf8');
          if (!current.startsWith(banner)) fs.writeFileSync(dest, banner + current);
        };
        for (const dir of ['assets', 'client', 'css']) {
          const base = path.join(out, dir);
          if (!fs.existsSync(base)) continue;
          const pending = [base];
          while (pending.length) {
            const currentDir = pending.pop();
            for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
              const full = path.join(currentDir, entry.name);
              if (entry.isDirectory()) pending.push(full);
              else if (/\.(js|css)$/i.test(entry.name)) bannerTarget(path.relative(out, full));
            }
          }
        }
      }
    }]
  };
});
