# Khung Truyền Âm

Ảnh PNG trong suốt do chủ dự án cung cấp ngày 2026-12-01, với yêu cầu “dùng ảnh này cắt ra làm khung chat”.

- `frames-source.png`: bản gốc, giữ nguyên pixel và alpha.
- `crops.json`: tọa độ crop, hash nguồn và các tài nguyên xuất.
- `media/assets/ui/chat/panel_navy.webp`: khung lam chữ nhật ở hàng cuối, dùng cho cửa sổ và tin của người chơi.
- `media/assets/ui/chat/message_paper.webp`: khung giấy ngà ở hàng cuối, dùng cho tin nhận.

Xuất WebP lossless bằng ffmpeg, không vẽ lại hoặc tạo sinh hoa văn. Khung co giãn bằng border-image chín vùng; ảnh nguồn chỉ là tư liệu, không tải vào runtime. Quyền sử dụng theo tài nguyên do chủ dự án cung cấp; không suy đoán tác giả hay giấy phép từ ảnh.
