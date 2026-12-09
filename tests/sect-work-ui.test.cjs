'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const H = require('../engine/game.js');
const PLAYER = '10000000-0000-4000-8000-00000000000a';
const PROJECT = '20000000-0000-4000-8000-00000000000a';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fixture() {
  const state = H.create(1800000000000); state.created = true; state.realm = 3;
  state.sect.joined = true; state.sect.id = 'huyetsat'; state.bag = { 'HERB-001@4': 3 };
  const data = { project: { id: PROJECT, day: '2027-01-15', sectId: 'huyetsat', title: 'Dựng dược viên', completedAt: 0,
    slots: [{ id: 'herbs', label: 'Linh thảo', required: 2, supplied: 0, codes: ['HERB-001'], perUnit: 1 },
      { id: 'ore', label: 'Quặng', required: 2, supplied: 1, codes: ['MAT-002'], perUnit: 1 },
      { id: 'paper', label: 'Giấy', required: 2, supplied: 1, codes: ['MAT-003'], perUnit: 1 }] },
    participation: { supplied: 2, remaining: 1, canClaim: false, claimed: false },
    contributors: [{ name: '<b>Vân Lam</b>', units: 2 }],
    factions: [{ id: 'huyetsat', name: 'Huyết Sát Môn', alignment: 'Ma đạo', reputation: 5, standing: 'Quen mặt', relation: 'Đồng môn' }],
    rules: { dailyCap: 3, meritPerUnit: 5, completionMerit: 10 } };
  const actions = new Map(), calls = [], listeners = new Map();
  const UI = { s: () => state, g: () => new H.Game(state), action: (name, fn) => actions.set(name, fn),
    session: { ready: true, playerId: PLAYER, multiplayer: { 'sect-work': data }, socialErrors: {}, socialPending: {}, socialLoadedAt: {},
      loadSocial: async () => data, sectWorkAct: async (...args) => { calls.push(args); return { merit: 5, units: 1 }; } },
    kit: { esc, num: String, img: code => '<img alt="" data-image="' + esc(code) + '">',
      itemName: x => esc(x.name), row: (k, v) => '<p>' + k + ': ' + v + '</p>',
      btn: (label, act, attrs = '', disabled = false, style = '') => '<button data-act="' + act + '" class="' + style + '" ' + attrs + (disabled ? ' disabled' : '') + '>' + label + '</button>',
      card: (title, body) => '<article><h3>' + title + '</h3>' + body + '</article>', empty: String },
    windows: { has: () => false }, tabState: {}, KEEP: Symbol(), toast() {},
    modal: (title, body, confirm) => { UI.dialog = { title, body, confirm }; } };
  const env = { HU_UI: UI, HU_GAME: H, document: { hidden: false, querySelector: () => null, addEventListener: (name, fn) => listeners.set(name, fn) }, setInterval() {} }; env.window = env;
  if (fs.existsSync('client/ui/sect-work-panel.js')) vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/ui/sect-work-panel.js'), env);
  return { UI, state, data, actions, calls, listeners };
}

test('truyền âm tông môn mở hoặc khôi phục cửa sổ chat đang có', () => {
  const f = fixture();
  let opened = 0;
  f.UI.windows = { has: () => true, open: id => { assert.equal(id,'chat'); opened++; } };
  f.UI.go = () => { throw Error('toggle sẽ đóng cửa sổ chat đang mở'); };
  f.actions.get('sectWorkChat')();
  assert.equal(opened,1);
});

test('công trình hiển thị tiến độ thật, vật tư chính xác và hạn mức còn lại', () => {
  const f = fixture();
  assert.equal(typeof f.UI.sectWork?.render, 'function');
  const html = f.UI.sectWork.render('work');
  assert.match(html, /2\s*\/\s*6/);
  assert.match(html, /HERB-001@4/);
  assert.match(html, /max="1"/);
  assert.match(html, /Còn 1\/3|Còn <b>1<\/b>\/3/);
  assert.match(html, /&lt;b&gt;Vân Lam&lt;\/b&gt;/);
  assert.match(html, /MAT-002|Quặng Linh Thiết/);
  assert.match(html, /sectWorkChat/);
});

test('xác nhận góp giữ nguyên biến thể, số lượng và đạo thân đã chọn', async () => {
  const f = fixture();
  assert.equal(typeof f.UI.sectWork?.render, 'function');
  const form = { querySelector: key => key === '[data-work-code]' ? { value: 'HERB-001@4' } : { value: '1' } };
  await f.actions.get('sectWorkSupply')({ closest: () => form }, { project: PROJECT, slot: 'herbs' });
  assert.equal(f.calls.length, 0);
  assert.match(f.UI.dialog.body, /1/);
  assert.match(f.UI.dialog.body, /tiêu|Tiêu/);
  f.data.project = { ...f.data.project, id: 'a-new-project' };
  await f.UI.dialog.confirm();
  assert.equal(f.calls[0][0], 'supply');
  assert.deepEqual(JSON.parse(JSON.stringify(f.calls[0][1])), { projectId: PROJECT, code: 'HERB-001@4', quantity: 1, playerId: PLAYER });
});

test('thế lực vẫn hiện khi chưa nhập môn, không tạo công trình giả', () => {
  const f = fixture();
  assert.equal(typeof f.UI.sectWork?.render, 'function');
  f.state.sect.joined = false; f.state.sect.id = ''; f.data.project = null;
  const html = f.UI.sectWork.render('factions');
  assert.match(html, /Huyết Sát Môn/);
  assert.match(html, /Quen mặt/);
  assert.match(html, /Ma đạo/);
  assert.match(html, /Đồng môn/);
  assert.doesNotMatch(html, /sectWorkSupply/);
});

test('chỉ mở nhận thưởng khi máy chủ xác nhận đủ điều kiện', () => {
  const f = fixture();
  assert.equal(typeof f.UI.sectWork?.render, 'function');
  f.data.project.completedAt = 1800000000000;
  for (const slot of f.data.project.slots) slot.supplied = slot.required;
  f.data.participation.canClaim = true;
  assert.match(f.UI.sectWork.render('work'), /data-act="sectWorkClaim"/);
  f.data.participation.canClaim = false; f.data.participation.claimed = true;
  assert.match(f.UI.sectWork.render('work'), /Đã nhận/);
});

test('vật tư mỗi đơn vị lớn hơn một dùng đúng số lượng tiêu và hạn mức', async () => {
  const f = fixture();
  f.data.project.slots[0].perUnit = 2;
  const html = f.UI.sectWork.render('work');
  assert.match(html, /min="2" step="2" max="2"/);
  const form = { querySelector: key => key === '[data-work-code]' ? { value: 'HERB-001@4' } : { value: '2' } };
  await f.actions.get('sectWorkSupply')({ closest: () => form }, { project: PROJECT, slot: 'herbs' });
  await f.UI.dialog.confirm();
  assert.equal(f.calls[0][1].quantity,2);
});

test('mount dữ liệu công trình đã cache không tự tạo vòng render/tải lại', async () => {
  const f = fixture();
  let renders = 0;
  f.UI.windows = { has: () => true, render: () => { renders++; } }; f.UI.tabState.sect = 'work';
  f.UI.session.socialLoadedAt['sect-work'] = 1800000000000;
  await f.UI.sectWork.mount();
  assert.equal(renders,0);
});

test('đổi số lượng không thay nút Góp ngay trước thao tác xác nhận', async () => {
  const f = fixture();
  f.data.participation.remaining = 2;
  let renders = 0;
  f.UI.windows = { has: () => true, render: () => { renders++; } }; f.UI.tabState.sect = 'work';
  const note = {}, button = {};
  const form = { dataset: { workProject: PROJECT, workSlot: 'herbs' }, querySelector: selector =>
    selector === '[data-work-code]' ? { value: 'HERB-001@4' } : selector === '[data-work-quantity]' ? { value: '2' }
      : selector === '.work-consumption' ? note : button };
  f.listeners.get('change')({ target: { value: '2', matches: selector => selector.includes('[data-work-quantity]'), closest: () => form } });
  assert.equal(renders,0);
  assert.equal(button.disabled,false);
  assert.match(note.textContent,/Tiêu 2/);
  f.UI.windows.has = () => false;
  await f.actions.get('sectWorkSupply')({ closest: () => form },{ project: PROJECT, slot: 'herbs' });
  await f.UI.dialog.confirm();
  assert.equal(f.calls.length,1);
  assert.equal(f.calls[0][1].quantity,2);
});
