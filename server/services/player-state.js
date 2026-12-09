/* Load authoritative state without expiring online-only timers on current saves. */
'use strict';
const H = require('../../engine/game.js');
const { GameError } = require('../errors.js');

function loadPlayerState(record, now) {
  const state = record.schemaVersion === H.VERSION
    ? structuredClone(record.state) : H.normalize(record.state, now);
  if (!state) throw new GameError('STATE_CORRUPT', 'Trạng thái đạo thân không hợp lệ.');
  // Additive V12 fields also belong in snapshots returned by daily/social/auction services.
  // A full normalize here would move or expire paused timers before gameplay sync.
  if (state.bodyElement === undefined)
    state.bodyElement = state.path === 'the' && state.branch === 'linh_the' ? 'loi' : '';
  if (!state.study) state.study = H.STUDY.defaults();
  return state;
}

module.exports = { loadPlayerState };
