/* Hư Giới — hoạt ảnh Pháp tu và ảnh Thể tu theo đạo lộ.
 * Bộ Thể tu giữ đủ frame thiền và tư thế đứng do người dùng cung cấp.
 * Nạp sau boot.js để có thể bọc action du hành, ra đòn, tọa hóa và trọng sinh. */
(function (root) {
  'use strict';
  const A = root.HU_ASSETS, UI = root.HU_UI;
  if (!A || !UI) return;
  const staticHeroSrc = A.heroSrc, staticPreloadHero = A.preloadHero;

  const BASE = 'media/assets/characters/player/';
  const COUNT = 6;
  const ANIM = Object.freeze({ dung_yen: 'thien_dinh', di_chuyen: 'di_bo', tan_cong: 'tung_skill', tu_vong: 'guc_nga', dung_chien: 'dung_chien' });
  /* Thế đứng giao chiến chỉ có bốn khung (khác sáu khung của các động tác còn lại). */
  const FRAME_COUNT = Object.freeze({ dung_chien: 4 });
  const countOf = name => FRAME_COUNT[name] || COUNT;
  const DURATIONS = Object.freeze({
    nam: { thien_dinh: 250, di_bo: 170, tung_skill: 155, guc_nga: 200, dung_chien: 250 },
    nu:  { thien_dinh: 180, di_bo: 150, tung_skill: 140, guc_nga: 220, dung_chien: 180 }
  });
  const CLEAN_IDLE = Object.freeze({ nam: [0, 1, 0, 5], nu: [0, 5] });
  const cache = new Map();
  const motion = {
    lastAction: '', lastGender: '', actionStart: 0,
    walkUntil: 0, attackUntil: 0, deadAt: 0, deadGender: ''
  };
  const sex = g => g === 'nu' ? 'nu' : 'nam';
  const path = (g, action, i) => BASE + sex(g) + '/' + action + '/' + (i + 1) + '.webp';
  const has = () => true;
  const now = () => Date.now();
  function currentState() {
    try { return typeof UI.s === 'function' ? UI.s() : null; } catch { return null; }
  }
  function reduced() {
    try { if (typeof UI.isReduced === 'function') return !!UI.isReduced(); } catch { /* chưa có phiên */ }
    const mode = currentState()?.settings?.motionMode;
    return mode === 'reduced' || (mode !== 'full' && !!root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  }
  function effectiveAction(g, raw, t) {
    const s = currentState();
    if (motion.deadAt && motion.deadGender === g || s?.created && s.hp <= 0) return 'guc_nga';
    /* Cảnh giao chiến luôn dùng thế đứng riêng, không bị lẫn động tác đi bộ ngoài sân. */
    if (raw === 'dung_chien') return 'dung_chien';
    if (motion.walkUntil > t && motion.lastGender === g) return 'di_bo';
    if (motion.attackUntil > t && motion.lastGender === g) return 'tung_skill';
    return ANIM[raw] || 'thien_dinh';
  }
  function frame(g, action, t) {
    if (action !== motion.lastAction || g !== motion.lastGender) {
      motion.lastAction = action;
      motion.lastGender = g;
      motion.actionStart = action === 'guc_nga' && motion.deadAt ? motion.deadAt : t;
    }
    if (reduced()) return action === 'guc_nga' ? COUNT - 1 : 0;
    const count = countOf(action);
    const elapsed = Math.max(0, t - motion.actionStart);
    if (action === 'thien_dinh') {
      /* Nhập định không dùng các khung có vòng xoáy xanh baked trong ảnh; chỉ nhịp thở qua các khung sạch. */
      const safe = CLEAN_IDLE[g] || CLEAN_IDLE.nam;
      return safe[Math.floor(elapsed / (DURATIONS[g][action] * 3)) % safe.length];
    }
    const index = Math.floor(elapsed / DURATIONS[g][action]);
    return action === 'guc_nga' ? Math.min(COUNT - 1, index) : index % count;
  }
  function resetTimeline() {
    motion.lastAction = '';
    motion.actionStart = 0;
  }
  function playWalk() {
    const s = currentState();
    motion.lastGender = sex(s?.gender);
    motion.walkUntil = now() + COUNT * DURATIONS[motion.lastGender].di_bo;
    resetTimeline();
    if (has(motion.lastGender)) A.preloadHero(motion.lastGender, s?.realm || 0, 'di_chuyen', s?.path);
  }
  function playSkill() {
    const s = currentState();
    motion.lastGender = sex(s?.gender);
    motion.attackUntil = now() + COUNT * DURATIONS[motion.lastGender].tung_skill;
    resetTimeline();
    if (has(motion.lastGender)) A.preloadHero(motion.lastGender, s?.realm || 0, 'tan_cong', s?.path);
  }
  function playDeath() {
    const s = currentState();
    motion.deadGender = sex(s?.gender);
    motion.deadAt = now();
    motion.walkUntil = motion.attackUntil = 0;
    resetTimeline();
    if (has(motion.deadGender)) A.preloadHero(motion.deadGender, s?.realm || 0, 'tu_vong', s?.path);
  }
  function clearDeath() {
    motion.deadAt = 0;
    motion.deadGender = '';
    motion.attackUntil = motion.walkUntil = 0;
    resetTimeline();
  }

  // Bộ WebP mới là nguồn duy nhất. Bọc resolver chung để mọi giao diện
  // (Tu luyện, Lịch luyện, Độ kiếp, ảnh đại diện) cùng hiển thị đạo thân.
  const stable = (src, image) => A.mediaSrc ? A.mediaSrc(src, image) : src;
  A.heroSrc = (g, zone, action = 'dung_yen', n = 0, daoLo = 'phap', image) => {
    const gender = sex(g), t = now();
    const name = effectiveAction(gender, action, t);
    if (daoLo === 'the') {
      const pose = name === 'thien_dinh' ? 'dung_yen' : 'dung_chien';
      const index = reduced() ? 0 : Math.floor(t / A.heroFrameMs(g, pose, daoLo));
      return staticHeroSrc(g, zone, pose, index, daoLo, image);
    }
    return stable(path(gender, name, frame(gender, name, t)), image);
  };
  A.preloadHero = (g, zone, action = 'dung_yen', daoLo = 'phap') => {
    if (daoLo === 'the') return staticPreloadHero(g, zone, action, daoLo);
    if (typeof root.Image !== 'function') return [];
    const name = ANIM[action] || ANIM.dung_yen;
    const key = sex(g) + '/' + name;
    if (!cache.has(key)) {
      cache.set(key, Array.from({ length: countOf(name) }, (_, i) => {
        const image = new root.Image();
        image.decoding = 'async';
        const src = path(g, name, i);
        image.src = A.mediaSrc ? A.mediaSrc(src, image) : src;
        return image;
      }));
    }
    return cache.get(key);
  };

  // Gắn chuyển động vào các sự kiện hiện có; không thay đổi kết quả lệnh engine.
  const oldAttack = UI.heroAttack;
  if (typeof oldAttack === 'function') UI.heroAttack = function (...args) {
    playSkill();
    return oldAttack.apply(this, args);
  };
  const oldTravel = UI.actions?.travel;
  if (typeof oldTravel === 'function') UI.action('travel', function (...args) {
    const result = oldTravel.apply(this, args);
    playWalk();
    return result;
  });
  const oldDeath = UI.onDeath;
  if (typeof oldDeath === 'function') UI.onDeath = function (...args) {
    playDeath();
    return oldDeath.apply(this, args);
  };
  const oldReincarnate = UI.reincarnate;
  if (typeof oldReincarnate === 'function') UI.reincarnate = function (...args) {
    const result = oldReincarnate.apply(this, args);
    clearDeath();
    return result;
  };

  function render() {
    const s = currentState();
    const g = sex(s?.gender);
    const doc = root.document;
    if (!doc) return;
    doc.documentElement?.classList?.toggle('hg-realistic-player', true);
    if (!s?.created || doc.hidden) return;
    const mode = doc.getElementById('game')?.dataset.stage || 'idle';
    const exploring = s.exploration?.active;
    const atHome = mode === 'idle' && !exploring;
    const standing = atHome && !s.retreat?.active;
    const raw = atHome ? (standing ? 'dung_chien' : 'dung_yen') :
      mode === 'combat' && s.auto ? 'tan_cong' : doc.getElementById('heroSprite')?.dataset.action || 'dung_yen';
    const hero = doc.getElementById('heroSprite');
    if (hero) {
      const body = standing || exploring?.battle || (mode === 'combat' && !exploring) ? A.classArt('body', g, A.branchOf(s)) : '';
      const src = body || A.heroSrc(g, s.realm, raw, 0, s.path);
      hero.classList.toggle('class-art', !!body);
      if (hero.getAttribute('src') !== src) hero.src = src;
      const action = effectiveAction(g, raw, now());
      const alt = atHome ? (standing ? 'Đạo thân đang tu luyện' : 'Đạo thân đang bế quan') :
        action === 'guc_nga' ? 'Đạo thân gục ngã' :
        exploring?.battle ? 'Đạo thân đang giao chiến' :
        action === 'di_bo' ? 'Đạo thân đang di chuyển' :
        action === 'tung_skill' ? 'Đạo thân thi triển kỹ năng' :
        s.path === 'the' && action === 'dung_chien' ? 'Thể tu đang thủ thế' : 'Đạo thân đang nhập định';
      if (hero.alt !== alt) hero.alt = alt;
    }
    const portrait = doc.getElementById('avatar');
    const portraitSrc = A.heroPortrait(g, s.realm, s.path);
    if (portrait && portrait.getAttribute('src') !== portraitSrc) portrait.src = portraitSrc;
    const trib = doc.getElementById('tribHero');
    if (trib && doc.getElementById('tribStage')?.offsetParent !== null) {
      const src = A.heroSrc(g, s.realm, 'dung_yen', 0, s.path);
      if (trib.getAttribute('src') !== src) trib.src = src;
    }
  }
  UI.playerPack = Object.freeze({ has, playWalk, playSkill, playDeath, clearDeath, render,
    get availability() { return { nam: true, nu: true }; } });
  render();
  if (typeof root.setInterval === 'function') root.setInterval(render, 100);
})(typeof window !== 'undefined' ? window : globalThis);
export {};
