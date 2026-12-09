'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PGlite } = require('@electric-sql/pglite');
const H = require('../engine/game.js');
const { PostgresPlayers } = require('../server/repositories/postgres-players.js');
const { MultiplayerService } = require('../server/services/multiplayer-service.js');
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b';
const PA = '10000000-0000-4000-8000-00000000000a', PB = '10000000-0000-4000-8000-00000000000b';
const NOW = 1_800_000_000_000;

test('Postgres: hỗ trợ hai người dùng locks/receipt hiện hữu, chuyển tiền và giữ ba mẻ sau nạp lại', async () => {
  const db = new PGlite();
  try {
    await db.exec(`CREATE SCHEMA game; CREATE SCHEMA auth;
      CREATE TABLE auth.users(id uuid PRIMARY KEY);
      CREATE TABLE game.players(id uuid PRIMARY KEY,owner_id uuid UNIQUE REFERENCES auth.users(id),
        name text,state jsonb,revision bigint,schema_version integer,content_version text,rng_seed text,rng_counter bigint,
        last_seen_at bigint,created_at bigint,updated_at bigint,rate_tokens jsonb DEFAULT '{}',tokens_at bigint DEFAULT 0,combat_power bigint);
      CREATE TABLE game.friendships(owner_a uuid,owner_b uuid,created_at bigint,PRIMARY KEY(owner_a,owner_b));
      CREATE TABLE game.friend_blocks(owner_id uuid,blocked_id uuid,PRIMARY KEY(owner_id,blocked_id));
      CREATE TABLE game.account_bans(owner_id uuid PRIMARY KEY,expires_at timestamptz);
      CREATE TABLE game.account_receipts(owner_id uuid,request_id text,fingerprint text,response jsonb,
        created_at bigint,expires_at bigint,PRIMARY KEY(owner_id,request_id));
      CREATE TABLE game.player_relationships(player_a uuid,player_b uuid,affinity integer,gift_at_a bigint,gift_at_b bigint,
        requested_by uuid,requested_at bigint,PRIMARY KEY(player_a,player_b));
      CREATE TABLE game.player_leaderboard(player_id uuid PRIMARY KEY);`);
    for (const [owner, id, name, branch] of [[A, PA, 'Kiếm Tu', 'kiem'], [B, PB, 'Đan Sư', 'dan']]) {
      const state = H.createCharacter({ name, gender: 'nu', race: 'pham', age: 18, talent: { ngoTinh: 8 }, path: 'phap', branch }, NOW, () => .5);
      state.realm = 3; state.stone = 1000;
      await db.query('INSERT INTO auth.users VALUES ($1)', [owner]);
      await db.query(`INSERT INTO game.players VALUES ($1,$2,$3,$4,0,$5,'test',$6,0,$7,$7,$7,'{}',0,$8)`,
        [id, owner, name, JSON.stringify(state), H.VERSION, '00'.repeat(32), NOW, Math.round(new H.Game(state).stats().CP)]);
    }
    await db.query('INSERT INTO game.friendships VALUES ($1,$2,$3)', [A, B, NOW]);
    const queries = [];
    const client = { queryObject: async ({ text, args }) => { queries.push(text); return db.query(text, args); }, release() {} };
    const repo = new PostgresPlayers({ pool: { connect: async () => client }, clock: () => NOW });
    const service = new MultiplayerService({ repository: repo, clock: () => NOW, contentVersion: 'test' });
    const request = { action: 'requestTutoring', id: B, playerId: PA, targetPlayerId: PB, requestId: 'postgres-tutoring-request' };
    await service.act(A, 'partner', request);
    assert.equal((await service.read(B, 'partner')).data.contacts[0].incomingTutoring, true);
    const accept = { action: 'acceptTutoring', id: A, playerId: PB, targetPlayerId: PA, requestId: 'postgres-tutoring-accept' };
    await service.act(B, 'partner', accept);
    const learner = await repo.get(PA), tutor = await repo.get(PB);
    assert.equal(learner.state.stone, 900); assert.equal(tutor.state.stone, 1100);
    assert.equal(H.normalize(learner.state, NOW).alchemySupport.boost.remaining, 3);
    assert.equal((await service.act(B, 'partner', accept)).replayed, true);
    assert.equal((await repo.get(PA)).state.stone, 900);
    assert.ok(queries.some(text => /ORDER BY owner_id FOR UPDATE/.test(text)));
    assert.equal(Number((await db.query('SELECT count(*) AS n FROM game.account_receipts')).rows[0].n), 2);
    const before = JSON.stringify((await repo.get(PA)).state.alchemySupport);
    await assert.rejects(service.act(B, 'partner', { ...accept, requestId: 'postgres-tutoring-repeat' }), /hiệu lực/i);
    assert.equal(JSON.stringify((await repo.get(PA)).state.alchemySupport), before);
    // Finish the previous contract, then lose the target character while a new offer waits.
    await db.query(`UPDATE game.players SET state=jsonb_set(state,'{alchemySupport}','{"offer":null,"boost":null,"readyAt":0}') WHERE id=$1`, [PA]);
    await service.act(A, 'partner', { ...request, requestId: 'postgres-tutoring-request-next' });
    await db.query('DELETE FROM game.players WHERE id=$1', [PB]);
    const cancel = { action: 'cancelTutoring', id: B, playerId: PA, targetPlayerId: PB, requestId: 'postgres-tutoring-cancel' };
    await service.act(A, 'partner', cancel);
    assert.equal((await repo.get(PA)).state.alchemySupport.offer, null);
    assert.equal((await service.act(A, 'partner', cancel)).replayed, true);
  } finally { await db.close(); }
});
