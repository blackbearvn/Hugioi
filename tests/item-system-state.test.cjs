'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { H, NOW, make, battle, book } = require('./helpers/item-system.cjs');
test('offline advance and load never replay a pending combat healing tick', () => {
    const g = make('dan'), b = battle(g);
    g.s.hp = b.itemSystem.hp * .2;
    g.add('PILL-DL-007');
    g.battleUseItem(b, 'PILL-DL-007');
    g.itemActionEnd(b, { action: 'item' }, NOW);
    const hp = g.s.hp, lastTick = b.itemSystem.tonic.lastTick;
    g.advance(NOW + 3600000, true);
    assert.equal(g.s.hp, hp);
    assert.equal(b.itemSystem.tonic.lastTick, lastTick);
    const loaded = new H.Game(H.normalize(JSON.parse(JSON.stringify(g.s)), NOW + 3600000), () => .99), saved = loaded.s.exploration.active.battle;
    assert.equal(loaded.s.hp, hp);
    assert.equal(saved.itemSystem.tonic.lastTick, lastTick);
    loaded.itemActionStart(saved, NOW + 3600000);
    assert.ok(loaded.s.hp > hp);
    const once = loaded.s.hp;
    loaded.itemActionStart(saved, NOW + 3600000);
    assert.equal(loaded.s.hp, once);
});
test('expired preparation cannot return when a save is reloaded', () => {
    const g = make('kiem');
    g.add('PILL-DL-004');
    g.use({ code: 'PILL-DL-004' }, NOW);
    const s = H.normalize(JSON.parse(JSON.stringify(g.s)), NOW + 61000);
    assert.equal(s.itemSystem.prepared, null);
    assert.equal(s.itemSystem.lastDose.at, NOW);
});
test('realtime ultimate, medication downside and charges retain exact clocks across save', () => {
    const g = make(), key = book(g, 1);
    g.s.zone = 2;
    g.castManual({ code: key, skillIndex: 4 }, NOW);
    const raw = JSON.parse(JSON.stringify(g.s)), loaded = new H.Game(H.normalize(raw, NOW), () => .99);
    assert.equal(loaded.s.itemSystem.realtime.ultimateUsed, true);
    assert.equal(loaded.s.itemSystem.realtime.action, g.s.itemSystem.realtime.action);
    assert.equal(loaded.manualSkillStatus(key, 4).used, true);
});
test('every new pill executes its declarative branch effect instead of a legacy enum', () => {
    for (const definition of H.ITEM_SYSTEM2.PILLS) {
        const meta = definition.system2, g = make(meta.branchId), key = definition.code + '@4';
        g.add(key);
        g.s.hp = g.stats().HP * (definition.code === 'PILL-DL-022' ? .5 : .3);
        g.s.mp = g.maxMp() * .2;
        if (meta.group === 'alchemy_preparation') {
            g.use({ code: key }, NOW);
            assert.equal(g.alchemyPreparation(NOW).charges, 3);
        }
        else {
            const b = battle(g);
            g.battleUseItem(b, key);
            assert.equal(b.itemSystem.tonic.code, key);
            assert.ok(Number.isFinite(g.s.hp) && g.s.hp > 0);
            assert.ok(Number.isFinite(g.s.mp));
        }
        assert.equal(g.count(key), 0);
        assert.equal(g.s.permanent, 0);
        assert.equal(g.s.buffs.some(x => x.type === 'attack'), false);
    }
});
