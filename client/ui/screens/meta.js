/* Hư Giới — Thiên mệnh, thành tựu. Thiên Mệnh Các chỉ còn ở màn tạo nhân vật. */
import { mountMeta } from './meta-view.jsx';
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, UI = root.HU_UI, L = root.HU_LABELS;
  const { esc, tokenHTML, row, card, tabs } = UI.kit;
  const TABS = [
    { id: 'destiny', label: 'Thiên mệnh', icon: '✦' },
    { id: 'achievements', label: 'Thành tựu', icon: '✧' },
  ];

  function header() {
    const choice = H.META_UPGRADES[UI.s().destiny];
    return `<header class="screen-title"><h2>Thiên mệnh</h2></header>
      <p class="screen-lead">Dấu ấn Thiên Mệnh trợ lực cho đạo thân từ thuở nhập đạo. Mua tại Quầy Khởi Nguyên trước khi lập đạo thân; mỗi đạo thân chỉ nhận một dấu ấn và mang theo đến hết kiếp này.</p>
      ${choice ? card('Dấu ấn đã nhận', row('Dấu ấn', L ? L.span(choice.name, 'destiny', UI.s().destiny, { variant: 'name' }) : esc(choice.name)) + row('Hiệu ứng', esc(choice.desc)), { eyebrow: 'Khởi nguyên' }) : card('Chưa có Dấu ấn', '<p>Đạo thân này không mang Dấu ấn Thiên Mệnh.</p>', { eyebrow: 'Khởi nguyên' })}`;
  }

  /* Dữ liệu thuần cho từng tab; meta-view.jsx dựng giao diện. */
  function destiny() {
    const current = UI.s().destiny;
    return { items: Object.entries(H.META_UPGRADES).map(([key, d]) => {
      const product = Object.values(H.PAVILION.starter).find(item => item.destiny === key);
      return { key, current: key === current, desc: d.desc, iconHtml: UI.kit.icon(d.icon),
        nameHtml: L ? L.span(d.name, 'destiny', key, { variant: 'name' }) : esc(d.name),
        priceHtml: product ? tokenHTML(product.cost) : 'không bán' };
    }) };
  }
  function achievements() {
    const m = UI.s().meta;
    return { unlocked: Object.keys(m.achievements).length, total: H.META_ACHIEVEMENTS.length,
      items: H.META_ACHIEVEMENTS.map(a => { const at = m.achievements[a.id]; return { name: a.name, desc: a.desc, at, iconHtml: UI.kit.icon(at ? '✦' : '○') }; }) };
  }
  const body = { destiny, achievements };
  UI.register({
    id: 'meta', label: 'Thiên mệnh', icon: '✦', eyebrow: 'Thiên mệnh', tabs: TABS,
    render: tab => header() + tabs(TABS, tab) + '<div class="screen-body" id="metaMount"></div>',
    mount: tab => {
      const host = root.document.getElementById('metaMount');
      if (host) mountMeta(host, { tab: body[tab] ? tab : 'destiny', ...(body[tab] || destiny)() });
    },
    signature: () => {
      const s = UI.s();
      return [s.destiny, Object.keys(s.meta.achievements).length, s.realm, JSON.stringify(UI.session.pavilion)].join('|');
    }
  });
export {};
