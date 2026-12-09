/* Ngộ Tính/Tham ngộ: dữ liệu dùng chung; giá và hiệu lực luôn do engine tính. */
import F from './formulas.js';
const MAX_ACQUIRED = 10, POINT_BONUS = .015, MAX_PERMANENT = 1;
const SUPPORT_SECONDS = 7200, PILL_BONUS = .2, LECTURE_BONUS = .3, MAX_TEMPORARY = .5;
const FAMILIES = Object.freeze(['minh_tam', 'dao_van', 'tien_tuy']);
const ITEMS = [
  { code: 'PILL-STUDY-001', name: 'Thanh Tâm Ngộ Pháp Đan', kind: 'PILL', tier: 1, number: 108,
    effect: 'THAM_NGO', gradeId: 'linh', grade: 'Linh phẩm', tags: ['tham-ngo', 'ha-gioi', 'dan-thuong'],
    useReq: { realmMin: 1 }, recipe: { explicit: true, herbs: { 'HERB-001': 3, 'HERB-002': 5 } }, imageCode: 'PILL-002',
    study: { type: 'pill', priceFactor: 4 },
    description: 'Tăng 20% tốc độ học trong 120 phút thực sự Tham ngộ. Tạm dừng khi xuất quan; không cộng dồn nhiều viên.' },
  ...[
    ['Minh Tâm Linh Quả', 'minh_tam', 1, 2], ['Minh Tâm Đạo Quả', 'minh_tam', 2, 4],
    ['Đạo Văn Linh Tinh', 'dao_van', 1, 6], ['Đạo Văn Thiên Tinh', 'dao_van', 2, 8],
    ['Tiên Tủy Ngọc Dịch', 'tien_tuy', 1, 10], ['Tiên Tủy Đạo Dịch', 'tien_tuy', 2, 12]
  ].map(([name, family, points, tier], i) => ({ code: 'GFT-STUDY-' + String(i + 1).padStart(3, '0'),
    name, kind: 'GFT', tier, imageCode: 'GFT-001', study: { type: 'rare', family, points, priceFactor: 20 },
    description: `Đưa mốc lĩnh ngộ họ ${family === 'minh_tam' ? 'Minh Tâm' : family === 'dao_van' ? 'Đạo Văn' : 'Tiên Tủy'} lên ${points} điểm Ngộ Tính hậu thiên. Cùng họ chỉ bù phần chênh; tổng hậu thiên tối đa 10 điểm mỗi kiếp.` }))
].map(x => Object.freeze({ ...x, sub: 0, quality: 1, category: x.kind === 'PILL' ? 'Đan dược' : 'Kỳ trân',
  map: Number(x.tier) < 5 ? 'Hạ Giới' : Number(x.tier) < 9 ? 'Linh Giới' : 'Tiên Giới', realm: F.REALMS[Number(x.tier)], source: 'Chuẩn bị Tham ngộ · Kỳ trân', originalName: x.name }));
const MENTORS = [
  ['mac_thanh_huyen', 'Mạc Thanh Huyền', 'phap', 1, 0, 0], ['thach_van', 'Thạch Vân', 'the', 1, 0, 0],
  ['lieu_dao_huyen', 'Liễu Đạo Huyền', 'phap', 4, 1, 3], ['doan_huyen_cot', 'Đoàn Huyền Cốt', 'the', 4, 1, 3],
  ['tram_hu_tu', 'Trầm Hư Tử', 'phap', 8, 4, 7], ['han_thien_nhac', 'Hàn Thiên Nhạc', 'the', 8, 4, 7],
  ['van_tich', 'Vân Tịch Chân Nhân', 'phap', 13, 8, 12], ['huyen_son', 'Huyền Sơn Tiên Sư', 'the', 13, 8, 12]
].map(([id, name, path, realm, minTier, maxTier]) => Object.freeze({ id, name, path, realm, minTier, maxTier }));
const defaults = () => ({ families: {}, transmissions: {}, pill: null, lecture: null });
const object = v => v && typeof v === 'object' && !Array.isArray(v);
const remaining = v => Number.isFinite(v) ? Math.max(0, Math.min(SUPPORT_SECONDS, v)) : 0;
function normalize(raw) {
  const out = defaults();
  if (!object(raw)) return out;
  for (const family of FAMILIES) {
    const n = raw.families?.[family];
    if (Number.isFinite(n) && n >= 1) out.families[family] = Math.min(2, Math.floor(n));
  }
  for (const m of MENTORS) if (raw.transmissions?.[m.id] === true) out.transmissions[m.id] = true;
  if (raw.pill?.code === 'PILL-STUDY-001' && remaining(raw.pill.remaining) > 0)
    out.pill = { code: raw.pill.code, remaining: remaining(raw.pill.remaining) };
  if (MENTORS.some(m => m.id === raw.lecture?.id) && typeof raw.lecture?.code === 'string' && raw.lecture.code.length <= 80 && remaining(raw.lecture.remaining) > 0)
    out.lecture = { id: raw.lecture.id, code: raw.lecture.code, remaining: remaining(raw.lecture.remaining) };
  return out;
}
const STUDY = Object.freeze({ MAX_ACQUIRED, POINT_BONUS, MAX_PERMANENT, SUPPORT_SECONDS, PILL_BONUS, LECTURE_BONUS,
  MAX_TEMPORARY, FAMILIES, ITEMS: Object.freeze(ITEMS), MENTORS: Object.freeze(MENTORS), defaults, normalize });
export default STUDY;
export { STUDY as 'module.exports' };
