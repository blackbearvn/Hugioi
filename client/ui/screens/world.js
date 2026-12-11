import UI from '../core.js';
/* HƯ GIỚI · MÀN THẾ GIỚI */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS, D = root.HU_WORLD_ATLAS;
  const L = root.HU_LABELS;
  const { abs, $, esc, num, money, moneyHTML, wallet, coinLabel, pct, duration, row, btn, img, codeAttr, bar, card, empty, tabs, live } = UI.kit;
  const { lists } = UI;

  const TABS = [
    { id: 'map', label: 'Bản đồ', icon: '✥' },
    { id: 'shop', label: 'Tàng Bảo Các', icon: '◈' },
    { id: 'auction', label: 'Đấu giá', icon: '⚖' }
  ];

  const map = () => UI.worldMap.render();
  const mapMount = tab => { if (tab === 'map') UI.worldMap.mount(); };

  const locationFor = tab => {
    const place = D?.get(UI.worldLocation?.id);
    const route = tab === 'shop' ? 'world:shop' : tab === 'auction' ? 'world:auction' : '';
    const s = UI.s();
    const player = [UI.session?.accountId || '', UI.session?.playerId || ''].join(':');
    if (!route || !place || place.route !== route || UI.worldLocation?.route !== route ||
        place.zone !== s.zone || UI.worldLocation?.zone !== place.zone || UI.worldLocation?.player !== player || place.world !== A.worldOf(s.zone) || UI.worldLocation?.world !== place.world) return null;
    if (place.kind !== 'market' || (place.realm ?? H.ZONES.find(z => z.id === place.zone)?.realm ?? 99) > s.realm) return null;
    return place;
  };
  const effectiveTab = tab => {
    if (tab === 'shop' && !locationFor(tab)) {
      UI.tabState.world = 'map';
      UI.worldLocation = null;
      return 'map';
    }
    if (!body[tab]) { UI.tabState.world = 'map'; return 'map'; }
    return tab;
  };
  const locationHeader = (tab, place) => {
    const label = tab === 'shop' ? 'Tàng Bảo Các' : 'Khu đấu giá';
    return `<header class="screen-title world-location-title"><button type="button" class="btn btn-outline btn-sm" data-go="world:map">‹ Trở về bản đồ</button><span class="eyebrow gold">${label} · ${esc(A.WORLD_NAME[place.world])}</span><h2>${esc(place.name)}</h2><p class="screen-lead">'Địa điểm giao dịch tại ' + esc(H.ZONES[place.zone].name) + '.'</p></header>`;
  };

  /* Nút ngoài thẻ: đủ điều kiện là "Nhận", nhận rồi thì khóa, chưa đủ thì đi tới nơi làm. */
  const questAct = ({ done, ready, claim, attrs = '', go }) => done ? btn('Đã nhận', claim, attrs, true, 'btn-outline btn-sm')
    : ready ? btn('Nhận', claim, attrs, false, 'btn-gold btn-sm')
      : `<button type="button" class="btn btn-outline btn-sm" data-go="${esc(go)}">Thực hiện</button>`;

  const questRewards = reward => {
    const parts = [];
    if (reward?.stone) parts.push('<span class="quest-reward">' + moneyHTML(reward.stone) + '</span>');
    const items = reward?.item ? [{ key: reward.item, name: reward.itemName, qty: reward.qty }] : [];
    if (Array.isArray(reward?.items)) items.push(...reward.items);
    else if (reward?.items) items.push(...Object.entries(reward.items).map(([key, qty]) => ({ key, qty })));
    for (const item of items) {
      if (!item.qty) continue;
      const key = item.key || item.code, x = key && H.item(key);
      parts.push('<span class="quest-reward">' + (x ? img(key, 'quest-reward-art') : '') +
        '<span>' + esc(item.name || x?.name || 'Vật phẩm') + ' ×' + num(item.qty) + '</span></span>');
    }
    return parts.length ? '<span class="quest-card-rewards">' + parts.join('') + '</span>' : '';
  };
  /* Giữ cửa sổ chi tiết, đưa mục tiêu và thu hoạch ra thẻ để chọn việc ngay. */
  const questPreview = (id, name, { goal = '', progress = '', percent = 0, reward, done = false, ready = false, ...detail }) => {
    const state = done ? 'Đã nhận' : ready ? 'Có thể nhận' : 'Đang làm';
    const amount = Math.min(100, Math.max(0, Number(percent) || 0));
    const titleHtml = '<span class="quest-card-heading"><span class="quest-card-title">' + esc(name) +
      '</span><small class="quest-card-state">' + state + '</small></span>' +
      (goal ? '<span class="quest-card-goal">' + esc(goal) + '</span>' : '') +
      '<span class="quest-card-progress"><span class="quest-progress-label">' + esc(progress) + '</span>' +
      '<span class="meter-bar quest-progress" role="progressbar" aria-label="' + esc('Tiến độ · ' + name) +
      '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(amount) + '"><i style="width:' + amount + '%"></i></span></span>' +
      questRewards(reward);
    return UI.kit.peekRow(id, name, { ...detail, titleHtml, cls: 'quest-preview ' + (done ? 'is-done' : ready ? 'is-ready' : '') });
  };

  /* Thu thập mảnh đạo ấn từ kỳ ngộ Đạo Tổ; nhận Thiên Tinh khi đủ sáu mảnh. */
  const fragmentsPanel = () => {
    const s = UI.s(), g = UI.g(), fragments = H.ITEMS.filter(x => x.kind === 'QITEM');
    const sealDone = s.claimed.includes('fragments'), sealReady = !sealDone && fragments.every(x => g.count(x.code) > 0);
    const seals = fragments.filter(x => g.count(x.code) > 0).length;
    return questPreview('journey:fragments', 'Hợp nhất đạo ấn', {
      eyebrow: 'Đạo ấn', done: sealDone, ready: sealReady,
      goal: 'Tìm đủ sáu mảnh đạo ấn trong kỳ ngộ Đạo Tổ.',
      progress: (sealDone ? fragments.length : seals) + ' / ' + fragments.length + ' mảnh', percent: sealDone ? 100 : seals / fragments.length * 100,
      reward: { items: [{ name: 'Thiên Tinh', qty: 10 }] },
      body: `<p>Gom sáu mảnh ở kỳ ngộ Đạo Tổ để nhận 10 Thiên Tinh vào tài khoản.</p>${fragments.map(x => row(x.name, g.count(x.code) + '/1')).join('')}`,
      action: questAct({ done: sealDone, ready: sealReady, claim: 'fragments', go: 'combat' })
    });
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
  const refreshCheckin = (force = false) => {
    const owner = UI.session?.accountId;
    if (!owner) return;
    loadView(dailyLoad, owner, () => UI.session.loadCheckin(force), force);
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
  const checkinPanel = () => {
    const c = UI.session.checkin;
    if (!c) return accountLoading('điểm danh');
    const head = card(c.checkedToday ? 'Đã điểm danh hôm nay' : 'Điểm danh hằng ngày',
      `<p>Chuỗi hiện tại <b>${num(c.streak)}/7</b>. ${c.checkedToday ? 'Hôm nay đã nhận thưởng; quay lại vào ngày mai.' : 'Ngày kế tiếp sẽ là <b>' + num(c.nextStreak) + '/7</b>.'}</p>` +
      (c.canCheckIn ? btn('Điểm danh hôm nay', 'checkIn') : `<p class="info-note">${c.checkedToday ? 'Chuỗi được giữ qua ngày mai.' : 'Cần có đạo thân để điểm danh.'}</p>`),
      { eyebrow: 'Bảy ngày linh khí' });
    const grid = `<div class="checkin-grid">${c.rewards.map(r => card('Ngày ' + num(r.day),
      `${moneyHTML(r.stone)}${r.itemName ? `<br>${esc(r.itemName)} ×${r.qty}` : ''}`,
      { cls: r.current ? 'is-current' : r.next ? 'is-next' : '', eyebrow: r.current ? 'Hôm nay' : r.next ? 'Kế tiếp' : '' })).join('')}</div>`;
    return head + `<p class="screen-lead">Chuỗi 7 ngày lặp lại. Bỏ lỡ một ngày sẽ quay về ngày 1; mốc 7 có thưởng cao nhất.</p>` + grid + `<h3 class="peek-title">Đạo ấn</h3><div class="peek-list quest-card-list">${fragmentsPanel()}</div>`;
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
  const QUEST_TABS = () => {
    const c = UI.session.checkin;
    return [
      { id: 'checkin', label: 'Điểm danh', icon: '✓', badge: c?.canCheckIn ? '!' : '' },
      { id: 'mail', label: 'Hộp thư', icon: '✉', badge: UI.session.mailClaimable ? String(UI.session.mailClaimable) : '' }
    ];
  };

  const sect = () => UI.adventure.sect();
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

  let heldWorld = '', heldSect = '';
  const body = { map, sect, shop, auction };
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
      return heldWorld = [s.realm, s.stage, s.sect.joined, s.sect.id, s.sect.earned, s.sect.contribution, s.adventurePoints || 0, s.borrowedBook || '', s.sect.blessing, s.meta?.points || 0,
        s.dungeon.active?.end || 0, s.dungeon.last?.at || 0, s.dungeon.run ? [s.dungeon.run.floor, s.dungeon.run.turn, Math.round(s.hp), Math.round(s.dungeon.run.sta)].join(',') : '', s.encounter.total, Math.floor(Date.now() / 864e5),
        tab === 'sect' ? Math.floor(s.hp / g.stats().HP * 10) : '', s.stone >= F.price_ha(s.realm), auctionSig, JSON.stringify(s.bag), s.equipment.join(',')].join('|');
    }
  });

  UI.register({
    id: 'sect', label: 'Tông môn', icon: '⌂', eyebrow: 'Tông môn',
    tabs: ['hub','exploration','library','shop','ranks','members','work','factions'].map(id => ({ id })),
    pageBg: tab => UI.kit.abs(tab === 'hub' ? root.HU_ASSETS.BG.sect : tab === 'library' ? root.HU_ASSETS.BG.library : ['shop', 'ranks'].includes(tab) ? root.HU_ASSETS.BG.sectHall : root.HU_ASSETS.BG.sect),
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
      return heldSect = [tab,s.craftQueue.length,s.realm,s.stage,s.rootType,s.rootSub,s.sect.joined,s.sect.id,s.sect.discipleClass,UI.sectMeasured?.(),s.sect.earned,s.sect.contribution,s.adventurePoints || 0,s.borrowedBook || '',s.hp,s.stone,s.dungeon.active?.end,s.dungeon.run?.floor,s.dungeon.run?.turn,e?.start,e?.choice,e?.battle ? [e.battle.state,e.battle.turn,Math.round(e.battle.enemyHp),e.battle.intent].join(',') : '',s.exploration?.last?.end].join('|');
    }
  });

  // Tài khoản (điểm danh + hộp thư) là một màn độc lập trong menu chính, không nằm lẫn với bản đồ.
  const questBodies = { checkin: checkinPanel, mail: mailPanel };
  const questHeader = tab => {
    const c = UI.session.checkin, m = UI.session.mail;
    const meta = {
      checkin: ['Bảy ngày linh khí', c ? c.streak + '/7' : '—', 'ngày liên tiếp'],
      mail: ['Truyền tin và tặng vật', m ? m.claimable : '—', 'thư có quà']
    }[tab] || ['Bảy ngày linh khí', c ? c.streak + '/7' : '—', 'ngày liên tiếp'];
    const art = abs((A.BASE || 'media/assets/') + 'backgrounds/nen_chinh.webp');
    return '<header class="page-hero quest-hero" style="--hero-art:url(\'' + esc(art) + '\')"><div class="quest-hero-copy"><span class="eyebrow gold">' + meta[0] +
      '</span><h2>Tài khoản</h2></div><div class="quest-hero-state"><b>' + esc(meta[1]) + '</b><span>' + meta[2] + '</span></div></header>';
  };
  UI.register({
    id: 'quests', label: 'Tài khoản', icon: '✦', eyebrow: 'Điểm danh · Hộp thư',
    get tabs() { return QUEST_TABS(); },
    render: tab => questHeader(tab) + tabs(QUEST_TABS(), tab) + '<div class="screen-body">' + (questBodies[tab] || checkinPanel)() + '</div>',
    mount: tab => {
      if (tab === 'checkin') refreshCheckin();
      else if (tab === 'mail') refreshMail();
    },
    signature: tab => {
      const s = UI.s(), c = UI.session.checkin, m = UI.session.mail;
      const checkinSig = c ? [c.streak, c.checkedToday].join('/') : 'nocheckin';
      const mailSig = m ? [m.total, m.unread, m.claimable, m.items.map(x => x.claimedAt ? 1 : 0).join('')].join('/') : 'nomail';
      return [tab, s.zone, s.claimed.join(','), s.stone, s.realm, s.stage, UI.session.pavilion?.balance || 0, checkinSig, mailSig, UI.session.resetAt || 0, Object.entries(s.bag)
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
  UI.action('accountRefresh', async () => {
    refreshCheckin(true);
    refreshMail(true);
    UI.toast('Đang tải lại điểm danh và hộp thư.', { type: 'info', title: 'Tài khoản' });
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
