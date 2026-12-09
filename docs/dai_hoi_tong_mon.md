# Đại Hội Tông Môn Lạc Hà — thiết kế nội dung và hệ thống

Ngày đối chiếu: 07-12-2026. Nguồn truyện: [thiết kế cốt truyện](thiet_ke_cot_truyen_tu_tien.md). Kịch bản đọc: [kịch bản Đại Hội](kich_ban_dai_hoi_tong_mon.md).

**Trạng thái bàn giao:** tài liệu thiết kế, không phải thông báo phát hành tính năng. Game hiện có hệ hội thoại nhiệm vụ, khảo hạch nhập môn, nhiệm vụ tông môn và trình diễn giao đấu. Chưa có bộ máy Đại Hội Lạc Hà, trạng thái lôi đài an toàn, bảng đấu hoặc sổ thưởng tuần được mô tả dưới đây. Những tên file mới, lệnh mới, trường save mới và số thưởng trong phần hệ thống là yêu cầu cho một đợt triển khai sau.

## 1. Mục tiêu và hai lớp triển khai

Người chơi từng làm tạp dịch ở Lạc Hà trở lại võ đài, có cơ hội thắng Diệp Lăng bằng chuẩn bị và ứng biến. Người chơi thua hoặc rút lui vẫn tìm được chứng cứ ở Huyết Sát Lâm, tiếp tục tuyến Cổ Hoàng và có đường cứu vãn quan hệ với tông chủ. Đại Hội không phải cuộc kiểm tra linh căn lần hai, không tự đổi tông đang gia nhập, không bắt người chơi đổi đạo lộ.

| Lớp | Có thể dùng gì | Điều tài liệu này yêu cầu | Cách gọi trong sản phẩm |
| --- | --- | --- | --- |
| A — chương truyện | `questChoose`, stage/choice/recall hiện có, biến số nguyên và thưởng linh thạch của quest | Đưa cảnh đăng ký, chuẩn bị, đối đầu, kết quả, Huyết Sát Lâm và hồi tưởng vào chuỗi truyện; biểu diễn kết quả bằng hội thoại có điều kiện | “Đại Hội Lạc Hà · chương truyện”; kết quả là kết quả cảnh truyện, chưa phải trận đấu tương tác |
| B — sự kiện PvE thật | Hạ tầng lệnh, giao dịch lưu nhân vật, RNG máy chủ, màn lôi đài có thể tái sử dụng | Bộ máy giao đấu riêng, thanh sinh lực ảo, bảng tám người, save theo lượt, bộ quyết toán và sổ thưởng theo tài khoản/tuần | “Đại Hội Lạc Hà · lôi đài”; chỉ mở sau khi hoàn tất các kiểm thử ở mục 16 |

Hai lớp dùng chung nhân vật, cờ có nghĩa, câu gọi lại và các kết thúc. **Một lựa chọn hội thoại không phải bằng chứng thắng trận ở lớp B.** Khi chỉ có lớp A, màn truyện không gắn nhãn “PvP”, không dựng thanh HP rồi coi hoạt cảnh đã tạo kết quả chiến đấu. Trình chiếu có thể minh họa kết quả truyện đã được xác định.

Phần thưởng vật phẩm 6.000 linh thạch ở mục 10 chỉ thuộc thiết kế B. Lớp A tiếp tục dùng cơ chế thưởng quest thật của phiên bản nội dung được phát hành; không cộng thưởng B bằng cách thêm thoại, không phát lại thưởng quest cũ. Trong dữ liệu trước lần xây lại, khóa tương thích `mq_04_thanh_moc_thanh_long` có thưởng 250 linh thạch; số đó không tự chuyển thành gói 6.000.

## 2. Canon, phạm vi và năm lớp của nhiệm vụ

| Nội dung | Quyết định |
| --- | --- |
| Địa điểm | Lạc Hà Tông, võ đài ngoại viện; điểm truyện `loc_lac_ha_son_mon` tại `zone = 1`. Chính tuyến giữ khóa `mq_04_thanh_moc_thanh_long` cho Đại Hội và `mq_05_huyet_cot_bach_ho` cho tai họa cuối Trúc Cơ tại đây. Lạc Hà là tông trong quá khứ truyện; không thêm âm thầm vào enum ba tông đang chơi. |
| Người dự | Đệ tử Lạc Hà và khách tu có thư giới thiệu; người đang thuộc Thanh Vân Tông, Huyết Sát Môn, Vạn Dược Cốc hoặc chưa nhập tông đều dự được. |
| Cảnh giới ở thời điểm truyện | `{player_name}` Trúc Cơ tầng 1, Diệp Lăng Trúc Cơ tầng 2. Runtime Pháp tu gọi hai bậc này là Trúc Cơ Sơ kỳ/Trung kỳ; dùng “Sơ kỳ/Trung kỳ” trong UI, không đổi số tầng lưu. |
| Thể tu | Cùng mốc nội dung `realm = 1`; tên cảnh giới là Dịch Cân Đoán Cốt, không ép gọi thân thể là Trúc Cơ. Ba tiểu cảnh giới Thể tu không ánh xạ thẳng sang bốn tiểu cảnh giới Pháp tu. |
| Phần thưởng truyện | Uy tín và quan hệ; thắng mở danh hiệu hội, thua mở một cuộc điều tra có ích. Không trao ưu thế bắt buộc để qua cốt truyện. |
| Kẻ địch dài hạn | Cổ Hoàng can thiệp quy trình và tìm cách thu hồi chứng cứ. Chưa vạch trần toàn bộ Huyết Ma Công ngay trên võ đài. Huyết Sát Môn hiện tại không phải Huyết Ma Tông. |
| Hậu tuyến | Tiêu Ngọc tự kiểm tra sổ niêm phong, giữ bản sao và bố trí dấu đường; Trần Bình lo nhân chứng và đường rút. Tiêu Ngọc không tồn tại chỉ để trao ngọc bội rồi chờ được cứu. |
| Sự kiện về sau | Đại Hội Vạn Tông ở Nguyên Anh, mười hai Thánh Địa Trung Châu, mục tiêu Top 10 Thiên Kiêu Bảng. Không dùng bảng tám người, thưởng Trúc Cơ hoặc tên “quán quân Lạc Hà” để thay sự kiện đó. |

| Quest | Mục đích hệ thống | Cảm xúc và xung đột | Điều kiện, hệ quả | Nhịp và phần thưởng |
| --- | --- | --- | --- | --- |
| `q_event_dai_hoi_tong_mon` | Dạy đọc chiêu, lựa chọn thế đánh, tham gia tông môn và lưu kết quả | Được nhìn nhận; giấu thực lực hay công khai, đấu tiếp hay bảo toàn chứng cứ | Đã đến đoạn truyện tương ứng, nội dung từ `realm 1`; khách tu có cùng quyền; thắng/thua/rút lui đều kết thúc hợp lệ | Chương truyện 6–10 phút đọc; lần lôi đài đầu 8–12 phút cả thoại, các lần sau 3–6 phút theo nhịp chủ động |
| `q_side_huyet_sat_lam` | Cứu vãn sau thua, điều tra thay vì cày bù cảnh giới | Chọn giữ lời với nhân chứng hay chặn kẻ mang sổ giả; kết quả không phụ thuộc nhục nhã | Mở sau thua/rút lui; thắng cũng được đọc tuyến điều tra; kết thúc cung cấp chứng cứ và đường thoát hẻm núi | 3–5 phút; gói bù tới cùng trần thưởng truyện, không thêm mốc luyện công bắt buộc |

Mô hình MC là **lai**: xuất thân hàn môn, từng bị chèn ép và mong bảo vệ người thân là cố định; người chơi quyết định cách chuẩn bị, thái độ, giữ hay lộ khí tức, và cách xử lý chứng cứ. Tên hiển thị `{player_name}`. Không mặc định người chơi là nam hoặc có quan hệ tình cảm với Tiêu Ngọc.

### Thẻ cảnh trước khi viết thoại

| Cảnh | Giá trị đầu → cuối | Mong muốn / cản trở | Lựa chọn có giá | Dấu vết ở cảnh sau |
| --- | --- | --- | --- | --- |
| 1. Cửa đăng ký | Bị xem là người ngoài → có suất chính danh | Chấp sự cần niêm danh; Diệp Lăng muốn loại khách tu | Dùng thân phận cũ hoặc thư khách; có thể hoãn | Hai cách xưng danh được nhắc ở cảnh 11 và 17 |
| 2. Sau giá binh khí | Chỉ muốn thắng → biết dấu hiệu sai niêm phong | Trần Bình muốn giữ sổ; Tiêu Ngọc cần người kiểm tra | Giữ bản sao trước hay nhờ nhân chứng mang đi | Người cầm bản sao và cách cứu ở cảnh 15, 16 |
| 3. Phép thử dự tuyển | Bị đánh giá bằng tư chất → được đánh giá bằng quyết định | Trịnh Tùng giữ giữa đài | Dẫn ra rìa hoặc đỡ đòn lấy điểm | Cách thắng được nhắc ở cảnh 4, 17; thua mở cảnh 12 |
| 4. Kỳ nghỉ vòng một | Tự xoay xở → chọn một thế chuẩn bị | Thời gian nghỉ hữu hạn | Xem cổ tay Diệp hoặc kiểm tra dấu chân; có thể chỉ dưỡng sức | Hai tín hiệu khác nhau có đáp án ở cảnh 7, 8 |
| 5. Tứ kết | Muốn vượt nhanh → hiểu giá của công và thủ | Thiệu Ninh đặt trọng tâm thấp | Ép biên hoặc giữ vững trận | Cảnh 6/17 gọi lại; thất bại không bị xóa lời chọn |
| 6. Bán kết | Đủ sức tiến xa → còn quyền dừng | Hà Vân đổi nhịp trận | Tiếp tục, nghỉ một lát, hoặc rút | Rút lui được tôn trọng ở cảnh 12, 14 |
| 7. Diệp, khởi thế | Bị khinh thị → có một nhịp đọc đối thủ | Năm thành công lực nhưng khoảng cách tiểu cảnh vẫn thật | Tiến sát khi hắn siết cổ tay hoặc giữ khoảng cách | Cảnh 8 nhắc việc đã quan sát; không có câu “biết bí pháp nên tự thắng” |
| 8. Diệp, nóng nảy | Sơ hở thoáng qua → chọn cách dùng | Trọng tài và Cổ Hoàng đều nhìn | Lộ khí tức trả đòn hoặc giữ thế chờ cạn lực; luôn được nhận thua | Cảnh 9/10/12 và bản tóm lược dùng đúng kết quả |
| 9. Diệp, dốc sức | Còn khả năng thất bại → kết quả được xác nhận | Đòn toàn lực có báo trước | Chọn một phản chế phù hợp hoặc dừng | Không tự thay lựa chọn thành tử thương; vào cảnh 10 hoặc 12 |
| 10. Công bố thắng | Trận thắng riêng → công nhận công khai | Cổ Hoàng muốn giữ quyền kiểm soát | Nộp chứng cứ ngay hoặc gửi bản sao kín | Tông chủ nhắc lại cách giao ở cảnh 16 |
| 11. Phản ứng Cổ Hoàng | Giấy thắng tưởng an toàn → giấy có thể bị thu hồi | Lão đòi thẩm tra | Xin biên nhận hoặc giữ nhân chứng | Cảnh 15 có vật/nhân chứng cụ thể, không dựa vào thiện cảm mơ hồ |
| 12. Thua hoặc rút | Mất quyền đi tiếp → còn quyền tự chọn việc sau hội | Diệp khiêu khích, người chơi chưa biết sổ thật ở đâu | Nhận trợ cấp và đi rừng, hoặc về nghỉ rồi đi | Cảnh 14/17 nhắc khác nhau; không phạt chờ ba ngày |
| 13. Trở lại muộn | Sợ mất đoạn truyện → có thể xem lại và tiếp tục | Hội đã tan hoặc nhân vật vượt cảnh giới | Xem hồ sơ cũ hoặc nhận đầu mối hiện tại | Cảnh 17 ghi đúng “đọc lại”, không tự sinh chiến thắng |
| 14. Huyết Sát Lâm | Thua cuộc → chủ động tìm sự thật | Sổ dấu có hai mồi: hạt sơn niêm + vết kéo bánh xe | Giữ lối cho người mang tin hoặc bám xe sổ | Hai cách đều cho chứng cứ đủ và được nhắc ở cảnh 15/16 |
| 15. Dấu đường của Tiêu Ngọc | Bị truy ép → có phương án đã chuẩn bị | Cổ Hoàng chặn lối; ân tông chủ có thể thấp | Gửi lệnh công khai hoặc dùng dấu đường rút | Cao ân có viện trợ; thấp ân có cống dẫn/nhân chứng, không khóa truyện |
| 16. Sau cuộc thoát | Còn lời buộc tội → có hồ sơ được nhận | Tông chủ cần nguồn kiểm chứng | Nộp người chứng kiến hoặc vật chứng | Phần thưởng công trạng chung một ngân sách với hội |
| 17. Xem lại / dự tuần | Kết quả cũ → nhận lại đúng ký ức | Nguy cơ diễn lại thành kiếm thưởng vô hạn | Xem hồ sơ hoặc tập đấu | Thoại nói rõ phần đã nhận; không viết lại thắng thành thua |

**Ranh giới chương:** cảnh 1–14 và phần tóm lược 17 thuộc hội/điều tra ở đầu Trúc Cơ. Nộp người/chứng cứ tại cửa tây cuối cảnh 14 hoàn tất quest rừng và mở đường tiếp chính tuyến. Cảnh 15–16 là callback tại tai họa cuối Trúc Cơ của chương sau; không bắt người thua đợi tới tai họa mới hoàn tất Đại Hội, lĩnh bù hoặc nhận +20 công trạng. Nếu người chơi không đi rừng sau thắng, cảnh 15 dùng giấy niêm/nhân chứng từ cảnh 11; nhóm route rừng chỉ chạy khi đã có lựa chọn route. Cảnh 16 đối hồ sơ đã nhận, không phát công trạng lần hai.

## 3. Kiểm kê thực tế và giới hạn tái sử dụng

Các dẫn chiếu dưới đây là điểm bắt đầu đọc mã ở lần khảo sát, không phải cam kết mọi dòng sẽ giữ nguyên sau khi xây lại nội dung.

| Đã có | Nguồn thật | Có thể dùng | Giới hạn phải xử lý |
| --- | --- | --- | --- |
| Ba tông | `data/adventures.js`, `SECTS`: `thanhvan`, `huyetsat`, `vanduoc` | Thư khách có biến thể theo tông | Không có ID Lạc Hà; normalizer đổi ID tông lạ về Thanh Vân. Không lưu `sect.id = 'lac_ha'`. |
| Khảo hạch và phân đệ tử | `engine/rules/world.js`, `sectTrial`, `joinSect`; `client/ui/sect-trial.js` | Cách mở hội thoại và kiểm tra tư cách | Là kiểm tra linh căn/thể chất, không giao đấu. Phân đệ tử hiện theo căn và tông khác với thân phận tạp dịch trong truyện. |
| Công việc, đóng góp, cửa hàng tông | `data/adventures.js` và `engine/rules/world.js` | Mẫu nhiệm vụ có thời gian/claim | Đóng góp, tổng đóng góp, cấp đệ tử, thiện cảm, ân tông chủ là các đại lượng khác nhau. Khách không cần đổi tông để nhận thưởng hội. |
| Quest có lựa chọn | `engine/rules/quest-chain.js`; `data/quest-chain.js`; nguồn `asset-sources/story/canonical-main.cjs`, `quest-prose.cjs`, `quest-expansion.cjs` | Goto, recall, điều kiện `all/any/not/done/realm/var(min,max)/compare/flag/pick`; hiệu ứng delta có điều kiện; `chainReplay` trên bản sao | Chỉ biến nguyên, khóa `[a-z0-9_]` dài 2–48; giữ mọi biến đã khai báo trong nội dung và tối đa 80 khóa legacy khác. Không đọc trực tiếp cờ dấu chấm/enum chuỗi, không phát item và không gọi trận đánh. Replay chỉ đọc không tạo chiến thắng thật. |
| Trận lịch luyện | `engine/rules/combat.js`, `startBattle`, `_battleWin`, `_battleEnemyTurn`; `engine/rules/adventures.js` | Công thức, hành vi chiêu có thể tách lại thành hàm thuần | Dùng `s.hp`, vùng hiện tại, loot thế giới; có `markDeath`. Không gắn trực tiếp vào hội. |
| Đấu người chơi | `server/services/multiplayer-service.js`; `engine/rules/social.js` | Cách xác thực lệnh và lưu báo cáo | Thua có thể chết thật. Không dùng endpoint duel làm giải đấu an toàn. |
| Màn lôi đài | `client/ui/battle-stage.js`, `UI.stage.replay` | Hình, đọc báo cáo, tốc độ, bỏ qua diễn họa | `client/ui/bout-script.js` tạo các lượt minh họa sau khi biết boolean thắng. Những lượt đó không phải mô phỏng xác định thắng/thua. |
| Lưu theo revision và request ID | `server/services/player-service.js:312`, repository player, remote-session | Khóa người chơi, RNG máy chủ, rollback, retry có receipt | Receipt thường hết hạn sau 7 ngày; chưa đủ chặn phát lại thưởng một lần hoặc hạn mức tuần qua tái sinh. |
| Hạn mức tài khoản | `server/services/sect-work-service.js`, `server/repositories/postgres-sect-work.js` | Mẫu account transaction, ngày UTC+7, cap sống qua đổi nhân vật | Là công trình tông môn theo ngày, không phải sự kiện Đại Hội. Cần ledger riêng, không dùng ké project hoặc contribution. |
| Save | `engine/state/player.js:22`, `sectDefault`, `normalize`; `server/services/player-service.js:403` | Chuẩn hóa có allowlist | Phiên bản hiện tại 12; unknown fields bị bỏ. Server có nhánh bỏ qua normalize khi cùng phiên bản. Chỉ thêm object vào UI sẽ mất dữ liệu hoặc không migrate. |

Ở mốc đối chiếu 07-12-2026, nguồn `asset-sources/story/canonical-main.cjs` và dữ liệu truyện sinh từ đó đã có Diệp Lăng, Lạc Hà cùng các điểm nối của chương Đại Hội. Phần còn thiếu là bộ máy giao đấu Đại Hội, bảng đấu tương tác và sổ thưởng sự kiện. Không có dungeon Huyết Sát Lâm trong danh sách dungeon hiện tại. Huyết Sát Lâm ở đợt A là **cảnh truyện**, không gắn nhầm với `ma`/Cửu U Ma Uyên vốn ở Nguyên Anh.

## 4. Điều kiện vào, lịch tổ chức, dự muộn

**Chương truyện một lần:** mở khi đến đoạn Trúc Cơ của chính tuyến tại `loc_lac_ha_son_mon`, `zone = 1`. Khóa tương thích đã chốt là `mq_04_thanh_moc_thanh_long`, `canonicalId = q_main_dai_hoi_lac_ha`; giữ nguyên các khóa stage/choice đã giao. Chương chính là nơi kể Đại Hội. `q_event_dai_hoi_tong_mon` là ID hợp đồng sự kiện/record lôi đài trong thiết kế này, không ghi đè canonicalId của chương chính và không tự tạo một quest thưởng thứ hai. Đoạn sau hội nối tai họa cuối Trúc Cơ của `mq_05_huyet_cot_bach_ho`, không đòi chiến thắng Diệp. Không yêu cầu danh hiệu tông, căn phẩm, giới tính, Thiên Tinh hoặc đã học một quyển công pháp cụ thể.

Nếu nhân vật hiện đang cao hơn mốc truyện, cảnh 13 cho đọc hồ sơ hồi tưởng hoặc tiếp tục phần điều tra hiện tại. UI ghi “Hồi tưởng · Trúc Cơ”, không gọi một Nguyên Anh hiện tại là Luyện Khí. Lớp A không hạ cảnh giới, hồi HP thật, thu công pháp hay lấy trang bị đang có. Nếu về sau chơi lôi đài hồi tưởng, dùng hồ sơ mô phỏng ở mốc `realm 1`; kết quả mới được ghi riêng `recollectionResult`, không sửa lịch sử đã chốt.

**Lôi đài tuần thiết kế:** tuần bắt đầu thứ Hai 00:00 tại `Asia/Ho_Chi_Minh` (UTC+7), kết thúc trước thứ Hai kế tiếp. `weekKey` là ngày thứ Hai dạng `YYYY-MM-DD`, do server tính từ thời gian đơn điệu đáng tin cậy. Mỗi tài khoản có ba lần bắt đầu có tính thành tích trong tuần; đọc thoại/xem báo cáo không tốn lượt. Không có điểm danh, chuỗi ngày liên tiếp, vé mua thêm hay bù vô hạn tuần cũ.

Lần bắt đầu khóa `weekKey`, `rulesVersion`, roster và hồ sơ. Trận đang dở qua tuần được hoàn tất vào sổ tuần cũ trong 72 giờ sau ranh giới; không tiêu ba lượt tuần mới. Hết 72 giờ, chuyển `expired` và quyết toán mốc đã thực sự đạt; không ghi thua Diệp, không lấy vật phẩm. Không có nhiều run có tính thành tích cùng lúc trên một tài khoản. Chơi tập được tạm dừng/vào lại; không chiếm run được thưởng.

## 5. Thể thức dự tuyển và bảng tám người

Đây là PvE đấu NPC. Những ô tên trong bảng đều là NPC có hồ sơ viết sẵn; không gọi chúng là người chơi online hoặc bảng xếp hạng toàn server.

1. Mười hai người đăng ký: bốn suất hạt giống và tám người dự tuyển. Bốn trận dự tuyển chọn bốn người, cộng bốn hạt giống thành bảng tám người.
2. Người chơi gặp Trịnh Tùng trong trận dự tuyển; đây đồng thời là bài hướng dẫn đọc báo chiêu. Thua được chơi thử bài hướng dẫn không thưởng, rút hoặc qua Huyết Sát Lâm. Chỉ kết quả lần có tính thành tích mới quyết định có vào bảng.
3. Bảng chính loại trực tiếp: tứ kết, bán kết, chung kết. Không có ép xử hòa để đưa người chơi tới Diệp; người thua trước chung kết chưa được ghi “đã đấu Diệp”.
4. NPC có kết quả nhánh riêng viết sẵn; Diệp Lăng ở phía còn lại và vào chung kết trong phiên bản cốt truyện này. Đó là bố cục NPC đã công khai trong thiết kế, không phải giả lập một giải đấu giữa người chơi thật.

| Ô | Người / vai trò | Tiểu cảnh ở mốc truyện | Nguồn suất |
| --- | --- | --- | --- |
| E1 | Diệp Lăng — công kích pháp thuật, đối thủ cao trào | Trúc Cơ Trung kỳ | Hạt giống |
| E2 | Hà Vân — kiểm soát khoảng cách và tiết kiệm linh lực | Trúc Cơ Sơ kỳ | Hạt giống |
| E3 | Thiệu Ninh — thủ vững, đòn nặng có báo trước | Dịch Cân Đoán Cốt Sơ kỳ | Hạt giống |
| E4 | Liễu Yên — đổi thế và phản kích | Trúc Cơ Sơ kỳ | Hạt giống |
| E5 | Phạm Chính | Trúc Cơ Sơ kỳ | Thắng Tạ An |
| E6 | Chu Nhu | Trúc Cơ Sơ kỳ | Thắng Kiều Thanh |
| E7 | Tống Nghiêm | Dịch Cân Đoán Cốt Sơ kỳ | Thắng Lục Bình |
| E8 | `{player_name}` | Theo hồ sơ Thể/Pháp tại mốc truyện | Thắng Trịnh Tùng |

Tứ kết: `Q1 E1–E5`, `Q2 E4–E6`, `Q3 E2–E7`, `Q4 E3–E8`. Bán kết: `S1 thắng Q1–thắng Q2`, `S2 thắng Q3–thắng Q4`. Chung kết: `thắng S1–thắng S2`. Đường người chơi: **Trịnh Tùng → Thiệu Ninh → Hà Vân → Diệp Lăng**.

Mỗi trận tối đa 12 lượt người chơi; một lượt gồm chọn hành động rồi xử lý phản ứng của NPC, không có đồng hồ đếm ngược bắt bấm nhanh. KO trên thanh HP lôi đài, nhận thua hoặc ra khỏi giới hạn đài ba lần kết thúc trước. Cả hai cùng về 0 trong cùng lượt: hai người được xử theo điểm giám định, không ưu tiên NPC hoặc người tấn công trước.

### Tính điểm khi đủ 12 lượt

`score = pressure + reading + footing`, cùng công thức cho hai bên, khoảng 0–100:

- `pressure = floor(40 × min(1, netDamageToOpponent / opponentMaxHP))`; `netDamage` bằng phần HP thực sự đã mất sau khi trừ phần hồi trong trận, chặn dưới 0. Không cộng vô hạn từ hút máu/hồi rồi đánh lại.
- `reading = min(30, 10 × correctResponses)`; mỗi tín hiệu có ID, tối đa một lần tính cho mỗi lần phát. Người phòng thủ đúng hoặc giải phép đúng đều được điểm.
- `footing = max(0, 30 − 10 × ringViolations)`; đẩy đối phương ra biên gây một vi phạm sau cảnh báo nhìn thấy. Một kỹ năng không ghi nhiều vi phạm trong cùng lượt.

Điểm cao hơn thắng; bằng điểm so `reading`, rồi tỷ lệ HP còn lại; vẫn bằng thì một lượt phụ có tín hiệu cố định, sau lượt đó còn bằng ghi **hòa kỹ thuật**: người chơi được đi tiếp trong chương truyện nhưng kết quả không đổi thành “đánh bại” NPC, và trận chung kết hòa không cấp danh hiệu quán quân. Vòng đi tiếp nhờ hòa được ghi `advancedByJudge`; không cấp mốc “thắng Diệp” hoặc +20 ân theo chiến thắng. Bản phát hành tuần đầu không có xếp hạng PvP nên quy tắc này không làm mất thưởng của người khác.

## 6. Máy trạng thái lôi đài — thiết kế B

Một run có `mode = story | weekly | practice | recollection`; phase có đúng một giá trị dưới đây. `outcome` và `roundResult` là các enum riêng, không suy ra từ chỉ số HP thật của nhân vật.

| Phase | Hành động hợp lệ | Điều kiện / ghi một lần | Phase kế |
| --- | --- | --- | --- |
| `offered` | Đọc điều lệ, bắt đầu, để sau | Chưa tạo run; chưa trừ lượt tuần | `registered` hoặc giữ nguyên |
| `registered` | Xác nhận hồ sơ, rút | Ghi `runId`, phiên bản luật, tuần, snapshot, tư cách khách và lựa chọn xưng danh; trừ lượt tuần cùng giao dịch | `qualifier_intro` / `settlement_pending` |
| `qualifier_intro` | Đọc tín hiệu, bắt đầu, rút | Đối thủ cố định Trịnh Tùng | `fighting` / `settlement_pending` |
| `fighting` | Một `congressAct` đúng lượt; tạm rời giao diện | Cập nhật arenaHP/MP, CD, điểm, log; không loot hoặc sửa `s.hp/s.mp` | Giữ nguyên / `round_result` |
| `round_result` | Xem báo cáo, xác nhận | `roundResult` đã do server chốt; không chọn lại thắng/thua | Thắng/hòa đủ quyền đi tiếp ở vòng chưa phải chung kết → `intermission`; mọi kết quả chung kết, thua/rút → `settlement_pending` |
| `intermission` | Chọn một chuẩn bị, tiếp tục, rút | Hồi **HP/MP lôi đài** về đầy ở đầu trận tiếp theo, xóa buff/CD ngắn; giữ điểm chuẩn bị của trận tới đúng một lần | `round_intro` / `settlement_pending` |
| `round_intro` | Bắt đầu, xem lại điều lệ, rút | Vòng/đối thủ do bracket, không nhận `opponentId` từ client | `fighting` / `settlement_pending` |
| `settlement_pending` | Quyết toán hoặc chờ retry | Kết quả bất biến; tạo manifest từ thành tích đã xác nhận và ledger; không đánh thêm để đổi cùng run | `recap` sau commit |
| `recap` | Xem lại, mở nhánh rừng, thoát | Thưởng đã ghi hoặc không có; các dòng “đã nhận” chỉ hiện sau commit | `closed` |
| `closed` | Xem báo cáo; bắt đầu run mới nếu được | Không tự sinh thêm thưởng, không tiêu lượt chỉ vì xem | Không đổi run cũ |
| `expired` | Xem hồ sơ, quyết toán phần đã đạt | Chỉ xảy ra theo hạn 72 giờ của run tuần; câu kết “hội đã khép” | `recap` sau commit |

Rút lui khi `fighting` là lệnh `action = withdraw`, chốt `roundResult = withdrawn` rồi qua `round_result → settlement_pending`. Rút ở ngoài trận chốt `outcome = withdrawn`. `expired` giữ `lastRoundResult`; không bịa một trận thua. `outcome` cuối: `qualifier_out | quarter_out | semi_out | runner_up | champion | drawn_final | withdrawn | expired`.

Quyết toán `story` mở `q_side_huyet_sat_lam` nếu không có chiến thắng chung kết thật; chiến thắng mở bản điều tra tùy chọn. `weekly/practice/recollection` không thay kết quả truyện gốc, không giết/sống lại Tiêu Ngọc, không phát lại quan hệ hoặc danh hiệu truyện.

### Mất mạng, đổi tab, bỏ qua, save cũ

- Mỗi hành động lưu hết lượt trước khi phản hồi; mất phản hồi gửi lại cùng request ID. `runId + expectedTurn` chống lệnh cũ gửi lại với request ID mới. Một lượt không phát sinh hai lần sát thương hoặc hai lần roll.
- Không có kẻ địch tự đánh khi đóng tab; không dùng thời gian máy khách để bù số lượt. Lúc quay lại, tải phase và trạng thái đã commit, hiện tín hiệu hiện tại. Tín hiệu chưa được trả lời vẫn còn.
- Bỏ qua hoạt cảnh, tăng tốc, chế độ ít chuyển động chỉ đổi trình bày. Không tự gọi hành động đánh, không đổi điểm hoặc claim. Nút “Nhận thua” riêng, đọc rõ hành động và kết quả trước khi gửi.
- Lôi đài dùng HP/MP, charges và buff ảo. Về 0 là dừng trận, không `markDeath`, không mất đồ/tuổi thọ/ngọc bội. Trước khi vào phải thoát lịch luyện, dungeon, bế quan, PvP và công việc tông đang khóa hoạt động. Không được dùng hội để hồi HP/MP thật hoặc xóa độc thật.
- Các cơ chế tuổi thọ và hiện diện toàn game tiếp tục tuân theo quy tắc pause hiện có; sự kiện không cho thêm thời gian offline hoặc thưởng AFK. Tầng điều phối phải kiểm tra nhân vật còn sống trước khi tạo run; xử lý sinh tử bên ngoài run trước, không gán nguyên nhân chết cho trận lôi đài. Trong run không mở nguồn mất HP/độ kiếp/thọ nguyên mới.
- Không đặt sự kiện dưới `sect`: rời tông không được xóa giấy thắng/receipt. Không gắn việc nhận quà vào việc người chơi có đọc cảnh kết hay không.
- Save cũ chưa có Đại Hội được mặc định chưa từng đấu; `mq_04` đã hoàn thành chỉ chứng minh đã xong đoạn truyện cũ. Không suy ra thắng Diệp, không phát lại 250 linh thạch, không tự tặng bộ thưởng mới. Được đọc cảnh 13 và bản tóm lược tương thích.

## 7. Công bằng theo đạo lộ, linh căn, giới tính và cảnh giới

Runtime mở hai đạo lộ gốc `the`, `phap`. Kiếm tu cũ `kiem` được chuyển thành nhánh kiếm của Pháp tu; tám nhánh đang chơi là Nho (Pháp gốc), Kiếm, Đan, Cầm, Kim Thân, Bá Thể, Huyễn Ảnh, Cuồng Bạo. UI có thể tiếp tục gọi ba cách chơi quen thuộc Kiếm/Pháp/Thể; **thiết kế không tạo một đạo lộ thứ ba mới**, không coi trạng thái nhập ma là một lớp chiến đấu bắt buộc. Đọc cấu hình gốc `PATHS.phap` cùng `PHAP_BRANCHES` và `BODY_BRANCHES` trong `data/character.js` tại thời điểm triển khai; không thêm chỉ số từ tài liệu truyện vào cân bằng chung.

| Trường hợp | Chương truyện / lôi đài một lần | Tuần và tập chuẩn hóa |
| --- | --- | --- |
| Kiếm tu / Pháp tu | Dùng hành động vũ khí/pháp thuật đang có; có thể gọi hình ảnh kiếm khí nếu phù hợp | Giữ bộ hành động và tỷ lệ công/thủ/nhanh của hồ sơ, không bắt mang kiếm |
| Đan/Cầm/nhánh thủ | Hồi phục, triệt tín hiệu, giữ biên là cách lấy điểm; giới hạn hồi rõ ràng, không đòi burst | Có khả năng thắng nhờ `reading/footing`; bài kiểm tra gồm cả chiến thuật không KO |
| Thể tu | “Phá thế hộ thân” bằng quyền/chấn kình; `realm 1` tương đương nội dung Trúc Cơ, dùng ánh xạ `F.body_common_stage`, không đối chiếu chuỗi tên | Phụ thuộc đúng hình thái và nhánh Thể; không lấy MP thấp để khóa hết phản chế |
| Linh căn thấp / Vô | Không từ chối đăng ký, không kiểm tra xác suất gốc truyện 50/35/15; trận có phản chế miễn phí | Gỡ hệ số linh căn trong hồ sơ chuẩn hóa, kiểm tra riêng bonus hiếm để không rò ưu thế |
| Khác giới | Cùng hồ sơ và điểm, ảnh/xưng hô phù hợp | Không dùng giới tính trong roll, điều kiện thắng, phần thưởng hoặc cứu viện |
| Chưa đủ mốc truyện | Đọc điều lệ và hẹn trở lại; không lấy quà trước | Chưa mở có tính thành tích; có bài hướng dẫn không thưởng |
| Đã cao hơn mốc | Cảnh hiện tại/cảnh hồi tưởng phân biệt; không hạ realm thật | Bộ hồ sơ Trúc Cơ chuẩn hóa, ghi rõ là diễn võ, không scale Diệp theo từng lần đổi đồ |
| Khách / không tông / nhập ma | Tư cách khách công khai, không lặp khảo hạch nhập môn | Không trừ contribution, không dùng luật trục xuất Thanh Vân để bịa rằng Lạc Hà từ chối mọi khách |

**Hồ sơ trận truyện:** khóa snapshot trước trận từ chỉ số thật tại mốc cho phép; trang bị, pháp bảo và thân thể có tác dụng thật. Diệp dùng profile cố định cho từng `rulesVersion`, không tăng HP theo số lần người chơi nâng đồ. Với nhân vật cao cảnh giới, dùng hồ sơ hồi tưởng/tập, ghi riêng kết quả.

**Hồ sơ tuần chuẩn hóa:** dựng nhân vật mô phỏng tại `realm = 1`, tiểu cảnh đầu của đúng đạo lộ/nhánh; cấp bộ trang bị diễn võ đồng phẩm, bộ kỹ năng cơ sở tương đương, bỏ meta, phẩm căn, buff tiền tệ, đồng hành, thú và vật phẩm mua bằng tiền khỏi chỉ số. Giữ các đánh đổi nhánh bằng đúng hàm combat adapter dùng chung. Không lấy chỉ số tổng rồi chặn ATK một mình vì sẽ phá tương quan HP/DEF của Thể tu. Vũ khí diễn võ và kỹ thuật mượn chỉ tồn tại trong hồ sơ, không thêm item giả vào hành trang.

Người chơi có bốn phản chế cơ sở: **công**, **thủ**, **bộ pháp**, **phá thế**. Mỗi nhánh có cách diễn đạt riêng nhưng cùng cửa sổ thành công. Kỹ năng thật được mang vào lớp truyện chỉ bổ sung cách giải, không là chìa khóa duy nhất. Không buộc mọi người học “Linh Hỏa Kiếm Khí” rồi đổi thành kiếm tu.

## 8. Hồ sơ đối thủ và luật trận

Các số dưới đây là **giá trị khởi điểm để mô phỏng**, chưa phải cân bằng đã kiểm chứng. Lấy nền `F.stats(realm, stage - 1)` đúng quy ước chỉ số bắt đầu từ 0 của hàm. Không dùng nhầm `F.stats(1,1)` cho nhân vật lưu `stage=1`. Với Thể tu dùng hình thái và `F.body_common_stage`; tách công thức sát thương thành hàm thuần trước khi tái sử dụng.

| Đối thủ | Nền và sửa riêng | Hành vi báo trước | Phản chế có thể chọn |
| --- | --- | --- | --- |
| Trịnh Tùng | Nền tier1/stage1, HP ×0,75, ATK ×0,65, DEF ×0,8 | Lượt 1 nâng vai chuẩn bị chưởng; lượt 2 tiến vào giữa; lặp chu kỳ 3 lượt | Thủ trước chưởng; bộ pháp khi tiến; công vào lượt hồi. Hướng dẫn cho thử lại không thưởng. |
| Thiệu Ninh | Nền Thể tier1/tiểu cảnh đầu, HP ×1,0, ATK ×0,8, DEF ×1,0 | Đạp chân, tích lực một lượt, chấn kình lượt sau; sau chấn kình mất thế một lượt | Bộ pháp tránh kình hoặc thủ; phá thế lúc tích lực cho điểm nhưng vẫn có giá tài nguyên |
| Hà Vân | Nền Pháp tier1/stage1, HP ×0,9, ATK ×0,85, DEF ×0,9, MP bằng profile | “Kéo sương” mất một lượt, đòn sau trói vị trí; tiêu hao MP hữu hạn | Thủ cắt hiệu ứng, phá thế trước khi khép, để đối thủ cạn lực rồi lấy điểm; không có kiểm tra DPS gấp |
| Diệp Lăng | Nền Pháp tier1/stage2, HP ×1,0, ATK ×0,95, DEF ×1,0; khiên một lần 18% HP, không hồi vô hạn | Ba giai đoạn bên dưới | Ba lối thắng: phản công cửa sổ, công thủ kéo dài tới điểm, hoặc phá khiên rồi kết thúc |

Chi phí chung của bộ diễn võ: `công` 0 MP, `thủ` 0 MP và giảm 60% sát thương một phản ứng; `bộ_pháp` 8% maxMP, hồi chiêu 2 lượt; `phá_thế` 12% maxMP, hồi chiêu 3 lượt. Thể tu dùng “thể lực lôi đài” cùng dung lượng chuẩn hóa; không sửa MP thật hoặc xóa sức bền riêng. Mỗi trận có hai liều hồi ảo, mỗi liều hồi 15% maxHP, tốn một lượt, không bán/đưa ra túi. Lifesteal và các giới hạn nhánh dùng đúng adapter, tổng hồi thêm từ kỹ thuật mượn không vượt 30% maxHP/trận. Nút thủ và nhận thua luôn khả dụng.

`reveal` dùng đúng chi phí và hồi chiêu của `phá_thế`, tốn một lượt, chỉ dùng một lần trong trận Diệp và chỉ khi chưa công khai khí tức; nó đặt trạng thái `revealed`. Có cửa sổ thì resolver áp dụng một đòn phá thế kèm hiện khí tức trong cùng hành động; không có cửa sổ vẫn mất lượt/tài nguyên và nhận hiệu quả phá thế cơ sở. Không có hệ số sát thương riêng vì “lộ tu vi”, không nhận thêm một lượt từ chuyển giai đoạn. Người đã công khai từ đầu vẫn có `break` với cùng hiệu quả chiến đấu.

Phản chế đúng: giảm sát thương theo hành động và ghi `correctResponse`, **không mặc định gây crit hoặc HP đối thủ về 0**. Một lần đọc sai mất máu/điểm hoặc vị trí, không trừ linh thạch và không khóa hai cách thắng còn lại. Tín hiệu có chữ/hình, không chỉ màu hay hiệu ứng âm thanh.

### Diệp Lăng: ba giai đoạn đầy đủ

| Giai đoạn | Vào / ra | Tài nguyên và hành vi | Tín hiệu → phản chế | Hệ quả có thể quan sát |
| --- | --- | --- | --- | --- |
| 1. Khinh địch | Lượt 1–3; sang giai đoạn 2 khi xong lượt 3 hoặc Diệp còn ≤70% HP | **ATK dùng 50% công lực**, HP/DEF không bị chia đôi. Chu kỳ chưởng nhẹ → tiến sát → thu tay. Khí tức người chơi bị giấu chỉ là trạng thái truyện/hồ sơ, không đổi cảnh giới thật. | Cổ tay siết, vai hạ → thủ/bộ pháp; tay thu về → công. Điểm quan sát cổ tay từ cảnh 4 cho hiện gợi ý lần đầu, không chọn giúp. | Thủ tốt giữ HP và được điểm đọc; ham đánh vẫn có thể mất 15–25% HP nếu bỏ qua tín hiệu, cần mô phỏng xác nhận. |
| 2. Nóng nảy | Sau khi giai đoạn 1 kết thúc, thông thường đầu lượt 4; sang giai đoạn 3 khi Diệp còn ≤35% HP, sau một lần người chơi chủ động hiện khí tức, hoặc đầu lượt 8; điều kiện nào tới trước | ATK 80%; chu kỳ ba lượt: báo dồn lực → đòn nặng tốn 20% maxMP → thu thế. Không đủ MP thì thay đòn nặng bằng công cơ sở ATK 65%. Khi đòn nặng bị thủ/bộ pháp đúng, `opening` còn đúng **một hành động người chơi kế tiếp**, DEF Diệp ×0,7 trong hành động đó. Không tấn công thì cửa sổ mất, không bị phạt thêm. | Mũi chân xoay vào trong, cổ tay khép → thủ/bộ pháp; sau đòn hụt → phá thế/công. Giữ khí tức không khóa cửa sổ. | Gợi ý dấu chân hỗ trợ đọc, không tự mở cửa sổ. Đòn “hiện khí tức” dùng một hành động, cho phép ghép phá thế khi đã có cửa sổ; không cộng thêm đòn miễn phí. |
| 3. Dốc sức | Từ trigger ở trên tới KO/nhận thua/giám định lượt 12 | ATK 100%; khiên 18% maxHP một lần. Diệp dùng đòn nặng ở đầu giai đoạn và cách ba lượt sau đó, luôn báo trước một hành động; sau mỗi đòn nặng mất 20% maxMP. Không đủ MP thì chuyển công cơ sở ATK 65%, không cho MP âm. | Khiên dồn về trước → phá thế làm mất tối đa 50% lượng khiên hiện có, không xóa toàn bộ HP. Nặng báo trước → thủ/bộ pháp, rồi công/phá thế lúc hồi. | Người chơi có thể thắng bằng cửa sổ và đòn thường; người thiên thủ có thể sống tới giám định. Còn ít HP không tự kích hoạt chiến thắng hoặc bí pháp chưa sở hữu. |

Một hành động chỉ được dùng một cửa sổ, một giảm giáp và một lần ghi điểm. Không nhân chồng `opening × reveal × crit` vô hạn. Sát thương dự kiến dùng công thức cơ sở, mọi roll máy chủ; trước mô phỏng chưa chốt mức sát thương 15–25% thành đảm bảo. Cửa sổ không phụ thuộc tốc độ bấm.

### Bốn kỹ thuật truyện và phương án cho người chưa có kỹ thuật

| Kỹ thuật trong nguồn | Vai trò trong cảnh | Điều kiện / giới hạn lớp B | Phương án luôn có |
| --- | --- | --- | --- |
| Quy Tức Ẩn Linh Quyết | Diệp coi thường khí tức người dự | Chỉ trạng thái `concealment` của hồ sơ và thoại; chủ động hiện ở giai đoạn 2/3, không thay `s.realm` | Đăng ký công khai thực lực: Diệp vẫn chủ quan vì xuất thân, đầu trận ATK 50% giữ nguyên luật công bằng |
| Thanh Sương Bộ | Du đấu để thấy đòn hụt | Là cách trình bày của bộ pháp diễn võ trong chương truyện nếu chưa có kỹ năng thật; không cấp vĩnh viễn một manual không tồn tại | Thể tu dùng dịch bộ/chuyển trụ; nhánh thủ dùng thủ đúng báo chiêu |
| Linh Hỏa Kiếm Khí | Đòn phản công gắn lò đan và tàn quyển kiếm ý | Không có item/skill ID tương ứng trong dữ liệu đã kiểm. Bản sớm chỉ là kỹ thuật diễn võ tạm, có chi phí `phá_thế`; không gọi Kiếm Vô Ngân là bạn đã gặp trước chương tương ứng | Quyền kình, pháp ấn, âm chấn hoặc phá thế cơ sở đều khai thác cùng cửa sổ. Hiệu quả không bảo đảm thắng. |
| Hàn Băng Hộ Thuẫn | Ngọc bội và lời hẹn với Tiêu Ngọc | Không cần để sống trên võ đài vì trận vốn an toàn; để dành mô-típ hẻm núi, không kích hoạt/tiêu guardian thật hoặc vật phẩm chưa có | Trọng tài dừng trận ở HP lôi đài 0; đường rút thấp ân dựa kế hoạch và chứng cứ |

## 9. Thua, rút lui và Huyết Sát Lâm

Kết quả hội là một sự kiện xã hội, không phải bản án lên nhân vật. Không ép thua còn 1% HP, không gán nội thương ba ngày, không giữ người chơi chờ ba ngày thật để đọc tiếp. Kết quả không tự cộng “tâm ma” vì thua; chỉ lựa chọn gây hại thực sự ở các tuyến khác mới thay biến đó.

`q_side_huyet_sat_lam` mở nếu thua ở bất kỳ vòng nào, rút sau đăng ký, hoặc chọn điều tra sau thắng. Hai mồi nhìn thấy: **hạt sơn xanh sứt khỏi niêm phong** tại hội và **vết bánh xe chở hòm sổ** do Tiêu Ngọc đánh dấu ở lối rừng. Không cần một lần gieo may mắn để gặp mồi thứ hai.

Ba bước: tới cửa rừng → chọn bảo vệ người đưa tin hoặc lần xe hòm → đem đủ vật chứng/nhân chứng về cửa tây cuối cảnh 14 (`dlg_dh_forest_early_receipt`). Chọn người đưa tin được lời khai cùng mảnh niêm; chọn xe được trang sổ cùng dấu tuyến đường. Chọn hụt hoặc bỏ một manh mối vẫn có Trần Bình giữ bản chép; nhiệm vụ cho quay lại/cứu vãn, không tự thất bại vĩnh viễn. Không đòi giết số lượng quái hoặc lên thêm một cảnh giới. Quest rừng hoàn tất ở đây; cảnh 15–16 là hệ quả về sau, không là điều kiện khóa hoàn thành.

Huyết Sát Lâm cho **cùng khả năng qua đoạn hẻm núi**: chứng cứ, người biết đường, giấy nhận hoặc bản sao đã gửi. Người thắng có fame/danh hiệu; người thua có quan hệ nhân chứng và thời gian điều tra. Không có tuyến nào phải làm giả một lần “đánh bại Diệp” mới được đi tiếp.

### Cổ Hoàng, Tiêu Ngọc và cứu viện thấp ân

- Nếu thắng: Cổ Hoàng yêu cầu thu giấy trận, gọi kết quả là may mắn; người chơi có quyền yêu cầu biên nhận hoặc người chứng kiến. Lão không làm trọng tài tự sửa kết quả đã commit.
- Nếu thua/rút: Cổ Hoàng muốn hồ sơ biến mất trước khi có người xem; lời khiêu khích Diệp không biến thành lựa chọn trả tiền để gỡ nhục. Tiêu Ngọc chỉ rõ một việc cần làm, tự mang một bản sao ra khỏi sân.
- `stat.than_an ≥ 60`: ở đoạn hẻm núi sau này, lệnh cầu cứu được xác nhận, tông chủ có thể trực tiếp tới. **+20 hội không tự bảo đảm tổng 60**; phần truyện trước phải tự tạo cơ hội công trạng khác, và UI phải chỉ rõ mức hiện tại.
- Dưới 60, chưa từng gặp tông chủ, hoặc bỏ qua cảnh nhận lệnh: Tiêu Ngọc/nhân chứng đã đánh dấu cống dẫn ở khe tây; người chơi giữ trận đủ thời gian cho người mang tin thoát rồi rút qua đó. Chấp Pháp Đường chỉ tới sau khi nhận bản sao. Không bắt lấy một item chưa có, không phát sinh nhiệm vụ tăng ân vô hạn.
- Nếu ở thời điểm đọc lại Tiêu Ngọc không còn hiện diện, dùng **bút tích/dấu đường do nàng để lại trước đó**, không cho nàng sống lại để đọc thoại cứu người. Không tiết lộ biến cố sau cho người chưa tới chương đó.

Đoạn sinh tồn 12 hiệp/180 giây với Cổ Hoàng là một encounter riêng về sau, không nằm trong trận Diệp hay dùng chung leaderboard. Bản đầu ưu tiên 12 lượt chủ động thay đồng hồ thật; cần tài liệu chiến đấu sinh tồn riêng trước khi phát hành. Cảnh 15 của kịch bản này là cầu nối/đường thoát, không tuyên bố đã có boss Cổ Hoàng trong runtime.

## 10. Kinh tế và thưởng có trần

### Định danh thật và giá tham chiếu

Đối chiếu `data/catalog.js` + `engine/rules/inventory.js::price(code)`: các ID sau tồn tại. Giá là giá gốc, không phải số chắc chắn thu được khi bán; giá bán thường bằng 40% giá cơ sở. `s.stone` lưu giá trị quy đổi hạ phẩm; `F.money_amount` chỉ đổi đơn vị hiển thị theo cảnh giới. Lưu 6.000 nghĩa là 6.000 hạ phẩm, không phải 6.000 đơn vị tiền cao nhất ở cảnh giới người nhận.

| ID thật | Tên | Vai trò | Giá cơ sở hạ phẩm tại lần đối chiếu |
| --- | --- | --- | ---: |
| `PILL-062` | Ngọc Tủy Đan | Hồi sinh lực/linh khí, tier1/sub0, `HOI_PHUC` | 5.000 |
| `PILL-003` | Thanh Linh Đan | Hỗ trợ đột phá, tier1/sub0, `DOT_PHA` | 5.000 |
| `HERB-011` | Hàn Nguyệt Liên | Linh thảo tier1/sub0 dùng cho thưởng tuần | 1.750 |

Không tạo item mang ID “Lệnh Bài Tông Chủ” hay “Ngọc Bội Tiêu Ngọc” trong hành trang chỉ bằng một dòng thoại. Chúng là vật dẫn truyện lưu qua cờ cho tới khi có catalog được duyệt. Không thưởng `TAL-005` rồi mô tả thành khiên lôi đài: hiệu ứng thực của nó dành cho độ kiếp. Không dùng `rewardItem(type)` theo realm lúc nhận vì sẽ nâng gói Trúc Cơ lên vật phẩm cảnh giới cao.

### Ngân sách truyện một lần — thiết kế B

Một sổ công trạng kết hợp hội và rừng, **tối đa mỗi tài khoản cho phiên bản truyện 1**: 6.000 linh thạch hạ phẩm + `PILL-062 ×1` + `PILL-003 ×1`. Tổng giá cơ sở tối đa 16.000. Thưởng kinh tế không hồi lại khi chết/tái tạo nhân vật; cảnh truyện và quan hệ của đạo thân mới vẫn có thể chơi lại. Không thu lại thưởng đã dùng khi đi nhánh rừng.

| Mốc đã xác nhận | Khoản tăng một lần | Lũy kế tối đa |
| --- | --- | --- |
| Hoàn tất dự tuyển hợp lệ hoặc rút/thua sau ít nhất một lượt; đoạn truyện có kết thúc thay thế tương ứng | 2.000 hạ phẩm + `PILL-062 ×1` | 2.000 + đan hồi ×1 |
| Thắng tứ kết thật | 1.000 hạ phẩm | 3.000 + đan hồi ×1 |
| Thắng bán kết thật | 1.000 hạ phẩm | 4.000 + đan hồi ×1 |
| Thắng Diệp tại chung kết | 2.000 hạ phẩm + `PILL-003 ×1` | 6.000 + mỗi đan ×1 |
| Không thắng chung kết, hoàn tất Huyết Sát Lâm | Bù **phần còn thiếu** tới 6.000 hạ phẩm và `PILL-003 ×1` chưa phát | Cùng trần 6.000 + mỗi đan ×1 |
| Đọc rừng sau khi đã nhận đủ, xem lại hoặc tập | 0 | Giữ nguyên |

Rút ngay ở trang điều lệ/chưa có lượt hợp lệ: không nhận quà hội; vẫn có thể hoàn tất rừng và nhận gói truyện một lần theo cùng ledger. Không trả quà theo số lần mở hộp thoại. Người thua nhận cùng trần kinh tế sau một đoạn điều tra thêm; người thắng được danh hiệu và kết thúc nhanh hơn, không khóa sức mạnh cơ bản của người thua.

`stat.than_an` tăng tối đa **20 điểm công trạng của tuyến này cho một đạo thân**: chiến thắng Diệp được +20 ngay; nhánh rừng được +20 khi giao chứng cứ thay thế. Dùng một cờ đã ghi công, không +20 cả hai lần. Giới hạn 0–100. Chỉ số này ánh xạ vào `chain.vars.ng_than_an` trong nguồn canon, không tạo một biến ân tông chủ thứ hai; không biến nó thành contribution hoặc sửa cấp đệ tử runtime. Nếu chương chính đã cộng công trạng thì lớp B chỉ ghi nhận nguồn cấp cũ, không cộng thêm. Danh hiệu `Quán quân Lạc Hà` chỉ khi `outcome=champion`; hòa/đọc lại/đi rừng không có. “Từng dự hội” là ký ức, không cộng chỉ số.

### Thưởng tuần — thiết kế B

Ba run có tính thành tích cho mỗi tài khoản/tuần; phần thưởng tuần là **các mốc thành tích tốt nhất**, nhận phần chênh lệch chưa cấp, không phải cả gói cho mỗi run. Mỗi tuần tối đa **3.000 hạ phẩm + `PILL-062 ×1` + `HERB-011 ×2`**; giá cơ sở tối đa 11.500. Không có jade, Thiên Tinh, Đạo Vận, đan thọ nguyên, đóng góp tông hoặc +ân tông chủ.

| Mốc tuần | Phần cấp thêm | Tổng trần nếu đạt mốc |
| --- | --- | --- |
| Có một kết quả hợp lệ sau ≥1 lượt và đã quyết toán, kể cả thua/nhận thua | 1.000 hạ phẩm | 1.000 |
| Thắng dự tuyển | `HERB-011 ×1` | 1.000 + thảo ×1 |
| Thắng tứ kết | 1.000 hạ phẩm | 2.000 + thảo ×1 |
| Thắng bán kết | `PILL-062 ×1` | 2.000 + thảo ×1 + đan ×1 |
| Thắng chung kết | 1.000 hạ phẩm + `HERB-011 ×1` | 3.000 + thảo ×2 + đan ×1 |

Hòa chỉ nhận các mốc thắng đã có trước đó; không lấy mốc “thắng vòng” từ đi tiếp nhờ trọng tài. `practice` và `recollection` sau khi đã ghi công: luôn 0 thưởng. Sau ba run có tính thành tích vẫn được tập không giới hạn; không cần một trận thắng trong tuần để mở chính tuyến.

Tham chiếu quy mô, không thay mô phỏng: `F.price_ha(1)=5.000`, `F.income_rate(1)≈23,93 hạ phẩm/giây`; gói truyện giá 16.000 tương đương khoảng 11,1 phút thu nhập tham chiếu, gói tuần giá 11.500 khoảng 8 phút. Giá cơ sở không đồng nghĩa tiền bán hoặc thu nhập thực của mọi build. Cần đo ảnh hưởng đan đột phá và tích trữ trước khi mở tuần; số này không phải kết luận kinh tế đã cân bằng.

## 11. Cờ chuẩn, biến thể và hợp đồng hội thoại

### Cờ có nghĩa dùng trong đặc tả

Các cờ bool/enum dưới đây là **tên chuẩn của thiết kế**. Không chèn nguyên dấu chấm hay chuỗi enum vào `chain.vars` của engine hiện tại.

| Cờ | Kiểu / giá trị | Khi ghi | Khi đọc |
| --- | --- | --- | --- |
| `q_event_dai_hoi_tong_mon.started` | bool | Xác nhận đăng ký | Resume, cảnh đăng ký |
| `q_event_dai_hoi_tong_mon.completed` | bool | Kết quả và quyết toán hợp lệ đã commit; không đòi mở màn tóm lược | Mở tuyến sau; không đòi thắng |
| `q_event_dai_hoi_tong_mon.failed` | bool, mặc định false | Chỉ lỗi triển khai nội bộ không dùng làm tiến trình | Không bao giờ gán true vì thua; thua là outcome hợp lệ |
| `q_event_dai_hoi_tong_mon.entry` | enum `home | guest` | Cảnh 1 xác nhận xưng danh | Cảnh 11/17 |
| `q_event_dai_hoi_tong_mon.copy` | enum `self | witness` | Cảnh 2 phân công bản sao | Cảnh 11/15/16 |
| `q_event_dai_hoi_tong_mon.qualifier_plan` | enum `move | hold` | Cảnh 3 chọn phương án | Cảnh 4/17 |
| `q_event_dai_hoi_tong_mon.preparation` | enum `wrist | foot | rest` | Cảnh 4 | Gợi ý cảnh 7/8/17 |
| `q_event_dai_hoi_tong_mon.quarter_plan` | enum `edge | brace` | Cảnh 5 | Cảnh 6/17 |
| `q_event_dai_hoi_tong_mon.concealment` | enum `hidden | revealed | open` | Chọn giữ/hiện ở cảnh 1, có thể hiện sau ở cảnh 8 | Cảnh 9/10/12/17 |
| `q_event_dai_hoi_tong_mon.evidence` | enum `public | sealed` | Cảnh 10 | Cảnh 11/16 |
| `q_event_dai_hoi_tong_mon.protection` | enum `receipt | witness` | Cảnh 11 | Cảnh 15/16 |
| `q_event_dai_hoi_tong_mon.outcome` | enum ở mục 6; lớp A thêm `story_win | story_loss | story_withdrawn | legacy_read` | Một nguồn giải quyết duy nhất | Kết/recap/cầu nối |
| `q_event_dai_hoi_tong_mon.after_loss` | enum `forest | rest` | Cảnh 12 | Cảnh 14/17 |
| `q_event_dai_hoi_tong_mon.late` | enum `none | archive | lead` | Cảnh 13 | Cảnh 17 |
| `q_side_huyet_sat_lam.started` | bool | Nhận đầu mối rừng | Resume |
| `q_side_huyet_sat_lam.route` | enum `courier | cart` | Cảnh 14 | Cảnh 15/16 |
| `q_side_huyet_sat_lam.escape` | enum `summons | culvert` | Cảnh 15 | Cảnh 16/17 |
| `q_side_huyet_sat_lam.completed` | bool | Người/chứng cứ được nhận tại cửa tây cuối cảnh 14 | Tuyến hẻm núi, nhận bù; cảnh 16 chỉ đối lại |
| `q_side_huyet_sat_lam.failed` | bool, mặc định false | Không gán vì bỏ một manh mối | Quest có quay lại và bản sao cứu vãn |
| `stat.than_an` | chỉ số nguyên 0–100, không phải cờ | Các công trạng đã xác minh | Biến thể cứu viện ≥60, không dùng để khóa hoàn thành |
| `g.lac_ha_congress_merit` | bool | Đã ghi +20 công trạng trên đạo thân | Chặn ghi cả thắng và rừng |

`opening`, `correctResponses`, `round`, `turn` là trạng thái chiến đấu có cấu trúc, không là lựa chọn truyện. Các cờ `q_*.*` và `g.*` là bool/enum; `stat.than_an` là chỉ số ngoài cờ. Lớp A tái sử dụng `ng_than_an` đã khai báo trong bảng biến số canon của chuỗi.

### Adapter sang engine hội thoại hiện tại

Ví dụ hợp đồng biên dịch, không phải mã đã chạy:

| Cờ chuẩn | Khóa số nguyên hiện tại | Mã hóa |
| --- | --- | --- |
| `.entry` | `dh_entry` | 0 chưa đặt; 1 home; 2 guest |
| `.copy` | `dh_copy` | 0 chưa đặt; 1 self; 2 witness |
| `.qualifier_plan` | `dh_qual_plan` | 0 chưa đặt; 1 move; 2 hold |
| `.preparation` | `dh_prepare` | 0 chưa đặt; 1 wrist; 2 foot; 3 rest |
| `.quarter_plan` | `dh_quarter_plan` | 0 chưa đặt; 1 edge; 2 brace |
| `.concealment` | `dh_conceal` | 0 chưa đặt; 1 hidden; 2 revealed; 3 open |
| `.evidence` / `.protection` | `dh_evidence` / `dh_protect` | 1 public / receipt; 2 sealed / witness |
| `.outcome` ở lớp A | `dh_story_result` | 0 chưa chốt; 1 story_win; 2 story_loss; 3 story_withdrawn; 4 legacy_read |
| `.after_loss` / `.late` | `dh_after_loss` / `dh_late` | 1 forest / archive; 2 rest / lead; 0 chưa đặt |
| Quest rừng: route / escape | `hsl_route` / `hsl_escape` | 1 courier / summons; 2 cart / culvert |
| Rừng started/completed; merit | `hsl_started`, `hsl_done`, `dh_merit_given` | 0/1 |
| `stat.than_an` | `ng_than_an` | 0–100; đúng chỉ số canon hiện có, mặc định 0 |

`applyEffects()` hiện tại cộng delta, không đặt enum: khi nhập dữ liệu phải bảo đảm node lựa chọn chỉ đi qua một lần hoặc thêm primitive `set` có kiểm thử ở đợt triển khai; không dùng cộng +2 để “đặt revealed” trên một giá trị có thể đã bằng 1. Engine đã có `var` với `min/max` và `compare` giữa hai chỉ số; điều kiện mã enum bằng 2 có thể dùng `{var: 'dh_conceal', min: 2, max: 2}`. Không đưa chuỗi DSL ví dụ vào engine rồi giả định nó hiểu. Ưu tiên `pick(stage, option)` và recall để kiểm tra lựa chọn chính xác mà không tăng số biến; dùng stage kết thúc tách biệt, giữ giá trị số cho bộ đếm/ân có ý nghĩa. `ng_dai_hoi_thang/ng_dai_hoi_thua` hiện hành chỉ biểu đạt nhánh chương truyện; không biên dịch thành mốc thắng lôi đài tuần.

Adapter là **một chiều từ nguồn tiến trình có thẩm quyền**: lớp A lấy `picks/done/vars`; lớp B lấy `events.congress` và biên dịch thành view cho quest. Không lưu hai bản enum có quyền sửa độc lập. Mọi biến mới của lớp A phải được khai báo trong dữ liệu để normalizer nhận diện là biến nội dung; giới hạn 80 chỉ áp dụng cho khóa legacy chưa biết. Trạng thái lôi đài lớp B cần record và normalizer riêng kèm migration, không đẩy dữ liệu trận đấu vào các khóa legacy rồi để mất callback khi lưu.

### Cách giải quyết chương truyện A

Người chơi chọn phương án, không chọn nút “ta thắng”. Các lượt cảnh 7–9 có báo chiêu và trả kết quả theo lựa chọn đã chuẩn bị: quan sát/đỡ đúng tạo cửa sổ; đánh vào cửa sổ hoặc giữ đúng hai tín hiệu để thắng bằng giám định; đòn nóng vội sai hai lần dẫn tới thua hợp lệ; nhận thua luôn có. Mỗi lựa chọn đổi stage trước khi nhận tiếp input, lưu bằng `questChoose` như mọi cảnh khác. Gắn nhãn `story_win/story_loss` và lời trọng tài để biểu đạt cảnh truyện. Không xuất bản thuật toán này như AI combat hoặc biến `story_win` thành mốc thắng tuần.

Mọi nhóm biến thể phải có phương án `default: true`; ưu tiên các biến thể cụ thể rồi fallback. Ví dụ:

```yaml
# Hợp đồng nội dung để nhập dữ liệu; không phải schema runtime đang được nạp.
id: dlg_dh_escape
variants:
  - when: "stat.than_an >= 60 and has_summons == true"
    line: dlg_dh_escape_summons
  - when: "xiao_present == false"
    line: dlg_dh_escape_letter
  - default: true
    line: dlg_dh_escape_culvert
choices:
  - id: request_aid
    when: "stat.than_an >= 60 and has_summons == true"
    label: "Phát lệnh cầu viện."
  - id: take_marked_path
    unlocked: true
    label: "Theo dấu đường rút."
```

`has_summons/xiao_present` là tên minh họa đầu vào resolver, không phải tự thêm cờ toàn cục chưa định nghĩa. Khi triển khai phải ánh xạ từ record truyện thật. Điều kiện cứu viện không khóa nút đường rút.

## 12. Bảng callback và ID thoại

Các ID dưới đây tồn tại dưới dạng comment trong [kịch bản đọc](kich_ban_dai_hoi_tong_mon.md); phần trong ngoặc là nhóm biến thể, có một fallback trong từng nhóm. Chỉ kích hoạt nhóm gọi lại khi lựa chọn nguồn đã được ghi: save chưa có lựa chọn không bị gán thành khách, người giữ bản sao hoặc người đã nghỉ chỉ vì nhánh đó mang `default:true`. Fallback xử lý biến thể trong nhóm đã hợp lệ; ngoài nhóm dùng lời dẫn trung tính. Lựa chọn điều hướng/tiếp tục không ghi cờ riêng không cần bịa thêm hệ quả dài hạn.

| Lựa chọn / cờ | Gọi lại đã viết | Cảnh chứa ID | Nhóm biến thể / fallback |
| --- | --- | --- | --- |
| Xưng đệ tử cũ / khách: `.entry` | `dlg_dh_entry_home_cb`, `dlg_dh_entry_guest_cb` | 11 | entry: home; `default:true` guest |
| Tự giữ / nhờ nhân chứng: `.copy` | `dlg_dh_copy_self_cb`, `dlg_dh_copy_witness_cb` | 11 | copy: self; `default:true` witness |
| Dẫn ra biên / giữ giữa: `.qualifier_plan` | `dlg_dh_qual_move_cb`, `dlg_dh_qual_hold_cb` | 4 | qualifierPlan: move; `default:true` hold |
| Xem cổ tay / dấu chân / dưỡng sức: `.preparation` | `dlg_dh_prepare_wrist_cb`, `dlg_dh_prepare_foot_cb`, `dlg_dh_prepare_rest_cb` | 7, 8 | preparation: wrist, foot; `default:true` rest |
| Ép biên / trụ vững: `.quarter_plan` | `dlg_dh_quarter_edge_cb`, `dlg_dh_quarter_brace_cb` | 6 | quarterPlan: edge; `default:true` brace |
| Hiện / giữ / công khai từ đầu: `.concealment` | `dlg_dh_reveal_cb`, `dlg_dh_hidden_cb`, `dlg_dh_open_cb` | 9 | concealment: revealed, hidden; `default:true` open |
| Nộp công khai / gửi kín: `.evidence` | `dlg_dh_evidence_public_cb`, `dlg_dh_evidence_sealed_cb` | 16 | evidence: public; `default:true` sealed |
| Xin biên nhận / giữ người chứng: `.protection` | `dlg_dh_receipt_cb`, `dlg_dh_witness_cb` | 15 | protection: receipt; `default:true` witness |
| Đi rừng ngay / nghỉ rồi đi: `.after_loss` | `dlg_dh_loss_forest_cb`, `dlg_dh_loss_rest_cb` | 14 | afterLoss: forest; `default:true` rest |
| Xem hồ sơ / theo đầu mối muộn: `.late` | `dlg_dh_late_archive_cb`, `dlg_dh_late_lead_cb` | 17 | late: archive; `default:true` lead; không dùng khi none |
| Giữ người đưa tin / bám xe: `.route` | `dlg_dh_forest_courier_cb`, `dlg_dh_forest_cart_cb` | 15 | forestRoute: courier; `default:true` cart |
| Cầu viện / rút qua cống: `.escape` | `dlg_dh_escape_summons_cb`, `dlg_dh_escape_culvert_cb` | 16 | escape: summons; `default:true` culvert |
| Thắng thực / thắng trong chương / thua / rút / cũ chưa rõ: `.outcome` | `dlg_dh_recap_win`, `dlg_dh_recap_story`, `dlg_dh_recap_loss`, `dlg_dh_recap_withdraw`, `dlg_dh_recap_legacy` | 17 | recap: champion, story_win, loss, withdrawn; `default:true` legacy |
| Đã ghi công hội hoặc rừng | `dlg_dh_merit_once_cb` | 16 | merit: đã ghi; `default:true` chưa có dòng nhận công, chỉ nhắc hồ sơ |
| Tiêu Ngọc vắng mặt ở lần đọc muộn | `dlg_dh_escape_letter` | 15 | xiao: hiện diện; `default:true` bút tích khi đã vắng; chọn nhóm theo thời điểm truyện trước khi xét cảnh |

Nhánh kết quả sớm: thua dự tuyển/tứ kết/bán kết dùng `dlg_dh_loss_early`; thua Diệp dùng `dlg_dh_loss_diep`; rút dùng `dlg_dh_withdraw`. Không chạy dòng “Diệp đánh bại ngươi” cho người chưa từng đấu hắn. Bản kết hòa dùng `dlg_dh_draw_final`, không dùng `dlg_dh_recap_win`. Tất cả có bản tóm lược không khóa.

## 13. Save và sổ thưởng — thiết kế B

### Record nhân vật đề xuất

```ts
// MỚI, chưa có trong save v12. Một run hoạt động, không lưu toàn bộ mọi mùa.
events: {
  congress: {
    version: 1,
    story: {
      completed: boolean,
      outcome: StoryOutcome | null,
      meritGiven: boolean,
      choices: CongressChoices,       // allowlist bool/enum ở mục 11
      recovery: RecoveryRecord | null
    },
    active: {
      runId: string, mode: Mode, rulesVersion: number,
      weekKey: string | null, startedAt: number, deadlineAt: number | null,
      phase: Phase, round: 'qualifier'|'quarter'|'semi'|'final',
      opponentId: string, turn: number, expectedActionSeq: number,
      profile: BoundedArenaProfile, profileHash: string,
      arena: { heroHP: number, heroMP: number, foeHP: number, foeMP: number,
        heroCD: Cooldowns, foeCD: Cooldowns, healCharges: number,
        stage: 1|2|3, openingUntilAction: number|null,
        heroScore: Score, foeScore: Score, shield: number },
      preparation: 'wrist'|'foot'|'rest', roundResults: RoundResult[],
      outcome: Outcome|null, settlementKey: string|null,
      log: ArenaLogEntry[]            // tối đa 64 entry, bản công khai
    } | null,
    lastReport: CompactReport | null  // đúng một báo cáo gần nhất
  }
}
```

Các số hữu hạn, không âm, HP≤max, turn≤13, roundResults≤4, choices có allowlist. `profile` chỉ dữ liệu chỉ số/hiệu ứng cần thiết, không sao toàn `s` hay mã JS. Mục tiêu record sự kiện ≤8 KiB và toàn save ≤64 KiB, phải đo trong test save nhiều hệ thống đang có. Không giữ lịch sử vô hạn trong JSON nhân vật. Danh sách ID kỹ năng/trang bị phải có trong catalog/rule tại `rulesVersion`; profile cũ còn adapter cũ tới khi run khép.

RNG dùng HMAC/counter máy chủ hiện có; seed không đi vào snapshot công khai. Nếu cần seed sự kiện riêng, lưu cột/record server riêng và thêm redaction tường minh: snapshot hiện tại chỉ che seed dungeon. Không gói seed dưới `events` rồi tự cho rằng serialize đã giấu.

### Ledger tài khoản và khóa giao dịch

Đề xuất repository mới `server/repositories/postgres-congress.js` và migration mới **được tạo bằng CLI khi thực sự triển khai**, không tạo SQL trong lần bàn giao tài liệu. Hai khóa nghiệp vụ:

- Sổ truyện: unique `(owner_id, event_id, story_reward_version)`, lưu các grant thành phần, tổng stone và item đã cấp; tồn tại qua xóa nhân vật/tái sinh.
- Sổ tuần: unique `(owner_id, event_id, week_key)`, lưu `attemptsStarted ≤3`, các milestone đã trả, tổng stone≤3.000, `PILL-062≤1`, `HERB-011≤2`, run active và hạn chót. Các mốc đã trả không xóa theo TTL receipt.

Receipt lệnh hiện tại tra theo `(player_id, request_id)`; giao dịch tài khoản dùng `(owner_id, request_id)`, đều kiểm tra fingerprint. Tích hợp B phải chọn receipt của đúng transaction và duy trì fingerprint, không giả định receipt nhân vật tự sống qua xóa nhân vật. Ledger tài khoản là chốt ngăn phát lại sau khi receipt hết hạn. `settlementKey = eventId + runId + rulesVersion`; grant là phần chênh giữa manifest đủ điều kiện và ledger. Không tin `weekKey`, `result`, `reward`, `ownerId`, `HP` do client gửi.

Một giao dịch phải khóa account → nhân vật hiện tại → ledger cùng thứ tự trên mọi endpoint của hệ này, kiểm tra ownership/current player/revision, tính delta, thêm item/stone vào state, cập nhật ledger và receipt, tăng revision rồi commit. Lỗi một bước rollback toàn bộ; không đánh dấu “đã nhận” trước khi thêm item thành công. Repository hiện có cần được mở rộng cho giao dịch bao phủ các bảng, không gọi một account transaction rồi một player transaction độc lập và coi đó là atomic.

API đọc ledger chỉ cho người sở hữu qua server. Với triển khai Supabase, bảng trong exposed schema phải có RLS, không cấp quyền client tự ghi ledger; thiết kế ưu tiên bảng private và service có xác thực. Không dùng metadata do người dùng sửa làm quyền; không đưa service key ra client. Chi tiết migration và policy cần kiểm tra theo cấu hình dự án thật ở đợt triển khai, không copy mù một policy mẫu.

## 14. Lệnh, API và file tích hợp cụ thể

### Giao thức dự kiến

Ưu tiên lệnh sự kiện đi qua `PlayerService.command` như các lệnh khác để không có hai đường sửa state; orchestration thưởng tài khoản dùng service/repository mới trong cùng giao dịch. Cần tăng protocol version khi client/server triển khai cùng nhau; không chèn lệnh chỉ ở UI.

| Intent mới | Payload hợp lệ ngoài envelope chuẩn | Kết quả / điều kiện |
| --- | --- | --- |
| `congressEnter` | `{event: 'q_event_dai_hoi_tong_mon', mode: 'story'|'weekly'|'practice'|'recollection'}` | Server tính tư cách, tuần, run ID; không nhận rank hay đối thủ; story đã có kết quả chỉ mở hồi tưởng |
| `congressContinue` | `{runId, expectedPhase}` | Xác nhận từ intro/result/intermission; phase mismatch trả xung đột có snapshot, không nhảy hai vòng |
| `congressPrepare` | `{runId, preparation: 'wrist'|'foot'|'rest'}` | Chỉ intermission; một lần cho trận tới, thay đổi trước khi vào trận không nhân bonus |
| `congressAct` | `{runId, expectedTurn, action: 'attack'|'guard'|'step'|'break'|'heal'|'reveal'|'withdraw', skill?: code}` | Chỉ fighting; validate tài nguyên/CD/skill allowlist; `expectedTurn` chặn xử lại dưới request ID mới |
| `congressWithdraw` | `{runId, expectedPhase}` | Ở registered/intro/intermission chốt withdrawn rồi pending; khi fighting dùng cùng bộ kết thúc nhận thua như action withdraw; không xóa record và không phát quà trực tiếp |
| `congressSettle` | `{runId}` | Chỉ pending/expired hoặc receipt đã quyết toán; trả cùng ledger delta, không có trường reward |
| `congressRead` (tên nghiệp vụ query, không đăng ký như command) | `GET /players/:playerId/congress?event=q_event_dai_hoi_tong_mon` — route mới khi triển khai B | Tình trạng/điều lệ/báo cáo/tuần; không tự bắt đầu run, tăng attempt, sửa run hoặc phát thưởng; ownership như đọc state |

Giữ endpoint thật `POST /players/:playerId/commands` và body `{protocolVersion, requestId, expectedRevision, type, payload}` theo `client/session/remote-session.js:318`; `playerId` ở URL và phải thuộc principal đã xác thực. `revision` không phải tên trường gửi lệnh; `contentVersion` thuộc phản hồi/kiểm tra tương thích, không tự thêm vào body lệnh. Bảng trên chỉ quy định intent/payload mới. Không nhận client `now`. Mã lỗi đề xuất: `CONGRESS_PHASE`, `CONGRESS_TURN`, `CONGRESS_ACTIVE`, `CONGRESS_WEEK_CAP`, `CONGRESS_INELIGIBLE`, dùng error envelope hiện có.

`expectedPhase` là enum allowlist, không chuỗi tùy ý. `reveal` không được kèm `skill` để thành hai hành động; nếu action này trùng phản công truyện, resolver gộp chi phí và hiệu quả thành một hành động đã định nghĩa. Nút `withdraw` luôn 0 chi phí và không bị cooldown khóa.

### Các điểm sửa khi thực hiện từng lớp

| File có thật / file mới dự kiến | Lớp | Công việc đúng phạm vi |
| --- | --- | --- |
| `asset-sources/story/canonical-main.cjs`, `quest-prose.cjs`, `quest-expansion.cjs` và nguồn sinh chuỗi đang được build tool dùng | A | Nội dung, `canonicalId`, stage/choice/recall; giữ ID khóa cũ và thứ tự chain. `mq04` host là `q_main_dai_hoi_lac_ha`; ID event dành record B. Thêm quest rừng bằng ID mới nếu tách riêng, hoặc giữ cảnh rừng trong host mà không phát thưởng lần hai. |
| `tools/build-quest-chain.cjs` → `data/quest-chain.js` | A | Sinh dữ liệu từ nguồn, không chỉ sửa file sinh rồi để build đè. Kiểm tra điều kiện realm/body và nối bước sau sau mọi kết quả. |
| `engine/rules/quest-chain.js` | A chỉ nếu thiếu primitive cần thiết | Điều kiện/set/adapter phải có test; nếu không sửa engine thì dùng pick và stage tách biệt. Không khai báo DSL chuỗi là runtime hỗ trợ sẵn. |
| `client/ui/quest-board.js` (`stageScene`, `choose`, `play`), `client/ui/dialogue.js` | A | Nhãn chương truyện, lựa chọn không khóa, tóm lược đúng outcome; `quest-board.js:96` gửi `questChoose`. `client/ui/quest-dock.js` là bảng tóm tắt khác và đang tắt, không coi đó là nơi phát cảnh. |
| **Mới** `data/sect-congress.js` | B | Roster, profile NPC, phased boss, manifest thưởng, ID tín hiệu và luật phiên bản; không nhét vào `SECTS`. |
| **Mới** `engine/rules/congress.js` + hàm combat thuần dùng chung | B | Máy trạng thái và arena HP riêng; chủ sở hữu đúng một lần cho mỗi command. Không gọi nguyên `_battleEnemyTurn`/`_battleWin`. |
| `engine/game.js` | B | Import rule, `RULE_FILES`, `RULES`; kiểm tra command ownership khi khởi động. |
| `engine/protocol/commands.js` | B | Schema chặt, enum/giới hạn, protocol version và activityConflict; intent mới không chui qua `legacyEscape`. |
| `engine/state/player.js` | B | `events` default/normalize, migrate 4–12 lên v13, giữ các phiên bản được hỗ trợ; không sửa `data/schema.js` vốn là enum vật phẩm để tăng phiên bản save. |
| `server/services/player-service.js` | B | Chuẩn hóa phiên bản mới, khóa/giao dịch ledger, redaction, receipt, giới hạn 64 KiB; xét nhánh cùng schema bỏ qua normalize. |
| **Mới** `server/services/congress-service.js`, `server/repositories/postgres-congress.js`; repository player test double | B | Account caps và manifest atomic; không gọi hai commit độc lập. |
| `supabase/functions/api/index.ts`, `tools/ci-server/game-api.js` | B | Kết nối service/route đọc nếu cần; intent mutate vẫn qua command chung. Hai môi trường cùng semantics. Không phát hành một route chỉ local. |
| Migration mới dưới `supabase/migrations/` | B | Ledger/unique/check/index/quyền; tạo migration khi triển khai sau kiểm thử DB, không đặt tên thời gian giả trong tài liệu. |
| `client/session/remote-session.js` và session interface | B | Queue, request ID giữ nguyên khi retry; handle conflict/refetch; UI không tự cập nhật thắng hoặc tiền. |
| **Mới** `client/ui/sect-congress.js`; `client/ui/battle-stage.js` | B | Đăng ký, bảng đấu, tín hiệu và hành động thật, resume/recap. Replay đọc log server; nút skip bỏ diễn họa. |
| `client/ui/bout-script.js` | B | Có thể giữ cho hoạt cảnh cũ; không cho module này làm nguồn kết quả trận thật. |

`server/content-version.js` băm các file JS trong `data` và `engine`; dữ liệu sự kiện mới phải đi vào cơ chế này. Không coi sửa Markdown là client đã nhận version nội dung. Profile và record run giữ `rulesVersion` để hotfix không đổi trận đang dở.

Khóa hoạt động lớp B phải xét cả engine và PvP server: khi fighting/intro/intermission của run có snapshot, chặn equip/use/learn manual/đột phá/đổi nhánh/bắt đầu lịch luyện/dungeon/bế quan/duel. Hoặc cho đổi ngoài trận với snapshot bất biến và ghi rõ không tác dụng vào run hiện tại; bản đầu chọn **snapshot bất biến + khóa thay đổi chiến đấu trong run**, vẫn cho đọc/bản đồ xem/thiết lập/thoát giao diện/nhận thua. Từ bỏ run phải luôn mở được khóa. Các claim công việc ngoài run không có quyền sửa snapshot.

## 15. Giọng nhân vật và quy tắc dựng

| Nhân vật | Tự xưng / gọi người chơi | Nhịp và việc riêng |
| --- | --- | --- |
| Chấp sự niêm danh | ta / đạo hữu hoặc tên | Ngắn, đọc điều khoản, đóng dấu; không giảng phẩm hạnh của từng căn |
| Diệp Lăng | ta / ngươi | Cụt, ra lệnh, xem thường xuất thân; nóng lên thì lời ngắn hơn, không cười ở mọi lượt |
| Cổ Hoàng | lão phu / ngươi | Lấy thủ tục làm sức ép, hỏi “ai chứng” và đòi biên nhận; không tự thú ma công |
| Tiêu Ngọc | ta / ngươi, hoặc tên | Động từ cụ thể, không mặc định huynh–muội; tự chia việc và giữ kế hoạch riêng |
| Trần Bình | ta / ngươi | Đời thường, tính đường và người; không chỉ đưa đồ an ủi |
| Tông chủ | bản tọa / ngươi | Ít lời, xác nhận hành vi/chứng cứ; không tán dương chung chung vì người chơi là MC |
| Thiệu Ninh | ta / đạo hữu | Nói thẳng cách đỡ, nhận thắng/thua ngang hàng |
| Hà Vân | tại hạ / đạo hữu | Gọn, hỏi về nhịp đấu, không đồng giọng Diệp |

Mỗi cảnh chỉ dùng nhánh phù hợp; các nhánh thay thế trong kịch bản không được chạy nối nhau. Không có “mặc dù ngươi đã thắng nhưng bắt buộc bị đánh gục ngay sau đó”. Hệ thống không viết cảm xúc người chơi thay lựa chọn. Những câu thất bại xác nhận việc vừa xảy ra và chỉ đường tiếp theo, không bảo người chơi đáng bị nhục.

## 16. Nghiệm thu, số đo và thứ tự mở

### Điều kiện hoàn tất lớp A

1. Mọi ID quest/stage/choice cũ được giữ hoặc có migration tường minh. Save đã chọn A/B/C không bị quay lại lĩnh thưởng. Tất cả outcome nối được bước truyện kế; thua/rút không cần `won_diep` để qua cổng.
2. Có registration, nghỉ giữa vòng, phản chế theo ba giai đoạn, thắng, thua đúng vòng, rút, rừng, thấp ân, muộn và tóm lược. Mỗi lựa chọn đặt cờ có callback ID thực trong kịch bản; mỗi nhóm biến thể có fallback và một lựa chọn không khóa.
3. Tên giới tính/trang bị/cảnh giới không sai ở Kiếm/Pháp/Thể, cả nam/nữ, chưa nhập và ba tông. Đọc muộn không hồi sinh NPC, không tự tuyên bố thắng thật.
4. Lint kịch bản Markdown; audit graph toàn chuỗi; test normalize/questChoose và compatibility. Nếu dùng primitive điều kiện/set mới phải thêm test ngữ nghĩa, không chỉ test câu chữ.

### Điều kiện mở lớp B

| Nhóm | Tình huống nghiệm thu bắt buộc |
| --- | --- |
| State machine | Mỗi transition hợp lệ; mọi phase sai bị từ chối; nhận thua ở tất cả điểm có thể bắt đầu giao đấu; không có phase vô lối thoát |
| An toàn | Thua/KO/đồng KO/hòa/rút không gọi `markDeath`, không sửa HP/MP/độc/tuổi thật, không dùng guardian, không loot thế giới; thoát event giải khóa đúng |
| Diệp | Bắt đầu ATK đúng 50%, chuyển 80/100 đúng trigger; khiên/cửa sổ/CD hữu hạn; phản chế không tự thắng; branch thủ và lowroot có đường thắng điểm |
| Trình bày | Live actions có ảnh/tín hiệu chữ; skip/reduced motion không đổi lượt/thưởng; reload ở từng phase; desktop và mobile; focus bàn phím trở lại hành động hợp lệ |
| Mạng | Mất phản hồi và retry cùng ID; khác ID cùng expectedTurn; hai tab; lệnh phase cũ; revision conflict; payload giả result/seed/owner/week/reward bị reject |
| Lưu | Migrate v4–v12; save v13 từ nhánh cùng schema; unknown enum/default; nhân vật max hệ thống dưới 64 KiB; record event dưới 8 KiB; seed không trong response |
| Kinh tế | Ba attempts/account/week qua đổi nhân vật; receipt hết 7 ngày không phát lại; story ledger tồn tại qua chết/tạo lại; best-milestone chỉ trả delta; không scale phần thưởng theo realm lúc claim |
| Giao dịch DB | Hai settlement đồng thời; lỗi thêm item/ghi state/ledger/receipt đều rollback toàn bộ; kiểm cả repository test double và PostgreSQL thật, không dừng ở unit test memory |
| Ranh giới tuần | Trước/sau thứ Hai UTC+7, qua tuần còn 72h, quá hạn, queue cũ, đồng hồ client giả, server now không lùi; run cũ không tiêu quota tuần mới |
| Cốt truyện | Thua ở cả bốn trận và rút ở từng vòng đều vào recovery; ân 0/59/60/100, không có lệnh, Tiêu Ngọc đã vắng, thiếu một mồi, bản chép cứu vãn, đọc sau thắng không cộng đôi |

Các test hiện có phù hợp làm nền: `tests/quest-chain.test.cjs`, `sect-trial.test.cjs`, `sect.test.cjs`, `combat.test.cjs`, `bout-script.test.cjs`, `multiplayer.test.cjs`, `sect-work.test.cjs`, `sect-work-postgres.test.cjs`. Test PvP hiện có xác nhận chết thật, nên không dùng “multiplayer test đã qua” làm bằng chứng Đại Hội an toàn.

Đề xuất các suite mới khi triển khai: `tests/sect-congress.test.cjs` (rule/phase/profile), `tests/congress-service.test.cjs` (account+receipt), `tests/congress-postgres.test.cjs` (transaction/cap), `tests/congress-story.test.cjs` (callback và fail-forward). Không thêm các suite chỉ so string tĩnh nếu kiểm graph/hợp đồng dữ liệu đã bao phủ.

Trước khi chốt cân bằng, mô phỏng ≥1.000 seed/build cho tám nhánh thực từ dữ liệu, nam/nữ cùng seed, căn thấp/cao, sơ và người chơi muộn. Chính sách mô phỏng gồm công cơ sở, thủ có đọc, tối ưu cửa sổ và bỏ qua tín hiệu; lưu tỷ lệ thắng/HP còn/MP cạn/số lượt. Mục tiêu thử nghiệm: người đọc đúng có tỷ lệ thắng Diệp 55–75% ở bộ đồ chuẩn; chính sách không đọc thấp hơn ít nhất 20 điểm phần trăm; chênh lệch giữa nhánh với chính sách phù hợp ≤10 điểm phần trăm. Đây là **mục tiêu phải đo**, không phải số đã đạt. Nếu chưa đạt, chỉnh profile/điểm/telegraph của sự kiện, không sửa toàn bộ tốc độ tu luyện hoặc phẩm căn để chữa một boss.

Phát hành theo thứ tự: (1) chương truyện và recovery, (2) safe arena + practice không thưởng, (3) story arena và ledger một lần sau test DB, (4) tuần chuẩn hóa. Nếu chưa có tuần, ẩn nút nhận thưởng tuần và chỉ hiện tập sau khi safe arena thật sẵn sàng. Không dựng một nút chưa có endpoint để gọi là tính năng đã xong.

## 17. Kiểm tra tài liệu và phần còn phải triển khai

Hai tài liệu này không thêm command, rule, migration hoặc vật phẩm vào game. Trước khi tích hợp phải dùng nguồn truyện hiện hành, chạy build graph và test thực; callback trong Markdown là hợp đồng biên tập, không tự sinh thành node runtime.

Kiểm tra ngày 07-12-2026: chạy `python3 /home/daivan/.codex/skills/tutien-quest-dialogue/scripts/lint_script.py docs/kich_ban_dai_hoi_tong_mon.md --scenes`, kết quả 17 cảnh, 127 lượt thoại, 17 khối lựa chọn với 43 phương án, không có cờ heuristic cần đọc lại. Kiểm tra bổ sung xác nhận 127 ID duy nhất, mỗi lượt thoại có ID, toàn bộ callback trỏ đúng cảnh và liên kết tương đối tồn tại. Đã đối chiếu mã vật phẩm, đơn vị tiền và phép cộng trần thưởng với dữ liệu thật.

Các script lint/xưng hô của skill nằm ngoài repo, không ở thư mục `scripts/` nội bộ. Dữ liệu đang chạy được xuất tại `docs/story/hoi_thoai_hu_gioi.yaml`; validator schema gốc của dự án có 0 lỗi/0 cảnh báo và tám fixture âm qua. Validator tổng quát của skill không tương thích schema xuất, nên không được coi là đã qua. [Mục lục bộ hoàn chỉnh](story/README.md) và [báo cáo cuối](story/bien_tap_theo_template_2026-12-07.md) ghi nguồn sửa, kết quả và giới hạn.

Hai tài liệu Đại Hội không bàn giao YAML cho bộ máy lôi đài tương lai. Cân bằng boss, ledger PostgreSQL, endpoint và UI lôi đài vẫn là công việc triển khai sau; lint và validator dữ liệu hiện có không kiểm chứng những phần đó.
