// What is printed on the cloth. One sheet holds a month: seven flags across, up to six weeks down.
import { adText, bsText, digits, MONTHS, WEEKDAYS } from './bs.js';
import { MARIGOLD, TODAY, WORLD } from './months.js';

export const COLS = 7, ROWS = 6;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`, blend = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
const light = (h) => { const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const dyeOf = (x) => WORLD[x.m - 1].cloth[(x.d - 1) % 5];
const inkOn = (dye) => (light(dye) > 0.25 ? blend(dye, '#0c1a3a', 0.86) : '#fffaf0');

// Pictures of the festivals, printed on their flags.
const pics = new Map();
export function pic(id) { if (!pics.has(id)) { const p = { img: null, done: false }; p.ready = fetch(`assets/pic/${id}.webp`).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(id)))).then((b) => createImageBitmap(b)).then((b) => { p.img = b; }).catch(() => {}).then(() => { p.done = true; }); pics.set(id, p); } return pics.get(id); }

function fitText(g, text, width) { if (g.measureText(text).width <= width) return text; let t = text; while (t.length > 1 && g.measureText(`${t}…`).width > width) t = t.slice(0, -1); return `${t.trimEnd()}…`; }
function lines(g, text, width, most) { const out = ['']; for (const w of text.split(' ')) { const next = out.at(-1) ? `${out.at(-1)} ${w}` : w; if (g.measureText(next).width <= width || !out.at(-1)) out[out.length - 1] = next; else if (out.length < most) out.push(w); else { out[out.length - 1] = fitText(g, next + '…………', width); break; } } return out.map((l) => fitText(g, l, width)); }
const cover = (g, img, w, h) => { const s = Math.max(w / img.width, h / img.height), a = w / s, b = h / s; g.drawImage(img, (img.width - a) / 2, (img.height - b) / 2, a, b, 0, 0, w, h); };

function lotus(g, x, y, r, petals, ink) { // a woodblock flower for days without a picture
  g.save(); g.translate(x, y); g.strokeStyle = ink; g.lineWidth = r * 0.03; for (const [k, n, a] of [[1, petals, 0], [0.62, petals, Math.PI / petals]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(a + i * 2 * Math.PI / n); g.beginPath(); g.moveTo(0, -r * k * 0.28); g.bezierCurveTo(r * k * 0.34, -r * k * 0.52, r * k * 0.18, -r * k * 0.86, 0, -r * k); g.bezierCurveTo(-r * k * 0.18, -r * k * 0.86, -r * k * 0.34, -r * k * 0.52, 0, -r * k * 0.28); g.stroke(); g.restore(); }
  g.beginPath(); g.arc(0, 0, r * 0.13, 0, 7); g.stroke(); g.restore();
}
export function moon(g, x, y, r, tithi, bright = '#fff6dc', shade = 'rgba(8,18,48,.55)') { // tithi 1 to 30: 15 is full, 30 is new
  const age = tithi / 30, k = Math.cos(age * 2 * Math.PI), wax = age <= 0.5; g.save(); g.translate(x, y); if (!wax) g.scale(-1, 1);
  g.fillStyle = shade; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = bright; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); g.fill(); g.restore();
}

// One flag. day: { x, now, list, own }; small is true when there is only room for the number.
export function flag(g, w, h, day, small) {
  const { x, now, list, own } = day, f = list[0], shot = f?.scene && pic(f.id).img, dye = now ? TODAY : dyeOf(x), ink = inkOn(dye), u = Math.min(w, h * 1.25), pad = w * 0.065;
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = dye; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const date = x.d === 1 || x.ad.getUTCDate() === 1 || !small ? adText(x, false).replace(/^(\d+) (...).*/, small ? '$1' : '$1 $2') : String(x.ad.getUTCDate());
  if (shot) {
    cover(g, shot, w, h); const deep = now ? TODAY : WORLD[x.m - 1].sky.deep, [r, gg, b] = rgb(deep), v = g.createLinearGradient(0, h * (small ? 0.40 : 0.34), 0, h * 0.98); v.addColorStop(0, `rgba(${r},${gg},${b},0)`); v.addColorStop(0.55, `rgba(${r},${gg},${b},.86)`); v.addColorStop(1, `rgb(${r},${gg},${b})`); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.strokeStyle = now ? MARIGOLD : '#ffe7b0'; g.lineWidth = w * (now ? 0.034 : 0.018); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); g.fillStyle = '#fff';
    if (small) { g.font = `600 ${w * 0.50}px Eczar`; g.fillText(digits(x.d), w / 2, h * 0.83); }
    else { g.textAlign = 'left'; g.font = `600 ${h * 0.34}px Eczar`; g.fillText(digits(x.d), pad * 1.3, h * 0.78); const n = g.measureText(digits(x.d)).width; g.font = `400 ${h * 0.125}px Mukta`; g.globalAlpha = 0.92; g.fillText(date, pad * 1.3 + n + w * 0.045, h * 0.76); g.globalAlpha = 1; g.font = `600 ${h * 0.128}px Mukta`; g.fillText(fitText(g, f.short ?? f.en, w - pad * 2.6), pad * 1.3, h * 0.925); }
  } else {
    const v = g.createLinearGradient(0, 0, w, h); v.addColorStop(0, 'rgba(255,255,255,.10)'); v.addColorStop(1, 'rgba(0,0,30,.07)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.strokeStyle = g.fillStyle = ink; g.globalAlpha = 0.42; g.lineWidth = Math.max(1, w * 0.008); g.strokeRect(pad, pad, w - pad * 2, h - pad * 2); for (const [a, b] of [[pad, pad], [w - pad, pad], [pad, h - pad], [w - pad, h - pad]]) { g.save(); g.translate(a, b); g.rotate(Math.PI / 4); const s = w * 0.022; g.fillRect(-s, -s, s * 2, s * 2); g.restore(); }
    if (f) { g.globalAlpha = 0.26; lotus(g, w / 2, h * 0.44, u * 0.40, 8 + f.id.length % 5, ink); } g.globalAlpha = 1; g.fillStyle = ink;
    if (small) { g.font = `600 ${w * 0.56}px Eczar`; g.fillText(digits(x.d), w / 2, h * 0.60); g.font = `600 ${w * 0.235}px Mukta`; g.fillText(date, w / 2, h * 0.82); }
    else { g.font = `600 ${h * (f ? 0.42 : 0.50)}px Eczar`; g.fillText(digits(x.d), w / 2, h * (f ? 0.54 : 0.60)); g.font = `600 ${h * 0.128}px Mukta`; if (f) { const l = lines(g, f.short ?? f.en.replace(/,.*/, ''), w - pad * 3, 1); g.fillText(l[0], w / 2, h * 0.70); } g.font = `400 ${h * 0.128}px Mukta`; g.fillText(date, w / 2, h * 0.835); }
    if (x.tithi === 15 || x.tithi === 30) moon(g, w - pad * 2.1, pad * 2.1 + (small ? 0 : 1), w * (small ? 0.075 : 0.045), x.tithi, light(dye) > 0.5 ? '#ffffff' : '#fff3cf', light(dye) > 0.5 && x.tithi === 15 ? ink : 'rgba(8,18,48,.62)');
  }
  if (own.length) { const b = h * (small ? 0.13 : 0.19); g.fillStyle = MARIGOLD; g.fillRect(0, 0, w, b); g.fillStyle = '#3a1c00'; if (!small) { g.textAlign = 'center'; g.font = `600 ${h * 0.128}px Mukta`; g.fillText(fitText(g, own.length > 1 ? `${own[0].title} and ${own.length - 1} more` : own[0].title, w - pad * 2), w / 2, b * 0.74); } }
  g.restore();
}

// The chosen day, large enough to read from across the valley. words: your own events, the one you are writing included.
export function banner(g, w, h, day, words) {
  const { x, now, list } = day, f = list.find((q) => !q.scene) ?? list[0], dye = now ? TODAY : dyeOf(x), ink = inkOn(dye), W = WORLD[x.m - 1].cloth; g.save(); g.clearRect(0, 0, w, h); g.fillStyle = dye; g.fillRect(0, 0, w, h); g.textAlign = 'center';
  const v = g.createLinearGradient(0, 0, w, h); v.addColorStop(0, 'rgba(255,255,255,.12)'); v.addColorStop(1, 'rgba(0,0,30,.09)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.strokeStyle = g.fillStyle = ink; g.globalAlpha = 0.5; g.lineWidth = 4; g.strokeRect(38, 38, w - 76, h - 76); g.lineWidth = 2; g.strokeRect(74, 74, w - 148, h - 148); const other = W.filter((c) => c !== dye);
  g.globalAlpha = 1; const n = Math.round((w - 76) / 36), m = Math.round((h - 76) / 36); for (let i = 0; i <= n; i++) for (const yy of [56, h - 56]) { g.fillStyle = other[i % other.length]; g.save(); g.translate(38 + i * (w - 76) / n, yy); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore(); } for (let i = 1; i < m; i++) for (const xx of [56, w - 56]) { g.fillStyle = other[i % other.length]; g.save(); g.translate(xx, 38 + i * (h - 76) / m); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore(); }
  g.globalAlpha = f ? 0.24 : 0.13; lotus(g, w / 2, h * 0.42, h * 0.31, f ? 8 + f.id.length % 5 : 12, ink); g.globalAlpha = 1; g.fillStyle = ink;
  g.font = `600 ${h * 0.44}px Eczar`; g.fillText(digits(x.d), w / 2, h * 0.565); g.font = `600 ${h * 0.075}px Eczar`; g.fillText(MONTHS.ne[x.m - 1], w / 2, h * 0.68);
  if (words.length) { const b = h * 0.15, y = h * 0.735; g.fillStyle = MARIGOLD; g.fillRect(0, y, w, b); g.fillStyle = '#3a1c00'; g.font = `600 ${h * 0.072}px Mukta`; g.fillText(fitText(g, words.join(', '), w - 200), w / 2, y + b * 0.66); } else { g.font = `400 ${h * 0.062}px Mukta`; g.fillText(`${WEEKDAYS[x.weekday]}, ${adText(x, false)}`, w / 2, h * 0.79); }
  g.restore();
}
export const label = (day) => [`${bsText(day.x)}, ${WEEKDAYS[day.x.weekday]}, ${adText(day.x)}`, day.now ? 'today' : '', ...day.list.map((f) => f.en), ...day.own.map((e) => e.title)].filter(Boolean).join('. ');
