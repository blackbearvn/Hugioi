/**
 * Hồ sơ khởi nguyên và Thiên mệnh — port từ `data/character.js` legacy.
 *
 * Dữ liệu thuần nằm ở `@hu-gioi/content/character-data`; phần có hàm (hiệu ứng
 * thiên phú, thành tựu, Thiên Mệnh Các, gieo linh căn/tên) ở đây. Mọi lần gieo
 * nhận RNG từ bên gọi, không dùng `Math.random` ngầm.
 */
import { CHARACTER_DATA } from '@hu-gioi/content/character-data';
import { DI_KEYS as ROOT_DI_KEYS, DI_LINH_CAN as ROOT_DI_LINH_CAN } from '@hu-gioi/content/roots';
import { aging_speed, lifespan } from './formulas.js';

const DATA = CHARACTER_DATA;
const DI_LINH_CAN_INDEX = ROOT_DI_LINH_CAN as unknown as Readonly<
  Record<string, { readonly from: readonly number[] }>
>;

export const RACES = DATA.RACES as unknown as readonly (readonly [string, string, number])[];
export const LEGACY_RACES = DATA.LEGACY_RACES as unknown as Readonly<Record<string, string>>;
export const NAME_MAX = DATA.NAME_MAX;
export const TALENT_MAX = DATA.TALENT_MAX;
export const META_UPGRADES = DATA.META_UPGRADES;
export const RACE_LIFE = DATA.RACE_LIFE as unknown as Readonly<Record<string, number>>;
export const RACE_BONUS = DATA.RACE_BONUS as unknown as Readonly<
  Record<string, Readonly<Record<string, number>>>
>;
export const PATHS = DATA.PATHS;
export const PHAP_BRANCHES = DATA.PHAP_BRANCHES;
export const BODY_BRANCHES = DATA.BODY_BRANCHES;
export const LEGACY_BODY_BRANCHES = DATA.LEGACY_BODY_BRANCHES as unknown as Readonly<
  Record<string, string>
>;
export const DEMON = DATA.DEMON;
export const DEFAULT_PATH = DATA.DEFAULT_PATH;
export const PAVILION_STATS = DATA.PAVILION_STATS;
export const PAVILION_RELICS = DATA.PAVILION_RELICS;
export const PAVILION_STARTER = DATA.PAVILION_STARTER as unknown as Readonly<
  Record<string, { readonly name: string; readonly desc: string; readonly cost: number; readonly max: number; readonly destiny?: string; readonly group?: string }>
>;
export const STARTER_GRANT = DATA.STARTER_GRANT;
export const STARTER_TALENT_MAX = DATA.STARTER_TALENT_MAX;

/* Tên riêng không nằm trong API legacy; chép lại để gieo tên giống hệt. */
export const NAME_FAMILY = [
  'Hàn',
  'Lục',
  'Tô',
  'Mạc',
  'Vũ',
  'Diệp',
  'Bạch',
  'Tạ',
  'Lăng',
  'Âu Dương',
  'Thượng Quan',
  'Tiêu',
  'Lý',
  'Phong',
  'Mộ Dung',
  'Đoàn'
] as const;
export const NAME_MALE = [
  'Thiên Sơn',
  'Vô Kỵ',
  'Chấn Phong',
  'Hạo Nhiên',
  'Nghịch Thiên',
  'Thanh Vân',
  'Kiếm Tâm',
  'Tử Hiên',
  'Minh Triết',
  'Trường Không',
  'Dạ Lan',
  'Khải Lăng'
] as const;
export const NAME_FEMALE = [
  'Nhược Vân',
  'Tuyết Nhi',
  'Linh Âm',
  'Thanh Ngọc',
  'Hồng Y',
  'Yên Hà',
  'Mộng Điệp',
  'Tử Yên',
  'Băng Tâm',
  'Thu Thủy',
  'Lam Nguyệt',
  'Dao Quang'
] as const;

export interface TalentInfo {
  readonly key: keyof Talents;
  readonly name: string;
  readonly icon: string;
  readonly desc: string;
  readonly effect: (value: number) => string;
}

export interface Talents {
  tuongMao: number;
  phucDuyen: number;
  canCot: number;
  ngoTinh: number;
  vanKhi: number;
}

export const TALENT_INFO: readonly TalentInfo[] = [
  {
    key: 'tuongMao',
    name: 'Tướng Mạo',
    icon: 'bieu_tuong_03',
    desc: 'Dung mạo xuất chúng, khởi đầu có thêm linh thạch.',
    effect: (v) => `+${v * 20} linh thạch khởi đầu`
  },
  {
    key: 'phucDuyen',
    name: 'Phúc Duyên',
    icon: 'bieu_tuong_06',
    desc: 'Duyên lành với thiên địa, tăng lợi tức khi lịch luyện.',
    effect: (v) => `+${v * 2}% linh thạch, +${v * 1.5}% linh thảo`
  },
  {
    key: 'canCot',
    name: 'Căn Cốt',
    icon: 'bieu_tuong_05',
    desc: 'Thân thể cường kiện, tăng sinh lực và công kích.',
    effect: (v) => `+${v * 2}% sinh lực và công kích`
  },
  {
    key: 'ngoTinh',
    name: 'Ngộ Tính',
    icon: 'bieu_tuong_01',
    desc: 'Huệ căn thông tuệ, tăng tốc độ hấp thụ linh khí và học công pháp.',
    effect: (v) => `+${v * 1.5}% tốc độ hấp thụ linh khí và học công pháp`
  },
  {
    key: 'vanKhi',
    name: 'Vận Khí',
    icon: 'bieu_tuong_07',
    desc: 'Vận may hộ thân, tăng bạo kích và tỉ lệ đột phá.',
    effect: (v) => `+${v * 0.5}% bạo kích, +${v * 0.3}% đột phá`
  }
];

export interface AchievementState {
  realm: number;
  stage: number;
  progress?: { kill?: number; meditate?: number; alchemy?: number; breaks?: number };
  social?: { pvp?: { wins?: number }; friends?: Record<string, { metAt?: number }> };
}

export interface Achievement {
  readonly id: string;
  readonly name: string;
  readonly desc: string;
  readonly points: number;
  readonly check: (state: AchievementState) => boolean;
}

export const META_ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'first_break', name: 'Phá vỡ tầng đầu', desc: 'Đột phá thành công lần đầu.', points: 1, check: (s) => s.stage > 1 || s.realm > 0 },
  { id: 'kim_dan', name: 'Kết Đan', desc: 'Bước vào cảnh giới Kết Đan.', points: 2, check: (s) => s.realm >= 2 },
  { id: 'nguyen_anh', name: 'Nguyên Anh', desc: 'Bước vào cảnh giới Nguyên Anh.', points: 3, check: (s) => s.realm >= 3 },
  { id: 'hoa_than', name: 'Hóa Thần', desc: 'Bước vào cảnh giới Hóa Thần.', points: 3, check: (s) => s.realm >= 4 },
  { id: 'luyen_hu', name: 'Luyện Hư', desc: 'Bước vào cảnh giới Luyện Hư.', points: 4, check: (s) => s.realm >= 5 },
  { id: 'dao_to', name: 'Đạo Tổ', desc: 'Chứng đạo, hợp nhất cùng Thiên đạo.', points: 6, check: (s) => s.realm >= 13 },
  { id: 'kills_100', name: 'Trừ yêu trăm trận', desc: 'Hạ 100 yêu thú.', points: 2, check: (s) => (s.progress?.kill || 0) >= 100 },
  { id: 'kills_1000', name: 'Sát khí ngút trời', desc: 'Hạ 1.000 yêu thú.', points: 4, check: (s) => (s.progress?.kill || 0) >= 1000 },
  { id: 'meditate_1h', name: 'Nhất tâm bất loạn', desc: 'Nhập định 1 giờ.', points: 2, check: (s) => (s.progress?.meditate || 0) >= 3600 },
  { id: 'meditate_10h', name: 'Tọa vọng thiên thu', desc: 'Nhập định 10 giờ.', points: 4, check: (s) => (s.progress?.meditate || 0) >= 36000 },
  { id: 'alchemy_10', name: 'Lò lửa tinh thông', desc: 'Luyện thành 10 mẻ đan.', points: 2, check: (s) => (s.progress?.alchemy || 0) >= 10 },
  { id: 'breaks_10', name: 'Mười lần phá cảnh', desc: 'Đột phá thành công 10 lần.', points: 2, check: (s) => (s.progress?.breaks || 0) >= 10 },
  { id: 'pvp_10', name: 'Luận kiếm thập thắng', desc: 'Thắng 10 trận luận kiếm.', points: 3, check: (s) => (s.social?.pvp?.wins || 0) >= 10 },
  {
    id: 'friends_3',
    name: 'Tri kỷ tứ phương',
    desc: 'Kết giao 3 vị đạo hữu.',
    points: 3,
    check: (s) => Object.values(s.social?.friends || {}).filter((f) => (f?.metAt || 0) > 0).length >= 3
  }
];

export function starterConflict(
  relics: Readonly<Record<string, number>> | undefined,
  key: string
): boolean {
  const product = PAVILION_STARTER[key];
  if (!product?.group) return false;
  return Object.entries(PAVILION_STARTER).some(
    ([other, item]) => other !== key && item.group === product.group && Number(relics?.[other]) > 0
  );
}

/** Dấu ấn đã mua là nguồn duy nhất sinh ra destiny lúc tạo đạo thân. */
export function starterDestiny(relics: Readonly<Record<string, number>> | undefined): string {
  for (const [key, item] of Object.entries(PAVILION_STARTER)) {
    if (item.destiny && Number(relics?.[key]) > 0) return item.destiny;
  }
  return 'none';
}

export function pavilionBonus(level: unknown): number {
  return Math.min(20, Math.max(0, Math.floor(Number(level) || 0))) * 0.025;
}

export function pavilionUpgradeCost(level: number): number | null {
  return level >= 20 ? null : level < 5 ? 2 : level < 10 ? 4 : level < 15 ? 8 : 12;
}

export function pavilionRealmReward(realm: number): number {
  return Number.isInteger(realm) && realm > 0 && realm <= 13 ? realm * 5 : 0;
}

export const PAVILION = Object.freeze({
  stats: PAVILION_STATS,
  relics: PAVILION_RELICS,
  starter: PAVILION_STARTER,
  starterGrant: STARTER_GRANT,
  starterTalentMax: STARTER_TALENT_MAX,
  starterConflict,
  starterDestiny,
  bonus: pavilionBonus,
  upgradeCost: pavilionUpgradeCost,
  realmReward: pavilionRealmReward
});

/* ---------- Linh căn ---------- */

export function rootType(roots: readonly number[]): string {
  const n = roots.filter((x) => x >= 50).length;
  return n === 0 ? 'Vô' : ['Thiên', 'Thiên', 'Song', 'Tam hành', 'Tứ hành', 'Ngụy'][n]!;
}

export interface RolledRoots {
  roots: number[];
  rootType: string;
  rootSub: string;
}

/* Không gieo Hỗn Độn; giữ tỷ lệ tương đối của các loại còn lại. */
export function rollRoots(rng: () => number = Math.random): RolledRoots {
  const raw = rng();
  if (raw < 0.02) {
    return {
      roots: [0, 1, 2, 3, 4].map(() => 15 + Math.floor(rng() * 30)),
      rootType: 'Vô',
      rootSub: ''
    };
  }
  const v = 0.015 + ((raw - 0.02) / 0.98) * 0.985;
  const type =
    v < 0.075 ? 'Dị' : v < 0.225 ? 'Thiên' : v < 0.545 ? 'Song' : v < 0.795 ? 'Tam hành' : v < 0.945 ? 'Tứ hành' : 'Ngụy';
  const count = { Thiên: 1, Song: 2, 'Tam hành': 3, 'Tứ hành': 4, Ngụy: 5, Dị: 1 }[type as 'Thiên']!;
  const order = [0, 1, 2, 3, 4];
  for (let i = 4; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const roots = order.map(() => 15 + Math.floor(rng() * 30));
  let rootSub = '';
  if (type === 'Dị') {
    rootSub = ROOT_DI_KEYS[Math.floor(rng() * ROOT_DI_KEYS.length)]!;
    const from = DI_LINH_CAN_INDEX[rootSub]!.from;
    roots[from[Math.floor(rng() * from.length)]!] = 65 + Math.floor(rng() * 36);
  } else {
    order.slice(0, count).forEach((i) => (roots[i] = 65 + Math.floor(rng() * 36)));
  }
  return { roots, rootType: type, rootSub };
}

/* ---------- Xuất thân ---------- */

export function originName(id: string): string {
  const target = LEGACY_RACES[id] || id;
  const found = RACES.find((r) => r[0] === target) || RACES[0]!;
  return found[1];
}

export const raceName = originName;

export function raceLife(race: string, realm = 0): number {
  return Math.round(lifespan(realm) * (RACE_LIFE[race] || 1));
}

export function raceBonus(race: string): Readonly<Record<string, number>> {
  return RACE_BONUS[race] || {};
}

/* Thời gian thực để tiêu hết thọ nguyên khi tu luyện liên tục. */
export interface LifePace {
  secondsPerYear: number;
  lifeSeconds: number;
  leftSeconds: number;
}

export function lifePace(race: string, realm = 0, age = 0): LifePace {
  const pace = aging_speed(realm);
  const life = raceLife(race, realm);
  return {
    secondsPerYear: pace > 0 ? 1 / pace : Infinity,
    lifeSeconds: pace > 0 ? life / pace : Infinity,
    leftSeconds: pace > 0 ? Math.max(0, life - age) / pace : Infinity
  };
}

export function startStone(
  talent: Readonly<Record<string, number>> | undefined,
  meta: { upgrades?: Readonly<Record<string, number>> } | undefined
): number {
  return 380 + (talent?.tuongMao || 0) * 20 + (meta?.upgrades?.stone || 0) * 20;
}

export function rollRace(rng: () => number = Math.random): string {
  const r = rng() * 100;
  let acc = 0;
  for (const [id, , w] of RACES) {
    acc += w;
    if (r < acc) return id;
  }
  return 'pham';
}

const oneOf = <T>(values: readonly T[], rng: () => number): T =>
  values[Math.floor(rng() * values.length)]!;

export function randomName(gender = 'nam', rng: () => number = Math.random): string {
  const given = gender === 'nu' ? NAME_FEMALE : NAME_MALE;
  const fit: string[] = [];
  for (const f of NAME_FAMILY) {
    for (const g of given) {
      if (f.length + 1 + g.length <= NAME_MAX) fit.push(f + ' ' + g);
    }
  }
  for (const g of given) {
    if (g.length <= NAME_MAX) fit.push(g);
  }
  return fit.length
    ? oneOf(fit, rng)
    : oneOf(given, rng).slice(0, NAME_MAX).trim();
}

/* Chỉ chữ cái ASCII, chữ tiếng Việt (NFC) và chữ số; giữa các từ đúng 1 dấu cách. */
const TEXT_CHARS = '0-9A-Za-zÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯư\\u1EA0-\\u1EF9';
export const TEXT_OK = new RegExp('^[' + TEXT_CHARS + ']+(?: [' + TEXT_CHARS + ']+)*$');
const TEXT_BAD = new RegExp('[^' + TEXT_CHARS + ' ]', 'g');

/** Lọc khi gõ: bỏ ký tự không hợp lệ, gộp dấu cách; giữ 1 dấu cách cuối. */
export function sanitizeText(raw: unknown): string {
  return String(raw ?? '')
    .normalize('NFC')
    .replace(TEXT_BAD, '')
    .replace(/ {2,}/g, ' ')
    .replace(/^ /, '');
}

export function cleanName(raw: unknown): string | null {
  const cleaned = String(raw ?? '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length >= 2 && cleaned.length <= NAME_MAX && TEXT_OK.test(cleaned) ? cleaned : null;
}

/* ---------- Đạo lộ ---------- */

export function normalizeBodyBranch(branch: string): string {
  if (Object.hasOwn(BODY_BRANCHES, branch)) return branch;
  return Object.hasOwn(LEGACY_BODY_BRANCHES, branch) ? LEGACY_BODY_BRANCHES[branch]! : '';
}

const NO_BRANCHES = Object.freeze(Object.create(null) as Record<string, never>);

export function branchesFor(path: string) {
  return path === 'the' ? BODY_BRANCHES : path === 'phap' ? PHAP_BRANCHES : NO_BRANCHES;
}
