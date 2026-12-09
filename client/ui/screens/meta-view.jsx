/* HƯ GIỚI · THIÊN MỆNH (giao diện Preact)
 * Hai tab Thiên mệnh / Thành tựu dựng bằng component. Markup (class, data-act, data-id) giữ đúng như bản chuỗi
 * để CSS và trình xử lý ủy quyền (openStory) hoạt động nguyên trạng. Chuỗi HTML từ kit (nhãn, tiền, biểu tượng) đi qua <Raw>. */
import { render } from 'preact';

const Raw = ({ html, tag: Tag = 'span', ...rest }) => <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
const Row = ({ label, children }) => <div class="stat-line"><span>{label}</span><b>{children}</b></div>;
const Card = ({ title, eyebrow, children }) => (
  <section class="card">
    <header class="card-head"><div>{eyebrow && <span class="eyebrow">{eyebrow}</span>}{title && <h3>{title}</h3>}</div></header>
    {children}
  </section>
);

function Destiny({ items }) {
  return (
    <div class="screen-grid">
      {items.map(d => (
        <Card key={d.key} title={<Raw html={d.nameHtml} />} eyebrow={d.current ? 'Đang dùng' : 'Khởi nguyên'}>
          <div class="meta-upgrade-head">
            <span class="meta-upgrade-icon"><Raw html={d.iconHtml} /></span>
            <div>
              <Row label="Hiệu ứng">{d.desc}</Row>
              <Row label="Mua tại">Quầy Khởi Nguyên · <Raw html={d.priceHtml} /></Row>
              <Row label="Trạng thái">{d.current ? 'Dấu ấn hiện tại' : 'Chưa nhận'}</Row>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Achievements({ unlocked, total, items, onIcon }) {
  return (
    <>
      <p class="screen-lead">Thành tựu gắn với đạo thân hiện tại, không cấp điểm tích lũy. Đã đạt {unlocked}/{total}.</p>
      <div class="meta-ach-grid">
        {items.map(a => (
          <article class={'meta-ach ' + (a.at ? 'on' : 'locked')}>
            <span class="meta-ach-icon"><Raw html={a.iconHtml} /></span>
            <div><b>{a.name}</b><p>{a.desc}</p>{a.at ? <small>Đã đạt · {new Date(a.at).toLocaleDateString('vi-VN')}</small> : null}</div>
          </article>
        ))}
      </div>
    </>
  );
}

export function mountMeta(container, { tab, ...data }) {
  const View = { destiny: Destiny, achievements: Achievements }[tab] || Destiny;
  render(<View {...data} />, container);
}
