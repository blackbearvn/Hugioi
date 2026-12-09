'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function audit(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hu-client-bundle-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  return spawnSync(process.execPath, [path.resolve(__dirname, '../tools/check-client-bundle.cjs'), dir], {
    encoding: 'utf8'
  });
}

test('release audit allows comment syntax inside JS strings, templates, regex and CSS strings', t => {
  const result = audit(t, {
    'index.html': '<!doctype html><title>Game</title>',
    'assets/game.js': 'const url="https://game.invalid";const text="/* text */";const re=/\\/\\*text/;const tpl=`// text ${1}`;',
    'assets/game.css': '.label::after{content:"/* text */";background:url("https://game.invalid/*path")}a{background:url(https://game.invalid/*path)}'
  });
  assert.equal(result.status, 0, result.stderr);
});

test('release audit rejects comments in bundled and copied JavaScript, including template expressions', t => {
  for (const source of ['// internal\nboot();', 'boot(/* internal */);', 'const tpl=`text ${ /* internal */ 1}`;', 'boot();\n//# sourceMappingURL=data:application/json;base64,e30=']) {
    const result = audit(t, { 'client/assets/packs.js': source });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Comment JavaScript/);
  }
});

test('release audit rejects comments in CSS and legal HTML copied outside Vite', t => {
  for (const [name, content, expected] of [
    ['css/legal.css', '/* internal */body{margin:0}', /Comment CSS/],
    ['client/legal/privacy.html', '<!-- internal --><main>Privacy</main>', /Comment HTML/]
  ]) {
    const result = audit(t, { [name]: content });
    assert.equal(result.status, 1);
    assert.match(result.stderr, expected);
  }
});

test('release audit rejects CSS comments inside selectors and declaration values', t => {
  for (const source of [
    'a{color:/* internal */red}',
    'a{--color:/* internal */red}',
    'a{color:red /* internal */ !important}',
    'a/* internal */{color:red}',
    'a{width:calc(1px /* internal */ + 1px)}'
  ]) {
    const result = audit(t, { 'assets/game.css': source });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Comment CSS/);
  }
});

test('release audit rejects public source maps', t => {
  const result = audit(t, { 'assets/game.js': 'boot();', 'assets/game.js.map': '{}' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Source map/);
});
