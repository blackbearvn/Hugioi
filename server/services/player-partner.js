'use strict';
const H = require('../../engine/game.js');

// Reconcile a cached partner on every authoritative read. Character IDs prevent
// a reborn character on the same account from inheriting the former relationship.
async function reconcilePartner(record, findOwner, areFriends, onInvalid = async () => {}) {
  const partner = record?.state?.social?.partner;
  if (partner?.kind !== 'player') return record;
  const other = await findOwner(partner.id);
  const reverse = other?.state?.social?.partner;
  if (!other || other.id !== partner.playerId || reverse?.kind !== 'player' ||
      reverse.playerId !== record.id || reverse.id !== record.ownerId ||
      new H.Game(other.state).isDead() || !(await areFriends(record.ownerId, other.ownerId))) {
    record.state.social.partner = null;
    await onInvalid(partner);
  } else {
    Object.assign(partner, { name: other.name, gender: other.state.gender, realm: other.state.realm, path: other.state.path || '' });
  }
  return record;
}

module.exports = { reconcilePartner };
