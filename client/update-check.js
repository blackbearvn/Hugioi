/* HƯ GIỚI · BÁO CÓ BẢN MỚI
   Mỗi lần build ghi /version.json. Trang đang mở nhớ mã build của mình, hỏi lại định kỳ và khi quay lại tab;
   nếu máy chủ trả mã khác thì hiện thanh "Tải lại", không bao giờ tự tải lại giữa lúc đang chơi. */
const root = typeof window !== 'undefined' ? window : globalThis;

export function createUpdateCheck({ build, fetchImpl, doc, storage, reload, every = 300000, setTimer = (fn, ms) => root.setInterval(fn, ms) }) {
  let bar = null, forced = false, shownFor = '';
  const dismissed = () => { try { return storage?.getItem('huUpdateDismissed') || ''; } catch { return ''; } };
  const remember = id => { try { storage?.setItem('huUpdateDismissed', id); } catch { /* bỏ qua */ } };

  function show(latest, required) {
    if (!doc || (!required && (latest === shownFor || latest === dismissed()))) return;
    shownFor = latest;
    if (!bar) {
      bar = doc.createElement('div');
      bar.className = 'hu-update';
      bar.setAttribute('role', 'status');
      bar.setAttribute('aria-live', 'polite');
      doc.body.append(bar);
    }
    bar.hidden = false;
    bar.innerHTML = '<span></span><button type="button" class="hu-update-go">Tải lại</button>' +
      (required ? '' : '<button type="button" class="hu-update-later" aria-label="Để sau">×</button>');
    bar.firstChild.textContent = required ? 'Trò chơi đã có bản mới. Hãy tải lại để tiếp tục.' : 'Có bản cập nhật mới.';
    bar.querySelector('.hu-update-go').onclick = () => reload();
    const later = bar.querySelector('.hu-update-later');
    if (later) later.onclick = () => { remember(latest); bar.hidden = true; };
  }

  async function check() {
    if (!build) return false;
    try {
      const response = await fetchImpl('/version.json', { cache: 'no-store', credentials: 'omit' });
      if (!response.ok) return false;
      const info = await response.json();
      const latest = typeof info?.build === 'string' ? info.build : '';
      if (latest && latest !== build) { show(latest, forced); return true; }
    } catch { /* mạng lỗi hoặc môi trường không có version.json: bỏ qua */ }
    return false;
  }

  return {
    check,
    /* Máy chủ từ chối giao diện cũ: bắt buộc tải lại, không cho để sau. */
    required() { forced = true; show('required', true); },
    start() {
      setTimer(check, every);
      doc?.addEventListener?.('visibilitychange', () => { if (!doc.hidden) check(); });
      root.addEventListener?.('online', check);
      check();
    }
  };
}

const build = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_BUILD_ID) || '';
if (typeof document !== 'undefined' && build) {
  let storage = null;
  try { storage = root.sessionStorage; } catch { /* bỏ qua */ }
  const updater = createUpdateCheck({ build, fetchImpl: (...args) => root.fetch(...args), doc: document, storage, reload: () => root.location.reload() });
  root.addEventListener('hu:client-outdated', () => updater.required());
  updater.start();
}
