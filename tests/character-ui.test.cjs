/* Giao diện Nhân vật: năm tab, cửa sổ nổi cho pháp bảo/công pháp/vật phẩm. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../engine/game.js');
const labels = require('../client/ui/labels.js');

const NOW = 1800000000000;
const profile = { name: 'Lý Vô Kỵ', gender: 'nam', age: 18, race: 'pham', roots: [72, 61, 45, 44, 33], rootType: 'Song', talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, destiny: 'exp' };

function setup() {
  const game = new H.Game(H.createCharacter(profile, NOW, () => 0), () => 0), actions = {}, modals = [];
  const str = x => String(x ?? '');
  const kit = { itemName: x => str(x?.name), abs: str, $: () => null, esc: str, num: str, money: str, moneyHTML: str, pct: str, duration: str, row: (a, b) => `<p>${a}: ${b}</p>`, btn: (a, b, c = '') => `<button data-act="${b}" ${c}>${a}</button>`, img: () => '<img>', codeAttr: code => `data-code="${code}"`, bar: () => '', card: (t, b) => `<section>${t}${b}</section>`, empty: str, tabs: () => '', itemSheet: (x, o = {}) => `<div class="item-sheet">${o.effect ? `<p>${o.effect}</p>` : ''}${(o.facts || []).map(([a, b]) => `<p>${a}: ${b}</p>`).join('')}${(o.notes || []).map(([a, b]) => `<p>${a}: ${b}</p>`).join('')}${o.detail || ''}${o.footer || ''}${o.actions || ''}</div>` };
  let screen;
  const ui = { kit, data: { ELEMENTS: [] }, lists: {}, statNames: {}, statDescriptions: {}, resourceLabels: path => path === 'the' ? { hp: 'Khí huyết', mp: 'Chiến ý' } : { hp: 'Sinh lực', mp: 'Linh lực' }, view: {}, tabState: {}, session: { pavilion: {}, serverNow: () => NOW }, s: () => game.s, g: () => game, register: x => { screen = x; }, action(n, f) { actions[n] = f; }, modalActions: new Set(), KEEP: Symbol('keep'), modal: (...a) => modals.push(a), refresh() {}, toast() {}, command: async () => {} };
  const env = { HU_GAME: H, HU_UI: ui, HU_LABELS: labels, HU_ASSETS: { heroPortrait: () => '/portrait', heroSrc: () => '/meditation', branchOf: s => s.branch || s.path, classArt: (kind, gender, branch) => '/' + kind + '/' + gender + '/' + branch }, document: { addEventListener() {}, querySelectorAll: () => [], elementFromPoint: () => null } };
  env.window = env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource(path.join(__dirname, '../client/ui/manual-skills.js')), env);
  vm.runInNewContext(require('./helpers/client-source.js').clientSource(path.join(__dirname, '../client/ui/screens/character.js')), env);
  return { game, ui, screen, actions, modals };
}

test('màn Nhân vật có năm tab, Hành trang đứng đầu và Đạo thể đã gộp vào tab tu luyện', () => {
  const { screen } = setup();
  assert.equal(screen.tabs.map(t => t.id).join(','), 'bag,skills,beasts,talents,roots');
});

test('tab Thiên phú và Công pháp có nội dung riêng, tab Đạo thể không còn lẫn vào', () => {
  const { screen } = setup();
  assert.match(screen.render('talents'), /Thiên phú khởi nguyên/);
  assert.match(screen.render('skills'), /Ngoại tu/);
  assert.doesNotMatch(screen.render('skills'), /Bồi dưỡng theo cảnh giới/);
  assert.doesNotMatch(screen.render('stats'), /talent-list/);
});

test('Hành trang giữ pháp bảo và nút thuộc tính, bỏ các ô công pháp cùng bảng thuộc tính trực tiếp', () => {
  const html = setup().screen.render('bag');
  assert.match(html, /data-act="gearOpen"/);
  assert.match(html, /data-act="attributesOpen"/);
  assert.doesNotMatch(html, /manual-gear-panel|manual-gear-slot|class="attr-panel"/);
  assert.match(html, /data-popup="1"/);
  assert.doesNotMatch(html, /inventory-detail/);
});

test('Công pháp có ba tab con nằm ngang, chỉ hiện lưới sách của tab được chọn', async () => {
  const { game, screen, actions, ui } = setup();
  const books = ['ngoai', 'noi', 'nghe'].map(sc => H.ITEMS.find(x => x.kind === 'BT' && H.MANUALS.school(x) === sc));
  game.s.learned = Object.fromEntries(books.map(x => [x.code, .65]));
  for (const [i, sc] of ['ngoai', 'noi', 'nghe'].entries()) {
    assert.equal(await actions.manualSchool({}, { school: sc }), ui.KEEP);
    const html = screen.render('skills');
    assert.match(html, /class="manual-school-tabs" role="tablist"/);
    assert.equal((html.match(/role="tab"/g) || []).length, 3);
    assert.equal((html.match(/role="tabpanel"/g) || []).length, 1);
    assert.match(html, new RegExp('data-school="' + sc + '"'));
    assert.match(html, new RegExp('data-select="' + books[i].code + '"'));
    assert.doesNotMatch(html, /manual-gear-panel|manual-card|manual-guide|manual-proficiency/);
  }
});

test('Công pháp dùng khung trang bị bên trái và thư khố sách bên phải như Hành trang', async () => {
  const { game, screen, actions } = setup();
  const books = ['ngoai', 'noi', 'nghe'].map(sc => H.ITEMS.find(x => x.kind === 'BT' && H.MANUALS.school(x) === sc));
  game.s.learned = Object.fromEntries(books.map(x => [x.code, .65]));
  game.s.activeManuals = books.slice(0, 2).map(x => x.code);
  await actions.manualSchool({}, { school: 'nghe' });
  const html = screen.render('skills');
  const equipment = html.match(/<section[^>]+class="gear-stage manual-equipment"[\s\S]*?<\/section>/)?.[0];
  const library = html.slice(html.indexOf('class="inventory-pouch manual-library card"'));
  assert.ok(equipment, 'có khung trang bị cùng họ UI Hành trang');
  assert.match(html, /class="inventory-scene-layout manual-layout"/);
  assert.ok(html.indexOf(equipment) < html.indexOf('class="inventory-pouch manual-library card"'));
  assert.match(equipment, /class="gear-hero"/);
  assert.equal((equipment.match(/data-manual-slot=/g) || []).length, H.MANUALS.slots(game.s.realm).ngoai + H.MANUALS.slots(game.s.realm).noi);
  for (const book of books.slice(0, 2)) assert.ok(equipment.includes(`data-select="${book.code}"`));
  assert.ok(!equipment.includes(`data-select="${books[2].code}"`), 'bí tịch nghề không chiếm ô');
  assert.ok(library.includes(`data-select="${books[2].code}"`));
  for (const book of books.slice(0, 2)) assert.ok(!library.includes(`data-select="${book.code}"`), 'thư khố chỉ có hệ đang chọn');
  const emptySlots = [...equipment.matchAll(/<button[^>]+class="manual-equipped-slot is-empty"[^>]*>/g)];
  assert.equal(emptySlots.length, 6);
  assert.ok(emptySlots.every(x => x[0].includes('data-act="manualSchool"') && x[0].includes('aria-label=')));
  const activeSlots = [...equipment.matchAll(/<button[^>]+class="manual-equipped-slot is-active"[^>]*>([\s\S]*?)<\/button>/g)];
  assert.equal(activeSlots.length, 2);
  assert.ok(activeSlots.every(x => x[0].includes('data-act="manualTip"') && x[1] === '<img>'), 'ô đã trang bị chỉ có icon và mở tooltip');
});

test('Thuộc tính mở cửa sổ đủ chỉ số và đọc lại giá trị hiện tại mỗi lần mở', async () => {
  const { game, actions, ui, modals } = setup();
  assert.ok(ui.modalActions.has('attributesOpen'));
  assert.equal(await actions.attributesOpen({}, {}), ui.KEEP);
  assert.equal(modals.at(-1)[0], 'Thuộc tính');
  const first = modals.at(-1)[1];
  assert.equal((first.match(/class="attr-cell"/g) || []).length, 17);
  for (const key of ['accuracy', 'critResist', 'comboResist', 'comboChance', 'comboDamage']) {
    assert.ok(first.includes('data-hu-label="stat:' + key + '"'), key);
  }
  assert.ok(first.includes('<b>' + game.stats().HP + '</b>'));
  assert.match(first, /Thọ nguyên/);
  game.s.age += 1;
  await actions.attributesOpen({}, {});
  assert.notEqual(modals.at(-1)[1], first);
});

test('Nhân vật bỏ profile và hai thanh ở đầu, giữ đạo thân cùng ô trang bị trong Hành trang', () => {
  const { screen } = setup();
  for (const tab of ['bag', 'skills', 'talents', 'roots']) {
    const html = screen.render(tab);
    assert.doesNotMatch(html, /class="char-header"|class="char-meters"/, tab);
    assert.doesNotMatch(html, /cultivation-player-context/, tab);
    if (tab === 'roots') assert.ok(!html.includes(profile.name), 'tab tu luyện bỏ tên người chơi');
  }
  assert.match(screen.render('bag'), /class="gear-hero"/);
  assert.match(screen.render('bag'), /data-act="gearOpen"/);
});

test('Hành trang chọn ảnh đạo thân đứng theo giới tính và nhánh tu, kể cả khi đang bế quan', () => {
  const { game, screen } = setup();
  for (const [gender, branch] of [['nam', 'kiem'], ['nu', 'dan']]) {
    game.s.gender = gender; game.s.path = 'phap'; game.s.branch = branch;
    for (const active of [null, { startedAt: NOW }]) {
      game.s.retreat.active = active;
      const html = screen.render('bag');
      assert.ok(html.includes(`src="/body/${gender}/${branch}"`));
      assert.doesNotMatch(html, /src="\/meditation"/);
    }
  }
});

test('biểu đồ và thẻ Thiên phú phản ánh điểm hiện tại, xử lý được điểm 0 và tối đa', () => {
  const { game, screen } = setup();
  const initial = screen.render('talents');
  assert.match(initial, new RegExp('mỗi trục tối đa ' + H.TALENT_MAX + ' điểm'));
  assert.equal((initial.match(/class="talent-chip"/g) || []).length, H.TALENT_INFO.length);
  for (const value of [0, H.TALENT_MAX]) {
    game.s.talent = Object.fromEntries(H.TALENT_INFO.map(t => [t.key, value]));
    const html = screen.render('talents');
    assert.notEqual(html, initial);
    assert.doesNotMatch(html, /NaN|Infinity|undefined/);
    for (const t of H.TALENT_INFO) assert.ok(html.includes(t.effect(value)));
    assert.equal((html.match(/class="is-filled"/g) || []).length, value * H.TALENT_INFO.length);
  }
});

test('icon sách giữ trạng thái đang vận, tên trợ năng và không có chữ bên trong', () => {
  const { game, screen } = setup();
  const book = H.ITEMS.find(x => x.kind === 'BT' && H.MANUALS.school(x) === 'ngoai');
  game.s.learned = { [book.code]: .5 }; game.s.activeManuals = [book.code];
  const html = screen.render('skills');
  const button = html.match(/<button[^>]+class="manual-book is-active"[^>]*>([\s\S]*?)<\/button>/);
  assert.ok(button);
  assert.equal(button[1], '<img>');
  assert.ok(button[0].includes('aria-label="' + book.name));
  assert.match(button[0], /Đang vận hành/);
  assert.match(button[0], /data-act="manualTip"/);
  assert.doesNotMatch(html, /data-act="activate"|data-act="castManual"/);
});

test('Công pháp chưa học chỉ hiện trạng thái trống của tab đang chọn', async () => {
  const { game, screen, actions } = setup();
  game.s.learned = {}; game.s.activeManuals = [];
  for (const school of ['ngoai', 'noi', 'nghe']) {
    await actions.manualSchool({}, { school });
    const html = screen.render('skills');
    assert.equal((html.match(/class="manual-empty"/g) || []).length, 1);
    assert.doesNotMatch(html, /class="manual-book/);
  }
});

test('bấm sách mở tooltip đầy đủ mô tả, thuần thục và thao tác đúng hệ', async () => {
  const { game, actions, ui, modals } = setup();
  const opened = [];
  ui.itemTip = { showContentTip: (cell, options) => opened.push({ cell, ...options }) };
  const books = ['ngoai', 'noi', 'nghe'].map(school => H.ITEMS.find(x => x.kind === 'BT' && H.MANUALS.school(x) === school));
  game.s.learned = Object.fromEntries(books.map(x => [x.code, .65]));
  game.s.activeManuals = [books[0].code];
  for (const book of books) {
    const cell = { dataset: { select: book.code } };
    assert.equal(await actions.manualTip(cell, cell.dataset), ui.KEEP);
    const tip = opened.at(-1);
    assert.equal(tip.cell, cell);
    assert.equal(tip.label, book.name);
    assert.ok(tip.html.includes(H.MANUALS.describe(book)), book.code);
    assert.match(tip.html, /role="progressbar"/);
    if (H.MANUALS.school(book) === 'nghe') assert.match(tip.html, /Đã học bí tịch nghề/);
    else assert.match(tip.html, /data-act="activate"/);
    if (book === books[0]) assert.match(tip.html, /Dừng vận hành|data-act="castManual"/);
  }
  assert.equal(modals.length, 0, 'tooltip không mở modal');
});

test('bấm vào pháp bảo mở cửa sổ danh sách, bấm vật phẩm mở cửa sổ chi tiết có nút trang bị', async () => {
  const { game, actions, modals, ui } = setup();
  const key = H.ITEMS.find(x => x.kind === 'EQ' && x.tier === 0).code;
  game.s.bag[key] = 1;
  assert.equal(await actions.gearOpen({}, {}), ui.KEEP);
  assert.equal(modals.at(-1)[0], 'Pháp bảo');
  assert.match(modals.at(-1)[1], new RegExp('data-select="' + key + '"'));
  await actions.itemPop({}, { select: key, from: 'gearOpen' });
  assert.match(modals.at(-1)[1], /data-act="equip"/);
  assert.match(modals.at(-1)[1], /Quay lại/);
});

test('cửa sổ công pháp báo trống khi chưa lĩnh ngộ, hiện công pháp khi đã học', async () => {
  const { game, actions, modals } = setup();
  game.s.learned = {}; game.s.activeManuals = []; /* bỏ công pháp khởi đầu để thử trạng thái trống */
  await actions.manualOpen({}, {});
  assert.match(modals.at(-1)[1], /Chưa lĩnh ngộ công pháp nào/);
  const manual = H.ITEMS.find(x => x.kind === 'BT' && x.tier === 0 && !['BT-900', 'BT-901'].includes(x.code));
  game.s.learned[manual.key || manual.code] = 0;
  await actions.manualOpen({}, {});
  assert.match(modals.at(-1)[1], /data-select=/);
});
