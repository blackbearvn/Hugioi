-- Mọi thư, kể cả thư chưa nhận, chỉ tồn tại tối đa ba ngày trong giai đoạn thử nghiệm.
BEGIN;

CREATE OR REPLACE FUNCTION game.cap_account_mail_retention()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
DECLARE
  v_max_expiry bigint;
BEGIN
  v_max_expiry := NEW.created_at + 259200000;
  IF NEW.expires_at IS NULL OR NEW.expires_at > v_max_expiry THEN
    NEW.expires_at := v_max_expiry;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION game.cap_account_mail_retention() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS game_account_mail_cap_retention ON game.account_mail;
CREATE TRIGGER game_account_mail_cap_retention
  BEFORE INSERT OR UPDATE OF created_at, expires_at ON game.account_mail
  FOR EACH ROW EXECUTE FUNCTION game.cap_account_mail_retention();

UPDATE game.account_mail
SET expires_at = created_at + 259200000
WHERE expires_at IS NULL OR expires_at > created_at + 259200000;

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
  v_cutoff_day := (to_timestamp(p_now_ms::double precision / 1000.0)
    AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 2;

  DELETE FROM game.account_mail
    WHERE created_at <= v_cutoff_ms OR (expires_at IS NOT NULL AND expires_at <= p_now_ms);
  DELETE FROM game.player_auctions
    WHERE status <> 'open' AND settled_at <= v_cutoff_ms;
  DELETE FROM game.arena_matches WHERE created_at <= v_cutoff_ms;
  DELETE FROM game.sect_work_contributions WHERE day < v_cutoff_day;
  DELETE FROM game.sect_work_projects WHERE day < v_cutoff_day;
  DELETE FROM game.admin_action_receipts WHERE created_at <= v_cutoff_at;
  DELETE FROM game.admin_audit_log WHERE created_at <= v_cutoff_at;
END;
$$;

COMMIT;
