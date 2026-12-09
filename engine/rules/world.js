/* Miền luật: world — nhiệm vụ, kỳ ngộ thủ công, tông môn và thế mạnh linh căn. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'world';
  const commands = Object.freeze([
    'claimQuest', 'claimFragments', 'manualEncounter', 'measureRoots', 'switchBranch', 'sectTrial', 'joinSect', 'leaveSect', 'donateSect',
    'setBlessing', 'setSectRepeat', 'startSectMission', 'claimSectMission', 'abortSectMission',
    'buySect', 'storyMark'
  ]);

  function install(API) {
    const H = API, F = H.F, {
      ITEMS, QUESTS, item,
      ELEMENT_NAMES, BEATS,
      SECTS, SECT_RANKS, SECT_MISSIONS, SECT_SHOP
    } = H;
    const at = (game, now) => Number.isFinite(now) ? now : game.s.lastUpdate;
    const pick = (xs, rng) => xs[Math.min(xs.length - 1, Math.floor(rng() * xs.length))];
    const sectDefault = H.sectDefault;
    /* Một lệnh tự sự thuộc đúng miền world, không trao bất kỳ tài nguyên nào. */
    const storyById = Object.fromEntries([
      ...Object.entries(H.STORY.NPCS).flatMap(([npcId, tiers]) =>
        Object.entries(tiers).map(([tier, entry]) => [entry.id, {
          ...entry, npcId, minAffinity: { stranger: 0, familiar: 20, confidant: 55 }[tier]
        }]))
    ]);

    Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
      featureOpen(id) {
        const f = H.FEATURES[id];
        return !!f && this.s.realm >= f.realm;
      },
      requireFeature(id) {
        const f = H.FEATURES[id];
        if (!f) throw Error('Tính năng không tồn tại.');
        if (this.s.realm < f.realm) throw Error(f.label + ' mở ở cảnh giới ' + F.REALMS[f.realm] + '.');
      },
      storyMark(payload) {
        const entry = Object.hasOwn(storyById, payload.id) ? storyById[payload.id] : null;
        if (!entry) throw Error('Không tìm thấy trang Thiên Thư này.');
        if (entry.unlock && this.s.realm < entry.unlock.realm)
          throw Error('Cảnh giới chưa đủ để đọc chương này.');
        if (entry.npcId && (this.s.npcAffinities[entry.npcId] || 0) < entry.minAffinity)
          throw Error('Thiện cảm chưa đủ để nghe câu chuyện này.');
        if (payload.option !== undefined) {
          if (!entry.choices?.some(choice => choice.id === payload.option))
            throw Error('Lời đáp không hợp lệ.');
          if (this.s.story.flags[payload.id] && this.s.story.flags[payload.id] !== payload.option)
            throw Error('Lời đã ghi vào Thiên Thư không thể đổi.');
          this.s.story.flags[payload.id] = payload.option;
        }
        this.s.story.read[payload.id] = true;
        return { id: payload.id, option: this.s.story.flags[payload.id] || null };
      },
      claimQuest(payload) {
        const s = this.s, novice = H.NOVICE_QUESTS.find(q => q.id === payload.id);
        if (novice) {
          const info = this.noviceQuestInfo();
          if (!info.quest || info.quest.id !== novice.id || !info.ready) throw Error('Chưa thể nhận thưởng nhiệm vụ tân thủ.');
          s.stone += novice.stone;
          this.add(novice.item, novice.qty);
          s.claimed.push(novice.id);
          this.log('Hoàn thành nhiệm vụ tân thủ: ' + novice.name + '.');
          return [novice.id, novice.name, 1, novice.stone, novice.item, novice.qty];
        }
        const q = QUESTS.find(q => q[0] === payload.id);
        if (!q || s.claimed.includes(q[0]) || s.progress[q[0]] < q[2]) throw Error('Chưa thể nhận thưởng.');
        s.stone += q[3];
        this.add(q[4], q[5]);
        s.claimed.push(q[0]);
        return q;
      },
      noviceQuestInfo() {
        const s = this.s, index = H.NOVICE_QUESTS.findIndex(q => !s.claimed.includes(q.id));
        if (index < 0) return { quest: null, index: H.NOVICE_QUESTS.length, ready: false };
        const def = H.NOVICE_QUESTS[index];
        const q = s.path === 'the' && def.bodyText ? { ...def, ...def.bodyText } : def;
        const done = {
          novice_meditate: s.progress.meditate >= 60,
          novice_sect: s.sect.joined,
          novice_mission: s.sect.missionsDone >= 1,
          novice_explore: !!s.exploration.last,
          novice_alchemy: s.progress.alchemy >= 1,
          novice_stage: s.realm > 0 || s.stage >= 3,
          novice_peak: s.realm > 0 || s.stage >= F.STAGES[0],
          novice_foundation: s.realm >= 1
        };
        return { quest: q, index, ready: !!done[q.id] };
      },
      borrowSectBook(payload) {
        const s = this.s, book = H.SECT_BOOKS.find(b => b.id === payload.id);
        if (!s.sect.joined) throw Error('Hãy gia nhập tông môn trước khi mượn sách.');
        if (!book) throw Error('Không tìm thấy sách trong Tàng Kinh Các.');
        if (s.realm < book.minRealm) throw Error('Cảnh giới chưa đủ để mượn sách này.');
        if (s.borrowedBook === book.id) throw Error('Bạn đang mượn quyển sách này.');
        const points = Number.isSafeInteger(s.adventurePoints) ? s.adventurePoints : 0;
        if (points < book.cost) throw Error('Không đủ điểm lịch luyện.');
        s.adventurePoints = points - book.cost;
        s.borrowedBook = book.id;
        this.log('Tàng Kinh Các · mượn ' + book.name + ' · −' + book.cost + ' điểm lịch luyện.');
        return { id: book.id, name: book.name, cost: book.cost, points: s.adventurePoints };
      },
      claimFragments() {
        const s = this.s, parts = ITEMS.filter(x => x.kind === 'QITEM');
        if (s.claimed.includes('fragments')) throw Error('Đã nhận thưởng.');
        if (!parts.length || !parts.every(x => this.count(x.code) > 0)) throw Error('Chưa đủ sáu mảnh.');
        parts.forEach(x => this.take(x.code));
        // Phần thưởng Thiên Tinh được cộng atomically tại repository khi commit command.
        // Không dùng Đạo vận trong state nữa, tránh hai loại tiền song song.
        s.claimed.push('fragments');
        return 10;
      },
      manualEncounter(payload, now) {
        now = at(this, now);
        const s = this.s;
        if (now < s.encounter.usedAt + 90000) throw Error('Cơ duyên đang hồi phục.');
        const kind = payload.index === 0 ? 'HERB' : payload.index === 1 ? 'MAT' : 'PILL';
        const pool = ITEMS.filter(x => x.kind === kind && x.tier === s.realm);
        const x = pool.length ? pool[s.encounter.index % pool.length] : null;
        let part = null;
        if (x) this.add(x.code);
        if (s.realm === 13) {
          const parts = ITEMS.filter(x => x.kind === 'QITEM');
          if (parts.length) { part = parts[s.encounter.index % parts.length]; this.add(part.code); }
        }
        s.encounter.index++;
        s.encounter.usedAt = now;
        return { item: x || null, part };
      },

      activeElements() { return ELEMENT_NAMES.map((_, i) => i).filter(i => this.s.roots[i] >= 50); },
      rootEffects() {
        const out = { attack: 0, hp: 0, mp: 0, sta: 0, guard: 0, rate: 0, crit: 0, dodge: 0, regen: 0, heal: 0, mpRegen: 0, critDmg: 0, reduction: 0 };
        const els = this.activeElements();
        const base = H.ELEMENT_BASE;
        const add = effects => { for (const [key, value] of Object.entries(effects || {})) out[key] += value; };
        if (this.s.rootType === 'Dị') add(H.DI_LINH_CAN[this.s.rootSub]?.effects);
        else if (this.s.rootType === 'Hỗn Độn') add({ hp: .15, mp: .15, attack: .10, guard: .10, dodge: .05, crit: .05, critDmg: .20 });
        else for (const i of els) add(base[i]);
        return out;
      },
      affinity(element) {
        if (element < 0) return 0;
        const els = this.activeElements();
        if (this.s.rootType === 'Hỗn Độn') return .10;
        if (this.s.rootType === 'Dị') return els.includes(element) ? .20 : 0;
        if (els.some(i => BEATS[i] === element)) return .20;
        return els.some(i => BEATS[element] === i) ? -.20 : 0;
      },

      branchDefinition() {
        const legacy = ['kiem', 'dan'].includes(this.s.path), branches = H.branchesFor(legacy ? 'phap' : this.s.path);
        const branch = legacy ? this.s.path : this.s.branch;
        return typeof branch === 'string' && Object.hasOwn(branches, branch) ? branches[branch] : null;
      },
      bodyTraits() { return this.s.path === 'the' ? this.branchDefinition()?.traits || {} : {}; },
      combatPath() {
        if (this.s.path === 'kiem' || (this.s.path === 'phap' && this.s.branch === 'kiem')) return 'kiem';
        return this.s.path === 'dan' ? 'phap' : ['the', 'phap'].includes(this.s.path) ? this.s.path : '';
      },
      demonSkill() { return H.DEMON.skills[this.combatPath()] || null; },
      pathCombat() {
        return this.branchDefinition()?.combat || H.PATHS[this.s.path === 'dan' ? 'phap' : this.s.path]?.combat || {};
      },
      manualCost(key, skillIndex = 0) {
        const skill = H.MANUALS.skillOf(item(key), skillIndex);
        if (!skill) throw Error('Kỹ năng chưa mở ở phẩm chất công pháp này.');
        const bonuses = this.itemBonuses(), c = this.itemContext(), t = c?.tonic, x = t && item(t.code);
        let reduction = bonuses.manualCost, increase = bonuses.manualCostIncrease;
        if (t && c.action-t.start<=3) {
          const e = x.system2.effects.find(e=>e.type==='manual_cost_reduction');
          if(e && t.uses>0) reduction += H.ITEM_SYSTEM2_RULES.effectValue(e,x,this.s);
          if(skill.kind==='attack' && t.attackBoost) increase += x.system2.negativeEffects.find(e=>e.type==='next_attack_manual_cost_increase')?.value || 0;
        }
        reduction = Math.min(.2,reduction+(c?.costDiscount||0));
        const a=this.manualAffinity(item(key));
        const affinity = item(key)?.system2 ? a<.85?1.25:a===.85?1.10:1 : 1;
        return this.maxMp() * Math.min(.45,skill.mpPct * affinity * (this.pathCombat().manualCost || 1) * (1-reduction) * (1+increase));
      },
      healPower() {
        return 1 + this.rootEffects().heal + (this.branchDefinition()?.heal || 0) +
          (this.cultivationBonuses?.().heal || 0) +
          (this.manualEffects?.().heal || 0) + (this.itemBonuses?.().heal || 0) +
          (this.isBody() ? (this.s.acupoints?.heal || 0) * F.BODY.ACUPOINT_GROUPS.heal.heal : 0);
      },
      sectDefinition() { return this.s.sect.joined ? SECTS.find(x => x.id === this.s.sect.id) : null; },
      sectDisciple() {
        const s = this.s;
        return (s.sect.joined && Object.hasOwn(H.SECT_DISCIPLES, s.sect.discipleClass) && H.SECT_DISCIPLES[s.sect.discipleClass]) || H.sectDiscipleForRoot(s.rootType, s.sect.id);
      },
      sectRank() {
        const index = Math.max(0, SECT_RANKS.findLastIndex(r => this.s.sect.earned >= r.at));
        return { ...SECT_RANKS[index], next: SECT_RANKS[index + 1] || null };
      },
      sectIncome() { return F.income_by_source(this.s.realm)['tông môn'] * this.sectRank().stipend; },
      /* Nhân quả ghi theo từng sự kiện; không có điểm thiện/ác chung. */
      karmaFlag(key, choice, text) {
        const karma = this.s.karma || (this.s.karma = { flags: {}, log: [] });
        karma.flags[key] = choice;
        karma.log.push({ at: this.s.lastUpdate, key, choice: String(choice), text: String(text || '') });
        if (karma.log.length > 40) karma.log.splice(0, karma.log.length - 40);
      },
      /* Ma khí lộ ra lần đầu: tông môn chính đạo trục xuất, Huyết Sát Môn trọng thưởng.
         Chỉ chạy một lần khi demon.known chuyển từ false sang true. */
      demonExpose() {
        const s = this.s, id = s.sect.id;
        if (!s.demon?.active || !s.demon.known) return '';
        if (id === 'thanhvan' && s.sect.joined) {
          s.sect = sectDefault();
          this.karmaFlag('bi_tong_mon_truc_xuat', id, 'Thanh Vân Tông trục xuất vì ma khí đã lộ');
          this.log('Thanh Vân Tông phát hiện ma khí · trục xuất khỏi sơn môn, mất chức vị và cống hiến.');
          return 'Thanh Vân Tông trục xuất ngươi khỏi sơn môn.';
        }
        if (id === 'huyetsat' && s.sect.joined) {
          s.sect.contribution = Math.min(1e9, s.sect.contribution + 50);
          this.karmaFlag('huyet_sat_hoan_nghenh', id, 'Huyết Sát Môn ban thưởng vì ma khí đã lộ');
          this.log('Huyết Sát Môn nhận ra ma khí · cống hiến +50.');
          return 'Huyết Sát Môn nhận ra ma khí và ban thêm 50 cống hiến.';
        }
        return '';
      },
      /* Lần đo linh căn đầu tiên tại Vấn Linh Đài. Kết quả cố định vĩnh viễn;
         đo lại chỉ trả lại đúng kết quả cũ, không gieo mới. */
      measureRoots() {
        const s = this.s;
        if (s.rootMeasured) return { measured: true, roots: [...s.roots], rootType: s.rootType, rootSub: s.rootSub };
        const r = H.rollRoots(this.rng);
        s.roots = [...r.roots]; s.rootType = r.rootType; s.rootSub = r.rootSub || ''; s.rootMeasured = true;
        this.karmaFlag('linh_can_do', r.rootType, 'Đo linh căn lần đầu: ' + H.rootLabel(r.rootType, r.rootSub));
        this.log('Vấn Linh Đài soi rõ ' + H.rootLabel(r.rootType, r.rootSub) + '. Linh căn đã định, không thể đổi.');
        return { measured: true, roots: [...s.roots], rootType: s.rootType, rootSub: s.rootSub };
      },
      /* Đổi nhánh trong cùng đạo lộ: giữ nguyên cảnh giới, công pháp và pháp bảo.
         Mỗi lần đổi tốn linh thạch theo cảnh giới và có thời gian chờ 24 giờ. */
      branchSwitchCost() { return Math.max(300, Math.round(F.price_ha(this.s.realm) * 0.1)); },
      branchSwitchReadyAt() { return (this.s.branchChangedAt || 0) + 86400000; },
      switchBranch(payload, now) {
        now = at(this, now);
        const s = this.s, requestedBranch = payload.branch, branches = H.branchesFor(s.path), body = s.path === 'the';
        if (!['the', 'phap'].includes(s.path)) throw Error('Đạo lộ này không thể đổi nhánh.');
        const branch = body ? H.normalizeBodyBranch(requestedBranch) : requestedBranch;
        if (typeof requestedBranch !== 'string' || (requestedBranch !== '' && !Object.hasOwn(branches, requestedBranch))) throw Error('Nhánh ' + (body ? 'Thể' : 'Pháp') + ' tu không hợp lệ.');
        if (body && !branch) throw Error('Thể tu cần chọn một trong bốn nhánh chính.');
        if (Object.hasOwn(payload, 'bodyElement')) throw Error('Thể tu không còn chọn dạng nguyên tố riêng.');
        if (s.branch === branch) throw Error('Đang ở đúng nhánh này.');
        if (s.realm < 1) throw Error('Phải đạt ' + (body ? H.F.BODY.REALMS[1].name : 'Trúc Cơ') + ' mới đủ căn cơ đổi nhánh.');
        if (s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.retreat?.active || s.sect?.mission || s.craftQueue?.length)
          throw Error('Đang có hoạt động: hãy hoàn tất lịch luyện, bí cảnh, bế quan, ủy thác hoặc luyện đan trước khi đổi nhánh.');
        if (now < this.branchSwitchReadyAt()) throw Error('Nhánh vừa đổi; hãy chờ thêm ' + Math.ceil((this.branchSwitchReadyAt() - now) / 3600000) + ' giờ.');
        const cost = this.branchSwitchCost();
        this.spend(cost);
        this.cancelItemPreparation();
        s.branch = branch;
        s.bodyElement = '';
        s.branchChangedAt = now;
        // Đổi hình thái không hồi tài nguyên; kẹp theo trần mới để không giữ máu/MP vượt trần.
        s.hp = Math.min(s.hp, this.stats(now).HP);
        s.mp = Math.min(s.mp, this.maxMp());
        const name = branch ? branches[branch].name : 'Nho tu';
        this.karmaFlag(body ? 'chuyen_nhanh_the' : 'chuyen_nhanh_phap', branch || s.path, 'Chuyển sang ' + name + ' · ' + cost + ' linh thạch');
        this.log('Chuyển nhánh · ' + name + ' · giữ nguyên cảnh giới, công pháp và pháp bảo.');
        return { branch, name, cost, readyAt: this.branchSwitchReadyAt() };
      },
      /* Thử tuyển vào một tông: đo linh căn (pháp tu) hoặc thể chất (thể tu) nếu chưa đo, rồi tông quyết định ngay.
         Đạt thì nhập môn với danh phận tương ứng; không đạt thì vẫn là tán tu và có thể thử tông khác. */
      sectTrial(payload) {
        const id = payload.id, d = SECTS.find(x => x.id === id), s = this.s;
        if (!d) throw Error('Tông môn không hợp lệ.');
        if (s.sect.joined) throw Error('Đã là đệ tử tông môn.');
        const first = !s.rootMeasured;
        if (first) this.measureRoots();
        const base = { id, name: d.name, first, rootType: s.rootType, rootSub: s.rootSub, roots: [...s.roots], body: s.path === 'the' };
        if (id === 'thanhvan' && s.demon?.active && s.demon.known) {
          this.karmaFlag('bi_tong_mon_tu_choi', id, 'Thanh Vân Tông từ chối vì ma khí đã lộ');
          this.log('Thanh Vân Tông từ chối vì ma khí đã lộ; đạo hữu vẫn là tán tu.');
          return { ...base, accepted: false, reason: 'ma_khi' };
        }
        const disciple = H.sectDiscipleForRoot(s.rootType, id);
        if (!disciple) {
          this.karmaFlag('bi_tong_mon_tu_choi', id, d.name + ' không nhận ' + (base.body ? 'thể chất' : 'linh căn') + ' này');
          this.log(d.name + ' không nhận ' + (base.body ? 'thể chất' : 'linh căn') + ' này; đạo hữu vẫn là tán tu.');
          return { ...base, accepted: false, reason: 'can_co' };
        }
        const joined = this.joinSect({ id });
        return { ...base, accepted: true, disciple: joined.disciple };
      },
      joinSect(payload) {
        const id = payload.id, d = SECTS.find(x => x.id === id);
        if (!d) throw Error('Tông môn không hợp lệ.');
        if (this.s.sect.joined) throw Error('Đã là đệ tử tông môn.');
        if (!this.s.rootMeasured) throw Error('Hãy đo linh căn tại Vấn Linh Đài trước khi gia nhập tông môn.');
        if (id === 'thanhvan' && this.s.demon?.active && this.s.demon.known) {
          this.karmaFlag('bi_tong_mon_tu_choi', id, 'Thanh Vân Tông từ chối vì ma khí đã lộ');
          throw Error('Thanh Vân Tông đã biết ma khí của ngươi; hãy tìm nơi khác hoặc tiếp tục làm Tán tu.');
        }
        const disciple = H.sectDiscipleForRoot(this.s.rootType, id);
        if (!disciple) throw Error(d.name + ' không nhận linh căn này; hãy thử tông môn khác hoặc tiếp tục làm Tán tu.');
        this.s.sect = { ...sectDefault(), joined: true, id, discipleClass: disciple.id };
        this.karmaFlag('gia_nhap_tong_mon', id, 'Gia nhập ' + d.name + ' với tư cách ' + disciple.name);
        this.log('Gia nhập ' + d.name + ' · ' + disciple.name + ' · được hưởng ' + F.currency(this.s.realm).name.toLocaleLowerCase('vi-VN') + ' định kỳ và nhận ủy thác tông môn.');
        return { ...d, disciple };
      },
      leaveSect() {
        if (this.s.sect.mission) throw Error('Hãy hoàn tất hoặc hủy nhiệm vụ trước.');
        const id = this.s.sect.id;
        this.s.sect = sectDefault();
        this.karmaFlag('roi_bo_tong_mon', id, 'Rời tông môn ' + (SECTS.find(x => x.id === id)?.name || id));
        this.log('Rời tông môn, trở lại làm tán tu.');
      },
      addContribution(n) { const x = this.s.sect; x.contribution += n; x.earned += n; },
      donateSect() {
        if (!this.s.sect.joined) throw Error('Chưa nhập tông.');
        this.spend(F.price_ha(this.s.realm));
        this.addContribution(100);
        this.log('Cống hiến tông môn +100.');
      },
      setBlessing(payload) {
        if (!this.s.sect.joined) throw Error('Chưa nhập tông.');
        this.s.sect.blessing = payload.enabled;
        return payload.enabled;
      },
      setSectRepeat(payload) {
        if (!this.s.sect.joined) throw Error('Chưa nhập tông.');
        this.s.sect.repeat = payload.enabled;
        return payload.enabled;
      },
      sectMissions(all = false) {
        return SECT_MISSIONS.filter(m => (!m.sect || m.sect === this.s.sect.id) && (all || (m.minRealm <= this.s.realm && m.tier <= this.sectRank().tier)));
      },
      featuredMission(now = this.s.lastUpdate) {
        const list = this.sectMissions().filter(m => !m.legacy);
        const offset = Math.max(0, SECTS.findIndex(x => x.id === this.s.sect.id)) * 7;
        return list[(Math.floor(now / 864e5) + offset) % list.length] || null;
      },
      missionChance(def) {
        if (def.legacy) return 1;
        const st = F.stats(this.s.realm, this.s.stage - 1), baseline = F.combat_power(st.HP, st.ATK, st.DEF);
        return Math.max(.1, Math.min(.98, .68 + .14 * this.stats().CP / baseline - .035 * (def.tier - 1) + (this.s.talent[def.stat] || 0) * .012));
      },
      _startSectMission(id, now) {
        const s = this.s, def = this.sectMissions().find(m => m.id === id);
        if (!s.sect.joined) throw Error('Chưa nhập tông.');
        if (s.sect.mission || s.dungeon.active || s.dungeon.run) throw Error('Hãy hoàn tất chuyến bí cảnh hoặc nhiệm vụ đang nhận.');
        if (!def) throw Error('Nhiệm vụ chưa mở.');
        if (s.hp < this.stats().HP * .4) throw Error('Cần ít nhất 40% sinh lực.');
        s.sect.mission = {
          id, start: now, end: now + def.seconds * 1000, realm: s.realm, stage: s.stage,
          featured: this.featuredMission(now)?.id === id, chance: this.missionChance(def)
        };
        this.log('Nhận nhiệm vụ tông môn: ' + def.name + '.');
        return s.sect.mission;
      },
      startSectMission(payload, now) { return this._startSectMission(payload.id, at(this, now)); },
      abortSectMission() {
        this.s.sect.mission = null;
        this.s.sect.repeat = false;
        this.log('Hủy nhiệm vụ tông môn, không nhận thưởng.');
      },
      _claimSectMission(now) {
        const s = this.s, m = s.sect.mission;
        if (!m) throw Error('Chưa nhận nhiệm vụ tông môn.');
        if (now < m.end) throw Error('Nhiệm vụ chưa hoàn thành.');
        const def = SECT_MISSIONS.find(d => d.id === m.id), previous = this.sectRank().index;
        const success = def.legacy || this.rng() < m.chance;
        const excellent = success && !def.legacy && this.rng() < .08 + s.talent.phucDuyen * .01;
        const mult = (m.featured ? 1.5 : 1) * (excellent ? 2 : 1);
        const contribution = success ? Math.round(def.contribution * mult) : 0;
        const stone = success && !def.legacy ? F.income_rate(m.realm) * def.seconds * .25 * mult : 0;
        const exp = success && !def.legacy ? this.gainExp(F.base_rate(m.realm) * def.seconds * .18 * mult) : 0;
        if (success) { this.addContribution(contribution); s.adventurePoints = Math.min(1e9, (s.adventurePoints || 0) + contribution); s.stone += stone; s.sect.missionsDone++; }
        else { s.hp = Math.max(1, s.hp - this.stats().HP * .1); s.sect.repeat = false; }
        s.sect.mission = null;
        const text = def.name + (success ? (excellent ? ' · xuất sắc' : ' · hoàn thành') + ' · cống hiến +' + contribution + ', điểm lịch luyện +' + contribution + ', ' + F.format_linh_thach(stone, s.realm) + ', tu vi +' + F.fmt(exp) : ' · thất bại, mất 10% sinh lực tối đa.') + (m.featured ? ' · ủy thác nổi bật ×1,5.' : '.');
        const result = { id: def.id, at: now, success, contribution, stone, exp, text };
        s.sect.last = result;
        this.log('Tông môn · ' + text);
        if (this.sectRank().index > previous) this.log('Được sắc phong chức vị tông môn: ' + this.sectRank().name + '.');
        return { ...result, def };
      },
      claimSectMission(payload, now) { return this._claimSectMission(at(this, now)); },
      finishSect(now, offline) {
        const x = this.s.sect;
        if (!x.repeat || !x.mission || x.mission.end > now) return null;
        const result = this._claimSectMission(now);
        if (!offline && result.success && this.s.hp >= this.stats().HP * .4) {
          if (this.s.craftQueue.length || this.s.dungeon.active || this.s.dungeon.run || this.s.exploration?.active) {
            x.repeat = false;
            this.log('Tạm dừng tự nhận ủy thác vì đạo thân đang làm việc khác.');
          } else this._startSectMission(result.id, now);
        }
        return result;
      },
      sectShopOffer(id) {
        const d = SECT_SHOP.find(x => x.id === id);
        if (!d) return null;
        const reward = d.kind ? this.rewardItem(d.kind, d.effect, this.s.realm, () => 0) : null;
        const cost = Math.ceil(Math.max(d.cost * (1 + this.s.realm) ** 1.2, reward ? this.price(reward.code) * d.count / F.income_rate(this.s.realm) * .6 : 0));
        return { ...d, item: reward, cost, locked: !this.s.sect.joined || this.sectRank().index < d.rank || (!!d.sect && this.s.sect.id !== d.sect) || (!!d.kind && !reward) };
      },
      buySect(payload) {
        if (H.SECT_BOOKS.some(book => book.id === payload.id)) return this.borrowSectBook(payload);
        const id = payload.id;
        const offer = this.sectShopOffer(id), x = this.s.sect;
        if (!offer || offer.locked) throw Error('Vật phẩm tông môn chưa mở.');
        if (x.contribution < offer.cost) throw Error('Không đủ cống hiến.');
        x.contribution -= offer.cost;
        this.add(offer.item.code, offer.count);
        const name = offer.item.name;
        this.log('Kho tông môn · nhận ' + name + ' ×' + offer.count + ' · −' + offer.cost + ' cống hiến.');
        return { ...offer, name };
      },
      rewardItem(kind, effect, realm = this.s.realm, rng = this.rng, budget = Infinity) {
        const pool = ITEMS.filter(x => x.kind === kind && (!effect || x.effect === effect) && x.tier <= realm && (!x.bodyOnly || this.isBody()) && this.price(x.code) <= budget);
        if (!pool.length) return null;
        const tier = Math.max(...pool.map(x => x.tier));
        return pick(pool.filter(x => x.tier === tier), rng);
      }
    }));
  }

  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
