// @ts-nocheck - shared pure item policy, consumed by engine and client.
import F from './formulas.js';
import BODY from './body.js';
import SYS from './item-system-2.js';
import COMBAT from './combat-attributes.js';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
const qualityIndex = x => clamp(x?.sub, 0, 4);
const potencyTable = SYS.POLICY?.qualityPotency || SYS.QUALITY_POTENCY;
const definitions = Object.fromEntries(SYS.AFFIXES.map(a => [a.id, a]));
const pct = value => (Math.round(value * 10000) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%';
const points = value => (Math.round(value * 10000) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' điểm phần trăm';
function branchId(state) {
    if (state?.path === 'kiem' || state?.path === 'dan')
        return state.path;
    if (state?.path === 'phap')
        return state.branch || 'nho';
    return state?.path === 'the' ? state.branch || '' : '';
}
const matchesBranch = (state, id) => branchId(state) === id;
function resonanceTier(state) {
    const realm = Math.max(0, Number(state?.realm) || 0);
    if (state?.path !== 'the')
        return Math.max(0, realm - 1);
    const index = BODY.SLOTS.indexOf(realm);
    return index > 0 ? BODY.SLOTS[index - 1] : 0;
}
const tierEligible = (state, x) => x.tier >= resonanceTier(state) && x.tier <= (state.realm || 0) + 1;
function affixOptions(x) {
    if (x?.kind !== 'EQ' || !x.system2)
        return [];
    return [x.system2.affix, x.system2.alternateAffix, x.system2.setId && COMBAT.AFFIXES[x.system2.slotRole]].filter(Boolean);
}
function affixOf(x) {
    const a = affixOptions(x)[x?.affixIndex || 0];
    return a ? { ...definitions[a.id], ...a } : null;
}
function value(x) {
    if (!x?.system2)
        return null;
    const base = F.price_ha(x.tier, 0), sub = qualityIndex(x);
    return x.kind === 'EQ' ? 3 * base * 2 ** sub
        : x.kind === 'PILL' ? base * potencyTable[sub] : F.price_ha(x.tier, sub);
}
function salePrice(x) {
    const v = value(x);
    return v == null ? null : v * (x.kind === 'PILL' ? .25 : .4);
}
const potency = (x, state) => potencyTable[qualityIndex(x)] * .5 ** Math.max(0, (state?.realm || 0) - x.tier);
function effectValue(e, x, state) {
    if (!Number.isFinite(e?.base))
        return Number(e?.value) || 0;
    return Math.min(e.cap ?? Infinity, e.base * potencyTable[qualityIndex(x)]) * .5 ** Math.max(0, (state?.realm || 0) - x.tier);
}
const emptyBonuses = () => ({ manualDamage: 0, controlDuration: 0, maxMp: 0, manualCost: 0,
    critDamage: 0, dodge: 0, crit: 0, penetration: 0, heal: 0, shieldGain: 0, alchemyChance: 0,
    controlResist: 0, reduction: 0, comboMultiplier: 0, lifesteal: 0, lowHpDamage: 0, comboChance: 0,
    damage: 0, damageTaken: 0, defense: 0, healingReceived: 0, manualCostIncrease: 0,
    accuracy: 0, critResist: 0, comboResist: 0, dotReduction: 0, mechanics: {}, sets: [] });
const fields = { manual_damage: 'manualDamage', control_duration: 'controlDuration', max_mp: 'maxMp',
    manual_cost: 'manualCost', crit_damage: 'critDamage', dodge: 'dodge', crit: 'crit',
    penetration: 'penetration', healing: 'heal', shield_gain: 'shieldGain', alchemy_chance: 'alchemyChance',
    control_resist: 'controlResist', damage_reduction: 'reduction', combo_multiplier: 'comboMultiplier',
    lifesteal: 'lifesteal', low_hp_damage: 'lowHpDamage', accuracy: 'accuracy', crit_resist: 'critResist', combo_resist: 'comboResist', combo_chance: 'comboChance' };
function addModifier(out, id, amount) {
    const key = fields[id.replace(/^aff_dao_/, '')];
    if (!key)
        return;
    if (key === 'reduction')
        out.reduction = 1 - (1 - out.reduction) * (1 - amount);
    else
        out[key] += amount;
}
function capBonuses(out) {
    out.maxMp = clamp(out.maxMp, 0, .10);
    out.heal = clamp(out.heal, 0, .30);
    out.manualCost = clamp(out.manualCost, 0, .20);
    out.reduction = clamp(out.reduction, 0, .15);
    out.penetration = clamp(out.penetration, 0, .14);
    out.damage = clamp(out.damage, -.9, .35);
    return out;
}
function equipmentBonuses(state, equippedItems) {
    const out = emptyBonuses(), worn = equippedItems.filter(Boolean);
    for (const x of worn) {
        if (!x.system2?.setId || !matchesBranch(state, x.system2.branchId) || !tierEligible(state, x))
            continue;
        const a = affixOf(x);
        if (a && x.sub + 1 >= (a.minQuality || 2))
            addModifier(out, a.id, a.value);
    }
    for (const set of SYS.SETS) {
        const roleMap = new Map();
        for (const x of worn.filter(x => x.system2?.setId === set.id)) {
            const old = roleMap.get(x.system2.slotRole);
            if (!old || (tierEligible(state, x) && !tierEligible(state, old)) ||
                (tierEligible(state, x) === tierEligible(state, old) && x.sub > old.sub))
                roleMap.set(x.system2.slotRole, x);
        }
        const selected = [...roleMap.values()], eligible = selected.filter(x => tierEligible(state, x));
        const matching = matchesBranch(state, set.branchId);
        const qualityCount = eligible.filter(x => x.sub >= 1).length;
        const info = { id: set.id, name: set.name, branchId: set.branchId, count: selected.length,
            eligibleCount: eligible.length, qualityCount, matching,
            active2: matching && eligible.length >= 2, active4: matching && qualityCount >= 4,
            bonuses: set.bonuses,
            pieces: set.equipmentCodes.map(code => {
                const definition = SYS.EQUIPMENT.find(x => x.code === code);
                const x = selected.find(x => x.code === code);
                return { code, name: definition?.name || code, slotRole: definition?.slotRole,
                    equipped: !!x, quality: x ? x.sub + 1 : 0, eligible: !!x && tierEligible(state, x) };
            }) };
        out.sets.push(info);
        if (info.active2) {
            for (const m of set.bonuses[0].modifiers || [])
                addModifier(out, m.affixId, m.value);
            out.comboChance += set.bonuses[0].parameters?.comboChanceBonus || 0;
        }
        if (info.active4)
            out.mechanics[set.branchId] = true;
    }
    return capBonuses(out);
}
function combineBonuses(base, extra = {}) {
    const out = { ...base, mechanics: { ...base.mechanics }, sets: base.sets };
    for (const key of Object.keys(emptyBonuses())) {
        if (key === 'mechanics' || key === 'sets')
            continue;
        if (key === 'reduction')
            out[key] = 1 - (1 - (base[key] || 0)) * (1 - (extra[key] || 0));
        else
            out[key] = (base[key] || 0) + (extra[key] || 0);
    }
    const pen = Math.min(.14, base.penetration || 0) + Math.min(.08, extra.penetration || 0);
    capBonuses(out);
    out.penetration = pen;
    return out;
}
function describePill(x, state = {}) {
    if (x?.kind !== 'PILL' || !x.system2)
        return null;
    const sy = x.system2, turns = sy.durationOwnActions || 3;
    const effects = (sy.effects || []).map(e => {
        const v = effectValue(e, x, state), p = pct(v), pp = points(v);
        switch (e.type) {
            case 'manual_cost_reduction': return (e.maxUses || 2) + ' ngoại tu kế tiếp giảm ' + p + ' tiêu hao linh lực';
            case 'periodic_restore_mp': return 'Hồi ' + p + ' linh lực tối đa mỗi lượt trong ' + (e.ticks || 3) + ' lượt kế tiếp';
            case 'restore_mp': return 'Hồi ngay ' + p + ' linh lực tối đa';
            case 'periodic_heal_hp': return 'Hồi ' + p + ' sinh lực tối đa mỗi lượt trong ' + (e.ticks || 3) + ' lượt kế tiếp';
            case 'heal_hp': return 'Hồi ngay ' + p + ' sinh lực tối đa' + (e.resultingHpCeiling ? ', không vượt ' + pct(e.resultingHpCeiling) + ' sinh lực' : '');
            case 'shield_hp': return 'Tạo khiên bằng ' + p + ' sinh lực tối đa trong ' + (e.durationOwnActions || 2) + ' lượt' + (e.requireHpAtMost ? ' nếu còn không quá ' + pct(e.requireHpAtMost) + ' sinh lực' : '');
            case 'crit_chance_bonus': return 'Bạo kích +' + pp;
            case 'dodge_chance_bonus': return 'Né tránh +' + pp;
            case 'penetration_bonus': return 'Xuyên phòng thủ +' + pp;
            case 'primary_damage_bonus': return 'Sát thương chính +' + p;
            case 'next_attack_manual_damage': return 'Ngoại tu công kích kế tiếp tăng ' + p + ' sát thương';
            case 'extra_damage_reduction': return 'Giảm sát thương bổ sung ' + p;
            case 'new_control_duration_reduction': return 'Giảm ' + p + ' thời gian khống chế mới';
            case 'control_resist_bonus': return 'Kháng choáng và đóng băng +' + pp;
            case 'dot_damage_reduction': return 'Giảm ' + p + ' sát thương định kỳ nhận vào';
            case 'lifesteal_bonus': return 'Hút máu +' + pp + '; tối đa hồi 2% sinh lực mỗi hành động';
            case 'guaranteed_followup': return 'Đòn công kích kế tiếp có một ảnh thân gây ' + p + ' sát thương đòn thường; không chồng ảnh thân';
            case 'craft_success_bonus': return (e.maxJobs || 3) + ' mẻ kế tiếp tăng ' + pp + ' xác suất thành đan; hết sau 1 giờ';
            case 'cleanse_one': return 'Giải một trạng thái theo thứ tự đóng băng, choáng, chảy máu';
            case 'cleanse_status': return 'Giải chảy máu hiện có';
            default: return '';
        }
    }).filter(Boolean);
    const drawbacks = (sy.negativeEffects || []).map(e => {
        const p = pct(Math.abs(e.value || 0));
        switch (e.type) {
            case 'manual_damage_bonus': return 'Sát thương ngoại tu công kích giảm ' + p;
            case 'primary_damage_bonus': return 'Sát thương chính giảm ' + p;
            case 'defense_bonus': return 'Phòng thủ giảm ' + p;
            case 'crit_chance_bonus': return 'Bạo kích giảm ' + points(Math.abs(e.value));
            case 'crit_damage_multiplier_bonus': return 'Hệ số sát thương bạo kích giảm ' + Math.abs(e.value).toLocaleString('vi-VN') + ' lần';
            case 'received_healing_bonus': return 'Hiệu lực hồi sinh lực nhận vào giảm ' + p;
            case 'manual_cost_increase': return 'Ngoại tu tốn thêm ' + p + ' linh lực';
            case 'next_attack_manual_cost_increase': return 'Ngoại tu được tăng lực tốn thêm ' + p + ' linh lực';
            case 'direct_damage_taken_bonus': return 'Sát thương trực tiếp nhận vào tăng ' + p;
            case 'hp_cost_pct': return 'Trả ' + p + ' sinh lực tối đa; chỉ dùng khi trên ' + pct(e.requireHpAbove || .35) + ' sinh lực';
            case 'supported_batch_fee_markup': return 'Phí lò các mẻ được hỗ trợ tăng ' + p;
            default: return '';
        }
    }).filter(Boolean);
    if (x.code === 'PILL-DL-024')
        drawbacks.push('Chỉ dùng khi sinh lực không quá 40%; không hồi vượt 50%');
    return { effects, drawbacks, summary: effects.join(' · '), group: sy.group, durationOwnActions: sy.durationOwnActions,
        durationSeconds: sy.durationSeconds, branchId: sy.branchId, matches: matchesBranch(state, sy.branchId),
        cooldownTurns: 5, cooldownSeconds: 30, limitPerBattle: 2, limitPerMinute: 2,
        duration: turns, lore: x.lore || x.desc || '' };
}
const API = { branchId, matchesBranch, resonanceTier, tierEligible, affixOf, affixOptions, value, salePrice, potency,
    effectValue, emptyBonuses, equipmentBonuses, combineBonuses, describePill, pct, points };
export default API;
export { API as 'module.exports' };
