/* Chọn tranh theo hiệu quả thật của công pháp và hình đã xem trong atlas.
   skill_names_100.txt là danh sách ý tưởng, không phải ánh xạ ô đã xác minh.
   Không dùng thứ tự tên trong file đó để suy ra nguyên tố/chiêu thức. */
const ULTIMATES = Object.freeze([
  'Vạn Kiếm Quy Tông', 'Tru Tiên Kiếm Trận', 'Thiên Ngoại Phi Tiên', 'Thanh Long Xuất Hải', 'Phượng Hoàng Niết Bàn',
  'Cửu U Minh Hỏa', 'Băng Phong Vạn Lý', 'Cửu Thiên Thần Lôi', 'Vạn Mộc Hồi Xuân', 'Kim Cương Hộ Thể',
  'Cuồng Phong Quyển', 'Âm Dương Phong Ấn', 'Thiên Quang Phá Chướng', 'Thần Hồn Xuất Khiếu', 'Huyết Sát Ma Công',
  'Băng Sương Linh Lang', 'Kim Long Phá Thiên', 'Băng Phong Kiếm Vực', 'Hư Không Trảm', 'Thanh Mộc Long Quyết',
  'Thiên Thạch Vẫn Lạc', 'Thủy Long Thuật', 'Tử Điện Kiếm Quyết', 'Chu Thiên Tinh Đấu Trận', 'Hàn Băng Chưởng'
]);
const ELEMENTS = Object.freeze({
  kim: [1, 3, 4, 32, 39, 72, 81, 95],
  'mộc': [30, 35, 46, 60, 76, 85, 90, 96],
  'thủy': [5, 15, 34, 37, 51, 69, 83],
  'hỏa': [6, 11, 12, 13, 43, 48, 61, 70, 97],
  'thổ': [25, 55, 100],
  'băng': [7, 10, 14, 29, 42, 44, 54, 58, 62, 65, 74, 78, 91, 94, 98],
  'lôi': [17, 20, 26, 71, 77, 87],
  'phong': [19, 31, 86],
  'ám': [8, 22, 28, 33, 40, 47, 53, 57, 63, 64, 73, 92, 93],
  'quang': [9, 24, 36, 41, 50, 56, 59, 75, 79, 82, 99]
});
const HEAL = [16, 66, 85, 90, 59], MEDITATE = [9, 16, 41, 56, 75];
const fold = name => String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
const names = ULTIMATES.map(fold);
function manualArt(x, skill, school, skillIndex = 0) {
  const title = fold(skillIndex > 0 ? skill?.name : x?.design?.['tên công pháp'] || x?.design?.['tên bí tịch'] || x?.name);
  const ultimate = names.findIndex(n => title.includes(n));
  if (ultimate >= 0) return { kind: 'tuyet_ky', index: ultimate + 1 };
  const seed = Math.max(0, Number(x?.tier) || 0) * 5 + Math.max(0, Number(x?.sub) || 0) + skillIndex;
  let pool;
  if (school === 'nghe') pool = x?.effect === 'DAN' ? [55, 12, 13] : [21, 25, 39];
  else if (school === 'noi') pool = x?.effect === 'PHONG' ? [18, 38, 88, 25, 79] : MEDITATE;
  else if (skill?.kind === 'heal') pool = HEAL;
  else if (skill?.kind === 'guard') pool = [18, 38, 88, 25, 79];
  else if (skill?.kind === 'evade') pool = [19, 31, 86, 8, 40];
  else pool = ELEMENTS[skill?.element] || (/kiếm/i.test(x?.name || '') ? ELEMENTS.kim : [24, 27, 36, 79, 100]);
  return { kind: 'thuong', index: pool[seed % pool.length] };
}
const API = Object.freeze({ ULTIMATES, ELEMENTS, manualArt });
export default API;
export { API as 'module.exports' };
