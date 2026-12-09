'use strict';
const rows = async (c, text, args = []) => (await c.queryObject({ text, args })).rows;
const first = async (c, text, args = []) => (await rows(c, text, args))[0] || null;
const json = value => typeof value === 'string' ? JSON.parse(value) : value;
const dayOf = value => value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
const projectRow = r => r && ({ id: r.id, day: dayOf(r.day), sectId: r.sect_id, title: r.title,
  slots: json(r.slots), completedAt: r.completed_at == null ? null : Number(r.completed_at) });
const contributionRow = r => ({ projectId: r.project_id, day: dayOf(r.day), playerId: r.player_id,
  name: r.name, units: Number(r.units), suppliedAt: Number(r.supplied_at), claimedAt: r.claimed_at == null ? null : Number(r.claimed_at) });

/* Called inside accountTransact, after owner/account/player locks. Project rows
   are locked last, and this adapter never locks a different owner's player. */
function sectWorkTransaction(c, ownerId, now) {
  return {
    project: async (id, create = null) => {
      if (create) await rows(c, `INSERT INTO game.sect_work_projects (id,day,sect_id,title,slots,completed_at)
        VALUES ($1,$2,$3,$4,$5::jsonb,$6) ON CONFLICT (id) DO NOTHING`,
      [create.id,create.day,create.sectId,create.title,JSON.stringify(create.slots),create.completedAt]);
      // Only supplies/claims pass a blueprint and need the shared project lock.
      // Plain views must not queue behind another account's contribution.
      return projectRow(await first(c, 'SELECT * FROM game.sect_work_projects WHERE id=$1' + (create ? ' FOR UPDATE' : ''), [id]));
    },
    saveProject: async project => rows(c, `UPDATE game.sect_work_projects SET slots=$2::jsonb,completed_at=$3 WHERE id=$1`,
      [project.id,JSON.stringify(project.slots),project.completedAt == null ? null : String(project.completedAt)]),
    dailyUnits: async day => Number((await first(c, `SELECT COALESCE(sum(units),0) AS units
      FROM game.sect_work_contributions WHERE owner_id=$1 AND day=$2`, [ownerId,day])).units),
    participation: async projectId => (await rows(c, `SELECT * FROM game.sect_work_contributions
      WHERE owner_id=$1 AND project_id=$2 ORDER BY supplied_at,player_id`, [ownerId,projectId])).map(contributionRow),
    saveContribution: async r => rows(c, `INSERT INTO game.sect_work_contributions
      (project_id,day,owner_id,player_id,name,units,supplied_at,claimed_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (project_id,owner_id,player_id) DO UPDATE SET units=EXCLUDED.units,claimed_at=EXCLUDED.claimed_at`,
    [r.projectId,r.day,ownerId,r.playerId,r.name,r.units,String(r.suppliedAt),r.claimedAt == null ? null : String(r.claimedAt)]),
    contributors: async projectId => (await rows(c, `SELECT name,units FROM game.sect_work_contributions
      WHERE project_id=$1 ORDER BY supplied_at,player_id LIMIT 6`, [projectId])).map(r => ({ name: r.name, units: Number(r.units) })),
    reputations: async () => (await rows(c, `SELECT sect_id,reputation FROM game.faction_reputation
      WHERE owner_id=$1 ORDER BY sect_id`, [ownerId])).map(r => ({ sectId: r.sect_id, reputation: Number(r.reputation) })),
    addReputation: async (sectId, amount) => Number((await first(c, `INSERT INTO game.faction_reputation
      (owner_id,sect_id,reputation,updated_at) VALUES ($1,$2,$3,$4)
      ON CONFLICT (owner_id,sect_id) DO UPDATE SET reputation=LEAST(1000000000,game.faction_reputation.reputation+EXCLUDED.reputation),
        updated_at=EXCLUDED.updated_at RETURNING reputation`, [ownerId,sectId,amount,String(now)])).reputation)
  };
}

async function exportSectWork(c, ownerId) {
  const sectWorks = (await rows(c, `SELECT * FROM game.sect_work_contributions
    WHERE owner_id=$1 ORDER BY day,project_id,player_id`, [ownerId])).map(contributionRow);
  const factionReputation = (await rows(c, `SELECT sect_id,reputation,updated_at FROM game.faction_reputation
    WHERE owner_id=$1 ORDER BY sect_id`, [ownerId])).map(r => ({ sectId: r.sect_id, reputation: Number(r.reputation), updatedAt: Number(r.updated_at) }));
  return { sectWorks, factionReputation };
}

async function eraseSectWork(c, ownerId) {
  const sectWorks = await rows(c, 'DELETE FROM game.sect_work_contributions WHERE owner_id=$1 RETURNING project_id', [ownerId]);
  const factionReputation = await rows(c, 'DELETE FROM game.faction_reputation WHERE owner_id=$1 RETURNING sect_id', [ownerId]);
  return { sectWorks: sectWorks.length, factionReputation: factionReputation.length };
}

module.exports = { sectWorkTransaction, exportSectWork, eraseSectWork };
