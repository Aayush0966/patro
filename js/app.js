// Patro, Bloom. A picture and a set of colours for every month, two calendars, two languages, three views.
import { FESTIVALS, GROUPS, I, MAX, MIN, YEAR, announce, away, between, btn, calm, coming, date, dateOf, day, detail, draft, el, flower, fromBS, fromNumber, icon, inside, isBig, keep, look, monthLength, monthName, monthOf, moon, nameOf, num, other, part, row, shortOf, store, story, swipe, tithiName, today, w, weekday } from './core.js';
import { THEMES } from './themes.js';
import { petals } from './petals.js';
import { guide } from './guide.js';
const $ = (q) => document.querySelector(q), root = $('#app'), hero = $('#hero'), pane = $('#pane'), top = $('#top'), tabs = $('#tabs'), sky = $('#sky'), air = petals($('#petals')), BASE = 'assets/bloom/';
const EASE = 'cubic-bezier(.22,1,.28,1)', move = (node, frames, o) => { if (!calm.matches) node.animate(frames, { duration: 600, easing: EASE, fill: 'backwards', ...o }); };
// n: the day in focus. open: nothing, a day number, 'festivals', 'guide', 'dashain' or 'tihar'.
const app = { n: inside(today().n), open: null };

// ---- The picture behind everything
let shown = null, ask = 0; const loads = new Map();
const tall = matchMedia('(max-aspect-ratio: 4/5)'), src = (key) => `${BASE}${key}${tall.matches ? '-tall' : ''}.webp`, load = (u) => { if (!loads.has(u)) { const i = new Image(); i.src = u; loads.set(u, i.decode().then(() => u, () => { loads.delete(u); return u; })); } return loads.get(u); };
async function paint(key, dir) {
  if (shown === key) return; const t = THEMES[key], mine = ++ask, first = !sky.children.length; shown = key;
  for (const k of ['accent', 'petal', 'paper', 'ink', 'deep', 'on', 'sat', 'onAccent']) root.style.setProperty(`--${k}`, t[k]); root.classList.toggle('dark', !!t.dark); root.style.setProperty('--fx', `${t.fx}%`); document.querySelector('meta[name=theme-color]').content = t.deep; air.colours(t.petals); if (!first) air.blow(dir || 1);
  const u = await load(src(key)); if (mine !== ask) return; const old = [...sky.children], pic = el('div', { className: 'pic', style: `background-image:url(${u});background-position-x:${t.fx}%` }); sky.append(pic);
  if (!first && !calm.matches) { const a = pic.animate([{ opacity: 0, transform: `scale(1.12) translateX(${(dir || 0) * 3}%)` }, { opacity: 1, transform: 'none' }], { duration: 1300, easing: EASE }); for (const o of old) o.animate([{ transform: 'none' }, { transform: `scale(1.05) translateX(${(dir || 0) * -2}%)` }], { duration: 1300, easing: EASE, fill: 'forwards' }); await a.finished.catch(() => {}); } old.forEach((o) => o.remove());
  const mo = monthOf(app.n, look.cal); for (const n of [mo.last + 1, mo.first - 1]) if (n >= MIN && n <= MAX) load(src(monthOf(n, look.cal).key)); // the neighbours, ready before they are asked for
}

// ---- Moving about
const hash = () => { if (app.open == null) return look.view === 'month' ? '' : `#${look.view}`; if (typeof app.open !== 'number') return `#${app.open}`; const x = fromNumber(app.open); return `#${x.y}-${x.m}-${x.d}`; };
const put = () => { try { history.replaceState(null, '', hash() || location.pathname + location.search); } catch { /* a frame may refuse */ } };
function go(to) { const was_ = app.n; if (typeof to === 'number') { if (to < MIN || to > MAX) return; app.n = to; } else if (GROUPS[to]) { const [m, d] = GROUPS[to].from; app.n = fromBS(YEAR, m, d).n; } app.open = to; put(); show(Math.sign(app.n - was_)); }
function turn(s) { // one month, week or year on or back
  let n; if (look.view === 'week') n = app.n + s * 7; else if (look.view === 'year') { const p = part(look.cal, fromNumber(app.n)); n = app.n + s * 365; if (inside(n) !== n && part(look.cal, fromNumber(inside(n))).y === p.y) return; n = inside(n); } else { const mo = monthOf(app.n, look.cal); n = s > 0 ? mo.last + 1 : mo.first - 1; if (n < MIN || n > MAX) return; const to = monthOf(n, look.cal), t = today().n; n = t >= to.first && t <= to.last ? t : Math.max(to.first, MIN); }
  if (look.view === 'week') { const a = app.n - fromNumber(app.n).weekday, b = a + s * 7; if (b + 6 < MIN || b > MAX) return; n = inside(n); } app.n = n; app.open = null; put(); show(s);
}
const can = (s) => { if (look.view === 'year') { const p = part(look.cal, fromNumber(s > 0 ? MAX : MIN)); return part(look.cal, fromNumber(app.n)).y !== p.y; } if (look.view === 'week') { const a = app.n - fromNumber(app.n).weekday; return s > 0 ? a + 7 <= MAX : a - 1 >= MIN; } const mo = monthOf(app.n, look.cal); return s > 0 ? mo.last < MAX : mo.first > MIN; };
function home() { const s = Math.sign(today().n - app.n); app.n = inside(today().n); app.open = null; if (look.view === 'year') look.view = 'month'; put(); show(s); }
function set(k, v) { if (look[k] === v && app.open == null) return; const same = look[k] === v; look[k] = v; if (k === 'view') app.open = null; keep(); put(); if (!same || k === 'view') show(0); }
function close() { const n = app.n; app.open = null; put(); show(0); requestAnimationFrame(() => $(`[data-n="${n}"]`)?.focus({ preventScroll: true })); }

// ---- The bar
const choice = (label, k, list) => el('div', { className: 'switch', role: 'group', 'aria-label': label }, list.map(([v, t, long]) => btn(long, () => set(k, v), { 'aria-pressed': String(look[k] === v), lang: v === 'ne' ? 'ne' : null, title: long }, t)));
function bar() {
  const tab = (id, text) => { const on = ['month', 'week', 'year'].includes(id) ? app.open == null && look.view === id : app.open === id || (id === 'festivals' && !!GROUPS[app.open]); return btn(text, () => (['month', 'week', 'year'].includes(id) ? set('view', id) : app.open === id ? close() : go(id)), { 'aria-current': on ? 'page' : null, 'data-tab': id }); };
  const hold = document.activeElement?.closest('#top,#tabs') && (document.activeElement.dataset.tab ?? document.activeElement.textContent);
  top.replaceChildren(btn(w('Patro, go to today', 'पात्रो, आजमा जानुहोस्'), home, { className: 'brand' }, w('Patro', 'पात्रो')), choice(w('Calendar', 'पात्रो'), 'cal', [['bs', w('BS', 'वि.सं.'), w('Bikram Sambat', 'विक्रम संवत्')], ['ad', w('AD', 'ई.सं.'), w('English calendar', 'अङ्ग्रेजी पात्रो')]]), choice(w('Language', 'भाषा'), 'lang', [['en', 'EN', 'English'], ['ne', 'ने', 'नेपाली']]));
  tabs.replaceChildren(tab('month', w('Month', 'महिना')), tab('week', w('Week', 'हप्ता')), tab('year', w('Year', 'वर्ष')), tab('festivals', w('Festivals', 'चाडपर्व')), tab('guide', w('How it works', 'कसरी चल्छ')));
  if (hold) [...document.querySelectorAll('#top button,#tabs button')].find((b) => (b.dataset.tab ?? b.textContent) === hold)?.focus();
}

// ---- The title over the picture
let said = '';
function title() {
  const mo = monthOf(app.n, look.cal), t = today(), on = typeof app.open === 'number' ? day(app.open) : null, g = GROUPS[app.open], f = on?.list[0], x = on?.x, year = look.view === 'year' && app.open == null;
  const big = g ? w(g.en, g.ne) : f ? shortOf(f) : on ? num(part(look.cal, x).d) : app.open === 'festivals' ? w('Festivals', 'चाडपर्व') : app.open === 'guide' ? w('How it works', 'कसरी चल्छ') : year ? num(mo.y) : monthName(look.cal, mo.m);
  const sub = g ? `${date(look.cal, fromBS(YEAR, ...g.from), false)}${w(' to ', ' देखि ')}${date(look.cal, fromBS(YEAR, ...g.to))}` : on ? (f ? `${date(look.cal, x)}, ${away(app.open)[0].toLowerCase()}${away(app.open).slice(1)}` : `${monthName(look.cal, mo.m)} ${num(mo.y)}, ${weekday(x.weekday)}`) : app.open === 'festivals' ? w('The story behind each one', 'हरेक चाडको कथा') : app.open === 'guide' ? w('Dates, the Moon and festivals', 'मिति, चन्द्रमा र चाडपर्व') : between(other(look.cal), Math.max(mo.first, 0), mo.last);
  const next = coming(12, t.n + 1).find((c) => c.own || isBig(c.f)), now = t.n >= MIN && t.n <= MAX;
  const card = el('div', { className: 'today' }, now && btn(w('Open today', 'आजको दिन खोल्नुहोस्'), () => go(t.n), { className: 'now-line' }, moon(t.tithi, 58), el('span', {}, el('small', {}, w('Today', 'आज')), el('b', {}, `${weekday(t.weekday)}, ${date(look.cal, t, false)}`), el('small', {}, `${date(other(look.cal), t)}, ${tithiName(t.tithi)}`))), next && btn(`${next.name}, ${away(next.n)}`, () => go(next.n), { className: 'now-line' }, el('i', { className: 'leaf' }, num(part(look.cal, fromNumber(next.n)).d)), el('span', {}, el('small', {}, next.own ? w('Your next event', 'तपाईंको अर्को कार्यक्रम') : w('Next festival', 'अर्को चाड')), el('b', {}, next.name), el('small', {}, `${away(next.n)}, ${date(look.cal, fromNumber(next.n), false)}`))));
  const id = `${big}|${look.lang}`; if (said === id) { hero.querySelector('.sub').textContent = sub; hero.querySelector('.today').replaceWith(card); return; } said = id;
  const h = el('h1', {}, big); hero.replaceChildren(h, el('p', { className: 'sub' }, sub), card); fit(h); move(h, [{ transform: 'translateY(.22em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900 }); move(hero.children[1], [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 120 });
}
function fit(h = hero.querySelector('h1')) { if (!h) return; h.style.fontSize = ''; h.classList.remove('two'); const room = hero.clientWidth, wide = h.scrollWidth; if (wide <= room) return; const size = Math.floor(parseFloat(getComputedStyle(h).fontSize) * room / wide) - 1, two = size < 54; h.classList.toggle('two', two); if (!two) h.style.fontSize = `${size}px`; }

// ---- The card
const head = (text, left, right) => el('div', { className: 'head' }, left ?? el('span', { className: 'round' }), el('strong', { 'aria-live': 'polite' }, text), right ?? el('span', { className: 'round' })), round = (label, f, d, o) => btn(label, f, { className: 'round', ...o }, icon(d));
const steps = () => { const [a, b] = { month: [w('Previous month', 'अघिल्लो महिना'), w('Next month', 'अर्को महिना')], week: [w('Previous week', 'अघिल्लो हप्ता'), w('Next week', 'अर्को हप्ता')], year: [w('Previous year', 'अघिल्लो वर्ष'), w('Next year', 'अर्को वर्ष')] }[look.view]; return [round(a, () => turn(-1), I.left, { disabled: !can(-1) }), round(b, () => turn(1), I.right, { disabled: !can(1) })]; };
const full = (d) => `${weekday(d.weekday)}, ${date(look.cal, d.x)}, ${date(other(look.cal), d.x)}, ${tithiName(d.tithi)}${d.list.length ? `, ${d.list.map(nameOf).join(', ')}` : ''}${d.own.length ? `, ${d.own.map((e) => e.title).join(', ')}` : ''}`;
function cell(d) {
  const p = part(look.cal, d.x), q = part(other(look.cal), d.x), f = d.list[0], far = monthName(other(look.cal), q.m), small = q.d === 1 || p.d === 1 ? [el('span', { className: 'long' }, look.lang === 'en' && look.cal === 'bs' ? far.slice(0, 3) : far), el('span', { className: 'short' }, look.lang === 'en' ? far.slice(0, 3) : far), ` ${num(q.d)}`] : num(q.d);
  return btn(full(d), () => go(d.n), { className: `d${d.now ? ' now' : ''}${d.weekday === 6 ? ' sat' : ''}${f ? ' fest' : ''}${f && isBig(f) ? ' big' : ''}`, 'data-n': d.n, 'aria-current': d.now ? 'date' : null, disabled: d.out }, d.now && flower(), !!d.tithi && moon(d.tithi, 14), el('b', {}, num(p.d)), el('small', {}, small), f && el('span', { className: 'name' }, shortOf(f).replace('Ghatas', 'Ghata\u00ads')), !!d.own.length && el('span', { className: 'me' }, d.own[0].title));
}
const views = {
  month() {
    const mo = monthOf(app.n, look.cal), days = Array.from({ length: mo.len }, (_, i) => day(mo.first + i)), cells = [...Array(days[0].weekday)].map(() => el('i')).concat(days.map(cell));
    pane.replaceChildren(head(`${monthName(look.cal, mo.m)} ${num(mo.y)}`, ...steps()), el('div', { className: 'names', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5, 6].map((i) => el('span', { className: i === 6 ? 'sat' : null }, weekday(i, true)))), el('div', { className: 'grid', style: `--rows:${Math.ceil(cells.length / 7)}` }, cells)); return cells;
  },
  week() {
    const a = app.n - fromNumber(app.n).weekday, days = Array.from({ length: 7 }, (_, i) => day(a + i)), p = part(look.cal, days[0].x), q = part(look.cal, days[6].x);
    const rows = days.map((d) => { const o = part(look.cal, d.x); return btn(full(d), () => go(d.n), { className: `wd${d.now ? ' now' : ''}${d.weekday === 6 ? ' sat' : ''}`, 'data-n': d.n, 'aria-current': d.now ? 'date' : null, disabled: d.out }, el('span', { className: 'num' }, d.now && flower(), el('b', {}, num(o.d))), el('span', { className: 'who' }, el('b', {}, weekday(d.weekday)), el('small', {}, date(other(look.cal), d.x, false))), el('span', { className: 'tags' }, d.list.map((f) => el('span', { className: 'tag' }, shortOf(f))), d.own.map((e) => el('span', { className: 'tag own-tag' }, e.title))), el('span', { className: 'phase' }, el('small', {}, tithiName(d.tithi).split(',')[0]), moon(d.tithi, 34))); });
    pane.replaceChildren(head(p.m === q.m ? w(`${p.d} to ${q.d} ${monthName(look.cal, q.m)} ${q.y}`, `${num(p.d)} देखि ${num(q.d)} ${monthName(look.cal, q.m)} ${num(q.y)}`) : `${num(p.d)} ${monthName(look.cal, p.m)}${w(' to ', ' देखि ')}${num(q.d)} ${monthName(look.cal, q.m)}`, ...steps()), el('div', { className: 'week' }, rows)); return rows;
  },
  year() {
    const y = part(look.cal, fromNumber(app.n)).y, t = today().n, tiles = []; for (let m = 1; m <= 12; m++) {
      const first = look.cal === 'ad' ? Date.UTC(y, m - 1, 1) / 864e5 : fromBS(y, m, 1).n, mo = monthOf(first, look.cal); if (mo.last < MIN || mo.first > MAX) continue;
      const days = Array.from({ length: mo.len }, (_, i) => day(mo.first + i)), n = days.reduce((a, d) => a + d.list.length, 0), on = t >= mo.first && t <= mo.last;
      tiles.push(btn(`${monthName(look.cal, m)} ${y}, ${between(other(look.cal), mo.first, mo.last)}, ${n} festivals`, () => { app.n = on ? t : Math.max(mo.first, MIN); look.view = 'month'; keep(); put(); show(0); }, { className: `tile${on ? ' on' : ''}`, style: `--deep:${THEMES[mo.key].deep};--tint:${THEMES[mo.key].petals[0]};background-image:url(${BASE}${mo.key}-small.webp)` }, el('span', { className: 'dots', 'aria-hidden': 'true' }, [...Array(days[0].weekday)].map(() => el('i', { className: 'none' })), days.map((d) => el('i', { className: d.now ? 'now' : d.list.length ? 'f' : d.own.length ? 'o' : null }))), el('span', { className: 'cap' }, el('b', {}, monthName(look.cal, m)), el('small', {}, between(other(look.cal), mo.first, mo.last).replace(/ \d{4}(?= to)| \d{4}$/g, '').replace(/ [०-९]{4}/g, ''))))); }
    pane.replaceChildren(head(num(y), ...steps()), el('div', { className: 'year scroll' }, tiles)); return tiles;
  },
};
const page = (kids, top_) => { const b = el('div', { className: 'words scroll' }, kids.filter(Boolean)), keepAt = pane.querySelector('.words')?.scrollTop ?? 0; pane.replaceChildren(top_, b); return [b, keepAt]; };
const back = () => round(w('Back to the calendar', 'पात्रोमा फर्कनुहोस्'), close, I.left), sheet = {
  day() { const draw = () => { const [b, at] = page(detail(app.open, draw, go), head(monthOf(app.open, look.cal).key && `${monthName(look.cal, part(look.cal, fromNumber(app.open)).m)} ${num(part(look.cal, fromNumber(app.open)).y)}`, back(), el('span', { className: 'step' }, round(w('Day before', 'अघिल्लो दिन'), () => go(app.open - 1), I.left, { disabled: app.open <= MIN }), round(w('Day after', 'भोलिपल्ट'), () => go(app.open + 1), I.right, { disabled: app.open >= MAX })))); b.scrollTop = at; if (draft.value || at) b.querySelector('form')?.scrollIntoView({ block: 'nearest' }); return b; }; const b = draw(); b.scrollTop = 0; return b; },
  group(g) { return page([el('h2', { tabIndex: -1 }, w(g.en, g.ne)), el('p', { className: 'when' }, `${date(look.cal, fromBS(YEAR, ...g.from), false)}${w(' to ', ' देखि ')}${date(look.cal, fromBS(YEAR, ...g.to))}`), ...story(g, go)], head(w('Festivals', 'चाडपर्व'), round(w('Back to all festivals', 'सबै चाडमा फर्कनुहोस्'), () => go('festivals'), I.left), round(w('Close', 'बन्द'), close, I.close)))[0]; },
  festivals() {
    const t = today().n, all = FESTIVALS.map((f) => ({ f, n: fromBS(...dateOf(f)).n })).sort((a, b) => a.n - b.n), most = [['dashain', 'bs-6'], ['tihar', 'bs-7'], ['holi', 'bs-11']].map(([id, pic]) => { const g = GROUPS[id], f = g ?? FESTIVALS.find((q) => q.id === id), n = g ? fromBS(YEAR, ...g.from).n : fromBS(...dateOf(f)).n; return btn(g ? w(g.en, g.ne) : nameOf(f), () => go(g ? id : n), { className: 'most', style: `--deep:${THEMES[pic].deep};background-image:url(${BASE}${pic}-small.webp)` }, el('b', {}, g ? w(g.en, g.ne) : shortOf(f)), el('small', {}, date(look.cal, fromNumber(n), false))); });
    const list = (h, l) => l.length && el('section', {}, el('h3', {}, h), el('div', { className: 'days' }, l.map(({ f, n }) => row(n, nameOf(f), `${away(n)}, ${date(other(look.cal), fromNumber(n), false)}`, () => go(n)))));
    return page([el('h2', { tabIndex: -1 }, w('Festivals and what they mean', 'चाडपर्व र तिनको अर्थ')), el('div', { className: 'mosts' }, most), list(w('Coming up', 'आउँदै'), all.filter((q) => q.n >= t)), list(w('Earlier this year', 'यसअघि'), all.filter((q) => q.n < t))], head(w('Festivals', 'चाडपर्व'), back()))[0];
  },
  guide() { return page(guide(go), head(w('How it works', 'कसरी चल्छ'), back()))[0]; },
};

let was = {};
function show(dir = 0) {
  const mo = monthOf(app.n, look.cal), g = GROUPS[app.open], on = typeof app.open === 'number'; document.documentElement.lang = look.lang; document.title = w('Patro, the Nepali calendar', 'पात्रो, नेपाली क्यालेन्डर');
  root.dataset.view = app.open == null ? look.view : on ? 'day' : g ? 'group' : app.open; paint(mo.key, dir); bar(); title(); const at = `${look.view}|${look.cal}|${look.lang}|${look.view === 'week' ? app.n - fromNumber(app.n).weekday : look.view === 'year' ? mo.y : mo.first}`;
  if (app.open == null) { const cells = views[look.view](); if (was.open != null || was.at !== at) cells.forEach((c, i) => move(c, dir ? [{ transform: `translateX(${dir * 38}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: look.view === 'month' ? (dir ? (dir > 0 ? i % 7 : 6 - i % 7) * 22 + Math.floor(i / 7) * 26 : i * 8) : i * 34 })); }
  else { const b = on ? sheet.day() : g ? sheet.group(g) : sheet[app.open](); if (was.open !== app.open) { [...b.children].slice(0, 12).forEach((q, i) => move(q, [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 50 + i * 40 })); b.querySelector('h2').focus({ preventScroll: true }); if (was.open == null && innerWidth <= 860) scrollTo({ top: 0, behavior: 'instant' }); } }
  was = { open: app.open, at };
}

function read() {
  const h = decodeURIComponent(location.hash.slice(1)), d = h.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), f = FESTIVALS.find((q) => q.id === h);
  if (d && +d[1] >= 2082 && +d[1] <= YEAR && +d[2] >= 1 && +d[2] <= 12 && +d[3] >= 1 && +d[3] <= monthLength(+d[1], +d[2])) go(inside(fromBS(+d[1], +d[2], +d[3]).n)); else if (GROUPS[h] || h === 'festivals' || h === 'guide') go(h); else if (f) go(fromBS(...dateOf(f)).n); else if (['month', 'week', 'year'].includes(h)) { look.view = h; app.open = null; show(); } else if (app.open != null) close(); else if (!was.at) show();
}
swipe(root, (s) => app.open == null && turn(s));
addEventListener('hashchange', read); addEventListener('resize', () => fit()); tall.addEventListener('change', () => { shown = null; paint(monthOf(app.n, look.cal).key, 0); });
addEventListener('keydown', (e) => { if (e.target.matches('input,select') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' && app.open != null) close(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const s = e.key === 'ArrowRight' ? 1 : -1; e.preventDefault(); if (typeof app.open === 'number') go(app.open + s); else if (app.open == null) turn(s); } });
if (!calm.matches && matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { sky.style.translate = `${(0.5 - e.clientX / innerWidth) * 14}px ${(0.5 - e.clientY / innerHeight) * 10}px`; });
read(); document.fonts?.ready.then(() => fit()); store.watch(() => { if (!draft.value && was.at) show(0); });
document.documentElement.dataset.ready = '1'; window.patro = { app, look, go, turn, set, draft, home, announce };
