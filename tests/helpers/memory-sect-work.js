'use strict';
const { MemoryPlayers } = require('./memory-players.js');
const copy = value => value == null ? null : structuredClone(value);

class MemorySectWork extends MemoryPlayers {
  constructor() {
    super();
    Object.assign(this.s, { sectProjects: new Map(), sectContributions: new Map(), factionReputation: new Map() });
  }

  accountTransact(ownerId, work, options = {}) {
    return super.accountTransact(ownerId, tx => {
      const key = (projectId, playerId) => [projectId, ownerId, playerId].join('|');
      tx.sectWork = {
        project: async (id, create = null) => {
          if (!this.s.sectProjects.has(id) && create) this.s.sectProjects.set(id, copy(create));
          return copy(this.s.sectProjects.get(id));
        },
        saveProject: async project => { this.s.sectProjects.set(project.id, copy(project)); },
        dailyUnits: async day => [...this.s.sectContributions.values()]
          .filter(row => row.ownerId === ownerId && row.day === day).reduce((sum, row) => sum + row.units, 0),
        participation: async projectId => [...this.s.sectContributions.values()]
          .filter(row => row.ownerId === ownerId && row.projectId === projectId).map(copy),
        saveContribution: async contribution => {
          this.s.sectContributions.set(key(contribution.projectId, contribution.playerId), copy({ ...contribution, ownerId }));
          if (this.failContribution) { this.failContribution = false; throw Error('forced contribution failure'); }
        },
        contributors: async projectId => [...this.s.sectContributions.values()]
          .filter(row => row.projectId === projectId).sort((a, b) => a.suppliedAt - b.suppliedAt || a.playerId.localeCompare(b.playerId))
          .map(row => ({ name: row.name, units: row.units })),
        reputations: async () => [...this.s.factionReputation.values()].filter(row => row.ownerId === ownerId).map(copy),
        addReputation: async (sectId, amount) => {
          const id = ownerId + '|' + sectId, old = this.s.factionReputation.get(id)?.reputation || 0;
          const reputation = Math.min(1e9, old + amount);
          this.s.factionReputation.set(id, { ownerId, sectId, reputation });
          return reputation;
        }
      };
      return work(tx);
    }, options);
  }

  async exportOwnerData(ownerId) {
    const original = await super.exportOwnerData(ownerId);
    const sectWorks = [...this.s.sectContributions.values()].filter(r => r.ownerId === ownerId).map(copy);
    const factionReputation = [...this.s.factionReputation.values()].filter(r => r.ownerId === ownerId).map(copy);
    return original || sectWorks.length || factionReputation.length ? { ...original, sectWorks, factionReputation } : null;
  }

  async deleteOwnerData(ownerId) {
    const erased = await super.deleteOwnerData(ownerId);
    let sectWorks = 0, factionReputation = 0;
    for (const [id, row] of this.s.sectContributions) if (row.ownerId === ownerId) { this.s.sectContributions.delete(id); sectWorks++; }
    for (const [id, row] of this.s.factionReputation) if (row.ownerId === ownerId) { this.s.factionReputation.delete(id); factionReputation++; }
    return { ...erased, sectWorks, factionReputation };
  }
}

module.exports = { MemorySectWork };
