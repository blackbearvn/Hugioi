/* Hiệu ứng typewriting cho tiêu đề và phụ đề cổng đăng nhập.
   Chữ đầy đủ luôn nằm trong DOM (chỉ hiện dần từng ký tự) nên trình đọc màn
   hình và các bài kiểm tra vẫn đọc được nguyên văn. Tôn trọng reduced-motion. */
(() => {
  'use strict';
  const doc = document;
  const gate = doc.getElementById('authGate');
  const title = doc.getElementById('authTitle');
  const subtitle = doc.getElementById('authSubtitle');
  if (!gate || !title || !subtitle) return;

  const motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => Boolean(motion && motion.matches)
    || doc.body.classList.contains('reduced-motion')
    || doc.body.classList.contains('device-reduced-motion');

  const rendered = new WeakMap();
  let replayTimer = 0;
  let started = false;

  function remember(el, text) {
    rendered.set(el, { text, hidden: el.hidden });
  }

  function plain(el, text) {
    el.textContent = text;
    remember(el, text);
  }

  /* Trả về mốc thời gian ký tự cuối xuất hiện, dùng để hẹn nháy con trỏ. */
  function play(el, text, base, step, caret) {
    clearTimeout(replayTimer);
    el.textContent = '';
    if (reduced()) {
      plain(el, text);
      return 0;
    }
    const fragment = doc.createDocumentFragment();
    let delay = base;
    let last = base;
    for (const char of Array.from(text)) {
      if (char === ' ') {
        fragment.append(' ');
        delay += step * 0.55;
        continue;
      }
      last = delay;
      const span = doc.createElement('span');
      span.className = 'auth-type-char';
      span.textContent = char;
      span.style.setProperty('--type-delay', Math.round(delay) + 'ms');
      fragment.append(span);
      delay += step;
    }
    if (caret) {
      const cursor = doc.createElement('span');
      cursor.className = 'auth-type-caret';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.style.setProperty('--type-caret-delay', Math.round(last + 120) + 'ms');
      fragment.append(cursor);
    }
    el.append(fragment);
    remember(el, text);
    return last;
  }

  function changed(el) {
    const known = rendered.get(el);
    return !known || known.text !== el.textContent || known.hidden !== el.hidden;
  }

  function render() {
    if (!started) return;
    const titleChanged = changed(title);
    const subtitleChanged = changed(subtitle);
    if (!titleChanged && !subtitleChanged) return;

    let titleEnd = 0;
    if (titleChanged && !title.hidden) titleEnd = play(title, title.textContent, 80, 34, true);

    if (subtitleChanged) {
      if (subtitle.hidden || !subtitle.textContent.trim()) {
        remember(subtitle, subtitle.textContent);
      } else {
        const base = titleChanged && !title.hidden ? titleEnd + 110 : 90;
        play(subtitle, subtitle.textContent, base, 13, false);
      }
    }
  }

  function schedule() {
    clearTimeout(replayTimer);
    replayTimer = window.setTimeout(render, 40);
  }

  function begin() {
    if (started) return;
    started = true;
    render();
    new MutationObserver(schedule).observe(title, {
      childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'],
    });
    new MutationObserver(schedule).observe(subtitle, {
      childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'],
    });
  }

  function loadingGone() {
    const loading = doc.getElementById('loading');
    return !loading || !loading.isConnected || loading.hidden || loading.classList.contains('done');
  }

  function whenReady() {
    if (loadingGone()) {
      window.setTimeout(begin, 120);
      return;
    }
    const loading = doc.getElementById('loading');
    let launched = false;
    let observer = null;
    const launch = () => {
      if (launched) return;
      launched = true;
      observer?.disconnect();
      /* Chờ lớp loading mờ hẳn (transition 550ms) rồi mới bắt đầu gõ. */
      window.setTimeout(begin, 560);
    };
    observer = new MutationObserver(() => { if (loadingGone()) launch(); });
    observer.observe(loading, { attributes: true, attributeFilter: ['class', 'hidden'] });
    window.addEventListener('hu:loaded', launch, { once: true });
    /* Lưới an toàn: chỉ chạy khi màn tải đã thực sự rời đi, tránh đánh máy
       sau lớp phủ trên đường truyền chậm. */
    window.setTimeout(() => { if (loadingGone()) launch(); }, 8000);
  }

  if (gate.hidden) {
    const gateObserver = new MutationObserver(() => {
      if (!gate.hidden) {
        gateObserver.disconnect();
        whenReady();
      }
    });
    gateObserver.observe(gate, { attributes: true, attributeFilter: ['hidden'] });
  } else {
    whenReady();
  }
})();

export {};
