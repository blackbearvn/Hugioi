-- Giữ lịch sử người chơi tối đa ba ngày trong giai đoạn thử nghiệm.
-- Trạng thái đang hoạt động, vật phẩm tĩnh và tiến trình tài khoản không bị dọn.
BEGIN;

CREATE INDEX IF NOT EXISTS game_account_mail_created_at
  ON game.account_mail(created_at);
CREATE INDEX IF NOT EXISTS game_account_mail_expires_at
  ON game.account_mail(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS game_player_auctions_settled_at
  ON game.player_auctions(settled_at) WHERE status <> 'open';
CREATE INDEX IF NOT EXISTS game_player_auctions_leader_owner
  ON game.player_auctions(leader_owner) WHERE leader_owner IS NOT NULL;
CREATE INDEX IF NOT EXISTS arena_matches_created_at
  ON game.arena_matches(created_at);
CREATE INDEX IF NOT EXISTS sect_work_projects_day
  ON game.sect_work_projects(day);
CREATE INDEX IF NOT EXISTS sect_work_contributions_day
  ON game.sect_work_contributions(day);
CREATE INDEX IF NOT EXISTS game_admin_audit_created_at
  ON game.admin_audit_log(created_at);
CREATE INDEX IF NOT EXISTS game_admin_action_receipts_created_at
  ON game.admin_action_receipts(created_at);

CREATE OR REPLACE FUNCTION game.cleanup_retained_history(p_now_ms bigint)
RETURNS void
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
DECLARE
  v_cutoff_ms bigint;
  v_cutoff_at timestamptz;
  v_cutoff_day date;
BEGIN
  IF p_now_ms IS NULL OR p_now_ms <= 0 THEN
    RAISE EXCEPTION 'Invalid cleanup timestamp' USING ERRCODE = '22023';
  END IF;

  v_cutoff_ms := p_now_ms - 259200000;
  v_cutoff_at := to_timestamp(p_now_ms::double precision / 1000.0) - interval '3 days';
  -- Tông môn ghi nhận theo ngày UTC+7; giữ hôm nay và hai ngày liền trước.
  v_cutoff_day := (to_timestamp(p_now_ms::double precision / 1000.0)
    AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 2;

  -- Hộp thư có thể giữ linh thạch/vật phẩm chưa nhận; không xóa tài sản đang chờ.
  -- Lịch sử đã nhận quá hạn ba ngày và thư đã hết hạn được xóa riêng.
  DELETE FROM game.account_mail WHERE created_at <= v_cutoff_ms AND claimed_at IS NOT NULL;
  DELETE FROM game.account_mail WHERE expires_at IS NOT NULL AND expires_at <= p_now_ms;

  -- Chỉ xóa lô đã tất toán; tài sản đang ký quỹ luôn được giữ đến khi xử lý.
  DELETE FROM game.player_auctions
    WHERE status <> 'open' AND settled_at <= v_cutoff_ms;
  DELETE FROM game.arena_matches WHERE created_at <= v_cutoff_ms;

  -- Bảng đóng góp tham chiếu ngày của dự án nên phải dọn chi tiết trước.
  DELETE FROM game.sect_work_contributions WHERE day < v_cutoff_day;
  DELETE FROM game.sect_work_projects WHERE day < v_cutoff_day;

  DELETE FROM game.admin_action_receipts WHERE created_at <= v_cutoff_at;
  DELETE FROM game.admin_audit_log WHERE created_at <= v_cutoff_at;
END;
$$;
REVOKE ALL ON FUNCTION game.cleanup_retained_history(bigint) FROM PUBLIC, anon, authenticated;
COMMENT ON FUNCTION game.cleanup_retained_history(bigint) IS
  'Deletes retained player/admin history older than three days; preserves active escrow and durable account state.';

-- Môi trường phát triển không nhất thiết có pg_cron; production dùng cùng một job
-- định danh để migration có thể chạy lặp lại mà không tạo lịch trùng.
DO $$
DECLARE
  v_job_id bigint;
BEGIN
  IF to_regclass('cron.job') IS NOT NULL THEN
    EXECUTE 'SELECT jobid FROM cron.job WHERE jobname = $1 ORDER BY jobid LIMIT 1'
      INTO v_job_id USING 'hugioi-retain-history-3d';
    IF v_job_id IS NULL THEN
      EXECUTE 'SELECT cron.schedule($1, $2, $3)'
        INTO v_job_id USING 'hugioi-retain-history-3d', '*/15 * * * *',
          'SELECT game.cleanup_retained_history(floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint);';
    ELSE
      EXECUTE 'SELECT cron.alter_job($1, schedule := $2, command := $3)'
        USING v_job_id, '*/15 * * * *',
          'SELECT game.cleanup_retained_history(floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint);';
    END IF;
  END IF;
END;
$$;

COMMIT;
