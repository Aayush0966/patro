// The wall patro beside the story: a month grid, the day you picked, your own days, what is coming up, and an English date finder.
import { $, el } from './kit.js';
import { adMonth, adText, bsText, digits, FIRST, fromAD, fromBS, fromNumber, LAST, monthLength, MONTHS, tithiText, today, toNumber, WEEKDAYS } from './bs.js';
import { festivalsOn, STOPS, YEAR } from './festivals.js';

const EVERY = [['bs', 'Every year on this Nepali date'], ['ad', 'Every year on this English date'], ['once', 'Only once']];

// Does one of your days fall on this date?
export function falls(e, x) {
  if (e.every === 'once') return x.y === e.y && x.m === e.m && x.d === e.d;
  if (e.every === 'bs') return x.m === e.m && x.d === Math.min(e.d, monthLength(x.y, e.m)); // a 32nd becomes the last day of a shorter month
  const a = fromBS(e.y, e.m, e.d).ad, year = x.ad.getUTCFullYear(), day = new Date(Date.UTC(year, a.getUTCMonth(), a.getUTCDate())); if (day.getUTCMonth() !== a.getUTCMonth()) day.setUTCDate(0);
  return day.getTime() === x.ad.getTime();
}

export function calendar(root, store, { onPick, onStory }) {
  let now = today(), sel = now, view = { y: now.y, m: now.m }, form = null, undo = null, error = '';
  const mine = (x) => store.all().filter((e) => falls(e, x)), button = (text, cls, onclick, more = {}) => el('button', { type: 'button', className: cls, textContent: text, onclick, ...more });
  const away = (n) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 0 ? `In ${n} days` : n === -1 ? 'Yesterday' : `${-n} days ago`);

  // ---- Month
  const monthPick = el('select', { ariaLabel: 'Month' }, ...MONTHS.en.map((m, i) => el('option', { value: i + 1, textContent: m }))), yearPick = el('select', { ariaLabel: 'Year' }, ...Array.from({ length: LAST - FIRST + 1 }, (_, i) => el('option', { value: FIRST + i, textContent: FIRST + i })));
  const step = (n) => { let m = view.m + n, y = view.y; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } if (y >= FIRST && y <= LAST) { view = { y, m }; month(); } };
  monthPick.onchange = yearPick.onchange = () => { view = { y: +yearPick.value, m: +monthPick.value }; month(); };
  const name = el('strong', { lang: 'ne' }), spans = el('span'), grid = el('div', { className: 'grid', role: 'grid' }), head = el('header', {}, name, el('div', { className: 'steps' }, button('', 'step back', () => step(-1), { ariaLabel: 'Previous month' }), button('Today', 'plain', () => pick(today(), true)), button('', 'step on', () => step(1), { ariaLabel: 'Next month' })), spans, el('div', { className: 'jump' }, monthPick, yearPick));

  function month() {
    const { y, m } = view, first = fromBS(y, m, 1), n = monthLength(y, m), last = fromBS(y, m, n); now = today();
    name.textContent = `${MONTHS.ne[m - 1]} ${digits(y)}`; const a = adMonth(first), b = adMonth(last), ya = first.ad.getUTCFullYear(), yb = last.ad.getUTCFullYear(); spans.textContent = ya === yb ? `${a === b ? a : `${a} and ${b}`} ${ya}` : `${a} ${ya} and ${b} ${yb}`;
    monthPick.value = m; yearPick.value = y; grid.ariaLabel = `${MONTHS.en[m - 1]} ${y}`;
    const focused = grid.contains(document.activeElement);
    const rows = [el('div', { role: 'row', className: 'week' }, ...WEEKDAYS.map((w, i) => el('span', { role: 'columnheader', className: i === 6 ? 'red' : '', ariaLabel: w, textContent: w.slice(0, 3) })))]; let row = null;
    for (let i = -first.weekday; i < n; i++) {
      if ((i + first.weekday) % 7 === 0) rows.push(row = el('div', { role: 'row' })); if (i < 0) { row.append(el('span', { role: 'gridcell' })); continue; }
      const x = fromNumber(first.n + i), f = festivalsOn(x), own = mine(x), c = button('', 'day', () => pick(x, true));
      c.append(el('b', { lang: 'ne', textContent: digits(x.d) }), el('i', { textContent: x.ad.getUTCDate() })); if (own.length) c.append(el('u'));
      c.classList.toggle('red', x.weekday === 6); c.classList.toggle('fest', !!f.length); c.classList.toggle('now', x.n === now.n); c.classList.toggle('sel', x.n === sel.n);
      c.ariaLabel = [`${bsText(x)}, ${WEEKDAYS[x.weekday]}, ${adText(x)}`, x.n === now.n ? 'today' : '', ...f.map((q) => q.en), ...own.map((q) => q.title)].filter(Boolean).join('. '); c.dataset.n = x.n; c.tabIndex = x.n === sel.n || (i === 0 && !(sel.y === y && sel.m === m)) ? 0 : -1;
      row.append(el('div', { role: 'gridcell', ariaSelected: x.n === sel.n }, c));
    }
    grid.replaceChildren(...rows); if (focused) $(`[data-n="${sel.n}"]`, grid)?.focus();
  }
  grid.onkeydown = (e) => { const s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key], x = s && fromNumber(+(e.target.dataset.n ?? sel.n) + s); if (x) { e.preventDefault(); pick(x, true); $(`[data-n="${x.n}"]`, grid)?.focus(); } };

  // ---- The chosen day
  const detail = el('section', { className: 'detail', ariaLabel: 'Chosen day' }), next = el('section', { className: 'next' }), find = el('section', { className: 'find' });
  function day() {
    const x = sel, list = festivalsOn(x), own = mine(x), line = tithiText(x.tithi), kids = [el('h2', { textContent: `${bsText(x, x.y !== now.y)}, ${WEEKDAYS[x.weekday]}` }), el('p', { className: 'ad', textContent: [adText(x), line].filter(Boolean).join('. ') })];
    for (const f of list) {
      const stop = x.y === YEAR && STOPS.includes(f), b = el('div', { className: 'fact' }, el('h3', {}, el('span', { textContent: f.en }), el('span', { lang: 'ne', textContent: f.ne })), el('p', { textContent: f.what })); if (!stop && f.rule) b.append(el('p', { className: 'rule', textContent: f.rule })); if (stop && f.id !== here) b.append(button('See the story', 'link', () => onStory(f))); kids.push(b);
    }
    for (const e of own) if (form?.id !== e.id) kids.push(el('div', { className: 'own' }, el('div', {}, el('strong', { textContent: e.title }), el('span', { textContent: note(e, x) })), button('Edit', 'link', () => { form = { ...e }; error = ''; day(); $('#title').focus(); }, { ariaLabel: `Edit ${e.title}` }), button('Remove', 'link', () => remove(e), { ariaLabel: `Remove ${e.title}` })));
    if (undo) kids.push(el('div', { className: 'undo', role: 'status' }, el('span', { textContent: `Removed ${undo.title}.` }), button('Undo', 'link', async () => { const e = undo; undo = null; await attempt(() => store.save(e)); day(); })));
    kids.push(form ? fields(x) : button('Add a birthday or event', 'add', () => { form = { title: '', every: 'bs' }; error = ''; day(); $('#title').focus(); })); if (error && !form) kids.push(el('p', { className: 'error', role: 'alert', textContent: error }));
    detail.replaceChildren(...kids);
  }
  function note(e, x) { if (e.every === 'once') return 'Only once'; const years = e.every === 'bs' ? x.y - e.y : x.ad.getUTCFullYear() - fromBS(e.y, e.m, e.d).ad.getUTCFullYear(), first = fromBS(e.y, e.m, e.d), base = e.every === 'bs' ? `Every ${e.d} ${MONTHS.en[e.m - 1]}` : `Every ${adText(first, false)}`; return e.since && years > 0 ? `${base}. ${years} ${years === 1 ? 'year' : 'years'} since ${e.every === 'bs' ? e.y : first.ad.getUTCFullYear()}` : base; }
  function fields(x) {
    const title = el('input', { id: 'title', value: form.title, maxLength: 80, autocomplete: 'off', required: true, placeholder: 'Aama’s birthday' }), every = el('select', { id: 'every' }, ...EVERY.map(([v, t]) => el('option', { value: v, textContent: t }))); every.value = form.every; title.oninput = () => { form.title = title.value; }; every.onchange = () => { form.every = every.value; };
    const f = el('form', { onsubmit: async (e) => { e.preventDefault(); const name = title.value.trim(); if (!name) { error = 'Write a name first.'; day(); $('#title').focus(); return; } const on = form.id ? { y: form.y, m: form.m, d: form.d } : { y: x.y, m: x.m, d: x.d }; if (await attempt(() => store.save({ ...(form.id ? { id: form.id } : {}), title: name, every: every.value, since: form.since ?? x.n < now.n - 300, ...on }))) { form = null; undo = null; } day(); $('.add', detail)?.focus(); } }, el('label', { htmlFor: 'title', textContent: form.id ? 'Name' : `What is on ${bsText(x, false)}?` }), title, el('label', { htmlFor: 'every', textContent: 'How often' }), every, el('div', { className: 'row' }, el('button', { className: 'save', textContent: form.id ? 'Save changes' : 'Add to calendar' }), button('Cancel', 'link', () => { form = null; error = ''; day(); $('.add', detail).focus(); })), el('p', { className: error ? 'error' : 'quiet', role: error ? 'alert' : null, textContent: error || store.place })); return f;
  }
  async function attempt(work) { try { await work(); error = ''; return true; } catch { error = 'That could not be saved. Check that this browser allows storage, then try again.'; return false; } }
  async function remove(e) { if (await attempt(() => store.remove(e.id))) undo = e; form = null; day(); }

  // ---- Coming up
  function coming() {
    const list = []; now = today(); for (let i = 0; i < 380 && list.length < 6; i++) { const x = fromNumber(now.n + i); if (!x) break; for (const f of festivalsOn(x)) list.push({ x, i, t: f.en, f }); for (const e of mine(x)) list.push({ x, i, t: e.title, e }); }
    next.replaceChildren(el('h2', { textContent: 'Coming up' }), el('ul', {}, ...list.slice(0, 6).map(({ x, i, t, e }) => el('li', {}, el('button', { type: 'button', className: e ? 'mine' : '', onclick: () => pick(x, true) }, el('b', { lang: 'ne', textContent: digits(x.d) }), el('span', {}, el('strong', { textContent: t }), el('span', { textContent: `${bsText(x, false)}, ${adText(x, false)}` })), el('em', { textContent: away(i) }))))));
  }

  // ---- English date to Nepali date
  {
    const a = fromBS(FIRST, 1, 1), b = fromNumber(toNumber(LAST, 12, monthLength(LAST, 12))), iso = (x) => x.ad.toISOString().slice(0, 10), out = el('p', { role: 'status' }), field = el('input', { type: 'date', id: 'english', min: iso(a), max: iso(b) }), go = button('Show this day', 'link', () => { const x = read(); if (x) pick(x, true); }, { hidden: true }), read = () => { const q = field.value.split('-').map(Number); return q.length === 3 && q[0] > 1900 ? fromAD(...q) : null; };
    field.oninput = () => { const x = read(); out.textContent = x ? `${bsText(x)}, ${WEEKDAYS[x.weekday]}` : field.value ? `The calendar covers ${adText(a)} to ${adText(b)}.` : ''; go.hidden = !x; };
    find.append(el('h2', { textContent: 'English date to Nepali' }), el('label', { htmlFor: 'english', textContent: 'English date' }), field, out, go);
  }

  const sources = el('section', {}, el('h2', { textContent: 'About these dates' }), el('p', { className: 'quiet', textContent: 'Festival dates for 2083 follow the public holiday list in the Nepal Gazette. Festivals it leaves out are worked out from the lunar day at sunrise in Kathmandu. If your printed patro says something else, trust the printed one.' }));
  const about = el('p', { className: 'quiet about' });
  // user: someone chose the day here, so the story may follow. Otherwise the story moved and the calendar follows.
  let here = '';
  function pick(x, user = false, at = '') { if (!user) here = at; if (!user && (form || root.contains(document.activeElement) && document.activeElement.matches('input,select'))) return; if (user) { form = null; error = ''; } if (x.n !== sel.n) undo = null; const same = x.n === sel.n; sel = x; if (user || !same) view = { y: x.y, m: x.m }; month(); day(); notes(); if (user) onPick(x); }
  function notes() { about.textContent = view.y === YEAR ? '' : `Festivals that follow the Moon are listed for ${YEAR} so far. In other years you see the ones with a set date.`; about.hidden = view.y === YEAR; }
  const m0 = month; monthPick.addEventListener('change', notes); yearPick.addEventListener('change', notes); head.addEventListener('click', notes);
  root.replaceChildren(head, grid, about, detail, next, find, sources); m0(); day(); notes();
  store.watch(() => { month(); if (!form) day(); coming(); });
  setInterval(() => { if (today().n !== now.n) { month(); coming(); } }, 30000);
  return { pick, get draft() { return form && { form, n: sel.n }; }, restore(d) { sel = fromNumber(d.n); view = { y: sel.y, m: sel.m }; form = d.form; month(); day(); } };
}
