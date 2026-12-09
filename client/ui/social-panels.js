/* Shared player-social panels. All writes go through RemoteSession. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, UI = root.HU_UI, A = root.HU_ASSETS;
  const { esc, num, pct, money, moneyHTML, row, btn, card, empty, live } = UI.kit;
  const busy = {};
  const now = () => Date.now() + (UI.session.serverOffset || 0);
  const view = domain => UI.session.multiplayer?.[domain];
  const button = (label, action, p, disabled = false, style = 'btn-outline') =>
    btn(label, action, p ? 'data-id="' + esc(p.id) + '" data-player-id="' + esc(p.playerId) + '"' : '', disabled || !!busy.partner, style);
  const portrait = p => '<div class="social-portrait small"><img src="' + esc(A.heroPortrait(p.gender, p.realm, p.path)) + '" alt="" loading="lazy" decoding="async"></div>';
  const realm = p => H.realmLabelOf(p.realm, p.stage || 1, p.path || '');
  const person = (p, text, actions) => '<article class="social-card compact">' + portrait(p) +
    '<div class="social-copy"><span class="eyebrow">' + esc(realm(p)) + '</span><h3>' + esc(p.name) +
    '</h3>' + text + '</div><div class="social-actions">' + actions + '</div></article>';

  function status(domain) {
    const error = UI.session.socialErrors?.[domain];
    return error ? '<p class="info-note" role="alert">' + esc(error) + '</p>'
      : !view(domain) ? '<p class="info-note" role="status">Đang tải dữ liệu…</p>' : '';
  }
  function refreshButton(domain) {
    return btn('Làm mới', 'socialRefresh', 'data-domain="' + domain + '"',
      !!UI.session.socialPending?.[domain] || !!busy[domain], 'btn-outline');
  }
  function refreshViews(domain) {
    if (domain === 'sect' && UI.windows?.has('sect')) UI.windows.render('sect');
    if (['partner', 'arena'].includes(domain) && UI.windows?.has('more') &&
        UI.tabState.more === (domain === 'arena' ? 'pvp' : 'partner')) UI.windows.render('more');
    if (domain === 'partner' && UI.windows?.has('relations') && UI.tabState.relations === 'partner') UI.windows.render('relations');
  }
  function mount(domain, force = false) {
    if (!UI.session.ready || (domain === 'sect' ? !UI.s().sect.joined : !UI.g().featureOpen('social'))) return Promise.resolve(null);
    const before = view(domain), stamp = UI.session.socialLoadedAt?.[domain], error = UI.session.socialErrors?.[domain];
    return UI.session.loadSocial(domain, force).catch(() => null).finally(() => {
      if (before !== view(domain) || stamp !== UI.session.socialLoadedAt?.[domain] || error !== UI.session.socialErrors?.[domain]) refreshViews(domain);
    });
  }

  function partner() {
    const data = view('partner'), p = UI.s().social.partner, rules = data?.rules || {};
    const lead = '<p class="screen-lead">Có thể kết duyên với hảo hữu khi tình nghĩa đạt 80. Hai người cùng đồng ý và mỗi người trả phí làm lễ; song tu giúp cả hai nhận tu vi.</p>';
    let body = '';
    if (p?.kind === 'player') {
      const ready = now() >= p.songTuAt, rate = UI.g().partnerRate();
      const contact = data?.contacts?.find(c => c.playerId === p.playerId);
      body = person(p, row('Tình nghĩa', num(p.affinity) + '/100') + row('Tốc độ tu', '+' + pct(rate)) +
        row('Số lần song tu', num(p.sessions)) + '<p class="info-note">' + (ready ? 'Có thể song tu.' : 'Điều tức ' + live(p.songTuAt)) + '</p>',
        button('Song tu', 'socialCultivate', p, !ready, 'btn-gold') +
        (contact ? button('Tặng lễ · ' + moneyHTML(contact.giftCost), 'socialGift', p,
          p.affinity >= 100 || now() < contact.giftAt + (rules.giftCooldown || 60000)) : '') +
        button('Ly duyên', 'socialBreak', p));
    } else if (data) {
      const waiting = now() < data.rebindAt ? '<p class="info-note">Vừa ly duyên, có thể kết duyên lại sau ' + live(data.rebindAt) + '.</p>' : '';
      const contacts = (data.contacts || []).map(c => {
        const giftReady = !c.giftAt || now() >= c.giftAt + (rules.giftCooldown || 60000);
        const eligible = c.affinity >= 80 && now() >= data.rebindAt && !c.partnered;
        const text = row('Tình nghĩa', num(c.affinity) + '/100') + '<p class="info-note">' +
          (c.incoming ? 'Đã ngỏ lời kết duyên cùng đạo hữu. Mỗi người trả phí theo cảnh giới của đối phương.'
            : c.outgoing ? 'Đang chờ đối phương trả lời.' : c.partnered ? 'Đã có đạo lữ.' : 'Lễ kết duyên đạo hữu cần trả: ' + moneyHTML(c.bindCost) + '.') + '</p>';
        let actions = button('Tặng lễ · ' + moneyHTML(c.giftCost), 'socialGift', c, c.affinity >= 100 || !giftReady);
        if (c.incoming) actions += button('Đồng ý kết duyên', 'socialAccept', c, !eligible, 'btn-gold') + button('Từ chối', 'socialDecline', c);
        else if (c.outgoing) actions += button('Thu hồi lời mời', 'socialCancel', c);
        else actions += button('Ngỏ lời kết duyên', 'socialInvite', c, !eligible, 'btn-gold');
        return person(c, text, actions);
      }).join('');
      body = waiting + (contacts ? '<div class="social-list">' + contacts + '</div>' :
        empty('Chưa có hảo hữu đủ điều kiện kết duyên. Kết giao ở mục Đạo hữu; Đạo lữ mở từ ' + F.REALMS[H.FEATURES.social.realm] + '.'));
    }
    return lead + status('partner') + body + '<p class="info-note">Tặng lễ: chờ 1 phút giữa hai lần. Song tu: hai người cùng chờ 10 phút giữa hai lần. Ly duyên: cả hai chờ 24 giờ. Quan hệ gắn với đạo thân hiện tại.</p>' +
      tutoring(data) + refreshButton('partner');
  }

  function tutoring(data) {
    if (!data?.tutoring) return '';
    const rules = data.tutoring, mine = UI.s().alchemySupport || rules, boost = mine.boost;
    const waiting = mine.offer && now() < mine.offer.at + rules.duration;
    const blocked = !!boost?.remaining || waiting || now() < mine.readyAt;
    const active = boost?.remaining
      ? row('Đan sư hỗ trợ', esc(boost.tutorName)) + row('Còn lại', num(boost.remaining) + ' mẻ')
      : now() < mine.readyAt ? row('Có thể nhờ tiếp', live(mine.readyAt)) : '';
    const offer = mine.offer;
    const withdraw = offer ? '<div class="info-note"><p>' +
      (waiting ? 'Đang chờ Đan tu trả lời. Chưa trừ phí.' : 'Lời nhờ trước đã hết hạn.') +
      ' Đạo hữu vẫn có thể hủy lời nhờ nếu người nhận đã rời danh sách hảo hữu.</p>' +
      button('Hủy lời nhờ', 'tutoringCancel', { id: offer.tutorId, playerId: offer.tutorPlayerId }) + '</div>' : '';
    const list = (data.contacts || []).filter(c => c.tutor || c.incomingTutoring || c.outgoingTutoring).map(c => {
      const text = c.incomingTutoring ? '<p>Có hảo hữu nhờ đạo hữu hướng dẫn canh lửa. Khi nhận lời, đạo hữu nhận ' + moneyHTML(rules.fee) + '.</p>'
        : c.outgoingTutoring ? '<p>Đang chờ Đan tu đồng ý. Chưa trừ phí.</p>'
          : '<p>Đan tu có thể hướng dẫn ' + num(rules.batches) + ' mẻ tiếp theo.</p>';
      const actions = c.incomingTutoring
        ? button('Nhận lời', 'tutoringAccept', c, false, 'btn-gold') + button('Từ chối', 'tutoringDecline', c)
        : c.outgoingTutoring ? ''
          : button('Nhờ canh lửa · ' + moneyHTML(rules.fee), 'tutoringRequest', c, blocked || UI.s().stone < rules.fee, 'btn-outline');
      return person(c, text, actions);
    }).join('');
    return card('Nhờ luyện đan', '<p>Từ Nguyên Anh, hảo hữu có thể nhờ Đan tu hướng dẫn luyện đan, không cần kết duyên. Phí ' + moneyHTML(rules.fee) +
      ' cho ' + num(rules.batches) + ' mẻ; tăng 8 điểm phần trăm tỷ lệ thành đan, tối đa 95%.</p>' + active + withdraw +
      (list ? '<div class="social-list">' + list + '</div>' : empty('Chưa có hảo hữu theo nhánh Đan tu. Kết giao ở mục Đạo hữu để tìm người cùng luyện đan.')) +
      '<p class="info-note">Lời nhờ chờ tối đa 1 giờ. Chỉ trả phí khi Đan tu chấp nhận. Mỗi mẻ xếp vào lò dùng một lượt hỗ trợ, kể cả mẻ thất bại; hỗ trợ không cộng dồn. Sau khi nhận, chờ 1 giờ mới nhờ tiếp.</p>', { eyebrow: 'Hợp tác giữa đạo hữu' });
  }

  function arena() {
    const data = view('arena'), pvp = data?.pvp || UI.s().social.pvp;
    const ready = !busy.arena && now() >= (data?.readyAt || pvp.lastAt + H.PVP_CD);
    const lead = '<p class="screen-lead">Khiêu chiến đạo hữu cùng cảnh giới trên Sinh Tử Đài. Người chủ động khiêu chiến có thể tọa hóa vĩnh viễn khi thua; Niết Bàn có thể cứu mạng. Đối phương không mất sinh lực hay tài sản khi được chọn làm đối thủ.</p>';
    const summary = card('Danh vọng', row('Danh vọng', num(pvp.rating)) + row('Thắng / Thua', num(pvp.wins) + ' / ' + num(pvp.losses)) +
      row('Chuỗi thắng', num(pvp.streak)) + row('Trạng thái', ready ? 'Sẵn sàng' : live(data?.readyAt || pvp.lastAt + H.PVP_CD)));
    const opponents = data?.opponents?.map(p => person(p, row('Chiến lực', num(p.power)) +
      row('Xác suất thắng', pct(F.win_probability(UI.g().stats().CP, p.power, 3))),
      btn('Khiêu chiến', 'arenaDuel', 'data-id="' + esc(p.id) + '"', !ready, 'btn-gold'))).join('');
    const history = data?.history?.length ? card('Trận gần đây', '<div class="rank-list">' + data.history.map(m =>
      '<div class="rank-row"><span class="rank-name"><b>' + esc(m.opponent?.name || 'Đạo hữu') +
      '</b><small>' + esc(new Date(m.at).toLocaleString('vi-VN')) + '</small></span><span class="rank-rating">' +
      (m.win ? 'Thắng' : m.died ? 'Thua · tọa hóa' : 'Thua · Niết Bàn cứu mạng') + '<small>' + (m.delta > 0 ? '+' : '') + num(m.delta) + ' danh vọng</small></span></div>').join('') + '</div>') : '';
    return lead + status('arena') + summary + (opponents ? '<div class="social-list pvp-list">' + opponents + '</div>' :
      data ? empty('Chưa có đối thủ cùng cảnh giới. Hãy quay lại khi có thêm đạo hữu.') : '') + history + refreshButton('arena');
  }

  function sect() {
    const data = view('sect'), current = UI.s().sect.id;
    if (data && data.sectId !== current) return status('sect') + refreshButton('sect');
    const list = data?.members?.map((p, index) => '<div class="rank-row' + (p.you ? ' you' : '') + '"><span class="rank-no">' +
      (index + 1) + '</span><span class="rank-name"><b>' + esc(p.name) + (p.you ? ' · Bản thân' : '') + '</b><small>' + esc(realm(p)) +
      '</small></span><span class="rank-rating">' + num(p.contribution) + '<small>cống hiến đã kiếm</small></span></div>').join('');
    return '<p class="screen-lead">Cùng đồng môn tu hành và góp sức cho sơn môn. Cống hiến ghi nhận công lao từ ủy thác và quyên góp của từng người.</p>' + status('sect') +
      (data ? card('Đồng môn', row('Đồng môn hiện tại', num(data.memberCount)) +
        row('Tổng cống hiến thành viên hiện tại', num(data.totalContribution)) + row('Cống hiến của đạo hữu', num(data.me?.contribution || 0)) +
        row('Thứ hạng cống hiến của đạo hữu', data.me?.rank ? '#' + num(data.me.rank) : '—')) : '') +
      (list ? '<div class="rank-list">' + list + '</div><p class="info-note">Hiển thị tối đa 50 đồng môn theo tổng cống hiến. Có thể gặp nhau ở kênh truyền âm Tông môn.</p>' : '') + refreshButton('sect');
  }

  async function act(action, id, targetPlayerId, playerId) {
    if (busy.partner) return null;
    busy.partner = true;
    try {
      const result = await UI.session.socialAct('partner', action, { id, targetPlayerId, playerId });
      if (!result) return null;
      const messages = { gift: 'Tình nghĩa đạt ' + (result.affinity ?? '') + '/100.', invite: 'Đã gửi lời mời kết duyên.',
        accept: 'Hai người đã kết duyên.', decline: 'Đã từ chối lời mời.', cancel: 'Đã thu hồi lời mời.',
        cultivate: 'Song tu · +' + num(result.gain || 0) + ' tu vi. Đạo lữ cũng đã nhận tu vi.', break: 'Đã ly duyên. Cả hai cần chờ trước khi kết duyên lại.',
        requestTutoring: 'Đã gửi lời nhờ canh lửa. Phí chỉ trừ khi được nhận.',
        acceptTutoring: 'Đã nhận lời hướng dẫn 3 mẻ cho ' + (result.learner || 'đạo hữu') + ' · nhận phí ' + money(result.fee || 100) + '.',
        declineTutoring: 'Đã từ chối lời nhờ; không phát sinh phí.', cancelTutoring: 'Đã thu hồi lời nhờ luyện đan.' };
      UI.toast(messages[action], { type: 'success', title: action.includes('Tutoring') ? 'Nhờ luyện đan' : 'Đạo lữ' });
      return result;
    } finally { busy.partner = false; refreshViews('partner'); }
  }
  for (const [name, action] of [['socialGift','gift'], ['socialInvite','invite'], ['socialDecline','decline'], ['socialCancel','cancel'], ['socialCultivate','cultivate']])
    UI.action(name, (el, d) => act(action, d.id, d.playerId));
  UI.action('socialAccept', (el, d) => {
    const contact = view('partner')?.contacts.find(c => c.id === d.id);
    if (!contact) throw Error('Lời mời đã thay đổi. Hãy làm mới.');
    const playerId = UI.session.playerId;
    UI.modal('Kết duyên cùng ' + contact.name + '?', '<p>Mỗi người sẽ trả phí làm lễ theo cảnh giới của đối phương. Phần của đạo hữu là <b>' +
      moneyHTML(contact.bindCost) + '</b>. Sau mỗi lần song tu, cả hai cần chờ 10 phút.</p>', () => act('accept', contact.id, contact.playerId, playerId), 'Đồng ý kết duyên');
    return UI.KEEP;
  });
  UI.action('socialBreak', (el, d) => {
    const playerId=UI.session.playerId, partner=UI.s().social.partner;
    UI.modal('Ly duyên?', '<p>Tình nghĩa giảm về tối đa 30. Cả hai cần chờ 24 giờ trước khi kết duyên lại.</p>', () => act('break', d.id, partner?.playerId, playerId), 'Ly duyên');
    return UI.KEEP;
  });
  UI.action('tutoringDecline', (el, d) => act('declineTutoring', d.id, d.playerId));
  UI.action('tutoringCancel', () => {
    const offer = (UI.s().alchemySupport || view('partner')?.tutoring)?.offer;
    if (!offer) return null;
    return act('cancelTutoring', offer.tutorId, offer.tutorPlayerId, UI.session.playerId);
  });
  for (const [name, action] of [['tutoringRequest', 'requestTutoring'], ['tutoringAccept', 'acceptTutoring']]) {
    UI.action(name, (el, d) => {
      const contact = view('partner')?.contacts.find(c => c.id === d.id);
      if (!contact) throw Error('Danh sách đạo hữu đã thay đổi. Hãy làm mới.');
      const playerId = UI.session.playerId, targetId = contact.playerId, ownerId = contact.id;
      const fee = view('partner').tutoring?.fee || 100;
      const text = action === 'requestTutoring'
        ? '<p>Nhờ <b>' + esc(contact.name) + '</b> hướng dẫn 3 mẻ luyện đan tiếp theo. Đạo hữu trả <b>' + moneyHTML(fee) + '</b> khi Đan tu chấp nhận.</p>'
        : '<p>Nhận lời hướng dẫn canh lửa cho <b>' + esc(contact.name) + '</b>. Người nhờ trả <b>' + moneyHTML(fee) + '</b>; 3 mẻ tiếp theo của họ được tăng 8 điểm phần trăm tỷ lệ thành đan.</p>';
      UI.modal('Nhờ luyện đan', text, () => act(action, ownerId, targetId, playerId), action === 'requestTutoring' ? 'Gửi lời nhờ' : 'Nhận lời');
      return UI.KEEP;
    });
  }
  UI.action('socialRefresh', (el, d) => { void mount(d.domain, true); return UI.KEEP; });

  async function duel(opponent, playerId) {
    if (busy.arena) return;
    busy.arena = true;
    const g = UI.g(), s = UI.s(), hero = { name: s.name, sub: g.realmLabel(), gender: s.gender, realm: s.realm, path: s.path }, myHp = g.stats().HP;
    const skills = (s.activeManuals || []).filter(k => H.MANUALS.school(H.item(k)) === 'ngoai').flatMap(code =>
      H.MANUALS.skillsOf(H.item(code)).map(skill => ({ code, skillIndex: skill.index, name: skill.name, kind: skill.kind, element: skill.element || '' })));
    try {
      const r = await UI.session.socialAct('arena', 'duel', { id: opponent.id, targetPlayerId: opponent.playerId, playerId });
      if (!r) return;
      if (r.canceled) { UI.toast(r.message, { type: 'danger', title: 'Sinh Tử Đài' }); return; }
      const outcome = r.win ? 'Thắng' : r.died ? 'Thua · tọa hóa' : 'Thua · Niết Bàn cứu mạng';
      const toast = () => UI.toast(outcome + ' trước ' + r.opponent.name + ' · ' + (r.delta > 0 ? '+' : '') + r.delta + ' danh vọng' +
        (r.win ? ' · +' + money(r.reward) + ' · +' + num(r.exp) + ' tu vi' : '') + '.', { type: r.win ? 'success' : 'danger', title: 'Sinh Tử Đài' });
      const B = root.HU_BOUT_SCRIPT;
      if (r.died || !UI.stage?.replay || !B || UI.isReduced?.() || UI.s().settings.combatEffects === false) { toast(); return; }
      const bout = B.build({ win: r.win, seed: B.seedOf(opponent.playerId, r.my, r.power, r.rating), myHp, foeHp: myHp * Math.max(.5, r.power / Math.max(1, r.my)), skills });
      UI.stage.replay({ mode: 'pvp', label: 'Sinh Tử Đài', title: hero.name + ' đấu ' + r.opponent.name, bout, hero,
        foe: { ...r.opponent, sub: realm(r.opponent), tag: 'Đối thủ' },
        resultHtml: '<p>' + esc(outcome) + ' · danh vọng ' + (r.delta > 0 ? '+' : '') + r.delta + '.</p>', onClose: toast });
    } finally { busy.arena = false; refreshViews('arena'); }
  }
  UI.action('arenaDuel', (el, d) => {
    const p = view('arena')?.opponents.find(x => x.id === d.id);
    if (!p) throw Error('Đối thủ không còn trong danh sách. Hãy làm mới.');
    const playerId = UI.session.playerId;
    UI.modal('Khiêu chiến ' + p.name + '?', '<p>Chiến lực đối thủ: <b>' + num(p.power) + '</b>.</p><p>Đạo hữu có thể <b>tọa hóa vĩnh viễn khi thua</b>. ' +
      esc(p.name) + ' không mất sinh lực hay tài sản khi được chọn làm đối thủ. Sau trận cần điều tức 25 giây.</p>', () => duel(p, playerId), 'Bước lên Sinh Tử Đài');
    return UI.KEEP;
  });

  const panels = { partner, arena, sect };
  UI.multiplayer = { render: domain => panels[domain](), mount,
    signature: domain => [UI.session.socialLoadedAt?.[domain], UI.session.socialErrors?.[domain], busy[domain],
      UI.s().social.partner?.affinity, UI.s().social.partner?.songTuAt <= now(),
      UI.s().alchemySupport?.boost?.remaining, UI.s().alchemySupport?.readyAt <= now(),
      UI.s().alchemySupport?.offer?.at,
      Math.floor(now() / 60000)].join('|') };
  root.setInterval?.(() => {
    if (root.document?.hidden) return;
    if (UI.windows?.has('more') && ['partner', 'pvp'].includes(UI.tabState.more)) void mount(UI.tabState.more === 'pvp' ? 'arena' : 'partner');
    if (UI.windows?.has('sect') && UI.tabState.sect === 'members') void mount('sect');
  }, 30000);
export {};
