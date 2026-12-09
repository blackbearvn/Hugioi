/* HƯ GIỚI · BỘ PHÁT HIỆU ỨNG KHUNG HÌNH
 * Nhận chuỗi PNG/WebP từ HU_ASSETS, giữ đúng nhịp frame của WebP động gốc.
 * Chuỗi slash/hit/bolt/break/heal/qi và nhịp vòng sáng/hạt tham chiếu Hu-gioi.
 * Phát bằng DOM, cùng tọa độ nhân vật; chạy trực tiếp qua file://. */
(function (root) {
  'use strict';
  const A = root.HU_ASSETS, UI = root.HU_UI;
  if (!A || !UI) return;

  const running = new Set();
  const MAX_EFFECTS = 64;
  const hostOf = host => typeof host === 'string' ? document.querySelector(host) : host;
  const prefersReduced = () => !!UI.isReduced?.();
  const effectsEnabled = () => {
    const s = UI.s?.();
    return !prefersReduced() && s?.settings?.combatEffects !== false;
  };

  function transient(host, el, ms, enabled = effectsEnabled, onStop) {
    if (!host || !enabled() || document.hidden || running.size >= MAX_EFFECTS) return null;
    host.append(el);
    let timer;
    const handle = { el, stop() {
      if (!running.delete(handle)) return;
      clearTimeout(timer); el.remove(); onStop?.();
    } };
    running.add(handle);
    timer = setTimeout(handle.stop, ms);
    return handle;
  }

  function play(host, opts = {}) {
    const elHost = hostOf(host);
    if (!elHost || !opts.kind || !opts.variant) return null;
    if (!effectsEnabled() || document.hidden || running.size >= MAX_EFFECTS) return null;
    const imgs = A.preloadVfx(opts.kind, opts.variant);
    if (!imgs.length) return null;

    const sprite = document.createElement('img');
    sprite.className = 'vfx-sprite ' + (opts.className || '');
    sprite.alt = opts.alt || '';
    if (!opts.alt) sprite.setAttribute('aria-hidden', 'true');
    sprite.draggable = false;
    sprite.decoding = 'async';
    if (opts.style) Object.assign(sprite.style, opts.style);
    if (opts.size) { sprite.style.width = opts.size; sprite.style.height = opts.size; }
    sprite.src = imgs[0].src;
    elHost.append(sprite);

    const fps = Math.max(1, Number(opts.fps) || 14);
    const rate = Math.max(.25, Math.min(4, Number(opts.playbackRate) || 1));
    const frameMs = 1000 / fps;
    const durations = (A.vfxDurations?.(opts.kind, opts.variant) || imgs.map(() => frameMs)).map(ms => ms / rate);
    let total = 0;
    const ends = durations.map(ms => total += ms);
    let index = 0, start = null, raf = 0, stopped = false, lifetimeTimer = 0;
    const finish = completed => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(lifetimeTimer);
      sprite.remove();
      running.delete(handle);
      opts.onDone?.(completed);
    };
    const handle = {
      el: sprite,
      stop() {
        finish(false);
      }
    };
    running.add(handle);

    const tick = now => {
      if (stopped) return;
      if (!elHost.isConnected || !effectsEnabled() || document.hidden) { handle.stop(); return; }
      if (start === null) start = now;
      let elapsed = now - start;
      if (elapsed >= total) {
        if (!opts.loop) { finish(true); return; }
        elapsed %= total;
        start = now - elapsed;
      }
      const want = ends.findIndex(end => elapsed < end);
      if (want !== index) {
        index = want;
        sprite.src = imgs[index].src;
      }
      raf = requestAnimationFrame(tick);
    };
    // Chờ ảnh tải xong để lần phát đầu không bỏ qua các khung hình.
    Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => null) : Promise.resolve())).then(() => {
      if (!stopped) {
        if (opts.duration) lifetimeTimer = setTimeout(() => finish(true), Math.min(30000, Math.max(1, opts.duration / rate)));
        raf = requestAnimationFrame(tick);
      }
    });
    return handle;
  }

  function at(host, opts = {}) {
    const style = { ...(opts.style || {}) };
    if (opts.x != null) style.left = opts.x;
    if (opts.y != null) style.top = opts.y;
    if (opts.size) { style.width = opts.size; style.height = opts.size; }
    return play(host, { ...opts, style });
  }

  const stage = opts => at('#stageVfx', {
    fps: 11,
    ...opts,
    className: 'stage-vfx-sprite ' + (opts.className || '')
  });

  const trib = opts => at('#tribVfxLayer', {
    fps: 10,
    ...opts,
    className: 'trib-vfx-sprite ' + (opts.className || '')
  });

  function position(target = 'hero', layer = '#battleVfx') {
    /* Trong bảng giao chiến theo lượt, hiệu ứng phải bám theo ảnh địch/hồi máu
       ngay trong bảng vì trang Lịch luyện che sân khấu phía sau. */
    if (target === 'battleFoe' || target === 'battleSelf') {
      const host = hostOf(layer);
      const actor = hostOf(target === 'battleFoe' ? '#battleFoeSprite' : '#battleSelf');
      if (host?.getClientRects().length && actor?.getClientRects().length) {
        const r = host.getBoundingClientRect(), a = actor.getBoundingClientRect();
        /* Ảnh sprite có nhiều khoảng trong suốt quanh nhân vật, nên dùng chiều cao
           ước lệ để số sát thương và hiệu ứng rơi đúng thân, không lên bảng tên. */
        const tall = target === 'battleFoe' ? Math.min(96, a.height) : 44;
        return { host, x: a.left + a.width / 2 - r.left,
          y: (target === 'battleFoe' ? a.top + a.height * .42 : a.top + a.height * .35) - r.top,
          height: tall, battle: true };
      }
      target = target === 'battleFoe' ? 'enemy' : 'hero';
    }
    const onTrib = target === 'trib' || (target === 'hero' && UI.tribulation?.pageOpen);
    const host = hostOf(onTrib ? '#tribStageVfx' : '#stageVfx');
    if (!host || !host.getClientRects().length) return null;
    const r = host.getBoundingClientRect();
    if (onTrib) {
      const stage = hostOf('#tribStage'), css = getComputedStyle(stage);
      return { host, x: parseFloat(css.getPropertyValue('--altar-x')) || r.width / 2,
        y: parseFloat(css.getPropertyValue('--altar-y')) || r.height * .6,
        height: hostOf('#tribActor').getBoundingClientRect().height };
    }
    const actor = hostOf(target === 'enemy' ? '#enemySprite' : '#heroSprite');
    if (!actor?.getClientRects().length) return null;
    const a = actor.getBoundingClientRect();
    if (target !== 'enemy') {
      const sprite = A.HERO, height = sprite.bodyHeight[actor.dataset.action] || sprite.bodyHeight.dung_yen;
      return { host, x: a.left + a.width * sprite.anchorX / sprite.width - r.left,
        y: a.top + a.height * sprite.anchorY / sprite.height - r.top, height: a.height * height / sprite.height };
    }
    return { host, x: a.left + a.width / 2 - r.left, y: a.bottom - r.top, height: a.height };
  }

  function onActor(opts, target = 'hero') {
    const p = position(target, opts.layer);
    if (!p) return null;
    /* layer: lớp chứa hiệu ứng (vd. lớp sau quái); level: tâm hiệu ứng ngang đúng thân mục tiêu. */
    const { style = {}, ground = true, anchor = null, layer, level = false, ...rest } = opts;
    return at(p.host, { fps: 10, size: Math.max(100, p.height * 1.5) + 'px', ...rest,
      style: { ...style, left: p.x + 'px', top: (level ? p.y : ground ? p.y + 4 : p.y - p.height * .45) + 'px',
        bottom: 'auto', transform: ground ? 'translate(-50%,-100%)' : anchor != null ? `translate(-50%,-${anchor * 100}%)` : 'translate(-50%,-50%)' } });
  }
  const hero = opts => onActor(opts);
  const tribStage = opts => onActor({ ...opts, className: 'trib-stage-vfx-sprite ' + (opts.className || '') }, 'trib');

  function effect(name, target = 'hero', opts = {}) {
    return onActor({ kind: 'hu_gioi', variant: name, ground: ['bolt', 'break', 'heal'].includes(name), fps: 10, ...opts }, target);
  }

  function ring(target = 'hero', color = '#e6c164') {
    const p = position(target);
    if (!p) return;
    const el = document.createElement('i');
    el.className = 'vfx-ring';
    Object.assign(el.style, { left: p.x + 'px', top: p.y + 'px', color, width: p.height + 'px', height: p.height * .32 + 'px' });
    transient(p.host, el, 850);
  }

  function burst(target = 'hero', color = '#ffe29a', count = 16) {
    const p = position(target);
    if (!p || !effectsEnabled()) return;
    for (let i = 0; i < Math.min(count, root.innerWidth < 600 ? 12 : 24); i++) {
      const el = document.createElement('i'), angle = Math.random() * Math.PI * 2, d = 24 + Math.random() * 70;
      el.className = 'vfx-particle';
      Object.assign(el.style, { left: p.x + 'px', top: (p.y - p.height * .35) + 'px', background: color, color });
      el.style.setProperty('--dx', Math.cos(angle) * d + 'px');
      el.style.setProperty('--dy', Math.sin(angle) * d - 20 + 'px');
      transient(p.host, el, 700);
    }
  }

  function float(text, target = 'enemy', cls = '', enabled) {
    const p = position(target);
    if (!p) return;
    const el = document.createElement('span');
    el.className = 'float-text ' + cls;
    el.textContent = text;
    /* Trong bảng trận, ảnh quái có viền trong suốt dày nên số sát thương chỉ nhích
       lên một đoạn ngắn để nằm trên thân, không đè lên bảng tên. */
    Object.assign(el.style, { left: p.x + 'px', top: (p.y - p.height * (p.battle ? .45 : .8)) + 'px' });
    transient(p.host, el, 1000, enabled);
  }

  /* Bốn hàng của atlas so_noi_ky_tu.webp. */
  const NUMBER_ROW = { damage: 0, crit: 1, heal: 2, qi: 3 };
  const NUMBER_TTL = { damage: 1200, crit: 1450, heal: 1250, qi: 1450 };
  const numberLanes = new WeakMap();
  const exactNumber = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
  const superscript = text => String(text).replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]);

  function numberText(value) {
    if (value < 1e6) return { digits: String(value), unit: '' };
    if (value >= 1e15) {
      const [mantissa, exponent] = value.toExponential(1).split('e+');
      return { digits: String(Number(mantissa)).replace('.', ','), unit: '×10' + superscript(exponent) };
    }
    const bands = [[1e6, 'Tr'], [1e9, 'Tỷ'], [1e12, 'Nghìn tỷ']];
    let i = value >= 1e12 ? 2 : value >= 1e9 ? 1 : 0;
    let compact = Math.round(value / bands[i][0] * 10) / 10;
    if (compact >= 1000 && i < bands.length - 1) { i++; compact = 1; }
    return { digits: String(compact).replace('.', ','), unit: bands[i][1] };
  }

  /* Dame luôn hiện đầy đủ chữ số; giữ font atlas và phân nhóm hàng nghìn. */
  function spriteNumber(value, kind, sign, label) {
    const n = Math.round(Math.abs(Number(value)));
    if (!Number.isFinite(n) || n < 1) return null;
    const row = NUMBER_ROW[kind] ?? 0;
    const prefix = sign != null ? sign : kind === 'heal' || kind === 'qi' ? '+' : '-';
    const fullDamage = kind === 'damage' || kind === 'crit';
    const display = fullDamage ? { digits: exactNumber.format(n), unit: '' } : numberText(n);
    const chars = prefix + display.digits;
    const el = document.createElement('span');
    el.className = 'float-number ' + kind + (fullDamage ? ' full-number' : '');
    const description = kind === 'crit' ? 'Bạo kích' : kind === 'heal' ? 'Hồi phục' : kind === 'qi' ? label || 'Linh khí' : 'Sát thương';
    const full = description + ': ' + prefix + exactNumber.format(n);
    el.setAttribute('aria-label', full);
    el.setAttribute('title', full);
    if (kind === 'crit') {
      const caption = document.createElement('span');
      caption.className = 'fd-caption'; caption.textContent = 'BẠO KÍCH'; el.append(caption);
    }
    const body = document.createElement('span');
    body.className = 'fd-body';
    const atlas = A.preloadFloatDamage?.();
    const canAtlas = A.FLOAT_DAMAGE && (!atlas || (atlas.complete && atlas.naturalWidth > 0))
      && [...chars].every(ch => ch === ',' || ch === '.' || A.floatGlyph?.(ch, row));
    if (canAtlas) {
      let group = body;
      [...chars].forEach((ch, i) => {
        if (fullDamage && (i === 0 || ch === '.')) {
          group = document.createElement('span'); group.className = 'fd-group'; body.append(group);
        }
        const part = document.createElement('i');
        if (ch === ',' || ch === '.') { part.className = 'fd-punctuation'; part.textContent = ch; }
        else {
          const glyph = A.floatGlyph(ch, row);
          part.className = 'fd-glyph';
          Object.assign(part.style, { width: glyph.width, backgroundImage: 'url("' + A.FLOAT_DAMAGE.src + '")',
            backgroundSize: glyph.backgroundSize, backgroundPosition: glyph.backgroundPosition });
        }
        part.style.setProperty('--fd-i', String(Math.min(i, 5)));
        group.append(part);
      });
    } else {
      const text = document.createElement('span');
      text.className = 'fd-value'; text.textContent = chars; body.append(text);
    }
    if (display.unit) {
      const unit = document.createElement('span');
      unit.className = 'fd-unit'; unit.textContent = display.unit; body.append(unit);
    }
    el.append(body);
    if (label) {
      const text = document.createElement('span');
      text.className = 'fd-label';
      text.textContent = label;
      el.append(text);
    }
    return el;
  }

  /* Số nổi: damage thường, crit, hồi phục và linh khí dùng bốn hàng của sprite. */
  function floatNumber(value, target = 'enemy', kind = 'damage', opts = {}) {
    if (document.hidden || (opts.enabled && !opts.enabled())) return null;
    const el = spriteNumber(value, kind, opts.sign, opts.label);
    if (!el) return null;
    const p = position(target);
    if (!p) return null;
    const isDamage = kind === 'damage' || kind === 'crit';
    const incoming = isDamage && ['hero', 'battleSelf', 'trib'].includes(target);
    if (isDamage) el.classList.add(incoming ? 'incoming' : 'outgoing');
    let groups = numberLanes.get(p.host);
    if (!groups) { groups = new Map(); numberLanes.set(p.host, groups); }
    let active = groups.get(target);
    if (!active) { active = new Set(); groups.set(target, active); }
    if (active.size >= 6) active.values().next().value.handle.stop();
    let lane = 0;
    while ([...active].some(entry => entry.lane === lane)) lane++;
    const spread = [0, -1, 1][lane % 3], direction = incoming ? -1 : 1;
    const still = prefersReduced() || (kind !== 'qi' && UI.s?.()?.settings?.combatEffects === false);
    if (opts.className) el.classList.add(...opts.className.split(/\s+/).filter(Boolean));
    const x = p.x + spread * (root.innerWidth < 600 ? 30 : 42);
    Object.assign(el.style, { left: x + 'px', top: Math.max(56,
      p.y - p.height * (p.battle ? .45 : .8) - lane * 30) + 'px' });
    el.style.setProperty('--fd-dx', (isDamage ? direction * (kind === 'crit' ? 26 : 16) + spread * 7 : spread * 6) + 'px');
    el.style.setProperty('--fd-rise', (kind === 'crit' ? 90 : kind === 'qi' ? 54 : 70) + 'px');
    el.style.setProperty('--fd-tilt', (incoming ? 5 : -5) + 'deg');
    const ttl = Math.min(10000, Math.max(300, Number(opts.ttl) || NUMBER_TTL[kind] || NUMBER_TTL.damage));
    el.style.animationDuration = ttl + 'ms';
    /* Con số là kết quả của lượt đánh nên luôn hiện, kể cả khi tắt hiệu ứng hoặc giảm chuyển động:
       lúc đó số đứng yên tại chỗ rồi biến mất thay vì bay lên. */
    if (still) el.classList.add('static');
    const entry = { lane, handle: null };
    entry.handle = transient(p.host, el, still ? 1100 : ttl, () => true, () => active.delete(entry));
    if (!entry.handle) return null;
    active.add(entry);
    /* Đo bề rộng chưa transform để số bật lên và trôi vẫn nằm trong sân. */
    const width = p.host.getBoundingClientRect().width;
    if (isDamage) {
      const budget = Math.max(64, (width - 56) / 1.34);
      const naturalWidth = el.offsetWidth || 120;
      if (naturalWidth > budget) {
        const fontSize = parseFloat(root.getComputedStyle?.(el)?.fontSize) || 32;
        el.style.fontSize = Math.max(14, fontSize * budget / naturalWidth) + 'px';
      }
      el.style.setProperty('--fd-max-width', budget + 'px');
    }
    const gutter = Math.min(width / 2, (el.offsetWidth || 120) * .67 + 30);
    const center = Math.max(gutter, Math.min(width - gutter, p.x));
    el.style.left = Math.max(gutter, Math.min(width - gutter,
      center + spread * (root.innerWidth < 600 ? 30 : 42))) + 'px';
    return el;
  }

  function cultivationGain(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    floatNumber(amount, 'hero', 'qi', {
      label: 'linh khí', ttl: 1600, className: 'cultivation-gain',
      enabled: () => UI.s().settings.cultivationEffects !== false
    });
  }

  function clear(host) {
    const el = hostOf(host);
    if (!el) return;
    [...running].forEach(h => { if (el.contains(h.el)) h.stop(); });
  }

  function clearAll() { [...running].forEach(h => h.stop()); }

  function screenFlash(cls = 'flash-gold', ms = 520) {
    const el = document.createElement('div');
    el.className = 'vfx-flash ' + cls;
    el.style.animationDuration = ms + 'ms';
    transient(hostOf(UI.tribulation?.pageOpen ? '#tribStage' : '#scene'), el, ms);
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) clearAll(); });

  /* Atlas số chỉ được nạp ở lần dùng floatNumber đầu tiên; đã có chữ dự phòng khi ảnh chưa sẵn sàng. */

  UI.vfx = {
    play, at, stage, trib, tribStage, hero, effect, ring, burst, float, floatNumber, cultivationGain, clear, clearAll, screenFlash, effectsEnabled, position,
    preload: (kind, variant) => A.preloadVfx(kind, variant)
  };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
