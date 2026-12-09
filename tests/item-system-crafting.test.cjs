'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const NOW = 1800000000000;
function game(realm = 2, rng = () => 0) {
  const s = H.createCharacter({ name: 'Lý Vô Kỵ', gender: 'nam', age: 18, race: 'pham', roots: [72,61,45,44,33], rootType: 'Song', talent: { tuongMao: 0, phucDuyen: 0, canCot: 0, ngoTinh: 8, vanKhi: 0 } }, NOW, () => 0);
  Object.assign(s, { realm, stone: 1e15, bag: {}, learned: {}, activeManuals: [], borrowedBook: '' });
  return new H.Game(s, rng);
}
const run = (g, type, payload) => H.COMMANDS.execute(g, { type, payload }, NOW);
function fund(g, quote) { for (const i of quote.ingredients) g.add(i.code, i.count); }
function profession(g, trade, level) { const code = `BT-NGHE-${trade.toUpperCase()}-${level}`; g.s.learned[code] = 1; return code; }

test('quotes use alternate equipment recipe and direct quality 1–3; protocol refuses 4/5', () => {
  const g = game(); profession(g, 'khi', 2);
  const q = g.workshopQuote('forge', { code: 'EQ-DL-001', quality: 3, alternative: true });
  assert.equal(q.outputKey, 'EQ-DL-001@2'); assert.equal(q.outputCount, 1);
  assert.deepEqual(q.ingredients.map(i => [i.code,i.count]), [['MAT-010',12]]);
  assert.equal(q.stone, 540000); assert.equal(q.maxQuality, 3);
  fund(g,q); assert.equal(g.workshopQuote('forge', { code:'EQ-DL-001', quality:3, alternative:true }).canCraft,true);
  run(g,'forge',{ code:'EQ-DL-001',quality:3,alternative:true });
  assert.equal(g.count('EQ-DL-001@2'),1); assert.equal(g.ingredientCount('MAT-010'),0);
  for (const quality of [4,5]) assert.throws(() => run(g,'forge',{code:'EQ-DL-001',quality}), /không hợp lệ/);
});

test('invalid forge and missing ingredients preserve currency and RNG', () => {
  let rng=0; const g=game(2,()=>{rng++;return 0;}); profession(g,'khi',2);
  const before=structuredClone(g.s);
  assert.throws(()=>run(g,'forge',{code:'EQ-DL-001',quality:3}), /Thiếu/);
  assert.deepEqual(g.s,before); assert.equal(rng,0);
  assert.throws(()=>g.forge({code:'EQ-DL-001',quality:4},NOW));
  assert.deepEqual(g.s,before); assert.equal(rng,0);
});

test('alternate alchemy quote and queued job use selected herbs and snapshot profession', () => {
  const g=game(); profession(g,'dan',2);
  const q=g.workshopQuote('craft',{code:'PILL-DL-001',alternative:true});
  assert.deepEqual(q.ingredients.map(i=>[i.code,i.count]),[['HERB-103',3],['HERB-024',2]]);
  assert.equal(q.outputCount,3); assert.equal(q.stone,50000); fund(g,q);
  run(g,'craft',{code:'PILL-DL-001',alternative:true});
  assert.equal(g.s.craftQueue.length,1); assert.equal(g.s.craftQueue[0].alternative,true);
  assert.equal(g.s.craftQueue[0].profession.bookCode,'BT-NGHE-DAN-2');
  assert.equal(g.ingredientCount('HERB-103'),0);
});

test('manual merge consumes exactly three identical-quality copies and one catalyst',()=>{
  const g=game(); g.add('BT-DL-001',4); g.add('BT-DL-001@1',2); g.add('MAT-035');
  const stone=g.s.stone; run(g,'mergeManual',{code:'BT-DL-001'});
  assert.equal(g.count('BT-DL-001'),1); assert.equal(g.count('BT-DL-001@1'),3);
  assert.equal(g.ingredientCount('MAT-035'),0); assert.equal(stone-g.s.stone,250000);
  const before=structuredClone(g.s); assert.throws(()=>run(g,'mergeManual',{code:'BT-DL-001'})); assert.deepEqual(g.s,before);
});

test('upgrade consumes resources on failure but preserves equipment and alternate affix',()=>{
  const g=game(2,()=>.99); profession(g,'khi',2); g.add('EQ-DL-001@2~1');
  const q=g.workshopQuote('upgradeEquipment',{code:'EQ-DL-001@2~1'});
  assert.equal(q.chance,.6); assert.equal(q.outputKey,'EQ-DL-001@3~1'); fund(g,q);
  const stone=g.s.stone; run(g,'upgradeEquipment',{code:'EQ-DL-001@2~1'});
  assert.equal(g.count('EQ-DL-001@2~1'),1); assert.equal(g.count('EQ-DL-001@3~1'),0);
  assert.equal(stone-g.s.stone,q.stone); assert.equal(g.ingredientCount('MAT-013'),0);
});

test('upgrade and deterministic reroll operate on one unequipped copy',()=>{
  const g=game(); profession(g,'khi',2); g.add('EQ-DL-001@1',2); g.s.equipment=['EQ-DL-001@1'];
  let q=g.workshopQuote('rerollAffix',{code:'EQ-DL-001@1'}); fund(g,q);
  run(g,'rerollAffix',{code:'EQ-DL-001@1'});
  assert.equal(g.count('EQ-DL-001@1'),1); assert.equal(g.count('EQ-DL-001@1~1'),1); assert.deepEqual(g.s.equipment,['EQ-DL-001@1']);
  const before=structuredClone(g.s); assert.throws(()=>run(g,'upgradeEquipment',{code:'EQ-DL-001@1'}), /tháo|trang bị|sử dụng/i); assert.deepEqual(g.s,before);
  q=g.workshopQuote('upgradeEquipment',{code:'EQ-DL-001@1~1'}); fund(g,q); run(g,'upgradeEquipment',{code:'EQ-DL-001@1~1'});
  assert.equal(g.count('EQ-DL-001@2~1'),1); assert.equal(g.count('EQ-DL-001@1~1'),0);
});

test('best learned profession book determines cap and bonus without stacking',()=>{
  const g=game(13); for(let n=1;n<=5;n++) profession(g,'dan',n);
  const p=g.tradeInfo('dan'); assert.equal(p.bookCode,'BT-NGHE-DAN-5'); assert.equal(p.rank,44); assert.equal(p.craftTierCap,13); assert.equal(p.bonus,.17); assert.equal(p.level,5);
  g.s.alchemySkill=0; g.s.craftBoost=0;
  assert.ok(Math.abs(g.craftChance(2)-.83)<1e-10);
});

test('profession books bootstrap at own realm and require previous learned level',()=>{
  const g=game(0);
  let q=g.workshopQuote('craftProfessionBook',{code:'BT-NGHE-KHI-1'}); fund(g,q); run(g,'craftProfessionBook',{code:'BT-NGHE-KHI-1'});
  assert.equal(g.count('BT-NGHE-KHI-1'),1); run(g,'learn',{code:'BT-NGHE-KHI-1'}); g.s.realm=2;
  q=g.workshopQuote('craftProfessionBook',{code:'BT-NGHE-KHI-2'}); fund(g,q); assert.equal(q.reason.includes('cảnh giới'),false);
  run(g,'craftProfessionBook',{code:'BT-NGHE-KHI-2'}); assert.equal(g.count('BT-NGHE-KHI-2'),1);
  const before=structuredClone(g.s); assert.throws(()=>run(g,'craftProfessionBook',{code:'BT-NGHE-KHI-3'})); assert.deepEqual(g.s,before);
});

test('crafting never exceeds own realm even with borrowed book',()=>{
 const g=game(1); g.s.borrowedBook='dan_ha'; const before=structuredClone(g.s);
 assert.throws(()=>run(g,'craft',{code:'PILL-DL-001'})); assert.deepEqual(g.s,before);
});

test('new workshop commands obey exploration and dungeon activity locks',()=>{
 const g=game(); for(const type of ['mergeManual','upgradeEquipment','rerollAffix','craftProfessionBook','enlightenManual']) {
  for(const state of [{exploration:{active:true}},{dungeon:{active:true}}]) {
   const s={...g.s,...state}; assert.ok(H.COMMANDS.activityConflict(s,type),type);
  }
 }
});

test('enlightenment validates active matching mastered fifth tier and spends only once',()=>{
 const g=game(); const key='BT-DL-001@4'; g.s.learned[key]=1; g.s.activeManuals=[key]; g.add('MAT-009',2);
 const q=g.workshopQuote('enlightenManual',{code:key}); assert.equal(q.canCraft,true); assert.deepEqual(q.ingredients.map(i=>[i.code,i.count]),[['MAT-009',1]]);
 run(g,'enlightenManual',{code:key}); assert.equal(g.s.itemSystem.enlightened['BT-DL-001'],true); assert.equal(g.ingredientCount('MAT-009'),1);
 const before=structuredClone(g.s); assert.throws(()=>run(g,'enlightenManual',{code:key})); assert.deepEqual(g.s,before);
});

test('new talisman workshop scales yield, material quality and ink discount together',()=>{
 const g=game(13); profession(g,'phu',5);
 const q=g.workshopQuote('forge',{code:'TAL-001',quality:3});
 assert.equal(q.outputCount,4); assert.equal(q.chance,.95); assert.equal(q.outputKey,'TAL-001@2');
 assert.deepEqual(q.ingredients.map(i=>[i.code,i.count]),[['HERB-001',32],['MAT-042',16],['INK-TG',13]]);
 assert.equal(q.stone,40); fund(g,q); const before=g.s.stone; run(g,'forge',{code:'TAL-001',quality:3});
 assert.equal(g.count('TAL-001@2'),4); assert.equal(before-g.s.stone,40);
});

test('legacy borrowed talisman recipe keeps the original fixed output',()=>{
 const g=game(); g.s.borrowedBook='phu_ha'; g.s.learned['BT-901']=1;
 const q=g.workshopQuote('forge',{code:'TAL-001'}); fund(g,q);
 assert.equal(q.outputCount,1); assert.equal(q.chance,1); run(g,'forge',{code:'TAL-001'});
 assert.equal(g.count('TAL-001'),1);
});

test('new profession crafting cap cannot be bypassed through borrowed recipes',()=>{
 const g=game(2); profession(g,'dan',1); g.s.borrowedBook='dan_ha';
 const q=g.workshopQuote('craft',{code:'PILL-DL-001'}); assert.equal(q.canCraft,false); assert.match(q.reason,/cấp chế tạo/);
});

test('failed ingredient and currency checks never spend source item or consume RNG',()=>{
 let calls=0; const g=game(2,()=>{calls++;return 0;});
 g.add('BT-DL-001',3); g.add('EQ-DL-001@2~1'); g.add('MAT-035',2);
 for(const [type,code] of [['upgradeEquipment','EQ-DL-001@2~1'],['mergeManual','BT-DL-001'],['rerollAffix','EQ-DL-001@2~1']]) {
  const q=g.workshopQuote(type,{code}); for(const i of q.ingredients) if(g.ingredientCount(i.code)<i.count) g.add(i.code,i.count);
  g.s.stone=0; const before=structuredClone(g.s); assert.throws(()=>run(g,type,{code})); assert.deepEqual(g.s,before);
 }
 assert.equal(calls,0);
});

test('maximum-quality and profession manuals cannot merge; reroll requires affix quality',()=>{
 const g=game(); for(const code of ['BT-DL-001@4','BT-NGHE-DAN-1']) {g.add(code,3); assert.equal(g.workshopQuote('mergeManual',{code}).canCraft,false);}
 g.add('EQ-DL-001'); assert.equal(g.workshopQuote('rerollAffix',{code:'EQ-DL-001'}).canCraft,false);
});

test('enlightenment rejection preserves resources for wrong branch, missing mastery or inactive manual',()=>{
 const g=game(),key='BT-DL-001@4'; g.add('MAT-009',3); g.s.learned[key]=1; g.s.activeManuals=[key];
 for(const patch of [{branch:'kiem'},{branch:'',learned:{[key]:.99}},{learned:{[key]:1},activeManuals:[]}]) {
  Object.assign(g.s,patch); const before=structuredClone(g.s); assert.throws(()=>run(g,'enlightenManual',{code:key})); assert.deepEqual(g.s,before);
 }
});

test('legacy equipment retains its original high quality when forging without selection',()=>{
 const g=game(); g.s.borrowedBook='khi_ha'; g.s.learned['BT-900']=1;
 const q=g.workshopQuote('forge',{code:'EQ-004'}); fund(g,q);
 run(g,'forge',{code:'EQ-004'}); assert.equal(g.count('EQ-004'),1); assert.equal(H.item('EQ-004').sub,3);
});

test('a nonexistent talisman alternative rejects before spending or RNG',()=>{
 let calls=0;const g=game(2,()=>{calls++;return 0;});profession(g,'phu',2);
 const q=g.workshopQuote('forge',{code:'TAL-001'});fund(g,q);const before=structuredClone(g.s);
 assert.throws(()=>run(g,'forge',{code:'TAL-001',alternative:true}));assert.deepEqual(g.s,before);assert.equal(calls,0);
});

test('Định Hỏa uses actual pill dispatcher, snapshots three jobs and caps the support group at twelve points',()=>{
 const g=game();g.s.branch='dan';profession(g,'dan',2);g.s.alchemySkill=0;g.s.craftBoost=0;
 const base=g.craftChance(2);g.s.alchemySupport.boost={remaining:2,tutorPlayerId:'tutor',tutorName:'Đan Sư'};
 g.add('PILL-DL-009@4');run(g,'use',{code:'PILL-DL-009@4'});
 assert.equal(g.s.itemSystem.alchemyBoost.charges,3);assert.equal(g.s.itemSystem.alchemyBoost.bonus,.06);
 const q=g.workshopQuote('craft',{code:'PILL-DL-001',count:3},NOW);assert.equal(q.stone,187500);fund(g,q);
 const stone=g.s.stone;run(g,'craft',{code:'PILL-DL-001',count:3});
 assert.equal(stone-g.s.stone,187500);assert.equal(g.s.itemSystem.alchemyBoost,null);
 assert.deepEqual(g.s.craftQueue.map(j=>j.success),[Math.min(.95,base+.12),Math.min(.95,base+.12),Math.min(.95,base+.06)]);
 assert.deepEqual(g.s.craftQueue.map(j=>j.preparation),[true,true,true]);
 const restored=H.normalize(structuredClone(g.s),NOW);
 assert.deepEqual(restored.craftQueue,g.s.craftQueue);
});

test('Định Hỏa is untouched by rejected jobs and expires before later jobs are priced',()=>{
 const g=game();g.s.branch='dan';profession(g,'dan',2);g.add('PILL-DL-009');run(g,'use',{code:'PILL-DL-009'});
 assert.equal(g.s.itemSystem.alchemyBoost.charges,3);
 const before=structuredClone(g.s);assert.throws(()=>run(g,'craft',{code:'PILL-DL-001'}),/Thiếu/);assert.deepEqual(g.s,before);
 const q=g.workshopQuote('craft',{code:'PILL-DL-001'},NOW+3600001);assert.equal(q.stone,50000);fund(g,q);
 H.COMMANDS.execute(g,{type:'craft',payload:{code:'PILL-DL-001'}},NOW+3600001);
 assert.equal(g.s.craftQueue[0].preparation,false);
});

test('Đan equipment alchemy affix contributes outside the preparation support group',()=>{
 const g=game();g.s.branch='dan';profession(g,'dan',2);g.s.alchemySkill=0;g.s.craftBoost=0;
 const base=g.craftChance(2);g.add('EQ-DL-012@1');g.s.equipment=['EQ-DL-012@1'];
 assert.equal(g.craftChance(2),Math.min(.95,base+.005));
});

test('all profession paths can bootstrap each next book at its own realm',()=>{
 for(const trade of ['DAN','KHI','PHU']) {
  const g=game(0);
  for(const [i,realm] of [0,2,4,7,10].entries()) {
   g.s.realm=realm; g.s.stone=H.F.price_ha(realm,4)*100; const code=`BT-NGHE-${trade}-${i+1}`;
   const q=g.workshopQuote('craftProfessionBook',{code});fund(g,q);run(g,'craftProfessionBook',{code});
   assert.equal(g.count(code),1,code);run(g,'learn',{code});assert.equal(g.tradeInfo(trade.toLowerCase()).level,i+1);
  }
 }
});

test('Tuyệt equipment upgrade respects the thirty-percent boundary and preserves alternate affix',()=>{
 for(const [roll,success] of [[.299,true],[.3,false]]) {
  const g=game(2,()=>roll);g.add('EQ-DL-001@3~1');const q=g.workshopQuote('upgradeEquipment',{code:'EQ-DL-001@3~1'});fund(g,q);
  const out=run(g,'upgradeEquipment',{code:'EQ-DL-001@3~1'});assert.equal(out.success,success);
  assert.equal(g.count('EQ-DL-001@4~1'),success?1:0);assert.equal(g.count('EQ-DL-001@3~1'),success?0:1);
 }
});

test('workshop command schemas reject client-supplied success, price or quantities',()=>{
 const g=game(),before=structuredClone(g.s);
 for(const type of ['mergeManual','upgradeEquipment','rerollAffix','craftProfessionBook','enlightenManual']) {
  for(const field of ['success','stone','chance','count','end']) assert.throws(()=>run(g,type,{code:'BT-DL-001',[field]:1}),/không hợp lệ/);
 }
 assert.deepEqual(g.s,before);
});

test('queued recipe/profession snapshots survive a real save roundtrip without rewriting legacy jobs',()=>{
 const g=game();profession(g,'dan',2);const q=g.workshopQuote('craft',{code:'PILL-DL-001',alternative:true});fund(g,q);
 run(g,'craft',{code:'PILL-DL-001',alternative:true});
 const expected=structuredClone(g.s.craftQueue),restored=H.normalize(structuredClone(g.s),NOW);
 assert.deepEqual(restored.craftQueue,expected);
 const legacy={code:'PILL-001',end:NOW+30000,success:.8,quality:2};g.s.craftQueue=[legacy];
 assert.deepEqual(H.normalize(structuredClone(g.s),NOW).craftQueue,[legacy]);
});

test('interactive dungeon reload preserves shared-adapter defenses and status cooldowns',()=>{
 const g=game();g.s.hp=g.stats(NOW).HP;g.s.mp=g.maxMp();run(g,'enterDungeon',{id:H.DUNGEONS[0].id});
 Object.assign(g.s.dungeon.run,{shield:27,bonusDef:12,bonusDodge:.15,guard:true,damageCut:.2,
  statuses:[{type:'độc',turns:2,stacks:1,pct:.02,damage:0}],enemyStatuses:[{type:'choáng',turns:1,stacks:1,pct:0,damage:0}],cd:{'m:BT-DL-001@4:4':3}});
 const out=H.normalize(structuredClone(g.s),NOW).dungeon.run;
 for(const key of ['shield','bonusDef','bonusDodge','guard','damageCut','statuses','enemyStatuses','cd'])assert.deepEqual(out[key],g.s.dungeon.run[key],key);
});

test('new and legacy characters receive isolated item state defaults',()=>{
 const a=game(),b=game();assert.equal(a.s.itemSystem.alchemyBoost,null);assert.deepEqual(a.s.itemSystem.enlightened,{});
 a.s.itemSystem.enlightened['BT-DL-001']=true;assert.deepEqual(b.s.itemSystem.enlightened,{});
 const raw=structuredClone(b.s);delete raw.itemSystem;const restored=H.normalize(raw,NOW);
 assert.equal(restored.itemSystem.prepared,null);assert.deepEqual(restored.itemSystem.doseHistory,[]);
});

test('player and exploration save roundtrip retains enlightenment, preparation charges, dose history and used ultimate',()=>{
 const g=game();g.s.hp=g.stats(NOW).HP;g.startExploration({},NOW);g.startBattle(g.s.exploration.active,NOW);
 const c=g.itemBattleStart(g.s.exploration.active.battle,NOW);Object.assign(c,{ultimateUsed:true,action:5,marks:2,markEnd:8,doses:1});
 const dose={at:NOW,battleId:c.id,action:5};Object.assign(g.s.itemSystem,{enlightened:{'BT-DL-001':true},alchemyBoost:{charges:2,bonus:.04,feeMarkup:.25,end:NOW+3600000},doseHistory:[dose],lastDose:dose});
 const restored=H.normalize(structuredClone(g.s),NOW);
 assert.deepEqual(restored.itemSystem,g.s.itemSystem);
 for(const key of ['ultimateUsed','action','marks','markEnd','doses','id'])assert.deepEqual(restored.exploration.active.battle.itemSystem[key],c[key],key);
});

test('reloading before the first action cannot create a free Cầm defense rider',()=>{
 const g=game();g.s.branch='cam_tu';g.s.hp=g.stats(NOW).HP;g.s.mp=g.maxMp();g.s.learned['BT-DL-004']=1;g.s.activeManuals=['BT-DL-004'];
 g.startExploration({},NOW);g.startBattle(g.s.exploration.active,NOW);g.itemBattleStart(g.s.exploration.active.battle,NOW);
 const original=new H.Game(structuredClone(g.s),()=>.5),restored=new H.Game(H.normalize(structuredClone(g.s),NOW),()=>.5);
 const expected=original.systemManual(original.s.exploration.active.battle,'BT-DL-004',0,null,NOW);
 const actual=restored.systemManual(restored.s.exploration.active.battle,'BT-DL-004',0,null,NOW);
 assert.equal(actual.dealt,expected.dealt);
});
