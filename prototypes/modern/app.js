import { draft, finder, fromNumber, keyOf, fromBS, monthLength, store, today, clamp, LOW, TOP, FESTIVALS, ofKey as toKey } from './core.js';
import { scenery } from './scenery.js';
import { planner } from './planner.js';
import { week } from './week.js';
const DESIGNS = { scenery, planner, week }, root = document.querySelector('#app'), t = today();
const app = { key: keyOf(t), n: t.n, open: null, go, month, close: () => go(null), find: () => finder((n) => go(n)), today() { app.n = today().n; app.key = keyOf(today()); app.open = null; put(); view.show(); } };
let name = 'scenery', view = null;
const hash = (n) => { const x = fromNumber(n); return `#${x.y}-${x.m}-${x.d}`; };
function put() { try { history.replaceState(null, '', app.open != null ? hash(app.open) : `#${name}`); } catch { /* a frame may refuse */ } }
// Open a day, or close it with null.
function go(n) { if (n != null) { app.n = n; app.key = keyOf(fromNumber(n)); } app.open = n; put(); view.show(); }
function month(step) { const k = clamp(app.key + step, LOW, TOP); if (k === app.key) return; app.key = k; app.open = null; const m = toKey(k), now = today(); app.n = keyOf(now) === k ? now.n : fromBS(m.y, m.m, 1).n; put(); view.show(step); }
function choose(to) { name = to; view?.leave?.(); root.replaceChildren(); root.className = to; document.documentElement.dataset.design = to; for (const b of document.querySelectorAll('#pick button')) b.ariaPressed = b.dataset.to === to; try { localStorage.setItem('patro-modern', to); } catch { /* starts on the first next time */ } view = DESIGNS[to](root, app); view.show(); put(); }
function read() { const h = decodeURIComponent(location.hash.slice(1)); if (DESIGNS[h]) { if (h !== name) choose(h); return; } const d = h.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), f = FESTIVALS.find((q) => q.id === h); if (d && +d[1] >= 2001 && +d[1] <= 2090 && +d[2] >= 1 && +d[2] <= 12 && +d[3] >= 1 && +d[3] <= monthLength(+d[1], +d[2])) go(fromBS(+d[1], +d[2], +d[3]).n); else if (f) go(fromBS(2083, f.m, f.d).n); }
for (const b of document.querySelectorAll('#pick button')) b.onclick = () => choose(b.dataset.to);
addEventListener('hashchange', read);
addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]') || e.target.matches('input,select') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' && app.open != null) { const n = app.open; app.close(); requestAnimationFrame(() => document.querySelector(`[data-n="${n}"]`)?.focus()); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); view.key ? view.key(e.key === 'ArrowRight' ? 1 : -1) : month(e.key === 'ArrowRight' ? 1 : -1); } });
let kept; try { kept = localStorage.getItem('patro-modern'); } catch { /* no storage */ }
const first = location.hash; choose(DESIGNS[first.slice(1)] ? first.slice(1) : DESIGNS[kept] ? kept : 'scenery'); if (first && !DESIGNS[first.slice(1)]) { history.replaceState(null, '', first); read(); }
store.watch(() => { if (!draft.value) view.show(0); });
document.documentElement.dataset.ready = '1'; window.patro = { app, choose, draft, get design() { return name; } };
