/**
 * Linh căn: dữ liệu trong `data/roots.ts`, hàm hiển thị/suy luận ở đây.
 * Port từ `data/roots.js` legacy.
 */
import { ROOTS } from './data/roots.js';

interface DiLinhCan {
  readonly name: string;
  readonly from: readonly number[];
  readonly role: string;
  readonly desc: string;
  readonly effects: Readonly<Record<string, number>>;
}

const DI_LINH_CAN_INDEX = ROOTS.DI_LINH_CAN as unknown as Readonly<Record<string, DiLinhCan>>;

export { ROOTS };
export const ELEMENTS = ROOTS.ELEMENTS;
export const DI_KEYS = ROOTS.DI_KEYS;
export const DI_LINH_CAN = ROOTS.DI_LINH_CAN;
export const CHAOS = ROOTS.CHAOS;
export const ROOT_GROUPS = ROOTS.GROUPS;
export const ROOT_TYPES = ROOTS.TYPES;

/** Tên đầy đủ: Dị theo biến thể ("Băng Linh Căn"), loại đặc biệt viết hoa. */
export function rootLabel(type: string, sub?: string | null): string {
  if (type === 'Dị') {
    return (sub && DI_LINH_CAN_INDEX[sub] ? DI_LINH_CAN_INDEX[sub]!.name + ' ' : 'Dị ') + 'Linh Căn';
  }
  if (type === 'Vô') return 'Vô linh căn';
  return type === 'Hỗn Độn' ? type + ' Linh Căn' : type + ' linh căn';
}

/** Hệ gốc được ngũ hành nâng lên 50+ của Dị (dùng khi bản lưu cũ chưa có rootSub). */
export function diFromRoots(roots: readonly number[]): string {
  const i = roots.reduce((b, v, k) => (v > roots[b]! ? k : b), 0);
  return ['loi', 'phong', 'bang', 'loi', 'doc'][i]!;
}
