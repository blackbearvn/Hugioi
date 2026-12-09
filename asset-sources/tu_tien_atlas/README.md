# Atlas tu tiên

Nguồn: bộ `atlas_chan_dung_tu_tien` do người dùng cung cấp, nhập bằng `tools/import-tu-tien-art.py`. Các file gốc được giữ nguyên trong thư mục này, không phục vụ qua web.

- `atlas_128.png`: 11 cột × 12 hàng, mỗi ô 128px. Bản nhập hiện tại chọn 47 ô theo nhân vật và ghi vào các ID chân dung NPC hiện có, gồm cả dàn nhân vật mở đầu. Bảng chọn nằm ở `PORTRAITS` và `PORTRAIT_REPLACEMENTS` trong công cụ nhập; không đổi ID nhân vật hoặc lời thoại. Chín ảnh thay thế dùng các ô trước đó chưa gán, có viền trong suốt 4px; danh sách và lý do ở [báo cáo chân dung](../../docs/npc-portraits.md).
- `linh_thu_real_atlas_5x5_128px.webp`: 25 linh thú, tên và thứ tự trái sang phải, trên xuống dưới khớp `data/beasts.js`. Runtime ở `media/assets/characters/linh_thu/1.webp` đến `25.webp`.
- `beast_crops.json`: điểm neo và giới hạn của từng linh thú trong ảnh gốc. Nhiều con tràn qua ranh giới 128px, vì vậy bộ nhập tách chủ thể trước khi thu vừa ảnh 128×128px với viền trong suốt 4px; không chia cứng thành ô 5×5.
- `tuyet_ky_tu_tien_atlas_5x5_128px.webp`: nguồn 25 tuyệt kỹ. Tên và thứ tự được giữ trong `client/assets/skill-art.js`.
- `skill_source.webp`: bản WebP lossless RGBA của `100 Glowing Fantasy Skill Icons.png`, giữ đúng pixel nguồn 1254×1254px. Các hàng/cột thực tế không đều, vì vậy không chia thành lưới 10×10 bằng kích thước ảnh.
- `skill_crops.json`: các điểm neo đã kiểm tra trên từng chủ thể của 100 skill và 25 tuyệt kỹ. Bộ nhập tách lõi alpha, giữ viền sáng mềm của đúng icon và bỏ mảnh ảnh bên cạnh. Icon có nhiều phần rời có nhiều điểm neo.

`skill_names_100.txt` ghi rõ thứ tự tên chưa được xác minh với hình. Mã runtime chọn icon thường theo hình đã kiểm tra, nguyên tố và hiệu quả của công pháp, không suy ánh xạ từ thứ tự danh sách tên này. Ảnh đại diện công pháp, sách trong hành trang và ô công pháp đang vận dùng icon sách từ atlas vật phẩm. Từng chiêu bên trong sách và thanh chiêu chiến đấu dùng icon kỹ năng riêng.

125 icon kỹ năng được giữ tỷ lệ và căn giữa trong ô **32×32px**, có viền trong suốt tối thiểu 1px. Chúng nằm trong một atlas runtime duy nhất: `media/assets/ui/skills/skill_atlas.webp`, **512×256px**, 16 cột × 8 hàng. 100 ô đầu là skill thường, 25 ô tiếp theo là tuyệt kỹ, 3 ô cuối để trống. `client/assets/skill-atlas.js` được sinh cùng ảnh để giữ tọa độ đồng bộ; giao diện dùng từng vùng nền đúng 32×32px, không phóng cả atlas vào thẻ.

Tất cả ảnh runtime xuất WebP lossless RGBA, giữ nền trong suốt. Linh thú tiếp tục dùng ảnh 128px, được căn giữa và giữ đúng tỷ lệ để hiện trọn đầu, chân, cánh và đuôi. Chân dung cũ giữ nguyên tâm và tỷ lệ; chín chân dung thay thế loại mảnh rời theo lõi alpha, thu vừa khung 120×120px rồi căn đáy trong ảnh 128×128px có viền trong suốt 4px. Công cụ chỉ ghi ảnh khác pixel hiện tại và kiểm tra lại pixel sau khi ghi. Chạy lại từ bản nguồn đã lưu:

```bash
python3 tools/import-tu-tien-art.py
# Chỉ dựng kỹ năng, cắt linh thú hoặc kiểm tra ảnh/metadata đã khớp nguồn:
python3 tools/import-tu-tien-art.py --skills-only
python3 tools/import-tu-tien-art.py --beasts-only
python3 tools/import-tu-tien-art.py --portraits-only
python3 tools/import-tu-tien-art.py --portraits-only --check
python3 tools/import-tu-tien-art.py --check
python3 tests/beast-crops.test.py
```
