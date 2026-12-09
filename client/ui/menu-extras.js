import UI from './core.js';
/* HƯ GIỚI · MENU CHÍNH: lời triết lý hiện từng chữ và thiết lập âm thanh, thông báo của thiết bị.
   Câu triết lý xếp thành cột dọc, hiện từng chữ như màn mở đầu, dừng đọc, mờ đi rồi sang câu khác. */
(function (root) {
  'use strict';

  if (!UI || !UI.device) return;
  const doc = root.document;
  const $ = id => doc.getElementById(id);

  const QUOTES = [
    'Đường dài không sợ chậm, chỉ sợ dừng bước giữa chừng.',
    'Thắng được người là mạnh, thắng được mình mới là đạo.',
    'Hoa nở có kỳ, quả chín có mùa; việc gì cũng thuận thời mà thành.',
    'Núi cao không chê một hạt bụi, nên mới thành núi cao.',
    'Được mất như mây qua núi; giữ được lòng yên mới là tu hành.',
    'Trăm năm chỉ một giấc mộng, tỉnh ra mới biết mình đã đi bao xa.',
    'Kiếm bén nhờ mài, tâm sáng nhờ lặng.',
    'Nước chảy đá mòn, lòng bền thì đạo thành.',
    'Đừng hỏi cõi nào đang chờ phía trước; hãy hỏi bước chân hôm nay đã vững chưa.',
    'Biết đủ thì giàu, biết dừng thì an.'
  ];
  const WORD_MS = 240, HOLD_MS = 5200, FADE_MS = 700;
  const reduced = () => !!(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches) || doc.body.classList.contains('device-reduced-motion');

  let timer = 0, order = 0, running = false;
  const later = (fn, ms) => { timer = root.setTimeout(fn, ms); };

  function show() {
    const box = $('menuQuote');
    if (!box || !running) return;
    const text = QUOTES[order++ % QUOTES.length];
    box.setAttribute('aria-label', text);
    box.classList.remove('out');
    box.textContent = '';
    const words = text.split(/\s+/).filter(Boolean).map(w => {
      const s = doc.createElement('span');
      s.textContent = w;
      s.setAttribute('aria-hidden', 'true');
      box.append(s, ' ');
      return s;
    });
    if (reduced()) { words.forEach(s => s.classList.add('on')); later(rest, HOLD_MS + 1500); return; }
    let i = 0;
    const step = () => {
      if (!running) return;
      words[i].classList.add('on');
      const pause = /[,;.]$/.test(words[i].textContent) ? 260 : 0;
      i++;
      if (i < words.length) later(step, WORD_MS + pause); else later(rest, HOLD_MS);
    };
    later(step, 600);
  }
  function rest() {
    const box = $('menuQuote');
    if (!box || !running) return;
    box.classList.add('out');
    later(show, FADE_MS + 250);
  }
  function start() {
    if (running) return;
    running = true;
    order = Math.floor(Math.random() * QUOTES.length);
    show();
  }
  function stop() {
    running = false;
    root.clearTimeout(timer);
    const box = $('menuQuote');
    if (box) { box.classList.remove('out'); box.textContent = ''; }
  }
  function watch() {
    const menu = $('mainMenu');
    if (!menu) return;
    const sync = () => (menu.hidden ? stop() : start());
    new MutationObserver(sync).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
    sync();
  }

  function bindSettings() {
    const bind = (id, key, kind) => {
      const el = $(id);
      if (!el) return;
      if (kind === 'check') el.checked = UI.device.get(key) !== false;
      else el.value = String(UI.device.get(key));
      const out = $(id + 'Value');
      if (out) out.textContent = UI.device.get(key) + '%';
      el.addEventListener(kind === 'check' ? 'change' : 'input', () => {
        const value = kind === 'check' ? el.checked : Math.max(0, Math.min(100, Math.round(Number(el.value))));
        UI.device.set(key, value);
        if (out) out.textContent = value + '%';
        if (key === 'sfx' && value) UI.sfx.play('confirm');
        if (key === 'notify' && value) UI.sfx.play('notify');
        UI.audio?.sync();
      });
    };
    bind('menuMusic', 'music', 'check');
    bind('menuMusicVolume', 'musicVolume', 'range');
    bind('menuSfx', 'sfx', 'check');
    bind('menuNotify', 'notify', 'check');
  }

  bindSettings();
  watch();
})(typeof window !== 'undefined' ? window : globalThis);
export {};
