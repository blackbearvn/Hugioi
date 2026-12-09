/* Công trình dùng vật tư thật; danh tiếng thuộc tài khoản, không phải điểm thiện–ác. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const RULES = Object.freeze({ dailyCap: 3, meritPerUnit: 5, completionMerit: 10 });
  const STANDINGS = Object.freeze([
    { at: 0, name: 'Khách lạ' }, { at: 5, name: 'Quen mặt' },
    { at: 20, name: 'Tín nhiệm' }, { at: 60, name: 'Trọng vọng' }
  ].map(Object.freeze));
  const slot = (id, label, codes) => Object.freeze({ id, label, required: 2, perUnit: 1, codes: Object.freeze(codes) });
  const FACTIONS = Object.freeze([
    { id: 'thanhvan', name: 'Thanh Vân Tông', alignment: 'Chính đạo', title: 'Tu bổ Hộ Sơn Trận', slots: [
      slot('ore', 'Linh thiết dựng trận', ['MAT-002']),
      slot('medicine', 'Đan dưỡng thương đồng môn', ['PILL-001', 'PILL-006']),
      slot('ward', 'Phù gia cố sơn môn', ['TAL-001', 'TAL-003'])
    ] },
    { id: 'huyetsat', name: 'Huyết Sát Môn', alignment: 'Ma đạo', title: 'Tiếp tế đoàn săn yêu', slots: [
      slot('ore', 'Linh thiết sửa binh khí', ['MAT-002']),
      slot('medicine', 'Đan hồi phục đoàn săn', ['PILL-001', 'PILL-006']),
      slot('ward', 'Phù hộ vệ đường núi', ['TAL-001', 'TAL-003'])
    ] },
    { id: 'vanduoc', name: 'Vạn Dược Cốc', alignment: 'Trung lập', title: 'Mở y quán cứu người', slots: [
      slot('herbs', 'Linh thảo cho y quán', ['HERB-001', 'HERB-002', 'HERB-003', 'HERB-004']),
      slot('medicine', 'Đan hồi phục cứu người', ['PILL-001', 'PILL-006']),
      slot('ward', 'Phù bảo vệ người bệnh', ['TAL-001', 'TAL-003'])
    ] }
  ].map(f => Object.freeze({ ...f, slots: Object.freeze(f.slots) })));
  const API = Object.freeze({ RULES, STANDINGS, FACTIONS });
  root.HU_SOCIETY_DATA = API;
  export default API;
export { API as 'module.exports' };
