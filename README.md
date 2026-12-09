# Hư Giới

Hư Giới là game idle tu tiên chạy trên trình duyệt. Người chơi tu luyện, đột phá cảnh giới, chọn con đường tu hành, luyện đan, chế tạo và khám phá thế giới cùng các đạo hữu. Frontend dùng Vite; tài khoản và tiến trình trực tuyến được phục vụ qua Supabase.

Mục **Thêm → Quan hệ** ghi lại 26 nhân vật, thiện cảm, việc riêng và ký ức từ lựa chọn cốt truyện, cùng các tab Hảo hữu và Đạo lữ. Xem [dữ liệu Quan hệ](data/relations.js).

Mỗi NPC trong sổ có một [bộ bốn pháp bảo riêng](data/npc-equipment.js), với tên, lai lịch, chỉ số và hiệu quả khi đủ bộ. Một số món thay đổi theo diễn biến truyện.

Mục **Nhân vật → Linh thú** (hoặc **Thêm → Linh thú**) có 25 linh thú để kết khế, dưỡng thành và chọn một con xuất chiến. Linh khế khởi đầu miễn phí; trợ lực và tiến độ được lưu cùng đạo thân. Game dùng thêm 125 icon kỹ năng và 39 chân dung NPC từ bộ atlas mới. Xem [dữ liệu Linh thú](data/beasts.js).

Mỗi công pháp có [1–5 kỹ năng theo phẩm chất](data/manuals.js): Hạ / Trung / Thượng / Cực / Tuyệt mở lần lượt 1 / 2 / 3 / 4 / 5 kỹ năng. Ngoại tu có chiêu và hồi chiêu riêng; nội tu có các kỹ năng bị động cùng vận hành.

## Bắt đầu

Yêu cầu Node.js 24 trở lên, npm và một dự án Supabase đã cấu hình Auth, cơ sở dữ liệu cùng Edge Function `api`.

```bash
npm ci
cp .env.example .env.local
```

Điền cấu hình vào `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-hoac-anon-key>
VITE_HCAPTCHA_SITEKEY=
```

Frontend chỉ dùng khóa publishable hoặc anon. Để trống `VITE_HCAPTCHA_SITEKEY` nếu dự án không bật hCaptcha. Chạy máy chủ phát triển bằng:

```bash
npm run dev
```

Mở địa chỉ Vite in ra trong terminal. Một số tính năng trực tuyến cần kết nối Supabase. Schema cơ sở dữ liệu nằm trong `supabase/migrations/`; mã Edge Function nằm trong `supabase/functions/api/`.

## Lệnh phát triển

| Lệnh | Công dụng |
| --- | --- |
| `npm run dev` | Chạy frontend phát triển tại `127.0.0.1` |
| `npm run check` | Kiểm tra dữ liệu, nguồn, asset và kiểu TypeScript |
| `npm test` | Chạy các kiểm thử Node trong `tests/` |
| `npm run typecheck` | Kiểm tra TypeScript của client và engine |
| `npm run build` | Build tối ưu vào `dist/`, kiểm tra CSS và loại comment/source map khỏi HTML/JS/CSS phát hành |
| `npm run build:min` | Tương đương `npm run build` |
| `npm run preview` | Chạy thử bản build bằng Vite |
| `npm run build:edge` | Đóng gói API cho Supabase Edge |
| `npm run check:schema` | Kiểm tra schema dữ liệu |
| `npm run check:story` | Duyệt 500 lượt cốt truyện, kiểm tra nhánh và bản lưu |
| `npm run balance` | Mô phỏng cân bằng lộ trình tu luyện |
| `npm run edge:budget` | Mô phỏng ngân sách lời gọi Edge API |

Frontend được triển khai từ `dist/` theo cấu hình trong `wrangler.jsonc`.

## Cấu trúc dự án

- `client/`, `css/`: giao diện, màn hình và hiệu ứng.
- `data/`, `engine/`: dữ liệu game, trạng thái và luật chơi dùng chung.
- `media/`: ảnh, âm thanh, font và tài nguyên runtime.
- `server/`, `supabase/`: dịch vụ backend, migration và API.
- `tests/`, `tools/`: kiểm thử, kiểm tra và công cụ bảo trì.
- `asset-sources/`: ảnh nguồn, bảng danh mục và tư liệu thiết kế; không được tải trực tiếp như asset runtime.
- `docs/`: luật tính năng và [đặc tả hội thoại, nhiệm vụ](docs/story/thiet_ke_hoi_thoai_hu_gioi.md).

## Tài nguyên hình ảnh

Ảnh raster runtime trong `media/assets/` dùng WebP lossless để giữ nguyên pixel và giảm dung lượng so với PNG. SVG và GIF động tiếp tục dùng định dạng riêng. Ảnh nguồn trong `asset-sources/` có thể giữ PNG để bảo toàn tư liệu gốc.

Các atlas vật phẩm, icon hệ thống và tranh tiến trình được ánh xạ từ ID hoặc giai đoạn sang đúng ô ảnh. Khi thay atlas, giữ nguyên ID vật phẩm và thứ tự ô đang được dữ liệu game sử dụng. Tranh Kiếm Linh dùng dải ảnh hoàn chỉnh theo giới tính; Linh Hỏa dùng atlas theo giai đoạn để tránh cắt qua hiệu ứng ở ranh giới ô.

125 icon kỹ năng dùng atlas WebP chung 512×256px, ô và kích thước hiển thị 32×32px. Bộ nhập xác định từng chủ thể từ điểm neo để xử lý lưới nguồn không đều; ảnh đại diện công pháp tiếp tục dùng icon sách. Xem [quy tắc cắt và dựng lại atlas](asset-sources/tu_tien_atlas/README.md).

Các công cụ nhập và chuyển đổi asset cần Python cùng Pillow:

```bash
python3 tools/import-progression-art.py
python3 tools/import-tu-tien-art.py
python3 tools/convert-runtime-png-to-webp.py
```

Lệnh chuyển đổi chỉ xử lý PNG bên trong `media/assets/`, xác nhận ảnh WebP trùng pixel rồi mới xóa PNG tương ứng. Hãy lưu ảnh nguồn cần thiết trong `asset-sources/` trước khi chuyển đổi.

## Chơi thử local, không cần online

`tools/local-play.py` đăng nhập bằng tài khoản giả lập (máy chủ CI in-memory + mock Supabase, không gọi dịch vụ thật), tạo nhân vật, bỏ qua mở đầu rồi chụp ảnh/đo layout. Xem hướng dẫn ở đầu file.
