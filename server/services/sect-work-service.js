/* Shared sect supplies and account-scoped faction standing. No simulation clock. */
'use strict';
const crypto = require('node:crypto');
const H = require('../../engine/game.js');
const C = require('../../engine/protocol/commands.js');
const { RULES, STANDINGS, FACTIONS } = require('../../data/society.js');
const { GameError } = require('../errors.js');
const { canonical, snapshot, assertStateSafe } = require('./player-service.js');
const { loadPlayerState } = require('./player-state.js');
const DAY = 86400000, OFFSET = 7 * 3600000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const dayKey = now => new Date(now + OFFSET).toISOString().slice(0, 10);
const fail = (message, code = 'GAME_RULE_VIOLATION') => { throw new GameError(code, message); };
const projectId = (sect, day) => day + ':' + sect;
const projectFor = (sect, day) => {
  const f = FACTIONS.find(f => f.id === sect);
  return f ? { id: projectId(sect, day), day, sectId: sect, title: f.title, completedAt: null,
    slots: f.slots.map(slot => ({ ...slot, codes: [...slot.codes], supplied: 0 })) } : null;
};

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(body)) ||
      Object.keys(body).some(k => !['action', 'playerId', 'projectId', 'code', 'quantity', 'requestId'].includes(k)) ||
      !['supply', 'claim'].includes(body.action) || !UUID.test(body.playerId || '') ||
      typeof body.requestId !== 'string' || !/^[A-Za-z0-9_-]{8,128}$/.test(body.requestId) ||
      typeof body.projectId !== 'string' || !/^\d{4}-\d{2}-\d{2}:(thanhvan|huyetsat|vanduoc)$/.test(body.projectId) ||
      (body.action === 'supply' ? typeof body.code !== 'string' || body.code.length > 80 ||
        !Number.isSafeInteger(body.quantity) || body.quantity < 1 || body.quantity > 3
        : body.code !== undefined || body.quantity !== undefined))
    fail('Yêu cầu công trình không hợp lệ.', 'INVALID_REQUEST');
  return { ...body, playerId: body.playerId.toLowerCase() };
}

function factions(state, reputations) {
  const exposed = state.demon?.active && state.demon.known;
  return FACTIONS.map(f => {
    const reputation = reputations.find(r => r.sectId === f.id)?.reputation || 0;
    const hostile = exposed && f.id === 'thanhvan';
    const relation = hostile ? 'Đối địch' : state.sect.joined && state.sect.id === f.id ? 'Đồng môn'
      : exposed && f.id === 'huyetsat' ? 'Dung nạp' : 'Trung lập';
    return { id: f.id, name: f.name, alignment: f.alignment, reputation,
      standing: STANDINGS.findLast(s => reputation >= s.at).name, relation };
  });
}

class SectWorkService {
  constructor({ repository, clock = Date.now, contentVersion = 'dev' } = {}) {
    if (typeof repository?.accountTransact !== 'function') throw Error('SectWorkService cần accountTransact().');
    this.repo = repository; this.clock = clock; this.contentVersion = contentVersion;
  }

  read(ownerId) { return this.#run(ownerId, null); }
  async act(ownerId, body) { return this.#run(ownerId, validate(body)); }

  async #run(ownerId, body) {
    const requestedAt = this.clock();
    const fingerprint = body && crypto.createHash('sha256').update(canonical({ domain: 'sect-work', ...body })).digest('hex');
    return this.repo.accountTransact(ownerId, async tx => {
      if (!tx.sectWork) fail('Công trình chưa được bật trên máy chủ này.', 'NOT_IMPLEMENTED');
      const player = tx.player;
      if (!player) fail('Cần có đạo thân để xem thế lực.', 'PLAYER_NOT_FOUND');
      if (body && player.id !== body.playerId) fail('Đạo thân đã thay đổi, hãy mở lại Công trình.', 'PLAYER_NOT_FOUND');
      // A queued request may have an older timestamp than the locked player.
      // Pick the current transaction day without moving any gameplay clock.
      const stamp = value => Number.isFinite(Number(value)) ? Number(value) : 0;
      const now = Math.max(requestedAt, this.clock(), stamp(player.lastSeenAt), stamp(player.state?.lastUpdate)), day = dayKey(now);
      // Current saves already follow the schema. Normalizing here would expire
      // online-only timers before the next sync can shift an offline interval.
      const state = loadPlayerState(player, now);
      const game = new H.Game(state), work = tx.sectWork;
      const prior = body && await tx.receipt(body.requestId);
      let result, changed = false;
      if (prior) {
        if (prior.fingerprint !== fingerprint || prior.response.playerId !== player.id)
          fail('Mã giao dịch đã dùng cho thao tác hoặc đạo thân khác.', 'REQUEST_ID_REUSED');
        result = prior.response.result;
      }
      if (body && !prior) {
        if (game.isDead()) fail('Đạo thân đã tọa hóa.', 'PLAYER_DEAD');
        if (!state.sect.joined) fail('Hãy gia nhập tông môn trước khi góp công trình.');
        if (state.sect.id === 'thanhvan' && state.demon?.active && state.demon.known)
          fail('Thanh Vân Tông đã biết ma khí, không nhận vật tư từ bạn.');
        if (body.projectId !== projectId(state.sect.id, day)) fail('Công trình đã đổi ngày hoặc không thuộc tông môn hiện tại.');
        const blueprint = projectFor(state.sect.id, day);
        if (!blueprint) fail('Tông môn không hợp lệ.');
        const project = await work.project(blueprint.id, blueprint);
        const participation = await work.participation(project.id);
        let mine = participation.find(r => r.playerId === player.id);
        if (body.action === 'supply') {
          if (project.completedAt != null) fail('Công trình đã hoàn thành.');
          const item = H.item(body.code), slot = item && project.slots.find(s => s.codes.includes(item.code));
          if (!slot || state.equipment.includes(body.code)) fail('Vật phẩm không phải vật tư công trình yêu cầu.');
          const units = body.quantity / slot.perUnit;
          if (!Number.isSafeInteger(units) || units < 1) fail('Số vật tư không đủ một đơn vị cung ứng.');
          if (await work.dailyUnits(day) + units > RULES.dailyCap) fail('Đã đạt hạn mức tối đa ba đơn vị vật tư mỗi ngày.');
          if (slot.supplied + units > slot.required) fail('Ô vật tư đã đủ hoặc số lượng vượt phần còn thiếu.');
          if (game.count(body.code) < body.quantity) fail('Không đủ vật tư trong túi.');
          game.take(body.code, body.quantity);
          game.addContribution(units * RULES.meritPerUnit);
          const reputation = await work.addReputation(state.sect.id, units);
          slot.supplied += units;
          if (project.slots.every(s => s.supplied >= s.required)) project.completedAt = now;
          await work.saveProject(project);
          mine ||= { projectId: project.id, day, playerId: player.id, name: player.name, units: 0, suppliedAt: now, claimedAt: null };
          mine.units += units;
          await work.saveContribution(mine);
          result = { action: 'supply', code: body.code, quantity: body.quantity, units,
            merit: units * RULES.meritPerUnit, reputation, slotId: slot.id, completed: project.completedAt != null };
          game.log('Công trình tông môn · góp ' + item.name + ' ×' + body.quantity + ' · cống hiến +' + result.merit + '.');
        } else {
          if (!mine || mine.units < 1) fail('Đạo thân hiện tại chưa góp vật tư cho công trình này.');
          if (participation.some(r => r.claimedAt != null)) fail('Tài khoản đã nhận thưởng hoàn thành công trình.');
          if (project.completedAt == null) fail('Công trình chưa hoàn thành.');
          mine.claimedAt = now;
          await work.saveContribution(mine);
          game.addContribution(RULES.completionMerit);
          result = { action: 'claim', merit: RULES.completionMerit };
          game.log('Công trình ' + project.title + ' hoàn thành · cống hiến +' + RULES.completionMerit + '.');
        }
        changed = true;
      }
      if (changed) assertStateSafe(state, 65536);
      const revision = player.revision + (changed ? 1 : 0);
      const data = await this.#view(work, state, player.id, day);
      return {
        ...(changed ? { save: { state, revision, rngCounter: player.rngCounter, schemaVersion: H.VERSION, contentVersion: this.contentVersion } } : {}),
        ...(body && !prior ? { receipt: { requestId: body.requestId, fingerprint,
          response: { playerId: player.id, result }, expiresAt: now + 30 * DAY } } : {}),
        value: { protocolVersion: C.VERSION, schemaVersion: H.VERSION, contentVersion: this.contentVersion,
          serverTime: now, playerId: player.id, revision, domain: 'sect-work', state: snapshot(state), data,
          ...(result ? { result } : {}), replayed: !!prior, died: game.isDead() }
      };
    }, { now: requestedAt });
  }

  async #view(work, state, playerId, day) {
    const blueprint = state.sect.joined && !new H.Game(state).isDead() ? projectFor(state.sect.id, day) : null;
    const project = blueprint ? await work.project(blueprint.id) || blueprint : null;
    const participation = project ? await work.participation(project.id) : [];
    const supplied = await work.dailyUnits(day), claimed = participation.some(r => r.claimedAt != null);
    return { project, participation: { supplied, remaining: Math.max(0, RULES.dailyCap - supplied), claimed,
      canClaim: !!project && project.completedAt != null && !claimed && participation.some(r => r.playerId === playerId && r.units > 0) },
    contributors: project ? await work.contributors(project.id) : [],
    factions: factions(state, await work.reputations()), rules: RULES };
  }
}

module.exports = { SectWorkService, dayKey };
