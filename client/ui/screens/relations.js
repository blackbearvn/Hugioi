import UI from '../core.js';

/* Sổ quan hệ: cùng một nguồn thiện cảm cho hồ sơ, hội thoại và điều kiện nhiệm vụ. */
const root = typeof window !== 'undefined' ? window : globalThis;
const H = root.HU_GAME, DATA = H.RELATIONS;
const { esc, num, btn, row, empty, tabs, moneyHTML } = UI.kit;
const TABS = [{ id: 'characters', label: 'Nhân vật' }, { id: 'online', label: 'Hảo hữu' }, { id: 'partner', label: 'Đạo lữ' }];
const FILTERS = [['all', 'Tất cả'], ['known', 'Đã gặp'], ['pinned', 'Theo dõi'], ['strained', 'Bất hòa'], ['unknown', 'Chưa gặp']];
const actionNames = { meet: 'Gặp mặt', visit: 'Hỏi thăm', gift: 'Tặng lễ', discuss: 'Thỉnh giáo' };
const fold = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
let view = { owner: '', selected: 'NPC001', filter: 'all', query: '', mobileDetail: false, error: '', busy: '', gift: '' };
const now = () => UI.session.serverNow?.() ?? UI.s().lastUpdate;
const identity = () => UI.session.playerId || UI.s().name + ':' + UI.s().createdAt;
function ensure() {
  if (view.owner !== identity()) view = { owner: identity(), selected: 'NPC001', filter: 'all', query: '', mobileDetail: false, error: '', busy: '', gift: '' };
}
const info = id => H.relationInfo(UI.s(), id, now());
const portrait = (p, cls = '') => '<img class="relation-face ' + cls + '" src="' + esc(p.face) + '" alt="" width="80" height="80" loading="lazy" decoding="async">';
function all() {
  return Object.keys(DATA.profiles).map(info).sort((a, b) => Number(b.pinned) - Number(a.pinned) || Number(b.known) - Number(a.known));
}
function filtered() {
  const query = fold(view.query);
  return all().filter(r => (!query || fold(r.profile.name + ' ' + r.profile.place + ' ' + r.profile.title).includes(query)) &&
    (view.filter === 'all' || view.filter === 'known' && r.known || view.filter === 'unknown' && !r.known ||
      view.filter === 'pinned' && r.pinned || view.filter === 'strained' && !!(r.grievance || r.score < 0)));
}
const tone = r => r.absent ? 'absent' : r.grievance ? 'hostile' : r.level.tone;
function list() {
  const rs = filtered();
  return '<p class="relation-count" role="status">' + rs.length + ' nhân vật' + (view.query ? ' phù hợp' : '') + '</p>' +
    (rs.length ? rs.map(r => {
      const p = r.profile;
      return '<button type="button" class="relation-person' + (view.selected === p.id ? ' is-selected' : '') + '" data-act="relationSelect" data-id="' + esc(p.id) +
        '" aria-pressed="' + (view.selected === p.id) + '" aria-controls="relationDetail">' + portrait(p) +
        '<span class="relation-person-copy"><b>' + esc(p.name) + (r.pinned ? '<span class="relation-pin-mark"> · Theo dõi</span>' : '') + '</b>' +
        '<small>' + esc(p.place) + '</small><span class="relation-level is-' + tone(r) + '">' + esc(r.label) +
        '</span></span><span class="relation-person-score">' + (r.known ? r.score : '—') + '<small>' + (r.known ? '/ 100' : '') + '</small></span></button>';
    }).join('') : empty('Không tìm thấy nhân vật. Thử tên khác hoặc đổi bộ lọc.'));
}
function memories(r) {
  const events = (UI.s().relations?.history || []).filter(e => e.id === r.profile.id).slice(0, 6);
  const questMemories = r.profile.kind === 'town' ? Object.values(H.STORY.NPCS[r.profile.id] || {}).filter(e => UI.s().story?.read?.[e.id]) : [];
  return '<section class="relation-notes" aria-label="Chuyện đã trải qua"><h3>Chuyện đã qua</h3>' +
    (!r.memories.length && !events.length && !questMemories.length ? '<p class="relation-muted">Chưa có chuyện chung được ghi lại.</p>' : '') +
    r.memories.map(m => '<p class="relation-memory' + (m.delta < 0 ? ' is-grudge' : '') + '">' + esc(m.text) + '</p>').join('') +
    questMemories.map(e => '<p class="relation-memory">Đã nghe “' + esc(e.title) + '”.</p>').join('') +
    events.map(e => '<p class="relation-history"><span>' + esc(new Date(e.at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit' })) +
      '</span>' + actionNames[e.action] + (e.code ? ' · ' + esc(H.item(e.code)?.name || 'lễ vật') : '') +
      (e.delta ? '<b>' + (e.delta > 0 ? '+' : '') + e.delta + ' thiện cảm</b>' : '') + '</p>').join('') + '</section>';
}
function quests(r) {
  const p = r.profile, g = UI.g();
  if (p.kind === 'town') {
    const n = H.DESIGN.npc[p.id], q = g.npcQuestInfo(p.id), like = H.item(n.likes);
    return '<section class="relation-quest"><h3>Việc riêng</h3>' + UI.lorePanels.npcQuestBlock(n, q, like) + '</section>';
  }
  if (!p.quests.length || !r.known) return '';
  return '<section class="relation-quest"><h3>Việc riêng</h3>' + p.quests.map(id => {
    const q = H.QUEST_CHAIN.QUESTS[id], status = H.chainStatus(UI.s(), id);
    return '<article><b>' + esc(q.name.replace(/^Nhiệm Vụ Ẩn: /, '')) + '</b><p>' + esc(q.summary) + '</p><small>' +
      ({ locked: 'Chưa mở · cần ' + H.F.REALMS[q.realm[0]] + ' và đủ duyên với nhân vật.', ready: 'Có thể bắt đầu', active: 'Đang dở', done: 'Đã hoàn thành' })[status] +
      '</small>' + (['ready', 'active'].includes(status) ? btn('Xem nhiệm vụ', 'relationQuest', 'data-id="' + esc(id) + '"', false, 'btn-outline') : '') + '</article>';
  }).join('') + '</section>';
}
function giftKeys(p) {
  const s = UI.s(), g = UI.g();
  return Object.keys(s.bag).filter(k => g.count(k) > 0 && !s.equipment.includes(k) && H.item(k))
    .sort((a, b) => Number(H.item(b).code === p.likes) - Number(H.item(a).code === p.likes));
}
function actions(r) {
  const p = r.profile, blocked = !!view.busy, idle = !(UI.s().retreat?.active || UI.s().exploration?.active || UI.s().dungeon?.active || UI.s().dungeon?.run || UI.s().auto);
  const button = (action, text) => btn(text, 'relationAct', 'data-id="' + esc(p.id) + '" data-kind="' + action + '"', blocked || !idle || !r.actions[action].available, action === 'meet' || action === 'visit' ? 'btn-gold' : 'btn-outline');
  if (r.absent || p.reserved) return '';
  if (!r.known) return '<div class="relation-actions">' + button('meet', 'Gặp mặt') + '</div>';
  const keys = giftKeys(p);
  if (!keys.includes(view.gift)) view.gift = keys[0] || '';
  const gain = Math.floor(DATA.RULES.giftGain * (1 + H.PAVILION.bonus(UI.s().pavilion?.tuongMao)));
  const gift = keys.length ? '<select id="relationGift"' + (blocked ? ' disabled' : '') + '>' + keys.map(k => '<option value="' + esc(k) + '"' +
    (k === view.gift ? ' selected' : '') + '>' + esc(H.item(k).name) + ' ×' + num(UI.g().count(k)) + '</option>').join('') + '</select>' : '<p class="relation-muted">Hành trang chưa có lễ vật có thể tặng.</p>';
  const giftNote = key => !key ? '' : H.item(key)?.code === p.likes ? 'Món yêu thích · thiện cảm +' + gain + '.' : H.item(key)?.code === p.dislikes ? 'Món không thích · thiện cảm −5.' : 'Món này không tăng thiện cảm.';
  return '<div class="relation-actions">' + button('visit', 'Hỏi thăm · +' + DATA.RULES.visitGain) +
    (p.kind === 'town' ? btn('Trò chuyện', 'openNpcDialogue', 'data-id="' + esc(p.id) + '"', blocked, 'btn-outline') : '') +
    button('discuss', 'Thỉnh giáo · +' + (r.score >= 80 ? '2' : '1') + '% tu vi') + '</div>' +
    '<p class="relation-quota">Hỏi thăm ' + r.actions.visit.left + '/1 · Thỉnh giáo ' + r.actions.discuss.left + '/1 lượt hôm nay. Thỉnh giáo mở ở thiện cảm 55.</p>' +
    (p.likes ? '<div class="relation-gift"><label for="relationGift">Lễ vật · ' + r.actions.gift.left + '/3 lượt hôm nay</label><div>' + gift +
      btn('Tặng lễ', 'relationAct', 'data-id="' + esc(p.id) + '" data-kind="gift"', blocked || !idle || !r.actions.gift.available || !keys.length, 'btn-outline') +
      '</div><p id="relationGiftNote" class="relation-muted">' + esc(giftNote(view.gift)) + '</p></div>' : '') +
    (!idle ? '<p class="relation-notice">Hãy kết thúc bế quan hoặc giao chiến để gặp gỡ.</p>' : '');
}
function equipment(r) {
  const p = r.profile, set = H.npcEquipment(UI.s(), p.id);
  if (!set) return '<section class="relation-equipment-unknown"><h3>Trang bị</h3><p class="relation-muted">Gặp nhân vật để biết những pháp bảo họ mang theo.</p></section>';
  const labels = { HP: 'Sinh lực', ATK: 'Công kích', DEF: 'Phòng thủ', SPD: 'Tốc độ' };
  const icon = piece => {
    const v = root.HU_ASSETS.itemImg(H.item(piece.icon));
    return '<img src="' + esc(v.src) + '"' + (v.style ? ' style="' + esc(v.style) + '"' : '') + ' alt="" width="48" height="48" loading="lazy" decoding="async">';
  };
  const old = root.document.querySelector('.npc-loadout');
  const previous = old?.dataset.npc === p.id && old?.dataset.owner === identity() ? old : null;
  const openSlots = new Set(Array.from(previous?.querySelectorAll('details[open]') || []).map(e => e.dataset.slot));
  const stats = values => Object.entries(values).filter(([, value]) => value > 0).map(([key, value]) =>
    '<div><dt>' + labels[key] + '</dt><dd>+' + (key === 'SPD' ? value.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) : num(value)) + '</dd></div>').join('');
  return '<details class="npc-loadout" data-npc="' + esc(p.id) + '" data-owner="' + esc(identity()) + '"' + (previous?.open ? ' open' : '') + '>' +
    '<summary><span class="npc-loadout-heading"><b>' + (r.absent ? 'Trang bị lần gặp cuối' : 'Trang bị') +
    '</b><small>' + esc(set.name) + ' · ' + set.pieces.length + '/4 món</small></span><span class="npc-loadout-thumbs" aria-hidden="true">' +
    set.pieces.map(icon).join('') + '</span><span class="npc-loadout-chevron" aria-hidden="true"></span></summary>' +
    '<div class="npc-loadout-content"><p class="npc-loadout-intro">' + esc(set.summary) + '</p><p class="npc-loadout-meta">' + esc(set.style) + ' · ' + esc(set.rankLabel) + '</p>' +
    (set.note ? '<p class="npc-loadout-note">' + esc(set.note) + '</p>' : '') +
    '<div class="npc-gear-grid">' + set.pieces.map(piece => '<details class="npc-gear-piece" data-slot="' + piece.slot + '"' + (openSlots.has(piece.slot) ? ' open' : '') + '>' +
      '<summary>' + icon(piece) + '<span><small>' + H.NPC_EQUIPMENT.SLOTS.find(s => s.id === piece.slot).label + '</small><b>' + esc(piece.name) +
      '</b><em>' + esc(piece.qualityLabel) + '</em></span><span class="npc-loadout-chevron" aria-hidden="true"></span></summary>' +
      '<div class="npc-gear-description"><p>' + esc(piece.lore) + '</p><dl>' + stats(piece.stats) + '</dl></div></details>').join('') + '</div>' +
    '<div class="npc-set-bonuses"><h4>Hiệu quả bộ</h4>' + set.bonuses.map(b => '<p class="' + (b.active ? 'is-active' : '') + '"><b>' + b.count + ' món</b><span>' +
      Object.entries(b.stats).map(([key, value]) => labels[key] + ' +' + Math.round(value * 100) + '%').join(' · ') + '</span><small>' + (b.active ? 'Đang có hiệu lực' : 'Chưa đủ bộ') + '</small></p>').join('') + '</div>' +
    '<div class="npc-gear-total"><h4>Chỉ số từ cả bộ</h4><dl>' + stats(set.bonus) + '</dl><p>Đã tính hiệu quả bộ. Chạm từng món để xem chỉ số và lai lịch.</p></div></div></details>';
}
function detail() {
  const r = info(view.selected), p = r.profile, s = UI.s();
  const perks = p.kind === 'town' ? 'Thiện cảm giúp mở trò chuyện, việc riêng và giảm giá mua/học, tối đa 30%.' : 'Thiện cảm được tính cùng lựa chọn trong truyện và mở việc riêng của nhân vật.';
  return '<section id="relationDetail" class="relation-detail" tabindex="-1" aria-label="Hồ sơ ' + esc(p.name) + '">' +
    '<button type="button" class="relation-back text-btn" data-act="relationBack">‹ Danh sách nhân vật</button>' +
    '<header class="relation-profile">' + portrait(p, 'is-large') + '<div><span class="relation-place">' + esc(p.place) + '</span><h2>' + esc(p.name) + '</h2>' +
    '<p>' + esc(p.title) + '</p><span class="relation-level is-' + tone(r) + '">' + esc(r.label) + '</span></div>' +
    '<button type="button" class="relation-pin" data-act="relationPin" data-id="' + esc(p.id) + '" aria-pressed="' + r.pinned + '"' + (view.busy ? ' disabled' : '') + '>' +
    (r.pinned ? 'Đang theo dõi' : 'Theo dõi') + '</button></header>' +
    (r.known ? '<div class="relation-progress"><label for="relationScore">Thiện cảm <b>' + r.score + '/100</b></label>' +
      '<meter id="relationScore" min="0" max="100" value="' + Math.max(0, r.score) + '" aria-valuetext="' + r.score + ' thiện cảm · ' + esc(r.label) + '">' + r.score + '/100</meter><p>' +
      (r.grievance ? 'Việc cũ chưa được bỏ qua. Lễ vật không thể xóa ký ức này.' : r.next ? 'Còn ' + (r.next.at - r.score) + ' để trở thành ' + r.next.name.toLocaleLowerCase('vi') + '.' : 'Đã đạt mức thân thiết cao nhất.') + '</p></div>' : '') +
    (r.reason ? '<p class="relation-notice' + (r.grievance || r.absent ? ' is-grudge' : '') + '">' + esc(r.reason) + '</p>' : '') +
    (r.known ? '<p class="relation-bio">' + esc(p.bio) + '</p>' : '<p class="relation-bio">' + esc(p.kind === 'town' ? p.bio : 'Hồ sơ và chuyện riêng sẽ được ghi lại sau lần gặp đầu.') + '</p>') +
    (view.error ? '<p class="relation-error" role="alert">' + esc(view.error) + '</p>' : '') +
    '<div aria-busy="' + !!view.busy + '">' + actions(r) + '</div>' +
    (r.known && !r.absent ? '<p class="relation-benefit">' + perks + '</p>' : '') +
    (r.known && p.kind === 'town' ? trade(p) : '') +
    equipment(r) + (!r.absent ? quests(r) : '') + memories(r) +
    '<p class="relation-reset">Lượt gặp gỡ đổi lúc 0 giờ Việt Nam. Quan hệ được lưu theo đạo thân.</p></section>';
}
function trade(p) {
  const n = H.DESIGN.npc[p.id], x = H.item(n.offer);
  if (!x || !['bán đồ', 'luyện đan thuê', 'dạy công pháp', 'dạy bí tịch'].includes(n['vai trò'])) return '';
  const price = UI.g().npcPrice(p.id), teaches = n['vai trò'].startsWith('dạy');
  return '<div class="relation-trade">' + row('Ưu đãi', '−' + Math.round(UI.g().npcDiscount(p.id) * 100) + '%') +
    btn((teaches ? 'Học ' : 'Mua ') + esc(x.name) + ' · ' + moneyHTML(price), 'npcOffer', 'data-id="' + esc(p.id) + '"',
      !!view.busy || x.tier > UI.s().realm + 1 || UI.s().stone < price, 'btn-outline') + '</div>';
}
function characters() {
  ensure();
  const rs = all(), known = rs.filter(r => r.known).length;
  return '<div class="relations-page' + (view.mobileDetail ? ' shows-detail' : '') + '"><header class="relation-heading"><div><span class="eyebrow">Nhân duyên trên tiên lộ</span>' +
    '<h2>Người từng gặp, chuyện còn nhớ</h2><p>' + known + '/' + rs.length + ' người đã gặp · ' + rs.filter(r => r.known && r.score >= 55 && !r.grievance).length + ' người tín nhiệm.</p></div></header>' +
    '<div class="relation-layout"><aside class="relation-roster" aria-label="Danh sách quan hệ"><label class="relation-search" for="relationSearch">Tìm nhân vật' +
    '<input id="relationSearch" type="search" value="' + esc(view.query) + '" placeholder="Tên hoặc nơi gặp" maxlength="80"></label>' +
    '<div class="relation-filters" aria-label="Lọc quan hệ">' + FILTERS.map(([id, label]) => '<button type="button" data-act="relationFilter" data-filter="' + id + '" aria-pressed="' + (view.filter === id) + '">' + label + '</button>').join('') +
    '</div><div class="relation-list">' + list() + '</div></aside>' + detail() + '</div></div>';
}
function redraw(focus = '', scrollTop = null) {
  if (UI.windows?.has('relations')) {
    UI.windows.render('relations');
    if (scrollTop !== null) {
      const body = root.document.querySelector('.win[data-window="relations"] .win-body');
      if (body) body.scrollTop = scrollTop;
    }
    if (focus) root.document.getElementById(focus)?.focus({ preventScroll: true });
  }
}
const signature = () => {
  const s = UI.s();
  // Khi đang nhập hoặc chọn lễ, không dựng lại hồ sơ vì nhịp tu luyện nền.
  return [identity(), view.filter, view.selected, view.mobileDetail, view.busy, view.error, DATA.dayOf(now()), s.realm, s.stage, s.zone,
    JSON.stringify(s.relations), JSON.stringify(s.npcAffinities), JSON.stringify(s.npcQuests), JSON.stringify(s.chain), JSON.stringify(s.story),
    JSON.stringify(s.bag), s.equipment.join(','), s.stone, s.demon?.known, s.demon?.active, s.sect?.id,
    !!s.retreat?.active, !!s.exploration?.active, !!s.dungeon?.active, !!s.dungeon?.run, s.auto, s.qi >= UI.g().need()].join('|');
};
UI.register({
  id: 'relations', label: 'Quan hệ', icon: '♡', eyebrow: 'Nhân duyên', tabs: TABS,
  render: tab => '<div class="relations-shell">' + tabs(TABS, tab) +
    (tab === 'online' ? UI.contacts.render() : tab === 'partner' ? UI.contacts.partner() : characters()) + '</div>',
  mount: tab => { if (tab === 'online') UI.contacts.mount(); else if (tab === 'partner' && UI.g().featureOpen('social')) void UI.multiplayer.mount('partner'); },
  signature: tab => tab === 'online' ? UI.screens.more.signature('online') : tab === 'partner' ? UI.screens.more.signature('partner') : signature()
});
UI.relations = { open(id) { ensure(); if (Object.hasOwn(DATA.profiles, id)) { view.selected = id; view.mobileDetail = true; view.gift = ''; view.error = ''; } UI.go('relations:characters'); redraw('relationDetail', 0); } };
UI.action('relationSelect', (_, d) => { ensure(); if (!Object.hasOwn(DATA.profiles, d.id)) return UI.KEEP; view.selected = d.id; view.mobileDetail = true; view.error = ''; view.gift = ''; redraw('relationDetail', 0); return UI.KEEP; });
UI.action('relationBack', () => { view.mobileDetail = false; redraw('relationSearch', 0); return UI.KEEP; });
UI.action('relationFilter', (_, d) => { if (!FILTERS.some(([id]) => id === d.filter)) return UI.KEEP; view.filter = d.filter; redraw(); return UI.KEEP; });
UI.action('relationPin', async (_, d) => {
  ensure(); if (view.busy || !Object.hasOwn(DATA.profiles, d.id)) return UI.KEEP;
  const owner = identity(); view.busy = 'pin'; view.error = ''; redraw();
  try { await UI.command('relationPin', { id: d.id, pinned: !info(d.id).pinned }); }
  catch (e) { if (owner === identity()) view.error = e.message; }
  finally { if (owner === identity()) { view.busy = ''; redraw(); } }
  return UI.KEEP;
});
UI.action('relationAct', async (_, d) => {
  ensure(); if (view.busy || !Object.hasOwn(DATA.profiles, d.id)) return UI.KEEP;
  const owner = identity(), target = d.id, action = d.kind;
  const payload = { id: target, action, ...(action === 'gift' ? { code: view.gift } : {}) };
  view.busy = action; view.error = ''; redraw();
  try {
    const result = await UI.command('relationInteract', payload);
    if (owner !== identity()) return UI.KEEP;
    view.busy = ''; redraw();
    const p = DATA.profiles[target];
    if (UI.current === 'relations' && (UI.tabState.relations || 'characters') === 'characters' && view.selected === target)
      UI.dialogue.openScene({ id: 'relation-' + target, title: actionNames[action] + ' · ' + p.name, place: p.place,
        scene: { bg: result.bg, lines: result.lines.map(l => ({ ...l, face: p.face.replace('media/assets/characters/', '') })) },
        onEnd: () => { if (owner === identity()) redraw(); } });
    UI.toast((result.change ? 'Thiện cảm ' + (result.change > 0 ? '+' : '') + result.change + '. ' : '') +
      (result.gain ? 'Tu vi +' + num(result.gain) + '. ' : '') + result.level + '.', { type: 'success', title: actionNames[action] });
  } catch (e) { if (owner === identity()) { view.error = e.message; UI.toast(e.message); } }
  finally { if (owner === identity()) { view.busy = ''; redraw(); } }
  return UI.KEEP;
});
UI.action('relationQuest', (_, d) => {
  const q = H.QUEST_CHAIN.QUESTS[d.id];
  if (q) UI.questBoard.open(q.loc);
  return UI.KEEP;
});
root.document.addEventListener('input', event => {
  if (event.target.id !== 'relationSearch') return;
  view.query = event.target.value.slice(0, 80);
  const host = root.document.querySelector('.relation-list'); if (host) host.innerHTML = list();
});
root.document.addEventListener('change', event => {
  if (event.target.id !== 'relationGift') return;
  const p = DATA.profiles[view.selected], key = event.target.value;
  if (!giftKeys(p).includes(key)) return;
  view.gift = key;
  const note = root.document.getElementById('relationGiftNote');
  if (note) note.textContent = H.item(key).code === p.likes ? 'Món yêu thích · thiện cảm +' + Math.floor(DATA.RULES.giftGain * (1 + H.PAVILION.bonus(UI.s().pavilion?.tuongMao))) + '.' :
    H.item(key).code === p.dislikes ? 'Món không thích · thiện cảm −5.' : 'Món này không tăng thiện cảm.';
});
export {};
