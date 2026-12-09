/* Pure opposing-stat policy shared by live combat, dungeon snapshots and CP. */
const clamp = (value, cap) => Math.max(0, Math.min(cap, Number(value) || 0));
const CAPS = Object.freeze({ accuracy: .20, critResist: .30, comboResist: .20, comboChance: .40, comboMultiplier: .75 });
const DEFAULT_COMBO = .35;
const AFFIXES = Object.freeze({
    weapon: Object.freeze({ id: 'aff_dao_accuracy', label: 'Chính xác', value: .02, minQuality: 2, unit: 'ratio', rule: 'Giảm né tránh của đối thủ theo điểm phần trăm; tối đa 20% chính xác.' }),
    armor: Object.freeze({ id: 'aff_dao_crit_resist', label: 'Kháng bạo', value: .04, minQuality: 2, unit: 'ratio', rule: 'Giảm tỷ lệ bạo kích của đối thủ theo điểm phần trăm; tối đa 30%.' }),
    accessory: Object.freeze({ id: 'aff_dao_combo_resist', label: 'Kháng liên kích', value: .06, minQuality: 2, unit: 'ratio', rule: 'Giảm xác suất liên kích tự nhiên; không giảm ảnh thân được bảo đảm. Tối đa 20%.' }),
    artifact: Object.freeze({ id: 'aff_dao_combo_chance', label: 'Tỷ lệ liên kích', value: .04, minQuality: 2, unit: 'ratio', rule: 'Tối đa một liên kích sau đòn chính trúng; không bạo kích, hút máu hay tạo kích hoạt tiếp. Tỷ lệ tối đa 40%.' })
});
function derive(traits = {}, bonuses = {}) {
    return {
        ACCURACY: clamp(bonuses.accuracy, CAPS.accuracy),
        CRIT_RESIST: clamp(bonuses.critResist, CAPS.critResist),
        COMBO_RESIST: clamp(bonuses.comboResist, CAPS.comboResist),
        COMBO_CHANCE: clamp((traits.comboChance || 0) + (bonuses.comboChance || 0), CAPS.comboChance),
        COMBO_DMG: clamp((traits.comboMultiplier || DEFAULT_COMBO) + (bonuses.comboMultiplier || 0), CAPS.comboMultiplier)
    };
}
function rates(attacker = {}, defender = {}, bonus = {}) {
    return {
        dodge: Math.max(0, clamp((defender.DODGE ?? defender.dodge ?? 0) + (bonus.dodge || 0), .6) - clamp(attacker.ACCURACY, CAPS.accuracy)),
        crit: Math.max(0, clamp((attacker.CRIT ?? attacker.crit ?? 0) + (bonus.crit || 0), .75) - clamp(defender.CRIT_RESIST, CAPS.critResist)),
        combo: Math.max(0, clamp(attacker.COMBO_CHANCE, CAPS.comboChance) - clamp(defender.COMBO_RESIST, CAPS.comboResist))
    };
}
function powerFactor(st) {
    const critical = 1 + clamp(st.CRIT, .75) * Math.max(0, (st.CRIT_DMG || 1.5) - 1);
    const combo = clamp(st.COMBO_CHANCE, CAPS.comboChance) * clamp(st.COMBO_DMG ?? DEFAULT_COMBO, CAPS.comboMultiplier);
    const accuracy = (1 - Math.max(0, .15 - clamp(st.ACCURACY, CAPS.accuracy))) / .85;
    const incoming = 1 + Math.max(0, .25 - clamp(st.CRIT_RESIST, CAPS.critResist)) * .5 + Math.max(0, .20 - clamp(st.COMBO_RESIST, CAPS.comboResist)) * .45;
    return Math.sqrt((critical + combo) / critical * accuracy * (1 + .25 * .5 + .20 * .45) / incoming);
}
const enemy = kind => ({ COMBO_CHANCE: ({ 'tinh anh': .08, boss: .12, 'boss kiếp': .16 })[kind] || 0, COMBO_DMG: DEFAULT_COMBO });
const API = { CAPS, DEFAULT_COMBO, AFFIXES, derive, rates, powerFactor, enemy };
export default API;
export { API as 'module.exports' };
