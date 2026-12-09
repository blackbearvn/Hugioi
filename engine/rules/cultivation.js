/* Miền luật: cultivation — bồi dưỡng hệ riêng theo đạo lộ, lưu tiến độ riêng từng hệ. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'cultivation';
  const commands = Object.freeze(['upgradeCultivation']);
  function install(H) {
    const D = H.CULTIVATION;
    Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
      cultivationBonuses() {
        const id = D.systemId(this.s), def = id ? D.systems[id] : null;
        const out = { attack: 0, crit: 0, hp: 0, guard: 0, mp: 0, rate: 0, heal: 0, alchemyChance: 0,
          dodge: 0, critDamage: 0, penetration: 0 };
        if (def) for (const t of def.tracks) out[t.bonus] += D.levelOf(this.s.cultivation?.[id], t.id) * t.perLevel;
        return out;
      },
      cultivationInfo() {
        const s = this.s, id = D.systemId(s), def = id ? D.systems[id] : null;
        if (!def) return null;
        const cap = D.capFor(s.realm), conflict = root.HU_COMMANDS?.activityConflict(s, 'upgradeCultivation') || '';
        return { id, name: def.name, verb: def.verb, description: def.description, tracks: def.tracks.map(t => {
          const level = D.levelOf(s.cultivation?.[id], t.id), max = D.MAX_LEVEL;
          const cost = level >= max ? null : Math.ceil(H.F.price_ha(s.realm) * .5 * (level + 1) ** 1.35);
          const reason = !s.created ? 'Chưa tạo đạo thân.' : this.isDead() ? 'Đạo thân đã tọa hóa.'
            : conflict || (level >= max ? 'Đã viên mãn.' : level >= cap ? 'Cần đại cảnh giới cao hơn.'
              : s.stone < cost ? 'Chưa đủ linh thạch.' : '');
          return { ...t, level, max, cap, cost,
            effect: D.effectText(t, level), nextEffect: level < max ? D.effectText(t, level + 1) : null,
            canUpgrade: !reason, reason };
        }) };
      },
      upgradeCultivation(payload, now) {
        const s = this.s;
        if (!s.created) throw Error('Chưa tạo đạo thân.');
        if (this.isDead()) throw Error('Đạo thân đã tọa hóa.');
        const conflict = root.HU_COMMANDS?.activityConflict(s, 'upgradeCultivation');
        if (conflict) throw Error(conflict);
        const info = this.cultivationInfo();
        if (!info || payload?.system !== info.id) throw Error('Hệ tu luyện đã thay đổi. Hãy xem lại đạo lộ hiện tại.');
        const selected = info.tracks.find(t => t.id === payload.track);
        if (!selected) throw Error('Nhánh bồi dưỡng không hợp lệ.');
        if (!selected.canUpgrade) throw Error(selected.reason);
        // Chỉ ghi sau khi mọi điều kiện đã được kiểm tra. Giá luôn lấy từ luật hiện tại.
        this.spend(selected.cost);
        const progress = D.normalize(s.cultivation);
        progress[info.id][selected.id] = selected.level + 1;
        s.cultivation = progress;
        this.log(info.name + ' · ' + selected.name + ' đạt bậc ' + progress[info.id][selected.id] + '.');
        return { system: info.id, track: selected.id, level: progress[info.id][selected.id], cost: selected.cost };
      }
    }));
  }
  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
