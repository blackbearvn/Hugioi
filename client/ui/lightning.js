import UI from './core.js';
/* HƯ GIỚI · TIA SÉT ĐỘ KIẾP (client/ui/lightning.js)
 * Tia sét vẽ bằng canvas (không dùng sprite): đường gấp khúc chia đôi điểm giữa, nhánh rẽ, quầng sáng cộng màu,
 * chớp mây xa lúc chờ kiếp. Chỉ trang trí cho Độ kiếp đài: không đọc/ghi state, không gọi engine. */
(function (root) {
  'use strict';

  if (!UI || typeof document === 'undefined') return;
  const doc = document;
  let canvas = null, ctx = null, bolts = [], glows = [], raf = 0, ambientTimer = 0, active = false, dpr = 1, w = 0, h = 0;

  const reduced = () => { try { return !!UI.isReduced?.(); } catch { return false; } };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const stage = () => doc.getElementById('tribStage');

  function ensure() {
    const host = stage();
    if (!host) return false;
    if (!canvas || canvas.parentNode !== host) {
      canvas = doc.createElement('canvas');
      canvas.id = 'tribLightning';
      canvas.className = 'trib-lightning';
      canvas.setAttribute('aria-hidden', 'true');
      host.appendChild(canvas);
      ctx = canvas.getContext('2d');
    }
    const r = host.getBoundingClientRect();
    dpr = Math.min(2, root.devicePixelRatio || 1);
    const nw = Math.max(1, Math.round(r.width)), nh = Math.max(1, Math.round(r.height));
    if (nw !== w || nh !== h || canvas.width !== Math.round(nw * dpr)) {
      w = nw; h = nh;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    }
    return !!ctx;
  }

  /* Chia đôi điểm giữa: mỗi lần dịch ngang vuông góc đoạn thẳng. */
  function jag(x1, y1, x2, y2, spread, depth, out) {
    if (depth === 0) { out.push([x2, y2]); return; }
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const off = rnd(-spread, spread);
    const px = mx + (-dy / len) * off, py = my + (dx / len) * off;
    jag(x1, y1, px, py, spread / 2, depth - 1, out);
    jag(px, py, x2, y2, spread / 2, depth - 1, out);
  }
  function path(x1, y1, x2, y2, spread, depth) {
    const pts = [[x1, y1]];
    jag(x1, y1, x2, y2, spread, depth, pts);
    return pts;
  }

  function buildBolt(tx, ty, power) {
    const x0 = rnd(w * .3, w * .7) + (tx - w / 2) * .25, y0 = -20;
    const main = path(x0, y0, tx, ty, Math.max(40, h * .13) * (.8 + power * .4), 6);
    const forks = [];
    const nFork = Math.round(2 + power * 3);
    for (let i = 0; i < nFork; i++) {
      const at = 6 + Math.floor(Math.random() * (main.length - 14));
      const [fx, fy] = main[at];
      const dir = Math.random() < .5 ? -1 : 1;
      const len = rnd(h * .12, h * .3);
      forks.push(path(fx, fy, fx + dir * rnd(len * .4, len * .9), fy + len, len * .25, 4));
    }
    return { main, forks, born: performance.now(), life: reduced() ? 260 : 520, power };
  }

  function strokePath(pts, width, color, blur) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineWidth = width; ctx.strokeStyle = color;
    ctx.shadowColor = '#8fc4ff'; ctx.shadowBlur = blur;
    ctx.stroke();
  }

  function draw(now) {
    raf = 0;
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    bolts = bolts.filter(b => now - b.born < b.life);
    glows = glows.filter(g => now - g.born < g.life);
    for (const g of glows) {
      const k = 1 - (now - g.born) / g.life;
      const r = g.r * (1.2 - k * .4);
      const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
      grad.addColorStop(0, `rgba(235,245,255,${.9 * k})`);
      grad.addColorStop(.35, `rgba(120,170,255,${.45 * k})`);
      grad.addColorStop(1, 'rgba(60,100,220,0)');
      ctx.shadowBlur = 0; ctx.fillStyle = grad;
      ctx.fillRect(g.x - r, g.y - r, r * 2, r * 2);
    }
    for (const b of bolts) {
      const age = now - b.born, k = 1 - age / b.life;
      /* chớp lại hai nhịp đầu rồi tắt dần */
      const flick = age < 110 ? 1 : age < 160 ? .35 : age < 230 ? .95 : k;
      const a = Math.max(0, Math.min(1, flick));
      const wide = 6 + b.power * 8;
      strokePath(b.main, wide * 2.4, `rgba(80,130,255,${.16 * a})`, 30);
      strokePath(b.main, wide, `rgba(130,180,255,${.4 * a})`, 18);
      strokePath(b.main, 2.6 + b.power * 1.4, `rgba(255,255,255,${a})`, 10);
      for (const f of b.forks) {
        strokePath(f, wide * .6, `rgba(120,170,255,${.35 * a})`, 12);
        strokePath(f, 1.4, `rgba(240,248,255,${.9 * a})`, 6);
      }
    }
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over';
    if (bolts.length || glows.length) raf = root.requestAnimationFrame(draw);
  }
  const kick = () => { if (!raf) raf = root.requestAnimationFrame(draw); };

  function altar() {
    const fx = doc.getElementById('tribulationFx');
    const cs = fx ? root.getComputedStyle(fx) : null;
    const x = cs ? parseFloat(cs.getPropertyValue('--altar-x')) : NaN, y = cs ? parseFloat(cs.getPropertyValue('--altar-y')) : NaN;
    return [isNaN(x) ? w / 2 : x, isNaN(y) ? h * .62 : y];
  }

  /* power 0..1: 0 = tia mảnh từ xa, 1 = sét đánh trúng đạo thân. */
  function strike(opts = {}) {
    if (!ensure()) return;
    const power = Math.max(0, Math.min(1, opts.power == null ? .6 : opts.power));
    const [ax, ay] = altar();
    const hit = opts.hit !== false;
    const tx = hit ? ax + rnd(-14, 14) : ax + rnd(-w * .28, w * .28);
    const ty = hit ? ay - h * .05 : ay + rnd(-h * .05, h * .08);
    bolts.push(buildBolt(tx, ty, power));
    if (power > .75 && !reduced()) bolts.push(buildBolt(tx + rnd(-90, 90), ty + rnd(-10, 14), power * .7));
    glows.push({ x: tx, y: ty, r: h * (.14 + power * .16), born: performance.now(), life: reduced() ? 240 : 560 });
    const sky = stage();
    if (sky && !reduced()) {
      sky.classList.remove('sky-flash'); void sky.offsetWidth; sky.classList.add('sky-flash');
      setTimeout(() => sky.classList.remove('sky-flash'), 420);
    }
    kick();
  }

  function ambientTick() {
    ambientTimer = 0;
    if (!active) return;
    if (!reduced() && !doc.hidden) {
      const sky = stage();
      if (sky) { sky.classList.remove('sky-flash'); void sky.offsetWidth; sky.classList.add('sky-flash'); setTimeout(() => sky.classList.remove('sky-flash'), 420); }
      if (Math.random() < .55) strike({ power: rnd(.1, .35), hit: false });
    }
    ambientTimer = setTimeout(ambientTick, rnd(2600, 6200));
  }
  function storm(on) {
    active = !!on;
    clearTimeout(ambientTimer); ambientTimer = 0;
    if (on) { ensure(); ambientTimer = setTimeout(ambientTick, 1400); }
    else clear();
  }
  function clear() {
    bolts = []; glows = [];
    if (raf) { root.cancelAnimationFrame(raf); raf = 0; }
    if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }
  root.addEventListener('resize', () => { if (active) ensure(); });
  UI.lightning = { strike, storm, clear };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
