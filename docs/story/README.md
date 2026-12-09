# Hư Giới — bộ hội thoại hoàn chỉnh

Chốt biên tập ngày **08/12/2026**, sau ba lượt: viết lại theo template, rà xưng hô, đọc lại mẫu rồi so giọng. Đây là mục lục chung của bộ đang dùng trong dự án.

Rà soát lại **Cảnh 1** ngày 08/12/2026 đã được triển khai: Pháp tu và Thể tu có lời dẫn riêng, người chơi có lựa chọn nhận tông môn hoặc tự lập làm tán tu, lời hẹn dưới gốc tùng có cảnh trả, và Linh Hồ nhận đúng thân phận tán tu. Xem [báo cáo chung](bien_tap_theo_template_2026-12-07.md#rà-soát-riêng-cảnh-1--07122026) và [thiết kế ba hướng](thiet_ke_hoi_thoai_hu_gioi.md#22-ba-hướng-mở-đầu--yêu-cầu-bổ-sung-ngày-07122026).

## Đọc và tra cứu

| Cần làm gì | Tài liệu chuẩn |
| --- | --- |
| Đọc toàn bộ hội thoại đang chạy | [Kịch bản Hư Giới](kich_ban_hoi_thoai_hu_gioi.md) |
| Tra ID, điều kiện, lựa chọn, cờ và callback | [Dữ liệu xuất](hoi_thoai_hu_gioi.yaml) — JSON hợp lệ theo YAML 1.2 |
| Tra canon đã thích nghi, giọng NPC, save và quy trình sửa | [Bible và đặc tả](thiet_ke_hoi_thoai_hu_gioi.md) |
| Xem đối chiếu template và kết quả kiểm tra | [Báo cáo biên tập cuối](bien_tap_theo_template_2026-12-07.md) |
| Đọc kịch bản Đại Hội chi tiết | [Kịch bản Đại Hội](../kich_ban_dai_hoi_tong_mon.md) |
| Tra luật lôi đài và phần còn cần triển khai | [Đặc tả Đại Hội](../dai_hoi_tong_mon.md) |

Bản xuất có **272 cảnh, 684 lượt thoại, 313 lựa chọn và 319 callback**; 1.242 dòng có ID còn gồm lời kể và loại dòng khác. Chuỗi quest có **47 nhiệm vụ: 11 chính, 17 phụ, 19 ẩn**. Kịch bản Đại Hội riêng có **17 cảnh, 127 lượt thoại và 43 lựa chọn**. Năm file UI phụ trợ được liệt kê trong bible và `scope.additionalCopySources` của dữ liệu xuất.

Chương Đại Hội hiện tại chạy bằng lựa chọn hội thoại q4. Bộ máy chiến đấu, bảng đấu tương tác và thưởng tuần trong đặc tả vẫn là phần cần triển khai; chúng không được coi là đã phát hành chỉ vì có kịch bản.

## Nguồn sửa nội dung

Sửa các nguồn trong [hướng dẫn biên tập](../../asset-sources/story/README.md), sau đó sinh lại:

```bash
node tools/build-quest-chain.cjs --prose-only
node tools/export-story.cjs
```

Hai bản xuất Markdown/YAML và `data/quest-chain.js` là sản phẩm sinh, không phải ba bản thảo để sửa độc lập. `canonical-main.cjs` là lớp chính tuyến áp dụng cuối; `quest-prose.cjs` và `quest-expansion.cjs` vẫn cần cho các tuyến phụ/ẩn.

[Thiết kế cốt truyện gốc](../thiet_ke_cot_truyen_tu_tien.md) giữ ý tưởng nhân vật và biến cố. Khi chi tiết bản gốc khác bản đang chạy, dùng hợp đồng thích nghi trong bible; không lấy thoại minh họa ở bản gốc để ghi đè bản hoàn chỉnh.

Lời dẫn intro tại `data/origin-story.js` giữ nguyên bản người dùng yêu cầu khôi phục từ commit `19cef1c`.

## Kiểm tra đã xác nhận

90/90 kiểm thử liên quan, audit 500 lượt phủ 513/513 đường, typecheck, build CI và kiểm đồng bộ hai bộ sinh đều qua. Rà xưng hô không còn mục CẦN SỬA. Bộ kiểm schema gốc không có lỗi/cảnh báo; khác biệt với validator tổng quát của skill và hai cảnh báo heuristic của lint được giải thích trong báo cáo cuối.

Tài liệu làm việc và báo cáo bị thay thế đã được gộp/dọn; danh mục và chứng cứ nằm trong [báo cáo cuối](bien_tap_theo_template_2026-12-07.md).

Rà lại ngày 08/12/2026 đã sinh lại bản xuất với 272 cảnh, 1.242 dòng có ID, 313 lựa chọn và 319 callback. Bốn test mở đầu/intro qua; lint kịch bản exit 0 (còn 3 cờ heuristic lượt dài). Quét xưng hô không còn mục CẦN SỬA trong nguồn đã chỉnh; validator tổng quát của skill vẫn không khớp schema canon và trả 413 lỗi trường, nên không dùng kết quả đó để thay thế native validator.
