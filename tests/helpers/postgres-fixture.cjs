'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { Client, Pool } = require('pg');
const H = require('../../engine/game.js');
const { PostgresPlayers } = require('../../server/repositories/postgres-players.js');
const { PlayerService } = require('../../server/services/player-service.js');
const { AuctionService } = require('../../server/services/auction-service.js');
const { SectWorkService } = require('../../server/services/sect-work-service.js');
const { DailyService } = require('../../server/services/daily-service.js');

const ROOT = path.resolve(__dirname, '../..');
const MIGRATIONS = [
  '20261112001142_unified_baseline.sql',
  '20261112020000_daily_mail_checkin.sql',
  '20261115090000_admin_rewards_ban_delete.sql',
  '20261115090100_admin_item_catalog.sql',
  '20261115194417_friends.sql',
  '20261125130000_player_auctions.sql',
  '20261125150000_official_social.sql',
  '20261125170000_sect_public_works.sql',
  '20261126120000_history_retention_3d.sql',
  '20261126130000_strict_mail_retention_3d.sql',
  '20261126140000_align_admin_audit_retention_3d.sql',
  '20261206122714_preserve_auction_item_variants.sql',
  '20261206142353_deliver_expired_mail_once.sql',
  '20261207095823_combat_affix_variants.sql',
  '20261207164800_study_item_catalog.sql'
];

function localTestUrl(value = process.env.HU_TEST_POSTGRES_URL) {
  assert.ok(value, 'Set HU_TEST_POSTGRES_URL to a disposable local Postgres admin connection.');
  const url = new URL(value);
  const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
  assert.ok(['postgres:', 'postgresql:'].includes(url.protocol) && localHosts.has(url.hostname),
    'Integration tests only accept localhost Postgres URLs; hosted databases are forbidden.');
  // pg uses the last duplicate host value; reject ambiguity before connecting.
  const hostOverrides = url.searchParams.getAll('host');
  assert.ok(hostOverrides.length <= 1 && hostOverrides.every(host => host.startsWith('/') || localHosts.has(host)),
    'The Postgres host override must be unique and local.');
  return url;
}

async function postgresFixture(t) {
  const url = localTestUrl();
  const admin = new Client({ connectionString: url.href });
  await admin.connect();
  const database = 'hu_gioi_test_' + crypto.randomUUID().replaceAll('-', '');
  // Only a generated identifier reaches DDL; the supplied database is never reset.
  await admin.query(`CREATE DATABASE "${database}"`);
  url.pathname = '/' + database;
  const pool = new Pool({ connectionString: url.href, max: 8 });
  t.after(async () => {
    await pool.end();
    try { await admin.query(`DROP DATABASE "${database}"`); }
    finally { await admin.end(); }
  });
  await admin.query(`DO $$ BEGIN
    IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon NOLOGIN; END IF;
    IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  END $$`);
  await pool.query(`CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY,email text);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
      $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    GRANT USAGE ON SCHEMA auth TO anon,authenticated;
    GRANT EXECUTE ON FUNCTION auth.uid() TO anon,authenticated;`);
  for (const migration of MIGRATIONS)
    await pool.query(fs.readFileSync(path.join(ROOT, 'supabase/migrations', migration), 'utf8'));

  const clock = { now: 1_800_000_000_000 }, queries = [];
  let hook = null, serial = 0;
  const repo = new PostgresPlayers({
    pool: { connect: async () => {
      const client = await pool.connect();
      return {
        queryObject: async ({ text, args }) => {
          queries.push({ pid: client.processID, text });
          const result = await client.query(text, args);
          if (hook) await hook(client, text, args, result);
          return result;
        },
        release: () => client.release()
      };
    } },
    clock: () => clock.now
  });
  const options = { repository: repo, clock: () => clock.now, contentVersion: 'postgres-test' };
  const players = new PlayerService({ ...options, onError: error => { throw error; } });
  const auction = new AuctionService(options), sect = new SectWorkService(options);
  const daily = new DailyService({ ...options, playerService: players });
  async function create({ realm = 0, bag = {} } = {}) {
    const owner = crypto.randomUUID(), id = crypto.randomUUID(), name = 'Vân ' + (++serial);
    const state = H.createCharacter({ name, gender: 'nu', race: 'pham', age: 18,
      talent: { ngoTinh: 8 }, path: 'phap' }, clock.now, () => .99);
    Object.assign(state, { realm, stage: 1, stone: 1_000_000, equipment: [],
      bag: { 'EQ-001': 2, 'MAT-002': 20, 'PILL-001': 20, 'TAL-001': 20, 'HERB-001': 20, ...bag } });
    state.sect.joined = true; state.sect.id = 'thanhvan';
    state.hp = new H.Game(state).stats().HP; state.mp = new H.Game(state).maxMp();
    await pool.query('INSERT INTO auth.users(id,email) VALUES($1,$2)', [owner, owner + '@example.test']);
    await pool.query(`INSERT INTO game.players
      (id,owner_id,name,name_key,state,revision,schema_version,content_version,rng_seed,rng_counter,
       last_seen_at,created_at,updated_at,combat_power)
      VALUES($1,$2,$3,$4,$5,0,$6,'postgres-test',$7,0,$8,$8,$8,$9)`,
    [id, owner, name, name.toLowerCase(), state, H.VERSION, '00'.repeat(32), clock.now,
      Math.round(new H.Game(state).stats().CP)]);
    return { owner, id };
  }
  return { pool, repo, players, auction, sect, daily, clock, create, queries,
    setHook: value => { hook = value; } };
}

const deferred = () => {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
};
const observe = promise => promise.then(value => ({ status: 'fulfilled', value }),
  reason => ({ status: 'rejected', reason }));

// Hold the first transaction AFTER the SQL acquired its lock. Require a real
// cross-connection wait, or explicitly require that the second call can finish.
async function interleave(f, match, first, second, { blocks = true } = {}) {
  const entered = deferred(), gate = deferred();
  let held = false, ownerPid, timer;
  f.setHook(async (client, text, args, result) => {
    if (!held && match(text, args, result)) {
      held = true; ownerPid = client.processID;
      entered.resolve(); await gate.promise;
    }
  });
  const a = observe(Promise.resolve().then(first));
  let b, settled;
  try {
    const ready = await Promise.race([entered.promise.then(() => true), a.then(() => false),
      new Promise(resolve => { timer = setTimeout(() => resolve(false), 1500); })]);
    clearTimeout(timer);
    assert.ok(ready, 'First call must acquire the expected row/advisory lock.');
    b = observe(Promise.resolve().then(second));
    if (blocks) {
      const deadline = Date.now() + 650;
      let blocked = false;
      do {
        const waiters = await f.pool.query(`SELECT pid FROM pg_stat_activity
          WHERE datname=current_database() AND wait_event_type='Lock'
          AND $1::integer=ANY(pg_blocking_pids(pid))`, [ownerPid]);
        if (waiters.rowCount) { blocked = true; break; }
        await new Promise(resolve => setTimeout(resolve, 10));
      } while (Date.now() < deadline);
      assert.ok(blocked, 'Second transaction must actually wait on the first connection.');
    } else {
      const done = await Promise.race([b.then(() => true), new Promise(resolve => {
        timer = setTimeout(() => resolve(false), 650);
      })]);
      clearTimeout(timer);
      assert.ok(done, 'Independent read/worker must finish before the held row lock is released.');
    }
  } finally {
    clearTimeout(timer); gate.resolve();
    settled = await Promise.all([a, ...(b ? [b] : [])]);
    f.setHook(null);
  }
  return settled;
}

module.exports = { postgresFixture, interleave, localTestUrl, MIGRATIONS };
