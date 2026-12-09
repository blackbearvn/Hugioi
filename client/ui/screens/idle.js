import UI from '../core.js';
/* HƯ GIỚI · MÀN TU LUYỆN */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;

  const { $, esc, clamp, num, money, moneyNumber, moneyHTML, coinLabel, pct, duration, row, btn, img, codeAttr, bar, card, empty, live } = UI.kit;
  const { QUESTS } = UI.data;

  function pillsBy(effect) {
    const s = UI.s();
    return Object.keys(s.bag).map(H.item)
      .filter(x => x && x.kind === 'PILL' && x.effect === effect && x.tier <= s.realm + 1)
      .sort((a, b) => b.tier - a.tier || b.sub - a.sub);
  }

  function nearGoals() {
    const s = UI.s(), g = UI.g(), need = g.need(), goals = [];
    const novice = g.noviceQuestInfo();
    if (s.completed) goals.push({ icon: '☯', text: 'Đã chứng đạo. Đạo quả kiếp này đã viên mãn.', go: 'meta:destiny', cta: 'Thiên mệnh' });
    else if (s.qi >= need) {
      const odds = g.breakthroughOdds();
      goals.push({ icon: '⚡', text: odds.doomed ? `Căn cơ đã đầy nhưng hộ kiếp chưa đủ sức (${odds.failing.join(', ')}). Hãy xem kỹ nguy cơ trước khi vượt cảnh.` : `Căn cơ đã đầy · xác suất ${pct(odds.chance)}.`, go: 'tribulation', cta: odds.doomed ? 'Chuẩn bị hộ kiếp' : 'Thiên kiếp' });
    }
    else goals.push({ icon: '☯', text: `Còn khoảng ${duration(F.time_to_goal(need, s.qi, g.rate()))} tu luyện để ${g.isPeakStage() ? 'đủ căn cơ vượt đại cảnh giới' : 'tự vượt sang tầng kế tiếp'}.`, go: 'character:skills', cta: 'Công pháp' });
    const life = g.lifeInfo();
    if (!s.completed && (life.left <= 40 || life.seconds <= 1800)) goals.unshift({ icon: '⌛', text: `Thọ nguyên còn ${num(Math.floor(life.left))} năm, khoảng ${duration(life.seconds)} nữa sẽ tọa hóa${Number.isFinite(life.safeSeconds) ? ` (vắng mặt quá ${duration(life.safeSeconds)} cũng tọa hóa)` : ''}.`, go: 'character:bag', cta: 'Hành trang' });
    const claimable = QUESTS.filter(q => !s.claimed.includes(q[0]) && s.progress[q[0]] >= q[2]).length;
    if (novice.quest) goals.unshift({ icon: '✦', text: novice.ready ? `Đã hoàn thành: ${esc(novice.quest.name)}. Hãy nhận thưởng.` : `Tân thủ ${novice.index + 1}/${H.NOVICE_QUESTS.length}: ${esc(novice.quest.goal)}.`, go: novice.ready ? 'quests' : novice.quest.go, cta: novice.ready ? 'Nhận thưởng' : 'Thực hiện' });
    if (claimable) goals.push({ icon: '✦', text: `${claimable} nhiệm vụ đã đủ điều kiện nhận thưởng.`, go: 'world:quests', cta: 'Nhận' });
    const job = s.craftQueue[0];
    if (job) goals.push({ icon: '⚗', text: `Mẻ đan ${esc(H.item(job.code).name)} sẽ hoàn thành sau ${live(job.end)}.`, go: 'craft:dan', cta: 'Nghề phụ' });
    const plot = [...s.garden].sort((a, b) => a.end - b.end)[0];
    if (plot) goals.push({ icon: '❀', text: `Linh điền: ${esc(H.item(plot.herb).name)} chín sau ${live(plot.end)}.`, go: 'craft:dien', cta: 'Linh điền' });
    if (!Object.keys(s.learned).length && Object.keys(s.bag).some(k => H.item(k)?.kind === 'BT')) goals.push({ icon: '✧', text: 'Có công pháp trong túi chưa lĩnh ngộ.', go: 'character:bag', cta: 'Hành trang' });
    if (!s.sect.joined) goals.push({ icon: '⌂', text: 'Gia nhập tông môn để tích lũy ' + F.currency(s.realm).name.toLocaleLowerCase('vi-VN') + ' và nhận ủy thác.', go: 'world:sect', cta: 'Tông môn' });
    return goals.slice(0, 3);
  }

  function qiCard() {
    const body = UI.s().path === 'the';
    return card(body ? 'Khí huyết tích lũy' : 'Tu vi tích lũy', `
      <div class="big-number" id="idleQi">0 / 0</div>
      ${bar(0, 'qi', 'idleQiBar')}
      ${row('Còn lại', '<span id="idleEta">—</span>')}
      ${row('Xác suất đột phá', '<span id="idleChance">—</span>')}
      ${row(body ? 'Rèn thân' : 'Thiên kiếp', `<span id="idlePity">${body ? 'Đại bại có nguy cơ tọa hóa' : 'Hộ kiếp không đủ sẽ tọa hóa'}</span>`)}`, { eyebrow: 'Đạo cảnh', cls: 'qi-card' });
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

  function manualsCard() {
    const s = UI.s(), room = H.MANUALS.slots(s.realm);
    const slots = (sc, mark) => {
      const mine = s.activeManuals.filter(k => H.MANUALS.school(H.item(k)) === sc);
      return Array.from({ length: room[sc] }, (_, i) => {
        const key = mine[i];
        if (!key) return `<button class="manual-slot empty" data-go="character:skills"><span>＋</span><small>${mark} · ô trống</small></button>`;
        const x = H.item(key), cast = sc === 'ngoai' ? btn('Thi triển', 'castManual', codeAttr(key), false, 'btn-outline') : '';
        return `<div class="manual-slot">${img(key)}<div><b>${UI.kit.itemName(x)}</b><small>${mark} · thuần thục ${pct(s.learned[key])}</small>${bar(s.learned[key] * 100)}</div>${cast}</div>`;
      }).join('');
    };
    return card('Công pháp đang vận', `<div class="manual-slots">${slots('ngoai', 'Ngoại tu')}${slots('noi', 'Nội tu')}</div><p class="info-note">Ngoại tu dùng để xuất chiêu, có thể tự thi triển khi bật tự động dùng chiêu. Nội tu trợ lực khi vận hành. Tu luyện giúp tăng thuần thục.</p>`,
      { eyebrow: 'Truyền thừa', aside: '<button class="text-btn" data-go="character:skills">Quản lý ›</button>' });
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
    return selection + row('Ngộ Tính bẩm sinh', num(insight.innate) + '/8') + row('Ngộ Tính hậu thiên', num(insight.acquired) + '/10 · kiếp hiện tại') +
      row('Thiên Mệnh Các', '+' + pct(insight.pavilion) + ' tốc độ học') + row('Thưởng học lâu dài', '+' + pct(insight.permanent) + ' · tối đa 100%') +
      (code ? row('Thuần thục', pct(info.mastery)) + row('Dự kiến viên mãn', info.mastery >= 1 ? 'Đã đạt 100%' : duration(info.seconds)) +
        row('Hỗ trợ cuốn này', '+' + pct(info.temporary) + ' · tối đa 50%') +
        (info.catchup > 1 ? row('Học sách thấp bậc', '×' + num(info.catchup)) : '') : '') + studySupports() +
      '<p class="info-note">Tập trung một cuốn, kể cả sách chưa vận hành: tốc độ nền ×2; tu vi/khí huyết còn 25%, thọ nguyên vẫn trôi. Sách khác tạm ngừng tăng thuần thục. Tự xuất quan khi đạt 100%. Thời gian dự kiến đã tính lúc hỗ trợ hết hiệu lực.</p>' +
      '<details class="study-details" data-study-details="sources"' + (UI.view.studySourcesOpen ? ' open' : '') + '><summary>Kỳ trân và đan hỗ trợ</summary>' + sources + '<button class="text-btn" data-go="craft:dan">Tự luyện Thanh Tâm Ngộ Pháp Đan ›</button></details>' +
      '<details class="study-details" data-study-details="mentors"' + (UI.view.studyMentorsOpen ? ' open' : '') + '><summary>Thỉnh giáo cao nhân</summary>' + (mentors || '<p class="info-note">Chưa có cao nhân phù hợp với công pháp đã chọn.</p>') + '</details>';
  }

  function retreatCard() {
    const s = UI.s(), g = UI.g(), retreat = s.retreat || {}, active = retreat.active, report = retreat.report;
    const note = '<p class="info-note">Chỉ tính khi thẻ game đang hiển thị và có kết nối. Bế quan không tự vượt đại cảnh giới; thọ nguyên vẫn trôi trong lúc tu hành.</p>';
    if (active) return card(active.mode === 'study' ? 'Bế quan tham ngộ' : 'Bế quan tu luyện',
      row('Thời gian còn lại', live(active.end)) + row('Đã tu luyện', duration(active.seconds)) +
      (active.mode === 'study' ? row('Công pháp', esc(H.item(active.code)?.name)) + row('Thuần thục', pct(active.masteryStart) + ' → ' + pct(s.learned[active.code])) + bar(s.learned[active.code] * 100) +
        row('Dự kiến viên mãn', duration(g.studyInfo(active.code).seconds)) + studySupports() + '<p class="info-note">Tu vi/khí huyết còn 25%. Tự xuất quan khi công pháp đạt 100%.</p>' : '') +
      row('Căn cơ tích lũy', num(active.exp)) + note +
      btn('Kết thúc bế quan', 'retreatStop', '', false, 'btn-outline'), { eyebrow: 'Phiên đang diễn ra' });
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
      { eyebrow: 'Kết quả bế quan' });
    }
    const study = UI.view.retreatMode === 'study';
    const preparation = study ? studyPreparation() : '<p>Chọn thời lượng nhập định. Khi xuất quan, hãy xem ghi chép tu hành.</p>';
    const blocked = s.progress.meditate < 60 ? 'Tu luyện trực tuyến đủ 60 giây để mở bế quan.'
      : s.completed ? 'Đạo quả kiếp này đã viên mãn.'
        : !study && g.isPeakStage() && s.qi >= g.need() ? 'Căn cơ đã viên mãn; hãy chuẩn bị vượt cảnh.'
          : g.lifeInfo().seconds <= 300 ? 'Thọ nguyên còn dưới 5 phút; hãy xử lý trước khi bế quan.'
            : s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.sect?.mission || s.craftQueue.length
              ? 'Hãy hoàn tất hoạt động đang làm trước khi bế quan.' : study ? g.studyInfo(UI.view.studyCode).reason : '';
    const perSec = g.rate() * (study ? .25 : 1);
    const choices = [[1800, '30 phút'], [7200, '2 giờ'], [28800, '8 giờ']].map(([seconds, label]) =>
      btn('<strong>' + label + '</strong>' + (study ? '' : '<small>≈ ' + num(perSec * seconds) + (s.path === 'the' ? ' khí huyết' : ' tu vi') + '</small>'),
        'retreatStart', `data-duration="${seconds}"`, !!blocked, 'btn-outline retreat-tile')).join('');
    return card('Nhập định', '<div class="study-mode" role="group" aria-label="Mục đích bế quan">' +
      btn('Tu luyện', 'retreatMode', 'data-mode="cultivation" aria-pressed="' + !study + '"', false, 'btn-outline') +
      btn('Tham ngộ', 'retreatMode', 'data-mode="study" aria-pressed="' + study + '"', false, 'btn-outline') + '</div>' + preparation +
      (blocked ? '<p class="info-note retreat-blocked" role="status">' + esc(blocked) + '</p>' : '') +
      '<div class="action-group">' + choices + '</div>' + note, { eyebrow: 'Tĩnh tâm nhập định' });
  }

  function panel() {
    const s = UI.s(), a = s.dungeon.active, m = s.sect.mission;
    const tasks = card('Hành trình tiên lộ',
      (s.dungeon.run ? row(H.DUNGEONS.find(d => d.id === s.dungeon.run.id).name, 'Tầng ' + s.dungeon.run.floor + ' · đang chiến đấu') + '<button class="btn btn-gold" data-go="world:dungeons">Tiếp tục chiến đấu</button>' : a ? row(H.DUNGEONS.find(d => d.id === a.id).name, live(a.end)) : '<p>Bí cảnh đã sẵn sàng để thám hiểm.</p>') +
      (m ? row(H.SECT_MISSIONS.find(d => d.id === m.id).name, live(m.end)) : '') +
      row('Kỳ ngộ đã gặp', num(s.encounter.total)) +
      `<div class="action-group"><button class="btn btn-outline" data-go="sect:dungeons">Bí cảnh</button><button class="btn btn-outline" data-go="sect:exploration">Lịch luyện</button><button class="btn btn-outline" data-go="sect:missions">Tông môn</button></div>`, { eyebrow: 'Duyên sự đang tiến hành' });
    return `<div class="screen-grid idle-grid">${qiCard()}${retreatCard()}${tasks}${boostCard()}${manualsCard()}${goalsCard()}</div>`;
  }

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
    return [s.craftQueue.length, s.garden.length, s.claimed.length, s.sect.joined, s.sect.missionsDone, s.exploration.last?.end, s.realm, s.stage, UI.g().noviceQuestInfo().ready, s.activeManuals.length, s.qi >= UI.g().need(), s.dungeon.active?.end, s.dungeon.run?.floor, s.sect.mission?.end, s.encounter.total, s.progress.meditate >= 60, UI.g().lifeInfo().seconds <= 300, s.retreat?.active?.end, s.retreat?.active?.seconds, s.retreat?.report?.endedAt, Object.entries(s.learned).map(([k, v]) => k + ":" + Math.floor(v * 1000)).join(","), JSON.stringify(s.study)].join('|');
  };

  UI.register({
    id: 'idle', label: 'Tu luyện', icon: 'bieu_tuong_01', eyebrow: 'Tu hành',
    render: panel, panel, update, signature
  });
  UI.register({
    id: 'retreat', label: 'Bế quan', icon: '☯', eyebrow: 'Tĩnh tu',
    render: () => '<header class="screen-title"><span class="eyebrow gold">Tĩnh tu</span><h2>Bế quan</h2></header><div class="screen-grid">' +
      retreatCard() + (UI.s().retreat?.report ? goalsCard() : '') + '</div>',
    signature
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
    if (group) UI.view[group === 'sources' ? 'studySourcesOpen' : 'studyMentorsOpen'] = event.target.open;
  }, true);
  UI.action('retreatStop', async () => {
    await UI.command('stopRetreat');
    UI.toast('Đã xuất quan; hãy xem ghi chép tu hành.', { type: 'info', title: 'Bế quan' });
  });
  UI.action('retreatAcknowledge', async () => { await UI.command('acknowledgeRetreat'); });
export {};
