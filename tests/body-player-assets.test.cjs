'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
const BASE = 'media/assets/characters/player/';

function fixture(override = false, withDocument = false) {
  let clock = 0, reduced = false;
  const state = { created: true, hp: 100, gender: 'nam', path: 'the', realm: 0, settings: {} };
  const nodes = Object.fromEntries(['heroSprite', 'avatar', 'tribHero', 'tribStage', 'game'].map(id => [id, {
    src: '', dataset: { action: 'dung_yen', stage: 'idle' }, offsetParent: {}, classList: { toggle() {} },
    getAttribute(name) { return this[name]; }
  }]));
  const env = { Image: class Image {}, Date: class extends Date { static now() { return clock; } },
    HU_GAME: { F: {} },
    HU_UI: { s: () => state, isReduced: () => reduced, kit: { $: id => nodes[id] }, logPanel: {} } };
  env.window = env;
  if (withDocument) env.document = { hidden: false, documentElement: { classList: { toggle() {} } }, getElementById: id => nodes[id] };
  vm.createContext(env);
  for (const file of ['client/assets/asset-index.js', 'client/assets/item-index.js', 'client/assets/assets.js',
    ...(override ? ['client/ui/chrome.js', 'client/ui/player-pack.js'] : [])])
    vm.runInContext(require('./helpers/client-source.js').clientSource(file), env);
  return { A: env.HU_ASSETS, UI: env.HU_UI, state, nodes,
    time: value => { clock = value; }, reduced: value => { reduced = value; } };
}

for (const override of [false, true]) {
  const label = override ? 'sau player-pack' : 'resolver gốc';
  test('Thể tu dùng đúng ảnh thiền/đứng theo giới tính · ' + label, () => {
    const { A } = fixture(override);
    for (const gender of ['nam', 'nu']) {
      const base = BASE + 'the_tu/' + gender + '/';
      const count = gender === 'nu' ? 6 : 9;
      for (const frame of [0, 1, 5, 99, -1]) {
        const index = override ? 0 : ((frame % count) + count) % count;
        const src = A.heroSrc(gender, 0, 'dung_yen', frame, 'the');
        assert.equal(src, base + 'thien_dinh/' + (index + 1) + '.webp');
        assert.ok(fs.existsSync(path.join(ROOT, src)));
      }
      for (const action of ['di_chuyen', 'tan_cong', 'dung_chien', 'tu_vong'])
        assert.equal(A.heroSrc(gender, 0, action, 3, 'the'), base + 'dung_chien/1.webp');
      assert.equal(A.heroPortrait(gender, 0, 'the'), base + 'chan_dung.webp');
      assert.ok(fs.existsSync(path.join(ROOT, A.heroPortrait(gender, 0, 'the'))));
    }
  });

  test('preload Thể tu không dùng lại bộ Pháp tu cùng giới · ' + label, () => {
    const { A } = fixture(override);
    const phap = A.preloadHero('nu', 0, 'dung_yen', 'phap');
    const body = A.preloadHero('nu', 0, 'dung_yen', 'the');
    assert.equal(phap.length, 6);
    assert.equal(body.length, 6);
    assert.equal(body[0].src, BASE + 'the_tu/nu/thien_dinh/1.webp');
    assert.equal(A.preloadHero('nu', 0, 'dung_yen', 'the'), body);
    assert.equal(A.preloadHero('nu', 0, 'dung_chien', 'the')[0].src, BASE + 'the_tu/nu/dung_chien/1.webp');
    assert.equal(A.heroFrames('dung_chien', 'the'), 1);
    assert.equal(A.heroFrames('dung_chien', 'phap'), 4);
    assert.equal(A.heroFrames('tan_cong', 'phap'), 6);
    assert.equal(A.heroFrames('dung_yen', 'the', 'nam'), 9);
    assert.equal(A.heroFrames('dung_yen', 'the', 'nu'), 6);
    assert.equal(A.heroFrameMs('nam', 'dung_yen', 'the'), 350);
    assert.equal(A.heroFrameMs('nu', 'dung_yen', 'the'), 180);
  });

  test('đạo lộ của đối phương độc lập với nhân vật hiện tại · ' + label, () => {
    const { A, state } = fixture(override);
    for (const ownPath of ['the', 'phap']) {
      state.path = ownPath;
      assert.equal(A.heroPortrait('nam', 0, 'phap'), BASE + 'nam/chan_dung.webp');
      assert.equal(A.heroPortrait('nam', 0, 'the'), BASE + 'the_tu/nam/chan_dung.webp');
      assert.ok(A.heroSrc('nu', 0, 'dung_chien', 0, 'phap').startsWith(BASE + 'nu/dung_chien/'));
      assert.equal(A.heroSrc('nu', 0, 'dung_chien', 0, 'the'), BASE + 'the_tu/nu/dung_chien/1.webp');
    }
  });
}

test('Thể tu ngồi thiền phát đủ chuyển động gốc và dừng ở frame đầu khi giảm chuyển động', () => {
  const f = fixture(true);
  for (const [gender, ms, count] of [['nam', 350, 9], ['nu', 180, 6]]) {
    f.state.gender = gender;
    for (let frame = 0; frame <= count; frame++) {
      f.time(frame * ms);
      assert.equal(f.A.heroSrc(gender, 0, 'dung_yen', 0, 'the'), BASE + 'the_tu/' + gender + '/thien_dinh/' + (frame % count + 1) + '.webp');
    }
    f.time(ms * 3); f.reduced(true);
    assert.equal(f.A.heroSrc(gender, 0, 'dung_yen', 0, 'the'), BASE + 'the_tu/' + gender + '/thien_dinh/1.webp');
    f.reduced(false);
  }
});

test('màn tu luyện dùng ảnh nhánh tu, chỉ ngồi thiền khi bế quan và trở về ảnh nhánh sau xuất quan', () => {
  const { UI, state, nodes } = fixture(true, true);
  for (const gender of ['nam', 'nu']) {
    for (const [daoLo, branch, art] of [['the', 'kim_than', 'kim_than'], ['the', 'huyen_anh', 'huyen_da'],
      ['phap', 'kiem', 'kiem_tu'], ['phap', '', 'nho_tu']]) {
      state.gender = gender; state.path = daoLo; state.branch = branch;
      const base = BASE + (daoLo === 'the' ? 'the_tu/' : '') + gender + '/';
      const body = 'media/assets/characters/classes/body/' + gender + '/' + art + '.webp';
      for (const [retreat, expected] of [[null, body], [{ active: { end: 10000 } }, base + 'thien_dinh/1.webp'],
        [{ active: null, report: { duration: 10 } }, body]]) {
        state.retreat = retreat;
        // Cả hai vòng render phải giữ cùng ảnh khi trạng thái thay đổi.
        UI.chrome.stageFrame(0, true);
        assert.equal(nodes.heroSprite.src, expected);
        UI.playerPack.render();
        assert.equal(nodes.heroSprite.src, expected);
        assert.equal(nodes.avatar.src, base + 'chan_dung.webp');
        assert.equal(nodes.tribHero.src, base + 'thien_dinh/1.webp');
      }
    }
  }
});

test('tranh nhánh tu có đủ logo và body cho cả hai giới và khớp id nhánh', () => {
  const { A } = fixture(false);
  const branches = ['kiem', 'dan', 'cam_tu', 'nho_tu', 'cuong_bao_chien_the', 'ba_the', 'huyen_anh', 'kim_than'];
  for (const gender of ['nam', 'nu'])
    for (const kind of ['logo', 'body'])
      for (const branch of branches) {
        const src = A.classArt(kind, gender, branch);
        assert.ok(src && fs.existsSync(path.join(ROOT, src)), kind + '/' + gender + '/' + branch);
      }
  assert.equal(A.classArt('body', 'nam', ''), '');
  assert.equal(A.classArt('body', 'nam', 'khong_co'), '');
  assert.equal(A.classArt('khac', 'nam', 'kiem'), '');
  assert.equal(A.branchOf({ path: 'the', bodyCombat: { branch: 'ba_the' } }), 'ba_the');
  assert.equal(A.branchOf({ path: 'phap', branch: 'kiem' }), 'kiem');
  assert.equal(A.branchOf({ path: 'phap', branch: '' }), 'nho_tu');
  assert.equal(A.branchOf({ path: 'the', bodyCombat: {} }), '');
});

test('hai vòng vẽ không ghi lại nhãn hoặc tư thế khi nhân vật đứng yên', () => {
  const { UI, nodes } = fixture(true, true);
  const hero = nodes.heroSprite;
  let alt = hero.alt, action = hero.dataset.action, altWrites = 0, actionWrites = 0;
  Object.defineProperty(hero, 'alt', { get: () => alt, set: v => { alt = v; altWrites++; } });
  Object.defineProperty(hero.dataset, 'action', { get: () => action, set: v => { action = v; actionWrites++; } });
  UI.chrome.stageFrame(0, true); UI.playerPack.render();
  altWrites = actionWrites = 0;
  for (let i = 0; i < 100; i++) {
    UI.chrome.stageFrame(i, true);
    UI.playerPack.render();
  }
  assert.equal(altWrites, 0, 'nhãn trợ năng không đổi không được phát mutation');
  assert.equal(actionWrites, 0, 'tư thế không đổi không được phát mutation');
});

test('nhãn nhân vật vẫn theo bế quan, lịch luyện, giao chiến, tử vong và trọng sinh', () => {
  const f = fixture(true, true), { UI, state, nodes } = f;
  state.path = 'phap'; state.branch = 'kiem';
  const draw = () => { UI.chrome.stageFrame(0, false); UI.playerPack.render(); return nodes.heroSprite.alt; };
  assert.equal(draw(), 'Đạo thân đang tu luyện');
  state.retreat = { active: { end: 10000 } };
  assert.equal(draw(), 'Đạo thân đang bế quan');
  state.retreat = null;
  nodes.game.dataset.stage = 'explore';
  UI.session = { serverNow: () => 0 };
  state.exploration = { active: { start: 0 } };
  draw();
  assert.ok(['Đạo thân đang di chuyển', 'Đạo thân đang nhập định'].includes(nodes.heroSprite.alt));
  state.exploration.active.battle = { state: 'active' };
  assert.equal(draw(), 'Đạo thân đang giao chiến');
  delete state.exploration.active.battle;
  state.hp = 0;
  assert.equal(draw(), 'Đạo thân gục ngã');
  state.hp = 100; UI.playerPack.clearDeath();
  state.exploration = null; nodes.game.dataset.stage = 'idle';
  assert.equal(draw(), 'Đạo thân đang tu luyện');
});
