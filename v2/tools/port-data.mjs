/**
 * Sinh file dữ liệu TS trong `packages/content/src/data/` từ dữ liệu legacy.
 *
 * Chạy: node tools/port-data.mjs
 *
 * Mục tiêu là chép nguyên giá trị (không đổi số, không đổi thứ tự) để các
 * bước port sau có thể so khớp từng con số với bản cũ. Khi Phase 1 xong và
 * `data/` legacy bị bỏ, script này cũng bị bỏ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const v2Root = path.resolve(here, '..');
const legacyRoot = path.resolve(v2Root, '..');
const outDir = path.join(v2Root, 'packages/content/src/data');

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function format(value, indent = 0, width = 0) {
  const pad = '  '.repeat(indent);
  const childPad = '  '.repeat(indent + 1);

  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error(`Số không hữu hạn: ${value}`);
    return JSON.stringify(value);
  }
  if (typeof value === 'boolean') return String(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const inline = `[${value.map((item) => format(item, 0, 0)).join(', ')}]`;
    if (!inline.includes('\n') && width + inline.length <= 100) return inline;
    return `[\n${value.map((item) => `${childPad}${format(item, indent + 1, 0)}`).join(',\n')}\n${pad}]`;
  }

  const entries = Object.entries(value);
  if (entries.length === 0) return '{}';
  return `{\n${entries
    .map(([key, item]) => {
      const name = IDENT.test(key) ? key : JSON.stringify(key);
      return `${childPad}${name}: ${format(item, indent + 1, childPad.length + name.length + 2)}`;
    })
    .join(',\n')}\n${pad}}`;
}

function emit({ relPath, header, exports }) {
  const parts = [`/**\n * ${header}\n */\n`];
  for (const [name, value] of exports) {
    parts.push(`export const ${name} = ${format(value)} as const;\n`);
  }
  const target = path.join(outDir, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, parts.join('\n'));
  console.log(`wrote ${path.relative(v2Root, target)}`);
}

const balance = (await import(path.join(legacyRoot, 'data/balance.js'))).default;
const body = (await import(path.join(legacyRoot, 'data/body.js'))).default;
const roots = (await import(path.join(legacyRoot, 'data/roots.js'))).default;

emit({
  relPath: 'balance.ts',
  header:
    'Bảng cân bằng gốc, chép nguyên từ `data/balance.js` (legacy) để giữ đúng\n' +
    ' * từng con số. Không sửa tay: mọi thay đổi cân bằng phải đi kèm test parity.\n' +
    ' * Sinh lại bằng `node tools/port-data.mjs`.',
  exports: [
    [
      'BALANCE',
      {
        REALMS: balance.REALMS,
        STAGES: balance.STAGES,
        BOLTS: balance.BOLTS,
        PHAM: balance.PHAM,
        SUBPHAM: balance.SUBPHAM,
        P: balance.P,
        LINH_CAN_RATE: balance.LINH_CAN_RATE,
        LINH_CAN_COMBAT: balance.LINH_CAN_COMBAT,
        LINH_CAN_TRIB: balance.LINH_CAN_TRIB,
        MONSTER_MULT: balance.MONSTER_MULT,
        ASCEND_BOLTS: balance.ASCEND_BOLTS,
        DO_KIEP_ALT: balance.DO_KIEP_ALT,
        COINS: balance.COINS,
        COIN_OF_REALM: balance.COIN_OF_REALM,
        INCOME_SHARE: balance.INCOME_SHARE,
        LOOT_MULT: balance.LOOT_MULT,
        YAO_SUB: balance.YAO_SUB,
        BARTER_LIQ: balance.BARTER_LIQ,
        HERB_AGE: balance.HERB_AGE,
        DAN_TABLE: balance.DAN_TABLE,
        DAN_LOAI: balance.DAN_LOAI,
        CONG_PHAP: balance.CONG_PHAP,
        PHAM_TIER: balance.PHAM_TIER
      }
    ]
  ]
});

emit({
  relPath: 'body.ts',
  header:
    'Thể tu: 9 đại cảnh giới × 3 tiểu cảnh giới, chép nguyên từ `data/body.js`.\n' +
    ' * Sinh lại bằng `node tools/port-data.mjs`.',
  exports: [
    [
      'BODY',
      {
        SLOTS: body.SLOTS,
        STAGES: body.STAGES,
        STAGE_NAMES: body.STAGE_NAMES,
        WORLD_NAMES: body.WORLD_NAMES,
        REALMS: body.REALMS,
        ASCENSION: body.ASCENSION,
        ACUPOINTS: body.ACUPOINTS,
        ACUPOINT_GROUPS: body.ACUPOINT_GROUPS,
        PER_GROUP: body.PER_GROUP,
        MAIN_PER_GROUP: body.MAIN_PER_GROUP,
        EXPANSION_PER_GROUP: body.EXPANSION_PER_GROUP,
        MAX_PER_GROUP: body.MAX_PER_GROUP,
        MAIN_ACUPOINTS: body.MAIN_ACUPOINTS,
        MAX_ACUPOINTS: body.MAX_ACUPOINTS,
        EXPANSION_REALM: body.EXPANSION_REALM,
        LIFE_BASE: body.LIFE_BASE,
        LIFE_GROWTH: body.LIFE_GROWTH,
        LIFE_USE: body.LIFE_USE,
        GUARDIAN_REALM: body.GUARDIAN_REALM,
        GUARDIAN_COOLDOWN: body.GUARDIAN_COOLDOWN,
        GUARDIAN_HP: body.GUARDIAN_HP
      }
    ]
  ]
});

emit({
  relPath: 'roots.ts',
  header:
    'Phân loại linh căn (tài liệu B2), chép nguyên từ `data/roots.js`.\n' +
    ' * Sinh lại bằng `node tools/port-data.mjs`.',
  exports: [
    [
      'ROOTS',
      {
        ELEMENTS: roots.ELEMENTS,
        DI_LINH_CAN: roots.DI_LINH_CAN,
        DI_KEYS: roots.DI_KEYS,
        CHAOS: roots.CHAOS,
        GROUPS: roots.GROUPS,
        TYPES: roots.TYPES
      }
    ]
  ]
});

const character = (await import(path.join(legacyRoot, 'data/character.js'))).default;

emit({
  relPath: 'character.ts',
  header:
    'Khởi nguyên, thiên mệnh, đạo lộ — dữ liệu thuần chép từ `data/character.js`.\n' +
    ' * Phần có hàm (hiệu ứng thiên phú, thành tựu, Thiên Mệnh Các) nằm ở\n' +
    ' * `packages/engine/src/character.ts`.\n' +
    ' * Sinh lại bằng `node tools/port-data.mjs`.',
  exports: [
    [
      'CHARACTER_DATA',
      {
        RACES: character.RACES,
        LEGACY_RACES: character.LEGACY_RACES,
        NAME_MAX: character.NAME_MAX,
        TALENT_MAX: character.TALENT_MAX,
        META_UPGRADES: character.META_UPGRADES,
        PAVILION_STATS: character.PAVILION.stats,
        PAVILION_RELICS: character.PAVILION.relics,
        PAVILION_STARTER: character.PAVILION.starter,
        STARTER_GRANT: character.PAVILION.starterGrant,
        STARTER_TALENT_MAX: character.PAVILION.starterTalentMax,
        RACE_LIFE: character.RACE_LIFE,
        RACE_BONUS: character.RACE_BONUS,
        PATHS: character.PATHS,
        PHAP_BRANCHES: character.PHAP_BRANCHES,
        BODY_BRANCHES: character.BODY_BRANCHES,
        LEGACY_BODY_BRANCHES: character.LEGACY_BODY_BRANCHES,
        DEMON: character.DEMON,
        DEFAULT_PATH: character.DEFAULT_PATH
      }
    ]
  ]
});

const schema = (await import(path.join(legacyRoot, 'data/schema.js'))).default;

emit({
  relPath: 'schema.ts',
  header:
    'Enum vật phẩm: effect, phẩm cấp, độ hiếm, cấp bậc, phẩm chất, tag.\n' +
    ' * Chép nguyên từ `data/schema.js`; hàm tra cứu nằm ở `packages/content/src/schema.ts`.\n' +
    ' * Sinh lại bằng `node tools/port-data.mjs`.',
  exports: [
    [
      'SCHEMA_DATA',
      {
        EFFECTS: schema.EFFECTS,
        NON_PILL_EFFECTS: schema.NON_PILL_EFFECTS,
        ALL_EFFECTS: schema.ALL_EFFECTS,
        GRADES: schema.GRADES,
        RARITIES: schema.RARITIES,
        RANKS: schema.RANKS,
        QUALITIES: schema.QUALITIES,
        RARITY_BY_TIER: schema.RARITY_BY_TIER,
        TAGS: schema.TAGS,
        EFFECT_TAGS: schema.EFFECT_TAGS
      }
    ]
  ]
});
