import UI from './core.js';
/* HƯ GIỚI · SỰ KIỆN ĐẦU VÀO
 * Tách từ shell.js: bộ lắng nghe click, phím, thay đổi kích thước, cuộn... của cả ứng dụng.
 * Nạp SAU shell.js vì cần UI.go, UI.refresh, UI.run, UI.safe do shell.js cài. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const { $ } = UI.kit;
  const store = UI.store;
  const { wins } = UI;
  const { closeModal } = UI;
  const { closeMoreMenu, toggleMoreMenu, positionMoreMenu, togglePageNav, closePageNav, toggleTabbar, closeTabbar, toggleMenu } = UI.menu;
  const { updateChrome, updateStage } = UI.chrome;
  const { showItemTip, hideItemTip, scheduleTipHide, cancelTipHide } = UI.itemTip;
  const trib = new Proxy({}, { get: (_, key) => (UI.tribulation || { active: false, pageOpen: false, layoutScene() {} })[key], set: (_, key, v) => { if (UI.tribulation) UI.tribulation[key] = v; return true; } });
  const go = (...a) => UI.go(...a);
  const safe = (...a) => UI.safe(...a);
  const run = (...a) => UI.run(...a);
  const refresh = (...a) => UI.refresh(...a);
  const resetFilters = (...a) => UI.resetFilters(...a);
  const applyLayout = (...a) => UI.applyLayout(...a);

  document.addEventListener('click', e => {
    if (e.target.classList.contains('modal-shade')) { closeModal(); return; }
    if (!$('modalLayer').hidden && !e.target.closest('#modalLayer, #toast')) return;
    if (UI.itemTip.isPinned() && !e.target.closest('#itemTip, [data-act="manualTip"]')) hideItemTip();
    const moreToggle = e.target.closest('#moreMenuBtn');
    if (moreToggle && UI.s().created) { e.preventDefault(); toggleMoreMenu(); return; }
    const moreGo = e.target.closest('#moreMenu [data-more-go]');
    if (moreGo && UI.s().created) {
      e.preventDefault();
      const target = moreGo.dataset.moreGo;
      closeMoreMenu();
      safe(() => { store.catchUp(); go(target); });
      return;
    }
    if (!$('moreMenu')?.hidden && !e.target.closest('#moreMenu, #moreMenuBtn')) closeMoreMenu();
    const pageNavBtn = e.target.closest('.page-nav-toggle');
    if (pageNavBtn) { e.preventDefault(); togglePageNav(pageNavBtn.closest('.page-nav')); return; }
    if (!e.target.closest('.page-nav')) closePageNav();
    const tabbarBtn = e.target.closest('.tabbar-toggle');
    if (tabbarBtn) { e.preventDefault(); toggleTabbar(tabbarBtn.closest('.tabbar')); return; }
    if (!e.target.closest('.tabbar')) closeTabbar();
    if (e.target.closest('#menuToggle')) { e.preventDefault(); toggleMenu(); return; }
    const pageBtn = e.target.closest('[data-open-page]');
    if (pageBtn && UI.s().created) {
      closePageNav();
      safe(() => { store.catchUp(); if (trib.pageOpen) trib.closePage(); go(pageBtn.dataset.openPage); });
      return;
    }
    const winBtn = e.target.closest('[data-window]');
    if (winBtn && !winBtn.closest('.win') && UI.s().created) {
      safe(() => {
        store.catchUp();
        if (winBtn.dataset.window === 'combat') {
          // Giống các tab khác: bấm lần nữa để đóng, kể cả khi chuyến đi còn giờ.
          if (wins.has('combat')) wins.close('combat');
          else go('combat');
        } else if (winBtn.dataset.window === 'tribulation') {
          if (trib.pageOpen) trib.close();
          else go('tribulation');
        } else if (winBtn.dataset.window === 'idle' && winBtn.closest('#menu')) {
          go('idle');
        } else {
          if (trib.pageOpen) trib.closePage();
          go(winBtn.dataset.window);
        }
      });
      return;
    }
    const nav = e.target.closest('[data-go]');
    if (nav && UI.s().created) { safe(() => { if (!$('modalLayer').hidden && nav.closest('#modalLayer')) closeModal(); store.catchUp(); go(nav.dataset.go); }); return; }
    const tab = e.target.closest('[data-tab]');
    if (tab) {
      closeTabbar();
      UI.tabState[UI.current] = tab.dataset.tab;
      resetFilters();
      refresh();
      return;
    }
    const manual = e.target.closest('[data-act="manualTip"]');
    if (manual) { safe(() => run('manualTip', manual)); return; }
    const select = e.target.closest('[data-select]');
    if (select?.dataset.popup !== undefined) { safe(() => run('itemPop', select)); return; }
    if (select) { UI.view.selected = select.dataset.select; refresh(); return; }
    const b = e.target.closest('[data-act]');
    if (b) safe(() => run(b.dataset.act, b));
  });

  document.addEventListener('change', e => {
    if (store.locked || trib.active) return;
    if (['categoryFilter', 'qualityFilter'].includes(e.target.id)) safe(() => run('search', { dataset: {} }));
  });

  /* Chuyển tiêu điểm ra ngoài bằng Tab cũng đóng dropdown điều hướng. */
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.page-nav')) closePageNav();
    if (!e.target.closest('.tabbar')) closeTabbar();
  });

  document.addEventListener('keydown', e => {
    if (e.defaultPrevented) return;
    if (UI.intro?.active) return;
    const tip = $('itemTip');
    if (tip && !tip.hidden && e.key === 'Escape') {
      e.preventDefault();
      hideItemTip({ focus: true });
      return;
    }
    if (tip && !tip.hidden && ['PageDown', 'PageUp'].includes(e.key) && e.target.closest('.inventory-cell[data-select]')) {
      e.preventDefault();
      tip.scrollTop += (e.key === 'PageDown' ? 1 : -1) * tip.clientHeight * .8;
      return;
    }
    if (e.key === 'Tab' && !$('modalLayer').hidden) {
      const els = [...$('modalLayer').querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]')].filter(x => x.offsetParent !== null);
      const first = els[0], last = els.at(-1);
      if (!first) { e.preventDefault(); $('modalLayer').querySelector('.game-modal').focus(); }
      else if (!$('modalLayer').contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      return;
    }
    if (e.key === 'Escape' && $('modalLayer').hidden && closePageNav({ focus: true })) {
      e.preventDefault();
      return;
    }
    if (trib.pageOpen) {
      if (e.key === 'Escape') {
        if (!$('modalLayer').hidden) closeModal();
        else if ($('tribDetails').open) { e.preventDefault(); $('tribDetails').open = false; $('tribDetails').querySelector('summary').focus(); }
        else if (trib.phase !== 'running') { e.preventDefault(); trib.close(); }
      }
      return;
    }
    if (trib.active) return;
    if (e.key === 'Escape') {
      if (!$('modalLayer').hidden) closeModal();
      else if (!$('moreMenu')?.hidden) closeMoreMenu({ focus: true });
      else if (closePageNav({ focus: true })) { /* đã đóng dropdown điều hướng */ }
      else if (closeTabbar({ focus: true })) { /* đã đóng dropdown tab phụ */ }
      else if (wins.topId()) wins.close(wins.topId());
      return;
    }
    if (e.target.id === 'itemSearch' && e.key === 'Enter') { e.preventDefault(); safe(() => run('search', { dataset: {} })); return; }
    if (!store.ready || !UI.s().created || !$('modalLayer').hidden || ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName) || e.ctrlKey || e.altKey || e.metaKey) return;
    const key = e.key.toLowerCase();
    if (['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].includes(key)) {
      /* Phím 1–0: kỹ năng rồi tới pháp bảo, theo thứ tự trên thanh chiêu. */
      const battle = UI.s().exploration?.active?.battle;
      if (battle?.state === 'active' && UI.actions?.battleAct) {
        const btn = document.querySelector(`.battle-panel .battle-skill[aria-keyshortcuts="${key}"]`);
        if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
      }
      return;
    }
    if (key === 'enter') {
      const battle = UI.s().exploration?.active?.battle;
      if (battle && ['won', 'fled'].includes(battle.state) && UI.actions?.battleAct) {
        e.preventDefault();
        run('battleAct', { dataset: { action: 'continue' } });
      }
      return;
    }
    const map = { t: 'idle', l: 'combat', n: 'craft', c: 'character', i: 'character:bag', m: 'world' };
    if (map[key]) safe(() => go(map[key]));
  });

  if (typeof root.addEventListener === 'function') {
    root.addEventListener('hashchange', () => {
      if (!store.ready || !UI.s().created) return;
      closeMoreMenu();
      hideItemTip();
      if (['running', 'settling'].includes(trib.phase)) {
        try { root.history.replaceState(null, '', '#tribulation'); } catch { /* file:// cũ */ }
        return;
      }
      const [id, tab] = String(root.location.hash || '#idle').replace(/^#\/?/, '').split('/');
      if (!UI.release.allowed(id + (tab ? ':' + tab : ''))) { go('idle'); return; }
      if (id === 'world' && ['sect','dungeons'].includes(tab)) { go('world:' + tab, { silent: true }); return; }
      if (!UI.screens[id]) return;
      if (id === 'tribulation') { trib.openPage(); return; }
      if (trib.pageOpen) trib.closePage();
      if (tab) UI.tabState[id] = tab;
      if (id === 'idle') wins.closeAll();
      else if (id === 'combat') { go('combat'); return; }
      else wins.open(id);
      updateChrome();
      updateStage();
    });
    root.addEventListener('resize', () => { hideItemTip(); applyLayout(); positionMoreMenu(); trib.layoutScene(); });
    root.addEventListener('orientationchange', () => { hideItemTip(); applyLayout(); positionMoreMenu(); trib.layoutScene(); });
  }
  if (root.visualViewport) {
    root.visualViewport.addEventListener('resize', () => wins.fitChatToVisualViewport());
    root.visualViewport.addEventListener('scroll', () => wins.fitChatToVisualViewport());
    document.addEventListener('focusin', () => wins.fitChatToVisualViewport());
    document.addEventListener('focusout', () => root.requestAnimationFrame(() => wins.fitChatToVisualViewport()));
  }

  document.addEventListener('pointerover', e => {
    if (e.target.closest('#itemTip')) { cancelTipHide(); return; }
    const cell = e.target.closest('.inventory-cell[data-select]');
    /* Chạm trên điện thoại sẽ mở thẳng cửa sổ chi tiết, không hiện tooltip kẹt trên màn hình. */
    if (cell && e.pointerType !== 'touch') showItemTip(cell);
  });
  document.addEventListener('pointerout', e => {
    const cell = e.target.closest('.inventory-cell[data-select]');
    const tip = e.target.closest('#itemTip');
    if (cell && !cell.contains(e.relatedTarget) || tip && !tip.contains(e.relatedTarget)) scheduleTipHide();
  });
  document.addEventListener('focusin', e => {
    const cell = e.target.closest('.inventory-cell[data-select]');
    if (cell && e.target.matches?.(':focus-visible')) showItemTip(cell);
  });
  document.addEventListener('focusout', e => {
    const cell = e.target.closest('.inventory-cell[data-select]');
    if (cell && !cell.contains(e.relatedTarget)) hideItemTip();
  });
  document.addEventListener('scroll', e => {
    if (!e.target.closest?.('#itemTip')) hideItemTip();
  }, true);
export {};
