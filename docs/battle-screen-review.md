# Màn giao chiến — thiết kế và kiểm chứng

Ngày kiểm tra: 09/12/2026. Phạm vi: giao chiến Lịch luyện và Bí cảnh.

## Thiết kế đã triển khai

Lấy bố cục từ ảnh tham chiếu: đạo thân bên trái, đối thủ bên phải, thanh sinh lực đối thủ trên giữa, chân dung tròn góc trái, số lượt góc phải, tài nguyên đạo thân dưới trái và ấn vận công dưới phải. Phong cảnh, nhân vật và yêu thú dùng tài nguyên 2D hiện có của từng khu vực.

Nền chiến đấu dùng ba ảnh WebP 1280×720 do người dùng cung cấp: `chien_truong_rung_linh.webp` cho Lịch luyện, `bi_canh_co_dai.webp` cho trận và danh sách Bí cảnh, `dau_truong_tong_mon.webp` cho màn phát lại tỷ thí/PvP. Các file runtime nằm trong `media/assets/backgrounds/`; nền phòng tông môn và phong cảnh ngoài chiến đấu vẫn dùng tài nguyên riêng.

Cung lệnh gồm Q Công pháp, W Pháp bảo, E Đan dược, A Tấn công, D Rút lui; S dùng để thủ thế. Bảng Công pháp gom các sách vào cùng một bảng và giữ thứ tự phím số của từng chiêu. Mỗi thao tác vẫn đi qua lệnh chiến đấu hiện có; Bí cảnh khóa tấn công khi thiếu thể lực.

Trên điện thoại, cung lệnh chuyển thành hàng ngang và bảng chiêu mở gần toàn chiều rộng. Các nút thao tác có vùng chạm tối thiểu 44 px. Escape đóng bảng và trả focus về nút mở; phím lệnh không kích hoạt khi đang nhập liệu, mở modal hoặc giữ phím. Chuyển động mở bảng tôn trọng `prefers-reduced-motion`.

## Tối ưu đã thực hiện

- `manualDeck` nhóm bằng Map trong một lượt, thay cho `filter` theo từng sách và `indexOf` cho từng kỹ năng. Giữ đúng nhóm, HTML và phím tắt, kể cả trường hợp cùng một object xuất hiện nhiều lần.
- Chân dung trang trí chỉ dựng cho Lịch luyện/Bí cảnh. Màn phát lại không dựng ảnh chân dung ẩn; chân dung đối thủ dùng lại URL sprite để tận dụng cache.
- Trang trí HUD dùng CSS tĩnh, không bổ sung timer hoặc vòng lặp hoạt ảnh. Hiệu ứng chiến đấu tiếp tục dùng bộ điều khiển sẵn có.
- Gộp quy tắc vị trí tiến trình Bí cảnh, bỏ biến CSS vị trí đã hết sử dụng.

Đo tạo chuỗi HTML trên Node v26.13.1: cùng fixture, warmup, 9 batch chạy xen kẽ bản trước/sau, lấy median.

| Tình huống | Trước | Sau |
| --- | ---: | ---: |
| 5 kỹ năng / 1 công pháp | 0,0655 ms | 0,0616 ms |
| 20 kỹ năng / 4 công pháp | 0,3570 ms | 0,2813 ms |
| Stress 600 kỹ năng / 120 công pháp | 10,7486 ms | 5,6847 ms |

Trường hợp stress vượt tải trang bị hợp lệ hiện tại. Các batch biến động khá lớn khi máy chạy tác vụ khác; đây là số đo tạo HTML, không đo DOM, GPU, RAM hay FPS và không chứng minh mức tăng FPS tương ứng. Kết quả chi tiết lưu tại `/tmp/codex/battle-deck-benchmark.json`.

Ba nền giao chiến bổ sung tổng cộng khoảng 1,05 MB; chúng không làm tăng JavaScript. Gói UI sau build khoảng 734 kB chưa nén, tăng khoảng 1,8 kB so với baseline build; gói engine giữ nguyên. Tổng dung lượng thư mục quét bao gồm cả nguồn asset và `dist`, không phải dung lượng tải của màn giao chiến.

## Kiểm chứng

- 31/31 tests liên quan battle HUD, công pháp, tự chiến, projection và Bí cảnh pass.
- `npm run check` pass: 791 vật phẩm hợp lệ, 21/21 tests nguồn/tài nguyên, hai cấu hình TypeScript pass.
- `npm run build` pass, bao gồm kiểm tra CSS release; `git diff --check` pass.
- Chromium ở 1440×900, 375×812, 844×390 và 320×568: không tràn ngang, không có nút hiển thị bị lớp khác chặn ở tâm nút, không có ảnh hiển thị bị lỗi; bảng công pháp nằm trong viewport. Không ghi nhận `pageerror` trong phiên kiểm tra.
- Thử trên trận thật của tài khoản local: Q/W/E mở đúng bảng, Escape trả focus; S tăng lượt 1→2, A gây sát thương, phím 1 tiêu hao linh lực và gây sát thương, D chuyển trạng thái sang `fled` và hiện bảng kết quả.
- Đã dùng MCP Hư Giới chụp màn giao chiến desktop và bảng công pháp; kiểm tra responsive bổ sung bằng Playwright trên cùng backend local, không dùng tài khoản production.

Ảnh và kết quả đo trong phiên:

- `/tmp/codex/battle-desktop.png`
- `/tmp/codex/battle-mobile.png`
- `/tmp/codex/battle-landscape.png`
- `/tmp/codex/battle-small-panel.png`
- `/tmp/codex/battle-after-turn.png`
- `/tmp/codex/battle-verdict.png`
- `/tmp/codex/battle-responsive-results.json`
- `/tmp/codex/battle-interactions-results.json`

Chưa đo trên điện thoại vật lý hoặc Safari. Build vẫn báo gói UI/engine lớn và CommonJS trong `client/assets/item-index.js`; các cảnh báo này thuộc cấu trúc hiện có, ngoài phạm vi chỉnh HUD. Cần ghi Performance trace trên thiết bị mục tiêu trước khi kết luận về FPS hoặc bộ nhớ.
