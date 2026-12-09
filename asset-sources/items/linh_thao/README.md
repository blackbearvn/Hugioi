# Atlas 81 linh thảo

Nguồn chủ dự án cung cấp trong `~/Downloads/`:

- `xianxia_herb_names_81.txt`: tên và tọa độ R1C1–R9C9, giữ nguyên tại thư mục này.
- `xianxia_herbs_atlas_9x9_128px.webp`: ảnh WebP lossless RGBA 1152×1152, 9×9 ô, mỗi ô 128×128.

Ảnh được chép nguyên byte vào `media/assets/items/linh_thao/chung_02.webp`, giữ màu và độ trong suốt gốc. Không cắt lại hay phóng lớn ảnh. Mã `HERB-081`–`HERB-161` lần lượt ứng với 81 ô trong TXT; các mã `HERB-001`–`HERB-080` và atlas cũ giữ nguyên.

Một số hình vượt nhẹ lưới 128px. `HU_ITEM_INDEX.rects` lưu 81 vùng cắt hiển thị theo biên alpha của từng cây (thành phần liên thông 8 hướng, alpha ≥ 8, thêm viền 1px). Mỗi cây có đúng một thành phần chính; các thành phần dưới 100px không dùng để xác định biên. Cách này lấy trọn tán/rễ và tránh nét thừa của hàng trước mà không sửa pixel nguồn. `slot`, `row`, `column` trong metadata vẫn là tọa độ logic của TXT.

Đã so sánh ảnh mới và cũ trên nền tối. Không có tên trùng sau khi chuẩn hóa dấu, chữ hoa/thường và đối chiếu cả `originalName`. Các hoa tím, sen và cây phát sáng có hình dáng gần nhau nhưng tên khác, nên giữ thành các loại riêng; không gán ảnh mới vào một mã cũ chỉ vì giống hình. Cả 81 tên mới dùng ảnh tương ứng của bộ mới.

## Mặc định tích hợp dữ liệu

TXT không quy định cảnh giới, tuổi dược, phẩm chất hay công thức chế tạo. `data/atlas-items.js` gán các giá trị mặc định dưới đây để dùng được với catalog hiện tại. Không thêm công thức đan hoặc hạt giống.

| Hàng | Nhãn nguồn (`atlasRarity`) | Tier | Tuổi dược mặc định |
| --- | --- | --- | --- |
| 1 | Phàm phẩm | 0 | 10 năm |
| 2 | Hạ phẩm | 1 | 100 năm |
| 3 | Trung phẩm | 2 | 500 năm |
| 4 | Thượng phẩm | 3 | 1.000 năm |
| 5 | Cực phẩm | 4 | 2.000 năm |
| 6 | Địa phẩm | 6 | 5.000 năm |
| 7 | Thiên phẩm | 8 | 10.000 năm |
| 8 | Tiên phẩm | 10 | 100.000 năm |
| 9 | Thần phẩm | 12 | 1.000.000 năm |

Phẩm chất mặc định là `sub: 0`. Catalog suy `rank`, `quality` và `grade` bằng schema chung. Chín nhãn nguồn được lưu riêng ở `atlasRarity`, không đưa vào thang tám bậc độ hiếm của game.

Tên, mã và tọa độ được đồng bộ trong `client/assets/item-index.js`, `media/assets/items/atlas.json` và bảng tra cứu `asset-sources/catalogs/`. Chạy kiểm tra bằng:

```bash
node --test tests/herb-atlas.test.cjs tests/atlas-items.test.cjs tests/item-taxonomy.test.cjs tests/item-schemas.test.cjs
npm run check
npm run build
```
