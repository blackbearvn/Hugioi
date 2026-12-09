'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../engine/game.js');

const file = path.join(__dirname, '..', 'client/ui/world-atlas-data.js');
function atlas() {
  assert.ok(fs.existsSync(file), 'the standalone geographic atlas must exist');
  return require(file);
}
const worldOf = realm => realm < 5 ? 'ha_gioi' : realm < 9 ? 'linh_gioi' : 'tien_gioi';
const routes = new Set(['combat', 'world:dungeons', 'world:shop', 'world:auction',
  'sect:hub', 'sect:missions', 'sect:library', 'sect:shop', 'sect:work', 'sect:factions',
  'craft:dan', 'craft:khi', 'craft:dien', 'character:roots', 'quest:board']);

// Break: a wrong coordinate system or omitted zone leaves the map and travel directory out of sync.
test('atlas provinces cover every actual zone in the shared cartographic coordinate system', () => {
  const a = atlas();
  assert.equal(a.width, 1200);
  assert.equal(a.height, 800);
  assert.deepEqual(a.worlds.map(w => [w.id, w.name]), [
    ['ha_gioi', 'Hạ Giới'], ['linh_gioi', 'Linh Giới'], ['tien_gioi', 'Tiên Giới']
  ]);
  const centers = [[285, 590], [1040, 615], [265, 175], [635, 330], [1000, 205],
    [365, 535], [350, 330], [600, 145], [1040, 350],
    [245, 480], [930, 510], [255, 165], [600, 340], [990, 180]];
  assert.deepEqual(a.provinces.map(p => p.zone).sort((x, y) => x - y), H.ZONES.map(z => z.id));
  for (const z of H.ZONES) {
    const p = a.get('province-' + z.id);
    assert.ok(p, z.name + ' needs a province');
    assert.equal(p.level, 1);
    assert.equal(p.kind, 'province');
    assert.equal(p.world, worldOf(z.realm));
    assert.deepEqual([p.x, p.y], centers[z.id]);
    assert.notEqual(p.name, z.name, 'the province label must describe a larger geographic region');
    assert.ok(p.description.includes(z.name), 'province description must identify its real travel zone');
    assert.equal(a.provinceOf(p.id), p);
  }
});

// Break: cross-world filtering would expose future-world places on the player's current map.
test('layer queries contain only the requested world and semantic zoom level', () => {
  const a = atlas();
  const all = [...a.provinces, ...a.places];
  for (const world of ['ha_gioi', 'linh_gioi', 'tien_gioi']) {
    for (const level of [1, 2, 3]) {
      const result = a.entries(world, level);
      assert.ok(result.length, world + ' / ' + level);
      assert.ok(result.every(p => p.world === world && p.level === level));
      for (const p of all) assert.equal(result.includes(p), p.world === world && p.level === level, p.id);
    }
  }
  for (const [world, level] of [['unknown', 1], [null, 2], ['ha_gioi', 0],
    ['ha_gioi', 4], ['ha_gioi', '1'], ['ha_gioi', undefined]]) {
    assert.deepEqual(a.entries(world, level), []);
  }
});

// Break: an invalid parent or mismatched zone makes drill-down show a different destination.
test('every geographic place resolves through a valid same-province hierarchy', () => {
  const a = atlas();
  const all = [...a.provinces, ...a.places];
  assert.equal(new Set(all.map(p => p.id)).size, all.length, 'all map IDs must be unique');
  for (const p of all) {
    assert.equal(a.get(p.id), p);
    assert.match(p.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(typeof p.name === 'string' && p.name.trim(), p.id);
    assert.ok(typeof p.description === 'string' && p.description.trim(), p.id);
    assert.ok(H.ZONES.some(z => z.id === p.zone), p.id);
  }
  for (const p of a.places) {
    assert.ok(p.level === 2 || p.level === 3, p.id);
    const province = a.get('province-' + p.zone), parent = a.get(p.parent);
    assert.ok(parent, p.id + ' has no parent');
    assert.equal(parent.zone, p.zone, p.id);
    assert.equal(parent.world, p.world, p.id);
    assert.equal(province.world, p.world, p.id);
    assert.equal(a.provinceOf(p.id), province, p.id);
    if (p.level === 2) assert.equal(parent, province, p.id);
    else assert.ok(parent.level === 1 || parent.level === 2, p.id);
  }
  for (const p of a.provinces) {
    assert.ok(a.places.some(child => child.zone === p.zone && child.level === 2), p.id + ' needs organizations');
    assert.ok(a.places.some(child => child.zone === p.zone && child.level === 3), p.id + ' needs local geography');
  }
  for (const id of ['missing', '', 'toString', '__proto__', null, undefined, 0, {}]) {
    assert.equal(a.get(id), null);
    assert.equal(a.provinceOf(id), null);
  }
});

// Break: copying a real sect into higher worlds would imply several playable sect homes.
test('actual sect homes exist once in Hạ Giới and private interiors retain that sect identity', () => {
  const a = atlas();
  for (const sect of H.SECTS) {
    const homes = a.places.filter(p => p.level === 2 && p.sectId === sect.id);
    assert.equal(homes.length, 1, sect.id);
    const home = homes[0];
    assert.equal(home.world, 'ha_gioi');
    assert.equal(home.name, sect.name);
    assert.equal(home.kind, 'sect');
    assert.equal(home.route, 'sect:hub');
    const interiors = a.places.filter(p => p.parent === home.id);
    assert.ok(interiors.some(p => p.kind === 'gate'), sect.id + ' needs a gate');
    assert.ok(interiors.some(p => p.kind === 'hall'), sect.id + ' needs an interior hall');
    assert.ok(interiors.some(p => p.kind === 'library'), sect.id + ' needs a library');
    for (const p of interiors) assert.equal(p.sectId, sect.id, p.id);
  }
  for (const p of a.places) {
    if (p.sectId !== undefined) {
      assert.ok(H.SECTS.some(s => s.id === p.sectId), p.id);
      assert.equal(p.world, 'ha_gioi', p.id);
    }
    if (p.level === 3 && p.route?.startsWith('sect:')) {
      const parent = a.get(p.parent);
      assert.equal(parent.kind, 'sect', p.id);
      assert.ok(parent.sectId, p.id);
      assert.equal(p.sectId, parent.sectId, p.id);
    }
    if (p.world !== 'ha_gioi') {
      assert.equal(p.sectId, undefined, p.id);
      assert.ok(!p.route?.startsWith('sect:'), p.id);
    }
  }
});

// Break: treating a dungeon's containing province as its entry requirement changes real unlocks.
test('all actual dungeons retain their IDs and exact minimum realm in the matching world', () => {
  const a = atlas();
  const linked = a.places.filter(p => p.dungeonId !== undefined);
  assert.deepEqual(linked.map(p => p.dungeonId).sort(), H.DUNGEONS.map(d => d.id).sort());
  for (const dungeon of H.DUNGEONS) {
    const p = linked.find(entry => entry.dungeonId === dungeon.id);
    const provinceZone = H.ZONES.find(z => z.id === p.zone);
    assert.equal(p.level, 2, dungeon.id);
    assert.equal(p.kind, 'dungeon', dungeon.id);
    assert.equal(p.name, dungeon.name, dungeon.id);
    assert.equal(p.world, worldOf(dungeon.realm), dungeon.id);
    assert.equal(p.realm ?? provinceZone.realm, dungeon.realm, dungeon.id);
    assert.equal(p.route, 'world:dungeons', dungeon.id);
  }
});

// Break: leaving one realm as another's renamed node list would remove the requested geographic detail.
test('every world has sects, clan groups, cities and distinct local terrain', () => {
  const a = atlas();
  for (const world of ['ha_gioi', 'linh_gioi', 'tien_gioi']) {
    const organizations = a.entries(world, 2), local = a.entries(world, 3);
    for (const kind of ['sect', 'clan', 'city']) {
      assert.ok(organizations.some(p => p.kind === kind), world + ' needs ' + kind);
    }
    for (const kind of ['gate', 'hall', 'library', 'town', 'forest', 'desert', 'river', 'lake', 'field']) {
      assert.ok(local.some(p => p.kind === kind), world + ' needs ' + kind);
    }
    const names = [...organizations, ...local].map(p => p.name);
    assert.equal(new Set(names).size, names.length, world + ' repeats a place label');
  }
});

test('shops and auction venues are unique map markets in every world', () => {
  const a = atlas();
  const venues = a.places.filter(p => ['world:shop', 'world:auction'].includes(p.route));
  assert.ok(venues.length >= 14, 'each province has a named trade venue');
  assert.equal(new Set(venues.map(p => p.name)).size, venues.length);
  for (const world of a.worlds) for (const route of ['world:shop', 'world:auction']) {
    const places = venues.filter(p => p.world === world.id && p.route === route);
    assert.ok(places.length, world.name + ' needs ' + route);
    for (const p of places) {
      assert.equal(p.kind, 'market', p.id);
      assert.equal(p.zone, a.provinceOf(p.id).zone, p.id);
      assert.match(p.description, /Tàng Bảo Các|đấu giá|thương nhân|Thương Hội/i, p.id);
    }
  }
});

// Break: off-province or crowded markers no longer match the art and become unreadable when zoomed.
test('authored markers cover their province terrain with readable spacing between peers', () => {
  const a = atlas();
  for (const p of a.places) {
    const province = a.provinceOf(p.id);
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), p.id);
    assert.ok(p.x >= 0 && p.x <= a.width && p.y >= 0 && p.y <= a.height, p.id);
    assert.ok(Math.abs(p.x - province.x) <= 300, p.id + ' leaves its province horizontally');
    assert.ok(Math.abs(p.y - province.y) <= 240, p.id + ' leaves its province vertically');
  }
  for (const world of a.worlds) for (const level of [2, 3]) {
    const peers = a.entries(world.id, level);
    for (let i = 0; i < peers.length; i++) for (let j = i + 1; j < peers.length; j++) {
      const p = peers[i], q = peers[j];
      assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 60, p.id + ' crowds ' + q.id);
    }
  }
});

test('every province has named mountain summits on its local geography layer', () => {
  const a=atlas();
  for(const province of a.provinces){
    const peaks=a.entries(province.world,3).filter(p=>p.zone===province.zone&&p.kind==='peak');
    assert.ok(peaks.length>=2,province.name+' needs distinct mountain summits');
    for(const peak of peaks){
      assert.equal(a.provinceOf(peak.id),province);
      assert.equal(peak.route,undefined,'a summit is a geographic landmark');
      assert.equal(peak.dungeonId,undefined,'a summit must not invent a dungeon');
    }
  }
  for(const id of ['peak-van-kiem','peak-thien-tru','peak-thai-at','peak-hong-mong'])assert.equal(a.get(id)?.kind,'peak',id);
});

// Break: an invented action or a private shortcut on lore would advertise nonexistent gameplay.
test('shortcuts use existing UI routes while lore adds no gameplay commands or rewards', () => {
  const a = atlas();
  const fields = new Set(['id', 'name', 'world', 'zone', 'level', 'kind', 'x', 'y', 'description',
    'parent', 'sectId', 'dungeonId', 'route', 'realm', 'questLoc']);
  for (const p of [...a.provinces, ...a.places]) {
    for (const key of Object.keys(p)) assert.ok(fields.has(key), p.id + ' has unsupported gameplay field ' + key);
    if (p.route !== undefined) assert.ok(routes.has(p.route), p.id + ': ' + p.route);
    if (p.route?.startsWith('sect:')) assert.ok(H.SECTS.some(s => s.id === p.sectId), p.id);
    if (p.kind === 'clan' || (p.kind === 'sect' && !p.sectId) || (p.kind === 'dungeon' && !p.dungeonId)) {
      assert.equal(p.route, undefined, p.id + ' is browse-only lore');
    }
    if (p.realm !== undefined) assert.ok(Number.isInteger(p.realm) && p.realm >= 0 && p.realm <= 13, p.id);
  }
});

// Break: a consumer mutating a selected entry would corrupt later map renders for that player.
test('lookups and layer results expose an immutable catalog', () => {
  const a = atlas();
  const province = a.get('province-0'), originalName = province.name;
  assert.ok(Object.isFrozen(a));
  for (const list of [a.worlds, a.provinces, a.places, a.entries('ha_gioi', 2), a.entries('unknown', 3)]) {
    assert.ok(Object.isFrozen(list));
    assert.throws(() => list.push({}), TypeError);
    for (const p of list) assert.ok(Object.isFrozen(p), p.id);
  }
  assert.throws(() => { province.name = 'changed'; }, TypeError);
  assert.equal(a.get('province-0').name, originalName);
  assert.equal(a.provinceOf('sect-thanhvan-library'), province);
});

// Break: a classic-script-only global or an engine dependency would prevent independent loading.
test('the browser and CommonJS exports provide the same standalone geographic directory', () => {
  const a = atlas(), browser = {};
  const before = JSON.stringify({ zones: H.ZONES, sects: H.SECTS, dungeons: H.DUNGEONS });
  vm.runInNewContext(require('./helpers/client-source.js').clientSource(file), { window: browser }, { filename: file });
  const b = browser.HU_WORLD_ATLAS;
  assert.ok(b);
  assert.equal(b.width, 1200);
  assert.equal(b.height, 800);
  assert.equal(JSON.stringify(b.worlds), JSON.stringify(a.worlds));
  assert.equal(JSON.stringify(b.entries('ha_gioi', 2)), JSON.stringify(a.entries('ha_gioi', 2)));
  assert.equal(b.provinceOf('sect-thanhvan-library').id, 'province-0');
  assert.equal(b.get('unknown'), null);
  assert.equal(JSON.stringify({ zones: H.ZONES, sects: H.SECTS, dungeons: H.DUNGEONS }), before);
});
