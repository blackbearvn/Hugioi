/* Nghề phụ và Kinh Mạch Đồ: dùng chung cây asset theo chức năng. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const BASE = 'media/assets/';
  const MEDIA = Object.freeze({
    installed: true,
    base: BASE,
    backgrounds: Object.freeze({
      dan: BASE + 'backgrounds/workshops/dan_cac.webp',
      khi: BASE + 'backgrounds/workshops/lo_ren.webp',
      phu: BASE + 'backgrounds/rooms/ve_phu.webp'
    }),
    furnace: BASE + 'backgrounds/workshops/lo_dan.webp',
    workshop(gender, tab, animate = true) {
      const who = gender === 'nu' ? 'nu' : 'nam';
      const job = tab === 'khi' ? 'ren_vu_khi' : tab === 'phu' ? 've_phu' : 'luyen_dan';
      return BASE + 'characters/professions/' + who + '/' + job + (animate ? '' : '_tinh') + '.webp';
    },
    meridian(gender, tone = 'xanh') {
      const who = gender === 'nu' ? 'nu' : 'nam';
      return BASE + 'ui/meridians/' + who + '_' + (tone === 'vang' ? 'vang' : 'xanh') + '.webp';
    },
    // SVG có sẵn trong repository để đạo thể luôn hiển thị dù chưa cài gói WebP.
    meridianFallback(gender, tone = 'xanh') {
      const who = gender === 'nu' ? 'nu' : 'nam';
      return BASE + 'ui/meridians/' + who + '_' + (tone === 'vang' ? 'vang' : 'xanh') + '_du_phong.svg';
    }
  });
  root.HU_CUSTOM_MEDIA = MEDIA;
export default MEDIA;
export { MEDIA as 'module.exports' };
