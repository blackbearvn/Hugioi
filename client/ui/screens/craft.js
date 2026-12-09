import UI from '../core.js';
/* HƯ GIỚI · MÀN NGHỀ PHỤ */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F;

  const { abs, $, $$, esc, clamp, num, money, moneyHTML, pct, duration, row, btn, img, codeAttr, bar, card, empty, tabs, live } = UI.kit;
  const { lists } = UI;
  const { FARM, INK } = UI.data;

  const TABS = [
    { id: 'dan', label: 'Luyện đan', icon: '⚗' },
    { id: 'khi', label: 'Luyện pháp bảo', icon: '⚒' },
    { id: 'phu', label: 'Vẽ phù', icon: '✎' },
    { id: 'dien', label: 'Linh điền', icon: '❀' }
  ];

  const FORGE_TABS = ['khi', 'phu'];
  const artTab = tab => tab;
  const alchemySkill = () => { const s = UI.s(); return s.alchemySkill + UI.g().manualEffects().alchemy + s.craftBoost; };

  function banner(tab) {
    const s = UI.s();
    const media = root.HU_CUSTOM_MEDIA;
    const art = tab === 'dien' ? root.HU_ASSETS.BG.garden : media?.installed ? media.backgrounds[artTab(tab)] : FORGE_TABS.includes(tab) ? UI.data.ART.talisman : UI.data.ART.workshop;
    const fmt = (v, d = 2) => v.toLocaleString('vi-VN', { maximumFractionDigits: d });
    const forgeable = tab === 'khi' || tab === 'phu';
    const kind = tab === 'phu' ? 'TAL' : 'EQ';
    const head = { dan: ['Đan phòng', 'Mẻ đan tạm dừng khi đạo hữu rời Hư Giới và tiếp tục khi trở lại.'],
      khi: ['Luyện pháp bảo', 'Rèn pháp bảo bằng linh tài trong hành trang, thành phẩm có ngay.'],
      phu: ['Vẽ phù', 'Vẽ phù lục bằng linh tài và mực phù, thành phẩm có ngay.'],
      dien: ['Linh điền', 'Gieo trồng, tưới nước, bón thổ, bắt sâu rồi thu hoạch.'] }[tab] || ['Nghề phụ', ''];
    const stats = tab === 'dan'
      ? [['Đan thuật', fmt(alchemySkill())], ['Mẻ đang luyện', s.craftQueue.length + '/3'], ['Tinh hoa lò', fmt(s.craftBoost, 1) + '/2']]
      : tab === 'dien' ? [['Ô đang trồng', s.garden.length + '/12'], ['Hạt giống', Object.keys(s.bag).map(H.item).filter(x => x?.kind === 'SEED').length]]
        : forgeable && UI.g().featureOpen('forge') ? (() => {
          const xs = H.ITEMS.filter(x => x.kind === kind && UI.g().hasCraftRecipe(x.code) && x.tier <= s.realm);
          return [['Sách đang mượn', H.SECT_BOOKS.some(b => b.id === s.borrowedBook && b.kind === kind) ? 'Đã mượn' : 'Chưa mượn'], ['Chế được ngay', xs.filter(x => UI.forgeStatus(x).ok).length + ' món']];
        })() : [];
    return `<header class="workshop-banner" style="--art:url('${abs(art)}')">
      <div><span class="eyebrow gold">Nghề phụ · ${esc(F.realm_map(s.zone))}</span><h2>${esc(head[0])}</h2><p>${esc(head[1])}</p></div>
      <div class="banner-stats">${stats.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div></header>`;
  }

  /* Sân khấu dùng hình động từ gói ảnh; không tác động luật luyện chế của máy chủ. */
  function workshopScene(tab) {
    const media = root.HU_CUSTOM_MEDIA;
    if (!media?.installed || tab === 'dien' || (FORGE_TABS.includes(tab) && !UI.g().featureOpen('forge'))) return '';
    const s = UI.s(), focus = UI.view.workshopFocus === 'furnace' ? 'furnace' : 'hero';
    const furnaceOnly = tab === 'dan' && focus === 'furnace';
    const title = tab === 'dan' ? 'Đan Các' : tab === 'phu' ? 'Phù án' : 'Lò rèn';
    const picture = furnaceOnly ? media.furnace : media.workshop(s.gender, artTab(tab), !UI.isReduced());
    const photo = '<img class="craft-scene-figure' + (furnaceOnly ? ' craft-scene-furnace' : '') +
      '" src="' + abs(picture) + '" alt="' + (furnaceOnly ? 'Lò luyện đan' : (s.gender === 'nu' ? 'Nữ' : 'Nam') +
      (tab === 'dan' ? ' tu sĩ đang luyện đan' : tab === 'phu' ? ' tu sĩ đang vẽ phù' : ' tu sĩ đang rèn pháp bảo')) + '" decoding="async">';
    return '<section class="craft-scene" aria-label="Cảnh ' + title + '" style="--scene-bg:url(\'' +
      abs(media.backgrounds[artTab(tab)]) + '\')">' + photo + '</section>';
  }

  function furnaces() {
    const s = UI.s(), g = UI.g();
    const slots = Array.from({ length: 3 }, (_, i) => {
      const j = s.craftQueue[i];
      if (!j) return `<div class="furnace idle"><div class="furnace-img" aria-hidden="true">◍</div><b>Lò ${i + 1}</b><small>Trống · vào đan phòng để xếp mẻ</small></div>`;
      const r = g.recipe(j.code), start = j.end - r.time * 1000;
      return `<div class="furnace busy" data-start="${start}" data-end-at="${j.end}">${img(j.code, 'furnace-img')}<b>${UI.kit.itemName(H.item(j.code))}</b>
        <small>${pct(j.success)} thành công · ${F.SUBPHAM[j.quality]} phẩm dự kiến</small>
        <div class="meter-bar job-bar"><i></i></div>${live(j.end)}</div>`;
    }).join('');
    return `<div class="screen-grid craft-top">
      ${card('Lò luyện đan', `<div class="furnace-row">${slots}</div><p class="info-note">Tự xếp linh thảo và canh lửa để điều chỉnh phẩm chất. Mỗi mẻ luyện thành cho ba viên; sai đan phương có thể nổ lò hoặc thành phế đan. Luyện hỏng sẽ mất nguyên liệu đã dùng.</p><div class="action-group">${btn('Vào đan phòng', 'craftPageOpen', '', false, 'btn-gold')}</div>`, { eyebrow: `HÀNG ĐỢI ${s.craftQueue.length}/3`, cls: 'wide' })}
    </div>`;
  }

  /* Sách lật: mỗi lần mở là một cặp trang; Trước/Sau lật trang. */
  function book(xs, perPage, renderItem, title, empty_) {
    const per = perPage * 2, max = Math.max(1, Math.ceil(xs.length / per));
    UI.view.page = clamp(UI.view.page, 0, max - 1);
    const page = UI.view.page, from = page * per;
    const dir = UI.view.bookSeen == null || UI.view.bookSeen === page ? '' : (page > UI.view.bookSeen ? ' turn-next' : ' turn-prev');
    UI.view.bookSeen = page;
    const half = i => `<div class="book-page ${i ? 'right' : 'left'}"><div class="book-page-body">${xs.slice(from + i * perPage, from + (i + 1) * perPage).map(renderItem).join('')}</div><i class="book-no">${from + i * perPage + 1}–${Math.min(xs.length, from + (i + 1) * perPage)}</i></div>`;
    if (!xs.length) return empty_;
    return `<div class="book-wrap"><div class="book${dir}"><div class="book-title">${esc(title)}</div><div class="book-spread">${half(0)}${half(1)}</div></div>
      <div class="pagination book-nav">${btn('‹ Lật trước', 'prev', '', page === 0, 'btn-outline')}<span>${xs.length} mục · Trang ${page + 1}/${max}</span>${btn('Lật sau ›', 'next', '', page >= max - 1, 'btn-outline')}</div></div>`;
  }

  function recipes() {
    const s = UI.s(), g = UI.g();
    const community = s.path === 'phap' && s.branch === 'dan';
    if (!community && !H.SECT_BOOKS.some(b => b.id === s.borrowedBook && b.kind === 'PILL')) return '';
    const all = H.ITEMS.filter(x => x.kind === 'PILL' && g.hasCraftRecipe(x.code) && x.tier <= s.realm + 1 && lists.matches(x));
    const recipeOf = new Map(all.map(x => [x.code, g.recipe(x.code)]));
    const canMake = r => Object.entries(r.herbs).every(([k, n]) => g.ingredientCount(k) >= n) && s.stone >= r.stone;
    const xs = UI.view.onlyReady ? all.filter(x => canMake(recipeOf.get(x.code))) : all;
    const cardOf = x => {
      const r = recipeOf.get(x.code), ok = canMake(r);
      return `<section class="recipe ${ok ? 'ready' : ''}">
        <div class="row-wrap">${img(x.code, 'recipe-img')}<div><h3>${UI.kit.itemName(x)}</h3><small class="muted">${x.realm} · ${UI.kit.rankLabelOf ? UI.kit.rankLabelOf(x) : x.grade}</small></div></div>
        <p>${esc(x.description)}</p>
        ${Object.entries(r.herbs).map(([key, n]) => row(esc(H.item(key).name), `<span class="${g.ingredientCount(key) >= n ? 'green-text' : 'danger-text'}">${g.ingredientCount(key)} / ${n}</span>`)).join('')}
        ${row('Chi phí', moneyHTML(r.stone))}${row('Thời gian', duration(r.time))}${row('Thành công', pct(g.craftChance(x.tier)))}
      </section>`;
    };
    return `${root.HU_COMMANDS?.activityConflict(s, 'craft') ? '<p class="info-note">' + esc(root.HU_COMMANDS.activityConflict(s, 'craft')) + '</p>' : ''}<div class="list-head">${lists.controls({ categories: ['Tất cả'], placeholder: 'Tên đan hoặc mã' })}
        <button class="btn ${UI.view.onlyReady ? 'btn-gold' : 'btn-outline'}" data-act="onlyReady" aria-pressed="${!!UI.view.onlyReady}">Chỉ đan đủ nguyên liệu</button></div>
      ${community ? '<p class="info-note">Đan phương nhập môn: Huyết Châu Đan và Kim Nguyên Đan do Bạch Tử Yên truyền dạy. Xem nguyên liệu bên dưới, rồi vào đan phòng để xếp mẻ.</p>' : ''}
      ${book(xs, 1, cardOf, 'Đan phương (tham khảo)', empty('Không có đan phương phù hợp.'))}`;
  }

  /* Điều kiện chế tạo một món: dùng chung cho danh sách ở tab và phòng rèn toàn màn hình (forge-page.js). */
  function forgeStatus(x) {
    const s = UI.s(), g = UI.g();
    if (x.system2 && g.workshopQuote) {
      const q = g.workshopQuote('forge', { code: x.code, quality: 1 });
      const first = q.ingredients[0], mat = first ? H.item(first.code) : null;
      return { q, r: { herb: first?.code, count: first?.count || 0, stone: q.stone }, mat,
        haveMat: first?.have || 0, manualOk: q.canCraft, inkOk: true, ok: q.canCraft, why: q.reason };
    }
    const r = g.forgeRecipe(x.code), mat = H.item(r.herb), haveMat = mat ? g.ingredientCount(mat.code) : 0;
    const manualOk = !r.manual || Object.keys(s.learned).some(k => H.item(k)?.code === r.manual);
    const inkOk = !r.ink || g.ingredientCount(r.ink) > 0;
    const ok = !!(mat && haveMat >= r.count && inkOk && manualOk && s.stone >= r.stone);
    const why = !mat || haveMat < r.count ? 'Thiếu linh tài' : !inkOk ? 'Thiếu mực phù' : !manualOk ? 'Chưa lĩnh ngộ ' + (H.item(r.manual)?.name || 'bí tịch') : s.stone < r.stone ? 'Thiếu ' + F.currency(s.realm).name.toLocaleLowerCase('vi-VN') : '';
    return { r, mat, haveMat, manualOk, inkOk, ok, why };
  }
  UI.forgeStatus = forgeStatus;

  /* Một trang cho mỗi nghề: tab khi = rèn pháp bảo (EQ), tab phu = vẽ phù (TAL). */
  function forge(tab) {
    const s = UI.s(), g = UI.g();
    const kind = tab === 'phu' ? 'TAL' : 'EQ';
    const job = kind === 'TAL' ? 'vẽ phù' : 'luyện pháp bảo';
    if (!H.SECT_BOOKS.some(b => b.id === s.borrowedBook && b.kind === kind)) return `<p class="info-note">Chưa mượn sách ${job}. Đến Tàng Kinh Các trong Tông môn để chọn sách bằng điểm lịch luyện.</p><button class="btn btn-gold" data-go="sect:library">Đến Tàng Kinh Các</button>`;
    const xs = H.ITEMS.filter(x => x.kind === kind && g.hasCraftRecipe(x.code) && x.tier <= s.realm);
    const ready = xs.filter(x => forgeStatus(x).ok).length;
    const book = H.SECT_BOOKS.find(b => b.id === s.borrowedBook && b.kind === kind);
    const room = kind === 'TAL' ? 'Vào phù án' : 'Vào lò rèn';
    /* Danh sách món và nút chế tạo chỉ nằm trong phòng (forge-page.js), tab này không lặp lại. */
    return card('Sách công thức', `${row('Sách đang mượn', esc(book.name))}${row('Công thức trong sách', xs.length + ' món')}${row('Chế được ngay', `<span class="${ready ? 'green-text' : ''}">${ready} món</span>`)}
      <p class="info-note">Dùng công thức trong sách đang mượn, tốn nguyên liệu và phí bằng 10% giá trị thành phẩm. Chỉ chế được vật phẩm cùng hoặc dưới cảnh giới; vào phòng để chọn món luyện chế.</p>
      <div class="action-group">${btn(room, 'forgePageOpen', `data-trade="${tab}"`, false, 'btn-gold')}</div>`, { eyebrow: 'Nghề phụ' });
  }

  // Chi phí và điều kiện lấy từ cùng báo giá với giao dịch máy chủ.
  const workshopState = id => (UI.view.workshop ||= {})[id] ||= { code: '', quality: 1, alternative: false };
  const workshopName = code => H.item(code)?.name || 'Vật phẩm';
  function quoteBody(action, payload) {
    const q = UI.g().workshopQuote(action, payload);
    const ingredients = (q.ingredients || []).map(v => row(esc(workshopName(v.code)), `<span class="${v.missing ? 'danger-text' : 'green-text'}">${num(v.have)} / ${num(v.count)}</span>`)).join('');
    return { q, html: ingredients + row('Chi phí', moneyHTML(q.stone)) + row('Thành công', pct(q.chance)) +
      (q.seconds ? row('Thời gian', duration(q.seconds)) : '') +
      row('Thành phẩm', esc(q.name || workshopName(payload.code)) + ' · ' + esc(F.SUBPHAM[Math.max(0, (q.quality || 1) - 1)]) + ' phẩm ×' + (q.outputCount || 1)) +
      (action === 'rerollAffix' && q.outputKey ? row('Dòng phụ mới', esc(H.ITEM_SYSTEM2_RULES.affixOf(H.item(q.outputKey))?.label || 'Dòng phụ cố định')) : '') +
      (q.reason ? `<p class="info-note danger-text" role="status">${esc(q.reason)}</p>` : '') };
  }
  function operation(id, title, xs, actions, { quality = false, alternative = false } = {}) {
    if (!xs.length) return '';
    const st = workshopState(id);
    if (!xs.some(x => x.key === st.code || x.code === st.code)) st.code = xs[0].key || xs[0].code;
    const code = st.code, field = key => `data-workshop-field="${key}" data-workshop-scope="${id}"`;
    const chosen = H.item(code);
    const controls = `<label>Vật phẩm<select ${field('code')} aria-label="Vật phẩm ${esc(title)}">${xs.map(x => {
      const k = x.key || x.code;
      return `<option value="${esc(k)}" ${k === code ? 'selected' : ''}>${esc(x.name)} · ${esc(F.SUBPHAM[x.sub])} phẩm${x.kind === 'EQ' && x.system2 ? ' · ' + esc(H.ITEM_SYSTEM2_RULES?.affixOf(x)?.label || '') : ''}${UI.g().count(k) ? ' ×' + num(UI.g().count(k)) : ''}</option>`;
    }).join('')}</select></label>` +
      (quality ? `<label>Phẩm chất đích<select ${field('quality')} data-workshop-quality aria-label="Phẩm chất đích">${[1,2,3].map(q => `<option value="${q}" ${q === st.quality ? 'selected' : ''}>${esc(F.SUBPHAM[q - 1])} phẩm</option>`).join('')}</select></label>` : '') +
      (alternative ? `<label><input type="checkbox" ${field('alternative')} data-workshop-alternative ${st.alternative ? 'checked' : ''}> Dùng nguyên liệu thay thế</label>` : '');
    const lines = actions.map(([action, label]) => {
      const payload = { code: ['forge','craft','craftProfessionBook'].includes(action) ? chosen.code : code, ...(quality ? { quality: st.quality } : {}), ...(alternative ? { alternative: st.alternative } : {}) };
      const { q, html } = quoteBody(action, payload);
      return `<section class="workshop-operation" data-workshop-operation="${action}"><h4>${esc(label)}</h4>${html}${btn(label, 'workshopMake', `data-operation="${action}" data-code="${esc(payload.code)}"`, !q.canCraft || !!UI.store?.locked)}</section>`;
    }).join('');
    return card(title, `<div class="workshop-operation">${controls}${chosen ? '<p class="info-note">' + esc(UI.kit.itemEffectText(chosen)) + '</p>' : ''}${lines}</div>`);
  }
  function systemWorkshop(tab) {
    const g = UI.g(), defs = H.ITEM_SYSTEM2;
    if (!defs || !g.workshopQuote || tab === 'dien' || (FORGE_TABS.includes(tab) && !g.featureOpen('forge'))) return '';
    const trade = g.tradeInfo(tab), own = Object.keys(UI.s().bag).filter(k => g.count(k) > 0).map(H.item).filter(Boolean);
    const title = H.MANUALS.TRADES[tab] || 'Nghề phụ';
    const learned = trade.bookCode ? workshopName(trade.bookCode) : 'Chưa lĩnh ngộ sách nghề';
    const summary = card('Truyền thừa nghề', '<div class="stat-tiles"><div><small>Sách đã học</small><b>' + esc(learned) + '</b></div><div><small>Cấp nghề</small><b>' + num(trade.level || 0) + '</b></div><div><small>Giới hạn chế tạo</small><b>' + esc(UI.realmName(trade.craftTierCap)) + '</b></div></div>' + '<p class="info-note">Chỉ áp dụng bí tịch nghề cao nhất đã học. Công thức cũ từ sách mượn vẫn dùng được.</p>');
    const books = defs.PROFESSION_BOOKS.filter(x => x.system2.trade === tab).map(x => H.item(x.code));
    const bookControl = operation('book-' + tab, 'Chép bí tịch · ' + title, books, [['craftProfessionBook', 'Chép bí tịch nghề']]);
    if (tab === 'phu') return summary + bookControl;
    const xs = (tab === 'dan' ? defs.PILLS : defs.EQUIPMENT).map(x => H.item(x.code));
    const make = operation('make-' + tab, tab === 'dan' ? 'Đan phương đạo lộ' : 'Rèn pháp bảo đạo lộ', xs,
      [[tab === 'dan' ? 'craft' : 'forge', tab === 'dan' ? 'Xếp một mẻ vào lò' : 'Rèn pháp bảo']], { quality: tab === 'khi', alternative: true });
    const gear = tab === 'khi' ? operation('owned-gear', 'Tinh luyện pháp bảo trong túi', own.filter(x => x.kind === 'EQ' && x.system2), [['upgradeEquipment','Nâng phẩm'],['rerollAffix','Đổi dòng phụ']]) : '';
    const manuals = tab === 'khi' ? operation('owned-manual', 'Hợp nhất bí tịch trong túi', own.filter(x => x.kind === 'BT' && x.system2 && H.MANUALS.school(x) !== 'nghe'), [['mergeManual','Ghép ba bản cùng phẩm']]) : '';
    return summary + make + gear + manuals + bookControl;
  }

  function plotArt(p, now) {
    if (!p) return FARM(10);
    const { progress, ripe } = UI.g().gardenInfo(p, now);
    return ripe ? FARM(3) : progress > .45 ? FARM(4) : FARM(8);
  }

  function garden() {
    const s = UI.s(), g = UI.g(), now = UI.session.serverNow();
    const plots = Array.from({ length: 12 }, (_, i) => {
      const p = s.garden.find(p => p.slot === i);
      if (!p) return `<div class="plot empty farm-plot"><img src="${FARM(10)}" alt="Ô đất trống" loading="lazy" decoding="async"><b>Ô ${i + 1} · ${esc(s.gardenSoils[i])}</b>${btn('Đổi đất', 'gardenTerrain', `data-slot="${i}"`, false, 'btn-outline')}</div>`;
      const action = (key, label) => btn(label, 'gardenAct', `data-slot="${i}" data-care="${key}"`, false, key === 'harvest' ? 'btn-gold' : 'btn-outline');
      return `<div class="plot growing farm-plot" data-plot="${i}" data-start="${p.plantedAt}" data-end-at="${p.end}"><img src="${plotArt(p, now)}" alt="Linh thảo" loading="lazy" decoding="async"><b>Ô ${i + 1} · ${esc(H.item(p.herb).name)}</b>
        <span class="plot-status"></span><div class="meter-bar job-bar"><i></i></div>
        <details class="farm-care"><summary>Chăm sóc</summary><div class="farm-care-body"><div class="farm-meters"><label>Nước <meter class="farm-water" min="0" max="1" value="${p.water}"></meter></label><label>Đất <meter class="farm-soil" min="0" max="1" value="${p.soil}"></meter></label></div><small class="farm-pest"></small>
        <div class="farm-actions">${action('water', 'Tưới nước')}${action('soil', 'Bón thổ · ' + moneyHTML(1))}${action('pest', 'Trừ sâu')}${action('harvest', 'Thu hoạch')}</div></div></details></div>`;
    }).join('');
    const seeds = Object.keys(s.bag).map(H.item).filter(x => x?.kind === 'SEED' && x.tier <= s.realm + 1).sort((a, b) => a.tier - b.tier);
    const seedRows = seeds.map(x => {
      const def=H.DESIGN.seedsByHerb[x.herb],needed=def?.['điều kiện đất'],available=s.gardenSoils.some((land,i)=>!s.garden.some(p=>p.slot===i)&&(!needed||land===needed));
      const yieldText=def?def['sản lượng tối thiểu']+'–'+def['sản lượng tối đa']:'2–4';
      const seconds=def?def['thời gian trồng (phút)']*60:Math.max(60,F.craft_time(x.tier)*2);
      return `<article class="shop-item">${img(x.key)}<div><h3>${esc(x.name)} <em>×${g.count(x.key)}</em></h3><p>Thu ${yieldText} ${esc(H.item(x.herb).name)} · lớn sau ${duration(seconds)}${needed?' · '+esc(needed)+' · khó '+def['độ khó']+'/5':''}</p></div>${btn('Gieo', 'consume', codeAttr(x.key), !available)}</article>`;
    }).join('');
    const ferts = Object.keys(s.bag).map(H.item).filter(x => x?.kind === 'FERT').map(x => `<article class="shop-item">${img(x.key)}<div><h3>${esc(x.name)} <em>×${g.count(x.key)}</em></h3><p>${esc(x.description)}</p></div>${btn('Bón', 'consume', codeAttr(x.key), !s.garden.length, 'btn-outline')}</article>`).join('');
    return `<p class="info-note">Cây trải qua 6 giai đoạn: nước và dưỡng chất giảm dần, có thể xuất hiện sâu. Tưới và bắt sâu để cây khỏe; bón thổ giúp tăng phẩm chất. Thiếu nước 3 giai đoạn liên tiếp sẽ héo. Cây chỉ lớn khi đạo hữu trực tuyến; bế quan vẫn cần chăm sóc linh điền.</p><div class="garden-field" style="--garden-bg:url('${abs(root.HU_ASSETS.BG.garden)}')">
        <img class="decor stone" src="${FARM(1)}" alt="" loading="lazy" decoding="async"><img class="decor scarecrow" src="${FARM(2)}" alt="" loading="lazy" decoding="async">
        <div class="plot-grid">${plots}</div></div>
      <div class="screen-grid">
        ${card('Hạt giống trong túi', seedRows ? `<div class="shop-list">${seedRows}</div>` : `${empty('Chưa có hạt giống.')}<button class="btn btn-outline" data-go="world:shop">Mua ở Tàng Bảo Các</button>`, { eyebrow: `Ô TRỐNG ${12 - s.garden.length}/12` })}
        ${card('Phân bón', ferts ? `<div class="shop-list">${ferts}</div><p class="info-note">Giảm 30% thời gian còn lại của cây đang lớn đầu tiên.</p>` : empty('Chưa có phân bón.'), { eyebrow: 'Tăng tốc' })}
      </div>`;
  }

  function lockedFeature(id) {
    const f = H.FEATURES[id];
    return card('Chưa mở', empty(esc(f.label) + ' mở ở cảnh giới ' + esc(UI.realmName ? UI.realmName(f.realm) : F.REALMS[f.realm]) + '. Hiện bạn đang ở ' + esc(UI.realmName ? UI.realmName(UI.s().realm) : F.REALMS[UI.s().realm]) + '.'));
  }

  function render(tab) {
    const body = FORGE_TABS.includes(tab) && !UI.g().featureOpen('forge') ? lockedFeature('forge') : FORGE_TABS.includes(tab) ? forge(tab) : tab === 'dien' ? garden() : furnaces() + recipes();
    const visibleTabs = TABS.map(t => FORGE_TABS.includes(t.id) && !UI.g().featureOpen('forge')
      ? { ...t, label: '🔒 ' + t.label, badge: 'Mở ở ' + (UI.realmName ? UI.realmName(H.FEATURES.forge.realm) : F.REALMS[H.FEATURES.forge.realm]) } : t);
    const support = UI.s().alchemySupport?.boost;
    const assistance = tab === 'dan' && support?.remaining > 0
      ? '<p class="info-note" role="status">' + esc(support.tutorName) + ' đang chỉ dẫn: còn ' + support.remaining + ' mẻ, tăng 8 điểm phần trăm tỷ lệ thành công (tối đa 95%). Mỗi mẻ xếp vào lò dùng một lượt trợ lực.</p>' : '';
    return banner(tab) + tabs(visibleTabs, tab) + `<div class="screen-body">${assistance}${workshopScene(tab)}${systemWorkshop(tab)}${body}</div>`;
  }

  function update() {
    const now = UI.session.serverNow();
    $$('[data-plot]').forEach(el => {
      const p = UI.s().garden.find(p => p.slot === Number(el.dataset.plot));
      if (!p) return;
      const info = UI.g().gardenInfo(p, now);
      el.dataset.endAt = p.end;
      el.classList.toggle('ripe', info.ripe);
      el.classList.toggle('wilt', p.wilt);
      const art = el.querySelector('img'), src = plotArt(p, now);
      if (art.getAttribute('src') !== src) art.src = src;
      el.querySelector('.plot-status').textContent = p.wilt ? 'Đã héo · nhổ bỏ để gieo lại' : info.ripe ? `Chín · ${info.min}–${info.max} cây · ${F.SUBPHAM[info.quality]} phẩm` : `Chín sau ${duration((p.end - now) / 1000)}`;
      el.querySelector('.farm-water').value = p.water;
      el.querySelector('.farm-soil').value = p.soil;
      el.querySelector('.farm-pest').textContent = p.pest ? '🐛 Có sâu bệnh!' : 'Không có sâu bệnh';
      el.querySelector('[data-care="water"]').disabled = p.wilt || info.ripe || p.water >= 1;
      el.querySelector('[data-care="soil"]').disabled = p.wilt || info.ripe || p.soil >= 1 || UI.s().stone < 1;
      el.querySelector('[data-care="pest"]').disabled = p.wilt || !p.pest;
      const harvest = el.querySelector('[data-care="harvest"]');
      harvest.disabled = !p.wilt && !info.ripe;
      harvest.textContent = p.wilt ? 'Nhổ bỏ' : 'Thu hoạch';
    });
    $$('[data-start][data-end-at]').forEach(el => {
      const a = Number(el.dataset.start), b = Number(el.dataset.endAt);
      const job = el.querySelector('.job-bar i');
      if (job) job.style.width = clamp((now - a) / (b - a) * 100, 0, 100) + '%';
    });
  }

  UI.register({
    id: 'craft', label: 'Nghề phụ', icon: 'bieu_tuong_05', eyebrow: 'Nghề phụ',
    tabs: TABS, render, update,
    /* Trang Nghề phụ toàn màn hình dùng nền riêng của từng nghề. */
    pageBg: tab => abs(tab === 'dien' ? root.HU_ASSETS.BG.garden : root.HU_CUSTOM_MEDIA?.installed ? root.HU_CUSTOM_MEDIA.backgrounds[artTab(tab)] : FORGE_TABS.includes(tab) ? UI.data.ART.talisman : UI.data.ART.workshop),
    signature: () => { const s = UI.s(); return [s.stone,JSON.stringify(s.bag),JSON.stringify(s.learned),s.exploration?.active?.end,s.dungeon?.active?.end,s.dungeon?.run?.id,s.branch,s.alchemySupport?.boost?.remaining].join('|') + '|' + s.realm + '|' + s.craftQueue.length + '|' + s.garden.length + '|' + s.craftQueue.map(j => j.code).join(',') + '|' + s.garden.map(p => p.herb).join(',') + '|' + s.gardenSoils.join(','); }
  });

  document.addEventListener('change', e => {
    const el = e.target, field = el.dataset?.workshopField, scope = el.dataset?.workshopScope;
    if (!field || !scope || !['code', 'quality', 'alternative'].includes(field)) return;
    workshopState(scope)[field] = field === 'quality' ? clamp(Number(el.value), 1, 3) : field === 'alternative' ? el.checked : el.value;
    UI.refresh();
  });
  let workshopBusy = false;
  UI.action('workshopMake', async (el, d) => {
    if (workshopBusy || UI.store?.locked) return UI.KEEP;
    const allowed = ['forge','craft','mergeManual','upgradeEquipment','rerollAffix','craftProfessionBook','enlightenManual'];
    if (!allowed.includes(d.operation)) return UI.KEEP;
    const scope = el.closest('.card') || el.closest('.workshop-operation');
    const quality = scope?.querySelector('[data-workshop-quality]'), alternative = scope?.querySelector('[data-workshop-alternative]');
    const payload = { code: d.code, ...(quality ? { quality: Number(quality.value) } : {}), ...(alternative ? { alternative: alternative.checked } : {}) };
    const q = UI.g().workshopQuote(d.operation, payload);
    if (!q.canCraft) { UI.toast(q.reason || 'Chưa đủ điều kiện luyện chế.', { type: 'error', title: 'Nghề phụ' }); return UI.KEEP; }
    workshopBusy = true; if (el) el.disabled = true;
    try {
      await UI.command(d.operation, payload);
      UI.toast('Đã thực hiện: ' + (q.name || workshopName(d.code)) + '.', { type: 'success', title: 'Nghề phụ' });
    } catch (error) { UI.toast(error.message || 'Không thực hiện được. Hãy kiểm tra nguyên liệu.', { type: 'error', title: 'Nghề phụ' }); }
    finally { workshopBusy = false; UI.refresh(); }
    return UI.KEEP;
  });

  UI.action('workshopFocus', (el, d) => { UI.view.workshopFocus = d.focus === 'furnace' ? 'furnace' : 'hero'; });

  UI.action('craft', async (el, d) => {
    const count = Number(d.count || 1);
    await UI.command('craft', { code: d.code, count });
    UI.toast('Đã xếp ' + count + ' mẻ ' + H.item(d.code).name + ' vào lò luyện.', { type: 'success', title: 'Luyện đan' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_khi', fps: 12, size: 'clamp(100px,16vw,170px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('forge', async (el, d) => {
    const msg = await UI.command('forge', { code: d.code });
    UI.toast(msg + '.', { type: 'success', title: 'Luyện khí' });
    UI.vfx?.stage({ kind: 'chien_dau', variant: 'linh_phu', fps: 12, size: 'clamp(110px,17vw,180px)', style: { left: '50%', bottom: '24%', transform: 'translateX(-50%)' } });
  });
  UI.action('onlyReady', async () => { UI.view.onlyReady = !UI.view.onlyReady; UI.view.page = 0; });
  UI.action('gardenAct', async (el, d) => {
    const result = await UI.command('garden', { slot: Number(d.slot), action: d.care });
    UI.toast(result.message, { type: 'success', title: 'Linh điền' });
  });
  UI.action('gardenTerrain', async (el, d) => {
    const slot=Number(d.slot),choices=['đất thường','linh điền','hỏa địa','hàn đàm','linh điền có trận pháp'];
    const terrain=choices[(choices.indexOf(UI.s().gardenSoils[slot])+1)%choices.length];
    const result=await UI.command('garden',{slot,action:'terrain',terrain});
    UI.toast(result.message,{type:'info',title:'Linh điền'});
  });
export {};
