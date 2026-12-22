// Dates in two calendars and two languages, the text of a day, and the story of a festival.
import { MONTHS, digits, fromAD, fromBS, fromNumber, monthLength, today } from './bs.js';
import { FESTIVALS, YEAR, dateOf, festivalsOn } from './festivals.js';
import { store } from './store.js';
import { PLACES, GROUPS, districts } from './places.js';
import { DISTRICTS, at } from './map.js';
import { NE, SPOTS } from './nepali.js';
export { YEAR, GROUPS, FESTIVALS, PLACES, digits, dateOf, fromAD, fromBS, fromNumber, monthLength, today, store };

export const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props ?? {})) { if (v == null || v === false) continue; if (k === 'style' || k === 'lang' || k === 'role' || k.startsWith('data-') || k.startsWith('aria-')) e.setAttribute(k, v); else e[k] = v; } e.append(...kids.flat().filter((k) => k != null && k !== false)); return e; };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const btn = (label, onclick, props = {}, ...kids) => el('button', { type: 'button', onclick, ...(kids.length ? { 'aria-label': label } : { textContent: label }), ...props }, ...kids);

// ---- How the reader wants it: calendar, language, view. Kept in this browser.
const KEEP = 'patro-look'; let kept = {}; try { kept = JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch { /* first visit */ }
export const look = { cal: kept.cal === 'ad' ? 'ad' : 'bs', lang: kept.lang === 'ne' ? 'ne' : 'en', view: ['week', 'year'].includes(kept.view) ? kept.view : 'month' };
export const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify(look)); } catch { /* storage may be off */ } };
export const w = (en, ne) => (look.lang === 'ne' ? ne : en), num = (n) => (look.lang === 'ne' ? digits(n) : String(n));

// ---- Names
const AD = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'] };
const DAYS = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ne: ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'] };
const TITHI = { en: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'], ne: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'] };
export const weekday = (i, short) => (short ? (look.lang === 'ne' ? DAYS.ne[i].replace('बार', '') : DAYS.en[i].slice(0, 3)) : DAYS[look.lang][i]);
export const monthName = (cal, m) => (cal === 'ad' ? AD : MONTHS)[look.lang][m - 1];
export const tithiName = (t) => (!t ? '' : t === 15 ? w('Purnima, full Moon', 'पूर्णिमा') : t === 30 ? w('Aunsi, new Moon', 'औंसी') : `${t < 15 ? w('Shukla', 'शुक्ल') : w('Krishna', 'कृष्ण')} ${TITHI[look.lang][(t - 1) % 15]}`);
export const part = (cal, x) => (cal === 'ad' ? { y: x.ad.getUTCFullYear(), m: x.ad.getUTCMonth() + 1, d: x.ad.getUTCDate() } : { y: x.y, m: x.m, d: x.d });
export const date = (cal, x, year = true) => { const p = part(cal, x); return `${num(p.d)} ${monthName(cal, p.m)}${year ? ` ${num(p.y)}` : ''}`; };
export const other = (cal) => (cal === 'ad' ? 'bs' : 'ad');
const nameOf = (f) => (look.lang === 'ne' ? NE[f.id].en : f.en), shortOf = (f) => (look.lang === 'ne' ? NE[f.id].short ?? NE[f.id].en : f.short ?? f.en.split(',')[0]);
export { nameOf, shortOf };
const tell = (f, k) => (look.lang === 'ne' ? NE[f.id]?.[k] : null) ?? f[k];
export const away = (n) => { const d = n - today().n; return d === 0 ? w('Today', 'आज') : d === 1 ? w('Tomorrow', 'भोलि') : d === -1 ? w('Yesterday', 'हिजो') : d > 0 ? w(`In ${d} days`, `${digits(d)} दिनमा`) : w(`${-d} days ago`, `${digits(-d)} दिनअघि`); };

// ---- The days this calendar covers: 2026 and 2083, up to 13 April 2027
export const MIN = fromAD(2026, 1, 1).n, MAX = fromBS(YEAR, 12, monthLength(YEAR, 12)).n, inside = (n) => clamp(n, MIN, MAX);
export const isBig = (f) => !!(PLACES[f.id]?.big || PLACES[f.id]?.group);
const falls = (e, x) => (e.every === 'once' ? x.y === e.y && x.m === e.m && x.d === e.d : e.every === 'bs' ? x.m === e.m && x.d === e.d && x.y >= e.y : (() => { const a = fromBS(e.y, e.m, e.d).ad; return a.getUTCMonth() === x.ad.getUTCMonth() && a.getUTCDate() === x.ad.getUTCDate() && x.y >= e.y; })());
export function day(n) { const x = fromNumber(n), t = today().n; return { n, x, weekday: x.weekday, tithi: x.tithi, now: n === t, out: n < MIN || n > MAX, list: festivalsOn(x).sort((a, b) => isBig(b) - isBig(a)), own: store.all().filter((e) => falls(e, x)) }; }
export function monthOf(n, cal) { const p = part(cal, fromNumber(n)), first = n - p.d + 1, len = cal === 'ad' ? new Date(Date.UTC(p.y, p.m, 0)).getUTCDate() : monthLength(p.y, p.m); return { cal, y: p.y, m: p.m, first, len, key: `${cal}-${p.m}`, last: first + len - 1 }; }
export const between = (cal, a, z) => { const p = part(cal, fromNumber(a)), q = part(cal, fromNumber(z)), A = monthName(cal, p.m), Z = monthName(cal, q.m); return p.y === q.y ? (p.m === q.m ? `${A} ${num(q.y)}` : w(`${A} to ${Z} ${q.y}`, `${A} देखि ${Z} ${digits(q.y)}`)) : w(`${A} ${p.y} to ${Z} ${q.y}`, `${A} ${digits(p.y)} देखि ${Z} ${digits(q.y)}`); };
export function coming(count, from = today().n) { const out = []; for (let n = Math.max(from, MIN); out.length < count && n <= MAX; n++) { const d = day(n); for (const e of d.own) out.push({ n, name: e.title, own: true }); for (const f of d.list) out.push({ n, name: shortOf(f), f }); } return out.slice(0, count); }

// ---- Drawings
const S = 'http://www.w3.org/2000/svg', svg = (tag, a) => { const e = document.createElementNS(S, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function moon(tithi, size = 28) { // the lit part of the Moon, as seen from Nepal, with its seas
  const s = svg('svg', { viewBox: '-11 -11 22 22', width: size, height: size, 'aria-hidden': 'true', class: 'moon' }), a = (tithi % 30) / 30 * Math.PI * 2, k = Math.cos(a) * 10, right = tithi < 15 || tithi === 30; s.append(svg('circle', { r: 10, class: 'dark' }));
  if (tithi !== 30) { const d = `M0-10A10 10 0 0 ${right ? 1 : 0} 0 10A${Math.abs(k).toFixed(2)} 10 0 0 ${right ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0)} 0-10`; s.append(svg('path', { d, class: 'lit' })); if (size > 40) { const id = `m${tithi}-${size}`, c = svg('clipPath', { id }), g = svg('g', { 'clip-path': `url(#${id})`, class: 'seas' }); c.append(svg('path', { d })); for (const [x, y, r] of [[-3, -3.6, 2.8], [2.4, -4.2, 1.9], [4.6, -0.6, 2.1], [-4.4, 2, 2.3], [1.2, 4.6, 1.2], [-1, 6.4, 0.7]]) g.append(svg('circle', { cx: x, cy: y, r })); s.append(c, g); } } return s;
}
// The eight-petalled flower that marks today
export const flower = () => { const s = svg('svg', { viewBox: '-50 -50 100 100', 'aria-hidden': 'true', class: 'flower' }); for (let i = 0; i < 8; i++) s.append(svg('path', { d: 'M0 6C-21-8-21-40 0-49C21-40 21-8 0 6Z', transform: `rotate(${i * 45})` })); s.append(svg('circle', { r: 27 })); return s; };
export const icon = (d, size = 22) => { const s = svg('svg', { viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': 'true', class: 'ic' }); s.append(svg('path', { d })); return s; };
export const I = { left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14' };
// Where a festival is kept: Nepal with the districts lit up, and a few names on it
function map(f, p) {
  const all = Object.keys(DISTRICTS), lit = districts(p.on, all), box = el('figure', { className: 'map' }), s = svg('svg', { viewBox: '0 0 727 424', role: 'img', 'aria-label': `${w('Map of Nepal.', 'नेपालको नक्सा।')} ${tell({ ...p, id: f.id }, 'where')}` });
  for (const d of all) { const q = svg('path', { d: DISTRICTS[d] }); if (p.also?.includes(d)) q.setAttribute('class', 'also'); else if (lit.includes(d)) q.setAttribute('class', 'lit'); if (q.hasAttribute('class')) q.style.animationDelay = `${Math.round(parseFloat(DISTRICTS[d].slice(1)) * 0.7 + 150)}ms`; s.append(q); }
  box.append(s); for (const [name, lon, lat, want] of p.spots ?? []) { const [x, y] = at(lon, lat), t = w(name, name.split(', ').every((q) => SPOTS[q]) && !SPOTS[name] ? name.split(', ').map((q) => SPOTS[q]).join(', ') : SPOTS[name] ?? name), side = want ?? (x * 0.45 + t.length * 7.4 + 34 > 338 ? 'left' : 'right'); box.append(el('span', { className: `spot ${side}`, 'aria-hidden': 'true', style: `left:${(x / 7.27).toFixed(1)}%;top:${(y / 4.24).toFixed(1)}%` }, el('i'), el('b', {}, t))); }
  const keys = p.keys && (look.lang === 'ne' ? NE[f.id].keys : p.keys); if (keys) box.append(el('figcaption', {}, keys.map((k, i) => el('span', { className: i ? 'also' : 'lit' }, k)))); return box;
}

// ---- The story of one festival, or of Dashain or Tihar as a whole
export function story(f, go) {
  const whole = GROUPS[f.id], p = whole ?? PLACES[f.id], g = !whole && p?.group ? GROUPS[p.group] : null, bit = (h, ...k) => el('section', {}, el('h3', {}, h), ...k), out = [el('p', { className: 'lead' }, tell(f, 'what'))], said = (k) => tell({ ...(p ?? {}), id: g ? g.id : f.id }, k);
  if (whole) out.push(bit(w('The main days', 'मुख्य दिनहरू'), el('div', { className: 'days' }, whole.days.map((id) => { const d = FESTIVALS.find((q) => q.id === id), n = fromBS(...dateOf(d)).n; return row(n, nameOf(d), tell(d, 'what'), () => go(n)); }))));
  if (f.why) out.push(bit(w('Why', 'किन'), el('p', {}, tell(f, 'why')))); if (f.how) out.push(bit(w('What people do', 'के गरिन्छ'), el('p', {}, tell(f, 'how'))));
  if (p?.who) out.push(bit(w('Who celebrates', 'कसले मनाउँछ'), el('p', {}, said('who')))); if (p?.where) out.push(bit(w('Where', 'कहाँ'), el('p', {}, said('where')), map(g ?? f, p)));
  if (f.rule) out.push(bit(w('How the date is set', 'मिति कसरी तय हुन्छ'), el('p', {}, tell(f, 'rule')))); if (g) out.push(btn(w(`All of ${g.en}`, `${g.ne} पूरा पढ्नुहोस्`), () => go(g.id), { className: 'whole' })); return out;
}
// One line in a list: the date on a petal, a name, a few words
export const row = (n, name, note, onclick, cls = '') => { const x = fromNumber(n), p = part(look.cal, x); return btn(`${name}, ${date(look.cal, x)}`, onclick, { className: `line ${cls}` }, el('span', { className: 'chip' }, el('b', {}, num(p.d)), el('small', {}, look.lang === 'en' && look.cal === 'ad' ? monthName('ad', p.m).slice(0, 3) : monthName(look.cal, p.m))), el('span', { className: 'what' }, el('b', {}, name), el('small', {}, note))); };

// ---- One day: its dates, its Moon, its stories and your own events
let latest = () => {}; const redraw = () => latest(); // always the card on screen, which saving may have replaced
let form = null, undo = null, error = '';
export const draft = { get value() { return form; }, set(f) { form = f; } };
export const announce = (t) => { document.querySelector('#say').textContent = t; };
export function detail(n, again, go) {
  latest = again; const d = day(n), x = d.x, cal = look.cal, kids = [], own = `${weekday(x.weekday)}, ${date(cal, x)}`; if (form && form.n !== n) { form = null; error = ''; } if (undo && undo.n !== n) undo = null;
  kids.push(el('h2', { tabIndex: -1 }, d.list[0] ? nameOf(d.list[0]) : `${weekday(x.weekday)}, ${date(cal, x, false)}`), el('p', { className: 'when' }, d.list[0] ? `${own}, ${date(other(cal), x)}` : date(other(cal), x)));
  if (x.tithi) kids.push(el('p', { className: 'tithi' }, moon(x.tithi, 44), el('span', {}, w('Tithi ', 'तिथि '), el('b', {}, tithiName(x.tithi)))));
  const mine = el('div', { className: 'mine' }), first = !d.list.length || !!d.own.length || form?.n === n || !!undo;
  if (first) kids.push(mine); d.list.forEach((f, i) => { if (i) kids.push(el('h2', { className: 'second' }, nameOf(f))); kids.push(...story(f, go)); }); if (!first) kids.push(mine);
  if (!d.list.length) { const next = coming(4, n + 1).filter((c) => c.f); if (next.length) kids.push(el('section', {}, el('h3', {}, w('After this day', 'यसपछि')), el('div', { className: 'days' }, next.map((c) => row(c.n, c.name, `${weekday(fromNumber(c.n).weekday)}, ${date(other(cal), fromNumber(c.n), false)}`, () => go(c.n)))))); }
  for (const e of d.own) if (form?.id !== e.id) mine.append(el('div', { className: 'own' }, el('span', {}, el('b', {}, e.title), el('small', {}, note(e, x))), btn(w(`Edit ${e.title}`, `${e.title} सम्पादन`), () => { form = { ...e, n }; redraw(); focus('#title'); }, { className: 'text' }, w('Edit', 'सम्पादन')), btn(w(`Delete ${e.title}`, `${e.title} मेटाउनुहोस्`), async () => { if (await attempt(() => store.remove(e.id))) undo = { ...e, n }; redraw(); }, { className: 'text' }, w('Delete', 'मेटाउनुहोस्'))));
  if (undo) mine.append(el('div', { className: 'own' }, el('span', {}, w(`${undo.title} was deleted.`, `${undo.title} मेटाइयो।`)), btn(w('Undo', 'फर्काउनुहोस्'), async () => { const { n: _, ...e } = undo; void _; if (await attempt(() => store.save(e))) undo = null; redraw(); }, { className: 'text' })));
  if (form) mine.append(fields(x, n)); else mine.append(btn(w('Add an event', 'कार्यक्रम थप्नुहोस्'), () => { form = { n, title: '', every: cal }; redraw(); focus('#title'); }, { className: 'add' }, icon(I.plus, 20), w('Add an event', 'कार्यक्रम थप्नुहोस्')));
  if (error) mine.append(el('p', { className: 'error', role: 'alert' }, error)); return kids;
}
const focus = (q) => requestAnimationFrame(() => document.querySelector(q)?.focus());
async function attempt(f) { try { await f(); error = ''; return true; } catch { error = w('That could not be saved. Check that this browser allows storage, then try again.', 'सुरक्षित गर्न सकिएन। ब्राउजरमा भण्डारण खुला छ कि हेरेर फेरि प्रयास गर्नुहोस्।'); return false; } }
const every = (cal, a) => w(`Every ${date(cal, a, false)}`, `हरेक ${date(cal, a, false)}`);
function note(e, x) { if (e.every === 'once') return w('Only once', 'एक पटक मात्र'); const a = fromBS(e.y, e.m, e.d), years = part(e.every, x).y - part(e.every, a).y, base = every(e.every, a); return e.since && years > 0 ? w(`${base}, ${years} ${years === 1 ? 'year' : 'years'} since ${part(e.every, a).y}`, `${base}, ${digits(part(e.every, a).y)} देखि ${digits(years)} वर्ष`) : base; }
function fields(x, n) {
  const on = form.id ? fromBS(form.y, form.m, form.d) : x, title = el('input', { id: 'title', type: 'text', value: form.title, maxLength: 80, autocomplete: 'off', placeholder: w('Aama’s birthday', 'आमाको जन्मदिन'), oninput: () => { form.title = title.value; } });
  return el('form', { noValidate: true, onsubmit: async (ev) => { ev.preventDefault(); const name = title.value.trim(); if (!name) { error = w('Write a name first.', 'पहिले नाम लेख्नुहोस्।'); redraw(); focus('#title'); return; } if (await attempt(() => store.save({ ...(form.id ? { id: form.id } : {}), title: name, every: form.every, since: form.since ?? x.n < today().n - 300, y: on.y, m: on.m, d: on.d }))) { form = null; announce(w(`${name} saved`, `${name} सुरक्षित भयो`)); } redraw(); } },
    el('label', { htmlFor: 'title' }, form.id ? w('Name', 'नाम') : w('What happens on this day?', 'यो दिन के छ?')), title,
    el('div', { className: 'every', role: 'radiogroup', 'aria-label': w('How often', 'कति पटक') }, [['bs', every('bs', on)], ['ad', every('ad', on)], ['once', w('Only once', 'एक पटक मात्र')]].map(([v, t]) => el('label', {}, el('input', { type: 'radio', name: 'every', id: `every-${v}`, value: v, checked: form.every === v, onchange: () => { form.every = v; } }), el('span', {}, t)))),
    el('div', { className: 'acts' }, el('button', { className: 'save' }, form.id ? w('Save changes', 'परिवर्तन सुरक्षित') : w('Save', 'सुरक्षित गर्नुहोस्')), btn(w('Cancel', 'रद्द'), () => { form = null; error = ''; redraw(); }, { className: 'text' })), el('p', { className: 'quiet' }, look.lang === 'ne' ? store.placeNe : store.place));
}

// Sideways drags and wheels turn the page
export function swipe(node, turn) {
  let from = null, sum = 0, quiet = 0; node.addEventListener('pointerdown', (e) => { if (e.button === 0 && !e.target.closest('input,select,form,.scroll')) from = [e.clientX, e.clientY]; });
  node.addEventListener('pointerup', (e) => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { const eat = (c) => { c.stopPropagation(); c.preventDefault(); }; node.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => node.removeEventListener('click', eat, { capture: true }), 60); turn(dx < 0 ? 1 : -1); } }); node.addEventListener('pointercancel', () => { from = null; });
  node.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.target.closest('.scroll')) return; e.preventDefault(); const t = performance.now(); if (t < quiet) { quiet = Math.max(quiet, t + 90); return; } sum += e.deltaX; if (Math.abs(sum) > 60) { turn(sum > 0 ? 1 : -1); sum = 0; quiet = t + 450; } }, { passive: false });
}
