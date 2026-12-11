'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const H = require('../engine/game.js');
function fixture() {
  const g = new H.Game(H.create(1800000000000));
  const UI = { s: () => g.s, g: () => g, resourceLabels: () => ({hp:'Sinh lực',mp:'Linh lực'}),
    kit: { $: () => null, esc: s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'), num: String, img: code => '<img alt="" data-item="'+code+'">' } };
  const env = { HU_GAME:H, HU_UI:UI, HU_ASSETS:{}, innerWidth:1366 }; env.window=env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/ui/battle-stage.js'),env);
  return { g, stage:UI.stage };
}
test('dock mở chung bảng công pháp, giữ đúng chiêu, hồi chiêu và phím số', () => {
  const {stage}=fixture();
  const rows=[0,1,2].map((n)=>({code:n<2?'BT-006':'BT-007',skillIndex:n<2?n:0,manualName:n<2?'Kiếm pháp':'Hộ thể',name:'Chiêu '+n,art:'',hint:'Uy lực',cost:'12 linh lực',cd:n===1?2:0,max:3,off:false}));
  const html=stage.commandDock({manuals:rows,artifacts:[{code:'PB-01',name:'Pháp ấn',meta:'Hộ thuẫn',cd:0,art:''}],items:[],act:'dungeonAct',attr:'move'});
  assert.equal((html.match(/class="battle-dock-launch manual/g)||[]).length,1);
  assert.equal((html.match(/class="battle-technique-group"/g)||[]).length,2);
  assert.equal((html.match(/data-move="manual"/g)||[]).length,3);
  assert.match(html,/data-code="BT-006" data-skill-index="1" aria-keyshortcuts="2" disabled/);
  assert.match(html,/data-move="artifact" data-code="PB-01" aria-keyshortcuts="4"/);
  assert.match(html,/data-panel="manuals" data-battle-key="Q"[^>]*aria-controls="battle-panel-manuals"/);
  assert.match(html,/data-battle-panel="manuals"[^>]*hidden/);
  assert.match(html,/data-manual="BT-006"/);
  assert.match(html,/data-manual="BT-007"/);
  assert.match(html,/data-panel="items"[^>]*aria-expanded="false"/);
});
test('lệnh đánh thường giữ trạng thái thể lực, rút lui gửi đúng lệnh của từng chế độ', () => {
  const {stage}=fixture();
  const dungeon=stage.commandDock({act:'dungeonAct',attr:'move',attackDisabled:true});
  const attack=dungeon.match(/<button\b[^>]*data-battle-key="A"[^>]*>/)?.[0];
  const retreat=dungeon.match(/<button\b[^>]*data-battle-key="D"[^>]*>/)?.[0];
  assert.match(attack,/data-act="dungeonAct" data-move="attack"/);
  assert.match(attack,/ disabled>/);
  assert.match(retreat,/data-act="dungeonRetreat"/);
  assert.doesNotMatch(retreat,/data-move=/);
  const explore=stage.commandDock({}).match(/<button\b[^>]*data-battle-key="D"[^>]*>/)?.[0];
  assert.match(explore,/data-act="battleAct" data-action="flee"/);
});
test('gom công pháp không đổi thứ tự phím số của từng chiêu', () => {
  const {stage}=fixture();
  const rows=[{code:'BT-006',skillIndex:0},{code:'BT-007',skillIndex:0},{code:'BT-006',skillIndex:1}]
    .map(r=>({...r,manualName:r.code,name:'Chiêu',hint:'Uy lực',cost:'12 linh lực',cd:0,max:3,off:false}));
  const html=stage.manualDeck(rows);
  assert.match(html,/data-code="BT-006" data-skill-index="0" aria-keyshortcuts="1"/);
  assert.match(html,/data-code="BT-007" data-skill-index="0" aria-keyshortcuts="2"/);
  assert.match(html,/data-code="BT-006" data-skill-index="1" aria-keyshortcuts="3"/);
});

function pageFixture() {
  const listeners={}, actions={}, clicks=[];
  const buttons=Object.fromEntries(['Q','W','E','A','S','D'].map(key=>[key,{disabled:false,click(){clicks.push(key)}}]));
  const body={innerHTML:'',contains:()=>false,querySelectorAll:()=>[],querySelector:selector=>buttons[selector.match(/data-battle-key="([A-Z])"/)?.[1]]};
  const nodes={battlePageBody:body,battlePage:{hidden:true,contains:()=>true},game:{},bpTitle:{},bpSub:{},modalLayer:{hidden:true}};
  const state={created:true,exploration:{active:{start:1,battle:{}}}};
  const UI={s:()=>state,kit:{$:id=>nodes[id]},action:(name,fn)=>{actions[name]=fn},go(){},
    exploreBattle:{meta:()=>({}),html:()=>''},screens:{combat:{signature:()=>'',update(){}}}};
  const document={activeElement:null,body:{classList:{add(){},remove(){}}},addEventListener:(name,fn)=>{(listeners[name]||=[]).push(fn)}};
  const env={HU_UI:UI,document};env.window=env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/ui/battle-page.js'),env);
  UI.battlePage.sync(true);
  const press=(key,extra={})=>{
    const e={key,target:{closest:()=>null},preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){this.stopped=true},...extra};
    for(const listener of listeners.keydown){listener(e);if(e.stopped)break;}
    return e;
  };
  return {UI,nodes,buttons,clicks,press};
}
test('phím lệnh giao chiến kích hoạt cùng nút đang hiển thị', () => {
  const {press,clicks}=pageFixture();
  for(const key of ['q','w','e','a','s','d']) {
    const e=press(key);
    assert.equal(e.defaultPrevented,true);
    assert.equal(e.stopped,true);
  }
  assert.deepEqual(clicks,['Q','W','E','A','S','D']);
});
test('phím lệnh bỏ qua nhập liệu, cửa sổ phủ, phím giữ và lệnh bị khóa', () => {
  const {UI,nodes,buttons,press,clicks}=pageFixture();
  for(const extra of [{repeat:true},{isComposing:true},{ctrlKey:true},{altKey:true},{metaKey:true},{defaultPrevented:true},{target:{closest:()=>({})}}]) press('a',extra);
  buttons.A.disabled=true;press('a');buttons.A.disabled=false;
  nodes.modalLayer.hidden=false;press('a');nodes.modalLayer.hidden=true;
  press('z');
  UI.battlePage.leave(false);press('a');
  assert.deepEqual(clicks,[]);
});
test('gỡ hồ sơ và dải trạng thái khỏi sân khấu, quái vẫn chọn kỹ năng', () => {
  const {g,stage}=fixture(), enemy={profileId:'boss_1',name:'Hàn Băng Cự Lang',atk:120,def:60};
  const b={enemyHp:800,enemyMax:1000}; g.initEnemyAI(b,enemy);
  g.enemyTurnEnd(b,enemy,g.enemyMove(b,enemy),true);
  const move=g.enemyMove(b,enemy);
  assert.ok(move.name);
  assert.equal(stage.enemyTelegraph,undefined);
  assert.equal(stage.enemyProfileHtml,undefined);
});
test('HUD đặt tên kèm cảnh giới trên đầu nhân vật, giữ yêu khí và chỉ hiện số lượt ở tâm', () => {
  const {stage}=fixture();
  const cfg={hero:{name:'Lý Thanh Vân',realm:'Trúc Cơ · Sơ kỳ',hp:10,max:10,mp:5,maxMp:10,src:''},foe:{name:'Hàn Băng Cự Lang',realm:'Nhị giai',tag:'Thủ lĩnh',hp:8,max:10,mp:68,maxMp:100,profile:true,src:''},center:{round:4,clock:'<span class="battle-clock">09:00</span>',kind:'<span class="battle-kind">Thăm dò</span>'},telegraph:'<p class="battle-telegraph">Hổ Trảo</p>'};
  const html=stage.arenaHtml(cfg);
  assert.match(html,/battle-nameplate[^>]*>.*Lý Thanh Vân.*- Trúc Cơ · Sơ kỳ/s);
  assert.match(html,/battle-nameplate[^>]*>.*Hàn Băng Cự Lang.*- Nhị giai/s);
  assert.match(html,/data-bar="enemyMp"/);
  assert.doesNotMatch(html,/battle-card-name|battle-clock|battle-kind|battle-telegraph|battle-profile-toggle|data-panel="profile"/);
});
test('HUD tự động không còn nút cài đặt, trang trận không còn nút ‹', () => {
  const {stage}=fixture();
  const html=stage.autoKit.html({on:false,skills:true,items:true},{act:'battleAuto',compact:true});
  assert.match(html,/data-auto="on"/);
  assert.doesNotMatch(html,/⚙|battle-auto-options|data-auto="skills"|data-auto="items"/);
  assert.equal(JSON.stringify(stage.autoKit.load()),JSON.stringify({on:false}));
  assert.equal(stage.autoKit.save,undefined);
  const source=fs.readFileSync(require.resolve('../index.html'),'utf8');
  const battle=source.match(/<section id="battlePage"[\s\S]*?<\/section>/)?.[0]||'';
  assert.doesNotMatch(battle,/bp-back|battlePageLeave|‹/);
});
function animationFixture({heroHp=100,enemyHp=75,reduced=false,imageLoading=false}={}) {
  const timers=[];let now=0;const hits=[];
  const classes={add(){},remove(){},toggle(){},contains(){return false}};
  const vital=(key,value,max)=>{
    const label={innerHTML:`${value}<i> / ${max}</i>`};
    const meter={attrs:{'aria-valuemax':String(max),'aria-valuenow':String(value)},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}};
    const bar={dataset:{bar:key},style:{width:`${(value/max*100).toFixed(1)}%`,transition:''},closest(sel){return sel === '[role="meter"]' ? meter : vitalNode}};
    const vitalNode={querySelector:()=>label};return {bar,meter,label};
  };
  const hero=vital('hp',heroHp,100),foe=vital('enemy',enemyHp,100),bars=[hero.bar,foe.bar];
  const arena={dataset:{},classList:classes,offsetWidth:1,closest:()=>arena,querySelectorAll:()=>bars,querySelector:()=>({classList:classes,set textContent(v){this.text=v}})};
  const figure=()=>({classList:classes,offsetWidth:1});
  const heroFigure=figure(),foeFigure=figure();
  const img=fig=>({complete:!imageLoading,naturalWidth:imageLoading?0:1,closest:()=>fig,getAttribute:()=>'/hero.webp'});
  const nodes={battleArena:arena,battleSelf:img(heroFigure),battleFoeSprite:img(foeFigure)};
  const UI={s:()=>({}),isReduced:()=>reduced,resourceLabels:()=>({hp:'Sinh lực',mp:'Linh lực'}),kit:{$:id=>nodes[id],esc:String,num:String},
    vfx:{floatNumber(n,target,kind){hits.push({n,target,kind,heroNow:hero.meter.attrs['aria-valuenow'],enemyWidth:foe.bar.style.width,enemyNow:foe.meter.attrs['aria-valuenow'],enemyLabel:foe.label.innerHTML})}}};
  const env={HU_UI:UI,HU_ASSETS:{},document:{getElementById:id=>nodes[id]},innerWidth:1366,setTimeout(fn,ms){const timer={fn,at:now+ms};timers.push(timer);return timer},clearTimeout(timer){const i=timers.indexOf(timer);if(i>=0)timers.splice(i,1)}};env.window=env;
  vm.runInNewContext(require('./helpers/client-source.js').clientSource('client/ui/battle-stage.js'),env);
  const advanceTo=time=>{
    while(timers.some(t=>t.at<=time)){
      timers.sort((a,b)=>a.at-b.at);const timer=timers.shift();now=timer.at;timer.fn();
    }
    now=time;
  };
  return {stage:UI.stage.create({heroFrames:()=>[],foeFrames:()=>[]}),hero,foe,hits,advanceTo};
}
const beforeFull={hp:1,hpValue:100,hpMax:100,enemy:1,enemyValue:100,enemyMax:100};
test('máu địch và máu nhân vật chỉ đổi đúng nhịp con số sát thương tương ứng', () => {
  const {stage,hero,foe,hits,advanceTo}=animationFixture({heroHp:80});
  stage.play({action:'attack',dealt:25,taken:20,counter:true,before:beforeFull});
  assert.equal(foe.bar.style.width,'100.0%');
  assert.equal(foe.label.innerHTML,'100<i> / 100</i>');
  advanceTo(220*1.7-1);
  assert.equal(hits.length,0);
  assert.equal(foe.meter.attrs['aria-valuenow'],'100');
  advanceTo(220*1.7);
  assert.equal(hits.length,1);
  assert.equal(hits[0].n,25);
  assert.equal(hits[0].enemyWidth,'75.0%');
  assert.equal(hits[0].enemyNow,'75');
  assert.equal(hits[0].enemyLabel,'75<i> / 100</i>');
  assert.equal(hero.meter.attrs['aria-valuenow'],'100');
  advanceTo(860*1.7);
  assert.equal(hits.length,2);
  assert.equal(hits[1].target,'battleSelf');
  assert.equal(hits[1].heroNow,'80');
  assert.equal(hero.label.innerHTML,'80<i> / 100</i>');
});
test('hồi phục hiển thị máu sau hồi, rồi mới trừ máu lúc quái phản kích', () => {
  const {stage,hero,hits,advanceTo}=animationFixture({heroHp:70,enemyHp:100});
  stage.play({action:'item',kind:'PILL',healed:30,taken:20,counter:true,before:{...beforeFull,hp:.6,hpValue:60}});
  assert.equal(hero.meter.attrs['aria-valuenow'],'60');
  advanceTo(120*1.7);
  assert.equal(hits[0].kind,'heal');
  assert.equal(hits[0].heroNow,'90');
  advanceTo(860*1.7);
  assert.equal(hits[1].kind,'damage');
  assert.equal(hits[1].heroNow,'70');
});
test('chờ giải mã ảnh nhân vật vẫn giữ máu trước đòn đánh', () => {
  const {stage,foe,hits,advanceTo}=animationFixture({imageLoading:true});
  stage.capture(beforeFull);
  stage.queue({action:'attack',dealt:25});
  stage.mount();
  assert.equal(foe.meter.attrs['aria-valuenow'],'100');
  assert.equal(foe.label.innerHTML,'100<i> / 100</i>');
  advanceTo(220*1.7*2);
  assert.equal(hits[0].enemyNow,'75');
});
test('giảm chuyển động vẫn cập nhật máu và con số sát thương cùng lúc', () => {
  const {stage,hits}=animationFixture({reduced:true});
  stage.play({action:'attack',dealt:25,before:beforeFull});
  assert.equal(hits.length,1);
  assert.equal(hits[0].enemyNow,'75');
});
