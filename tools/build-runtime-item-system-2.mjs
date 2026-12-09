#!/usr/bin/env node
/* Sinh data/item-system-2.js từ hai tệp thiết kế 1.0 và 2.0.
   Chạy: node tools/build-runtime-item-system-2.mjs
   Đầu ra là dữ liệu runtime thật: trang bị, đan, bí tịch nhánh, nội kinh, sách nghề. */
import fs from 'node:fs';
import path from 'node:path';
import { POLICY, BRANCHES, alternateAffix } from './item-system-2-data.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const V1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-sources/items/system/base-design.json'), 'utf8'));
const V2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-sources/items/system/design.json'), 'utf8'));
const OUT = path.join(ROOT, 'data/item-system-2.js');

const REALMS = ['Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Độ Kiếp', 'Chân Tiên', 'Kim Tiên', 'Thái Ất', 'Đại La', 'Đạo Tổ'];
const RARITY = ['Phàm phẩm', 'Linh phẩm', 'Huyền phẩm', 'Địa phẩm', 'Thiên phẩm', 'Thiên phẩm', 'Thiên phẩm', 'Thiên phẩm', 'Tiên phẩm', 'Tiên phẩm', 'Tiên phẩm', 'Tiên phẩm', 'Thần phẩm', 'Thánh phẩm'];
const QUALITY_POTENCY = [1, 1.1, 1.22, 1.36, 1.5];
const QUALITY_MULT = [1, 1.12, 1.25, 1.38, 1.5];
const BRANCH_PATH = {
  nho: 'phap', kiem: 'phap', dan: 'phap', cam_tu: 'phap',
  kim_than: 'the', ba_the: 'the', huyen_anh: 'the', cuong_bao_chien_the: 'the'
};
const SLOT_TO_LOAI = { weapon: 'vũ khí', armor: 'giáp', accessory: 'trang sức', artifact: 'pháp khí hỗ trợ' };
const TRADE_TO_THE_LOAI = { dan: 'luyện đan', khi: 'luyện pháp bảo', phu: 'vẽ phù lục' };
const LEGACY_PILL_EFFECT = { combat_tonic: 'CHIEN_DAU', alchemy_preparation: 'CUNG_CO' };
/* Đan dùng thang 14 bậc phẩm chất của data/schema.js, không dùng 8 bậc độ hiếm. */
const PILL_GRADE = [
  ['Phàm phẩm', 'pham'], ['Linh phẩm', 'linh'], ['Huyền phẩm', 'huyen'], ['Địa phẩm', 'dia'],
  ['Thiên phẩm', 'thien'], ['Lục phẩm', 'luc_pham'], ['Thất phẩm', 'that_pham'], ['Bát phẩm', 'bat_pham'],
  ['Cửu phẩm', 'cuu_pham'], ['Tiên đan Hạ', 'tien_dan_ha'], ['Tiên đan Trung', 'tien_dan_trung'],
  ['Tiên đan Thượng', 'tien_dan_thuong'], ['Thần đan', 'than_dan'], ['Thánh đan', 'thanh_dan']
];
const EFFECT_TAG = { CHIEN_DAU: 'chien-dau', CUNG_CO: 'cung-co', KIEP: 'do-kiep', THO_NGUYEN: 'tho-nguyen' };
const RARE_EFFECTS = ['KIEP', 'THO_NGUYEN', 'DOT_PHA', 'CUNG_CO'];
const tierTag = tier => tier <= 4 ? 'ha-gioi' : tier <= 8 ? 'linh-gioi' : 'tien-gioi';
const pillTags = (effect, tier, rare) => [EFFECT_TAG[effect], tierTag(tier), rare ? 'dan-hiem' : 'dan-thuong'];
const pillRare = (effect, tier) => effect === 'KIEP' || effect === 'THO_NGUYEN' || (RARE_EFFECTS.includes(effect) && tier >= 3);
const REALM_KEY = tier => REALMS[tier] || REALMS[REALMS.length - 1];
const RARITY_KEY = tier => RARITY[tier] || RARITY[RARITY.length - 1];
const isBodyBranch = id => BRANCH_PATH[id] === 'the';

const equipDesign = e => ({
  role: e.design?.role || '',
  identity: e.design?.identity || '',
  tradeoff: e.design?.tradeoff || '',
  progression: e.design?.progression || ''
});

const EQUIPMENT = V1.equipment.map(e => {
  const bodyOnly = isBodyBranch(e.branchId);
  const path = BRANCH_PATH[e.branchId] || 'phap';
  const loai = SLOT_TO_LOAI[e.slotRole] || 'trang sức';
  const desc = [e.design?.role, e.design?.identity].filter(Boolean).join(' ');
  return {
    id: e.id, code: e.code, name: e.name, kind: 'EQ', tier: e.tier, sub: 0, rank: e.rank, quality: 1,
    branchId: e.branchId, path, setId: e.setId, slotRole: e.slotRole, slotLabel: e.slotLabel,
    bodyOnly, category: 'Pháp bảo', description: desc || 'Pháp bảo chuyên nhánh.',
    map: e.tier < 5 ? 'Hạ Giới' : e.tier < 9 ? 'Linh Giới' : 'Tiên Giới',
    realm: REALM_KEY(e.tier), grade: RARITY_KEY(e.tier), originalName: e.name,
    design: {
      'mã PB': e.code, 'tên pháp bảo': e.name, 'độ hiếm': RARITY_KEY(e.tier).replace(' phẩm', '').toLowerCase(),
      'loại': loai, 'công dụng': e.design?.role || e.slotLabel,
      'hp cộng': e.baseStats.HP || 0, 'mp cộng': 0, 'atk cộng': e.baseStats.ATK || 0, 'def cộng': e.baseStats.DEF || 0,
      'crit cộng (%)': 0, 'eva cộng (%)': 0, 'sta cộng': 0,
      'yêu cầu': REALM_KEY(e.tier).toLowerCase(), 'nguồn gốc': 'cửa hàng; chế tạo',
      group: 'pháp bảo', designId: e.code
    },
    system2: {
      branchId: e.branchId, path, setId: e.setId, slotRole: e.slotRole, slotLabel: e.slotLabel,
      weights: e.weights, baseStats: e.baseStats, affix: e.affix, alternateAffix: alternateAffix(e), recipe: e.recipe,
      sources: e.sources, design: equipDesign(e), tags: e.tags || []
    },
    recipe: e.recipe, sources: e.sources, tags: e.tags || []
  };
});

const PILL_NUMBER_BASE = 84; // nối tiếp 83 đan cũ; data.test giữ dải số liên tục
const PILLS = V1.pills.map((p, index) => {
  const effect = LEGACY_PILL_EFFECT[p.group] || 'CHIEN_DAU';
  const quality = 1;
  const [grade, gradeId] = PILL_GRADE[p.tier] || PILL_GRADE[PILL_GRADE.length - 1];
  return {
    id: p.id, code: p.code, name: p.name, kind: 'PILL', tier: p.tier, sub: 0, rank: p.rank, quality,
    number: PILL_NUMBER_BASE + index, sourceNumber: PILL_NUMBER_BASE + index, effect, category: 'Đan dược',
    branchId: p.branchId, group: p.group, useCondition: p.useCondition,
    effectProfileId: p.effectProfileId, stateId: p.stateId,
    description: p.design?.identity || p.desc || 'Đan dược chuyên nhánh.',
    map: p.tier < 5 ? 'Hạ Giới' : p.tier < 9 ? 'Linh Giới' : 'Tiên Giới',
    realm: REALM_KEY(p.tier), grade, gradeId,
    originalName: p.name, lore: p.desc || '', desc: p.desc || '',
    useReq: { realmMin: p.tier }, tags: pillTags(effect, p.tier, pillRare(effect, p.tier)),
    recipe: {
      explicit: true,
      herbs: { ...p.recipe.herbs }, alternativeHerbs: { ...(p.recipe.alternativeHerbs || {}) },
      alternativeRule: p.recipe.alternativeRule || '', batchYield: p.recipe.batchYield || 3,
      fee: p.recipe.fee || '', timeSeconds: p.recipe.timeSeconds || null
    },
    design: {
      group: 'đan dược', role: p.design?.role || '', identity: p.design?.identity || '',
      tradeoff: p.design?.tradeoff || '', progression: p.design?.progression || ''
    },
    system2: {
      branchId: p.branchId, group: p.group, useCondition: p.useCondition,
      effects: p.effects, negativeEffects: p.negativeEffects,
      durationOwnActions: p.durationOwnActions, durationSeconds: p.durationSeconds,
      qualityPotency: QUALITY_POTENCY, design: p.design
    },
    effects: p.effects, negativeEffects: p.negativeEffects,
    durationOwnActions: p.durationOwnActions, durationSeconds: p.durationSeconds
  };
});

const SKILL_USE = { attack: 'công kích', guard: 'phòng ngự', heal: 'hồi phục', evade: 'thân pháp', utility: 'thân pháp' };
const SKILL_EFFECT = { attack: 'SAT', guard: 'PHONG', heal: 'PHONG', evade: 'TOC', utility: 'TOC' };
const BRANCH_MANUALS = V2.manuals.map(m => {
  const first = m.skills?.[0] || {};
  const use = SKILL_USE[first.kind] || 'công kích';
  return {
  id: m.id, code: m.code, name: m.name, kind: 'BT', tier: m.tier, sub: 0, rank: 4 * m.tier,
  quality: 1, category: 'Công pháp', effect: SKILL_EFFECT[first.kind] || 'SAT',
  description: m.desc || m.identity || '',
  map: m.tier < 5 ? 'Hạ Giới' : m.tier < 9 ? 'Linh Giới' : 'Tiên Giới',
  realm: REALM_KEY(m.tier), grade: RARITY_KEY(m.tier), originalName: m.name,
  bodyOnly: false, // opposite-path manuals are learnable at reduced affinity
  design: {
    group: 'công pháp', 'tên công pháp': m.name, 'hệ': m.element, 'công dụng': use,
    'tiêu hao mp': first.mpPct || .06, 'hồi chiêu (giây)': first.cooldown || 6,
    atk_multiplier: first.kind === 'attack' ? first.multiplier : undefined,
    def_bonus: first.kind === 'guard' ? first.value : undefined,
    heal: first.kind === 'heal' ? Math.max(1, Math.round((first.value || 0) * (first.value < 1 ? 100 : 1))) : undefined,
    'buff stat': first.kind === 'evade' ? 'eva' : undefined,
    'buff giá trị': first.kind === 'evade' ? first.value : undefined,
    'thời gian buff (giây)': (first.kind === 'evade' || first.kind === 'guard') ? first.seconds : undefined,
    'yêu cầu': REALM_KEY(m.tier).toLowerCase(), 'nguồn gốc': 'cửa hàng; chế tạo',
    'mô tả': m.desc || '', group2: 'bí tịch nhánh', designId: m.code
  },
  system2: {
    school: 'ngoai', branchId: m.branchId, path: m.path, tier: m.tier, element: m.element,
    identity: m.identity, weakness: m.weakness, passive: m.passive, skills: m.skills,
    desc: m.desc, qualityTable: QUALITY_MULT, merge: true
  },
  tags: ['bi-tich', 'dao-lo', m.branchId]
  };
});

const NOI_STAT = { 'BT-NOI-001': 'rate', 'BT-NOI-002': 'guard', 'BT-NOI-003': 'heal', 'BT-NOI-004': 'controlResist' };
const NOI_MANUALS = V2.noiManuals.map(m => {
  const effect = m.code === 'BT-NOI-002' || m.code === 'BT-NOI-004' ? 'PHONG' : 'TOC';
  return {
  id: m.id, code: m.code, name: m.name, kind: 'BT', tier: m.tier, sub: 0, rank: 4 * m.tier,
  quality: 1, category: effect === 'PHONG' ? 'Công pháp' : 'Bí tịch', effect,
  description: m.effect || m.identity || '',
  map: m.tier < 5 ? 'Hạ Giới' : m.tier < 9 ? 'Linh Giới' : 'Tiên Giới',
  realm: REALM_KEY(m.tier), grade: RARITY_KEY(m.tier), originalName: m.name,
  design: {
    group: 'bí tịch', 'thể loại': 'luyện khí', 'hệ': m.element, 'công dụng': m.effect || m.identity,
    'tên bí tịch': m.name, 'độ hiếm': RARITY_KEY(m.tier).replace(' phẩm', '').toLowerCase(),
    'yêu cầu học': REALM_KEY(m.tier).toLowerCase(), 'nguồn gốc': 'cửa hàng; chế tạo',
    'yêu cầu': REALM_KEY(m.tier).toLowerCase(), 'mô tả': m.desc || '', designId: m.code
  },
  system2: {
    school: 'noi', branchId: null, path: null, tier: m.tier, element: m.element,
    identity: m.identity, weakness: m.weakness, values: m.values, stat: NOI_STAT[m.code] || 'rate',
    effect: m.effect, desc: m.desc, qualityTable: QUALITY_MULT
  },
  tags: ['noi-kinh', 'dao-lo']
  };
});

const PROFESSION_BOOKS = V2.professionBooks.map(b => ({
  id: b.id, code: b.code, name: b.name, kind: 'BT', tier: b.tier, sub: b.sub, rank: b.rank,
  quality: b.sub + 1, category: 'Bí tịch', effect: 'DAN',
  description: b.desc || b.effect || '',
  map: b.tier < 5 ? 'Hạ Giới' : b.tier < 9 ? 'Linh Giới' : 'Tiên Giới',
  realm: REALM_KEY(b.tier), grade: RARITY_KEY(b.tier), originalName: b.name,
  design: {
    group: 'bí tịch', 'thể loại': TRADE_TO_THE_LOAI[b.trade], 'công dụng': b.effect,
    'tên bí tịch': b.name, 'độ hiếm': RARITY_KEY(b.tier).replace(' phẩm', '').toLowerCase(),
    'yêu cầu học': REALM_KEY(b.tier).toLowerCase(), 'nguồn gốc': 'cửa hàng; chế tạo',
    'yêu cầu': REALM_KEY(b.tier).toLowerCase(), 'mô tả': b.desc || '', designId: b.code
  },
  system2: {
    school: 'nghe', trade: b.trade, tradeLabel: b.tradeLabel, tier: b.tier, sub: b.sub, rank: b.rank,
    craftTierCap: b.craftTierCap, effectId: b.effectId, effectValue: b.effectValue, effect: b.effect,
    desc: b.desc, recipe: b.recipe
  },
  recipe: b.recipe,
  tags: ['bi-tich-nghe', 'dao-lo', b.trade]
}));

const SETS = V1.sets.map(s => ({
  ...s,
  path: BRANCH_PATH[s.branchId] || 'phap',
  bodyOnly: isBodyBranch(s.branchId)
}));

const API = {
  schemaVersion: '2.0-runtime',
  source: 'docs/superpowers/specs/2026-12-06-*-design.json',
  QUALITY_POTENCY,
  POLICY, BRANCHES,
  QUALITY_MULT,
  BRANCH_PATH,
  EQUIPMENT, PILLS, BRANCH_MANUALS, NOI_MANUALS, PROFESSION_BOOKS, SETS,
  AFFIXES: V1.affixDefinitions,
  SHARED_PILLS: V1.sharedPills
};

const json = value => JSON.stringify(value, null, 1);
const header = `// @ts-nocheck - dữ liệu sinh tự động từ thiết kế 1.0/2.0
/* HỆ THỐNG VẬT PHẨM 2.0 · DỮ LIỆU RUNTIME
   Sinh bởi tools/build-runtime-item-system-2.mjs. Đừng sửa tay.
   Nguồn: asset-sources/items/system/base-design.json
          asset-sources/items/system/design.json */
const root = typeof window !== 'undefined' ? window : globalThis;
const API = ${json(API)};
root.HU_ITEM_SYSTEM_2 = API;
export default API;
export { API as 'module.exports' };
`;
fs.writeFileSync(OUT, header, 'utf8');
console.log('Đã xuất:', OUT);
console.log('Trang bị:', EQUIPMENT.length, '· Đan:', PILLS.length, '· Bí tịch nhánh:', BRANCH_MANUALS.length, '· Nội kinh:', NOI_MANUALS.length, '· Sách nghề:', PROFESSION_BOOKS.length);
