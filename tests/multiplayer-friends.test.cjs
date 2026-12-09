'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ts=require('typescript');
const {PGlite}=require('@electric-sql/pglite');
const {webcrypto}=require('node:crypto');
const H=require('../engine/game.js');
const A='00000000-0000-4000-8000-00000000000a',B='00000000-0000-4000-8000-00000000000b';

test('friends Edge thật: hủy kết bạn hoặc chặn xóa đạo lữ cả hai phía trong giao dịch PostgreSQL',async()=>{
  const code=ts.transpileModule(fs.readFileSync('supabase/functions/api/friends.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const env={exports:{},crypto:webcrypto,require:name=>{
    if(name==='./game.bundle.mjs')return {...require('../server/errors.js'),PARTNER:H.PARTNER};
    throw Error('Unexpected dependency '+name);
  }};
  vm.runInNewContext(code,env);
  const db=new PGlite();
  try{
    await db.exec(`CREATE SCHEMA game;
      CREATE TABLE game.players(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),owner_id uuid UNIQUE,name text,state jsonb,revision bigint DEFAULT 0,updated_at bigint DEFAULT 0);
      CREATE TABLE game.player_leaderboard(owner_id uuid,realm integer,stage integer,name text,sect_id text);
      CREATE TABLE game.world_chat_presence(owner_id uuid,seen_at bigint);
      CREATE TABLE game.friendships(owner_a uuid,owner_b uuid,created_at bigint,PRIMARY KEY(owner_a,owner_b));
      CREATE TABLE game.friend_blocks(owner_id uuid,blocked_id uuid,created_at bigint,PRIMARY KEY(owner_id,blocked_id));
      CREATE TABLE game.friend_requests(from_owner uuid,to_owner uuid,created_at bigint);
      CREATE TABLE game.player_relationships(player_a uuid,player_b uuid,affinity integer,gift_at_a bigint,gift_at_b bigint,requested_by uuid,requested_at bigint,PRIMARY KEY(player_a,player_b));`);
    for(const [owner,other,name] of [[A,B,'Vân Lam'],[B,A,'Nguyệt']]){
      await db.query(`INSERT INTO game.players(owner_id,name,state) VALUES ($1,$2,$3::jsonb)`,[owner,name,JSON.stringify({realm:3,stage:1,social:{partner:{kind:'player',id:other}}})]);
      await db.query('INSERT INTO game.player_leaderboard VALUES ($1,3,1,$2,NULL)',[owner,name]);
    }
    const client={queryObject:async({text,args})=>db.query(text,args)};
    const repo={transaction:async work=>{await db.exec('BEGIN');try{const out=await work(client);await db.exec('COMMIT');return out;}catch(e){await db.exec('ROLLBACK');throw e;}}};
    const playerIds=(await db.query('SELECT id FROM game.players ORDER BY owner_id')).rows.map(row=>row.id).sort();
    await db.query('INSERT INTO game.player_relationships VALUES ($1,$2,95,0,0,NULL,0)',playerIds);
    for(const action of ['remove','block']){
      await db.query('INSERT INTO game.friendships VALUES ($1,$2,1)',[A,B]);
      await db.query(`UPDATE game.players SET state=jsonb_set(jsonb_set(state,'{social,partner}',jsonb_build_object('kind','player','id',CASE WHEN owner_id=$1 THEN $2::text ELSE $1::text END)), '{social,partnerRebindAt}', '0'::jsonb)`,[A,B]);
      const before=Date.now();
      await env.exports.handleFriends(repo,A,{action,id:B});
      const states=await db.query(`SELECT state#>'{social,partner}' AS partner FROM game.players`);
      assert.deepEqual(states.rows.map(x=>x.partner),[null,null]);
      const social=await db.query(`SELECT state#>>'{social,partnerRebindAt}' AS ready,updated_at FROM game.players`);
      assert.ok(social.rows.every(x=>Number(x.ready)>=before+H.PARTNER.rebindCd),action+' must impose the breakup cooldown for both players');
      assert.ok(social.rows.every(x=>Number(x.updated_at)>=before&&Number(x.ready)-Number(x.updated_at)===H.PARTNER.rebindCd),action+' must keep updated_at at the breakup time');
      const bond=await db.query('SELECT affinity,requested_by,requested_at FROM game.player_relationships');
      assert.equal(bond.rows[0].affinity,H.PARTNER.breakAffinity,action+' must apply the breakup affinity cap');
      assert.equal(bond.rows[0].requested_by,null);
      assert.equal(Number(bond.rows[0].requested_at),0);
      assert.equal(Number((await db.query('SELECT count(*) AS n FROM game.friendships')).rows[0].n),0);
    }
    await db.query(`UPDATE game.players SET state=jsonb_set(state,'{social,partnerRebindAt}','0'::jsonb)`);
    await db.query('UPDATE game.player_relationships SET affinity=95,requested_by=$1,requested_at=42',[playerIds[0]]);
    await db.query('INSERT INTO game.friendships VALUES ($1,$2,1)',[A,B]);
    await env.exports.handleFriends(repo,A,{action:'remove',id:B});
    const ordinaryBond=await db.query('SELECT affinity,requested_by,requested_at FROM game.player_relationships');
    assert.equal(ordinaryBond.rows[0].affinity,95,'removing an ordinary friend must not apply the breakup affinity cap');
    assert.equal(ordinaryBond.rows[0].requested_by,playerIds[0]);
    assert.equal(Number(ordinaryBond.rows[0].requested_at),42);
    const ordinaryStates=await db.query(`SELECT state#>>'{social,partnerRebindAt}' AS ready FROM game.players`);
    assert.ok(ordinaryStates.rows.every(x=>Number(x.ready)===0),'removing an ordinary friend must not impose a partnership cooldown');
  }finally{await db.close();}
});
