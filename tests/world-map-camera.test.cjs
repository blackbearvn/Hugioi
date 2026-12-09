'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = path.join(__dirname, '../client/ui/world-map-camera.js');
// A missing camera is the missing feature, rather than a failed import hiding assertions.
const C = fs.existsSync(source) ? require(source) : {};

test('zoom reveals geographic layers at the requested map scales', () => {
  assert.equal(typeof C.level, 'function', 'the map needs semantic zoom levels');
  for (const [zoom, want] of [[1,1],[1.64,1],[1.65,2],[2,2],[2.54,2],[2.55,3],[3,3]])
    assert.equal(C.level(zoom), want);
});

test('zoom keeps the map coordinate under a pointer fixed', () => {
  assert.equal(typeof C.zoomAt, 'function', 'pointer-anchored zoom is required');
  const next = C.zoomAt({ x:600, y:400, zoom:1 }, 2, 1200, 800, { x:300, y:200 });
  assert.deepEqual(next, { x:450, y:300, zoom:2 });
  assert.deepEqual(C.project(next, {x:300,y:200}, 1200,800), {x:300,y:200});
  assert.deepEqual(C.zoomAt(next, 1,1200,800,{x:300,y:200}), {x:600,y:400,zoom:1});
});

test('drag pans geographic coordinates and stops at the coast of the map frame', () => {
  assert.equal(typeof C.pan, 'function', 'drag must move the camera');
  assert.deepEqual(C.pan({x:600,y:400,zoom:2},100,60,1200,800),{x:550,y:370,zoom:2});
  assert.deepEqual(C.pan({x:600,y:400,zoom:2},10000,-10000,1200,800),{x:300,y:600,zoom:2});
  assert.deepEqual(C.pan({x:600,y:400,zoom:1},100,100,1200,800),{x:600,y:400,zoom:1});
});

test('mobile projection keeps geography proportions instead of rearranging locations', () => {
  assert.equal(typeof C.project, 'function', 'the atlas needs one shared projection');
  assert.deepEqual(C.project({x:600,y:400,zoom:1},{x:600,y:400},360,300),{x:180,y:150});
  assert.deepEqual(C.project({x:600,y:400,zoom:1},{x:300,y:200},360,300),{x:67.5,y:75});
  assert.deepEqual(C.focus({x:300,y:200},3,360,300),{x:300,y:200,zoom:3});
});

test('fullscreen projection fills portrait and landscape viewports and supports panning at overview',()=>{
  for(const [width,height]of [[390,844],[844,390],[1366,900]]){
    const view={x:600,y:400,zoom:1},t=C.transform(view,width,height);
    assert.ok(t.scale*C.width>=width&&t.scale*C.height>=height,'terrain must cover the viewport without letterboxing');
    const a=C.project(view,{x:600,y:400},width,height),b=C.project(view,{x:650,y:450},width,height);
    assert.ok(Math.abs((b.x-a.x)-(b.y-a.y))<1e-9,'map geometry must stay proportional');
  }
  assert.notEqual(C.pan({x:600,y:400,zoom:1},60,0,390,844).x,600,'portrait overview can pan to neighboring provinces');
});

test('camera resize clamps the view and malformed zoom values remain finite', () => {
  assert.equal(typeof C.constrain, 'function', 'camera bounds must survive resize');
  assert.deepEqual(C.constrain({x:1000,y:-20,zoom:7},1200,800),{x:1000,y:800/6,zoom:3});
  assert.deepEqual(C.constrain({x:NaN,y:Infinity,zoom:-5},0,0),{x:600,y:400,zoom:1});
  const original={x:600,y:400,zoom:2};
  C.zoomAt(original,3,360,300,{x:100,y:100});
  assert.deepEqual(original,{x:600,y:400,zoom:2},'browsing helpers must not mutate their input');
});
