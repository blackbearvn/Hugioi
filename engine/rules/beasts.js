/* Linh khế và dưỡng thành. Giá, điều kiện và chỉ số do engine xác định. */
const domain = 'beasts';
const commands = Object.freeze(['tameBeast', 'trainBeast', 'deployBeast', 'recallBeast']);
function install(H) {
  const D = H.BEASTS;
  Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
    beastConflict() {
      const s = this.s;
      if (!s.created) return 'Chưa tạo đạo thân.';
      if (this.isDead()) return 'Đạo thân đã tọa hóa.';
      const conflict = H.COMMANDS.activityConflict(s, 'tameBeast');
      if (conflict) return conflict;
      if (s.auto || s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.sect?.mission)
        return 'Hãy kết thúc giao chiến hoặc chuyến đi trước khi thay đổi linh khế.';
      return '';
    },
    activeBeast() {
      const b = this.s.beasts, def = D.BY_ID[b?.active], owned = def && b.owned?.[def.id];
      return owned ? { ...def, level: owned.level, bonuses: D.bonuses(def, owned.level) } : null;
    },
    beastBonuses() { return this.activeBeast()?.bonuses || {}; },
    beastInfo(id) {
      const def = Object.hasOwn(D.BY_ID, id) ? D.BY_ID[id] : null;
      if (!def) return null;
      const s = this.s, owned = s.beasts?.owned?.[id], level = owned?.level || 0;
      const free = !Object.keys(s.beasts?.owned || {}).length && D.STARTERS.includes(id);
      const cost = free ? 0 : Math.ceil(H.F.price_ha(def.realm) * (2 + def.tier));
      const trainCost = level >= D.MAX_LEVEL ? null : Math.ceil(H.F.price_ha(s.realm) * .3 * Math.max(1, level) ** 1.4);
      const conflict = this.beastConflict(), cap = D.capFor(s.realm);
      const tameReason = conflict || (owned ? 'Đã kết linh khế.' : s.realm < def.realm ? 'Cần đạt ' + H.realmName(def.realm, s.path) + '.' : s.stone < cost ? 'Chưa đủ linh thạch.' : '');
      const trainReason = conflict || (!owned ? 'Chưa kết linh khế.' : level >= D.MAX_LEVEL ? 'Đã dưỡng thành viên mãn.'
        : level >= cap ? 'Cần đại cảnh giới cao hơn để tiếp tục dưỡng thành.' : s.stone < trainCost ? 'Chưa đủ linh thạch.' : '');
      return { ...def, owned: !!owned, level, cap, cost, trainCost, free,
        active: s.beasts?.active === id, bonuses: D.bonuses(def, level || 1), nextBonuses: D.bonuses(def, Math.min(D.MAX_LEVEL, level + 1)),
        tameReason, trainReason, deployReason: conflict || (!owned ? 'Chưa kết linh khế.' : ''), canTame: !tameReason, canTrain: !trainReason };
    },
    tameBeast({ id }, now) {
      const b = this.beastInfo(id);
      if (!b) throw Error('Linh thú không hợp lệ.');
      if (!b.canTame) throw Error(b.tameReason);
      this.spend(b.cost);
      this.s.beasts ||= D.defaults();
      this.s.beasts.owned[id] = { level: 1 };
      if (!this.s.beasts.active) this.s.beasts.active = id;
      this.log('Đã kết linh khế với ' + b.name + (b.free ? ' · cơ duyên đầu tiên.' : '.'));
      return { id, name: b.name, level: 1, cost: b.cost, active: this.s.beasts.active === id };
    },
    trainBeast({ id }, now) {
      const b = this.beastInfo(id);
      if (!b) throw Error('Linh thú không hợp lệ.');
      if (!b.canTrain) throw Error(b.trainReason);
      this.spend(b.trainCost);
      this.s.beasts.owned[id].level++;
      this.log(b.name + ' đã đạt cấp ' + (b.level + 1) + '.');
      return { id, name: b.name, level: b.level + 1, cost: b.trainCost };
    },
    deployBeast({ id }, now) {
      const b = this.beastInfo(id);
      if (!b) throw Error('Linh thú không hợp lệ.');
      if (b.deployReason) throw Error(b.deployReason);
      this.s.beasts.active = id;
      this.s.hp = Math.min(this.s.hp, this.stats().HP);
      this.log(b.name + ' đang đồng hành.');
      return { id, name: b.name, active: true };
    },
    recallBeast(payload, now) {
      const conflict = this.beastConflict();
      if (conflict) throw Error(conflict);
      if (!this.s.beasts?.active) throw Error('Chưa có linh thú xuất chiến.');
      const b = this.activeBeast();
      this.s.beasts.active = '';
      this.s.hp = Math.min(this.s.hp, this.stats().HP);
      this.log(b.name + ' đã về nghỉ.');
      return { id: b.id, name: b.name, active: false };
    }
  }));
}
const mod = Object.freeze({ domain, commands, install });
export default mod;
export { mod as 'module.exports' };
