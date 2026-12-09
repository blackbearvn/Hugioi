# Nguồn biên tập hội thoại Hư Giới

Bộ hoàn chỉnh ngày **07/12/2026** được tra từ [mục lục hội thoại](../../docs/story/README.md). [Bible](../../docs/story/thiet_ke_hoi_thoai_hu_gioi.md) là hợp đồng canon, giọng nhân vật và save; [báo cáo cuối](../../docs/story/bien_tap_theo_template_2026-12-07.md) ghi ba lượt biên tập và kết quả kiểm tra. Không duy trì một bản gộp hoặc báo cáo cũ song song ở thư mục nguồn.

## Sửa đúng nguồn

| Nguồn | Phạm vi |
| --- | --- |
| `canonical-main.cjs` | Chính tuyến Lạc Hà–Tiêu Ngọc–Cổ Hoàng, bốn chương mới, cổng mở, chỉ số và cờ canon; áp dụng cuối |
| `quest-prose.cjs` | Văn bản cơ sở, metadata quest, địa điểm và tin đồn; các quest chính bị lớp canon ghi đè |
| `quest-expansion.cjs` | Stage, nhánh và recall bổ sung cho đồ thị tương thích |
| `data/{opening-story,story,social,relations,adventures}.js` tại gốc repo | Mở đầu, chủ đề NPC, xã giao, quan hệ và lời thám hiểm ngoài chuỗi quest |
| `data/origin-story.js` tại gốc repo | Lời dẫn intro cũ đã khôi phục nguyên văn từ commit `19cef1c`; giữ theo yêu cầu người dùng |
| `client/ui/{companion-brain,companion,novice-tour,onboarding,sect-trial}.js` tại gốc repo | Lời Linh Hồ và hướng dẫn UI bổ trợ |

Ba file `.cjs` là các lớp bổ sung nhau, không phải ba phiên bản để chọn một rồi xóa hai file còn lại. Bộ sinh áp dụng prose → expansion → metadata → canonical. Giữ ID quest/stage/choice làm khóa save, điều kiện, hiệu ứng, đường chuyển cảnh và thưởng; không tự phát lại thưởng khi đổi lời thoại.

## Sinh và đối chiếu

Chạy từ gốc repo:

```bash
node tools/build-quest-chain.cjs --prose-only
node tools/export-story.cjs
node tools/build-quest-chain.cjs --prose-only --check
node tools/export-story.cjs --check
```

Sản phẩm duy nhất của chuỗi: `data/quest-chain.js`; hai bản xuất để đọc/tra cứu: `docs/story/kich_ban_hoi_thoai_hu_gioi.md` và `docs/story/hoi_thoai_hu_gioi.yaml`. Không sửa tay các bản sinh. Phạm vi hiện tại là **47 quest, 112 stage, 289 lựa chọn, 22 recall, 513 đường kết thúc của từng quest**. Con số 513 không phải số kết cục thế giới.

`--prose-only` dùng đồ thị runtime hiện có làm nền rồi áp dụng các lớp tác giả; tên cờ không bảo đảm chỉ thay chữ nếu nguồn canon có thay đổi cấu trúc.

## Giọng và xưng hô

Theo mẫu Huyền Vi Tông của skill `tutien-quest-dialogue`: đáp sát câu trước, hỏi vặn bằng vật/việc cụ thể, để tính cách tạo nét hóm. Giữ cảnh tang và cứu người nghiêm túc; khẩu lệnh rõ người thực hiện. Không lấy nhân vật hoặc tình tiết của mẫu.

MC lai dùng `{player_name}`, không mặc định giới tính hay tình yêu đã được xác nhận. Xưng hô theo [bảng giọng NPC](../../docs/story/thiet_ke_hoi_thoai_hu_gioi.md); không dùng đại từ hiện đại. Linh Hồ dùng `bổn hồ / ngươi`; MC gặp Tàng Phong dùng `vãn bối / tiền bối` mà không tự nhận đã bái sư.

Khi thêm lựa chọn đặt cờ → phải dàn dựng phản ứng và lời gọi lại có ID. Khi kiểm xem lại → dùng bản sao cục bộ, không đổi tiến trình hoặc nhận thêm thưởng. Các lệnh kiểm tra và giới hạn của validator nằm trong báo cáo cuối, không dùng lại kết quả audit 43 quest của bản cũ.
