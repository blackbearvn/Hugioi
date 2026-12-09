// @ts-nocheck - bảng dữ liệu thuần, không phụ thuộc file khác
/* HƯ GIỚI · Thể tu
 * Hệ cảnh giới riêng của Thể tu: 9 đại cảnh giới × 3 tiểu cảnh giới (Sơ – Trung – Hậu).
 * Mỗi đại cảnh giới ánh xạ sang một bậc sức mạnh chung (content tier) để mở bí cảnh,
 * quái, pháp bảo... đúng độ khó; nhưng tên hiển thị và luật đột phá là của Thể tu.
 * Tệp này thuần dữ liệu: engine đọc để tính tu vi, xác suất, thọ nguyên và hình phạt.
 */
const root = typeof window !== 'undefined' ? window : globalThis;

  /* Các bậc sức mạnh chung tương ứng 9 đại cảnh giới Thể tu.
     0 Luyện Khí · 1 Trúc Cơ · 2 Kết Đan · 3 Nguyên Anh · 4 Hóa Thần
     5 Luyện Hư · 7 Đại Thừa · 9 Chân Tiên · 11 Thái Ất. */
  const SLOTS = Object.freeze([0, 1, 2, 3, 4, 5, 7, 9, 11]);
  const STAGES = 3;
  const STAGE_NAMES = Object.freeze(['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ']);
  const WORLD_NAMES = Object.freeze({ ha: 'Hạ giới', linh: 'Linh giới', tien: 'Tiên giới' });

  /* Mỗi cảnh giới:
     - world: giới của Thể tu (không phải giới địa lý của hệ chung).
     - hp/def/atk/spd: hệ số hình thái so với chỉ số nền cùng bậc.
     - rate: hệ số tốc độ tích lũy Khí Huyết.
     - chance: xác suất đột phá đại cảnh giới nền (trước trợ lực/may mắn).
     - fail: hình phạt riêng khi đột phá thất bại.
       light  = mất một phần Khí Huyết;
       heavy  = mất nhiều Khí Huyết + trọng thương (giảm tốc tu trong thời gian);
       critical = phản phệ nặng, có nguy cơ tọa hóa theo "death".
     - drop: khi đại bại có thể rơi một tiểu cảnh giới (chỉ từ Khí Huyết Pháp Tướng). */
  const REALMS = Object.freeze([
    {
      id: 'luyen-bi-nhuc', n: 1, name: 'Luyện Bì Nhục', world: 'ha',
      role: 'Tôi luyện da thịt, bồi dưỡng khí huyết, đặt nền cho nhục thân.',
      unlock: 'Khí huyết sung mãn, da thịt bền chắc, tăng sinh lực và sức chống đỡ.',
      hp: 1.45, def: 1.30, atk: 0.82, spd: 0.95, rate: 1.00, chance: 0.86,
      fail: { light: 0.18, heavy: 0.42, hpHeavy: 0.30, injuryRate: 0.10, injurySeconds: 300, crit: 0.75, death: 0, drop: false }
    },
    {
      id: 'dich-can-doan-cot', n: 2, name: 'Dịch Cân Đoán Cốt', world: 'ha',
      role: 'Rèn gân luyện cốt, khiến thân pháp thêm linh hoạt.',
      unlock: 'Gân cốt được tôi luyện, thân pháp nhanh nhẹn hơn, căn cơ luyện thể thêm vững.',
      hp: 1.40, def: 1.28, atk: 0.86, spd: 1.05, rate: 1.05, chance: 0.80,
      fail: { light: 0.20, heavy: 0.46, hpHeavy: 0.34, injuryRate: 0.12, injurySeconds: 420, crit: 0.78, death: 0.01, drop: false }
    },
    {
      id: 'hoan-huyet-tay-tuy', n: 3, name: 'Hoán Huyết Tẩy Tủy', world: 'ha',
      role: 'Hoán huyết tẩy tủy, bồi đắp sinh cơ trong nhục thân.',
      unlock: 'Khí huyết đổi mới, nhục thân thêm bền chắc; đến hậu kỳ phải vượt Phi Thăng Lôi Kiếp.',
      hp: 1.45, def: 1.30, atk: 0.85, spd: 1.00, rate: 1.10, chance: 0.74,
      fail: { light: 0.22, heavy: 0.48, hpHeavy: 0.38, injuryRate: 0.14, injurySeconds: 600, crit: 0.80, death: 0.02, drop: false }
    },
    {
      id: 'khai-khieu', n: 4, name: 'Khai Khiếu Cảnh', world: 'linh',
      role: 'Khai thông khiếu huyệt, chọn sở trường luyện thể.',
      unlock: 'Mở 36 khiếu huyệt chính; mỗi khiếu tăng một hướng Công – Thủ – Hồi – Tốc.',
      hp: 1.40, def: 1.32, atk: 0.74, spd: 1.02, rate: 1.15, chance: 0.68,
      fail: { light: 0.24, heavy: 0.50, hpHeavy: 0.40, injuryRate: 0.16, injurySeconds: 720, crit: 0.82, death: 0.03, drop: false }
    },
    {
      id: 'ngoc-cot-kim-than', n: 5, name: 'Ngọc Cốt Kim Thân', world: 'linh',
      role: 'Luyện xương như ngọc, rèn thân tựa kim thạch.',
      unlock: 'Ngọc cốt kim thân tăng sức chống đỡ; khiếu huyệt tiếp tục khai mở.',
      hp: 1.50, def: 1.45, atk: 0.70, spd: 0.98, rate: 1.20, chance: 0.62,
      fail: { light: 0.26, heavy: 0.52, hpHeavy: 0.42, injuryRate: 0.18, injurySeconds: 900, crit: 0.84, death: 0.04, drop: false }
    },
    {
      id: 'khi-huyet-phap-tuong', n: 6, name: 'Khí Huyết Pháp Tướng', world: 'linh',
      role: 'Ngưng khí huyết thành Pháp Tướng, uy thế bao trùm quanh thân.',
      unlock: 'Khí huyết ngưng hình, nhục thân thêm hùng hậu; đến hậu kỳ phải vượt Tiên Phàm Kiếp.',
      hp: 1.45, def: 1.35, atk: 0.70, spd: 1.05, rate: 1.25, chance: 0.56,
      fail: { light: 0.28, heavy: 0.54, hpHeavy: 0.45, injuryRate: 0.20, injurySeconds: 1080, crit: 0.86, death: 0.06, drop: true }
    },
    {
      id: 'niet-ban-bat-diet', n: 7, name: 'Niết Bàn Bất Diệt', world: 'tien',
      role: 'Niết bàn tái sinh, luyện thành thần thông bảo mệnh.',
      unlock: 'Thần thông Niết Bàn giữ lại 10% sinh lực trước đòn chí mạng khi giao chiến, mỗi giờ một lần.',
      hp: 1.55, def: 1.40, atk: 0.66, spd: 1.02, rate: 1.30, chance: 0.50,
      fail: { light: 0.30, heavy: 0.56, hpHeavy: 0.46, injuryRate: 0.22, injurySeconds: 1200, crit: 0.88, death: 0.08, drop: true }
    },
    {
      id: 'vo-cau-dao-the', n: 8, name: 'Vô Cấu Đạo Thể', world: 'tien',
      role: 'Gột sạch trần cấu, khiến nhục thân hòa cùng đạo vận.',
      unlock: 'Nhục thân thanh tịnh, hòa cùng đạo vận; khai mở thêm khiếu huyệt để bồi đắp sở trường.',
      hp: 1.50, def: 1.45, atk: 0.58, spd: 1.08, rate: 1.35, chance: 0.44,
      fail: { light: 0.32, heavy: 0.58, hpHeavy: 0.48, injuryRate: 0.24, injurySeconds: 1500, crit: 0.90, death: 0.10, drop: true }
    },
    {
      id: 'hon-nguyen-thanh-khu', n: 9, name: 'Hỗn Nguyên Thánh Khu', world: 'tien',
      role: 'Khí huyết quy nguyên, nhục thân viên mãn.',
      unlock: 'Khai mở đủ 108 khiếu huyệt; hành trình luyện thể đạt tới đỉnh cao.',
      hp: 1.60, def: 1.50, atk: 0.54, spd: 1.10, rate: 1.40, chance: 0.40,
      fail: { light: 0.34, heavy: 0.60, hpHeavy: 0.50, injuryRate: 0.26, injurySeconds: 1800, crit: 0.92, death: 0.12, drop: true }
    }
  ]);

  /* Hai lần thăng giới của Thể tu. at = số thứ tự đại cảnh giới hiện tại trước khi vượt kiếp. */
  const ASCENSION = Object.freeze([
    {
      at: 3, name: 'Phi Thăng Lôi Kiếp', from: 'Hoán Huyết Tẩy Tủy', to: 'Khai Khiếu Cảnh',
      bolts: 6, mult: 1.35, death: 0.08,
      desc: 'Hoán huyết tẩy tủy đã thành, nhục thân phải chịu thiên lôi tôi luyện. Vượt kiếp mới bước vào Khai Khiếu Cảnh.'
    },
    {
      at: 6, name: 'Tiên Phàm Kiếp', from: 'Khí Huyết Pháp Tướng', to: 'Niết Bàn Bất Diệt',
      bolts: 9, mult: 1.60, death: 0.12,
      desc: 'Pháp Tướng đã thành, thiên lôi giáng xuống để tẩy luyện phàm khu. Vượt qua mới bước vào Niết Bàn Bất Diệt; thất bại có thể khiến đạo thân tọa hóa.'
    }
  ]);

  /* 36 khiếu chính mở ở Khai Khiếu Cảnh; 72 khiếu mở rộng mở dần từ Vô Cấu.
     Mỗi hướng có 27 khiếu: 9 chính + 18 mở rộng. Tổng cộng 108. */
  const ACUPOINT_GROUPS = Object.freeze({
    atk: { name: 'Công', note: 'Mỗi khiếu +1,2% công kích.', atk: 0.012 },
    def: { name: 'Thủ', note: 'Mỗi khiếu +1,5% phòng thủ.', def: 0.015 },
    heal: { name: 'Hồi', note: 'Mỗi khiếu +1,2% sinh lực và +1% hồi phục.', hp: 0.012, heal: 0.01 },
    speed: { name: 'Tốc', note: 'Mỗi khiếu +0,7% bạo kích và +0,5% tốc độ.', crit: 0.007, spd: 0.005 }
  });

  const ACUPOINTS = Object.freeze([
    /* 36 khiếu chính */
    { id: 'AQ-01', name: 'Bách Hội', group: 'atk' }, { id: 'AQ-02', name: 'Ấn Đường', group: 'atk' },
    { id: 'AQ-03', name: 'Thần Đình', group: 'atk' }, { id: 'AQ-04', name: 'Toản Trúc', group: 'atk' },
    { id: 'AQ-05', name: 'Thái Dương', group: 'atk' }, { id: 'AQ-06', name: 'Nhĩ Môn', group: 'atk' },
    { id: 'AQ-07', name: 'Phong Trì', group: 'atk' }, { id: 'AQ-08', name: 'Kiên Tỉnh', group: 'atk' },
    { id: 'AQ-09', name: 'Khúc Trì', group: 'atk' },
    { id: 'AQ-10', name: 'Đản Trung', group: 'def' }, { id: 'AQ-11', name: 'Cự Khuyết', group: 'def' },
    { id: 'AQ-12', name: 'Trung Quản', group: 'def' }, { id: 'AQ-13', name: 'Khí Hải', group: 'def' },
    { id: 'AQ-14', name: 'Quan Nguyên', group: 'def' }, { id: 'AQ-15', name: 'Thiên Khu', group: 'def' },
    { id: 'AQ-16', name: 'Đại Trùy', group: 'def' }, { id: 'AQ-17', name: 'Mệnh Môn', group: 'def' },
    { id: 'AQ-18', name: 'Trường Cường', group: 'def' },
    { id: 'AQ-19', name: 'Thần Khuyết', group: 'heal' }, { id: 'AQ-20', name: 'Âm Giao', group: 'heal' },
    { id: 'AQ-21', name: 'Dũng Tuyền', group: 'heal' }, { id: 'AQ-22', name: 'Thái Khê', group: 'heal' },
    { id: 'AQ-23', name: 'Phục Lưu', group: 'heal' }, { id: 'AQ-24', name: 'Tam Âm Giao', group: 'heal' },
    { id: 'AQ-25', name: 'Huyết Hải', group: 'heal' }, { id: 'AQ-26', name: 'Túc Tam Lý', group: 'heal' },
    { id: 'AQ-27', name: 'Thái Xung', group: 'heal' },
    { id: 'AQ-28', name: 'Dương Lăng Tuyền', group: 'speed' }, { id: 'AQ-29', name: 'Huyền Chung', group: 'speed' },
    { id: 'AQ-30', name: 'Côn Lôn', group: 'speed' }, { id: 'AQ-31', name: 'Thừa Sơn', group: 'speed' },
    { id: 'AQ-32', name: 'Phi Dương', group: 'speed' }, { id: 'AQ-33', name: 'Uy Trung', group: 'speed' },
    { id: 'AQ-34', name: 'Hậu Khê', group: 'speed' }, { id: 'AQ-35', name: 'Ngoại Quan', group: 'speed' },
    { id: 'AQ-36', name: 'Hợp Cốc', group: 'speed' },
    /* 72 khiếu mở rộng: Vô Cấu mở dần, Hỗn Nguyên đủ 108 */
    { id: 'AQ-37', name: 'Thiên Đột', group: 'atk' }, { id: 'AQ-38', name: 'Phù Đột', group: 'atk' },
    { id: 'AQ-39', name: 'Hàm Yến', group: 'atk' }, { id: 'AQ-40', name: 'Lô Tức', group: 'atk' },
    { id: 'AQ-41', name: 'Ngọc Chẩm', group: 'atk' }, { id: 'AQ-42', name: 'Thiên Trụ', group: 'atk' },
    { id: 'AQ-43', name: 'Đại Trữ', group: 'atk' }, { id: 'AQ-44', name: 'Phong Môn', group: 'atk' },
    { id: 'AQ-45', name: 'Bộ Lang', group: 'atk' }, { id: 'AQ-46', name: 'Ức Xá', group: 'atk' },
    { id: 'AQ-47', name: 'Vực Môn', group: 'atk' }, { id: 'AQ-48', name: 'Phách Hộ', group: 'atk' },
    { id: 'AQ-49', name: 'Cao Hoang', group: 'atk' }, { id: 'AQ-50', name: 'Thần Đường', group: 'atk' },
    { id: 'AQ-51', name: 'Linh Đài', group: 'atk' }, { id: 'AQ-52', name: 'Thần Đạo', group: 'atk' },
    { id: 'AQ-53', name: 'Tâm Du', group: 'atk' }, { id: 'AQ-54', name: 'Đốc Du', group: 'atk' },
    { id: 'AQ-55', name: 'Phế Du', group: 'def' }, { id: 'AQ-56', name: 'Quyết Âm Du', group: 'def' },
    { id: 'AQ-57', name: 'Tâm Bảo Du', group: 'def' }, { id: 'AQ-58', name: 'Cách Du', group: 'def' },
    { id: 'AQ-59', name: 'Can Du', group: 'def' }, { id: 'AQ-60', name: 'Tỳ Du', group: 'def' },
    { id: 'AQ-61', name: 'Thận Du', group: 'def' }, { id: 'AQ-62', name: 'Tam Tiêu Du', group: 'def' },
    { id: 'AQ-63', name: 'Vị Du', group: 'def' }, { id: 'AQ-64', name: 'Đởm Du', group: 'def' },
    { id: 'AQ-65', name: 'Bàng Quang Du', group: 'def' }, { id: 'AQ-66', name: 'Tiểu Trường Du', group: 'def' },
    { id: 'AQ-67', name: 'Trung Lữ Du', group: 'def' }, { id: 'AQ-68', name: 'Bạch Hoàn Du', group: 'def' },
    { id: 'AQ-69', name: 'Thượng Liêu', group: 'def' }, { id: 'AQ-70', name: 'Thứ Liêu', group: 'def' },
    { id: 'AQ-71', name: 'Trung Liêu', group: 'def' }, { id: 'AQ-72', name: 'Hạ Liêu', group: 'def' },
    { id: 'AQ-73', name: 'Dương Trì', group: 'heal' }, { id: 'AQ-74', name: 'Nội Quan', group: 'heal' },
    { id: 'AQ-75', name: 'Thông Lý', group: 'heal' }, { id: 'AQ-76', name: 'Âm Khích', group: 'heal' },
    { id: 'AQ-77', name: 'Thiếu Phủ', group: 'heal' }, { id: 'AQ-78', name: 'Thiếu Hải', group: 'heal' },
    { id: 'AQ-79', name: 'Linh Đạo', group: 'heal' }, { id: 'AQ-80', name: 'Thần Môn', group: 'heal' },
    { id: 'AQ-81', name: 'Dương Cốc', group: 'heal' }, { id: 'AQ-82', name: 'Tiểu Hải', group: 'heal' },
    { id: 'AQ-83', name: 'Thái Bạch', group: 'heal' }, { id: 'AQ-84', name: 'Công Tôn', group: 'heal' },
    { id: 'AQ-85', name: 'Thương Khâu', group: 'heal' }, { id: 'AQ-86', name: 'Tam Dương Lạc', group: 'heal' },
    { id: 'AQ-87', name: 'Nội Đình', group: 'heal' }, { id: 'AQ-88', name: 'Giải Khê', group: 'heal' },
    { id: 'AQ-89', name: 'Xung Dương', group: 'heal' }, { id: 'AQ-90', name: 'Phong Long', group: 'heal' },
    { id: 'AQ-91', name: 'Dương Phụ', group: 'speed' }, { id: 'AQ-92', name: 'Phụ Dương', group: 'speed' },
    { id: 'AQ-93', name: 'Thân Mạch', group: 'speed' }, { id: 'AQ-94', name: 'Kim Môn', group: 'speed' },
    { id: 'AQ-95', name: 'Kinh Cừ', group: 'speed' }, { id: 'AQ-96', name: 'Trúc Tân', group: 'speed' },
    { id: 'AQ-97', name: 'Thúc Cốt', group: 'speed' }, { id: 'AQ-98', name: 'Túc Thông Cốc', group: 'speed' },
    { id: 'AQ-99', name: 'Thông Cốc', group: 'speed' }, { id: 'AQ-100', name: 'Hiệp Khê', group: 'speed' },
    { id: 'AQ-101', name: 'Chiếu Hải', group: 'speed' }, { id: 'AQ-102', name: 'Giao Tín', group: 'speed' },
    { id: 'AQ-103', name: 'Trung Phong', group: 'speed' }, { id: 'AQ-104', name: 'Lãi Câu', group: 'speed' },
    { id: 'AQ-105', name: 'Dương Giao', group: 'speed' }, { id: 'AQ-106', name: 'Ngoại Khâu', group: 'speed' },
    { id: 'AQ-107', name: 'Túc Lâm Khấp', group: 'speed' }, { id: 'AQ-108', name: 'Địa Ngũ Hội', group: 'speed' }
  ]);

  const API = Object.freeze({
    SLOTS, STAGES, STAGE_NAMES, WORLD_NAMES, REALMS, ASCENSION,
    ACUPOINTS, ACUPOINT_GROUPS,
    PER_GROUP: 9, MAIN_PER_GROUP: 9, EXPANSION_PER_GROUP: 18, MAX_PER_GROUP: 27,
    MAIN_ACUPOINTS: 36, MAX_ACUPOINTS: 108, EXPANSION_REALM: 7,
    /* Thọ nguyên Thể tu: bảng riêng, thân thể mạnh nên sống lâu hơn cùng bậc. */
    LIFE_BASE: 160, LIFE_GROWTH: 2.15, LIFE_USE: 0.40,
    GUARDIAN_REALM: 7, GUARDIAN_COOLDOWN: 3600000, GUARDIAN_HP: 0.10
  });
  root.HU_BODY = API;
  export default API;
export { API as 'module.exports' };
