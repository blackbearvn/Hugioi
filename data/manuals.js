// @ts-nocheck - bảng dữ liệu: kiểu hợp nhất do suy luận, không phải lỗi thật
/* Công pháp và bí tịch: phân hệ, số ô, chiêu thức ngoại tu, đan hiếm.
   Thuần dữ liệu và hàm tính, không đọc trạng thái người chơi. Engine và giao diện cùng dùng file này.
   Ba hệ:
   - ngoai: ngoại tu (4 ô), skill chủ động đặt vào ô, thi triển khi chiến đấu (tiêu hao linh lực, có hồi chiêu).
   - noi:   nội tu (4 ô), skill bị động, đặt vào ô thì luôn có hiệu lực (tốc độ tu, sinh lực, phòng ngự).
   - nghe:  bí tịch nghề (luyện đan, luyện pháp bảo, vẽ phù), không chiếm ô; học xong là mở nghề.
   Phẩm chất sách (sub: 0 hạ đến 4 tuyệt) mở 1–5 kỹ năng; cảnh giới (tier) quyết định độ mạnh. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const SCHOOLS = Object.freeze({
    ngoai: { id: 'ngoai', label: 'Ngoại tu', mode: 'chủ động', note: 'Đặt vào ô để thi triển khi chiến đấu.' },
    noi: { id: 'noi', label: 'Nội tu', mode: 'bị động', note: 'Đặt vào ô, luôn có hiệu lực khi vận hành.' },
    nghe: { id: 'nghe', label: 'Bí tịch nghề', mode: 'nghề', note: 'Không chiếm ô; học xong là mở nghề.' }
  });
  const TRADES = Object.freeze({ dan: 'Luyện đan', khi: 'Luyện pháp bảo', phu: 'Vẽ phù lục' });
  const QUALITY = Object.freeze(['Hạ phẩm', 'Trung phẩm', 'Thượng phẩm', 'Cực phẩm', 'Tuyệt phẩm']);
  const MAX_SLOTS = 4;
  const MAX_SKILLS = 5;

  /* Mỗi đạo thân có đủ bốn ô ngoại tu và bốn ô nội tu ngay từ đầu, không phụ thuộc cảnh giới.
     Tham số realm giữ lại để các nơi gọi cũ không phải đổi chữ ký. */
  function slots() {
    return { ngoai: MAX_SLOTS, noi: MAX_SLOTS };
  }

  /* Sách thuộc hệ nào. x là vật phẩm kind 'BT'. */
  function school(x) {
    if (!x || x.kind !== 'BT') return null;
    if (x.system2?.school) return x.system2.school;
    const d = x.design;
    if (d?.group === 'công pháp') return 'ngoai';
    if (d?.group === 'bí tịch') return d['thể loại'] === 'luyện khí' ? 'noi' : 'nghe';
    if (x.effect === 'TOC' || x.effect === 'PHONG') return 'noi';
    if (x.effect === 'DAN') return 'nghe';
    return 'ngoai';
  }

  /* Danh mục của sách: Công pháp lo chiến đấu (tấn công, phòng thủ); Bí tịch lo nghề và rèn luyện, không đánh nhau.
     Công pháp = mọi sách ngoại tu, cộng sách nội tu có hiệu ứng phòng thủ (PHONG). */
  function kindOf(x) {
    if (!x || x.kind !== 'BT') return null;
    return school(x) === 'ngoai' || x.effect === 'PHONG' ? 'Công pháp' : 'Bí tịch';
  }

  /* Nghề của bí tịch nghề: dan | khi | phu, hoặc null. */
  function trade(x) {
    if (x?.system2?.trade) return x.system2.trade;
    if (school(x) !== 'nghe') return null;
    const t = x.design?.['thể loại'];
    if (t === 'luyện pháp bảo') return 'khi';
    if (t === 'vẽ phù lục') return 'phu';
    return 'dan';
  }

  /* Phẩm chất sách nhân lên độ mạnh chiêu thức: hạ 1.0, trung 1.3, thượng 1.6, cực 1.9, tuyệt 2.2. */
  const quality = x => 1 + .3 * Math.max(0, Math.min(4, Number(x?.sub) || 0));

  /* Chiêu thức của ngoại tu. Trả về mô tả thuần: engine nhân thêm độ thuần thục và lệch cảnh giới.
     kind: attack | guard | heal | evade. mpPct là phần trăm linh lực tối đa. */
  function baseSkillOf(x) {
    if (school(x) !== 'ngoai') return null;
    const d = x.design || {}, q = quality(x), tier = Math.max(0, Number(x.tier) || 0);
    const base = {
      element: d['hệ'] || 'không hệ',
      cooldown: Number(d['hồi chiêu (giây)']) || 5 + Math.min(10, tier),
      mpPct: Math.min(.3, .06 + .012 * tier)
    };
    if (d['công dụng'] === 'phòng ngự' || d.def_bonus)
      return { ...base, kind: 'guard', value: (d.def_bonus || 15) * q, seconds: Number(d['thời gian buff (giây)']) || 6 };
    if (d.heal) return { ...base, kind: 'heal', value: d.heal * q };
    if (d['buff stat'] === 'eva')
      return { ...base, kind: 'evade', value: (Number(d['buff giá trị']) || 15) * q, seconds: Number(d['thời gian buff (giây)']) || 10 };
    return { ...base, kind: 'attack', multiplier: (Number(d.atk_multiplier) || 1.2 + .15 * tier) * q };
  }

  const ATTACK_NAMES = Object.freeze({
    kim: ['Kiếm Khí', 'Ngự Kiếm Thuật', 'Kiếm Khí Tung Hoành', 'Vạn Kiếm Quy Tông', 'Tru Tiên Kiếm Trận'],
    'mộc': ['Mộc Linh', 'Thanh Mộc Chưởng', 'Vạn Mộc Xuyên Tâm', 'Thanh Mộc Long Quyết', 'Vạn Mộc Quy Nguyên'],
    'thủy': ['Thủy Tiễn', 'Thủy Long Thuật', 'Hải Triều Quyết', 'Thanh Long Xuất Hải', 'Vạn Hải Quy Tông'],
    'hỏa': ['Hỏa Cầu', 'Liệt Diễm Chưởng', 'Hỏa Long Thuật', 'Cửu U Minh Hỏa', 'Phần Thiên Diệt Địa'],
    'thổ': ['Phá Thạch', 'Sơn Nhạc Chưởng', 'Thiên Thạch Vẫn Lạc', 'Sơn Hà Trấn Áp', 'Càn Khôn Trấn Thế'],
    'băng': ['Hàn Khí', 'Hàn Băng Chưởng', 'Băng Long Phá', 'Băng Phong Vạn Lý', 'Băng Phong Kiếm Vực'],
    'lôi': ['Lôi Kích', 'Ngũ Lôi Chính Pháp', 'Tử Điện Kiếm Quyết', 'Cửu Thiên Thần Lôi', 'Diệt Thế Thiên Lôi'],
    'phong': ['Phong Nhận', 'Phong Nhận Trảm', 'Cuồng Phong Quyển', 'Hư Không Trảm', 'Phong Thần Hàng Thế'],
    'ám': ['U Ảnh', 'U Minh Quỷ Trảo', 'Diệt Hồn Châm', 'Thần Hồn Xuất Khiếu', 'Huyết Sát Ma Công'],
    'quang': ['Quang Mang', 'Thiên Quang Chưởng', 'Thiên Quang Phá Chướng', 'Kim Long Phá Thiên', 'Chu Thiên Tinh Đấu Trận']
  });
  const NAMES = Object.freeze({
    attack: ['Khởi Thức', 'Phá Không Chưởng', 'Linh Khí Quán Đỉnh', 'Thiên Địa Phá', 'Thiên Ngoại Phi Tiên'],
    guard: ['Hộ Thể', 'Hộ Thân Linh Thuẫn', 'Kim Cương Hộ Thể', 'Huyền Vũ Hộ Thể', 'Bất Động Kim Thân'],
    heal: ['Hồi Nguyên', 'Hồi Xuân Thuật', 'Sinh Sinh Bất Tức', 'Vạn Mộc Hồi Xuân', 'Phượng Hoàng Niết Bàn'],
    evade: ['Khinh Thân', 'Phong Thần Bộ', 'Thuấn Di Thuật', 'Không Gian Na Di', 'Hư Giới Chi Môn'],
    passive: ['Nhập Định', 'Dẫn Khí', 'Linh Tức', 'Chu Thiên', 'Thiên Nhân Hợp Nhất'],
    passiveGuard: ['Hộ Mạch', 'Ngưng Giáp', 'Linh Thể', 'Kim Thân', 'Bất Diệt Đạo Thể']
  });
  function skillCount(x) {
    const sc = school(x);
    if (sc === 'ngoai' && x.system2?.skills) return Math.min(MAX_SKILLS, 1 + Math.max(0, Math.min(4, Number(x.sub) || 0)));
    return sc === 'ngoai' || sc === 'noi' ? Math.min(MAX_SKILLS, 1 + Math.max(0, Math.min(4, Math.floor(Number(x.sub) || 0)))) : 0;
  }
  /* Kỹ năng 2.0 khai báo sẵn tên, loại, MP, hồi chiêu và rider.
     Hạ mở tầng 1; mỗi phẩm mở thêm một tầng, tối đa 5. Chiêu cuối chỉ dùng một lần mỗi trận. */
  function systemSkill(x, skillIndex) {
    const raw = x.system2?.skills?.[skillIndex];
    if (!raw) return null;
    const k = { ...raw, index: skillIndex, id: 'skill_' + (skillIndex + 1), qualityRequired: skillIndex + 1,
      cooldown: (Number(raw.cooldown) || 6) + (Number(raw.tier) || skillIndex + 1),
      mpPct: Math.min(.45, raw.mpPct * (1 + .1 * (Number(raw.tier) || skillIndex + 1))),
      element: raw.element || x.system2.element || 'không hệ' };
    /* 2.0 ghi hồi phục theo tỉ lệ HP tối đa (0–1). Engine dùng healPct để nhân với HP thật. */
    if (raw.kind === 'heal' && Number(raw.value) > 0 && Number(raw.value) < 1) {
      k.healPct = Number(raw.value);
      k.value = 0;
    }
    return k;
  }
  function skillOf(x, skillIndex = 0) {
    if (!Number.isInteger(skillIndex) || skillIndex < 0 || skillIndex >= skillCount(x)) return null;
    if (x.system2?.skills) return systemSkill(x, skillIndex);
    const base = baseSkillOf(x);
    if (!base) return null;
    const names = base.kind === 'attack' ? ATTACK_NAMES[base.element] || NAMES.attack : NAMES[base.kind];
    const k = { ...base, index: skillIndex, id: 'skill_' + (skillIndex + 1),
      name: names[skillIndex],
      qualityRequired: skillIndex + 1,
      mpPct: Math.min(.45, base.mpPct * (1 + .18 * skillIndex)),
      cooldown: base.cooldown + skillIndex * 2 };
    if (base.multiplier) k.multiplier = base.multiplier * (1 + .15 * skillIndex);
    if (base.value) k.value = base.value * (1 + .18 * skillIndex);
    if (base.seconds) k.seconds = base.seconds + skillIndex;
    return k;
  }
  function skillsOf(x) {
    const count = skillCount(x);
    if (school(x) === 'ngoai') return Array.from({ length: count }, (_, i) => skillOf(x, i)).filter(Boolean);
    if (school(x) !== 'noi') return [];
    const stat = x.system2?.stat;
    const guard = x.effect === 'PHONG' || stat === 'guard' || stat === 'controlResist';
    const names = guard ? NAMES.passiveGuard : NAMES.passive;
    // Các kỹ năng nội tu cùng vận hành, phân chia hiệu lực của sách.
    // Tổng phần đóng góp luôn là 1 để không nhân toàn bộ nội công thêm 5 lần.
    return Array.from({ length: count }, (_, i) => ({ id: 'skill_' + (i + 1), index: i, name: names[i], kind: 'passive',
      qualityRequired: i + 1, share: 1 / count, element: x.system2?.element || x.design?.['hệ'] || 'không hệ',
      description: x.system2?.effect || (guard ? 'Hợp vận nội công, bồi bổ sinh lực và phòng thủ.' : 'Hợp vận nội công, tăng tốc độ tu luyện.') }));
  }
  const cooldownKey = (code, skillIndex = 0) => skillIndex === 0 ? code : code + ':skill:' + skillIndex;
  function cooldownRef(key) {
    const m = /^(.*):skill:([1-4])$/.exec(key);
    return m ? { code: m[1], skillIndex: Number(m[2]) } : { code: key, skillIndex: 0 };
  }
  function describeSkill(k, power = 1) {
    if (!k) return '';
    if (k.kind === 'passive') return k.description + ' Góp ' + (k.share * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '% hiệu lực của công pháp.';
    if (k.kind === 'utility') return (k.cleanse || 'Giải hiệu ứng xấu') + ' · hồi ' + k.cooldown + ' giây';
    const effect = k.kind === 'attack' ? 'Sát thương ×' + attackMultiplier(k, power).toFixed(2)
      : k.kind === 'heal' ? (k.healPct ? 'Hồi ' + Math.round(k.healPct * 100) + '% HP' : 'Hồi ' + Math.round(k.value * power) + ' sinh lực')
        : k.kind === 'guard' ? '+' + Math.round(k.value * power) + ' phòng thủ'
          : '+' + Math.round(k.value * power) + '% né tránh';
    return effect + (k.seconds ? ' trong ' + k.seconds + ' giây' : '') + ' · hồi ' + k.cooldown + ' giây';
  }

  /* Thuần thục/lệch bậc giảm phần sát thương thêm của chiêu, không giảm đòn nền.
     Sách cũ vì thế tiến dần về đòn thường; sách đúng bậc mới học đã có ích. */
  const attackMultiplier = (skill, power = 1) => 1 + Math.max(0, (skill?.multiplier || 1) - 1) * Math.max(0, power);

  /* Đan hiếm: cần bí tịch luyện đan đủ cấp. Cấp sách = tier*4 + sub.
     2.0 đổi cổng từ 2*tier+4 xuống tier+2; sách phẩm cao bù được cảnh giới thấp hơn. */
  const RARE_EFFECTS = Object.freeze(['KIEP', 'THO_NGUYEN', 'DOT_PHA', 'CUNG_CO']);
  function isRarePill(x) {
    if (!x || x.kind !== 'PILL') return false;
    if (x.effect === 'KIEP' || x.effect === 'THO_NGUYEN') return true;
    return RARE_EFFECTS.includes(x.effect) && x.tier >= 3;
  }
  const rank = x => Number.isInteger(x?.system2?.rank) ? x.system2.rank : (Number(x?.tier) || 0) * 4 + (Number(x?.sub) || 0);
  const pillNeed = x => (Number(x?.tier) || 0) + 2;
  /* learnedItems: danh sách vật phẩm bí tịch đã lĩnh ngộ. */
  function pillGate(pill, learnedItems) {
    if (!isRarePill(pill)) return { rare: false, ok: true, need: 0, have: 0 };
    const have = Math.max(-1, ...learnedItems.filter(m => trade(m) === 'dan').map(rank));
    return { rare: true, ok: have >= pillNeed(pill), need: pillNeed(pill), have };
  }

  /* Mô tả ngắn cho giao diện. */
  function describe(x) {
    const sc = school(x);
    if (sc === 'ngoai') {
      const k = skillOf(x);
      if (!k) return x.description || 'Công pháp ngoại tu.';
      if (k.kind === 'attack') return `Chiêu công kích · sát thương ×${k.multiplier.toFixed(2)} · hồi ${k.cooldown}s`;
      if (k.kind === 'guard') return `Thủ thế · +${Math.round(k.value)} phòng ngự trong ${k.seconds}s · hồi ${k.cooldown}s`;
      if (k.kind === 'heal') return (k.healPct ? `Hồi ${Math.round(k.healPct * 100)}% HP` : `Hồi sinh lực ${Math.round(k.value)}`) + ` · hồi ${k.cooldown}s`;
      if (k.kind === 'utility') return (k.cleanse || 'Giải hiệu ứng xấu') + ` · hồi ${k.cooldown}s`;
      return `Thân pháp · +${Math.round(k.value)}% né tránh trong ${k.seconds}s · hồi ${k.cooldown}s`;
    }
    if (sc === 'noi') return x.system2?.effect || x.description || 'Hiệu lực bị động khi vận hành.';
    if (sc === 'nghe') return `Mở nghề ${TRADES[trade(x)].toLowerCase()}. ` + (x.system2?.effect || x.design?.['công dụng'] || x.description || '');
    return '';
  }

  const API = Object.freeze({ SCHOOLS, TRADES, QUALITY, MAX_SLOTS, MAX_SKILLS, slots, school, trade, quality, kindOf, skillCount, skillOf, skillsOf, cooldownKey, cooldownRef, describeSkill, attackMultiplier, isRarePill, pillGate, pillNeed, rank, describe });
  root.HU_MANUALS = API;
  export default API;
export { API as 'module.exports' };
