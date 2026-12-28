// The month on clear glass over a wide view of the hills. Turning the month moves you along the ridge into new light.
import { MONTHS, WEEKDAYS, I, btn, calm, coming, away, detail, digits, el, hue, icon, monthDays, nameOf, ofKey, span, swipe, LOW, TOP, bsText, fromNumber } from './core.js';
import { LIGHT, horizon } from './horizon.js';
export function scenery(root, app) {
  const stage = el('div', { className: 'stage', 'aria-hidden': 'true' }), title = el('header', { className: 'title' }), next = el('div', { className: 'soon' }), pane = el('section', { className: 'pane', 'aria-label': 'Calendar' });
  const bar = el('nav', { className: 'bar', 'aria-label': 'Calendar' }, btn('Today', app.today), btn('Find a date', app.find));
  root.append(stage, title, next, pane, bar); let shown = null, wasOpen = null;
  const canvas = el('canvas', {}); stage.append(canvas); const view = horizon(canvas);
  function picture() { const m = ofKey(app.key).m - 1; if (shown === app.key) return; shown = app.key; root.style.setProperty('--tint', LIGHT[m][4].match(/\w\w/g).map((q) => Math.round(parseInt(q, 16) * 0.78)).join()); view.set(m, (app.key - 24900) * 0.55); }
  function grid(step) {
    const list = monthDays(app.key), cells = [...Array(list[0].weekday)].map(() => el('i')); list.forEach((d) => { const f = d.list[0]; cells.push(btn(`${bsText(d)}, ${d.x.ad.getUTCDate()}${f ? `, ${f.en}` : ''}${d.own.length ? `, ${d.own[0].title}` : ''}`, () => app.go(d.n), { className: `d${d.now ? ' now' : ''}${d.weekday === 6 ? ' sat' : ''}${f ? ' fest' : ''}`, 'data-n': d.n, 'aria-current': d.now ? 'date' : null, title: f ? nameOf(f) : null }, el('b', { lang: 'ne' }, digits(d.d)), el('small', {}, d.x.ad.getUTCDate()), el('span', { className: 'marks' }, d.list.slice(0, 2).map((q) => el('em', { style: `background:${hue(q)}` })), !!d.own.length && el('em', { className: 'me' })))); });
    const body = el('div', { className: 'grid', style: `--rows:${Math.ceil(cells.length / 7)}` }, cells);
    pane.replaceChildren(el('div', { className: 'head' }, btn('Previous month', () => app.month(-1), { className: 'round', disabled: app.key <= LOW }, icon(I.left)), el('strong', {}, `${MONTHS.en[ofKey(app.key).m - 1]} ${ofKey(app.key).y}`), btn('Next month', () => app.month(1), { className: 'round', disabled: app.key >= TOP }, icon(I.right))), el('div', { className: 'names', 'aria-hidden': 'true' }, WEEKDAYS.map((w) => el('span', {}, w.slice(0, 3)))), body);
    if (step && !calm.matches) body.animate([{ transform: `translateX(${step * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.22,1,.28,1)' });
  }
  swipe(root, (s) => app.open == null && app.month(s));
  root.onpointermove = (e) => { if (e.pointerType !== 'touch') view.look(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); };
  return {
    leave() { root.onpointermove = null; view.stop(); },
    show(step = 0) {
      const { y, m } = ofKey(app.key); picture(); const open = app.open != null; root.classList.toggle('open', open);
      title.replaceChildren(el('h1', { lang: 'ne' }, open ? digits(fromNumber(app.open).d) : MONTHS.ne[m - 1]), el('p', {}, open ? `${MONTHS.en[m - 1]} ${y}` : span(app.key)));
      next.replaceChildren(...coming(3).map((c) => btn(`${c.name}, ${away(c.n)}`, () => app.go(c.n), {}, el('em', { style: `background:${c.color}` }), el('span', {}, el('b', {}, c.name), el('small', {}, `${away(c.n)}, ${bsText(fromNumber(c.n), false)}`)))));
      if (open) { const draw = () => { const w = el('div', { className: 'words scroll' }, detail(app.open, draw)); pane.replaceChildren(el('div', { className: 'head' }, btn('Back to the month', app.close, { className: 'round' }, icon(I.left)), el('strong', {}, `${MONTHS.en[m - 1]} ${y}`), el('span', { className: 'step' }, btn('Day before', () => app.go(app.open - 1), { className: 'round' }, icon(I.left, 18)), btn('Day after', () => app.go(app.open + 1), { className: 'round' }, icon(I.right, 18)))), w); return w; }; const w = draw(); if (wasOpen !== app.open) { if (!calm.matches) w.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.22,1,.28,1)' }); w.querySelector('h2').focus({ preventScroll: true }); } }
      else grid(step); wasOpen = app.open;
    },
  };
}
