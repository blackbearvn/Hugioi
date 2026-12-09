import UI from './core.js';
import { build as buildOriginStory } from '../../data/origin-story.js';
import { tourStops } from './novice-tour.js';
/* HƯ GIỚI · lời mở đầu và hướng dẫn người chơi mới. Dùng được trực tiếp qua file://. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const A = root.HU_ASSETS;
  const { $ } = UI.kit;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const TYPE_INTERVAL = 110, QUOTE_INTERVAL = 360;
  const lettersOf = text => text.split(/\s+/).filter(Boolean);
  /* Chỉ ước lượng nhịp chuyển động nền; lời dẫn luôn chờ người chơi chuyển. */
  const sceneDuration = scene => scene.parts.reduce((total, part) => {
    const words = lettersOf(part).length;
    return total + words * TYPE_INTERVAL + Math.max(3500, words * 150) + 700;
  }, 1800);
  const INTRO_ACCENTS = [
    ['Hỗn Độn', 'origin'], ['Thái Cực', 'origin'], ['Lưỡng Nghi', 'origin'], ['Khai Nguyên', 'origin'],
    ['Âm', 'yin'], ['Dương', 'yang'],
    ['thế lực quỷ dị', 'omen'], ['sức mạnh tà dị', 'omen'], ['lệ khí', 'omen'],
    ['Hư Giới', 'world'], ['Hạ Giới', 'lower'], ['Linh Giới', 'spirit'], ['Tiên Giới', 'heaven']
  ].map(([text, tone]) => ({ words: lettersOf(text.toLocaleLowerCase('vi')), tone }));
  let intro = null;

  function playIntro(profile) {
    if (intro) return intro.promise;
    const scenes = buildOriginStory(profile);
    const el = document.createElement('section');
    el.id = 'storyIntro';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Khởi nguyên Hư Giới');
    el.tabIndex = -1;
    el.innerHTML = `<div class="intro-images" aria-hidden="true"><img class="intro-image" alt=""><img class="intro-image" alt=""></div>
      <div class="intro-shade"></div>
      <div class="intro-page"><p id="introCaption" class="intro-caption" aria-hidden="true"></p></div>
      <p id="introNarration" class="intro-narration" role="status" aria-live="polite" aria-atomic="true"></p>
      <footer class="intro-footer"><button type="button" id="introNext" class="intro-next" aria-label="Hiện lời dẫn"><span id="introHint" class="intro-hint"></span></button></footer>
      <button type="button" id="introSkip" class="intro-skip" aria-label="Bỏ qua phần mở đầu">Bỏ qua...</button>`;
    document.body.append(el);
    document.body.classList.add('intro-open');
    const welcome = $('welcome'), wasInert = welcome.inert && !$('gameLoading');
    welcome.inert = true;
    let resolve;
    const state = intro = { el, index: 0, part: 0, timer: 0, ended: false, elapsed: 0, started: null, welcome, wasInert,
      promise: new Promise(done => { resolve = done; }) };
    /* Giữ sẵn chỗ cho cả lời dẫn để bố cục không nhảy khi chữ hiện dần. */
    const setWords = (count, words) => {
      const normalized = words.map(word => word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '').toLocaleLowerCase('vi'));
      const tones = Array(words.length).fill('');
      for (const accent of INTRO_ACCENTS) {
        for (let i = 0; i <= words.length - accent.words.length; i++) {
          if (accent.words.every((word, offset) => word === normalized[i + offset])) {
            tones.fill(accent.tone, i, i + accent.words.length);
          }
        }
      }
      const markup = words.map((w, i) => `<span class="w${i < count ? ' on' : ''}${tones[i] ? ' intro-neon intro-neon--' + tones[i] : ''}">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`);
      if (state.isQuote) {
        const scene = scenes[state.index];
        let offset = 0;
        const columns = scene.columns.map(column => {
          const length = lettersOf(column).length;
          const content = markup.slice(offset, offset + length).join(' ');
          offset += length;
          return '<span class="intro-quote-column">' + content + '</span>';
        });
        const source = scene.attribution
          ? '<span class="intro-quote-source">— ' + scene.attribution.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>' : '';
        const compactRows = Math.ceil(words.length / 3);
        $('introCaption').innerHTML = '<span class="intro-quote-columns" style="--intro-quote-rows:' + compactRows + '">' + columns.join(' ') + '</span>' + source;
      } else $('introCaption').innerHTML = markup.join(' ');
      el.classList.toggle('quote-complete', !!state.isQuote && count >= words.length);
    };
    const showWords = count => {
      $('introCaption').querySelectorAll('.w').forEach((w, i) => w.classList.toggle('on', i < count));
      el.classList.toggle('quote-complete', !!state.isQuote && count >= state.letters.length);
    };
    const schedule = () => {
      clearTimeout(state.timer);
      if (state.started !== null) state.elapsed += performance.now() - state.started;
      state.started = null;
      const paused = document.hidden;
      el.classList.toggle('paused', paused);
      el.getAnimations({ subtree: true }).forEach(animation => paused ? animation.pause() : animation.play());
      if (!state.ended && !paused && state.phase === 'typing') {
        state.started = performance.now();
        tick();
      }
    };
    const finish = () => {
      if (state.ended) return;
      state.ended = true;
      clearTimeout(state.timer);
      $('introCaption').getAnimations().forEach(animation => animation.cancel());
      state.isQuote = false;
      el.dataset.presentation = 'narration';
      setWords(5, ['Đang', 'bước', 'vào', 'Hư', 'Giới…']);
      $('introNarration').textContent = 'Đang bước vào Hư Giới.';
      $('introNext').disabled = true;
      $('introSkip').disabled = true;
      el.focus({ preventScroll: true });
      resolve();
    };
    const phase = (name, duration) => {
      state.phase = name;
      el.dataset.phase = name;
      state.duration = duration;
      state.elapsed = 0;
      state.started = null;
      schedule();
    };
    function tick() {
      if (state.ended || document.hidden || state.phase !== 'typing') return;
      const elapsed = state.elapsed + performance.now() - state.started;
      if (state.phase === 'typing') {
        const count = Math.min(state.letters.length, Math.floor(elapsed / state.typeInterval));
        if (count !== state.written) {
          state.written = count;
          showWords(count);
        }
      }
      if (elapsed >= state.duration) {
        phase('reading', 0);
        return;
      }
      const delay = Math.min(state.typeInterval, state.duration - elapsed);
      state.timer = setTimeout(tick, delay);
    }
    const show = () => {
      const scene = scenes[state.index];
      const text = scene.parts[state.part];
      state.isQuote = scene.kind === 'quote';
      state.typeInterval = state.isQuote ? QUOTE_INTERVAL : TYPE_INTERVAL;
      el.dataset.scene = String(state.index + 1);
      el.dataset.part = String(state.part + 1);
      el.dataset.presentation = state.isQuote ? 'quote' : 'narration';
      const images = el.querySelectorAll('.intro-image'), current = images[state.index % 2];
      state.reduced = UI.isReduced();
      el.classList.toggle('reduced', state.reduced);
      state.letters = lettersOf(text);
      state.written = state.reduced ? state.letters.length : 0;
      state.confirmed = false;
      $('introHint').textContent = '';
      $('introNext').setAttribute('aria-label', 'Hiện lời dẫn');
      /* Một ảnh chạy liên tục qua các phần lời dẫn, chỉ đổi nền khi hết cảnh. */
      if (state.part === 0) {
        current.src = A.INTRO[state.index];
        current.style.objectPosition = scene.focus;
        images.forEach(image => image.classList.toggle('active', image === current));
        if (A.INTRO[state.index + 1]) {
          state.preload = new Image();
          state.preload.src = A.INTRO[state.index + 1];
        }
        current.getAnimations().forEach(animation => animation.cancel());
        if (!state.reduced && !state.isQuote) current.animate([
          { transform: state.index % 2 ? 'scale(1.13) translateX(-1%)' : 'scale(1.02) translateX(1%)' },
          { transform: state.index % 2 ? 'scale(1.02) translateX(1%)' : 'scale(1.13) translateX(-1%)' }
        ], {
          duration: sceneDuration(scene),
          fill: 'forwards', easing: 'linear'
        });
      } else if (state.reduced) current.getAnimations().forEach(animation => animation.cancel());
      const caption = $('introCaption');
      caption.getAnimations().forEach(animation => animation.cancel());
      setWords(state.reduced ? state.letters.length : 0, state.letters);
      $('introNarration').textContent = text + (state.isQuote && scene.attribution ? ' — ' + scene.attribution : '');
      phase(state.reduced ? 'reading' : 'typing', state.reduced ? 0 : state.letters.length * state.typeInterval);
    };
    function next() {
      if (state.ended) return;
      /* Mỗi đoạn cần hai lần bấm, kể cả khi chữ đã tự hiện đủ hoặc đang giảm chuyển động. */
      if (!state.confirmed) {
        state.confirmed = true;
        state.written = state.letters.length;
        showWords(state.written);
        $('introHint').textContent = 'Bấm màn hình để tiếp tục...';
        $('introNext').setAttribute('aria-label', 'Chuyển đoạn tiếp theo');
        phase('reading', 0);
        return;
      }
      if (state.part < scenes[state.index].parts.length - 1) {
        state.part++;
        show();
      } else if (state.index === scenes.length - 1) finish();
      else { state.index++; state.part = 0; show(); }
    }
    $('introNext').addEventListener('click', next);
    $('introSkip').addEventListener('click', finish);
    el.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); finish(); }
      else if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
      else if (event.key === 'Tab') {
        event.preventDefault();
        const nextButton = $('introNext'), skipButton = $('introSkip');
        const target = state.ended ? el : event.target === nextButton ? skipButton
          : event.target === skipButton ? nextButton : event.shiftKey ? nextButton : skipButton;
        target.focus({ preventScroll: true });
      } else if (!event.repeat && event.target === el && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault(); next();
      }
    });
    state.visibility = schedule;
    document.addEventListener('visibilitychange', schedule);
    show();
    return state.promise;
  }

  async function closeIntro() {
    if (!intro) return;
    const state = intro;
    state.ended = true;
    clearTimeout(state.timer);
    document.removeEventListener('visibilitychange', state.visibility);
    state.el.classList.add('leaving');
    await wait(UI.isReduced() ? 0 : 500);
    state.el.remove();
    state.welcome.inert = state.wasInert;
    document.body.classList.remove('intro-open');
    intro = null;
  }
  UI.intro = { play: playIntro, close: closeIntro, focus: () => intro?.el.focus({ preventScroll: true }), get active() { return !!intro; } };

  /* Bảng dẫn đường không khóa màn hình: người chơi phải tự thực hiện từng thao tác.
     Điều kiện hoàn thành và phần thưởng vẫn do máy chủ quyết định. */
  let guide = null, marked = null;
  const GUIDE_KEY = 'huGioiNoviceGuideHidden:';
  const TOUR_KEY = 'huGioiLinhHoTour:v1:';
  const records = new Map(), hiddenRecords = new Map();
  const owner = () => [UI.session?.playerId || '', UI.s().name, UI.s().createdAt].join(':');
  const key = () => GUIDE_KEY + owner();
  function hiddenByPlayer() {
    if (hiddenRecords.has(key())) return hiddenRecords.get(key());
    try { return root.localStorage?.getItem(key()) === '1'; } catch { return false; }
  }
  function rememberHidden(value) {
    hiddenRecords.set(key(), value);
    try { root.localStorage?.setItem(key(), value ? '1' : '0'); } catch { /* vẫn sử dụng trong phiên */ }
  }
  function tourRecord() {
    const id = owner();
    if (records.has(id)) return records.get(id);
    let saved;
    try { saved = JSON.parse(root.localStorage?.getItem(TOUR_KEY + id)); } catch { /* bản ghi mới */ }
    const steps = tourStops(UI.s());
    const record = {
      step: steps.some(step => step.id === saved?.step) ? saved.step : steps[0].id,
      done: saved?.done === true,
      mode: saved?.mode === 'quest' ? 'quest' : 'tour',
      auto: saved?.auto !== false
    };
    records.set(id, record);
    return record;
  }
  function saveTour(changes) {
    const record = Object.assign(tourRecord(), changes);
    try { root.localStorage?.setItem(TOUR_KEY + owner(), JSON.stringify(record)); } catch { /* vẫn ghi nhớ trong phiên */ }
  }
  function busy() {
    return document.hidden || $('game')?.hidden || UI.intro?.active || UI.opening?.active ||
      UI.tribulation?.active || UI.tribulation?.pageOpen || !$('modalLayer')?.hidden ||
      document.body.classList.contains('hu-dialogue-open') || document.body.classList.contains('in-battle') ||
      UI.craftPage?.navigationLocked?.() || UI.forgePage?.navigationLocked?.();
  }
  function plan(s, info, now) {
    const q = info.quest;
    if (!q) return null;
    if (info.ready) return { page: 'quests:story', target: '[data-act="claimQuest"][data-id="' + q.id + '"]', text: 'Xong mục tiêu rồi đấy! Mở Nhiệm vụ, chạm Nhận thưởng nhé. Chưa nhận thì sổ vẫn chờ, bổn hồ cũng chờ.', action: 'Đi nhận thưởng' };
    switch (q.id) {
      case 'novice_meditate':
        return { page: 'idle', target: '.status-progress', text: (s.path === 'the' ? 'Rèn thân đủ 60 giây đã nhé. Giữ Hư Giới mở và có kết nối, khí huyết mới tích lũy được. Bổn hồ đếm đây (' : 'Nhập định đủ 60 giây đã nhé. Giữ Hư Giới mở và có kết nối, tu vi mới tăng được. Bổn hồ đếm đây (') + Math.min(60, Math.floor(s.progress.meditate)) + '/60).', action: s.path === 'the' ? 'Xem khí huyết' : 'Xem tu vi' };
      case 'novice_sect':
        if (UI.sectMeasured && !UI.sectMeasured()) return { page: 'sect:missions', target: '[data-act="sectMeasure"]', text: 'Xin bảo trợ thì mở Tông môn, thử căn cơ trước đã. Pháp tu đo linh căn, Thể tu thử thể chất; đứng ngoài đoán thì sổ chưa ghi đâu.', action: 'Kiểm tra căn cơ' };
        return { page: 'world:sect', target: '[data-act="sectTrial"]:not(:disabled)', text: 'Đọc điều kiện từng nơi trong mục Tông môn đã. Chọn được nơi bảo trợ thì chạm Ứng tuyển nhé; bổn hồ không chọn hộ ngươi chuyện này.', action: 'Mở tông môn' };
      case 'novice_mission': {
        const m = s.sect.mission;
        if (m && m.end > now) return { page: 'world:sect', target: '[data-act="sectMissionClaim"]', text: 'Ủy thác còn đang làm mà. Giữ Hư Giới mở, hết giờ thì nhận kết quả; thất bại vẫn nhận việc khác được. Khoan nhìn đồng hồ nữa, chưa chạy nhanh hơn đâu.', action: 'Xem ủy thác' };
        if (m) return { page: 'world:sect', target: '[data-act="sectMissionClaim"]:not(:disabled)', text: 'Đến hạn rồi! Chạm Nhận thưởng để xem kết quả nhé. Nếu thất bại thì nhận một ủy thác khác, đừng đứng chờ việc cũ tự thành công.', action: 'Đến nhận kết quả' };
        return { page: 'world:sect', target: '[data-act="sectMissionStart"]:not(:disabled)', text: 'Bảng Ủy thác tông môn ở đây. Chọn việc đang mở, đọc kỹ rồi chạm Nhận nhé; khoan ôm hết cả bảng!', action: 'Chọn ủy thác' };
      }
      case 'novice_explore': {
        const e = s.exploration?.active;
        if (!e) return { page: 'combat', target: '[data-act="exploreStart"]:not(:disabled)', text: 'Muốn xuống núi thì mở Lịch luyện, chọn nơi vừa sức rồi chạm Khởi hành. Mỗi chuyến 10 phút, nhớ giữ Hư Giới mở nhé. Bổn hồ chờ ngươi về.', action: 'Mở lịch luyện' };
        if (e.choice < 0 && (e.kind === 'npc' || e.kind === 'monster')) return { page: 'combat', target: '[data-act="exploreChoice"]:not(:disabled)', text: 'Gặp chuyện rồi! Đọc từng cách ứng phó và nguy cơ đã, rồi hãy chọn. Khoan hỏi bổn hồ chọn hộ, người đang ở đó là ngươi mà.', action: 'Xem sự kiện' };
        return { page: 'combat', target: '#explorationCountdown', text: 'Chuyến đi chưa xong đâu. Giữ Hư Giới mở tới lúc kết thúc nhé; trở về sẽ có ghi chép kết quả, bổn hồ không đoán trước được.', action: 'Xem chuyến đi' };
      }
      case 'novice_alchemy': {
        if (s.craftQueue.length) return { page: 'craft:dan', target: '.craft-top', text: 'Lò đang luyện rồi! Giữ Hư Giới mở tới lúc xong nhé. Nếu thất bại thì gom lại nguyên liệu, thử mẻ khác; nhìn lò mãi cũng phải chờ đủ giờ thôi.', action: 'Xem lò đan' };
        const book = root.HU_GAME.SECT_BOOKS.find(b => b.id === s.borrowedBook && b.kind === 'PILL');
        if (!book && !s.sect.joined && UI.sectMeasured && !UI.sectMeasured()) return { page: 'sect:missions', target: '[data-act="sectMeasure"]', text: 'Chưa thử căn cơ à? Thử rồi ứng tuyển tông môn bảo trợ đã. Nhập môn xong mới mượn được sách luyện đan, bổn hồ có hỏi trước rồi.', action: 'Kiểm tra căn cơ' };
        if (!book && !s.sect.joined) return { page: 'sect:missions', target: '[data-act="sectTrial"]:not(:disabled)', text: 'Muốn mượn sách đan thì phải vào tông môn trước. Ứng tuyển đi, tới Tàng Kinh Các rồi ngươi sẽ có sách để học.', action: 'Vào tông môn' };
        if (!book && (s.adventurePoints || 0) < 40) return { page: 'sect:missions', target: '[data-act="sectMissionStart"]:not(:disabled)', text: 'Đan Đạo Chân Giải · Hạ Giới cần 40 điểm lịch luyện mới mượn được. Kiếm điểm bằng ủy thác hoặc lịch luyện nhé. Chưa đủ thì bổn hồ nhìn chủ các hộ cũng không bớt được đâu.', action: 'Kiếm điểm' };
        if (!book) return { page: 'sect:library', target: '[data-act="borrowSectBook"][data-id="dan_ha"]:not(:disabled)', text: 'Đủ rồi, đến Tàng Kinh Các mượn Đan Đạo Chân Giải · Hạ Giới nhé: 40 điểm để mở công thức luyện đan. Đừng cất sách rồi quên học!', action: 'Mượn sách đan' };
        return { page: 'craft:dan', target: '[data-act="craft"]:not(:disabled)', text: 'Mở Luyện đan, chọn công thức đủ nguyên liệu rồi chạm Xếp mẻ luyện. Thiếu dược liệu thì mua thêm đã; lò không chịu nhận lời hứa thay thuốc đâu.', action: 'Mở luyện đan' };
      }
      case 'novice_stage':
        return { page: 'idle', target: '.status-progress', text: s.path === 'the' ? 'Còn tới Luyện Bì Nhục · Hậu kỳ nữa nhé. Cứ rèn thân, đủ khí huyết sẽ tự vượt tiểu cảnh giới. Bổn hồ đứng đây cũng nghe thấy ngươi nóng ruột rồi.' : 'Tới Luyện Khí tầng 3 đã nhé. Cứ tu luyện, đủ tu vi sẽ tự vượt tiểu cảnh giới. Đếm từng lượt nhìn bổn hồ thì chưa lên được đâu.', action: 'Xem tu luyện' };
      case 'novice_peak':
        return { page: 'idle', target: '.status-progress', text: s.path === 'the' ? q.desc : 'Tu luyện tới tầng cuối Luyện Khí đã. Trong lúc chờ, lo sinh lực với vật phẩm hộ kiếp nhé; tới lúc dẫn lôi mới tìm thì muộn quá.', action: 'Xem tu luyện' };
      case 'novice_foundation':
        if (s.path === 'the') return { page: 'tribulation', target: '#tribStart', text: 'Đủ khí huyết ở Luyện Bì Nhục · Hậu kỳ chưa? Đủ rồi mới xét rèn thân lên Dịch Cân Đoán Cốt nhé. Đọc kỹ xác suất với nguy cơ phản phệ trước, đừng thử chỉ để xem đau hay không.', action: 'Xem điều kiện rèn thân' };
        return { page: s.qi >= UI.g().need() ? 'tribulation' : 'idle', target: s.qi >= UI.g().need() ? '#tribStart' : '.status-progress', text: s.qi >= UI.g().need() ? 'Đủ tu vi rồi! Khoan dẫn lôi, xem xác suất với hộ kiếp đã. Sinh lực và hộ kiếp không đủ thì đạo thân có thể tọa hóa; lời này ngươi phải nhớ kỹ.' : 'Còn phải tích đủ tu vi ở đỉnh Luyện Khí. Chuẩn bị sinh lực với hộ kiếp từ bây giờ nhé; không chịu nổi lôi kiếp thì đạo thân có thể tọa hóa, bổn hồ nhắc thật đấy.', action: s.qi >= UI.g().need() ? 'Xem chuẩn bị độ kiếp' : 'Xem tu luyện' };
      default: return { page: q.go, target: '', text: q.desc, action: 'Đi thực hiện' };
    }
  }
  function clearMark() {
    marked?.classList.remove('novice-guide-target'); marked = null;
    if (guide?.pointer) guide.pointer.hidden = true;
  }
  function findTarget(selector) {
    if (!selector) return null;
    return [...document.querySelectorAll(selector)].find(el => el.getClientRects().length && !el.closest('[hidden], [inert]')) || null;
  }
  const routeOf = page => ({ combat: 'sect:exploration', 'world:sect': 'sect:missions', 'world:quests': 'quests:story' }[page] || page);
  function atStep(p) {
    const [screen, tab] = routeOf(p.page).split(':');
    return UI.current === screen && (!tab || UI.tabState[screen] === tab);
  }
  /* Lời thoại đi cùng vị trí đang chỉ; chọn chỗ trống gần mục tiêu và nối bằng mũi tên. */
  function positionGuide() {
    if (!guide || guide.el.hidden || !marked || guide.mode !== 'tour') return;
    const viewport = root.visualViewport;
    const left = (viewport?.offsetLeft || 0) + 12, top = (viewport?.offsetTop || 0) + 12;
    const right = left + (viewport?.width || root.innerWidth) - 24;
    let bottom = top + (viewport?.height || root.innerHeight) - 24;
    const menu = $('menu')?.getBoundingClientRect();
    if (menu && menu.width > (right - left) * .7 && menu.top > (top + bottom) / 2) bottom = Math.min(bottom, menu.top - 8);
    const rect = marked.getBoundingClientRect(), box = guide.el.getBoundingClientRect();
    const r = { left: Math.max(left, rect.left), right: Math.min(right, rect.right ?? rect.left + rect.width),
      top: Math.max(top, rect.top), bottom: Math.min(bottom, rect.bottom ?? rect.top + rect.height) };
    if (r.right <= r.left || r.bottom <= r.top) { guide.pointer.hidden = true; return; }
    const clamp = (n, min, max) => Math.max(min, Math.min(n, Math.max(min, max)));
    const w = box.width, h = box.height, cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, gap = 26;
    const choices = [
      [r.right + gap, cy - h / 2], [cx - w / 2, r.bottom + gap],
      [r.left - w - gap, cy - h / 2], [cx - w / 2, r.top - h - gap]
    ].map(([x, y]) => {
      x = clamp(x, left, right - w); y = clamp(y, top, bottom - h);
      const overlap = Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)) *
        Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top));
      return { x, y, score: overlap * 1000 + Math.hypot(x + w / 2 - cx, y + h / 2 - cy) };
    }).sort((a, b) => a.score - b.score);
    const { x, y } = choices[0];
    guide.el.style.left = Math.round(x) + 'px'; guide.el.style.top = Math.round(y) + 'px';
    guide.el.style.right = 'auto'; guide.el.style.bottom = 'auto';
    const points = [[cx, r.top - 6], [r.right + 6, cy], [cx, r.bottom + 6], [r.left - 6, cy]]
      .filter(([px, py]) => px < x - 4 || px > x + w + 4 || py < y - 4 || py > y + h + 4)
      .sort((a, b) => Math.hypot(a[0] - x - w / 2, a[1] - y - h / 2) - Math.hypot(b[0] - x - w / 2, b[1] - y - h / 2));
    if (!points.length) { guide.pointer.hidden = true; return; }
    const [ex, ey] = points[0];
    let sx = clamp(ex, x + 16, x + w - 16), sy = clamp(ey, y + 16, y + h - 16);
    if (ey < y) sy = y; else if (ey > y + h) sy = y + h;
    else if (ex < x) sx = x; else sx = x + w;
    $('noviceGuideArrow').setAttribute('d', 'M' + sx + ',' + sy + ' Q' + (sx + ex) / 2 + ',' + (sy + ey) / 2 + ' ' + ex + ',' + ey);
    guide.pointer.hidden = false;
  }
  function markStep(scroll = false) {
    if (!guide?.pointed || guide.el.hidden || !atStep(guide.plan)) { clearMark(); return; }
    const p = guide.plan, screen = routeOf(p.page).split(':')[0];
    const target = findTarget(p.target) || (guide.mode === 'tour' && (findTarget('[data-window="' + screen + '"] .win-body h2, [data-window="' + screen + '"] .win-body h3') || findTarget('[data-window="' + screen + '"] .win-body')));
    if (marked !== target) { clearMark(); marked = target || null; }
    if (!marked) return;
    marked.classList.add('novice-guide-target');
    if (scroll) marked.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const r = marked.getBoundingClientRect();
    guide.el.classList.toggle('target-low', r.top + r.height / 2 > root.innerHeight / 2);
    guide.el.classList.toggle('target-right', root.innerWidth > 700 && r.left > root.innerWidth / 2);
    positionGuide();
  }
  function setText(id, value) {
    const el = $(id);
    if (el.textContent !== value) el.textContent = value;
  }
  function updateGuide() {
    if (!guide) return;
    if (!UI.store.ready || !UI.s().created || UI.s().death || guide.owner !== owner()) { closeGuide(); return; }
    guide.el.hidden = !!busy();
    if (guide.el.hidden) { guide.lastAt = 0; clearMark(); return; }
    const info = UI.g().noviceQuestInfo(), q = info.quest;
    const touring = guide.mode === 'tour', steps = tourStops(UI.s());
    if (!touring && !q) { closeGuide(); UI.toast('Xong hành trình tân thủ rồi! Giờ ngươi chọn đường tiếp nhé, cần gì cứ gọi bổn hồ.', { type: 'success', title: 'Linh Hồ' }); return; }
    const index = steps.findIndex(step => step.id === guide.step);
    const p = touring ? steps[Math.max(0, index)] : plan(UI.s(), info, Date.now());
    const markerKey = touring ? p.id : q.id + ':' + info.ready + ':' + p.target;
    if (guide.markerKey !== markerKey) {
      clearMark();
      guide.remaining = Math.max(8000, Math.min(18000, p.text.split(/\s+/).length * 300));
      guide.lastAt = 0;
    }
    guide.markerKey = markerKey;
    guide.plan = p;
    guide.el.dataset.mode = guide.mode;
    guide.el.dataset.step = touring ? p.id : q.id;
    setText('noviceGuideText', p.text);
    $('noviceGuideAdvance').setAttribute('aria-label', 'Linh Hồ · ' + (touring ? p.title + '. Chạm để đi tiếp.' : q.name + '. ' + p.action));
    $('noviceGuideAdvance').title = touring ? 'Chạm để đi tiếp · Esc để ẩn hướng dẫn' : p.action;
    if (touring) {
      const now = Date.now();
      if (guide.auto && guide.lastAt && atStep(p)) guide.remaining -= Math.min(1500, Math.max(0, now - guide.lastAt));
      guide.lastAt = now;
      if (guide.auto && guide.remaining <= 0 && atStep(p)) { nextStop(1); return; }
    }
    markStep();
  }
  function pointToStep() {
    if (!guide || busy()) return false;
    updateGuide();
    const current = guide, p = current?.plan;
    if (!p) return false;
    if (p.placeRoute) {
      const s = UI.s(), places = root.HU_WORLD_ATLAS?.places || [];
      const candidates = places.filter(place => place.route === p.placeRoute);
      const place = candidates.find(place => place.zone === s.zone && (place.realm || 0) <= s.realm) ||
        candidates.find(place => place.zone === s.zone) || candidates[0];
      if (place) UI.worldMap?.focus(place.id);
    }
    UI.go(p.page);
    const screen = routeOf(p.page).split(':')[0];
    if (screen !== 'idle' && screen !== 'tribulation' && UI.windows.has(screen)) UI.windows.render(screen);
    current.pointed = true;
    const token = current.pointToken = (current.pointToken || 0) + 1;
    const point = () => {
      if (guide !== current || current.pointToken !== token || busy()) return;
      markStep(true);
    };
    point();
    root.requestAnimationFrame(point);
    return true;
  }
  function selectStop(id, focusId) {
    if (!guide || busy() || !tourStops(UI.s()).some(step => step.id === id)) return;
    guide.step = id;
    saveTour({ step: id, mode: 'tour' });
    updateGuide(); pointToStep();
    if (focusId) $(focusId).focus({ preventScroll: true });
  }
  function setAuto(value) {
    if (!guide || guide.mode !== 'tour') return;
    guide.auto = value; guide.lastAt = 0;
    saveTour({ auto: value });
    updateGuide();
  }
  function followQuests() {
    saveTour({ mode: 'quest' });
    closeGuide();
    if (startGuide(true, 'quest')) pointToStep(); else UI.go('idle');
  }
  function nextStop(delta) {
    if (!guide || busy()) return;
    const steps = tourStops(UI.s()), index = steps.findIndex(step => step.id === guide.step);
    if (delta < 0) setAuto(false);
    if (delta > 0 && index === steps.length - 1) {
      saveTour({ done: true, mode: 'quest' });
      followQuests();
      UI.toast('Hết một vòng rồi! Cần đi xem lại thì gọi bổn hồ, đường này vẫn nhớ mà.', { type: 'success', title: 'Linh Hồ' });
      return;
    }
    const step = steps[index + delta];
    if (step) selectStop(step.id, 'noviceGuideAdvance');
  }
  function closeGuide() {
    if (!guide) return;
    const focused = guide.el.contains(document.activeElement);
    document.removeEventListener('pointerdown', guide.interact, true);
    document.removeEventListener('keydown', guide.interact, true);
    root.removeEventListener?.('resize', guide.reposition);
    document.removeEventListener('scroll', guide.reposition, true);
    document.removeEventListener('visibilitychange', guide.visibility);
    clearMark(); guide.pointer.remove(); guide.el.remove(); guide = null;
    if (focused) $('stage')?.focus({ preventScroll: true });
  }
  function startGuide(force = true, mode) {
    if (!UI.store.ready || !UI.s().created || UI.s().death || busy()) return false;
    if (!force && hiddenByPlayer()) return false;
    const record = tourRecord();
    mode = mode || (!record.done && record.mode === 'tour' ? 'tour' : 'quest');
    if (mode === 'quest' && !UI.g().noviceQuestInfo().quest) return false;
    if (guide?.owner !== owner()) closeGuide();
    if (guide && guide.mode === mode) { updateGuide(); return true; }
    closeGuide();
    if (force) rememberHidden(false);
    const el = document.createElement('aside');
    el.id = 'noviceGuide';
    el.setAttribute('aria-label', 'Linh Hồ hướng dẫn tân thủ');
    el.innerHTML = '<button id="noviceGuideAdvance" type="button" class="novice-guide-speech"><span class="novice-guide-heading"><img class="novice-guide-fox" src="media/assets/characters/companions/linh_ho.gif" width="32" height="32" alt=""><strong>Linh Hồ</strong></span><span id="noviceGuideText" role="status" aria-live="polite" aria-atomic="true"></span></button>' +
      '<button id="noviceGuideHide" type="button" aria-label="Để sau, ẩn hướng dẫn" title="Để sau">×</button>';
    const pointer = document.createElement('div'); pointer.id = 'noviceGuidePointer';
    pointer.setAttribute('aria-hidden', 'true'); pointer.hidden = true;
    pointer.innerHTML = '<svg width="100%" height="100%"><defs><marker id="noviceGuideArrowHead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="none" stroke="#ffe49b" stroke-width="1.5"/></marker></defs><path id="noviceGuideArrow" fill="none" stroke="#ffe49b" stroke-width="2" marker-end="url(#noviceGuideArrowHead)"/></svg>';
    document.body.append(pointer);
    document.body.append(el);
    guide = { el, pointer, plan: null, mode, step: record.done && mode === 'tour' ? tourStops(UI.s())[0].id : record.step, owner: owner(), pointed: false, auto: record.auto };
    $('noviceGuideAdvance').addEventListener('click', () => guide?.mode === 'tour' ? nextStop(1) : pointToStep());
    $('noviceGuideHide').addEventListener('click', () => { rememberHidden(true); closeGuide(); });
    el.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.stopPropagation(); rememberHidden(true); closeGuide(); }
    });
    guide.interact = event => {
      if (guide?.mode === 'tour' && !el.contains(event.target)) setAuto(false);
    };
    guide.reposition = () => { if (guide?.el === el) root.requestAnimationFrame(positionGuide); };
    guide.visibility = () => { if (guide?.el === el) { guide.lastAt = 0; updateGuide(); } };
    document.addEventListener('pointerdown', guide.interact, true);
    document.addEventListener('keydown', guide.interact, true);
    root.addEventListener?.('resize', guide.reposition);
    document.addEventListener('scroll', guide.reposition, true);
    document.addEventListener('visibilitychange', guide.visibility);
    updateGuide();
    if (mode === 'tour') {
      saveTour({ step: guide.step, done: false, mode: 'tour' });
      pointToStep();
    }
    return true;
  }
  function startTour() {
    if (!startGuide(true, 'tour')) return false;
    setAuto(true);
    pointToStep();
    $('noviceGuideAdvance').focus({ preventScroll: true });
    return true;
  }
  UI.tutorial = { start: () => startGuide(true), resume: () => startGuide(false), tour: startTour, close: closeGuide, update: updateGuide, plan,
    get active() { return !!guide; }, get touring() { return guide?.mode === 'tour'; } };
  UI.action('tutorial', () => { startTour(); return UI.KEEP; });
export {};
