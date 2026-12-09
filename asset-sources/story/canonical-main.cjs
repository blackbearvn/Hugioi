/* Ngọc Giản Truyền Thừa · lớp canon áp cuối, giữ khóa quest/cảnh/lựa chọn đã lưu.
 * Không đổi đột phá, sát thương, linh căn hay vật phẩm. Đạo cụ truyện được ghi bằng cờ.
 */
'use strict';
const N = 'narrator', P = 'player';
const NGOC = 'Tiêu Ngọc', BINH = 'Trần Bình', DIEP = 'Diệp Lăng', CO = 'Cổ Hoàng';
const KIEM = 'Kiếm Vô Ngân', MOC = 'Tô Mộc Thanh';
const VAN = 'Tô Vân Hân', TRAN = 'Trần Mặc Tiêu', DUOC = 'Lục Dược Trần', BACH = 'Bạch Vô Thường';
const TA = 'Tạ Phù Sinh', MAC = 'Mạc Trường Canh', NHU = 'Hách Liên Như', COT = 'Hách Liên Cốt';
const HOANG = 'Hoàng Phong Tử', THAM = 'Thẩm Thanh Xuyên', KHACH = 'Thẩm Mặc';
const Q = [
  'mq_01_hon_dang_bach_thao', 'mq_02_lo_thuoc_nhiem_ta', 'mq_03_dau_gia_van_bao',
  'mq_04_thanh_moc_thanh_long', 'mq_05_huyet_cot_bach_ho', 'mq_06_chap_phap_thanh_van', 'mq_07_hoa_than_kiep'
];
const EXTRA = ['q_main_thuong_khung', 'q_main_tam_ma_so_tam', 'q_main_van_tong_than_mo', 'q_main_ngoc_tieu_tai_sinh'];
const CANON = ['q_main_tap_dich_lac_ha', 'q_main_duoc_lo_co_doc', 'q_main_quy_tuc_u_lam',
  'q_main_dai_hoi_lac_ha', 'q_main_ngoc_vo_hem_nui', 'q_main_pha_tran_co_hoang', 'q_main_hu_khong_sinh_tu'];
const lines = xs => xs.map(([who, text]) => ({ who, text }));
const f = (key, delta = 1, when) => ({ key, delta, ...(when ? { when } : {}) });
const pick = (stage, option) => ({ pick: stage, option });
const recall = (when, xs) => ({ when, lines: lines(xs) });
const done = id => ({ done: id });
const all = (...xs) => ({ all: xs });
const END = 'END_GAME';
const DEFAULTS = { ng_dao_tam: 50, ng_an_nhan: 0, ng_sat_phat: 0, ng_tinh_tham: 0, ng_than_an: 0 };

/* Mỗi mục: lời cảnh, các nhãn/phản ứng theo phím. Topology legacy được giữ nguyên. */
const copy = {
  mq_01_s1: [
    [[N, 'Bách Thảo Lĩnh, nơi Lạc Hà từng cho đệ tử nghèo làm công đổi chỗ học. Sổ tạp dịch vẫn có tên ngươi dù ba tông bảo trợ nay đã mở cửa đón khách tu.'],
      [DIEP, 'Đứng lại. Qua cầu năm linh thạch. Sổ mới cũng ghi thế.'],
      [NGOC, 'Sổ nào cho Diệp gia thu tiền cầu dược viện? Người giữ sổ đang tới. Ngươi xuống xem tiếng kêu đi.'],
      [VAN, 'Tô Vân Hân, Thanh Vân. Sư đệ ta xuống khe từ sáng... Đạo hữu giữ giúp đầu dây này được chứ?']],
    { A: ['Cùng Tô Vân Hân xuống khe tìm người.', [[VAN, 'Nắm nút này. Vách rạn thì kéo hai lần; ta sẽ cùng đạo hữu lùi.']]],
      B: ['Rời cầu, tìm đường vòng an toàn trước.', [[VAN, 'Ta chưa thể đi. Đạo hữu tìm thấy lối ra thì để dấu cho ta.']]],
      C: ['Kiểm tra mảnh vải đỏ mắc trên xe thuốc.', [[NGOC, 'Để Diệp Lăng cho ta. Ngươi xem dấu xe thôi, thuốc thì chớ đụng.']]] }],
  mq_01_duoc_dong: [
    [[N, 'Một đứa trẻ nấp dưới giỏ thuốc. Nó chỉ vào dây buộc tóc dính bùn đen cạnh vách.'], [VAN, 'Dây của đệ ấy... Khoan, đứa trẻ còn thở! Đưa nó lên trước.'],
      [P, 'Ngoài cầu có ai chờ ngươi không?'], [N, 'Đứa trẻ chỉ về người gánh nước đang gọi bên kia suối.']],
    { A: ['Đưa trẻ qua cầu rồi trở xuống.', [[VAN, 'Ta nghe câu đạo hữu đáp trên cầu rồi. Giờ nhờ mở vách này.']]],
      B: ['Gọi người gánh nước tới, nhờ trẻ vạch đường chạy.', [[N, 'Đường vạch vòng qua chỗ đất mới lấp. Tô Vân Hân đánh dấu cửa hẹp phía bắc.']]] }],
  mq_01_lac_duong: [
    [[TRAN, 'Lối ấy ta vừa đi. Trừ phi ngươi xuyên được vách đá.'], [P, 'Vậy lối nào xuống được?'],
      [VAN, 'Chiếc hài này nhỏ quá. Trong đó vẫn còn trẻ con.'], [TRAN, 'Còn lối bắc. Ta dẫn; ngươi đi cùng hay ở đây giữ dấu?']],
    { A: ['Quay lại cùng họ tìm người.', [[VAN, 'Được, chuyện cây cầu để sau. Ta đi trước; nhờ đạo hữu giữ dây.']]],
      B: ['Chỉ lối bắc, đứng ngoài canh đường rút.', [[TRAN, 'Ta khắc dấu ở cây này. Thấy xe thì gọi bọn ta.']]] }],
  mq_01_ao_do: [
    [[P, 'Vải buộc giỏ... Ta cứ ngỡ là áo người.'], [TRAN, 'Kho lò số ba dùng vải này. Bánh xe cũng vừa qua.'],
      [VAN, 'Vậy giữ mảnh vải. Ta xem vách nứt bên kia.'], [N, 'Dấu bánh xe bị xóa ở một chỗ; bùn đen vẫn rỉ dưới lớp lá khô.']],
    { A: ['Lần theo vết bánh xe bị xóa.', [[VAN, 'Đất mới lấp. Kẻ đó tới trước sư đệ ta.']]],
      B: ['Nhờ Trần Mặc Tiêu hỏi người gánh thuốc.', [[TRAN, 'Hỏi ngay trước mặt Diệp Lăng ư? Ta còn muốn nghe câu trả lời. Tới trạm cân đã.']]] }],
  mq_01_s2: [
    [[N, 'Sau vách đá là đạo bào Thanh Vân bị chôn dưới giỏ sâm. Người mặc đã chết trước khi nước suối dâng.'],
      [VAN, 'Xin đặt đệ ấy xuống trước. Những chuyện khác... lát nữa hãy nói.'],
      [NGOC, 'Ta nhớ số xe. Sổ chuyến đã bị xóa? Vậy tra sổ cấp thuốc.'],
      [P, 'Bùn Bách Thảo đâu có màu này. Phải tìm người biết dược.']],
    { A: ['Giúp đưa thi thể về, giữ mẫu bùn riêng.', [[VAN, 'Đa tạ. Mẫu nhờ đạo hữu giữ. Đồ của đệ ấy... để ta.']]],
      B: ['Đòi lục soát xe của Diệp Lăng ngay.', [[NGOC, 'Ta đã ghi lời ngươi. Nhưng xe đi rồi; lấy gì buộc hắn ở lại?']]],
      C: ['Sao dấu xe, chưa nói tên người nghi ngờ.', [[NGOC, 'Ta chép thêm một bản. Lỡ một người bặt tin, vẫn còn bản kia.']]] }],
  mq_01_quan_tra: [
    [[N, 'Quán trạm đã dọn chỗ cho người đưa tang. Tiêu Ngọc trải tờ cấp thuốc cạnh dây buộc tóc.'],
      [NGOC, 'Niêm Cổ Độc Phong, đúng. Nhưng ai bỏ độc thì con dấu chưa nói được.'],
      [VAN, 'Lục Dược Trần ở Đan Đỉnh từng chữa loại độc bùn này. Ta viết thư báo trước.'],
      [P, 'Vậy kiểm lô thuốc. Người đứng tên để hỏi sau.']],
    { A: ['Hẹn báo tin lại cho Tô Vân Hân.', [[VAN, 'Có tin chắc, gửi tới Hồn Đăng Điện cho ta.']]],
      B: ['Ghi lò số ba làm đầu mối kế tiếp.', [[NGOC, 'Ta về Lạc Hà tra sổ mất tích. Phiên thuốc gặp lại.']]] }],

  mq_02_s1: [
    [[DUOC, 'Nhìn thành nồi. Sâm Lạc Hà làm nó đen thế này, ai còn muốn nếm?'], [BACH, 'Tiểu nhân nhận đúng dấu triện. Còn thứ trong hòm... tiểu nhân không được mở.'],
      [BINH, 'Nhìn gì? Trần Bình, kẻ từng tưới ruộng cùng ngươi đây. Nay theo Vạn Bảo, giữ được cả phiếu xe đêm ấy.'],
      [P, 'Có ghi giờ giao chứ? Ta muốn nối nó với chiếc xe dưới khe.']],
    { A: ['Kiểm sổ cùng Trần Bình.', [[BINH, 'Ngươi dò ngày, ta dò cân. Hai chuyến hàng mà kho chỉ có một dòng, gọn thật!']]],
      B: ['Lấy tiền công, giả làm khách mua để dò kho.', [[DUOC, 'Công điều tra thương hội trả. Còn thuốc này, chớ mang ra chợ.']]],
      C: ['Nhờ Lục Dược Trần dạy cách thử độc.', [[DUOC, 'Cầm đầu bọc vải! Mẫu đã cách ly mới được thử.']]] }],
  mq_02_so_hang: [
    [[BINH, 'Người mất tích lại ký nhận thuốc sau đó? Nửa sổ này đứng tên người chết!'], [BACH, 'Sau bàn cân còn bản cũ, chưa đóng triện. Tiểu nhân chưa dám bỏ.'],
      [P, 'Đem cả hai bản ra. Chỗ trống cứ giữ nguyên, để người chứng kiến xem.'], [BINH, 'Chuyến ta đi, ta nhận. Chuyến khác phải gọi đúng phu xe.']],
    { A: ['Sao hai bản sổ trước mặt thủ kho.', [[BINH, 'Ta ký đủ số trang thôi. Lời khai của ai, người ấy ký.']]],
      B: ['Xin thủ kho ghi lời giao nhận.', [[BACH, 'Ai đưa triện, mở cửa giờ nào, tiểu nhân đều ghi. Không biết thì... xin để trống.']]] }],
  mq_02_nguoi_mua: [
    [[N, 'Ngươi vào kho cùng tốp khách mua. Một xe trục bạc dừng ở cửa tây.'], [BACH, 'Khách thường nhận giữa sân. Riêng xe này... cứ đợi tối mới vào.'],
      [P, 'Khoan mở hòm. Ta xem dấu bánh trước.'], [BINH, 'Vết vá trên trục bạc! Phiếu vận chuyển có ghi đúng chỗ ấy.']],
    { A: ['Ghi vết vá để đối chiếu chuyến xe.', [[BINH, 'Phu sửa xe nhận ra được dấu. Nhưng nhận ra xe chưa phải nhận ra thủ phạm.']]],
      B: ['Đánh dấu cửa tây và rút khỏi kho.', [[N, 'Ngươi ghi lối xe đi. Bạch Vô Thường khóa kho sau khi khách cuối ra ngoài.']]] }],
  mq_02_ngan_cham: [
    [[DUOC, 'Lõi châm đen, vỏ vẫn sạch. Độc vào trước lớp sáp.'], [P, 'Người hái có thể không biết?'],
      [DUOC, 'Phải. Giờ so mẻ sáp, rồi hỏi nơi đóng niêm.'], [BACH, 'Còn một sạp mua cùng lô. Tiểu nhân sẽ nhờ họ niêm lại ngay.']],
    { A: ['Ghi phép thử và cất riêng mẫu sáp.', [[DUOC, 'Chưa thử hết đã đặt tên độc? Cứ mang mẫu này tới Vạn Bảo đã.']]],
      B: ['Tìm người mua cùng lô làm chứng.', [[BACH, 'Tiểu nhân sẽ đi cùng người giữ kho. Lần này chỉ lấy phiếu, không mua thêm thuốc.']]] }],
  mq_02_s2: [
    [[BINH, 'Kho thuê Vạn Bảo dùng dấu nửa đồng tiền. Nhưng niêm thì đổi được. Đi, hỏi hội chủ.'],
      [NGOC, 'Ba người nhận thuốc đêm ở Lạc Hà đều mất tích. Giường trống, thẻ công còn nguyên.'],
      [DUOC, 'Mang mẫu đã khóa tới đây. Và chặn lô ấy lại, còn người sống dùng thuốc đấy.'],
      [P, 'Ta tìm kẻ thực nhận. Chỉ một cái tên trên sổ chưa đủ.']],
    { A: ['Đối chiếu niêm với kho Vạn Bảo.', [[BINH, 'Ta ghi cả người cầm khóa. Lần này xóa một hàng, phải hỏi đủ từng người.']]],
      B: ['Ưu tiên gửi cảnh báo tới các phường thuốc.', [[DUOC, 'Để ta đứng tên cảnh báo. Thu hồi về kho, đừng tiện tay đổ độc xuống suối.']]],
      C: ['Giữ kín hướng điều tra để theo xe đêm.', [[NGOC, 'Đợi xe về thì người mất tích đợi bao lâu? Ta báo người nhà đi tìm trước.']]] }],
  mq_02_hop_niem: [
    [[N, 'Hộp niêm được đóng hai dấu khác màu, một của đan sư, một của thương đội.'], [BINH, 'Ta đợi ở trạm Vạn Bảo Đan Đỉnh. Chớ chạy sang tận Trúc Hải tìm!'],
      [DUOC, 'Có người chứng kiến mới mở hộp. Niêm rách, báo ta ngay.'], [BACH, 'Phiếu đối chiếu tiểu nhân để lại lò số ba. Đạo hữu cần cứ tới lấy.']],
    { A: ['Gửi bản chép cho Tô Vân Hân.', [[VAN, 'Ta nhận bản lưu. Sổ Thanh Vân giữ riêng, không gửi chung Lạc Hà.']]],
      B: ['Đi cùng thương đội, giữ hộp niêm bên người.', [[BINH, 'Thêm người hộ tống thì được. Đổi mẫu giữa đường thì không.']]] }],

  mq_03_s1: [
    [[TA, 'Ta từ Vạn Bảo tới vì phiên cổ vật này: có kẻ rao bán cả sổ người mất tích.'],
      [BINH, 'Có cả đường vào U Lâm Cổ Cốc. Ta từng chở thùng cứu thương tới đúng cửa ấy.'],
      [TA, 'Bốn bản Quy Tức, chỉ một bản thật. Thu liễm khí tức thôi, đừng trông nó đỡ kiếm thay đạo hữu.'],
      [P, 'Ai mua tên người sống? Ta muốn xem kẻ ấy trước khi xem cổ vật.']],
    { A: ['Xin hội chủ cho kiểm dấu triện.', [[TA, 'Thư phòng ở đây, cứ đối. Có tên người của ta cũng đừng lật qua.']]],
      B: ['Nhận tiền công để đi vào phiên bán.', [[TA, 'Ký nhận việc, chớ ký nhận hàng! Ta thuê đạo hữu tra người mất tích, không mua thêm người.']]],
      C: ['Theo đường hậu trù tìm người vận chuyển.', [[TRAN, 'Cửa bếp ta biết. Ngươi vào trước, lối ra để ta.']]] }],
  mq_03_thu_tay: [
    [[TA, 'Góc triện bị mài. Cả hai sổ cùng thiếu đúng một góc.'], [P, 'Hay hắn cho mượn triện?'],
      [TA, 'Cũng có thể bán luôn cả kho! Trước hết hỏi theo sổ trực, đừng biến nó thành bảng truy nã.'], [BINH, 'Có tên phu xe của ta. Để ta hỏi hắn.']],
    { A: ['Mang bản dấu triện vào phiên bán.', [[TA, 'Bản gốc ta niêm lại. Người tới sau còn cần soi cùng một trang.']]],
      B: ['Ghi nhớ nét mòn, tránh mang giấy qua cửa soát.', [[TA, 'Bị chặn thì qua hậu trù. Tên người báo tin, chớ giao cho chúng.']]] }],
  mq_03_tien_cong: [
    [[TA, 'Tiền công đây. Cầm rồi vẫn được đáp: chưa biết.'], [P, 'Vậy ta nhận.'],
      [TA, 'Ghi chỗ hẹn đi. Ta thuê đạo hữu, có hỏi địa chỉ song thân đâu?'], [BINH, 'Quán trà ngoài trạm có hai lối ra. Ta thích chỗ ấy hơn trong lầu.']],
    { A: ['Ký giao kèo chỉ báo việc đã kiểm.', [[TA, 'Ta cũng ký. Tin Vạn Bảo bán ra phải chịu cùng phép kiểm.']]],
      B: ['Không ghi nơi ở, hẹn tại quán trà.', [[TA, 'Đầu canh hai ta tới. Lỡ hẹn, nhắn chủ quán; đừng ngồi đợi tới sáng.']]] }],
  mq_03_cua_bep: [
    [[TRAN, 'Bọn gánh bếp chuyển cả tráp. Ta cũng từng nhận một chuyến... tưởng bên trong là sổ thuế.'], [P, 'Vết mực trên tay ngươi là từ chuyến đó?'],
      [TRAN, 'Ừ. Tráp ta đã cầm. Nhưng khi ấy có tên ai trong đó, ta không biết.'], [BINH, 'Phiếu công còn chứ? Giữ lấy, có ngày nhận tráp trên đó.']],
    { A: ['Hỏi tiếp dấu mực, không ép hắn khai việc chưa biết.', [[TRAN, 'Chuyện nợ của ta để lát nữa. Tới cửa nhận hàng trước đã.']]],
      B: ['Chỉ ghi đường vận tráp, ưu tiên rút an toàn.', [[TRAN, 'Qua cửa sau là quán trà. Ta chỉ dẫn một chuyến này thôi.']]] }],
  mq_03_s2: [
    [[N, 'Tờ bản đồ bị sửa dẫn người mua vào ổ Thiết Giáp Hùng. Trần Bình tìm được lối bảo trì dọc bờ nước.'],
      [NGOC, 'Đệ tử lạc đã ra khỏi U Lâm. Quy Tức thật trong túi kẻ giữ bản đồ; phần điều tức ta chép đây, thử đối xem.'],
      [TA, 'Có dấu Cổ Độc Phong. Chữ ký Cổ Hoàng thì chưa thấy.'],
      [P, 'Người giữ danh sách sẽ tới hội Lạc Hà chứ? Ta tới đó hỏi tiếp.']],
    { A: ['Đưa người mắc kẹt ra rồi giao chứng cứ.', [[NGOC, 'Ta đưa họ về trạm thuốc. Ngươi theo Trần Bình; hang ấy đừng trở vào một mình.']]],
      B: ['Chặn kẻ giữ bản đồ bằng vũ lực.', [[BINH, 'Ta thu dao hắn rồi. Ngươi cần lời khai hay thêm một xác chết?']]],
      C: ['Đổi đường giả trên bản đồ thành dấu cảnh báo.', [[TA, 'Ta treo bản đối chiếu ở cửa cốc. Người mua nhầm còn biết đường quay lại.']]] }],
  mq_03_ngoai_cong: [
    [[N, 'Ngoài trạm, bản sao Quy Tức đã được so đúng nét. Đó là lời dẫn điều tức, không phải lệnh đổi công pháp đang tu.'],
      [BINH, 'Bản kê thuốc ta giữ. Hết hội phải về thương đội, ngươi chớ tính ta đi theo mãi.'],
      [NGOC, 'Trưởng lão cũng phải trả lời chuyện đệ tử mất tích. Ta sẽ hỏi nơi có người cùng nghe.'],
      [P, 'Ta dự suất khách tu. Tông bảo trợ khác rồi, lời hẹn ở Lạc Hà vẫn còn.']],
    { A: ['Giữ bản đồ đã sửa để làm chứng.', [[TA, 'Dấu phiên bán của ta còn nguyên. Ai bảo đạo hữu mới vẽ, cứ tới hỏi ta.']]],
      B: ['Báo các đội trước khi lên Lạc Hà.', [[NGOC, 'Ta đợi ở bàn ghi danh. Ghế chân truyền chẳng tiện hỏi chuyện này.']]] }],

  mq_04_s1: [
    [[N, 'Lạc Hà mở Đại Hội cho đệ tử và khách tu có người giới thiệu. Diệp Lăng bước lên lôi đài; khí tức Trúc Cơ tầng hai chưa giấu.'],
      [DIEP, 'Lại muốn né như trên cầu gỗ năm ấy? Hôm nay dưới chân ngươi là võ đài!'],
      [NGOC, 'Chạm vạch, nhận thua, bất tỉnh: đều phải dừng. Ta giữ sổ y vụ, hắn đừng mong chép thiếu.'],
      [MAC, 'Tiểu hữu giữ trận bàn hay nhận thua? Giữ sức cũng được. Chuyện trong sổ còn chưa tra xong.']],
    { A: ['Đợi Diệp Lăng lộ nhịp, phá thế tiến rồi phản công.', [[DIEP, 'Thì ra biết trả đòn. Được, từ giờ ta không nương tay!']]],
      B: ['Nhận thua, theo dấu người tráo phiếu y vụ.', [[NGOC, 'Ta ghi nhận thua. Xong rồi thì xuống cổng nam; kẻ mang sổ đang chạy về Huyết Sát Lâm.']]],
      C: ['Ép Mạc Trường Canh giao trận bàn để chiếm thế.', [[MAC, 'Trận bàn để hộ đài. Lão phu giao ra, lời dọa của ngươi vẫn còn đấy.']]] }],
  mq_04_re_cay: [
    [[N, 'Diệp Lăng dồn đòn từ đầu trận. Ngươi giữ trận bàn khỏi vỡ, chờ hắn lặp lại bộ pháp rồi đổi góc.'],
      [DIEP, 'Ngươi giấu hỏa khí này từ bao giờ?'], [P, 'Lúc ngươi mải xem thường ta.'],
      [N, 'Diệp Lăng trượt khỏi vạch. Trọng tài dừng trận trước khi đòn sau rơi xuống.']],
    { A: ['Giao lại trận bàn nguyên vẹn, xác nhận thắng đúng lệ.', [[MAC, 'Khoan dọn đài. Lão phu ghi tên người thắng đã.']]],
      B: ['Giữ người định sửa kết quả ở mép đài.', [[NGOC, 'Ta gọi thêm hai người giữ sổ. Ngươi ở đây, để họ hỏi tận mặt.']]] }],
  mq_04_gia_tin: [
    [[N, 'Tên ngươi nằm ở cột nhận thua. Ngoài Huyết Sát Lâm, một phu cáng bị bỏ lại cạnh sổ giả.'],
      [P, 'Mặc kẻ cầm sổ. Chân ngươi còn bước được chứ?'], [NGOC, 'Ta chờ ở bìa rừng. Đưa người sống ra đã; sổ giả để họ nhận mặt từng tên.'],
      [N, 'Trong lều y vụ cũ có phiếu thuốc mang dấu Cổ Độc Phong, ghi ngày trước trận đấu.']],
    { A: ['Cứu phu cáng, lấy lời khai có người chứng.', [[NGOC, 'Thua trên đài, cứu người dưới rừng. Ta chép cả hai, ngươi đừng gạch dòng nào.']]],
      B: ['Đánh dấu lều, gọi y sư vào lấy bản niêm.', [[N, 'Ngươi giữ lối. Y sư đưa cả người lẫn sổ ra trước khi lều bị đốt.']]] }],
  mq_04_khach_khong_moi: [
    [[N, 'Trận bàn chỉ ra nhịp chuyển chân của Diệp Lăng. Ngươi ép hắn ra ngoài vạch nhưng làm vỡ một góc hộ đài.'],
      [MAC, 'Thắng thua ghi theo lệ. Hộ đài ai làm hỏng, ai dọa người, cũng ghi đủ tên.'],
      [DIEP, 'Để xem Cổ trưởng lão nói sao về chuyện này!'], [P, 'Nhớ kể cả phiếu chữa thương ngươi đã đổi.']],
    { A: ['Nhận trách nhiệm sửa hộ đài với Mạc Trường Canh.', [[MAC, 'Lão phu nhớ lời hẹn rồi. Lĩnh thưởng xong, đừng lẻn đi mất.']]],
      B: ['Giữ mảnh trận bàn làm bằng chứng đòn vượt lệ.', [[MAC, 'Muốn giữ thì ký nhận. Hộ đài còn chờ chính cái trận bàn ấy để sửa đấy.']]] }],
  mq_04_s2: [
    [[NGOC, 'Khoan, đây đâu phải danh sách người thua. Những người này đều bị gọi lên Cổ Độc Phong sau hội.'],
      [CO, 'Tiêu Ngọc. Ai cho ngươi tra việc của trưởng lão? Đưa ngọc bài cho bổn tọa.'],
      [NGOC, 'Trưởng lão muốn nhận bản sao? Xin ký cả giờ nhận. Bản gốc và lời khai đã niêm ở y vụ.'],
      [P, 'Ngọc, đưa người giữ sổ đi trước. Ta báo hội đồng!']],
    { A: ['Giao bản sao cho hội đồng và giữ nhân chứng.', [[NGOC, 'Ta đưa nhân chứng đi. Ngươi chặn lối ra. Cổ Hoàng có chạy cũng mặc hắn lúc này!']]],
      B: ['Chia bản ghi cho hai nơi để tránh bị xóa.', [[MAC, 'Bản này gửi Thanh Vân, bản kia lưu Lạc Hà. Đưa bút, lão phu ký nhận.']]],
      C: ['Tuyên bố sẽ tự bắt Cổ Hoàng trước chư vị.', [[NGOC, 'Họ nghe cả rồi. Còn chứng cứ? Mang nó ra đây, đừng xông vào điện!']]] }],
  mq_04_hop_tre: [
    [[N, 'Đại Hội khép sổ. Cổ Hoàng rời ghế trước lễ trao thưởng; Diệp Lăng đi cùng hắn.'],
      [MAC, 'Lão phu về trông ẩn trận Thanh Mộc Cốc. Cần hỏi trận độc thì tới đó.'],
      [NGOC, 'Ta đi xin danh sách lĩnh thuốc. Quá ba ngày chưa có tin, hỏi gác cổng nam. Tránh đệ tử Cổ Độc Phong.'],
      [P, 'Ba ngày. Ta nhớ. Còn ngươi, tìm sẵn đường ra rồi hãy vào.']],
    { A: ['Hẹn trở lại gặp Mạc Trường Canh.', [[MAC, 'Chỗ sửa trận bàn còn để cho tiểu hữu. Mang lời hẹn tới, đừng chỉ mang câu hỏi.']]],
      B: ['Giữ dấu người đeo mặt nạ ở ghế Cổ Độc Phong.', [[NGOC, 'Ta mới ghi được dáng người. Chưa rõ là ai thì đừng gọi tên; nhân chứng còn ở đây.']]] }],

  mq_05_s1: [
    [[N, 'Cuối Trúc Cơ, ngươi nhận phù báo động ở Lạc Hà. Đường xuống Cổ Độc Phong bị khóa; Tiêu Ngọc đã đưa các đệ tử bị giữ ra hẻm núi.'],
      [NGOC, 'Thuốc có huyết cổ... Ta mở được cửa rồi. Hắn lấy mất một phần Hàn Băng Cốt. Đừng đứng đó, đưa cáng đi!'],
      [CO, 'Trúc Cơ mà đòi giữ người trước mặt bổn tọa? Buông sổ xuống, may ra còn đủ hai tay.'],
      [NHU, 'Hách Liên Như! Ta dẫn đoàn trẻ, còn ngươi? Thôi, qua suối trước. Ta giữ cửa!']],
    { A: ['Cùng Hách Liên Như đưa đoàn người ra hẻm.', [[NHU, 'Chiếc cáng đầu giao ngươi. Tiêu Ngọc ở đó. Ta đếm người phía sau!']]],
      B: ['Dùng khói che lối, kéo cả nhóm qua suối.', [[NHU, 'Bám dây! Hết khói là rút, đồ rơi bỏ lại!']]],
      C: ['Giật Cốt Ngọc của Hách Liên Như để mở đường riêng.', [[NHU, 'Đem ngọc lại đây! Còn cả đoàn mắc sau cửa hộ trận!']]] }],
  mq_05_ho_tong: [
    [[N, 'Cổ Hoàng đánh sập mép đường. Ngươi giữ cáng, Tiêu Ngọc đóng một lớp băng chắn mảnh đá.'],
      [NGOC, 'Đừng đỡ! Qua khúc ngoặt rồi... khiên này ta còn giữ được.'], [NHU, 'Đứa trẻ cuối đã qua! Bên kia trống, đặt cáng xuống đó!'],
      [P, 'Ta ở đây. Thêm khúc ngoặt này thôi, rồi cùng rút!']],
    { A: ['Đưa trẻ tới trạm rồi quay lại giữ cáng.', [[NHU, 'Đủ người! Tránh tay ra, ta khóa cổng!']]],
      B: ['Giữ cửa suối cho người hộ tống đưa trẻ ra.', [[NHU, 'Ta đi cuối! Ngọc đã chỉ chốt rồi. Ngươi giữ chiếc cáng phía trước cho vững!']]] }],
  mq_05_hoa_mu: [
    [[N, 'Khói che được tầm mắt, không che được thần thức Kết Đan. Tiêu Ngọc để lại băng ảnh dẫn đòn sang vách trống.'],
      [P, 'Nghe dây kéo mà đi. Hắn tới gần rồi, đừng gọi tên!'], [NHU, 'Đoàn trẻ xuống lối thấp! Thấy dấu trên đá thì rẽ!'],
      [NGOC, 'Qua đòn này ta thu băng ảnh. Cứ chạy! Đừng quay lại đợi cái bóng ấy!']],
    { A: ['Giữ kế hoạch khói, không tách đoàn.', [[NHU, 'Qua suối hết rồi. Che đèn lại! Đừng dẫn hắn tới trạm.']]],
      B: ['Ghi hướng Cổ Hoàng đánh để chọn lối rút.', [[N, 'Ngươi thấy hắn giữ cửa đông. Cả đoàn rời hẻm qua lối thấp trước đòn kế.']]] }],
  mq_05_cong_dong: [
    [[N, 'Cốt Ngọc mở được một khe hộ trận. Đoàn sau bị kẹt ngoài ánh sáng ấy.'], [NGOC, 'Chỉ đủ hai người? Ta không đi. Trả ngọc cho nàng!'],
      [NHU, 'Vậy ngươi giữ ngọc, giữ luôn cổng! Ta đưa lũ trẻ qua!'], [P, 'Hắn tới khúc ngoặt rồi! Nhanh!']],
    { A: ['Trả Cốt Ngọc và giúp giữ cổng.', [[NHU, 'Đưa đây. Chuyện ngươi giật ngọc để sau; còn người mắc ở cửa!']]],
      B: ['Giữ ngọc, chặn đòn cho đoàn sau rút.', [[NHU, 'Người đã qua đủ. Giờ tính chuyện viên ngọc ngươi lấy của trại.']]] }],
  mq_05_s2: [
    [[N, 'Hàn Băng Hộ Thuẫn vỡ ở cửa hẻm. Tiêu Ngọc ngã xuống sau khi đẩy cáng cuối qua vạch an toàn.'],
      [NGOC, 'Tên họ... ta để ở y vụ. Khi tố cáo hắn, nhớ chép cả họ vào.'],
      [P, 'Tiêu Ngọc, nghe ta. Dưỡng Hồn Ngọc còn đây. Ta giữ được phần hồn này.'],
      [COT, 'Hách Liên Cốt, chủ nhân viên ngọc ấy. Hồn còn một đường dẫn. Muốn dùng Cốt Ngọc, gọi cả trại tới nghe đã.']],
    { A: ['Nhận phép thử của lão tổ để xin giữ hồn công khai.', [[COT, 'Ba thế quyền, đủ. Ngọc này lão phu cho mượn. Xin chư vị trong trại làm chứng.']]],
      B: ['Ghi giao kèo mượn ngọc và thời hạn báo tin.', [[COT, 'Chưa biết cách cứu thì đừng hẹn ngày nàng tỉnh. Ngươi có thể báo thật tình trạng nàng chứ?']]],
      C: ['Cưỡng đoạt mạch Bạch Hổ để ép ngọc giữ hồn.', [[NHU, 'Hồn giữ được rồi? Vậy để ta xem vết rạn hộ trận. Ta còn phải vá trước khi trời tối.']]] }],
  mq_05_ten_tren_da: [
    [[N, 'Đường trong Dưỡng Hồn Ngọc còn một tiếng tiêu rất mỏng. Tiêu Ngọc chưa tỉnh, cũng chưa thể trả lời.'],
      [NHU, 'Hắn đưa Diệp Lăng trốn rồi. Người được thả đều khai cùng một thứ: huyết cổ.'],
      [BINH, 'Hàn Ngọc Tủy, ta đi hỏi. Còn ngươi ngồi xuống uống thuốc. Sức này ra khỏi trạm còn khó.'],
      [P, 'Đưa ta cả hai danh sách. Người còn sống, người đã mất... tên ai cũng phải tới nơi.']],
    { A: ['Giữ bản dập danh sách ở đá hẻm núi.', [[N, 'Trần Bình giữ bản thứ hai. Không còn bản sổ nào chỉ do một người trông.']]],
      B: ['Hỏi kỹ giờ phát thuốc đêm xảy ra biến cố.', [[BINH, 'Đây, phiếu thuốc dẫn vào kho Huyết Ma Tông. Đọc cho rõ chữ Ma, đừng tới nhầm Huyết Sát Môn hỏi tội.']]] }],

  mq_06_s1: [
    [[N, 'Đầu Nguyên Anh, liên minh lần tới trận thất Cổ Hoàng giấu dưới Chấp Pháp Đường Thanh Vân. Hoàng Phong Tử bị dùng làm mắt huyết cổ.'],
      [HOANG, 'Còn nghe! Cắt tay trái trước... đừng chạm đèn giữa điện!'],
      [CO, 'Muốn phá trận? Vậy bỏ lão ta đi. Hay các ngươi vẫn muốn giữ cả hai?'],
      [VAN, 'Ta giữ thêm được một nhịp! Cứu trưởng lão, hạ sát ngắt cổ, hay khóa trận thất? Chọn đi!']],
    { A: ['Giữ Hoàng Phong Tử sống, cắt đường cổ nhập.', [[VAN, 'Đổi tay thì báo ta. Bên này còn người giữ, đạo hữu đừng ôm hết!']]],
      B: ['Hạ sát Hoàng Phong Tử để ngắt mắt trận ngay.', [[VAN, 'Ta nghe rồi. Trận ta vẫn phá. Còn quyết định ấy, đừng ghi tên ta vào cùng.']]],
      C: ['Phong kín trận thất, cách ly Hoàng Phong Tử.', [[HOANG, 'Khóa cửa. Còn tỉnh lão phu gõ ba tiếng. Có gọi tên cũng đừng vội mở!']]] }],
  mq_06_giu_nguoi: [
    [[N, 'Huyết cổ rời cánh tay Hoàng Phong Tử, lao về phía đèn giữa điện.'], [HOANG, 'Cổ tay... ngày thuốc vào điện khắc trên giáp xương. Lấy ra trước khi cháy!'],
      [VAN, 'Ta giữ mạch thở. Đạo hữu giữ phù hay đọc giáp? Báo rõ để ta biết tay nào trống.'], [P, 'Xong ta báo. Rồi đổi tay.']],
    { A: ['Giữ phù cho trưởng lão qua cơn.', [[HOANG, 'Tỉnh... lão phu còn tỉnh. Những người chết trong điện, lão phu sẽ khai đủ.']]],
      B: ['Đọc giáp xương, giao Vân Hân giữ phù.', [[VAN, 'Ta còn giữ được. Đọc xong đưa giáp ra ngoài ngay, đèn bén tới rồi!']]] }],
  mq_06_ghe_trong: [
    [[N, 'Đèn giữa điện tắt, chỗ Hoàng Phong Tử đứng chỉ còn đạo bào. Tô Vân Hân nhặt mảnh phù chưa dùng.'],
      [VAN, 'Ta sẽ khai đạo hữu đã ngắt trận. Cũng sẽ khai trước nhát kiếm ấy, trưởng lão còn nói được.'],
      [P, 'Ngươi cứ khai đủ. Ta không xin giấu.'], [N, 'Ngoài cửa, người ghi khẩu cung để trống một ghế.']],
    { A: ['Khai rõ việc hạ sát, không đổi lời của người chứng.', [[VAN, 'Ta nộp bản riêng. Hai bản có chỗ khác thì giữ cả hai, đừng sửa cho khớp.']]],
      B: ['Giữ khoảng cách, nộp lời khai qua chấp sự.', [[VAN, 'Việc công gửi qua chấp sự. Những lời hẹn khác... ta không nhận nữa.']]] }],
  mq_06_phong_kin: [
    [[N, 'Cửa trận thất đóng lại. Ba tiếng gõ vang lên rồi ngừng, đúng nhịp Hoàng Phong Tử đã dặn.'],
      [VAN, 'Ba tiếng... Khoan mở! Ai biết huyết cổ có gõ được như thế không?'], [P, 'Đưa dụng cụ thử độc tới. Những người còn lại lui xa cửa!'],
      [THAM, 'Canh cả trong lẫn ngoài. Chưa có lệnh, ai cũng không được chạm khóa.']],
    { A: ['Ở lại canh ngoài tĩnh thất.', [[THAM, 'Bổn tọa ghi ngươi vào phiên này. Mệt thì gọi người thay, cửa không được bỏ trống.']]],
      B: ['So ngày nhận thuốc để tìm cách mở an toàn.', [[VAN, 'Đúng ngày sửa sổ Cổ Độc Phong. Để ta đưa mẻ thuốc này cho đan sư xem.']]] }],
  mq_06_s2: [
    [[N, 'Mắt huyết cổ bị cắt. Kiếm Vô Ngân khóa đường trên, Tô Mộc Thanh giữ y trận cho người phía dưới. Cổ Hoàng không còn mượn mạng người để chuyển đòn.'],
      [CO, 'Ôm mảnh hồn ngần ấy năm... Ngươi tới đây chỉ để giết bổn tọa?'],
      [P, 'Để ngươi không bắt thêm ai phải ôm một mảnh hồn về.'],
      [N, 'Cổ Hoàng chết khi huyết đan vỡ. Diệp Lăng bị bắt ở cửa sau; liên minh niêm phong công pháp huyết cổ của hắn.']],
    { A: ['Giao hồ sơ cho các bên cùng đối chiếu.', [[THAM, 'Ai gộp tên người chết vào một dòng thế này? Tách ra. Bổn tọa cho sao từng bản.']]],
      B: ['Để Thanh Vân điều tra trách nhiệm ngay trong tông.', [[THAM, 'Có người của bổn tọa thì cứ hỏi. Hồ sơ đặt đây, các vị cùng chứng kiến.']]],
      C: ['Công bố lời khai để người nhà được nhận tin.', [[VAN, 'Đừng treo công cáo vội. Để ta tới từng nhà báo trước.']]] }],
  mq_06_so_trang: [
    [[N, 'Một trang trắng cắt dở che tên Thẩm Mặc trong sổ giao hàng. Dấu đen trên trang không tan cùng huyết cổ.'],
      [KIEM, 'Cổ Hoàng chết rồi. Vết tích nào chưa hiểu thì để đó, đừng cứ viết tên hắn vào.'], [MOC, 'Thần Mộ có tin Cửu Diệp Hàn Liên. Nếu đúng, món còn thiếu cho Tiêu Ngọc ở đó.'],
      [P, 'Trả hồ sơ cho người giữ sổ đã. Rồi đi Thần Mộ, Ngọc vẫn đang đợi thuốc.']],
    { A: ['Giữ bản sao có tên Thẩm Mặc.', [[KIEM, 'Bản thứ hai ta mang. Tới Trung Châu hỏi Thần Mộ trước; dọc đường đừng thấy tên nào cũng rẽ đi truy.']]],
      B: ['Đánh dấu nghi vấn để hỏi lại sau.', [[MOC, 'Chỗ chưa rõ ta ghi mặt sau. Khi sao nhớ lật giấy, đừng chép thành tội danh.']]] }],

  mq_07_s1: [
    [[N, 'Sau khi vượt Hóa Thần Kiếp bằng chính đạo lộ đã tu, ngươi trở lại Vong Hư Nhai cùng hai người hộ trận. Nơi này còn giữ đường vào Hư Không.'],
      [KIEM, 'Tử Khí tan vào kiếp vân rồi. Ta tới nhặt người mắc lại, không tới độ kiếp thêm lần nữa.'],
      [KHACH, 'Cổ Hoàng lấy mạng mở đường, ta lấy ngọc đen. Còn ngươi ôm một mảnh hồn tới đây... ngươi khác hắn sao?'],
      [P, 'Nàng muốn dừng, ta dừng. Ngươi đã từng hỏi những người bị ngươi lấy làm vật liệu chưa?']],
    { A: ['Giữ ngoại trận ổn định, đưa người ra trước.', [[VAN, 'Ta giữ nhịp ngoài này. Qua từng đoạn thì báo, đừng để ta phải đoán lúc rút.']]],
      B: ['Rút linh lực ngoại trận để khóa Thẩm Mặc ngay.', [[N, 'Cửa đen khép lại, nhưng đòn dội làm Tô Vân Hân bị thương. Nàng rời vị trí, không nhìn về phía ngươi.']]],
      C: ['Khép khe từng phần, để lại lối thoát cuối.', [[MOC, 'Ta giữ đầu này. Khóa phía xa trước! Còn người ở giữa hai cửa!']]] }],
  mq_07_tinh_mach: [
    [[N, 'Tĩnh mạch đá còn in bóng song thân ở sân cũ. Đó là dấu trí nhớ của chính ngươi, không phải hồn bị nhốt.'],
      [P, 'Mái nhà ấy... Ta còn phải về mở cánh cửa thật.'], [KIEM, 'Vậy nhìn xuống chân. Thẩm Mặc đang lấy mảnh khắc sau cột!'],
      [N, 'Mảnh khắc ghi đường vào Hư Không, khác dấu huyết cổ đã bị hủy.']],
    { A: ['Giữ mảnh khắc làm chứng, không đuổi qua khe.', [[KIEM, 'Niêm được rồi. Đủ đóng lối này, đừng mở thêm cửa.']]],
      B: ['Chặn tay Thẩm Mặc, để đồng đội niêm ngọc.', [[N, 'Thẩm Mặc buông mảnh ngọc, trượt vào khe tối vừa khép. Không ai khẳng định đã thấy hắn chết.']]] }],
  mq_07_co_gay: [
    [[N, 'Cột ngoại trận gãy. Tô Vân Hân tự băng cánh tay, nhường dụng cụ cho người bị thương nặng hơn.'],
      [VAN, 'Ta đi được. Muốn xin lỗi thì nói sau, giờ cáng thương binh tới đây!'], [MOC, 'Lối thấp, mỗi lượt hai người. Đồ để lại, đưa người qua trước!'],
      [P, 'Qua đi! Ta giữ vách, từng lượt một!']],
    { A: ['Đưa người hộ trận ra ngoài.', [[VAN, 'Đủ người rồi. Còn việc đạo hữu rút trận, về tới nơi ta sẽ khai rõ.']]],
      B: ['Giữ phần ngoại trận chưa vỡ cho người cuối.', [[MOC, 'Ta qua rồi! Buông cột, lùi bên phải!']]] }],
  mq_07_da_nut: [
    [[N, 'Khe nứt còn một rãnh linh lực hướng xuống chân nhai. Bóng người trong đó lặp lại mọi bước ngươi vừa đi.'],
      [P, 'Ký ức tới đây thôi. Đường sau đó, để người còn sống chọn.'], [MOC, 'Khép từ cuối rãnh lại. Ta giữ đầu này. Rút tay xong thì báo!'],
      [KIEM, 'Nét khắc dưới nhai còn đó. Đóng kín cửa rồi hãy chép.']],
    { A: ['Khép khe, bỏ phần linh lực không giữ được.', [[N, 'Ngươi rút tay kịp lúc. Lối thoát cuối đóng sau bước chân Tô Mộc Thanh.']]],
      B: ['Chép nét khắc rồi cùng khép khe.', [[KIEM, 'Bản chép giao ta. Ngươi giữ cửa, đừng quay vào lấy thêm đồ.']]] }],
  mq_07_s2: [
    [[N, 'Vong Hư Nhai hết tiếng vọng. Không có giới môn nào bắt người Hóa Thần phải rời Hạ Giới ngay hôm nay.'],
      [MOC, 'Ngọc Tủy, Hàn Liên đều nguyên vẹn. Dựng Cửu Chuyển Sinh Cơ được rồi. Nhưng nàng tỉnh lại có thể khác người ngươi nhớ. Ngươi hiểu chứ?'],
      [P, 'Ta sẽ hỏi nàng. Giờ cứ mở lối về, đừng chọn hộ nàng bước cuối.'],
      [KIEM, 'Ta hộ trận. Nàng muốn gặp ai trước thì để người ấy vào.']],
    { A: ['Đối chiếu pháp trận với Tô Mộc Thanh trước.', [[MOC, 'Bước nào còn rút lại được, ta đánh dấu ở đây. Hồn không nhận thì dừng tại bước ấy.']]],
      B: ['Báo gia đình Tiêu Ngọc, xin họ cùng chờ.', [[N, 'Một lá thư rời nhai, kể đúng tình trạng ngọc. Không có lời báo sống lại trước khi nàng tỉnh.']]],
      C: ['Chuẩn bị nơi dưỡng sức, chưa công bố tin.', [[KIEM, 'Ta canh ngoài viện. Nàng vừa tỉnh, đừng xếp cả điện chờ hỏi chuyện.']]] }],
  mq_07_den_cuoi: [
    [[N, 'Ngọn đèn cuối bến không phải hồn đăng. Người giữ bến thắp nó để đoàn hộ trận tìm thấy đường xuống.'],
      [P, 'Trước kia ta cứ muốn tu cao để họ khỏi chờ. Rốt cuộc... vẫn phải gửi một lá thư bảo đừng thức đợi.'],
      [MOC, 'Ta về Lạc Hà chuẩn bị cùng y sư. Ngươi giữ ấm viên ngọc, dọc đường đừng đột ngột đổi trận.'],
      [KIEM, 'Hết việc ở đây rồi. Về nhé?']],
    { A: ['Mang bản ghi về Lạc Hà cùng Dưỡng Hồn Ngọc.', [[N, 'Ngươi đi qua bến, mang theo bản ghi để người sau có thể kiểm lại pháp trận.']]],
      B: ['Để lời nhắn tại bến trước khi trở về.', [[N, 'Người giữ bến nhận tin đoàn đã đủ người rồi mới tắt đèn cuối.']]] }]
};

const extra = {
  [EXTRA[0]]: {
    name: 'Thương Khung · Một đường giữ hồn', realm: [2, 1], loc: 'loc_huyen_bang_coc', order: 55, when: done(Q[4]),
    summary: 'Về thăm nhà, gặp lại Trần Bình rồi cùng Kiếm Vô Ngân và Tô Mộc Thanh tìm Hàn Ngọc Tủy.',
    stages: [
      ['ve_nha', 'Đường về · Sân nhà cũ', 'chan_nui', [[N, 'Trước chuyến đi Thương Khung, ngươi trở về nhà. Cha đang sửa khung cửa, mẹ vẫn giữ chiếc bát sứt năm xưa.'],
        ['Mẹ', 'Lá thư này mẹ đọc mãi. Thấy con về mới dám cất. Tiêu Ngọc... vẫn chưa tỉnh phải không?'],
        [BINH, 'Phiếu trả nợ đủ đây. Túi Càn Khôn cũng đây. Còn đường về nhà, thứ ấy không gói hộ ngươi được.'],
        [P, 'Con còn phải tìm thuốc. Lần này con ghi rõ nơi đi, tới đâu sẽ gửi thư về đó.']],
      [
        ['A', 'Ở lại sửa cửa và kể đủ chuyện cho song thân.', [[N, 'Cha để ngươi giữ thanh gỗ, không hỏi cảnh giới cao tới đâu. Trần Bình chờ ngoài ngõ tới khi việc xong.']], [f('ng_tinh_tham', 3), f('ng_dao_tam', 2)]],
        ['B', 'Đưa phiếu trả nợ, hẹn một lần về dài hơn.', [['Mẹ', 'Nợ tiền đã hết. Còn lời hẹn của con? Không về được thì gửi mẹ một lá thư.']], [f('ng_than_an', 2)]],
        ['C', 'Nhờ Trần Bình giữ liên lạc với cả hai gia đình.', [[BINH, 'Thư ta mang được. Chuyện chưa hỏi, ngươi tự hỏi, đừng trông ta bịa hộ.']], [f('ng_an_nhan', 2)]]
      ]],
      ['trong_luc', 'Thương Khung · Hành lang trọng lực', 'duong_nui', [[KIEM, 'Kiếm Vô Ngân, Thiên Kiếm Các. Nghe chuông chứ? Ba tiếng, nó lặp bước. Không cần chịu đủ năm tầng trọng lực để thử.'],
        [MOC, 'Tô Mộc Thanh, Vạn Hoa Cốc. Ta lấy dược. Có ai bị thương thì đưa ra trước, quả chia sau. Các vị thuận chứ?'],
        [BINH, 'Bốn chìa, mỗi bên một chiếc. Mở tới cửa nào ta ghi cửa ấy; đừng để sót người trong hành lang.'], [P, 'Ta tìm Hàn Ngọc Tủy. Quả kết đan cứ chia đúng phần đã hẹn.']],
      [
        ['A', 'Giữ cửa cho cả đội, lấy chìa sau lượt chuông.', [[KIEM, 'Đủ ba tiếng mới đổi cửa. Khôi lỗi khựng ở nhịp trống, để ta.']], [f('ng_dao_tam', 2), f('ng_than_an', 2)]],
        ['B', 'Đối chiếu trận bàn Trần Bình với khóa đá.', [[BINH, 'Đừng thò tay! Khóa thứ tư mòn ngược. Đổi đường dẫn là được.']], [f('ng_an_nhan', 3)]],
        ['C', 'Thương lượng đổi phần quả lấy Hàn Ngọc Tủy.', [[MOC, 'Ghi phần chia ở đây đã. Vào kho rồi mới bàn thì ai cũng sẽ bảo nhớ khác.']], [f('ng_tinh_tham', 2)]]
      ]],
      ['duong_hon', 'Thương Khung · Phòng dược', 'duoc_vien', [[N, 'Hàn Ngọc Tủy hòa vào Dưỡng Hồn Ngọc. Tiếng tiêu giữ được trọn một âm, chưa thành lời.'],
        [MOC, 'Mạch hồn đỡ tán rồi. Còn thiếu Cửu Diệp Hàn Liên và người Hóa Thần dẫn trận. Không có khoản thế mạng nào cả.'],
        [KIEM, 'Ta đưa tới cửa cốc. Ngươi tìm ra trận Cổ Hoàng thì báo. Phần đó có ta.'], [P, 'Ta mang cả lời dặn về. Ai muốn rời đi, cứ rời; viên ngọc này không phải khế bắt người theo ta.']],
      [
        ['A', 'Chia bản dược đồ cho cả đội rồi trở về.', [[MOC, 'Bản này ngươi cầm. Tin Thần Mộ có trước thì ta báo, khỏi tới cửa cốc hỏi mỗi ngày.']], [f('ng_duong_hon', 1), f('ng_than_an', 2)]],
        ['B', 'Xin Mộc Thanh ghi rõ các giới hạn của pháp trận.', [[MOC, 'Để ta ghi rõ: hồn đã tan thì không gọi được. Không đổi hồn. Nàng không nhận trận thì dừng.']], [f('ng_duong_hon', 1), f('ng_dao_tam', 2)]]
      ]]
    ]
  },
  [EXTRA[1]]: {
    name: 'Tâm Ma · Người đứng sau tấm gương', realm: [3, 1], loc: 'loc_thanh_van_son_mon', order: 57, when: done(EXTRA[0]),
    summary: 'Nhìn lại khoảnh khắc kết anh, nhận diện lời tự biện hộ và chọn cách giữ sơ tâm.',
    stages: [
      ['so_tam', 'Tĩnh thất · Dấu kết anh', 'dai_dien', [[N, 'Sau khi kết anh, gương lưu ảnh trong tĩnh thất hiện lại khoảnh khắc tâm ma chất vấn. Thân thể đã qua đột phá, câu hỏi ấy vẫn cần lời đáp.'],
        ['Bóng gương', 'Nàng tỉnh mà không cần ngươi thì sao? Ngươi còn muốn cứu nàng đến vậy không?'],
        [P, 'Có. Những việc ta làm sai, nàng tỉnh lại cũng chẳng hóa đúng. Ta không đòi nàng trả bằng cả đời.'],
        [MOC, 'Ta chờ ngoài cửa. Cần người làm chứng thì gọi; muốn nhìn tiếp, ta không cản.']],
      [
        ['A', 'Kiên định sơ tâm: cứu người mà vẫn nhận trách nhiệm.', [[N, 'Bóng gương không biến mất; nó ngừng nói hộ. Ngươi tự kể cả những lần đã bỏ chạy hoặc làm người khác đau.']], [f('ng_thanh_lien', 1), f('ng_dao_tam', 5)]],
        ['B', 'Nhìn thẳng phần sát ý đã dùng để vượt đường dài.', [[MOC, 'Nhìn kỹ rồi gọi tên nó. Ngươi muốn giết, hay đang tự bảo đó là quyết tâm?']], [
          f('ng_ma_anh', 1, all({ var: 'ng_dao_tam', max: 49 }, { compare: { left: 'ng_sat_phat', op: 'gt', right: 'ng_an_nhan' } })),
          f('ng_thanh_lien', 1, { not: all({ var: 'ng_dao_tam', max: 49 }, { compare: { left: 'ng_sat_phat', op: 'gt', right: 'ng_an_nhan' } }) })]],
        ['C', 'Gọi một người đồng hành nghe điều bản thân đã giấu.', [[MOC, 'Nói tiếp đi. Ta ở đây nghe. Còn tha thứ... phải hỏi người ngươi đã làm hại.']], [f('ng_thanh_lien', 1), f('ng_than_an', 3)]]
      ]],
      ['doi_chieu', 'Tĩnh thất · Mặt gương', 'tang_thu_cac', [[N, 'Trên bàn là lời khai, không phải bảng công trạng. Có chữ của người đồng ý với ngươi, có chữ bác bỏ.'],
        [MOC, 'Thanh Liên hay Ma Anh, gương soi dấu kết anh thôi. Ra khỏi đây, bước chân vẫn là ngươi tự chọn.'],
        [P, 'Bản lời khai kia nữa. Người ấy chưa tha thứ cho ta; đừng cất riêng chỉ còn bản của ta.'],
        [MOC, 'Tẩy Tủy Đoạn Ma có thể dùng. Cần ngươi tỉnh táo làm theo. Không cần người thế mạng.']],
      [
        ['A', 'Để nguyên các lời khai, xin cách thanh tẩy.', [[MOC, 'Pháp đồ ở đây. Tay còn run thì cứ đọc đã, chưa phải đáp ngay.']], [f('ng_dao_tam', 3)]],
        ['B', 'Ghi thêm việc phải đền bù trước khi dùng pháp đồ.', [[N, 'Ngươi ghi tên người cần gặp riêng, không gạch đi chỉ vì đã đưa linh thạch.']], [f('ng_than_an', 2), f('ng_dao_tam', 2)]],
        ['C', 'Giữ dấu kết anh, hẹn kiểm lại trước Hóa Thần.', [[MOC, 'Được, để sau. Pháp đồ ta giữ, cửa tĩnh thất cũng không khóa.']], [f('ng_an_nhan', 2)]]
      ]],
      ['tay_ma', 'Tĩnh thất · Bình minh', 'duoc_vien', [[N, 'Ngoài cửa, y sư đổi phiên. Lựa chọn cuối không cần người vỗ tay hoặc một lời thề trước điện.'],
        [MOC, 'Dùng ngay hay mang bản sao đi? Chọn cách nào, trước trận hồi sinh ta cũng phải kiểm lại cùng ngươi.'],
        [P, 'Cứ kiểm. Đừng vì ta giục cứu Ngọc mà bỏ sót dấu này.'], [N, 'Ánh trên gương dừng ở đúng gương mặt đang nhìn nó.']],
      [
        ['A', 'Tẩy Tủy Đoạn Ma rồi nhận lại bản ghi.', [[MOC, 'Mạch huyết sát lắng rồi. Đừng đốt bản ghi; ta vừa tẩy mạch, chưa xóa được việc ngươi làm.']], [f('ng_ma_anh', -1), f('ng_thanh_lien', 1), f('ng_da_tay_ma', 1)]],
        ['B', 'Giữ bản pháp đồ, chấp nhận kiểm lại khi cần.', [[MOC, 'Ta khoanh chỗ chưa xử lý. Tới lúc dựng trận, hai người cùng kiểm lại chỗ này.']], [f('ng_co_phap_do', 1)]]
      ]]
    ]
  },
  [EXTRA[2]]: {
    name: 'Vạn Tông · Cửa Thần Mộ', realm: [3, 4], loc: 'loc_trung_chau_hoi', order: 65, when: done(Q[5]),
    summary: 'Cùng đồng minh qua Đại Hội Vạn Tông, giữ quyền vào Thần Mộ và mang Hàn Liên về.',
    stages: [
      ['van_tong', 'Trung Châu · Sảnh Vạn Tông', 'quang_truong', [[N, 'Hội Vạn Tông quy tụ mười hai Thánh Địa. Đây không phải lôi đài Lạc Hà năm xưa; vị trí trong mười suất đầu quyết định đường vào Thần Mộ.'],
        [KIEM, 'Đội ta có suất vào rồi. Thu kiếm đi, không cần thách nốt mọi Nguyên Anh ở Trung Châu.'],
        [MOC, 'Ta ghi Hàn Liên vào mục đích chuyến đi nhé? Cả đội phải biết vì sao ta chọn đường ấy.'], [P, 'Nếu rút, người đầu giữ lối tới khi người cuối ra. Ta cũng vậy.']],
      [
        ['A', 'Ghi giao ước cứu người trước chia chiến lợi phẩm.', [[KIEM, 'Ký ở đây? Được. Kiếm ta mở cửa, ai chậm thì ta giữ cửa cho.']], [f('ng_than_an', 3)]],
        ['B', 'Thống nhất giới hạn mỗi người có thể đảm nhận.', [[MOC, 'Một lượt chuông thôi. Hết lượt phải thay ta, hoa còn trên bệ cũng phải thay.']], [f('ng_an_nhan', 3)]],
        ['C', 'Đề nghị công khai đường về với các đội cùng vào.', [[N, 'Hai đội nhận bản đường rút và trả lại dấu vùng đổ vỡ họ đã thấy.']], [f('ng_dao_tam', 2)]]
      ]],
      ['than_mo', 'Thần Mộ · Trận gương vỡ', 'dai_dien', [[N, 'Không gian Thần Mộ sụp từng mảng. Bóng phân thân chặn lối mang đúng binh khí và những lời ngươi vừa nói.'],
        [KIEM, 'Đổi chỗ. Nó học được kiếm của ngươi, chưa biết nhường đường cho kiếm của ta.'],
        [MOC, 'Bệ giữa! Lấy một gốc, giữ cả rễ. Đừng đụng các mầm kia, mạch lạnh đang nhờ chúng chống đỡ.'], [P, 'Không kịp thì bỏ trang công pháp bên trái. Ta không quay lại lấy nó.']],
      [
        ['A', 'Đổi vị trí với đồng đội để vượt phân thân.', [[KIEM, 'Nó lặp đòn rồi. Giữa trống, ngươi qua! Trái để ta.']], [f('ng_than_an', 2)]],
        ['B', 'Bỏ gian cổ vật, ưu tiên rễ Hàn Liên và người.', [[MOC, 'Rễ còn nguyên. Còn công pháp, sao trang chỉ đường là đủ. Ngươi định vác cả bệ đá ra sao?']], [f('ng_tinh_tham', 3)]],
        ['C', 'Gọi đội bên cạnh cùng mở đường rút.', [[N, 'Đội từng nhận bản đường về kéo dây qua khe. Thêm người giữ được cửa, không ai phải đứng làm cột trận.']], [f('ng_dao_tam', 2)]]
      ]],
      ['han_lien', 'Trung Châu · Trạm hồi sức', 'duoc_vien', [[N, 'Cửu Diệp Hàn Liên được đặt cạnh Dưỡng Hồn Ngọc. Một vệt sáng đáp lại tiếng gọi, rồi ngừng ở lớp niêm ngoài.'],
        [MOC, 'Dược liệu đủ rồi, đừng vội bày trận. Hóa Thần Kiếp ngươi vẫn phải tự vượt trên đạo lộ đã chọn.'],
        [KIEM, 'Ba Ma Tôn đã lui. Liên minh cắt được hậu cần; ta giữ cửa tây, hai cửa kia có đội khác.'],
        [P, 'Vậy gửi đủ tên các đội. Cả bản tổn thất nữa, đừng chỉ gửi chiến báo thắng.']],
      [
        ['A', 'Gửi tên người hộ trận cùng bản báo về Lạc Hà.', [[MOC, 'Ta gửi báo cáo y vụ trước. Về rồi ghé thăm người còn sống nữa, họ vẫn hỏi tin ngươi.']], [f('ng_han_lien', 1)]],
        ['B', 'Ở lại đủ phiên chăm sóc rồi lên đường tu luyện.', [[KIEM, 'Phiên sau ta trực. Đi nghỉ. Lên đường còn phải gặp kiếp vân.']], [f('ng_han_lien', 1), f('ng_than_an', 2)]]
      ]]
    ]
  },
  [EXTRA[3]]: {
    name: 'Ngọc Tiêu · Người trở về', realm: [4, 1], loc: 'loc_lac_ha_son_mon', order: 80, when: done(Q[6]),
    summary: 'Dựng trận hồi sinh ở Lạc Hà, nghe lựa chọn của Tiêu Ngọc rồi trở về gặp người thân.',
    stages: [
      ['sinh_co', 'Lạc Hà · Viện dưỡng hồn', 'duoc_vien', [[N, 'Những bản ghi Thương Khung, Thần Mộ và chuyến Hư Không đã được các bên đối chiếu. Tô Mộc Thanh đặt Hàn Ngọc Tủy cùng Hàn Liên vào Cửu Chuyển Sinh Cơ.'],
        [MOC, 'Đợi đã, kiểm dấu kết anh trước. Còn huyết sát thì xử lý ngoài trận, đừng đem vào lúc nối hồn.'],
        [KIEM, 'Ta ở ngoài viện. Người nhà biết tình trạng rồi, ngươi cứ lo trong này.'],
        [P, 'Ngọc nhận trận rồi cũng phải đợi nàng. Nàng bảo dừng thì dừng ngay.']],
      [
        ['A', 'Giữ mạch sinh cơ, chờ lời đáp từ ngọc.', [[NGOC, 'Ta nghe rồi... Để ta thấy lối đã. Đừng kéo!']], [f('ng_ma_anh', -1), f('ng_tieu_tinh', 1)]],
        ['B', 'Gọi tên từng người đang đợi ngoài viện.', [[NGOC, 'Song thân còn đó không? Ta muốn nghe tiếng họ trước.']], [f('ng_ma_anh', -1), f('ng_tieu_tinh', 1), f('ng_tinh_tham', 2)]],
        ['C', 'Để Mộc Thanh giải thích pháp trận cho nàng.', [[MOC, 'Lối về mở rồi. Thân thể còn yếu, có chuyện ngươi sẽ chưa nhớ được. Ngươi có muốn ta tiếp tục không?']], [f('ng_ma_anh', -1), f('ng_tieu_tinh', 1)]]
      ]],
      ['tinh_lai', 'Lạc Hà · Hiên viện', 'duoc_vien', [[N, 'Tiêu Ngọc tỉnh khi trời chưa sáng. Nàng thử đặt chân xuống, rồi tự ngồi lại khi đầu gối không chịu sức.'],
        [NGOC, 'Khoan đỡ... Để ta thử chỗ nào còn đau. Đoàn người ở hẻm núi ra đủ không?'],
        [P, 'Đoàn ấy ra đủ. Những người khác... có tên trong bản ghi. Khi ngươi muốn nghe, ta kể.'],
        [NGOC, 'Vậy gặp song thân trước. Chân truyền hay Cổ Hoàng để hôm khác. Lời khai của ta, ta phải tự viết.']],
      [
        ['A', 'Mời song thân nàng vào, ở ngoài hiên chờ.', [[NGOC, 'Được. Lát vào kể cả chuyện nhà ngươi nữa nhé. Ta vắng lâu quá rồi.']], [f('ng_tinh_tham', 3)]],
        ['B', 'Hỏi nàng muốn ai ở cạnh khi gặp lại gia đình.', [[NGOC, 'Song thân, Mộc Thanh, rồi ngươi. Kiếm tiền bối... ngoài hiên còn trà chứ?']], [f('ng_than_an', 2)]],
        ['C', 'Đặt bản ghi cạnh giường để nàng đọc khi đủ sức.', [[NGOC, 'Chỗ ta trái lệnh, giữ nguyên. Ta đã tự chọn mở cửa ấy, không phải chỉ tình cờ gặp nạn.']], [f('ng_dao_tam', 2)]]
      ]],
      ['cua_nha', 'Đường về · Hai cánh cửa', 'chan_nui', [[N, 'Sau những ngày dưỡng sức, Tiêu Ngọc tự chọn buổi về nhà. Nàng mang tiêu, không mang lễ phục chân truyền.'],
        [NGOC, 'Ta từng bảo ngươi đợi, rồi ngươi đợi ta bao năm. Sau này có việc thì cứ đi, nhớ báo nhau một tiếng là được.'],
        [P, 'Ta về mở cửa cho song thân đã. Chuyến sau... để khi cả hai đều có thể chọn rồi bàn.'],
        [NGOC, 'Ừ. Ta còn phải sửa sổ người mất tích ở Lạc Hà. Xong rồi mới tính chuyện đi xa.']],
      [
        ['A', 'Về gặp người thân, hẹn một chuyến đi cả hai cùng chọn.', [[N, 'Cánh cửa cũ mở từ trong. Lần này câu đầu tiên không hỏi cảnh giới, chỉ hỏi đã ăn gì chưa.']], [f('ng_hoi_sinh_xong', 1)]],
        ['B', 'Ở lại giúp sửa sổ rồi cùng về hai nhà.', [[NGOC, 'Khoan gấp sổ, còn tên này nữa. Người sống nhận lại tên, người mất phải báo tới nhà... Ghi xong rồi cùng về.']], [f('ng_hoi_sinh_xong', 1), f('ng_dao_tam', 2)]]
      ]]
    ]
  }
};

function apply(data) {
  const { QUESTS: quests, STAGES: stages } = data;
  /* Chỉ dùng địa điểm ở zone có thể tới trong cảnh giới yêu cầu. */
  data.LOCS.loc_lac_ha_son_mon = { name: 'Lạc Hà Sơn Môn', zone: 1,
    desc: 'Tông môn nơi ngươi từng học đạo, nay mở cửa tiếp đệ tử và khách tu của ba thế lực bảo trợ.',
    rumors: ['Bàn y vụ giữ hai bản danh sách dự hội. Có tên ở bản này mà không có ở bản kia.', 'Cổng nam có đường xuống Huyết Sát Lâm; người nhận thua vẫn được xin y sư giúp đỡ.'] };
  data.LOCS.loc_trung_chau_hoi = { name: 'Trung Châu Hội Quán', zone: 3,
    desc: 'Trạm của các đoàn dự Đại Hội Vạn Tông, nơi lưu giao ước vào Thần Mộ và danh sách người trở về.',
    rumors: ['Mười suất đầu được vào Thần Mộ, không phải mười người mạnh nhất thiên hạ.', 'Một bản đường rút có thể cứu cả đội bên cạnh nếu người giữ nó chịu đưa ra.'] };
  const names = ['Tạp dịch · Dấu xe bên khe', 'Cổ Độc · Lô thuốc không người nhận', 'Quy Tức · Bản đồ U Lâm',
    'Đại Hội · Lôi đài Lạc Hà', 'Ngọc vỡ · Lối ra hẻm núi', 'Phá trận · Nợ người trong điện', 'Hư Không · Đường về của người sống'];
  const summaries = ['Diệp Lăng chặn cầu, Tiêu Ngọc giữ sổ; dưới khe thuốc có người đang đợi được tìm thấy.',
    'Gặp lại Trần Bình, so phiếu xe và thử thuốc để lần dấu Cổ Độc Phong.',
    'Tra phiên cổ vật ở trạm Vạn Bảo, giải bẫy U Lâm và giữ bản đối chiếu Quy Tức.',
    'Dự hội Lạc Hà với tư cách đệ tử cũ hoặc khách tu; kết quả lôi đài không khóa đường điều tra.',
    'Cứu đoàn người Tiêu Ngọc đưa khỏi Cổ Độc Phong, giữ mảnh hồn và công khai huyết cổ.',
    'Cùng đồng minh phá trận Cổ Hoàng; cứu, cách ly hoặc hạ sát vật chủ đều có người làm chứng.',
    'Sau Hóa Thần Kiếp, khép đường Hư Không, đối chất Thẩm Mặc và chuẩn bị đón người trở về.'];
  const realms = [[0, 1], [0, 4], [0, 6], [1, 1], [1, 7], [3, 1], [4, 1]];
  const locations = ['loc_bach_thao_linh', 'loc_dan_dinh_thanh', 'loc_dan_dinh_thanh', 'loc_lac_ha_son_mon', 'loc_lac_ha_son_mon', 'loc_thanh_van_son_mon', 'loc_vong_hu_nhai'];
  for (let i = 0; i < Q.length; i++) {
    const q = quests[Q[i]];
    Object.assign(q, { canonicalId: CANON[i], name: names[i], summary: summaries[i], hint: summaries[i],
      realm: realms[i], loc: locations[i], zone: data.LOCS[locations[i]].zone, order: [10, 20, 30, 40, 50, 60, 70][i],
      when: i === 0 ? null : done(i === 5 ? EXTRA[1] : i === 6 ? EXTRA[2] : Q[i - 1]) });
  }
  for (const [id, [rows, choices]] of Object.entries(copy)) {
    const st = stages[id];
    st.lines = lines(rows);
    delete st.recalls;
    st.place = id.startsWith('mq_04') ? 'Lạc Hà · Đại Hội Tông Môn' : id.startsWith('mq_05') ? 'Lạc Hà · Hẻm núi Cổ Độc Phong' : st.place;
    for (const c of st.choices) {
      if (!choices[c.id]) throw Error('Thiếu văn bản canon: ' + id + '/' + c.id);
      [c.text, c.react] = [choices[c.id][0], lines(choices[c.id][1])];
      /* Loại lần áp trước để build nhiều lần không nhân chỉ số. */
      c.fx = c.fx.filter(x => !x.key.startsWith('ng_'));
    }
  }
  /* Đường và tên cảnh mới; giữ nguyên khóa/goto cũ. */
  for (const id of ['mq_03_s1', 'mq_03_thu_tay', 'mq_03_tien_cong', 'mq_03_cua_bep', 'mq_03_s2', 'mq_03_ngoai_cong'])
    stages[id].place = id === 'mq_03_s2' ? 'U Lâm Cổ Cốc · Lối bảo trì' : 'Đan Đỉnh · Trạm Vạn Bảo';
  const add = (id, option, ...effects) => stages[id].choices.find(c => c.id === option).fx.push(...effects);
  // Chấm theo hành động, không theo vị trí A/B/C. Đường giúp người trước hội đủ chạm mốc ân 60.
  const actions = {
    mq_01_s1: { A: { dao_tam: 2, than_an: 8 }, B: { an_nhan: 2 }, C: { an_nhan: 2 } },
    mq_01_duoc_dong: { A: { than_an: 5, tinh_tham: 2 }, B: { than_an: 3, an_nhan: 2 } },
    mq_01_lac_duong: { A: { than_an: 4, dao_tam: 1 }, B: { than_an: 2, an_nhan: 2 } },
    mq_01_ao_do: { A: { an_nhan: 2 }, B: { than_an: 3 } },
    mq_01_s2: { A: { than_an: 5, dao_tam: 2 }, B: { sat_phat: 2, dao_tam: -1 }, C: { an_nhan: 3 } },
    mq_01_quan_tra: { A: { than_an: 4 }, B: { an_nhan: 2 } },
    mq_02_s1: { A: { than_an: 4, an_nhan: 1 }, B: { an_nhan: 3 }, C: { an_nhan: 2 } },
    mq_02_so_hang: { A: { than_an: 2 }, B: { dao_tam: 2 } },
    mq_02_s2: { A: { than_an: 2 }, B: { than_an: 4 }, C: { an_nhan: 2 } },
    mq_02_hop_niem: { A: { than_an: 2 }, B: { dao_tam: 2 } },
    mq_03_s1: { A: { than_an: 3 }, B: { an_nhan: 2 }, C: { an_nhan: 3 } },
    mq_03_thu_tay: { A: { than_an: 2 }, B: { an_nhan: 2 } },
    mq_03_s2: { A: { than_an: 5, dao_tam: 2 }, B: { sat_phat: 3 }, C: { than_an: 4 } },
    mq_03_ngoai_cong: { A: { dao_tam: 1 }, B: { than_an: 3 } },
    mq_04_re_cay: { A: { than_an: 2 }, B: { than_an: 2 } },
    mq_04_s2: { A: { than_an: 3 }, B: { an_nhan: 2 }, C: { dao_tam: 2 } },
    mq_05_s1: { A: { than_an: 5 }, B: { than_an: 3, an_nhan: 2 } },
    mq_06_s1: { A: { dao_tam: 3, than_an: 3 }, C: { an_nhan: 3 } },
    mq_06_s2: { A: { dao_tam: 2 }, B: { an_nhan: 2 }, C: { than_an: 3 } },
    mq_07_s1: { A: { than_an: 3 }, C: { an_nhan: 3 } }
  };
  for (const [id, options] of Object.entries(actions)) for (const [option, stats] of Object.entries(options))
    add(id, option, ...Object.entries(stats).map(([key, delta]) => f('ng_' + key, delta)));
  add('mq_04_s1', 'A', f('ng_dai_hoi_thang'), f('ng_than_an', 20));
  add('mq_04_s1', 'B', f('ng_dai_hoi_thua'));
  add('mq_04_s1', 'C', f('ng_dai_hoi_thang'), f('ng_sat_phat', 3));
  add('mq_05_s1', 'C', f('ng_dao_tam', -8), f('ng_sat_phat', 10));
  add('mq_05_s2', 'A', f('ng_tieu_hon'));
  add('mq_05_s2', 'B', f('ng_tieu_hon'));
  add('mq_05_s2', 'C', f('ng_tieu_hon'), f('ng_dao_tam', -8));
  add('mq_06_s1', 'B', f('ng_sat_phat', 8), f('ng_dao_tam', -6));
  add('mq_07_s1', 'B', f('ng_dao_tam', -6));
  /* Các ký ức có thứ tự: điều tổn thương được gọi trước điều thân thiết. */
  stages.mq_04_s1.recalls = [recall(done(Q[2]), [[NGOC, 'Sổ U Lâm ta cất riêng rồi. Giờ xem sổ y vụ có khớp không.']])];
  stages.mq_04_s2.recalls = [recall(pick('mq_04_s1', 'B'), [[NGOC, 'Phu cáng ở Huyết Sát Lâm khai đúng tên trên phiếu thuốc. Ta ghi tên họ cạnh dòng nhận thua của ngươi nhé?']]),
    recall(pick('mq_04_s1', 'A'), [[MAC, 'Tên người thắng đã ghi rồi. Giờ mở sổ ra, xét chuyện người mất tích.']]),
    recall(pick('mq_04_s1', 'C'), [[MAC, 'Chỗ này ghi kết quả; bên dưới ghi góc hộ đài bị vỡ. Tiểu hữu xem đủ chưa?']])];
  stages.mq_05_s1.recalls = [recall(pick('mq_04_s1', 'B'), [[NGOC, 'Người ngươi cứu ở Huyết Sát Lâm báo chốt cửa nam. Nhờ hắn, nhóm đầu mới ra được.']]),
    recall(pick('mq_04_s1', 'A'), [[NGOC, 'Diệp Lăng thua xong bị gọi về Cổ Độc Phong. Ta lần theo phiếu y vụ... Người bị giữ ở ngay dưới đó.']])];
  stages.mq_05_s2.recalls = [recall({ var: 'ng_than_an', min: 60 }, [[N, 'Tín vật tông chủ đáp lời gọi. Người tiếp viện giữ cửa phía trên, chặn Cổ Hoàng trước khi hắn xuống suối.']]),
    recall({ var: 'ng_than_an', max: 59 }, [[N, 'Không có tín vật gọi tiếp viện. Hách Liên Như đốt dây chốt, khóa cửa sau khi đoàn cuối ra suối; Cổ Hoàng phải vòng đường khác.']])];
  stages.mq_06_s2.recalls = [recall(pick('mq_06_s1', 'B'), [[VAN, 'Lời khai về Hoàng Phong Tử ta đã nộp. Dù phá được trận, ta cũng không rút lại.']]),
    recall(pick('mq_06_s1', 'A'), [[HOANG, 'Lão phu ký được. Đưa bút đây, đừng vội cúi đầu tạ ơn.']]),
    recall(pick('mq_06_s1', 'C'), [[THAM, 'Chưa mở trận thất. Hoàng Phong Tử vẫn bên trong; mỗi phiên đều có y sư kiểm độc.']])];
  stages.mq_07_s1.recalls = [recall(pick('mq_06_s1', 'B'), [[VAN, 'Ta tới giữ người trong trận. Chuyện riêng không còn gì để nói; Hoàng Phong Tử, ta vẫn nhớ.']]),
    recall(done('hq_40_den_ben_doi'), [[NHU, 'Đèn bến đò còn người giữ. Trở về cũng phải đếm đủ như hôm ra hẻm núi.']]),
    recall(pick('mq_06_s1', 'A'), [[VAN, 'Trong điện giữ được người, ở đây cũng thế. Đổi nhịp nhớ gọi ta!']])];

  for (const [qid, q] of Object.entries(extra)) {
    const ids = q.stages.map(([suffix]) => qid + '_' + suffix);
    quests[qid] = { name: q.name, canonicalId: qid, kind: 'main', realm: q.realm, loc: q.loc, zone: data.LOCS[q.loc].zone,
      order: q.order, when: q.when, hint: q.summary, summary: q.summary, reward: { stone: 0 }, first: ids[0], stages: ids, sub: null };
    q.stages.forEach(([suffix, place, bg, rows, choices], i) => {
      stages[ids[i]] = { quest: qid, place, bg, lines: lines(rows), choices: choices.map(([id, text, react, fx]) => ({
        id, text, react: lines(react), fx: structuredClone(fx), goto: ids[i + 1] || END
      })) };
    });
  }
  stages.q_main_tam_ma_so_tam_doi_chieu.recalls = [recall({ flag: 'ng_ma_anh' }, [[MOC, 'Dấu Ma Anh rồi. Thở chậm lại. Ta giữ cửa, ngươi còn nghe được thì ta còn chỉ cách Đoạn Ma.']]),
    recall({ flag: 'ng_thanh_lien' }, [[MOC, 'Thanh Liên đã ổn. Ngươi nghe rõ ta hỏi gì chứ? Tốt. Lần sau làm sai cũng phải nghe cho rõ như vậy.']])];
  stages.q_main_ngoc_tieu_tai_sinh_sinh_co.recalls = [recall({ flag: 'ng_ma_anh' }, [[MOC, 'Pháp đồ Đoạn Ma đây rồi? Tốt, ra ngoài viện cùng ta thanh tẩy trước đã.']])];
  data.CANON = { version: 2, title: 'Ngọc Giản Truyền Thừa', source: 'docs/thiet_ke_cot_truyen_tu_tien.md',
    statDefaults: DEFAULTS, flags: ['ng_dai_hoi_thang', 'ng_dai_hoi_thua', 'ng_tieu_hon', 'ng_duong_hon', 'ng_ma_anh', 'ng_thanh_lien', 'ng_da_tay_ma', 'ng_co_phap_do', 'ng_han_lien', 'ng_tieu_tinh', 'ng_hoi_sinh_xong'],
    scope: 'quest-dialogue', congressRuntime: false, legacyMain: Object.fromEntries(Q.map((id, i) => [id, CANON[i]])) };
  /* CanonicalId cho mọi nhiệm vụ đã giao: chỉ là metadata, save vẫn dùng khóa cũ. */
  for (const [id, q] of Object.entries(quests)) q.canonicalId ||= 'q_' + ({ main: 'main', side: 'side', hidden: 'hid' }[q.kind]) + '_' + id.replace(/^(?:mq|sq|hq)_/, '');
}

module.exports = { apply, DEFAULTS, Q, EXTRA, CANON };
