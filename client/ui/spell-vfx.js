/* HƯ GIỚI · THẦN THÔNG DỰNG BẰNG CSS/SVG
 * Sáu thần thông (kiếm, hỏa, lôi, băng, hộ thể, hồi phục) dựng hoàn toàn bằng phần tử DOM, CSS, SVG và
 * Web Animations API: không ảnh dựng sẵn, không Canvas/WebGL. Mã vẽ chiêu lấy từ gói tutien-vfx-skill
 * (XianxiaVFX); phần cảnh demo (nhân vật, bia, pháp trận, làm tối nền) được bỏ vì sân giao chiến đã có.
 * Chỉ chạy khi hiệu ứng chiến đấu được bật; chuỗi ảnh cũ (UI.vfx.effect) vẫn là đường dự phòng. */
(function (root) {
  'use strict';
  const UI = root.HU_UI;
  if (!UI) return;

  /* duration: thời lượng ở tốc độ 1×; impact: lúc đòn trúng mục tiêu (0 = chiêu hỗ trợ, không có đòn trúng). */
  const SKILLS = Object.freeze({
    sword: Object.freeze({ duration: 8000, impact: 4110, color: '#f4ca76' }),
    fire: Object.freeze({ duration: 4800, impact: 2720, color: '#ff894d' }),
    thunder: Object.freeze({ duration: 4600, impact: 1140, color: '#9dcfff' }),
    ice: Object.freeze({ duration: 4900, impact: 1700, color: '#7fe5fa' }),
    shield: Object.freeze({ duration: 5100, impact: 0, color: '#f4d592', support: true }),
    heal: Object.freeze({ duration: 5000, impact: 0, color: '#97edaa', support: true })
  });
  /* Hệ công pháp (bỏ dấu) → thần thông. Hệ khác giữ chuỗi ảnh cũ. */
  const BY_ELEMENT = Object.freeze({ kim: 'sword', hoa: 'fire', loi: 'thunder', thuy: 'ice', bang: 'ice' });
  /* Nhịp nền của thần thông so với bản demo (1 = nguyên bản). Kiếm trận từ 8 s còn ~6,4 s. */
  const BASE_SPEED = 1.25;
  const MAX_LIVE = 2;
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const bladeMarkup = '<span class="tail"></span><span class="blade"></span><span class="guard"></span><span class="hilt"></span>';
  const clamp = (n, min, max, fallback) => Number.isFinite(Number(n)) ? Math.min(max, Math.max(min, Number(n))) : fallback;
  const random = (a, b) => a + Math.random() * (b - a);
  const pose = (x = 0, y = 0, rotate = 0, scaleX = 1, scaleY = scaleX) => `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${rotate}deg) scale(${scaleX},${scaleY})`;
  const node = (className, parent, styles = {}) => {
    const item = document.createElement('div');
    item.className = className;
    Object.assign(item.style, styles);
    parent?.append(item);
    return item;
  };
  const bezier = (p0, p1, p2, p3, t) => {
    const s = 1 - t;
    return { x: s ** 3 * p0.x + 3 * s * s * t * p1.x + 3 * s * t * t * p2.x + t ** 3 * p3.x, y: s ** 3 * p0.y + 3 * s * s * t * p1.y + 3 * s * t * t * p2.y + t ** 3 * p3.y };
  };

  class Engine {
    constructor(container, options = {}) {
      this.root = container;
      this.root.classList.add('spell-vfx');
      this.skill = { id: options.skill, ...SKILLS[options.skill] };
      this.options = {
        speed: clamp(options.speed, .5, 4, 1),
        intensity: clamp(options.intensity, .2, 1, .7),
        particles: options.particles !== false
      };
      this.onShake = options.onShake;
      this.onDone = options.onDone;
      this.animations = new Set();
      this.timers = new Set();
      this.frame = null;
      this.lastTime = null;
      this.elapsed = 0;
      this.active = false;
      this.destroyed = false;
      this.trailLayer = null;
      this.tick = this.tick.bind(this);
      this.camera = node('spell-camera', this.root);
      this.transient = node('spell-layer', this.camera);
      this.root.style.setProperty('--fx', this.skill.color);
    }

    /* source/target: toạ độ px trong khung hiệu ứng (chiêu hỗ trợ chỉ dùng source). */
    cast({ source, target }) {
      if (this.destroyed) return false;
      const w = this.root.clientWidth, h = this.root.clientHeight;
      if (!w || !h) return false;
      const unit = Math.max(.55, Math.min(w / 670, h / 410, 1.3));
      const scene = { w, h, unit, source, target: target || source };
      this.clearTransient();
      this.elapsed = 0;
      this.lastTime = null;
      this.active = true;
      this.charge(scene);
      this[`cast${this.skill.id[0].toUpperCase()}${this.skill.id.slice(1)}`](scene);
      this.startClock();
      return true;
    }

    animate(item, frames, duration, delay = 0, remove = true, easing = 'linear') {
      const animation = item.animate(frames, { duration, delay, fill: 'both', easing });
      animation.playbackRate = this.options.speed;
      this.animations.add(animation);
      const done = () => {
        this.animations.delete(animation);
        if (remove) item.remove();
        animation.cancel();
      };
      animation.finished.then(done, () => {
        this.animations.delete(animation);
        if (remove) item.remove();
      });
      return animation;
    }

    spawn(className, point, frames, duration, delay = 0, optional = false, styles = {}) {
      if ((optional && !this.options.particles) || this.transient.childElementCount >= 240) return null;
      const item = node(`sp-particle ${className}`, this.transient, { left: `${point.x}px`, top: `${point.y}px`, ...styles });
      if (optional) item.dataset.optional = '';
      this.animate(item, frames, duration, delay);
      return item;
    }

    ring(point, delay, { size = 120, duration = 1000, ground = false, from = .25, to = 1.5, opacity = .8, rotate = 0 } = {}) {
      this.spawn(ground ? 'vfx-ground-ring' : 'sp-ring', point, [
        { transform: pose(0, 0, rotate, from), opacity: 0 },
        { transform: pose(0, 0, rotate, from + .12), opacity, offset: .12 },
        { transform: pose(0, 0, rotate, to), opacity: 0 },
      ], duration, delay, false, { width: `${size}px`, height: `${ground ? size * .3 : size}px` });
    }

    charge({ source, unit }) {
      this.ring(source, 0, { size: 110 * unit, duration: 1200, from: 1.4, to: .2, opacity: .7 });
      this.spawn('vfx-charge', source, [
        { transform: pose(0, 0, 0, .2), opacity: 0 },
        { transform: pose(12 * unit, -12 * unit, 0, 1.1), opacity: .9, offset: .75 },
        { transform: pose(15 * unit, -12 * unit, 0, .5), opacity: 0 },
      ], 1450);
      for (let i = 0; i < Math.round(24 * this.options.intensity); i++) {
        const angle = i * 2.4;
        const radius = random(65, 115) * unit;
        this.spawn('vfx-spark', source, [
          { transform: pose(Math.cos(angle) * radius, Math.sin(angle) * radius), opacity: 0 },
          { opacity: .8, offset: .15 },
          { transform: pose(0, -8 * unit, 0, .35), opacity: 0 },
        ], random(650, 1100), i * 24, true);
      }
    }

    burst(point, delay, unit, { size = 130, count = 18, power = 1, ground = true } = {}) {
      this.spawn('vfx-bloom', point, [
        { transform: pose(0, 0, 0, .12), opacity: 0 },
        { transform: pose(0, 0, 0, power), opacity: .95, offset: .13 },
        { transform: pose(0, 0, 0, power * 1.5), opacity: 0 },
      ], 850, delay);
      this.ring(point, delay + 35, { size: size * unit, duration: 1050, from: .15, to: 1.4 * power });
      if (ground) this.ring({ x: point.x, y: point.y + 38 * unit }, delay + 70, { size: size * unit * 1.5, duration: 1300, ground: true, from: .2, to: 1.2 });
      const amount = Math.round(count * this.options.intensity);
      for (let i = 0; i < amount; i++) {
        const angle = i / amount * TAU + random(-.12, .12);
        const radius = random(70, 145) * unit * power;
        const dx = Math.cos(angle) * radius;
        const dy = Math.sin(angle) * radius * .7;
        this.spawn(i % 3 ? 'vfx-streak' : 'vfx-spark', point, [
          { transform: pose(0, 0, angle * 180 / Math.PI, .2), opacity: 0 },
          { transform: pose(dx * .35, dy * .35, angle * 180 / Math.PI, 1), opacity: 1, offset: .16 },
          { transform: pose(dx, dy + 25 * unit, angle * 180 / Math.PI, .2), opacity: 0 },
        ], random(650, 1200), delay + random(0, 90), true);
      }
    }

    recoil(delay, strength = 3, duration = 260) {
      if (this.onShake) {
        const speed = this.options.speed;
        const id = setTimeout(() => { this.timers.delete(id); if (!this.destroyed) this.onShake(strength, duration / speed); }, delay / speed);
        this.timers.add(id);
        return;
      }
      const samples = Math.max(25, Math.ceil(duration / 36));
      const frames = duration > 260 ? Array.from({ length: samples }, (_, i) => {
        const t = i / (samples - 1);
        const envelope = i === 0 ? 0 : duration > 1800 ? Math.min(1, (1 - t) / .18) : (1 - t) ** .7;
        const x = Math.sin(i * 2.4) * strength * envelope;
        const y = Math.cos(i * 2.9) * strength * .6 * envelope;
        const roll = Math.sin(i * 1.9) * Math.min(.65, strength * .04) * envelope;
        return { offset: t, transform: `translate(${x}px,${y}px) rotate(${roll}deg)` };
      }) : [
        { transform: 'translate(0,0)' },
        { transform: `translate(${-strength}px,${strength / 2}px)`, offset: .12 },
        { transform: `translate(${strength}px,${-strength / 2}px)`, offset: .3 },
        { transform: `translate(${-strength / 2}px,0)`, offset: .53 },
        { transform: 'translate(0,0)' },
      ];
      this.animate(this.camera, frames, duration, delay, false);
    }

    curvedTrail(points, delay, duration) {
      if (!this.trailLayer) {
        this.trailLayer = document.createElementNS(NS, 'svg');
        this.trailLayer.setAttribute('class', 'vfx-curve-trails');
        this.trailLayer.setAttribute('viewBox', `0 0 ${this.root.clientWidth} ${this.root.clientHeight}`);
        this.transient.prepend(this.trailLayer);
      }
      const [a, b, c, d] = points;
      const geometry = `M ${a.x} ${a.y} C ${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`;
      for (const className of ['curve-aura', 'curve-core']) {
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', geometry);
        path.setAttribute('pathLength', '1');
        path.setAttribute('class', className);
        this.trailLayer.append(path);
        this.animate(path, [
          { strokeDashoffset: '0.25', opacity: 0 },
          { strokeDashoffset: '0.05', opacity: .75, offset: .16 },
          { strokeDashoffset: '-0.75', opacity: .65, offset: .8 },
          { strokeDashoffset: '-1', opacity: 0 },
        ], duration, delay);
      }
    }

    castSword({ source, target, unit, w, h }) {
      const center = { x: source.x, y: source.y - 18 * unit };
      const skyY = Math.max(84, Math.min(h * .23, target.y - 118 * unit));
      const ground = { x: target.x, y: Math.min(h - 64, target.y + Math.max(58, 66 * unit)) };
      const rainStart = 3850;
      const rainDuration = 3000;
      const scale = unit * 1.07;
      const radius = 43 * scale + 2 * unit;

      // Five inward-facing blades rotate behind the caster as one formation.
      for (let i = 0; i < 5; i++) {
        const sky = { x: target.x + (i - 2) * 26 * unit, y: skyY + (i % 2) * 9 * unit };
        const launchAt = rainStart + i * 45;
        const impact = launchAt + 260;
        const duration = impact + 100;
        const frames = [];
        const key = (time, point, angle, opacity = 1) => frames.push({ offset: time / duration,
          transform: pose(point.x - center.x, point.y - center.y, angle, scale), opacity });
        let launch, angle;
        for (let j = 0; j <= 28; j++) {
          const t = j / 28;
          const spin = i / 5 * TAU - Math.PI / 2 + t * TAU * .85;
          launch = { x: center.x + Math.cos(spin) * radius, y: center.y + Math.sin(spin) * radius };
          angle = spin * 180 / Math.PI + 180;
          key(t * 1150, launch, angle, j === 0 ? 0 : 1);
        }
        const up = angle + ((-90 - angle) % 360 + 540) % 360 - 180;
        const p1 = { x: launch.x + w * .18, y: Math.max(58, launch.y - 120 * unit) };
        const p2 = { x: sky.x - w * .09, y: sky.y + 40 * unit };
        for (let j = 1; j <= 22; j++) {
          const t = j / 22;
          const eased = t * t * (3 - 2 * t);
          const point = bezier(launch, p1, p2, sky, eased);
          key(1150 + t * 1350, point, angle + (up - angle) * eased);
        }
        this.curvedTrail([launch, p1, p2, sky], 1150, 1400);
        const turnStart = 2600 + i * 25;
        const turnEnd = turnStart + 900;
        const aim = Math.atan2(target.y - sky.y, target.x - sky.x) * 180 / Math.PI;
        const down = up + 180 + aim - 90;
        key(turnStart, sky, up);
        for (let j = 1; j <= 14; j++) {
          const t = j / 14;
          key(turnStart + t * 900, sky, up + (down - up) * t * t * (3 - 2 * t));
        }
        key(launchAt, sky, down);
        const end = { x: target.x + (i - 2) * 9 * unit, y: ground.y - 43 * scale };
        for (let j = 1; j <= 10; j++) {
          const t = j / 10;
          key(launchAt + 260 * t, { x: sky.x + (end.x - sky.x) * t ** 2,
            y: sky.y + (end.y - sky.y) * t ** 2 }, down);
        }
        key(duration, { x: end.x, y: end.y + 8 * unit }, down, 0);
        const blade = this.spawn('sword-flight sword-formation', center, frames, duration);
        if (blade) {
          blade.innerHTML = bladeMarkup;
          this.animate(blade.querySelector('.tail'), [
            { offset: 0, opacity: 0 }, { offset: 1150 / duration, opacity: 0 },
            { offset: 1450 / duration, opacity: .5 }, { offset: 2500 / duration, opacity: .02 },
            { offset: turnEnd / duration, opacity: .02 }, { offset: launchAt / duration, opacity: .12 },
            { offset: (launchAt + 40) / duration, opacity: .9 }, { offset: 1, opacity: 0 },
          ], duration, 0, false);
        }
      }

      // The circle opens after the five blades begin pointing at the opponent.
      const gate = this.spawn('sword-sky-gate', { x: target.x, y: skyY + 12 * unit }, [
        { transform: pose(0, 0, 0, .55), opacity: 0 },
        { transform: pose(0, 0, 0, 1), opacity: .85, offset: .15 },
        { transform: pose(0, 0, 0, 1), opacity: .8, offset: .85 },
        { transform: pose(0, 0, 0, 1.12), opacity: 0 },
      ], 4100, 3200, false, { width: `${220 * unit}px`, height: `${72 * unit}px` });
      if (gate) {
        const runes = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'].map((rune, i) => {
          const angle = i / 8 * TAU;
          return `<text x="${100 + Math.cos(angle) * 78}" y="${104 + Math.sin(angle) * 78}">${rune}</text>`;
        }).join('');
        gate.innerHTML = `<svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="87" stroke-dasharray="3 5"/><g class="sky-sigil-spin"><path d="M100 36 138 152 39 80 161 80 62 152Z"/><circle cx="100" cy="100" r="64"/>${runes}</g></svg>`;
        this.animate(gate.querySelector('.sky-sigil-spin'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(240deg)' }], 4100, 3200, false);
      }

      // Reuse twelve rain lanes for the full three seconds instead of accumulating nodes.
      for (let lane = 0; lane < 12; lane++) {
        const x = target.x + (((lane * 5) % 12) - 5.5) * 14 * unit;
        const sky = { x, y: skyY + (lane % 3) * 6 * unit };
        const size = unit * (.64 + lane % 3 * .07);
        const landing = { x: target.x + (x - target.x) * .7,
          y: ground.y + (lane % 4 - 1.5) * 6 * unit };
        const end = { x: landing.x, y: landing.y - 43 * size };
        const angle = Math.atan2(end.y - sky.y, end.x - sky.x) * 180 / Math.PI;
        const flightFrames = [];
        const impactFrames = [];
        const ringFrames = [];
        const total = rainDuration + 350;
        const key = (frames, time, transform, opacity) => frames.push({ offset: time / total, transform, opacity });
        key(flightFrames, 0, pose(0, 0, angle, size), 0);
        key(impactFrames, 0, pose(), 0);
        key(ringFrames, 0, pose(), 0);
        for (let start = lane * 23; start < rainDuration - 170; start += 400) {
          const travel = Math.min(240 + lane % 3 * 12, rainDuration - start);
          const hit = start + travel;
          key(flightFrames, start, pose(0, 0, angle, size), 0);
          key(flightFrames, start + 18, pose(0, 0, angle, size), 1);
          for (let j = 1; j <= 7; j++) {
            const t = j / 7;
            key(flightFrames, start + 18 + (travel - 18) * t,
              pose((end.x - sky.x) * t ** 1.7, (end.y - sky.y) * t ** 1.7, angle, size), 1);
          }
          key(flightFrames, hit + 38, pose(end.x - sky.x, end.y - sky.y + 10 * unit, angle, size), 0);
          key(impactFrames, hit, pose(0, -10 * unit, 0, .2), 0);
          key(impactFrames, hit + 22, pose(0, -20 * unit, 0, unit), .9);
          key(impactFrames, hit + 155, pose(0, -28 * unit, 0, unit * 1.25, unit * .4), 0);
          key(ringFrames, hit, pose(0, 0, 0, .12), 0);
          key(ringFrames, hit + 30, pose(0, 0, 0, .3), .75);
          key(ringFrames, hit + 285, pose(0, 0, 0, 1.25), 0);
        }
        key(flightFrames, total, pose(0, 0, angle, size), 0);
        key(impactFrames, total, pose(), 0);
        key(ringFrames, total, pose(), 0);
        const blade = this.spawn('sword-flight sword-rain-drop', sky, flightFrames, total, rainStart);
        if (blade) blade.innerHTML = bladeMarkup;
        this.spawn('sword-impact', landing, impactFrames, total, rainStart);
        this.spawn('vfx-ground-ring', landing, ringFrames, total, rainStart, false,
          { width: `${80 * unit}px`, height: `${25 * unit}px` });
      }
      for (let i = 0; i < 3; i++) this.burst(ground, 4250 + i * 1000, unit, { size: 115, count: 12, power: .75 });
      this.burst(ground, 6800, unit, { size: 175, count: 24, power: 1.1 });
      this.recoil(4080, 16 * unit, 3100);
    }

    castFire({ source, target, unit }) {
      const crown = { x: source.x + 30 * unit, y: Math.max(75, source.y - 165 * unit) };
      const positions = [crown,
        { x: crown.x - 80 * unit, y: crown.y + 50 * unit },
        { x: crown.x + 80 * unit, y: crown.y + 50 * unit },
        { x: crown.x, y: crown.y + 100 * unit }];
      for (let i = 0; i < 4; i++) {
        const launch = 2450 + i * 85;
        const impact = launch + 270;
        const duration = impact + 65;
        const place = positions[i];
        const angle = Math.atan2(target.y - place.y, target.x - place.x) * 180 / Math.PI;
        const frames = [];
        const key = (time, point, scale, opacity, rotate = 0) => frames.push({ offset: time / duration,
          transform: pose(point.x - source.x, point.y - source.y, rotate, scale * unit), opacity });
        if (i === 0) {
          key(0, { x: source.x + 18 * unit, y: source.y - 15 * unit }, .12, 0);
          key(180, { x: source.x + 22 * unit, y: source.y - 28 * unit }, .2, 1);
          key(700, { x: crown.x, y: crown.y + 48 * unit }, .64, 1);
          key(1350, crown, 1.1, 1);
        } else {
          const split = 1450 + (i - 1) * 70;
          key(0, crown, .15, 0);
          key(split, crown, .15, 0);
          key(split + 60, crown, .35, .8);
          for (let j = 1; j <= 9; j++) {
            const t = j / 9;
            const eased = 1 - (1 - t) ** 3;
            key(split + 60 + t * 440, { x: crown.x + (place.x - crown.x) * eased,
              y: crown.y + (place.y - crown.y) * eased }, .35 + .75 * eased, 1);
          }
        }
        key(launch - 80, place, 1.1, 1);
        key(launch, place, 1.1, 1, angle);
        for (let j = 1; j <= 12; j++) {
          const t = j / 12;
          const progress = t ** 1.25;
          key(launch + t * 270, { x: place.x + (target.x - place.x) * progress,
            y: place.y + (target.y - place.y) * progress }, 1.1 - .3 * t, 1, angle);
        }
        key(duration, target, .3, 0, angle);
        const ball = this.spawn(`fireball${i === 0 ? ' fireball-primary' : ' fireball-copy'}`, source, frames, duration);
        if (ball) {
          ball.innerHTML = '<span class="fireball-tail"></span><span class="fireball-corona"></span><span class="fireball-core"></span>';
          this.animate(ball.querySelector('.fireball-tail'), [
            { offset: 0, opacity: 0 }, { offset: launch / duration, opacity: 0 },
            { offset: (launch + 25) / duration, opacity: .9 }, { offset: impact / duration, opacity: .9 },
            { offset: 1, opacity: 0 },
          ], duration, 0, false);
        }
        this.burst(target, impact, unit, { size: i === 3 ? 160 : 95, count: i === 3 ? 22 : 10, power: i === 3 ? 1.15 : .7 });
      }
      this.ring(crown, 1280, { size: 115 * unit, duration: 950, from: .65, to: 1.4, opacity: .65 });
      for (let i = 0; i < Math.round(22 * this.options.intensity); i++) {
        const x = random(-80, 80) * unit;
        this.spawn(i % 3 === 0 ? 'fire-smoke' : 'fire-tongue', target, [
          { transform: pose(x * .2, 25 * unit, 0, unit * .2), opacity: 0 },
          { transform: pose(x * .6, -15 * unit, -10, unit * .7), opacity: .65, offset: .25 },
          { transform: pose(x, -100 * unit, 20, unit * .15), opacity: 0 },
        ], 1250, 2900 + random(0, 350), true);
      }
      this.recoil(2720, 8 * unit, 650);
    }

    castThunder({ source, target, unit, w, h }) {
      this.spawn('storm-cloud', { x: target.x - w * .06, y: h * .23 }, [
        { transform: pose(-40, 0, 0, .6), opacity: 0 },
        { transform: pose(0, 0, 0, 1.15), opacity: .9, offset: .25 },
        { transform: pose(30, 0, 0, 1.3), opacity: .8, offset: .75 },
        { transform: pose(60, -20, 0, 1.5), opacity: 0 },
      ], 3500, 100);
      for (let strike = 0; strike < 3; strike++) {
        const delay = 1050 + strike * 810;
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'sp-particle vfx-lightning');
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        let last = { x: target.x + random(-30, 30) * unit, y: h * .19 };
        let d = `M ${last.x} ${last.y}`;
        let branches = '';
        for (let i = 1; i <= 13; i++) {
          const point = { x: target.x + (i === 13 ? 0 : random(-35, 35) * unit), y: h * .19 + (target.y - h * .19) * (i / 13) };
          d += ` L ${point.x} ${point.y}`;
          if (i === 4 || i === 7 || i === 10) {
            const direction = i % 2 ? 1 : -1;
            branches += ` M ${point.x} ${point.y} l ${35 * direction * unit} ${12 * unit} l ${-12 * direction * unit} ${15 * unit} l ${45 * direction * unit} ${30 * unit}`;
          }
          last = point;
        }
        for (const [className, geometry] of [['bolt-aura', d], ['bolt-line', d], ['bolt-branch', branches]]) {
          const path = document.createElementNS(NS, 'path');
          path.setAttribute('class', className);
          path.setAttribute('d', geometry);
          svg.append(path);
        }
        this.transient.append(svg);
        this.animate(svg, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .8, offset: .3 }, { opacity: .2, offset: .55 }, { opacity: 0 }], 530, delay);
        this.burst(target, delay + 90, unit, { size: 140 + strike * 15, count: 22, power: .9 + strike * .1 });
      }
      this.ring(source, 500, { size: 130 * unit, duration: 1800, from: .5, to: 1.2, opacity: .5 });
      this.recoil(2750, 4);
    }

    castIce({ source, target, unit }) {
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      for (let i = 0; i < 12; i++) {
        const bend = (i - 5.5) * 12 * unit;
        this.spawn('ice-dart', source, [
          { transform: pose(-10, -15, -15, unit * .3), opacity: 0 },
          { transform: pose(dx * .3, dy * .3 + bend, bend * .25, unit), opacity: .95, offset: .4 },
          { transform: pose(dx, dy, -bend * .25, unit * .7), opacity: 0 },
        ], 1000, 500 + i * 75);
      }
      for (let i = 0; i < 30; i++) {
        const angle = i / 30 * TAU;
        const radius = random(15, 82) * unit;
        const location = { x: target.x + Math.cos(angle) * radius, y: target.y + 25 * unit + Math.sin(angle) * radius * .35 };
        const height = random(60, 140) * unit;
        this.spawn('ice-shard', location, [
          { transform: pose(0, 15, Math.cos(angle) * 25, .2, .05), opacity: 0 },
          { transform: pose(0, -height * .35, Math.cos(angle) * 25, unit, 1), opacity: .9, offset: .25 },
          { transform: pose(0, -height * .35, Math.cos(angle) * 25, unit, 1), opacity: .8, offset: .72 },
          { transform: pose(Math.cos(angle) * 20, -height * .15, Math.cos(angle) * 35, .1, .3), opacity: 0 },
        ], 2150, 1270 + i * 37, false, { height: `${height}px` });
      }
      for (let i = 0; i < 10; i++) {
        const t = i / 10;
        this.spawn('ice-shard', { x: source.x + dx * t, y: source.y + 55 * unit + dy * t }, [
          { transform: pose(0, 0, -30, .1, .1), opacity: 0 },
          { transform: pose(0, -12, -30, .35, .45), opacity: .6, offset: .2 },
          { transform: pose(0, -12, -30, .35, .45), opacity: 0 },
        ], 1800, 650 + t * 800);
      }
      this.spawn('ice-mist', target, [{ transform: pose(0, 50, 0, .2), opacity: 0 }, { transform: pose(0, 40, 0, 1.4), opacity: .8, offset: .4 }, { transform: pose(0, 30, 0, 1.8), opacity: 0 }], 2500, 1500);
      this.burst(target, 1700, unit, { size: 155, count: 26, power: .9 });
      this.recoil(1750, 2);
    }

    castShield({ source, unit, w, h }) {
      const radius = Math.min(118 * unit, h * .28);
      const center = { x: source.x, y: source.y + 10 * unit };
      this.spawn('vfx-dome', center, [
        { transform: pose(0, 15, 0, .15), opacity: 0 },
        { transform: pose(0, 0, 0, 1), opacity: .9, offset: .2 },
        { transform: pose(0, 0, 0, 1), opacity: .85, offset: .77 },
        { transform: pose(0, 0, 0, 1.18), opacity: 0 },
      ], 4300, 250, false, { width: `${radius * 2}px`, height: `${radius * 2}px` });
      for (let i = 0; i < 20; i++) {
        const angle = i / 20 * TAU;
        const x = Math.cos(angle) * radius * .83;
        const y = Math.sin(angle) * radius * .83;
        this.spawn('shield-tile', center, [
          { transform: pose(x * 1.8, y * 1.8, i * 18, .1), opacity: 0 },
          { transform: pose(x, y, i * 18, unit * .65), opacity: .3, offset: .23 },
          { transform: pose(x, y, i * 18 + 30, unit * .65), opacity: .35, offset: .75 },
          { transform: pose(x * 1.15, y * 1.15, i * 18 + 60, unit * .2), opacity: 0 },
        ], 3900, 350 + i * 12);
      }
      for (let i = 0; i < 3; i++) {
        const from = { x: i % 2 ? w * .96 : w * .04, y: h * (.24 + i * .12) };
        const hit = { x: center.x + (i % 2 ? 1 : -1) * radius * .9, y: center.y - 25 * unit };
        const dx = hit.x - from.x;
        const dy = hit.y - from.y;
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        const delay = 1100 + i * 850;
        this.spawn('hostile-bolt', from, [
          { transform: pose(0, 0, angle, unit), opacity: 0 },
          { opacity: 1, offset: .15 },
          { transform: pose(dx, dy, angle, unit), opacity: 1, offset: .65 },
          { transform: pose(dx - dx * .3, dy - 80 * unit, -angle, unit * .5), opacity: 0 },
        ], 1050, delay);
        this.burst(hit, delay + 680, unit, { size: 70, count: 13, power: .65, ground: false });
      }
      this.ring({ x: source.x, y: source.y + 60 * unit }, 450, { ground: true, size: 225 * unit, duration: 4000, from: .4, to: 1.15, opacity: .8 });
    }

    castHeal({ source, unit }) {
      this.spawn('heal-pillar', { x: source.x, y: source.y - 20 * unit }, [
        { transform: pose(0, 35, 0, .6, .1), opacity: 0 },
        { transform: pose(0, 0, 0, 1, 1), opacity: .7, offset: .25 },
        { transform: pose(0, -20, 0, 1.2, 1.2), opacity: .4, offset: .75 },
        { transform: pose(0, -50, 0, 1.4, 1.3), opacity: 0 },
      ], 4200, 300);
      const count = Math.round(44 * this.options.intensity);
      for (let i = 0; i < count; i++) {
        const angle = i * 2.4;
        const frames = [];
        for (let j = 0; j <= 30; j++) {
          const t = j / 30;
          const turn = angle + t * TAU * 1.5;
          const radius = (62 - t * 20) * unit;
          const x = Math.cos(turn) * radius;
          const y = 68 * unit - t * 210 * unit + Math.sin(turn) * 15 * unit;
          const scale = (.5 + (Math.sin(turn) + 1) * .3) * unit;
          frames.push({ offset: t, transform: pose(x, y, turn * 180 / Math.PI, scale), opacity: t < .1 ? t * 8 : t > .8 ? (1 - t) * 4 : .85 });
        }
        this.spawn('heal-leaf', source, frames, 2600, 300 + i * 49, true);
      }
      for (let i = 0; i < 12; i++) {
        const x = random(-75, 75) * unit;
        this.spawn(i % 3 === 0 ? 'heal-plus' : 'heal-light', source, [
          { transform: pose(x, 65 * unit, 0, .4), opacity: 0 },
          { opacity: .75, offset: .25 },
          { transform: pose(x * .6, -155 * unit, 0, .7), opacity: 0 },
        ], 2100, 500 + i * 140, true);
      }
      for (let i = 0; i < 3; i++) this.ring({ x: source.x, y: source.y + 65 * unit }, 400 + i * 850, { ground: true, size: 195 * unit, duration: 2000, from: .35, to: 1.4, opacity: .85 });
      this.ring(source, 1100, { size: 150 * unit, duration: 2100, from: .4, to: 1.6, opacity: .3 });
    }


    tick(time) {
      this.frame = null;
      if (this.destroyed || !this.active) return;
      if (this.lastTime !== null) this.elapsed += Math.max(0, time - this.lastTime) * this.options.speed;
      this.lastTime = time;
      if (this.elapsed >= this.skill.duration) { this.finish(true); return; }
      this.frame = requestAnimationFrame(this.tick);
    }

    startClock() {
      if (this.frame === null && !this.destroyed) {
        this.lastTime = null;
        this.frame = requestAnimationFrame(this.tick);
      }
    }

    clearTransient() {
      for (const animation of this.animations) animation.cancel();
      this.animations.clear();
      this.transient?.replaceChildren();
      this.trailLayer = null;
    }

    finish(completed) {
      if (this.destroyed) return;
      this.destroyed = true;
      this.active = false;
      if (this.frame !== null) cancelAnimationFrame(this.frame);
      this.frame = null;
      this.timers.forEach(id => clearTimeout(id));
      this.timers.clear();
      this.clearTransient();
      this.root.remove();
      this.onDone?.(completed);
    }

    stop() { this.finish(false); }
  }

  /* ---- API cho sân giao chiến ---- */
  const live = new Set();
  const plain = text => String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();
  const speedFor = rate => clamp(BASE_SPEED * (Number(rate) || 1), .5, 4, BASE_SPEED);
  const enabled = () => !!UI.vfx?.effectsEnabled?.() && !document.hidden;

  /* Chọn thần thông cho một lượt công pháp; null = dùng chuỗi ảnh cũ. Thể tu luôn dùng chuỗi ảnh. */
  function pick(p, path) {
    if (!p || p.action !== 'manual' || path === 'the') return null;
    if (p.dealt > 0) return BY_ELEMENT[plain(p.element)] || null;
    if (p.healed > 0 || p.skillKind === 'heal') return 'heal';
    return p.skillKind === 'guard' ? 'shield' : null;
  }
  const duration = (id, rate = 1) => SKILLS[id] ? SKILLS[id].duration / speedFor(rate) : 0;
  const impact = (id, rate = 1) => SKILLS[id] ? SKILLS[id].impact / speedFor(rate) : 0;

  /* opts: { rate, source: 'battleSelf', target: 'battleFoe', layer, onShake(strength, ms), onDone(completed) }
     Trả về { stop() } hoặc null khi không thể phát (tắt hiệu ứng, thiếu sân, quá nhiều chiêu đang chạy). */
  function cast(id, opts = {}) {
    const skill = SKILLS[id];
    if (!skill || !enabled() || live.size >= MAX_LIVE) return null;
    const from = UI.vfx.position?.(opts.source || 'battleSelf', opts.layer);
    const to = skill.support ? from : UI.vfx.position?.(opts.target || 'battleFoe', opts.layer);
    if (!from || !to || !from.battle || from.host !== to.host) return null;
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    from.host.append(el);
    let handle;
    const engine = new Engine(el, { skill: id, speed: speedFor(opts.rate), intensity: root.innerWidth < 600 ? .45 : .7,
      onShake: opts.onShake, onDone: completed => { live.delete(handle); opts.onDone?.(completed); } });
    handle = { el, stop: () => engine.stop() };
    live.add(handle);
    if (!engine.cast({ source: { x: from.x, y: from.y }, target: { x: to.x, y: to.y } })) { engine.stop(); return null; }
    return handle;
  }

  const stopAll = () => [...live].forEach(handle => handle.stop());
  document.addEventListener?.('visibilitychange', () => { if (document.hidden) stopAll(); });

  UI.spell = { pick, duration, impact, cast, stopAll, skills: SKILLS };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
