/* Canonical roots and Pháp specializations; legacy saves keep their progression. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../engine/game.js');
const { setup } = require('./helpers/play.js');
const NOW = 1_800_000_000_000;
const profile = (branch = '', path = 'phap') => ({
  name: 'Vân Kiếm', gender: 'nam', age: 18, race: 'pham',
  roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 }, path, branch
});
const make = (branch = '', path = 'phap') => new H.Game(H.createCharacter(profile(branch, path), NOW, () => .99), () => .99);

test('chỉ Thể và Pháp là đạo lộ gốc; Pháp mặc định không thiên nhánh', () => {
  assert.deepEqual(Object.keys(H.PATHS).filter(key => H.PATHS[key].open).sort(), ['phap', 'the']);
  assert.equal(H.DEFAULT_PATH, 'phap');
  assert.equal(make().s.branch, '');
});

test('Pháp nhánh Kiếm nhận đúng công pháp kiếm và hiệu lực thay cho Nho tu gốc', () => {
  const sword = make('kiem'), plain = make();
  assert.equal(sword.s.path, 'phap'); assert.equal(sword.s.branch, 'kiem');
  assert.ok(sword.s.learned['BT-038']); assert.ok(sword.s.activeManuals.includes('BT-038'));
  assert.equal(sword.s.learned['BT-006'], undefined);
  assert.equal(sword.pathCombat().mp, .9); assert.equal(sword.pathCombat().manualCost, 1);
  assert.equal(plain.pathCombat().mp, 1.15); assert.equal(plain.pathCombat().manualCost, .88);
  for (const [stat, ratio] of [['ATK',1.14],['HP',.92],['DEF',.94]]) assert.ok(Math.abs(sword.stats()[stat]/plain.stats()[stat]-ratio)<1e-12, stat);
  assert.ok(sword.maxMp() < plain.maxMp());
});

test('hồ sơ Kiếm cũ tạo nhân vật canonical và từ chối nhánh mâu thuẫn', () => {
  const made = H.createCharacter(profile('', 'kiem'), NOW, () => .99);
  assert.equal(made.path, 'phap'); assert.equal(made.branch, 'kiem');
  assert.ok(made.learned['BT-038']);
  assert.throws(() => H.createCharacter(profile('dan', 'kiem'), NOW, () => .99), /[Nn]hánh/);
  assert.throws(() => make('khong-co'), /[Nn]hánh/);
  assert.throws(() => make('__proto__'), /[Nn]hánh/);
  assert.throws(() => make('kiem', 'the'), /[Nn]hánh/);
});

test('V11 Kiếm di trú lặp giữ sức mạnh, tu vi, đồ, công pháp và quan hệ', () => {
  const g = make();
  Object.assign(g.s, { version: 11, path: 'kiem', branch: '', realm: 3, stage: 2, qi: 123, stone: 54321 });
  g.add('EQ-005@4'); g.equip({ code: 'EQ-005@4' }, NOW);
  g.add('BT-038'); g.learn({ code: 'BT-038' }, NOW);
  g.add('PILL-001@4', 3);
  // Các sách nghề đã được mở ở cảnh giới này trong bản lưu thực tế.
  for (const code of ['BT-900','BT-901']) g.s.learned[code]=.05;
  g.s.hp = g.stats().HP * .7; g.s.mp = g.maxMp() * .6;
  g.s.social.pvp.wins = 7; g.s.social.pvp.rating = 1400;
  g.s.social.partner = { kind: 'player', id:'11111111-1111-4111-8111-111111111111', playerId:'22222222-2222-4222-8222-222222222222', name:'Minh Anh', gender:'nu', realm:3, path:'phap', affinity:80, since:NOW, songTuAt:0, sessions:2 };
  g.s.demon = { active:true, origin:'heart_demon', path:'kiem', known:true, at:NOW };
  const before = structuredClone(g.s), stats = g.stats(), mp = g.maxMp(), need = g.need(), rate = g.rate();
  const migrated = H.normalize(before, NOW), again = H.normalize(migrated, NOW), after = new H.Game(migrated);
  assert.equal(migrated.version, 12); assert.equal(migrated.path, 'phap'); assert.equal(migrated.branch, 'kiem');
  for (const key of ['realm','stage','qi','stone','hp','mp','bag','equipment','learned','activeManuals','social','demon']) assert.deepEqual(migrated[key], before[key], key);
  assert.deepEqual(after.stats(), stats); assert.equal(after.maxMp(), mp); assert.equal(after.need(), need); assert.equal(after.rate(), rate);
  assert.deepEqual(again, migrated);
});

test('V11 Đan độc lập di trú về Pháp nhánh Đan, giữ hiệu lực đã có', () => {
  const g = make('dan'); g.s.version=11; g.s.path='dan'; g.s.branch='dan';
  const stats=g.stats(), state=H.normalize(g.s,NOW), migrated=new H.Game(state);
  assert.equal(state.path,'phap'); assert.equal(state.branch,'dan');
  assert.deepEqual(migrated.stats(),stats); assert.equal(migrated.branchDefinition().alchemy,.2);
});

test('mọi cặp nhánh Pháp đổi có phí, hồi chiêu và giữ tiến trình, không cấp công pháp miễn phí', () => {
  for (const from of ['', 'kiem', 'dan']) for (const target of ['', 'kiem', 'dan']) {
    if (from===target) continue;
    const g=make(from); Object.assign(g.s,{realm:2,stage:2,qi:123,stone:1e8});
    g.s.hp=g.stats().HP*.5; g.s.mp=g.maxMp()*.5;
    const old=structuredClone(g.s), cost=g.branchSwitchCost();
    const out=g.switchBranch({branch:target},NOW);
    assert.equal(out.branch,target); assert.equal(g.s.path,'phap'); assert.equal(g.s.stone,old.stone-cost);
    assert.equal(g.s.branchChangedAt,NOW);
    for (const key of ['realm','stage','qi','bag','equipment','learned','activeManuals','social','hp','mp']) assert.deepEqual(g.s[key],old[key], from+'→'+target+':'+key);
    assert.throws(()=>g.switchBranch({branch:from},NOW+1), /chờ thêm/);
  }
});

test('đổi sang Kiếm kẹp HP và MP theo trần mới nhưng không hồi miễn phí khi đổi ngược', () => {
  const g=make();Object.assign(g.s,{realm:2,stone:1e8});g.s.hp=g.stats().HP;g.s.mp=g.maxMp();
  g.switchBranch({branch:'kiem'},NOW);
  assert.equal(g.s.hp,g.stats().HP);assert.equal(g.s.mp,g.maxMp());
  const hp=g.s.hp,mp=g.s.mp;
  g.switchBranch({branch:''},NOW+86400001);
  assert.equal(g.s.hp,hp);assert.equal(g.s.mp,mp);
});

test('đổi nhánh bị từ chối không trừ tiền hoặc thay trạng thái', () => {
  for (const branch of [undefined,null,42,'__proto__','khong-co']) {
    const g=make();Object.assign(g.s,{realm:2,stone:1e8});const before=structuredClone(g.s);
    assert.throws(()=>g.switchBranch({branch},NOW), /[Nn]hánh/); assert.deepEqual(g.s,before);
  }
  const body=make('','the');Object.assign(body.s,{realm:2,stone:1e8});assert.throws(()=>body.switchBranch({branch:'kiem'},NOW), /[Nn]hánh Thể tu/);
});

test('Kiếm nhập Ma giữ Ma Kiếm khi lưu mới, di trú và đổi nhánh', () => {
  const g=make('kiem');g.s.realm=2;g.s.tamMa=H.DEMON.threshold;
  const out=g.enterDemon({origin:'heart_demon'});
  assert.equal(g.combatPath(),'kiem');assert.equal(g.demonSkill().name,H.DEMON.skills.kiem.name);assert.equal(out.skill.name,H.DEMON.skills.kiem.name);
  const restored=new H.Game(H.normalize(g.s,NOW));assert.equal(restored.demonSkill().name,H.DEMON.skills.kiem.name);
  g.s.stone=1e8;g.switchBranch({branch:'dan'},NOW);
  assert.equal(g.demonSkill().name,H.DEMON.skills.phap.name);assert.equal(g.s.demon.active,true);
});

test('máy chủ tạo và nạp lại nhánh Kiếm ở schema mới', async () => {
  const f=await setup(); const made=await f.create('Pháp Kiế',{path:'phap',branch:'kiem'});
  assert.equal(made.schemaVersion,12);assert.equal(made.state.path,'phap');assert.equal(made.state.branch,'kiem');
  const loaded=await f.service.state(f.owner,f.id);
  assert.equal(loaded.state.branch,'kiem');assert.ok(loaded.state.learned['BT-038']);
});

async function migrationFixture(version, path = 'phap') {
  const crypto = require('node:crypto');
  const { MemorySectWork } = require('./helpers/memory-sect-work.js');
  const { PlayerService } = require('../server/services/player-service.js');
  const { DailyService } = require('../server/services/daily-service.js');
  const { SectWorkService } = require('../server/services/sect-work-service.js');
  const repo = new MemorySectWork(), clock = { now: NOW }, owner = crypto.randomUUID();
  const service = new PlayerService({ repository: repo, clock: () => clock.now, contentVersion:'test' });
  const daily = new DailyService({ repository:repo, playerService:service, clock:()=>clock.now, contentVersion:'test' });
  const sect = new SectWorkService({ repository:repo, clock:()=>clock.now, contentVersion:'test' });
  const ticket = await service.previewCreation(owner);
  const made = await service.createPlayer(owner,{ticketId:ticket.ticketId,name:'Hữu Lưu',gender:'nam',talent:{ngoTinh:8},path});
  const state = structuredClone(make(path === 'phap' ? 'kiem' : '',path).s);
  Object.assign(state,{version,realm:3,stage:1,presencePaused:true,pity:3,pillUses:4,qi:123,stone:1e8});
  for (const code of ['BT-900','BT-901']) state.learned[code]=.05;
  if(version===11 && path==='phap') {state.path='kiem';state.branch='';}
  Object.assign(state.sect,{joined:true,id:'huyetsat'});
  state.bag['MAT-002']=4;
  Object.assign(state.designCombat,{
    shield:100,shieldEnd:NOW+30000,ward:{reduce:.15,end:NOW+30000},
    heal:{amount:10,last:NOW,end:NOW+30000},bleed:{pct:.01,last:NOW,end:NOW+30000},
    buffs:[{type:'def',value:23,end:NOW+30000}],enemyEffects:[{type:'bleed',source:'root',end:NOW+30000,last:NOW,stacks:1,damage:9,pct:0}]
  });
  state.buffs=[{type:'attack',points:.1,end:NOW+30000}];
  if(path==='the') state.bodyInjury={rate:.2,end:NOW+30000,name:'Trọng thương'};
  state.guardianReadyAt=NOW+30000; state.cooldowns[0]=NOW+30000;
  state.designCombat.itemCooldowns['PILL-001']=NOW+30000;
  state.designCombat.manualCooldowns['BT-038']=NOW+30000;
  state.craftQueue=[{code:'PILL-001',end:NOW+30000,success:.75,quality:2}];
  state.garden=[{slot:0,herb:'HERB-001',end:NOW+30000,plantedAt:NOW-1000,water:1,soil:.6,pest:false,steps:0,good:0,dry:0,wilt:false}];
  const g = new H.Game(state); state.hp=g.stats().HP*.7;state.mp=g.maxMp()*.6;
  const row=repo.s.players.get(made.playerId); row.state=JSON.stringify(state);row.schemaVersion=version;
  return {repo,clock,owner,id:made.playerId,service,daily,sect,state};
}
const preservedProgress = state => Object.fromEntries(['realm','stage','qi','pity','pillUses','bag','learned','activeManuals','hp','mp','lastUpdate','designCombat','bodyInjury','buffs','guardianReadyAt','cooldowns','craftQueue','garden'].map(k=>[k,state[k]]));

test('di trú V11 giữ pity, bộ đếm dùng đan và công pháp đã học ở cảnh giới đã mở nghề', () => {
  const raw=make('kiem').s;Object.assign(raw,{version:11,realm:3,pity:4,pillUses:6});
  for (const code of ['BT-900','BT-901']) raw.learned[code]=.05;
  const normalized=H.normalize(raw,NOW);
  assert.equal(normalized.pity,4);assert.equal(normalized.pillUses,6);
  assert.deepEqual(normalized.learned,raw.learned);
  assert.deepEqual(H.normalize(normalized,NOW).learned,raw.learned);
});

for(const path of ['phap','the']) test('V11 '+path+' paused giữ đồng hồ mô phỏng qua đọc bootstrap/ngày/tông rồi sync như V12',async()=>{
  const migrated=await migrationFixture(11,path),control=await migrationFixture(12,path);
  for(const f of [migrated,control]) f.clock.now=NOW+3600000;
  const states=[];
  for(const f of [migrated,control]) {
    const bootstrap=await f.service.bootstrap(f.owner),read=await f.service.state(f.owner,f.id),daily=await f.daily.daily(f.owner),work=await f.sect.read(f.owner);
    for(const state of [bootstrap.snapshot.state,read.state,daily.state,work.state]) assert.deepEqual(preservedProgress(state),preservedProgress(f.state),'read preserves simulation checkpoint');
    assert.equal((await f.repo.get(f.id)).lastSeenAt,NOW);
    const synced=await f.service.sync(f.owner,f.id);
    assert.equal(synced.state.designCombat.shield,100);assert.equal(synced.state.designCombat.shieldEnd,NOW+3630000);
    assert.equal(synced.state.designCombat.ward.end,NOW+3630000);
    assert.equal(synced.state.pity,3);assert.equal(synced.state.tick,0);assert.equal(synced.state.progress.meditate,0);
    states.push(preservedProgress(synced.state));
  }
  assert.deepEqual(states[0],states[1],'V11 migration behaves exactly like existing V12 after offline shift');
});

test('di trú V11 không lùi lastUpdate nếu đọc bằng mốc giao dịch cũ',()=>{
 const raw=make('kiem').s;raw.version=11;raw.lastUpdate=NOW+5000;raw.lastSaved=NOW+5000;
 const normalized=H.normalize(raw,NOW);
 assert.equal(normalized.lastUpdate,raw.lastUpdate);assert.equal(normalized.lastSaved,raw.lastSaved);
});

test('Pháp nhánh Cầm tu: thân pháp, né tránh và hồi phục tăng, công kích giảm so với Nho tu gốc', () => {
  const lute = make('cam_tu'), plain = make();
  assert.equal(lute.s.path, 'phap'); assert.equal(lute.s.branch, 'cam_tu');
  assert.ok(lute.s.learned['BT-006']);
  assert.equal(lute.pathCombat().spd, 1.10); assert.equal(lute.pathCombat().manualCost, .90);
  assert.ok(Math.abs(lute.stats().SPD / plain.stats().SPD - 1.10 / 1) < 1e-9);
  assert.ok(Math.abs(lute.stats().ATK / plain.stats().ATK - .94) < 1e-12);
  assert.ok(Math.abs(lute.stats().DODGE - plain.stats().DODGE - .04) < 1e-12);
  assert.ok(Math.abs(lute.healPower() - plain.healPower() - .12) < 1e-12);
  assert.ok(lute.maxMp() < plain.maxMp());
  assert.ok(lute.manualCost('BT-006') < plain.manualCost('BT-006'));
});
