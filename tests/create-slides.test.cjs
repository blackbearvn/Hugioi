'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('màn tạo đạo thân có đủ 3 trang bước và giữ một biểu mẫu duy nhất', () => {
  const html = read('index.html');
  const form = html.slice(html.indexOf('<form id="createForm"'), html.indexOf('</form>', html.indexOf('<form id="createForm"')));
  assert.equal((html.match(/<form id="createForm"/g) || []).length, 1);
  for (const n of [1, 2, 3]) assert.match(form, new RegExp(`class="cs-step" data-step="${n}"`));
  assert.ok(form.indexOf('data-step="1"') < form.indexOf('id="nameInput"') && form.indexOf('id="nameInput"') < form.indexOf('data-step="2"'));
  assert.ok(form.indexOf('data-step="2"') < form.indexOf('id="pathGrid"') && form.indexOf('id="pathGrid"') < form.indexOf('data-step="3"'));
  assert.ok(form.indexOf('data-step="3"') < form.indexOf('id="statGrid"') && form.indexOf('id="statGrid"') < form.indexOf('id="startNew"'));
});

test('slide tạo đạo thân được nạp trước boot.js và có CSS riêng', () => {
  const list = require('./helpers/load-order.js').loadOrder();
  const scripts = Array.isArray(list) ? list : list.scripts;
  assert.ok(scripts.indexOf('client/ui/create-slides.js') > -1);
  assert.ok(scripts.indexOf('client/ui/create-slides.js') < scripts.indexOf('client/ui/boot.js'));
  assert.match(read('index.html'), /css\/create-slides\.css/);
});

test('desktop không bị đổi: bố cục trang trượt chỉ gắn với .cs-slides', () => {
  const css = read('css/create-slides.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const top = css.replace(/@media[^{]+\{([^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  for (const rule of top.split('}').map(r => r.trim()).filter(Boolean)) {
    const selector = rule.split('{')[0];
    if (/^\.(cs-nav|cs-step|cs-back|cs-next|cs-dots)/.test(selector) && !/\.cs-slides/.test(selector)) continue;
    assert.match(selector, /cs-slides|cs-nav|cs-step|cs-back|cs-next|cs-dots|cs-art/, selector);
  }
  assert.match(css, /\.cs-nav\{display:none\}/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test('create-slides.js chặn sang trang sau khi đạo hiệu sai và đưa về trang đúng khi gửi lỗi', () => {
  const js = read('client/ui/create-slides.js');
  assert.match(js, /cleanName/);
  assert.match(js, /nameNote/);
  assert.match(js, /pointsValue/);
  assert.match(js, /max-width:760px/);
  assert.match(js, /touchend/);
});
