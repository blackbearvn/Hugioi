import UI from '../ui/core.js';
/* HƯ GIỚI · ÂM THANH GIAO DIỆN VÀ THIẾT LẬP THIẾT BỊ
   Tiếng chạm nút và chuông thông báo được tổng hợp bằng WebAudio, không cần tệp âm thanh.
   Tùy chọn lưu trên thiết bị này (localStorage), dùng được cả ở menu chính khi chưa vào game. */
(function (root) {
  'use strict';

  if (!UI) return;

  const KEY = 'hu-device-audio';
  const DEFAULTS = { music: true, musicVolume: 40, sfx: true, notify: true };
  let cache = null;

  const read = () => {
    if (cache) return cache;
    let saved = {};
    try { saved = JSON.parse(root.localStorage.getItem(KEY) || '{}') || {}; } catch { saved = {}; }
    cache = Object.assign({}, DEFAULTS, saved);
    return cache;
  };
  const device = {
    defaults: DEFAULTS,
    get(key) { return read()[key]; },
    all() { return Object.assign({}, read()); },
    set(key, value) {
      if (!(key in DEFAULTS)) return;
      read()[key] = value;
      try { root.localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* vẫn dùng được trong phiên */ }
    }
  };

  let ctx = null, last = 0;
  const context = () => {
    if (ctx) return ctx;
    const Ctor = root.AudioContext || root.webkitAudioContext;
    if (!Ctor) return null;
    try { ctx = new Ctor(); } catch { ctx = null; }
    return ctx;
  };
  const NOTES = {
    tap: [[620, 0, .05, 'sine', .05], [410, .015, .07, 'sine', .035]],
    confirm: [[523, 0, .12, 'triangle', .06], [784, .08, .2, 'triangle', .06]],
    notify: [[880, 0, .5, 'sine', .06], [1320, 0, .4, 'sine', .03]],
    loot: [[660, 0, .14, 'triangle', .05], [880, .09, .14, 'triangle', .05], [1175, .18, .3, 'triangle', .05]],
    danger: [[196, 0, .28, 'triangle', .07], [147, .1, .36, 'triangle', .06]]
  };
  function play(name) {
    const prefs = read();
    if (!prefs.sfx || !NOTES[name] || root.document?.hidden) return;
    const c = context();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    const now = c.currentTime;
    for (const [freq, at, len, type, vol] of NOTES[name]) {
      const osc = c.createOscillator(), gain = c.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + at);
      gain.gain.exponentialRampToValueAtTime(vol, now + at + .01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + len);
      osc.connect(gain).connect(c.destination);
      osc.start(now + at);
      osc.stop(now + at + len + .02);
    }
  }
  const forToast = type => type === 'danger' ? 'danger' : type === 'loot' || type === 'success' || type === 'tribulation' ? 'loot' : 'notify';

  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const t = e.target.closest?.('button, [data-act], [data-action], [data-go], .tab, summary');
    if (!t || t.disabled || t.getAttribute('aria-disabled') === 'true') return;
    const nowMs = Date.now();
    if (nowMs - last < 60) return;
    last = nowMs;
    play(t.matches('.btn-gold, #menuStart') ? 'confirm' : 'tap');
  }, true);

  UI.device = device;
  UI.sfx = { play, notify: type => play(forToast(type)) };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
