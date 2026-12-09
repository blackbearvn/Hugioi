/* HƯ GIỚI · MÀN CÀI ĐẶT (giao diện Preact)
 * Màn thử nghiệm cho stack mới: thanh tab và hai tab có điều khiển (Hiển thị, Âm thanh) là component;
 * các tab thuần văn bản (Hướng dẫn, Pháp lý, Tài khoản) vẫn nhận HTML dựng sẵn qua <Raw>.
 * DOM giữ nguyên id / class / data-* để các trình xử lý ủy quyền trong boot.js và audio.js tiếp tục hoạt động. */
import { render } from 'preact';

const Raw = ({ html, tag: Tag = 'div', ...rest }) => <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;

const Section = ({ title, children }) => <section class="settings-section"><h3>{title}</h3>{children}</section>;
const Row = ({ id, label, children }) => <div class="settings-row"><label for={id}>{label}</label>{children}</div>;
const Switch = ({ id, checked }) => <input type="checkbox" class="settings-switch" role="switch" id={id} checked={checked} />;
const Select = ({ id, value, options }) => (
  <select id={id} value={value}>{options.map(([v, label]) => <option value={v} selected={value === v}>{label}</option>)}</select>
);
const Help = ({ title, children }) => <details class="settings-help"><summary>{title}</summary><div class="settings-help-content">{children}</div></details>;

function SeasonTab({ st, seasons, reduced }) {
  return (
    <div class="settings-sections">
      <Section title="Cảnh sắc">
        <Row id="seasonSetting" label="Mùa">
          <Select id="seasonSetting" value={st.season} options={[['auto', 'Tự động'], ...seasons]} />
        </Row>
        <Row id="motionSetting" label="Chuyển động">
          <Select id="motionSetting" value={st.motionMode} options={[['auto', 'Theo thiết bị'], ['full', 'Đầy đủ'], ['reduced', 'Giảm chuyển động']]} />
        </Row>
      </Section>
      <Section title="Hiệu ứng">
        <Row id="seasonEffectsSetting" label="Lá rơi theo mùa"><Switch id="seasonEffectsSetting" checked={!!st.seasonEffects} /></Row>
        <Row id="cultivationEffectsSetting" label="Hào quang tu luyện"><Switch id="cultivationEffectsSetting" checked={!!st.cultivationEffects} /></Row>
        <Row id="combatEffectsSetting" label="Hiệu ứng giao chiến"><Switch id="combatEffectsSetting" checked={st.combatEffects !== false} /></Row>
        <p class="settings-note" id="motionStatus">{reduced
          ? 'Đang giảm chuyển động: lá, linh khí và cảnh giao chiến dùng hình tĩnh.'
          : 'Đang bật đầy đủ: lá rơi, linh khí và cảnh giao chiến có chuyển động.'}</p>
      </Section>
      <Help title="Tìm hiểu về cảnh sắc và chuyển động">
        <p>Mỗi mùa kéo dài 15 phút tu luyện: 7 phút 30 giây ban ngày, rồi 7 phút 30 giây ban đêm, kể cả tiến trình bế quan. Hạ Giới và Linh Giới đổi cảnh theo tứ thời; Tiên Giới giữ tiên cảnh trường tồn.</p>
        <p>Nếu thiết bị hoạt động chậm, hãy chọn <b>Giảm chuyển động</b>. Việc tu luyện và hoạt động nghề phụ vẫn tiếp tục bình thường.</p>
        <p>Tiến trình và cài đặt được lưu theo tài khoản. Đăng nhập cùng tài khoản trên thiết bị khác để tiếp tục hành trình.</p>
      </Help>
    </div>
  );
}

function AudioTab({ st, tracks, volume, sfx, notify }) {
  return (
    <div class="settings-sections">
      <Section title="Nhạc nền">
        <Row id="musicSetting" label="Phát nhạc nền"><Switch id="musicSetting" checked={st.music !== false} /></Row>
        <Row id="musicVolumeSetting" label={<>Âm lượng <output id="musicVolumeValue" for="musicVolumeSetting">{volume}%</output></>}>
          <input type="range" id="musicVolumeSetting" min="0" max="100" step="5" value={volume} />
        </Row>
        <Row id="musicTrackSetting" label="Bản nhạc">
          <Select id="musicTrackSetting" value={st.musicTrack || 'auto'} options={[['auto', 'Theo cảnh (mặc định)'], ...tracks.map(t => [t.id, t.title])]} />
        </Row>
        <p class="settings-note settings-now-playing">Đang phát <span id="musicNowPlaying">—</span></p>
      </Section>
      <Section title="Âm báo và thông báo">
        <Row id="sfxSetting" label="Tiếng chạm và chuông"><Switch id="sfxSetting" checked={sfx} /></Row>
        <Row id="notifySetting" label="Thông báo nổi"><Switch id="notifySetting" checked={notify} /></Row>
        <p class="settings-note">Lưu trên thiết bị này. Lỗi và cảnh báo quan trọng luôn được hiện.</p>
      </Section>
      <Help title="Cách phát nhạc">
        <p>Chọn một bản nhạc hoặc nghe lần lượt nhạc nền Hư Giới. Nhạc tự tạm dừng khi bạn chuyển sang thẻ trình duyệt hoặc ứng dụng khác.</p>
        <p>Trình duyệt chỉ cho phát nhạc sau khi bạn chạm hoặc bấm phím lần đầu trên trang.</p>
      </Help>
    </div>
  );
}

function Tabs({ tabs, active, onChoose }) {
  const onKeyDown = event => {
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation();
    const index = tabs.findIndex(item => item.id === active);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length;
    onChoose(tabs[next].id);
  };
  return (
    <div class="settings-nav" role="tablist" aria-label="Mục cài đặt" aria-orientation="vertical">
      {tabs.map(item => (
        <button type="button" role="tab" id={'settings-tab-' + item.id} class={'settings-tab' + (item.id === active ? ' active' : '')}
          data-tab={item.id} aria-selected={item.id === active} aria-controls="settingsPanel" tabIndex={item.id === active ? 0 : -1}
          onClick={event => { event.preventDefault(); event.stopPropagation(); onChoose(item.id); }} onKeyDown={onKeyDown}
          dangerouslySetInnerHTML={{ __html: item.inner }} />
      ))}
    </div>
  );
}

function Settings({ tabs, active, onChoose, body }) {
  const tab = tabs.find(item => item.id === active) || tabs[0];
  return (
    <div class="settings-layout">
      <aside class="settings-sidebar">
        <p class="settings-nav-title">Thiết lập</p>
        <Tabs tabs={tabs} active={tab.id} onChoose={onChoose} />
        <p class="settings-save-note">Thay đổi tự động lưu.</p>
      </aside>
      <section id="settingsPanel" class="settings-panel" role="tabpanel" aria-labelledby={'settings-tab-' + tab.id} tabIndex={0}>
        <header class="settings-heading"><h2>{tab.label}</h2><p>{tab.detail}</p></header>
        {tab.id === 'season' ? <SeasonTab {...body} />
          : tab.id === 'audio' ? <AudioTab {...body} />
          : <Raw class="settings-raw" html={body.html} />}
      </section>
    </div>
  );
}

export function mountSettings(container, props) {
  render(<Settings {...props} />, container);
}
