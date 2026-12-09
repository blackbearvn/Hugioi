/* Tín hiệu giao diện có thể bị vượt; không dùng làm bằng chứng gian lận. */
const DEFAULT_GAP = 240;

export function isGuardExemptHost(host = typeof location !== 'undefined' ? location.hostname : '') {
  const value = String(host).toLowerCase().replace(/^\[|\]$/g, '');
  return value === 'localhost' || value === '127.0.0.1' || value === '127.0.0.2' ||
    value === '::1' || value.endsWith('.localhost') || value.endsWith('.local') ||
    value === 'staging.hugioi.net' || value.includes('staging.');
}

function sideOf(frame, gap) {
  const width = Number(frame.outerWidth) - Number(frame.innerWidth);
  const height = Number(frame.outerHeight) - Number(frame.innerHeight);
  const dpr = Number(frame.dpr);
  if (Number.isFinite(Number(frame.scale)) && Math.abs(Number(frame.scale) - 1) > 0.08) return '';
  // Desktop browser zoom changes devicePixelRatio and the CSS viewport together.
  // If normalising outer dimensions removes the gap, it is zoom, not a dock.
  const zoomWidth = Number.isFinite(dpr) && Math.abs(dpr - 1) > 0.05 && Math.abs(Number(frame.outerWidth) / dpr - Number(frame.innerWidth)) < gap;
  const zoomHeight = Number.isFinite(dpr) && Math.abs(dpr - 1) > 0.05 && Math.abs(Number(frame.outerHeight) / dpr - Number(frame.innerHeight)) < gap;
  if (width >= gap && !zoomWidth) return 'width';
  if (height >= gap && !zoomHeight) return 'height';
  return '';
}

export function createDevtoolsProbe({ confirmTicks = 3, gap = DEFAULT_GAP } = {}) {
  let streak = 0, lastSide = '';
  return {
    sample(frame = {}) {
      const valid = frame.active !== false && frame.visible !== false && frame.coarse !== true &&
        Number(frame.innerWidth) > 0 && Number(frame.innerHeight) > 0;
      const side = valid ? sideOf(frame, gap) : '';
      const rawGap = side === 'width' ? Number(frame.outerWidth) - Number(frame.innerWidth) : Number(frame.outerHeight) - Number(frame.innerHeight);
      const signature = side ? side + ':' + Math.round(rawGap / 64) : '';
      if (!side || signature !== lastSide) streak = side ? 1 : 0;
      else streak++;
      lastSide = signature;
      if (streak >= confirmTicks) { streak = 0; return true; }
      return false;
    },
    reset() { streak = 0; lastSide = ''; }
  };
}
