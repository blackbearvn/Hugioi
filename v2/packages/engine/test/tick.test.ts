import { describe, expect, it } from 'vitest';
import { tickCultivation } from '../src/index.js';

describe('tickCultivation', () => {
  it('cộng tu vi theo thời gian', () => {
    const result = tickCultivation({ qi: 10, ratePerSecond: 2, lastTickAt: 1_000 }, 4_000);
    expect(result.gained).toBe(6);
    expect(result.qi).toBe(16);
    expect(result.elapsedSeconds).toBe(3);
  });

  it('không lùi thời gian khi đồng hồ client nhỏ hơn', () => {
    const result = tickCultivation({ qi: 10, ratePerSecond: 2, lastTickAt: 5_000 }, 4_000);
    expect(result.gained).toBe(0);
    expect(result.qi).toBe(10);
    expect(result.lastTickAt).toBe(5_000);
  });

  it('từ chối mốc thời gian không hữu hạn', () => {
    expect(() =>
      tickCultivation({ qi: 0, ratePerSecond: 1, lastTickAt: 0 }, Number.NaN)
    ).toThrow(TypeError);
  });
});
