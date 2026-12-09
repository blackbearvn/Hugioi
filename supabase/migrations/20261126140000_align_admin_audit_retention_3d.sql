-- Job dọn cũ từng xóa nhật ký quản trị sau một giờ; đồng bộ về chính sách ba ngày.
DO $$
DECLARE
  v_job_id bigint;
  v_command text;
  v_old text := $old$DELETE FROM game.admin_audit_log WHERE created_at < now() - interval '1 hour';$old$;
  v_new text := $new$DELETE FROM game.admin_audit_log WHERE created_at < now() - interval '3 days';$new$;
BEGIN
  IF to_regclass('cron.job') IS NOT NULL THEN
    EXECUTE 'SELECT jobid, command FROM cron.job WHERE jobname = $1 ORDER BY jobid LIMIT 1'
      INTO v_job_id, v_command USING 'hugioi-cleanup-expired-data';
    IF v_job_id IS NOT NULL AND position(v_old IN v_command) > 0 THEN
      v_command := replace(v_command, v_old, v_new);
      EXECUTE 'SELECT cron.alter_job($1, command := $2)'
        USING v_job_id, v_command;
    END IF;
  END IF;
END;
$$;
