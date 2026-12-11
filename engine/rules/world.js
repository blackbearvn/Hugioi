/* Miền luật: world — kỳ ngộ thủ công, tông môn và thế mạnh linh căn. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'world';
  const commands = Object.freeze([
    'claimFragments', 'manualEncounter', 'measureRoots', 'switchBranch', 'sectTrial', 'joinSect', 'leaveSect', 'donateSect',
    'setBlessing', 'buySect'
  ]);

  function install(API) {
    const H = API, F = H.F, {
      ITEMS, item,
      ELEMENT_NAMES, BEATS,
      SECTS, SECT_RANKS, SECT_SHOP
    } = H;
    const at = (game, now) => Number.isFinite(now) ? now : game.s.lastUpdate;
    const pick = (xs, rng) => xs[Math.min(xs.length - 1, Math.floor(rng() * xs.length))];
    const sectDefault = H.sectDefault;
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
        if (s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.retreat?.active || s.craftQueue?.length)
          throw Error('Đang có hoạt động: hãy hoàn tất lịch luyện, bí cảnh, bế quan hoặc luyện đan trước khi đổi nhánh.');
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
        this.log('Gia nhập ' + d.name + ' · ' + disciple.name + ' · được hưởng ' + F.currency(this.s.realm).name.toLocaleLowerCase('vi-VN') + ' định kỳ.');
        return { ...d, disciple };
      },
      leaveSect() {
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
