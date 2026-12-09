import { describe, expect, it } from 'vitest';
import { BALANCE } from '../src/data/balance.js';
import { BODY } from '../src/data/body.js';
import { ROOTS } from '../src/data/roots.js';

/**
 * Kiểm tra tính toàn vẹn của dữ liệu tĩnh đã port. Các bảng này được sinh từ
 * legacy nên test ở đây bắt lỗi copy/format và những bất biến mà engine dựa vào.
 */
describe('dữ liệu cân bằng', () => {
  it('các bảng theo cảnh giới cùng độ dài', () => {
    const n = BALANCE.REALMS.length;
    expect(BALANCE.STAGES).toHaveLength(n);
    expect(BALANCE.BOLTS).toHaveLength(n);
    expect(BALANCE.COIN_OF_REALM).toHaveLength(n);
  });

  it('mỗi cảnh giới có ít nhất một tiểu cảnh', () => {
    for (const stages of BALANCE.STAGES) expect(stages).toBeGreaterThan(0);
  });

  it('bảng đan không trùng id', () => {
    const ids = BALANCE.DAN_TABLE.map((row) => row[0]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('mỗi loại đan trong bảng đều có mô tả', () => {
    for (const row of BALANCE.DAN_TABLE) {
      expect(BALANCE.DAN_LOAI[row[3] as keyof typeof BALANCE.DAN_LOAI]).toBeTruthy();
    }
  });
});

describe('dữ liệu Thể tu', () => {
  it('có 9 đại cảnh giới, 3 tiểu cảnh mỗi bậc', () => {
    expect(BODY.REALMS).toHaveLength(9);
    expect(BODY.SLOTS).toHaveLength(9);
    expect(BODY.STAGES).toBe(3);
    expect(BODY.STAGE_NAMES).toHaveLength(3);
  });

  it('đủ 108 khiếu và không trùng id', () => {
    expect(BODY.ACUPOINTS).toHaveLength(108);
    const ids = BODY.ACUPOINTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('mỗi khiếu trỏ tới nhóm hợp lệ', () => {
    for (const acupoint of BODY.ACUPOINTS) {
      expect(BODY.ACUPOINT_GROUPS[acupoint.group]).toBeTruthy();
    }
  });

  it('mốc phi thăng nằm trong phạm vi cảnh giới', () => {
    for (const ascension of BODY.ASCENSION) {
      expect(ascension.at).toBeGreaterThan(0);
      expect(ascension.at).toBeLessThanOrEqual(BODY.REALMS.length);
    }
  });
});

describe('dữ liệu linh căn', () => {
  it('DI_KEYS khớp DI_LINH_CAN', () => {
    expect([...ROOTS.DI_KEYS].sort()).toEqual(Object.keys(ROOTS.DI_LINH_CAN).sort());
  });

  it('mỗi loại linh căn trỏ tới nhóm hợp lệ', () => {
    const groupIds = new Set(ROOTS.GROUPS.map((g) => g.id));
    for (const type of Object.values(ROOTS.TYPES)) {
      expect(groupIds.has(type.group)).toBe(true);
    }
  });

  it('hệ gốc của Dị nằm trong ngũ hành', () => {
    for (const di of Object.values(ROOTS.DI_LINH_CAN)) {
      for (const from of di.from) {
        expect(from).toBeGreaterThanOrEqual(0);
        expect(from).toBeLessThan(ROOTS.ELEMENTS.length);
      }
    }
  });
});
