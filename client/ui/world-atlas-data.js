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
  organization(0, 'market-truong-ha', 'Trường Hà Tiên Phường', 'market', 185, 620,
    'Khu thương phố bên bến Trường Hà; Tàng Bảo Các của châu đặt tại đây.', { route: 'world:shop' });

  // HẠ GIỚI · Trúc Hải Châu
  organization(1, 'market-duoc-lam', 'Dược Lâm Giao Thương Hội', 'market', 925, 480,
    'Trung tâm giao thương ở cửa thành Dược Lâm; Tàng Bảo Các bày bán dược liệu và pháp bảo.', { route: 'world:shop' });

  // HẠ GIỚI · Bạch Kiếm Châu
  organization(2, 'market-bach-kiem', 'Bạch Kiếm Thương Hội', 'market', 355, 190,
    'Thương hội lớn ở cửa nam Kiếm Phong Thành; Tàng Bảo Các đặt quầy tại khu phố này.', { route: 'world:shop' });

  // HẠ GIỚI · Huyền Nham Châu
  organization(3, 'market-huyen-nham', 'Huyền Nham Vạn Bảo Phường', 'market', 625, 425,
    'Phường thị dựng trên nền đá đỏ gần Nguyên Anh Cốc; Tàng Bảo Các và các thương đội trao đổi pháp bảo tại đây.', { route: 'world:shop' });

  // HẠ GIỚI · Thiên Tân Châu

  // LINH GIỚI · Các tông và tộc dưới đây là địa lý, không phải bản sao tông môn có thể gia nhập.
  local(5, 'market-hu-do', 'Hư Độ Chợ Nổi', 'market', 315, 615,
    'Dãy sạp có mái bên cầu mây; Tàng Bảo Các mở quầy giao dịch tại chợ nổi.', { route: 'world:shop' });

  // LINH GIỚI · Ngọc Hợp Châu
  local(6, 'market-hop-van', 'Hợp Vân Phường', 'market', 265, 320,
    'Khu phố giao nhau dưới chân cầu đá; Tàng Bảo Các đặt cửa hiệu trong phường.', { route: 'world:shop' });

  // LINH GIỚI · Thiên Trụ Châu

  // LINH GIỚI · Lôi Hải Châu
  local(8, 'market-van-hai', 'Vân Hải Thương Phường', 'market', 1000, 420,
    'Dãy phố kín gió ở chân tường thành; Tàng Bảo Các bày quầy trong thương phường.', { route: 'world:shop' });

  // TIÊN GIỚI · Các tổ chức và cổ khư là địa danh; không sinh thêm sectId hoặc dungeonId.
  local(9, 'market-bach-ngoc', 'Bạch Ngọc Tiên Phố', 'market', 330, 510,
    'Khu phố mái sáng bên sông, nơi Tàng Bảo Các giao dịch pháp bảo tiên gia.', { route: 'world:shop' });

  // TIÊN GIỚI · Dao Hải Châu

  // TIÊN GIỚI · Tinh La Châu
  local(11, 'market-vong-tinh', 'Vọng Tinh Tiên Phường', 'market', 285, 285,
    'Phố dưới chân đài sao của thành; Tàng Bảo Các trưng bày pháp bảo tinh vực.', { route: 'world:shop' });

  // TIÊN GIỚI · Tử Tiêu Châu

  // TIÊN GIỚI · Thái Sơ Châu
  local(13, 'market-hoai-nguyen', 'Hoài Nguyên Cổ Phường', 'market', 905, 215,
    'Dãy phố dưới mái đá trong thành; Tàng Bảo Các lưu giữ và trao đổi cổ bảo.', { route: 'world:shop' });

  // SƠN PHONG · Đỉnh núi bám theo từng quần sơn nhìn thấy trên ảnh nền.

  /* Thế lực Hạ Giới gắn với địa điểm quen thuộc trên bản đồ. */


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
