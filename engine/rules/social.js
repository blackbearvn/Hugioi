/* Miền luật: social — đạo lữ người chơi thật (đồng bộ qua máy chủ), không có NPC mô phỏng. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'social';
  const commands = Object.freeze([]);

  function install(API) {
    const H = API, { PARTNER } = H;

    Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
      partnerDef() { return this.s.social.partner?.kind === 'player' ? this.s.social.partner : null; },
      /* Cộng dồn tốc độ tu từ đạo lữ: nền + phần theo tình nghĩa. */
      partnerRate() {
        const p = this.s.social.partner;
        return p?.kind === 'player' ? PARTNER.rateBase + PARTNER.rateAffinity * Math.min(100, p.affinity) / 100 : 0;
      },
      discussGain() { return Math.max(1, Math.floor(this.need() * .02)); }
    }));
  }

  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
