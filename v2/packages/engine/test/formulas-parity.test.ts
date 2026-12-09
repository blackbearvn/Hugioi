import { describe, expect, it } from 'vitest';
import { ROOTS, diFromRoots, rootLabel } from '@hu-gioi/content/roots';
import * as character from '../src/character.js';
import { FORMULAS } from '../src/index.js';
import golden from './golden/formulas.json';
import { buildProbes } from './probes.mjs';

/**
 * Parity test khóa hành vi của `data/formulas.js` legacy: cùng bộ probe, cùng
 * đầu vào, kết quả phải trùng tuyệt đối (kể cả sai số dấu phẩy động, vì bản
 * port giữ nguyên thứ tự phép tính).
 */
describe('formulas parity với engine legacy', () => {
  const actual = buildProbes(FORMULAS as unknown as Record<string, unknown>, {
    roots: { ...ROOTS, label: rootLabel, diFromRoots },
    character: character as unknown as Record<string, unknown>
  });
  const expected = golden as unknown as Record<string, unknown>;

  it('cùng bộ nhóm probe', () => {
    expect(Object.keys(actual).sort()).toEqual(Object.keys(expected).sort());
  });

  it('bề mặt export khớp từng khóa', () => {
    const legacyKeys = expected.__keys as string[];
    expect(Object.keys(FORMULAS).sort()).toEqual(legacyKeys);
  });

  for (const key of Object.keys(expected)) {
    if (key === '__keys') continue;
    it(`nhóm ${key}`, () => {
      expect(actual[key], key).toEqual(expected[key]);
    });
  }
});
