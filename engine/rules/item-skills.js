// @ts-nocheck
/* The same five-stage skill executor serves exploration, dungeon and real-time PvE. */
const domain = 'item-skills', commands = Object.freeze([]);
function install(H) {
    const F = H.F;
    Object.assign(H.Game.prototype, {
        itemPayManual(b, key, index, cost) {
            const c = this.itemContext(b), t = c?.tonic, x = t && H.item(t.code);
            this.s.mp -= cost;
            if (t && c.action - t.start <= 3 && t.uses > 0 && x.system2.effects.some(e => e.type === 'manual_cost_reduction'))
                t.uses--;
            if (c?.costDiscount) {
                c.costDiscount = 0;
                c.discountAt = c.action;
            }
            if (c && this.itemEnlightened('nho')) {
                const signature = key + ':' + index;
                if (c.lastSkill !== signature) {
                    c.skillPatternCount++;
                    c.lastSkill = signature;
                }
                if (c.skillPatternCount >= 2 && c.action - (c.discountAt ?? -10) >= 3) {
                    c.costDiscount = .15;
                    c.skillPatternCount = 0;
                }
            }
        },
        itemLegacyManual(b, key, index = 0, target = null, now = this.s.lastUpdate) {
            const status = this.manualSkillStatus(key, index, b);
            if (!status.usable)
                throw Error(status.reason);
            const x = H.item(key), k = H.MANUALS.skillOf(x, index), c = this.itemBattleStart(b, now), power = this.manualPower(key);
            this.itemPayManual(b, key, index, status.cost);
            b.cd['m:' + H.MANUALS.cooldownKey(key, index)] = Math.ceil(k.cooldown / 6) + 1;
            if (k.kind === 'attack')
                return this.itemAttack(b, target || this.battleEnemy(), { manual: true, cost: status.cost, multiplier: H.MANUALS.attackMultiplier(k, power), elemental: target?.elemental ?? this.battleElemental(this.battleEnemy(), k.element) });
            if (k.kind === 'heal') {
                const healed = this.itemHeal(b, k.value * power * this.healPower(), 'direct');
                if (healed > 0)
                    this.itemPair(b, 'defense');
                return { healed, text: 'Thi triển ' + k.name + ': hồi ' + H.F.fmt(healed) + ' sinh lực.' };
            }
            if (k.kind === 'guard')
                b.bonusDef = (b.bonusDef || 0) + k.value * power;
            else
                b.bonusDodge = (b.bonusDodge || 0) + k.value * power / 100;
            return { text: 'Thi triển ' + k.name + '.' };
        },
        itemEnlightened(branch) { return H.ITEM_SYSTEM2_RULES.matchesBranch(this.s, branch) && Object.entries(this.s.itemSystem?.enlightened || {}).some(([code, v]) => v && H.item(code)?.system2?.branchId === branch && this.s.activeManuals.some(k => H.item(k)?.code === code)); },
        manualSkillStatus(key, index = 0, battle = this.itemBattle()) {
            const x = H.item(key), k = H.MANUALS.skillOf(x, index), c = (battle || this.itemContext()?.target === this.s.enemyNum) ? this.itemContext(battle) : null, ultimate = !!k?.oncePerBattle, affinity = x ? this.manualAffinity(x) : 0, unlocked = !!k;
            const cdKey = 'm:' + H.MANUALS.cooldownKey(key, index), cooldown = battle ? battle.cd?.[cdKey] || 0 : Math.max(0, ((this.s.designCombat.manualCooldowns[H.MANUALS.cooldownKey(key, index)] || 0) - this.s.lastUpdate) / 1000);
            const resources = this.itemActionResources(battle);
            const cost = k ? this.manualCost(key, index) : 0, used = ultimate && !!c?.ultimateUsed;
            let reason = '';
            if (!x || !k)
                reason = 'Kỹ năng chưa mở ở phẩm chất này.';
            else if (!(key in this.s.learned) || !this.s.activeManuals.includes(key))
                reason = 'Hãy đặt công pháp ngoại tu vào ô trước khi dùng.';
            else if (used)
                reason = 'Chiêu cuối chỉ dùng một lần mỗi trận.';
            else if (ultimate && affinity < .85)
                reason = 'Khác đạo lộ gốc, không thể dùng chiêu cuối.';
            else if (cooldown > 0)
                reason = 'Kỹ năng còn hồi chiêu.';
            else if (resources.mp < cost)
                reason = 'Linh lực không đủ để thi triển chiêu thức.';
            else if (k.kind === 'attack' && c?.nonAttackEnd >= c?.action)
                reason = 'Bất Động Như Sơn chưa cho phép công kích.';
            else if (x.system2?.branchId === 'dan' && index === 4 && resources.hp >= this.stats().HP * .4)
                reason = 'Chỉ thi triển khi sinh lực dưới 40%.';
            else if (x.system2?.branchId === 'cuong_bao_chien_the' && index === 0 && resources.hp - this.stats().HP * .02 < 1)
                reason = 'Không đủ sinh lực để trả phí chiêu thức.';
            return { usable: !reason, reason, ultimate, used, affinity, unlocked, cooldown, cost };
        },
        systemManual(b, key, index = 0, target = null, now = this.s.lastUpdate) {
            const status = this.manualSkillStatus(key, index, b);
            if (!status.usable)
                throw Error(status.reason);
            const c = this.itemBattleStart(b, now), x = H.item(key), k = H.MANUALS.skillOf(x, index), power = this.manualPower(key), branch = x.system2.branchId, st = this.stats(now), s = this.s, mpBefore = s.mp, marks = c.marks || 0, shadow = c.shadowEnd >= c.action && c.shadowEnd > 0;
            const cost = status.cost;
            this.itemPayManual(b, key, index, cost);
            b.cd['m:' + H.MANUALS.cooldownKey(key, index)] = Math.max(1, Math.ceil(k.cooldown / H.BATTLE.secondsPerTurn)) + 1;
            if (status.ultimate)
                c.ultimateUsed = true;
            let out = { dealt: 0, healed: 0, crit: false, text: 'Thi triển ' + k.name + '.' }, bonus = 0, pen = 0, critBonus = 0, critDamage = 0, mult = Math.min(4, H.MANUALS.attackMultiplier(k, power)), noCrit = false, extra = 0;
            if (branch === 'nho' && index === 3 && mpBefore >= c.mp * .6)
                bonus += .15;
            if (branch === 'nho' && index === 4) {
                bonus += .15 * c.vanMach;
                c.vanMach = 0;
                c.mpLockEnd = c.action + 2;
            }
            if (branch === 'kiem') {
                if (index === 1 && marks)
                    critBonus += .10;
                if (index === 2) {
                    pen += .08;
                    if (marks) {
                        c.marks--;
                        pen += .08;
                    }
                }
                if (index === 3 && marks >= 2)
                    critDamage += .25;
                if (index === 4) {
                    mult = Math.min(4, mult + marks * .25);
                    c.marks = 0;
                    noCrit = true;
                }
            }
            if (branch === 'cam_tu' && index === 0 && c.action - c.lastDefense <= 2)
                bonus += .20;
            if (branch === 'ba_the') {
                if (index === 1)
                    pen += .10;
                if (index === 2 && c.chain >= 2)
                    bonus += .20;
                if (index === 3 && c.chain) {
                    pen += .25;
                    c.chain = 0;
                }
                if (index === 4) {
                    pen += .30;
                    c.defensePenaltyEnd = c.action + 2;
                }
            }
            if (branch === 'huyen_anh') {
                if (index === 2 && c.dodgeAt === c.action - 1)
                    c.shadowEnd = c.action + 2;
                if (index === 3 && shadow)
                    extra = .45;
            }
            if (branch === 'cuong_bao_chien_the') {
                if (index === 0) {
                    s.hp -= c.hp * .02;
                    if (s.hp <= c.hp * .5)
                        bonus += .10;
                }
                if (index === 4) {
                    c.immortalEnd = c.action;
                    c.healingPenaltyStart = c.action + 1;
                    c.healingPenaltyEnd = c.action + 3;
                }
            }
            if (k.kind === 'attack') {
                const enemy = target || this.battleEnemy();
                out = this.itemAttack(b, enemy, { manual: true, key, index, cost, noNho: branch === 'nho' && index === 4, baCharge: branch === 'ba_the' && index === 0, multiplier: mult, damageBonus: bonus, penetration: pen, critBonus, critDamage, noCrit, shadowExtra: extra, scripted: branch === 'huyen_anh' && index === 4, lifesteal: branch === 'cuong_bao_chien_the' && index === 2 ? .05 : 0, elemental: target?.elemental ?? this.battleElemental(enemy, k.element) });
                if (out.dealt > 0) {
                    if (branch === 'nho' && index === 0 && c.mpLockEnd < c.action)
                        s.mp = Math.min(c.mp, s.mp + c.mp * .02);
                    if (branch === 'kiem' && index === 0 && !this.itemHasSet('kiem') && !(this.itemEnlightened('kiem') && out.crit)) {
                        c.marks = Math.min(2, c.marks + 1);
                        c.markEnd = c.action + 3;
                    }
                    if (branch === 'kim_than' && index === 0) {
                        const add = st.DEF * .10;
                        b.enemyHp = Math.max(0, b.enemyHp - add);
                        out.dealt += add;
                    }
                    if (branch === 'cam_tu' && index === 2 && c.pairLastAt === c.action) {
                        out.healed += this.itemHeal(b, c.hp * .03 * this.healPower(), 'pair');
                        if (c.mpLockEnd < c.action)
                            s.mp = Math.min(c.mp, s.mp + c.mp * .03);
                    }
                    if (branch === 'huyen_anh' && index === 0)
                        this.itemBuff(b, 'dodge', .05, 2);
                    if (branch === 'cam_tu' && index === 4) {
                        out.healed += this.itemHeal(b, c.hp * .10 * this.healPower() * (s.hp > c.hp * .8 ? .5 : 1), 'direct', c.hp * .35);
                        const cd = Object.keys(b.cd).find(v => v.startsWith('m:') && v !== 'm:' + H.MANUALS.cooldownKey(key, index) && b.cd[v] > 0 && !v.endsWith(':skill:4'));
                        if (cd)
                            b.cd[cd] = 0;
                    }
                }
                out.text = 'Thi triển ' + k.name + (out.crit ? ' (bạo kích)' : '') + ': −' + F.fmt(out.dealt) + '.';
            }
            else if (k.kind === 'heal') {
                if (branch === 'dan' && index === 3)
                    c.hots.push({ amount: c.hp * .05 * power * this.healPower(), remaining: 3, next: c.action + 1 });
                else {
                    out.healed = this.itemHeal(b, c.hp * (k.healPct || 0) * power * this.healPower(), 'direct', c.hp * .35);
                    if (out.healed > 0)
                        this.itemPair(b, 'defense');
                    if (branch === 'dan' && index === 4)
                        this.itemShield(b, c.hp * .15, 'skill', 2);
                }
            }
            else if (k.kind === 'guard') {
                if (k.shieldPct)
                    this.itemShield(b, c.hp * k.value * power, 'skill', 2);
                else if (branch === 'kim_than' && index === 4) {
                    this.itemBuff(b, 'reduction', Math.min(.4, k.value * power), 3);
                    c.nonAttackEnd = c.action + 3;
                }
                else {
                    this.itemBuff(b, 'defense', Math.min(.5, k.value / 100 * power), Math.max(1, Math.ceil((k.seconds || 6) / 6)));
                    if (branch === 'cam_tu')
                        this.itemBuff(b, 'dodge', .10, 1);
                    if (branch === 'kim_than')
                        c.kimGuard = c.action + 1;
                    if (branch === 'nho') {
                        c.nextDamage = Math.max(c.nextDamage || 0, .10);
                        c.nextDamageEnd = c.action + 2;
                    }
                    if (branch === 'cuong_bao_chien_the')
                        this.itemBuff(b, 'lifesteal', .10, 2);
                }
            }
            else if (k.kind === 'evade') {
                if (branch === 'huyen_anh')
                    c.shadowPermissionEnd = c.action + Math.max(1, Math.ceil((k.seconds || 6) / 6));
                this.itemBuff(b, 'dodge', Math.min(.6, k.value * power), Math.max(1, Math.ceil((k.seconds || 6) / 6)));
                if (branch === 'cam_tu') {
                    c.nextDamage = Math.max(c.nextDamage || 0, .15);
                    c.nextDamageEnd = c.action + 2;
                }
            }
            else {
                const allowed = branch === 'dan' ? ['chảy máu', 'độc'] : branch === 'kim_than' ? ['đóng băng', 'choáng'] : branch === 'cuong_bao_chien_the' ? ['sợ hãi', 'choáng'] : ['đóng băng', 'choáng'];
                const i = b.statuses.findIndex(e => allowed.includes(e.type));
                if (i >= 0)
                    b.statuses.splice(i, 1);
                if (branch === 'kim_than')
                    b.statuses = b.statuses.filter(e => !allowed.includes(e.type));
                if (branch === 'dan') {
                    b.statuses = b.statuses.filter(e => !allowed.includes(e.type));
                    this.itemBuff(b, 'dotReduction', Math.min(.35, k.value * power), 1);
                }
                else if (branch === 'cuong_bao_chien_the' && s.hp <= c.hp * .35)
                    this.itemBuff(b, 'damage', Math.min(.35, k.value * power), 3);
                else
                    this.itemBuff(b, 'controlDuration', Math.min(.5, k.value * power), Math.max(1, Math.ceil((k.seconds || 6) / 6)));
            }
            if (k.kind !== 'attack')
                c.chain = 0;
            return out;
        }
    });
}
const API = { domain, commands, install };
export default API;
export { API as 'module.exports' };
