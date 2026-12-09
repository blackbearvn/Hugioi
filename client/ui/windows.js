import UI from './core.js';
/* HƯ GIỚI · CỬA SỔ NỔI
 * Tách từ shell.js: danh sách trang/cửa sổ, mở-đóng-thu nhỏ, kéo, đổi cỡ, ghi nhớ vị trí.
 * Cài UI.wins, UI.tabOfDef, UI.revealHorizontalItem, UI.WINDOW_ORDER, UI.BADGED. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const { $, esc } = UI.kit;
  const { logFloatState, logState, setLogCollapsed } = UI.logPanel;
  /* Các hàm dưới đây do shell.js cài sau; gọi qua UI khi cần để không phụ thuộc thứ tự nạp. */
  const go = (...a) => UI.go(...a);
  const closeMoreMenu = (...a) => UI.closeMoreMenu(...a);
  const markMenu = (...a) => UI.markMenu(...a);
  const updateStage = (...a) => UI.updateStage(...a);
  const updateTimers = (...a) => UI.updateTimers(...a);
  const hideItemTip = (...a) => UI.hideItemTip(...a);
  let zTop = 1;

  const tabOf = def => {
    if (!def?.tabs) return '';
    const wanted = UI.tabState[def.id];
    return def.tabs.some(t => t.id === wanted) ? wanted : def.tabs[0].id;
  };

  /* Chỉ cuộn thanh điều hướng, không làm trang nội dung hoặc cả cửa sổ nhảy. */
  function revealHorizontalItem(container, item) {
    if (!container || !item) return;
    const bar = container.getBoundingClientRect(), target = item.getBoundingClientRect();
    if (target.left < bar.left || target.right > bar.right) {
      container.scrollLeft += target.left - bar.left - (container.clientWidth - target.width) / 2;
    }
  }

  /* ======================================================================
     CỬA SỔ NỔI
     ====================================================================== */
  /* Thứ tự menu: Nhân vật → Tu luyện → Bế quan → Tông môn → Nghề phụ → Lịch luyện → Thế giới → Thêm. Truyền âm mở bằng bong bóng chat, Bảng xếp hạng nằm trong Giao du. */
  const WINDOW_ORDER = ['character', 'idle', 'retreat', 'sect', 'craft', 'combat', 'world'];
  const WINDOW_SIZE = { idle: 470, retreat: 620, combat: 590, craft: 740, character: 760, world: 850, quests: 700, chat: 620, ranking: 740, settings: 630, meta: 760, more: 720, relations: 1000 };
  const BADGED = ['combat', 'craft', 'retreat'];

  const wins = {
    map: new Map(),
    taskbar: null,
    has(id) { return this.map.has(id); },
    key(id) { return 'huGioiWin:' + ($('game')?.dataset.layout || 'wide') + ':' + id; },
    topId() {
      let top = null, z = -1;
      this.map.forEach((w, id) => { if (w.minimized) return; const n = +w.el.style.zIndex || 0; if (n >= z) { z = n; top = id; } });
      return top;
    },
    open(id) {
      if (id === 'tribulation') { go('tribulation'); return null; }
      const def = UI.screens[id];
      if (!def) return null;
      closeMoreMenu();
      if (id !== 'chat') this.closeOthers(id);
      if (this.map.has(id)) {
        const w = this.map.get(id);
        if (w.tab !== tabOf(def)) this.render(id);
        this.restore(id); return w.el;
      }
      const el = document.createElement('section');
      const isPage = id !== 'chat';
      el.className = isPage ? 'win page desktop-window' : 'win chat-floating desktop-window';
      el.dataset.window = id;
      if (id === 'chat') el.id = 'chatFloating';
      el.tabIndex = -1;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', def.label);
      const icon = UI.kit.icon(def.icon);
      el.innerHTML = isPage ? '<header><button class="page-back" type="button" aria-label="Quay lại màn tu luyện">‹ <span>Tu luyện</span></button>' +
        '<b>' + icon + '<span>' + esc(def.label) + '</span></b></header><div class="win-body"></div>'
        : '<header><b>' + icon + '<span>' + esc(def.label) + '</span></b><button type="button" class="win-close" aria-label="Đóng truyền âm">×</button></header><div class="win-body"></div><div class="rz" aria-hidden="true"></div>';
      $('wins').appendChild(el);
      const rect = this.clampRect(this.loadRect(id) || this.defaultRect(id));
      this.setRect(el, rect);
      this.map.set(id, { el, body: el.querySelector('.win-body'), rect, def, sig: '', minimized: false, maximized: false, restoreRect: null });
      el.addEventListener('pointerdown', () => this.focus(id), true);
      if (isPage) el.querySelector('.page-back').addEventListener('click', e => { e.stopPropagation(); go('idle'); });
      else { el.querySelector('.win-close').addEventListener('click', e => { e.stopPropagation(); this.close(id); }); drag(el.querySelector('header'), el, id); resize(el.querySelector('.rz'), el, id); }
      this.render(id);
      this.focus(id);
      markMenu();
      this.updateTaskbar();
      updateStage();
      return el;
    },
    close(id) {
      const w = this.map.get(id);
      if (!w) return;
      if (!w.maximized) this.saveRect(id, w.rect);
      w.el.remove();
      this.map.delete(id);
      if (UI.current === id) UI.current = this.topId() || 'idle';
      this.updateTaskbar();
      markMenu();
      updateStage();
    },
    closeOthers(except = null) {
      let removed = false;
      [...this.map.keys()].forEach(id => {
        if (id === except || id === 'chat') return;
        const w = this.map.get(id);
        if (!w) return;
        if (!w.maximized) this.saveRect(id, w.rect);
        w.el.remove();
        this.map.delete(id);
        removed = true;
      });
      if (removed) {
        if (UI.current !== except) UI.current = this.topId() || 'idle';
        markMenu();
        updateStage();
      }
    },
    closeAll() {
      this.map.forEach((w, id) => { if (!w.maximized) this.saveRect(id, w.rect); });
      this.map.forEach(w => w.el.remove());
      this.map.clear();
      this.updateTaskbar();
      UI.current = 'idle';
      markMenu();
      updateStage();
    },
    toggle(id) {
      if (!this.has(id)) return this.open(id);
      this.close(id);
    },
    updateTaskbar() {
      if (!this.taskbar) {
        this.taskbar = document.createElement('nav');
        this.taskbar.id = 'windowTaskbar';
        this.taskbar.className = 'window-taskbar';
        this.taskbar.setAttribute('aria-label', 'Thanh tác vụ');
        document.body.appendChild(this.taskbar);
        this.taskbar.addEventListener('click', e => {
          const button = e.target.closest('[data-task-window]');
          if (button?.dataset.taskWindow === '__log') setLogCollapsed(!logState.collapsed);
          else if (button) this.toggle(button.dataset.taskWindow);
        });
      }
      const logInTaskbar = !UI.release.chat && logFloatState.floating && $('logPanel');
      this.taskbar.hidden = true;
      this.taskbar.innerHTML = [...this.map.entries()].map(([id,w]) =>
        '<button type="button" class="window-task' + (w.minimized ? ' minimized' : '') +
        (this.topId() === id ? ' active' : '') + '" data-task-window="' + esc(id) +
        '" aria-pressed="' + String(this.topId() === id) + '">' + esc(w.def.label) + '</button>').join('') +
        (logInTaskbar ? '<button type="button" data-task-window="__log" class="window-task' +
          (logState.collapsed ? ' minimized' : ' active') + '" aria-pressed="' + String(!logState.collapsed) + '">Nhật ký</button>' : '');
    },
    minimize(id) {
      const w = this.map.get(id); if (!w) return;
      w.minimized = true; w.el.hidden = true;
      if (UI.current === id) UI.current = this.topId() || 'idle';
      this.updateTaskbar(); markMenu(); updateStage();
    },
    restore(id) {
      const w = this.map.get(id);
      if (!w) return this.open(id);
      w.minimized = false; w.el.hidden = false;
      this.focus(id); return w.el;
    },
    maximize(id) {
      const w = this.map.get(id); if (!w) return;
      if (w.maximized) {
        w.maximized = false;
        w.rect = this.clampRect(w.restoreRect || this.defaultRect(id));
        w.restoreRect = null;
      } else {
        w.restoreRect = { ...w.rect }; w.maximized = true;
        const W = root.innerWidth || 1280, H = root.innerHeight || 768;
        w.rect = { x: 8, y: 8, w: W - 16, h: Math.max(180,H - 64) };
      }
      this.setRect(w.el,w.rect);
      w.el.classList.toggle('maximized',w.maximized);
      w.el.querySelector('.win-max').textContent = w.maximized ? '❐' : '▢';
      w.el.querySelector('.win-max').setAttribute('aria-label',w.maximized ? 'Khôi phục kích thước' : 'Phóng to');
      if (!w.maximized) this.saveRect(id,w.rect);
      this.focus(id);
    },
    focus(id) {
      const w = this.map.get(id);
      if (!w) return;
      if (w.minimized) { w.minimized = false; w.el.hidden = false; }
      w.el.style.zIndex = ++zTop;
      this.map.forEach((v, k) => v.el.classList.toggle('top', k === id));
      if (id !== 'chat') UI.current = id;
      this.updateTaskbar();
      markMenu();
    },
    render(id) {
      const w = this.map.get(id);
      if (!w) return;
      if (UI.tipInside?.(w.body)) hideItemTip();
      const def = w.def, tab = tabOf(def), y = w.body.scrollTop;
      // Bản đồ đã mount tự cập nhật theo nhân vật/cảnh giới/vùng; không dựng lại
      // DOM khi refresh nền để giữ thu phóng, cuộn và tiêu điểm bàn phím.
      if (id === 'world' && tab === 'map' && w.tab === tab && w.body.querySelector('.world-atlas[data-mounted="true"]')) {
        def.update?.(tab);
        updateTimers();
        w.sig = def.signature?.(tab) ?? '';
        UI.tutorial?.update();
        return;
      }
      const oldTab = w.tab, oldTabMenu = w.body.querySelector('.tabbar-menu');
      const oldTabScroll = oldTabMenu?.scrollLeft || 0;
      const oldTabOpen = !!w.body.querySelector('.tabbar.open');
      const content = def.panel ? def.panel(tab) : def.render(tab);
      w.body.innerHTML = (id === 'idle' ? '<p class="screen-lead">Tu vi tự tăng khi nhập định. Đạo hữu có thể xem công pháp, vật phẩm trợ tu và mục tiêu kế tiếp bên dưới.</p>' : '') + content;
      w.body.scrollTop = y;
      w.tab = tab;
      const tabbar = w.body.querySelector('.tabbar');
      if (tabbar) {
        const menu = tabbar.querySelector('.tabbar-menu');
        if (oldTab === tab) {
          if (menu) menu.scrollLeft = oldTabScroll;
          // Vẽ lại nền (dữ liệu về, đồng hồ đếm) không được đóng menu thả xuống người chơi đang mở.
          if (oldTabOpen) { tabbar.classList.add('open'); tabbar.querySelector('.tabbar-toggle')?.setAttribute('aria-expanded', 'true'); }
        }
        else root.requestAnimationFrame(() => {
          if (tabbar.isConnected) revealHorizontalItem(menu, tabbar.querySelector('.tab.active'));
        });
      }
      if (def.pageBg) { const bg = def.pageBg(tab); if (bg) w.el.style.setProperty('--page-bg', "url('" + bg + "')"); else w.el.style.removeProperty('--page-bg'); }
      def.mount?.(tab);
      def.update?.(tab);
      updateTimers();
      w.sig = def.signature?.(tab) ?? '';
      UI.tutorial?.update();
    },
    refreshAll() { this.map.forEach((w, id) => this.render(id)); },
    /* Trang riêng: phủ đúng vùng sân khấu + nhật ký, tách biệt màn chơi. */
    pageRect() {
      const a = $('stage')?.getBoundingClientRect(), b = $('logPanel')?.getBoundingClientRect();
      if (!a || !a.width) return null;
      const bottom = b && b.height ? Math.max(a.bottom, b.bottom) : a.bottom;
      return { x: a.left, y: a.top, w: a.width, h: bottom - a.top };
    },
    defaultRect(id) {
      const layout = $('game')?.dataset.layout || 'wide';
      const W = root.innerWidth || document.documentElement.clientWidth || 1280;
      const H = root.innerHeight || document.documentElement.clientHeight || 800;
      // Truyền âm trên màn ngang thấp: không bó cửa sổ vào sân khấu chỉ cao
      // ~180 px, nếu không transcript và ô nhập sẽ bị cắt.
      if (id === 'chat' && H <= 520)
        return this.clampRect({ x: (W - Math.min(W - 16, WINDOW_SIZE.chat)) / 2, y: 8,
          w: Math.min(W - 16, WINDOW_SIZE.chat), h: H - 16 });
      // Truyền âm trên điện thoại cần đủ chỗ đọc tin và soạn, kể cả màn thấp.
      // Vị trí người chơi đã lưu vẫn được ưu tiên trong loadRect().
      if (id === 'chat' && layout === 'portrait' && W < 600) {
        const height = Math.min(H - 16, Math.max(380, H * 0.78));
        return this.clampRect({ x: 8, y: (H - height) / 2, w: W - 16, h: height });
      }
      const stage = $('stage')?.getBoundingClientRect();
      const pad = layout === 'portrait' ? 8 : 12;
      const maxW = stage ? Math.max(260, stage.width - pad * 2) : W - 16;
      const maxH = stage ? Math.max(180, stage.height - pad * 2) : H - 16;
      const width = Math.max(260, Math.min(WINDOW_SIZE[id] || 520, layout === 'portrait' ? W - 20 : maxW, W - 16));
      let height = Math.min(layout === 'portrait' ? H * 0.7 : H * 0.88, 800, maxH);
      height = Math.max(180, Math.min(height, H - 16));
      let x, y;
      /* Màn rộng: sân khấu thấp (~500px ở 768p) nên cửa sổ nội dung dài bị cắt sớm. Cho cửa sổ cao đến hết màn hình,
         đè lên phần nhật ký bên dưới (kéo thả được) để thấy nhiều nội dung hơn mà không phải cuộn. */
      const tall = layout === 'wide' && stage && H > 520 && id !== 'combat';
      if (tall) height = Math.max(height, Math.min(800, H - stage.top - 16));
      if (stage) {
        x = stage.left + (stage.width - width) / 2;
        y = tall ? stage.top + 10 : stage.top + (stage.height - height) / 2;
      } else {
        x = (W - width) / 2;
        y = (H - height) / 2;
      }
      // Điện thoại: cửa sổ chiếm trọn khoảng trống giữa bảng trạng thái và thanh menu,
      // thay vì bị bó trong sân khấu (chỉ cao ~370px nên nội dung bị cắt sớm).
      const status = $('status')?.getBoundingClientRect(), menu = $('menu')?.getBoundingClientRect();
      if (layout === 'portrait' && W < 600 && status && menu && menu.top - status.bottom > 200) {
        const top = status.bottom + 8;
        return this.clampRect({ x: 8, y: top, w: W - 16, h: menu.top - 8 - top });
      }
      /* Lịch luyện: hero và quái đứng ở hai bên giữa sân khấu nên cửa sổ ở giữa sẽ che trận đánh.
         Trên màn rộng, đặt cửa sổ dưới sân khấu (đè lên bảng nhật ký, nhật ký chiến đấu đã có trong cửa sổ). */
      if (id === 'combat' && layout === 'wide' && stage) {
        const top = stage.bottom + 6, h = H - top - 8;
        if (h >= 220) return this.clampRect({ x: stage.left, y: top, w: stage.width, h });
      }
      /* Màn ngang thấp: chừa cột kỹ năng ở mép trái sân khấu. */
      if (id === 'combat' && layout === 'wide' && stage && H <= 520) {
        return this.clampRect({ x: stage.left + 58, y, w: Math.min(width, stage.width - 66), h: height });
      }
      return this.clampRect({ x, y, w: width, h: height });
    },
    loadRect(id) {
      // Vị trí cửa sổ chat cũ lưu ở chiều ngang không còn đủ chỗ soạn tin.
      if (id === 'chat' && (root.innerHeight || document.documentElement.clientHeight) <= 520) return null;
      try {
        const raw = JSON.parse(localStorage.getItem(this.key(id)) || 'null');
        if (raw && ['x', 'y', 'w', 'h'].every(k => Number.isFinite(raw[k]))) return this.clampRect(raw);
      } catch { /* bỏ qua */ }
      return null;
    },
    saveRect(id, rect) {
      try { localStorage.setItem(this.key(id), JSON.stringify(rect)); } catch { /* bỏ qua */ }
    },
    clampRect(r) {
      const W = root.innerWidth || document.documentElement.clientWidth || 1280;
      const H = root.innerHeight || document.documentElement.clientHeight || 800;
      r.w = Math.max(260, Math.min(r.w, W - 16));
      r.h = Math.max(180, Math.min(r.h, H - 16));
      r.x = Math.max(8, Math.min(r.x, W - r.w - 8));
      r.y = Math.max(8, Math.min(r.y, H - r.h - 8));
      return r;
    },
    setRect(el, r) {
      el.style.left = r.x + 'px';
      el.style.top = r.y + 'px';
      el.style.width = r.w + 'px';
      el.style.height = r.h + 'px';
    },
    fit() {
      this.map.forEach((w, id) => {
        if (id === 'chat' && !w.maximized &&
            (root.innerHeight || document.documentElement.clientHeight) <= 520) {
          w.rect = this.defaultRect(id);
        } else if (w.maximized) {
          const W = root.innerWidth || 1280, H = root.innerHeight || 768;
          w.rect = { x: 8, y: 8, w: W - 16, h: Math.max(180, H - 64) };
        } else w.rect = this.clampRect(w.rect);
        this.setRect(w.el, w.rect);
      });
      this.fitChatToVisualViewport();
    },
    /* Bàn phím ảo có thể chỉ thu visual viewport, không phát resize trên window.
       Dùng hình chữ nhật tạm thời, không ghi đè vị trí/kích thước người chơi đã lưu. */
    fitChatToVisualViewport() {
      const w = this.map.get('chat'), viewport = root.visualViewport;
      if (!w) return;
      const composing = w.el.contains(document.activeElement) && document.activeElement.matches('input, textarea');
      const keyboard = viewport && viewport.scale === 1 && composing && viewport.height < (root.innerHeight || 0) - 80;
      w.el.classList.toggle('keyboard-open', !!keyboard);
      if (!keyboard) {
        if (w.visualRect) this.setRect(w.el, w.rect);
        w.visualRect = false;
        return;
      }
      const pad = 8, width = Math.max(0, viewport.width - pad * 2), height = Math.max(0, viewport.height - pad * 2);
      const left = viewport.offsetLeft + pad, top = viewport.offsetTop + pad;
      const rect = { w: Math.min(w.rect.w, width), h: Math.min(w.rect.h, height) };
      rect.x = Math.max(left, Math.min(w.rect.x, left + width - rect.w));
      rect.y = Math.max(top, Math.min(w.rect.y, top + height - rect.h));
      this.setRect(w.el, rect);
      w.visualRect = true;
    },
    relayout() {
      this.map.forEach((w, id) => {
        w.maximized = false; w.restoreRect = null;
        w.rect = this.clampRect(this.loadRect(id) || this.defaultRect(id));
        this.setRect(w.el, w.rect);
        this.render(id);
      });
      this.fitChatToVisualViewport();
    }
  };
  UI.windows = wins;

  function drag(handle, el, id) {
    handle.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const w = wins.map.get(id);
      if (!w) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, ox = w.rect.x, oy = w.rect.y;
      try { handle.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
      el.classList.add('drag');
      const mv = ev => {
        w.rect = wins.clampRect({ ...w.rect, x: ox + ev.clientX - sx, y: oy + ev.clientY - sy });
        wins.setRect(el, w.rect);
      };
      const up = () => {
        handle.removeEventListener('pointermove', mv);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        el.classList.remove('drag');
        wins.saveRect(id, w.rect);
      };
      handle.addEventListener('pointermove', mv);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
  }

  function resize(handle, el, id) {
    handle.addEventListener('pointerdown', e => {
      const w = wins.map.get(id);
      if (!w) return;
      e.preventDefault();
      e.stopPropagation();
      const sx = e.clientX, sy = e.clientY, ow = w.rect.w, oh = w.rect.h;
      try { handle.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
      const mv = ev => {
        w.rect = wins.clampRect({ ...w.rect, w: ow + ev.clientX - sx, h: oh + ev.clientY - sy });
        wins.setRect(el, w.rect);
      };
      const up = () => {
        handle.removeEventListener('pointermove', mv);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        wins.saveRect(id, w.rect);
      };
      handle.addEventListener('pointermove', mv);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
  }

  Object.assign(UI, { wins, tabOfDef: tabOf, revealHorizontalItem, WINDOW_ORDER, BADGED });
export {};
