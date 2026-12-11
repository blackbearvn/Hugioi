import UI from './core.js';
import { pickLayout } from './layout.js';
/* HƯ GIỚI · KHUNG ỨNG DỤNG
 * Điều phối: định tuyến (go/refresh), hành động, vòng lặp 1 giây và vòng lặp hình ảnh.
 * Các khối đã tách: toast-modal.js, scene-fx.js, windows.js, menu.js, chrome.js, item-tip.js (nạp trước tệp này); input-events.js (nạp ngay sau). */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;
  const L = root.HU_LABELS;
  const { $, $$, esc, clamp, num, money, moneyHTML, pct, duration, btn } = UI.kit;
  const store = UI.store;
  const { wins, tabOfDef: tabOf, revealHorizontalItem, WINDOW_ORDER, BADGED } = UI;
  const { buildMenu, menuCollapsed, applyMenuState, toggleMenu, updateMenuOverflow, keepSelectedMenuVisible, markMenu, closeMoreMenu, positionMoreMenu, openMoreMenu, toggleMoreMenu, pageNavToggle, closePageNav, togglePageNav, closeTabbar, toggleTabbar } = UI.menu;
  const { updateChrome, updateStage, heroAttack, explorationCountdown, explorationPose, stageFrame, updateTimers } = UI.chrome;
  const { showItemTip, hideItemTip } = UI.itemTip;
  const { toast, modal, closeModal, isReduced, motionQuery, applySettings, updateSceneEffects } = UI;
  /* Độ kiếp đài nằm ở tribulation-page.js (nạp sau tệp này); chuyển tiếp truy cập tới UI.tribulation. */
  const tribIdle = { active: false, pageOpen: false, phase: 'closed', layoutScene() {}, setReduced() {} };
  const trib = new Proxy({}, { get: (_, key) => (UI.tribulation || tribIdle)[key], set: (_, key, value) => { (UI.tribulation || tribIdle)[key] = value; return true; } });

  let lastFrameTime = 0;
  const stageState = UI.stageState;


  const { buildLog, logFloatState, logState, queueLog, setLogCollapsed, syncLogOwner } = UI.logPanel;

  /* ======================================================================
     ĐỊNH TUYẾN
     ====================================================================== */
  function resetFilters() {
    Object.assign(UI.view, { category: 'Tất cả', query: '', page: 0, quality: 0, selected: '', onlyReady: false });
  }

  /* ======================================================================
     BỐ CỤC THEO TỈ LỆ KHUNG
     ====================================================================== */
  function applyLayout() {
    const el = $('game');
    if (!el) return;
    closePageNav();
    closeTabbar();
    const layout = pickLayout(root.innerWidth || document.documentElement.clientWidth || 0,
      root.innerHeight || document.documentElement.clientHeight || 1);
    document.body.dataset.layout = layout;
    if (el.dataset.layout !== layout) {
      el.dataset.layout = layout;
      wins.relayout();
    } else {
      wins.fit();
    }
  }

  /* ======================================================================
     RENDER / ĐIỀU HƯỚNG
     ====================================================================== */
  function refresh() {
    hideItemTip();
    updateChrome();
    updateStage();
    wins.refreshAll();
    updateTimers();
    if (trib.pageOpen) trib.updatePage();
    UI.battlePage?.sync(true);
    UI.craftPage?.sync();
    UI.tutorial?.update();
  }

  function soft() {
    hideItemTip();
    updateChrome();
    updateStage();
    wins.map.forEach(w => w.def.update?.(tabOf(w.def)));
    updateTimers();
    if (trib.pageOpen) trib.updatePage();
    UI.battlePage?.sync(false);
    UI.craftPage?.sync();
    UI.tutorial?.update();
  }

  function go(target, { silent = false } = {}) {
    if (target === 'combat') target = 'sect:exploration';
    if (target === 'sect:dungeons') target = 'world:map';
    if (target === 'world:sect') target = 'sect:missions';
    if (!UI.release.allowed(target)) return;
    if (target === 'chat') { wins.toggle('chat'); return; }
    if (target === 'world:quests') target = 'quests'; // Liên kết cũ từ NPC / URL vẫn hoạt động.
    if (!UI.s().created) return;
    if (['running', 'settling'].includes(trib.phase)) return;
    if (UI.craftPage?.navigationLocked?.() || UI.forgePage?.navigationLocked?.()) return;
    if (UI.battlePage?.isOpen()) UI.battlePage.leave(false);
    if (UI.craftPage?.isOpen()) UI.craftPage.close(false);
    if (UI.forgePage?.isOpen()) UI.forgePage.close(false);
    closeMoreMenu();
    hideItemTip();
    const [id, tab] = String(target || 'idle').split(':');
    if (trib.pageOpen && id !== 'tribulation') trib.closePage();
    if (id === 'tribulation') {
      const conflict = root.HU_COMMANDS?.activityConflict(UI.s(), 'breakthrough');
      if (conflict) { toast(conflict, { type: 'info' }); return; }
      resetFilters();
      wins.closeAll();
      UI.current = 'tribulation';
      trib.openPage();
      updateChrome();
      updateStage();
      if (!silent) {
        try { if (root.location.hash !== '#tribulation') root.location.hash = '#tribulation'; } catch { /* file:// cũ */ }
        try { $('tribBack')?.focus?.({ preventScroll: true }); } catch { /* bỏ qua */ }
      }
      return;
    }
    const def = UI.screens[id] || UI.screens.idle;
    if (UI.current !== def.id || tab) resetFilters();
    UI.current = def.id;
    if (tab) UI.tabState[def.id] = tab;
    if (def.id === 'idle') { wins.closeOthers('chat'); UI.current = 'idle'; }
    else wins.open(def.id);
    updateChrome();
    updateStage();
    if (!silent) {
      try {
        const hash = '#' + def.id + (tab ? '/' + tabOf(def) : '');
        if (root.location.hash !== hash) root.location.hash = hash;
      } catch { /* file:// cũ */ }
      const focusEl = def.id === 'idle' ? $('stage') : wins.map.get(def.id)?.el;
      try { focusEl?.focus?.({ preventScroll: true }); } catch { /* bỏ qua */ }
    }
  }

  /* ======================================================================
     HÀNH ĐỘNG
     ====================================================================== */
  function safe(fn) {
    try {
      const result = fn();
      if (result && typeof result.then === 'function')
        return result.catch(e => { toast(e.message); console.warn('Hư Giới:', e.message); return UI.KEEP; });
      return result;
    } catch (e) { toast(e.message); console.warn('Hư Giới:', e.message); return UI.KEEP; }
  }

  async function run(name, el) {
    if (name === 'modalClose') { closeModal(); return; }
    if (name === 'modalConfirm') {
      if ($('modalLayer').hidden) return;
      const fn = UI.modalPending();
      closeModal();
      if (fn && !store.locked) { store.catchUp(); await safe(fn); store.write(); refresh(); }
      return;
    }
    if (name === 'resetAfterDeath') { await safe(() => UI.resetAfterDeath?.()); return; }
    if (!$('modalLayer').hidden) {
      const peekOpen = !!$('modalBody').querySelector('.peek-pop');
      if (!UI.modalActions.has(name) && !peekOpen) return;
      /* Nút chỉnh số lượng trong hộp thoại cửa hàng phải giữ hộp thoại mở. */
      if (!(peekOpen && UI.modalKeepOpen.has(name))) closeModal();
    }
    if (store.locked) { toast('Hư Giới đang mở ở thẻ khác. Hãy đóng thẻ đó rồi tải lại trang.'); return; }
    if (trib.pageOpen) {
      if (name === 'tribStart') { await safe(() => trib.start()); return; }
      if (name === 'tribClose' || name === 'tribReturn' || name === 'tribBack') { trib.close(); return; }
      if (trib.active) return;
    } else if (trib.active) return;
    store.catchUp();
    const handler = UI.actions[name];
    if (!handler) return;
    const result = await safe(() => handler(el, el?.dataset || {}));
    if (result === UI.KEEP) return;
    store.write();
    if (result === UI.SOFT) soft(); else refresh();
  }

  /* ======================================================================
     VÒNG LẶP
     ====================================================================== */
  function tick() {
    if (!store.ready || document.hidden || store.locked) return;
    safe(() => {
      const beforeQi = UI.s().qi;
      const wasExploring = !!UI.s().exploration?.active || stageState.lockedExplorationStart !== null;
      const report = store.catchUp();
      if (wasExploring && !UI.s().exploration?.active) {
        stageState.lockedExplorationStart = null;
        // Việc hoàn tất chuyến đi không được đóng trang người chơi đang xem.
        if (wins.has('combat') || UI.current === 'combat') go('idle');
        toast('Đã kết thúc mười phút lịch luyện. Đạo thân trở về đài Tu luyện.', { type: 'gold', title: 'Lịch luyện hoàn tất' });
        store.write();
      }
      if (trib.active) return;
      const stNow = UI.s(), gameNow = UI.g();
      const finish = stNow.exploration?.active?.end;
      if ((finish && UI.session.serverNow() >= finish) ||
          (!root.HU_COMMANDS?.activityConflict(stNow, 'breakthrough') && !stNow.completed && stNow.qi < gameNow.need() * (1 - 1e-12) && UI.session.displayQi() >= gameNow.need())) store.syncOnce();
      updateChrome();
      updateStage();
      updateSceneEffects();
      // Nhiệm vụ ngày làm mới định kỳ để badge và mốc 00:00 UTC+7 cập nhật.
      if (UI.session.checkin && Date.now() - UI.session.checkinLoadedAt > 60000)
        UI.session.loadCheckin().catch(() => { /* lần sau tick sẽ thử lại */ });
      const absorbed = Math.max(0, UI.s().qi - beforeQi);
      if (absorbed > 0 && report?.seconds <= 3 && UI.current === 'idle' && !UI.s().auto && !UI.intro?.active && !trib.pageOpen && $('modalLayer').hidden && $('game')?.dataset.stage === 'idle') UI.vfx?.cultivationGain(absorbed);
      wins.map.forEach((w, id) => {
        const def = w.def, tab = tabOf(def);
        def.update?.(tab);
        const sig = def.signature?.(tab) ?? '';
        if (sig !== w.sig && !w.body.contains(document.activeElement)) wins.render(id);
      });
      updateTimers();
      if (trib.pageOpen) trib.updatePage();
      UI.battlePage?.sync(false);
    UI.craftPage?.sync();
      UI.tutorial?.update();
    });
  }
  setInterval(tick, 1000);
  setInterval(() => { if (store.ready && !document.hidden && !store.locked) { store.catchUp(); store.write(); } }, 15000);

  function animate(time) {
    UI.sampleFrame?.(time, store.ready && !store.locked && !trib.active && !trib.pageOpen);
    if (trib.pageOpen && !document.hidden && time - lastFrameTime >= 235) {
      lastFrameTime = time; stageState.frameCount++;
      trib.heroFrame(stageState.frameCount);
    }
    if (store.ready && UI.s().created && !trib.active && !trib.pageOpen && !document.hidden && time - lastFrameTime >= 235) {
      lastFrameTime = time; stageState.frameCount++;
      stageFrame(stageState.frameCount, isReduced());
    }
    requestAnimationFrame(animate);
  }

  motionQuery?.addEventListener?.('change', () => { if (store.ready && UI.s().created) applySettings(); });
  store.setBusy(() => trib.active);
  applyLayout();
  requestAnimationFrame(animate);

  Object.assign(UI, {
    go, refresh, soft, run, safe, applyLayout,
    tabOf: id => tabOf(UI.screens[id]),
    animate, resetFilters,
    buildShell() { applyLayout(); buildMenu(); buildLog(); updateChrome(); updateStage(); updateSceneEffects(); }
  });
export {};
