import UI from './core.js';
/* HƯ GIỚI · TRANG GIAO CHIẾN RIÊNG
 * Trận Lịch luyện và trận Bí cảnh tự tay chiến đấu mở thành một trang toàn màn hình, như trang Độ kiếp.
 * Trang không giữ trạng thái trận: nội dung lấy từ UI.exploreBattle.html() / UI.adventure.runPanel(),
 * nên mọi lệnh (battleAct, dungeonAct), tự động và hoạt ảnh vẫn chạy qua đúng đường cũ.
 * Rời trang chỉ là ẩn đi; trận vẫn nằm trong trạng thái máy chủ và sảnh có nút "Quay lại trận". */
(function (root) {
  'use strict';

  if (!UI) return;
  const { $ } = UI.kit;
  const st = { open: false, kind: '', key: '', dismissed: '', sig: '', panel: '' };
  const panelNode = () => [...($('battlePageBody')?.querySelectorAll('[data-battle-panel]') || [])].find(el => el.dataset.battlePanel === st.panel);
  const launcher = key => [...($('battlePageBody')?.querySelectorAll('[data-act="battleDock"]') || [])].find(el => el.dataset.panel === key);
  function applyPanel() {
    const body = $('battlePageBody');
    if (!panelNode()) st.panel = '';
    body?.querySelectorAll('[data-battle-panel]').forEach(el => { el.hidden = el.dataset.battlePanel !== st.panel; });
    body?.querySelectorAll('[data-act="battleDock"]').forEach(el => el.setAttribute('aria-expanded', String(el.dataset.panel === st.panel)));
  }
  function closePanel(focus = false) {
    const key = st.panel; st.panel = ''; applyPanel();
    if (focus) launcher(key)?.focus({ preventScroll: true });
  }

  /* Trận đang diễn ra, hoặc null. key phân biệt từng trận để "tạm rời" không chặn trận kế tiếp. */
  function wanted() {
    const s = UI.s();
    if (!s?.created || UI.intro?.active || UI.tribulation?.pageOpen || UI.tribulation?.active) return null;
    const e = s.exploration?.active;
    if (e?.battle) return { kind: 'explore', key: 'x:' + e.start, meta: UI.exploreBattle.meta() };
    if (s.dungeon?.run) return { kind: 'dungeon', key: 'd:' + s.dungeon.run.id, meta: UI.adventure.runMeta() };
    return null;
  }
  const htmlOf = kind => kind === 'explore' ? UI.exploreBattle.html() : UI.adventure.runPanel();
  const sigOf = kind => kind === 'explore' ? UI.screens.combat.signature() : UI.adventure.runSignature();
  const lobbyOf = kind => kind === 'explore' ? 'sect:exploration' : 'sect:dungeons';

  function draw(w) {
    const body = $('battlePageBody');
    $('bpTitle').textContent = w.meta?.title || 'Giao chiến';
    $('bpSub').textContent = w.meta?.sub || '';
    const focused = body.contains(document.activeElement), oldPanel = st.panel;
    body.innerHTML = htmlOf(w.kind);
    applyPanel();
    if (focused && oldPanel && st.panel) panelNode()?.focus({ preventScroll: true });
    if (w.kind === 'explore') UI.battleFx?.mount?.(); else UI.adventure.mountRun?.();
  }

  function show(w) {
    st.open = true; st.kind = w.kind; st.key = w.key; st.sig = ''; st.panel = '';
    $('game').hidden = false;
    $('battlePage').hidden = false;
    document.body.classList.add('in-battle');
    $('battlePage').scrollTop = 0;
  }

  function hide(goLobby) {
    if (!st.open) return;
    const kind = st.kind;
    st.open = false; st.sig = ''; st.panel = '';
    $('battlePage').hidden = true;
    $('battlePageBody').innerHTML = '';
    $('game').hidden = false;
    document.body.classList.remove('in-battle');
    if (goLobby) UI.go(lobbyOf(kind));
  }

  /* force: vẽ lại ngay (sau một lệnh của người chơi). Không force: chỉ vẽ khi chữ ký đổi và tiêu điểm
     không nằm trong trang, giống cách cửa sổ thường làm mỗi nhịp tick. */
  function sync(force) {
    if (!UI.s?.() || !$('battlePage')) return;
    const w = wanted();
    if (!w) { st.dismissed = ''; if (st.open) hide(true); return; }
    if (!st.open) {
      if (st.dismissed === w.key) return;
      show(w);
      force = true;
    } else if (st.key !== w.key) { st.key = w.key; st.kind = w.kind; st.panel = ''; force = true; }
    const body = $('battlePageBody');
    if (w.kind === 'explore') UI.screens.combat.update?.();
    const sig = sigOf(w.kind);
    if (!force && (sig === st.sig || body.contains(document.activeElement))) return;
    st.sig = sig;
    draw(w);
  }

  UI.battlePage = {
    sync, isOpen: () => st.open,
    leave(goLobby = true) { const w = wanted(); if (w) st.dismissed = w.key; hide(goLobby); },
    resume() { st.dismissed = ''; sync(true); }
  };
  UI.action('battlePageResume', () => { UI.battlePage.resume(); return UI.KEEP; });
  UI.action('battleDock', (el, d) => {
    st.panel = st.panel === d.panel ? '' : d.panel; applyPanel();
    if (st.panel) {
      panelNode()?.focus({ preventScroll: true });
    }
    return UI.KEEP;
  });
  UI.action('battleDockClose', () => { closePanel(true); return UI.KEEP; });
  document.addEventListener('click', e => {
    if (!st.open || !st.panel || !$('battlePage').contains(e.target)) return;
    const cast = e.target.closest('[data-act="battleAct"], [data-act="dungeonAct"]');
    if (cast && !cast.disabled) closePanel();
    else if (!e.target.closest('[data-battle-panel], [data-act="battleDock"]')) closePanel();
  }, true);
  document.addEventListener('keydown', e => {
    if (!st.open || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || $('modalLayer')?.hidden === false) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const key = e.key.toUpperCase();
    if (!['Q', 'W', 'E', 'A', 'S', 'D'].includes(key)) return;
    const button = $('battlePageBody')?.querySelector(`[data-battle-key="${key}"]`);
    if (!button || button.disabled) return;
    e.preventDefault(); e.stopImmediatePropagation(); button.click();
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && st.open && st.panel && $('modalLayer')?.hidden !== false) {
      e.preventDefault(); e.stopImmediatePropagation(); closePanel(true);
    }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && st.open && !e.defaultPrevented && $('modalLayer')?.hidden !== false) {
      e.preventDefault();
      if (!UI.menu?.closePageNav?.({ focus: true })) UI.battlePage.leave();
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
export {};
