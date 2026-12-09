-- Keep all three deterministic affix choices through escrow and expired mail.
-- Inventory eligibility remains validated by the authoritative game API.
BEGIN;
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE game.player_auctions
  DROP CONSTRAINT player_auctions_item_code_check,
  ADD CONSTRAINT player_auctions_item_code_check CHECK (
    item_code ~ '^[A-Z0-9][A-Z0-9_-]{2,39}(@[0-4]|@[1-4]~[12])?$'
  );

CREATE OR REPLACE FUNCTION game.deliver_expired_mail(p_owner uuid, p_now_ms bigint)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog AS $$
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
      IF v_item.key !~ '^[A-Z0-9][A-Z0-9_-]{2,39}(@[0-4]|@[1-4]~[12])?$'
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

COMMIT;
