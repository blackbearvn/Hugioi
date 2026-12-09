# Biên tập toàn bộ hội thoại theo template — 07/12/2026

Báo cáo cuối của [bộ hội thoại Hư Giới](README.md), thay báo cáo bàn giao cũ. Đã hoàn thành ba lượt theo thứ tự người dùng yêu cầu: đọc mẫu và viết lại; rà xưng hô; đọc lại mẫu rồi đối chiếu giọng. Nguồn sửa và hợp đồng canon nằm trong [bible](thiet_ke_hoi_thoai_hu_gioi.md) và [hướng dẫn nguồn](../../asset-sources/story/README.md).

## Phạm vi và điều giữ nguyên

- Viết lại 684/684 lượt thoại trong bản xuất runtime, 127/127 lượt thoại của kịch bản Đại Hội và lời phụ trợ trong năm file UI: `companion-brain`, `companion`, `novice-tour`, `onboarding`, `sect-trial`.
- Bản xuất cuối: 268 cảnh, 1.194 dòng có ID, 309 lựa chọn, 315 callback. Trong đó 684 là lượt nói, không phải toàn bộ lời kể. Chuỗi quest: 47 nhiệm vụ (11 chính, 17 phụ, 19 ẩn), 112 stage, 289 lựa chọn, 22 recall, 513 đường tới điểm kết thúc của từng quest.
- MC lai, tên `{player_name}`, không mặc định giới tính hoặc quan hệ yêu đương. Giữ ID, điều kiện, cờ, hiệu ứng, nhánh cứu vãn, thưởng và tương thích save. Lượt sửa văn không thêm cơ chế chiến đấu hay vật phẩm.
- Lời dẫn intro cũ tại `data/origin-story.js` khớp nguyên bản commit `19cef1c`. Không đổi lời kể này để vượt heuristic xưng hô hoặc tỷ lệ lời dẫn.
- Đại Hội có 17 cảnh, 127 lượt thoại, 43 lựa chọn ở mức thiết kế. Runtime q4 vẫn là lựa chọn hội thoại, thưởng một lần 250 linh thạch; bộ máy lôi đài, bảng đấu tương tác và ledger thưởng tuần chưa được triển khai.

## Ba lượt biên tập

### Lượt 1 — đọc mẫu và viết lại

Đã đọc mẫu Huyền Vi Tông: `/home/daivan/.codex/skills/tutien-quest-dialogue/assets/dialogue-template-xianxia.md` (473 dòng), đối chiếu references 01, 02, 08, 09 và thẻ cảnh của skill. Học nhịp đối đáp, cách hỏi vặn, hành động nhỏ và sự hóm hỉnh do tính cách; không lấy nhân vật, câu chữ hoặc tình tiết của mẫu.

Trước sửa, 684 lượt có 11.839 từ; nhiều người cùng giọng giải thích hồ sơ. Bản cuối có 11.344 từ, giảm 495 từ (4,18%); trung bình 17,31 → 16,58 từ/lượt. Con số này chỉ kiểm nhịp, không dùng làm mục tiêu để cắt mất thông tin.

Mỗi cảnh giữ vật cản, lựa chọn và trạng thái ra đã có. Cảnh tang, cứu người và khống chế huyết cổ ưu tiên vị trí, thao tác, người chịu trách nhiệm; không ép pha trò. Các cảnh gặp gỡ/quan hệ giữ tính độc lập, không biến thành một chuỗi bắt đọc.

### Lượt 2 — xưng hô

Đã sửa 22 chỗ theo quan hệ và ngữ cảnh, rồi quét hai bản xuất, kịch bản Đại Hội và năm file UI:

- MC gặp Tàng Phong xưng `vãn bối`, gọi `tiền bối`; không tự nhận một lễ bái sư chưa diễn ra. Nhờ Mạc Trường Canh chữa người cũng dùng vai vế này; đối đầu Cổ Hoàng vẫn được dùng `ta / ngươi`.
- Tô Vân Hân giữ `ta / đạo hữu`, kể cả bất đồng hoặc thân thiết; với Hoàng Phong Tử xưng `vãn bối`. Giữ trách nhiệm và vết rạn, không mặc định tha thứ.
- Linh Hồ thống nhất `bổn hồ / ngươi`. Khách dự Đại Hội dùng `tại hạ / đạo hữu`; trình việc với trưởng lão dùng `vãn bối`.
- Bỏ đại từ `mình` trong các lời nói/phản hồi cần sửa; thay cách nói hiện đại và chỉ dẫn đếm việc không đúng với danh sách thực.

Checkpoint sau lượt 2, trước lượt 3: [pass2-verification.json](evidence/template-2026-12-07/pass2-verification.json). Các bản chụp tạm trước đó đã bị dọn ngoài luồng; không dùng đường dẫn `/tmp` làm chứng cứ bàn giao.

### Lượt 3 — đọc lại mẫu, so giọng và tinh chỉnh

Sau khi chốt lượt 2, đã đọc lại đủ 473 dòng mẫu, rà toàn bộ bản xây lại và tinh chỉnh 11 chỗ. [Nhật ký trước/sau](evidence/template-2026-12-07/pass3-refinements.json) lưu các thay đổi cụ thể.

| Điểm của mẫu | Đối chiếu bản hoàn chỉnh |
| --- | --- |
| Lời đáp bắt sát câu trước | Ở Bách Thảo, MC đáp “Vậy lối nào xuống được?” vào việc Mặc Tiêu vừa thử lối đá; bớt diễn giải lại tình thế. |
| Câu hỏi làm lộ ý định | MC hỏi thẳng khả năng người hái không biết, hoặc kẻ giữ triện cho mượn; không tự kết luận thay người chơi. |
| Hóm do thể diện và việc nhỏ | Chấp sự bắt Diệp Lăng bỏ tay khỏi ô danh; Trần Bình bận phiếu xe, số trang và ngày công; Tiêu Ngọc giục ghi tên, không chép cả sổ. |
| Có lượt ngắn để đổi nhịp | Giữ các đáp gọn như “Vậy ta nhận.”, “Lúc ngươi mải xem thường ta.”, “Xong ta báo. Rồi đổi tay.” ở đúng hoàn cảnh. |
| Giọng riêng và giới hạn hiểu biết | Bình biết việc hàng; Mặc Tiêu biết đường thuốc/món nợ; Tô Mộc Thanh nói giới hạn chữa; Kiếm Vô Ngân giữ nhịp phối hợp. Không ai giải thích thay toàn bộ thế giới. |
| Chất ấm sau lời cằn nhằn | Việc trở về nhà, thay ca, trả áo và phần việc còn dang dở mang tình cảm; Tiêu Ngọc có quyền quyết định sau hồi sinh. |
| Thông tin hướng dẫn vẫn chính xác | Linh Hồ nói ngắn, đúng buff/thao tác; lời ghi danh không tạo vật phẩm mới, hướng dẫn tân thủ vẫn nói rõ giới hạn online. |

Nhịp đã gần mẫu hơn ở cách hỏi–đáp, sự cụ thể và nét hóm; cảnh mất mát vẫn giữ sắc thái riêng của Hư Giới. Tiêu Ngọc giảm từ khoảng 20,3 xuống 17,72 từ/lượt, tỷ lệ lượt kết thúc bằng dấu hỏi từ 2% lên 8%; Trần Bình từ khoảng 16,9 xuống 16,04 từ/lượt, có một lượt kết thúc bằng câu hỏi trong 23 lượt. Đây là dấu hiệu bổ trợ, không phải điểm chấm chất lượng hay yêu cầu mọi NPC phải nói giống nhau.

## Kiểm tra bản cuối

| Kiểm tra | Kết quả đã có chứng cứ |
| --- | --- |
| 15 file kiểm thử liên quan | 90/90 qua, không lỗi hoặc bỏ qua; [tổng hợp](evidence/template-2026-12-07/tests.json) |
| Audit engine 500 lượt | Qua 47 quest/112 stage; phủ 513/513 đường, 289/289 lựa chọn; 30.500 lần hoàn thành, 70.500 lệnh và 70.500 lần lưu/mở lại; [JSON](evidence/template-2026-12-07/final-story-audit.json) |
| Hai bộ sinh `--check` | Đồng bộ nguồn, runtime và hai bản xuất |
| Cấu trúc trước/sau lượt 3 | SHA-256 bằng nhau khi bỏ riêng `lines[].text`; không đổi phần cấu trúc của bản xuất |
| Intro nguyên bản | `git diff --exit-code 19cef1c -- data/origin-story.js` trả 0 |
| Cú pháp JS | 18 file qua |
| Typecheck | Qua |
| Build Vite CI | Qua bằng cấu hình giả lập local; không gửi yêu cầu production |
| Schema gốc | 0 lỗi, 0 cảnh báo; 123 cờ gán/123 cờ đọc; tám fixture sai đều bị phát hiện |
| Xưng hô | Tám lượt quét bản cuối, không còn CẦN SỬA; các mục XEM LẠI được giải thích dưới đây |
| Lint bản đọc / Đại Hội | Runtime: 268 cảnh, 684 lượt nói, hai heuristic; Đại Hội: 17 cảnh, 127 lượt nói, 43 lựa chọn, không heuristic |

[Tổng hợp cuối](evidence/template-2026-12-07/final-verification.json), [lệnh và exit code](evidence/template-2026-12-07/final-checks.json), [kết quả schema gốc](evidence/template-2026-12-07/final-native-validation.json) và các log trong cùng thư mục là chứng cứ bền. Các kiểm tra hành vi bao gồm cổng cảnh giới thật, biên cứu viện/Tâm Ma, nhánh cứu–giết–cách ly, q4 thua không ép HP thật, save cũ, nhận thưởng một lần và xem lại không đổi tiến trình.

### Mục cần hiểu đúng

**Đã rà xưng hô bằng script: không còn lỗi CẦN SỬA.** Hai bản xuất trả mã 3 vì `mang trong mình chí lớn` ở lời kể intro cũ và danh từ `bạn đồng hành` trong lời Vũ Tiểu Thanh. `companion.js` cũng có danh từ đó trong chú thích. Đã đọc từng ngữ cảnh; không dùng tùy chọn cho phép đại từ hiện đại. Năm nguồn còn lại trả 0. Mã 3 là yêu cầu đọc lại, không phải đã phát hiện một đại từ sai còn bỏ qua.

Lint tính cả sử ký/lời kể thành chỉ dẫn, nên báo 12.650 từ dựng so với 11.344 từ thoại; 113 mục ambient/quan hệ cuối không có lựa chọn là các cảnh độc lập. Không thêm thoại hoặc nhánh giả để sửa tỷ lệ. Số lựa chọn chính thức lấy từ dữ liệu có cấu trúc, không lấy tổng heuristic Markdown.

Validator tổng quát của skill **không tương thích schema xuất hiện có**: nó đòi `quests[].type/name`, `dialogues[].nodes`, `callbacks[].line_id`, trong khi schema dự án dùng `kind/title`, `scenes` và `callbacks[].line`. Lần chạy thực trả 409 báo lỗi trường/schema; không được ghi là 0 lỗi. [Log đầy đủ](evidence/template-2026-12-07/schema-mismatch-generic-validator.txt) được giữ. Bộ [validate-native.py](evidence/template-2026-12-07/validate-native.py) kiểm trực tiếp schema dự án, ID, cờ/enum, default, lựa chọn mở, phản ứng, quyền sở hữu quest, liên kết/đồ thị và callback; tám fixture âm kiểm thiếu default, phản ứng, callback, đích, nhảy chéo quest, vòng lặp, khóa hết lựa chọn, enum sai. Engine test và audit kiểm hành vi riêng. Không đổi schema runtime chỉ để khớp validator ngoài dự án.

Build còn cảnh báo CommonJS tại `client/assets/item-index.js` và chunk trên 500 kB. Lượt biên tập cuối không chạy lại toàn bộ suite của workspace hay trình duyệt; kết quả 90/90 là nhóm liên quan. Báo cáo tích hợp trước từng ghi 14 tình huống Chromium local và hai lỗi tài liệu ở toàn suite, nhưng chứng cứ `/tmp` đã mất và workspace có luồng sửa khác; không dùng các con số lịch sử đó làm kết quả mới hoặc kết luận production.

## Dọn dẹp và thống nhất

Điểm vào duy nhất để chọn đúng tài liệu là [README của bộ hội thoại](README.md). Bản đọc, dữ liệu xuất, bible, đặc tả và kịch bản Đại Hội có chức năng riêng, không phải các phiên bản cạnh tranh. Ba lớp nguồn `.cjs` đều còn được bộ sinh sử dụng; thiết kế cốt truyện gốc giữ làm tham chiếu ý tưởng, có chỉ dẫn sang canon đang chạy.

Đã gộp thông tin còn cần và bỏ bốn tài liệu lỗi thời:

- `docs/story/kiem_tra_hoi_thoai_2026-12-07.md`: thay bằng báo cáo này; sửa cả nhận định validator cũ.
- `docs/story/the_canh_bien_tap_template.md`: thẻ làm việc đã hoàn thành; nguyên tắc giữ giọng được đưa vào bible, nội dung cảnh nằm trong bản đọc.
- `docs/superpowers/plans/2026-12-07-hoi-thoai-dai-hoi.md`: kế hoạch đã thực hiện, hợp đồng còn hiệu lực nằm trong bible/đặc tả.
- `asset-sources/story/review-report.json`: audit cũ 43 quest bị thay bởi audit cuối 47 quest.

Checkpoint lượt 2 đổi tên thành `pass2-verification.json` để rõ phạm vi. Bỏ ba log chẩn đoán lỗi đã được kết quả qua thay thế và 19 log rỗng; lệnh, exit code và việc stdout rỗng vẫn được giữ trong JSON. Giữ log quét lượt 2 để chứng minh thứ tự, log cuối, fixture validator và nhật ký 11 tinh chỉnh. [Biên bản dọn](evidence/template-2026-12-07/cleanup.json) ghi danh mục, kiểm liên kết và hash bảo vệ 18 file nội dung/runtime. Việc dọn không phát sinh thay đổi vào 18 file này.

## Lệnh tái kiểm tra

Chạy từ gốc repo; script skill nằm ngoài repo, không có thư mục `scripts/` nội bộ cho các lệnh này:

```bash
node tools/build-quest-chain.cjs --prose-only --check
node tools/export-story.cjs --check
python3 /home/daivan/.codex/skills/tutien-quest-dialogue/scripts/lint_script.py docs/story/kich_ban_hoi_thoai_hu_gioi.md --scenes
python3 /home/daivan/.codex/skills/tutien-quest-dialogue/scripts/lint_script.py docs/kich_ban_dai_hoi_tong_mon.md --scenes
python3 /home/daivan/.codex/skills/tutien-quest-dialogue/scripts/scan_pronouns.py docs/story/kich_ban_hoi_thoai_hu_gioi.md
python3 docs/story/evidence/template-2026-12-07/validate-native.py docs/story/hoi_thoai_hu_gioi.yaml --self-test
node tools/story-audit.cjs --runs 500
npm run typecheck
env VITE_SUPABASE_URL=https://ci.supabase.co \
  VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_hugioi_ci_fixture_0000000000000000 \
  VITE_HCAPTCHA_SITEKEY=00000000-0000-0000-0000-000000000000 \
  node node_modules/vite/bin/vite.js build --mode ci
git diff --check
```

Khi sửa nguồn → sinh lại runtime và hai bản xuất bằng quy trình ở hướng dẫn nguồn, rồi kiểm từng file đã đổi. Chạy kiểm tra tuần tự, tránh tải nặng song song trên máy có tiền sử quá nhiệt. Không triển khai production trong phạm vi bàn giao này.

## Rà soát riêng Cảnh 1 — 07/12/2026

Lượt rà thứ hai của `dlg_opening_road`, cập nhật sau phản hồi “Này là game tu tiên !!!”. Đã đọc lại toàn cảnh và đoạn mở đầu template, kiểm chứng ba nhận xét trước, đối chiếu lời dẫn xuất thân cùng luồng chọn đạo lộ/khảo hạch, rồi cập nhật yêu cầu hai hướng nhập đạo riêng và một hướng tán tu. Sáu file nguồn và bản xuất được bảo vệ vẫn khớp hash của lượt trước. Phạm vi lần này là đánh giá; chưa sửa hội thoại chạy hoặc intro cũ.

**Đính chính tiêu chuẩn:** kết luận trước đã nới tay khi viện giọng dân dã để giữ cách gọi thân nhân. Chuẩn của dự án là cổ phong tu tiên theo template. Hai chỗ `cha mẹ` trong cảnh cần biên tập thành `phụ mẫu` hoặc `song thân` tùy câu; cách Tiêu Ngọc nhắc thân nhân MC cũng cần đồng bộ theo quan hệ. Đây là quyết định về giọng của dự án, khác với việc khẳng định các từ đó luôn sai trong mọi tác phẩm. Không dùng kết quả không có đại từ hiện đại bắt buộc sửa để kết luận cảnh đã đạt giọng.

### Những điểm nên giữ

- Xuất thân hàn môn, nợ của song thân, mong được học đạo và tình bạn cũ tạo được động cơ cụ thể cho MC. Lời dẫn xuất thân đã khôi phục không mâu thuẫn với nền gia đình này.
- Chiếc bánh lành và tay nải có thể giữ làm chi tiết biểu hiện tình thân. Cần đặt chúng phục vụ tâm thế trước khảo hạch và cơ hội bước vào đường tu hành.
- Tiêu Ngọc nói nhanh, thẳng, có phần việc riêng. Cặp `ta / ngươi` và một lần trêu bằng `đạo hữu` hợp quan hệ; chưa có căn cứ buộc hai người xưng huynh–muội hoặc xác lập tình cảm.
- Cảnh dẫn tuyến tính không bắt buộc có lựa chọn. Giữ ID, mốc truyện và quyền chọn tông/đạo lộ của người chơi.

### Bảng chẩn đoán sau lượt rà thứ hai

P0/P1/P2 là thứ tự biên tập theo skill. P0 nội dung dưới đây là lời hứa truyện chưa được trả, không phải lỗi chặn game.

| Ưu tiên | Bằng chứng | Kết luận và hướng xử lý |
| --- | --- | --- |
| P0 nội dung — lời hẹn chưa được trả | `opening.road.l14/l16`, [nguồn dòng 43–45](../../data/opening-story.js#L43); thứ tự phát tại [opening.js dòng 53–59](../../client/ui/opening.js#L53); chính tuyến đầu tại [canonical-main.cjs dòng 29–33](../../asset-sources/story/canonical-main.cjs#L29) | Giữ nhận xét trước: hẹn gốc tùng ngay sau khảo hạch, nhắc hai lần, nhưng chưa xác định được cảnh trả hẹn hoặc lời giải thích. Luồng mở đầu chuyển sang môn bài/Linh Hồ; chính tuyến gặp Tiêu Ngọc ở cầu Bách Thảo. Lần nhắc hai gốc tùng ở Cảnh 128 là chuyện biển chỉ đường với Trần Minh, không trả hẹn này. Cần dàn dựng cuộc gặp hoặc giải thích việc lỡ hẹn, hoặc sửa thời điểm lời hẹn. Không có lựa chọn/cờ hẹn tương ứng để gọi đây là lỗi callback máy. |
| P1 — ngữ cảnh đạo lộ chưa khớp | `opening.road.l10/l17`, [nguồn dòng 39–46](../../data/opening-story.js#L39); hồ sơ đã chọn đạo lộ tại [boot.js dòng 531–567](../../client/ui/boot.js#L531); [sect-trial.js dòng 40–42](../../client/ui/sect-trial.js#L40) | Phát hiện thêm: cả Pháp tu và Thể tu đều nhận câu đo linh căn và đứng trước bia đá, trong khi phép thử Thể tu thực tế kiểm khí huyết/cốt cách trên đài. Giao diện chưa truyền đạo lộ vào cảnh mở; hàm dựng dùng cùng ROAD_LINES. Theo yêu cầu bổ sung, phải thiết kế riêng hướng Pháp tu, hướng Thể tu và hướng tán tu; mỗi hướng khác mục tiêu, tình huống và điểm dẫn tiếp. Không dùng cách nói chung về căn cốt hoặc chỉ đổi thuật ngữ để coi là đã phân hướng. Câu chọn đường cũng cần làm rõ là chọn hướng học/tông bảo trợ sau khảo hạch, tránh kể như đạo lộ người chơi vừa chọn chưa tồn tại. Chưa sửa cơ chế hay khẳng định nhân vật Thể tu không thể có linh căn. |
| P1 — thiếu điểm vào riêng cho tán tu | [opening.js dòng 53–59](../../client/ui/opening.js#L53); [thiết kế ba hướng](thiet_ke_hoi_thoai_hu_gioi.md#22-ba-hướng-mở-đầu--yêu-cầu-bổ-sung-ngày-07122026) | Phát hiện theo yêu cầu mới: đoạn nhận môn bài chờ `s.sect.joined`; Linh Hồ lại chờ đoạn ấy được đánh dấu đã xem. Người không gia nhập tông chưa có đường vào cảnh Linh Hồ theo luồng này. Tán tu cần điểm rẽ chủ động, cảnh nhập thế và hướng dẫn riêng; giữ được Pháp tu/Thể tu đã chọn, không coi tán tu là đạo lộ thứ ba hoặc chỉ là trượt khảo hạch. Chưa kết luận toàn game bị chặn; bằng chứng ở đây chỉ xác nhận cổng phát cảnh mở đầu. |
| P2 — giọng chưa đạt chuẩn tu tiên của dự án | `opening.road.l01/l06/l07/l12/l13/l15`; đối chiếu template, Cảnh 1, các lượt 11–43 | Rút nhận định có thể giữ cách gọi thân nhân chỉ vì dân dã. Hai chỗ `cha mẹ` phải biên tập theo chuẩn đã chốt; đọc lại cả cách Tiêu Ngọc gọi song thân MC. Rộng hơn, đối đáp hiện nghiêng về bánh nguội, áo đẹp và giữ lượt. Trong mẫu, đan dược, trận pháp, môn quy và bổng lộc trực tiếp tạo thế hỏi–đáp, sức ép và tiếng cười. Với cảnh này, lấy nỗi lo tư chất, thân phận tạp dịch và cơ hội học đạo làm trục tung hứng; giữ tình bạn nhưng tăng sức nặng của kỳ khảo hạch. Thêm danh từ tu tiên đơn lẻ chưa đủ để chấm đạt giọng. |
| P2 — liên tục của đạo cụ | `opening.road.l05/l09/l14`, [nguồn dòng 34–43](../../data/opening-story.js#L34), nối `opening.fox.l18` tại [dòng 100](../../data/opening-story.js#L100) | Thu hẹp nhận xét trước: không cần kể từng miếng ăn. Điểm cần rõ là ai giữ phần bánh của ai, để câu Tiêu Ngọc giữ hộ nối được với nửa chiếc bánh trong túi MC mà Linh Hồ nhìn thấy. Lời đã làm rơi bữa sáng cũng chưa có hành động tương ứng; cần xác định là đã rơi hay chỉ cảnh báo. Chỉ cần một động tác/điều chỉnh câu đủ rõ, không thêm vật phẩm hoặc cơ chế. |
| P2 — câu trêu ghép chữ gượng | `opening.road.l04`, [nguồn dòng 33](../../data/opening-story.js#L33) | Giữ nhận xét biên tập về cụm “trèo hết chuyện cũ”. Thế vặn lại lời trêu có thể giữ, nhưng câu đáp cần tự nhiên với khẩu khí Tiêu Ngọc và tình huống sắp khảo hạch. Đây là đánh giá khi đọc đối đáp, không phải lỗi lint. |

### Yêu cầu thiết kế sau phản hồi

Đã ghi [ba hướng mở đầu trong bible](thiet_ke_hoi_thoai_hu_gioi.md#22-ba-hướng-mở-đầu--yêu-cầu-bổ-sung-ngày-07122026): Pháp tu lấy cơ hội học đạo và trắc linh làm sức ép; Thể tu có tình huống rèn/thử thân riêng; tán tu có lựa chọn tự lập, cảnh rời quảng trường và đường dẫn tiếp độc lập với môn bài. Phần thiết kế này đã được triển khai thành ba luồng thoại và callback trong lượt hoàn thiện ngày 08/12/2026.

### Kiểm tra và giới hạn bằng chứng

- Chạy mới `check_all.py` trên bản trích nguyên Cảnh 1: mã 3. Lint ghi nhận 1 cảnh, 13 lượt thoại, 228 từ thoại/102 từ dựng, không lỗi cứng; có 1 cảnh báo đọc ngữ cảnh trong lời MC về cách gọi song thân.
- Thành phần `scan_pronouns.py` ghi **0 CẦN SỬA / 2 XEM LẠI**: một ở lời dẫn `opening.road.l01`, một ở thoại `opening.road.l06`. Cả hai được quyết định cần chỉnh theo chuẩn cổ phong của dự án; chúng chưa được sửa trong runtime. Không ghi nhầm thành hai lỗi bắt buộc do script phát hiện. Kết quả này thay phần kết luận 0/0 của lượt rà trước; nhật ký cũ vẫn giữ làm lịch sử.
- Thăm dò trực tiếp hàm dựng cho 2 giới × 2 đạo lộ xác nhận 4 trường hợp có cùng hai câu chỉ phép đo linh căn/bia đá. Đây là kiểm tra nguồn nhẹ, chưa phải playtest trình duyệt; đã đọc đối chiếu giao diện gọi cảnh và phép thử Thể tu.
- Cấu trúc đã xác nhận ở lượt trước vẫn còn: 17 ID dòng phân biệt, biến thể mặc định có `default: true`, điều kiện `true`, không có lựa chọn/cờ mới. Hash sáu file nguồn/bản xuất không đổi.
- `node --test tests/opening-story.test.cjs` và `node tools/export-story.cjs --check` đã qua ở lượt rà trước, không chạy lại trong lượt hai vì nguồn không đổi. Bài kiểm mở đầu hiện có chỉ kiểm hai giới và còn khẳng định có cụm đo linh căn; nó chưa chứng minh ngữ cảnh Pháp–Thể đúng.
- Không sinh YAML mới, không chạy lại validator/build/toàn suite/trình duyệt. Kết quả lệnh mới, thăm dò đạo lộ, hash và đính chính giọng được bổ sung vào [scene1-review.json](evidence/template-2026-12-07/scene1-review.json).

Kết luận lượt hai ngày 07/12/2026: **Cảnh 1 chưa đạt chuẩn giọng tu tiên theo template.** Đây là kết luận lịch sử trước khi sửa; các điểm cần làm đã được chuyển thành nguồn chạy và bản xuất trong lượt 08/12/2026. Dùng một báo cáo chung, không tạo thêm bản kịch bản cạnh tranh.

### Kết quả triển khai và rà lại lần cuối — 08/12/2026

- Pháp tu và Thể tu dùng hai bộ lời dẫn khác nhau: Pháp tu xoay quanh trắc linh căn, công pháp và Vấn Linh bia; Thể tu xoay quanh khí huyết, cốt cách và đài Thử Thể.
- Cả hai đạo lộ đều có cùng điểm rẽ rõ ràng: xin tông môn bảo trợ hoặc tự lập làm tán tu. Lựa chọn được lưu trong bản ghi mở đầu cục bộ để tải lại không phát nhầm cảnh; không thêm giá trị save mới.
- Lời hẹn gốc tùng đã có hai cảnh trả riêng. Tán tu gặp Tiêu Ngọc trước khi rời quảng trường; người nhận môn bài gặp nàng sau khi gia nhập. Linh Hồ có lời vào cảnh và việc đầu tiên theo đúng thân phận.
- `data/origin-story.js` vẫn khớp bản intro cũ được yêu cầu khôi phục; không sửa cơ chế bỏ qua intro.
- Đã sinh lại `data/quest-chain.js`, `docs/story/kich_ban_hoi_thoai_hu_gioi.md` và `docs/story/hoi_thoai_hu_gioi.yaml` từ nguồn; không tạo bản thoại cạnh tranh.

Kết luận rà lại: **Cảnh 1 đã đạt hợp đồng nội dung hiện hành** về ba hướng, callback lời hẹn, xưng hô cổ phong và điểm nối tán tu. Các mục `XEM LẠI` còn lại trong bản quét toàn bộ là danh từ hoặc câu thoại cũ ngoài phạm vi Cảnh 1; không có mục `CẦN SỬA` trong nguồn mở đầu/runtime.

Kiểm tra chốt ngày 08/12: bốn file test liên quan đến mở đầu/intro exit 0; export `--check` exit 0 với 272 cảnh, 1.242 dòng, 313 lựa chọn và 319 callback; `lint_script.py` exit 0 với 272 cảnh/724 lượt thoại và ba cờ heuristic lượt dài. `check_all.py` và `scan_pronouns.py` còn mã 3 vì mục `XEM LẠI` là danh từ hoặc cách dùng phản thân đã đọc ngữ cảnh; không còn `CẦN SỬA` trong nguồn đã chỉnh. Validator native của schema canon (`validate-native.py --self-test`) exit 0 với 47 quest, 272 cảnh, 1.242 dòng, 313 lựa chọn, 319 callback; 123 cờ đặt/đọc và bắt đủ 8 fixture âm. `validate_data.py` tổng quát trả 413 lỗi do tên trường/schema callback không khớp exporter canon, đã ghi rõ trong evidence và không được coi là kiểm tra pass.
