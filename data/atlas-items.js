// @ts-nocheck - bảng dữ liệu từ các atlas và danh sách tên chủ dự án cung cấp
/* Bốn atlas 5x5 và atlas linh thảo 9x9 (81 tên mới, giữ nguyên 80 mã cũ).
   Mỗi ô 128x128; mã vật phẩm ở đây trùng với mã trong client/assets/item-index.js.
   Tên giữ nguyên theo file chủ dự án cung cấp. Đây là dữ liệu bổ sung, không đụng bản lưu cũ. */
const root = typeof window !== 'undefined' ? window : globalThis;

  import F from './formulas.js';
  import S from './schema.js';

  const REALM_KEYS = ['luyện khí', 'trúc cơ', 'kim đan', 'nguyên anh', 'hóa thần'];
  const RARITY = ['phàm', 'linh', 'huyền', 'địa', 'thiên'];
  const RARITY_LABEL = ['Phàm phẩm', 'Linh phẩm', 'Huyền phẩm', 'Địa phẩm', 'Thiên phẩm'];
  const worldOf = tier => tier <= 4 ? 'Hạ Giới' : tier <= 8 ? 'Linh Giới' : 'Tiên Giới';
  const code = (prefix, i) => prefix + String(i + 1).padStart(3, '0');

  const CP_NAMES = [
    'Luyện Thể Quyết', 'Hổ Hình Quyền', 'Kim Cang Công', 'Thiết Bố Sam', 'Quy Tức Pháp',
    'Dịch Cân Kinh', 'Đạp Vân Bộ', 'Thổ Nạp Thuật', 'Súc Cốt Công', 'Tẩy Tủy Kinh',
    'Quy Nguyên Công', 'Thái Cực Bộ', 'Lăng Không Bộ', 'Phá Nhạc Quyền', 'Kim Thân Quyết',
    'Thần Hành Quyết', 'Long Tượng Quyết', 'Vô Ảnh Bộ', 'Hỗn Nguyên Quyết', 'Cửu Chuyển Công',
    'Thiên Nhiên Công', 'Long Ngâm Quyết', 'Thiên Cương Quyết', 'Huyền Thiên Quyết', 'Tạo Hóa Quyết'
  ];
  const PB_NAMES = [
    'Bạch Bố Hộ Thể Đai', 'Hắc Thiết Giới', 'Thanh Đồng Hồ Lô', 'Thiết Lân Hộ Uyển', 'Âm Dương Ngọc Bội',
    'Trấn Thân Phù Bài', 'Bích Ngọc Tụ Khí Hồ Lô', 'Lam Tinh Giới Chỉ', 'Huyền Văn Công Pháp Thư', 'Trấn Sơn Đồng Linh',
    'Bích Hải Linh Châu', 'Thanh Vân Chiến Bào', 'Phá Sơn Trọng Kiếm', 'Tử Tinh Hộ Mạch Châu', 'Kim Văn Hộ Tâm Bài',
    'Hỗn Nguyên Cổ Đỉnh', 'Đạp Vân Chiến Ngoa', 'Long Hoàng Kim Trâm', 'Sơn Hà Cẩm Quyển', 'Cửu Diệu Minh Châu',
    'Song Sinh Bích Ngọc Hồ', 'Huyền Hoàng Kim Quan', 'Cửu Long Tụ Linh Lô', 'Long Hồn Trọng Kiếm', 'Tạo Hóa Thần Luân'
  ];
  const PB_TYPES = [
    'giáp', 'trang sức', 'pháp khí hỗ trợ', 'giáp', 'trang sức',
    'pháp khí hỗ trợ', 'pháp khí hỗ trợ', 'trang sức', 'pháp khí hỗ trợ', 'pháp khí hỗ trợ',
    'trang sức', 'giáp', 'vũ khí', 'trang sức', 'giáp',
    'pháp khí hỗ trợ', 'giáp', 'trang sức', 'pháp khí hỗ trợ', 'trang sức',
    'pháp khí hỗ trợ', 'giáp', 'pháp khí hỗ trợ', 'vũ khí', 'pháp khí hỗ trợ'
  ];
  const BTLD_NAMES = [
    'Đan Đạo Cơ Sở', 'Nhập Môn Luyện Đan', 'Đan Đạo Trúc Cơ', 'Linh Thảo Biện Giải', 'Đan Đạo Tiểu Thành',
    'Linh Dược Trung Thành', 'Đại Thành Đan Kinh', 'Đan Đạo Viên Mãn', 'Hóa Đan Chân Giải', 'Thiên Kiếp Đan Luận',
    'Huyền Diệu Đan Kinh', 'Tạo Hóa Đan Quyển', 'Đại Đạo Đan Kinh', 'Vô Thượng Đan Điển', 'Chí Tôn Đan Thư',
    'Sơ Cấp Đan Phương', 'Trung Cấp Đan Phương', 'Cao Cấp Đan Phương', 'Đỉnh Cấp Đan Phương', 'Vô Song Đan Phương',
    'Luyện Đan Bí Thuật', 'Luyện Đan Bảo Điển', 'Luyện Đan Chân Kinh', 'Luyện Đan Đại Điển', 'Chí Tôn Luyện Đan Quyết'
  ];
  const DD_NAMES = [
    'Hoàng Thổ Đan', 'Ngọc Tủy Đan', 'Thanh Diệp Đan', 'Bạch Vân Đan', 'Xích Nham Đan',
    'Kim Văn Đan', 'Thanh Mộc Đan', 'Băng Phách Đan', 'Tử Ngọc Đan', 'Bích Hải Đan',
    'Hàn Nguyệt Đan', 'Bạch Ngọc Linh Đan', 'Xích Viêm Đan', 'Huyền Tinh Đan', 'Kim Tủy Đan',
    'Thanh Liên Đan', 'Băng Liên Đan', 'Tử Kim Đan', 'Thái Dương Đan', 'Long Tủy Đan',
    'Cửu U Đan', 'Thanh Long Đan', 'Đại Nhật Kim Đan', 'Tử Vi Tinh Đan', 'Tạo Hóa Kim Đan'
  ];

  /* Hai tên đã có trong danh mục cũ: dùng lại đúng mã, chỉ đổi ảnh sang ô atlas tương ứng. */
  const DD_EXISTING = { 10: 'PILL-017', 22: 'PILL-016' };

  /* Đúng thứ tự R1C1..R9C9 trong xianxia_herb_names_81.txt.
     Chín nhãn của bộ ảnh là metadata nguồn, không thay thang độ hiếm của game.
     Tier/tuổi dược là mặc định tích hợp; TXT chỉ cung cấp tên và nhãn từng hàng. */
  const HERB_ATLAS_RARITY = ['Phàm phẩm', 'Hạ phẩm', 'Trung phẩm', 'Thượng phẩm', 'Cực phẩm', 'Địa phẩm', 'Thiên phẩm', 'Tiên phẩm', 'Thần phẩm'];
  const HERB_TIER = [0, 1, 2, 3, 4, 6, 8, 10, 12];
  const HERB_YEARS = [10, 100, 500, 1000, 2000, 5000, 10000, 100000, 1000000];
  const HERB_NAMES = [
    'Cỏ Thanh Diệp', 'Lá Tụ Linh', 'Rễ Địa Tinh', 'Hoa Bạch Lộ', 'Cỏ Ngưng Sương', 'Diệp Mộc Linh', 'Cỏ Hồi Xuân', 'Dây Thanh Đằng', 'Hoa Dã Linh',
    'Lam Tâm Thảo', 'Kim Tuyến Hoa', 'Ngân Diệp Thảo', 'Tử Vi Thảo', 'Băng Tinh Diệp', 'Hồng Ngọc Hoa', 'Viêm Diệp Thảo', 'Phong Linh Cỏ', 'Bạch Nguyệt Hoa',
    'Xích Diễm Hoa', 'Thủy Tâm Liên', 'Kim Diệp Linh Chi', 'Tử Huyễn Hoa', 'Ngọc Liên Tâm', 'Thanh Vân Thảo', 'Băng Lam Liên', 'Kim Quang Thảo', 'Tử Hà Linh Hoa',
    'U Minh Tử Diệp', 'Hoàng Kim Linh Hoa', 'Lam Tinh Ngọc Thảo', 'Huyết Diễm Linh Hoa', 'Bạch Ngọc Tiên Chi', 'Tử Tinh Liên', 'Hải Lam Linh Châu', 'Kim Phượng Thảo', 'Thiên Thanh Ngọc Diệp',
    'Tử Nguyệt Tiên Hoa', 'Kim Liên Bảo Thảo', 'Băng Phách Linh Hoa', 'Xích Nhật Thần Diệp', 'Thất Sắc Linh Chi', 'Thiên Lam Tiên Thảo', 'Huyền Kim Hoa', 'Tinh Vân Linh Thảo', 'U Hỏa Ngọc Liên',
    'Địa Mạch Kim Chi', 'Tử Long Linh Hoa', 'Thanh Mộc Thần Thảo', 'Huyền Băng Ngọc Liên', 'Hỏa Phượng Tiên Diệp', 'Ngũ Hành Linh Hoa', 'Thái Âm Tinh Thảo', 'Địa Tâm Huyết Liên', 'Vạn Niên Kim Diệp',
    'Thiên Hà Ngọc Hoa', 'Thái Dương Thần Thảo', 'Thái Âm Tiên Liên', 'Tinh Thần Linh Chi', 'Cửu Thiên Huyền Hoa', 'Hỗn Nguyên Linh Diệp', 'Phượng Hoàng Niết Hoa', 'Thiên Đạo Kim Liên', 'Vạn Tượng Tiên Thảo',
    'Cửu Chuyển Tiên Chi', 'Hỗn Độn Tử Liên', 'Thái Sơ Ngọc Thảo', 'Vạn Cổ Thanh Hoa', 'Tinh Giới Thần Diệp', 'Bất Diệt Kim Liên', 'Hư Không Tiên Hoa', 'Đạo Nguyên Linh Thảo', 'Vô Cực Thiên Diệp',
    'Hồng Mông Thần Hoa', 'Hỗn Độn Thần Liên', 'Vĩnh Hằng Đạo Thảo', 'Thiên Mệnh Tiên Chi', 'Thế Giới Thụ Tâm Diệp', 'Thái Cổ Thần Dược', 'Vạn Đạo Nguyên Hoa', 'Cửu U Bất Tử Thảo', 'Tạo Hóa Thần Liên'
  ];
  const herb = (name, i) => {
    const row = Math.floor(i / 9), tier = HERB_TIER[row], years = HERB_YEARS[row];
    return {
      code: code('HERB-', 80 + i), name, originalName: name, category: 'Linh thảo', kind: 'HERB',
      tier, sub: 0, map: worldOf(tier), realm: F.REALMS[tier],
      source: 'media/assets/items/linh_thao/chung_02.webp', sourceNumber: i + 1,
      description: name + ' là dược liệu dùng làm nguyên liệu luyện chế và trao đổi.',
      age: years + ' năm', years, atlasRarity: HERB_ATLAS_RARITY[row]
    };
  };

  const bodyManual = (name, i) => {
    const tier = Math.floor(i / 5), sub = i % 5;
    const rate = +(0.04 + tier * 0.03 + sub * 0.006).toFixed(3);
    const hp = +(0.02 + tier * 0.02 + sub * 0.004).toFixed(3);
    const guard = +(0.03 + tier * 0.025 + sub * 0.005).toFixed(3);
    const def = +(0.02 + tier * 0.02 + sub * 0.004).toFixed(3);
    const attack = +(0.02 + tier * 0.025 + sub * 0.005).toFixed(3);
    return {
      code: code('BT-BODY-', i), name, originalName: name, category: 'Công pháp', kind: 'BT',
      tier, sub, source: 'Atlas công pháp Thể tu', map: worldOf(tier), realm: F.REALMS[tier],
      description: 'Bí tịch ' + name + ': dẫn khí huyết tôi luyện nhục thân, tăng tốc rèn thân và sức hộ thể khi vận hành.',
      effect: 'PHONG', bodyOnly: true,
      design: {
        designId: 'CP-ATLAS-' + String(i + 1).padStart(2, '0'), group: 'bí tịch', 'thể loại': 'luyện khí',
        'tên bí tịch': name, 'độ hiếm': RARITY[sub],
        'công dụng': 'Tăng ' + Math.round(rate * 100) + '% tốc độ rèn thân, ' + Math.round(guard * 100) + '% sinh lực và phòng thủ, ' + Math.round(attack * 100) + '% công kích khi vận hành; hiệu lực tùy độ thuần thục và chênh lệch cảnh giới.',
        'yêu cầu học': REALM_KEYS[tier], 'nguồn gốc': 'Atlas Thể tu',
        'hiệu ứng thể tu': { rate, hp, guard, def, attack }
      }
    };
  };

  const TYPE_MULT = {
    'vũ khí': { hp: 0.55, atk: 2.35, def: 0.55 },
    'giáp': { hp: 1.45, atk: 0.5, def: 1.75 },
    'trang sức': { hp: 0.95, atk: 1.05, def: 0.85 },
    'pháp khí hỗ trợ': { hp: 1.15, atk: 1, def: 1.1 }
  };
  const bodyArtifact = (name, i) => {
    const row = Math.floor(i / 5), sub = i % 5, tier = [0, 2, 4, 6, 8][row];
    const type = PB_TYPES[i], mult = TYPE_MULT[type];
    const base = 38 * Math.pow(3.2, tier) * (1 + sub * 0.16);
    const atk = Math.max(1, Math.round(base * 0.105 * mult.atk));
    const def = Math.max(1, Math.round(base * 0.085 * mult.def));
    const hp = Math.max(1, Math.round(base * mult.hp));
    const mp = Math.max(1, Math.round(base * 0.08));
    const crit = +(0.4 + tier * 0.12 + sub * 0.35).toFixed(1);
    const eva = +(0.3 + tier * 0.1 + sub * 0.3).toFixed(1);
    return {
      code: code('EQ-BODY-', i), name, originalName: name, category: 'Pháp bảo', kind: 'EQ',
      tier, sub, source: 'Atlas pháp bảo Thể tu', map: worldOf(tier), realm: F.REALMS[tier],
      description: 'Pháp bảo Thể tu ' + name + ': gia cố nhục thân, chỉ Thể tu mới dùng được.',
      bodyOnly: true,
      design: {
        designId: 'PB-ATLAS-' + String(i + 1).padStart(2, '0'), group: 'pháp bảo', 'tên pháp bảo': name,
        'độ hiếm': RARITY[sub], loại: type, 'công dụng': type === 'vũ khí' ? 'tấn công' : type === 'giáp' ? 'giáp ảo' : 'hỗ trợ',
        'hp cộng': hp, 'atk cộng': atk, 'def cộng': def, 'mp cộng': mp,
        'crit cộng (%)': crit, 'eva cộng (%)': eva, 'sta cộng': Math.max(1, Math.round(base * 0.04)),
        'yêu cầu': F.REALMS[tier], 'nguồn gốc': 'Atlas Thể tu'
      }
    };
  };

  const alchemyBook = (name, i) => {
    const tier = Math.floor(i / 5), sub = i % 5;
    return {
      code: code('BT-ALCH-', i), name, originalName: name, category: 'Bí tịch', kind: 'BT',
      tier, sub, source: 'Atlas bí tịch luyện đan', map: worldOf(tier), realm: F.REALMS[tier],
      description: 'Bí tịch ' + name + ': ghi chép cách phân dược, điều hỏa, giúp nâng cao tài nghệ luyện đan.',
      effect: 'DAN',
      design: {
        designId: 'BT-ALCH-' + String(i + 1).padStart(2, '0'), group: 'bí tịch', 'thể loại': 'luyện đan',
        'tên bí tịch': name, 'độ hiếm': RARITY[sub],
        'công dụng': 'Trợ lực cơ bản: +' + (5 + tier * 4 + sub) + '% vào tỉ lệ thành đan (điểm phần trăm); hiệu lực tùy phẩm chất, độ thuần thục và cảnh giới. Đan hiếm cần bí tịch đủ bậc; đan phương cần lĩnh hội riêng.',
        'yêu cầu học': REALM_KEYS[tier], 'nguồn gốc': 'Atlas Đan đạo'
      }
    };
  };

  /* Công thức đã chọn để không trùng chữ ký với 60 đan cũ (chuẩn hóa theo gcd).
     Mỗi đan mới dùng 2 loại ở Hạ Giới, 3 loại từ Linh Giới; tổng 4-6 linh thảo. */
  const PILL_RECIPES = [
    { 'HERB-001': 2, 'HERB-002': 3 }, { 'HERB-008': 2, 'HERB-009': 2 }, { 'HERB-015': 2, 'HERB-016': 2 },
    { 'HERB-022': 2, 'HERB-023': 3 }, { 'HERB-029': 2, 'HERB-030': 3 }, { 'HERB-036': 2, 'HERB-037': 2, 'HERB-038': 2 },
    { 'HERB-001': 2, 'HERB-002': 2, 'HERB-003': 2 }, { 'HERB-002': 2, 'HERB-003': 2, 'HERB-004': 2 }, { 'HERB-007': 2, 'HERB-008': 2, 'HERB-009': 2 },
    { 'HERB-004': 2, 'HERB-005': 3 }, { 'HERB-011': 2, 'HERB-012': 3 }, { 'HERB-006': 2, 'HERB-007': 3 },
    { 'HERB-001': 2, 'HERB-002': 4 }, { 'HERB-002': 2, 'HERB-003': 3 }, { 'HERB-019': 2, 'HERB-020': 2, 'HERB-021': 2 },
    { 'HERB-022': 2, 'HERB-023': 2, 'HERB-024': 2 }, { 'HERB-017': 2, 'HERB-018': 2, 'HERB-019': 2 }, { 'HERB-020': 2, 'HERB-021': 2, 'HERB-022': 2 },
    { 'HERB-007': 2, 'HERB-008': 2 }, { 'HERB-014': 2, 'HERB-015': 2 }, { 'HERB-021': 2, 'HERB-022': 3 },
    { 'HERB-008': 2, 'HERB-009': 3 }, { 'HERB-005': 2, 'HERB-006': 3 }
  ];
  const PILL_EFFECTS = ['TU_VI', 'HOI_PHUC', 'CHIEN_DAU', 'BUFF_TOC', 'HOI_HP', 'HOI_MP', 'GIAI_DOC', 'KHANG_HIEU_UNG'];
  const PILL_DESCRIPTIONS = {
    TU_VI: 'Linh thảo ngưng đan, dược lực hóa thành linh khí để bồi đắp tu vi.',
    HOI_PHUC: 'Dược lực ôn hòa lưu chuyển khắp kinh mạch, hồi phục sinh lực và linh lực.',
    CHIEN_DAU: 'Dược lực bộc phát, tăng sức công phạt trong một khoảng thời gian ngắn.',
    BUFF_TOC: 'Dược khí giúp vận hành chu thiên thông suốt, tăng tốc độ tu luyện trong một thời gian.',
    HOI_HP: 'Sinh cơ ngưng trong tâm đan, giúp điều dưỡng thương thế và hồi phục sinh lực.',
    HOI_MP: 'Linh khí tích tụ nơi lõi đan, giúp bổ sung linh lực đã hao tổn khi vận công.',
    GIAI_DOC: 'Dược khí thanh mát giúp thanh trừ độc chướng, huyết thương và làm dịu Tâm Ma.',
    KHANG_HIEU_UNG: 'Dược lực hộ thân, thanh trừ trạng thái bất lợi và giảm thời gian chịu khống chế trong một khoảng ngắn.'
  };
  const pill = (name, i, newIndex) => {
    const tier = newIndex % 9, sub = Math.floor(i / 5);
    const effect = PILL_EFFECTS[newIndex % PILL_EFFECTS.length];
    const grade = RARITY[sub];
    return {
      code: code('PILL-', 60 + newIndex), name, originalName: name, category: 'Đan dược', kind: 'PILL',
      tier, sub, source: 'Atlas đan dược', map: worldOf(tier), realm: F.REALMS[tier],
      description: name + ' · ' + PILL_DESCRIPTIONS[effect],
      effect, grade, gradeId: S.gradeIdFor(grade), tags: S.tagsFor(effect, tier, false),
      useReq: { realmMin: tier }, number: 61 + newIndex,
      lore: name + ' được luyện trong lò khắc tụ linh trận. Đan sư phải thu hỏa đúng lúc để giữ dược lực không tán mất.',
      recipe: { herbs: PILL_RECIPES[newIndex] }
    };
  };

  const items = [
    ...CP_NAMES.map(bodyManual),
    ...PB_NAMES.map(bodyArtifact),
    ...BTLD_NAMES.map(alchemyBook)
  ];
  let newIndex = 0;
  DD_NAMES.forEach((name, i) => {
    if (DD_EXISTING[i]) return;
    items.push(pill(name, i, newIndex));
    newIndex++;
  });
  items.push(...HERB_NAMES.map(herb));

  /* Công thức rèn: 5 món mỗi bậc, dùng vật liệu sẵn có để không sinh thêm mã linh thảo. */
  const FORGE = {};
  const FORGE_ROW = [
    { manual: 'BT-BODY-001', herb: 'HERB-001', count: 2 },
    { manual: 'BT-BODY-011', herb: 'HERB-021', count: 4 },
    { manual: 'BT-BODY-016', herb: 'HERB-029', count: 6 },
    { manual: 'BT-BODY-021', herb: 'HERB-043', count: 8 },
    { manual: 'BT-BODY-025', herb: 'HERB-049', count: 10 }
  ];
  for (let i = 0; i < 25; i++) FORGE[code('EQ-BODY-', i)] = FORGE_ROW[Math.floor(i / 5)];

  const API = Object.freeze({ items, forge: FORGE });
  root.HU_ATLAS_ITEMS = API;
  export default API;
export { API as 'module.exports' };
