/* Bốn ô pháp bảo của từng NPC. Mỗi món có chủ, ảnh tham chiếu và lai lịch riêng.
   Đây là vật dụng của nhân vật; danh mục mua bán/hành trang người chơi vẫn do catalog quản lý. */
const SLOTS = Object.freeze([
  { id: 'weapon', label: 'Vũ khí' }, { id: 'armor', label: 'Hộ thân' },
  { id: 'jewel', label: 'Trang sức' }, { id: 'treasure', label: 'Pháp khí' }
]);
const STYLES = {
  sword: { label: 'Kiếm tu', weights: { HP: .8, ATK: 1.3, DEF: .8, SPD: 1.2 }, two: { ATK: .06 }, four: { ATK: .04, SPD: .06 } },
  scout: { label: 'Sơn hành', weights: { HP: 1, ATK: .85, DEF: .85, SPD: 1.5 }, two: { SPD: .06 }, four: { HP: .08, SPD: .04 } },
  blood: { label: 'Huyết đạo', weights: { HP: 1.1, ATK: 1.35, DEF: .75, SPD: 1 }, two: { ATK: .06 }, four: { HP: .08, ATK: .04 } },
  alchemist: { label: 'Đan sư', weights: { HP: 1.2, ATK: .65, DEF: 1.3, SPD: .9 }, two: { DEF: .06 }, four: { HP: .1, DEF: .04 } },
  scholar: { label: 'Trận pháp', weights: { HP: .9, ATK: 1, DEF: 1.2, SPD: 1 }, two: { DEF: .06 }, four: { ATK: .06, DEF: .06 } },
  merchant: { label: 'Phòng thân', weights: { HP: 1.15, ATK: .75, DEF: 1.2, SPD: 1.1 }, two: { HP: .06 }, four: { DEF: .08, SPD: .04 } },
  guard: { label: 'Hộ vệ', weights: { HP: 1.35, ATK: .9, DEF: 1.35, SPD: .7 }, two: { DEF: .06 }, four: { HP: .1, DEF: .04 } },
  fist: { label: 'Quyền tu', weights: { HP: 1.25, ATK: 1.25, DEF: 1.05, SPD: .8 }, two: { ATK: .06 }, four: { HP: .08, ATK: .04 } },
  frost: { label: 'Băng pháp', weights: { HP: .9, ATK: 1.15, DEF: 1.15, SPD: 1 }, two: { ATK: .06 }, four: { DEF: .08, SPD: .04 } },
  wood: { label: 'Mộc pháp', weights: { HP: 1.35, ATK: .8, DEF: 1.15, SPD: .9 }, two: { HP: .06 }, four: { HP: .06, DEF: .06 } },
  shadow: { label: 'Ẩn tức', weights: { HP: .8, ATK: 1.15, DEF: .8, SPD: 1.6 }, two: { SPD: .06 }, four: { ATK: .08, SPD: .04 } }
};
const SETS = {};
const gear = (slot, name, icon, lore, quality = 3) => ({ slot, name, icon, lore, quality });
function define(id, name, realm, stage, style, summary, pieces, hiddenRealm = false) {
  SETS[id] = { id, name, realm, stage, style, summary, pieces, hiddenRealm };
}

define('NPC001', 'Hành Trang Lạc Phong', 0, 6, 'scout',
  'Đồ dùng đã theo Trần Minh qua những lối tắt quanh trấn. Nhẹ, bền, đủ để đưa người trở về trước khi trời tối.', [
    gear('weapon', 'Lạc Phong Đoản Cung', 'EQ-005', 'Dây cung được bọc vải ở chỗ tì tay, dùng xua thú khỏi đường làng.', 2),
    gear('armor', 'Áo Vải Hộ Sơn', 'EQ-BODY-001', 'Lớp lót khâu thêm da thú ở vai, còn nguyên vết vá của người trong trấn.', 1),
    gear('jewel', 'Mộc Bài Dẫn Lộ', 'EQ-001', 'Khắc tên các ngả rẽ quanh miếu; mặt sau ghi những nhà còn đèn để xin trú mưa.', 2),
    gear('treasure', 'Hồ Lô Nước Núi', 'EQ-007', 'Trần Minh luôn chừa nửa bình cho người lỡ đường.', 2)
  ]);
define('NPC002', 'Thanh Vân Kiếm Ý', 1, 3, 'sword',
  'Tô Nhược Vân giữ kiếm và pháp y theo quy củ Thanh Vân; ngọc bội hộ mạch giúp nàng đứng vững trong những phiên trực trận.', [
    gear('weapon', 'Thanh Vân Thu Thủy Kiếm', 'EQ-022', 'Lưỡi kiếm mỏng, chuôi được thay dây mới sau mỗi mùa mưa.', 4),
    gear('armor', 'Thanh Vân Đệ Tử Pháp Y', 'EQ-023', 'Gấu áo có trận văn tránh bụi, vai trái thêu dấu nội môn.', 3),
    gear('jewel', 'Ngọc Bội Định Tâm', 'EQ-013', 'Một miếng ngọc nhỏ nàng thường nắm trong tay trước khi vận kiếm.', 3),
    gear('treasure', 'Kiếm Phù Hộ Trận', 'EQ-089', 'Phù dẫn kiếm khí về trận nhãn, mép giấy đã sờn vì nhiều lần thay phiên gác.', 3)
  ]);
define('NPC003', 'Hồng Y Huyết Ảnh', 2, 4, 'blood',
  'Diệp Hồng Y chuộng thế đánh áp sát. Hộ uyển và đai lưng giữ khí huyết ổn định khi nàng đổi chiêu liên tiếp.', [
    gear('weapon', 'Huyết Ảnh Loan Đao', 'EQ-072', 'Sống đao dày, lưỡi cong vừa đủ để kéo lệch binh khí đối thủ.', 4),
    gear('armor', 'Hồng Y Hộ Mạch Bào', 'EQ-023', 'Mặt trong áo là những đường chỉ đen khóa huyết khí, không phải vết máu.', 3),
    gear('jewel', 'Xích Ngọc Huyết Hoàn', 'EQ-020', 'Chiếc hoàn giúp nàng thu khí về đan điền sau mỗi trận tỉ thí.', 3),
    gear('treasure', 'Huyết Sát Lệnh Phù', 'EQ-089', 'Lệnh phù mang dấu Huyết Sát Môn, chỉ đáp lại linh lực của chủ nhân.', 4)
  ]);
define('NPC004', 'Bạch Y Ôn Hỏa', 2, 2, 'alchemist',
  'Bạch Tử Yên mang đủ đồ điều hỏa, lọc dược và hộ thân. Chiếc lò nhỏ vẫn được nàng giữ lại dù đã có lò lớn trong Đan Các.', [
    gear('weapon', 'Ngân Châm Phân Dược', 'EQ-019', 'Bộ châm thử độc và dẫn dược, chiếc dài nhất có thể dùng để tự vệ.', 3),
    gear('armor', 'Bạch Y Cách Hỏa', 'EQ-023', 'Tay áo được dệt thêm tơ chịu nhiệt để không vướng khi mở nắp lò.', 3),
    gear('jewel', 'Ôn Ngọc Hộ Tâm Bội', 'EQ-025', 'Giữ hơi ấm đều quanh tâm mạch trong những đêm trông lò.', 4),
    gear('treasure', 'Tử Yên Tiểu Đan Lô', 'EQ-090', 'Nàng dùng chiếc lò này để thử từng vị thuốc trước khi nấu cả mẻ.', 4)
  ]);
define('NPC005', 'Thiên Cơ Vấn Lộ', 3, 3, 'scholar',
  'Tạ Thiên Cơ đem theo những thứ giúp dò đường và đọc trận. Đồ phòng thân của ông cũng được giấu giữa dụng cụ khảo sát.', [
    gear('weapon', 'Thiên Cơ Điểm Tinh Bút', 'EQ-019', 'Ngòi bút pha linh sa, vừa chép trận văn vừa có thể điểm phá phù ấn.', 4),
    gear('armor', 'Huyền Văn Tàng Trận Y', 'EQ-023', 'Các lớp trận văn chỉ hiện lên khi bị linh lực chạm tới.', 3),
    gear('jewel', 'Huyền Quy Trấn Thức Bội', 'EQ-013', 'Mặt ngọc chạm mai quy, dùng giữ thần thức khi dò di tích.', 4),
    gear('treasure', 'Thiên Cơ Định Hướng Bàn', 'EQ-021', 'Kim bàn thường dừng ở một hướng rất lâu; ông luôn chép lại trước khi đi tiếp.', 4)
  ]);
define('NPC010', 'Thanh Diệp Sơn Hành', 0, 9, 'scout',
  'Vũ Tiểu Thanh chọn đồ gọn để luồn qua Hắc Lâm. Cành lá mắc vào áo thường được nàng giữ lại làm dấu đường.', [
    gear('weapon', 'Thanh Diệp Đoản Nhận', 'EQ-022', 'Lưỡi ngắn dùng cắt dây leo, chuôi có vòng buộc để không đánh rơi.', 2),
    gear('armor', 'Hắc Lâm Khinh Y', 'EQ-023', 'Áo nhuộm từ vỏ cây, ít bắt sáng khi đi dưới tán rừng.', 2),
    gear('jewel', 'Dây Ngọc Tránh Chướng', 'EQ-010', 'Hạt ngọc đổi màu khi hơi độc quanh đường mòn trở nên quá dày.', 3),
    gear('treasure', 'Thanh Diệp Dẫn Lộ Bàn', 'EQ-009', 'Vành bàn có những nét khắc nhỏ chỉ mình nàng hiểu hết.', 2)
  ]);
define('NPC011', 'Thiết Hỏa Luyện Khí', 1, 2, 'guard',
  'Lâm Thiết Sinh dùng đồ tự rèn. Búa và hộ uyển cùng chịu một mẻ tôi, vết xước nào ông cũng biết từ đâu mà có.', [
    gear('weapon', 'Linh Thiết Đoán Chùy', 'EQ-004', 'Búa rèn nặng tay, cán gỗ đã bóng vì mồ hôi.', 4),
    gear('armor', 'Thiết Lân Hộ Tạp', 'EQ-BODY-004', 'Tấm hộ thân phủ vảy sắt, che ngực và vai khi đứng trước lò.', 3),
    gear('jewel', 'Hắc Thiết Giữ Mạch Giới', 'EQ-BODY-002', 'Ông đeo chiếc nhẫn này để bớt tê tay sau những buổi quai búa dài.', 3),
    gear('treasure', 'Trấn Lô Đồng Linh', 'EQ-BODY-010', 'Chuông nhỏ treo cạnh lò, tiếng ngân thay đổi khi linh thiết đủ lửa.', 3)
  ]);
define('NPC012', 'Phường Thị Tụ Tài', 1, 3, 'merchant',
  'Tống Hữu Tài trả giá rất kỹ khi mua đồ hộ thân. Ông thường nói: hàng có thể mất, người phải về được tới nhà.', [
    gear('weapon', 'Hộ Thương Thiết Xích', 'EQ-019', 'Cây đo hàng bằng thiết tinh, một cạnh được mài để phòng thân.', 2),
    gear('armor', 'Tụ Tài Hộ Thân Y', 'EQ-023', 'Lớp áo ngoài giản dị che một tấm giáp mỏng bên trong.', 3),
    gear('jewel', 'Tống Gia Bình An Hoàn', 'EQ-084', 'Chiếc hoàn gia truyền đã được thay lõi ngọc vài lần, ông vẫn giữ vỏ cũ.', 3),
    gear('treasure', 'Tụ Bảo Tiểu Hồ Lô', 'EQ-085', 'Đựng linh sa khóa trận; ông đặt nó dưới quầy thay vì bày bán.', 3)
  ]);
define('NPC013', 'Địa Mạch Tầm Tung', 2, 3, 'scholar',
  'Hứa Mặc khảo sát địa mạch bằng bút, ngọc và một chiếc la bàn đã mòn mép. Pháp y giữ thân khi phải xuống những khe suối sâu.', [
    gear('weapon', 'Địa Mạch Linh Bút', 'EQ-019', 'Mực chảy trong thân bút khi đầu ngòi chạm đúng mạch linh khí.', 3),
    gear('armor', 'Thủy Văn Hộ Thân Y', 'EQ-023', 'Gấu áo có phù văn ngăn nước lạnh ngấm vào kinh mạch.', 3),
    gear('jewel', 'Linh Tuyền Thủy Châu', 'EQ-010', 'Viên châu lấy từ đầu nguồn, phản ứng rất nhẹ với các nhánh suối ngầm.', 4),
    gear('treasure', 'Tầm Mạch La Bàn', 'EQ-009', 'Mặt bàn được vẽ thêm từng đoạn địa mạch ông đã tự mình đi qua.', 4)
  ]);
define('NPC014', 'Tàng Phong Quy Kiếm', 4, 3, 'sword',
  'Lão nhân không bày pháp bảo ra ngoài. Chuôi kiếm cũ được quấn vải, chiếc áo xám chẳng khác áo của người quét sân.', [
    gear('weapon', 'Tàng Phong Cổ Kiếm', 'EQ-022', 'Vỏ kiếm đã sậm màu. Lão nhân vẫn tự lau từng đoạn, chưa từng để người khác rút hộ.', 5),
    gear('armor', 'Kiếm Cốt Vô Trần Y', 'EQ-023', 'Một chiếc áo xám mềm, những đường chỉ hộ thân chìm hẳn trong lớp vải.', 4),
    gear('jewel', 'Cựu Ngọc Kiếm Tâm Bội', 'EQ-013', 'Ngọc đã mẻ một góc, được buộc lại bằng sợi dây mới.', 4),
    gear('treasure', 'Phong Kiếm Đồng Hạp', 'EQ-088', 'Hộp đựng những mảnh kiếm gãy, lão không cho đệ tử đem bỏ.', 5)
  ], true);

define('to_van_han', 'Vân Hân Thủ Ước', 1, 4, 'sword',
  'Tô Vân Hân giữ kiếm nhẹ để kịp ứng cứu. Chiếc đèn nhỏ bên thắt lưng giúp nàng nhận ra linh lực đồng môn giữa sương núi.', [
    gear('weapon', 'Vân Hân Thanh Phong Kiếm', 'EQ-022', 'Kiếm khí thu hẹp vào mũi, thuận để chém dây trói mà không làm bị thương người phía sau.', 4),
    gear('armor', 'Thanh Vân Hộ Kiếm Y', 'EQ-023', 'Mép tay áo có vết cháy cũ từ một lần che cho đồng môn.', 3),
    gear('jewel', 'Ngọc Bội Đồng Môn', 'EQ-013', 'Nàng giữ nó sát người từ sau buổi nhận kiếm ở sơn môn.', 3),
    gear('treasure', 'Thanh Vân Dẫn Hồn Đăng', 'EQ-012', 'Ánh đèn không mạnh, chỉ đủ soi những dấu linh lực còn sót bên đường.', 3)
  ]);
define('tran_mac_tieu', 'Dược Lộ Phong Trần', 0, 7, 'scout',
  'Trần Mặc Tiêu đem theo đồ vừa đủ cho một chuyến hái thuốc. Món nào cũng có thể sửa, riêng ngọc bội hắn chưa từng đem cầm.', [
    gear('weapon', 'Đoản Kiếm Hái Dược', 'EQ-022', 'Mũi kiếm hơi tù vì nhiều lần cạy đá lấy rễ thuốc.', 2),
    gear('armor', 'Phong Trần Hộ Thân Áo', 'EQ-023', 'Chiếc áo có hai lớp vá ở lưng, vừa che gió vừa đỡ cành gai.', 1),
    gear('jewel', 'Cựu Ngọc Bình An Bội', 'EQ-013', 'Mặt ngọc nhẵn, dây đeo được giấu dưới cổ áo.', 2),
    gear('treasure', 'Hồ Lô Giữ Dược Khí', 'EQ-007', 'Miệng bình còn thơm mùi lá non, dùng giữ linh khí cho phần dược liệu quý.', 2)
  ]);
define('hoang_phong_tu', 'Chấp Pháp Trấn Tà', 3, 3, 'guard',
  'Bộ pháp bảo theo Hoàng Phong Tử trong những phiên chấp pháp. Lệnh ấn và pháp y giữ trận, ngọc bội bảo vệ thần thức.', [
    gear('weapon', 'Chấp Pháp Trấn Tà Kiếm', 'EQ-022', 'Kiếm nặng, sống khắc các lời răn khi nhập Chấp Pháp Đường.', 4),
    gear('armor', 'Chấp Pháp Huyền Văn Bào', 'EQ-023', 'Pháp y có nhiều lớp phù hộ thể, ưu tiên giữ người cầm trận khỏi ngã.', 4),
    gear('jewel', 'Định Thức Thanh Ngọc Bội', 'EQ-025', 'Ngọc bội hộ thần đã theo trưởng lão nhiều năm.', 3),
    gear('treasure', 'Thanh Vân Chấp Pháp Ấn', 'EQ-027', 'Ấn lệnh chỉ mở được trận khóa khi nhận đúng khí tức của trưởng lão.', 4)
  ]);
define('luc_duoc_tran', 'Đan Hỏa Tĩnh Tâm', 3, 4, 'alchemist',
  'Lục Dược Trần đặt việc giữ lửa và bảo toàn thần thức lên trước. Lò, châm và hộ tâm bội được điều chỉnh cho những mẻ đan dài.', [
    gear('weapon', 'Dược Trần Thử Độc Châm', 'EQ-019', 'Mỗi chiếc châm có một rãnh lấy dược chất, được rửa riêng sau mỗi lần dùng.', 4),
    gear('armor', 'Địa Hỏa Cách Nhiệt Bào', 'EQ-023', 'Lớp trong ngăn hỏa khí ở lò số ba xâm nhập kinh mạch.', 4),
    gear('jewel', 'Thanh Tâm Hộ Thần Bội', 'EQ-025', 'Bội ngọc giúp ông giữ hơi thở đều khi thần thức phải trông nhiều cửa lửa.', 4),
    gear('treasure', 'Dược Trần Phân Hỏa Lô', 'EQ-090', 'Lò nhỏ dùng thử lại dược tính trước khi chốt một đan phương.', 5)
  ]);
define('bach_vo_thuong', 'Dược Khố Thủ Tín', 1, 3, 'merchant',
  'Bạch Vô Thường mang đồ giữ kho nhiều hơn đồ đánh nhau. Chiếc kính soi dược là thứ hắn lau kỹ nhất mỗi ngày.', [
    gear('weapon', 'Thủ Khố Đoản Côn', 'EQ-004', 'Côn ngắn treo sau cửa, hắn đã thay dây cầm cho chắc tay.', 2),
    gear('armor', 'Dược Khố Tránh Chướng Y', 'EQ-023', 'Áo ngăn bụi dược và hơi ẩm trong những gian kho lâu ngày chưa mở.', 2),
    gear('jewel', 'Bình An Khố Bài', 'EQ-001', 'Thẻ đồng ghi số cửa kho, mặt sau là phù hộ thân giản dị.', 2),
    gear('treasure', 'Phân Dược Minh Quang Kính', 'EQ-006', 'Kính soi được lớp sáp bọc ngoài dược liệu mà không làm hỏng mẫu.', 3)
  ]);
define('ta_phu_sinh', 'Vạn Bảo Tàng Phong', 3, 2, 'merchant',
  'Tạ Phù Sinh chọn đồ kín đáo nhưng tốt. Pháp khí của hội chủ có dấu Vạn Bảo ở mặt trong, không phô giá ra ngoài.', [
    gear('weapon', 'Phù Sinh Tàng Nhận Phiến', 'EQ-016', 'Nan quạt có lõi kim tinh, khép lại vẫn dùng được để đỡ một nhát kiếm.', 4),
    gear('armor', 'Vạn Bảo Hộ Thương Bào', 'EQ-023', 'Áo lót một lớp tơ hộ thân mỏng, không cản trở khi nâng chén hay lật sổ.', 4),
    gear('jewel', 'Hội Chủ Tàng Chân Giới', 'EQ-020', 'Mặt nhẫn không đính đá lớn; trận văn được khắc ở phía chạm vào tay.', 4),
    gear('treasure', 'Vạn Bảo Niêm Khố Ấn', 'EQ-087', 'Pháp ấn khóa cửa kho và giữ linh lực của chủ nhân trên niêm phong.', 5)
  ]);
define('mac_truong_canh', 'Thanh Mộc Trường Xuân', 4, 2, 'wood',
  'Mạc Trường Canh dùng linh mộc nuôi pháp bảo qua nhiều năm. Chúng giữ mạch cốc và che chở người ở lại, không chuộng sát phạt.', [
    gear('weapon', 'Trường Xuân Mộc Trượng', 'EQ-017', 'Cây trượng còn nhú chồi nhỏ ở đốt gỗ gần tay cầm.', 4),
    gear('armor', 'Thanh Mộc Dưỡng Sinh Y', 'EQ-023', 'Áo thấm mùi cỏ cây, linh văn liền với rễ trận thụ trong cốc.', 4),
    gear('jewel', 'Mộc Tâm Trường Sinh Bội', 'EQ-013', 'Miếng linh mộc được mài như ngọc, ấm hơn lòng bàn tay một chút.', 5),
    gear('treasure', 'Thanh Mộc Hộ Cốc Bàn', 'EQ-021', 'Ông thường đặt chén trà bên cạnh, tiện xem mạch trận khi tiếp khách.', 5)
  ]);
define('hach_lien_nhu', 'Huyết Cốt Thủ Trại', 2, 3, 'guard',
  'Hách Liên Như mang đồ đủ bền để chắn đường truy kích. Cốt phù của nàng ghi lối về trại, không phải vật đem đổi lấy chiến công.', [
    gear('weapon', 'Huyết Cốt Hộ Trại Thương', 'EQ-022', 'Thân thương quấn da ở những chỗ dễ trượt tay khi ôm người bị thương.', 4),
    gear('armor', 'Huyết Cốt Liên Hoàn Giáp', 'EQ-BODY-004', 'Các phiến giáp chồng lệch để nàng vẫn cúi xuống bế trẻ nhỏ được.', 4),
    gear('jewel', 'Cốt Ngọc Bình An Phù', 'EQ-083', 'Mảnh cốt ngọc được mài nhẵn mép, đeo sát cổ để khỏi vướng lúc giao chiến.', 3),
    gear('treasure', 'Thủ Trại Báo Tín Linh', 'EQ-BODY-010', 'Chuông báo gọi người trong trại, tiếng ngân thấp vẫn nghe rõ giữa gió cát.', 3)
  ]);
define('hach_lien_cot', 'Cổ Cốt Trấn Biên', 4, 4, 'fist',
  'Hách Liên Cốt ít cần binh khí. Hộ quyền và chiến giáp giữ lực phản chấn, để mỗi quyền đều có thể dừng đúng lúc.', [
    gear('weapon', 'Cổ Cốt Hộ Quyền', 'EQ-BODY-004', 'Lớp cốt giáp ôm lấy bàn tay, còn giữ những vết lõm của trận chiến cũ.', 5),
    gear('armor', 'Trấn Biên Cổ Giáp', 'EQ-BODY-022', 'Giáp cũ được người trong trại thay dây buộc, lão tổ chưa chịu đổi sang bộ mới.', 5),
    gear('jewel', 'Tổ Cốt Hộ Mạch Hoàn', 'EQ-020', 'Chiếc hoàn dẫn lực phản chấn khỏi kinh mạch khi ông thu quyền.', 4),
    gear('treasure', 'Tế Đàn Trấn Cốt Ấn', 'EQ-087', 'Pháp ấn giữ huyết khí quanh tế đàn, được trao lại cho người coi đàn lúc ông đi vắng.', 5)
  ]);
define('tham_thanh_xuyen', 'Thanh Vân Chưởng Ấn', 4, 4, 'sword',
  'Đồ của Thẩm Thanh Xuyên gắn với hộ sơn trận. Tông chủ giữ kiếm bên mình, còn lệnh ấn chỉ rời tay khi có người thay phiên coi điện.', [
    gear('weapon', 'Thanh Xuyên Trấn Sơn Kiếm', 'EQ-022', 'Trận văn trên kiếm khớp với những đường linh khí dưới sơn môn.', 5),
    gear('armor', 'Thanh Vân Chưởng Môn Bào', 'EQ-023', 'Pháp y giữ thần thức khỏi bị tạp niệm làm nhiễu khi điều khiển hộ sơn trận.', 4),
    gear('jewel', 'Chưởng Môn Định Tâm Bội', 'EQ-025', 'Miếng ngọc tông truyền, ông đeo ở phía trong áo.', 4),
    gear('treasure', 'Thanh Vân Hộ Sơn Ấn', 'EQ-027', 'Lệnh ấn mang khí tức của các đời giữ núi, không dùng để xử việc tư.', 5)
  ]);
define('lam_nguyet_nhi', 'Băng Tuyền Ánh Nguyệt', 2, 3, 'frost',
  'Lam Nguyệt Nhi dùng pháp bảo giữ hàn khí đều trong kinh mạch. Trang sức của Lam gia được nàng mang theo mỗi lần xuống Hàn Tuyền.', [
    gear('weapon', 'Nguyệt Nhi Băng Phách Kiếm', 'EQ-022', 'Lưỡi kiếm sáng nhạt, có thể cắt lớp băng mỏng mà không đánh động mặt hồ.', 4),
    gear('armor', 'Băng Tuyền Nguyệt Bạch Y', 'EQ-023', 'Áo dệt tơ ngâm nước tuyền, giữ thân nhiệt ổn định dưới đáy hồ.', 3),
    gear('jewel', 'Lam Gia Hộ Mạch Bội', 'EQ-013', 'Ngọc bội mang dấu gia tộc, nàng luôn kiểm lại dây buộc trước khi xuống nước.', 3),
    gear('treasure', 'Băng Tuyền Dẫn Linh Châu', 'EQ-010', 'Linh châu soi những mạch nước lạnh giữa các tầng đá.', 4)
  ]);
define('lam_trach_uyen', 'Lam Gia Trấn Tộc', 3, 3, 'frost',
  'Lam Trạch Uyên giữ những món pháp bảo liên hệ với trận bảo hộ Lam gia. Đồ gia chủ truyền lại được sửa trước khi làm mới.', [
    gear('weapon', 'Trạch Uyên Hàn Quang Kiếm', 'EQ-022', 'Sống kiếm có những vạch nhỏ ghi các lần đổi người giữ trận.', 4),
    gear('armor', 'Lam Gia Trấn Tộc Pháp Y', 'EQ-023', 'Pháp y nhận linh lực từ trận gia môn khi cần giữ cửa cốc.', 4),
    gear('jewel', 'Gia Chủ Băng Tâm Hoàn', 'EQ-020', 'Chiếc hoàn chỉ truyền sau khi người kế nhiệm đã biết vận trận độc lập.', 5),
    gear('treasure', 'Huyền Băng Hộ Tộc Bàn', 'EQ-021', 'Bàn trận đặt vừa trong tay áo, mặt bàn có dấu những nhánh Hàn Tuyền.', 4)
  ]);
define('trieu_thiet_son', 'Biên Thành Bất Thoái', 1, 4, 'guard',
  'Triệu Thiết Sơn giữ thương và khiên ở phía gần cửa. Bộ đồ được chọn để chịu đòn thay người phía sau, đủ nhẹ cho những chuyến qua bến.', [
    gear('weapon', 'Thiết Sơn Trấn Biên Thương', 'EQ-022', 'Mũi thương được thay sau một phiên gác dài, thân cũ vẫn còn dùng tốt.', 3),
    gear('armor', 'Biên Thành Huyền Thiết Giáp', 'EQ-BODY-015', 'Mặt giáp còn dấu tên cũ, lớp lót được vá cẩn thận để khỏi cọ vai.', 4),
    gear('jewel', 'Hộ Vệ Bình An Bài', 'EQ-001', 'Tấm bài ghi tên người cùng phiên trực, nét cuối cùng còn mới.', 3),
    gear('treasure', 'Lạc Nhật Hộ Dân Thuẫn', 'EQ-008', 'Khiên đủ rộng để che một đứa trẻ, quai da có thể buộc lên cánh tay đang bị thương.', 4)
  ]);
define('diep_thanh_linh', 'Thanh Linh Phá Nhạc', 3, 1, 'fist',
  'Diệp Thanh Linh giữ bộ đồ gọn để luyện quyền. Các món hộ thân đỡ lực dội vào vai và giữ khí huyết liền mạch khi đổi thế.', [
    gear('weapon', 'Thanh Linh Phá Nhạc Quyền Sáo', 'EQ-BODY-004', 'Hộ quyền có các khớp mềm, không ép ngón tay khi nàng thu thế.', 4),
    gear('armor', 'Thanh Linh Hộ Cốt Giáp', 'EQ-BODY-012', 'Giáp mềm mở rộng theo hơi thở, giữ những huyệt quanh vai khỏi chấn động.', 3),
    gear('jewel', 'Hộ Khiếu Tử Ngọc Châu', 'EQ-BODY-014', 'Viên châu giúp nàng nhận ra nhịp huyết khí đang lệch khi luyện quá sức.', 4),
    gear('treasure', 'Trấn Mạch Cổ Đỉnh', 'EQ-BODY-016', 'Đỉnh nhỏ đặt cạnh chỗ luyện quyền, dùng lắng khí sau mỗi lượt vận công.', 3)
  ]);
define('tan_phong', 'Tàn Huyết Quy Lộ', 0, 8, 'blood',
  'Đồ Tần Phong mang ra khỏi Huyết Đàn đều đã cũ. Hắn giữ binh khí để thoát thân, chưa dám dùng lại lệnh phù của phân đàn.', [
    gear('weapon', 'Huyết Đàn Đoản Đao', 'EQ-033', 'Cán đao quấn vải đen đã rách, lưỡi có một chỗ mẻ gần chuôi.', 2),
    gear('armor', 'Hắc Y Tàn Văn Bào', 'EQ-023', 'Một đường huyết văn đã bị cắt khỏi vai áo.', 1),
    gear('jewel', 'Tàn Ngọc Hộ Mạch Bội', 'EQ-013', 'Miếng ngọc rạn nhưng vẫn giữ được chút linh khí hộ thân.', 2),
    gear('treasure', 'Huyết Đàn Cựu Phù', 'EQ-089', 'Hắn đã bẻ góc lệnh phù để cắt liên hệ với trạm gác cũ.', 1)
  ]);
define('tham_mac', 'Mặc Khách Vô Thanh', 4, 4, 'shadow',
  'Thẩm Mặc giấu phần lớn pháp khí dưới tay áo. Những gì đã nhìn thấy đều không có dấu hiệu tông môn rõ ràng.', [
    gear('weapon', 'Mặc Khách Tàng Phong Nhận', 'EQ-022', 'Lưỡi hẹp giấu trong tay áo; hắn chưa từng để người khác xem chuôi.', 5),
    gear('armor', 'Huyền Mặc Liễm Tức Y', 'EQ-023', 'Linh lực chạm vào áo liền tản đi, khó nhận ra lớp pháp văn bên trong.', 4),
    gear('jewel', 'Vô Văn Hắc Ngọc Hoàn', 'EQ-020', 'Chiếc hoàn trơn, không mang dấu gia tộc hay tông môn.', 4),
    gear('treasure', 'Phong Kín Hắc Ngọc', 'EQ-091', 'Ngọc được giữ sâu trong tay áo, chỉ lộ ra trong biến cố ở Vong Hư Nhai.', 5)
  ], true);

/* Chỉ thay đồ khi lựa chọn đã được máy chủ lưu. Không viết thêm trạng thái vào save. */
const VARIANTS = {
  tan_phong: [{ when: { pick: 'hq_02_s1', option: 'A' }, name: 'Thanh Mộc Quy Lộ', style: 'wood',
    summary: 'Sau khi được cứu, Tần Phong cất lệnh phù Huyết Đàn. Đồ mới là những thứ hắn dùng học phân thuốc ở Thanh Mộc Cốc.',
    note: 'Đã đổi trang bị sau khi được cứu và nhận thư tới Thanh Mộc Cốc.', pieces: [
      gear('weapon', 'Thanh Mộc Phân Dược Đao', 'EQ-022', 'Dao nhỏ dùng tách rễ thuốc, cán gỗ được Mạc Trường Canh sửa cho vừa tay.', 2),
      gear('armor', 'Thanh Mộc Dược Đồng Y', 'EQ-023', 'Áo sạch không còn huyết văn, túi áo được khâu thêm để đựng thẻ thuốc.', 2),
      gear('jewel', 'Thanh Tâm Hộ Mạch Bội', 'EQ-013', 'Miếng ngọc mới giúp giữ khí mạch ổn định sau khi thuốc giải phát huy tác dụng.', 2),
      gear('treasure', 'Thanh Mộc Giữ Dược Hồ', 'EQ-007', 'Hồ lô đựng những phần dược liệu hắn tự tay phân xong.', 2)
    ] }],
  lam_nguyet_nhi: [{ when: { pick: 'hq_01_s2', option: 'A' },
    note: 'Hàn Tuyền Cổ Phù đã được trả về Lam gia.', pieces: [
      gear('jewel', 'Hàn Tuyền Cổ Phù', 'EQ-083', 'Cổ phù được tìm lại dưới Hàn Tuyền. Nguyệt Nhi đeo sát người, nhớ lời hẹn cho đạo hữu mượn khi cần.', 4)
    ] }],
  hoang_phong_tu: [{ when: { done: 'hq_03_thanh_tay_hoang_phong' },
    note: 'Tà ấn đã được gỡ; ngọc hộ thần được thay để trưởng lão dưỡng thức hải.', pieces: [
      gear('jewel', 'Tĩnh Thất Dưỡng Thần Bội', 'EQ-025', 'Ngọc bội mới có linh lực ôn hòa, được mang tới sau buổi thanh tẩy tà ấn.', 4)
    ] }]
};
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
}
const data = freeze({ SLOTS, STYLES, SETS, VARIANTS });
export default data;
export { data as 'module.exports' };
