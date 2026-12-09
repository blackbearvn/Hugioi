-- Đồng bộ vật phẩm Tham ngộ với danh mục xác thực quà thư.
-- Chỉ bổ sung mã/tên/loại; không đổi túi, chỉ số hay phần thưởng người chơi.
BEGIN;

INSERT INTO game.item_catalog (code, name, category) VALUES
  ('PILL-STUDY-001', 'Thanh Tâm Ngộ Pháp Đan', 'Đan dược'),
  ('GFT-STUDY-001', 'Minh Tâm Linh Quả', 'Kỳ trân'),
  ('GFT-STUDY-002', 'Minh Tâm Đạo Quả', 'Kỳ trân'),
  ('GFT-STUDY-003', 'Đạo Văn Linh Tinh', 'Kỳ trân'),
  ('GFT-STUDY-004', 'Đạo Văn Thiên Tinh', 'Kỳ trân'),
  ('GFT-STUDY-005', 'Tiên Tủy Ngọc Dịch', 'Kỳ trân'),
  ('GFT-STUDY-006', 'Tiên Tủy Đạo Dịch', 'Kỳ trân')
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category;

COMMIT;
