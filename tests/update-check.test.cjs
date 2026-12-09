/* Báo có bản mới: so mã build, bắt buộc tải lại khi máy chủ từ chối giao diện cũ. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');

const fakeDoc = () => {
  const bar = { hidden: true, innerHTML: '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, className: '', firstChild: { textContent: '' },
    btn: { go: {}, later: {} }, querySelector(sel) { return sel.includes('go') ? this.btn.go : (this.innerHTML.includes('hu-update-later') ? this.btn.later : null); } };
  return { bar, hidden: false, body: { append() {} }, createElement: () => bar, addEventListener() {} };
};
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const reply = build => async () => ({ ok: true, json: async () => ({ build }) });
const make = async (opts) => {
  const { createUpdateCheck } = await import('../client/update-check.js');
  return createUpdateCheck({ every: 1e9, setTimer() {}, reload() {}, ...opts });
};

test('cùng mã build thì không hiện thanh cập nhật', async () => {
  const doc = fakeDoc(), u = await make({ build: 'a1', fetchImpl: reply('a1'), doc, storage: store() });
  assert.equal(await u.check(), false);
  assert.equal(doc.bar.hidden, true);
});

test('khác mã build thì hiện thanh có nút Tải lại và có thể để sau', async () => {
  const doc = fakeDoc(), storage = store(), u = await make({ build: 'a1', fetchImpl: reply('b2'), doc, storage });
  assert.equal(await u.check(), true);
  assert.equal(doc.bar.hidden, false);
  assert.match(doc.bar.innerHTML, /Tải lại/);
  assert.match(doc.bar.innerHTML, /hu-update-later/);
  doc.bar.btn.later.onclick();
  assert.equal(doc.bar.hidden, true);
  assert.equal(storage.getItem('huUpdateDismissed'), 'b2');
  doc.bar.hidden = false;
  await u.check();
  assert.equal(doc.bar.hidden, false, 'chỉ báo lại khi bản mới hơn nữa hoặc khi buộc tải lại');
});

test('máy chủ từ chối giao diện cũ: bắt buộc tải lại, không có nút để sau', async () => {
  const doc = fakeDoc(), u = await make({ build: 'a1', fetchImpl: reply('a1'), doc, storage: store() });
  u.required();
  assert.equal(doc.bar.hidden, false);
  assert.match(doc.bar.innerHTML, /Tải lại/);
  assert.doesNotMatch(doc.bar.innerHTML, /hu-update-later/);
});

test('lỗi mạng hoặc thiếu version.json thì im lặng', async () => {
  const doc = fakeDoc(), bad = async () => { throw Error('offline'); }, miss = async () => ({ ok: false });
  assert.equal(await (await make({ build: 'a1', fetchImpl: bad, doc, storage: store() })).check(), false);
  assert.equal(await (await make({ build: 'a1', fetchImpl: miss, doc, storage: store() })).check(), false);
  assert.equal(await (await make({ build: '', fetchImpl: reply('x'), doc, storage: store() })).check(), false);
});
