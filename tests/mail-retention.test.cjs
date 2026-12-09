'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { PGlite } = require('@electric-sql/pglite');
const { MIGRATIONS } = require('./helpers/postgres-fixture.cjs');
const { PostgresPlayers } = require('../server/repositories/postgres-players.js');
const { PlayerService } = require('../server/services/player-service.js');
const { DailyService } = require('../server/services/daily-service.js');
const H = require('../engine/game.js');
const RETENTION_MIGRATION = '20261206142353_deliver_expired_mail_once.sql';

async function fixture(t, { legacy = false } = {}) {
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY,email text);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
      $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;`);
  for (const name of legacy ? MIGRATIONS.slice(0, MIGRATIONS.indexOf(RETENTION_MIGRATION)) : MIGRATIONS)
    await db.exec(fs.readFileSync('supabase/migrations/' + name, 'utf8'));
  const clock = { now: 1_800_000_000_000 };
  // PGlite có một connection; repository transaction tuần tự như pool một connection.
  let queue = Promise.resolve();
  const pool = { connect: async () => {
    const previous = queue; let release; queue = new Promise(resolve => { release = resolve; }); await previous;
    return { queryObject: ({ text, args }) => db.query(text, args), release };
  } };
  const repo = new PostgresPlayers({ pool, clock: () => clock.now });
  const opts = { repository: repo, clock: () => clock.now, contentVersion: 'mail-security-test' };
  const players = new PlayerService(opts), daily = new DailyService({ ...opts, playerService: players });
  async function owner() { const id = crypto.randomUUID(); await db.query('INSERT INTO auth.users(id) VALUES($1)', [id]); return id; }
  let created = 0;
  async function create(id = null) {
    id ||= await owner(); const ticket = await players.previewCreation(id);
    const p = await players.createPlayer(id, { ticketId: ticket.ticketId, name: ['Vân Lam', 'Vân Hải'][created++], gender: 'nu', talent: { ngoTinh: 8 } });
    return { owner: id, id: p.playerId };
  }
  async function mail(id, attachments, { expired = true, claimed = false, seed = null } = {}) {
    const mid = crypto.randomUUID();
    await db.query(`INSERT INTO game.account_mail(id,owner_id,seed_key,kind,title,body,attachments,created_at,expires_at,claimed_at)
      VALUES($1,$2,$3,'event','Test','Test',$4,$5,$6,$7)`,
    [mid, id, seed, JSON.stringify(attachments), clock.now - 1000, clock.now + (expired ? 0 : 1000), claimed ? clock.now - 1 : null]);
    return mid;
  }
  const cleanup = () => db.query('SELECT game.cleanup_retained_history($1)', [clock.now]);
  return { db, repo, players, daily, clock, owner, create, mail, cleanup };
}

test('SQL: cleanup chuyển quà chưa nhận, giữ chất lượng, không phát lại thư mẫu', async t => {
  const f = await fixture(t), p = await f.create();
  const inbox = await f.daily.mail(p.owner);
  await f.daily.claimMail(p.owner, { requestId: 'claimed-welcome-1', mailId: inbox.mail.items.find(m => m.title.includes('Chào mừng')).id });
  const variant = 'EQ-DL-001@4~1';
  const third = 'EQ-DL-001@4~2';
  await f.mail(p.owner, { stone: 29, items: { [variant]: 2, [third]: 3 } });
  const before = await f.repo.get(p.id);
  f.clock.now += 3 * 86400000 + 1;
  await f.cleanup(); await f.cleanup();
  const after = await f.repo.get(p.id);
  assert.equal(after.state.stone, before.state.stone + 29 + 60); // event chưa nhận, welcome đã nhận
  assert.equal(after.state.bag[variant], 2);
  assert.equal(after.state.bag[third], 3);
  assert.equal(after.lastSeenAt, before.lastSeenAt);
  assert.equal(after.revision, before.revision + 1);
  assert.equal((await f.daily.mail(p.owner)).mail.items.length, 0);
  await f.mail(p.owner, { stone: 100 }, { seed: 'welcome' }); // guard ở SQL, không chỉ service
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.account_mail')).rows[0].n, 0);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.account_mail_seeds')).rows[0].n, 3);
});

test('SQL: danh mục quà đủ vật phẩm runtime, thư Tham ngộ hết hạn nhận đúng một lần', async t => {
  const f = await fixture(t), p = await f.create();
  const catalog = new Map((await f.db.query('SELECT code,name,category FROM game.item_catalog')).rows.map(x => [x.code, x]));
  for (const item of H.ITEMS) assert.ok(catalog.has(item.code), 'Thiếu mã quà: ' + item.code);
  const study = H.ITEMS.filter(x => x.study);
  assert.equal(study.length, 7);
  for (const item of study) {
    assert.deepEqual(catalog.get(item.code), { code: item.code, name: item.name, category: item.category });
  }
  const items = Object.fromEntries(study.map(x => [x.code, 2]));
  const mid = await f.mail(p.owner, { items });
  const before = await f.repo.get(p.id);
  await f.cleanup(); await f.cleanup();
  const after = await f.repo.get(p.id);
  for (const item of study) assert.equal(after.state.bag[item.code], (before.state.bag[item.code] || 0) + 2);
  assert.equal(after.revision, before.revision + 1);
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.account_mail WHERE id=$1', [mid])).rows[0].n, 0);
});

test('SQL: lỗi ghi player hoàn tác dấu nhận, thư quá hạn chờ đến khi có nhân vật', async t => {
  const f = await fixture(t), who = await f.owner();
  const mid = await f.mail(who, { stone: 31, items: { 'HERB-001': 4 } });
  await f.cleanup();
  assert.equal((await f.db.query('SELECT claimed_at FROM game.account_mail WHERE id=$1', [mid])).rows[0].claimed_at, null);
  const p = await f.create(who), before = await f.repo.get(p.id);
  await f.db.exec(`CREATE FUNCTION game.reject_mail_grant() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'forced grant failure'; END $$;
    CREATE TRIGGER reject_mail_grant BEFORE UPDATE ON game.players FOR EACH ROW EXECUTE FUNCTION game.reject_mail_grant();`);
  await assert.rejects(f.cleanup(), /forced grant failure/);
  assert.equal((await f.db.query('SELECT claimed_at FROM game.account_mail WHERE id=$1', [mid])).rows[0].claimed_at, null);
  assert.equal((await f.repo.get(p.id)).state.stone, before.state.stone);
  await f.db.exec('DROP TRIGGER reject_mail_grant ON game.players');
  await f.players.bootstrap(who);
  assert.equal((await f.repo.get(p.id)).state.stone, before.state.stone + 31);
  assert.equal((await f.repo.get(p.id)).state.bag['HERB-001'], before.state.bag['HERB-001'] + 4);
});

test('SQL: đấu giá nhận biến thể thứ ba, giữ khóa cũ và chặn hậu tố sai', async t => {
  const f = await fixture(t), p = await f.create();
  const insert = code => f.db.query(`INSERT INTO game.player_auctions
    (id,seller_owner,seller_name,item_code,realm,starting_bid,current_bid,created_at,ends_at,status)
    VALUES($1,$2,'Seller',$3,2,10,10,$4,$5,'open')`,
  [crypto.randomUUID(), p.owner, code, f.clock.now, f.clock.now + 60000]);
  for (const code of ['EQ-DL-001', 'EQ-DL-001@0', 'EQ-DL-001@4~1', 'EQ-DL-001@1~2']) {
    await insert(code);
    await f.db.query('DELETE FROM game.player_auctions WHERE seller_owner=$1', [p.owner]);
  }
  for (const code of ['EQ-DL-001@0~2', 'EQ-DL-001@4~3', 'EQ-DL-001@4~0'])
    await assert.rejects(insert(code), { code: '23514' });
  for (const role of ['anon', 'authenticated']) {
    await f.db.exec('SET ROLE ' + role);
    await assert.rejects(f.db.query('SELECT game.deliver_expired_mail($1,$2)', [p.owner, f.clock.now]), { code: '42501' });
    await f.db.exec('RESET ROLE');
  }
});

test('SQL: state đầy hoặc quà sai giữ thư, không để mất quà hợp lệ', async t => {
  const f = await fixture(t), p = await f.create();
  const bad = await f.mail(p.owner, { stone: 2, items: { UNKNOWN: 1 } });
  const good = await f.mail(p.owner, { items: { 'HERB-001@4': 1 } });
  await f.db.query(`UPDATE game.players SET state = state || jsonb_build_object('testPadding',
    repeat('x', 65535 - octet_length(convert_to(state::text,'UTF8')) - 19)) WHERE id=$1`, [p.id]);
  await f.cleanup();
  assert.equal((await f.db.query('SELECT count(*) AS n FROM game.account_mail WHERE claimed_at IS NULL')).rows[0].n, 2);
  await f.db.query("UPDATE game.players SET state = state - 'testPadding' WHERE id=$1", [p.id]);
  await f.cleanup();
  assert.equal((await f.repo.get(p.id)).state.bag['HERB-001@4'], 1);
  assert.deepEqual((await f.db.query('SELECT id FROM game.account_mail')).rows.map(r => r.id), [bad]);
  assert.notEqual(bad, good);
});

test('SQL: Auth xóa cascade cả tài khoản và chỉ hoàn đấu giá một lần', async t => {
  const f = await fixture(t), seller = await f.create(), bidder = await f.create();
  await f.daily.mail(seller.owner);
  await f.db.query(`INSERT INTO game.player_auctions(id,seller_owner,seller_name,item_code,realm,
    starting_bid,current_bid,leader_owner,bid_count,created_at,ends_at,status)
    VALUES($1,$2,'Seller','EQ-001',0,10,27,$3,1,$4,$5,'open')`,
  [crypto.randomUUID(), seller.owner, bidder.owner, f.clock.now, f.clock.now + 60000]);
  const admin = { deleteUser: id => f.db.query('DELETE FROM auth.users WHERE id=$1', [id]) };
  await f.players.deleteAccount(seller.owner, { confirm: 'delete-my-account' }, admin);
  await f.players.deleteAccount(seller.owner, { confirm: 'delete-my-account' }, admin);
  for (const table of ['players', 'creation_tickets', 'account_state', 'account_mail', 'account_mail_seeds', 'pavilion_accounts'])
    assert.equal((await f.db.query('SELECT count(*) AS n FROM game.' + table + ' WHERE owner_id=$1', [seller.owner])).rows[0].n, 0, table);
  const refund = (await f.db.query('SELECT attachments FROM game.account_mail WHERE owner_id=$1', [bidder.owner])).rows;
  assert.equal(refund.length, 1); assert.equal(refund[0].attachments.stone, 27);
});

test('SQL: seed ledger backfill và quyền truy cập không mở cho client', async t => {
  const f = await fixture(t, { legacy: true }), who = await f.owner();
  // Tài khoản cũ đã có daily nhưng thư bị retention cũ xóa.
  await f.db.query(`INSERT INTO game.account_state VALUES($1,'{"daily":{}}',$2)`, [who, f.clock.now]);
  await f.db.exec(fs.readFileSync('supabase/migrations/' + RETENTION_MIGRATION, 'utf8'));
  assert.equal((await f.daily.mail(who)).mail.items.length, 0);
  for (const role of ['anon', 'authenticated']) {
    await f.db.exec('SET ROLE ' + role);
    await assert.rejects(f.db.query('SELECT * FROM game.account_mail_seeds'), { code: '42501' });
    await assert.rejects(f.db.query('SELECT game.deliver_expired_mail($1,$2)', [who, f.clock.now]), { code: '42501' });
    await f.db.exec('RESET ROLE');
  }
});
