/* Miền luật: adventures — bí cảnh và kỳ ngộ tự động. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'adventures';
  const commands = Object.freeze(['startDungeon', 'abortDungeon', 'enterDungeon', 'dungeonAct']);
  /* Bí cảnh tương tác: chi phí thể lực mỗi hành động (guard hồi thể lực), thưởng thêm khi tự tay đánh. */
  const RUN = Object.freeze({ attack: 8, power: 24, guardGain: 20, passiveGain: 4, floorGain: 12, healMp: .18, healPct: .26, healCd: 3, bonus: 1.2, logMax: 6, mobHp: .6, mobAtk: .75, bossHp: 1.8, bossAtk: .8 });

  function install(API) {
    const H = API, F = H.F, ATTR = H.COMBAT_ATTRIBUTES, {
      DUNGEONS, ENCOUNTERS, ENCOUNTER_RARITIES, ENCOUNTER_INTERVAL
    } = H;
    H.DUNGEON_RUN = RUN; // UI đọc chi phí thể lực/hồi chiêu để hiển thị, không tự định giá trị
    const at = (game, now) => Number.isFinite(now) ? now : game.s.lastUpdate;
    const seedRng = seed => () => {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const cultivationCombat = game => {
      const bonus = game.cultivationBonuses?.() || {};
      return { penetration: bonus.penetration || 0, critDamage: bonus.critDamage || 0 };
    };

    Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
      dungeonEnemy(d, floor) {
        /* Bí cảnh dùng cùng thang sức mạnh với quái theo cảnh giới; thủ lĩnh chỉ
           nhận thêm hệ số tầng cuối thay vì HP tuyệt đối từ design-raw. */
        const st = F.stats(d.realm, 0), mult = (.48 + .12 * (floor - 1)) * (floor === d.floors ? 1.5 : 1);
        return F.combat_power(st.HP, st.ATK, st.DEF) * mult;
      },
      simulateDungeon(d, snapshot, rng) {
        const st = snapshot.stats, modern = Number.isFinite(st.COMBO_CHANCE), profile = snapshot.bodyCombat && Object.hasOwn(H.BODY_BRANCHES, snapshot.bodyCombat.branch) ? snapshot.bodyCombat : null;
        const penetration = snapshot.cultivationCombat?.penetration || 0, critDamage = snapshot.cultivationCombat?.critDamage || 0;
        // stats đã có hệ số chỉ số của nhánh; không dùng lại CP hoặc nhân
        // hình thái thêm lần nữa khi tính sát thương.
        const basePower = F.combat_power(st.HP, st.ATK, st.DEF, st.CRIT), power = basePower * (1 + snapshot.affinity);
        let hp = snapshot.hp, floors = 0, damage = 0, healed = 0, combos = 0, controls = 0;
        for (let floor = 1; floor <= d.floors; floor++) {
          if (hp < st.HP * .25) break;
          const enemy = this.dungeonEnemy(d, floor), ratio = enemy / Math.max(1, power), mitigation = enemy / (enemy + .6 * st.DEF);
          const boss = floor === d.floors && H.DESIGN.raw.boss.find(x => x['tên boss'] === d.boss);
          const foe = this.runEnemy(d, floor);
          const piercing = foe ? F.damage(st.ATK, foe.DEF, 1, penetration) / F.damage(st.ATK, foe.DEF, 1) : 1;
          let enemyHp = enemy * (boss ? 4 : 3);
          const enemyMax = enemyHp;
          for (let turn = 0; turn < 40 && hp > 0 && enemyHp > 0; turn++) {
            let controlled = false;
            if (profile || modern) {
              const variance = .85 + rng() * .3, critical = rng() < ATTR.rates(st, foe).crit;
              const missed = modern && ATTR.rates(st, foe).dodge > 0 && rng() < ATTR.rates(st, foe).dodge;
              const hit = missed ? { damage: 0, combo: 0 } : this.combatAttack(st, foe, 1, critical, { profile, hp, rng, elemental: 1 + snapshot.affinity, cultivationPenetration: penetration });
              const dealt = basePower * variance * hit.damage / F.damage(st.ATK, foe.DEF, 1);
              const primary = dealt * (hit.damage > 0 ? 1 - (hit.combo || 0) / hit.damage : 0);
              const recovered = this.bodyLifesteal(Math.min(enemyHp, primary), st.HP, hp, profile);
              hp = Math.min(st.HP, hp + recovered); healed += recovered; damage += dealt;
              enemyHp -= dealt;
              controlled = !!hit.control;
              if (hit.combo) combos++;
              if (controlled && enemyHp > 0) controls++;
            } else {
              // Giữ nền sát thương và thứ tự RNG cũ; chỉ bổ sung kiếm văn đã chụp lúc vào.
              enemyHp -= power * (.85 + rng() * .3) * (rng() < st.CRIT ? 1.5 + critDamage : 1) * piercing;
            }
            if (enemyHp > 0 && !controlled && rng() >= ATTR.rates(foe, st).dodge) {
              const phase = boss ? H.DESIGN.phase(boss['mã boss'], enemyHp / enemyMax)?.multiplier || 1 : 1;
              const critical = modern && rng() < ATTR.rates(foe, st).crit;
              const combo = modern && ATTR.rates(foe, st).combo > 0 && rng() < ATTR.rates(foe, st).combo ? foe.COMBO_DMG : 0;
              hp -= st.HP * .045 * ratio * mitigation * phase * (1 - this.bodyIncomingReduction(profile)) * ((critical ? foe.CRIT_DMG : 1) + combo);
            }
          }
          if (enemyHp > 0) break;
          floors = floor;
        }
        return { floors, hp: Math.max(0, hp), ...(profile || modern ? { damage, healed, combos, controls } : {}) };
      },
      estimateDungeon(id) {
        const d = DUNGEONS.find(x => x.id === id);
        if (!d || d.realm > this.s.realm) return 0;
        return this.simulateDungeon(d, { stats: this.stats(), hp: this.s.hp, affinity: this.affinity(d.element), bodyCombat: this.bodyCombatProfile(),
          cultivationCombat: cultivationCombat(this) }, seedRng(7391)).floors;
      },
      _startDungeon(id, now) {
        const s = this.s, d = DUNGEONS.find(x => x.id === id), stats = this.stats(now);
        if (!d || d.realm > s.realm) throw Error('Bí cảnh chưa mở.');
        if (s.dungeon.active || s.dungeon.run || s.sect.mission) throw Error('Hãy hoàn tất chuyến bí cảnh hoặc nhiệm vụ đang nhận.');
        if (s.hp < stats.HP * .5) throw Error('Cần ít nhất 50% sinh lực để vào bí cảnh.');
        const bodyCombat = this.bodyCombatProfile();
        s.dungeon.active = {
          id, start: now, end: now + d.seconds * 1000, seed: Math.floor(this.rng() * 4294967296), stats,
          hp: s.hp, affinity: this.affinity(d.element), cultivationCombat: cultivationCombat(this), ...(bodyCombat ? { bodyCombat } : {})
        };
        this.log('Bước vào bí cảnh ' + d.name + ' · ' + d.floors + ' tầng · thủ lĩnh ' + d.boss + '.');
        return s.dungeon.active;
      },
      startDungeon(payload, now) { return this._startDungeon(payload.id, at(this, now)); },
      abortDungeon() {
        if (!this.s.dungeon.active) throw Error('Chưa thám hiểm bí cảnh.');
        this.s.dungeon.active = null;
        this.log('Rút khỏi bí cảnh, chuyến đi không có phần thưởng.');
      },
      /* Chốt thưởng một chuyến bí cảnh (tự động hoặc tương tác): ghi kỷ lục, cộng linh thạch/tu vi/tinh hoa, tạo kết quả. */
      grantDungeonReward(d, floors, at, rng, bonus = 1) {
        const s = this.s, record = s.dungeon.records[d.id] || { best: 0, runs: 0, clears: 0, firstAt: 0 };
        const full = floors === d.floors, first = full && record.clears === 0, fraction = floors / d.floors;
        const stone = F.income_rate(d.realm) * d.seconds * .45 * fraction * (first ? 2 : 1) * bonus;
        let exp = this.gainExp(F.base_rate(d.realm) * d.seconds * .35 * fraction * (first ? 2 : 1) * bonus);
        if (full) {
          const boss = H.DESIGN.raw.boss.find(x => x['tên boss'] === d.boss);
          if (boss) {
            const reward = this.rewardDefinedEnemy(boss['mã boss'], 1, rng);
            exp += reward.exp;
            for (const [code, n] of Object.entries(reward.items)) this.log('Thủ lĩnh rơi ' + H.item(code).name + ' ×' + n + '.');
          }
          record.clears++;
          if (first) record.firstAt = at;
        }
        s.stone += stone;
        record.runs++;
        record.best = Math.max(record.best, floors);
        s.dungeon.records[d.id] = record;
        const text = d.name + ' · ' + floors + '/' + d.floors + ' tầng' + (full ? ' · hạ ' + d.boss : ' · rút lui dưỡng thương') +
          (first ? ' · thông quan đầu tiên!' : '.') + ' Nhận ' + F.format_linh_thach(stone, s.realm) + ', ' + F.fmt(exp) + ' tu vi.';
        const result = { id: d.id, at, floors, success: full, first, stone, exp, text };
        s.dungeon.last = result;
        this.log('Bí cảnh · ' + text);
        return result;
      },
      finishDungeon(now) {
        const s = this.s, a = s.dungeon.active;
        if (!a || now < a.end) return null;
        const d = DUNGEONS.find(x => x.id === a.id), rng = seedRng(a.seed), sim = this.simulateDungeon(d, a, rng);
        s.dungeon.active = null;
        if (sim.hp <= 0) {
          s.hp = 0;
          if (this.guardianSave(now)) {
            this.log('Niết Bàn Bất Diệt giữ lại sinh lực sau bí cảnh; không có phần thưởng.');
            return { id: d.id, died: false, survived: true, why: 'guardian', success: false, floors: sim.floors };
          }
          this.markDeath('combat', now);
          this.log('Bí cảnh đoạt mạng đạo thân; không có phần thưởng.');
          return { id: d.id, died: true, why: 'combat', success: false, floors: sim.floors };
        }
        const result = this.grantDungeonReward(d, sim.floors, a.end, rng);
        const maxHp = this.stats(now).HP, change = (sim.hp - a.hp) / a.stats.HP;
        s.hp = Math.max(0, Math.min(maxHp, s.hp + maxHp * (a.bodyCombat ? change : Math.min(0, change))));
        if (a.bodyCombat && (sim.healed > 0 || sim.combos > 0 || sim.controls > 0))
          this.log('Bí cảnh · hồi ' + F.fmt(sim.healed || 0) + ' sinh lực · ' + (sim.combos || 0) + ' liên kích · ' + (sim.controls || 0) + ' lần khống chế.');
        return result;
      },
      /* Đối thủ của một tầng trong chuyến tương tác. Chỉ số quy theo cảnh giới bí cảnh để người vừa đủ cảnh giới đánh được;
         thủ lĩnh vẫn dùng tỉ lệ né/bạo kích, giai đoạn và bảng thưởng của dữ liệu thiết kế. */
      runEnemy(d, floor) {
        const design = floor === d.floors && H.DESIGN.raw.boss.find(x => x['tên boss'] === d.boss);
        const st = F.stats(d.realm, 0), mult = .5 + .08 * (floor - 1), last = floor === d.floors;
        return {
          name: last ? d.boss : 'Hộ vệ tầng ' + floor, profileId: (last ? 'dungeon_' : 'guard_') + d.id,
          HP: st.HP * mult * (last ? RUN.bossHp : RUN.mobHp), ATK: st.ATK * mult * (last ? RUN.bossAtk : RUN.mobAtk), DEF: st.DEF * mult,
          DODGE: design ? design['eva (%)'] / 100 : 0, CRIT: design ? design['crit (%)'] / 100 : .05,
          CRIT_DMG: design ? design['crit_dame (%)'] / 100 : 1.5, boss: last, id: design ? design['mã boss'] : '', element: d.element, ...ATTR.enemy(last ? 'boss' : 'thường')
        };
      },
      rollIntent(boss) { return this.rng() < (boss ? .4 : .25) ? 'heavy' : 'light'; },
      enterDungeon(payload, now) {
        now = at(this, now);
        const s = this.s, d = DUNGEONS.find(x => x.id === payload.id), st = this.stats(now);
        if (!d || d.realm > s.realm) throw Error('Bí cảnh chưa mở.');
        if (s.dungeon.active || s.dungeon.run || s.sect.mission) throw Error('Hãy hoàn tất chuyến bí cảnh hoặc nhiệm vụ đang nhận.');
        if (s.hp < st.HP * .5) throw Error('Cần ít nhất 50% sinh lực để vào bí cảnh.');
        const enemy = this.runEnemy(d, 1), staMax = Math.round(st.STA);
        s.auto = false;
        s.dungeon.run = {
          id: d.id, floor: 1, enemyMax: enemy.HP, enemyHp: enemy.HP, sta: staMax, staMax, turn: 0,
          intent: this.rollIntent(enemy.boss), healCd: 0, cd: {}, cleared: 0, log: ['Bước vào ' + d.name + '. Tầng 1: ' + enemy.name + '.']
        };
        this.initEnemyAI(s.dungeon.run, enemy);
        this.itemBattleStart(s.dungeon.run,now);
        this.log('Vào bí cảnh ' + d.name + ' · tự tay chiến đấu ' + d.floors + ' tầng.');
        return s.dungeon.run;
      },
      _endRun(d, now, why) {
        const s = this.s, run = s.dungeon.run;
        const result = this.grantDungeonReward(d, run.cleared, now, this.rng, RUN.bonus);
        s.dungeon.run = null;
        return { ...result, why };
      },
      /* Hồi chiêu công pháp trong bí cảnh giảm một lượt sau mỗi lượt đánh. */
      _tickRunCd(run) {
        for (const key of Object.keys(run.cd || {})) run.cd[key] = Math.max(0, run.cd[key] - 1);
      },
      dungeonAct(payload, now) {
        now = at(this, now);
        if (this.s.hp <= 0 || this.isDead()) throw Error('Sinh lực đã cạn; đạo thân tọa hóa.');
        const s = this.s, run = s.dungeon.run, action = payload.action;
        if (!run) throw Error('Chưa vào bí cảnh trực tiếp.');
        const d = DUNGEONS.find(x => x.id === run.id);
        if(this.itemCombatEnabled(run)||H.item(payload.code)?.system2) return this.itemDungeonAct(payload,now);
        if (action === 'retreat') return { ended: this._endRun(d, now, 'retreat') };
        const st = this.stats(now), enemy = this.runEnemy(d, run.floor), say = text => { run.log.unshift(text); run.log.length = Math.min(RUN.logMax, run.log.length); };
        if ((action === 'attack' || action === 'power') && run.sta < RUN[action]) throw Error('Không đủ thể lực, hãy dùng công pháp không tốn thể lực hoặc đan, rồi chờ hồi sức.');
        const healCost = this.maxMp() * RUN.healMp;
        if (action === 'heal') {
          if (run.healCd > 0) throw Error('Hồi phục còn ' + run.healCd + ' lượt nữa.');
          if (s.mp < healCost) throw Error('Không đủ linh khí.');
        }
        /* Công pháp ngoại tu: chiêu thức chính của người chơi. Tiêu hao linh lực như ở Lịch luyện,
           hồi chiêu tính theo lượt; chiêu tấn công còn tốn thể lực bằng một đòn thường. */
        let manual = null;
        if (action === 'manual') {
          const key = payload.code, x = key && H.item(key);
          if (!x || H.MANUALS.school(x) !== 'ngoai' || !(key in s.learned) || !s.activeManuals.includes(key))
            throw Error('Hãy đặt công pháp ngoại tu vào ô trước khi dùng.');
          const skillIndex = payload.skillIndex ?? 0, k = H.MANUALS.skillOf(x, skillIndex);
          if (!k) throw Error('Kỹ năng chưa mở ở phẩm chất công pháp này.');
          const cdKey = 'm:' + H.MANUALS.cooldownKey(key, skillIndex);
          run.cd = run.cd || {};
          if ((run.cd[cdKey] || 0) > 0) throw Error('Kỹ năng còn ' + run.cd[cdKey] + ' lượt hồi.');
          const cost = this.manualCost(key, skillIndex);
          if (s.mp < cost) throw Error('Linh lực không đủ để thi triển chiêu thức.');
          if (k.kind === 'attack' && run.sta < RUN.attack) throw Error('Không đủ thể lực, hãy dùng công pháp không tốn thể lực hoặc đan, rồi chờ hồi sức.');
          manual = { key, x, k, cost, cdKey, name: skillIndex ? k.name + ' · ' + x.name : x.name, power: this.manualPower(key) };
        }
        let dealt = 0, healed = 0, taken = 0, guarding = false, crit = false, takenCrit = false, bonusDef = 0, bonusDodge = 0, feedback = {};
        if (manual) {
          const { k, cost, power, cdKey, name } = manual;
          s.mp -= cost;
          run.cd[cdKey] = Math.max(1, Math.ceil(k.cooldown / H.BATTLE.secondsPerTurn)) + 1;
          if (k.kind === 'attack') {
            run.sta -= RUN.attack;
            if (this.rng() >= ATTR.rates(st, enemy).dodge) {
              crit = this.rng() < ATTR.rates(st, enemy).crit;
              const hit = this.combatAttack(st, enemy, H.MANUALS.attackMultiplier(k, power), crit, { elemental: 1 + this.affinity(d.element) });
              dealt = hit.damage; feedback = this.bodyHitFeedback(hit, run.enemyHp, st.HP, say); healed = feedback.healed || 0;
              run.enemyHp = Math.max(0, run.enemyHp - dealt);
              say('Thi triển ' + name + (crit ? ' (bạo kích)' : '') + ': −' + F.fmt(dealt) + '.');
            } else say(enemy.name + ' né được ' + name + '.');
          } else if (k.kind === 'heal') {
            healed = Math.max(0, Math.min(st.HP - s.hp, k.value * power * this.healPower()));
            s.hp += healed;
            say('Thi triển ' + name + ': sinh lực +' + F.fmt(healed) + '.');
          } else if (k.kind === 'guard') {
            bonusDef = k.value * power;
            say('Thi triển ' + name + ': phòng ngự tăng cho lượt này.');
          } else {
            bonusDodge = k.value * power / 100;
            say('Thi triển ' + name + ': né tránh tăng cho lượt này.');
          }
        } else if (action === 'artifact') {
          /* Pháp bảo kích hoạt: giống công pháp, có hồi chiêu theo lượt, không tốn linh lực hay thể lực. */
          const key = payload.code, x = key && H.item(key), dsg = x && H.DESIGN.effects[x.code];
          if (!x || !s.equipment.includes(key) || !dsg || dsg['điều kiện kích hoạt'] !== 'khi kích hoạt')
            throw Error('Pháp bảo này không có kỹ năng kích hoạt.');
          run.cd = run.cd || {};
          if ((run.cd['a:' + key] || 0) > 0) throw Error('Pháp bảo còn ' + run.cd['a:' + key] + ' lượt hồi.');
          if (dsg['hiệu ứng'] === 'giáp ảo') {
            const shield = st.HP * dsg['lá chắn (% hp tối đa)'] / 100;
            run.shield = (run.shield || 0) + shield;
            say('Kích hoạt ' + x.name + ': hộ thuẫn ' + F.fmt(shield) + '.');
          } else if (dsg['hiệu ứng'] === 'hồi máu') {
            run.regen = { amount: dsg['hồi máu (hp)'] / dsg['chu kỳ hồi (giây)'] * H.BATTLE.secondsPerTurn, turns: Math.max(1, Math.ceil(dsg['thời gian (giây)'] / H.BATTLE.secondsPerTurn)) };
            say('Kích hoạt ' + x.name + ': hồi phục theo lượt.');
          } else throw Error('Hiệu ứng kích hoạt chưa hỗ trợ.');
          run.cd['a:' + key] = Math.max(1, Math.ceil(dsg['hồi chiêu (giây)'] / H.BATTLE.secondsPerTurn)) + 1;
        } else if (action === 'item') {
          /* Đan hỗ trợ trong bí cảnh: chỉ đan hồi sinh lực, linh lực. */
          const x = payload.code && H.item(payload.code);
          if (!x || x.kind !== 'PILL' || !['HOI_PHUC', 'HOI_HP', 'HOI_MP'].includes(x.effect)) throw Error('Bí cảnh chỉ dùng được đan hồi phục.');
          const out = this.battleUseItem(run, payload.code);
          healed = out.healed || 0;
          say(out.text);
        } else if (action === 'attack' || action === 'power') {
          run.sta -= RUN[action];
          if (this.rng() >= ATTR.rates(st, enemy).dodge) {
            crit = this.rng() < ATTR.rates(st, enemy).crit;
            const hit = this.combatAttack(st, enemy, action === 'power' ? 2.2 : 1, crit, { elemental: 1 + this.affinity(d.element) });
            dealt = hit.damage; feedback = this.bodyHitFeedback(hit, run.enemyHp, st.HP, say); healed = feedback.healed || 0;
            run.enemyHp = Math.max(0, run.enemyHp - dealt);
            say((action === 'power' ? 'Trọng kích' : 'Đánh') + (crit ? ' bạo kích' : '') + ' ' + enemy.name + ': −' + F.fmt(dealt) + '.');
          } else say(enemy.name + ' né được đòn của bạn.');
        } else if (action === 'guard') {
          guarding = true;
          run.sta = Math.min(run.staMax, run.sta + RUN.guardGain);
          say('Thủ thế vận khí, thể lực +' + RUN.guardGain + '.');
        } else {
          s.mp -= healCost;
          healed = Math.min(st.HP - s.hp, st.HP * RUN.healPct * this.healPower());
          s.hp += healed;
          run.healCd = RUN.healCd + 1;
          say('Vận công hồi phục: sinh lực +' + F.fmt(healed) + '.');
        }
        if (run.enemyHp <= 0) {
          run.cleared = run.floor;
          if (run.floor >= d.floors) { say('Hạ ' + enemy.name + '!'); return { dealt, healed, taken, crit, ...feedback, ended: this._endRun(d, now, 'clear') }; }
          run.floor++;
          const next = this.runEnemy(d, run.floor);
          run.enemyMax = run.enemyHp = next.HP;
          run.sta = Math.min(run.staMax, run.sta + RUN.floorGain);
          this.initEnemyAI(run, next);
          run.healCd = Math.max(0, run.healCd - 1);
          this._tickRunCd(run);
          run.turn++;
          say('Qua tầng ' + run.cleared + '. Tầng ' + run.floor + ': ' + next.name + '.');
          return { dealt, healed, taken, crit, ...feedback, floorCleared: run.cleared };
        }
        const move = this.enemyMove(run, enemy), heavy = run.intent === 'heavy';
        if (feedback.control) say(enemy.name + ' đang bị ' + feedback.control + ', không thể phản kích.');
        else if (this.rng() >= ATTR.rates(enemy, st, { dodge: bonusDodge }).dodge) {
          const multiplier = move ? move.multiplier : heavy ? 1.8 : 1;
          takenCrit = this.rng() < ATTR.rates(enemy, st).crit;
          let hit = this.enemyCombatDamage(enemy, st, multiplier * (1 - this.rootEffects().reduction), takenCrit, bonusDef) * (1 - this.bodyIncomingReduction());
          if (guarding) hit *= heavy ? .2 : .4;
          taken = this.absorbCombatDamage(hit, now);
          const blocked = Math.min(run.shield || 0, taken);
          if (blocked > 0) { run.shield -= blocked; taken -= blocked; }
          s.hp -= taken;
          run.guard = guarding;
          this.enemyMoveEffect(run, enemy, move, taken, now);
          run.guard = false;
          say(enemy.name + (move ? ' thi triển ' + move.name : heavy ? ' tung đòn nặng' : ' tấn công') + (guarding ? ' (đã thủ thế)' : '') + ': −' + F.fmt(taken) + ' sinh lực.');
        } else say('Bạn né được đòn của ' + enemy.name + '.');
        run.turn++;
        run.healCd = Math.max(0, run.healCd - 1);
        this._tickRunCd(run);
        if (run.regen?.turns > 0 && s.hp > 0) {
          s.hp = Math.min(st.HP, s.hp + run.regen.amount * this.healPower());
          if (--run.regen.turns <= 0) run.regen = null;
        }
        run.sta = Math.min(run.staMax, run.sta + RUN.passiveGain);
        for (const x of run.statuses || []) {
          if (x.type === 'chảy máu') s.hp = Math.max(0, s.hp - s.hp * (x.pct || 0) * (1 - this.itemBonuses().dotReduction));
          if (x.type === 'độc') s.hp = Math.max(0, s.hp - (x.damage || 0) * (1 - this.itemBonuses().dotReduction));
          x.turns--;
        }
        run.statuses = (run.statuses || []).filter(x => x.turns > 0);
        this.enemyTurnEnd(run, enemy, move, !feedback.control);
        if (s.hp <= 0) {
          s.hp = 0;
          if (this.guardianSave(now)) {
            say('Niết Bàn Bất Diệt giữ lại sinh lực.');
            return { dealt, healed, taken, crit, ...feedback, takenCrit, died: false, guardian: true };
          }
          this.markDeath('combat', now);
          s.dungeon.run = null;
          say('Sinh lực cạn trong bí cảnh. Đạo thân tọa hóa.');
          this.log('Bí cảnh đoạt mạng đạo thân; không có phần thưởng.');
          return { dealt, healed, taken, crit, ...feedback, takenCrit, died: true, ended: { why: 'combat', died: true } };
        }
        return { dealt, healed, taken, crit, ...feedback, takenCrit, counter: !feedback.control };
      },
      encounterChance() {
        const t = this.s.talent;
        return Math.min(.5, (.3 + t.phucDuyen * .012 + (t.vanKhi + this.s.meta.upgrades.luck) * .004 + (H.raceBonus(this.s.race).luck || 0)) * (1 + H.PAVILION.bonus(this.s.pavilion?.coDuyen)));
      },
      resolveEncounter(ev, now) {
        const s = this.s, mult = ENCOUNTER_RARITIES[ev.rarity].mult, reward = [];
        const exp = () => reward.push('tu vi +' + F.fmt(this.gainExp(F.base_rate(s.realm) * 40 * mult)));
        const itemKinds = { herb: ['HERB'], seed: ['SEED'], pill: ['PILL', 'TU_VI'], material: ['MAT'], manual: ['BT'], break: ['PILL', 'DOT_PHA'] };
        if (itemKinds[ev.effect]) {
          const [kind, effect] = itemKinds[ev.effect];
          const x = this.rewardItem(kind, effect, s.realm, this.rng, F.income_rate(s.realm) * 180 * mult);
          if (x) { this.add(x.code); reward.push(x.name + ' ×1'); } else exp();
        } else if (ev.effect === 'stone' || ev.effect === 'loss') {
          const n = F.income_rate(s.realm) * 45 * mult;
          const gain = ev.effect === 'loss' ? -Math.min(s.stone * .02, n * .3) : n;
          s.stone += gain;
          reward.push((gain < 0 ? 'mất ' : '+') + F.format_linh_thach(Math.abs(gain), s.realm));
        } else if (ev.effect === 'hurt') {
          const n = Math.min(Math.max(0, s.hp - 1), this.stats(now).HP * .08);
          s.hp -= n;
          reward.push('sinh lực −' + F.fmt(n));
        } else if (ev.effect === 'heal') {
          const max = this.stats(now).HP, n = Math.min(max - s.hp, max * .3 * mult * this.healPower());
          s.hp += n;
          reward.push('sinh lực +' + F.fmt(n));
          exp();
        } else if (ev.effect === 'life' || ev.effect === 'insight') {
          const years = Math.max(1, Math.round(F.lifespan(s.realm) * .01));
          s.extraLife += years;
          reward.push('thọ nguyên +' + F.fmt(years) + ' năm');
          if (ev.effect === 'insight') exp();
        } else exp();
        const text = ev.desc + ' ' + reward.join(' · ') + '.', entry = { id: ev.id, at: now, text };
        const journal = s.encounter.journal[ev.id] || { count: 0, firstAt: now, lastAt: now };
        journal.count++; journal.lastAt = now;
        s.encounter.journal[ev.id] = journal;
        s.encounter.total++;
        s.encounter.recent.unshift(entry);
        s.encounter.recent.length = Math.min(12, s.encounter.recent.length);
        this.log('Kỳ ngộ [' + ENCOUNTER_RARITIES[ev.rarity].name + '] ' + ev.name + ': ' + text);
        return entry;
      },
      advanceEncounters(seconds, now, eff = 1) {
        const s = this.s, e = s.encounter, before = e.clock;
        e.clock += seconds * eff;
        const count = Math.floor(e.clock / ENCOUNTER_INTERVAL), found = [];
        e.clock %= ENCOUNTER_INTERVAL;
        if (!count) return found;
        const rareBoost = 1 + s.talent.phucDuyen * .035, luck = s.talent.vanKhi + s.meta.upgrades.luck;
        const pool = ENCOUNTERS.map(ev => ({
          ev,
          weight: ENCOUNTER_RARITIES[ev.rarity].weight / ENCOUNTERS.filter(x => x.rarity === ev.rarity).length *
            (ev.rarity ? rareBoost : 1) / (['loss', 'hurt'].includes(ev.effect) ? 1 + luck * .06 : 1)
        }));
        const total = pool.reduce((n, x) => n + x.weight, 0);
        for (let i = 0; i < count; i++) {
          if (this.rng() >= this.encounterChance()) continue;
          let roll = this.rng() * total, ev = pool[0].ev;
          for (const x of pool) { roll -= x.weight; if (roll <= 0) { ev = x.ev; break; } }
          const at = Math.min(now, s.lastUpdate + ((i + 1) * ENCOUNTER_INTERVAL - before) / eff * 1000);
          found.push(this.resolveEncounter(ev, at));
        }
        return found;
      }
    }));
  }

  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
