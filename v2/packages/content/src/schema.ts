/**
 * Enum và tra cứu vật phẩm — port từ `data/schema.js` legacy.
 *
 * Dữ liệu nằm ở `data/schema.ts`; các map/alias và hàm tra cứu dựng ở đây.
 * Dùng chung cho client, server, validator và test.
 */
import { SCHEMA_DATA } from './data/schema.js';

export interface Grade {
  readonly id: string;
  readonly label: string;
  readonly aliases: readonly string[];
}

export interface Rarity {
  readonly id: string;
  readonly label: string;
  readonly aliases: readonly string[];
}

export interface Rank {
  readonly rank: number;
  readonly id: string;
  readonly label: string;
  readonly short: string;
  readonly tierMin: number;
  readonly tierMax: number;
  readonly realms: readonly string[];
  readonly energy: string;
  readonly material: string;
  readonly refinement: string;
  readonly cap: string;
  readonly use: string;
  readonly economy: string;
  readonly lore: string;
}

export interface Quality {
  readonly quality: number;
  readonly id: string;
  readonly label: string;
  readonly short: string;
  readonly sub: number;
  readonly colorName: string;
  readonly color: string;
  readonly purity: string;
  readonly bonus: string;
  readonly stability: string;
  readonly economy: string;
}

const asRecord = <T>(value: unknown) => value as unknown as Readonly<Record<string, T>>;

export const EFFECTS = asRecord<string>(SCHEMA_DATA.EFFECTS);
export const NON_PILL_EFFECTS = asRecord<string>(SCHEMA_DATA.NON_PILL_EFFECTS);
export const ALL_EFFECTS = asRecord<string>(SCHEMA_DATA.ALL_EFFECTS);

export const GRADES = SCHEMA_DATA.GRADES as unknown as readonly Grade[];
export const RARITIES = SCHEMA_DATA.RARITIES as unknown as readonly Rarity[];
export const RANKS = SCHEMA_DATA.RANKS as unknown as readonly Rank[];
export const QUALITIES = SCHEMA_DATA.QUALITIES as unknown as readonly Quality[];
export const RARITY_BY_TIER = SCHEMA_DATA.RARITY_BY_TIER as readonly string[];
export const TAGS = asRecord<string>(SCHEMA_DATA.TAGS);
export const EFFECT_TAGS = asRecord<string>(SCHEMA_DATA.EFFECT_TAGS);

const buildIndex = <T extends { id: string }>(items: readonly T[]): Readonly<Record<string, T>> =>
  Object.freeze(Object.fromEntries(items.map((item) => [item.id, item])));

const buildAlias = <T extends { id: string }, K extends string | number>(
  items: readonly T[],
  keysFor: (item: T) => readonly K[]
): Readonly<Record<string, string>> => {
  const table: Record<string, string> = Object.create(null);
  for (const item of items) {
    for (const key of keysFor(item)) table[String(key)] = item.id;
  }
  return table;
};

const lookup = (table: Readonly<Record<string, string>>, label: unknown): string | null => {
  const key = String(label == null ? '' : label).trim();
  return table[key] || null;
};

/* ---------- Phẩm cấp (14 bậc) ---------- */

export const GRADE_BY_ID = buildIndex(GRADES);

const GRADE_BY_ALIAS = buildAlias(GRADES, (grade) => [
  grade.label,
  ...grade.aliases,
  grade.id
]);

export function gradeIdFor(label: unknown): string | null {
  return lookup(GRADE_BY_ALIAS, label);
}

export const gradeLabel = (id: string): string | null => GRADE_BY_ID[id]?.label ?? null;

/* ---------- Độ hiếm (8 bậc) ---------- */

export const RARITY_BY_ID = buildIndex(RARITIES);

const RARITY_BY_ALIAS = buildAlias(RARITIES, (rarity) => [
  rarity.label,
  ...rarity.aliases,
  rarity.id
]);

export function rarityIdFor(label: unknown): string | null {
  return lookup(RARITY_BY_ALIAS, label);
}

export const rarityLabel = (id: string): string | null => RARITY_BY_ID[id]?.label ?? null;

export function rarityForTier(tier: unknown): string | null {
  return Number.isInteger(tier) ? RARITY_BY_TIER[tier as number] || null : null;
}

/* ---------- Cấp bậc (7 giai) ---------- */

export const RANK_BY_NUMBER = Object.freeze(
  Object.fromEntries(RANKS.map((rank) => [rank.rank, rank])) as Record<number, Rank>
);
export const RANK_BY_ID = buildIndex(RANKS);

const RANK_BY_ALIAS = buildAlias(RANKS, (rank) => [
  rank.label,
  rank.short,
  String(rank.rank),
  rank.id
]);

/* Tên cũ của cấp 7 (trước khi đổi sang Đế giai) vẫn được nhận. */
const LEGACY_RANK_ALIASES: Readonly<Record<string, string>> = {
  'Thần giai': 'de',
  Thần: 'de',
  than: 'de'
};

export function rankIdFor(label: unknown): string | null {
  return lookup(RANK_BY_ALIAS, label) ?? lookup(LEGACY_RANK_ALIASES, label);
}

export const rankLabel = (rank: number): string | null => RANK_BY_NUMBER[rank]?.label ?? null;
export const rankShort = (rank: number): string | null => RANK_BY_NUMBER[rank]?.short ?? null;

/* Tier 0-13 -> cấp bậc. Đây là nguồn duy nhất; mọi module suy rank từ tier. */
export const RANK_BY_TIER = Object.freeze([1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7]) as readonly number[];

export function rankForTier(tier: unknown): number | null {
  return Number.isInteger(tier) && (tier as number) >= 0 && (tier as number) < RANK_BY_TIER.length
    ? RANK_BY_TIER[tier as number]!
    : null;
}

export interface Rankable {
  rank?: number;
  tier?: number;
}

export function rankOf(item: Rankable | null | undefined): number | null {
  const explicit = Number.isInteger(item?.rank) ? item!.rank! : null;
  return explicit && RANK_BY_NUMBER[explicit] ? explicit : rankForTier(item?.tier);
}

/* ---------- Phẩm chất (5 bậc) ---------- */

export const QUALITY_BY_NUMBER = Object.freeze(
  Object.fromEntries(QUALITIES.map((quality) => [quality.quality, quality])) as Record<number, Quality>
);
export const QUALITY_BY_ID = buildIndex(QUALITIES);

const QUALITY_BY_ALIAS = buildAlias(QUALITIES, (quality) => [
  quality.label,
  quality.short,
  String(quality.quality),
  quality.id
]);

export function qualityIdFor(label: unknown): number | null {
  const id = lookup(QUALITY_BY_ALIAS, label);
  return id === null ? null : QUALITY_BY_NUMBER[Number(id)]?.quality ?? Number(id);
}

export const qualityLabel = (quality: number): string | null =>
  QUALITY_BY_NUMBER[quality]?.label ?? null;
export const qualityShort = (quality: number): string | null =>
  QUALITY_BY_NUMBER[quality]?.short ?? null;

/** Phẩm chất 1-5 -> `sub` 0-4. */
export function subForQuality(quality: number | null): number | null {
  return Number.isInteger(quality) && quality !== null && quality >= 1 && quality <= 5
    ? quality - 1
    : null;
}

/** `sub` 0-4 -> phẩm chất 1-5. */
export function qualityForSub(sub: number | null): number | null {
  return Number.isInteger(sub) && sub !== null && sub >= 0 && sub <= 4 ? sub + 1 : null;
}

export interface QualityInspectable {
  quality?: number;
  sub?: number;
}

export function qualityOf(item: QualityInspectable | null | undefined): number | null {
  const explicit = Number.isInteger(item?.quality) ? item!.quality! : null;
  if (explicit && QUALITY_BY_NUMBER[explicit]) return explicit;
  return qualityForSub(item?.sub ?? null);
}

/* Ngưỡng quay phẩm chất dùng chung cho luyện đan/linh điền. */
export const QUALITY_ROLL_THRESHOLDS = [0.4, 0.65, 0.85, 0.96] as const;

/** Điểm quay 0-1 -> phẩm chất 1-5; `null` khi điểm không hữu hạn. */
export function qualityForRoll(roll: unknown): number | null {
  const value = Number(roll);
  if (!Number.isFinite(value)) return null;
  let quality = 1;
  for (const threshold of QUALITY_ROLL_THRESHOLDS) {
    if (value >= threshold) quality += 1;
  }
  return quality;
}

/* ---------- Tag ---------- */

export function tierTag(tier: unknown): string {
  return Number(tier) <= 4 ? 'ha-gioi' : Number(tier) <= 8 ? 'linh-gioi' : 'tien-gioi';
}

export function tagsFor(effect: string, tier: unknown, rare = false): string[] {
  const effectTag = EFFECT_TAGS[effect];
  if (!effectTag) throw Error('Effect không có tag chuẩn: ' + effect);
  return [effectTag, tierTag(tier), rare ? 'dan-hiem' : 'dan-thuong'];
}
