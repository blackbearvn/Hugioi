/* Miền luật: progression — tu vi online, đột phá, độ kiếp và tử vong vĩnh viễn,
   nâng cấp và thành tựu. Lệnh nhận (payload, now); now do phiên chơi cung cấp. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'progression';
  const commands = Object.freeze(['absorb', 'upgrade', 'breakthrough', 'openAcupoint', 'setAuto']);

  function install(API) {
    const H = API, F = H.F, { item, raceBonus, META_ACHIEVEMENTS, metaDefault, CHAOS } = H;
    const at = (game, now) => Number.isFinite(now) ? now : game.s.lastUpdate;

    Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
      need() { return this.isBody() ? F.body_exp_need(this.s.realm, this.s.stage - 1) : F.exp_need(this.s.realm, this.s.stage - 1); },
      /* Cộng tu vi khi online. Tiểu cảnh giới tự động đột phá khi đầy tu vi;
         tu vi chỉ dừng lại ở tầng cuối của đại cảnh giới, chờ người chơi bấm Đột phá thủ công. */
      gainExp(value) {
        let left = Math.max(0, Number(value) || 0), total = 0, guard = 0;
        while (left > 0 && guard++ < 400) {
          const take = Math.min(left, Math.max(0, this.need() - this.s.qi));
          this.s.qi += take;
          this.s.totalRunExp += take;
          total += take;
          left -= take;
          if (!this.autoStage()) break;
        }
        return total;
      },
      /* Tầng cuối của đại cảnh giới (viên mãn): chỉ còn đại đột phá bằng tay. */
      isPeakStage() { return this.s.stage >= this.stageMax(); },
      /* Tự động lên 1 tầng nhỏ nếu tu vi đã đầy. Trả về true nếu có lên tầng. */
      autoStage() {
        const s = this.s;
        if (s.completed || this.isPeakStage()) return false;
        if (s.qi + this.need() * 1e-12 < this.need()) return false;
        s.qi = 0; s.pity = 0; s.pillUses = 0; s.progress.breaks++;
        s.stage++;
        s.hp = this.stats().HP; s.mp = this.maxMp();
        this.log((this.isBody() ? 'Tự động rèn thân: ' : 'Tự động đột phá: ') + this.realmLabel() + '.');
        return true;
      },
      /* Độ mạnh của một công pháp đã học: lệch cảnh giới và độ thuần thục. */
      manualPower(key) {
        const s = this.s, x = item(key);
        const base = F.P.CP_MISMATCH ** Math.max(0, s.realm - x.tier) * (F.P.CP_MIN_MASTERY + (1 - F.P.CP_MIN_MASTERY) * (s.learned[key] || 0));
        const sy = x?.system2;
        if (!sy) return base;
        if (sy.school === 'noi' || sy.school === 'nghe') return base * this.manualAffinity(x);
        const q = [1, 1.12, 1.25, 1.38, 1.5][Math.max(0, Math.min(4, Number(x.sub) || 0))] || 1;
        return base * q * this.manualAffinity(x);
      },
      /* Hợp đạo lộ: đúng nhánh 1,00; cùng đạo lộ 0,85; khác đạo lộ 0,60; sách dùng chung 0,90. */
      manualAffinity(x) {
        const s = this.s, sy = x?.system2;
        if (!sy || sy.school === 'nghe') return 1;
        const b = sy.branchId;
        if (!b) return .9;
        if (H.ITEM_SYSTEM2_RULES.matchesBranch(s, b)) return 1;
        if (sy.path && s.path === sy.path) return .85;
        return .6;
      },
      itemBonuses(now = this.s.lastUpdate) {
        const base = H.ITEM_SYSTEM2_RULES.equipmentBonuses(this.s, this.s.equipment.map(item));
        return H.ITEM_SYSTEM2_RULES.combineBonuses(base, this.pillBonuses?.(now) || {});
      },
      itemSetInfo() {
        return H.ITEM_SYSTEM2_RULES.equipmentBonuses(this.s, this.s.equipment.map(item)).sets;
      },
      /* CP đấu trường chỉ nhận ngoại tu đã học và đang vận; nội tu đã nằm trong
         stats, bí tịch nghề không chiến đấu. Ước tính theo nhịp hồi chiêu, trần +18%. */
      combatManualBonus(st) {
        const s = this.s;
        let value = 0;
        for (const key of new Set(s.activeManuals)) {
          const x = item(key);
          if (!x || x.designOnly || !(key in s.learned)) continue;
          for (const k of H.MANUALS.skillsOf(x).filter(k => k.kind !== 'passive')) {
            const power = this.manualPower(key), turns = Math.max(1, Math.ceil(k.cooldown / H.BATTLE.secondsPerTurn)) + 1;
            const casts = Math.min(1 / turns, 1 / Math.max(1, 10 * k.mpPct * (this.pathCombat().manualCost || 1)));
            if (k.kind === 'attack') value += (H.MANUALS.attackMultiplier(k, power) - 1) * casts * .25;
            else if (k.kind === 'heal') value += Math.min(.35, k.value * power * this.healPower() / st.HP) * casts * .5;
            else if (k.kind === 'guard') value += Math.min(.35, k.value * power / Math.max(1, st.DEF)) * casts * .12;
            else value += Math.min(.35, k.value * power / 100) * casts * .3;
          }
        }
        return Math.min(.18, Math.max(0, value));
      },
      /* Cộng dồn hiệu lực bị động: nội tu đang vận hành, và bí tịch nghề đã lĩnh ngộ (không chiếm ô). */
      manualEffects() {
        const s = this.s, out = { rate: 0, attack: 0, guard: 0, heal: 0, controlResist: 0, alchemy: 0, alchemyChance: 0, forgeCost: 0, talismanCost: 0 };
        const parsed = x => {
          const d = x.design, m = d?.group === 'bí tịch' && String(d['công dụng']).match(/(\d+(?:[.,]\d+)?)\s*(?:điểm\s*)?%/);
          return m ? Number(m[1].replace(',', '.')) / 100 * 2 ** (x.sub - H.BY_ID[x.code].sub) : null;
        };
        const seenTrades = new Set();
        const keys = [...s.activeManuals, ...Object.keys(s.learned).filter(k => H.MANUALS.school(item(k)) === 'nghe')];
        for (const key of new Set(keys)) {
          const x = item(key), sc = H.MANUALS.school(x);
          if (!x || x.designOnly || !(key in s.learned)) continue;
          const power = this.manualPower(key), value = parsed(x);
          const bodyFx = x.bodyOnly ? x.design?.['hiệu ứng thể tu'] : null;
          if (sc === 'noi') {
            if (bodyFx) {
              out.rate += (bodyFx.rate || 0) * power;
              out.guard += (bodyFx.guard || 0) * power;
              out.attack += (bodyFx.attack || 0) * power;
              continue;
            }
            /* Nội kinh 2.0: giá trị đã theo phẩm trong `values`, không nhân thêm Q. */
            if (x.system2?.values) {
              const v = x.system2.values[Math.max(0, Math.min(4, Number(x.sub) || 0))] ?? x.system2.values[0] ?? 0;
              const stat = x.system2.stat;
              if (stat === 'guard') out.guard += v * power;
              else if (stat === 'heal') out.heal += v * power;
              else if (stat === 'controlResist') out.controlResist += v * power;
              else out.rate += v * power;
              continue;
            }
            if (value !== null) { out.rate += value * power; continue; }
            const e = F.cong_phap_effect(x.effect, x.sub, Math.max(0, s.realm - x.tier), s.learned[key]);
            out.rate += e.cong_gop_toc_do || 0;
            out.guard += e.tang_HP_DEF || 0;
          } else if (sc === 'nghe') {
            const t = H.MANUALS.trade(x);
            if (seenTrades.has(t)) continue;
            seenTrades.add(t);
            const best = this.tradeInfo?.(t);
            if (best?.learned && item(best.bookCode)?.system2?.trade) {
              if (t === 'dan') out.alchemyChance += best.bonus || 0;
              else if (t === 'khi') out.forgeCost += best.bonus || 0;
              else if (t === 'phu') out.talismanCost += best.bonus || 0;
            } else if (best?.learned) {
              const legacy=item(best.bookCode), amount=parsed(legacy);
              if(amount!==null){if(t==='dan')out.alchemyChance+=amount*this.manualPower(best.bookCode);else if(t==='khi')out.forgeCost+=amount*this.manualPower(best.bookCode);else if(t==='phu')out.talismanCost+=amount*this.manualPower(best.bookCode);}
              else if(legacy.effect==='DAN')out.alchemy+=F.cong_phap_effect('DAN',legacy.sub,Math.max(0,s.realm-legacy.tier),s.learned[best.bookCode]).ky_nang_luyen_dan||0;
            }
          }
        }
        return out;
      },
      rate(now = this.s.lastUpdate, withBuff = true) {
        const s = this.s, e = this.manualEffects();
        const cultivation = this.cultivationBonuses?.().rate || 0;
        const beastRate = 1 + (this.beastBonuses?.().rate || 0);
        const add = Math.min(.7, e.rate + (s.sect.blessing ? .1 : 0));
        const up = Math.min(.4, (s.tech[1] - 1) * .02 + s.permanent);
        const buff = withBuff ? F.dan_buff(s.buffs.filter(b => b.type === 'rate' && b.end > now).reduce((n, b) => n + b.points, 0)) : 0;
        const race = raceBonus(s.race).rate || 0;
        const talent = (s.talent?.ngoTinh || 0) * .015;
        const meta = 1 + (s.meta?.upgrades?.exp || 0) * .03;
        const pavilion = 1 + H.PAVILION.bonus(s.pavilion?.ngoTinh);
        const injury = this.isBody() && s.bodyInjury && s.bodyInjury.end > now ? Math.max(0, 1 - s.bodyInjury.rate) : 1;
        if (this.isBody()) return F.body_rate(s.realm, add, [up, Math.min(.25, buff), race, talent]) * (1 + cultivation) *
          meta * pavilion * (1 + (this.sectDefinition()?.rate || 0) + this.partnerRate()) * injury * beastRate;
        return F.cultivation_rate(s.realm, add, [up, Math.min(.25, buff), race, talent], s.rootType, 1 /* hệ số Đạo vận cũ đã ngừng sử dụng */) * (1 + cultivation) *
          meta * pavilion * (1 + this.rootEffects().rate + (this.sectDefinition()?.rate || 0) + this.partnerRate()) * beastRate;
      },
      stats(now = this.s.lastUpdate) {
        const s = this.s, body = this.isBody();
        const stage = body ? F.body_common_stage(s.realm, s.stage - 1) : s.stage - 1;
        const st = F.stats(s.realm, stage, body ? null : s.rootType), e = this.manualEffects();
        const rb = raceBonus(s.race), tal = s.talent || {}, br = this.branchDefinition() || {}, path = this.pathCombat();
        const luck = (s.meta?.upgrades?.luck || 0) * .005, rt = this.rootEffects(), sect = this.sectDefinition();
        let crit = 0, dodge = 0, sta = 0;
        for (const key of s.equipment) {
          const x = item(key), d = x?.design;
          if (d && d.group === 'pháp bảo') {
            const q = 2 ** (x.sub - H.BY_ID[x.code].sub);
            st.HP += d['hp cộng'] * q; st.ATK += d['atk cộng'] * q; st.DEF += d['def cộng'] * q;
            crit += d['crit cộng (%)'] / 100 * q; dodge += d['eva cộng (%)'] / 100 * q; sta += d['sta cộng'] * q;
          } else if (x) {
            const flat = F.item_flat_bonus(x.tier, x.sub);
            st.HP += F.P.HP0 * flat; st.ATK += F.P.ATK0 * flat; st.DEF += F.P.DEF0 * flat;
          }
        }
        const items = this.itemBonuses(now);
        st.DEF *= Math.max(.1,1+items.defense);
        crit += items.crit; dodge += items.dodge;
        const active = s.designCombat.buffs.filter(b => b.end > now);
        st.DEF += active.filter(b => b.type === 'def').reduce((sum, b) => sum + b.value, 0);
        dodge += active.filter(b => b.type === 'dodge').reduce((sum, b) => sum + b.value, 0);
        /* Hình thái áp sau chỉ số cộng từ đồ/buff như các đạo lộ khác. F.body_stats
           vẫn trả nền đã nhân hình thái cho lôi kiếp và các bên gọi thuần dữ liệu. */
        if (body) {
          const form = this.bodyRealmDef();
          st.HP *= form.hp; st.ATK *= form.atk; st.DEF *= form.def; st.SPD *= form.spd;
        }
        const cultivate = this.cultivationBonuses?.() || {};
        const beast = this.beastBonuses?.() || {};
        st.SPD *= path.spd || 1;
        st.HP *= (path.hp || 1) * (1 + (rb.hp || 0)) * (1 + (tal.canCot || 0) * .02) * (1 + H.PAVILION.bonus(s.pavilion?.canCot)) * (1 + e.guard) * (1 + rt.hp) * (1 + (br.hp || 0)) * (1 + (cultivate.hp || 0));
        st.DEF *= (path.def || 1) * (1 + (rb.def || 0)) * (1 + e.guard) * (1 + rt.guard) * (1 + (cultivate.guard || 0));
        st.ATK *= (path.atk || 1) * (1 + (br.attack || 0)) * (1 + (rb.atk || 0)) * (1 + (tal.canCot || 0) * .02) * (1 + H.PAVILION.bonus(s.pavilion?.canCot)) *
          (1 + e.attack + s.buffs.filter(b => b.type === 'attack' && b.end > now).reduce((n, b) => n + b.points, 0)) *
          (1 + rt.attack + (sect?.attack || 0)) * (1 + (cultivate.attack || 0));
        const acu = body ? (s.acupoints || {}) : null;
        if (acu) {
          st.HP *= 1 + (acu.heal || 0) * F.BODY.ACUPOINT_GROUPS.heal.hp;
          st.ATK *= 1 + (acu.atk || 0) * F.BODY.ACUPOINT_GROUPS.atk.atk;
          st.DEF *= 1 + (acu.def || 0) * F.BODY.ACUPOINT_GROUPS.def.def;
          st.SPD *= 1 + (acu.speed || 0) * F.BODY.ACUPOINT_GROUPS.speed.spd;
        }
        st.HP *= 1 + (beast.hp || 0);
        st.ATK *= 1 + (beast.attack || 0);
        st.DEF *= 1 + (beast.guard || 0);
        st.CRIT = Math.max(0, Math.min(.75, (F.crit_rate((tal.vanKhi || 0) * .005 + luck) + rt.crit + (sect?.crit || 0) + crit + (acu ? acu.speed * F.BODY.ACUPOINT_GROUPS.speed.crit : 0) + (cultivate.crit || 0) + (beast.crit || 0)) * (1 + H.PAVILION.bonus(s.pavilion?.vanKhi))));
        st.DODGE = Math.max(0, Math.min(.6, F.dodge_rate(0) + rt.dodge + dodge + (br.dodge || 0) + (cultivate.dodge || 0) + (beast.dodge || 0)));
        st.STA = (100 + sta) * (1 + rt.sta);
        st.CRIT_DMG = Math.max(1, Math.min(10, items.critDamage + 1.5 + rt.critDmg + (br.critDmg || 0) + (cultivate.critDamage || 0)));
        Object.assign(st, H.COMBAT_ATTRIBUTES.derive(this.bodyTraits(), items));
        st.CP = F.combat_power(st.HP, st.ATK, st.DEF, st.CRIT, st.CRIT_DMG) * (1 + this.combatManualBonus(st)) *
          this.bodyCombatPowerFactor(st, Math.min(.6, F.dodge_rate(0) + rt.dodge + dodge)) * H.COMBAT_ATTRIBUTES.powerFactor(st);
        return st;
      },
      maxMp() {
        const s = this.s;
        const bonus = s.equipment.reduce((sum, key) => {
          const x = item(key), d = x?.design;
          return sum + (d && d.group === 'pháp bảo' ? d['mp cộng'] * 2 ** (x.sub - H.BY_ID[x.code].sub) : 0);
        }, 0);
        const scale = this.isBody() ? F.stat_scale(s.realm, F.body_common_stage(s.realm, s.stage - 1)) : F.stat_scale(s.realm, s.stage - 1);
        return (100 * scale + bonus) * (1 + this.rootEffects().mp) * (this.pathCombat().mp || 1) * (1 + (this.cultivationBonuses?.().mp || 0)) * (1 + this.itemBonuses().maxMp);
      },
      chance() {
        const s = this.s, body = this.isBody();
        const base = body
          ? F.body_chance(s.realm, s.breakBonus + (s.sect.blessing ? .1 : 0), s.pity)
          : F.p_breakthrough(s.realm, s.stage - 1, s.breakBonus + (s.sect.blessing ? .1 : 0), s.pity);
        return Math.max(0, Math.min(body ? .95 : .98, (base +
          (s.talent?.vanKhi || 0) * .003 + (s.meta?.upgrades?.luck || 0) * .003 - (s.tamMa || 0) * H.TAM_MA_BREAK_PENALTY) * (1 + H.PAVILION.bonus(s.pavilion?.vanKhi))));
      },
      tribulation() {
        const s = this.s, st = this.stats(), body = this.isBody();
        const asc = body ? F.body_ascension(s.realm) : null;
        const events = !this.isPeakStage() ? []
          : body ? (asc ? [[asc.name, asc.bolts]] : [])
            : F.tribulation_events(s.realm);
        return events.map(([name, bolts], i) => {
          const [success, survived] = body
            ? F.body_survive_ascension(s.realm, st.HP, st.HP * s.shield, s.reduction, 0)
            : (i === 1 ? F.survive_ascension : F.survive_tribulation)(s.realm, st.HP, st.HP * s.shield, s.reduction, 0, s.rootType);
          return { name, bolts, success, survived, body };
        });
      },
      stageMax() { return this.isBody() ? F.BODY.STAGES : F.STAGES[this.s.realm]; },
      isBody() { return this.s.path === 'the' && F.body_index(this.s.realm) >= 0; },
      bodyRealmDef() { return F.body_of(this.s.realm) || F.BODY.REALMS[0]; },
      /* 36 khiếu chính mở ở Khai Khiếu: 12/24/36. 72 khiếu mở rộng mở dần
         từ Vô Cấu (mỗi tiểu cảnh +18) và đủ 108 ở Hỗn Nguyên. */
      acupointCap() {
        const i = F.body_index(this.s.realm);
        if (!this.isBody() || i < 3) return 0;
        if (i === 3) return Math.min(F.BODY.MAIN_ACUPOINTS, 12 * this.s.stage);
        if (i < 7) return F.BODY.MAIN_ACUPOINTS;
        if (i === 8) return F.BODY.MAX_ACUPOINTS;
        return Math.min(F.BODY.MAX_ACUPOINTS, F.BODY.MAIN_ACUPOINTS + F.BODY.EXPANSION_PER_GROUP * this.s.stage);
      },
      /* Khi đã mở đủ 36 khiếu chính, mỗi hướng được mở tối đa 27 khiếu. */
      acupointGroupCap() {
        if (F.body_index(this.s.realm) < F.BODY.EXPANSION_REALM) return F.BODY.PER_GROUP;
        return Object.keys(F.BODY.ACUPOINT_GROUPS).every(k => (this.s.acupoints?.[k] || 0) >= F.BODY.PER_GROUP)
          ? F.BODY.MAX_PER_GROUP : F.BODY.PER_GROUP;
      },
      /* Hình phạt đột phá Thể tu theo ba mức; chỉ đại bại mới có nguy cơ tọa hóa. */
      bodyFail(tier, now, ascension = null) {
        const s = this.s, f = this.bodyRealmDef().fail, max = this.stats().HP;
        const prevPity = s.pity || 0;
        s.pity = 0;
        if (tier === 'light') {
          s.qi = Math.max(0, this.need() * (1 - f.light));
          s.pity = Math.min(F.P.PITY_MAX, prevPity + 1);
          this.log('Rèn thân chưa thành: khí huyết hao ' + Math.round(f.light * 100) + '%, nhục thân vẫn nguyên vẹn.');
          return { died: false, tier, injury: null };
        }
        if (tier === 'heavy') {
          s.qi = Math.max(0, this.need() * (1 - f.heavy));
          s.hp = Math.max(1, Math.min(s.hp, max * (1 - f.hpHeavy)));
          s.bodyInjury = { rate: f.injuryRate, end: now + f.injurySeconds * 1000, name: 'Trọng thương' };
          s.pity = Math.min(F.P.PITY_MAX, prevPity + 1);
          this.log('Khí huyết phản phệ: mất ' + Math.round(f.heavy * 100) + '% khí huyết, trọng thương giảm ' + Math.round(f.injuryRate * 100) + '% tốc độ rèn thân trong ' + Math.round(f.injurySeconds / 60) + ' phút.');
          return { died: false, tier, injury: s.bodyInjury };
        }
        s.qi = Math.max(0, this.need() * (1 - f.crit));
        s.hp = Math.max(0, Math.min(s.hp, max * (1 - f.hpHeavy - 0.15)));
        s.bodyInjury = { rate: f.injuryRate * 1.5, end: now + f.injurySeconds * 1500, name: 'Kinh mạch đứt gãy' };
        if (f.drop && s.stage > 1) s.stage--;
        const death = Math.min(0.5, f.death + (ascension ? ascension.death : 0));
        if (this.rng() < death) {
          s.hp = 0;
          s.death = { cause: ascension ? 'tribulation' : 'body', at: now };
          this.log('Nhục thân sụp đổ trong lúc rèn thân. Đạo thân tọa hóa; kiếp này chấm dứt.');
          return { died: true, tier, deathChance: death };
        }
        this.log('Đại bại nhưng giữ được mạng: khí huyết cạn ' + Math.round(f.crit * 100) + '%, kinh mạch tổn thương nặng. May mắn đột phá bị xóa.');
        return { died: false, tier, injury: s.bodyInjury, deathChance: death };
      },
      /* Niết Bàn Bất Diệt: một lần mỗi canh giờ, đòn chí mạng giữ lại 10% sinh lực.
         Đây là bảo mệnh, không phải hồi sinh: nếu tiếp tục bị đánh trong trận, vẫn có thể chết. */
      guardianSave(now = this.s.lastUpdate) {
        const s = this.s;
        if (!this.isBody() || F.body_index(s.realm) < 6 || s.hp > 0) return false;
        if ((s.guardianReadyAt || 0) > now) return false;
        s.hp = Math.max(1, Math.round(this.stats().HP * F.BODY.GUARDIAN_HP));
        s.guardianReadyAt = now + F.BODY.GUARDIAN_COOLDOWN;
        this.log('Niết Bàn Bất Diệt: nhục thân tái tạo, giữ lại ' + Math.round(F.BODY.GUARDIAN_HP * 100) + '% sinh lực. Hồi phục sau 1 giờ.');
        return true;
      },
      bodyBreakthrough(now) {
        const s = this.s, ascension = F.body_ascension(s.realm);
        const chance = this.chance(), events = this.tribulation();
        const survived = events.every(x => x.success);
        s.breakBonus = 0; s.shield = 0; s.reduction = 0;
        if (!survived) {
          const tier = this.rng() < 0.55 ? 'heavy' : 'critical';
          const fail = this.bodyFail(tier, now, ascension);
          s.enemyHp = 0; s.combatClock = 0;
          return { success: false, died: fail.died, survived: false, chance, events, tier: fail.tier, injury: fail.injury };
        }
        if (this.rng() >= chance) {
          const roll = this.rng(), miss = Math.max(0, roll - chance), maxMiss = Math.max(1e-9, 1 - chance);
          const fail = this.bodyFail(F.body_fail_tier(s.realm, miss, maxMiss), now);
          s.enemyHp = 0; s.combatClock = 0;
          return { success: false, died: fail.died, survived: true, chance, events, tier: fail.tier, injury: fail.injury, pity: s.pity };
        }
        s.qi = 0; s.pity = 0; s.pillUses = 0; s.progress.breaks++;
        const next = F.body_next_slot(s.realm);
        if (next === null) { s.stage = F.BODY.STAGES; s.completed = true; }
        else {
          s.realm = next; s.stage = 1; s.pillRealmExp = 0; s.zone = s.realm;
          if (!s.locations.includes(s.zone)) { s.locations.push(s.zone); s.progress.travel++; }
          if (s.realm >= 2) for (const k of ['BT-900', 'BT-901']) if (!(k in s.learned)) s.learned[k] = .05;
        }
        let awaken = null;
        if (events.length && ['Ngụy', 'Tứ hành', 'Tam hành', 'Song', 'Thiên'].includes(s.rootType)) {
          const from = s.rootType, p = this.chaosChance();
          if (this.rng() < p) {
            s.rootType = 'Hỗn Độn'; s.rootSub = ''; awaken = { from, to: 'Hỗn Độn', chance: p };
            s.chaosTries = 0;
            this.log('Lôi kiếp tẩy luyện: ngũ hành linh căn hóa thành Hỗn Độn linh căn!');
          } else s.chaosTries = (s.chaosTries || 0) + 1;
        }
        s.hp = this.stats().HP; s.mp = this.maxMp(); s.enemyHp = 0; s.combatClock = 0;
        this.log('Rèn thân thành công: ' + this.realmLabel() + '.');
        return { success: true, chance, events, awaken, completed: s.completed };
      },
      openAcupoint(payload) {
        const s = this.s, group = payload.group;
        if (!this.isBody()) throw Error('Chỉ Thể tu mới khai mở khiếu huyệt.');
        const cap = this.acupointCap();
        if (!cap) throw Error('Khai Khiếu Cảnh mới bắt đầu mở khiếu huyệt.');
        const used = Object.values(s.acupoints).reduce((a, b) => a + b, 0);
        if (used >= cap) throw Error('Đã mở đủ ' + cap + ' khiếu huyệt ở tiểu cảnh giới hiện tại.');
        if (!Object.hasOwn(s.acupoints, group)) throw Error('Hướng khiếu huyệt không hợp lệ.');
        const groupCap = this.acupointGroupCap();
        if (s.acupoints[group] >= groupCap) throw Error('Hướng này đã mở tối đa ' + groupCap + ' khiếu.');
        s.acupoints[group]++;
        this.log('Khai mở khiếu huyệt ' + F.BODY.ACUPOINT_GROUPS[group].name + ' (' + s.acupoints[group] + '/' + groupCap + ').');
        return { group, count: s.acupoints[group], used: used + 1, cap, groupCap };
      },
      /* Xác suất thực: lôi kiếp là phép thử tất định (đủ hộ kiếp hay không), nên chỉ cần một đợt "chưa đủ sức"
         thì đột phá chắc chắn thất bại dù chance() vẫn hiện xác suất nền. Giao diện dùng hàm này để không đánh lừa người chơi. */
      breakthroughOdds() {
        const events = this.isPeakStage() ? this.tribulation() : [];
        const base = this.chance(), failing = events.filter(e => !e.success);
        return { base, chance: failing.length ? 0 : base, doomed: failing.length > 0, failing: failing.map(e => e.name), events };
      },
      breakthrough(payload, now) {
        now = at(this, now);
        const s = this.s;
        if (s.completed) throw Error(this.isBody() ? 'Nhục thân đã viên mãn; hành trình Thể tu chấm dứt.' : 'Đạo Tổ đã chứng đạo; hành trình đã viên mãn.');
        if (s.qi + this.need() * 1e-12 < this.need()) throw Error(this.isBody() ? 'Khí huyết chưa đầy.' : 'Tu vi chưa đầy.');
        if (!this.isPeakStage()) { this.autoStage(); return { success: true, chance: 1, events: [], auto: true }; }
        if (this.isBody()) return this.bodyBreakthrough(now);
        const chance = this.chance(), events = this.tribulation();
        const survived = events.every(x => x.success);
        const success = survived && this.rng() < chance;
        s.breakBonus = 0; s.shield = 0; s.reduction = 0;
        /* Hộ kiếp vỡ mới đoạt mạng. Nếu lôi kiếp đã qua nhưng xác suất phá cảnh
           trượt, đạo thân chỉ tổn thương: mất một phần tu vi và tích lũy may mắn
           để lần sau chắc hơn. Nhờ vậy cơ chế pity của đột phá mới có tác dụng. */
        if (!survived) {
          s.pity = 0;
          s.death = { cause: 'tribulation', at: now };
          this.log('Hộ kiếp vỡ trong lôi kiếp. Đạo thân tọa hóa; toàn bộ tiến trình kiếp này chấm dứt.');
          return { success: false, died: true, chance, events };
        }
        if (!success) {
          s.qi = Math.max(0, this.need() * (1 - F.P.FAIL_EXP_LOSS));
          s.pity = Math.min(F.P.PITY_MAX, (s.pity || 0) + 1);
          s.hp = this.stats().HP; s.mp = this.maxMp(); s.enemyHp = 0; s.combatClock = 0;
          this.log('Đột phá thất bại nhưng giữ được đạo thân. Tu vi tổn hại, may mắn đột phá tích lũy (' + s.pity + '/' + F.P.PITY_MAX + ').');
          return { success: false, died: false, survived: true, chance, events, pity: s.pity };
        }
        s.qi = 0; s.pity = 0; s.pillUses = 0; s.progress.breaks++;
        if (s.stage < F.STAGES[s.realm]) s.stage++;
        else if (s.realm < 13) {
          s.realm++; s.stage = 1; s.pillRealmExp = 0; s.permanent = 0; s.tech = [1, 1, 1, 1]; s.zone = s.realm;
          if (!s.locations.includes(s.zone)) { s.locations.push(s.zone); s.progress.travel++; }
          if (s.realm >= 2) for (const k of ['BT-900', 'BT-901']) if (!(k in s.learned)) s.learned[k] = .05;
        } else s.completed = true;
        let awaken = null;
        if (events.length && ['Ngụy', 'Tứ hành', 'Tam hành', 'Song', 'Thiên'].includes(s.rootType)) {
          const from = s.rootType, p = this.chaosChance();
          if (this.rng() < p) {
            s.rootType = 'Hỗn Độn'; s.rootSub = ''; awaken = { from, to: 'Hỗn Độn', chance: p };
            s.chaosTries = 0;
            this.log('Lôi kiếp tẩy luyện: ngũ hành linh căn hóa thành Hỗn Độn linh căn!');
          } else s.chaosTries = (s.chaosTries || 0) + 1;
        }
        s.hp = this.stats().HP; s.mp = this.maxMp(); s.enemyHp = 0; s.combatClock = 0;
        this.log('Đột phá thành công: ' + this.realmLabel() + '.');
        return { success, chance, events, awaken };
      },
      chaosChance() {
        const s = this.s, K = CHAOS;
        if (!['Ngụy', 'Tứ hành', 'Tam hành', 'Song', 'Thiên'].includes(s.rootType)) return 0;
        return Math.min(K.cap, K.base + (s.talent?.vanKhi || 0) * K.luck + Math.min(K.pityMax, (s.chaosTries || 0) * K.pity));
      },
      realmLabel() {
        const s = this.s;
        if (this.isBody()) {
          const label = F.BODY.STAGE_NAMES[Math.max(0, Math.min(F.BODY.STAGES - 1, s.stage - 1))];
          return this.bodyRealmDef().name + ' · ' + label + (s.completed ? ' · Viên mãn' : '');
        }
        const n = F.STAGES[s.realm];
        const label = n === 4 ? ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Đỉnh phong'][s.stage - 1]
          : s.realm === 13 ? ['Nhập Đạo', 'Hợp Đạo', 'Vô Thượng'][s.stage - 1] : 'Tầng ' + s.stage;
        return F.REALMS[s.realm] + ' · ' + label + (s.completed ? ' · Chứng đạo' : '');
      },
      upgradeBase(i) { return F.upgrade_base_cost(this.s.realm, i === 1 ? .02 : .02); },
      upgrade(payload, now) {
        const i = payload.index, wanted = payload.count;
        if (i !== 1) throw Error('Nâng cấp không hợp lệ.');
        const owned = this.s.tech[i] - 1, base = this.upgradeBase(i);
        const n = Math.min(20 - owned, wanted === 'max' ? F.max_buy(this.s.stone, base, F.P.UP_GROWTH, owned) : wanted);
        if (n <= 0) throw Error('Đã đủ cấp hoặc không đủ ' + F.currency(this.s.realm).name.toLocaleLowerCase('vi-VN') + '.');
        this.spend(F.bulk_cost(base, F.P.UP_GROWTH, owned, n));
        this.s.tech[i] += n;
        return n;
      },
      checkMeta(now = this.s.lastUpdate) {
        const s = this.s;
        if (!s.meta) s.meta = metaDefault();
        const out = [];
        for (const a of META_ACHIEVEMENTS) {
          if (!s.meta.achievements[a.id] && a.check(s)) {
            s.meta.achievements[a.id] = now;
            out.push(a);
          }
        }
        return out;
      },
      maxLife() {
        if (this.isBody()) return Math.round(F.body_lifespan(this.s.realm) * (H.RACE_LIFE[this.s.race] || 1)) + this.s.extraLife;
        return H.raceLife(this.s.race, this.s.realm) + this.s.extraLife;
      },
      isDead() { return !!this.s.death || (!this.s.completed && this.s.age >= this.maxLife()); },
      markDeath(cause, now = this.s.lastUpdate) {
        if (!['tribulation', 'pvp', 'combat', 'lifespan', 'body'].includes(cause)) throw Error('Nguyên nhân tọa hóa không hợp lệ.');
        if (!this.s.death) this.s.death = { cause, at: now };
        this.s.hp = Math.max(0, this.s.hp);
        return this.s.death;
      },
      lifeInfo() {
        const s = this.s, max = this.maxLife(), pace = this.isBody() ? F.body_aging_speed(s.realm) : F.aging_speed(s.realm);
        const left = Math.max(0, max - s.age), sec = pace > 0 ? left / pace : Infinity;
        return { max, left, pace, seconds: s.completed ? Infinity : Math.floor(sec), safeSeconds: Infinity };
      },
      warnLife(max) {
        const left = Math.floor(max - this.s.age), w = this._lifeWarn || (this._lifeWarn = {});
        for (const th of [1, 3, 10]) {
          if (left > th) continue;
          if (!w[th]) {
            for (const u of [1, 3, 10]) if (u >= th) w[u] = 1;
            this.log('⚠ Thọ nguyên chỉ còn ' + Math.max(0, left) + ' năm! Hãy đột phá đại cảnh giới để nới thọ nguyên, hoặc dùng Bạch Ngọc Đan nếu đã có. Nếu tọa hóa, toàn bộ hành trình kiếp này bị xóa.');
          }
          break;
        }
      },
      absorb(payload, now) {
        const coin = payload.index, count = payload.count === undefined ? 1 : payload.count;
        const currency = F.currency(this.s.realm);
        if (coin !== currency.index) throw Error('Đại giới này chỉ hấp thu ' + currency.name.toLocaleLowerCase('vi-VN') + '.');
        if (!Number.isSafeInteger(count) || count < 1 || count > F.ABSORB_COUNTS.at(-1)) throw Error('Số lượng hấp thu không hợp lệ.');
        if (this.s.qi >= this.need()) throw Error('Tu vi đã đầy.');
        this.spend(currency.value * count);
        return this.gainExp(F.absorb_exp(this.s.realm, coin, count));
      },
      setAuto(payload) { this.s.auto = payload.enabled; return payload.enabled; }
    }));
  }

  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
