import UI from '../core.js';
/* HƯ GIỚI · MÀN THẾ GIỚI */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS, D = root.HU_WORLD_ATLAS;
  const L = root.HU_LABELS;
  const { abs, $, esc, num, money, moneyHTML, wallet, coinLabel, pct, duration, row, btn, img, codeAttr, bar, card, empty, tabs, live } = UI.kit;
  const { QUESTS } = UI.data;
  const { lists } = UI;

  const TABS = [
    { id: 'map', label: 'Bản đồ', icon: '✥' },
    { id: 'dungeons', label: 'Bí cảnh', icon: '⌂' },
    { id: 'shop', label: 'Tàng Bảo Các', icon: '◈' },
    { id: 'auction', label: 'Đấu giá', icon: '⚖' }
  ];

  const map = () => UI.worldMap.render();
  const mapMount = tab => { if (tab === 'map') UI.worldMap.mount(); };

  const locationFor = tab => {
    const place = D?.get(UI.worldLocation?.id);
    const route = tab === 'shop' ? 'world:shop' : tab === 'auction' ? 'world:auction' : tab === 'dungeons' ? 'world:dungeons' : '';
    const s = UI.s();
    const player = [UI.session?.accountId || '', UI.session?.playerId || ''].join(':');
    if (!route || !place || place.route !== route || UI.worldLocation?.route !== route ||
        place.zone !== s.zone || UI.worldLocation?.zone !== place.zone || UI.worldLocation?.player !== player || place.world !== A.worldOf(s.zone) || UI.worldLocation?.world !== place.world) return null;
    if (route === 'world:dungeons') {
      const dungeon = H.DUNGEONS.find(d => d.id === place.dungeonId);
      if (!dungeon || A.worldOf(dungeon.realm) !== place.world || Math.max(dungeon.realm, place.realm ?? dungeon.realm) > s.realm) return null;
      return { ...place, dungeonId: dungeon.id };
    }
    if (place.kind !== 'market' || (place.realm ?? H.ZONES.find(z => z.id === place.zone)?.realm ?? 99) > s.realm) return null;
    return place;
  };
  const effectiveTab = tab => {
    if (['shop', 'auction', 'dungeons'].includes(tab) && !locationFor(tab)) {
      UI.tabState.world = 'map';
      UI.worldLocation = null;
      return 'map';
    }
    return body[tab] ? tab : 'map';
  };
  const locationHeader = (tab, place) => {
    const label = tab === 'shop' ? 'Tàng Bảo Các' : tab === 'auction' ? 'Khu đấu giá' : 'Bí cảnh';
    return `<header class="screen-title world-location-title"><button type="button" class="btn btn-outline btn-sm" data-go="world:map">‹ Trở về bản đồ</button><span class="eyebrow gold">${label} · ${esc(A.WORLD_NAME[place.world])}</span><h2>${esc(place.name)}</h2><p class="screen-lead">${tab === 'dungeons' ? 'Bí cảnh thuộc địa vực ' + esc(H.ZONES[place.zone].name) + '.' : 'Địa điểm giao dịch tại ' + esc(H.ZONES[place.zone].name) + '.'}</p></header>`;
  };

  /* Nút ngoài thẻ nhiệm vụ: đang làm là "Thực hiện" (đi tới nơi làm), đủ tiến độ là "Nhận", nhận rồi thì khóa. */
  /* Nhiệm vụ có điểm làm trên bản đồ (cùng địa vực đang đứng): đưa người chơi ra bản đồ đúng chỗ. */
  const routeSpot = go => root.HU_WORLD_ATLAS?.places.find(p => p.route === go && p.zone === UI.s().zone && p.level > 1);
  const questAct = ({ done, ready, claim, attrs = '', go }) => done ? btn('Đã nhận', claim, attrs, true, 'btn-outline btn-sm')
    : ready ? btn('Nhận', claim, attrs, false, 'btn-gold btn-sm')
      : routeSpot(go) ? btn('Đến bản đồ', 'questMap', `data-place="${esc(routeSpot(go).id)}"`, false, 'btn-outline btn-sm')
        : `<button type="button" class="btn btn-outline btn-sm" data-go="${esc(go)}">Thực hiện</button>`;
  const QUEST_GO = { kill: 'combat', meditate: 'idle', travel: 'combat', breaks: 'tribulation', alchemy: 'craft:dan' };

  /* Nhiệm vụ hành trình (tân thủ + chuỗi cũ + hợp nhất đạo ấn): hiện cùng danh sách nhiệm vụ hằng ngày. */
  const journeyRows = () => {
    const s = UI.s(), g = UI.g(), fragments = H.ITEMS.filter(x => x.kind === 'QITEM');
    const novice = g.noviceQuestInfo(), q = novice.quest, rows = [];
    const mark = (claimed, ready) => claimed ? '✔' : ready ? '!' : '';
    const state = (claimed, ready) => claimed ? 'is-done' : ready ? 'is-ready' : '';
    if (q) rows.push(UI.kit.peekRow('journey:novice', q.name, {
      eyebrow: s.path === 'the' ? 'Bước đầu luyện thể' : 'Đường đến Trúc Cơ', mark: mark(false, novice.ready) || '○', cls: state(false, novice.ready),
      body: `<p>${esc(q.desc)}</p>${row('Mục tiêu', esc(q.goal))}${row('Tiến độ', (novice.index + 1) + ' / ' + H.NOVICE_QUESTS.length)}${bar(novice.index / H.NOVICE_QUESTS.length * 100, 'novice-quest-progress')}<p>${moneyHTML(q.stone)} · ${esc(H.item(q.item).name)} ×${q.qty}</p>`,
      action: questAct({ done: false, ready: novice.ready, claim: 'claimQuest', attrs: `data-id="${esc(q.id)}"`, go: q.go })
    }));
    for (const [id, name, max, stone, pill, qty] of QUESTS) {
      const done = s.claimed.includes(id), have = Math.min(max, s.progress[id]), ready = !done && have >= max;
      rows.push(UI.kit.peekRow('journey:' + id, name, {
        eyebrow: done ? 'Đã nhận' : ready ? 'Có thể nhận' : 'Hành trình', mark: mark(done, ready), cls: state(done, ready),
        body: `${row('Tiến độ', num(have) + ' / ' + max)}${bar(have / max * 100, 'quest-progress')}<p>${moneyHTML(stone)} · ${esc(H.item(pill).name)} ×${qty}</p>`,
        action: questAct({ done, ready, claim: 'claimQuest', attrs: `data-id="${id}"`, go: QUEST_GO[id] || 'combat' })
      }));
    }
    const sealDone = s.claimed.includes('fragments'), sealReady = !sealDone && fragments.every(x => g.count(x.code) > 0);
    rows.push(UI.kit.peekRow('journey:fragments', 'Hợp nhất đạo ấn', {
      eyebrow: sealDone ? 'Đã nhận' : sealReady ? 'Có thể nhận' : 'Hành trình', mark: mark(sealDone, sealReady), cls: state(sealDone, sealReady),
      body: `<p>Gom sáu mảnh ở kỳ ngộ Đạo Tổ để nhận 10 Thiên Tinh vào tài khoản.</p>${fragments.map(x => row(x.name, g.count(x.code) + '/1')).join('')}`,
      action: questAct({ done: sealDone, ready: sealReady, claim: 'fragments', go: 'combat' })
    }));
    return rows.join('');
  };

  /* Dữ liệu nhiệm vụ ngày/thư thuộc tài khoản, tải riêng khỏi snapshot gameplay.
     Mỗi lần tải xong mới vẽ lại màn đang mở; lỗi có backoff để không lặp request. */
  const dailyLoad = { owner: '', error: '', at: 0, pending: false };
  const mailLoad = { owner: '', error: '', at: 0, pending: false };
  const loadView = (state, owner, run, force) => {
    if (state.owner !== owner) Object.assign(state, { owner, error: '', at: 0, pending: false });
    if (state.pending) return;
    if (!force && Date.now() - state.at < 15000) return;
    state.pending = true;
    Promise.resolve().then(run).catch(error => {
      if (state.owner === owner) state.error = error.message;
    }).finally(() => {
      state.pending = false;
      state.at = Date.now();
      if (UI.windows?.has('quests')) UI.windows.render('quests');
    });
  };
  const refreshDaily = (force = false) => {
    const owner = UI.session?.accountId;
    if (!owner) return;
    loadView(dailyLoad, owner, () => UI.session.loadDaily(force), force);
  };
  const refreshMail = (force = false) => {
    const owner = UI.session?.accountId;
    if (!owner) return;
    loadView(mailLoad, owner, () => UI.session.loadMail(force), force);
  };
  const accountLoading = what => {
    const error = dailyLoad.error || mailLoad.error;
    return card(error ? 'Chưa tải được ' + what : 'Đang tải ' + what,
      error ? `<p>${esc(error)}</p>${btn('Thử lại', 'accountRefresh', '', false, 'btn-outline')}` : '<p>Xin chờ trong giây lát…</p>',
      { eyebrow: 'Đang kết nối' });
  };
  /* Bản HTML dùng trong bảng/chi tiết; bản chữ thuần dùng cho toast vì toast
     tự escape nội dung, nếu nhận HTML sẽ hiện nguyên thẻ. */
  const rewardLine = reward => {
    const parts = [];
    if (reward?.stone) parts.push(moneyHTML(reward.stone));
    if (reward?.itemName && reward.qty) parts.push(esc(reward.itemName) + ' ×' + reward.qty);
    if (Array.isArray(reward?.items)) for (const item of reward.items)
      if (item?.name && item.qty) parts.push(esc(item.name) + ' ×' + item.qty);
    return parts.join(' · ') || 'Không có quà';
  };
  const rewardText = reward => {
    const parts = [];
    if (reward?.stone) parts.push(money(reward.stone));
    if (reward?.itemName && reward.qty) parts.push(reward.itemName + ' ×' + reward.qty);
    if (Array.isArray(reward?.items)) for (const item of reward.items)
      if (item?.name && item.qty) parts.push(item.name + ' ×' + item.qty);
    return parts.join(' · ') || 'Không có quà';
  };
  const dailyPanel = () => {
    const d = UI.session.daily;
    const reset = Number(UI.session.dailyResetAt) || 0;
    const daily = !d ? accountLoading('nhiệm vụ ngày') : '<div class="peek-list">' + d.quests.map(q => {
      const percent = q.target ? q.progress / q.target * 100 : 0;
      const action = questAct({ done: q.claimed, ready: q.ready, claim: 'claimDaily', attrs: `data-id="${esc(q.id)}"`, go: q.go });
      return UI.kit.peekRow('daily:' + q.id, q.name, {
        eyebrow: q.claimed ? 'Đã nhận' : q.ready ? 'Có thể nhận' : 'Hôm nay', mark: q.claimed ? '✔' : q.ready ? '!' : '', cls: q.claimed ? 'is-done' : q.ready ? 'is-ready' : '',
        body: `<p>${esc(q.desc)}</p>${row('Tiến độ', num(q.progress) + ' / ' + num(q.target) + ' ' + esc(q.unit))}${bar(percent, 'quest-progress')}<p>${rewardLine(q.reward)}</p>`, action
      });
    }).join('') + '</div>';
    const head = d ? `<p class="screen-lead">Mỗi ngày có ${d.total} nhiệm vụ. Đổi lượt lúc 00:00 giờ Việt Nam${reset ? ' · còn ' + live(reset) : ''}. Bấm tên nhiệm vụ để xem chi tiết.</p>` : '';
    return `${head}<h3 class="peek-title">Hằng ngày</h3>${daily}<h3 class="peek-title">Hành trình</h3><div class="peek-list">${journeyRows()}</div>`;
  };
  const checkinPanel = () => {
    const d = UI.session.daily;
    if (!d) return accountLoading('điểm danh');
    const c = d.checkin;
    const head = card(c.checkedToday ? 'Đã điểm danh hôm nay' : 'Điểm danh hằng ngày',
      `<p>Chuỗi hiện tại <b>${num(c.streak)}/7</b>. ${c.checkedToday ? 'Hôm nay đã nhận thưởng; quay lại vào ngày mai.' : 'Ngày kế tiếp sẽ là <b>' + num(c.nextStreak) + '/7</b>.'}</p>` +
      (c.canCheckIn ? btn('Điểm danh hôm nay', 'checkIn') : `<p class="info-note">${c.checkedToday ? 'Chuỗi được giữ qua ngày mai.' : 'Cần có đạo thân để điểm danh.'}</p>`),
      { eyebrow: 'Bảy ngày linh khí' });
    const grid = `<div class="checkin-grid">${c.rewards.map(r => card('Ngày ' + num(r.day),
      `${moneyHTML(r.stone)}${r.itemName ? `<br>${esc(r.itemName)} ×${r.qty}` : ''}`,
      { cls: r.current ? 'is-current' : r.next ? 'is-next' : '', eyebrow: r.current ? 'Hôm nay' : r.next ? 'Kế tiếp' : '' })).join('')}</div>`;
    return head + `<p class="screen-lead">Chuỗi 7 ngày lặp lại. Bỏ lỡ một ngày sẽ quay về ngày 1; mốc 7 có thưởng cao nhất.</p>` + grid;
  };
  const MAIL_KIND = { system: 'Hệ thống', event: 'Sự kiện', support: 'Hỗ trợ', compensation: 'Đền bù' };
  const mailPanel = () => {
    const m = UI.session.mail;
    if (!m) return accountLoading('hộp thư');
    if (!m.items.length) return card('Hộp thư trống', '<p>Hiện chưa có thư nào cho tài khoản này.</p>', { eyebrow: 'Hộp thư' });
    const items = m.items.map(mail => {
      const action = mail.claimedAt ? btn('Đã nhận', 'claimMail', '', true, 'btn-outline')
        : mail.expired ? btn('Hết hạn', 'claimMail', '', true, 'btn-outline')
          : mail.hasAttachments ? btn('Nhận quà', 'claimMail', `data-id="${esc(mail.id)}"`)
            : btn('Đánh dấu đã đọc', 'claimMail', `data-id="${esc(mail.id)}"`, false, 'btn-outline');
      const expiry = mail.expiresAt ? row('Hết hạn', new Date(mail.expiresAt).toLocaleDateString('vi-VN')) : '';
      const ready = mail.hasAttachments && !mail.claimedAt && !mail.expired;
      return UI.kit.peekRow('mail:' + mail.id, mail.title, {
        eyebrow: MAIL_KIND[mail.kind] || 'Hộp thư', mark: mail.claimedAt ? '✔' : ready ? '!' : '', cls: mail.claimedAt || mail.expired ? 'is-done' : ready ? 'is-ready' : '',
        body: `<p>${esc(mail.body)}</p>${row('Quà đính kèm', rewardLine(mail.attachments))}${expiry}<div class="action-group">${action}</div>`
      });
    }).join('');
    return `<p class="screen-lead">Thư hệ thống, sự kiện và hỗ trợ thuộc tài khoản. ${num(m.claimable)} thư có quà chưa nhận; quà chỉ cấp một lần. Khi thư hết hạn, quà chưa nhận sẽ tự chuyển vào túi. Bấm tên thư để đọc.</p><div class="peek-list mail-list">${items}</div>`;
  };
  /* Cốt truyện: danh sách nhiệm vụ gắn bản đồ. Bấm một nhiệm vụ để mở bản đồ tại đúng địa điểm. */
  const KIND_LABEL = { main: 'Cốt truyện', hidden: 'Việc ẩn', side: 'Việc phụ' };
  const questSpot = q => root.HU_WORLD_ATLAS?.places.find(p => p.questLoc === q.loc);
  const storyCard = id => {
    const CH = H.QUEST_CHAIN, q = CH.QUESTS[id], st = H.chainStatus(UI.s(), id), spot = questSpot(q);
    const need = st === 'locked' ? 'Cần ' + F.REALMS[q.realm[0]] + (q.realm[0] === 0 && q.realm[1] > 1 ? ' tầng ' + q.realm[1] : '') : '';
    const mark = { active: '…', ready: '!', locked: '🔒', done: '✔' }[st];
    const sub = KIND_LABEL[q.kind] + ' · ' + CH.LOCS[q.loc].name + (need ? ' · ' + need : '');
    const inner = '<span class="sq-mark" aria-hidden="true">' + mark + '</span><span class="sq-text"><b>' + esc(q.name) + '</b><small>' + esc(sub) + '</small>' +
      '<em>' + esc(st === 'locked' && q.hint ? q.hint : q.summary) + '</em></span><span class="sq-go" aria-hidden="true">' + (spot ? '›' : '') + '</span>';
    return spot ? `<button type="button" class="sq-row is-${st}" data-act="questMap" data-place="${esc(spot.id)}" aria-label="${esc(q.name + ' · ' + sub + '. Mở bản đồ')}">${inner}</button>`
      : `<div class="sq-row is-${st}">${inner}</div>`;
  };
  const storyPanel = () => {
    const CH = H.QUEST_CHAIN, s = UI.s(), ids = Object.keys(CH.QUESTS).sort((a, b) => CH.QUESTS[a].order - CH.QUESTS[b].order);
    const by = st => ids.filter(id => H.chainStatus(s, id) === st);
    const active = by('active'), ready = by('ready'), done = by('done');
    const locked = by('locked').filter(id => CH.QUESTS[id].kind === 'main').slice(0, 2);
    const section = (title, list) => list.length ? `<h3 class="sq-title">${title}<em>${list.length}</em></h3><div class="story-list">${list.map(storyCard).join('')}</div>` : '';
    const empty = !active.length && !ready.length ? card('Chưa có việc đang chờ', '<p>Hãy tu luyện, đạt cảnh giới mới hoặc khám phá thêm bản đồ để mở nhiệm vụ.</p>', { eyebrow: 'Cốt truyện' }) : '';
    return '<p class="screen-lead">Chạm một nhiệm vụ để mở bản đồ tại địa điểm cần tới.</p>' + empty +
      section('Đang làm', active) + section('Có thể làm', ready) + section('Cốt truyện kế tiếp', locked) +
      (done.length ? `<details class="story-done"><summary>Đã hoàn thành (${done.length})</summary><div class="story-list">${done.map(storyCard).join('')}</div></details>` : '');
  };
  const QUEST_TABS = () => {
    const d = UI.session.daily;
    return [
      { id: 'story', label: 'Cốt truyện', icon: '❖', badge: (() => { const n = Object.keys(H.QUEST_CHAIN.QUESTS).filter(id => ['ready', 'active'].includes(H.chainStatus(UI.s(), id))).length; return n ? String(n) : ''; })() },
      { id: 'daily', label: 'Hằng ngày', icon: '☀', badge: d?.claimable ? String(d.claimable) : '' },
      { id: 'checkin', label: 'Điểm danh', icon: '✓', badge: d?.checkin?.canCheckIn ? '!' : '' },
      { id: 'mail', label: 'Hộp thư', icon: '✉', badge: UI.session.mailClaimable ? String(UI.session.mailClaimable) : '' }
    ];
  };

  const sect = () => UI.adventure.sect();
  const encounter = () => UI.adventure.encounters();
  const dungeons = () => {
    const place = locationFor('dungeons');
    return place ? UI.adventure.dungeons({ id: place.dungeonId }) : map();
  };
  /* Khối nhiệm vụ riêng của NPC: bước hiện tại, điều kiện, phần thưởng và nút nhận/hoàn thành. */
  const npcQuestBlock = (n, q, like) => {
    const g = UI.g(), s = UI.s();
    if (q.done) return '<div class="npc-quest done"><b>✔ Đã hoàn tất chuỗi nhiệm vụ</b><small>Vẫn có thể tặng quà để tăng thiện cảm và hưởng ưu đãi.</small></div>';
    const d = q.def, r = d.reward, need = d.need;
    const desc = d.desc.replace('{npc}', n['tên NPC']).replace('{likes}', like?.name || 'món yêu thích');
    const progress = need.type === 'kill' ? (q.accepted ? `Đã hạ ${num(q.progress)}/${num(q.target)} yêu thú` : `Cần hạ ${num(q.target)} yêu thú sau khi nhận việc`)
      : need.type === 'gift' ? `Có ${num(q.progress)}/${num(q.target)} ${esc(like?.name || 'món yêu thích')}`
        : `Học phí ${moneyHTML(q.cost)}`;
    const item = r.item?.pill ? `${esc(H.item(H.pill(r.item.pill)).name)} ×${r.item.count || 1}`
      : r.item?.offer ? `${esc(H.item(n.offer)?.name || 'vật phẩm của vị đạo hữu')} ×${r.item.offer}`
        : r.item?.mastery ? `Lĩnh ngộ ${esc(H.item(n.offer)?.name || 'công pháp')} +${Math.round(r.item.mastery * 100)}%` : '';
    const rewards = [`thiện cảm +${r.affinity}`, r.stone ? moneyHTML(F.income_rate(s.realm) * r.stone) : '', r.exp ? `tu vi +${pct(r.exp)} cần thiết` : '', item].filter(Boolean).join(' · ');
    const label = q.locked ? `Cần thiện cảm ${d.minAffinity}` : need.type === 'kill' && !q.accepted ? 'Nhận việc' : 'Hoàn thành';
    return `<div class="npc-quest"><span class="eyebrow">NHIỆM VỤ ${q.step + 1}/${q.total}</span><b>${esc(d.name)}</b><p>${esc(desc)}</p>
      <p class="npc-quest-need">${progress}</p><p class="npc-quest-reward">Thưởng: ${rewards}</p>
      ${btn(label, 'npcQuest', `data-id="${esc(n['mã NPC'])}"`, q.locked || (q.accepted || need.type !== 'kill' ? !q.ready : false), 'btn-outline')}</div>`;
  };
  const npcs = (chosenId = '') => {
    const s=UI.s(),g=UI.g();
    return `<p class="screen-lead">Gặp gỡ kỳ nhân nơi Hạ Giới. Quà yêu thích +5 thiện cảm; quà không thích −5, giới hạn 0–100. Mỗi vị có một chuỗi ủy thác riêng mở dần theo thiện cảm, và thiện cảm càng cao giá mua/học càng rẻ (tối đa −${Math.round(H.NPC_DISCOUNT_MAX*100)}%).</p><div class="adventure-grid">${Object.values(H.DESIGN.npc).filter(n => !chosenId || n['mã NPC'] === chosenId).map(n=>{
      const id=n['mã NPC'],like=H.item(n.likes),dislike=H.item(n.dislikes),offer=H.item(n.offer),role=n['vai trò'],disc=g.npcDiscount(id),relation=H.relationInfo(s,id,UI.session.serverNow?.() ?? s.lastUpdate);
      const roleName = { 'giao nhiệm vụ': 'Ủy thác', 'bán đồ': 'Thương nhân', 'dạy công pháp': 'Truyền pháp', 'dạy bí tịch': 'Truyền bí thuật', 'luyện đan thuê': 'Đan sư' }[role] || role;
      const gifts=[[like,'Tặng món thích'],[dislike,'Tặng món không thích']].map(([x,label])=>{if(!x)return '';const key=Object.keys(s.bag).find(k=>H.item(k)?.code===x.code&&!s.equipment.includes(k)&&g.count(k)>0);return btn(label,'npcGift',`data-id="${esc(id)}" ${codeAttr(key||x.code)}`,!key||relation.actions.gift.left<=0,'btn-outline')}).join('');
      const sells=['bán đồ','luyện đan thuê'].includes(role),teaches=['dạy công pháp','dạy bí tịch'].includes(role),price=offer&&(sells||teaches)?g.npcPrice(id):0;
      const trade=price?btn((teaches?'Học ':'Mua ')+esc(offer.name)+' · '+moneyHTML(price)+(disc>0?' <small>(−'+Math.round(disc*100)+'%)</small>':''),'npcOffer',`data-id="${esc(id)}"`,offer.tier>s.realm+1||s.stone<price):'';
      const link=role==='giao nhiệm vụ'?'<button class="btn btn-outline" data-go="quests">Nhiệm vụ chung</button>':role==='luyện đan thuê'?'<button class="btn btn-outline" data-go="craft:dan">Mở luyện đan</button>':'';
      return card(esc(n['tên NPC']),`<div class="npc-profile"><img src="${esc(n.ảnh)}" alt="" loading="lazy" decoding="async"><p>${esc(n['bối cảnh'])}</p></div>`+
        row('Địa điểm',esc(n['địa điểm']))+row('Quan hệ',esc(relation.label))+row('Thân phận',esc(roleName))+row('Thiện cảm',num(s.npcAffinities[id]||0)+'/100')+
        row('Thích',esc(like?.name||'—'))+row('Không thích',esc(dislike?.name||'—'))+npcQuestBlock(n,g.npcQuestInfo(id),like)+`<div class="action-group">${btn('Trò chuyện', 'openNpcDialogue', `data-id="${esc(id)}"`, false, 'btn-gold')}${btn('Xem quan hệ', 'openRelation', `data-id="${esc(id)}"`, false, 'btn-outline')}${gifts}${trade}${link}</div>`,{eyebrow:'Kỳ nhân hạ giới'});
    }).join('')}</div>`;
  };

  /* Chi tiết vật phẩm trong Tàng Bảo Các, dùng chung khung với Hành trang. */
  const shopDetail = (key, x, price) => {
    const requiredRealm = (UI.realmName || (r => H.realmName(r, UI.s().path)))(Number.isInteger(x.useReq?.realmMin) ? x.useReq.realmMin : x.tier);
    return UI.kit.itemSheet(x, {
      facts: [
        ['Cảnh giới yêu cầu', requiredRealm || '—'],
        ['Giá mua', moneyHTML(price), true]
      ],
      notes: [['Điều kiện', UI.kit.useCondition(x)]],
      footer: `<div class="buy-qty" ${codeAttr(key)} data-unit="${price}">
        <div class="buy-qty-row">
          <button type="button" class="btn btn-outline buy-qty-step" data-act="buyQtyStep" data-step="-1" aria-label="Giảm số lượng">−</button>
          <input type="number" class="buy-qty-input" min="1" max="999" value="1" inputmode="numeric" aria-label="Số lượng cần mua">
          <button type="button" class="btn btn-outline buy-qty-step" data-act="buyQtyStep" data-step="1" aria-label="Tăng số lượng">+</button>
          <button type="button" class="btn btn-outline buy-qty-max" data-act="buyQtySet" data-n="max">Tối đa</button>
        </div>
        ${btn('Mua · <span class="buy-qty-total" aria-live="polite">' + moneyHTML(price) + '</span>', 'buyQty', codeAttr(key), false, 'btn-gold btn-wide')}
      </div>`
    });
  };

  const shopFilters = () => UI.view.shopFilters || (UI.view.shopFilters = { group: '', category: '', path: '' });
  const shopControls = () => {
    const filter = shopFilters();
    const select = (id,label,rows) => '<label for="shopFilter' + id + '">' + label + '<select id="shopFilter' + id + '" data-shop-filter="' + id + '">' +
      [{ id: '', label: 'Tất cả' }, ...rows].map(v => '<option value="' + esc(v.id) + '"' + (filter[id] === v.id ? ' selected' : '') + '>' + esc(v.label) + '</option>').join('') + '</select></label>';
    return '<div class="bag-filters shop-filters">' + select('group','Nhóm vật phẩm',H.ITEM_GROUPS) +
      select('category','Công dụng',H.ITEM_CATEGORIES.filter(c => !filter.group || c.group === filter.group)) +
      select('path','Hướng tu gợi ý',[...['the','phap'].map(id => ({ id, label: H.PATHS[id].name })), { id: 'kiem', label: 'Kiếm tu (nhánh Pháp)' }, { id: 'dan', label: 'Đan tu (nhánh Pháp)' }, { id: 'ma', label: 'Nhập Ma' }]) + '</div>';
  };
  root.document.addEventListener('change', event => {
    if (!event.target.matches?.('[data-shop-filter]')) return;
    const filter = shopFilters(), field = event.target.dataset.shopFilter, value = event.target.value;
    if (field === 'group' && (!value || H.ITEM_GROUPS.some(x => x.id === value))) { filter.group = value; filter.category = ''; }
    else if (field === 'category' && (!value || H.ITEM_CATEGORIES.some(x => x.id === value && (!filter.group || x.group === filter.group)))) filter.category = value;
    else if (field === 'path' && ['', 'kiem', 'the', 'phap', 'dan', 'ma'].includes(value)) filter.path = value;
    UI.view.page = 0; UI.refresh();
  });
  const shopWallet = (s, coin) => wallet([
    { icon: UI.kit.coinLabel(coin), label: coin.name, value: esc(UI.kit.moneyNumber(s.stone)), focus: true },
    { icon: '❖', label: 'Yêu đan thu được', value: esc(UI.kit.moneyNumber(s.yaoValue)),
      action: btn('Bán', 'sellYao', 'aria-label="Bán yêu đan"', s.yaoValue <= 0, 'btn-gold wallet-btn') }
  ], 'Số dư Tàng Bảo Các');
  const shop = () => {
    const s = UI.s(), g = UI.g(), v = UI.view, place = locationFor('shop');
    const selected = H.selectItems(Object.fromEntries(Object.entries(shopFilters()).filter(([,value]) => value)));
    const fold = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase();
    const now = UI.session?.serverNow?.() ?? Date.now();
    const stock = new Set(g.shopStock(now));
    const stockKeys = [...stock];
    const picked = new Set(selected.map(x => x.code));
    const xs = stockKeys.map(key => ({ key, item: H.item(key) })).filter(r => r.item && picked.has(r.item.code) &&
      (!v.query || fold(r.item.name + ' ' + r.item.code + ' ' + r.item.originalName).includes(fold(v.query))));
    const left = (g.shopWindow(now) + 1) * H.SHOP_ROTATION_MS - now;
    const cards = lists.slice(xs).map(({ key, item }) => {
      const price = F.shop_buy_price(g.price(key));
      const quality = F.SUBPHAM[item.sub] || 'Hạ';
      const qClass = L ? ' ' + L.keyClass('quality', quality) : '';
      const id = 'shop:' + key;
      UI.peek.set(id, { title: item.name, eyebrow: 'Tàng Bảo Các', body: shopDetail(key, item, price) });
      return `<button type="button" class="shop-card${qClass}" data-act="peek" data-peek="${esc(id)}" aria-label="${esc(item.name)} · ${esc(UI.kit.rankLabelOf(item))} · ${esc(UI.kit.qualityLabelOf(item))} · ${esc(money(price))}">
        <span class="shop-card-art">${img(key)}</span>
        <span class="shop-card-name">${UI.kit.itemName(item)}</span>
        <span class="shop-card-meta">${esc(UI.kit.rankLabelOf(item))} · ${esc(UI.kit.qualityLabelOf(item))}</span>
        <span class="shop-card-price">${moneyHTML(price)}</span>
      </button>`;
    }).join('');
    const coin = F.currency(s.realm);
    return `<p class="screen-lead">Tàng Bảo Các tại <b>${esc(place?.name || 'phường thị')}</b> mỗi loại chỉ bày 7 món ngẫu nhiên, phẩm càng cao càng hiếm. Kệ hàng đổi sau <b>${esc(duration(Math.ceil(left / 1000)))}</b>. Giá mua bằng 120% giá trị vật phẩm.</p>${shopWallet(s, coin)}${shopControls()}${lists.controls({ categories: ['Tất cả'] })}${lists.pager(xs.length)}
      <div class="shop-grid">${cards || empty('Không có vật phẩm phù hợp bộ lọc.')}</div>
      ${card('Hấp thu linh thạch', `<p>Hấp thu ${coin.name.toLocaleLowerCase('vi-VN')} để đổi lấy tu vi với hiệu suất 15%.</p><div class="action-group coin-row">${F.ABSORB_COUNTS.map(count => btn('Hấp thu ' + moneyHTML(coin.value * count), 'absorb', `data-index="${coin.index}" data-count="${count}"`, s.stone < coin.value * count || s.qi >= g.need(), 'btn-outline')).join('')}</div>`)}`;
  };

  const auctionLoad = { owner: '', error: '', pending: false, at: 0 };
  const refreshAuction = (force = false) => {
    const owner = UI.session?.accountId;
    if (!owner) return;
    if (auctionLoad.owner !== owner) Object.assign(auctionLoad, { owner, error: '', pending: false, at: 0 });
    if (auctionLoad.pending || (!force && UI.session.auction && Date.now() - auctionLoad.at < 10000)) return;
    auctionLoad.pending = true;
    UI.session.loadAuction(force).catch(error => {
      if (auctionLoad.owner === owner) auctionLoad.error = error.message;
    }).finally(() => {
      auctionLoad.pending = false;
      auctionLoad.at = Date.now();
      if (UI.windows?.has('world')) UI.windows.render('world');
    });
  };
  const auction = () => {
    const s = UI.s(), g = UI.g(), data = UI.session.auction, place = locationFor('auction');
    if (!data) return card(auctionLoad.error ? 'Sàn đấu giá chưa tải được' : 'Đang tải sàn đấu giá',
      `${auctionLoad.error ? `<p>${esc(auctionLoad.error)}</p>` : '<p>Đang xem các lô pháp bảo mới nhất…</p>'}${btn('Tải lại', 'auctionRefresh', '', false, 'btn-outline')}`, { eyebrow: place?.name || 'Giao dịch đạo hữu' });
    const held = new Set(s.equipment || []);
    const eligible = H.ITEMS.filter(x => x.kind === 'EQ' && x.tier === s.realm &&
      (!x.bodyOnly || g.isBody()) && g.count(x.code) > 0 && !held.has(x.code));
    const own = data.lots.filter(lot => lot.sellerYou);
    const selected = eligible[0];
    const listing = eligible.length ? `<section class="auction-create">
      <h3>Ký gửi pháp bảo</h3><p>Đăng tối đa một lô. Pháp bảo được giữ đến khi bán, hủy hoặc phiên kết thúc.</p>
      <label>Pháp bảo<select data-auction-item>${eligible.map(x => `<option value="${esc(x.code)}">${esc(x.name)} · ${g.count(x.code)} món</option>`).join('')}</select></label>
      <label><span>Giá khởi điểm ${coinLabel(F.currency(s.realm))}</span><input data-auction-price type="number" min="1" max="1000000000000" step="1" value="100" inputmode="numeric"></label>
      ${btn('Đăng lô · 60 phút', 'auctionCreate', '', own.length > 0, 'btn-gold')}
      ${own.length ? '<small>Bạn đang có một lô mở.</small>' : ''}
    </section>` : `<section class="auction-create"><h3>Ký gửi pháp bảo</h3><p>Chưa có pháp bảo cùng cảnh giới để ký gửi. Pháp bảo đang trang bị cần tháo ra trước.</p></section>`;
    const lots = data.lots.length ? data.lots.map(lot => {
      const item = H.item(lot.itemCode), sameRealm = lot.realm === s.realm;
      const canBid = !lot.sellerYou && sameRealm;
      const actions = lot.sellerYou
        ? lot.bidCount === 0 ? btn('Hủy lô', 'auctionCancel', `data-id="${esc(lot.id)}"`, false, 'btn-outline') : '<small>Đã có người trả giá · chờ chốt phiên</small>'
        : `<label>Giá tiếp theo<input data-auction-bid type="number" min="${lot.nextBid}" max="1000000000000" step="1" value="${lot.nextBid}" inputmode="numeric" ${canBid ? '' : 'disabled'}></label>${btn(lot.leadingYou ? 'Nâng giá' : 'Trả giá', 'auctionBid', `data-id="${esc(lot.id)}"`, !canBid, 'btn-gold')}${!sameRealm ? '<small>Chỉ đạo hữu cùng cảnh giới mới có thể trả giá.</small>' : lot.leadingYou ? '<small>Đạo hữu đang giữ giá cao nhất.</small>' : ''}`;
      return `<article class="auction-lot">${img(lot.itemCode)}<h3>${esc(item?.name || lot.itemName)}</h3>
        <p class="auction-price">${moneyHTML(lot.currentBid, lot.realm)}</p>
        <small>${esc(F.REALMS[lot.realm] || '')} · người đăng ${esc(lot.sellerName)}</small>
        <small>Giá mở ${moneyHTML(lot.startingBid, lot.realm)} · ${num(lot.bidCount)} lượt trả</small>
        <small>Giá tiếp theo từ ${moneyHTML(lot.nextBid, lot.realm)}</small>
        <small>${live(lot.endsAt)}</small><div class="auction-actions">${actions}</div></article>`;
    }).join('') : empty('Chưa có lô nào đang mở. Hãy đăng pháp bảo để bắt đầu phiên giao dịch.');
    return `<p class="screen-lead">Phiên đấu giá tại <b>${esc(place?.name || 'phường thị')}</b> giao dịch pháp bảo cùng các đạo hữu. Mỗi lô kéo dài 60 phút; lượt trả sau phải cao hơn ít nhất 5%. Tiền được giữ đến khi có người vượt giá hoặc phiên kết thúc. Pháp bảo trúng đấu, tiền bán và tiền hoàn đều được gửi qua hộp thư.</p>
      ${listing}<h3 class="peek-title">Lô đang mở (${data.lots.length})</h3><div class="auction-lots">${lots}</div>`;
  };

  UI.lorePanels = { npcs, encounter, npcQuestBlock };
  let heldWorld = '', heldSect = '';
  const body = { map, dungeons, sect, shop, auction };
  UI.register({
    id: 'world', label: 'Thế giới', icon: 'bieu_tuong_07', eyebrow: 'Ba giới', tabs: TABS,
    render: rawTab => { const tab = effectiveTab(rawTab), place = locationFor(tab); return `${place ? locationHeader(tab, place) : ''}<div class="screen-body">${UI.release.notice(tab)}${body[tab]()}</div>`; },
    mount: rawTab => { const tab = effectiveTab(rawTab); mapMount(tab); UI.adventure.mountRun?.(); if (tab === 'auction') refreshAuction(); },
    update: rawTab => { const tab = effectiveTab(rawTab); if (tab === 'map') UI.worldMap.update(); UI.adventure.update(); },
    /* Trong lúc chiêu thức bí cảnh đang diễn hoạt, giữ nguyên chữ ký để nhịp tick không vẽ lại giữa chừng. */
    signature: rawTab => {
      const tab = effectiveTab(rawTab);
      // Bản đồ tự cập nhật tại chỗ để giữ thu phóng, cuộn và tiêu điểm.
      if (tab === 'map') return 'map';
      if (UI.adventure.runBusy?.() && heldWorld) return heldWorld;
      const s = UI.s(), g = UI.g();
      const auctionSig = tab === 'auction' ? JSON.stringify(UI.session.auction?.lots || []) : '';
      return heldWorld = [s.realm, s.stage, s.sect.joined, s.sect.id, s.sect.earned, s.sect.contribution, s.adventurePoints || 0, s.borrowedBook || '', s.sect.mission?.id || '', s.sect.mission?.end || 0, s.sect.blessing, s.sect.last?.at, s.sect.repeat, s.meta?.points || 0,
        s.dungeon.active?.end || 0, s.dungeon.last?.at || 0, s.dungeon.run ? [s.dungeon.run.floor, s.dungeon.run.turn, Math.round(s.hp), Math.round(s.dungeon.run.sta)].join(',') : '', tab === 'npc' ? [s.progress.kill, JSON.stringify(s.npcQuests), Object.values(s.npcAffinities).join(',')].join('/') : '', s.encounter.total, Math.floor(Date.now() / 864e5),
        tab === 'dungeons' || tab === 'sect' ? Math.floor(s.hp / g.stats().HP * 10) : '', s.stone >= F.price_ha(s.realm), auctionSig, JSON.stringify(s.bag), s.equipment.join(',')].join('|');
    }
  });

  UI.register({
    id: 'sect', label: 'Tông môn', icon: '⌂', eyebrow: 'Tông môn',
    tabs: ['hub','missions','exploration','dungeons','library','shop','ranks','members','work','factions'].map(id => ({ id })),
    pageBg: tab => UI.kit.abs(tab === 'hub' ? root.HU_ASSETS.BG.sect : tab === 'library' ? root.HU_ASSETS.BG.library : ['missions', 'shop', 'ranks'].includes(tab) ? root.HU_ASSETS.BG.sectHall : root.HU_ASSETS.BG.sect),
    render: tab => '<div class="screen-body' + (tab === 'hub' ? ' sect-hub-body' : '') + '">' + UI.adventure.sect(tab) + '</div>',
    update: tab => { UI.adventure.update(); if (tab === 'exploration') UI.screens.combat.update(); },
    mount: tab => { if (tab === 'exploration') UI.screens.combat.mount?.(); if (tab === 'members') void UI.multiplayer.mount('sect'); if (['work','factions'].includes(tab)) void UI.sectWork.mount(); UI.adventure.mountRun?.(); },
    /* Bảng Lịch luyện dùng chung chữ ký với màn giao chiến để hoạt ảnh
       không bị nhịp tick một giây vẽ lại giữa chừng. */
    signature: tab => {
      if (tab === 'exploration') return UI.screens.combat.signature?.() ?? '';
      if (tab === 'members') return UI.s().sect.id + '|' + UI.multiplayer.signature('sect');
      if (['work','factions'].includes(tab)) return UI.sectWork.signature();
      if (UI.adventure.runBusy?.() && heldSect) return heldSect;
      const s = UI.s(), e = s.exploration?.active;
      return heldSect = [tab,s.craftQueue.length,s.realm,s.stage,s.rootType,s.rootSub,s.sect.joined,s.sect.id,s.sect.discipleClass,UI.sectMeasured?.(),s.sect.earned,s.sect.contribution,s.adventurePoints || 0,s.borrowedBook || '',s.sect.mission?.id,s.sect.mission?.end,s.sect.last?.at,s.sect.repeat,s.hp,s.stone,s.dungeon.active?.end,s.dungeon.run?.floor,s.dungeon.run?.turn,e?.start,e?.choice,e?.battle ? [e.battle.state,e.battle.turn,Math.round(e.battle.enemyHp),e.battle.intent].join(',') : '',s.exploration?.last?.end].join('|');
    }
  });

  // Nhiệm vụ là một màn độc lập trong menu chính, không nằm lẫn với bản đồ.
  const questBodies = { story: storyPanel, daily: dailyPanel, checkin: checkinPanel, mail: mailPanel };
  UI.register({
    id: 'quests', label: 'Nhiệm vụ', icon: '✦', eyebrow: 'Nhiệm vụ',
    get tabs() { return QUEST_TABS(); },
    render: tab => '<header class="screen-title"><span class="eyebrow gold">Tu hành</span><h2>Nhiệm vụ</h2></header>' + tabs(QUEST_TABS(), tab) + '<div class="screen-body">' + (questBodies[tab] || storyPanel)() + '</div>',
    mount: tab => {
      if (tab === 'daily' || tab === 'checkin') refreshDaily();
      else if (tab === 'mail') refreshMail();
    },
    signature: tab => {
      const s = UI.s(), d = UI.session.daily, m = UI.session.mail;
      const dailySig = d ? [d.day, d.claimable, d.checkin?.streak, d.checkin?.checkedToday, d.quests.map(q => q.progress + ':' + q.claimed).join(',')].join('/') : 'nodaily';
      const mailSig = m ? [m.total, m.unread, m.claimable, m.items.map(x => x.claimedAt ? 1 : 0).join('')].join('/') : 'nomail';
      return [tab, JSON.stringify(s.chain || 0), s.zone, JSON.stringify(s.progress), s.claimed.join(','), s.stone, s.realm, s.stage, s.sect.joined, s.sect.missionsDone, s.exploration.last?.end, UI.session.pavilion?.balance || 0, dailySig, mailSig, UI.session.dailyResetAt || 0, Object.entries(s.bag)
        .filter(([code]) => H.item(code)?.kind === 'QITEM').map(([code, n]) => code + ':' + n).join(',')].join('|');
    }
  });

  UI.action('buy', async (el, d) => {
    await UI.command('buy', { code: d.code });
    UI.toast('Đã mua ' + H.item(d.code).name + '.', { type: 'loot', title: 'Tàng Bảo Các' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('sellYao', async () => {
    const amount = await UI.command('sellYao');
    UI.toast('Đã bán yêu đan · nhận ' + money(amount) + '.', { type: 'loot', title: 'Tàng Bảo Các' });
  });
  const qtyBox = el => el.closest('.buy-qty') || el.closest('.pop-detail')?.querySelector('.buy-qty');
  /* Nhãn nút mua phản ánh tổng tiền theo số lượng đang chọn. */
  const syncBuyQty = box => {
    if (!box) return;
    const input = box.querySelector('.buy-qty-input'), total = box.querySelector('.buy-qty-total');
    if (!input || !total) return;
    const unit = Math.max(1, Number(box.dataset.unit) || 1);
    const n = Math.max(1, Math.min(999, Math.floor(Number(input.value)) || 1));
    total.innerHTML = moneyHTML(unit * n);
  };
  root.document.addEventListener('input', e => {
    const input = e.target.closest?.('.buy-qty-input');
    if (input) syncBuyQty(input.closest('.buy-qty'));
  });
  /* Hai nút chỉnh số lượng chạy ngay trong hộp thoại, không đóng cửa sổ. */
  UI.modalKeepOpen.add('buyQtySet');
  UI.modalKeepOpen.add('buyQtyStep');
  UI.action('buyQtyStep', (el, d) => {
    const box = qtyBox(el), input = box?.querySelector('.buy-qty-input');
    if (!input) return UI.KEEP;
    const next = (Math.floor(Number(input.value)) || 1) + (Number(d.step) < 0 ? -1 : 1);
    input.value = String(Math.max(1, Math.min(999, next)));
    syncBuyQty(box);
    input.focus({ preventScroll: true });
    return UI.KEEP;
  });
  UI.action('buyQtySet', (el, d) => {
    const box = qtyBox(el), input = box?.querySelector('.buy-qty-input');
    if (!input) return UI.KEEP;
    const unit = Math.max(1, Number(box.dataset.unit) || 1);
    input.value = d.n === 'max' ? Math.max(1, Math.min(999, Math.floor(UI.s().stone / unit))) : d.n;
    syncBuyQty(box);
    input.focus({ preventScroll: true });
    return UI.KEEP;
  });
  UI.action('buyQty', async (el, d) => {
    const box = qtyBox(el), n = Math.floor(Number(box?.querySelector('.buy-qty-input')?.value));
    if (!Number.isInteger(n) || n < 1 || n > 999) throw Error('Nhập số lượng từ 1 đến 999.');
    await UI.command('buy', { code: d.code, count: n });
    UI.toast('Đã mua ' + n + ' ' + H.item(d.code).name + '.', { type: 'loot', title: 'Tàng Bảo Các' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('npcGift', async (el, d) => {
    const result=await UI.command('npcGift',{id:d.id,code:d.code});
    UI.toast('Thiện cảm '+(result.change>=0?'+':'')+result.change+' · '+result.affinity+'/100.',{type:'success',title:'Tặng lễ'});
  });
  UI.action('openRelation', (_, d) => { UI.relations.open(d.id); return UI.KEEP; });
  UI.action('npcOffer', async (el, d) => {
    const result=await UI.command('npcOffer',{id:d.id});
    UI.toast((result.role==='bán đồ'?'Đã mua ':'Đã lĩnh ngộ ')+H.item(result.code).name+'.',{type:'success',title:'Gặp gỡ'});
  });
  UI.action('npcQuest', async (el, d) => {
    const r = await UI.command('npcQuest', { id: d.id });
    if (r.accepted) UI.toast('Đã nhận ủy thác: ' + r.name + '. Hạ yêu thú ở Lịch luyện để hoàn thành.', { type: 'info', title: 'Ủy thác kỳ nhân' });
    else {
      UI.toast(r.text, { type: 'loot', title: r.finished ? 'Hoàn tất chuỗi ủy thác' : 'Ủy thác kỳ nhân' });
      UI.vfx?.stage({ kind: 'chien_dau', variant: r.finished ? 'phi_thang' : 'linh_khi', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
    }
  });
  UI.action('bid', async (el, d) => {
    await UI.command('bid', { code: d.code });
    UI.toast('Đã đặt giá ' + H.item(d.code).name + '.', { type: 'gold', title: 'Đấu giá' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('auctionRefresh', async () => {
    await UI.session.loadAuction(true);
    auctionLoad.error = '';
    auctionLoad.at = Date.now();
  });
  UI.action('auctionCreate', async el => {
    const host = el.closest('.auction-create'), code = host?.querySelector('[data-auction-item]')?.value;
    const startingBid = Number(host?.querySelector('[data-auction-price]')?.value);
    if (!code || !Number.isSafeInteger(startingBid) || startingBid < 1) throw Error('Nhập giá khởi điểm là số nguyên dương.');
    await UI.session.auctionAct('create', { code, startingBid });
    await UI.session.loadAuction(true);
    auctionLoad.at = Date.now();
    UI.toast('Đã ký gửi pháp bảo. Phiên sẽ kết thúc sau 60 phút.', { type: 'success', title: 'Đấu giá' });
  });
  UI.action('auctionBid', async el => {
    const cardEl = el.closest('.auction-lot'), lotId = el.dataset.id;
    const amount = Number(cardEl?.querySelector('[data-auction-bid]')?.value);
    if (!lotId || !Number.isSafeInteger(amount) || amount < 1) throw Error('Nhập giá trả là số nguyên dương.');
    const result = await UI.session.auctionAct('bid', { lotId, amount });
    if (result?.action === 'expired') UI.toast(result.message, { type: 'info', title: 'Phiên đã kết thúc' });
    else UI.toast('Đã giữ ' + money(amount) + ' cho giá đấu. Nếu bị vượt, tiền sẽ được hoàn qua thư.', { type: 'success', title: 'Đã trả giá' });
    await UI.session.loadAuction(true);
    auctionLoad.at = Date.now();
  });
  UI.action('auctionCancel', async (el, d) => {
    await UI.session.auctionAct('cancel', { lotId: d.id });
    await UI.session.loadAuction(true);
    auctionLoad.at = Date.now();
    UI.toast('Đã hủy lô. Pháp bảo sẽ được trả qua hộp thư.', { type: 'success', title: 'Đấu giá' });
  });
  UI.action('joinSect', async (el, d) => {
    const sect = await UI.command('joinSect', { id: d.id || 'thanhvan' });
    UI.toast('Đã gia nhập ' + sect.name + ' · ' + sect.disciple.name + '.', { type: 'success', title: 'Tông môn' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(110px,17vw,180px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('sectMissionStart', async (el, d) => {
    const m = await UI.command('startSectMission', { id: d.id });
    const def = H.SECT_MISSIONS.find(x => x.id === m.id);
    UI.toast('Nhận nhiệm vụ · ' + def.name + ' · ' + duration(def.seconds) + '.', { type: 'info', title: 'Tông môn' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_khi', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('sectMissionClaim', async () => {
    const r = await UI.command('claimSectMission');
    UI.toast(r.text, { type: r.success ? 'loot' : 'danger', title: 'Tông môn' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'phi_thang', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('blessing', async () => {
    const s = UI.s();
    await UI.command('setBlessing', { enabled: !s.sect.blessing });
    UI.toast(s.sect.blessing ? 'Chúc phúc đã bật · tốc độ hấp thụ linh khí +10%.' : 'Chúc phúc đã tắt.', { type: s.sect.blessing ? 'success' : 'info', title: 'Tông môn' });
    if (s.sect.blessing) UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('donate', async () => {
    const s = UI.s();
    await UI.command('donateSect');
    UI.toast('Cống hiến +100 · tổng ' + num(s.sect.contribution) + '.', { type: 'loot', title: 'Tông môn' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_khi', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('sectExchange', async () => {
    const p = await UI.command('buySect', { id: 'break' });
    UI.toast('Đổi ' + p.cost + ' cống hiến · nhận ' + p.name + '.', { type: 'loot', title: 'Tông môn' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('claimQuest', async (el, d) => {
    const q = await UI.command('claimQuest', { id: d.id });
    UI.toast('Đã nhận thưởng ' + q[1] + ' · ' + money(q[3]) + ' và ' + H.item(q[4]).name + ' ×' + q[5] + '.', { type: 'success', title: 'Nhiệm vụ' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'phi_thang', fps: 14, size: 'clamp(110px,18vw,190px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('accountRefresh', async () => {
    refreshDaily(true);
    refreshMail(true);
    UI.toast('Đang tải lại nhiệm vụ và hộp thư.', { type: 'info', title: 'Nhiệm vụ' });
  });
  UI.action('questMap', (el, d) => {
    if (!UI.worldMap?.focus(d.place)) return UI.KEEP;
    UI.go('world:map');
    return UI.KEEP;
  });
  UI.action('claimDaily', async (el, d) => {
    const result = await UI.session.claimDailyQuest(d.id);
    if (!result) return UI.KEEP;
    UI.toast('Đã nhận ' + rewardText(result.reward) + '.', { type: 'loot', title: 'Nhiệm vụ ngày' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'phi_thang', fps: 14, size: 'clamp(110px,18vw,190px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('checkIn', async () => {
    const result = await UI.session.checkIn();
    if (!result) return UI.KEEP;
    if (result.already) {
      UI.toast('Hôm nay đã điểm danh · chuỗi ' + num(result.streak) + '/7.', { type: 'info', title: 'Điểm danh' });
      return UI.KEEP;
    }
    UI.toast('Điểm danh ngày ' + num(result.day) + ' · ' + rewardText(result.reward) + '.', { type: 'loot', title: 'Điểm danh' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_khi', fps: 14, size: 'clamp(110px,18vw,190px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('claimMail', async (el, d) => {
    const result = await UI.session.claimMail(d.id);
    if (!result) return UI.KEEP;
    const reward = result.attachments;
    const has = (reward?.stone || 0) > 0 || (reward?.items || []).length > 0;
    UI.toast(has ? 'Đã nhận ' + rewardText(reward) + '.' : 'Đã đánh dấu thư là đã đọc.', { type: has ? 'loot' : 'info', title: 'Hộp thư' });
    if (has) UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(110px,18vw,190px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('fragments', async () => {
    await UI.command('claimFragments');
    UI.toast('Hợp nhất đạo ấn · +10 Thiên Tinh.', { type: 'gold', title: 'Đạo ấn' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'phi_thang', fps: 14, size: 'clamp(120px,19vw,200px)', style: { left: '50%', bottom: '22%', transform: 'translateX(-50%)' } });
  });
  UI.action('encounter', async (el, d) => {
    const { item: x, part } = await UI.command('manualEncounter', { index: Number(d.index) });
    if (x) {
      UI.toast('Cơ duyên · nhận ' + x.name + '.', { type: 'gold', title: 'Kỳ ngộ' });
    }
    if (part) {
      UI.toast('Đạo Tổ kỳ ngộ · nhận ' + part.name + '.', { type: 'gold', title: 'Kỳ ngộ' });
    }
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_khi', fps: 12, size: 'clamp(110px,17vw,180px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
export {};
