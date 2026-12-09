# Skill WebP động

Bốn tệp gốc từ Downloads được giữ nguyên byte. `manifest.json` lưu checksum, tên gốc, số frame và thời lượng từng frame.

```bash
python3 tools/import-skill-vfx.py
python3 tools/import-skill-vfx.py --check
node --test tests/skill-vfx.test.cjs
```

Cần Pillow. Công cụ giữ alpha, tách đủ 130 frame vào `media/assets/effects/ky_nang/<tên>/1.webp`, `2.webp`… Dùng một vùng cắt và tỉ lệ chung cho từng hoạt ảnh, canvas 512 × 512; không căn lại riêng từng frame. Bản gốc không bị sửa.

| Bộ | Frame | Thời lượng | Dùng trong game |
| --- | ---: | ---: | --- |
| `ban_tay` | 30 | 1.250 ms | Đòn thường Thể tu |
| `kim_an` | 26 | 1.182 ms | Trọng kích Thể tu; công pháp hệ Kim/Lôi/Quang |
| `muc_son` | 38 | 3.900 ms | Công pháp các hệ còn lại |
| `thien_thach` | 36 | 1.286 ms | Trọng kích Pháp tu; công pháp Hỏa/Thổ |

Bộ phát VFX dùng đúng thời lượng gốc, phát lại từ frame đầu, dọn khi xong/ẩn tab và tôn trọng tùy chọn giảm chuyển động/tắt hiệu ứng. Chỉ thay hình ảnh, không thay chỉ số hay kết quả giao chiến.
