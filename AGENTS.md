# AGENTS.md

## Mục đích
Duy trì bộ nhớ làm việc bền vững qua các lần auto compact. Nhiều phiên Codex có thể chạy song song ở các khu vực khác nhau, nên **mỗi phiên dùng file state riêng**, không dùng chung.

## 1. Đặt tên file state (đầu mỗi phiên)
- File state của phiên: `/tmp/codex/STATE_<SLUG>.md`
- `SLUG` là tên ngắn của khu vực/nhiệm vụ chính phiên này phụ trách, viết thường, không dấu, nối bằng `_` (ví dụ `auth`, `payment_api`, `ui_dashboard`).
- Nếu người dùng chỉ định tên thì dùng đúng tên đó. Nếu không, tự suy ra từ yêu cầu đầu tiên.
- Ghi rõ đường dẫn file state vào mọi bản tóm tắt compact để không bị mất sau khi compact.
- Chỉ đọc/ghi file state của chính mình. Tuyệt đối không sửa, xóa hay dọn các file `STATE_*.md` khác trong `/tmp/codex/`.

## 2. Khởi tạo
- Chạy `mkdir -p /tmp/codex`.
- Nếu file state của phiên chưa tồn tại thì tạo mới. Nếu đã tồn tại thì giữ nguyên, không ghi đè, và đọc nội dung để nắm ngữ cảnh.

## 3. Khi auto compact
Trước khi compact, ghi các ý chính vào file state của phiên theo định dạng:

```
## TASK_NAME
- HH:MM-DD/MM/YYYY | Tóm tắt ý chính
- HH:MM-DD/MM/YYYY | Tóm tắt ý chính
```

Quy tắc ghi:
- `TASK_NAME` là tên task lớn. Nếu đã có trong file thì thêm dòng vào mục đó, không tạo mục trùng.
- Lấy thời gian thực bằng `date '+%H:%M-%d/%m/%Y'`, không tự đoán.
- Mỗi dòng gồm: việc đã làm, quyết định quan trọng, file đã sửa, việc còn dở, bước tiếp theo. Tối đa 1-2 câu, không dán code hay log dài.

## 4. Sau khi compact
- Đọc lại file state của phiên (đường dẫn lấy từ bản tóm tắt compact).
- Nếu không còn nhớ đường dẫn: chạy `ls -t /tmp/codex/STATE_*.md`, chọn file khớp khu vực đang làm. Nếu không chắc, hỏi người dùng thay vì đoán.
- Tiếp tục từ "bước tiếp theo" ở dòng mới nhất, không làm lại việc đã xong.

## 5. Dọn dẹp
- Mỗi task lớn trong file state chỉ giữ tối đa **5 task con (dòng) mới nhất**; xóa dòng cũ nhất khi vượt quá.
- Dọn mỗi khi ghi thêm dòng mới.
- Task lớn hoàn tất thì giữ một dòng tổng kết với trạng thái `DONE`.

## Ví dụ
File `/tmp/codex/STATE_auth.md`:

```
## REFACTOR_AUTH
- 14:05-08/12/2026 | Tách middleware JWT sang src/auth/jwt.ts; còn thiếu test refresh token
- 15:20-08/12/2026 | Thêm test refresh token, pass; bước tiếp: cập nhật README
```
