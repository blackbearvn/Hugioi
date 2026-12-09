'use strict';
const H = require('../../engine/game.js');
const NOW = 1800000000000;
function make(branch = 'nho') {
    const body = ['kim_than', 'ba_the', 'huyen_anh', 'cuong_bao_chien_the'].includes(branch);
    const s = H.createCharacter({ name: 'Vân Hà', gender: 'nu', race: 'pham', age: 18, talent: { ngoTinh: 8 }, path: body ? 'the' : 'phap', branch: branch === 'nho' ? '' : branch }, NOW, () => .99);
    const g = new H.Game(s, () => .99);
    Object.assign(s, { realm: 2, stage: 1, learned: {}, activeManuals: [], equipment: [], bag: {}, stone: 1e12 });
    s.hp = g.stats().HP;
    s.mp = g.maxMp();
    return g;
}
function battle(g) {
    const e = { kind: 'monster', start: NOW, end: NOW + 600000, name: 'Yêu thú', text: '', choice: 0, cleared: false };
    g.s.exploration.active = e;
    const b = g.startBattle(e, g.s.lastUpdate);
    b.enemyHp = b.enemyMax = 1e8;
    return b;
}
function set(g, branch) { const s = H.ITEM_SYSTEM2.SETS.find(x => x.branchId === branch); g.s.equipment = s.equipmentCodes.map(c => c + '@1'); g.s.hp = g.stats().HP; g.s.mp = g.maxMp(); }
function book(g, index, sub = 4) { const k = 'BT-DL-' + String(index).padStart(3, '0') + (sub ? '@' + sub : ''); g.s.learned[k] = 1; g.s.activeManuals.push(k); return k; }
module.exports = { H, NOW, make, battle, set, book };
