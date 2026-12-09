/* Miền luật: crafting — luyện đan, chế tạo, linh điền. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'crafting';
  const commands = Object.freeze(['craft', 'mixCraft', 'forge', 'garden', 'mergeManual', 'upgradeEquipment', 'rerollAffix', 'craftProfessionBook', 'enlightenManual']);

  function install(API) {
    const H = API, F = H.F, { ITEMS, item, keyFor, DESIGN } = H;
    const TERRAINS = ['đất thường', 'linh điền', 'hỏa địa', 'hàn đàm', 'linh điền có trận pháp'];
    const at = (game, now) => Number.isFinite(now) ? now : game.s.lastUpdate;

    Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
      hasCraftRecipe(code) {
        const x = item(code), book = H.SECT_BOOKS.find(b => b.id === this.s.borrowedBook);
        /* Đan tu vốn biết hai đan phương cộng đồng, không cần mượn sách. */
        const community = !!x && ['PILL-001', 'PILL-002'].includes(x.code) && this.s.path === 'phap' && this.s.branch === 'dan';
        const trade = x?.kind === 'PILL' ? 'dan' : x?.kind === 'EQ' ? 'khi' : x?.kind === 'TAL' ? 'phu' : null;
        const learned = trade && this.tradeInfo(trade);
        return !!x && !!learned?.learned && x.tier <= learned.craftTierCap || community || !!x && !!book && book.kind === x.kind && x.tier >= book.minRealm && x.tier <= book.maxRealm;
      },
      requireCraftRecipe(code) {
        if (!this.hasCraftRecipe(code)) throw Error('Hãy mượn sách nghề phù hợp tại Tàng Kinh Các trước khi chế tạo.');
      },
      ingredientCount(code) {
        const base = item(code)?.code;
        if (!base) return 0;
        return Object.entries(this.s.bag).reduce((sum, [key, n]) => sum + (item(key)?.code === base ? n : 0), 0);
      },
      takeIngredient(code, count) {
        const base = item(code)?.code;
        if (!base || this.ingredientCount(base) < count) throw Error('Thiếu nguyên liệu.');
        const keys = Object.keys(this.s.bag).filter(k => item(k)?.code === base).sort((a, b) => item(a).sub - item(b).sub || a.localeCompare(b));
        for (const key of keys) {
          const n = Math.min(count, this.count(key));
          this.take(key, n);
          count -= n;
          if (!count) break;
        }
      },
      recipe(code, alternative = false) {
        const x = item(code);
        if (x?.kind !== 'PILL') throw Error('Đan phương không hợp lệ.');
        const herbs = alternative ? x.recipe?.alternativeHerbs : x.recipe?.herbs;
        if (!herbs || !Object.keys(herbs).length) throw Error('Đan này chưa có đan phương.');
        return { code, herbs: { ...herbs }, stone: F.price_ha(x.tier) * .1, time: F.craft_time(x.tier) };
      },
      /* Đan hiếm cần bí tịch luyện đan đủ cấp; đan thường không đòi gì thêm. */
      pillGate(pillItem) {
        const learned = Object.keys(this.s.learned).map(k => item(k)).filter(Boolean);
        return H.MANUALS.pillGate(pillItem, learned);
      },
      craftChance(tier, now = this.s.lastUpdate, prepared = true) {
        const s = this.s, e = this.manualEffects();
        const skill = s.alchemySkill + e.alchemy + s.craftBoost + (this.branchDefinition()?.alchemy || 0);
        const tutoring = s.alchemySupport?.boost?.remaining > 0 ? .08 : 0;
        const preparation = prepared ? this.alchemyPreparation?.(now) : null;
        const support = Math.min(.12, tutoring + (preparation?.bonus || 0));
        const trade = this.tradeInfo('dan');
        const bonus = item(trade.bookCode)?.system2?.trade ? trade.bonus : e.alchemyChance;
        const equipment = this.itemBonuses?.(now)?.alchemyChance || 0;
        return Math.max(.05, Math.min(.95, F.craft_success(tier, skill) + bonus + support + equipment + (this.cultivationBonuses?.().alchemyChance || 0)));
      },
      /* Điểm canh lửa (0–100) do trình duyệt báo lên; máy chủ không kiểm chứng được nên chỉ cho lệch
         tối đa một bậc phẩm: dưới 25 hạ một bậc, từ 75 nâng một bậc, ở giữa giữ nguyên. */
      focusShift(focus) {
        if (!Number.isInteger(focus)) return 0;
        return focus >= 75 ? 1 : focus < 25 ? -1 : 0;
      },
      craft(payload, now) {
        now = at(this, now);
        const s = this.s, x = item(payload.code), count = payload.count ?? 1;
        const q = this.workshopQuote('craft', payload, now);
        if (!q.canCraft) throw Error(q.reason);
        this.spend(q.stone);
        for (const i of q.ingredients) this.takeIngredient(i.code, i.count);
        const r = this.recipe(x.code, !!payload.alternative), profession = this.tradeInfo('dan');
        for (let i = 0; i < count; i++) {
          const preparation = this.alchemyPreparation?.(now);
          const success = this.craftChance(x.tier, now);
          if (s.alchemySupport?.boost?.remaining > 0 && --s.alchemySupport.boost.remaining === 0) s.alchemySupport.boost = null;
          if (preparation) this.consumeAlchemyPreparation?.(now);
          const skill = s.alchemySkill + this.manualEffects().alchemy + s.craftBoost + (this.branchDefinition()?.alchemy || 0);
          s.craftBoost = 0;
          const start = Math.max(now, s.craftQueue.at(-1)?.end || 0);
          const base = F.craft_quality(x.tier, skill, this.rng);
          const quality = Math.max(0, Math.min(F.SUBPHAM.length - 1, base + this.focusShift(payload.focus)));
          s.craftQueue.push({ code: x.code, end: start + r.time * 1000, success, quality, alternative: !!payload.alternative, profession: { ...profession }, preparation: !!preparation });
        }
      },
      /* Luyện thủ công: người chơi tự bỏ nguyên liệu vào lò. Đúng đan phương thì xếp mẻ như craft;
         sai thì nguyên liệu mất, lò nổ (mất sinh lực) hoặc ra phế đan (chỉ mất nguyên liệu và phí). */
      mixCraft(payload, now) {
        now = at(this, now);
        const s = this.s, mix = {};
        for (const [c, n] of Object.entries(payload.mix)) {
          const base = item(c);
          if (base?.kind !== 'HERB') throw Error('Chỉ bỏ linh thảo vào lò.');
          mix[base.code] = (mix[base.code] || 0) + n;
        }
        const keys = Object.keys(mix);
        for (const c of keys) if (this.ingredientCount(c) < mix[c]) throw Error('Thiếu ' + item(c).name);
        for (const x of ITEMS) {
          if (x.kind !== 'PILL' || !this.hasCraftRecipe(x.code) || x.tier > s.realm) continue;
          const r = this.recipe(x.code), rk = Object.keys(r.herbs);
          if (rk.length !== keys.length || !rk.every(k => mix[k] && mix[k] % r.herbs[k] === 0)) continue;
          const n = mix[rk[0]] / r.herbs[rk[0]];
          if (n > 3 || !rk.every(k => mix[k] / r.herbs[k] === n)) continue;
          this.craft({ code: x.code, count: n, focus: payload.focus }, now);
          return { outcome: 'brew', code: x.code, count: n };
        }
        if (s.craftQueue.length >= 3) throw Error('Lò đang đầy, chưa thể thử công thức mới.');
        for (const c of keys) this.takeIngredient(c, mix[c]);
        if (this.rng() < .4) {
          // Nổ lò: có thể né theo tỷ lệ né tránh của đạo thân (nền 10%, tối đa 70%).
          const st = this.stats(now), dodge = Math.min(.7, .1 + (st.DODGE || 0));
          if (this.rng() < dodge) {
            this.log('Lò đan phát nổ, ngươi kịp lách tránh; nguyên liệu hóa tro, đạo thân vô sự.');
            return { outcome: 'dodge', dodge };
          }
          const loss = Math.min(Math.max(0, s.hp - 1), st.HP * .2);
          s.hp -= loss;
          this.log('Nổ lò! Nguyên liệu hóa tro, đạo thân bị thương.');
          return { outcome: 'explode', hpLoss: Math.round(loss) };
        }
        this.log('Phế đan: nguyên liệu không hợp nhau, lò chỉ còn tro đen.');
        return { outcome: 'waste' };
      },
      finishJobs(now, offline = false) {
        const s = this.s;
        let batches = 0;
        while (s.craftQueue[0]?.end <= now) {
          const j = s.craftQueue.shift();
          if (this.rng() < j.success) {
            const key = keyFor(j.code, j.quality);
            this.add(key, F.P.BATCH_YIELD);
            s.progress.alchemy++;
            s.alchemySkill = Math.min(15, s.alchemySkill + .03);
            for (const k of Object.keys(s.learned)) if (H.MANUALS.trade(item(k)) === 'dan') s.learned[k] = Math.min(1, s.learned[k] + .004);
            batches++;
            this.log('Luyện thành 3 ' + item(j.code).name + ' · ' + F.SUBPHAM[j.quality] + ' phẩm.');
          } else this.log('Luyện đan thất bại; nguyên liệu đã tiêu hao.');
        }
        this.syncGarden(now, offline);
        return batches;
      },
      plant(herb, now) {
        const s = this.s;
        if (s.garden.length >= 12) throw Error('Mười hai ô linh điền đã đầy.');
        const def = DESIGN.seedsByHerb[item(herb).code], required = def?.['điều kiện đất'];
        const slot = Array.from({ length: 12 }, (_, i) => i).find(i => !s.garden.some(p => p.slot === i) && (!required || s.gardenSoils[i] === required));
        if (slot === undefined) throw Error('Cần ô trống có ' + required + '. Hãy đổi loại đất ở ô trống.');
        const seconds = def ? def['thời gian trồng (phút)'] * 60 : Math.max(60, F.craft_time(item(herb).tier) * 2);
        s.garden.push({ slot, herb, plantedAt: now, end: now + seconds * 1000, water: 1, soil: .6, pest: false, steps: 0, good: 0, dry: 0, wilt: false });
      },
      gardenInfo(p, now = this.s.lastUpdate) {
        const progress = Math.max(0, Math.min(1, (now - p.plantedAt) / Math.max(1, p.end - p.plantedAt)));
        const ratio = p.good / Math.max(1, p.steps);
        const quality = Math.max(0, (ratio >= 1.25 ? 4 : ratio >= 1.05 ? 3 : ratio >= .85 ? 2 : ratio >= .55 ? 1 : 0) - (p.pest ? 1 : 0));
        const def = DESIGN.seedsByHerb[item(p.herb).code], count = 2 + (quality >= 2 ? 1 : 0) + (quality >= 3 ? 1 : 0) + (quality >= 4 ? 1 : 0);
        return { progress, ripe: now >= p.end && !p.wilt, quality, count, min: def?.['sản lượng tối thiểu'] ?? count, max: def?.['sản lượng tối đa'] ?? count };
      },
      syncGarden(now, offline = false) {
        for (const p of this.s.garden) {
          if (p.wilt) continue;
          const target = Math.min(6, Math.floor(this.gardenInfo(p, now).progress * 6 + 1e-8));
          while (p.steps < target && !p.wilt) {
            p.steps++;
            if (offline) { p.good++; p.water = 1; p.dry = 0; p.pest = false; continue; }
            const difficulty = DESIGN.seedsByHerb[item(p.herb).code]?.['độ khó'] || 1;
            p.water = Math.max(0, p.water - (.26 + .08 * difficulty));
            p.soil = Math.max(0, p.soil - .08);
            if (!p.pest && this.rng() < .08 + .04 * difficulty) { p.pest = true; this.log('Linh điền ô ' + (p.slot + 1) + ' xuất hiện sâu bệnh.'); }
            p.dry = p.water <= 0 ? p.dry + 1 : 0;
            if (p.water > 0 && !p.pest) p.good += 1 + (p.soil >= .4 ? .25 : 0);
            if (p.dry >= 3) { p.wilt = true; this.log('Linh thảo ô ' + (p.slot + 1) + ' đã héo vì thiếu nước.'); }
          }
        }
      },
      gardenAct(slot, action, now = this.s.lastUpdate, terrain) {
        if (!Number.isInteger(slot) || slot < 0 || slot > 3 || !['water', 'soil', 'pest', 'harvest', 'terrain'].includes(action)) throw Error('Thao tác linh điền không hợp lệ.');
        if (action === 'terrain') {
          if (!TERRAINS.includes(terrain)) throw Error('Loại đất không hợp lệ.');
          if (this.s.garden.some(p => p.slot === slot)) throw Error('Chỉ đổi đất ở ô trống.');
          this.s.gardenSoils[slot] = terrain;
          return { message: 'Ô ' + (slot + 1) + ' dùng ' + terrain + '.' };
        }
        this.syncGarden(now);
        const p = this.s.garden.find(p => p.slot === slot);
        if (!p) throw Error('Ô linh điền đang trống.');
        const info = this.gardenInfo(p, now);
        if (action === 'harvest') {
          if (!p.wilt && !info.ripe) throw Error('Linh thảo chưa chín.');
          const key = keyFor(item(p.herb).code, info.quality);
          const count = info.min + Math.floor(this.rng() * (info.max - info.min + 1));
          if (!p.wilt) this.add(key, count);
          this.s.garden = this.s.garden.filter(plot => plot !== p);
          const message = p.wilt ? 'Đã nhổ bỏ cây héo ở ô ' + (slot + 1) + '.' : 'Thu hoạch ' + count + ' ' + item(p.herb).name + ' · ' + F.SUBPHAM[info.quality] + ' phẩm.';
          this.log(message);
          return { message, key: p.wilt ? null : key, count: p.wilt ? 0 : count };
        }
        if (p.wilt) throw Error('Cây đã héo; hãy nhổ bỏ để gieo lại.');
        if (action !== 'pest' && info.ripe) throw Error('Linh thảo đã chín; hãy thu hoạch.');
        if (action === 'water') { if (p.water >= 1) throw Error('Đất đã đủ nước.'); p.water = 1; p.dry = 0; }
        if (action === 'soil') { if (p.soil >= 1) throw Error('Đất đã đủ dưỡng chất.'); this.spend(1); p.soil = 1; }
        if (action === 'pest') { if (!p.pest) throw Error('Ô này không có sâu bệnh.'); p.pest = false; }
        return { message: ({ water: 'Đã tưới nước', soil: 'Đã bón thổ', pest: 'Đã bắt sâu' })[action] + ' cho ô ' + (slot + 1) + '.' };
      },
      garden(payload, now) {
        now = at(this, now);
        return this.gardenAct(payload.slot, payload.action, now, payload.terrain);
      },
      forgeRecipe(code) {
        const x = item(code);
        if (!x || !['EQ', 'TAL'].includes(x.kind)) throw Error('Công thức chế tạo không hợp lệ.');
        const defined = DESIGN.forge[x.code] || DESIGN.talisman[x.code];
        if (defined) return { ...defined, stone: this.price(code) * .1 };
        const mat = ITEMS.find(y => y.kind === 'MAT' && y.tier === x.tier);
        return { herb: mat?.code, count: 4, ink: x.kind === 'TAL' ? 'INK-' + (x.tier < 5 ? 'HG' : x.tier < 9 ? 'LG' : 'TG') : null, stone: this.price(code) * .1 };
      },
      /* Sách nghề mới dùng đúng một cấp cao nhất, không cộng dồn năm sách. */
      tradeInfo(trade) {
        const out = { trade, learned: false, bookCode: null, rank: -1, craftTierCap: 0, bonus: 0, level: 0 };
        if (!['dan', 'khi', 'phu'].includes(trade)) return out;
        const books = Object.keys(this.s.learned).map(key => ({ key, x: item(key) }))
          .filter(({ x }) => x && H.MANUALS.trade(x) === trade)
          .sort((a, b) => H.MANUALS.rank(b.x) - H.MANUALS.rank(a.x) || Number(!!b.x.system2?.trade) - Number(!!a.x.system2?.trade) || a.key.localeCompare(b.key));
        const best = books[0];
        if (!best) return out;
        const { key, x } = best, d = x.system2;
        const parsed = String(x.design?.['công dụng'] || '').match(/(\d+(?:[.,]\d+)?)\s*(?:điểm\s*)?%/);
        return { trade, learned: true, bookCode: key, rank: H.MANUALS.rank(x),
          craftTierCap: d?.craftTierCap ?? Math.min(13, x.tier + 1),
          bonus: d?.trade ? Math.abs(d.effectValue || 0) : parsed ? Number(parsed[1].replace(',', '.')) / 100 : 0,
          level: d?.trade ? Number(x.code.split('-').at(-1)) : 0 };
      },
      /* Báo giá cũng là đường kiểm tra duy nhất trước khi trả phí hoặc lấy RNG. */
      workshopQuote(action, payload = {}, now = this.s.lastUpdate) {
        const s = this.s, x = item(payload.code), policy = H.ITEM_SYSTEM2?.POLICY || {};
        const q = { action, code: payload.code, name: x?.name || '', quality: x ? x.sub + 1 : 1,
          outputKey: payload.code, outputCount: 1, ingredients: [], stone: 0, chance: 1, seconds: 0,
          canCraft: false, reason: '', alternative: !!payload.alternative, maxQuality: policy.maxForgeQuality || 3 };
        const need = (code, count) => {
          if (!item(code) || !Number.isSafeInteger(count) || count <= 0) throw Error('Công thức không hợp lệ.');
          const old = q.ingredients.find(i => i.code === code);
          if (old) old.count += count; else q.ingredients.push({ code, count, have: 0, missing: 0 });
        };
        const requireOwnTier = () => { if (x.tier > s.realm) throw Error('Chỉ chế tạo cùng hoặc dưới cảnh giới.'); };
        const requireEquipmentCopy = () => {
          if (x?.kind !== 'EQ' || !x.system2?.recipe) throw Error('Chỉ dùng trang bị đạo lộ có công thức.');
          requireOwnTier();
          const equipped = s.equipment.filter(k => k === payload.code).length;
          if (this.count(payload.code) <= equipped) throw Error('Hãy tháo trang bị đang sử dụng hoặc chọn bản chưa trang bị.');
        };
        try {
          if (!x) throw Error('Vật phẩm không hợp lệ.');
          if (payload.alternative !== undefined && typeof payload.alternative !== 'boolean') throw Error('Công thức thay thế không hợp lệ.');
          if (action === 'craft') {
            const count = payload.count ?? 1;
            if (!Number.isInteger(count) || count < 1 || count > 3) throw Error('Số mẻ luyện không hợp lệ.');
            requireOwnTier(); this.requireCraftRecipe(x.code);
            const gate = this.pillGate(x);
            if (!gate.ok) throw Error('Đan hiếm này cần bí tịch luyện đan cấp cao hơn (cấp sách ' + gate.have + '/' + gate.need + ').');
            const p = this.tradeInfo('dan');
            if (item(p.bookCode)?.system2?.trade && x.tier > p.craftTierCap) throw Error('Sách nghề chưa mở cấp chế tạo này.');
            const r = this.recipe(x.code, q.alternative);
            if (s.craftQueue.length + count > 3) throw Error('Hàng đợi chỉ có ba chỗ trống.');
            for (const [code, n] of Object.entries(r.herbs)) need(code, n * count);
            const prep = this.alchemyPreparation?.(now), supported = Math.min(count, prep?.charges || 0);
            q.stone = r.stone * (count + supported * (prep?.feeMarkup || 0));
            q.seconds = r.time * count; q.chance = this.craftChance(x.tier, now); q.outputCount = F.P.BATCH_YIELD * count;
          } else if (action === 'forge') {
            this.requireFeature('forge'); requireOwnTier(); this.requireCraftRecipe(x.code);
            if (!['EQ', 'TAL'].includes(x.kind)) throw Error('Công thức chế tạo không hợp lệ.');
            const quality = payload.quality ?? x.sub + 1;
            if (!Number.isInteger(quality) || quality < 1 || (x.system2?.recipe || payload.quality !== undefined) && quality > q.maxQuality) throw Error('Chỉ rèn trực tiếp phẩm 1–3.');
            q.quality = quality;
            const p = this.tradeInfo(x.kind === 'EQ' ? 'khi' : 'phu');
            if (item(p.bookCode)?.system2?.trade && x.tier > p.craftTierCap) throw Error('Sách nghề chưa mở cấp chế tạo này.');
            if (x.kind === 'EQ' && x.system2?.recipe) {
              const r = x.system2.recipe[q.alternative ? 'alternative' : 'main'];
              if (!r) throw Error('Không có công thức thay thế.');
              need(r.material, r.countAtQuality1 * 2 ** (quality - 1));
              q.outputKey = keyFor(x.code, quality - 1);
              q.stone = .3 * F.price_ha(x.tier, quality - 1) * (1 - Math.min(.25, this.tradeInfo('khi').bonus));
            } else if (x.kind === 'TAL' && item(p.bookCode)?.system2?.trade) {
              if (q.alternative) throw Error('Không có công thức thay thế.');
              const t = policy.talisman, output = t?.professionYields?.[p.level >= 5 ? 2 : p.level >= 4 ? 1 : 0] || 2;
              const k = output * 2 ** (quality - 1), herb = ITEMS.find(y => y.kind === 'HERB' && y.tier === x.tier);
              const book = item(p.bookCode), r = book.system2.recipe;
              const inkDiscount = Math.min(policy.professions?.maxInkDiscount ?? .2, Math.max(0, p.level - 1) * .05);
              need(herb?.code, (t?.herbsPerOutput || 2) * k);
              need(r.paper, (t?.paperPerOutput || 1) * k);
              need(r.ink, Math.ceil((t?.inkPerOutput || 1) * k * (1 - inkDiscount)));
              q.outputCount = output; q.outputKey = keyFor(x.code, quality - 1);
              q.stone = (t?.feeRatio || .05) * output * F.price_ha(x.tier, quality - 1);
              q.chance = Math.min(.95, .9 + p.bonus);
            } else {
              if (q.alternative || payload.quality !== undefined && quality !== x.sub + 1) throw Error('Công thức cũ không hỗ trợ chọn phẩm hoặc thay thế.');
              const r = this.forgeRecipe(x.code);
              if (r.manual && !Object.keys(s.learned).some(k => item(k)?.code === r.manual)) throw Error('Cần lĩnh ngộ ' + item(r.manual).name + '.');
              need(r.herb, r.count); if (r.ink) need(r.ink, 1); q.stone = r.stone;
            }
          } else if (action === 'mergeManual') {
            if (x.kind !== 'BT' || H.MANUALS.school(x) === 'nghe' || x.sub >= 4) throw Error('Chỉ ghép bí tịch chưa đạt Tuyệt, không ghép sách nghề.');
            requireOwnTier();
            if (this.count(payload.code) < 3) throw Error('Cần ba bản cùng mã, cùng phẩm.');
            need('MAT-035', 1); q.stone = .5 * F.price_ha(x.tier, x.sub); q.quality = x.sub + 2; q.outputKey = keyFor(x.code, x.sub + 1);
          } else if (action === 'upgradeEquipment') {
            this.requireFeature('forge'); requireEquipmentCopy();
            if (x.sub >= 4) throw Error('Trang bị đã đạt Tuyệt phẩm.');
            need(x.system2.recipe.main.material, 4 * 2 ** x.sub); need('MAT-013', 1);
            q.quality = x.sub + 2; q.outputKey = keyFor(x.code, x.sub + 1, x.affixIndex || 0);
            q.stone = .25 * this.price(q.outputKey); q.chance = (policy.qualityUpgradeSuccess || [1, 1, .6, .3])[x.sub];
          } else if (action === 'rerollAffix') {
            this.requireFeature('forge'); requireEquipmentCopy();
            if (x.sub < 1 || !x.system2.alternateAffix) throw Error('Trang bị cần phẩm Trung trở lên và có dòng phụ.');
            need('MAT-035', 1); q.stone = .5 * F.price_ha(x.tier); q.outputKey = keyFor(x.code, x.sub, ((x.affixIndex || 0) + 1) % H.ITEM_SYSTEM2_RULES.affixOptions(x).length);
          } else if (action === 'craftProfessionBook') {
            if (!x.system2?.trade) throw Error('Không phải sách nghề mới.'); requireOwnTier();
            const level = Number(x.code.split('-').at(-1)), trade = x.system2.trade;
            if (level > 1 && !Object.keys(s.learned).some(k => item(k)?.code === 'BT-NGHE-' + trade.toUpperCase() + '-' + (level - 1))) throw Error('Cần lĩnh ngộ sách nghề cấp trước.');
            const r = x.system2.recipe;
            need(r.paper, r.paperCount); need(r.ink, r.inkCount); need(r.wood, r.woodCount);
            q.outputKey = keyFor(x.code, x.system2.sub); q.stone = .5 * F.price_ha(x.tier, x.sub);
          } else if (action === 'enlightenManual') {
            if (!x.system2?.skills || x.sub !== 4 || H.MANUALS.skillCount(x) < 5 || s.learned[payload.code] !== 1 || !s.activeManuals.includes(payload.code)) throw Error('Cần công pháp đang vận hành, đủ năm tầng và thuần thục 100%.');
            if (!H.ITEM_SYSTEM2_RULES.matchesBranch(s, x.system2.branchId)) throw Error('Công pháp không đúng nhánh tu luyện.');
            if (x.tier > s.realm + 1) throw Error('Công pháp vượt quá một bậc cảnh giới.');
            if (s.itemSystem?.enlightened?.[x.code]) throw Error('Công pháp đã ngộ đạo.');
            const e = policy.enlightenment;
            need(e?.catalystByTier?.[x.tier] || ITEMS.find(y => y.kind === 'MAT' && y.tier === x.tier)?.code, e?.catalystCount || 1);
            q.stone = (e?.feeMultiplier || 1) * F.price_ha(x.tier, x.sub); q.outputCount = 0;
          } else throw Error('Thao tác chế tạo không hợp lệ.');
          for (const i of q.ingredients) { i.have = this.ingredientCount(i.code); i.missing = Math.max(0, i.count - i.have); }
          const missing = q.ingredients.find(i => i.missing);
          if (missing) throw Error('Thiếu ' + item(missing.code).name + '.');
          if (!Number.isFinite(q.stone) || q.stone < 0 || s.stone < q.stone) throw Error('Không đủ linh thạch.');
          q.canCraft = true;
        } catch (error) { q.reason = error.message; }
        return q;
      },
      forge(payload, now) {
        const q = this.workshopQuote('forge', payload, at(this, now));
        if (!q.canCraft) throw Error(q.reason);
        this.spend(q.stone); for (const i of q.ingredients) this.takeIngredient(i.code, i.count);
        const success = q.chance >= 1 || this.rng() < q.chance;
        if (success) this.add(q.outputKey, q.outputCount);
        return success ? 'Đã chế tạo ' + q.name : 'Chế tạo thất bại; nguyên liệu đã tiêu hao.';
      },
      mergeManual(payload, now) { return this.workshopApply('mergeManual', payload, now); },
      upgradeEquipment(payload, now) { return this.workshopApply('upgradeEquipment', payload, now); },
      rerollAffix(payload, now) { return this.workshopApply('rerollAffix', payload, now); },
      craftProfessionBook(payload, now) { return this.workshopApply('craftProfessionBook', payload, now); },
      enlightenManual(payload, now) { return this.workshopApply('enlightenManual', payload, now); },
      workshopApply(action, payload, now) {
        const q = this.workshopQuote(action, payload, at(this, now));
        if (!q.canCraft) throw Error(q.reason);
        this.spend(q.stone); for (const i of q.ingredients) this.takeIngredient(i.code, i.count);
        const success = q.chance >= 1 || this.rng() < q.chance;
        if (action === 'enlightenManual') {
          const state = this.itemSystemState ? this.itemSystemState() : (this.s.itemSystem ||= { enlightened: {} });
          (state.enlightened ||= {})[item(payload.code).code] = true;
        } else if (success) {
          if (action !== 'craftProfessionBook') this.take(payload.code, action === 'mergeManual' ? 3 : 1);
          this.add(q.outputKey, q.outputCount);
        }
        return { success, key: q.outputKey, count: success ? q.outputCount : 0 };
      }

    }));
  }

  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
