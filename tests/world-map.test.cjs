'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {fixture}=require('./helpers/world-atlas-ui.js');

test('map UI surfaces inherit gameplay panel, slate and gold tokens',()=>{
  const css=fs.readFileSync(path.join(__dirname,'../css/world-map.css'),'utf8');
  assert.match(css,/--atlas-panel:var\(--panel/);
  assert.match(css,/--atlas-rule:var\(--line2/);
  assert.match(css,/--atlas-text:var\(--text/);
  assert.match(css,/--atlas-gold:var\(--gold/);
  assert.match(css,/\.atlas-panel[^}]*background:var\(--atlas-panel\)/s);
  assert.match(css,/\.atlas-toolbar[^}]*background:var\(--atlas-panel\)/s);
  assert.doesNotMatch(css,/\.atlas-commerce/,'trade controls belong to named geographic locations');
  assert.doesNotMatch(css,/background:#0b1c1df2/,'the map must not keep its old green panel blocks');
});

test('trade opens from its named market on the matching world map',()=>{
  const cases=[
    [0,2,'market-truong-ha','world:shop','Trường Hà Tiên Phường'],
    [4,3,'market-thien-tan','world:auction','Thiên Tân Thương Phố'],
    [7,3,'market-van-thuong','world:auction','Vân Thượng Phường'],
    [10,3,'market-dao-hai','world:auction','Dao Hải Thương Bến'],
    [9,3,'market-bach-ngoc','world:shop','Bạch Ngọc Tiên Phố']
  ];
  for(const [zone,level,id,route,name]of cases){
    const f=fixture({zone,realm:13}),routes=[];f.UI.go=target=>routes.push(target);
    assert.equal(f.host().querySelector('#atlasShop'),null,'no world-wide shop shortcut');
    assert.equal(f.host().querySelector('#atlasAuction'),null,'no world-wide auction shortcut');
    assert.doesNotMatch(f.UI.worldMap.render(),/atlas-commerce/);
    f.level(level);f.click('#atlas-list-'+id);
    assert.deepEqual(routes,[route]);assert.equal(f.UI.worldLocation?.id,id);assert.equal(f.UI.worldLocation?.name,name);
    assert.equal(f.calls.commands.length,0);
  }
});

test('a market in another travel zone is visible but opens only after the player travels there',()=>{
  const f=fixture({zone:0,realm:13}),routes=[],toasts=[];
  f.UI.go=r=>routes.push(r);f.UI.toast=m=>toasts.push(m);
  f.click('.atlas-node[data-atlas-entry="province-4"]');
  f.level(3);f.click('#atlas-list-market-thien-tan');
  assert.deepEqual(routes,[],'chợ ở vùng khác không mở khi chưa tới nơi');
  assert.match(toasts.join(' '),/Di chuyển tới Hóa Thần Đài/);
  f.s.zone=4;f.UI.wins.refreshAll();
  f.level(3);f.click('#atlasPlaces');f.click('#atlas-list-market-thien-tan');
  assert.deepEqual(routes,['world:auction']);
  assert.equal(f.UI.worldLocation?.id,'market-thien-tan');
  assert.equal(f.UI.worldLocation?.name,'Thiên Tân Thương Phố');
});

test('fullscreen atlas uses the renamed map image for the active world',()=>{
  for(const [zone,file]of [[0,'ha_gioi.webp'],[5,'linh_gioi.webp'],[9,'tien_gioi.webp']]){
    const f=fixture({zone}),html=f.UI.worldMap.render();
    const image=html.match(/<img class="atlas-map-raster" src="([^"]+)"/);
    assert.equal(image?.[1],'media/assets/maps/runtime/'+file,'the active realm must use its matching runtime map');
    assert.doesNotMatch(html,/atlas-geography/,'the old procedurally rendered SVG is not sent to the browser');
  }
});

test('wheel bursts paint once per animation frame and discard callbacks from replaced map content',()=>{
  const f=fixture(),frames=[];f.env.requestAnimationFrame=callback=>frames.push(callback);
  const vp=f.host().querySelector('.atlas-viewport'),stage=f.host().querySelector('.atlas-stage'),before=stage.style.transform;
  for(let i=0;i<100;i++)f.event('wheel',vp,{deltaY:-1,deltaMode:0,clientX:300,clientY:200});
  assert.equal(stage.style.transform,before,'input computes the camera without repainting between events');
  assert.equal(frames.length,1,'a burst schedules only one browser paint');frames.shift()();
  assert.notEqual(stage.style.transform,before);assert.equal(frames.length,0);
  f.event('wheel',vp,{deltaY:-10,deltaMode:0,clientX:300,clientY:200});
  f.s.zone=5;f.UI.wins.refreshAll();const current=f.host().querySelector('.atlas-stage'),fresh=current.style.transform;
  frames.shift()();assert.equal(current.style.transform,fresh);assert.equal(f.host().dataset.world,'linh_gioi');
});

test('Auto sampling waits for the raster and camera to settle, including a replaced gesture viewport',()=>{
  const f=fixture();let now=Date.now()+1000;f.env.Date={now:()=>now};
  const host=f.host();host.isConnected=true;
  const raster=host.querySelector('.atlas-map-raster'),vp=host.querySelector('.atlas-viewport');
  assert.equal(f.UI.worldMap.isSettled(),false,'an unloaded raster is never sampled');
  raster.complete=true;raster.naturalWidth=1672;
  assert.equal(f.UI.worldMap.isSettled(),true);
  f.event('pointerdown',vp,{pointerId:1,pointerType:'touch',clientX:200,clientY:200});
  now+=10000;assert.equal(f.UI.worldMap.isSettled(),false,'a held pointer has no timeout');
  f.event('pointerup',vp,{pointerId:1,pointerType:'touch'});
  assert.equal(f.UI.worldMap.isSettled(),false);now+=501;assert.equal(f.UI.worldMap.isSettled(),true);
  f.level(2);assert.equal(f.UI.worldMap.isSettled(),false,'keyboard camera changes also settle');
  now+=501;assert.equal(f.UI.worldMap.isSettled(),true);
  f.event('pointerdown',vp,{pointerId:2,pointerType:'touch',clientX:200,clientY:200});
  f.s.zone=5;f.UI.wins.refreshAll();
  const nextRaster=host.querySelector('.atlas-map-raster');nextRaster.complete=true;nextRaster.naturalWidth=3548;
  f.event('pointermove',host.querySelector('.atlas-viewport'),{pointerId:2,clientX:210,clientY:220});
  now+=501;assert.equal(f.UI.worldMap.isSettled(),true,'discarding a detached gesture releases sampling');
  host.isConnected=false;assert.equal(f.UI.worldMap.isSettled(),false);
});

test('zoom layer changes update browsing without rebuilding unchanged place details',()=>{
  const f=fixture(),detail=f.host().querySelector('.atlas-detail'),before=detail.writes;
  f.level(2);f.level(3);f.level(1);
  assert.equal(detail.writes,before,'selected-place content does not depend on zoom');
});

test('fullscreen atlas omits level tabs and keeps place panels closed until requested',()=>{
  const f=fixture(),html=f.UI.worldMap.render();
  assert.doesNotMatch(html,/class="atlas-levels"|id="atlasLevel[123]"/);
  assert.ok(f.host().querySelector('[data-atlas-close]'),'fullscreen map needs a way back');
  assert.equal(f.host().querySelector('.atlas-panel').hidden,true);
  f.click('[data-atlas-panel="directory"]');
  assert.equal(f.host().querySelector('.atlas-panel').hidden,false);
  assert.equal(f.host().querySelector('.atlas-directory').hidden,false);
  assert.equal(f.host().querySelector('.atlas-detail').hidden,true);
  f.click('.atlas-node[data-atlas-entry="province-1"]');
  assert.equal(f.host().querySelector('.atlas-panel').hidden,true,'chạm địa danh không mở bảng thông tin');
  f.click('[data-atlas-panel="directory"]');
  f.event('keydown',f.host().querySelector('#atlasPanelClose'),{key:'Escape'});
  assert.equal(f.host().querySelector('.atlas-panel').hidden,true);
  assert.equal(f.host().querySelector('#atlasQuests'),null,'không còn nút Việc nổi trên bản đồ');
  assert.equal(f.calls.commands.length,0);
});

test('leaving the fullscreen map returns to cultivation without issuing gameplay commands',()=>{
  const f=fixture(),routes=[];f.UI.go=route=>routes.push(route);
  f.click('[data-atlas-close]');
  assert.deepEqual(routes,['idle']);assert.equal(f.calls.commands.length,0);
});

test('the atlas shows only the world of the actual player location, even after a higher realm unlock',()=>{
  for(const [zone,world,own,other]of [[0,'ha_gioi','Hạ Giới',/Linh Giới|Tiên Giới/],[5,'linh_gioi','Linh Giới',/Hạ Giới|Tiên Giới/],[9,'tien_gioi','Tiên Giới',/Hạ Giới|Linh Giới/]]){
    const f=fixture({zone,realm:13}),html=f.UI.worldMap.render();
    assert.match(html,new RegExp('data-world="'+world+'"'));assert.ok(html.includes(own));
    assert.doesNotMatch(html,other,'another world must not appear as a preview or directory');
    assert.doesNotMatch(html,/data-atlas-world=/,'world browsing is not available');
  }
});

test('1x, 2x and 3x reveal province, organization and local-site layers',()=>{
  const f=fixture();
  assert.equal(!!f.host().querySelector('.atlas-levels'),false,'layers follow camera zoom without tabs');
  assert.equal(f.host().dataset.atlasLevel,'1');
  f.level(2);assert.equal(f.host().dataset.atlasLevel,'2');
  // Các tầng cộng dồn: zoom càng lớn càng hiện đủ; tối đa hiện mọi địa điểm.
  assert.equal(f.host().querySelector('[data-atlas-layer="1"]').hidden,false);
  assert.equal(f.host().querySelector('[data-atlas-layer="2"]').hidden,false);
  assert.equal(f.host().querySelector('[data-atlas-layer="3"]').hidden,true);
  f.level(3);assert.equal(f.host().dataset.atlasLevel,'3');
  for(const n of [1,2,3])assert.equal(f.host().querySelector('[data-atlas-layer="'+n+'"]').hidden,false,'3x shows layer '+n);
  f.level(1);assert.equal(f.host().querySelector('[data-atlas-layer="2"]').hidden,true);
  assert.equal(f.host().querySelector('[data-atlas-layer="3"]').hidden,true);
  assert.equal(f.calls.commands.length,0,'changing geographic detail is read-only');
});

test('dungeons remain visible at 3x without duplicate markers or missing directory entries',()=>{
  for(const zone of [0,5,13]){
    const f=fixture({zone,realm:13}),world=f.env.HU_ASSETS.worldOf(zone);
    const dungeons=f.env.HU_WORLD_ATLAS.entries(world,2).filter(p=>p.kind==='dungeon');
    const persistent=f.host().querySelector('.atlas-dungeon-layer');
    assert.ok(persistent,'dungeons need a layer shared by 2x and 3x');
    assert.equal(persistent.hidden,true,'overview stays at province scale');
    const markers=new Map(dungeons.map(p=>[p.id,f.host().querySelector('#atlas-node-'+p.id)]));
    for(const n of [2,3,2,3,1]){
      f.level(n);assert.equal(persistent.hidden,n===1,'dungeon visibility at '+n+'x');
      for(const p of dungeons){
        assert.equal(f.host().querySelectorAll('#atlas-node-'+p.id).length,1,p.id+' must have one marker');
        assert.equal(f.host().querySelector('#atlas-node-'+p.id),markers.get(p.id),'zoom preserves marker identity');
        const listed=f.host().querySelector('#atlas-list-'+p.id);
        assert.ok(listed,'directory lists every dungeon in the world at '+n+'x: '+p.id);
      }
    }
    assert.equal(f.calls.commands.length,0,'zoom and browsing never issue gameplay commands');
  }
});

test('every unlocked dungeon can still open its existing route from the 3x directory',()=>{
  const H=require('../engine/game.js'),D=require('../client/ui/world-atlas-data.js');
  for(const dungeon of H.DUNGEONS){
    const place=D.places.find(p=>p.dungeonId===dungeon.id),f=fixture({zone:place.zone,realm:dungeon.realm}),routes=[];
    f.UI.go=route=>routes.push(route);
    f.level(3);f.click('#atlas-list-'+place.id);
    assert.deepEqual(routes,['world:dungeons'],dungeon.id+' mở thẳng route cũ');
    assert.equal(f.UI.worldLocation?.dungeonId,dungeon.id);
    assert.equal(f.UI.worldLocation?.zone,place.zone);
    assert.equal(f.calls.commands.length,0);
  }
});

test('3x dungeon markers preserve realm and travel-zone access checks',()=>{
  const locked=fixture({zone:1,realm:0});locked.level(3);locked.click('#atlas-list-dungeon-hoa');
  assert.equal(locked.host().querySelector('[data-atlas-route]'),null,'a locked dungeon cannot open');
  assert.match(locked.host().querySelector('.atlas-detail').innerHTML,/Bí cảnh mở từ<\/dt><dd>Trúc Cơ/);
  const remote=fixture({zone:0,realm:13});remote.level(3);remote.click('#atlas-node-dungeon-kim');
  assert.equal(remote.host().querySelector('[data-atlas-route]'),null,'another travel zone remains gated');
  assert.equal(remote.host().querySelector('[data-act="travel"]').dataset.index,'2');
  assert.equal(remote.calls.commands.length,0);assert.equal(locked.calls.commands.length,0);
});

test('selecting a province does not travel and drill-down focuses its geographic area',()=>{
  const f=fixture(),before=JSON.stringify(f.s);
  assert.ok(f.host().querySelector('.atlas-node[data-atlas-entry="province-1"]'),'province markers must be separate from travel destinations');
  f.click('.atlas-node[data-atlas-entry="province-1"]');
  assert.equal(f.host().querySelector('.atlas-node[data-atlas-entry="province-1"]').getAttribute('aria-pressed'),'true');
  assert.equal(JSON.stringify(f.s),before);
  f.click('[data-atlas-drill]');assert.equal(f.host().dataset.atlasLevel,'2');
  assert.equal(f.calls.commands.length,0);
});

test('locked geographic travel explains the realm requirement and current location is never a second travel',()=>{
  const f=fixture({realm:0});
  assert.ok(f.host().querySelector('.atlas-node[data-atlas-entry="province-4"]'),'geographic provinces are required');
  f.click('.atlas-node[data-atlas-entry="province-4"]');
  const locked=f.host().querySelector('[data-act="travel"]');assert.equal(locked.dataset.index,'4');assert.equal(locked.disabled,true);
  assert.match(f.host().querySelector('.atlas-detail').innerHTML,/Hóa Thần/);
  f.click('[data-atlas-home]');
  assert.equal(f.host().querySelector('[data-act="travel"]').disabled,true);
  assert.equal(f.calls.commands.length,0);
});

test('forged other-world selections cannot change displayed map or dispatch travel',()=>{
  const f=fixture({zone:0,realm:13});
  const forged=new f.Element({'data-atlas-entry':'province-5'}),before=f.UI.worldMap.render();
  f.event('click',forged);assert.equal(f.UI.worldMap.render(),before);
  assert.equal(f.calls.commands.length,0);
});

test('keyboard zoom and reset change the real camera rather than only the percentage label',()=>{
  const f=fixture(),viewport=f.host().querySelector('.atlas-viewport');viewport.focus();
  assert.ok(viewport,'the camera viewport accepts keyboard zoom');
  const before=f.host().querySelector('.atlas-stage').style.transform;
  const e=f.event('keydown',viewport,{key:'3'});assert.equal(e.prevented,true);
  assert.equal(f.host().dataset.atlasLevel,'3');assert.notEqual(f.host().querySelector('.atlas-stage').style.transform,before);
  f.event('keydown',viewport,{key:'0'});assert.equal(f.host().dataset.atlasLevel,'1');
  assert.equal(f.host().querySelector('.atlas-stage').style.transform,before);
});

test('focusing a visible marker clears native viewport scrolling without moving the camera',()=>{
  const f=fixture();f.level(3);
  const vp=f.host().querySelector('.atlas-viewport'),marker=f.host().querySelector('#atlas-node-sect-thanhvan-work');
  const before=f.host().querySelector('.atlas-stage').style.transform;
  vp.scrollLeft=349;vp.scrollTop=88;
  f.event('focusin',marker);
  assert.equal(vp.scrollLeft,0,'native scrolling must not offset the geographic camera');
  assert.equal(vp.scrollTop,0);
  assert.equal(f.host().querySelector('.atlas-stage').style.transform,before,'an already visible marker needs no camera pan');
});

test('wheel and drag events move the geographic camera while small pointer motion stays a tap',()=>{
  const f=fixture(),vp=f.host().querySelector('.atlas-viewport');
  const before=f.host().querySelector('.atlas-stage').style.transform;
  const wheel=f.event('wheel',vp,{deltaY:-220,deltaMode:0,clientX:300,clientY:200});
  assert.equal(wheel.prevented,true);assert.notEqual(f.host().querySelector('.atlas-stage').style.transform,before);
  f.level(2);
  const zoomed=f.host().querySelector('.atlas-stage').style.transform;
  f.event('pointerdown',vp,{pointerId:1,pointerType:'mouse',button:0,clientX:300,clientY:200});
  f.event('pointermove',vp,{pointerId:1,clientX:302,clientY:202});
  assert.equal(f.host().querySelector('.atlas-stage').style.transform,zoomed,'a tap must not pan');
  f.event('pointermove',vp,{pointerId:1,clientX:230,clientY:190});
  assert.notEqual(f.host().querySelector('.atlas-stage').style.transform,zoomed);
  f.event('pointerup',vp,{pointerId:1});
  assert.equal(vp.classList.contains('is-dragging'),false);
});

test('two touch pointers change geographic detail and finish without a stuck drag state',()=>{
  const f=fixture(),vp=f.host().querySelector('.atlas-viewport');
  for(const [id,x]of [[1,270],[2,330]])f.event('pointerdown',vp,{pointerId:id,pointerType:'touch',clientX:x,clientY:200});
  f.event('pointermove',vp,{pointerId:1,clientX:210,clientY:200});
  f.event('pointermove',vp,{pointerId:2,clientX:390,clientY:200});
  assert.equal(f.host().dataset.atlasLevel,'3');
  f.event('pointerup',vp,{pointerId:1});f.event('pointerup',vp,{pointerId:2});
  assert.equal(vp.classList.contains('is-dragging'),false);assert.equal(f.calls.commands.length,0);
});

test('touch capture transferring from terrain to the viewport does not end a live pinch',()=>{
  const f=fixture(),vp=f.host().querySelector('.atlas-viewport'),terrain=f.host().querySelector('.atlas-stage');
  const captured=new Set();
  vp.setPointerCapture=id=>{if(!captured.has(id)){captured.add(id);f.event('lostpointercapture',terrain,{pointerId:id});}};
  for(const [id,x]of [[1,270],[2,330]])f.event('pointerdown',vp,{pointerId:id,pointerType:'touch',clientX:x,clientY:200});
  f.event('pointermove',vp,{pointerId:1,clientX:210,clientY:200});
  f.event('pointermove',vp,{pointerId:2,clientX:390,clientY:200});
  assert.equal(f.host().dataset.atlasLevel,'3','capture transfer must keep both touches active');
  f.event('pointerup',vp,{pointerId:1});f.event('pointerup',vp,{pointerId:2});
  assert.equal(vp.classList.contains('is-dragging'),false);
});

test('sect interiors open only the matching membership and update when membership changes',()=>{
  const f=fixture(),routes=[];f.UI.go=route=>routes.push(route);
  f.level(3);f.click('#atlas-list-sect-thanhvan-library');
  assert.equal(f.host().querySelector('[data-atlas-route]'),null);
  f.s.sect={joined:true,id:'thanhvan'};f.UI.wins.refreshAll();
  assert.equal(f.host().dataset.atlasLevel,'3');f.click('[data-atlas-route]');
  assert.deepEqual(routes,['sect:library']);
  f.s.sect.id='huyetsat';f.UI.wins.refreshAll();
  assert.equal(f.host().querySelector('[data-atlas-route]'),null);
  const forged=new f.Element({'data-atlas-route':'sect-thanhvan-library'});f.event('click',forged);
  assert.deepEqual(routes,['sect:library'],'a stale private shortcut cannot open the wrong sect');
});

test('a dungeon keeps its real minimum even when its containing travel zone opens later',()=>{
  const f=fixture({zone:1,realm:0}),routes=[];f.UI.go=route=>routes.push(route);
  f.level(2);
  f.click('#atlas-list-dungeon-moc');
  assert.equal(f.host().querySelector('[data-act="travel"]').disabled,true);
  assert.match(f.host().querySelector('.atlas-detail').innerHTML,/Bí cảnh mở từ<\/dt><dd>Luyện Khí/);
  assert.deepEqual(routes,['world:dungeons']);
  assert.equal(f.UI.worldLocation?.dungeonId,'moc');
});

test('a different sect home never sends a member to their own sect under an admission label',()=>{
  const f=fixture(),routes=[];f.UI.go=route=>routes.push(route);f.s.sect={joined:true,id:'huyetsat'};f.UI.wins.refreshAll();
  f.level(2);f.click('#atlas-list-sect-thanhvan');
  assert.equal(!!f.host().querySelector('[data-atlas-route]'),false,'the other sect is geographic context, not your private hub');
  f.s.sect={joined:false,id:''};f.UI.wins.refreshAll();
  f.click('[data-atlas-route]');assert.deepEqual(routes,['sect:missions']);
});
