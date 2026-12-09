// Kiểm tra và xuất dữ liệu thiết kế Hệ thống vật phẩm 2.0.
// Chạy: node tools/build-item-system-2.mjs
import fs from 'node:fs';
import path from 'node:path';
import C from '../data/catalog.js';
import F from '../data/formulas.js';
import B from '../data/balance.js';
import M from '../data/manuals.js';
import {
  QUALITY_LABELS, QUALITY_POWER, QUALITY_POTENCY, AFFINITY, POWER_MODEL, CAPS, POLICY, alternateAffix,
  BRANCH_MANUALS, NOI_MANUALS, PROFESSION_BOOKS, BRANCHES, RECIPE_RULES,
  ECONOMY, QA_CASES, CHANGES_FROM_V1
} from './item-system-2-data.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SPEC_DIR = path.join(ROOT, 'docs/superpowers/specs');
const SOURCE_DIR = path.join(ROOT, 'asset-sources/items/system');
const V1 = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'base-design.json'), 'utf8'));
const BY_CODE = new Map(C.ITEMS.map(x => [x.code, x]));
const checks = [];
const fail = [];
const ok = (name, detail = '') => { checks.push({ ok: true, name, detail }); };
const bad = (name, detail = '') => { checks.push({ ok: false, name, detail }); fail.push(name + (detail ? ': ' + detail : '')); };
const assert = (cond, name, detail = '') => { if (cond) ok(name, detail); else bad(name, detail); return cond; };
const unique = xs => new Set(xs).size === xs.length;
const price = (tier, sub = 0) => F.price_ha(tier, sub);

// ---------- 1. Nền 1.0 ----------
assert(V1.equipment.length === 32, '32 trang bị nền', String(V1.equipment.length));
assert(V1.pills.length === 24, '24 đan chuyên nhánh', String(V1.pills.length));
assert(V1.sharedPills.length === 4, '4 đan dùng chung', String(V1.sharedPills.length));
assert(V1.sets.length === 8, '8 bộ trang bị', String(V1.sets.length));
assert(V1.branches.length === 8, '8 nhánh', String(V1.branches.length));
assert(V1.equipment.every(x => Math.abs(Object.values(x.weights).reduce((a, b) => a + b, 0) - 0.15) < 1e-9), 'Mỗi món ngân sách 0,15');
assert(V1.sets.every(s => V1.equipment.filter(e => e.setId === s.id).length === 4), 'Mỗi bộ đúng 4 món');

// ---------- 2. Bí tịch ----------
assert(BRANCH_MANUALS.length === 8, '8 dòng bí tịch chủ động', String(BRANCH_MANUALS.length));
assert(NOI_MANUALS.length === 4, '4 dòng nội kinh', String(NOI_MANUALS.length));
assert(PROFESSION_BOOKS.length === 15, '15 sách nghề', String(PROFESSION_BOOKS.length));
const newCodes = [...BRANCH_MANUALS, ...NOI_MANUALS, ...PROFESSION_BOOKS].map(x => x.code);
const newNames = [...BRANCH_MANUALS, ...NOI_MANUALS, ...PROFESSION_BOOKS].map(x => x.name);
assert(unique(newCodes), 'Mã bí tịch mới duy nhất', String(newCodes.length));
assert(unique(newNames), 'Tên bí tịch mới duy nhất', String(newNames.length));
assert([...BRANCH_MANUALS, ...NOI_MANUALS, ...PROFESSION_BOOKS].every(m => !BY_CODE.has(m.code) || BY_CODE.get(m.code).id === m.id), 'Không trùng mã catalog hiện có');
assert([...BRANCH_MANUALS, ...NOI_MANUALS, ...PROFESSION_BOOKS].every(m => !C.ITEMS.some(x => x.name === m.name && x.id !== m.id)), 'Không trùng tên catalog hiện có');
assert(BRANCH_MANUALS.every(m => m.skills.length === 5), 'Mỗi dòng bí tịch đúng 5 tầng');
assert(BRANCH_MANUALS.every(m => m.skills.map(s => s.tier).join(',') === '1,2,3,4,5'), 'Tầng kỹ năng 1-5 liên tục');
assert(BRANCH_MANUALS.every(m => m.skills.every(s => ['attack', 'guard', 'heal', 'evade', 'utility'].includes(s.kind))), 'Loại kỹ năng hợp lệ');
assert(BRANCH_MANUALS.every(m => m.skills.every(s => s.mpPct > 0 && s.mpPct <= CAPS.mpCost)), 'MP trong trần 45%');
assert(BRANCH_MANUALS.every(m => m.skills.every(s => s.cooldown > 0)), 'Hồi chiêu dương');
assert(BRANCH_MANUALS.every(m => m.skills.filter(s => s.ultimate).length === 1 && m.skills[4].ultimate && m.skills[4].oncePerBattle), 'Đúng một chiêu cuối mỗi dòng, một lần mỗi trận');
assert(BRANCH_MANUALS.every(m => BRANCHES.some(b => b.id === m.branchId && b.manualCode === m.code)), 'Mã dòng khớp bảng nhánh');
assert(BRANCHES.every(b => V1.sets.some(s => s.name === b.set)), 'Tên bộ khớp thiết kế 1.0');
assert(BRANCHES.every(b => b.pills.every(code => V1.pills.some(p => p.code === code))), 'Ba đan chuyên nhánh tồn tại');
assert(BRANCHES.every(b => V1.sharedPills.some(p => p.code === b.shared)), 'Đan dùng chung tồn tại');
assert(QUALITY_POWER.length === 5 && QUALITY_POWER[4] <= CAPS.manualPower, 'Hệ số phẩm bí tịch không vượt trần 1,50');
assert(AFFINITY.opposite.ultimate === false, 'Sách khác đạo lộ không dùng chiêu cuối');

// ---------- 3. Nghề ----------
const ranks = PROFESSION_BOOKS.filter(x => x.trade === 'dan').map(x => x.rank);
assert(ranks.every((v, i) => i === 0 || v > ranks[i - 1]), 'Rank sách nghề tăng dần');
assert(PROFESSION_BOOKS.every(x => x.craftTierCap >= x.tier), 'Cấp chế tạo không thấp hơn tier sách');
const rarePills = C.ITEMS.filter(x => x.kind === 'PILL' && M.isRarePill(x));
const danBooks = PROFESSION_BOOKS.filter(x => x.trade === 'dan');
const gateOk = rarePills.every(p => danBooks.some(b => b.rank >= p.tier + 2 && b.craftTierCap >= p.tier));
assert(gateOk, 'Sách nghề đan mở được mọi đan hiếm theo cổng tier + 2', rarePills.map(p => p.code + '@' + p.tier).join(', '));
assert(PROFESSION_BOOKS.every(x => x.rank >= x.tier), 'Sách nghề không thấp hơn tier chế tạo cơ bản');
assert(['dan', 'khi', 'phu'].every(t => PROFESSION_BOOKS.filter(x => x.trade === t).length === 5), 'Mỗi nghề đúng 5 cấp');

// ---------- 4. Công thức ----------
const matCodes = new Set(C.ITEMS.filter(x => ['MAT', 'HERB', 'INK', 'CAT'].includes(x.kind)).map(x => x.code));
const recipeCodes = new Set();
for (const b of PROFESSION_BOOKS) {
  const r = b.recipe;
  for (const code of [r.paper, r.ink, r.wood]) recipeCodes.add(code);
}
assert([...recipeCodes].every(code => BY_CODE.has(code)), 'Nguyên liệu sách nghề tồn tại', [...recipeCodes].join(','));
assert(RECIPE_RULES.manualMerge.copies === 3 && RECIPE_RULES.manualMerge.catalyst === 'MAT-035', 'Quy tắc ghép bí tịch');
assert(RECIPE_RULES.qualityUpgrade.success.includes('30%'), 'Định phẩm có rủi ro ở Tuyệt');
assert(RECIPE_RULES.talisman.yield.startsWith('2'), 'Phù chế theo lô 2');

// ---------- 5. Kinh tế ----------
const antiArb = [];
const buyUnit = code => {
  const x = BY_CODE.get(code);
  if (!x) throw new Error('Missing audited ingredient: ' + code);
  const discount = 1 - POLICY.pricing.maxNpcDiscount; // ưu đãi NPC tối đa 30%, dùng để kiểm bảo thủ
  if (x.kind === 'HERB') {
    const ageMin = B.HERB_AGE[x.tier]?.[0] ?? null;
    return F.shop_buy_price(F.herb_price(x.tier, 0, ageMin)) * discount;
  }
  return F.shop_buy_price(F.price_ha(x.tier, 0)) * discount;
};
// Bí tịch: 3 bản cùng phẩm + mực + phí > bán bản +1
for (const sub of [0, 1, 2, 3]) {
  const tier = 2;
  const cost = 3 * price(tier, sub) + buyUnit('MAT-035') + 0.5 * price(tier, sub);
  const sell = 0.4 * price(tier, sub + 1);
  antiArb.push({ kind: 'Ghép bí tịch', tier, sub, cost, sell, margin: cost - sell, ok: cost > sell });
}
// Sách nghề: đúng nguyên liệu công thức + phí theo phẩm > bán 40%
for (const b of PROFESSION_BOOKS) {
  const r = b.recipe;
  const cost = r.paperCount * buyUnit(r.paper) + r.inkCount * buyUnit(r.ink) + r.woodCount * buyUnit(r.wood) + 0.5 * price(b.tier, b.sub);
  const sell = 0.4 * price(b.tier, b.sub);
  antiArb.push({ kind: 'Sách nghề ' + b.code, tier: b.tier, sub: b.sub, cost, sell, margin: cost - sell, ok: cost > sell });
}
// Định phẩm: 4Q vật liệu + trợ luyện + 25% phí > chênh giá trị
for (let sub = 0; sub < 4; sub++) {
  const tier = 2, q = 2 ** sub;
  const cost = 4 * q * buyUnit('MAT-009') + buyUnit('MAT-013') + 0.25 * 3 * price(tier, sub + 1) * (1 - POLICY.professions.maxForgeFeeDiscount);
  const gain = 0.4 * 3 * (price(tier, sub + 1) - price(tier, sub));
  antiArb.push({ kind: 'Định phẩm', tier, sub, cost, sell: gain, margin: cost - gain, ok: cost > gain });
}
// Đan: đúng linh thảo công thức chính/thay + phí > 3 viên bán 25%, luôn Tuyệt
for (const p of V1.pills) {
  for (const [label, herbs] of [['chính', p.recipe.herbs], ['thay', p.recipe.alternativeHerbs]]) {
    const cost = Object.entries(herbs).reduce((sum, [code, n]) => sum + n * buyUnit(code), 0) + 0.1 * price(p.tier, 0);
    const sell = 3 * 0.25 * price(p.tier, 0) * 1.5;
    antiArb.push({ kind: 'Đan ' + p.code + ' (' + label + ')', tier: p.tier, sub: 0, cost, sell, margin: cost - sell, ok: cost > sell });
  }
}
// Trang bị: 2 vật liệu chính (hoặc 3 thay thế) × 2^(phẩm-1) + phí > bán 40%
for (const e of V1.equipment) {
  for (let q = 1; q <= POLICY.maxForgeQuality; q++) {
    for (const [label, mat, base] of [['chính', e.recipe.main.material, e.recipe.main.countAtQuality1], ['thay', e.recipe.alternative.material, e.recipe.alternative.countAtQuality1]]) {
      const count = base * 2 ** (q - 1);
      const cost = count * buyUnit(mat) + 0.1 * 3 * price(e.tier, q - 1) * (1 - POLICY.professions.maxForgeFeeDiscount);
      const sell = 0.4 * 3 * price(e.tier, q - 1);
      antiArb.push({ kind: 'Trang bị ' + e.code + ' (' + label + ', ' + QUALITY_LABELS[q - 1] + ')', tier: e.tier, sub: q - 1, cost, sell, margin: cost - sell, ok: cost > sell });
    }
  }
}
// New-workshop TAL batches only: legacy definitions and their resale prices stay intact.
// Audit every quality, not just ideal output; discrete ink uses the cheapest legal ceil.
for (const talisman of C.ITEMS.filter(x => x.kind === 'TAL')) {
  const { tier, code } = talisman;
  const band = tier <= 4 ? ['MAT-003', 'INK-HG'] : tier <= 9 ? ['MAT-035', 'INK-LG'] : ['MAT-042', 'INK-TG'];
  const herb = C.ITEMS.filter(x => x.kind === 'HERB' && x.tier === tier)
    .sort((a, b) => buyUnit(a.code) - buyUnit(b.code) || a.code.localeCompare(b.code))[0];
  if (!herb) throw new Error('Missing same-tier TAL herb: ' + code);
  for (let outputSub = 0; outputSub <= 4; outputSub++) {
    for (const batchYield of POLICY.talisman.professionYields) {
      const scale = batchYield * 2 ** outputSub;
      const inkDiscount = POLICY.professions.maxInkDiscount;
      const feeDiscount = POLICY.professions.maxForgeFeeDiscount;
      const ingredients = {
        paper: { code: band[0], count: POLICY.talisman.paperPerOutput * scale },
        ink: { code: band[1], count: Math.ceil(POLICY.talisman.inkPerOutput * scale * (1 - inkDiscount)) },
        herb: { code: herb.code, count: POLICY.talisman.herbsPerOutput * scale }
      };
      const materialCost = Object.values(ingredients).reduce((sum, x) => sum + x.count * buyUnit(x.code), 0);
      const fee = POLICY.talisman.feeRatio * batchYield * price(tier, outputSub) * (1 - feeDiscount);
      const cost = materialCost + fee;
      const sell = batchYield * POLICY.pricing.defaultSaleRatio * price(tier, outputSub);
      antiArb.push({ category: 'talisman', kind: 'Phù ' + code, code, tier, sub: outputSub,
        outputSub, yield: batchYield, npcDiscount: POLICY.pricing.maxNpcDiscount,
        feeDiscount, inkDiscount, ingredients, materialCost, fee,
        cost, sell, margin: cost - sell, ok: cost > sell });
    }
  }
}
const arbFails = antiArb.filter(x => !x.ok);
assert(arbFails.length === 0, 'Không có vòng kinh tế sinh lời', arbFails.map(x => x.kind).join(', '));

// ---------- 6. Xuất dữ liệu ----------
const data = {
  schemaVersion: '2.0',
  status: 'proposal',
  date: '2026-12-06',
  game: 'Hư Giới',
  language: 'vi',
  requestedScope: 'Thiết kế lại hệ thống trang bị, đan dược, bí tịch và công thức chế tạo.',
  assumptions: [
    'Game idle PvE đơn nhân, Lịch luyện và Sinh Tử Đài so CP; không giả định PvP theo lượt.',
    'Giữ hai đạo lộ gốc Pháp/Thể, tám nhánh thực, bốn ô trang bị tự do, bốn ô ngoại tu và bốn ô nội tu.',
    'Giữ bảy cấp bậc, năm phẩm chất, mười bốn tier cảnh giới và ba loại tiền hiện có.',
    'Bí tịch nghề mở nghề, không chiếm ô; đan hiếm cần rank sách nghề.',
    'Không thêm gacha, khí linh, ô trang bị mới, cảnh giới mới hoặc tiền tệ mới.'
  ],
  changesFromV1: CHANGES_FROM_V1,
  policy: POLICY,
  alternateAffixes: V1.equipment.map(e => ({ code: e.code, slotRole: e.slotRole, original: e.affix, alternate: alternateAffix(e) })),
  powerModel: POWER_MODEL,
  caps: CAPS,
  branches: BRANCHES,
  manuals: BRANCH_MANUALS,
  noiManuals: NOI_MANUALS,
  professionBooks: PROFESSION_BOOKS,
  recipes: {
    rules: RECIPE_RULES,
    equipment: V1.equipment.map(e => ({ code: e.code, name: e.name, tier: e.tier, main: e.recipe.main, alternative: e.recipe.alternative, feeRule: e.recipe.feeRule, output: e.recipe.output, success: e.recipe.success })),
    pills: V1.pills.map(p => ({ code: p.code, name: p.name, tier: p.tier, herbs: p.recipe.herbs, alternativeHerbs: p.recipe.alternativeHerbs, batchYield: p.recipe.batchYield, fee: p.recipe.fee })),
    manualMerge: [...BRANCH_MANUALS, ...NOI_MANUALS].map(m => ({ code: m.code, name: m.name, copies: 3, catalyst: 'MAT-035', fee: '0.50 × F.price_ha(tier, sub)', outputSub: 'sub + 1' })),
    professionBooks: PROFESSION_BOOKS.map(b => ({ code: b.code, name: b.name, trade: b.trade, rank: b.rank, recipe: b.recipe })),
    talisman: { rule: RECIPE_RULES.talisman, items: C.ITEMS.filter(x => x.kind === 'TAL').map(x => x.code) }
  },
  economy: ECONOMY,
  antiArbitrage: antiArb,
  qaCases: QA_CASES,
  qaSummary: { total: checks.length, passed: checks.filter(x => x.ok).length, failed: fail.length, failures: fail }
};

fs.mkdirSync(SPEC_DIR, { recursive: true });
fs.writeFileSync(path.join(SOURCE_DIR, 'design.json'), JSON.stringify(data, null, 2));

// ---------- 7. Phụ lục ----------
const mdTable = (headers, rows) => [
  '| ' + headers.join(' | ') + ' |',
  '| ' + headers.map(() => '---').join(' | ') + ' |',
  ...rows.map(r => '| ' + r.join(' | ') + ' |')
].join('\n');

const appendix = [
  '# Phụ lục dữ liệu — Hệ thống vật phẩm 2.0',
  '',
  'Tệp này được sinh tự động từ `tools/build-item-system-2.mjs`. Không sửa tay.',
  '',
  '## 1. Bảng nhánh và bí tịch chủ động',
  '',
  mdTable(['Nhánh', 'Đạo lộ', 'Bộ trang bị', 'Bí tịch', 'Ba đan', 'Đan dùng chung'], BRANCHES.map(b => [
    b.name, b.path, b.set, b.manualCode, b.pills.join(', '), b.shared
  ])),
  '',
  '## 2. Năm tầng kỹ năng của tám dòng bí tịch',
  ''
];
for (const m of BRANCH_MANUALS) {
  appendix.push('### ' + m.name + ' (`' + m.code + '`)', '', m.identity, '', '**Điểm yếu:** ' + m.weakness, '');
  appendix.push(mdTable(['Tầng', 'Tên', 'Loại', 'MP', 'Hồi', 'Hệ số / giá trị', 'Rider / đánh đổi'], m.skills.map(s => [
    s.tier, s.name, s.kind, Math.round(s.mpPct * 100) + '%', s.cooldown + 's',
    s.multiplier ? '×' + s.multiplier.toFixed(2) : s.value !== undefined ? (s.shieldPct ? Math.round(s.value * 100) + '% HP' : s.value) : '—',
    (s.rider || '') + (s.drawback ? ' **Đánh đổi:** ' + s.drawback : '')
  ])));
  appendix.push('', '**Ngộ đạo:** ' + m.passive.name + ' — ' + m.passive.effect, '');
}
appendix.push('### Chi phí ngộ đạo', '',
  'Tiêu 1 linh tài cùng bậc: nguyên liệu MAT đầu tiên tồn tại ở tier sách; riêng tier 13 dùng Đạo Tâm Mảnh (MAT-052). Tier 2 dùng Lôi Tinh (MAT-009). Phí = F.price_ha(book.tier, book.sub); không phụ thuộc cảnh giới người chơi.', '');
appendix.push(mdTable(['Tier sách', 'Linh tài', 'Số lượng'], Object.entries(POLICY.enlightenment.catalystByTier).map(([tier, code]) => [tier, (BY_CODE.get(code)?.name || code) + ' (' + code + ')', POLICY.enlightenment.catalystCount])));
appendix.push('', '## 3. Bốn dòng nội kinh', '');
appendix.push(mdTable(['Mã', 'Tên', 'Hiệu ứng theo phẩm'], NOI_MANUALS.map(m => [m.code, m.name, m.effect])));
appendix.push('', '## 4. Mười lăm sách nghề', '');
appendix.push(mdTable(['Mã', 'Tên', 'Nghề', 'Tier', 'Phẩm', 'Rank', 'Cấp chế tạo', 'Hiệu ứng'], PROFESSION_BOOKS.map(b => [
  b.code, b.name, b.tradeLabel, b.tier, QUALITY_LABELS[b.sub], b.rank, b.craftTierCap, b.effect
])));
appendix.push('', '## 5. Công thức trang bị (32 món)', '', 'Chỉ rèn trực tiếp phẩm 1–3, nhân `2^(phẩm - 1)`. Cực/Tuyệt hiện có giữ nguyên; định phẩm lên 4/5 lần lượt 60%/30%, thất bại giữ món.', '');
appendix.push(mdTable(['Mã', 'Tên', 'Tier', 'Chính', 'Thay thế', 'Phí'], V1.equipment.map(e => [
  e.code, e.name, e.tier,
  e.recipe.main.countAtQuality1 + ' × ' + (BY_CODE.get(e.recipe.main.material)?.name || e.recipe.main.material),
  e.recipe.alternative.countAtQuality1 + ' × ' + (BY_CODE.get(e.recipe.alternative.material)?.name || e.recipe.alternative.material),
  '10% giá trị đầu ra, giảm nghề tối đa 25%'
])));
appendix.push('', '## 6. Công thức đan (24 đan)', '');
appendix.push(mdTable(['Mã', 'Tên', 'Tier', 'Chính', 'Thay thế', 'Mẻ'], V1.pills.map(p => [
  p.code, p.name, p.tier,
  Object.entries(p.recipe.herbs).map(([c, n]) => n + ' × ' + (BY_CODE.get(c)?.name || c)).join(', '),
  Object.entries(p.recipe.alternativeHerbs).map(([c, n]) => n + ' × ' + (BY_CODE.get(c)?.name || c)).join(', '),
  p.recipe.batchYield + ' viên'
])));
appendix.push('', '## 7. Kiểm vòng kinh tế', '',
  'Kiểm 37 mã phù × 5 phẩm × sản lượng 2/3/4; nguyên liệu rẻ nhất cùng tier, ưu đãi NPC 30%, giảm mực 20%, giảm phí 25%, mọi mẻ thành công.',
  'Chỉ xưởng nghề 2.0 dùng công thức lô mới: k = sản lượng × 2^sub; 2k thảo + k giấy + ceil(k × (1 − giảm_mực)) mực. Phí = 5% × sản lượng × F.price_ha(tier, sub), rồi giảm phí nghề. Định nghĩa/giá bán/công thức phù cũ giữ nguyên.', '');
appendix.push(mdTable(['Mã phù', 'Số ca', 'Chênh nhỏ nhất'], C.ITEMS.filter(x => x.kind === 'TAL').map(t => {
  const rows = antiArb.filter(x => x.code === t.code && x.category === 'talisman');
  return [t.code, rows.length, Math.min(...rows.map(x => x.margin)).toLocaleString('vi-VN')];
})));
appendix.push('', '### Quy tắc trạng thái chung', '',
  'Bộ bốn món và ngộ đạo trùng cơ chế dùng chung một trạng thái; hệ số trùng lấy lớn nhất. Không tạo thêm khiên, cặp hồi hoặc đòn bồi thứ hai; cặp Hồi Âm tối đa 5/trận, đòn bồi tối đa 1/hành động. Đòn dẫn xuất không kích proc, bạo kích hoặc hút máu.',
  'Văn Mạch của bộ Nho và Văn Tâm ngộ đạo là hai mẫu linh lực khác nhau, có bộ đếm riêng nhưng cùng tuân trần sát thương/MP; không nhân đôi cùng một lần hoàn linh lực.', '',
  '### Dòng phụ đổi cố định theo vai trò', '',
  'Dòng gốc là lựa chọn 0; dòng thay là lựa chọn 1, mở từ Trung phẩm. Chỉ EQ-DL có khóa thay `EQ-DL-001@1~1`; đổi phẩm giữ lựa chọn.', '');
appendix.push(mdTable(['Mã', 'Vai trò', 'Dòng gốc (0)', 'Dòng thay (1)'], V1.equipment.map(e => [e.code, e.slotRole, e.affix.id, alternateAffix(e).id])));
appendix.push('');
appendix.push(mdTable(['Trường hợp', 'Tier', 'Phẩm', 'Chi', 'Thu', 'Chênh'], antiArb.filter(x => x.kind.startsWith('Ghép') || x.kind.startsWith('Định')).map(x => [
  x.kind, x.tier, x.sub, Math.round(x.cost).toLocaleString('vi-VN'), Math.round(x.sell).toLocaleString('vi-VN'), Math.round(x.margin).toLocaleString('vi-VN')
])));
appendix.push('', 'Tổng kiểm kinh tế: ' + antiArb.length + ' trường hợp; ' + arbFails.length + ' trường hợp sinh lời.', '');
fs.writeFileSync(path.join(SPEC_DIR, '2026-12-06-he-thong-vat-pham-2.0-appendix.md'), appendix.join('\n'));

// ---------- 8. QA ----------
const arbGroup = (label, test) => {
  const rows = antiArb.filter(test);
  const badRows = rows.filter(x => !x.ok).length;
  return [label, String(rows.length), String(badRows), badRows ? 'Không đạt' : 'Đạt'];
};
const qa = [
  '# Kiểm tra thiết kế Hệ thống vật phẩm 2.0',
  '',
  'Ngày 06/12/2026 · Sinh tự động bằng `node tools/build-item-system-2.mjs`.',
  '',
  'Đây là kiểm tra cấu trúc, tham chiếu, ngân sách và số học. Chưa chạy combat mới trong engine và chưa chứng minh cân bằng thắng/thua.',
  '',
  '## Tổng quan',
  '',
  '- Tổng kiểm tra: **' + checks.length + '**.',
  '- Đạt: **' + checks.filter(x => x.ok).length + '**.',
  '- Không đạt: **' + fail.length + '**.',
  '',
  '## Kết quả từng nhóm',
  '',
  mdTable(['Kết quả', 'Nội dung', 'Ghi chú'], checks.map(x => [x.ok ? 'Đạt' : 'Không đạt', x.name, x.detail || '—'])),
  '',
  '## Kiểm vòng kinh tế',
  '',
  'Bảo thủ: nguyên liệu rẻ nhất hợp lệ, ưu đãi NPC tối đa 30%, giảm phí rèn 25%, giảm mực 20%; mọi mẻ thành công. Đan luôn Tuyệt; phù kiểm từng phẩm Hạ–Tuyệt, sản lượng 2/3/4. Đơn vị linh thạch hạ phẩm nội bộ.',
  '',
  mdTable(['Nhóm', 'Số trường hợp', 'Sinh lời', 'Kết luận'], [
    arbGroup('Trang bị', x => x.kind.startsWith('Trang bị')),
    arbGroup('Đan', x => x.kind.startsWith('Đan ')),
    arbGroup('Ghép bí tịch', x => x.kind.startsWith('Ghép')),
    arbGroup('Định phẩm', x => x.kind.startsWith('Định')),
    arbGroup('Sách nghề', x => x.kind.startsWith('Sách nghề')),
    arbGroup('Phù (37 mã × 5 phẩm × 3 sản lượng)', x => x.category === 'talisman')
  ]),
  '',
  '## Việc còn phải làm sau tích hợp',
  '',
  '- Thêm trường `branchId`, `effectProfileId`, `tradeRank`, `mergeRecipe`, `enlightenment` vào catalog/runtime.',
  '- Thêm bộ xử lý trạng thái cho tám dòng bí tịch; không dùng chung một enum sát thương.',
  '- Thêm giao diện chọn phẩm đích khi rèn và xác nhận chi phí trước khi trừ nguyên liệu.',
  '- Chạy playtest tám bộ ở tier 2, sau đó tier 4/7/11 khi có bản thể.',
  '- Đo thắng/thua, số hành động, MP tiêu, HP mất và chi phí tiêu hao; chưa dùng CP tĩnh để kết luận cân bằng.',
  '',
  '## Nguồn',
  '',
  '- `data/catalog.js`, `data/formulas.js`, `data/manuals.js`, `data/schema.js`.',
  '- `asset-sources/items/system/base-design.json`.',
  '- `tools/item-system-2-data.mjs`, `tools/build-item-system-2.mjs`.',
  ''
];
fs.writeFileSync(path.join(SPEC_DIR, '2026-12-06-he-thong-vat-pham-2.0-qa.md'), qa.join('\n'));

console.log('Đã xuất:', path.join(SOURCE_DIR, 'design.json'));
console.log('Đã xuất:', path.join(SPEC_DIR, '2026-12-06-he-thong-vat-pham-2.0-appendix.md'));
console.log('Đã xuất:', path.join(SPEC_DIR, '2026-12-06-he-thong-vat-pham-2.0-qa.md'));
console.log('Kiểm tra:', checks.filter(x => x.ok).length + '/' + checks.length, 'đạt;', fail.length, 'lỗi.');
if (fail.length) { for (const f of fail) console.error(' -', f); process.exitCode = 1; }
