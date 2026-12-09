-- Hư Giới: v8 chấp thuận chính sách (liệt kê đầy đủ dữ liệu thu thập, hCaptcha,
-- Cloudflare, hộp thư/lịch sử giữ tối đa 3 ngày). Giữ mọi phiên bản cũ để lịch sử
-- đồng ý vẫn được đối soát. Phải chạy TRƯỚC khi triển khai mã dùng '2026-11-26-v8'.
ALTER TABLE public.policy_acceptances
  DROP CONSTRAINT policy_acceptances_policy_version_check,
  ADD CONSTRAINT policy_acceptances_policy_version_check
    CHECK (policy_version IN (
      '2026-11-09','2026-11-09-v2','2026-11-09-v3','2026-11-09-v4',
      '2026-11-10-v5','2026-11-11-v6','2026-11-11-v7','2026-11-26-v8'
    ));
