/* Công trình và danh tiếng chung; vật tư chỉ tiêu sau khi người chơi xác nhận. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, UI = root.HU_UI;
  const { esc, num, btn, card, row, empty, img } = UI.kit;
  const DOMAIN = 'sect-work';
  const choices = new Map();
  let busy = false;
  const view = () => UI.session.multiplayer?.[DOMAIN];
  const draftKey = (project, slot) => UI.session.playerId + ':' + project + ':' + slot;
  const draft = (project, slot) => {
    const key = draftKey(project, slot);
    if (!choices.has(key)) {
      if (choices.size >= 24) choices.clear();
      choices.set(key, { code: '', quantity: 1 });
    }
    return choices.get(key);
  };
  const available = code => Math.max(0, UI.g().count(code) - (UI.s().equipment.includes(code) ? 1 : 0));
  const unit = slot => Math.max(1, Number(slot.perUnit) || 1);
  const owned = slot => Object.keys(UI.s().bag).map(H.item)
    .filter(x => x && slot.codes.includes(x.code) && available(x.key) >= unit(slot))
    .sort((a,b) => a.sub - b.sub || a.code.localeCompare(b.code));
  const maximum = (slot, code) => Math.max(0, Math.min(
    Math.floor(available(code) / unit(slot)), slot.required - slot.supplied,
    view()?.participation.remaining || 0)) * unit(slot);
  const refresh = () => {
    if (UI.windows?.has('sect') && ['work', 'factions'].includes(UI.tabState.sect)) UI.windows.render('sect');
  };
  function mount(force = false) {
    if (!UI.session.ready) return Promise.resolve(null);
    const before = view(), stamp = UI.session.socialLoadedAt?.[DOMAIN], error = UI.session.socialErrors?.[DOMAIN];
    return UI.session.loadSocial(DOMAIN, force).catch(() => null).finally(() => {
      if (before !== view() || stamp !== UI.session.socialLoadedAt?.[DOMAIN] || error !== UI.session.socialErrors?.[DOMAIN]) refresh();
    });
  }
  function status() {
    const error = UI.session.socialErrors?.[DOMAIN];
    return error ? '<p class="info-note" role="alert">' + esc(error) + '</p>'
      : !view() ? '<p class="info-note" role="status">Đang xem công trình và danh tiếng…</p>' : '';
  }
  const refreshButton = () => btn('Làm mới', 'sectWorkRefresh', '', busy || !!UI.session.socialPending?.[DOMAIN], 'btn-outline');
  const chatButton = () => btn('Truyền âm tông môn', 'sectWorkChat', '', !UI.s().sect.joined, 'btn-outline');

  function supplySlot(project, slot, index) {
    const items = owned(slot), selected = draft(project.id, slot.id), per = unit(slot);
    if (!items.some(x => x.key === selected.code)) selected.code = items[0]?.key || '';
    const max = selected.code ? maximum(slot, selected.code) : 0;
    selected.quantity = Math.max(per, Math.min(max || per, Math.floor(selected.quantity / per) * per));
    const done = slot.supplied >= slot.required;
    const codes = slot.codes.map(code => H.item(code)).filter(Boolean);
    const needs = codes.map(x => '<span class="work-accepted-item" data-select="' + esc(x.key) + '">' + img(x.key) +
      '<span>' + esc(x.name) + '</span></span>').join('');
    const id = 'sectWorkSlot' + index;
    const controls = done ? '<p class="work-slot-complete">Đã đủ vật tư</p>' : !items.length
      ? '<p class="info-note">Túi chưa có vật tư phù hợp. Mỗi đơn vị cần ' + num(per) + ' vật phẩm.</p>'
      : '<div class="work-supply-controls"><label for="' + id + 'Code">Vật tư từ túi<select id="' + id + 'Code" data-work-code>' +
        items.map(x => '<option value="' + esc(x.key) + '"' + (selected.code === x.key ? ' selected' : '') + '>' + esc(x.name) +
          ' · ' + esc(H.F.SUBPHAM[x.sub]) + ' phẩm · có ' + num(available(x.key)) + '</option>').join('') + '</select></label>' +
        '<label for="' + id + 'Quantity">Số lượng góp<input id="' + id + 'Quantity" data-work-quantity type="number" inputmode="numeric" min="' + per + '" step="' + per +
        '" max="' + max + '" value="' + selected.quantity + '"' + (!max ? ' disabled' : '') + '></label>' +
        btn('Góp vật tư', 'sectWorkSupply', 'data-project="' + esc(project.id) + '" data-slot="' + esc(slot.id) + '"', !max || busy, 'btn-gold') + '</div>';
    return '<section class="work-supply-slot' + (done ? ' is-complete' : '') + '" data-work-project="' + esc(project.id) + '" data-work-slot="' + esc(slot.id) + '">' +
      '<header><h4>' + esc(slot.label) + '</h4><b>' + num(slot.supplied) + '/' + num(slot.required) + ' đơn vị</b></header>' +
      '<p class="info-note">Còn thiếu ' + num(Math.max(0, slot.required - slot.supplied)) + ' đơn vị · ' + num(per) + ' vật phẩm/đơn vị.</p>' +
      '<div class="work-accepted"><span>Nhận các vật tư:</span>' + needs + '</div>' + controls +
      (selected.code && !done ? '<p class="work-consumption" aria-live="polite">Tiêu ' + num(selected.quantity) + ' × ' + esc(H.item(selected.code).name) +
        ' · góp ' + num(selected.quantity / per) + ' đơn vị · nhận ' + num(selected.quantity / per * (view()?.rules.meritPerUnit || 0)) + ' cống hiến.</p>' : '') + '</section>';
  }

  function work() {
    const data = view(), project = data?.project;
    const controls = '<div class="action-group">' + refreshButton() + chatButton() + '</div>';
    if (!data) return status() + controls;
    if (!project) return status() + empty('Gia nhập một tông môn để cùng đồng môn xây dựng công trình hôm nay.') +
      btn('Đến sơn môn', 'sectPanel', 'data-panel="missions"', false, 'btn-gold') + controls;
    if (project.sectId !== UI.s().sect.id) return status() + '<p class="info-note">Tông môn đã thay đổi. Hãy làm mới để xem công trình hiện tại.</p>' + controls;
    const total = project.slots.reduce((sum,s) => sum + s.required, 0), supplied = project.slots.reduce((sum,s) => sum + s.supplied, 0);
    const p = data.participation, rules = data.rules;
    const reward = p.claimed ? '<p class="gold">Đã nhận thưởng hoàn thành công trình.</p>'
      : p.canClaim ? btn('Nhận ' + num(rules.completionMerit) + ' cống hiến', 'sectWorkClaim', 'data-project="' + esc(project.id) + '"', busy, 'btn-gold')
        : '<p class="info-note">' + (project.completedAt ? 'Công trình đã hoàn thành. Thưởng dành cho đạo thân đã góp vật tư.'
          : 'Hoàn thành công trình: đạo thân đã góp được nhận ' + num(rules.completionMerit) + ' cống hiến một lần.') + '</p>';
    const contributors = data.contributors.length ? '<ul class="work-contributors">' + data.contributors.map(c => '<li><span>' + esc(c.name) + '</span><b>' + num(c.units) + ' đơn vị</b></li>').join('') + '</ul>'
      : '<p class="info-note">Chưa có đồng môn góp vật tư. Đạo hữu có thể góp phần đầu tiên.</p>';
    return status() + '<section class="work-overview"><div><span class="eyebrow gold">Công trình chung · ' + esc(project.day) + '</span><h3>' + esc(project.title) +
      '</h3><p>' + (project.completedAt ? 'Đã hoàn thành' : 'Cùng góp vật tư, cùng xây tông môn.') + '</p></div><div class="work-progress"><b>' + supplied + '/' + total +
      '</b><span>đơn vị vật tư</span><progress value="' + supplied + '" max="' + total + '" aria-label="Tiến độ công trình"></progress></div></section>' +
      '<div class="work-budget"><p>Còn <b>' + num(p.remaining) + '</b>/' + num(rules.dailyCap) + ' đơn vị được góp hôm nay · đã góp ' + num(p.supplied) +
      ' đơn vị trên mọi tông môn.</p><p>Mỗi đơn vị nhận ' + num(rules.meritPerUnit) + ' cống hiến và tăng danh tiếng. Hạn mức được làm mới lúc 00:00 giờ Việt Nam mỗi ngày.</p></div>' +
      '<div class="work-supply-grid">' + project.slots.map((slot,i) => supplySlot(project,slot,i)).join('') + '</div>' +
      card('Thưởng hoàn thành', reward) + card('Đạo hữu đã góp', contributors) + controls;
  }
  function factions() {
    const data = view();
    return '<p class="screen-lead">Danh tiếng ghi nhận vật tư đạo hữu đã góp cho từng tông môn, được giữ khi đổi môn hoặc lập đạo thân mới.</p>' + status() +
      (data ? '<div class="faction-grid">' + data.factions.map(f => card(esc(f.name), '<p class="faction-alignment">' + esc(f.alignment) + '</p>' +
        row('Quan hệ', esc(f.relation)) + row('Danh tiếng', num(f.reputation)) + row('Danh xưng', esc(f.standing)))).join('') + '</div>' : '') +
      '<p class="info-note">' + H.SOCIETY.STANDINGS.map(s => num(s.at) + ' · ' + esc(s.name)).join(' &nbsp; ') +
      '. Danh xưng thể hiện đóng góp, không cộng sức mạnh chiến đấu.</p>' +
      '<div class="action-group">' + btn('Góp công trình', 'sectPanel', 'data-panel="work"', false, 'btn-gold') + refreshButton() + chatButton() + '</div>';
  }

  async function act(action, values) {
    if (busy) return null;
    busy = true; refresh();
    try {
      const result = await UI.session.sectWorkAct(action, values);
      if (result) UI.toast(action === 'claim' ? 'Đã nhận ' + num(result.merit) + ' cống hiến hoàn thành công trình.'
        : 'Đã góp ' + num(result.units) + ' đơn vị · +' + num(result.merit) + ' cống hiến.', { type: 'success', title: 'Công trình' });
      return result;
    } finally { busy = false; refresh(); }
  }
  UI.action('sectWorkSupply', (el, d) => {
    const project = view()?.project, slot = project?.slots.find(s => s.id === d.slot);
    if (!project || project.id !== d.project || !slot) throw Error('Công trình đã thay đổi. Hãy làm mới.');
    const form = el.closest('[data-work-slot]'), code = form?.querySelector('[data-work-code]')?.value;
    const quantity = Number(form?.querySelector('[data-work-quantity]')?.value);
    if (!owned(slot).some(x => x.key === code) || !Number.isSafeInteger(quantity) || quantity < unit(slot) || quantity % unit(slot) || quantity > maximum(slot, code))
      throw Error('Chọn đúng vật tư và số lượng trong hạn mức còn lại.');
    const values = { projectId: project.id, code, quantity, playerId: UI.session.playerId }, x = H.item(code), units = quantity / unit(slot);
    UI.modal('Góp ' + esc(x.name) + '?', '<p>Tiêu <b>' + num(quantity) + ' × ' + esc(x.name) + ' · ' + esc(H.F.SUBPHAM[x.sub]) +
      ' phẩm</b> từ túi trữ vật để góp ' + num(units) + ' đơn vị cho ' + esc(project.title) + '.</p><p>Nhận ' + num(units * view().rules.meritPerUnit) +
      ' cống hiến; hạn mức hôm nay còn ' + num(view().participation.remaining - units) + ' đơn vị sau lần góp này.</p>', () => act('supply', values), 'Góp vật tư');
    return UI.KEEP;
  });
  UI.action('sectWorkClaim', (el,d) => {
    const project = view()?.project;
    if (!project || project.id !== d.project || !view().participation.canClaim) throw Error('Chưa có phần thưởng để nhận. Hãy làm mới.');
    return act('claim', { projectId: project.id, playerId: UI.session.playerId });
  });
  UI.action('sectWorkRefresh', () => { void mount(true); return UI.KEEP; });
  UI.action('sectWorkChat', () => {
    UI.windows.open('chat');
    root.document?.querySelector('[data-chat-channel="sect"]')?.click();
    return UI.KEEP;
  });
  function updateQuantity(event) {
    if (!event.target.matches?.('[data-work-quantity]')) return;
    const form = event.target.closest('[data-work-slot]'), project = view()?.project, slot = project?.slots.find(s => s.id === form?.dataset.workSlot);
    if (!project || !slot || form.dataset.workProject !== project.id) return;
    const selected = draft(project.id,slot.id);
    selected.code = form.querySelector('[data-work-code]')?.value || '';
    selected.quantity = Number(form.querySelector('[data-work-quantity]')?.value);
    const max = maximum(slot,selected.code), valid = Number.isSafeInteger(selected.quantity) && selected.quantity >= unit(slot) &&
      selected.quantity % unit(slot) === 0 && selected.quantity <= max;
    const note = form.querySelector('.work-consumption'), button = form.querySelector('[data-act="sectWorkSupply"]');
    if (button) button.disabled = busy || !valid;
    if (note) note.textContent = valid ? 'Tiêu ' + num(selected.quantity) + ' × ' + H.item(selected.code).name + ' · góp ' +
      num(selected.quantity / unit(slot)) + ' đơn vị · nhận ' + num(selected.quantity / unit(slot) * view().rules.meritPerUnit) + ' cống hiến.'
      : 'Chọn số lượng từ ' + num(unit(slot)) + ' đến ' + num(max) + ' vật phẩm, mỗi đơn vị ' + num(unit(slot)) + ' vật phẩm.';
  }
  root.document?.addEventListener('input',updateQuantity);
  root.document?.addEventListener('change', event => {
    if (event.target.matches?.('[data-work-quantity]')) { updateQuantity(event); return; }
    if (!event.target.matches?.('[data-work-code], [data-work-quantity]')) return;
    const form = event.target.closest('[data-work-slot]'), project = view()?.project, slot = project?.slots.find(s => s.id === form?.dataset.workSlot);
    if (!project || !slot || form.dataset.workProject !== project.id) return;
    const selected = draft(project.id,slot.id);
    selected.code = form.querySelector('[data-work-code]')?.value || '';
    selected.quantity = Number(form.querySelector('[data-work-quantity]')?.value) || unit(slot);
    refresh();
  });
  UI.sectWork = { render: tab => tab === 'factions' ? factions() : work(), mount,
    signature: () => [UI.session.socialLoadedAt?.[DOMAIN], UI.session.socialErrors?.[DOMAIN], busy, UI.s().sect.id, JSON.stringify(UI.s().bag)].join('|') };
  root.setInterval?.(() => {
    if (!root.document?.hidden && UI.windows?.has('sect') && ['work','factions'].includes(UI.tabState.sect)) void mount();
  }, 30000);
export {};
