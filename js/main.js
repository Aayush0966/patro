// The page around the 3D world: the month you face, the day you open, your own days, and the address in the bar.
import { $, calm, clamp, el } from './kit.js';
import { adMonth, adText, bsText, digits, FIRST, fromAD, fromBS, fromNumber, inRange, LAST, monthLength, MONTHS, tithiText, today, toNumber, WEEKDAYS } from './bs.js';
import { FESTIVALS, festivalsOn, YEAR } from './festivals.js';
import { dyeOf, label, moon, pic } from './art.js';
import { arrange, parts, world } from './world.js';
import { TODAY } from './months.js';
import { store } from './store.js';

const root = document.documentElement, sky = $('#sky'), days = $('#days'), panel = $('#panel'), finder = $('#finder'), strings = $('#strings'), LOW = FIRST * 12, TOP = LAST * 12 + 11;
const keyOf = (x) => x.y * 12 + x.m - 1, button = (text, cls, onclick, more = {}) => el('button', { type: 'button', className: cls, textContent: text, onclick, ...more });
const away = (n) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`);
let now = today(), key = keyOf(now), whole = false, open = null, plan = null, box, room, fan, tall = false, scene = null, form = null, undo = null, error = '', busy = 0, design = 'flags', front = now; // open: { x, f }. front: the day facing you in the ring of Moons

// ---- Your own days
function falls(e, x) { // does one of them fall on this date?
  if (e.every === 'once') return x.y === e.y && x.m === e.m && x.d === e.d;
  if (e.every === 'bs') return x.m === e.m && x.d === Math.min(e.d, monthLength(x.y, e.m)); // a 32nd becomes the last day of a shorter month
  const a = fromBS(e.y, e.m, e.d).ad, day = new Date(Date.UTC(x.ad.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate())); if (day.getUTCMonth() !== a.getUTCMonth()) day.setUTCDate(0);
  return day.getTime() === x.ad.getTime();
}
const mine = (x) => store.all().filter((e) => falls(e, x));
// A festival with a scene comes first, so its picture is the one on the flag.
const read = (x) => ({ x, now: x.n === now.n, past: x.n < now.n && x.y === now.y && x.m === now.m, list: festivalsOn(x).sort((a, b) => !!b.scene - !!a.scene), own: mine(x) });

// ---- Where everything goes on this screen
function measure(W, H) {
  tall = W < 700 || W / H < 0.95; root.classList.toggle('tall', tall); const edge = clamp(W * 0.04, 16, 56), side = clamp(W * 0.255, 236, 400);
  if (tall) { const top = $('#week').offsetTop + 26; box = { x: 8, y: top, w: W - 16, h: H - top - (H < 700 ? 82 : 104) }; } else { const x = edge + side + 26; box = { x, y: clamp(H * 0.165, 104, 150), w: W - x - clamp(W * 0.028, 20, 44), h: H - clamp(H * 0.165, 104, 150) - 26 }; }
  root.style.setProperty('--side', `${side}px`); const panelW = clamp(W * 0.37, 330, 520);
  room = tall ? { left: 0, right: 0, top: 62, bottom: H * 0.54 } : { left: panelW + edge * 0.6, right: edge * 0.4, top: 76, bottom: 30 }; root.style.setProperty('--panel', `${panelW}px`);
  fan = tall ? { x: 92, y: 206, w: W * 1.02 - 92, h: H - 206 - 92, top: 150, rise: H * 0.30, near: 9, far: 15, sag: 0.5, size: H * 0.054 } : { x: box.x + 96, y: H * 0.17, w: W - box.x - 60, h: H * 0.72, top: H * 0.09, rise: H * 0.40, near: 9, far: 19, sag: 0.9, size: H * 0.074 };
  scene?.layout({ box, room, fan, tall }); place();
}

// ---- The month: real buttons over every flag, so keys, screen readers and fingers all work
const HINT = { flags: 'Drag to turn to another month. Touch a flag to open its day.', hillside: 'Drag to walk to another month. Touch a field to open its day.', moons: 'Drag to spin the ring. Touch the front Moon to open its day.' };
function place() {
  plan = arrange(key, box, tall); const spots = scene?.places(key); if (spots) plan.days = spots; const { y, m } = parts(key), first = plan.days[0].n, focusOn = days.contains(document.activeElement); days.ariaLabel = `${MONTHS.en[m - 1]} ${y}`;
  const heads = design === 'hillside' && scene?.other?.week(), up = $('#week').offsetTop;
  $('#week').replaceChildren(...WEEKDAYS.map((w, i) => el('span', { textContent: tall || box.w < 640 ? w.slice(0, 3) : w, style: heads ? `left:${heads[i][0] - 60}px;width:120px;top:${heads[i][1] - (tall ? up + 11 : 13)}px` : `left:${box.x + i * plan.cw}px;width:${plan.cw}px;top:${tall ? 0 : box.y - 34}px` })));
  const rows = Array.from({ length: plan.rows }, () => el('div', { role: 'row' })), home = open?.x.n ?? (now.y === y && now.m === m ? now.n : first);
  for (const q of plan.days) { const x = fromNumber(q.n), day = read(x), b = el('button', { type: 'button', className: 'day', tabIndex: q.n === home ? 0 : -1, ariaLabel: label(day), style: `left:${q.x - q.w / 2}px;top:${q.y}px;width:${q.w}px;height:${q.h}px;--dye:${day.now ? TODAY : dyeOf(x)}` }, el('b', { lang: 'ne', textContent: digits(x.d) }), el('i', { textContent: [adText(x, false), ...day.list.map((f) => f.en), ...day.own.map((e) => e.title)].join(', ') })); b.dataset.n = q.n; if (day.now) b.ariaCurrent = 'date'; rows[q.r].append(el('div', { role: 'gridcell' }, b)); }
  days.replaceChildren(...rows); if (focusOn) $('[tabindex="0"]', days)?.focus({ preventScroll: true });
  const a = fromNumber(first), z = fromNumber(plan.days.at(-1).n), ya = a.ad.getUTCFullYear(), yz = z.ad.getUTCFullYear(), last = fromBS(y, 12, monthLength(y, 12)), start = fromBS(y, 1, 1);
  $('#big').textContent = whole ? digits(y) : MONTHS.ne[m - 1]; $('#name').textContent = whole ? `The year ${y}` : `${MONTHS.en[m - 1]} ${y}`; $('#span').textContent = whole ? `${adText(start)} to ${adText(last)}` : ya === yz ? `${adMonth(a)} to ${adMonth(z)} ${ya}` : `${adMonth(a)} ${ya} to ${adMonth(z)} ${yz}`;
  if (design === 'moons' && !whole) facing();
  $('#hint').textContent = HINT[design]; for (const b of document.querySelectorAll('#designs button')) b.ariaPressed = b.dataset.to === design; $('#whole').hidden = design === 'hillside';
  const step = whole ? 12 : 1; $('#prev').disabled = key - step < LOW; $('#next').disabled = key + step > TOP; $('#prev').ariaLabel = whole ? 'Previous year' : 'Previous month'; $('#next').ariaLabel = whole ? 'Next year' : 'Next month'; $('#whole').ariaPressed = whole; $('#whole').textContent = whole ? 'Month' : 'Year';
  days.hidden = $('#week').hidden = whole; strings.hidden = !whole; root.classList.toggle('whole', whole);
  strings.replaceChildren(...MONTHS.en.map((name, i) => el('div', { role: 'listitem', style: `top:${fan.y + i / 11 * fan.h}px;width:${fan.x - (tall ? 0 : box.x)}px;left:${tall ? 0 : box.x}px` }, button(name, 'string', () => go(`${y}-${i + 1}`), { ariaCurrent: now.y === y && now.m === i + 1 ? 'date' : null, onpointerenter: () => scene?.lift(i), onpointerleave: () => scene?.lift(-1), onfocus: () => scene?.lift(i), onblur: () => scene?.lift(-1) }))));
  soon();
}
function facing() { const x = front; $('#big').textContent = MONTHS.ne[x.m - 1]; $('#name').textContent = bsText(x); $('#span').replaceChildren(`${WEEKDAYS[x.weekday]}, ${adText(x)}`, el('br'), tithiText(x.tithi)); const q = read(x), f = q.list[0]; $('#next').after($('#open-day') ?? el('button', { id: 'open-day', type: 'button', onclick: () => go(route(front, read(front).list[0])) })); $('#open-day').textContent = q.own[0]?.title ?? (f ? f.short ?? f.en : 'Open this day'); }
function soon() { // the next festival, and the next day of your own
  const out = []; let f = null, e = null; for (let i = 0; i < 380 && !(f && e); i++) { const x = fromNumber(now.n + i); if (!x) break; if (!f && i >= 0) { const q = read(x).list[0]; if (q) f = { x, i, q }; } if (!e) { const q = mine(x)[0]; if (q) e = { x, i, q }; } }
  const row = ({ x, i, q }, own) => { const b = button('', own ? 'own' : '', () => go(route(x, own ? null : q))), t = el('span', {}, el('strong', { textContent: q.title ?? q.short ?? q.en }), el('span', { textContent: i < 2 ? away(i) : `${away(i)}, ${bsText(x, false)}` })); if (!own && q.scene) b.append(el('img', { src: `assets/pic/${q.id}.webp`, alt: '', width: 64, height: 48 })); b.append(t); return b; };
  if (f) out.push(row(f)); if (e) out.push(row(e, true)); $('#soon').replaceChildren(...out);
}

// ---- The address: #holi, #2083-9, #2083-9-15, #year-2083. Everything the page shows can be shared and closed with Back.
const route = (x, f) => (f && x.y === YEAR && x.d === f.d ? f.id : `${x.y}-${x.m}-${x.d}`);
function choose(name, quiet) {
  if (name === design && !quiet) return; design = name; root.dataset.design = name; if (whole && name === 'hillside') whole = false; scene?.use(name); if (scene?.other && name === 'moons') scene.other.onday = (n) => { front = fromNumber(n); const k = keyOf(front); if (k !== key && !open && !whole && k === keyOf(fromNumber(scene.other.want))) { key = k; history.replaceState(null, '', `#${front.y}-${front.m}`); place(); } else if (!whole) facing(); };
  if (name !== 'moons') $('#open-day')?.remove(); try { localStorage.setItem('patro-design', name); } catch { /* starts with flags next time */ } place(); scene?.show(key); scene?.back(whole);
}
const go = (hash, quiet) => { if (quiet) location.replace(`#${hash}`); else if (location.hash === `#${hash}`) follow(); else location.hash = hash; };
function where() {
  const h = decodeURIComponent(location.hash.slice(1)), f = FESTIVALS.find((q) => q.id === h), p = h.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/), y = h.match(/^year-(\d{4})$/); if (f) { const x = fromBS(YEAR, f.m, f.d); return { key: keyOf(x), open: { x, f } }; }
  if (y && inRange(+y[1])) return { key: +y[1] * 12 + (+y[1] === parts(key).y ? key % 12 : now.y === +y[1] ? now.m - 1 : 0), whole: true };
  if (p && inRange(+p[1]) && +p[2] >= 1 && +p[2] <= 12) { const [Y, m, d] = p.slice(1).map(Number); if (d && d <= monthLength(Y, m)) { const x = fromBS(Y, m, d); return { key: Y * 12 + m - 1, open: { x, f: read(x).list[0] ?? null } }; } return { key: Y * 12 + m - 1 }; }
  if (h === 'flags' || h === 'terraces' || h === 'moons') return { key: keyOf(now), design: h === 'terraces' ? 'hillside' : h };
  return { key: keyOf(now) };
}
async function follow() {
  const to = where(), turn = ++busy, was = open; if (to.design) choose(to.design); scene?.hover(-1); if (was && (!to.open || to.open.x.n !== was.x.n || to.open.f?.scene !== was.f?.scene)) await shut(was, !!to.open || to.key !== key); if (turn !== busy) return;
  const jump = to.key !== key; key = to.key; whole = !!to.whole; now = today(); open = to.open ?? null; place(); scene?.show(key, jump); scene?.back(whole); scene?.lift(-1);
  if (open) { if (was && was.x.n === open.x.n && was.f?.scene === open.f?.scene) write(); else await unfold(turn, jump); } else { form = null; error = ''; undo = null; root.dataset.ink = 'light'; if (was) $(`[data-n="${was.x.n}"]`, days)?.focus({ preventScroll: true }); }
}

// ---- Opening a day: its flag flies to you. A festival with a scene opens behind its flag.
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms)), veil = $('#veil');
const settled = () => new Promise((r) => { const t0 = performance.now(), look = () => (!scene || scene.settled || performance.now() - t0 > 2500 ? r() : requestAnimationFrame(look)); requestAnimationFrame(look); });
const words = () => [...(open ? mine(open.x) : []).filter((e) => e.id !== form?.id).map((e) => e.title), form?.title.trim()].filter(Boolean);
async function unfold(turn, jump) {
  const { x, f } = open, stage = f?.scene && scene; root.classList.add('opened'); form = null; error = ''; undo = null;
  if (!scene) { write(); reveal(); return; }
  if (jump) await settled(); if (turn !== busy) return; const ready = stage ? scene.prepare(f).catch(() => null) : null, day = { ...read(x), scene: stage ? f : null };
  if (stage) { await Promise.race([pic(f.id).ready, wait(700)]); veil.style.backgroundImage = `url(assets/pic/${f.id}.webp)`; } if (turn !== busy) return;
  const landed = scene.take(day, words()); write(); if (!stage) reveal(); else setTimeout(() => turn === busy && veil.classList.add('on'), calm ? 0 : 520); await landed; if (turn !== busy) return;
  if (stage) { veil.classList.add('on'); const ok = await ready; if (turn !== busy) return; if (ok) { await scene.enter(f); $('#turn').hidden = false; root.dataset.ink = scene.mood(f).dark ? 'light' : 'dark'; } write(); reveal(); await wait(120); if (turn === busy) veil.classList.remove('on'); }
}
function reveal() { panel.hidden = false; panel.scrollTop = 0; requestAnimationFrame(() => panel.classList.add('in')); $('#back')?.focus({ preventScroll: true }); }
async function shut(was, fast) {
  panel.classList.remove('in'); $('#turn').hidden = true; if (scene?.mode === 'stage') { veil.classList.add('on'); await wait(300); scene.leave(); root.dataset.ink = 'light'; if (fast) scene.drop(); setTimeout(() => veil.classList.remove('on'), 60); } else { veil.classList.remove('on'); if (fast) scene?.drop(); }
  root.classList.remove('opened'); panel.hidden = true; if (!fast) scene?.release();
}
const close = () => go(`${parts(key).y}-${parts(key).m}`);

// ---- The words beside it
function write() {
  if (!open) return; const { x, f } = open, own = mine(x), list = read(x).list, { y, m } = parts(key), kids = [button(`${MONTHS.en[m - 1]} ${y}`, 'back', close, { id: 'back', ariaLabel: `Back to ${MONTHS.en[m - 1]} ${y}` })];
  if (list.length > 1) kids.push(el('div', { className: 'which' }, ...list.map((q) => button(q.short ?? q.en, '', () => { open.f !== q && swap(q); }, { ariaPressed: q === f }))));
  const date = `${bsText(x)}, ${WEEKDAYS[x.weekday]}`, line = tithiText(x.tithi);
  if (f) kids.push(el('h2', {}, el('span', { textContent: f.en }), el('span', { lang: 'ne', textContent: f.ne })), el('p', { className: 'date' }, el('strong', { textContent: date }), el('span', { textContent: adText(x) })), el('p', { className: 'lead', textContent: f.what }), ...[f.why, f.how].filter(Boolean).map((t) => el('p', { textContent: t })), el('p', { className: 'rule', textContent: f.rule }));
  else { const c = el('canvas', { width: 96, height: 96, className: 'moon' }); if (x.tithi) moon(c.getContext('2d'), 48, 48, 44, x.tithi, '#fff3cf', 'rgba(255,255,255,.18)'); kids.push(el('h2', {}, el('span', { textContent: bsText(x, false) })), el('p', { className: 'date' }, el('strong', { textContent: WEEKDAYS[x.weekday] }), el('span', { textContent: adText(x) })), x.tithi ? el('p', { className: 'phase' }, c, el('span', { textContent: line })) : ''); }
  if (!f && x.y !== YEAR) kids.push(el('p', { className: 'quiet', textContent: `Festivals that follow the Moon are only in for ${YEAR} so far.` }));
  const box2 = el('div', { className: 'mine' });
  for (const e of own) if (form?.id !== e.id) box2.append(el('div', { className: 'own' }, el('div', {}, el('strong', { textContent: e.title }), el('span', { textContent: note(e, x) })), button('Edit', 'link', () => { form = { ...e }; error = ''; write(); $('#title').focus(); }, { ariaLabel: `Edit ${e.title}` }), button('Remove', 'link', () => remove(e), { ariaLabel: `Remove ${e.title}` })));
  if (undo) box2.append(el('p', { className: 'undo', role: 'status' }, el('span', { textContent: `Removed ${undo.title}.` }), button('Undo', 'link', async () => { const e = undo; undo = null; await attempt(() => store.save(e)); write(); })));
  box2.append(form ? fields(x) : button('Write on this day', 'add', () => { form = { title: '', every: 'bs' }; error = ''; write(); $('#title').focus(); })); if (error && !form) box2.append(el('p', { className: 'error', role: 'alert', textContent: error })); kids.push(box2);
  if (f) { const i = FESTIVALS.indexOf(f), on = x.y === YEAR && FESTIVALS[i + 1]; if (on) kids.push(el('p', { className: 'after' }, 'Next festival: ', button(on.short ?? on.en, 'link', () => go(on.id)))); }
  panel.replaceChildren(...kids);
}
function swap(q) { open.x.y === YEAR && open.x.d === q.d ? go(q.id) : (open = { ...open, f: q }, write()); }
function note(e, x) { if (e.every === 'once') return 'Only once'; const first = fromBS(e.y, e.m, e.d), years = e.every === 'bs' ? x.y - e.y : x.ad.getUTCFullYear() - first.ad.getUTCFullYear(), base = e.every === 'bs' ? `Every ${e.d} ${MONTHS.en[e.m - 1]}` : `Every ${adText(first, false)}`; return e.since && years > 0 ? `${base}. ${years} ${years === 1 ? 'year' : 'years'} since ${e.every === 'bs' ? e.y : first.ad.getUTCFullYear()}` : base; }
function fields(x) {
  const title = el('input', { id: 'title', value: form.title, maxLength: 80, autocomplete: 'off', required: true, placeholder: 'Aama’s birthday' }), every = el('div', { className: 'every', role: 'radiogroup', ariaLabel: 'How often' }, ...[['bs', `Every ${bsText(form.id ? form : x, false)}`], ['ad', `Every ${adText(form.id ? fromBS(form.y, form.m, form.d) : x, false)}`], ['once', 'Only once']].map(([v, t]) => el('label', {}, el('input', { type: 'radio', name: 'every', value: v, id: `every-${v}`, checked: form.every === v, onchange: () => { form.every = v; } }), el('span', { textContent: t }))));
  title.oninput = () => { form.title = title.value; scene?.words(words()); };
  const f = el('form', { onsubmit: async (e) => { e.preventDefault(); const name = title.value.trim(); if (!name) { error = 'Write a name first.'; write(); $('#title').focus(); return; } const on = form.id ? { y: form.y, m: form.m, d: form.d } : { y: x.y, m: x.m, d: x.d }; if (await attempt(() => store.save({ ...(form.id ? { id: form.id } : {}), title: name, every: form.every, since: form.since ?? x.n < now.n - 300, ...on }))) { form = null; undo = null; } write(); $('.add', panel)?.focus(); } }, el('label', { htmlFor: 'title', textContent: form.id ? 'Name' : 'What happens on this day?' }), title, every, el('div', { className: 'row' }, el('button', { className: 'save', textContent: form.id ? 'Save changes' : 'Save' }), button('Cancel', 'link', () => { form = null; error = ''; write(); scene?.words(words()); $('.add', panel).focus(); })));
  f.noValidate = true; if (error) f.append(el('p', { className: 'error', role: 'alert', textContent: error })); f.append(el('p', { className: 'quiet', textContent: store.place })); return f;
}
async function attempt(work) { try { await work(); error = ''; return true; } catch { error = 'That could not be saved. Check that this browser allows storage, then try again.'; return false; } }
async function remove(e) { if (await attempt(() => store.remove(e.id))) undo = e; form = null; write(); }

// ---- Find a date, in either calendar
{
  const a = fromBS(FIRST, 1, 1), z = fromBS(LAST, 12, monthLength(LAST, 12)), iso = (x) => x.ad.toISOString().slice(0, 10), ad = el('input', { type: 'date', id: 'english', min: iso(a), max: iso(z) }), d = el('input', { id: 'nd', inputMode: 'numeric', maxLength: 2, ariaLabel: 'Day' }), m = el('select', { id: 'nm', ariaLabel: 'Month' }, ...MONTHS.en.map((t, i) => el('option', { value: i + 1, textContent: t }))), y = el('input', { id: 'ny', inputMode: 'numeric', maxLength: 4, ariaLabel: 'Year' }), out = el('p', { className: 'out', role: 'status' }), ok = el('button', { className: 'save', textContent: 'Go to this day' }); let x = null;
  const show = (from) => { out.textContent = x ? (from === 'ad' ? `${bsText(x)}, ${WEEKDAYS[x.weekday]}` : `${adText(x)}, ${WEEKDAYS[x.weekday]}`) : from === 'ad' && !ad.value ? '' : from === 'ad' ? `The calendar covers ${adText(a)} to ${adText(z)}.` : `That day is not in the calendar, which covers ${FIRST} to ${LAST}.`; ok.disabled = !x; };
  const fill = () => { d.value = x.d; m.value = x.m; y.value = x.y; }; ad.oninput = () => { const q = ad.value.split('-').map(Number); x = q.length === 3 && q[0] > 1900 ? fromAD(...q) : null; if (x) fill(); show('ad'); };
  d.oninput = m.onchange = y.oninput = () => { const [Y, M, D] = [+y.value, +m.value, +d.value]; if (y.value.length < 4) { ok.disabled = true; return; } x = inRange(Y) && D >= 1 && D <= monthLength(Y, M) ? fromBS(Y, M, D) : null; ad.value = x ? iso(x) : ''; show('bs'); };
  finder.append(el('form', { method: 'dialog', onsubmit: (e) => { e.preventDefault(); if (!x) return; finder.close(); go(route(x, null)); } }, el('h2', { id: 'finder-title', textContent: 'Find a date' }), el('div', { className: 'pair' }, el('div', {}, el('label', { htmlFor: 'english', textContent: 'English date' }), ad), el('fieldset', {}, el('legend', { textContent: 'Nepali date' }), d, m, y)), out, el('div', { className: 'row' }, ok, button('Close', 'link', () => finder.close()))));
  $('#seek').onclick = () => { x = open?.x ?? now; fill(); ad.value = iso(x); show('ad'); finder.showModal(); }; finder.onclick = (e) => { if (e.target === finder) finder.close(); };
}

// ---- Turning the months: drag, wheel, arrows, buttons
const used = () => { root.classList.add('used'); try { localStorage.setItem('patro-hint', '1'); } catch { /* shown again next time */ } }; try { if (localStorage.getItem('patro-hint')) root.classList.add('used'); } catch { /* no storage */ }
function step(n) { const to = clamp(key + n * (whole ? 12 : 1), LOW, TOP); if (whole) go(`year-${parts(to).y}`, true); else go(`${parts(to).y}-${parts(to).m}`, true); used(); }
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $('#now').onclick = $('#home').onclick = (e) => { e.preventDefault(); now = today(); go(`${now.y}-${now.m}`); if (design === 'moons') scene?.other.go(now.n); }; $('#whole').onclick = () => { const { y, m } = parts(key); go(whole ? `${y}-${m}` : `year-${y}`); };
let grab = null, dragged = false;
sky.addEventListener('pointerdown', (e) => { dragged = false; if (e.button || whole || open) return; if (design === 'moons' && !scene) return; grab = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, v: 0, last: e.clientX }; });
addEventListener('pointermove', (e) => {
  scene?.pointer(e); if (whole && scene && e.pointerType === 'mouse') { const s = design !== 'flags' || e.target.closest?.('.string') ? null : scene.stringAt(e.clientX, e.clientY); if (!e.target.closest?.('.string')) scene.lift(s ? s.k : -1); sky.style.cursor = s ? 'pointer' : ''; }
  if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x; if (!dragged && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - grab.y)) { dragged = true; sky.setPointerCapture(e.pointerId); root.classList.add('dragging'); scene?.hover(-1); }
  if (dragged) { const dt = Math.max(1, e.timeStamp - grab.t); grab.v = grab.v * 0.7 + (e.clientX - grab.last) / dt * 0.3; grab.t = e.timeStamp; grab.last = e.clientX; if (design === 'moons') { scene.other.spin(-dx / (box.w * (tall ? 0.11 : 0.065))); return; } const d = -dx / innerWidth * (tall ? 1 : 0.95); scene?.drag(clamp(d, key > LOW ? -1.1 : -0.1, key < TOP ? 1.1 : 0.1)); }
});
const drop = (e) => { if (!grab || e.pointerId !== grab.id) return; const g = grab; grab = null; if (!dragged) return; root.classList.remove('dragging'); if (design === 'moons') { used(); scene.other.fling(-g.v * (tall ? 7 : 5)); return; } const d = -(e.clientX - g.x) / innerWidth - g.v * 0.28, n = Math.abs(d) > 0.16 ? Math.sign(d) : 0; if (n && key + n >= LOW && key + n <= TOP) step(n); else scene?.drag(0); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
sky.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; return; } if (design === 'moons' && scene && !e.target.closest('button')) { const n = scene.other.pick(e.clientX, e.clientY); if (n < 0) return; used(); const x = fromNumber(n); if (whole) { go(`${x.y}-${x.m}`); scene.other.go(n); } else if (n === scene.other.want) go(route(x, read(x).list[0])); else scene.other.go(n); return; }
  if (whole && !e.target.closest('button')) { const s = design === 'flags' && scene?.stringAt(e.clientX, e.clientY); if (s) go(`${parts(key).y}-${s.k + 1}`); } }, true);
let spun = 0, quiet = 0, locked = false; sky.addEventListener('wheel', (e) => { if (open || e.ctrlKey) return; e.preventDefault(); clearTimeout(quiet); quiet = setTimeout(() => { spun = 0; locked = false; if (!grab) scene?.drag(0); }, 170); if (locked) return; spun += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1); if (design === 'moons' && !whole) { scene.other.go(clamp(scene.other.want + Math.trunc(spun / 45), toNumber(FIRST, 1, 1), toNumber(LAST, 12, 1))); spun %= 45; return; } if (Math.abs(spun) > 90) { locked = true; step(Math.sign(spun)); spun = 0; } else if (!whole) scene?.drag(clamp(spun / 600, -0.2, 0.2)); }, { passive: false });
days.addEventListener('click', (e) => { const b = e.target.closest('.day'); if (!b) return; used(); const x = fromNumber(+b.dataset.n); go(route(x, read(x).list[0])); });
days.addEventListener('pointerover', (e) => { const b = e.target.closest('.day'); if (e.pointerType === 'mouse' && !grab) scene?.hover(b ? +b.dataset.n : -1); }); days.addEventListener('pointerleave', () => scene?.hover(-1));
days.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) scene?.focus(+e.target.dataset.n); }); days.addEventListener('focusout', () => scene?.focus(-1));
days.addEventListener('keydown', (e) => {
  const n = +e.target.dataset.n, s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; let x = s ? fromNumber(n + s) : null; if (e.key === 'PageDown' || e.key === 'PageUp') { const k = clamp(key + (e.key === 'PageDown' ? 1 : -1), LOW, TOP), q = parts(k); x = fromBS(q.y, q.m, Math.min(fromNumber(n).d, monthLength(q.y, q.m))); }
  if (!x) return; e.preventDefault(); if (keyOf(x) !== key) { key = keyOf(x); place(); scene?.show(key, true); location.replace(`#${x.y}-${x.m}`); } for (const b of days.querySelectorAll('.day')) b.tabIndex = +b.dataset.n === x.n ? 0 : -1; $(`[data-n="${x.n}"]`, days)?.focus({ preventScroll: true });
});
addEventListener('keydown', (e) => { if (finder.open || e.target.matches?.('input,select')) { if (e.key === 'Escape' && form && !finder.open) { form = null; error = ''; write(); scene?.words(words()); $('.add', panel)?.focus(); } return; } if (e.key === 'Escape') { if (open) close(); else if (whole) $('#whole').click(); } else if (!open && !days.contains(e.target) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) design === 'moons' && !whole ? scene.other.go(scene.other.want + (e.key === 'ArrowRight' ? 1 : -1)) : step(e.key === 'ArrowRight' ? 1 : -1); });
// On the terrace, dragging turns the object
{ const t = $('#turn'); let g = null; t.onpointerdown = (e) => { g = { x: e.clientX, v: 0, t: e.timeStamp, moved: false }; t.setPointerCapture(e.pointerId); }; t.onpointermove = (e) => { if (!g) return; const d = e.clientX - g.x; if (Math.abs(d) > 2) g.moved = true; g.v = d / Math.max(1, e.timeStamp - g.t); g.x = e.clientX; g.t = e.timeStamp; scene.turn(-d * 0.0065); }; t.onpointerup = t.onpointercancel = () => { if (g?.moved) scene.turn(0, -g.v * 3.2); else if (g) scene.replay(); g = null; }; }

// ---- Start
for (const b of document.querySelectorAll('#designs button')) b.onclick = () => choose(b.dataset.to);
addEventListener('hashchange', follow); root.dataset.ink = 'light';
const refresh = () => { place(); scene?.redraw(); if (open && !form) { write(); if (scene?.mode === 'sky') scene.words(words()); } };
measure(innerWidth, innerHeight);
try { scene = await world($('#c'), read); scene.measure = measure; scene.layout({ box, room, fan, tall }); const first = where(); key = first.key; place(); scene.show(key); scene.run(); let kept = first.design; try { kept ??= localStorage.getItem('patro-design'); } catch { /* no storage */ } choose(['flags', 'hillside', 'moons'].includes(kept) ? kept : 'flags', true); root.classList.add('three'); } catch (e) { console.error(e); scene = null; root.classList.add('flat'); $('#designs').hidden = true; addEventListener('resize', () => measure(innerWidth, innerHeight)); }
await document.fonts.ready; measure(innerWidth, innerHeight); if (location.hash.length > 1) await follow(); else place();
store.watch(refresh); setInterval(() => { if (today().n !== now.n) { now = today(); refresh(); } }, 30000);
root.dataset.ready = '1'; window.patro = { get scene() { return scene; }, get plan() { return plan; }, get key() { return key; }, get open() { return open; }, choose, draft: { get value() { return form && open && { form, hash: location.hash }; }, set(d) { form = d; write(); } } };
