/* Phân loại công dụng dùng chung cho catalog, bộ lọc và xã hội.
   Mã nguyên liệu là danh sách tường minh; tên hiển thị không quyết định luật. */
const root = typeof window !== 'undefined' ? window : globalThis;

  import M from './manuals.js';
  const frozenRows = rows => Object.freeze(rows.map(row => Object.freeze(row)));
  const ITEM_GROUPS = frozenRows([
    { id: 'equipment', label: 'Pháp bảo' }, { id: 'manual', label: 'Công pháp & bí tịch' },
    { id: 'consumable', label: 'Tiêu hao' }, { id: 'material', label: 'Nguyên liệu' },
    { id: 'social', label: 'Giao du' }, { id: 'quest', label: 'Cơ duyên' }
  ]);
  const ITEM_CATEGORIES = frozenRows([
    ['weapon', 'equipment', 'Vũ khí'], ['armor', 'equipment', 'Hộ giáp'],
    ['artifact', 'equipment', 'Pháp khí & trang sức'], ['body-gear', 'equipment', 'Pháp bảo luyện thể'],
    ['combat-manual', 'manual', 'Công pháp chiến đấu'], ['cultivation-manual', 'manual', 'Bí tịch nội tu'],
    ['profession-manual', 'manual', 'Bí tịch nghề'],
    ['recovery', 'consumable', 'Hồi phục'], ['cultivation', 'consumable', 'Tu luyện'],
    ['breakthrough', 'consumable', 'Đột phá'], ['protection', 'consumable', 'Hộ kiếp'],
    ['longevity', 'consumable', 'Thọ nguyên'], ['cleanse', 'consumable', 'Thanh tâm & kháng hiệu ứng'],
    ['combat-supply', 'consumable', 'Vật tư chiến đấu'], ['reinforcement', 'consumable', 'Củng cố đạo cơ'],
    ['herb', 'material', 'Dược liệu'], ['seed', 'material', 'Hạt giống'],
    ['ore', 'material', 'Khoáng & kim loại'], ['beast', 'material', 'Linh tài yêu thú'],
    ['wood', 'material', 'Linh mộc'], ['paper', 'material', 'Giấy phù'],
    ['ink', 'material', 'Mực phù'], ['formation', 'material', 'Trận tài'],
    ['blank', 'material', 'Phôi pháp bảo'], ['crystal', 'material', 'Linh tinh & đạo tài'],
    ['token', 'material', 'Tín vật'], ['fertilizer', 'material', 'Dưỡng điền'],
    ['catalyst', 'material', 'Chất trợ luyện'], ['gift', 'social', 'Tặng phẩm'],
    ['fragment', 'quest', 'Mảnh cơ duyên']
  ].map(([id, group, label]) => ({ id, group, label })));
  const CATEGORY_BY_ID = Object.freeze(Object.fromEntries(ITEM_CATEGORIES.map(x => [x.id, x])));
  const MATERIAL_CATEGORIES = Object.freeze(Object.fromEntries(Object.entries({
    seed: ['001'], ore: ['002', '025', '029', '043', '053'],
    paper: ['003'], beast: ['004', '015', '016'], blank: ['005', '024', '040'],
    token: ['007'], wood: ['014', '026'], ink: ['035'], formation: ['018', '023', '042'],
    crystal: ['006', '008', '009', '010', '011', '012', '013', '019', '020', '021', '022', '027', '028',
      '031', '032', '036', '037', '038', '039', '041', '044', '045', '046', '047', '048', '049', '050',
      '051', '052', '054']
  }).flatMap(([category, numbers]) => numbers.map(number => ['MAT-' + number, category]))));
  const PILL_CATEGORIES = Object.freeze({
    HOI_PHUC: 'recovery', HOI_HP: 'recovery', HOI_MP: 'recovery', TU_VI: 'cultivation', BUFF_TOC: 'cultivation',
    DOT_PHA: 'breakthrough', KIEP: 'protection', THO_NGUYEN: 'longevity', GIAI_DOC: 'cleanse',
    KHANG_HIEU_UNG: 'cleanse', CHIEN_DAU: 'combat-supply', CUNG_CO: 'reinforcement'
  });
  const PROFESSIONS = Object.freeze({
    herb: ['dan', 'khi', 'phu', 'dien'], seed: ['dien'], ore: ['khi'], beast: ['khi'],
    wood: ['khi'], paper: ['phu'], ink: ['phu'], formation: ['khi', 'phu'], blank: ['khi'],
    crystal: ['khi', 'phu'], fertilizer: ['dien'], catalyst: ['dan']
  });
  // Pháp là đạo lộ cha; Kiếm/Đan vẫn có khóa riêng để lọc đúng gợi ý của nhánh.
  const PATHS = Object.freeze(['kiem', 'the', 'phap', 'dan', 'ma']);
  const PHAP_FAMILY = Object.freeze(['phap', 'kiem', 'dan']);
  const TRADES = Object.freeze(['dan', 'khi', 'phu', 'dien']);

  function categoryOf(x) {
    if (x.study) return 'cultivation';
    if (x.kind === 'PILL') return PILL_CATEGORIES[x.effect];
    if (x.kind === 'TAL') return x.effect === 'KIEP' ? 'protection' : 'combat-supply';
    if (x.kind === 'BT') return { ngoai: 'combat-manual', noi: 'cultivation-manual', nghe: 'profession-manual' }[M.school(x)];
    if (x.kind === 'EQ') return x.bodyOnly ? 'body-gear'
      : x.design?.['loại'] === 'vũ khí' ? 'weapon' : x.design?.['loại'] === 'giáp' ? 'armor' : 'artifact';
    if (x.kind === 'MAT') return MATERIAL_CATEGORIES[x.code];
    return { HERB: 'herb', SEED: 'seed', GFT: 'gift', QITEM: 'fragment', FERT: 'fertilizer', CAT: 'catalyst', INK: 'ink' }[x.kind];
  }

  /* paths là gợi ý; mảng rỗng nghĩa là dùng chung. Chỉ bodyOnly là khóa dùng
     đã có của engine. Không suy đạo lộ từ các tên sách cũ đã thay hình. */
  function classify(x, context = {}) {
    const category = categoryOf(x), def = CATEGORY_BY_ID[category];
    if (!def) throw Error('Chưa phân loại vật phẩm: ' + x.code);
    const paths = x.system2?.path ? [x.system2.path]
      : x.bodyOnly ? ['the'] : category === 'weapon' ? ['kiem']
      : category === 'armor' ? ['the'] : category === 'artifact' ? ['phap', 'dan'] : [];
    const professions = x.kind === 'BT' && M.school(x) === 'nghe' ? [M.trade(x)]
      : x.kind === 'PILL' ? ['dan'] : x.kind === 'EQ' ? ['khi'] : x.kind === 'TAL' ? ['phu'] : PROFESSIONS[category] || [];
    const sources = [];
    if (x.kind === 'QITEM') sources.push('Kỳ ngộ tại Đạo Tổ');
    else sources.push('Tàng Bảo Các');
    if (x.kind === 'PILL' && Object.keys(x.recipe?.herbs || {}).length) sources.push('Luyện đan');
    if (x.kind === 'EQ' && (context.design?.forge?.[x.code] || x.system2?.recipe)) sources.push('Luyện khí');
    if (x.kind === 'TAL' && context.design?.talisman?.[x.code]) sources.push('Chế phù');
    if (x.kind === 'HERB') {
      sources.push('Săn yêu cùng cảnh giới');
      if (context.design?.seedsByHerb?.[x.code]) sources.push('Linh điền');
    }
    if (x.kind === 'MAT') sources.push('Kỳ ngộ · Linh tài');
    if (context.drops?.has(x.code)) sources.push('Chiến lợi phẩm');
    return Object.freeze({ group: def.group, category, paths: Object.freeze(paths),
      professions: Object.freeze([...professions]), sources: Object.freeze(sources) });
  }

  /** @param {{group?:string,category?:string,path?:string,profession?:string}} [filter] */
  function matches(classification, filter = {}) {
    if (!classification || !filter || typeof filter !== 'object') return false;
    const { group, category, path, profession } = filter;
    return (group == null || classification.group === group) && (category == null || classification.category === category) &&
      (path == null || PATHS.includes(path) && (!classification.paths.length || classification.paths.includes(path) ||
        path === 'phap' && classification.paths.some(p => PHAP_FAMILY.includes(p)))) &&
      (profession == null || TRADES.includes(profession) && classification.professions.includes(profession));
  }

  const API = Object.freeze({ ITEM_GROUPS, ITEM_CATEGORIES, CATEGORY_BY_ID, MATERIAL_CATEGORIES, PATHS, TRADES, classify, matches });
  root.HU_ITEM_TAXONOMY = API;
  export default API;
export { API as 'module.exports' };
