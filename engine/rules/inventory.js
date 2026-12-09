/* Miền luật: inventory — túi đồ, trang bị, công pháp, tiêu hao, mua bán, đấu giá mô phỏng. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'inventory';
  const commands = Object.freeze(['buy', 'sell', 'equip', 'learn', 'activate', 'use', 'sellYao', 'bid']);

  function install(API) {
    const H = API, F = H.F, { item, ITEMS } = H;
    H.SHOP_PER_CATEGORY = 7;
    H.SHOP_ROTATION_MS = 3600000;
    H.SHOP_GRACE_MS = 60000;
    H.SHOP_ENFORCE = true; // chỉ các bài kiểm thử luật khác mới tắt để mua món bất kỳ
    H.SHOP_QUALITY_WEIGHT = Object.freeze([60, 24, 11, 4, 1]); // Hạ → Tuyệt: càng cao càng hiếm
    H.shopRandom = seed => {
      let h = 2166136261;
      for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
      return () => { h = (h + 0x6D2B79F5) | 0; let z = Math.imul(h ^ (h >>> 15), 1 | h); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    };
    const at = (game, now) => Number.isFinite(now) ? now : game.s.lastUpdate;

    Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
      price(key) {
        const x = item(key);
        if (!x) throw Error('Không có vật phẩm này.');
        if (x.study) return F.price_ha(x.tier) * x.study.priceFactor;
        if (x.system2) return H.ITEM_SYSTEM2_RULES.value(x);
        if (x.kind === 'HERB') return F.herb_price(x.tier, x.sub, x.years);
        if (x.kind === 'SEED') return F.herb_price(x.tier, x.sub) * .5;
        return F.price_ha(x.tier, x.sub);
      },
      salePrice(key) {
        const x = item(key);
        if (!x) throw Error('Không có vật phẩm này.');
        return x.system2 ? H.ITEM_SYSTEM2_RULES.salePrice(x) : F.shop_sell_price(this.price(key));
      },
      /* Tàng Bảo Các: mỗi loại công dụng chỉ bày 7 món ngẫu nhiên theo đạo hữu và theo giờ.
         Phẩm càng cao càng hiếm. Hạt giống ngẫu nhiên là hàm thuần của (đạo hữu, vùng, cảnh giới, giờ, loại),
         nên máy khách và máy chủ tính ra cùng một kệ hàng. */
      shopWindow(now) { return Math.floor(now / H.SHOP_ROTATION_MS); },
      shopStock(now) {
        const s = this.s, bucket = this.shopWindow(now), body = this.isBody();
        const variable = ['PILL', 'EQ', 'BT', 'TAL'], byCategory = new Map();
        for (const x of ITEMS) {
          if (x.kind === 'QITEM' || x.tier > s.realm + 1 || (x.bodyOnly && !body)) continue;
          const cat = H.itemClassification(x)?.category;
          if (!cat) continue;
          const rows = byCategory.get(cat) || byCategory.set(cat, []).get(cat);
          if (!x.study && variable.includes(x.kind)) for (let sub = 0; sub < F.SUBPHAM.length; sub++) rows.push({ key: H.keyFor(x.code, sub), code: x.code, sub });
          else rows.push({ key: x.code, code: x.code, sub: x.sub });
        }
        const out = [];
        for (const category of H.ITEM_CATEGORIES) {
          let pool = byCategory.get(category.id);
          if (!pool?.length) continue;
          const rand = H.shopRandom([s.createdAt, s.zone, s.realm, bucket, category.id].join('|'));
          pool = pool.slice();
          for (let n = 0; n < H.SHOP_PER_CATEGORY && pool.length; n++) {
            const weight = row => H.SHOP_QUALITY_WEIGHT[Math.min(row.sub, H.SHOP_QUALITY_WEIGHT.length - 1)] || 1;
            let roll = rand() * pool.reduce((sum, row) => sum + weight(row), 0), pick = pool[pool.length - 1];
            for (const row of pool) { roll -= weight(row); if (roll <= 0) { pick = row; break; } }
            out.push(pick.key);
            pool = pool.filter(row => row.code !== pick.code);
          }
        }
        return out;
      },
      buy(payload, now) {
        const key = payload.code, x = item(key);
        if (!x || x.tier > this.s.realm + 1 || x.kind === 'QITEM') throw Error('Vật phẩm chưa mở khóa.');
        if (x.bodyOnly && !this.isBody()) throw Error('Chỉ Thể tu dùng được vật phẩm này.');
        const t = at(this, now);
        if (H.SHOP_ENFORCE && !this.shopStock(t).includes(key) && !this.shopStock(t - H.SHOP_GRACE_MS).includes(key)) throw Error('Món này không còn trong Tàng Bảo Các. Kệ hàng đã đổi, hãy xem lại.');
        const n = payload.count === undefined ? 1 : payload.count;
        if (!Number.isInteger(n) || n < 1 || n > 999) throw Error('Số lượng mua không hợp lệ.');
        this.spend(F.shop_buy_price(this.price(key)) * n);
        this.add(key, n);
        return key;
      },
      sell(payload, now) {
        const key = payload.code;
        if (this.s.equipment.includes(key)) throw Error('Hãy tháo pháp bảo trước khi bán.');
        this.take(key);
        const gain = this.salePrice(key);
        this.s.stone += gain;
        return gain;
      },
      equip(payload, now) {
        this.itemSwapGuard();
        const key = payload.code, s = this.s, x = item(key);
        if (!x || x.kind !== 'EQ' || !this.count(key)) throw Error('Không có pháp bảo này.');
        if (x.bodyOnly && !this.isBody()) throw Error('Chỉ Thể tu dùng được pháp bảo này.');
        if (s.equipment.includes(key)) {
          this.cancelItemPreparation();
          s.equipment = s.equipment.filter(k => k !== key);
          s.hp = Math.min(s.hp, this.stats().HP);
          s.mp = Math.min(s.mp, this.maxMp());
          return false;
        }
        if (x.tier > s.realm + 1) throw Error('Chỉ dùng pháp bảo cao hơn tối đa một cảnh giới.');
        if (s.equipment.length >= 4) throw Error('Đã đầy bốn ô pháp bảo.');
        this.cancelItemPreparation();
        s.equipment.push(key);
        return true;
      },
      /* Số ô còn trống của một hệ công pháp. */
      manualRoom(school) {
        const s = this.s, used = s.activeManuals.filter(k => H.MANUALS.school(item(k)) === school).length;
        return (H.MANUALS.slots(s.realm)[school] || 0) - used;
      },
      learn(payload, now) {
        this.itemSwapGuard();
        const key = payload.code, s = this.s, x = item(key);
        if (!x || x.kind !== 'BT' || !this.count(key)) throw Error('Không có bí tịch này.');
        if (x.bodyOnly && !this.isBody()) throw Error('Chỉ Thể tu lĩnh ngộ được bí tịch này.');
        if (x.tier > s.realm + 1) throw Error('Công pháp vượt quá một bậc cảnh giới.');
        this.take(key);
        this.cancelItemPreparation();
        s.learned[key] = Math.min(1, (s.learned[key] || 0) + .05);
        if (s.learned[key] >= 1 && s.study?.lecture?.code === key) s.study.lecture = null;
        const sc = H.MANUALS.school(x);
        if (sc !== 'nghe' && !s.activeManuals.includes(key) && this.manualRoom(sc) > 0) s.activeManuals.push(key);
        return s.learned[key];
      },
      activate(payload, now) {
        this.itemSwapGuard();
        const key = payload.code, s = this.s, x = item(key);
        if (!(key in s.learned)) throw Error('Chưa lĩnh ngộ công pháp.');
        if (!x) throw Error('Vật phẩm không hợp lệ.');
        const sc = H.MANUALS.school(x);
        if (sc === 'nghe') throw Error('Bí tịch nghề được áp dụng ngay sau khi lĩnh ngộ, không chiếm ô.');
        if (x.tier > s.realm + 1) throw Error('Công pháp vượt quá một bậc cảnh giới.');
        if (s.activeManuals.includes(key)) { this.cancelItemPreparation(); s.activeManuals = s.activeManuals.filter(k => k !== key); }
        else {
          if (this.manualRoom(sc) <= 0) throw Error('Hết ô ' + H.MANUALS.SCHOOLS[sc].label.toLowerCase() + ' (' + H.MANUALS.slots(s.realm)[sc] + ' ô).');
          this.cancelItemPreparation();
          s.activeManuals.push(key);
        }
        s.hp = Math.min(s.hp, this.stats().HP);
        return s.activeManuals.includes(key);
      },
      use(payload, now) {
        now = at(this, now);
        const key = payload.code, s = this.s, x = item(key);
        if (!x || !this.count(key)) throw Error('Vật phẩm không có trong túi.');
        if (x.tier > s.realm + 1) throw Error('Vật phẩm vượt quá một bậc cảnh giới.');
        if (x.study) return this.useStudyItem(x, now);
        if (x.kind === 'PILL' && x.system2) {
          if(this.itemBattle())throw Error('Hãy dùng đan bằng hành động vật phẩm trong lượt chiến đấu.');
          if(s.enemyHp>0)return this.itemRealtimeAct({action:'item',code:key},now);
          return this.useSystemPill(x, now);
        }
        let message = 'Đã dùng ' + x.name;
        if (x.kind === 'PILL') {
          const diff = Math.max(0, s.realm - x.tier);
          const e = F.dan_effect(x.effect, s.realm, s.stage - 1, x.sub, s.pillUses, diff);
          if (x.effect === 'TU_VI') {
            const n = F.dan_exp_gain_capped(s.realm, s.stage - 1, x.sub, s.pillUses, s.pillRealmExp, diff);
            const got = this.gainExp(n);
            if (got <= 0) throw Error('Đã đầy tu vi hoặc đạt trần đan trong cảnh giới.');
            s.pillRealmExp += got; s.pillUses++;
            message = 'Tu vi +' + F.fmt(got);
          } else if (x.effect === 'HOI_PHUC' || x.effect === 'HOI_HP' || x.effect === 'HOI_MP') {
            if (e.hoi_phan_tram_HP) s.hp = Math.min(this.stats().HP, s.hp + this.stats().HP * e.hoi_phan_tram_HP * this.healPower());
            if (e.hoi_phan_tram_MP) s.mp = Math.min(this.maxMp(), s.mp + this.maxMp() * e.hoi_phan_tram_MP);
          } else if (x.effect === 'BUFF_TOC') s.buffs.push({ type: 'rate', points: e.diem, end: now + e.thoi_luong * 1000 });
          else if (x.effect === 'DOT_PHA') s.breakBonus = Math.min(10, s.breakBonus + e.diem);
          else if (x.effect === 'KIEP') { s.shield = Math.max(s.shield, e.khien_theo_HP); s.reduction = Math.max(s.reduction, e.giam_sat_thuong); }
          else if (x.effect === 'THO_NGUYEN') s.extraLife += e.nam;
          else if (x.effect === 'CUNG_CO') {
            if (s.permanent >= e.tran_moi_canh_gioi) throw Error('Đã đạt trần củng cố cảnh giới.');
            s.permanent = Math.min(e.tran_moi_canh_gioi, s.permanent + e.cong_gop);
          } else if (x.effect === 'GIAI_DOC') {
            s.debuffs = [];
            s.designCombat.bleed = null;
            this.addTamMa(-H.TAM_MA_CLEANSE);
          } else if (x.effect === 'KHANG_HIEU_UNG') {
            s.debuffs = [];
            s.designCombat.bleed = null;
            s.designCombat.ward = { end: now + e.thoi_luong * 1000, reduce: e.giam_thoi_gian };
          } else if (x.effect === 'CHIEN_DAU') s.buffs.push({ type: 'attack', points: e.tang_ATK, end: now + e.thoi_luong * 1000 });
          else if (x.effect === 'TRONG_SINH') s.rebirthKeep = Math.max(s.rebirthKeep, e.giu_tien_do);
        } else if (x.kind === 'HERB' && x.design?.['cách dùng']?.includes('ăn trực tiếp')) {
          const amount = String(x.design['hiệu quả']).match(/hồi\s+(\d+(?:[.,]\d+)?)\s*hp/i);
          if (!amount) throw Error('Chưa có hiệu quả ăn trực tiếp hợp lệ.');
          const max = this.stats(now).HP;
          if (s.hp >= max) throw Error('Sinh lực đã đầy.');
          s.hp = Math.min(max, s.hp + Number(amount[1].replace(',', '.')) * this.healPower());
        } else if (x.kind === 'TAL') {
          if (x.effect === 'KIEP') {
            const e = F.dan_effect('KIEP', s.realm, s.stage - 1, x.sub, 0, Math.max(0, s.realm - x.tier));
            s.shield = Math.max(s.shield, e.khien_theo_HP);
            s.reduction = Math.max(s.reduction, e.giam_sat_thuong);
          } else this._strike((x.code === 'TAL-PL-001' ? 1.2 : 2) * 2 ** x.sub, now, true);
        } else if (x.kind === 'GFT') {
          s.stone += this.price(key) * .5;
        } else if (x.kind === 'CAT') {
          s.craftBoost = Math.min(2, s.craftBoost + .5);
        } else if (x.kind === 'FERT') {
          const plot = s.garden.find(p => !p.wilt && p.end > now);
          if (!plot) throw Error('Linh điền chưa có cây đang lớn.');
          plot.end = now + (plot.end - now) * .7;
        } else if (x.kind === 'SEED') {
          this.plant(x.herb, now);
          message = 'Đã gieo ' + x.name;
        } else throw Error(x.description || 'Vật phẩm dùng trong chế tạo.');
        this.take(key);
        this.log(message);
        return message;
      },
      sellYao() {
        if (this.s.yaoValue <= 0) throw Error('Chưa có yêu đan.');
        const amount = F.shop_sell_price(this.s.yaoValue);
        this.s.stone += amount; this.s.yaoValue = 0;
        return amount;
      },
      lots() { return ITEMS.filter(x => x.kind === 'EQ' && x.tier === this.s.realm && (!x.bodyOnly || this.isBody())).slice(0, 3); },
      bid(payload, now) {
        now = at(this, now);
        this.settleAuction(now);
        const code = payload.code;
        if (!this.lots().some(x => x.code === code)) throw Error('Lô này không còn mở.');
        if (this.s.auction.offers[code]) throw Error('Đã đặt lô này.');
        const cost = this.price(code);
        this.spend(cost);
        this.s.auction.offers[code] = cost;
        return cost;
      },
      settleAuction(now) {
        now = at(this, now);
        const cycle = Math.floor((now - (this.s.auction.pausedMs || 0)) / 3600000);
        if (cycle <= this.s.auction.cycle) return;
        for (const code of Object.keys(this.s.auction.offers)) {
          if (item(code)) {
            this.add(code);
            this.log('Phiên đấu giá kết thúc: nhận ' + item(code).name + '.');
          }
        }
        this.s.auction = { cycle, offers: {}, pausedMs: this.s.auction.pausedMs || 0 };
      }
    }));
  }

  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
