import UI from '../core.js';
/* HƯ GIỚI · MÀN THIÊN KIẾP
 * Phần chuẩn bị được render vào trang riêng #tribulationFx. Chỉ đại cảnh giới
 * mới bước vào nghi lễ độ kiếp; tiểu cảnh giới đột phá trực tiếp và ghi vào nhật ký. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;

  const { $, esc, num, money, pct, duration, row, btn, img, codeAttr, bar, card, empty } = UI.kit;

  const stageName = (realm, stage, path = UI.s()?.path) => H.realmLabelOf(realm, stage, path);

  function prepItems() {
    const s = UI.s(), g = UI.g();
    return Object.keys(s.bag).map(H.item)
      .filter(x => x && x.tier <= s.realm + 1 && ((x.kind === 'PILL' && ['KIEP', 'DOT_PHA'].includes(x.effect)) || (x.kind === 'TAL' && x.effect === 'KIEP')))
      .sort((a, b) => b.tier - a.tier || b.sub - a.sub)
      .slice(0, 10)
      .map(x => {
        const e = F.dan_effect(x.effect, s.realm, s.stage - 1, x.sub, x.kind === 'TAL' ? 0 : s.pillUses, Math.max(0, s.realm - x.tier));
        const text = x.effect === 'KIEP'
          ? `Khiên ${pct(e.khien_theo_HP)} sinh lực · giảm ${pct(e.giam_sat_thuong)} sát thương`
          : `+${pct(e.cong_xac_suat)} xác suất đột phá`;
        return `<article class="shop-item">${img(x.key)}<div><h3>${esc(x.name)} <em>×${g.count(x.key)}</em></h3><p>${text}</p></div>${btn('Dùng', 'consume', codeAttr(x.key), false, 'btn-outline')}</article>`;
      }).join('');
  }

  function chanceCard() {
    const s = UI.s(), g = UI.g();
    return card('Xác suất đột phá', `
      <div class="trib-chance-line"><b id="tribPrepChance">${pct(g.chance())}</b><span id="tribPrepChanceNote">giới hạn 98%</span></div>
      ${row('Xác suất hiện tại', pct(g.chance()))}
      ${row('Trợ lực từ đan dược', num(s.breakBonus))}
      ${row('Chúc phúc tông môn', s.sect.blessing ? '+10%' : 'Chưa bật')}
      ${row('Hệ số chịu kiếp của linh căn', '×' + (F.LINH_CAN_TRIB[s.rootType] || 1))}
      <p class="info-note">Hộ kiếp không đủ sức chịu lôi kiếp sẽ khiến đạo thân tọa hóa vĩnh viễn, mất tiến trình kiếp này. Nếu vượt lôi kiếp nhưng phá cảnh bất thành, chỉ mất ${pct(F.P.FAIL_EXP_LOSS)} tu vi và tích lũy may mắn cho lần sau. Xác suất không vượt quá 98%; Vận Khí vẫn trợ lực khi xác suất đã đạt 95%.</p>`, { eyebrow: 'TỈ LỆ' });
  }

  function defenseCard() {
    const s = UI.s(), g = UI.g(), st = g.stats();
    return card('Hộ kiếp hiện có', `
      ${row('Khiên', pct(s.shield) + ' sinh lực')}${row('Giảm sát thương', pct(s.reduction))}
      ${row('Sinh lực tối đa', num(st.HP))}${row('Phòng thủ', num(st.DEF))}
      <div class="trib-defense-badges">
        <span class="${s.shield > 0 ? 'on' : ''}">Hộ thuẫn ${pct(s.shield)}</span>
        <span class="${s.reduction > 0 ? 'on' : ''}">Giảm thương ${pct(s.reduction)}</span>
        <span class="${s.breakBonus > 0 ? 'on' : ''}">Hỗ trợ ${num(s.breakBonus)}</span>
      </div>
      <p class="info-note">Đan và phù hộ kiếp chỉ giữ hiệu lực mạnh nhất của mỗi loại hộ thuẫn và giảm thương. Các hiệu lực này mất sau lần thử đột phá đại cảnh giới kế tiếp.</p>`, { eyebrow: 'Phòng ngự' });
  }

  function itemsCard() {
    const prep = prepItems();
    return card('Chuẩn bị đan / phù', prep
      ? `<div class="shop-list">${prep}</div>`
      : `${empty('Chưa có đan hay phù hộ kiếp trong túi.')}<div class="action-group"><button class="btn btn-outline" data-go="world:shop">Mua ở Tàng Bảo Các</button><button class="btn btn-outline" data-go="craft:dan">Tự luyện đan</button></div>`,
      { eyebrow: 'Hành trang', cls: 'wide' });
  }

  function minorCard() {
    const s = UI.s(), g = UI.g(), body = s.path === 'the';
    return card(body ? 'Tiểu cảnh giới · khí huyết viên mãn' : 'Tiểu cảnh giới · tu vi viên mãn', `
      <div class="trib-minor-head">
        <div><span class="eyebrow">${body ? 'Tự động rèn thân' : 'Không lôi kiếp'}</span><h3>${esc(stageName(s.realm, s.stage))} → ${esc(stageName(s.realm, Math.min(g.stageMax(), s.stage + 1)))}</h3></div>
      </div>
      <p>${body ? 'Khi khí huyết viên mãn, nhục thân tự vượt bình cảnh tiểu cảnh giới, không phải chịu lôi kiếp. Đến đại cảnh giới, hãy chủ động rèn thân tại Độ kiếp đài.' : 'Khi tu vi viên mãn, đạo thân tự vượt bình cảnh tiểu cảnh giới, không phải chịu lôi kiếp. Đến đại cảnh giới mới cần bước lên Độ kiếp đài.'}</p>
      ${row(body ? 'Khí huyết' : 'Tu vi', '<span id="tribMinorQi">' + num(s.qi) + ' / ' + num(g.need()) + '</span>')}${bar(Math.min(100, s.qi / g.need() * 100), '', 'tribMinorQiFill')}
      <div class="action-group">${btn(body ? 'Rèn thân tiểu cảnh' : 'Đột phá tiểu cảnh', 'break', '', s.qi < g.need())}<button class="btn btn-outline" data-go="idle">${body ? 'Về rèn thân' : 'Về tu luyện'}</button></div>
      <p class="info-note">${body ? 'Khí huyết cần tích đủ để tiến sang tiểu cảnh kế tiếp.' : 'Đạo cơ cần tích đủ tu vi để tiến sang tầng kế tiếp.'}</p>`, { eyebrow: 'Tiểu cảnh giới', cls: 'wide' });
  }

  function completedCard() {
    const body = UI.s().path === 'the';
    return card(body ? 'Hỗn Nguyên Thánh Khu viên mãn' : 'Đạo Tổ viên mãn', `
      <p>${body ? 'Nhục thân đã đạt Hỗn Nguyên, vượt qua bình cảnh cuối cùng.' : 'Đạo cơ đã hợp nhất với Thiên đạo, vượt qua lôi kiếp cuối cùng.'}</p>
      <p class="info-note">Đạo quả viên mãn. Hành trình tu luyện đã hoàn tất.</p>
      <div class="action-group"><button class="btn btn-outline" data-go="idle">Về tiên sơn</button></div>`, { eyebrow: body ? 'Thể tu' : 'Đạo tổ', cls: 'wide' });
  }

  function bodyChanceCard() {
    const s = UI.s(), g = UI.g(), def = g.bodyRealmDef(), asc = F.body_ascension(s.realm), odds = g.breakthroughOdds();
    const next = H.nextRealmName(s.realm, 'the');
    const fail = def.fail;
    return card('Rèn thân · đại cảnh giới', `
      <div class="trib-chance-line"><b id="tribPrepChance">${pct(g.chance())}</b><span id="tribPrepChanceNote">giới hạn 95%</span></div>
      ${row('Hiện tại', esc(g.realmLabel()))}${row('Kế tiếp', esc(next))}
      ${row('Thất bại nhẹ', 'mất ' + pct(fail.light) + ' khí huyết, không trọng thương')}
      ${row('Thất bại nặng', 'mất ' + pct(fail.heavy) + ' khí huyết · trọng thương giảm ' + pct(fail.injuryRate) + ' tốc độ rèn thân')}
      ${row('Đại bại', 'nguy cơ tọa hóa ' + pct(Math.min(.5, fail.death + (asc ? asc.death : 0))) + (fail.drop ? ' · có thể rơi tiểu cảnh' : ''))}
      ${asc ? row('Lôi kiếp', esc(asc.name) + ' · ' + asc.bolts + ' đạo · ' + (odds.events[0]?.success ? 'hộ kiếp đủ' : 'hộ kiếp chưa đủ')) : row('Lôi kiếp', 'Không có ở bậc này')}
      <p class="info-note">Thể tu phá cảnh bất thành sẽ chịu phản phệ; chỉ đại bại mới có nguy cơ tọa hóa. Hộ kiếp không đủ vẫn có thể sống sót nhưng thương tổn nặng. Thần thông Niết Bàn chỉ cứu đòn chí mạng khi giao chiến, mỗi giờ một lần; không cứu được phản phệ lúc rèn thân.</p>`,
      { eyebrow: 'Tỉ lệ', cls: 'wide' });
  }

  function bodyAcupointsCard() {
    const s = UI.s(), g = UI.g();
    if (s.path !== 'the') return '';
    const cap = g.acupointCap(), used = Object.values(s.acupoints || {}).reduce((a, b) => a + b, 0);
    if (!cap) return card('Khiếu huyệt', '<p class="info-note">Khai Khiếu Cảnh mới bắt đầu mở 36 khiếu huyệt chính.</p>', { eyebrow: 'Thể tu' });
    const rows = Object.entries(F.BODY.ACUPOINT_GROUPS).map(([k, v]) => row(v.name + ' · ' + (s.acupoints[k] || 0) + '/' + F.BODY.PER_GROUP, esc(v.note) + ' ' + btn('Khai mở', 'openAcupoint', 'data-group="' + k + '"', (s.acupoints[k] || 0) >= F.BODY.PER_GROUP || used >= cap, 'btn-outline'))).join('');
    return card('Khiếu huyệt', rows + '<p class="info-note">Đã mở ' + used + '/' + cap + ' khiếu của tiến độ hiện tại.</p>', { eyebrow: 'Thể tu', cls: 'wide' });
  }
  function render() {
    const s = UI.s(), g = UI.g();
    if (s.completed) return completedCard();
    if (!g.isPeakStage()) return minorCard();
    if (s.path === 'the') return bodyChanceCard() + bodyAcupointsCard() + defenseCard() + itemsCard();
    return chanceCard() + defenseCard() + itemsCard();
  }

  function update() {
    const el = $('tribPrepChance');
    if (!el) return;
    const c = UI.g().chance();
    el.textContent = pct(c);
    const note = $('tribPrepChanceNote');
    if (note) note.textContent = c >= .98 ? 'đã đạt giới hạn' : UI.s().path === 'the' ? 'giới hạn 95%' : 'giới hạn 98%';
  }

  async function request() {
    const s = UI.s(), g = UI.g();
    const conflict = root.HU_COMMANDS?.activityConflict(s, 'breakthrough');
    if (conflict) throw Error(conflict);
    if (s.completed) throw Error(s.path === 'the' ? 'Nhục thân đã viên mãn; đạo quả kiếp này đã thành.' : 'Đạo Tổ đã chứng đạo; kiếp này viên mãn.');
    if (s.qi < g.need()) throw Error(s.path === 'the' ? 'Khí huyết chưa đầy.' : 'Tu vi chưa đầy.');
    if (s.path === 'the') {
      if (!g.isPeakStage()) {
        const r = await UI.command('breakthrough');
        UI.toast(r.died ? 'Nhục thân sụp đổ.' : 'Đã rèn thân lên ' + g.realmLabel() + '.', { type: r.died ? 'danger' : 'success', title: 'Thể tu' });
        UI.refresh();
        return;
      }
      const asc = F.body_ascension(s.realm);
      UI.modal('Rèn thân đại cảnh giới',
        `<p>Nhục thân <b>${esc(g.realmLabel())}</b> đã viên mãn. Hãy chủ động luyện thể để tiến vào <b>${esc(H.nextRealmName(s.realm, 'the'))}</b>.</p>` +
        `<p>Thất bại nhẹ mất khí huyết; nặng bị trọng thương; chỉ đại bại mới có nguy cơ tọa hóa.${asc ? ' Lần này có ' + esc(asc.name) + ' · ' + asc.bolts + ' đạo lôi.' : ''}</p>`,
        () => UI.go('tribulation'), 'Mở Độ kiếp đài', 'Thể tu',
        { type: 'gold', symbol: '⚡', vfx: ['loi_kiep', 'ha_gioi'] });
      return UI.KEEP;
    }
    if (s.stage === F.STAGES[s.realm]) {
      const next = s.realm < 13 ? F.REALMS[s.realm + 1] : 'Đạo Tổ';
      UI.modal('Thiên kiếp giáng thế',
        `<p>Đại cảnh giới <b>${esc(F.REALMS[s.realm])}</b> đã đủ duyên. Muốn bước vào <b>${esc(next)}</b>, đạo hữu phải vượt lôi kiếp do Thiên đạo giáng xuống.</p>` +
        `<p>Nhận kiếp sẽ mở Độ kiếp đài. Hộ kiếp không đủ khiến đạo thân tọa hóa vĩnh viễn; nếu vượt lôi kiếp nhưng phá cảnh bất thành, chỉ mất một phần tu vi và tích lũy may mắn. Dùng đan và phù trước khi nhập kiếp để chuẩn bị hộ thân.</p>`,
        () => UI.go('tribulation'), 'Nhận thiên kiếp', 'Thiên đạo',
        { type: 'gold', symbol: '⚡', vfx: ['loi_kiep', 'ha_gioi'] });
      return UI.KEEP;
    }
    /* Tiểu cảnh giới: đột phá trực tiếp, không hộp thoại kết quả. Nhật ký là nơi công bố. */
    const result = await UI.command('breakthrough');
    const world = A.tribWorld ? A.tribWorld(s.realm) : 'ha_gioi';
    const onTrib = !!UI.tribulation?.pageOpen;
    const target = onTrib ? 'trib' : 'hero';
    if (onTrib) {
      UI.vfx?.tribStage({ kind: 'loi_kiep', variant: world, fps: 12, size: 'calc(var(--hero-size) * 2.2)' });
    } else {
      UI.vfx?.stage({ kind: 'loi_kiep', variant: world, fps: 12, size: 'clamp(120px,20vw,220px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
    }
    if (result.success) {
      UI.vfx?.effect('break', target, { loop: true, duration: 5000 + 8000 / 15 });
      UI.vfx?.ring(target);
      UI.vfx?.burst(target, '#ffe29a', 18);
      UI.vfx?.screenFlash('flash-gold', 520);
      UI.vfx?.float('Đột phá · ' + g.realmLabel(), target, 'skill');
    } else {
      UI.vfx?.effect('hit', target);
      UI.vfx?.screenFlash('flash-red', 420);
      UI.vfx?.float(result.died ? 'Thất bại · tọa hóa vĩnh viễn' : 'Thất bại · tu vi tổn hại', target);
    }
    return undefined;
  }

  UI.register({
    id: 'tribulation', label: 'Thiên kiếp', icon: 'bieu_tuong_10', eyebrow: 'Thiên đạo',
    render, update,
    signature: () => {
      const s = UI.s();
      return [s.qi >= UI.g().need(), s.stage, s.realm, s.completed, s.gender, s.shield, s.reduction, s.pity, s.breakBonus, JSON.stringify(s.bag), s.pillUses, UI.g().chance()].join('|');
    }
  });

  UI.tribulationScreen = { render, prepItems, stageName };
  UI.action('break', async () => request());
export {};
