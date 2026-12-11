import UI from '../core.js';
/* HƯ GIỚI · MÀN TU LUYỆN */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;

  const { $, esc, clamp, num, money, moneyNumber, moneyHTML, coinLabel, pct, duration, row, btn, img, codeAttr, bar, card, empty, live } = UI.kit;

  function pillsBy(effect) {
    const s = UI.s();
    return Object.keys(s.bag).map(H.item)
      .filter(x => x && x.kind === 'PILL' && x.effect === effect && x.tier <= s.realm + 1)
      .sort((a, b) => b.tier - a.tier || b.sub - a.sub);
  }

  function nearGoals() {
    const s = UI.s(), g = UI.g(), need = g.need(), goals = [];
    if (s.completed) goals.push({ icon: '☯', text: 'Đã chứng đạo. Đạo quả kiếp này đã viên mãn.', go: 'meta:destiny', cta: 'Thiên mệnh' });
    else if (s.qi >= need) {
      const odds = g.breakthroughOdds();
      goals.push({ icon: '⚡', text: odds.doomed ? `Căn cơ đã đầy nhưng hộ kiếp chưa đủ sức (${odds.failing.join(', ')}). Hãy xem kỹ nguy cơ trước khi vượt cảnh.` : `Căn cơ đã đầy · xác suất ${pct(odds.chance)}.`, go: 'tribulation', cta: odds.doomed ? 'Chuẩn bị hộ kiếp' : 'Thiên kiếp' });
    }
    else goals.push({ icon: '☯', text: `Còn khoảng ${duration(F.time_to_goal(need, s.qi, g.rate()))} tu luyện để ${g.isPeakStage() ? 'đủ căn cơ vượt đại cảnh giới' : 'tự vượt sang tầng kế tiếp'}.`, go: 'character:skills', cta: 'Công pháp' });
    const life = g.lifeInfo();
    if (!s.completed && (life.left <= 40 || life.seconds <= 1800)) goals.unshift({ icon: '⌛', text: `Thọ nguyên còn ${num(Math.floor(life.left))} năm, khoảng ${duration(life.seconds)} nữa sẽ tọa hóa${Number.isFinite(life.safeSeconds) ? ` (vắng mặt quá ${duration(life.safeSeconds)} cũng tọa hóa)` : ''}.`, go: 'character:bag', cta: 'Hành trang' });
    const job = s.craftQueue[0];
    if (job) goals.push({ icon: '⚗', text: `Mẻ đan ${esc(H.item(job.code).name)} sẽ hoàn thành sau ${live(job.end)}.`, go: 'craft:dan', cta: 'Nghề phụ' });
    const plot = [...s.garden].sort((a, b) => a.end - b.end)[0];
    if (plot) goals.push({ icon: '❀', text: `Linh điền: ${esc(H.item(plot.herb).name)} chín sau ${live(plot.end)}.`, go: 'craft:dien', cta: 'Linh điền' });
    if (!Object.keys(s.learned).length && Object.keys(s.bag).some(k => H.item(k)?.kind === 'BT')) goals.push({ icon: '✧', text: 'Có công pháp trong túi chưa lĩnh ngộ.', go: 'character:bag', cta: 'Hành trang' });
    if (!s.sect.joined) goals.push({ icon: '⌂', text: 'Gia nhập tông môn để tích lũy ' + F.currency(s.realm).name.toLocaleLowerCase('vi-VN') + ' định kỳ.', go: 'world:sect', cta: 'Tông môn' });
    return goals.slice(0, 3);
  }

  function boostCard() {
    const s = UI.s(), g = UI.g();
    const n = s.tech[1] - 1, one = F.cost(g.upgradeBase(1), 1.15, n), capped = n >= 20;
    const upgrade = `<div class="boost-row"><div><b>Hấp thụ linh khí +2% · ${n}/20</b><small>Chi phí bậc kế ${moneyHTML(one)}</small></div>
      <div class="action-group">${[1, 10, 'max'].map(k => btn(k === 'max' ? 'Tối đa' : '×' + k, 'upgrade', `data-index="1" data-count="${k}"`, capped || s.stone < one, 'btn-outline')).join('')}</div></div>`;
    const pills = [...pillsBy('TU_VI').slice(0, 2), ...pillsBy('BUFF_TOC').slice(0, 1)].map(x =>
      `<div class="boost-row">${img(x.key, 'mini-img')}<div><b>${UI.kit.itemName(x)} <em>×${g.count(x.key)}</em></b><small>${UI.kit.pillEffectText ? UI.kit.pillEffectText(x) : (x.effect === 'TU_VI' ? 'Bồi bổ căn cơ ngay' : 'Tăng tốc độ hấp thụ linh khí có thời hạn')}</small></div>${btn('Dùng', 'consume', codeAttr(x.key), false, 'btn-outline')}</div>`).join('');
    const coin = F.currency(s.realm);
    const coins = F.ABSORB_COUNTS.map(count => btn('Hấp thu ' + moneyHTML(coin.value * count), 'absorb', `data-index="${coin.index}" data-count="${count}"`, s.stone < coin.value * count || s.qi >= g.need(), 'btn-outline')).join('');
    return card('Bồi dưỡng đạo cơ', upgrade + (pills || '<p class="info-note">Chưa có đan bồi dưỡng căn cơ trong túi. Mua ở Thế giới → Tàng Bảo Các hoặc tự luyện ở Nghề phụ.</p>') + `<div class="action-group coin-row">${coins}</div>`, { eyebrow: 'Đan dược, tụ linh' });
  }

  function goalsCard() {
    const items = nearGoals().map(x => `<div class="goal"><span class="goal-icon">${UI.kit.icon(x.icon)}</span><p>${x.text}</p><button class="text-btn" data-go="${x.go}">${x.cta} ›</button></div>`).join('');
    return card('Mục tiêu gần', items || empty('Không có mục tiêu gần.'), { eyebrow: 'Gợi ý tiên lộ' });
  }

  function studySupports() {
    const st = UI.s().study;
    return (st.pill ? row('Thanh Tâm Ngộ Pháp Đan · +20%', duration(st.pill.remaining) + ' tham ngộ còn lại') : '') +
      (st.lecture ? row('Giảng đạo · ' + esc(H.item(st.lecture.code)?.name || ''), '+30% · ' + duration(st.lecture.remaining) + ' tham ngộ còn lại') : '');
  }

  function studyPreparation() {
    const s = UI.s(), g = UI.g(), insight = g.insightInfo();
    const books = Object.keys(s.learned).filter(code => !g.studyBookReason(code));
    if (!books.includes(UI.view.studyCode)) UI.view.studyCode = books.find(code => s.learned[code] < 1) || books[0] || '';
    const code = UI.view.studyCode, info = g.studyInfo(code);
    const selection = books.length ? '<label class="study-book-label">Công pháp tham ngộ<select data-study-book>' + books.map(key => {
      const x = H.item(key);
      return '<option value="' + esc(key) + '"' + (key === code ? ' selected' : '') + '>' + esc(x.name) + ' · ' + esc(F.SUBPHAM[x.sub]) + ' phẩm · ' + pct(s.learned[key]) + '</option>';
    }).join('') + '</select></label>' : '<p class="info-note">Chưa có công pháp Ngoại tu/Nội tu phù hợp. Hãy lĩnh ngộ một cuốn trong Hành trang.</p>';
    const blocked = s.completed || g.isDead() || s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.sect?.mission || s.craftQueue.length;
    const sources = H.STUDY.ITEMS.map(def => {
      const x = H.item(def.code), cost = F.shop_buy_price(g.price(x.code)), d = x.study;
      const keys = Object.keys(s.bag).filter(key => H.item(key)?.code === x.code && g.count(key) > 0);
      const done = d.type === 'pill' ? s.study.pill?.remaining > 0 : (s.study.families[d.family] || 0) >= d.points || insight.acquired >= H.STUDY.MAX_ACQUIRED;
      const locked = s.realm < x.tier;
      return '<div class="study-source">' + img(x.code, 'mini-img') + '<div><b>' + esc(x.name) + '</b><small>' +
        (locked ? 'Cần ' + esc(UI.realmName(x.tier)) : done ? 'Đã nhận hiệu lực' : d.type === 'pill' ? '+20% · 120 phút tham ngộ' : 'Mốc ' + d.points + ' Ngộ Tính · cùng họ chỉ bù chênh') +
        '</small><small>' + moneyHTML(cost) + ' · Trong túi: ' + num(keys.reduce((n, k) => n + g.count(k), 0)) + '</small></div><div class="study-actions">' +
        btn('Mua', 'studyBuy', codeAttr(x.code), !!blocked || locked || !!done || s.stone < cost, 'btn-outline') +
        btn('Dùng', 'consume', codeAttr(keys[0] || x.code), !!blocked || locked || !!done || !keys.length, 'btn-outline') + '</div></div>';
    }).join('');
    const mentors = code ? g.studyMentors(code).filter(m => m.eligible).map(m => '<div class="study-mentor"><b>' + esc(m.name) + ' · ' + esc(UI.realmName(m.realm)) + '</b>' +
      '<p class="info-note">Giảng giải đúng cuốn và phẩm đã chọn: +30% trong 120 phút tham ngộ, kết thúc khi sách đạt 100%. Truyền dạy cần sách 100%, +1 Ngộ Tính hậu thiên một lần mỗi kiếp.</p><div class="study-actions">' +
      btn('Giảng đạo · ' + moneyHTML(m.cost), 'studyMentor', 'data-id="' + esc(m.id) + '" data-code="' + esc(code) + '" data-action="lecture"', !!blocked || !!s.study.lecture || info.mastery >= 1 || s.stone < m.cost, 'btn-outline') +
      btn(m.transmitted ? 'Đã nhận truyền dạy' : 'Truyền dạy · ' + moneyHTML(m.transmissionCost), 'studyMentor', 'data-id="' + esc(m.id) + '" data-code="' + esc(code) + '" data-action="transmission"', !!blocked || m.transmitted || info.mastery < 1 || insight.acquired >= 10 || s.stone < m.transmissionCost, 'btn-outline') + '</div></div>').join('') : '';
    const mastery = code ? '<div class="study-mastery"><span>Thuần thục <b>' + pct(info.mastery) + '</b></span>' +
      '<div class="meter-bar" role="progressbar" aria-label="Thuần thục công pháp" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(info.mastery * 100) + '"><i style="width:' + clamp(info.mastery * 100, 0, 100) + '%"></i></div></div>' : '';
    return '<div class="study-selected">' + (code ? img(code, 'study-book-art') : '') + '<div>' + selection + mastery + '</div></div>' +
      (code ? '<dl class="study-facts"><div><dt>Dự kiến viên mãn</dt><dd>' + (info.mastery >= 1 ? 'Đã đạt 100%' : duration(info.seconds)) + '</dd></div>' +
        '<div><dt>Hỗ trợ cuốn này</dt><dd>+' + pct(info.temporary) + '</dd></div></dl>' : '') +
      '<p class="study-tradeoff">Học ×2 · Tu vi/khí huyết còn 25% · Tự xuất quan khi đạt 100%</p>' + studySupports() +
      '<details class="study-details" data-study-details="insight"' + (UI.view.studyInsightOpen ? ' open' : '') + '><summary>Ngộ tính và tốc độ học</summary>' +
      row('Ngộ Tính bẩm sinh', num(insight.innate) + '/8') + row('Ngộ Tính hậu thiên', num(insight.acquired) + '/10 · kiếp hiện tại') +
      row('Thiên Mệnh Các', '+' + pct(insight.pavilion) + ' tốc độ học') + row('Thưởng học lâu dài', '+' + pct(insight.permanent) + ' · tối đa 100%') +
      (info.catchup > 1 ? row('Học sách thấp bậc', '×' + num(info.catchup)) : '') +
      '<p class="info-note">Chỉ cuốn đang chọn tăng thuần thục, kể cả khi chưa vận hành. Hỗ trợ tạm thời tối đa 50%. Dự kiến viên mãn đã tính lúc hỗ trợ hết hiệu lực.</p></details>' +
      '<details class="study-details" data-study-details="sources"' + (UI.view.studySourcesOpen ? ' open' : '') + '><summary>Kỳ trân và đan hỗ trợ</summary>' + sources + '<button class="text-btn" data-go="craft:dan">Tự luyện Thanh Tâm Ngộ Pháp Đan ›</button></details>' +
      '<details class="study-details" data-study-details="mentors"' + (UI.view.studyMentorsOpen ? ' open' : '') + '><summary>Thỉnh giáo cao nhân</summary>' + (mentors || '<p class="info-note">Chưa có cao nhân phù hợp với công pháp đã chọn.</p>') + '</details>';
  }

  function retreatCard() {
    const s = UI.s(), g = UI.g(), retreat = s.retreat || {}, active = retreat.active, report = retreat.report;
    const note = '<p class="retreat-caution">Thọ nguyên vẫn trôi · Cần giữ thẻ game hiển thị và có kết nối</p>' +
      '<details class="retreat-help"><summary>Quy tắc bế quan</summary><p class="info-note">Bế quan không tự vượt đại cảnh giới. Xuất quan để chuẩn bị độ kiếp khi căn cơ viên mãn.</p></details>';
    if (active) return card(active.mode === 'study' ? 'Bế quan tham ngộ' : 'Bế quan tu luyện',
      row('Thời gian còn lại', live(active.end)) + row('Đã tu luyện', duration(active.seconds)) +
      (active.mode === 'study' ? row('Công pháp', esc(H.item(active.code)?.name)) + row('Thuần thục', pct(active.masteryStart) + ' → ' + pct(s.learned[active.code])) + bar(s.learned[active.code] * 100) +
        row('Dự kiến viên mãn', duration(g.studyInfo(active.code).seconds)) + studySupports() + '<p class="info-note">Tu vi/khí huyết còn 25%. Tự xuất quan khi công pháp đạt 100%.</p>' : '') +
      row('Căn cơ tích lũy', num(active.exp)) + note +
      btn('Kết thúc bế quan', 'retreatStop', '', false, 'btn-outline'), { eyebrow: 'Phiên đang diễn ra', cls: 'retreat-console is-active' });
    if (report) {
      const reasons = { finished: 'Đã hết thời gian', ready: 'Căn cơ viên mãn · cần chuẩn bị vượt cảnh',
        manual: 'Đã kết thúc theo yêu cầu', death: 'Đạo thân tọa hóa', life: 'Dừng vì thọ nguyên còn dưới 5 phút', mastered: 'Công pháp đã thuần thục 100%' };
      const loot = Object.entries(report.loot || {}).map(([code, count]) => esc(H.item(code)?.name || code) + ' ×' + num(count)).join(', ');
      const events = (report.events || []).map(text => '<li>' + esc(text) + '</li>').join('');
      return card('Ghi chép bế quan', '<p>' + esc(reasons[report.reason] || 'Đã xuất quan') + '</p>' +
        (report.mode === 'study' ? row('Công pháp', esc(H.item(report.code)?.name)) + row('Thuần thục', pct(report.masteryStart) + ' → ' + pct(report.masteryEnd)) + '<button class="text-btn" data-go="character:skills">Xem công pháp và điều kiện Ngộ Đạo ›</button>' : '') +
        row('Thời gian tu hành', duration(report.seconds)) + row(s.path === 'the' ? 'Khí huyết' : 'Tu vi', '+' + num(report.exp)) +
        row(coinLabel(), esc(moneyNumber(report.stone))) + row('Tiểu cảnh giới', '+' + num(report.stages)) +
        row('Vật phẩm', loot || 'Không có') + (events ? '<ul class="retreat-events">' + events + '</ul>' : '') +
        (report.reason === 'ready' ? '<button class="btn btn-outline" data-go="tribulation">Chuẩn bị độ kiếp</button>' : '') +
        btn('Đã xem ghi chép', 'retreatAcknowledge', '', false, 'btn-gold') + note,
      { eyebrow: 'Kết quả bế quan', cls: 'retreat-console retreat-report' });
    }
    const study = UI.view.retreatMode === 'study';
    const preparation = study ? studyPreparation() : '<div class="retreat-intent"><span class="retreat-intent-icon" aria-hidden="true">' + UI.kit.icon('☯') +
      '</span><div><h4>Tụ linh dưỡng khí</h4><p>Tích lũy ' + (s.path === 'the' ? 'khí huyết' : 'tu vi') + ', tự vượt tiểu cảnh giới.</p></div></div>';
    const blocked = s.completed ? 'Đạo quả kiếp này đã viên mãn.'
        : !study && g.isPeakStage() && s.qi >= g.need() ? 'Căn cơ đã viên mãn; hãy chuẩn bị vượt cảnh.'
          : g.lifeInfo().seconds <= 300 ? 'Thọ nguyên còn dưới 5 phút; hãy xử lý trước khi bế quan.'
            : s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.sect?.mission || s.craftQueue.length
              ? 'Hãy hoàn tất hoạt động đang làm trước khi bế quan.' : study ? g.studyInfo(UI.view.studyCode).reason : '';
    const perSec = g.rate() * (study ? .25 : 1);
    const choices = [[1800, '30 phút'], [7200, '2 giờ'], [28800, '8 giờ']].map(([seconds, label]) =>
      btn('<span class="retreat-duration-mark" aria-hidden="true">' + UI.kit.icon('☯') + '</span><strong>' + label + '</strong>' + (study ? '<small>Tham ngộ</small>' : '<small>≈ ' + num(perSec * seconds) + (s.path === 'the' ? ' khí huyết' : ' tu vi') + '</small>'),
        'retreatStart', `data-duration="${seconds}"`, !!blocked, 'btn-outline retreat-tile')).join('');
    return card('Nhập định', '<div class="study-mode" role="group" aria-label="Mục đích bế quan">' +
      btn('Tu luyện', 'retreatMode', 'data-mode="cultivation" aria-pressed="' + !study + '"', false, 'btn-outline') +
      btn('Tham ngộ', 'retreatMode', 'data-mode="study" aria-pressed="' + study + '"', false, 'btn-outline') + '</div>' + preparation +
      (blocked ? '<p class="info-note retreat-blocked" role="status">' + esc(blocked) + '</p>' : '') +
      '<div class="retreat-duration-head"><h4>Thời lượng nhập quan</h4><span>Chọn để bắt đầu</span></div><div class="action-group retreat-durations">' + choices + '</div>' + note, { eyebrow: 'Tĩnh tâm nhập định', cls: 'retreat-console' });
  }

  function retreatPage() {
    const s = UI.s(), g = UI.g(), active = s.retreat?.active;
    const art = esc(UI.kit.abs(A.BG.retreat));
    const hero = esc(UI.kit.abs(A.heroSrc(s.gender, s.zone, 'dung_yen', 0, s.path)));
    return '<div class="retreat-layout"><section class="retreat-scene" style="--retreat-art:url(\'' + art + '\')" aria-label="Tĩnh thất bế quan">' +
      '<header><span class="eyebrow gold">Tĩnh thất</span><h2>Bế quan</h2><p>' + esc(H.realmLabelOf(s.realm, s.stage, s.path)) + '</p></header>' +
      '<img class="retreat-avatar" src="' + hero + '" alt="' + esc(s.name || 'Tu sĩ') + ' đang nhập định" width="400" height="400" decoding="async">' +
      '<div class="retreat-scene-caption"><span class="retreat-state">' + (active ? 'Đang ' + (active.mode === 'study' ? 'tham ngộ' : 'tu luyện') : 'Tĩnh tâm · Chuẩn bị nhập quan') +
      '</span><h3>' + esc(s.name || 'Đạo hữu') + '</h3><div class="retreat-scene-qi"><span>' + (s.path === 'the' ? 'Khí huyết' : 'Tu vi') +
      '</span><b id="retreatQi">' + num(s.qi) + ' / ' + num(g.need()) + '</b></div>' + bar(s.qi / g.need() * 100, 'qi', 'retreatQiBar') +
      '<small>Căn cơ ' + (g.isPeakStage() ? 'vượt đại cảnh giới' : 'tầng kế tiếp') + '</small></div></section>' +
      retreatCard() + '</div>' + (s.retreat?.report ? '<div class="retreat-next">' + goalsCard() + '</div>' : !active ? '<div class="retreat-next">' + boostCard() + goalsCard() + '</div>' : '');
  }

  function updateRetreat() {
    const qi = $('retreatQi');
    if (!qi) return;
    const s = UI.s(), need = UI.g().need();
    qi.textContent = num(s.qi) + ' / ' + num(need);
    $('retreatQiBar').style.width = clamp(s.qi / need * 100, 0, 100) + '%';
  }

  function panel() { return ''; }

  function update() {
    const s = UI.s(), g = UI.g();
    const qi = $('idleQi');
    if (!qi) return;
    const need = g.need(), p = clamp(s.qi / need * 100, 0, 100);
    qi.textContent = num(s.qi) + ' / ' + num(need);
    $('idleQiBar').style.width = p + '%';
    $('idleEta').textContent = s.completed ? '—' : p >= 100 ? 'Đã đầy' : duration(F.time_to_goal(need, s.qi, g.rate()));
    $('idleChance').textContent = pct(g.chance());
    $('idlePity').textContent = s.path === 'the'
      ? 'Thất bại nhẹ mất khí huyết · đại bại có thể tọa hóa'
      : 'Hộ kiếp không đủ sẽ tọa hóa · phá cảnh bất thành mất tu vi';
  }

  const signature = () => {
    const s = UI.s();
    return [s.craftQueue.length, s.garden.length, s.claimed.length, s.sect.joined, s.exploration.last?.end, s.realm, s.stage, s.activeManuals.length, s.qi >= UI.g().need(), s.dungeon.active?.end, s.dungeon.run?.floor, s.encounter.total, s.progress.meditate >= 60, UI.g().lifeInfo().seconds <= 300, s.retreat?.active?.end, s.retreat?.active?.seconds, s.retreat?.report?.endedAt, Object.entries(s.learned).map(([k, v]) => k + ":" + Math.floor(v * 1000)).join(","), JSON.stringify(s.study)].join('|');
  };

  UI.register({
    id: 'idle', label: 'Trang chủ', icon: 'bieu_tuong_01', eyebrow: 'Trang chủ',
    render: panel, panel, update, signature
  });
  UI.register({
    id: 'retreat', label: 'Bế quan', icon: '☯', eyebrow: 'Tĩnh tu',
    render: retreatPage, update: updateRetreat, signature
  });


  UI.action('absorb', async (el, d) => {
    const count = d.count === undefined ? 1 : Number(d.count);
    const gain = await UI.command('absorb', { index: Number(d.index), count });
    const resource = UI.s().path === 'the' ? 'Khí huyết' : 'Tu vi';
    UI.toast('Hấp thu ' + F.currency(UI.s().realm).name.toLocaleLowerCase('vi-VN') + ' · +' + num(gain) + ' ' + resource.toLocaleLowerCase('vi-VN') + '.', { type: 'loot', title: resource });
    UI.vfx?.effect('qi');
    UI.vfx?.ring('hero', '#70d4e8');
    UI.vfx?.floatNumber?.(gain, 'hero', 'qi', { label: resource.toLocaleLowerCase('vi-VN') });
  });
  UI.action('upgrade', async (el, d) => {
    const n = await UI.command('upgrade', { index: Number(d.index), count: d.count === 'max' ? 'max' : Number(d.count) });
    UI.toast('Đã nâng ' + n + ' cấp · tốc độ hấp thụ linh khí và chiến lực tăng.', { type: 'success', title: 'Nâng cấp' });
    UI.vfx?.effect('break');
    UI.vfx?.ring();
  });
  UI.action('retreatStart', async (el, d) => {
    const payload = { duration: Number(d.duration) };
    if (UI.view.retreatMode === 'study') Object.assign(payload, { mode: 'study', code: UI.view.studyCode });
    await UI.command('startRetreat', payload);
    UI.toast('Đã bắt đầu bế quan ' + (payload.mode === 'study' ? 'tham ngộ.' : 'tu luyện.'), { type: 'success', title: 'Bế quan' });
    UI.go('idle');
  });
  UI.action('retreatMode', (el, d) => { UI.view.retreatMode = d.mode === 'study' ? 'study' : 'cultivation'; UI.refresh(); return UI.KEEP; });
  UI.action('retreatStudy', (el, d) => {
    UI.view.retreatMode = 'study'; UI.view.studyCode = d.code;
    UI.itemTip?.hideItemTip(); UI.go('retreat'); return UI.KEEP;
  });
  UI.action('studyBuy', async (el, d) => {
    await UI.command('buyStudyItem', { code: d.code });
    UI.toast('Đã mua ' + H.item(d.code).name + '.', { type: 'loot', title: 'Tham ngộ' });
  });
  UI.action('studyMentor', async (el, d) => {
    await UI.command('studyMentor', { id: d.id, code: d.code, action: d.action });
    UI.toast(d.action === 'lecture' ? 'Đã nhận giảng giải. Hiệu lực chỉ trôi khi tham ngộ đúng công pháp.' : 'Đã nhận truyền dạy: +1 Ngộ Tính hậu thiên.', { type: 'success', title: 'Thỉnh giáo' });
  });
  document.addEventListener('change', event => {
    if (!event.target.matches?.('[data-study-book]')) return;
    UI.view.studyCode = event.target.value; UI.refresh();
    document.querySelector('[data-study-book]')?.focus();
  });
  document.addEventListener('toggle', event => {
    const group = event.target.dataset?.studyDetails;
    const key = { sources: 'studySourcesOpen', mentors: 'studyMentorsOpen', insight: 'studyInsightOpen' }[group];
    if (key) UI.view[key] = event.target.open;
  }, true);
  UI.action('retreatStop', async () => {
    await UI.command('stopRetreat');
    UI.toast('Đã xuất quan; hãy xem ghi chép tu hành.', { type: 'info', title: 'Bế quan' });
    UI.go('retreat');
  });
  UI.action('retreatAcknowledge', async () => { await UI.command('acknowledgeRetreat'); });
export {};
