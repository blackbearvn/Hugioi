'use strict';
const H = require('../../engine/game.js');
const { reconcilePartner } = require('../../server/services/player-partner.js');
const { GameError } = require('../../server/errors.js');
const pair = (a, b) => [a, b].sort().join('|');
const alive = rec => rec && rec.state.created && !new H.Game(rec.state).isDead();
const person = rec => ({ id: rec.ownerId, playerId: rec.id, name: rec.name, gender: rec.state.gender,
  realm: rec.state.realm, stage: rec.state.stage, path: rec.state.path || '',
  power: Math.round(new H.Game(rec.state).stats().CP), rating: rec.state.social.pvp?.mode === 'players' ? rec.state.social.pvp.rating : 1000 });

function installSocial(MemoryPlayers, hydrate) {
  const p = MemoryPlayers.prototype;
  p.socialFriends = function(a, b) { return this.s.friendships.has(pair(a, b)) && !this.s.friendBlocks.has(pair(a, b)); };
  p.reconcilePartner = async function(record, persist = true) {
    return reconcilePartner(record, async owner => { const row = this.byOwner(owner); return row ? hydrate(row) : null; },
      async (a, b) => this.socialFriends(a, b), async () => {
        if (!persist) return;
        const row = this.s.players.get(record.id);
        if (!row || row.revision !== record.revision) throw new GameError('REVISION_CONFLICT', 'Quan hệ đã thay đổi.');
        const state = JSON.parse(row.state); state.social.partner = null;
        row.state = JSON.stringify(state); row.revision++; record.revision = row.revision;
      });
  };
  p.socialTransact = async function(ownerId, targetId, work, { now } = {}) {
    return this.run(async () => {
      const records = new Map();
      for (const owner of new Set([ownerId, targetId].filter(Boolean))) {
        const row = this.byOwner(owner);
        if (row) records.set(owner, await this.reconcilePartner(hydrate(row)));
      }
      const mine = records.get(ownerId);
      const current = () => mine || { id: '' };
      const relation = otherId => structuredClone(this.s.relationships.get(pair(current().id, otherId)) || null);
      return work({
        records,
        blocked: async other => this.s.friendBlocks.has(pair(ownerId, other)),
        areFriends: async other => this.socialFriends(ownerId, other),
        contacts: async () => {
          const list = [];
          for (const row of this.s.players.values()) {
            if (row.ownerId === ownerId || !this.socialFriends(ownerId, row.ownerId)) continue;
            const record = await this.reconcilePartner(hydrate(row), false);
            record.state = H.normalize(record.state, now);
            if (alive(record) && record.state.realm >= H.FEATURES.social.realm)
              list.push({ record, bond: relation(record.id) });
          }
          return list.sort((a, b) => a.record.name.localeCompare(b.record.name)).slice(0, 50);
        },
        relationship: async otherId => relation(otherId),
        saveRelationship: async bond => { this.s.relationships.set(pair(bond.playerA, bond.playerB), structuredClone(bond)); },
        receipt: async id => {
          const r = this.s.accountReceipts.get(ownerId + '|' + id);
          return r && r.expiresAt > now ? { fingerprint: r.fingerprint, response: JSON.parse(r.response) } : null;
        },
        addReceipt: async r => {
          this.s.accountReceipts.set(ownerId + '|' + r.requestId, { ...r, response: JSON.stringify(r.response), createdAt: now });
        },
        save: async rec => {
          const row = this.s.players.get(rec.id);
          if (!row || row.revision !== rec.revision - 1) throw new GameError('REVISION_CONFLICT', 'Tiến trình đã thay đổi.');
          Object.assign(row, { state: JSON.stringify(rec.state), revision: rec.revision, rngCounter: rec.rngCounter,
            schemaVersion: rec.schemaVersion, contentVersion: rec.contentVersion, updatedAt: now, lastSeenAt: rec.lastSeenAt });
        },
        opponents: async realm => [...this.s.players.values()].map(hydrate)
          .filter(rec => rec.ownerId !== ownerId && alive(rec) && rec.state.realm === realm &&
            rec.state.realm >= H.FEATURES.social.realm && !this.s.friendBlocks.has(pair(ownerId, rec.ownerId)))
          .map(person).sort((a, b) => b.power - a.power || a.id.localeCompare(b.id)).slice(0, 50),
        addMatch: async match => {
          this.s.arenaMatches.set(match.id, structuredClone(match));
          const history = [...this.s.arenaMatches.values()].filter(m => m.challengerId === current().id)
            .sort((a, b) => b.at - a.at || b.id.localeCompare(a.id));
          for (const old of history.slice(20)) this.s.arenaMatches.delete(old.id);
        },
        history: async () => [...this.s.arenaMatches.values()].filter(m => m.challengerId === current().id)
          .sort((a, b) => b.at - a.at || b.id.localeCompare(a.id)).slice(0, 20).map(m => ({ id: m.id, at: m.at, ...m.result })),
        roster: async sect => {
          const members = [...this.s.players.values()].map(hydrate).filter(rec => alive(rec) && rec.state.sect.joined && rec.state.sect.id === sect)
            .map(rec => ({ ...person(rec), contribution: rec.state.sect.earned || 0, you: rec.ownerId === ownerId }))
            .sort((a, b) => b.contribution - a.contribution || a.id.localeCompare(b.id));
          const ranked = members.map((m,index) => ({...m,rank:index+1}));
          return { sectId: sect, memberCount: ranked.length, totalContribution: ranked.reduce((sum, m) => sum + m.contribution, 0),
            members: ranked.slice(0, 50), me: ranked.find(m => m.you) || null };
        }
      });
    });
  };
}
module.exports = { installSocial };
