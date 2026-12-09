import UI from './core.js';
/* HƯ GIỚI · GỢI Ý VẬT PHẨM
 * Tách từ shell.js: tooltip khi rê chuột/focus vào ô vật phẩm.
 * Cài UI.itemTip = { showItemTip, hideItemTip }, UI.hideItemTip, UI.tipInside. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;
  const L = root.HU_LABELS;
  const { $, esc, clamp, num, moneyHTML } = UI.kit;
  const tipInside = el => !!tipCell && el.contains(tipCell);

  /* ======================================================================
     GỢI Ý VẬT PHẨM
     ====================================================================== */
  let tipCell = null, hideTimer = null, pinned = false, contentObserver = null;

  function cancelTipHide() {
    if (hideTimer !== null) root.clearTimeout(hideTimer);
    hideTimer = null;
  }

  function scheduleTipHide() {
    cancelTipHide();
    if (pinned) return;
    hideTimer = root.setTimeout(() => {
      hideTimer = null;
      if (tipCell?.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) return;
      hideItemTip();
    }, 140);
  }

  function hideItemTip({ focus = false } = {}) {
    cancelTipHide();
    contentObserver?.disconnect();
    contentObserver = null;
    const tip = $('itemTip');
    const previous = tipCell;
    if (tipCell) {
      tipCell.removeAttribute('aria-describedby');
      tipCell.setAttribute('aria-expanded', 'false');
      tipCell = null;
    }
    pinned = false;
    if (!tip) return;
    tip.hidden = true;
    tip.setAttribute('aria-hidden', 'true');
    tip.setAttribute('role', 'tooltip');
    tip.removeAttribute('aria-label');
    tip.removeAttribute('tabindex');
    tip.classList?.remove('manual-tip');
    if (focus && previous?.isConnected) previous.focus({ preventScroll: true });
  }

  function showItemTip(cell) {
    if (pinned) return;
    const key = cell?.dataset?.select, tip = $('itemTip');
    const x = key ? H.item(key) : null;
    if (!tip || !x) return;
    cancelTipHide();
    const g = UI.g();
    const count = g.count(key);
    const rankLabel = UI.kit.rankLabelOf(x), qualityLabel = UI.kit.qualityLabelOf(x);
    const rankHtml = L ? L.span(rankLabel, 'rank', rankLabel, { variant: 'badge' }) : esc(rankLabel);
    const qualityHtml = L ? L.span(qualityLabel, 'quality', qualityLabel, { variant: 'badge' }) : esc(qualityLabel);
    const needRealm = Number.isInteger(x.useReq?.realmMin) ? x.useReq.realmMin : x.tier;
    const requiredRealm = (UI.realmName || (r => H.realmName(r, UI.s().path)))(needRealm) || '—';
    const price = moneyHTML(g.salePrice ? g.salePrice(key) : F.shop_sell_price(g.price(key)));
    const v = A.itemImg(x);
    const classification = H.itemClassification(x);
    const category = H.ITEM_CATEGORIES.find(c => c.id === classification?.category)?.label || x.category || '—';
    const paths = classification?.paths.length ? classification.paths.map(p => H.PATHS[p]?.name || ({ dan: 'Đan tu', ma: 'Nhập Ma' }[p]) || p).join(' · ') : 'Dùng chung';
    tip.innerHTML = `<div class="item-tip-head"><img src="${esc(v.src)}"${v.style ? ` style="${esc(v.style)}"` : ''} alt="" decoding="async"><div><b>${esc(x.name)}</b><small>${esc(category)}</small></div><span class="item-tip-badges">${rankHtml}${qualityHtml}</span></div>` +
      UI.kit.itemEffects(x, { compact: true }) +
      `<dl class="item-tip-meta"><div><dt>Cảnh giới yêu cầu</dt><dd>${esc(requiredRealm)}</dd></div><div><dt>Đang có</dt><dd>×${num(count)}</dd></div><div><dt>Giá bán</dt><dd>${price}</dd></div></dl>` +
      (classification ? '<p class="item-tip-classification">' + esc(paths) + '<span>Nguồn nhận: ' + esc(classification.sources.join(' · ')) + '</span></p>' : '') +
      '<p class="item-tip-hint">Chọn vật phẩm để xem chi tiết</p>';
    tip.hidden = false;
    tip.setAttribute('aria-hidden', 'false');
    tip.scrollTop = 0;
    if (tipCell && tipCell !== cell) tipCell.removeAttribute('aria-describedby');
    tipCell = cell;
    cell.setAttribute('aria-describedby', 'itemTip');
    positionTip(cell, tip);
  }

  function positionTip(cell, tip) {
    const r = cell.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    const VW = root.innerWidth || 1280, VH = root.innerHeight || 800;
    let left = r.right + 10, top = r.top + r.height / 2 - th / 2;
    if (left + tw > VW - 8) left = r.left - tw - 10;
    if (left < 8) left = clamp(r.left + r.width / 2 - tw / 2, 8, VW - tw - 8);
    top = clamp(top, 8, VH - th - 8);
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  /* Nội dung tương tác mở bằng click: giữ nguyên cho tới khi người chơi đóng. */
  function showContentTip(cell, { html, label }) {
    const tip = $('itemTip');
    if (!tip || !cell) return;
    hideItemTip();
    tipCell = cell;
    pinned = true;
    tip.innerHTML = `<div class="manual-tip-toolbar"><strong>${esc(label)}</strong><button type="button" class="manual-tip-close" data-act="itemTipClose" aria-label="Đóng thông tin công pháp">×</button></div>${html}`;
    tip.classList.add('manual-tip');
    tip.setAttribute('role', 'dialog');
    tip.setAttribute('aria-label', label);
    tip.setAttribute('tabindex', '-1');
    tip.setAttribute('aria-hidden', 'false');
    cell.setAttribute('aria-expanded', 'true');
    tip.hidden = false;
    tip.scrollTop = 0;
    positionTip(cell, tip);
    if (root.ResizeObserver) {
      contentObserver = new root.ResizeObserver(() => {
        if (pinned && tipCell === cell && !tip.hidden) positionTip(cell, tip);
      });
      contentObserver.observe(tip);
    }
    tip.focus({ preventScroll: true });
  }

  UI.action('itemTipClose', () => { hideItemTip({ focus: true }); return UI.KEEP; });

  /* Độ kiếp đài: xem client/ui/tribulation-page.js (nạp ngay sau tệp này, gắn UI.tribulation). */

  UI.itemTip = { showItemTip, showContentTip, hideItemTip, scheduleTipHide, cancelTipHide, isPinned: () => pinned };
  Object.assign(UI, { hideItemTip, tipInside });
export {};
