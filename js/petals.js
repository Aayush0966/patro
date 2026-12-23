// Petals falling in front of the picture, in the colours of the month. A change of month sends a gust through them.
import { calm } from './core.js';
const drawPetal = (color) => { // one soft petal with a vein and a lit edge, drawn once
  const c = document.createElement('canvas'), g = c.getContext('2d'), S = 96; c.width = c.height = S; g.translate(S / 2, S / 2);
  const shape = new Path2D('M0 42C-30 26-36-10-14-36C-8-43-3-40 0-34C3-40 8-43 14-36C36-10 30 26 0 42Z'), a = g.createLinearGradient(0, -42, 0, 42); a.addColorStop(0, `color-mix(in srgb, ${color} 62%, white)`); a.addColorStop(0.55, color); a.addColorStop(1, `color-mix(in srgb, ${color} 82%, black)`);
  g.fillStyle = a; g.fill(shape); g.clip(shape); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.6; for (const x of [-15, -6, 0, 6, 15]) { g.beginPath(); g.moveTo(0, 40); g.quadraticCurveTo(x * 1.4, 4, x, -34); g.stroke(); } return c;
};
export function petals(canvas) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, D = 1, list = [], art = [], gust = 0, last = 0, wind = 0, raf = 0;
  const make = (top) => { const z = Math.random(); return { x: Math.random() * 1.2 - 0.1, y: top ? -0.08 : Math.random(), z, s: 10 + z * z * 26, r: Math.random() * 6.3, v: (Math.random() - 0.5) * 1.1, f: Math.random() * 6.3, k: 0.7 + Math.random() * 0.9, i: Math.floor(Math.random() * 3), old: null }; };
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; canvas.width = W * D; canvas.height = H * D; const n = Math.round(Math.min(34, 10 + W / 60)); while (list.length < n) list.push(make()); list.length = n; };
  function frame(t) {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; gust *= Math.exp(-dt * 1.5); wind += ((Math.sin(t / 4100) * 0.4 + 0.5) - wind) * dt; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    for (const p of list) {
      const near = 0.45 + p.z * 0.8; p.f += dt * p.k; p.r += p.v * dt * (1 + Math.abs(gust) * 3); p.x += dt * (0.018 * wind + Math.sin(p.f) * 0.014 + gust * 0.55) * near; p.y += dt * (0.034 + 0.012 * Math.cos(p.f * 1.7) + Math.abs(gust) * 0.05) * near;
      if (p.y > 1.08) Object.assign(p, make(true)); if (p.x > 1.12) p.x = -0.1; if (p.x < -0.12) p.x = 1.1;
      const img = (p.old && p.old.t > t ? p.old.art : art)[p.i]; if (!img) continue; g.save(); g.translate(p.x * W, p.y * H); g.rotate(p.r); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.f * 0.9))); g.globalAlpha = 0.62 + p.z * 0.38; g.drawImage(img, -p.s / 2, -p.s / 2, p.s, p.s); g.restore();
    }
  }
  const run = () => { cancelAnimationFrame(raf); g.clearRect(0, 0, canvas.width, canvas.height); if (!calm.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', run); calm.addEventListener('change', run); run();
  return { colours(list3) { const was = art, t = performance.now(); art = list3.map(drawPetal); for (const p of list) p.old = { art: was, t: t + Math.random() * 900 }; }, blow(s) { gust = s * 1.1; } };
}
