import UI from '../core.js';
/* HƯ GIỚI · MÀN NHÂN VẬT */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;
  const L = root.HU_LABELS;
  const { abs, $, esc, num, money, moneyHTML, pct, duration, row, btn, img, codeAttr, card, empty, tabs } = UI.kit;
  const { ELEMENTS } = UI.data;
  const { lists } = UI;
  const S = UI.statNames;
  const cultivationLabel = () => UI.pathCultivation?.label?.() || 'Tu luyện';

  const TABS = [
    { id: 'bag', label: 'Hành trang', icon: '◈' },
    { id: 'skills', label: 'Công pháp', icon: 'bieu_tuong_12' },
    { id: 'beasts', label: 'Linh thú', icon: '❖' },
    { id: 'talents', label: 'Thiên phú', icon: '☯' },
    { id: 'roots', label: 'Tu luyện', icon: '❋' }
  ];

  /* Nhãn linh căn dùng chung cho đầu màn, hành trang và kinh mạch.
     Dị linh căn lấy màu của hệ biến thể; Hỗn Độn giữ hiệu ứng đa sắc. */
  function rootLabel(type, sub, { variant = 'badge', upper = false } = {}) {
    const label = type ? H.rootLabel(type, sub) : 'Chưa đo linh căn';
    const text = upper ? label.toUpperCase() : label;
    if (!L) return esc(text);
    if (type === 'Dị' && H.DI_LINH_CAN[sub]) return L.span(text, 'element', sub, { variant });
    return type ? L.span(text, 'root', type, { variant }) : esc(text);
  }

  const baseBranchName = path => path === 'the' ? 'Chưa chọn nhánh' : 'Nho tu';
  const branchDefinition = s => {
    const branches = H.branchesFor(s.path);
    return Object.hasOwn(branches, s.branch) ? branches[s.branch] : null;
  };
  const pathLabel = s => (H.PATHS[s.path]?.name || s.path) + (['the', 'phap'].includes(s.path)
    ? ' · ' + (branchDefinition(s)?.name || baseBranchName(s.path)) : '');

  /* Ô chỉ số: nhãn nhỏ phía trên, giá trị lớn phía dưới.
     `key` tra màu nhãn trong HU_LABELS; không truyền key thì dùng màu chữ thường. */
  const tile = (label, value, cls = '', key = '') => {
    const name = key && L ? L.span(label, 'stat', key) : esc(label);
    return `<div class="stat-tile ${cls}"><span>${name}</span><b>${value}</b></div>`;
  };

  function acupointCard() {
    const s = UI.s(), g = UI.g();
    if (s.path !== 'the') return '';
    const cap = g.acupointCap(), used = Object.values(s.acupoints || {}).reduce((a, b) => a + b, 0);
    if (!cap) return card('Khiếu huyệt', '<p class="info-note">Khai Khiếu Cảnh mới bắt đầu mở 36 khiếu huyệt chính. Mỗi hướng tối đa 9 khiếu.</p>', { eyebrow: 'Thể tu' });
    const groupCap = g.acupointGroupCap();
    const rows = Object.entries(F.BODY.ACUPOINT_GROUPS).map(([k, v]) => {
      const n = s.acupoints?.[k] || 0, full = n >= groupCap, blocked = full || used >= cap;
      return row(v.name + ' · ' + n + '/' + groupCap, v.note + ' ' + btn('Khai mở', 'openAcupoint', 'data-group="' + k + '"', blocked, 'btn-outline'));
    }).join('');
    const note = cap > F.BODY.MAIN_ACUPOINTS
      ? 'Đã mở ' + used + '/' + cap + ' khiếu. 36 khiếu chính đã đủ; từ Vô Cấu, mỗi tiểu cảnh mở thêm 18 khiếu mở rộng, tối đa 108.'
      : 'Đã mở ' + used + '/' + cap + ' khiếu của tiến độ hiện tại. Mỗi tiểu cảnh giới Khai Khiếu mở thêm 12 khiếu; lên Ngọc Cốt mở đủ 36.';
    return card('Khiếu huyệt', rows + '<p class="info-note">' + note + '</p>', { eyebrow: 'Thể tu' });
  }

  /* Đổi nhánh trong đạo lộ gốc; nhánh và dạng dùng chung giá và hồi chiêu. */
  function branchCooldownMs() {
    return Math.max(0, UI.g().branchSwitchReadyAt() - UI.session.serverNow());
  }

  function branchCard() {
    const s = UI.s(), g = UI.g();
    if (!['the', 'phap'].includes(s.path)) return '';
    const branches = H.branchesFor(s.path), path = H.PATHS[s.path];
    const cost = g.branchSwitchCost(), cooldown = branchCooldownMs();
    const can = s.realm >= 1 && !cooldown && s.stone >= cost;
    const current = branchDefinition(s);
    const effect = current?.desc || path.desc;
    const note = s.realm < 1
      ? 'Phải đạt ' + H.realmName(1, s.path) + ' mới đủ căn cơ đổi nhánh.'
      : cooldown ? 'Còn ' + duration(Math.ceil(cooldown / 60000) * 60) + ' mới có thể đổi nhánh tiếp.'
        : 'Sau mỗi lần đổi nhánh, phải chờ 24 giờ để đổi tiếp.';
    const choices = (s.path === 'the' ? Object.entries(branches) : [['', { name: baseBranchName(s.path) }], ...Object.entries(branches)])
      .filter(([key]) => key !== (s.branch || ''));
    return card('Nhánh tu', row('Hiện tại', esc(current?.name || baseBranchName(s.path))) +
      (current?.style ? row('Phong cách', esc(current.style)) : '') + row('Hiệu lực', esc(effect)) +
      row('Chi phí mỗi lần', moneyHTML(cost)) +
      '<p class="info-note">' + (s.path === 'the'
        ? 'Các nhánh cùng tu luyện khí huyết, rèn thân, khai khiếu và cùng bồi dưỡng Linh Cốt của Thể tu.'
        : 'Các nhánh cùng tích lũy tu vi, chịu ảnh hưởng linh căn và dùng chung hệ cảnh giới Pháp tu.') + '</p>' +
      '<p class="info-note">' + note + '</p>' +
      '<div class="branch-actions">' + choices.map(([key, def]) =>
        btn('Chuyển sang ' + esc(def.name), 'switchBranch', 'data-branch="' + esc(key) + '"', !can, 'btn-outline')).join('') + '</div>',
      { eyebrow: path.name, cls: 'branch-card' });
  }

  /* Ma đạo V1: chỉ mở khi đủ điều kiện, giữ nguyên đạo lộ gốc. */
  function demonCard() {
    const s = UI.s(), g = UI.g(), d = s.demon || {};
    if (d.active) {
      const k = g.demonSkill();
      return card('Ma đạo · ' + esc(H.DEMON.origins[d.origin]?.name || 'Nhập Ma'),
        row('Đạo lộ gốc', esc(pathLabel(s))) +
        row('Ma kỹ', esc(k?.name || 'Không có')) +
        row('Tâm Ma', num(s.tamMa) + '/' + H.TAM_MA_MAX + ' · dùng Ma kỹ +' + (k?.tamMa || 0)) +
        '<p class="info-note">Ma kỹ dùng được trong giao chiến, tiêu ' + UI.resourceLabels(s.path).mp.toLowerCase() + ' và có hồi chiêu. Dùng trước mặt người khác sẽ lộ ma khí; đạo lộ và công pháp cũ không mất.</p>', { eyebrow: 'Nhập Ma', cls: 'sheet-demon' });
    }
    const origin = g.demonOrigin();
    const need = H.DEMON.threshold;
    return card('Ma đạo',
      '<p>Nhập Ma giữ nguyên đạo lộ gốc và nhánh tu, thêm một Ma kỹ và để lại nhân quả.</p>' +
      (origin
        ? row('Nguồn hiện có', esc(H.DEMON.origins[origin].name)) + '<p class="info-note">' + esc(H.DEMON.origins[origin].desc) + '</p>' +
          btn('Nhập Ma · ' + esc(H.DEMON.origins[origin].name), 'demonEnter', 'data-origin="' + origin + '"', false, 'btn-danger')
        : '<p class="info-note">Tâm Ma đạt ' + need + ' sẽ mở lối nhập Ma. Khi căn cơ tương đương Kết Đan, có thể lĩnh ngộ Ma công tàn quyển. Hiện Tâm Ma: ' + num(s.tamMa) + '/' + H.TAM_MA_MAX + '.</p>'),
      { eyebrow: 'Tâm Ma' });
  }

  function karmaCard() {
    const s = UI.s(), log = s.karma?.log || [];
    if (!log.length) return '';
    return card('Nhân quả', log.slice(-4).reverse().map(e => row(esc(e.key === 'chuyen_nhanh_the' ? 'Đổi nhánh Thể tu' : e.key), esc(e.text || e.choice))).join('') +
      '<p class="info-note">Những việc đã qua để lại dấu nhân quả riêng.</p>', { eyebrow: 'Dấu đã qua' });
  }

  function stats() {
    const s = UI.s(), g = UI.g(), st = g.stats();
    const statNames = { ...S, hp: s.path === 'the' ? 'Khí huyết tối đa' : S.hp, mp: s.path === 'the' ? 'Chiến ý tối đa' : S.mp };
    const descriptions = { ...UI.statDescriptions,
      hp: s.path === 'the' ? 'Lượng khí huyết tối đa của thể tu; cạn khí huyết khi giao chiến có thể dẫn đến tọa hóa.' : UI.statDescriptions.hp,
      mp: s.path === 'the' ? 'Chiến ý tối đa dùng để thi triển công pháp và chiêu thức.' : UI.statDescriptions.mp
    };
    const glossary = Object.entries(statNames).map(([key, label]) =>
      '<div class="stat-definition"><dt>' + esc(label) + '</dt><dd>' + esc(descriptions[key] || '') + '</dd></div>'
    ).join('');
    const pillCap = .25 * F.realm_exp_total(s.realm);
    return `<div class="char-sheet"><div class="sheet-main">
      ${acupointCard()}
      ${card('Tu luyện', `<div class="stat-tiles tiles-4">${tile(S.qiRate, num(g.rate()) + '<small>/giây</small>', '', 'qiRate')}${tile('Tu vi từ đan', num(s.pillRealmExp) + '<small>/ ' + num(pillCap) + '</small>')}${tile('Đan đã dùng', s.pillUses + '<small>viên · tầng này</small>')}${tile('Tâm ma', num(s.tamMa || 0) + '<small>/ ' + (H.TAM_MA_MAX || 100) + ' · đột phá −' + Math.min(15, (s.tamMa || 0) * (H.TAM_MA_BREAK_PENALTY || .0015) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%</small>', s.tamMa >= 50 ? 'tile-warn' : '')}</div>`, { eyebrow: 'Đạo cảnh', cls: 'sheet-cultivate' })}
      ${card('Giải nghĩa chỉ số', `<details class="stat-glossary"><summary>Xem ý nghĩa các chỉ số</summary><dl>${glossary}</dl></details>`, { eyebrow: 'Đạo thể', cls: 'sheet-glossary' })}
    </div></div>`;
  }

  /* Tab Thiên phú: điểm khởi nguyên của nhân vật và tác dụng hiện tại của từng điểm. */
  function talents() {
    const s = UI.s(), max = H.TALENT_MAX;
    const values = H.TALENT_INFO.map(t => Math.max(0, Math.min(max, Number(s.talent?.[t.key]) || 0)));
    const point = (i, radius) => {
      const angle = -Math.PI / 2 + i * Math.PI * 2 / H.TALENT_INFO.length;
      return [180 + Math.cos(angle) * radius, 165 + Math.sin(angle) * radius].map(n => Number(n.toFixed(2)));
    };
    const polygon = radius => H.TALENT_INFO.map((_, i) => point(i, radius).join(',')).join(' ');
    const rings = [.25, .5, .75, 1].map(n => `<polygon points="${polygon(112 * n)}"/>`).join('');
    const axes = H.TALENT_INFO.map((t, i) => {
      const [x, y] = point(i, 112), [tx, ty] = point(i, 145);
      return `<line x1="180" y1="165" x2="${x}" y2="${y}"/><text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle">${esc(t.name)}</text>`;
    }).join('');
    const dots = values.map((v, i) => { const [cx, cy] = point(i, 112 * v / max); return `<circle cx="${cx}" cy="${cy}" r="4"/>`; }).join('');
    const list = H.TALENT_INFO.map((t, i) => {
      const v = values[i];
      const name = L ? L.span(t.name, 'talent', t.key) : esc(t.name);
      return `<li class="talent-chip"><div class="talent-emblem" aria-hidden="true">${UI.kit.icon?.(t.icon) || '✦'}</div><div class="talent-copy"><b>${name}</b><small>${esc(t.effect(v))}</small><div class="talent-pips" aria-hidden="true">${Array.from({ length: max }, (_, n) => `<i${n < v ? ' class="is-filled"' : ''}></i>`).join('')}</div></div><span class="talent-score">${v}<small> / ${max}</small></span></li>`;
    }).join('');
    return `<section class="talent-sanctum" aria-labelledby="talentTitle"><header class="character-section-heading"><div><span class="eyebrow gold">Căn cơ đạo thân</span><h2 id="talentTitle">Thiên phú khởi nguyên</h2><p>Năm mạch thiên tư, một con đường tu đạo.</p></div><span class="character-counter"><b>${values.reduce((a, b) => a + b, 0)}</b><small>điểm khởi nguyên</small></span></header><div class="talent-layout"><figure class="talent-constellation"><svg viewBox="0 0 360 330" role="img" aria-label="Biểu đồ năm thiên phú, mỗi trục tối đa ${max} điểm"><g class="talent-radar-grid">${rings}${axes}</g><polygon class="talent-radar-value" points="${values.map((v, i) => point(i, 112 * v / max).join(',')).join(' ')}"/><g class="talent-radar-dots">${dots}</g></svg><figcaption><span>Thiên tư bản mệnh</span><small>Điểm phân bổ khi tạo đạo thân</small></figcaption></figure><ul class="talent-list">${list}</ul></div></section>`;
  }

  const MANUAL_SCHOOLS = [
    { id: 'ngoai', label: 'Ngoại tu' },
    { id: 'noi', label: 'Nội tu' },
    { id: 'nghe', label: 'Bí tịch' }
  ];
  const manualSchool = () => MANUAL_SCHOOLS.some(x => x.id === UI.view.manualSchool) ? UI.view.manualSchool : 'ngoai';

  function skills() {
    const s = UI.s(), school = manualSchool(), room = H.MANUALS.slots(s.realm);
    const portrait = A.classArt?.('body', s.gender, A.branchOf?.(s)) || A.heroSrc(s.gender, s.zone, 'dung_yen', 0, s.path);
    let equipped = 0;
    const slots = MANUAL_SCHOOLS.filter(x => x.id !== 'nghe').map(({ id, label }) => {
      const active = s.activeManuals.filter(key => key in s.learned && H.MANUALS.school(H.item(key)) === id);
      const cells = Array.from({ length: room[id] }, (_, i) => {
        const key = active[i], x = key && H.item(key);
        if (x) {
          equipped++;
          return `<button type="button" class="manual-equipped-slot is-active" data-manual-slot="${id}:${i}" data-act="manualTip" data-select="${esc(key)}" aria-haspopup="dialog" aria-controls="itemTip" aria-expanded="false" aria-label="${label} ${i + 1}: ${esc(x.name)} · Đang vận hành">${img(key)}</button>`;
        }
        return `<button type="button" class="manual-equipped-slot is-empty" data-manual-slot="${id}:${i}" data-act="manualSchool" data-school="${id}" aria-label="Ô ${label} ${i + 1} trống · Chọn công pháp"><span aria-hidden="true">＋</span></button>`;
      }).join('');
      return `<div class="manual-equipped-group" role="group" aria-label="Ô ${label}"><span class="manual-equipped-label">${label}</span>${cells}</div>`;
    }).join('');
    const navigation = MANUAL_SCHOOLS.map(({ id, label }) => `<button type="button" id="manual-tab-${id}" role="tab" aria-selected="${id === school}" aria-controls="manual-panel" tabindex="${id === school ? 0 : -1}" data-act="manualSchool" data-school="${id}">${label}</button>`).join('');
    const keys = Object.keys(s.learned).filter(key => H.item(key)?.kind === 'BT' && H.MANUALS.school(H.item(key)) === school);
    const books = keys.map(key => {
      const x = H.item(key), on = s.activeManuals.includes(key);
      const state = on ? 'Đang vận hành' : school === 'nghe' ? 'Đã học bí tịch nghề' : 'Chưa vận hành';
      return `<button type="button" class="manual-book${on ? ' is-active' : ''}" data-act="manualTip" data-select="${esc(key)}" aria-haspopup="dialog" aria-controls="itemTip" aria-expanded="false" aria-label="${esc(x.name)} · ${esc(F.SUBPHAM[x.sub])} phẩm · ${state}">${img(key)}</button>`;
    }).join('');
    return `<div class="inventory-scene-layout manual-layout"><div class="inventory-hero-column"><section class="gear-stage manual-equipment" aria-label="Trang bị công pháp"><div class="gear-stage-heading"><div><span class="eyebrow gold">Trang bị</span><h3>Công pháp</h3></div><small class="manual-equipped-count">${equipped} / ${room.ngoai + room.noi} ô</small></div><div class="gear-halo"></div><div class="gear-platform"></div><img class="gear-hero" src="${portrait}" alt="Đạo thân của ${esc(s.name)}"><div class="manual-equipped-slots">${slots}</div><p class="gear-stage-hint">Chạm ô để xem hoặc chọn công pháp</p></section></div><div class="inventory-side"><section class="inventory-pouch manual-library card" aria-label="Thư khố công pháp"><header class="card-head"><div><span class="eyebrow gold">Thư khố</span><h3>Sách công pháp</h3></div><small>${keys.length} quyển</small></header><div class="manual-school-tabs" role="tablist" aria-label="Hệ công pháp">${navigation}</div><section id="manual-panel" class="manual-school" role="tabpanel" aria-labelledby="manual-tab-${school}" data-school="${school}" tabindex="0"><div class="manual-grid">${books || '<div class="manual-empty">' + empty('Chưa lĩnh ngộ sách nào thuộc hệ này.') + '</div>'}</div></section></section></div></div>`;
  }

  UI.action('manualSchool', (el, d) => {
    if (!MANUAL_SCHOOLS.some(x => x.id === d.school)) return UI.KEEP;
    UI.view.manualSchool = d.school;
    UI.refresh();
    return UI.KEEP;
  });
  UI.action('manualTip', (el, d) => {
    const s = UI.s(), key = d.select, x = H.item(key);
    if (!x || x.kind !== 'BT' || !(key in s.learned)) return UI.KEEP;
    const school = H.MANUALS.school(x), on = s.activeManuals.includes(key);
    const mastery = Math.max(0, Math.min(1, Number(s.learned[key]) || 0));
    const state = school === 'nghe' ? '<span class="gold">Đã học bí tịch nghề</span>' : btn(on ? 'Dừng vận hành' : 'Vận hành', 'activate', codeAttr(key));
    const study = school !== 'nghe' && !UI.g().studyBookReason(key)
      ? '<p class="info-note">' + (mastery >= 1 ? 'Đã thuần thục 100%. Có thể thỉnh giáo cao nhân để nhận truyền dạy Ngộ Tính.'
        : 'Tham ngộ còn khoảng ' + duration(UI.g().studyInfo(key).seconds) + ' để đạt 100%; tu vi/khí huyết còn 25%.') + '</p>' +
        btn('Bế quan tham ngộ', 'retreatStudy', codeAttr(key), false, 'btn-outline') : '';
    const html = `<header class="manual-tip-head"><p>${esc(x.realm)} · ${esc(F.SUBPHAM[x.sub])} phẩm${on ? ' · Đang vận hành' : ''}</p></header><p class="manual-tip-description">${esc(H.MANUALS.describe(x))}</p><div class="manual-tip-mastery"><p>Thuần thục <b>${pct(mastery)}</b></p><div class="manual-mastery-bar" role="progressbar" aria-label="Thuần thục ${esc(x.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(mastery * 100)}"><i style="width:${mastery * 100}%"></i></div></div>${UI.manualSkills?.render(key, { cast: school === 'ngoai' && on }) || ''}<div class="manual-tip-actions">${state}${study}</div>`;
    UI.itemTip.showContentTip(el, { label: x.name, html });
    return UI.KEEP;
  });
  document.addEventListener('keydown', event => {
    const tab = event.target.closest?.('.manual-school-tabs [role="tab"]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = MANUAL_SCHOOLS.findIndex(x => x.id === tab.dataset.school);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowRight' ? 1 : -1) + 3) % 3;
    UI.view.manualSchool = MANUAL_SCHOOLS[next].id;
    UI.refresh();
    document.querySelector('#manual-tab-' + MANUAL_SCHOOLS[next].id)?.focus();
  });

  function roots() {
    const rootDetails = UI.adventure?.roots?.() || '<p class="info-note">Linh căn và ngũ hành được xác định tại Vấn Linh Đài.</p>';
    /* Tab Tu luyện chỉ còn cảnh bồi dưỡng theo đạo lộ (giữ Hình thái) và tra cứu căn cơ; thẻ Tu luyện và Giải nghĩa chỉ số đã bỏ. */
    return (UI.pathCultivation?.render?.() || '<p class="info-note">Pháp môn riêng sẽ hiện khi đã định đạo lộ.</p>') +
      '<details class="root-reference"><summary>Căn cơ linh căn · tra cứu ngũ hành</summary>' + rootDetails + '</details>';
  }

  /* ---------- Cửa sổ nổi: trang bị, công pháp, chi tiết vật phẩm ---------- */
  const popup = (title, eyebrow, body, opts = {}) => UI.modal(title, `<div class="pop">${body}</div>`, null, 'Đóng', eyebrow, { vfx: false, ...opts });
  const qualityOf = x => F.SUBPHAM[x.sub];
  const popCell = (key, from, note = '') => {
    const x = H.item(key), q = qualityOf(x), qClass = L ? ' ' + L.keyClass('quality', q) : '';
    return `<button type="button" class="pop-item inventory-cell${qClass}" data-select="${esc(key)}" data-popup="1" data-from="${from}" data-sub="${x.sub}" aria-label="${esc(x.name)} · ${q} phẩm${note ? ' · ' + esc(note) : ''}">${img(key)}<span class="pop-name">${UI.kit.itemName(x)}</span>${note ? `<span class="pop-note">${esc(note)}</span>` : ''}</button>`;
  };

  function itemDetail(key, back) {
    const s = UI.s(), g = UI.g(), x = H.item(key);
    const resources = UI.resourceLabels(s.path);
    if (!x) return empty('Vật phẩm không còn tồn tại.');
    const equipped = s.equipment.includes(key), learned = key in s.learned, active = s.activeManuals.includes(key);
    const usable = ['PILL', 'TAL', 'GFT', 'CAT', 'FERT', 'SEED'].includes(x.kind) || (x.kind === 'HERB' && x.design?.['cách dùng']?.includes('ăn trực tiếp'));
    let primary = '';
    if (x.kind === 'EQ') primary = btn(equipped ? 'Tháo' : 'Trang bị', 'equip', codeAttr(key), false, equipped ? 'btn-outline' : 'btn-gold');
    else if (x.kind === 'BT') primary = learned ? (H.MANUALS.school(x) === 'nghe' ? '<span class="gold">Đã học bí tịch nghề</span>' : btn(active ? 'Dừng vận hành' : 'Vận hành', 'activate', codeAttr(key))) : btn('Lĩnh ngộ', 'learn', codeAttr(key));
    else primary = btn(usable ? 'Sử dụng' : 'Công dụng', usable ? 'consume' : 'info', codeAttr(key));
    const count = g.count(key);
    const sell = count > 0 ? btn('Bán 1', 'sell', codeAttr(key), equipped && count <= 1, 'btn-outline') : '';
    const back_ = back ? `<button type="button" class="btn btn-outline" data-act="${back}">‹ Quay lại</button>` : '';
    const d = x.design;
    const needRealm = Number.isInteger(x.useReq?.realmMin) ? x.useReq.realmMin : x.tier;
    const requiredRealm = (UI.realmName || (r => H.realmName(r, UI.s().path)))(needRealm);
    const condition = UI.kit.useCondition ? UI.kit.useCondition(x) : (x.kind === 'QITEM' ? 'Giữ đủ sáu loại mảnh để hợp nhất đạo ấn' : 'Không có điều kiện đặc biệt');
    const sellPrice = count > 0 ? (g.salePrice ? g.salePrice(key) : F.shop_sell_price(g.price(key))) : 0;
    const facts = [
      ['Cảnh giới yêu cầu', requiredRealm || '—'],
      count ? ['Số lượng', '×' + num(count)] : null,
      learned ? ['Thuần thục', pct(s.learned[key])] : null,
      sellPrice ? ['Giá bán', moneyHTML(sellPrice), true] : null,
      x.age ? ['Tuổi dược liệu', x.age] : null
    ].filter(Boolean);
    const notes = [['Điều kiện', condition]];
    if (x.kind === 'EQ' && d?.group === 'pháp bảo' && !equipped) {
      const pb = k => { const it = H.item(k), dd = it?.design; if (!dd || dd.group !== 'pháp bảo') return null; const sc = 2 ** (it.sub - H.BY_ID[it.code].sub);
        return { name: it.name, hp: dd['hp cộng'] * sc, mp: dd['mp cộng'] * sc, atk: dd['atk cộng'] * sc, def: dd['def cộng'] * sc }; };
      const power = v => v.atk + v.def + (v.hp + v.mp) / 10;
      const mine = pb(key), worn = s.equipment.map(pb).filter(Boolean).sort((a, b) => power(a) - power(b));
      if (mine && s.equipment.length < 4) notes.push(['So sánh', 'Còn ô trống: có thể trang bị ngay mà không cần tháo món nào.']);
      else if (mine && worn.length) {
        const w = worn[0], diff = [[resources.hp, 'hp'], [resources.mp, 'mp'], ['Công kích', 'atk'], ['Phòng thủ', 'def']].map(([label, k]) => [label, Math.round(mine[k] - w[k])]).filter(([, v]) => v);
        facts.push(['So với ' + w.name + ' (yếu nhất đang mặc)', diff.length ? diff.map(([label, v]) => `<span class="delta ${v > 0 ? 'up' : 'down'}">${esc(label)} ${v > 0 ? '+' : '−'}${num(Math.abs(v))}</span>`).join(' ') : 'Tương đương', true]);
        notes.push(['So sánh', 'Đã đủ bốn ô pháp bảo: hãy tháo ' + w.name + ' trước để thay bằng món này.']);
      }
    }
    const classification = H.itemClassification(x);
    if (classification) {
      const group = H.ITEM_GROUPS.find(v => v.id === classification.group)?.label;
      const category = H.ITEM_CATEGORIES.find(v => v.id === classification.category)?.label;
      facts.push(['Nhóm công dụng', [group, category].filter(Boolean).join(' · ')]);
      notes.push(['Đạo lộ gợi ý', classification.paths.length
        ? classification.paths.map(p => H.PATHS[p]?.name || ({ dan: 'Đan tu', ma: 'Nhập Ma' }[p]) || p).join(' · ') + '. Gợi ý không thay đổi điều kiện sử dụng.' : 'Dùng chung cho mọi đạo lộ.']);
      notes.push(['Nguồn nhận', classification.sources.join(' · ')]);
    }
    if (x.kind === 'PILL' && x.effect === 'TU_VI') notes.push(['Lưu ý', 'Càng dùng nhiều đan tăng tu vi trong cùng một tầng, hiệu quả càng giảm. Mỗi đại cảnh giới có giới hạn tu vi nhận từ đan.']);
    return UI.kit.itemSheet(x, {
      facts, notes,
      actions: back_ + primary + sell
    });
  }

  function gearWindow() {
    const s = UI.s(), g = UI.g();
    const worn = Array.from({ length: 4 }, (_, i) => {
      const key = s.equipment[i];
      return key ? `<div class="pop-worn">${popCell(key, 'gearOpen', 'Đang mặc')}<button type="button" class="btn btn-outline pop-unequip" data-act="equip" ${codeAttr(key)} aria-label="Tháo ${esc(H.item(key).name)}">Tháo</button></div>` : `<div class="pop-item pop-empty" aria-label="Ô pháp bảo ${i + 1} trống"><span>＋</span><span class="pop-name">Ô ${i + 1}</span></div>`;
    }).join('');
    const spare = Object.keys(s.bag).map(H.item).filter(x => x && x.kind === 'EQ' && g.count(x.key) > (s.equipment.includes(x.key) ? 1 : 0))
      .sort((a, b) => a.tier - b.tier || a.code.localeCompare(b.code) || a.sub - b.sub)
      .map(x => popCell(x.key, 'gearOpen', '×' + (g.count(x.key) - (s.equipment.includes(x.key) ? 1 : 0)))).join('');
    popup('Pháp bảo', 'Đạo thân', `<h4 class="pop-title">Đang trang bị <span class="title-count">${s.equipment.length}/4</span></h4><div class="pop-grid">${worn}</div>
      <h4 class="pop-title">Trong túi trữ vật</h4><div class="pop-grid">${spare || empty('Không còn pháp bảo nào trong túi.')}</div>`);
  }

  function manualWindow() {
    const s = UI.s(), room = H.MANUALS.slots(s.realm);
    const keys = Object.keys(s.learned).filter(k => H.item(k));
    const part = (sc, title) => {
      const mine = keys.filter(k => H.MANUALS.school(H.item(k)) === sc);
      const used = s.activeManuals.filter(k => H.MANUALS.school(H.item(k)) === sc).length;
      const count = sc === 'nghe' ? mine.length + ' sách' : `đang vận ${used}/${room[sc]}`;
      const cells = mine.map(k => popCell(k, 'manualOpen', (s.activeManuals.includes(k) ? 'Đang vận · ' : '') + pct(s.learned[k]))).join('');
      return `<h4 class="pop-title">${title} <span class="title-count">${count}</span></h4><div class="pop-grid">${cells || empty('Chưa có.')}</div>`;
    };
    popup('Công pháp', 'Truyền thừa', keys.length ? part('ngoai', 'Ngoại tu · chủ động') + part('noi', 'Nội tu · bị động') + part('nghe', 'Bí tịch nghề')
      : `<div class="pop-grid">${empty('Chưa lĩnh ngộ công pháp nào. Mở một bí tịch trong Hành trang để lĩnh ngộ.')}</div>`);
  }

  function bagOrder() {
    const player = UI.session?.playerId;
    if (!player) return [];
    if (UI.view.bagOrderPlayer !== player) {
      UI.view.bagOrderPlayer = player;
      try { const saved = JSON.parse(root.localStorage?.getItem('hugioi.bag-order.' + player) || '[]'); UI.view.bagOrder = Array.isArray(saved) ? saved.filter(x => typeof x === 'string').slice(0, 1000) : []; }
      catch { UI.view.bagOrder = []; }
    }
    return UI.view.bagOrder || [];
  }

  const bagFilters = () => UI.view.bagFilters || (UI.view.bagFilters = { group: '', category: '', path: '' });
  const bagFilterCount = () => { const f = bagFilters(); return (f.category ? 1 : 0) + (f.path ? 1 : 0); };
  /* Bảng lọc phụ chỉ mở khi bấm "Lọc": hai ô chọn, chú thích độ hiếm và nút xóa lọc. */
  function bagControls() {
    if (!UI.view.bagFilterOpen) return '';
    const filter = bagFilters();
    const select = (id, label, rows) => '<label for="bagFilter' + id + '">' + label + '<select id="bagFilter' + id + '" data-bag-filter="' + id + '">' +
      [{ id: '', label: 'Tất cả' }, ...rows].map(v => '<option value="' + esc(v.id) + '"' + (filter[id] === v.id ? ' selected' : '') + '>' + esc(v.label) + '</option>').join('') + '</select></label>';
    const paths = ['the', 'phap'].map(id => ({ id, label: H.PATHS[id].name }));
    return '<div class="bag-filter-panel"><div class="bag-filters">' +
      select('category', 'Công dụng', H.ITEM_CATEGORIES.filter(c => !filter.group || c.group === filter.group)) +
      select('path', 'Đạo lộ gợi ý', [...paths, { id: 'kiem', label: 'Kiếm tu (nhánh Pháp)' }, { id: 'dan', label: 'Đan tu (nhánh Pháp)' }, { id: 'ma', label: 'Nhập Ma' }]) + '</div>' +
      '<p class="info-note bag-filter-note">Đạo lộ là gợi ý; vật phẩm dùng chung luôn xuất hiện khi lọc.</p>' +
      '<p class="rarity-legend">' + F.SUBPHAM.map(q => L ? L.span(q, 'quality', q) : esc(q)).join('') + '</p>' +
      '<button type="button" class="btn btn-outline bag-filter-reset" data-bag-reset' + (bagFilterCount() ? '' : ' disabled') + '>Xóa lọc</button></div>';
  }

  /* Nội dung cửa sổ thuộc tính: nhãn bên trái, ô giá trị bên phải. */
  function attrPanel() {
    const s = UI.s(), g = UI.g(), st = g.stats();
    const body = s.path === 'the';
    const rows = [
      [body ? 'Khí huyết' : S.hp, num(st.HP), 'hp'], [body ? 'Chiến ý' : S.mp, num(g.maxMp()), 'mp'],
      [S.atk, num(st.ATK), 'atk'], [S.def, num(st.DEF), 'def'],
      [S.spd, num(st.SPD), 'spd'], [S.sta, num(st.STA), 'sta'],
      [S.cp, num(st.CP), 'cp'], [S.crit, pct(st.CRIT), 'crit'],
      [S.critDamage, pct(st.CRIT_DMG), 'critDamage'], [S.dodge, pct(st.DODGE), 'dodge'],
      [S.accuracy, pct(st.ACCURACY), 'accuracy'], [S.critResist, pct(st.CRIT_RESIST), 'critResist'],
      [S.comboResist, pct(st.COMBO_RESIST), 'comboResist'], [S.comboChance, pct(st.COMBO_CHANCE), 'comboChance'],
      [S.comboDamage, pct(st.COMBO_DMG), 'comboDamage'],
      [S.qiRate, num(g.rate()) + '/giây', 'qiRate'], ['Thọ nguyên', num(Math.floor(s.age)) + '/' + num(g.maxLife()), '']
    ];
    return `<section class="attr-panel" aria-label="Thuộc tính">
      <div class="attr-grid">${rows.map(([k, v, key]) => `<div class="attr-cell"><span>${key && L ? L.span(k, 'stat', key) : esc(k)}</span><b>${v}</b></div>`).join('')}</div></section>`;
  }

  function bagPills() {
    const group = bagFilters().group, n = bagFilterCount(), open = !!UI.view.bagFilterOpen;
    return '<div class="bag-bar"><div class="bag-pills" role="group" aria-label="Nhóm vật phẩm">' + [{ id: '', label: 'Tất cả' }, ...H.ITEM_GROUPS].map(x =>
      '<button type="button" class="bag-pill' + (group === x.id ? ' active' : '') + '" data-bag-group="' + esc(x.id) + '" aria-pressed="' + (group === x.id) + '">' + esc(x.label) + '</button>').join('') + '</div>' +
      '<button type="button" class="bag-filter-btn' + (open || n ? ' on' : '') + '" data-bag-filter-toggle aria-expanded="' + open + '" aria-label="Bộ lọc nâng cao' + (n ? ', đang lọc ' + n : '') + '">Lọc' + (n ? '<i>' + n + '</i>' : '') + '</button></div>';
  }

  function bag() {
    const s = UI.s(), g = UI.g(), v = UI.view;
    const portrait = A.classArt?.('body', s.gender, A.branchOf?.(s)) || A.heroSrc(s.gender, s.zone, 'dung_yen', 0, s.path);
    const slots = Array.from({ length: 4 }, (_, i) => {
      const key = s.equipment[i], item = key && H.item(key);
      const rq = item && L ? ' ' + L.keyClass('quality', F.SUBPHAM[item.sub]) : '';
      return `<button type="button" class="gear-slot ${key ? '' : 'empty'}${rq} gear-corner-${i}"${item ? ' data-sub="' + item.sub + '"' : ''} data-gear-drop="${i}" data-act="gearOpen" aria-label="${key ? 'Mở cửa sổ pháp bảo, đang mặc ' + esc(item.name) : 'Ô pháp bảo ' + (i + 1) + ' trống, mở cửa sổ pháp bảo'}">${key ? img(key) : '<span>＋</span>'}<small>${key ? esc(item.name) : 'Ô ' + (i + 1)}</small></button>`;
    }).join('');
    /* Hành trang chứa cả các ô trang bị và toàn bộ vật phẩm trong túi. */
    const xs = Object.keys(s.bag).map(H.item).filter(x => x && g.count(x.key) > (s.equipment.includes(x.key) ? 1 : 0))
      .sort((a, b) => a.tier - b.tier || a.kind.localeCompare(b.kind) || a.code.localeCompare(b.code) || a.sub - b.sub);
    const order = bagOrder();
    const filter = bagFilters(), chosen = new Set(H.selectItems(Object.fromEntries(Object.entries(filter).filter(([,value]) => value))).map(x => x.code));
    const visible = xs.filter(x => chosen.has(x.code)).sort((a,b) => { const ai=order.indexOf(a.key), bi=order.indexOf(b.key); return (ai < 0 ? Number.MAX_SAFE_INTEGER : ai) - (bi < 0 ? Number.MAX_SAFE_INTEGER : bi); });
    return `<div class="inventory-scene-layout">
      <div class="inventory-hero-column"><div class="char-brief" aria-label="Tóm tắt nhân vật"><div><span>Lực chiến</span><b>${num(g.stats().CP)}</b></div><div><span>Tu vi</span><b>${pct(Math.min(1, s.qi / Math.max(1, g.need())))}</b></div><div><span>Đạo lộ</span><b>${esc(H.PATHS[s.path]?.name || s.path)}</b></div></div><section id="equippedItems" class="gear-stage" aria-label="Đạo thân và pháp bảo"><div class="gear-stage-heading"><div><span class="eyebrow gold">${esc(g.realmLabel())}</span><h3>${esc(s.name)}</h3><small class="gear-equipped-count">Pháp bảo ${s.equipment.length}/4</small></div><button type="button" class="btn btn-outline character-attributes-button" data-act="attributesOpen" aria-haspopup="dialog" aria-label="Xem thuộc tính nhân vật">Thuộc tính</button></div><div class="gear-halo" aria-hidden="true"></div><div class="gear-platform" aria-hidden="true"></div><img class="gear-hero" src="${esc(portrait)}" alt="Đạo thân ${esc(s.name)}">${slots}<p class="gear-stage-hint">Chạm ô để đổi pháp bảo · Kéo thả để trang bị</p></section></div>
      <div class="inventory-side"><section class="inventory-pouch card"><header class="card-head"><div><span class="eyebrow gold">Túi trữ vật</span><h3>Hành trang</h3></div><small>${visible.length}/${xs.length} loại</small></header>${bagPills()}${bagControls()}<div class="inventory-items">${visible.map(i => {
        const quality = F.SUBPHAM[i.sub];
        const qClass = L ? ' ' + L.keyClass('quality', quality) : '';
        return `<button class="inventory-cell ${v.selected === i.key ? 'selected' : ''}${qClass}" data-select="${esc(i.key)}" data-popup="1" data-drag-item="${esc(i.key)}" draggable="true" data-sub="${i.sub}" aria-label="${esc(i.name)} · ${quality} phẩm · số lượng ${num(g.count(i.key))}">${img(i.key)}<span class="inv-count">×${num(g.count(i.key) - (s.equipment.includes(i.key) ? 1 : 0))}</span><span class="inv-sub" aria-hidden="true">${quality}</span></button>`;
      }).join('') || '<div class="inventory-empty"><span aria-hidden="true">' + (UI.kit.icon?.('◈') || '◈') + '</span>' + empty(xs.length ? 'Chưa có vật phẩm khớp bộ lọc. Thử chọn nhóm hoặc đạo lộ khác.' : 'Túi trữ vật đang trống.') + '</div>'}</div></section></div>
    </div>`;

  }

  UI.register({
    id: 'character', label: 'Nhân vật', icon: 'bieu_tuong_03', eyebrow: 'Đạo thể',
    get tabs() { return TABS.map(tab => tab.id === 'roots' ? { ...tab, label: cultivationLabel() } : tab); },
    pageBg: () => UI.kit.abs(root.HU_ASSETS.BG.character),
    render: tab => tabs(TABS.map(item => item.id === 'roots' ? { ...item, label: cultivationLabel() } : item), tab) + `<div class="screen-body" data-character-tab="${esc(tab)}">${{ stats, skills, beasts: () => UI.beasts.render(), talents, roots, bag }[tab]()}</div>`,
    update: tab => { if (tab === 'roots') UI.pathCultivation?.update?.(); },
    signature: tab => {
      const s = UI.s();
      return [s.realm, s.stage, s.path, s.branch, s.branchChangedAt, s.demon?.active, UI.session.pavilion?.balance || 0, s.meta?.points || 0, Object.keys(s.meta?.achievements || {}).length, s.sect.id,
        tab === 'stats' && ['the', 'phap'].includes(s.path) ? Math.ceil(branchCooldownMs() / 60000) + ':' + (s.stone >= UI.g().branchSwitchCost()) : '',
        tab === 'bag' ? JSON.stringify([s.bag,s.equipment,bagFilters(),!!UI.view.bagFilterOpen]) : '',
        tab === 'beasts' ? UI.beasts.signature() : '',
        tab === 'roots' ? UI.pathCultivation?.signature?.() || '' : ''].join('|');
    }
  });

  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-bag-filter-toggle]')) { UI.view.bagFilterOpen = !UI.view.bagFilterOpen; UI.refresh(); return; }
    if (event.target.closest?.('[data-bag-reset]')) { const f = bagFilters(); f.category = ''; f.path = ''; UI.refresh(); return; }
    const pill = event.target.closest?.('[data-bag-group]');
    if (!pill) return;
    const value = pill.dataset.bagGroup, filter = bagFilters();
    if (!value || H.ITEM_GROUPS.some(x => x.id === value)) { filter.group = value; filter.category = ''; UI.refresh(); }
  });
  document.addEventListener('change', event => {
    if (!event.target.matches?.('[data-bag-filter]')) return;
    const field = event.target.dataset.bagFilter, value = event.target.value, filter = bagFilters();
    if (field === 'group' && (!value || H.ITEM_GROUPS.some(x => x.id === value))) { filter.group = value; filter.category = ''; }
    else if (field === 'category' && (!value || H.ITEM_CATEGORIES.some(x => x.id === value && (!filter.group || x.group === filter.group)))) filter.category = value;
    else if (field === 'path' && ['', 'kiem', 'the', 'phap', 'dan', 'ma'].includes(value)) filter.path = value;
    UI.refresh();
  });

  /* Mọi thao tác trong cửa sổ nổi chạy được dù cửa sổ đang mở; shell tự đóng cửa sổ trước khi chạy. */
  ['itemPop', 'gearOpen', 'manualOpen', 'attributesOpen', 'equip', 'learn', 'activate', 'castManual', 'consume', 'sell', 'info'].forEach(name => UI.modalActions?.add(name));
  UI.action('gearOpen', () => { gearWindow(); return UI.KEEP; });
  UI.action('manualOpen', () => { manualWindow(); return UI.KEEP; });
  UI.action('attributesOpen', () => { popup('Thuộc tính', UI.g().realmLabel(), attrPanel()); return UI.KEEP; });
  UI.action('openAcupoint', async (el, d) => {
    await UI.command('openAcupoint', { group: d.group || el.dataset.group });
    UI.refresh();
    return UI.KEEP;
  });
  UI.action('itemPop', (el, d) => {
    if (!H.item(d.select)) return UI.KEEP;
    popup(H.item(d.select).name, d.from === 'manualOpen' ? 'Công pháp' : d.from === 'gearOpen' ? 'Pháp bảo' : 'Vật phẩm', itemDetail(d.select, d.from));
    return UI.KEEP;
  });

  /* Vuốt xuống trên cửa sổ nổi (khi đã cuộn tới đầu) để đóng, cho điện thoại. */
  let swipe = null;
  document.addEventListener('touchstart', e => {
    const box = e.target.closest?.('.game-modal');
    swipe = box?.querySelector('.pop') && box.scrollTop <= 0 && e.touches.length === 1 ? { box, y: e.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!swipe) return;
    const dy = (e.changedTouches[0]?.clientY ?? 0) - swipe.y; swipe = null;
    if (dy > 110) UI.closeModal?.();
  }, { passive: true });

  let draggedEquip = '';
  const moveItem = (key, before) => {
    if (!key || !before || key === before) return;
    const keys = Array.from(document.querySelectorAll('.inventory-items [data-drag-item]'), el => el.dataset.dragItem);
    const from = keys.indexOf(key), to = keys.indexOf(before);
    if (from < 0 || to < 0) return;
    keys.splice(from, 1); keys.splice(keys.indexOf(before), 0, key); UI.view.bagOrder = keys;
    try { if (UI.session?.playerId) root.localStorage?.setItem('hugioi.bag-order.' + UI.session.playerId, JSON.stringify(keys)); } catch { /* vị trí vẫn dùng được trong phiên hiện tại */ }
    UI.refresh();
  };
  const dropEquip = async (key, target) => {
    if (!key || !target?.matches('[data-gear-drop].empty')) return;
    if (H.item(key)?.kind !== 'EQ') { UI.toast('Chỉ pháp bảo mới có thể trang bị.', { type: 'info' }); return; }
    if (UI.s().equipment.includes(key)) { UI.toast('Pháp bảo này đang trang bị.', { type: 'info' }); return; }
    try { await UI.command('equip', { code: key }); UI.toast('Đã trang bị ' + H.item(key).name + '.', { type: 'success', title: 'Pháp bảo' }); UI.refresh(); }
    catch (error) { UI.toast(error.message || 'Không thể trang bị.', { type: 'danger' }); }
  };
  document.addEventListener('dragstart', e => {
    const item = e.target.closest?.('[data-drag-item]');
    if (!item) return;
    draggedEquip = item.dataset.dragItem;
    e.dataTransfer?.setData('text/plain', draggedEquip);
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  });
  document.addEventListener('dragover', e => { if (draggedEquip && e.target.closest?.('[data-gear-drop].empty, [data-drag-item]')) e.preventDefault(); });
  document.addEventListener('drop', e => {
    const target = e.target.closest?.('[data-gear-drop].empty, [data-drag-item]');
    if (!target || !draggedEquip) return;
    e.preventDefault(); const key = draggedEquip; draggedEquip = '';
    if (target.dataset.dragItem) moveItem(key, target.dataset.dragItem); else void dropEquip(key, target);
  });
  document.addEventListener('dragend', () => { draggedEquip = ''; });
  let touchDrag = null;
  document.addEventListener('pointerdown', e => {
    const item = e.target.closest?.('[data-drag-item]');
    if (item && e.pointerType === 'touch') touchDrag = { id: e.pointerId, key: item.dataset.dragItem, x: e.clientX, y: e.clientY, moved: false };
  });
  document.addEventListener('pointermove', e => {
    if (!touchDrag || e.pointerId !== touchDrag.id) return;
    if (Math.hypot(e.clientX - touchDrag.x, e.clientY - touchDrag.y) > 12) touchDrag.moved = true;
    if (touchDrag.moved && e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener('pointerup', e => {
    if (!touchDrag || e.pointerId !== touchDrag.id) return;
    const drag = touchDrag; touchDrag = null;
    if (!drag.moved) return;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-gear-drop].empty, [data-drag-item]');
    if (target) { e.preventDefault(); if (target.dataset.dragItem) moveItem(drag.key, target.dataset.dragItem); else void dropEquip(drag.key, target); }
  });
  document.addEventListener('pointercancel', () => { touchDrag = null; });

  UI.action('switchBranch', (el, d) => {
    const s = UI.s(), branch = d.branch, branches = H.branchesFor(s.path);
    if (!['the', 'phap'].includes(s.path) || typeof branch !== 'string' || (branch && !Object.hasOwn(branches, branch)) || (s.path === 'the' && !branch)) return;
    if (Object.hasOwn(d, 'bodyElement') || branch === (s.branch || '')) return;
    const target = branch ? branches[branch].name : baseBranchName(s.path);
    const payload = { branch };
    UI.modal('Đổi nhánh tu?', '<p>Chuyển sang <b>' + esc(target) + '</b>. Cảnh giới, công pháp đã học và pháp bảo vẫn giữ nguyên; chỉ hiệu lực nhánh thay đổi.</p><p>Chi phí: <b>' + moneyHTML(UI.g().branchSwitchCost()) + '</b>. Sau khi đổi phải chờ 24 giờ mới đổi lại.</p>', async () => {
      await UI.command('switchBranch', payload);
      UI.toast('Đã chuyển sang ' + target + '.', { type: 'success', title: 'Nhánh tu' });
    }, 'Xác nhận', H.PATHS[s.path].name);
  });

  UI.action('demonEnter', (el, d) => {
    const origin = H.DEMON.origins[d.origin];
    if (!origin) throw Error('Nguồn Nhập Ma không hợp lệ.');
    UI.modal('Nhập Ma?', '<p>Bạn sắp tiếp nhận <b>' + esc(origin.name) + '</b>. Đạo lộ gốc, công pháp và cảnh giới vẫn giữ nguyên; Ma kỹ sẽ xuất hiện trong giao chiến và Tâm Ma tăng thêm ' + H.DEMON.gain + '.</p><p>Nhập Ma để lại nhân quả và có thể khiến người khác phản ứng nếu họ biết.</p>', async () => {
      const r = await UI.command('enterDemon', { origin: d.origin });
      UI.toast('Đã Nhập Ma · ' + (r.skill?.name || 'Ma kỹ đã mở') + '.', { type: 'danger', title: 'Ma đạo' });
      UI.vfx?.stage({ kind: 'chien_dau', variant: 'ma_khi', fps: 12, size: 'clamp(120px,18vw,190px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
    }, 'Nhập Ma', 'Ma đạo', { type: 'danger' });
  });

  UI.action('equip', async (el, d) => {
    await UI.command('equip', { code: d.code });
    const equipped = UI.s().equipment.includes(d.code);
    UI.toast((equipped ? 'Đã trang bị ' : 'Đã tháo ') + H.item(d.code).name + '.', { type: 'success', title: 'Pháp bảo' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('learn', async (el, d) => {
    await UI.command('learn', { code: d.code });
    UI.toast('Đã lĩnh ngộ ' + H.item(d.code).name + '.', { type: 'success', title: 'Công pháp' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(110px,17vw,180px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('activate', async (el, d) => {
    await UI.command('activate', { code: d.code });
    const on = UI.s().activeManuals.includes(d.code);
    UI.toast((on ? 'Đang vận hành ' : 'Đã dừng ') + H.item(d.code).name + '.', { type: on ? 'success' : 'info', title: 'Công pháp' });
    if (on) UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('castManual', async (el, d) => {
    await UI.command('castManual', { code: d.code, ...(d.skillIndex !== undefined ? { skillIndex: Number(d.skillIndex) } : {}) });
    UI.toast('Thi triển ' + H.item(d.code).name + '.', { type: 'success', title: 'Ngoại tu' });
  });
  UI.action('consume', async (el, d) => {
    const x = H.item(d.code), msg = await UI.command('use', { code: d.code });
    const bad = /thất bại|không thể|không đủ|chưa đủ/i.test(msg);
    UI.toast(msg, { type: bad ? 'danger' : 'success', title: bad ? 'Không thể dùng' : 'Sử dụng vật phẩm' });
    if (['PILL', 'TAL'].includes(x?.kind)) {
      const healing = ['HOI_PHUC', 'HOI_HP', 'HOI_MP'].includes(x.effect);
      if (x.effect === 'KIEP') UI.vfx?.hero({ kind: 'chien_dau', variant: 'ho_thuan', fps: 12 });
      else if (healing) UI.vfx?.effect('heal');
      else UI.vfx?.effect(x.effect === 'DOT_PHA' ? 'break' : 'qi');
      UI.vfx?.ring('hero', healing ? '#63d6a3' : '#e6c164');
    }
  });
  UI.action('sell', async (el, d) => {
    const price = money(F.shop_sell_price(UI.g().price(d.code)));
    await UI.command('sell', { code: d.code });
    UI.toast('Đã bán ' + H.item(d.code).name + ' · +' + price + '.', { type: 'loot', title: 'Bán vật phẩm' });
  });
  UI.action('info', async (el, d) => { UI.toast(H.item(d.code).description, { type: 'info', title: H.item(d.code).name }); return UI.KEEP; });
export {};
