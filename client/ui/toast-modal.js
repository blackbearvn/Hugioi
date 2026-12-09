import UI from './core.js';
/* HƯ GIỚI · THÔNG BÁO NỔI VÀ HỘP THOẠI
 * Tách từ shell.js. Cài UI.toast, UI.modal, UI.closeModal, UI.toastState, UI.modalPending. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const { $, esc, btn } = UI.kit;
  const { logState, queueLog } = UI.logPanel;
  const pageOpen = () => !!UI.tribulation?.pageOpen;
  const hideItemTip = () => UI.hideItemTip?.();
  let modalAction = null, modalFocus = null, modalBusy = false, modalDismissible = true;

  /* ======================================================================
     TOAST / MODAL
     ====================================================================== */
  const TOAST_MAX = 3;
  const TOAST_ICON = { info: '✦', success: '✓', danger: '!', gold: '✧', loot: '◈', tribulation: '⚡' };
  const TOAST_TITLE = { info: 'Thiên mệnh', success: 'Thành công', danger: 'Cảnh báo', gold: 'Cơ duyên', loot: 'Thu hoạch', tribulation: 'Thiên kiếp' };
  const toastState = { queue: [], active: 0 };

  function classifyToast(message) {
    if (/thất bại|không thể|không đủ|chưa đủ|lỗi|hỏng|đang mở|quá mạnh|chưa mở|không có/i.test(message)) return 'danger';
    if (/thiên kiếp|lôi kiếp|độ kiếp|đột phá|phi thăng/i.test(message)) return 'tribulation';
    if (/nhận|mua|thu hoạch|yêu đan|cơ duyên|rơi|phần thưởng/i.test(message)) return 'loot';
    if (/thành công|đã |nâng|may mắn|hoàn tất|chúc mừng/i.test(message)) return 'success';
    return 'info';
  }

  function toast(message, opts = {}) {
    const text = String(message ?? '').trim();
    if (!text) return;
    const type = opts.type || classifyToast(text);
    toastState.queue.push({ ...opts, message: text, type });
    if (logState.live) queueLog(text, { type, source: 'toast' });
    if (type !== 'danger' && UI.device && UI.device.get('notify') === false) return;
    UI.sfx?.notify(type);
    if (toastState.queue.length > 12) {
      const extra = toastState.queue.splice(10);
      const count = extra.reduce((n, item) => n + (item.collapsed || 1), 0);
      toastState.queue.push({ message: `+${count} thông báo khác`, collapsed: count, type: 'info', title: 'Thiên mệnh', duration: 2600 });
    }
    drainToasts();
  }

  function drainToasts() {
    while (toastState.active < TOAST_MAX && toastState.queue.length) showToast(toastState.queue.shift());
  }

  function showToast(data) {
    const root = $('toast');
    if (!root) return;
    const type = TOAST_ICON[data.type] ? data.type : 'info';
    const item = document.createElement('div');
    item.className = 'toast-item toast-' + type;
    item.innerHTML = '<span class="toast-icon">' + UI.kit.icon(data.icon || TOAST_ICON[type] || '✦') + '</span>' +
      '<div class="toast-copy">' + (data.title === false ? '' : '<b>' + esc(data.title || TOAST_TITLE[type] || 'Thông báo') + '</b>') +
      '<p>' + esc(data.message) + '</p></div>' +
      '<button type="button" class="toast-close" aria-label="Đóng thông báo">✕</button>' +
      '<i class="toast-life" aria-hidden="true"></i>';
    root.append(item);
    toastState.active++;
    const life = Math.max(900, Math.min(Number(data.duration) || 0, 3200) || (type === 'danger' ? 3200 : 2200));
    item.style.setProperty('--toast-life', life + 'ms');
    requestAnimationFrame(() => item.classList.add('show'));
    let timer = 0, remaining = life, started = Date.now();
    const paused = new Set();
    const close = () => {
      if (!item.isConnected || item.classList.contains('out')) return;
      clearTimeout(timer);
      item.classList.add('out');
      item.classList.remove('show');
      if (item.contains(document.activeElement)) {
        const next = item.nextElementSibling || item.previousElementSibling;
        const fallback = !$('modalLayer').hidden ? $('modalButtons').querySelector('button') : pageOpen() ? $('tribBack') : $('stage');
        (next?.querySelector('button') || fallback)?.focus({ preventScroll: true });
      }
      setTimeout(() => {
        item.remove();
        toastState.active = Math.max(0, toastState.active - 1);
        drainToasts();
      }, 220);
    };
    const arm = () => {
      if (paused.size || item.classList.contains('out')) return;
      started = Date.now();
      clearTimeout(timer);
      timer = setTimeout(close, Math.max(0, remaining));
    };
    const pause = reason => {
      if (!paused.size) {
        clearTimeout(timer);
        remaining = Math.max(0, remaining - (Date.now() - started));
      }
      paused.add(reason);
      item.classList.add('paused');
    };
    const resume = reason => {
      paused.delete(reason);
      if (!paused.size) { item.classList.remove('paused'); arm(); }
    };
    item.addEventListener('mouseenter', () => pause('hover'));
    item.addEventListener('mouseleave', () => resume('hover'));
    item.addEventListener('focusin', () => pause('focus'));
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) resume('focus'); });
    item.querySelector('.toast-close').addEventListener('click', e => { e.stopPropagation(); close(); });
    item.addEventListener('click', close);
    arm();
  }

  function modal(title, html, onConfirm = null, label = 'Tiếp tục', eyebrow = 'Thiên mệnh', opts = {}) {
    modalAction = onConfirm;
    modalBusy = !!opts.busy;
    modalDismissible = opts.dismissible !== false;
    if ($('modalLayer').hidden) modalFocus = document.activeElement;
    const type = opts.type || 'info';
    const layer = $('modalLayer');
    layer.dataset.type = type;
    layer.classList.toggle('is-busy', modalBusy);
    layer.querySelector('.game-modal').dataset.type = type;
    layer.querySelector('.game-modal').classList.toggle('is-busy', modalBusy);
    layer.querySelector('.game-modal').setAttribute('aria-busy', String(modalBusy));
    $('modalEyebrow').textContent = eyebrow;
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    $('modalSymbol').innerHTML = UI.kit.icon(opts.symbol || ({ success: '✦', danger: '⚠', gold: '✧', info: '✧' }[type] || '✦'));
    /* Chỉ hộp thoại có hành động xác nhận mới cần nút ở chân. Hộp thông tin
       đóng bằng nút × ở góc trên hoặc bấm nền, không lặp thêm nút "Đóng". */
    $('modalButtons').innerHTML = modalBusy ? '' : onConfirm
      ? btn(label, 'modalConfirm', '', false, type === 'danger' ? 'btn-danger' : 'btn-gold') +
        btn('Hủy', 'modalClose', '', false, 'btn-outline')
      : '';
    layer.querySelector('.modal-x').hidden = modalBusy || !modalDismissible;
    layer.hidden = false;
    hideItemTip();
    document.body.classList.add('modal-open');
    ['game', 'tribulationFx', 'welcome'].forEach(id => { $(id).inert = true; });
    UI.vfx?.clear('#modalVfx');
    if (opts.vfx !== false) {
      const fx = opts.vfx || (type === 'success' ? ['chien_dau', 'phi_thang']
        : type === 'danger' ? ['loi_kiep', 'ha_gioi']
          : type === 'gold' ? ['chien_dau', 'linh_phu'] : null);
      if (fx) UI.vfx?.play('#modalVfx', { kind: fx[0], variant: fx[1], fps: 10, loop: true, className: 'modal-vfx-sprite' });
    }
    /* Hộp thông tin (không có nút xác nhận) nhận tiêu điểm vào chính khung,
       tránh viền vàng dính trên nút ×; Tab vẫn tới được nút ×. Hộp xác nhận
       đưa tiêu điểm vào hành động chính. */
    const card = layer.querySelector('.game-modal');
    const primary = !modalBusy && onConfirm
      ? $('modalButtons').querySelector(type === 'danger' ? '[data-act="modalClose"]' : 'button')
      : null;
    (primary || card).focus?.({ preventScroll: true });
  }

  function closeModal(force = false) {
    if (modalBusy && !force) return;
    if (!modalDismissible && !force) return;
    modalBusy = false;
    modalDismissible = true;
    const layer = $('modalLayer');
    layer.hidden = true;
    layer.removeAttribute('data-type');
    layer.classList.remove('is-busy');
    const card = layer.querySelector('.game-modal');
    card.removeAttribute('data-type');
    card.classList.remove('is-busy');
    card.removeAttribute('aria-busy');
    layer.querySelector('.modal-x').hidden = false;
    document.body.classList.remove('modal-open');
    ['game', 'tribulationFx', 'welcome'].forEach(id => { $(id).inert = false; });
    UI.vfx?.clear('#modalVfx');
    modalAction = null;
    const target = modalFocus?.isConnected && !modalFocus.matches(':disabled') && modalFocus.getClientRects().length ? modalFocus : pageOpen() ? $('tribBack') : $('stage');
    try { target?.focus?.({ preventScroll: true }); } catch { /* bỏ qua */ }
    modalFocus = null;
  }

  Object.assign(UI, { toast, modal, closeModal, toastState, modalPending: () => modalAction });
export {};
