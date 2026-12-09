-- Character-scoped relationships and arena history. Only the trusted API can
-- access these tables; clients never write relationship state or match results.
BEGIN;
CREATE TABLE game.player_relationships (
  player_a uuid NOT NULL REFERENCES game.players(id) ON DELETE CASCADE,
  player_b uuid NOT NULL REFERENCES game.players(id) ON DELETE CASCADE,
  affinity integer NOT NULL DEFAULT 0 CHECK (affinity BETWEEN 0 AND 100),
  gift_at_a bigint NOT NULL DEFAULT 0 CHECK (gift_at_a >= 0),
  gift_at_b bigint NOT NULL DEFAULT 0 CHECK (gift_at_b >= 0),
  requested_by uuid REFERENCES game.players(id) ON DELETE CASCADE,
  requested_at bigint NOT NULL DEFAULT 0 CHECK (requested_at >= 0),
  PRIMARY KEY (player_a, player_b),
  CHECK (player_a < player_b),
  CHECK (requested_by IS NULL OR requested_by IN (player_a, player_b))
);
CREATE INDEX player_relationships_player_b_idx ON game.player_relationships(player_b);

CREATE TABLE game.arena_matches (
  id uuid PRIMARY KEY,
  challenger_id uuid NOT NULL REFERENCES game.players(id) ON DELETE CASCADE,
  defender_id uuid NOT NULL REFERENCES game.players(id) ON DELETE CASCADE,
  created_at bigint NOT NULL CHECK (created_at >= 0),
  result jsonb NOT NULL CHECK (jsonb_typeof(result) = 'object'),
  CHECK (challenger_id <> defender_id)
);
CREATE INDEX arena_matches_history_idx ON game.arena_matches(challenger_id, created_at DESC, id DESC);
CREATE INDEX arena_matches_defender_idx ON game.arena_matches(defender_id);
CREATE INDEX players_social_realm_idx ON game.players (((state->>'realm')::integer), combat_power DESC, owner_id)
  WHERE state->>'created' = 'true' AND (state->'death' IS NULL OR state->'death' = 'null'::jsonb);
CREATE INDEX players_social_sect_idx ON game.players ((state#>>'{sect,id}'), ((state#>>'{sect,earned}')::numeric) DESC, owner_id)
  WHERE state#>>'{sect,joined}' = 'true' AND (state->'death' IS NULL OR state->'death' = 'null'::jsonb);

ALTER TABLE game.player_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE game.arena_matches ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON game.player_relationships, game.arena_matches FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE game.player_relationships IS 'Friendship affinity and invitations between current characters; authoritative writes lock both players.';
COMMENT ON TABLE game.arena_matches IS 'Last 20 initiated arena matches per character; passive opponents never suffer damage.';
COMMIT;
