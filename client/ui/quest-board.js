/* HƯ GIỚI · Bảng nhiệm vụ của một địa điểm trên bản đồ: tin đồn, việc đang chờ, phát cảnh và gửi lựa chọn lên máy chủ. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, UI = root.HU_UI;
  const { esc } = UI.kit;
  const CHAIN = H.QUEST_CHAIN, SUBTITLE = { main: 'Cốt truyện', hidden: 'Việc ẩn', side: 'Việc phụ' };
  let panel = null, loc = '', returnFocus = null;

  const stateOf = id => H.chainStatus(UI.s(), id);
  const here = id => UI.s().zone === CHAIN.QUESTS[id].zone;
  const realmText = q => H.F.REALMS[q.realm[0]] + (q.realm[1] > 1 && q.realm[0] === 0 ? ' tầng ' + q.realm[1] : '');
  /* Nhiệm vụ hiển thị: việc ẩn chỉ lộ ra khi đã đủ điều kiện, cốt truyện luôn hiện để người chơi biết đường đi. */
  const visible = id => { const q = CHAIN.QUESTS[id], st = stateOf(id); return st !== 'locked' || q.kind === 'main'; };
  const idsAt = location => Object.keys(CHAIN.QUESTS).filter(id => CHAIN.QUESTS[id].loc === location)
    .sort((a, b) => CHAIN.QUESTS[a].order - CHAIN.QUESTS[b].order);
  /* Số việc có thể làm ngay (ready/active) tại địa điểm này: dùng cho dấu "!" trên bản đồ. */
  const count = location => idsAt(location).filter(id => ['ready', 'active'].includes(stateOf(id))).length;

  function ensure() {
    if (panel) return panel;
    panel = document.createElement('section');
    panel.className = 'hu-dialogue hu-qboard';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Việc tại địa điểm');
    panel.innerHTML = '<div class="hu-dialogue-shade" data-qb="close"></div><div class="hu-dialogue-frame" tabindex="-1">' +
      '<header class="hu-dialogue-head"><span class="eyebrow gold">Việc tại đây</span>' +
      '<button type="button" class="text-btn" data-qb="close" aria-label="Đóng">✕ Đóng</button></header>' +
      '<div class="hu-dialogue-content"></div></div>';
    document.body.append(panel);
    panel.addEventListener('click', event => {
      const el = event.target.closest('[data-qb]');
      if (!el) return;
      event.preventDefault();
      if (el.dataset.qb === 'close') close();
      else if (el.dataset.qb === 'play') UI.safe(() => play(el.dataset.id));
      else if (el.dataset.qb === 'replay') UI.safe(() => replay(el.dataset.id));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && panel && !panel.hidden && document.querySelector('.hu-scene')?.hidden !== false) close();
    });
    return panel;
  }

  function card(id) {
    const q = CHAIN.QUESTS[id], st = stateOf(id), ok = ['ready', 'active'].includes(st);
    const badge = { ready: 'Có thể làm', active: 'Đang dở', done: 'Đã xong', locked: 'Chưa đủ điều kiện' }[st];
    const note = st === 'locked' ? 'Cần đạt ' + realmText(q) + ' và hoàn thành việc trước đó.'
      : ok && !here(id) ? 'Hãy di chuyển tới ' + (H.ZONES[q.zone]?.name || 'vùng này') + ' trước.' : '';
    return '<article class="hu-qcard is-' + st + '"><header><span class="hu-qkind">' + SUBTITLE[q.kind] + '</span>' +
      '<b>' + esc(q.name) + '</b><span class="hu-qbadge">' + badge + '</span></header>' +
      '<p>' + esc(st === 'locked' && q.hint ? q.hint : q.summary) + '</p>' +
      (note ? '<small class="hu-qnote">' + esc(note) + '</small>' : '') +
      (ok ? '<button type="button" class="btn btn-gold" data-qb="play" data-id="' + esc(id) + '"' + (here(id) ? '' : ' disabled') + '>' +
        (st === 'active' ? 'Tiếp tục' : 'Bắt đầu') + '</button>' :
        st === 'done' ? '<button type="button" class="btn" data-qb="replay" data-id="' + esc(id) + '">Xem lại</button>' : '') + '</article>';
  }

  function render() {
    const info = CHAIN.LOCS[loc], ids = idsAt(loc).filter(visible);
    panel.querySelector('.hu-dialogue-content').innerHTML = '<h2>' + esc(info.name) + '</h2>' +
      (info.desc ? '<p class="hu-dialogue-hint">' + esc(info.desc) + '</p>' : '') +
      (info.rumors?.length ? '<div class="hu-qrumors"><b>Tin đồn</b>' + info.rumors.map(r => '<p>“' + esc(r) + '”</p>').join('') + '</div>' : '') +
      (ids.length ? ids.map(card).join('') : '<p class="hu-dialogue-hint">Chưa có việc gì ở đây. Hãy nghe ngóng thêm.</p>');
  }

  function open(location) {
    if (!CHAIN.LOCS[location]) return;
    loc = location;
    returnFocus = document.activeElement;
    ensure();
    render();
    panel.hidden = false;
    document.body.classList.add('hu-dialogue-open');
    panel.querySelector('.hu-dialogue-frame').focus({ preventScroll: true });
  }

  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    document.body.classList.toggle('hu-dialogue-open', !!document.querySelector('.hu-dialogue:not([hidden]), .hu-scene:not([hidden])'));
    if (returnFocus?.isConnected && !document.querySelector('.hu-scene:not([hidden])')) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }

  function stageScene(questId, stageId) {
    const q = CHAIN.QUESTS[questId], st = CHAIN.STAGES[stageId];
    return {
      lines: H.chainLines(UI.s(), stageId), place: st.place, bg: st.bg,
      choices: st.choices.map(c => ({ id: c.id, text: c.text })),
      onChoose: option => choose(questId, stageId, option)
    };
  }

  async function choose(questId, stageId, option) {
    const choice = CHAIN.STAGES[stageId].choices.find(c => c.id === option);
    const result = await UI.command('questChoose', { quest: questId, stage: stageId, option });
    const react = choice.react || [];
    if (result?.next) {
      const next = stageScene(questId, result.next);
      return { ...next, lines: react.concat(next.lines) };
    }
    const q = CHAIN.QUESTS[questId];
    return { lines: react.concat([{ who: 'narrator', text: 'Hoàn thành: ' + q.name + (q.reward?.stone ? ' · +' + q.reward.stone + ' linh thạch.' : '.') }]), choices: null };
  }

  async function play(id) {
    const s = UI.s();
    if (!['ready', 'active'].includes(stateOf(id)) || !here(id)) return;
    const stageId = H.chainStage(s, id), scene = stageScene(id, stageId);
    const opened = UI.dialogue.openScene({
      id, title: CHAIN.QUESTS[id].name, place: scene.place, scene: { bg: scene.bg, lines: scene.lines },
      choices: scene.choices, onChoose: scene.onChoose,
      onEnd: () => { UI.worldMap?.update?.(); open(CHAIN.QUESTS[id].loc); }
    });
    if (opened) close();
  }

  function replay(id) {
    const session = H.chainReplay(UI.s(), id);
    if (!session) return;
    const wrap = scene => ({ ...scene, onChoose: option => {
      const next = session.choose(option);
      if (next.done) return { ...next, lines: next.lines.concat([{ who: 'narrator', text: 'Đã xem hết phần truyện này. Lựa chọn và phần thưởng đã lưu được giữ nguyên.' }]) };
      return wrap(next);
    } });
    const scene = wrap(session.scene());
    const opened = UI.dialogue.openScene({
      id: 'replay-' + id, title: CHAIN.QUESTS[id].name + ' · Xem lại', place: scene.place,
      scene: { bg: scene.bg, lines: scene.lines }, choices: scene.choices, onChoose: scene.onChoose,
      onEnd: () => open(CHAIN.QUESTS[id].loc)
    });
    if (opened) close();
  }

  UI.questBoard = { open, close, count };
export {};
