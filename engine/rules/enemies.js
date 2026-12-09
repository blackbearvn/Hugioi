/* AI PvE: chốt chiêu trước lượt người chơi, trả tài nguyên sau phản kích. */
const domain = 'enemies', commands = Object.freeze([]);
function install(H) {
  const E = H.ENEMIES;
  Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
    enemyProfile(enemy) { return E.profiles[enemy.profileId] || null; },
    initEnemyAI(b, enemy) {
      const p = this.enemyProfile(enemy);
      if (!p) return null;
      b.enemyAI = { profileId: p.id, mp: E.MAX_MP, cooldowns: {}, moveId: p.skills[0].id, phase: 0 };
      b.statuses ||= []; b.enemyStatuses ||= []; b.intent = 'light';
      return b.enemyAI;
    },
    enemyMove(b, enemy) {
      const p = this.enemyProfile(enemy);
      if (!p) return null;
      if (!b.enemyAI || b.enemyAI.profileId !== p.id) this.initEnemyAI(b, enemy);
      return p.skills.find(k => k.id === b.enemyAI.moveId) || p.skills[0];
    },
    enemyTurnEnd(b, enemy, move, acted) {
      const p = this.enemyProfile(enemy);
      if (!p) return;
      const ai = b.enemyAI || this.initEnemyAI(b, enemy);
      for (const id of Object.keys(ai.cooldowns)) if (--ai.cooldowns[id] <= 0) delete ai.cooldowns[id];
      if (acted && move) {
        ai.mp = Math.max(0, ai.mp - move.cost);
        if (move.cooldown) ai.cooldowns[move.id] = move.cooldown;
      }
      ai.mp = Math.min(E.MAX_MP, ai.mp + E.REGEN);
      const ratio = b.enemyHp / b.enemyMax;
      ai.phase = p.boss ? ratio > .5 ? 0 : ratio > .2 ? 1 : 2 : 0;
      const next = p.skills.slice(1).reverse().find(k => k.unlockPhase <= ai.phase && k.cost <= ai.mp && !ai.cooldowns[k.id]) || p.skills[0];
      ai.moveId = next.id; b.intent = next.cost > 0 ? 'heavy' : 'light';
    },
    enemyMoveEffect(b, enemy, move, damage, now) {
      const fx = move?.effect;
      if (!fx || damage <= 0 || b.guard) return;
      const s = this.s;
      if (fx.type === 'drain') { s.mp = Math.max(0, s.mp - this.maxMp() * fx.pct); return; }
      if (fx.type === 'leech' || fx.type === 'heal') {
        b.enemyHp = Math.min(b.enemyMax, b.enemyHp + (fx.type === 'leech' ? damage * fx.pct : b.enemyMax * fx.pct)); return;
      }
      const ward = Math.min(.8, (b.ward?.turns > 0 ? b.ward.reduce : s.designCombat.ward?.end > now ? s.designCombat.ward.reduce : 0)
        + (this.manualEffects().controlResist || 0) + this.itemBonuses().controlDuration);
      const turns = Math.round(fx.turns * (1 - ward));
      if (!turns) return;
      const type = fx.type === 'poison' ? 'độc' : 'chảy máu';
      b.statuses ||= [];
      const old = b.statuses.find(x => x.type === type);
      const status = { type, turns, stacks: 1, damage: fx.type === 'poison' ? (enemy.atk ?? enemy.ATK) * fx.power : 0, pct: fx.pct || 0 };
      if (old) Object.assign(old, status); else b.statuses.push(status);
    }
  }));
}
const API = { domain, commands, install };
export default API;
export { API as 'module.exports' };
