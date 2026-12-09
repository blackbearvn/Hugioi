/**
 * Ngưỡng quay phẩm chất dùng chung cho luyện đan/linh điền.
 *
 * Chép từ `data/schema.js` legacy: `QUALITY_ROLL_THRESHOLDS` và hai hàm quy đổi
 * `qualityForRoll` / `subForQuality`. Điểm 0-1 -> quality 1-5; `sub` là chỉ số
 * 0-4 đang dùng trong inventory, giá và chế tạo.
 */

export const QUALITY_ROLL_THRESHOLDS = [0.4, 0.65, 0.85, 0.96] as const;

/** Điểm quay 0-1 -> phẩm chất 1-5. Trả `null` khi điểm không hữu hạn. */
export function qualityForRoll(roll: unknown): number | null {
  const value = Number(roll);
  if (!Number.isFinite(value)) return null;
  let quality = 1;
  for (const threshold of QUALITY_ROLL_THRESHOLDS) {
    if (value >= threshold) quality += 1;
  }
  return quality;
}

/** Phẩm chất 1-5 -> `sub` 0-4. */
export function subForQuality(quality: number | null): number | null {
  return Number.isInteger(quality) && quality !== null && quality >= 1 && quality <= 5
    ? quality - 1
    : null;
}

/** `sub` 0-4 -> phẩm chất 1-5. */
export function qualityForSub(sub: number | null): number | null {
  return Number.isInteger(sub) && sub !== null && sub >= 0 && sub <= 4 ? sub + 1 : null;
}
