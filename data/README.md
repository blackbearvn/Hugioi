# data/

Dữ liệu thiết kế và mô hình cân bằng. Thuần dữ liệu và hàm số học, không có state, không đụng DOM/mạng; chạy trong Node và trình duyệt.

| File | Nội dung |
|---|---|
| `balance.js` | Bảng hằng số cân bằng (cảnh giới, hệ số, tiền tệ, đan, bảng giá). |
| `body.js` | Thể tu V1: 9 đại cảnh giới × 3 tiểu cảnh giới, hai lần thăng giới, 108 khiếu huyệt, thọ nguyên riêng và bảng thất bại. |
| `formulas.js` | Mô hình số học `F` (tu vi cần, tốc độ tu, sát thương, xác suất đột phá, thọ nguyên, giá…). Phụ thuộc `balance.js`. |
| `items.js` | Danh mục vật phẩm gốc. |
| `schema.js` | Nguồn cấu hình tập trung: `EFFECTS`, `GRADES` (14 bậc phẩm chất cũ cho đan), `RARITIES` (8 bậc độ hiếm cũ), `RANKS` (7 cấp bậc), `QUALITIES` (5 phẩm chất), `TAGS`; hàm suy ra `rank`, `quality`, `grade`, tag và ngưỡng quay phẩm chất. |
| `item-taxonomy.js` | Sáu nhóm lớn và 30 nhóm công dụng; phân biệt hạt/quặng/giấy/tín vật bằng mã chuẩn, gợi ý đạo lộ/nghề và nguồn nhận từ luật thật. Catalog gắn `classification` vào mọi vật phẩm; client dùng cùng danh mục để lọc. |
| `design-raw.js` | Snapshot dữ liệu thiết kế (snapshot đã lưu; công cụ `tools/import-game-design.mjs` cũ hiện không còn). |
| `design.js` | Lớp ánh xạ từ snapshot thiết kế sang mã game. |
| `atlas-items.js` | 98 vật phẩm từ bốn atlas 5×5 (25 công pháp Thể tu, 25 pháp bảo Thể tu, 25 bí tịch luyện đan, 23 đan mới; 2 đan trùng tên dùng mã cũ), công thức rèn và 81 linh thảo từ atlas 9×9 (`HERB-081`–`HERB-161`). |
| `catalog.js` | Tra cứu vật phẩm hợp nhất (`item()`, `ITEMS`, `ZONES`…). |
| `roots.js` | Linh căn ngũ hành, Dị linh căn, Vô linh căn, Hỗn Độn. |
| `character.js` | Xuất thân, thiên phú, thiên mệnh, thành tựu, tạo tên. |
| `meridians.js` | 12 chính kinh, 8 kỳ kinh, hệ ngũ hành và tạp chất (hiện chỉ xem trước; luật trong engine chưa triển khai). |
| `social.js` | Tri kỷ, đạo hữu, đối thủ, giao du. |
| `adventures.js` | Bí cảnh, kỳ ngộ, tông môn, nhiệm vụ tông môn, thế mạnh ngũ hành. |
| `story.js` | hội thoại NPC; dữ liệu không tự cấp thưởng. |

Quy ước: file này không `require` bất cứ thứ gì ngoài `data/`.

Mọi chỉ số đối thủ, lôi kiếp và kinh tế suy ra từ `formulas.js`; không dùng HP/ATK/DEF tuyệt đối trong `design-raw.js`. Xem `docs/balance.md` và chạy `npm run balance` để kiểm tra mô hình.

`balance.js` giữ `DAN_TABLE` tĩnh vì `index.html` nạp `balance.js` trước `items.js`; `tests/data.test.cjs` so khớp tuyệt đối 60 dòng với `items.js` để không lệch.
