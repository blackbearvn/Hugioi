import UI from './core.js';
/* Cùng một luồng ba bước trên máy tính và điện thoại. Các giá trị và thao tác
   tạo nhân vật vẫn do boot.js xử lý; tệp này chỉ quản lý bước và điều hướng. */
(function (root) {
  'use strict';

  const doc = root.document;
  if (!UI || !doc) return;
  const welcome = doc.getElementById('welcome'), form = doc.getElementById('createForm');
  if (!welcome || !form) return;
  const LAST = 3, FIRST = 1;
  let cur = FIRST, startX = 0, startY = 0, tracking = false;

  const nav = doc.createElement('div');
  nav.className = 'cs-nav';
  nav.innerHTML = '<button type="button" class="cs-back" aria-label="Trang trước">‹ Trước</button>' +
    '<button type="button" class="cs-next">Bước sau</button>';
  form.appendChild(nav);
  const back = nav.querySelector('.cs-back'), next = nav.querySelector('.cs-next');
  const steps = [...form.querySelectorAll('.cs-step')];
  const screen = welcome.querySelector('.create-screen');
  if (!screen) return;
  const title = doc.getElementById('welcomeTitle');

  function nameOk() { return !!root.HU_GAME?.cleanName?.(doc.getElementById('nameInput')?.value); }

  function apply() {
    screen.dataset.step = String(cur);
    welcome.classList.toggle('cs-last', cur === LAST);
    steps.forEach(el => {
      const active = +el.dataset.step === cur;
      el.inert = !active;
      el.setAttribute('aria-hidden', String(!active));
    });
    if (title) title.textContent = cur === FIRST ? 'Chọn đạo lộ' : cur === 2 ? 'Định danh đạo thân' : 'Khơi mở thiên phú';
    back.hidden = cur === FIRST;
    next.hidden = cur === LAST;
    steps[cur - 1]?.scrollTo?.(0, 0);
  }
  function go(n, force) {
    n = Math.max(FIRST, Math.min(LAST, n));
    if (!force && n > 2 && !nameOk()) {
      cur = 2;
      apply();
      UI.toast?.('Nhập đạo hiệu hợp lệ (2–8 ký tự) để tiếp tục.', { type: 'danger' });
      doc.getElementById('nameInput')?.focus({ preventScroll: true });
      return false;
    }
    cur = n; apply();
    return true;
  }

  back.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  form.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing || cur === LAST || e.target.closest('button,textarea,dialog')) return;
    e.preventDefault();
    go(cur + 1);
  });

  screen.addEventListener('touchstart', e => {
    const t = e.touches[0];
    tracking = e.touches.length === 1 && !e.target.closest('button,input,textarea,dialog,[role="radiogroup"]');
    if (!tracking || !t) return;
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
    if (!welcome.hidden) { go(FIRST, true); if (doc.activeElement === doc.getElementById('nameInput')) doc.activeElement.blur(); }
  }).observe(welcome, { attributes: true, attributeFilter: ['hidden'] });
  /* Đạo hiệu sai (khi gửi biểu mẫu) → đưa về trang chứa ô đạo hiệu. */
  const note = doc.getElementById('nameNote');
  if (note) new MutationObserver(() => { if (!note.hidden && cur > 2) go(2, true); }).observe(note, { attributes: true, attributeFilter: ['hidden'] });
  /* Điểm chưa phân bổ hết khi gửi → về trang thiên phú. */
  doc.getElementById('pointsValue')?.addEventListener('focus', () => { if (cur !== LAST) go(LAST, true); });

  welcome.classList.add('cs-slides');
  apply();
  UI.createSlides = { go, get step() { return cur; }, get enabled() { return true; } };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
