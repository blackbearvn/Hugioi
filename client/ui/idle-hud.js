import UI from './core.js';
/* HƯ GIỚI · LỚP GIAO DIỆN IDLE
 * Thanh tài nguyên có số chạy, thanh tu vi và nút đột phá đại cảnh giới,
 * hiệu ứng AFK, chấm thông báo trên tab, hiệu ứng tự động đột phá và đếm số cho popup bế quan.
 * Chỉ đọc trạng thái từ HU_UI; mọi thay đổi game đi qua data-act như các màn khác. */
(function (root) {
  'use strict';
  const H = root.HU_GAME, A = root.HU_ASSETS;
  if (!UI || !H || !A || !UI.kit) return;
  const F = H.F;
  const { $, esc, clamp, num, money, moneyNumber, moneyHTML, pct, duration } = UI.kit;

  const state = { built: false, prev: null, stone: 0, shown: { stone: null, dao: null }, tweens: new Map(), coinTier: '' };

  const session = () => { try { return UI.s && UI.s().created ? UI.s() : null; } catch { return null; } };
  const game = () => { try { return UI.g(); } catch { return null; } };
  // MediaQueryList không thay đổi giữa các khung hình; matches vẫn phản ánh
  // thay đổi thiết lập hệ thống mà không phải tạo mới mỗi 500 ms.
  const motionQuery = typeof root.matchMedia === 'function'
    ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reducedMotion = s => {
    const mode = s.settings && s.settings.motionMode;
    return mode === 'reduced' || (mode !== 'full' && !!motionQuery?.matches);
  };
  const dotButtons = new Map();
  function textIfChanged(element, value) {
    if (element && element.textContent !== value) element.textContent = value;
  }
  const fxOn = s => !document.hidden && !reducedMotion(s) && s.settings.cultivationEffects !== false && (!UI.vfx || UI.vfx.effectsEnabled());

  /* ---------- Dựng DOM một lần ---------- */
  function mk(tag, cls, html) { const el = document.createElement(tag); if (cls) el.className = cls; if (html != null) el.innerHTML = html; return el; }

  function build() {
    if (state.built) return true;
    const scene = $('scene'), hud = scene && scene.querySelector('.stage-hud');
    if (!scene || !hud || !$('playerRealm')) return false;

    hud.append(mk('div', 'idle-chips', `
      <div class="idle-chip stone" id="chipStone"><span class="chip-ico" id="chipStoneIco" aria-hidden="true"></span><span class="chip-balance"><b id="chipStoneVal">0</b></span></div>
      <div class="idle-chip dao" id="chipDao" title="Thiên Tinh"><span class="chip-ico" aria-hidden="true">✧</span><b id="chipDaoVal">0</b></div>`));
    hud.querySelector('.idle-chips').id = 'idleChips';

    const deck = mk('div', 'idle-deck', `
      <button type="button" class="peak-cta" id="peakCta" data-act="break" hidden></button>`);
    deck.id = 'idleDeck';
    const bottom = scene.querySelector('.scene-bottom');
    scene.insertBefore(deck, bottom || null);

    const pips = mk('div', 'stage-pips', '');
    pips.id = 'stagePips';
    $('playerRoot').before(pips);

    if (typeof root.ResizeObserver === 'function') {
      new root.ResizeObserver(() => { $('stage')?.style.setProperty('--deck-h', Math.round(deck.offsetHeight) + 'px'); }).observe(deck);
    }
    const qt = mk('aside', 'quest-tracker', ''); qt.id = 'questTracker'; qt.hidden = true; qt.setAttribute('aria-label', 'Nhiệm vụ');
    scene.append(qt);
    qt.addEventListener('click', e => {
      const tabBtn = e.target.closest('[data-qt-tab]'), fold = e.target.closest('[data-qt-fold]');
      if (!tabBtn && !fold) return;
      e.stopPropagation();
      if (tabBtn) { tracker.tab = tabBtn.dataset.qtTab; tracker.folded = false; } else tracker.folded = !tracker.folded;
      try { root.localStorage.setItem('huTrackerTab', tracker.tab); root.localStorage.setItem('huTrackerFolded', tracker.folded ? '1' : '0'); } catch { /* bỏ qua */ }
      tracker.sig = ''; const s = session(), g = game(); if (s && g) renderTracker(s, g);
    });
    state.built = true;
    return true;
  }

  /* ---------- Số chạy ---------- */
  function tween(key, target, render) {
    const cur = state.shown[key];
    if (cur == null) { state.shown[key] = target; render(target); return; }
    if (cur === target && !state.tweens.has(key)) return;
    const prev = state.tweens.get(key);
    if (prev && prev.to === target) return;
    const from = cur, start = performance.now(), dur = Math.min(700, 250 + Math.abs(target - from) / Math.max(1, Math.abs(target)) * 450);
    const entry = { to: target };
    state.tweens.set(key, entry);
    const step = now => {
      if (state.tweens.get(key) !== entry) return;
      const t = clamp((now - start) / dur, 0, 1), eased = 1 - Math.pow(1 - t, 3);
      const v = t >= 1 ? target : from + (target - from) * eased;
      state.shown[key] = v;
      render(v);
      if (t < 1) requestAnimationFrame(step); else state.tweens.delete(key);
    };
    requestAnimationFrame(step);
  }

  function updateChips(s) {
    const val = $('chipStoneVal'), ico = $('chipStoneIco');
    if (!val) return;
    const coin = F.currency(s.realm), changed = coin.icon !== state.coinTier || state.prev?.created !== s.created;
    if (changed) {
      state.coinTier = coin.icon;
      state.tweens.delete('stone'); state.shown.stone = null;
      ico.innerHTML = `<img src="${esc(A.moneyIcon(coin.icon))}" alt="" decoding="async">`;
    }
    const gain = s.stone - state.stone;
    if (!changed && state.prev && gain / coin.value >= .01 && state.stone !== 0) {
      const chip = $('chipStone'), tag = mk('span', 'chip-gain', '+' + moneyNumber(gain, s.realm));
      chip.append(tag); setTimeout(() => tag.remove(), 1400);
      chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
    }
    state.stone = s.stone;
    tween('stone', s.stone, v => {
      val.textContent = moneyNumber(Math.max(0, v), s.realm);
    });
    const stoneText = money(s.stone, s.realm, false);
    const stoneChip = $('chipStone');
    const stoneLabel = stoneText;
    if (stoneChip.getAttribute('aria-label') !== stoneLabel)
      stoneChip.setAttribute('aria-label', stoneLabel);
    const stoneTitle = coin.world + ' · ' + stoneText;
    if (stoneChip.title !== stoneTitle) stoneChip.title = stoneTitle;
    const thienTinh = UI.session.pavilion?.balance || 0;
    const daoChip = $('chipDao');
    const daoText = thienTinh.toLocaleString('vi-VN');
    const daoLabel = 'Thiên Tinh ' + daoText;
    if (daoChip.getAttribute('aria-label') !== daoLabel)
      daoChip.setAttribute('aria-label', daoLabel);
    if (daoChip.title !== daoLabel) daoChip.title = daoLabel;
    tween('dao', thienTinh, v => { textIfChanged($('chipDaoVal'), Math.round(v).toLocaleString('vi-VN')); });
  }

  /* ---------- Dải tầng, nút đột phá đại cảnh giới (tu vi xem ở bảng trạng thái) ---------- */
  function updateProgress(s, g) {
    const need = g.need(), p = clamp(s.qi / need * 100, 0, 100), full = p >= 100 - 1e-9;
    const peak = g.isPeakStage(), total = g.stageMax();
    const pShown = clamp(UI.session.displayQi() / need * 100, 0, 100);
    $('stage')?.style.setProperty('--qi-p', String((pShown / 100).toFixed(3)));

    const cta = $('peakCta'), ready = !s.completed && peak && full && !root.HU_COMMANDS?.activityConflict(s, 'breakthrough');
    if (cta.hidden === ready) cta.hidden = !ready;
    if (ready) {
      const next = H.nextRealmName(s.realm, s.path);
      const html = `Đột phá đại cảnh giới<small>${esc(H.realmName(s.realm, s.path))} → ${esc(next)}, xác suất ${pct(g.chance())}</small>`;
      if (cta.dataset.html !== html) { cta.dataset.html = html; cta.innerHTML = html; }
    }

    const pips = $('stagePips'), key = s.realm + ':' + s.stage + ':' + total;
    if (pips && pips.dataset.key !== key) {
      pips.dataset.key = key;
      pips.setAttribute('aria-label', (s.path === 'the' ? 'Tiểu cảnh ' : 'Tầng ') + s.stage + ' trên ' + total);
      pips.innerHTML = Array.from({ length: total }, (_, i) => {
        const n = i + 1, cls = [n < s.stage ? 'done' : n === s.stage ? 'now' : '', n === total ? 'peak' : ''].filter(Boolean).join(' ');
        return `<i class="${cls}"></i>`;
      }).join('');
    }
  }

  /* ---------- Chấm thông báo trên tab ---------- */
  function dot(id, on) {
    let btn = dotButtons.get(id);
    if (!btn || !btn.isConnected) {
      btn = document.querySelector('#menu [data-window="' + id + '"]');
      if (!btn) { dotButtons.delete(id); return; }
      dotButtons.set(id, btn);
    }
    let el = btn.querySelector('.badge.dot');
    if (on && !el) { el = mk('em', 'badge dot'); btn.append(el); }
    if (el) el.hidden = !on;
  }

  /* ---------- Bảng nhiệm vụ trên màn chơi chính (cốt truyện / việc khác) ---------- */
  const tracker = { tab: 'story', folded: false, sig: '' };
  try { tracker.folded = root.localStorage.getItem('huTrackerFolded') === '1'; const v = root.localStorage.getItem('huTrackerTab'); if (v === 'story' || v === 'other') tracker.tab = v; } catch { /* bỏ qua */ }
  const TRACK_MAX = 4;

  function storyRows(s) {
    const chain = H.QUEST_CHAIN, out = [];
    if (!chain) return out;
    for (const id of Object.keys(chain.QUESTS)) {
      const q = chain.QUESTS[id], st = H.chainStatus(s, id);
      if (st !== 'ready' && st !== 'active') continue;
      out.push({ id, q, st, kind: q.kind });
    }
    const rank = r => (r.kind === 'main' ? 0 : 1) * 10 + (r.st === 'active' ? 0 : 1);
    out.sort((a, b) => rank(a) - rank(b) || a.q.order - b.q.order);
    return out.slice(0, TRACK_MAX).map(r => ({
      title: r.q.name, sub: (r.q.zone !== s.zone ? 'Đến ' + (H.ZONES[r.q.zone]?.name || 'vùng khác') + ' · ' : '') + (r.q.summary || ''),
      right: r.st === 'active' ? 'Đang dở' : 'Làm ngay', hot: r.st === 'active', go: 'quests:story'
    }));
  }

  function otherRows(s, g) {
    const rows = [];
    const novice = g.noviceQuestInfo?.();
    if (novice?.quest) rows.push({ title: novice.quest.name, sub: novice.quest.goal, right: novice.ready ? 'Nhận' : (novice.index + 1) + '/' + H.NOVICE_QUESTS.length, hot: !!novice.ready, go: 'quests' });
    for (const [id, name, max] of (UI.data?.QUESTS || [])) {
      if (s.claimed.includes(id)) continue;
      const have = Math.min(max, s.progress[id] || 0);
      rows.push({ title: name, sub: '', right: num(have) + '/' + num(max), hot: have >= max, go: 'quests' });
    }
    rows.sort((a, b) => b.hot - a.hot);
    return rows.slice(0, TRACK_MAX);
  }

  function renderTracker(s, g) {
    const box = $('questTracker');
    if (!box) return;
    const story = storyRows(s), other = otherRows(s, g);
    if (!story.length && !other.length) { box.hidden = true; return; }
    if (tracker.tab === 'story' && !story.length) tracker.tab = 'other';
    const rows = tracker.tab === 'story' ? story : other;
    const sig = [tracker.tab, tracker.folded, story.length, other.length, rows.map(r => r.title + r.right + r.sub).join('|')].join('~');
    box.hidden = false;
    if (sig === tracker.sig) return;
    tracker.sig = sig;
    box.classList.toggle('folded', tracker.folded);
    const tab = (id, label, n) => `<button type="button" class="qt-tab${tracker.tab === id ? ' on' : ''}" data-qt-tab="${id}" aria-pressed="${tracker.tab === id}">${label}${n ? `<i>${n}</i>` : ''}</button>`;
    box.innerHTML = `<div class="qt-tabs" role="group" aria-label="Loại nhiệm vụ">${tab('story', 'Cốt truyện', story.length)}${tab('other', 'Việc khác', other.length)}<button type="button" class="qt-fold" data-qt-fold aria-label="${tracker.folded ? 'Mở bảng nhiệm vụ' : 'Thu bảng nhiệm vụ'}">${tracker.folded ? '›' : '‹'}</button></div>` +
      `<ul class="qt-list">${rows.length ? rows.map(r => `<li><button type="button" class="qt-row${r.hot ? ' hot' : ''}" data-go="${esc(r.go)}"><span class="qt-main"><b>${esc(r.title)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span><em>${esc(r.right)}</em></button></li>`).join('') : '<li class="qt-empty">Không có việc nào.</li>'}</ul>`;
  }

  function updateDots(s, g) {
    const quests = (UI.data && UI.data.QUESTS) || [];
    const claimable = quests.some(q => !s.claimed.includes(q[0]) && s.progress[q[0]] >= q[2]);
    dot('world', claimable);
    dot('idle', !s.completed && g.isPeakStage() && s.qi >= g.need());
    const now = UI.session.serverNow();
    dot('craft', s.garden.some(p => !p.wilt && p.end <= now) || s.craftQueue.some(j => j.end <= now));
  }

  /* ---------- Tự động đột phá + hiệu ứng ---------- */
  function onAutoStage(s, g, ups) {
    const label = g.realmLabel();
    const xp = document.querySelector('#status .status-progress');
    if (xp) { xp.classList.remove('stage-up'); void xp.offsetWidth; xp.classList.add('stage-up'); }
    if ($('modalLayer') && !$('modalLayer').hidden) return;
    UI.toast('Tự động đột phá: ' + label + '.', { type: 'success', title: ups > 1 ? 'Đột phá +' + ups + ' tầng' : 'Đột phá' });
    if (UI.vfx && fxOn(s)) {
      UI.vfx.effect('break');
      UI.vfx.ring('hero', '#f2d679');
      UI.vfx.float(ups > 1 ? '+' + ups + ' tầng!' : 'Đột phá!', 'hero', 'won');
    }
  }

  /* ---------- Cầu linh khí bay vào thanh tu vi ở bảng trạng thái ---------- */
  function orbs(s) {
    if (document.body.classList.contains('ambient-low-fx')) return;
    const scene = $('scene'), hero = $('heroSprite'), target = $('topQiFill');
    if (!scene || !hero || !target || !fxOn(s) || s.auto || $('game').dataset.stage !== 'idle') return;
    if (UI.tribulation && UI.tribulation.pageOpen) return;
    const sr = scene.getBoundingClientRect(), hr = hero.getBoundingClientRect(), tr = target.parentElement.getBoundingClientRect();
    if (!hr.width || !tr.width) return;
    const sx = hr.left + hr.width / 2 - sr.left, sy = hr.top + hr.height * .45 - sr.top;
    const tx = tr.left + Math.max(10, tr.width * clamp(s.qi / Math.max(1, UI.g().need()), 0, 1)) - sr.left - sx;
    const ty = tr.top + tr.height / 2 - sr.top - sy;
    for (let i = 0; i < 2; i++) {
      const o = mk('span', 'qi-orb');
      o.style.cssText = `left:${sx + (Math.random() * 40 - 20)}px;top:${sy + (Math.random() * 30 - 15)}px;--tx:${tx}px;--ty:${ty}px;--t:${(0.9 + Math.random() * .5).toFixed(2)}s;animation-delay:${i * 180}ms`;
      scene.append(o);
      setTimeout(() => o.remove(), 2000);
    }
  }

  /* ---------- Vòng cập nhật ---------- */
  function update() {
    const s = session(), g = game();
    if (!s || !g || typeof g.isPeakStage !== 'function') return;
    if (!build()) return;
    updateChips(s);
    updateProgress(s, g);
    updateDots(s, g);
    renderTracker(s, g);
    const prev = state.prev;
    if (prev && prev.created === s.created && s.realm === prev.realm && s.stage > prev.stage) onAutoStage(s, g, s.stage - prev.stage);
    state.prev = { created: s.created, realm: s.realm, stage: s.stage };
    const lowMotion = reducedMotion(s);
    $('stage')?.classList.toggle('low-fx', lowMotion);
    $('scene')?.classList.toggle('low-fx', lowMotion || s.settings.cultivationEffects === false);
  }

  /* ---------- Đếm số cho popup (phần tử [data-countup]) ---------- */
  function countUp(container) {
    (container || document).querySelectorAll('[data-countup]').forEach(el => {
      const to = Number(el.dataset.countup) || 0, fmt = el.dataset.fmt || 'num', sign = to < 0 ? '−' : '+', abs = Math.abs(to);
      const show = v => {
        if (fmt === 'money') el.innerHTML = sign + moneyHTML(v);
        else el.textContent = sign + num(Math.round(v));
      };
      const s = session();
      if (!s || reducedMotion(s) || abs === 0) { show(abs); return; }
      const start = performance.now(), dur = 1100;
      const step = now => { const t = clamp((now - start) / dur, 0, 1); show(abs * (1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  UI.idle = { update, countUp, orbs: () => { const s = session(); if (s) orbs(s); } };
  setInterval(() => { if (document.hidden) return; try { update(); } catch (e) { console.warn('Hư Giới · idle-hud:', e.message); } }, 500);
  setInterval(() => { if (document.hidden) return; try { UI.idle.orbs(); } catch (e) { /* hiệu ứng không được làm hỏng game */ } }, 1100);
})(typeof window !== 'undefined' ? window : globalThis);
export {};
