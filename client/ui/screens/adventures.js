/* Các bảng mở rộng dùng chung cửa sổ Thế giới / Nhân vật. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, UI = root.HU_UI, L = root.HU_LABELS;
  const { esc, num, moneyNumber, moneyHTML, wallet, tokenHTML, coinLabel, pct, duration, row, btn, card, empty, live, bar, img } = UI.kit;
  const element = i => i < 0 ? 'Vô hệ' : H.ELEMENT_NAMES[i];
  const color = i => root.HU_MERIDIANS?.HE_COLOR?.[H.ELEMENT_NAMES[i]] || '#b6c7dc';
  const signed = n => (n >= 0 ? '+' : '') + pct(n);
  /* Nhãn hệ/linh căn/tông môn/danh phận lấy màu từ client/ui/labels.js. */
  const elementLabel = (i, text = element(i)) => {
    if (!L) return esc(text);
    if (i < 0) return L.span(text, 'element', 'trungHoa');
    const key = H.ELEMENT_NAMES[i];
    return key ? L.span(text, 'element', key) : esc(text);
  };
  const rootLabelHtml = (type, sub, variant = 'name') => {
    const text = type ? H.rootLabel(type, sub) : 'Chưa đo linh căn';
    if (!L || !type) return esc(text);
    return type === 'Dị' && H.DI_LINH_CAN[sub]
      ? L.span(text, 'element', sub, { variant })
      : L.span(text, 'root', type, { variant });
  };
  const sectLabel = (sect, variant = 'name') => !L ? esc(sect?.name || 'Tông môn')
    : L.span(sect?.name || 'Tông môn', 'sect', sect?.id || 'generic', { variant });
  const roleLabel = (role, variant = 'name') => !L ? esc(role?.name || '')
    : L.span(role?.name || '', 'role', role?.id || 'guest', { variant });
  /* Linh căn được đo một lần và lưu trong state; không còn cờ tạm theo tab. */
  const sectMeasured = () => !!UI.s()?.rootMeasured;
  UI.sectMeasured = sectMeasured;
  const clock = a => `<progress class="adventure-progress" max="100" value="0" data-job-start="${a.start}" data-job-end="${a.end}" aria-label="Tiến độ chuyến đi"></progress>${row('Còn lại', live(a.end))}`;
  const date = at => new Date(at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  function dungeonResult(r) {
    const d = H.DUNGEONS.find(x => x.id === r.id);
    return `<section class="bc-last" aria-label="Kết quả chuyến gần nhất">
      <h4>${esc(d.name)}, ${r.floors}/${d.floors} tầng</h4>
      <p class="${r.success ? 'gold' : 'muted'}">${r.success ? 'Đã hạ ' + esc(d.boss) + '.' : 'Đã rút lui dưỡng thương.'}${r.first ? ' Thông quan lần đầu.' : ''}</p>
      <div class="bc-last-rows">${row(coinLabel(), esc(moneyNumber(r.stone)))}${row('Tu vi thực nhận', '+' + num(r.exp))}</div>
    </section>`;
  }
  /* Thanh chỉ số có nhãn chữ và vai trò meter để đọc được bằng trình đọc màn hình. */
  const meter = (label, value, max, cls) => {
    const v = Math.max(0, Math.min(max, value));
    return `<div class="run-meter"><span>${label}</span><div class="meter-bar ${cls}" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${Math.round(max)}" aria-valuenow="${Math.round(v)}"><i style="width:${max > 0 ? v / max * 100 : 0}%"></i></div><b>${num(v)} / ${num(max)}</b></div>`;
  };
  /* ---- Sân khấu bí cảnh: dùng chung bộ diễn hoạt với Lịch luyện ---- */
  const A = root.HU_ASSETS;
  const dKind = (d, floor) => floor >= d.floors ? 'boss' : floor >= Math.ceil(d.floors * .6) ? 'tinh anh' : 'thường';
  const dZone = d => Math.max(0, Math.min((H.ZONES?.length || 1) - 1, d.realm));
  const runDungeon = () => { const run = UI.s().dungeon.run; return run ? { run, d: H.DUNGEONS.find(x => x.id === run.id) } : null; };
  const runStage = UI.stage.create({
    bindHero: image => { const s = UI.s(); image.src = A.battleHeroSrc(s, image); },
    heroIdleMs: () => A.heroFrameMs(UI.s().gender, 'dung_chien'),
    heroFrames: action => { const s = UI.s(); return (A?.preloadHero?.(s.gender, s.realm, action, s.path) || []).map(im => im && im.src).filter(Boolean); },
    foeFrames: action => {
      const c = runDungeon(); if (!c) return [];
      const z = dZone(c.d), k = dKind(c.d, c.run.floor), n = A.enemyFrames(z, k, action) || 1;
      return Array.from({ length: n }, (_, i) => A.enemySrc(z, k, action, i));
    },
    foeIdle: step => {
      const c = runDungeon(); if (!c) return '';
      const z = dZone(c.d), k = dKind(c.d, c.run.floor);
      return A.enemySrc(z, k, 'dung_yen', Math.floor(step / 3) % (A.enemyFrames(z, k, 'dung_yen') || 1));
    },
    active: () => !!UI.s().dungeon.run,
    snapshot: () => {
      const s = UI.s(), g = UI.g(), run = s.dungeon.run, st = g.stats();
      return { hp: st.HP > 0 ? Math.max(0, Math.min(1, s.hp / st.HP)) : 0, mp: 0, enemy: run?.enemyMax > 0 ? Math.max(0, Math.min(1, run.enemyHp / run.enemyMax)) : 0,
        hpValue: s.hp, hpMax: st.HP, enemyValue: run?.enemyHp, enemyMax: run?.enemyMax };
    }
  });
  const runAuto = { ...UI.stage.autoKit.load(), timer: 0 };
  const runAutoStop = () => { root.clearTimeout(runAuto.timer); runAuto.timer = 0; runAuto.on = false; };
  function runAutoTick() {
    root.clearTimeout(runAuto.timer); runAuto.timer = 0;
    if (!runAuto.on) return;
    const c = runDungeon();
    if (!c || !document.querySelector('.run-panel')) { runAutoStop(); return; }
    if (document.hidden || runStage.busy()) { runAuto.timer = root.setTimeout(runAutoTick, 400); return; }
    const s = UI.s(), g = UI.g(), st = g.stats();
    const maxMp = g.maxMp();
    const manuals = UI.stage.manualRows(c.run.cd || {}, { sta: c.run.sta, needSta: H.DUNGEON_RUN.attack });
    const artifacts = UI.stage.artifactRows(c.run.cd || {}).map(r => ({ code: r.code, kind: r.kind === 'jade' && /Hồi/.test(r.meta) ? 'heal' : 'guard', cd: r.cd }));
    const restores = x => x.kind !== 'PILL' ? null : x.effect === 'HOI_MP' ? 'mp' : ['HOI_PHUC', 'HOI_HP'].includes(x.effect) ? 'hp' : null;
    /* Chỉ những đan có nút trên bảng (pillRows: tối đa 12, bậc cao trước), để tự động không chọn đan không có nút. */
    const items = UI.stage.pillRows({ onlyRestore: true }).map(r => ({ code: r.code, n: s.bag[r.code], x: H.item(r.code) }))
      .filter(i => restores(i.x))
      .sort((a, b) => (a.x.tier - b.x.tier) || (a.n - b.n)).map(i => ({ code: i.code, n: i.n, restores: restores(i.x) }));
    const pick = root.HU_AUTO_BATTLE.choose({ mode: 'dungeon', run: H.DUNGEON_RUN, hp: s.hp, maxHp: st.HP, mp: s.mp, maxMp,
      sta: c.run.sta, heavy: c.run.intent === 'heavy', manuals, artifacts, items }, runAuto);
    const el = pick && document.querySelector(`.run-panel [data-act="dungeonAct"][data-move="${pick.action}"]${pick.code ? `[data-code="${CSS.escape(pick.code)}"]` : ''}${Number.isInteger(pick.skillIndex) ? `[data-skill-index="${pick.skillIndex}"]` : ''}`);
    if (el && !el.disabled) el.click();
    else { runAutoStop(); return; }
    runAuto.timer = root.setTimeout(runAutoTick, 1400);
  }
  /* Gọi sau mỗi lần vẽ lại màn có bảng chiến đấu bí cảnh. */
  function mountRun() {
    runStage.mount();
    if (!document.querySelector('.run-panel')) { runAutoStop(); return; }
    if (runAuto.on && !runAuto.timer) runAuto.timer = root.setTimeout(runAutoTick, 700);
  }

  function runPanel() {
    const s = UI.s(), g = UI.g(), run = s.dungeon.run, R = H.DUNGEON_RUN;
    if (!run) return '';
    const d = H.DUNGEONS.find(x => x.id === run.id), enemy = g.runEnemy(d, run.floor), st = g.stats();
    const pips = Array.from({ length: d.floors }, (_, i) => `<i class="${i < run.cleared ? 'done' : i + 1 === run.floor ? 'now' : ''}" aria-hidden="true"></i>`).join('');
    const zone = dZone(d), kind = dKind(d, run.floor);
    const arena = UI.stage.arenaHtml({
      boss: enemy.boss, mode: 'dungeon', bg: UI.kit.abs(A?.zoneBg?.(zone) || A?.BG?.combat || ''),
      hero: { name: s.name, realm: g.realmLabel(), path: s.path, beast: g.activeBeast?.(), hp: s.hp, max: st.HP, mp: s.mp, maxMp: g.maxMp(), src: A.battleHeroSrc(s), alt: s.name + ' đang giao chiến' },
      foe: { tag: enemy.boss ? 'Thủ lĩnh' : 'Hộ vệ', name: enemy.name, realm: H.monsterGiai(zone).name, hp: run.enemyHp, max: run.enemyMax, mp: run.enemyAI?.mp, maxMp: H.ENEMIES.MAX_MP, src: A.enemySrc(zone, kind, 'dung_yen', 0), alt: enemy.name + ' đang đối đầu' },
      center: { round: run.turn + 1 },
      ticker: run.log[0] || ''
    });
    return `<section class="battle-panel dungeon-battle run-panel${enemy.boss ? ' boss' : ''}" aria-label="Chiến đấu trong ${esc(d.name)}, tầng ${run.floor}">
      ${arena}
      <div class="battle-side">
        <div class="battle-run-progress"><div class="run-floors" role="img" aria-label="Đã vượt ${run.cleared}/${d.floors} tầng">${pips}</div>${meter('Thể lực', run.sta, run.staMax, 'sta')}</div>
        <div class="battle-command">
          ${UI.stage.commandDock({ manuals: UI.stage.manualRows(run.cd || {}, { sta: run.sta, needSta: R.attack }), artifacts: UI.stage.artifactRows(run.cd || {}), items: UI.stage.pillRows({ onlyRestore: true }), act: 'dungeonAct', attr: 'move' })}
          <div class="battle-footactions">
            ${btn('Thủ thế', 'dungeonAct', 'data-move="guard" title="Thủ thế hồi thể lực"', false, 'btn-outline btn-sm')}
            ${UI.stage.autoKit.html(runAuto, { act: 'runAuto', compact: true })}
            ${btn('Rút lui', 'dungeonRetreat', '', false, 'btn-outline btn-sm')}
            <button type="button" class="battle-journal-toggle" data-act="battleDock" data-panel="journal" aria-controls="battle-panel-journal" aria-expanded="false" aria-label="Xem diễn biến trận đấu">≡</button>
          </div>
          ${UI.stage.journalPanel(run.log, '<p class="battle-panel-note">Mỗi lượt hồi ' + R.passiveGain + ' thể lực, qua tầng hồi thêm ' + R.floorGain + '. Chiêu tấn công tốn thể lực; thủ thế giúp hồi thể lực. Rút lui giữ thưởng các tầng đã vượt.</p>' + (enemy.boss ? '<p class="hu-dungeon-lore">' + esc(H.STORY.DUNGEONS[d.id]?.boss || '') + '</p>' : ''))}
        </div>
      </div>
    </section>`;
  }
  /* Chữ ký trận bí cảnh: giữ nguyên khi chiêu đang diễn hoạt để nhịp tick không vẽ lại giữa chừng. */
  let heldRun = '';
  function runSignature() {
    if (runStage.busy() && heldRun) return heldRun;
    const s = UI.s(), r = s.dungeon.run;
    return heldRun = r ? [r.id, r.floor, r.turn, Math.round(r.enemyHp), Math.round(r.sta), r.healCd, r.intent, Math.round(s.hp), Math.round(s.mp), r.log[0], r.log.length, JSON.stringify(r.cd || {}), Math.round(r.shield || 0), runAuto.on].join('|') : '';
  }
  const runMeta = () => { const c = runDungeon(); return c ? { title: c.d.name, sub: 'Tầng ' + c.run.floor + ' trên ' + c.d.floors } : null; };

  function runBanner() {
    const c = runDungeon();
    if (!c) return '';
    return `<div class="lt-resume" role="status"><div><b>Đang ở tầng ${c.run.floor}/${c.d.floors} của ${esc(c.d.name)}</b>
      <p>Trận được giữ nguyên, sinh lực và thể lực không đổi khi bạn rời đi.</p></div>${btn('Quay lại trận', 'battlePageResume', '', false, 'btn-gold')}</div>`;
  }

  function dungeons({ id = '' } = {}) {
    const s = UI.s(), g = UI.g(), a = s.dungeon.active, active = H.DUNGEONS.find(d => d.id === a?.id), run = s.dungeon.run;
    const blocked = root.HU_COMMANDS?.activityConflict(s, 'startDungeon');
    const busy = !!a || !!run || !!s.sect.mission || !!blocked, hpOk = s.hp >= g.stats().HP * .5;
    const bonus = Math.round((H.DUNGEON_RUN.bonus - 1) * 100);
    const items = H.DUNGEONS.filter(d => !id || d.id === id).map(d => {
      const locked = s.realm < d.realm, r = s.dungeon.records[d.id], aff = g.affinity(d.element), off = locked || busy || !hpOk;
      const best = r?.best || 0, art = UI.kit.abs(A?.zoneBg?.(dZone(d)) || A?.BG?.combat || '');
      const ticks = Array.from({ length: d.floors }, (_, i) => `<i class="${i < best ? 'done' : ''}"></i>`).join('');
      return `<li class="bc-item${locked ? ' is-locked' : ''}${run?.id === d.id || a?.id === d.id ? ' is-live' : ''}" style="--zone-art:url('${esc(art)}');--el:${color(d.element)}">
        <div class="bc-art" aria-hidden="true"></div>
        <div class="bc-main">
          <h4>${esc(d.name)}</h4>
          <p class="bc-boss">Thủ lĩnh ${esc(d.boss)}</p>
          <p class="bc-desc">${esc(d.desc)}</p>
          <div class="bc-tags"><span>${elementLabel(d.element)}</span><span>${esc(UI.realmName ? UI.realmName(d.realm) : F.REALMS[d.realm])}</span><span>${d.floors} tầng</span><span>${duration(d.seconds)} khi thám hiểm tự động</span></div>
        </div>
        <div class="bc-side">
          <div class="bc-record" role="img" aria-label="Kỷ lục ${best} trên ${d.floors} tầng">
            <div class="bc-ticks">${ticks}</div>
            <p><b>${best}/${d.floors}</b> tầng, ${r?.clears || 0} lần thông quan</p>
          </div>
          ${locked ? `<p class="bc-lock">Mở ở ${esc(UI.realmName ? UI.realmName(d.realm) : F.REALMS[d.realm])}</p>` : `<p class="bc-meta">Tương khắc ${signed(aff)} sát thương. Dự kiến ${g.estimateDungeon(d.id)}/${d.floors} tầng.</p>`}
          <p class="bc-meta">${r?.clears ? 'Hạ thủ lĩnh có thể nhận thêm vật phẩm.' : 'Thông quan đầu: phần thưởng tiền tệ và tu vi cơ bản ×2.'}</p>
          <div class="bc-actions">${btn(locked ? 'Chưa mở' : run?.id === d.id ? 'Đang chiến đấu' : 'Thân chinh giao chiến', 'dungeonEnter', `data-id="${d.id}"`, off, 'btn-gold')}${locked ? '' : btn(a?.id === d.id ? 'Đang thám hiểm' : 'Khởi hành tự động', 'dungeonStart', `data-id="${d.id}"`, off, 'btn-outline')}</div>
        </div>
      </li>`;
    }).join('');
    return `<div class="bc">
      <header class="lt-head"><div><h3>Bí cảnh</h3>
        <p>Vượt tầng để nhận tiền tệ và tu vi; hạ thủ lĩnh có thể nhận thêm bảo vật. Thám hiểm tự động dùng chiến lực lúc xuất phát và chỉ tính thời gian khi trực tuyến. Thân chinh cho phép chọn chiêu, giữ thể lực và tăng ${bonus}% phần thưởng tiền tệ, tu vi cơ bản của các tầng đã vượt.</p></div></header>
      ${blocked && !a && !run ? '<p class="lt-warn">' + esc(blocked) + '</p>' : ''}
      ${runBanner()}
      ${active ? `<section class="bc-live"><h4>Đang thám hiểm ${esc(active.name)}</h4>${clock(a)}<p class="info-note">Thủ lĩnh tầng ${active.floors}: ${esc(active.boss)}</p>${btn('Rút lui', 'dungeonAbort', '', false, 'btn-outline')}</section>` : ''}
      ${s.dungeon.last ? dungeonResult(s.dungeon.last) : ''}
      ${s.sect.mission ? '<p class="lt-warn">Đang nhận nhiệm vụ tông môn. Hoàn tất hoặc hủy nhiệm vụ để vào bí cảnh.</p>' : !hpOk && !run ? '<p class="lt-warn">Cần 50% sinh lực để khởi hành. Bạn đang tự hồi phục.</p>' : ''}
      <ul class="bc-list" aria-label="Danh sách bí cảnh">${items}</ul>
    </div>`;
  }

  function encounters() {
    const e = UI.s().encounter;
    return `<p class="screen-lead">Cơ duyên sẽ hiển lộ khi một chuyến Lịch luyện gặp kỳ ngộ và kết thúc sau mười phút. Phúc Duyên giúp hành trình thêm thuận lợi, Vận Khí giúp tránh họa.</p>
      ${card('Dấu chân cơ duyên', row('Đã khám phá', Object.keys(e.journal).length + '/' + H.ENCOUNTERS.length) + row('Tổng kỳ ngộ', num(e.total)) + '<p class="info-note">Phần thưởng tự nhận và ghi vào Nhật ký tu tiên. Tu vi dừng ở ngưỡng đột phá.</p>')}
      ${card('Kỳ ngộ gần đây', e.recent.map(v => {
        const d = H.ENCOUNTERS.find(x => x.id === v.id), rarity = H.ENCOUNTER_RARITIES[d.rarity];
        return `<article class="encounter-entry"><header><b>${L ? L.span(d.name, 'encounter', rarity.name, { variant: 'name' }) : esc(d.name)}</b><small>${date(v.at)} · ${L ? L.span(rarity.name, 'encounter', rarity.name) : esc(rarity.name)}</small></header><p>${esc(v.text)}</p><p class="hu-dungeon-lore">${esc(H.STORY.ENCOUNTERS[v.id] || '')}</p></article>`;
      }).join('') || empty('Hãy bước vào Lịch luyện để tìm kiếm cơ duyên.'))}
      <details class="adventure-details"><summary>Sổ khám phá · ${Object.keys(e.journal).length}/${H.ENCOUNTERS.length}</summary><div class="adventure-grid">${H.ENCOUNTERS.map(d => {
        const seen = e.journal[d.id], rarity = H.ENCOUNTER_RARITIES[d.rarity];
        return `<article class="discovery ${seen ? '' : 'undiscovered'}"><small>${L ? L.span(rarity.name, 'encounter', rarity.name) : esc(rarity.name)}</small><h3>${seen ? d.name : 'Cơ duyên chưa biết'}</h3><p>${seen ? esc(d.desc) : 'Chờ thiên địa hé lộ.'}</p>${seen ? '<p class="hu-dungeon-lore">' + esc(H.STORY.ENCOUNTERS[d.id] || '') + '</p>' : ''}${seen ? '<small>Đã gặp ' + num(seen.count) + ' lần · ' + date(seen.lastAt) + '</small>' : ''}</article>`;
      }).join('')}</div></details>`;
  }

  function missionBoard() {
    const s = UI.s(), g = UI.g(), active = s.sect.mission, def = H.SECT_MISSIONS.find(x => x.id === active?.id), featured = g.featuredMission();
    const open = g.sectMissions(), all = g.sectMissions(true);
    const ready = active && active.end <= UI.session.serverNow();
    const task = def ? card(def.name, clock(active) + row('Thưởng cống hiến', '+' + Math.round(def.contribution * (active.featured ? 1.5 : 1))) +
      row('Thành công', pct(active.chance)) + (active.featured ? '<p class="gold">★ Nổi bật · thưởng ×1,5</p>' : '') +
      `<div class="action-group">${btn('Nhận thưởng', 'sectMissionClaim', '', !ready)}${btn('Hủy nhiệm vụ', 'sectMissionAbort', '', false, 'btn-outline')}</div>`, { eyebrow: ready ? 'Đã hoàn tất' : 'Đang thực hiện' }) : '';
    return task + card('Ủy thác tông môn', `<p class="info-note">Ủy thác thành công cũng nhận điểm lịch luyện bằng số cống hiến thực nhận, dùng để mượn sách tại Tàng Kinh Các.</p><div class="action-group">${btn(s.sect.repeat ? 'Tự lặp: Bật' : 'Tự lặp: Tắt', 'sectRepeat', `aria-pressed="${s.sect.repeat}"`, false, 'btn-outline')}</div>
      <p class="info-note">Tự lặp sẽ nhận thưởng và nhận lại cùng ủy thác khi đạo hữu trực tuyến. Rời Hư Giới sẽ tạm dừng thời gian nhiệm vụ. Thất bại sẽ tắt tự lặp.</p>
      ${s.dungeon.active ? '<p class="info-note">Đang trong bí cảnh; chờ trở về để nhận nhiệm vụ.</p>' : ''}
      ${[1, 2, 3, 4, 5].map(tier => {
        const list = all.filter(m => m.tier === tier);
        return `<details class="adventure-details" ${tier <= g.sectRank().tier ? 'open' : ''}><summary>Bậc ${tier} · ${list.filter(m => open.includes(m)).length}/${list.length} đã mở</summary><div class="mission-grid">` + list.map(m => {
          const locked = !open.includes(m), bonus = featured?.id === m.id;
          const blocked = locked || !!active || !!s.dungeon.active || s.hp < g.stats().HP * .4;
          return `<article class="mission-tile${locked ? ' is-locked' : ''}${bonus ? ' is-featured' : ''}">
            <header><h4>${esc(m.name)}</h4>${bonus ? '<b class="mission-badge">★ Nổi bật</b>' : locked ? '<b class="mission-badge">🔒 Chưa mở</b>' : ''}</header>
            <dl class="mission-stats"><div><dt>Thời gian</dt><dd>${duration(m.seconds)}</dd></div><div><dt>Thành công</dt><dd>${pct(g.missionChance(m))}</dd></div><div><dt>Cống hiến</dt><dd>+${Math.round(m.contribution * (bonus ? 1.5 : 1))}</dd></div></dl>
            <p class="mission-desc">${locked ? 'Cần bậc nhiệm vụ ' + m.tier + ' · ' + F.REALMS[m.minRealm] : esc(m.desc)}${bonus ? ' · thưởng ×1,5' : ''}</p>
            ${btn(locked ? 'Chưa mở' : 'Nhận', 'sectMissionStart', `data-id="${m.id}"`, blocked, locked ? 'btn-outline' : 'btn-gold')}</article>`;
        }).join('') + '</div></details>';
      }).join('')}`);
  }
  /* Kho tông môn: lưới ô vật phẩm giống Tàng Bảo Các; chạm ô để xem chi tiết và đổi. */
  function sectShop() {
    const s = UI.s(), g = UI.g();
    const cards = H.SECT_SHOP.filter(x => !x.sect || x.sect === s.sect.id).map(d => {
      const o = g.sectShopOffer(d.id), name = o.item?.name || d.name, id = 'sectshop:' + d.id;
      const cannot = o.locked || s.sect.contribution < o.cost;
      const meta = o.locked ? '🔒 ' + H.SECT_RANKS[d.rank].name : (o.item ? F.REALMS[o.item.tier] : H.SECT_RANKS[d.rank].name);
      UI.peek.set(id, { title: name, eyebrow: 'Kho tông môn', body: (o.item ? `<div class="shop-peek-art">${img(o.item.code)}</div>` : '') + row('Số lượng', '×' + d.count) + row('Giá', tokenHTML(o.cost, 'contribution')) +
        `<p class="info-note">${H.SECT_RANKS[d.rank].name}${o.item ? ' · ' + F.REALMS[o.item.tier] : ''}</p><div class="action-group">${btn('Đổi · ' + tokenHTML(o.cost, 'contribution'), 'sectBuy', `data-id="${d.id}"`, cannot, 'btn-gold btn-wide')}</div>` });
      return `<button type="button" class="shop-card${o.locked ? ' is-locked' : ''}" data-act="peek" data-peek="${esc(id)}" aria-label="${esc(name)} · ${esc(meta)} · ${num(o.cost)} cống hiến">
        <span class="shop-card-art">${o.item ? img(o.item.code) : '<span aria-hidden="true">◈</span>'}</span>
        <span class="shop-card-name">${esc(name)}${d.count > 1 ? ' ×' + d.count : ''}</span>
        <span class="shop-card-meta">${esc(meta)}</span>
        <span class="shop-card-price">${tokenHTML(o.cost, 'contribution')}</span></button>`;
    }).join('');
    return `<p class="screen-lead">Vật phẩm gần bậc hiện tại; giá tăng theo cảnh giới. Tiêu cống hiến không giảm bậc cống hiến.</p><div class="shop-grid sect-shop-grid">${cards}</div>`;
  }
  function libraryRecipe(x, g) {
    const requirement = UI.realmName ? UI.realmName(x.tier) : F.REALMS[x.tier];
    if (x.kind === 'PILL') {
      const r = g.recipe(x.code);
      const herbs = Object.entries(r.herbs).map(([code, count]) => (H.item(code)?.name || code) + ' ×' + count).join(', ');
      return `<details class="sect-book-recipe"><summary>${esc(x.name)} <small>${esc(requirement)}</small></summary><p>${esc(x.description || '')}</p><p>Nguyên liệu: ${esc(herbs)} · ${moneyHTML(r.stone)} · ${duration(r.time)}</p></details>`;
    }
    if (x.kind === 'EQ' || x.kind === 'TAL') {
      const r = g.forgeRecipe(x.code);
      const materials = [(H.item(r.herb)?.name || 'Linh tài') + ' ×' + r.count, r.ink ? H.item(r.ink)?.name || r.ink : '', r.manual ? 'Cần lĩnh ngộ ' + (H.item(r.manual)?.name || r.manual) : ''].filter(Boolean).join(' · ');
      return `<details class="sect-book-recipe"><summary>${esc(x.name)} <small>${esc(requirement)}</small></summary><p>${esc(x.description || '')}</p><p>Nguyên liệu: ${esc(materials)} · ${moneyHTML(r.stone)}</p></details>`;
    }
    const herb = H.item(x.code.slice(5));
    const def = H.DESIGN.seedsByHerb[herb?.code];
    const growing = def ? 'Đất: ' + (def['điều kiện đất'] || 'bất kỳ') + ' · ' + def['thời gian trồng (phút)'] + ' phút' : 'Xem ô linh điền để biết điều kiện trồng.';
    return `<details class="sect-book-recipe"><summary>${esc(x.name)} <small>${esc(requirement)}</small></summary><p>Thu hoạch: ${esc(herb?.name || 'linh thảo')} · ${esc(growing)}</p></details>`;
  }
  function sectLibrary() {
    const s = UI.s(), g = UI.g(), points = s.adventurePoints || 0;
    const selected = H.SECT_BOOKS.find(b => b.id === s.borrowedBook);
    /* Chỉ hiện sách của giới đang đứng (map hiện tại); sách không còn nhãn chữ, chỉ bìa + tên thư pháp. */
    const level = { ha_gioi: 'ha', linh_gioi: 'linh', tien_gioi: 'tien' }[A.worldOf(s.zone || 0)] || 'ha';
    const tierOf = { ha: 0, linh: 1, tien: 2 }[level];
    const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
    const shelves = H.SECT_BOOKS.filter(book => book.id.endsWith('_' + level)).map(book => {
      const current = selected?.id === book.id, locked = s.realm < book.minRealm;
      const state = current ? 'Đang mượn' : locked ? 'Cần ' + F.REALMS[book.minRealm] : 'Mượn · ' + num(book.cost) + ' điểm';
      const [cc, cr] = book.cover || [0, 0];
      const title = book.name.split(' · ')[0];
      return `<button type="button" class="sect-book${locked ? ' is-locked' : ''}${current ? ' is-current' : ''}" data-act="borrowSectBook" data-id="${esc(book.id)}" title="${esc(title + ' · ' + state)}" aria-label="${esc(title + ' · ' + state)}"${current || locked || points < book.cost ? ' disabled' : ''}>` +
        `<span class="sect-book-art"><img data-q="${tierOf}" src="${BLANK}" alt="" aria-hidden="true"><span class="sect-book-cover" aria-hidden="true" style="background-image:url('${A.BASE}items/bi_tich/luyen_dan.webp');background-position:${cc * 25}% ${cr * 25}%"></span></span>` +
        `<span class="sect-book-name">${esc(title)}</span></button>`;
    }).join('');
    let reading = '';
    if (selected) {
      const entries = H.ITEMS.filter(x => x.kind === selected.kind && x.tier >= selected.minRealm && x.tier <= selected.maxRealm);
      reading = card('Đang đọc · ' + esc(selected.name), `<p>${entries.length} mục · bấm vào từng mục để xem chi tiết. Công thức chế tạo chỉ dùng được khi đang mượn đúng sách; cảnh giới và điều kiện nghề vẫn áp dụng.</p>${selected.kind === 'EQ' || selected.kind === 'TAL' ? '<p class="info-note">Luyện khí và chế phù mở ở Kết Đan; một số công thức cần bí tịch riêng.</p>' : ''}${selected.kind === 'PILL' ? '<button class="btn btn-outline" data-go="craft:dan">Đến Luyện đan</button>' : ['EQ','TAL'].includes(selected.kind) ? '<button class="btn btn-outline" data-go="craft:khi">Đến Luyện khí & Chế phù</button>' : '<button class="btn btn-outline" data-go="craft:dien">Đến Linh điền</button>'}<div class="sect-book-recipes">${entries.map(x => libraryRecipe(x,g)).join('')}</div>`, { eyebrow: 'Sách đang mượn' });
    }
    return `<section class="sect-library"><div class="sect-library-intro"><span class="eyebrow gold">Tàng Kinh Các</span><h3>Tri thức trên tiên lộ</h3><p>Nhận 20 điểm mỗi chuyến lịch luyện và thêm điểm khi hoàn thành ủy thác tông môn.</p><p>Mỗi lần mượn sách tốn điểm lịch luyện. Đạo hữu được giữ một quyển đến khi đổi sang quyển khác; đọc lại quyển đang mượn không tốn thêm điểm.</p></div>${reading}<div class="sect-book-grid">${shelves}</div></section>`;
  }
  function sectRite() {
    const s = UI.s(), g = UI.g(), seen = sectMeasured(), disciple = g.sectDisciple();
    const rootName = H.rootLabel(s.rootType, s.rootSub);
    const guide = H.DESIGN.npc.NPC001;
    const guideName = L ? L.span(guide?.['tên NPC'] || 'Người dẫn đường', 'role', 'npc', { variant: 'name' }) : esc(guide?.['tên NPC'] || 'Người dẫn đường');
    const result = seen && disciple ? `<div class="sect-rite-result" role="status"><span>Linh căn</span><strong>${rootLabelHtml(s.rootType, s.rootSub)}</strong><span>Danh phận nhập môn</span><b>${roleLabel(disciple)}</b>${s.sect.joined ? '<small>Danh phận được ghi nhận khi gia nhập.</small>' : '<small>Chọn tông môn để xác nhận danh phận.</small>'}</div>` : '<div class="sect-rite-prompt">Đặt tay lên bia đá để soi rõ linh căn.</div>';
    return `<section class="sect-rite" aria-label="Bia đo linh căn"><div class="sect-rite-top"><span class="eyebrow gold">Sơ nhập sơn môn</span><h2>Vấn Linh Đài</h2><p>Thiên địa làm chứng · một niệm khai linh</p></div>${result}${s.demon?.active && s.demon.known ? '<p class="info-note">Ma khí của bạn đã lộ: Thanh Vân Tông sẽ từ chối, Huyết Sát Môn vẫn nhận.</p>' : ''}<p class="info-note">Thanh Vân Tông từ chối Ngụy và Vô linh căn · Huyết Sát Môn nhận mọi căn cơ · Vạn Dược Cốc nâng tạp dịch lên ngoại môn.</p><div class="sect-rite-bottom"><div class="sect-rite-guide"><img src="${esc(guide?.ảnh || '')}" alt="" loading="lazy"><p><b>${guideName}</b><br>Hãy chạm bia để xem linh căn và danh phận.</p></div>${btn(seen ? 'Đo lại linh căn' : 'Chạm bia đo linh căn', 'sectMeasure', '', false, 'btn-gold')}</div></section>`;
  }
  /* Sơn môn: cảnh toàn màn hình, mỗi khu là một tấm biển đặt trên cảnh. Chọn khu để mở trang con. */
  const SECT_ZONES = [['missions', 'Nhiệm vụ'], ['exploration', 'Lịch luyện'], ['library', 'Tàng Kinh Các'], ['shop', 'Kho tông môn'], ['ranks', 'Bậc cống hiến'], ['members', 'Đồng môn'], ['work', 'Công trình'], ['factions', 'Thế lực']];
  function zoneStatus(id, d) {
    const s = UI.s(), g = UI.g(), m = s.sect.mission, e = s.exploration?.active;
    if (id === 'missions') return m ? { text: 'Đang làm · ' + live(m.end), alert: m.end <= Date.now() } : { text: d ? 'Nhận việc tông môn' : 'Chưa nhập môn · ứng tuyển', alert: !d };
    if (id === 'exploration') return e ? { text: e.battle ? 'Đang giao chiến' : 'Đang lịch luyện', alert: !!e.battle } : { text: 'Điểm lịch luyện ' + num(s.adventurePoints || 0) };
    if (id === 'library') { const b = H.SECT_BOOKS.find(x => x.id === s.borrowedBook); return { text: b ? esc(b.name) : 'Chưa mượn sách' }; }
    if (id === 'shop') return { text: d ? tokenHTML(s.sect.contribution, 'contribution') : 'Cần nhập môn' };
    if (id === 'members') return { text: d ? 'Gặp gỡ đồng môn' : 'Cần nhập môn' };
    if (id === 'work') return { text: d ? 'Chung tay góp vật tư mỗi ngày' : 'Nhập môn để cùng xây dựng' };
    if (id === 'factions') return { text: 'Danh tiếng và quan hệ tông môn' };
    return { text: d ? esc(g.sectRank().name) : 'Cần nhập môn' };
  }
  function sectHub() {
    const d = UI.g().sectDefinition();
    const zones = SECT_ZONES.map(([id, label], i) => {
      const st = zoneStatus(id, d);
      return `<button type="button" class="hub-zone" style="--i:${i}" data-act="sectPanel" data-panel="${id}"><span class="hub-zone-name">${label}${st.alert ? '<i class="hub-dot" aria-hidden="true"></i>' : ''}</span><span class="hub-zone-line">${st.text}</span></button>`;
    }).join('');
    return `<section class="sect-hub" aria-label="Sơn môn"><header class="hub-title"><h2>${d ? sectLabel(d) : 'Sơn môn'}</h2><p>${d ? 'Chọn một nơi trong tông môn.' : 'Chưa gia nhập tông môn. Chọn một tông ở mục Nhiệm vụ để ứng tuyển.'}</p></header><div class="hub-zones">${zones}</div></section>`;
  }
  /* Ví tông môn: linh thạch, điểm lịch luyện (mượn sách), cống hiến (đổi kho) luôn hiện trên đầu. */
  const sectWallet = (focus = '') => {
    const s = UI.s();
    return wallet([
      { icon: UI.kit.coinLabel(), label: UI.kit.currency().name, value: esc(moneyNumber(s.stone)), focus: focus === 'stone' },
      { icon: '✦', label: 'Điểm lịch luyện', value: num(s.adventurePoints || 0), focus: focus === 'points' },
      { icon: '◈', label: 'Cống hiến', value: num(s.sect.contribution), focus: focus === 'contribution' }
    ], 'Tài sản tông môn');
  };
  function sect(tab = 'hub') {
    const s = UI.s(), g = UI.g(), d = g.sectDefinition();
    if (tab === 'hub') return (d ? sectWallet() : '') + sectHub();
    const sub = SECT_ZONES.some(z => z[0] === tab) ? tab : 'missions';
    const nav = `<div class="sect-subhead"><button type="button" class="sect-back" data-act="sectPanel" data-panel="hub">‹ Sơn môn</button><h3>${SECT_ZONES.find(z => z[0] === sub)[1]}</h3></div>`;
    if (sub === 'exploration') return nav + UI.screens.combat.panel();
    if (sub === 'work' || sub === 'factions') return nav + UI.sectWork.render(sub);
    /* Đã đo linh căn thì ẩn bia đo; chỉ còn việc chọn tông môn hoặc làm nhiệm vụ. */
    const rite = '';
    /* Chưa đo linh căn: các tab khác không có bia đá, thêm lối tắt về Nhiệm vụ
       để người chơi không gặp nút "Gia nhập" bị khóa mà không rõ đường đi. */
    const riteLink = '';
    if (!d) return nav + rite + `<p class="screen-lead">Chọn một tông môn để ứng tuyển. Tông sẽ đo linh căn hoặc thử thể chất ngay trước sơn môn; đạt thì nhập môn, không đạt thì vẫn là tán tu.</p>${riteLink}<div class="adventure-grid">${H.SECTS.map(x => card(sectLabel(x), `<p>${x.desc}</p><p class="gold">${x.bonus}</p>` + btn('Ứng tuyển', 'sectTrial', `data-id="${x.id}"`, false))).join('')}</div>`;
    if (sub === 'members') return nav + UI.multiplayer.render('sect');
    const rank = g.sectRank();
    const header = card(sectLabel(d), `<p>${d.desc} <b class="gold">${d.bonus}</b></p>` + row('Danh phận', g.sectDisciple() ? roleLabel(g.sectDisciple()) : 'Chưa xác định') + row('Bậc cống hiến', rank.name) + row('Cống hiến khả dụng', num(s.sect.contribution)) + row('Điểm lịch luyện', num(s.adventurePoints || 0)) + row('Tổng cống hiến', num(s.sect.earned)) +
      row('Thu nhập tông môn', moneyHTML(g.sectIncome()) + '/giây') +
      (rank.next ? bar((s.sect.earned - rank.at) / (rank.next.at - rank.at) * 100) + `<p class="info-note">Tích thêm ${num(rank.next.at - s.sect.earned)} cống hiến để lên ${rank.next.name}.</p>` : '<p class="gold">Đã đạt bậc cống hiến cao nhất.</p>') +
      `<div class="action-group">${btn(s.sect.blessing ? 'Tắt chúc phúc' : 'Chúc phúc +10% tốc độ hấp thụ linh khí', 'blessing', '', false, 'btn-outline')}${btn('Cống hiến · ' + moneyHTML(F.price_ha(s.realm)), 'donate', '', s.stone < F.price_ha(s.realm), 'btn-outline')}</div>`);
    const panels = { missions: missionBoard, library: sectLibrary, shop: sectShop, ranks: () => card('Các bậc cống hiến', H.SECT_RANKS.map(r => row(r.name, num(r.at) + ' tổng cống hiến · bậc ' + r.tier)).join('') + '<p class="info-note">Cống hiến đã kiếm tính cả nhiệm vụ và quyên góp. Rời tông môn sẽ đặt lại bậc cống hiến, cống hiến và chúc phúc.</p>' + btn('Rời tông môn', 'sectLeave', '', !!s.sect.mission, 'btn-outline')) };
    /* Thẻ thông tin tông môn (danh phận, cống hiến, chúc phúc) chỉ đặt ở Bậc cống hiến, không lặp ở các nơi khác. */
    const focus = { library: 'points', shop: 'contribution', ranks: 'contribution' }[sub] || '';
    return nav + sectWallet(focus) + rite + (sub === 'ranks' ? header : '') +
      (s.sect.last && sub === 'missions' ? `<p class="adventure-result info-note">${esc(s.sect.last.text)}</p>` : '') + panels[sub]();
  }

  /* Tổng quan linh căn và thế mạnh. Hỗn Độn là bí mật: chỉ hiện khi người chơi đã có. */
  function rootOverview() {
    const s = UI.s(), g = UI.g();
    if (!s.rootMeasured) return card('Linh căn chưa được soi rõ',
      '<p>Đạo thân chưa biết linh căn của mình. Hãy đến <b>Vấn Linh Đài</b> ở Tông môn để đo lần đầu; kết quả sẽ cố định và không thể đổi.</p>' +
      btn('Đến Vấn Linh Đài', 'sectPanel', 'data-panel="missions"', false, 'btn-gold'), { eyebrow: 'Chưa đo' });
    const type = s.rootType, info = H.ROOT_TYPES[type] || { group: 'ngu_hanh', desc: '' };
    const group = H.ROOT_GROUPS.find(x => x.id === info.group);
    const combat = F.LINH_CAN_COMBAT[type] || 1, trib = F.LINH_CAN_TRIB[type] || 1;
    let extra = '';
    if (type === 'Dị') {
      const di = H.DI_LINH_CAN[s.rootSub];
      if (di) extra = `<div class="root-di"><b>${L ? L.span(di.name, 'element', s.rootSub) : esc(di.name)} · ${esc(di.role)}</b><p>${esc(di.desc)}</p><p class="root-di-fx">Thế mạnh: ${esc(UI.rootEffectText(di.effects))}</p></div>`;
    } else if (type === 'Hỗn Độn') {
      extra = `<div class="root-di"><b>Giữ các hệ thành phần ban đầu</b><p>Không bị khắc; khắc ngũ hành và dị linh căn +10%.</p></div>`;
    }
    const body = `<p>${esc(info.desc)}</p>${row('Tốc độ hấp thụ linh khí', '×' + F.LINH_CAN_RATE[type])}${combat > 1 ? row('Chiến lực', '×' + combat) : ''}${row('Chịu lôi kiếp', '×' + trib)}${extra}`;
    const rank = (types, cur) => types.map(n => L
      ? L.span(n, 'root', n, { className: 'root-chip' + (cur === n ? ' is-current' : '') })
      : `<span class="root-chip ${cur === n ? 'is-current' : ''}">${esc(n)}</span>`).join('<span class="root-sep">›</span>');
    const classes = `<div class="root-class"><b>Ngũ hành cơ bản</b><div>${rank(['Ngụy', 'Tứ hành', 'Tam hành', 'Song', 'Thiên'], type)}</div><p class="info-note">Theo số hệ đạt 50 điểm; Thiên là một hệ thuần, không biến thể.</p></div>` +
      `<div class="root-class"><b>Dị linh căn</b><div>${H.DI_KEYS.map(k => L
        ? L.span(H.DI_LINH_CAN[k].name, 'element', k, { className: 'root-chip' + (type === 'Dị' && s.rootSub === k ? ' is-current' : '') })
        : `<span class="root-chip ${type === 'Dị' && s.rootSub === k ? 'is-current' : ''}">${esc(H.DI_LINH_CAN[k].name)}</span>`).join('<span class="root-sep">·</span>')}</div><p class="info-note">Dị khắc hệ gốc và không bị hệ gốc khắc.</p></div>` +
      (type === 'Hỗn Độn' ? `<div class="root-class"><b>Chí tôn</b><div>${rank(['Hỗn Độn'], type)}</div></div>` : '');
    return card(rootLabelHtml(type, s.rootSub, 'badge'), body, { eyebrow: (group ? group.name : 'Linh căn').toUpperCase() }) + card('Phân loại linh căn', classes, { eyebrow: 'Ba nhóm' });
  }

  const ELEMENT_TEXT = [
    'Sắc bén, thiên về công phạt.', 'Sinh cơ bừng bừng, thiên về sinh lực và hồi phục.', 'Uyển chuyển, thiên về linh lực và né tránh.',
    'Bùng nổ, thiên về uy lực và sát thương bạo kích.', 'Vững chãi, thiên về phòng thủ và giảm sát thương.'
  ];
  /* Tab Kinh mạch: linh căn của nhân vật và kiến thức ngũ hành cơ bản. */
  function roots() {
    const s = UI.s(), els = UI.g().activeElements();
    const names = H.ELEMENT_NAMES;
    const elements = names.map((name, i) => {
      const beats = names[H.BEATS[i]], beatenBy = names[H.BEATS.indexOf(i)];
      const have = els.includes(i);
      return card(`${elementLabel(i, name)} · ${s.roots[i] ?? 0} điểm${have ? ' · đã có' : ''}`,
        `<p>${esc(ELEMENT_TEXT[i])}</p><p class="root-di-fx">Thế mạnh: ${esc(UI.rootEffectText(H.ELEMENT_BASE[i]))}</p>` +
        row('Khắc', beats) + row('Bị khắc bởi', beatenBy), { cls: have ? '' : 'adventure-locked' });
    }).join('');
    const rules = card('Tương sinh và tương khắc',
      '<p><b>Tương sinh:</b> Mộc → Hỏa → Thổ → Kim → Thủy → Mộc.</p><p><b>Tương khắc:</b> Kim → Mộc → Thổ → Thủy → Hỏa → Kim.</p>' +
      '<p class="info-note">Đánh trúng hệ bị khắc: sát thương +20%. Bị hệ khắc mình đánh: −20%. Dị linh căn khắc hệ gốc và không bị hệ gốc khắc.</p>', { eyebrow: 'Quy luật' });
    const count = card('Số hệ quyết định loại linh căn',
      '<p>Mỗi hệ đạt từ 50 điểm là một hệ linh căn. Càng ít hệ, linh lực càng tinh thuần và hấp thụ linh khí càng nhanh: Ngụy (5 hệ) → Tứ hành → Tam hành → Song → Thiên (1 hệ thuần).</p>' +
      '<p class="info-note">Dị linh căn là biến thể cao cấp của một hệ gốc (Băng, Lôi, Phong, Độc), có thế mạnh riêng.</p>', { eyebrow: 'Phân loại' });
    return `<div class="screen-grid">${rootOverview()}</div>
      <h3 class="root-section-title">Ngũ hành cơ bản</h3>
      <div class="adventure-grid">${elements}</div>
      <div class="screen-grid">${rules}${count}</div>`;
  }
  function update() {
    const now = UI.session.serverNow();
    document.querySelectorAll('[data-job-end]').forEach(el => {
      const start = Number(el.dataset.jobStart), end = Number(el.dataset.jobEnd);
      el.value = Math.max(0, Math.min(100, (now - start) / Math.max(1, end - start) * 100));
    });
    document.querySelectorAll('[data-act="sectMissionClaim"]').forEach(el => { el.disabled = !UI.s().sect.mission || UI.s().sect.mission.end > now; });
    document.querySelectorAll('[data-act="encounter"]').forEach(el => { el.disabled = UI.s().encounter.usedAt + 90000 > now; });
  }
  UI.adventure = { dungeons, encounters, sect, roots, update, runPanel, runSignature, runMeta, mountRun, runBusy: runStage.busy };
  UI.action('sectMeasure', async () => {
    if (!UI.session?.playerId) throw Error('Chưa có đạo thân để đo linh căn.');
    const before = UI.s();
    const r = await UI.command('measureRoots');
    UI.toast('Bia đã soi rõ ' + H.rootLabel(r.rootType, r.rootSub) + '. Linh căn đã định, không thể đổi.', { type: 'gold', title: 'Vấn Linh Đài' });
    if (!before.rootMeasured) UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_khi', fps: 12, size: 'clamp(110px,17vw,180px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('dungeonStart', async (el, d) => { await UI.command('startDungeon', { id: d.id }); UI.toast('Đã khởi hành. Kết quả sẽ tự ghi vào nhật ký.', { type: 'gold', title: 'Bí cảnh' }); });
  UI.action('dungeonEnter', async (el, d) => {
    await UI.command('enterDungeon', { id: d.id });
    UI.toast('Vào bí cảnh. Dùng công pháp, pháp bảo và đan hồi phục; thấy cảnh báo đòn nặng nên dùng chiêu phòng ngự.', { type: 'gold', title: 'Bí cảnh' });
  });
  UI.action('runAuto', (el, d) => {
    if (d.auto !== 'on') return UI.KEEP;
    runAuto.on = !runAuto.on;
    if (!runAuto.on) runAutoStop(); else runAuto.timer = root.setTimeout(runAutoTick, 300);
  });
  const MOVE_LABEL = { attack: 'Xuất chiêu', power: 'Trọng kích', guard: 'Thủ thế', heal: 'Hồi phục' };
  UI.action('dungeonAct', async (el, d) => {
    if (runStage.busy()) { UI.toast('Chiêu thức đang thi triển, hãy chờ một nhịp.', { type: 'info', title: 'Bí cảnh' }); return UI.KEEP; }
    runStage.capture();
    let r;
    const payload = { action: d.move, ...(d.code ? { code: d.code } : {}),
      ...(d.move === 'manual' && d.skillIndex !== undefined ? { skillIndex: Number(d.skillIndex) } : {}) };
    try { r = await UI.command('dungeonAct', payload); } catch (error) { runStage.cancel(); throw error; }
    if (!r) return UI.KEEP;
    if (d.move !== 'retreat' && !r.ended) runStage.queue({
      element: d.move === 'manual' ? H.MANUALS.skillOf(H.item(d.code), Number(d.skillIndex || 0))?.element || '' : '',
      action: d.move, kind: d.code ? H.item(d.code)?.kind || '' : '', effect: d.move === 'artifact' ? H.DESIGN?.effects?.[H.item(d.code)?.code]?.['hiệu ứng'] || '' : d.move === 'item' ? H.item(d.code)?.effect || '' : '', cry: d.move === 'manual' ? H.MANUALS.skillOf(H.item(d.code), Number(d.skillIndex || 0))?.name || '' : d.code ? H.item(d.code)?.name || 'Công pháp' : MOVE_LABEL[d.move] || '', dealt: Math.max(0, Number(r.dealt) || 0), healed: Math.max(0, Number(r.healed) || 0),
      taken: Math.max(0, Number(r.taken) || 0), crit: !!r.crit, takenCrit: !!r.takenCrit, counter: !!r.counter && !r.floorCleared, state: 'active'
    });
    if (r.ended || r.died) runAutoStop();
    if (r.ended) {
      UI.toast(r.ended.text, { type: r.ended.success ? 'loot' : r.ended.why === 'defeat' ? 'danger' : 'info', title: r.ended.success ? 'Thông quan bí cảnh' : 'Kết thúc chuyến bí cảnh' });
      if (r.ended.success) UI.vfx?.stage({ kind: 'chien_dau', variant: 'phi_thang', fps: 14, size: 'clamp(110px,18vw,190px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
    } else if (r.floorCleared) UI.toast('Qua tầng ' + r.floorCleared + '. Thể lực hồi thêm ' + H.DUNGEON_RUN.floorGain + '.', { type: 'success', title: 'Bí cảnh' });
  });
  UI.action('dungeonRetreat', async () => {
    const run = UI.s().dungeon.run;
    UI.modal('Rút lui khỏi bí cảnh?', '<p>Giữ phần thưởng của ' + (run?.cleared || 0) + ' tầng đã vượt; các tầng còn lại bỏ dở.</p>', async () => {
      const r = await UI.command('dungeonAct', { action: 'retreat' });
      UI.toast(r.ended.text, { type: 'info', title: 'Rút lui' });
    }, 'Rút lui');
    return UI.KEEP;
  });
  // Phím 1–4 chọn hành động khi bảng chiến đấu đang mở và không đang gõ chữ.
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || $('modalLayer')?.hidden === false) return;
    const n = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].indexOf(e.key);
    if (n < 0) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]') || !document.querySelector('.run-panel')) return;
    /* 1–0: mười kỹ năng đầu tiên theo thứ tự các công pháp đang vận. */
    const b = document.querySelector(`.run-panel .battle-skill[aria-keyshortcuts="${e.key}"]`);
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  });
  UI.action('dungeonAbort', async () => { UI.modal('Rút khỏi bí cảnh?', '<p>Chuyến đi hiện tại sẽ không có phần thưởng.</p>', async () => await UI.command('abortDungeon'), 'Rút lui'); return UI.KEEP; });
  UI.action('sectPanel', async (el, d) => { if (['hub', 'missions', 'library', 'shop', 'ranks', 'members', 'exploration', 'work', 'factions'].includes(d.panel)) UI.go('sect:' + d.panel); });
  UI.action('borrowSectBook', async (el, d) => { const book = await UI.command('buySect', { id: d.id }); UI.toast('Đã mượn ' + book.name + ' · còn ' + num(book.points) + ' điểm lịch luyện.', { type: 'success', title: 'Tàng Kinh Các' }); });
  UI.action('sectRepeat', async () => { await UI.command('setSectRepeat', { enabled: !UI.s().sect.repeat }); });
  UI.action('sectMissionAbort', async () => { UI.modal('Hủy nhiệm vụ?', '<p>Nhiệm vụ hiện tại không có phần thưởng; tự lặp sẽ tắt.</p>', async () => await UI.command('abortSectMission'), 'Hủy nhiệm vụ'); return UI.KEEP; });
  UI.action('sectLeave', async () => { UI.modal('Rời tông môn?', '<p>Bậc cống hiến, cống hiến và chúc phúc sẽ đặt lại. Sau đó có thể chọn tông môn mới.</p>', async () => { await UI.command('leaveSect'); UI.view.sectPanel = 'missions'; }, 'Rời tông môn'); return UI.KEEP; });
  UI.action('sectBuy', async (el, d) => { const r = await UI.command('buySect', { id: d.id, ...(d.element === undefined ? {} : { element: Number(d.element) }) }); UI.toast('Nhận ' + r.name + ' ×' + r.count + '.', { type: 'loot', title: 'Kho tông môn' }); });
export {};
