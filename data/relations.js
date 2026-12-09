/* Quan hệ với nhân vật: hồ sơ, ký ức và lời gặp gỡ. Không lưu bản sao tiến trình truyện. */
import DESIGN from './design.js';
import STORY from './story.js';

const DAY = 86400000, OFFSET = 7 * 3600000;
const dayOf = now => Math.floor((now + OFFSET) / DAY);
const RULES = Object.freeze({ visitsPerDay: 1, giftsPerDay: 3, discussionsPerDay: 1, visitGain: 3, giftGain: 5, discussAt: 55, historyLimit: 24 });
const LEVELS = Object.freeze([
  { at: -100, name: 'Đối địch', tone: 'hostile' }, { at: -39, name: 'Bất hòa', tone: 'hostile' },
  { at: 0, name: 'Xa lạ', tone: 'neutral' }, { at: 1, name: 'Sơ giao', tone: 'neutral' },
  { at: 20, name: 'Quen biết', tone: 'warm' }, { at: 55, name: 'Tín nhiệm', tone: 'warm' },
  { at: 80, name: 'Tri kỷ', tone: 'close' }, { at: 100, name: 'Sinh tử chi giao', tone: 'close' }
]);
const pick = (stage, option) => ({ pick: stage, option });
const done = quest => ({ done: quest });
const memory = (id, when, text, delta = 0, cap = null) => ({ id, when, text, delta, cap });
const Q = ['mq_01_hon_dang_bach_thao', 'mq_02_lo_thuoc_nhiem_ta', 'mq_03_dau_gia_van_bao',
  'mq_04_thanh_moc_thanh_long', 'mq_05_huyet_cot_bach_ho', 'mq_06_chap_phap_thanh_van', 'mq_07_hoa_than_kiep'];
const locations = {
  NPC001: 'Trấn Lạc Phong', NPC002: 'Thanh Vân Sơn', NPC003: 'Huyết Sát Môn', NPC004: 'Đan Các', NPC005: 'Thiên Cơ Lầu',
  NPC010: 'Dược viên', NPC011: 'Lò rèn', NPC012: 'Phường thị', NPC013: 'Linh Tuyền', NPC014: 'Kiếm Cốt Lâm'
};
const biographies = {
  NPC001: 'Người coi đường và nhận chuyển thư ở Trấn Lạc Phong. Nhớ từng khúc cua, thường hỏi chỗ nhận thư kỹ hơn hỏi lai lịch người gửi.',
  NPC002: 'Kiếm tu Thanh Vân, quen trực hộ sơn trận. Nói ngắn, xem dấu chân và vết nứt trước khi bàn tới một trận thắng.',
  NPC003: 'Tu sĩ Huyết Sát Môn, thích tỉ thí và hay khích người đối diện. Nàng coi một tiếng nhận thua là lệnh dừng, không phải lời xin đánh tiếp.',
  NPC004: 'Dược sư Vạn Dược Cốc. Giữ sổ từng mẻ thuốc, hỏi giấc ngủ và bữa ăn trước khi kê đơn; không dùng chuyện riêng của khách làm chuyện trà dư.',
  NPC005: 'Người khảo cứu di tích Huyền Quy. Hay nói nhanh rồi tự sửa; bản dập có chỗ khuyết thì để khuyết, không điền cho đủ một truyền thuyết.',
  NPC010: 'Người dẫn đường quen Hắc Lâm. Gói lá ăn được và lá có độc bằng hai màu dây, luôn đếm người trước khi đếm phần dược liệu hái được.',
  NPC011: 'Thợ rèn ở Mỏ Linh Thiết. Bàn tay nhiều vết bỏng, lời nói ít vòng; chiếc búa cha truyền được cất riêng khỏi đồ nhận sửa.',
  NPC012: 'Thương nhân Lạc Phong Phường Thị. Mời trà rất nhanh, tính tiền cũng nhanh; mọi khoản nợ đều phải có số cân và người ký nhận.',
  NPC013: 'Tán tu khảo sát Suối Địa Mạch. Thích đo mực nước và nghe tiếng đá hơn dự tiệc; chưa tìm được nguồn thì không vội đặt tên cho dị tượng.',
  NPC014: 'Lão nhân ẩn cư tại Kiếm Cốt Lâm. Dạy cách đứng, thở và cầm chổi trước khi giảng chiêu thức; người theo đạo lộ nào cũng được hỏi.',
  to_van_han: 'Kiếm tu Thanh Vân, tìm sư đệ mất tích ở Bách Thảo Lĩnh. Giữ đồ người đã mất và lời khai của người còn sống; việc công không xóa được chuyện nàng chưa thuận lòng.',
  tran_mac_tieu: 'Tán tu hái thuốc, từng nhận dẫn đường để trả nợ. Dấu mực bạc ở cổ tay gắn với những chuyến hàng hắn còn phải tự giải trình.',
  hoang_phong_tu: 'Chấp pháp trưởng lão Thanh Vân, bị kẻ khác dùng làm mắt huyết cổ. Những trang sổ có chữ ký của ông vẫn cần đối chứng, dù tà ấn có được gỡ hay không.',
  luc_duoc_tran: 'Đan sư trông lò số ba tại Đan Đỉnh Thành. Cách ly mẫu nhiễm độc, ghi giờ thử và mức dừng; không lấy hiệu lực mạnh làm lý do bỏ qua người dùng thuốc.',
  bach_vo_thuong: 'Người trông kho dược ở Đan Đỉnh Thành. Nhận ra từng kiểu bọc sáp, nhưng phải có phiếu mới nhận hàng; sẵn sàng ghi rõ phần bản thân không biết.',
  ta_phu_sinh: 'Hội chủ Vạn Bảo, coi sổ hàng cũng là sổ trách nhiệm. Tin có chữ ký người trong hội vẫn phải kiểm, không được bỏ chỉ vì bất tiện cho việc buôn bán.',
  mac_truong_canh: 'Cư sĩ Thanh Mộc Cốc, chăm linh chi và sửa ẩn trận. Từng dự hội Lạc Hà với trận bàn hộ đài; những lần dừng trước cửa Hóa Thần đều được ông ghi lại.',
  hach_lien_nhu: 'Chiến vệ Huyết Cốt, hộ tống trẻ nhỏ qua biên giới. Giữ Cốt Ngọc mở cửa hộ trận, quen đi cuối đoàn để biết người nào còn ở phía sau.',
  hach_lien_cot: 'Lão tổ Huyết Cốt, giữ mạch Bạch Hổ và lệ trước tế đàn. Vật của cả trại phải được mượn công khai, không đổi quyền giữ trận lấy một lời hứa suông.',
  tham_thanh_xuyen: 'Tông chủ Thanh Vân. Giữ việc điều tra ngay trong tông, yêu cầu đối chiếu cả chữ ký của trưởng lão và những ngày hồ sơ còn để trống.',
  lam_nguyet_nhi: 'Truyền nhân Băng Tuyền, lần theo mảnh áo của huynh trưởng dưới Hàn Tuyền. Muốn giữ cả trang hồ sơ cũ để người sau biết điều gì đã bị che đi.',
  lam_trach_uyen: 'Gia chủ Lam gia, quản tộc lục và kho hàn ngọc. Việc bàn giao quyền giữ hồ sơ phải có bản cũ, bản mới và người nhận cùng ký.',
  trieu_thiet_son: 'Hộ vệ ở Lạc Nhật Hoang Nguyên. Sửa ván bến, giữ đèn biên giới và đọc lại tên trên bia; đường thông chỉ có nghĩa khi dân hai bờ cùng đi được.',
  diep_thanh_linh: 'Thể tu tán tu ở Lạc Nhật Hoang Nguyên. Theo dõi từng lần khai khiếu, chịu khó sửa thế đứng; ghét người đứng chờ kẻ khác thất bại để nhặt đồ.',
  tan_phong: 'Người bỏ Huyết Đàn, mang vết huyết trùng trên vai và biết đường xe tù. Lời khai về đường đi phải tách khỏi phần công pháp hắn chưa hiểu.',
  tham_mac: 'Khách áo xám xuất hiện quanh Vong Hư Nhai, giấu ngọc đen cùng dấu dẫn vào Hư Không. Lai lịch, đường thoát và mục đích của hắn chưa được xác nhận.'
};
const greetings = {
  NPC001: ['Gửi thư hay hỏi đường? Nếu đi phía tây thì khoan, cầu đang dỡ. Ta không chỉ ngươi xuống sông đâu.', 'Lại chỉ ghi mỗi tên núi! Trên ấy mấy trăm người, chẳng lẽ người đưa thư đứng dưới chân gọi từng tên?'],
  NPC002: ['Đứng ngoài vạch đã. Ta vừa đổi phiên, trận chưa nhận hơi người mới. Có chuyện gì thế?', 'Ngồi đi. Bản đồ không chạy mất được. Còn ngươi, lần trước nói được nửa câu đã vội đi đâu?'],
  NPC003: ['Cúi xuống! ...Kiếm gỗ đấy. Đám kia luyện kiếm hay luyện ném, chính ta cũng sắp không phân nổi.', 'Hôm nay chọn trà hay chọn kiếm? Đừng nhìn ta thế, ngươi chọn trà thì ta cũng biết ngồi uống.'],
  NPC004: ['Ghế bên cửa ấy. Khoan tới gần lò... Nghe nắp rung chưa? Nó còn nóng tính hơn người tới xin thuốc.', 'Ta cất sổ thuốc rồi. Chuyện hôm nay chỉ nghe thôi, ngươi cứ nói từ chỗ muốn kể.'],
  NPC005: ['Bản dập ở đây. Tin thì phải hỏi rõ muốn loại nào: đã kiểm hay mới nghe? Đừng trả cùng một giá.', 'Ta tìm thấy chữ mới! À... nửa chữ. Ngươi ngồi xuống xem cùng đi, kẻo ta mừng sớm rồi lại phải xóa.'],
  NPC010: ['Đi trên gạch! Luống ấy vừa gieo sáng nay. Dấu giày ngươi còn dễ nhận hơn tên ghi trên bảng đấy.', 'Dây xanh ăn được. Dây đỏ... thôi, bỏ tay xuống là phải. Ta rửa tay pha trà, lần này không đố nữa.'],
  NPC011: ['Đặt lên vải khô. Nóng không? Biết nóng thì đừng thử lại bằng ngón kia!', 'Ngồi cạnh cửa đi. Cái búa ấy đừng gõ, của cha ta đấy. Búa làm việc ở bên này, cứ gọi ta xem cho.'],
  NPC012: ['Xem cân đã, giá để sau. Ta chờ được. Đạo hữu gật đầu nhanh quá, ta lại ngờ đã tính thiếu tiền.', 'Hôm nay uống trà hay tính nợ? Uống trà à? Để ta đậy nghiên mực, kẻo nghe tới linh thạch lại quen tay.'],
  NPC013: ['Thấy hòn đá sáng không? Đặt chân ở đó. Hòn bên cạnh trông khô, dưới rỗng đấy.', 'Cứ ngồi. Ta đợi nước đổi dòng thôi. Chuyện lần trước ngươi kể tới đâu rồi?'],
  NPC014: ['Tìm lão phu thì cầm hộ cái chổi. Hỏi xong mà sân cũng sạch, chẳng phải tiện cả hai sao?', 'Đặt tay nải xuống đã, tiểu hữu đứng thế định hỏi xong chạy ngay à? Trà còn ấm đây.']
};
const profiles = Object.fromEntries(Object.entries(DESIGN.npc).map(([id, n]) => [id, {
  id, kind: 'town', name: n['tên NPC'], title: n['vai trò'], place: locations[id] || n['địa điểm'],
  bio: biographies[id], face: n.ảnh, likes: n.likes, dislikes: n.dislikes,
  greeting: greetings[id][0], close: greetings[id][1], memories: [], firstQuest: null, loc: null, affinityKey: null, quests: [],
  absent: [], reserved: '', encounterRealm: undefined
}]));
function person(id, name, title, place, firstQuest, loc, likes, greeting, close, memories = [], quests = [], affinityKey = id) {
  profiles[id] = { id, kind: 'story', name, title, place, firstQuest, loc, likes, dislikes: null, greeting, close,
    bio: biographies[id], face: 'media/assets/characters/npcs/ha_gioi/' + STORY.PORTRAITS[name] + '.webp', memories, quests,
    affinityKey: affinityKey ? 'hao_cam_' + affinityKey : null, absent: [], reserved: '', encounterRealm: undefined };
}
person('to_van_han', 'Tô Vân Hân', 'Kiếm tu Thanh Vân', 'Thanh Vân Sơn Môn', Q[0], 'loc_thanh_van_son_mon', 'HERB-002',
  'Tin ở đâu? Ai thấy? Ta hỏi kỹ để ghi, đạo hữu nói chậm cũng được. Đừng để sót tên người mang tin.', 'Chén ấy để cho đạo hữu. Hôm nay không có tin mới cũng ngồi được mà.', [
    memory('khe-da', pick('mq_01_s1', 'A'), 'Ngươi nhận giữ dây, cùng Tô Vân Hân xuống khe tìm sư đệ.', 10),
    memory('bo-chay', pick('mq_01_s1', 'B'), 'Ngươi chọn tìm đường vòng an toàn, để nàng tiếp tục tìm người dưới khe.', -8),
    memory('la-thu', done('hq_38_la_thu_khong_gui'), 'Ngươi đã ở lại cùng nàng thu xếp lá thư và túi áo của sư đệ.', 8),
    memory('giu-truong-lao', pick('mq_06_s1', 'A'), 'Ngươi chọn cùng nàng giữ Hoàng Phong Tử sống và cắt đường huyết cổ.', 10),
    memory('ha-sat', pick('mq_06_s1', 'B'), 'Ngươi hạ sát Hoàng Phong Tử dù Tô Vân Hân chưa thuận ý. Nàng chỉ nhận trao đổi công vụ, không nhận lời hẹn riêng.', -60, 19),
    memory('rut-tran', pick('mq_07_s1', 'B'), 'Ngươi rút linh lực ngoại trận để khóa Thẩm Mặc, khiến Tô Vân Hân bị thương. Nàng chưa thể tin ngươi giữ phía sau.', -55, 19)
  ], ['hq_38_la_thu_khong_gui', 'hq_14_hon_dang_khong_tat', 'hq_33_thanh_van_tay_kiem']);
person('tran_mac_tieu', 'Trần Mặc Tiêu', 'Tán tu hái thuốc', 'Vạn Bảo Thành', Q[0], 'loc_van_bao_thanh', 'HERB-001',
  'Né cái giỏ ra! Thuốc rơi vào tóc thì ngươi gỡ, ta không bồi đâu. Ngồi đây, trà chưa tính tiền.', 'Sạp đóng rồi. Muốn hỏi gì cứ hỏi. Ta không biết sẽ nói không biết, ngươi khỏi mất công đoán mặt ta.', [
    memory('chia-sam', pick('sq_hg_bach_thao_linh_s1', 'A'), 'Ngươi chia phần sâm theo công giữ rắn, nâng đất và nhấc rễ của cả ba người.', 10),
    memory('cuop-sam', pick('sq_hg_bach_thao_linh_s1', 'B'), 'Ngươi ép hắn bỏ que nâng rễ để chiếm phần sâm lớn nhất.', -25),
    memory('dau-muc', done('hq_39_so_no_mac_tieu'), 'Ngươi đã kiểm một phần việc hắn dẫn đường trả nợ và dấu nhận hàng ở cổ tay.', 12),
    memory('nhan-chuyen', { flag: 'mac_tieu_da_nhan_chuyen_cu' }, 'Hắn đã tự mang bản khai tới Tô Vân Hân, nói rõ câu đã giấu về đường Bách Thảo.', 8)
  ], ['hq_39_so_no_mac_tieu', 'hq_04_so_sach_lau_am']);
person('hoang_phong_tu', 'Hoàng Phong Tử', 'Chấp pháp trưởng lão', 'Chấp Pháp Đường', Q[0], 'loc_thanh_van_son_mon', 'PILL-001',
  'Tiểu hữu tìm ai ở Chấp Pháp Đường? Tìm lão phu thì nói từng việc. Lời nghe lại, nhớ nói là nghe lại.', 'Chữ ký của lão phu ở cuối. Chỗ nào không khớp cứ chỉ ra. Ký rồi mà còn không dám đọc lại sao?', [
    memory('giu-mang', pick('mq_06_s1', 'A'), 'Ngươi cùng Tô Vân Hân giữ trưởng lão sống, cắt đường huyết cổ nhập vào ông.', 15),
    memory('go-an', done('hq_03_thanh_tay_hoang_phong'), 'Móc tà ấn đã được tách khỏi thức hải. Trưởng lão còn nhớ người có mặt tại pháp đàn.', 20),
    memory('xin-loi', done('hq_36_hoang_phong_tu_phuc_hoi'), 'Ngươi đã chứng kiến ông đối diện những trang sổ có chữ ký của chính ông trước bia tổ sư.', 10)
  ], ['hq_03_thanh_tay_hoang_phong', 'hq_36_hoang_phong_tu_phuc_hoi']);
profiles.hoang_phong_tu.absent = [{ when: pick('mq_06_s1', 'B'), label: 'Đã mất', text: 'Ngươi đã hạ sát Hoàng Phong Tử để ngắt mắt huyết cổ tại Chấp Pháp Đường. Không thể gặp lại.' }];
person('luc_duoc_tran', 'Lục Dược Trần', 'Đan sư lò số ba', 'Đan Đỉnh Thành', Q[1], 'loc_dan_dinh_thanh', 'HERB-004',
  'Đừng mở! Mẫu để khay ngoài đã. Niêm này ai dán? Ta xem xong mới biết có thể chạm vào không.', 'Đọc hộ ta giờ này. Ta nhìn cả buổi, chữ nào cũng sắp thành chữ nào. Sai một khắc là hỏng mẻ thuốc.', [
    memory('kiem-thuoc', pick('mq_02_s1', 'C'), 'Ngươi nhờ ông dạy phép thử độc trên mẫu dược liệu đã cách ly.', 8),
    memory('thanh-tam', done('hq_22_dan_phuong_thanh_tam'), 'Ngươi có mặt khi khép ghi chép liều dùng và hỏa hầu của mẻ Thanh Tâm.', 15),
    memory('tron-thuoc', pick('hq_22_dan_phuong_thanh_tam_s1', 'C'), 'Ông đã gạt bỏ chất kích thần ngươi định thêm để nâng giá đan, rồi ghi việc ấy vào biên bản.', -40, 19)
  ], ['hq_22_dan_phuong_thanh_tam', 'hq_31_cho_den_duoc_lieu']);
person('bach_vo_thuong', 'Bạch Vô Thường', 'Người trông kho dược', 'Đan Đỉnh Thành', Q[1], 'loc_dan_dinh_thanh', 'HERB-001',
  'Lô nào vậy, đạo hữu? Đưa dấu niêm tiểu nhân xem. Hộp trả để bên kia... vâng, chính cái hộp đạo hữu sắp đặt xuống ấy.', 'Phiếu đây. Ô trống tiểu nhân để thật, không phải quên ghi. Chưa biết người nhận, tiểu nhân đâu dám bịa tên.', [
    memory('cho-dem', done('hq_31_cho_den_duoc_lieu'), 'Ngươi cùng ông kiểm đầu mối sâm bọc sáp đen và việc giao nhận ở khu lò phế.', 15)
  ], ['hq_31_cho_den_duoc_lieu']);
person('ta_phu_sinh', 'Tạ Phù Sinh', 'Hội chủ Vạn Bảo', 'Vạn Bảo Thành', Q[2], 'loc_van_bao_thanh', 'MAT-002',
  'Mua hàng hay mua tin? Ta mở nhầm sổ thì đạo hữu lại bảo một cân thuốc sao tính tới ba người làm chứng.', 'Ngồi uống với ta chén này. Không, không có khế ước dưới đáy chén đâu. Hôm nay ta cũng muốn nghỉ một lát.', [
    memory('giao-so', pick('hq_04_s1', 'A'), 'Ngươi giao sổ cho hội chủ niêm kho trước nhân chứng, gọi người có chữ ký tới đối chứng.', 20),
    memory('giu-gia', pick('hq_04_s1', 'B'), 'Ngươi rút sổ khỏi cuộc niêm kho, bán cho môi giới lấy linh thạch.', -20)
  ], ['hq_04_so_sach_lau_am']);
person('mac_truong_canh', 'Mạc Trường Canh', 'Cư sĩ Thanh Mộc Cốc', 'Thanh Mộc Cốc', Q[3], 'loc_thanh_moc_coc', 'HERB-002',
  'Theo mốc tre nhé, tiểu hữu. Lão phu cắt nốt cành này... đừng đi tắt, rễ nổi ấy từng giữ lại mấy đôi giày rồi.', 'Hôm nay nghỉ dẫn khí. Tiểu hữu có chuyện gì ngoài núi không? Lão phu nghe mãi tiếng lá, cũng muốn đổi một bữa.', [
    memory('giu-re', { flag: 'giu_duoc_tran_thu' }, 'Ngươi giữ trận bàn hộ đài qua trận đấu ở Lạc Hà; ông còn lưu kết quả cùng sổ y vụ.', 12),
    memory('ep-bao', pick('mq_04_s1', 'C'), 'Ông nhớ ngươi đã ép mượn trận bàn để chiếm thế trên lôi đài, làm vỡ một góc hộ đài.', -18),
    memory('thay-kinh', done('hq_27_loi_day_thanh_moc'), 'Ngươi đã xem ghi chép điều tức và những lần ông dừng trước cửa Hóa Thần.', 22)
  ], ['hq_27_loi_day_thanh_moc']);
person('hach_lien_nhu', 'Hách Liên Như', 'Chiến vệ Huyết Cốt', 'Huyết Cốt Bảo Giới', Q[4], 'loc_huyet_cot_bao_gioi', 'PILL-001',
  'Qua cổng có đèn! Đoàn còn điểm người, đừng chui qua dây chốt rồi bắt ta đếm lại từ đầu.', 'Hết phiên rồi. Đi cùng ta một đoạn nhé? Kể chuyện gì cũng được, miễn hôm nay đừng mở đầu bằng số người bị thương.', [
    memory('cuu-tre', pick('mq_05_s1', 'A'), 'Ngươi cùng nàng hộ tống đoàn trẻ và người bị thương ra khỏi hẻm núi Cổ Độc Phong.', 18),
    memory('hoa-mu', pick('mq_05_s1', 'B'), 'Ngươi dùng khói che lối để nàng kéo cả nhóm qua suối bằng dây dẫn.', 15),
    memory('cuop-ngoc', pick('mq_05_s1', 'C'), 'Ngươi giật Cốt Ngọc của nàng để mở đường riêng, khiến đoàn sau mắc ngoài hộ trận.', -60, 19),
    memory('cuop-bach-ho', pick('mq_05_s2', 'C'), 'Ngươi cưỡng đoạt mạch Bạch Hổ để giữ hồn Tiêu Ngọc, làm rạn hộ trận mà nàng phải ở lại vá.', -35, 19),
    memory('ben-do', done('hq_40_den_ben_doi'), 'Ngươi cùng nàng và Triệu Thiết Sơn tìm trẻ lạc, đưa đứa trẻ về nơi có người thân chờ.', 12)
  ], ['hq_40_den_ben_doi', 'hq_32_ruou_xuong_huyet_cot']);
person('hach_lien_cot', 'Hách Liên Cốt', 'Lão tổ Huyết Cốt', 'Tế đàn Cổ Cốt', Q[4], 'loc_huyet_cot_bao_gioi', 'MAT-002',
  'Dừng ngoài vạch đã. Tiểu hữu hỏi mạch Bạch Hổ hay phép giữ hồn? Lão phu lấy đúng quyển, khỏi để ngươi đứng chờ.', 'Ngồi xuống nói. Chưa tìm ra thì bảo chưa tìm ra, lão phu còn sửa đường tìm. Hẹn một ngày đẹp để làm gì?', [
    memory('ba-quyen', pick('mq_05_s2', 'A'), 'Ngươi đứng đủ ba thế quyền, xin mượn ngọc giữ hồn Tiêu Ngọc trước người trong trại.', 20),
    memory('cuong-doat', pick('mq_05_s2', 'C'), 'Ngươi cưỡng đoạt mạch Bạch Hổ để ép ngọc giữ hồn, để lại vết rạn trong hộ trận của trại.', -45, 19)
  ], ['hq_32_ruou_xuong_huyet_cot']);
person('tham_thanh_xuyen', 'Thẩm Thanh Xuyên', 'Tông chủ Thanh Vân', 'Thanh Vân Sơn Môn', Q[5], 'loc_thanh_van_son_mon', 'HERB-002',
  'Hồ sơ đâu? Thiếu trang cũng đưa bổn tọa xem. Chép lại ngay ngắn rồi mất cả vết xé thì còn tra ai?', 'Hôm nay không bàn hồ sơ. Chấp sự giữ sổ rồi, ngươi ngồi uống cùng bổn tọa một chén. Hay vẫn có việc muốn báo?', [
    memory('giao-ban-ghi', pick('mq_06_s2', 'B'), 'Ngươi giao Thanh Vân điều tra trách nhiệm sau trận Cổ Hoàng, kể cả tên người trong tông.', 15),
    memory('cuu-tho', pick('hq_21_tranh_chap_tinh_thiet_s1', 'A'), 'Ngươi giữ lối hầm để đưa thợ mỏ ra ngoài trước khi truy người giữ huyết phiên.', 15)
  ], ['hq_21_tranh_chap_tinh_thiet', 'hq_14_hon_dang_khong_tat']);
person('lam_nguyet_nhi', 'Lam Nguyệt Nhi', 'Truyền nhân Băng Tuyền', 'Huyền Băng Cốc', null, 'loc_huyen_bang_coc', 'HERB-003',
  'Khép nhẹ cửa thôi, tuyết tạt ướt cả trang rồi! Ngồi cạnh lò than nhé, ta hong khô chỗ này đã.', 'Đọc cùng ta không? Chỗ chưa rõ vẫn để trống. Nếu mỏi mắt thì rót trà giúp ta, đừng lén điền hộ đấy.', [
    memory('giup-tim-nguoi', pick('hq_01_s1', 'A'), 'Ngươi cùng nàng xuống Hàn Tuyền, để nàng giữ chìa và nhận phần giữ đường lui.', 15),
    memory('pha-hang', pick('hq_01_s2', 'B'), 'Ngươi đoạt phù cổ rồi phá cột băng, vùi lối hang còn dấu vết huynh trưởng nàng.', -65, 19),
    memory('tra-phu', pick('hq_01_s2', 'A'), 'Ngươi đẩy lui người giữ động, giao phù cổ để nàng giữ cùng mảnh áo huynh trưởng.', 15)
  ], ['hq_01_day_han_tuyen', 'hq_37_lam_trach_uyen_giao_quyen']);
person('lam_trach_uyen', 'Lam Trạch Uyên', 'Gia chủ Lam gia', 'Huyền Băng Cốc', null, 'loc_huyen_bang_coc', 'MAT-002',
  'Kho hàn ngọc hay tộc lục? Hai người giữ hai chìa khóa. Đạo hữu nói rõ, ta gọi một lần cho đúng.', 'Hôm nay không có gia nghị. Chuyện trong nhà, đạo hữu cứ hỏi ta. Ta biết thì kể, khỏi sai người chạy hết các phòng.', [
    memory('giao-quyen', done('hq_37_lam_trach_uyen_giao_quyen'), 'Ngươi chứng kiến việc trao quyền giữ tộc lục và đối chiếu hồ sơ Hàn Tuyền trước Lam gia.', 25)
  ], ['hq_37_lam_trach_uyen_giao_quyen']);
person('trieu_thiet_son', 'Triệu Thiết Sơn', 'Hộ vệ biên cương', 'Lạc Nhật Hoang Nguyên', null, 'loc_lac_nhat_hoang_nguyen', 'MAT-002',
  'Tựa khiên vào cọc ấy. Ghế bên này mới sửa. Đạo hữu qua bến tới à? Nước hôm nay có lên không?', 'Cầm hộ đầu dây một lát. Đừng lo, nối xong ta rót nước, không tiện tay giao luôn phiên trực cho đạo hữu đâu.', [
    memory('van-bia', done('hq_05_bia_da_lac_nhat'), 'Ngươi cùng hắn đọc lại sáu danh hiệu và những vết đục trên bia cổ Lạc Nhật.', 15),
    memory('ben-do', done('hq_40_den_ben_doi'), 'Ngươi góp sức tìm trẻ lạc ở bến biên giới; hắn đã điểm đủ người trở về trạm.', 15)
  ], ['hq_05_bia_da_lac_nhat', 'hq_40_den_ben_doi']);
person('diep_thanh_linh', 'Diệp Thanh Linh', 'Thể tu tán tu', 'Lạc Nhật Hoang Nguyên', null, 'loc_lac_nhat_hoang_nguyen', 'PILL-001',
  'Đợi ta thu quyền đã. Muốn luyện cùng à? Chọn thế hợp đạo lộ của ngươi, ta không bắt ai cũng chống đất bằng một tay.', 'Vai nhẹ hơn rồi! Ta đổi chân trụ ở đây, ngươi nhìn giúp. Đừng chỉ khen, chỗ gượng còn đau thật đấy.', [
    memory('dan-sach', pick('hq_06_s1', 'A'), 'Ngươi đưa đan sạch và nhận hộ pháp để nàng thử khai khiếu.', 25),
    memory('nhat-do', pick('hq_06_s1', 'C'), 'Nàng thấy ngươi đứng chờ lần khai khiếu thất bại để nhặt pháp bảo của nàng.', -40, 19)
  ], ['hq_06_khieu_huyet_81']);
person('tan_phong', 'Tần Phong', 'Người trốn Huyết Đàn', 'Thanh Mộc Cốc', null, 'loc_thanh_moc_coc', 'PILL-001',
  'Đường xe tù thì ta nhớ. Truyền pháp à? Đoạn ấy ta không thấy. Đừng chép chung vào lời ta khai nhé.', 'Chỗ này ta chưa tới nên khoanh trống. Ngươi muốn hỏi lại đoạn nào? Cứ hỏi, ta nhớ tới đâu chỉ tới đó.', [
    memory('cuu-mang', pick('hq_02_s1', 'A'), 'Ngươi trị huyết trùng, viết rõ tình trạng gửi Mạc Trường Canh và cho hắn rời đầm theo người dẫn đường.', 30),
    memory('roi-di', pick('hq_02_s1', 'C'), 'Ngươi đổi linh thạch lấy lộ đồ rồi buộc hắn rời vùng; hắn bỏ áo hiệu U Minh trước khi xuống thuyền.')
  ], ['hq_02_ma_tu_hoan_luong']);
profiles.tan_phong.absent = [
  { when: pick('hq_02_s1', 'B'), label: 'Đã mất', text: 'Ngươi đã giết Tần Phong sau khi ép hắn vẽ lộ đồ cửa tây. Không thể gặp lại.' },
  { when: pick('hq_02_s1', 'C'), label: 'Đã rời đi', text: 'Tần Phong nhận linh thạch rồi rời khỏi vùng theo thỏa thuận đổi lộ đồ. Chưa có tin để tìm gặp lại.' }
];
person('tham_mac', 'Thẩm Mặc', 'Khách phương bắc', 'Vong Hư Nhai', Q[6], 'loc_vong_hu_nhai', null,
  'Đạo hữu tìm nhầm người rồi chăng? Ta mới ghé quán này, chưa kịp gọi trà đã phải khai lai lịch sao?', '', [
    memory('ngoc-den', done(Q[6]), 'Hư Không đã khép, dấu ngọc đen còn được giữ để đối chứng. Đường thoát và tung tích của Thẩm Mặc vẫn chưa rõ.')
  ], [], null);
profiles.tham_mac.reserved = 'Chưa rõ lập trường';
profiles.lam_nguyet_nhi.encounterRealm = 2;
profiles.lam_trach_uyen.encounterRealm = 2;
profiles.trieu_thiet_son.encounterRealm = 1;
profiles.diep_thanh_linh.encounterRealm = 3;
profiles.tan_phong.firstQuest = 'hq_02_ma_tu_hoan_luong';

const allowedActions = ['meet', 'visit', 'gift', 'discuss'];
const integer = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.trunc(v))) : 0;
function normalize(raw, now = 0) {
  const result = { contacts: {}, history: [] };
  if (!raw || typeof raw !== 'object') return result;
  for (const id of Object.keys(profiles)) {
    const c = Object.hasOwn(raw.contacts || {}, id) && raw.contacts[id];
    if (!c || typeof c !== 'object') continue;
    result.contacts[id] = { metAt: integer(c.metAt, now), favor: integer(c.favor, 100), pinned: c.pinned === true,
      day: integer(c.day, dayOf(now)), visits: integer(c.visits, 1), gifts: integer(c.gifts, 3), discussions: integer(c.discussions, 1) };
  }
  if (Array.isArray(raw.history)) result.history = raw.history.filter(x => x && Object.hasOwn(profiles, x.id) && allowedActions.includes(x.action) &&
    Number.isFinite(x.at) && x.at >= 0 && x.at <= now).slice(0, RULES.historyLimit).map(x => ({
      id: x.id, action: x.action, at: x.at, delta: Number.isFinite(x.delta) ? Math.max(-100, Math.min(100, Math.trunc(x.delta))) : 0,
      code: typeof x.code === 'string' && /^[A-Za-z0-9_-]{1,48}$/.test(x.code) ? x.code : ''
    }));
  return result;
}
const data = { profiles, RULES, LEVELS, DAY, OFFSET, dayOf, normalize };
export default data;
export { data as 'module.exports' };
