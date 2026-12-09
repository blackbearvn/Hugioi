// @ts-nocheck
/* PvE adapters keep one own-action clock in every interactive combat mode. */
const domain = 'item-adapters', commands = Object.freeze([]);
function install(H) {
    const F = H.F;
    Object.assign(H.Game.prototype, {
        itemCombatEnabled(b) { return !!b?.itemSystem?.tonic || !!this.s.itemSystem?.prepared || this.s.equipment.some(k => H.item(k)?.system2) || this.s.activeManuals.some(k => H.item(k)?.system2); },
        itemResponse(b, enemy, now, { guard = false, guardFactor = .3, elemental = 1, realtime = false } = {}) {
            const st = this.stats(now), s = this.s, c = this.itemContext(b);
            const move = realtime ? null : this.enemyMove(b, enemy);
            let taken = 0, takenCrit = false;
            const controlled = this.s.designCombat.enemyEffects.some(x => ['freeze', 'stun'].includes(x.type) && x.end > now) || b.enemyStatuses?.some(x => ['choáng', 'đóng băng'].includes(x.type) && x.turns > 0);
            if (!controlled) {
                if (this.rng() >= H.COMBAT_ATTRIBUTES.rates(enemy, st, { dodge: b.bonusDodge }).dodge) {
                    takenCrit = this.rng() < H.COMBAT_ATTRIBUTES.rates(enemy, st).crit;
                    const phase = realtime ? this.realtimeEnemyMultiplier(enemy, b.enemyHp) : enemy.id ? H.DESIGN.phase(enemy.id, b.enemyHp / b.enemyMax)?.multiplier || 1 : 1;
                    const original = this.enemyCombatDamage(enemy, st, (move ? move.multiplier : (b.intent === 'heavy' ? 1.8 : 1) * phase) * elemental * (1 - this.rootEffects().reduction), takenCrit, b.bonusDef || 0) * (1 - this.bodyIncomingReduction());
                    let hit = original * (guard ? guardFactor : 1);
                    const guardBuff = c.buffs.filter(x => x.stat === 'defense' && x.end >= c.action).reduce((n, x) => n + x.value, 0);
                    const prevented = original - hit + (guardBuff > 0 ? original * guardBuff / (1 + guardBuff) : 0);
                    hit = this.itemIncoming(b, hit, { guard: guard || guardBuff > 0, prevented });
                    hit = this.absorbCombatDamage(hit, now);
                    const blocked = Math.min(b.shield || 0, hit);
                    this.itemShieldAbsorbed(b, blocked);
                    b.shield = Math.max(0, (b.shield || 0) - blocked);
                    taken = Math.max(0, hit - blocked);
                    s.hp = Math.max(0, s.hp - taken);
                    if (realtime) this.realtimeEnemyStatus(enemy, now);
                    else {
                        b.guard = guard;
                        this.enemyMoveEffect(b, enemy, move, taken, now);
                        b.guard = false;
                        b.log.unshift(enemy.name + ' thi triển ' + (move?.name || 'đòn thường') + ': −' + F.fmt(taken) + ' sinh lực.');
                        b.log.length = Math.min(H.DUNGEON_RUN.logMax, b.log.length);
                    }
                }
                else
                    this.itemIncoming(b, 0, { dodged: true });
            }
            const dot = 1 - this.itemBonuses().dotReduction;
            for (const x of b.statuses || []) {
                if (x.type === 'chảy máu')
                    s.hp = Math.max(0, s.hp - s.hp * (x.pct || 0) * dot);
                if (x.type === 'độc')
                    s.hp = Math.max(0, s.hp - (x.damage || 0) * dot);
                x.turns--;
            }
            b.statuses = (b.statuses || []).filter(x => x.turns > 0);
            for (const x of b.enemyStatuses || []) {
                if (x.type === 'độc')
                    b.enemyHp = Math.max(0, b.enemyHp - (x.damage || 0) * (x.stacks || 1));
                if (x.type === 'chảy máu')
                    b.enemyHp = Math.max(0, b.enemyHp - b.enemyHp * (x.pct || 0));
                x.turns--;
            }
            b.enemyStatuses = (b.enemyStatuses || []).filter(x => x.turns > 0);
            if (b.regen?.turns > 0) {
                this.itemHeal(b, b.regen.amount * this.healPower(), 'periodic');
                if (--b.regen.turns <= 0)
                    b.regen = null;
            }
            this.itemPreventDeath(b);
            if (!realtime) this.enemyTurnEnd(b, enemy, move, !controlled);
            return { taken, takenCrit, counter: !controlled };
        },
        itemDungeonAct(payload, now) {
            const s = this.s, b = s.dungeon.run, d = H.DUNGEONS.find(x => x.id === b.id), run = H.DUNGEON_RUN, action = payload.action, enemy = this.runEnemy(d, b.floor), key = payload.code, x = H.item(key), k = H.MANUALS.skillOf(x, payload.skillIndex ?? 0);
            if (action === 'retreat')
                return { ended: this._endRun(d, now, 'retreat') };
            const attack = ['attack', 'power'].includes(action) || action === 'manual' && k?.kind === 'attack';
            this.itemPreflight(b, payload, now);
            const sta = action === 'power' ? run.power : attack ? run.attack : 0;
            if (b.sta < sta)
                throw Error('Không đủ thể lực.');
            this.itemActionStart(b, now);
            const c = b.itemSystem, say = t => { b.log.unshift(t); b.log.length = Math.min(run.logMax, b.log.length); };
            let out = { dealt: 0, healed: 0, crit: false };
            const locked = b.statuses.some(z => ['đóng băng', 'choáng'].includes(z.type) && z.turns > 0) && !(action === 'item' && x?.system2?.effects.some(e => e.type.startsWith('cleanse'))) && !(action === 'manual' && k?.kind === 'utility');
            if (!locked) {
                b.sta -= sta;
                if (action === 'manual' && x?.system2)
                    out = this.systemManual(b, key, payload.skillIndex ?? 0, { ...enemy, elemental: 1 + this.affinity(d.element) }, now);
                else if (action === 'manual') {
                    out = this.itemLegacyManual(b, key, payload.skillIndex ?? 0, { ...enemy, elemental: 1 + this.affinity(d.element) }, now);
                }
                else if (action === 'attack' || action === 'power')
                    out = this.itemAttack(b, enemy, { multiplier: action === 'power' ? 2.2 : 1, elemental: 1 + this.affinity(d.element) });
                else if (action === 'item')
                    out = this.battleUseItem(b, key);
                else if (action === 'guard')
                    b.sta = Math.min(b.staMax, b.sta + run.guardGain);
                else if (action === 'heal') {
                    s.mp -= this.maxMp() * run.healMp;
                    out.healed = this.itemHeal(b, c.hp * run.healPct * this.healPower(), 'recovery');
                    b.healCd = run.healCd + 1;
                }
                else if (action === 'artifact') {
                    const fx = H.DESIGN.effects[x.code];
                    if (fx['hiệu ứng'] === 'giáp ảo')
                        b.shield = (b.shield || 0) + c.hp * fx['lá chắn (% hp tối đa)'] / 100;
                    else
                        b.regen = { amount: fx['hồi máu (hp)'] / fx['chu kỳ hồi (giây)'] * 6, turns: Math.ceil(fx['thời gian (giây)'] / 6) };
                    b.cd['a:' + key] = Math.ceil(fx['hồi chiêu (giây)'] / 6) + 1;
                }
            }
            say(out.text || (locked ? 'Bị khống chế, mất lượt.' : action === 'guard' ? 'Thủ thế vận khí.' : 'Vận công hồi phục.'));
            let response = { taken: 0, counter: false };
            if (b.enemyHp > 0)
                response = this.itemResponse(b, enemy, now, { guard: action === 'guard', guardFactor: b.intent === 'heavy' ? .2 : .4 });
            this.itemActionEnd(b, { action, attack: !locked && attack }, now);
            b.turn++;
            b.healCd = Math.max(0, b.healCd - 1);
            this._tickRunCd(b);
            b.bonusDef = 0;
            b.bonusDodge = 0;
            b.sta = Math.min(b.staMax, b.sta + run.passiveGain);
            if (s.hp <= 0) {
                if (this.guardianSave(now))
                    return { ...out, ...response, died: false, guardian: true };
                this.markDeath('combat', now);
                s.dungeon.run = null;
                return { ...out, ...response, died: true, ended: { why: 'combat', died: true } };
            }
            if (b.enemyHp <= 0) {
                b.cleared = b.floor;
                if (b.floor >= d.floors)
                    return { ...out, ...response, ended: this._endRun(d, now, 'clear') };
                b.floor++;
                const next = this.runEnemy(d, b.floor);
                b.enemyHp = b.enemyMax = next.HP;
                b.sta = Math.min(b.staMax, b.sta + run.floorGain);
                this.initEnemyAI(b, next);
                c.marks = 0;
                return { ...out, ...response, floorCleared: b.cleared };
            }
            return { ...out, ...response };
        },
        itemRealtimeAct(payload, now) {
            const s = this.s, enemy = this.enemy(), manual = payload.action === 'manual', consumable = payload.action === 'item', key = payload.code, index = payload.skillIndex ?? 0, k = manual && H.MANUALS.skillOf(H.item(key), index);
            if (s.hp <= 0 || this.isDead())
                throw Error('Sinh lực đã cạn.');
            const cdKey = manual && H.MANUALS.cooldownKey(key, index);
            if (manual && now < (s.designCombat.manualCooldowns[cdKey] || 0))
                throw Error('Kỹ năng còn hồi chiêu.');
            if (manual) {
                const status = this.manualSkillStatus(key, index);
                if (!status.usable)
                    throw Error(status.reason);
            }
            const b = this.itemRealtime(now);
            b.enemyHp = s.enemyHp > 0 ? s.enemyHp : enemy.HP;
            b.enemyMax = enemy.HP;
            b.intent = 'light';
            b.state = 'active';
            this.itemPreflight(b, payload, now);
            this.itemActionStart(b, now);
            let out;
            if (manual) {
                out = (H.item(key)?.system2 ? this.systemManual : this.itemLegacyManual).call(this, b, key, index, { ...enemy, elemental: 1 + (enemy.element >= 0 ? this.affinity(enemy.element) : 0) }, now);
                s.designCombat.manualCooldowns[cdKey] = now + k.cooldown * 1000;
            }
            else if (consumable)
                out = this.battleUseItem(b, key);
            else
                out = this.itemAttack(b, enemy, { multiplier: payload.multiplier || 1, elemental: 1 + (enemy.element >= 0 ? this.affinity(enemy.element) : 0) });
            s.enemyHp = b.enemyHp;
            if (out.dealt > 0)
                this.applyArtifactHit(now);
            let response = { taken: 0, counter: false };
            if (b.enemyHp > 0)
                response = this.itemResponse(b, enemy, now, { realtime: true, elemental: enemy.element >= 0 && this.affinity(enemy.element) < 0 ? 1.2 : 1 });
            this.itemActionEnd(b, { action: payload.action, attack: !consumable && (!manual || k.kind === 'attack') }, now);
            s.enemyHp = b.enemyHp;
            this.log(out.text || 'Vận dụng công pháp.');
            if (s.hp <= 0) {
                if (!this.guardianSave(now)) {
                    this.markDeath('combat', now);
                    s.auto = false;
                }
                return { ...out, ...response, damage: out.dealt || 0, died: this.isDead(), won: false };
            }
            if (b.enemyHp <= 0) {
                this.collectLoot(1, false);
                s.enemyHp = 0;
                return { ...out, ...response, damage: out.dealt || 0, won: true };
            }
            return { ...out, ...response, damage: out.dealt || 0, won: false, died: false };
        }
    });
}
const API = { domain, commands, install };
export default API;
export { API as 'module.exports' };
