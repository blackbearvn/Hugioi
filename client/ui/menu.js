import UI from './core.js';
/* HƯ GIỚI · MENU
 * Tách từ shell.js: menu dọc/ngang, nút "Thêm", dropdown chuyển trang và tab phụ.
 * Cài UI.menu = { buildMenu, markMenu, closeMoreMenu, ... } và UI.closeMoreMenu, UI.markMenu. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const { $, $$, esc, clamp } = UI.kit;
  const { wins, WINDOW_ORDER, BADGED } = UI;
  const bottomNavigationQuery = root.matchMedia?.('(max-width:899px), (max-width:1100px) and (max-height:560px) and (pointer:coarse)');

  function isBottomNavigation() {
    return bottomNavigationQuery ? bottomNavigationQuery.matches : root.innerWidth < 900;
  }

  function syncNavigationLayout() {
    const game = $('game'), menu = $('menu');
    if (!game || !menu) return;
    const mode = isBottomNavigation() ? 'bottom' : 'grid';
    if (game.dataset.navigation !== mode) {
      delete menu.dataset.current;
      closeMoreMenu();
    }
    game.dataset.navigation = mode;
    document.body.dataset.navigation = mode;
    document.body.dataset.menu = game.dataset.menu || 'open';
    closePageNav();
    markMenu();
  }
  const trib = new Proxy({}, { get: (_, key) => (UI.tribulation || { layoutScene() {} })[key] });

  function buildMenu() {
    const menu = $('menu');
    if (!menu) return;
    menu.innerHTML = '<button type="button" id="menuToggle" class="menu-toggle" aria-controls="menu" aria-expanded="true" aria-label="Thu gọn danh mục" title="Thu gọn danh mục">' + UI.kit.icon('☰') + '<span>Danh mục</span></button>' + [...WINDOW_ORDER, 'settings'].map(id => {
      const def = UI.screens[id];
      if (!def) return '';
      const icon = UI.kit.icon(def.icon);
      const badge = BADGED.includes(id) ? '<em class="badge' + (id === 'tribulation' ? ' hot' : '') + '" data-badge="' + id + '" hidden></em>' : '';
      return '<button type="button" data-window="' + id + '" title="' + esc(def.label) + '" aria-label="' + esc(def.label) + '" aria-pressed="false">' + icon + '<span>' + esc(def.label) + '</span>' + badge + '</button>';
    }).join('') +
      '<button type="button" id="moreMenuBtn" class="menu-more" title="Thêm" aria-label="Thêm" aria-haspopup="true" aria-expanded="false" aria-controls="moreMenu">' + UI.kit.icon('⋯') + '<span>Thêm</span></button>';
    buildPageNavigation();
    syncNavigationLayout();
    applyMenuState(false);
    menu.addEventListener('scroll', updateMenuOverflow, { passive: true });
    root.addEventListener('resize', syncNavigationLayout);
    root.addEventListener('resize', updateMenuOverflow);
    bottomNavigationQuery?.addEventListener?.('change', syncNavigationLayout);
    markMenu();
  }

  /* Menu thu gọn/mở bằng icon ☰; nhớ lựa chọn theo trình duyệt. */
  function menuCollapsed() {
    try { return localStorage.getItem('huGioiMenuCollapsed') === '1'; } catch { return false; }
  }
  function applyMenuState(collapsed) {
    const game = $('game'), toggle = $('menuToggle');
    if (!game) return;
    if (collapsed === false && toggle && !toggle.dataset.init) { collapsed = menuCollapsed(); toggle.dataset.init = '1'; }
    game.dataset.menu = collapsed ? 'collapsed' : 'open';
    document.body.dataset.menu = game.dataset.menu;
    if (toggle) {
      const label = collapsed ? 'Mở danh mục' : 'Thu gọn danh mục';
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.querySelector('.hu-game-icon').className = UI.kit.iconClass(collapsed ? '▸' : '☰');
    }
  }
  function toggleMenu() {
    const collapsed = $('game').dataset.menu !== 'collapsed';
    closeMoreMenu();
    applyMenuState(collapsed);
    try { localStorage.setItem('huGioiMenuCollapsed', collapsed ? '1' : '0'); } catch { /* bỏ qua */ }
    requestAnimationFrame(() => { wins.fit(); trib.layoutScene(); });
  }

  /* Menu ngang: chỉ hiện vệt mờ ở mép khi còn mục chưa nhìn thấy.
     Mục đang mở luôn được cuộn vào giữa nếu người chơi chuyển trang. */
  function updateMenuOverflow() {
    const menu = $('menu'), game = $('game');
    if (!menu || !isBottomNavigation() || game?.dataset.menu === 'collapsed') return;
    menu.dataset.moreLeft = String(menu.scrollLeft > 2);
    menu.dataset.moreRight = String(menu.scrollLeft + menu.clientWidth < menu.scrollWidth - 2);
  }
  function keepSelectedMenuVisible() {
    const menu = $('menu'), game = $('game');
    if (!menu || !isBottomNavigation() || game?.dataset.menu === 'collapsed') return;
    const active = menu.querySelector('button.on');
    const selected = active?.dataset.window || active?.id || '';
    if (active && menu.dataset.current !== selected) {
      menu.dataset.current = selected;
      const left = active.offsetLeft;
      menu.scrollTo({ left: Math.max(0, left + active.offsetWidth / 2 - menu.clientWidth / 2), behavior: 'auto' });
    }
    updateMenuOverflow();
  }

  function markMenu() {
    $('game')?.classList.toggle('page-open', [...wins.map.keys()].some(id => id !== 'chat'));
    const current = UI.current || 'idle';
    const active = current === 'sect' && UI.tabState.sect === 'exploration' ? 'combat' : current;
    const locked = ['running', 'settling'].includes(trib.phase) ||
      UI.craftPage?.navigationLocked?.() || UI.forgePage?.navigationLocked?.();
    syncPageNavigation(active, locked);
    const menu = $('menu');
    if (menu) {
      menu.inert = !!locked;
      menu.classList.toggle('is-locked', !!locked);
      if (locked) menu.setAttribute('aria-disabled', 'true');
      else menu.removeAttribute('aria-disabled');
    }
    $$('#menu [data-window]').forEach(b => {
      const on = !trib.pageOpen && b.dataset.window === active;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    const moreBtn = $('moreMenuBtn');
    if (moreBtn) {
      const on = !trib.pageOpen && ['relations', 'more', 'meta', 'ranking', 'quests'].includes(current);
      moreBtn.classList.toggle('on', on);
      moreBtn.setAttribute('aria-pressed', String(on));
    }
    root.requestAnimationFrame(keepSelectedMenuVisible);
  }

  function closeMoreMenu({ focus = false } = {}) {
    const menu = $('moreMenu'), trigger = $('moreMenuBtn');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    trigger?.setAttribute('aria-expanded', 'false');
    if (focus) try { trigger?.focus({ preventScroll: true }); } catch { /* bỏ qua */ }
  }

  function positionMoreMenu() {
    const menu = $('moreMenu'), trigger = $('moreMenuBtn');
    if (!menu || menu.hidden || !trigger) return;
    const r = trigger.getBoundingClientRect();
    const W = root.innerWidth || document.documentElement.clientWidth || 1280;
    const H = root.innerHeight || document.documentElement.clientHeight || 800;
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    const bottom = isBottomNavigation();
    let left, top;
    if (bottom) {
      left = clamp(r.left + r.width / 2 - mw / 2, 8, W - mw - 8);
      top = r.top - mh - 8;
      if (top < 8) top = Math.min(H - mh - 8, r.bottom + 8);
    } else {
      left = r.left - mw - 10;
      top = clamp(r.top + r.height / 2 - mh / 2, 8, H - mh - 8);
      if (left < 8) left = Math.min(W - mw - 8, r.right + 10);
    }
    menu.style.left = Math.max(8, left) + 'px';
    menu.style.top = Math.max(8, top) + 'px';
  }

  function openMoreMenu() {
    UI.release.syncMoreMenu();
    const menu = $('moreMenu'), trigger = $('moreMenuBtn');
    if (!menu || !trigger) return;
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    positionMoreMenu();
    try { menu.querySelector('button')?.focus({ preventScroll: true }); } catch { /* bỏ qua */ }
  }

  function toggleMoreMenu() {
    const menu = $('moreMenu');
    if (!menu) return;
    menu.hidden ? openMoreMenu() : closeMoreMenu({ focus: true });
  }

  /* Một dropdown desktop dùng chung cả trang thường, bản đồ và phòng riêng.
     Mobile tiếp tục dùng thanh menu đáy; lưới desktop chỉ có ở màn tu luyện. */
  function buildPageNavigation() {
    let nav = $('pageNavigation');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'pageNavigation';
      nav.className = 'page-nav';
      nav.setAttribute('aria-label', 'Chuyển trang');
      $('menu').after(nav);
    }
    nav.hidden = true;
    nav.innerHTML = '<button type="button" class="page-nav-toggle" aria-haspopup="true" aria-expanded="false" aria-controls="pageNavigationMenu">' +
      UI.kit.icon('☰') + '<span class="page-nav-toggle-current"></span><span class="page-nav-toggle-chevron" aria-hidden="true">⌄</span></button>' +
      '<div id="pageNavigationMenu" class="page-nav-menu">' + [...WINDOW_ORDER, 'relations', 'settings', 'more', 'meta'].filter(id => UI.screens[id]).map(id => {
        const def = UI.screens[id];
        return '<button type="button" data-open-page="' + id + '">' + UI.kit.icon(def.icon) + '<span>' + esc(def.label) + '</span></button>';
      }).join('') + '</div>';
  }

  function syncPageNavigation(active, locked) {
    const game = $('game'), nav = $('pageNavigation');
    const page = active !== 'idle' || trib.pageOpen || UI.craftPage?.isOpen?.() || UI.forgePage?.isOpen?.() || UI.battlePage?.isOpen?.();
    const view = page ? 'page' : 'home';
    if (game) game.dataset.view = view;
    document.body.dataset.view = view;
    if (!nav) return;
    const hidden = !page || isBottomNavigation();
    if (hidden || nav.dataset.current !== active || locked) closePageNav();
    nav.hidden = hidden;
    nav.inert = !!locked;
    if (locked) nav.setAttribute('aria-disabled', 'true');
    else nav.removeAttribute('aria-disabled');
    nav.dataset.current = active;
    const label = UI.screens[active]?.label || 'Chuyển trang';
    nav.querySelector('.page-nav-toggle-current').textContent = label;
    nav.querySelector('.page-nav-toggle').setAttribute('aria-label', 'Chuyển trang, đang ở ' + label);
    nav.querySelectorAll('[data-open-page]').forEach(button => {
      const on = button.dataset.openPage === active;
      button.classList.toggle('on', on);
      if (on) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function pageNavToggle() {
    return document.querySelector('#pageNavigation .page-nav-toggle');
  }

  function closePageNav({ focus = false } = {}) {
    const nav = pageNavToggle()?.closest('.page-nav');
    if (!nav?.classList.contains('open')) return false;
    nav.classList.remove('open');
    pageNavToggle()?.setAttribute('aria-expanded', 'false');
    if (focus) try { pageNavToggle()?.focus({ preventScroll: true }); } catch { /* bỏ qua */ }
    return true;
  }

  function togglePageNav(nav) {
    const toggle = nav?.querySelector('.page-nav-toggle');
    if (!nav || !toggle) return;
    if (nav.classList.contains('open')) { closePageNav({ focus: true }); return; }
    closeTabbar();
    nav.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    try {
      const list = nav.querySelector('.page-nav-menu');
      const active = list?.querySelector('.on') || list?.querySelector('button');
      active?.focus({ preventScroll: true });
      if (active && list) {
        const bottom = active.offsetTop + active.offsetHeight;
        if (active.offsetTop < list.scrollTop) list.scrollTop = active.offsetTop;
        else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
      }
    } catch { /* bỏ qua */ }
  }

  function closeTabbar({ focus = false } = {}) {
    const bar = document.querySelector('.win.page .tabbar.open');
    if (!bar) return false;
    bar.classList.remove('open');
    const toggle = bar.querySelector('.tabbar-toggle');
    toggle?.setAttribute('aria-expanded', 'false');
    if (focus) try { toggle?.focus({ preventScroll: true }); } catch { /* bỏ qua */ }
    return true;
  }

  function toggleTabbar(bar) {
    const toggle = bar?.querySelector('.tabbar-toggle');
    if (!bar || !toggle) return;
    if (bar.classList.contains('open')) { closeTabbar({ focus: true }); return; }
    closePageNav();
    bar.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    try {
      (bar.querySelector('.tab.active') || bar.querySelector('.tab'))?.focus({ preventScroll: true });
    } catch { /* bỏ qua */ }
  }

  UI.menu = { buildMenu, menuCollapsed, applyMenuState, toggleMenu, isBottomNavigation, syncNavigationLayout, updateMenuOverflow, keepSelectedMenuVisible, markMenu, closeMoreMenu, positionMoreMenu, openMoreMenu, toggleMoreMenu, pageNavToggle, closePageNav, togglePageNav, closeTabbar, toggleTabbar };
  Object.assign(UI, { closeMoreMenu, markMenu });
export {};
