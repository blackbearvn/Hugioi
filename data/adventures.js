// @ts-nocheck - bảng dữ liệu: kiểu hợp nhất do suy luận, không phải lỗi thật
/* Nội dung chuyển từ Hu-gioi; nhịp chơi và phần thưởng dùng mô hình workspace. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const ELEMENT_NAMES = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
  const BEATS = [1, 4, 3, 0, 2];
  /* Thế mạnh nền của từng hệ ngũ hành (cộng vào rootEffects); thứ tự theo ELEMENT_NAMES. */
  const ELEMENT_BASE = [{ attack: .05, crit: .02 }, { hp: .08, heal: .15 }, { mp: .08, dodge: .02, mpRegen: .10 }, { attack: .08, critDmg: .05 }, { guard: .08, hp: .05, reduction: .05 }];
  const DUNGEONS = [
    ['moc', 'Thanh Mộc Lâm', 1, 0, 5, 60, 'Cổ Mộc Yêu Vương', 'Nhựa cây rỉ thành vệt đen trên lối mòn. Từ sau tầng lá thấp, tiếng móng cào vào vỏ gỗ vọng lại.'],
    ['thuy', 'Huyền Thủy Đàm', 2, 0, 5, 60, 'Huyền Thủy Giao', 'Mặt đầm phẳng lặng, dây rong dưới đáy lại cùng nghiêng một hướng. Bóng dài lướt qua miệng linh tuyền.'],
    ['hoa', 'Xích Viêm Động', 3, 1, 6, 90, 'Xích Viêm Ma Sư', 'Hơi nóng phả qua kẽ đá trước khi thấy lửa. Bên kia dòng dung nham, dấu chân cháy đen còn mới.'],
    ['kim', 'Kim Phong Cốc', 0, 2, 6, 90, 'Kim Giáp Kiếm Linh', 'Một tiếng gió lướt qua, mép cờ dẫn đường đứt lìa. Trong khe núi, tiếng kim giáp va nhau chưa dứt.'],
    ['tho', 'Hậu Thổ Thiên Cung', 4, 2, 7, 120, 'Hậu Thổ Khôi Vương', 'Bậc thềm lún sâu dưới cát. Càng xuống gần cửa điện, tiếng chân khôi lỗi càng vọng rõ từ lòng đất.'],
    ['ma', 'Cửu U Ma Uyên', -1, 3, 8, 150, 'Cửu U Ma Chủ', 'Đèn soi xuống chỉ thấy từng lớp sương đen. Tiếng động dưới vực ngừng lại mỗi khi có đá rơi.'],
    ['loi', 'Lôi Đình Cổ Điện', -1, 5, 9, 180, 'Lôi Đình Cổ Thú', 'Sét đánh dọc hàng cột gãy, để lại vệt sáng trên nền điện. Giữa hai hồi sấm có tiếng thú gầm.'],
    ['tien', 'Thái Cổ Tiên Phủ', -1, 7, 10, 240, 'Thủ Hộ Tiên Linh', 'Cửa phủ hé một khe, bụi ngoài hiên không lọt vào được. Bóng người canh cửa đứng nguyên dưới mái vỡ.'],
    ['kiephai', 'Thiên Môn Kiếp Hải', -1, 8, 10, 300, 'Thiên Môn Kiếp Chủ', 'Sóng lôi quất vào hàng trụ giữa biển. Dấu đường cũ mất sau mỗi hồi chớp; cửa đá phía xa vẫn khép.']
  ].map(([id, name, element, realm, floors, seconds, boss, desc]) => ({ id, name, element, realm, floors, seconds, boss, desc }));
  const ENCOUNTER_RARITIES = [
    { name: 'Thường', weight: 62, color: '#7fdcff', mult: 1 },
    { name: 'Hiếm', weight: 26, color: '#69dba0', mult: 2 },
    { name: 'Cực hiếm', weight: 10, color: '#ffad72', mult: 4 },
    { name: 'Thiên cơ', weight: 2, color: '#edca62', mult: 6 }
  ];
  const ENCOUNTERS = [
    ['suoi', 'Linh Tuyền Bên Suối', 0, 'stone', 'Nước xoáy cuốn lớp cát khỏi kẽ đá, để lộ những mảnh linh thạch. Ngươi nhặt phần đã rời mạch trước khi dòng nước dâng.'],
    ['nong', 'Lão Nông Chỉ Điểm', 0, 'exp', 'Lão nông đặt cuốc xuống, chỉ cách thở khi bước lên dốc. Ngươi thử đi một quãng, vai dần bớt gồng.'],
    ['qua', 'Quả Dại Linh Khí', 0, 'heal', 'Quả chín rơi trên lớp lá khô, cuống còn ứa nhựa trong. Ngươi ăn từng miếng nhỏ, ngồi nghỉ cạnh gốc cây.'],
    ['quynhan', 'Quý Nhân Giúp Đỡ', 0, 'stone', 'Khách áo vải đặt ít linh thạch dưới chén trà: “Đi đường còn phải ăn. Cất đi, đừng đuổi theo hỏi tên.”'],
    ['duoc', 'Hái Dược Thảo', 0, 'herb', 'Sương vừa tan khỏi vách đá, một bụi linh thảo lộ ra dưới rêu. Ngươi gỡ đất quanh rễ rồi mới nhấc lên.'],
    ['thien', 'Nghe Thiền Ngộ Đạo', 0, 'exp', 'Tiếng giảng từ ngôi am dừng đúng lúc chuông ngân. Ngươi đứng dưới mái hiên, thử theo nhịp thở vừa nghe.'],
    ['hat', 'Hạt Giống Từ Trời Rơi', 0, 'seed', 'Linh điểu vụt khỏi cành, làm rơi một hạt còn bọc thịt quả. Ngươi nhặt hạt khỏi vũng nước, gói lại trong lá.'],
    ['lua', 'Kẻ Lừa Đảo', 0, 'loss', 'Cân đã bị giấu chì, chữ trên phiếu cũng bị sửa. Khi ngươi lật được mặt cân, kẻ bán hàng đã lẩn mất.'],
    ['chuong', 'Chướng Khí Núi Hoang', 0, 'hurt', 'Gió đổi chiều, chướng khí tràn kín lối. Ngươi che miệng tìm chỗ cao; ra khỏi màn sương, ngực vẫn đau rát.'],
    ['ditich', 'Di Tích Tu Sĩ Cổ', 1, 'exp', 'Trên vách động còn nét khắc về cách giữ hơi khi vận lực. Ngươi lần theo từng dấu dừng, bỏ qua chỗ đá đã vỡ.'],
    ['mach', 'Mạch Linh Thạch Nhỏ', 1, 'stone', 'Một mảng vách vừa sạt, để lộ đá phát sáng dưới lớp bùn. Ngươi nhặt phần đã rời mạch, tránh chỗ trần đang nứt.'],
    ['dong', 'Động Thiên Phúc Địa', 1, 'pill', 'Chiếc lọ trong hốc tường vẫn kín sáp. Trên nhãn còn đọc được hai chữ “dưỡng khí”; ngươi bọc lọ rồi cất đi.'],
    ['caonhan', 'Cao Nhân Điểm Hóa', 1, 'exp', '“Ngươi đổi hơi sớm quá.” Khách qua đường gõ nhẹ lên lan can, chỉ lại một nhịp rồi tiếp tục lên núi.'],
    ['tuyen', 'Linh Tuyền Tẩy Thể', 1, 'heal', 'Nước trong trào qua khe đá, đủ ấm để ngâm bàn tay. Ngươi rửa sạch bụi đường, ngồi nghỉ đến khi nhịp thở đều lại.'],
    ['conghuong', 'Linh Căn Cảm Ứng', 1, 'exp', 'Khí trong khe đá dồn về cùng một nhịp. Ngươi dừng bước, nương theo dòng khí ấy thay vì cố đẩy ngược.'],
    ['thuongnhan', 'Thương Nhân Bí Ẩn', 1, 'material', 'Thương nhân tách một mảnh linh tài khỏi kiện hàng: “Đoạn này không hợp mẻ luyện của ta. Đạo hữu cứ giữ.”'],
    ['thienthu', 'Thiên Thư Truyền Thừa', 2, 'manual', 'Rương mục còn một quyển chép tay bọc vải dầu. Ngươi hong khô mép giấy rồi cất sách, chưa vội thử những phép bên trong.'],
    ['tho', 'Trường Thọ Quả Chín Muồi', 2, 'life', 'Trái chín tự rụng khi chạm cuống. Vị ngọt tan chậm, hơi ấm theo từng nhịp thở lan xuống bụng.'],
    ['phacanh', 'Linh Đan Trên Vách Đá', 2, 'break', 'Lọ đan mắc giữa hai phiến đá, niêm còn ghi cách dùng trước kỳ đột phá. Ngươi gỡ lọ ra, giữ nguyên lớp sáp.'],
    ['trieu', 'Linh Khí Triều Tịch', 2, 'exp', 'Sương trên đồng cỏ bỗng chảy ngược lên triền núi. Ngươi tìm chỗ khuất gió, giữ hơi theo từng đợt linh khí dâng.'],
    ['tinhhoa', 'Tinh Hoa Đất Trời', 2, 'exp', 'Năm vệt sáng gặp nhau trên lòng đá lõm. Ngươi chờ dòng khí bớt xoáy mới đặt tay gần, chậm rãi dẫn từng luồng.'],
    ['tayan', 'Thiên Địa Linh Dịch', 3, 'exp', 'Giọt linh dịch đọng dưới nhũ đá suốt buổi mới rơi. Ngươi hứng bằng chén sạch, uống từng ngụm rồi ngồi điều tức.'],
    ['tiennhan', 'Tiên Nhân Quán Đỉnh', 3, 'insight', 'Hư ảnh trên đài đá đặt tay lên trán ngươi rồi tan thành bụi sáng. Hơi ấm còn lại đi theo nhịp thở, chậm mà bền.']
  ].map(([id, name, rarity, effect, desc]) => ({ id, name, rarity, effect, desc }));
  const SECTS = [
    { id: 'thanhvan', name: 'Thanh Vân Tông', desc: 'Chính đạo hộ thế · việc trừ yêu, hộ trận.', bonus: 'Công kích +3%', attack: .03 },
    { id: 'huyetsat', name: 'Huyết Sát Môn', desc: 'Lấy chiến dưỡng đạo · việc săn thú, luyện huyết.', bonus: 'Bạo kích +2 điểm %', crit: .02 },
    { id: 'vanduoc', name: 'Vạn Dược Cốc', desc: 'Đan đạo dưỡng sinh · việc hái thuốc, cứu người.', bonus: 'Hấp thụ linh khí +3%', rate: .03 }
  ];
  const SECT_DISCIPLES = Object.freeze({
    tap_dich: { id: 'tap_dich', name: 'Đệ tử tạp dịch' },
    ngoai_mon: { id: 'ngoai_mon', name: 'Đệ tử ngoại môn' },
    noi_mon: { id: 'noi_mon', name: 'Đệ tử nội môn' },
    than_truyen: { id: 'than_truyen', name: 'Đệ tử thân truyền' }
  });
  /* Mỗi tông có thái độ tuyển chọn riêng. Thanh Vân chuộng linh căn tốt và
     từ chối Ngụy linh căn; Huyết Sát nhận cả người căn cơ yếu; Vạn Dược
     nâng người có căn cơ thấp lên ngoại môn vì trọng duyên dược. */
  const sectDiscipleForRoot = (type, sectId = '') => {
    const order = ['tap_dich', 'ngoai_mon', 'noi_mon', 'than_truyen'];
    let index = type === 'Ngụy' || type === 'Tứ hành' || type === 'Vô' ? 0
      : type === 'Tam hành' ? 1 : type === 'Song' ? 2
        : ['Thiên', 'Dị', 'Hỗn Độn'].includes(type) ? 3 : -1;
    if (index < 0) return null;
    if (sectId === 'thanhvan' && (type === 'Ngụy' || type === 'Vô')) return null;
    if (sectId === 'huyetsat') index = Math.min(3, index + 1);
    if (sectId === 'vanduoc' && index === 0) index = 1;
    return SECT_DISCIPLES[order[index]];
  };
  /* Thể chất của thể tu xếp theo cùng thang với linh căn của pháp tu (nguồn: bảng phân hạng thể chất).
     Tên và mô tả để kể trong màn thử tuyển; phần thưởng thật vẫn tính theo thang linh căn bên dưới. */
  const BODY_CONSTITUTION = Object.freeze({
    Vô: ['Phàm Thai · Nhược Thể', 'Khí huyết yếu, gân cốt dễ tổn thương; ép luyện thể dễ bạo thể, phải bồi nền bằng linh dược.'],
    Ngụy: ['Phàm Thai · Nhược Thể', 'Khí huyết tạp, nền tảng mỏng; rèn nhục thân rất vất vả và chậm.'],
    'Tứ hành': ['Bình Phàm Tạp Thể', 'Nhục thân như người thường, không thiên phú riêng; chỉ có thể lấy cần bù thông.'],
    'Tam hành': ['Cương Kiện Thể', 'Xương cốt cứng cáp hơn người, chịu va đập tốt, ít bệnh tật, hợp công pháp rèn thể cơ bản.'],
    Song: ['Linh Nhục Thể', 'Khí huyết dồi dào, vết thương hồi nhanh, hấp thu tinh hoa thiên địa vào nhục thân rất tốt.'],
    Thiên: ['Thuần Thể', 'Thể chất thuần khiết một hướng, cộng hưởng mạnh với đại đạo, tốc độ rèn thể vượt xa người thường.'],
    Dị: ['Dị Thể', 'Thể chất biến dị mang năng lực riêng, có thể vượt cấp khiêu chiến nhưng kèm kiếp nạn riêng.'],
    'Hỗn Độn': ['Hỗn Độn Thể', 'Dung nạp và chuyển hóa vạn đạo mà không xung đột; nhục thân tự sinh linh vận.']
  });
  const BODY_PURE = ['Cương Kim Thể', 'Cổ Mộc Thể', 'Huyền Thủy Thể', 'Thuần Dương Thể', 'Hậu Thổ Thể'];
  const BODY_DI = Object.freeze({ bang: 'Băng', loi: 'Lôi', phong: 'Phong', doc: 'Độc' });
  const bodyConstitution = (type, sub = '', roots = []) => {
    const [name, desc] = BODY_CONSTITUTION[type] || BODY_CONSTITUTION['Ngụy'];
    if (type === 'Thiên') {
      const top = roots.reduce((best, v, i) => (v > roots[best] ? i : best), 0);
      return { name: BODY_PURE[top] || name, desc };
    }
    if (type === 'Dị' && BODY_DI[sub]) return { name: BODY_DI[sub] + ' Thể', desc };
    return { name, desc };
  };
  const SECT_RANKS = [
    ['Cống hiến bậc 1', 0, 1], ['Cống hiến bậc 2', 180, 2], ['Cống hiến bậc 3', 650, 3],
    ['Cống hiến bậc 4', 1800, 4], ['Cống hiến bậc 5', 4500, 5], ['Cống hiến bậc 6', 10000, 5]
  ].map(([name, at, tier], index) => ({ name, at, tier, index, stipend: 1 + index * .1 }));
  const SECT_MISSIONS = [
    { id: 'patrol', name: 'Tuần sơn trừ yêu', desc: 'Quét yêu khí quanh sơn môn.', seconds: 90, contribution: 35, minRealm: 0, tier: 1, legacy: true },
    { id: 'herb', name: 'Hái thuốc linh điền', desc: 'Thu hoạch linh thảo cho tông môn.', seconds: 120, contribution: 55, minRealm: 0, tier: 1, legacy: true },
    { id: 'escort', name: 'Hộ tống đệ tử', desc: 'Đưa đệ tử ngoại môn qua yêu vực.', seconds: 180, contribution: 90, minRealm: 2, tier: 1, legacy: true },
    { id: 'relic', name: 'Thám hiểm bí cảnh', desc: 'Tìm di vật trong cấm địa tông môn.', seconds: 300, contribution: 160, minRealm: 5, tier: 1, legacy: true }
  ];
  const missionNames = [
    [null, 'tap', [
      'Quét dọn Tàng Kinh Các', 'Canh giữ sơn môn', 'Vận chuyển vật tư',
      'Tuần tra ngoại vi', 'Khai thác quặng linh', 'Hộ tống thương đội',
      'Trấn áp yêu thú', 'Điều tra dị tượng', 'Truyền công cho sư đệ',
      'Đột kích sào huyệt', 'Hộ tống trưởng lão', 'Dò xét di tích cổ',
      'Trấn thủ phong ấn', 'Truy sát tà tu', 'Thám hiểm cấm địa'
    ]],
    ['thanhvan', 'tv', ['Giảng đạo cho phàm nhân', 'Diệt sói quanh thôn', 'Cứu viện yêu họa', 'Dẫn đường tân đệ tử', 'Phá trận ma tu', 'Bảo vệ linh mạch', 'Khảo hạch nội môn', 'Săn yêu vương', 'Hộ tông đại trận', 'Chinh phạt biên cương']],
    ['huyetsat', 'hs', ['Thu thập huyết khí', 'Chặn chuyến hàng', 'Săn Huyết Điêu', 'Thu phục thôn trại', 'Tế luyện huyết đan', 'Phục kích đối thủ', 'Luyện hóa huyết trì', 'Chiếm giữ linh mạch', 'Chủ trì huyết tế', 'Trấn áp phản đồ']],
    ['vanduoc', 'vd', ['Hái thảo dược', 'Phân loại dược liệu', 'Chữa bệnh phàm nhân', 'Chăm vườn linh dược', 'Tìm Huyết Tham', 'Phụ luyện đan', 'Thu mua dược liệu', 'Giải độc đồng môn', 'Luyện Hoàn Hồn Đan', 'Tìm linh dược vạn năm']]
  ];
  for (const [sect, prefix, names] of missionNames) names.forEach((name, i) => {
    const tier = 1 + Math.floor(i / (sect ? 2 : 3));
    SECT_MISSIONS.push({ id: prefix + (i + 1), name, sect, tier, minRealm: [0, 0, 1, 2, 4][tier - 1],
      desc: sect ? 'Ủy thác riêng của ' + SECTS.find(s => s.id === sect).name + '.' : 'Ủy thác chung của tông môn.',
      seconds: [90, 150, 210, 300, 420][tier - 1] + (i % 2) * 15,
      contribution: [35, 65, 100, 155, 230][tier - 1], stat: ['ngoTinh', 'canCot', 'phucDuyen'][i % 3]
    });
  });
  const SECT_SHOP = [
    { id: 'qi', name: 'Đan tu vi', kind: 'PILL', effect: 'TU_VI', count: 2, cost: 120, rank: 0 },
    { id: 'heal', name: 'Đan hồi phục', kind: 'PILL', effect: 'HOI_PHUC', count: 2, cost: 100, rank: 0 },
    { id: 'ore', name: 'Linh tài', kind: 'MAT', count: 4, cost: 140, rank: 0 },
    { id: 'seed', name: 'Hạt linh thảo', kind: 'SEED', count: 2, cost: 130, rank: 1 },
    { id: 'break', name: 'Đan đột phá', kind: 'PILL', effect: 'DOT_PHA', count: 1, cost: 250, rank: 0 },
    { id: 'life', name: 'Đan thọ nguyên', kind: 'PILL', effect: 'THO_NGUYEN', count: 1, cost: 400, rank: 3 },
    { id: 'ward', name: 'Phù hộ kiếp', kind: 'TAL', effect: 'KIEP', count: 1, cost: 180, rank: 1, sect: 'thanhvan' },
    { id: 'power', name: 'Đan chiến đấu', kind: 'PILL', effect: 'CHIEN_DAU', count: 1, cost: 180, rank: 1, sect: 'huyetsat' },
    { id: 'herbs', name: 'Linh thảo', kind: 'HERB', count: 4, cost: 100, rank: 0, sect: 'vanduoc' }
  ];
  // Mỗi lần đổi sang một quyển khác là một lượt mượn mới. Nội dung lấy từ công thức đang có.
  /* Bìa sách: ô [cột, hàng] trong media/assets/items/bi_tich/luyen_dan.webp (lưới 5×5, mỗi ô 128px). */
  const BOOK_COVERS = {
    dan_ha: [0, 0], dan_linh: [1, 1], dan_tien: [4, 2],
    khi_ha: [1, 4], khi_linh: [3, 4], khi_tien: [4, 4],
    phu_ha: [0, 4], phu_linh: [2, 4], phu_tien: [4, 3],
    dien_ha: [0, 3], dien_linh: [1, 3], dien_tien: [2, 3]
  };
  const SECT_BOOKS = [
    ['dan','Đan Đạo Chân Giải','PILL'], ['khi','Bách Luyện Khí Phổ','EQ'],
    ['phu','Vạn Phù Bí Lục','TAL'], ['dien','Bách Thảo Linh Kinh','SEED']
  ].flatMap(([id, title, kind]) => [
    ['ha','Hạ Giới',0,4,40], ['linh','Linh Giới',5,8,100], ['tien','Tiên Giới',9,13,200]
  ].map(([level, world, minRealm, maxRealm, cost]) => ({
    id: id + '_' + level, name: title + ' · ' + world, kind, world, minRealm, maxRealm, cost, cover: BOOK_COVERS[id + '_' + level]
  })));
  const EXPLORE_POINTS = 20;
  /* Sự kiện khi khởi hành Lịch luyện. Thứ tự và tỉ lệ: quái 45% · NPC 30% · kỳ duyên 25%. */
  const EXPLORE_WEIGHTS = [['monster', .45], ['npc', .30], ['encounter', .25]];
  /* Tâm ma: chỉ số 0–100. Mỗi điểm làm giảm xác suất đột phá nền (0,15%/điểm, tối đa −15%). */
  const TAM_MA_MAX = 100, TAM_MA_BREAK_PENALTY = .0015, TAM_MA_CLEANSE = 20;
  /* Lựa chọn cho sự kiện NPC và quái. Kết quả chỉ tính khi chuyến đi kết thúc; không chọn thì dùng lựa chọn mặc định (index 0 cho quái, bỏ qua cho NPC). */
  const EXPLORE_CHOICES = {
    npc: [
      { id: 'share', label: 'Sẻ lòng', desc: 'Thẳng thắn bày tỏ tâm sự. Tâm ma giảm nhiều, tu vi tăng ít.', tamMa: -12, exp: 20 },
      { id: 'listen', label: 'Lắng nghe', desc: 'Kiên nhẫn nghe đạo hữu đàm đạo. Tâm ma giảm nhẹ, tu vi tăng vừa.', tamMa: -4, exp: 40 },
      { id: 'argue', label: 'Tranh luận hơn thua', desc: 'Cố giành phần thắng trong luận đạo. Tu vi tăng nhiều nhưng tâm ma tăng.', tamMa: 10, exp: 80 }
    ],
    monster: [
      { id: 'fight', label: 'Giao chiến', desc: 'Đối đầu trực diện. Thắng thì thu chiến lợi phẩm, thua thì tay trắng.' },
      { id: 'evade', label: 'Né tránh', desc: 'Lẳng lặng vòng qua. An toàn nhưng không thu được gì.' },
      { id: 'bargain', label: 'Thương lượng', desc: 'Dùng lời lẽ khiến yêu thú nhường đường. Thành thì nhận một phần linh thạch, bại thì hao tổn sinh lực. Tâm ma cao khiến khó thành hơn.' }
    ]
  };
  const data = { ELEMENT_NAMES, BEATS, ELEMENT_BASE, DUNGEONS, ENCOUNTER_RARITIES, ENCOUNTERS, ENCOUNTER_INTERVAL: 180, EXPLORE_WEIGHTS, EXPLORE_CHOICES, EXPLORE_POINTS, TAM_MA_MAX, TAM_MA_BREAK_PENALTY, TAM_MA_CLEANSE, SECTS, SECT_RANKS, SECT_DISCIPLES, sectDiscipleForRoot, bodyConstitution, SECT_MISSIONS, SECT_SHOP, SECT_BOOKS };
  root.HU_ADVENTURE_DATA = data;
  export default data;
export { data as 'module.exports' };
