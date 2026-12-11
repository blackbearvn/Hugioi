# Rà soát UI text base · 10/12/2026

## Bằng chứng từ trình duyệt

Đã dùng MCP Hư Giới với một đạo thân local để chụp trước/sau ở viewport 1440×900:

- Bản trước: [Bế quan](/tmp/codex/retreat-before.png), [Tham ngộ](/tmp/codex/retreat-study-before.png), [Bảng xếp hạng](/tmp/codex/ranking-before.png).
- Bản sau: [Bế quan](/tmp/codex/retreat-after.png), [Nhiệm vụ](/tmp/codex/quests-after.png), [Bảng xếp hạng](/tmp/codex/ranking-after.png).

Bản trước của Bế quan là một cột chữ kéo dài, có khoảng trống lớn và không có điểm neo thị giác. Bản sau dùng cảnh `nhap_mon.webp`, nhân vật nhập định thật, chỉ số căn cơ và một bảng thao tác có trạng thái. Phần tham ngộ chỉ giữ lựa chọn sách, thanh thuần thục, ETA và đánh đổi quan trọng ở lớp đầu; Ngộ tính, kỳ trân và cao nhân nằm trong disclosure.

Nhiệm vụ được chuyển từ danh sách chữ sang phiếu giao việc: mục tiêu, trạng thái, thanh tiến độ, ảnh vật phẩm và hành động nằm cùng một thẻ. Bảng xếp hạng dùng hero cảnh `bang_xep_hang.webp`, nhóm nút bảng, ô danh vị của bản thân, bục top 3 và danh sách hạng tiếp theo. Máy chủ local chưa có `/social/ranking`, vì vậy giao diện hiển thị trạng thái lỗi có thể thử lại, không dựng người chơi giả.

## Phạm vi sửa

- `client/ui/screens/idle.js`: bố cục cảnh bế quan, lựa chọn tham ngộ gọn, cập nhật thanh căn cơ cục bộ.
- `client/ui/screens/world.js`: tiến độ/phần thưởng nhiệm vụ, landmark thật và hero theo tab.
- `client/ui/screens/more.js`: podium bảng xếp hạng, trạng thái loading/empty/error và chuyển bảng an toàn.
- `css/text-pages.css`: hệ màu xanh mực–đồng–ngọc, khung cảnh, hierarchy, responsive và reduced motion.

Thiết kế giữ hành động và dữ liệu hiện có; không thêm timer game loop, không thêm API, không tải asset mới ngoài các asset runtime đã có. Các thay đổi trang combat đang có sẵn trong workspace được giữ nguyên.

Quy trình rà soát và sắp xếp ưu tiên spacing → color → icon → copy → type → layout → details → visuals → motion được áp dụng theo `unslop` (Damir Sokolovsky, CC BY 4.0).

## Kiểm chứng

- `node --test tests/study-ui.test.cjs tests/auction-ui.test.cjs tests/quest-chain.test.cjs tests/quests-mail.test.cjs tests/multiplayer-ui.test.cjs tests/ui-performance.test.cjs`: 35/35 pass.
- `npm run build`: pass; CSS release 44 → 1 request, 657,478 bytes trước nén HTTP.
- `npm run typecheck`: pass.
- `npm test`: pass.
- `git diff --check`: pass.
