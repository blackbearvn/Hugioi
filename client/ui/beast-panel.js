import UI from './core.js';

/* Linh khế dùng chung trạng thái với engine, không tự tính giá hoặc phát thưởng. */
const root = typeof window !== 'undefined' ? window : globalThis;
const H = root.HU_GAME, D = H.BEASTS, A = root.HU_ASSETS;
const { esc, num, pct, moneyHTML, btn, empty } = UI.kit;
let view = { owner: '', selected: '', filter: 'all', error: '', busy: false };
function ensure() {
  const owner = UI.session.playerId || UI.s().name + ':' + UI.s().createdAt;
  if (view.owner !== owner) view = { owner, selected: UI.s().beasts?.active || 'ngoc_tho', filter: 'all', error: '', busy: false };
}
const info = id => UI.g().beastInfo(id);
const picture = (b, cls = '', lazy = true) => `<img class="beast-art ${cls}" src="${esc(A.beastIcon(b.icon))}" alt="" aria-hidden="true" width="128" height="128" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
const bonusValue = (key, value) => ['crit', 'dodge'].includes(key)
  ? (value * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' điểm %' : pct(value);
const effectText = b => Object.entries(b.bonuses).map(([key, value]) => D.BONUS_NAMES[key] + ' +' + bonusValue(key, value)).join(' · ');

function detail(b) {
  const active = UI.g().activeBeast();
  const label = b.active ? 'Đang xuất chiến' : b.owned ? 'Đã kết linh khế' : b.free ? 'Cơ duyên đầu tiên' : 'Chưa kết linh khế';
  const effects = Object.entries(b.bonuses).map(([key, value]) => `<div><span>${esc(D.BONUS_NAMES[key])}</span><b>+${esc(bonusValue(key, value))}</b>${b.owned && b.level < b.cap ? `<small>Cấp sau +${esc(bonusValue(key, b.nextBonuses[key]))}</small>` : ''}</div>`).join('');
  const action = b.owned
    ? (b.active ? btn('Về nghỉ', 'beastRecall', '', view.busy || !!b.deployReason, 'btn-outline')
      : btn('Xuất chiến', 'beastDeploy', `data-id="${b.id}"`, view.busy || !!b.deployReason)) +
      btn(b.level >= D.MAX_LEVEL ? 'Đã viên mãn' : 'Dưỡng thành · cấp ' + (b.level + 1), 'beastTrain', `data-id="${b.id}"`, view.busy || !b.canTrain, 'btn-outline')
    : btn(b.free ? 'Kết linh khế miễn phí' : 'Kết linh khế', 'beastTame', `data-id="${b.id}"`, view.busy || !b.canTame);
  const reason = b.owned ? b.deployReason || b.trainReason : b.tameReason;
  return `<section class="beast-profile" aria-labelledby="beastName" data-tier="${b.tier}">
    <div class="beast-illustration">${picture(b, '', false)}<span>${esc(label)}</span></div>
    <div class="beast-profile-copy"><div class="beast-tags"><span>${esc(D.TIERS[b.tier])}</span><span>Hệ ${esc(b.element)}</span>${b.owned ? `<span>Cấp ${b.level}/${D.MAX_LEVEL}</span>` : ''}</div>
      <h3 id="beastName" tabindex="-1">${esc(b.name)}</h3><p class="beast-lore">${esc(b.description)}</p>
      <p class="beast-talent"><span>Thiên phú</span> ${esc(b.talent)}</p>
      <div class="beast-bonuses" aria-label="${b.owned ? 'Trợ lực hiện tại' : 'Trợ lực ở cấp 1'}">${effects}</div>
      ${b.owned ? `<p class="beast-cost">Giới hạn hiện tại: cấp ${b.cap}${b.trainCost !== null && b.level < b.cap ? ' · Dưỡng thành ' + moneyHTML(b.trainCost) : ''}</p>`
        : `<p class="beast-cost">${b.free ? 'Chọn một trong ba linh thú khởi đầu để nhận miễn phí.' : 'Linh khế: ' + moneyHTML(b.cost)} · Yêu cầu ${esc(H.realmName(b.realm, UI.s().path))}</p>`}
      <div class="beast-actions">${action}</div>
      ${reason ? `<p class="beast-reason" role="note">${esc(reason)}</p>` : ''}
      ${!b.active && active ? `<p class="beast-replacement">Đang đồng hành: ${esc(active.name)}. Xuất chiến sẽ thay linh thú hiện tại.</p>` : ''}
      ${view.error ? `<p class="beast-error" role="alert">${esc(view.error)}</p>` : ''}
    </div></section>`;
}

function render() {
  ensure();
  const all = D.ALL.map(b => info(b.id)), owned = all.filter(b => b.owned), active = UI.g().activeBeast();
  const available = all.filter(b => UI.s().realm >= b.realm && !b.owned);
  const shown = view.filter === 'owned' ? owned : view.filter === 'available' ? available : all;
  const selected = info(view.selected) || all[0];
  return `<div class="beast-panel"><header class="beast-heading"><div><span class="eyebrow gold">Linh khế</span><h2>Đồng hành trên tiên lộ</h2><p>Một linh thú xuất chiến, một mối linh khế cùng tu.</p></div><span class="beast-count"><b>${owned.length}</b> / ${D.ALL.length}<small>đã kết linh khế</small></span></header>
    <div class="beast-active-note">${active ? picture(active, 'mini') + `<span>Đang đồng hành <b>${esc(active.name)}</b><small>${esc(effectText(active))}</small></span>` : '<span>Chưa có linh thú xuất chiến.<small>Chọn Ngọc Thố, Bạch Hồ hoặc Tiên Hạc để nhận linh khế đầu tiên.</small></span>'}</div>
    ${detail(selected)}
    <div class="beast-collection-head"><h3>Linh thú đồ giám</h3><div class="beast-filters" role="group" aria-label="Lọc linh thú">${[
      ['all', 'Tất cả', all.length], ['owned', 'Đã kết khế', owned.length], ['available', 'Đủ cảnh giới', available.length]
    ].map(([id, name, count]) => `<button type="button" data-act="beastFilter" data-filter="${id}" aria-pressed="${view.filter === id}">${name} <span>${count}</span></button>`).join('')}</div></div>
    <div class="beast-grid" aria-label="Danh sách linh thú">${shown.map(b => {
      const locked = UI.s().realm < b.realm;
      return `<button type="button" class="beast-tile${b.active ? ' is-active' : ''}${locked ? ' is-locked' : ''}" data-act="beastSelect" data-id="${b.id}" data-tier="${b.tier}" aria-pressed="${view.selected === b.id}" aria-controls="beastName" aria-label="${esc(b.name)} · ${b.active ? 'đang xuất chiến' : b.owned ? 'cấp ' + b.level : locked ? 'cần ' + esc(H.realmName(b.realm, UI.s().path)) : b.free ? 'linh khế đầu tiên miễn phí' : 'chưa kết khế'}">
        ${picture(b)}<b>${esc(b.name)}</b><small>${b.active ? 'Xuất chiến · cấp ' + b.level : b.owned ? 'Đã kết khế · cấp ' + b.level : locked ? esc(H.realmName(b.realm, UI.s().path)) : b.free ? 'Miễn phí lần đầu' : 'Chưa kết khế'}</small></button>`;
    }).join('') || empty('Chưa có linh thú trong nhóm này.')}</div>
    <p class="beast-footnote">Chỉ linh thú đang xuất chiến mới trợ lực. Mỗi cấp dưỡng thành tăng hiệu lực thiên phú; đạt cảnh giới mới sẽ mở thêm cấp. Linh khế không thể thay đổi khi đang giao chiến, lịch luyện, bế quan hoặc nhận ủy thác.</p></div>`;
}
UI.beasts = { render, signature: () => JSON.stringify([UI.s().beasts, UI.s().stone, UI.s().auto, UI.s().exploration?.active?.id, !!UI.s().dungeon?.run, !!UI.s().sect?.mission, !!UI.s().retreat?.active]) };
UI.action('beastSelect', (el, d) => {
  ensure();
  if (!Object.hasOwn(D.BY_ID, d.id)) return UI.KEEP;
  view.selected = d.id; view.error = '';
  UI.refresh();
  const heading = document.getElementById('beastName');
  heading?.focus({ preventScroll: true });
  heading?.closest('.beast-profile')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  return UI.KEEP;
});
UI.action('beastFilter', (el, d) => {
  ensure();
  if (['all', 'owned', 'available'].includes(d.filter)) view.filter = d.filter;
});
for (const [action, command] of [['beastTame', 'tameBeast'], ['beastTrain', 'trainBeast'], ['beastDeploy', 'deployBeast'], ['beastRecall', 'recallBeast']]) {
  UI.action(action, async (el, d) => {
    ensure();
    if (view.busy) return UI.KEEP;
    view.busy = true; view.error = '';
    if (el) el.disabled = true;
    try {
      const result = await UI.command(command, command === 'recallBeast' ? {} : { id: d.id });
      UI.toast(command === 'trainBeast' ? result.name + ' đạt cấp ' + result.level + '.'
        : command === 'tameBeast' ? 'Đã kết linh khế với ' + result.name + '.'
          : command === 'deployBeast' ? result.name + ' đang đồng hành.' : result.name + ' đã về nghỉ.', { type: 'success', title: 'Linh thú' });
    } catch (error) { view.error = error.message || 'Chưa thể thay đổi linh khế. Hãy thử lại.'; }
    finally { view.busy = false; UI.refresh(); }
    return UI.KEEP;
  });
}
export default UI;
