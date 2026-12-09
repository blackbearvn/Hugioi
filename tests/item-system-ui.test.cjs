'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const H = require('../engine/game.js');
const SYS = require('../data/item-system-2.js');
const A = require('../client/assets/assets.js');
const { clientSource } = require('./helpers/client-source.js');
const NOW = 1_800_000_000_000;
function fixture(files = []) {
  const game = new H.Game(H.create(NOW));
  Object.assign(game.s, { created: true, realm: 2, path: 'phap', branch: '', bag: {}, equipment: [], learned: {}, activeManuals: [], stone: 1e12 });
  const session = { game, subscribe() {}, serverNow: () => NOW };
  const nodes = new Map(), messages = [];
  const env = { HU_GAME: H, HU_ASSETS: A, HU_UI: {}, document: { getElementById: id => nodes.get(id) || null, querySelectorAll: () => [], addEventListener() {}, baseURI: 'http://local/' },
    HU_REMOTE_SESSION: { RemoteSession: class { constructor() { return session; } } }, HU_REMOTE_STORE: { createStore: () => ({ dispatch() {}, preference() {} }) } };
  env.window = env;
  for (const file of ['client/ui/core.js', ...files]) vm.runInNewContext(clientSource(file), env, { filename: file });
  const ui = env.HU_UI; ui.toast = message => messages.push(message); ui.refresh = () => {};
  return { game, ui, env, nodes, messages };
}
const visible = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('shared item icons retain all five quality hooks and transparent compact assets', () => {
  const { ui } = fixture();
  for (const code of ['BT-002', 'EQ-DL-001', 'PILL-DL-001', 'MAT-002']) {
    for (let q = 0; q < 5; q++) {
      const key = H.keyFor(code, q), html = ui.kit.img(key);
      assert.match(html, new RegExp(`data-q="${q}"`), key);
      assert.match(html, /src="media\/assets\/items\/icons\/[^"#]+\.webp"/, key);
      assert.doesNotMatch(html, /background-image|data:image/, 'keep the backdrop separate from the item asset');
    }
  }
});

test('opposing attributes have names, explanations and truthful third-affix tooltips', () => {
  const { ui } = fixture();
  for (const k of ['accuracy', 'critResist', 'comboResist', 'comboChance', 'comboDamage']) {
    assert.ok(ui.statNames[k]); assert.ok(ui.statDescriptions[k]);
  }
  const combo = visible(ui.kit.itemEffects(H.item('EQ-DL-004@1~2')));
  assert.match(combo, /Tỷ lệ liên kích.*4%/);
  assert.match(combo, /không bạo kích, hút máu/);
  assert.match(visible(ui.kit.itemEffects(H.item('EQ-DL-003@1~2'))), /không giảm ảnh thân/);
});

test('structured pill descriptions separate actual benefits, drawbacks and shared limits', () => {
  const { ui, game } = fixture();
  for (const def of SYS.PILLS) {
    const x = H.item(H.keyFor(def.code, 4));
    const expected = H.ITEM_SYSTEM2_RULES.describePill(x, game.s);
    const sections = ui.kit.itemEffectSections(x);
    assert.deepEqual(Array.from(sections.find(s => s.title === 'Công dụng').lines), expected.effects, x.key);
    if (expected.drawbacks.length) {
      assert.deepEqual(Array.from(sections.find(s => s.title === 'Đánh đổi').lines), expected.drawbacks, x.key);
    }
    const html = visible(ui.kit.itemEffects(x, { compact: true }));
    assert.match(html, /5 hành động.*30 giây/);
    assert.match(html, /2 liều mỗi trận.*2 liều mỗi 60 giây/);
    for (const line of [...expected.effects, ...expected.drawbacks]) assert.ok(html.includes(line), x.key);
    assert.doesNotMatch(html, /NaN|undefined|eff_pill|st_pill/);
  }
  const text = visible(ui.kit.itemEffects(H.item('PILL-DL-001@4')));
  assert.match(text, /18%/); assert.doesNotMatch(text, /12%/);
});

test('equipment descriptions scale nonzero stats and report affix activation truthfully', () => {
  const { ui, game } = fixture();
  const x = H.item('EQ-DL-001@4');
  const stats = ui.kit.itemEffectSections(x).find(s => s.title === 'Thuộc tính').rows;
  assert.equal(stats.find(r => r.label === 'Sinh lực').value, '+1.024');
  assert.equal(stats.find(r => r.label === 'Công kích').value, '+1.331,2');
  assert.ok(!stats.some(r => r.label === 'Linh lực'), 'omit zero bonuses');
  const status = item => ui.kit.itemEffectSections(item).find(s => s.title === 'Dòng phụ').status;
  assert.match(status(x), /Khi trang bị/);
  game.s.equipment = [x.key];
  assert.match(status(x), /Đang hoạt động/);
  game.s.realm = 6;
  assert.match(status(x), /cảnh giới/i);
  game.s.realm = 2; game.s.branch = 'kiem';
  assert.match(status(x), /sai nhánh/i);
  assert.match(status(H.item('EQ-DL-001@0')), /Trung phẩm/);
  game.s.path = 'the';
  assert.ok(ui.kit.itemEffectSections(x).find(s => s.title === 'Thuộc tính').rows.some(r => r.label === 'Khí huyết'));
});

test('set descriptions use equipped roles and preserve full bonus text in item details', () => {
  const { ui, game } = fixture();
  const x = H.item('EQ-DL-001@1'), def = SYS.SETS.find(s => s.id === x.system2.setId);
  const section = () => ui.kit.itemEffectSections(x).find(s => s.title === 'Bộ ' + def.name);
  assert.match(section().meta, /0\/4/);
  assert.ok(section().rows.every(r => r.value === 'Chưa kích hoạt'));
  game.s.equipment = [1, 2, 3, 4].map(n => `EQ-DL-${String(n).padStart(3, '0')}@1`);
  assert.match(section().meta, /4\/4/);
  assert.ok(section().rows.every(r => r.value === 'Đang hoạt động'));
  const sheet = ui.kit.itemSheet(x);
  for (const bonus of def.bonuses) assert.ok(sheet.includes(bonus.description));
});

test('shared description markup escapes item prose and keeps fallback descriptions once', () => {
  const { ui } = fixture();
  const x = { ...H.item('MAT-002'), description: '<img src=x onerror=alert(1)> & linh tài' };
  const html = ui.kit.itemSheet(x);
  assert.doesNotMatch(html, /<img src=x/);
  assert.equal(html.split('&lt;img src=x onerror=alert(1)&gt; &amp; linh tài').length - 1, 1);
});

test('new pill tooltip uses computed potency, fixed drawback and shared limits, never generic buff', () => {
  const { ui, game } = fixture();
  const low = ui.kit.pillEffectText(H.item('PILL-DL-001@0'), game.s);
  const high = ui.kit.pillEffectText(H.item('PILL-DL-001@4'), game.s);
  assert.match(low, /12%/); assert.match(high, /18%/); assert.match(high, /5%/);
  assert.match(high, /5.*hành động/); assert.match(high, /30.*giây/); assert.match(high, /2.*trận/);
  assert.doesNotMatch(high, /Công kích \+/);
  assert.doesNotMatch(high, /manual_cost|eff_pill|st_pill/);
});

test('Nho equipment says resonance and reports locked affix and actual two/four-piece state', () => {
  const { ui, game } = fixture();
  const x = H.item('EQ-DL-001@0');
  assert.match(ui.kit.useCondition(x), /Cộng hưởng: Nho tu/);
  assert.doesNotMatch(ui.kit.useCondition(x), /Cần.*Nho/);
  assert.match(ui.kit.itemEffectText(x), /Dòng phụ.*2%.*khóa.*Trung/i);
  assert.match(ui.kit.itemEffectText(x), /2 món.*chưa.*4 món.*chưa/i);
  game.s.equipment = [1,2,3,4].map(n => `EQ-DL-${String(n).padStart(3,'0')}@1`);
  assert.match(ui.kit.itemEffectText(H.item('EQ-DL-001@1')), /2 món.*đang.*4 món.*đang/i);
  game.s.branch = 'kiem';
  assert.match(ui.kit.itemEffectText(H.item('EQ-DL-001@1')), /sai nhánh/i);
  assert.doesNotMatch(ui.kit.itemEffectText(x), /set_dao|aff_dao|\bnho\b/);
});

test('all new items resolve to existing atlas images', () => {
  const index = require('../client/assets/item-index.js');
  for (const x of [...SYS.EQUIPMENT,...SYS.PILLS,...SYS.BRANCH_MANUALS,...SYS.NOI_MANUALS,...SYS.PROFESSION_BOOKS]) {
    assert.ok(index.items[x.code], x.code);
    assert.ok(fs.existsSync('media/assets/items/' + A.itemTile(x.code).sheet), x.code);
    assert.match(A.itemImg(H.item(x.code)).style, /background-image/);
  }
});

test('workshop shows exact engine quote, selected quality/alternative and preserves rejection text', async () => {
  const { ui, game, nodes, messages } = fixture(['client/ui/screens/craft.js']);
  // Quote boundary is stubbed here; engine quote/transactions have independent integration tests.
  const calls = [];
  game.workshopQuote = (action,payload) => { calls.push({action,...payload}); return { name: H.item(payload.code)?.name, quality: payload.quality || 1, ingredients: [{code:'MAT-009',count:7,have:2,missing:5}], stone:12345, chance:.6, seconds:45, outputCount:1, canCraft:false, reason:'Cần thêm năm linh tài', maxQuality:3 }; };
  game.tradeInfo = trade => ({trade,learned:true,bookCode:'BT-NGHE-KHI-1',rank:0,craftTierCap:2,bonus:0,level:1});
  game.s.bag['EQ-DL-001@1'] = 1;
  const html = ui.screens.craft.render('khi');
  assert.match(html,/data-act="workshopMake"/); assert.match(visible(html),/Cần thêm năm linh tài/);
  assert.match(visible(html),/7/); assert.match(visible(html),/60%/); assert.match(html,/12345|12\.345/);
  assert.match(html,/data-workshop-quality/); assert.match(html,/data-workshop-alternative/);
  const scope = { querySelector: selector => selector === '[data-workshop-quality]' ? {value:'3'} : {checked:true} };
  await ui.actions.workshopMake({closest:()=>scope},{operation:'forge',code:'EQ-DL-001'});
  assert.equal(calls.at(-1).quality,3); assert.equal(calls.at(-1).alternative,true);
  assert.equal(messages.at(-1),'Cần thêm năm linh tài');
});

test('branch manual displays ultimate limit, affinity lock and enlightenment control', () => {
  const { ui, game } = fixture(['client/ui/manual-skills.js']);
  const key='BT-DL-001@4'; game.s.learned[key]=1;
  assert.match(visible(ui.manualSkills.render(key,{cast:true})),/một lần mỗi trận/i);
  assert.match(ui.manualSkills.render(key),/data-operation="enlightenManual"|data-act="enlightenManual"/);
  game.s.path='the'; game.s.branch='the';
  const html=ui.manualSkills.render(key,{cast:true});
  assert.match(visible(html),/tương thích|đúng nhánh/i);
  assert.match(html,/data-act="castManual"[^>]*disabled/);
});


test('workshop submits intent only, prevents duplicate clicks and shows server rejection', async () => {
  const { ui, game, messages } = fixture(['client/ui/screens/craft.js']);
  game.workshopQuote = () => ({canCraft:true,name:'Mặc Trì Vấn Tâm Bút'});
  let reject, calls=[];
  ui.command=(action,payload)=>{calls.push({action,payload});return new Promise((_,no)=>{reject=no;});};
  const control={disabled:false,closest:()=>({querySelector:selector=>selector==='[data-workshop-quality]'?{value:'3'}:{checked:true}})};
  const first=ui.actions.workshopMake(control,{operation:'forge',code:'EQ-DL-001'});
  await ui.actions.workshopMake(control,{operation:'forge',code:'EQ-DL-001'});
  assert.equal(calls.length,1); assert.equal(control.disabled,true);
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0])),{action:'forge',payload:{code:'EQ-DL-001',quality:3,alternative:true}});
  reject(new Error('Linh tài đã thay đổi, hãy thử lại.')); await first;
  assert.equal(messages.at(-1),'Linh tài đã thay đổi, hãy thử lại.');
});

test('battle marks used ultimate and opposite-path gate while allowing same-path siblings', () => {
  const {ui,game}=fixture(['client/ui/battle-stage.js']);
  const key='BT-DL-001@4';game.s.learned[key]=1;game.s.activeManuals=[key];
  let rows=ui.stage.manualRows({['m:'+H.MANUALS.cooldownKey(key,4)]:999});
  assert.equal(rows[4].off,true); assert.match(rows[4].hint,/đã.*tuyệt kỹ|đã.*trận/i);
  game.s.path='the'; game.s.branch='the';rows=ui.stage.manualRows();
  assert.equal(rows[4].off,true);assert.match(rows[4].hint,/tương thích|đạo lộ/i);
  game.s.path='phap';game.s.branch='kiem';game.s.mp=game.maxMp();rows=ui.stage.manualRows();
  assert.equal(rows[4].off,false);
});


test('all 24 custom pills keep custom values, drawback labels, and no internal identifiers', () => {
  const {ui,game}=fixture();
  for(const def of SYS.PILLS) for(const sub of [0,4]) {
    const x=H.item(H.keyFor(def.code,sub));
    const text=ui.kit.pillEffectText(x,game.s), d=H.ITEM_SYSTEM2_RULES.describePill(x,game.s);
    for(const effect of d.effects) assert.ok(text.includes(effect),x.key);
    for(const drawback of d.drawbacks) assert.ok(text.includes(drawback),x.key);
    assert.doesNotMatch(text,/eff_pill|st_pill|manual_cost|primary_damage|NaN|undefined/);
  }
});

test('tooltip uses actual new pill NPC sale and inventory detail shares custom effect renderer', () => {
  const {ui,game,nodes}=fixture(['client/ui/item-tip.js','client/ui/screens/character.js']);
  const key='PILL-DL-001@4';game.s.bag[key]=1;
  const tip={innerHTML:'',style:{},offsetWidth:280,offsetHeight:240,setAttribute(){}};nodes.set('itemTip',tip);
  ui.itemTip.showItemTip({dataset:{select:key},setAttribute(){},getBoundingClientRect:()=>({right:100,left:50,top:100,width:50,height:50})});
  assert.match(tip.innerHTML,/187\.500/);assert.match(visible(tip.innerHTML),/18%/);
  assert.doesNotMatch(visible(tip.innerHTML),/Công kích \+/);
});

test('pinned manual tooltip stays inside the viewport after expanding skills and stops observing when closed', () => {
  const { ui, env, nodes } = fixture(['client/ui/item-tip.js']);
  let observer;
  env.innerWidth = 390; env.innerHeight = 844;
  env.ResizeObserver = class {
    constructor(callback) { this.callback = callback; observer = this; }
    observe(target) { this.target = target; }
    disconnect() { this.disconnected = true; }
  };
  const tip = { innerHTML: '', hidden: true, style: {}, offsetWidth: 374, offsetHeight: 396,
    classList: { add() {}, remove() {} }, setAttribute() {}, removeAttribute() {}, focus() {} };
  nodes.set('itemTip', tip);
  const cell = { setAttribute() {}, removeAttribute() {},
    getBoundingClientRect: () => ({ left: 16, right: 72, top: 710, width: 56, height: 56 }) };
  ui.itemTip.showContentTip(cell, { html: '<details>Chiêu thức</details>', label: 'Công pháp' });
  assert.equal(Number.parseFloat(tip.style.top), 440);
  assert.ok(observer, 'watch for the tooltip changing size');
  assert.equal(observer.target, tip);
  tip.offsetHeight = 600;
  observer.callback();
  assert.ok(Number.parseFloat(tip.style.top) >= 8);
  assert.ok(Number.parseFloat(tip.style.top) + tip.offsetHeight <= env.innerHeight - 8);
  ui.itemTip.hideItemTip();
  assert.equal(observer.disconnected, true);
  const closedTop = tip.style.top;
  tip.offsetHeight = 300; observer.callback();
  assert.equal(tip.style.top, closedTop, 'a queued resize cannot reposition a closed tooltip');
});

test('workshop real Game quote and command agree for alternate Thượng forge, and owned upgrade/reroll appear', async () => {
  const {ui,game,messages}=fixture(['client/ui/screens/craft.js']);
  game.s.learned['BT-NGHE-KHI-2']=1;
  game.add('MAT-010',12);
  game.add('EQ-DL-001@1');
  game.add('BT-DL-001@0',3);
  ui.view.workshop={'make-khi':{code:H.item('EQ-DL-001').key,quality:3,alternative:true}};
  const q=game.workshopQuote('forge',{code:'EQ-DL-001',quality:3,alternative:true});
  assert.equal(q.canCraft,true);
  const html=ui.screens.craft.render('khi');
  assert.ok(html.includes(ui.kit.moneyHTML(q.stone)));
  assert.match(html,/data-operation="upgradeEquipment"/);assert.match(html,/data-operation="rerollAffix"/);assert.match(html,/data-operation="mergeManual"/);assert.match(html,/data-operation="craftProfessionBook"/);
  assert.ok(visible(html).includes(H.item(q.ingredients[0].code).name));
  assert.match(html,/value="3" selected/); assert.match(html,/data-workshop-alternative checked/);
  const before=game.count(q.outputKey);
  ui.command=(type,payload)=>H.COMMANDS.execute(game,JSON.parse(JSON.stringify({type,payload})),NOW);
  await ui.actions.workshopMake({disabled:false,closest:()=>({querySelector:s=>s==='[data-workshop-quality]'?{value:'3'}:{checked:true}})},{operation:'forge',code:'EQ-DL-001'});
  assert.equal(game.count(q.outputKey),before+1,messages.join(' | '));assert.equal(game.ingredientCount('MAT-010'),0);
});


test('dungeon renders all exact-branch combat pills with dungeon item intent and excludes preparations', () => {
  const {ui,game}=fixture(['client/ui/battle-stage.js']);
  // The dungeon screen consumes this shared renderer with onlyRestore enabled.
  for(const def of SYS.PILLS)game.add(def.code);
  const rows=ui.stage.pillRows({onlyRestore:true});
  const expected=SYS.PILLS.filter(x=>x.system2.branchId==='nho'&&x.system2.group==='combat_tonic').map(x=>H.item(x.code).key);
  assert.deepEqual(Array.from(rows,r=>r.code).sort(),expected.sort());
  const html=ui.stage.pillList(rows,{act:'dungeonAct',attr:'move'});
  for(const key of expected)assert.ok(html.includes('data-code="'+key+'"'));
  assert.match(html,/data-act="dungeonAct"[^>]*data-move="item"/);
  game.s.branch='dan';
  const dan=ui.stage.pillRows({onlyRestore:true});
  assert.equal(dan.length,2);assert.ok(dan.every(r=>H.item(r.code).system2.group==='combat_tonic'));
  assert.doesNotMatch(ui.stage.pillList(dan),/Định Hỏa Đan/);
});
