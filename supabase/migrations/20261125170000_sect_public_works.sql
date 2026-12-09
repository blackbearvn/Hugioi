-- Shared daily sect works and account faction history. Browser roles have no
-- table privileges; supplies/rewards are written by the authenticated game API.
BEGIN;
CREATE TABLE game.sect_work_projects (
  id text PRIMARY KEY CHECK (char_length(id) <= 64),
  day date NOT NULL,
  sect_id text NOT NULL CHECK (sect_id IN ('thanhvan', 'huyetsat', 'vanduoc')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  slots jsonb NOT NULL CHECK (jsonb_typeof(slots) = 'array' AND jsonb_array_length(slots) = 3),
  completed_at bigint CHECK (completed_at >= 0),
  UNIQUE (sect_id, day),
  UNIQUE (id, day)
);

CREATE TABLE game.sect_work_contributions (
  project_id text NOT NULL,
  day date NOT NULL,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Deliberately not a players FK: death/deletion must preserve the account's
  -- used daily allowance, and a later character cannot claim this contribution.
  player_id uuid NOT NULL,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  units smallint NOT NULL CHECK (units BETWEEN 1 AND 3),
  supplied_at bigint NOT NULL CHECK (supplied_at >= 0),
  claimed_at bigint CHECK (claimed_at >= 0),
  PRIMARY KEY (project_id, owner_id, player_id),
  FOREIGN KEY (project_id, day) REFERENCES game.sect_work_projects(id, day)
);
CREATE INDEX sect_work_daily_owner_idx ON game.sect_work_contributions(owner_id, day);
CREATE INDEX sect_work_contributors_idx ON game.sect_work_contributions(project_id, supplied_at, player_id);
CREATE UNIQUE INDEX sect_work_claim_once_idx ON game.sect_work_contributions(project_id, owner_id) WHERE claimed_at IS NOT NULL;

CREATE TABLE game.faction_reputation (
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sect_id text NOT NULL CHECK (sect_id IN ('thanhvan', 'huyetsat', 'vanduoc')),
  reputation integer NOT NULL CHECK (reputation BETWEEN 0 AND 1000000000),
  updated_at bigint NOT NULL CHECK (updated_at >= 0),
  PRIMARY KEY (owner_id, sect_id)
);

ALTER TABLE game.sect_work_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE game.sect_work_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game.faction_reputation ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON game.sect_work_projects, game.sect_work_contributions, game.faction_reputation FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE game.sect_work_projects IS 'Six consumed supply units complete one project per sect/day (UTC+7); progress survives contributor death, departure or erasure.';
COMMENT ON TABLE game.sect_work_contributions IS 'Account daily cap across sects; original character identity and exactly-once completion claim survive character deletion.';
COMMENT ON TABLE game.faction_reputation IS 'Account-scoped reputation from real supplies; public standing only, no good/evil or combat buff.';
COMMIT;
