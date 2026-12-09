/* Hồ sơ trang bị NPC thuần dữ liệu: cùng công thức nền, cấp bậc và phẩm chất của game.
   Không đọc đồ, cảnh giới hay thuộc tính trang bị trong payload/bản lưu người chơi. */
import DATA from '../data/npc-equipment.js';
import F from '../data/formulas.js';
import SCHEMA from '../data/schema.js';

/** @type {{stats: (realm: number, stage: number) => {HP: number, ATK: number, DEF: number, SPD: number}, combat_power: (hp: number, atk: number, def: number) => number}} */
const formulas = /** @type {any} */ (F);

const KEYS = ['HP', 'ATK', 'DEF', 'SPD'];
const PART = {
  weapon: { HP: .008, ATK: .065, DEF: .005, SPD: .002 },
  armor: { HP: .06, ATK: .004, DEF: .06, SPD: .001 },
  jewel: { HP: .02, ATK: .018, DEF: .02, SPD: .003 },
  treasure: { HP: .03, ATK: .025, DEF: .03, SPD: .004 }
};
const blank = () => ({ HP: 0, ATK: 0, DEF: 0, SPD: 0 });
const round = (key, n) => key === 'SPD' ? Math.round(n * 100) / 100 : Math.round(n);
const matches = (chain, when) => when.pick ? chain?.picks?.[when.pick] === when.option : !!chain?.done?.[when.done];
function definition(id, chain) {
  if (!Object.hasOwn(DATA.SETS, id)) return null;
  const base = DATA.SETS[id], active = (DATA.VARIANTS[id] || []).filter(v => matches(chain, v.when));
  const result = { ...base, note: '', pieces: base.pieces.map(p => ({ ...p })) };
  for (const v of active) {
    if (v.name) result.name = v.name;
    if (v.style) result.style = v.style;
    if (v.summary) result.summary = v.summary;
    result.note = v.note;
    result.pieces = result.pieces.map(p => ({ ...p, ...v.pieces.find(x => x.slot === p.slot) }));
  }
  return result;
}
/* Các slot tùy chọn phục vụ mô phỏng/thử đồ NPC; chỉ những slot có thật được tính một lần. */
function loadout(id, chain = null, slots = DATA.SLOTS.map(s => s.id)) {
  const set = definition(id, chain);
  if (!set) return null;
  const style = DATA.STYLES[set.style], initial = formulas.stats(set.realm, set.stage - 1), base = blank(), selected = new Set(slots);
  for (const key of KEYS) base[key] = round(key, initial[key]);
  const rank = SCHEMA.rankForTier(set.realm), flat = blank();
  const pieces = set.pieces.filter(p => selected.has(p.slot)).map(p => {
    const stats = blank(), mult = 2 ** (p.quality - 1);
    for (const key of KEYS) {
      const value = round(key, base[key] * PART[p.slot][key] * style.weights[key] * mult);
      stats[key] = key === 'SPD' ? value : Math.max(1, value);
      flat[key] += stats[key];
    }
    return { ...p, code: 'NPC-EQ-' + id + '-' + p.slot, owner: id, kind: 'EQ', rank,
      tier: set.realm, sub: p.quality - 1, qualityLabel: SCHEMA.qualityLabel(p.quality), stats };
  });
  const bonuses = [{ count: 2, active: pieces.length >= 2, stats: { ...style.two } },
    { count: 4, active: pieces.length >= 4, stats: { ...style.four } }];
  const stats = blank(), bonus = blank();
  for (const key of KEYS) {
    const ratio = bonuses.filter(b => b.active).reduce((n, b) => n + (b.stats[key] || 0), 0);
    stats[key] = round(key, (base[key] + flat[key]) * (1 + ratio));
    bonus[key] = round(key, stats[key] - base[key]);
    flat[key] = round(key, flat[key]);
  }
  return { id, name: set.name, summary: set.summary, note: set.note, realm: set.realm, stage: set.stage,
    realmLabel: set.hiddenRealm ? 'Khí tức ẩn giấu' : F.REALMS[set.realm] + ' · tầng ' + set.stage,
    style: style.label, rank, rankLabel: SCHEMA.rankLabel(rank), pieces, bonuses, base: { ...base }, flat, bonus, stats,
    power: Math.round(formulas.combat_power(stats.HP, stats.ATK, stats.DEF)) };
}
const api = Object.freeze({ DATA, loadout });
export default api;
export { api as 'module.exports' };
