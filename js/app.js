import { categories, byDate, getEvents, saveEvent, STORAGE_KEY } from './personal.js';
import { STORIES } from './stories.js';
// The calendar: header, month title, calendar page, side page and pop-ups. Everything is drawn from the state just below.
import { DAYS, FIRST, at, monthDays, monthLengths, tithi, today } from './dates.js';
import { EARLIER, FESTIVALS, SPANS } from './festivals.js';
import { SEASONS } from './seasons.js';
import { explain } from './explain.js';
const page = document.body.dataset.page || 'calendar';
import { DISTRICTS, SPOTS, at as place, districts } from './map.js';

const $ = (s) => document.querySelector(s), modal = $('#modal'), root = document.documentElement;
let ne = false, english = false, week = false, selected = today() ?? at(8, 13);
try { const s = JSON.parse(localStorage.getItem('sambat-look') ?? localStorage.getItem('patro-look')); if (s) { ne = !!s.ne; english = !!s.english; } } catch { /* first visit, or no storage */ }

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
let plans = [], storageError = false;
function loadPlans() {
  try { plans = getEvents(); storageError = false; }
  catch { storageError = true; }
}
const plansOn = day => plans.filter(item => item.date === day.iso);
if (page === 'calendar') {
  loadPlans();
  window.addEventListener('storage', event => {
    if (event.key && event.key !== STORAGE_KEY) return;
    loadPlans();
    render();
    if (modal.open && modal.classList.contains('agenda')) agenda();
  });
}

// ---- Small parts
const ICONS = {
  sun:'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0',
  moon:'M19 17A10 10 0 0 1 8 4a9 9 0 1 0 11 13Z',
  lamp:'M2 13h20Q12 30 2 13ZM12 2Q5 11 12 11Q19 11 12 2Z',
  mountain:'M1 19 9 5l4 7 3-5 7 12Z',
  prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M5 12h14M12 5v14', close: 'M6 6l12 12M6 18L18 6',
  star: 'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
  flower: 'M12 20Q2 20 2 10q10 2 10 10Zm0 0q10 0 10-10-10 2-10 10ZM8 12q0-6 4-10 4 4 4 10',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  logo: 'M2 16a10 10 0 0 1 20 0M5.5 16a6.5 6.5 0 0 1 13 0M9 16a3 3 0 0 1 6 0M2 19h20',
};
const icon = (id) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${id === 'logo' ? 1.9 : 1.55}" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[id]}"/></svg>`;
const btn = (go, label, cl = '', attr = '') => `<button type="button" class="${cl}" data-go="${go}" ${attr}>${label}</button>`;
const round = (go, label, ico, off = false) => btn(go, icon(ico), 'circle', `aria-label="${label}" ${off ? 'disabled' : ''}`);
const thumb = f => `<img class="thumb" src="assets/festivals/small/${f.id}.webp" loading="lazy" alt="">`;
const links = () => [['calendar','./',w('Calendar','पात्रो')],['festivals','festivals.html',w('Festivals','चाडपर्व')],['learn','how-it-works.html',w('How it works','पात्रो बुझौँ')]].map(([id,url,label])=>`<a href="${url}" ${page===id?'aria-current="page"':''}>${label}</a>`).join('');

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
  const main = n(english ? v.g : v.d), list = on(v), f = list[0], items = plansOn(v), note = items[0]?.title, label = `${dates(v).join(', ')}, ${tithi(v, ne)}`;
  if (!week && (english ? v.a : v.m) !== active()) return btn(`day:${i}`, main, 'other', `aria-label="${label}"`);
  const text = [...list.map(title), ...items.map(item => item.title)].join(', '), span = spans.find(([a, b]) => i >= a && i <= b), now = v === today();
  const cl = ['day', v === selected && 'chosen', now && 'todaymark', f && 'fest', !f && note && 'personal', span && 'span', span && (i === span[0] || v.dow === 0) && 'from', span && (i === span[1] || v.dow === 6) && 'to'].filter(Boolean).join(' ');
  return btn(`day:${i}`, `${f ? `<span class="pic"><img src="assets/festivals/small/${f.id}.webp" alt=""></span>` : ''}<span class="pair"><strong>${main}</strong><small>${n(english ? v.d : v.g)}</small></span>${f ? `<span class="tag"><span>${title(f)}</span></span>` : note ? `<span class="tag">${icon('star')}<span>${esc(note)}</span>${items.length > 1 ? '<b>+' + n(items.length - 1) + '</b>' : ''}</span>` : v.t % 15 === 0 ? `<span class="lune">${disc(v)}</span>` : ''}${f && note ? `<span class="mine">${icon('star')}</span>` : ''}`,
    cl, `aria-pressed="${v === selected}" aria-label="${label}${text ? `. ${esc(text)}` : ''}"`);
}
function cells() {
  const start = week ? selected : group()[0], base = start.x - start.dow, length = week ? 7 : 7 * Math.ceil((group().length + start.dow) / 7);
  return `<section class="calendar"><div class="week">${w('Sun Mon Tue Wed Thu Fri Sat', 'आइत सोम मंगल बुध बिही शुक्र शनि').split(' ').map((d) => `<div>${d}</div>`).join('')}</div><div class="cells">${Array.from({ length }, (_, i) => cell(base + i)).join('')}</div></section>`;
}
const line = (f) => btn(`fest:${events.indexOf(f)}`, `${thumb(f)}<span><b>${title(f)}</b><small>${bs(f.m, f.d)} · ${ad(f.m, f.d)}</small></span>${icon('next')}`, 'event');
const switcher = (c, go) => `<div class="segments">${['BS', 'AD'].map((v, i) => btn(`${go}:${i}`, w(v, i ? 'ई.सं.' : 'वि.सं.'), '', `aria-pressed="${i === +c}"`)).join('')}</div>`;
const weekList = () => `<div class="weeklist">${DAYS.slice(Math.max(FIRST.x, selected.x - selected.dow), selected.x - selected.dow + 7).map((v) => btn(`day:${v.x}`, `<b>${dates(v)[0]}</b><span>${tithi(v, ne)}</span><span>${[...on(v).map(title), ...plansOn(v).map(item => esc(item.title))].filter(Boolean).join(', ')}</span>`, v === selected ? 'picked' : '')).join('')}</div>`;

function journal() {
  const { m, d, dow, x } = selected, list = on(selected), k = active(), upcoming = list.length ? list : events.filter((f) => at(f.m, f.d).x > x).slice(0, 1);
  const modes = `<div class="modes">${btn('month', w('Month', 'महिना'), '', `aria-pressed="${!week}"`)}${btn('week', w('Week', 'हप्ता'), '', `aria-pressed="${week}"`)}${btn(`gallery:${+english}`, w('Year', 'वर्ष'))}</div>`;
  const pager = `<div class="pager">${round('prev', week ? w('Previous week', 'अघिल्लो हप्ता') : w('Previous month', 'अघिल्लो महिना'), 'prev', !target(-1))}${btn('today', w('Today', 'आज'), 'today', today() ? '' : 'disabled')}${round('next', week ? w('Next week', 'अर्को हप्ता') : w('Next month', 'अर्को महिना'), 'next', !target(1))}</div>`;
  return `<div class="spring"><div class="season">${english ? w('Gregorian', 'इस्वी संवत्') : w('Bikram Sambat', 'विक्रम संवत्')}</div><h1>${btn(`gallery:${+english}`, `${month(k, english)} <em>${year(k, english)}</em>`)}</h1><div class="range">${range()}</div></div>
<div class="journal"><div class="page"><div class="journalbar">${modes}${pager}</div>${cells()}${week ? weekList() : ''}</div>
<aside><div class="selection" aria-live="polite"><div class="kicker">${selected === today() ? w('Today', 'आज') : w('Selected day', 'छानिएको दिन')}<span></span>${weekdays()[dow]}</div><h2>${dates(selected)[0]}</h2><p>${dates(selected)[1]}</p></div>
${btn('learn:2', `${disc(at(m, d))}<span><small>${w('Tithi', 'तिथि')}</small>${tithi(selected, ne)}</span>`, 'lunarstrip')}
${planner(selected)}
<div class="festival-preview">${upcoming.length ? `<div class="kicker">${list.length ? w('On this day', 'यस दिन') : w('Next festival', 'आउँदो पर्व')}</div>${upcoming.map(line).join('')}` : ''}
</div></aside></div>`;
}

let scene, pendingPrint;
async function showPrint(art, s) {
  const image = new Image();
  pendingPrint = image;
  image.alt = '';
  image.fetchPriority = 'high';
  image.style.objectPosition = `${s.focus}% center`;
  image.src = `assets/months/${s.slug}.webp`;
  try {
    await image.decode();
  } catch {
    // Keep the visible print on a failed request and allow a later retry.
    if (pendingPrint === image) scene = null;
    return;
  }
  if (pendingPrint !== image) return;
  art.append(image);
  if (!image.previousElementSibling) return;
  // Animate only this layer. Earlier fades may finish while another one starts.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await image.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 360, easing: 'ease-in-out'
    }).finished.catch(() => {});
  }
  while (image.previousElementSibling) image.previousElementSibling.remove();
}

const features = [
  ['indra-jatra','procession'],
  ['vijaya-dashami','jamara'],
  ['laxmi-puja','lamps'],
];
function directory() {
  const cards = features.map(([id,file])=>{
    const f = FESTIVALS.find(f => f.id === id), story = STORIES[f.story];
    const label = story ? w(...story.name) : title(f);
    const date = story ? festivalRange(story) : `${bs(f.m,f.d)} · ${ad(f.m,f.d)}`;
    return btn(`${story ? 'overview' : 'fest'}:${events.indexOf(f)}`, `<img src="assets/photos/${file}.webp" alt=""><span><small>${date}</small><b>${label}</b></span>${icon('next')}`, 'feature');
  }).join('');
  return `<header class="intro"><div class="season">${w('Nepal · 2083 BS','नेपाल · २०८३ साल')}</div><h1>${w('Festivals','चाडपर्व')}</h1><p>${w('Discover how Nepal celebrates, from the first day of Baisakh to the last days of Chaitra.','वैशाखदेखि चैतसम्म नेपालमा मनाइने पर्व र तिनका परम्परा बुझौँ।')}</p></header>
    <div class="features">${cards}</div><section class="paper"><div class="directory"><h2>${w('The festival calendar','चाडपर्वको पात्रो')}</h2>
    <input type="search" id="search" placeholder="${w('Search festivals','पर्व खोज्नुहोस्')}" aria-label="${w('Search festivals','पर्व खोज्नुहोस्')}"></div>
    <div id="results"></div></section>`;
}
function filter(){
 const q=$('#search').value.trim().toLowerCase();
 const list=events.filter(f=>f.m>=0 && [f.en,f.ne,SEASONS[f.m].en,SEASONS[f.m].ne, f.story||'', ...(STORIES[f.story]?.name || [])].some(v=>v.toLowerCase().includes(q)));
 $('#results').innerHTML=[...new Set(list.map(f=>f.m))].map(m=>`<section class="monthrow"><h3>${month(m)}</h3><div>${list.filter(f=>f.m===m).map(line).join('')}</div></section>`).join('')||w('No matches. Try a month or festival name.','मिल्दो पर्व भेटिएन। महिना वा पर्वको नाम खोज्नुहोस्।');
}
function paint(s) {
  const art = $('#art'); if (scene === s.slug) return; scene = s.slug;
  const [night, light, base, fg, tone, tint] = s.colors, vars = { night, light, base, fg, tone, tint, btnInk: parseInt(base.slice(1, 3), 16) < 128 ? night : '#ffffff' };
  for (const [k, v] of Object.entries(vars)) document.body.style.setProperty(`--${k}`, v);
  $('meta[name=theme-color]').content = night;
  modal.toggleAttribute('data-dark', vars.btnInk === night);
  if (page !== 'calendar') {
    art.innerHTML = `<img src="assets/photos/${page === 'festivals' ? 'jatra' : 'annapurna'}.webp" alt="" fetchpriority="high">`;
    return;
  }
  showPrint(art, s);
}

function render() {
  const s = page==="festivals"?SEASONS[6]:page==="learn"?SEASONS[4]:season(active()), { m } = selected, held = document.activeElement?.closest('#bar,#main,#source') ? document.activeElement.dataset.go : null; paint(s);
  root.lang = ne ? 'ne' : 'en'; document.title = `${w('Sambat', 'संवत्')} · ${month(active(), english)} ${year(active(), english)}`;
  $('#bar').innerHTML = `<div class="brand">${icon('logo')}Sambat</div><nav>${links()}</nav><div class="tools">${switcher(english, 'system')}${btn('lang', w('नेपाली', 'English'), 'lang')}${btn('add', `${icon('plus')}<span>${w('Add event', 'कार्यक्रम')}</span>`, 'create', `aria-label="${w('Add event', 'कार्यक्रम')}"`)}</div>`;
  if(page!=='calendar') document.title='Sambat · '+$('nav [aria-current]').textContent;
  $('#main').innerHTML = page==='calendar' ? journal() : page==='festivals' ? directory() : explain({w,n,month,monthLengths,disc,at,bs,ad});
  if(page==='learn'){
    const field=$('#convert'), result=$('#converted');
    const convert=()=>{
      const day=DAYS.find(v=>v.iso===field.value && v.x>=FIRST.x);
      result.textContent=day ? bs(day.m,day.d,true)+' · '+tithi(day,ne) : w('Choose a date in range','उपलब्ध मिति छान्नुहोस्');
    };
    field.oninput=convert; convert();
  }
  if(page==='festivals'){ $('#search').value=new URLSearchParams(location.search).get('q')||''; $('#search').oninput=filter; filter(); }
  $('#source').innerHTML = `${btn(`gallery:${+english}`, `${icon('grid')}${w('All months', 'सबै महिना')}`)}<span>${w('1 Jan 2026 – 13 Apr 2027', '१ जनवरी २०२६ – १३ अप्रिल २०२७')}</span><a target="_blank" rel="noopener" href="https://www.hamropatro.com/calendar/${m < 0 ? 2082 : 2083}/${(m + 12) % 12 + 1}">${w('Dates via Hamro Patro', 'स्रोत · हाम्रो पात्रो')}</a>`;
  $('#source').insertAdjacentHTML('beforeend',`<a href="credits.html">${w('Art credits','चित्र स्रोत')}</a>`);
  if (held) document.querySelector(`#bar [data-go="${held}"],#main [data-go="${held}"],#source [data-go="${held}"]`)?.focus({ preventScroll: true });
  try { localStorage.setItem('sambat-look', JSON.stringify({ ne, english })); } catch { /* no storage */ }
}

// ---- Pop-ups
function panorama(s) {
  return `<img class="panorama" src="assets/months/small/${s.slug}.webp" alt="" style="object-position:${s.focus}% center">`;
}
function popup(head, html, kind = '', tools = '') {
  modal.setAttribute('aria-label', head);
  modal.className = kind;
  modal.innerHTML = `<header class="mhead"><h2>${head}</h2>${tools}${round('close', w('Close', 'बन्द गर्नुहोस्'), 'close')}</header>
    <div class="panel-content">${html}</div>`;
  if (!modal.open) modal.showModal(); modal.scrollTop = 0;
}
function gallery(c) {
  const tiles = SEASONS.slice(c * 12, c * 12 + 12).map(s => {
    const [, , base, fg] = s.colors;
    const cover = `<img src="assets/months/small/${s.slug}.webp" alt="" loading="lazy" style="object-position:${s.focus}% center">`;
    return btn(`pick:${s.id}`, `${cover}<strong>${w(s.en, s.ne)}</strong><span>${w(s.name, s.nameNe)}</span>`,
      'tile', `style="background:${base};color:${fg}" aria-pressed="${s === season(active())}"`);
  });
  popup(w('All months', 'सबै महिना'), `<div class="tiles">${tiles.join('')}</div>`, 'gallery',
    `<div class="gallerybar"><b>${year(0, c)}</b>${switcher(c, 'gallery')}</div>`);
  modal.querySelector('.gallerybar [aria-pressed=true]').focus({ preventScroll: true });
}
function map(f) {
  const all = Object.keys(DISTRICTS), lit = districts(f.on, all), name = (s) => (ne ? SPOTS[s] ?? s.split(', ').map((q) => SPOTS[q] ?? q).join(', ') : s);
  return `<div class="map"><svg viewBox="0 0 727 424" role="img" aria-label="${w('Map of Nepal.', 'नेपालको नक्सा।')} ${esc(w(f.where, f.whereNe))}">${all.map((d) => `<path d="${DISTRICTS[d]}"${lit.includes(d) || f.also?.includes(d) ? ' class="lit"' : ''}/>`).join('')}</svg>${f.spots.map(([s, lon, lat, side]) => { const [x, y] = place(lon, lat); return `<span class="spot ${side ?? (x > 400 ? 'left' : '')}" aria-hidden="true" style="left:${(x / 7.27).toFixed(1)}%;top:${(y / 4.24).toFixed(1)}%"><i></i><b>${name(s)}</b></span>`; }).join('')}</div>`;
}
const festivalRange = story => `${bs(...story.from)} – ${bs(...story.to)} · ${ad(...story.from)} – ${ad(...story.to)}`;
function festival(i, overview = false) {
  const f = events[i], story=STORIES[f.story];
  const chapters=story ? `<details class="chapters"><summary>${w('The story of '+story.name[0],story.name[1]+'को कथा')}</summary>${story.chapters.map(c=>`<h3>${w(...c.tag)}</h3><p>${w(...c.text)}</p>`).join('')}</details>` : '';
  const print = panorama(season(f.m, false));
  const scope = ['dashain','tihar'].includes(f.story) ? `<div class="kicker">${w('Celebrated across Nepal', 'नेपालभर मनाइने पर्व')}</div>` : '';
  if (overview) {
    const days = FESTIVALS.filter(day => day.story === f.story);
    popup(w(...story.name), `${print}${scope}<h3>${festivalRange(story)}</h3><p>${w(...story.line)}</p>
      ${chapters}<p>${w(f.where, f.whereNe)}</p>${map(f)}
      <div class="kicker">${w('Festival days','पर्वका दिनहरू')}</div>${days.map(line).join('')}`, 'story');
    return;
  }
  popup(title(f), `${print}${scope}<h3>${bs(f.m, f.d)} · ${ad(f.m, f.d, true)}</h3><div class="sub">${tithi(at(f.m, f.d), ne)}</div><p>${w(f.text, f.textNe)}</p>
${chapters}
${f.who ? `<div class="kicker">${w('Who celebrates', 'कसले मनाउँछ')}</div><p>${w(f.who, f.whoNe)}</p><div class="kicker">${w('Where', 'कहाँ')}</div><p>${w(f.where, f.whereNe)}</p>${map(f)}` : ''}
<div class="step">${btn('guide', w('All festivals', 'सबै पर्व'))}${btn(`locate:${i}`, w('Show date', 'मिति हेर्नुहोस्'), 'create')}</div>`, 'story');
}
// Personal plans are separate from the published festival list.
const timeLabel = item => item.time ? n(item.time) : w('All day', 'दिनभर');
const dayLabel = day => [bs(day.m, day.d, true), ad(day.m, day.d, true)].join(' · ');
const categoryName = item => w(...categories[item.category]);
const localOnly = () => w('Saved in this browser only. Clearing site data removes your events.', 'यही ब्राउजरमा मात्र राखिन्छ। साइटको डेटा हटाउँदा कार्यक्रम पनि मेटिन्छन्।');
const unavailable = () => w('Cannot access saved events. Check browser storage settings.', 'कार्यक्रम खोल्न सकिएन। ब्राउजरको भण्डारण सेटिङ जाँच्नुहोस्।');

function planRow(item, withDate = false) {
  const day = byDate.get(item.date);
  return btn('edit:' + item.id, `<i class="dot ${item.category}"></i>
    <span><strong>${esc(item.title)}</strong>
    <small>${withDate ? dayLabel(day) + ' · ' : ''}${timeLabel(item)} · ${categoryName(item)}</small></span>${icon('next')}`, 'plan-row');
}

function planner(day) {
  const items = plansOn(day);
  const next = plans.find(item => item.date > day.iso);
  return `<section class="planner">
    <div class="plan-heading"><h3>${w('My day', 'मेरो दिन')}</h3>
      ${btn('agenda', w('All events', 'सबै कार्यक्रम') + icon('next'))}</div>
    ${storageError ? `<p role="alert">${unavailable()}</p>` : items.length ?
      `<div class="day-plans">${items.map(item => planRow(item)).join('')}</div>` :
      `<p>${w('No plans for this day.', 'यस दिन कुनै कार्यक्रम छैन।')}</p>`}
    ${btn('add', icon('plus') + w('Add event', 'कार्यक्रम थप्नुहोस्'), 'create')}
    ${!items.length && next ? `<div class="up-next">${w('Next up', 'आगामी कार्यक्रम')}${planRow(next, true)}</div>` : ''}
  </section>`;
}

function agenda() {
  popup(w('My events', 'मेरा कार्यक्रम'), `<div class="find-plans">
    <input type="search" id="find-plan" placeholder="${w('Search events', 'कार्यक्रम खोज्नुहोस्')}" aria-label="${w('Search events', 'कार्यक्रम खोज्नुहोस्')}">
    ${btn('add', icon('plus') + w('Add', 'थप्नुहोस्'), 'create')}</div>
    <div id="agenda-list"></div><p class="fine">${localOnly()}</p>`, 'agenda');
  const input = $('#find-plan');
  function update() {
    const query = input.value.trim().toLowerCase();
    const matches = plans.filter(item => [item.title, item.notes, categoryName(item), dayLabel(byDate.get(item.date)), item.date].join(' ').toLowerCase().includes(query));
    const split = today()?.iso ?? selected.iso;
    const section = (heading, rows) => rows.length ? `<h3 class="kicker">${heading}</h3>${rows.map(item => planRow(item, true)).join('')}` : '';
    $('#agenda-list').innerHTML = storageError ? unavailable() : matches.length ?
      section(w('Upcoming', 'आगामी'), matches.filter(item => item.date >= split)) +
      section(w('Past', 'बितेका'), matches.filter(item => item.date < split).reverse()) :
      `<div class="empty-plans">${query ? '' : panorama(season(active()))}<p>${query ? w('No matching events.', 'मिल्दो कार्यक्रम छैन।') : w('Your events will appear here.', 'तपाईंका कार्यक्रम यहाँ देखिनेछन्।')}</p></div>`;
  }
  input.oninput = update;
  update();
}

function editEvent(item) {
  const day = item ? byDate.get(item.date) : selected;
  const options = Object.entries(categories).map(([key, label]) =>
    `<option value="${key}" ${item?.category === key ? 'selected' : ''}>${w(...label)}</option>`).join('');
  popup(item ? w('Edit event', 'कार्यक्रम सच्याउनुहोस्') : w('Add event', 'कार्यक्रम थप्नुहोस्'), `
    <form class="editor">
      <label>${w('Event name', 'कार्यक्रमको नाम')}<input id="entry" required maxlength="100" autocomplete="off" value="${esc(item?.title ?? '')}"></label>
      <label>${w('Date (AD)', 'मिति (ई.सं.)')}<input id="plan-date" type="date" min="${FIRST.iso}" max="${DAYS.at(-1).iso}" required value="${day.iso}"></label>
      <output for="plan-date" id="plan-bs"></output>
      <label>${w('Time (optional)', 'समय (ऐच्छिक)')}<input type="time" id="plan-time" value="${item?.time ?? ''}"></label>
      <label>${w('Category', 'प्रकार')}<select id="plan-kind">${options}</select></label>
      <label>${w('Notes', 'टिपोट')}<textarea id="plan-notes" rows="2" maxlength="1200">${esc(item?.notes ?? '')}</textarea></label>
      <div class="step">${item ? btn('remove', w('Delete', 'हटाउनुहोस्')) : btn('close', w('Cancel', 'रद्द गर्नुहोस्'))}
        <button class="create" type="submit">${w('Save event', 'राख्नुहोस्')}</button></div>
    </form><p class="fine" role="status">${storageError ? unavailable() : localOnly()}</p>`, 'plan-dialog');
  const date = $('#plan-date'), entry = $('#entry');
  const preview = () => {
    const chosen = byDate.get(date.value);
    $('#plan-bs').textContent = chosen ? bs(chosen.m, chosen.d, true) + w(' BS', ' वि.सं.') : '';
  };
  date.oninput = preview;
  preview();
  function commit(changes) {
    const status = modal.querySelector('.fine');
    try {
      if (!saveEvent(item, changes)) {
        status.textContent = w('This event changed in another tab. Reopen it to continue.', 'अर्को ट्याबमा कार्यक्रम फेरियो। फेरि खोल्नुहोस्।');
        return;
      }
    } catch {
      status.textContent = w('Changes could not be saved. Check browser storage or free up space.', 'परिवर्तन राख्न सकिएन। ब्राउजरको भण्डारण जाँच्नुहोस्।');
      return;
    }
    loadPlans();
    selected = changes ? byDate.get(changes.date) : day;
    modal.close();
    render();
    $('.chosen')?.focus({ preventScroll: true });
  }
  if (item) modal.querySelector('[data-go="remove"]').onclick = () => {
    const actions = modal.querySelector('.editor .step');
    const prompt = document.createElement('div');
    prompt.className = 'step confirm-delete';
    prompt.innerHTML = `<strong>${w('Delete this event?', 'यो कार्यक्रम हटाउने हो?')}</strong>
      <button type="button">${w('Cancel', 'रद्द गर्नुहोस्')}</button>
      <button type="button" class="create">${w('Delete', 'हटाउनुहोस्')}</button>`;
    actions.replaceWith(prompt);
    const [cancel, remove] = prompt.querySelectorAll('button');
    cancel.onclick = () => {
      prompt.replaceWith(actions);
      actions.querySelector('button').focus();
    };
    remove.onclick = () => commit(null);
    cancel.focus();
  };
  entry.oninput = () => entry.setCustomValidity('');
  modal.querySelector('form').onsubmit = e => {
    e.preventDefault();
    if (modal.querySelector('.confirm-delete')) return;
    if (!entry.value.trim()) {
      entry.setCustomValidity(w('Enter an event name.', 'कार्यक्रमको नाम लेख्नुहोस्।'));
      entry.reportValidity();
      return;
    }
    if (byDate.has(date.value)) commit({
      title: entry.value.trim(), date: date.value, time: $('#plan-time').value,
      category: $('#plan-kind').value, notes: $('#plan-notes').value.trim(),
    });
  };
  entry.focus({ preventScroll: true });
}

// ---- What each button does
const ACTIONS = {
  gallery: (i) => gallery(i), learn: i => location.assign('how-it-works.html'+(i===2?'#moon':'')), guide:()=>{modal.close(); if(page!=='festivals')location.assign('festivals.html');},
  add: () => editEvent(), agenda, edit: id => editEvent(plans.find(item => item.id === id)),
  close: () => modal.close(), fest: (i) => festival(i), overview: (i) => festival(i, true),
  pick: (i) => { english = i >= 12; week = false; selected = DAYS[Math.max(FIRST.x, group(i % 12)[0].x)]; modal.close(); render(); window.scrollTo({ top: 0 }); },
  system: (i) => { english = !!i; render(); }, lang: () => { ne = !ne; render(); }, month: () => { week = false; render(); }, week: () => { week = true; render(); },
  today: () => { selected = today() ?? selected; render(); }, prev: () => { selected = target(-1) ?? selected; render(); }, next: () => { selected = target(1) ?? selected; render(); },
  day: (i) => { const again = selected === DAYS[i]; selected = DAYS[i]; render(); $('.chosen')?.focus({ preventScroll: true }); const f = on(selected)[0]; if (f) festival(events.indexOf(f)); else if (plansOn(selected).length) $('.planner').scrollIntoView({ block: 'nearest' }); else if (again) editEvent(); },
  locate: (i) => { const f = events[i]; if(page!=="calendar"){location.assign("./#date-"+at(f.m,f.d).iso);return;} week = false; selected = at(f.m, f.d); modal.close(); render(); window.scrollTo({ top: 0 }); $('.chosen')?.focus({ preventScroll: true }); },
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
  const h = location.hash.slice(1).toLowerCase(); modal.close();
  if(page!=='calendar'){render();if(h==='moon')$('#moon')?.scrollIntoView();return;}
  if(['festivals','dashain','tihar','holi'].includes(h)){location.replace('festivals.html'+(h==='festivals'?'':'?q='+h));return;}
  const day=DAYS.find(d=>'date-'+d.iso===h);
  if(day && day.x>=FIRST.x){selected=day;week=false;}
  if(h==='guide'){location.replace('how-it-works.html');return;}
  const s = SEASONS.find((q) => q.slug === h || q.file === h);
  if (s) { english = s.id >= 12; week = false; if (s !== season(active())) selected = DAYS[Math.max(FIRST.x, group(s.id % 12)[0].x)]; }
  render(); if (h === 'bs' || h === 'ad') gallery(+(h === 'ad'));
}
window.addEventListener('popstate', route); route();
