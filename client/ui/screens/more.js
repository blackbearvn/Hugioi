import UI from '../core.js';
/* HƯ GIỚI · GIAO DU NGƯỜI CHƠI
 * Bạn bè, đạo lữ, Sinh Tử Đài và bảng xếp hạng qua API đã xác thực. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;

  const { esc, num, money, moneyHTML, pct, row, btn, card, empty, tabs, live } = UI.kit;

  const TABS = [
    { id: 'online', label: 'Đạo hữu', icon: '☯' },
    { id: 'partner', label: 'Đạo lữ', icon: '❦' },
    { id: 'pvp', label: 'Sinh Tử Đài', icon: '⚔' },
    { id: 'ranking', label: 'Bảng xếp hạng', icon: '♛' }
  ];

  const { PVP_CD } = H;

  // Chế độ top độc lập, cache ngắn, không truy vấn toàn bộ game.players.state.
  const LIVE_BOARDS = ['power', 'realm'];
  /* Ba bảng danh vọng: giao diện đã sẵn, dữ liệu chờ máy chủ. */
  const BOARDS = {
    kieu: ['Thiên Kiêu Bảng', 'Xếp hạng theo thành tích trong các sự kiện của game.'],
    sat: ['Huyết Sát Bảng', 'Xếp hạng theo số lần đánh lén tu sĩ khác.'],
    binh: ['Đế Binh Bảng', 'Xếp hạng vật phẩm do chính nhân vật tự luyện.'],
    power: ['Lực chiến', 'Thiên bảng 50 tu sĩ mạnh nhất.'],
    realm: ['Cảnh giới', 'Thiên bảng 50 tu sĩ có cảnh giới cao nhất.']
  };
  const leaderboardState = { data: null, error: '', at: 0, owner: '', mode: 'power', pending: null };
  async function loadLeaderboard(force = false) {
    const owner = UI.session?.accountId, mode = leaderboardState.mode;
    if (!owner || !LIVE_BOARDS.includes(mode)) return;
    if (leaderboardState.owner !== owner)
      Object.assign(leaderboardState, { data: null, error: '', at: 0, owner, pending: null });
    if (leaderboardState.pending) return leaderboardState.pending;
    if (!force && Date.now() - leaderboardState.at < 30000) return;
    const task = UI.session.request('/social/ranking', 'POST', { mode })
      .then(data => { if (leaderboardState.owner === owner && leaderboardState.mode === mode) {
        leaderboardState.data = data; leaderboardState.error = ''; leaderboardState.at = Date.now();
      } })
      .catch(error => { if (leaderboardState.owner === owner && leaderboardState.mode === mode) {
        leaderboardState.error = error.message; leaderboardState.at = Date.now();
      } })
      .finally(() => {
        if (leaderboardState.pending === task) leaderboardState.pending = null;
        if (leaderboardState.owner === owner) {
          if (UI.windows?.has('ranking')) UI.windows.render('ranking');
          if (UI.windows?.has('more') && UI.tabState.more === 'ranking') UI.windows.render('more');
        }
      });
    leaderboardState.pending = task;
    return task;
  }

  // Bạn bè người chơi thật: dữ liệu ở máy chủ, tải khi mở tab và thăm dò thưa để hiện chấm đỏ lời mời.
  // Bạn bè người thật mở sớm: từ Luyện Khí viên mãn (khớp kiểm tra ở Edge friends.ts).
  const buddyOpen = () => { const st = UI.s(); return st.realm > 0 || st.stage >= F.STAGES[0]; };
  const buddy = { data: null, error: '', at: 0, owner: '', pending: null, busy: false, sugg: [], nextAt: 0, suggBusy: false, suggAt: 0, refreshAt: 0, draft: '' };
  UI.friendRequests = () => buddy.owner === UI.session?.accountId ? (buddy.data?.incoming?.length || 0) : 0;
  function refreshBuddyViews() {
    if (UI.windows?.has('more') && UI.tabState.more === 'online') UI.windows.render('more');
    if (UI.windows?.has('relations') && UI.tabState.relations === 'online') UI.windows.render('relations');
  }
  async function buddyCall(body, force = true) {
    const owner = UI.session?.accountId;
    if (!owner || !buddyOpen()) return null;
    if (buddy.owner !== owner) Object.assign(buddy, { data: null, error: '', at: 0, owner, pending: null, sugg: [], nextAt: 0, suggAt: 0, refreshAt: 0, draft: '' });
    if (!force && (buddy.pending || Date.now() - buddy.at < 30000)) return buddy.pending;
    const task = UI.session.request('/social/friends', 'POST', body)
      .then(data => { if (buddy.owner === owner) { buddy.data = data; buddy.error = ''; pruneSuggestions(); } return data; })
      .catch(error => { if (buddy.owner === owner) buddy.error = error.message; throw error; })
      .finally(() => { if (buddy.pending === task) buddy.pending = null; if (buddy.owner === owner) { buddy.at = Date.now(); refreshBuddyViews(); } });
    buddy.pending = task;
    return task;
  }
  /* Người đã là bạn, đang chờ, đã mời hoặc bị chặn không còn thuộc danh sách gợi ý. */
  function pruneSuggestions() {
    const d = buddy.data;
    if (!d || !buddy.sugg.length) return;
    const taken = new Set([...d.friends, ...d.incoming, ...d.outgoing, ...d.blocked].map(p => p.id));
    buddy.sugg = buddy.sugg.filter(p => !taken.has(p.id));
  }
  // Gợi ý ngẫu nhiên, tự tải khi mở tab. Người chơi chỉ làm mới được qua nút Làm mới (30 giây một lần).
  async function loadSuggest(force = false) {
    const owner = UI.session?.accountId;
    /* Tôn trọng thời gian chờ cả khi danh sách gợi ý đang trống hoặc vừa lỗi. Trước đây chỉ chặn khi đã có gợi ý:
       danh sách rỗng khiến mỗi lần vẽ lại (mount) gọi lại API, API xong lại vẽ lại ... vòng lặp đến khi máy chủ báo
       "Thao tác quá nhanh" và làm menu thả xuống của tab đóng mở liên tục. */
    if (!owner || !buddyOpen() || buddy.suggBusy || (!force && Date.now() < buddy.nextAt)) return;
    buddy.suggBusy = true;
    try {
      const r = await UI.session.request('/social/friends', 'POST', { action: 'suggest' });
      if (buddy.owner === owner) { buddy.sugg = r.suggestions || []; pruneSuggestions(); buddy.nextAt = Number(r.nextAt) || Date.now() + 15000; buddy.error = ''; }
    } catch (error) { if (buddy.owner === owner) { buddy.error = error.message; buddy.nextAt = Date.now() + 15000; } }
    finally { buddy.suggBusy = false; buddy.suggAt = Date.now(); refreshBuddyViews(); }
  }
  const loadBuddies = force => buddyCall({ action: 'list' }, force).catch(() => null);
  root.setInterval?.(() => {
    try {
      if (root.document?.hidden || !UI.session?.accountId || !buddyOpen()) return;
      void loadBuddies(false);
    } catch { /* chưa vào game */ }
  }, 90000);

  function person(p, actions) {
    return '<div class="rank-row buddy-row ' + (p.online ? 'is-online' : '') + (p.dead ? ' is-dead' : '') + '"><span class="rank-no" title="' + (p.dead ? 'Đã tọa hóa' : p.online ? 'Trực tuyến' : 'Vắng mặt') +
      '" role="img" aria-label="' + (p.dead ? 'Đã tọa hóa' : p.online ? 'Trực tuyến' : 'Vắng mặt') + '"><i class="buddy-dot" aria-hidden="true"></i></span><span class="rank-name"><b>' + esc(p.name) + '</b><small>' + esc(F.REALMS[p.realm] || '') +
      (p.dead ? ' · đã tọa hóa' : p.online ? ' · trực tuyến' : '') + '</small></span><span class="buddy-actions">' + actions + '</span></div>';
  }
  const bBtn = (act, id, label, cls = 'btn-outline') => '<button type="button" class="btn btn-sm ' + cls + '" data-act="' + act + '" data-id="' + esc(id) + '">' + label + '</button>';
  function online() {
    const d = buddy.data, L = d?.limits || { friends: 50 };
    const refreshCooling = Date.now() < buddy.refreshAt;
    const list = (arr, fn, none) => arr?.length ? '<div class="rank-list">' + arr.map(fn).join('') + '</div>' : '<p class="empty-note">' + none + '</p>';
    const suggest = card('Gợi ý đạo hữu', list(buddy.sugg, p => person(p, bBtn('buddyInvite', p.id, 'Kết giao')), buddy.suggBusy ? 'Đang tìm đạo hữu…' : 'Chưa có đạo hữu nào để gợi ý lúc này.'));
    const sections = d ? [
      d.incoming.length ? card('Lời mời kết giao (' + d.incoming.length + ')', list(d.incoming, p => person(p, bBtn('buddyAccept', p.id, 'Nhận', 'btn-gold') + bBtn('buddyDecline', p.id, 'Từ chối')), '')) : '',
      card('Bạn bè (' + d.friends.length + '/' + L.friends + ')', list(d.friends, p => person(p, bBtn('buddyRemove', p.id, 'Xóa') + bBtn('buddyBlock', p.id, 'Chặn')), 'Chưa có bạn bè. Gửi lời mời bằng tên đạo hữu ở trên.')),
      d.outgoing.length ? card('Đã gửi lời mời', list(d.outgoing, p => person(p, bBtn('buddyCancel', p.id, 'Thu hồi')), '')) : '',
      d.blocked.length ? card('Đã chặn', list(d.blocked, p => person(p, bBtn('buddyUnblock', p.id, 'Bỏ chặn')), '')) : ''
    ].join('') : '';
    return '<div class="buddy-screen"><p class="screen-lead">Nhập đúng tên đạo hữu để gửi lời kết giao. Khi đối phương nhận lời, hai bên sẽ trở thành bằng hữu. Dấu hiện diện cho biết ai đang mở Truyền âm.</p>' +
      '<div class="buddy-add"><label>Tên đạo hữu<input id="buddyName" type="text" maxlength="60" autocomplete="off" placeholder="Nhập đúng tên đạo thân" value="' + esc(buddy.draft) + '"></label>' +
      '<button type="button" class="btn btn-gold" data-act="buddyAdd">Gửi lời mời</button></div>' + suggest +
      (buddy.error ? '<p class="info-note" role="alert">' + esc(buddy.error) + '</p>' : '') +
      (!d && !buddy.error ? '<p class="info-note" role="status">Đang tải danh sách bạn bè…</p>' : '') + sections +
      '<button type="button" class="btn btn-outline" data-act="buddyRefresh"' + (refreshCooling || buddy.pending || buddy.suggBusy ? ' disabled' : '') + '>Làm mới' + (refreshCooling ? ' · ' + live(buddy.refreshAt) : '') + '</button></div>';
  }

  const partner = () => UI.multiplayer.render('partner');
  const pvp = () => UI.multiplayer.render('arena');

  function ranking() {
    const mode = leaderboardState.mode, data = leaderboardState.data;
    const entries = data?.entries || [], me = data?.me;
    const modeNav = '<div class="ranking-modes" role="group" aria-label="Loại bảng xếp hạng">' +
      Object.entries(BOARDS).map(([id,[label]]) =>
        '<button type="button" data-act="rankingMode" data-mode="' + id +
        '" aria-pressed="' + (mode === id) + '" class="btn ' + (mode === id ? 'btn-gold' : 'btn-outline') +
        '">' + label + '</button>').join('') + '</div>';
    const realmText = e => H.realmLabelOf(e.realm, e.stage, e.path || (e.you ? UI.s().path : ''));
    const value = e => mode === 'realm'
      ? esc(realmText(e))
      : num(e.power) + ' lực chiến';
    const myCard = me ? card('Thứ hạng của bạn',
      '<div class="rank-me"><b>#' + num(me.rank) + '</b><span>' + esc(me.name) +
      '</span><em>' + value(me) + '</em></div>' +
      row('Lực chiến', num(me.power)) +
      row('Cảnh giới', esc(H.realmLabelOf(me.realm, me.stage, me.path || UI.s().path))),
      { eyebrow: 'Nhân vật hiện tại' }) : '';
    const items = entries.map((e,i) => '<div class="rank-row ' + (e.you ? 'you' : '') + ' ' +
      (i < 3 ? 'top' : '') + '"><span class="rank-no">' +
      (i < 3 ? ['Ⅰ','Ⅱ','Ⅲ'][i] : '#' + (i + 1)) + '</span><span class="rank-name"><b>' +
      esc(e.name) + '</b><small>' + esc(realmText(e)) +
      (e.you ? ' · Bạn' : '') + '</small></span><span class="rank-rating">' +
      (mode === 'realm' ? esc(H.realmName(e.realm, e.path || (e.you ? UI.s().path : ''))) : num(e.power)) +
      '<small>' + (mode === 'realm' ? 'tầng ' + num(e.stage) : 'lực chiến') + '</small></span></div>').join('');
    const art = root.HU_ASSETS?.BG?.ranking ? UI.kit.abs(root.HU_ASSETS.BG.ranking) : '';
    const hero = '<header class="page-hero" style="--hero-art:url(\'' + esc(art) + '\')"><span class="eyebrow gold">Thiên bảng</span><h2>' + esc(BOARDS[mode]?.[0] || '') + '</h2><p>' + esc(BOARDS[mode]?.[1] || '') + '</p></header>';
    if (!LIVE_BOARDS.includes(mode)) return hero + modeNav + '<p class="info-note" role="status">Bảng này đang được chuẩn bị, chưa có thứ hạng. Khi máy chủ mở bảng, danh sách sẽ hiện tại đây.</p>';
    return hero + '<p class="screen-lead">Thiên bảng ghi danh 50 tu sĩ đứng đầu về Lực chiến hoặc Cảnh giới. Khi lập đạo thân mới sau tọa hóa, danh vị của đạo thân cũ sẽ được xóa.</p>' +
      modeNav +
      (leaderboardState.error ? '<p class="info-note" role="alert">' + esc(leaderboardState.error) + '</p>' : '') +
      (!data && !leaderboardState.error ? '<p class="info-note" role="status">Đang tải bảng xếp hạng…</p>' : '') +
      myCard + '<div class="rank-list">' + (items || (data ? '<p class="empty-note">Chưa có tu sĩ trong bảng xếp hạng.</p>' : '')) + '</div>' +
      '<button type="button" class="btn btn-outline" data-act="rankingRefresh">Làm mới thứ hạng</button>';
  }

  const body = { online, partner, pvp, ranking };
  function lockedBuddy() {
    return card('Chưa mở', empty('Pháp tu đạt Luyện Khí viên mãn sẽ mở kết giao; Thể tu cần vượt đại cảnh giới đầu tiên. Cảnh giới hiện tại: ' + esc(UI.realmName ? UI.realmName(UI.s().realm) : F.REALMS[UI.s().realm]) + ' tầng ' + num(UI.s().stage) + '/' + UI.g().stageMax() + '.'));
  }
  function lockedMore() {
    const f = H.FEATURES.social;
    return card('Chưa mở', empty(esc(UI.release.socialFeatureLabel(f.label)) + ' mở ở cảnh giới ' + esc(UI.realmName ? UI.realmName(f.realm) : F.REALMS[f.realm]) + '. Hiện bạn đang ở ' + esc(UI.realmName ? UI.realmName(UI.s().realm) : F.REALMS[UI.s().realm]) + '.'));
  }
  UI.contacts = {
    render: () => buddyOpen() ? online() : lockedBuddy(),
    mount() { if (buddyOpen()) { void loadBuddies(false); void loadSuggest(false); } },
    partner: () => UI.g().featureOpen('social') ? partner() : lockedMore()
  };

  UI.register({
    id: 'more', label: 'Giao du', icon: '♡', eyebrow: 'Giao du', tabs: TABS,
    render: tab => {
      const active = UI.release.allowed('more:' + tab) && body[tab] ? tab : 'online';
      return `<header class="screen-title"><h2>Giao du</h2></header>${tabs(UI.release.tabs(TABS), active)}<div class="screen-body">${UI.release.notice(active)}${(active === 'ranking' || (active === 'online' ? buddyOpen() : UI.g().featureOpen('social'))) ? body[active]() : (active === 'online' ? lockedBuddy() : lockedMore())}</div>`;
    },
    mount: tab => {
      if (tab === 'ranking') void loadLeaderboard();
      if (tab === 'online' && buddyOpen()) { void loadBuddies(false); void loadSuggest(false); }
      if (['partner', 'pvp'].includes(tab) && UI.g().featureOpen('social')) void UI.multiplayer.mount(tab === 'pvp' ? 'arena' : 'partner');
    },
    signature: tab => {
      const s = UI.s(), now = Date.now(), pvp = s.social.pvp;
      if (['partner', 'pvp'].includes(tab)) return UI.multiplayer.signature(tab === 'pvp' ? 'arena' : 'partner') + '|' + s.social.pvp.lastAt + '|' + (s.social.pvp.lastAt + PVP_CD <= now ? 1 : 0) + '|' + s.social.partner?.sessions + '|' + s.social.partnerRebindAt;
      const f = Object.values(s.social.friends).map(v => v.affinity + ':' + (v.discussAt <= now ? 1 : 0) + ':' + (v.claimed || []).join('.')).join(',') + '|' + (s.social.partner ? s.social.partner.id + ':' + s.social.partner.sessions + ':' + (s.social.partner.songTuAt <= now ? 1 : 0) : '-') + '|' + (s.social.partnerRebindAt <= now ? 1 : 0);
      return (tab === 'ranking' ? leaderboardState.at + ':' + leaderboardState.owner : tab === 'online' ? buddy.at + ':' + buddy.suggAt + ':' + buddy.owner + ':' + buddy.busy + ':' + (Date.now() >= buddy.refreshAt ? 1 : 0) : '') + '|' + s.realm + '|' + f + '|' + pvp.rating + '|' + pvp.wins + '|' + pvp.losses + '|' + pvp.streak + '|' + pvp.best + '|' + (pvp.lastAt + PVP_CD <= now ? 1 : 0);
    }
  });

  UI.register({
    id: 'ranking', label: 'Bảng xếp hạng', icon: '♛', eyebrow: 'Thiên bảng',
    pageBg: () => UI.kit.abs(root.HU_ASSETS.BG.ranking),
    render: () => '<div class="screen-body">' + ranking() + '</div>',
    mount: () => { void loadLeaderboard(); },
    signature: () => [leaderboardState.at,leaderboardState.mode,leaderboardState.owner].join('|')
  });
  UI.action('rankingMode', (el,data) => {
    const mode = data.mode;
    if (!!BOARDS[mode] || leaderboardState.mode === mode) return UI.KEEP;
    leaderboardState.mode = mode; leaderboardState.data = null;
    leaderboardState.error = ''; leaderboardState.at = 0;
    if (UI.windows?.has('ranking')) UI.windows.render('ranking');
    if (UI.windows?.has('more') && UI.tabState.more === 'ranking') UI.windows.render('more');
    return UI.KEEP;
  });
  const BUDDY_MSG = {
    sent: 'Đã gửi lời mời kết giao.', pending: 'Lời mời đã gửi, đang chờ đối phương.', accepted: 'Hai bên đã thành bạn.',
    declined: 'Đã từ chối lời mời.', cancelled: 'Đã thu hồi lời mời.', removed: 'Đã xóa khỏi danh sách bạn.',
    blocked: 'Đã chặn đạo hữu này.', unblocked: 'Đã bỏ chặn.'
  };
  async function buddyAct(body) {
    const r = await buddyCall(body);
    UI.toast(BUDDY_MSG[r?.result] || 'Đã cập nhật.', { type: r?.result === 'accepted' ? 'success' : 'info', title: 'Bạn bè' });
    return UI.KEEP;
  }
  UI.action('buddyAdd', async () => {
    const input = root.document.getElementById('buddyName');
    const name = String(input?.value || '').trim();
    if (!name) throw Error('Hãy nhập tên đạo hữu.');
    const r = await buddyAct({ action: 'request', name });
    buddy.draft = '';
    if (input) input.value = '';
    return r;
  });
  for (const [name, action] of [['buddyAccept', 'accept'], ['buddyDecline', 'decline'], ['buddyRemove', 'remove'], ['buddyBlock', 'block'], ['buddyUnblock', 'unblock'], ['buddyCancel', 'cancel']])
    UI.action(name, (el, d) => buddyAct({ action, id: d.id }));
  // Giữ chữ đang gõ: bảng được vẽ lại khi hết thời gian chờ gợi ý hoặc khi tải lại danh sách.
  root.document?.addEventListener('input', e => { if (e.target?.id === 'buddyName') buddy.draft = String(e.target.value || ''); });
  // Chặn spam: làm mới danh sách bạn và gợi ý tối đa 30 giây một lần (nút bị khóa kèm đếm ngược).
  UI.action('buddyRefresh', () => {
    if (Date.now() < buddy.refreshAt || buddy.pending || buddy.suggBusy) return UI.KEEP;
    buddy.refreshAt = Date.now() + 30000;
    void loadBuddies(true);
    void loadSuggest(true);
    refreshBuddyViews();
    return UI.KEEP;
  });
  UI.action('buddyInvite', async (el, d) => {
    const r = await buddyAct({ action: 'request', id: d.id });
    buddy.sugg = buddy.sugg.filter(p => p.id !== d.id);
    refreshBuddyViews();
    return r;
  });
  UI.action('rankingRefresh', () => { void loadLeaderboard(true); return UI.KEEP; });
export {};
