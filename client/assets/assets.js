/* Đường dẫn ảnh theo nhóm chức năng trong media/assets/.
 * Ảnh: chữ thường, không dấu, snake_case; frame chỉ đánh số 1, 2...
 * Atlas: items/<loại>/<đạo lộ hoặc bộ ảnh>.webp, giữ nguyên thứ tự ô. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const BASE = 'media/assets/';
  const PLAYER = BASE + 'characters/player/';
  const ENEMY = BASE + 'enemies/';
  const BG_BASE = BASE + 'backgrounds/';
  const MAP_BASE = BASE + 'maps/';
  import ITEM_INDEX from './item-index.js';
  import ASSET_INDEX from './asset-index.js';
  import SKILL_ART from './skill-art.js';
  import SKILL_ATLAS from './skill-atlas.js';
  const ITEM_DB = root.HU_ITEM_INDEX || ITEM_INDEX || { sheets: {}, items: {} };
  const IDX = root.HU_ASSET_INDEX || ASSET_INDEX || { player: {}, monster: {} };

  /* Cảnh giới (zone) -> đại giới. Khớp F.realm_map: 0-4 Hạ, 5-8 Linh, 9+ Tiên. */
  const worldOf = zone => zone < 5 ? 'ha_gioi' : zone < 9 ? 'linh_gioi' : 'tien_gioi';
  const WORLD_NAME = { ha_gioi: 'Hạ Giới', linh_gioi: 'Linh Giới', tien_gioi: 'Tiên Giới' };
  const wrap = (n, count) => ((Math.floor(n) % count) + count) % count + 1;

  /* ---- ảnh động: tải một lần rồi dùng lại bằng blob URL ----
   * Đổi src của ảnh nhân vật/hiệu ứng sang một file khác nhau mỗi khung khiến
   * DevTools ghi thêm một mục "disk cache" dù không có byte nào qua mạng. Trên
   * màn Tu luyện, hiệu ứng linh khí lặp lại vài giây một lần nên danh sách
   * Network cứ dài mãi. Blob URL giữ nguyên khung hình đã tải trong bộ nhớ,
   * nhờ đó không còn request lặp và cũng không phải giải mã lại từ đĩa. */
  const objectUrls = new Map();
  const blobJobs = new Map();
  const blobImages = new Map();
  const canBlob = () => {
    try {
      return !!root.document && /^https?:$/.test(root.location?.protocol || '') &&
        typeof root.fetch === 'function' && typeof root.URL?.createObjectURL === 'function';
    } catch { return false; }
  };
  /* ---- gói tài nguyên mã hóa ----
   * Bản dựng phát hành (tools/pack-media.cjs) gom một số thư mục ảnh thành tệp .bin mã hóa AES-GCM
   * và ghi cấu hình vào client/assets/packs.js. Ảnh trong gói không còn là tệp rời trên máy chủ:
   * trình duyệt tải một tệp, giải mã trong bộ nhớ rồi dùng blob URL. Môi trường phát triển để
   * HU_PACKS rỗng nên vẫn đọc tệp rời. Khóa nằm trong mã client nên đây chỉ là rào cản. */
  const PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const packJobs = new Map();
  const unb64 = s => Uint8Array.from(root.atob(s), c => c.charCodeAt(0));
  const cleanPath = src => String(src).replace(/^\//, '');
  const packOf = src => (root.HU_PACKS || []).find(p => {
    const file = cleanPath(src);
    return file.startsWith(p.prefix) && !p.loose?.includes(file.slice(p.prefix.length));
  });
  function openPack(pack) {
    if (!packJobs.has(pack.file)) {
      const job = (async () => {
        const subtle = root.crypto?.subtle;
        if (!subtle) throw new Error('Thiếu WebCrypto');
        const [a, b] = [unb64(pack.k[0]), unb64(pack.k[1])];
        const key = await subtle.importKey('raw', a.map((v, i) => v ^ b[i]), 'AES-GCM', false, ['decrypt']);
        const response = await root.fetch(pack.file, { cache: 'force-cache', credentials: 'same-origin' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const cipher = new Uint8Array(await response.arrayBuffer());
        const plain = await subtle.decrypt({ name: 'AES-GCM', iv: cipher.subarray(0, 12) }, key, cipher.subarray(12));
        const headLen = new DataView(plain).getUint32(0, true);
        const index = JSON.parse(new TextDecoder().decode(new Uint8Array(plain, 4, headLen)));
        return { plain, index, base: 4 + headLen };
      })();
      job.catch(() => packJobs.delete(pack.file));
      packJobs.set(pack.file, job);
    }
    return packJobs.get(pack.file);
  }
  async function packBlob(pack, src) {
    const { plain, index, base } = await openPack(pack);
    const entry = index[cleanPath(src).slice(pack.prefix.length)];
    if (!entry) throw new Error('Không có trong gói');
    return new Blob([new Uint8Array(plain, base + entry[0], entry[1])], { type: 'image/webp' });
  }
  const fetchLoose = src => root.fetch(src, { cache: 'force-cache', credentials: 'same-origin' })
    .then(response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.blob();
    });

  function mediaSrc(src, image) {
    const ready = objectUrls.get(src);
    if (ready) {
      if (image && image.src !== ready) image.src = ready;
      return ready;
    }
    if (!canBlob() || !/^\/?media\//.test(src)) return src;
    const pack = packOf(src);
    if (image) {
      let set = blobImages.get(src);
      if (!set) blobImages.set(src, set = new Set());
      set.add(image);
    }
    if (!blobJobs.has(src)) {
      const job = Promise.resolve()
        .then(() => pack ? packBlob(pack, src).catch(() => fetchLoose(src)) : fetchLoose(src))
        .then(blob => {
          const url = root.URL.createObjectURL(blob);
          objectUrls.set(src, url);
          const set = blobImages.get(src);
          if (set) {
            blobImages.delete(src);
            set.forEach(img => { try { img.src = url; } catch { /* ảnh đã bị gỡ */ } });
          }
          return url;
        })
        .catch(() => src)
        .finally(() => blobJobs.delete(src));
      blobJobs.set(src, job);
    }
    // Không làm đạo thân biến mất khi chuyển động tác hoặc khi gói hoạt ảnh còn tải.
    if (pack && image?.src && !image.src.startsWith('data:')) return image.src;
    if (pack?.loose?.includes('1.webp')) return mediaSrc(pack.prefix + '1.webp');
    return pack ? PLACEHOLDER : src;
  }

  /* ---- nhân vật: hoạt ảnh Pháp tu, Thể tu ngồi thiền/đứng theo giới tính ---- */
  const gender = g => g === 'nu' ? 'nu' : 'nam';
  const HERO_ACTIONS = Object.freeze({
    dung_yen: 'thien_dinh', di_chuyen: 'di_bo',
    tan_cong: 'tung_skill', tu_vong: 'guc_nga',
    /* Thế đứng giao chiến: 4 khung lặp; nhịp theo từng đạo thân (nam 250 ms, nữ 180 ms). */
    dung_chien: 'dung_chien'
  });
  const HERO_FRAMES = 6;
  const HERO_FRAME_COUNT = Object.freeze({ dung_chien: 4 });
  const HERO_FRAME_MS = Object.freeze({ dung_chien: { nam: 250, nu: 180 } });
  const heroFrameCount = (action, daoLo, g) => daoLo === 'the'
    ? action === 'dung_yen' ? (gender(g) === 'nu' ? 6 : 9) : 1
    : HERO_FRAME_COUNT[action] || HERO_FRAMES;
  const heroFrameMs = (g, action, daoLo) => daoLo === 'the' && action === 'dung_yen'
    ? (gender(g) === 'nu' ? 180 : 350) : HERO_FRAME_MS[action]?.[gender(g)] || 160;
  const heroFrames = (action, daoLo, g) => heroFrameCount(action, daoLo, g);
  const heroSrc = (g, zone, action = 'dung_yen', n = 0, daoLo = 'phap', image) => {
    if (daoLo === 'the') return mediaSrc(PLAYER + 'the_tu/' + gender(g) + '/' +
      (action === 'dung_yen' ? 'thien_dinh' : 'dung_chien') + '/' + wrap(n, heroFrameCount(action, daoLo, g)) + '.webp', image);
    const folder = HERO_ACTIONS[action] || HERO_ACTIONS.dung_yen, count = heroFrameCount(action, daoLo);
    const frame = ((Math.floor(Number(n) || 0) % count) + count) % count;
    return mediaSrc(PLAYER + gender(g) + '/' + folder + '/' + (frame + 1) + '.webp', image);
  };
  const heroPortrait = (g, zone, daoLo = 'phap') => PLAYER + (daoLo === 'the' ? 'the_tu/' : '') + gender(g) + '/chan_dung.webp';
  /* Tranh nhánh tu: logo (thẻ màn tạo nhân vật) và body (toàn thân cảnh chiến đấu).
   * Khóa là id nhánh trong game; cam_tu / nho_tu đã có tranh nhưng chưa có nhánh tương ứng. */
  const CLASS_ART_ID = Object.freeze({ kiem: 'kiem_tu', dan: 'dan_tu', kim_than: 'kim_than', ba_the: 'ba_the',
    huyen_anh: 'huyen_da', cuong_bao_chien_the: 'chien_huyet', cam_tu: 'cam_tu', nho_tu: 'nho_tu' });
  const classArt = (kind, g, branch) => {
    const id = Object.hasOwn(CLASS_ART_ID, branch) ? CLASS_ART_ID[branch] : '';
    return id && (kind === 'logo' || kind === 'body') ? PLAYER.replace('player/', 'classes/') + kind + '/' + gender(g) + '/' + id + '.webp' : '';
  };
  /* Nhánh đang theo của một bản lưu: Thể tu nằm trong bodyCombat, Pháp tu ở s.branch. */
  const artBranch = (path, branch) => branch || (path === 'phap' ? 'nho_tu' : '');
  const branchOf = s => s?.path === 'the' ? (s.bodyCombat?.branch || s.branch || '') : artBranch(s?.path, s?.branch || '');
  /* Trong trận, nhân vật dùng ảnh tĩnh toàn thân của nhánh (classes/body); nhánh chưa có tranh thì dùng ảnh động tác. */
  const battleHeroSrc = (s, image) => classArt('body', s.gender, branchOf(s)) || heroSrc(s.gender, s.realm, 'dung_chien', 0, s.path, image);
  const HERO = { width: 512, height: 512, anchorX: 256, anchorY: 472,
    bodyHeight: { dung_yen: 360, di_chuyen: 400, tan_cong: 400, tu_vong: 225, dung_chien: 400 } };
  const heroCache = new Map();
  function preloadHero(g, zone, action = 'dung_yen', daoLo = 'phap') {
    const key = daoLo + '/' + gender(g) + '/' + (HERO_ACTIONS[action] || HERO_ACTIONS.dung_yen);
    if (heroCache.has(key)) return heroCache.get(key);
    if (typeof Image === 'undefined') return [];
    const frames = Array.from({ length: heroFrameCount(action, daoLo, g) }, (_, i) => {
      const image = new Image();
      image.decoding = 'async';
      const src = daoLo === 'the' ? PLAYER + 'the_tu/' + gender(g) + '/' +
        (action === 'dung_yen' ? 'thien_dinh' : 'dung_chien') + '/' + (i + 1) + '.webp' :
        PLAYER + gender(g) + '/' + (HERO_ACTIONS[action] || HERO_ACTIONS.dung_yen) + '/' + (i + 1) + '.webp';
      image.src = mediaSrc(src, image);
      return image;
    });
    heroCache.set(key, frames);
    return frames;
  }

  /* ---- quái ----
   * thường    : mỗi cảnh giới một loài (Hạ 001-005, Linh 006-011, Tiên 012-015).
   * tinh anh  : loài kế tiếp trong cùng giới.
   * boss      : boss của giới (Hạ chưa có boss riêng nên dùng Cáo Truyền Thuyết; Hỗn Độn dành cho Đạo Tổ).
   * boss kiếp : boss cuối của giới. */
  const MOBS = {
    ha_gioi: ['mon_001', 'mon_002', 'mon_003', 'mon_004', 'mon_005'],
    linh_gioi: ['mon_006', 'mon_007', 'mon_008', 'mon_009', 'mon_010', 'mon_011'],
    tien_gioi: ['mon_012', 'mon_013', 'mon_014', 'mon_015']
  };
  const BOSSES = { ha_gioi: ['final_boss_01'], linh_gioi: ['boss_1', 'boss_2'], tien_gioi: ['boss_3', 'boss_4'] };
  const FINALS = { ha_gioi: 'final_boss_01', linh_gioi: 'final_boss_2', tien_gioi: 'final_boss_3' };
  const FIRST = { ha_gioi: 0, linh_gioi: 5, tien_gioi: 9 };

  function enemyDir(zone, kind = 'thường') {
    const w = worldOf(zone), list = MOBS[w], i = Math.max(0, zone - FIRST[w]);
    if (zone >= 13 && kind === 'boss kiếp') return 'hon_don/final_boss';
    if (kind === 'boss kiếp') return `${w}/${FINALS[w]}`;
    if (kind === 'boss') return `${w}/${BOSSES[w][i % BOSSES[w].length]}`;
    if (kind === 'tinh anh') return `${w}/${list[(i + 1) % list.length]}`;
    return `${w}/${list[i % list.length]}`;
  }
  /* Thư mục thật: quái thường nằm trong enemies/monsters/<giới>/<mã>, boss nằm trong
   * enemies/bosses/<mã>. "hon_don/final_boss" là boss cuối dùng chung final_boss_4. */
  function enemyPath(zone, kind) {
    const dir = enemyDir(zone, kind), [world, name] = dir.split('/');
    if (name === 'final_boss' && world === 'hon_don') return ENEMY + 'bosses/final_boss_4';
    if (name.startsWith('boss') || name.startsWith('final_boss')) return ENEMY + 'bosses/' + name;
    return ENEMY + 'monsters/' + dir;
  }
  /* Quái là ảnh tĩnh: mỗi loài một ảnh đứng (dung_yen/1), mọi động tác đều dùng lại ảnh đó. */
  const enemyFrames = () => 1;
  const enemySrc = (zone, kind) => `${enemyPath(zone, kind)}/dung_yen/1.webp`;

  /* ---- nền, bản đồ, logo ---- */
  const BG = {
    ha_gioi: BG_BASE + 'ha_gioi/day/xuan.webp',
    linh_gioi: BG_BASE + 'linh_gioi/day/xuan.webp',
    tien_gioi: BG_BASE + 'tien_gioi/chung.webp',
    home: BG_BASE + 'nen_chinh.webp',
    homeScreen: BG_BASE + 'home.webp',
    tribulation: BG_BASE + 'dai_loi_kiep.webp',
    combat: BG_BASE + 'chien_truong_rung_linh.webp',
    combatFallback: BG_BASE + 'bi_canh.webp',
    dungeon: BG_BASE + 'bi_canh_co_dai.webp',
    arena: BG_BASE + 'dau_truong_tong_mon.webp',
    create: BG_BASE + 'tao_ngang.webp',
    createPortrait: BG_BASE + 'tao_ngang.webp',
    forge: BG_BASE + 'rooms/luyen_khi.webp',
    talisman: BG_BASE + 'rooms/ve_phu.webp',
    character: BG_BASE + 'rooms/nhan_vat.webp',
    retreat: BG_BASE + 'nhap_mon.webp',
    study: BG_BASE + 'story/tang_thu_cac.webp',
    ranking: BG_BASE + 'rooms/bang_xep_hang.webp',
    sect: BG_BASE + 'rooms/tong_mon_chung.webp',
    sectHall: BG_BASE + 'rooms/tong_mon.webp',
    library: BG_BASE + 'rooms/tang_kinh_cac.webp',
    garden: BASE + 'ui/farming/nen.webp',
    logo: BG_BASE + 'logo.webp'
  };
  const MAPS = { ha_gioi: MAP_BASE + 'runtime/ha_gioi.webp', linh_gioi: MAP_BASE + 'runtime/linh_gioi.webp', tien_gioi: MAP_BASE + 'runtime/tien_gioi.webp' };
  const SEASON_FILES = { spring: 'xuan', summer: 'ha', autumn: 'thu', winter: 'dong' };
  const zoneBg = (zone, season = 'spring', phase = 'day') => worldOf(zone) === 'tien_gioi' ? BG.tien_gioi
    : `${BG_BASE}${worldOf(zone)}/${phase === 'night' ? 'night' : 'day'}/${SEASON_FILES[season] || 'xuan'}.webp`;
  const INTRO = ['khai_thien', 'ngo_dao', 'vet_nut_hu_khong', 'tran_chien_01', 'tran_chien_02', 'tran_chien_03', 'pham_nhan']
    .map(name => `${BASE}story/intro/${name}.webp`).concat(`${BASE}story/intro/pham_nhan.webp`);
  const SEASONS = { spring: 'mua_xuan', summer: 'mua_ha', autumn: 'mua_thu', winter: 'mua_dong' };
  const seasonSprite = (season, n = 0) => `${BASE}effects/leaves/${SEASONS[season] || SEASONS.spring}/${wrap(n, 3)}.webp`;

  /* ---- hiệu ứng khung hình ----
   * Bộ Hu-gioi dùng chuỗi 8 khung PNG (không phải sprite sheet). Mỗi hiệu ứng
   * được phát bằng cách đổi src theo nhịp thời gian trong client/ui/vfx.js. */
  const VFX_BASE = BASE + 'effects/';
  const VFX = {
    loi_kiep: { ha_gioi: 8, linh_gioi: 8, tien_gioi: 8, hon_don: 8 },
    dot_pha: { ha_gioi: 8 },
    phi_thang: { linh_gioi: 8, tien_gioi: 8, hon_don: 8 },
    ky_nang: { ban_tay: 30, kim_an: 26, muc_son: 38, thien_thach: 36 },
    chien_dau: {
      linh_khi: 8, ke_dich: 8, nhan_vat: 8, trung_don: 8,
      ho_thuan: 8, linh_phu: 8, phi_thang: 8,
      hoi_phuc: { mau_01: 8, mau_02: 8 }
    }
  };
  /* Thời lượng từng frame của bốn WebP gốc (ms), kể cả 200 ms kết Mực sơn. */
  const SKILL_TIMING = {
    ban_tay: [42,41,42,42,41,42,42,41,42,42,41,42,42,41,42,42,41,42,42,41,42,42,41,42,42,41,42,42,41,42],
    kim_an: [45,46,45,46,45,46,45,46,45,46,45,45,46,45,46,45,46,45,46,45,46,45,45,46,45,46],
    muc_son: [...Array(37).fill(100), 200],
    thien_thach: [36,35,36,36,36,35,36,36,35,36,36,36,35,36,36,35,36,36,36,35,36,36,35,36,36,36,35,36,36,35,36,36,36,35,36,36]
  };
  /* Bộ hiệu ứng "hu_gioi" cũ đã được thay bằng bộ mới: ánh xạ tên cũ sang chuỗi khung mới. */
  const VFX_ALIAS = {
    ban_tay: ['ky_nang', 'ban_tay'], kim_an: ['ky_nang', 'kim_an'],
    muc_son: ['ky_nang', 'muc_son'], thien_thach: ['ky_nang', 'thien_thach'],
    slash: ['chien_dau', 'nhan_vat'], hit: ['chien_dau', 'trung_don'], bolt: ['chien_dau', 'linh_khi'],
    break: ['dot_pha', 'ha_gioi'], heal: ['chien_dau', 'hoi_phuc/mau_01'], qi: ['chien_dau', 'linh_khi'],
    /* Tên trực tiếp của bộ chien_dau dùng trong bảng giao chiến theo lượt. */
    nhan_vat: ['chien_dau', 'nhan_vat'], trung_don: ['chien_dau', 'trung_don'],
    linh_khi: ['chien_dau', 'linh_khi'], ke_dich: ['chien_dau', 'ke_dich'],
    ho_thuan: ['chien_dau', 'ho_thuan'], linh_phu: ['chien_dau', 'linh_phu'],
    hoi_phuc: ['chien_dau', 'hoi_phuc/mau_01'],
    hoi_sinh: ['chien_dau', 'hoi_phuc/mau_02'],
    phi_thang: ['chien_dau', 'phi_thang']
  };
  const resolveVfx = (kind, variant) => kind === 'hu_gioi' && VFX_ALIAS[variant] ? VFX_ALIAS[variant] : [kind, variant];
  const vfxCount = (kind0, variant0) => {
    const [kind, variant] = resolveVfx(kind0, variant0);
    let node = VFX[kind];
    for (const part of String(variant || '').split('/').filter(Boolean)) node = node && node[part];
    return Number.isInteger(node) ? node : 0;
  };
  const vfxFrames = (kind0, variant0) => {
    const [kind, variant] = resolveVfx(kind0, variant0);
    const n = vfxCount(kind, variant);
    if (!n) return [];
    const dir = VFX_BASE + kind + '/' + String(variant || '').replace(/^\/+|\/+$/g, '') + '/';
    return Array.from({ length: n }, (_, i) => dir + (i + 1) + '.webp');
  };
  const vfxDurations = (kind0, variant0) => {
    const [kind, variant] = resolveVfx(kind0, variant0);
    return kind === 'ky_nang' && SKILL_TIMING[variant] ? SKILL_TIMING[variant].slice() : null;
  };
  const combatVfx = (action, daoLo, element = '') => {
    if (action === 'attack') return daoLo === 'the' ? 'ban_tay' : 'nhan_vat';
    if (action === 'power') return daoLo === 'the' ? 'kim_an' : 'thien_thach';
    if (action === 'manual') {
      if (daoLo === 'the') return 'ban_tay';
      if (['hỏa', 'thổ'].includes(element)) return 'thien_thach';
      if (['kim', 'lôi', 'quang'].includes(element)) return 'kim_an';
      return 'muc_son';
    }
    return 'linh_khi';
  };
  const vfxSrc = (kind, variant, n = 0) => {
    const list = vfxFrames(kind, variant);
    return list.length ? list[((Math.floor(n) % list.length) + list.length) % list.length] : '';
  };

  /* ---- số hiển thị nổi ----
   * so_noi_ky_tu.webp là atlas sạch sinh từ so_noi_goc.webp bằng
   * tools/gen-float-damage.py: bốn hàng "1234567890+-" (sát thương thường, bạo
   * kích, hồi phục, linh khí). Ảnh gốc vẽ chồng nét giữa các glyph nên cắt theo
   * hình chữ nhật sẽ kéo theo nét bên cạnh; atlas tách từng thành phần liên
   * thông và chừa lề 3 px, nhờ đó ghép số không còn mảnh thừa. */
  const FLOAT_DAMAGE = Object.freeze({
    src: VFX_BASE + 'so_noi_ky_tu.webp',
    width: 1592, height: 780, rowHeight: 195, pad: 3,
    glyphs: '1234567890+-',
    rows: [
      [123, 157, 125, 132, 138, 108, 118, 116, 124, 130, 124, 117],
      [122, 158, 126, 130, 141, 108, 118, 116, 125, 130, 127, 114],
      [120, 158, 125, 130, 140, 109, 119, 117, 126, 130, 128, 114],
      [121, 157, 126, 132, 141, 107, 118, 117, 129, 131, 127, 114]
    ]
  });
  const floatEm = n => (n / FLOAT_DAMAGE.rowHeight).toFixed(5) + 'em';
  /* Trả về kích thước và vị trí nền cho một ký tự; UI đặt phần tử cao 1em. */
  function floatGlyph(ch, row = 0) {
    const band = FLOAT_DAMAGE.rows[row] ? row : 0;
    const widths = FLOAT_DAMAGE.rows[band];
    const index = FLOAT_DAMAGE.glyphs.indexOf(ch === '−' ? '-' : ch);
    if (index < 0) return null;
    let x = 0;
    for (let i = 0; i < index; i++) x += widths[i] + FLOAT_DAMAGE.pad * 2;
    return {
      width: floatEm(widths[index] + FLOAT_DAMAGE.pad * 2),
      backgroundSize: floatEm(FLOAT_DAMAGE.width) + ' ' + floatEm(FLOAT_DAMAGE.height),
      backgroundPosition: floatEm(-x) + ' ' + floatEm(-band * FLOAT_DAMAGE.rowHeight)
    };
  }
  let floatImage = null;
  function preloadFloatDamage() {
    if (floatImage || typeof Image === 'undefined') return floatImage;
    const image = new Image();
    image.decoding = 'async';
    /* Dùng đúng URL của CSS nền để trình duyệt dùng chung cache, không tải hai lần. */
    image.src = FLOAT_DAMAGE.src;
    floatImage = image;
    return image;
  }

  /* Đại giới của lôi kiếp: Hạ Giới, Linh Giới, Tiên Giới và Hỗn Độn (Đạo Tổ). */
  const tribWorld = realm => realm >= 13 ? 'hon_don' : realm >= 9 ? 'tien_gioi' : realm >= 5 ? 'linh_gioi' : 'ha_gioi';
  const vfxCache = new Map();
  function preloadVfx(kind, variant) {
    // Khoá theo tên thật sau khi giải alias: "bolt" và "qi" cùng trỏ tới
    // chien_dau/linh_khi, nếu tách khoá sẽ tải trùng cả bộ 8 khung.
    const [realKind, realVariant] = resolveVfx(kind, variant);
    const key = realKind + '/' + realVariant;
    if (vfxCache.has(key)) return vfxCache.get(key);
    const list = vfxFrames(kind, variant);
    if (!list.length || typeof Image === 'undefined') return [];
    const imgs = list.map(src => {
      const im = new Image();
      im.decoding = 'async';
      im.src = mediaSrc(src, im);
      return im;
    });
    vfxCache.set(key, imgs);
    return imgs;
  }

  /* ---- ảnh đã chọn cho giao diện ---- */
  /* Icon hệ thống và icon kỹ năng là hai bộ riêng. */
  const legacyIcon = Object.freeze({
    bieu_tuong_01: 16, bieu_tuong_02: 22, bieu_tuong_03: 1, bieu_tuong_04: 3,
    bieu_tuong_05: 5, bieu_tuong_06: 12, bieu_tuong_07: 20, bieu_tuong_08: 13,
    bieu_tuong_09: 25, bieu_tuong_10: 4, bieu_tuong_11: 7, bieu_tuong_12: 8,
    bieu_tuong_13: 24
  });
  const glyphIcon = Object.freeze({
    '♨': 5, '⚗': 5, '⚒': 12, '✎': 3, '☯': 16, '⚔': 22, '✦': 4, '✧': 4,
    '◈': 17, '✥': 17, '❋': 29, '❀': 29, '✿': 29, '❦': 29, '♡': 23, '♛': 30,
    '⌂': 10, '⌛': 15, '⚡': 19, '❖': 18, '✓': 21, '✉': 3, '⚖': 13, '☀': 4,
    '♪': 4, '?': 3, '§': 3, '♙': 1, '⚠': 19, '!': 21, '○': 17, 'fire': 5, 'dan': 5,
    'sword': 22, 'kiem': 22, 'seal': 4, 'phap': 4, 'meridian': 16, 'bone': 16, 'the': 16,
    '☰': 25, '⋯': 25, '▸': 25, '⌄': 25,
    '＋': 5, '+': 5, '×': 25, '‹': 22, '›': 22
  });
  function uiIconIndex(value) {
    const key = String(value || '').replace(/\.png$/i, '');
    const legacy = legacyIcon[key];
    return legacy || glyphIcon[key] || 17;
  }
  const uiIconClass = value => 'hu-game-icon hu-game-icon--' + String(uiIconIndex(value)).padStart(2, '0');
  const uiIcon = value => '<span class="' + uiIconClass(value) + '" aria-hidden="true"></span>';
  const artIndex = (i, count) => Math.min(count, Math.max(1, Math.floor(Number(i)) || 1));
  const skillTile = (group, i) => {
    const set = SKILL_ATLAS.groups[group], index = set.offset + artIndex(i, set.count) - 1;
    const size = SKILL_ATLAS.iconSize, x = index % SKILL_ATLAS.columns * size;
    const y = Math.floor(index / SKILL_ATLAS.columns) * size, src = BASE + SKILL_ATLAS.file;
    return { src, index, x, y, width: size, height: size,
      style: `background-image:url("${src}");background-position:-${x}px -${y}px;background-size:${SKILL_ATLAS.columns * size}px ${SKILL_ATLAS.rows * size}px;background-repeat:no-repeat` };
  };
  const skillIcon = i => skillTile('thuong', i);
  const ultimateIcon = i => skillTile('tuyet_ky', i);
  const beastIcon = i => `${BASE}characters/linh_thu/${artIndex(i, 25)}.webp`;
  const manualIcon = (x, skillIndex = 0) => {
    const H = root.HU_GAME;
    const entry = typeof x === 'string' ? H?.item(x) : x;
    const art = SKILL_ART.manualArt(entry, H?.MANUALS.skillOf(entry, skillIndex), H?.MANUALS.school(entry), skillIndex);
    return art.kind === 'tuyet_ky' ? ultimateIcon(art.index) : skillIcon(art.index);
  };
  const combatIcon = (action, path = '') => action === 'power' ? ultimateIcon(path === 'the' ? 25 : 21)
    : action === 'demon' ? ultimateIcon(15) : action === 'guard' ? skillIcon(18)
      : action === 'heal' ? skillIcon(66) : action === 'attack' ? (path === 'the' ? ultimateIcon(25) : skillIcon(1)) : '';
  const menuIcon = () => `${BASE}ui/icons/system.webp`;
  const farm = n => `${BASE}ui/farming/linh_dien_${String(n).padStart(2, '0')}.webp`;
  const cultivationArt = (kind, g = 'nam', stage) => {
    /* Không truyền giai đoạn: giữ đường dẫn dải ảnh cũ cho các màn hình còn dùng atlas. */
    if (stage === undefined && kind === 'fire') return `${BASE}effects/progression/linh_hoa_atlas.webp`;
    if (stage === undefined && kind === 'sword') return `${BASE}effects/progression/kiem_linh_${gender(g)}.webp`;
    if (kind === 'bone' || kind === 'meridian') return `${BASE}ui/meridians/${gender(g)}_vang.webp`;
    const value = typeof stage === 'number' || typeof stage === 'string' ? Number(stage) : 0;
    const frame = Math.max(0, Math.min(4, Math.floor(value) || 0)) + 1;
    if (kind === 'fire') return `${BASE}effects/progression/linh_hoa/${frame}.webp`;
    if (kind === 'sword') return `${BASE}effects/progression/kiem_linh/${gender(g)}/${frame}.webp`;
    if (kind === 'seal') return `${BASE}effects/progression/phu_luc/${frame}.webp`;
    return '';
  };

  /* ---- tiền tệ ----
   * Ba biểu tượng gốc: linh thạch hạ phẩm (lam), thượng phẩm (tím) và tiên ngọc (ngọc bích).
   * Hạ giới dùng biểu tượng hạ phẩm; Linh giới dùng biểu tượng tím cho cực phẩm;
   * Tiên giới dùng tiên ngọc. Biểu tượng theo đại giới, không theo số dư. */
  const MONEY = {
    low: BASE + 'ui/icons/currency/linh_thach_ha_pham.webp',
    high: BASE + 'ui/icons/currency/linh_thach_thuong_pham.webp',
    jade: BASE + 'ui/icons/currency/tien_ngoc.webp'
  };
  const moneyIcon = tier => MONEY[tier] || MONEY.high;

  /* ---- ảnh vật phẩm: ô gốc 128 × 128 px, đánh số từ 1.
   * Ô 1 ở (0,0); đi từ trái qua phải rồi từ trên xuống dưới.
   * background-size theo kích thước ô đang hiển thị để ảnh vẫn nét ở mọi cỡ UI. */
  const ITEM_CELL_SIZE = 128;
  const BLANK = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27128%27 height=%27128%27/%3E';
  const UNKNOWN_ITEM = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">' +
    '<rect x="5" y="5" width="118" height="118" rx="17" fill="#1e2835" stroke="#baa476" stroke-width="3"/>' +
    '<path d="M64 24 92 64 64 104 36 64Z" fill="#aa9167" fill-opacity=".23" stroke="#ecd5a2" stroke-width="5"/>' +
    '<circle cx="64" cy="64" r="12" fill="#d9c18b"/></svg>');
  const missingItem = () => ({ src: UNKNOWN_ITEM, style: '' });
  const itemCode = x => String(typeof x === 'string' ? x : (x && (x.imageCode || x.code)) || '');

  // 1-based ID => tọa độ pixel nguyên gốc, không lệ thuộc số trong hậu tố mã item.
  function itemTile(x) {
    const ref = ITEM_DB.items[itemCode(x)];
    if (typeof ref !== 'string') return null;
    const hash = ref.lastIndexOf('#');
    if (hash <= 0) return null;
    const sheet = ref.slice(0, hash), grid = ITEM_DB.sheets[sheet];
    const id = Number(ref.slice(hash + 1)), base = Number(ITEM_DB.indexBase);
    if (!Array.isArray(grid) || grid.length !== 2 ||
        !grid.every(n => Number.isInteger(n) && n > 0) ||
        !Number.isInteger(id) || !Number.isInteger(base)) return null;
    const offset = id - base;
    const [columns, rows] = grid;
    if (offset < 0 || offset >= columns * rows) return null;
    const column = offset % columns, row = Math.floor(offset / columns);
    const tile = {
      sheet, id, column: column + 1, row: row + 1,
      x: column * ITEM_CELL_SIZE, y: row * ITEM_CELL_SIZE,
      width: ITEM_CELL_SIZE, height: ITEM_CELL_SIZE,
      columns, rows
    };
    // Một số atlas có khoảng cách giữa các hàng không đều. Vùng cắt riêng
    // tránh lấy nhầm chi tiết của ô kế bên; số hàng/cột vẫn là thứ tự logic.
    const rect = ITEM_DB.rects?.[ref];
    if (rect !== undefined) {
      const sheetWidth = columns * ITEM_CELL_SIZE, sheetHeight = rows * ITEM_CELL_SIZE;
      if (!Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isInteger) ||
          rect[0] < 0 || rect[1] < 0 || rect[2] <= 0 || rect[3] <= 0 ||
          rect[0] + rect[2] > sheetWidth || rect[1] + rect[3] > sheetHeight) return null;
      return { ...tile, x: rect[0], y: rect[1], width: rect[2], height: rect[3], sheetWidth, sheetHeight, custom: true };
    }
    return tile;
  }

  function itemImg(x, compact = false) {
    const ref = ITEM_DB.items[itemCode(x)];
    if (typeof ref !== 'string' || !ref) return missingItem();
    if (!ref.includes('#')) return { src: BASE + ref, style: '' };
    const tile = itemTile(x);
    if (!tile) return missingItem();
    if (compact) return { src: BASE + 'items/icons/' + ref.replace(/\.webp#(\d+)$/, '_$1.webp'), style: '' };
    const sheet = BASE + 'items/' + tile.sheet;

    if (tile.custom) {
      const side = Math.max(tile.width, tile.height);
      const padX = (side - tile.width) / 2, padY = (side - tile.height) / 2;
      const xPercent = tile.sheetWidth > side ? (tile.x - padX) * 100 / (tile.sheetWidth - side) : 50;
      const yPercent = tile.sheetHeight > side ? (tile.y - padY) * 100 / (tile.sheetHeight - side) : 50;
      const insetX = (padX * 100 / side).toFixed(6) + '%', insetY = (padY * 100 / side).toFixed(6) + '%';
      return {
        src: BLANK,
        style: 'background-image:url("' + sheet + '");' +
          'background-position:' + xPercent.toFixed(6) + '% ' + yPercent.toFixed(6) + '%;' +
          'background-size:' + (tile.sheetWidth * 100 / side).toFixed(6) + '% ' + (tile.sheetHeight * 100 / side).toFixed(6) + '%;' +
          'background-repeat:no-repeat;clip-path:inset(' + insetY + ' ' + insetX + ' ' + insetY + ' ' + insetX + ')'
      };
    }

    // Mỗi ô là 128×128 pixel trong file atlas. Khi icon thu nhỏ trên giao diện,
    // phần trăm tương đương phép cắt (x,y,128,128) mà không làm giãn toàn bộ atlas.
    const xPercent = tile.columns > 1 ? (tile.column - 1) * 100 / (tile.columns - 1) : 0;
    const yPercent = tile.rows > 1 ? (tile.row - 1) * 100 / (tile.rows - 1) : 0;
    return {
      src: BLANK,
      style: 'background-image:url("' + sheet + '");' +
        'background-position:' + xPercent.toFixed(6) + '% ' + yPercent.toFixed(6) + '%;' +
        'background-size:' + (tile.columns * 100) + '% ' + (tile.rows * 100) + '%;' +
        'background-repeat:no-repeat'
    };
  }
  const itemSrc = x => itemImg(x).src;
  // Popup chỉ cần một ô; rect riêng dùng crop lossless ở độ phân giải gốc.
  const itemDetailImg = x => {
    const tile = itemTile(x);
    return tile?.custom
      ? { src: BASE + 'items/details/' + tile.sheet.replace(/\.webp$/, '_' + tile.id + '.webp'), style: '' }
      : itemImg(x, true);
  };

  root.HU_ASSETS = { BASE, worldOf, WORLD_NAME, HERO, heroFrames, heroFrameMs, heroSrc, heroPortrait, battleHeroSrc, classArt, artBranch, branchOf, preloadHero, mediaSrc, enemyDir, enemyFrames, enemySrc, enemyPath, BG, MAPS, zoneBg, INTRO, seasonSprite, SKILL_ART, SKILL_ATLAS, skillIcon, ultimateIcon, beastIcon, manualIcon, combatIcon, menuIcon, uiIconIndex, uiIconClass, uiIcon, cultivationArt, farm, MONEY, moneyIcon, itemSrc, itemImg, itemDetailImg, itemTile, ITEM_CELL_SIZE, VFX_BASE, VFX, vfxCount, vfxFrames, vfxSrc, vfxDurations, combatVfx, tribWorld, preloadVfx, FLOAT_DAMAGE, floatGlyph, preloadFloatDamage };
const ASSETS = root.HU_ASSETS;
export default ASSETS;
export { ASSETS as 'module.exports' };
