/* Chọn khung giao diện theo kích thước cửa sổ; shell và kiểm thử dùng cùng một luật. */
export function pickLayout(width, height) {
  const w = Number(width) || 0;
  const h = Number(height) || 1;
  const ratio = w / h;
  return ratio < 0.85 ? 'portrait' :
    ((w >= 900 && ratio >= 1.15) || (w >= 700 && h <= 520 && ratio >= 1.5)) ? 'wide' : 'landscape';
}
