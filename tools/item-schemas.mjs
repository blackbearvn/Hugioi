/* Schema dữ liệu cho 5 loại: công pháp, bí tịch, đan dược, phù lục, linh thảo.
   Mô tả từng trường (kiểu, bắt buộc, giá trị hợp lệ) và hàm kiểm tra, không đổi dữ liệu.
   `check-data.mjs` đã kiểm tra phần chung và đan dược; file này thêm phần còn lại.
   Chạy báo cáo: node tools/check-schema.mjs [--kind=CONG_PHAP] [--verbose] [--strict] */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { REALMS } = require('../data/balance.js');
const { QUALITIES } = require('../data/schema.js');
const M = require('../data/manuals.js');

const REALM_KEYS = ['luyện khí', 'trúc cơ', 'kết đan', 'nguyên anh', 'hóa thần', 'luyện hư', 'hợp thể', 'đại thừa', 'độ kiếp', 'chân tiên', 'kim tiên', 'thái ất', 'đại la', 'đạo tổ'];
/* Bảng cũ gọi tier 2 là "kim đan"; nhận cả hai tên để không phá dữ liệu đã có. */
const REALM_ALIAS = { 'kim đan': 'kết đan' };
const realmIndex = key => REALM_KEYS.indexOf(REALM_ALIAS[key] || key);
const REALM_ENUM = [...REALM_KEYS, ...Object.keys(REALM_ALIAS)];
const ELEMENTS = ['không hệ', 'kim', 'mộc', 'thủy', 'hỏa', 'thổ', 'phong', 'băng', 'lôi', 'hỗn độn', 'quang', 'ám', 'moc', 'thuy', 'hoa', 'tho', 'am'];
/* Bảng thiết kế viết độ hiếm dạng ngắn: phàm, linh, huyền, địa, thiên, tiên, thần, thánh. */
const RARITY_NAMES = ['phàm', 'linh', 'huyền', 'địa', 'thiên', 'tiên', 'thần', 'thánh'];
const HERB_USES = ['luyện đan', 'vẽ phù lục', 'luyện pháp bảo', 'bán', 'ăn trực tiếp'];

/* Một trường: type (string|int|number|array|object), required, enum, min, max, pattern, nullable. */
const f = (type, opts = {}) => ({ type, ...opts });

/* Trường chung cho mọi vật phẩm, đã được catalog chuẩn hóa. */
const COMMON = {
  code: f('string', { required: true, pattern: /^[A-Z]+(-[A-Z0-9]+)+$/ }),
  name: f('string', { required: true, min: 2 }),
  category: f('string', { required: true }),
  kind: f('string', { required: true }),
  tier: f('int', { required: true, min: 0, max: REALMS.length - 1 }),
  sub: f('int', { required: true, min: 0, max: QUALITIES.length - 1 }),
  rank: f('int', { required: true, min: 1, max: 7 }),
  quality: f('int', { required: true, min: 1, max: QUALITIES.length }),
  qualityLabel: f('string', { required: true }),
  grade: f('string', { required: true }),
  map: f('string', { required: true }),
  realm: f('string', { required: true, enum: REALMS }),
  description: f('string', { required: true, min: 8 }),
  source: f('string', { required: true }),
  originalName: f('string', { required: true })
};

/* Trường trong `design` (bảng thiết kế gốc). Khóa giữ nguyên tiếng Việt như dữ liệu. */
const SKILL_DESIGN = {
  'tên công pháp': f('string', { required: true }),
  'hệ': f('string', { required: true, enum: ELEMENTS }),
  'công dụng': f('string', { required: true, enum: ['công kích', 'phòng ngự', 'hồi phục', 'thân pháp'] }),
  'tiêu hao mp': f('number', { required: true, min: 0 }),
  'tiêu hao sta': f('number', { min: 0 }),
  'hồi chiêu (giây)': f('number', { required: true, min: 1 }),
  atk_multiplier: f('number', { min: 0.1, nullable: true }),
  def_bonus: f('number', { min: 1, nullable: true }),
  heal: f('number', { min: 1, nullable: true }),
  'buff stat': f('string', { enum: ['eva'], nullable: true }),
  'buff giá trị': f('number', { min: 1, nullable: true }),
  'thời gian buff (giây)': f('number', { min: 1, nullable: true }),
  'độ hiếm': f('string', { enum: RARITY_NAMES }),
  'yêu cầu': f('string', { enum: REALM_ENUM }),
  'nguồn gốc': f('string'),
  'mô tả': f('string')
};
const MANUAL_DESIGN = {
  'tên bí tịch': f('string', { required: true }),
  'thể loại': f('string', { required: true, enum: ['luyện khí', 'luyện đan', 'luyện pháp bảo', 'vẽ phù lục'] }),
  'độ hiếm': f('string', { required: true, enum: RARITY_NAMES }),
  'công dụng': f('string', { required: true }),
  'yêu cầu học': f('string', { required: true, enum: REALM_ENUM }),
  'nguồn gốc': f('string', { required: true })
};
const TALISMAN_DESIGN = {
  'tên phù': f('string', { required: true }),
  'hệ': f('string', { required: true, enum: ELEMENTS }),
  'hiệu quả': f('string', { required: true }),
  'bí tịch yêu cầu': f('string', { required: true, pattern: /^BT\d{3}$/ }),
  'nguồn gốc': f('string', { required: true })
};
const HERB_DESIGN = {
  'tên cây': f('string', { required: true }),
  'độ hiếm': f('string', { required: true, enum: RARITY_NAMES }),
  'tuổi dược (năm)': f('number', { required: true, min: 1 }),
  'hệ': f('string', { required: true, enum: ELEMENTS }),
  'cách dùng': f('string', { required: true }),
  'trồng từ hạt': f('string', { pattern: /^HG\d{3}$/ }),
  'nguồn gốc': f('string', { required: true })
};

/* Đặc tả đầy đủ cho từng loại. `design` bắt buộc hay không tùy loại; `fields` là trường cấp ngoài. */
export const SCHEMAS = {
  CONG_PHAP: {
    label: 'Công pháp (ngoại tu, chiêu chủ động)',
    pick: x => x.kind === 'BT' && M.school(x) === 'ngoai',
    /* Công pháp chỉ dành cho chiến đấu: tấn công (SAT) và phòng thủ (PHONG). TOC chỉ còn ở hai kỹ năng hỗ trợ tạm (BT-CP-900/901). */
    fields: { ...COMMON, category: f('string', { required: true, enum: ['Công pháp'] }), effect: f('string', { required: true, enum: ['SAT', 'PHONG', 'TOC'] }), pham: f('int', { min: 0, max: 7 }) },
    design: SKILL_DESIGN, designRequired: true
  },
  CONG_PHAP_NOI: {
    label: 'Công pháp nội tu (bị động: tăng sinh mệnh và phòng thủ)',
    pick: x => x.kind === 'BT' && M.school(x) === 'noi' && M.kindOf(x) === 'Công pháp',
    fields: { ...COMMON, category: f('string', { required: true, enum: ['Công pháp'] }), effect: f('string', { required: true, enum: ['PHONG'] }), pham: f('int', { min: 0, max: 7 }) },
    design: { ...MANUAL_DESIGN, 'thể loại': f('string', { required: true, enum: ['luyện khí'] }) }, designRequired: true
  },
  BI_TICH_NOI: {
    label: 'Bí tịch nội tu (bị động, rèn luyện: tăng tốc độ tu luyện)',
    pick: x => x.kind === 'BT' && M.school(x) === 'noi' && M.kindOf(x) === 'Bí tịch',
    /* Bí tịch không có tính tấn công và không phải phòng thủ: chỉ tăng tốc độ tu luyện. */
    fields: { ...COMMON, category: f('string', { required: true, enum: ['Bí tịch'] }), effect: f('string', { required: true, enum: ['TOC'] }), pham: f('int', { min: 0, max: 7 }) },
    design: { ...MANUAL_DESIGN, 'thể loại': f('string', { required: true, enum: ['luyện khí'] }) }, designRequired: true
  },
  BI_TICH_NGHE: {
    label: 'Bí tịch nghề (mở nghề đan, khí, phù; không chiếm ô)',
    pick: x => x.kind === 'BT' && M.school(x) === 'nghe',
    fields: { ...COMMON, category: f('string', { required: true, enum: ['Bí tịch'] }), effect: f('string', { required: true, enum: ['DAN'] }), pham: f('int', { min: 0, max: 7 }) },
    design: { ...MANUAL_DESIGN, 'thể loại': f('string', { required: true, enum: ['luyện đan', 'luyện pháp bảo', 'vẽ phù lục'] }) }, designRequired: true
  },
  DAN_DUOC: {
    label: 'Đan dược',
    pick: x => x.kind === 'PILL',
    fields: {
      ...COMMON,
      effect: f('string', { required: true }),
      gradeId: f('string', { required: true }),
      number: f('int', { required: true, min: 1 }),
      tags: f('array', { required: true, min: 1 }),
      useReq: f('object', { required: true }),
      recipe: f('object', { required: true }),
      lore: f('string', { min: 20 })
    },
    design: null
  },
  PHU_LUC: {
    label: 'Phù lục',
    pick: x => x.kind === 'TAL',
    fields: { ...COMMON, effect: f('string', { required: true, enum: ['KIEP', 'STRIKE'] }) },
    design: TALISMAN_DESIGN, designRequired: false
  },
  LINH_THAO: {
    label: 'Linh thảo',
    pick: x => x.kind === 'HERB',
    fields: {
      ...COMMON,
      age: f('string', { required: true }),
      years: f('int', { min: 1, nullable: true }),
      lore: f('string', { min: 20 })
    },
    design: HERB_DESIGN, designRequired: false
  }
};

const typeOk = (t, v) =>
  t === 'string' ? typeof v === 'string' :
  t === 'int' ? Number.isInteger(v) :
  t === 'number' ? typeof v === 'number' && Number.isFinite(v) :
  t === 'array' ? Array.isArray(v) :
  t === 'object' ? !!v && typeof v === 'object' && !Array.isArray(v) : true;

function checkField(spec, v, where, fail) {
  if (v === undefined || v === null) {
    if (spec.required && !(v === null && spec.nullable)) fail(where + ' thiếu');
    return;
  }
  if (!typeOk(spec.type, v)) return fail(where + ' sai kiểu (cần ' + spec.type + '): ' + JSON.stringify(v));
  if (spec.enum && !spec.enum.includes(v)) fail(where + ' ngoài danh sách: ' + JSON.stringify(v));
  if (spec.pattern && !spec.pattern.test(v)) fail(where + ' sai định dạng: ' + JSON.stringify(v));
  if (typeof v === 'number') {
    if (spec.min != null && v < spec.min) fail(where + ' nhỏ hơn ' + spec.min + ': ' + v);
    if (spec.max != null && v > spec.max) fail(where + ' lớn hơn ' + spec.max + ': ' + v);
  } else if ((typeof v === 'string' || Array.isArray(v)) && spec.min != null && v.length < spec.min) {
    fail(where + ' quá ngắn (' + v.length + ' < ' + spec.min + ')');
  }
}

/* "1 vạn 2 ngàn năm" -> 12000; "300 năm" -> 300; không hiểu thì trả null. */
function yearsOf(age) {
  const m = /^\s*(?:(\d+)\s*vạn)?\s*(?:(\d+)\s*ngàn)?\s*(?:(\d+))?\s*năm\s*$/.exec(String(age));
  if (!m || (!m[1] && !m[2] && !m[3])) return null;
  return (m[1] ? +m[1] * 10000 : 0) + (m[2] ? +m[2] * 1000 : 0) + (m[3] ? +m[3] : 0);
}

/* Luật chéo giữa các trường: những thứ schema từng trường không bắt được. */
const CROSS = {
  CONG_PHAP(x, d, fail, ctx) {
    if (/^Bí tịch/.test(x.name)) fail('công pháp nhưng tên còn tiền tố "Bí tịch"');
    if (!d) return;
    const use = d['công dụng'];
    const has = k => d[k] != null;
    if (use === 'công kích' && !has('atk_multiplier')) fail('công kích nhưng thiếu atk_multiplier');
    if (use === 'công kích' && has('def_bonus')) fail('công kích nhưng lại có def_bonus: engine sẽ coi là thủ thế (skillOf ưu tiên def_bonus)');
    if (use === 'phòng ngự' && !has('def_bonus')) fail('phòng ngự nhưng thiếu def_bonus');
    if (use === 'hồi phục' && !has('heal')) fail('hồi phục nhưng thiếu heal');
    if (use === 'thân pháp' && !(d['buff stat'] === 'eva' && has('buff giá trị'))) fail('thân pháp cần buff stat = eva và buff giá trị');
    if ((use === 'phòng ngự' || use === 'thân pháp') && !has('thời gian buff (giây)')) fail(use + ' thiếu thời gian buff (giây)');
    const realmIdx = realmIndex(d['yêu cầu']);
    if (realmIdx >= 0 && x.tier !== realmIdx) fail('yêu cầu "' + d['yêu cầu'] + '" lệch tier ' + x.tier);
    if (ctx.seenSkill.has(x.name)) fail('trùng tên công pháp với ' + ctx.seenSkill.get(x.name));
    ctx.seenSkill.set(x.name, x.code);
  },
  CONG_PHAP_NOI(x, d, fail) {
    if (/^Bí tịch/.test(x.name)) fail('công pháp nhưng tên còn tiền tố "Bí tịch"');
  },
  BI_TICH_NOI(x, d, fail) {
    if (/^Công pháp/.test(x.name)) fail('bí tịch nhưng tên có tiền tố "Công pháp"');
    if (!d) return;
    const realmIdx = realmIndex(d['yêu cầu học']);
    if (realmIdx >= 0 && x.tier !== realmIdx) fail('yêu cầu học "' + d['yêu cầu học'] + '" lệch tier ' + x.tier);
  },
  BI_TICH_NGHE(x, d, fail) {
    if (/^Công pháp/.test(x.name)) fail('bí tịch nhưng tên có tiền tố "Công pháp"');
    if (!d) return;
    const realmIdx = realmIndex(d['yêu cầu học']);
    if (realmIdx >= 0 && x.tier !== realmIdx) fail('yêu cầu học "' + d['yêu cầu học'] + '" lệch tier ' + x.tier);
    const want = { 'luyện đan': 'dan', 'luyện pháp bảo': 'khi', 'vẽ phù lục': 'phu' }[d['thể loại']];
    if (want && M.trade(x) !== want) fail('thể loại "' + d['thể loại'] + '" nhưng engine đọc thành nghề "' + M.trade(x) + '"');
  },
  PHU_LUC(x, d, fail, ctx) {
    if (!d) return;
    const book = ctx.byDesign.get(d['bí tịch yêu cầu']);
    if (!book) fail('bí tịch yêu cầu ' + d['bí tịch yêu cầu'] + ' không có trong catalog');
    else if (M.trade(book) !== 'phu') fail('bí tịch yêu cầu ' + book.code + ' không phải bí tịch vẽ phù (nghề: ' + M.trade(book) + ')');
  },
  LINH_THAO(x, d, fail, ctx) {
    if (x.years == null && x.age !== 'Vô lượng năm') fail('years rỗng nhưng age không phải "Vô lượng năm": ' + x.age);
    if (x.years != null && yearsOf(x.age) !== x.years) fail('age "' + x.age + '" không khớp years ' + x.years);
    if (d) {
      const uses = String(d['cách dùng'] || '').split(';').map(s => s.trim()).filter(Boolean);
      for (const u of uses) if (!HERB_USES.includes(u)) fail('cách dùng lạ: ' + u);
      if (d['trồng từ hạt'] && !ctx.seedByDesign.has(d['trồng từ hạt'])) fail('hạt giống ' + d['trồng từ hạt'] + ' không có trong catalog');
    }
  }
};

/* Trả về { total, errors: [{ code, message }] } cho một loại. */
export function validateKind(key, items) {
  const schema = SCHEMAS[key];
  const errors = [];
  const ctx = {
    seenSkill: new Map(),
    byDesign: new Map(items.filter(x => x.designId).map(x => [x.designId, x])),
    seedByDesign: new Map(items.filter(x => x.kind === 'SEED' && x.design?.['mã hạt']).map(x => [x.design['mã hạt'], x]))
  };
  const list = items.filter(schema.pick);
  for (const x of list) {
    const fail = m => errors.push({ code: x.code, message: m });
    for (const [name, spec] of Object.entries(schema.fields)) checkField(spec, x[name], name, m => fail(m));
    const d = x.design;
    if (schema.design) {
      if (!d) { if (schema.designRequired) fail('thiếu bảng design (chưa có hàng trong dữ liệu thiết kế)'); }
      else for (const [name, spec] of Object.entries(schema.design)) checkField(spec, d[name], 'design["' + name + '"]', m => fail(m));
    }
    if (d || ['PHU_LUC', 'LINH_THAO', 'CONG_PHAP', 'CONG_PHAP_NOI', 'BI_TICH_NOI', 'BI_TICH_NGHE'].includes(key)) CROSS[key]?.(x, d, fail, ctx);
  }
  return { total: list.length, errors };
}
