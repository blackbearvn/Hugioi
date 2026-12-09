# Nguồn VFX

Các sheet PNG được ghép nguyên pixel từ 8 frame cũ theo bố cục 4 × 2. `manifest.json` lưu kích thước ô gốc, checksum và vùng ảnh thừa đã xác định. Đây là nguồn dựng lại, không lấy frame đã xử lý làm đầu vào.

Yêu cầu Python 3 và Pillow:

```bash
python3 tools/clean-vfx-frames.py --preview-dir /tmp/hu-vfx-preview
python3 tools/clean-vfx-frames.py --write
python3 tools/clean-vfx-frames.py --check
```

Công cụ tìm đường cắt qua vùng alpha thấp, giữ tia sáng/hạt rời của mỗi hiệu ứng và đưa các frame lên canvas vuông chung. Không đổi tỉ lệ từng frame; tên đầu ra vẫn là `1.png`…`8.png`. Chỉ bỏ alpha ≤ 2/255 và các vùng thừa được đánh dấu: dải ảnh phía trên lôi kiếp Hỗn Độn, mẩu vòng sáng sát mép trái và vệt xám dưới vòng đột phá.
