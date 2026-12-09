// @ts-nocheck
/* Bounded save schema for item-system effects. No timers or procs run on load. */
import D from '../../data/catalog.js';
const obj = x => x && typeof x === 'object' && !Array.isArray(x);
const n = (x, max = 1e100, min = 0) => Number.isFinite(x) ? Math.max(min, Math.min(max, x)) : 0;
const text = x => typeof x === 'string' ? x.slice(0, 100) : '';
const defaults = () => ({ version: 1, battleSerial: 0, enlightened: {}, prepared: null, alchemyBoost: null, doseHistory: [], lastDose: null, realtime: null });
const dose = x => obj(x) ? { at: n(x.at, 1e16), battleId: text(x.battleId), action: n(x.action, 1e7) } : null;
function tonic(x) { if (!obj(x) || D.item(x.code)?.kind !== 'PILL' || !D.item(x.code).system2)
    return null; return { code: x.code, start: n(x.start, 1e7), lastTick: n(x.lastTick, 1e7, -1), uses: n(x.uses, 2), followup: !!x.followup, attackBoost: !!x.attackBoost, at: n(x.at, 1e16), expires: n(x.expires, 1e16), hp: n(x.hp), mp: n(x.mp), heal: n(x.heal, 100), hpRatio: n(x.hpRatio, 1) }; }
const NUMS = ['shadowPermissionEnd', 'baHits', 'healingPenaltyStart', 'startHpRatio', 'discountAt', 'doses', 'kimGuard', 'action', 'at', 'hp', 'mp', 'heal', 'vanMach', 'marks', 'markEnd', 'stored', 'chain', 'readyEnd', 'baPen', 'shadowEnd', 'shadowReadyAt', 'pairAt', 'pairCount', 'pairLastAt', 'lastDefense', 'lastOffense', 'nextDamage', 'nextDamageEnd', 'mpLockEnd', 'defensePenaltyEnd', 'healingPenaltyEnd', 'immortalEnd', 'nonAttackEnd', 'firstAttack', 'skillPatternCount', 'costDiscount', 'ultimateUsed', 'lowTriggered', 'dodgeAt', 'lifestealUsed', 'overhealUsed', 'target'];
const SENTINELS = new Set(['shadowPermissionEnd', 'discountAt', 'mpLockEnd', 'defensePenaltyEnd', 'healingPenaltyEnd', 'immortalEnd', 'nonAttackEnd', 'pairAt', 'pairLastAt', 'lastDefense', 'lastOffense', 'dodgeAt']);
function normalizeBattle(x, now = 0) {
    if (!obj(x))
        return null;
    const out = { id: text(x.id), tonic: tonic(x.tonic), shields: [], buffs: [], hots: [] };
    for (const k of NUMS)
        out[k] = x[k] === undefined ? (SENTINELS.has(k) ? -10 : 0) : n(x[k], ['hp', 'mp', 'stored'].includes(k) ? 1e100 : 1e16, SENTINELS.has(k) ? -10 : 0);
    const caps = { vanMach: 2, marks: 2, chain: 2, doses: 2, pairCount: 5, baPen: .24, costDiscount: .15, nextDamage: .35, startHpRatio: 1, lifestealUsed: out.hp * .02, overhealUsed: out.hp * .04, stored: out.hp * .08 };
    for (const [k, max] of Object.entries(caps))
        out[k] = Math.min(max, out[k]);
    out.ultimateUsed = !!x.ultimateUsed;
    out.lowTriggered = !!x.lowTriggered;
    out.lastSkill = typeof x.lastSkill === 'string' ? x.lastSkill.slice(0, 100) : '';
    out.pairKind = ['attack', 'defense'].includes(x.pairKind) ? x.pairKind : '';
    if (Array.isArray(x.shields))
        out.shields = x.shields.filter(obj).slice(0, 16).map(y => ({ source: text(y.source), amount: n(y.amount), end: n(y.end, 1e7) }));
    const fields = new Set(['defense', 'dodge', 'damage', 'lifesteal', 'controlResist', 'controlDuration', 'dotReduction', 'reduction']);
    if (Array.isArray(x.buffs))
        out.buffs = x.buffs.filter(y => obj(y) && fields.has(y.stat)).slice(0, 24).map(y => ({ stat: y.stat, value: n(y.value, 1, -1), end: n(y.end, 1e7) }));
    if (Array.isArray(x.hots))
        out.hots = x.hots.filter(obj).slice(0, 8).map(y => ({ amount: n(y.amount), remaining: n(y.remaining, 3), next: n(y.next, 1e7) }));
    return out;
}
function normalize(raw, now = 0) {
    const out = defaults();
    if (!obj(raw))
        return out;
    out.battleSerial = n(raw.battleSerial, 1e12);
    if (obj(raw.enlightened))
        for (const k of Object.keys(raw.enlightened).slice(0, 16))
            if (D.item(k)?.system2?.school === 'ngoai' && raw.enlightened[k] === true)
                out.enlightened[D.item(k).code] = true;
    const p = tonic(raw.prepared);
    if (p && p.expires > now && p.expires <= now + 60000)
        out.prepared = p;
    const a = raw.alchemyBoost;
    if (obj(a) && n(a.charges, 3) > 0 && a.end > now)
        out.alchemyBoost = { charges: Math.floor(n(a.charges, 3)), bonus: n(a.bonus, .06), feeMarkup: .25, end: n(a.end, now + 3600000) };
    if (Array.isArray(raw.doseHistory))
        out.doseHistory = raw.doseHistory.map(dose).filter(x => x && x.at >= now - 60000 && x.at <= now).slice(-2);
    out.lastDose = dose(raw.lastDose);
    out.realtime = normalizeBattle(raw.realtime, now);
    return out;
}
const API = { defaults, normalize, normalizeBattle };
export default API;
export { API as 'module.exports' };
