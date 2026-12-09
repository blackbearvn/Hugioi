import { describe, expect, it } from 'vitest';
import { parseContentBundle } from '../src/index.js';

const realm = { id: 'luyen_khi', name: 'Luyện Khí', order: 0 };

describe('parseContentBundle', () => {
  it('nhận bundle hợp lệ', () => {
    const bundle = parseContentBundle({ version: '2026-12-09', realms: [realm] });
    expect(bundle.realms).toHaveLength(1);
  });

  it('từ chối realm id trùng', () => {
    expect(() =>
      parseContentBundle({ version: '2026-12-09', realms: [realm, { ...realm }] })
    ).toThrow();
  });

  it('từ chối version sai định dạng', () => {
    expect(() => parseContentBundle({ version: 'v2', realms: [realm] })).toThrow();
  });

  it('từ chối thứ tự cảnh giới trùng', () => {
    expect(() =>
      parseContentBundle({
        version: '2026-12-09',
        realms: [realm, { id: 'truc_co', name: 'Trúc Cơ', order: 0 }]
      })
    ).toThrow();
  });
});
