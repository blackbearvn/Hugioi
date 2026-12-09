'use strict';
const crypto = require('node:crypto');
const { PlayerService } = require('../../server/services/player-service.js');
const { MultiplayerService } = require('../../server/services/multiplayer-service.js');
const { MemoryPlayers } = require('./memory-players.js');
async function fixture() {
  const repo = new MemoryPlayers(), clock = { now: 1_800_000_000_000 };
  const service = new PlayerService({ repository: repo, clock: () => clock.now, contentVersion: 'test' });
  const social = new MultiplayerService({ repository: repo, clock: () => clock.now, contentVersion: 'test' });
  let serial = 0;
  const create = async () => {
    const owner = crypto.randomUUID(), ticket = await service.previewCreation(owner);
    const made = await service.createPlayer(owner, { ticketId: ticket.ticketId, name: 'Hữu ' + (++serial), gender: 'nu', talent: { ngoTinh: 8 } });
    const patch = async fn => {
      const row = repo.s.players.get(made.playerId), state = JSON.parse(row.state);
      fn(state); row.state = JSON.stringify(state); row.revision++;
    };
    await patch(s => { s.realm = 3; s.stage = 1; s.stone = 1e8; s.qi = 0; s.hp = 1e9; });
    return { owner, id: made.playerId, patch, state: async () => (await repo.get(made.playerId)).state };
  };
  const friend = (a, b) => repo.s.friendships.add([a.owner, b.owner].sort().join('|'));
  const act = (p, domain, action, id, requestId = crypto.randomUUID()) => social.act(p.owner, domain,
    { action, id: id?.owner || id, playerId: p.id, targetPlayerId: id?.id, requestId });
  async function bond(a, b) {
    friend(a, b);
    for (let i = 0; i < 8; i++) { await act(a, 'partner', 'gift', b); clock.now += 60000; }
    await act(a, 'partner', 'invite', b);
    return act(b, 'partner', 'accept', a);
  }
  return { repo, clock, service, social, create, friend, act, bond };
}

module.exports = { fixture };
