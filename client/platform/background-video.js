/* Poster hiện ngay; video tự phát khi màn đăng nhập hoặc menu đang mở. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const doc = root.document;
  const sections = [['authGate', '.auth-background-video'], ['mainMenu', '.mm-background-video']];
  const sync = () => {
    for (const [id, selector] of sections) {
      const section = doc.getElementById(id), video = section?.querySelector(selector);
      if (!section || !video) continue;
      if (!video.dataset.source) video.dataset.source = video.getAttribute('src') || '';
      if (!video.poster && video.dataset.poster) video.poster = video.dataset.poster;
      if (section.hidden || doc.hidden ||
          root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
        if (!video.paused) video.pause();
        // Menu chính cần giữ nguồn để quay lại từ khung hình hiện tại,
        // tránh nháy poster tĩnh; video đăng nhập được giải phóng để ngừng buffer.
        if (id !== 'mainMenu' && video.getAttribute('src')) { video.removeAttribute('src'); video.load(); }
      } else {
        if (!video.getAttribute('src') && video.dataset.source) video.src = video.dataset.source;
        if (video.paused) video.play().catch(() => {});
      }
    }
  };
  // Thử lại nếu trình duyệt chặn tự phát trước tương tác đầu tiên.
  doc.addEventListener('pointerdown', sync, { once: true, passive: true });
  doc.addEventListener('keydown', sync, { once: true });
  for (const [id] of sections) {
    const section = doc.getElementById(id);
    if (section) new MutationObserver(sync).observe(section, { attributes: true, attributeFilter: ['hidden'] });
  }
  doc.addEventListener('visibilitychange', sync);
  root.addEventListener('resize', sync, { passive: true });
  sync();
