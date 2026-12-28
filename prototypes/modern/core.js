// What all three designs share: days, the text of a day, your own days, and finding a date.
import { MONTHS, WEEKDAYS, FIRST, LAST, digits, fromAD, fromBS, fromNumber, monthLength, today, bsText, adText, adMonth, tithiText } from '../../js/bs.js';
import { FESTIVALS, YEAR, festivalsOn } from '../../js/festivals.js';
import { store } from '../../js/store.js';
export { MONTHS, WEEKDAYS, FESTIVALS, digits, fromBS, fromNumber, monthLength, today, bsText, adText, adMonth, tithiText, store };

export const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props ?? {})) { if (v == null || v === false) continue; if (k === 'style' || k === 'lang' || k === 'role' || k.startsWith('data-') || k.startsWith('aria-')) e.setAttribute(k, v); else e[k] = v; } e.append(...kids.flat().filter((k) => k != null && k !== false)); return e; };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const keyOf = (x) => x.y * 12 + x.m - 1, ofKey = (k) => ({ y: Math.floor(k / 12), m: k % 12 + 1 }), LOW = FIRST * 12, TOP = LAST * 12 + 11;

// A festival's own colour: Holi pink, Tihar gold, rice fields green, national days blue. All carry dark ink.
const C = { coral: '#ff8468', pink: '#ff96c0', gold: '#ffc34d', lime: '#bfe06a', mint: '#6fdcb1', aqua: '#63cfea', sky: '#8fb8ff', sand: '#ffd9a0' };
const HUE = { 'new-year': 'coral', 'mothers-day': 'pink', 'buddha-jayanti': 'sky', ubhauli: 'lime', 'extra-month': 'aqua', 'republic-day': 'sky', 'sithi-nakha': 'aqua', 'asar-15': 'lime', 'shrawan-mondays': 'mint', harishayani: 'mint', 'guru-purnima': 'gold', gathemangal: 'lime', 'nag-panchami': 'mint', 'janai-purnima': 'gold', 'gai-jatra': 'sand', janmashtami: 'sky', gaura: 'pink', 'fathers-day': 'aqua', teej: 'coral', 'rishi-panchami': 'pink', 'constitution-day': 'sky', 'indra-jatra': 'coral', jitiya: 'lime', ghatasthapana: 'lime', fulpati: 'gold', 'maha-ashtami': 'coral', 'maha-navami': 'coral', 'vijaya-dashami': 'coral', kojagrat: 'sky', 'kag-tihar': 'gold', 'kukur-tihar': 'gold', 'laxmi-puja': 'gold', 'mha-puja': 'pink', 'bhai-tika': 'gold', chhath: 'coral', 'bala-chaturdashi': 'mint', 'vivah-panchami': 'pink', 'yomari-punhi': 'sand', udhauli: 'mint', christmas: 'mint', 'tamu-lhosar': 'aqua', 'prithvi-jayanti': 'sky', 'maghe-sankranti': 'gold', swasthani: 'pink', 'martyrs-day': 'sky', 'sonam-lhosar': 'aqua', 'saraswati-puja': 'gold', 'democracy-day': 'sky', shivaratri: 'sky', 'gyalpo-lhosar': 'aqua', holi: 'pink', 'terai-holi': 'pink', 'ghode-jatra': 'lime' };
export const hue = (f) => C[HUE[f.id] ?? 'gold'], OWN = '#ffb020';
export const nameOf = (f) => f.short ?? f.en;

const falls = (e, x) => (e.every === 'once' ? x.y === e.y && x.m === e.m && x.d === e.d : e.every === 'bs' ? x.m === e.m && x.d === e.d && x.y >= e.y : (() => { const a = fromBS(e.y, e.m, e.d).ad; return a.getUTCMonth() === x.ad.getUTCMonth() && a.getUTCDate() === x.ad.getUTCDate() && x.y >= e.y; })());
export function day(n) { const x = fromNumber(n); if (!x) return null; const t = today().n; return { ...x, x, now: n === t, past: n < t, list: festivalsOn(x), own: store.all().filter((e) => falls(e, x)) }; }
export const monthDays = (k) => { const { y, m } = ofKey(k), a = fromBS(y, m, 1).n; return Array.from({ length: monthLength(y, m) }, (_, i) => day(a + i)); };
export const span = (k) => { const { y, m } = ofKey(k), a = fromBS(y, m, 1), z = fromBS(y, m, monthLength(y, m)), p = a.ad.getUTCFullYear(), q = z.ad.getUTCFullYear(); return `${adMonth(a)}${p === q ? '' : ` ${p}`} to ${adMonth(z)} ${q}`; };
export const away = (n) => { const d = n - today().n; return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d === -1 ? 'Yesterday' : d > 0 ? `In ${d} days` : `${-d} days ago`; };
export function coming(count, from = today().n) { const out = []; for (let n = from; out.length < count && n < from + 400; n++) { const d = day(n); if (!d) break; for (const e of d.own) out.push({ n, name: e.title, own: true, color: OWN }); for (const f of d.list) out.push({ n, name: nameOf(f), f, color: hue(f) }); } return out.slice(0, count); }

const S = 'http://www.w3.org/2000/svg';
export function moon(tithi, size = 28) { // the lit part of the Moon, as seen from Nepal
  const s = document.createElementNS(S, 'svg'); s.setAttribute('viewBox', '-11 -11 22 22'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('aria-hidden', 'true'); s.classList.add('moon');
  const a = (tithi % 30) / 30 * Math.PI * 2, k = Math.cos(a) * 10, right = tithi < 15 || tithi === 30; const c = document.createElementNS(S, 'circle'); c.setAttribute('r', 10); c.setAttribute('class', 'dark'); const p = document.createElementNS(S, 'path');
  p.setAttribute('d', `M0-10A10 10 0 0 ${right ? 1 : 0} 0 10A${Math.abs(k).toFixed(2)} 10 0 0 ${right ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0)} 0-10`); p.setAttribute('class', 'lit'); s.append(c); if (tithi !== 30) s.append(p); return s;
}
export const icon = (d, size = 22) => { const s = document.createElementNS(S, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('aria-hidden', 'true'); s.classList.add('ic'); const p = document.createElementNS(S, 'path'); p.setAttribute('d', d); s.append(p); return s; };
export const I = { left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.2 16.2L21 21' };
export const btn = (label, onclick, props = {}, ...kids) => el('button', { type: 'button', onclick, ...(kids.length ? { 'aria-label': label } : { textContent: label }), ...props }, ...kids);

// ---- The text of one day. The words come only when a day is opened.
let latest = () => {}; const redraw = () => latest(); // always the panel on screen, which saving may have replaced
let form = null, undo = null, error = '';
export const draft = { get value() { return form; }, set(f) { form = f; } };
export const say = (t) => { document.querySelector('#say').textContent = t; };
export function detail(n, again, { heading = true } = {}) {
  latest = again; const d = day(n), x = d.x, kids = []; if (form && form.n !== n) { form = null; error = ''; } if (undo && undo.n !== n) undo = null;
  if (heading) kids.push(el('h2', { tabIndex: -1 }, d.list[0] ? d.list[0].en : bsText(x)), el('p', { className: 'when' }, `${WEEKDAYS[x.weekday]}, ${d.list[0] ? `${bsText(x)}, ` : ''}${adText(x)}`));
  if (x.tithi) kids.push(el('p', { className: 'tithi' }, moon(x.tithi, 24), tithiText(x.tithi)));
  d.list.forEach((f, i) => { if (i || !heading) kids.push(el('h3', {}, f.en)); kids.push(el('p', { className: 'ne', lang: 'ne' }, f.ne), el('p', { className: 'lead' }, f.what), f.why && el('p', {}, f.why), f.how && el('p', {}, f.how), f.rule && el('p', { className: 'rule' }, f.rule)); });
  const mine = el('div', { className: 'mine' }); for (const e of d.own) if (form?.id !== e.id) mine.append(el('div', { className: 'own' }, el('span', {}, el('b', {}, e.title), el('small', {}, note(e, x))), btn(`Edit ${e.title}`, () => { form = { ...e, n }; redraw(); focus('#title'); }, { className: 'text' }, 'Edit'), btn(`Remove ${e.title}`, async () => { if (await attempt(() => store.remove(e.id))) undo = { ...e, n }; redraw(); }, { className: 'text' }, 'Remove')));
  if (undo) mine.append(el('div', { className: 'own' }, el('span', {}, `${undo.title} was removed.`), btn('Put it back', async () => { const { n: _, ...e } = undo; void _; if (await attempt(() => store.save(e))) undo = null; redraw(); }, { className: 'text' })));
  if (form) mine.append(fields(x, n)); else mine.append(btn('Add to this day', () => { form = { n, title: '', every: 'bs' }; redraw(); focus('#title'); }, { className: 'add' }));
  if (error) mine.append(el('p', { className: 'error', role: 'alert' }, error)); kids.push(mine); return kids.filter(Boolean);
}
const focus = (q) => requestAnimationFrame(() => document.querySelector(q)?.focus());
async function attempt(f) { try { await f(); error = ''; return true; } catch { error = 'That could not be saved. Check that this browser allows storage, then try again.'; return false; } }
function note(e, x) { if (e.every === 'once') return 'Only once'; const a = fromBS(e.y, e.m, e.d), years = e.every === 'bs' ? x.y - e.y : x.ad.getUTCFullYear() - a.ad.getUTCFullYear(), base = `Every ${e.every === 'bs' ? bsText(a, false) : adText(a, false)}`; return e.since && years > 0 ? `${base}, ${years} ${years === 1 ? 'year' : 'years'} since ${e.every === 'bs' ? e.y : a.ad.getUTCFullYear()}` : base; }
function fields(x, n) {
  const on = form.id ? fromBS(form.y, form.m, form.d) : x, title = el('input', { id: 'title', type: 'text', value: form.title, maxLength: 80, autocomplete: 'off', placeholder: 'Aama’s birthday', oninput: () => { form.title = title.value; } });
  return el('form', { noValidate: true, onsubmit: async (ev) => { ev.preventDefault(); const name = title.value.trim(); if (!name) { error = 'Write a name first.'; redraw(); focus('#title'); return; } if (await attempt(() => store.save({ ...(form.id ? { id: form.id } : {}), title: name, every: form.every, since: form.since ?? x.n < today().n - 300, y: on.y, m: on.m, d: on.d }))) { form = null; say(`${name} saved`); } redraw(); } },
    el('label', { htmlFor: 'title' }, form.id ? 'Name' : 'What happens on this day?'), title,
    el('div', { className: 'every', role: 'radiogroup', 'aria-label': 'How often' }, [['bs', `Every ${bsText(on, false)}`], ['ad', `Every ${adText(on, false)}`], ['once', 'Only once']].map(([v, t]) => el('label', {}, el('input', { type: 'radio', name: 'every', id: `every-${v}`, value: v, checked: form.every === v, onchange: () => { form.every = v; } }), el('span', {}, t)))),
    el('div', { className: 'row' }, el('button', { className: 'save' }, form.id ? 'Save changes' : 'Save'), btn('Cancel', () => { form = null; error = ''; redraw(); }, { className: 'text' })), el('p', { className: 'quiet' }, store.place));
}

// ---- Find a date, either way round
export function finder(go) {
  const box = document.querySelector('#finder'), t = today(), out = el('p', { className: 'answer', role: 'status' }), nums = (a, b, v, id, f = String) => { const s = el('select', { id }); for (let i = a; i <= b; i++) s.append(el('option', { value: i, selected: i === v }, f(i))); return s; }; let x = t;
  const y = nums(FIRST, LAST, t.y, 'f-y'), m = nums(1, 12, t.m, 'f-m', (i) => MONTHS.en[i - 1]), dd = nums(1, 32, t.d, 'f-d'), ad = el('input', { type: 'date', id: 'f-ad', value: t.ad.toISOString().slice(0, 10) });
  const show = (from) => { if (from === 'bs') { const len = monthLength(+y.value, +m.value); [...dd.options].forEach((o, i) => { o.hidden = o.disabled = i >= len; }); if (+dd.value > len) dd.value = len; x = fromBS(+y.value, +m.value, +dd.value); ad.value = x.ad.toISOString().slice(0, 10); } else { const [a, b, c] = ad.value.split('-').map(Number); x = a ? fromAD(a, b, c) : null; if (x) { y.value = x.y; m.value = x.m; dd.value = x.d; } } out.textContent = x ? `${WEEKDAYS[x.weekday]}, ${bsText(x)} is ${adText(x)}` : `This calendar covers ${FIRST} to ${LAST}.`; open.disabled = !x; };
  const open = btn('Open this day', () => { box.close(); go(x.n); }, { className: 'save' }); for (const s of [y, m, dd]) s.onchange = () => show('bs'); ad.oninput = () => show('ad');
  box.replaceChildren(el('header', {}, el('h2', { id: 'ft' }, 'Find a date'), btn('Close', () => box.close(), { className: 'round' }, icon(I.close))), el('label', { htmlFor: 'f-y' }, 'Nepali date'), el('div', { className: 'three' }, y, m, dd), el('label', { htmlFor: 'f-ad' }, 'English date'), ad, out, open); m.ariaLabel = 'Nepali month'; dd.ariaLabel = 'Nepali day'; box.onclick = (e) => { if (e.target === box) box.close(); }; show('bs'); box.showModal();
}

// Sideways drags and wheels, for anything that turns
export function swipe(node, turn) {
  let from = null, sum = 0, quiet = 0; node.addEventListener('pointerdown', (e) => { if (e.button === 0 && !e.target.closest('input,select,form,.scroll')) from = [e.clientX, e.clientY]; });
  node.addEventListener('pointerup', (e) => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { const eat = (c) => { c.stopPropagation(); c.preventDefault(); }; node.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => node.removeEventListener('click', eat, { capture: true }), 60); turn(dx < 0 ? 1 : -1); } }); node.addEventListener('pointercancel', () => { from = null; });
  node.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.target.closest('.scroll')) return; e.preventDefault(); const t = performance.now(); if (t < quiet) { quiet = Math.max(quiet, t + 90); return; } sum += e.deltaX; if (Math.abs(sum) > 60) { turn(sum > 0 ? 1 : -1); sum = 0; quiet = t + 450; } }, { passive: false });
}
