/* HƯ GIỚI · NẠP TÀI NGUYÊN
 * Tiến độ tài nguyên đo theo xử lý thực; mẹo chạy song song, không trì hoãn vào game.
 * Đạt 100% ngay khi ảnh và engine sẵn sàng. Hỗ trợ file://. */
(() => {
const root = typeof window !== 'undefined' ? window : globalThis;

  const doc = root.document, el = doc?.getElementById('loading');
  if (!el) return;
  const fill = el.querySelector('.loading-fill'), pct = el.querySelector('.loading-pct');
  const track = el.querySelector('.loading-track'), tip = el.querySelector('.loading-tip');
  // Màn đầu chỉ cần logo và poster đăng nhập, kể cả trên desktop.
  // Dùng URL đã được HTML/Vite phân giải để không tải lại bản rời cùng ảnh.
  // Tài nguyên nhân vật/cảnh được chờ riêng trong enter(), phần còn lại tải khi dùng.
  const logo = el.querySelector('.loading-logo');
  const list = [...new Set([
    logo?.currentSrc || logo?.src,
    doc.querySelector('.auth-background-video')?.poster
  ].filter(Boolean))];
  const POOL = 6, IMAGE_TIMEOUT = 12000, ENGINE_TIMEOUT = 30000;
  let completed = 0, failures = 0, assetsReady = false, engine = 'pending', finished = false;
  const retained = [];
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  // Các mẹo xoay vòng trong lúc tải, tuyệt đối không là điều kiện hoàn tất.
  const HINTS = [
    'Ma thú về đêm mạnh và nguy hiểm hơn. Hãy chuẩn bị kỹ trước khi lịch luyện sau khi trời tối.',
    'Hãy dùng đan dược để nâng cảnh giới khi tu vi tiến chậm.',
    'Tu vi đầy ở viên mãn: bấm đột phá thủ công, cảnh giới lớn có thể gặp thiên kiếp.',
    'Thọ nguyên cạn là hết đường tu. Đừng quên đan trường sinh và bế quan định kỳ.',
    'Linh căn càng thuần, tốc độ tu luyện càng cao. Tạp chất tích tụ sẽ làm chậm tu vi.',
    'Nghề phụ tạm dừng khi rời game. Hãy trở lại để tiếp tục chế tác.',
    'Linh khí mùa xuân dồi dào hơn; mùa đông tu luyện chậm lại.',
    'Trang bị phẩm chất cao giúp sống sót qua các trận lịch luyện khó.'
  ];
  let hintIndex = Math.floor(Math.random() * HINTS.length);
  const nextHint = () => HINTS[hintIndex++ % HINTS.length];
  const rotateHints = element => {
    element.textContent = nextHint();
    const timer = setInterval(() => { element.textContent = nextHint(); }, 3200);
    return () => clearInterval(timer);
  };
  const stopInitialHints = rotateHints(tip);
  // Hàng phía trên thanh là thông tin nạp thật; dòng dưới dành riêng cho mẹo.
  const phaseLabel = el.querySelector('.loading-row span');

  function draw(bar, number, meter, ratio, label) {
    const p = Math.max(0, Math.min(1, ratio)), n = Math.round(p * 100);
    bar.style.transform = 'scaleX(' + p + ')';
    number.textContent = n + '%';
    meter.setAttribute('aria-valuenow', String(n));
    meter.setAttribute('aria-valuetext', label);
  }
  function preloadImage(url, keep) {
    return new Promise(resolve => {
      const img = new Image();
      let settled = false;
      const end = ok => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        img.onload = img.onerror = null;
        resolve(!!ok);
      };
      const timeout = setTimeout(() => end(false), IMAGE_TIMEOUT);
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') img.decode().then(() => end(true), () => end(false));
        else end(true);
      };
      img.onerror = () => end(false);
      keep?.push(img);
      img.src = url;
    });
  }
  async function preloadBatch(urls, progress, hold) {
    const queue = [...new Set((Array.isArray(urls) ? urls : []).filter(Boolean))];
    const total = queue.length;
    let count = 0, failed = 0;
    const worker = async () => {
      while (queue.length) {
        const url = queue.shift();
        const ok = await preloadImage(url, hold);
        count++;
        if (!ok) failed++;
        progress?.({ count, total, failed, url, ok });
      }
    };
    await Promise.all(Array.from({ length: Math.min(POOL, total) }, worker));
    return { count, total, failed };
  }
  function paint() {
    const progress = (list.length ? completed / list.length : 1) * 0.88
      + (engine === 'ready' ? 0.12 : 0);
    const label = !assetsReady
      ? 'Đang tải tài nguyên · ' + completed + '/' + list.length + (failures ? ' · ' + failures + ' tài nguyên lỗi' : '')
      : engine === 'pending' ? 'Đã tải tài nguyên · đang chuẩn bị trò chơi…'
        : engine === 'failed' ? 'Không thể chuẩn bị trò chơi.'
          : failures ? 'Sẵn sàng · ' + failures + ' tài nguyên lỗi, dùng dự phòng.' : 'Đã sẵn sàng.';
    draw(fill, pct, track, progress, label);
    if (phaseLabel) phaseLabel.textContent = label;
  }
  function finish(failed = false) {
    if (finished) return;
    finished = true;
    el.querySelector('.loading-video')?.pause();
    stopInitialHints();
    clearTimeout(engineDeadline);
    if (phaseLabel) phaseLabel.textContent = failed ? 'Trò chơi chưa sẵn sàng' : 'Hoàn tất chuẩn bị';
    if (!failed) {
      draw(fill, pct, track, 1, 'Tài nguyên và trò chơi đã sẵn sàng');
      tip.textContent = failures ? 'Đã sẵn sàng · ' + failures + ' tài nguyên dùng dự phòng.' : 'Hoàn tất chuẩn bị.';
    }
    el.setAttribute('aria-busy', 'false');
    el.classList.add('done');
    if (failed) {
      const note = doc.getElementById('engineNotice');
      if (note) {
        note.hidden = false;
        note.textContent = 'Trò chơi chưa thể mở. Vui lòng tải lại trang hoặc thử lại sau.';
      }
    } else root.dispatchEvent(new Event('hu:loaded'));
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
      retained.length = 0;
    }, 400);
  }
  function check() {
    paint();
    if (engine === 'failed') finish(true);
    else if (assetsReady && engine === 'ready') finish();
  }
  function engineReady(result = {}) {
    if (engine !== 'pending' || finished) return;
    engine = result.ready ? 'ready' : 'failed';
    check();
  }
  const engineDeadline = setTimeout(() => {
    if (engine === 'pending') engineReady({ ready: false });
  }, ENGINE_TIMEOUT);
  /* Giữ API cũ: tải ảnh rồi chạy start (tạo nhân vật). */
  const enter = (urls, start) => run({ urls }, result => typeof start === 'function' ? start(result) : undefined);
  root.HU_LOADER = {
    engineReady, enter, run,
    get status() { return { assetsDone: completed, assetsTotal: list.length, assetsFailed: failures, assetsReady, engine, finished }; }
  };

  const bg = new Image();
  bg.onload = () => el.classList.add('scene-ready');
  bg.onerror = () => {};
  bg.src = el.querySelector('.loading-video')?.poster || 'media/assets/backgrounds/loading_poster.webp';
  const initialVideo = el.querySelector('.loading-video');
  if (initialVideo && !root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
    initialVideo.play().catch(() => {});
  paint();
  preloadBatch(list, ({ count, failed }) => {
    completed = count;
    failures = failed;
    paint();
  }, retained).then(({ count, failed }) => {
    completed = count; failures = failed; assetsReady = true; check();
  }).catch(() => { assetsReady = true; engine = 'failed'; check(); });

  /* DIRECTOR: trang tải tiến trình dùng chung. Mọi bước vào/ra màn lớn (đăng nhập, vào game, tạo nhân vật) đi qua đây:
     đổi route sang `loading`, hiện tiến độ thật (tài nguyên + các bước của `task`), rồi trả về trang trước nếu task lỗi.
     task(result, report): report(ratio 0..1, nhãn) báo phần việc của task; result là kết quả tải ảnh. */
  async function run(options, task) {
    const { urls = [], label = 'Đang bước vào Hư Giới', assetShare = urls.length ? 0.88 : 0 } = options || {};
    const previous = root.HU_ROUTE?.page;
    const screen = el.cloneNode(true);
    const focusBefore = doc.activeElement;
    const panels = ['authGate', 'mainMenu', 'welcome', 'game'].map(id => doc.getElementById(id)).filter(Boolean);
    const prevInert = panels.map(p => p.inert);
    screen.id = 'gameLoading';
    screen.classList.remove('done');
    screen.classList.add('scene-ready');
    screen.setAttribute('aria-busy', 'true');
    screen.setAttribute('aria-label', label);
    screen.tabIndex = -1;
    screen.addEventListener('keydown', e => {
      if (e.key === 'Tab') e.preventDefault();
      e.stopPropagation();
    });
    const entryLabel = screen.querySelector('.loading-row span');
    entryLabel.textContent = 'Đang tải tài nguyên';
    const bar = screen.querySelector('.loading-fill');
    const number = screen.querySelector('.loading-pct');
    const meter = screen.querySelector('.loading-track');
    const status = screen.querySelector('.loading-tip');
    meter.setAttribute('aria-label', 'Tiến độ chuẩn bị');
    const hint = doc.createElement('p');
    hint.className = 'loading-hint';
    status.after(hint);
    const stopEntryHints = rotateHints(hint);
    const report = (ratio, text) => {
      draw(bar, number, meter, assetShare + (1 - assetShare) * Math.max(0, Math.min(1, ratio)), text);
      entryLabel.textContent = text;
      status.textContent = text + '…';
    };
    draw(bar, number, meter, 0, label);
    entryLabel.textContent = urls.length ? 'Đang tải tài nguyên' : label;
    status.textContent = urls.length ? 'Đang tải tài nguyên…' : label + '…';
    doc.body.appendChild(screen);
    root.HU_ROUTE?.go('loading');
    // Video loading phát ở mọi kích thước màn hình, kể cả lần mở trang đầu tiên.
    const video = screen.querySelector('.loading-video');
    if (video && !root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
      video.play().catch(() => {});
    else if (video) { video.removeAttribute('src'); video.load(); }
    doc.body.classList.add('loading-game');
    panels.forEach(p => { p.inert = true; });
    screen.focus({ preventScroll: true });
    try {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const result = urls.length ? await preloadBatch(urls, ({ count, total, failed }) => {
        draw(bar, number, meter, assetShare * (total ? count / total : 1), 'Đang tải tài nguyên · ' + count + '/' + total);
        status.textContent = 'Đang tải tài nguyên · ' + count + '/' + total + (failed ? ' · ' + failed + ' tài nguyên lỗi' : '');
      }) : { count: 0, total: 0, failed: 0 };
      if (urls.length) {
        draw(bar, number, meter, assetShare, 'Tài nguyên đã tải xong · đang chuẩn bị');
        status.textContent = 'Tài nguyên đã tải xong · đang chuẩn bị…';
      }
      const value = typeof task === 'function' ? await task(result, report) : undefined;
      draw(bar, number, meter, 1, 'Đã sẵn sàng');
      entryLabel.textContent = 'Hoàn tất chuẩn bị';
      status.textContent = result.failed ? 'Sẵn sàng · ' + result.failed + ' tài nguyên dùng dự phòng.' : 'Đã sẵn sàng.';
      return value;
    } finally {
      video?.pause();
      stopEntryHints();
      screen.setAttribute('aria-busy', 'false');
      screen.classList.add('done');
      await delay(180);
      screen.remove();
      doc.body.classList.remove('loading-game');
      panels.forEach((p, i) => { p.inert = prevInert[i] || (p.id === 'welcome' && !!root.HU_UI?.intro?.active); });
      // Task đã tự chuyển trang (menu/game/create) thì giữ; lỗi giữa chừng thì trở về trang trước.
      if (root.HU_ROUTE?.page === 'loading' && previous) root.HU_ROUTE.go(previous);
      if (focusBefore?.isConnected && focusBefore.getClientRects().length) focusBefore.focus({ preventScroll: true });
    }
  }

})();
