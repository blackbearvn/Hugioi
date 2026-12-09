/* Hồ sơ PvE theo loài hiển thị. Chỉ số nền và chiến lợi phẩm giữ mã cũ. */
import C from './catalog.js';
import A from './adventures.js';
const MAX_MP = 100, REGEN = 12;
const effects = {
  bleed: { type: 'bleed', turns: 2, pct: .025 }, poison: { type: 'poison', turns: 2, power: .12 },
  drain: { type: 'drain', pct: .08 }, leech: { type: 'leech', pct: .25 }, heal: { type: 'heal', pct: .06 }
};
const counters = {
  bleed: 'Thủ thế chặn vết thương; dùng đan giải hiệu ứng nếu đã chảy máu.',
  poison: 'Thủ thế chặn độc; dùng đan giải độc để hóa giải độc đã trúng.',
  drain: 'Thủ thế giữ linh lực; dành tài nguyên cho đòn quyết định.',
  leech: 'Thủ thế chặn hút sinh lực hoặc khống chế trước lượt phản kích.',
  heal: 'Thủ thế ngăn hồi phục hoặc khống chế trước lượt phản kích.',
  strike: 'Thủ thế giảm sát thương hoặc khống chế trước lượt phản kích.'
};
// id, hệ, sinh cảnh, vai trò, tập tính, đòn thường, thần thông, dấu hiệu, hiệu ứng
/** @type {Array<[string, number, string, string, string, string, string, string, string]>} */
const species = [
  ['mon_001',-1,'Rừng tối Hạ Giới','Truy kích','Săn theo dấu máu, thường lao ra từ mép bóng cây.','Nanh Lang','U Nha Truy Mệnh','Hắc khí tụ quanh nanh, chân trước hạ thấp.','bleed'],
  ['mon_002',4,'Khe đá cổ mộc','Bền bỉ','Rễ cây bám trên mai đá, tích linh khí qua nhiều mùa mưa.','Thạch Trảo','Cổ Mộc Quy Tức','Rễ trên mai sáng lên, hơi thở chậm dần.','heal'],
  ['mon_003',-1,'Dược viên trong sương','Tiêu hao linh lực','Mượn sương che bóng, dẫn kẻ truy đuổi rời khỏi lối cũ.','Bạch Vĩ Quét','Hồ Ảnh Đoạt Khí','Đuôi trắng tỏa sương, bóng hồ ly tách đôi.','drain'],
  ['mon_004',2,'Linh tuyền ven biển','Hút sinh lực','Cuộn mình dưới dòng chảy, chờ con mồi bước qua mặt nước.','Long Xà Vĩ','Bích Hải Thôn Sinh','Vảy xanh dựng lên, nước xoáy quanh thân.','leech'],
  ['mon_005',-1,'Hang tinh thạch tím','Độc công','Giăng tơ giữa những mỏm tinh thạch, giữ độc trong túi dưới bụng.','Chu Túc','Tử Tinh Độc Ti','Túi độc phát sáng, tơ tím căng trước mặt.','poison'],
  ['mon_006',4,'Sa địa Linh Giới','Độc công','Giáp cứng phủ cát tím, nọc giữ trong chiếc đuôi cong.','Giáp Kiềm','Thiên Hạt Độc Châm','Đuôi cong dựng đứng, giọt độc tụ ở mũi châm.','poison'],
  ['mon_007',-1,'Đầm lân thạch','Hút sinh lực','Vảy tím hấp thu huyết khí từ những vết thương còn mới.','Lân Nha','Ma Xà Phệ Huyết','Hoa văn trên vảy chuyển đỏ.','leech'],
  ['mon_008',0,'Ao sen linh mạch','Tiêu hao linh lực','Nuốt linh khí dưới đài sen, tiếng kêu làm mặt nước rung nhẹ.','Kim Thiềm Chưởng','Liên Hoa Nhiếp Khí','Đài sen khép cánh, cổ thiềm phồng lên.','drain'],
  ['mon_009',-1,'Cổ chiến trường','Truy kích','Mảnh giáp cũ còn giữ sát khí của chiến trường chìm trong sương.','Quỷ Đao','U Minh Liệt Giáp','Lưỡi đao kéo thành vệt đỏ sát đất.','bleed'],
  ['mon_010',-1,'Tàn điện Linh Giới','Hồi phục','Tàn niệm giữ dáng tiên nhân, tuần tra quanh linh đăng.','Tiên Chỉ','Bạch Y Quy Nguyên','Linh đăng sáng lên sau vai áo trắng.','heal'],
  ['mon_011',4,'Nham sơn linh mạch','Trọng kích','Thân đá chuyển động theo địa mạch, mỗi bước làm cát vụn rơi xuống.','Nham Quyền','Liệt Sơn Chấn','Hai tay nâng cao, đá vụn rơi quanh vai.','strike'],
  ['mon_012',4,'Hoang nguyên Tiên Giới','Trọng kích','Lớp giáp đen giữ dấu va chạm từ những lần tranh linh tuyền.','Ma Tê Giác','Hắc Giáp Xung','Móng trước cào đất, sừng đen hướng thẳng.','strike'],
  ['mon_013',-1,'Vực sương tím','Độc công','Ẩn trong sương tụ từ âm mạch, chỉ hiện bóng khi săn mồi.','Vụ Trảo','Tử Vụ Thực Cốt','Sương tím co lại thành một dải quanh móng.','poison'],
  ['mon_014',-1,'Tiên lâm cổ thụ','Hồi phục','Sừng trắng dẫn linh khí cỏ cây, giữ rừng quanh tổ luôn xanh.','Giác Kích','Bạch Giác Sinh Tức','Đầu sừng sáng trắng, lá rừng nghiêng về phía thú.','heal'],
  ['mon_015',3,'Vách núi xích vũ','Truy kích','Lông cánh giữ hỏa khí, vết bỏng do móng để lại rất khó khép.','Vũ Trảo','Xích Vũ Liệt Thương','Lông cánh dựng thành hàng, móng đỏ rực.','bleed'],
  ['final_boss_01',-1,'Hồ cốc Hạ Giới','Huyễn thuật','Chín đuôi giữ chín luồng linh tức, đổi thế công khi yêu đan bị thương.','Hồ Trảo','Cửu Vĩ Nhiếp Hồn','Chín đuôi mở hình quạt, ánh mắt chuyển bạc.','drain'],
  ['boss_1',2,'Băng nguyên Linh Giới','Truy kích','Băng kết trên nanh từ những lần hấp thu hàn tuyền.','Băng Nha','Hàn Lang Liệt Thương','Hàn khí bám quanh nanh, tiếng gầm trầm xuống.','bleed'],
  ['boss_2',2,'Long cung băng hải','Hút sinh lực','Long châu giữ thủy triều, hút sinh khí từ dòng nước quanh cung điện.','Long Vĩ','Băng Hải Thôn Sinh','Long châu sáng xanh, nước biển xoáy ngược.','leech'],
  ['final_boss_2',2,'Huyền hải Linh Giới','Bền bỉ','Mai thần quy mang vết khắc hải mạch, chậm rãi tự liền sau mỗi đòn.','Huyền Trảo','Huyền Vũ Quy Nguyên','Phù văn trên mai nối thành vòng sáng.','heal'],
  ['boss_3',0,'Thiên khuyết cổ điện','Kiếm thuật','Kiếm ý còn trấn trên bậc đá, chém vào khe hở giữa hai lần vận khí.','Kiếm Chỉ','Thiên Khuyết Đoạn Mạch','Ba bóng kiếm xếp thẳng trước ngực.','bleed'],
  ['boss_4',3,'Cửu nhật thiên trì','Hồi phục','Hỏa vũ thu ánh sáng từ chín vầng nhật ảnh quanh tổ.','Nhật Vũ','Cửu Nhật Hồi Dương','Nhật ảnh khép vòng, lửa trên cánh đổi trắng.','heal'],
  ['final_boss_3',3,'Liệt diễm ma vực','Hút sinh lực','Ma hỏa cháy nhờ sinh khí, càng áp sát càng khó dập tắt.','Ma Quyền','Liệt Diễm Phệ Sinh','Ma hỏa cuộn vào lòng bàn tay.','leech'],
  ['final_boss_4',-1,'Tử vụ đế cung','Độc công','Âm vụ giữ quanh ngai đá, ăn mòn hộ thể của kẻ vượt cửa cung.','Đế Ấn','Tử Vụ Diệt Cốt','Ấn tím hiện trên nền điện, sương hạ thấp.','poison']
];
const dungeonMoves = {
  moc: ['Mộc Trảo','Cổ Mộc Hồi Sinh','Rễ cổ thụ hút linh khí dưới nền rừng.','heal'],
  thuy: ['Giao Vĩ','Huyền Thủy Thôn Sinh','Vảy giao sáng lên dưới xoáy nước.','leech'],
  hoa: ['Sư Trảo','Xích Viêm Liệt Nha','Bờm lửa khép lại quanh nanh sư tử.','bleed'],
  kim: ['Kiếm Kích','Kim Phong Đoạn Mạch','Kim quang dồn về mũi kiếm.','bleed'],
  tho: ['Thạch Chưởng','Hậu Thổ Chấn','Khôi vương nhấc hai tay, nền điện rung lên.','strike'],
  ma: ['Ma Trảo','Cửu U Đoạt Khí','Sương đen tụ thành vòng trước ngực.','drain'],
  loi: ['Lôi Trảo','Cổ Lôi Phá','Lôi quang nối liền hai sừng cổ thú.','strike'],
  tien: ['Linh Chỉ','Tiên Phủ Quy Nguyên','Linh phù trên cửa phủ đồng loạt sáng.','heal'],
  kiephai: ['Kiếp Chưởng','Thiên Môn Đoạt Khí','Sóng lôi khép thành vòng quanh cửa trời.','drain']
};
function profile(id, name, element, habitat, role, lore, basic, special, telegraph, effect, boss = false) {
  const skill = (suffix, title, multiplier, cost, cooldown, unlockPhase) => Object.freeze({
    id: id + '_' + suffix, name: title, multiplier, cost, cooldown, unlockPhase,
    telegraph: suffix === 'basic' ? 'Đối thủ giữ thế, chuẩn bị ' + title.toLocaleLowerCase('vi') + '.' : telegraph,
    counter: counters[suffix === 'basic' ? 'strike' : effect],
    ...(suffix !== 'basic' && effects[effect] ? { effect: Object.freeze({ ...effects[effect] }) } : {})
  });
  return Object.freeze({ id, name, element, habitat, role, lore, boss,
    skills: Object.freeze([
      skill('basic', basic, 1, 0, 0, 0), skill('special', special, effect === 'strike' ? 1.65 : 1.35, 32, 2, 0),
      ...(boss ? [skill('awaken', special + ' · Thức tỉnh', 1.7, 46, 3, 1), skill('rage', special + ' · Cuồng nộ', 2.1, 60, 4, 2)] : [])
    ])
  });
}
const profiles = Object.fromEntries(species.map(([id, element, habitat, role, lore, basic, special, telegraph, effect]) =>
  [id, profile(id, C.ENEMY_ART_NAMES[id], element, habitat, role, lore, basic, special, telegraph, effect, !id.startsWith('mon_'))]));
for (const d of A.DUNGEONS) {
  const [basic, special, telegraph, effect] = dungeonMoves[d.id];
  profiles['dungeon_' + d.id] = profile('dungeon_' + d.id, d.boss, d.element, d.name, 'Thủ lĩnh bí cảnh', d.desc, basic, special, telegraph, effect, true);
  profiles['guard_' + d.id] = profile('guard_' + d.id, 'Hộ vệ ' + d.name, d.element, d.name, 'Canh giữ cửa ải', 'Linh khí bí cảnh kết thành hộ vệ, ngăn kẻ lạ tiến sâu vào tầng trong.', basic, special, telegraph, effect);
}
function normalizeState(raw) {
  const p = raw && Object.hasOwn(profiles, raw.profileId) ? profiles[raw.profileId] : null;
  if (!p) return null;
  const bounded = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0;
  const cooldowns = {};
  for (const k of p.skills) {
    const n = Math.floor(bounded(raw.cooldowns?.[k.id], k.cooldown));
    if (n) cooldowns[k.id] = n;
  }
  return { profileId: p.id, mp: bounded(raw.mp, MAX_MP), cooldowns,
    moveId: p.skills.some(k => k.id === raw.moveId) ? raw.moveId : p.skills[0].id,
    phase: p.boss ? Math.floor(bounded(raw.phase, 2)) : 0 };
}
const API = Object.freeze({ profiles: Object.freeze(profiles), MAX_MP, REGEN, normalizeState });
export default API;
export { API as 'module.exports' };
