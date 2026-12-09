'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { PGlite } = require('@electric-sql/pglite');
const H = require('../engine/game.js');
const { PostgresPlayers } = require('../server/repositories/postgres-players.js');
const { SectWorkService } = require('../server/services/sect-work-service.js');
const { PlayerService } = require('../server/services/player-service.js');
const NOW = Date.UTC(2026, 10, 25, 12);
const MIGRATION = 'supabase/migrations/20261125170000_sect_public_works.sql';

async function fixture(t) {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA game; CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY);
    CREATE TABLE game.players(id uuid PRIMARY KEY,owner_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
      name text,state jsonb,revision bigint,schema_version integer,content_version text,rng_seed text,rng_counter bigint,
      last_seen_at bigint,created_at bigint,updated_at bigint,rate_tokens jsonb DEFAULT '{}',tokens_at bigint DEFAULT 0,combat_power bigint);
    CREATE TABLE game.account_state(owner_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,doc jsonb,updated_at bigint);
    CREATE TABLE game.account_receipts(owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,request_id text,
      fingerprint text,response jsonb,created_at bigint,expires_at bigint,PRIMARY KEY(owner_id,request_id));
    CREATE TABLE game.player_receipts(player_id uuid REFERENCES game.players(id) ON DELETE CASCADE);
    CREATE TABLE game.player_leaderboard(player_id uuid PRIMARY KEY);
    CREATE TABLE game.friendships(owner_a uuid,owner_b uuid,created_at bigint,PRIMARY KEY(owner_a,owner_b));
    CREATE TABLE game.friend_blocks(owner_id uuid,blocked_id uuid,PRIMARY KEY(owner_id,blocked_id));
    CREATE TABLE game.account_bans(owner_id uuid PRIMARY KEY,expires_at timestamptz);
    CREATE TABLE game.creation_tickets(id uuid PRIMARY KEY,owner_id uuid);
    CREATE TABLE game.pavilion_accounts(owner_id uuid PRIMARY KEY,version bigint,balance bigint,total_earned bigint,rebirths bigint,upgrades jsonb,relics jsonb);
    CREATE TABLE game.world_chat_messages(id bigint,owner_id uuid,sender_name text,body text,created_at bigint);
    CREATE TABLE game.world_chat_presence(owner_id uuid PRIMARY KEY);
    CREATE TABLE game.account_mail(id uuid,owner_id uuid,seed_key text,kind text,title text,body text,attachments jsonb,created_at bigint,expires_at bigint,claimed_at bigint);
    CREATE TABLE game.item_catalog(code text PRIMARY KEY, name text, category text);
    CREATE TABLE game.admin_audit_log(id bigint,created_at timestamptz);
    CREATE TABLE game.admin_action_receipts(admin_user_id uuid,request_id uuid,action text,target_id text,response jsonb,created_at timestamptz);
  `);
  await db.exec(fs.readFileSync('supabase/migrations/20261125150000_official_social.sql', 'utf8'));
  await db.exec(fs.readFileSync('supabase/migrations/20261125130000_player_auctions.sql', 'utf8'));
  await db.exec(fs.readFileSync(MIGRATION, 'utf8'));
  await db.exec(fs.readFileSync('supabase/migrations/20261126120000_history_retention_3d.sql', 'utf8'));
  await db.exec(fs.readFileSync('supabase/migrations/20261126130000_strict_mail_retention_3d.sql', 'utf8'));
  await db.exec(fs.readFileSync('supabase/migrations/20261126140000_align_admin_audit_retention_3d.sql', 'utf8'));
  await db.exec(fs.readFileSync('supabase/migrations/20261115090100_admin_item_catalog.sql', 'utf8'));
  await db.exec(fs.readFileSync('supabase/migrations/20261206142353_deliver_expired_mail_once.sql', 'utf8'));
  const queries = [], clock = { now: NOW };
  let queue = Promise.resolve();
  const pool = { connect: async () => {
    const before = queue;
    let release;
    queue = new Promise(resolve => { release = resolve; });
    await before;
    return { queryObject: async ({ text, args }) => { queries.push(text); return db.query(text, args); }, release };
  } };
  const repo = new PostgresPlayers({ pool, clock: () => clock.now });
  const service = new SectWorkService({ repository: repo, clock: () => clock.now, contentVersion: 'test' });
  let serial = 0;
  async function create(owner = crypto.randomUUID(), sect = 'thanhvan') {
    await db.query('INSERT INTO auth.users VALUES ($1) ON CONFLICT DO NOTHING', [owner]);
    const id = crypto.randomUUID(), name = 'Hữu ' + (++serial);
    const state = H.createCharacter({ name, gender: 'nu', race: 'pham', age: 18, talent: { ngoTinh: 8 } }, clock.now, () => .5);
    state.sect.joined = !!sect; state.sect.id = sect;
    Object.assign(state.bag, { 'MAT-002': 10, 'PILL-001': 10, 'TAL-001': 10, 'HERB-001': 10 });
    await db.query(`INSERT INTO game.players VALUES ($1,$2,$3,$4,0,$5,'test',$6,0,$7,$7,$7,'{}',0,$8)`,
      [id, owner, name, JSON.stringify(state), H.VERSION, '00'.repeat(32), clock.now, Math.round(new H.Game(state).stats().CP)]);
    return { id, owner };
  }
  const read = p => service.read(p.owner);
  const supply = async (p, slot, quantity, requestId = crypto.randomUUID()) => {
    const view = await read(p);
    return service.act(p.owner, { action: 'supply', playerId: p.id, projectId: view.data.project.id,
      code: view.data.project.slots[slot].codes[0], quantity, requestId });
  };
  return { db, repo, service, clock, create, read, supply, queries };
}

test('Postgres supplies, receipt replay and final-unit race commit exactly once with stable lock ordering', async t => {
  const f = await fixture(t), a = await f.create(), b = await f.create(), c = await f.create(), d = await f.create();
  const before = await f.repo.get(a.id), id = crypto.randomUUID();
  const first = await f.supply(a, 0, 2, id);
  const replay = await f.supply(a, 0, 2, id);
  assert.equal(replay.replayed, true);
  assert.equal(first.state.bag['MAT-002'], 8);
  assert.equal(replay.state.sect.contribution, 10);
  assert.equal((await f.repo.get(a.id)).lastSeenAt, before.lastSeenAt);
  await f.supply(a, 1, 1); await f.supply(b, 1, 1); await f.supply(b, 2, 1);
  const races = await Promise.allSettled([f.supply(c, 2, 1), f.supply(d, 2, 1)]);
  assert.equal(races.filter(r => r.status === 'fulfilled').length, 1);
  assert.equal((await f.read(c)).data.project.slots[2].supplied, 2);
  assert.equal(Number((await f.db.query('SELECT sum(units) AS n FROM game.sect_work_contributions')).rows[0].n), 6);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.account_receipts')).rows[0].n, 5);
  const owner = f.queries.findIndex(q => /pg_advisory_xact_lock/.test(q));
  const account = f.queries.findIndex(q => /SELECT doc .*FOR UPDATE/.test(q));
  const player = f.queries.findIndex(q => /SELECT \* FROM game.players .*FOR UPDATE/.test(q));
  const shared = f.queries.findIndex(q => /SELECT \* FROM game.sect_work_projects .*FOR UPDATE/.test(q));
  assert.ok(owner >= 0 && account > owner && player > account && shared > player);
});

test('Postgres project updates and merit roll back when contribution persistence fails', async t => {
  const f = await fixture(t), p = await f.create(), initial = await f.read(p);
  const before = await f.repo.get(p.id);
  await f.db.exec(`CREATE FUNCTION game.reject_supply() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'forced contribution failure'; END $$;
    CREATE TRIGGER reject_supply BEFORE INSERT ON game.sect_work_contributions FOR EACH ROW EXECUTE FUNCTION game.reject_supply();`);
  await assert.rejects(f.supply(p, 0, 1), /forced contribution failure/);
  assert.deepEqual(await f.repo.get(p.id), before);
  const after = await f.read(p);
  assert.equal(after.data.project.slots[0].supplied, 0);
  assert.equal(after.data.factions[0].reputation, 0);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.sect_work_projects')).rows[0].n, 0);
  assert.equal(after.data.project.id, initial.data.project.id);
});

test('account export includes auction activity and erasure settles escrow before removing its owner links', async t => {
  const f = await fixture(t), erased = await f.create(), bidder = await f.create(), seller = await f.create();
  const lots = [
    { id: crypto.randomUUID(), seller: erased.owner, sellerName: 'Erased seller', item: 'EQ-001', bid: 150, leader: bidder.owner, status: 'open', count: 2, at: 101 },
    { id: crypto.randomUUID(), seller: seller.owner, sellerName: 'Seller', item: 'EQ-002', bid: 250, leader: erased.owner, status: 'open', count: 1, at: 102 },
    { id: crypto.randomUUID(), seller: seller.owner, sellerName: 'Seller', item: 'EQ-003', bid: 350, leader: erased.owner, status: 'sold', count: 2, at: 103 },
    { id: crypto.randomUUID(), seller: erased.owner, sellerName: 'Erased seller', item: 'EQ-004', bid: 450, leader: seller.owner, status: 'sold', count: 3, at: 104 },
    { id: crypto.randomUUID(), seller: seller.owner, sellerName: 'Seller', item: 'EQ-005', bid: 550, leader: bidder.owner, status: 'sold', count: 4, at: 105 }
  ];
  for (const lot of lots) await f.db.query(`INSERT INTO game.player_auctions
    (id,seller_owner,seller_name,item_code,realm,starting_bid,current_bid,leader_owner,bid_count,created_at,ends_at,status,settled_at)
    VALUES ($1,$2,$3,$4,0,100,$5,$6,$7,$8,$9,$10,$11)`, [
    lot.id, lot.seller, lot.sellerName, lot.item, lot.bid, lot.leader, lot.count, lot.at, lot.at + 3600000,
    lot.status, lot.status === 'open' ? null : lot.at + 3600000
  ]);

  const exported = await f.repo.exportOwnerData(erased.owner);
  assert.deepEqual(exported.auctionHistory.map(lot => [lot.id, lot.activity, lot.itemCode]), [
    [lots[0].id, 'seller', 'EQ-001'], [lots[1].id, 'bidder', 'EQ-002'],
    [lots[2].id, 'bidder', 'EQ-003'], [lots[3].id, 'seller', 'EQ-004']
  ]);
  assert.ok(exported.auctionHistory.every(lot => !('sellerOwner' in lot) && !('leaderOwner' in lot)));
  const publicExport = await new PlayerService({ repository: f.repo, clock: () => f.clock.now, contentVersion: 'test' }).exportData(erased.owner);
  assert.deepEqual(publicExport.auctionHistory.map(lot => [lot.id, lot.activity]), [
    [lots[0].id, 'seller'], [lots[1].id, 'bidder'], [lots[2].id, 'bidder'], [lots[3].id, 'seller']
  ]);

  await f.db.exec(`CREATE FUNCTION game.reject_auction_close() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'forced auction settlement failure'; END $$;
    CREATE TRIGGER reject_auction_close BEFORE UPDATE ON game.player_auctions
      FOR EACH ROW WHEN (OLD.status = 'open') EXECUTE FUNCTION game.reject_auction_close();`);
  await assert.rejects(f.repo.deleteOwnerData(erased.owner), /forced auction settlement failure/);
  assert.equal(Number((await f.db.query('SELECT count(*) AS n FROM game.account_mail')).rows[0].n), 0);
  assert.equal((await f.db.query('SELECT status FROM game.player_auctions WHERE id=$1', [lots[0].id])).rows[0].status, 'open');
  await f.db.exec('DROP TRIGGER reject_auction_close ON game.player_auctions; DROP FUNCTION game.reject_auction_close();');

  await f.repo.deleteOwnerData(erased.owner);
  const retained = await f.db.query(`SELECT id,seller_owner,leader_owner,status FROM game.player_auctions ORDER BY created_at`);
  assert.deepEqual(retained.rows.map(row => [row.id, row.seller_owner, row.leader_owner, row.status]), [
    [lots[1].id, seller.owner, null, 'cancelled'],
    [lots[2].id, seller.owner, null, 'sold'],
    [lots[4].id, seller.owner, bidder.owner, 'sold']
  ]);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.account_mail')).rows[0].n, 2);
  const bidRefund = (await f.db.query('SELECT attachments FROM game.account_mail WHERE owner_id=$1', [bidder.owner])).rows[0];
  const itemRefund = (await f.db.query('SELECT attachments FROM game.account_mail WHERE owner_id=$1', [seller.owner])).rows[0];
  assert.deepEqual(bidRefund.attachments, { stone: 150, items: {} });
  assert.deepEqual(itemRefund.attachments, { stone: 0, items: { 'EQ-002': 1 } });
  assert.equal((await f.repo.deleteOwnerData(erased.owner)).auctions, 0);
});

test('three-day cleanup removes old records but preserves live escrow and current progression', async t => {
  const f = await fixture(t), a = await f.create(), b = await f.create();
  const cutoff = NOW - 3 * 86400000;
  const pastDay = new Date(NOW).toISOString().slice(0, 10);
  const oldDay = new Date(Date.parse(pastDay + 'T00:00:00Z') - 4 * 86400000).toISOString().slice(0, 10);
  const freshDay = new Date(Date.parse(pastDay + 'T00:00:00Z') - 1 * 86400000).toISOString().slice(0, 10);
  const oldMail = crypto.randomUUID(), recentMail = crypto.randomUUID(), pendingReward = crypto.randomUUID();
  await f.db.query(`INSERT INTO game.account_mail
    (id,owner_id,kind,title,body,attachments,created_at,expires_at,claimed_at)
    VALUES ($1,$2,'event','old claimed','old','{}',$3,NULL,$6),
      ($4,$2,'event','new','new','{}',$5,NULL,NULL),
      ($7,$2,'event','pending reward','pending','{"stone":1}',$3,NULL,NULL)`,
  [oldMail, a.owner, cutoff - 1, recentMail, cutoff + 1, cutoff - 1, pendingReward]);

  const lots = [
    { id: crypto.randomUUID(), status: 'sold', created: cutoff - 1000, settled: cutoff - 1 },
    { id: crypto.randomUUID(), status: 'sold', created: cutoff + 1000, settled: cutoff + 1 },
    { id: crypto.randomUUID(), status: 'open', created: cutoff - 100000, settled: null }
  ];
  for (const [i, lot] of lots.entries()) await f.db.query(`INSERT INTO game.player_auctions
    (id,seller_owner,seller_name,item_code,realm,starting_bid,current_bid,bid_count,created_at,ends_at,status,settled_at)
    VALUES ($1,$2,'Seller',$3,0,1,1,0,$4,$5,$6,$7)`, [
    lot.id, a.owner, `EQ-${String(i + 1).padStart(3, '0')}`, lot.created, NOW + 60000, lot.status, lot.settled
  ]);
  await f.db.query(`INSERT INTO game.arena_matches(id,challenger_id,defender_id,created_at,result)
    VALUES ($1,$2,$3,$4,'{}'::jsonb),($5,$2,$3,$6,'{}'::jsonb)`, [
    crypto.randomUUID(), a.id, b.id, cutoff - 1, crypto.randomUUID(), cutoff + 1
  ]);

  const oldProject = 'old-retention-project', freshProject = 'fresh-retention-project';
  await f.db.query(`INSERT INTO game.sect_work_projects(id,day,sect_id,title,slots)
    VALUES ($1,$2,'thanhvan','old','[{}, {}, {}]'::jsonb),($3,$4,'huyetsat','fresh','[{}, {}, {}]'::jsonb)`,
  [oldProject, oldDay, freshProject, freshDay]);
  await f.db.query(`INSERT INTO game.sect_work_contributions(project_id,day,owner_id,player_id,name,units,supplied_at)
    VALUES ($1,$2,$3,$4,'Old',1,$5),($6,$7,$3,$4,'Fresh',1,$8)`,
  [oldProject, oldDay, a.owner, a.id, cutoff - 1, freshProject, freshDay, cutoff + 1]);
  await f.db.query(`INSERT INTO game.faction_reputation(owner_id,sect_id,reputation,updated_at)
    VALUES ($1,'thanhvan',77,$2)`, [a.owner, cutoff - 100000000]);

  await f.db.query(`INSERT INTO game.admin_audit_log(id,created_at) VALUES
    (1,to_timestamp($1::double precision / 1000)),(2,to_timestamp($2::double precision / 1000))`, [cutoff - 1, cutoff + 1]);
  await f.db.query(`INSERT INTO game.admin_action_receipts(admin_user_id,request_id,action,response,created_at) VALUES
    ($1,$2,'old','{}'::jsonb,to_timestamp($3::double precision / 1000)),
    ($1,$4,'new','{}'::jsonb,to_timestamp($5::double precision / 1000))`,
  [a.owner, crypto.randomUUID(), cutoff - 1, crypto.randomUUID(), cutoff + 1]);

  await f.db.query('SELECT game.cleanup_retained_history($1)', [NOW]);
  assert.deepEqual((await f.db.query('SELECT id FROM game.account_mail ORDER BY id')).rows.map(r => r.id), [recentMail]);
  assert.deepEqual((await f.db.query('SELECT id,status FROM game.player_auctions ORDER BY id')).rows
    .map(r => [r.id, r.status]).sort(), [[lots[1].id, 'sold'], [lots[2].id, 'open']].sort());
  assert.equal(Number((await f.db.query('SELECT count(*) AS n FROM game.arena_matches WHERE created_at < $1', [cutoff])).rows[0].n), 0);
  assert.deepEqual((await f.db.query('SELECT id FROM game.sect_work_projects ORDER BY id')).rows.map(r => r.id), [freshProject]);
  assert.equal(Number((await f.db.query('SELECT count(*) AS n FROM game.sect_work_contributions')).rows[0].n), 1);
  assert.equal(Number((await f.db.query('SELECT count(*) AS n FROM game.faction_reputation')).rows[0].n), 1);
  assert.equal(Number((await f.db.query('SELECT count(*) AS n FROM game.admin_audit_log')).rows[0].n), 1);
  assert.equal(Number((await f.db.query('SELECT count(*) AS n FROM game.admin_action_receipts')).rows[0].n), 1);
});

test('mail expires after three days and unclaimed rewards reach the bag before removal', async t => {
  const f = await fixture(t), p = await f.create();
  const mailId = crypto.randomUUID(), recent = NOW - 1000, old = NOW - 3 * 86400000 - 1;
  await f.db.query(`INSERT INTO game.account_mail
    (id,owner_id,kind,title,body,attachments,created_at,expires_at)
    VALUES ($1,$2,'event','new reward','new','{"stone":1}',$3,NULL)`, [mailId, p.owner, recent]);
  const expectedExpiry = recent + 3 * 86400000;
  const result = await f.repo.accountTransact(p.owner, async tx => {
    const mail = await tx.mail.list();
    return { value: { expiresAt: mail[0].expiresAt, claimed: await tx.mail.claim(mailId, NOW) } };
  }, { now: NOW });
  assert.deepEqual(result, { expiresAt: expectedExpiry, claimed: true });

  const expiredId = crypto.randomUUID();
  await f.db.query(`INSERT INTO game.account_mail
    (id,owner_id,kind,title,body,attachments,created_at,expires_at)
    VALUES ($1,$2,'event','old reward','old','{"stone":1}',$3,NULL)`, [expiredId, p.owner, old]);
  const beforeDelivery = await f.repo.get(p.id);
  const cannotClaim = await f.repo.accountTransact(p.owner, async tx =>
    ({ value: { claimed: await tx.mail.claim(expiredId, NOW) } }), { now: NOW });
  assert.deepEqual(cannotClaim, { claimed: false });
  assert.equal((await f.repo.get(p.id)).state.stone, beforeDelivery.state.stone + 1);
  await f.db.query('SELECT game.cleanup_retained_history($1)', [NOW]);
  assert.equal(Number((await f.db.query('SELECT count(*) AS n FROM game.account_mail WHERE id=$1', [expiredId])).rows[0].n), 0);
});

test('Postgres cap and reputation survive deleting a character; export and erasure include account society records', async t => {
  const f = await fixture(t), a = await f.create(), b = await f.create();
  await f.supply(a, 0, 2); await f.supply(a, 1, 1);
  await f.supply(b, 1, 1); const completed = await f.supply(b, 2, 2);
  await f.db.query('DELETE FROM game.players WHERE id=$1', [a.id]);
  const next = await f.create(a.owner, 'huyetsat');
  assert.equal((await f.read(next)).data.participation.remaining, 0);
  assert.equal((await f.read(next)).data.factions[0].reputation, 3);
  await assert.rejects(f.supply(next, 0, 1), /hạn mức/);
  await f.db.query(`UPDATE game.players SET state=jsonb_set(state,'{sect,id}','"thanhvan"') WHERE id=$1`, [next.id]);
  await assert.rejects(f.service.act(next.owner, { action: 'claim', playerId: next.id,
    projectId: completed.data.project.id, requestId: crypto.randomUUID() }), /đạo thân.*chưa góp/i);
  const exported = await f.repo.exportOwnerData(a.owner);
  assert.equal(exported.sectWorks.length, 1);
  assert.equal(exported.sectWorks[0].units, 3);
  assert.equal(exported.factionReputation[0].reputation, 3);
  const players = new PlayerService({ repository: f.repo, clock: () => f.clock.now, contentVersion: 'test' });
  const publicExport = await players.exportData(a.owner);
  assert.equal(publicExport.sectWorks[0].units, 3);
  assert.equal(publicExport.factionReputation[0].reputation, 3);
  const erased = await players.eraseData(a.owner, { confirm: 'delete-my-game-data' });
  assert.equal(erased.sectWorks, 1);
  assert.equal(erased.factionReputation, 1);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.sect_work_contributions WHERE owner_id=$1', [a.owner])).rows[0].n, 0);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.faction_reputation WHERE owner_id=$1', [a.owner])).rows[0].n, 0);
  assert.equal((await f.read(b)).data.project.slots.reduce((n, s) => n + s.supplied, 0), 6);
});

test('society migration restricts direct client access and retains contributed progress after account deletion', async t => {
  const f = await fixture(t), p = await f.create();
  await f.supply(p, 0, 2);
  for (const role of ['anon', 'authenticated']) {
    await f.db.exec('SET ROLE ' + role);
    for (const table of ['sect_work_projects', 'sect_work_contributions', 'faction_reputation']) {
      await assert.rejects(f.db.query('SELECT * FROM game.' + table), /permission denied/);
      await assert.rejects(f.db.query('DELETE FROM game.' + table), /permission denied/);
    }
    await f.db.exec('RESET ROLE');
  }
  const rls = (await f.db.query(`SELECT relname,relrowsecurity FROM pg_class WHERE relname IN
    ('sect_work_projects','sect_work_contributions','faction_reputation')`)).rows;
  assert.ok(rls.every(r => r.relrowsecurity));
  await f.db.query('DELETE FROM auth.users WHERE id=$1', [p.owner]);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.sect_work_contributions')).rows[0].n, 0);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.faction_reputation')).rows[0].n, 0);
  const project = (await f.db.query('SELECT slots FROM game.sect_work_projects')).rows[0];
  assert.equal(project.slots[0].supplied, 2);
});
