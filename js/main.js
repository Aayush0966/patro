// Puts the page together: the story text, scrolling, the calendar, and the 3D world behind them.
import { $, calm, clamp, damp, el, ramp } from './kit.js';
import { adText, bsText, fromBS, MONTHS, toNumber, today, WEEKDAYS } from './bs.js';
import { festivalsOn, STOPS, YEAR } from './festivals.js';
import { calendar, falls } from './calendar.js';
import { store } from './store.js';

const now = today(), root = document.documentElement, stacked = matchMedia('(max-width:640px),(max-aspect-ratio:4/5)'), wide = matchMedia('(min-width:1024px)');

// ---- The story: one section per festival, readable without 3D
const story = $('#story');
for (const f of STOPS) {
  const x = fromBS(YEAR, f.m, f.d);
  story.append(el('section', { id: f.id, className: 'stop', ariaLabelledby: `${f.id}-t` }, el('div', { className: 'pin' }, el('div', { className: 'words' }, el('h2', { id: `${f.id}-t` }, el('span', { textContent: f.en }), el('span', { lang: 'ne', textContent: f.ne })), el('p', { className: 'date' }, el('strong', { textContent: `${bsText(x, false)}, ${WEEKDAYS[x.weekday]}` }), el('span', { textContent: adText(x) })), el('div', { className: 'beats' }, el('p', { textContent: f.what }), el('p', { textContent: f.why }), el('div', {}, el('p', { textContent: f.how }), el('p', { className: 'rule', textContent: f.rule })))))));
}
const sections = [$('#top'), ...document.querySelectorAll('.stop'), $('#end')], stops = sections.slice(1, -1).map((s) => ({ words: $('.words', s), box: $('.beats', s), beats: [...$('.beats', s).children] }));

// ---- The next festival, on the opening screen
const n0 = STOPS.findIndex((f) => toNumber(YEAR, f.m, f.d) >= now.n), ahead = STOPS[n0 < 0 ? 0 : n0], when = fromBS(YEAR, ahead.m, ahead.d), wait = when.n - now.n;
$('#today').textContent = `${WEEKDAYS[now.weekday]}, ${bsText(now)}`;
const say = (i) => { // the flag under the pointer, or what comes next
  const over = i >= 0, x = over ? days[i] : when, f = festivalsOn(x), own = store.all().filter((e) => falls(e, x));
  $('#what').textContent = over ? own[0]?.title ?? f[0]?.en ?? (x.n === now.n ? 'Today' : bsText(x, false)) : ahead.short ?? ahead.en;
  $('#when').textContent = over ? `${bsText(x)}, ${adText(x, false)}` : wait === 0 ? `Today, ${bsText(when, false)}` : wait === 1 ? `Tomorrow, ${bsText(when, false)}` : wait > 0 ? `In ${wait} days, on ${bsText(when, false)}` : bsText(when, false);
};
const days = Array.from({ length: toNumber(YEAR + 1, 1, 1) - toNumber(YEAR, 1, 1) }, (_, i) => null).map((_, i) => dayAt(i));
function dayAt(i) { let m = 1; const s = toNumber(YEAR, 1, 1) + i; while (m < 12 && toNumber(YEAR, m + 1, 1) <= s) m++; return fromBS(YEAR, m, s - toNumber(YEAR, m, 1) + 1); }
say(-1);

// ---- Month names along the top
const months = $('#months'); MONTHS.en.forEach((m, i) => { const f = STOPS.find((q) => q.m === i + 1); months.append(el('a', { href: `#${f.id}`, textContent: m })); });

// ---- Calendar: beside the story on wide screens, a sheet on small ones
const panel = $('#calendar'), sheet = $('#sheet'); let world = null, open = true;
const cal = calendar(panel, store, {
  onPick(x) { // a day in the grid takes you to its story, or lights its flag in the sky
    const f = x.y === YEAR && STOPS.find((q) => q.m === x.m && (q.days ?? [q.d]).includes(x.d));
    if (f && wide.matches) go(f); else world?.pick(x.y === YEAR ? x.index : -1);
  },
  onStory(f) { if (sheet.open) sheet.close(); go(f); },
});
function layout() { if (wide.matches) { if (sheet.open) sheet.close(); $('main').after(panel); } else sheet.append(panel); root.classList.toggle('beside', wide.matches && open); }
wide.addEventListener('change', () => { layout(); dispatchEvent(new Event('resize')); });
$('#toggle').onclick = () => { if (wide.matches) { open = !open; layout(); $('#toggle').ariaExpanded = open; dispatchEvent(new Event('resize')); } else sheet.showModal(); }; $('#close').onclick = () => sheet.close(); sheet.onclick = (e) => { if (e.target === sheet) sheet.close(); };
layout(); $('#toggle').ariaExpanded = wide.matches;

// ---- Scrolling: where on the path are we?
let tops = [], vh = innerHeight, sc = scrollY, active = -1, beat = -1, shown = '';
const measure = () => { vh = $('.pin').offsetHeight || innerHeight; tops = sections.map((s) => s.offsetTop); stops.forEach((q) => { q.end = q.box.offsetTop + Math.max(...q.beats.map((b) => b.offsetHeight)); q.words.style.height = stacked.matches ? `${q.end + 40}px` : ''; }); };
const ARRIVE = -0.2, LEAVE = 1.38; // in screens, counted from the moment a festival's text settles
function place(y) {
  let i = 0; while (i < tops.length - 1 && y >= tops[i + 1] + (i + 1 === tops.length - 1 ? -0.25 : ARRIVE) * vh) i++;
  const from = i === 0 ? 0.12 * vh : tops[i] + LEAVE * vh, to = i < tops.length - 1 ? tops[i + 1] + ARRIVE * vh : Infinity, f = y > from && to < Infinity ? ramp(y, from, to) : 0, here = f > 0.5 ? i + 1 : i, u = here > 0 && here < tops.length ? (y - tops[here]) / vh : 0;
  return { place: i + f, i: here, p: clamp((u + 0.42) / 1.75), u };
}
function go(f) { const y = $(`#${f.id}`).offsetTop + 0.02 * vh; scrollTo({ top: y, behavior: 'instant' }); history.replaceState(null, '', `#${f.id}`); }
const veil = $('#veil');
function state(dt) {
  const y = scrollY; if (Math.abs(y - sc) > 3 * vh) { sc = y; if (!calm) { veil.style.background = root.dataset.ink === 'light' ? '#16285c' : '#dfe9ee'; veil.getAnimations().forEach((a) => a.cancel()); veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' }); } } else sc = damp(sc, y, 9, dt);
  const s = place(sc), at = place(y); hero.style.opacity = 1 - ramp(y / vh, 0.05, 0.4); hero.style.visibility = y / vh > 0.42 ? 'hidden' : 'visible';
  stops.forEach((q, i) => { if (Math.abs(i + 1 - at.i) > 1) { if (q.on !== 0) { q.on = 0; q.words.style.opacity = 0; } return; } const u = (y - tops[i + 1]) / vh, o = ramp(u, -0.5, -0.12) * (1 - ramp(u, 1.24, 1.5)); q.on = o; q.words.style.opacity = o; });
  if (at.i !== active || Math.floor(at.p * 3) !== beat) {
    const moved = at.i !== active; active = at.i; beat = Math.floor(at.p * 3); const f = STOPS[active - 1], b = at.p < 0.36 ? 0 : at.p < 0.68 ? 1 : 2; if (f) stops[active - 1].beats.forEach((q, k) => q.classList.toggle('on', k <= b && k === b));
    if (moved) { const m = f?.m ?? (active === 0 ? 0 : 12); [...months.children].forEach((a, k) => { if (k + 1 === m) { a.ariaCurrent = 'true'; months.scrollTo({ left: a.offsetLeft - months.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'instant' : 'smooth' }); } else a.removeAttribute('aria-current'); }); if (f) { cal.pick(fromBS(YEAR, f.m, f.d), false, f.id); history.replaceState(null, '', `#${f.id}`); } else if (active > STOPS.length) cal.pick(days.at(-1)); else { cal.pick(now); if (location.hash) history.replaceState(null, '', location.pathname + location.search); } }
  } else if (active > 0 && active <= STOPS.length) { const b = at.p < 0.36 ? 0 : at.p < 0.68 ? 1 : 2; if (!stops[active - 1].beats[b].classList.contains('on')) stops[active - 1].beats.forEach((q, k) => q.classList.toggle('on', k === b)); }
  root.classList.toggle('walking', at.place > 0.4);
  if (world) { const ink = world.dark && s.place > 0.5 ? 'light' : 'dark'; if (ink !== shown) root.dataset.ink = shown = ink; label(); }
  return s;
}
const tag = $('#tag');
function label() { const t = world.tag, x = t.index >= 0 && days[t.index]; tag.style.opacity = x && t.y > 70 && t.y < innerHeight - 60 ? 1 : 0; if (x) { const f = festivalsOn(x)[0], own = store.all().find((e) => falls(e, x)); tag.textContent = x.n === now.n ? 'Today' : own?.title ?? f?.short ?? f?.en ?? bsText(x, false); const free = root.classList.contains('beside') ? innerWidth - panel.offsetWidth : innerWidth; tag.style.transform = `translate(${clamp(t.x - tag.offsetWidth / 2, 8, free - tag.offsetWidth - 8)}px,${t.y}px)`; } if (world.over !== label.was && world.zoomed < 0) { label.was = world.over; say(world.over); } }

// What the text and the calendar leave free for the picture.
function free() {
  const side = root.classList.contains('beside') ? panel.offsetWidth : 0; if (stacked.matches) return { stacked: true, panel: side, left: 10, right: 10 + side, top: innerHeight * 0.47, tops: stops.map((q) => clamp(q.end + 6, innerHeight * 0.40, innerHeight * 0.62)), bottom: 24 };
  const w = innerWidth - side, text = Math.min(w * 0.40, 420); return { stacked: false, panel: side, left: text + Math.min(70, w * 0.05), right: side + 16, top: innerHeight * 0.17, bottom: 8 };
}

const hero = $('#top .pin'), button = $('#story-go'); button.onclick = () => (world?.zoomed >= 0 ? world.fly(-1) : go(ahead)); $('#again').onclick = () => scrollTo({ top: 0, behavior: 'instant' });
measure(); if (location.hash) { const s = sections.find((q) => `#${q.id}` === location.hash); if (s) scrollTo({ top: s.offsetTop + (s.id === 'top' ? 0 : 0.02 * vh), behavior: 'instant' }); } sc = scrollY;
addEventListener('resize', () => { const i = place(scrollY).i, u = (scrollY - tops[i]) / vh; measure(); if (i > 0) scrollTo({ top: tops[i] + u * vh, behavior: 'instant' }); }); document.fonts.ready.then(() => { measure(); world?.resize(); });
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const f = STOPS.find((q) => `#${q.id}` === a.getAttribute('href')); if (f) { e.preventDefault(); go(f); } });
addEventListener('hashchange', () => { const f = STOPS.find((q) => `#${q.id}` === location.hash); if (f) go(f); });

try {
  const { world: make } = await import('./world.js'); world = await make($('#c'), STOPS, now, YEAR);
  const own = () => { const set = new Set(), all = store.all(); if (all.length) for (const x of days) if (all.some((e) => falls(e, x))) set.add(x.n); world.own(set); }; store.watch(own);
  world.onfly = (i) => { root.classList.toggle('zoomed', i >= 0); button.textContent = i >= 0 ? 'See all the flags' : 'See its story'; if (i >= 0) { cal.pick(days[i]); say(i); } else say(-1); };
  let down = null; addEventListener('pointermove', (e) => world.pointer(e)); addEventListener('pointerdown', (e) => { down = e.target.closest('a,button,aside,dialog,input,select') ? null : [e.clientX, e.clientY, scrollY]; }); addEventListener('pointerup', (e) => { if (down && scrollY < vh * 0.12 && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8 && scrollY === down[2]) world.tap(e.clientX, e.clientY); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && world.zoomed >= 0) world.fly(-1); });
  world.run(free, state); root.classList.add('three'); window.patro = world;
} catch (e) { console.error(e); root.classList.add('flat'); const tick = () => { state(0.016); requestAnimationFrame(tick); }; tick(); }
root.dataset.ready = 1;
