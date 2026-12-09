/* HƯ GIỚI · BẢNG NHIỆM VỤ (màn máy tính)
 * Cột phải gồm ô menu lưới 5 cột và bảng nhiệm vụ ba tab: cốt truyện, phụ, hằng ngày.
 * Chỉ đọc state; mở trang bằng UI.go. Các layout khác ẩn bảng này. */
(function (root) {
  'use strict';
  const H = root.HU_GAME, UI = root.HU_UI, F = H?.F;
  if (!H || !UI || !F) return;
  const { esc, num } = UI.kit;
  const TABS = [['side', 'Nhiệm vụ'], ['daily', 'Hằng ngày']];
  const MAX_ROWS = 6;
  const ENABLED = false; // Gỡ toàn bộ nhiệm vụ để trùng tu lại: bảng ẩn, không dựng DOM.
  let dock = null, tab = 'side', folded = false, lastSig = '', dailyAsked = '';
  try {
    const saved = root.localStorage.getItem('huQuestDockTab');
    if (TABS.some(t => t[0] === saved)) tab = saved;
    folded = root.localStorage.getItem('huQuestDockFolded') === '1';
  } catch { /* bỏ qua */ }

  const ready = row => row.cls === 'is-ready';

  function sideRows() {
    const s = UI.s(), g = UI.g(), rows = [];
    const novice = g.noviceQuestInfo?.();
    if (novice?.quest) rows.push({
      mark: novice.ready ? '!' : '○', cls: novice.ready ? 'is-ready' : '', title: novice.quest.name,
      sub: 'Tân thủ ' + (novice.index + 1) + '/' + H.NOVICE_QUESTS.length + ' · ' + novice.quest.goal,
      percent: novice.index / H.NOVICE_QUESTS.length * 100, go: 'quests'
    });
    for (const [id, name, max] of UI.data.QUESTS) {
      if (s.claimed.includes(id)) continue;
      const have = Math.min(max, s.progress[id] || 0), done = have >= max;
      rows.push({ mark: done ? '!' : '○', cls: done ? 'is-ready' : '', title: name, sub: num(have) + ' / ' + num(max), percent: have / max * 100, go: 'quests' });
    }
    return rows.sort((a, b) => ready(b) - ready(a));
  }

  function dailyRows() {
    const d = UI.session?.daily;
    if (!d) {
      const owner = UI.session?.accountId || '';
      if (owner && dailyAsked !== owner) { dailyAsked = owner; Promise.resolve(UI.session.loadDaily?.()).catch(() => {}); }
      return [{ mark: '…', cls: 'is-locked', title: 'Đang tải nhiệm vụ ngày', sub: 'Chờ đồng bộ tài khoản' }];
    }
    return d.quests.map(q => ({
      mark: q.claimed ? '✔' : q.ready ? '!' : '○', cls: q.claimed ? 'is-done' : q.ready ? 'is-ready' : '', title: q.name,
      sub: num(q.progress) + ' / ' + num(q.target) + ' ' + q.unit, percent: q.target ? q.progress / q.target * 100 : 0, go: q.go || 'quests'
    })).sort((a, b) => (a.cls === 'is-done') - (b.cls === 'is-done') || ready(b) - ready(a));
  }

  const BUILDERS = { side: sideRows, daily: dailyRows };

  function snapshot() {
    const all = {};
    for (const [id] of TABS) all[id] = BUILDERS[id]();
    return all;
  }

  function rowHTML(row) {
    const bar = Number.isFinite(row.percent) ? '<i class="qd-bar" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, row.percent)).toFixed(0) + '%"></i></i>' : '';
    const attrs = row.go ? ' data-qd-go="' + esc(row.go) + '"' : ' disabled';
    return '<li><button type="button" class="qd-row ' + (row.cls || '') + '"' + attrs + '><span class="qd-mark" aria-hidden="true">' + esc(row.mark) +
      '</span><span class="qd-text"><b>' + esc(row.title) + '</b><small>' + esc(row.sub || '') + '</small>' + bar + '</span></button></li>';
  }

  function render(all) {
    const tabs = TABS.map(([id, label]) => {
      const n = all[id].filter(ready).length;
      return '<button type="button" role="tab" class="qd-tab' + (id === tab ? ' on' : '') + '" aria-selected="' + (id === tab) + '" data-qd-tab="' + id + '">' +
        esc(label) + (n ? '<em>' + n + '</em>' : '') + '</button>';
    }).join('');
    const rows = all[tab].slice(0, MAX_ROWS);
    dock.classList.toggle('is-folded', folded);
    dock.innerHTML = '<div class="qd-head" role="tablist">' + tabs +
      '<button type="button" class="qd-fold" data-qd-fold aria-expanded="' + !folded + '" aria-label="' + (folded ? 'Mở bảng nhiệm vụ' : 'Thu gọn bảng nhiệm vụ') + '">' + (folded ? '▸' : '▾') + '</button></div>' +
      (folded ? '' : '<ul class="qd-list">' + (rows.length ? rows.map(rowHTML).join('') : '<li class="qd-empty">Chưa có nhiệm vụ trong nhóm này.</li>') + '</ul>');
  }

  function update() {
    if (!ENABLED) { if (dock) dock.hidden = true; return; }
    if (!dock || root.document.getElementById('game')?.dataset.layout !== 'wide') return;
    let all;
    try { if (!UI.s()?.created) { dock.hidden = true; return; } all = snapshot(); } catch { dock.hidden = true; return; }
    dock.hidden = false;
    const sig = tab + '|' + folded + '|' + JSON.stringify(all);
    if (sig === lastSig) return;
    lastSig = sig;
    render(all);
  }

  function remember(key, value) { try { root.localStorage.setItem(key, value); } catch { /* bỏ qua */ } }

  function mount() {
    const game = root.document.getElementById('game'), menu = root.document.getElementById('menu');
    if (!game || !menu || root.document.getElementById('questDock')) return;
    const rail = root.document.createElement('div');
    rail.id = 'rightRail';
    dock = root.document.createElement('aside');
    dock.id = 'questDock';
    dock.className = 'quest-dock';
    dock.setAttribute('aria-label', 'Nhiệm vụ');
    dock.hidden = true;
    menu.before(rail);
    rail.append(menu, dock);
    dock.addEventListener('click', event => {
      const t = event.target.closest('[data-qd-tab]'), f = event.target.closest('[data-qd-fold]'), r = event.target.closest('[data-qd-go]');
      if (t) { tab = t.dataset.qdTab; remember('huQuestDockTab', tab); }
      else if (f) { folded = !folded; remember('huQuestDockFolded', folded ? '1' : '0'); }
      else if (r) {
        UI.safe?.(() => UI.go(r.dataset.qdGo));
        return;
      }
      else return;
      lastSig = '';
      update();
    });
    root.setInterval(update, 1000);
    root.addEventListener('resize', () => { lastSig = ''; update(); });
    update();
  }

  UI.questDock = { update, mount };
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', mount); else mount();
})(typeof window !== 'undefined' ? window : globalThis);
export {};
