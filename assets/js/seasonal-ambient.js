const SEASONS = new Set(['christmas', 'newyear', 'valentine', 'halloween']);

export function getActiveSeason(now = new Date(), search = typeof location !== 'undefined' ? location.search : '') {
  try {
    const q = new URLSearchParams(search).get('season')?.toLowerCase();
    if (q === 'off') return null;
    if (q && SEASONS.has(q)) return q;
  } catch { /* ignore */ }
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if (m === 12 && d <= 29) return 'christmas';
  if ((m === 12 && d >= 30) || (m === 1 && d <= 6)) return 'newyear';
  if (m === 2 && d >= 12 && d <= 15) return 'valentine';
  if ((m === 10 && d >= 25) || (m === 11 && d <= 2)) return 'halloween';
  return null;
}

function readThemePalette(season) {
  const cs = getComputedStyle(document.documentElement);
  const primary = cs.getPropertyValue('--p12-primary').trim() || '#0b5fff';
  const accent = cs.getPropertyValue('--p12-accent').trim() || '#0f766e';
  const pro = cs.getPropertyValue('--p12-pro').trim() || '#b45309';
  const isDark = document.documentElement.dataset.theme === 'dark';
  const baseAlpha = isDark ? 0.24 : 0.16;
  const map = {
    christmas: [primary, accent, isDark ? '#e2e8f0' : '#64748b'],
    newyear: [pro, primary, accent],
    valentine: [pro, primary, accent],
    halloween: [pro, accent, primary],
  };
  return { colors: map[season] || map.christmas, baseAlpha };
}

function drawShape(ctx, p, season) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.globalAlpha = p.a;
  ctx.fillStyle = p.c;
  ctx.strokeStyle = p.c;
  const r = p.r;
  if (season === 'christmas') {
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI / 3) * i;
      ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
  } else if (season === 'newyear') {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.35), Math.sin(a + Math.PI / 4) * (r * 0.35));
    }
    ctx.closePath();
    ctx.fill();
  } else if (season === 'valentine') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(r * 0.75, 0);
    ctx.lineTo(0, r * 0.9);
    ctx.lineTo(-r * 0.75, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, 0.25 * Math.PI, 1.75 * Math.PI);
    ctx.fill();
  }
  ctx.restore();
}

export function initSeasonalAmbient() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const season = getActiveSeason();
  if (!season) return;

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let palette = readThemePalette(season);
  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let particles = [];

  const recolor = () => {
    palette = readThemePalette(season);
    particles.forEach((p, i) => {
      p.c = palette.colors[i % palette.colors.length];
      p.a = palette.baseAlpha + (i % 4) * 0.035;
    });
  };

  const spawn = (w, h) => {
    const count = w < 768 ? 10 : 18;
    const rising = season === 'newyear' || season === 'valentine';
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 3 + Math.random() * 4.5,
      vy: (rising ? -1 : 1) * (0.25 + Math.random() * 0.45),
      vx: (Math.random() - 0.5) * 0.3,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.012,
      a: palette.baseAlpha + (i % 4) * 0.035,
      c: palette.colors[i % palette.colors.length],
    }));
  };

  const resize = () => {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    spawn(canvas.width, canvas.height);
  };

  const tick = () => {
    if (!canvas || !ctx || document.hidden || mq.matches) {
      rafId = 0;
      return;
    }
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.x += p.vx + Math.sin(p.y * 0.01) * 0.18;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > h + 12) p.y = -12;
      if (p.y < -12) p.y = h + 12;
      if (p.x > w + 12) p.x = -12;
      if (p.x < -12) p.x = w + 12;
      drawShape(ctx, p, season);
    }
    rafId = window.requestAnimationFrame(tick);
  };

  const stop = () => {
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    if (canvas) { canvas.remove(); canvas = null; ctx = null; }
  };

  const start = () => {
    if (mq.matches || document.hidden) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'seasonal-ambient-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resize();
    }
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  };

  new MutationObserver(recolor).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    } else if (!mq.matches) {
      start();
    }
  });
  mq.addEventListener('change', (ev) => (ev.matches ? stop() : start()));
  start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSeasonalAmbient);
} else {
  initSeasonalAmbient();
}
