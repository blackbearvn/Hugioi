/**
 * Engine thuần: không DOM, không mạng, không timer, không random ẩn.
 * Dùng chung cho client (dự đoán/hiển thị) và server (quyết định).
 *
 * Đây là mầm của Phase 1: các module luật hiện có trong `engine/` sẽ được
 * chuyển dần vào package này, kèm test và schema.
 */
export const ENGINE_VERSION = 1;

export * from './formulas.js';
export * from './character.js';

export interface CultivationTick {
  qi: number;
  ratePerSecond: number;
  lastTickAt: number;
}

export interface TickResult extends CultivationTick {
  gained: number;
  elapsedSeconds: number;
}

export function tickCultivation(state: CultivationTick, now: number): TickResult {
  if (!Number.isFinite(now)) throw new TypeError('now phải là số hữu hạn');
  if (
    !Number.isFinite(state.qi) ||
    !Number.isFinite(state.ratePerSecond) ||
    !Number.isFinite(state.lastTickAt)
  ) {
    throw new TypeError('Trạng thái tu luyện không hợp lệ');
  }

  const elapsedMs = Math.max(0, now - state.lastTickAt);
  const elapsedSeconds = elapsedMs / 1000;
  const gained = Math.max(0, state.ratePerSecond) * elapsedSeconds;

  return {
    qi: state.qi + gained,
    ratePerSecond: state.ratePerSecond,
    lastTickAt: Math.max(state.lastTickAt, now),
    gained,
    elapsedSeconds
  };
}
