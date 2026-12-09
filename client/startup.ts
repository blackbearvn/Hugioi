import './config/public';
import scripts from 'virtual:hu-classic-scripts';

// Đăng nhập (landing-entry) không cần dữ liệu, engine hay các cửa sổ game.

let gameLoading: Promise<void> | undefined;

function prepareGame(): Promise<void> {
  // Không chạy lại một engine đã nạp dở nếu có lỗi mạng; yêu cầu tải lại trang.
  return gameLoading ??= Promise.all(scripts.map(loadClassic))
    .then(() => import('./engine-entry.js'))
    .then(() => import('./session-entry.js'))
    .then(() => import('./ui-entry.js'))
    .then(() => {
      if (!window.HU_GAME?.READY || !window.HU_UI?.booted)
        throw new Error('Không tải được trò chơi. Hãy tải lại trang.');
    }).catch(() => {
      throw new Error('Không tải được trò chơi. Hãy tải lại trang.');
    });
}

function loadClassic(src: (typeof scripts)[number]): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.async = false;
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Không tải được ${src}`));
    document.head.append(script);
  });
}

async function start(): Promise<void> {
  const config = globalThis.HU_PUBLIC_CONFIG;
  window.HU_API_BASE = import.meta.env.MODE === 'ci' ? '/api/v1' :
    config?.supabaseUrl ? `${config.supabaseUrl}/functions/v1/api` : '/api/v1';
  window.HU_AUTH_MODE = 'direct';
  // async=false giữ thứ tự thực thi dù trình duyệt tải các script song song.
  await import('./landing-entry.js');
  if (!window.HU_AUTH) throw new Error('Không tải được đăng nhập.');
  window.HU_AUTH.boot({ prepareGame });
  // Màn đầu đã sẵn sàng; engine được chờ riêng trước khi mở phiên chơi.
  window.HU_LOADER?.engineReady({ ready: true });
}

void start().catch(error => {
  window.HU_LOADER?.engineReady({ ready: false });
  const loading = document.getElementById('loading');
  if (loading) loading.hidden = true;
  const notice = document.getElementById('engineNotice');
  if (notice) {
    notice.hidden = false;
    notice.textContent = 'Không tải được trò chơi. Hãy tải lại trang.';
  }
  console.error(error);
});
