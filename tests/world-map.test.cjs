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
    [5,3,'market-hu-do','world:shop','Hư Độ Chợ Nổi'],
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
  f.click('.atlas-node[data-atlas-entry="province-3"]');
  f.level(2);f.click('#atlas-list-market-huyen-nham');
  assert.deepEqual(routes,[],'chợ ở vùng khác không mở khi chưa tới nơi');
  assert.equal(f.UI.worldLocation?.id,undefined,'chưa tới châu thì chưa định vị cửa hàng');
  f.s.zone=3;f.UI.wins.refreshAll();
  f.level(2);f.click('#atlasPlaces');f.click('#atlas-list-market-huyen-nham');
  assert.deepEqual(routes,['world:shop']);
  assert.equal(f.UI.worldLocation?.id,'market-huyen-nham');
  assert.equal(f.UI.worldLocation?.name,'Huyền Nham Vạn Bảo Phường');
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
  const vp=f.host().querySelector('.atlas-viewport'),marker=f.host().querySelector('#atlas-node-province-0');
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

