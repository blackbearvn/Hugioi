/* Các nhánh và truyện nối tiếp Hạ Giới. Được bộ sinh ghép sau lớp văn bản. */
'use strict';
const N = 'narrator', P = 'player';
const VAN = 'Tô Vân Hân', TRAN = 'Trần Mặc Tiêu', HOANG = 'Hoàng Phong Tử';
const DUOC = 'Lục Dược Trần', BACH = 'Bạch Vô Thường', TA = 'Tạ Phù Sinh';
const MAC = 'Mạc Trường Canh', NHU = 'Hách Liên Như', COT = 'Hách Liên Cốt';
const THAM = 'Thẩm Thanh Xuyên', MOC = 'Thẩm Mặc', TRIEU = 'Triệu Thiết Sơn';
const END = 'END_GAME';
const Q = [
  'mq_01_hon_dang_bach_thao', 'mq_02_lo_thuoc_nhiem_ta', 'mq_03_dau_gia_van_bao',
  'mq_04_thanh_moc_thanh_long', 'mq_05_huyet_cot_bach_ho', 'mq_06_chap_phap_thanh_van', 'mq_07_hoa_than_kiep'
];
const lines = rows => rows.map(([who, text]) => ({ who, text }));
const fx = (key, delta = 1) => ({ key, delta });
const choice = (id, text, goto, rows, effects = []) => ({ id, text, goto, react: lines(rows), fx: effects });
const scene = (quest, place, bg, rows, choices) => ({ quest, place, bg, lines: lines(rows), choices });
const remember = (stage, option, rows) => ({ when: { pick: stage, option }, lines: lines(rows) });

const stages = {
  mq_01_duoc_dong: scene(Q[0], 'Bách Thảo Lĩnh · Khe đá', 'duoc_vien', [
    [N, 'Một chiếc giỏ trúc đổ nghiêng nằm sát bụi gai. Tô Vân Hân dừng bước, mũi kiếm hơi hạ xuống rồi cúi người kéo một đứa trẻ đang run rẩy nấp phía sau ra ngoài.'],
    [VAN, 'Đừng sợ, ta không làm hại ngươi đâu. Nào, nhìn ta này... Ngươi có gặp người mặc đạo bào giống ta không?'],
    [N, 'Đứa trẻ mím môi gật đầu, từ trong ngực áo run run đưa ra một đoạn dây buộc tóc đã sờn. Nó thều thào kể người ấy đã dốc sức đẩy mình khỏi khe đá, chỉ kịp dặn một câu: cứ nhằm hướng có nắng mà chạy.'],
    [VAN, 'Lúc ấy... huynh ấy còn đứng được không? Có nói gì với ngươi nữa không?'],
    [N, 'Đứa trẻ không đáp, chỉ nắm lấy vạt tay áo nàng chặt hơn. Tô Vân Hân lặng lẽ quỳ một gối xuống đất, lấy góc khăn lau sạch vệt bùn đen dính trên đầu gối nó. Bàn tay cầm kiếm ban nãy còn lạnh lẽo là thế, giờ lại nhẹ nhàng đến lạ.'],
    [P, 'Để ta đưa nó ra đường lớn tìm người trông coi. Đạo hữu cứ xem xét phía trong trước đi.']
  ], [
    choice('A', 'Đưa đứa trẻ tới đường lớn rồi trở lại giúp tìm người.', 'mq_01_s2', [[N, 'Ra tới trạm nghỉ có mấy người hái thuốc quen mặt, đứa trẻ mới chịu buông tay. Khi ngươi quay lại khe đá, Tô Vân Hân đang đứng lặng dưới chân vách, trong tay cầm một mảnh áo rách.'], [VAN, 'Là áo của đệ ấy... Sáng nay đệ ấy còn nhờ ta vá lại đường chỉ chỗ này. Sao mới chớp mắt đã...']], [fx('da_cuu_duoc_dong')]),
    choice('B', 'Giữ đứa trẻ ở chỗ an toàn, nhờ nó chỉ lại đường chạy.', 'mq_01_s2', [[N, 'Ngươi ngồi xuống ngang tầm đứa trẻ, đưa cho nó một nhánh cây khô để vạch đường trên nền đất ẩm. Đường nét nguệch ngoạc cuối cùng dừng lại ngay trước vách đá nứt toác.'], [VAN, 'Ta vào trong xem sao. Hai người ở yên đây, có động tĩnh gì lập tức hô lên.']], [fx('biet_loi_khe_bac')])
  ]),
  mq_01_lac_duong: scene(Q[0], 'Bách Thảo Lĩnh · Lối cũ', 'duong_nui', [
    [N, 'Ngươi men theo bụi rậm vòng vo hồi lâu, ngẩng đầu lên lại thấy chính tấm bia đá lúc nãy. Trần Mặc Tiêu đang ngồi chễm chệ trên đó, thong thả gỡ từng cái gai nhọn mắc vào ống quần.'],
    [TRAN, 'Ha ha! Chạy cũng nhanh đấy chứ. Đi thêm một vòng nữa, e rằng hai ta thuộc lòng từng gốc cây ngọn cỏ ở đây mất thôi.'],
    [P, 'Ngươi cũng không tìm thấy lối ra sao?'],
    [TRAN, 'Ta biết đường ra chứ! Có điều ngoài cửa đang có vị tiên tử cầm kiếm đứng đợi. Chậc, ta đâu có muốn vừa ló mặt đã bị hỏi thăm bằng kiếm khí.'],
    [N, 'Tô Vân Hân rảo bước tới gần. Nàng không còn rút kiếm nữa, chỉ lặng lẽ chìa ra một chiếc hài trẻ con lấm đầy bùn đen.'],
    [VAN, 'Trong khe vẫn còn người sống! Ngươi thật sự định bỏ mặc họ rồi đi sao?']
  ], [
    choice('A', 'Thừa nhận vừa muốn bỏ đi, quay lại tìm người cùng nàng.', 'mq_01_s2', [[P, 'Nói thật, ta cũng không muốn tự chuốc họa vào thân. Nhưng đã biết bên trong còn người mắc kẹt, quay lưng bỏ đi thì lòng ta không yên. Ta sẽ cùng đạo hữu vào tìm.'], [VAN, 'Vậy theo sát phía sau ta. Lần này chớ có tự ý tách đường nữa.']], [fx('da_quay_lai_khe_da')]),
    choice('B', 'Chỉ rõ lối đã đi qua, giữ khoảng cách để quan sát.', 'mq_01_s2', [[N, 'Ngươi chỉ về khoảng rừng rậm chưa hề có dấu chân người. Trần Mặc Tiêu rút dao găm khắc một dấu nhỏ lên thân cây rồi lững thững đi sau cùng.'], [TRAN, 'Ta trông chừng lối về cho hai vị. Hôm nay ngắm tấm bia đá này hai lượt là quá đủ rồi.']], [fx('biet_loi_khe_bac')])
  ]),
  mq_01_ao_do: scene(Q[0], 'Bách Thảo Lĩnh · Cửa khe', 'duong_nui', [
    [N, 'Vệt đỏ mắc trên cành cây khô hóa ra chỉ là một mảnh vải buộc giỏ thuốc. Ngươi đưa tay gỡ xuống, đầu mũi thoang thoảng ngửi thấy mùi dược thảo quen thuộc.'],
    [P, 'Ta nhìn nhầm rồi. Nơi đây tuyệt nhiên không có bóng áo đỏ nào cả.'],
    [VAN, 'Ngươi chắc chắn chứ?'],
    [P, 'Giờ thì chắc. Thứ lỗi, suýt chút nữa đã dẫn đạo hữu đi lạc hướng.'],
    [TRAN, 'Vải này của Đan Đỉnh Thành. Đám phu gánh thuốc hay buộc thế để lúc giao nhận khỏi lẫn lộn hàng hóa.'],
    [VAN, 'Giữ kỹ lại. Đã có kẻ chở dược liệu đi ngang qua khe đá trước khi chúng ta tới.']
  ], [
    choice('A', 'Giữ mảnh vải, lần dấu bánh xe tới vách nứt.', 'mq_01_s2', [[N, 'Vết bánh xe hằn sâu rồi đột ngột biến mất ngay chỗ nền đất vừa bị xới tung. Phía trên vách, thứ bùn đen lạnh lẽo vẫn đang chậm rãi rỉ ra qua từng kẽ đá.'], [VAN, 'Chỗ này mới có người dọn dẹp dấu vết. Sư đệ ta hẳn đã tới sau bọn chúng một bước.']], [fx('giu_vai_duoc_lieu')]),
    choice('B', 'Nhờ Trần Mặc Tiêu hỏi đám gánh thuốc, cùng Tô Vân Hân vào khe.', 'mq_01_s2', [[TRAN, 'Để ta đi dò hỏi, nhưng chớ bảo ta là kẻ đi cùng hai vị. Đám buôn thuốc vừa thấy kiếm tu Thanh Vân là câm như hến ngay.'], [P, 'Được. Gặp lại ở quán trà ngoài đường lớn.']], [fx('nho_mac_tieu_hoi_thuoc')])
  ]),
  mq_01_quan_tra: scene(Q[0], 'Bách Thảo Lĩnh · Quán ven đường', 'phuong_thi', [
    [N, 'Chén trà trước mặt Tô Vân Hân đã nguội ngắt từ lâu. Nàng đặt mảnh áo của sư đệ lên đầu gối, đưa tay gấp đi gấp lại mấy lượt mà các nếp vải vẫn cứ xô lệch.'],
    [TRAN, 'Đám phu gánh thuốc kia đi hướng Đan Đỉnh Thành. Nghe bảo chủ hàng trả thêm gấp đôi lộ phí, ép bọn họ phải đi xuyên qua khe đá từ lúc trời còn tối mịt.'],
    [P, 'Có kẻ nào nhớ rõ diện mạo người thuê chuyến ấy không?'],
    [TRAN, 'Mặt mũi thì giấu kỹ, nhưng có người nhớ được dấu triện trên hộp gỗ. Lục Dược Trần ở lò số ba đang chờ chính lô hàng ấy đấy.'],
    [VAN, 'Ta phải hộ tống thi thể sư đệ về núi trước. Việc bên lò thuốc…'],
    [P, 'Để ta đi dò hỏi. Có manh mối gì sẽ lập tức truyền tin cho đạo hữu.'],
    [VAN, 'Đa tạ. Nếu có kẻ nào đột ngột tìm ngươi hỏi chuyện khe đá, chớ dại mà đi gặp một mình.']
  ], [
    choice('A', 'Nhận lời truyền tin, giao cho nàng bản chép về thứ bùn đen.', END, [[N, 'Nàng cất tờ giấy chép cùng mảnh áo rách vào ngực, lần này động tác gấp vải dứt khoát hơn hẳn.'], [VAN, 'Ta nhớ rồi. Tới sơn môn, cứ hỏi tên Tô Vân Hân là sẽ tìm được ta.']], [fx('hen_bao_tin_van_han')]),
    choice('B', 'Hỏi rõ đường tới Đan Đỉnh Thành rồi lên đường.', END, [[TRAN, 'Qua cầu đá là thấy, lò số ba nằm cuối phố phía đông. Đừng la cà mấy sạp hàng ngoài cổng, cứ tìm thẳng Lục tiền bối mà hỏi.'], [P, 'Ta nhớ kỹ rồi. Ở đây có ai quay lại hỏi chuyện hôm nay thì nhớ báo cho ta một tiếng.']], [fx('biet_dau_lo_ba')])
  ]),
  mq_02_so_hang: scene(Q[1], 'Đan Đỉnh Thành · Kho lò số ba', 'phuong_thi', [
    [N, 'Bạch Vô Thường ôm ba cuốn sổ dày cộp chạy tới, đặt phịch lên mặt bàn rồi vội đưa tay giữ lấy cuốn trên cùng đang trực trượt xuống.'],
    [BACH, 'Cuốn này ghi tiền bạc, cuốn kia ghi số hàng. Cuốn còn lại… để tiểu nhân lật xem lại đã.'],
    [P, 'Ngươi tự tay ghi chép mà cũng chẳng nhớ nổi sao?'],
    [BACH, 'Ghi vào sổ sách rồi thì cần gì phải nhớ cho nhọc đầu nữa, đạo hữu.'],
    [N, 'Giữa hai trang giấy dính chặt nhau lộ ra một dấu triện nhận hàng. Ngày tháng ghi trên đó lại sớm hơn thời điểm thương đội thực sự tiến vào thành đúng một ngày.'],
    [DUOC, 'Mở cổng kho trước khi hàng kịp tới. Hiển nhiên có kẻ đã biết trước lịch trình chuyến này.']
  ], [
    choice('A', 'Chép cả dấu nhận lẫn ngày giờ, giữ sổ ở nguyên chỗ cũ.', 'mq_02_s2', [[N, 'Ngươi cẩn thận in dập lại dấu triện, cố ý chừa nguyên vệt mực bị nhòe để không đánh rắn động cỏ.'], [DUOC, 'Để lão phu cho người âm thầm giữ kho. Chưa rõ kẻ nào thông đồng với bên ngoài, chớ nên gọi cả đám tới tra hỏi cùng lúc.']], [fx('co_ban_sao_so_hang')]),
    choice('B', 'Hỏi riêng kẻ giữ kho, so xét với sổ.', 'mq_02_s2', [[N, 'Kẻ trông kho nhớ mang máng hôm ấy có một tấm lệnh bài đưa tới trước chuyến xe, truyền lệnh cứ ký nhận trước dù hàng vẫn chưa vào cửa.'], [P, 'Lệnh bài ấy lại chẳng khắc danh tính. Có kẻ cố tình sắp đặt để mọi việc trông như lệ thường.']], [fx('co_loi_khai_thu_kho')])
  ]),
  mq_02_nguoi_mua: scene(Q[1], 'Đan Đỉnh Thành · Ngõ sau chợ', 'phuong_thi', [
    [N, 'Kẻ mua sâm vừa đếm đủ linh thạch trao tay đã vội quấn lớp sáp đen bọc kín miệng hộp, ngay cả hàng bên trong cũng chẳng buồn mở ra xem.'],
    [P, 'Ngươi mua thứ dược liệu nhiễm tà này về làm gì?'],
    ['Người mua thuốc', 'Tại hạ chỉ mua hộ người khác. Đến giờ giao hàng, đếm đủ số lượng là xong việc.'],
    [P, 'Kẻ nào đứng ra nhận?'],
    [N, 'Hắn liếc nhìn túi linh thạch trong tay ngươi, rồi lại đưa mắt ra phía cuối con ngõ tối. Tiếng bánh xe chở hàng đang lộc cộc tiến lại gần.'],
    ['Người mua thuốc', 'Đạo hữu đã nhận linh thạch rồi. Chớ nên hỏi nhiều làm gì cho rước họa.']
  ], [
    choice('A', 'Tránh sang bên, xem ai tới nhận hộp sâm.', 'mq_02_s2', [[N, 'Một bàn tay đeo nhẫn bạc thò ra đón lấy chiếc hộp từ sau tấm rèm xe. Trên càng xe gỗ thấp thoáng khắc dấu nửa đồng tiền của Vạn Bảo.'], [P, 'Kẻ nhận hàng giấu mặt rất kỹ, nhưng cỗ xe thì chẳng giấu nổi.']], [fx('nhan_ra_xe_nhan_bac')]),
    choice('B', 'Ép hắn khai nơi giao hàng rồi rút khỏi chợ.', 'mq_02_s2', [[N, 'Bị ngươi chặn cứng lối đi, hắn chỉ kịp buột miệng khai ra tên kho hàng phía tây Vạn Bảo Thành trước khi lách mình biến mất vào đám đông.'], [P, 'Một tòa kho hàng không hề ghi trong sổ sách. Cứ bắt đầu dò từ chỗ đó.']], [fx('biet_kho_phia_tay')])
  ]),
  mq_02_ngan_cham: scene(Q[1], 'Đan Đỉnh Thành · Bàn phân dược', 'duoc_vien', [
    [BACH, 'Cầm ngân châm ở đầu này này. Đâm thẳng vào lõi sâm, chớ để dịch dính lên tay.'],
    [N, 'Đầu ngân châm lập tức lạnh toát đi rồi ngưng tụ lại một giọt dịch đen kịt. Bạch Vô Thường vội vàng kéo ghế lùi tít ra phía sau.'],
    [P, 'Ngươi ngồi xa đến thế làm gì?'],
    [BACH, 'Để đạo hữu có chỗ rộng rãi mà ra tay thử nghiệm chứ sao.'],
    [DUOC, 'Kéo ghế lại gần đây. Ghi rõ màu sắc, mùi vị, cả thời gian giọt dịch đen ngưng tụ lại.'],
    [N, 'Bên dưới lớp cặn bám, một vết niêm phong cũ kỹ dần hiện lên trên lớp vỏ sâm, hệt như hình nửa đồng tiền.']
  ], [
    choice('A', 'Ghi lại cách thử, mang mẫu niêm tới Vạn Bảo so xét.', 'mq_02_s2', [[P, 'Dẫu chúng có đổi lớp sáp bọc ngoài, vẫn có cách thử ra lõi bên trong. Ta mang theo ít ngân châm phòng thân.'], [DUOC, 'Cầm thêm vài chiếc bình rỗng. Tới đó thu lấy mẫu vật mới, chớ trộn lẫn với mẫu trong lò này.']], [fx('biet_thu_duoc_nhiem_ta')]),
    choice('B', 'Nhờ Bạch Vô Thường tìm người từng mua cùng lô.', 'mq_02_s2', [[BACH, 'Có lão bán thuốc đầu chợ cũng ôm một ít lô này. Để tiểu nhân chạy đi hỏi thăm ngay.'], [DUOC, 'Hỏi xong rồi về ngay, chớ có tự tiện ôm thêm hàng về. Tài khố không chịu nổi thêm một phen ngươi “ham của rẻ” nữa đâu.']], [fx('co_nguoi_cung_lo_sam')])
  ]),
  mq_02_hop_niem: scene(Q[1], 'Đan Đỉnh Thành · Cửa lò', 'phuong_thi', [
    [N, 'Lục Dược Trần niêm kín mẫu vật vào hộp ngọc, lòng bàn tay đặt lên nắp hộp hồi lâu mới trao sang tay ngươi.'],
    [DUOC, 'Tới Vạn Bảo Thành thì tìm gặp Tạ Phù Sinh. Cho lão xem dấu triện này trước, rồi hãy mở nắp hộp.'],
    [P, 'Tiền bối tin tưởng con người của vị tiền bối kia sao?'],
    [DUOC, 'Lão phu tin ông ta tiếc cái danh tiếng đã gây dựng mấy chục năm qua. Có kẻ mượn danh thương hội bán thuốc hại người, lão tuyệt đối sẽ chẳng ngồi yên.'],
    [BACH, 'Đạo hữu trở về nhớ ghé báo cho tiểu nhân một câu nhé. Tiểu nhân còn phải liệu xem có nên xuất linh thạch trả cho lô hàng sau không.'],
    [DUOC, 'Đã bảo đình chỉ thu mua rồi cơ mà.'],
    [BACH, 'Dạ vâng. Vậy là khỏi cần xuất linh thạch nữa.']
  ], [
    choice('A', 'Gửi bản chép cho Tô Vân Hân rồi tới Vạn Bảo.', END, [[N, 'Một lá phù truyền âm bay vút khỏi mái lò. Trong đó, ngươi ghi rõ thứ bùn đen ở khe đá đã bắt đầu xuất hiện trong dược liệu.'], [P, 'Cái chết của sư đệ nàng, xem ra vẫn chưa thể khép lại tại đây.']], [fx('da_gui_tin_lo_thuoc')]),
    choice('B', 'Giữ kín mẫu thuốc, chọn đường thương đội vào Vạn Bảo.', END, [[N, 'Ngươi cất hộp ngọc vào lớp hành trang trong cùng, lẫn vào đoàn xe thương đội vừa rời cổng thành. Tuyệt nhiên không ai hay biết ngươi đang mang theo thứ gì.']], [fx('giu_kin_mau_lo_thuoc')])
  ]),
  mq_03_thu_tay: scene(Q[2], 'Vạn Bảo Thành · Thư phòng Lầu Minh', 'tang_thu_cac', [
    [N, 'Tạ Phù Sinh xoay người khóa chặt cửa thư phòng, thuận tay kích hoạt một tầng cấm chế cách âm. Ông đặt hai khối triện đồng cạnh nhau trên mặt bàn; thoạt nhìn hình dáng bên ngoài giống hệt nhau, duy chỉ có một góc viền bị mài mòn lệch đi đôi chút.'],
    [TA, 'Một chiếc đặt tại tổng đà thương hội, một chiếc cất ở kho ngầm. Cả hai đều do chính tay chúng ta thuê người khắc.'],
    [P, 'Vậy chẳng phải kẻ bên ngoài giả mạo dấu triện.'],
    [TA, 'Phải. Đêm mai cứ nhìn xem kẻ nào ngồi cạnh lầu chủ. Hắn chẳng thể một mình tự nhận hàng, tự rao bán, rồi tự thu sạch linh thạch được.'],
    [P, 'Nếu kẻ ấy chính là chấp sự dưới trướng hội chủ thì sao?'],
    [TA, 'Nếu đúng là người của ta, cứ ghi thẳng tên hắn ra. Lão phu sẽ tự mình hỏi tội. Trong thương hội không thể dung túng kẻ ăn cây táo, rào cây sung!']
  ], [
    choice('A', 'Nhận bản dấu triện để tìm người giao nhận tại phiên đấu giá.', 'mq_03_s2', [[N, 'Ngươi gấp kỹ tờ giấy kẹp vào bên trong ngọc bài. Tạ Phù Sinh lặng lẽ rút từ ngăn kéo ra một bản danh sách đệ tử trực thủ buổi tối đưa thêm cho ngươi.']], [fx('co_dau_trien_lau_am')]),
    choice('B', 'Ghi nhớ nét mòn, để giấy lại tránh bị khám thấy.', 'mq_03_s2', [[P, 'Ta không mang giấy theo người, tránh nhỡ bị dò xét lại sinh nghi. Nếu bị gặng hỏi, cứ coi như ta tới ngắm nghía cổ vật.'], [TA, 'Cũng phải. Tầng ba có một cánh cửa nhỏ thông xuống hậu trù, cần rút lui sớm thì cứ dùng lối ấy.']], [fx('biet_cua_sau_thien_co')])
  ]),
  mq_03_tien_cong: scene(Q[2], 'Vạn Bảo Thành · Khách sảnh', 'phuong_thi', [
    [N, 'Túi linh thạch vừa nằm gọn trong tay, Tạ Phù Sinh đã thong thả đẩy tiếp tờ giấy thứ hai sang trước mặt ngươi.'],
    [TA, 'Nhận tiền rồi thì ký nhận vào đây. Đạo hữu hiện đang trọ ở khách điếm nào?'],
    [P, 'Nhận việc tra xét mà cũng phải ghi rõ chỗ trọ sao?'],
    [TA, 'Lão phu hỏi để tiện bề gửi phù truyền tin. Còn nhỡ đạo hữu định cầm linh thạch rồi cao bay xa chạy, ít ra cũng biết đường mà tìm người chứ.'],
    [N, 'Giọng ông ta vẫn bình thản như nước lặng, song đầu ngón tay vẫn đặt hờ trên một góc túi linh thạch chưa chịu buông hẳn.']
  ], [
    choice('A', 'Ký nhận, thỏa thuận sẽ báo những điều đã kiểm chứng.', 'mq_03_s2', [[P, 'Tin chưa rõ thực hư ta sẽ nói thẳng là chưa rõ, tuyệt không bịa đặt cho đủ số linh thạch này.'], [TA, 'Thế mới đáng đồng tiền bát gạo. Lão phu thiếu người dám nói thật, chứ chẳng thiếu kẻ khéo mồm biết kể chuyện.']], [fx('co_khe_uoc_dieu_tra')]),
    choice('B', 'Không ghi nơi trọ, hẹn đưa tin ở quán trà trước Lầu Minh.', 'mq_03_s2', [[N, 'Ngươi đẩy trả lại cây bút lông. Tạ Phù Sinh nhìn ngươi chằm chằm hồi lâu rồi mới chậm rãi thu tay khỏi túi linh thạch.'], [TA, 'Cũng được, lão phu đợi ngươi ở quán trà. Chớ để trà nguội quá ba lượt.']], [fx('hen_quan_lau_minh')])
  ]),
  mq_03_cua_bep: scene(Q[2], 'Vạn Bảo Thành · Hẻm Lầu Thiên Cơ', 'phuong_thi', [
    [N, 'Trần Mặc Tiêu đứng nép trước cửa hậu trù, hai tay ôm khư khư một bó củi khô chẳng rõ nhặt từ xó nào tới.'],
    [TRAN, 'Đạo hữu cứ đường hoàng đi cửa chính. Ta lẻn vào hỏi đám phu khuân hàng xem đêm mai chúng chở những thứ quỷ quái gì vào trong.'],
    [P, 'Có sẵn ngọc bài tầng ba rồi, sao còn phải chui rúc lối hậu trù làm gì?'],
    [TRAN, 'Ngồi chễm chệ trên lầu cao chỉ biết món đồ rao bán giá bao nhiêu. Chui xuống xó này mới dò ra được kẻ nào đòi khiêng nó vào, ai lệnh khiêng nó ra.'],
    [N, 'Hắn khẽ đổi vai ôm bó củi, vô tình để lộ một vết mực bạc mờ trên cổ tay rồi lập tức kéo vạt tay áo che khuất.']
  ], [
    choice('A', 'Hỏi về nét mực trên tay hắn trước khi chia đường.', 'mq_03_s2', [[TRAN, 'Dấu ấn lĩnh thù lao thôi. Bọn chủ hàng sợ đám phu khuân vác gian dối tới lĩnh hai lượt tiền.'], [P, 'Ngươi đang làm việc cho kẻ nào?'], [TRAN, 'Làm cho kẻ chịu xuất linh thạch. Hôm nay là đạo hữu thuê ta, nhớ trả cho sòng phẳng đấy.']], [fx('thay_dau_tay_mac_tieu')]),
    choice('B', 'Nhờ hắn tìm cửa rút, tự lên tầng ba quan sát.', 'mq_03_s2', [[N, 'Trần Mặc Tiêu hất hàm chỉ về cánh cửa gỗ nhỏ cạnh bếp lò, dặn nhỏ ngươi tuyệt đối chớ đụng vào chiếc chuông đồng treo ngay trên khung cửa.'], [TRAN, 'Thứ ấy mà kêu lên một tiếng thì cả lầu đều hay có kẻ lẻn đi. Ta mới lỡ tay thử một lần rồi đấy.']], [fx('biet_cua_sau_thien_co')])
  ]),
  mq_03_ngoai_cong: scene(Q[2], 'Vạn Bảo Thành · Đường ra cổng tây', 'chan_nui', [
    [N, 'Con đường đất ra khỏi thành vẫn còn ướt sũng nước mưa. Từng tốp tu sĩ mua được địa đồ đã tản thành nhiều nhánh, nhưng đích đến cuối cùng đều hướng thẳng về phía tây.'],
    [P, 'Có ngăn được một kẻ cũng chẳng tài nào ngăn hết được đám người này.'],
    [TRAN, 'Ngay ngoài cửa lầu còn có kẻ ngồi chép tay bán lại kìa. Giá rẻ hơn một nửa.'],
    [P, 'Vậy buộc phải tới trước bọn chúng một bước. Ngươi có rành đường vào Thanh Mộc Cốc không?'],
    [TRAN, 'Ta từng đi bán dược liệu ở khu vực ngoài cốc. Còn xuyên qua màn sương xanh bên trong thì chưa từng thử.'],
    [N, 'Trải cuộn địa đồ ra xem kỹ, ngươi chợt nhận ra một nét rẽ mới. Nét mực này chưa hề cũ sờn như phần còn lại, vậy mà mấy dấu triện đỏ lại cố tình đóng đè lên trên nhằm che mắt người xem.']
  ], [
    choice('A', 'Mang cả bản đồ và dấu hiệu sửa đường tới báo Mạc Trường Canh.', END, [[P, 'Nét vẽ mới này rất có thể dẫn thẳng người ta vào ổ mai phục. Ta phải đích thân nói cho chủ cốc biết.'], [TRAN, 'Cứ đi theo lối cũ ta còn nhớ. Ít ra đoạn đường ấy chưa bị kẻ gian vẽ lại.']], [fx('phat_hien_net_sua_ban_do')]),
    choice('B', 'Gửi tin cho Tạ Phù Sinh, âm thầm đi theo đoàn tới cốc.', END, [[N, 'Ngươi phóng ra một đạo phù truyền âm báo rõ chuyện địa đồ bị sửa, rồi cởi bỏ ngoại bào cất vào túi trữ vật, lặng lẽ hòa vào dòng người vừa rời cổng thành.'], [TRAN, 'Nếu có ai gặng hỏi, cứ bảo là đi hái thuốc cùng ta. Nhìn cái giỏ trúc sau lưng ta mà liệu lời đối đáp.']], [fx('da_bao_tin_ban_do')])
  ]),
  mq_04_re_cay: scene(Q[3], 'Thanh Mộc Cốc · Trận vị phía đông', 'duong_nui', [
    [N, 'Cán trận kỳ vừa cắm ngập xuống đất, mặt đất quanh gốc tùng cổ thụ chợt rung lên bần bật. Phía bên ngoài màn sương đặc, có kẻ đang dùng móc sắt câu kéo dò thử từng sợi rễ ngầm.'],
    [P, 'Chúng không định phá trận từ bên ngoài. Chúng đang lần tìm chỗ rễ cây nối thẳng vào trận nhãn!'],
    [MAC, 'Ừm, dò tới tận rễ trận rồi. Xem ra tấm địa đồ bọn chúng mua không phải thứ vẽ bừa. Ha ha, lão phu đã xem nhẹ kẻ đứng sau rồi.'],
    [P, 'Tiền bối bình tĩnh thật đấy. Bên ngoài đã tìm tới tận trận nhãn rồi, người vẫn còn thong thả uống trà sao?'],
    [MAC, 'Sao lại không lo? Gốc tùng này lão phu chăm suốt bốn mươi năm đấy! Người ta động tới nó, lão phu đau lòng hơn mất vài món pháp bảo. Tiểu hữu giữ chặt mạch bên trái, đừng để chúng giật đứt!']
  ], [
    choice('A', 'Giữ rễ cây, chờ Mạc Trường Canh khép ẩn trận.', 'mq_04_s2', [[N, 'Ngươi ổn định tâm thần, dồn linh lực giữ vững dòng khí luân chuyển dưới lòng đất. Màn sương xanh bỗng khép chặt lại, tiếng móc sắt va chạm ngoài cốc đột ngột trở nên xa xăm.'], [MAC, 'Được rồi, giữ được rồi! Thu tay từ từ thôi, đừng nóng ruột. Để rễ cây tự nối lại địa mạch, ép quá lại hỏng việc.']], [fx('giu_duoc_tran_thu')]),
    choice('B', 'Lần theo móc sắt để bắt kẻ đang dò trận.', 'mq_04_s2', [[N, 'Ngươi dồn sức kéo giật ngược sợi dây móc sắt. Một gã tu sĩ áo sẫm mất đà ngã nhào xuyên qua màn sương, trong bàn tay vẫn còn nắm chặt bản sao đường vào cốc.'], [MAC, 'Trói gô nó lại nhốt ở gian ngoài. Lão phu cần gặng hỏi xem kẻ nào đã vẽ tường tận từng gốc cây nơi đây.']], [fx('bat_nguoi_do_an_tran')])
  ]),
  mq_04_gia_tin: scene(Q[3], 'Thanh Mộc Cốc · Đình trà', 'duong_nui', [
    [MAC, 'Tiểu hữu định ra giá bao nhiêu cho tin tức về Lầu Ám?'],
    [P, 'Trước hết xin tiền bối xem qua nét mực mới vẽ trên tấm địa đồ này. Nếu chẳng phải chuyện hệ trọng, vãn bối tuyệt không đòi hỏi gì.'],
    [N, 'Mạc Trường Canh cúi mắt nhìn xuống trang giấy, bàn tay cầm ấm trà chợt khựng lại. Ngọn cổ thụ được vẽ ở góc bản đồ kia thực chất đã chết khô từ mấy chục năm về trước.'],
    [MAC, 'Kẻ chấp bút vẽ bức đồ này chắc chắn từng đặt chân tới sơn cốc. Lão phu nhận ra gốc cây này, cả chỗ năm xưa từng kê chiếc bàn trà cũ.'],
    [P, 'Tiền bối còn nhớ rõ những ai từng ngồi uống trà ở vị trí ấy chăng?'],
    [MAC, 'Nhớ chứ. Chỉ là có kẻ lão phu đã tận mắt chứng kiến lúc hạ thổ chôn cất rồi.']
  ], [
    choice('A', 'Đổi tin lấy bản chép những người từng ra vào cốc.', 'mq_04_s2', [[P, 'Vãn bối chỉ cần danh tính, không cầu bí pháp truyền thừa. Rất có thể kẻ bên ngoài đang mượn lại giấy tờ của người xưa.'], [MAC, 'Cứ mở sổ ra xem. Tên nào bị gạch ngang là người đã khuất, chớ vội quy chụp ai trong số ấy là hung thủ.']], [fx('co_so_khach_thanh_moc')]),
    choice('B', 'Hoãn chuyện thù lao, giúp ông xem xét lại mật thất.', 'mq_04_s2', [[N, 'Ngươi nhẹ nhàng đặt cuộn địa đồ xuống bàn. Mạc Trường Canh đứng dậy, rút chiếc chìa khóa đồng đã đeo mòn nhẵn từ trong cổ áo.'], [MAC, 'Trong mật thất vẫn còn lưu một món đồ từ thuở ấy. Tiểu hữu theo chân lão phu vào xem.']], [fx('da_vao_mat_that')])
  ]),
  mq_04_khach_khong_moi: scene(Q[3], 'Thanh Mộc Cốc · Bậc đình', 'duong_nui', [
    [N, 'Luồng uy áp khủng khiếp vừa thu hồi, hai đầu gối ngươi vẫn còn tê dại chưa đứng thẳng ngay được. Mạc Trường Canh đặt chén trà nguội xuống bậc thềm đá, chẳng buồn mời ngươi bước vào đình nữa.'],
    [MAC, 'Giữ hộ bảo vật? Câu nói khéo léo ấy là tiểu hữu suy tính từ trước, hay vừa mới nghĩ ra lúc bước qua cửa cốc?'],
    [P, 'Vãn bối nhất thời nóng lòng, lỡ lời mạo phạm.'],
    [MAC, 'Lão phu hỏi thật lòng đấy. Ngoài kia từng có kẻ nói với lão phu một câu y hệt như thế.'],
    [N, 'Ông thong thả giở một phong thư cũ kỹ, đặt ngay bên cạnh tấm địa đồ. Dấu triện đóng trên hai vật lại có cùng một góc khuyết giống hệt nhau.'],
    [MAC, 'Muốn rời khỏi đây thì cứ tự nhiên bước đi. Còn muốn biết rõ ngọn ngành, uống cạn chén trà kia rồi nói tiếp.']
  ], [
    choice('A', 'Nhận lỗi, kể rõ đường dây Lầu Ám mình đã gặp.', 'mq_04_s2', [[P, 'Vãn bối muốn nghe rõ sự tình. Còn bảo vật trong cốc, tiền bối đã không thuận thì vãn bối tuyệt chẳng dám tơ hào.'], [MAC, 'Ngồi lên bậc thềm đi. Kể tường tận từ lúc ngươi bắt gặp tấm địa đồ này.']], [fx('da_nhan_loi_voi_mac')]),
    choice('B', 'Đề nghị xem dấu triện, giữ khoảng cách với chủ cốc.', 'mq_04_s2', [[N, 'Ngươi không đưa tay cầm chén trà, chỉ thận trọng chỉ vào góc dấu triện bị sứt mẻ. Mạc Trường Canh khẽ đẩy phong thư cũ sang phía ngươi.'], [MAC, 'Tự đọc lấy đi. Chớ làm rách giấy, trong cả sơn cốc chỉ còn giữ lại được duy nhất bản này thôi.']], [fx('co_dau_thu_cu')])
  ]),
  mq_04_hop_tre: scene(Q[3], 'Thanh Mộc Cốc · Thềm mật thất', 'tang_thu_cac', [
    [N, 'Rời khỏi mật thất âm u, ngươi chợt thấy bên bậc cửa còn đặt một chiếc hộp tre nhỏ. Trong hộp xếp ngay ngắn những tờ giấy ghi tên khách viếng thăm, cũ kỹ tới mức trang giấy đã ngả vàng ố.'],
    [P, 'Tiền bối vẫn cất giữ cả những tờ danh sách này sao?'],
    [MAC, 'Ha ha, già rồi trí nhớ chẳng còn tốt. Có người mới ghé thăm hôm trước, hôm sau lão phu đã quên mất tên. Ghi lại vài dòng, vừa đỡ thất lễ, vừa khỏi phải hỏi đi hỏi lại.'],
    [N, 'Ông rút ra một tờ giấy mới, hỏi rõ đạo hiệu của ngươi rồi tự tay cầm bút chép xuống. Nét bút đầu tiên có chút run rẩy, nhưng những nét về sau lại thẳng thớm đều đặn lạ thường.'],
    [MAC, 'Xong xuôi rồi. Cạnh tên tiểu hữu lão phu ghi kèm hai chữ: Thanh Long. Mai này có ai tìm tới hỏi tung tích, lão phu còn biết đã trao nó vào tay người nào.'],
    [P, 'Những người nắm giữ mảnh cộng hưởng khác, vãn bối nên tìm ở đâu?'],
    [MAC, 'Hãy tới Huyết Cốt Bảo Giới, tìm Hách Liên Cốt. Cứ nói ngươi được Mạc Trường Canh chỉ đường. Hừm... không biết lão quái ấy còn nhớ ta không nữa.']
  ], [
    choice('A', 'Hứa sẽ quay lại truyền tin, để ông giữ tờ ghi tên.', END, [[P, 'Ngày nào lần ra thêm manh mối, vãn bối nhất định sẽ ghé qua bẩm báo tiền bối.'], [MAC, 'Được. Chiếc hộp tre này vẫn chưa đầy, vẫn còn chừa chỗ ghi thêm cho lần tới.']], [fx('hen_tro_lai_thanh_moc')]),
    choice('B', 'Xin sao tên những khách từng hỏi về Thanh Long.', END, [[N, 'Ông lật giở qua mấy lớp giấy cũ, rút riêng một tờ đưa cho ngươi. Phía trên tuyệt nhiên không ghi tên tuổi, chỉ vẽ một dấu ấn hình nửa chiếc mặt nạ.'], [MAC, 'Kẻ ấy nhất quyết không xưng danh. Lúc hắn rời cốc, ngoài trời cũng đổ mưa tầm tã hệt như hôm nay.']], [fx('co_dau_mat_na_cu')])
  ]),
  mq_05_ho_tong: scene(Q[4], 'Huyết Cốt Bảo Giới · Đường vào trại', 'chan_nui', [
    [N, 'Đứa trẻ lớn nhất gồng sức cõng đứa nhỏ hơn đi được vài bước lại khuỵu gối xuống cát. Hách Liên Như vội đưa tay đỡ lấy thì nó lắc đầu quầy quậy, không chịu dừng lại.'],
    [NHU, 'Chân bị thương rồi, sao không nói sớm? Ngốc quá... đau thì phải nói chứ!'],
    [N, 'Nó ngước mắt nhìn vết máu dài trên trán nàng. Hách Liên Như khẽ kéo vạt tay áo lau khô vệt máu, rồi ngồi sụp xuống ngang tầm mắt nó.'],
    [NHU, 'Vết thương trên trán ta sắp khô rồi, chẳng đáng ngại. Nào, đưa chân ra đây, để ta xem có bị trật khớp không.'],
    [P, 'Để ta cõng đứa nhỏ. Còn bao xa nữa mới tới nơi?'],
    [NHU, 'Vượt qua con dốc trước mặt là thấy ánh đèn doanh trại. Cứ đi sát bên phải ta, lính gác chưa quen mặt ngươi đâu.']
  ], [
    choice('A', 'Cõng đứa nhỏ, chờ cả nhóm cùng vào trại.', 'mq_05_s2', [[N, 'Người gác cổng vừa kéo mở cánh cửa gỗ, đứa trẻ trên lưng ngươi đã òa lên gọi mẹ. Một người đàn bà ma tộc lao ra đón lấy con, ôm chặt vào lòng mà quên bẵng cả việc hỏi tên ân nhân.'], [NHU, 'Cứ để mẹ con họ đoàn tụ đã. Ta dẫn ngươi thẳng tới tế đàn.']], [fx('da_ho_tong_tre_ve_trai')]),
    choice('B', 'Đưa thuốc băng bó, ở lại canh sau cùng tới khi cửa trại đóng.', 'mq_05_s2', [[N, 'Dưới chân dốc cát không còn thấy bóng dáng Huyết Sứ đuổi theo. Ngươi quay trở vào khi Hách Liên Như vừa băng bó xong vết thương cho đứa trẻ.'], [NHU, 'Lão tổ muốn gặp người đang giữ mảnh Thanh Long. Chuyện ngoài hoang nguyên, ta đã bẩm báo rõ ràng rồi. Đừng lo, lão tổ tuy nghiêm khắc nhưng không phải người không phân phải trái.']], [fx('da_giu_duong_vao_trai')])
  ]),
  mq_05_hoa_mu: scene(Q[4], 'Huyết Cốt Bảo Giới · Dốc cát', 'chan_nui', [
    [N, 'Màn khói mù dần bị gió cát thổi tan. Một tên Huyết Sứ chưa chịu rút hẳn, vẫn đứng nán lại trên gò đất cao dõi mắt nhìn những vệt kiếm quang nay đã tắt ngấm.'],
    [NHU, 'Hắn sắp nhìn thấu màn kịch của ngươi rồi.'],
    [P, 'Chớ vội bỏ chạy. Bảo bọn trẻ đi trước, hai chúng ta cứ thong thả bước chậm phía sau.'],
    [NHU, 'Đạo hữu định giả bộ như vậy được bao lâu?'],
    [P, 'Tới khi cánh cổng doanh trại mở ra. Chỉ mong tộc nhân của ngươi đừng chạy ra hỏi viện binh ở đâu là được.'],
    [N, 'Hách Liên Như giơ cao lệnh bài. Trên thành đá xa xa, một hồi tù và trầm hùng vang lên; bóng dáng kẻ rình rập trên gò cát cuối cùng cũng chịu quay đầu rút xuống.']
  ], [
    choice('A', 'Giữ thế hộ tống, chờ cả nhóm qua khỏi dốc.', 'mq_05_s2', [[N, 'Bước chân qua khỏi ngưỡng cổng thành, Hách Liên Như mới dám thở phào một hơi dài.'], [NHU, 'Ta không hợp với mấy trò giả vờ này chút nào. Vừa rồi chỉ muốn quay đầu lại xem hắn còn dám đuổi nữa không.']], [fx('da_giu_ke_hoa_mu')]),
    choice('B', 'Đánh dấu nơi Huyết Sứ rút, báo lính gác đường vòng phía tây.', 'mq_05_s2', [[P, 'Chớ vội đuổi đánh ngay. Hắn còn đang nghi ngại có viện binh phục kích, đêm nay chưa dám quay đầu lại đâu.'], [NHU, 'Ta sẽ cho tăng cường thêm người canh gác tuyến đường ấy. Ngươi theo ta vào trong, lão tổ đang đợi sẵn ở tế đàn rồi.']], [fx('biet_duong_huyet_su_rut')])
  ]),
  mq_05_cong_dong: scene(Q[4], 'Huyết Cốt Bảo Giới · Cổng đá', 'dai_dien', [
    [N, 'Trước cổng đá sừng sững, hai hàng trường thương đồng loạt hạ xuống chắn ngang lối đi. Hách Liên Như đã đưa được lũ trẻ về an toàn, một cánh tay bị thương vẫn buộc băng sát vào người.'],
    [NHU, 'Đặt túi Cốt Ngọc xuống đất.'],
    [P, 'Ta tới gặp Hách Liên Cốt lão tổ. Mạc Trường Canh nói mảnh Thanh Long này có thể cộng hưởng với cổ vật của quý tộc.'],
    [NHU, 'Chuyện ấy ta có nghe qua. Nhưng thứ ngươi cướp ngoài hoang nguyên chẳng phải Thanh Long.'],
    [N, 'Từ sâu bên trong thành đá, một giọng nói già nua uy nghiêm truyền thẳng ra ngoài, truyền lệnh mở lối dẫn lên tế đàn. Hách Liên Như vẫn chẳng chịu thu hồi trường thương.'],
    [NHU, 'Lão tổ ân chuẩn cho ngươi bước vào, không có nghĩa chuyện cướp bóc ban nãy đã xóa bỏ.']
  ], [
    choice('A', 'Trả lại túi Cốt Ngọc, đi theo lính gác tới tế đàn.', 'mq_05_s2', [[N, 'Nàng đón lấy túi ngọc, kiểm đếm lại từng miếng rồi mới giao cho thuộc hạ phía sau. Suốt dọc đường, không một binh sĩ nào chịu rời mắt khỏi lưng ngươi.'], [NHU, 'Đi đi. Đừng có bước chân ra khỏi lối đá giữa.']], [fx('da_tra_cot_ngoc')]),
    choice('B', 'Giữ túi ngọc, chấp nhận bị áp giải tới gặp lão tổ.', 'mq_05_s2', [[N, 'Hai tên lính gác đi kẹp sát hai bên sườn, mũi thương sắc lạnh chưa từng rời khỏi lưng ngươi lấy nửa tấc. Hách Liên Như đứng nguyên lại cổng thành, chẳng thèm cất bước đi cùng.'], [P, 'Không cần áp giải, ta tự biết đường đi.']], [fx('giu_cot_ngoc_cuop_duoc')])
  ]),
  mq_05_ten_tren_da: scene(Q[4], 'Huyết Cốt Bảo Giới · Lối xuống tế đàn', 'dai_dien', [
    [N, 'Dọc hai bên lối xuống tế đàn có những hàng danh tính khắc sâu vào vách đá. Vài cái tên đã bị gió cát mài mòn gần hết, vậy mà bên dưới vẫn được đặt trang trọng một bát nước sạch.'],
    [P, 'Nơi đây lại có khắc cả tên người Thanh Vân Tông sao?'],
    [COT, 'Có chứ. Thuở xưa cùng nhau trấn giữ một đoạn biên cương, ngã xuống rồi thì chôn chung một nắm đất.'],
    [N, 'Giữa những hàng chữ ngay ngắn ấy có một cái tên bị gạch chéo đầy phẫn nộ. Bên dưới nét gạch ấy, một dấu ấn đen kịt đã ăn sâu vào thớ đá.'],
    [COT, 'Kẻ này từng phụ trách đưa thuốc về trại. Đến lúc tộc nhân phát giác dị thường, hắn thậm chí chẳng còn nhớ nổi mình đã từng đi những đâu.'],
    [P, 'Vãn bối từng gặp một vị tiền bối cũng mất đi ký ức y hệt như thế. Ta buộc phải quay về Thanh Vân một chuyến.']
  ], [
    choice('A', 'Chép lại tên và dấu ấn, hứa truyền tin về kẻ gieo ấn.', END, [[COT, 'Có tin tức thì truyền lại cho kẻ gác cổng. Không cần phải đợi vào gặp mặt lão phu làm gì.'], [N, 'Lão chống tay lên lan can đá, đợi hơi thở dốc lắng xuống đều đặn rồi mới lững thững quay bước trở về tế đàn.']], [fx('co_ban_dap_ten_tren_da')]),
    choice('B', 'Hỏi về những chuyến thuốc tới trại, theo dấu người giao hàng.', END, [[N, 'Một tên hộ vệ đưa ra bản ghi chép chuyến thuốc cuối cùng. Ngày tháng ký nhận lại trùng khớp lạ lùng với đêm trăng tròn được ghi trong sổ sách Thanh Vân.'], [P, 'Xem ra đây chẳng còn là chuyện nội bộ của riêng một tông môn nào nữa rồi.']], [fx('biet_chuyen_thuoc_dem_trang')])
  ]),
  mq_06_giu_nguoi: scene(Q[5], 'Thanh Vân Sơn Môn · Tĩnh thất Chấp Pháp Đường', 'tang_thu_cac', [
    [N, 'Tay áo Tô Vân Hân vừa bị trưởng lão siết rách một mảng dài. Nàng lặng lẽ giấu cổ tay bầm tím vào trong ống tay áo, đặt chén nước ấm xuống cạnh chiếc giường đá.'],
    [HOANG, 'Ngươi là… đứa tiểu nha đầu theo sư phụ tới nhận kiếm năm ấy phải không?'],
    [VAN, 'Dạ vâng. Thanh kiếm ấy đệ tử vẫn mang bên mình tới tận hôm nay.'],
    [HOANG, 'Lão phu nhớ hồi đó ngươi mới cao chừng này thôi. Sao chuyện mới xảy ra hôm qua lại chẳng thể…'],
    [N, 'Vệt đen dưới mi tâm vừa manh nha hiện lại, ngươi liền kẹp chặt linh phù áp sát trán lão. Tô Vân Hân nuốt ngược câu hỏi đang chực thốt ra nơi đầu môi.'],
    [VAN, 'Thôi, để sau hẵng nói. Trước hết xin trưởng lão uống ngụm nước cho ấm người đã.']
  ], [
    choice('A', 'Ở lại giữ phù, nhờ nàng mời tông chủ tới.', 'mq_06_s2', [[P, 'Chỗ này ta giữ vững được. Đạo hữu đi mời tông chủ đi, tiện đường kiếm chút thuốc xoa vết bầm trên cổ tay.'], [VAN, 'Tuyệt đối chớ gỡ lá phù xuống dù trưởng lão có van xin thế nào. Ta quay lại ngay.']], [fx('da_giu_phu_cho_hoang')]),
    choice('B', 'Ghi những gì trưởng lão còn nhớ trước khi cơn đau trở lại.', 'mq_06_s2', [[HOANG, 'Kẻ mang thuốc tới… trên tay trái có đeo một miếng giáp xương. Lão phu đã ghi rõ vào sổ sách rồi.'], [N, 'Ngươi lập tức ghi khắc câu nói ấy vào tâm, không gặng hỏi dồn dập thêm nữa. Ngoài cửa tĩnh thất đã vang lên tiếng bước chân trầm ổn của Thẩm Thanh Xuyên.']], [fx('co_loi_khai_giap_xuong')])
  ]),
  mq_06_ghe_trong: scene(Q[5], 'Thanh Vân Sơn Môn · Sân Chấp Pháp Đường', 'quang_truong', [
    [N, 'Tô Vân Hân cúi người nhặt thanh trọng kiếm lên, phải dồn sức hai lượt mới rút được nó khỏi nền gạch điện. Nàng trao thanh kiếm cho tên đệ tử vừa hớt hải chạy tới, dặn mau đi thỉnh tông chủ giá lâm.'],
    [P, 'Nếu chậm trễ thêm, lão e rằng đã hoàn toàn mất kiểm soát rồi.'],
    [VAN, 'Ta biết. Lúc ấy ta đang giữ chặt tay người mà.'],
    [N, 'Nàng lặng lẽ cúi xuống nhặt từng mảnh chén sứ vỡ. Một mảnh sứ sắc cạnh cứ trơn tuột khỏi lòng bàn tay dính đầy máu tươi.'],
    [VAN, 'Nhưng ta vẫn chưa hề buông tay.'],
    [N, 'Ngoài khoảng sân rộng, mấy tên đệ tử chưa hay biết chuyện gì vẫn ôm thuốc chạy tới, song chẳng một ai dám bước chân qua ngưỡng cửa điện.']
  ], [
    choice('A', 'Ở lại khai rõ đòn vừa ra, chấp nhận để Thanh Vân ghi vào văn án.', 'mq_06_s2', [[P, 'Ta đứng ở đây chờ tông chủ tới. Đòn kiếm ấy do chính tay ta xuất ra, cứ ghi chép đúng sự thật như thế.'], [VAN, 'Ta sẽ thuật lại tường tận những gì tận mắt chứng kiến.']], [fx('da_khai_chuyen_ha_sat')]),
    choice('B', 'Giữ khoảng cách, chỉ giao bản chép về tà ấn.', 'mq_06_s2', [[N, 'Nàng đón lấy tờ giấy gián tiếp qua tay một đệ tử khác. Tới khi Thẩm Thanh Xuyên bước vào, ngươi vẫn lặng lẽ đứng ngoài bậc thềm, giữa vòng vây của hai tên lính canh điện.'], [P, 'Dấu ấn tà khí vẫn còn hằn trên nền gạch. Xin tông chủ xem xét ngay trước khi nó tiêu tán hết.']], [fx('giu_khoang_cach_van_han')])
  ]),
  mq_06_phong_kin: scene(Q[5], 'Thanh Vân Sơn Môn · Hành lang tĩnh thất', 'tang_thu_cac', [
    [N, 'Cánh cửa tĩnh thất nặng nề khép kín. Qua khe cửa hẹp, bên trong vẫn vang ra tiếng Hoàng Phong Tử gọi đệ tử mang sổ trực tới, rồi bỗng im bặt khi lão sực nhớ ra bản thân đang bị giam lỏng.'],
    [VAN, 'Người vẫn cứ ngỡ hôm nay đến phiên mình đi tuần sơn.'],
    [P, 'Đạo hữu muốn vào trong thăm ngài ấy sao?'],
    [VAN, 'Muốn chứ. Nhưng vừa nãy… ngài ấy thậm chí đã chẳng còn nhận ra mặt ta nữa rồi.'],
    [N, 'Nàng lặng lẽ buộc lại dây kiếm, ngồi bệt xuống bậc đá đối diện cửa phòng. Một đệ tử vội vã mang ghế tới, nàng liền đẩy nhường sang phía ngươi.'],
    [VAN, 'Đợi tông chủ tới xem xét tà ấn. Đừng để ngài ấy phải ở trong đó một mình.']
  ], [
    choice('A', 'Canh ngoài cửa cùng nàng, để đệ tử đi truyền tin.', 'mq_06_s2', [[N, 'Hai người cứ thế im lặng không nói thêm nửa lời. Cứ mỗi bận tiếng động bên trong tĩnh thất ngừng bặt quá lâu, Tô Vân Hân lại khẽ ngẩng đầu lắng nghe. Mãi tới khi chân trời hửng sáng, Thẩm Thanh Xuyên mới bước tới.']], [fx('da_canh_ngoai_tinh_that')]),
    choice('B', 'So xét sổ trực điện trong lúc chờ tông chủ.', 'mq_06_s2', [[P, 'Những đêm trưởng lão mất trí đều có một dòng ghi chú “nhận dược”. Ta đánh dấu rõ ràng lại để tông chủ dễ tra xét.'], [VAN, 'Chép luôn cả danh tính kẻ ký nhận. Chớ chỉ ghi mỗi tên trưởng lão.']], [fx('co_ngay_nhan_duoc')])
  ]),
  mq_06_so_trang: scene(Q[5], 'Thanh Vân Sơn Môn · Ngoài Chấp Pháp Đường', 'quang_truong', [
    [N, 'Trước lúc ngươi hạ sơn, Thẩm Thanh Xuyên rút từ tay áo ra một tờ sổ sách khác. Phía dưới mục người nhận dược liệu cuối cùng chỉ ký gọn hai chữ: Thẩm Mặc.'],
    [P, 'Thẩm Mặc? Hắn là đệ tử hay khách khanh của Thanh Vân? Vì sao tên hắn lại xuất hiện trong sổ nhận dược liệu?'],
    [THAM, 'Là một vị khách từ phương bắc tới. Hắn từng chỉ điểm cách bố trí trận pháp hộ kiếp trên đỉnh Vong Hư Nhai. Khi ấy ta không thấy có gì bất ổn, giờ nghĩ lại mới thấy đáng ngờ.'],
    [P, 'Vãn bối cũng dự định chọn chính nơi ấy để độ kiếp.'],
    [THAM, 'Vậy càng không thể dùng nguyên vẹn trận đồ hắn để lại! Đạo hữu phải tự mình kiểm tra từng trận vị. Thà chậm một chút còn hơn đem tính mạng đặt vào trận pháp của kẻ khác.'],
    [N, 'Ông cẩn thận gấp tờ sổ bỏ vào túi giấy, ghi rõ ngày tháng bàn giao cho ngươi rồi tự tay đóng triện.'],
    [THAM, 'Ta sẽ giữ lại một bản sao. Nếu đạo hữu gặp bất trắc, ít nhất vẫn có người biết cuộc điều tra đã tới đâu, không để mọi manh mối theo đó mà đứt đoạn.']
  ], [
    choice('A', 'Nhận bản sổ, nhờ Thanh Vân tiếp tục tra người ký tên.', END, [[P, 'Xin tông chủ tra luôn cả kẻ đã dẫn hắn bước vào đại điện. Chỉ dựa vào một chữ ký vẫn chưa đủ để định tội.'], [THAM, 'Ta hiểu. Có tin tức mới, ta sẽ lập tức truyền phù báo cho đạo hữu. Trước ngày độ kiếp, nhất định phải giữ tâm thần bình ổn.']], [fx('co_ten_tham_mac_trong_so')]),
    choice('B', 'Để bản sổ tại tông môn, tự kiểm lại trận địa Vong Hư Nhai.', END, [[N, 'Ngươi sao chép nhanh những trận vị cần sửa đổi, còn tờ sổ gốc vẫn gửi lại dưới lớp phong ấn của Thanh Vân.'], [P, 'Nếu hắn thực sự đứng đợi ta ở Vong Hư Nhai, lần này ta muốn tự miệng hỏi cho rõ.']], [fx('da_nghi_tran_do_tham_mac')])
  ]),
  mq_07_tinh_mach: scene(Q[6], 'Vong Hư Nhai · Trận tâm', 'chan_nui', [
    [N, 'Ngươi chống tay thử đứng dậy, cánh tay vẫn run rẩy không ngừng, năm đầu ngón tay tê dại chẳng khép lại nổi. Tô Vân Hân đặt một bình linh tuyền ngay trong tầm tay ngươi rồi lặng lẽ lùi ra khỏi trận tâm.'],
    [VAN, 'Đừng cố đứng dậy! Chân ngươi còn đang chảy máu. Ngồi yên đi, ta không muốn vừa qua kiếp xong lại phải khiêng ngươi xuống núi.'],
    [P, 'Ta cứ tưởng vượt qua thiên kiếp là xong... Không ngờ còn đau hơn lúc bị lôi đánh.'],
    [VAN, 'Thiên lôi đã qua, nhưng kinh mạch chưa hồi phục. Uống chút linh tuyền rồi điều tức đi. Đừng cố tỏ ra mình không sao.'],
    [N, 'Bên mép vực đá chợt vang lên tiếng mảnh đồng vỡ va chạm lanh canh. Thẩm Mặc đang cúi người nhặt nhạnh những mảnh thanh chung rơi vãi, riêng bàn tay trái vẫn luôn giấu kỹ dưới vạt áo bào.']
  ], [
    choice('A', 'Ổn định hơi thở, nhờ Tô Vân Hân giữ lại những mảnh chuông.', 'mq_07_s2', [[P, 'Đừng để kẻ nào mang chúng đi trước khi ta kịp xem xét. Trên mảnh chuông kia vương một luồng khí tức hoàn toàn khác với thiên lôi.'], [VAN, 'Ta biết rồi. Bình nước đặt ở đó, tự giữ sức cho chắc đi.']], [fx('da_giu_manh_thanh_chung')]),
    choice('B', 'Dựa vào vách đá, hỏi Thẩm Mặc về vật trong tay áo.', 'mq_07_s2', [[P, 'Thẩm đạo hữu, khoan vội thu dọn. Ta vẫn còn muốn xem xét lại trận nhãn một lượt.'], [N, 'Bàn tay Thẩm Mặc khựng lại giữa không trung. Mấy mảnh đồng vỡ trên nền đá lăn thêm một đoạn ngắn rồi nằm im lìm.']], [fx('da_chan_tham_mac_thu_don')])
  ]),
  mq_07_co_gay: scene(Q[6], 'Vong Hư Nhai · Ngoại trận đổ', 'chan_nui', [
    [N, 'Cán trận kỳ gãy đôi nằm vắt ngang đầu gối Tô Vân Hân. Nàng cố rút tay khỏi cán gỗ, nhưng máu khô đã dính chặt lòng bàn tay vào thớ gỗ sần sùi.'],
    [P, 'Để ta giúp đạo hữu một tay.'],
    [VAN, 'Đặt bình thuốc xuống đó. Ta tự mình làm được.'],
    [N, 'Ngươi lặng lẽ đặt bình đan dược xuống cạnh gót chân nàng. Xuyên qua màn mưa lạnh, khoảng nền đá nơi ngoại trận bị hút cạn linh lực ban nãy vẫn còn in hằn một vết lõm sâu hoắm.'],
    [P, 'Lúc ấy ta biết rõ ngoại trận sắp vỡ. Nhưng vẫn cố tình rút tiếp.'],
    [VAN, 'Ta cũng nhìn thấy. Chuyện ân oán này đợi lúc xuống núi hãy tính sổ. Trước mắt vẫn còn đồng môn chưa thoát ra khỏi vùng trận sụp.']
  ], [
    choice('A', 'Giúp những người hộ trận bị thương ra khỏi vùng đá lở.', 'mq_07_s2', [[N, 'Ngươi bế xốc tên đệ tử đang hôn mê băng qua khe đá nứt toác. Tô Vân Hân lạnh nhạt chỉ phương vị đặt người xuống, suốt buổi chẳng buồn nhìn ngươi thêm lấy một lần.']], [fx('da_dua_nguoi_ho_tran_ra')]),
    choice('B', 'Ở lại gia cố ngoại trận, để người khác đưa nàng xuống trước.', 'mq_07_s2', [[P, 'Chỗ này để ta chống đỡ nốt. Các ngươi mau đưa người bị thương rút xuống trước đi.'], [N, 'Nàng đưa chiếc trận kỳ còn nguyên vẹn sang tay tên đệ tử đứng cạnh. Tiếng bước chân vội vã xa dần trong màn sương, chỉ còn lại tiếng mưa rơi lộp bộp dội lên mặt trận bàn lạnh ngắt.']], [fx('da_giu_ngoai_tran_vo')])
  ]),
  mq_07_da_nut: scene(Q[6], 'Vong Hư Nhai · Khe dẫn lôi', 'chan_nui', [
    [N, 'Địa mạch dưới chân Vong Hư Nhai vẫn rung chuyển dữ dội sau đạo thiên lôi cuối cùng. Một vết nứt sâu hoắm bò dài về phía đường núi, ngay nơi đám đệ tử hộ pháp đang hối hả rút xuống.'],
    [VAN, 'Khóa chặt khe nứt lại! Bên dưới vẫn còn hai người chưa kịp qua!'],
    [P, 'Ta giữ chặt phía bên này. Bảo họ chia nhau qua từng người, chớ dồn bước cùng lúc!'],
    [N, 'Ngươi dồn toàn bộ linh lực ép mạnh trận bàn xuống mặt đá. Sâu trong khe nứt, bên dưới lớp đá cháy sém mới tinh bỗng lộ ra một đường khắc đen cổ quái có niên đại còn xưa cũ hơn cả tòa đại trận hộ kiếp.'],
    [P, 'Thẩm Mặc đã mượn chính đường khắc có sẵn này để phân lôi. Kẻ nào đã âm thầm bố trí nó từ trước khi chúng ta đặt chân tới đây?']
  ], [
    choice('A', 'Giữ địa mạch tới khi người cuối cùng rời khe.', 'mq_07_s2', [[N, 'Tên đệ tử cuối cùng vừa bò qua khỏi chỗ nứt. Tô Vân Hân lập tức thu hồi trận kỳ, hợp lực cùng ngươi ép hai mép đá khép kín lại.'], [VAN, 'Được rồi. Ghi nhớ kỹ phương vị này, lát nữa nhất định phải quay lại xem xét cho rõ.']], [fx('da_khep_khe_dan_loi')]),
    choice('B', 'Nhờ nàng giữ khe, lấy bản in dập đường khắc trước khi nó mất.', 'mq_07_s2', [[N, 'Ngươi nhanh tay áp tờ giấy phù xuống mặt đá, in dập trọn vẹn cả đoạn nét khắc bị lôi đình đánh sứt mẻ. Vừa mới nhấc tay lên, phiến đá bên dưới đã vỡ vụn thành tro bụi.'], [P, 'Giữ lại được dấu vết rồi. Thu trận thôi.']], [fx('co_net_khac_duoi_nhai')])
  ]),
  mq_07_den_cuoi: scene(Q[6], 'Vong Hư Nhai · Bậc đá dưới giới môn', 'chan_nui', [
    [N, 'Tòa giới môn vừa hé mở đã bắt đầu chậm rãi thu hẹp lại. Thẩm Mặc đứng sát mép quang môn rực sáng, trong tay bất ngờ hiện ra một tấm lệnh bài cổ xưa tuyệt nhiên không thuộc về bất cứ tông môn nào nơi Hạ Giới.'],
    [P, 'Ngươi từng bước qua cánh cửa này từ trước rồi sao?'],
    [MOC, 'Đã từng một lần. Lần này bước lên, ta tuyệt không có ý định quay đầu trở xuống nữa.'],
    [N, 'Hắn khẽ xoay tấm lệnh bài trong lòng bàn tay. Bên dưới lớp hắc khí ăn mòn, ngươi thoáng đọc được bốn chữ cổ khắc chìm: Thái Hư Thánh Địa.'],
    [P, 'Thẩm Mặc! Đừng tưởng bước qua giới môn là mọi chuyện kết thúc. Hắc ngọc và sổ nhận dược liệu, ta nhất định sẽ tìm ra chân tướng!'],
    [MOC, 'Vậy cứ bước qua cánh cửa này đi. Đợi đến khi ngươi hiểu được điều ta đã thấy, có lẽ ngươi sẽ không còn hỏi ta như hôm nay nữa.'],
    [N, 'Dứt lời, hắn sải bước biến mất vào màn quang môn chói lòa. Ngoài kia sườn núi, đám tu sĩ hộ pháp vẫn đang cất tiếng gọi nhau giữa màn mưa, điểm đủ mặt từng người mới chịu quay gót xuống núi.']
  ], [
    choice('A', 'Mang bản chép đi qua giới môn, tiếp tục lần dấu Thẩm Mặc.', END, [[N, 'Ngươi gói ghém kỹ lưỡng những trang giấy cũ đã theo mình suốt từ khe đá Bách Thảo Lĩnh, cất vào lớp túi trong cùng sát ngực. Xuyên qua vạt áo ướt đẫm nước mưa, ánh sáng từ giới môn tỏa ra ấm áp tựa một vệt nắng ban mai.'], [P, 'Lên tới Linh Giới lần này, nhất định phải hỏi cho ra ngọn ngành.']], [fx('mang_ban_ghi_qua_gioi_mon')]),
    choice('B', 'Để lại một bản tin cho người ở Hạ Giới rồi mới bước qua.', END, [[N, 'Ngươi rút bút viết thêm bốn chữ Thái Hư Thánh Địa vào dòng cuối bản chép, cẩn thận niêm kín dưới phiến đá khô nơi đám đệ tử hộ pháp lát nữa sẽ tới thu dọn.'], [P, 'Nếu ngày sau còn cơ duyên quay trở lại, ta sẽ tự mình mang chân tướng về.'], [N, 'Màn quang môn lặng lẽ khép lại sau lưng. Trên bậc đá lạnh, phong thư vẫn nằm khô ráo dưới hốc đá trú mưa.']], [fx('de_lai_tin_truoc_gioi_mon')])
  ]),
  hq_38_s1: scene('hq_38_la_thu_khong_gui', 'Thanh Vân Sơn Môn · Bậc chờ khách', 'quang_truong', [
    [N, 'Tô Vân Hân ngồi trên bậc chờ khách, một tay giữ túi áo cũ, một tay che phong thư khỏi gió.'],
    [VAN, 'Thư bảo mẫu thân đừng may nữa. Vậy mà... cả ba chiếc đều vá chồng ở khuỷu. Đệ ấy vẫn mang lên hết.'],
    [VAN, 'Tin mất người ta báo rồi. Còn lá thư này... mang về, bà lại phải đọc lời đệ ấy thêm một lần.']
  ], [
    choice('A', 'Cùng mang túi áo và lá thư về nhà.', 'hq_38_ve_nha', [[P, 'Mang cả hai đi. Thư đệ ấy viết, có mở hay không để người nhận quyết.'], [N, 'Tô Vân Hân cất thư vào ngăn ngoài, đứng lên cùng ngươi.']], [{"key":"cung_van_han_ve_nha","delta":1}]),
    choice('B', 'Ngồi lại, để nàng đọc hết lá thư.', 'hq_38_bac_them', [[N, 'Ngươi giữ đầu túi khỏi trượt bậc, không giục lên đường. Tô Vân Hân gỡ ngón tay khỏi dòng chữ cuối, đọc nốt phần bị gấp vào trong.']], [{"key":"da_ngoi_cung_van_han","delta":1}])
  ]),
  hq_38_ve_nha: scene('hq_38_la_thu_khong_gui', 'Thôn dưới Thanh Vân · Hiên nhà', 'chan_nui', [
    [N, 'Người mẹ nhận túi áo, lấy chiếc vá nhiều nhất đặt lên đùi. Bà hỏi con có mặc nó trong lần xuống núi cuối không.'],
    [VAN, 'Có, thưa bác. Đệ ấy còn sửa cổ tay áo, bảo rộng quá dễ mắc chuôi kiếm.'],
    [N, 'Bà tìm thấy đúng đường chỉ khác màu, gật đầu rất khẽ. Phong thư vẫn ở trong tay ngươi.']
  ], [
    choice('A', 'Đặt thư cạnh bà, để bà tự chọn lúc đọc.', END, [[N, 'Ngươi đặt thư lên mặt áo. Bà mở ngay, lần tay theo dòng chữ nhờ đừng may thêm; Tô Vân Hân ngồi xuống khi bà kéo chiếc ghế thứ hai lại.']], [{"key":"da_dua_thu_ve_nha","delta":1},{"key":"hao_cam_to_van_han","delta":12}]),
    choice('B', 'Sửa cánh cửa lỏng, để hai người ngồi riêng.', END, [[N, 'Ngươi thay chiếc nêm đang rơi khỏi bản lề. Qua khe cửa, Tô Vân Hân kể lần sư đệ khâu nhầm hai tay áo; người mẹ chỉ đúng chỗ đường chỉ đã tháo.']], [{"key":"da_o_lai_hien_nha","delta":1},{"key":"hao_cam_to_van_han","delta":12}])
  ]),
  hq_38_bac_them: scene('hq_38_la_thu_khong_gui', 'Thanh Vân Sơn Môn · Bậc chờ khách', 'quang_truong', [
    [N, 'Một đệ tử chạy ngang làm chuông cửa rung. Tô Vân Hân gấp thư lại, lộ ra mặt sau còn trắng.'],
    [VAN, 'Ta kể thêm được vài chuyện. Lần đầu giữ cửa, đệ ấy suýt mời người giao củi vào ghế trưởng lão.'],
    [VAN, 'Bà chỉ biết đệ ấy lên núi học kiếm. Mấy chuyện vụng về ấy... chắc đệ ấy chưa dám kể.']
  ], [
    choice('A', 'Lấy giấy, giúp nàng chép đúng những chuyện ấy.', END, [[N, 'Ngươi ghi địa điểm khi nàng kể, gạch những câu chưa chắc. Tô Vân Hân tự viết đoạn cuối và ký tên; lá thư mới được đặt cạnh lá cũ, không thay cho nó.']], [{"key":"da_giup_viet_thu","delta":1},{"key":"hao_cam_to_van_han","delta":10}]),
    choice('B', 'Giữ túi áo, cùng nàng xuống núi sáng hôm sau.', END, [[N, 'Ngươi nhận túi để nàng viết xong lời gửi. Sáng hôm sau, hai người tới hiên nhà dưới núi; nàng trao thư, còn ngươi đặt đủ ba chiếc áo trước mặt người mẹ.']], [{"key":"hen_dua_thu_xuong_nui","delta":1},{"key":"hao_cam_to_van_han","delta":10}])
  ]),
  hq_39_s1: scene('hq_39_so_no_mac_tieu', 'Vạn Bảo Thành · Sạp thuốc cuối phố', 'phuong_thi', [
    [N, 'Trần Mặc Tiêu kéo tay áo che dấu mực bạc. Cửa sạp đã đóng, nhưng hắn vẫn chưa dám rời ngõ.'],
    [TRAN, 'Ta vay mua thuốc. Họ cho trả bằng việc dẫn đường. Biết xe chở gì thì lãi đã vượt cả gốc rồi.'],
    [TRAN, 'Sổ nợ ở nhà trọ. Kho chuyến cuối ở đầu phố. Ngươi muốn xem chỗ nào trước? Ta hết giấu được cả hai rồi.']
  ], [
    choice('A', 'Tới nhà trọ xem sổ và những chuyến hắn dẫn.', 'hq_39_so_no', [[N, 'Trần Mặc Tiêu tháo chìa đeo trong lớp áo, đưa ngươi lên phòng trọ. Hắn để sổ giữa bàn, đứng xa cửa sổ để ngươi đọc trước.']], [{"key":"da_xem_so_no_mac_tieu","delta":1}]),
    choice('B', 'Tới cửa kho, tận mắt xem chuyến cuối.', 'hq_39_cua_kho', [[N, 'Hắn lật cổ tay mang dấu nhận lên cho người giữ kho nhìn. Cửa hé mở; ngươi theo vào sau lưng hắn trước khi tiếng khóa trở lại.']], [{"key":"cung_mac_tieu_den_kho","delta":1}])
  ]),
  hq_39_so_no: scene('hq_39_so_no_mac_tieu', 'Vạn Bảo Thành · Phòng trọ trên gác', 'phuong_thi', [
    [N, 'Cuốn sổ ghi tiền thuốc, tiền ở, rồi thêm lãi vào cả tiền ăn. Những chuyến dẫn đường được gạch thay cho tiền trả.'],
    [TRAN, 'Đường Bách Thảo ta chỉ, đúng. Nhưng chỉ tới lối hái thuốc, không xuống khe đá. Đưa giấy, câu ấy ta ký.'],
    [TRAN, 'Vân Hân đã hỏi ai đi đường ấy. Ta bảo không biết... Câu đó mới là ta nói dối.']
  ], [
    choice('A', 'Giữ bản khai, để hắn tự nói với Tô Vân Hân.', END, [[N, 'Ngươi đặt bản khai cạnh sổ nợ. Trần Mặc Tiêu chép lại, ký tên rồi mang tới Tô Vân Hân ngay tối ấy; hắn đọc hết câu đã nói dối trước khi xin nàng xem sổ.']], [{"key":"mac_tieu_da_nhan_chuyen_cu","delta":1},{"key":"hao_cam_tran_mac_tieu","delta":10}]),
    choice('B', 'Đối chứng xong, vẫn giữ khoảng cách với hắn.', END, [[N, 'Ngươi đánh dấu hai chuyến chưa có người xác nhận, giữ bản chép riêng. Trần Mặc Tiêu được cầm lại chìa phòng, nhưng ngươi không giao hắn giữ lộ trình sắp tới.']], [{"key":"can_kiem_loi_mac_tieu","delta":1}])
  ]),
  hq_39_cua_kho: scene('hq_39_so_no_mac_tieu', 'Vạn Bảo Thành · Cửa kho phía tây', 'phuong_thi', [
    [N, 'Sau các sọt dược liệu là hai người bị trói. Người giữ kho nhận cổ tay có mực bạc, ném tiền công cho Trần Mặc Tiêu.'],
    [TRAN, 'Không có chuyến nào nữa! Cởi dây cho họ trước. Tiền, lát nữa tính với ta.'],
    [N, 'Hắn chèn mảnh sọt vào khe cửa. Người giữ kho nhận ra, đưa tay với cuốn sổ trên giá.']
  ], [
    choice('A', 'Cắt dây cứu người, để hắn gọi hộ vệ niêm kho.', END, [[N, 'Ngươi chắn trước hai người bị giữ. Trần Mặc Tiêu lao ra cửa gọi hộ vệ, tự trình dấu nhận hàng trên tay; kho bị niêm khi người cuối được đưa ra.']], [{"key":"mac_tieu_da_cuu_nguoi","delta":1},{"key":"hao_cam_tran_mac_tieu","delta":12}]),
    choice('B', 'Giữ kẻ coi kho, thu sổ trước khi bị hủy.', END, [[N, 'Ngươi khóa bàn tay đang chạm giá rồi lấy sổ. Trần Mặc Tiêu tháo dây, dẫn hai người ra và khai tên người giao chìa; cả tiền công lẫn dấu bạc được ghi vào biên bản.']], [{"key":"co_so_kho_nhan_bac","delta":1},{"key":"hao_cam_tran_mac_tieu","delta":8}])
  ]),
  hq_40_s1: scene('hq_40_den_ben_doi', 'Huyết Cốt Bảo Giới · Trạm biên', 'chan_nui', [
    [N, 'Triệu Thiết Sơn buộc ba ngọn đèn lên cọc trạm biên. Hách Liên Như trải một chiếc áo trẻ con còn ướt mép.'],
    [NHU, 'Thấy sừng là gác bến đuổi! Phụ mẫu nó còn tìm đường lớn, dấu chân thì xuống bãi sậy rồi.'],
    [TRIEU, 'Nước qua cọc thấp rồi. Đạo hữu chọn lối đi, lối còn lại ta giữ đèn!']
  ], [
    choice('A', 'Theo Hách Liên Như xuống bãi sậy.', 'hq_40_bai_say', [[N, 'Ngươi mang đầu dây xuống theo dấu chân nhỏ. Triệu Thiết Sơn giữ nút ở cọc cao, còn Hách Liên Như gọi tên đứa trẻ giữa các cụm sậy.']], [{"key":"da_xuong_bai_say","delta":1}]),
    choice('B', 'Hỏi người gác, tới nơi cuối cùng thấy đứa trẻ.', 'hq_40_ben_cu', [[N, 'Ngươi đặt chiếc áo lên bàn người gác, hỏi giờ và hướng nó chạy. Triệu Thiết Sơn cầm đèn đi trước khi ông ta chỉ về chiếc đò bỏ ở bến cũ.']], [{"key":"da_hoi_nguoi_gac_bo","delta":1}])
  ]),
  hq_40_bai_say: scene('hq_40_den_ben_doi', 'Bến đò biên giới · Bãi sậy', 'duong_nui', [
    [N, 'Đứa trẻ đứng trên doi bùn, ôm một chiếc giày đã ướt hết. Hách Liên Như ngồi thấp xuống, đưa áo cho nó nhận.'],
    [NHU, 'Giày để ta cầm. Cả hai tay bám dây! Nhìn đèn bên bờ, đừng nhìn nước!'],
    [N, 'Triệu Thiết Sơn đẩy ván qua rãnh nước. Mặt ván vừa đủ một người đi, đầu dây đang cọ vào cọc.']
  ], [
    choice('A', 'Cõng đứa trẻ qua ván, cùng trở lại trại.', END, [[N, 'Ngươi đặt đứa trẻ lên lưng, để Hách Liên Như giữ hai mép ván. Tới trại, nó tự nhận ra mẹ từ xa, đưa lại chiếc giày vẫn ôm chặt trong tay.']], [{"key":"da_dua_tre_qua_bai","delta":1},{"key":"hao_cam_hach_lien_nhu","delta":12}]),
    choice('B', 'Giữ dây, đánh đèn dọc lối cho hai người.', END, [[N, 'Ngươi đổi chỗ dây đang sờn, cắm đèn ở từng điểm chuyển chân. Hách Liên Như đưa đứa trẻ qua theo vệt sáng; Triệu Thiết Sơn thu dây sau người cuối.']], [{"key":"da_danh_dau_duong_ben","delta":1},{"key":"hao_cam_hach_lien_nhu","delta":10}])
  ]),
  hq_40_ben_cu: scene('hq_40_den_ben_doi', 'Bến đò biên giới · Bờ bên kia', 'duong_nui', [
    [N, 'Người gác soi đèn vào chiếc đò bỏ. Đứa trẻ co dưới mái rách, tay giữ một chiếc giày làm vũ khí.'],
    [NHU, 'Nó đây! Hạ đèn xuống! Rọi vào mặt thế kia nó lên bến bằng cách nào?'],
    [TRIEU, 'Ván gãy từ tháng trước. Bờ kia muốn sang đây đều phải vòng qua chỗ lính... Ta biết phải hỏi ai rồi.']
  ], [
    choice('A', 'Đưa trẻ lên, buộc người gác ghi đúng sự việc.', END, [[N, 'Ngươi đỡ đứa trẻ lên, đặt chiếc giày cạnh sổ trạm. Người gác ghi đã đuổi nhầm người, ký trước Triệu Thiết Sơn rồi gạch lệnh tìm gian tế từ lời báo của chính ông ta.']], [{"key":"co_ban_khai_nguoi_gac","delta":1},{"key":"hao_cam_hach_lien_nhu","delta":10}]),
    choice('B', 'Cùng Triệu Thiết Sơn mở lối qua cho hai bờ.', END, [[N, 'Ngươi ghép lại ván, Hách Liên Như dẫn đứa trẻ lên trước. Triệu Thiết Sơn và người gác cùng ký lệ qua bến; tấm bảng mới được treo cạnh đường ván ngay trong đêm.']], [{"key":"da_mo_loi_ben_doi","delta":1},{"key":"hao_cam_hach_lien_nhu","delta":12}])
  ])
};

const routes = {
  mq_01_s1: { A: 'mq_01_duoc_dong', B: 'mq_01_lac_duong', C: 'mq_01_ao_do' },
  mq_01_s2: { A: 'mq_01_quan_tra', B: 'mq_01_quan_tra', C: 'mq_01_quan_tra' },
  mq_02_s1: { A: 'mq_02_so_hang', B: 'mq_02_nguoi_mua', C: 'mq_02_ngan_cham' },
  mq_02_s2: { A: 'mq_02_hop_niem', B: 'mq_02_hop_niem', C: 'mq_02_hop_niem' },
  mq_03_s1: { A: 'mq_03_thu_tay', B: 'mq_03_tien_cong', C: 'mq_03_cua_bep' },
  mq_03_s2: { A: 'mq_03_ngoai_cong', B: 'mq_03_ngoai_cong', C: 'mq_03_ngoai_cong' },
  mq_04_s1: { A: 'mq_04_re_cay', B: 'mq_04_gia_tin', C: 'mq_04_khach_khong_moi' },
  mq_04_s2: { A: 'mq_04_hop_tre', B: 'mq_04_hop_tre', C: 'mq_04_hop_tre' },
  mq_05_s1: { A: 'mq_05_ho_tong', B: 'mq_05_hoa_mu', C: 'mq_05_cong_dong' },
  mq_05_s2: { A: 'mq_05_ten_tren_da', B: 'mq_05_ten_tren_da', C: 'mq_05_ten_tren_da' },
  mq_06_s1: { A: 'mq_06_giu_nguoi', B: 'mq_06_ghe_trong', C: 'mq_06_phong_kin' },
  mq_06_s2: { A: 'mq_06_so_trang', B: 'mq_06_so_trang', C: 'mq_06_so_trang' },
  mq_07_s1: { A: 'mq_07_tinh_mach', B: 'mq_07_co_gay', C: 'mq_07_da_nut' },
  mq_07_s2: { A: 'mq_07_den_cuoi', B: 'mq_07_den_cuoi', C: 'mq_07_den_cuoi' }
};

const quests = {
  hq_38_la_thu_khong_gui: {
    name: 'Túi Vải Áo Vá, Thư Chưa Kịp Gửi', kind: 'hidden', order: 138,
    loc: 'loc_thanh_van_son_mon', sub: null, zone: 0, realm: [0, 6], when: { done: Q[0] },
    hint: 'Sau biến cố Bách Thảo Lĩnh, Tô Vân Hân thường ngồi lặng lẽ ở bậc đá chờ khách cùng một chiếc túi vải cũ sờn.',
    summary: 'Tô Vân Hân đã thu xếp di vật của sư đệ mất ở Bách Thảo Lĩnh. Trong túi áo còn một lá thư nhờ mẫu thân đừng may thêm áo mới; nàng chưa quyết có trao lại cùng đồ cũ hay không.',
    reward: { stone: 80 }, first: 'hq_38_s1', stages: ['hq_38_s1', 'hq_38_ve_nha', 'hq_38_bac_them']
  },
  hq_39_so_no_mac_tieu: {
    name: 'Sạp Thuốc Đóng Sớm, Dấu Mực Cổ Tay', kind: 'hidden', order: 139,
    loc: 'loc_van_bao_thanh', sub: null, zone: 1, realm: [1, 1], when: { done: Q[2] },
    hint: 'Sạp thuốc cuối phố Vạn Bảo Thành hôm nay đóng cửa sớm bất thường. Nghe đồn có kẻ đang cầm sổ nợ đi truy tìm tung tích Trần Mặc Tiêu.',
    summary: 'Dấu mực bạc trên tay Trần Mặc Tiêu là dấu nhận việc của Lầu Ám. Sổ nợ và chuyến hàng cuối đang buộc hắn chọn giữa tiếp tục giấu chuyện hay tự khai phần đã làm.',
    reward: { stone: 120 }, first: 'hq_39_s1', stages: ['hq_39_s1', 'hq_39_so_no', 'hq_39_cua_kho']
  },
  hq_40_den_ben_doi: {
    name: 'Bãi Sậy Đêm Lên, Đèn Soi Bến Đôi', kind: 'hidden', order: 140,
    loc: 'loc_huyet_cot_bao_gioi', sub: null, zone: 2, realm: [2, 4], when: { done: Q[4] },
    hint: 'Hách Liên Như và Triệu Thiết Sơn đang gấp rút tìm người cầm đèn xuống bến tìm kiếm trước khi nước triều dâng cao.',
    summary: 'Một đứa trẻ Huyết Cốt bị đuổi khỏi bến vì người gác nghi là gian tế. Hách Liên Như tìm xuống bãi sậy, còn Triệu Thiết Sơn giữ những ngọn đèn cuối trên bờ nước đang dâng.',
    reward: { stone: 180 }, first: 'hq_40_s1', stages: ['hq_40_s1', 'hq_40_bai_say', 'hq_40_ben_cu']
  }
};

// Chọn ký ức đầu tiên khớp điều kiện. Hành vi gây tổn thương được nhắc trước tình thân.
const recalls = {
  mq_01_s2: [remember('mq_01_s1', 'B', [[N, 'Tô Vân Hân cuối cùng cũng tìm thấy thi thể sư đệ sâu bên trong khe đá. Nàng chỉ nhờ ngươi giữ lấy lối ra, tuyệt nhiên không nhắc nửa lời tới chuyện ngươi bỏ chạy lúc nãy.']])],
  mq_02_s2: [remember('mq_02_s1', 'B', [[N, 'Rời khỏi con ngõ tối sau chợ, ngươi lặng lẽ quay về lò số ba. Lục Dược Trần vẫn đang chăm chú xem xét đám cặn thuốc, hoàn toàn không hay biết củ sâm kia đã bị đem đi bán tháo.']])],
  mq_03_ngoai_cong: [remember('mq_03_s2', 'C', [[N, 'Trần Mặc Tiêu đã đứng đợi sẵn ngoài cổng thành, trong tay cầm một cuộn địa đồ mới tinh vừa mua từ sạp chép giấy ven đường. Đường nét vẽ trên đó lại giống hệt cuộn da thú trong phiên đấu giá.']])],
  mq_04_s1: [remember('mq_03_s2', 'B', [[N, 'Mạc Trường Canh liếc nhìn vệt máu khô còn đọng nơi góc bản đồ. Ông điềm nhiên đặt cuộn da thú sang một bên, đẩy chén trà nóng tới trước mặt nhưng lại chưa hề mở miệng mời ngươi ngồi xuống.']])],
  mq_04_s2: [remember('mq_04_s1', 'C', [[MAC, 'Chuyện vô lễ ban nãy lão phu vẫn còn nhớ rõ. Tiểu hữu chỉ được phép đứng nhìn miếng ngọc, tuyệt đối không được tự ý mang đi.']])],
  mq_05_s2: [remember('mq_05_s1', 'C', [[N, 'Đám lính gác dừng bước ngay mép tế đàn, ánh mắt căm hờn không rời khỏi lưng ngươi. Hách Liên Cốt chẳng buồn hỏi tới chuyện túi Cốt Ngọc bị cướp, chỉ lạnh nhạt ra hiệu bảo ngươi lấy mảnh Thanh Long ra trước.']])],
  mq_05_ten_tren_da: [
    remember('mq_05_s2', 'C', [[N, 'Ngươi bị lính gác áp giải thẳng ra ngoài ngay sau khi cưỡng đoạt mảnh Bạch Hổ. Giọng nói khàn đục của Hách Liên Cốt vẫn vọng theo sau lưng; lão không giữ người lại, nhưng hàng binh sĩ hai bên tuyệt nhiên chẳng ai chịu thu thương.']]),
    remember('mq_05_s1', 'C', [[N, 'Một tên hộ vệ lầm lì bám sát theo ngươi suốt dọc lối xuống. Hách Liên Cốt vẫn nói chuyện dấu ấn, còn món nợ cướp ngọc ngoài hoang nguyên thì vẫn để tộc nhân ghi sổ riêng.']])
  ],
  mq_06_s1: [{ when: { done: 'hq_38_la_thu_khong_gui' }, lines: lines([[N, 'Nhìn thấy bóng dáng ngươi bước vào, Tô Vân Hân khẽ gật đầu. Bên chuôi kiếm của nàng vẫn còn buộc chặt mảnh vải cũ lấy từ túi áo hôm nào xuống núi.']]) }],
  mq_06_so_trang: [
    remember('mq_06_s1', 'B', [[THAM, 'Chuyện trưởng lão bị hạ sát, tông quy Thanh Vân sẽ ghi chép minh bạch cả người ra tay lẫn tình thế nguy cấp lúc ấy. Trước mắt ta còn phải lo bảo vệ những người chưa bị gieo ấn.']]),
    remember('mq_06_s1', 'A', [[THAM, 'Trưởng lão giữ được tính mạng là tốt rồi. Ta sẽ sai người tìm phương pháp nhổ bỏ tà ấn, trong lúc này chớ nên gặng hỏi dồn ép chuyện cũ.']]),
    remember('mq_06_s1', 'C', [[THAM, 'Trưởng lão đã được chuyển sang tĩnh thất có trận pháp cách ly. Sổ trực điện do đích thân ta nắm giữ, không một đệ tử nào được phép tự ý sửa đổi.']])
  ],
  mq_07_s1: [
    remember('mq_06_s1', 'B', [[N, 'Tô Vân Hân dẫn theo toán đệ tử hộ pháp Thanh Vân kéo lên núi. Nàng đón lấy trận kỳ, lạnh nhạt dặn dò đệ tử giữ chắc đường lui rồi lặng lẽ đứng vào trận vị, tuyệt nhiên chẳng buồn nói riêng với ngươi nửa câu.']]),
    { when: { done: 'hq_40_den_ben_doi' }, lines: lines([[N, 'Dưới chân nhai mịt mù sương gió, Triệu Thiết Sơn thắp sáng hàng đèn đánh dấu lối xuống hệt như đêm ở bến đò năm nào. Phía ngoài cùng, Hách Liên Như vẫn một mình đứng giữ đoạn đường hiểm yếu nhất.']]) }
  ],
  mq_07_s2: [
    remember('mq_07_s1', 'B', [[N, 'Những kẻ bị thương đã rút khỏi ngoại trận. Bình linh đan ngươi để lại vẫn nằm chỏng chơ cạnh cán trận kỳ gãy đôi, chẳng rõ Tô Vân Hân có chịu mang theo hay không.']]),
    { when: { done: 'hq_39_so_no_mac_tieu' }, lines: lines([[N, 'Trong túi trữ vật vẫn còn giữ bản chép dấu mực bạc ở Vạn Bảo Thành. Vệt sáng đen vừa lóe lên trong tay áo Thẩm Mặc ban nãy lại có đúng một nét cong y hệt hình triện ấy.']]) }
  ],
  hq_38_s1: [
    remember('mq_06_s1', 'B', [[N, 'Tô Vân Hân đặt túi di vật giữa hai người, giữ chỗ ngồi cách xa một bậc. Chuyện Hoàng Phong Tử bị ngươi hạ sát chưa có lời hòa giải; hôm nay nàng chỉ mở lá thư của sư đệ.']])
  ],
  hq_39_s1: [
    remember('mq_03_s1', 'C', [[TRAN, 'Ở Lầu Thiên Cơ, ngươi đổi túi để Tạ hội chủ khỏi thấy đồ. Ta từng làm thế. Vết trên tay này là lần họ bắt được.']])
  ],
  hq_40_s1: [
    remember('mq_05_s2', 'C', [[N, 'Hách Liên Như đặt đèn xuống bàn, không đưa qua tay ngươi. Nàng vẫn nhớ việc ngươi cướp ở tế đàn, nhưng lấy bút gạch tiếp lối tìm đứa trẻ để ngươi lựa chọn.']]),
    remember('mq_05_s1', 'C', [[NHU, 'Lấy Cốt Ngọc nhanh tay lắm mà? Đêm nay giữ dây cho đứa trẻ. Đèn trên bàn, ngoài ra chẳng có gì cho ngươi lấy đâu.']])
  ],
  hq_40_bai_say: [
    remember('mq_05_s1', 'C', [[N, 'Hách Liên Như nhớ vụ Cốt Ngọc, tự kiểm nút dây phía ngươi thêm một lần. Xong rồi nàng mới xuống doi bùn; đầu dây còn lại vẫn buộc vào cọc Triệu Thiết Sơn đang giữ.']])
  ]
};

function apply(data) {
  for (const [id, quest] of Object.entries(quests)) data.QUESTS[id] = structuredClone(quest);
  for (const [id, stage] of Object.entries(stages)) {
    data.STAGES[id] = structuredClone(stage);
    const ids = data.QUESTS[stage.quest].stages;
    if (!ids.includes(id)) ids.push(id);
  }
  for (const [id, next] of Object.entries(routes))
    for (const c of data.STAGES[id].choices) c.goto = next[c.id];
  for (const [id, rows] of Object.entries(recalls)) data.STAGES[id].recalls = structuredClone(rows);
  // Những cặp cảnh cũ có màn sau bị bỏ qua hoặc tự trỏ lại chính nó.
  for (const q of Object.values(data.QUESTS)) if (q.kind === 'hidden' && q.stages.length === 2) {
    for (const c of data.STAGES[q.first].choices) c.goto = q.stages[1];
    for (const c of data.STAGES[q.stages[1]].choices) c.goto = END;
  }
}

module.exports = { apply, stages, routes, quests, recalls };
