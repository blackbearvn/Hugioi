'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const { postgresFixture, interleave } = require('./helpers/postgres-fixture.cjs');

const playerLock = id => (sql, args) => /SELECT \* FROM game.players WHERE id = \$1 FOR UPDATE/.test(sql) && args[0] === id;
const ownerLock = owner => (sql, args) => /pg_advisory_xact_lock/.test(sql) && args[0] === owner;
const projectLock = sql => /SELECT \* FROM game.sect_work_projects .*FOR UPDATE/.test(sql);
const stone = async (f, player) => (await f.repo.get(player.id)).state.stone;

test('commerce on independent PostgreSQL connections', { skip: !process.env.HU_TEST_POSTGRES_URL }, async t => {
  const f = await postgresFixture(t);

  async function rewardMail(owner, expiresAt = f.clock.now) {
    const id = crypto.randomUUID();
    await f.pool.query(`INSERT INTO game.account_mail
      (id,owner_id,kind,title,body,attachments,created_at,expires_at)
      VALUES($1,$2,'event','Quà hết hạn','Test',$3,$4,$5)`,
    [id, owner, { stone: 23, items: { 'EQ-DL-001@4~1': 2 } }, f.clock.now - 1000, expiresAt]);
    return id;
  }

  await t.test('expired mail: inbox and background delivery grant once across independent connections', async () => {
    const p = await f.create(), before = await f.repo.get(p.id);
    const mid = await rewardMail(p.owner);
    const results = await interleave(f, ownerLock(p.owner),
      () => f.daily.mail(p.owner), () => f.repo.deliverExpiredMail(p.owner, f.clock.now));
    assert.ok(results.every(r => r.status === 'fulfilled'));
    assert.equal(results[1].value, 0);
    const after = await f.repo.get(p.id);
    assert.equal(after.state.stone, before.state.stone + 23);
    assert.equal(after.state.bag['EQ-DL-001@4~1'], 2);
    assert.equal(after.revision, before.revision + 1);
    assert.equal(after.lastSeenAt, before.lastSeenAt);
    assert.equal(Number((await f.pool.query('SELECT claimed_at FROM game.account_mail WHERE id=$1', [mid])).rows[0].claimed_at), f.clock.now);
  });

  await t.test('expired mail: a manual claim racing expiry is never granted again', async () => {
    const p = await f.create(), before = await f.repo.get(p.id);
    const mid = await rewardMail(p.owner, f.clock.now + 1000);
    const results = await interleave(f, ownerLock(p.owner),
      () => f.daily.claimMail(p.owner, { requestId: 'postgres-expiry-manual', mailId: mid }),
      () => { f.clock.now += 1000; return f.repo.deliverExpiredMail(p.owner, f.clock.now); });
    assert.ok(results.every(r => r.status === 'fulfilled'));
    assert.equal(results[1].value, 0);
    const after = await f.repo.get(p.id);
    assert.equal(after.state.stone, before.state.stone + 23);
    assert.equal(after.state.bag['EQ-DL-001@4~1'], 2);
    assert.equal(after.revision, before.revision + 1);
  });

  await t.test('expired mail: concurrent gameplay keeps both the purchase and the delivered reward', async () => {
    const p = await f.create(), before = await f.repo.get(p.id), game = new H.Game(before.state);
    const code = game.shopStock(f.clock.now).find(k => H.item(k)?.kind === 'MAT');
    await rewardMail(p.owner);
    const results = await interleave(f, playerLock(p.id),
      () => f.players.command(p.owner, p.id, { protocolVersion: C.VERSION,
        requestId: 'postgres-expiry-purchase', expectedRevision: before.revision, type: 'buy', payload: { code, count: 1 } }),
      () => f.repo.deliverExpiredMail(p.owner, f.clock.now));
    assert.ok(results.every(r => r.status === 'fulfilled'));
    assert.equal(results[1].value, 1);
    const after = await f.repo.get(p.id);
    assert.equal(after.state.stone, before.state.stone - H.F.shop_buy_price(game.price(code)) + 23);
    assert.equal(new H.Game(after.state).count(code), game.count(code) + 1);
    assert.equal(after.state.bag['EQ-DL-001@4~1'], 2);
    assert.equal(after.revision, before.revision + 2);
  });

  await t.test('SQL escrow and mail claims preserve a quality-5 alternate-affix inventory key', async () => {
    const code = 'EQ-DL-001@4~1', seller = await f.create({ realm: 2, bag: { [code]: 1 } });
    const lot = (await f.auction.act(seller.owner, {
      action: 'create', requestId: 'postgres-variant-create', code, startingBid: 100
    })).lots[0];
    assert.equal((await f.pool.query('SELECT item_code FROM game.player_auctions WHERE id=$1', [lot.id])).rows[0].item_code, code);
    await f.auction.act(seller.owner, { action: 'cancel', requestId: 'postgres-variant-cancel', lotId: lot.id });
    const mail = (await f.pool.query('SELECT id,attachments FROM game.account_mail WHERE owner_id=$1', [seller.owner])).rows;
    assert.equal(mail.length, 1);
    assert.deepEqual(mail[0].attachments.items, { [code]: 1 });
    await f.daily.claimMail(seller.owner, { requestId: 'postgres-variant-claim', mailId: mail[0].id });
    const after = (await f.repo.get(seller.id)).state;
    assert.equal(after.bag[code], 1); assert.equal(after.bag['EQ-DL-001'] || 0, 0);
  });

  for (const type of ['buy', 'sell']) for (const replay of [false, true]) {
    await t.test(`${type}: competing revisions / replay=${replay} change the wallet and bag once`, async () => {
      const p = await f.create(), before = await f.repo.get(p.id), game = new H.Game(before.state);
      const code = type === 'buy' ? game.shopStock(f.clock.now).find(k => H.item(k)?.kind === 'MAT') : 'EQ-001';
      const body = { protocolVersion: C.VERSION, requestId: crypto.randomUUID(), expectedRevision: before.revision,
        type, payload: { code, ...(type === 'buy' ? { count: 1 } : {}) } };
      const next = { ...body, requestId: replay ? body.requestId : crypto.randomUUID() };
      const results = await interleave(f, playerLock(p.id),
        () => f.players.command(p.owner, p.id, body), () => f.players.command(p.owner, p.id, next));
      assert.equal(results[0].status, 'fulfilled');
      if (replay) {
        assert.equal(results[1].status, 'fulfilled'); assert.equal(results[1].value.replayed, true);
      } else assert.equal(results[1].reason.code, 'REVISION_CONFLICT');
      const after = await f.repo.get(p.id);
      assert.equal(new H.Game(after.state).count(code), game.count(code) + (type === 'buy' ? 1 : -1));
      const debit = type === 'buy' ? H.F.shop_buy_price(game.price(code)) : -game.salePrice(code);
      assert.equal(after.state.stone, before.state.stone - debit);
      assert.equal(Number((await f.pool.query('SELECT count(*) n FROM game.player_receipts WHERE player_id=$1', [p.id])).rows[0].n), 1);
    });
  }

  await t.test('two equal bids, refund claims and parallel settlers cannot double-spend or duplicate delivery', async () => {
    const seller = await f.create(), a = await f.create(), b = await f.create();
    const lotId = (await f.auction.act(seller.owner, {
      action: 'create', requestId: 'postgres-bid-create', code: 'EQ-001', startingBid: 100
    })).result.lotId;
    const aBefore = await stone(f, a), bBefore = await stone(f, b);
    const bids = await interleave(f, (sql, args) => /SELECT \* FROM game.player_auctions WHERE id = \$1 FOR UPDATE/.test(sql) && args[0] === lotId,
      () => f.auction.act(a.owner, { action: 'bid', requestId: 'postgres-bid-first', lotId, amount: 100 }),
      () => f.auction.act(b.owner, { action: 'bid', requestId: 'postgres-bid-second', lotId, amount: 100 }));
    assert.equal(bids[0].status, 'fulfilled'); assert.equal(bids[1].reason.code, 'GAME_RULE_VIOLATION');
    assert.equal(await stone(f, a), aBefore - 100); assert.equal(await stone(f, b), bBefore);
    await f.auction.act(b.owner, { action: 'bid', requestId: 'postgres-bid-raise', lotId, amount: 105 });
    const refund = (await f.pool.query('SELECT id FROM game.account_mail WHERE owner_id=$1', [a.owner])).rows[0];
    const claims = await interleave(f, ownerLock(a.owner),
      () => f.daily.claimMail(a.owner, { requestId: 'postgres-refund-first', mailId: refund.id }),
      () => f.daily.claimMail(a.owner, { requestId: 'postgres-refund-second', mailId: refund.id }));
    assert.equal(claims.filter(r => r.status === 'fulfilled').length, 1);
    assert.equal(await stone(f, a), aBefore);

    f.clock.now += 3600001;
    const readerA = await f.create(), readerB = await f.create();
    const settlers = await interleave(f, (sql, args, result) => /FOR UPDATE SKIP LOCKED/.test(sql) && result.rows.some(r => r.id === lotId),
      () => f.auction.list(readerA.owner), () => f.auction.list(readerB.owner), { blocks: false });
    assert.ok(settlers.every(r => r.status === 'fulfilled'));
    const deliveries = (await f.pool.query(`SELECT owner_id,attachments FROM game.account_mail
      WHERE owner_id=ANY($1::uuid[])`, [[seller.owner, b.owner]])).rows;
    assert.equal(deliveries.length, 2);
    assert.deepEqual(deliveries.find(m => m.owner_id === b.owner).attachments, { stone: 0, items: { 'EQ-001': 1 } });
    assert.deepEqual(deliveries.find(m => m.owner_id === seller.owner).attachments, { stone: 105, items: {} });
    assert.equal((await f.pool.query('SELECT status FROM game.player_auctions WHERE id=$1', [lotId])).rows[0].status, 'sold');
  });

  let projectId, contributors;
  await t.test('two suppliers for the last project unit debit only the winner; completion reward is once per account', async () => {
    const [a, b, c, d] = await Promise.all([f.create(), f.create(), f.create(), f.create()]);
    contributors = [a, b]; projectId = (await f.sect.read(a.owner)).data.project.id;
    const supply = (p, code, quantity) => f.sect.act(p.owner, {
      action: 'supply', playerId: p.id, projectId, code, quantity, requestId: crypto.randomUUID()
    });
    await supply(a, 'MAT-002', 2); await supply(a, 'PILL-001', 1);
    await supply(b, 'PILL-001', 1); await supply(b, 'TAL-001', 1);
    const beforeC = (await f.repo.get(c.id)).state, beforeD = (await f.repo.get(d.id)).state;
    const supplied = await interleave(f, projectLock, () => supply(c, 'TAL-001', 1), () => supply(d, 'TAL-001', 1));
    assert.equal(supplied[0].status, 'fulfilled'); assert.equal(supplied[1].reason.code, 'GAME_RULE_VIOLATION');
    assert.equal((await f.repo.get(c.id)).state.bag['TAL-001'], beforeC.bag['TAL-001'] - 1);
    assert.equal((await f.repo.get(d.id)).state.bag['TAL-001'], beforeD.bag['TAL-001']);
    assert.equal(Number((await f.pool.query('SELECT sum(units) n FROM game.sect_work_contributions WHERE project_id=$1', [projectId])).rows[0].n), 6);
    const claim = requestId => f.sect.act(c.owner, { action: 'claim', playerId: c.id, projectId, requestId });
    const claims = await interleave(f, ownerLock(c.owner), () => claim('postgres-merit-first'), () => claim('postgres-merit-second'));
    assert.equal(claims.filter(r => r.status === 'fulfilled').length, 1);
    assert.equal((await f.repo.get(c.id)).state.sect.contribution, beforeC.sect.contribution + 5 + 10);
  });

  await t.test('project GET finishes while a different account holds the shared project row for an update', async () => {
    assert.ok(projectId && contributors);
    const [a, b] = contributors;
    const results = await interleave(f, projectLock,
      () => f.repo.accountTransact(a.owner, async tx => ({ value: await tx.sectWork.project(projectId, {
        id: projectId, day: projectId.slice(0, 10), sectId: 'thanhvan', title: 'Fixture', slots: [{}, {}, {}], completedAt: null
      }) })),
      () => f.sect.read(b.owner), { blocks: false });
    assert.ok(results.every(r => r.status === 'fulfilled'));
    assert.equal(results[1].value.data.project.id, projectId);
    assert.equal(results[1].value.data.project.slots[2].supplied, 2);
  });

  await t.test('settling 25 sold lots uses bounded SQL calls and never resends the 50 deliveries', async sub => {
    const buyer = await f.create(), reader = await f.create();
    await f.auction.list(reader.owner);
    for (let n = 0; n < 25; n++) {
      const seller = await f.create();
      await f.pool.query(`INSERT INTO game.player_auctions
        (id,seller_owner,seller_name,item_code,realm,starting_bid,current_bid,leader_owner,bid_count,created_at,ends_at,status)
        VALUES($1,$2,'Fixture','EQ-001',0,100,100,$3,1,$4,$5,'open')`,
      [crypto.randomUUID(), seller.owner, buyer.owner, f.clock.now - 7200000, f.clock.now - 1]);
    }
    f.queries.length = 0;
    await f.auction.list(reader.owner);
    sub.diagnostic(`25 sold lots: ${f.queries.length} SQL calls, 50 delivery rows.`);
    assert.ok(f.queries.length <= 20, `Batch settlement used ${f.queries.length} SQL calls; audited baseline was 89.`);
    assert.equal(Number((await f.pool.query('SELECT count(*) n FROM game.account_mail WHERE owner_id=$1', [buyer.owner])).rows[0].n), 25);
    await f.auction.list(reader.owner);
    assert.equal(Number((await f.pool.query('SELECT count(*) n FROM game.account_mail WHERE owner_id=$1', [buyer.owner])).rows[0].n), 25);
  });

  await t.test('failed mail delivery rolls back all lots and earlier batch rows, then retry settles once', async () => {
    const seller = await f.create(), anotherSeller = await f.create(), reader = await f.create();
    const lotId = (await f.auction.act(seller.owner, {
      action: 'create', requestId: 'postgres-rollback-create', code: 'EQ-001', startingBid: 100
    })).result.lotId;
    const secondLotId = (await f.auction.act(anotherSeller.owner, {
      action: 'create', requestId: 'postgres-rollback-second', code: 'EQ-001', startingBid: 100
    })).result.lotId;
    f.clock.now += 3600001;
    const beforeMail = Number((await f.pool.query('SELECT count(*) n FROM game.account_mail')).rows[0].n);
    await f.pool.query(`CREATE SEQUENCE game.audit_delivery_attempt;
      CREATE FUNCTION game.reject_audit_mail() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF nextval('game.audit_delivery_attempt')=2 THEN RAISE EXCEPTION 'forced delivery failure'; END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER reject_audit_mail BEFORE INSERT ON game.account_mail FOR EACH ROW EXECUTE FUNCTION game.reject_audit_mail()`);
    try { await assert.rejects(f.auction.list(reader.owner), /forced delivery failure/); }
    finally { await f.pool.query('DROP TRIGGER reject_audit_mail ON game.account_mail; DROP FUNCTION game.reject_audit_mail(); DROP SEQUENCE game.audit_delivery_attempt'); }
    assert.equal((await f.pool.query('SELECT status FROM game.player_auctions WHERE id=$1', [lotId])).rows[0].status, 'open');
    assert.equal((await f.pool.query('SELECT status FROM game.player_auctions WHERE id=$1', [secondLotId])).rows[0].status, 'open');
    assert.equal(Number((await f.pool.query('SELECT count(*) n FROM game.account_mail')).rows[0].n), beforeMail);
    await f.auction.list(reader.owner);
    assert.equal((await f.pool.query('SELECT status FROM game.player_auctions WHERE id=$1', [lotId])).rows[0].status, 'returned');
    assert.equal(Number((await f.pool.query('SELECT count(*) n FROM game.account_mail WHERE owner_id=$1', [seller.owner])).rows[0].n), 1);
    assert.equal(Number((await f.pool.query('SELECT count(*) n FROM game.account_mail WHERE owner_id=$1', [anotherSeller.owner])).rows[0].n), 1);
  });
});
