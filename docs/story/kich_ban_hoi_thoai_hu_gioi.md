# Hội thoại Hư Giới — Ngọc Giản Truyền Thừa

Bản đọc sinh từ dữ liệu game. Tên người chơi dùng `{player_name}`; chỉ dẫn và lời dẫn in nghiêng. Mỗi cảnh giữ ID trong chú thích để tra dữ liệu riêng.

Thứ tự nhánh là thứ tự biên tập, không phải các biến cố cùng xảy ra. Điều kiện, hiệu ứng, cờ, phần thưởng và bảng callback nằm trong [dữ liệu](hoi_thoai_hu_gioi.yaml) và [đặc tả](thiet_ke_hoi_thoai_hu_gioi.md).

Chương Đại Hội trong bản này đang dùng lựa chọn truyện. Kịch bản cho hệ chiến đấu được thiết kế riêng tại [Đại Hội Tông Môn](../kich_ban_dai_hoi_tong_mon.md).

## data/opening-story.js

### Cảnh 1 — Đường từ Lạc Hà · Pháp tu · Đường từ Lạc Hà · Kỳ tuyển chọn Pháp tu

<!-- dlg_opening_road -->

*Sương sớm còn đọng trên bậc đá. Ngươi chỉnh lại chiếc tay nải song thân vá đêm trước; Tiêu Ngọc chạy theo, hai tay ôm một gói giấy dầu.*

**Tiêu Ngọc:** “{player_name}, bánh đây. Còn ấm đấy! Đói bụng thì đến một chữ trong kinh thư cũng khó nuốt.”

**{player_name}:** “Sơn môn đã mở, sao ngươi còn chạy xuống dốc?”

**Tiêu Ngọc:** “Ta nghe tiếng chân ngươi trước. Ăn đi; chờ ngươi kể hết chuyện cũ, bánh đã nguội mất.”

*Bên dưới lớp giấy là hai chiếc bánh nhỏ. Một chiếc đã vỡ mép; nàng để nguyên chiếc lành vào tay ngươi.*

**{player_name}:** “Ta muốn trả món nợ của song thân. Chỉ sợ qua bao năm, vẫn chẳng đủ tư cách bước vào cửa đạo.”

**Tiêu Ngọc:** “Phụ mẫu chỉ mong thư bình an. Có linh thạch thì tốt; không có, tin gửi về vẫn là tin.”

**{player_name}:** “Làm tạp dịch ở Lạc Hà, ta quét sân xong chỉ dám nhìn cửa thư các. Hôm nay, cuối cùng cũng được thử sức.”

**Tiêu Ngọc:** “Cáo thị đã mở phép khảo hạch. Gói bánh cầm chắc, đừng nhìn cửa thư các đến quên cả đường đi.”

**{player_name}:** “Trước hết phải trắc linh căn. Ta muốn biết tư chất, rồi tự chọn công pháp và tông môn cho hợp đạo.”

*Qua khúc quanh cuối, ba lá cờ hiện ra trên quảng trường tuyển chọn: Thanh Vân Tông, Huyết Sát Môn và Vạn Dược Cốc.*

**Tiêu Ngọc:** “Thanh Vân trọng kiếm pháp, Huyết Sát trọng thực chiến, Vạn Dược trọng đan thuật. Xem môn quy và điều kiện trước, đừng chọn chỉ vì áo đẹp.”

**{player_name}:** “Ta đang xem điều kiện, có nhìn áo đâu.”

**Tiêu Ngọc:** “Được, đạo hữu cứ xem bảng. Ta ghi danh bên kia; khảo hạch xong, gặp nhau dưới gốc tùng. Nửa chiếc bánh này ta giữ hộ.”

**{player_name}:** “Ngươi cứ lo phần ngươi. Đừng giữ bánh rồi giữ luôn cả cơ duyên của ta.”

**Tiêu Ngọc:** “Cơ duyên của ngươi, tự ngươi bước qua cửa mà lấy. Nhớ tìm ta dưới gốc tùng sau khi định xong đường đi.”

*Tiếng chuông vang. Ngươi cất gói giấy dầu, đứng trước Vấn Linh bia; tay còn chưa chạm đá, hai lối cầu đạo đã chờ một quyết định.*

**Lựa chọn:**

- **seek_sect:** Xin tông môn bảo trợ, dự khảo hạch
- **tan_tu:** Tự lập làm tán tu, tự tìm cơ duyên

**Nhánh seek_sect:**

**Tiêu Ngọc:** “Nếu chọn tông môn, cứ xem điều kiện rồi nhận khảo hạch. Ta sẽ ghi danh xong và chờ ngươi dưới gốc tùng.”

**Nhánh tan_tu:**

**Tiêu Ngọc:** “Nếu chọn tự lập, vậy giữ lấy đạo tâm. Ta vẫn chờ dưới gốc tùng; sau này đổi ý, cửa khảo hạch còn đó.”

### Cảnh 2 — Đường từ Lạc Hà · Thể tu · Đường từ Lạc Hà · Kỳ tuyển chọn Thể tu

<!-- dlg_opening_road_the -->

*Sương sớm còn đọng trên bậc đá. Ngươi chỉnh lại chiếc tay nải song thân vá đêm trước; Tiêu Ngọc chạy theo, hai tay ôm một gói giấy dầu.*

**Tiêu Ngọc:** “{player_name}, bánh đây. Còn ấm đấy! Đường lên núi dài, bụng rỗng thì khí huyết cũng chẳng nghe lời.”

**{player_name}:** “Sơn môn đã mở, sao ngươi còn chạy xuống dốc?”

**Tiêu Ngọc:** “Ta nghe tiếng chân ngươi trước. Ăn đi; chờ ngươi kể hết chuyện cũ, bánh đã nguội mất.”

*Bên dưới lớp giấy là hai chiếc bánh nhỏ. Một chiếc đã vỡ mép; nàng để nguyên chiếc lành vào tay ngươi.*

**{player_name}:** “Ta muốn trả món nợ của song thân. Muốn đi xa, trước hết phải dựng thân này cho đủ sức chịu đường tu.”

**Tiêu Ngọc:** “Phụ mẫu chỉ mong thư bình an. Có linh thạch thì tốt; không có, tin gửi về vẫn là tin.”

**{player_name}:** “Làm tạp dịch ở Lạc Hà, ta quét sân xong chỉ dám nhìn người luyện quyền. Hôm nay, cuối cùng cũng được thử sức.”

**Tiêu Ngọc:** “Cáo thị đã mở phép khảo hạch. Gói bánh cầm chắc, đừng mải nhìn diễn võ trường đến quên cả đường đi.”

**{player_name}:** “Trước hết phải thử khí huyết và cốt cách. Ta muốn biết thân này chịu được pháp môn nào rồi mới chọn đường.”

*Qua khúc quanh cuối, ba lá cờ hiện ra trên quảng trường tuyển chọn: Thanh Vân Tông, Huyết Sát Môn và Vạn Dược Cốc.*

**Tiêu Ngọc:** “Thanh Vân có kiếm pháp, Huyết Sát có chiến pháp rèn thân, Vạn Dược có đan thuật dưỡng thể. Xem môn quy và điều kiện trước, đừng chọn chỉ vì áo đẹp.”

**{player_name}:** “Ta đang xem điều kiện, có nhìn áo đâu.”

**Tiêu Ngọc:** “Được, đạo hữu cứ xem bảng. Ta ghi danh bên kia; khảo hạch xong, gặp nhau dưới gốc tùng. Nửa chiếc bánh này ta giữ hộ.”

**{player_name}:** “Ngươi cứ lo phần ngươi. Đừng giữ bánh rồi giữ luôn cả cơ duyên của ta.”

**Tiêu Ngọc:** “Cơ duyên của ngươi, tự ngươi bước qua cửa mà lấy. Nhớ tìm ta dưới gốc tùng sau khi định xong đường đi.”

*Tiếng chuông vang. Ngươi cất gói giấy dầu, đứng trước đài Thử Thể; tay còn chưa chạm bia, hai lối cầu đạo đã chờ một quyết định.*

**Lựa chọn:**

- **seek_sect:** Xin tông môn bảo trợ, dự khảo hạch
- **tan_tu:** Tự lập làm tán tu, tự tìm cơ duyên

**Nhánh seek_sect:**

**Tiêu Ngọc:** “Nếu chọn tông môn, cứ xem điều kiện rồi nhận khảo hạch. Ta sẽ ghi danh xong và chờ ngươi dưới gốc tùng.”

**Nhánh tan_tu:**

**Tiêu Ngọc:** “Nếu chọn tự lập, vậy giữ lấy đạo tâm. Ta vẫn chờ dưới gốc tùng; sau này đổi ý, cửa khảo hạch còn đó.”

### Cảnh 3 — Hẹn dưới gốc tùng · Tông môn · Gốc tùng bên lối núi

<!-- dlg_opening_pine_sect -->

*Sau khi nhận môn bài, ngươi gặp Tiêu Ngọc dưới gốc tùng bên lối núi. Gói giấy dầu đã nhẹ đi một nửa.*

**Tiêu Ngọc:** “{player_name}, vậy là ngươi đã có chỗ nương thân. Môn bài chỉ mở cửa; đường tu vẫn phải tự mình giữ.”

**{player_name}:** “Ta nhớ. Còn nửa chiếc bánh kia, ngươi giữ đến giờ thật sao?”

**Tiêu Ngọc:** “Giữ lời hẹn thì khó hơn giữ bánh. Cầm lấy, kẻo vào tông rồi chỉ còn biết nhìn người khác dùng bữa.”

*Tiêu Ngọc đặt nửa chiếc bánh vào tay ngươi, rồi quay về phía bàn ghi danh. Lời hẹn dưới gốc tùng đã thành một mốc đầu tiên trên đường tu.*

### Cảnh 4 — Hẹn dưới gốc tùng · Tán tu · Gốc tùng bên lối núi

<!-- dlg_opening_pine_tantu -->

*Rời quảng trường tuyển chọn, ngươi gặp Tiêu Ngọc dưới gốc tùng bên lối núi. Gói giấy dầu vẫn còn nửa phần.*

**Tiêu Ngọc:** “{player_name}, ngươi thật sự chọn tự lập? Không có môn bài, mỗi bước đều phải tự dò đường đấy.”

**{player_name}:** “Tán tu cũng có thể cầu đạo. Ta tự gánh cơ duyên của ta, không để song thân phải đợi một lời hứa suông.”

**Tiêu Ngọc:** “Được. Cầm nửa chiếc bánh này; giữ lấy sức mà tìm đường. Nếu sau này muốn nhận bảo trợ, cứ quay lại quảng trường.”

*Tiêu Ngọc trở về bàn ghi danh, còn ngươi bước khỏi gốc tùng với phần bánh trong tay và một con đường chưa có tên.*

### Cảnh 5 — Linh Hồ nhận đường · Tông môn · Lối về nơi ở

<!-- dlg_opening_fox_sect -->

*Vừa ra khỏi chỗ nhận môn bài, Ngươi nghe tiếng sột soạt trong tay nải. Một chiếc đuôi trắng thò qua nút buộc.*

**Linh Hồ:** “{player_name}, khoan siết dây! Đuôi bổn hồ còn ở trong!”

**{player_name}:** “Vậy chân trước của ngươi ở trong làm gì? Trả tay nải đây. Chủ ngươi đâu?”

**Linh Hồ:** “Bổn hồ là Linh Hồ, đường nào cũng biết. Cho ngồi nhờ vai, bổn hồ dẫn ngươi về phòng. Được chứ?”

**{player_name}:** “Được. Nhưng chỉ ta chỗ tu luyện trước.”

**Linh Hồ:** “Vào Tu luyện. Tích đủ tu vi hoặc khí huyết rồi xem điều kiện phá cảnh. Nhìn chằm chằm không làm nó đầy nhanh hơn đâu.”

**{player_name}:** “Còn thiên kiếp? Cứ đầy là lên đài sao?”

**Linh Hồ:** “Khoan! Tới Độ kiếp đài đọc điều kiện, hồi sinh lực, chuẩn bị hộ kiếp đã. Pháp tu với Thể tu khác đường, đừng nhắm mắt thử!”

**{player_name}:** “Vậy bế quan được không? Ở ngoài dễ phân tâm quá.”

**Linh Hồ:** “Được, chọn phiên dài ngắn, xem cả thọ nguyên rồi hãy vào. Xuất quan đọc ghi chép nữa. Bổn hồ không ngồi kể hộ cả phiên đâu.”

**{player_name}:** “Thuốc với linh thạch thì tìm đâu?”

**Linh Hồ:** “Xem Ủy thác tông môn, rồi lịch luyện xuống núi. Gặp yêu thú quá sức nhớ chạy! Sách thì tới Tàng Kinh Các, đủ điểm và điều kiện mới mượn được.”

**{player_name}:** “Còn đồ dùng cứ nhét cả vào đây à?”

**Linh Hồ:** “Mở Đạo thân ra xem hành trang, thuộc tính, trang bị. Thuốc nhớ đọc công dụng! Lúc đánh nhau mới lục túi, bổn hồ không tìm hộ đâu.”

**{player_name}:** “Lạc đường thì gọi ngươi thế nào?”

**Linh Hồ:** “Chạm vào bổn hồ, hỏi “hướng dẫn tân thủ” hay “tình hình”. Cửa nào chưa mở thì tu tiếp, đừng bắt bổn hồ chạy vòng núi tìm!”

**{player_name}:** “Vậy tìm chỗ nhập định thôi. Ngươi bám chắc.”

**Linh Hồ:** “Vai chắc đấy. Ngươi nhìn đường, bổn hồ trông túi cho. Nửa chiếc bánh này... vẫn có người giữ phần à?”

*Ngươi buộc lại gói giấy dầu. Linh Hồ thôi thò chân vào túi, vươn tai nghe tiếng chuông từ sơn môn.*

### Cảnh 6 — Linh Hồ nhận đường · Tán tu · Lối tìm đường của tán tu

<!-- dlg_opening_fox_tantu -->

*Vừa rời quảng trường tuyển chọn, chưa nhận môn bài, Ngươi nghe tiếng sột soạt trong tay nải. Một chiếc đuôi trắng thò qua nút buộc.*

**Linh Hồ:** “{player_name}, khoan siết dây! Đuôi bổn hồ còn ở trong!”

**{player_name}:** “Vậy chân trước của ngươi ở trong làm gì? Trả tay nải đây. Chủ ngươi đâu?”

**Linh Hồ:** “Bổn hồ là Linh Hồ, đường nào cũng biết. Cho ngồi nhờ vai, bổn hồ dẫn ngươi về phòng. Được chứ?”

**{player_name}:** “Được. Nhưng chỉ ta chỗ tu luyện trước.”

**Linh Hồ:** “Vào Tu luyện. Tích đủ tu vi hoặc khí huyết rồi xem điều kiện phá cảnh. Nhìn chằm chằm không làm nó đầy nhanh hơn đâu.”

**{player_name}:** “Còn thiên kiếp? Cứ đầy là lên đài sao?”

**Linh Hồ:** “Khoan! Tới Độ kiếp đài đọc điều kiện, hồi sinh lực, chuẩn bị hộ kiếp đã. Pháp tu với Thể tu khác đường, đừng nhắm mắt thử!”

**{player_name}:** “Vậy bế quan được không? Ở ngoài dễ phân tâm quá.”

**Linh Hồ:** “Được, chọn phiên dài ngắn, xem cả thọ nguyên rồi hãy vào. Xuất quan đọc ghi chép nữa. Bổn hồ không ngồi kể hộ cả phiên đâu.”

**{player_name}:** “Thuốc với linh thạch thì tìm đâu?”

**Linh Hồ:** “Tạm xem Lịch luyện để tìm việc ngoài sơn môn; ngày sau nhận bảo trợ, bảng Ủy thác sẽ mở thêm việc. Gặp yêu thú quá sức nhớ chạy! Sách thì tới Tàng Kinh Các, đủ điểm và điều kiện mới mượn được.”

**{player_name}:** “Còn đồ dùng cứ nhét cả vào đây à?”

**Linh Hồ:** “Mở Đạo thân ra xem hành trang, thuộc tính, trang bị. Thuốc nhớ đọc công dụng! Lúc đánh nhau mới lục túi, bổn hồ không tìm hộ đâu.”

**{player_name}:** “Lạc đường thì gọi ngươi thế nào?”

**Linh Hồ:** “Chạm vào bổn hồ, hỏi “hướng dẫn tân thủ” hay “tình hình”. Cửa nào chưa mở thì tu tiếp, đừng bắt bổn hồ chạy vòng núi tìm!”

**{player_name}:** “Vậy tìm chỗ nhập định thôi. Ngươi bám chắc.”

**Linh Hồ:** “Vai chắc đấy. Ngươi nhìn đường, bổn hồ trông túi cho. Nửa chiếc bánh này... vẫn có người giữ phần à?”

*Ngươi buộc lại gói giấy dầu. Linh Hồ thôi thò chân vào túi, vươn tai nghe tiếng chuông từ sơn môn.*

### Cảnh 7 — Nhận môn bài · thanhvan · Quảng trường Thanh Vân Tông

<!-- dlg_opening_sect_thanhvan -->

*Một đệ tử áo xanh đối chiếu thư giới thiệu từ Lạc Hà, rồi xoay tấm môn bài cho dòng tên hướng về phía ngươi.*

**Lăng Vân Phi:** “{player_name}? Khớp thư Lạc Hà rồi. Ta là Lăng Vân Phi, dẫn người mới ở Thanh Vân Tông. Môn bài đây.”

**{player_name}:** “Tại hạ xin nhận. Thưa sư huynh, trước hết phải làm gì?”

**Lăng Vân Phi:** “Danh phận của ngươi là đệ tử mới, được trợ tu theo môn bài. Đúng cả chứ? Sai thì nói ngay, đừng lĩnh việc rồi mới tìm ta.”

**{player_name}:** “Xin sư huynh chỉ chỗ môn quy và bảng ủy thác.”

**Lăng Vân Phi:** “Ngay bên kia. Nhận việc vừa sức, làm xong nhớ lĩnh kết quả. Điểm lịch luyện mượn sách; cống hiến đổi đồ theo bảng riêng.”

**{player_name}:** “Ở đây có người đưa thư về Lạc Hà không?”

**Lăng Vân Phi:** “Có, nhớ ghi rõ nơi nhận. Còn lạ đường cứ hỏi ta. Ngày đầu ta cũng đứng đây, cầm môn bài ngược mất nửa buổi.”

### Cảnh 8 — Nhận môn bài · huyetsat · Đại điện Huyết Sát Môn

<!-- dlg_opening_sect_huyetsat -->

*Tiếng tập quyền vọng vào đại điện. Hồng Liên gạt một chồng võ phổ sang bên, dành chỗ đặt hồ sơ của ngươi.*

**Hồng Liên:** “{player_name}, ra đây nhận môn bài. Ta là Hồng Liên. Cột ấy không nhận người nhập môn thay ta đâu.”

**{player_name}:** “Thưa sư tỷ, muốn lên diễn võ trường thì theo lệ nào?”

**Hồng Liên:** “Hai bên cùng thuận mới đấu. Nhận thua là dừng. Ai ép ngươi chịu đòn thì báo chấp sự, đừng đứng đó nghe hắn giảng rèn luyện!”

**{player_name}:** “Xin ghi nhớ. Môn bài này xem danh phận ở đâu?”

**Hồng Liên:** “Đây: đệ tử mới, trợ tu: theo môn bài. Học sát khí thì học, môn quy vẫn phải giữ. Thắng rồi hại đồng môn, ta vẫn bắt.”

**{player_name}:** “Vậy ta nhận ủy thác vừa sức trước, đi cho quen đường.”

**Hồng Liên:** “Bảng ngoài sân. Đủ điểm lịch luyện thì mượn sách ở Tàng Kinh Các. Bao giờ muốn luận bàn, tự tới gọi ta!”

### Cảnh 9 — Nhận môn bài · vanduoc · Dược viên Vạn Dược Cốc

<!-- dlg_opening_sect_vanduoc -->

*Mộc Thanh Hoa đặt thẻ tên cạnh một chậu cây giống. Nàng lau đất trên ngón tay rồi mới cầm hồ sơ của ngươi.*

**Mộc Thanh Hoa:** “{player_name}, ta là Mộc Thanh Hoa. Đứng bên này nhé, cây dưới chân ngươi chưa phải cỏ dại đâu.”

**{player_name}:** “Tại hạ từng phụ vườn ở Lạc Hà... Cây này quả thật chưa nhận ra. Xin sư tỷ chỉ giáo.”

**Mộc Thanh Hoa:** “Đi một vòng rồi sẽ nhớ. Môn bài ghi đệ tử mới; trợ tu: theo môn bài. Cất chỗ khô nhé, túi thuốc kia đang rỉ nước đấy.”

**{player_name}:** “Muốn học luyện đan, ta phải tìm sách ở đâu?”

**Mộc Thanh Hoa:** “Làm ủy thác lấy điểm lịch luyện, tới Tàng Kinh Các mượn sách. Đọc công thức, kiếm đủ nguyên liệu rồi hãy xếp mẻ ở Đan phòng.”

**{player_name}:** “Còn cây nào không biết thì ta để nguyên, hỏi người trực vườn?”

**Mộc Thanh Hoa:** “Đúng rồi. Ghi cả nơi mọc. Cây đợi được; nhổ nhầm làm thuốc mới khiến người bệnh phải đợi lâu.”

## data/origin-story.js

### Cảnh 10 — Sử ký Hư Giới · 1

<!-- dlg_origin_1 -->

*Tương truyền, thuở trời đất chưa phân, vạn vật còn chìm trong Hỗn Độn. Trải qua vạn cổ, giữa cõi mịt mờ tĩnh lặng ấy, Thái Cực dần sinh khởi, rồi phân hóa thành Lưỡng Nghi.*

*Âm Dương giao hòa, thanh khí thăng lên, trọc khí lắng xuống. Trời đất thành hình, nhật nguyệt vận hành, sông núi trải dài muôn dặm. Cõi ấy, người đời sau gọi là Hư Giới.*

*Bấy giờ, linh khí tràn đầy thiên địa, đạo vận lưu chuyển không ngừng. Dưới những dãy núi quanh năm mây phủ, linh mạch nối liền ngàn vạn dặm; cỏ cây chim thú đều thấm nhuần tinh hoa nhật nguyệt.*

*Đó là thuở vạn vật sinh sôi, thiên địa thái hòa, cũng là thời đại huy hoàng nhất kể từ khi Hư Giới thành hình.*

### Cảnh 11 — Sử ký Hư Giới · 2

<!-- dlg_origin_2 -->

*Đến thời Khai Nguyên, các bậc tiên hiền ngộ ra pháp môn dẫn khí nhập thể, luyện tinh hóa khí, lấy thân làm lò, lấy thần làm lửa. Người phàm từ đó bước lên con đường tu hành, cầu trường sinh, tìm kiếm đại đạo.*

*Công pháp truyền qua nhiều thế hệ, dần hình thành trăm nhà đạo thống. Có người tu kiếm, lấy kiếm chứng đạo; có người luyện đan, lấy dược dưỡng thân; cũng có kẻ lấy văn tải đạo, nuôi dưỡng một thân hạo nhiên chính khí.*

*Nơi linh mạch hội tụ, tông môn nối nhau dựng lên; đệ tử khắp bốn phương tìm đến, tiên đạo ngày một hưng thịnh.*

*Tiếng chuông sớm từ sơn môn vọng xuống những thôn làng dưới núi. Người tu hành chuyên tâm cầu đạo, người phàm an cư lạc nghiệp. Các phương giao thương, vạn tộc cùng sinh sống, thiên hạ thái bình qua nhiều thế hệ.*

*Cổ tịch gọi những năm tháng ấy là thịnh thế Khai Nguyên.*

### Cảnh 12 — Sử ký Hư Giới · 3

<!-- dlg_origin_3 -->

*Thế nhưng, thái bình chẳng kéo dài mãi mãi.*

*Một ngày nọ, nơi tận cùng tinh không bỗng xuất hiện một vết nứt. Không ai biết phía bên kia là chốn nào, chỉ thấy hắc ám từ đó tràn ra, che lấp tinh hà, nuốt chửng nhật nguyệt.*

*Cùng với bóng tối là một loại khí tức quỷ dị chưa từng xuất hiện trong trời đất. Nơi nó đi qua, sinh linh héo tàn, vạn vật hóa thành tro bụi, những linh mạch tồn tại từ thuở khai thiên cũng dần khô kiệt.*

*Tu sĩ khắp nơi xuất động, mang theo pháp bảo và thần thông nghênh chiến. Thế nhưng, họ kinh hãi nhận ra sức mạnh ấy không thuộc Ngũ Hành, cũng chẳng chịu sự ràng buộc của thiên đạo. Ngay cả những trận pháp hộ sơn từ thời thượng cổ cũng lần lượt sụp đổ.*

*Người đời sau gọi tai kiếp ấy là Hư Kiếp.*

### Cảnh 13 — Sử ký Hư Giới · 4

<!-- dlg_origin_4 -->

*Tin dữ truyền khắp Hư Giới. Tông môn lớn nhỏ lần lượt xuất thế, vạn tộc liên minh, cùng nhau dựng lên phòng tuyến cuối cùng chống lại bóng tối.*

*Những người từng vì một quyển đạo kinh mà tranh đấu, nay cùng giữ một tòa thành. Những kẻ từng xem nhau là tử địch, nay phải kề vai sát cánh giữa chiến trường.*

*Kiếm tu trấn thủ tiền tuyến, đan sư ngày đêm luyện dược, trận pháp sư dựng lên từng tầng kết giới. Các đại năng lần lượt xuất thủ, đem hết sở học một đời chống đỡ tai kiếp.*

*Cuộc chiến kéo dài suốt một nghìn năm.*

*Có những tông môn bị xóa tên khỏi thế gian. Có những cổ tộc truyền thừa vạn năm chỉ còn lại phế tích. Có những pháp bảo truyền từ tay thầy sang tay trò, trải qua vô số chủ nhân, vẫn chưa một lần rời khỏi chiến trường.*

*Máu nhuộm đỏ đại địa, tiếng than khóc vang vọng khắp núi sông. Hư Giới từng bước đi tới bờ vực diệt vong.*

### Cảnh 14 — Sử ký Hư Giới · 5

<!-- dlg_origin_5 -->

*Kiếm khí xé toạc tinh hà, thần thông va chạm khiến nhật nguyệt lu mờ. Dư ba quét qua đâu, tiên sơn đổ nát tới đó. Không gian vỡ vụn, thiên địa đảo lộn, vô số cường giả ngã xuống giữa chiến trường.*

*Dẫu các bậc đại năng đã dốc cạn tinh huyết, Hư Giới vẫn không thể ngăn cản bước tiến của hắc ám. Linh mạch cạn dần, phòng tuyến liên tiếp thất thủ, còn vết nứt nơi tận cùng tinh không vẫn không ngừng mở rộng.*

*Khi thiên địa gần như không còn đường lui, sáu vị Đại Đế đương thời cuối cùng cũng xuất thế.*

*Sáu người liên thủ, lấy đạo cơ làm dẫn, lấy tinh huyết làm môi, lấy bản thân làm trận nhãn, bày xuống tuyệt thế đại trận Tứ Tượng Âm Dương.*

*Thanh Long trấn phương Đông, Bạch Hổ giữ phương Tây, Chu Tước ngự phương Nam, Huyền Vũ trấn phương Bắc. Bốn phương quy vị, Âm Dương nghịch chuyển, uy năng đại trận lay động cả tinh hà.*

*Đó là hy vọng cuối cùng của Hư Giới, cũng là trận chiến quyết định vận mệnh vạn linh.*

### Cảnh 15 — Sử ký Hư Giới · 6

<!-- dlg_origin_6 -->

*Trận chiến cuối cùng nổ ra nơi tận cùng tinh không.*

*Sáu vị Đại Đế đồng thời thi triển cấm thuật, tự hiến tế đạo cơ, tinh huyết và đạo quả suốt một đời tu hành. Vô thượng thần lực hội tụ, hàng tỷ đạo trận văn sáng rực khắp thiên địa. Âm Dương giao thoa, Tứ Tượng quy vị, uy năng đại trận vượt khỏi giới hạn mà thế gian có thể dung chứa.*

*Cuối cùng, hắc triều bị đẩy lùi, vết nứt phương bắc cũng dần khép lại.*

*Thế nhưng, cái giá phải trả quá đỗi thảm khốc.*

*Sáu vị Đại Đế thần hình câu diệt, đại trận phát sinh biến cố, khiến toàn bộ đại lục nứt vỡ thành nhiều mảnh thiên địa.*

*Địa mạch đứt đoạn, núi biển đảo lộn. Vô số mảnh đất lớn nhỏ trôi dạt giữa hư không. Có nơi vẫn giữ được linh khí dồi dào, có nơi hóa thành hoang vực cằn cỗi, cũng có những vùng đất bị hắc khí ăn mòn, trở thành tử địa vạn cổ.*

*Trải qua vô số năm tháng, những mảnh thiên địa ấy dần hình thành các giới vực riêng biệt. Trong đó, Hạ Giới, Linh Giới và Tiên Giới là ba hệ giới vực rộng lớn nhất mà hậu thế biết đến.*

*Ngoài ra, giữa hư không vẫn tồn tại vô số bí cảnh, tiểu thế giới và những vùng đất bị phong ấn từ thời thượng cổ.*

*Đại kiếp cuối cùng cũng lùi xa. Thế nhưng, những bí mật về sáu vị Đại Đế và đại trận Tứ Tượng dần bị chôn vùi trong dòng chảy lịch sử.*

*Không ai biết rằng, tai ách năm xưa chưa từng thực sự biến mất. Vết nứt nơi tận cùng tinh không chỉ tạm thời khép lại, còn bóng tối vẫn âm thầm chờ đợi ngày tái lâm.*

### Cảnh 16 — Sử ký Hư Giới · 7

<!-- dlg_origin_7 -->

*Vô số năm tháng trôi qua, chuyện đại kiếp năm xưa chỉ còn lưu lại trong những trang cổ tịch và lời kể của người đời.*

*Tại một thôn nhỏ dưới chân núi, có một người trẻ sinh ra trong gia đình nông hộ bình thường. Từ thuở nhỏ, người ấy đã quen với cuộc sống đồng áng, ngày ngày theo cha mẹ làm việc. Cuộc sống tuy đạm bạc, nhưng cũng bình yên qua từng mùa mưa nắng.*

*Người trẻ ấy không có xuất thân hiển hách, cũng chẳng mang trong mình chí lớn kinh thiên động địa. So với con đường trường sinh xa vời, cuộc sống bình dị nơi thôn dã vốn đã là điều đáng quý.*

*Cho đến một ngày, một sự việc tình cờ xảy ra trong thôn, khiến cuộc sống vốn bình lặng của người trẻ ấy bắt đầu có những đổi thay.*

*Một đoạn nhân duyên mới, từ đây bắt đầu.*

### Cảnh 17 — Sử ký Hư Giới · 8

<!-- dlg_origin_8 -->

*Rượu ngon dễ tìm, tri kỷ khó gặp; núi cao sông dài, người cùng đi mới là phong cảnh đẹp nhất*

## Tạp dịch · Dấu xe bên khe

### Cảnh 18 — Tạp dịch · Dấu xe bên khe · Bách Thảo Lĩnh - Lối Mòn Bắc

<!-- dlg_mq_01_s1 -->

*Bách Thảo Lĩnh, nơi Lạc Hà từng cho đệ tử nghèo làm công đổi chỗ học. Sổ tạp dịch vẫn có tên ngươi dù ba tông bảo trợ nay đã mở cửa đón khách tu.*

**Diệp Lăng:** “Đứng lại. Qua cầu năm linh thạch. Sổ mới cũng ghi thế.”

**Tiêu Ngọc:** “Sổ nào cho Diệp gia thu tiền cầu dược viện? Người giữ sổ đang tới. Ngươi xuống xem tiếng kêu đi.”

**Tô Vân Hân:** “Tô Vân Hân, Thanh Vân. Sư đệ ta xuống khe từ sáng... Đạo hữu giữ giúp đầu dây này được chứ?”

**Lựa chọn:**

- **A:** Cùng Tô Vân Hân xuống khe tìm người.
- **B:** Rời cầu, tìm đường vòng an toàn trước.
- **C:** Kiểm tra mảnh vải đỏ mắc trên xe thuốc.

**Nhánh A:**

**Tô Vân Hân:** “Nắm nút này. Vách rạn thì kéo hai lần; ta sẽ cùng đạo hữu lùi.”

**Nhánh B:**

**Tô Vân Hân:** “Ta chưa thể đi. Đạo hữu tìm thấy lối ra thì để dấu cho ta.”

**Nhánh C:**

**Tiêu Ngọc:** “Để Diệp Lăng cho ta. Ngươi xem dấu xe thôi, thuốc thì chớ đụng.”

### Cảnh 19 — Tạp dịch · Dấu xe bên khe · Bách Thảo Lĩnh - Khe Đá Bắc

<!-- dlg_mq_01_s2 -->

*Sau vách đá là đạo bào Thanh Vân bị chôn dưới giỏ sâm. Người mặc đã chết trước khi nước suối dâng.*

**Tô Vân Hân:** “Xin đặt đệ ấy xuống trước. Những chuyện khác... lát nữa hãy nói.”

**Tiêu Ngọc:** “Ta nhớ số xe. Sổ chuyến đã bị xóa? Vậy tra sổ cấp thuốc.”

**{player_name}:** “Bùn Bách Thảo đâu có màu này. Phải tìm người biết dược.”

**Lựa chọn:**

- **A:** Giúp đưa thi thể về, giữ mẫu bùn riêng.
- **B:** Đòi lục soát xe của Diệp Lăng ngay.
- **C:** Sao dấu xe, chưa nói tên người nghi ngờ.

**Nhánh A:**

**Tô Vân Hân:** “Đa tạ. Mẫu nhờ đạo hữu giữ. Đồ của đệ ấy... để ta.”

**Nhánh B:**

**Tiêu Ngọc:** “Ta đã ghi lời ngươi. Nhưng xe đi rồi; lấy gì buộc hắn ở lại?”

**Nhánh C:**

**Tiêu Ngọc:** “Ta chép thêm một bản. Lỡ một người bặt tin, vẫn còn bản kia.”

### Cảnh 20 — Tạp dịch · Dấu xe bên khe · Bách Thảo Lĩnh · Khe đá

<!-- dlg_mq_01_duoc_dong -->

*Một đứa trẻ nấp dưới giỏ thuốc. Nó chỉ vào dây buộc tóc dính bùn đen cạnh vách.*

**Tô Vân Hân:** “Dây của đệ ấy... Khoan, đứa trẻ còn thở! Đưa nó lên trước.”

**{player_name}:** “Ngoài cầu có ai chờ ngươi không?”

*Đứa trẻ chỉ về người gánh nước đang gọi bên kia suối.*

**Lựa chọn:**

- **A:** Đưa trẻ qua cầu rồi trở xuống.
- **B:** Gọi người gánh nước tới, nhờ trẻ vạch đường chạy.

**Nhánh A:**

**Tô Vân Hân:** “Ta nghe câu đạo hữu đáp trên cầu rồi. Giờ nhờ mở vách này.”

**Nhánh B:**

*Đường vạch vòng qua chỗ đất mới lấp. Tô Vân Hân đánh dấu cửa hẹp phía bắc.*

### Cảnh 21 — Tạp dịch · Dấu xe bên khe · Bách Thảo Lĩnh · Lối cũ

<!-- dlg_mq_01_lac_duong -->

**Trần Mặc Tiêu:** “Lối ấy ta vừa đi. Trừ phi ngươi xuyên được vách đá.”

**{player_name}:** “Vậy lối nào xuống được?”

**Tô Vân Hân:** “Chiếc hài này nhỏ quá. Trong đó vẫn còn trẻ con.”

**Trần Mặc Tiêu:** “Còn lối bắc. Ta dẫn; ngươi đi cùng hay ở đây giữ dấu?”

**Lựa chọn:**

- **A:** Quay lại cùng họ tìm người.
- **B:** Chỉ lối bắc, đứng ngoài canh đường rút.

**Nhánh A:**

**Tô Vân Hân:** “Được, chuyện cây cầu để sau. Ta đi trước; nhờ đạo hữu giữ dây.”

**Nhánh B:**

**Trần Mặc Tiêu:** “Ta khắc dấu ở cây này. Thấy xe thì gọi bọn ta.”

### Cảnh 22 — Tạp dịch · Dấu xe bên khe · Bách Thảo Lĩnh · Cửa khe

<!-- dlg_mq_01_ao_do -->

**{player_name}:** “Vải buộc giỏ... Ta cứ ngỡ là áo người.”

**Trần Mặc Tiêu:** “Kho lò số ba dùng vải này. Bánh xe cũng vừa qua.”

**Tô Vân Hân:** “Vậy giữ mảnh vải. Ta xem vách nứt bên kia.”

*Dấu bánh xe bị xóa ở một chỗ; bùn đen vẫn rỉ dưới lớp lá khô.*

**Lựa chọn:**

- **A:** Lần theo vết bánh xe bị xóa.
- **B:** Nhờ Trần Mặc Tiêu hỏi người gánh thuốc.

**Nhánh A:**

**Tô Vân Hân:** “Đất mới lấp. Kẻ đó tới trước sư đệ ta.”

**Nhánh B:**

**Trần Mặc Tiêu:** “Hỏi ngay trước mặt Diệp Lăng ư? Ta còn muốn nghe câu trả lời. Tới trạm cân đã.”

### Cảnh 23 — Tạp dịch · Dấu xe bên khe · Bách Thảo Lĩnh · Quán ven đường

<!-- dlg_mq_01_quan_tra -->

*Quán trạm đã dọn chỗ cho người đưa tang. Tiêu Ngọc trải tờ cấp thuốc cạnh dây buộc tóc.*

**Tiêu Ngọc:** “Niêm Cổ Độc Phong, đúng. Nhưng ai bỏ độc thì con dấu chưa nói được.”

**Tô Vân Hân:** “Lục Dược Trần ở Đan Đỉnh từng chữa loại độc bùn này. Ta viết thư báo trước.”

**{player_name}:** “Vậy kiểm lô thuốc. Người đứng tên để hỏi sau.”

**Lựa chọn:**

- **A:** Hẹn báo tin lại cho Tô Vân Hân.
- **B:** Ghi lò số ba làm đầu mối kế tiếp.

**Nhánh A:**

**Tô Vân Hân:** “Có tin chắc, gửi tới Hồn Đăng Điện cho ta.”

**Nhánh B:**

**Tiêu Ngọc:** “Ta về Lạc Hà tra sổ mất tích. Phiên thuốc gặp lại.”

## Cổ Độc · Lô thuốc không người nhận

### Cảnh 24 — Cổ Độc · Lô thuốc không người nhận · Đan Đỉnh Thành - Lò Số 3

<!-- dlg_mq_02_s1 -->

**Lục Dược Trần:** “Nhìn thành nồi. Sâm Lạc Hà làm nó đen thế này, ai còn muốn nếm?”

**Bạch Vô Thường:** “Tiểu nhân nhận đúng dấu triện. Còn thứ trong hòm... tiểu nhân không được mở.”

**Trần Bình:** “Nhìn gì? Trần Bình, kẻ từng tưới ruộng cùng ngươi đây. Nay theo Vạn Bảo, giữ được cả phiếu xe đêm ấy.”

**{player_name}:** “Có ghi giờ giao chứ? Ta muốn nối nó với chiếc xe dưới khe.”

**Lựa chọn:**

- **A:** Kiểm sổ cùng Trần Bình.
- **B:** Lấy tiền công, giả làm khách mua để dò kho.
- **C:** Nhờ Lục Dược Trần dạy cách thử độc.

**Nhánh A:**

**Trần Bình:** “Ngươi dò ngày, ta dò cân. Hai chuyến hàng mà kho chỉ có một dòng, gọn thật!”

**Nhánh B:**

**Lục Dược Trần:** “Công điều tra thương hội trả. Còn thuốc này, chớ mang ra chợ.”

**Nhánh C:**

**Lục Dược Trần:** “Cầm đầu bọc vải! Mẫu đã cách ly mới được thử.”

### Cảnh 25 — Cổ Độc · Lô thuốc không người nhận · Đan Đỉnh Thành - Lò Số 3

<!-- dlg_mq_02_s2 -->

**Trần Bình:** “Kho thuê Vạn Bảo dùng dấu nửa đồng tiền. Nhưng niêm thì đổi được. Đi, hỏi hội chủ.”

**Tiêu Ngọc:** “Ba người nhận thuốc đêm ở Lạc Hà đều mất tích. Giường trống, thẻ công còn nguyên.”

**Lục Dược Trần:** “Mang mẫu đã khóa tới đây. Và chặn lô ấy lại, còn người sống dùng thuốc đấy.”

**{player_name}:** “Ta tìm kẻ thực nhận. Chỉ một cái tên trên sổ chưa đủ.”

**Lựa chọn:**

- **A:** Đối chiếu niêm với kho Vạn Bảo.
- **B:** Ưu tiên gửi cảnh báo tới các phường thuốc.
- **C:** Giữ kín hướng điều tra để theo xe đêm.

**Nhánh A:**

**Trần Bình:** “Ta ghi cả người cầm khóa. Lần này xóa một hàng, phải hỏi đủ từng người.”

**Nhánh B:**

**Lục Dược Trần:** “Để ta đứng tên cảnh báo. Thu hồi về kho, đừng tiện tay đổ độc xuống suối.”

**Nhánh C:**

**Tiêu Ngọc:** “Đợi xe về thì người mất tích đợi bao lâu? Ta báo người nhà đi tìm trước.”

### Cảnh 26 — Cổ Độc · Lô thuốc không người nhận · Đan Đỉnh Thành · Kho lò số ba

<!-- dlg_mq_02_so_hang -->

**Trần Bình:** “Người mất tích lại ký nhận thuốc sau đó? Nửa sổ này đứng tên người chết!”

**Bạch Vô Thường:** “Sau bàn cân còn bản cũ, chưa đóng triện. Tiểu nhân chưa dám bỏ.”

**{player_name}:** “Đem cả hai bản ra. Chỗ trống cứ giữ nguyên, để người chứng kiến xem.”

**Trần Bình:** “Chuyến ta đi, ta nhận. Chuyến khác phải gọi đúng phu xe.”

**Lựa chọn:**

- **A:** Sao hai bản sổ trước mặt thủ kho.
- **B:** Xin thủ kho ghi lời giao nhận.

**Nhánh A:**

**Trần Bình:** “Ta ký đủ số trang thôi. Lời khai của ai, người ấy ký.”

**Nhánh B:**

**Bạch Vô Thường:** “Ai đưa triện, mở cửa giờ nào, tiểu nhân đều ghi. Không biết thì... xin để trống.”

### Cảnh 27 — Cổ Độc · Lô thuốc không người nhận · Đan Đỉnh Thành · Ngõ sau chợ

<!-- dlg_mq_02_nguoi_mua -->

*Ngươi vào kho cùng tốp khách mua. Một xe trục bạc dừng ở cửa tây.*

**Bạch Vô Thường:** “Khách thường nhận giữa sân. Riêng xe này... cứ đợi tối mới vào.”

**{player_name}:** “Khoan mở hòm. Ta xem dấu bánh trước.”

**Trần Bình:** “Vết vá trên trục bạc! Phiếu vận chuyển có ghi đúng chỗ ấy.”

**Lựa chọn:**

- **A:** Ghi vết vá để đối chiếu chuyến xe.
- **B:** Đánh dấu cửa tây và rút khỏi kho.

**Nhánh A:**

**Trần Bình:** “Phu sửa xe nhận ra được dấu. Nhưng nhận ra xe chưa phải nhận ra thủ phạm.”

**Nhánh B:**

*Ngươi ghi lối xe đi. Bạch Vô Thường khóa kho sau khi khách cuối ra ngoài.*

### Cảnh 28 — Cổ Độc · Lô thuốc không người nhận · Đan Đỉnh Thành · Bàn phân dược

<!-- dlg_mq_02_ngan_cham -->

**Lục Dược Trần:** “Lõi châm đen, vỏ vẫn sạch. Độc vào trước lớp sáp.”

**{player_name}:** “Người hái có thể không biết?”

**Lục Dược Trần:** “Phải. Giờ so mẻ sáp, rồi hỏi nơi đóng niêm.”

**Bạch Vô Thường:** “Còn một sạp mua cùng lô. Tiểu nhân sẽ nhờ họ niêm lại ngay.”

**Lựa chọn:**

- **A:** Ghi phép thử và cất riêng mẫu sáp.
- **B:** Tìm người mua cùng lô làm chứng.

**Nhánh A:**

**Lục Dược Trần:** “Chưa thử hết đã đặt tên độc? Cứ mang mẫu này tới Vạn Bảo đã.”

**Nhánh B:**

**Bạch Vô Thường:** “Tiểu nhân sẽ đi cùng người giữ kho. Lần này chỉ lấy phiếu, không mua thêm thuốc.”

### Cảnh 29 — Cổ Độc · Lô thuốc không người nhận · Đan Đỉnh Thành · Cửa lò

<!-- dlg_mq_02_hop_niem -->

*Hộp niêm được đóng hai dấu khác màu, một của đan sư, một của thương đội.*

**Trần Bình:** “Ta đợi ở trạm Vạn Bảo Đan Đỉnh. Chớ chạy sang tận Trúc Hải tìm!”

**Lục Dược Trần:** “Có người chứng kiến mới mở hộp. Niêm rách, báo ta ngay.”

**Bạch Vô Thường:** “Phiếu đối chiếu tiểu nhân để lại lò số ba. Đạo hữu cần cứ tới lấy.”

**Lựa chọn:**

- **A:** Gửi bản chép cho Tô Vân Hân.
- **B:** Đi cùng thương đội, giữ hộp niêm bên người.

**Nhánh A:**

**Tô Vân Hân:** “Ta nhận bản lưu. Sổ Thanh Vân giữ riêng, không gửi chung Lạc Hà.”

**Nhánh B:**

**Trần Bình:** “Thêm người hộ tống thì được. Đổi mẫu giữa đường thì không.”

## Quy Tức · Bản đồ U Lâm

### Cảnh 30 — Quy Tức · Bản đồ U Lâm · Đan Đỉnh · Trạm Vạn Bảo

<!-- dlg_mq_03_s1 -->

**Tạ Phù Sinh:** “Ta từ Vạn Bảo tới vì phiên cổ vật này: có kẻ rao bán cả sổ người mất tích.”

**Trần Bình:** “Có cả đường vào U Lâm Cổ Cốc. Ta từng chở thùng cứu thương tới đúng cửa ấy.”

**Tạ Phù Sinh:** “Bốn bản Quy Tức, chỉ một bản thật. Thu liễm khí tức thôi, đừng trông nó đỡ kiếm thay đạo hữu.”

**{player_name}:** “Ai mua tên người sống? Ta muốn xem kẻ ấy trước khi xem cổ vật.”

**Lựa chọn:**

- **A:** Xin hội chủ cho kiểm dấu triện.
- **B:** Nhận tiền công để đi vào phiên bán.
- **C:** Theo đường hậu trù tìm người vận chuyển.

**Nhánh A:**

**Tạ Phù Sinh:** “Thư phòng ở đây, cứ đối. Có tên người của ta cũng đừng lật qua.”

**Nhánh B:**

**Tạ Phù Sinh:** “Ký nhận việc, chớ ký nhận hàng! Ta thuê đạo hữu tra người mất tích, không mua thêm người.”

**Nhánh C:**

**Trần Mặc Tiêu:** “Cửa bếp ta biết. Ngươi vào trước, lối ra để ta.”

### Cảnh 31 — Quy Tức · Bản đồ U Lâm · U Lâm Cổ Cốc · Lối bảo trì

<!-- dlg_mq_03_s2 -->

*Tờ bản đồ bị sửa dẫn người mua vào ổ Thiết Giáp Hùng. Trần Bình tìm được lối bảo trì dọc bờ nước.*

**Tiêu Ngọc:** “Đệ tử lạc đã ra khỏi U Lâm. Quy Tức thật trong túi kẻ giữ bản đồ; phần điều tức ta chép đây, thử đối xem.”

**Tạ Phù Sinh:** “Có dấu Cổ Độc Phong. Chữ ký Cổ Hoàng thì chưa thấy.”

**{player_name}:** “Người giữ danh sách sẽ tới hội Lạc Hà chứ? Ta tới đó hỏi tiếp.”

**Lựa chọn:**

- **A:** Đưa người mắc kẹt ra rồi giao chứng cứ.
- **B:** Chặn kẻ giữ bản đồ bằng vũ lực.
- **C:** Đổi đường giả trên bản đồ thành dấu cảnh báo.

**Nhánh A:**

**Tiêu Ngọc:** “Ta đưa họ về trạm thuốc. Ngươi theo Trần Bình; hang ấy đừng trở vào một mình.”

**Nhánh B:**

**Trần Bình:** “Ta thu dao hắn rồi. Ngươi cần lời khai hay thêm một xác chết?”

**Nhánh C:**

**Tạ Phù Sinh:** “Ta treo bản đối chiếu ở cửa cốc. Người mua nhầm còn biết đường quay lại.”

### Cảnh 32 — Quy Tức · Bản đồ U Lâm · Đan Đỉnh · Trạm Vạn Bảo

<!-- dlg_mq_03_thu_tay -->

**Tạ Phù Sinh:** “Góc triện bị mài. Cả hai sổ cùng thiếu đúng một góc.”

**{player_name}:** “Hay hắn cho mượn triện?”

**Tạ Phù Sinh:** “Cũng có thể bán luôn cả kho! Trước hết hỏi theo sổ trực, đừng biến nó thành bảng truy nã.”

**Trần Bình:** “Có tên phu xe của ta. Để ta hỏi hắn.”

**Lựa chọn:**

- **A:** Mang bản dấu triện vào phiên bán.
- **B:** Ghi nhớ nét mòn, tránh mang giấy qua cửa soát.

**Nhánh A:**

**Tạ Phù Sinh:** “Bản gốc ta niêm lại. Người tới sau còn cần soi cùng một trang.”

**Nhánh B:**

**Tạ Phù Sinh:** “Bị chặn thì qua hậu trù. Tên người báo tin, chớ giao cho chúng.”

### Cảnh 33 — Quy Tức · Bản đồ U Lâm · Đan Đỉnh · Trạm Vạn Bảo

<!-- dlg_mq_03_tien_cong -->

**Tạ Phù Sinh:** “Tiền công đây. Cầm rồi vẫn được đáp: chưa biết.”

**{player_name}:** “Vậy ta nhận.”

**Tạ Phù Sinh:** “Ghi chỗ hẹn đi. Ta thuê đạo hữu, có hỏi địa chỉ song thân đâu?”

**Trần Bình:** “Quán trà ngoài trạm có hai lối ra. Ta thích chỗ ấy hơn trong lầu.”

**Lựa chọn:**

- **A:** Ký giao kèo chỉ báo việc đã kiểm.
- **B:** Không ghi nơi ở, hẹn tại quán trà.

**Nhánh A:**

**Tạ Phù Sinh:** “Ta cũng ký. Tin Vạn Bảo bán ra phải chịu cùng phép kiểm.”

**Nhánh B:**

**Tạ Phù Sinh:** “Đầu canh hai ta tới. Lỡ hẹn, nhắn chủ quán; đừng ngồi đợi tới sáng.”

### Cảnh 34 — Quy Tức · Bản đồ U Lâm · Đan Đỉnh · Trạm Vạn Bảo

<!-- dlg_mq_03_cua_bep -->

**Trần Mặc Tiêu:** “Bọn gánh bếp chuyển cả tráp. Ta cũng từng nhận một chuyến... tưởng bên trong là sổ thuế.”

**{player_name}:** “Vết mực trên tay ngươi là từ chuyến đó?”

**Trần Mặc Tiêu:** “Ừ. Tráp ta đã cầm. Nhưng khi ấy có tên ai trong đó, ta không biết.”

**Trần Bình:** “Phiếu công còn chứ? Giữ lấy, có ngày nhận tráp trên đó.”

**Lựa chọn:**

- **A:** Hỏi tiếp dấu mực, không ép hắn khai việc chưa biết.
- **B:** Chỉ ghi đường vận tráp, ưu tiên rút an toàn.

**Nhánh A:**

**Trần Mặc Tiêu:** “Chuyện nợ của ta để lát nữa. Tới cửa nhận hàng trước đã.”

**Nhánh B:**

**Trần Mặc Tiêu:** “Qua cửa sau là quán trà. Ta chỉ dẫn một chuyến này thôi.”

### Cảnh 35 — Quy Tức · Bản đồ U Lâm · Đan Đỉnh · Trạm Vạn Bảo

<!-- dlg_mq_03_ngoai_cong -->

*Ngoài trạm, bản sao Quy Tức đã được so đúng nét. Đó là lời dẫn điều tức, không phải lệnh đổi công pháp đang tu.*

**Trần Bình:** “Bản kê thuốc ta giữ. Hết hội phải về thương đội, ngươi chớ tính ta đi theo mãi.”

**Tiêu Ngọc:** “Trưởng lão cũng phải trả lời chuyện đệ tử mất tích. Ta sẽ hỏi nơi có người cùng nghe.”

**{player_name}:** “Ta dự suất khách tu. Tông bảo trợ khác rồi, lời hẹn ở Lạc Hà vẫn còn.”

**Lựa chọn:**

- **A:** Giữ bản đồ đã sửa để làm chứng.
- **B:** Báo các đội trước khi lên Lạc Hà.

**Nhánh A:**

**Tạ Phù Sinh:** “Dấu phiên bán của ta còn nguyên. Ai bảo đạo hữu mới vẽ, cứ tới hỏi ta.”

**Nhánh B:**

**Tiêu Ngọc:** “Ta đợi ở bàn ghi danh. Ghế chân truyền chẳng tiện hỏi chuyện này.”

## Đại Hội · Lôi đài Lạc Hà

### Cảnh 36 — Đại Hội · Lôi đài Lạc Hà · Lạc Hà · Đại Hội Tông Môn

<!-- dlg_mq_04_s1 -->

**Nhánh ký ức 1:**

**Tiêu Ngọc:** “Sổ U Lâm ta cất riêng rồi. Giờ xem sổ y vụ có khớp không.”

*Lạc Hà mở Đại Hội cho đệ tử và khách tu có người giới thiệu. Diệp Lăng bước lên lôi đài; khí tức Trúc Cơ tầng hai chưa giấu.*

**Diệp Lăng:** “Lại muốn né như trên cầu gỗ năm ấy? Hôm nay dưới chân ngươi là võ đài!”

**Tiêu Ngọc:** “Chạm vạch, nhận thua, bất tỉnh: đều phải dừng. Ta giữ sổ y vụ, hắn đừng mong chép thiếu.”

**Mạc Trường Canh:** “Tiểu hữu giữ trận bàn hay nhận thua? Giữ sức cũng được. Chuyện trong sổ còn chưa tra xong.”

**Lựa chọn:**

- **A:** Đợi Diệp Lăng lộ nhịp, phá thế tiến rồi phản công.
- **B:** Nhận thua, theo dấu người tráo phiếu y vụ.
- **C:** Ép Mạc Trường Canh giao trận bàn để chiếm thế.

**Nhánh A:**

**Diệp Lăng:** “Thì ra biết trả đòn. Được, từ giờ ta không nương tay!”

**Nhánh B:**

**Tiêu Ngọc:** “Ta ghi nhận thua. Xong rồi thì xuống cổng nam; kẻ mang sổ đang chạy về Huyết Sát Lâm.”

**Nhánh C:**

**Mạc Trường Canh:** “Trận bàn để hộ đài. Lão phu giao ra, lời dọa của ngươi vẫn còn đấy.”

### Cảnh 37 — Đại Hội · Lôi đài Lạc Hà · Lạc Hà · Đại Hội Tông Môn

<!-- dlg_mq_04_s2 -->

**Nhánh ký ức 1:**

**Tiêu Ngọc:** “Phu cáng ở Huyết Sát Lâm khai đúng tên trên phiếu thuốc. Ta ghi tên họ cạnh dòng nhận thua của ngươi nhé?”

**Nhánh ký ức 2:**

**Mạc Trường Canh:** “Tên người thắng đã ghi rồi. Giờ mở sổ ra, xét chuyện người mất tích.”

**Nhánh ký ức 3:**

**Mạc Trường Canh:** “Chỗ này ghi kết quả; bên dưới ghi góc hộ đài bị vỡ. Tiểu hữu xem đủ chưa?”

**Tiêu Ngọc:** “Khoan, đây đâu phải danh sách người thua. Những người này đều bị gọi lên Cổ Độc Phong sau hội.”

**Cổ Hoàng:** “Tiêu Ngọc. Ai cho ngươi tra việc của trưởng lão? Đưa ngọc bài cho bổn tọa.”

**Tiêu Ngọc:** “Trưởng lão muốn nhận bản sao? Xin ký cả giờ nhận. Bản gốc và lời khai đã niêm ở y vụ.”

**{player_name}:** “Ngọc, đưa người giữ sổ đi trước. Ta báo hội đồng!”

**Lựa chọn:**

- **A:** Giao bản sao cho hội đồng và giữ nhân chứng.
- **B:** Chia bản ghi cho hai nơi để tránh bị xóa.
- **C:** Tuyên bố sẽ tự bắt Cổ Hoàng trước chư vị.

**Nhánh A:**

**Tiêu Ngọc:** “Ta đưa nhân chứng đi. Ngươi chặn lối ra. Cổ Hoàng có chạy cũng mặc hắn lúc này!”

**Nhánh B:**

**Mạc Trường Canh:** “Bản này gửi Thanh Vân, bản kia lưu Lạc Hà. Đưa bút, lão phu ký nhận.”

**Nhánh C:**

**Tiêu Ngọc:** “Họ nghe cả rồi. Còn chứng cứ? Mang nó ra đây, đừng xông vào điện!”

### Cảnh 38 — Đại Hội · Lôi đài Lạc Hà · Lạc Hà · Đại Hội Tông Môn

<!-- dlg_mq_04_re_cay -->

*Diệp Lăng dồn đòn từ đầu trận. Ngươi giữ trận bàn khỏi vỡ, chờ hắn lặp lại bộ pháp rồi đổi góc.*

**Diệp Lăng:** “Ngươi giấu hỏa khí này từ bao giờ?”

**{player_name}:** “Lúc ngươi mải xem thường ta.”

*Diệp Lăng trượt khỏi vạch. Trọng tài dừng trận trước khi đòn sau rơi xuống.*

**Lựa chọn:**

- **A:** Giao lại trận bàn nguyên vẹn, xác nhận thắng đúng lệ.
- **B:** Giữ người định sửa kết quả ở mép đài.

**Nhánh A:**

**Mạc Trường Canh:** “Khoan dọn đài. Lão phu ghi tên người thắng đã.”

**Nhánh B:**

**Tiêu Ngọc:** “Ta gọi thêm hai người giữ sổ. Ngươi ở đây, để họ hỏi tận mặt.”

### Cảnh 39 — Đại Hội · Lôi đài Lạc Hà · Lạc Hà · Đại Hội Tông Môn

<!-- dlg_mq_04_gia_tin -->

*Tên ngươi nằm ở cột nhận thua. Ngoài Huyết Sát Lâm, một phu cáng bị bỏ lại cạnh sổ giả.*

**{player_name}:** “Mặc kẻ cầm sổ. Chân ngươi còn bước được chứ?”

**Tiêu Ngọc:** “Ta chờ ở bìa rừng. Đưa người sống ra đã; sổ giả để họ nhận mặt từng tên.”

*Trong lều y vụ cũ có phiếu thuốc mang dấu Cổ Độc Phong, ghi ngày trước trận đấu.*

**Lựa chọn:**

- **A:** Cứu phu cáng, lấy lời khai có người chứng.
- **B:** Đánh dấu lều, gọi y sư vào lấy bản niêm.

**Nhánh A:**

**Tiêu Ngọc:** “Thua trên đài, cứu người dưới rừng. Ta chép cả hai, ngươi đừng gạch dòng nào.”

**Nhánh B:**

*Ngươi giữ lối. Y sư đưa cả người lẫn sổ ra trước khi lều bị đốt.*

### Cảnh 40 — Đại Hội · Lôi đài Lạc Hà · Lạc Hà · Đại Hội Tông Môn

<!-- dlg_mq_04_khach_khong_moi -->

*Trận bàn chỉ ra nhịp chuyển chân của Diệp Lăng. Ngươi ép hắn ra ngoài vạch nhưng làm vỡ một góc hộ đài.*

**Mạc Trường Canh:** “Thắng thua ghi theo lệ. Hộ đài ai làm hỏng, ai dọa người, cũng ghi đủ tên.”

**Diệp Lăng:** “Để xem Cổ trưởng lão nói sao về chuyện này!”

**{player_name}:** “Nhớ kể cả phiếu chữa thương ngươi đã đổi.”

**Lựa chọn:**

- **A:** Nhận trách nhiệm sửa hộ đài với Mạc Trường Canh.
- **B:** Giữ mảnh trận bàn làm bằng chứng đòn vượt lệ.

**Nhánh A:**

**Mạc Trường Canh:** “Lão phu nhớ lời hẹn rồi. Lĩnh thưởng xong, đừng lẻn đi mất.”

**Nhánh B:**

**Mạc Trường Canh:** “Muốn giữ thì ký nhận. Hộ đài còn chờ chính cái trận bàn ấy để sửa đấy.”

### Cảnh 41 — Đại Hội · Lôi đài Lạc Hà · Lạc Hà · Đại Hội Tông Môn

<!-- dlg_mq_04_hop_tre -->

*Đại Hội khép sổ. Cổ Hoàng rời ghế trước lễ trao thưởng; Diệp Lăng đi cùng hắn.*

**Mạc Trường Canh:** “Lão phu về trông ẩn trận Thanh Mộc Cốc. Cần hỏi trận độc thì tới đó.”

**Tiêu Ngọc:** “Ta đi xin danh sách lĩnh thuốc. Quá ba ngày chưa có tin, hỏi gác cổng nam. Tránh đệ tử Cổ Độc Phong.”

**{player_name}:** “Ba ngày. Ta nhớ. Còn ngươi, tìm sẵn đường ra rồi hãy vào.”

**Lựa chọn:**

- **A:** Hẹn trở lại gặp Mạc Trường Canh.
- **B:** Giữ dấu người đeo mặt nạ ở ghế Cổ Độc Phong.

**Nhánh A:**

**Mạc Trường Canh:** “Chỗ sửa trận bàn còn để cho tiểu hữu. Mang lời hẹn tới, đừng chỉ mang câu hỏi.”

**Nhánh B:**

**Tiêu Ngọc:** “Ta mới ghi được dáng người. Chưa rõ là ai thì đừng gọi tên; nhân chứng còn ở đây.”

## Ngọc vỡ · Lối ra hẻm núi

### Cảnh 42 — Ngọc vỡ · Lối ra hẻm núi · Lạc Hà · Hẻm núi Cổ Độc Phong

<!-- dlg_mq_05_s1 -->

**Nhánh ký ức 1:**

**Tiêu Ngọc:** “Người ngươi cứu ở Huyết Sát Lâm báo chốt cửa nam. Nhờ hắn, nhóm đầu mới ra được.”

**Nhánh ký ức 2:**

**Tiêu Ngọc:** “Diệp Lăng thua xong bị gọi về Cổ Độc Phong. Ta lần theo phiếu y vụ... Người bị giữ ở ngay dưới đó.”

*Cuối Trúc Cơ, ngươi nhận phù báo động ở Lạc Hà. Đường xuống Cổ Độc Phong bị khóa; Tiêu Ngọc đã đưa các đệ tử bị giữ ra hẻm núi.*

**Tiêu Ngọc:** “Thuốc có huyết cổ... Ta mở được cửa rồi. Hắn lấy mất một phần Hàn Băng Cốt. Đừng đứng đó, đưa cáng đi!”

**Cổ Hoàng:** “Trúc Cơ mà đòi giữ người trước mặt bổn tọa? Buông sổ xuống, may ra còn đủ hai tay.”

**Hách Liên Như:** “Hách Liên Như! Ta dẫn đoàn trẻ, còn ngươi? Thôi, qua suối trước. Ta giữ cửa!”

**Lựa chọn:**

- **A:** Cùng Hách Liên Như đưa đoàn người ra hẻm.
- **B:** Dùng khói che lối, kéo cả nhóm qua suối.
- **C:** Giật Cốt Ngọc của Hách Liên Như để mở đường riêng.

**Nhánh A:**

**Hách Liên Như:** “Chiếc cáng đầu giao ngươi. Tiêu Ngọc ở đó. Ta đếm người phía sau!”

**Nhánh B:**

**Hách Liên Như:** “Bám dây! Hết khói là rút, đồ rơi bỏ lại!”

**Nhánh C:**

**Hách Liên Như:** “Đem ngọc lại đây! Còn cả đoàn mắc sau cửa hộ trận!”

### Cảnh 43 — Ngọc vỡ · Lối ra hẻm núi · Lạc Hà · Hẻm núi Cổ Độc Phong

<!-- dlg_mq_05_s2 -->

**Nhánh ký ức 1:**

*Tín vật tông chủ đáp lời gọi. Người tiếp viện giữ cửa phía trên, chặn Cổ Hoàng trước khi hắn xuống suối.*

**Nhánh ký ức 2:**

*Không có tín vật gọi tiếp viện. Hách Liên Như đốt dây chốt, khóa cửa sau khi đoàn cuối ra suối; Cổ Hoàng phải vòng đường khác.*

*Hàn Băng Hộ Thuẫn vỡ ở cửa hẻm. Tiêu Ngọc ngã xuống sau khi đẩy cáng cuối qua vạch an toàn.*

**Tiêu Ngọc:** “Tên họ... ta để ở y vụ. Khi tố cáo hắn, nhớ chép cả họ vào.”

**{player_name}:** “Tiêu Ngọc, nghe ta. Dưỡng Hồn Ngọc còn đây. Ta giữ được phần hồn này.”

**Hách Liên Cốt:** “Hách Liên Cốt, chủ nhân viên ngọc ấy. Hồn còn một đường dẫn. Muốn dùng Cốt Ngọc, gọi cả trại tới nghe đã.”

**Lựa chọn:**

- **A:** Nhận phép thử của lão tổ để xin giữ hồn công khai.
- **B:** Ghi giao kèo mượn ngọc và thời hạn báo tin.
- **C:** Cưỡng đoạt mạch Bạch Hổ để ép ngọc giữ hồn.

**Nhánh A:**

**Hách Liên Cốt:** “Ba thế quyền, đủ. Ngọc này lão phu cho mượn. Xin chư vị trong trại làm chứng.”

**Nhánh B:**

**Hách Liên Cốt:** “Chưa biết cách cứu thì đừng hẹn ngày nàng tỉnh. Ngươi có thể báo thật tình trạng nàng chứ?”

**Nhánh C:**

**Hách Liên Như:** “Hồn giữ được rồi? Vậy để ta xem vết rạn hộ trận. Ta còn phải vá trước khi trời tối.”

### Cảnh 44 — Ngọc vỡ · Lối ra hẻm núi · Lạc Hà · Hẻm núi Cổ Độc Phong

<!-- dlg_mq_05_ho_tong -->

*Cổ Hoàng đánh sập mép đường. Ngươi giữ cáng, Tiêu Ngọc đóng một lớp băng chắn mảnh đá.*

**Tiêu Ngọc:** “Đừng đỡ! Qua khúc ngoặt rồi... khiên này ta còn giữ được.”

**Hách Liên Như:** “Đứa trẻ cuối đã qua! Bên kia trống, đặt cáng xuống đó!”

**{player_name}:** “Ta ở đây. Thêm khúc ngoặt này thôi, rồi cùng rút!”

**Lựa chọn:**

- **A:** Đưa trẻ tới trạm rồi quay lại giữ cáng.
- **B:** Giữ cửa suối cho người hộ tống đưa trẻ ra.

**Nhánh A:**

**Hách Liên Như:** “Đủ người! Tránh tay ra, ta khóa cổng!”

**Nhánh B:**

**Hách Liên Như:** “Ta đi cuối! Ngọc đã chỉ chốt rồi. Ngươi giữ chiếc cáng phía trước cho vững!”

### Cảnh 45 — Ngọc vỡ · Lối ra hẻm núi · Lạc Hà · Hẻm núi Cổ Độc Phong

<!-- dlg_mq_05_hoa_mu -->

*Khói che được tầm mắt, không che được thần thức Kết Đan. Tiêu Ngọc để lại băng ảnh dẫn đòn sang vách trống.*

**{player_name}:** “Nghe dây kéo mà đi. Hắn tới gần rồi, đừng gọi tên!”

**Hách Liên Như:** “Đoàn trẻ xuống lối thấp! Thấy dấu trên đá thì rẽ!”

**Tiêu Ngọc:** “Qua đòn này ta thu băng ảnh. Cứ chạy! Đừng quay lại đợi cái bóng ấy!”

**Lựa chọn:**

- **A:** Giữ kế hoạch khói, không tách đoàn.
- **B:** Ghi hướng Cổ Hoàng đánh để chọn lối rút.

**Nhánh A:**

**Hách Liên Như:** “Qua suối hết rồi. Che đèn lại! Đừng dẫn hắn tới trạm.”

**Nhánh B:**

*Ngươi thấy hắn giữ cửa đông. Cả đoàn rời hẻm qua lối thấp trước đòn kế.*

### Cảnh 46 — Ngọc vỡ · Lối ra hẻm núi · Lạc Hà · Hẻm núi Cổ Độc Phong

<!-- dlg_mq_05_cong_dong -->

*Cốt Ngọc mở được một khe hộ trận. Đoàn sau bị kẹt ngoài ánh sáng ấy.*

**Tiêu Ngọc:** “Chỉ đủ hai người? Ta không đi. Trả ngọc cho nàng!”

**Hách Liên Như:** “Vậy ngươi giữ ngọc, giữ luôn cổng! Ta đưa lũ trẻ qua!”

**{player_name}:** “Hắn tới khúc ngoặt rồi! Nhanh!”

**Lựa chọn:**

- **A:** Trả Cốt Ngọc và giúp giữ cổng.
- **B:** Giữ ngọc, chặn đòn cho đoàn sau rút.

**Nhánh A:**

**Hách Liên Như:** “Đưa đây. Chuyện ngươi giật ngọc để sau; còn người mắc ở cửa!”

**Nhánh B:**

**Hách Liên Như:** “Người đã qua đủ. Giờ tính chuyện viên ngọc ngươi lấy của trại.”

### Cảnh 47 — Ngọc vỡ · Lối ra hẻm núi · Lạc Hà · Hẻm núi Cổ Độc Phong

<!-- dlg_mq_05_ten_tren_da -->

*Đường trong Dưỡng Hồn Ngọc còn một tiếng tiêu rất mỏng. Tiêu Ngọc chưa tỉnh, cũng chưa thể trả lời.*

**Hách Liên Như:** “Hắn đưa Diệp Lăng trốn rồi. Người được thả đều khai cùng một thứ: huyết cổ.”

**Trần Bình:** “Hàn Ngọc Tủy, ta đi hỏi. Còn ngươi ngồi xuống uống thuốc. Sức này ra khỏi trạm còn khó.”

**{player_name}:** “Đưa ta cả hai danh sách. Người còn sống, người đã mất... tên ai cũng phải tới nơi.”

**Lựa chọn:**

- **A:** Giữ bản dập danh sách ở đá hẻm núi.
- **B:** Hỏi kỹ giờ phát thuốc đêm xảy ra biến cố.

**Nhánh A:**

*Trần Bình giữ bản thứ hai. Không còn bản sổ nào chỉ do một người trông.*

**Nhánh B:**

**Trần Bình:** “Đây, phiếu thuốc dẫn vào kho Huyết Ma Tông. Đọc cho rõ chữ Ma, đừng tới nhầm Huyết Sát Môn hỏi tội.”

## Thương Khung · Một đường giữ hồn

### Cảnh 48 — Thương Khung · Một đường giữ hồn · Đường về · Sân nhà cũ

<!-- dlg_q_main_thuong_khung_ve_nha -->

*Trước chuyến đi Thương Khung, ngươi trở về nhà. Cha đang sửa khung cửa, mẹ vẫn giữ chiếc bát sứt năm xưa.*

**Mẹ:** “Lá thư này mẹ đọc mãi. Thấy con về mới dám cất. Tiêu Ngọc... vẫn chưa tỉnh phải không?”

**Trần Bình:** “Phiếu trả nợ đủ đây. Túi Càn Khôn cũng đây. Còn đường về nhà, thứ ấy không gói hộ ngươi được.”

**{player_name}:** “Con còn phải tìm thuốc. Lần này con ghi rõ nơi đi, tới đâu sẽ gửi thư về đó.”

**Lựa chọn:**

- **A:** Ở lại sửa cửa và kể đủ chuyện cho song thân.
- **B:** Đưa phiếu trả nợ, hẹn một lần về dài hơn.
- **C:** Nhờ Trần Bình giữ liên lạc với cả hai gia đình.

**Nhánh A:**

*Cha để ngươi giữ thanh gỗ, không hỏi cảnh giới cao tới đâu. Trần Bình chờ ngoài ngõ tới khi việc xong.*

**Nhánh B:**

**Mẹ:** “Nợ tiền đã hết. Còn lời hẹn của con? Không về được thì gửi mẹ một lá thư.”

**Nhánh C:**

**Trần Bình:** “Thư ta mang được. Chuyện chưa hỏi, ngươi tự hỏi, đừng trông ta bịa hộ.”

### Cảnh 49 — Thương Khung · Một đường giữ hồn · Thương Khung · Hành lang trọng lực

<!-- dlg_q_main_thuong_khung_trong_luc -->

**Kiếm Vô Ngân:** “Kiếm Vô Ngân, Thiên Kiếm Các. Nghe chuông chứ? Ba tiếng, nó lặp bước. Không cần chịu đủ năm tầng trọng lực để thử.”

**Tô Mộc Thanh:** “Tô Mộc Thanh, Vạn Hoa Cốc. Ta lấy dược. Có ai bị thương thì đưa ra trước, quả chia sau. Các vị thuận chứ?”

**Trần Bình:** “Bốn chìa, mỗi bên một chiếc. Mở tới cửa nào ta ghi cửa ấy; đừng để sót người trong hành lang.”

**{player_name}:** “Ta tìm Hàn Ngọc Tủy. Quả kết đan cứ chia đúng phần đã hẹn.”

**Lựa chọn:**

- **A:** Giữ cửa cho cả đội, lấy chìa sau lượt chuông.
- **B:** Đối chiếu trận bàn Trần Bình với khóa đá.
- **C:** Thương lượng đổi phần quả lấy Hàn Ngọc Tủy.

**Nhánh A:**

**Kiếm Vô Ngân:** “Đủ ba tiếng mới đổi cửa. Khôi lỗi khựng ở nhịp trống, để ta.”

**Nhánh B:**

**Trần Bình:** “Đừng thò tay! Khóa thứ tư mòn ngược. Đổi đường dẫn là được.”

**Nhánh C:**

**Tô Mộc Thanh:** “Ghi phần chia ở đây đã. Vào kho rồi mới bàn thì ai cũng sẽ bảo nhớ khác.”

### Cảnh 50 — Thương Khung · Một đường giữ hồn · Thương Khung · Phòng dược

<!-- dlg_q_main_thuong_khung_duong_hon -->

*Hàn Ngọc Tủy hòa vào Dưỡng Hồn Ngọc. Tiếng tiêu giữ được trọn một âm, chưa thành lời.*

**Tô Mộc Thanh:** “Mạch hồn đỡ tán rồi. Còn thiếu Cửu Diệp Hàn Liên và người Hóa Thần dẫn trận. Không có khoản thế mạng nào cả.”

**Kiếm Vô Ngân:** “Ta đưa tới cửa cốc. Ngươi tìm ra trận Cổ Hoàng thì báo. Phần đó có ta.”

**{player_name}:** “Ta mang cả lời dặn về. Ai muốn rời đi, cứ rời; viên ngọc này không phải khế bắt người theo ta.”

**Lựa chọn:**

- **A:** Chia bản dược đồ cho cả đội rồi trở về.
- **B:** Xin Mộc Thanh ghi rõ các giới hạn của pháp trận.

**Nhánh A:**

**Tô Mộc Thanh:** “Bản này ngươi cầm. Tin Thần Mộ có trước thì ta báo, khỏi tới cửa cốc hỏi mỗi ngày.”

**Nhánh B:**

**Tô Mộc Thanh:** “Để ta ghi rõ: hồn đã tan thì không gọi được. Không đổi hồn. Nàng không nhận trận thì dừng.”

## Tâm Ma · Người đứng sau tấm gương

### Cảnh 51 — Tâm Ma · Người đứng sau tấm gương · Tĩnh thất · Dấu kết anh

<!-- dlg_q_main_tam_ma_so_tam_so_tam -->

*Sau khi kết anh, gương lưu ảnh trong tĩnh thất hiện lại khoảnh khắc tâm ma chất vấn. Thân thể đã qua đột phá, câu hỏi ấy vẫn cần lời đáp.*

**Bóng gương:** “Nàng tỉnh mà không cần ngươi thì sao? Ngươi còn muốn cứu nàng đến vậy không?”

**{player_name}:** “Có. Những việc ta làm sai, nàng tỉnh lại cũng chẳng hóa đúng. Ta không đòi nàng trả bằng cả đời.”

**Tô Mộc Thanh:** “Ta chờ ngoài cửa. Cần người làm chứng thì gọi; muốn nhìn tiếp, ta không cản.”

**Lựa chọn:**

- **A:** Kiên định sơ tâm: cứu người mà vẫn nhận trách nhiệm.
- **B:** Nhìn thẳng phần sát ý đã dùng để vượt đường dài.
- **C:** Gọi một người đồng hành nghe điều bản thân đã giấu.

**Nhánh A:**

*Bóng gương không biến mất; nó ngừng nói hộ. Ngươi tự kể cả những lần đã bỏ chạy hoặc làm người khác đau.*

**Nhánh B:**

**Tô Mộc Thanh:** “Nhìn kỹ rồi gọi tên nó. Ngươi muốn giết, hay đang tự bảo đó là quyết tâm?”

**Nhánh C:**

**Tô Mộc Thanh:** “Nói tiếp đi. Ta ở đây nghe. Còn tha thứ... phải hỏi người ngươi đã làm hại.”

### Cảnh 52 — Tâm Ma · Người đứng sau tấm gương · Tĩnh thất · Mặt gương

<!-- dlg_q_main_tam_ma_so_tam_doi_chieu -->

**Nhánh ký ức 1:**

**Tô Mộc Thanh:** “Dấu Ma Anh rồi. Thở chậm lại. Ta giữ cửa, ngươi còn nghe được thì ta còn chỉ cách Đoạn Ma.”

**Nhánh ký ức 2:**

**Tô Mộc Thanh:** “Thanh Liên đã ổn. Ngươi nghe rõ ta hỏi gì chứ? Tốt. Lần sau làm sai cũng phải nghe cho rõ như vậy.”

*Trên bàn là lời khai, không phải bảng công trạng. Có chữ của người đồng ý với ngươi, có chữ bác bỏ.*

**Tô Mộc Thanh:** “Thanh Liên hay Ma Anh, gương soi dấu kết anh thôi. Ra khỏi đây, bước chân vẫn là ngươi tự chọn.”

**{player_name}:** “Bản lời khai kia nữa. Người ấy chưa tha thứ cho ta; đừng cất riêng chỉ còn bản của ta.”

**Tô Mộc Thanh:** “Tẩy Tủy Đoạn Ma có thể dùng. Cần ngươi tỉnh táo làm theo. Không cần người thế mạng.”

**Lựa chọn:**

- **A:** Để nguyên các lời khai, xin cách thanh tẩy.
- **B:** Ghi thêm việc phải đền bù trước khi dùng pháp đồ.
- **C:** Giữ dấu kết anh, hẹn kiểm lại trước Hóa Thần.

**Nhánh A:**

**Tô Mộc Thanh:** “Pháp đồ ở đây. Tay còn run thì cứ đọc đã, chưa phải đáp ngay.”

**Nhánh B:**

*Ngươi ghi tên người cần gặp riêng, không gạch đi chỉ vì đã đưa linh thạch.*

**Nhánh C:**

**Tô Mộc Thanh:** “Được, để sau. Pháp đồ ta giữ, cửa tĩnh thất cũng không khóa.”

### Cảnh 53 — Tâm Ma · Người đứng sau tấm gương · Tĩnh thất · Bình minh

<!-- dlg_q_main_tam_ma_so_tam_tay_ma -->

*Ngoài cửa, y sư đổi phiên. Lựa chọn cuối không cần người vỗ tay hoặc một lời thề trước điện.*

**Tô Mộc Thanh:** “Dùng ngay hay mang bản sao đi? Chọn cách nào, trước trận hồi sinh ta cũng phải kiểm lại cùng ngươi.”

**{player_name}:** “Cứ kiểm. Đừng vì ta giục cứu Ngọc mà bỏ sót dấu này.”

*Ánh trên gương dừng ở đúng gương mặt đang nhìn nó.*

**Lựa chọn:**

- **A:** Tẩy Tủy Đoạn Ma rồi nhận lại bản ghi.
- **B:** Giữ bản pháp đồ, chấp nhận kiểm lại khi cần.

**Nhánh A:**

**Tô Mộc Thanh:** “Mạch huyết sát lắng rồi. Đừng đốt bản ghi; ta vừa tẩy mạch, chưa xóa được việc ngươi làm.”

**Nhánh B:**

**Tô Mộc Thanh:** “Ta khoanh chỗ chưa xử lý. Tới lúc dựng trận, hai người cùng kiểm lại chỗ này.”

## Phá trận · Nợ người trong điện

### Cảnh 54 — Phá trận · Nợ người trong điện · Thanh Vân Sơn Môn - Chấp Pháp Đường

<!-- dlg_mq_06_s1 -->

*Đầu Nguyên Anh, liên minh lần tới trận thất Cổ Hoàng giấu dưới Chấp Pháp Đường Thanh Vân. Hoàng Phong Tử bị dùng làm mắt huyết cổ.*

**Hoàng Phong Tử:** “Còn nghe! Cắt tay trái trước... đừng chạm đèn giữa điện!”

**Cổ Hoàng:** “Muốn phá trận? Vậy bỏ lão ta đi. Hay các ngươi vẫn muốn giữ cả hai?”

**Tô Vân Hân:** “Ta giữ thêm được một nhịp! Cứu trưởng lão, hạ sát ngắt cổ, hay khóa trận thất? Chọn đi!”

**Lựa chọn:**

- **A:** Giữ Hoàng Phong Tử sống, cắt đường cổ nhập.
- **B:** Hạ sát Hoàng Phong Tử để ngắt mắt trận ngay.
- **C:** Phong kín trận thất, cách ly Hoàng Phong Tử.

**Nhánh A:**

**Tô Vân Hân:** “Đổi tay thì báo ta. Bên này còn người giữ, đạo hữu đừng ôm hết!”

**Nhánh B:**

**Tô Vân Hân:** “Ta nghe rồi. Trận ta vẫn phá. Còn quyết định ấy, đừng ghi tên ta vào cùng.”

**Nhánh C:**

**Hoàng Phong Tử:** “Khóa cửa. Còn tỉnh lão phu gõ ba tiếng. Có gọi tên cũng đừng vội mở!”

### Cảnh 55 — Phá trận · Nợ người trong điện · Thanh Vân Sơn Môn - Chấp Pháp Đường

<!-- dlg_mq_06_s2 -->

**Nhánh ký ức 1:**

**Tô Vân Hân:** “Lời khai về Hoàng Phong Tử ta đã nộp. Dù phá được trận, ta cũng không rút lại.”

**Nhánh ký ức 2:**

**Hoàng Phong Tử:** “Lão phu ký được. Đưa bút đây, đừng vội cúi đầu tạ ơn.”

**Nhánh ký ức 3:**

**Thẩm Thanh Xuyên:** “Chưa mở trận thất. Hoàng Phong Tử vẫn bên trong; mỗi phiên đều có y sư kiểm độc.”

*Mắt huyết cổ bị cắt. Kiếm Vô Ngân khóa đường trên, Tô Mộc Thanh giữ y trận cho người phía dưới. Cổ Hoàng không còn mượn mạng người để chuyển đòn.*

**Cổ Hoàng:** “Ôm mảnh hồn ngần ấy năm... Ngươi tới đây chỉ để giết bổn tọa?”

**{player_name}:** “Để ngươi không bắt thêm ai phải ôm một mảnh hồn về.”

*Cổ Hoàng chết khi huyết đan vỡ. Diệp Lăng bị bắt ở cửa sau; liên minh niêm phong công pháp huyết cổ của hắn.*

**Lựa chọn:**

- **A:** Giao hồ sơ cho các bên cùng đối chiếu.
- **B:** Để Thanh Vân điều tra trách nhiệm ngay trong tông.
- **C:** Công bố lời khai để người nhà được nhận tin.

**Nhánh A:**

**Thẩm Thanh Xuyên:** “Ai gộp tên người chết vào một dòng thế này? Tách ra. Bổn tọa cho sao từng bản.”

**Nhánh B:**

**Thẩm Thanh Xuyên:** “Có người của bổn tọa thì cứ hỏi. Hồ sơ đặt đây, các vị cùng chứng kiến.”

**Nhánh C:**

**Tô Vân Hân:** “Đừng treo công cáo vội. Để ta tới từng nhà báo trước.”

### Cảnh 56 — Phá trận · Nợ người trong điện · Thanh Vân Sơn Môn · Tĩnh thất Chấp Pháp Đường

<!-- dlg_mq_06_giu_nguoi -->

*Huyết cổ rời cánh tay Hoàng Phong Tử, lao về phía đèn giữa điện.*

**Hoàng Phong Tử:** “Cổ tay... ngày thuốc vào điện khắc trên giáp xương. Lấy ra trước khi cháy!”

**Tô Vân Hân:** “Ta giữ mạch thở. Đạo hữu giữ phù hay đọc giáp? Báo rõ để ta biết tay nào trống.”

**{player_name}:** “Xong ta báo. Rồi đổi tay.”

**Lựa chọn:**

- **A:** Giữ phù cho trưởng lão qua cơn.
- **B:** Đọc giáp xương, giao Vân Hân giữ phù.

**Nhánh A:**

**Hoàng Phong Tử:** “Tỉnh... lão phu còn tỉnh. Những người chết trong điện, lão phu sẽ khai đủ.”

**Nhánh B:**

**Tô Vân Hân:** “Ta còn giữ được. Đọc xong đưa giáp ra ngoài ngay, đèn bén tới rồi!”

### Cảnh 57 — Phá trận · Nợ người trong điện · Thanh Vân Sơn Môn · Sân Chấp Pháp Đường

<!-- dlg_mq_06_ghe_trong -->

*Đèn giữa điện tắt, chỗ Hoàng Phong Tử đứng chỉ còn đạo bào. Tô Vân Hân nhặt mảnh phù chưa dùng.*

**Tô Vân Hân:** “Ta sẽ khai đạo hữu đã ngắt trận. Cũng sẽ khai trước nhát kiếm ấy, trưởng lão còn nói được.”

**{player_name}:** “Ngươi cứ khai đủ. Ta không xin giấu.”

*Ngoài cửa, người ghi khẩu cung để trống một ghế.*

**Lựa chọn:**

- **A:** Khai rõ việc hạ sát, không đổi lời của người chứng.
- **B:** Giữ khoảng cách, nộp lời khai qua chấp sự.

**Nhánh A:**

**Tô Vân Hân:** “Ta nộp bản riêng. Hai bản có chỗ khác thì giữ cả hai, đừng sửa cho khớp.”

**Nhánh B:**

**Tô Vân Hân:** “Việc công gửi qua chấp sự. Những lời hẹn khác... ta không nhận nữa.”

### Cảnh 58 — Phá trận · Nợ người trong điện · Thanh Vân Sơn Môn · Hành lang tĩnh thất

<!-- dlg_mq_06_phong_kin -->

*Cửa trận thất đóng lại. Ba tiếng gõ vang lên rồi ngừng, đúng nhịp Hoàng Phong Tử đã dặn.*

**Tô Vân Hân:** “Ba tiếng... Khoan mở! Ai biết huyết cổ có gõ được như thế không?”

**{player_name}:** “Đưa dụng cụ thử độc tới. Những người còn lại lui xa cửa!”

**Thẩm Thanh Xuyên:** “Canh cả trong lẫn ngoài. Chưa có lệnh, ai cũng không được chạm khóa.”

**Lựa chọn:**

- **A:** Ở lại canh ngoài tĩnh thất.
- **B:** So ngày nhận thuốc để tìm cách mở an toàn.

**Nhánh A:**

**Thẩm Thanh Xuyên:** “Bổn tọa ghi ngươi vào phiên này. Mệt thì gọi người thay, cửa không được bỏ trống.”

**Nhánh B:**

**Tô Vân Hân:** “Đúng ngày sửa sổ Cổ Độc Phong. Để ta đưa mẻ thuốc này cho đan sư xem.”

### Cảnh 59 — Phá trận · Nợ người trong điện · Thanh Vân Sơn Môn · Ngoài Chấp Pháp Đường

<!-- dlg_mq_06_so_trang -->

*Một trang trắng cắt dở che tên Thẩm Mặc trong sổ giao hàng. Dấu đen trên trang không tan cùng huyết cổ.*

**Kiếm Vô Ngân:** “Cổ Hoàng chết rồi. Vết tích nào chưa hiểu thì để đó, đừng cứ viết tên hắn vào.”

**Tô Mộc Thanh:** “Thần Mộ có tin Cửu Diệp Hàn Liên. Nếu đúng, món còn thiếu cho Tiêu Ngọc ở đó.”

**{player_name}:** “Trả hồ sơ cho người giữ sổ đã. Rồi đi Thần Mộ, Ngọc vẫn đang đợi thuốc.”

**Lựa chọn:**

- **A:** Giữ bản sao có tên Thẩm Mặc.
- **B:** Đánh dấu nghi vấn để hỏi lại sau.

**Nhánh A:**

**Kiếm Vô Ngân:** “Bản thứ hai ta mang. Tới Trung Châu hỏi Thần Mộ trước; dọc đường đừng thấy tên nào cũng rẽ đi truy.”

**Nhánh B:**

**Tô Mộc Thanh:** “Chỗ chưa rõ ta ghi mặt sau. Khi sao nhớ lật giấy, đừng chép thành tội danh.”

## Vạn Tông · Cửa Thần Mộ

### Cảnh 60 — Vạn Tông · Cửa Thần Mộ · Trung Châu · Sảnh Vạn Tông

<!-- dlg_q_main_van_tong_than_mo_van_tong -->

*Hội Vạn Tông quy tụ mười hai Thánh Địa. Đây không phải lôi đài Lạc Hà năm xưa; vị trí trong mười suất đầu quyết định đường vào Thần Mộ.*

**Kiếm Vô Ngân:** “Đội ta có suất vào rồi. Thu kiếm đi, không cần thách nốt mọi Nguyên Anh ở Trung Châu.”

**Tô Mộc Thanh:** “Ta ghi Hàn Liên vào mục đích chuyến đi nhé? Cả đội phải biết vì sao ta chọn đường ấy.”

**{player_name}:** “Nếu rút, người đầu giữ lối tới khi người cuối ra. Ta cũng vậy.”

**Lựa chọn:**

- **A:** Ghi giao ước cứu người trước chia chiến lợi phẩm.
- **B:** Thống nhất giới hạn mỗi người có thể đảm nhận.
- **C:** Đề nghị công khai đường về với các đội cùng vào.

**Nhánh A:**

**Kiếm Vô Ngân:** “Ký ở đây? Được. Kiếm ta mở cửa, ai chậm thì ta giữ cửa cho.”

**Nhánh B:**

**Tô Mộc Thanh:** “Một lượt chuông thôi. Hết lượt phải thay ta, hoa còn trên bệ cũng phải thay.”

**Nhánh C:**

*Hai đội nhận bản đường rút và trả lại dấu vùng đổ vỡ họ đã thấy.*

### Cảnh 61 — Vạn Tông · Cửa Thần Mộ · Thần Mộ · Trận gương vỡ

<!-- dlg_q_main_van_tong_than_mo_than_mo -->

*Không gian Thần Mộ sụp từng mảng. Bóng phân thân chặn lối mang đúng binh khí và những lời ngươi vừa nói.*

**Kiếm Vô Ngân:** “Đổi chỗ. Nó học được kiếm của ngươi, chưa biết nhường đường cho kiếm của ta.”

**Tô Mộc Thanh:** “Bệ giữa! Lấy một gốc, giữ cả rễ. Đừng đụng các mầm kia, mạch lạnh đang nhờ chúng chống đỡ.”

**{player_name}:** “Không kịp thì bỏ trang công pháp bên trái. Ta không quay lại lấy nó.”

**Lựa chọn:**

- **A:** Đổi vị trí với đồng đội để vượt phân thân.
- **B:** Bỏ gian cổ vật, ưu tiên rễ Hàn Liên và người.
- **C:** Gọi đội bên cạnh cùng mở đường rút.

**Nhánh A:**

**Kiếm Vô Ngân:** “Nó lặp đòn rồi. Giữa trống, ngươi qua! Trái để ta.”

**Nhánh B:**

**Tô Mộc Thanh:** “Rễ còn nguyên. Còn công pháp, sao trang chỉ đường là đủ. Ngươi định vác cả bệ đá ra sao?”

**Nhánh C:**

*Đội từng nhận bản đường về kéo dây qua khe. Thêm người giữ được cửa, không ai phải đứng làm cột trận.*

### Cảnh 62 — Vạn Tông · Cửa Thần Mộ · Trung Châu · Trạm hồi sức

<!-- dlg_q_main_van_tong_than_mo_han_lien -->

*Cửu Diệp Hàn Liên được đặt cạnh Dưỡng Hồn Ngọc. Một vệt sáng đáp lại tiếng gọi, rồi ngừng ở lớp niêm ngoài.*

**Tô Mộc Thanh:** “Dược liệu đủ rồi, đừng vội bày trận. Hóa Thần Kiếp ngươi vẫn phải tự vượt trên đạo lộ đã chọn.”

**Kiếm Vô Ngân:** “Ba Ma Tôn đã lui. Liên minh cắt được hậu cần; ta giữ cửa tây, hai cửa kia có đội khác.”

**{player_name}:** “Vậy gửi đủ tên các đội. Cả bản tổn thất nữa, đừng chỉ gửi chiến báo thắng.”

**Lựa chọn:**

- **A:** Gửi tên người hộ trận cùng bản báo về Lạc Hà.
- **B:** Ở lại đủ phiên chăm sóc rồi lên đường tu luyện.

**Nhánh A:**

**Tô Mộc Thanh:** “Ta gửi báo cáo y vụ trước. Về rồi ghé thăm người còn sống nữa, họ vẫn hỏi tin ngươi.”

**Nhánh B:**

**Kiếm Vô Ngân:** “Phiên sau ta trực. Đi nghỉ. Lên đường còn phải gặp kiếp vân.”

## Hư Không · Đường về của người sống

### Cảnh 63 — Hư Không · Đường về của người sống · Đỉnh Vong Hư Nhai

<!-- dlg_mq_07_s1 -->

**Nhánh ký ức 1:**

**Tô Vân Hân:** “Ta tới giữ người trong trận. Chuyện riêng không còn gì để nói; Hoàng Phong Tử, ta vẫn nhớ.”

**Nhánh ký ức 2:**

**Hách Liên Như:** “Đèn bến đò còn người giữ. Trở về cũng phải đếm đủ như hôm ra hẻm núi.”

**Nhánh ký ức 3:**

**Tô Vân Hân:** “Trong điện giữ được người, ở đây cũng thế. Đổi nhịp nhớ gọi ta!”

*Sau khi vượt Hóa Thần Kiếp bằng chính đạo lộ đã tu, ngươi trở lại Vong Hư Nhai cùng hai người hộ trận. Nơi này còn giữ đường vào Hư Không.*

**Kiếm Vô Ngân:** “Tử Khí tan vào kiếp vân rồi. Ta tới nhặt người mắc lại, không tới độ kiếp thêm lần nữa.”

**Thẩm Mặc:** “Cổ Hoàng lấy mạng mở đường, ta lấy ngọc đen. Còn ngươi ôm một mảnh hồn tới đây... ngươi khác hắn sao?”

**{player_name}:** “Nàng muốn dừng, ta dừng. Ngươi đã từng hỏi những người bị ngươi lấy làm vật liệu chưa?”

**Lựa chọn:**

- **A:** Giữ ngoại trận ổn định, đưa người ra trước.
- **B:** Rút linh lực ngoại trận để khóa Thẩm Mặc ngay.
- **C:** Khép khe từng phần, để lại lối thoát cuối.

**Nhánh A:**

**Tô Vân Hân:** “Ta giữ nhịp ngoài này. Qua từng đoạn thì báo, đừng để ta phải đoán lúc rút.”

**Nhánh B:**

*Cửa đen khép lại, nhưng đòn dội làm Tô Vân Hân bị thương. Nàng rời vị trí, không nhìn về phía ngươi.*

**Nhánh C:**

**Tô Mộc Thanh:** “Ta giữ đầu này. Khóa phía xa trước! Còn người ở giữa hai cửa!”

### Cảnh 64 — Hư Không · Đường về của người sống · Đỉnh Vong Hư Nhai

<!-- dlg_mq_07_s2 -->

*Vong Hư Nhai hết tiếng vọng. Không có giới môn nào bắt người Hóa Thần phải rời Hạ Giới ngay hôm nay.*

**Tô Mộc Thanh:** “Ngọc Tủy, Hàn Liên đều nguyên vẹn. Dựng Cửu Chuyển Sinh Cơ được rồi. Nhưng nàng tỉnh lại có thể khác người ngươi nhớ. Ngươi hiểu chứ?”

**{player_name}:** “Ta sẽ hỏi nàng. Giờ cứ mở lối về, đừng chọn hộ nàng bước cuối.”

**Kiếm Vô Ngân:** “Ta hộ trận. Nàng muốn gặp ai trước thì để người ấy vào.”

**Lựa chọn:**

- **A:** Đối chiếu pháp trận với Tô Mộc Thanh trước.
- **B:** Báo gia đình Tiêu Ngọc, xin họ cùng chờ.
- **C:** Chuẩn bị nơi dưỡng sức, chưa công bố tin.

**Nhánh A:**

**Tô Mộc Thanh:** “Bước nào còn rút lại được, ta đánh dấu ở đây. Hồn không nhận thì dừng tại bước ấy.”

**Nhánh B:**

*Một lá thư rời nhai, kể đúng tình trạng ngọc. Không có lời báo sống lại trước khi nàng tỉnh.*

**Nhánh C:**

**Kiếm Vô Ngân:** “Ta canh ngoài viện. Nàng vừa tỉnh, đừng xếp cả điện chờ hỏi chuyện.”

### Cảnh 65 — Hư Không · Đường về của người sống · Vong Hư Nhai · Trận tâm

<!-- dlg_mq_07_tinh_mach -->

*Tĩnh mạch đá còn in bóng song thân ở sân cũ. Đó là dấu trí nhớ của chính ngươi, không phải hồn bị nhốt.*

**{player_name}:** “Mái nhà ấy... Ta còn phải về mở cánh cửa thật.”

**Kiếm Vô Ngân:** “Vậy nhìn xuống chân. Thẩm Mặc đang lấy mảnh khắc sau cột!”

*Mảnh khắc ghi đường vào Hư Không, khác dấu huyết cổ đã bị hủy.*

**Lựa chọn:**

- **A:** Giữ mảnh khắc làm chứng, không đuổi qua khe.
- **B:** Chặn tay Thẩm Mặc, để đồng đội niêm ngọc.

**Nhánh A:**

**Kiếm Vô Ngân:** “Niêm được rồi. Đủ đóng lối này, đừng mở thêm cửa.”

**Nhánh B:**

*Thẩm Mặc buông mảnh ngọc, trượt vào khe tối vừa khép. Không ai khẳng định đã thấy hắn chết.*

### Cảnh 66 — Hư Không · Đường về của người sống · Vong Hư Nhai · Ngoại trận đổ

<!-- dlg_mq_07_co_gay -->

*Cột ngoại trận gãy. Tô Vân Hân tự băng cánh tay, nhường dụng cụ cho người bị thương nặng hơn.*

**Tô Vân Hân:** “Ta đi được. Muốn xin lỗi thì nói sau, giờ cáng thương binh tới đây!”

**Tô Mộc Thanh:** “Lối thấp, mỗi lượt hai người. Đồ để lại, đưa người qua trước!”

**{player_name}:** “Qua đi! Ta giữ vách, từng lượt một!”

**Lựa chọn:**

- **A:** Đưa người hộ trận ra ngoài.
- **B:** Giữ phần ngoại trận chưa vỡ cho người cuối.

**Nhánh A:**

**Tô Vân Hân:** “Đủ người rồi. Còn việc đạo hữu rút trận, về tới nơi ta sẽ khai rõ.”

**Nhánh B:**

**Tô Mộc Thanh:** “Ta qua rồi! Buông cột, lùi bên phải!”

### Cảnh 67 — Hư Không · Đường về của người sống · Vong Hư Nhai · Khe dẫn lôi

<!-- dlg_mq_07_da_nut -->

*Khe nứt còn một rãnh linh lực hướng xuống chân nhai. Bóng người trong đó lặp lại mọi bước ngươi vừa đi.*

**{player_name}:** “Ký ức tới đây thôi. Đường sau đó, để người còn sống chọn.”

**Tô Mộc Thanh:** “Khép từ cuối rãnh lại. Ta giữ đầu này. Rút tay xong thì báo!”

**Kiếm Vô Ngân:** “Nét khắc dưới nhai còn đó. Đóng kín cửa rồi hãy chép.”

**Lựa chọn:**

- **A:** Khép khe, bỏ phần linh lực không giữ được.
- **B:** Chép nét khắc rồi cùng khép khe.

**Nhánh A:**

*Ngươi rút tay kịp lúc. Lối thoát cuối đóng sau bước chân Tô Mộc Thanh.*

**Nhánh B:**

**Kiếm Vô Ngân:** “Bản chép giao ta. Ngươi giữ cửa, đừng quay vào lấy thêm đồ.”

### Cảnh 68 — Hư Không · Đường về của người sống · Vong Hư Nhai · Bậc đá dưới giới môn

<!-- dlg_mq_07_den_cuoi -->

*Ngọn đèn cuối bến không phải hồn đăng. Người giữ bến thắp nó để đoàn hộ trận tìm thấy đường xuống.*

**{player_name}:** “Trước kia ta cứ muốn tu cao để họ khỏi chờ. Rốt cuộc... vẫn phải gửi một lá thư bảo đừng thức đợi.”

**Tô Mộc Thanh:** “Ta về Lạc Hà chuẩn bị cùng y sư. Ngươi giữ ấm viên ngọc, dọc đường đừng đột ngột đổi trận.”

**Kiếm Vô Ngân:** “Hết việc ở đây rồi. Về nhé?”

**Lựa chọn:**

- **A:** Mang bản ghi về Lạc Hà cùng Dưỡng Hồn Ngọc.
- **B:** Để lời nhắn tại bến trước khi trở về.

**Nhánh A:**

*Ngươi đi qua bến, mang theo bản ghi để người sau có thể kiểm lại pháp trận.*

**Nhánh B:**

*Người giữ bến nhận tin đoàn đã đủ người rồi mới tắt đèn cuối.*

## Ngọc Tiêu · Người trở về

### Cảnh 69 — Ngọc Tiêu · Người trở về · Lạc Hà · Viện dưỡng hồn

<!-- dlg_q_main_ngoc_tieu_tai_sinh_sinh_co -->

**Nhánh ký ức 1:**

**Tô Mộc Thanh:** “Pháp đồ Đoạn Ma đây rồi? Tốt, ra ngoài viện cùng ta thanh tẩy trước đã.”

*Những bản ghi Thương Khung, Thần Mộ và chuyến Hư Không đã được các bên đối chiếu. Tô Mộc Thanh đặt Hàn Ngọc Tủy cùng Hàn Liên vào Cửu Chuyển Sinh Cơ.*

**Tô Mộc Thanh:** “Đợi đã, kiểm dấu kết anh trước. Còn huyết sát thì xử lý ngoài trận, đừng đem vào lúc nối hồn.”

**Kiếm Vô Ngân:** “Ta ở ngoài viện. Người nhà biết tình trạng rồi, ngươi cứ lo trong này.”

**{player_name}:** “Ngọc nhận trận rồi cũng phải đợi nàng. Nàng bảo dừng thì dừng ngay.”

**Lựa chọn:**

- **A:** Giữ mạch sinh cơ, chờ lời đáp từ ngọc.
- **B:** Gọi tên từng người đang đợi ngoài viện.
- **C:** Để Mộc Thanh giải thích pháp trận cho nàng.

**Nhánh A:**

**Tiêu Ngọc:** “Ta nghe rồi... Để ta thấy lối đã. Đừng kéo!”

**Nhánh B:**

**Tiêu Ngọc:** “Song thân còn đó không? Ta muốn nghe tiếng họ trước.”

**Nhánh C:**

**Tô Mộc Thanh:** “Lối về mở rồi. Thân thể còn yếu, có chuyện ngươi sẽ chưa nhớ được. Ngươi có muốn ta tiếp tục không?”

### Cảnh 70 — Ngọc Tiêu · Người trở về · Lạc Hà · Hiên viện

<!-- dlg_q_main_ngoc_tieu_tai_sinh_tinh_lai -->

*Tiêu Ngọc tỉnh khi trời chưa sáng. Nàng thử đặt chân xuống, rồi tự ngồi lại khi đầu gối không chịu sức.*

**Tiêu Ngọc:** “Khoan đỡ... Để ta thử chỗ nào còn đau. Đoàn người ở hẻm núi ra đủ không?”

**{player_name}:** “Đoàn ấy ra đủ. Những người khác... có tên trong bản ghi. Khi ngươi muốn nghe, ta kể.”

**Tiêu Ngọc:** “Vậy gặp song thân trước. Chân truyền hay Cổ Hoàng để hôm khác. Lời khai của ta, ta phải tự viết.”

**Lựa chọn:**

- **A:** Mời song thân nàng vào, ở ngoài hiên chờ.
- **B:** Hỏi nàng muốn ai ở cạnh khi gặp lại gia đình.
- **C:** Đặt bản ghi cạnh giường để nàng đọc khi đủ sức.

**Nhánh A:**

**Tiêu Ngọc:** “Được. Lát vào kể cả chuyện nhà ngươi nữa nhé. Ta vắng lâu quá rồi.”

**Nhánh B:**

**Tiêu Ngọc:** “Song thân, Mộc Thanh, rồi ngươi. Kiếm tiền bối... ngoài hiên còn trà chứ?”

**Nhánh C:**

**Tiêu Ngọc:** “Chỗ ta trái lệnh, giữ nguyên. Ta đã tự chọn mở cửa ấy, không phải chỉ tình cờ gặp nạn.”

### Cảnh 71 — Ngọc Tiêu · Người trở về · Đường về · Hai cánh cửa

<!-- dlg_q_main_ngoc_tieu_tai_sinh_cua_nha -->

*Sau những ngày dưỡng sức, Tiêu Ngọc tự chọn buổi về nhà. Nàng mang tiêu, không mang lễ phục chân truyền.*

**Tiêu Ngọc:** “Ta từng bảo ngươi đợi, rồi ngươi đợi ta bao năm. Sau này có việc thì cứ đi, nhớ báo nhau một tiếng là được.”

**{player_name}:** “Ta về mở cửa cho song thân đã. Chuyến sau... để khi cả hai đều có thể chọn rồi bàn.”

**Tiêu Ngọc:** “Ừ. Ta còn phải sửa sổ người mất tích ở Lạc Hà. Xong rồi mới tính chuyện đi xa.”

**Lựa chọn:**

- **A:** Về gặp người thân, hẹn một chuyến đi cả hai cùng chọn.
- **B:** Ở lại giúp sửa sổ rồi cùng về hai nhà.

**Nhánh A:**

*Cánh cửa cũ mở từ trong. Lần này câu đầu tiên không hỏi cảnh giới, chỉ hỏi đã ăn gì chưa.*

**Nhánh B:**

**Tiêu Ngọc:** “Khoan gấp sổ, còn tên này nữa. Người sống nhận lại tên, người mất phải báo tới nhà... Ghi xong rồi cùng về.”

## Nhiệm Vụ Ẩn: Đáy Hồ Hàn Tuyền, Phù Cổ Trấn Băng

### Cảnh 72 — Nhiệm Vụ Ẩn: Đáy Hồ Hàn Tuyền, Phù Cổ Trấn Băng · Huyền Băng Cốc - Động Đá Ngoài

<!-- dlg_hq_01_s1 -->

*Lam Nguyệt Nhi cạo lớp băng khỏi ổ khóa. Phía trong cửa động có tiếng người kéo xích chặn đường.*

**Lam Nguyệt Nhi:** “Nhị thúc bảo huynh trưởng đi rồi. Vậy sao áo lại dưới Hàn Tuyền? Mệnh bài còn phải giấu làm gì?”

**Lam Nguyệt Nhi:** “Chìa cửa dưới đây. Ngươi giữ giúp đường lui được chứ? Nếu chỉ tìm của thì thôi.”

**Lựa chọn:**

- **A:** Cùng xuống, để Lam Nguyệt Nhi giữ chìa.
- **B:** Đòi chia nửa cổ vật mới chịu mở đường.
- **C:** Giật chìa ngọc, giành lối xuống trước.

**Nhánh A:**

**{player_name}:** “Đạo hữu mở khóa đi, ta giữ cửa. Xuống tới đâu, cùng về từ đó.”

*Nàng gật đầu, đặt thêm một viên ngọc phát sáng vào tay ngươi rồi tháo xích.*

**Nhánh B:**

**Lam Nguyệt Nhi:** “Đồ của huynh trưởng để ta giữ. Cổ vật khác có thể chia, nhưng đưa ta xem trước.”

*Hai người chốt điều kiện ngay trên bậc băng rồi cùng xuống động.*

**Nhánh C:**

*Ngươi đoạt chìa khi nàng quay sang nghe tiếng xích. Lam Nguyệt Nhi rút kiếm đuổi sát phía sau; từ đó nàng không để ngươi khuất mắt.*

### Cảnh 73 — Nhiệm Vụ Ẩn: Đáy Hồ Hàn Tuyền, Phù Cổ Trấn Băng · Đáy Hồ Hàn Tuyền

<!-- dlg_hq_01_s2 -->

*Một lá phù trắng treo trên giếng lạnh. Dưới chân bệ, mảnh áo mang gia huy họ Lam bị ghim vào khe băng.*

**Lam Nguyệt Nhi:** “Áo của huynh trưởng... Vết cắt còn mới. Người đâu? Dưới giếng còn lối nào nữa không?”

*Người giữ động kéo tới, đòi cả chìa lẫn phù. Lam Nguyệt Nhi chắn bên giếng để giữ mảnh áo.*

**Lựa chọn:**

- **A:** Đẩy lui lính giữ, giao phù cổ cho Lam gia.
- **B:** Đoạt phù rồi đánh sập lối truy đuổi.
- **C:** Chép phù văn, trả bản gốc cho Lam gia.

**Nhánh A:**

*Ngươi đánh bật mũi giáo khỏi bệ, trao phù cho Lam Nguyệt Nhi. Nàng bọc cả phù lẫn mảnh áo trong khăn, ký tên xác nhận người đưa chúng ra.*

**Nhánh B:**

*Ngươi chộp lá phù, phá cột băng sau lưng. Lam Nguyệt Nhi chỉ kịp lấy mảnh áo rồi lao qua cửa; tiếng gọi từ trong động tắt dưới đá vụn.*

**Nhánh C:**

*Ngươi ép giấy lên mặt phù trước khi giao lại. Lam Nguyệt Nhi kiểm từng nét trên bản gốc, rồi để ngươi giữ bản chép có ghi nơi tìm thấy.*

## Nhiệm Vụ Ẩn: Bìa Đầm U Minh, Kẻ Thoát Huyết Đàn

### Cảnh 74 — Nhiệm Vụ Ẩn: Bìa Đầm U Minh, Kẻ Thoát Huyết Đàn · Bìa Hắc Thủy Đầm

<!-- dlg_hq_02_s1 -->

*Tần Phong dùng răng giữ vạt áo rách. Một đường đen bò từ vết thương ở vai hắn lên cổ.*

**Tần Phong:** “Rút tay lại! Huyết trùng đổi chủ được đấy. Kẻ bỏ đàn bị chúng thả thứ này vào người.”

**Tần Phong:** “Đường xe tù ta biết. Nhưng lối tây đã đổi từ khi kẻ đeo giáp xương tới truyền pháp.”

**Lựa chọn:**

- **A:** Trị huyết trùng, gửi hắn tới Thanh Mộc Cốc.
- **B:** Ép lấy địa đồ rồi giết để bịt đầu mối.
- **C:** Đổi lộ đồ, buộc hắn rời khỏi vùng này.

**Nhánh A:**

*Ngươi ép thuốc lên vết cắn, viết rõ tình trạng gửi Mạc Trường Canh. Tần Phong giao con dao giấu ở cổ chân rồi theo người dẫn đường rời đầm.*

**Nhánh B:**

*Tần Phong vạch xong cửa tây thì bị ngươi cắt ngang lời. Hắn ngã xuống bùn; mảnh địa đồ còn ướt máu nằm trong tay ngươi.*

**Nhánh C:**

*Hai người đổi phần lộ đồ lấy tiền đi đường. Ngươi chỉ lối qua bến cũ; Tần Phong xé bỏ áo hiệu U Minh trước khi xuống thuyền.*

### Cảnh 75 — Nhiệm Vụ Ẩn: Bìa Đầm U Minh, Kẻ Thoát Huyết Đàn · Bìa Hắc Thủy Đầm

<!-- dlg_hq_02_s2 -->

*Mạc Trường Canh trải mảnh lộ đồ cạnh hình vẽ huyết trùng. Ông chặn một hòn đá lên góc giấy thấm nước.*

**Mạc Trường Canh:** “Địa đồ có đường xe, không có chỗ lính đứng. Muốn qua cửa tây thì đợi nước rút, lúc ấy đổi ca.”

**Mạc Trường Canh:** “Mảnh giáp này không luyện theo lối U Minh. Đường đi hắn khai cứ ghi, còn lai lịch giáp phải tra riêng.”

**Lựa chọn:**

- **A:** Đối chiếu vết bánh xe với giờ đổi gác.
- **B:** Gửi hình huyết trùng cho người khám thương.
- **C:** Giao lộ đồ, rút khỏi việc truy đàn.

**Nhánh A:**

*Ngươi nối ba điểm nước rút trên bản đồ. Mạc Trường Canh gạch bỏ một đường vòng: xe chở người chỉ đi lọt qua cửa tây vào đầu canh tư.*

**Nhánh B:**

*Ngươi sao hình vết cắn, ghi cách tránh lây rồi niêm bản gửi Đan Các. Mạc Trường Canh giữ lại mẫu vẽ, tách khỏi chồng thư hỏi cung.*

**Nhánh C:**

**{player_name}:** “Tiền bối giữ giúp bản này. Đường xe tù, vãn bối không theo nữa.”

*Mạc Trường Canh cất giấy vào ống tre; ngươi trở lại bến trước giờ đổi gác.*

## Nhiệm Vụ Ẩn: Đêm Rằm Giải Ấn, Thần Thức Truy Tung

### Cảnh 76 — Nhiệm Vụ Ẩn: Đêm Rằm Giải Ấn, Thần Thức Truy Tung · Thanh Vân Sơn Môn - Tĩnh Thất

<!-- dlg_hq_03_s1 -->

*Ánh phù lôi ra một sợi đen khỏi trán Hoàng Phong Tử. Tô Vân Hân ghì vai lão xuống khi chiếc móc cuối cùng mắc lại.*

**Hoàng Phong Tử:** “Tay trái! Hắn dùng tay trái... Tắt chuông đi, đừng để lão phu nghe nữa.”

**Tô Vân Hân:** “Móc rời thức hải rồi. Trưởng lão nghe ta chứ? Đừng vận công, chưa chịu nổi đâu.”

**Lựa chọn:**

- **A:** Cho lão nghỉ, báo kết quả với tông chủ.
- **B:** Hỏi ngay hình dáng người gieo móc xương.
- **C:** Giữ kín cách thanh tẩy để làm giá.

**Nhánh A:**

*Ngươi phủ khăn lên mắt trưởng lão, giao mảnh tà ấn đã tách ra cho Thẩm Thanh Xuyên. Tô Vân Hân đưa lão khỏi pháp đàn bằng cửa không treo chuông.*

**Nhánh B:**

**Hoàng Phong Tử:** “Giáp... tới tận cổ tay. Ba rãnh ở trong, rãnh giữa mẻ một đoạn.”

*Lão nôn khan rồi ngất đi; ngươi đã ghi đủ hình chiếc giáp.*

**Nhánh C:**

*Ngươi cuộn bản pháp nghi trước khi người ghi chép tới. Tô Vân Hân nhận ra chỗ giấy bị rút, lặng lẽ đặt mảnh tà ấn ngoài tầm tay ngươi.*

### Cảnh 77 — Nhiệm Vụ Ẩn: Đêm Rằm Giải Ấn, Thần Thức Truy Tung · Thanh Vân Sơn Môn - Tĩnh Thất

<!-- dlg_hq_03_s2 -->

*Dưới đèn, mảnh tà ấn co lại như một móc câu cháy dở. Hoàng Phong Tử đã ngủ, bàn tay thôi giật.*

**Tô Vân Hân:** “Chưa cháy hết. Nhìn ba vạch này, chúng cùng chỉ về một phía.”

*Nàng xoay khay cho ngươi xem; ba vạch nằm trùng với đường móc trên giáp tay trong lời kể.*

**Lựa chọn:**

- **A:** So vết cháy với đồ hình hộ sơn.
- **B:** Lập bản nghi thức có người cùng ký.
- **C:** Rời tĩnh thất, lần dấu tà khí phía tây.

**Nhánh A:**

*Ngươi đặt tờ giấy mỏng lên khay, ghi cả hướng đặt pháp đàn. Ba vạch chỉ về phía tây ngoài phạm vi hộ sơn, không phải vị trí phòng trưởng lão.*

**Nhánh B:**

*Tô Vân Hân đọc từng bước, ngươi ghi những phần đã tận mắt chứng kiến. Bản có chữ ký được giao tận tay tông chủ và người của Đan Các.*

**Nhánh C:**

*Ngươi lấy hướng từ mảnh móc rồi xuống núi. Tô Vân Hân ở lại trông trưởng lão, không trao thêm trận kỳ cho chuyến đi này.*

## Nhiệm Vụ Ẩn: Kho Ngầm Lầu Ám, Sổ Sách Buôn Tin

### Cảnh 78 — Nhiệm Vụ Ẩn: Kho Ngầm Lầu Ám, Sổ Sách Buôn Tin · Vạn Bảo Thành - Kho Ngầm

<!-- dlg_hq_04_s1 -->

*Tạ Phù Sinh tháo đáy hòm kép. Cuốn sổ bên trong ghi những chuyến xe càng đi xa càng lỗ vốn.*

**Tạ Phù Sinh:** “Cốc, rồi bảo giới... Cứ nơi có di vật là có một xe thiếu cước. Chở thứ gì mà người ta chịu lỗ đều thế?”

**Tạ Phù Sinh:** “Tiền mua đường nhìn trộm đây rồi. Còn chữ ký nhận... người trong hội ta.”

**Lựa chọn:**

- **A:** Giao sổ, niêm kho ngay trước nhân chứng.
- **B:** Bán sổ giá đen, nhận sáu trăm linh thạch.
- **C:** Chép lộ trình, để nguyên sổ trong hòm.

**Nhánh A:**

*Ngươi đặt sổ lên bàn kiểm hàng. Tạ Phù Sinh cho đóng cửa kho, gọi từng người có chữ ký tới đối chứng; lần này không ai được sửa sổ riêng.*

**Nhánh B:**

*Ngươi rút cuốn sổ trước khi niêm kho. Người môi giới đếm đủ sáu trăm linh thạch, nhận sổ qua cửa hông rồi xóa luôn tên người giao khỏi giấy biên.*

**Nhánh C:**

*Ngươi sao ngày đi, số xe và chữ ký. Đáy hòm được lắp lại đúng vết bụi; Tạ Phù Sinh giữ bản chép ngoài sổ công khai của thương hội.*

### Cảnh 79 — Nhiệm Vụ Ẩn: Kho Ngầm Lầu Ám, Sổ Sách Buôn Tin · Vạn Bảo Thành - Kho Ngầm

<!-- dlg_hq_04_s2 -->

*Tạ Phù Sinh đặt tờ xuất bến cạnh danh sách kho trống. Một đoàn xe ghi đã đi vẫn chưa qua cổng tây.*

**Tạ Phù Sinh:** “Xóa người nhận mà để tiền thuê lừa! Ba con vẫn ngoài trạm, đạo hữu muốn đi hỏi chủ chúng không?”

**Tạ Phù Sinh:** “Giấy xuất thành ta đã khóa quyền sửa. Mấy tờ còn lại phải dùng ngay, chọn đi.”

**Lựa chọn:**

- **A:** Đối chiếu tiền cước để chặn đúng đoàn xe.
- **B:** Báo các nơi giữ di vật về lối do thám.
- **C:** Giữ hướng tây, tự rời thành dò đường.

**Nhánh A:**

*Ngươi khoanh số hiệu dây thắng trong sổ trạm. Tạ Phù Sinh gửi lệnh giữ ba con lừa tại cổng, tránh kinh động những đoàn hàng không liên quan.*

**Nhánh B:**

*Ngươi chép từng điểm đến lên ba phong thư riêng. Tạ Phù Sinh đóng dấu thương hội, giao cho ba người đưa tin khác nhau ngay trước mặt ngươi.*

**Nhánh C:**

*Ngươi ghi dấu bánh xe ở sân trạm rồi ra cổng. Tạ Phù Sinh gập danh sách người nhận lại; cuộc kiểm kho tiếp tục sau lưng ngươi.*

## Nhiệm Vụ Ẩn: Cát Đỏ Lộ Bia, Tên Xưa Bị Đục

### Cảnh 80 — Nhiệm Vụ Ẩn: Cát Đỏ Lộ Bia, Tên Xưa Bị Đục · Lạc Nhật Hoang Nguyên

<!-- dlg_hq_05_s1 -->

*Triệu Thiết Sơn quỳ một gối, lấy dao gạt cát khỏi sáu vòng tròn khắc trên bia.*

**Triệu Thiết Sơn:** “Tứ Tượng Âm Dương. Sáu vị Đại Đế hiến đạo cơ, mỗi vị giữ một trận vị. Tên kẻ họ chặn... bị đục mất rồi.”

**Triệu Thiết Sơn:** “Gió đổi rồi. Muốn lấy dấu chữ thì phủ giấy xuống ngay!”

**Lựa chọn:**

- **A:** Dập cả chữ lẫn dấu đục trên mặt bia.
- **B:** Đổi phần xương thú lấy thuốc cho Triệu.
- **C:** Bẻ góc bia xem có chôn vật bên dưới.

**Nhánh A:**

*Ngươi ép giấy ẩm xuống những rãnh nông sâu khác nhau. Khi bóc lên, dấu đục cắt ngang một nét tên cũ hiện rõ bên ngoài sáu vòng trận.*

**Nhánh B:**

*Ngươi giao phần xương thú nhặt quanh bia cho người đổi thuốc ở trạm. Triệu Thiết Sơn nhận túi thuốc, tháo được lớp băng đã cứng trên bàn tay.*

**Nhánh C:**

*Góc đá vỡ lộ ra lớp cát ép chặt, không có hốc giấu đồ. Một nửa đường viền trận rơi thành mảnh; Triệu Thiết Sơn giữ những mảnh còn chữ lại.*

### Cảnh 81 — Nhiệm Vụ Ẩn: Cát Đỏ Lộ Bia, Tên Xưa Bị Đục · Lạc Nhật Hoang Nguyên

<!-- dlg_hq_05_s2 -->

*Gió lùa qua lòng bia. Triệu Thiết Sơn dùng gậy đánh dấu ngoài mép cát, tránh cắm vào chỗ đá vừa lộ.*

**Triệu Thiết Sơn:** “Nhìn kỹ doi cát lối về. Ba doi bên cạnh giống hệt; tối rồi mới chọn sẽ xuống bãi lún đấy.”

*Chỉ còn đủ sáng để xử lý thêm một việc trước khi rời hoang nguyên.*

**Lựa chọn:**

- **A:** Ghi địa hình và hướng gió quanh vị trí bia.
- **B:** Chép phần chữ còn đọc được cho các trạm.
- **C:** Bỏ việc đo vẽ, rút ngay theo doi đá.

**Nhánh A:**

*Ngươi lấy mỏm đá hai chóp làm mốc, đo bước tới nền bia. Triệu Thiết Sơn đánh chéo lối bãi lún trên bản vẽ, để lần quay lại không phải tìm giữa cát.*

**Nhánh B:**

*Hai người đọc lại những danh hiệu còn nhận ra. Bản ghi được giao cho trạm giữ đường cùng ghi chú rõ chỗ mất chữ, không tự điền tên vào khoảng trống.*

**Nhánh C:**

*Ngươi dập đèn, đi sát doi đá để tránh bị nhận ra từ xa. Triệu Thiết Sơn nhổ gậy dẫn đường theo sau; gió xóa dấu chân trên cát.*

## Nhiệm Vụ Ẩn: Tám Mươi Mốt Khiếu, Đan Độc Cản Đường

### Cảnh 82 — Nhiệm Vụ Ẩn: Tám Mươi Mốt Khiếu, Đan Độc Cản Đường · Lạc Nhật Hoang Nguyên

<!-- dlg_hq_06_s1 -->

*Diệp Thanh Linh cắn đứt dải băng trên tay. Tám mươi điểm sáng trên cánh tay nàng run lên cùng lúc.*

**Diệp Thanh Linh:** “Sai rồi... Khiếu cuối chưa mở, sao dược lực đã dồn về tim?”

*Trong bình nghiêng bên chân nàng, lớp cặn đen bám thành một vòng dưới dấu niêm Lầu Ám.*

**Lựa chọn:**

- **A:** Dùng đan sạch, giữ nhịp cho nàng vượt ải.
- **B:** Đổi đan sạch lấy bản chép thân pháp.
- **C:** Chờ nàng thất bại để đoạt đồ.

**Nhánh A:**

*Ngươi thay viên thuốc, dẫn phần khí lạnh ra ngoài. Diệp Thanh Linh giữ được nhịp vận công; điểm sáng cuối cùng đứng yên sau một tiếng thở bật ra.*

**Nhánh B:**

**Diệp Thanh Linh:** “Túi trái có bản chép Huyễn Ảnh Lưu Quang Bộ. Lấy bản ấy! Bản ghi chú để yên cho ta.”

*Ngươi hoàn tất việc đổi thuốc, mở trang đầu kiểm nét chữ.*

**Nhánh C:**

*Ngươi đứng nhìn dược lực đảo chiều. Diệp Thanh Linh tự khóa khiếu thứ tám mươi mốt, vung tay hất bình đan vỡ nát rồi kéo túi đồ sát người.*

### Cảnh 83 — Nhiệm Vụ Ẩn: Tám Mươi Mốt Khiếu, Đan Độc Cản Đường · Lạc Nhật Hoang Nguyên

<!-- dlg_hq_06_s2 -->

*Diệp Thanh Linh dùng kẹp nhặt mảnh đáy bình. Nàng chưa đứng vững, nhưng không cho ai chạm vào dấu niêm.*

**Diệp Thanh Linh:** “Hắn bảo dược lực đậm nên có cặn. Ta uống gần hết bình... cặn vẫn không tan.”

**Diệp Thanh Linh:** “Còn số lò! Tìm các bình cùng lô, chặn lại trước khi có người uống!”

**Lựa chọn:**

- **A:** Ghép mảnh bình để đọc đủ số lò.
- **B:** Gửi mẫu cặn cảnh báo người luyện thể.
- **C:** Lấy hướng sạp thuốc rồi đi ngay.

**Nhánh A:**

*Ngươi kê các mảnh trên vải tối, ghép được chữ số cuối bị lớp sáp che. Diệp Thanh Linh đối chiếu hóa đơn, đánh dấu đúng sạp bán bình đan.*

**Nhánh B:**

*Ngươi chia cặn thành mẫu nhỏ, ghi triệu chứng trước khi phát tác. Người ở võ trường nhận mẫu và thu ngay những bình có cùng dấu lò khỏi bàn phát thuốc.*

**Nhánh C:**

*Ngươi chỉ mang theo hình dấu lò, rời chỗ nghỉ trước khi nàng băng xong tay. Diệp Thanh Linh giữ lại toàn bộ mảnh bình để tự đối chứng.*

## Nhiệm Vụ Ẩn: Đèn Vỡ Chưa Tắt, Tàn Hồn Gửi Kiếm

### Cảnh 84 — Nhiệm Vụ Ẩn: Đèn Vỡ Chưa Tắt, Tàn Hồn Gửi Kiếm · Thanh Vân Sơn Môn - Hồn Đăng Điện

<!-- dlg_hq_14_hon_dang_khong_tat_s1 -->

*Tô Vân Hân đặt kiếm gãy lên bàn. Tim đèn cháy một chấm xanh, hắt bóng khe đá lên vách.*

**Tô Vân Hân:** “Kiếm của sư đệ ở Bách Thảo Lĩnh. Ta gọi suốt đêm rồi. Đèn sáng, nhưng không đáp một lời.”

*Trong bóng sáng có một khối binh khí bị xích và cánh tay bọc giáp xương. Hình ảnh cứ lặp đúng đoạn ấy.*

**Lựa chọn:**

- **A:** Ghi tên người đã mất vào bia tại Bách Thảo.
- **B:** Hỏi tông chủ về binh khí trong bóng đèn.
- **C:** Đòi kiếm quyết để đổi lấy việc giữ đèn.

**Nhánh A:**

*Ngươi cùng Tô Vân Hân khắc tên, ngày mất và nơi tìm thấy kiếm lên phiến đá cạnh lối cũ. Khi nét cuối khô bụi, nàng mới đặt tay rời chuôi kiếm.*

**Nhánh B:**

*Thẩm Thanh Xuyên nhìn bản vẽ rồi lấy hồ sơ niêm động ra so. Ông nhận đúng hình xích cũ, tách tờ hình giáp xương thành một đầu mối khác.*

**Nhánh C:**

**Tô Vân Hân:** “Đèn ta giữ. Còn kiếm quyết của sư đệ... ta không lấy thứ ấy trả công.”

*Nàng khép hộp kiếm; cuộc trao đổi dừng ở đó.*

### Cảnh 85 — Nhiệm Vụ Ẩn: Đèn Vỡ Chưa Tắt, Tàn Hồn Gửi Kiếm · Thanh Vân Sơn Môn - Hồn Đăng Điện

<!-- dlg_hq_14_hon_dang_khong_tat_s2 -->

*Ánh xanh đã yếu tới mức chỉ hiện một góc vách. Tô Vân Hân kê miếng ngọc che gió cho tim đèn.*

**Tô Vân Hân:** “Ba nhánh bên trái... Vết nứt dưới khe cũng đúng thế này.”

**Tô Vân Hân:** “Sắp tắt rồi. Chép chỗ nhìn rõ thôi. Cái bóng kia chưa rõ là ai thì để trống.”

**Lựa chọn:**

- **A:** Xác định góc nhìn từ ba nhánh vết nứt.
- **B:** Lập bản ghi chung, niêm kiếm và hồn đăng.
- **C:** Lấy phương hướng, tiếp tục đuổi theo tà khí.

**Nhánh A:**

*Ngươi xoay bản vẽ theo đường núi, xác định chỗ người cầm kiếm đứng khi thấy giáp xương. Tô Vân Hân khoanh vị trí ấy trên sơ đồ khe đá.*

**Nhánh B:**

*Hai người ký vào bản hình cuối. Tô Vân Hân tự tắt tim đèn rồi niêm hộp; bản ghi được giao cho người điều tra thay vì tiếp tục đốt tàn hồn.*

**Nhánh C:**

*Ngươi rời bàn trước khi tim đèn tắt hẳn. Tô Vân Hân ở lại thu kiếm; ngoài cửa, lối đi xuống khe đá đã chìm trong sương.*

## Nhiệm Vụ Ẩn: Huyết Phiên Vây Mỏ, Tinh Thiết Cửa Đông

### Cảnh 86 — Nhiệm Vụ Ẩn: Huyết Phiên Vây Mỏ, Tinh Thiết Cửa Đông · Thanh Vân Sơn Môn - Mỏ Tinh Thiết

<!-- dlg_hq_21_tranh_chap_tinh_thiet_s1 -->

*Huyết phiên quất ngang cửa mỏ. Sau hàng rào, thợ mỏ gõ cuốc ba tiếng rồi ngừng để giữ hơi.*

**Thẩm Thanh Xuyên:** “Huyết Lệ Tử để bổn tọa giữ. Cửa phụ bên phải còn thông, nhưng cây chống gãy rồi. Cẩn thận trên đầu!”

*Bên trái là kho quặng vừa luyện. Phía sau kho có đường hẹp nối với toán tiếp viện.*

**Lựa chọn:**

- **A:** Gia cố cửa phụ, dẫn thợ mỏ ra ngoài.
- **B:** Lẻn vào kho lấy quặng trong lúc giao chiến.
- **C:** Đánh sập lối phụ, cắt quân tiếp viện.

**Nhánh A:**

*Ngươi kê cột chống bằng chuôi cuốc, đỡ từng người qua chỗ sập. Thẩm Thanh Xuyên đợi người cuối thoát ra mới đổi kiếm thế, chặn huyết phiên khỏi cửa phụ.*

**Nhánh B:**

*Ngươi bỏ cửa phụ, cạy kho quặng vừa luyện. Người giữ kho thấy dấu giày đầy bụi sắt dẫn về phía ngươi; tiếng cuốc cầu cứu còn vọng sau vách.*

**Nhánh C:**

*Ngươi chờ toán tiếp viện vào đoạn trống rồi phá vòm đá chặn đầu. Đường hẹp bị lấp; Thẩm Thanh Xuyên đẩy được Huyết Lệ Tử khỏi cửa chính.*

### Cảnh 87 — Nhiệm Vụ Ẩn: Huyết Phiên Vây Mỏ, Tinh Thiết Cửa Đông · Thanh Vân Sơn Môn - Mỏ Tinh Thiết

<!-- dlg_hq_21_tranh_chap_tinh_thiet_s2 -->

*Huyết phiên chỉ còn nửa cán bên cửa mỏ. Người coi hầm điểm số thợ, những ai tự ra được đứng thành hàng.*

**Thẩm Thanh Xuyên:** “Cửa mở rồi. Đừng cho xe vào! Dấu chân còn trên đường quặng, giữ nguyên để xem.”

*Dấu ấy rẽ qua miệng thông gió rồi nhập vào đường rút của U Minh.*

**Lựa chọn:**

- **A:** Khám miệng thông gió trước khi mở mỏ.
- **B:** Báo các đoàn xe tránh đường quặng cũ.
- **C:** Bỏ việc kiểm mỏ, đuổi toán rút lui.

**Nhánh A:**

*Ngươi tìm thấy dây nỏ chôn dưới lớp bụi sắt, tháo chốt rồi căng dấu chặn quanh hố. Người coi hầm ghi vị trí bẫy trước khi cho thợ trở lại.*

**Nhánh B:**

*Ngươi dẫn người trạm tới tận chỗ dấu chân rẽ. Họ chuyển xe sang đường cao, treo cờ cấm qua cửa thông gió thay vì chỉ truyền lời cảnh báo.*

**Nhánh C:**

*Ngươi đi theo vết giày máu còn mới ngoài bìa đá. Thẩm Thanh Xuyên giao cuộc kiểm mỏ cho quản sự rồi thu hồi kiếm trận, không đi cùng ngươi.*

## Nhiệm Vụ Ẩn: Băng Liên Điều Hỏa, Thanh Tâm Đan Thành

### Cảnh 88 — Nhiệm Vụ Ẩn: Băng Liên Điều Hỏa, Thanh Tâm Đan Thành · Đan Đỉnh Thành - Dược Viên Cổ

<!-- dlg_hq_22_dan_phuong_thanh_tam_s1 -->

*Lục Dược Trần bóc lớp vỏ sáp quanh viên đan. Lần này mặt đan không rạn, mùi Băng Tủy Liên còn nguyên.*

**Bạch Vô Thường:** “Đạo hữu nói tỉnh hơn rồi? Để tiểu nhân bấm giờ đã. Thêm một khắc tỉnh táo chưa phải chữa được tâm ma đâu.”

**Lục Dược Trần:** “Hai phần thuốc thử còn đây. Chọn cách ghi sổ trước, kẻo chưa thử xong đã có người rao bán phương.”

**Lựa chọn:**

- **A:** Dùng hai phần thử để lập hồ sơ Đan Các.
- **B:** Giữ cách gia giảm giữa những người tại lò.
- **C:** Thêm chất kích thần để nâng giá bán.

**Nhánh A:**

*Hai phần thuốc được thử ngay dưới sự giám sát của Lục Dược Trần. Ngươi ghi rõ thời gian tỉnh táo và lúc dược lực tắt, giao bản có chữ ký cho Đan Các.*

**Nhánh B:**

*Ngươi chỉ ghi kết quả liều dùng vào sổ công khai. Phần tỉ lệ mới được niêm trong hộc lò, có tên hai người nhận mở; Bạch Vô Thường đếm đủ trang trước khi khóa.*

**Nhánh C:**

*Vị thuốc vừa chạm muỗng đã bị Lục Dược Trần gạt xuống khay bỏ. Ông ghi cả tên người đề nghị vào biên bản mẻ thử rồi thu quyền chạm lò của ngươi.*

### Cảnh 89 — Nhiệm Vụ Ẩn: Băng Liên Điều Hỏa, Thanh Tâm Đan Thành · Đan Đỉnh Thành - Dược Viên Cổ

<!-- dlg_hq_22_dan_phuong_thanh_tam_s2 -->

*Trên bàn còn ba đường mực ghi độ nóng của lò. Bạch Vô Thường đặt đồng hồ cát đã cạn cạnh đường thứ hai.*

**Lục Dược Trần:** “Mạch tới đây là dừng thuốc. Quá liều rồi còn tăng lửa? Đạo hữu định cứu lò hay cứu người?”

*Bản theo dõi cần khép lại trước khi lò được chuyển cho người trực đêm.*

**Lựa chọn:**

- **A:** Đối chiếu từng độ lửa với nhịp mạch.
- **B:** Giao ghi chép liều dùng cho người trực lò.
- **C:** Kết thúc thử thuốc, rời Đan Các.

**Nhánh A:**

*Ngươi đặt giờ dùng thuốc lên ba đường mực. Khoảng lệch bắt đầu từ lúc đổi than, được khoanh lại thành một bước kiểm tra riêng của mẻ thử.*

**Nhánh B:**

*Ngươi đọc mức dừng cho người trực rồi để họ nhắc lại. Lục Dược Trần ký xác nhận bản hướng dẫn ấy, tách nó khỏi phần công thức còn niêm kín.*

**Nhánh C:**

*Ngươi ghi giờ rời lò, trả dụng cụ rồi ra ngoài. Bạch Vô Thường kiểm lại khay thuốc bỏ; phần chưa dùng được khóa vào tủ thử, không chia cho khách.*

## Nhiệm Vụ Ẩn: Đình Trà Hoa Trắng, Trường Xuân Truyền Kinh

### Cảnh 90 — Nhiệm Vụ Ẩn: Đình Trà Hoa Trắng, Trường Xuân Truyền Kinh · Thanh Mộc Cốc - Đình Trà

<!-- dlg_hq_27_loi_day_thanh_moc_s1 -->

*Mạc Trường Canh kẹp lá khô giữa trang Trường Xuân Đạo Kinh. Trên mép giấy có ba ngày từng thử tiến vào Hóa Thần.*

**Mạc Trường Canh:** “Lần thứ ba rồi, lão phu vẫn phải dừng trước khi dẫn khí. Kinh mạch chưa chịu được, ép cũng chỉ rách thêm.”

**Mạc Trường Canh:** “Đoạn điều tức lão phu sửa ở đây. Bên lề ghi chỗ thất bại, tiểu hữu đọc cả phần ấy nhé.”

**Lựa chọn:**

- **A:** Nhận bản kinh, học cách giữ nhịp điều tức.
- **B:** Mang bản chẩn mạch tới hỏi Lục Dược Trần.

**Nhánh A:**

*Ngươi thử nhịp thở theo đoạn chú; Mạc Trường Canh gõ bàn sửa chỗ ngắt quá sớm. Ông giao bản kinh sau khi ngươi đọc lại đúng dấu sửa.*

**Nhánh B:**

*Ngươi cùng ông lọc các lần đau kinh mạch thành một bản chẩn riêng. Lục Dược Trần nhận bản tại Đan Các, loại ngay phương án dùng thuốc cưỡng ép phá cảnh.*

### Cảnh 91 — Nhiệm Vụ Ẩn: Đình Trà Hoa Trắng, Trường Xuân Truyền Kinh · Thanh Mộc Cốc - Đình Trà

<!-- dlg_hq_27_loi_day_thanh_moc_s2 -->

*Mạc Trường Canh trở lại luống linh chi, cắt cành đã che khuất dấu trận dưới gốc.*

**Mạc Trường Canh:** “Mới bỏ ba ngày, cành đã lấp đường. Người đưa thuốc còn đi vòng bờ suối tìm lão phu!”

*Ông để kéo xuống, chờ ngươi xem lại cửa vào trước lúc màn sương khép.*

**Lựa chọn:**

- **A:** Chỉnh mốc dẫn qua ẩn trận cho người đưa thuốc.
- **B:** Lập lịch chăm cây để ông bớt hao sức.
- **C:** Rời cốc trước khi màn sương khép.

**Nhánh A:**

*Ngươi thử đường bằng mắt của người ngoài trận, đổi hai mốc đang trùng nhau. Mạc Trường Canh đi hết lối thử, để lại chỉ một dấu mở ở bờ suối.*

**Nhánh B:**

*Ngươi ghi giờ tưới trên thẻ tre, buộc ngay từng luống. Mạc Trường Canh gạch bớt một lần dẫn khí, giao phần xách nước cho đệ tử đang trực.*

**Nhánh C:**

**{player_name}:** “Vãn bối xem đủ rồi. Vườn còn người trong cốc lo, tiền bối cứ dưỡng sức.”

*Ngươi bước qua bờ suối; Mạc Trường Canh tự cầm kéo, cắt tiếp cành khuất dấu trận.*

## Nhiệm Vụ Ẩn: Đêm Lò Phế Khói Tàn, Sáp Đen Giao Hàng

### Cảnh 92 — Nhiệm Vụ Ẩn: Đêm Lò Phế Khói Tàn, Sáp Đen Giao Hàng · Đan Đỉnh Thành - Khu Lò Phế

<!-- dlg_hq_31_cho_den_duoc_lieu_s1 -->

*Dưới mái lò phế, người giao hàng bóc sáp đen khỏi một giỏ sâm. Trần Mặc Tiêu kéo ngươi né khỏi ánh đèn tuần.*

**Bạch Vô Thường:** “Mùi bột xương trong sáp, tiểu nhân ngửi ra ngay. Để qua đêm là rễ tươi cũng rỗng ruột hết.”

**Trần Mặc Tiêu:** “Chưa thấy kẻ nhận. Bắt ngay thì giữ được hàng; đợi thêm, có thể lần ra kho. Ngươi chọn bên nào?”

**Lựa chọn:**

- **A:** Bắt người giao, giữ giỏ làm vật chứng.
- **B:** Cướp tiền của cả hai đầu mối.
- **C:** Theo người nhận để dò cửa kho đứng sau.

**Nhánh A:**

*Ngươi khóa cổ tay hắn trước khi hắn bóp nát dấu sáp. Bạch Vô Thường bọc giỏ riêng; tuần vệ nhận cả người lẫn mẫu sâm tại cửa lò.*

**Nhánh B:**

*Ngươi đợi người nhận tới rồi ép cả hai giao tiền. Đủ hai trăm năm mươi linh thạch được đếm trên nắp giỏ; bọn chúng bỏ hàng chạy hai hướng.*

**Nhánh C:**

*Ngươi để người nhận đi khỏi khu lò rồi theo qua hai ngõ. Hắn dùng thẻ kho Vạn Bảo để nhận một phiếu chuyển hàng; ngươi chép số thẻ trước khi quay lại.*

### Cảnh 93 — Nhiệm Vụ Ẩn: Đêm Lò Phế Khói Tàn, Sáp Đen Giao Hàng · Đan Đỉnh Thành - Khu Lò Phế

<!-- dlg_hq_31_cho_den_duoc_lieu_s2 -->

*Bạch Vô Thường cạo sáp còn dính trên nền lò. Nửa dấu triện nằm ở mặt trong, chỗ người nhận không bóc sạch.*

**Bạch Vô Thường:** “Kho tây... Nét cuối hình như đóng thêm. Cho tiểu nhân so dấu gốc đã, kẻo gọi nhầm cả kho tới chịu tội.”

**Trần Mặc Tiêu:** “Đổi ca mất rồi. Hỏi người bán củi kia; chỉ còn hắn trông thấy chúng vào bằng cửa nào.”

**Lựa chọn:**

- **A:** Lấy mẫu triện, hỏi lối vào từ người bán củi.
- **B:** Báo dấu sâm rỗng cho các quầy thuốc sạch.
- **C:** Rời lò phế trước khi đồng bọn trở lại.

**Nhánh A:**

*Ngươi ép sáp lên giấy, ghi riêng phần nét chưa chắc. Người bán củi chỉ đúng cửa bắc và bánh xe sứt; bản ghi có cả giờ giao củi để đối chứng.*

**Nhánh B:**

*Bạch Vô Thường bổ một rễ trước mặt các chủ quầy. Ngươi chỉ lớp sáp khiến rễ bị rút khí; họ dỡ ngay hàng cùng dấu khỏi giàn bán.*

**Nhánh C:**

*Ngươi vòng qua cửa thoát khói rồi rời phố lò. Bạch Vô Thường gom mẫu sáp, còn Trần Mặc Tiêu kiểm đủ túi thuốc trước khi đi đường khác.*

## Nhiệm Vụ Ẩn: Biên Cương Chén Xương, Tên Khắc Vách Đá

### Cảnh 94 — Nhiệm Vụ Ẩn: Biên Cương Chén Xương, Tên Khắc Vách Đá · Huyết Cốt Bảo Giới - Doanh Trại Ngoài

<!-- dlg_hq_32_ruou_xuong_huyet_cot_s1 -->

*Hách Liên Như rót ba chén trước vách đá. Triệu Thiết Sơn ngồi xuống, dùng tay áo lau cát khỏi một hàng tên.*

**Triệu Thiết Sơn:** “Vị ấy từng giữ cầu cho thôn ta. Ta biết mất ngoài biên, không biết... mộ ở ngay đây.”

**Hách Liên Như:** “Cạnh người nhà ta. Bát bên trái rót cho cả đội giữ cầu nhé.”

**Lựa chọn:**

- **A:** Đặt chén chung cho đội giữ cầu hai tộc.
- **B:** Hỏi phép luyện cốt khắc bên những cái tên.

**Nhánh A:**

*Ngươi rót nửa chén xuống chân bia rồi đặt cạnh tên hai người chỉ huy. Hách Liên Như nhường chỗ cho Triệu Thiết Sơn đọc nốt hàng chữ bị cát lấp.*

**Nhánh B:**

**Hách Liên Như:** “Nẹp xương khi hết vải thì buộc thế này. Nhìn gì? Bia không giấu bí pháp đâu.”

*Nàng lấy hai cành khô, làm lại đúng kiểu buộc của người giữ cầu.*

### Cảnh 95 — Nhiệm Vụ Ẩn: Biên Cương Chén Xương, Tên Khắc Vách Đá · Huyết Cốt Bảo Giới - Doanh Trại Ngoài

<!-- dlg_hq_32_ruou_xuong_huyet_cot_s2 -->

*Một rãnh tên bị nước mưa khoét gần đứt. Hách Liên Như lấy bột đá nhét lại nền trước khi khắc.*

**Hách Liên Như:** “Chưa biết ngày mất thì chừa lại. Đừng để con cháu mang đục tới sửa ngày cho tổ tiên.”

**Triệu Thiết Sơn:** “Còn tên cuối, ta đọc được. Đạo hữu đưa đèn gần chút nữa.”

**Lựa chọn:**

- **A:** Chép đủ tên và giữ trống phần chưa rõ.
- **B:** Kể lại việc giữ cầu cho toán lính đổi gác.
- **C:** Đặt chén xuống, rời trại trong đêm.

**Nhánh A:**

*Ngươi đọc từng nét cùng Triệu Thiết Sơn, đánh vòng chỗ mòn. Hách Liên Như cất bản đối chiếu trong hộp thờ, không khắc bù những ngày chưa tìm được.*

**Nhánh B:**

*Ngươi dẫn toán lính tới hàng tên mới lau. Triệu Thiết Sơn chỉ vị trí cầu cũ; Hách Liên Như đặt chén rượu còn lại vào tay người lính trẻ nhất.*

**Nhánh C:**

*Ngươi để chén chưa cạn cạnh chân bia rồi đi. Tiếng đục đá vẫn vang sau lưng, đều hơn khi Triệu Thiết Sơn giữ được chiếc đèn khỏi gió.*

## Nhiệm Vụ Ẩn: Tẩy Kiếm Trì Lạnh, Sát Niệm Thử Tâm

### Cảnh 96 — Nhiệm Vụ Ẩn: Tẩy Kiếm Trì Lạnh, Sát Niệm Thử Tâm · Thanh Vân Sơn Môn - Tẩy Kiếm Trì

<!-- dlg_hq_33_thanh_van_tay_kiem_s1 -->

*Tô Vân Hân thả một lá trúc xuống Tẩy Kiếm Trì. Lá quay ba vòng rồi bị cắt làm đôi giữa làn nước trong.*

**Tô Vân Hân:** “Lớp trên là đường kiếm. Xuống nữa có sát niệm chưa sạch. Đạo hữu giữ nổi đường về rồi mới đi tiếp.”

*Ngươi đặt tay lên thành đá. Hai luồng kiếm ý va nhau dưới lòng bàn tay, một đều, một giật mạnh từng đợt.*

**Lựa chọn:**

- **A:** Giữ kiếm ý thuần, bỏ phần sát niệm.
- **B:** Nhận cả sát niệm để ép kiếm ý mạnh lên.

**Nhánh A:**

*Ngươi dẫn luồng đều qua chuôi kiếm, thả luồng giật trở lại nước. Tô Vân Hân gõ thành trì báo điểm dừng; khi rút tay, ngón tay ngươi đã hết run.*

**Nhánh B:**

*Ngươi kéo luồng giật vào cùng kiếm ý. Tiếng binh khí va nhau bám trong tai tới lúc lên bờ; Tô Vân Hân phải chặn mũi kiếm ngươi vô thức quay về phía nàng.*

### Cảnh 97 — Nhiệm Vụ Ẩn: Tẩy Kiếm Trì Lạnh, Sát Niệm Thử Tâm · Thanh Vân Sơn Môn - Tẩy Kiếm Trì

<!-- dlg_hq_33_thanh_van_tay_kiem_s2 -->

*Trên bờ, Tô Vân Hân đặt kiếm ngang hai gối ngươi. Mặt nước đã yên nhưng chuôi kiếm vẫn rung nhẹ.*

**Tô Vân Hân:** “Khoan tra vỏ. Đủ mười nhịp đã... Tầng nước nào vừa chạm? Ta ghi cho người đang đợi ngoài cửa.”

*Bên cạnh sổ trực có một hàng tên từng phải dừng giữa chừng.*

**Lựa chọn:**

- **A:** Ghi tầng nước và thời điểm kiếm bắt đầu rung.
- **B:** Chỉ dấu phải dừng cho nhóm đang đợi.
- **C:** Rời trì, tự tĩnh tọa để ép tiếng kiếm xuống.

**Nhánh A:**

*Ngươi đối chiếu nhịp rung với vạch sâu trên thành trì. Tô Vân Hân ghi riêng cảm giác đã có trước khi xuống, tránh nhầm nó với tác động của kiếm ý.*

**Nhánh B:**

*Ngươi đặt lá trúc mới vào đúng vòng nước nguy hiểm. Các đệ tử nhìn vết cắt rồi lùi điểm tập lên trên; người trực dời dây chắn theo.*

**Nhánh C:**

*Ngươi trả sổ, tìm một hõm đá cách xa lối người qua. Tiếng kiếm còn lẫn trong hơi thở; ngươi phải đặt vỏ kiếm lên đất thay vì giữ trên gối.*

## Nhiệm Vụ Ẩn: Đêm Khuya Nhập Kho, Cốt Ngọc Đổi Đan

### Cảnh 98 — Nhiệm Vụ Ẩn: Đêm Khuya Nhập Kho, Cốt Ngọc Đổi Đan · Đan Đỉnh Thành - Kho Dược Phụ

<!-- dlg_hq_34_ly_thanh_phong_buon_lau_s1 -->

*Lý Thanh Phong đứng chặn chiếc rương cuối vào kho Đan Các. Trên nắp còn dấu Huyết Cốt Tộc chưa cạo.*

**Lý Thanh Phong:** “Cốt Ngọc đổi thuốc giải. Người giao sợ bị giữ hàng, cứ chờ tới đêm. Ngươi không tin thì xem sổ này.”

**{player_name}:** “Mở hai rương ra. Ta xem thuốc ấy giao cho ai.”

**Lựa chọn:**

- **A:** Giữ kín giao dịch, kiểm từng người nhận thuốc.
- **B:** Báo Thanh Vân tới kiểm cuộc buôn bán ngầm.

**Nhánh A:**

*Ngươi gạch số rương với tên người nhận, giữ lại hai dòng thiếu dấu xác nhận. Lý Thanh Phong cho hạ chúng khỏi xe, chỉ chuyển phần đối chiếu đủ vào kho.*

**Nhánh B:**

*Ngươi gửi đúng giờ giao và số niêm rương cho Thanh Vân. Lý Thanh Phong đặt sổ bên đèn, cho người giao ngồi lại; không rương nào được chuyển tiếp.*

### Cảnh 99 — Nhiệm Vụ Ẩn: Đêm Khuya Nhập Kho, Cốt Ngọc Đổi Đan · Đan Đỉnh Thành - Kho Dược Phụ

<!-- dlg_hq_34_ly_thanh_phong_buon_lau_s2 -->

*Hai chiếc rương đã mở, một đựng thuốc giải, một đựng Cốt Ngọc. Giấy lót đáy mang cùng dấu kho phía tây.*

**Lý Thanh Phong:** “Giấy mua cả xấp ngoài chợ! Dấu này tìm được quán giấy, đâu tìm được kho từng chứa thuốc.”

*Phần số lượng trên sổ còn một dòng tẩy, nằm đúng giữa hai người nhận khác tộc.*

**Lựa chọn:**

- **A:** Đếm lại hàng, soi dòng số bị tẩy.
- **B:** Lập khế ước có bản cho mỗi bên.
- **C:** Rời kho, để Lý Thanh Phong tự đối chứng.

**Nhánh A:**

*Ngươi nghiêng giấy trước lửa, đọc được số cũ dưới nét sửa. Cả thuốc và Cốt Ngọc đều thiếu đúng một phần; Lý Thanh Phong giữ người áp tải lại đối chất.*

**Nhánh B:**

*Ngươi ghi phần hàng còn thiếu thành mục riêng. Người giao Huyết Cốt và quản kho Đan Các cùng đóng dấu, mỗi bên nhận một bản có ghi trách nhiệm bổ sung.*

**Nhánh C:**

*Ngươi ghi tên người giữ sổ rồi trả giấy xuống bàn. Lý Thanh Phong vẫn để rương mở khi tiễn ngươi ra cửa; người giao chưa được phép rời kho.*

## Nhiệm Vụ Ẩn: Trước Bia Tổ Sư, Giác Ngộ Muộn Màng

### Cảnh 100 — Nhiệm Vụ Ẩn: Trước Bia Tổ Sư, Giác Ngộ Muộn Màng · Thanh Vân Sơn Môn - Sân Đá

<!-- dlg_hq_36_hoang_phong_tu_phuc_hoi_s1 -->

*Hoàng Phong Tử đặt sổ trực trước bia tổ sư. Các trang có chữ ký của lão đều cắm một mẩu giấy đỏ.*

**Hoàng Phong Tử:** “Ấn nhổ rồi, chữ thì lão phu tự ký được. Ngày nào không nhớ, lão phu đã đánh dấu.”

**Tô Vân Hân:** “Vãn bối gọi người giữ hồ sơ rồi. Trưởng lão nói tới đâu, họ ghi tới đó. Không cần cố.”

**Lựa chọn:**

- **A:** Nhận lời tạ lỗi, cùng sửa việc canh giữ.
- **B:** Hỏi riêng giáp tay của kẻ gieo ấn.

**Nhánh A:**

*Ngươi đối chiếu sổ với danh sách đệ tử còn sống. Hoàng Phong Tử gạch quyền duyệt riêng của lão, thêm người cùng ký vào từng ca trực đêm.*

**Nhánh B:**

**Hoàng Phong Tử:** “Mặt trong tay trái, ba rãnh. Lúc hắn giữ đầu lão phu, rãnh giữa đứt ngay chỗ ngón cái... lão phu còn nhớ rõ.”

*Ngươi ghi cả động tác lẫn phía bàn tay, không chỉ vẽ hình móc.*

### Cảnh 101 — Nhiệm Vụ Ẩn: Trước Bia Tổ Sư, Giác Ngộ Muộn Màng · Thanh Vân Sơn Môn - Sân Đá

<!-- dlg_hq_36_hoang_phong_tu_phuc_hoi_s2 -->

*Người ghi hồ sơ đọc lại bản khai. Hoàng Phong Tử nghe tới hai ngày trống thì yêu cầu giữ nguyên chữ không nhớ.*

**Hoàng Phong Tử:** “Chỗ lão phu tự thấy, chữ ký ở dưới. Còn chỗ trống, đừng lấy lời người khác điền hộ.”

*Tô Vân Hân ép khô dấu mực; một bản để tại điện, một bản dùng cho việc truy tìm.*

**Lựa chọn:**

- **A:** Tách lời thấy tận mắt khỏi phần suy đoán.
- **B:** Giao bản ký cho những người cùng điều tra.
- **C:** Chỉ giữ hình giáp tay, tiếp tục truy dấu.

**Nhánh A:**

*Ngươi chia bản khai thành hai cột, so từng chi tiết với ngày trực. Một cuộc gặp tưởng cùng đêm hóa ra cách nhau sáu ngày, được đánh dấu để xét lại.*

**Nhánh B:**

*Ngươi niêm các bản đủ trang, ghi tên người nhận lên mép dấu. Tô Vân Hân tự giao một bản cho tông chủ; hồ sơ không còn nằm riêng trong tay Chấp Pháp Đường.*

**Nhánh C:**

*Ngươi chép riêng mảnh giáp có rãnh đứt rồi rời bia. Hoàng Phong Tử quay lại nghe người ghi hồ sơ đọc tên những đệ tử chưa được đối chứng.*

## Nhiệm Vụ Ẩn: Chính Đường Đèn Băng, Tộc Lục Định Tự

### Cảnh 102 — Nhiệm Vụ Ẩn: Chính Đường Đèn Băng, Tộc Lục Định Tự · Huyền Băng Cốc - Chính Đường

<!-- dlg_hq_37_lam_trach_uyen_giao_quyen_s1 -->

*Lam Trạch Uyên đặt ấn giữ tộc lục trước mặt Lam Nguyệt Nhi. Nàng không nhận ngay, trước hết mở hồ sơ Hàn Tuyền.*

**Lam Nguyệt Nhi:** “Trang này ghi huynh trưởng rời cốc. Ai tiễn? Không có tên. Ta giữ nguyên, thêm tờ ghi rõ chỗ còn thiếu.”

**Lam Trạch Uyên:** “Cứ làm vậy. Từ nay sửa hồ sơ phải lưu cả bản cũ. Còn đạo hữu, cần gì trong kho thì nói.”

**Lựa chọn:**

- **A:** Đề nghị cấp Băng Tủy Liên cho mẻ Thanh Tâm.
- **B:** Lập đầu mối cấp hàn ngọc cho Đan Các.

**Nhánh A:**

*Ngươi ghi đúng tên mẻ thử tại Đan Các, không lĩnh dược liệu riêng. Lam Trạch Uyên ký phiếu chuyển Băng Tủy Liên; người coi kho đem phiếu đi kiểm ngay.*

**Nhánh B:**

*Ngươi ghi yêu cầu giữ lạnh và cách kiểm nguồn hàng. Hai người đại diện Lam gia cùng ký thư gửi Đan Các; bản sao được đóng vào sổ công khai của tộc.*

### Cảnh 103 — Nhiệm Vụ Ẩn: Chính Đường Đèn Băng, Tộc Lục Định Tự · Huyền Băng Cốc - Chính Đường

<!-- dlg_hq_37_lam_trach_uyen_giao_quyen_s2 -->

*Lam Nguyệt Nhi mang tộc lục ra bàn ngoài để các trưởng lão cùng đọc. Lam Trạch Uyên trao nốt chìa hòm hồ sơ.*

**Lam Nguyệt Nhi:** “Chưa tìm được huynh trưởng. Nhưng ít ra trang ghi dấu áo ấy, giờ không ai lấy mất được nữa.”

*Người chép sổ chờ bên cạnh với bản giao nhận kho và hồ sơ Hàn Tuyền tách riêng.*

**Lựa chọn:**

- **A:** Đối chiếu hồ sơ với mảnh áo tìm được.
- **B:** Đưa tên người nhận khế ước cho các bên.
- **C:** Kết thúc chứng kiến, rời chính đường.

**Nhánh A:**

*Ngươi chỉ mép vải và vết cắt trên bản hình; Lam Nguyệt Nhi ghi nơi tìm thấy vào trang bổ sung. Phần tình trạng phù cổ được để đúng theo biên bản cũ.*

**Nhánh B:**

*Ngươi chép tên quản kho Lam gia và người trực Đan Các vào thư giới thiệu. Người đưa thư nhận đủ hai bản, ký giờ rời cốc ngay trước bàn hồ sơ.*

**Nhánh C:**

*Ngươi ký xác nhận những việc vừa thấy rồi trả bút. Lam Nguyệt Nhi đóng ấn lên bản mới; cuộc kiểm hồ sơ vẫn tiếp tục khi ngươi bước qua cổng băng.*

## Gió Lạnh Vong Hư, Áo Xám Gửi Giản

### Cảnh 104 — Gió Lạnh Vong Hư, Áo Xám Gửi Giản · Vong Hư Nhai

<!-- dlg_sq_hg_vong_hu_nhai_s1 -->

*Người áo xám trượt xuống mép nhai, giấu một ống ngọc vào khe đá. Chủ quán trà bám cây thông phía sau ngươi.*

**Lão Bản Quán Trà:** “Chính hắn. Bốn đêm liền tới vách núi, chưa mua của ta một chén trà!”

**{player_name}:** “Nghe kìa, đá gõ dưới vách. Hắn giao hàng cho người ở tầng bên dưới!”

**Lão Bản Quán Trà:** “Dây buộc vào rễ thông sờn rồi. Kéo thử nhẹ thôi, đừng đem cả cây xuống theo.”

*Người áo xám ngoái lại. Bàn tay hắn rời dây, chạm vào con dao giấu bên sườn.*

**Lựa chọn:**

- **A:** Khóa tay, đưa người và ống ngọc cho tuần sơn.
- **B:** Tráo ống ngọc rồi rút về đường thông.
- **C:** Cướp túi, cắt dây để hắn rơi xuống nhai.

**Nhánh A:**

*Ngươi ép cổ tay hắn vào vách, buộc thêm dây trước khi kéo lên. Chủ quán đi gọi tuần sơn; họ nhận cả ống ngọc chưa mở lẫn lời chỉ chỗ người nhận.*

**Nhánh B:**

*Ngươi thả một viên đá xuống tầng vách dưới. Khi hắn cúi nghe, ống ngọc đã đổi sang tay ngươi; hắn kéo dây rời đi, không biết khe đá vừa bị vét sạch.*

**Nhánh C:**

*Ngươi giật túi ngang hông rồi chém đứt dây. Tiếng người đập vào đá vọng lên một lần; chủ quán lùi khỏi ngươi, bàn tay vẫn bấu thân thông.*

## Đầm Đen Tơ Nhện, Độc Dịch Khó Qua

### Cảnh 105 — Đầm Đen Tơ Nhện, Độc Dịch Khó Qua · Hắc Thủy Đầm

<!-- dlg_sq_hg_hac_thuy_dam_s1 -->

*Mũi đò chạm tơ đỏ rồi dừng hẳn. Lão lái đò rút sào lên, đầu sào đã rỗ lỗ vì độc.*

**Lão Lái Đò Đầm Đen:** “Hôm qua thuyền còn qua được! Chờ nước dâng nữa thì ta đành bỏ thuyền ở đây mất.”

**{player_name}:** “Nhện ở cọc cũ. Đừng phá tơ vội, cả ổ sẽ rơi đúng vào thuyền!”

**Lão Lái Đò Đầm Đen:** “Đẩy qua nền đá bên phải được không? Đạo hữu đẩy, ta ghìm mũi!”

*Một giọt dịch rơi xuyên qua mái đò, để lại lỗ thủng vừa ngón tay.*

**Lựa chọn:**

- **A:** Che thuyền, dẫn cả ổ nhện khỏi luồng đò.
- **B:** Nhử nhện sang cọc rồi cắt riêng mảng tơ.
- **C:** Đốt ổ lấy độc nang, mặc thuyền bị ăn mòn.

**Nhánh A:**

*Ngươi căng lớp chắn trên mui, dồn nhện lên cọc khô bên bờ. Lão lái đò luồn thuyền qua dưới; tới nền đá, ông lấy ván chèn ngay lỗ thủng.*

**Nhánh B:**

*Ngươi gõ sào vào cọc phải theo nhịp con mồi mắc lưới. Bầy nhện dồn sang một phía; mảng tơ còn lại được cắt gọn khỏi mũi đò mà không vỡ túi độc.*

**Nhánh C:**

*Ngươi đánh lửa thẳng vào ổ, chộp các túi độc rơi xuống. Dịch chảy qua lớp ván cũ; lão lái đò kéo thuyền lên bãi khi nước đã ngập khoang.*

## Sương Tím Phủ Núi, Linh Xà Giữ Sâm

### Cảnh 106 — Sương Tím Phủ Núi, Linh Xà Giữ Sâm · Bách Thảo Lĩnh

<!-- dlg_sq_hg_bach_thao_linh_s1 -->

*Trần Mặc Tiêu giữ lá sâm bằng hai que gỗ. Bạch Vô Thường cúi xuống, chặn con Mộc Linh Xà đang quấn rễ.*

**Trần Mặc Tiêu:** “Ta thấy sâm trước! Có điều... Bạch lão, cho mượn kẹp với. Tay không đào chỉ được nửa rễ.”

**Bạch Vô Thường:** “Nín thở bớt đi! Rắn sắp tỉnh, sương thì xuống sau lưng rồi. Còn tranh ai thấy trước!”

**{player_name}:** “Ai giữ rắn, ai nhấc rễ? Chọn xong rồi làm, giữa chừng không đổi tay được.”

*Đầu rắn nhích khỏi lớp đất, lưỡi chạm đúng đầu que Trần Mặc Tiêu đang cầm.*

**Lựa chọn:**

- **A:** Chia việc và chia phần theo công hái sâm.
- **B:** Dọa Trần Mặc Tiêu lui, giữ phần sâm lớn nhất.
- **C:** Trả ba mươi linh thạch mua quyền hái gốc sâm.

**Nhánh A:**

*Ngươi giữ đầu rắn, Bạch Vô Thường nâng đất, Trần Mặc Tiêu nhấc rễ nguyên vẹn. Ba người chia phần ngay trên tấm vải có ghi tên người làm từng việc.*

**Nhánh B:**

*Ngươi ép hắn bỏ que, tự chiếm chỗ lấy sâm. Bạch Vô Thường gạt phần rễ do lão nhấc sang một bên; Trần Mặc Tiêu thu dụng cụ, không giúp gói phần còn lại.*

**Nhánh C:**

*Ngươi đếm đủ ba mươi linh thạch cho hai người, nhận lại kẹp và que nâng rễ. Họ giữ sương độc ngoài vòng hái trong lúc ngươi hoàn tất việc lấy sâm.*

## Đoản Kiếm Rỉ Đen, Cổ Văn Phong Ấn

### Cảnh 107 — Đoản Kiếm Rỉ Đen, Cổ Văn Phong Ấn · Vạn Bảo Thành

<!-- dlg_sq_hg_van_bao_thanh_s1 -->

*Tạ Phù Sinh lấy hộp đồng chụp lên mũi tàn kiếm. Sợi chỉ thử trên bàn vừa bị cắt dù không chạm lưỡi.*

**Tạ Phù Sinh:** “Từ Tây Mạc về đấy. Hắn bảo rỉ đen nên bán rẻ. Rỉ gì mà có cả nét phong ấn thế này?”

**{player_name}:** “Vết cắt từ trong ra. Tránh mũi kiếm đi đã!”

**Tạ Phù Sinh:** “Giá mua ta ghi đây, không giấu. Giờ chỉ hỏi có đem đấu giá được không, chứ ta không định bán kèm người bị thương.”

*Qua lớp rỉ, ba nét cổ văn sáng rồi tắt theo ngọn đèn trên bàn.*

**Lựa chọn:**

- **A:** Thử một tia linh lực, báo rõ nguy cơ của kiếm.
- **B:** Chép cổ văn dưới lớp rỉ để nghiên cứu riêng.
- **C:** Ép kiếm phát lực để chứng tỏ giá trị.

**Nhánh A:**

*Ngươi chạm khí mảnh vào đuôi kiếm rồi dừng khi chỉ thử rung. Tạ Phù Sinh đóng dấu ngừng bán lên phiếu, chuyển cả hộp tới gian có trận chắn.*

**Nhánh B:**

*Ngươi điều góc đèn cho đủ ba nét hiện trên giấy, không kích hoạt phong ấn. Tạ Phù Sinh giữ kiếm trong hộp; bản chép ghi rõ nét nào chỉ nhìn được một nửa.*

**Nhánh C:**

*Ngươi dồn khí qua phong ấn. Một vệt đen cắt ngang chân đèn; Tạ Phù Sinh bật trận chắn, ép cả kiếm lẫn tay ngươi xuống bàn trước khi nó chém tới cửa.*

## Suối Sớm Tưới Mầm, Điều Tức Dưỡng Chi

### Cảnh 108 — Suối Sớm Tưới Mầm, Điều Tức Dưỡng Chi · Thanh Mộc Cốc

<!-- dlg_sq_hg_thanh_moc_coc_s1 -->

*Mạc Trường Canh đặt gáo bên giếng, lấy ngón tay vạch ba vệt nước lên đất cạnh luống linh chi.*

**Mạc Trường Canh:** “Tới vệt thứ hai thì dừng. Rễ non cần thở nữa, đừng tưới thành ao.”

**{player_name}:** “Nước giếng đậm linh khí thế này, có phải pha loãng trước không, tiền bối?”

**Mạc Trường Canh:** “Phải. Nước suối trong chum kia... Khoan, chum không có lá ấy!”

*Bóng nắng vừa chạm mép tường; mấy đầu mầm đã bắt đầu cụp xuống.*

**Lựa chọn:**

- **A:** Pha nước, tưới chậm đúng từng luống.
- **B:** Chỉnh đá dẫn nước để luống tự nhận đủ phần.
- **C:** Dồn linh lực ép mầm lớn ngay.

**Nhánh A:**

*Ngươi múc đều hai loại nước, đợi đất thấm mới chuyển gáo. Khi nắng vượt tường, các đầu mầm đã nâng lên; Mạc Trường Canh cắm thẻ ghi phần nước vừa dùng.*

**Nhánh B:**

*Ngươi hạ một viên đá đầu rãnh, chia dòng thành ba nhánh nông. Mạc Trường Canh đo lại mặt nước, chỉ giữ cách đặt không làm nhánh cuối bị thiếu.*

**Nhánh C:**

*Ngươi dẫn khí thẳng xuống rễ. Mầm bật cao rồi cháy mép; Mạc Trường Canh chặn dòng nước, cắt bỏ những lá cong đen trước khi chúng chạm mầm còn lại.*

## Vách Gió Tùng Nghiêng, Chuôi Kiếm Còn Lưu

### Cảnh 109 — Vách Gió Tùng Nghiêng, Chuôi Kiếm Còn Lưu · Vong Hư Nhai

<!-- dlg_sq_hg_vong_hu_nhai_2_s1 -->

*Lâm Kính buộc dây vào thắt lưng rồi tháo ra. Đầu dây cách chỗ chuôi kiếm mắc vẫn thiếu gần một trượng.*

**Lâm Kính:** “Ba năm trước sư huynh ngã ở đây. Người ta không đưa về nổi... chuôi kiếm kia, ta muốn lấy lại.”

**{player_name}:** “Dây xơ hết rồi. Gió đổi, buộc thêm nút cũng chẳng chịu nổi sức người.”

**Lâm Kính:** “Móc sắt của sư huynh còn dùng được. Nếu tới khe kia... đạo hữu xem, có giữ vào đó được không?”

*Chuôi kiếm đập nhẹ vào vách. Vết nứt quanh nó rắc một lớp đá vụn xuống vực.*

**Lựa chọn:**

- **A:** Buộc dây mới, xuống vách lấy chuôi kiếm.
- **B:** Mượn chiều gió, dùng linh tuyến kéo kiếm.
- **C:** Phá mảng đá để ép chuôi kiếm bật ra.

**Nhánh A:**

*Ngươi đóng móc vào nền chắc, để Lâm Kính giữ dây phụ. Chuôi kiếm được tháo nguyên khỏi khe; hắn bọc vào vải, vuốt sạch đất trong lỗ xỏ dây cũ.*

**Nhánh B:**

*Ngươi thả tuyến lúc gió lặng, luồn qua lỗ chuôi rồi kéo đúng nhịp gió lên. Lâm Kính đón nó bằng hai tay, giữ nguyên đoạn dây sờn còn buộc trên kiếm.*

**Nhánh C:**

*Đá vỡ đẩy chuôi kiếm lên bờ nhưng cuốn nốt lưỡi gãy xuống vực. Lâm Kính ôm được phần chuôi; hắn nhìn khoảng trống dưới vách, không nói thêm.*

## Phong Nhận Lượn Nhai, Ưng Đàn Đoạt Thuốc

### Cảnh 110 — Phong Nhận Lượn Nhai, Ưng Đàn Đoạt Thuốc · Vong Hư Nhai

<!-- dlg_sq_hg_vong_hu_nhai_3_s1 -->

*Trần Mặc Tiêu đỡ túi thuốc rỗng, đếm lại các quai bị xé. Trên cao, Phong Nhận Ưng nhét gói thuốc vào mép tổ.*

**Trần Mặc Tiêu:** “Bốn gói thuốc giải trên ấy cả! Người ở bến còn chờ lĩnh trước tối. Lấy xuống giúp ta được chứ?”

**{player_name}:** “Nó ngửi thấy lớp thịt bọc ngoài. Động vào tổ lúc này, thuốc trong gói cũng bị xé hết.”

**Trần Mặc Tiêu:** “Ta còn thịt khô đây. Dùng món này dụ thôi, đừng ném luôn túi tiền của ta lên!”

*Chim lớn dang cánh, chắn gói thuốc đang tuột dần khỏi cành ngoài.*

**Lựa chọn:**

- **A:** Phối hợp đuổi chim, đón thuốc nguyên gói.
- **B:** Đổi mồi giả, lấy thuốc khi chim rời tổ.
- **C:** Đánh vỡ tổ để lấy thuốc thật nhanh.

**Nhánh A:**

*Trần Mặc Tiêu ném thịt khỏi đường tổ; ngươi dồn gió nâng gói thuốc vừa rơi. Hắn chia phần công ngay trên phiếu hàng, rồi vá lại quai để đem thuốc xuống bến.*

**Nhánh B:**

*Ngươi bọc đá bằng vỏ thịt, để chim tha sang cây bên. Linh tuyến kéo đủ bốn gói khỏi tổ; Trần Mặc Tiêu mở từng nút, xác nhận thuốc chưa đổ.*

**Nhánh C:**

*Cành tổ gãy đổ cùng túi thuốc. Ngươi chụp được phần lớn nhưng một gói vỡ tung; Trần Mặc Tiêu gạch một tên khỏi phiếu giao, gom phần còn kín lại.*

## Dưới Rêu Trận Cũ, Mạch Lôi Còn Nối

### Cảnh 111 — Dưới Rêu Trận Cũ, Mạch Lôi Còn Nối · Vong Hư Nhai

<!-- dlg_sq_hg_vong_hu_nhai_4_s1 -->

*Tô Vân Hân cạo rêu khỏi trận nhãn. Bốn lá kỳ đứng yên, riêng lá phía vực cứ nghiêng ngược chiều gió.*

**Tô Vân Hân:** “Nét khắc đứt rồi. Địa khí dội ngược vào lá kỳ... Đạo hữu thấy nó rung không?”

**{player_name}:** “Mạch đá đổi sau vụ lở. Cứ nối nét cũ, e lôi không xuống được đất nữa.”

**Tô Vân Hân:** “Ta giữ bốn góc. Đạo hữu thử dẫn khí; kỳ rung hai lần là dừng ngay nhé!”

*Mũi kiếm thử vừa chạm đá, một tia điện đã bò tới rãnh đứt rồi tắt.*

**Lựa chọn:**

- **A:** Nối đủ trận văn, gia cố đường xuống địa mạch.
- **B:** Mở nhánh ngắn theo địa mạch mới.
- **C:** Ép trận phát lôi để xua người đang rình.

**Nhánh A:**

*Ngươi khắc lại từng đoạn, lót thêm đá dẫn tại chỗ núi đã lở. Tô Vân Hân chép bản hoàn chỉnh và cắm dấu sử dụng ngay cạnh trận nhãn vừa ổn định.*

**Nhánh B:**

*Ngươi bỏ vòng dẫn đã lệch, nối rãnh thấp hơn về nền đá chắc. Bốn lá kỳ đứng thẳng với nửa lượng khí thử; Tô Vân Hân ghi rõ phần mới trên bản trận.*

**Nhánh C:**

*Một luồng lôi bật lên khiến các bóng người ngoài nhai tản chạy. Trận nhãn nứt đúng đường mới; Tô Vân Hân nhổ kỳ chủ, chặn ngươi dẫn thêm lực xuống đá.*

## Bùn Đen Sủi Bọt, Dây Kéo Người Lạc

### Cảnh 112 — Bùn Đen Sủi Bọt, Dây Kéo Người Lạc · Hắc Thủy Đầm

<!-- dlg_sq_hg_hac_thuy_dam_2_s1 -->

*Người thợ săn quấn cánh tay quanh thân cây mục. Bùn đen đã qua thắt lưng, mỗi lần vùng lại chìm thêm.*

**Triệu Thiết Sơn:** “Hắn không nắm nổi nữa! Luồn dây dưới vai, đừng chờ hắn tự bám!”

**{player_name}:** “Tránh bùn giữa đầm! Có mỏm đá bên phải, đừng theo dấu chân hắn!”

**Triệu Thiết Sơn:** “Đầu dây ta giữ. Cành ở mép bờ còn chắc, đạo hữu thử kê làm đòn kéo!”

*Thân cây kêu một tiếng giòn. Người thợ săn ngừng gọi, dồn hơi giữ đầu khỏi mặt bùn.*

**Lựa chọn:**

- **A:** Chắn chướng khí, kéo người theo từng nhịp.
- **B:** Kê cành phân lực, kéo qua mép bùn nông.
- **C:** Đánh bật bãi lau, lao vào kéo thật mạnh.

**Nhánh A:**

*Ngươi che kín phần mặt, luồn dây dưới vai người thợ săn. Triệu Thiết Sơn kéo theo tiếng đếm của ngươi; lên bờ, hắn thở lại được mà không ho ra bùn.*

**Nhánh B:**

*Ngươi dùng cành làm điểm tựa để dây không siết ngực, dẫn người trượt ngang bãi. Triệu Thiết Sơn đón được hắn trên nền đá trước khi cây mục gãy hẳn.*

**Nhánh C:**

*Ngươi phá lau mở lối rồi lôi hắn khỏi bùn. Dịch độc bắn dọc cánh tay người thợ săn; Triệu Thiết Sơn cởi áo rửa lớp bùn trước khi da phồng lên.*

## Đêm Không Trăng Sáng, Hắc Liên Giữa Đầm

### Cảnh 113 — Đêm Không Trăng Sáng, Hắc Liên Giữa Đầm · Hắc Thủy Đầm

<!-- dlg_sq_hg_hac_thuy_dam_3_s1 -->

*Hắc Liên mở cánh cuối giữa đầm tối. Âm Sát Tử nhấc cây phiên chủ, dồn huyết văn quanh cuống hoa.*

**Âm Sát Tử:** “U Minh giữ sen nửa năm rồi. Muốn chia phần? Qua trận này đã.”

**{player_name}:** “Nhìn cánh ngoài kìa, sắp rụng rồi. Ngươi siết trận nữa là tự nghiền phần sen của ngươi.”

**Âm Sát Tử:** “Khá lắm, còn rảnh nhìn sen. Vậy chọn cách lấy đi, để ta xem bản lĩnh!”

*Dòng nước đổi hướng dưới hai lá phiên ngoài. Cánh sen chạm mặt đầm, chưa chìm.*

**Lựa chọn:**

- **A:** Giao đấu ngoài trận, thắng lấy phần đã định.
- **B:** Luồn qua góc hở, lấy phần cánh vừa rụng.
- **C:** Đánh gãy phiên chủ, cưỡng đoạt linh tài.

**Nhánh A:**

*Ngươi đứng trên doi đá, buộc Âm Sát Tử ra đấu để giữ sen khỏi nát. Hắn thua một nhịp, gạt phần cánh ngoài sang phía ngươi rồi thu phiên về giữ cuống.*

**Nhánh B:**

*Ngươi đợi hai lá phiên đổi vị trí, thả tuyến qua dòng nước ngược. Cánh sen được kéo khỏi ranh huyết văn trước khi Âm Sát Tử nhận ra có người chạm trận.*

**Nhánh C:**

*Ngươi chém vào cán phiên thay vì tiếp chiêu. Âm Sát Tử bị phản chấn quỳ xuống; ngươi cuốn phần sen khỏi nước, bỏ lại vết huyết văn loang đỏ cả doi đá.*

## Đáy Đầm Gầm Đục, Ngạc Long Nuốt Tà

### Cảnh 114 — Đáy Đầm Gầm Đục, Ngạc Long Nuốt Tà · Hắc Thủy Đầm

<!-- dlg_sq_hg_hac_thuy_dam_4_s1 -->

*Ngạc Long trồi lên húc gãy cọc buộc đò. Trong hàm nó, một cạnh đá đen cạ tới chảy máu.*

**Lão Lái Đò Đầm Đen:** “Mười năm nó chẳng động thuyền ai. Cắn phải thứ kia mới nổi điên... Đạo hữu nhìn răng nó được không?”

**{player_name}:** “Răng sau mắc gì rồi. Đừng đánh đầu nữa, nó càng cắn chặt!”

**Lão Lái Đò Đầm Đen:** “Cá mồi đây! Còn thanh nêm sửa thuyền, đạo hữu cần thì cứ lấy!”

*Con thú quật đuôi, nhưng vẫn há hàm cọ vào cọc như muốn gỡ vật mắc trong miệng.*

**Lựa chọn:**

- **A:** Giữ hàm mở, gỡ đá mà không làm nó bị thương.
- **B:** Nhử lên bãi nông, dùng nêm lấy đá.
- **C:** Đánh gãy chiếc răng để lấy đá đen.

**Nhánh A:**

*Ngươi ghìm hai hàm bằng vòng khí, lấy kẹp nhấc đá khỏi chân răng. Ngạc Long chìm xuống sau một tiếng thở dài; những vòng sóng quanh bến nhỏ dần.*

**Nhánh B:**

*Cá mồi dẫn nó tới nền cát. Khi hàm hạ xuống, ngươi chèn nêm đúng khe rồi bẩy mảnh đá; con thú tự lùi ra nước, bỏ lại dấu răng trên gỗ.*

**Nhánh C:**

*Ngươi giáng mạnh vào hàm, lấy đá cùng mảnh răng vỡ. Ngạc Long trườn khỏi bãi để lại vệt máu; lão lái đò thu cả cá mồi chưa dùng vào giỏ.*

## Tuyết Phủ Hẻm Băng, Lang Đàn Xuống Cốc

### Cảnh 115 — Tuyết Phủ Hẻm Băng, Lang Đàn Xuống Cốc · Huyền Băng Cốc

<!-- dlg_sq_hg_huyen_bang_coc_1_s1 -->

*Lam Nguyệt Nhi chống cổng dược viên bằng một cây giáo. Bầy Hàn Băng Lang ngửi mùi thức ăn sau tường.*

**Lam Nguyệt Nhi:** “Đường săn đóng tuyết hết rồi, chúng đói thôi. Đuổi khỏi đây thì lát nữa chúng cào cổng bên.”

**{player_name}:** “Khe bắc còn dấu hươu. Dẫn chúng lên đó được, lại xa luống thuốc.”

**Lam Nguyệt Nhi:** “Để ta giữ cổng. Thịt khô ở chân giáo, lấy giỏ ấy thôi! Đừng mở cả kho!”

*Con đầu đàn cào vào cột băng, kéo theo cả hàng sói thấp người chuẩn bị nhảy.*

**Lựa chọn:**

- **A:** Dựng chắn, dẫn bầy sói về khe bắc.
- **B:** Rải mồi thành đường, tập cho sói tránh cổng.
- **C:** Đánh trọng thương đầu đàn để ép bầy rút.

**Nhánh A:**

*Ngươi ép lớp chắn thành lối cong hướng lên núi, để bầy sói lùi theo đường còn mở. Lam Nguyệt Nhi khép cổng sau con cuối, không có vết chân nào vào dược viên.*

**Nhánh B:**

*Ngươi chia mồi theo từng đoạn xa tường, ngừng rải khi bầy quay đầu về cổng. Chúng theo phần mồi cuối tới khe bắc; Lam Nguyệt Nhi xóa mùi thịt còn trên giáo.*

**Nhánh C:**

*Ngươi quật con đầu đàn xuống nền băng. Nó lê chân dẫn bầy lên núi; Lam Nguyệt Nhi lấy tuyết phủ vệt máu trước cổng, người giữ vườn đứng tránh sang hai bên.*

## Băng Tinh Bít Mỏ, Hàn Mạch Đổi Dòng

### Cảnh 116 — Băng Tinh Bít Mỏ, Hàn Mạch Đổi Dòng · Huyền Băng Cốc

<!-- dlg_sq_hg_huyen_bang_coc_2_s1 -->

*Lam Trạch Uyên cho thợ mỏ rời cửa hầm. Tầng băng mới ép cột chống bên trái nghiêng khỏi hốc.*

**Lam Trạch Uyên:** “Sau vách là mạch Hàn Ngọc. Đạo hữu phá mạnh thì lấy được một xe quặng đấy, rồi lấy gì giữ cửa mỏ?”

**{player_name}:** “Hàn khí từ khe trên đổ xuống. Chỉ khơi cửa, qua một đêm băng sẽ bít lại.”

**Lam Trạch Uyên:** “Vậy đặt đá dẫn hàn chỗ nào? Ta mang cả nêm rồi. Người của ta giữ cột cho đạo hữu.”

*Một lớp băng mỏng nứt ra, để lộ vệt nước đóng lại ngay giữa không trung.*

**Lựa chọn:**

- **A:** Gỡ từng lớp băng, kê lại cột chống.
- **B:** Dẫn luồng lạnh qua rãnh phụ ngoài cửa.
- **C:** Đập thẳng tầng băng để mở cửa ngay.

**Nhánh A:**

*Ngươi cắt băng thành phiến nhỏ, để thợ chèn nêm từng đoạn. Cột trái trở về hốc cũ; Lam Trạch Uyên chỉ cho mở mỏ sau khi kiểm đủ ba điểm chịu lực.*

**Nhánh B:**

*Ngươi đặt đá dẫn hàn vào khe trên, chuyển dòng lạnh sang nền đá trống. Băng ở cửa thôi dày lên; thợ mở được lối mà chưa phải chạm mạch ngọc.*

**Nhánh C:**

*Băng vỡ kéo theo một mảng mái. Lam Trạch Uyên dựng chắn giữ đất, người thợ phải chuyển cột mới tới; khoảng trống vừa mở được rào lại ngay trước mặt ngươi.*

## Rễ Già Trận Thụ, Linh Xà Làm Ổ

### Cảnh 117 — Rễ Già Trận Thụ, Linh Xà Làm Ổ · Thanh Mộc Cốc

<!-- dlg_sq_hg_thanh_moc_coc_2_s1 -->

*Dưới cổ thụ giữ trận, đuôi Mộc Linh Xà quấn xen rễ cây. Một phiến trận thạch đã bị đẩy lệch.*

**Mạc Trường Canh:** “Chúng tìm khí ấm đấy. Đừng vung kiếm! Dưới bụng rắn là rễ nuôi trận của lão phu.”

**{player_name}:** “Khe phía suối còn trống. Dụ chúng khỏi rễ rồi hãy nhấc phiến đá lên.”

**Mạc Trường Canh:** “Lá trong giỏ xua được. Bốc ít thôi! Nồng quá chúng lại cuộn chặt thì khổ.”

*Một con ngóc đầu lên. Trận thạch sau lưng nó chớp tắt, màn sương ở cửa cốc mỏng đi.*

**Lựa chọn:**

- **A:** Tách rắn từng con, giữ nguyên bộ rễ.
- **B:** Dùng mùi lá dẫn cả ổ sang khe trống.
- **C:** Phá ổ thật mạnh, mặc rễ cây bị đứt.

**Nhánh A:**

*Ngươi kê rễ bằng nêm tre rồi gỡ vòng rắn từ ngoài vào. Mạc Trường Canh chuyển chúng qua khe suối; phiến trận thạch được đặt lại khi rễ còn nguyên.*

**Nhánh B:**

*Ngươi vò lá dọc đường thoát, giữ lượng nhỏ như lời dặn. Rắn nối nhau rời gốc; Mạc Trường Canh che rãnh dẫn khí ấm để chúng không quay lại.*

**Nhánh C:**

*Ngươi quét lực dưới gốc, hất cả rắn lẫn một đoạn rễ lên đất. Màn sương thủng một góc; Mạc Trường Canh cắm kỳ phụ vào chỗ rễ gãy rồi đứng giữ trận.*

## Ngoài Sương Máu Loang, Phù Đen Cổ Tay

### Cảnh 118 — Ngoài Sương Máu Loang, Phù Đen Cổ Tay · Thanh Mộc Cốc

<!-- dlg_sq_hg_thanh_moc_coc_3_s1 -->

*Người bị thương gõ vào màn sương rồi ngã khuỵu. Trên cổ tay hắn, một nét phù lóe theo nhịp mạch.*

**Mạc Trường Canh:** “Dừng ngoài cửa! Kẻ đặt phù còn lần được vết máu cuối, đừng dẫn hắn vào tận cốc.”

**{player_name}:** “Vết sườn còn mới. Xin tiền bối bịt nét cuối, vãn bối chữa ngay ngoài này được.”

**Mạc Trường Canh:** “Lão phu giữ sương. Tiểu hữu chọn chỗ chữa đi, nhưng máu đừng để dính đá mở cửa.”

*Người kia kéo tay áo che dấu phù, lắp bắp một địa danh rồi ho ra máu.*

**Lựa chọn:**

- **A:** Khóa dấu truy tung, cứu người ngoài cửa.
- **B:** Chuyển dấu lên vải, lần ngược người đặt phù.
- **C:** Ép khai ngay, giữ hắn ngoài màn sương.

**Nhánh A:**

*Ngươi bọc cổ tay bằng lớp khí kín rồi cầm máu. Mạc Trường Canh dựng lều bên ngoài trận; người bị thương tỉnh lại trước khi được hỏi đường đã đi.*

**Nhánh B:**

*Ngươi đưa phần máu mang nét phù sang dải vải, để nó trôi theo nhánh suối giả. Mạc Trường Canh che người bị thương; một tín hiệu đáp lại sáng lên từ bờ rừng đối diện.*

**Nhánh C:**

*Ngươi ghì cổ tay còn thương tích để hỏi tên người đuổi. Hắn bật ra một tên kho rồi ngất; Mạc Trường Canh gỡ tay ngươi, tự đặt lớp khóa lên dấu phù.*

## Đoàn Xe Bặt Tin, Khe Cạn Đường Tây

### Cảnh 119 — Đoàn Xe Bặt Tin, Khe Cạn Đường Tây · Vạn Bảo Thành

<!-- dlg_sq_hg_van_bao_thanh_2_s1 -->

*Tạ Phù Sinh đặt phiếu trạm thiếu chữ ký lên bàn. Ba ngày rồi đoàn xe Tinh Thiết chưa tới kho.*

**Tạ Phù Sinh:** “Cước trả tới trạm cuối rồi. Người áp tải đâu có lợi gì mà bỏ cả xe trốn một khoản ấy?”

**{player_name}:** “Dây bị cắt. Bùn trên nút còn mới... Xe bị kéo khỏi đường chính rồi.”

**Tạ Phù Sinh:** “Lối tây qua khe cạn! Nếu còn người mắc dưới đó thì chính xe hàng đang bít lối ra.”

*Một người dẫn đường tìm thấy vết bánh quẹo về khe, cạnh đó là mảnh áo người áp tải.*

**Lựa chọn:**

- **A:** Bỏ hàng lại, đưa người áp tải khỏi khe trước.
- **B:** Dò nền chắc, kéo cả xe theo lối khác.
- **C:** Đánh bật toán cướp, ép mở đường thật nhanh.

**Nhánh A:**

*Ngươi tới khe, cắt dây xe đang ghì chân người bị thương. Tạ Phù Sinh nhận đủ người ở trạm; những rương chưa kéo được ghi riêng trên phiếu tổn thất.*

**Nhánh B:**

*Ngươi đo chỗ bùn lún bằng sào rồi chuyển dây sang doi đá. Người áp tải cùng kéo theo nhịp; xe ra khỏi khe mà không phải dỡ quặng giữa đường.*

**Nhánh C:**

*Ngươi phá chốt canh, buộc toán cướp kéo xe lên. Một rương bị bỏ dưới khe để nhẹ tải; người áp tải tự dìu nhau theo sau, không ai lên xe đi cùng ngươi.*

## Chợ Đêm Lầu Minh, Đổi Túi Giữa Phố

### Cảnh 120 — Chợ Đêm Lầu Minh, Đổi Túi Giữa Phố · Vạn Bảo Thành

<!-- dlg_sq_hg_van_bao_thanh_3_s1 -->

*Người mất túi chạy qua sạp vải, còn kẻ hô bắt trộm đứng ngang ngõ. Tạ Phù Sinh ra hiệu người gác giữ hai đầu phố.*

**Tạ Phù Sinh:** “Khoan chặn chợ! Mất một chiếc túi của ta mà bắt cả chợ đổ hành lý ra, đạo hữu bảo ta nhìn mặt họ sao?”

**{player_name}:** “Túi có tua xanh ở khóa phải không? Người bán vải kia vừa giấu đúng một tua dưới tay áo.”

**Tạ Phù Sinh:** “Ở ngõ còn kẻ trông chừng hắn. Đạo hữu chọn một bên, bên kia để ta.”

*Một cuộn vải được quăng ra, che giữa hai người đúng lúc họ đổi túi lần nữa.*

**Lựa chọn:**

- **A:** Khóa cả hai, trả túi trước mặt người gác.
- **B:** Theo tua khóa, bắt đúng người đang giữ túi.
- **C:** Dùng uy áp ép cả sạp hàng quỳ xuống.

**Nhánh A:**

*Ngươi chặn tay dưới cuộn vải, Tạ Phù Sinh giữ kẻ ngoài ngõ. Người mất túi nhận đúng tua khóa; người gác ghi cả hai kẻ đổi túi vào một biên bản.*

**Nhánh B:**

*Ngươi để túi giả qua mặt, bước thẳng tới người bán vải khi tua xanh ló ra. Tạ Phù Sinh giữ đồng bọn ở đầu phố, không phải lục đồ của ai khác.*

**Nhánh C:**

*Cả hai kẻ đổi túi ngã quỵ, người mua vải cũng bị ép rơi đồ. Ngươi lấy được túi giữa cuộn hàng đổ; Tạ Phù Sinh phải gọi người gác đỡ những khách bị vạ lây.*

## Túi Vải Áo Vá, Thư Chưa Kịp Gửi

### Cảnh 121 — Túi Vải Áo Vá, Thư Chưa Kịp Gửi · Thanh Vân Sơn Môn · Bậc chờ khách

<!-- dlg_hq_38_s1 -->

**Nhánh ký ức 1:**

*Tô Vân Hân đặt túi di vật giữa hai người, giữ chỗ ngồi cách xa một bậc. Chuyện Hoàng Phong Tử bị ngươi hạ sát chưa có lời hòa giải; hôm nay nàng chỉ mở lá thư của sư đệ.*

*Tô Vân Hân ngồi trên bậc chờ khách, một tay giữ túi áo cũ, một tay che phong thư khỏi gió.*

**Tô Vân Hân:** “Thư bảo mẫu thân đừng may nữa. Vậy mà... cả ba chiếc đều vá chồng ở khuỷu. Đệ ấy vẫn mang lên hết.”

**Tô Vân Hân:** “Tin mất người ta báo rồi. Còn lá thư này... mang về, bà lại phải đọc lời đệ ấy thêm một lần.”

**Lựa chọn:**

- **A:** Cùng mang túi áo và lá thư về nhà.
- **B:** Ngồi lại, để nàng đọc hết lá thư.

**Nhánh A:**

**{player_name}:** “Mang cả hai đi. Thư đệ ấy viết, có mở hay không để người nhận quyết.”

*Tô Vân Hân cất thư vào ngăn ngoài, đứng lên cùng ngươi.*

**Nhánh B:**

*Ngươi giữ đầu túi khỏi trượt bậc, không giục lên đường. Tô Vân Hân gỡ ngón tay khỏi dòng chữ cuối, đọc nốt phần bị gấp vào trong.*

### Cảnh 122 — Túi Vải Áo Vá, Thư Chưa Kịp Gửi · Thôn dưới Thanh Vân · Hiên nhà

<!-- dlg_hq_38_ve_nha -->

*Người mẹ nhận túi áo, lấy chiếc vá nhiều nhất đặt lên đùi. Bà hỏi con có mặc nó trong lần xuống núi cuối không.*

**Tô Vân Hân:** “Có, thưa bác. Đệ ấy còn sửa cổ tay áo, bảo rộng quá dễ mắc chuôi kiếm.”

*Bà tìm thấy đúng đường chỉ khác màu, gật đầu rất khẽ. Phong thư vẫn ở trong tay ngươi.*

**Lựa chọn:**

- **A:** Đặt thư cạnh bà, để bà tự chọn lúc đọc.
- **B:** Sửa cánh cửa lỏng, để hai người ngồi riêng.

**Nhánh A:**

*Ngươi đặt thư lên mặt áo. Bà mở ngay, lần tay theo dòng chữ nhờ đừng may thêm; Tô Vân Hân ngồi xuống khi bà kéo chiếc ghế thứ hai lại.*

**Nhánh B:**

*Ngươi thay chiếc nêm đang rơi khỏi bản lề. Qua khe cửa, Tô Vân Hân kể lần sư đệ khâu nhầm hai tay áo; người mẹ chỉ đúng chỗ đường chỉ đã tháo.*

### Cảnh 123 — Túi Vải Áo Vá, Thư Chưa Kịp Gửi · Thanh Vân Sơn Môn · Bậc chờ khách

<!-- dlg_hq_38_bac_them -->

*Một đệ tử chạy ngang làm chuông cửa rung. Tô Vân Hân gấp thư lại, lộ ra mặt sau còn trắng.*

**Tô Vân Hân:** “Ta kể thêm được vài chuyện. Lần đầu giữ cửa, đệ ấy suýt mời người giao củi vào ghế trưởng lão.”

**Tô Vân Hân:** “Bà chỉ biết đệ ấy lên núi học kiếm. Mấy chuyện vụng về ấy... chắc đệ ấy chưa dám kể.”

**Lựa chọn:**

- **A:** Lấy giấy, giúp nàng chép đúng những chuyện ấy.
- **B:** Giữ túi áo, cùng nàng xuống núi sáng hôm sau.

**Nhánh A:**

*Ngươi ghi địa điểm khi nàng kể, gạch những câu chưa chắc. Tô Vân Hân tự viết đoạn cuối và ký tên; lá thư mới được đặt cạnh lá cũ, không thay cho nó.*

**Nhánh B:**

*Ngươi nhận túi để nàng viết xong lời gửi. Sáng hôm sau, hai người tới hiên nhà dưới núi; nàng trao thư, còn ngươi đặt đủ ba chiếc áo trước mặt người mẹ.*

## Sạp Thuốc Đóng Sớm, Dấu Mực Cổ Tay

### Cảnh 124 — Sạp Thuốc Đóng Sớm, Dấu Mực Cổ Tay · Vạn Bảo Thành · Sạp thuốc cuối phố

<!-- dlg_hq_39_s1 -->

**Nhánh ký ức 1:**

**Trần Mặc Tiêu:** “Ở Lầu Thiên Cơ, ngươi đổi túi để Tạ hội chủ khỏi thấy đồ. Ta từng làm thế. Vết trên tay này là lần họ bắt được.”

*Trần Mặc Tiêu kéo tay áo che dấu mực bạc. Cửa sạp đã đóng, nhưng hắn vẫn chưa dám rời ngõ.*

**Trần Mặc Tiêu:** “Ta vay mua thuốc. Họ cho trả bằng việc dẫn đường. Biết xe chở gì thì lãi đã vượt cả gốc rồi.”

**Trần Mặc Tiêu:** “Sổ nợ ở nhà trọ. Kho chuyến cuối ở đầu phố. Ngươi muốn xem chỗ nào trước? Ta hết giấu được cả hai rồi.”

**Lựa chọn:**

- **A:** Tới nhà trọ xem sổ và những chuyến hắn dẫn.
- **B:** Tới cửa kho, tận mắt xem chuyến cuối.

**Nhánh A:**

*Trần Mặc Tiêu tháo chìa đeo trong lớp áo, đưa ngươi lên phòng trọ. Hắn để sổ giữa bàn, đứng xa cửa sổ để ngươi đọc trước.*

**Nhánh B:**

*Hắn lật cổ tay mang dấu nhận lên cho người giữ kho nhìn. Cửa hé mở; ngươi theo vào sau lưng hắn trước khi tiếng khóa trở lại.*

### Cảnh 125 — Sạp Thuốc Đóng Sớm, Dấu Mực Cổ Tay · Vạn Bảo Thành · Phòng trọ trên gác

<!-- dlg_hq_39_so_no -->

*Cuốn sổ ghi tiền thuốc, tiền ở, rồi thêm lãi vào cả tiền ăn. Những chuyến dẫn đường được gạch thay cho tiền trả.*

**Trần Mặc Tiêu:** “Đường Bách Thảo ta chỉ, đúng. Nhưng chỉ tới lối hái thuốc, không xuống khe đá. Đưa giấy, câu ấy ta ký.”

**Trần Mặc Tiêu:** “Vân Hân đã hỏi ai đi đường ấy. Ta bảo không biết... Câu đó mới là ta nói dối.”

**Lựa chọn:**

- **A:** Giữ bản khai, để hắn tự nói với Tô Vân Hân.
- **B:** Đối chứng xong, vẫn giữ khoảng cách với hắn.

**Nhánh A:**

*Ngươi đặt bản khai cạnh sổ nợ. Trần Mặc Tiêu chép lại, ký tên rồi mang tới Tô Vân Hân ngay tối ấy; hắn đọc hết câu đã nói dối trước khi xin nàng xem sổ.*

**Nhánh B:**

*Ngươi đánh dấu hai chuyến chưa có người xác nhận, giữ bản chép riêng. Trần Mặc Tiêu được cầm lại chìa phòng, nhưng ngươi không giao hắn giữ lộ trình sắp tới.*

### Cảnh 126 — Sạp Thuốc Đóng Sớm, Dấu Mực Cổ Tay · Vạn Bảo Thành · Cửa kho phía tây

<!-- dlg_hq_39_cua_kho -->

*Sau các sọt dược liệu là hai người bị trói. Người giữ kho nhận cổ tay có mực bạc, ném tiền công cho Trần Mặc Tiêu.*

**Trần Mặc Tiêu:** “Không có chuyến nào nữa! Cởi dây cho họ trước. Tiền, lát nữa tính với ta.”

*Hắn chèn mảnh sọt vào khe cửa. Người giữ kho nhận ra, đưa tay với cuốn sổ trên giá.*

**Lựa chọn:**

- **A:** Cắt dây cứu người, để hắn gọi hộ vệ niêm kho.
- **B:** Giữ kẻ coi kho, thu sổ trước khi bị hủy.

**Nhánh A:**

*Ngươi chắn trước hai người bị giữ. Trần Mặc Tiêu lao ra cửa gọi hộ vệ, tự trình dấu nhận hàng trên tay; kho bị niêm khi người cuối được đưa ra.*

**Nhánh B:**

*Ngươi khóa bàn tay đang chạm giá rồi lấy sổ. Trần Mặc Tiêu tháo dây, dẫn hai người ra và khai tên người giao chìa; cả tiền công lẫn dấu bạc được ghi vào biên bản.*

## Bãi Sậy Đêm Lên, Đèn Soi Bến Đôi

### Cảnh 127 — Bãi Sậy Đêm Lên, Đèn Soi Bến Đôi · Huyết Cốt Bảo Giới · Trạm biên

<!-- dlg_hq_40_s1 -->

**Nhánh ký ức 1:**

*Hách Liên Như đặt đèn xuống bàn, không đưa qua tay ngươi. Nàng vẫn nhớ việc ngươi cướp ở tế đàn, nhưng lấy bút gạch tiếp lối tìm đứa trẻ để ngươi lựa chọn.*

**Nhánh ký ức 2:**

**Hách Liên Như:** “Lấy Cốt Ngọc nhanh tay lắm mà? Đêm nay giữ dây cho đứa trẻ. Đèn trên bàn, ngoài ra chẳng có gì cho ngươi lấy đâu.”

*Triệu Thiết Sơn buộc ba ngọn đèn lên cọc trạm biên. Hách Liên Như trải một chiếc áo trẻ con còn ướt mép.*

**Hách Liên Như:** “Thấy sừng là gác bến đuổi! Phụ mẫu nó còn tìm đường lớn, dấu chân thì xuống bãi sậy rồi.”

**Triệu Thiết Sơn:** “Nước qua cọc thấp rồi. Đạo hữu chọn lối đi, lối còn lại ta giữ đèn!”

**Lựa chọn:**

- **A:** Theo Hách Liên Như xuống bãi sậy.
- **B:** Hỏi người gác, tới nơi cuối cùng thấy đứa trẻ.

**Nhánh A:**

*Ngươi mang đầu dây xuống theo dấu chân nhỏ. Triệu Thiết Sơn giữ nút ở cọc cao, còn Hách Liên Như gọi tên đứa trẻ giữa các cụm sậy.*

**Nhánh B:**

*Ngươi đặt chiếc áo lên bàn người gác, hỏi giờ và hướng nó chạy. Triệu Thiết Sơn cầm đèn đi trước khi ông ta chỉ về chiếc đò bỏ ở bến cũ.*

### Cảnh 128 — Bãi Sậy Đêm Lên, Đèn Soi Bến Đôi · Bến đò biên giới · Bãi sậy

<!-- dlg_hq_40_bai_say -->

**Nhánh ký ức 1:**

*Hách Liên Như nhớ vụ Cốt Ngọc, tự kiểm nút dây phía ngươi thêm một lần. Xong rồi nàng mới xuống doi bùn; đầu dây còn lại vẫn buộc vào cọc Triệu Thiết Sơn đang giữ.*

*Đứa trẻ đứng trên doi bùn, ôm một chiếc giày đã ướt hết. Hách Liên Như ngồi thấp xuống, đưa áo cho nó nhận.*

**Hách Liên Như:** “Giày để ta cầm. Cả hai tay bám dây! Nhìn đèn bên bờ, đừng nhìn nước!”

*Triệu Thiết Sơn đẩy ván qua rãnh nước. Mặt ván vừa đủ một người đi, đầu dây đang cọ vào cọc.*

**Lựa chọn:**

- **A:** Cõng đứa trẻ qua ván, cùng trở lại trại.
- **B:** Giữ dây, đánh đèn dọc lối cho hai người.

**Nhánh A:**

*Ngươi đặt đứa trẻ lên lưng, để Hách Liên Như giữ hai mép ván. Tới trại, nó tự nhận ra mẹ từ xa, đưa lại chiếc giày vẫn ôm chặt trong tay.*

**Nhánh B:**

*Ngươi đổi chỗ dây đang sờn, cắm đèn ở từng điểm chuyển chân. Hách Liên Như đưa đứa trẻ qua theo vệt sáng; Triệu Thiết Sơn thu dây sau người cuối.*

### Cảnh 129 — Bãi Sậy Đêm Lên, Đèn Soi Bến Đôi · Bến đò biên giới · Bờ bên kia

<!-- dlg_hq_40_ben_cu -->

*Người gác soi đèn vào chiếc đò bỏ. Đứa trẻ co dưới mái rách, tay giữ một chiếc giày làm vũ khí.*

**Hách Liên Như:** “Nó đây! Hạ đèn xuống! Rọi vào mặt thế kia nó lên bến bằng cách nào?”

**Triệu Thiết Sơn:** “Ván gãy từ tháng trước. Bờ kia muốn sang đây đều phải vòng qua chỗ lính... Ta biết phải hỏi ai rồi.”

**Lựa chọn:**

- **A:** Đưa trẻ lên, buộc người gác ghi đúng sự việc.
- **B:** Cùng Triệu Thiết Sơn mở lối qua cho hai bờ.

**Nhánh A:**

*Ngươi đỡ đứa trẻ lên, đặt chiếc giày cạnh sổ trạm. Người gác ghi đã đuổi nhầm người, ký trước Triệu Thiết Sơn rồi gạch lệnh tìm gian tế từ lời báo của chính ông ta.*

**Nhánh B:**

*Ngươi ghép lại ván, Hách Liên Như dẫn đứa trẻ lên trước. Triệu Thiết Sơn và người gác cùng ký lệ qua bến; tấm bảng mới được treo cạnh đường ván ngay trong đêm.*

## data/story.js

### Cảnh 130 — Tấm biển nghiêng · Trấn Lạc Phong

<!-- dlg_npc_npc001_xa_la -->

*Người đàn ông bên vệ đường kê vai đỡ tấm biển. Một chiếc đinh cong nằm giữa hai ngón tay ông.*

**Trần Minh:** “Giữ cột hộ ta! Mũi tên quay nữa là khách tới trấn xuống tắm suối hết.”

**{player_name}:** “Ta giữ rồi. Lạc Phong đi bên nào?”

**Trần Minh:** “Hàng tùng, qua miếu rẽ đông. Trần Minh, chuyên chỉ đường. Giá linh thảo thì chịu, đừng hỏi luôn nhé.”

**{player_name}:** “Ta từ Lạc Hà xuống, quả thật suýt hỏi tiếp. Đa tạ đạo hữu.”

**Trần Minh:** “Lúc về nhớ mái miếu. Trời tối còn thấy mái, chữ trên biển thì chưa chắc.”

### Cảnh 131 — Một dòng báo bình an · Trấn Lạc Phong

<!-- dlg_npc_npc001_quen_biet -->

*Trên bàn Trần Minh có những phong thư buộc theo từng thôn. Ông đang dò một địa chỉ bị nhòe mực.*

**Trần Minh:** ““Gửi song thân”... Song thân ở đâu mới được chứ? Người đưa thư đâu có người nhà chung với hắn!”

**{player_name}:** “Ta cũng chưa viết lá nào. Cầm bút rồi chẳng biết bắt đầu từ đâu.”

**Trần Minh:** “Đã ăn, ngủ được, chân tay còn đủ. Ta áp tải bao năm vẫn viết mấy câu ấy.”

**{player_name}:** “Chuyến chẳng kiếm được tiền cũng viết thế à?”

**Trần Minh:** “Càng phải viết! Tiền không có, tin cũng không, ngươi muốn người ở nhà thức tới sáng sao?”

### Cảnh 132 — Dấu cho đường về · Trấn Lạc Phong

<!-- dlg_npc_npc001_tri_ky -->

*Trần Minh dùng than tô lại mũi tên trên tấm biển cũ. Ông chừa bên dưới một khoảng cho người chưa biết chữ.*

**Trần Minh:** “Mưa là mất hết nét rồi. Người khắc biển này hẳn chỉ chọn hôm nắng để đi đường.”

**{player_name}:** “Có khi ta mệt quá, nhìn hai gốc tùng cũng nhận không ra. Đừng nói chữ mờ trong mưa.”

**Trần Minh:** “Nên ta vẽ mái miếu đây. Người đi xa bao năm còn quay lại hỏi, cái mái này phải rõ một chút.”

**{player_name}:** “Ta chỉ mong lần về sau không phải cùng song thân tránh mặt chủ nợ nữa.”

**Trần Minh:** “Mong được vậy. Chưa được thì cũng cứ về, tấm biển của ta đâu hỏi ngươi mang bao nhiêu linh thạch.”

**Lựa chọn:**

- **de-dau:** Ta sẽ để dấu chỉ đường cho người đi sau.
- **n001-tim-ve:** Ta sẽ thu xếp trở về thăm song thân.

**Nhánh de-dau:**

*Trần Minh chấm than lên viên đá: “Chọn mặt khuất mưa thế này. Dấu ngươi để lại, người sau còn phải nhìn thấy.”*

**Nhánh n001-tim-ve:**

*Trần Minh cười: “Vậy nhớ đường qua mái miếu. Về tới nhà thì ngồi ăn cho hết bát cơm, đừng vừa ngồi đã tính đi.”*

### Cảnh 133 — Một nét còn thiếu · Thanh Vân Sơn

<!-- dlg_npc_npc002_xa_la -->

*Nữ kiếm tu giữ vỏ kiếm cách vách đá một tấc, lần theo nét trận văn dưới lớp rêu.*

**Tô Nhược Vân:** “Ngoài vạch trắng! Trận thạch còn sáng, đừng bước vào.”

**{player_name}:** “Ta đứng đây xem được không? Đạo hữu đang sửa nét khắc ấy à?”

**Tô Nhược Vân:** “Tô Nhược Vân, Thanh Vân. Ta đối bản khắc. Nét cuối khuất mất rồi, điền bừa là mở cửa ngược đấy.”

**{player_name}:** “Ta không tu kiếm, xem có hiểu không?”

**Tô Nhược Vân:** “Cứ nhìn đường sáng từ đâu tới. Nó có đòi xem kiếm của ngươi đâu.”

### Cảnh 134 — Lượt tuần thứ hai · Thanh Vân Sơn

<!-- dlg_npc_npc002_quen_biet -->

*Tô Nhược Vân gạch một ô trên thẻ tuần tra rồi quay lại nhìn con đường vừa qua.*

**{player_name}:** “Vừa đi hết một vòng rồi, đạo hữu còn tìm gì?”

**Tô Nhược Vân:** “Lối ra. Ban sáng ta đi xuôi, giờ đi ngược. Hòn đá này chỉ đứng phía kia mới thấy nó che cửa.”

**{player_name}:** “Trên đài Lạc Hà, người ta chỉ nhìn đối thủ. Có ai chịu quay lại xem lối ra thế này đâu.”

**Tô Nhược Vân:** “Trên đài còn người phân xử. Ra ngoài ai thổi còi cho ngươi? Quay lại xem đi.”

**{player_name}:** “Được, ta thử từ đầu bên kia.”

### Cảnh 135 — Chỗ đứng ngoài trận · Thanh Vân Sơn

<!-- dlg_npc_npc002_tri_ky -->

*Nàng đặt ba viên đá quanh trận thạch, để trống phía hướng xuống đường dân đi.*

**Tô Nhược Vân:** “Lối này phải chừa. Khóa được đối thủ mà giữ luôn khách qua đường trong trận, ai đưa họ ra?”

**{player_name}:** “Nhưng đối thủ cũng chạy qua được.”

**Tô Nhược Vân:** “Thì đặt người giữ lối. Thêm ám hiệu ngừng trận. Đừng đợi nhốt cả hai rồi mới bảo không còn cách.”

**{player_name}:** “Vậy người gác cửa còn phải biết lúc nào mở cửa.”

**Tô Nhược Vân:** “Đúng. Bao giờ cùng giữ trận, nghe ta gọi rồi mới động tay nhé.”

**Lựa chọn:**

- **ho-tran:** Nếu trận pháp cần người, ta sẽ trở lại góp sức.
- **len-duong:** Chuyện sau này khó đoán, ta chưa thể hứa trước.

**Nhánh ho-tran:**

*Tô Nhược Vân chỉ khoảng trống giữa ba viên đá: “Ta nhớ lời ngươi. Khi cùng giữ trận, hãy nhận rõ lối rút này trước.”*

**Nhánh len-duong:**

*Tô Nhược Vân thu ba viên đá: “Được. Một người nói rõ chưa thể đến vẫn hơn một vị trí bỏ trống khi trận đã mở.”*

### Cảnh 136 — Vạch trên lôi đài · Huyết Sát Môn

<!-- dlg_npc_npc003_xa_la -->

*Nữ tu áo đỏ dùng mũi giày kẻ lại vạch sân. Thanh kiếm của nàng còn nằm nguyên trong vỏ.*

**Diệp Hồng Y:** “Muốn thử thì vào! Diệp Hồng Y, Huyết Sát Môn. Còn ngươi? Báo tên trước đã.”

**{player_name}:** “Khoan, ta hỏi lệ trước. Đánh tới lúc nào thì dừng?”

**Diệp Hồng Y:** “Ra vạch, hoặc nhận thua. Đang múa chiêu đẹp cũng phải thu, ở đây không chấm phần ấy.”

**{player_name}:** “Không dùng kiếm cũng lên được chứ?”

**Diệp Hồng Y:** “Cứ đem sở trường ra! Chẳng lẽ đổi binh khí là ta không biết đánh nữa?”

### Cảnh 137 — Mất nửa bước · Huyết Sát Môn

<!-- dlg_npc_npc003_quen_biet -->

*Hồng Y xếp hai hòn đá cách nhau một bước chân, rồi bất ngờ đá một hòn sang bên.*

**Diệp Hồng Y:** “Nhìn chân ta! Mũi kiếm đang ở kia, nhưng ta đâu định đứng yên cho ngươi tính.”

**{player_name}:** “Ta nhìn theo tay, chậm mất nửa bước rồi.”

**Diệp Hồng Y:** “Biết thì sửa. Ta từng nhìn chiêu đẹp tới mức lĩnh nguyên một cước.”

**{player_name}:** “Ngươi còn tự kể chuyện ấy à?”

**Diệp Hồng Y:** “Không kể, chờ kẻ đá ta kể chắc? Hắn còn khoe tới giờ đấy!”

### Cảnh 138 — Sau tiếng nhận thua · Huyết Sát Môn

<!-- dlg_npc_npc003_tri_ky -->

*Hồng Y ngồi trên mép đài, quấn lại dải vải đỏ ở cổ tay.*

**Diệp Hồng Y:** “Nghe nhận thua thì thu tay. Muốn đánh tiếp, tìm người chịu đánh với ngươi.”

**{player_name}:** “Hắn vừa chọc giận ngươi như thế mà cũng tha?”

**Diệp Hồng Y:** “Ta thắng rồi. Đánh thêm để hắn bảo ta vừa điếc vừa không hiểu lệ à?”

**{player_name}:** “Hóa ra lên đài với ngươi, biết dừng cũng khó bằng thắng.”

**Diệp Hồng Y:** “Khó thì tập! Dọa người ta sợ hết, lần sau ai lên đánh với ta?”

**Lựa chọn:**

- **ke-chuyen:** Ta sẽ kể cho nàng những chiêu thức học được.
- **ti-thi:** Lần sau gặp, chúng ta lại tỉ thí.

**Nhánh ke-chuyen:**

*Hồng Y kéo thẳng dải vải đỏ: “Ta chờ. Kiếm pháp hay quyền pháp đều được, nhưng nhớ chỉ luôn chỗ ngươi từng bị bắt bài!”*

**Nhánh ti-thi:**

*Hồng Y gõ lên vạch sân: “Một lời đã định. Vẫn quy củ cũ: ra vạch hoặc nhận thua thì dừng.”*

### Cảnh 139 — Chừa lối cho rễ · Đan Các

<!-- dlg_npc_npc004_xa_la -->

*Nữ tu áo trắng đang nhấc một mầm cây khỏi khe gạch. Nàng chỉ chiếc giỏ cạnh chân ngươi.*

**Bạch Tử Yên:** “Giỏ sang trái một chút, phiền đạo hữu. Rễ Thanh Tâm Thảo chạm đáy giỏ rồi.”

**{player_name}:** “Chỗ này cũng là thuốc ư? Ta tưởng cỏ.”

**Bạch Tử Yên:** “Bạch Tử Yên. Cây còn non, gân lá chưa rõ nên dễ nhầm. Cho nó lớn thêm đã.”

**{player_name}:** “Ta từng nhổ cỏ ở Lạc Hà... Mong hồi ấy không có cây này.”

**Bạch Tử Yên:** “Lần sau nhìn rễ trước nhé. Dược viên không phạt người nhìn chậm đâu.”

### Cảnh 140 — Hai lọ cùng màu · Đan Các

<!-- dlg_npc_npc004_quen_biet -->

*Bạch Tử Yên đặt hai lọ sứ giống nhau lên bàn, xoay mặt nhãn về phía ngươi.*

**Bạch Tử Yên:** “Lọ này rửa vết thương, lọ kia dùng cho linh thú. Đừng ngửi rồi đổi, mùi chúng gần giống nhau lắm.”

**{player_name}:** “Nhãn gặp mưa nhòe hết thì sao?”

**Bạch Tử Yên:** “Niêm lại, đem về cho ta. Người bị thương đâu phải để thử xem lọ nào đúng.”

**{player_name}:** “Nhưng đang cần gấp, họ sẽ giục đấy.”

**Bạch Tử Yên:** “Thì cứ để họ giục ta. Viết lại nhãn dễ hơn chữa thêm một vết bỏng thuốc nhiều.”

### Cảnh 141 — Trang để trống · Đan Các

<!-- dlg_npc_npc004_tri_ky -->

*Trong sổ dược của Bạch Tử Yên, dưới một mẫu lá khô còn để trống nửa trang.*

**Bạch Tử Yên:** “Dược tính chưa rõ, dòng này để trống. Giấy thiếu một chữ không sao, toa thuốc sai một chữ thì có đấy.”

**{player_name}:** “Cạnh mẫu lá còn ghi cả tên làng à?”

**Bạch Tử Yên:** “Cùng tên mà mọc khác đất, vị đã khác rồi. Dưới chân Lạc Hà có cây gì? Kể ta nghe được không?”

**{player_name}:** “Song thân ta có dùng vài cây, nhưng ta chỉ nhớ tên gọi trong thôn.”

**Bạch Tử Yên:** “Thì ghi tên trong thôn. Chỗ nào không tiện kể cứ bỏ qua, ta đâu bắt ngươi khai cả gia phả.”

**Lựa chọn:**

- **ke-que:** Ta sẽ kể những vị thuốc thường mọc ở quê.
- **giu-rieng:** Có vài chuyện trong nhà, ta muốn giữ riêng.

**Nhánh ke-que:**

*Bạch Tử Yên mở sang trang mới: “Bắt đầu bằng nơi mọc và hình lá nhé. Công dụng còn cần đối chiếu, ta chưa vội chép thành phương thuốc.”*

**Nhánh giu-rieng:**

*Bạch Tử Yên khép sổ: “Được. Trang ấy cứ để trống. Chúng ta xem hai mẫu lá trên bàn cũng đủ cả buổi rồi.”*

### Cảnh 142 — Mực trên lưng quy · Thiên Cơ Lầu

<!-- dlg_npc_npc005_xa_la -->

*Một tờ bản dập hình mai rùa được chặn bằng bốn viên sỏi. Người chép sử đang cuống quýt đuổi ruồi khỏi mực.*

**Tạ Thiên Cơ:** “Viên phải, đừng nhấc! Mực ướt... À, tại hạ Tạ Thiên Cơ, đang dập bia Huyền Quy. Suýt nữa chưa chào đã đuổi khách.”

**{player_name}:** “Nét chỗ này là chữ hay đá nứt?”

**Tạ Thiên Cơ:** “Đạo hữu cũng thấy thế à! Bản cũ chép thành chữ, bia thật lại nứt ngay dưới nét này.”

**{player_name}:** “Có bản dập khác để so không?”

**Tạ Thiên Cơ:** “Có! Đợi ta lấy. Suýt nữa ta ngồi tô vết nứt hết buổi, còn khen người xưa viết khỏe.”

### Cảnh 143 — Hai bản không khớp · Thiên Cơ Lầu

<!-- dlg_npc_npc005_quen_biet -->

*Tạ Thiên Cơ kéo hai bản dập tới gần cửa sổ. Một chấm mực chỉ hiện rõ khi ánh nắng rọi nghiêng.*

**Tạ Thiên Cơ:** “Khớp rồi! À, khoan... nửa trên thôi. Nửa dưới hình như người sau thêm vào.”

**{player_name}:** “Vậy có đúng chuyện sáu Đại Đế dựng trận không?”

**Tạ Thiên Cơ:** “Mới thấy giống chữ “lục”. Muốn đọc “Lục Đế” quá, tay ta cứ chực chép thêm chữ sau.”

**{player_name}:** “Tay để yên đã. Cần thêm gì mới đọc được?”

**Tạ Thiên Cơ:** “Thêm chứng tích khác dẫn cùng chỗ. Nếu nó dẫn chỗ khác... ta đành gạch chữ “lục” này vậy.”

### Cảnh 144 — Dấu hỏi còn nguyên · Thiên Cơ Lầu

<!-- dlg_npc_npc005_tri_ky -->

*Bên lề sổ của Tạ Thiên Cơ có nhiều dấu hỏi hơn chữ. Một kết luận cũ đã được gạch rất ngay ngắn.*

**Tạ Thiên Cơ:** “Trang này dựa bản nào, phải ghi vào. Lỡ đọc sai còn biết kéo theo mấy trang để sửa.”

**{player_name}:** “Nghiên cứu bao năm, đạo hữu gạch được thật sao?”

**Tạ Thiên Cơ:** “Gạch mà đau chứ! Nhưng để người sau mất thêm mười năm vì ta tiếc tay thì đau hơn.”

**{player_name}:** “Chuyện Hư Kiếp cũng vụn từng mảnh. Chắc còn phải gạch nhiều lắm.”

**Tạ Thiên Cơ:** “Vậy giữ cả dấu hỏi. Người viết chưa biết, đừng để sách tự biết hộ!”

**Lựa chọn:**

- **noi-that:** Ta sẽ lần từng mắt xích, không vội kết luận.
- **can-than:** Điều chưa xác minh, ta sẽ giữ là suy đoán.

**Nhánh noi-that:**

*Tạ Thiên Cơ xoay sổ sang phía ngươi: “Vậy ghi rõ nơi tìm thấy. Lần tới có chứng tích mới, chúng ta so từ trang này.”*

**Nhánh can-than:**

*Tạ Thiên Cơ khoanh dấu hỏi bên lề: “Cứ để dấu này. Ta thích một dấu hỏi đúng chỗ hơn một trang kết luận không có gốc.”*

### Cảnh 145 — Rừng không theo người · Dược viên

<!-- dlg_npc_npc010_xa_la -->

*Một thiếu nữ ngồi buộc lại quai giỏ dưới bìa Hắc Lâm. Hai đầu dây được giấu gọn vào trong.*

**Vũ Tiểu Thanh:** “Đạo hữu giấu dây áo đi đã. Gai trong rừng không nhường người tu pháp, cũng chẳng sợ người luyện thân đâu.”

**{player_name}:** “Đạo hữu đi đường này thường lắm à?”

**Vũ Tiểu Thanh:** “Vũ Tiểu Thanh, hái thuốc. Hôm nào thuốc ít thì nhặt thêm người lạc mang về.”

**{player_name}:** “Vậy ta nhận dấu gì để khỏi bị nhặt?”

**Vũ Tiểu Thanh:** “Mặt đá trắng ở cửa rừng. Đừng bẻ cành! Sáng bẻ một cành, tối gió cho ngươi cả rừng dấu giống nhau.”

### Cảnh 146 — Gói xanh, gói đỏ · Dược viên

<!-- dlg_npc_npc010_quen_biet -->

*Tiểu Thanh bày hai gói thuốc cạnh chiếc giỏ, buộc thêm một nút dây vào gói đỏ.*

**Vũ Tiểu Thanh:** “Đỏ xua thú, xanh cầm máu. Tối không thấy màu thì sờ nút, hai kiểu khác nhau đây.”

**{player_name}:** “Rơi xuống suối, cả hai cùng ướt thì sao?”

**Vũ Tiểu Thanh:** “Nên ta mới bọc hai lớp lá dầu! Đừng chờ rơi rồi mới hỏi mượn lá nhé.”

**{player_name}:** “Ngươi tính cả lúc không thấy đường rồi.”

**Vũ Tiểu Thanh:** “Ta còn muốn về ăn cơm tối. Không tính trước thì chỉ còn ngồi trong rừng tính đói.”

### Cảnh 147 — Chiếc túi dưới gốc cây · Dược viên

<!-- dlg_npc_npc010_tri_ky -->

*Tiểu Thanh vạch một sơ đồ nhỏ trên đất. Cạnh hình ba gốc cây là dấu một chiếc túi.*

**Vũ Tiểu Thanh:** “Lạc nhau thì nhớ chỗ cuối còn thấy bạn đồng hành. Đừng cả hai cùng chạy đi tìm, rồi ta phải nhặt hai người.”

**{player_name}:** “Trên bản đồ đánh dấu một chiếc túi, của ai thế?”

**Vũ Tiểu Thanh:** “Người hái thuốc làm rơi. Người ta đưa ra rồi, túi còn quanh ba gốc cây ấy, tìm mãi chưa thấy.”

**{player_name}:** “Có dịp ta xem lại. Nhưng chưa hẹn được ngày vào rừng.”

**Vũ Tiểu Thanh:** “Ừ, nói thế ta còn nhờ người khác. Chủ túi đang đợi, không thể bảo hắn đợi mãi một chữ “sẽ”.”

**Lựa chọn:**

- **hen-gap:** Ta sẽ giúp tìm lại những vật dụng thất lạc.
- **chua-biet:** Ta chưa dám hứa ngày nào trở lại.

**Nhánh hen-gap:**

*Tiểu Thanh vạch thêm mặt đá trắng: “Ta nhớ ngươi nhận việc. Quanh ba gốc này; chưa thấy túi thì báo chưa thấy, đừng tự đi sâu hơn.”*

**Nhánh chua-biet:**

*Tiểu Thanh xóa vòng khoanh tên người nhận: “Được, ta hỏi chuyến hái thuốc kế tiếp. Dấu cửa rừng thì cứ nhớ lấy, dùng lúc nào cũng được.”*

### Cảnh 148 — Đừng thử bằng tay · Lò rèn

<!-- dlg_npc_npc011_xa_la -->

*Tiếng búa ngừng đúng lúc ngươi bước tới. Người thợ dùng kìm gạt một mẩu sắt đen khỏi mép bàn.*

**Lâm Thiết Sinh:** “Lùi ra! Sắt hết đỏ vẫn làm bỏng tay được đấy.”

**{player_name}:** “Ta tới tìm Lâm Thiết Sinh. Thợ rèn ở đây phải không?”

**Lâm Thiết Sinh:** “Đúng người rồi. Xem hàng đứng bên phải, bên trái còn nóng hơn tính ta đấy.”

**{player_name}:** “Nhờ đạo hữu xem món pháp khí này còn bền được bao lâu.”

**Lâm Thiết Sinh:** “Đặt xuống đã. Chưa xem mối nối, vết rạn mà hứa bền thì ta thành thầy bói mất.”

### Cảnh 149 — Nghe tiếng thép · Lò rèn

<!-- dlg_npc_npc011_quen_biet -->

*Lâm Thiết Sinh gõ hai phôi thép lên đe. Một tiếng ngân dài, một tiếng đục ngắn.*

**Lâm Thiết Sinh:** “Phôi này sáng hơn đúng không? Gõ thử... Rỗng ruột đấy, phôi thứ hai.”

**{player_name}:** “Mài lại có cứu được không?”

**Lâm Thiết Sinh:** “Mài cho sáng chỗ rỗng à? Nấu lại. Ta không bán thứ đợi tới tay khách mới gãy.”

**{player_name}:** “Nấu lại cả mẻ, lò chịu lỗ lớn chứ?”

**Lâm Thiết Sinh:** “Biển lò mang tên ai? Đồ gãy, người ta chửi đúng tên ấy. Ta chịu nấu lại còn hơn.”

### Cảnh 150 — Giữ hay nấu lại · Lò rèn

<!-- dlg_npc_npc011_tri_ky -->

*Trên vách lò treo một cây búa cũ. Cán búa được thay, đầu búa vẫn sứt một góc.*

**Lâm Thiết Sinh:** “Đi xa về thì xem đồ một lượt. Quý nó mấy, vết rạn cũng chẳng vì thế tự liền đâu.”

**{player_name}:** “Thế cây búa cũ trên kia, ngươi không sửa à?”

**Lâm Thiết Sinh:** “Của cha ta. Ta để ngắm, đâu lấy xuống đóng đinh. Già rồi còn bắt làm mãi sao được.”

**{player_name}:** “Ta cũng muốn giữ vài món cũ. Có lẽ phải học xem lúc nào nên để chúng nghỉ.”

**Lâm Thiết Sinh:** “Đem tới đây, ta chỉ cho nhìn vết nứt. Đợi gãy rồi thì chỉ còn học cách nhặt thôi.”

**Lựa chọn:**

- **giu-ky-vat:** Ta sẽ giữ pháp khí cũ và kiểm tra sau mỗi trận.
- **n011-giu-loi:** Ta muốn học thêm cách rèn và sửa pháp khí.

**Nhánh giu-ky-vat:**

*Lâm Thiết Sinh gõ lên mối nối của phôi mẫu: “Nhớ nhìn chỗ chịu lực này. Giữ đồ cũ thì càng không được giấu chỗ yếu của nó.”*

**Nhánh n011-giu-loi:**

*Lâm Thiết Sinh hất cằm về phía đe: “Muốn học thì bắt đầu bằng phân loại phôi. Chưa biết miếng nào rỗng, chưa được cầm búa.”*

### Cảnh 151 — Hỏi giá không mất tiền · Phường thị

<!-- dlg_npc_npc012_xa_la -->

*Chủ quầy đang kê lại bàn cân. Một bên có quả cân, bên kia đặt đúng một hạt đậu.*

**Tống Hữu Tài:** “Cứ xem đi đạo hữu! Tống Hữu Tài ta chưa thu linh thạch bằng mắt bao giờ.”

**{player_name}:** “Cả hạt đậu ấy cũng đem cân bán sao?”

**Tống Hữu Tài:** “Thử cân thôi! Lệch một hạt ở đây, cân cả bó linh thảo là khách mất nguyên nắm linh thạch đấy.”

**{player_name}:** “Vậy cho ta hỏi giá, hôm nay ta chưa mua đâu.”

**Tống Hữu Tài:** “Hỏi đi! Không biết giá, ngày mai đạo hữu nhớ đường nào quay lại quầy ta?”

### Cảnh 152 — Khoản cước bên lề · Phường thị

<!-- dlg_npc_npc012_quen_biet -->

*Tống Hữu Tài dùng móng tay đè một hóa đơn bị gió cuốn. Khoản cước được ghi riêng bằng mực đỏ.*

**Tống Hữu Tài:** “Quên cước qua đèo! Bán một món hụt một ít, mở cuối sổ mới biết ta chăm chỉ lỗ thế nào.”

**{player_name}:** “Người mua còn đó, đòi bù được không?”

**Tống Hữu Tài:** “Đầu ta quên, túi khách chịu à? Giá đã nhận rồi, không đòi thêm.”

**{player_name}:** “Vậy bù khoản thiếu này ở đâu?”

**Tống Hữu Tài:** “Trong lãi của ta chứ đâu. Còn chữ “cước”, viết to lên đây! Xem lần sau mắt ta lướt qua kiểu gì.”

### Cảnh 153 — Món nợ có tên · Phường thị

<!-- dlg_npc_npc012_tri_ky -->

*Cuốn sổ dày của Tống Hữu Tài có một trang ghi tên người đưa hàng, người nhận và ngày hẹn.*

**Tống Hữu Tài:** “Nhận món nào ghi món ấy. Có thiếu còn biết trả ai, đỡ đứng cãi cả buổi bên cái quầy trống.”

**{player_name}:** “Nợ lớn quá, ghi rồi vẫn chưa trả được thì sao?”

**Tống Hữu Tài:** “Trả trước bao nhiêu, còn lại hẹn ngày nào? Nói cho rõ. Người cho nợ cũng phải mua gạo chứ.”

**{player_name}:** “Song thân ta từng đứng trước cửa nhà xin khất. Ta hiểu khó nói tới mức nào.”

**Tống Hữu Tài:** “Vậy cứ nói số thật. Hẹn một tháng thì người ta còn tính được; hẹn ngày vẻ vang, ai biết đợi tới mùa nào?”

**Lựa chọn:**

- **ke-cho:** Ta sẽ ghi rõ việc đã nhận, đã làm và gây ra.
- **khong-hen:** Không sửa hết được, ta vẫn tìm cách giảm bớt hậu quả.

**Nhánh ke-cho:**

*Tống Hữu Tài vuốt phẳng trang sổ: “Ghi cả ngày nữa. Việc nào đã nhận thì ghi tên vào, khỏi quên còn nợ ai.”*

**Nhánh khong-hen:**

*Tống Hữu Tài gật đầu: “Vậy nói rõ phần có thể làm. Ta tính sổ bằng phần đã trả, không tính bằng tiếng thở dài.”*

### Cảnh 154 — Chờ cát lắng · Linh Tuyền

<!-- dlg_npc_npc013_xa_la -->

*Người bên Suối Địa Mạch đặt một lá trúc lên nước. Đầu bút của hắn dừng giữa trang sổ.*

**Hứa Mặc:** “Đợi đã. Cát còn đục.”

**{player_name}:** “Ta ở trên bờ thôi, được không?”

**Hứa Mặc:** “Được. Ta là Hứa Mặc. Cái cần kia đo dòng ngầm, đừng hỏi hôm nay được mấy con.”

**{player_name}:** “Sao lá trúc lại ngược dòng?”

**Hứa Mặc:** “Có xoáy dưới đá. Chờ nó hết vòng sẽ thấy, mặt nước che chỗ ấy rồi.”

### Cảnh 155 — Vạch nước cũ · Linh Tuyền

<!-- dlg_npc_npc013_quen_biet -->

*Hứa Mặc so vệt nước trên đá với một vạch mực đã phai. Hắn ghi thêm thời điểm bên dưới.*

**{player_name}:** “Nước xuống thêm rồi à?”

**Hứa Mặc:** “Dưới vạch cũ rồi. Ít mưa hay đổi địa mạch, chưa rõ.”

**{player_name}:** “Làm sao biết là chuyện nào?”

**Hứa Mặc:** “Sang nhánh kia đo. Cả hai thấp thì xem mưa. Chỉ một nhánh, lần ngược lên đó.”

**{player_name}:** “Vậy ta đợi trên bờ, khỏi khuấy thêm cát.”

### Cảnh 156 — Hòn đá chắn dòng · Linh Tuyền

<!-- dlg_npc_npc013_tri_ky -->

*Một hòn đá nhỏ nằm ngang lạch. Hứa Mặc nhấc nó lên, chờ nước chảy rồi đặt lại.*

**Hứa Mặc:** “Lần lên chỗ nước vừa đổi. Đứng nơi đục nhất, ngươi chỉ thấy cát từ trên trôi tới.”

**{player_name}:** “Chỉ hòn đá này thôi mà chặn cả nhánh ư?”

**Hứa Mặc:** “Chỗ hẹp. Đặt ngay đây là đủ. Người đặt chắc cũng chưa nhìn xuống dưới.”

**{player_name}:** “Không biết mà gây ra thì có phải chịu không?”

**Hứa Mặc:** “Giờ biết rồi. Hòn đá còn để đây hay nhấc đi? Ta hỏi câu ấy trước.”

**Lựa chọn:**

- **tim-nguon:** Ta sẽ tìm nguyên nhân trước khi phán đoán.
- **giu-hua:** Việc do ta lựa chọn, ta sẽ nhận phần trách nhiệm.

**Nhánh tim-nguon:**

*Hứa Mặc chỉ nhánh suối phía trên: “Bắt đầu ở chỗ nước còn trong. So từng đoạn, đừng chỉ chọn đoạn hợp điều ngươi nghĩ.”*

**Nhánh giu-hua:**

*Hứa Mặc đặt hòn đá sang bờ khô: “Vậy sau khi nhận, làm phần sửa được. Nước không đổi chỉ vì người đặt đá đã nhận lỗi.”*

### Cảnh 157 — Chiếc chổi đầu hiên · Kiếm Cốt Lâm

<!-- dlg_npc_npc014_xa_la -->

*Lão nhân ở Kiếm Cốt Lâm không rời mắt khỏi ấm nước. Cây chổi dựa ngay chỗ ngươi định đứng.*

**Tàng Phong Lão Nhân:** “Thỉnh giáo à? Chổi kia, cầm lấy. Quét cho lão phu thấy bậc thềm đã.”

**{player_name}:** “Vãn bối từng quét sân ở Lạc Hà. Chổi thì còn biết cầm.”

**Tàng Phong Lão Nhân:** “Vậy cầm lên! Lá ướt để riêng, lão phu không định ngồi uống trà trong khói.”

**{player_name}:** “Khách tới học công pháp đều quét sân sao, tiền bối?”

**Tàng Phong Lão Nhân:** “Không quét, đứng học trượt chân thì trách công pháp lão phu à? Làm xong rồi nói.”

### Cảnh 158 — Nửa hơi cuối · Kiếm Cốt Lâm

<!-- dlg_npc_npc014_quen_biet -->

*Lão nhân gõ ngón tay lên bàn, chậm hơn nhịp hô hấp của ngươi một chút.*

**Tàng Phong Lão Nhân:** “Thu công! Nửa hơi cuối đâu, ngươi bỏ lại chỗ nào rồi?”

**{player_name}:** “Vãn bối muốn thêm một vòng, trước khi khí tán hết.”

**Tàng Phong Lão Nhân:** “Chén đầy kia. Ngươi rót thêm thử, xem có giữ được hai chén trong một chén không.”

**{player_name}:** “Ướt bàn rồi... Vãn bối xin lau.”

**Tàng Phong Lão Nhân:** “Lau xong hãy vận lại. Lần này giữ hết hơi, đừng tranh thêm vòng với cái chén.”

### Cảnh 159 — Việc còn ở trong tay · Kiếm Cốt Lâm

<!-- dlg_npc_npc014_tri_ky -->

*Tàng Phong đặt chén trà cạnh mảnh trận thạch. Ông xoay mặt khắc về phía ngươi.*

**Tàng Phong Lão Nhân:** “Chiêu nào chưa tập nổi thì cất. Gặp nạn rồi, miệng đọc tên chiêu không đỡ đòn thay tay được đâu.”

**{player_name}:** “Vãn bối cứ nghĩ tới song thân, lại muốn học nhanh thêm một chút.”

**Tàng Phong Lão Nhân:** “Lão phu biết. Nhưng họ muốn mở cửa đón ngươi, đâu muốn khiêng ngươi vào vì luyện quá sức.”

**{player_name}:** “Còn mảnh trận văn này, vãn bối tìm tiếp chứ ạ?”

**Tàng Phong Lão Nhân:** “Tìm cho rõ thì tìm. Trước mắt rót thêm trà đã, ấm này không tự đầy vì ngươi đang lo đại sự đâu.”

**Lựa chọn:**

- **tim-van:** Vãn bối sẽ tìm rõ nguồn gốc trận văn.
- **giu-dao:** Vãn bối sẽ ghi nhớ lời dạy và trở lại thăm tiền bối.

**Nhánh tim-van:**

*Tàng Phong xoay mảnh đá: “Nhìn cả mặt sau. Nét trận cho biết cách vận hành; vết đục có khi cho biết bàn tay nào đã sửa nó.”*

**Nhánh giu-dao:**

*Lão nhân nhìn ra sân: “Lão phu nhớ lời ấy. Khi về, mang người nguyên vẹn là được. Chổi vẫn để đầu hiên.”*

### Cảnh 160 — Bí cảnh · moc

<!-- dlg_dungeon_moc -->

*Thanh Mộc Lâm khép tán trên đầu. Rễ cây che lối cũ; dưới một thân gãy, dấu chân mới còn đọng nước.*

*Rễ cây siết quanh bãi trống. Cổ Mộc Yêu Vương đứng dậy, lá sắc xoay thành từng vòng quanh thân.*

### Cảnh 161 — Bí cảnh · thuy

<!-- dlg_dungeon_thuy -->

*Huyền Thủy Đàm không gợn sóng. Một chuỗi bọt khí đang đi ngược dòng, từ đáy sâu tới ngay dưới bờ.*

*Mặt đầm dựng lên thành vách nước. Huyền Thủy Giao trồi khỏi đáy, lớp vảy lạnh cọ vào thềm đá.*

### Cảnh 162 — Bí cảnh · hoa

<!-- dlg_dungeon_hoa -->

*Trong Xích Viêm Động, nham lưu soi rõ những dấu búa trên vách. Cầu đá phía trước đã đỏ lên vì nhiệt.*

*Xích Viêm Ma Sư bước qua dòng nham. Tro bám trên bờm bùng cháy khi nó cúi đầu gầm.*

### Cảnh 163 — Bí cảnh · kim

<!-- dlg_dungeon_kim -->

*Gió Kim Phong Cốc rít qua những lưỡi kiếm gãy. Trên nền đá, từng vết chém đều hướng về cùng một chỗ.*

*Kim Giáp Kiếm Linh đứng ở giao điểm các vết chém. Trường kiếm vừa nâng, gió trong cốc lập tức đổi hướng.*

### Cảnh 164 — Bí cảnh · tho

<!-- dlg_dungeon_tho -->

*Hậu Thổ Thiên Cung nghiêng dưới tầng đất hóa đá. Bụi rơi đều từ một cột trụ dù chẳng có bước chân nào phía trước.*

*Hậu Thổ Khôi Vương nhấc tay khỏi bệ. Các khối đá trên thân khép vào nhau, chặn kín đường qua nội điện.*

### Cảnh 165 — Bí cảnh · ma

<!-- dlg_dungeon_ma -->

*Sương đen trong Cửu U Ma Uyên phủ mất mép vực. Tiếng đá rơi vọng lại từ hai hướng khác nhau.*

*Sương cuộn khỏi một ngai đá. Cửu U Ma Chủ bước xuống, bóng của nó đi trước cả thân hình.*

### Cảnh 166 — Bí cảnh · loi

<!-- dlg_dungeon_loi -->

*Lôi Đình Cổ Điện mất nửa mái. Chớp nối những nét trận văn đứt gãy; nền đá chỉ im trong khoảng ngắn giữa hai tiếng sấm.*

*Lôi Đình Cổ Thú mở mắt dưới mái điện. Sừng nó chạm luồng chớp, thắp sáng cả dãy trụ đã cháy đen.*

### Cảnh 167 — Bí cảnh · tien

<!-- dlg_dungeon_tien -->

*Thái Cổ Tiên Phủ còn nguyên các giá sách, nhưng bóng chúng trên nền lại thiếu một hàng. Cánh cửa cuối hành lang vẫn đóng.*

*Thủ Hộ Tiên Linh hiện trước bậc thềm. Nó giơ tay, từng đạo văn trên cửa nội phủ sáng lên.*

### Cảnh 168 — Bí cảnh · kiephai

<!-- dlg_dungeon_kiephai -->

*Thiên Môn Kiếp Hải không có bến. Những cột đá giữa sóng lôi mang vết tay của người từng dừng lại trước đây.*

*Trước cửa thiên môn, Thiên Môn Kiếp Chủ đợi giữa hai đợt sóng. Lôi đình trên mặt biển cùng hướng về nó.*

### Cảnh 169 — Cơ duyên · suoi

<!-- dlg_encounter_suoi -->

*Nước suối làm lộ một túi linh thạch kẹt dưới gốc cây. Nút buộc đã mục; ngươi gom những viên còn mắc trong kẽ đá.*

### Cảnh 170 — Cơ duyên · nong

<!-- dlg_encounter_nong -->

*Lão nông chống cuốc nhìn ngươi điều tức: “Đừng đuổi theo hơi thở.” Ngươi thử theo nhịp ông gõ, chỗ khí ứ dần thông.*

### Cảnh 171 — Cơ duyên · qua

<!-- dlg_encounter_qua -->

*Quả rừng chín tách vỏ ngay trên cành. Vị ngọt mát làm dịu cổ họng; đau nhức sau chuyến đi cũng nhẹ bớt.*

### Cảnh 172 — Cơ duyên · quynhan

<!-- dlg_encounter_quynhan -->

*Khách áo xám đặt túi linh thạch xuống phiến đá: “Ta từng được giúp ở đoạn đường này.” Nói xong, người ấy tiếp tục lên dốc.*

### Cảnh 173 — Cơ duyên · duoc

<!-- dlg_encounter_duoc -->

*Trong khe đá, linh thảo đã đủ tuổi mọc lẫn cây non. Ngươi chỉ hái phần trưởng thành, lấp đất lại quanh những rễ còn nhỏ.*

### Cảnh 174 — Cơ duyên · thien

<!-- dlg_encounter_thien -->

*Mưa giữ ngươi dưới mái hiên có người giảng đạo. Nghe cách vận khí quen thuộc được giải từ một hướng khác, ngươi nhận ra chỗ trước đây đã hiểu thiếu.*

### Cảnh 175 — Cơ duyên · hat

<!-- dlg_encounter_hat -->

*Linh điểu làm rơi một hạt giống cứng cạnh lối đi. Ngươi nhặt lên, gói riêng khỏi lớp đất ướt trong hành trang.*

### Cảnh 176 — Cơ duyên · lua

<!-- dlg_encounter_lua -->

*Về tới góc phố, ngươi mở gói hàng mới mua. Dưới lớp linh thảo phủ mặt chỉ có đá cuội; người bán đã rời quầy.*

### Cảnh 177 — Cơ duyên · chuong

<!-- dlg_encounter_chuong -->

*Chướng khí bất ngờ tràn xuống lối mòn. Ngươi thoát ra ở phía đầu gió, nhưng lồng ngực còn đau khi hít sâu.*

### Cảnh 178 — Cơ duyên · ditich

<!-- dlg_encounter_ditich -->

*Trên thềm di tích, một dấu tay còn lưu nhịp vận công. Ngươi điều tức theo phần đạo niệm sót lại, hiểu thêm một chỗ khí mạch.*

### Cảnh 179 — Cơ duyên · mach

<!-- dlg_encounter_mach -->

*Mưa cuốn lớp đất ở chân dốc, để lộ vỉa linh thạch mỏng. Ngươi tách những viên rời trước khi sườn đất lại sạt xuống.*

### Cảnh 180 — Cơ duyên · dong

<!-- dlg_encounter_dong -->

*Cửa động phủ phủ bụi dày, hộp đan trên kệ vẫn nguyên niêm. Bên cạnh chỉ còn một bếp lò đã nguội từ lâu.*

### Cảnh 181 — Cơ duyên · caonhan

<!-- dlg_encounter_caonhan -->

*Người qua đường nghe một nhịp thở rồi chỉ vào chỗ khí nghẽn: “Dẫn qua đây, chậm thôi.” Ngươi làm theo; lúc ngẩng lên tạ ơn, người ấy đã đi xa.*

### Cảnh 182 — Cơ duyên · tuyen

<!-- dlg_encounter_tuyen -->

*Linh tuyền len qua đá mát lạnh. Ngươi ngâm những chỗ bầm, chờ hơi thở đều lại trước khi tiếp tục lên đường.*

### Cảnh 183 — Cơ duyên · conghuong

<!-- dlg_encounter_conghuong -->

*Linh căn khẽ rung khi ngươi qua khe núi. Ngồi lại thuận theo luồng khí tụ về, ngươi giữ được một lượt vận công trọn vẹn.*

### Cảnh 184 — Cơ duyên · thuongnhan

<!-- dlg_encounter_thuongnhan -->

*Thương nhân dọn gánh đặt ít linh tài cạnh ngươi: “Hàng lẻ, ta không mang qua đèo nữa.” Chưa hỏi được tên, gánh đã khuất sau dốc.*

### Cảnh 185 — Cơ duyên · thienthu

<!-- dlg_encounter_thienthu -->

*Dưới bia đổ còn một trang Thiên Thư. Ngươi giữ phẳng mép rách, đọc phần đạo văn chưa bị nước xóa rồi cất kỹ.*

### Cảnh 186 — Cơ duyên · tho

<!-- dlg_encounter_tho -->

*Trường Thọ Quả rụng xuống lớp lá khô. Sau khi dùng, ngươi cảm thấy sinh khí lan chậm từ ngực tới đầu ngón tay.*

### Cảnh 187 — Cơ duyên · phacanh

<!-- dlg_encounter_phacanh -->

*Trong hốc đá có hộp đan vẫn kín sáp. Dược hương trợ phá cảnh thoảng qua khi ngươi mở nắp kiểm tra rồi cất lại.*

### Cảnh 188 — Cơ duyên · trieu

<!-- dlg_encounter_trieu -->

*Linh khí dâng dọc thung lũng, cỏ nghiêng cùng một phía. Ngươi tìm chỗ đứng vững rồi vận công trước khi đợt linh triều qua đi.*

### Cảnh 189 — Cơ duyên · tinhhoa

<!-- dlg_encounter_tinhhoa -->

*Ngũ Hành tụ thành một quầng sáng giữa hai phiến đá. Ngươi dẫn luồng tinh hoa tản ra vào kinh mạch, không để khí va ngược.*

### Cảnh 190 — Cơ duyên · tayan

<!-- dlg_encounter_tayan -->

*Linh dịch ngưng chậm trên thạch nhũ. Ngươi hứng phần đã đọng, dùng từng ngụm rồi ngồi vận công tới khi khí tức lắng xuống.*

### Cảnh 191 — Cơ duyên · tiennhan

<!-- dlg_encounter_tiennhan -->

*Hư ảnh tiên nhân hiện giữa mây, một chỉ chạm tới mi tâm. Khi mây tan, ý niệm chưa thành lời còn ở lại; sinh cơ trong thân đã khác trước.*

### Cảnh 192 — Qua giới · ha

<!-- dlg_tribulation_ha -->

*Kiếp vân Hạ Giới tan. Ngươi sửa lại hành trang, nhìn lần cuối những mái nhà dưới chân núi. Đường lên giới mới đã mở; đường về vẫn cần ghi nhớ.*

### Cảnh 193 — Qua giới · linh

<!-- dlg_tribulation_linh -->

*Lôi đình Linh Giới lắng xuống, quang môn hiện giữa không trung. Ngươi kiểm lại những ghi chép mang theo rồi bước tới ngưỡng cửa chưa có trong bản đồ.*

### Cảnh 194 — Qua giới · tien

<!-- dlg_tribulation_tien -->

*Kiếp vân Tiên Giới rút khỏi tinh hà. Trên trang Thiên Thư, dấu trận Tứ Tượng vẫn còn một khoảng thiếu. Qua thêm một cánh cửa, câu hỏi về Hư Kiếp vẫn theo cùng.*

## data/social.js

### Cảnh 195 — Triệu Nguyệt · gặp gỡ

<!-- dlg_social_friends_trieu_nguyet -->

**Triệu Nguyệt:** “Đạo hữu tìm ai? À, luận kiếm? Được, đợi ta cất cái chén khỏi sân đã.”

### Cảnh 196 — Hồ Thanh · gặp gỡ

<!-- dlg_social_friends_ho_thanh -->

**Hồ Thanh:** “Qua bên này! Khói lò hun cả áo rồi. Kể ta nghe ngoài núi có gì mới, tay ta phân thuốc, tai vẫn nghe được.”

### Cảnh 197 — Bạch Tuyết · gặp gỡ

<!-- dlg_social_friends_bach_tuyet -->

**Bạch Tuyết:** “Uống nhanh nhé. Ta vừa để chén cạnh băng thạch một lát, trà đã lạnh hơn tuyết ngoài cửa.”

### Cảnh 198 — Mạc Kiếm · gặp gỡ

<!-- dlg_social_friends_mac_kiem -->

**Mạc Kiếm:** “Khoan rút kiếm. Có cách nào gỡ nhựa tùng không? Ta chém cành mất một nhát, lau từ sáng chưa xong.”

### Cảnh 199 — Lý Vân Du · gặp gỡ

<!-- dlg_social_dao_ly_van_du -->

**Lý Vân Du:** “Vai lệch rồi. Chưa rút kiếm mà cát dưới chân đã tố cáo đạo hữu. Đứng lại thử xem?”

### Cảnh 200 — Tô Mộng · gặp gỡ

<!-- dlg_social_dao_to_mong -->

**Tô Mộng:** “Cũng phương thuốc ấy, sao mẻ này ta bớt một vị? Đừng nhìn tên người bệnh, xem mạch tượng trước.”

### Cảnh 201 — Hàn Tử · gặp gỡ

<!-- dlg_social_dao_han_tu -->

**Hàn Tử:** “Viên thứ tư để xuống. Ba viên đầu còn chưa nghe lời, đạo hữu định gọi thêm viện binh cho chúng sao?”

### Cảnh 202 — Diệp Lan · gặp gỡ

<!-- dlg_social_dao_diep_lan -->

**Diệp Lan:** “Đứng đây với ta một lát. Thấy bóng cây chạm vạch chưa? Trận đồ ấy, qua một khắc sẽ khác.”

### Cảnh 203 — Vân Thương · gặp gỡ

<!-- dlg_social_dao_van_thuong -->

**Vân Thương:** “Vết lôi rẽ ở đây. Đá còn ướt đấy, đạo hữu sờ thử... khoan, chỗ ấy vẫn nóng!”

### Cảnh 204 — Dao Quang · gặp gỡ

<!-- dlg_social_dao_dao_quang -->

**Dao Quang:** “Hàng này sao để trống à? Đêm qua mây kín. Ta vẽ sao, đâu có vẽ xuyên được mây.”

## data/relations.js

### Cảnh 205 — Trần Minh · quan hệ · Trấn Lạc Phong

<!-- dlg_relation_npc001 -->

**Trần Minh:** “Gửi thư hay hỏi đường? Nếu đi phía tây thì khoan, cầu đang dỡ. Ta không chỉ ngươi xuống sông đâu.”

**Trần Minh:** “Lại chỉ ghi mỗi tên núi! Trên ấy mấy trăm người, chẳng lẽ người đưa thư đứng dưới chân gọi từng tên?”

### Cảnh 206 — Tô Nhược Vân · quan hệ · Thanh Vân Sơn

<!-- dlg_relation_npc002 -->

**Tô Nhược Vân:** “Đứng ngoài vạch đã. Ta vừa đổi phiên, trận chưa nhận hơi người mới. Có chuyện gì thế?”

**Tô Nhược Vân:** “Ngồi đi. Bản đồ không chạy mất được. Còn ngươi, lần trước nói được nửa câu đã vội đi đâu?”

### Cảnh 207 — Diệp Hồng Y · quan hệ · Huyết Sát Môn

<!-- dlg_relation_npc003 -->

**Diệp Hồng Y:** “Cúi xuống! ...Kiếm gỗ đấy. Đám kia luyện kiếm hay luyện ném, chính ta cũng sắp không phân nổi.”

**Diệp Hồng Y:** “Hôm nay chọn trà hay chọn kiếm? Đừng nhìn ta thế, ngươi chọn trà thì ta cũng biết ngồi uống.”

### Cảnh 208 — Bạch Tử Yên · quan hệ · Đan Các

<!-- dlg_relation_npc004 -->

**Bạch Tử Yên:** “Ghế bên cửa ấy. Khoan tới gần lò... Nghe nắp rung chưa? Nó còn nóng tính hơn người tới xin thuốc.”

**Bạch Tử Yên:** “Ta cất sổ thuốc rồi. Chuyện hôm nay chỉ nghe thôi, ngươi cứ nói từ chỗ muốn kể.”

### Cảnh 209 — Tạ Thiên Cơ · quan hệ · Thiên Cơ Lầu

<!-- dlg_relation_npc005 -->

**Tạ Thiên Cơ:** “Bản dập ở đây. Tin thì phải hỏi rõ muốn loại nào: đã kiểm hay mới nghe? Đừng trả cùng một giá.”

**Tạ Thiên Cơ:** “Ta tìm thấy chữ mới! À... nửa chữ. Ngươi ngồi xuống xem cùng đi, kẻo ta mừng sớm rồi lại phải xóa.”

### Cảnh 210 — Vũ Tiểu Thanh · quan hệ · Dược viên

<!-- dlg_relation_npc010 -->

**Vũ Tiểu Thanh:** “Đi trên gạch! Luống ấy vừa gieo sáng nay. Dấu giày ngươi còn dễ nhận hơn tên ghi trên bảng đấy.”

**Vũ Tiểu Thanh:** “Dây xanh ăn được. Dây đỏ... thôi, bỏ tay xuống là phải. Ta rửa tay pha trà, lần này không đố nữa.”

### Cảnh 211 — Lâm Thiết Sinh · quan hệ · Lò rèn

<!-- dlg_relation_npc011 -->

**Lâm Thiết Sinh:** “Đặt lên vải khô. Nóng không? Biết nóng thì đừng thử lại bằng ngón kia!”

**Lâm Thiết Sinh:** “Ngồi cạnh cửa đi. Cái búa ấy đừng gõ, của cha ta đấy. Búa làm việc ở bên này, cứ gọi ta xem cho.”

### Cảnh 212 — Tống Hữu Tài · quan hệ · Phường thị

<!-- dlg_relation_npc012 -->

**Tống Hữu Tài:** “Xem cân đã, giá để sau. Ta chờ được. Đạo hữu gật đầu nhanh quá, ta lại ngờ đã tính thiếu tiền.”

**Tống Hữu Tài:** “Hôm nay uống trà hay tính nợ? Uống trà à? Để ta đậy nghiên mực, kẻo nghe tới linh thạch lại quen tay.”

### Cảnh 213 — Hứa Mặc · quan hệ · Linh Tuyền

<!-- dlg_relation_npc013 -->

**Hứa Mặc:** “Thấy hòn đá sáng không? Đặt chân ở đó. Hòn bên cạnh trông khô, dưới rỗng đấy.”

**Hứa Mặc:** “Cứ ngồi. Ta đợi nước đổi dòng thôi. Chuyện lần trước ngươi kể tới đâu rồi?”

### Cảnh 214 — Tàng Phong Lão Nhân · quan hệ · Kiếm Cốt Lâm

<!-- dlg_relation_npc014 -->

**Tàng Phong Lão Nhân:** “Tìm lão phu thì cầm hộ cái chổi. Hỏi xong mà sân cũng sạch, chẳng phải tiện cả hai sao?”

**Tàng Phong Lão Nhân:** “Đặt tay nải xuống đã, tiểu hữu đứng thế định hỏi xong chạy ngay à? Trà còn ấm đây.”

### Cảnh 215 — Tô Vân Hân · quan hệ · Thanh Vân Sơn Môn

<!-- dlg_relation_to_van_han -->

**Tô Vân Hân:** “Tin ở đâu? Ai thấy? Ta hỏi kỹ để ghi, đạo hữu nói chậm cũng được. Đừng để sót tên người mang tin.”

**Tô Vân Hân:** “Chén ấy để cho đạo hữu. Hôm nay không có tin mới cũng ngồi được mà.”

### Cảnh 216 — Tô Vân Hân · ký ức khe-da

<!-- dlg_relation_to_van_han_memory_khe_da -->

*Ngươi nhận giữ dây, cùng Tô Vân Hân xuống khe tìm sư đệ.*

### Cảnh 217 — Tô Vân Hân · ký ức bo-chay

<!-- dlg_relation_to_van_han_memory_bo_chay -->

*Ngươi chọn tìm đường vòng an toàn, để nàng tiếp tục tìm người dưới khe.*

### Cảnh 218 — Tô Vân Hân · ký ức la-thu

<!-- dlg_relation_to_van_han_memory_la_thu -->

*Ngươi đã ở lại cùng nàng thu xếp lá thư và túi áo của sư đệ.*

### Cảnh 219 — Tô Vân Hân · ký ức giu-truong-lao

<!-- dlg_relation_to_van_han_memory_giu_truong_lao -->

*Ngươi chọn cùng nàng giữ Hoàng Phong Tử sống và cắt đường huyết cổ.*

### Cảnh 220 — Tô Vân Hân · ký ức ha-sat

<!-- dlg_relation_to_van_han_memory_ha_sat -->

*Ngươi hạ sát Hoàng Phong Tử dù Tô Vân Hân chưa thuận ý. Nàng chỉ nhận trao đổi công vụ, không nhận lời hẹn riêng.*

### Cảnh 221 — Tô Vân Hân · ký ức rut-tran

<!-- dlg_relation_to_van_han_memory_rut_tran -->

*Ngươi rút linh lực ngoại trận để khóa Thẩm Mặc, khiến Tô Vân Hân bị thương. Nàng chưa thể tin ngươi giữ phía sau.*

### Cảnh 222 — Trần Mặc Tiêu · quan hệ · Vạn Bảo Thành

<!-- dlg_relation_tran_mac_tieu -->

**Trần Mặc Tiêu:** “Né cái giỏ ra! Thuốc rơi vào tóc thì ngươi gỡ, ta không bồi đâu. Ngồi đây, trà chưa tính tiền.”

**Trần Mặc Tiêu:** “Sạp đóng rồi. Muốn hỏi gì cứ hỏi. Ta không biết sẽ nói không biết, ngươi khỏi mất công đoán mặt ta.”

### Cảnh 223 — Trần Mặc Tiêu · ký ức chia-sam

<!-- dlg_relation_tran_mac_tieu_memory_chia_sam -->

*Ngươi chia phần sâm theo công giữ rắn, nâng đất và nhấc rễ của cả ba người.*

### Cảnh 224 — Trần Mặc Tiêu · ký ức cuop-sam

<!-- dlg_relation_tran_mac_tieu_memory_cuop_sam -->

*Ngươi ép hắn bỏ que nâng rễ để chiếm phần sâm lớn nhất.*

### Cảnh 225 — Trần Mặc Tiêu · ký ức dau-muc

<!-- dlg_relation_tran_mac_tieu_memory_dau_muc -->

*Ngươi đã kiểm một phần việc hắn dẫn đường trả nợ và dấu nhận hàng ở cổ tay.*

### Cảnh 226 — Trần Mặc Tiêu · ký ức nhan-chuyen

<!-- dlg_relation_tran_mac_tieu_memory_nhan_chuyen -->

*Hắn đã tự mang bản khai tới Tô Vân Hân, nói rõ câu đã giấu về đường Bách Thảo.*

### Cảnh 227 — Hoàng Phong Tử · quan hệ · Chấp Pháp Đường

<!-- dlg_relation_hoang_phong_tu -->

**Hoàng Phong Tử:** “Tiểu hữu tìm ai ở Chấp Pháp Đường? Tìm lão phu thì nói từng việc. Lời nghe lại, nhớ nói là nghe lại.”

**Hoàng Phong Tử:** “Chữ ký của lão phu ở cuối. Chỗ nào không khớp cứ chỉ ra. Ký rồi mà còn không dám đọc lại sao?”

### Cảnh 228 — Hoàng Phong Tử · ký ức giu-mang

<!-- dlg_relation_hoang_phong_tu_memory_giu_mang -->

*Ngươi cùng Tô Vân Hân giữ trưởng lão sống, cắt đường huyết cổ nhập vào ông.*

### Cảnh 229 — Hoàng Phong Tử · ký ức go-an

<!-- dlg_relation_hoang_phong_tu_memory_go_an -->

*Móc tà ấn đã được tách khỏi thức hải. Trưởng lão còn nhớ người có mặt tại pháp đàn.*

### Cảnh 230 — Hoàng Phong Tử · ký ức xin-loi

<!-- dlg_relation_hoang_phong_tu_memory_xin_loi -->

*Ngươi đã chứng kiến ông đối diện những trang sổ có chữ ký của chính ông trước bia tổ sư.*

### Cảnh 231 — Lục Dược Trần · quan hệ · Đan Đỉnh Thành

<!-- dlg_relation_luc_duoc_tran -->

**Lục Dược Trần:** “Đừng mở! Mẫu để khay ngoài đã. Niêm này ai dán? Ta xem xong mới biết có thể chạm vào không.”

**Lục Dược Trần:** “Đọc hộ ta giờ này. Ta nhìn cả buổi, chữ nào cũng sắp thành chữ nào. Sai một khắc là hỏng mẻ thuốc.”

### Cảnh 232 — Lục Dược Trần · ký ức kiem-thuoc

<!-- dlg_relation_luc_duoc_tran_memory_kiem_thuoc -->

*Ngươi nhờ ông dạy phép thử độc trên mẫu dược liệu đã cách ly.*

### Cảnh 233 — Lục Dược Trần · ký ức thanh-tam

<!-- dlg_relation_luc_duoc_tran_memory_thanh_tam -->

*Ngươi có mặt khi khép ghi chép liều dùng và hỏa hầu của mẻ Thanh Tâm.*

### Cảnh 234 — Lục Dược Trần · ký ức tron-thuoc

<!-- dlg_relation_luc_duoc_tran_memory_tron_thuoc -->

*Ông đã gạt bỏ chất kích thần ngươi định thêm để nâng giá đan, rồi ghi việc ấy vào biên bản.*

### Cảnh 235 — Bạch Vô Thường · quan hệ · Đan Đỉnh Thành

<!-- dlg_relation_bach_vo_thuong -->

**Bạch Vô Thường:** “Lô nào vậy, đạo hữu? Đưa dấu niêm tiểu nhân xem. Hộp trả để bên kia... vâng, chính cái hộp đạo hữu sắp đặt xuống ấy.”

**Bạch Vô Thường:** “Phiếu đây. Ô trống tiểu nhân để thật, không phải quên ghi. Chưa biết người nhận, tiểu nhân đâu dám bịa tên.”

### Cảnh 236 — Bạch Vô Thường · ký ức cho-dem

<!-- dlg_relation_bach_vo_thuong_memory_cho_dem -->

*Ngươi cùng ông kiểm đầu mối sâm bọc sáp đen và việc giao nhận ở khu lò phế.*

### Cảnh 237 — Tạ Phù Sinh · quan hệ · Vạn Bảo Thành

<!-- dlg_relation_ta_phu_sinh -->

**Tạ Phù Sinh:** “Mua hàng hay mua tin? Ta mở nhầm sổ thì đạo hữu lại bảo một cân thuốc sao tính tới ba người làm chứng.”

**Tạ Phù Sinh:** “Ngồi uống với ta chén này. Không, không có khế ước dưới đáy chén đâu. Hôm nay ta cũng muốn nghỉ một lát.”

### Cảnh 238 — Tạ Phù Sinh · ký ức giao-so

<!-- dlg_relation_ta_phu_sinh_memory_giao_so -->

*Ngươi giao sổ cho hội chủ niêm kho trước nhân chứng, gọi người có chữ ký tới đối chứng.*

### Cảnh 239 — Tạ Phù Sinh · ký ức giu-gia

<!-- dlg_relation_ta_phu_sinh_memory_giu_gia -->

*Ngươi rút sổ khỏi cuộc niêm kho, bán cho môi giới lấy linh thạch.*

### Cảnh 240 — Mạc Trường Canh · quan hệ · Thanh Mộc Cốc

<!-- dlg_relation_mac_truong_canh -->

**Mạc Trường Canh:** “Theo mốc tre nhé, tiểu hữu. Lão phu cắt nốt cành này... đừng đi tắt, rễ nổi ấy từng giữ lại mấy đôi giày rồi.”

**Mạc Trường Canh:** “Hôm nay nghỉ dẫn khí. Tiểu hữu có chuyện gì ngoài núi không? Lão phu nghe mãi tiếng lá, cũng muốn đổi một bữa.”

### Cảnh 241 — Mạc Trường Canh · ký ức giu-re

<!-- dlg_relation_mac_truong_canh_memory_giu_re -->

*Ngươi giữ trận bàn hộ đài qua trận đấu ở Lạc Hà; ông còn lưu kết quả cùng sổ y vụ.*

### Cảnh 242 — Mạc Trường Canh · ký ức ep-bao

<!-- dlg_relation_mac_truong_canh_memory_ep_bao -->

*Ông nhớ ngươi đã ép mượn trận bàn để chiếm thế trên lôi đài, làm vỡ một góc hộ đài.*

### Cảnh 243 — Mạc Trường Canh · ký ức thay-kinh

<!-- dlg_relation_mac_truong_canh_memory_thay_kinh -->

*Ngươi đã xem ghi chép điều tức và những lần ông dừng trước cửa Hóa Thần.*

### Cảnh 244 — Hách Liên Như · quan hệ · Huyết Cốt Bảo Giới

<!-- dlg_relation_hach_lien_nhu -->

**Hách Liên Như:** “Qua cổng có đèn! Đoàn còn điểm người, đừng chui qua dây chốt rồi bắt ta đếm lại từ đầu.”

**Hách Liên Như:** “Hết phiên rồi. Đi cùng ta một đoạn nhé? Kể chuyện gì cũng được, miễn hôm nay đừng mở đầu bằng số người bị thương.”

### Cảnh 245 — Hách Liên Như · ký ức cuu-tre

<!-- dlg_relation_hach_lien_nhu_memory_cuu_tre -->

*Ngươi cùng nàng hộ tống đoàn trẻ và người bị thương ra khỏi hẻm núi Cổ Độc Phong.*

### Cảnh 246 — Hách Liên Như · ký ức hoa-mu

<!-- dlg_relation_hach_lien_nhu_memory_hoa_mu -->

*Ngươi dùng khói che lối để nàng kéo cả nhóm qua suối bằng dây dẫn.*

### Cảnh 247 — Hách Liên Như · ký ức cuop-ngoc

<!-- dlg_relation_hach_lien_nhu_memory_cuop_ngoc -->

*Ngươi giật Cốt Ngọc của nàng để mở đường riêng, khiến đoàn sau mắc ngoài hộ trận.*

### Cảnh 248 — Hách Liên Như · ký ức cuop-bach-ho

<!-- dlg_relation_hach_lien_nhu_memory_cuop_bach_ho -->

*Ngươi cưỡng đoạt mạch Bạch Hổ để giữ hồn Tiêu Ngọc, làm rạn hộ trận mà nàng phải ở lại vá.*

### Cảnh 249 — Hách Liên Như · ký ức ben-do

<!-- dlg_relation_hach_lien_nhu_memory_ben_do -->

*Ngươi cùng nàng và Triệu Thiết Sơn tìm trẻ lạc, đưa đứa trẻ về nơi có người thân chờ.*

### Cảnh 250 — Hách Liên Cốt · quan hệ · Tế đàn Cổ Cốt

<!-- dlg_relation_hach_lien_cot -->

**Hách Liên Cốt:** “Dừng ngoài vạch đã. Tiểu hữu hỏi mạch Bạch Hổ hay phép giữ hồn? Lão phu lấy đúng quyển, khỏi để ngươi đứng chờ.”

**Hách Liên Cốt:** “Ngồi xuống nói. Chưa tìm ra thì bảo chưa tìm ra, lão phu còn sửa đường tìm. Hẹn một ngày đẹp để làm gì?”

### Cảnh 251 — Hách Liên Cốt · ký ức ba-quyen

<!-- dlg_relation_hach_lien_cot_memory_ba_quyen -->

*Ngươi đứng đủ ba thế quyền, xin mượn ngọc giữ hồn Tiêu Ngọc trước người trong trại.*

### Cảnh 252 — Hách Liên Cốt · ký ức cuong-doat

<!-- dlg_relation_hach_lien_cot_memory_cuong_doat -->

*Ngươi cưỡng đoạt mạch Bạch Hổ để ép ngọc giữ hồn, để lại vết rạn trong hộ trận của trại.*

### Cảnh 253 — Thẩm Thanh Xuyên · quan hệ · Thanh Vân Sơn Môn

<!-- dlg_relation_tham_thanh_xuyen -->

**Thẩm Thanh Xuyên:** “Hồ sơ đâu? Thiếu trang cũng đưa bổn tọa xem. Chép lại ngay ngắn rồi mất cả vết xé thì còn tra ai?”

**Thẩm Thanh Xuyên:** “Hôm nay không bàn hồ sơ. Chấp sự giữ sổ rồi, ngươi ngồi uống cùng bổn tọa một chén. Hay vẫn có việc muốn báo?”

### Cảnh 254 — Thẩm Thanh Xuyên · ký ức giao-ban-ghi

<!-- dlg_relation_tham_thanh_xuyen_memory_giao_ban_ghi -->

*Ngươi giao Thanh Vân điều tra trách nhiệm sau trận Cổ Hoàng, kể cả tên người trong tông.*

### Cảnh 255 — Thẩm Thanh Xuyên · ký ức cuu-tho

<!-- dlg_relation_tham_thanh_xuyen_memory_cuu_tho -->

*Ngươi giữ lối hầm để đưa thợ mỏ ra ngoài trước khi truy người giữ huyết phiên.*

### Cảnh 256 — Lam Nguyệt Nhi · quan hệ · Huyền Băng Cốc

<!-- dlg_relation_lam_nguyet_nhi -->

**Lam Nguyệt Nhi:** “Khép nhẹ cửa thôi, tuyết tạt ướt cả trang rồi! Ngồi cạnh lò than nhé, ta hong khô chỗ này đã.”

**Lam Nguyệt Nhi:** “Đọc cùng ta không? Chỗ chưa rõ vẫn để trống. Nếu mỏi mắt thì rót trà giúp ta, đừng lén điền hộ đấy.”

### Cảnh 257 — Lam Nguyệt Nhi · ký ức giup-tim-nguoi

<!-- dlg_relation_lam_nguyet_nhi_memory_giup_tim_nguoi -->

*Ngươi cùng nàng xuống Hàn Tuyền, để nàng giữ chìa và nhận phần giữ đường lui.*

### Cảnh 258 — Lam Nguyệt Nhi · ký ức pha-hang

<!-- dlg_relation_lam_nguyet_nhi_memory_pha_hang -->

*Ngươi đoạt phù cổ rồi phá cột băng, vùi lối hang còn dấu vết huynh trưởng nàng.*

### Cảnh 259 — Lam Nguyệt Nhi · ký ức tra-phu

<!-- dlg_relation_lam_nguyet_nhi_memory_tra_phu -->

*Ngươi đẩy lui người giữ động, giao phù cổ để nàng giữ cùng mảnh áo huynh trưởng.*

### Cảnh 260 — Lam Trạch Uyên · quan hệ · Huyền Băng Cốc

<!-- dlg_relation_lam_trach_uyen -->

**Lam Trạch Uyên:** “Kho hàn ngọc hay tộc lục? Hai người giữ hai chìa khóa. Đạo hữu nói rõ, ta gọi một lần cho đúng.”

**Lam Trạch Uyên:** “Hôm nay không có gia nghị. Chuyện trong nhà, đạo hữu cứ hỏi ta. Ta biết thì kể, khỏi sai người chạy hết các phòng.”

### Cảnh 261 — Lam Trạch Uyên · ký ức giao-quyen

<!-- dlg_relation_lam_trach_uyen_memory_giao_quyen -->

*Ngươi chứng kiến việc trao quyền giữ tộc lục và đối chiếu hồ sơ Hàn Tuyền trước Lam gia.*

### Cảnh 262 — Triệu Thiết Sơn · quan hệ · Lạc Nhật Hoang Nguyên

<!-- dlg_relation_trieu_thiet_son -->

**Triệu Thiết Sơn:** “Tựa khiên vào cọc ấy. Ghế bên này mới sửa. Đạo hữu qua bến tới à? Nước hôm nay có lên không?”

**Triệu Thiết Sơn:** “Cầm hộ đầu dây một lát. Đừng lo, nối xong ta rót nước, không tiện tay giao luôn phiên trực cho đạo hữu đâu.”

### Cảnh 263 — Triệu Thiết Sơn · ký ức van-bia

<!-- dlg_relation_trieu_thiet_son_memory_van_bia -->

*Ngươi cùng hắn đọc lại sáu danh hiệu và những vết đục trên bia cổ Lạc Nhật.*

### Cảnh 264 — Triệu Thiết Sơn · ký ức ben-do

<!-- dlg_relation_trieu_thiet_son_memory_ben_do -->

*Ngươi góp sức tìm trẻ lạc ở bến biên giới; hắn đã điểm đủ người trở về trạm.*

### Cảnh 265 — Diệp Thanh Linh · quan hệ · Lạc Nhật Hoang Nguyên

<!-- dlg_relation_diep_thanh_linh -->

**Diệp Thanh Linh:** “Đợi ta thu quyền đã. Muốn luyện cùng à? Chọn thế hợp đạo lộ của ngươi, ta không bắt ai cũng chống đất bằng một tay.”

**Diệp Thanh Linh:** “Vai nhẹ hơn rồi! Ta đổi chân trụ ở đây, ngươi nhìn giúp. Đừng chỉ khen, chỗ gượng còn đau thật đấy.”

### Cảnh 266 — Diệp Thanh Linh · ký ức dan-sach

<!-- dlg_relation_diep_thanh_linh_memory_dan_sach -->

*Ngươi đưa đan sạch và nhận hộ pháp để nàng thử khai khiếu.*

### Cảnh 267 — Diệp Thanh Linh · ký ức nhat-do

<!-- dlg_relation_diep_thanh_linh_memory_nhat_do -->

*Nàng thấy ngươi đứng chờ lần khai khiếu thất bại để nhặt pháp bảo của nàng.*

### Cảnh 268 — Tần Phong · quan hệ · Thanh Mộc Cốc

<!-- dlg_relation_tan_phong -->

**Tần Phong:** “Đường xe tù thì ta nhớ. Truyền pháp à? Đoạn ấy ta không thấy. Đừng chép chung vào lời ta khai nhé.”

**Tần Phong:** “Chỗ này ta chưa tới nên khoanh trống. Ngươi muốn hỏi lại đoạn nào? Cứ hỏi, ta nhớ tới đâu chỉ tới đó.”

### Cảnh 269 — Tần Phong · ký ức cuu-mang

<!-- dlg_relation_tan_phong_memory_cuu_mang -->

*Ngươi trị huyết trùng, viết rõ tình trạng gửi Mạc Trường Canh và cho hắn rời đầm theo người dẫn đường.*

### Cảnh 270 — Tần Phong · ký ức roi-di

<!-- dlg_relation_tan_phong_memory_roi_di -->

*Ngươi đổi linh thạch lấy lộ đồ rồi buộc hắn rời vùng; hắn bỏ áo hiệu U Minh trước khi xuống thuyền.*

### Cảnh 271 — Thẩm Mặc · quan hệ · Vong Hư Nhai

<!-- dlg_relation_tham_mac -->

**Thẩm Mặc:** “Đạo hữu tìm nhầm người rồi chăng? Ta mới ghé quán này, chưa kịp gọi trà đã phải khai lai lịch sao?”

### Cảnh 272 — Thẩm Mặc · ký ức ngoc-den

<!-- dlg_relation_tham_mac_memory_ngoc_den -->

*Hư Không đã khép, dấu ngọc đen còn được giữ để đối chứng. Đường thoát và tung tích của Thẩm Mặc vẫn chưa rõ.*
