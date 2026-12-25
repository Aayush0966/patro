// Patro festival films — the film engine.
// Recovered from the Claude Code session "Patro landing page hero design"
// (https://claude.ai/code/cse_01W84Q5YLNgKUp85isvuV2Ht), 2026-12-28.
// This file existed only in the Claude cloud working directory (uncommitted).
// Plays a festival film: directed shots with real 3D objects. The film moves
// by itself, and stops when the viewer does something.
// A film is { sets, shots }. A set builds one scene. A shot is
// { set, dur, say, tag, cam, to, run(set, p), do, drag }.
// Import the play function, and a film opens in a full-screen dialog.
// The viewer is free to look around while it plays.
//
// NOTE: this engine imports the festival scripts from ./films/${id}.js
// (each must export { sets, shots }) and the set builders from
// ./sets/${name}.js. Those were NEVER written in the session — they do not
// exist yet. See RECOVERY.md for what is still missing.
import * as T from './vendor/three.js';
import { clamp, ease, ready } from './props.js';
import { STORIES } from './stories.js';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.pow(0.001, dt * k));
const glyph = (d, fill) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="${d}"/></svg>`;
const ICON = { play: glyph('M8 5.5v13l11-6.5z', 1), pause: glyph('M7 5h3.6v14H7zM13.4 5H17v14h-3.6z', 1), close: glyph('M6 6l12 12M18 6L6 18'), sound: glyph('M4 9v6h4l5 4V5L8 9H4zM16 8a5 5 0 010 8M18.5 5.5a9 9 0 010 13') };
// ---- Sound, made on the spot: a singing bowl, a drum, a soft drone. Off until the viewer asks for it. ----
function sounds() {
  let c, out, drone; const on = () => { if (c) return; c = new AudioContext(); out = c.createGain(); out.gain.value = 0; out.connect(c.destination); drone = c.createOscillator(); drone.frequency.value = 55; drone.type = 'sine'; drone.connect(out); drone.start(); };
  const ring = (f, v = 0.16, len = 4.5) => { if (!c || !api.live) return; const t = c.currentTime; for (const [m, g, l] of [[1, 0.5, len], [2.76, 0.25, len * 0.6], [5.4, 0.12, len * 0.3]]) { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f * m; o.type = 'sine'; a.gain.setValueAtTime(v * g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(a).connect(out); o.start(t); o.stop(t + l); } };
  const drum = (v = 0.5) => { if (!c || !api.live) return; const t = c.currentTime, o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.15); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(a).connect(out); o.start(t); o.stop(t + 0.4); };
  const api = { live: false, toggle() { on(); c.resume(); api.live = !api.live; out.gain.linearRampToValueAtTime(api.live ? 0.5 : 0, c.currentTime + 0.5); } };
  return { ring, drum, ...api };
}
// ---- Light for a set: one warm key with shadows, a cool fill, a rim from behind ----
export function lights(scene, { key = '#ffdcae', power = 3, at = [4, 7, 5], look = [0, 0.6, 0], fill = '#8a9cff', fillPower = 0.8, rim = '#ffdcae', rimPower = 1.2 } = {}) {
  const k = new T.DirectionalLight(key, power); k.position.set(...at); k.target.position.set(...look); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.camera.left = k.shadow.camera.bottom = -8; k.shadow.camera.right = k.shadow.camera.top = 8; k.shadow.camera.far = 30; scene.add(k, k.target);
  const f = new T.DirectionalLight(fill, fillPower); f.position.set(-5, 3, 4); scene.add(f);
  const r = new T.DirectionalLight(rim, rimPower); r.position.set(0, 4, -6); scene.add(r);
}
export function play(id, { ne, dates, leave }) {
  const story = STORIES[id], w = (t) => t[+ne], say = (en, np) => (ne ? np : en), num = (x) => (ne ? String(x).replace(/[0-9]/g, (d) => '०१२३४५६७८९'[d]) : String(x));
  const box = document.createElement('dialog'); box.className = 'film'; box.setAttribute('aria-label', w(story.name));
  box.innerHTML = `<canvas aria-hidden="true"></canvas><div class="veil" aria-hidden="true"></div><div class="topline"><b>Patro</b><span>${w(story.name)}</span><button type="button" class="circle" data-t="close" aria-label="${say('Close', 'बन्द गर्नुहोस्')}">${ICON.close}</button></div>
  <div class="title on"><small>${say('A short film', 'छोटो फिल्म')}</small><h1>${w(story.name)}</h1><p>${w(story.line)}</p><button type="button" data-t="begin">${say('Watch the film', 'फिल्म हेर्नुहोस्')}</button></div>
  <div class="caption" aria-live="polite"><div class="kicker"></div><p></p><div class="note"></div></div>
  <div class="player"><button type="button" class="circle" data-t="play" aria-label="${say('Play or pause', 'रोक्नुहोस् वा चलाउनुहोस्')}"></button><div class="reel"></div><button type="button" class="circle" data-t="sound" aria-label="${say('Sound on or off', 'आवाज')}">${ICON.sound}</button></div>
  <div class="finish"><h2>${say(`${story.name[0]} in 2083`, `२०८३ को ${story.name[1]}`)}</h2><p>${bs(...story.from)} – ${bs(...story.to)}</p><p>${say('The festival is in the calendar. Open it there, or watch another film.', 'यो चाड पात्रोमा छ। त्यहीँ खोल्नुहोस्, वा अर्को फिल्म हेर्नुहोस्।')}</p><button type="button" data-t="open">${say('Open in the calendar', 'पात्रोमा खोल्नुहोस्')}</button><button type="button" data-t="again">${say('Watch again', 'फेरि हेर्नुहोस्')}</button></div>
  <div class="hint"></div>`;
  document.body.append(box); box.showModal(); document.documentElement.classList.add('intale');
  const $ = (s) => box.querySelector(s), canvas = $('canvas'), cap = $('.caption'), hint = $('.hint'), spots = $('.reel'), playBtn = $('[data-t=play]');
  let gone = false, raf = 0, renderer = null, composer = null; const quit = (to) => { if (gone) return; gone = true; box.close(); document.documentElement.classList.remove('intale'); leave?.(to); };
  document.addEventListener('patro:leave', out); box.addEventListener('cancel', (e) => { e.preventDefault(); quit(); });
  const small = Math.min(innerWidth, innerHeight) < 600, time = { value: 0 }, hand = new T.Vector2(), lean = new T.Vector2();
  const film = { time, small, still, camera, sound, w, num, say, sets: {}, shake: 0, note(t) { const n = $('.note'); n.textContent = t; n.classList.add('on'); } };
  let shots = [], script = null, i = -1, t = 0, going = false, begun = false, over = false, a = 0, amount = 0, held = false, done = {}, keep = false, veil = 0, W = 0, H = 0, ratio = Math.min(devicePixelRatio, 2), frames = 0, slow = 0, last = 0;
  function size() { W = innerWidth; H = innerHeight; if (!renderer) return; renderer.setPixelRatio(ratio); renderer.setSize(W, H); composer.setSize(W, H); }
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping;
    composer = new T.EffectComposer(renderer); const base = new T.RenderPass(room, camera), ao = new T.N8AOPostPass(room, camera, innerWidth, innerHeight); ao.configuration.aoRadius = 3; ao.configuration.distanceFalloff = 0.2; ao.configuration.halfRes = true; const bloom = new T.BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.9, intensity: 0.9 }); const vig = new T.VignetteEffect({ offset: 0.2, darkness: 0.7 }); const noise = new T.NoiseEffect({ premultiply: true, blendFunction: 3 }); const aa = new T.SMAAEffect(); composer.addPass(base); composer.addPass(ao); composer.addPass(new T.EffectPass(camera, bloom, vig, noise, aa));
  } catch { box.classList.add('flat'); box.style.setProperty('--still', `url(assets/stories/${id}.webp)`); }
  const room = new T.Scene(), wall = (c, x, y, z, sx, sy) => { const m = new T.Mesh(new T.PlaneGeometry(sx, sy), new T.MeshStandardMaterial({ color: c, roughness: 0.9 })); m.position.set(x, y, z); room.add(m); return m; };
  let base, ao, bloom; if (renderer) { const pm = new T.PMREMGenerator(renderer); film.air = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; }
  const need = async (name) => { const s = film.sets[name]; if (s?.scene) return s; if (s) return s.wait; const wait = (async () => { const mod = await import(`./sets/${name}.js`); const set = mod.default(film); film.sets[name] = set; })(); return wait; };
  const complete = (s) => (s.do ? Array.from({ length: s.do.n ?? 1 }, () => true) : []);
  async function to(k) { // start shot k, with everything earlier on this set already finished
    const s = shots[k], keep = i >= 0 && shots[i].set === s.set && k === i + 1; if (!keep) veil = 1; i = k; t = 0; amount = 0; done = {};
    if (!keep) { set.reset?.(); for (let j = 0; j < k; j++) if (shots[j].set === s.set) { const q = shots[j]; if (q.do) q.do.run?.(set, 1); } }
    const set = await need(s.set); if (base) { base.mainScene = set.scene; if (ao) ao.scene = set.scene; } marks = []; spots.replaceChildren(...chapters.map((c, k2) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ch'; b.textContent = c.tag; b.addEventListener('click', () => jump(k2)); return b; }));
    if (s.do) { const m = await need(s.set); }
  }
  const tags = () => { const l = []; shots.forEach((s, k) => { const g = l.at(-1); if (g && g.tag === s.tag) g.to = k; else l.push({ tag: s.tag, from: k, to: k }); }); return l; };
  function draw() { const s = shots[i]; cap.classList.remove('on'); setTimeout(() => { if (shots[i] !== s || gone) return; cap.querySelector('.kicker').textContent = w(s.say[0]); cap.querySelector('p').textContent = w(s.say[1]); cap.querySelector('.note').textContent = ''; cap.classList.add('on'); }, 500); }
  function hit(m, auto) { const s = shots[i], set = film.sets[s.set]; if (!held || !set.scene || done[m]) return; done[m] = true; const p = m.p; set.do?.run?.(set, 1); }
  const run = (on) => { going = on; playBtn.innerHTML = on ? ICON.pause : ICON.play; box.classList.toggle('playing', on); };
  const finish = () => { over = true; run(false); box.classList.add('over'); cap.classList.remove('on'); sound.toggle?.(); };
  const jump = (k) => { over = false; begun = true; box.classList.remove('over'); box.classList.add('inside'); to(k); };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; const [q, v] = [b.dataset.t, b.dataset.v]; if (q === 'begin') { begun = true; box.classList.add('inside'); box.classList.remove('on'); run(true); } else if (q === 'play') run(!going); else if (q === 'sound') sound.toggle(); else if (q === 'close') quit(); else if (q === 'open') quit(story); else if (q === 'again') jump(0); });
  box.addEventListener('keydown', (e) => { if (!begun || e.target.closest('button') && e.key === ' ') return; if (e.key === 'ArrowRight') to(i + 1); if (e.key === 'ArrowLeft') to(i - 1); if (e.key === ' ') { e.preventDefault(); run(!going); } });
  let grab = null; const near = (x, y, r = 74) => { let best = null, d = r; for (const m of marks) if (!done[m.m]) { const q = m.p; if (q.distanceTo(new T.Vector3(x, y, 0)) < d) { d = q.distanceTo(new T.Vector3(x, y, 0)); best = m; } } return best; };
  canvas.addEventListener('pointerdown', (e) => { grab = { x: e.clientX, y: e.clientY, far: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { hand.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); if (held) { const dx = e.clientX - grab.x, dy = e.clientY - grab.y; grab.far = Math.max(grab.far, Math.abs(dx) + Math.abs(dy)); } });
  canvas.addEventListener('pointerup', (e) => { if (grab && grab.far < 9 && begun && !over) { if (held && !shots[i].do) to(i + 1); } });
  const P = (c, f) => { f.fromArray(c); return f; }, q1 = new T.Vector3(), q2 = new T.Vector3();
  function shoot(s, p, dt) { // where the camera is
    const from = s.cam, into = s.to ?? s.cam, e = still ? 1 : ease(0, 1, p) * 0.75 + p * 0.25; P(from[0], q1); P(into[0], q2); camera.position.lerpVectors(q1, q2, e); P(from[1], q1); P(into[1], q2); camera.lookAt(q1.lerp(q2, e)); }
  function frame(now) {
    raf = requestAnimationFrame(frame); const ms = Math.min(100, now - last || 16), dt = ms / 1000; last = now; const s = shots[i];
    const stop = s.do ? (s.do.wait ?? 0.45) : 2; if (going) { const p = t / s.dur; if (p >= stop && amount < 0.999) { const m = near(hand.x, hand.y); if (m) hit(m); } }
    a = still ? amount : damp(a, amount, s.do?.drag ? 7 : 5, dt); if (amount === 1 && a > 0.99) a = 1; const p = clamp(0, 1, a); if (s) s.run?.(film.sets[s.set], p, dt);
    if (held) for (const m of marks) { if (done[m.m]) continue; const v = typeof m.p === 'function' ? m.p() : m.p; q1.copy(v).project(camera); }
    composer.render(dt); if (begun) [...reel.children].forEach((b, k) => { const c = chapters[k]; let len = 0, at = 0; });
    if (going && t >= s.dur) { if (i < shots.length - 1) to(i + 1); else finish(); }
    frames++; if (ms > 34) slow++; if (frames === 60) { if (slow > 40 && ratio > 0.8 && !box.fixed) { ratio = Math.max(0.8, ratio * 0.75); size(); } frames = 0; slow = 0; }
  }
  (async () => { script = (await import(`./films/${id}.js`)).default; shots = script.shots; chapters = tags(); film.sets = script.sets; raf = requestAnimationFrame(frame); })();
  box.film = { film, jump: (k, at = 0, amt) => { jump(k); box.fixed = true; return (async () => { while (!film.sets[sh]) ; })(); } };
}
