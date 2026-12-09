# Hư Giới — bible và đặc tả hội thoại

[Mục lục bộ hoàn chỉnh](README.md) · [Báo cáo biên tập cuối](bien_tap_theo_template_2026-12-07.md)

Ngày đối chiếu: 07-12-2026. Canon nội dung: **Ngọc Giản Truyền Thừa**, phiên bản `CANON.version = 2`.

Tài liệu này mô tả hợp đồng của nội dung đã nối vào dữ liệu và luật game. [Thiết kế cốt truyện gốc](../thiet_ke_cot_truyen_tu_tien.md) là nguồn nhân vật, biến cố và mục tiêu cảm xúc; các điểm thích nghi với Hư Giới được chốt dưới đây. Lời thoại nằm trong [bản đọc](kich_ban_hoi_thoai_hu_gioi.md); điều kiện, hiệu ứng và callback nằm trong [dữ liệu tác giả](hoi_thoai_hu_gioi.yaml). Không dùng bible làm nguồn thoại thứ hai.

## 1. Phạm vi và cách tính

| Hạng mục trong chuỗi quest | Số lượng |
| --- | ---: |
| Chính tuyến | 11 quest, 54 stage |
| Tuyến phụ | 17 quest |
| Tuyến ẩn | 19 quest |
| Phụ và ẩn cộng lại | 36 quest, 58 stage |
| Toàn chuỗi | 47 quest, 112 stage |
| Lựa chọn | 289 |
| Biến thể nhắc lại có điều kiện | 22 |
| Đường đi tới điểm kết thúc của từng quest | 513 |

`513` là tổng số đường đi trong các đồ thị quest, từ stage đầu tới `END_GAME`. Nó không phải 513 kết cục thế giới khác nhau. `END_GAME` ở cấu trúc này kết thúc một quest, không kết thúc toàn bộ trò chơi. Những đường có chung cảnh cuối vẫn được tính riêng nếu đi qua lựa chọn khác nhau.

Bản xuất còn gồm sử ký, mở đầu, chủ đề NPC, bí cảnh, cơ duyên, lời qua kiếp, gặp gỡ xã giao và ký ức quan hệ. Bản đối chiếu hiện có 268 cảnh, 1.194 dòng; số này rộng hơn 112 stage quest. Copy hướng dẫn trực tiếp trong UI được biên tập tại file UI; exporter liệt kê các nguồn đó trong `scope.additionalCopySources`, không chép mọi nhãn nút vào kịch bản.

Khi một tuyến phụ cũ còn trong `QUESTS` → tuyến đó vẫn là nội dung chơi được, giữ cổng mở, lựa chọn, hiệu ứng và thưởng tương thích. Các tuyến này hỗ trợ đời sống Hạ Giới và hậu quả của chính tuyến; không phải một gói cốt truyện cũ bị tắt.

## 2. Canon, nhân vật người chơi và giới hạn thích nghi

| Trục | Hợp đồng |
| --- | --- |
| Mô hình MC | Lai: xuất thân hàn môn, từng chịu chèn ép, mong bảo vệ người thân là phần cố định; cách nói, cách giữ chứng cứ và xử lý người khác do người chơi chọn. |
| Tên và giới | Khi xuất thoại người chơi → dùng `{player_name}`. Không mặc định Lâm Hiên, nam giới, kiếm tu hoặc một quan hệ yêu đương đã được xác nhận. |
| Đạo lộ | Khi nhắc công phu trong truyện → không yêu cầu đổi nhánh đang chơi. Binh khí của Kiếm Vô Ngân thuộc về nhân vật ấy, không xác định binh khí của MC. |
| Cảnh giới | Cổng nội dung dùng thứ tự runtime: Luyện Khí → Trúc Cơ → Kết Đan → Nguyên Anh → Hóa Thần. “Kim Đan” trong nguồn thiết kế được đối chiếu với Kết Đan; UI Thể tu tiếp tục dùng tên cảnh giới của đạo lộ hiện có. |
| Linh căn | Khi linh căn khác nhau → vẫn kể được cùng biến cố tạp dịch. Hội thoại không đổi phân bố linh căn, tốc độ luyện công hoặc chỉ số chiến đấu. |
| Tông môn | Lạc Hà là nơi học đạo thuở đầu trong truyện. `thanhvan`, `huyetsat`, `vanduoc` là ba tông bảo trợ đang chơi; khách tu có thể dự hội Lạc Hà, không bị đổi tông bằng lời kể. |
| Hai thế lực tên gần nhau | Khi nói Huyết Sát Môn → đó là tông hiện tại có thể gia nhập. Khi nói Huyết Ma Tông → đó là thế lực đối địch trong tuyến Cổ Hoàng. Không quy tội người chơi chỉ vì đã chọn Huyết Sát Môn. |
| Chủ thể Tiêu Ngọc | Nàng tự điều tra, giữ sổ, bố trí đường thoát và cứu người. Khi hồi sinh → nàng có tiếng nói, quyền chọn người ở cạnh và công việc còn muốn làm; không trở thành phần thưởng tình cảm. |
| Nạn nhân khác | Sư đệ của Tô Vân Hân trong `hq_38_la_thu_khong_gui` là người khác, không phải Tiêu Ngọc và không dùng chung hành trình hồi sinh. |
| Vật dẫn truyện | Khi truyện nhắc Quy Tức, Hàn Ngọc Tủy, Dưỡng Hồn Ngọc, Hàn Liên hoặc pháp đồ → chỉ xác nhận vai trò trong cảnh và cờ truyện được ghi. Không suy ra đã thêm item, học kỹ năng, mở dungeon hay cộng thuộc tính chiến đấu. |

Lời dẫn chỉ dựng vật, việc và thay đổi có thể nhận ra. Thoại dùng `ta / ngươi / đạo hữu / tại hạ / vãn bối / tiểu nhân / lão phu / bổn tọa` theo thân phận. Không dùng đại từ hiện đại để tạo sự gần gũi. Một stage thường có 2–5 dòng, phản ứng mỗi lựa chọn thường 1–2 dòng; đây là nhịp biên tập, không phải giới hạn cứng của engine.

Khi có lựa chọn khó → nêu hành động và cái giá cụ thể, rồi cho phản ứng có thể kiểm chứng. Không dùng ba cách diễn đạt cùng một bài giảng đạo đức để giả thành ba nhánh. Nhãn nút và lời chỉ dẫn vẫn nói rõ thao tác; không biến mọi hướng dẫn thành NPC độc thoại.

### 2.1. Nhịp cảnh sau đối chiếu template

- Bách Thảo–Đan Đỉnh: nói qua phiếu, cầu đá, giá thuốc và ngày công; Tiêu Ngọc giữ quyền vào kho, Bình nhận người/phiếu, Lục kiểm mẫu. Nét hóm đến từ phần việc và lợi ích nhỏ.
- U Lâm–Đại Hội: mua được quan sát, không mua sẵn lời kết tội. Diệp Lăng giữ thể diện; Tiêu Ngọc giữ bản sổ gốc. Mỗi lời hỏi phải làm rõ một điều còn chưa biết.
- Huyết Cốt–đường về: gọi rõ người giữ cửa, người khiêng, người tìm trẻ; thư và bát mẻ mang tình cảm. Không pha trò khi cứu người hoặc kể mất mát.
- Thương Khung–Tâm Ma–Thần Mộ: phối hợp có đổi ca, y tu nói giới hạn, Kiếm Vô Ngân giữ lời ngắn. Nhánh cứu/giết/cách ly gọi lại hậu quả; Vân Hân không bị ép tha thứ.
- Hư Không–tỉnh lại: ký ức không tự tạo một cuộc đời khác; Tiêu Ngọc tự chọn. Kết qua nhà, người đợi và việc chưa xong. Tuyến phụ/ẩn cùng cảnh quan hệ giữ kiến thức nghề riêng, mồi và đường cứu vãn hiện có; tránh kết mọi cảnh bằng cùng một lời răn.

### 2.2. Ba hướng mở đầu — yêu cầu bổ sung ngày 07/12/2026

**Trạng thái:** đã triển khai và xuất ngày **08/12/2026**. Người dùng yêu cầu Pháp tu và Thể tu có hai hướng nhập đạo riêng, thêm một hướng cho tán tu; bản chạy và hai bản xuất hiện đã có đủ ba hướng theo hợp đồng dưới đây.

Pháp tu/Thể tu là đạo lộ; tán tu là thân phận không nhận tông môn bảo trợ. Hướng tán tu giữ nguyên đạo lộ đã chọn và cần đọc được đúng tâm thế Pháp tu hoặc Thể tu. Không thêm giá trị thứ ba vào `path`, không tự đổi người chơi sang Thể tu khi đo linh căn không như ý. Cả ba tông bảo trợ hiện có tiếp tục được xét theo điều kiện thật; không tự chia mỗi đạo lộ về một tông duy nhất.

| Hướng | Mong muốn và sức ép | Diễn tiến riêng của đoạn mở đầu | Điểm chuyển tiếp |
| --- | --- | --- | --- |
| Pháp tu | Mong được tiếp cận kinh thư/công pháp; lo tư chất có đủ để được truyền dạy, mang theo gánh nợ của song thân. | Trên đường, lời hỏi của Tiêu Ngọc gợi đúng điều MC sợ ở phép trắc linh. Tới quảng trường, cáo thị khảo hạch và người ứng tuyển tạo sức ép cụ thể; đối đáp xoay quanh tư chất và cơ hội học đạo. MC chọn nơi xin bảo trợ; phép thử dùng linh căn/ngũ hành, phản ứng đi theo kết quả thật. | Khi được nhận → gặp người tiếp dẫn của tông đã chọn. Khi không được nhận → còn quyền thử nơi khác hoặc tự chọn con đường tán tu; không tự kết luận hết đường tu luyện. |
| Thể tu | Mong lấy thân thể và công phu rèn luyện làm căn cơ; lo có chịu nổi phép thử, không được viết thành kẻ thất bại Pháp tu. | Tiêu Ngọc nhận ra tâm thế chuẩn bị thử thể qua hành động trước khi tới đài. Phần đối đáp riêng đặt vào khí huyết, cốt cách, sức bền và giới hạn của bản thân. Người chủ khảo gọi đúng phép thử Thể tu; MC tự bước lên đài, nhận kết quả phù hợp nhục thân. Không bê nguyên nỗi lo phẩm cấp linh căn từ hướng Pháp tu. | Khi hợp điều kiện → nhận sự tiếp dẫn của tông thực tế gia nhập. Khi không hợp → còn lựa chọn thử nơi khác hoặc đi tán tu, giữ nguyên đạo lộ Thể tu. |
| Tán tu | Chủ động tự tìm đường tu hành, đổi sự bảo trợ lấy quyền tự quyết; chấp nhận thiếu chỗ dựa và phải tự tìm nguồn kinh thư, việc làm, tin tức. | Ngay tại quảng trường có điểm rẽ không nhận bảo trợ. MC nói rõ ý định; Tiêu Ngọc có thể lo nhưng không quyết thay. Thay cảnh chờ nhận môn bài bằng việc đọc điều kiện ủy thác, hỏi đường tới trấn và cân nhắc nguồn lực đang có. Linh Hồ gặp MC trên lối rời quảng trường, dẫn sang sinh hoạt của khách tu; lời hướng dẫn phù hợp đạo lộ đang giữ, không gọi MC là đệ tử của một tông chưa gia nhập. | Đi vào thế giới/chính tuyến bằng thân phận khách tu; không chờ `sect.joined` hoặc cảnh nhận môn bài mới được dẫn tiếp. Về sau có thể xin bảo trợ theo cơ chế thật; không coi lựa chọn ban đầu là lời thề vĩnh viễn không nhập tông. |

**Đối chiếu bản đã xây dựng:** `data/opening-story.js` dùng `ROAD_LINES_PHAP` cho `opening.road` và `ROAD_LINES_THE` cho `opening.road.the`; lựa chọn `seek_sect`/`tan_tu` lưu ý định trong bản ghi mở đầu cục bộ. `PINE_LINES.sect` trả lời lời hẹn sau khi nhận môn bài, còn `PINE_LINES.tantu` trả lời trước khi rời quảng trường; `FOX_LINES` đổi lời vào cảnh và việc đầu tiên theo thân phận. `client/ui/opening.js` giữ tương thích bản ghi cũ, không thêm enum save mới; `tools/export-story.cjs` đã xuất các cảnh/callback tương ứng.

**Trục chung cần giữ:** xuất thân hàn môn/tạp dịch Lạc Hà, quan hệ cũ với Tiêu Ngọc, quyền quyết định của nàng, nợ của song thân và cốt truyện Bách Thảo về sau. Hướng riêng được khác biến cố cục bộ, mục tiêu, người đối thoại và nhịp nhập đạo; không đổi lai lịch MC hoặc buộc yêu đương. Chỉ dùng kết quả khảo hạch thật, không dựng trước phẩm cấp, thể chất hay việc trúng tuyển.

**Giọng và nhịp:** xưng hô theo vai vế; ưu tiên phụ mẫu/song thân ở đoạn này, đọc lại cách Tiêu Ngọc nhắc thân nhân MC. Lời trêu nảy từ tư chất, phép khảo hạch, môn quy và cảnh ngộ cầu đạo. Bánh/tay nải là chi tiết tình thân hỗ trợ, không chiếm trục đối đáp. Pháp tu thiên về dò xét/hiểu phép, Thể tu thiên về hành động/chịu thử, tán tu thiên về cân nhắc cái giá của tự do; không vì thế mặc định tính cách MC hoặc hạ thấp hướng khác.

**Lời hẹn gốc tùng:** khi vẫn giữ lời hẹn sau khảo hạch → mỗi hướng phải có đoạn gặp hoặc giải thích cụ thể trước khi chuyển cảnh; Tiêu Ngọc không chờ vô thời hạn. Hướng tán tu có thể gặp nàng trước lúc rời quảng trường, theo đúng công việc riêng của nàng. Khi giữ motif phần bánh → hành động chia/giữ phải làm rõ chủ phần bánh trước câu hỏi của Linh Hồ.

**Hợp đồng triển khai và nghiệm thu:**

- Khi dựng cảnh mở → nhận cả đạo lộ và ý định nhận bảo trợ/tán tu; không suy rằng mọi trạng thái chưa gia nhập tông đều đã chọn tán tu. Ý định này cần được lưu khi bổ sung lựa chọn, tránh phát nhầm tuyến sau tải lại.
- Khi bổ sung lựa chọn → có phản ứng tức thời, ID dòng gọi lại và ít nhất một phương án mở; không dùng lựa chọn có hệ quả nhưng không được lưu. Những ID/cờ mới chỉ được bàn giao cùng cảnh và callback thực đã viết, chưa đăng ký ID/cờ giả trong lượt thiết kế này.
- Khi vào hướng tán tu → mở được đoạn Linh Hồ/hướng dẫn phù hợp mà không cần nhận môn bài. Các mục cần tư cách đệ tử chỉ xuất hiện khi thật sự đủ điều kiện; không hứa đã có nguồn công pháp/phần thưởng mới nếu chưa triển khai.
- Khi nối lại chính tuyến → tôn trọng cảnh gặp ở Bách Thảo và thân phận hiện tại; không tự đổi tông, đổi nhánh hoặc sửa gói intro đã khôi phục.
- Khi nghiệm thu → đọc và kiểm tối thiểu Pháp/Thể × nhận bảo trợ/tán tu × hai giới, ba tông khi nhận bảo trợ; thêm tình huống bị từ chối, rời khảo hạch, tải lại, bỏ qua và xem lại. Kiểm riêng lời hẹn/đạo cụ và việc không bị mắc ở cổng nhận môn bài.

## 3. Bảng giọng nhân vật

### 3.1. Nhân vật canon chính

| Nhân vật | Vai trò và phạm vi biết | Xưng hô, nhịp và dấu hiệu giọng |
| --- | --- | --- |
| `{player_name}` | Người từng làm tạp dịch; chỉ biết điều đã chứng kiến hoặc được kể | `ta / ngươi / đạo hữu`, có thể dùng cách xưng lễ phép theo người đối diện; hành động thay cho lời thề dài. Không nói hộ lựa chọn của Tiêu Ngọc. |
| Tiêu Ngọc | Bạn thuở nhỏ, chân truyền Lạc Hà, người điều tra sổ y vụ | `ta / ngươi`; nhanh, thẳng, có phần việc riêng. Sau tỉnh lại hỏi người đã thoát và tự quyết nhịp hồi phục; không mặc định gọi MC là huynh. |
| Trần Bình | Bạn cũ làm ruộng, nay phụ thương đội Vạn Bảo | `ta / ngươi`; cân hàng, phiếu xe, ngày giao và việc có thể nhận làm. Giới thiệu chính thức ở chương Cổ Độc; không biết mọi tin tức tam giới. |
| Diệp Lăng | Kẻ chèn ép ở tạp dịch, theo Cổ Hoàng | `ta / ngươi`; mệnh lệnh ngắn, dùng quyền phân việc và danh phận để ép. Không tự kể hết âm mưu trước khi có chứng cứ. |
| Cổ Hoàng | Trưởng lão Cổ Độc Phong, dùng người làm vật chủ huyết cổ | `bổn tọa / ngươi`; kiểm soát bằng quyền hạn, niêm phong và đe dọa có mục tiêu. Không phải nguồn giải thích cho mọi tà tích cổ đại. |
| Kiếm Vô Ngân | Đồng minh Thiên Kiếm Các, gặp ở tuyến Thương Khung | `ta / ngươi / đạo hữu`; ít lời, rõ vị trí và nhịp phối hợp. Đạo kiếm của hắn không ép MC theo kiếm; chiến công thuộc cả đội. |
| Tô Mộc Thanh | Y tu Vạn Hoa Cốc, dẫn việc dưỡng hồn và hồi sinh | `ta / ngươi`; nói điều kiện, mức dừng, phiên trực và điều chưa biết. Giải thích trước khi làm, giữ quyền đồng ý của người được chữa. |
| Cha mẹ hai nhà | Người thân còn đời sống ngoài cuộc tu hành | `cha / mẹ / con` khi phù hợp; hỏi thư từ, cửa nhà và sức khỏe. Không biến mọi lần gặp thành lời ca ngợi cảnh giới. |

### 3.2. Nhân vật hỗ trợ của Hạ Giới

| Nhân vật | Phần việc và giọng cần giữ |
| --- | --- |
| Tô Vân Hân | Kiếm tu Thanh Vân, giữ hồn đăng và tìm sư đệ; `ta / đạo hữu`, ngắn, kiểm dấu vết và lời khai. Làm công vụ không đồng nghĩa đã tha thứ việc giết Hoàng Phong Tử hoặc làm nàng bị thương. |
| Trần Mặc Tiêu | Tán tu hái thuốc, món nợ và dấu nhận hàng; `ta / ngươi`, thực tế, nói rõ chỗ chưa biết. Không gộp với Trần Bình. |
| Hoàng Phong Tử | Chấp pháp trưởng lão bị dùng làm mắt huyết cổ; `lão phu / tiểu hữu`, có trách nhiệm với chữ ký của mình. Khi đã bị hạ sát → không có lời gặp gỡ như còn sống. |
| Lục Dược Trần | Đan sư lò số ba; `ta / đạo hữu`, nói mẫu thử, niêm phong, liều và mức dừng. Không lấy thuốc mạnh làm lý do bỏ qua người dùng. |
| Bạch Vô Thường | Người trông kho dược; `tiểu nhân / đạo hữu`, cẩn trọng với phiếu và bọc sáp; nhận biết giới hạn tin tức. |
| Tạ Phù Sinh | Hội chủ Vạn Bảo; `ta / đạo hữu`, đối chiếu sổ hàng với trách nhiệm. Chữ ký người trong hội vẫn phải kiểm. |
| Lý Thanh Phong | Đầu mối buôn lậu và việc nhà; nói phần trao đổi cụ thể, không tự được thanh minh chỉ nhờ thương người thân. |
| Mạc Trường Canh | Cư sĩ Thanh Mộc, chăm linh chi và sửa trận; `lão phu / tiểu hữu`, chậm, chính xác về rễ cây, hộ đài và bản ghi thất bại. |
| Hách Liên Như | Chiến vệ Huyết Cốt, người giữ cuối đoàn; `ta / ngươi`, chắc, đếm người và giữ cửa. Cốt Ngọc là trách nhiệm của cả trại, không là món quà mặc định cho MC. |
| Hách Liên Cốt | Lão tổ Huyết Cốt; `lão phu / ngươi`, nghi lễ ngắn, trọng việc mượn công khai và quyền giữ hộ trận. |
| Thẩm Thanh Xuyên | Tông chủ Thanh Vân; `bổn tọa / ngươi`, quyết định có hồ sơ và người chứng. Không miễn điều tra người trong tông. |
| Lam Nguyệt Nhi | Truyền nhân Băng Tuyền, tìm dấu huynh trưởng; `ta / ngươi`, kín, tập trung vật chứng và phần hồ sơ bị che. Không có quan hệ tình cảm mặc định. |
| Lam Trạch Uyên | Gia chủ Lam gia; lời trang trọng, trọng bản cũ, bản mới và người ký nhận quyền giữ hồ sơ. |
| Triệu Thiết Sơn | Hộ vệ biên cương; `ta / đạo hữu`, đèn, bến, đường về và chữ trên bia. Không đoán bù tên cổ nhân đã bị đục mất. |
| Diệp Thanh Linh | Thể tu tán tu; `ta / ngươi`, thế đứng, hơi thở và vết thương cụ thể. Không liên hệ họ Diệp với Diệp Lăng nếu truyện chưa xác nhận. |
| Tần Phong | Người trốn Huyết Đàn; `ta / ngươi`, biết đường xe tù và vết huyết trùng của bản thân. Lời khai không biến thành hiểu biết toàn bộ công pháp ma tông. Khi đã mất hoặc rời đi → hồ sơ gặp mặt phản ánh vắng mặt. |
| Thẩm Mặc | Khách áo xám, ngọc đen và dấu Hư Không; nói ít, né điều chưa muốn xác nhận, không thân mật như NPC đã rõ lai lịch. |

Thẩm Mặc nói ít, dùng `ta / đạo hữu`, né điều không muốn xác nhận. Hắn là một đầu mối riêng; khi Cổ Hoàng chết → không kết luận ngọc đen đã được giải thích hoặc Thẩm Mặc cũng đã chết. Hồ sơ chưa xác nhận lai lịch, đường thoát và mục đích; không mở giao du thân mật như một NPC đã rõ thân phận.

| Nhóm gặp gỡ | Giọng và giới hạn |
| --- | --- |
| Linh Hồ | `bổn hồ / ngươi`, tinh nghịch vừa đủ, chỉ đúng việc người chơi đang cần. Không nói như đã chứng kiến mọi kết quả cứu người. |
| NPC001–NPC005, NPC010–NPC014 | Người giữ đường, trực trận, tỉ thí, dược sư, khảo cứu, dẫn đường, thợ rèn, thương nhân, khảo sát địa mạch và lão nhân Kiếm Cốt Lâm. Mỗi người có nghề, vật đang làm và giới hạn biết riêng trong `data/relations.js`; chủ đề quen biết không tự xác nhận đã hoàn thành chính tuyến. |
| Bạn bè và đạo lữ xã giao | Lời gặp gỡ chỉ xác nhận quan hệ được hệ xã giao lưu thật; không nhận công cứu Tiêu Ngọc hay gán giới tính, binh khí và tông môn cho MC. |

### 3.3. Hư Kiếp và Tứ Tượng là lớp dị văn riêng

Khi sử ký, bia hoặc di vật nhắc Hư Kiếp/Tứ Tượng Âm Dương → giữ đó là lớp lịch sử lớn của Hư Giới. Sáu vị Đại Đế hiến đạo cơ giữ sáu trận vị là dấu tích cổ được người trong thế giới tìm hiểu; khoảng chữ bị mất vẫn là khoảng chưa biết. Tuyến Cổ Hoàng là cuộc điều tra hiện tại, không thay thế lịch sử này.

Khi sổ hàng dẫn tới di vật Tứ Tượng, hay ngọc đen có dấu tương đồng → ghi quan hệ của vật chứng, không nhảy sang kết luận Cổ Hoàng tạo Hư Kiếp. Thanh Long, Bạch Hổ và những lời truyền thừa hỗ trợ tuyến cũ vẫn có chỗ trong thế giới; không dùng chúng để thay Tiêu Ngọc, Trần Bình hoặc phản diện chính của canon mới.

## 4. ID biên tập, ID runtime và khóa save

| Khóa quest đang lưu và gửi lệnh | `canonicalId` dùng biên tập |
| --- | --- |
| `mq_01_hon_dang_bach_thao` | `q_main_tap_dich_lac_ha` |
| `mq_02_lo_thuoc_nhiem_ta` | `q_main_duoc_lo_co_doc` |
| `mq_03_dau_gia_van_bao` | `q_main_quy_tuc_u_lam` |
| `mq_04_thanh_moc_thanh_long` | `q_main_dai_hoi_lac_ha` |
| `mq_05_huyet_cot_bach_ho` | `q_main_ngoc_vo_hem_nui` |
| `mq_06_chap_phap_thanh_van` | `q_main_pha_tran_co_hoang` |
| `mq_07_hoa_than_kiep` | `q_main_hu_khong_sinh_tu` |

Khi quest đã có khóa giao trước đây → giữ khóa đó trong `chain.done`, `chain.at`, `chain.picks` và payload `questChoose`. `canonicalId` là metadata, không phải bộ phân giải alias của engine; gửi `q_main_dai_hoi_lac_ha` thay khóa `mq_04_thanh_moc_thanh_long` sẽ không tự tìm được quest cũ.

Khi là một trong bốn quest mới → khóa runtime và `canonicalId` cùng là `q_main_thuong_khung`, `q_main_tam_ma_so_tam`, `q_main_van_tong_than_mo`, `q_main_ngoc_tieu_tai_sinh`.

Khi là quest hỗ trợ cũ → `canonicalId = q_<side|hid>_` cộng phần khóa sau tiền tố `sq_` hoặc `hq_`. Ví dụ `hq_38_la_thu_khong_gui` → `q_hid_38_la_thu_khong_gui`; khóa save gốc vẫn giữ nguyên. Không đổi tên stage hoặc đảo nghĩa lựa chọn A/B/C đã lưu để làm đẹp ID.

| Thành phần | Quy tắc ID trong bản sinh |
| --- | --- |
| Node hội thoại | `dialogueId = dlg_<stage_id>` |
| Dòng cơ sở | `<dialogueId>_l01`, `_l02`, … |
| Dòng phản ứng | `<dialogueId>_<a|b|c>_r01`, … |
| Nhánh nhắc lại | `<dialogueId>_v01`, … |
| Dòng nhắc lại | `<variant_id>_l01`, … |
| Callback lựa chọn | `choice.callback` trỏ tới ID dòng phản ứng đầu tiên |

Builder cấp ID tập trung sau khi mọi lớp nguồn đã áp dụng. Khi chỉ sửa câu chữ → giữ vị trí dòng nếu có thể để liên kết biên tập ổn định. ID dòng không thay thế khóa tiến trình quest/stage/choice.

## 5. Tiến trình chính tuyến

Các mốc “tầng” trong bảng là chỉ số mở nội dung runtime, không là yêu cầu sửa cách UI gọi tiểu cảnh giới của mỗi đạo lộ. Khi nhân vật đã cao hơn mốc → vẫn được kể chương; lời dẫn xác định thời điểm trong hành trình, không hạ cảnh giới hiện tại.

| Thứ tự | Quest canon | Cổng nhận mới | Điểm mở trên bản đồ | Chức năng truyện |
| --- | --- | --- | --- | --- |
| 10 | `q_main_tap_dich_lac_ha` | Luyện Khí tầng 1 | Bách Thảo Lĩnh | Diệp Lăng chèn ép; Tiêu Ngọc giữ sổ; Tô Vân Hân tìm sư đệ. |
| 20 | `q_main_duoc_lo_co_doc` | Xong chương trước, Luyện Khí tầng 4 | Đan Đỉnh Thành | Gặp Trần Bình, so phiếu xe và mẫu thuốc nhiễm. |
| 30 | `q_main_quy_tuc_u_lam` | Xong chương trước, Luyện Khí tầng 6 | Đan Đỉnh Thành | Trạm Vạn Bảo dẫn tới hồ sơ U Lâm, cứu người và giữ bản sao. |
| 40 | `q_main_dai_hoi_lac_ha` | Xong chương trước, Trúc Cơ tầng 1 | Lạc Hà Sơn Môn | Hội Lạc Hà, thắng hoặc nhận thua, điều tra hộ đài và sổ y vụ. |
| 50 | `q_main_ngoc_vo_hem_nui` | Xong chương trước, Trúc Cơ tầng 7 | Lạc Hà Sơn Môn | Cứu đoàn người, thoát hẻm núi, giữ tàn hồn Tiêu Ngọc. |
| 55 | `q_main_thuong_khung` | Xong chương trước, Kết Đan tầng 1 thật | Huyền Băng Cốc | Về thăm nhà; gặp Kiếm Vô Ngân, Tô Mộc Thanh; tìm Hàn Ngọc Tủy. |
| 57 | `q_main_tam_ma_so_tam` | Xong Thương Khung, Nguyên Anh tầng 1 thật | Thanh Vân Sơn Môn | Đối chiếu dấu kết anh, Sơ Tâm/Ma Anh và đường Đoạn Ma. |
| 60 | `q_main_pha_tran_co_hoang` | Xong Tâm Ma, Nguyên Anh tầng 1 | Thanh Vân Sơn Môn | Xử lý vật chủ, phá huyết cổ, Cổ Hoàng chết, Diệp Lăng bị bắt. |
| 65 | `q_main_van_tong_than_mo` | Xong Phá trận, Nguyên Anh tầng 4 | Trung Châu Hội Quán | Đại Hội Vạn Tông, quyền vào Thần Mộ, mang Hàn Liên về. |
| 70 | `q_main_hu_khong_sinh_tu` | Xong Vạn Tông/Thần Mộ, Hóa Thần tầng 1 thật | Vong Hư Nhai | Trở lại cứu người và khép Hư Không; giữ đầu mối ngọc đen. |
| 80 | `q_main_ngoc_tieu_tai_sinh` | Xong Hư Không, Hóa Thần tầng 1 thật | Lạc Hà Sơn Môn | Hồi sinh, quyền lựa chọn của Tiêu Ngọc, về gặp hai nhà. |

`loc_lac_ha_son_mon` thuộc `zone = 1`; `loc_trung_chau_hoi` thuộc `zone = 3`. Điểm mở quest và địa danh được thuật lại trong một stage có thể khác nhau: Thương Khung bắt đầu từ Huyền Băng Cốc, U Lâm được nối qua trạm Đan Đỉnh. Những cảnh này không tự đăng ký dungeon chiến đấu mới hoặc đổi tên địa điểm cũ.

Khi quest chưa nhận → kiểm tra cảnh giới và `when`. Khi quest đã có `chain.at[id]` hợp lệ → giữ trạng thái `active`, cho kể hết dù một lựa chọn giữa đường làm giảm thiện cảm. Khi gửi lựa chọn → vẫn phải đúng zone của quest và đúng stage đang mở; trạng thái active không cho nhảy cảnh tùy ý.

### Các điểm nối bắt buộc

- Khi chọn nhận thua ở `mq_04_s1/B` → đặt `ng_dai_hoi_thua`, đi nhánh Huyết Sát Lâm cứu phu cáng và lấy lời khai; hoàn tất Đại Hội vẫn mở tai họa hẻm núi. Không ép thua bằng HP thật còn 1%, nội thương ba ngày hoặc một mốc cày bù.
- Khi chọn `mq_04_s1/A` → ghi thắng và Thánh Ân +20; khi chọn C → cũng ghi kết quả thắng, đồng thời giữ việc làm vỡ hộ đài và Sát Phạt tăng. Không đọc cả ba kết quả như cùng xảy ra.
- Khi vào `mq_05_s2`, `ng_than_an >= 60` → gọi được tiếp viện bằng tín vật; `ng_than_an <= 59` → Hách Liên Như khóa cửa sau khi đoàn cuối thoát, buộc Cổ Hoàng đi vòng. Hai nhánh đều tiếp tục được và đều có đường giữ tàn hồn.
- Mốc 59/60 dùng giá trị tại thời điểm hiển thị cảnh đó. Lựa chọn trước trong chương có thể cộng Thánh Ân; không đóng băng con số ở lúc vừa nhận quest.
- Khi Tiêu Ngọc ngã ở cửa hẻm → đó là sau việc nàng tự mở đường và đẩy cáng cuối qua vạch an toàn. Người khác bị mất cũng được ghi tên; không thu hẹp tai họa thành duy nhất nỗi đau của MC.
- Khi nhận Thương Khung → nhân vật đã Kết Đan thật. Hội thoại không phát lệnh đột phá, không tự cộng cảnh giới và không biến tên công pháp trong cảnh thành kỹ năng đã học.
- Khi chọn Sơ Tâm ở `q_main_tam_ma_so_tam_so_tam/A` → luôn có đường Thanh Liên. Khi chọn B và **trước lựa chọn** có Đạo Tâm ≤49 đồng thời Sát Phạt > Ẩn Nhẫn → ghi Ma Anh; nếu không đủ cả hai điều kiện → ghi Thanh Liên. Đạo Tâm =50 không rơi Ma Anh theo phép kiểm này.
- Khi còn Ma Anh → có thể dùng Tẩy Tủy Đoạn Ma tại cảnh `tay_ma`; hoặc nhận pháp đồ và đi tiếp, rồi được đối chiếu trước hồi sinh. Cờ truyện không tự đổi nhánh tu luyện hoặc thuộc tính chiến đấu.
- Khi `mq_06_s1/A` → giữ Hoàng Phong Tử sống và cắt huyết cổ; khi B → hạ sát vật chủ, giữ vắng mặt vĩnh viễn và hậu quả với Tô Vân Hân; khi C → cách ly, chưa tuyên đã chết hoặc đã khỏi. Cả ba vẫn có thể hoàn tất việc phá trận Cổ Hoàng.
- Khi huyết đan vỡ ở cuối Phá trận → Cổ Hoàng chết, Diệp Lăng bị bắt. Dấu Thẩm Mặc còn là việc riêng, không được kết luận đã giải quyết cùng huyết cổ.
- Khi qua Vạn Tông → mười suất vào Thần Mộ là quyền tiếp cận của đội trong hội có mười hai Thánh Địa, không phải chứng nhận MC mạnh hơn mọi Nguyên Anh Trung Châu. Đại Hội này khác hội nội bộ Lạc Hà thời Trúc Cơ.
- Khi mở `mq_07_hoa_than_kiep` ở save mới → đã đột phá Hóa Thần bằng cơ chế thật. Chương này là chuyến Hư Không sau đó, không dùng lời kể để vượt kiếp, buộc phi thăng hoặc xóa việc còn ở Hạ Giới.
- Khi dựng trận hồi sinh → đối chiếu huyết sát ngoài trận, giải thích cho Tiêu Ngọc và chờ quyền lựa chọn của nàng. Đây là cách dàn dựng lời đồng ý trong nội dung; runtime hiện không có enum đồng ý/từ chối hoặc nhánh kết thúc từ chối riêng. Không tuyên đã có cơ chế mới ngoài các lựa chọn đang viết.
- Khi Tiêu Ngọc tỉnh → nàng chọn gặp ai và giữ lời khai về việc mình làm trái lệnh; khi về nhà → nàng còn việc sửa sổ người mất tích. Hoàn tất hồi sinh không gắn cưới hỏi hoặc sở hữu nhân vật.

## 6. Chỉ số, cờ và điều kiện

### Năm chỉ số truyện

| Tên | Khóa runtime trong `chain.vars` | ID trong bản xuất | Mặc định | Khoảng |
| --- | --- | --- | ---: | --- |
| Đạo Tâm | `ng_dao_tam` | `stat.dao_tam` | 50 | 0–100 |
| Ẩn Nhẫn | `ng_an_nhan` | `stat.an_nhan` | 0 | 0–100 |
| Sát Phạt | `ng_sat_phat` | `stat.sat_phat` | 0 | 0–100 |
| Tình Thâm | `ng_tinh_tham` | `stat.tinh_tham` | 0 | 0–100 |
| Thánh Ân Tông Chủ | `ng_than_an` | `stat.than_an` | 0 | 0–100 |

Nguồn gọi chung “Tứ Đại Đạo Vận”, nhưng runtime tách Ẩn Nhẫn và Sát Phạt thành hai biến độc lập, tổng cộng năm biến. Tình Thâm ghi sự gắn bó và chăm sóc, không tự xác nhận tình yêu. Thánh Ân là chỉ số truyện dùng cho đường tiếp viện; không đồng nhất với mọi thiện cảm `hao_cam_*` của hệ quan hệ.

Khi save cũ thiếu năm biến → bổ sung mặc định. Khi đọc số hữu hạn → cắt phần lẻ và kẹp khoảng; khi cập nhật bằng hiệu ứng → cộng `delta` rồi kẹp khoảng. Mặc định là điểm bắt đầu, không lấy 50 làm mốc phục hồi sau mọi lựa chọn.

### Cờ có nghĩa bool và cầu nối số

| Khóa runtime | Ý nghĩa được biên tập |
| --- | --- |
| `ng_dai_hoi_thang`, `ng_dai_hoi_thua` | Kết quả nhánh truyện Đại Hội Lạc Hà |
| `ng_tieu_hon` | Đã giữ phần hồn Tiêu Ngọc |
| `ng_duong_hon` | Đã hoàn tất bước dưỡng hồn ở Thương Khung |
| `ng_ma_anh`, `ng_thanh_lien` | Dấu kết anh được ghi trong tuyến Tâm Ma |
| `ng_da_tay_ma`, `ng_co_phap_do` | Đã Đoạn Ma, hoặc còn giữ pháp đồ để đối chiếu |
| `ng_han_lien` | Đã mang Hàn Liên về sau Thần Mộ |
| `ng_tieu_tinh` | Tiêu Ngọc đã tỉnh trong tuyến hồi sinh |
| `ng_hoi_sinh_xong` | Đã khép chương trở về |

Khi biên tập/xuất dữ liệu → mười một cờ có ID `g.<ng_key>` và kiểu `bool`. Khi lưu runtime → dùng `chain.vars.<ng_key>` dạng số 0 hoặc 1, kẹp 0–1; vắng mặt có nghĩa false, điều kiện `flag` nhận true khi giá trị ≥1. Không đổi tất cả biến số cũ thành bool; không đưa khóa có dấu chấm trực tiếp vào `chain.vars`.

Khi xuất lịch sử lựa chọn → enum có ID `<canonical_quest_id>.<stage_id>_pick`, giá trị thuộc A/B/C thực có của stage, nối tới `chain.picks.<stage_id>`. Khi xuất hoàn tất → `<canonical_quest_id>.completed` nối tới `chain.done.<runtime_id>`. Các tên `.started`/`.failed` không được xem là trường đã triển khai chỉ vì có trong quy ước tác giả.

### Ngữ nghĩa điều kiện và hiệu ứng

Runtime dùng cây điều kiện có cấu trúc: `all`, `any`, `not`, `never`, `done`, `realm`, `var` với `min/max`, `compare`, `flag`, `pick`. `compare.op` nhận `gt/gte/lt/lte/eq`; min/max là bao gồm biên. Điều kiện không nhận dạng trả false; không có điều kiện nghĩa là true.

Ví dụ đặc tả, không phải lời thoại:

```json
{
  "all": [
    { "var": "ng_dao_tam", "max": 49 },
    { "compare": { "left": "ng_sat_phat", "op": "gt", "right": "ng_an_nhan" } }
  ]
}
```

Khi đánh giá một lựa chọn → lọc tất cả `fx.when` trên cùng trạng thái **trước mọi hiệu ứng**, rồi mới áp dụng những delta hợp lệ. Không để delta Đạo Tâm của hiệu ứng trước đổi kết quả điều kiện Ma Anh của hiệu ứng sau trong cùng lựa chọn.

Khi xuất sang YAML → exporter viết thêm biểu thức dễ đọc bằng `and/or/not`, `stat.*`, `g.*`, `.completed` và enum lựa chọn; dữ liệu giữ cả `runtimeCondition` hoặc hiệu ứng runtime gốc để đối chiếu. Chuỗi này là đặc tả, game không `eval`, không dịch ngược hoặc chạy JavaScript từ biểu thức.

Khi tìm giá trị `var/compare` → ưu tiên thiện cảm được hệ quan hệ cung cấp nếu đó là khóa quan hệ, rồi biến chain, mặc định canon và cuối cùng 0. Khi kiểm `flag` → đọc biến số chain. Không suy ra hỗ trợ mọi biến `item.*`, `world.*` hoặc lời hứa từ mẫu biểu thức tổng quát của skill; điều kiện thực chỉ có các dạng nêu trên.

## 7. Stage, lựa chọn, callback và thứ tự ký ức

| Trường runtime | Vai trò |
| --- | --- |
| `QUESTS[id]` | Tên, tóm tắt, `kind`, `canonicalId`, realm, zone, loc, order, when, reward, first, danh sách stage |
| `STAGES[id]` | Quest chủ, place, bg, dialogueId, lines, choices, recalls nếu có |
| `lines[]` / `react[]` | Dòng `{ id, who, text }`; runtime dùng `player`, bản xuất đổi thành `{player_name}` |
| `choices[]` | `{ id, text, goto, react, fx, callback }`; mỗi stage hiện có 2–3 lựa chọn, đều mở |
| `fx[]` | `{ key, delta, when? }`; delta số, điều kiện cây dữ liệu tùy chọn |
| `recalls[]` | `{ id, when, lines }`; ký ức theo điều kiện được đặt trước các dòng cơ sở |

Khi hiển thị stage → lấy **recall đầu tiên** thỏa điều kiện rồi nối với dòng cơ sở. Không cộng tất cả recall cùng đúng. Khi không recall nào đúng → vẫn có dòng cơ sở; bản xuất biểu diễn đường này bằng variant `default: true`. Đặt việc gây tổn thương trước ký ức thân thiết để một kỷ niệm tốt không che việc cần đối diện.

Khi người chơi chọn → phản ứng đầu tiên là callback tức thời có ID, thể hiện việc đã xảy ra. Bản xuất có bảng callback cho enum lựa chọn và các cờ canon được tác động; `status = written`, `timing = immediate`, cùng điều kiện khi cần. Recall về sau là lớp ghi nhớ thêm, không thay cho phản ứng tức thời.

Khi callback nói đã đóng kho, giao thư hoặc giữ bản ghi → phản ứng phải dựng việc đó cụ thể. Khi chỉ có cờ truyện → không hứa vật phẩm hoặc lệnh chiến đấu chưa tồn tại. Cờ `completed` xác nhận kết thúc quest, không bảo đảm mọi nhánh phụ và mọi quan hệ đều tốt đẹp.

## 8. Bảo toàn save và xem lại truyện

| Tình huống | Khi … → … |
| --- | --- |
| Quest cũ đã xong | Khi `chain.done[old_id] === true` và ID vẫn tồn tại → giữ done, không tự mở lại cảnh hoặc phát thưởng lần nữa. |
| Quest đang dở | Khi `chain.at[old_id]` trỏ stage thuộc quest → giữ đúng stage; nếu quest đã done → bỏ con trỏ active. |
| Lựa chọn cũ | Khi stage và option còn hợp lệ → giữ `chain.picks`; không đổi B thành một hành động cơ bản khác để ép canon. |
| Biến truyện | Khi khóa hợp lệ và số hữu hạn → giữ mọi biến `KNOWN_VARS` của dữ liệu, cộng tối đa 80 biến legacy chưa biết; không cắt tất cả biến ở phần tử thứ 80. Nội dung hiện có hơn 80 biến, gồm cờ hồi sinh cuối. |
| Dữ liệu hỏng | Khi quest/stage/choice không tồn tại, khóa không khớp `[a-z0-9_]` dài 2–48 hoặc giá trị không phải số hữu hạn → không nhận phần đó. Chỉ số được cắt phần lẻ/kẹp khoảng, cờ canon kẹp 0–1. |
| Người đã vượt chương mới | Khi save cũ đã xong q6 → điều kiện Vạn Tông đọc done q6, không ép phát lại Phá trận. Khi đã xong q7 và đủ Hóa Thần → có thể mở chương hồi sinh dù thiếu các chương/cờ được thêm sau. Không tự giả lập các lựa chọn quá khứ còn thiếu. |
| Active cũ sau thay cổng | Khi con trỏ active còn hợp lệ → được kể hết, kể cả cổng nhận mới nay yêu cầu một chương bổ sung. Điều này bảo toàn tiến trình, không phải đường bỏ cổng cho save mới. |
| Lệnh lặp hoặc sai | Khi đã done, sai zone, sai stage hoặc option không tồn tại → từ chối, không áp dụng hiệu ứng và không thưởng. Khi đi tới cuối lần đầu → ghi done và trả thưởng quest một lần. |

Khi xem lại một quest đã xong → `chainReplay` tạo bản sao chain đã normalize, xóa lựa chọn của riêng quest ấy trong bản sao và bắt đầu từ stage đầu. Khi chọn một nhánh xem lại → chỉ sửa biến/lựa chọn của bản sao; hiệu ứng linh thạch bị bỏ qua, không gọi `questChoose`, không ghi log thưởng và không lưu lựa chọn mới vào nhân vật.

Điều kiện xem lại bắt đầu từ trạng thái nhân vật hiện tại được sao chép; đây không phải snapshot đầy đủ của ngày từng làm quest. Recall liên quest và chỉ số có thể khác lần chơi đầu. Khi rời phiên xem lại → lịch sử thật, thưởng và tiến trình vẫn giữ nguyên.

## 9. Nguồn biên tập, sinh dữ liệu và xuất bản

| Nguồn / công cụ | Trách nhiệm |
| --- | --- |
| `docs/thiet_ke_cot_truyen_tu_tien.md` | Ý đồ truyện và nhân vật canon, được thích nghi theo các hợp đồng trong bible này |
| `asset-sources/story/quest-prose.cjs` | Văn bản cơ sở của quest, metadata địa điểm và tin đồn hỗ trợ |
| `asset-sources/story/quest-expansion.cjs` | Nhánh, stage bổ sung và recall của đồ thị tương thích |
| `asset-sources/story/canonical-main.cjs` | Ghi đè canon chính cuối cùng, thêm bốn chương, cổng mở và chỉ số/cờ mới |
| `tools/build-quest-chain.cjs` | Áp dụng prose → expansion → metadata → canonical, cấp ID dòng/callback, audit đồ thị và ghi bản sinh |
| `data/quest-chain.js` | Artifact runtime đã sinh; game không đọc trực tiếp các nguồn `asset-sources` |
| `engine/rules/quest-chain.js` | Luật trạng thái, điều kiện, chuẩn hóa save, xử lý lựa chọn và xem lại |
| `data/opening-story.js`, `data/origin-story.js`, `data/story.js`, `data/social.js`, `data/relations.js` | Các lớp mở đầu, sử ký, ambient và quan hệ ngoài đồ thị quest |
| `tools/export-story.cjs` | Đọc dữ liệu game để sinh bản đọc và bản dữ liệu biên tập; không là importer sửa runtime |

Khi sửa nội dung → sửa nguồn tác giả phù hợp, không sửa trực tiếp chuỗi JSON trong `data/quest-chain.js`. Lớp canonical áp dụng cuối nên việc sửa main ở nguồn prose cũ sẽ bị ghi đè; supporting vẫn nằm trong hai nguồn prose/expansion.

```bash
node tools/build-quest-chain.cjs --prose-only
node tools/export-story.cjs
```

`--prose-only` dùng đồ thị runtime hiện có làm nền rồi áp dụng các lớp tác giả; tên cờ này không có nghĩa chỉ thay chữ, vì nguồn canonical còn thêm chương và cổng mở. Chế độ nhập gốc nhận ba JSON quest/hội thoại, chỉ mục và dữ liệu game, cùng JSON mở rộng tùy chọn làm đối số thứ tư. Chỉ dùng lại khi có đủ nguồn nhập và kiểm tra phần điều kiện bị bỏ qua, không coi đó là đường biên tập thông thường.

Khi xuất → ghi `docs/story/kich_ban_hoi_thoai_hu_gioi.md` và `docs/story/hoi_thoai_hu_gioi.yaml`. File `.yaml` là JSON hợp lệ theo YAML 1.2, không cần parser YAML ngoài cho bản sinh. Bản đọc chỉ giữ cảnh, chỉ dẫn dựng, thoại, lựa chọn và phản ứng; dữ liệu riêng giữ điều kiện, cờ, hiệu ứng, thưởng, variants và bảng callback. Việc chạy exporter không thay save hoặc trao thưởng.

## 10. Đại Hội: nội dung runtime và hệ chiến đấu đang đặc tả

Khi chơi chương Đại Hội hiện tại → kết quả được xác định bằng nhánh hội thoại trong quest q4, có đường thắng, nhận thua, lời gọi lại và nhánh cứu vãn. `CANON.scope = quest-dialogue`, `CANON.congressRuntime = false` nói rõ chưa có bộ máy lôi đài Đại Hội riêng.

[Đặc tả Đại Hội Tông Môn](../dai_hoi_tong_mon.md) và [kịch bản Đại Hội](../kich_ban_dai_hoi_tong_mon.md) là hợp đồng cho lớp chiến đấu về sau. Máy trạng thái, HP ảo an toàn, tín hiệu đọc chiêu, bảng đấu, sổ thưởng tuần, record sự kiện và các gói thưởng trong đó chưa trở thành runtime chỉ nhờ đã viết tài liệu.

Khi q4 hoàn tất → tiếp tục dùng thưởng quest hiện có là 250 linh thạch, phát một lần; không phát gói thưởng sự kiện thiết kế. Khi hoạt cảnh minh họa được dùng → nó không biến lựa chọn truyện thành kết quả PvP hoặc trận chiến tương tác đã được mô phỏng. Huyết Sát Lâm trong nhánh cứu vãn là cảnh truyện, không gắn nhầm vào một dungeon Nguyên Anh đang có.

Đợt nội dung này không yêu cầu sửa cân bằng combat, linh căn, thể chất, cảnh giới, item hoặc kinh tế để chạy chính tuyến. Muốn triển khai lớp lôi đài → dùng tiêu chí riêng trong đặc tả Đại Hội, giữ ranh giới với save và thưởng quest.

## 11. Nghiệm thu và lệnh kiểm tra

Các lệnh dưới đây là checklist tái kiểm tra, không phải tuyên bố toàn bộ suite đã qua:

```bash
node --check asset-sources/story/quest-prose.cjs
node --check asset-sources/story/quest-expansion.cjs
node --check asset-sources/story/canonical-main.cjs
node tools/build-quest-chain.cjs --prose-only
node tools/export-story.cjs
python3 /home/daivan/.codex/skills/tutien-quest-dialogue/scripts/lint_script.py docs/story/kich_ban_hoi_thoai_hu_gioi.md --scenes
python3 docs/story/evidence/template-2026-12-07/validate-native.py docs/story/hoi_thoai_hu_gioi.yaml --self-test
node --test tests/narrative-main.test.cjs tests/quest-chain.test.cjs tests/story-expansion.test.cjs tests/story-canon.test.cjs tests/story-scenes.test.cjs tests/opening-story.test.cjs tests/origin-story.test.cjs tests/social-narrative.test.cjs tests/adventures-narrative.test.cjs
node tools/story-audit.cjs --runs 500
git diff --check
```

Khi nghiệm thu đồ thị → xác nhận 47 quest/112 stage/289 lựa chọn/22 recall/513 terminal paths, không vòng lặp, không stage mồ côi, đúng chủ quest và zone, có đường kết thúc, mọi dòng có ID duy nhất và callback trỏ tới dòng thực có. Số đường đồ thị không thay cho kiểm chứng điều kiện trên state.

Khi nghiệm thu hành vi → kiểm q4 thua vẫn đi tiếp và HP thật không bị cưỡng sửa; q5 tại biên 59/60 có hai đường thoát; Tâm Ma xét điều kiện trước delta ở biên 49/50; cả ba nhánh vật chủ q6 kể hết, hồ sơ vắng mặt phản ánh người đã chết; q7 cần Hóa Thần thật với save mới; hồi sinh có quyền lựa chọn của Tiêu Ngọc; save cũ còn done/at/picks/cờ cuối; xem lại không đổi save, linh thạch hoặc thưởng.

Khi nghiệm thu lời ngoài quest → kiểm mở đầu ở cả hai giới, các đạo lộ và ba tông; chủ đề quan hệ không nhận đã cứu người trước khi biến cố xảy ra; người đã chết/vắng mặt không tiếp khách; chỉ dẫn nút bấm vẫn đúng hành động UI. Kiểm tra trên trình duyệt phải xác nhận cảnh, lựa chọn, phản ứng, trở lại cảnh đang dở và phiên xem lại.

Kết quả validator native mới nhất ngày 08-12-2026: `validate-native.py --self-test` exit 0 với 47 quest, 272 cảnh, 1.242 dòng, 313 lựa chọn, 319 callback; 123 cờ được đặt/đọc và cả tám fixture âm đều bị bắt. Ghi nhận này áp dụng cho bản xuất hiện hành; đoạn kiểm tra ngày 07-12 bên dưới được giữ như lịch sử của bản cũ. Validator tổng quát của skill vẫn không tương thích tên trường và cấu trúc schema dự án, nên không dùng làm tiêu chí pass.

Bản cuối ngày 07-12-2026: 90/90 kiểm thử liên quan, audit 500 lượt phủ 513/513 đường và 289/289 lựa chọn, typecheck, build CI và hai bộ sinh `--check` qua. Validator schema gốc có 0 lỗi/0 cảnh báo, tám fixture âm đều được phát hiện. Validator tổng quát của skill không tương thích tên trường và cấu trúc của schema dự án, trả 409 lỗi schema; không ghi nhận nó là đã qua. Xem chứng cứ và giới hạn ở [báo cáo cuối](bien_tap_theo_template_2026-12-07.md).

Lint bản đọc có 268 cảnh/684 lượt thoại; hai heuristic còn lại là 12.650 từ lời dẫn/chỉ dẫn so với 11.344 từ thoại, và 113 mục ambient/quan hệ độc lập không có lựa chọn. Không sửa intro cũ hoặc thêm nhánh giả để đạt tỷ lệ. Đại Hội có 17 cảnh/127 lượt thoại/43 lựa chọn, không heuristic. Rà xưng hô không còn CẦN SỬA; những mục XEM LẠI đã được giải thích trong báo cáo. Lượt văn cuối không chạy lại toàn suite hoặc Chromium, chưa phát hành production.
