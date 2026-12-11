/* Hằng số xã hội người chơi thật: nhịp đấu trường, chi phí lễ vật và đạo lữ. */
const root = typeof window !== 'undefined' ? window : globalThis;

const PVP_CD = 25000;
const giftCost = f => 120 + f.realm * 90;
/* Đạo lữ: kết duyên với người chơi khác qua máy chủ. Bonus tốc độ tu theo tình nghĩa; song tu có hồi chiêu; ly duyên phải chờ mới kết lại. */
const PARTNER = { minAffinity: 80, bindMult: 6, songTuCd: 600000, songTuMult: 3, rateBase: .03, rateAffinity: .05, breakAffinity: 30, rebindCd: 864e5 };
const API = { PARTNER, PVP_CD, giftCost };
root.HU_SOCIAL_DATA = API; export default API;
export { API as 'module.exports' };
