/* Linh thú: thứ tự tranh khớp atlas 5×5 do người dùng cung cấp.
   Chỉ linh thú xuất chiến cộng chỉ số; bộ sưu tập không cộng dồn. */
const MAX_LEVEL = 20;
const TIERS = Object.freeze(['Linh thú', 'Địa linh', 'Thiên linh', 'Thần thú']);
/** @type {Array<[string, string, string, number, number, string, Record<string, number>, string]>} */
const rows = [
  ['bach_ho', 'Cửu Vĩ Bạch Hồ', 'băng', 0, 0, 'Nguyệt Ảnh', { attack: .025, dodge: .01 }, 'Hồ ly trắng dẫn đường qua sương núi, giấu chín chiếc đuôi trong ánh trăng.'],
  ['ngoc_tho', 'Ngọc Thố Tiên', 'mộc', 0, 0, 'Ngọc Dược', { hp: .04, rate: .025 }, 'Ngọc thố quen mùi linh thảo, lặng lẽ giữ hơi thở tu luyện được điều hòa.'],
  ['bang_giao', 'Băng Lam Giao Long', 'băng', 2, 1, 'Hàn Long', { attack: .04, guard: .025 }, 'Giao long từ hàn đàm, vảy xanh mang hơi lạnh của dòng nước sâu.'],
  ['bach_ho_tuyet', 'Bạch Hổ Tuyết Sơn', 'kim', 1, 1, 'Bạch Hổ Sát', { attack: .04, crit: .01 }, 'Mãnh hổ giữ lối qua tuyết sơn, chỉ nhận người có kiếm tâm vững vàng.'],
  ['phuong_hoang', 'Bất Tử Phượng Hoàng', 'hỏa', 5, 3, 'Niết Bàn', { attack: .05, hp: .05 }, 'Phượng hoàng đậu giữa tàn tro, đôi cánh giữ một đốm lửa chưa từng tắt.'],
  ['huyen_vu', 'Huyền Vũ Thần Quy', 'thổ', 5, 3, 'Huyền Giáp', { hp: .06, guard: .06 }, 'Thần quy mang cổ văn trên mai, bước chậm mà vững như núi.'],
  ['thuc_thiet', 'Thanh Mộc Thực Thiết Thú', 'mộc', 0, 0, 'Trúc Giáp', { hp: .035, guard: .03 }, 'Thực thiết thú thích rừng trúc và linh khoáng, tính hiền nhưng sức mạnh hơn người.'],
  ['than_loc', 'Nguyệt Quang Thần Lộc', 'mộc', 3, 2, 'Nguyệt Tức', { rate: .045, hp: .04 }, 'Gạc ngọc đón ánh trăng, mỗi bước chân để lại một mạch linh khí trong rừng.'],
  ['ky_lan', 'Xích Viêm Kỳ Lân', 'hỏa', 4, 2, 'Xích Viêm', { attack: .05, guard: .035 }, 'Kỳ lân bước qua lửa đỏ, vảy vàng giữ nhiệt của lòng đất.'],
  ['tu_lang', 'Tử U Minh Lang', 'ám', 2, 1, 'U Ảnh', { attack: .035, dodge: .015 }, 'Minh lang săn dưới trăng tím, đôi mắt vẫn dõi theo chủ nhân trong bóng tối.'],
  ['tien_hac', 'Bạch Vũ Tiên Hạc', 'phong', 0, 0, 'Vân Dực', { rate: .03, dodge: .01 }, 'Tiên hạc quen đường mây, tiếng kêu trong trẻo giúp tâm thần an định.'],
  ['hai_long', 'Lam Lân Hải Long', 'thủy', 3, 2, 'Hải Triều', { attack: .045, hp: .04 }, 'Hải long mang tiếng thủy triều trong từng lớp vảy xanh.'],
  ['nguyet_ho', 'Cửu Vĩ Nguyệt Hồ', 'băng', 3, 2, 'Nguyệt Huyễn', { dodge: .02, rate: .04 }, 'Nguyệt hồ nghiêng đầu lắng nghe, bóng đuôi tan vào sắc bạc.'],
  ['ma_long', 'Tử Tinh Ma Long', 'lôi', 6, 3, 'Tử Tinh', { attack: .06, crit: .015 }, 'Ma long ngủ giữa tinh thạch tím, sấm chớp chạy dọc sống lưng.'],
  ['ung_vuong', 'Kim Sí Ưng Vương', 'kim', 2, 1, 'Kim Dực', { attack: .035, crit: .015 }, 'Ưng vương khoác lông vàng, đôi cánh xé mây từ đỉnh núi cao.'],
  ['thach_linh', 'Sơn Nhạc Thạch Cự Nhân', 'thổ', 1, 1, 'Sơn Nhạc', { hp: .045, guard: .035 }, 'Thạch linh tỉnh dậy dưới rêu phong, cổ phù xanh sáng giữa lồng ngực đá.'],
  ['su_vuong', 'Liệt Diễm Sư Vương', 'hỏa', 2, 1, 'Liệt Diễm', { attack: .045, hp: .025 }, 'Sư vương có bờm lửa, tiếng gầm vang xa giữa hoang nguyên.'],
  ['bang_linh', 'Băng Tuyết Linh Thú', 'băng', 1, 1, 'Tuyết Tức', { guard: .035, rate: .03 }, 'Linh thú cuộn mình trong tuyết, giữ một khoảng tĩnh lặng giữa gió lạnh.'],
  ['ma_lang', 'U Minh Ma Lang', 'ám', 3, 2, 'Minh Nha', { attack: .045, dodge: .015 }, 'Ma lang đi qua màn đêm, nanh tím lóe lên rồi lặng mất.'],
  ['kim_su', 'Hoàng Kim Thần Sư', 'kim', 5, 3, 'Kim Uy', { attack: .055, guard: .05 }, 'Thần sư giữ cổng cổ điện, bờm vàng sáng theo nhịp thở.'],
  ['kinh_linh', 'Thâm Hải Kình Linh', 'thủy', 4, 2, 'Hải Tức', { hp: .055, rate: .035 }, 'Kình linh hát trong biển sâu, âm thanh dìu linh khí đi qua kinh mạch.'],
  ['tu_diep', 'Tử Điệp Huyễn Linh', 'ám', 1, 1, 'Điệp Mộng', { dodge: .015, rate: .035 }, 'Tử điệp đậu bên giấc mộng, đôi cánh mỏng mang ánh sao tím.'],
  ['thanh_giao', 'Thanh Hải Giao Long', 'thủy', 4, 2, 'Thanh Triều', { attack: .045, guard: .04 }, 'Thanh giao nổi lên cùng sóng biếc, bảo vệ người đã kết linh khế.'],
  ['xich_ho', 'Cửu Vĩ Xích Hồ', 'hỏa', 4, 2, 'Hồ Hỏa', { attack: .05, crit: .01 }, 'Xích hồ mang chín ngọn lửa nhỏ, ấm áp khi nghỉ mà dữ dội lúc ra trận.'],
  ['thien_lang', 'Băng Giáp Thiên Lang', 'băng', 6, 3, 'Thiên Lang', { attack: .05, guard: .06 }, 'Thiên lang khoác giáp băng, bước thẳng qua bão tuyết không ngoảnh lại.'],
];
const ALL = Object.freeze(rows.map(([id, name, element, realm, tier, talent, bonus, description], i) =>
  Object.freeze({ id, name, element, realm, tier, talent, bonus: Object.freeze(bonus), description, icon: i + 1 })));
const BY_ID = Object.freeze(Object.fromEntries(ALL.map(b => [b.id, b])));
const STARTERS = Object.freeze(['bach_ho', 'ngoc_tho', 'tien_hac']);
const BONUS_NAMES = Object.freeze({ attack: 'Công kích', hp: 'Sinh lực', guard: 'Phòng thủ', crit: 'Bạo kích', dodge: 'Né tránh', rate: 'Tốc độ tu luyện' });
const capFor = realm => Math.min(MAX_LEVEL, 3 + Math.max(0, realm) * 2);
const defaults = () => ({ active: '', owned: {} });
function normalize(raw, realm = 0) {
  const out = defaults();
  if (!raw || typeof raw !== 'object') return out;
  for (const b of ALL) {
    if (!Object.hasOwn(raw.owned || {}, b.id) || b.realm > realm) continue;
    const level = raw.owned[b.id]?.level;
    if (!Number.isFinite(level) || level < 1) continue;
    out.owned[b.id] = { level: Math.min(capFor(realm), Math.floor(level)) };
  }
  if (typeof raw.active === 'string' && Object.hasOwn(out.owned, raw.active)) out.active = raw.active;
  return out;
}
const bonuses = (beast, level = 1) => Object.fromEntries(Object.entries(beast?.bonus || {}).map(([key, value]) =>
  [key, value * (1 + (Math.min(MAX_LEVEL, Math.max(1, level)) - 1) * .12)]));
const API = Object.freeze({ ALL, BY_ID, STARTERS, MAX_LEVEL, TIERS, BONUS_NAMES, capFor, defaults, normalize, bonuses });
export default API;
export { API as 'module.exports' };
