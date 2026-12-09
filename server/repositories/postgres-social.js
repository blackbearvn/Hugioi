'use strict';
const H = require('../../engine/game.js');
const { GameError } = require('../errors.js');
const { reconcilePartner } = require('../services/player-partner.js');
const { assertStateSafe } = require('../services/player-service.js');
const rows = async (c, text, args = []) => (await c.queryObject({ text, args })).rows;
const first = async (c, text, args = []) => (await rows(c, text, args))[0] || null;
const parse = value => typeof value === 'string' ? JSON.parse(value) : value;
const pair = (a, b) => [a, b].sort();
const bondRow = r => r && ({ playerA: r.player_a, playerB: r.player_b, affinity: Number(r.affinity),
  giftAtA: Number(r.gift_at_a), giftAtB: Number(r.gift_at_b), requestedBy: r.requested_by, requestedAt: Number(r.requested_at) });
const living = `p.state->>'created'='true' AND (p.state->'death' IS NULL OR p.state->'death'='null'::jsonb)`;
const noBan = `NOT EXISTS (SELECT 1 FROM game.account_bans ab WHERE ab.owner_id=p.owner_id AND (ab.expires_at IS NULL OR ab.expires_at>now()))`;
const noBlock = `NOT EXISTS (SELECT 1 FROM game.friend_blocks fb WHERE
  (fb.owner_id=$1 AND fb.blocked_id=p.owner_id) OR (fb.blocked_id=$1 AND fb.owner_id=p.owner_id))`;
const publicColumns = `p.owner_id AS id,p.id AS player_id,p.name,p.state->>'gender' AS gender,
  (p.state->>'realm')::integer AS realm,(p.state->>'stage')::integer AS stage,p.state->>'path' AS path,
  p.combat_power AS power,CASE WHEN p.state#>>'{social,pvp,mode}'='players' THEN (p.state#>>'{social,pvp,rating}')::integer ELSE 1000 END AS rating`;
const person = r => ({ id: r.id, playerId: r.player_id, name: r.name, gender: r.gender,
  realm: Number(r.realm), stage: Number(r.stage), path: r.path || '', power: Number(r.power), rating: Number(r.rating) });

async function blocked(c, a, b) {
  return !!await first(c, `SELECT 1 FROM game.friend_blocks WHERE (owner_id=$1 AND blocked_id=$2) OR (owner_id=$2 AND blocked_id=$1)
    UNION ALL SELECT 1 FROM game.account_bans WHERE owner_id=$2 AND (expires_at IS NULL OR expires_at>now()) LIMIT 1`, [a, b]);
}
async function areFriends(c, a, b) {
  const [x, y] = pair(a, b);
  return !!await first(c, 'SELECT 1 FROM game.friendships WHERE owner_a=$1 AND owner_b=$2', [x, y]) && !(await blocked(c, a, b));
}
async function reconcilePostgresPartner(c, record, hydrate, persist = true) {
  return reconcilePartner(record,
    async owner => hydrate(await first(c, 'SELECT * FROM game.players WHERE owner_id=$1', [owner])),
    (a, b) => areFriends(c, a, b), async former => {
      if (!persist) return;
      const changed = await rows(c, `UPDATE game.players SET state=jsonb_set(state,'{social,partner}','null'::jsonb),revision=revision+1
        WHERE id=$1 AND revision=$2 AND state#>>'{social,partner,playerId}'=$3 RETURNING revision`, [record.id,String(record.revision),former.playerId]);
      if (changed.length !== 1) throw new GameError('REVISION_CONFLICT', 'Quan hệ đã thay đổi. Hãy đồng bộ lại.');
      record.revision = Number(changed[0].revision);
    });
}

async function socialTransact(repo, ownerId, targetId, work, { now }, hydrate) {
  return repo.transaction(async c => {
    const owners = [...new Set([ownerId, targetId].filter(Boolean))].sort();
    if (targetId && targetId !== ownerId) await repo.ownerLock(c, 'friend:' + owners.join(':'));
    for (const owner of owners) await repo.ownerLock(c, owner);
    const rawRecords = await rows(c, 'SELECT * FROM game.players WHERE owner_id=ANY($1::uuid[]) ORDER BY owner_id FOR UPDATE', [owners]);
    const records = new Map();
    for (const raw of rawRecords) {
      const rec = await reconcilePostgresPartner(c, hydrate(raw), hydrate);
      records.set(rec.ownerId, rec);
    }
    const mine = records.get(ownerId);
    const relationship = async otherId => {
      const [a, b] = pair(mine.id, otherId);
      return bondRow(await first(c, 'SELECT * FROM game.player_relationships WHERE player_a=$1 AND player_b=$2', [a, b]));
    };
    return work({
      records,
      blocked: other => blocked(c, ownerId, other),
      areFriends: other => areFriends(c, ownerId, other),
      contacts: async () => {
        const found = await rows(c, `SELECT p.*, to_jsonb(r) AS bond FROM game.players p
          JOIN game.friendships f ON (f.owner_a=$1 AND f.owner_b=p.owner_id) OR (f.owner_b=$1 AND f.owner_a=p.owner_id)
          LEFT JOIN game.player_relationships r ON (r.player_a=$2 AND r.player_b=p.id) OR (r.player_b=$2 AND r.player_a=p.id)
          WHERE ${living} AND ${noBan} AND ${noBlock} AND (p.state->>'realm')::integer >= $3
          ORDER BY p.name,p.id LIMIT 50`, [ownerId, mine.id, H.FEATURES.social.realm]);
        const contacts = [];
        for (const r of found) {
          const record = await reconcilePostgresPartner(c, hydrate(r), hydrate, false);
          record.state = H.normalize(record.state, now);
          contacts.push({ record, bond: bondRow(parse(r.bond)) });
        }
        return contacts;
      },
      relationship,
      saveRelationship: async b => rows(c, `INSERT INTO game.player_relationships
        (player_a,player_b,affinity,gift_at_a,gift_at_b,requested_by,requested_at) VALUES ($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT (player_a,player_b) DO UPDATE SET affinity=EXCLUDED.affinity,gift_at_a=EXCLUDED.gift_at_a,
          gift_at_b=EXCLUDED.gift_at_b,requested_by=EXCLUDED.requested_by,requested_at=EXCLUDED.requested_at`,
      [b.playerA,b.playerB,b.affinity,String(b.giftAtA),String(b.giftAtB),b.requestedBy,String(b.requestedAt)]),
      receipt: async id => {
        const r = await first(c, 'SELECT fingerprint,response FROM game.account_receipts WHERE owner_id=$1 AND request_id=$2 AND expires_at>$3', [ownerId,id,String(now)]);
        return r ? { fingerprint: r.fingerprint, response: parse(r.response) } : null;
      },
      addReceipt: async r => rows(c, `INSERT INTO game.account_receipts (owner_id,request_id,fingerprint,response,created_at,expires_at)
        VALUES ($1,$2,$3,$4::jsonb,$5,$6)`, [ownerId,r.requestId,r.fingerprint,JSON.stringify(r.response),String(now),String(r.expiresAt)]),
      save: async rec => {
        assertStateSafe(rec.state, 65536);
        const updated = await rows(c, `UPDATE game.players SET state=$1::jsonb,revision=$2,rng_counter=$3,
          schema_version=$4,content_version=$5,updated_at=$6,combat_power=$7,last_seen_at=$10
          WHERE id=$8 AND revision=$9 RETURNING id`, [JSON.stringify(rec.state),String(rec.revision),String(rec.rngCounter),
          rec.schemaVersion,rec.contentVersion,String(now),String(Math.min(Number.MAX_SAFE_INTEGER,Math.round(new H.Game(rec.state).stats().CP))),rec.id,String(rec.revision-1),String(rec.lastSeenAt)]);
        if (updated.length !== 1) throw new GameError('REVISION_CONFLICT', 'Tiến trình đã thay đổi.');
        if (new H.Game(rec.state).isDead()) await rows(c, 'DELETE FROM game.player_leaderboard WHERE player_id=$1', [rec.id]);
      },
      opponents: async realm => (await rows(c, `SELECT ${publicColumns} FROM game.players p
        WHERE p.owner_id<>$1 AND ${living} AND ${noBan} AND ${noBlock} AND (p.state->>'realm')::integer=$2
        ORDER BY p.combat_power DESC,p.owner_id LIMIT 50`, [ownerId,realm])).map(person),
      history: async () => (await rows(c, `SELECT id,created_at,result FROM game.arena_matches WHERE challenger_id=$1
        ORDER BY created_at DESC,id DESC LIMIT 20`, [mine.id])).map(r => ({ id: r.id, at: Number(r.created_at), ...parse(r.result) })),
      addMatch: async match => {
        await rows(c, 'INSERT INTO game.arena_matches (id,challenger_id,defender_id,created_at,result) VALUES ($1,$2,$3,$4,$5::jsonb)',
          [match.id,match.challengerId,match.defenderId,String(match.at),JSON.stringify(match.result)]);
        await rows(c, `DELETE FROM game.arena_matches WHERE challenger_id=$1 AND id IN (
          SELECT id FROM game.arena_matches WHERE challenger_id=$1 ORDER BY created_at DESC,id DESC OFFSET 20)`, [mine.id]);
      },
      roster: async sect => {
        const filter = `${living} AND ${noBan} AND p.state#>>'{sect,joined}'='true' AND p.state#>>'{sect,id}'=$1`;
        const ranked = await rows(c, `WITH ranked AS (SELECT ${publicColumns},
          COALESCE((p.state#>>'{sect,earned}')::numeric,0) AS contribution,
          row_number() OVER (ORDER BY COALESCE((p.state#>>'{sect,earned}')::numeric,0) DESC,p.owner_id) AS rank,
          count(*) OVER () AS member_count,sum(COALESCE((p.state#>>'{sect,earned}')::numeric,0)) OVER () AS total
          FROM game.players p WHERE ${filter}) SELECT * FROM ranked WHERE rank<=50 OR id=$2::uuid ORDER BY rank`, [sect,ownerId]);
        const people = ranked.map(r => ({ ...person(r), contribution: Number(r.contribution), you: r.id === ownerId, rank: Number(r.rank) }));
        return { sectId: sect, memberCount: Number(ranked[0]?.member_count || 0), totalContribution: Number(ranked[0]?.total || 0),
          members: people.filter(p => p.rank<=50), me: people.find(p => p.you) || null };
      }
    });
  });
}

module.exports = { socialTransact, reconcilePostgresPartner };
