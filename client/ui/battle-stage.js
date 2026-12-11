/* HƯ GIỚI · SÂN KHẤU GIAO CHIẾN THEO LƯỢT
 * Một sân khấu dùng chung cho Lịch luyện, Bí cảnh, Sinh Tử Đài (PvP) và tỷ thí tông môn:
 *   UI.stage.arenaHtml(cfg)  dựng khung sân: thẻ hai bên, số lượt, hai nhân vật, lớp hiệu ứng.
 *   UI.stage.create(ctx)     bộ diễn hoạt cho một sân đang hiển thị (ra chiêu, trúng đòn, phản kích,
 *                            thanh máu chạy, thắng/thua). ctx cấp ảnh nhân vật và đối thủ.
 *   UI.stage.replay(cfg)     màn phủ phát lại trận theo lượt từ kịch bản (PvP, tỷ thí), có chế độ
 *                            tự động / từng lượt, tăng tốc và bỏ qua.
 *   UI.stage.autoKit         bật/tắt tự động giao chiến bằng công pháp và vật phẩm.
 * Một hành động được mô tả bằng "sự kiện lượt" p:
 *   { action, kind, effect, cry, dealt, healed, taken, crit, takenCrit, counter, won, fled, state, before }
 * Cả hoạt cảnh thật (máy chủ trả về từng lượt) lẫn kịch bản phát lại đều đi qua cùng một đường này. */
(function (root) {
  'use strict';
  const A = root.HU_ASSETS, UI = root.HU_UI;
  if (!UI) return;
  const { $, esc, num } = UI.kit;

  /* ======================================================================
     KHUNG SÂN VÀ THẺ TRẠNG THÁI
     ====================================================================== */
  const vital = (label, value, max, cls, bar, mini = false) => {
    const v = Math.max(0, Math.min(max || 0, value || 0));
    const p = max > 0 ? v / max * 100 : 0;
    return `<div class="battle-vital${mini ? ' mini' : ''}">
      <div class="battle-vital-head"><span>${esc(label)}</span><b>${num(v)}<i> / ${num(max || 0)}</i></b></div>
      <div class="meter-bar ${cls}${p < 30 && cls === 'hp' ? ' low' : ''}" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${Math.round(max || 0)}" aria-valuenow="${Math.round(v)}"><i data-bar="${bar}" style="width:${p.toFixed(1)}%"></i></div>
    </div>`;
  };

  /* Cột trạng thái chỉ giữ một hàng chip để thanh sinh lực hai bên luôn thẳng hàng;
     phần dư gộp thành chip "+N" và liệt kê đầy đủ trong title. */
  const chipRow = list => {
    if (!list?.length) return '';
    const max = root.innerWidth <= 620 ? 1 : 2;
    const shown = list.slice(0, max), rest = list.length - shown.length;
    const more = list.slice(max).map(x => x.label).join(' · ');
    return `<div class="battle-statuses">${shown.map(x => `<span class="battle-status ${x.tone || 'bad'}" title="${esc(x.label)}">${esc(x.label)}${x.turns != null ? `<i>${esc(String(x.turns))}</i>` : ''}</span>`).join('')}${rest > 0 ? `<span class="battle-status more" title="${esc(more)}">+${rest}</span>` : ''}</div>`;
  };

  /* cfg: { boss, bg, label, hero:{name,realm,sub,hp,max,mp,maxMp,chips,src,alt}, foe:{tag,name,realm,sub,hp,max,chips,src,alt,human},
            center:{round}, ticker, bars:{hero,mp,foe} }
     Mọi chuỗi chữ được thoát ở đây; chips là HTML đã thoát từ nơi gọi. */
  function arenaHtml(cfg) {
    const h = cfg.hero, f = cfg.foe, c = cfg.center || {}, boss = !!cfg.boss;
    const resources = UI.resourceLabels(h.path ?? UI.s()?.path);
    const unit = (side, over, extra) => `<div class="battle-unit ${side}${over}">
        <div class="battle-figure">${extra}</div></div>`;
    const nameplate = (side, actor, bossTag = false) => {
      const realm = actor.realm || actor.sub || '';
      return `<div class="battle-nameplate ${side}" aria-label="${esc(actor.name)}${realm ? ' - ' + esc(realm) : ''}">${actor.tag ? `<small class="battle-nameplate-tag${bossTag ? ' boss' : ''}">${esc(actor.tag)}</small>` : ''}<b>${esc(actor.name)}</b>${realm ? `<span> - ${esc(realm)}</span>` : ''}</div>`;
    };
    const heroImg = `<img id="battleSelf" class="battle-sprite hero" src="${esc(h.src)}" alt="${esc(h.alt || h.name)}" decoding="async" fetchpriority="high">`;
    const beast = h.beast;
    const beastHtml = beast && A?.beastIcon ? `<div class="battle-pet" aria-label="Linh thú trợ chiến: ${esc(beast.name)} · cấp ${beast.level}"><img src="${esc(A.beastIcon(beast.icon))}" alt="" width="90" height="90" decoding="async"><span>${esc(beast.name)} · ${beast.level}</span></div>` : '';
    const foeImg = `<img id="battleFoeSprite" class="battle-sprite foe${f.human ? ' human' : ''}" src="${esc(f.src)}" alt="${esc(f.alt || f.name)}" decoding="async">`;
    const hasCommandDock = cfg.mode === 'explore' || cfg.mode === 'dungeon';
    const portrait = hasCommandDock ? A?.heroPortrait?.(UI.s()?.gender, UI.s()?.realm, h.path) || h.src : '';
    const combatants = hasCommandDock ? `<div class="battle-combatants" aria-hidden="true"><span class="battle-portrait hero"><img src="${esc(portrait)}" alt="" width="76" height="76" decoding="async"></span><i></i><span class="battle-portrait foe"><img src="${esc(f.src)}" alt="" width="48" height="48" decoding="async"></span></div>` : '';
    return `<div class="battle-stage${boss ? ' boss' : ''}${cfg.mode ? ' mode-' + esc(cfg.mode) : ''}" id="battleArena" style="--battle-bg:url('${esc(cfg.bg || '')}')">
        <div class="battle-sky" aria-hidden="true"></div>
        <div class="battle-hud">
          ${combatants}
          <div class="battle-card hero">
            <div class="battle-identity"><b>${esc(h.name)}</b><span>${esc(h.realm || '')}</span></div>
            ${vital(resources.hp, h.hp, h.max, 'hp', 'hp')}
            ${h.maxMp > 0 ? vital(resources.mp, h.mp, h.maxMp, 'mp', 'mp', true) : ''}
            ${h.chips || ''}
          </div>
          <div class="battle-center">
            <span class="battle-round" aria-label="Lượt ${num(c.round || 1)}">${esc(c.roundLabel || 'LƯỢT')}<b>${num(c.round || 1)}</b></span>
          </div>
          <div class="battle-card foe${boss ? ' boss' : ''}">
            <div class="battle-opponent"><small>${esc(f.tag || (boss ? 'Thủ lĩnh' : 'Đối thủ'))}</small><b>${esc(f.name)}</b><span>${esc(f.realm || '')}</span></div>
            ${vital('Sinh lực', f.hp, f.max, 'hp', 'enemy')}
            ${f.maxMp > 0 ? vital('Yêu khí', f.mp, f.maxMp, 'mp enemy-mp', 'enemyMp', true) : ''}
            ${f.chips || ''}
          </div>
        </div>
        <div id="battleDim" class="battle-dim" aria-hidden="true"></div>
        <div id="battleVfxBack" class="battle-vfx back" aria-hidden="true"></div>
        <div class="battle-fighters">
          ${unit('hero', cfg.over ? ' is-over' : '', nameplate('hero', h) + heroImg + beastHtml)}
          ${unit('foe', (cfg.over ? ' is-over' : '') + (cfg.beaten ? ' is-beaten' : ''), nameplate('foe', f, boss) + (f.human ? `<span class="battle-flip">${foeImg}</span>` : foeImg))}
        </div>
        <div class="battle-cry" aria-hidden="true"></div>
        <div id="battleVfx" class="battle-vfx" aria-hidden="true"></div>
        <p class="battle-ticker" aria-hidden="true"><i class="battle-pip" aria-hidden="true"></i>${esc(cfg.ticker || '')}</p>
      </div>`;
  }

  /* ======================================================================
     BỘ DIỄN HOẠT
     Hoạt ảnh khung hình lấy từ thư mục media: nhân vật/tung_skill, quái/tan_cong
     và các chuỗi chien_dau của bộ VFX. Trạng thái "đang diễn hoạt" được giữ ở đây
     để lần vẽ lại kế tiếp không cắt ngang.
     ctx: {
       heroFrames(action) → [src]      ảnh nhân vật theo động tác (dung_chien, tan_cong, tu_vong)
       foeFrames(action)  → [src]      ảnh đối thủ (tan_cong, tu_vong)
       heroIdleMs()       → số         nhịp mỗi khung của thế đứng giao chiến (mặc định 200)
       heroPath()         → đạo lộ     người ra chiêu trong trận phát lại
       foeIdle(step)      → src        ảnh đối thủ khi đứng thở
       active()           → bool       còn trận để thở không
     } */
  /* Hệ số nhịp: 1 = nhịp cũ. Tăng để mọi đòn đánh, hiệu ứng và quãng nghỉ chậm lại. */
  const PACE = 1.7;
  function create(ctx) {
    const fx = { pending: null, busyUntil: 0, seq: 0, timers: [], idle: 0, before: null };
    const activeEffects = new Set();
    const reduced = () => !!UI.isReduced?.() || UI.s()?.settings?.combatEffects === false;
    const rate = () => Math.max(.25, Math.min(4, Number(ctx.playbackRate?.()) || 1));
    const clearTimers = () => { fx.timers.forEach(t => root.clearTimeout(t)); fx.timers = []; };
    const later = (ms, fn) => fx.timers.push(root.setTimeout(fn, ms * PACE / rate()));
    const showEffect = (name, target, opts = {}) => {
      let handle, completed = false;
      handle = UI.vfx?.effect?.(name, target, { ...opts, playbackRate: rate() * (opts.slow || 1), onDone: done => {
        completed = true;
        if (handle) activeEffects.delete(handle);
        opts.onDone?.(done);
      } });
      if (handle && !completed) activeEffects.add(handle);
      return handle;
    };
    /* Thần thông dựng bằng CSS/SVG (UI.spell): công pháp hệ kim/hỏa/lôi/thủy, hộ thể và hồi phục của pháp tu.
       Thiếu module, tắt hiệu ứng hay không phát được thì giữ chuỗi ảnh cũ. */
    const spellFor = p => p.action === 'manual' && !reduced() ? UI.spell?.pick?.(p, ctx.heroPath?.() || UI.s()?.path) || null : null;
    const shakeArena = (strength, ms) => {
      const arenaEl = $('battleArena'), cls = strength >= 6 ? 'is-shake-heavy' : 'is-shake';
      if (!arenaEl) return;
      arenaEl.classList.add(cls);
      fx.timers.push(root.setTimeout(() => $('battleArena')?.classList.remove(cls), Math.max(320, ms)));
    };
    const castSpell = (id, opts = {}) => {
      let handle, completed = false;
      handle = UI.spell?.cast?.(id, { rate: rate(), onShake: shakeArena, ...opts, onDone: done => {
        completed = true;
        if (handle) activeEffects.delete(handle);
        opts.onDone?.(done);
      } });
      if (handle && !completed) activeEffects.add(handle);
      return handle || null;
    };
    /* Cỡ hiệu ứng theo phần thực sự có hình trong khung ảnh: Mực sơn chỉ chiếm ~27% khung 512 px nên cần khung rất lớn;
       anchor là vị trí dọc (0-1) của tâm hình trong khung, để tâm hình rơi đúng thân đối thủ. */
    const FX_TUNE = {
      muc_son: { size: 'clamp(720px,190vw,1100px)', anchor: .76, style: { filter: 'brightness(1.35) drop-shadow(0 0 14px rgba(170,205,255,.95))' } },
      ban_tay: { size: 'clamp(380px,60vw,560px)', anchor: .5 },
      kim_an: { size: 'clamp(380px,60vw,560px)', anchor: .5 },
      thien_thach: { size: 'clamp(400px,62vw,580px)', anchor: .5 },
      nhan_vat: { size: 'clamp(200px,28vw,300px)' },
      linh_khi: { size: 'clamp(220px,30vw,330px)' }
    };
    const strikeOpts = fx => FX_TUNE[fx] || { size: 'clamp(160px,22vw,230px)' };
    /* Bốn chiêu kỹ năng chạy chậm lại để kịp nhìn (Mực sơn vốn đã dài nên giữ nguyên). */
    const BIG_SKILLS = ['ban_tay', 'kim_an', 'muc_son', 'thien_thach'];
    const skillSlow = fx => fx === 'muc_son' ? 1 : BIG_SKILLS.includes(fx) ? .7 : .85;
    const strikeFor = p => A?.combatVfx?.(p.action, ctx.heroPath?.() || UI.s()?.path, p.element)
      || (p.action === 'attack' ? 'nhan_vat' : 'linh_khi');
    const holdFor = (p, holdMs) => {
      if (reduced()) return 120;
      const spell = spellFor(p);
      if (spell) return Math.max(holdMs || (p.state === 'lost' ? 2150 : 1600) * PACE / rate(),
        UI.spell.duration(spell, rate()) + 700, UI.spell.impact(spell, rate()) + 2600);
      const fxk = strikeFor(p);
      const raw = p.dealt > 0 && !(p.action === 'item' && p.kind === 'TAL')
        ? (A?.vfxDurations?.('hu_gioi', fxk) || []).reduce((a, b) => a + b, 0) : 0;
      const big = raw > 0 && BIG_SKILLS.includes(fxk);
      const duration = raw / (big ? skillSlow(fxk) : 1);
      /* Chiêu lớn: đợi hiệu ứng chạy gần hết (đòn trúng ở giữa chuỗi) rồi còn thêm nhịp phản kích. */
      const extra = big ? Math.min(2200, raw * .5 / skillSlow(fxk)) + 1400 : 0;
      return Math.max(holdMs || (p.state === 'lost' ? 2150 : 1600) * PACE, duration + 100, extra) / rate();
    };

    /* Bảng trận được dựng lại sau mỗi lượt, nhưng ảnh nhân vật/yêu thú thì không đổi.
       Giữ lại chính phần tử ảnh của lượt trước để khung đã vẽ không bị trống một nhịp
       khi DOM mới thay vào (Chrome vẽ lại ảnh mới chậm hơn khung hình đầu). */
    const SPRITES = { battleSelf: null, battleFoeSprite: null };
    function keepSprites(skipSrc) {
      for (const id of Object.keys(SPRITES)) {
        const fresh = document.getElementById(id);
        if (!fresh) continue;
        const old = SPRITES[id];
        if (old && old !== fresh && !old.isConnected && fresh.parentNode) {
          if (!skipSrc) {
            const src = fresh.getAttribute('src');
            if (src) old.setAttribute('src', src);
          }
          old.className = fresh.className;
          old.alt = fresh.alt;
          fresh.parentNode.replaceChild(old, fresh);
          SPRITES[id] = old;
        } else {
          SPRITES[id] = fresh;
        }
      }
    }

    /* Cảnh chiến đấu dùng ảnh tĩnh: mỗi bên một ảnh, không đổi khung.
       Đòn đánh, trúng đòn, ngã xuống do lớp CSS (nhún, rung, lướt, is-defeated, is-fallen) thể hiện. */
    function playFrames(img, frames, interval, done) { done?.(); }
    const heroAttackFrames = () => playFrames($('battleSelf'), ctx.heroFrames('tan_cong'), 120);
    const heroDeathFrames = () => playFrames($('battleSelf'), ctx.heroFrames('tu_vong'), 150);
    const foeAttackFrames = () => playFrames($('battleFoeSprite'), ctx.foeFrames('tan_cong'), 110);
    const foeDeathFrames = () => playFrames($('battleFoeSprite'), ctx.foeFrames('tu_vong'), 130);

    /* Nhấp nháy trúng đòn trên khung hình, không đụng tới khung ảnh đang chạy. */
    function jolt(el, cls = 'is-hurt', ms = 360) {
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
      later(ms, () => el.classList.remove(cls));
    }

    /* Giữ sinh lực cũ tới đúng đòn trúng; cả thanh, số và nhãn đọc màn hình đổi cùng lúc. */
    function animateBars(before) {
      const arena = $('battleArena');
      const panel = arena?.closest('.battle-panel') || arena;
      if (!panel || !before || reduced()) return () => {};
      const target = [...panel.querySelectorAll('[data-bar]')].filter(i => ['hp', 'enemy'].includes(i.dataset.bar)).map(i => {
        const key = i.dataset.bar, meter = i.closest('[role="meter"]'), value = i.closest('.battle-vital')?.querySelector('.battle-vital-head b');
        const max = Number(before[key + 'Max'] ?? meter?.getAttribute('aria-valuemax') ?? 0);
        const old = Number(before[key + 'Value'] ?? max * (before[key] ?? 0));
        return { i, key, meter, value, max, old, to: i.style.width, toNow: meter?.getAttribute('aria-valuenow'), toLabel: value?.innerHTML };
      });
      target.forEach(({ i }) => { i.style.transition = 'none'; });
      target.forEach(({ i, key, meter, value, max, old }) => {
        const ratio = Math.max(0, Math.min(1, max > 0 ? old / max : before[key] ?? 0));
        i.style.width = (ratio * 100).toFixed(1) + '%';
        if (meter) meter.setAttribute('aria-valuenow', String(Math.round(old)));
        if (value) value.innerHTML = `${num(old)}<i> / ${num(max)}</i>`;
      });
      void arena.offsetWidth;
      return (keys, healed) => target.filter(({ key }) => !keys || keys.includes(key)).forEach(({ i, meter, value, max, old, to, toNow, toLabel }) => {
        const temporary = healed == null ? null : Math.max(0, Math.min(max, old + healed));
        i.style.transition = '';
        i.style.width = temporary == null ? to : (max > 0 ? temporary / max * 100 : 0).toFixed(1) + '%';
        if (meter && toNow != null) meter.setAttribute('aria-valuenow', temporary == null ? toNow : String(Math.round(temporary)));
        if (value && toLabel != null) value.innerHTML = temporary == null ? toLabel : `${num(temporary)}<i> / ${num(max)}</i>`;
      });
    }

    /* Một hành động được diễn hoạt theo nhịp: ra chiêu → địch trúng đòn → địch phản kích → kết thúc. */
    function playSequence(p, revealBars = animateBars(p.before)) {
      clearTimers();
      if (!$('battleArena')) return;
      /* Bảng trận bị dựng lại ngay sau khi bắt đầu lượt, nên mọi phần tử được tra lại lúc dùng
         (nếu giữ tham chiếu cũ thì lớp tối, rung, tên chiêu sẽ gắn vào phần tử đã bị thay). */
      const NOOP = { add() {}, remove() {}, contains: () => false };
      const live = (get, extra = {}) => ({ get classList() { return get()?.classList || NOOP; }, get offsetWidth() { return get()?.offsetWidth || 0; }, ...extra });
      const arena = live(() => $('battleArena'));
      const heroFig = live(() => $('battleSelf')?.closest('.battle-figure'));
      const foeFig = live(() => $('battleFoeSprite')?.closest('.battle-figure'));
      const cry = live(() => $('battleArena')?.querySelector('.battle-cry'), { set textContent(v) { const e = $('battleArena')?.querySelector('.battle-cry'); if (e) e.textContent = v; } });
      if (p.cry) { cry.textContent = p.cry; cry.classList.add('show'); arena.classList.add('is-crying'); }
      later(1500, () => { cry.classList.remove('show'); arena.classList.remove('is-crying'); });
      if (reduced()) {
        /* Giảm chuyển động: bỏ hoạt ảnh nhưng vẫn hiện con số kết quả của lượt. */
        if (p.dealt > 0) UI.vfx?.floatNumber?.(p.dealt, 'battleFoe', p.crit ? 'crit' : 'damage');
        if (p.healed > 0) UI.vfx?.floatNumber?.(p.healed, 'battleSelf', 'heal');
        if (p.taken > 0) UI.vfx?.floatNumber?.(p.taken, 'battleSelf', p.takenCrit ? 'crit' : 'damage');
        return;
      }

      const offensive = ['attack', 'power', 'flee'].includes(p.action) || p.dealt > 0;
      /* Chọn hiệu ứng theo loại đòn: chém kiếm, luồng linh khí, phù lục, hộ thuẫn, hồi sinh. */
      const isTalisman = p.action === 'item' && p.kind === 'TAL';
      const isPill = p.action === 'item' && p.kind === 'PILL';
      const strikeFx = isTalisman ? 'linh_phu' : strikeFor(p);
      const spellId = !isTalisman && p.dealt > 0 ? spellFor(p) : null;
      /* Chiêu lớn: nền tối dần, hiệu ứng nằm sau quái, đòn chỉ trúng khi hiệu ứng chạy tới giữa chuỗi. */
      const rawTotal = p.dealt > 0 && !isTalisman && !spellId ? (A?.vfxDurations?.('hu_gioi', strikeFx) || []).reduce((a, b) => a + b, 0) : 0;
      const bigSkill = !!spellId || (rawTotal > 0 && BIG_SKILLS.includes(strikeFx));
      const castSkill = bigSkill || ['manual', 'power', 'artifact'].includes(p.action);
      const impactAbs = spellId ? UI.spell.impact(spellId, rate())
        : bigSkill ? Math.min(2200, rawTotal * .5 / (skillSlow(strikeFx) * rate())) : 220 * PACE / rate();
      /* lag: độ trễ (đơn vị later) của các bước sau đòn trúng so với nhịp thường. */
      const lag = Math.max(0, impactAbs - 220 * PACE / rate()) * rate() / PACE;
      const laterAbs = (ms, fn) => fx.timers.push(root.setTimeout(fn, ms));
      const dim = on => { fx.dim = on; arena.classList[on ? 'add' : 'remove']('is-dimmed'); };
      const heavyHit = bigSkill || p.action === 'power' || p.crit;
      if (castSkill) {
        dim(true);
        laterAbs(spellId ? Math.max(impactAbs + 700, UI.spell.duration(spellId, rate()) + 250)
          : Math.max(impactAbs + 700, bigSkill ? rawTotal / (skillSlow(strikeFx) * rate()) + 250 : 1100), () => dim(false));
      }
      if (offensive) {
        later(0, () => {
          heroFig?.classList.add('is-attacking');
          heroAttackFrames();
          if (p.dealt > 0) {
            if (isTalisman) showEffect('linh_phu', 'battleSelf', { size: 'clamp(130px,18vw,190px)' });
            if (isTalisman) showEffect('trung_don', 'battleFoe', strikeOpts('trung_don'));
            /* Chiêu đánh nằm lớp sau quái, tâm ngang thân quái. */
            else if (!spellId || !castSpell(spellId, { source: 'battleSelf', target: 'battleFoe' }))
              showEffect(strikeFx, 'battleFoe', { ...strikeOpts(strikeFx), layer: '#battleVfxBack', level: true, slow: skillSlow(strikeFx) });
          }
        });
        laterAbs(impactAbs, () => {
          if (p.dealt > 0) {
            revealBars(['enemy']);
            jolt(foeFig, 'is-hurt', heavyHit ? 640 : 360);
            UI.vfx?.floatNumber?.(p.dealt, 'battleFoe', p.crit ? 'crit' : 'damage');
            showEffect('hit', 'battleFoe', { fps: 12, size: 'clamp(160px,20vw,230px)' });
            if (p.action === 'power' || p.crit) later(120, () => showEffect('trung_don', 'battleFoe', { fps: 12, size: 'clamp(200px,26vw,290px)' }));
            const cls = heavyHit ? 'is-shake-heavy' : 'is-shake';
            arena.classList.add(cls);
            later(heavyHit ? 520 : 360, () => arena.classList.remove(cls));
          }
        });
        later(470 + lag, () => heroFig?.classList.remove('is-attacking'));
      } else if (p.action === 'guard') {
        later(0, () => {
          heroFig?.classList.add('is-guarding');
          UI.vfx?.ring?.('battleSelf', '#e6bd5c');
          showEffect('ho_thuan', 'battleSelf', { size: 'clamp(130px,18vw,190px)' });
        });
        later(650, () => heroFig?.classList.remove('is-guarding'));
      }
      if (p.healed > 0) {
        const heal = () => {
          revealBars(['hp'], p.healed);
          heroFig?.classList.add('is-guarding');
          if (['manual', 'artifact', 'item'].includes(p.action)) heroAttackFrames();
          if (p.dealt > 0 || spellFor(p) !== 'heal' || !castSpell('heal', { source: 'battleSelf' }))
            showEffect(p.action === 'artifact' && p.effect === 'hồi máu' ? 'hoi_phuc' : 'hoi_sinh', 'battleSelf', { size: 'clamp(120px,16vw,170px)' });
          UI.vfx?.floatNumber?.(p.healed, 'battleSelf', 'heal');
        };
        later(p.dealt > 0 ? impactAbs / (PACE / rate()) : 120, heal);
        later(760, () => heroFig?.classList.remove('is-guarding'));
      }
      /* Pháp bảo hộ thuẫn, đan/phù tăng ích: vẫn có động tác vận công và luồng sáng
         để người chơi thấy lệnh đã được thi triển dù không gây sát thương. */
      if (['manual', 'artifact', 'item'].includes(p.action) && !(p.dealt > 0) && !(p.healed > 0)) {
        later(0, () => {
          heroFig?.classList.add('is-casting');
          heroAttackFrames();
          const vfx = p.action === 'artifact'
            ? (p.effect === 'hồi máu' ? 'hoi_phuc' : 'ho_thuan')
            : isTalisman ? 'linh_phu'
            : isPill ? (p.effect === 'CHIEN_DAU' ? 'phi_thang' : 'hoi_sinh')
            : 'ho_thuan';
          if (spellFor(p) !== 'shield' || !castSpell('shield', { source: 'battleSelf' }))
            showEffect(vfx, 'battleSelf', { size: 'clamp(130px,18vw,190px)' });
        });
        later(680, () => heroFig?.classList.remove('is-casting'));
      }

      if (p.counter && !p.won) {
        later(620 + lag, () => {
          foeFig?.classList.add('is-attacking');
          foeAttackFrames();
          if (p.foeHeavy) { dim(true); laterAbs(1500, () => dim(false)); }
          showEffect('ke_dich', 'battleSelf', { size: 'clamp(150px,20vw,220px)', slow: p.foeHeavy ? .75 : .9 });
        });
        later(860 + lag, () => {
          if (p.taken > 0) {
            revealBars(['hp']);
            jolt(heroFig);
            UI.vfx?.floatNumber?.(p.taken, 'battleSelf', p.takenCrit ? 'crit' : 'damage');
            const hit = p.foeHeavy || p.takenCrit ? 'is-shake-heavy' : 'is-shake';
            arena.classList.add(hit, 'is-struck');
            later(p.foeHeavy ? 560 : 460, () => arena.classList.remove(hit, 'is-struck'));
          } else {
            /* Đòn của quái trượt (né hoặc hộ thuẫn chặn hết): vẫn phải thấy phản hồi. */
            heroFig?.classList.add('is-dodging');
            UI.vfx?.float?.('Né!', 'battleSelf', 'skill');
            later(640, () => heroFig?.classList.remove('is-dodging'));
          }
        });
        later(1100 + lag, () => foeFig?.classList.remove('is-attacking'));
      }
      if (p.won) {
        later(520 + lag, () => {
          foeFig?.classList.add('is-defeated');
          foeDeathFrames();
          UI.vfx?.burst?.('battleFoe', '#ffd98a', 20);
          arena.classList.add('is-won');
        });
        later(720 + lag, () => showEffect('phi_thang', 'battleSelf', { size: 'clamp(160px,22vw,240px)' }));
      }
      if (p.state === 'lost') {
        later(1060 + lag, () => {
          heroFig?.classList.add('is-fallen');
          heroDeathFrames();
          UI.vfx?.burst?.('battleSelf', '#ff9a8a', 16);
          arena.classList.add('is-lost');
        });
      }
      if (p.fled) {
        later(160, () => {
          heroFig?.classList.add('is-leaving');
          UI.vfx?.ring?.('battleSelf', '#9cc4ff');
          showEffect('phi_thang', 'battleSelf');
        });
        later(720, () => heroFig?.classList.remove('is-leaving'));
      }
      /* Kết thúc lượt cũng đồng bộ các thay đổi còn lại do độc, hồi phục theo lượt hoặc hộ mệnh. */
      later(1100 + lag, () => revealBars());
    }

    /* Nhịp thở của sân khấu: nhân vật và đối thủ tự tiến khung khi rảnh,
       dừng hẳn khi trận kết thúc để giữ tư thế ngã xuống. */
    function startIdle() { /* ảnh tĩnh: không còn nhịp đổi khung */ }
    const stopIdle = () => { if (fx.idle) { root.clearInterval(fx.idle); fx.idle = 0; } };

    return {
      /* Ghi lại thanh máu trước khi lệnh chạy để lát nữa chạy mượt tới giá trị mới. */
      capture(snapshot) { fx.before = snapshot || ctx.snapshot?.() || null; },
      cancel() { fx.before = null; },
      /* Nhận sự kiện lượt từ máy chủ hoặc kịch bản; sân sẽ diễn hoạt ở lần mount kế tiếp. */
      queue(p, holdMs) {
        fx.pending = { seq: ++fx.seq, ...p, before: p.before || fx.before };
        fx.before = null;
        /* Trận thua có thêm chuỗi gục ngã sau đòn cuối nên giữ khóa hoạt ảnh lâu hơn. */
        fx.busyUntil = Date.now() + holdFor(p, holdMs);
      },
      busy: () => Date.now() < fx.busyUntil || (!reduced() && activeEffects.size > 0),
      remaining: () => Math.max(0, fx.busyUntil - Date.now()),
      mount() {
        const arena = $('battleArena');
        if (!arena) { clearTimers(); return; }
        startIdle();
        if (fx.dim) arena.classList.add('is-dimmed'); /* khối trận vừa được dựng lại giữa chừng chiêu thức */
        const p = fx.pending;
        /* Giữ ảnh cũ khi sắp diễn hoạt, để khung đang vẽ không bị thay bằng ảnh chưa kịp hiện. */
        keepSprites(!!p);
        // Khi tắt chuyển động, không có nhịp idle thay ảnh trong suốt sau
        // giải mã gói. Gắn phần tử thật vào bộ nạp để ảnh tĩnh cũng hiện.
        for (const [id, bind] of [['battleSelf', ctx.bindHero], ['battleFoeSprite', ctx.bindFoe]]) {
          const image = $(id);
          if (image && /^data:/.test(image.getAttribute('src') || '')) bind?.(image);
        }
        if (!p || arena.dataset.fxSeq === String(p.seq)) return;
        arena.dataset.fxSeq = String(p.seq);
        fx.pending = null;
        const revealBars = animateBars(p.before);
        /* Bảng vừa dựng lại theo trạng thái mới nên ảnh nhân vật cần một nhịp giải mã;
           chờ xong mới diễn hoạt để khung đầu không bị trống. */
        const img = $('battleSelf');
        if (reduced() || !img || (img.complete && img.naturalWidth)) { playSequence(p, revealBars); return; }
        let played = false;
        const start = () => { if (!played) { played = true; playSequence(p, revealBars); } };
        later(220, start);
        img.decode?.().then(start).catch(start);
      },
      /* Phát ngay một sự kiện lên sân đang có (dùng cho phát lại, không dựng lại DOM). */
      play(p) { clearTimers(); fx.busyUntil = Date.now() + holdFor(p); playSequence(p); },
      stop() {
        clearTimers(); stopIdle(); [...activeEffects].forEach(handle => handle.stop());
        fx.busyUntil = 0; fx.pending = fx.before = null; fx.dim = false;
      },
      reduced
    };
  }

  /* ======================================================================
     Ô CHIÊU THỨC DÙNG CHUNG (Lịch luyện và Bí cảnh)
     Cùng một thẻ, cùng biểu tượng nét mảnh, chỉ khác lệnh gửi đi:
     Lịch luyện gửi battleAct (data-action), Bí cảnh gửi dungeonAct (data-move).
     ====================================================================== */
  const ICONS = {
    manual: '<path d="M4 5.5h6a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H4zM13 8.5a3 3 0 0 1 3-3h4v12h-4a3 3 0 0 0-3 3M7 9h3M7 12h3"/>',
    artifact: '<path d="m12 3 7 9-7 9-7-9zM12 7v10M8.5 12h7"/>',
    item: '<path d="M9 3h6v4l3 4v6a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4v-6l3-4zM8 14h8M9 7h6"/>',
    flee: '<circle cx="15" cy="4" r="1.5"/><path d="m12 7 4 3 4-1M5 11l4-3 3 1-2 5 4 3v4M10 14l-4 6H3"/>',
    attack: '<path d="M14 4.6 19.4 10l-1.5 1.5-1.4-1.4L6.2 20.4 3.6 20.4l.1-2.7L14 7.5l-1.5-1.4L14 4.6z"/><path d="m4.2 16.6 3.2 3.2"/>',
    power: '<circle cx="12" cy="12" r="3.4"/><path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3M5.3 5.3 7.4 7.4M16.6 16.6l2.1 2.1M18.7 5.3 16.6 7.4M7.4 16.6l-2.1 2.1"/>',
    guard: '<path d="M12 3 5 5.8v5.6c0 4.2 2.9 7.5 7 8.8 4.1-1.3 7-4.6 7-8.8V5.8L12 3z"/><path d="m9.4 11.9 1.8 1.9 3.5-3.8"/>',
    heal: '<path d="M12 20.2S4.6 15.7 4.6 10.6A3.9 3.9 0 0 1 12 8.2a3.9 3.9 0 0 1 7.4 2.4c0 5.1-7.4 9.6-7.4 9.6z"/><path d="M12 10.2v5.2M9.4 12.8h5.2"/>'
  };
  const icon = (name, cls = '') => {
    const tile = A?.combatIcon?.(name, UI.s()?.path);
    return tile && UI.kit.skillArt ? UI.kit.skillArt(tile, cls)
      : `<svg class="battle-svg ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.attack}</svg>`;
  };
  function skillCard({ action, key, label, hint, cd, cdMax = 0, cost, disabled, tone, act = 'battleAct', attr = 'action', art = '', code = '', skillIndex, cls = '' }) {
    const off = disabled || cd > 0;
    /* Phần còn lại của hồi chiêu (0–1): ô tối dần rồi sáng lên khi sắp dùng được. */
    const ratio = cd > 0 ? Math.min(1, cd / Math.max(cdMax || cd, cd)) : 0;
    return `<button type="button" class="battle-skill ${tone || ''}${cls ? ' ' + cls : ''}${off ? ' is-off' : ''}${cd > 0 ? ' on-cd' : ''}"
      data-act="${act}" data-${attr}="${action}"${code ? ` data-code="${esc(code)}"` : ''}${Number.isInteger(skillIndex) ? ` data-skill-index="${skillIndex}"` : ''}${key ? ` aria-keyshortcuts="${key}"` : ''} ${off ? 'disabled' : ''}
      aria-label="${esc(label)} · ${esc(hint)}">
      <span class="battle-skill-ico${art ? ' art' : ''}">${art || icon(action)}${cd > 0 ? `<i class="battle-skill-cd" style="--cd:${ratio.toFixed(2)}">${cd}</i>` : ''}</span>
      <b class="battle-skill-name">${esc(label)}</b>
      <small class="battle-skill-hint">${cd > 0 ? 'Còn ' + cd + ' lượt' : esc(hint)}</small>
      <span class="battle-skill-cost">${esc(cost)}</span>
      ${key ? `<kbd class="battle-key">${key}</kbd>` : ''}
    </button>`;
  }
  /* Công pháp ngoại tu đang vận: ô kỹ năng chính của cả Lịch luyện lẫn Bí cảnh.
     `cdMap` là bảng hồi chiêu của trận ('m:<mã>' → số lượt); `needSta` là thể lực tối thiểu cho chiêu tấn công (Bí cảnh). */
  const manualRows = (cdMap = {}, { sta = Infinity, needSta = 0 } = {}) => {
    const H = root.HU_GAME, s = UI.s(), g = UI.g(), maxMp = g.maxMp();
    return (s.activeManuals || []).filter(k => H.MANUALS.school(H.item(k)) === 'ngoai').flatMap(code => H.MANUALS.skillsOf(H.item(code)).map(sk => {
      const x = H.item(code), skillIndex = sk.index, cd = cdMap['m:' + H.MANUALS.cooldownKey(code, skillIndex)] || 0, pw = g.manualPower(code);
      const mpCost = sk ? g.manualCost(code, skillIndex) : 0;
      const mpTxt = sk ? Math.round(mpCost / maxMp * 1000) / 10 + '% ' + UI.resourceLabels(s.path).mp.toLowerCase() : '';
      const hint = !sk ? 'Không có chiêu thức'
        : sk.kind === 'attack' ? 'Sát thương ×' + H.MANUALS.attackMultiplier(sk,pw).toFixed(2)
          : sk.kind === 'heal' ? sk.healPct ? 'Hồi ' + Math.round(sk.healPct * pw * 100) + '% sinh lực' : 'Hồi ' + num(sk.value * pw * g.healPower()) + ' sinh lực'
            : sk.kind === 'guard' ? 'Phòng ngự +' + num(sk.value * pw)
              : sk.kind === 'utility' ? sk.cleanse || 'Hỗ trợ' : 'Né tránh +' + Math.round(sk.value * pw) + '%';
      const noSta = sk?.kind === 'attack' && sta < needSta;
      const status = g.manualSkillStatus?.(code, skillIndex);
      const wrongAffinity = sk.oncePerBattle && x.system2?.path && x.system2.path !== s.path;
      const used = sk.oncePerBattle && (status?.used || cd > 0);
      const skillHint = used ? 'Đã dùng tuyệt kỹ trong trận' : status?.reason || (wrongAffinity ? 'Tuyệt kỹ cần tương thích từ 80%' : sk.oncePerBattle ? hint + ' · một lần mỗi trận' : hint);
      return { code, skillIndex, kind: sk.kind, mpCost, damage: sk.kind === 'attack' ? H.MANUALS.attackMultiplier(sk, pw) : 0,
        name: sk.name, manualName: x.name.replace(/^(?:Bí tịch|Công pháp)\s*·\s*/, ''), art: UI.kit.skillImg?.(code, '', skillIndex) || UI.kit.img(code), hint: skillHint, cost: mpTxt, cd: used ? 0 : cd, max: sk ? Math.max(1, Math.ceil(sk.cooldown / H.BATTLE.secondsPerTurn)) + 1 : 0, off: !sk || noSta || s.mp < mpCost || !!wrongAffinity || !!used || (status ? !status.usable : false),
        tone: sk?.kind === 'attack' ? 'seal' : sk?.kind === 'heal' ? 'jade' : sk?.kind === 'guard' ? 'jade' : 'seal' };
    }));
  };
  const skillHotkey = index => index < 9 ? String(index + 1) : index === 9 ? '0' : '';
  const manualDeck = (rows, { act = 'battleAct', attr = 'action', empty = '', extra = '' } = {}) => {
    if (!rows.length && !extra) return `<p class="battle-manuals-empty" role="note">${esc(empty || 'Chưa vận công pháp ngoại tu. Mở Nhân vật, xếp công pháp vào ô để có chiêu thức ở đây.')}</p>`;
    /* Giữ phím của lần xuất hiện đầu tiên khi một row được dùng lại, như indexOf trước đây. */
    const manuals = new Map(), firstIndex = new Map();
    rows.forEach((r, index) => {
      if (!firstIndex.has(r)) firstIndex.set(r, index);
      let group = manuals.get(r.code);
      if (!group) {
        group = { name: r.manualName, cards: [] };
        manuals.set(r.code, group);
      }
      group.cards.push(skillCard({ action: 'manual', key: skillHotkey(firstIndex.get(r)), label: r.name, hint: r.hint, cost: r.cost, cd: r.cd, cdMax: r.max, disabled: r.off, tone: r.tone, act, attr, art: r.art, code: r.code, skillIndex: r.skillIndex, cls: 'battle-manual' }));
    });
    const groups = [...manuals].map(([code, group]) => `<section class="battle-technique-group" data-manual="${esc(code)}"><h4>${esc(group.name)}<small>${group.cards.length} kỹ năng</small></h4><div class="battle-skills">${group.cards.join('')}</div></section>`).join('');
    return `<div class="battle-manuals battle-techniques" role="group" aria-label="Công pháp và pháp bảo">${groups}${extra ? '<div class="battle-skills">' + extra + '</div>' : ''}</div>`;
  };


  /* Pháp bảo kích hoạt đang mang: cùng khuôn thẻ với công pháp. `firstKey` là số phím của thẻ đầu tiên. */
  const artifactRows = (cdMap = {}) => {
    const H = root.HU_GAME, s = UI.s();
    return (s.equipment || []).filter(k => H.DESIGN.effects[H.item(k)?.code]?.['điều kiện kích hoạt'] === 'khi kích hoạt').map(key => {
      const x = H.item(key), d = H.DESIGN.effects[x.code], cd = cdMap['a:' + key] || 0;
      const meta = d['hiệu ứng'] === 'giáp ảo' ? 'Hộ thuẫn ' + Math.round(d['lá chắn (% hp tối đa)']) + '% sinh lực'
        : d['hiệu ứng'] === 'hồi máu' ? 'Hồi phục theo lượt' : 'Hiệu ứng kích hoạt';
      return { code: key, name: x.name, art: UI.kit.img(key), meta, cd, kind: d['hiệu ứng'] === 'hồi máu' ? 'jade' : 'seal' };
    });
  };
  const artifactCards = (rows, firstKey, { act = 'battleAct', attr = 'action' } = {}) => rows.map((r, i) => skillCard({
    action: 'artifact', key: skillHotkey(firstKey + i - 1), label: r.name, hint: r.meta, cost: 'Pháp bảo', cd: r.cd, cdMax: r.cd + 1,
    disabled: false, tone: r.kind, act, attr, art: r.art, code: r.code, cls: 'battle-manual battle-artifact' })).join('');
  /* Đan dùng được trong trận. Bí cảnh giữ đan hồi phục cũ và thêm thuốc chiến đấu đúng nhánh. */
  const pillRows = ({ onlyRestore = false } = {}) => {
    const H = root.HU_GAME, s = UI.s();
    const kinds = onlyRestore ? { HOI_PHUC: 1, HOI_HP: 1, HOI_MP: 1 } : { HOI_PHUC: 1, HOI_HP: 1, HOI_MP: 1, GIAI_DOC: 1, KHANG_HIEU_UNG: 1, CHIEN_DAU: 1, KIEP: 1 };
    return Object.entries(s.bag).filter(([code, n]) => {
      const x = H.item(code);
      if (!x || !n || x.tier > s.realm + 1) return false;
      if (x.kind === 'PILL' && x.system2) return x.system2.group === 'combat_tonic' && H.ITEM_SYSTEM2_RULES.matchesBranch(s, x.system2.branchId);
      return x.kind === 'PILL' ? !!kinds[x.effect] : !onlyRestore && x.kind === 'TAL';
    }).sort((a, b) => (H.item(b[0])?.tier || 0) - (H.item(a[0])?.tier || 0)).slice(0, 12).map(([code, n]) => {
      const x = H.item(code), hint = UI.kit.pillEffectText?.(x, s) || x.description || 'Dùng ngay';
      return { code, name: x.name, art: UI.kit.img(code), meta: hint + ' · ×' + n, off: x.system2 ? !H.ITEM_SYSTEM2_RULES?.matchesBranch(s, x.system2.branchId) : false };
    });
  };
  const pillList = (rows, { act = 'battleAct', attr = 'action' } = {}) => `<div class="battle-tools">
      <div class="battle-tool-tabs" role="tablist" aria-label="Đan dược"><span class="battle-tab on" role="tab" aria-selected="true">Đan dược<i>${rows.length}</i></span></div>
      <div class="battle-tool-list" role="tabpanel" aria-label="Đan dược">${rows.length ? rows.map(r => `<button type="button" class="battle-tool" data-act="${act}"
        data-${attr}="item" data-code="${esc(r.code)}" ${r.off ? 'disabled' : ''} aria-label="${esc(r.name)}"><span class="battle-tool-art">${r.art}</span>
        <span class="battle-tool-text"><b>${esc(r.name)}</b><small>${esc(r.meta)}</small></span></button>`).join('') : '<p class="battle-tool-empty">Không có đan dùng được trong trận.</p>'}</div>
    </div>`;

  /* Các lệnh vẫn ở trong DOM để phím tắt và tự chiến dùng cùng lệnh với thao tác chạm. */
  const dockPanel = (key, title, body, cls = '') => `<section class="battle-dock-panel ${cls}" id="battle-panel-${esc(key)}" data-battle-panel="${esc(key)}" hidden role="region" aria-labelledby="battle-heading-${esc(key)}" tabindex="-1">
    <header><h3 id="battle-heading-${esc(key)}">${esc(title)}</h3><button type="button" data-act="battleDockClose" aria-label="Đóng ${esc(title)}">×</button></header>${body}</section>`;
  function commandDock({ manuals = [], artifacts = [], items = [], act = 'battleAct', attr = 'action', extra = '', attackDisabled = false, fleeHint = '' }) {
    const launch = (key, title, art, cls, hotkey) => `<button type="button" class="battle-dock-launch ${cls}" data-act="battleDock" data-panel="${key}" data-battle-key="${hotkey}" aria-keyshortcuts="${hotkey}" aria-expanded="false" aria-controls="battle-panel-${key}"><span class="battle-dock-art" aria-hidden="true">${art}</span><kbd>${hotkey}</kbd><span>${title}</span></button>`;
    const action = (move, title, hotkey, art, disabled = false) => `<button type="button" class="battle-dock-launch ${move}" data-act="${move === 'flee' && act === 'dungeonAct' ? 'dungeonRetreat' : act}"${move === 'flee' && act === 'dungeonAct' ? '' : ` data-${attr}="${move}"`} data-battle-key="${hotkey}" aria-keyshortcuts="${hotkey}"${move === 'flee' && fleeHint ? ` title="${esc(fleeHint)}" aria-label="${esc(title + ' · ' + fleeHint)}"` : ''}${disabled ? ' disabled' : ''}><span class="battle-dock-art" aria-hidden="true">${art}</span><kbd>${hotkey}</kbd><span>${title}</span></button>`;
    const featured = manuals[0];
    return `<div class="battle-command-dock" aria-label="Điều khiển giao chiến">
      ${launch('manuals', 'Công pháp', featured?.art || icon('manual'), 'manual', 'Q')}
      ${launch('artifacts', 'Pháp bảo', artifacts[0]?.art || icon('artifact'), 'artifact', 'W')}
      ${launch('items', 'Đan dược', items[0]?.art || icon('item'), 'pill', 'E')}
      ${action('attack', 'Tấn công', 'A', icon('attack'), attackDisabled)}
      ${action('flee', 'Rút lui', 'D', icon('flee'))}
    </div>
    <aside class="battle-focus">
      <button type="button" class="battle-focus-seal" data-act="battleDock" data-panel="manuals" aria-expanded="false" aria-controls="battle-panel-manuals" aria-label="Vận công · mở công pháp"><span aria-hidden="true">${featured?.art || icon('manual')}</span><b>Vận công</b></button>
      <h3>${esc(featured?.manualName || 'Dẫn khí nhập thể')}</h3>
      <p>${esc(featured ? featured.name + ' · ' + featured.hint : 'Vận công pháp ngoại tu để thi triển chiêu thức.')}</p>
      <small>${manuals.length ? manuals.length + ' chiêu thức' : 'Chưa vận công pháp'}${artifacts.length ? ' · ' + artifacts.length + ' pháp bảo' : ''}</small>
    </aside>
    ${dockPanel('manuals', 'Công pháp', manualDeck(manuals, { act, attr, extra }), 'manual-panel')}
    ${dockPanel('artifacts', 'Pháp bảo', artifacts.length ? '<div class="battle-skills">' + artifactCards(artifacts, manuals.length + 1, { act, attr }) + '</div>' : '<p class="battle-panel-note">Chưa mang pháp bảo có chiêu kích hoạt.</p>', 'artifact-panel')}
    ${dockPanel('items', 'Đan dược', pillList(items, { act, attr }), 'pill-panel')}`;
  }
  const journalPanel = (log, extra = '') => dockPanel('journal', 'Diễn biến trận đấu', extra + `<ol class="run-log">${(log || []).map(v => '<li>' + esc(v) + '</li>').join('')}</ol>`, 'journal-panel');

  /* ======================================================================
     TỰ ĐỘNG GIAO CHIẾN · bật/tắt
     ====================================================================== */
  const autoKit = {
    load() { return { on: false }; },
    /* Chỉ giữ nút bật/tắt tự động; công pháp và vật phẩm luôn được cân nhắc. */
    html(state, opts = {}) {
      const act = opts.act || 'battleAuto';
      return `<div class="auto-bar" role="group" aria-label="Tự động giao chiến">
        <button type="button" class="auto-toggle${state.on ? ' on' : ''}" data-act="${act}" data-auto="on" aria-pressed="${!!state.on}"><i aria-hidden="true"></i>${state.on ? 'Dừng tự động' : 'Tự động'}</button>
      </div>`;
    }
  };

  /* ======================================================================
     PHÁT LẠI TRẬN THEO LƯỢT (PvP, tỷ thí tông môn)
     cfg: {
       mode 'pvp' | 'sect', label, title, bg, bout (kết quả của bout-script),
       hero:{name,sub,gender,realm,maxHp,maxMp}, foe:{name,sub,tag,gender,realm},
       resultHtml, onClose
     } */
  let overlay = null;
  function replay(cfg) {
    if (!A || !document.body) return null;
    overlay?.close();
    const { bout } = cfg, rounds = bout.rounds;
    const heroSrc = A.heroSrc(cfg.hero.gender, cfg.hero.realm, 'dung_chien', 0, cfg.hero.path);
    const foeSrc = A.heroSrc(cfg.foe.gender, cfg.foe.realm, 'dung_chien', 0, cfg.foe.path);
    const framesOf = who => action => (A.preloadHero?.(who.gender, who.realm, action, who.path) || []).map(im => im && im.src).filter(Boolean);
    const heroFrames = framesOf(cfg.hero), foeFrames = framesOf(cfg.foe);
    let index = 0, auto = true, speed = 1, timer = 0, done = false, closed = false;

    const stage = create({
      heroFrames, foeFrames,
      bindHero: image => { const h = cfg.hero; image.src = A.heroSrc(h.gender, h.realm, 'dung_chien', 0, h.path, image); },
      bindFoe: image => { const f = cfg.foe; image.src = A.heroSrc(f.gender, f.realm, 'dung_chien', 0, f.path, image); },
      heroPath: () => cfg.hero.path,
      playbackRate: () => speed,
      heroIdleMs: () => A.heroFrameMs(cfg.hero.gender, 'dung_chien'),
      foeIdle: () => { const f = foeFrames('dung_chien'); return f.length ? f[Math.floor(Date.now() / A.heroFrameMs(cfg.foe.gender, 'dung_chien')) % f.length] : ''; },
      active: () => !done
    });
    const el = document.createElement('div');
    el.className = 'stage-overlay';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', cfg.title);
    el.innerHTML = `<div class="stage-overlay-card battle-panel">
      <header class="stage-overlay-head"><div><span class="eyebrow gold">${esc(cfg.label)}</span><h3>${esc(cfg.title)}</h3></div>
        <button type="button" class="stage-x" data-stage="close" aria-label="Đóng">×</button></header>
      ${arenaHtml({
        mode: cfg.mode, bg: cfg.bg || UI.kit.abs(A.BG?.arena || ''), over: false,
        hero: { name: cfg.hero.name, sub: cfg.hero.sub, hp: bout.heroMax, max: bout.heroMax, mp: 0, maxMp: 0, src: heroSrc },
        foe: { name: cfg.foe.name, sub: cfg.foe.sub, tag: cfg.foe.tag, hp: bout.foeMax, max: bout.foeMax, src: foeSrc, human: true },
        center: { round: 1, roundLabel: 'LƯỢT' }, ticker: 'Hai bên đối mặt trên đài.'
      })}
      <div class="stage-controls" role="group" aria-label="Điều khiển trận đấu">
        <button type="button" class="auto-toggle on" data-stage="auto" aria-pressed="true"><i aria-hidden="true"></i><span>Tự động</span></button>
        <button type="button" class="btn btn-outline btn-sm" data-stage="next" disabled>Lượt kế</button>
        <button type="button" class="btn btn-outline btn-sm" data-stage="speed" aria-label="Tốc độ phát">×1</button>
        <button type="button" class="btn btn-outline btn-sm" data-stage="skip">Bỏ qua</button>
      </div>
      <div class="stage-result" role="status" hidden></div>
      <p class="battle-note stage-note">Có thể xem từng lượt, tăng tốc hoặc bỏ qua phần diễn biến trận đấu.</p>
    </div>`;
    document.body.append(el);
    const game = $('game'); if (game) game.inert = true;
    const q = s => el.querySelector(s);

    const setBars = r => {
      const set = (key, v, max) => { const i = el.querySelector(`[data-bar="${key}"]`); if (!i) return; i.style.width = (max > 0 ? Math.max(0, v) / max * 100 : 0).toFixed(1) + '%';
        const b = i.closest('.battle-vital')?.querySelector('.battle-vital-head b'); if (b) b.innerHTML = `${num(Math.max(0, v))}<i> / ${num(max)}</i>`;
        const m = i.closest('[role="meter"]'); if (m) m.setAttribute('aria-valuenow', String(Math.round(Math.max(0, v)))); };
      set('hp', r.heroHp, bout.heroMax); set('enemy', r.foeHp, bout.foeMax);
    };
    const ticker = text => { const t = q('.battle-ticker'); if (t) t.lastChild.textContent = text; };
    const roundText = r => {
      const who = r.cry;
      const base = r.action === 'manual' || r.action === 'guard' ? 'Đạo hữu thi triển ' + who : r.action === 'power' ? 'Đạo hữu tung trọng kích' : 'Đạo hữu tấn công';
      const dealt = r.dealt > 0 ? ' · −' + num(r.dealt) + (r.crit ? ' bạo kích' : '') : '';
      const heal = r.healed > 0 ? ' · +' + num(r.healed) + ' sinh lực' : '';
      const back = r.counter ? (r.taken > 0 ? ` · ${cfg.foe.name} phản kích −${num(r.taken)}` : ` · né được đòn của ${cfg.foe.name}`) : '';
      return base + dealt + heal + back + '.';
    };

    function finish() {
      if (stage.busy()) { timer = root.setTimeout(finish, 60); return; }
      done = true; clearTimeout(timer);
      const wonMatch = bout.win;
      const box = q('.stage-result');
      box.hidden = false;
      box.className = 'stage-result battle-verdict ' + (wonMatch ? 'won' : 'lost');
      box.innerHTML = `<span class="battle-verdict-seal ${wonMatch ? 'won' : 'lost'}" aria-hidden="true">${wonMatch ? '勝' : '敗'}</span>
        <b>${wonMatch ? 'Thắng lợi' : 'Thất bại'}</b>${cfg.resultHtml || ''}<small>${rounds.length} lượt · ${wonMatch ? cfg.foe.name + ' bại trận' : 'đạo thân bại trận'}</small>
        <button type="button" class="btn btn-gold" data-stage="close">Rời đài</button>`;
      q('[data-stage="next"]').disabled = true;
      q('[data-stage="skip"]').hidden = true;
      q('[data-stage="auto"]').disabled = true;
      q('.stage-result .btn')?.focus?.({ preventScroll: true });
    }

    function step() {
      if (closed || done || index >= rounds.length) return;
      if (stage.busy()) { timer = root.setTimeout(step, 60); return; }
      const previous = index ? rounds[index - 1] : null;
      const r = rounds[index++];
      const rc = q('.battle-round b'); if (rc) rc.textContent = String(r.turn);
      setBars(r);
      ticker(roundText(r));
      stage.play({ action: r.action === 'manual' ? 'manual' : r.action, kind: '', skillKind: r.action === 'manual' ? r.kind || '' : '', effect: '', element: r.element || '', cry: r.cry, dealt: r.dealt, healed: r.healed,
        taken: r.taken, crit: r.crit, takenCrit: r.takenCrit, counter: r.counter, won: r.won, fled: false, state: r.state,
        before: { hp: bout.heroMax > 0 ? (previous?.heroHp ?? bout.heroMax) / bout.heroMax : 0,
          hpValue: previous?.heroHp ?? bout.heroMax, hpMax: bout.heroMax,
          enemy: bout.foeMax > 0 ? (previous?.foeHp ?? bout.foeMax) / bout.foeMax : 0,
          enemyValue: previous?.foeHp ?? bout.foeMax, enemyMax: bout.foeMax } });
      if (index >= rounds.length) { timer = root.setTimeout(finish, Math.max(stage.remaining(), (r.state === 'lost' ? 2300 : 1500) * PACE / speed)); return; }
      if (auto) timer = root.setTimeout(step, Math.max(stage.remaining(), 1750 * PACE / speed));
      else q('[data-stage="next"]').disabled = false;
    }

    function close() {
      if (closed) return;
      closed = true; clearTimeout(timer); stage.stop();
      UI.vfx?.clear?.('#battleVfx');
      el.remove();
      if (game) game.inert = false;
      document.removeEventListener('keydown', onKey, true);
      if (overlay === handle) overlay = null;
      cfg.onClose?.();
    }
    const skipAll = () => {
      if (done || closed) return;
      clearTimeout(timer); stage.stop(); UI.vfx?.clear?.('#battleVfx'); index = rounds.length;
      const r = rounds.at(-1); setBars(r); ticker(roundText(r));
      const rc = q('.battle-round b'); if (rc) rc.textContent = String(r.turn);
      if (r.state === 'lost') { q('.battle-figure.is-attacking, .battle-unit.hero .battle-figure')?.classList.add('is-fallen'); q('#battleArena').classList.add('is-lost'); }
      else q('.battle-unit.foe .battle-figure')?.classList.add('is-defeated');
      finish();
    };
    const onKey = e => {
      if (e.key === 'Escape') { e.stopPropagation(); if (done) close(); else skipAll(); }
      else if ((e.key === ' ' || e.key === 'Enter') && !auto && !done && e.target === document.body) { e.preventDefault(); q('[data-stage="next"]').click(); }
    };
    document.addEventListener('keydown', onKey, true);

    el.addEventListener('click', e => {
      const b = e.target.closest('[data-stage]');
      if (!b) { if (e.target === el && done) close(); return; }
      const act = b.dataset.stage;
      if (act === 'close') { if (done) close(); else skipAll(); }
      else if (act === 'skip') skipAll();
      else if (act === 'next') { b.disabled = true; step(); }
      else if (act === 'speed') { speed = speed === 1 ? 2 : 1; b.textContent = '×' + speed; }
      else if (act === 'auto') {
        auto = !auto;
        b.classList.toggle('on', auto); b.setAttribute('aria-pressed', String(auto));
        b.querySelector('span').textContent = auto ? 'Tự động' : 'Từng lượt';
        if (auto) { q('[data-stage="next"]').disabled = true; if (!done && !stage.busy()) { clearTimeout(timer); timer = root.setTimeout(step, 250); } else if (!done) { clearTimeout(timer); timer = root.setTimeout(step, 900); } }
        else { clearTimeout(timer); timer = root.setTimeout(() => { if (!done && !closed) q('[data-stage="next"]').disabled = false; }, 0); }
      }
    });

    const handle = { close, el };
    overlay = handle;
    stage.mount();
    q('[data-stage="auto"]')?.focus?.({ preventScroll: true });
    timer = root.setTimeout(step, 700);
    return handle;
  }

  UI.stage = { vital, chipRow, skillCard, skillHotkey, manualRows, manualDeck, artifactRows, artifactCards, pillRows, pillList, commandDock, journalPanel, icon, arenaHtml, create, replay, autoKit, close: () => overlay?.close() };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
