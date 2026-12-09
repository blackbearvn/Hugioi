// @ts-nocheck
/* Own-action clock and typed effects for the 2.0 item catalogue. */
import STATE from '../state/item-system.js';
const domain = 'item-system', commands = Object.freeze([]);
function install(H) {
    const R = H.ITEM_SYSTEM2_RULES, F = H.F;
    const field = { manual_damage_bonus: 'manualDamage', primary_damage_bonus: 'damage', defense_bonus: 'defense', crit_chance_bonus: 'crit', dodge_chance_bonus: 'dodge', penetration_bonus: 'penetration', crit_damage_multiplier_bonus: 'critDamage', received_healing_bonus: 'healingReceived', manual_cost_increase: 'manualCostIncrease', extra_damage_reduction: 'reduction', new_control_duration_reduction: 'controlDuration', control_resist_bonus: 'controlResist', dot_damage_reduction: 'dotReduction', lifesteal_bonus: 'lifesteal', direct_damage_taken_bonus: 'damageTaken' };
    Object.assign(H.Game.prototype, {
        itemActionResources(b = this.itemBattle()) {
            const c = this.itemContext(b), s = this.s;
            let hp = s.hp, mp = s.mp;
            if (!c || hp <= 0)
                return { hp, mp };
            const received = 1 + (this.itemBonuses().healingReceived || 0), t = c.tonic, x = t && H.item(t.code);
            let periodicBudget = c.hp * .10;
            const heal = amount => {
                const granted = Math.max(0, Math.min(c.hp - hp, amount * received, periodicBudget));
                hp += granted; periodicBudget -= granted;
            };
            if (x && c.action > t.lastTick && c.action > t.start && c.action - t.start <= 3) {
                for (const e of x.system2.effects) {
                    const v = R.effectValue(e, x, s);
                    if (e.type === 'periodic_heal_hp')
                        heal(Math.min(t.hp * .10, t.hp * v * t.heal));
                    if (e.type === 'periodic_restore_mp' && c.mpLockEnd < c.action)
                        mp = Math.min(t.mp, mp + Math.min(t.mp * .1, t.mp * v));
                }
            }
            for (const h of c.hots || [])
                if (h.remaining > 0 && h.next <= c.action)
                    heal(Math.min(c.hp * .1, h.amount));
            return { hp, mp };
        },
        itemPreflight(b, payload, now = this.s.lastUpdate) {
            const resources = this.itemActionResources(b);
            const a = payload.action, s = this.s, k = payload.code && H.item(payload.code), skill = k && H.MANUALS.skillOf(k, payload.skillIndex ?? 0);
            if (!['attack', 'power', 'guard', 'heal', 'manual', 'item', 'artifact', 'demon', 'flee'].includes(a))
                throw Error('Hành động không hợp lệ.');
            if (a === 'manual') {
                const status = this.manualSkillStatus(payload.code, payload.skillIndex ?? 0, b);
                if (!status.usable)
                    throw Error(status.reason);
            }
            if ((a === 'attack' || a === 'power' || a === 'manual' && skill?.kind === 'attack') && b.itemSystem?.nonAttackEnd >= b.itemSystem?.action)
                throw Error('Bất Động Như Sơn chưa cho phép công kích.');
            if (a === 'power') {
                if (b.powerCd > 0)
                    throw Error('Trọng kích còn hồi chiêu.');
                if (b !== s.dungeon?.run && resources.mp < this.maxMp() * .12)
                    throw Error('Linh lực không đủ.');
            }
            if (a === 'heal') {
                if (b.healCd > 0)
                    throw Error('Hồi phục còn hồi chiêu.');
                if (resources.mp < this.maxMp() * .18)
                    throw Error('Linh lực không đủ.');
                if (resources.hp >= this.stats(now).HP)
                    throw Error('Sinh lực đã đầy.');
            }
            if (a === 'item') {
                if (!k || !this.count(payload.code))
                    throw Error('Vật phẩm không có trong túi.');
                if (k.tier > s.realm + 1)
                    throw Error('Vật phẩm vượt quá một bậc cảnh giới.');
                if (k.system2)
                    this.itemPillCheck(k, now, b);
                else if (k.kind === 'PILL' && !['HOI_PHUC', 'HOI_HP', 'HOI_MP', 'GIAI_DOC', 'KHANG_HIEU_UNG', 'CHIEN_DAU', 'KIEP'].includes(k.effect) || !['PILL', 'TAL'].includes(k.kind))
                    throw Error('Vật phẩm không dùng được trong chiến đấu.');
                if (!k.system2 && k.kind === 'PILL' && ['HOI_PHUC', 'HOI_HP', 'HOI_MP'].includes(k.effect)) {
                    const e = F.dan_effect(k.effect, s.realm, s.stage - 1, k.sub, s.pillUses, Math.max(0, s.realm - k.tier));
                    if ((!e.hoi_phan_tram_HP || resources.hp >= this.stats(now).HP) && (!e.hoi_phan_tram_MP || resources.mp >= this.maxMp()))
                        throw Error('Sinh lực và linh lực đã đầy.');
                }
                if (k.effect === 'CHIEN_DAU' && b.itemSystem?.tonic)
                    throw Error('Đang có một đan chiến đấu hiệu lực.');
            }
            if (a === 'artifact') {
                const d = k && H.DESIGN.effects[k.code];
                if (!k || !s.equipment.includes(payload.code) || d?.['điều kiện kích hoạt'] !== 'khi kích hoạt')
                    throw Error('Pháp bảo này không có kỹ năng kích hoạt.');
                if (b.cd?.['a:' + payload.code] > 0)
                    throw Error('Pháp bảo còn hồi chiêu.');
            }
            if (a === 'demon') {
                const d = this.demonSkill();
                if (!s.demon?.active || !d)
                    throw Error('Đạo thân chưa nhập Ma.');
                if (b.cd?.demon > 0)
                    throw Error('Ma kỹ còn hồi chiêu.');
                if (resources.mp < this.maxMp() * d.mpPct)
                    throw Error('Linh lực không đủ.');
            }
        },
        itemSystemState() { return this.s.itemSystem || (this.s.itemSystem = STATE.defaults()); },
        itemBattle() { return this.s.exploration?.active?.battle?.state === 'active' ? this.s.exploration.active.battle : this.s.dungeon?.run || null; },
        itemContext(b = this.itemBattle()) { return b?.itemSystem || (!b && this.s.itemSystem?.realtime?.target === this.s.enemyNum ? this.s.itemSystem.realtime : null); },
        alchemyPreparation(now = this.s.lastUpdate) { const a = this.s.itemSystem?.alchemyBoost; return a && a.charges > 0 && a.end > now ? a : null; },
        consumeAlchemyPreparation(now = this.s.lastUpdate) { const a = this.alchemyPreparation(now); if (a && --a.charges <= 0)
            this.itemSystemState().alchemyBoost = null; },
        itemSwapGuard() { if (this.itemBattle() || this.s.enemyHp > 0)
            throw Error('Không thể đổi trang bị hoặc công pháp khi đang chiến đấu.'); },
        cancelItemPreparation() { if (this.s.itemSystem)
            this.s.itemSystem.prepared = null; },
        itemBattleStart(b, now = this.s.lastUpdate) {
            if (b.itemSystem)
                return b.itemSystem;
            const st = this.stats(now), mp = this.maxMp(), heal = this.healPower();
            const p = this.itemSystemState();
            p.battleSerial = (p.battleSerial || 0) + 1;
            const c = { id: `${now}:${p.battleSerial}:${this.s.enemyNum}:${b.id || 'battle'}`, at: now, action: 0, hp: st.HP, mp, heal, tonic: null, shields: [], buffs: [], hots: [], vanMach: 0, marks: 0, markEnd: 0, stored: 0, chain: 0, readyEnd: 0, baPen: 0, shadowEnd: 0, shadowReadyAt: 0, shadowPermissionEnd: -1, pairKind: '', pairAt: -10, pairCount: 0, pairLastAt: -10, lastDefense: -10, lastOffense: -10, nextDamage: 0, nextDamageEnd: 0, mpLockEnd: -1, healingPenaltyStart: 0, discountAt: -10, defensePenaltyEnd: -1, healingPenaltyEnd: -1, immortalEnd: -1, nonAttackEnd: -1, firstAttack: 0, skillPatternCount: 0, costDiscount: 0, ultimateUsed: false, lowTriggered: false, dodgeAt: -10, lifestealUsed: 0, overhealUsed: 0, lastSkill: '', target: b.floor || this.s.enemyNum };
            b.itemSystem = c;
            b.shield = b.shield || 0;
            b.cd = b.cd || {};
            b.statuses = b.statuses || [];
            b.enemyStatuses = b.enemyStatuses || [];
            const prepared = p.prepared;
            p.prepared = null;
            if (prepared && prepared.expires >= now && R.matchesBranch(this.s, H.item(prepared.code).system2.branchId)) {
                const x = H.item(prepared.code), cost = x.system2.negativeEffects.find(e => e.type === 'hp_cost_pct');
                if (!cost || this.s.hp > st.HP * cost.requireHpAbove && this.s.hp - st.HP * cost.value >= 1) {
                    c.doses = 1;
                    for (const d of p.doseHistory)
                        if (d.at === prepared.at && !d.battleId)
                            d.battleId = c.id;
                    if (p.lastDose?.at === prepared.at)
                        p.lastDose.battleId = c.id;
                    c.tonic = { ...prepared, start: 0, lastTick: -1, hp: st.HP, mp, heal, hpRatio: this.s.hp / st.HP };
                    if (cost)
                        this.s.hp -= st.HP * cost.value;
                    this.itemPillImmediate(b, x, c.tonic, true);
                }
            }
            return c;
        },
        itemRealtime(now = this.s.lastUpdate) { const p = this.itemSystemState(); if (!p.realtime || p.realtime.target !== this.s.enemyNum) {
            p.realtime = null;
            const b = {};
            this.itemBattleStart(b, now);
            p.realtime = b.itemSystem;
        } return { itemSystem: p.realtime, shield: p.realtime.shields.reduce((n, x) => n + x.amount, 0), statuses: [], enemyStatuses: [], cd: {} }; },
        itemHas(branch, b = this.itemBattle()) { const c = this.itemContext(b); if (!c)
            return false; const set = R.equipmentBonuses(this.s, this.s.equipment.map(H.item)).mechanics[branch]; return !!set || Object.entries(this.s.itemSystem?.enlightened || {}).some(([k, v]) => v && H.item(k)?.system2?.branchId === branch && this.s.activeManuals.some(a => H.item(a)?.code === k) && R.matchesBranch(this.s, branch)); },
        itemHasSet(branch) { return !!R.equipmentBonuses(this.s, this.s.equipment.map(H.item)).mechanics[branch]; },
        pillBonuses(now = this.s.lastUpdate) {
            const out = R.emptyBonuses(), c = this.itemContext();
            if (!c)
                return out;
            const t = c.tonic, x = t && H.item(t.code);
            if (x && c.action - t.start <= 3) {
                for (const e of [...x.system2.effects, ...x.system2.negativeEffects]) {
                    if (c.action - t.start > (e.durationOwnActions || 3))
                        continue;
                    const k = field[e.type];
                    if (k)
                        out[k] += R.effectValue(e, x, this.s);
                }
            }
            for (const a of c.buffs || [])
                if (a.end >= c.action && a.stat !== 'reduction')
                    out[a.stat] = (out[a.stat] || 0) + a.value;
            if (c.defensePenaltyEnd >= c.action)
                out.defense -= .2;
            if (c.healingPenaltyEnd >= c.action && (c.healingPenaltyStart || 0) <= c.action)
                out.healingReceived -= .2;
            return out;
        },
        itemPillCheck(x, now, b) {
            if (!R.matchesBranch(this.s, x.system2.branchId))
                throw Error('Đan dược chỉ dùng cho đúng nhánh đạo lộ.');
            if (this.s.hp <= 0)
                throw Error('Sinh lực đã cạn.');
            if (x.system2.group === 'alchemy_preparation') {
                if (b)
                    throw Error('Định Hỏa Đan chỉ dùng ngoài chiến đấu.');
                if (this.alchemyPreparation(now))
                    throw Error('Định Hỏa đang còn hiệu lực.');
                return;
            }
            const p = this.s.itemSystem || STATE.defaults(), c = b?.itemSystem, last = p.lastDose;
            if (last && (c && last.battleId === c.id ? c.action - last.action < 5 : now - last.at < 30000))
                throw Error('Đan chiến đấu còn hồi: cần 5 hành động hoặc 30 giây giữa các trận.');
            if ((p.doseHistory || []).filter(d => d.at > now - 60000).length >= 2)
                throw Error('Chỉ dùng hai liều đan chiến đấu mỗi 60 giây.');
            if (c && (p.doseHistory || []).filter(d => d.battleId === c.id).length >= 2 || c?.doses >= 2)
                throw Error('Chỉ dùng hai liều đan chiến đấu mỗi trận.');
            if (p.prepared && p.prepared.expires > now || c?.tonic && c.action - c.tonic.start <= 3 || b?.atkBuff?.turns > 0 || this.s.buffs.some(e => e.type === 'attack' && e.end > now))
                throw Error('Đang có một đan chiến đấu hiệu lực.');
            const hp = this.stats(now).HP, resources = this.itemActionResources(b);
            for (const e of x.system2.effects)
                if (e.requireHpAtMost && resources.hp > hp * e.requireHpAtMost)
                    throw Error('Sinh lực phải không quá ' + Math.round(e.requireHpAtMost * 100) + '%.');
            for (const e of x.system2.negativeEffects)
                if (e.type === 'hp_cost_pct' && (resources.hp <= hp * e.requireHpAbove || resources.hp - hp * e.value < 1))
                    throw Error('Không đủ sinh lực để trả phí đan.');
        },
        useSystemPill(x, now = this.s.lastUpdate, b = this.itemBattle() || (this.s.enemyHp > 0 ? this.itemRealtime(now) : null)) {
            this.itemPillCheck(x, now, b);
            const p = this.itemSystemState();
            if (x.system2.group === 'alchemy_preparation') {
                const e = x.system2.effects[0];
                p.alchemyBoost = { charges: 3, bonus: R.effectValue(e, x, this.s), feeMarkup: .25, end: now + 3600000 };
                this.take(x.key || H.keyFor(x.code, x.sub));
                return { text: 'Dùng ' + x.name + ': hỗ trợ ba mẻ đan kế tiếp.' };
            }
            const c = b ? this.itemBattleStart(b, now) : null, st = this.stats(now);
            const t = { code: x.key || H.keyFor(x.code, x.sub), start: c?.action || 0, lastTick: c?.action ?? -1, uses: 2, followup: true, attackBoost: true, at: now, expires: now + 60000, hp: st.HP, mp: this.maxMp(), heal: this.healPower(), hpRatio: this.s.hp / st.HP };
            if (c) {
                c.tonic = t;
                c.doses = (c.doses || 0) + 1;
            }
            else
                p.prepared = t;
            const dose = { at: now, battleId: c?.id || '', action: c?.action || 0 };
            p.lastDose = dose;
            p.doseHistory = p.doseHistory.filter(d => d.at > now - 60000).slice(-1);
            p.doseHistory.push(dose);
            let result = {};
            if (c) {
                for (const e of x.system2.negativeEffects)
                    if (e.type === 'hp_cost_pct')
                        this.s.hp -= st.HP * e.value;
                result = this.itemPillImmediate(b, x, t, false);
            }
            else {
                for (const e of x.system2.effects)
                    if (['heal_hp', 'restore_mp'].includes(e.type))
                        this.itemPillEffect(null, x, t, e);
            }
            this.take(t.code);
            return { text: 'Dùng ' + x.name + (c ? '' : ' · chuẩn bị trong 60 giây') + '.', ...result };
        },
        itemPillEffect(b, x, t, e) {
            const v = R.effectValue(e, x, this.s), s = this.s;
            let healed = 0, mp = 0;
            if (e.type === 'heal_hp') {
                const ceiling = t.hp * (e.resultingHpCeiling || 1);
                healed = Math.max(0, Math.min(ceiling - s.hp, t.hp * v * t.heal * (1 + (this.itemBonuses().healingReceived || 0))));
                if (s.hp > 0)
                    s.hp += healed;
            }
            if (e.type === 'restore_mp' && (!b || this.itemContext(b).mpLockEnd < this.itemContext(b).action)) {
                mp = Math.max(0, Math.min(t.mp - s.mp, t.mp * v));
                s.mp += mp;
            }
            if (b && e.type === 'shield_hp' && (!e.requireHpAtMost || t.hpRatio <= e.requireHpAtMost))
                this.itemShield(b, t.hp * v, 'pill', e.durationOwnActions || 2);
            if (b && e.type === 'cleanse_one') {
                for (const type of ['đóng băng', 'choáng', 'chảy máu']) {
                    const i = b.statuses.findIndex(z => z.type === type);
                    if (i >= 0) {
                        b.statuses.splice(i, 1);
                        break;
                    }
                }
            }
            if (b && e.type === 'cleanse_status')
                b.statuses = b.statuses.filter(z => z.type !== 'chảy máu');
            return { healed, mp };
        },
        itemPillImmediate(b, x, t, prepared) { let healed = 0, mp = 0; for (const e of x.system2.effects) {
            if (prepared && ['heal_hp', 'restore_mp'].includes(e.type))
                continue;
            const r = this.itemPillEffect(b, x, t, e);
            healed += r.healed;
            mp += r.mp;
        } return { healed, mp }; },
        itemShield(b, amount, source = 'skill', turns = 2) { const c = this.itemContext(b); if (!c || this.s.hp <= 0)
            return 0; const gain = 1 + (this.itemBonuses().shieldGain || 0), total = c.shields.reduce((n, x) => n + x.amount, 0), sourceTotal = c.shields.filter(x => x.source === source).reduce((n, x) => n + x.amount, 0); amount = Math.max(0, Math.min(amount * gain, c.hp * .25 - total, source === 'overheal' ? Math.min(c.hp * .08 - sourceTotal, c.hp * .04 - (c.overhealUsed || 0)) : Infinity)); if (amount) {
            c.shields.push({ source, amount, end: c.action + turns });
            b.shield = (b.shield || 0) + amount;
        } return amount; },
        itemShieldAbsorbed(b, blocked) { const c = this.itemContext(b); if (!c)
            return; let take = Math.max(0, blocked - Math.max(0, (b.shield || 0) - c.shields.reduce((n, x) => n + x.amount, 0))); for (const x of c.shields) {
            const n = Math.min(x.amount, take);
            x.amount -= n;
            take -= n;
        } },
        itemHeal(b, amount, source = 'direct', cap = Infinity) {
            const c = this.itemContext(b), max = c?.hp || this.stats().HP;
            if (this.s.hp <= 0)
                return 0;
            const modified = amount * (1 + (this.itemBonuses().healingReceived || 0)), raw = Math.max(0, Math.min(cap, modified)), healed = Math.max(0, Math.min(max - this.s.hp, raw));
            this.s.hp += healed;
            if (source === 'direct' && c && this.itemHas('dan', b)) {
                const ratio = this.itemHasSet('dan') ? .25 : .20, shield = Math.min(Math.max(0, raw - healed) * ratio, Math.max(0, max * .04 - (c.overhealUsed || 0)));
                const added = this.itemShield(b, shield, 'overheal', 2);
                c.overhealUsed = (c.overhealUsed || 0) + added;
            }
            return healed;
        },
        itemBuff(b, stat, value, turns) { const c = this.itemContext(b); if (c)
            c.buffs.push({ stat, value, end: c.action + turns }); },
        itemActionStart(b, now = this.s.lastUpdate) {
            const c = this.itemBattleStart(b, now);
            c.startHpRatio = this.s.hp / c.hp;
            c.lifestealUsed = 0;
            c.overhealUsed = 0;
            if (c.target !== (b.floor || this.s.enemyNum)) {
                c.marks = 0;
                c.target = b.floor || this.s.enemyNum;
            }
            if (c.marks && c.markEnd < c.action)
                c.marks = 0;
            if (c.shadowEnd < c.action)
                c.shadowEnd = 0;
            if (c.readyEnd < c.action) {
                c.chain = 0;
                c.readyEnd = 0;
            }
            let periodicBudget = c.hp * .10;
            const periodicHeal = amount => { const granted = this.itemHeal(b, amount, 'periodic', periodicBudget); periodicBudget = Math.max(0, periodicBudget - granted); };
            const t = c.tonic, x = t && H.item(t.code);
            if (x && c.action > t.lastTick && c.action > t.start && c.action - t.start <= 3 && this.s.hp > 0) {
                t.lastTick = c.action;
                for (const e of x.system2.effects) {
                    const v = R.effectValue(e, x, this.s);
                    if (e.type === 'periodic_heal_hp')
                        periodicHeal(Math.min(t.hp * .10, t.hp * v * t.heal));
                    if (e.type === 'periodic_restore_mp' && c.mpLockEnd < c.action)
                        this.s.mp = Math.min(t.mp, this.s.mp + Math.min(t.mp * .1, t.mp * v));
                }
            }
            for (const h of c.hots)
                if (h.remaining > 0 && h.next <= c.action) {
                    periodicHeal(Math.min(c.hp * .1, h.amount));
                    h.remaining--;
                    h.next = c.action + 1;
                }
            c.hots = c.hots.filter(h => h.remaining > 0);
            if (this.itemHas('cuong_bao_chien_the', b) && !c.lowTriggered && this.s.hp > 0 && c.startHpRatio <= .35) {
                c.lowTriggered = true;
                if (this.itemHasSet('cuong_bao_chien_the'))
                    this.itemShield(b, c.hp * .08, 'rage', 2);
                c.nextDamage = .15;
                c.nextDamageEnd = c.action + 2;
                const enlightened = this.itemEnlightened('cuong_bao_chien_the');
                if (enlightened)
                    this.itemBuff(b, 'lifesteal', .05, 2);
            }
            return c;
        },
        itemActionEnd(b, event = {}, now = this.s.lastUpdate) {
            const c = this.itemContext(b);
            if (!c)
                return;
            const attack = event.attack ?? ['attack', 'power'].includes(event.action);
            if (!attack && !event.itemAttack) {
                c.chain = 0;
                c.readyEnd = 0;
            }
            c.action++;
            let expired = 0;
            c.shields = c.shields.filter(x => { if (x.end < c.action) {
                expired += x.amount;
                return false;
            } return x.amount > 0; });
            b.shield = Math.max(0, (b.shield || 0) - expired);
            c.buffs = c.buffs.filter(x => x.end >= c.action);
            if (c.tonic && c.action - c.tonic.start > 3)
                c.tonic = null;
        },
        itemIncoming(b, amount, { guard = false, prevented = 0, dodged = false } = {}) {
            const c = this.itemContext(b);
            if (!c)
                return amount;
            if (dodged) {
                c.dodgeAt = c.action;
                if ((this.itemHas('huyen_anh', b) || c.shadowPermissionEnd >= c.action) && c.action >= c.shadowReadyAt) {
                    c.shadowEnd = c.action + 2;
                    c.shadowReadyAt = c.action + 3;
                }
                return 0;
            }
            const bon = this.itemBonuses(), cut = (1 - bon.reduction) * (1 + bon.damageTaken);
            const skillCut = Math.max(0, ...c.buffs.filter(a => a.stat === 'reduction' && a.end >= c.action).map(a => a.value));
            let hit = amount * cut * (1 - skillCut);
            if (guard && hit > (b.shield || 0)) {
                if (this.itemHas('kim_than', b) || c.kimGuard > 0 && c.kimGuard >= c.action) {
                    const rate = this.itemHas('kim_than', b) ? .2 : .1;
                    c.stored = Math.min(c.hp * .08, c.stored + Math.min(c.hp * .06, prevented * rate));
                }
                this.itemPair(b, 'defense');
            }
            return hit;
        },
        itemPair(b, kind) { const c = this.itemContext(b); if (!c || !this.itemHas('cam_tu', b))
            return false; const other = kind === 'attack' ? 'defense' : 'attack'; let made = false; if (c.pairKind === other && c.action - c.pairAt <= 2 && c.action !== c.pairAt && c.action - c.pairLastAt >= 2 && c.pairCount < 5) {
            this.itemHeal(b, c.hp * .02, 'pair');
            if (c.mpLockEnd < c.action)
                this.s.mp = Math.min(c.mp, this.s.mp + c.mp * .02);
            c.pairLastAt = c.action;
            c.pairCount++;
            c.pairKind = '';
            made = true;
        }
        else {
            c.pairKind = kind;
            c.pairAt = c.action;
        } if (kind === 'attack')
            c.lastOffense = c.action;
        else
            c.lastDefense = c.action; return made; },
        itemPreventDeath(b) { const c = this.itemContext(b); if (this.s.hp <= 0 && c && c.immortalEnd >= c.action) {
            this.s.hp = 1;
            return true;
        } return false; },
        itemAttack(b, target, options = {}) {
            const c = this.itemContext(b) || this.itemBattleStart(b, this.s.lastUpdate), s = this.s, st = this.stats(), bon = this.itemBonuses();
            if (c.nonAttackEnd >= c.action)
                throw Error('Bất Động Như Sơn chưa cho phép công kích.');
            const manual = !!options.manual;
            let bonus = bon.damage + ((c.startHpRatio ?? s.hp / c.hp) <= .35 ? bon.lowHpDamage : 0) + (manual ? bon.manualDamage : 0) + (options.damageBonus || 0), pen = bon.penetration + (options.penetration || 0), critBonus = options.critBonus || 0, followup = 0;
            const t = c.tonic, x = t && H.item(t.code), live = t && c.action - t.start <= 3;
            if (manual && live && t.attackBoost) {
                const e = x.system2.effects.find(e => e.type === 'next_attack_manual_damage');
                if (e) {
                    bonus += R.effectValue(e, x, s);
                    t.attackBoost = false;
                }
            }
            if (c.nextDamageEnd >= c.action) {
                bonus += c.nextDamage;
                c.nextDamage = 0;
            }
            const nho = manual && !options.noNho && this.itemHasSet('nho') && c.vanMach >= 2;
            if (nho) {
                c.vanMach = 0;
                bonus += .20;
            }
            let sword = false, baConsumed = false;
            if (!manual && this.itemHasSet('kiem') && c.marks >= 2) {
                c.marks -= 2;
                sword = true;
            }
            if (manual && this.itemHas('ba_the', b) && c.chain >= 2) {
                bonus += this.itemHasSet('ba_the') ? .10 : 0;
                pen += Math.max(this.itemHasSet('ba_the') ? .08 : 0, c.baPen || 0);
                c.chain = 0;
                c.readyEnd = 0;
                baConsumed = true;
            }
            else
                pen += c.baPen || 0;
            if (c.shadowEnd >= c.action && c.shadowEnd > 0) {
                followup = .30;
                c.shadowEnd = 0;
            }
            if (live && t.followup) {
                const e = x.system2.effects.find(e => e.type === 'guaranteed_followup');
                if (e) {
                    followup = Math.max(followup, R.effectValue(e, x, s));
                    t.followup = false;
                }
            }
            if (options.shadowExtra) {
                followup = Math.max(followup, options.shadowExtra);
            }
            if (this.itemEnlightened('kiem') && !c.firstAttack)
                critBonus += .15;
            c.firstAttack++;
            const rates = H.COMBAT_ATTRIBUTES.rates(st, target, { crit: critBonus }), dodge = rates.dodge;
            if (this.rng() < dodge) {
                c.chain = 0;
                return { dealt: 0, healed: 0, crit: false, text: (target.name || 'Đối thủ') + ' né được đòn.' };
            }
            const crit = !options.noCrit && this.rng() < rates.crit;
            const mult = Math.min(4, options.multiplier || 1), elemental = options.elemental ?? 1;
            const hit = this.combatAttack(st, target, mult, crit, { elemental, penetration: pen, skipItem: true, noCombo: followup > 0 || options.scripted, critDamageBonus: options.critDamage || 0 });
            let primary = hit.damage - (hit.combo || 0);
            primary *= 1 + Math.max(-.9, Math.min(.35, bonus));
            let dealt = primary + (hit.combo || 0), derived = 0;
            const d0 = F.damage(st.ATK, target.DEF ?? target.def ?? 0, elemental, Math.min(1, pen + (this.bodyTraits().penetration || 0) + (this.cultivationBonuses?.().penetration || 0)), false, st.CRIT_DMG);
            if (followup > 0)
                derived += d0 * followup;
            if (sword)
                derived += d0 * .45;
            if (c.stored > 0) {
                derived += Math.min(c.stored, d0 * .60);
                c.stored = 0;
            }
            if (options.scripted) {
                const each = Math.min(.35, Math.max(0, 4 - mult) / 3);
                for (let i = 0; i < 3; i++) {
                    const critical = this.rng() < H.COMBAT_ATTRIBUTES.rates(st, target).crit;
                    derived += d0 * each * (critical ? st.CRIT_DMG : 1);
                }
            }
            dealt += derived;
            const available = b.enemyHp ?? s.enemyHp;
            let rate = (this.bodyTraits().lifesteal || 0) + bon.lifesteal + (options.lifesteal || 0);
            const heal = rate > 0 ? this.itemHeal(b, Math.min(Math.max(0, available), primary) * rate * this.healPower(), 'lifesteal', Math.max(0, c.hp * .02 - (c.lifestealUsed || 0))) : 0;
            c.lifestealUsed += heal;
            b.enemyHp = Math.max(0, available - dealt);
            if (nho && c.mpLockEnd < c.action)
                s.mp = Math.min(c.mp, s.mp + (options.cost || 0) * .20);
            if (manual && !options.noNho && this.itemHasSet('nho') && !nho)
                c.vanMach = Math.min(2, c.vanMach + 1);
            if (manual && this.itemHasSet('kiem') || this.itemEnlightened('kiem') && crit) {
                c.marks = Math.min(2, c.marks + 1);
                c.markEnd = c.action + 3;
            }
            if (!baConsumed && (this.itemHas('ba_the', b) || options.baCharge)) {
                const was = c.chain;
                c.chain = Math.min(2, c.chain + 1);
                if (c.chain === 2 && was < 2) {
                    c.readyEnd = c.action + 2;
                }
            }
            if (this.itemEnlightened('ba_the')) {
                c.baHits = (c.baHits || 0) + 1;
                if (c.baHits >= 2) {
                    c.baHits = 0;
                    c.baPen = Math.min(.24, (c.baPen || 0) + .08);
                }
            }
            this.itemPair(b, 'attack');
            return { dealt, healed: heal, crit, combo: derived + (hit.combo || 0), text: 'Công kích' + (crit ? ' (bạo kích)' : '') + ': −' + F.fmt(dealt) + '.' };
        }
    });
}
const API = { domain, commands, install };
export default API;
export { API as 'module.exports' };
