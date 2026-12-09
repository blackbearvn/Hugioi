'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require('@electric-sql/pglite');
const H = require('../engine/game.js');
const { PostgresPlayers } = require('../server/repositories/postgres-players.js');
const { MultiplayerService } = require('../server/services/multiplayer-service.js');
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b';
const PA = '10000000-0000-4000-8000-00000000000a', PB = '10000000-0000-4000-8000-00000000000b';
const NOW = 1_800_000_000_000;

test('Postgres: kết duyên hai phía, receipt, rollback, roster, cascade và quyền private', async () => {
  const db = new PGlite();
  try {
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA game; CREATE SCHEMA auth;
      CREATE TABLE auth.users(id uuid PRIMARY KEY);
      CREATE TABLE game.players(id uuid PRIMARY KEY,owner_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
        name text,state jsonb,revision bigint,schema_version integer,content_version text,rng_seed text,rng_counter bigint,
        last_seen_at bigint,created_at bigint,updated_at bigint,rate_tokens jsonb DEFAULT '{}',tokens_at bigint DEFAULT 0,combat_power bigint);
      CREATE TABLE game.friendships(owner_a uuid,owner_b uuid,created_at bigint,PRIMARY KEY(owner_a,owner_b));
      CREATE TABLE game.friend_blocks(owner_id uuid,blocked_id uuid,PRIMARY KEY(owner_id,blocked_id));
      CREATE TABLE game.account_bans(owner_id uuid PRIMARY KEY,expires_at timestamptz);
      CREATE TABLE game.account_receipts(owner_id uuid,request_id text,fingerprint text,response jsonb,
        created_at bigint,expires_at bigint,PRIMARY KEY(owner_id,request_id));
      CREATE TABLE game.player_leaderboard(player_id uuid PRIMARY KEY);
    `);
    await db.exec(fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261125150000_official_social.sql'), 'utf8'));
    const profile = { name: 'Vân Lam', gender: 'nu', race: 'pham', age: 18, roots: [72,61,45,44,33], rootType: 'Song', talent: { ngoTinh: 8 } };
    for (const [owner, id, name] of [[A, PA, 'Vân Lam'], [B, PB, 'Minh Anh']]) {
      const state = H.createCharacter({ ...profile, name }, NOW, () => .5);
      state.realm = 3; state.stage = 1; state.stone = 1000000; state.qi = 0;
      state.sect.joined = true; state.sect.id = 'huyetsat'; state.sect.earned = 100;
      await db.query('INSERT INTO auth.users VALUES ($1)', [owner]);
      await db.query(`INSERT INTO game.players VALUES ($1,$2,$3,$4,0,$5,'test',$6,0,$7,$7,$7,'{}',0,$8)`,
        [id, owner, name, JSON.stringify(state), H.VERSION, '00'.repeat(32), NOW, Math.round(new H.Game(state).stats().CP)]);
    }
    await db.query('INSERT INTO game.friendships VALUES ($1,$2,$3)', [A, B, NOW]);
    const queries = [];
    const client = { queryObject: async ({ text, args }) => { queries.push(text); return db.query(text, args); }, release() {} };
    const clock = { now: NOW };
    const repo = new PostgresPlayers({ pool: { connect: async () => client }, clock: () => clock.now });
    const service = new MultiplayerService({ repository: repo, clock: () => clock.now, contentVersion: 'test' });
    let serial = 0;
    const act = (owner, action, target, requestId = 'postgres-social-' + (++serial)) => service.act(owner, 'partner',
      { action, id: target, playerId: owner === A ? PA : PB, targetPlayerId: target === A ? PA : PB, requestId });
    for (let i = 0; i < 8; i++) { await act(A, 'gift', B); clock.now += 60000; }
    await act(A, 'invite', B);
    await act(B, 'accept', A);
    const paired = (await db.query(`SELECT state#>>'{social,partner,playerId}' AS partner FROM game.players ORDER BY owner_id`)).rows;
    assert.deepEqual(paired.map(x => x.partner), [PB, PA]);
    const first = await act(A, 'cultivate', B, 'postgres-cultivate-once');
    const replay = await act(A, 'cultivate', B, 'postgres-cultivate-once');
    assert.ok(first.result.gain > 0);
    assert.equal(replay.replayed, true);
    assert.equal(replay.state.qi, first.state.qi);
    const before = (await repo.get(PA)).state.stone;
    await assert.rejects(repo.socialTransact(A, B, async tx => {
      const rec = tx.records.get(A); rec.state.stone = 0; rec.revision++;
      await tx.save(rec, clock.now); throw Error('forced rollback');
    }, { now: clock.now }), /forced rollback/);
    assert.equal((await repo.get(PA)).state.stone, before);
    const roster = (await service.read(A, 'sect')).data;
    assert.equal(roster.memberCount, 2);
    assert.equal(roster.totalContribution, 200);
    assert.ok(queries.some(sql => /ORDER BY owner_id FOR UPDATE/.test(sql)), 'row locks use stable ordering');
    // The caller still gets their rank even outside the displayed top 50.
    await db.exec(`INSERT INTO auth.users SELECT ('30000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid FROM generate_series(1,55) i;
      INSERT INTO game.players SELECT ('40000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,
        ('30000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'Đồng môn '||i,
        jsonb_set(state,'{sect,earned}','200'),revision,schema_version,content_version,rng_seed,rng_counter,
        last_seen_at,created_at,updated_at,rate_tokens,tokens_at,combat_power FROM game.players,generate_series(1,55) i WHERE id='${PA}';`);
    const outside=(await service.read(A,'sect')).data;
    assert.equal(outside.members.length,50);assert.equal(outside.memberCount,57);assert.equal(outside.me.rank,56);
    // Both ordinary gameplay reads and social reads must drop the cached buff.
    await db.query(`UPDATE game.players SET state=jsonb_set(state,'{death}','{"cause":"pvp","at":1800000000000}') WHERE id=$1`, [PB]);
    assert.equal((await repo.get(PA)).state.social.partner, null);
    await db.query('DELETE FROM game.players WHERE id=$1', [PB]);
    assert.equal(Number((await db.query('SELECT count(*) AS n FROM game.player_relationships')).rows[0].n), 0);
    await db.exec('SET ROLE authenticated');
    await assert.rejects(db.query('SELECT * FROM game.player_relationships'), /permission denied/);
    await db.exec('RESET ROLE');
  } finally { await db.close(); }
});
