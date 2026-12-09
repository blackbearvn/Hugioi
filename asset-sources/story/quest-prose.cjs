/* Văn bản biên tập của chuỗi nhiệm vụ Hạ Giới.
 * Mỗi câu: [người nói, lời thoại]. Mỗi lựa chọn: [nhãn, các câu phản hồi].
 * Chỉ thay văn bản; ID, điều kiện, hiệu ứng, phần thưởng và đường đi do bộ sinh giữ nguyên.
 * Tái sinh: node tools/build-quest-chain.cjs --prose-only
 */
'use strict';
const N = 'narrator', P = 'player';
const VAN = 'Tô Vân Hân', TRAN = 'Trần Mặc Tiêu', HOANG = 'Hoàng Phong Tử';
const DUOC = 'Lục Dược Trần', BACH = 'Bạch Vô Thường', TA = 'Tạ Phù Sinh';
const HUYEN = 'Huyền Tịch', MAC = 'Mạc Trường Canh', NHU = 'Hách Liên Như', COT = 'Hách Liên Cốt';
const THAM = 'Thẩm Thanh Xuyên', MOC = 'Thẩm Mặc', LAM = 'Lam Nguyệt Nhi', UYEN = 'Lam Trạch Uyên';
const TAN = 'Tần Phong', TRIEU = 'Triệu Thiết Sơn', DIEP = 'Diệp Thanh Linh', LY = 'Lý Thanh Phong';

const summaries = {
  mq_01_hon_dang_bach_thao: 'Hồn đăng vừa tắt, Tô Vân Hân đã vội vã tìm tới Bách Thảo Lĩnh. Nơi khe đá phía bắc, thứ bùn đen lạnh thấu xương vẫn đang âm thầm rỉ ra từ vách núi.',
  mq_02_lo_thuoc_nhiem_ta: 'Lò địa hỏa ở Đan Đỉnh Thành đột ngột bốc khói đen. Lục Dược Trần nhận ra dược liệu đã bị rút cạn sinh khí từ bên trong; dấu triện hàng lại dẫn thẳng về Vạn Bảo Thành.',
  mq_03_dau_gia_van_bao: 'Tại Lầu Thiên Cơ, một kẻ đeo mặt nạ bạc đem bán địa đồ Thanh Mộc Cốc với giá rẻ khác thường. Thứ hắn thực sự nhắm tới e rằng chẳng phải vài khối linh thạch.',
  mq_04_thanh_moc_thanh_long: 'Tu sĩ U Minh đã kéo tới vây kín bên ngoài Thanh Mộc Cốc. Mạc Trường Canh vẫn ung dung ngồi nhấp trà, trong khi món gia bảo cất giữ nơi mật thất chợt nổi lên dị động.',
  mq_05_huyet_cot_bach_ho: 'Trên hoang nguyên cát đỏ, Huyết Sứ đang áp giải lũ trẻ ma tộc. Vượt qua cuộc vây sát đẫm máu ấy là Huyết Cốt Bảo Giới cùng lời thách thức sinh tử của một vị lão tổ.',
  mq_06_chap_phap_thanh_van: 'Cứ mỗi đêm trăng tròn, Hoàng Phong Tử lại đánh mất thêm một mảng ký ức. Tô Vân Hân dốc lòng muốn cứu vị trưởng lão, nhưng đạo tà ấn ẩn sâu trong thức hải lão đang từng bước thức tỉnh.',
  mq_07_hoa_than_kiep: 'Trên đỉnh Vong Hư Nhai, hộ kiếp thanh chung đã vỡ tan thành hai mảnh mà tầng lôi cuối cùng vẫn chưa chịu giáng xuống. Phía ngoài đại trận, Thẩm Mặc đứng lặng lẽ, trong tay áo rộng âm thầm giấu một viên hắc ngọc.',
  hq_01_day_han_tuyen: 'Lam Nguyệt Nhi có chìa ngọc mở Hàn Tuyền, còn người của nhị thúc giữ cửa động. Một mảnh áo mắc dưới băng là dấu vết cuối cùng của huynh trưởng nàng.',
  hq_02_ma_tu_hoan_luong: 'Tần Phong trốn khỏi huyết đàn với một ổ huyết trùng trong vai. Hắn biết lối vận chuyển của U Minh, nhưng người đuổi bắt đã tới sát bờ đầm.',
  hq_03_thanh_tay_hoang_phong: 'Phép thanh tẩy đã chạm được chiếc móc đen trong thức hải Hoàng Phong Tử. Muốn lấy nó ra, cần giữ trưởng lão tỉnh táo khi ký ức cũ tràn về.',
  hq_04_so_sach_lau_am: 'Những chuyến hàng lỗ vốn trong sổ Lầu Ám dừng đúng nơi có di vật Tứ Tượng. Tạ Phù Sinh cần biết đoàn xe nào vẫn chưa rời khỏi thành.',
  hq_05_bia_da_lac_nhat: 'Triệu Thiết Sơn tìm thấy bia đá lộ ra sau gió cát. Sáu danh hiệu còn đọc được; chỗ khắc tên đối thủ của họ đã bị đục sâu tới tận lõi đá.',
  hq_06_khieu_huyet_81: 'Diệp Thanh Linh đang mở khiếu huyệt thứ tám mươi mốt thì dược lực chuyển lạnh. Lớp cặn trong bình đan mang dấu hàng của Lầu Ám.',
  hq_14_hon_dang_khong_tat: 'Thanh kiếm gãy khiến hồn đăng của sư đệ Tô Vân Hân chớp sáng lần nữa. Ánh đèn chỉ giữ được vài hình ảnh nơi khe đá, không đủ gọi người đã mất trở về.',
  hq_21_tranh_chap_tinh_thiet: 'Huyết phiên chặn cửa mỏ Tinh Thiết trong lúc thợ mỏ vẫn ở dưới hầm. Thẩm Thanh Xuyên ghìm chân người giữ phiên, để ngươi mở một lối thoát.',
  hq_22_dan_phuong_thanh_tam: 'Mẻ Thanh Tâm Đan của Lục Dược Trần cuối cùng không còn nứt vỏ. Bạch Vô Thường muốn thử liều trước khi chép công thức vào sổ Đan Các.',
  hq_27_loi_day_thanh_moc: 'Mạc Trường Canh để dở việc tỉa linh chi khi ngươi tới. Trên bàn là Trường Xuân Đạo Kinh và bản ghi những lần ông tự dừng trước cửa Hóa Thần.',
  hq_31_cho_den_duoc_lieu: 'Tại khu lò phế Đan Đỉnh Thành, người giao sâm bọc sáp đen đang chờ đổi ca tuần. Bạch Vô Thường nhận ra cách niêm hàng trên chiếc giỏ của hắn.',
  hq_32_ruou_xuong_huyet_cot: 'Hách Liên Như mang rượu tới vách khắc tên người tử trận. Triệu Thiết Sơn nhận ra một cái tên nhân tộc bị cát lấp gần hết.',
  hq_33_thanh_van_tay_kiem: 'Tô Vân Hân dẫn ngươi xuống Tẩy Kiếm Trì vừa mở phong bế. Mỗi lớp nước giữ một loại kiếm ý; lớp sâu nhất vẫn vương sát niệm.',
  hq_34_ly_thanh_phong_buon_lau: 'Lý Thanh Phong đưa Cốt Ngọc vào kho Đan Các giữa đêm. Ông nói đó là tiền đổi thuốc giải độc, nhưng dấu nhận hàng chưa có trong sổ công khai.',
  hq_36_hoang_phong_tu_phuc_hoi: 'Hoàng Phong Tử mang sổ trực Chấp Pháp Đường tới bia tổ sư. Ông đã đánh dấu những trang có chữ ký của chính ông trong thời gian bị gieo ấn.',
  hq_37_lam_trach_uyen_giao_quyen: 'Lam Trạch Uyên trao việc giữ tộc lục cho Lam Nguyệt Nhi. Việc đầu tiên nàng làm là mở hồ sơ Hàn Tuyền trước toàn bộ trưởng lão.',
  sq_hg_vong_hu_nhai: 'Chủ quán ven Vong Hư Nhai bắt gặp người áo xám nhét ngọc giản vào khe đá mỗi đêm. Đêm nay, tiếng đá chạm nhau vọng lên từ phía dưới vách.',
  sq_hg_hac_thuy_dam: 'Tơ Huyết Tâm Chu chắn ngang luồng đò Hắc Thủy. Con thuyền cuối cùng còn đi được đã bị độc dịch ăn thủng một mảng ván.',
  sq_hg_bach_thao_linh: 'Trần Mặc Tiêu tìm được Huyết Ngọc Sâm đủ tuổi, còn Bạch Vô Thường đã mang dụng cụ tới. Một con Mộc Linh Xà nằm cuộn ngay dưới rễ sâm.',
  sq_hg_van_bao_thanh: 'Tạ Phù Sinh đóng cửa phòng giám định sau khi tàn kiếm Tây Mạc tự cắt đứt một sợi chỉ thử. Vết rỉ trên sống kiếm vừa lộ ra nét phong ấn.',
  sq_hg_thanh_moc_coc: 'Mầm linh chi bên giếng Thanh Mộc Cốc đồng loạt rũ xuống. Mạc Trường Canh đưa ngươi một gáo nước, dặn phải tưới trước khi nắng qua tường.',
  sq_hg_vong_hu_nhai_2: 'Lâm Kính chỉ cho ngươi chuôi kiếm mắc trong vách Vong Hư Nhai. Dây cũ của hắn ngắn hơn đoạn đường xuống chỗ sư huynh đã ngã.',
  sq_hg_vong_hu_nhai_3: 'Phong Nhận Ưng tha túi thuốc của Trần Mặc Tiêu lên tổ. Gói chống độc đang mắc bên ngoài, ngay chỗ gió quất mạnh nhất.',
  sq_hg_vong_hu_nhai_4: 'Tô Vân Hân tìm được trận dẫn lôi dưới lớp rêu Vong Hư Nhai. Một đoạn trận văn đứt đúng nơi địa mạch đổi hướng.',
  sq_hg_hac_thuy_dam_2: 'Dây cứu hộ của Triệu Thiết Sơn chưa tới được người thợ săn mắc bùn. Thân cây hắn bám đang lún từng đốt xuống làn chướng khí.',
  sq_hg_hac_thuy_dam_3: 'Hắc Liên sắp nở ở Hắc Thủy Đàm. Âm Sát Tử giăng huyết phiên quanh hoa, nhưng dòng nước vừa đổi chiều làm hở một góc trận.',
  sq_hg_hac_thuy_dam_4: 'Ngạc Long vốn nằm yên dưới bến đò nay liên tiếp húc thuyền. Lão lái đò nhìn thấy một mảnh đá đen mắc trong hàm nó.',
  sq_hg_huyen_bang_coc_1: 'Hàn Băng Lang tràn xuống cửa Huyền Băng Cốc vì thiếu mồi. Lam Nguyệt Nhi giữ cổng dược viên, chờ một lối dẫn chúng trở lại núi.',
  sq_hg_huyen_bang_coc_2: 'Băng tinh bít cửa mỏ Hàn Ngọc, đẩy cột chống nghiêng khỏi chân đá. Lam Trạch Uyên đã cho thợ lui ra trước khi mở mỏ lại.',
  sq_hg_thanh_moc_coc_2: 'Mộc Linh Xà làm tổ dưới cổ thụ giữ trận Thanh Mộc Cốc. Rễ chính và vảy rắn xen chặt vào nhau, không thể quét kiếm đuổi cả ổ.',
  sq_hg_thanh_moc_coc_3: 'Một người bị thương gõ vào màn sương Thanh Mộc Cốc. Dấu truy tung trên cổ tay hắn vẫn sáng sau mỗi nhịp thở.',
  sq_hg_van_bao_thanh_2: 'Đoàn xe Tinh Thiết mất dấu giữa hai trạm đường tây. Tạ Phù Sinh trải tờ báo trạm còn thiếu chữ ký của người áp tải lên bàn.',
  sq_hg_van_bao_thanh_3: 'Một túi trữ vật bị tráo ngay trước sạp vải Vạn Bảo Thành. Kẻ vừa hô bắt trộm lại đứng chắn đúng tầm mắt người mất túi.'
};

const stages = {
  mq_01_s1: {
    lines: [
      [N, 'Một đạo kiếm quang lạnh lẽo xé toạc màn sương sớm. Tô Vân Hân thu kiếm đáp xuống lối mòn, tay trái nâng ngọn hồn đăng đã tắt lịm; năm ngón tay nàng siết chặt chuôi kiếm đến mức các khớp xương trắng bệch, khí tức quanh thân tuy cố nén vẫn ẩn hiện sát cơ. Ngươi khẽ lùi nửa bước, thu liễm linh lực về đan điền, tay phải lặng lẽ đặt lên túi trữ vật phòng bị bất trắc.'],
      [VAN, 'Hai vị, khoan đi đã! Hồn đăng của sư đệ ta vừa tắt ở hướng bắc. Ta đã tìm quanh mấy lượt mà vẫn không thấy người... Hai vị từ phía ấy tới, có từng gặp đệ tử Thanh Vân không?'],
      [TRAN, 'Ôi chao, tiên tử bình tĩnh! Tại hạ chỉ là kẻ hái thuốc kiếm sống qua ngày, tay còn chẳng có nổi một món pháp bảo ra hồn. Muốn tìm người thì cứ hỏi, hà tất vừa mở miệng đã để mũi kiếm chào đón thế này?'],
      [VAN, 'Ta đang hỏi vị tiểu hữu này. Trong khe đá phía trước rốt cuộc có chuyện gì? Nói rõ cho ta nghe.'],
      [P, 'Vãn bối chỉ thấy vách núi nứt ra một đường, bên trong rỉ thứ bùn đen lạnh buốt. Lúc rời đi, vãn bối không gặp ai cả. Nếu tiên tử không tin, có thể tự mình tới xem.'],
      [TRAN, 'Ta cũng thấy vậy! Mấy gốc linh thảo ven khe héo rũ cả rồi, lá còn chưa kịp rụng đã khô quắt. Chậc, nơi ấy có gì đó không lành đâu.'],
      [VAN, 'Dẫn ta tới đó. Sư đệ ta mất tích ở gần đây, sống hay chết cũng phải tìm được một lời giải thích. Ta không thể cứ thế trở về!']
    ],
    choices: {
      A: ['Dẫn Tô Vân Hân trở lại khe đá, cùng nàng tìm tung tích sư đệ.', [[P, 'Tiên tử theo vãn bối. Chỗ vách nứt nằm khuất sau tảng đá phủ đầy rêu xanh kia.'], [VAN, 'Đa tạ ngươi. Qua đoạn này nhớ đi sát phía sau ta. Thứ bùn đen kia rất quỷ dị, chỉ cần chạm phải một chút cũng chưa biết sẽ xảy ra chuyện gì.']]],
      B: ['Ném đá đánh lạc hướng rồi lẩn vào rừng, mặc nàng tự tìm.', [[N, 'Thấy sát khí trên người nữ tử Thanh Vân quá nặng, ngươi thầm nhủ việc tông môn đại phái chớ nên dính vào làm gì cho rước họa. Viên đá vừa chạm vách núi, ngươi đã mượn thế lách gọn vào bụi rậm. Một đạo kiếm khí bén ngọt chém đứt cành cây ngay sau lưng, ngươi chẳng dám ngoái đầu, vội rẽ khỏi lối mòn.'], [VAN, 'Đứng lại! Ta còn chưa hỏi xong!']]],
      C: ['Chỉ lối tới khe đá, đồng thời nhắc tới bóng áo đỏ hướng đầm lầy.', [[P, 'Khe đá nằm ngay phía trước. Khi rời đi, vãn bối thoáng thấy một bóng áo đỏ men theo lối mòn đi xuống phía đầm lầy.'], [VAN, 'Ta đã ghi nhớ. Trước hết xem xét khe đá, chớ để kẻ khác có thì giờ xóa sạch dấu vết.']]]
    }
  },
  mq_01_s2: {
    lines: [
      [N, 'Tô Vân Hân nhẹ nhàng đặt thi thể sư đệ lên khoảnh đất khô ráo. Nàng cởi chiếc ngoại bào phủ lên thân xác hắn; bàn tay còn chưa kịp rời khỏi góc áo thì ngoài cửa khe đã vang lên tiếng bước chân trầm ổn.'],
      [N, 'Một luồng uy áp nặng nề như núi chợt giáng xuống cửa khe, khiến linh lực trong đan điền ngươi như muốn đông cứng lại. Hoàng Phong Tử đứng sừng sững trên mỏm đá, vạt áo bào không gió mà tự động. Duy chỉ có bàn tay trái giấu kỹ trong tay áo rộng của lão đang khẽ co giật không yên.'],
      [HOANG, 'Vân Hân! Thu liễm thi thể, lập tức mang về sơn môn. Việc này giao cho Chấp Pháp Đường. Ngươi không cần hỏi thêm!'],
      [VAN, 'Nhưng trưởng lão! Thứ bùn đen này khác hẳn ma khí U Minh. Đệ tử đã tận mắt kiểm tra, tuyệt không dám nói càn. Xin trưởng lão xem qua một lần!'],
      [HOANG, 'Lão phu đã nói rồi, chỉ là độc chướng sơn lâm! Hừ... các ngươi đừng có đào bới thêm. Chuyện này dừng ở đây!'],
      [P, 'Tiền bối thứ lỗi, phía trong vách đá còn lưu một đoạn cổ văn. Nét khắc ấy dường như nối liền thẳng vào khe nứt.'],
      [HOANG, 'Đây là việc nội bộ Thanh Vân! Kẻ ngoài cuộc chớ nhiều lời. Lui xuống ngay!']
    ],
    choices: {
      A: ['Kín đáo giao mẫu bùn cho Tô Vân Hân, nhờ Đan Các tra xét.', [[N, 'Nhân lúc cúi người thu dọn hành trang, ngươi lén nhét bình ngọc nhỏ đã niêm kín vào lòng bàn tay nàng, thần thức không hề để lộ nửa tia dao động.'], [VAN, 'Ta hiểu rồi. Lục tiền bối ở Đan Đỉnh Thành tinh thông dược lý, hẳn sẽ nhận ra lai lịch thứ này.']]],
      B: ['Giấu một mảnh đá nhiễm khí đen, tự mình nghiên cứu.', [[N, 'Mảnh đá vừa lọt vào túi trữ vật, một luồng hàn khí âm độc lập tức men theo thần thức đánh ngược lại. Ngươi rùng mình, vội vàng bấm quyết phong kín miệng túi.'], [P, 'Chỉ một mảnh đá nhỏ mà tà khí đã nặng đến vậy... Không rõ căn nguyên thì tuyệt đối không thể tùy tiện vận linh lực chạm vào nó.']]],
      C: ['Ghi nhớ dị trạng của Hoàng Phong Tử rồi lặng lẽ lui đi.', [[N, 'Ngươi cúi đầu cung kính cáo lui, khóe mắt thoáng quét qua bàn tay trái đang run rẩy của vị trưởng lão. Một tu sĩ Nguyên Anh lại chẳng khống chế nổi thân thể, hiển nhiên lão đang phải gồng sức đè nén thứ gì đó cực kỳ đáng sợ.'], [P, 'Chuyện hôm nay tuyệt chẳng đơn giản. Đứng ngoài quan sát, giữ thân trước đã.']]]
    }
  },
  mq_02_s1: {
    lines: [
      [N, 'Nắp đan lô chợt bật tung giữa tiếng nổ trầm đục. Khói xám cuồn cuộn tràn qua nền gạch đá, mang theo thứ mùi tanh lạnh quen thuộc mà ngươi từng ngửi thấy ở khe đá Bách Thảo Lĩnh. Ngươi lập tức nín thở, vận chuyển linh lực hộ thể ngăn luồng khí độc xâm nhập kinh mạch.'],
      [DUOC, 'Không đúng... Hỏa hầu ổn, linh trận cũng không hỏng. Vậy vấn đề nằm ở dược liệu! Bạch Vô Thường, nói mau, lô Huyết Ngọc Sâm này ngươi thu mua từ đâu?'],
      [BACH, 'Dạ... dạ, từ sạp phía tây thành ạ! Tiểu nhân đã kiểm tra dấu hàng mấy lượt, rõ ràng là hàng từ Vạn Bảo Thành chuyển tới. Oan cho tiểu nhân quá!'],
      [P, 'Tiền bối, thứ bùn đen ở Bách Thảo Lĩnh có mùi rất giống thế này. E rằng lô dược liệu đã bị thứ tà khí kia xâm thực từ trước khi đưa vào lò.'],
      [DUOC, 'Không đơn giản là nhiễm tà khí! Sinh khí trong lõi sâm đã bị rút sạch, vậy mà vỏ ngoài vẫn nguyên vẹn. Thủ đoạn này... lão phu chưa từng gặp.'],
      [BACH, 'Tiểu nhân có cắt thử một củ rồi ạ! Ruột sâm vẫn trắng muốt, nhìn chẳng khác gì hàng tốt. Vòng đen này chỉ hiện ra sau khi đưa vào lò... thật kỳ quái!'],
      [DUOC, 'Cầm lệnh bài của lão phu tới Vạn Bảo Thành. Hỏi cho rõ từng người đã qua tay lô hàng này! Chớ bỏ sót một mắt xích nào, nếu không hậu quả khó lường.']
    ],
    choices: {
      A: ['Nhận lệnh bài điều tra, gửi phù truyền âm cho Tô Vân Hân cùng đề phòng.', [[P, 'Vãn bối xin lãnh mệnh tra xét. Việc này có liên can tới Thanh Vân, cũng nên truyền tin để Tô đạo hữu sớm ngày đề phòng.'], [DUOC, 'Phải lắm. Hỏng một lò đan còn có thể khai lò luyện lại; để thứ độc vật này lọt vào miệng kẻ tu hành mới thực sự là đại họa.']]],
      B: ['Giấu một củ sâm nhiễm tà, đem bán ở hắc thị lấy linh thạch.', [[N, 'Ngươi thầm nhủ lò đã nổ thì giữ lại một củ cũng chẳng ai hay, liền lén giấu củ sâm vào lớp giấy niêm phong. Tới hắc thị, một kẻ trùm kín mặt trả đủ số linh thạch, thậm chí chẳng thèm hỏi nửa lời về xuất xứ.'], [P, 'Hắn biết rõ đây là thứ gì mà vẫn chịu chi mạnh tay như vậy. Số linh thạch này cầm trong tay quả thực chẳng yên ổn chút nào.']]],
      C: ['Học cách nhận biết dược liệu nhiễm tà trước khi âm thầm điều tra.', [[P, 'Bạch đạo hữu, cho ta xem lại mặt cắt của củ sâm. Mai này đụng phải, ta cần nhận ra ngay từ cái nhìn đầu tiên.'], [BACH, 'Đạo hữu nhìn kỹ vòng đen mờ sát phần lõi này. Chớ dại ghé mũi ngửi gần; cứ dùng ngân châm đâm thử, đầu châm sẽ lập tức lạnh buốt.']]]
    }
  },
  mq_02_s2: {
    lines: [[N, 'Lục Dược Trần phất tay dập tắt địa hỏa, cẩn thận gắp từng mẩu sâm cháy đen xếp vào một chiếc hộp ngọc riêng biệt.'], [DUOC, 'Dấu triện hàng hóa có thể làm giả, nhưng thủ pháp bào chế dược liệu thì khó lòng thay đổi. Giữ kỹ những mẫu vật này.'], [P, 'Vãn bối sẽ mang đi so xét với lô hàng ở Vạn Bảo Thành.'], [DUOC, 'Chớ để đối phương phát giác ngươi đã nhìn ra manh mối. Kẻ dám hạ thủ vào đan dược tuyệt đối sẽ chẳng nương tay với người đi tra xét đâu.']],
    choices: {
      A: ['So xét dấu hàng và cặn thuốc, ghi lại chỗ khả nghi.', [[N, 'Ngươi tỉ mỉ chép lại cả nét triện mờ dưới đáy hộp gỗ, rồi niêm phong một phần cặn thuốc làm vật chứng phòng thân.'], [DUOC, 'Cẩn trọng được như vậy là rất tốt. Tới nơi, cứ bắt đầu dò từ kho nhận hàng trước.']]],
      B: ['Chia mẫu thuốc và manh mối cho người của Đan Các cùng giữ.', [[P, 'Vật chứng trọng yếu không nên chỉ giữ trên tay một người. Xin tiền bối cất giữ lại một nửa.'], [DUOC, 'Lão phu sẽ niêm cất vào kho dược liệu. Nhỡ ngươi có gặp chuyện bất trắc dọc đường, dấu vết vẫn còn lưu lại.']]],
      C: ['Lập tức xuất thành, chớ để đường dây buôn lậu dược liệu kịp trở tay.', [[N, 'Ngươi thu lấy lệnh bài, chẳng đợi hộp ngọc nguội hẳn đã sải bước rời khỏi dược phòng.'], [DUOC, 'Đi đường cẩn trọng. Có tin tức thì gửi phù truyền âm về, chớ tự mình đối đầu trực diện với cả đường dây.']]]
    }
  },
  mq_03_s1: {
    lines: [[N, 'Tiếng hạt bàn tính tử kim va vào nhau lách tách chợt khựng lại dưới đầu ngón tay Tạ Phù Sinh. Ánh mắt sắc bén của vị hội chủ lướt qua lệnh bài Đan Các, rồi dừng hẳn trên dấu triện khắc dưới đáy hộp thuốc. Ông không vội mở lời, chỉ lặng lẽ gõ nhẹ ngón tay xuống mặt bàn gỗ trầm, tựa hồ đang cân đo giá trị của kẻ đứng trước mặt.'], [TA, 'Dấu triện là thật, nhưng lô hàng này chưa từng nhập vào sổ Lầu Minh. Hừm... có kẻ đang mượn danh thương hội để vận chuyển thứ gì đó ngoài sổ sách.'], [P, 'Ý hội chủ là... Lầu Ám đang đứng sau đường dây này?'], [TA, 'Đúng vậy. Tên chấp sự mới nhậm chức ở đó quanh năm đeo mặt nạ bạc. Đêm mai chính hắn chủ trì phiên đấu giá tại Lầu Thiên Cơ. Ta muốn xem hắn định giở trò gì.'], [TA, 'Cầm lấy ngọc bài tầng ba. Lão phu không cần ngươi mua được món gì, chỉ cần nhìn cho rõ hắn rao bán thứ gì và những kẻ nào đang tranh nhau mua.']],
    choices: {
      A: ['Nhận thẻ ngọc, hứa báo lại mọi điều mắt thấy tai nghe.', [[P, 'Vãn bối xin lãnh việc này. Những tin chưa được chứng thực sẽ chép riêng một phần, tuyệt đối không để hội chủ phán đoán sai lệch.'], [TA, 'Khá lắm. Giao dịch với kẻ biết phân biệt thật giả, lão phu mới thấy yên tâm phần nào.']]],
      B: ['Yêu cầu trả trước hai trăm linh thạch mới nhận điều tra.', [[TA, 'Ha ha... Chưa bước khỏi cửa đã tính lộ phí, đạo hữu đúng là người biết lo cho túi tiền của đạo hữu. Được, lão phu trả.'], [N, 'Ông đẩy túi linh thạch qua mặt bàn, tiếng cười vẫn ôn hòa đều đặn nhưng ánh mắt sâu thẳm đã nhạt đi vài phần.'], [TA, 'Cầm lấy đi. Lão phu trả đủ số, cũng mong tin tức ngươi mang về đáng với từng khối linh thạch này.']]],
      C: ['Nhận thẻ, giữ kín phần điều tra do Đan Các giao phó.', [[N, 'Ngươi thản nhiên thu lấy ngọc bài cất vào tay áo, chỉ mở miệng hỏi giờ mở cửa cùng lối lên tầng ba, tuyệt nhiên không nhắc nửa lời tới mẫu thuốc Đan Các.'], [TA, 'Người bước chân vào chốn này, ai chẳng có đôi điều khó nói? Ta không ép ngươi khai hết. Chỉ mong chuyện riêng ấy đừng làm hỏng đại sự của đôi bên.']]]
    }
  },
  mq_03_s2: {
    lines: [[N, 'Một cuộn da thú rách nát, ố vàng được đặt trang trọng lên khay ngọc. Kẻ đeo mặt nạ bạc còn chưa cất tiếng, những lời xì xào bàn tán khắp đại sảnh đã bỗng chốc lắng xuống, thay bằng bầu không khí ngột ngạt đầy toan tính.'], [HUYEN, 'Địa đồ dẫn vào Thanh Mộc Cốc. Giá khởi điểm... năm mươi linh thạch.'], ['Khách Đấu Giá', 'Thanh Mộc Cốc ư? Chẳng phải nơi Mạc tiền bối ẩn cư sao? Năm mươi linh thạch mà mua được đường vào đó... rẻ đến mức khiến người ta phải nghi ngờ!'], [HUYEN, 'Lầu Thiên Cơ chỉ bảo đảm địa đồ là thật. Còn bước vào cốc có lấy được thứ mong muốn hay không... ấy là bản lĩnh của chư vị. Ha ha, chẳng lẽ chuyện đó cũng muốn Lầu Minh chịu trách nhiệm?'], [P, 'Giá rẻ bất thường... Hắn cố ý dụ thật nhiều tu sĩ vào Thanh Mộc Cốc. Đây đâu còn là đấu giá, chẳng khác nào phát thiệp mời bước vào bẫy.']],
    choices: {
      A: ['Mua bản đồ, lập tức tới Thanh Mộc Cốc báo tin.', [[N, 'Ngươi thu lấy cuộn da thú rồi lập tức rời khỏi sảnh đấu giá ngay khi tiếng chùy định giá vừa dứt. Phía sau chiếc mặt nạ bạc lạnh lẽo, ánh mắt Huyền Tịch lặng lẽ dõi theo bóng lưng ngươi khuất dần sau rèm châu.'], [P, 'Địa đồ đã truyền ra ngoài, một mình ta mua lại cũng chẳng ngăn nổi dòng người kéo tới. Phải cấp tốc báo cho Mạc tiền bối phòng bị.']]],
      B: ['Phục kích người trúng đấu giá ngoài thành, đoạt lấy bản đồ.', [[N, 'Ngoài cổng tây vắng vẻ, một đạo kiếm quang chợt lóe lên rồi tắt lịm. Ngươi lạnh lùng nhặt cuộn da thú rơi dưới chân kẻ bị thương; từ xa, tiếng chuông cảnh giới của tuần vệ trong thành đã vọng lại dồn dập.'], [P, 'Không thể nấn ná thêm nữa. Đường vào cốc đã nằm trong tay, lập tức khởi hành.']]],
      C: ['Âm thầm bám theo người mua, tìm thế lực đứng sau.', [[N, 'Ngươi thu liễm toàn bộ khí tức, giữ khoảng cách an toàn qua ba con phố lớn, tới khi kẻ mua hàng rẽ ngoặt vào một hẻm nhỏ nơi có đoàn tu sĩ áo sẫm chờ sẵn. Trên vạt áo kẻ dẫn đầu thấp thoáng thêu đường huyết văn của U Minh.'], [P, 'Quả nhiên có kẻ giăng lưới đợi sẵn. Cứ bám theo dấu vết bọn chúng tới Thanh Mộc Cốc xem sao.']]]
    }
  },
  mq_04_s1: {
    lines: [[N, 'Ngoài màn sương xanh bao bọc sơn cốc đã vẳng lại tiếng quát tháo ầm ĩ. Vậy mà trong đình đá, Mạc Trường Canh vẫn thong thả nâng ấm rót trà, mặt nước trong chén phẳng lặng không gợn một vòng tăm.'], [MAC, 'Ngồi xuống uống ngụm trà đã. Có kẻ nào bám theo sau lưng tiểu hữu chăng?'], [P, 'Bẩm tiền bối, địa đồ tiến vào Thanh Mộc Cốc đã bị đem rao bán tại Lầu Thiên Cơ. Đám tu sĩ U Minh hiện đang dò xét ẩn trận ngoài bìa rừng.'], [MAC, 'Tòa ẩn trận này đã theo lão phu chín trăm năm nay, chưa đến mức phải e dè vài tên tiểu tốt dò đường. Chỉ có điều, kẻ đứng sau tung cuộn địa đồ kia thì không thể xem nhẹ.'], [MAC, 'Tiểu hữu bất chấp hiểm nguy vượt vòng vây tới đây, chẳng lẽ chỉ để báo cho lão phu một câu ấy thôi sao?']],
    choices: {
      A: ['Xin giúp gia cố ẩn trận, không cầu báo đáp.', [[P, 'Vãn bối đã thọ một chén trà của tiền bối, cũng nên góp chút sức mọn. Xin tiền bối chỉ rõ trận vị đang cần người trấn giữ.'], [MAC, 'Phương vị phía đông hiện đang thiếu một người dẫn khí. Cầm lấy lá trận kỳ này, tuyệt đối chớ bước chân ra ngoài ba gốc tùng già kia.']]],
      B: ['Đề nghị đổi tin về kẻ chủ mưu lấy linh tài trong cốc.', [[P, 'Vãn bối còn nắm được đôi chút manh mối về đường dây Lầu Ám. Nếu tiền bối muốn nghe tường tận, xin đổi lấy ít linh tài trợ giúp tu hành.'], [MAC, 'Nói thẳng giá cả ngay từ đầu cũng tốt. Tin tức quả thực hữu dụng, lão phu tự khắc sẽ chẳng để tiểu hữu chịu thiệt thòi.']]],
      C: ['Dọa rằng ẩn trận sắp vỡ, ép ông giao cổ vật để “giữ hộ”.', [[N, 'Chén trà bỗng khựng lại giữa không trung. Chỉ một ánh mắt lạnh nhạt của lão giả quét qua, toàn bộ linh lực trong kinh mạch ngươi tức thì như bị núi lớn đè chặt, ngay cả một ngón tay cũng khó nhấc nổi.'], [MAC, 'Muốn đoạt lấy đồ trong tay lão phu, ít nhất cũng phải mở mắt nhìn cho rõ xem tòa đại trận này có dễ vỡ như lời ngươi nói hay không.']]]
    }
  },
  mq_04_s2: {
    lines: [[N, 'Đầu ngón tay ngươi vừa chạm tới miếng cổ ngọc hình vảy rồng, một tiếng long ngâm trầm hùng liền nổ vang chấn động thức hải. Giữa luồng thanh quang chói lòa, ngươi thoáng thấy cả vòm trời xanh thẳm bị xé toạc thành từng mảnh vụn.'], [MAC, 'Quả nhiên... nó nhận ngươi! Gần nghìn năm rồi, lão phu chưa từng thấy mảnh Thanh Long dao động dù chỉ một lần. Tiểu hữu, ngươi rốt cuộc đã làm gì mà khiến nó tỉnh giấc?'], [P, 'Trong thức hải vãn bối vừa hiện cảnh trời đất sụp đổ. Tiếng long ngâm ấy dường như vẫn đang khẩn thiết tìm kiếm một thứ gì.'], [MAC, 'Ha ha... Bảo vật đã tự chọn chủ, lão phu có muốn giữ cũng chẳng được. Mang nó đi đi, nhưng nhớ lời ta: đừng để lòng tham che mắt.'], [MAC, 'Bọc kín lại! Ra khỏi sơn cốc, tuyệt đối đừng để lộ trước mặt người khác. Có những kẻ chỉ cần nhận ra lai lịch của nó là sẵn sàng trở mặt ngay lập tức.']],
    choices: {
      A: ['Nhận mảnh Thanh Long, hứa không dùng nó hại người ngoài cuộc.', [[P, 'Vãn bối xin nhận. Ân oán với U Minh tự mình gánh vác, quyết không liên lụy tới người vô can.'], [MAC, 'Ừ. Cất kỹ vào túi đi, nó lại bắt đầu phát sáng rồi kìa.']]],
      B: ['Hỏi về năm mảnh còn lại trước khi rời cốc.', [[P, 'Trong huyễn ảnh vừa rồi còn ẩn hiện năm luồng khí tức thượng cổ khác. Tiền bối từng nghe qua tung tích những mảnh tương tự chăng?'], [MAC, 'Cổ lục chỉ còn lưu lại đôi câu rời rạc. Muốn tìm hiểu cho tường tận, tiểu hữu buộc phải bước ra khỏi sơn cốc này, tự mình đi gặp những kẻ đang nắm giữ bảo vật còn lại.']]],
      C: ['Thử cưỡng ép hấp thu linh lực trong mảnh ngọc.', [[N, 'Tham niệm nổi lên, ngươi lén vận công thử hút lấy tinh hoa bên trong cổ ngọc. Linh lực vừa chạm tới lõi ngọc đã lập tức bị chấn ngược dữ dội. Tiếng long ngâm hóa thành hàng vạn mũi kim đâm thẳng vào thức hải, ép ngươi phải hộc máu thu công.'], [MAC, 'Dừng tay lại ngay, muốn vỡ nát thức hải mà chết sao? Chưa giải khai được phong ấn thì chớ có cưỡng cầu.']]]
    }
  },
  mq_05_s1: {
    lines: [[N, 'Bánh xe tù nặng nề lún sâu trong lớp cát đỏ rực. Hách Liên Như đứng chắn ngang trước song sắt, máu tươi từ vết chém trên trán chảy dọc xuống cằm; phía sau lưng nàng, ba đứa trẻ ma tộc đang ôm chặt lấy nhau run rẩy. Ngươi thu liễm thân hình sau gò đá, thần thức lặng lẽ quét qua tu vi của Huyết Sứ, thầm tính toán phần thắng nếu ra tay.'], [NHU, 'Đạo hữu! Xin giúp ta phá vòng vây! Bọn U Minh định bắt những đứa trẻ này về Huyết Đàn... Chúng còn nhỏ như vậy, sao có thể để chúng rơi vào tay đám súc sinh ấy!'], ['Huyết Sứ', 'Kẻ nhân tộc kia, khôn hồn thì lui bước. Vì mấy con ma non mà bỏ mạng nơi hoang nguyên này, chẳng đáng một xu đâu.'], [NHU, 'Ngươi nghe rõ rồi đấy! Bọn chúng coi mạng người như cỏ rác. Ta không thể đứng nhìn thêm nữa!'], [P, 'Giữa thanh thiên bạch nhật mà dám áp giải trẻ nhỏ tới huyết đàn… Xem ra U Minh các ngươi đã chẳng còn định che giấu nữa rồi.']],
    choices: {
      A: ['Hợp lực đánh lui Huyết Sứ, hộ tống lũ trẻ về Bảo Giới.', [[N, 'Ngươi tung người vung kiếm chém đứt xiềng xích xe tù. Hách Liên Như lập tức kéo lũ trẻ nhảy xuống, vừa đánh trả vừa bọc hậu rút nhanh về lối mở giữa hai mỏm đá dựng đứng.'], [NHU, 'Đa tạ! Ân tình này ta sẽ ghi nhớ. Mau theo sát ta, cửa Bảo Giới ở ngay phía trước! Đừng để đứa nào tụt lại!']]],
      B: ['Dùng hỏa mù giả làm viện binh Thanh Vân, buộc Huyết Sứ rút lui.', [[N, 'Niệm quyết kích phát phù lục, trong làn khói bụi mù mịt, mấy đạo kiếm quang thanh khiết nối tiếp nhau lóe lên rực trời. Huyết Sứ giật mình ngỡ viện binh Thanh Vân đã kéo tới, lập tức thu hồi huyết phiên, độn quang rút thẳng về hướng tây.'], [NHU, 'Một thân một mình mà phô trương ra được thanh thế của cả đội kiếm tu… Đạo hữu quả thật lắm mưu kế. Mau đưa bọn trẻ rút đi trước khi hắn kịp hoàn hồn.']]],
      C: ['Đánh lén cả hai bên, cướp Cốt Ngọc và túi trữ vật.', [[N, 'Lợi dụng khoảnh khắc song phương giao phong kịch liệt nhất, ngươi bất ngờ tập kích đoạt gọn túi Cốt Ngọc. Hách Liên Như bị phân tâm trúng thêm một chưởng nặng, hộc máu ngã quỵ nhưng vẫn cố xoay người lấy thân che kín cửa lồng sắt.'], [NHU, 'Ta cứ ngỡ gặp được người cứu nạn, hóa ra lại rước thêm một tên cường đạo. Món nợ máu này, Huyết Cốt Tộc nhất định ghi khắc tận xương!']]]
    }
  },
  mq_05_s2: {
    lines: [[N, 'Hách Liên Cốt chậm rãi bước xuống từng bậc tế đàn. Mỗi bước chân của lão đều khiến những đường cốt văn khắc trên nền đá bừng sáng rực rỡ, đồng thời mảnh Thanh Long giấu trong túi trữ vật của ngươi cũng bắt đầu nóng rực lên như hòn than hồng.'], [COT, 'Mảnh Thanh Long trong tay ngươi đang cộng hưởng với mảnh Bạch Hổ của tộc ta. Lấy ra đây! Đừng để lão phu phải nói lần thứ hai.'], [P, 'Là mảnh Thanh Long. Vãn bối tới đây tuyệt không có ý mưu đoạt bảo vật quý tộc.'], [COT, 'Chuyện ngoài hoang nguyên, lão phu đã nghe rõ. Ân oán của ngươi với tộc nhân, ta không xen vào. Hôm nay chỉ luận một việc: ngươi có xứng giữ mảnh Bạch Hổ hay không!'], [COT, 'Hừ! Thọ nguyên của lão phu chẳng còn bao nhiêu. Ba quyền này, ngươi chịu được thì mang mảnh Bạch Hổ đi. Không chịu nổi... cũng đừng trách lão phu không nương tay!']],
    choices: {
      A: ['Dựa vào căn cơ, chính diện đón đủ ba quyền.', [[N, 'Quyền thứ ba giáng xuống như trời sập, chấn ngươi lùi thẳng tới mép tế đàn. Ngươi cắn răng nuốt ngược ngụm máu tanh vào cổ họng, hai bàn chân vẫn như đóng đinh ghim chặt xuống nền đá cổ.'], [COT, 'Ha! Khá lắm! Ba quyền mà vẫn đứng vững, căn cơ như vậy mới có tư cách gánh sức mạnh Bạch Hổ. Cầm lấy đi!']]],
      B: ['Kết hợp thân pháp và trận pháp, hóa giải bớt quyền kình.', [[N, 'Trận văn ngươi lén bày dưới gót chân chợt sáng lên rồi vỡ tan. Ngươi mượn thế nghiêng người tá lực, để luồng quyền kình cuối cùng trượt sát qua vai, đánh nứt toác vách đá sau lưng.'], [COT, 'Biết rõ sở đoản của bản thân ở đâu cũng là một loại bản lĩnh. Lão phu chỉ giao hẹn ba quyền, chưa từng cấm ngươi dùng mưu mẹo.']]],
      C: ['Đánh vào sơ hở sườn trái của lão, cưỡng đoạt mảnh Bạch Hổ.', [[N, 'Ngươi bất ngờ đổi thế phản công, giật phăng mảnh Bạch Hổ khỏi bệ đá. Một luồng quyền kình phản chấn cuồng bạo nện thẳng vào lồng ngực, hất văng ngươi ra tận ngoài vòng tế đàn.'], [COT, 'Ngươi có thể mang bảo vật đi! Nhưng nhớ kỹ, từ hôm nay Huyết Cốt Tộc không còn xem ngươi là khách quý. Ân oán giữa ngươi và tộc ta, sau này tự mình gánh lấy!']]]
    }
  },
  mq_06_s1: {
    lines: [[N, 'Thanh trọng kiếm cắm ngập sâu xuống nền gạch đại điện. Hoàng Phong Tử ôm chặt lấy đầu, hơi thở dồn dập đứt quãng; dưới mi tâm lão, một vệt ấn ký đen kịt đang lúc ẩn lúc hiện theo ánh trăng lạnh lẽo. Ngươi vội vận linh quang hộ thể, chuẩn bị sẵn thế lui nếu vị Nguyên Anh trưởng lão bất ngờ phát cuồng.'], [HOANG, 'Sổ hồn đăng… Tuyệt đối không ai được động vào. Lão phu… vừa mới nói tới đâu rồi?'], [VAN, 'Trưởng lão, nhìn đệ tử này! Xin người cố nhớ lại... Đêm ở Bách Thảo Lĩnh, có phải có kẻ đã ép người che giấu chân tướng không?'], [HOANG, 'Ta... ta không nhớ! Đừng hỏi nữa! Lui ra hết! Tất cả lui ra ngoài!'], [P, 'Không ổn! Tà ấn đang ăn sâu vào thần thức của trưởng lão. Mau phong tỏa kinh mạch, nếu để nó chiếm lấy thần trí thì sẽ không cứu được nữa!']],
    choices: {
      A: ['Cùng Tô Vân Hân khống chế trưởng lão, dùng linh phù trấn tà.', [[N, 'Tô Vân Hân dứt khoát lao lên khóa chặt hai cổ tay vị trưởng lão, ngươi nhanh như chớp tung ra đạo linh phù trấn tà dán thẳng lên mi tâm lão. Vệt hắc khí giãy giụa dữ dội rồi buộc phải rút sâu vào đáy thức hải.'], [VAN, 'Tạm thời giữ được thần trí của trưởng lão rồi... Nhưng tà ấn vẫn còn ở đó. Ta nhất định phải tìm cách nhổ tận gốc nó!']]],
      B: ['Nhân lúc lão mất tự chủ, ra đòn kết liễu để trừ hậu họa.', [[N, 'Mắt thấy một vị tu sĩ Nguyên Anh sắp triệt để bị tà ấn khống chế, ngươi quyết đoán không chừa hậu họa, phóng thẳng một đạo kiếm quang xuyên qua màn hắc khí. Hoàng Phong Tử ngã vật xuống nền điện, bàn tay run rẩy vẫn chới với giữa không trung như cố níu lấy một mảnh ký ức đã mất.'], [VAN, 'Ta nhờ ngươi giúp ta cứu người, không phải giết người! Chân tướng còn chưa tra rõ, sao ngươi có thể ra tay dứt khoát đến vậy?!']]],
      C: ['Trấn áp nhất thời, giao Tông chủ Thẩm Thanh Xuyên xử trí.', [[P, 'Chuyện này vượt quá khả năng của hai chúng ta. Trước hết phải khống chế trưởng lão, sau đó mời Thẩm tông chủ tới xem xét tà ấn. Không thể tùy tiện ra tay!'], [VAN, 'Cũng phải... Ta sẽ lập tức gửi phù truyền tin. Đạo hữu, nhờ ngươi canh giữ cửa điện, tuyệt đối đừng để ai tùy tiện bước vào!']]]
    }
  },
  mq_06_s2: {
    lines: [[N, 'Thẩm Thanh Xuyên phất tay truyền lệnh phong tỏa kín mít Chấp Pháp Đường. Dưới nền gạch đại điện, vết tà ấn đen kịt còn sót lại đã được phủ lên một tầng trận văn cách tuyệt khí tức.'], [THAM, 'Kẻ đứng sau đã thò tay vào tận nội môn Thanh Vân! Từ hồn đăng tắt cho tới lô dược liệu nhiễm tà, e rằng tất cả đều cùng một đường dây. Chuyện này nghiêm trọng hơn ta tưởng.'], [P, 'Chỉ trừ khử một hai kẻ thì chẳng thể dứt tận gốc. Buộc phải lôi ra kẻ đã trực tiếp hạ ấn ký.'], [THAM, 'Ta sẽ cho người rà soát toàn bộ ghi chép những đêm trăng tròn. Đạo hữu tuyệt đối giữ kín việc này. Một khi đánh động đối phương, chúng có thể xóa sạch dấu vết trước khi ta kịp ra tay.']],
    choices: {
      A: ['Kiểm tra trận văn và cửa ngầm trong Chấp Pháp Đường.', [[N, 'Phía sau tủ đựng sổ hồn đăng, ngươi tinh mắt phát hiện một vết cháy xém nhỏ bị cố tình phủ bụi che lấp. Chỗ ấy lại nằm ngay đúng điểm ánh trăng rằm chiếu thẳng vào.'], [THAM, 'Đạo hữu ghi nhớ phương vị là được, chớ chạm vào nữa. Ta sẽ phái tâm phúc tới canh giữ. Một dấu vết nhỏ cũng có thể là đầu mối dẫn tới kẻ chủ mưu.']]],
      B: ['Giao các bản chép và manh mối cho Thanh Vân cùng điều tra.', [[P, 'Đây là toàn bộ những gì vãn bối sao chép được từ Bách Thảo Lĩnh. Xin tông chủ so xét cùng sổ trực điện.'], [THAM, 'Đa tạ đạo hữu đã tin tưởng. Một đầu mối đơn lẻ chưa thể nói lên điều gì; chỉ khi ghép các dấu vết lại, chân tướng mới dần hiện rõ.']]],
      C: ['Cáo từ, lên đường chuẩn bị cho Hóa Thần Kiếp.', [[P, 'Việc trong tông môn xin giao phó lại cho tông chủ. Vãn bối cần cấp tốc tới Vong Hư Nhai trước khi kiếp vân tụ hội đầy đủ.'], [THAM, 'Phần việc ở Thanh Vân cứ giao cho ta. Đạo hữu đã đi tới bước này, hãy chuyên tâm chuẩn bị độ kiếp. Đừng để chuyện phía sau làm loạn đạo tâm.']]]
    }
  },
  mq_07_s1: {
    lines: [[N, 'Hộ kiếp thanh chung nổ vang rồi vỡ toác làm đôi. Trên đỉnh Vong Hư Nhai, tầng thiên lôi thứ sáu đang cuộn trào nhuộm cả biển mây thành một màu bạc trắng rợn người; trong tay áo rộng của Thẩm Mặc đứng ngoài đại trận, một viên hắc ngọc chợt lóe lên tia sáng lạnh lẽo. Ngươi nén chặt đau đớn nơi kinh mạch, một tia thần thức vẫn gắt gao khóa chặt động tĩnh của kẻ đứng ngoài.'], [MOC, 'Giữ vững thần thức ở mi tâm! Đạo lôi cuối cùng nhắm thẳng vào tâm ma, tuyệt đối chớ chỉ lo chống đỡ thiên lôi!'], [VAN, 'Ngoại trận vẫn còn vững chắc. Đạo hữu cứ chuyên tâm nghênh kiếp, chớ phân tâm nhìn ra bên ngoài!'], [P, 'Đã đi tới tận bước này rồi… Dù phía trước là chín tầng thiên kiếp, ta cũng phải bước qua!'], [N, 'Một đạo lôi quang trắng xóa rạch toác bầu trời lôi vân. Toàn bộ linh khí quanh đỉnh Vong Hư Nhai tức thì bị hút cạn sạch trong chớp mắt.']],
    choices: {
      A: ['Dùng Hộ Kiếp Đan, dựa vào căn cơ tự thân đón tầng lôi cuối.', [[N, 'Ngươi nuốt gọn Hộ Kiếp Đan, dược lực tinh thuần lập tức tan chảy vào tứ chi bách hài. Vận chuyển công pháp hết một đại chu thiên, ngươi ngẩng cao đầu, trực diện giơ tay đón lấy đạo kiếp lôi hủy thiên diệt địa đang trút xuống. Giữa tiếng sấm nổ rung chuyển đất trời, khí tức Hóa Thần trong đan điền cuối cùng cũng dần lắng xuống, ổn định vững vàng.'], [VAN, 'Kiếp vân đang tan rồi… Đạo hữu vượt qua được rồi!']]],
      B: ['Hút linh lực ngoại trận để giảm sức ép cho bản thân.', [[N, 'Đứng trước ranh giới sinh tử, ngươi quyết đoán thi triển bí pháp, cưỡng ép rút cạn linh lực từ ngoại trận rót vào thân mình. Ngoại trận tức thì lõm sụp xuống. Tô Vân Hân hộc ra một ngụm máu tươi, vẫn cắn chặt răng ghìm chặt cán trận kỳ khi luồng linh lực hộ thân bị ngươi tàn nhẫn kéo đi.'], [MOC, 'Ngươi vượt qua được thiên kiếp, nhưng kẻ hộ pháp cho ngươi suýt chút nữa đã mất mạng. Món nợ ân oán này, ngươi định trả thế nào đây?']]],
      C: ['Dẫn một phần kiếp lôi xuống địa mạch đã bố trí sẵn.', [[N, 'Ngươi lạnh lùng xoay chuyển trận bàn đã giấu kín từ trước. Nửa đạo kiếp lôi cuồng bạo theo khe đá bị dẫn thẳng xuống lòng núi sâu thẳm; phần uy lực còn lại xuyên thủng hộ thể linh quang, để lại một vệt cháy sém dài trên bả vai ngươi.'], [MOC, 'Mượn địa mạch phân tán thiên lôi… Tính toán chu toàn từ sớm như thế, quả thực không uổng công chuẩn bị.']]]
    }
  },
  mq_07_s2: {
    lines: [[N, 'Cơn mưa lạnh buốt bắt đầu rơi lất phất trên nền đá cháy đen. Ngươi chậm rãi thu liễm khí tức, khóe mắt chợt bắt gặp Thẩm Mặc vội vã khép tay áo đúng khoảnh khắc một tia hắc quang tắt lịm giữa đống mảnh thanh chung.'], [P, 'Thẩm đạo hữu, thứ trong tay áo ngươi vừa phát ra hắc quang... rốt cuộc là vật gì?'], [MOC, 'Chỉ là tàn khí còn sót lại sau trận pháp. Kiếp vân chưa tan, đạo hữu nên giữ sức. Đừng vì một vật chưa rõ lai lịch mà bỏ lỡ thời cơ.'], [N, 'Phía trên tầng mây mù, một vệt sáng rực rỡ từ từ xé toạc không gian, mở rộng dần thành một tòa giới môn cổ kính. Tiếng gọi nhau í ới từ đường núi phía dưới mỗi lúc một xa xăm, tựa hồ đã bị ngăn cách bởi một tầng nước sâu thẳm.']],
    choices: {
      A: ['Xem lại dấu lôi và mảnh thanh chung trước khi rời Hạ Giới.', [[N, 'Giữa lớp đồng cháy sém, ngươi khắc ghi vào thần thức một vệt đen kỳ dị tuyệt nhiên không phải lôi ngân. Thẩm Mặc đứng cách đó chỉ vài bước chân, im lặng không thốt nửa lời.'], [P, 'Chuyện này nhất định còn phải tra xét cho ra. Trước hết cứ giữ kín bản chép đã.']]],
      B: ['Để lại bản chép những manh mối đã có cho chư vị ở Hạ Giới.', [[P, 'Nếu đạo ấn ký ấy còn tái hiện lần nữa, nhờ chư vị để mắt theo dõi giúp. Ta sẽ tìm cách gửi phù truyền tin từ Linh Giới trở về.'], [N, 'Một tên đệ tử hộ trận tiến lên đón lấy túi giấy đựng bản chép, cẩn thận bọc thêm một lớp vải dầu chống thấm rồi men theo đường núi đi xuống.']]],
      C: ['Thu xếp hành trang, tới giới môn trước khi nó khép lại.', [[N, 'Ngươi chỉnh lại túi trữ vật, dứt khoát bước lên những bậc đá cuối cùng. Thẩm Mặc cũng lập tức rời khỏi chỗ đống thanh chung, lặng lẽ bám sát ngay phía sau lưng ngươi.'], [MOC, 'Khoan chạm vào mép quang môn. Đợi không gian quanh giới môn ổn định thêm một nhịp đã.']]]
    }
  },
  hq_01_s1: {
    lines: [
      [N, 'Lam Nguyệt Nhi cạo lớp băng khỏi ổ khóa. Phía trong cửa động có tiếng người kéo xích chặn đường.'],
      [LAM, 'Nhị thúc bảo huynh trưởng đi rồi. Vậy sao áo lại dưới Hàn Tuyền? Mệnh bài còn phải giấu làm gì?'],
      [LAM, 'Chìa cửa dưới đây. Ngươi giữ giúp đường lui được chứ? Nếu chỉ tìm của thì thôi.']
    ],
    choices: {
      A: ['Cùng xuống, để Lam Nguyệt Nhi giữ chìa.', [[P, 'Đạo hữu mở khóa đi, ta giữ cửa. Xuống tới đâu, cùng về từ đó.'], [N, 'Nàng gật đầu, đặt thêm một viên ngọc phát sáng vào tay ngươi rồi tháo xích.']]],
      B: ['Đòi chia nửa cổ vật mới chịu mở đường.', [[LAM, 'Đồ của huynh trưởng để ta giữ. Cổ vật khác có thể chia, nhưng đưa ta xem trước.'], [N, 'Hai người chốt điều kiện ngay trên bậc băng rồi cùng xuống động.']]],
      C: ['Giật chìa ngọc, giành lối xuống trước.', [[N, 'Ngươi đoạt chìa khi nàng quay sang nghe tiếng xích. Lam Nguyệt Nhi rút kiếm đuổi sát phía sau; từ đó nàng không để ngươi khuất mắt.']]]
    }
  },
  hq_01_s2: {
    lines: [
      [N, 'Một lá phù trắng treo trên giếng lạnh. Dưới chân bệ, mảnh áo mang gia huy họ Lam bị ghim vào khe băng.'],
      [LAM, 'Áo của huynh trưởng... Vết cắt còn mới. Người đâu? Dưới giếng còn lối nào nữa không?'],
      [N, 'Người giữ động kéo tới, đòi cả chìa lẫn phù. Lam Nguyệt Nhi chắn bên giếng để giữ mảnh áo.']
    ],
    choices: {
      A: ['Đẩy lui lính giữ, giao phù cổ cho Lam gia.', [[N, 'Ngươi đánh bật mũi giáo khỏi bệ, trao phù cho Lam Nguyệt Nhi. Nàng bọc cả phù lẫn mảnh áo trong khăn, ký tên xác nhận người đưa chúng ra.']]],
      B: ['Đoạt phù rồi đánh sập lối truy đuổi.', [[N, 'Ngươi chộp lá phù, phá cột băng sau lưng. Lam Nguyệt Nhi chỉ kịp lấy mảnh áo rồi lao qua cửa; tiếng gọi từ trong động tắt dưới đá vụn.']]],
      C: ['Chép phù văn, trả bản gốc cho Lam gia.', [[N, 'Ngươi ép giấy lên mặt phù trước khi giao lại. Lam Nguyệt Nhi kiểm từng nét trên bản gốc, rồi để ngươi giữ bản chép có ghi nơi tìm thấy.']]]
    }
  },
  hq_02_s1: {
    lines: [
      [N, 'Tần Phong dùng răng giữ vạt áo rách. Một đường đen bò từ vết thương ở vai hắn lên cổ.'],
      [TAN, 'Rút tay lại! Huyết trùng đổi chủ được đấy. Kẻ bỏ đàn bị chúng thả thứ này vào người.'],
      [TAN, 'Đường xe tù ta biết. Nhưng lối tây đã đổi từ khi kẻ đeo giáp xương tới truyền pháp.']
    ],
    choices: {
      A: ['Trị huyết trùng, gửi hắn tới Thanh Mộc Cốc.', [[N, 'Ngươi ép thuốc lên vết cắn, viết rõ tình trạng gửi Mạc Trường Canh. Tần Phong giao con dao giấu ở cổ chân rồi theo người dẫn đường rời đầm.']]],
      B: ['Ép lấy địa đồ rồi giết để bịt đầu mối.', [[N, 'Tần Phong vạch xong cửa tây thì bị ngươi cắt ngang lời. Hắn ngã xuống bùn; mảnh địa đồ còn ướt máu nằm trong tay ngươi.']]],
      C: ['Đổi lộ đồ, buộc hắn rời khỏi vùng này.', [[N, 'Hai người đổi phần lộ đồ lấy tiền đi đường. Ngươi chỉ lối qua bến cũ; Tần Phong xé bỏ áo hiệu U Minh trước khi xuống thuyền.']]]
    }
  },
  hq_02_s2: {
    lines: [
      [N, 'Mạc Trường Canh trải mảnh lộ đồ cạnh hình vẽ huyết trùng. Ông chặn một hòn đá lên góc giấy thấm nước.'],
      [MAC, 'Địa đồ có đường xe, không có chỗ lính đứng. Muốn qua cửa tây thì đợi nước rút, lúc ấy đổi ca.'],
      [MAC, 'Mảnh giáp này không luyện theo lối U Minh. Đường đi hắn khai cứ ghi, còn lai lịch giáp phải tra riêng.']
    ],
    choices: {
      A: ['Đối chiếu vết bánh xe với giờ đổi gác.', [[N, 'Ngươi nối ba điểm nước rút trên bản đồ. Mạc Trường Canh gạch bỏ một đường vòng: xe chở người chỉ đi lọt qua cửa tây vào đầu canh tư.']]],
      B: ['Gửi hình huyết trùng cho người khám thương.', [[N, 'Ngươi sao hình vết cắn, ghi cách tránh lây rồi niêm bản gửi Đan Các. Mạc Trường Canh giữ lại mẫu vẽ, tách khỏi chồng thư hỏi cung.']]],
      C: ['Giao lộ đồ, rút khỏi việc truy đàn.', [[P, 'Tiền bối giữ giúp bản này. Đường xe tù, vãn bối không theo nữa.'], [N, 'Mạc Trường Canh cất giấy vào ống tre; ngươi trở lại bến trước giờ đổi gác.']]]
    }
  },
  hq_03_s1: {
    lines: [
      [N, 'Ánh phù lôi ra một sợi đen khỏi trán Hoàng Phong Tử. Tô Vân Hân ghì vai lão xuống khi chiếc móc cuối cùng mắc lại.'],
      [HOANG, 'Tay trái! Hắn dùng tay trái... Tắt chuông đi, đừng để lão phu nghe nữa.'],
      [VAN, 'Móc rời thức hải rồi. Trưởng lão nghe ta chứ? Đừng vận công, chưa chịu nổi đâu.']
    ],
    choices: {
      A: ['Cho lão nghỉ, báo kết quả với tông chủ.', [[N, 'Ngươi phủ khăn lên mắt trưởng lão, giao mảnh tà ấn đã tách ra cho Thẩm Thanh Xuyên. Tô Vân Hân đưa lão khỏi pháp đàn bằng cửa không treo chuông.']]],
      B: ['Hỏi ngay hình dáng người gieo móc xương.', [[HOANG, 'Giáp... tới tận cổ tay. Ba rãnh ở trong, rãnh giữa mẻ một đoạn.'], [N, 'Lão nôn khan rồi ngất đi; ngươi đã ghi đủ hình chiếc giáp.']]],
      C: ['Giữ kín cách thanh tẩy để làm giá.', [[N, 'Ngươi cuộn bản pháp nghi trước khi người ghi chép tới. Tô Vân Hân nhận ra chỗ giấy bị rút, lặng lẽ đặt mảnh tà ấn ngoài tầm tay ngươi.']]]
    }
  },
  hq_03_s2: {
    lines: [
      [N, 'Dưới đèn, mảnh tà ấn co lại như một móc câu cháy dở. Hoàng Phong Tử đã ngủ, bàn tay thôi giật.'],
      [VAN, 'Chưa cháy hết. Nhìn ba vạch này, chúng cùng chỉ về một phía.'],
      [N, 'Nàng xoay khay cho ngươi xem; ba vạch nằm trùng với đường móc trên giáp tay trong lời kể.']
    ],
    choices: {
      A: ['So vết cháy với đồ hình hộ sơn.', [[N, 'Ngươi đặt tờ giấy mỏng lên khay, ghi cả hướng đặt pháp đàn. Ba vạch chỉ về phía tây ngoài phạm vi hộ sơn, không phải vị trí phòng trưởng lão.']]],
      B: ['Lập bản nghi thức có người cùng ký.', [[N, 'Tô Vân Hân đọc từng bước, ngươi ghi những phần đã tận mắt chứng kiến. Bản có chữ ký được giao tận tay tông chủ và người của Đan Các.']]],
      C: ['Rời tĩnh thất, lần dấu tà khí phía tây.', [[N, 'Ngươi lấy hướng từ mảnh móc rồi xuống núi. Tô Vân Hân ở lại trông trưởng lão, không trao thêm trận kỳ cho chuyến đi này.']]]
    }
  },
  hq_04_s1: {
    lines: [
      [N, 'Tạ Phù Sinh tháo đáy hòm kép. Cuốn sổ bên trong ghi những chuyến xe càng đi xa càng lỗ vốn.'],
      [TA, 'Cốc, rồi bảo giới... Cứ nơi có di vật là có một xe thiếu cước. Chở thứ gì mà người ta chịu lỗ đều thế?'],
      [TA, 'Tiền mua đường nhìn trộm đây rồi. Còn chữ ký nhận... người trong hội ta.']
    ],
    choices: {
      A: ['Giao sổ, niêm kho ngay trước nhân chứng.', [[N, 'Ngươi đặt sổ lên bàn kiểm hàng. Tạ Phù Sinh cho đóng cửa kho, gọi từng người có chữ ký tới đối chứng; lần này không ai được sửa sổ riêng.']]],
      B: ['Bán sổ giá đen, nhận sáu trăm linh thạch.', [[N, 'Ngươi rút cuốn sổ trước khi niêm kho. Người môi giới đếm đủ sáu trăm linh thạch, nhận sổ qua cửa hông rồi xóa luôn tên người giao khỏi giấy biên.']]],
      C: ['Chép lộ trình, để nguyên sổ trong hòm.', [[N, 'Ngươi sao ngày đi, số xe và chữ ký. Đáy hòm được lắp lại đúng vết bụi; Tạ Phù Sinh giữ bản chép ngoài sổ công khai của thương hội.']]]
    }
  },
  hq_04_s2: {
    lines: [
      [N, 'Tạ Phù Sinh đặt tờ xuất bến cạnh danh sách kho trống. Một đoàn xe ghi đã đi vẫn chưa qua cổng tây.'],
      [TA, 'Xóa người nhận mà để tiền thuê lừa! Ba con vẫn ngoài trạm, đạo hữu muốn đi hỏi chủ chúng không?'],
      [TA, 'Giấy xuất thành ta đã khóa quyền sửa. Mấy tờ còn lại phải dùng ngay, chọn đi.']
    ],
    choices: {
      A: ['Đối chiếu tiền cước để chặn đúng đoàn xe.', [[N, 'Ngươi khoanh số hiệu dây thắng trong sổ trạm. Tạ Phù Sinh gửi lệnh giữ ba con lừa tại cổng, tránh kinh động những đoàn hàng không liên quan.']]],
      B: ['Báo các nơi giữ di vật về lối do thám.', [[N, 'Ngươi chép từng điểm đến lên ba phong thư riêng. Tạ Phù Sinh đóng dấu thương hội, giao cho ba người đưa tin khác nhau ngay trước mặt ngươi.']]],
      C: ['Giữ hướng tây, tự rời thành dò đường.', [[N, 'Ngươi ghi dấu bánh xe ở sân trạm rồi ra cổng. Tạ Phù Sinh gập danh sách người nhận lại; cuộc kiểm kho tiếp tục sau lưng ngươi.']]]
    }
  },
  hq_05_s1: {
    lines: [
      [N, 'Triệu Thiết Sơn quỳ một gối, lấy dao gạt cát khỏi sáu vòng tròn khắc trên bia.'],
      [TRIEU, 'Tứ Tượng Âm Dương. Sáu vị Đại Đế hiến đạo cơ, mỗi vị giữ một trận vị. Tên kẻ họ chặn... bị đục mất rồi.'],
      [TRIEU, 'Gió đổi rồi. Muốn lấy dấu chữ thì phủ giấy xuống ngay!']
    ],
    choices: {
      A: ['Dập cả chữ lẫn dấu đục trên mặt bia.', [[N, 'Ngươi ép giấy ẩm xuống những rãnh nông sâu khác nhau. Khi bóc lên, dấu đục cắt ngang một nét tên cũ hiện rõ bên ngoài sáu vòng trận.']]],
      B: ['Đổi phần xương thú lấy thuốc cho Triệu.', [[N, 'Ngươi giao phần xương thú nhặt quanh bia cho người đổi thuốc ở trạm. Triệu Thiết Sơn nhận túi thuốc, tháo được lớp băng đã cứng trên bàn tay.']]],
      C: ['Bẻ góc bia xem có chôn vật bên dưới.', [[N, 'Góc đá vỡ lộ ra lớp cát ép chặt, không có hốc giấu đồ. Một nửa đường viền trận rơi thành mảnh; Triệu Thiết Sơn giữ những mảnh còn chữ lại.']]]
    }
  },
  hq_05_s2: {
    lines: [
      [N, 'Gió lùa qua lòng bia. Triệu Thiết Sơn dùng gậy đánh dấu ngoài mép cát, tránh cắm vào chỗ đá vừa lộ.'],
      [TRIEU, 'Nhìn kỹ doi cát lối về. Ba doi bên cạnh giống hệt; tối rồi mới chọn sẽ xuống bãi lún đấy.'],
      [N, 'Chỉ còn đủ sáng để xử lý thêm một việc trước khi rời hoang nguyên.']
    ],
    choices: {
      A: ['Ghi địa hình và hướng gió quanh vị trí bia.', [[N, 'Ngươi lấy mỏm đá hai chóp làm mốc, đo bước tới nền bia. Triệu Thiết Sơn đánh chéo lối bãi lún trên bản vẽ, để lần quay lại không phải tìm giữa cát.']]],
      B: ['Chép phần chữ còn đọc được cho các trạm.', [[N, 'Hai người đọc lại những danh hiệu còn nhận ra. Bản ghi được giao cho trạm giữ đường cùng ghi chú rõ chỗ mất chữ, không tự điền tên vào khoảng trống.']]],
      C: ['Bỏ việc đo vẽ, rút ngay theo doi đá.', [[N, 'Ngươi dập đèn, đi sát doi đá để tránh bị nhận ra từ xa. Triệu Thiết Sơn nhổ gậy dẫn đường theo sau; gió xóa dấu chân trên cát.']]]
    }
  },
  hq_06_s1: {
    lines: [
      [N, 'Diệp Thanh Linh cắn đứt dải băng trên tay. Tám mươi điểm sáng trên cánh tay nàng run lên cùng lúc.'],
      [DIEP, 'Sai rồi... Khiếu cuối chưa mở, sao dược lực đã dồn về tim?'],
      [N, 'Trong bình nghiêng bên chân nàng, lớp cặn đen bám thành một vòng dưới dấu niêm Lầu Ám.']
    ],
    choices: {
      A: ['Dùng đan sạch, giữ nhịp cho nàng vượt ải.', [[N, 'Ngươi thay viên thuốc, dẫn phần khí lạnh ra ngoài. Diệp Thanh Linh giữ được nhịp vận công; điểm sáng cuối cùng đứng yên sau một tiếng thở bật ra.']]],
      B: ['Đổi đan sạch lấy bản chép thân pháp.', [[DIEP, 'Túi trái có bản chép Huyễn Ảnh Lưu Quang Bộ. Lấy bản ấy! Bản ghi chú để yên cho ta.'], [N, 'Ngươi hoàn tất việc đổi thuốc, mở trang đầu kiểm nét chữ.']]],
      C: ['Chờ nàng thất bại để đoạt đồ.', [[N, 'Ngươi đứng nhìn dược lực đảo chiều. Diệp Thanh Linh tự khóa khiếu thứ tám mươi mốt, vung tay hất bình đan vỡ nát rồi kéo túi đồ sát người.']]]
    }
  },
  hq_06_s2: {
    lines: [
      [N, 'Diệp Thanh Linh dùng kẹp nhặt mảnh đáy bình. Nàng chưa đứng vững, nhưng không cho ai chạm vào dấu niêm.'],
      [DIEP, 'Hắn bảo dược lực đậm nên có cặn. Ta uống gần hết bình... cặn vẫn không tan.'],
      [DIEP, 'Còn số lò! Tìm các bình cùng lô, chặn lại trước khi có người uống!']
    ],
    choices: {
      A: ['Ghép mảnh bình để đọc đủ số lò.', [[N, 'Ngươi kê các mảnh trên vải tối, ghép được chữ số cuối bị lớp sáp che. Diệp Thanh Linh đối chiếu hóa đơn, đánh dấu đúng sạp bán bình đan.']]],
      B: ['Gửi mẫu cặn cảnh báo người luyện thể.', [[N, 'Ngươi chia cặn thành mẫu nhỏ, ghi triệu chứng trước khi phát tác. Người ở võ trường nhận mẫu và thu ngay những bình có cùng dấu lò khỏi bàn phát thuốc.']]],
      C: ['Lấy hướng sạp thuốc rồi đi ngay.', [[N, 'Ngươi chỉ mang theo hình dấu lò, rời chỗ nghỉ trước khi nàng băng xong tay. Diệp Thanh Linh giữ lại toàn bộ mảnh bình để tự đối chứng.']]]
    }
  },
  hq_14_hon_dang_khong_tat_s1: {
    lines: [
      [N, 'Tô Vân Hân đặt kiếm gãy lên bàn. Tim đèn cháy một chấm xanh, hắt bóng khe đá lên vách.'],
      [VAN, 'Kiếm của sư đệ ở Bách Thảo Lĩnh. Ta gọi suốt đêm rồi. Đèn sáng, nhưng không đáp một lời.'],
      [N, 'Trong bóng sáng có một khối binh khí bị xích và cánh tay bọc giáp xương. Hình ảnh cứ lặp đúng đoạn ấy.']
    ],
    choices: {
      A: ['Ghi tên người đã mất vào bia tại Bách Thảo.', [[N, 'Ngươi cùng Tô Vân Hân khắc tên, ngày mất và nơi tìm thấy kiếm lên phiến đá cạnh lối cũ. Khi nét cuối khô bụi, nàng mới đặt tay rời chuôi kiếm.']]],
      B: ['Hỏi tông chủ về binh khí trong bóng đèn.', [[N, 'Thẩm Thanh Xuyên nhìn bản vẽ rồi lấy hồ sơ niêm động ra so. Ông nhận đúng hình xích cũ, tách tờ hình giáp xương thành một đầu mối khác.']]],
      C: ['Đòi kiếm quyết để đổi lấy việc giữ đèn.', [[VAN, 'Đèn ta giữ. Còn kiếm quyết của sư đệ... ta không lấy thứ ấy trả công.'], [N, 'Nàng khép hộp kiếm; cuộc trao đổi dừng ở đó.']]]
    }
  },
  hq_14_hon_dang_khong_tat_s2: {
    lines: [
      [N, 'Ánh xanh đã yếu tới mức chỉ hiện một góc vách. Tô Vân Hân kê miếng ngọc che gió cho tim đèn.'],
      [VAN, 'Ba nhánh bên trái... Vết nứt dưới khe cũng đúng thế này.'],
      [VAN, 'Sắp tắt rồi. Chép chỗ nhìn rõ thôi. Cái bóng kia chưa rõ là ai thì để trống.']
    ],
    choices: {
      A: ['Xác định góc nhìn từ ba nhánh vết nứt.', [[N, 'Ngươi xoay bản vẽ theo đường núi, xác định chỗ người cầm kiếm đứng khi thấy giáp xương. Tô Vân Hân khoanh vị trí ấy trên sơ đồ khe đá.']]],
      B: ['Lập bản ghi chung, niêm kiếm và hồn đăng.', [[N, 'Hai người ký vào bản hình cuối. Tô Vân Hân tự tắt tim đèn rồi niêm hộp; bản ghi được giao cho người điều tra thay vì tiếp tục đốt tàn hồn.']]],
      C: ['Lấy phương hướng, tiếp tục đuổi theo tà khí.', [[N, 'Ngươi rời bàn trước khi tim đèn tắt hẳn. Tô Vân Hân ở lại thu kiếm; ngoài cửa, lối đi xuống khe đá đã chìm trong sương.']]]
    }
  },
  hq_21_tranh_chap_tinh_thiet_s1: {
    lines: [
      [N, 'Huyết phiên quất ngang cửa mỏ. Sau hàng rào, thợ mỏ gõ cuốc ba tiếng rồi ngừng để giữ hơi.'],
      [THAM, 'Huyết Lệ Tử để bổn tọa giữ. Cửa phụ bên phải còn thông, nhưng cây chống gãy rồi. Cẩn thận trên đầu!'],
      [N, 'Bên trái là kho quặng vừa luyện. Phía sau kho có đường hẹp nối với toán tiếp viện.']
    ],
    choices: {
      A: ['Gia cố cửa phụ, dẫn thợ mỏ ra ngoài.', [[N, 'Ngươi kê cột chống bằng chuôi cuốc, đỡ từng người qua chỗ sập. Thẩm Thanh Xuyên đợi người cuối thoát ra mới đổi kiếm thế, chặn huyết phiên khỏi cửa phụ.']]],
      B: ['Lẻn vào kho lấy quặng trong lúc giao chiến.', [[N, 'Ngươi bỏ cửa phụ, cạy kho quặng vừa luyện. Người giữ kho thấy dấu giày đầy bụi sắt dẫn về phía ngươi; tiếng cuốc cầu cứu còn vọng sau vách.']]],
      C: ['Đánh sập lối phụ, cắt quân tiếp viện.', [[N, 'Ngươi chờ toán tiếp viện vào đoạn trống rồi phá vòm đá chặn đầu. Đường hẹp bị lấp; Thẩm Thanh Xuyên đẩy được Huyết Lệ Tử khỏi cửa chính.']]]
    }
  },
  hq_21_tranh_chap_tinh_thiet_s2: {
    lines: [
      [N, 'Huyết phiên chỉ còn nửa cán bên cửa mỏ. Người coi hầm điểm số thợ, những ai tự ra được đứng thành hàng.'],
      [THAM, 'Cửa mở rồi. Đừng cho xe vào! Dấu chân còn trên đường quặng, giữ nguyên để xem.'],
      [N, 'Dấu ấy rẽ qua miệng thông gió rồi nhập vào đường rút của U Minh.']
    ],
    choices: {
      A: ['Khám miệng thông gió trước khi mở mỏ.', [[N, 'Ngươi tìm thấy dây nỏ chôn dưới lớp bụi sắt, tháo chốt rồi căng dấu chặn quanh hố. Người coi hầm ghi vị trí bẫy trước khi cho thợ trở lại.']]],
      B: ['Báo các đoàn xe tránh đường quặng cũ.', [[N, 'Ngươi dẫn người trạm tới tận chỗ dấu chân rẽ. Họ chuyển xe sang đường cao, treo cờ cấm qua cửa thông gió thay vì chỉ truyền lời cảnh báo.']]],
      C: ['Bỏ việc kiểm mỏ, đuổi toán rút lui.', [[N, 'Ngươi đi theo vết giày máu còn mới ngoài bìa đá. Thẩm Thanh Xuyên giao cuộc kiểm mỏ cho quản sự rồi thu hồi kiếm trận, không đi cùng ngươi.']]]
    }
  },
  hq_22_dan_phuong_thanh_tam_s1: {
    lines: [
      [N, 'Lục Dược Trần bóc lớp vỏ sáp quanh viên đan. Lần này mặt đan không rạn, mùi Băng Tủy Liên còn nguyên.'],
      [BACH, 'Đạo hữu nói tỉnh hơn rồi? Để tiểu nhân bấm giờ đã. Thêm một khắc tỉnh táo chưa phải chữa được tâm ma đâu.'],
      [DUOC, 'Hai phần thuốc thử còn đây. Chọn cách ghi sổ trước, kẻo chưa thử xong đã có người rao bán phương.']
    ],
    choices: {
      A: ['Dùng hai phần thử để lập hồ sơ Đan Các.', [[N, 'Hai phần thuốc được thử ngay dưới sự giám sát của Lục Dược Trần. Ngươi ghi rõ thời gian tỉnh táo và lúc dược lực tắt, giao bản có chữ ký cho Đan Các.']]],
      B: ['Giữ cách gia giảm giữa những người tại lò.', [[N, 'Ngươi chỉ ghi kết quả liều dùng vào sổ công khai. Phần tỉ lệ mới được niêm trong hộc lò, có tên hai người nhận mở; Bạch Vô Thường đếm đủ trang trước khi khóa.']]],
      C: ['Thêm chất kích thần để nâng giá bán.', [[N, 'Vị thuốc vừa chạm muỗng đã bị Lục Dược Trần gạt xuống khay bỏ. Ông ghi cả tên người đề nghị vào biên bản mẻ thử rồi thu quyền chạm lò của ngươi.']]]
    }
  },
  hq_22_dan_phuong_thanh_tam_s2: {
    lines: [
      [N, 'Trên bàn còn ba đường mực ghi độ nóng của lò. Bạch Vô Thường đặt đồng hồ cát đã cạn cạnh đường thứ hai.'],
      [DUOC, 'Mạch tới đây là dừng thuốc. Quá liều rồi còn tăng lửa? Đạo hữu định cứu lò hay cứu người?'],
      [N, 'Bản theo dõi cần khép lại trước khi lò được chuyển cho người trực đêm.']
    ],
    choices: {
      A: ['Đối chiếu từng độ lửa với nhịp mạch.', [[N, 'Ngươi đặt giờ dùng thuốc lên ba đường mực. Khoảng lệch bắt đầu từ lúc đổi than, được khoanh lại thành một bước kiểm tra riêng của mẻ thử.']]],
      B: ['Giao ghi chép liều dùng cho người trực lò.', [[N, 'Ngươi đọc mức dừng cho người trực rồi để họ nhắc lại. Lục Dược Trần ký xác nhận bản hướng dẫn ấy, tách nó khỏi phần công thức còn niêm kín.']]],
      C: ['Kết thúc thử thuốc, rời Đan Các.', [[N, 'Ngươi ghi giờ rời lò, trả dụng cụ rồi ra ngoài. Bạch Vô Thường kiểm lại khay thuốc bỏ; phần chưa dùng được khóa vào tủ thử, không chia cho khách.']]]
    }
  },
  hq_27_loi_day_thanh_moc_s1: {
    lines: [
      [N, 'Mạc Trường Canh kẹp lá khô giữa trang Trường Xuân Đạo Kinh. Trên mép giấy có ba ngày từng thử tiến vào Hóa Thần.'],
      [MAC, 'Lần thứ ba rồi, lão phu vẫn phải dừng trước khi dẫn khí. Kinh mạch chưa chịu được, ép cũng chỉ rách thêm.'],
      [MAC, 'Đoạn điều tức lão phu sửa ở đây. Bên lề ghi chỗ thất bại, tiểu hữu đọc cả phần ấy nhé.']
    ],
    choices: {
      A: ['Nhận bản kinh, học cách giữ nhịp điều tức.', [[N, 'Ngươi thử nhịp thở theo đoạn chú; Mạc Trường Canh gõ bàn sửa chỗ ngắt quá sớm. Ông giao bản kinh sau khi ngươi đọc lại đúng dấu sửa.']]],
      B: ['Mang bản chẩn mạch tới hỏi Lục Dược Trần.', [[N, 'Ngươi cùng ông lọc các lần đau kinh mạch thành một bản chẩn riêng. Lục Dược Trần nhận bản tại Đan Các, loại ngay phương án dùng thuốc cưỡng ép phá cảnh.']]]
    }
  },
  hq_27_loi_day_thanh_moc_s2: {
    lines: [
      [N, 'Mạc Trường Canh trở lại luống linh chi, cắt cành đã che khuất dấu trận dưới gốc.'],
      [MAC, 'Mới bỏ ba ngày, cành đã lấp đường. Người đưa thuốc còn đi vòng bờ suối tìm lão phu!'],
      [N, 'Ông để kéo xuống, chờ ngươi xem lại cửa vào trước lúc màn sương khép.']
    ],
    choices: {
      A: ['Chỉnh mốc dẫn qua ẩn trận cho người đưa thuốc.', [[N, 'Ngươi thử đường bằng mắt của người ngoài trận, đổi hai mốc đang trùng nhau. Mạc Trường Canh đi hết lối thử, để lại chỉ một dấu mở ở bờ suối.']]],
      B: ['Lập lịch chăm cây để ông bớt hao sức.', [[N, 'Ngươi ghi giờ tưới trên thẻ tre, buộc ngay từng luống. Mạc Trường Canh gạch bớt một lần dẫn khí, giao phần xách nước cho đệ tử đang trực.']]],
      C: ['Rời cốc trước khi màn sương khép.', [[P, 'Vãn bối xem đủ rồi. Vườn còn người trong cốc lo, tiền bối cứ dưỡng sức.'], [N, 'Ngươi bước qua bờ suối; Mạc Trường Canh tự cầm kéo, cắt tiếp cành khuất dấu trận.']]]
    }
  },
  hq_31_cho_den_duoc_lieu_s1: {
    lines: [
      [N, 'Dưới mái lò phế, người giao hàng bóc sáp đen khỏi một giỏ sâm. Trần Mặc Tiêu kéo ngươi né khỏi ánh đèn tuần.'],
      [BACH, 'Mùi bột xương trong sáp, tiểu nhân ngửi ra ngay. Để qua đêm là rễ tươi cũng rỗng ruột hết.'],
      [TRAN, 'Chưa thấy kẻ nhận. Bắt ngay thì giữ được hàng; đợi thêm, có thể lần ra kho. Ngươi chọn bên nào?']
    ],
    choices: {
      A: ['Bắt người giao, giữ giỏ làm vật chứng.', [[N, 'Ngươi khóa cổ tay hắn trước khi hắn bóp nát dấu sáp. Bạch Vô Thường bọc giỏ riêng; tuần vệ nhận cả người lẫn mẫu sâm tại cửa lò.']]],
      B: ['Cướp tiền của cả hai đầu mối.', [[N, 'Ngươi đợi người nhận tới rồi ép cả hai giao tiền. Đủ hai trăm năm mươi linh thạch được đếm trên nắp giỏ; bọn chúng bỏ hàng chạy hai hướng.']]],
      C: ['Theo người nhận để dò cửa kho đứng sau.', [[N, 'Ngươi để người nhận đi khỏi khu lò rồi theo qua hai ngõ. Hắn dùng thẻ kho Vạn Bảo để nhận một phiếu chuyển hàng; ngươi chép số thẻ trước khi quay lại.']]]
    }
  },
  hq_31_cho_den_duoc_lieu_s2: {
    lines: [
      [N, 'Bạch Vô Thường cạo sáp còn dính trên nền lò. Nửa dấu triện nằm ở mặt trong, chỗ người nhận không bóc sạch.'],
      [BACH, 'Kho tây... Nét cuối hình như đóng thêm. Cho tiểu nhân so dấu gốc đã, kẻo gọi nhầm cả kho tới chịu tội.'],
      [TRAN, 'Đổi ca mất rồi. Hỏi người bán củi kia; chỉ còn hắn trông thấy chúng vào bằng cửa nào.']
    ],
    choices: {
      A: ['Lấy mẫu triện, hỏi lối vào từ người bán củi.', [[N, 'Ngươi ép sáp lên giấy, ghi riêng phần nét chưa chắc. Người bán củi chỉ đúng cửa bắc và bánh xe sứt; bản ghi có cả giờ giao củi để đối chứng.']]],
      B: ['Báo dấu sâm rỗng cho các quầy thuốc sạch.', [[N, 'Bạch Vô Thường bổ một rễ trước mặt các chủ quầy. Ngươi chỉ lớp sáp khiến rễ bị rút khí; họ dỡ ngay hàng cùng dấu khỏi giàn bán.']]],
      C: ['Rời lò phế trước khi đồng bọn trở lại.', [[N, 'Ngươi vòng qua cửa thoát khói rồi rời phố lò. Bạch Vô Thường gom mẫu sáp, còn Trần Mặc Tiêu kiểm đủ túi thuốc trước khi đi đường khác.']]]
    }
  },
  hq_32_ruou_xuong_huyet_cot_s1: {
    lines: [
      [N, 'Hách Liên Như rót ba chén trước vách đá. Triệu Thiết Sơn ngồi xuống, dùng tay áo lau cát khỏi một hàng tên.'],
      [TRIEU, 'Vị ấy từng giữ cầu cho thôn ta. Ta biết mất ngoài biên, không biết... mộ ở ngay đây.'],
      [NHU, 'Cạnh người nhà ta. Bát bên trái rót cho cả đội giữ cầu nhé.']
    ],
    choices: {
      A: ['Đặt chén chung cho đội giữ cầu hai tộc.', [[N, 'Ngươi rót nửa chén xuống chân bia rồi đặt cạnh tên hai người chỉ huy. Hách Liên Như nhường chỗ cho Triệu Thiết Sơn đọc nốt hàng chữ bị cát lấp.']]],
      B: ['Hỏi phép luyện cốt khắc bên những cái tên.', [[NHU, 'Nẹp xương khi hết vải thì buộc thế này. Nhìn gì? Bia không giấu bí pháp đâu.'], [N, 'Nàng lấy hai cành khô, làm lại đúng kiểu buộc của người giữ cầu.']]]
    }
  },
  hq_32_ruou_xuong_huyet_cot_s2: {
    lines: [
      [N, 'Một rãnh tên bị nước mưa khoét gần đứt. Hách Liên Như lấy bột đá nhét lại nền trước khi khắc.'],
      [NHU, 'Chưa biết ngày mất thì chừa lại. Đừng để con cháu mang đục tới sửa ngày cho tổ tiên.'],
      [TRIEU, 'Còn tên cuối, ta đọc được. Đạo hữu đưa đèn gần chút nữa.']
    ],
    choices: {
      A: ['Chép đủ tên và giữ trống phần chưa rõ.', [[N, 'Ngươi đọc từng nét cùng Triệu Thiết Sơn, đánh vòng chỗ mòn. Hách Liên Như cất bản đối chiếu trong hộp thờ, không khắc bù những ngày chưa tìm được.']]],
      B: ['Kể lại việc giữ cầu cho toán lính đổi gác.', [[N, 'Ngươi dẫn toán lính tới hàng tên mới lau. Triệu Thiết Sơn chỉ vị trí cầu cũ; Hách Liên Như đặt chén rượu còn lại vào tay người lính trẻ nhất.']]],
      C: ['Đặt chén xuống, rời trại trong đêm.', [[N, 'Ngươi để chén chưa cạn cạnh chân bia rồi đi. Tiếng đục đá vẫn vang sau lưng, đều hơn khi Triệu Thiết Sơn giữ được chiếc đèn khỏi gió.']]]
    }
  },
  hq_33_thanh_van_tay_kiem_s1: {
    lines: [
      [N, 'Tô Vân Hân thả một lá trúc xuống Tẩy Kiếm Trì. Lá quay ba vòng rồi bị cắt làm đôi giữa làn nước trong.'],
      [VAN, 'Lớp trên là đường kiếm. Xuống nữa có sát niệm chưa sạch. Đạo hữu giữ nổi đường về rồi mới đi tiếp.'],
      [N, 'Ngươi đặt tay lên thành đá. Hai luồng kiếm ý va nhau dưới lòng bàn tay, một đều, một giật mạnh từng đợt.']
    ],
    choices: {
      A: ['Giữ kiếm ý thuần, bỏ phần sát niệm.', [[N, 'Ngươi dẫn luồng đều qua chuôi kiếm, thả luồng giật trở lại nước. Tô Vân Hân gõ thành trì báo điểm dừng; khi rút tay, ngón tay ngươi đã hết run.']]],
      B: ['Nhận cả sát niệm để ép kiếm ý mạnh lên.', [[N, 'Ngươi kéo luồng giật vào cùng kiếm ý. Tiếng binh khí va nhau bám trong tai tới lúc lên bờ; Tô Vân Hân phải chặn mũi kiếm ngươi vô thức quay về phía nàng.']]]
    }
  },
  hq_33_thanh_van_tay_kiem_s2: {
    lines: [
      [N, 'Trên bờ, Tô Vân Hân đặt kiếm ngang hai gối ngươi. Mặt nước đã yên nhưng chuôi kiếm vẫn rung nhẹ.'],
      [VAN, 'Khoan tra vỏ. Đủ mười nhịp đã... Tầng nước nào vừa chạm? Ta ghi cho người đang đợi ngoài cửa.'],
      [N, 'Bên cạnh sổ trực có một hàng tên từng phải dừng giữa chừng.']
    ],
    choices: {
      A: ['Ghi tầng nước và thời điểm kiếm bắt đầu rung.', [[N, 'Ngươi đối chiếu nhịp rung với vạch sâu trên thành trì. Tô Vân Hân ghi riêng cảm giác đã có trước khi xuống, tránh nhầm nó với tác động của kiếm ý.']]],
      B: ['Chỉ dấu phải dừng cho nhóm đang đợi.', [[N, 'Ngươi đặt lá trúc mới vào đúng vòng nước nguy hiểm. Các đệ tử nhìn vết cắt rồi lùi điểm tập lên trên; người trực dời dây chắn theo.']]],
      C: ['Rời trì, tự tĩnh tọa để ép tiếng kiếm xuống.', [[N, 'Ngươi trả sổ, tìm một hõm đá cách xa lối người qua. Tiếng kiếm còn lẫn trong hơi thở; ngươi phải đặt vỏ kiếm lên đất thay vì giữ trên gối.']]]
    }
  },
  hq_34_ly_thanh_phong_buon_lau_s1: {
    lines: [
      [N, 'Lý Thanh Phong đứng chặn chiếc rương cuối vào kho Đan Các. Trên nắp còn dấu Huyết Cốt Tộc chưa cạo.'],
      [LY, 'Cốt Ngọc đổi thuốc giải. Người giao sợ bị giữ hàng, cứ chờ tới đêm. Ngươi không tin thì xem sổ này.'],
      [P, 'Mở hai rương ra. Ta xem thuốc ấy giao cho ai.']
    ],
    choices: {
      A: ['Giữ kín giao dịch, kiểm từng người nhận thuốc.', [[N, 'Ngươi gạch số rương với tên người nhận, giữ lại hai dòng thiếu dấu xác nhận. Lý Thanh Phong cho hạ chúng khỏi xe, chỉ chuyển phần đối chiếu đủ vào kho.']]],
      B: ['Báo Thanh Vân tới kiểm cuộc buôn bán ngầm.', [[N, 'Ngươi gửi đúng giờ giao và số niêm rương cho Thanh Vân. Lý Thanh Phong đặt sổ bên đèn, cho người giao ngồi lại; không rương nào được chuyển tiếp.']]]
    }
  },
  hq_34_ly_thanh_phong_buon_lau_s2: {
    lines: [
      [N, 'Hai chiếc rương đã mở, một đựng thuốc giải, một đựng Cốt Ngọc. Giấy lót đáy mang cùng dấu kho phía tây.'],
      [LY, 'Giấy mua cả xấp ngoài chợ! Dấu này tìm được quán giấy, đâu tìm được kho từng chứa thuốc.'],
      [N, 'Phần số lượng trên sổ còn một dòng tẩy, nằm đúng giữa hai người nhận khác tộc.']
    ],
    choices: {
      A: ['Đếm lại hàng, soi dòng số bị tẩy.', [[N, 'Ngươi nghiêng giấy trước lửa, đọc được số cũ dưới nét sửa. Cả thuốc và Cốt Ngọc đều thiếu đúng một phần; Lý Thanh Phong giữ người áp tải lại đối chất.']]],
      B: ['Lập khế ước có bản cho mỗi bên.', [[N, 'Ngươi ghi phần hàng còn thiếu thành mục riêng. Người giao Huyết Cốt và quản kho Đan Các cùng đóng dấu, mỗi bên nhận một bản có ghi trách nhiệm bổ sung.']]],
      C: ['Rời kho, để Lý Thanh Phong tự đối chứng.', [[N, 'Ngươi ghi tên người giữ sổ rồi trả giấy xuống bàn. Lý Thanh Phong vẫn để rương mở khi tiễn ngươi ra cửa; người giao chưa được phép rời kho.']]]
    }
  },
  hq_36_hoang_phong_tu_phuc_hoi_s1: {
    lines: [
      [N, 'Hoàng Phong Tử đặt sổ trực trước bia tổ sư. Các trang có chữ ký của lão đều cắm một mẩu giấy đỏ.'],
      [HOANG, 'Ấn nhổ rồi, chữ thì lão phu tự ký được. Ngày nào không nhớ, lão phu đã đánh dấu.'],
      [VAN, 'Vãn bối gọi người giữ hồ sơ rồi. Trưởng lão nói tới đâu, họ ghi tới đó. Không cần cố.']
    ],
    choices: {
      A: ['Nhận lời tạ lỗi, cùng sửa việc canh giữ.', [[N, 'Ngươi đối chiếu sổ với danh sách đệ tử còn sống. Hoàng Phong Tử gạch quyền duyệt riêng của lão, thêm người cùng ký vào từng ca trực đêm.']]],
      B: ['Hỏi riêng giáp tay của kẻ gieo ấn.', [[HOANG, 'Mặt trong tay trái, ba rãnh. Lúc hắn giữ đầu lão phu, rãnh giữa đứt ngay chỗ ngón cái... lão phu còn nhớ rõ.'], [N, 'Ngươi ghi cả động tác lẫn phía bàn tay, không chỉ vẽ hình móc.']]]
    }
  },
  hq_36_hoang_phong_tu_phuc_hoi_s2: {
    lines: [
      [N, 'Người ghi hồ sơ đọc lại bản khai. Hoàng Phong Tử nghe tới hai ngày trống thì yêu cầu giữ nguyên chữ không nhớ.'],
      [HOANG, 'Chỗ lão phu tự thấy, chữ ký ở dưới. Còn chỗ trống, đừng lấy lời người khác điền hộ.'],
      [N, 'Tô Vân Hân ép khô dấu mực; một bản để tại điện, một bản dùng cho việc truy tìm.']
    ],
    choices: {
      A: ['Tách lời thấy tận mắt khỏi phần suy đoán.', [[N, 'Ngươi chia bản khai thành hai cột, so từng chi tiết với ngày trực. Một cuộc gặp tưởng cùng đêm hóa ra cách nhau sáu ngày, được đánh dấu để xét lại.']]],
      B: ['Giao bản ký cho những người cùng điều tra.', [[N, 'Ngươi niêm các bản đủ trang, ghi tên người nhận lên mép dấu. Tô Vân Hân tự giao một bản cho tông chủ; hồ sơ không còn nằm riêng trong tay Chấp Pháp Đường.']]],
      C: ['Chỉ giữ hình giáp tay, tiếp tục truy dấu.', [[N, 'Ngươi chép riêng mảnh giáp có rãnh đứt rồi rời bia. Hoàng Phong Tử quay lại nghe người ghi hồ sơ đọc tên những đệ tử chưa được đối chứng.']]]
    }
  },
  hq_37_lam_trach_uyen_giao_quyen_s1: {
    lines: [
      [N, 'Lam Trạch Uyên đặt ấn giữ tộc lục trước mặt Lam Nguyệt Nhi. Nàng không nhận ngay, trước hết mở hồ sơ Hàn Tuyền.'],
      [LAM, 'Trang này ghi huynh trưởng rời cốc. Ai tiễn? Không có tên. Ta giữ nguyên, thêm tờ ghi rõ chỗ còn thiếu.'],
      [UYEN, 'Cứ làm vậy. Từ nay sửa hồ sơ phải lưu cả bản cũ. Còn đạo hữu, cần gì trong kho thì nói.']
    ],
    choices: {
      A: ['Đề nghị cấp Băng Tủy Liên cho mẻ Thanh Tâm.', [[N, 'Ngươi ghi đúng tên mẻ thử tại Đan Các, không lĩnh dược liệu riêng. Lam Trạch Uyên ký phiếu chuyển Băng Tủy Liên; người coi kho đem phiếu đi kiểm ngay.']]],
      B: ['Lập đầu mối cấp hàn ngọc cho Đan Các.', [[N, 'Ngươi ghi yêu cầu giữ lạnh và cách kiểm nguồn hàng. Hai người đại diện Lam gia cùng ký thư gửi Đan Các; bản sao được đóng vào sổ công khai của tộc.']]]
    }
  },
  hq_37_lam_trach_uyen_giao_quyen_s2: {
    lines: [
      [N, 'Lam Nguyệt Nhi mang tộc lục ra bàn ngoài để các trưởng lão cùng đọc. Lam Trạch Uyên trao nốt chìa hòm hồ sơ.'],
      [LAM, 'Chưa tìm được huynh trưởng. Nhưng ít ra trang ghi dấu áo ấy, giờ không ai lấy mất được nữa.'],
      [N, 'Người chép sổ chờ bên cạnh với bản giao nhận kho và hồ sơ Hàn Tuyền tách riêng.']
    ],
    choices: {
      A: ['Đối chiếu hồ sơ với mảnh áo tìm được.', [[N, 'Ngươi chỉ mép vải và vết cắt trên bản hình; Lam Nguyệt Nhi ghi nơi tìm thấy vào trang bổ sung. Phần tình trạng phù cổ được để đúng theo biên bản cũ.']]],
      B: ['Đưa tên người nhận khế ước cho các bên.', [[N, 'Ngươi chép tên quản kho Lam gia và người trực Đan Các vào thư giới thiệu. Người đưa thư nhận đủ hai bản, ký giờ rời cốc ngay trước bàn hồ sơ.']]],
      C: ['Kết thúc chứng kiến, rời chính đường.', [[N, 'Ngươi ký xác nhận những việc vừa thấy rồi trả bút. Lam Nguyệt Nhi đóng ấn lên bản mới; cuộc kiểm hồ sơ vẫn tiếp tục khi ngươi bước qua cổng băng.']]]
    }
  },
  sq_hg_vong_hu_nhai_s1: {
    lines: [
      [N, 'Người áo xám trượt xuống mép nhai, giấu một ống ngọc vào khe đá. Chủ quán trà bám cây thông phía sau ngươi.'],
      ['Lão Bản Quán Trà', 'Chính hắn. Bốn đêm liền tới vách núi, chưa mua của ta một chén trà!'],
      [P, 'Nghe kìa, đá gõ dưới vách. Hắn giao hàng cho người ở tầng bên dưới!'],
      ['Lão Bản Quán Trà', 'Dây buộc vào rễ thông sờn rồi. Kéo thử nhẹ thôi, đừng đem cả cây xuống theo.'],
      [N, 'Người áo xám ngoái lại. Bàn tay hắn rời dây, chạm vào con dao giấu bên sườn.']
    ],
    choices: {
      A: ['Khóa tay, đưa người và ống ngọc cho tuần sơn.', [[N, 'Ngươi ép cổ tay hắn vào vách, buộc thêm dây trước khi kéo lên. Chủ quán đi gọi tuần sơn; họ nhận cả ống ngọc chưa mở lẫn lời chỉ chỗ người nhận.']]],
      B: ['Tráo ống ngọc rồi rút về đường thông.', [[N, 'Ngươi thả một viên đá xuống tầng vách dưới. Khi hắn cúi nghe, ống ngọc đã đổi sang tay ngươi; hắn kéo dây rời đi, không biết khe đá vừa bị vét sạch.']]],
      C: ['Cướp túi, cắt dây để hắn rơi xuống nhai.', [[N, 'Ngươi giật túi ngang hông rồi chém đứt dây. Tiếng người đập vào đá vọng lên một lần; chủ quán lùi khỏi ngươi, bàn tay vẫn bấu thân thông.']]]
    }
  },
  sq_hg_hac_thuy_dam_s1: {
    lines: [
      [N, 'Mũi đò chạm tơ đỏ rồi dừng hẳn. Lão lái đò rút sào lên, đầu sào đã rỗ lỗ vì độc.'],
      ['Lão Lái Đò Đầm Đen', 'Hôm qua thuyền còn qua được! Chờ nước dâng nữa thì ta đành bỏ thuyền ở đây mất.'],
      [P, 'Nhện ở cọc cũ. Đừng phá tơ vội, cả ổ sẽ rơi đúng vào thuyền!'],
      ['Lão Lái Đò Đầm Đen', 'Đẩy qua nền đá bên phải được không? Đạo hữu đẩy, ta ghìm mũi!'],
      [N, 'Một giọt dịch rơi xuyên qua mái đò, để lại lỗ thủng vừa ngón tay.']
    ],
    choices: {
      A: ['Che thuyền, dẫn cả ổ nhện khỏi luồng đò.', [[N, 'Ngươi căng lớp chắn trên mui, dồn nhện lên cọc khô bên bờ. Lão lái đò luồn thuyền qua dưới; tới nền đá, ông lấy ván chèn ngay lỗ thủng.']]],
      B: ['Nhử nhện sang cọc rồi cắt riêng mảng tơ.', [[N, 'Ngươi gõ sào vào cọc phải theo nhịp con mồi mắc lưới. Bầy nhện dồn sang một phía; mảng tơ còn lại được cắt gọn khỏi mũi đò mà không vỡ túi độc.']]],
      C: ['Đốt ổ lấy độc nang, mặc thuyền bị ăn mòn.', [[N, 'Ngươi đánh lửa thẳng vào ổ, chộp các túi độc rơi xuống. Dịch chảy qua lớp ván cũ; lão lái đò kéo thuyền lên bãi khi nước đã ngập khoang.']]]
    }
  },
  sq_hg_bach_thao_linh_s1: {
    lines: [
      [N, 'Trần Mặc Tiêu giữ lá sâm bằng hai que gỗ. Bạch Vô Thường cúi xuống, chặn con Mộc Linh Xà đang quấn rễ.'],
      [TRAN, 'Ta thấy sâm trước! Có điều... Bạch lão, cho mượn kẹp với. Tay không đào chỉ được nửa rễ.'],
      [BACH, 'Nín thở bớt đi! Rắn sắp tỉnh, sương thì xuống sau lưng rồi. Còn tranh ai thấy trước!'],
      [P, 'Ai giữ rắn, ai nhấc rễ? Chọn xong rồi làm, giữa chừng không đổi tay được.'],
      [N, 'Đầu rắn nhích khỏi lớp đất, lưỡi chạm đúng đầu que Trần Mặc Tiêu đang cầm.']
    ],
    choices: {
      A: ['Chia việc và chia phần theo công hái sâm.', [[N, 'Ngươi giữ đầu rắn, Bạch Vô Thường nâng đất, Trần Mặc Tiêu nhấc rễ nguyên vẹn. Ba người chia phần ngay trên tấm vải có ghi tên người làm từng việc.']]],
      B: ['Dọa Trần Mặc Tiêu lui, giữ phần sâm lớn nhất.', [[N, 'Ngươi ép hắn bỏ que, tự chiếm chỗ lấy sâm. Bạch Vô Thường gạt phần rễ do lão nhấc sang một bên; Trần Mặc Tiêu thu dụng cụ, không giúp gói phần còn lại.']]],
      C: ['Trả ba mươi linh thạch mua quyền hái gốc sâm.', [[N, 'Ngươi đếm đủ ba mươi linh thạch cho hai người, nhận lại kẹp và que nâng rễ. Họ giữ sương độc ngoài vòng hái trong lúc ngươi hoàn tất việc lấy sâm.']]]
    }
  },
  sq_hg_van_bao_thanh_s1: {
    lines: [
      [N, 'Tạ Phù Sinh lấy hộp đồng chụp lên mũi tàn kiếm. Sợi chỉ thử trên bàn vừa bị cắt dù không chạm lưỡi.'],
      [TA, 'Từ Tây Mạc về đấy. Hắn bảo rỉ đen nên bán rẻ. Rỉ gì mà có cả nét phong ấn thế này?'],
      [P, 'Vết cắt từ trong ra. Tránh mũi kiếm đi đã!'],
      [TA, 'Giá mua ta ghi đây, không giấu. Giờ chỉ hỏi có đem đấu giá được không, chứ ta không định bán kèm người bị thương.'],
      [N, 'Qua lớp rỉ, ba nét cổ văn sáng rồi tắt theo ngọn đèn trên bàn.']
    ],
    choices: {
      A: ['Thử một tia linh lực, báo rõ nguy cơ của kiếm.', [[N, 'Ngươi chạm khí mảnh vào đuôi kiếm rồi dừng khi chỉ thử rung. Tạ Phù Sinh đóng dấu ngừng bán lên phiếu, chuyển cả hộp tới gian có trận chắn.']]],
      B: ['Chép cổ văn dưới lớp rỉ để nghiên cứu riêng.', [[N, 'Ngươi điều góc đèn cho đủ ba nét hiện trên giấy, không kích hoạt phong ấn. Tạ Phù Sinh giữ kiếm trong hộp; bản chép ghi rõ nét nào chỉ nhìn được một nửa.']]],
      C: ['Ép kiếm phát lực để chứng tỏ giá trị.', [[N, 'Ngươi dồn khí qua phong ấn. Một vệt đen cắt ngang chân đèn; Tạ Phù Sinh bật trận chắn, ép cả kiếm lẫn tay ngươi xuống bàn trước khi nó chém tới cửa.']]]
    }
  },
  sq_hg_thanh_moc_coc_s1: {
    lines: [
      [N, 'Mạc Trường Canh đặt gáo bên giếng, lấy ngón tay vạch ba vệt nước lên đất cạnh luống linh chi.'],
      [MAC, 'Tới vệt thứ hai thì dừng. Rễ non cần thở nữa, đừng tưới thành ao.'],
      [P, 'Nước giếng đậm linh khí thế này, có phải pha loãng trước không, tiền bối?'],
      [MAC, 'Phải. Nước suối trong chum kia... Khoan, chum không có lá ấy!'],
      [N, 'Bóng nắng vừa chạm mép tường; mấy đầu mầm đã bắt đầu cụp xuống.']
    ],
    choices: {
      A: ['Pha nước, tưới chậm đúng từng luống.', [[N, 'Ngươi múc đều hai loại nước, đợi đất thấm mới chuyển gáo. Khi nắng vượt tường, các đầu mầm đã nâng lên; Mạc Trường Canh cắm thẻ ghi phần nước vừa dùng.']]],
      B: ['Chỉnh đá dẫn nước để luống tự nhận đủ phần.', [[N, 'Ngươi hạ một viên đá đầu rãnh, chia dòng thành ba nhánh nông. Mạc Trường Canh đo lại mặt nước, chỉ giữ cách đặt không làm nhánh cuối bị thiếu.']]],
      C: ['Dồn linh lực ép mầm lớn ngay.', [[N, 'Ngươi dẫn khí thẳng xuống rễ. Mầm bật cao rồi cháy mép; Mạc Trường Canh chặn dòng nước, cắt bỏ những lá cong đen trước khi chúng chạm mầm còn lại.']]]
    }
  },
  sq_hg_vong_hu_nhai_2_s1: {
    lines: [
      [N, 'Lâm Kính buộc dây vào thắt lưng rồi tháo ra. Đầu dây cách chỗ chuôi kiếm mắc vẫn thiếu gần một trượng.'],
      ['Lâm Kính', 'Ba năm trước sư huynh ngã ở đây. Người ta không đưa về nổi... chuôi kiếm kia, ta muốn lấy lại.'],
      [P, 'Dây xơ hết rồi. Gió đổi, buộc thêm nút cũng chẳng chịu nổi sức người.'],
      ['Lâm Kính', 'Móc sắt của sư huynh còn dùng được. Nếu tới khe kia... đạo hữu xem, có giữ vào đó được không?'],
      [N, 'Chuôi kiếm đập nhẹ vào vách. Vết nứt quanh nó rắc một lớp đá vụn xuống vực.']
    ],
    choices: {
      A: ['Buộc dây mới, xuống vách lấy chuôi kiếm.', [[N, 'Ngươi đóng móc vào nền chắc, để Lâm Kính giữ dây phụ. Chuôi kiếm được tháo nguyên khỏi khe; hắn bọc vào vải, vuốt sạch đất trong lỗ xỏ dây cũ.']]],
      B: ['Mượn chiều gió, dùng linh tuyến kéo kiếm.', [[N, 'Ngươi thả tuyến lúc gió lặng, luồn qua lỗ chuôi rồi kéo đúng nhịp gió lên. Lâm Kính đón nó bằng hai tay, giữ nguyên đoạn dây sờn còn buộc trên kiếm.']]],
      C: ['Phá mảng đá để ép chuôi kiếm bật ra.', [[N, 'Đá vỡ đẩy chuôi kiếm lên bờ nhưng cuốn nốt lưỡi gãy xuống vực. Lâm Kính ôm được phần chuôi; hắn nhìn khoảng trống dưới vách, không nói thêm.']]]
    }
  },
  sq_hg_vong_hu_nhai_3_s1: {
    lines: [
      [N, 'Trần Mặc Tiêu đỡ túi thuốc rỗng, đếm lại các quai bị xé. Trên cao, Phong Nhận Ưng nhét gói thuốc vào mép tổ.'],
      [TRAN, 'Bốn gói thuốc giải trên ấy cả! Người ở bến còn chờ lĩnh trước tối. Lấy xuống giúp ta được chứ?'],
      [P, 'Nó ngửi thấy lớp thịt bọc ngoài. Động vào tổ lúc này, thuốc trong gói cũng bị xé hết.'],
      [TRAN, 'Ta còn thịt khô đây. Dùng món này dụ thôi, đừng ném luôn túi tiền của ta lên!'],
      [N, 'Chim lớn dang cánh, chắn gói thuốc đang tuột dần khỏi cành ngoài.']
    ],
    choices: {
      A: ['Phối hợp đuổi chim, đón thuốc nguyên gói.', [[N, 'Trần Mặc Tiêu ném thịt khỏi đường tổ; ngươi dồn gió nâng gói thuốc vừa rơi. Hắn chia phần công ngay trên phiếu hàng, rồi vá lại quai để đem thuốc xuống bến.']]],
      B: ['Đổi mồi giả, lấy thuốc khi chim rời tổ.', [[N, 'Ngươi bọc đá bằng vỏ thịt, để chim tha sang cây bên. Linh tuyến kéo đủ bốn gói khỏi tổ; Trần Mặc Tiêu mở từng nút, xác nhận thuốc chưa đổ.']]],
      C: ['Đánh vỡ tổ để lấy thuốc thật nhanh.', [[N, 'Cành tổ gãy đổ cùng túi thuốc. Ngươi chụp được phần lớn nhưng một gói vỡ tung; Trần Mặc Tiêu gạch một tên khỏi phiếu giao, gom phần còn kín lại.']]]
    }
  },
  sq_hg_vong_hu_nhai_4_s1: {
    lines: [
      [N, 'Tô Vân Hân cạo rêu khỏi trận nhãn. Bốn lá kỳ đứng yên, riêng lá phía vực cứ nghiêng ngược chiều gió.'],
      [VAN, 'Nét khắc đứt rồi. Địa khí dội ngược vào lá kỳ... Đạo hữu thấy nó rung không?'],
      [P, 'Mạch đá đổi sau vụ lở. Cứ nối nét cũ, e lôi không xuống được đất nữa.'],
      [VAN, 'Ta giữ bốn góc. Đạo hữu thử dẫn khí; kỳ rung hai lần là dừng ngay nhé!'],
      [N, 'Mũi kiếm thử vừa chạm đá, một tia điện đã bò tới rãnh đứt rồi tắt.']
    ],
    choices: {
      A: ['Nối đủ trận văn, gia cố đường xuống địa mạch.', [[N, 'Ngươi khắc lại từng đoạn, lót thêm đá dẫn tại chỗ núi đã lở. Tô Vân Hân chép bản hoàn chỉnh và cắm dấu sử dụng ngay cạnh trận nhãn vừa ổn định.']]],
      B: ['Mở nhánh ngắn theo địa mạch mới.', [[N, 'Ngươi bỏ vòng dẫn đã lệch, nối rãnh thấp hơn về nền đá chắc. Bốn lá kỳ đứng thẳng với nửa lượng khí thử; Tô Vân Hân ghi rõ phần mới trên bản trận.']]],
      C: ['Ép trận phát lôi để xua người đang rình.', [[N, 'Một luồng lôi bật lên khiến các bóng người ngoài nhai tản chạy. Trận nhãn nứt đúng đường mới; Tô Vân Hân nhổ kỳ chủ, chặn ngươi dẫn thêm lực xuống đá.']]]
    }
  },
  sq_hg_hac_thuy_dam_2_s1: {
    lines: [
      [N, 'Người thợ săn quấn cánh tay quanh thân cây mục. Bùn đen đã qua thắt lưng, mỗi lần vùng lại chìm thêm.'],
      [TRIEU, 'Hắn không nắm nổi nữa! Luồn dây dưới vai, đừng chờ hắn tự bám!'],
      [P, 'Tránh bùn giữa đầm! Có mỏm đá bên phải, đừng theo dấu chân hắn!'],
      [TRIEU, 'Đầu dây ta giữ. Cành ở mép bờ còn chắc, đạo hữu thử kê làm đòn kéo!'],
      [N, 'Thân cây kêu một tiếng giòn. Người thợ săn ngừng gọi, dồn hơi giữ đầu khỏi mặt bùn.']
    ],
    choices: {
      A: ['Chắn chướng khí, kéo người theo từng nhịp.', [[N, 'Ngươi che kín phần mặt, luồn dây dưới vai người thợ săn. Triệu Thiết Sơn kéo theo tiếng đếm của ngươi; lên bờ, hắn thở lại được mà không ho ra bùn.']]],
      B: ['Kê cành phân lực, kéo qua mép bùn nông.', [[N, 'Ngươi dùng cành làm điểm tựa để dây không siết ngực, dẫn người trượt ngang bãi. Triệu Thiết Sơn đón được hắn trên nền đá trước khi cây mục gãy hẳn.']]],
      C: ['Đánh bật bãi lau, lao vào kéo thật mạnh.', [[N, 'Ngươi phá lau mở lối rồi lôi hắn khỏi bùn. Dịch độc bắn dọc cánh tay người thợ săn; Triệu Thiết Sơn cởi áo rửa lớp bùn trước khi da phồng lên.']]]
    }
  },
  sq_hg_hac_thuy_dam_3_s1: {
    lines: [
      [N, 'Hắc Liên mở cánh cuối giữa đầm tối. Âm Sát Tử nhấc cây phiên chủ, dồn huyết văn quanh cuống hoa.'],
      ['Âm Sát Tử', 'U Minh giữ sen nửa năm rồi. Muốn chia phần? Qua trận này đã.'],
      [P, 'Nhìn cánh ngoài kìa, sắp rụng rồi. Ngươi siết trận nữa là tự nghiền phần sen của ngươi.'],
      ['Âm Sát Tử', 'Khá lắm, còn rảnh nhìn sen. Vậy chọn cách lấy đi, để ta xem bản lĩnh!'],
      [N, 'Dòng nước đổi hướng dưới hai lá phiên ngoài. Cánh sen chạm mặt đầm, chưa chìm.']
    ],
    choices: {
      A: ['Giao đấu ngoài trận, thắng lấy phần đã định.', [[N, 'Ngươi đứng trên doi đá, buộc Âm Sát Tử ra đấu để giữ sen khỏi nát. Hắn thua một nhịp, gạt phần cánh ngoài sang phía ngươi rồi thu phiên về giữ cuống.']]],
      B: ['Luồn qua góc hở, lấy phần cánh vừa rụng.', [[N, 'Ngươi đợi hai lá phiên đổi vị trí, thả tuyến qua dòng nước ngược. Cánh sen được kéo khỏi ranh huyết văn trước khi Âm Sát Tử nhận ra có người chạm trận.']]],
      C: ['Đánh gãy phiên chủ, cưỡng đoạt linh tài.', [[N, 'Ngươi chém vào cán phiên thay vì tiếp chiêu. Âm Sát Tử bị phản chấn quỳ xuống; ngươi cuốn phần sen khỏi nước, bỏ lại vết huyết văn loang đỏ cả doi đá.']]]
    }
  },
  sq_hg_hac_thuy_dam_4_s1: {
    lines: [
      [N, 'Ngạc Long trồi lên húc gãy cọc buộc đò. Trong hàm nó, một cạnh đá đen cạ tới chảy máu.'],
      ['Lão Lái Đò Đầm Đen', 'Mười năm nó chẳng động thuyền ai. Cắn phải thứ kia mới nổi điên... Đạo hữu nhìn răng nó được không?'],
      [P, 'Răng sau mắc gì rồi. Đừng đánh đầu nữa, nó càng cắn chặt!'],
      ['Lão Lái Đò Đầm Đen', 'Cá mồi đây! Còn thanh nêm sửa thuyền, đạo hữu cần thì cứ lấy!'],
      [N, 'Con thú quật đuôi, nhưng vẫn há hàm cọ vào cọc như muốn gỡ vật mắc trong miệng.']
    ],
    choices: {
      A: ['Giữ hàm mở, gỡ đá mà không làm nó bị thương.', [[N, 'Ngươi ghìm hai hàm bằng vòng khí, lấy kẹp nhấc đá khỏi chân răng. Ngạc Long chìm xuống sau một tiếng thở dài; những vòng sóng quanh bến nhỏ dần.']]],
      B: ['Nhử lên bãi nông, dùng nêm lấy đá.', [[N, 'Cá mồi dẫn nó tới nền cát. Khi hàm hạ xuống, ngươi chèn nêm đúng khe rồi bẩy mảnh đá; con thú tự lùi ra nước, bỏ lại dấu răng trên gỗ.']]],
      C: ['Đánh gãy chiếc răng để lấy đá đen.', [[N, 'Ngươi giáng mạnh vào hàm, lấy đá cùng mảnh răng vỡ. Ngạc Long trườn khỏi bãi để lại vệt máu; lão lái đò thu cả cá mồi chưa dùng vào giỏ.']]]
    }
  },
  sq_hg_huyen_bang_coc_1_s1: {
    lines: [
      [N, 'Lam Nguyệt Nhi chống cổng dược viên bằng một cây giáo. Bầy Hàn Băng Lang ngửi mùi thức ăn sau tường.'],
      [LAM, 'Đường săn đóng tuyết hết rồi, chúng đói thôi. Đuổi khỏi đây thì lát nữa chúng cào cổng bên.'],
      [P, 'Khe bắc còn dấu hươu. Dẫn chúng lên đó được, lại xa luống thuốc.'],
      [LAM, 'Để ta giữ cổng. Thịt khô ở chân giáo, lấy giỏ ấy thôi! Đừng mở cả kho!'],
      [N, 'Con đầu đàn cào vào cột băng, kéo theo cả hàng sói thấp người chuẩn bị nhảy.']
    ],
    choices: {
      A: ['Dựng chắn, dẫn bầy sói về khe bắc.', [[N, 'Ngươi ép lớp chắn thành lối cong hướng lên núi, để bầy sói lùi theo đường còn mở. Lam Nguyệt Nhi khép cổng sau con cuối, không có vết chân nào vào dược viên.']]],
      B: ['Rải mồi thành đường, tập cho sói tránh cổng.', [[N, 'Ngươi chia mồi theo từng đoạn xa tường, ngừng rải khi bầy quay đầu về cổng. Chúng theo phần mồi cuối tới khe bắc; Lam Nguyệt Nhi xóa mùi thịt còn trên giáo.']]],
      C: ['Đánh trọng thương đầu đàn để ép bầy rút.', [[N, 'Ngươi quật con đầu đàn xuống nền băng. Nó lê chân dẫn bầy lên núi; Lam Nguyệt Nhi lấy tuyết phủ vệt máu trước cổng, người giữ vườn đứng tránh sang hai bên.']]]
    }
  },
  sq_hg_huyen_bang_coc_2_s1: {
    lines: [
      [N, 'Lam Trạch Uyên cho thợ mỏ rời cửa hầm. Tầng băng mới ép cột chống bên trái nghiêng khỏi hốc.'],
      [UYEN, 'Sau vách là mạch Hàn Ngọc. Đạo hữu phá mạnh thì lấy được một xe quặng đấy, rồi lấy gì giữ cửa mỏ?'],
      [P, 'Hàn khí từ khe trên đổ xuống. Chỉ khơi cửa, qua một đêm băng sẽ bít lại.'],
      [UYEN, 'Vậy đặt đá dẫn hàn chỗ nào? Ta mang cả nêm rồi. Người của ta giữ cột cho đạo hữu.'],
      [N, 'Một lớp băng mỏng nứt ra, để lộ vệt nước đóng lại ngay giữa không trung.']
    ],
    choices: {
      A: ['Gỡ từng lớp băng, kê lại cột chống.', [[N, 'Ngươi cắt băng thành phiến nhỏ, để thợ chèn nêm từng đoạn. Cột trái trở về hốc cũ; Lam Trạch Uyên chỉ cho mở mỏ sau khi kiểm đủ ba điểm chịu lực.']]],
      B: ['Dẫn luồng lạnh qua rãnh phụ ngoài cửa.', [[N, 'Ngươi đặt đá dẫn hàn vào khe trên, chuyển dòng lạnh sang nền đá trống. Băng ở cửa thôi dày lên; thợ mở được lối mà chưa phải chạm mạch ngọc.']]],
      C: ['Đập thẳng tầng băng để mở cửa ngay.', [[N, 'Băng vỡ kéo theo một mảng mái. Lam Trạch Uyên dựng chắn giữ đất, người thợ phải chuyển cột mới tới; khoảng trống vừa mở được rào lại ngay trước mặt ngươi.']]]
    }
  },
  sq_hg_thanh_moc_coc_2_s1: {
    lines: [
      [N, 'Dưới cổ thụ giữ trận, đuôi Mộc Linh Xà quấn xen rễ cây. Một phiến trận thạch đã bị đẩy lệch.'],
      [MAC, 'Chúng tìm khí ấm đấy. Đừng vung kiếm! Dưới bụng rắn là rễ nuôi trận của lão phu.'],
      [P, 'Khe phía suối còn trống. Dụ chúng khỏi rễ rồi hãy nhấc phiến đá lên.'],
      [MAC, 'Lá trong giỏ xua được. Bốc ít thôi! Nồng quá chúng lại cuộn chặt thì khổ.'],
      [N, 'Một con ngóc đầu lên. Trận thạch sau lưng nó chớp tắt, màn sương ở cửa cốc mỏng đi.']
    ],
    choices: {
      A: ['Tách rắn từng con, giữ nguyên bộ rễ.', [[N, 'Ngươi kê rễ bằng nêm tre rồi gỡ vòng rắn từ ngoài vào. Mạc Trường Canh chuyển chúng qua khe suối; phiến trận thạch được đặt lại khi rễ còn nguyên.']]],
      B: ['Dùng mùi lá dẫn cả ổ sang khe trống.', [[N, 'Ngươi vò lá dọc đường thoát, giữ lượng nhỏ như lời dặn. Rắn nối nhau rời gốc; Mạc Trường Canh che rãnh dẫn khí ấm để chúng không quay lại.']]],
      C: ['Phá ổ thật mạnh, mặc rễ cây bị đứt.', [[N, 'Ngươi quét lực dưới gốc, hất cả rắn lẫn một đoạn rễ lên đất. Màn sương thủng một góc; Mạc Trường Canh cắm kỳ phụ vào chỗ rễ gãy rồi đứng giữ trận.']]]
    }
  },
  sq_hg_thanh_moc_coc_3_s1: {
    lines: [
      [N, 'Người bị thương gõ vào màn sương rồi ngã khuỵu. Trên cổ tay hắn, một nét phù lóe theo nhịp mạch.'],
      [MAC, 'Dừng ngoài cửa! Kẻ đặt phù còn lần được vết máu cuối, đừng dẫn hắn vào tận cốc.'],
      [P, 'Vết sườn còn mới. Xin tiền bối bịt nét cuối, vãn bối chữa ngay ngoài này được.'],
      [MAC, 'Lão phu giữ sương. Tiểu hữu chọn chỗ chữa đi, nhưng máu đừng để dính đá mở cửa.'],
      [N, 'Người kia kéo tay áo che dấu phù, lắp bắp một địa danh rồi ho ra máu.']
    ],
    choices: {
      A: ['Khóa dấu truy tung, cứu người ngoài cửa.', [[N, 'Ngươi bọc cổ tay bằng lớp khí kín rồi cầm máu. Mạc Trường Canh dựng lều bên ngoài trận; người bị thương tỉnh lại trước khi được hỏi đường đã đi.']]],
      B: ['Chuyển dấu lên vải, lần ngược người đặt phù.', [[N, 'Ngươi đưa phần máu mang nét phù sang dải vải, để nó trôi theo nhánh suối giả. Mạc Trường Canh che người bị thương; một tín hiệu đáp lại sáng lên từ bờ rừng đối diện.']]],
      C: ['Ép khai ngay, giữ hắn ngoài màn sương.', [[N, 'Ngươi ghì cổ tay còn thương tích để hỏi tên người đuổi. Hắn bật ra một tên kho rồi ngất; Mạc Trường Canh gỡ tay ngươi, tự đặt lớp khóa lên dấu phù.']]]
    }
  },
  sq_hg_van_bao_thanh_2_s1: {
    lines: [
      [N, 'Tạ Phù Sinh đặt phiếu trạm thiếu chữ ký lên bàn. Ba ngày rồi đoàn xe Tinh Thiết chưa tới kho.'],
      [TA, 'Cước trả tới trạm cuối rồi. Người áp tải đâu có lợi gì mà bỏ cả xe trốn một khoản ấy?'],
      [P, 'Dây bị cắt. Bùn trên nút còn mới... Xe bị kéo khỏi đường chính rồi.'],
      [TA, 'Lối tây qua khe cạn! Nếu còn người mắc dưới đó thì chính xe hàng đang bít lối ra.'],
      [N, 'Một người dẫn đường tìm thấy vết bánh quẹo về khe, cạnh đó là mảnh áo người áp tải.']
    ],
    choices: {
      A: ['Bỏ hàng lại, đưa người áp tải khỏi khe trước.', [[N, 'Ngươi tới khe, cắt dây xe đang ghì chân người bị thương. Tạ Phù Sinh nhận đủ người ở trạm; những rương chưa kéo được ghi riêng trên phiếu tổn thất.']]],
      B: ['Dò nền chắc, kéo cả xe theo lối khác.', [[N, 'Ngươi đo chỗ bùn lún bằng sào rồi chuyển dây sang doi đá. Người áp tải cùng kéo theo nhịp; xe ra khỏi khe mà không phải dỡ quặng giữa đường.']]],
      C: ['Đánh bật toán cướp, ép mở đường thật nhanh.', [[N, 'Ngươi phá chốt canh, buộc toán cướp kéo xe lên. Một rương bị bỏ dưới khe để nhẹ tải; người áp tải tự dìu nhau theo sau, không ai lên xe đi cùng ngươi.']]]
    }
  },
  sq_hg_van_bao_thanh_3_s1: {
    lines: [
      [N, 'Người mất túi chạy qua sạp vải, còn kẻ hô bắt trộm đứng ngang ngõ. Tạ Phù Sinh ra hiệu người gác giữ hai đầu phố.'],
      [TA, 'Khoan chặn chợ! Mất một chiếc túi của ta mà bắt cả chợ đổ hành lý ra, đạo hữu bảo ta nhìn mặt họ sao?'],
      [P, 'Túi có tua xanh ở khóa phải không? Người bán vải kia vừa giấu đúng một tua dưới tay áo.'],
      [TA, 'Ở ngõ còn kẻ trông chừng hắn. Đạo hữu chọn một bên, bên kia để ta.'],
      [N, 'Một cuộn vải được quăng ra, che giữa hai người đúng lúc họ đổi túi lần nữa.']
    ],
    choices: {
      A: ['Khóa cả hai, trả túi trước mặt người gác.', [[N, 'Ngươi chặn tay dưới cuộn vải, Tạ Phù Sinh giữ kẻ ngoài ngõ. Người mất túi nhận đúng tua khóa; người gác ghi cả hai kẻ đổi túi vào một biên bản.']]],
      B: ['Theo tua khóa, bắt đúng người đang giữ túi.', [[N, 'Ngươi để túi giả qua mặt, bước thẳng tới người bán vải khi tua xanh ló ra. Tạ Phù Sinh giữ đồng bọn ở đầu phố, không phải lục đồ của ai khác.']]],
      C: ['Dùng uy áp ép cả sạp hàng quỳ xuống.', [[N, 'Cả hai kẻ đổi túi ngã quỵ, người mua vải cũng bị ép rơi đồ. Ngươi lấy được túi giữa cuộn hàng đổ; Tạ Phù Sinh phải gọi người gác đỡ những khách bị vạ lây.']]]
    }
  }
};

/* Tên nhiệm vụ, gợi ý và lời truyền miệng theo bản biên tập ngày 06/12/2026. */
const questMeta = {
  "mq_01_hon_dang_bach_thao": {
    "name": "Khe Đá Bùn Đen, Hồn Đăng Lịm Tắt",
    "hint": ""
  },
  "mq_02_lo_thuoc_nhiem_ta": {
    "name": "Khói Đen Lò Cổ, Sâm Ngọc Khô Sinh",
    "hint": ""
  },
  "mq_03_dau_gia_van_bao": {
    "name": "Thiên Cơ Đấu Bảo, Họa Dẫn Thanh Mộc",
    "hint": ""
  },
  "mq_04_thanh_moc_thanh_long": {
    "name": "Sương Xanh Thanh Mộc, Thanh Long Gọi Chủ",
    "hint": ""
  },
  "mq_05_huyet_cot_bach_ho": {
    "name": "Hoang Nguyên Huyết Thệ, Bạch Hổ Thử Cốt",
    "hint": ""
  },
  "mq_06_chap_phap_thanh_van": {
    "name": "Trăng Rằm Chấp Pháp, Tà Ấn Thực Hồn",
    "hint": ""
  },
  "mq_07_hoa_than_kiep": {
    "name": "Vong Hư Sáu Kiếp, Giới Môn Hé Mở",
    "hint": ""
  },
  "hq_01_day_han_tuyen": {
    "name": "Nhiệm Vụ Ẩn: Đáy Hồ Hàn Tuyền, Phù Cổ Trấn Băng",
    "hint": "Tin đồn tại Đan Đỉnh Thành nhắc rằng tiểu thư Lam Gia đang âm thầm tìm người đáng tin cậy cùng xuống Huyền Băng Cốc."
  },
  "hq_02_ma_tu_hoan_luong": {
    "name": "Nhiệm Vụ Ẩn: Bìa Đầm U Minh, Kẻ Thoát Huyết Đàn",
    "hint": "Lão lái đò ở bìa Hắc Thủy Đầm nói có kẻ đào tẩu khỏi Huyết Đàn đang ẩn náu trong hang đá ven đầm."
  },
  "hq_03_thanh_tay_hoang_phong": {
    "name": "Nhiệm Vụ Ẩn: Đêm Rằm Giải Ấn, Thần Thức Truy Tung",
    "hint": "Tô Vân Hân truyền âm báo tin tại Thanh Vân Sơn Môn rằng trưởng lão Hoàng Phong Tử cần được thanh tẩy ngay trong tĩnh thất."
  },
  "hq_04_so_sach_lau_am": {
    "name": "Nhiệm Vụ Ẩn: Kho Ngầm Lầu Ám, Sổ Sách Buôn Tin",
    "hint": "Hội chủ Tạ Phù Sinh tại Vạn Bảo Thành đang tìm người đáng tin cậy cùng tra xét kho ngầm bên dưới Lầu Thiên Cơ."
  },
  "hq_05_bia_da_lac_nhat": {
    "name": "Nhiệm Vụ Ẩn: Cát Đỏ Lộ Bia, Tên Xưa Bị Đục",
    "hint": "Triệu Thiết Sơn ở rìa Lạc Nhật Hoang Nguyên tình cờ phát hiện một góc bia đá cổ lộ ra sau cơn bão cát."
  },
  "hq_06_khieu_huyet_81": {
    "name": "Nhiệm Vụ Ẩn: Tám Mươi Mốt Khiếu, Đan Độc Cản Đường",
    "hint": "Đám tán tu ở Đan Đỉnh Thành đang bàn tán xôn xao về một nữ hiệp Thể tu mắc kẹt tại ngưỡng 80 khiếu ở Lạc Nhật Hoang Nguyên."
  },
  "hq_14_hon_dang_khong_tat": {
    "name": "Nhiệm Vụ Ẩn: Đèn Vỡ Chưa Tắt, Tàn Hồn Gửi Kiếm",
    "hint": "Tô Vân Hân truyền tin Hồn Đăng vỡ của sư đệ bất ngờ phát sáng lại tại Hồn Đăng Điện Thanh Vân Sơn Môn."
  },
  "hq_21_tranh_chap_tinh_thiet": {
    "name": "Nhiệm Vụ Ẩn: Huyết Phiên Vây Mỏ, Tinh Thiết Cửa Đông",
    "hint": "Đệ tử ngoại môn Thanh Vân Sơn Môn cấp báo có ma tu U Minh đang vây hãm mỏ Tinh Thiết."
  },
  "hq_22_dan_phuong_thanh_tam": {
    "name": "Nhiệm Vụ Ẩn: Băng Liên Điều Hỏa, Thanh Tâm Đan Thành",
    "hint": "Lục Dược Trần tại Đan Đỉnh Thành đang tìm người phụ tá đáng tin cậy cùng thử nghiệm mẻ Thanh Tâm Đan thất truyền."
  },
  "hq_27_loi_day_thanh_moc": {
    "name": "Nhiệm Vụ Ẩn: Đình Trà Hoa Trắng, Trường Xuân Truyền Kinh",
    "hint": "Mạc Trường Canh gửi phù truyền âm mời đạo hữu ghé lại Thanh Mộc Cốc lần cuối trước khi bước vào Hóa Thần Kiếp."
  },
  "hq_31_cho_den_duoc_lieu": {
    "name": "Nhiệm Vụ Ẩn: Đêm Lò Phế Khói Tàn, Sáp Đen Giao Hàng",
    "hint": "Bạch Vô Thường rỉ tai truyền tin về một phiên giao dịch sâm bọc sáp đen lén lút lúc nửa đêm tại khu lò phế Đan Đỉnh Thành."
  },
  "hq_32_ruou_xuong_huyet_cot": {
    "name": "Nhiệm Vụ Ẩn: Biên Cương Chén Xương, Tên Khắc Vách Đá",
    "hint": "Hách Liên Như hẹn đạo hữu và Triệu Thiết Sơn tới uống rượu xương tại doanh trại ngoài Huyết Cốt Bảo Giới."
  },
  "hq_33_thanh_van_tay_kiem": {
    "name": "Nhiệm Vụ Ẩn: Tẩy Kiếm Trì Lạnh, Sát Niệm Thử Tâm",
    "hint": "Bảng bố cáo Thanh Vân Sơn Môn mở cửa Tẩy Kiếm Trì ba năm một lần dành riêng cho khách quý."
  },
  "hq_34_ly_thanh_phong_buon_lau": {
    "name": "Nhiệm Vụ Ẩn: Đêm Khuya Nhập Kho, Cốt Ngọc Đổi Đan",
    "hint": "Kẻ gác kho Đan Đỉnh Thành bàn tán xôn xao về việc Lý Thanh Phong thường lén tiếp đón khách lạ từ Tây Mạc tới lúc nửa đêm."
  },
  "hq_36_hoang_phong_tu_phuc_hoi": {
    "name": "Nhiệm Vụ Ẩn: Trước Bia Tổ Sư, Giác Ngộ Muộn Màng",
    "hint": "Tô Vân Hân báo tin Hoàng Phong Tử đã tỉnh táo hoàn toàn và mong muốn gặp đạo hữu tại sân đá Thanh Vân Sơn Môn."
  },
  "hq_37_lam_trach_uyen_giao_quyen": {
    "name": "Nhiệm Vụ Ẩn: Chính Đường Đèn Băng, Tộc Lục Định Tự",
    "hint": "Gia chủ Lam Trạch Uyên gửi thiếp mời đạo hữu tới chính đường Huyền Băng Cốc dự lễ lập tự định vị người kế thừa."
  },
  "hq_38_la_thu_khong_gui": {
    "name": "Túi Vải Áo Vá, Thư Chưa Kịp Gửi",
    "hint": "Sau biến cố Bách Thảo Lĩnh, Tô Vân Hân thường ngồi lặng lẽ ở bậc đá chờ khách cùng một chiếc túi vải cũ sờn."
  },
  "hq_39_so_no_mac_tieu": {
    "name": "Sạp Thuốc Đóng Sớm, Dấu Mực Cổ Tay",
    "hint": "Sạp thuốc cuối phố Vạn Bảo Thành hôm nay đóng cửa sớm bất thường. Nghe đồn có kẻ đang cầm sổ nợ đi truy tìm tung tích Trần Mặc Tiêu."
  },
  "hq_40_den_ben_doi": {
    "name": "Bãi Sậy Đêm Lên, Đèn Soi Bến Đôi",
    "hint": "Hách Liên Như và Triệu Thiết Sơn đang gấp rút tìm người cầm đèn xuống bến tìm kiếm trước khi nước triều dâng cao."
  },
  "sq_hg_vong_hu_nhai": {
    "name": "Gió Lạnh Vong Hư, Áo Xám Gửi Giản",
    "hint": "Đám tán tu tại Thanh Vân Sơn Môn kháo nhau có kẻ hay lén lút gửi thư ngọc trên vách đá Vong Hư Nhai."
  },
  "sq_hg_hac_thuy_dam": {
    "name": "Đầm Đen Tơ Nhện, Độc Dịch Khó Qua",
    "hint": "Lão lái đò ở bìa Hắc Thủy Đầm đang tìm người hộ tống vượt qua đoạn nước xoáy có bầy Huyết Tâm Chu hoành hành."
  },
  "sq_hg_bach_thao_linh": {
    "name": "Sương Tím Phủ Núi, Linh Xà Giữ Sâm",
    "hint": "Bạch Vô Thường ở Đan Đỉnh Thành nhờ người hái giúp Huyết Ngọc Sâm tại Bách Thảo Lĩnh trước khi mùa sương độc tràn xuống."
  },
  "sq_hg_van_bao_thanh": {
    "name": "Đoản Kiếm Rỉ Đen, Cổ Văn Phong Ấn",
    "hint": "Người xem bảo vật tại Vạn Bảo Thành đang tìm kẻ thử nghiệm linh tính và sức chịu đựng của một kiện cổ khí sứt mẻ."
  },
  "sq_hg_thanh_moc_coc": {
    "name": "Suối Sớm Tưới Mầm, Điều Tức Dưỡng Chi",
    "hint": "Mạc Trường Canh nhờ người dẫn nước suối sạch tưới cho khóm Thanh Mộc Linh Chi mới nảy mầm."
  },
  "sq_hg_vong_hu_nhai_2": {
    "name": "Vách Gió Tùng Nghiêng, Chuôi Kiếm Còn Lưu",
    "hint": "Đệ tử Thanh Vân kể lại từng bắt gặp một thanh tàn kiếm phát sáng le lói trên mỏm đá phía Đông Vong Hư Nhai."
  },
  "sq_hg_vong_hu_nhai_3": {
    "name": "Phong Nhận Lượn Nhai, Ưng Đàn Đoạt Thuốc",
    "hint": "Khách bộ hành qua lại Vong Hư Nhai cấp báo có đàn Phong Nhận Ưng làm tổ chặn đứng đường lên đỉnh núi."
  },
  "sq_hg_vong_hu_nhai_4": {
    "name": "Dưới Rêu Trận Cũ, Mạch Lôi Còn Nối",
    "hint": "Tô Vân Hân tình cờ phát hiện một trận nhãn tụ lôi cổ bị chôn vùi dưới lớp đá Vong Hư Nhai."
  },
  "sq_hg_hac_thuy_dam_2": {
    "name": "Bùn Đen Sủi Bọt, Dây Kéo Người Lạc",
    "hint": "Quán trà Thanh Phong Cổ Trấn đồn đại có nhóm thợ hái thuốc bị lạc lối giữa màn sương xám đặc quánh của Hắc Thủy Đầm."
  },
  "sq_hg_hac_thuy_dam_3": {
    "name": "Đêm Không Trăng Sáng, Hắc Liên Giữa Đầm",
    "hint": "Bạch Vô Thường rỉ tai nhắc ở giữa Hắc Thủy Đầm sắp sửa bung nở một đóa Hắc Liên Tử giải độc hiếm có trên đời."
  },
  "sq_hg_hac_thuy_dam_4": {
    "name": "Đáy Đầm Gầm Đục, Ngạc Long Nuốt Tà",
    "hint": "Lão lái đò kể dưới đáy đầm sâu có con U Minh Ngạc Long bỗng phát cuồng vì nuốt nhầm một mảnh đá đen quái dị."
  },
  "sq_hg_huyen_bang_coc_1": {
    "name": "Tuyết Phủ Hẻm Băng, Lang Đàn Xuống Cốc",
    "hint": "Hộ vệ Lam Gia trấn giữ cổng Huyền Băng Cốc đang tìm người xua đuổi bầy Hàn Băng Lang tấn công dược viên."
  },
  "sq_hg_huyen_bang_coc_2": {
    "name": "Băng Tinh Bít Mỏ, Hàn Mạch Đổi Dòng",
    "hint": "Gia chủ Lam Trạch Uyên tìm người khéo tay dọn sạch lớp băng tinh biến dị chặn cửa mỏ Vạn Niên Hàn Ngọc."
  },
  "sq_hg_thanh_moc_coc_2": {
    "name": "Rễ Già Trận Thụ, Linh Xà Làm Ổ",
    "hint": "Mạc Trường Canh phát giác một đàn Mộc Linh Xà đang gặm nhấm bộ rễ của cây cổ thụ giữ trận pháp ngoài cốc."
  },
  "sq_hg_thanh_moc_coc_3": {
    "name": "Ngoài Sương Máu Loang, Phù Đen Cổ Tay",
    "hint": "Một tán tu bị thương nặng ngất lịm trước cửa sương xanh Thanh Mộc Cốc, bên hông mang theo lệnh bài Đan Các."
  },
  "sq_hg_van_bao_thanh_2": {
    "name": "Đoàn Xe Bặt Tin, Khe Cạn Đường Tây",
    "hint": "Bảng ủy thác tại Vạn Bảo Thành treo thưởng lớn tìm kiếm tung tích đoàn xe chở khoáng thạch bị đứt tin tức."
  },
  "sq_hg_van_bao_thanh_3": {
    "name": "Chợ Đêm Lầu Minh, Đổi Túi Giữa Phố",
    "hint": "Tuần vệ Vạn Bảo Thành đang ráo riết truy đuổi một tên trộm thân pháp quỷ quyệt giữa khu chợ đêm."
  }
};

const locations = {
  "loc_bach_thao_linh": {
    "desc": "Dãy núi cổ thụ rậm rạp nơi đám tán tu và đệ tử ngoại môn thường xuyên kéo vào hái thuốc, cảnh cướp bóc tranh đoạt linh tài diễn ra như cơm bữa.",
    "rumors": [
      "Đám hái thuốc kháo nhau rằng lò đan số ba ở Đan Đỉnh Thành vừa nổ tung. Nghe đâu lô Huyết Ngọc Sâm đưa vào có gì đó rất lạ.",
      "Có người quả quyết đã thấy một thiếu niên ma tộc bị truy đuổi ở rìa Lạc Nhật Hoang Nguyên. Chuyện thật hay giả, đến giờ vẫn chưa ai xác minh."
    ]
  },
  "loc_dan_dinh_thanh": {
    "desc": "Tòa thành thị phồn hoa dựng quanh mạch địa hỏa khổng lồ, khói hương lò đan quanh năm nghi ngút không dứt, quy tụ vô số đan sư và thương nhân khắp chốn Hạ Giới.",
    "rumors": [
      "Khách buôn từ Vạn Bảo Thành rỉ tai nhau: Lầu Thiên Cơ sắp đem ra đấu giá một tấm địa đồ cổ dẫn tới Thanh Mộc Cốc. Giá khởi điểm nghe nói thấp đến khó tin.",
      "Nghe nói tiểu thư Lam gia ở Huyền Băng Cốc đang âm thầm tìm người đáng tin cậy xuống đáy Hàn Tuyền. Hình như người nhà nàng đã mất tích ở đó."
    ]
  },
  "loc_van_bao_thanh": {
    "desc": "Trung tâm buôn bán sầm uất bậc nhất Hạ Giới, nơi mọi thế lực từ chính đạo, ma tộc cho tới tán tu một khi đặt chân vào đều buộc phải cúi đầu tuân thủ quy ước thương hội.",
    "rumors": [
      "Đám tán tu rỉ tai nhau vị cư sĩ ẩn cư tại Thanh Mộc Cốc đang nắm giữ một kiện gia bảo thượng cổ.",
      "Ở bìa Hắc Thủy Đầm có đệ tử ma đạo đang tìm đường trốn khỏi Huyết Đàn."
    ]
  },
  "loc_thanh_moc_coc": {
    "desc": "Thung lũng cổ thụ quanh năm sương xanh, linh khí hệ Mộc ôn hòa, có ẩn trận cũ che giấu động phủ của Mạc Trường Canh.",
    "rumors": [
      "Có kẻ nghe Mạc Trường Canh nhắc tới tàn tích đại chiến cổ ở Lạc Nhật Hoang Nguyên. Chẳng biết trong đống phế tích ấy còn cất giấu bí mật gì.",
      "Đệ tử ngoại môn rỉ tai nhau rằng Thanh Vân Sơn Môn gần đây tăng cường canh phòng Chấp Pháp Đường, nhất là vào những đêm trăng tròn."
    ]
  },
  "loc_huyet_cot_bao_gioi": {
    "desc": "Tiểu không gian khép kín do ma tộc Hạ Giới dựng từ xương cổ thú, bầu trời đỏ sẫm nhưng trật tự tộc quy nghiêm ngặt.",
    "rumors": [
      "Chiến vệ ma tộc kể rằng U Minh Huyết Tông ở Hắc Thủy Đầm đang thu mua thảo dược nhiễm độc từ Đan Đỉnh Thành.",
      "Tán tu Thể tu thường tụ tập rèn thân tại Lạc Nhật Hoang Nguyên để tìm cơ duyên khai khiếu."
    ]
  },
  "loc_thanh_van_son_mon": {
    "desc": "Chín ngọn kiếm phong sừng sững chọc thẳng giữa biển mây cuồn cuộn, đại điện trang nghiêm treo kín Hồn Đăng bản mệnh của toàn bộ đệ tử nội môn cùng chư vị trưởng lão.",
    "rumors": [
      "Đệ tử ngoại môn kháo nhau đỉnh Vong Hư Nhai là nơi hiếm hoi ở Hạ Giới còn đủ linh khí để đón Hóa Thần Kiếp. Có người nói đó là lời đồn, cũng có kẻ quả quyết chính mắt từng thấy kiếp vân tụ hội.",
      "Đan Các Liên Minh tại Đan Đỉnh Thành đang treo thưởng lớn tìm nguồn dược liệu sạch."
    ]
  },
  "loc_vong_hu_nhai": {
    "desc": "Vách đá cheo leo lộng gió nằm ngoài ranh giới Thanh Vân Tông, linh khí thiên địa thưa thớt, sương lạnh buốt giá bám đầy vạt áo, thường là chốn hẹn gặp ngầm của những kẻ giấu mặt.",
    "rumors": [
      "Các tiền bối Hóa Thần truyền rằng bước qua sáu tầng thiên lôi tại đây sẽ tới thẳng Thái Hư Thánh Địa của Linh Giới.",
      "Trước ngày độ kiếp, không ít tu sĩ đổ tới Thanh Mộc Cốc và Đan Đỉnh Thành tìm mua đan hộ kiếp. Có tiền chưa chắc mua được, nhưng thiếu đan thì chẳng ai dám đánh cược tính mạng."
    ]
  },
  "loc_huyen_bang_coc": {
    "desc": "Hẻm núi băng giá vĩnh cửu, mạch hàn tuyền chảy ngầm nuôi dưỡng gia tộc Lam gia chuyên tu Băng linh căn.",
    "rumors": [
      "Thợ săn Băng Lang nói Vạn Bảo Thành đang rao mua tin tức về các bảo giới cổ.",
      "Tô Vân Hân tại Thanh Vân Sơn Môn đang lần theo dấu vết bùn đen từ Bách Thảo Lĩnh."
    ]
  },
  "loc_hac_thuy_dam": {
    "desc": "Đầm lầy nước đen đặc, hơi độc bốc lên thành màn sương xám, nơi các tu sĩ Ma đạo lẩn trốn và luyện hồn.",
    "rumors": [
      "Kẻ trốn chạy khỏi đầm lầy nói ở Thanh Mộc Cốc có vị tiền bối nhân từ thu nhận người hoàn lương.",
      "Ở Thanh Vân Sơn Môn vừa tắt thêm một ngọn Hồn Đăng nội môn."
    ]
  },
  "loc_lac_nhat_hoang_nguyen": {
    "desc": "Vùng hoang mạc khô cằn còn in hằn tàn tích đại chiến thượng cổ, linh mạch đứt gãy ngổn ngang từng đoạn, cực kỳ thích hợp cho các Thể tu tìm tới rèn giũa nhục thân giữa bão cát đỏ.",
    "rumors": [
      "Thương đội từ Vạn Bảo Thành mang về tin tức phiên đấu giá kỳ trân dị bảo sắp sửa khai mạc.",
      "Khách bộ hành kháo nhau trên đỉnh Vong Hư Nhai sắp có kiếp vân tụ hội."
    ]
  }
};

module.exports = { summaries, stages, questMeta, locations };
