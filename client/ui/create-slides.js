import UI from './core.js';
/* HƯ GIỚI · màn tạo đạo thân trên điện thoại: chia thành các trang trượt ngang thay vì một trang dài.
   Chỉ thêm lớp trình bày (class, dấu trang, nút điều hướng); mọi ô nhập và logic tạo nhân vật vẫn do boot.js xử lý. */
(function (root) {
  'use strict';

  const doc = root.document;
  if (!UI || !doc) return;
  const welcome = doc.getElementById('welcome'), form = doc.getElementById('createForm');
  if (!welcome || !form) return;
  const LAST = 3, FIRST = 1; // Không còn trang giới thiệu bên trái: slide bắt đầu ở trang Đạo thân.
  const TITLES = ['Khởi nguyên', 'Đạo thân', 'Đạo lộ', 'Thiên phú'];
  const mq = root.matchMedia ? root.matchMedia('(max-width:760px), (max-height:520px) and (orientation:landscape)') : null;
  let cur = FIRST, enabled = false, startX = 0, startY = 0, tracking = false;

  const nav = doc.createElement('div');
  nav.className = 'cs-nav';
  nav.innerHTML = '<button type="button" class="cs-back" aria-label="Trang trước">‹ Trước</button>' +
    '<ol class="cs-dots" aria-label="Tiến độ tạo đạo thân">' + TITLES.map((t, i) => i < FIRST ? '' : '<li data-dot="' + i + '"><button type="button" aria-label="' + t + '"></button></li>').join('') + '</ol>' +
    '<button type="button" class="cs-next">Bước sau ›</button>';
  form.appendChild(nav);
  const back = nav.querySelector('.cs-back'), next = nav.querySelector('.cs-next');
  const steps = [...form.querySelectorAll('.cs-step')];
  const left = welcome.querySelector('.create-left');
  const screen = welcome.querySelector('.create-screen');

  function nameOk() { return !!root.HU_GAME?.cleanName?.(doc.getElementById('nameInput').value); }

  function apply() {
    screen.dataset.step = String(cur);
    welcome.classList.toggle('cs-last', cur === LAST);
    if (left) left.inert = cur !== 0;
    steps.forEach((el, i) => { el.inert = i + 1 !== cur; el.setAttribute('aria-hidden', String(i + 1 !== cur)); });
    nav.querySelectorAll('[data-dot]').forEach(li => li.classList.toggle('on', +li.dataset.dot === cur));
    back.hidden = cur === FIRST;
    next.hidden = cur === LAST;
    next.textContent = 'Bước sau ›';
    steps[cur - 1]?.scrollTo?.(0, 0);
  }
  function go(n, force) {
    n = Math.max(FIRST, Math.min(LAST, n));
    if (!enabled) return false;
    if (!force && n > cur && cur === 1 && !nameOk()) {
      UI.toast?.('Nhập đạo hiệu hợp lệ (2–8 ký tự) để tiếp tục.', { type: 'danger' });
      doc.getElementById('nameInput').focus({ preventScroll: true });
      return false;
    }
    cur = n; apply();
    return true;
  }

  function setEnabled(on) {
    if (on === enabled) return;
    enabled = on;
    welcome.classList.toggle('cs-slides', on);
    if (on) { cur = FIRST; apply(); }
    else {
      screen.removeAttribute('data-step');
      welcome.classList.remove('cs-last');
      if (left) left.inert = false;
      steps.forEach(el => { el.inert = false; el.removeAttribute('aria-hidden'); });
    }
  }
  const sync = () => setEnabled(!!mq && mq.matches);
  mq?.addEventListener?.('change', sync);

  back.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  nav.querySelectorAll('[data-dot] button').forEach(b => b.addEventListener('click', () => go(+b.parentElement.dataset.dot)));

  screen.addEventListener('touchstart', e => {
    const t = e.touches[0];
    tracking = enabled && e.touches.length === 1 && !e.target.closest('input,textarea,dialog');
    startX = t.clientX; startY = t.clientY;
  }, { passive: true });
  screen.addEventListener('touchend', e => {
    if (!tracking) return;
    tracking = false;
    const t = e.changedTouches[0], dx = t.clientX - startX, dy = t.clientY - startY;
    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.6) go(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Mở màn tạo lại luôn bắt đầu từ trang đầu; bàn phím không bật sẵn trên trang giới thiệu. */
  new MutationObserver(() => {
    if (!welcome.hidden && enabled) { go(FIRST, true); if (doc.activeElement === doc.getElementById('nameInput')) doc.activeElement.blur(); }
  }).observe(welcome, { attributes: true, attributeFilter: ['hidden'] });
  /* Đạo hiệu sai (khi gửi biểu mẫu) → đưa về trang chứa ô đạo hiệu. */
  const note = doc.getElementById('nameNote');
  if (note) new MutationObserver(() => { if (!note.hidden && enabled && cur > 1) go(1, true); }).observe(note, { attributes: true, attributeFilter: ['hidden'] });
  /* Điểm chưa phân bổ hết khi gửi → về trang thiên phú. */
  doc.getElementById('pointsValue')?.addEventListener('focus', () => { if (enabled && cur !== LAST) go(LAST, true); });

  sync();
  UI.createSlides = { go, get step() { return cur; }, get enabled() { return enabled; } };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
