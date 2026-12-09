/* HƯ GIỚI · CẢNH BỒI DƯỠNG RIÊNG THEO ĐẠO LỘ */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, UI = root.HU_UI, A = root.HU_ASSETS;
  const { esc, moneyHTML } = UI.kit;
  const SYSTEMS = Object.freeze({
    dan: { art: 'fire', path: 'Đan tu', modes: ['temper'], hint: 'Chọn hỏa chủng, khống hỏa hoặc ôn dưỡng để tôi luyện linh hỏa.' },
    kiem: { art: 'sword', path: 'Kiếm tu', modes: ['temper', 'inscribe'], hint: 'Chạm một đạo văn quanh kiếm để xem hiệu lực và khắc văn.' },
    phap: { art: 'seal', path: 'Pháp tu', modes: ['refine'], hint: 'Tinh luyện từng phần đạo ấn để nâng độ tinh xảo của thuật pháp.' },
    the: { art: 'bone', path: 'Thể tu', modes: ['temper', 'inscribe'], hint: 'Chạm một phần linh cốt trên đạo thân để tôi cốt hoặc khắc văn.' }
  });
  const STAGES = Object.freeze([
    { realm: 0, name: 'Luyện Khí' }, { realm: 2, name: 'Kim Đan' }, { realm: 4, name: 'Hóa Thần' },
    { realm: 5, name: 'Linh Giới' }, { realm: 9, name: 'Tiên Giới' }
  ]);
  const PARTS = Object.freeze([
    { id: 'head', name: 'Đầu Cốt', x: 50, y: 18 },
    { id: 'torso', name: 'Thân Cốt', x: 50, y: 43 },
    { id: 'left_arm', name: 'Tả Tí Cốt', x: 76, y: 57 },
    { id: 'right_arm', name: 'Hữu Tí Cốt', x: 24, y: 57 },
    { id: 'left_leg', name: 'Tả Thối Cốt', x: 73, y: 82 },
    { id: 'right_leg', name: 'Hữu Thối Cốt', x: 27, y: 82 }
  ]);
  const RUNE_POSITIONS = [[17,23],[83,23],[12,51],[88,51],[50,87]];
  const FOCUS_POSITIONS = [[17,31],[83,31],[50,86]];
  const choices = new Map();
  let pending = '';
  const info = () => UI.g().cultivationInfo?.() || null;
  const label = () => info()?.name || 'Tu luyện';
  const modeName = (mode, id) => mode === 'inscribe' ? 'Khắc văn' : mode === 'refine' ? 'Độ tinh xảo' : id === 'the' ? 'Tôi cốt' : 'Tôi luyện';
  const trackMode = (track, current) => track.mode || SYSTEMS[current.id]?.modes[0] || 'temper';
  const stageFor = realm => STAGES.reduce((stage, item, index) => realm >= item.realm ? index : stage, 0);
  const ownerKey = current => [UI.session?.accountId || '', UI.session?.playerId || '', UI.s().created || '', current.id].join(':');
  function selection(current) {
    const config = SYSTEMS[current.id];
    const key = ownerKey(current);
    if (!choices.has(key)) {
      if (choices.size >= 12) choices.delete(choices.keys().next().value);
      choices.set(key, { mode: config.modes[0], part: 'torso', rune: 'rune_phong', focus: {} });
    }
    const view = choices.get(key);
    if (!config.modes.includes(view.mode)) view.mode = config.modes[0];
    return view;
  }
  function selected(current, view) {
    const tracks = current.tracks.filter(track => trackMode(track, current) === view.mode);
    if (current.id === 'the') return tracks.find(track => track.part === view.part) || tracks[0];
    if (view.mode === 'inscribe') return tracks.find(track => track.id === view.rune) || tracks[0];
    return tracks.find(track => track.id === view.focus[view.mode]) || tracks[0];
  }
  function signature() {
    const current = info(), s = UI.s();
    if (!current || !SYSTEMS[current.id]) return [s.path, s.branch, 'none'].join('|');
    const view = selection(current);
    return [ownerKey(current), s.path, s.branch, s.realm, s.gender, JSON.stringify(s.cultivation || {}),
      JSON.stringify(view), pending, current.tracks.map(track => track.id + ':' + track.canUpgrade + ':' + track.reason).join(',')].join('|');
  }
  const data = (system, key, value) => ' data-system="' + esc(system) + '" data-' + key + '="' + esc(value) + '"';
  function restoreFocus(id) {
    if (!id) return;
    const target = UI.kit.$(id);
    (target && !target.disabled ? target : UI.kit.$('cultivationFocusTitle'))?.focus?.({ preventScroll: true });
  }
  function refresh(target) {
    UI.refresh();
    restoreFocus(target);
  }
  function modeSwitch(current, view) {
    const modes = SYSTEMS[current.id].modes;
    if (modes.length === 1) return '<p class="cultivation-operation-label">' + esc(modeName(view.mode, current.id)) + '</p>';
    return '<div class="cultivation-modes" role="group" aria-label="Phương thức bồi dưỡng">' + modes.map(mode =>
      '<button type="button" id="cultivationMode-' + mode + '" class="' + (view.mode === mode ? 'is-active' : '') +
      '" data-act="cultivationMode"' + data(current.id, 'mode', mode) + ' aria-pressed="' + (view.mode === mode) + '">' +
      UI.kit.icon(mode === 'inscribe' ? '✎' : '⚒') + '<span>' + esc(modeName(mode, current.id)) + '</span></button>').join('') + '</div>';
  }
  function node({ id, title, glyph, level, max, x, y, active, action, attrs, body = false }) {
    return '<button type="button" id="' + esc(id) + '" class="cultivation-node' + (body ? ' cultivation-bone-node' : '') +
      (active ? ' is-selected' : '') + (level > 0 ? ' is-etched' : '') + '" style="--node-x:' + x + '%;--node-y:' + y +
      '%" data-act="' + action + '"' + attrs + ' aria-pressed="' + active + '" aria-label="' +
      esc(title + ' · cấp ' + level + ' trên ' + max) + '" title="' + esc(title) + '"><span class="cultivation-node-glyph" aria-hidden="true">' +
      esc(glyph) + '</span><span class="cultivation-node-label">' + esc(title) +
      '</span><span class="cultivation-node-level" aria-hidden="true">' + level + '/' + max + '</span></button>';
  }
  function sceneNodes(current, view) {
    if (current.id === 'the') return PARTS.map(part => {
      const track = current.tracks.find(t => t.part === part.id && trackMode(t, current) === view.mode);
      const rune = current.tracks.find(t => t.part === part.id && trackMode(t, current) === 'inscribe');
      return node({ id: 'cultivationPart-' + part.id, title: part.name, glyph: rune?.glyph || '骨',
        level: track?.level || 0, max: track?.max || 20, x: part.x, y: part.y, active: view.part === part.id,
        action: 'cultivationPart', attrs: data(current.id, 'part', part.id), body: true });
    }).join('');
    if (current.id === 'kiem') return current.tracks.filter(t => trackMode(t, current) === 'inscribe').map((track, index) => {
      const position = RUNE_POSITIONS[index % RUNE_POSITIONS.length];
      return node({ id: 'cultivationRune-' + track.id, title: track.name, glyph: track.glyph || '文',
        level: track.level, max: track.max, x: position[0], y: position[1],
        active: view.mode === 'inscribe' && selected(current, view)?.id === track.id,
        action: 'cultivationRune', attrs: data(current.id, 'rune', track.id) });
    }).join('');
    return current.tracks.map((track, index) => {
      const position = FOCUS_POSITIONS[index % FOCUS_POSITIONS.length];
      const glyph = track.glyph || (current.id === 'dan' ? ['火','控','生'][index] : ['文','印','心'][index]);
      return node({ id: 'cultivationFocus-' + track.id, title: track.name, glyph, level: track.level, max: track.max,
        x: position[0], y: position[1], active: selected(current, view)?.id === track.id,
        action: 'cultivationFocus', attrs: data(current.id, 'focus', track.id) });
    }).join('');
  }
  function milestones(stage) {
    return '<ol class="cultivation-milestones" aria-label="Năm mốc tiến hóa">' + STAGES.map((item, index) =>
      '<li class="' + (index === stage ? 'is-current' : index < stage ? 'is-unlocked' : 'is-locked') + '"' +
      (index === stage ? ' aria-current="step"' : '') + '><span class="cultivation-milestone-mark" aria-hidden="true">' +
      (index < stage ? '✓' : index + 1) + '</span><span>' + item.name + '</span></li>').join('') + '</ol>';
  }
  function trackPicker(current, view) {
    if (current.id === 'the' || view.mode === 'inscribe') return '';
    const tracks = current.tracks.filter(track => trackMode(track, current) === view.mode), active = selected(current, view);
    return '<div class="cultivation-track-picker" role="group" aria-label="Chọn phần bồi dưỡng">' + tracks.map(track =>
      '<button type="button" id="cultivationPicker-' + esc(track.id) + '" class="' + (track.id === active?.id ? 'is-active' : '') + '" data-act="cultivationFocus"' +
      data(current.id, 'focus', track.id) + ' aria-pressed="' + (track.id === active?.id) + '"><span>' +
      esc(track.name) + '</span><small>' + track.level + '/' + track.max + '</small></button>').join('') + '</div>';
  }
  function detail(current, view) {
    const track = selected(current, view);
    if (!track) return '<section class="cultivation-detail"><p class="info-note">Chưa có pháp môn để bồi dưỡng.</p></section>';
    const part = current.id === 'the' ? PARTS.find(item => item.id === view.part) : null;
    const operation = modeName(view.mode, current.id);
    const progress = Math.min(100, track.level / track.max * 100);
    const limit = Math.min(100, track.cap / track.max * 100);
    const working = !!pending;
    const verb = view.mode === 'inscribe' ? 'Khắc văn' : view.mode === 'refine' ? 'Tinh luyện' : current.id === 'the' ? 'Tôi cốt' : 'Tôi luyện';
    const busyLabel = view.mode === 'inscribe' ? 'Đang khắc văn…' : view.mode === 'refine' ? 'Đang tinh luyện…' : current.id === 'the' ? 'Đang tôi cốt…' : 'Đang tôi luyện…';
    return '<section class="cultivation-detail" id="cultivationDetail" data-selected-track="' + esc(track.id) + '" aria-labelledby="cultivationFocusTitle">' +
      modeSwitch(current, view) + trackPicker(current, view) +
      '<header class="cultivation-detail-heading"><span class="cultivation-detail-glyph" aria-hidden="true">' + esc(track.glyph || (view.mode === 'inscribe' ? '文' : current.id === 'dan' ? '火' : current.id === 'the' ? '骨' : '印')) +
      '</span><div><p class="cultivation-detail-kicker">' + esc(part ? part.name + ' · ' + operation : operation) +
      '</p><h4 id="cultivationFocusTitle" tabindex="-1">' + esc(track.name) + '</h4></div><b class="cultivation-level">' + track.level +
      '<small> / ' + track.max + '</small></b></header>' +
      '<p class="cultivation-track-desc">' + esc(track.description) + '</p>' +
      '<div class="cultivation-progress" role="progressbar" aria-label="' + esc(track.name) + '" aria-valuemin="0" aria-valuemax="' + track.max +
      '" aria-valuenow="' + track.level + '"><i style="width:' + progress + '%"></i><span style="left:' + limit + '%" title="Giới hạn cảnh giới hiện tại"></span></div>' +
      '<p class="cultivation-limit">Giới hạn cảnh giới <b>' + track.cap + ' / ' + track.max + '</b></p>' +
      '<dl class="cultivation-effects"><div><dt>Đang có</dt><dd>' + esc(track.effect) + '</dd></div>' +
      '<div><dt>Bước kế</dt><dd>' + esc(track.nextEffect || 'Đã đạt viên mãn') + '</dd></div></dl>' +
      '<div class="cultivation-upgrade"><div class="cultivation-cost"><span>Chi phí</span><b>' +
      (track.cost == null ? 'Viên mãn' : moneyHTML(track.cost)) + '</b></div>' +
      '<button type="button" id="cultivationUpgrade" class="btn btn-gold" data-act="upgradeCultivation"' +
      data(current.id, 'track', track.id) + ' ' + (!track.canUpgrade || working ? 'disabled' : '') + '>' +
      esc(working ? busyLabel : track.cost == null ? 'Đã viên mãn' : verb) + '</button></div>' +
      (!track.canUpgrade ? '<p class="cultivation-block" role="note">' + esc(track.reason || 'Chưa đủ điều kiện nâng cấp.') + '</p>' : '') +
      '<p class="cultivation-detail-note">' + esc(current.id === 'the' ? 'Mỗi phần cốt có tiến độ Tôi cốt và Khắc văn riêng.' : view.mode === 'inscribe' ? 'Mỗi đạo văn có cấp khắc và hiệu lực riêng.' : current.id === 'phap' ? 'Tinh luyện đạo văn, linh ấn và ấn tâm để hoàn thiện Đạo Ấn.' : 'Hiệu lực được áp dụng ngay sau mỗi lần tôi luyện.') + '</p></section>';
  }
  function render() {
    const current = info();
    if (!current || !SYSTEMS[current.id]) return '<section class="path-cultivation" data-cultivation="none"><h3>Chưa định đạo lộ</h3>' +
      '<p class="info-note">Hãy chọn đạo lộ tại Vấn Đạo Đài để mở pháp môn bồi dưỡng riêng.</p></section>';
    const config = SYSTEMS[current.id], view = selection(current), s = UI.s(), stage = stageFor(s.realm);
    const gender = s.gender === 'nu' ? 'nu' : 'nam';
    const art = A.cultivationArt(config.art, gender, stage);
    const total = current.tracks.reduce((sum, track) => sum + track.level, 0);
    return '<section class="path-cultivation" data-cultivation="' + config.art + '" data-cultivation-signature="' + esc(signature()) + '" aria-labelledby="cultivationTitle">' +
      '<header class="cultivation-heading"><div><span class="eyebrow">' + config.path + ' · Bồi dưỡng bản mệnh</span>' +
      '<h3 id="cultivationTitle">' + esc(current.name) + '</h3><p>' + esc(current.description) + '</p></div>' +
      '<span class="cultivation-realm-badge">' + STAGES[stage].name + '</span></header>' +
      '<div class="cultivation-layout"><div class="cultivation-scene">' +
      '<div class="cultivation-scene-caption"><span>Hình thái ' + (stage + 1) + ' / 5</span><span>' + total + ' bậc bồi dưỡng</span></div>' +
      '<figure class="cultivation-visual" data-cultivation-art="' + config.art + '" data-stage="' + stage + '" data-gender="' + gender + '">' +
      '<div class="cultivation-orbit cultivation-orbit-outer" aria-hidden="true"></div><div class="cultivation-orbit cultivation-orbit-inner" aria-hidden="true"></div>' +
      '<div class="cultivation-art-aura" aria-hidden="true"></div><img class="cultivation-art-image" src="' + esc(art) + '" alt="' +
      esc(current.name + ' · ' + STAGES[stage].name + (config.art === 'bone' ? ' · đạo thân ngồi thiền màu vàng' : '')) +
      '" decoding="async">' +
      (config.art === 'bone' ? '<svg class="cultivation-bone-lines" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 18V43M50 43L24 57M50 43L76 57M50 43L27 82M50 43L73 82"/></svg>' : '') +
      sceneNodes(current, view) + '</figure>' + milestones(stage) + '<p class="cultivation-scene-hint">' + esc(config.hint) + '</p></div>' +
      detail(current, view) + '</div></section>';
  }
  function update() {
    const panel = root.document?.querySelector?.('.path-cultivation');
    if (!panel || panel.dataset.cultivation === 'none' || panel.dataset.cultivationSignature === signature()) return;
    const active = root.document.activeElement;
    const focusId = panel.contains(active) ? active?.id : '';
    panel.outerHTML = render();
    restoreFocus(focusId);
  }
  function context(data) {
    const current = info();
    return current && SYSTEMS[current.id] && current.id === data.system ? current : null;
  }
  UI.action('cultivationMode', (element, data = {}) => {
    const current = context(data);
    if (!current || !SYSTEMS[current.id].modes.includes(data.mode)) return UI.KEEP;
    selection(current).mode = data.mode;
    refresh('cultivationMode-' + data.mode);
    return UI.KEEP;
  });
  UI.action('cultivationPart', (element, data = {}) => {
    const current = context(data);
    if (!current || current.id !== 'the' || !PARTS.some(part => part.id === data.part)) return UI.KEEP;
    selection(current).part = data.part;
    refresh('cultivationPart-' + data.part);
    return UI.KEEP;
  });
  UI.action('cultivationRune', (element, data = {}) => {
    const current = context(data);
    if (!current || current.id !== 'kiem' || !current.tracks.some(track => track.id === data.rune && trackMode(track, current) === 'inscribe')) return UI.KEEP;
    const view = selection(current);
    view.mode = 'inscribe'; view.rune = data.rune;
    refresh('cultivationRune-' + data.rune);
    return UI.KEEP;
  });
  UI.action('cultivationFocus', (element, data = {}) => {
    const current = context(data), track = current?.tracks.find(item => item.id === data.focus);
    if (!current || !track || current.id === 'the' || trackMode(track, current) === 'inscribe') return UI.KEEP;
    const view = selection(current);
    view.mode = trackMode(track, current); view.focus[view.mode] = track.id;
    refresh(element?.id || 'cultivationPicker-' + track.id);
    return UI.KEEP;
  });
  UI.action('upgradeCultivation', async (element, data = {}) => {
    const system = String(data.system || element?.dataset?.system || '');
    const trackId = String(data.track || element?.dataset?.track || '');
    const current = info(), track = current?.tracks.find(item => item.id === trackId && item.canUpgrade);
    if (pending) return UI.KEEP;
    if (!current || current.id !== system || !track) { UI.refresh(); return UI.KEEP; }
    pending = ownerKey(current) + ':' + trackId;
    refresh();
    try {
      await UI.command('upgradeCultivation', { system, track: trackId });
      UI.toast('Đã ' + (trackMode(track, current) === 'inscribe' ? 'khắc văn ' : trackMode(track, current) === 'refine' ? 'tinh luyện ' : current.id === 'the' ? 'tôi cốt ' : 'tôi luyện ') + track.name + '.', { type: 'success', title: current.name });
    } catch (error) {
      UI.toast(error?.message || 'Chưa thể bồi dưỡng pháp môn này.', { type: 'danger', title: current.name });
    } finally {
      pending = '';
      refresh('cultivationUpgrade');
    }
    return UI.KEEP;
  });
  UI.pathCultivation = Object.freeze({ info, label, signature, render, update });
export {};
