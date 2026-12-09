import UI from './core.js';
/* HƯ GIỚI · THANH TRẠNG THÁI VÀ SÂN KHẤU
 * Tách từ shell.js: cập nhật thanh trên cùng, hero/sân khấu, đếm ngược, hoạt họa khung hình.
 * Cài UI.chrome = { updateChrome, updateStage, ... } và UI.stageState (frameCount, lockedExplorationStart dùng chung với vòng lặp). */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;
  const L = root.HU_LABELS;
  const { $, $$, esc, clamp, num, money, moneyHTML, duration } = UI.kit;
  const { syncLogOwner } = UI.logPanel;
  const { wins, isReduced, markMenu, toast } = UI;
  const trib = new Proxy({}, { get: (_, key) => (UI.tribulation || { active: false, pageOpen: false })[key] });
  const stageState = { frameCount: 0, lockedExplorationStart: null };
  let lastStageMode = '', lastDocTitle = '';
  let heroAttackUntil = 0, heroAttackFrame = 0;

  /* ======================================================================
     TRẠNG THÁI / SÂN KHẤU
     ====================================================================== */
  function updateChrome() {
    const s = UI.s(), g = UI.g();
    if (!s.created || !$('playerName')) return;
    syncLogOwner();
    const unlocked = UI.session.drainAchievements();
    if (unlocked.length) {
      unlocked.slice(0, 2).forEach(a => toast('Mở thành tựu kiếp này · ' + a.name + '.', { type: 'gold', title: 'Thành tựu', duration: 5200 }));
      if (unlocked.length > 2) toast('+' + (unlocked.length - 2) + ' thành tựu khác vừa mở.', { type: 'gold', title: 'Thành tựu', duration: 5200 });
    }
    const need = g.need(), p = clamp(s.qi / need * 100, 0, 100), readyQi = p >= 100 && !s.completed;
    const shown = UI.session.displayQi(), pShown = clamp(shown / need * 100, 0, 100);
    $('playerName').textContent = s.name;
    $('playerRealm').textContent = g.realmLabel();
    const st = g.stats();
    $('playerPower').textContent = num(st.CP);
    const rootText = (s.rootMeasured ? H.rootLabel(s.rootType, s.rootSub) : 'Chưa đo linh căn').toUpperCase(), rootNode = $('playerRoot');
    const rootKey = s.rootMeasured ? (s.rootType === 'Dị' ? 'di:' + s.rootSub : 'root:' + s.rootType) : 'root:unmeasured';
    // Chỉ dựng lại khi nhãn đổi, để animation chữ không bị khởi động lại mỗi giây.
    if (rootNode.dataset.labelKey !== rootKey) {
      rootNode.dataset.labelKey = rootKey;
      rootNode.innerHTML = !L || !s.rootMeasured ? esc(rootText)
        : s.rootType === 'Dị' && H.DI_LINH_CAN[s.rootSub] ? L.span(rootText, 'element', s.rootSub)
          : L.span(rootText, 'root', s.rootType);
    }
    $('playerPlace').textContent = F.realm_map(s.zone) + ' · ' + H.ZONES[s.zone].name;
    const avatar = $('avatar'), avatarSrc = A.heroPortrait(s.gender, s.realm, s.path);
    if (avatar && avatar.getAttribute('src') !== avatarSrc) avatar.src = avatarSrc;
    const moneyEl = $('moneyTop'), moneyMarkup = moneyHTML(s.stone);
    if (moneyEl) {
      if (moneyEl.innerHTML !== moneyMarkup) moneyEl.innerHTML = moneyMarkup;
      moneyEl.setAttribute('aria-label', money(s.stone, s.realm, false));
      const label = $('moneyLabel');
      if (label) label.hidden = true;
    }
    const trainingBusy = !!root.HU_COMMANDS?.activityConflict(s, 'breakthrough');
    $('topRate').textContent = trainingBusy && !s.retreat?.active ? 'Tạm dừng' : '+' + num(g.rate()) + '/giây';
    $('topWorld').textContent = F.realm_map(s.zone);
    const destiny = H.META_UPGRADES[s.destiny], destinyNode = $('topDaoVan');
    const destinyName = destiny?.name || 'Không có';
    if (destinyNode.dataset.labelKey !== (s.destiny || 'none')) {
      destinyNode.dataset.labelKey = s.destiny || 'none';
      destinyNode.innerHTML = destiny && L ? L.span(destinyName, 'destiny', s.destiny) : esc(destinyName);
    }
    $('topQiFill').style.width = pShown + '%';
    $('topQiFill').parentElement.classList.toggle('full', pShown >= 100);
    $('topQiText').textContent = num(shown) + ' / ' + num(need);
    if ($('topQiLabel')) $('topQiLabel').textContent = s.path === 'the' ? 'RÈN THÂN' : 'TU VI';
    $('topQiHint').textContent = s.completed ? 'Đã chứng đạo' : readyQi ? 'Đã đầy' : Math.floor(pShown) + '%';
    const life = g.lifeInfo();
    $('lifeFill').style.width = clamp(s.age / life.max * 100, 0, 100) + '%';
    $('lifeValue').textContent = s.completed ? 'Trường sinh' : Math.floor(s.age) + ' / ' + num(life.max) + ' năm';
    $('lifeRow').classList.toggle('low-life', !s.completed && (life.left <= 40 || life.seconds <= 1800));
    $('lifeRow').title = s.completed ? 'Đã chứng đạo, không còn giới hạn thọ nguyên.' : 'Còn ' + num(life.left) + ' năm thọ nguyên · khoảng ' + duration(life.seconds) + ' tu luyện liên tục (1 năm ≈ ' + duration(1 / life.pace) + ')';
    $('lifeMeter').setAttribute('aria-valuemax', String(life.max));
    $('lifeMeter').setAttribute('aria-valuenow', String(Math.min(life.max, Math.floor(s.age))));
    $('lifeMeter').setAttribute('aria-valuetext', $('lifeValue').textContent);
    $('statusVitals')?.setAttribute('aria-label', 'Thọ nguyên ' + $('lifeValue').textContent);
    const talents = $('statusTalents');
    if (!talents.childElementCount) talents.innerHTML = H.TALENT_INFO.map(t => `<div class="status-talent" data-talent="${t.key}">${UI.kit.icon(t.icon)}<span>${esc(t.name)}</span><b></b><meter min="0" max="${H.TALENT_MAX}" aria-label="${esc(t.name)}"></meter></div>`).join('');
    for (const t of H.TALENT_INFO) {
      const el = talents.querySelector(`[data-talent="${t.key}"]`), value = s.talent[t.key] || 0;
      el.querySelector('b').textContent = value;
      el.querySelector('meter').value = value;
      el.title = t.name + ': ' + value + ' điểm · ' + t.effect(value);
    }
    const bb = $('btn-break');
    if (bb) {
      /* Tiểu cảnh giới tự động đột phá; chỉ tầng cuối (viên mãn) mới cần bấm tay để độ kiếp. */
      const peak = g.isPeakStage(), can = !s.completed && readyQi && peak && !trainingBusy;
      bb.hidden = !s.completed && !peak;
      bb.disabled = !can;
      bb.classList.toggle('ready', can);
      bb.classList.toggle('auto', !s.completed && !peak);
      $('breakLabel').textContent = s.completed ? 'Đã chứng đạo' : peak ? 'Đột phá đại cảnh giới' : 'Tự động đột phá';
      $('breakHint').textContent = trainingBusy ? 'Hoàn tất hoạt động đang làm' : s.completed ? 'Đạo quả viên mãn' : peak ? (can ? 'Viên mãn · xem điều kiện vượt cảnh' : 'Viên mãn · căn cơ chưa đủ') : (s.path === 'the' ? 'Tiểu cảnh ' : 'Tầng ') + s.stage + '/' + g.stageMax() + ' · tự động';
    }
    const badge = (id, text, on) => {
      const el = document.querySelector('#menu [data-badge="' + id + '"]');
      if (!el) return;
      el.hidden = !on; el.textContent = text;
    };
    badge('craft', String(s.craftQueue.length + s.garden.length), s.craftQueue.length + s.garden.length > 0);
    badge('combat', '⚔', s.auto);
    badge('retreat', '!', !!s.retreat?.report);
    const daily = UI.session.daily;
    const questBadge = (daily?.claimable || 0) + (UI.session.mailClaimable || 0) + (daily?.checkin?.canCheckIn ? 1 : 0);
    badge('quests', String(questBadge), questBadge > 0);
    /* Chấm đỏ báo việc cần làm ngay: đột phá, nhận thưởng, thu hoạch, sách chưa lĩnh ngộ… */
    const nowMs = Date.now();
    const peakNow = g.isPeakStage() && readyQi && !s.completed;
    const reds = {
      idle: peakNow && !trainingBusy,
      retreat: !!s.retreat?.report,
      craft: s.garden.some(p => { try { return g.gardenInfo(p, nowMs).ripe; } catch { return false; } }),
      quests: questBadge > 0,
      chat: (UI.chatUnread?.() || 0) > 0,
      more: (UI.friendRequests?.() || 0) > 0,
      sect: !!s.sect.mission && nowMs >= s.sect.mission.end,
      character: Object.keys(s.bag).some(k => { const x = H.item(k); return x?.kind === 'BT' && !s.learned[k]; })
    };
    $$('#menu [data-window]').forEach(b => b.classList.toggle('has-red', !!reds[b.dataset.window]));
    $$('[data-open-page]').forEach(b => b.classList.toggle('has-red', !!reds[b.dataset.openPage]));
    $('moreMenuBtn')?.classList.toggle('has-red', !!reds.more);
    markMenu();
    document.body.classList.toggle('mode-fight', s.auto);
    const docTitle = s.name + ' · Hư Giới';
    if (docTitle !== lastDocTitle) { lastDocTitle = docTitle; document.title = docTitle; }
  }

  // Ghi nhớ chuyến đang diễn ra để tự trả về đài ngay cả khi bộ tự lưu
  // đã kết toán chuyến trước vòng tick kế tiếp.
  function updateStage() {
    const s = UI.s(), g = UI.g();
    if (!s.created || !$('scene')) return;
    if (trib.pageOpen) return;
    const exploring = s.exploration?.active;
    if (exploring) stageState.lockedExplorationStart = exploring.start;
    const mode = (exploring || wins.has('combat')) ? 'combat' : 'idle';
    if (mode !== lastStageMode) {
      heroAttackUntil = 0;
      lastStageMode = mode;
    }
    const gameEl = $('game');
    if (gameEl) { gameEl.dataset.stage = mode; gameEl.dataset.exploreKind = exploring?.kind || ''; }
    // Scale theo chính kích thước đài, không theo viewport: trên điện thoại nhỏ
    // đạo thân sẽ thu lại thay vì lớn ngang pháp trận.
    const stageEl = $('stage'), actor = $('heroActor');
    if (stageEl && actor && stageEl.clientWidth && stageEl.clientHeight) {
      /* Màn dọc (điện thoại) chiều ngang hẹp nên hệ số rộng hơn, nếu không đạo thân chỉ còn ~80px. */
      const portrait = stageEl.clientHeight > stageEl.clientWidth;
      const unit = Math.round(clamp(Math.min(stageEl.clientWidth * (portrait ? .36 : .20), stageEl.clientHeight * .32), 67, 174));
      if (actor.dataset.heroUnit !== String(unit)) {
        actor.dataset.heroUnit = String(unit);
        actor.style.setProperty('--hero-unit', unit + 'px');
      }
    }
    UI.skillDock?.update();
    UI.combatFx?.sync(mode);
    UI.environment?.update(s);
    const battle = exploring?.battle;
    $('stageTag').textContent = battle ? 'Giao chiến · ' + exploring.name
      : exploring ? 'Lịch luyện · ' + H.ZONES[s.zone].name : F.realm_map(s.zone) + ' · ' + H.ZONES[s.zone].name;
    $('rateText').textContent = battle
      ? (battle.state === 'active'
        ? 'Lượt ' + battle.turn + ' · địch còn ' + Math.round(Math.max(0, battle.enemyHp) / Math.max(1, battle.enemyMax) * 100) + '% sinh lực'
        : battle.state === 'won' ? 'Thắng lợi · chờ xác nhận' : battle.state === 'fled' ? 'Đã rút lui' : 'Thất bại')
      : exploring ? 'Trở về sau ' + explorationCountdown(exploring.end) : '+' + num(g.rate()) + (s.path === 'the' ? ' khí huyết/giây' : ' tu vi/giây');
    $('stageHeroName').textContent = s.name;
    const enemyActor = $('enemyActor');
    if (enemyActor) {
      enemyActor.hidden = !battle;
      if (battle) {
        const labels = H.BATTLE_LABELS || {};
        const lvl = g.enemy?.()?.level;
        const nameEl = $('enemyName'), levelEl = $('enemyLevel'), bar = $('enemyBar');
        if (nameEl) nameEl.textContent = exploring.name || 'Yêu thú';
        if (levelEl) levelEl.textContent = (labels[s.enemyKind] || 'Tạp yêu') + ' · ' + H.monsterGiai(s.zone).name + (lvl ? ' · Cấp ' + lvl : '');
        if (bar) bar.style.width = Math.max(0, Math.min(100, battle.enemyMax > 0 ? battle.enemyHp / battle.enemyMax * 100 : 0)) + '%';
        enemyActor.classList.toggle('boss', ['boss', 'boss kiếp'].includes(s.enemyKind));
        enemyActor.classList.toggle('defeated', battle.state === 'won');
        enemyActor.dataset.battle = battle.state;
      }
    }
    stageFrame(stageState.frameCount, isReduced());
  }

  function heroAttack() {
    if (!UI.vfx?.effectsEnabled()) return;
    const s = UI.s();
    heroAttackFrame = stageState.frameCount;
    heroAttackUntil = Date.now() + A.heroFrames('tan_cong', s.path) * 235;
    stageFrame(stageState.frameCount, false);
  }

  function explorationCountdown(end, now = UI.session.serverNow()) {
    const seconds = Math.max(0, Math.ceil((end - now) / 1000));
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  }

  function explorationPose(start, now = UI.session.serverNow()) {
    // Một tư thế kéo dài 9 giây; lựa chọn ngẫu nhiên có thể tái hiện khi tải lại.
    const phase = Math.floor(Math.max(0, now - start) / 9000);
    const seed = Math.imul((Math.floor(start / 1000) ^ (phase + 1)) >>> 0, 1664525) + 1013904223;
    return ((seed >>> 9) & 3) < 2 ? 'di_chuyen' : 'dung_yen';
  }

  function stageFrame(n, reduced) {
    const s = UI.s();
    if (!s.created) return;
    const exploring = s.exploration?.active, battle = exploring?.battle;
    const hero = $('heroSprite'), mode = $('game')?.dataset.stage || 'idle';
    if (hero) {
      const atHome = mode === 'idle' && !exploring;
      const standing = atHome && !s.retreat?.active;
      const action = exploring && !battle ? explorationPose(exploring.start) : standing ? 'dung_chien' : 'dung_yen';
      const body = (standing || battle || (mode === 'combat' && !exploring)) ? A.classArt('body', s.gender, A.branchOf(s)) : '';
      if (!body) A.preloadHero(s.gender, s.realm, action, s.path);
      const src = body || A.heroSrc(s.gender, s.realm, action, reduced || battle ? 0 : n, s.path, hero);
      if (hero.dataset.action !== action) hero.dataset.action = action;
      // Player-pack tracks transient walk/attack/death poses as well. Let it own
      // the accessible label once loaded, so the two clocks cannot overwrite it.
      if (!UI.playerPack) {
        const alt = atHome ? (standing ? 'Đạo thân đang tu luyện' : 'Đạo thân đang bế quan') :
          action === 'di_chuyen' ? 'Đạo thân đang đi bộ lịch luyện' :
          battle ? 'Đạo thân đang giao chiến' :
            exploring ? 'Đạo thân đang ngồi thiền nghỉ ngơi giữa đường' : 'Đạo thân đang nhập định';
        if (hero.alt !== alt) hero.alt = alt;
      }
      hero.classList.toggle('class-art', !!body);
      if (hero.getAttribute('src') !== src) hero.src = src;
    }
    const foe = $('enemySprite');
    if (foe && battle) {
      const src = A.enemySrc(s.zone, s.enemyKind);
      if (foe.getAttribute('src') !== src) foe.src = src;
      const alt = (exploring.name || 'Yêu thú') + ' đang đối đầu';
      if (foe.alt !== alt) foe.alt = alt;
    }
  }

  function updateTimers() {
    const s = UI.s(), now = UI.session.serverNow();
    $$('[data-end]').forEach(el => {
      const end = Number(el.dataset.end);
      el.textContent = now >= end ? 'Sẵn sàng' : duration((end - now) / 1000);
    });
    $$('[data-cooldown]').forEach(el => {
      const t = s.cooldowns[Number(el.dataset.cooldown)] || 0;
      el.textContent = now >= t ? 'Sẵn sàng' : 'Hồi ' + duration((t - now) / 1000);
    });
  }

  UI.chrome = { updateChrome, updateStage, heroAttack, explorationCountdown, explorationPose, stageFrame, updateTimers };
  UI.stageState = stageState;
  Object.assign(UI, { updateChrome, updateStage, updateTimers, heroAttack });
export {};
