/* HƯ GIỚI · Khung hội thoại NPC, chỉ đọc state và gửi UI.command. */
import { createDialogueTyper } from './dialogue-typewriter.js';
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, UI = root.HU_UI, L = root.HU_LABELS;
  const { esc } = UI.kit;
  const tiers = [['stranger', 0, 'Sơ giao'], ['familiar', 20, 'Quen biết'], ['confidant', 55, 'Tri kỷ']];
  let panel = null, current = null, returnFocus = null;
  const story = H.STORY;
  const npcTyper = createDialogueTyper({ isReduced: () => !!UI.isReduced?.() });
  const sceneTyper = createDialogueTyper({ isReduced: () => !!UI.isReduced?.() });

  const npcById = id => H.DESIGN.npc[id];
  const topicById = (npcId, id) => Object.values(story.NPCS[npcId] || {}).find(x => x.id === id);

  function ensure() {
    if (panel) return panel;
    panel = document.createElement('section');
    panel.className = 'hu-dialogue';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Vạn Giới Đối Thoại');
    panel.innerHTML = '<div class="hu-dialogue-shade" data-dialogue="close"></div>' +
      '<div class="hu-dialogue-stack"><div class="hu-dialogue-choices" role="group" aria-label="Lựa chọn lời đáp" hidden></div>' +
      '<div class="hu-dialogue-stage"><img class="hu-dialogue-face" alt="" width="240" height="240" decoding="async" hidden>' +
      '<div class="hu-dialogue-frame" tabindex="-1"><header class="hu-dialogue-head">' +
      '<span class="eyebrow gold">Vạn giới đối thoại</span>' +
      '<button type="button" class="text-btn" data-dialogue="close" aria-label="Đóng hội thoại">✕ Đóng</button></header>' +
      '<header class="hu-dialogue-caption" hidden><b class="hu-dialogue-who"></b></header>' +
      '<div class="hu-dialogue-content"></div></div></div></div>';
    document.body.append(panel);
    panel.addEventListener('click', event => {
      const b = event.target.closest('[data-dialogue]');
      if (!b || b.disabled) return;
      event.preventDefault();
      const action = b.dataset.dialogue;
      if (action === 'close') close();
      else if (action === 'next') UI.safe(() => next());
      else if (action === 'reveal') npcTyper.finish();
      else if (action === 'topic') openTopic(b.dataset.id);
      else if (action === 'answer') UI.safe(() => answer(b.dataset.option));
      else if (action === 'topics' && current?.npcId) showTopics(current.npcId);
    });
    return panel;
  }

  function show(html, choices = '', actor = null) {
    npcTyper.cancel();
    const host = ensure(), options = host.querySelector('.hu-dialogue-choices');
    host.classList.toggle('is-conversation', !!actor);
    host.dataset.speaker = actor?.kind || 'narrator';
    host.dataset.portrait = String(!!actor?.face);
    host.dataset.choosing = String(!!choices);
    const face = host.querySelector('.hu-dialogue-face');
    face.hidden = !actor?.face;
    if (actor?.face && face.getAttribute('src') !== actor.face) face.src = actor.face;
    face.alt = actor?.name || '';
    const caption = host.querySelector('.hu-dialogue-caption');
    caption.hidden = !actor?.name;
    caption.querySelector('.hu-dialogue-who').innerHTML = actor?.name && L && actor.kind !== 'narrator'
      ? L.span(actor.name, 'role', actor.kind, { variant: 'name' }) : esc(actor?.name || '');
    const content = host.querySelector('.hu-dialogue-content');
    content.innerHTML = html;
    content.scrollTop = 0;
    options.innerHTML = choices;
    options.hidden = !choices;
    options.removeAttribute('aria-busy');
    panel.hidden = false;
    document.body.classList.add('hu-dialogue-open');
    host.querySelector('.hu-dialogue-stack').scrollTop = 0;
    options.scrollTop = 0;
    (options.querySelector('button') || panel.querySelector('.hu-dialogue-frame')).focus({ preventScroll: true });
  }

  function close() {
    if (!panel || panel.hidden) return;
    npcTyper.cancel();
    current = null;
    panel.hidden = true;
    syncDialogueLock();
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }

  function openNpc(npcId) {
    if (!npcById(npcId) || !story.NPCS[npcId]) return;
    if (!current) returnFocus = document.activeElement;
    showTopics(npcId);
  }

  function showTopics(npcId) {
    const npc = npcById(npcId);
    if (!npc) return close();
    const affinity = UI.s().npcAffinities[npcId] || 0;
    current = { npcId, type: 'topics' };
    const portrait = '<img class="hu-dialogue-portrait" src="' + esc(npc.ảnh) +
      '" alt="' + esc(npc['tên NPC']) + '" loading="lazy" decoding="async">';
    const topics = tiers.map(([tier, min, label]) => {
      const scene = story.NPCS[npcId][tier], locked = affinity < min;
      return '<button type="button" class="hu-dialogue-topic ' + (locked ? 'locked' : '') +
        '" data-dialogue="topic" data-id="' + esc(scene.id) + '"' + (locked ? ' disabled' : '') + '>' +
        '<b>' + esc(scene.title) + '</b><small>' +
        (locked ? 'Cần thiện cảm ' + min : label + (UI.s().story.read[scene.id] ? ' · Đã nghe' : ' · Chưa nghe')) +
        '</small></button>';
    }).join('');
    const npcName = L ? L.span(npc['tên NPC'], 'role', 'npc', { variant: 'name' }) : esc(npc['tên NPC']);
    show('<div class="hu-dialogue-topic-head">' + portrait +
      '<div><span class="eyebrow gold">Kỳ nhân hạ giới</span><h2>' + npcName +
      '</h2><p>' + esc(npc['bối cảnh']) + '</p><small>Thiện cảm ' + affinity + '/100</small></div></div>' +
      '<p class="hu-dialogue-hint">Chọn chủ đề để hỏi chuyện. Những chuyện thầm kín chỉ mở khi đôi bên đủ tin cậy.</p>' +
      '<div class="hu-dialogue-topics">' + topics + '</div>');
  }

  function openTopic(id) {
    const npcId = current?.npcId, scene = topicById(npcId, id);
    if (!scene) return;
    const index = tiers.findIndex(([tier]) => story.NPCS[npcId][tier]?.id === id);
    if (index < 0 || (UI.s().npcAffinities[npcId] || 0) < tiers[index][1]) return;
    current = { type: 'npc', npcId, entry: scene, index: 0 };
    renderLine();
  }

  function renderLine() {
    if (!current?.entry) return;
    const { entry, index, npcId } = current;
    const npc = npcById(npcId);
    const line = entry.lines[index];
    const who = line.who === 'player' ? UI.s().name : line.who === 'npc' ? npc['tên NPC'] : 'Lời dẫn';
    const back = '<button type="button" class="btn btn-outline" data-dialogue="topics">Chủ đề</button>';
    const nextLabel = ((index === entry.lines.length - 1) ? 'Tiếp tục' : 'Lời tiếp') + ' ›';
    show('<div class="hu-dialogue-line"><div class="hu-dialogue-speech" data-dialogue="next">' +
      '<p>' + esc(line.text) + '</p></div></div>' +
      '<div class="hu-dialogue-actions"><span class="hu-dialogue-typing-hint">Bấm để hiện hết câu</span>' + back +
      '<button type="button" class="btn btn-gold" data-dialogue="next">Hiện hết ›</button></div>', '', {
        kind: speakerKind(line.who, line), name: who, face: portraitOf(line.who, line, npc)
      });
    npcTyper.start(panel.querySelector('.hu-dialogue-speech p'), line.text, () => {
      panel.querySelector('button[data-dialogue="next"]').textContent = nextLabel;
      panel.querySelector('.hu-dialogue-typing-hint').textContent = '';
    });
  }

  async function next() {
    if (npcTyper.finish()) return;
    if (!current?.entry || current.busy) return;
    const active = current, { entry, npcId } = active;
    if (current.type === 'npc' && current.index < entry.lines.length - 1) {
      current.index++; return renderLine();
    }
    const selected = UI.s().story.flags[entry.id];
    if (!UI.s().story.read[entry.id]) {
      active.busy = true;
      try { await UI.command('storyMark', { id: entry.id }); }
      finally { active.busy = false; }
      if (current !== active) return;
    }
    if (entry.choices?.length && !selected) return renderChoices();
    if (selected) return renderReply(entry.choices.find(x => x.id === selected)?.reply || '');
    if (current.type === 'npc') showTopics(npcId); else close();
  }

  function renderChoices() {
    const entry = current.entry;
    const npc = npcById(current.npcId);
    show('<span class="eyebrow gold">Lời đáp</span><h2>' + esc(entry.title) + '</h2>' +
      '<p class="hu-dialogue-hint">Chọn lời đáp phía trên. Lời đáp sẽ được ghi nhớ cho đạo thân này.</p>' +
      '<button type="button" class="btn btn-outline" data-dialogue="' + (current.type === 'npc' ? 'topics' : 'close') + '">Để sau</button>',
      entry.choices.map(choice => '<button type="button" class="hu-dialogue-topic" data-dialogue="answer" data-option="' +
        esc(choice.id) + '"><b>' + esc(choice.label) + '</b></button>').join(''), {
          kind: 'npc', name: npc?.['tên NPC'] || '', face: npc?.ảnh || ''
        });
  }

  async function answer(option) {
    const active = current, choice = active?.entry?.choices?.find(x => x.id === option);
    if (!choice || active.busy) return;
    const options = panel.querySelector('.hu-dialogue-choices');
    active.busy = true;
    options.setAttribute('aria-busy', 'true');
    options.querySelectorAll('button').forEach(b => { b.disabled = true; });
    try {
      await UI.command('storyMark', { id: active.entry.id, option });
      if (current === active) renderReply(choice.reply);
    } finally {
      active.busy = false;
      if (current === active) {
        options.removeAttribute('aria-busy');
        options.querySelectorAll('button').forEach(b => { b.disabled = false; });
      }
    }
  }

  function renderReply(reply) {
    if (!current) return;
    const npc = npcById(current.npcId);
    show('<span class="eyebrow gold">Đã ghi nhận</span><h2>' + esc(current.entry.title) +
      '</h2><p class="hu-dialogue-reply" data-dialogue="reveal">' + esc(reply) + '</p>' +
      '<div class="hu-dialogue-actions">' +
      (current.type === 'npc' ? '<button type="button" class="btn btn-gold" data-dialogue="topics">Trở lại chủ đề</button>' :
        '<button type="button" class="btn btn-gold" data-dialogue="close">Khép lại</button>') + '</div>', '', {
          kind: 'npc', name: npc?.['tên NPC'] || '', face: npc?.ảnh || ''
        });
    npcTyper.start(panel.querySelector('.hu-dialogue-reply'), reply);
  }

  document.addEventListener('keydown', event => {
    if (!panel || panel.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close(); }
    else if ((event.key === ' ' || event.key === 'Enter') && !event.target.closest?.('button')) {
      if (npcTyper.typing || panel.querySelector('button[data-dialogue="next"]')) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (!event.repeat) UI.safe(() => next());
      }
    }
    else if (/^[1-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat &&
      !event.target.closest?.('input, textarea, select')) {
      const pick = [...panel.querySelectorAll('.hu-dialogue-choices:not([hidden]) [data-dialogue="answer"]:not(:disabled)')][Number(event.key) - 1];
      if (pick) { event.preventDefault(); event.stopImmediatePropagation(); pick.click(); }
    }
    if (event.key !== 'Tab') return;
    const buttons = [...panel.querySelectorAll('button:not(:disabled)')];
    if (!buttons.length) return;
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }, true);


  /* Màn hội thoại cảnh: ảnh nền địa điểm và lời thoại từng câu (dùng cho truyện mở đầu). */
  let scenePanel = null, scene = null, sceneReturn = null;
  const SCENE_BG = 'media/assets/backgrounds/story/';
  const SCENE_NPC = 'media/assets/characters/npcs/ha_gioi/';

  function syncDialogueLock() {
    document.body.classList.toggle('hu-dialogue-open', !!document.querySelector('.hu-dialogue:not([hidden]), .hu-scene:not([hidden])'));
  }

  /* Nhân vật chính bên trái, NPC bên phải; lời dẫn dùng toàn chiều rộng. */
  const FACE_BASE = 'media/assets/characters/';
  const speakerKind = (who, line) => who === 'player' || line?.face === '@hero' ? 'player'
    : !who || who === 'narrator' ? 'narrator' : 'npc';
  function portraitOf(who, line, npc = null) {
    if (speakerKind(who, line) === 'narrator') return '';
    /* Lời thoại có thể mang sẵn đường dẫn ảnh (luồng mở đầu); '@hero' là chân dung đạo thân hiện tại. */
    if (speakerKind(who, line) === 'player') {
      const s = UI.s();
      return root.HU_ASSETS?.heroPortrait?.(s.gender, s.realm, s.path) || FACE_BASE + 'player/' +
        (s.path === 'the' ? 'the_tu/' : '') + (s.gender === 'nu' ? 'nu' : 'nam') + '/chan_dung.webp';
    }
    if (who === 'npc' && npc) return npc.ảnh;
    if (line?.face && /^[a-z0-9_/]+\.(webp|gif)$/.test(line.face)) return FACE_BASE + line.face;
    const portraits = H.STORY?.PORTRAITS || {};
    return Object.hasOwn(portraits, who) ? SCENE_NPC + portraits[who] + '.webp' : '';
  }

  function ensureScene() {
    if (scenePanel) return scenePanel;
    scenePanel = document.createElement('section');
    scenePanel.className = 'hu-scene';
    scenePanel.hidden = true;
    scenePanel.setAttribute('role', 'dialog');
    scenePanel.setAttribute('aria-modal', 'true');
    scenePanel.innerHTML = '<div class="hu-scene-bg"></div><div class="hu-scene-vignette"></div>' +
      '<header class="hu-scene-head"><span class="hu-scene-place"></span>' +
      '<span class="hu-scene-tools"><button type="button" class="text-btn" data-scene="skip">Bỏ qua ›»</button>' +
      '<button type="button" class="text-btn" data-scene="close" aria-label="Đóng hội thoại">✕</button></span></header>' +
      '<div class="hu-scene-dock"><div class="hu-scene-above">' +
      '<div class="hu-scene-choices" role="group" aria-label="Lựa chọn lời đáp" hidden></div></div>' +
      '<div class="hu-scene-stage"><img class="hu-scene-face" alt="" width="240" height="240" decoding="async" hidden>' +
      '<div class="hu-scene-box" tabindex="-1" data-scene="next"></div></div></div>';
    document.body.append(scenePanel);
    scenePanel.addEventListener('click', event => {
      const el = event.target.closest('[data-scene]');
      if (!el || el.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      const action = el.dataset.scene;
      if (action === 'close') { event.stopPropagation(); closeScene(); }
      else if (action === 'skip') { event.stopPropagation(); scene.index = scene.lines.length; renderScene(); }
      else if (action === 'next') sceneNext();
      else if (action === 'choice') { event.stopPropagation(); UI.safe(() => sceneChoose(el.dataset.option)); }
    });
    return scenePanel;
  }

  function closeScene() {
    if (!scenePanel || scenePanel.hidden) return;
    sceneTyper.cancel();
    scenePanel.hidden = true;
    const onEnd = scene?.onEnd;
    scene = null;
    syncDialogueLock();
    if (sceneReturn?.isConnected) sceneReturn.focus({ preventScroll: true });
    sceneReturn = null;
    if (typeof onEnd === 'function') UI.safe(() => onEnd());
  }

  function sceneWho(who) {
    if (!who || who === 'narrator') return '';
    return who === 'player' ? UI.s().name : who;
  }

  function setFace(src, name) {
    const img = scenePanel.querySelector('.hu-scene-face');
    img.hidden = !src;
    if (src && img.getAttribute('src') !== src) img.src = src;
    img.alt = name || '';
  }

  function renderScene() {
    if (!scene) return;
    sceneTyper.cancel();
    const panel = ensureScene(), box = panel.querySelector('.hu-scene-box');
    const choices = panel.querySelector('.hu-scene-choices');
    panel.querySelector('.hu-scene-bg').style.backgroundImage = 'url("' + SCENE_BG + scene.bg + '.webp")';
    panel.querySelector('.hu-scene-place').textContent = scene.place || '';
    const lines = scene.lines, last = scene.index >= lines.length;
    const choosing = last && !!scene.choices?.length;
    if (last && !choosing) return closeScene();
    choices.hidden = !choosing;
    panel.dataset.choosing = String(choosing);
    choices.removeAttribute('aria-busy');
    choices.innerHTML = choosing ? scene.choices.map(c =>
      '<button type="button" class="hu-scene-choice" data-scene="choice" data-option="' + esc(c.id) + '"><span>' +
      esc(c.text) + '</span></button>').join('') : '';
    panel.querySelector('[data-scene="skip"]').hidden = choosing;
    box.dataset.scene = choosing ? 'wait' : 'next';
    box.tabIndex = choosing ? -1 : 0;
    box.setAttribute('role', choosing ? 'group' : 'button');
    box.setAttribute('aria-label', choosing ? 'Nội dung hội thoại' : 'Tiếp tục hội thoại');
    box.setAttribute('aria-describedby', 'huSceneText');
    {
      const line = lines[Math.min(scene.index, lines.length - 1)], who = sceneWho(line.who);
      const face = portraitOf(line.who, line);
      panel.dataset.speaker = speakerKind(line.who, line);
      panel.dataset.portrait = String(!!face);
      setFace(face, who);
      box.innerHTML = '<header class="hu-scene-caption"><b class="hu-scene-who">' + esc(who || 'Lời dẫn') + '</b></header>' +
        '<div class="hu-scene-content"><p id="huSceneText" class="hu-scene-text' + (who ? '' : ' narr') + '">' + esc(line.text) + '</p>' +
        '<span class="hu-scene-more">' + (choosing ? 'Chọn lời đáp phía trên' : 'Nhấn để hiện hết câu') + '</span></div>';
      if (!choosing) sceneTyper.start(box.querySelector('.hu-scene-text'), line.text, () => {
        box.querySelector('.hu-scene-more').innerHTML = 'Nhấn để tiếp tục <span aria-hidden="true">›</span>';
      });
    }
    panel.querySelector('.hu-scene-dock').scrollTop = 0;
    choices.scrollTop = 0;
    (choices.querySelector('button') || box).focus({ preventScroll: true });
  }

  /* Chọn một lời đáp: onChoose trả { lines, choices, place, bg, onChoose } để nói tiếp, hoặc rỗng để kết thúc. */
  async function sceneChoose(option) {
    if (!scene?.choices?.some(c => c.id === option) || scene.busy) return;
    const active = scene, choices = scenePanel.querySelector('.hu-scene-choices');
    active.busy = true;
    choices.setAttribute('aria-busy', 'true');
    scenePanel.querySelector('.hu-scene-more').textContent = 'Đang ghi nhận lựa chọn…';
    const buttons = scenePanel.querySelectorAll('.hu-scene-choice');
    buttons.forEach(b => { b.disabled = true; });
    let next = null;
    try { next = await active.onChoose?.(option); }
    catch (error) {
      if (scene === active) {
        active.busy = false;
        choices.removeAttribute('aria-busy');
        buttons.forEach(b => { b.disabled = false; });
        scenePanel.querySelector('.hu-scene-more').textContent = 'Chọn lời đáp phía trên';
      }
      throw error;
    }
    if (scene !== active) return;
    active.busy = false;
    if (!next?.lines?.length) { scene.choices = null; scene.index = scene.lines.length; return closeScene(); }
    scene.lines = next.lines; scene.choices = next.choices || null; scene.index = 0;
    if (next.place) scene.place = next.place;
    if (next.bg && /^[a-z0-9_]+$/.test(next.bg)) scene.bg = next.bg;
    if (next.onChoose) scene.onChoose = next.onChoose;
    renderScene();
  }

  function sceneNext() {
    if (sceneTyper.finish()) return;
    if (!scene || scene.index >= scene.lines.length) return;
    scene.index++;
    renderScene();
  }

  /* options: { id, title, place, scene:{bg,lines}, plain, onEnd, choices:[{id,text}], onChoose(id) } */
  function openScene(options) {
    const data = options?.scene;
    if (!data?.lines?.length || !/^[a-z0-9_]+$/.test(data.bg || '')) return false;
    sceneReturn = document.activeElement;
    scene = { id: options.id, title: options.title, place: options.place, bg: data.bg, lines: data.lines,
      index: 0, plain: !!options.plain, onEnd: options.onEnd, choices: options.choices || null, onChoose: options.onChoose };
    ensureScene().hidden = false;
    scenePanel.setAttribute('aria-label', options.title || options.place || 'Hội thoại');
    document.body.classList.add('hu-dialogue-open');
    renderScene();
    return true;
  }

  document.addEventListener('keydown', event => {
    if (!scenePanel || scenePanel.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); closeScene(); }
    else if (event.key === 'Tab') {
      const controls = [...scenePanel.querySelectorAll('button:not(:disabled), .hu-scene-box[data-scene="next"]')].filter(el => !el.hidden);
      const first = controls[0], last = controls[controls.length - 1];
      if (first && event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (last && !event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    else if ((event.key === ' ' || event.key === 'Enter') && scene && scene.index < scene.lines.length &&
      !event.target.closest?.('button')) { event.preventDefault(); if (!event.repeat) sceneNext(); }
    else if (/^[1-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) {
      const pick = [...scenePanel.querySelectorAll('.hu-scene-choices:not([hidden]) .hu-scene-choice:not(:disabled)')][Number(event.key) - 1];
      if (pick) { event.preventDefault(); event.stopImmediatePropagation(); pick.click(); }
    }
  }, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { npcTyper.finish(); sceneTyper.finish(); }
  });

  UI.dialogue = { openNpc, close, openScene, closeScene };
  UI.action('openNpcDialogue', async (el, data) => { openNpc(data.id); return UI.KEEP; });
export {};
