/* HƯ GIỚI · Lời dẫn lịch luyện và chân dung nhân vật. */
const root = typeof window !== 'undefined' ? window : globalThis;

const DUNGEONS = {
  moc: {
    intro: 'Thanh Mộc Lâm khép tán trên đầu. Rễ cây che lối cũ; dưới một thân gãy, dấu chân mới còn đọng nước.',
    boss: 'Rễ cây siết quanh bãi trống. Cổ Mộc Yêu Vương đứng dậy, lá sắc xoay thành từng vòng quanh thân.'
  },
  thuy: {
    intro: 'Huyền Thủy Đàm không gợn sóng. Một chuỗi bọt khí đang đi ngược dòng, từ đáy sâu tới ngay dưới bờ.',
    boss: 'Mặt đầm dựng lên thành vách nước. Huyền Thủy Giao trồi khỏi đáy, lớp vảy lạnh cọ vào thềm đá.'
  },
  hoa: {
    intro: 'Trong Xích Viêm Động, nham lưu soi rõ những dấu búa trên vách. Cầu đá phía trước đã đỏ lên vì nhiệt.',
    boss: 'Xích Viêm Ma Sư bước qua dòng nham. Tro bám trên bờm bùng cháy khi nó cúi đầu gầm.'
  },
  kim: {
    intro: 'Gió Kim Phong Cốc rít qua những lưỡi kiếm gãy. Trên nền đá, từng vết chém đều hướng về cùng một chỗ.',
    boss: 'Kim Giáp Kiếm Linh đứng ở giao điểm các vết chém. Trường kiếm vừa nâng, gió trong cốc lập tức đổi hướng.'
  },
  tho: {
    intro: 'Hậu Thổ Thiên Cung nghiêng dưới tầng đất hóa đá. Bụi rơi đều từ một cột trụ dù chẳng có bước chân nào phía trước.',
    boss: 'Hậu Thổ Khôi Vương nhấc tay khỏi bệ. Các khối đá trên thân khép vào nhau, chặn kín đường qua nội điện.'
  },
  ma: {
    intro: 'Sương đen trong Cửu U Ma Uyên phủ mất mép vực. Tiếng đá rơi vọng lại từ hai hướng khác nhau.',
    boss: 'Sương cuộn khỏi một ngai đá. Cửu U Ma Chủ bước xuống, bóng của nó đi trước cả thân hình.'
  },
  loi: {
    intro: 'Lôi Đình Cổ Điện mất nửa mái. Chớp nối những nét trận văn đứt gãy; nền đá chỉ im trong khoảng ngắn giữa hai tiếng sấm.',
    boss: 'Lôi Đình Cổ Thú mở mắt dưới mái điện. Sừng nó chạm luồng chớp, thắp sáng cả dãy trụ đã cháy đen.'
  },
  tien: {
    intro: 'Thái Cổ Tiên Phủ còn nguyên các giá sách, nhưng bóng chúng trên nền lại thiếu một hàng. Cánh cửa cuối hành lang vẫn đóng.',
    boss: 'Thủ Hộ Tiên Linh hiện trước bậc thềm. Nó giơ tay, từng đạo văn trên cửa nội phủ sáng lên.'
  },
  kiephai: {
    intro: 'Thiên Môn Kiếp Hải không có bến. Những cột đá giữa sóng lôi mang vết tay của người từng dừng lại trước đây.',
    boss: 'Trước cửa thiên môn, Thiên Môn Kiếp Chủ đợi giữa hai đợt sóng. Lôi đình trên mặt biển cùng hướng về nó.'
  }
};

const ENCOUNTERS = {
  suoi: 'Nước suối làm lộ một túi linh thạch kẹt dưới gốc cây. Nút buộc đã mục; ngươi gom những viên còn mắc trong kẽ đá.',
  nong: 'Lão nông chống cuốc nhìn ngươi điều tức: “Đừng đuổi theo hơi thở.” Ngươi thử theo nhịp ông gõ, chỗ khí ứ dần thông.',
  qua: 'Quả rừng chín tách vỏ ngay trên cành. Vị ngọt mát làm dịu cổ họng; đau nhức sau chuyến đi cũng nhẹ bớt.',
  quynhan: 'Khách áo xám đặt túi linh thạch xuống phiến đá: “Ta từng được giúp ở đoạn đường này.” Nói xong, người ấy tiếp tục lên dốc.',
  duoc: 'Trong khe đá, linh thảo đã đủ tuổi mọc lẫn cây non. Ngươi chỉ hái phần trưởng thành, lấp đất lại quanh những rễ còn nhỏ.',
  thien: 'Mưa giữ ngươi dưới mái hiên có người giảng đạo. Nghe cách vận khí quen thuộc được giải từ một hướng khác, ngươi nhận ra chỗ trước đây đã hiểu thiếu.',
  hat: 'Linh điểu làm rơi một hạt giống cứng cạnh lối đi. Ngươi nhặt lên, gói riêng khỏi lớp đất ướt trong hành trang.',
  lua: 'Về tới góc phố, ngươi mở gói hàng mới mua. Dưới lớp linh thảo phủ mặt chỉ có đá cuội; người bán đã rời quầy.',
  chuong: 'Chướng khí bất ngờ tràn xuống lối mòn. Ngươi thoát ra ở phía đầu gió, nhưng lồng ngực còn đau khi hít sâu.',
  ditich: 'Trên thềm di tích, một dấu tay còn lưu nhịp vận công. Ngươi điều tức theo phần đạo niệm sót lại, hiểu thêm một chỗ khí mạch.',
  mach: 'Mưa cuốn lớp đất ở chân dốc, để lộ vỉa linh thạch mỏng. Ngươi tách những viên rời trước khi sườn đất lại sạt xuống.',
  dong: 'Cửa động phủ phủ bụi dày, hộp đan trên kệ vẫn nguyên niêm. Bên cạnh chỉ còn một bếp lò đã nguội từ lâu.',
  caonhan: 'Người qua đường nghe một nhịp thở rồi chỉ vào chỗ khí nghẽn: “Dẫn qua đây, chậm thôi.” Ngươi làm theo; lúc ngẩng lên tạ ơn, người ấy đã đi xa.',
  tuyen: 'Linh tuyền len qua đá mát lạnh. Ngươi ngâm những chỗ bầm, chờ hơi thở đều lại trước khi tiếp tục lên đường.',
  conghuong: 'Linh căn khẽ rung khi ngươi qua khe núi. Ngồi lại thuận theo luồng khí tụ về, ngươi giữ được một lượt vận công trọn vẹn.',
  thuongnhan: 'Thương nhân dọn gánh đặt ít linh tài cạnh ngươi: “Hàng lẻ, ta không mang qua đèo nữa.” Chưa hỏi được tên, gánh đã khuất sau dốc.',
  thienthu: 'Dưới bia đổ còn một trang Thiên Thư. Ngươi giữ phẳng mép rách, đọc phần đạo văn chưa bị nước xóa rồi cất kỹ.',
  tho: 'Trường Thọ Quả rụng xuống lớp lá khô. Sau khi dùng, ngươi cảm thấy sinh khí lan chậm từ ngực tới đầu ngón tay.',
  phacanh: 'Trong hốc đá có hộp đan vẫn kín sáp. Dược hương trợ phá cảnh thoảng qua khi ngươi mở nắp kiểm tra rồi cất lại.',
  trieu: 'Linh khí dâng dọc thung lũng, cỏ nghiêng cùng một phía. Ngươi tìm chỗ đứng vững rồi vận công trước khi đợt linh triều qua đi.',
  tinhhoa: 'Ngũ Hành tụ thành một quầng sáng giữa hai phiến đá. Ngươi dẫn luồng tinh hoa tản ra vào kinh mạch, không để khí va ngược.',
  tayan: 'Linh dịch ngưng chậm trên thạch nhũ. Ngươi hứng phần đã đọng, dùng từng ngụm rồi ngồi vận công tới khi khí tức lắng xuống.',
  tiennhan: 'Hư ảnh tiên nhân hiện giữa mây, một chỉ chạm tới mi tâm. Khi mây tan, ý niệm chưa thành lời còn ở lại; sinh cơ trong thân đã khác trước.'
};

const TRIBULATION = {
  ha: 'Kiếp vân Hạ Giới tan. Ngươi sửa lại hành trang, nhìn lần cuối những mái nhà dưới chân núi. Đường lên giới mới đã mở; đường về vẫn cần ghi nhớ.',
  linh: 'Lôi đình Linh Giới lắng xuống, quang môn hiện giữa không trung. Ngươi kiểm lại những ghi chép mang theo rồi bước tới ngưỡng cửa chưa có trong bản đồ.',
  tien: 'Kiếp vân Tiên Giới rút khỏi tinh hà. Trên trang Thiên Thư, dấu trận Tứ Tượng vẫn còn một khoảng thiếu. Qua thêm một cánh cửa, câu hỏi về Hư Kiếp vẫn theo cùng.'
};
const data = { DUNGEONS, ENCOUNTERS, TRIBULATION };
root.HU_STORY_DATA = data;
export default data;
export { data as 'module.exports' };
