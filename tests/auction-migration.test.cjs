/* PostgreSQL schema rules and account-delete settlement for the shared auction. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require('@electric-sql/pglite');

const MIGRATION = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261125130000_player_auctions.sql'), 'utf8');
const VARIANT_MIGRATION = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261206122714_preserve_auction_item_variants.sql'), 'utf8');
const A = '00000000-0000-4000-8000-00000000000a';
const B = '00000000-0000-4000-8000-00000000000b';
const C = '00000000-0000-4000-8000-00000000000c';

async function database() {
  const db = new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated;
    CREATE SCHEMA auth; CREATE SCHEMA game;
    CREATE TABLE auth.users(id uuid PRIMARY KEY);
    CREATE TABLE game.account_mail(
      id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      seed_key text, kind text NOT NULL CHECK(kind IN ('system','event','support','compensation')),
      title text NOT NULL, body text NOT NULL, attachments jsonb NOT NULL,
      created_at bigint NOT NULL, expires_at bigint
    );`);
  await db.exec(MIGRATION);
  for (const id of [A, B, C]) await db.query('INSERT INTO auth.users VALUES ($1)', [id]);
  return db;
}

test('variant migration preserves legacy lots, validates inventory suffixes and returns the exact key on account deletion', async () => {
  const db = await database();
  try {
    const insert = `INSERT INTO game.player_auctions
      (id,seller_owner,seller_name,item_code,realm,starting_bid,current_bid,leader_owner,bid_count,created_at,ends_at,status)
      VALUES ($1,$2,'Seller',$3,2,100,100,$4,1,1,3600001,'open')`;
    await db.query(insert, ['10000000-0000-4000-8000-000000000011', A, 'EQ-001', B]);
    await db.exec(VARIANT_MIGRATION);
    assert.equal((await db.query('SELECT item_code FROM game.player_auctions WHERE seller_owner=$1', [A])).rows[0].item_code, 'EQ-001');
    await db.query('DELETE FROM game.player_auctions');
    let n = 20;
    for (const key of ['EQ-001', 'EQ-001@0', 'EQ-001@4', 'EQ-DL-001@1~1', 'EQ-DL-001@4~1']) {
      const id = '10000000-0000-4000-8000-' + String(n++).padStart(12, '0');
      await db.query(insert, [id, A, key, B]);
      await db.query('DELETE FROM game.player_auctions WHERE id=$1', [id]);
    }
    for (const key of ['EQ-001@5', 'EQ-001@-1', 'EQ-001@01', 'EQ-001@4~2', 'EQ-001@0~1', 'EQ-001@4@1', 'EQ-001~1', 'EQ-001@4\n']) {
      await assert.rejects(db.query(insert, ['10000000-0000-4000-8000-000000000099', A, key, B]), { code: '23514' }, key);
    }
    const variant = 'EQ-DL-001@4~1';
    await db.query(insert, ['10000000-0000-4000-8000-000000000100', A, variant, B]);
    await db.query('DELETE FROM auth.users WHERE id=$1', [B]);
    const mail = (await db.query('SELECT attachments FROM game.account_mail WHERE owner_id=$1', [A])).rows;
    assert.deepEqual(mail.map(m => m.attachments.items), [{ [variant]: 1 }]);
    assert.equal((await db.query(`SELECT relrowsecurity FROM pg_class WHERE oid='game.player_auctions'::regclass`)).rows[0].relrowsecurity, true);
  } finally { await db.close(); }
});

test('migration enforces one open lot per seller and returns held bids when an account is deleted', async () => {
  const db = await database();
  try {
    const insert = `INSERT INTO game.player_auctions
      (id,seller_owner,seller_name,item_code,realm,starting_bid,current_bid,leader_owner,bid_count,created_at,ends_at,status)
      VALUES ($1,$2,'Seller','EQ-001',0,100,100,$3,1,1,3600001,'open')`;
    await db.query(insert, ['10000000-0000-4000-8000-000000000001', A, B]);
    await assert.rejects(db.query(insert, ['10000000-0000-4000-8000-000000000002', A, C]));
    await db.query('DELETE FROM auth.users WHERE id = $1', [A]);
    const refund = await db.query('SELECT owner_id,attachments->>\'stone\' AS stone FROM game.account_mail');
    assert.deepEqual(refund.rows.map(x => [x.owner_id, Number(x.stone)]), [[B, 100]]);

    await db.query(insert, ['10000000-0000-4000-8000-000000000003', C, B]);
    await db.query('DELETE FROM auth.users WHERE id = $1', [B]);
    const returned = await db.query(`SELECT owner_id, attachments->'items'->>'EQ-001' AS qty
      FROM game.account_mail WHERE owner_id = $1 ORDER BY created_at, id`, [C]);
    assert.equal(Number(returned.rows.at(-1).qty), 1);
    const cancelled = await db.query(`SELECT status, leader_owner FROM game.player_auctions
      WHERE id = '10000000-0000-4000-8000-000000000003'`);
    assert.equal(cancelled.rows[0].status, 'cancelled');
    assert.equal(cancelled.rows[0].leader_owner, null);
  } finally { await db.close(); }
});
