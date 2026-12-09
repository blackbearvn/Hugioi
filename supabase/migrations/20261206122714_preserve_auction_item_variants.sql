-- Escrow must keep the same inventory key that was removed from the seller.
-- Legacy base codes remain valid. Quality is 0..4; an alternate affix requires
-- at least quality index 1, matching data/catalog.js. Catalog membership and
-- equipment-specific affix eligibility remain enforced by the game API.
BEGIN;
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE game.player_auctions
  DROP CONSTRAINT player_auctions_item_code_check,
  ADD CONSTRAINT player_auctions_item_code_check CHECK (
    item_code ~ '^[A-Z0-9][A-Z0-9_-]{2,39}(@[0-4]|@[1-4]~1)?$'
  );

-- Covers the composite FK (project_id, day) and the project/day retention path.
DO $$
BEGIN
  IF to_regclass('game.sect_work_contributions') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS sect_work_contributions_project_day_idx
      ON game.sect_work_contributions(project_id, day);
  END IF;
END;
$$;

COMMIT;
