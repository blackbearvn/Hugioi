/**
 * Mô hình số học thuần — port 1:1 từ `data/formulas.js` (legacy).
 *
 * Không DOM, không mạng, không timer, không random ẩn. Mọi hàm là hàm thuần;
 * RNG (nếu có) do bên gọi truyền vào.
 *
 * Port được khóa bằng test parity: `test/formulas-parity.test.ts` so từng kết
 * quả với golden sinh từ bản legacy (`tools/legacy-golden.mjs`). Khi sửa bất kỳ
 * công thức nào, chạy lại golden và xem diff có đúng chủ đích không.
 */
import { BALANCE } from '@hu-gioi/content/balance';
import { BODY } from '@hu-gioi/content/body';
import { qualityForRoll, subForQuality } from '@hu-gioi/content/quality';

const { P, REALMS, STAGES } = BALANCE;

/** Trúc Cơ → Kết Đan có lôi kiếp theo đặc tả mới. */
export const BOLTS = BALANCE.BOLTS.map((n, i) => (i === 1 ? 3 : n));

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Ba loại tiền theo đại giới. Giá và số dư vẫn lưu bằng đơn vị hạ phẩm. */
export interface Currency {
  readonly name: string;
  readonly value: number;
  readonly index: number;
  readonly icon: string;
  readonly world: string;
}

const CURRENCY_INDEX = [0, 3, 4] as const;
const CURRENCY_ICON = ['low', 'high', 'jade'] as const;
const CURRENCY_WORLD = ['Hạ Giới', 'Linh Giới', 'Tiên Giới'] as const;

export const CURRENCIES: readonly Currency[] = BALANCE.COINS.map(([name, value], i) =>
  Object.freeze({
    name,
    value,
    index: CURRENCY_INDEX[i]!,
    icon: CURRENCY_ICON[i]!,
    world: CURRENCY_WORLD[i]!
  })
);

export const ABSORB_COUNTS = Object.freeze([1, 100, 1e4, 1e8]);

/** Hệ số tốc tu mới. */
export const LINH_CAN_RATE: Readonly<Record<string, number>> = {
  ...BALANCE.LINH_CAN_RATE,
  Vô: 0.35,
  Ngụy: 0.6,
  'Tứ hành': 0.8,
  'Tam hành': 1,
  Song: 1.2,
  Thiên: 1.5,
  Dị: 2,
  'Hỗn Độn': 3
};

export const LINH_CAN_COMBAT: Readonly<Record<string, number>> = {
  ...BALANCE.LINH_CAN_COMBAT,
  Dị: 1,
  'Hỗn Độn': 1
};

export function currency(realm = 0): Currency {
  return CURRENCIES[BALANCE.COIN_OF_REALM[realm] ?? 0]!;
}

export function stage_time(r: number, s: number): number {
  const stages = STAGES[r]!;
  return P.T0 * (1 + r) ** P.T_POW * (P.W_MIN + (P.W_MAX - P.W_MIN) * (stages > 1 ? s / (stages - 1) : 0.5));
}

export function base_rate(r: number): number {
  return P.R0 * P.K_RATE ** r;
}

export function ref_rate(r: number, s: number): number {
  return base_rate(r) * P.U ** (s / STAGES[r]!);
}

export function exp_need(r: number, s: number): number {
  return stage_time(r, s) * ref_rate(r, s);
}

export function cultivation_rate(
  r: number,
  add = 0,
  mults: readonly number[] = [],
  rootType = 'Song',
  prestige = 1
): number {
  return (
    base_rate(r) *
    (1 + add) *
    mults.reduce((a, b) => a * (1 + b), 1) *
    (LINH_CAN_RATE[rootType] || 1) *
    prestige
  );
}

export function time_to_goal(need: number, have: number, rate: number): number {
  return rate > 0 ? Math.max(0, (need - have) / rate) : Infinity;
}

export function stat_scale(r: number, s: number): number {
  return P.K_STAT ** r * P.K_STAGE ** (s / STAGES[r]!);
}

export interface Stats {
  HP: number;
  ATK: number;
  DEF: number;
  SPD: number;
}

export function stats(r: number, s: number, rootType: string | null = null): Stats {
  const k = stat_scale(r, s);
  const c = ((rootType === null ? undefined : LINH_CAN_COMBAT[rootType]) || 1) as number;
  return {
    HP: P.HP0 * k * c,
    ATK: P.ATK0 * k * c,
    DEF: P.DEF0 * k,
    SPD: P.SPD0 * P.K_SPD ** (r + s / STAGES[r]!)
  };
}

/* ---- Thể tu: 9 đại cảnh giới × 3 tiểu cảnh giới ----
   Chỉ số sức mạnh dùng bậc chung (content tier) để mở nội dung; nhãn, tu vi,
   xác suất và hình phạt dùng dữ liệu riêng của Thể tu. */
const BODY_SLOTS: readonly number[] = BODY.SLOTS;

export function body_index(r: number): number {
  return BODY_SLOTS.indexOf(r);
}

export function body_of(r: number): (typeof BODY.REALMS)[number] | null {
  const i = BODY_SLOTS.indexOf(r);
  return i < 0 ? null : BODY.REALMS[i]!;
}

/** Cảnh giới Thể tu đạt yêu cầu tối thiểu cho một bậc nội dung chung. */
export function body_for_requirement(r: number): (typeof BODY.REALMS)[number] {
  let i = BODY_SLOTS.findIndex((s) => s >= r);
  if (i < 0) i = BODY.REALMS.length - 1;
  return BODY.REALMS[i]!;
}

export function body_next_slot(r: number): number | null {
  const i = BODY_SLOTS.indexOf(r);
  return i >= 0 && i < BODY.REALMS.length - 1 ? BODY_SLOTS[i + 1]! : null;
}

export function body_common_stage(r: number, s0: number): number {
  const n = STAGES[r]!;
  const i = BODY_SLOTS.indexOf(r);
  return i < 0 ? 0 : Math.min(n - 1, Math.round((s0 * (n - 1)) / (BODY.STAGES - 1)));
}

/* Ba tiểu cảnh chia ngân sách tới bậc nội dung kế tiếp, gồm cả các bậc bị nhảy qua.
   Mốc tham chiếu Song linh căn; hệ số rèn thân riêng vẫn tăng tốc ở các cảnh giới sau. */
export function body_realm_seconds(r: number): number {
  const next = body_next_slot(r) ?? r + 1;
  return (
    (sum(
      range(next - r).map((i) =>
        sum(range(STAGES[r + i]!).map((s) => exp_need(r + i, s) / base_rate(r + i)))
      )
    ) *
      1.15) /
    LINH_CAN_RATE.Song!
  );
}

export function body_exp_need(r: number, s0: number): number {
  const weights = range(BODY.STAGES).map((s) => exp_need(r, body_common_stage(r, s)));
  return (body_realm_seconds(r) * base_rate(r) * weights[clamp(s0, 0, BODY.STAGES - 1)]!) / sum(weights);
}

export function body_stage_time(r: number, s0: number): number {
  return body_exp_need(r, s0) / ref_rate(r, body_common_stage(r, s0));
}

export function body_rate(r: number, add = 0, mults: readonly number[] = [], prestige = 1): number {
  const b = body_of(r);
  return (
    base_rate(r) *
    (1 + add) *
    mults.reduce((a, x) => a * (1 + x), 1) *
    (b ? b.rate : 1) *
    prestige
  );
}

export function body_stats(r: number, s0: number): Stats {
  const b = body_of(r) || BODY.REALMS[0]!;
  const common = body_common_stage(r, s0);
  const k = stat_scale(r, common);
  return {
    HP: P.HP0 * k * b.hp,
    ATK: P.ATK0 * k * b.atk,
    DEF: P.DEF0 * k * b.def,
    SPD: P.SPD0 * P.K_SPD ** (r + common / STAGES[r]!) * b.spd
  };
}

export function body_chance(r: number, bonus = 0, pity = 0): number {
  const b = body_of(r) || BODY.REALMS[0]!;
  return Math.max(
    0,
    Math.min(
      0.95,
      b.chance +
        diminishing(bonus, P.BONUS_MAX, P.BONUS_K) +
        Math.min(pity, P.PITY_MAX) * P.PITY_STEP
    )
  );
}

export function body_fail_tier(realm: number, miss: number, maxMiss: number): 'light' | 'heavy' | 'critical' {
  const u = maxMiss > 0 ? clamp(miss / maxMiss, 0, 1) : 0;
  return u < 0.72 ? 'light' : u < 0.93 ? 'heavy' : 'critical';
}

export function body_ascension(r: number): (typeof BODY.ASCENSION)[number] | null {
  const i = body_index(r);
  return i < 0 ? null : BODY.ASCENSION.find((a) => a.at === i + 1) || null;
}

export function body_ascension_bolts(r: number): number[] {
  const a = body_ascension(r);
  if (!a) return [];
  const total = body_stats(r, BODY.STAGES - 1).HP * a.mult;
  return range(a.bolts).map((k) => (total / a.bolts) * (0.5 + k / a.bolts));
}

export function body_survive_ascension(
  r: number,
  hp: number,
  shield = 0,
  red = 0,
  heal = 0
): [boolean, number] {
  const bolts = body_ascension_bolts(r);
  return survive(bolts, hp, shield, red, heal, bolts.length);
}

/* Thọ nguyên Thể tu dùng bảng riêng: thân thể cường đại sống lâu hơn cùng bậc.
   Tổng thọ là tổng từng bậc; tốc độ già suy từ chính bảng này, không dùng bảng Pháp tu. */
export function body_lifespan(r: number): number {
  return sum(range(r + 1).map((i) => BODY.LIFE_BASE * BODY.LIFE_GROWTH ** i));
}

export function body_aging_speed(r: number): number {
  return (
    (BODY.LIFE_BASE * BODY.LIFE_GROWTH ** r * BODY.LIFE_USE) /
    (body_realm_seconds(r) / (body_of(r)?.rate || 1))
  );
}

export function item_flat_bonus(r: number, sub: number): number {
  return stat_scale(r, 0) * 0.05 * 2 ** sub;
}

export function diminishing(x: number, max: number, k: number): number {
  return x > 0 ? (max * x) / (x + k) : 0;
}

export function crit_rate(x: number): number {
  return Math.min(0.75, 0.05 + diminishing(x, 0.7, 1));
}

export function dodge_rate(x: number): number {
  return Math.min(0.6, diminishing(x, 0.6, 1));
}

export function damage(
  atk: number,
  def: number,
  skill = 1,
  pen = 0,
  crit = false,
  critDmg = 1.5
): number {
  return Math.max(
    1,
    ((skill * atk * atk) / Math.max(Number.MIN_VALUE, atk + def * (1 - clamp(pen, 0, 1)))) *
      (crit ? critDmg : 1)
  );
}

export function combat_power(hp: number, atk: number, def: number, cr = 0.05, cd = 1.5): number {
  return Math.sqrt(hp * (1 + def / Math.max(Number.MIN_VALUE, atk)) * atk * (1 + cr * (cd - 1)));
}

export function win_probability(player: number, enemy: number, k = 3): number {
  return player > 0 ? 1 / (1 + (enemy / player) ** k) : 0;
}

export function monster_cp(r: number, s: number, kind = 'thường'): number {
  const x = stats(r, s);
  return combat_power(x.HP, x.ATK, x.DEF) * BALANCE.MONSTER_MULT[kind as 'thường']!;
}

export function p_base(r: number): number {
  return Math.max(P.P_FLOOR, P.P_START - P.P_DROP * r);
}

export function p_breakthrough(r: number, s: number, bonus = 0, pity = 0, rootBonus = 0): number {
  return Math.min(
    P.P_CAP,
    (s === STAGES[r]! - 1
      ? p_base(r) * P.P_REALM_FACTOR
      : Math.min(0.99, p_base(r) + P.P_STAGE_BONUS)) +
      diminishing(bonus, P.BONUS_MAX, P.BONUS_K) +
      rootBonus +
      Math.min(pity, P.PITY_MAX) * P.PITY_STEP
  );
}

export function on_breakthrough_fail(exp: number): number {
  return exp * (1 - P.FAIL_EXP_LOSS);
}

export function tribulation_total(
  r: number,
  rootType: string | null = null,
  mult: number = P.TRIB_MULT
): number {
  return (
    stats(r, STAGES[r]! - 1).HP *
    mult *
    ((rootType === null ? undefined : (BALANCE.LINH_CAN_TRIB as Record<string, number>)[rootType]) || 1)
  );
}

export function tribulation_bolts(r: number, rootType: string | null = null): number[] {
  const n = Math.min(BOLTS[r]!, 999);
  return range(n).map((k) => (tribulation_total(r, rootType) / n) * (0.5 + k / n));
}

function survive(
  bolts: readonly number[],
  hp: number,
  shield: number,
  red: number,
  heal: number,
  reported: number
): [boolean, number] {
  let cur = hp + shield;
  for (let i = 0; i < bolts.length; i++) {
    cur -= bolts[i]! * (1 - red);
    if (cur <= 0) return [false, i];
    cur = Math.min(cur + heal, hp + shield);
  }
  return [true, reported];
}

export function survive_tribulation(
  r: number,
  hp: number,
  shield = 0,
  red = 0,
  heal = 0,
  rootType: string | null = null
): [boolean, number] {
  return survive(tribulation_bolts(r, rootType), hp, shield, red, heal, BOLTS[r]!);
}

export function realm_map(r: number): string {
  return r < 5 ? 'Hạ Giới' : r < 9 ? 'Linh Giới' : 'Tiên Giới';
}

export function bolts_of(r: number, alt = false): number {
  return alt && r === 8 ? BALANCE.DO_KIEP_ALT : BOLTS[r]!;
}

export function bolts_by_map(name: string, alt = false, ascend = false, daoTo = false): number {
  return sum(
    range(14)
      .filter((r) => realm_map(r) === name && (r !== 13 || daoTo))
      .map((r) => bolts_of(r, alt) + (ascend ? (BALANCE.ASCEND_BOLTS[r as 4] || 0) : 0))
  );
}

export function tribulation_avg_bolt(r: number, rootType: string | null = null): number {
  return BOLTS[r] ? tribulation_total(r, rootType) / Math.min(BOLTS[r]!, 999) : 0;
}

export function upgrade_base_cost(r: number, effect: number, payback = P.PAYBACK0): number {
  return base_rate(r) * effect * payback;
}

export function cost(base: number, growth: number, owned: number): number {
  return base * growth ** owned;
}

export function bulk_cost(base: number, growth: number, owned: number, k: number): number {
  return growth === 1
    ? base * k
    : (base * growth ** owned * Math.expm1(k * Math.log(growth))) / (growth - 1);
}

export function max_buy(money: number, base: number, growth: number, owned: number): number {
  if (base <= 0 || money < cost(base, growth, owned)) return 0;
  if (growth === 1) return Math.floor(money / base);
  let k = Math.max(
    0,
    Math.floor(Math.log1p((money * (growth - 1)) / cost(base, growth, owned)) / Math.log(growth))
  );
  while (k > 0 && bulk_cost(base, growth, owned, k) > money) k--;
  while (bulk_cost(base, growth, owned, k + 1) <= money) k++;
  return k;
}

export function offline_cap(level = 0): number {
  return Math.min(P.OFF_CAP_MAX, P.OFF_CAP + 7200 * level);
}

export function offline_efficiency(level = 0): number {
  return Math.min(1, P.OFF_EFF + 0.05 * level);
}

export function offline_gain(rate: number, elapsed: number, cap = 0, eff = 0): number {
  return elapsed <= 0 ? 0 : rate * Math.min(elapsed, offline_cap(cap)) * offline_efficiency(eff);
}

export function prestige_k(): number {
  return exp_need(P.PRESTIGE_K_REALM, 0);
}

export function dao_van(exp: number): number {
  return Math.floor((Math.max(0, exp) / prestige_k()) ** P.PRESTIGE_POW);
}

export function prestige_mult(points: number): number {
  return 1 + P.PRESTIGE_COEF * points;
}

export function exp_for_dao_van(target: number): number {
  return prestige_k() * target ** (1 / P.PRESTIGE_POW);
}

export function price_ha(tier: number, sub = 0): number {
  return P.PRICE0 * P.PRICE_STEP ** tier * 2 ** sub;
}

export function craft_time(tier: number): number {
  return 30 * 2.2 ** tier;
}

export function craft_success(tier: number, skill: number): number {
  return clamp(0.9 - 0.12 * (tier - skill), 0.05, 0.95);
}

export function craft_quality(tier: number, skill: number, rng: () => number = Math.random): number | null {
  const u = Math.max(Number.MIN_VALUE, rng());
  const v = rng();
  const q = clamp(
    0.5 +
      0.15 * (skill - tier) +
      Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * 0.15,
    0,
    1
  );
  return subForQuality(qualityForRoll(q));
}

export function lifespan(r: number): number {
  return sum(range(r + 1).map((i) => P.LIFE_BASE * P.LIFE_GROWTH ** i));
}

export function realm_time(r: number): number {
  return sum(range(STAGES[r]!).map((s) => stage_time(r, s)));
}

export function aging_speed(r: number): number {
  return (P.LIFE_BASE * P.LIFE_GROWTH ** r * P.LIFE_USE) / realm_time(r);
}

export function congphap_bonus(sub: number, diff = 0, mastery = 1): number {
  return (
    P.CP_B0 *
    2 ** sub *
    P.CP_MISMATCH ** diff *
    (P.CP_MIN_MASTERY + (1 - P.CP_MIN_MASTERY) * mastery)
  );
}

export function congphap_total(items: readonly (readonly [number, number?, number?])[]): number {
  return sum(
    items
      .map((x) => congphap_bonus(...x))
      .sort((a, b) => b - a)
      .slice(0, P.CP_SLOTS)
  );
}

export function dan_exp_gain(r: number, s: number, sub: number, used = 0, diff = 0): number {
  return (
    (exp_need(r, s) * P.DAN_F0 * 2 ** sub * P.DAN_MISMATCH ** diff) / (1 + used / P.DAN_DECAY_N)
  );
}

export function dan_buff(x: number): number {
  return diminishing(x, P.BUFF_MAX, P.BUFF_K);
}

export function dan_buff_extra_exp(rate: number, x: number, time: number): number {
  return rate * dan_buff(x) * Math.max(0, time);
}

export function budget_multiplier(cp: number, up = P.BUDGET_UP, dan = 1): number {
  return (1 + cp) * up * (1 + dan_buff(dan));
}

export function avg_stage_time(r: number): number {
  return realm_time(r) / STAGES[r]!;
}

export function income_rate(r: number): number {
  return (P.INC_DAN_PER_STAGE * price_ha(r)) / avg_stage_time(r);
}

export function income_by_source(r: number): Record<string, number> {
  return Object.fromEntries(
    Object.entries(BALANCE.INCOME_SHARE).map(([k, v]) => [k, income_rate(r) * v])
  );
}

export function kill_time(r: number): number {
  return avg_stage_time(r) / P.KILLS_PER_STAGE;
}

export function loot_ev(r: number, kind = 'thường'): number {
  return income_rate(r) * BALANCE.INCOME_SHARE['quái'] * kill_time(r) * BALANCE.LOOT_MULT[kind as 'thường']!;
}

export function loot_linh_thach(r: number, kind = 'thường'): number {
  return (1 - P.YD_SHARE) * loot_ev(r, kind);
}

export function yeu_dan_value(r: number, kind = 'thường'): number {
  return price_ha(r, BALANCE.YAO_SUB[kind as 'thường']!);
}

export function yeu_dan_drop_chance(r: number, kind = 'thường'): number {
  return Math.min(1, (P.YD_SHARE * loot_ev(r, kind)) / yeu_dan_value(r, kind));
}

export function shop_buy_price(value: number): number {
  return value * P.SHOP_BUY_MARKUP;
}

export function shop_sell_price(value: number): number {
  return value * P.SHOP_SELL_RATIO;
}

export function auction_net(value: number, factor = 1): number {
  return value * factor * (1 - P.AUCTION_FEE);
}

export function barter_value(value: number, kind: string): number {
  return value * BALANCE.BARTER_LIQ[kind as 'đan']!;
}

export function exp_per_ha(r: number): number {
  return ref_rate(r, 0) / income_rate(r);
}

export function absorb_exp(r: number, coin: number, count = 1): number {
  const c = CURRENCIES.find((x) => x.index === coin);
  return c ? count * P.ABSORB_EFF * c.value * exp_per_ha(r) : 0;
}

export function herb_price(h: number, sub = 0, age: number | null = null): number {
  let p = (P.BATCH_YIELD / (P.HERBS_PER_BATCH * P.DAN_MARGIN)) * price_ha(h, sub);
  const ages = BALANCE.HERB_AGE[h as 0];
  if (age && ages) {
    const [lo, hi] = ages;
    p *= 0.7 + 0.6 * clamp(Math.log(age / lo) / Math.log(hi / lo), 0, 1);
  }
  return p;
}

export function dan_by_loai(type: string): (typeof BALANCE.DAN_TABLE)[number][] {
  return BALANCE.DAN_TABLE.filter((d) => d[3] === type) as unknown as (typeof BALANCE.DAN_TABLE)[number][];
}

export function dan_effect(
  type: string,
  r: number,
  s: number,
  sub = 0,
  used = 0,
  diff = 0
): Record<string, number | boolean> {
  const m = P.DAN_MISMATCH ** diff;
  const q = 2 ** sub * m;
  switch (type) {
    case 'TU_VI':
      return { exp: dan_exp_gain(r, s, sub, used, diff) };
    case 'BUFF_TOC':
      return {
        diem: P.DAN_BUFF_PT * q,
        buff_neu_mot_minh: dan_buff(P.DAN_BUFF_PT * q),
        thoi_luong: Math.max(60, P.DAN_BUFF_DUR * avg_stage_time(r))
      };
    case 'DOT_PHA':
      return {
        diem: P.DOTPHA_PT * q,
        cong_xac_suat: diminishing(P.DOTPHA_PT * q, P.BONUS_MAX, P.BONUS_K)
      };
    /* Hộ kiếp chỉ phụ thuộc phẩm chất đan/phù, không bị giảm vì lệch cảnh giới:
       đan hộ kiếp cấp thấp vẫn là vật phẩm dự phòng hợp lệ khi lên cao. */
    case 'KIEP': {
      const k = 2 ** sub;
      return {
        khien_theo_HP: P.KIEP_SHIELD * k,
        giam_sat_thuong: Math.min(P.KIEP_RED_MAX, P.KIEP_RED * k)
      };
    }
    case 'HOI_PHUC': {
      const v = Math.min(1, P.HOIPHUC * q);
      return { hoi_phan_tram_HP: v, hoi_phan_tram_MP: v };
    }
    case 'HOI_HP':
      return { hoi_phan_tram_HP: Math.min(1, P.HOIPHUC * q) };
    case 'HOI_MP':
      return { hoi_phan_tram_MP: Math.min(1, P.HOIPHUC * q) };
    /* Kháng hiệu ứng xấu là vật phẩm phòng thân: giống hộ kiếp, không giảm theo
       cảnh giới lệch để đan cấp thấp vẫn dùng được như phương án dự phòng. */
    case 'KHANG_HIEU_UNG': {
      const k = 2 ** sub;
      return {
        giam_thoi_gian: Math.min(P.WARD_RED_MAX, P.WARD_RED * k),
        thoi_luong: Math.max(8, P.WARD_DUR * (1 + 0.25 * sub))
      };
    }
    case 'THO_NGUYEN':
      return { nam: P.THONGUYEN * P.LIFE_BASE * P.LIFE_GROWTH ** r * q };
    case 'CUNG_CO':
      return { cong_gop: P.CUNGCO * q, tran_moi_canh_gioi: P.CUNGCO_CAP };
    case 'GIAI_DOC':
      return { giai_hieu_ung_xau: true };
    case 'CHIEN_DAU':
      return { tang_ATK: P.CHIENDAU * q, thoi_luong: P.CHIENDAU_DUR };
    case 'TRONG_SINH':
      return { giu_tien_do: Math.min(0.8, P.TRONGSINH_KEEP * (sub + 1) * m) };
    default:
      throw Error('Unknown pill type: ' + type);
  }
}

export function realm_exp_total(r: number): number {
  return sum(range(STAGES[r]!).map((s) => exp_need(r, s)));
}

export function dan_exp_gain_capped(
  r: number,
  s: number,
  sub: number,
  used = 0,
  fromPills = 0,
  diff = 0
): number {
  return Math.min(
    Math.max(0, P.DAN_REALM_CAP * realm_exp_total(r) - fromPills),
    dan_exp_gain(r, s, sub, used, diff)
  );
}

export function cong_phap_realm(pham: number, sub = 0): number {
  return BALANCE.PHAM_TIER[pham]! + ([4, 5].includes(pham) ? sub : 0);
}

export function cong_phap_effect(
  type: string,
  sub: number,
  diff = 0,
  mastery = 1
): Record<string, number> {
  const mm = P.CP_MIN_MASTERY + (1 - P.CP_MIN_MASTERY) * mastery;
  const q = 2 ** sub * P.CP_MISMATCH ** diff * mm;
  switch (type) {
    case 'TOC':
      return { cong_gop_toc_do: P.CP_B0 * q };
    case 'SAT':
      return { tang_ATK: P.CP_ATK * q };
    case 'PHONG':
      return { tang_HP_DEF: P.CP_DEFHP * q };
    case 'DAN':
      return {
        ky_nang_luyen_dan: P.CP_DAN_SKILL * (sub + 1) * P.CP_MISMATCH ** diff * mm
      };
    default:
      throw Error(type);
  }
}

export function ascension_bolts(r = 4, rootType: string | null = null): number[] {
  const n = BALANCE.ASCEND_BOLTS[r as 4] || 0;
  const total = tribulation_total(r, rootType, P.ASCEND_TRIB_MULT);
  return range(n).map((k) => (total / n) * (0.5 + k / n));
}

export function survive_ascension(
  r: number,
  hp: number,
  shield = 0,
  red = 0,
  heal = 0,
  rootType: string | null = null
): [boolean, number] {
  const bolts = ascension_bolts(r, rootType);
  return survive(bolts, hp, shield, red, heal, bolts.length);
}

export function tribulation_events(r: number): [string, number][] {
  return [
    ...(BOLTS[r] ? [[`Lôi kiếp ${REALMS[r]}`, BOLTS[r]!] as [string, number]] : []),
    ...(BALANCE.ASCEND_BOLTS[r as 4]
      ? [['Phi Thăng Lôi Kiếp', BALANCE.ASCEND_BOLTS[r as 4]!] as [string, number]]
      : [])
  ];
}

export function fmt(x: number): string {
  if (!Number.isFinite(x)) return '—';
  const sign = x < 0 ? '-' : '';
  x = Math.abs(x);
  if (x >= 1e36) return sign + x.toExponential(2);
  const units: [number, string][] = [
    [1e32, 'Câu'],
    [1e28, 'Nhưỡng'],
    [1e24, 'Tỷ'],
    [1e20, 'Cai'],
    [1e16, 'Kinh'],
    [1e12, 'Triệu'],
    [1e8, 'Ức'],
    [1e4, 'Vạn']
  ];
  for (const [v, n] of units) {
    if (x >= v) return sign + (x / v).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' ' + n;
  }
  return sign + x.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
}

export function money_amount(x: number, realm = 0, compact = true): string {
  if (!Number.isFinite(x)) return '—';
  const amount = x / currency(realm).value;
  if (!compact) return amount.toLocaleString('vi-VN', { maximumFractionDigits: 20 });
  if (amount !== 0 && Math.abs(amount) < 0.01) return (amount < 0 ? '-' : '') + '<0,01';
  return Math.abs(amount) >= 1e4
    ? fmt(amount).toLocaleLowerCase('vi-VN')
    : amount.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
}

export function format_linh_thach(x: number, realm = 0, compact = true): string {
  return money_amount(x, realm, compact) + ' ' + currency(realm).name.toLocaleLowerCase('vi-VN');
}

/**
 * Toàn bộ bề mặt của module cũ (`F`), giữ nguyên tên khóa để tiện đối chiếu và
 * để code port dần từ `import F from '../data/formulas.js'` sang
 * `import { FORMULAS as F }`.
 */
export const FORMULAS = {
  ...BALANCE,
  BOLTS,
  CURRENCIES,
  ABSORB_COUNTS,
  LINH_CAN_RATE,
  LINH_CAN_COMBAT,
  BODY,
  currency,
  stage_time,
  base_rate,
  ref_rate,
  exp_need,
  cultivation_rate,
  time_to_goal,
  stat_scale,
  stats,
  body_index,
  body_of,
  body_for_requirement,
  body_next_slot,
  body_common_stage,
  body_realm_seconds,
  body_exp_need,
  body_stage_time,
  body_rate,
  body_stats,
  body_chance,
  body_fail_tier,
  body_ascension,
  body_ascension_bolts,
  body_survive_ascension,
  body_lifespan,
  body_aging_speed,
  item_flat_bonus,
  diminishing,
  crit_rate,
  dodge_rate,
  damage,
  combat_power,
  win_probability,
  monster_cp,
  p_base,
  p_breakthrough,
  on_breakthrough_fail,
  tribulation_total,
  tribulation_bolts,
  survive_tribulation,
  realm_map,
  bolts_of,
  bolts_by_map,
  tribulation_avg_bolt,
  upgrade_base_cost,
  cost,
  bulk_cost,
  max_buy,
  offline_cap,
  offline_efficiency,
  offline_gain,
  prestige_k,
  dao_van,
  prestige_mult,
  exp_for_dao_van,
  price_ha,
  craft_time,
  craft_success,
  craft_quality,
  lifespan,
  realm_time,
  aging_speed,
  congphap_bonus,
  congphap_total,
  dan_exp_gain,
  dan_buff,
  dan_buff_extra_exp,
  budget_multiplier,
  avg_stage_time,
  income_rate,
  income_by_source,
  kill_time,
  loot_ev,
  loot_linh_thach,
  yeu_dan_value,
  yeu_dan_drop_chance,
  shop_buy_price,
  shop_sell_price,
  auction_net,
  barter_value,
  exp_per_ha,
  absorb_exp,
  herb_price,
  dan_by_loai,
  dan_effect,
  realm_exp_total,
  dan_exp_gain_capped,
  cong_phap_realm,
  cong_phap_effect,
  ascension_bolts,
  survive_ascension,
  tribulation_events,
  fmt,
  money_amount,
  format_linh_thach
};
