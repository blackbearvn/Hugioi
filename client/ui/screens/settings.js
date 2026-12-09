import UI from '../core.js';
import { mountSettings } from './settings-view.jsx';
/* HƯ GIỚI · MÀN CÀI ĐẶT */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME;
  const { btn, esc, icon } = UI.kit;

  const TABS = [
    { id: 'season', label: 'Hiển thị', icon: '✿', detail: 'Cảnh sắc, chuyển động và hiệu ứng.' },
    { id: 'audio', label: 'Âm thanh', icon: '♪', detail: 'Nhạc nền, âm báo và thông báo.' },
    { id: 'guide', label: 'Hướng dẫn', icon: '?', detail: 'Cách chơi, phím tắt và mẹo tu hành.' },
    { id: 'account', label: 'Tài khoản', icon: '♙', detail: 'Phiên đăng nhập và nhân vật hiện tại.' },
    { id: 'legal', label: 'Pháp lý', icon: '§', detail: 'Quyền riêng tư và điều khoản sử dụng.' }
  ];
  const SEASONS = [
    ['spring', 'Xuân', '❀'],
    ['summer', 'Hạ', '☀'],
    ['autumn', 'Thu', '❦'],
    ['winter', 'Đông', '❄']
  ];
  const section = (title, content, cls = '') =>
    `<section class="settings-section ${cls}"><h3>${esc(title)}</h3>${content}</section>`;
  const help = (title, content) =>
    `<details class="settings-help"><summary>${esc(title)}</summary><div class="settings-help-content">${content}</div></details>`;

  function guide() {
    return `<div class="settings-sections settings-guide">
      <div class="settings-guide-start"><p>Linh Hồ tự dẫn ngươi tới từng nơi và giải thích bằng lời thoại nhỏ cạnh vị trí được chỉ. Chạm lời thoại để đi tiếp, chạm × để dành lại sau.</p><button type="button" class="btn btn-outline" data-act="tutorial">Đi cùng Linh Hồ</button></div>
      ${help('Con đường tu hành', `
        <p><b>1.</b> Ở <b>Tu luyện</b>, đạo thân tự rèn luyện, tích tu vi hoặc khí huyết theo đạo lộ khi game đang mở, hiển thị và có kết nối. Bồi dưỡng đạo cơ hoặc dùng đan dược để tiến cảnh nhanh hơn.</p>
        <p><b>2.</b> Công pháp khởi đầu theo đạo lộ đã được lĩnh ngộ và đặt vào ô vận hành. Vào <b>Nhân vật → Công pháp</b> để xem chiêu thức; khi có bí tịch mới, lĩnh ngộ trong <b>Hành trang</b>.</p>
        <p><b>3.</b> Mở <b>Lịch luyện</b>, chọn nơi muốn đến rồi bấm <b>Khởi hành</b>. Mỗi chuyến kéo dài mười phút; chọn cách ứng phó với yêu thú hoặc đạo hữu gặp dọc đường. Đồng hồ tạm dừng khi giao chiến. Chuyến đi kết thúc mới có thể đổi địa điểm; trong lúc đi, tu luyện và nghề phụ tạm dừng.</p>
        <p><b>4.</b> <b>Nghề phụ</b> gồm luyện đan, rèn pháp bảo, chế phù và trồng linh điền. Mẻ đan và cây trồng chỉ tiến triển khi game đang hiển thị và có kết nối; rời game sẽ tạm dừng. Pháp bảo và phù lục được chế tạo ngay khi đủ điều kiện.</p>
        <p><b>5.</b> Tiểu cảnh giới tự đột phá khi tu vi hoặc khí huyết đầy, kết quả ghi vào Nhật ký tu tiên. Đến tầng viên mãn, tích đủ căn cơ rồi bấm <b>Đột phá</b> để chuẩn bị vượt đại cảnh giới tại Độ kiếp đài.</p>
        <p><b>6.</b> <b>Tông môn → Bí cảnh</b>: hạ thủ lĩnh để nhận tiền tệ của đại giới, tu vi và vật phẩm. <b>Tông môn → Lịch luyện</b> là nơi tìm kỳ ngộ và tích điểm mượn sách.</p>
        <p><b>7.</b> Chọn tông môn, làm ủy thác để tích cống hiến và đổi bảo vật. Mở <b>Nhiệm vụ</b> để theo tuyến tân thủ.</p>
        <p>Linh Hồ xuất hiện cạnh vị trí được chỉ và tự dẫn tiếp sau khi giải thích. Chạm lời thoại để sang nơi kế tiếp, hoặc dấu × để dành lại sau.</p>`)}
      ${help('Tiền tệ theo đại giới', `
        ${H.F.CURRENCIES.map(coin => UI.kit.row(coin.world, esc(coin.name))).join('')}
        <p>Loại tiền theo đại giới của nhân vật. Khi lên đại giới mới, giá trị số dư được giữ nguyên và hiển thị theo loại tiền mới.</p>
        <p>Giá và số dư chỉ hiển thị số cùng biểu tượng tiền tệ. Rê chuột lên số tiền hoặc dùng trình đọc màn hình để biết tên tiền và số chính xác. Nhật ký vẫn có thể rút gọn số lớn theo vạn (10.000), ức (100.000.000), triệu, kinh…</p>
        <p>Thiên Tinh ở Thiên Mệnh Các là tài sản riêng của tài khoản.</p>`)}
      ${help('Phím tắt', `
        <div class="key-grid">
          <span><kbd>T</kbd> Tu luyện</span><span><kbd>L</kbd> Lịch luyện</span>
          <span><kbd>N</kbd> Nghề phụ</span><span><kbd>C</kbd> Nhân vật</span>
          <span><kbd>I</kbd> Hành trang</span><span><kbd>M</kbd> Thế giới</span>
          <span><kbd>1</kbd>–<kbd>4</kbd> Chiêu thức</span>
          <span><kbd>Esc</kbd> Đóng hộp thoại</span>
        </div>
        <p class="info-note">Phím chiêu thức dùng khi giao chiến trong Lịch luyện và Bí cảnh. Khi hộp thoại mở, các phím tắt điều hướng tạm khóa. Bấm Đột phá khi đủ tu vi để mở Độ kiếp đài.</p>
        <div class="action-group"><button class="btn btn-outline" data-go="character:bag">Hành trang</button><button class="btn btn-outline" data-go="world:quests">Nhiệm vụ</button></div>`)}
      ${help('Nhật ký và tiến trình qua các kiếp', `
        <p>• Mở <b>Truyền âm → Nhật ký</b> để xem ghi chép tu hành và thông báo gần đây.</p>
        <p>• Khi bắt đầu lại sau tử vong, vật phẩm và thành tựu của đạo thân cũ không được kế thừa; Thiên Tinh và nâng cấp Thiên Mệnh Các thuộc về tài khoản nên được giữ lại.</p>
        <p>• <b>Nhiệm vụ tông môn</b> chỉ tiếp tục tính thời gian khi bạn đang trong game và kết nối. Khi hoàn tất, hãy quay lại nhận cống hiến.</p>`)}
      ${help('Mẹo tu hành', `
        <p>• Bán yêu đan ở Lịch luyện hoặc Thế giới → Tàng Bảo Các để lấy tiền tệ của đại giới.</p>
        <p>• Đan cấp thấp vẫn dùng được nhưng hiệu quả giảm theo chênh lệch cảnh giới.</p>
        <p>• Pháp tu độ kiếp đại cảnh giới: hộ kiếp không đủ sẽ tọa hóa. Nếu vượt lôi kiếp nhưng phá cảnh bất thành, chỉ mất một phần tu vi và tích lũy may mắn cho lần sau. Thể tu có quy tắc rèn thân riêng tại Độ kiếp đài.</p>
        <p>• Tông môn mang lại tiền tệ định kỳ và chúc phúc +10% tốc độ hấp thụ linh khí.</p>
        <p>• Theo dõi <b>Thọ nguyên</b> trong Nhân vật. Đột phá đại cảnh giới giúp kéo dài tuổi thọ; thọ nguyên cạn sẽ khiến đạo thân tọa hóa.</p>`)}
    </div>`;
  }

  function legal() {
    return '<div class="settings-sections">' +
      section('Dữ liệu cá nhân', '<p>Tài khoản và tiến trình được lưu để bạn tiếp tục hành trình trên các thiết bị. Tìm hiểu thông tin được sử dụng, thời gian lưu giữ và cách yêu cầu nhận bản sao hoặc xóa dữ liệu của mình.</p><p><a href="client/legal/privacy.html" target="_blank" rel="noopener noreferrer">Đọc Chính sách quyền riêng tư</a></p>') +
      section('Điều khoản sử dụng', '<p>Hư Giới là dự án phi lợi nhuận, miễn phí, không có thanh toán trực tuyến. Vật phẩm trong game không có giá trị quy đổi ra tiền.</p><p><a href="client/legal/release.html" target="_blank" rel="noopener noreferrer">Đọc Điều khoản sử dụng</a></p>') +
      '</div>';
  }

  function account() {
    return '<div class="settings-sections">' + section('Phiên đăng nhập', '<p>Về menu chính để đăng xuất hoặc đổi tài khoản. Tiến trình đã được tự động lưu trên máy chủ.</p>' + btn('Về menu chính', 'accountLogout', '', false, 'btn-outline')) + section('Xóa tài khoản', '<p>Xóa vĩnh viễn tài khoản đăng nhập cùng toàn bộ nhân vật, tiến trình, vật phẩm, Thiên Tinh, nâng cấp Thiên Mệnh Các và tin nhắn đã gửi. Bạn sẽ được đăng xuất.</p><p>Thao tác này không thể hoàn tác.</p><button type="button" class="btn btn-danger" data-act="deleteAccount">Xóa tài khoản</button>', 'settings-danger') + '</div>';
  }
  UI.action('accountLogout', () => { root.document.getElementById('accountExit')?.click(); return UI.KEEP; });
  UI.action('deleteAccount', () => {
    const name = UI.kit.esc(UI.s().name);
    UI.modal('Xóa tài khoản?', '<p>Bạn sắp xóa vĩnh viễn tài khoản đăng nhập của <b>' + name + '</b> cùng toàn bộ tiến trình, vật phẩm, thứ hạng, tin nhắn, Thiên Tinh và nâng cấp Thiên Mệnh Các.</p><p>Bạn sẽ được đăng xuất. Thao tác này không thể hoàn tác.</p>', async () => {
      UI.store.ready = false;
      try { await UI.session.deleteAccount(); root.location.reload(); }
      catch (error) { UI.store.ready = true; throw Error('Chưa xác nhận được việc xóa. Hãy tải lại trang để kiểm tra trạng thái. ' + error.message); }
    }, 'Xóa vĩnh viễn', 'Xóa tài khoản', { type: 'danger', vfx: false });
    return UI.KEEP;
  });
  root.document.addEventListener('change', e => {
    const key = { sfxSetting: 'sfx', notifySetting: 'notify' }[e.target.id];
    if (key && UI.device) { UI.device.set(key, e.target.checked); if (e.target.checked) UI.sfx?.play(key === 'sfx' ? 'confirm' : 'notify'); }
  });
  const body = { guide, account, legal };
  let panelView = { tab: '', top: 0, open: [] };
  /* Phần khung và hai tab điều khiển do Preact dựng (settings-view.jsx); render() chỉ để chỗ, mount() dựng thật. */
  function render() { return '<div id="settingsMount" class="settings-mount"></div>'; }
  function mount(tab) {
    const host = root.document.getElementById('settingsMount');
    if (!host) return;
    const active = TABS.find(item => item.id === tab) || TABS[0];
    const st = UI.s().settings;
    const choose = id => {
      if (UI.tabState.settings !== id) { UI.tabState.settings = id; UI.refresh(); }
      root.document.getElementById('settings-tab-' + id)?.focus({ preventScroll: true });
    };
    mountSettings(host, {
      tabs: TABS.map(item => ({ ...item, inner: icon(item.icon) + '<span>' + esc(item.label) + '</span>' })),
      active: active.id, onChoose: choose,
      body: {
        html: body[active.id]?.() || '',
        st, seasons: SEASONS.map(([id, name]) => [id, name]), reduced: UI.isReduced(),
        tracks: (UI.audio && UI.audio.tracks) || [],
        volume: Number.isFinite(st.musicVolume) ? st.musicVolume : 40,
        sfx: UI.device?.get('sfx') !== false, notify: UI.device?.get('notify') !== false
      }
    });
    const nav = root.document.querySelector('.settings-nav');
    const panel = root.document.getElementById('settingsPanel');
    if (!nav || !panel) return;
    const details = [...panel.querySelectorAll('.settings-help')];
    if (panelView.tab === tab) {
      details.forEach((item, index) => { item.open = panelView.open.includes(index); });
      panel.scrollTop = panelView.top;
    }
    const remember = () => {
      if (!panel.isConnected) return;
      panelView = { tab, top: panel.scrollTop, open: details.flatMap((item, index) => item.open ? [index] : []) };
    };
    remember();
    panel.addEventListener('scroll', remember);
    panel.addEventListener('change', remember);
    panel.addEventListener('toggle', remember, true);
    if (tab === 'audio') UI.audio?.sync();
  }
  UI.register({
    id: 'settings', label: 'Cài đặt', icon: 'bieu_tuong_06', eyebrow: 'Thiết lập', nav: false, tabs: TABS,
    render, mount, bodyHtml: tab => body[tab]?.() || '',
    signature: () => ''
  });
export {};
