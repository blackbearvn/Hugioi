/* Miền luật: creation — dựng nhân vật từ hồ sơ do màn tạo nhân vật gửi.
   Bên sở hữu phiên chọn now và RNG; engine không tự lấy đồng hồ hay ngẫu nhiên. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const domain = 'creation';
  const commands = Object.freeze([]);

  function install(API) {
    const H = API;

    H.createCharacter = function (profile, now, rng) {
      if (!profile || typeof profile !== 'object' || Array.isArray(profile)) throw Error('Hồ sơ nhân vật không hợp lệ.');
      if (!Number.isFinite(now)) throw Error('Thiếu thời gian tạo nhân vật.');
      if (typeof rng !== 'function') throw Error('Thiếu nguồn ngẫu nhiên.');
      const name = H.cleanName(profile.name), talent = {}, keys = H.TALENT_INFO.map(t => t.key);
      if (!name) throw Error('Đạo hiệu không hợp lệ.');
      const requestedPath = profile.path ?? H.DEFAULT_PATH;
      const pathKey = requestedPath === 'kiem' ? 'phap' : requestedPath;
      const path = Object.hasOwn(H.PATHS, pathKey) ? H.PATHS[pathKey] : null;
      if (!path || !path.open) throw Error('Đạo lộ không hợp lệ hoặc chưa mở.');
      // Hồ sơ Kiếm cũ vẫn được nhận, nhưng bản lưu mới chỉ dùng Pháp/nhánh Kiếm.
      if (requestedPath === 'kiem' && profile.branch && profile.branch !== 'kiem') throw Error('Nhánh tu luyện mâu thuẫn với hồ sơ Kiếm tu.');
      const requestedBranch = requestedPath === 'kiem' ? 'kiem' : profile.branch === undefined ? '' : profile.branch;
      const branches = H.branchesFor(pathKey), legacyBodyBranch = pathKey === 'the' && Object.hasOwn(H.LEGACY_BODY_BRANCHES, requestedBranch);
      if (typeof requestedBranch !== 'string' || (requestedBranch !== '' && !Object.hasOwn(branches, requestedBranch) && !legacyBodyBranch)) throw Error('Nhánh tu luyện không hợp lệ.');
      if (profile.bodyElement !== undefined && !(legacyBodyBranch && requestedBranch === 'linh_the' &&
          ['loi', 'bang', 'viem', 'thach'].includes(profile.bodyElement)))
        throw Error('Thể tu không còn chọn dạng nguyên tố riêng.');
      const branch = pathKey === 'the' ? H.normalizeBodyBranch(requestedBranch) : requestedBranch;
      if (!['nam', 'nu'].includes(profile.gender) || !H.RACES.some(r => r[0] === profile.race)) throw Error('Hồ sơ nhân vật không hợp lệ.');
      if (!Number.isInteger(profile.age) || profile.age < 14 || profile.age > 30) throw Error('Tuổi khởi nguyên không hợp lệ.');
      /* Linh căn không còn được gieo ở màn tạo. Chỉ nhận hồ sơ đã đo (bản lưu cũ,
         bài kiểm thử) để không phá dữ liệu; hồ sơ mới để trống chờ Vấn Linh Đài. */
      const hasRoots = profile.roots !== undefined && profile.roots !== null;
      if (hasRoots && (!Array.isArray(profile.roots) || profile.roots.length !== 5 || !profile.roots.every(n => Number.isInteger(n) && n >= 0 && n <= 100) || !Object.hasOwn(H.F.LINH_CAN_RATE, profile.rootType))) throw Error('Linh căn không hợp lệ.');
      /* Hỗn Độn chỉ đạt được sau lôi kiếp; Dị phải có biến thể hợp lệ, các loại khác không có. */
      if (hasRoots && profile.rootType === 'Hỗn Độn') throw Error('Hỗn Độn linh căn chỉ có thể đạt được sau lôi kiếp.');
      const rootSub = hasRoots && profile.rootType === 'Dị' ? profile.rootSub : '';
      if (hasRoots && profile.rootType === 'Dị' && !Object.hasOwn(H.DI_LINH_CAN, rootSub)) throw Error('Dị linh căn không hợp lệ.');
      /* Loại linh căn phải khớp điểm các hệ: ngũ hành suy từ số hệ đạt 50 điểm; Dị chỉ có đúng một hệ gốc (thuộc `from` của biến thể) đạt 50. */
      if (hasRoots) {
        const strong = profile.roots.reduce((a, n, i) => (n >= 50 ? a.concat(i) : a), []);
        if (!strong.length) throw Error('Linh căn không khớp: chưa có hệ nào đạt 50 điểm.');
        if (profile.rootType === 'Dị') {
          if (strong.length !== 1 || !H.DI_LINH_CAN[rootSub].from.includes(strong[0])) throw Error('Dị linh căn không khớp hệ gốc của biến thể.');
        } else if (H.rootType(profile.roots) !== profile.rootType) throw Error('Linh căn không khớp với số hệ đạt 50 điểm.');
      }
      let total = 0;
      for (const key of keys) {
        const n = profile.talent?.[key] ?? 0;
        if (!Number.isInteger(n) || n < 0 || n > H.TALENT_MAX) throw Error('Thiên phú không hợp lệ.');
        talent[key] = n;
        total += n;
      }
      // extraTalentPoints chỉ do máy chủ truyền từ các lần đổi Thiên Tinh hợp lệ;
      // createPlayer() không chấp nhận trường này từ client.
      const extra = profile.extraTalentPoints ?? 0;
      if (!Number.isInteger(extra) || extra < 0 || extra > H.PAVILION.starterTalentMax)
        throw Error('Điểm Thiên Phú Thiên Mệnh Các không hợp lệ.');
      const required = H.TALENT_MAX + extra;
      if (total !== required) throw Error('Phải phân bổ đủ ' + required + ' điểm thiên phú trước khi lập đạo thân.');
      // Thiên mệnh khởi nguyên là tùy chọn: không gửi, gửi null hoặc 'none' đều không có buff.
      const destiny = profile.destiny === undefined || profile.destiny === null ? 'none' : profile.destiny;
      if (destiny !== 'none' && !Object.hasOwn(H.META_UPGRADES, destiny)) throw Error('Thiên mệnh khởi nguyên không hợp lệ.');
      const s = H.create(now);
      s.path = pathKey;
      s.branch = branch;
      s.bodyElement = '';
      s.destiny = destiny;
      if (destiny !== 'none') s.meta.upgrades[destiny] = 1;
      s.extraLife = (s.meta.upgrades.life || 0) * 5;
      Object.assign(s, {
        name, gender: profile.gender, race: profile.race,
        roots: hasRoots ? [...profile.roots] : [], rootType: hasRoots ? profile.rootType : '', rootSub,
        rootMeasured: hasRoots, age: profile.age, talent, starterTalentPoints: extra, created: true
      });
      s.stone = H.startStone(talent, s.meta);
      const g = new H.Game(s, rng);
      g.add('MAT-001', 8);
      g.add('INK-HG', 2);
      /* Công pháp ngoại tu khởi đầu: giao chiến không còn chiêu cơ bản, nhân vật mới cần ít nhất một chiêu tấn công. */
      for (const code of (g.branchDefinition()?.starter || path.starter)) { g.add(code, 1); g.learn({ code }, now); }
      s.hp = g.stats().HP;
      s.mp = g.maxMp();
      g.log(`Thọ nguyên dự kiến ${H.raceLife(s.race, 0)} tuổi. Đạo thân bắt đầu tu luyện, căn cơ dần được bồi đắp.`);
      g.log(hasRoots
        ? `Bạn mở mắt ra: ${name}, ${s.age} tuổi, xuất thân ${H.originName(s.race)}, mang ${H.rootLabel(s.rootType, s.rootSub)} giữa Hư Giới.`
        : `Bạn mở mắt ra: ${name}, ${s.age} tuổi, xuất thân ${H.originName(s.race)} giữa Hư Giới. Linh căn vẫn chưa được soi rõ.`);
      return s;
    };
    /* Chỉ máy chủ gọi khi tạo nhân vật bằng ticket đã xác minh.
       Thiên tinh và kho bảo vật luôn lưu ngoài state, theo tài khoản. */
    H.applyPavilionOnCreate = function (state, upgrades, relics) {
      state.pavilion = Object.fromEntries(Object.keys(H.PAVILION.stats).map(k => [k, Math.min(20, Math.max(0, Math.floor(upgrades?.[k] || 0)))]));
      const destiny = H.PAVILION.starterDestiny(relics);
      if ((state.destiny || 'none') !== destiny) throw Error('Dấu ấn Thiên Mệnh không khớp giao dịch.');
      // Mỗi gói khởi nguyên đã trả tiền chỉ cấp một lần trong transaction tạo đạo thân.
      const game = new H.Game(state);
      const quantity = key => {
        const limit = H.PAVILION.starter[key]?.max ?? 0;
        const n = relics?.[key] ?? 0;
        if (!Number.isInteger(n) || n < 0 || n > limit) throw Error('Hàng khởi nguyên không hợp lệ.');
        return n;
      };
      if (quantity('talentPoint') !== state.starterTalentPoints) throw Error('Điểm Thiên Phú không khớp giao dịch.');
      state.stone += quantity('linhThach') * 200;
      game.add('PILL-002', quantity('tuKhiDan') * 2);
      game.add('PILL-001', quantity('boiNguyenDan') * 2);
      state.hp = game.stats().HP;
      state.mp = game.maxMp();
      return state;
    };
  }

  const mod = Object.freeze({ domain, commands, install });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
