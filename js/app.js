// The calendar: header, month title, calendar page, side page and pop-ups. Everything is drawn from the state just below.
import { DAYS, FIRST, at, monthDays, monthLengths, tithi, today } from './dates.js';
import { EARLIER, FESTIVALS, SPANS } from './festivals.js';
import { SEASONS } from './seasons.js';
import { STORIES } from './stories.js';
import { DISTRICTS, SPOTS, at as place, districts } from './map.js';

const $ = (s) => document.querySelector(s), modal = $('#modal'), root = document.documentElement;
let ne = false, english = false, week = false, selected = today() ?? at(8, 13);
try { const s = JSON.parse(localStorage.getItem('patro-look')); if (s) { ne = !!s.ne; english = !!s.english; } } catch { /* first visit, or no storage */ }

// ---- Words, numbers and dates in the chosen language
const w = (en, np) => (ne ? np : en);
const n = (x) => (ne ? String(x).replace(/\d/g, (k) => '०१२३४५६७८९'[+k]) : String(x));
const esc = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const season = (k, c = english) => SEASONS[(k + 12) % 12 + (c ? 12 : 0)];
const month = (k, c = false) => season(k, c)[ne ? 'ne' : 'en'];
const year = (k, c = false) => n((c ? 2026 : 2083) + Math.floor(k / 12));
const bs = (m, d, long = false) => `${n(d)} ${month(m)}${long ? ` ${year(m)}` : ''}`;
const ad = (m, d, long = false) => { const { a, g } = at(m, d); return `${n(g)} ${month(a, true)}${long ? ` ${year(a, true)}` : ''}`; };
const dates = ({ m, d }) => (english ? [ad(m, d), bs(m, d, true)] : [bs(m, d), ad(m, d, true)]);
const weekdays = () => w('Sunday Monday Tuesday Wednesday Thursday Friday Saturday', 'आइतबार सोमबार मंगलबार बुधबार बिहीबार शुक्रबार शनिबार').split(' ');

// ---- Festivals and the visitor's own events
const events = [...FESTIVALS, ...EARLIER.map(([m, d, id]) => ({ ...FESTIVALS.find((f) => f.id === id), m, d }))].sort((a, b) => at(a.m, a.d).x - at(b.m, b.d).x);
const on = ({ m, d }) => events.filter((f) => f.m === m && f.d === d);
const spans = SPANS.map((s) => s.map(([m, d]) => at(m, d).x));
const title = (f) => f[ne ? 'ne' : 'en'];
let notes = {};
try { notes = JSON.parse(localStorage.getItem('patro-events') || '{}') || {}; } catch { /* no storage: events last until the page closes */ }

// ---- Small parts
const ICONS = {
  prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M5 12h14M12 5v14', close: 'M6 6l12 12M6 18L18 6',
  star: 'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
  flower: 'M12 20Q2 20 2 10q10 2 10 10Zm0 0q10 0 10-10-10 2-10 10ZM8 12q0-6 4-10 4 4 4 10',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  logo: 'M2 16a10 10 0 0 1 20 0M5.5 16a6.5 6.5 0 0 1 13 0M9 16a3 3 0 0 1 6 0M2 19h20',
};
const icon = (id) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${id === 'logo' ? 1.9 : 1.55}" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[id]}"/></svg>`;
const btn = (go, label, cl = '', attr = '') => `<button type="button" class="${cl}" data-go="${go}" ${attr}>${label}</button>`;
const round = (go, label, ico, off = false) => btn(go, icon(ico), 'circle', `aria-label="${label}" ${off ? 'disabled' : ''}`);
const thumb = (f) => `<img class="thumb" src="assets/festivals/small/${f.id}.webp" alt="" loading="lazy">`;

function disc({ t, waning }) { // the Moon, drawn from the tithi. Not an astronomical reading.
  const k = waning && t !== 15 ? 15 - t : t, edge = Math.abs(18 * Math.cos(Math.PI * k / 15)).toFixed(2);
  return `<svg class="disc" aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="currentColor" opacity=".15"/><path d="M20 2 A18 18 0 0 1 20 38 A${edge} 18 0 0 ${k < 8 ? 0 : 1} 20 2" fill="currentColor" transform="${waning ? 'translate(40 0) scale(-1 1)' : ''}"/><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-opacity=".42" fill="none" stroke-width=".8"/></svg>`;
}

// ---- Moving through time
const active = () => (english ? selected.a : selected.m);
const group = (k = active()) => monthDays(k, english);
function range() {
  const days = group().filter((v) => v.x >= FIRST.x), a = days[0], b = days.at(-1), l = english ? a.m : a.a, r = english ? b.m : b.a;
  return `${l === r ? '' : `${month(l, !english)}${year(l, !english) === year(r, !english) ? '' : ` ${year(l, !english)}`} – `}${month(r, !english)} ${year(r, !english)}`;
}
function target(dir) { // the day that "previous" or "next" leads to, if there is one
  if (week) { const head = selected.x - selected.dow; if (dir < 0 ? head <= FIRST.x : head + 7 >= DAYS.length) return null; return DAYS[Math.min(DAYS.length - 1, Math.max(FIRST.x, selected.x + dir * 7))]; }
  const v = group(active() + dir); if (!v || v.at(-1).x < FIRST.x) return null;
  return DAYS[Math.max(FIRST.x, v[Math.min(v.length, english ? selected.g : selected.d) - 1].x)];
}

// ---- The calendar page
function cell(i) {
  const v = DAYS[i]; if (!v || i < FIRST.x) return '<div class="other"></div>';
  const main = n(english ? v.g : v.d), list = on(v), f = list[0], note = notes[v.iso], label = `${dates(v).join(', ')}, ${tithi(v, ne)}`;
  if (!week && (english ? v.a : v.m) !== active()) return btn(`day:${i}`, main, 'other', `aria-label="${label}"`);
  const text = f ? list.map(title).join(', ') : note ? esc(note) : '', span = spans.find(([a, b]) => i >= a && i <= b), now = v === today();
  const cl = ['day', v === selected && 'chosen', now && 'todaymark', f && 'fest', !f && note && 'personal', span && 'span', span && (i === span[0] || v.dow === 0) && 'from', span && (i === span[1] || v.dow === 6) && 'to'].filter(Boolean).join(' ');
  return btn(`day:${i}`, `${f ? `<span class="pic"><img src="assets/festivals/small/${f.id}.webp" alt=""></span>` : ''}<span class="pair"><strong>${main}</strong><small>${n(english ? v.d : v.g)}</small></span>${f ? `<span class="tag"><span>${title(f)}</span></span>` : note ? `<span class="tag">${icon('star')}<span>${esc(note)}</span></span>` : v.t % 15 === 0 ? `<span class="lune">${disc(v)}</span>` : ''}${f && note ? `<span class="mine">${icon('star')}</span>` : ''}`,
    cl, `aria-pressed="${v === selected}" aria-label="${label}${text ? `. ${esc(text)}` : ''}"`);
}
function cells() {
  const start = week ? selected : group()[0], base = start.x - start.dow, length = week ? 7 : 7 * Math.ceil((group().length + start.dow) / 7);
  return `<section class="calendar"><div class="week">${w('Sun Mon Tue Wed Thu Fri Sat', 'आइत सोम मंगल बुध बिही शुक्र शनि').split(' ').map((d) => `<div>${d}</div>`).join('')}</div><div class="cells">${Array.from({ length }, (_, i) => cell(base + i)).join('')}</div></section>`;
}
const line = (f) => btn(`fest:${events.indexOf(f)}`, `${thumb(f)}<span><b>${title(f)}</b><small>${bs(f.m, f.d)} · ${ad(f.m, f.d)}</small></span>${icon('next')}`, 'event');
const switcher = (c, go) => `<div class="segments">${['BS', 'AD'].map((v, i) => btn(`${go}:${i}`, w(v, i ? 'ई.सं.' : 'वि.सं.'), '', `aria-pressed="${i === +c}"`)).join('')}</div>`;
const weekList = () => `<div class="weeklist">${DAYS.slice(Math.max(FIRST.x, selected.x - selected.dow), selected.x - selected.dow + 7).map((v) => btn(`day:${v.x}`, `<b>${dates(v)[0]}</b><span>${tithi(v, ne)}</span><span>${[...on(v).map(title), esc(notes[v.iso] || '')].filter(Boolean).join(', ')}</span>`, v === selected ? 'picked' : '')).join('')}</div>`;

function journal() {
  const { m, d, iso, dow, x } = selected, list = on(selected), note = notes[iso], k = active(), upcoming = list.length ? list : events.filter((f) => at(f.m, f.d).x > x).slice(0, 1);
  const modes = `<div class="modes">${btn('month', w('Month', 'महिना'), '', `aria-pressed="${!week}"`)}${btn('week', w('Week', 'हप्ता'), '', `aria-pressed="${week}"`)}${btn(`gallery:${+english}`, w('Year', 'वर्ष'))}</div>`;
  const pager = `<div class="pager">${round('prev', week ? w('Previous week', 'अघिल्लो हप्ता') : w('Previous month', 'अघिल्लो महिना'), 'prev', !target(-1))}${btn('today', w('Today', 'आज'), 'today', today() ? '' : 'disabled')}${round('next', week ? w('Next week', 'अर्को हप्ता') : w('Next month', 'अर्को महिना'), 'next', !target(1))}</div>`;
  return `<div class="spring"><div class="season">${icon('flower')}${english ? w('Gregorian', 'इस्वी संवत्') : w('Bikram Sambat', 'विक्रम संवत्')}</div><h1>${btn(`gallery:${+english}`, `${month(k, english)} <em>${year(k, english)}</em>`)}</h1><div class="range">${range()}</div></div>
<div class="journal"><div class="page"><div class="journalbar">${modes}${pager}</div>${cells()}${week ? weekList() : ''}</div>
<aside><div class="selection" aria-live="polite"><div class="kicker">${selected === today() ? w('Today', 'आज') : w('Selected day', 'छानिएको दिन')}<span></span>${weekdays()[dow]}</div><h2>${dates(selected)[0]}</h2><p>${dates(selected)[1]}</p></div>
${btn('learn:2', `${disc(at(m, d))}<span><small>${w('Tithi', 'तिथि')}</small>${tithi(selected, ne)}</span>`, 'lunarstrip')}
${note ? btn('add', icon('star') + esc(note), 'note') : ''}${upcoming.length ? `<div class="kicker">${list.length ? w('On this day', 'यस दिन') : w('Next festival', 'आउँदो पर्व')}</div>${upcoming.map(line).join('')}` : ''}
${btn('add', icon('plus') + (note ? w('Edit event', 'कार्यक्रम सच्याउनुहोस्') : w('Add event', 'कार्यक्रम')), 'create')}</aside></div>`;
}

// ---- The three stories
const taleDates = (s) => `${bs(...s.from)} – ${bs(...s.to)}`;
const tale = (id) => { const s = STORIES[id]; return btn(`tale:${id}`, `<img src="assets/stories/${s.cover}-small.webp" alt="" loading="lazy"><span class="taletext"><b>${w(...s.name)}</b><span>${w(...s.line)}</span><small>${taleDates(s)}</small></span><i>${icon('next')}</i>`, 'tale'); };
const tales = () => `<div class="tales">${Object.keys(STORIES).map(tale).join('')}</div>`;
const stories = () => `<section class="inside"><h2>${w('Step inside the festivals', 'चाडपर्वभित्र पस्नुहोस्')}</h2><p>${w('Three short films in 3D. Take part as each story unfolds.', 'थ्रीडीमा तीन छोटा फिल्म। कथा हेर्दै चाडमा सहभागी हुनुहोस्।')}</p>${tales()}</section>`;

// ---- Picture and colours of the month
let scene = '';
function paint(s) {
  const art = $('#art'); if (scene === s.slug) return; scene = s.slug;
  const [night, light, base, fg, tone, tint] = s.colors, vars = { night, light, base, fg, tone, tint, btnInk: parseInt(base.slice(1, 3), 16) < 128 ? night : '#ffffff' };
  for (const [k, v] of Object.entries(vars)) document.body.style.setProperty(`--${k}`, v);
  $('meta[name=theme-color]').content = night;
  const img = new Image(); img.alt = ''; img.fetchPriority = 'high'; img.src = `assets/art/${s.file}.webp`;
  img.decode().catch(() => {}).then(() => { if (scene !== s.slug) return; const old = [...art.querySelectorAll('img')]; (old.at(-1) ?? art).insertAdjacentElement(old.length ? 'afterend' : 'afterbegin', img); setTimeout(() => old.forEach((q) => q.remove()), 900); });
  art.querySelectorAll('i').forEach((q) => q.remove());
  if ([0, 8, 11, 14, 15, 16].includes(s.id)) art.insertAdjacentHTML('beforeend', Array.from({ length: 12 }, (_, i) => `<i style="--x:${i % 2 ? 89 - i * 1.4 : 7 + i * 1.4}%;--time:${9 + i % 5}s;--offset:-${i * 2.2}s"></i>`).join(''));
}

function render() {
  const s = season(active()), { m } = selected, held = document.activeElement?.closest('#bar,#main,#source') ? document.activeElement.dataset.go : null; paint(s);
  root.lang = ne ? 'ne' : 'en'; document.title = `${w('Patro', 'पात्रो')} · ${month(active(), english)} ${year(active(), english)}`;
  $('#bar').innerHTML = `<div class="brand">${icon('logo')}Patro</div><nav>${btn('calendar', w('Calendar', 'पात्रो'), 'active')}${btn('guide', w('Festivals', 'चाडपर्व'))}${btn('learn:0', w('How it works', 'पात्रो बुझौँ'))}</nav><div class="tools">${switcher(english, 'system')}${btn('lang', w('नेपाली', 'English'), 'lang')}${btn('add', `${icon('plus')}<span>${w('Add event', 'कार्यक्रम')}</span>`, 'create', `aria-label="${w('Add event', 'कार्यक्रम')}"`)}</div>`;
  $('#main').innerHTML = journal() + stories();
  $('#source').innerHTML = `${btn(`gallery:${+english}`, `${icon('grid')}${w(s.name, s.nameNe)} · ${w('All months', 'सबै महिना')}`)}<span>${w('1 Jan 2026 – 13 Apr 2027', '१ जनवरी २०२६ – १३ अप्रिल २०२७')}</span><a target="_blank" rel="noopener" href="https://www.hamropatro.com/calendar/${m < 0 ? 2082 : 2083}/${(m + 12) % 12 + 1}">${w('Dates via Hamro Patro', 'स्रोत · हाम्रो पात्रो')}</a>`;
  if (held) document.querySelector(`#bar [data-go="${held}"],#main [data-go="${held}"],#source [data-go="${held}"]`)?.focus({ preventScroll: true });
  try { localStorage.setItem('patro-look', JSON.stringify({ ne, english })); } catch { /* no storage */ }
}

// ---- Pop-ups
function popup(head, html, kind = '') {
  modal.className = kind; modal.innerHTML = `<div class="mhead"><span class="brand">${icon('logo')}Patro</span>${round('close', w('Close', 'बन्द गर्नुहोस्'), 'close')}</div><h2>${head}</h2>${html}`;
  if (!modal.open) modal.showModal(); modal.scrollTop = 0;
}
function gallery(c) {
  popup(w('All months', 'सबै महिना'), `<div class="gallerybar">${switcher(c, 'gallery')}<b>${year(0, c)}</b></div><div class="tiles">${SEASONS.slice(c * 12, c * 12 + 12).map((s) => { const [night, light, base, fg, tone, tint] = s.colors; return btn(`pick:${s.id}`, `<img src="assets/art/small/${s.file}.webp" alt=""><strong>${w(s.en, s.ne)}</strong><span>${w(s.name, s.nameNe)}</span><div>${[night, light, tone, tint].map((k) => `<i style="background:${k}"></i>`).join('')}</div>`, 'tile', `style="background:${base};color:${fg}" aria-pressed="${s === season(active())}"`); }).join('')}</div>`);
}
function learn(k) {
  const { m, d } = selected, data = [
    [w('One day, two years', 'एक दिन, दुई वर्ष'), w('In Nepal, the new year begins in mid-April. On 1 Baisakh, the year changes even though January is still months away. That is why the gap between year numbers can be 56 or 57.', 'नेपालमा वैशाख १ मा नयाँ वर्ष सुरु हुन्छ। त्यसैले विक्रम संवत् र इस्वी संवत्का वर्षको फरक कहिले ५६ र कहिले ५७ हुन्छ।')],
    [w('The Sun sets the pace', 'सूर्य र महिना'), w('A solar month begins when the Sun enters a new sign in the sidereal zodiac. Each crossing takes a slightly different amount of time. A month in Bikram Sambat can last 29 to 32 days.', 'सूर्यले राशि परिवर्तन गर्दा नयाँ महिना सुरु हुन्छ। एक राशिबाट अर्को राशिमा पुग्ने समय बराबर हुँदैन। त्यसैले महिनामा २९ देखि ३२ दिन हुन्छन्।')],
    [w('Reading the Moon', 'चन्द्रमा र तिथि'), w('Each time the angle between the Moon and the Sun advances by 12°, a new tithi begins. Thirty tithis make a lunar month. Since these steps rarely line up with sunrise, the same tithi can appear on two dates or fall between them.', 'सूर्य र चन्द्रमाको कोणीय दूरीमा १२ डिग्री परिवर्तन हुँदा नयाँ तिथि सुरु हुन्छ। ३० तिथिको एक चन्द्रमास हुन्छ। तिथि र सूर्योदयको समय नमिल्दा कुनै तिथि दोहोरिन्छ वा छुट्छ।')],
  ];
  const ill = [`<b>${bs(m, d)} ${year(m)}</b><span>${ad(m, d, true)}</span>`, monthLengths().map((l, i) => `<div><b>${n(l)}</b><span>${month(i)}</span></div>`).join(''), `<div class="phase"><i></i><i></i><i></i><i></i><i></i></div><span>${bs(m, d)} · ${tithi(selected, ne)}</span>`][k];
  popup(data[k][0], `<div class="visual v${k}">${ill}</div><p>${data[k][1]}</p><div class="step">${data.map((_, i) => btn(`learn:${i}`, [w('Years', 'वर्ष'), w('Sun', 'सूर्य'), w('Moon', 'चन्द्रमा')][i], i === k ? 'create' : '')).join('')}</div>`);
}
function guide() {
  const months = [...new Set(events.map((f) => f.m))];
  popup(w('Festival stories', 'चाडपर्वका कथा'), tales() + months.map((j) => `<div class="kicker" id="f${j}">${month(j)} ${year(j)}</div>${events.filter((f) => f.m === j).map(line).join('')}`).join(''), 'wide');
}
function map(f) {
  const all = Object.keys(DISTRICTS), lit = districts(f.on, all), name = (s) => (ne ? SPOTS[s] ?? s.split(', ').map((q) => SPOTS[q] ?? q).join(', ') : s);
  return `<div class="map"><svg viewBox="0 0 727 424" role="img" aria-label="${w('Map of Nepal.', 'नेपालको नक्सा।')} ${esc(w(f.where, f.whereNe))}">${all.map((d) => `<path d="${DISTRICTS[d]}"${lit.includes(d) || f.also?.includes(d) ? ' class="lit"' : ''}/>`).join('')}</svg>${f.spots.map(([s, lon, lat, side]) => { const [x, y] = place(lon, lat); return `<span class="spot ${side ?? (x > 400 ? 'left' : '')}" aria-hidden="true" style="left:${(x / 7.27).toFixed(1)}%;top:${(y / 4.24).toFixed(1)}%"><i></i><b>${name(s)}</b></span>`; }).join('')}</div>`;
}
function festival(i) {
  const f = events[i], s = STORIES[f.story];
  popup(title(f), `<div class="banner"><img src="assets/festivals/${f.id}.webp" alt=""></div><h3>${bs(f.m, f.d)} · ${ad(f.m, f.d, true)}</h3><div class="sub">${tithi(at(f.m, f.d), ne)}</div><p>${w(f.text, f.textNe)}</p>
${s ? btn(`tale:${f.story}`, `<img src="assets/stories/${s.cover}-small.webp" alt=""><span><small>${w('3D film', 'थ्रीडी फिल्म')}</small><b>${w(`Step inside ${s.name[0]}`, `${s.name[1]}भित्र पस्नुहोस्`)}</b></span>${icon('next')}`, 'enter') : ''}
${f.who ? `<div class="kicker">${w('Who celebrates', 'कसले मनाउँछ')}</div><p>${w(f.who, f.whoNe)}</p><div class="kicker">${w('Where', 'कहाँ')}</div><p>${w(f.where, f.whereNe)}</p>${map(f)}` : ''}
<div class="step">${btn('guide', w('All festivals', 'सबै पर्व'))}${btn(`locate:${i}`, w('Show date', 'मिति हेर्नुहोस्'), 'create')}</div>`, 'story');
}
function add() {
  const { m, d, iso } = selected, note = notes[iso];
  popup(note ? w('Edit event', 'कार्यक्रम सच्याउनुहोस्') : w('Add an event', 'कार्यक्रम राख्नुहोस्'), `<p>${bs(m, d)} ${year(m)} · ${ad(m, d, true)}</p><form><input id="entry" required maxlength="60" autocomplete="off" aria-label="${w('Event name', 'कार्यक्रमको नाम')}" placeholder="${w('Event name', 'कार्यक्रमको नाम')}" value="${esc(note || '')}"><div class="step">${note ? btn('delete', w('Delete', 'हटाउनुहोस्')) : ''}<button type="submit" class="create">${w('Save event', 'राख्नुहोस्')}</button></div></form><p class="fine">${w('One event per day, stored in this browser.', 'यस ब्राउजरमा प्रति दिन एउटा कार्यक्रम।')}</p>`);
  modal.querySelector('form').onsubmit = (e) => { e.preventDefault(); const name = $('#entry').value.trim(); if (name) { notes[iso] = name; persist(); } };
  $('#entry').focus();
}
function persist() {
  try { localStorage.setItem('patro-events', JSON.stringify(notes)); } catch { modal.querySelector('.fine').textContent = w('This browser is not letting the page save. The event will be gone when you close it.', 'यो ब्राउजरले राख्न दिएन। पृष्ठ बन्द गरेपछि कार्यक्रम हराउँछ।'); render(); return; }
  modal.close(); render();
}

// ---- Stories open over the calendar and have their own address, so the back button closes them
let open = null;
async function enter(id) {
  modal.close(); if (open) return; open = id;
  const { play } = await import('./film.js');
  if (open !== id) return;
  play(id, { ne, dates: { bs, ad, year }, leave: (to) => { open = null; if (location.hash === `#${id}`) history.pushState(null, '', location.pathname + location.search); if (to === 'date') { [english, week] = [false, false]; selected = at(...STORIES[id].from); render(); window.scrollTo(0, 0); } else if (to) tell(to); } });
}
function tell(id) { if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`); enter(id); }

// ---- What each button does
const ACTIONS = {
  calendar: () => window.scrollTo({ top: 0, behavior: 'smooth' }), gallery: (i) => gallery(i), learn: (i) => learn(i), guide, add, close: () => modal.close(), fest: (i) => festival(i), tale: (_, id) => tell(id),
  pick: (i) => { english = i >= 12; week = false; selected = DAYS[Math.max(FIRST.x, group(i % 12)[0].x)]; modal.close(); render(); window.scrollTo({ top: 0 }); },
  system: (i) => { english = !!i; render(); }, lang: () => { ne = !ne; render(); }, month: () => { week = false; render(); }, week: () => { week = true; render(); },
  today: () => { selected = today() ?? selected; render(); }, prev: () => { selected = target(-1) ?? selected; render(); }, next: () => { selected = target(1) ?? selected; render(); },
  day: (i) => { const again = selected === DAYS[i]; selected = DAYS[i]; render(); $('.chosen')?.focus({ preventScroll: true }); const f = on(selected)[0]; if (f) festival(events.indexOf(f)); else if (again || notes[selected.iso]) add(); },
  locate: (i) => { const f = events[i]; week = false; selected = at(f.m, f.d); modal.close(); render(); window.scrollTo({ top: 0 }); $('.chosen')?.focus({ preventScroll: true }); },
  delete: () => { delete notes[selected.iso]; persist(); },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]'); if (b) { const [a, v] = b.dataset.go.split(':'); ACTIONS[a]?.(+v, v); return; }
  if (e.target === modal) { const r = modal.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close(); }
});
document.addEventListener('keydown', (e) => { // arrow keys walk through the days
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!step || !document.activeElement?.closest('.cells')) return;
  const to = DAYS[selected.x + step]; if (!to || to.x < FIRST.x) return; e.preventDefault(); selected = to; render(); $('.chosen')?.focus({ preventScroll: true });
});
function route() { // #poush, #july, #bs, #ad, #festivals, #dashain, #tihar, #holi
  const h = location.hash.slice(1).toLowerCase(); if (open && open !== h) { open = null; document.dispatchEvent(new Event('patro:leave')); } modal.close();
  const s = SEASONS.find((q) => q.slug === h || q.file === h);
  if (s) { english = s.id >= 12; week = false; if (s !== season(active())) selected = DAYS[Math.max(FIRST.x, group(s.id % 12)[0].x)]; }
  render(); if (h === 'bs' || h === 'ad') gallery(+(h === 'ad')); if (h === 'festivals') guide(); if (STORIES[h]) enter(h);
}
window.addEventListener('popstate', route); route();
