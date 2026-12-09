import UI from './core.js';
/* HƯ GIỚI · HIỆU ỨNG CẢNH NỀN
 * Tách từ shell.js: giảm chuyển động, mùa và lá rơi, áp dụng thiết lập hiển thị.
 * Cài UI.isReduced, UI.motionQuery, UI.applySettings, UI.updateSceneEffects. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const A = root.HU_ASSETS;
  const { $, $$ } = UI.kit;

  const motionQuery = typeof root.matchMedia === 'function' ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isReduced = () => {
    const m = UI.s().settings.motionMode;
    return document.body.classList.contains('device-reduced-motion') ||
      m === 'reduced' || (m === 'auto' && !!motionQuery?.matches);
  };

  // Auto lowers ambient decoration only after two sustained slow windows. Full is an explicit override.
  const frameBudget = { scene: '', settle: 0, last: null, start: 0, frames: 0, slow: 0, windows: 0 };
  const resetBudget = () => { frameBudget.scene = ''; frameBudget.last = null; frameBudget.start = frameBudget.frames = frameBudget.slow = frameBudget.windows = 0; };
  function samplingScene() {
    if (UI.intro?.active || UI.opening?.active || UI.battlePage?.isOpen() ||
        $('modalLayer')?.hidden === false || document.body.classList.contains('hu-dialogue-open')) return '';
    if (UI.current === 'idle') return 'idle';
    return UI.current === 'world' && UI.tabOf?.('world') === 'map' && UI.worldMap?.isSettled()
      ? 'world:map' : '';
  }
  function sampleFrame(time, canMeasure) {
    const body = document.body;
    if (UI.s().settings.motionMode !== 'auto') { resetBudget(); return; }
    if (!canMeasure || document.hidden || isReduced()) { resetBudget(); return; }
    if (body.classList.contains('ambient-low-fx')) return;
    const scene = samplingScene();
    if (!scene) { resetBudget(); return; }
    if (frameBudget.scene !== scene) {
      resetBudget(); frameBudget.scene = scene; frameBudget.settle = time;
    }
    // Không dùng giật lúc mở màn/tải ảnh/nhả cử chỉ để quyết định chất lượng.
    if (time - frameBudget.settle < 1000) return;
    if (frameBudget.last === null) { frameBudget.last = frameBudget.start = time; return; }
    const delta = time - frameBudget.last;
    frameBudget.last = time;
    if (delta <= 0 || delta > 1000) { resetBudget(); return; }
    frameBudget.frames++;
    if (delta > 34) frameBudget.slow++;
    if (time - frameBudget.start < 1500 || frameBudget.frames < 12) return;
    frameBudget.windows = frameBudget.slow / frameBudget.frames > .25 ? frameBudget.windows + 1 : 0;
    frameBudget.start = time; frameBudget.frames = frameBudget.slow = 0;
    if (frameBudget.windows >= 2) {
      body.classList.add('ambient-low-fx');
      applySettings();
    }
  }

  /* ======================================================================
     MÙA & LÁ RƠI
     ====================================================================== */
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  function seasonOf(s) {
    if (s.settings.season && s.settings.season !== 'auto') return s.settings.season;
    return SEASONS[Math.floor((s.tick || 0) / 900) % 4];
  }

  function fillLeaves(layer, season) {
    layer.innerHTML = '';
    for (let i = 0; i < 14; i++) {
      const leaf = document.createElement('img');
      leaf.className = 'leaf' + (season === 'summer' ? ' firefly' : '');
      leaf.src = A.seasonSprite(season, i);
      leaf.alt = '';
      leaf.draggable = false;
      leaf.decoding = 'async';
      leaf.style.left = (Math.random() * 100).toFixed(2) + '%';
      leaf.style.animationDelay = (-Math.random() * 14).toFixed(2) + 's';
      leaf.style.animationDuration = (8 + Math.random() * 8).toFixed(2) + 's';
      leaf.style.width = (season === 'summer' ? 14 + i % 3 * 3 : 18 + i % 4 * 5) + 'px';
      layer.append(leaf);
    }
    layer.dataset.season = season;
  }

  function updateSceneEffects() {
    const s = UI.s();
    if (!s.created) return;
    const reduced = isReduced();
    $$('.scene').forEach(scene => {
      let layer = scene.querySelector('.fx-leaves');
      if (!layer) {
        layer = document.createElement('div');
        layer.className = 'fx-leaves';
        layer.setAttribute('aria-hidden', 'true');
        scene.append(layer);
      }
      const season = seasonOf(s);
      if (layer.dataset.season !== season) fillLeaves(layer, season);
      layer.hidden = reduced || document.body.classList.contains('ambient-low-fx') || !s.settings.seasonEffects || document.hidden;
    });
    const quote = $('idleQuote');
    if (quote) quote.textContent = s.exploration?.active ? 'Một bước ra sơn môn, cơ duyên khó lường.' : 'Hô hấp như mây, ý niệm như nước; linh khí tự tụ nơi đan điền.';
  }

  function applySettings() {
    const s = UI.s();
    if (s.settings.motionMode !== 'auto') { document.body.classList.remove('ambient-low-fx'); resetBudget(); }
    document.body.classList.toggle('reduced-motion', isReduced());
    document.body.classList.toggle('motion-full', s.settings.motionMode === 'full');
    document.body.classList.toggle('effects-off', s.settings.combatEffects === false);
    UI.tribulation?.setReduced(isReduced());
    if (isReduced() || s.settings.combatEffects === false) UI.vfx?.clearAll();
    updateSceneEffects();
    UI.environment?.update(s);
    const note = $('motionStatus');
    if (note) note.textContent = isReduced() ? 'Đang giảm chuyển động: lá và linh khí đứng yên, các hiệu ứng chuyển động được giảm bớt.' :
      document.body.classList.contains('ambient-low-fx') ? 'Tự động giảm hiệu ứng trang trí để giữ nhịp khung hình; hoạt ảnh nhân vật và chiến đấu vẫn bật.' :
      'Đang bật đầy đủ: lá rơi, linh khí và hiệu ứng chiến đấu chuyển động.';
  }

  Object.assign(UI, { isReduced, motionQuery, applySettings, updateSceneEffects, sampleFrame });
export {};
