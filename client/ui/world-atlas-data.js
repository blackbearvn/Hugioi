/* SƠN HÀ ĐỒ · Địa lý để duyệt bản đồ, không phải điểm đến hay trạng thái chơi mới.
 * Tọa độ tuyệt đối khớp ảnh nền crop giữa (cover) trong khung 1200 × 800.
 * Tỉnh/châu nối với zone hiện có; mọi lối tắt chỉ mở giao diện hiện có.
 * Các tông tộc không mang sectId và di tích không mang dungeonId chỉ là địa danh.
 * realm, khi có, là yêu cầu riêng của địa danh; việc di chuyển vẫn theo zone.
 */
const root = typeof window !== 'undefined' ? window : globalThis;

  const worlds = Object.freeze([
    Object.freeze({ id: 'ha_gioi', name: 'Hạ Giới' }),
    Object.freeze({ id: 'linh_gioi', name: 'Linh Giới' }),
    Object.freeze({ id: 'tien_gioi', name: 'Tiên Giới' })
  ]);

  const provinces = Object.freeze([
    [0, 'ha_gioi', 'Vân Khê Châu', 285, 590,
      'Miền chân núi và sông nhỏ bao quanh Thanh Vân Sơn; đường tông môn nối những xóm ruộng dưới tầng mây thấp.'],
    [1, 'ha_gioi', 'Trúc Hải Châu', 1040, 615,
      'Biển trúc, đầm sen và những thung lũng dược thảo bao quanh Trúc Ảnh Lâm; suối ngầm chảy giữa các sườn núi xanh.'],
    [2, 'ha_gioi', 'Bạch Kiếm Châu', 265, 175,
      'Dải núi đá trắng, bãi cát và thành lũy dưới Vạn Kiếm Phong; những đường đèo men theo vách kiếm thạch.'],
    [3, 'ha_gioi', 'Huyền Nham Châu', 635, 330,
      'Vùng khe sâu và núi đỏ quanh Nguyên Anh Cốc; sông tối uốn dưới những bậc đá dựng đứng.'],
    [4, 'ha_gioi', 'Thiên Tân Châu', 1000, 205,
      'Cao nguyên nhiều gió bao quanh Hóa Thần Đài; cửa quan và ruộng bậc thang nhìn về biển mây phía đông.'],
    [5, 'linh_gioi', 'Hư Uyên Châu', 365, 535,
      'Quần sơn nổi và lòng vực sương thuộc Hư Không Cảnh; cầu đá nối thành thị với những vạt rừng lưu quang.'],
    [6, 'linh_gioi', 'Ngọc Hợp Châu', 350, 330,
      'Những dãy núi giao nhau quanh Hợp Thể Sơn; sông chia nhánh giữa sa nguyên, hồ đôi và các thung ruộng ngọc.'],
    [7, 'linh_gioi', 'Thiên Trụ Châu', 600, 145,
      'Miền đỉnh núi xuyên mây của Đại Thừa Thiên; đường cổ chạy qua rừng cao và nền tiên phủ trên vách đứng.'],
    [8, 'linh_gioi', 'Lôi Hải Châu', 1040, 350,
      'Dải bờ đá và đồng cát tím dưới Cửu Cửu Kiếp Đài; mạch nước phản chiếu những tầng mây giông xa.'],
    [9, 'tien_gioi', 'Thanh Hư Châu', 245, 480,
      'Bình nguyên ngọc và rừng tiên bao quanh Chân Tiên Điện; những dòng ngân hà nhỏ chảy qua thành quách trắng.'],
    [10, 'tien_gioi', 'Dao Hải Châu', 930, 510,
      'Miền bờ biển, đầm triều và đảo cát thuộc Kim Tiên Hải; đèn thuyền soi các cửa sông giữa màn sương vàng.'],
    [11, 'tien_gioi', 'Tinh La Châu', 255, 165,
      'Cao nguyên sao và rừng bạch lộc quanh Thái Ất Cung; cát bạc trải giữa các đạo cung nhìn lên tinh tú.'],
    [12, 'tien_gioi', 'Tử Tiêu Châu', 600, 340,
      'Quần phong ráng tím thuộc Đại La Thiên; hồ trên trời và những ruộng mây nằm dọc đường núi cổ.'],
    [13, 'tien_gioi', 'Thái Sơ Châu', 990, 180,
      'Vùng sa hải và cổ tích bao quanh Hồng Mông Đạo Vực; dòng Vô Thủy lặng lẽ nối thành xưa với những vòng đá đầu nguồn.']
  ].map(([zone, world, name, x, y, description]) => Object.freeze({
    id: 'province-' + zone, name, world, zone, level: 1, kind: 'province', x, y, description
  })));

  const provinceByZone = new Map(provinces.map(p => [p.zone, p]));
  const places = [];
  function add(zone, id, name, level, kind, x, y, description, links = {}) {
    const p = provinceByZone.get(zone);
    places.push(Object.freeze({
      id, name, world: p.world, zone, level, kind,
      x, y, description, parent: p.id, ...links
    }));
  }
  const organization = (zone, id, name, kind, x, y, description, links) =>
    add(zone, id, name, 2, kind, x, y, description, links);
  const local = (zone, id, name, kind, x, y, description, links) =>
    add(zone, id, name, 3, kind, x, y, description, links);

  // HẠ GIỚI · Vân Khê Châu
  organization(0, 'sect-thanhvan', 'Thanh Vân Tông', 'sect', 335, 465,
    'Tông môn chính đạo trên sườn núi phía tây Vân Khê; sơn môn nhìn xuống đường lên Thanh Vân Sơn.',
    { sectId: 'thanhvan', route: 'sect:hub' });
  organization(0, 'city-truong-ha', 'Trường Hà Thành', 'city', 415, 665,
    'Tòa thành ven sông nối những thôn trấn dưới chân núi; mái ngói sẫm chạy dọc bến đá dài.');
  organization(0, 'market-truong-ha', 'Trường Hà Tiên Phường', 'market', 185, 620,
    'Khu thương phố bên bến Trường Hà; Tàng Bảo Các của châu đặt tại đây.', { route: 'world:shop' });
  organization(0, 'dungeon-thuy', 'Huyền Thủy Đàm', 'dungeon', 280, 519,
    'Thủy tộc canh giữ linh tuyền dưới đáy đầm.', { dungeonId: 'thuy', route: 'world:dungeons' });
  local(0, 'sect-thanhvan-gate', 'Tam Thanh Sơn Môn', 'gate', 255, 460,
    'Ba cổng đá nối con đường núi với sân ngoài Thanh Vân Tông.',
    { parent: 'sect-thanhvan', sectId: 'thanhvan', route: 'sect:hub' });
  local(0, 'sect-thanhvan-hall', 'Thanh Vân Chính Điện', 'hall', 365, 480,
    'Chính điện và sân treo bảng ủy thác của Thanh Vân Tông.',
    { parent: 'sect-thanhvan', sectId: 'thanhvan', route: 'sect:missions' });
  local(0, 'sect-thanhvan-library', 'Vân Tàng Các', 'library', 420, 505,
    'Lầu sách nép bên vách núi; đây là dấu mốc Tàng Kinh Các của Thanh Vân Tông.',
    { parent: 'sect-thanhvan', sectId: 'thanhvan', route: 'sect:library' });
  local(0, 'sect-thanhvan-store', 'Thanh Vân Bảo Khố', 'market', 180, 505,
    'Dãy kho mái đồng nằm ở sân tây; lối vào kho tông môn của đệ tử Thanh Vân.',
    { parent: 'sect-thanhvan', sectId: 'thanhvan', route: 'sect:shop' });
  local(0, 'sect-thanhvan-work', 'Bách Công Viện', 'hall', 360, 585,
    'Khu công trình bên sân trong Thanh Vân Tông, nối với bảng công trình tông môn hiện có.',
    { parent: 'sect-thanhvan', sectId: 'thanhvan', route: 'sect:work' });
  local(0, 'sect-thanhvan-roots', 'Vấn Linh Thạch Đài', 'hall', 145, 560,
    'Bia đá đo linh căn đứng dưới gốc tùng cổ của Thanh Vân; lối tắt mở trang linh căn.',
    { parent: 'sect-thanhvan', sectId: 'thanhvan', route: 'character:roots' });
  local(0, 'town-ha-am', 'Hà Âm Trấn', 'town', 184, 656,
    'Thị trấn mái thấp ven Trường Hà, nơi đường núi gặp con lộ men theo sông.', { parent: 'city-truong-ha' });
  local(0, 'river-van-khe', 'Vân Khê', 'river', 226, 612,
    'Dòng nước trong chia những xóm ruộng dưới chân Thanh Vân Sơn trước khi chảy về thành.');
  local(0, 'field-bich-van', 'Bích Vân Linh Điền', 'field', 455, 575,
    'Những thửa ruộng bậc thấp theo triền suối; lối tắt mở Linh điền đang quản lý.', { route: 'craft:dien' });

  // HẠ GIỚI · Trúc Hải Châu
  organization(1, 'sect-vanduoc', 'Vạn Dược Cốc', 'sect', 1015, 555,
    'Tông môn đan đạo ẩn trong thung trúc, giữa những vườn cây thuốc và suối đá.',
    { sectId: 'vanduoc', route: 'sect:hub' });
  organization(1, 'city-duoc-lam', 'Dược Lâm Thành', 'city', 1025, 650,
    'Thành nhỏ có những mái hiên dài quay về thung lũng; đường lát đá nối các trấn ven rừng.');
  organization(1, 'market-duoc-lam', 'Dược Lâm Giao Thương Hội', 'market', 925, 480,
    'Trung tâm giao thương ở cửa thành Dược Lâm; Tàng Bảo Các bày bán dược liệu và pháp bảo.', { route: 'world:shop' });
  organization(1, 'dungeon-moc', 'Thanh Mộc Lâm', 'dungeon', 1005, 470,
    'Rừng cổ linh khí dày đặc, yêu thú ẩn sau tán lá.',
    { dungeonId: 'moc', realm: 0, route: 'world:dungeons' });
  organization(1, 'dungeon-hoa', 'Xích Viêm Động', 'dungeon', 1110, 520,
    'Dung nham nóng rực, hỏa linh hoành hành.', { dungeonId: 'hoa', route: 'world:dungeons' });
  local(1, 'sect-vanduoc-gate', 'Bách Thảo Sơn Môn', 'gate', 975, 600,
    'Cổng gỗ thơm mở vào lối trúc và sân ngoài Vạn Dược Cốc.',
    { parent: 'sect-vanduoc', sectId: 'vanduoc', route: 'sect:hub' });
  local(1, 'sect-vanduoc-hall', 'Vạn Dược Chính Đường', 'hall', 1040, 535,
    'Đại sảnh mái xanh đặt bảng ủy thác của đệ tử Vạn Dược Cốc.',
    { parent: 'sect-vanduoc', sectId: 'vanduoc', route: 'sect:missions' });
  local(1, 'sect-vanduoc-library', 'Thảo Mộc Thư Các', 'library', 1165, 585,
    'Lầu sách của Vạn Dược, nhìn xuống vườn cây thuốc sau chính đường.',
    { parent: 'sect-vanduoc', sectId: 'vanduoc', route: 'sect:library' });
  local(1, 'sect-vanduoc-store', 'Vạn Dược Bảo Khố', 'market', 1074, 666,
    'Dãy kho tông môn nép dưới bóng trúc; nơi mở kho hiện có của đệ tử Vạn Dược.',
    { parent: 'sect-vanduoc', sectId: 'vanduoc', route: 'sect:shop' });
  local(1, 'sect-vanduoc-field', 'Bách Thảo Linh Viên', 'field', 1015, 650,
    'Vườn thuốc trong cốc chia thành những luống nhỏ quanh các giếng đá.',
    { parent: 'sect-vanduoc', sectId: 'vanduoc' });
  local(1, 'sect-vanduoc-alchemy', 'Đan Hương Đường', 'hall', 805, 560,
    'Dãy đan phòng bên vườn thuốc; lối tắt mở giao diện Luyện đan hiện có.',
    { parent: 'sect-vanduoc', sectId: 'vanduoc', route: 'craft:dan' });
  local(1, 'forest-thanh-diep', 'Thanh Diệp Cổ Lâm', 'forest', 1165, 485,
    'Vạt rừng nhiều tầng lá ở rìa Thanh Mộc Lâm, nơi rễ cổ thụ bám kín đường mòn.', { parent: 'dungeon-moc' });
  local(1, 'lake-lien-tam', 'Liên Tâm Hồ', 'lake', 912, 559,
    'Hồ sen yên giữa biển trúc; những doi đất hẹp ôm lấy mặt nước phẳng.');
  local(1, 'river-thanh-diep', 'Thanh Diệp Giang', 'river', 1118, 625,
    'Con sông xanh theo sườn đông Trúc Hải, nhận nước từ suối ngầm trong núi.');

  // HẠ GIỚI · Bạch Kiếm Châu
  organization(2, 'clan-bach-kiem', 'Bạch Kiếm Thị', 'clan', 265, 180,
    'Quần cư gia tộc lâu đời bên triền đá trắng; từ đường nhìn ra đường đèo Vạn Kiếm.');
  organization(2, 'city-kiem-phong', 'Kiếm Phong Thành', 'city', 180, 245,
    'Thành đá ở ngã ba đường núi và sa mạc, với nhiều xưởng mái thấp chạy dọc tường ngoài.');
  organization(2, 'market-bach-kiem', 'Bạch Kiếm Thương Hội', 'market', 355, 190,
    'Thương hội lớn ở cửa nam Kiếm Phong Thành; Tàng Bảo Các đặt quầy tại khu phố này.', { route: 'world:shop' });
  organization(2, 'dungeon-kim', 'Kim Phong Cốc', 'dungeon', 470, 170,
    'Gió sắc như đao, kiếm khí phủ kín thung lũng.', { dungeonId: 'kim', route: 'world:dungeons' });
  organization(2, 'dungeon-tho', 'Hậu Thổ Thiên Cung', 'dungeon', 50, 245,
    'Khôi lỗi đá canh giữ cung điện chôn sâu.', { dungeonId: 'tho', route: 'world:dungeons' });
  local(2, 'town-kiem-lu', 'Kiếm Lữ Trấn', 'town', 235, 255,
    'Trấn đường đèo với những sân nghỉ lọt giữa hai dãy tường đá.', { parent: 'city-kiem-phong' });
  local(2, 'hall-bach-thach', 'Bạch Thạch Từ Đường', 'hall', 300, 155,
    'Từ đường của Bạch Kiếm Thị, xây quanh một phiến đá trắng nứt tự nhiên.', { parent: 'clan-bach-kiem' });
  local(2, 'market-bach-khi', 'Bách Khí Phường', 'market', 360, 240,
    'Phố lò rèn ở Kiếm Phong Thành; lối tắt mở Luyện khí và Chế phù hiện có.',
    { parent: 'city-kiem-phong', route: 'craft:khi' });
  local(2, 'desert-bach-sa', 'Bạch Sa Mạc', 'desert', 95, 20,
    'Dải cát trắng dưới chân núi, nổi từng gợn dài quanh các trụ kiếm thạch.');
  local(2, 'peak-vong-kiem', 'Vọng Kiếm Nhai', 'peak', 145, 150,
    'Mỏm đá nhìn thẳng về Vạn Kiếm Phong; mây thường mắc ở khe núi phía dưới.');
  local(2, 'mine-kim-thiet', 'Kim Thiết Cổ Quặng', 'mine', 475, 250,
    'Cửa mỏ cũ lộ những vân khoáng sẫm trên sườn đá; đường ray gỗ đã mất dấu trong cát.');
  local(2, 'ruins-hau-tho', 'Hậu Thổ Thạch Môn', 'ruins', 155, 260,
    'Cổng đá nửa chìm trong đất ở rìa Hậu Thổ Thiên Cung.', { parent: 'dungeon-tho' });
  local(2, 'river-doan-kiem', 'Đoạn Kiếm Khê', 'river', 50, 161,
    'Dòng suối cắt qua những vách đá hình lưỡi kiếm rồi khuất dưới lớp sỏi trắng.');
  local(2, 'field-tuyet-tue', 'Tuyết Tuệ Linh Điền', 'field', 300, 220,
    'Các luống ruộng sáng màu nằm trên bậc đất kín gió phía nam Kiếm Phong.');

  // HẠ GIỚI · Huyền Nham Châu
  organization(3, 'sect-huyetsat', 'Huyết Sát Môn', 'sect', 540, 300,
    'Tông môn dựng trên vách đá đỏ; những hành lang mái sẫm nối các sân trong qua khe núi.',
    { sectId: 'huyetsat', route: 'sect:hub' });
  organization(3, 'clan-nham-thi', 'Nham Thị Sơn Trại', 'clan', 720, 350,
    'Cụm sơn trại của Nham Thị dọc bờ vực; những nhịp cầu gỗ nối từng tầng nhà đá.');
  organization(3, 'market-huyen-nham', 'Huyền Nham Vạn Bảo Phường', 'market', 625, 425,
    'Phường thị dựng trên nền đá đỏ gần Nguyên Anh Cốc; Tàng Bảo Các và các thương đội trao đổi pháp bảo tại đây.', { route: 'world:shop' });
  organization(3, 'dungeon-ma', 'Cửu U Ma Uyên', 'dungeon', 615, 325,
    'Vực sâu ma khí cuồn cuộn, không thuộc ngũ hành.', { dungeonId: 'ma', route: 'world:dungeons' });
  local(3, 'sect-huyetsat-gate', 'Huyết Nhai Sơn Môn', 'gate', 505, 330,
    'Sơn môn khắc vào vách đỏ, dẫn tới sân ngoài Huyết Sát Môn.',
    { parent: 'sect-huyetsat', sectId: 'huyetsat', route: 'sect:hub' });
  local(3, 'sect-huyetsat-hall', 'Chiến Huyết Đường', 'hall', 560, 280,
    'Đại sảnh của Huyết Sát, nơi đệ tử xem các ủy thác tông môn.',
    { parent: 'sect-huyetsat', sectId: 'huyetsat', route: 'sect:missions' });
  local(3, 'sect-huyetsat-library', 'Huyền Huyết Các', 'library', 575, 375,
    'Tàng Kinh Các của Huyết Sát Môn nằm sau dãy hành lang đá kín gió.',
    { parent: 'sect-huyetsat', sectId: 'huyetsat', route: 'sect:library' });
  local(3, 'sect-huyetsat-factions', 'Huyết Minh Đường', 'hall', 755, 325,
    'Sảnh nghị sự của Huyết Sát; lối tắt mở quan hệ thế lực tông môn hiện có.',
    { parent: 'sect-huyetsat', sectId: 'huyetsat', route: 'sect:factions' });
  local(3, 'sect-huyetsat-store', 'Huyết Sát Bảo Khố', 'market', 726, 405,
    'Kho tông môn sau lớp cổng sắt đen, dành cho đệ tử Huyết Sát.',
    { parent: 'sect-huyetsat', sectId: 'huyetsat', route: 'sect:shop' });
  local(3, 'town-tich-nham', 'Tịch Nham Trấn', 'town', 555, 445,
    'Trấn đá nhỏ bên đường xuống vực, thuộc quần cư Nham Thị.', { parent: 'clan-nham-thi' });
  local(3, 'river-u-anh', 'U Ảnh Hà', 'river', 666, 415,
    'Dòng sông hẹp luồn qua lòng khe, luôn nằm trong bóng các vách đá cao.');
  local(3, 'lake-xich-nguyet', 'Xích Nguyệt Hồ', 'lake', 905, 390,
    'Mặt hồ phản chiếu sắc đỏ của núi, lặng phía sau bãi lau xám.');
  local(3, 'ruins-doan-hon', 'Đoạn Hồn Thạch Kiều', 'ruins', 465, 415,
    'Nhịp cầu đá gãy ở đường ngoài Cửu U Ma Uyên; đầu cầu còn những trụ bia mòn.', { parent: 'dungeon-ma' });

  // HẠ GIỚI · Thiên Tân Châu
  organization(4, 'sect-dang-thien', 'Đăng Thiên Viện', 'sect', 1070, 195,
    'Đạo viện cổ trên cao nguyên, được ghi trên địa đồ như một quần thể kiến trúc bên biển mây.');
  organization(4, 'city-thien-tan', 'Thiên Tân Thành', 'city', 995, 305,
    'Thành cửa ngõ của cao nguyên phía đông; đường lớn chạy qua những mái lầu đón gió.');
  local(4, 'gate-van-thien', 'Vấn Thiên Quan', 'gate', 805, 175,
    'Cửa quan bằng đá sáng ở đầu bậc thang lên Đăng Thiên Viện.', { parent: 'sect-dang-thien' });
  local(4, 'hall-te-van', 'Tế Vân Điện', 'hall', 1030, 210,
    'Ngôi điện mái cao giữa sân cổ Đăng Thiên Viện, quanh năm phủ mây mỏng.', { parent: 'sect-dang-thien' });
  local(4, 'library-thien-van', 'Thiên Văn Lâu', 'library', 1115, 185,
    'Lầu sách cũ của đạo viện, nhận ra từ xa nhờ tháp đồng trên nóc.', { parent: 'sect-dang-thien' });
  local(4, 'town-binh-van', 'Bình Vân Trấn', 'town', 925, 305,
    'Trấn nghỉ trên đường cao nguyên, những hàng hiên hướng về biển mây.', { parent: 'city-thien-tan' });
  local(4, 'market-thien-tan', 'Thiên Tân Thương Phố', 'market', 1015, 295,
    'Phố mái dài giữa Thiên Tân Thành, nơi tổ chức các phiên đấu giá pháp bảo.', { parent: 'city-thien-tan', route: 'world:auction' });
  local(4, 'peak-te-thien', 'Tề Thiên Phong', 'peak', 975, 170,
    'Đỉnh núi trơ đá vượt lên trên đồng cỏ, nhìn xuống Hóa Thần Đài phía xa.');
  local(4, 'forest-lam-phong', 'Lâm Phong Tùng Lĩnh', 'forest', 815, 320,
    'Rừng tùng nghiêng theo gió trên sườn cao nguyên phía tây.');
  local(4, 'desert-kim-sa', 'Kim Sa Cương', 'desert', 910, 145,
    'Dải cồn cát vàng đọng giữa hai sống núi, đổi sắc dưới nắng chiều.');
  local(4, 'field-tinh-van', 'Tĩnh Vân Linh Điền', 'field', 850, 245,
    'Ruộng bậc thang trên nền đất mây, viền bờ bằng những hàng đá xanh.');

  // LINH GIỚI · Các tông và tộc dưới đây là địa lý, không phải bản sao tông môn có thể gia nhập.
  organization(5, 'sect-thai-hu', 'Thái Hư Đạo Viện', 'sect', 420, 550,
    'Quần thể đạo viện trên sườn núi nổi, với những hành lang khuất sau màn sương vực.');
  organization(5, 'city-hu-do', 'Hư Độ Thành', 'city', 355, 495,
    'Thành bắc qua hai mỏm đá lớn; cầu treo và bến mây nối các khu nhà.');
  organization(5, 'dungeon-loi', 'Lôi Đình Cổ Điện', 'dungeon', 555, 575,
    'Thiên lôi tôi luyện cổ điện qua ngàn năm.', { dungeonId: 'loi', route: 'world:dungeons' });
  local(5, 'gate-van-khuyet', 'Vân Khuyết Sơn Môn', 'gate', 330, 553,
    'Sơn môn dạng vòm của Thái Hư Đạo Viện, đứng trên mỏm đá ngập sương.', { parent: 'sect-thai-hu' });
  local(5, 'hall-thai-hu', 'Thái Hư Chính Điện', 'hall', 450, 590,
    'Chính điện của quần thể đạo viện, được những cầu đá nhỏ bao quanh.', { parent: 'sect-thai-hu' });
  local(5, 'library-tang-hu', 'Tàng Hư Thư Lâu', 'library', 430, 515,
    'Lầu sách mái kép của đạo viện, ẩn hiện sau vách nước trên cao.', { parent: 'sect-thai-hu' });
  local(5, 'town-phu-van', 'Phù Vân Trấn', 'town', 280, 670,
    'Trấn nhỏ cạnh đầu cầu vào Hư Độ Thành, có những mái nhà nhô khỏi tầng sương.', { parent: 'city-hu-do' });
  local(5, 'market-hu-do', 'Hư Độ Chợ Nổi', 'market', 315, 615,
    'Dãy sạp có mái bên cầu mây; Tàng Bảo Các mở quầy giao dịch tại chợ nổi.', { parent: 'city-hu-do', route: 'world:shop' });
  local(5, 'forest-luu-quang', 'Lưu Quang Lâm', 'forest', 500, 625,
    'Rừng cây thân nhạt phủ một sườn đảo nổi, tán lá hắt ánh xanh vào sương.');
  local(5, 'river-hu-uyen', 'Hư Uyên Giang', 'river', 390, 680,
    'Dòng nước men theo vực rồi đổ thành những dải thác mảnh giữa tầng không.');
  local(5, 'lake-kinh-khong', 'Kính Không Hồ', 'lake', 465, 433,
    'Hồ tròn trên đỉnh đá, phản chiếu cả khoảng trời lẫn bóng núi nổi.');
  local(5, 'field-ngung-suong', 'Ngưng Sương Linh Điền', 'field', 330, 470,
    'Những luống ruộng ôm sườn đá ẩm; lối tắt mở Linh điền đang quản lý.', { route: 'craft:dien' });

  // LINH GIỚI · Ngọc Hợp Châu
  organization(6, 'clan-van-uyen', 'Vân Uyên Tộc', 'clan', 410, 313,
    'Quần cư gia tộc nằm dọc bảy nhánh sông, có những từ đường xây trên nền ngọc xám.');
  organization(6, 'city-ngoc-hop', 'Ngọc Hợp Thành', 'city', 275, 215,
    'Thành nơi các dãy núi hội lại, nổi bật với tường trắng và những cầu qua hẻm sâu.');
  local(6, 'gate-ngoc-hop', 'Ngọc Hợp Bắc Quan', 'gate', 215, 120,
    'Cửa bắc Ngọc Hợp Thành mở ra con đường giữa hai triền núi.', { parent: 'city-ngoc-hop' });
  local(6, 'hall-van-uyen', 'Vân Uyên Tổ Đường', 'hall', 385, 335,
    'Từ đường bên dòng chính của Vân Uyên Tộc, có sân lát đá xanh nhiều vòng.', { parent: 'clan-van-uyen' });
  local(6, 'library-ngoc-gian', 'Ngọc Giản Lâu', 'library', 455, 295,
    'Lầu sách cổ ở góc thành, những cửa sổ dài hướng về hồ phía đông.', { parent: 'city-ngoc-hop' });
  local(6, 'town-lien-phong', 'Liên Phong Trấn', 'town', 185, 365,
    'Trấn chân núi trên đường vào Ngọc Hợp, nối với các làng dọc sông.', { parent: 'city-ngoc-hop' });
  local(6, 'market-hop-van', 'Hợp Vân Phường', 'market', 265, 320,
    'Khu phố giao nhau dưới chân cầu đá; Tàng Bảo Các đặt cửa hiệu trong phường.', { parent: 'city-ngoc-hop', route: 'world:shop' });
  local(6, 'desert-huyen-sa', 'Huyền Sa Hải', 'desert', 80, 270,
    'Biển cát đen nằm giữa những sống núi sáng màu, rải rác các cột đá mòn.');
  local(6, 'river-that-nhanh', 'Thất Nhánh Giang', 'river', 470, 222,
    'Sông chia thành bảy lạch nước trước khi hợp lại ở chân Hợp Thể Sơn.');
  local(6, 'lake-song-anh', 'Song Ảnh Hồ', 'lake', 560, 370,
    'Hai hồ liền nhau qua một eo nước hẹp, soi hai đỉnh núi đối diện.');
  local(6, 'field-ngoc-tuy', 'Ngọc Tủy Linh Điền', 'field', 535, 310,
    'Các dải ruộng trên nền đất sáng, chia bờ bằng những phiến ngọc thô.');

  // LINH GIỚI · Thiên Trụ Châu
  organization(7, 'sect-thien-tru', 'Thiên Trụ Tông', 'sect', 575, 158,
    'Quần thể tông viện cổ bao lấy một trụ đá trời, những mái ngói nằm giữa tầng mây cao.');
  organization(7, 'city-thien-kieu', 'Thiên Kiều Thành', 'city', 750, 205,
    'Thành nối các triền núi bằng cầu dài; đường phố men theo từng bậc đá lớn.');
  organization(7, 'dungeon-tien', 'Thái Cổ Tiên Phủ', 'dungeon', 753, 110,
    'Di tích tiên nhân thượng cổ, hung hiểm khôn lường.', { dungeonId: 'tien', route: 'world:dungeons' });
  local(7, 'gate-dang-van', 'Đăng Vân Sơn Môn', 'gate', 403, 190,
    'Cổng đầu bậc thang của Thiên Trụ Tông, phía trên là những hành lang xuyên mây.', { parent: 'sect-thien-tru' });
  local(7, 'hall-thien-tru', 'Thiên Trụ Chính Điện', 'hall', 600, 155,
    'Ngôi điện xây tựa trụ đá giữa tông viện, nhận ra từ xa nhờ mái ngói trắng.', { parent: 'sect-thien-tru' });
  local(7, 'library-van-tuong', 'Vạn Tượng Thư Các', 'library', 678, 170,
    'Lầu sách tám mặt của tông viện, nhìn xuống các sườn rừng phía nam.', { parent: 'sect-thien-tru' });
  local(7, 'town-thien-kieu', 'Thiên Kiều Trấn', 'town', 820, 210,
    'Trấn bên đầu cầu cổ trước cửa Thiên Kiều Thành.', { parent: 'city-thien-kieu' });
  local(7, 'market-van-thuong', 'Vân Thượng Phường', 'market', 612, 239,
    'Phố mái nối liền dọc cầu thành, nơi mở các phiên đấu giá của Thiên Kiều.', { parent: 'city-thien-kieu', route: 'world:auction' });
  local(7, 'forest-thanh-huy', 'Cổ Lâm Thanh Huy', 'forest', 690, 240,
    'Rừng cây cao phủ triền núi phía đông, ánh sáng lọt xuống thành những dải mảnh.');
  local(7, 'peak-kinh-thien', 'Kình Thiên Phong', 'peak', 580, 30,
    'Ngọn núi dựng đứng vượt tầng mây, kề đường đá lên Đại Thừa Thiên.');
  local(7, 'ruins-tien-phu', 'Tiên Phủ Tiền Đình', 'ruins', 820, 145,
    'Sân đá vỡ ở đường ngoài Thái Cổ Tiên Phủ, còn những bậc thang phủ rêu bạc.', { parent: 'dungeon-tien' });
  local(7, 'river-thien-kieu', 'Thiên Kiều Ngân Khê', 'river', 540, 210,
    'Dải suối sáng chảy dưới những nhịp cầu của miền Thiên Trụ.');

  // LINH GIỚI · Lôi Hải Châu
  organization(8, 'clan-loi-van', 'Lôi Văn Tộc', 'clan', 1055, 345,
    'Cụm gia trạch trên bờ đá khắc hoa văn sét; mái nhà thấp quay lưng với gió biển.');
  organization(8, 'city-kiep-van', 'Kiếp Vân Thành', 'city', 945, 325,
    'Thành bờ đông dưới tầng mây giông, có dải hải đăng bằng đá tím.');
  organization(8, 'dungeon-kiephai', 'Thiên Môn Kiếp Hải', 'dungeon', 1140, 370,
    'Vượt biển kiếp lôi để chạm tới cánh cửa tiên giới.', { dungeonId: 'kiephai', route: 'world:dungeons' });
  local(8, 'gate-kiep-van', 'Kiếp Vân Hải Quan', 'gate', 820, 335,
    'Cửa thành hướng biển, hai bên có những tháp đá dẫn đường qua sương.', { parent: 'city-kiep-van' });
  local(8, 'hall-loi-van', 'Lôi Văn Tổ Miếu', 'hall', 1050, 300,
    'Tổ miếu của Lôi Văn Tộc nằm giữa sân đá có những đường vân tựa sấm sét.', { parent: 'clan-loi-van' });
  local(8, 'library-quan-loi', 'Quan Lôi Lâu', 'library', 1160, 300,
    'Lầu cổ nhìn ra biển mây ở rìa quần cư Lôi Văn, mái gắn những thanh đồng dài.', { parent: 'clan-loi-van' });
  local(8, 'town-vong-loi', 'Vọng Lôi Trấn', 'town', 975, 315,
    'Trấn ven bờ trên con đường vào Kiếp Vân Thành, dựng quanh một bến đá cổ.', { parent: 'city-kiep-van' });
  local(8, 'market-van-hai', 'Vân Hải Thương Phường', 'market', 1000, 420,
    'Dãy phố kín gió ở chân tường thành; Tàng Bảo Các bày quầy trong thương phường.', { parent: 'city-kiep-van', route: 'world:shop' });
  local(8, 'desert-tu-dien', 'Tử Điện Sa Nguyên', 'desert', 930, 225,
    'Đồng cát tím trải giữa bờ biển và núi, lẫn những phiến đá đen bóng.');
  local(8, 'river-loi-mach', 'Lôi Mạch Hà', 'river', 890, 370,
    'Mạch sông nhiều nhánh uốn quanh các nền đá tím trước khi đổ ra biển.');
  local(8, 'lake-phan-chieu', 'Phản Chiếu Lôi Hồ', 'lake', 1030, 560,
    'Hồ nông ven bờ, nơi hình mây giông kéo dài trên mặt nước trong.');
  local(8, 'ruins-thien-mon', 'Thiên Môn Cổ Độ', 'ruins', 1140, 450,
    'Nền bến và hàng trụ đá xưa ở rìa Thiên Môn Kiếp Hải.', { parent: 'dungeon-kiephai' });

  // TIÊN GIỚI · Các tổ chức và cổ khư là địa danh; không sinh thêm sectId hoặc dungeonId.
  organization(9, 'sect-vo-tran', 'Vô Trần Tiên Tông', 'sect', 200, 435,
    'Quần thể tiên viện mái trắng trên nền rừng ngọc, có những hành lang mở về bình nguyên.');
  organization(9, 'city-bach-ngoc', 'Bạch Ngọc Thành', 'city', 340, 460,
    'Thành ngọc bên sông trời; các khu nhà thấp nằm giữa vườn cây và những cầu sáng màu.');
  local(9, 'gate-thanh-hu', 'Thanh Hư Nam Thiên Môn', 'gate', 55, 445,
    'Sơn môn trắng ở đầu đường vào quần thể Vô Trần, soi bóng trên một con kênh nhỏ.', { parent: 'sect-vo-tran' });
  local(9, 'hall-vo-tran', 'Vô Trần Đạo Điện', 'hall', 185, 485,
    'Đạo điện giữa các sân ngọc của tiên viện, mái hiên quay về phía Chân Tiên Điện xa.', { parent: 'sect-vo-tran' });
  local(9, 'library-vo-tu', 'Vô Tự Thư Các', 'library', 300, 405,
    'Lầu sách tên Vô Tự ở góc đông tiên viện, có những bức tường đá sáng trơn nhẵn.', { parent: 'sect-vo-tran' });
  local(9, 'town-bach-dai', 'Bạch Đài Trấn', 'town', 160, 615,
    'Trấn vườn trên bậc đất trắng trước Bạch Ngọc Thành, đường nhỏ men theo hàng liễu.', { parent: 'city-bach-ngoc' });
  local(9, 'market-bach-ngoc', 'Bạch Ngọc Tiên Phố', 'market', 330, 510,
    'Khu phố mái sáng bên sông, nơi Tàng Bảo Các giao dịch pháp bảo tiên gia.', { parent: 'city-bach-ngoc', route: 'world:shop' });
  local(9, 'forest-ngoc-chi', 'Ngọc Chi Lâm', 'forest', 220, 590,
    'Rừng cành trắng như ngọc, tán cây rải bóng mảnh trên nền cỏ xanh.');
  local(9, 'river-thanh-hu', 'Thanh Hư Ngân Hà', 'river', 116, 470,
    'Dòng sông sáng uốn qua bình nguyên Thanh Hư và những chiếc cầu ngọc thấp.');
  local(9, 'lake-luu-ly', 'Lưu Ly Hồ', 'lake', 255, 535,
    'Hồ trong màu lưu ly nằm giữa các doi rừng, bờ hồ rải đá trắng.');
  local(9, 'field-bach-lo', 'Bạch Lộ Linh Điền', 'field', 400, 445,
    'Những thửa ruộng sáng sương dọc triền sông; lối tắt mở Linh điền đang quản lý.', { route: 'craft:dien' });

  // TIÊN GIỚI · Dao Hải Châu
  organization(10, 'clan-long-uyen', 'Long Uyên Tộc', 'clan', 1085, 559,
    'Quần cư gia tộc ven đầm triều, những mái điện phủ vảy ngói hướng ra cửa biển.');
  organization(10, 'city-trieu-ca', 'Triều Ca Hải Thành', 'city', 925, 600,
    'Thành cảng trên thềm đá nhìn ra Kim Tiên Hải; đèn bến trải dài qua những cửa sông.');
  local(10, 'gate-trieu-ca', 'Triều Ca Hải Môn', 'gate', 815, 555,
    'Cửa thành quay về bến nước, hai bên là tháp đèn bằng đá vàng nhạt.', { parent: 'city-trieu-ca' });
  local(10, 'hall-long-uyen', 'Long Uyên Tổ Điện', 'hall', 1065, 580,
    'Điện tổ của quần cư Long Uyên, tọa trên nền cao giữa những lạch triều.', { parent: 'clan-long-uyen' });
  local(10, 'library-tang-trieu', 'Tàng Triều Các', 'library', 1123, 502,
    'Lầu sách mái vảy bên bờ đầm, nối với gia trạch Long Uyên bằng cầu gỗ.', { parent: 'clan-long-uyen' });
  local(10, 'town-ngu-dang', 'Ngư Đăng Trấn', 'town', 965, 625,
    'Trấn ven nước có những dãy nhà sàn và ngõ nhỏ nhìn về đèn cảng.', { parent: 'city-trieu-ca' });
  local(10, 'market-dao-hai', 'Dao Hải Thương Bến', 'market', 925, 560,
    'Khu phố bến cảng với những mái che dài; thương nhân hội tụ mở phiên đấu giá.', { parent: 'city-trieu-ca', route: 'world:auction' });
  local(10, 'desert-kim-hai', 'Kim Sa Hải Ngạn', 'desert', 1140, 700,
    'Dải cồn cát ven biển sáng màu, xen những hõm nước do triều để lại.');
  local(10, 'river-cuu-khuc', 'Cửu Khúc Triều Giang', 'river', 997, 457,
    'Sông chín khúc mở rộng dần thành đầm triều trước cửa Kim Tiên Hải.');
  local(10, 'lake-tinh-trieu', 'Tĩnh Triều Hồ', 'lake', 851, 497,
    'Hồ nước tĩnh sau dải cát ven biển, ngăn với sóng ngoài bằng hàng đá thấp.');
  local(10, 'field-hai-van', 'Hải Vân Linh Điền', 'field', 930, 460,
    'Những luống ruộng trên bậc đất ven đầm, bờ ruộng phủ cỏ mềm màu bạc.');

  // TIÊN GIỚI · Tinh La Châu
  organization(11, 'sect-thien-xu', 'Thiên Xu Đạo Cung', 'sect', 220, 145,
    'Quần thể đạo cung theo thế các vì sao, dựng trên cao nguyên đá và cát bạc.');
  organization(11, 'clan-bach-loc', 'Bạch Lộc Đạo Tộc', 'clan', 432, 151,
    'Quần cư dưới rừng bạch lộc, có đường đá nối các từ đường thành hình vòng cung.');
  organization(11, 'city-vong-tinh', 'Vọng Tinh Thành', 'city', 257, 258,
    'Thành trên nền cao bằng phẳng, nổi bật với những đài quan sát hướng lên tinh tú.');
  local(11, 'gate-thien-xu', 'Thiên Xu Quan', 'gate', 78, 142,
    'Cửa quan đầu đường vào Thiên Xu Đạo Cung, hai hàng trụ khắc vệt sao.', { parent: 'sect-thien-xu' });
  local(11, 'hall-thien-xu', 'Thiên Xu Tinh Điện', 'hall', 285, 195,
    'Tinh điện mái xanh giữa các sân tròn của đạo cung.', { parent: 'sect-thien-xu' });
  local(11, 'library-tinh-quy', 'Tinh Quỹ Thư Lâu', 'library', 365, 130,
    'Lầu sách hình bát giác thuộc đạo cung, có những dải mái trông như quỹ đạo sao.', { parent: 'sect-thien-xu' });
  local(11, 'town-loc-minh', 'Lộc Minh Trấn', 'town', 220, 245,
    'Trấn rừng ở rìa quần cư Bạch Lộc, những cổng gỗ mở ra lối cây thưa.', { parent: 'clan-bach-loc' });
  local(11, 'market-vong-tinh', 'Vọng Tinh Tiên Phường', 'market', 285, 285,
    'Phố dưới chân đài sao của thành; Tàng Bảo Các trưng bày pháp bảo tinh vực.', { parent: 'city-vong-tinh', route: 'world:shop' });
  local(11, 'forest-bach-loc', 'Bạch Lộc Tinh Lâm', 'forest', 425, 170,
    'Rừng cây thân nhạt trải quanh các triền đá, từng lối mòn khuất dưới tán lá bạc.');
  local(11, 'desert-ngan-sa', 'Ngân Sa Mạc', 'desert', 295, 100,
    'Miền cát bạc giữa cao nguyên, những sống cồn chạy thành đường cong dài.');
  local(11, 'river-tinh-huy', 'Tinh Huy Giang', 'river', 355, 235,
    'Sông cạn trong veo vạch một đường sáng qua rìa sa mạc và rừng sao.');
  local(11, 'field-dan-tinh', 'Dẫn Tinh Linh Điền', 'field', 475, 103,
    'Ruộng bậc thấp nằm giữa những cột đá quan tinh, bờ đất sáng dưới màn đêm.');

  // TIÊN GIỚI · Tử Tiêu Châu
  organization(12, 'sect-tu-ha', 'Tử Hà Tiên Môn', 'sect', 535, 295,
    'Quần thể tiên viện trải dọc một sống núi tím; những sân mở nhìn ra hồ trên mây.');
  organization(12, 'city-van-dinh', 'Vân Đình Thành', 'city', 720, 395,
    'Thành núi với những mái lầu nhiều tầng, nằm bên con đường cổ qua Đại La Thiên.');
  local(12, 'gate-tu-ha', 'Tử Hà Sơn Môn', 'gate', 465, 315,
    'Cổng vào tiên viện Tử Hà, nền đá tím kéo dài thành đường bậc thang.', { parent: 'sect-tu-ha' });
  local(12, 'hall-tu-tieu', 'Tử Tiêu Chính Điện', 'hall', 566, 333,
    'Chính điện ở trung tâm quần thể Tử Hà, những mái cong ôm lấy khoảng trời rộng.', { parent: 'sect-tu-ha' });
  local(12, 'library-van-van', 'Vạn Vân Thư Các', 'library', 720, 245,
    'Thư các của tiên viện tựa vào vách đá, phía sau là lớp lớp mây chiều.', { parent: 'sect-tu-ha' });
  local(12, 'town-van-dinh', 'Vân Đình Cổ Trấn', 'town', 805, 390,
    'Trấn cũ ở đường nam vào thành, các sân gạch tím nối nhau dưới bóng cây.', { parent: 'city-van-dinh' });
  local(12, 'market-luu-ha', 'Lưu Hà Thương Phố', 'market', 645, 435,
    'Phố dài trên nền đá hồng trong thành; các phiên đấu giá diễn ra bên dòng Lưu Hà.', { parent: 'city-van-dinh', route: 'world:auction' });
  local(12, 'forest-rang-chieu', 'Ráng Chiều Tiên Lâm', 'forest', 531, 393,
    'Rừng cây lá tím trên sườn đông, đổi sắc theo bóng núi giữa các tầng mây.');
  local(12, 'peak-thien-dinh', 'Thiên Đỉnh Phong', 'peak', 585, 205,
    'Đỉnh núi cao nhất miền Tử Tiêu, chân núi chìm trong biển mây màu tía.');
  local(12, 'lake-tu-kinh', 'Tử Kính Thiên Hồ', 'lake', 767, 320,
    'Hồ trên đỉnh đá lớn, mặt nước như tấm gương tím soi những cụm núi nổi.');
  local(12, 'field-tu-ha', 'Tử Hà Linh Điền', 'field', 690, 365,
    'Những dải ruộng men theo bờ hồ trên mây, xen các phiến đá tím tự nhiên.');

  // TIÊN GIỚI · Thái Sơ Châu
  organization(13, 'clan-quy-nguyen', 'Quy Nguyên Đạo Tộc', 'clan', 1005, 155,
    'Quần cư cổ giữa sa hải, có những tổ điện bằng đá thô nhìn về dòng Vô Thủy.');
  organization(13, 'city-hoai-nguyen', 'Hoài Nguyên Thành', 'city', 880, 230,
    'Thành xưa dựa lưng vào triền đá, đường phố chạy theo dấu lòng sông cũ.');
  organization(13, 'ruins-thai-so', 'Thái Sơ Cổ Khư', 'dungeon', 1130, 115,
    'Quần thể vòng đá và nền điện hoang trên địa đồ Hồng Mông; chỉ còn tên gọi cùng dấu tích địa lý.');
  local(13, 'gate-hoai-nguyen', 'Hoài Nguyên Cổ Quan', 'gate', 800, 230,
    'Cửa thành bằng đá nguyên khối ở đầu con lộ xuyên sa hải.', { parent: 'city-hoai-nguyen' });
  local(13, 'hall-quy-nguyen', 'Quy Nguyên Tổ Điện', 'hall', 960, 135,
    'Tổ điện mái thấp của quần cư Quy Nguyên, tường đá còn những vệt nước xưa.', { parent: 'clan-quy-nguyen' });
  local(13, 'library-so-van', 'Sơ Văn Thư Lâu', 'library', 1140, 245,
    'Lầu đá cổ bên tổ điện, các ô cửa nhỏ quay về phía dòng sông.', { parent: 'clan-quy-nguyen' });
  local(13, 'town-vo-danh', 'Vô Danh Cổ Trấn', 'town', 1035, 245,
    'Trấn cổ ngoài thành, những đường ngõ cát lấp nửa bậc thềm đá.', { parent: 'city-hoai-nguyen' });
  local(13, 'market-hoai-nguyen', 'Hoài Nguyên Cổ Phường', 'market', 905, 215,
    'Dãy phố dưới mái đá trong thành; Tàng Bảo Các lưu giữ và trao đổi cổ bảo.', { parent: 'city-hoai-nguyen', route: 'world:shop' });
  local(13, 'desert-hong-tran', 'Hồng Trần Sa Hải', 'desert', 850, 130,
    'Biển cát đỏ trải tới chân những cột đá cổ, đan xen các vệt sông khô.');
  local(13, 'river-vo-thuy', 'Vô Thủy Giang', 'river', 1083, 195,
    'Dòng nước chảy lặng giữa sa hải Thái Sơ, bờ đá nhẵn qua những nền thành cũ.');
  local(13, 'lake-thai-so', 'Thái Sơ Tịnh Hồ', 'lake', 965, 285,
    'Hồ nước tối màu ở đầu nguồn Vô Thủy, được một vành đá thấp bao quanh.');
  local(13, 'ruins-hong-mong', 'Hồng Mông Thạch Hoàn', 'ruins', 1115, 320,
    'Những vòng cự thạch nghiêng bên rìa Thái Sơ Cổ Khư, nối với các nền điện đã vỡ.', { parent: 'ruins-thai-so' });

  // SƠN PHONG · Đỉnh núi bám theo từng quần sơn nhìn thấy trên ảnh nền.
  local(0, 'peak-thanh-van', 'Thanh Vân Phong', 'peak', 330, 425,
    'Đỉnh đá cao của Thanh Vân Sơn, nhìn xuống sơn môn và dòng Vân Khê.');
  local(0, 'peak-van-tung', 'Vân Tùng Phong', 'peak', 145, 430,
    'Ngọn núi phủ tùng ở phía tây Vân Khê, đứng trên đường xuống Hà Âm Trấn.');
  local(1, 'peak-truc-anh', 'Trúc Ảnh Phong', 'peak', 740, 655,
    'Đỉnh núi ở dải bờ nam Trúc Hải, phía dưới những thung lũng dược thảo.');
  local(1, 'peak-duoc-van', 'Dược Vân Phong', 'peak', 1085, 460,
    'Đỉnh đá cao bên sườn đông Trúc Hải, che chở khu rừng Thanh Diệp.');
  local(2, 'peak-van-kiem', 'Vạn Kiếm Phong', 'peak', 245, 65,
    'Đỉnh tuyết cao nhất dãy Vạn Kiếm, nhô lên trên những thung đá trắng phương bắc.');
  local(2, 'peak-bach-tuyet', 'Bạch Tuyết Phong', 'peak', 405, 145,
    'Ngọn núi tuyết phía đông Bạch Kiếm, nhìn về các đường đèo và mạch quặng.');
  local(3, 'peak-nguyen-anh', 'Nguyên Anh Phong', 'peak', 605, 235,
    'Đỉnh cao ở quần phong trung tâm Nguyên Anh Cốc, bên trên những khe đá sâu.');
  local(3, 'peak-huyen-nham', 'Huyền Nham Phong', 'peak', 690, 305,
    'Mũi núi phía đông khối Huyền Nham, nhìn xuống nhánh sông U Ảnh.');
  local(4, 'peak-hoa-than', 'Hóa Thần Phong', 'peak', 1080, 125,
    'Đỉnh núi cao nhất miền sa nguyên Hóa Thần Đài, kề con đường lên Đăng Thiên Viện.');
  local(4, 'peak-vong-hai', 'Vọng Hải Phong', 'peak', 1155, 255,
    'Đỉnh đá nhô ra bờ đông Thiên Tân, nhìn qua những vịnh biển và cửa quan.');
  local(5, 'peak-hu-khong', 'Hư Không Phong', 'peak', 538, 480,
    'Ngọn núi cao trong dải quần sơn Hư Không Cảnh, nơi mây dừng trên vách đá.');
  local(5, 'peak-van-uyen', 'Vân Uyên Phong', 'peak', 210, 635,
    'Đỉnh tuyết trên đảo núi tây nam Hư Uyên, tách khỏi bờ bằng một nhánh giang.');
  local(6, 'peak-hop-the', 'Hợp Thể Phong', 'peak', 385, 270,
    'Đỉnh đá ở chỗ các dãy núi Hợp Thể Sơn giao nhau, giữa những dòng sông chia nhánh.');
  local(6, 'peak-ngoc-hop', 'Ngọc Hợp Phong', 'peak', 245, 175,
    'Ngọn núi cao ở rìa bắc Ngọc Hợp, ngăn sa nguyên với những thung lũng xanh.');
  local(7, 'peak-thien-tru', 'Thiên Trụ Phong', 'peak', 480, 65,
    'Đỉnh tuyết phía tây dãy Đại Thừa Thiên, bên trên những bậc núi xuyên mây.');
  local(7, 'peak-van-tuong', 'Vạn Tượng Tuyết Phong', 'peak', 700, 65,
    'Đỉnh băng ở sườn đông Thiên Trụ, nhìn xuống đường cổ tới Thái Cổ Tiên Phủ.');
  local(8, 'peak-loi-dinh', 'Lôi Đình Phong', 'peak', 1090, 235,
    'Đỉnh núi lửa giữa dải đá đen Cửu Cửu Kiếp Đài, phía trên các nhánh Lôi Mạch.');
  local(8, 'peak-kiep-van', 'Kiếp Vân Phong', 'peak', 1005, 145,
    'Mũi núi cao ở rìa bắc Lôi Hải, đứng giữa mây giông và những bờ đá dựng.');
  local(9, 'peak-chan-tien', 'Chân Tiên Phong', 'peak', 171, 382,
    'Đỉnh cao phía tây Chân Tiên Điện, bên trên rừng ngọc và các thung ruộng.');
  local(9, 'peak-thanh-hu', 'Thanh Hư Phong', 'peak', 245, 450,
    'Ngọn núi ở sườn đông quần phong Thanh Hư, nhìn xuống Vô Trần Tiên Tông.');
  local(10, 'peak-kim-hai', 'Kim Hải Phong', 'peak', 1115, 425,
    'Đỉnh núi ven bờ đông Kim Tiên Hải, phía trên những dòng triều và linh điền.');
  local(10, 'peak-trieu-van', 'Triều Vân Phong', 'peak', 1175, 650,
    'Ngọn núi trên dải đảo phía nam Dao Hải, mây thấp quấn quanh đường bờ.');
  local(11, 'peak-thai-at', 'Thái Ất Phong', 'peak', 128, 55,
    'Đỉnh tuyết cao ở miền bắc Thái Ất Cung, bên trên cao nguyên sao và rừng bạch lộc.');
  local(11, 'peak-tinh-la', 'Tinh La Tuyết Phong', 'peak', 224, 118,
    'Đỉnh băng ở giữa quần sơn Tinh La, nhìn xuống những bãi cát bạc lạnh.');
  local(12, 'peak-dai-la', 'Đại La Phong', 'peak', 515, 225,
    'Đỉnh phía tây khối núi Đại La Thiên, dựng trên đường mây vào Tử Hà Tiên Môn.');
  local(12, 'peak-tu-tieu', 'Tử Tiêu Phong', 'peak', 662, 268,
    'Ngọn núi phía đông quần phong Tử Tiêu, nhìn xuống thiên hồ và đồng linh điền.');
  local(13, 'peak-hong-mong', 'Hồng Mông Phong', 'peak', 995, 45,
    'Đỉnh núi cao giữa sa hải Hồng Mông Đạo Vực, phía trên những triền đá khô.');
  local(13, 'peak-thai-so', 'Thái Sơ Phong', 'peak', 1025, 155,
    'Ngọn núi ở rìa nam sa nguyên Thái Sơ, nơi đường đá hạ xuống lòng Vô Thủy.');

  /* NHIỆM VỤ · điểm nhiệm vụ cốt truyện/ẩn Hạ Giới: mở bảng việc của địa điểm (route quest:board), dữ liệu việc ở data/quest-chain.js. */
  organization(0, 'quest-bach-thao-linh', "Bách Thảo Lĩnh", 'field', 470, 440,
    "Dãy núi rậm rạp nơi tán tu và đệ tử ngoại môn thường vào hái thuốc, tranh chấp tài nguyên diễn ra hằng ngày.", { route: 'quest:board', questLoc: 'loc_bach_thao_linh' });
  organization(0, 'quest-thanh-van-son-mon', "Thanh Vân Sơn Môn", 'gate', 235, 395,
    "Chín ngọn núi kiếm sừng sững giữa biển mây, đại điện treo Hồn Đăng của toàn bộ nội môn và trưởng lão.", { route: 'quest:board', questLoc: 'loc_thanh_van_son_mon' });
  organization(0, 'quest-dan-dinh-thanh', "Đan Đỉnh Thành", 'city', 520, 660,
    "Thành thị sầm uất quanh địa hỏa mạch, khói lò đan quanh năm không dứt, quy tụ đan sư và thương nhân khắp Hạ Giới.", { route: 'quest:board', questLoc: 'loc_dan_dinh_thanh' });
  organization(1, 'quest-thanh-moc-coc', "Thanh Mộc Cốc", 'forest', 860, 420,
    "Thung lũng cổ thụ quanh năm sương xanh, linh khí hệ Mộc ôn hòa, có ẩn trận cũ che giấu động phủ của Mạc Trường Canh.", { route: 'quest:board', questLoc: 'loc_thanh_moc_coc' });
  organization(1, 'quest-van-bao-thanh', "Vạn Bảo Thành", 'city', 860, 650,
    "Trung tâm giao thương lớn nhất Hạ Giới, nơi mọi phe chính đạo, ma tộc và tán tu đều phải tuân thủ quy ước thương hội.", { route: 'quest:board', questLoc: 'loc_van_bao_thanh' });
  organization(1, 'quest-hac-thuy-dam', "Hắc Thủy Đầm", 'lake', 790, 500,
    "Đầm lầy nước đen đặc, hơi độc bốc lên thành màn sương xám, nơi các tu sĩ Ma đạo lẩn trốn và luyện hồn.", { route: 'quest:board', questLoc: 'loc_hac_thuy_dam' });
  organization(1, 'quest-lac-nhat-hoang-nguyen', "Lạc Nhật Hoang Nguyên", 'desert', 800, 400,
    "Vùng đất khô cằn mang vết tích đại chiến cổ, linh mạch đứt gãy từng đoạn, thích hợp cho Thể tu rèn thân dưới gió cát.", { route: 'quest:board', questLoc: 'loc_lac_nhat_hoang_nguyen' });
  organization(2, 'quest-huyet-cot-bao-gioi', "Huyết Cốt Bảo Giới", 'ruins', 110, 330,
    "Tiểu không gian khép kín do ma tộc Hạ Giới dựng từ xương cổ thú, bầu trời đỏ sẫm nhưng trật tự tộc quy nghiêm ngặt.", { route: 'quest:board', questLoc: 'loc_huyet_cot_bao_gioi' });
  organization(2, 'quest-huyen-bang-coc', "Huyền Băng Cốc", 'peak', 440, 60,
    "Hẻm núi băng giá vĩnh cửu, mạch hàn tuyền chảy ngầm nuôi dưỡng gia tộc Lam gia chuyên tu Băng linh căn.", { route: 'quest:board', questLoc: 'loc_huyen_bang_coc' });
  organization(4, 'quest-vong-hu-nhai', "Vong Hư Nhai", 'peak', 990, 90,
    "Vách đá lộng gió ngoài biên giới Thanh Vân Tông, linh khí loãng, sương lạnh bám áo, thường là nơi hẹn gặp bí mật.", { route: 'quest:board', questLoc: 'loc_vong_hu_nhai' });

  organization(1, 'quest-lac-ha-son-mon', 'Lạc Hà Sơn Môn', 'gate', 1130, 615,
    'Sơn môn thuở đầu học đạo; khách tu của ba tông đều được dự hội và đối chiếu sổ y vụ.',
    { route: 'quest:board', questLoc: 'loc_lac_ha_son_mon' });
  organization(3, 'quest-trung-chau-hoi', 'Trung Châu Hội Quán', 'city', 530, 375,
    'Nơi các đội nhận suất vào Thần Mộ, thống nhất đường đi và đường rút sau hội Vạn Tông.',
    { route: 'quest:board', questLoc: 'loc_trung_chau_hoi' });

  Object.freeze(places);
  const byId = new Map([...provinces, ...places].map(p => [p.id, p]));
  const get = id => typeof id === 'string' ? byId.get(id) || null : null;
  const provinceOf = id => {
    const p = get(id);
    return p ? provinceByZone.get(p.zone) || null : null;
  };
  const entries = (world, level) => Object.freeze(
    (level === 1 ? provinces : places).filter(p => p.world === world && p.level === level)
  );
  const API = Object.freeze({ width: 1200, height: 800, worlds, provinces, places, get, provinceOf, entries });
  root.HU_WORLD_ATLAS = API;
export default API;
export { API as 'module.exports' };
