-- Quà hết hạn được chuyển vào túi trong cùng giao dịch với dấu nhận.
-- Quyền nhận thư mẫu sống cùng tài khoản, độc lập với lịch sử thư ba ngày.
BEGIN;

-- Đồng bộ 287 mã đã có trong engine để quà pháp bảo mới không bị kẹt.
INSERT INTO game.item_catalog (code, name, category) VALUES
  ('EQ-083', 'Thanh Long Ngọc Bội', 'Pháp bảo'),
  ('EQ-084', 'Càn Khôn Ngọc Hoàn', 'Pháp bảo'),
  ('EQ-085', 'Tử Kim Hồ Lô', 'Pháp bảo'),
  ('EQ-086', 'Thất Bảo Linh Lung Tháp', 'Pháp bảo'),
  ('EQ-087', 'Trấn Thiên Thần Ấn', 'Pháp bảo'),
  ('EQ-088', 'Bích Ngọc Giản', 'Pháp bảo'),
  ('EQ-089', 'Thái Cực Thiên Phù', 'Pháp bảo'),
  ('EQ-090', 'Cửu Long Luyện Đan Lô', 'Pháp bảo'),
  ('EQ-091', 'Hỗn Nguyên Linh Châu', 'Pháp bảo'),
  ('EQ-092', 'Phượng Hoàng Hương Lô', 'Pháp bảo'),
  ('EQ-093', 'Niết Bàn Liên Đăng', 'Pháp bảo'),
  ('EQ-094', 'Bích Hải Linh Bình', 'Pháp bảo'),
  ('EQ-095', 'Bàn Đào Tiên Quả', 'Pháp bảo'),
  ('EQ-096', 'Cửu U Băng Liên', 'Pháp bảo'),
  ('EQ-097', 'Tụ Linh Bảo Nang', 'Pháp bảo'),
  ('EQ-098', 'Thiên Cơ Tinh Bàn', 'Pháp bảo'),
  ('EQ-099', 'Chu Thiên Tinh Đồ', 'Pháp bảo'),
  ('EQ-100', 'Kim Cương Phật Châu', 'Pháp bảo'),
  ('EQ-101', 'Nhiếp Hồn Linh Chung', 'Pháp bảo'),
  ('EQ-102', 'Thiên Thư Ngọc Quyển', 'Pháp bảo'),
  ('EQ-103', 'Tử Tinh Tiên Tủy', 'Pháp bảo'),
  ('EQ-104', 'Cửu Chuyển Đan Lô', 'Pháp bảo'),
  ('EQ-105', 'Thanh Loan Ngọc Trâm', 'Pháp bảo'),
  ('EQ-106', 'Huyền Quang Bảo Kính', 'Pháp bảo'),
  ('EQ-107', 'Vạn Linh Tiên Bình', 'Pháp bảo'),
  ('BT-BODY-001', 'Luyện Thể Quyết', 'Công pháp'),
  ('BT-BODY-002', 'Hổ Hình Quyền', 'Công pháp'),
  ('BT-BODY-003', 'Kim Cang Công', 'Công pháp'),
  ('BT-BODY-004', 'Thiết Bố Sam', 'Công pháp'),
  ('BT-BODY-005', 'Quy Tức Pháp', 'Công pháp'),
  ('BT-BODY-006', 'Dịch Cân Kinh', 'Công pháp'),
  ('BT-BODY-007', 'Đạp Vân Bộ', 'Công pháp'),
  ('BT-BODY-008', 'Thổ Nạp Thuật', 'Công pháp'),
  ('BT-BODY-009', 'Súc Cốt Công', 'Công pháp'),
  ('BT-BODY-010', 'Tẩy Tủy Kinh', 'Công pháp'),
  ('BT-BODY-011', 'Quy Nguyên Công', 'Công pháp'),
  ('BT-BODY-012', 'Thái Cực Bộ', 'Công pháp'),
  ('BT-BODY-013', 'Lăng Không Bộ', 'Công pháp'),
  ('BT-BODY-014', 'Phá Nhạc Quyền', 'Công pháp'),
  ('BT-BODY-015', 'Kim Thân Quyết', 'Công pháp'),
  ('BT-BODY-016', 'Thần Hành Quyết', 'Công pháp'),
  ('BT-BODY-017', 'Long Tượng Quyết', 'Công pháp'),
  ('BT-BODY-018', 'Vô Ảnh Bộ', 'Công pháp'),
  ('BT-BODY-019', 'Hỗn Nguyên Quyết', 'Công pháp'),
  ('BT-BODY-020', 'Cửu Chuyển Công', 'Công pháp'),
  ('BT-BODY-021', 'Thiên Nhiên Công', 'Công pháp'),
  ('BT-BODY-022', 'Long Ngâm Quyết', 'Công pháp'),
  ('BT-BODY-023', 'Thiên Cương Quyết', 'Công pháp'),
  ('BT-BODY-024', 'Huyền Thiên Quyết', 'Công pháp'),
  ('BT-BODY-025', 'Tạo Hóa Quyết', 'Công pháp'),
  ('EQ-BODY-001', 'Bạch Bố Hộ Thể Đai', 'Pháp bảo'),
  ('EQ-BODY-002', 'Hắc Thiết Giới', 'Pháp bảo'),
  ('EQ-BODY-003', 'Thanh Đồng Hồ Lô', 'Pháp bảo'),
  ('EQ-BODY-004', 'Thiết Lân Hộ Uyển', 'Pháp bảo'),
  ('EQ-BODY-005', 'Âm Dương Ngọc Bội', 'Pháp bảo'),
  ('EQ-BODY-006', 'Trấn Thân Phù Bài', 'Pháp bảo'),
  ('EQ-BODY-007', 'Bích Ngọc Tụ Khí Hồ Lô', 'Pháp bảo'),
  ('EQ-BODY-008', 'Lam Tinh Giới Chỉ', 'Pháp bảo'),
  ('EQ-BODY-009', 'Huyền Văn Công Pháp Thư', 'Pháp bảo'),
  ('EQ-BODY-010', 'Trấn Sơn Đồng Linh', 'Pháp bảo'),
  ('EQ-BODY-011', 'Bích Hải Linh Châu', 'Pháp bảo'),
  ('EQ-BODY-012', 'Thanh Vân Chiến Bào', 'Pháp bảo'),
  ('EQ-BODY-013', 'Phá Sơn Trọng Kiếm', 'Pháp bảo'),
  ('EQ-BODY-014', 'Tử Tinh Hộ Mạch Châu', 'Pháp bảo'),
  ('EQ-BODY-015', 'Kim Văn Hộ Tâm Bài', 'Pháp bảo'),
  ('EQ-BODY-016', 'Hỗn Nguyên Cổ Đỉnh', 'Pháp bảo'),
  ('EQ-BODY-017', 'Đạp Vân Chiến Ngoa', 'Pháp bảo'),
  ('EQ-BODY-018', 'Long Hoàng Kim Trâm', 'Pháp bảo'),
  ('EQ-BODY-019', 'Sơn Hà Cẩm Quyển', 'Pháp bảo'),
  ('EQ-BODY-020', 'Cửu Diệu Minh Châu', 'Pháp bảo'),
  ('EQ-BODY-021', 'Song Sinh Bích Ngọc Hồ', 'Pháp bảo'),
  ('EQ-BODY-022', 'Huyền Hoàng Kim Quan', 'Pháp bảo'),
  ('EQ-BODY-023', 'Cửu Long Tụ Linh Lô', 'Pháp bảo'),
  ('EQ-BODY-024', 'Long Hồn Trọng Kiếm', 'Pháp bảo'),
  ('EQ-BODY-025', 'Tạo Hóa Thần Luân', 'Pháp bảo'),
  ('BT-ALCH-001', 'Đan Đạo Cơ Sở', 'Bí tịch'),
  ('BT-ALCH-002', 'Nhập Môn Luyện Đan', 'Bí tịch'),
  ('BT-ALCH-003', 'Đan Đạo Trúc Cơ', 'Bí tịch'),
  ('BT-ALCH-004', 'Linh Thảo Biện Giải', 'Bí tịch'),
  ('BT-ALCH-005', 'Đan Đạo Tiểu Thành', 'Bí tịch'),
  ('BT-ALCH-006', 'Linh Dược Trung Thành', 'Bí tịch'),
  ('BT-ALCH-007', 'Đại Thành Đan Kinh', 'Bí tịch'),
  ('BT-ALCH-008', 'Đan Đạo Viên Mãn', 'Bí tịch'),
  ('BT-ALCH-009', 'Hóa Đan Chân Giải', 'Bí tịch'),
  ('BT-ALCH-010', 'Thiên Kiếp Đan Luận', 'Bí tịch'),
  ('BT-ALCH-011', 'Huyền Diệu Đan Kinh', 'Bí tịch'),
  ('BT-ALCH-012', 'Tạo Hóa Đan Quyển', 'Bí tịch'),
  ('BT-ALCH-013', 'Đại Đạo Đan Kinh', 'Bí tịch'),
  ('BT-ALCH-014', 'Vô Thượng Đan Điển', 'Bí tịch'),
  ('BT-ALCH-015', 'Chí Tôn Đan Thư', 'Bí tịch'),
  ('BT-ALCH-016', 'Sơ Cấp Đan Phương', 'Bí tịch'),
  ('BT-ALCH-017', 'Trung Cấp Đan Phương', 'Bí tịch'),
  ('BT-ALCH-018', 'Cao Cấp Đan Phương', 'Bí tịch'),
  ('BT-ALCH-019', 'Đỉnh Cấp Đan Phương', 'Bí tịch'),
  ('BT-ALCH-020', 'Vô Song Đan Phương', 'Bí tịch'),
  ('BT-ALCH-021', 'Luyện Đan Bí Thuật', 'Bí tịch'),
  ('BT-ALCH-022', 'Luyện Đan Bảo Điển', 'Bí tịch'),
  ('BT-ALCH-023', 'Luyện Đan Chân Kinh', 'Bí tịch'),
  ('BT-ALCH-024', 'Luyện Đan Đại Điển', 'Bí tịch'),
  ('BT-ALCH-025', 'Chí Tôn Luyện Đan Quyết', 'Bí tịch'),
  ('PILL-061', 'Hoàng Thổ Đan', 'Đan dược'),
  ('PILL-062', 'Ngọc Tủy Đan', 'Đan dược'),
  ('PILL-063', 'Thanh Diệp Đan', 'Đan dược'),
  ('PILL-064', 'Bạch Vân Đan', 'Đan dược'),
  ('PILL-065', 'Xích Nham Đan', 'Đan dược'),
  ('PILL-066', 'Kim Văn Đan', 'Đan dược'),
  ('PILL-067', 'Thanh Mộc Đan', 'Đan dược'),
  ('PILL-068', 'Băng Phách Đan', 'Đan dược'),
  ('PILL-069', 'Tử Ngọc Đan', 'Đan dược'),
  ('PILL-070', 'Bích Hải Đan', 'Đan dược'),
  ('PILL-071', 'Bạch Ngọc Linh Đan', 'Đan dược'),
  ('PILL-072', 'Xích Viêm Đan', 'Đan dược'),
  ('PILL-073', 'Huyền Tinh Đan', 'Đan dược'),
  ('PILL-074', 'Kim Tủy Đan', 'Đan dược'),
  ('PILL-075', 'Thanh Liên Đan', 'Đan dược'),
  ('PILL-076', 'Băng Liên Đan', 'Đan dược'),
  ('PILL-077', 'Tử Kim Đan', 'Đan dược'),
  ('PILL-078', 'Thái Dương Đan', 'Đan dược'),
  ('PILL-079', 'Long Tủy Đan', 'Đan dược'),
  ('PILL-080', 'Cửu U Đan', 'Đan dược'),
  ('PILL-081', 'Thanh Long Đan', 'Đan dược'),
  ('PILL-082', 'Tử Vi Tinh Đan', 'Đan dược'),
  ('PILL-083', 'Tạo Hóa Kim Đan', 'Đan dược'),
  ('HERB-081', 'Cỏ Thanh Diệp', 'Linh thảo'),
  ('HERB-082', 'Lá Tụ Linh', 'Linh thảo'),
  ('HERB-083', 'Rễ Địa Tinh', 'Linh thảo'),
  ('HERB-084', 'Hoa Bạch Lộ', 'Linh thảo'),
  ('HERB-085', 'Cỏ Ngưng Sương', 'Linh thảo'),
  ('HERB-086', 'Diệp Mộc Linh', 'Linh thảo'),
  ('HERB-087', 'Cỏ Hồi Xuân', 'Linh thảo'),
  ('HERB-088', 'Dây Thanh Đằng', 'Linh thảo'),
  ('HERB-089', 'Hoa Dã Linh', 'Linh thảo'),
  ('HERB-090', 'Lam Tâm Thảo', 'Linh thảo'),
  ('HERB-091', 'Kim Tuyến Hoa', 'Linh thảo'),
  ('HERB-092', 'Ngân Diệp Thảo', 'Linh thảo'),
  ('HERB-093', 'Tử Vi Thảo', 'Linh thảo'),
  ('HERB-094', 'Băng Tinh Diệp', 'Linh thảo'),
  ('HERB-095', 'Hồng Ngọc Hoa', 'Linh thảo'),
  ('HERB-096', 'Viêm Diệp Thảo', 'Linh thảo'),
  ('HERB-097', 'Phong Linh Cỏ', 'Linh thảo'),
  ('HERB-098', 'Bạch Nguyệt Hoa', 'Linh thảo'),
  ('HERB-099', 'Xích Diễm Hoa', 'Linh thảo'),
  ('HERB-100', 'Thủy Tâm Liên', 'Linh thảo'),
  ('HERB-101', 'Kim Diệp Linh Chi', 'Linh thảo'),
  ('HERB-102', 'Tử Huyễn Hoa', 'Linh thảo'),
  ('HERB-103', 'Ngọc Liên Tâm', 'Linh thảo'),
  ('HERB-104', 'Thanh Vân Thảo', 'Linh thảo'),
  ('HERB-105', 'Băng Lam Liên', 'Linh thảo'),
  ('HERB-106', 'Kim Quang Thảo', 'Linh thảo'),
  ('HERB-107', 'Tử Hà Linh Hoa', 'Linh thảo'),
  ('HERB-108', 'U Minh Tử Diệp', 'Linh thảo'),
  ('HERB-109', 'Hoàng Kim Linh Hoa', 'Linh thảo'),
  ('HERB-110', 'Lam Tinh Ngọc Thảo', 'Linh thảo'),
  ('HERB-111', 'Huyết Diễm Linh Hoa', 'Linh thảo'),
  ('HERB-112', 'Bạch Ngọc Tiên Chi', 'Linh thảo'),
  ('HERB-113', 'Tử Tinh Liên', 'Linh thảo'),
  ('HERB-114', 'Hải Lam Linh Châu', 'Linh thảo'),
  ('HERB-115', 'Kim Phượng Thảo', 'Linh thảo'),
  ('HERB-116', 'Thiên Thanh Ngọc Diệp', 'Linh thảo'),
  ('HERB-117', 'Tử Nguyệt Tiên Hoa', 'Linh thảo'),
  ('HERB-118', 'Kim Liên Bảo Thảo', 'Linh thảo'),
  ('HERB-119', 'Băng Phách Linh Hoa', 'Linh thảo'),
  ('HERB-120', 'Xích Nhật Thần Diệp', 'Linh thảo'),
  ('HERB-121', 'Thất Sắc Linh Chi', 'Linh thảo'),
  ('HERB-122', 'Thiên Lam Tiên Thảo', 'Linh thảo'),
  ('HERB-123', 'Huyền Kim Hoa', 'Linh thảo'),
  ('HERB-124', 'Tinh Vân Linh Thảo', 'Linh thảo'),
  ('HERB-125', 'U Hỏa Ngọc Liên', 'Linh thảo'),
  ('HERB-126', 'Địa Mạch Kim Chi', 'Linh thảo'),
  ('HERB-127', 'Tử Long Linh Hoa', 'Linh thảo'),
  ('HERB-128', 'Thanh Mộc Thần Thảo', 'Linh thảo'),
  ('HERB-129', 'Huyền Băng Ngọc Liên', 'Linh thảo'),
  ('HERB-130', 'Hỏa Phượng Tiên Diệp', 'Linh thảo'),
  ('HERB-131', 'Ngũ Hành Linh Hoa', 'Linh thảo'),
  ('HERB-132', 'Thái Âm Tinh Thảo', 'Linh thảo'),
  ('HERB-133', 'Địa Tâm Huyết Liên', 'Linh thảo'),
  ('HERB-134', 'Vạn Niên Kim Diệp', 'Linh thảo'),
  ('HERB-135', 'Thiên Hà Ngọc Hoa', 'Linh thảo'),
  ('HERB-136', 'Thái Dương Thần Thảo', 'Linh thảo'),
  ('HERB-137', 'Thái Âm Tiên Liên', 'Linh thảo'),
  ('HERB-138', 'Tinh Thần Linh Chi', 'Linh thảo'),
  ('HERB-139', 'Cửu Thiên Huyền Hoa', 'Linh thảo'),
  ('HERB-140', 'Hỗn Nguyên Linh Diệp', 'Linh thảo'),
  ('HERB-141', 'Phượng Hoàng Niết Hoa', 'Linh thảo'),
  ('HERB-142', 'Thiên Đạo Kim Liên', 'Linh thảo'),
  ('HERB-143', 'Vạn Tượng Tiên Thảo', 'Linh thảo'),
  ('HERB-144', 'Cửu Chuyển Tiên Chi', 'Linh thảo'),
  ('HERB-145', 'Hỗn Độn Tử Liên', 'Linh thảo'),
  ('HERB-146', 'Thái Sơ Ngọc Thảo', 'Linh thảo'),
  ('HERB-147', 'Vạn Cổ Thanh Hoa', 'Linh thảo'),
  ('HERB-148', 'Tinh Giới Thần Diệp', 'Linh thảo'),
  ('HERB-149', 'Bất Diệt Kim Liên', 'Linh thảo'),
  ('HERB-150', 'Hư Không Tiên Hoa', 'Linh thảo'),
  ('HERB-151', 'Đạo Nguyên Linh Thảo', 'Linh thảo'),
  ('HERB-152', 'Vô Cực Thiên Diệp', 'Linh thảo'),
  ('HERB-153', 'Hồng Mông Thần Hoa', 'Linh thảo'),
  ('HERB-154', 'Hỗn Độn Thần Liên', 'Linh thảo'),
  ('HERB-155', 'Vĩnh Hằng Đạo Thảo', 'Linh thảo'),
  ('HERB-156', 'Thiên Mệnh Tiên Chi', 'Linh thảo'),
  ('HERB-157', 'Thế Giới Thụ Tâm Diệp', 'Linh thảo'),
  ('HERB-158', 'Thái Cổ Thần Dược', 'Linh thảo'),
  ('HERB-159', 'Vạn Đạo Nguyên Hoa', 'Linh thảo'),
  ('HERB-160', 'Cửu U Bất Tử Thảo', 'Linh thảo'),
  ('HERB-161', 'Tạo Hóa Thần Liên', 'Linh thảo'),
  ('EQ-DL-001', 'Mặc Trì Vấn Tâm Bút', 'Pháp bảo'),
  ('EQ-DL-002', 'Tĩnh Văn Pháp Y', 'Pháp bảo'),
  ('EQ-DL-003', 'Hàm Chương Ngọc Bội', 'Pháp bảo'),
  ('EQ-DL-004', 'Quy Mạch Đạo Ấn', 'Pháp bảo'),
  ('EQ-DL-005', 'Trầm Ngân Kiếm', 'Pháp bảo'),
  ('EQ-DL-006', 'Tàng Phong Kiếm Y', 'Pháp bảo'),
  ('EQ-DL-007', 'Nhất Tuyến Kiếm Hoàn', 'Pháp bảo'),
  ('EQ-DL-008', 'Quy Phong Kiếm Hạp', 'Pháp bảo'),
  ('EQ-DL-009', 'Dẫn Hỏa Dược Xích', 'Pháp bảo'),
  ('EQ-DL-010', 'Dư Sinh Đan Y', 'Pháp bảo'),
  ('EQ-DL-011', 'Hộ Mạch Ngọc Hoàn', 'Pháp bảo'),
  ('EQ-DL-012', 'Tam Tức Dược Lô', 'Pháp bảo'),
  ('EQ-DL-013', 'Lưu Huyền Dao Cầm', 'Pháp bảo'),
  ('EQ-DL-014', 'Tĩnh Ba Vân Y', 'Pháp bảo'),
  ('EQ-DL-015', 'Hồi Âm Linh Bội', 'Pháp bảo'),
  ('EQ-DL-016', 'Điều Tức Ngân Linh', 'Pháp bảo'),
  ('EQ-DL-017', 'Trấn Nhạc Hộ Uyển', 'Pháp bảo'),
  ('EQ-DL-018', 'Quy Sơn Trọng Giáp', 'Pháp bảo'),
  ('EQ-DL-019', 'Thủ Mạch Thạch Hoàn', 'Pháp bảo'),
  ('EQ-DL-020', 'Bất Di Trấn Ấn', 'Pháp bảo'),
  ('EQ-DL-021', 'Liệt Nham Quyền Sáo', 'Pháp bảo'),
  ('EQ-DL-022', 'Phá Phong Chiến Giáp', 'Pháp bảo'),
  ('EQ-DL-023', 'Chấn Cốt Đồng Hoàn', 'Pháp bảo'),
  ('EQ-DL-024', 'Đoạn Nhạc Chiến Cổ', 'Pháp bảo'),
  ('EQ-DL-025', 'Vô Tung Chỉ Nhận', 'Pháp bảo'),
  ('EQ-DL-026', 'Tàn Nguyệt Khinh Y', 'Pháp bảo'),
  ('EQ-DL-027', 'Lưu Quang Ảnh Hoàn', 'Pháp bảo'),
  ('EQ-DL-028', 'Hồi Bộ Ảnh Luân', 'Pháp bảo'),
  ('EQ-DL-029', 'Xích Mạch Quyền Sáo', 'Pháp bảo'),
  ('EQ-DL-030', 'Tàng Nộ Huyết Giáp', 'Pháp bảo'),
  ('EQ-DL-031', 'Bất Khuất Huyết Hoàn', 'Pháp bảo'),
  ('EQ-DL-032', 'Tục Chiến Huyết Kỳ', 'Pháp bảo'),
  ('PILL-DL-001', 'Minh Văn Đan', 'Đan dược'),
  ('PILL-DL-002', 'Trữ Linh Đan', 'Đan dược'),
  ('PILL-DL-003', 'Tịnh Ý Đan', 'Đan dược'),
  ('PILL-DL-004', 'Lệ Phong Đan', 'Đan dược'),
  ('PILL-DL-005', 'Tàng Phong Đan', 'Đan dược'),
  ('PILL-DL-006', 'Dưỡng Kiếm Đan', 'Đan dược'),
  ('PILL-DL-007', 'Ôn Mạch Đan', 'Đan dược'),
  ('PILL-DL-008', 'Dư Sinh Đan', 'Đan dược'),
  ('PILL-DL-009', 'Định Hỏa Đan', 'Đan dược'),
  ('PILL-DL-010', 'Điều Huyền Đan', 'Đan dược'),
  ('PILL-DL-011', 'Dư Âm Đan', 'Đan dược'),
  ('PILL-DL-012', 'Tĩnh Huyền Đan', 'Đan dược'),
  ('PILL-DL-013', 'Thạch Tủy Đan', 'Đan dược'),
  ('PILL-DL-014', 'Kiên Mạch Đan', 'Đan dược'),
  ('PILL-DL-015', 'Hồi Nham Đan', 'Đan dược'),
  ('PILL-DL-016', 'Phá Chướng Đan', 'Đan dược'),
  ('PILL-DL-017', 'Trọng Kình Đan', 'Đan dược'),
  ('PILL-DL-018', 'Hộ Cốt Đan', 'Đan dược'),
  ('PILL-DL-019', 'Tật Ảnh Đan', 'Đan dược'),
  ('PILL-DL-020', 'Lưu Ảnh Đan', 'Đan dược'),
  ('PILL-DL-021', 'Tịnh Ảnh Đan', 'Đan dược'),
  ('PILL-DL-022', 'Nhiên Huyết Đan', 'Đan dược'),
  ('PILL-DL-023', 'Dưỡng Chiến Đan', 'Đan dược'),
  ('PILL-DL-024', 'Tục Huyết Đan', 'Đan dược'),
  ('BT-DL-001', 'Văn Tâm Định Ấn', 'Công pháp'),
  ('BT-DL-002', 'Trầm Ngân Quy Kiếm', 'Công pháp'),
  ('BT-DL-003', 'Ôn Lô Dưỡng Mạch', 'Công pháp'),
  ('BT-DL-004', 'Lưu Huyền Hồi Âm', 'Công pháp'),
  ('BT-DL-005', 'Quy Nhạc Kim Thân', 'Công pháp'),
  ('BT-DL-006', 'Đoạn Nhạc Bá Thể', 'Công pháp'),
  ('BT-DL-007', 'Vô Tung Lưu Ảnh', 'Công pháp'),
  ('BT-DL-008', 'Tàng Nộ Huyết Chiến', 'Công pháp'),
  ('BT-NOI-001', 'Tụ Linh Kinh', 'Bí tịch'),
  ('BT-NOI-002', 'Hộ Mạch Kinh', 'Công pháp'),
  ('BT-NOI-003', 'Dưỡng Sinh Kinh', 'Bí tịch'),
  ('BT-NOI-004', 'Tịnh Tâm Kinh', 'Công pháp'),
  ('BT-NGHE-DAN-1', 'Đan Đạo Nhập Môn', 'Bí tịch'),
  ('BT-NGHE-DAN-2', 'Đan Hỏa Chân Giải', 'Bí tịch'),
  ('BT-NGHE-DAN-3', 'Ôn Lô Chân Kinh', 'Bí tịch'),
  ('BT-NGHE-DAN-4', 'Cửu Chuyển Đan Kinh', 'Bí tịch'),
  ('BT-NGHE-DAN-5', 'Đạo Hỏa Đan Điển', 'Bí tịch'),
  ('BT-NGHE-KHI-1', 'Lô Hỏa Sơ Giải', 'Bí tịch'),
  ('BT-NGHE-KHI-2', 'Tôi Phong Lục', 'Bí tịch'),
  ('BT-NGHE-KHI-3', 'Khí Văn Chân Kinh', 'Bí tịch'),
  ('BT-NGHE-KHI-4', 'Thiên Công Khí Điển', 'Bí tịch'),
  ('BT-NGHE-KHI-5', 'Đạo Lô Hỗn Nguyên', 'Bí tịch'),
  ('BT-NGHE-PHU-1', 'Phù Văn Nhập Môn', 'Bí tịch'),
  ('BT-NGHE-PHU-2', 'Chu Sa Bút Pháp', 'Bí tịch'),
  ('BT-NGHE-PHU-3', 'Linh Văn Trấn Pháp', 'Bí tịch'),
  ('BT-NGHE-PHU-4', 'Thiên Cương Phù Điển', 'Bí tịch'),
  ('BT-NGHE-PHU-5', 'Đạo Văn Chân Kinh', 'Bí tịch')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE game.account_mail_seeds (
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seed_key text NOT NULL,
  issued_at bigint NOT NULL,
  PRIMARY KEY (owner_id, seed_key)
);
ALTER TABLE game.account_mail_seeds ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON game.account_mail_seeds FROM PUBLIC, anon, authenticated;
INSERT INTO game.account_mail_seeds (owner_id, seed_key, issued_at)
  SELECT owner_id, seed_key, min(created_at) FROM game.account_mail
  WHERE seed_key IS NOT NULL GROUP BY owner_id, seed_key;
-- Lịch sử đã bị dọn không thể phục hồi. Tài khoản đã khởi tạo daily được
-- coi là đã cấp bộ thư cũ, tránh phát lại sau khi nâng cấp.
INSERT INTO game.account_mail_seeds (owner_id, seed_key, issued_at)
  SELECT a.owner_id, s.seed_key, a.updated_at FROM game.account_state a
  CROSS JOIN (VALUES ('welcome'), ('event'), ('support')) s(seed_key)
  WHERE a.doc ? 'daily'
  ON CONFLICT DO NOTHING;

CREATE FUNCTION game.record_mail_seed_once()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF NEW.seed_key IS NOT NULL THEN
    INSERT INTO game.account_mail_seeds (owner_id, seed_key, issued_at)
      VALUES (NEW.owner_id, NEW.seed_key, NEW.created_at) ON CONFLICT DO NOTHING;
    IF NOT FOUND THEN RETURN NULL; END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION game.record_mail_seed_once() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER game_account_mail_seed_once BEFORE INSERT ON game.account_mail
  FOR EACH ROW EXECUTE FUNCTION game.record_mail_seed_once();
CREATE INDEX game_account_mail_pending_expiry ON game.account_mail (owner_id, expires_at)
  WHERE claimed_at IS NULL;

CREATE FUNCTION game.deliver_expired_mail(p_owner uuid, p_now_ms bigint)
RETURNS integer LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  v_player game.players%ROWTYPE;
  v_mail record;
  v_state jsonb;
  v_next jsonb;
  v_bag jsonb;
  v_items jsonb;
  v_item record;
  v_stone numeric;
  v_quantity numeric;
  v_valid boolean;
  v_delivered integer := 0;
BEGIN
  IF p_now_ms IS NULL OR p_now_ms <= 0 THEN
    RAISE EXCEPTION 'Invalid delivery timestamp' USING ERRCODE = '22023';
  END IF;
  -- Không khóa player ở các request không có quà chờ chuyển.
  IF NOT EXISTS (SELECT FROM game.account_mail WHERE owner_id = p_owner
      AND claimed_at IS NULL AND expires_at <= p_now_ms) THEN RETURN 0; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_owner::text, 0));
  PERFORM 1 FROM game.account_state WHERE owner_id = p_owner FOR UPDATE;
  SELECT * INTO v_player FROM game.players WHERE owner_id = p_owner FOR UPDATE;
  IF NOT FOUND THEN RETURN 0; END IF; -- giữ quà đến khi có đạo thân
  v_state := v_player.state;
  FOR v_mail IN SELECT * FROM game.account_mail WHERE owner_id = p_owner
      AND claimed_at IS NULL AND expires_at <= p_now_ms ORDER BY id FOR UPDATE LOOP
    v_items := coalesce(v_mail.attachments->'items', '{}'::jsonb);
    IF jsonb_typeof(v_items) <> 'object' THEN CONTINUE; END IF;
    v_stone := 0;
    IF v_mail.attachments ? 'stone' THEN
      IF jsonb_typeof(v_mail.attachments->'stone') <> 'number' THEN CONTINUE; END IF;
      v_stone := (v_mail.attachments->>'stone')::numeric;
      IF v_stone < 0 OR v_stone > 9007199254740991 OR trunc(v_stone) <> v_stone THEN CONTINUE; END IF;
    END IF;
    v_bag := v_state->'bag';
    IF jsonb_typeof(v_bag) IS DISTINCT FROM 'object' THEN v_bag := '{}'::jsonb; END IF;
    v_valid := true;
    FOR v_item IN SELECT key, value FROM jsonb_each(v_items) LOOP
      IF v_item.key !~ '^[A-Z0-9][A-Z0-9_-]{2,39}(@[0-4]|@[1-4]~1)?$'
          OR NOT EXISTS (SELECT FROM game.item_catalog WHERE code = split_part(v_item.key, '@', 1))
          OR jsonb_typeof(v_item.value) <> 'number' THEN
        v_valid := false; EXIT;
      END IF;
      v_quantity := v_item.value::text::numeric;
      IF v_quantity <= 0 OR v_quantity > 1000000000 OR trunc(v_quantity) <> v_quantity THEN
        v_valid := false; EXIT;
      END IF;
      v_bag := jsonb_set(v_bag, ARRAY[v_item.key], to_jsonb(least(1000000000::numeric,
        coalesce((v_bag->>v_item.key)::numeric, 0) + v_quantity)));
    END LOOP;
    IF NOT v_valid THEN CONTINUE; END IF;
    v_next := jsonb_set(jsonb_set(v_state, '{bag}', v_bag), '{stone}',
      to_jsonb(least(9007199254740991::numeric, coalesce((v_state->>'stone')::numeric, 0) + v_stone)));
    -- Không mất quà nếu state đầy: giữ nguyên thư chưa nhận để thử lại.
    IF octet_length(convert_to(v_next::text, 'UTF8')) > 65536 THEN CONTINUE; END IF;
    v_state := v_next;
    UPDATE game.account_mail SET claimed_at = p_now_ms WHERE id = v_mail.id AND owner_id = p_owner;
    v_delivered := v_delivered + 1;
  END LOOP;
  IF v_delivered > 0 THEN
    UPDATE game.players SET state = v_state, revision = revision + 1, updated_at = p_now_ms
      WHERE id = v_player.id;
  END IF;
  RETURN v_delivered;
END;
$$;
REVOKE ALL ON FUNCTION game.deliver_expired_mail(uuid, bigint) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION game.cleanup_retained_history(p_now_ms bigint)
RETURNS void LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  v_owner uuid;
  v_cutoff_ms bigint;
  v_cutoff_at timestamptz;
  v_cutoff_day date;
BEGIN
  IF p_now_ms IS NULL OR p_now_ms <= 0 THEN
    RAISE EXCEPTION 'Invalid cleanup timestamp' USING ERRCODE = '22023';
  END IF;
  v_cutoff_ms := p_now_ms - 259200000;
  v_cutoff_at := to_timestamp(p_now_ms::double precision / 1000.0) - interval '3 days';
  v_cutoff_day := (to_timestamp(p_now_ms::double precision / 1000.0)
    AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 2;
  FOR v_owner IN SELECT DISTINCT owner_id FROM game.account_mail
      WHERE claimed_at IS NULL AND expires_at <= p_now_ms ORDER BY owner_id LOOP
    PERFORM game.deliver_expired_mail(v_owner, p_now_ms);
  END LOOP;
  -- Không xóa thư chưa thể giao (chưa có nhân vật, state đầy hoặc quà không hợp lệ).
  DELETE FROM game.account_mail WHERE claimed_at IS NOT NULL
    AND (created_at <= v_cutoff_ms OR expires_at <= p_now_ms);
  DELETE FROM game.player_auctions WHERE status <> 'open' AND settled_at <= v_cutoff_ms;
  DELETE FROM game.arena_matches WHERE created_at <= v_cutoff_ms;
  DELETE FROM game.sect_work_contributions WHERE day < v_cutoff_day;
  DELETE FROM game.sect_work_projects WHERE day < v_cutoff_day;
  DELETE FROM game.admin_action_receipts WHERE created_at <= v_cutoff_at;
  DELETE FROM game.admin_audit_log WHERE created_at <= v_cutoff_at;
END;
$$;
REVOKE ALL ON FUNCTION game.cleanup_retained_history(bigint) FROM PUBLIC, anon, authenticated;
COMMIT;
