'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { webcrypto, randomUUID } = require('node:crypto');
const H = require('../engine/game.js');
const C = require('../engine/protocol/commands.js');
const { PlayerService } = require('../server/services/player-service.js');
const { DailyService } = require('../server/services/daily-service.js');
const { AuctionService } = require('../server/services/auction-service.js');
const { MultiplayerService } = require('../server/services/multiplayer-service.js');
const { SectWorkService } = require('../server/services/sect-work-service.js');
const { MemorySectWork } = require('./helpers/memory-sect-work.js');
const { fixture } = require('./helpers/multiplayer.js');

test('save V12: bootstrap → daily/mail/auction/social/sect-work không mất study hoặc dời timer', async () => {
  const repo = new MemorySectWork(), now = 1_800_000_000_000, owner = randomUUID();
  const options = { repository: repo, clock: () => now, contentVersion: 'test' };
  const players = new PlayerService(options), daily = new DailyService({ ...options, playerService: players });
  const auction = new AuctionService(options), social = new MultiplayerService(options), sect = new SectWorkService(options);
  const ticket = await players.previewCreation(owner);
  const made = await players.createPlayer(owner, { ticketId: ticket.ticketId, name: 'Vân Lam', gender: 'nu', talent: { ngoTinh: 8 } });
  const row = repo.s.players.get(made.playerId), old = JSON.parse(row.state);
  delete old.study;
  old.realm = 3; old.progress.meditate = 60;
  old.retreat.active = { mode: 'cultivation', start: now - 2000, end: now + 1800000, duration: 1800, seconds: 2 };
  row.state = JSON.stringify(old);
  const env = vm.createContext({ HU_GAME: H, HU_COMMANDS: C, AbortSignal, AbortController,
    setTimeout, clearTimeout, crypto: webcrypto });
  vm.runInContext(require('./helpers/client-source.js').clientSource('client/session/remote-session.js'), env);
  const session = new env.HU_REMOTE_SESSION.RemoteSession({ clock: () => now });
  session.serverContentVersion = 'test'; session.playerId = made.playerId;
  session.apply((await players.bootstrap(owner)).snapshot);
  assert.deepEqual(session.game.s.study, H.STUDY.defaults());
  for (const [name, read, accept] of [
    ['daily', () => daily.daily(owner), r => session.acceptAccount(r)],
    ['mail', () => daily.mail(owner), r => session.acceptAccount(r)],
    ['auction', () => auction.list(owner), r => session.acceptAccount(r)],
    ['social', () => social.read(owner, 'arena'), r => session.acceptSocial('arena', r)],
    ['sect-work', () => sect.read(owner), r => session.acceptSocial('sect-work', r)]
  ]) {
    const response = await read(); accept(response);
    assert.deepEqual(response.state.study, H.STUDY.defaults(), name + ' response');
    assert.deepEqual(session.game.s.study, H.STUDY.defaults(), name + ' applied snapshot');
    assert.equal(response.state.lastUpdate, old.lastUpdate, name + ' clock');
    assert.deepEqual(response.state.retreat, old.retreat, name + ' retreat timer');
  }
  assert.equal((await repo.get(made.playerId)).state.study, undefined, 'reads do not silently write a migration');
});

test('duel với V12 thiếu study vẫn lưu mặc định', async () => {
  const t = await fixture(), a = await t.create(), b = await t.create();
  await a.patch(s => {
    delete s.study;
    s.path = 'phap'; s.branch = 'kiem'; s.learned = { 'BT-014': .99999999 }; s.activeManuals = ['BT-014'];
  });
  await b.patch(s => { delete s.study; });
  t.clock.now += 1000;
  const response = await t.act(a, 'arena', 'duel', b);
  assert.equal(response.state.learned['BT-014'], .99999999, 'không bế quan thì thuần thục không tự tăng');
  assert.deepEqual(response.state.study, H.STUDY.defaults());
  assert.deepEqual((await a.state()).study, H.STUDY.defaults());
});
