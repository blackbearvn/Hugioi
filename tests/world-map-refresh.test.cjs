'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {fixture}=require('./helpers/world-atlas-ui.js');

const zoom=f=>f.click('[data-atlas-zoom="in"]');

test('refreshAll giữ atlas đã mount, camera zoom, cuộn trang và tiêu điểm',()=>{
  const f=fixture(),host=f.host();zoom(f);
  const viewport=host.querySelector('.atlas-viewport'),transform=host.querySelector('.atlas-stage').style.transform;
  viewport.focus();f.body.scrollTop=123;f.UI.wins.refreshAll();
  assert.equal(f.host(),host);assert.equal(host.querySelector('.atlas-zoom-value').textContent,'1.3x');
  assert.equal(host.querySelector('.atlas-stage').style.transform,transform);
  assert.equal(f.body.scrollTop,123);assert.equal(f.document.activeElement,viewport);
  assert.equal(f.calls.render,1);assert.equal(f.calls.mount,1);
  assert.equal(f.calls.update,2);assert.equal(f.calls.timers,2);assert.equal(f.w.sig,'map');
  zoom(f);assert.equal(host.querySelector('.atlas-zoom-value').textContent,'1.5x');
});

test('refreshAll vẫn cập nhật điều kiện travel khi hoạt động thay đổi',()=>{
  const f=fixture(),host=f.host();zoom(f);
  const viewport=host.querySelector('.atlas-viewport');viewport.focus();
  const detail=host.querySelector('.atlas-detail'),before=detail.writes;
  f.s.exploration.active={start:1};f.UI.wins.refreshAll();
  assert.equal(f.host(),host);assert.equal(detail.writes,before+1);assert.match(host.dataset.atlasSignature,/Chuyến lịch luyện/);
  assert.equal(f.document.activeElement,viewport);assert.equal(host.dataset.atlasZoom,'1.25');
});

test('chỉ một địa danh khi bản đồ đang mở vẫn chọn và hiện chi tiết ngay qua refresh',()=>{
  const f=fixture(),host=f.host(),before=host.writes;
  assert.equal(f.UI.worldMap.focus('market-truong-ha'),true);
  f.UI.wins.refreshAll();
  assert.equal(f.host(),host);
  assert.equal(host.writes,before+1);
  assert.equal(host.dataset.atlasLevel,'3');
  assert.equal(host.querySelector('.atlas-detail').hidden,false);
  assert.match(host.innerHTML,/Trường Hà/);
  assert.deepEqual(f.calls.commands,[],'chỉ xem địa danh, không travel hay giao dịch');
});

for(const change of ['player','realm','zone'])test('refreshAll chuyển ngữ cảnh '+change+' qua worldMap.update thật',()=>{
  const f=fixture(),host=f.host();zoom(f);
  const before=host.writes,viewport=host.querySelector('.atlas-viewport'),transform=host.querySelector('.atlas-stage').style.transform;
  viewport.focus();
  if(change==='player')f.UI.session.playerId='player-b';else if(change==='realm')f.s.realm++;else f.s.zone=5;
  f.UI.wins.refreshAll();
  assert.equal(f.host(),host);assert.equal(host.writes,before+1);
  assert.equal(f.calls.render,1);assert.equal(f.calls.mount,1);assert.equal(f.document.activeElement,host.querySelector('.atlas-viewport'));
  if(change==='realm'){
    assert.equal(host.querySelector('.atlas-stage').style.transform,transform);assert.equal(host.dataset.world,'ha_gioi');
  }else assert.equal(host.dataset.atlasZoom,'1');
  assert.equal(host.dataset.atlasContext,[':'+f.UI.session.playerId,f.s.zone,f.s.realm,false,''].join('|'));
  if(change==='zone'){
    assert.equal(host.dataset.world,'linh_gioi');
    assert.ok(host.querySelector('[data-atlas-entry="province-5"]'));assert.equal(host.querySelector('[data-atlas-entry="province-0"]'),null);
  }
});

test('đổi tab rồi về map giữ camera; atlas mất hoặc chưa mount được dựng lại',()=>{
  const f=fixture();f.level(3);
  const transform=f.host().querySelector('.atlas-stage').style.transform;
  f.UI.tabState.world='shop';f.UI.wins.refreshAll();assert.equal(f.host(),null);assert.equal(f.w.tab,'shop');
  f.UI.tabState.world='map';f.UI.wins.refreshAll();
  assert.equal(f.calls.render,3);assert.equal(f.calls.mount,3);assert.equal(f.host().dataset.mounted,'true');
  assert.equal(f.host().dataset.atlasLevel,'3');assert.equal(f.host().querySelector('.atlas-stage').style.transform,transform);
  f.body.innerHTML='';f.UI.wins.refreshAll();assert.equal(f.calls.mount,4);
  delete f.host().dataset.mounted;f.UI.wins.refreshAll();assert.equal(f.calls.mount,5);
});

test('refreshAll vẫn render lại các cửa sổ khác',()=>{
  const f=fixture(),other={body:f.body,el:f.w.el,def:{id:'chat',render:()=>'<div class="messages"></div>'}};
  f.UI.wins.map.delete('world');f.UI.wins.map.set('chat',other);
  const before=f.body.writes;f.UI.wins.refreshAll();assert.equal(f.body.writes,before+1);assert.ok(f.body.querySelector('.messages'));
});
