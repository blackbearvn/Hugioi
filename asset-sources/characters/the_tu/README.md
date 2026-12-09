# Ảnh nhân vật Thể tu

Bốn ảnh WebP gốc được sao chép từ Downloads, gồm nam/nữ đứng và ngồi thiền. `manifest.json` lưu tên tệp gốc, checksum, vùng chân dung và thông số căn ảnh.

```bash
python3 tools/import-body-player.py
python3 tools/import-body-player.py --check
node --test tests/body-player-assets.test.cjs
```

Công cụ cần Pillow, đưa tư thế đứng/thiền vào canvas 512 × 512 với điểm chân (256, 472), đồng thời cắt chân dung 256 × 256. Giữ đủ chuyển động ngồi thiền từ WebP gốc: nam 9 frame × 350 ms, nữ 6 frame × 180 ms. Mỗi bộ dùng chung vùng cắt và tỉ lệ để không rung kích thước; frame đánh số `1.webp`, `2.webp`…

Game chọn bộ này khi `path === 'the'`, dừng ở frame đầu khi giảm chuyển động và dùng ảnh đứng cho các động tác chưa có hoạt ảnh riêng. Không sinh thêm động tác ngoài ảnh gốc.
