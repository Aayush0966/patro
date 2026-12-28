// Patro festival films — the film engine.
// Plays a festival film: directed shots with real 3D objects. The film moves
// by itself, and stops when the viewer does something.
// A film is { sets, shots }. A set builds one scene. A shot is
// { set, dur, say, tag, cam, to, run(set, p), do, drag }.
// Import the play function, and a film opens in a full-screen dialog.
// The viewer is free to look around while it plays.
//
import * as T from './vendor/three.js';
import { clamp, ease } from './props.js';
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
  return Object.assign(api, { ring, drum, dispose: () => c?.close() });
}
// ---- Light for a set: one warm key with shadows, a cool fill, a rim from behind ----
export function lights(scene, { key = '#ffdcae', power = 3, at = [4, 7, 5], look = [0, 0.6, 0], fill = '#8a9cff', fillPower = 0.8, rim = '#ffdcae', rimPower = 1.2 } = {}) {
  const k = new T.DirectionalLight(key, power); k.position.set(...at); k.target.position.set(...look); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.normalBias = .012; k.shadow.bias = -.00025; k.shadow.camera.left = k.shadow.camera.bottom = -8; k.shadow.camera.right = k.shadow.camera.top = 8; k.shadow.camera.far = 30; scene.add(k, k.target);
  const f = new T.DirectionalLight(fill, fillPower); f.position.set(-5, 3, 4); scene.add(f);
  const r = new T.DirectionalLight(rim, rimPower); r.position.set(0, 4, -6); scene.add(r);
}
export function play(id, { ne, dates, leave }) {
  const { bs } = dates, sound = sounds(), camera = new T.PerspectiveCamera(43, 1, .025, 360);
  const story = STORIES[id], w = (t) => t[+ne], say = (en, np) => (ne ? np : en), num = (x) => (ne ? String(x).replace(/[0-9]/g, (d) => '०१२३४५६७८९'[d]) : String(x));
  const box = document.createElement('dialog'); box.className = 'film'; box.setAttribute('aria-label', w(story.name));
  box.style.setProperty('--night', story.night);
  box.style.setProperty('--light', story.light);
  box.style.setProperty('--still', 'url(../assets/stories/' + story.cover + '.webp)');
  box.innerHTML = `<canvas aria-hidden="true"></canvas><div class="veil" aria-hidden="true"></div><div class="topline"><b>Patro</b><span>${w(story.name)}</span><button type="button" class="circle" data-t="close" aria-label="${say('Close', 'बन्द गर्नुहोस्')}">${ICON.close}</button></div>
  <div class="title on"><small>${say('A short film', 'छोटो फिल्म')}</small><h1>${w(story.name)}</h1><p>${w(story.line)}</p><button type="button" data-t="begin">${say('Watch the film', 'फिल्म हेर्नुहोस्')}</button></div>
  <div class="caption" aria-live="polite"><div class="kicker"></div><p></p><div class="note"></div></div>
  <div class="player"><button type="button" class="circle" data-t="play" aria-label="${say('Play or pause', 'रोक्नुहोस् वा चलाउनुहोस्')}"></button><div class="reel"></div><button type="button" class="circle" data-t="sound" aria-label="${say('Sound on or off', 'आवाज')}">${ICON.sound}</button></div>
  <div class="finish"><h2>${say(`${story.name[0]} in 2083`, `२०८३ को ${story.name[1]}`)}</h2><p>${bs(...story.from)} – ${bs(...story.to)}</p><p>${say('Find the festival on the calendar or watch again.', 'पात्रोमा चाड हेर्नुहोस् वा फेरि फिल्म हेर्नुहोस्।')}</p><button type="button" data-t="open">${say('Open in the calendar', 'पात्रोमा खोल्नुहोस्')}</button><button type="button" data-t="again">${say('Watch again', 'फेरि हेर्नुहोस्')}</button></div>
  <button type="button" class="hint" data-t="act"></button><div class="targets"></div>`;
  document.body.append(box); box.showModal(); document.documentElement.classList.add('intale');
  const $ = (s) => box.querySelector(s), canvas = $('canvas'), cap = $('.caption'), hint = $('.hint'), spots = $('.reel'), playBtn = $('[data-t=play]');
  const targets = $('.targets'), start = $('[data-t=begin]'), audio = $('[data-t=sound]');
  const film = {
    story, time: { value: 0 }, small: Math.min(innerWidth, innerHeight) < 600,
    still, camera, sound, w, num, say, sets: {}, tint: new T.Color('#ffe176'),
  };
  let renderer, composer, base, ao, air, raf, gone = false, version = 0;
  let shots = [], chapters = [], i = -1, current, t = 0, going = false, over = false;
  let held = false, wait = 0, amount = 0, progress = 0, grab, last, frames = 0, slow = 0;
  let ratio = Math.min(devicePixelRatio, film.small ? 1.25 : 1.5);
  const done = new Set(), hand = new T.Vector2(), lean = new T.Vector2();
  const eye = new T.Vector3(), aim = new T.Vector3(), v = new T.Vector3();

  function dispose(scene) {
    scene?.traverse(o => {
      o.geometry?.dispose();
      if (o.isInstancedMesh) o.dispose();
      o.shadow?.dispose();
      if (!o.material) return;
      for (const m of [o.material].flat()) {
        for (const tex of Object.values(m)) if (tex?.isTexture) tex.dispose();
        m.dispose();
      }
    });
  }
  function quit(to) {
    if (gone) return;
    gone = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('patro:leave', out);
    window.removeEventListener('resize', size);
    sound.dispose();
    Object.values(film.sets).forEach(s => dispose(s?.scene));
    air?.dispose(); composer?.dispose(); renderer?.dispose();
    box.close(); box.remove();
    document.documentElement.classList.remove('intale');
    leave?.(to);
  }
  const out = () => quit();
  document.addEventListener('patro:leave', out);
  box.addEventListener('cancel', e => { e.preventDefault(); quit(); });
  window.addEventListener('resize', size);
  let dirty = true;
  function size() {
    dirty = true;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    if (!renderer) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    composer?.setSize(innerWidth, innerHeight);
  }
  function flat() {
    box.classList.add('flat');
    const chapter = story.chapters.find(c=>c.scene===current?.set);
    if (chapter) box.style.setProperty('--still','url(../assets/stories/'+chapter.art+'.webp)');
    composer?.dispose(); renderer?.dispose();
    composer = renderer = null;
  }
  if (!still) try {
    renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    size();
    const room = new T.RoomEnvironment(), pm = new T.PMREMGenerator(renderer);
    air = pm.fromScene(room, .04); film.air = air.texture; pm.dispose(); room.dispose();
    composer = new T.EffectComposer(renderer);
    base = new T.RenderPass(room, camera);
    ao = new T.N8AOPostPass(room, camera, innerWidth, innerHeight);
    ao.configuration.aoRadius = .24;
    ao.configuration.distanceFalloff = .2;
    ao.configuration.halfRes = true;
    const bloom = new T.BloomEffect({ mipmapBlur: true, luminanceThreshold: .9, intensity: .9 });
    const vig = new T.VignetteEffect({ offset: .2, darkness: .7 });
    const noise = new T.NoiseEffect({ premultiply: true, blendFunction: 3 });
    composer.addPass(base); composer.addPass(ao);
    composer.addPass(new T.EffectPass(camera, bloom, vig, noise, new T.SMAAEffect()));
    size();
  } catch (error) { console.warn('Film stills', error); flat(); }
  canvas.addEventListener('webglcontextlost', flat, { once: true });

  const loading = new Map();
  function need(name) {
    if (!renderer || still) return null;
    if (!loading.has(name)) {
      loading.set(name, import('./sets/' + name + '.js').then(mod => mod.default(film)).then(set => {
        if (gone) { dispose(set.scene); return null; }
        film.sets[name] = set;
        return set;
      }).catch(error => { console.warn('Using still for ' + name, error); return null; }));
    }
    return loading.get(name);
  }
  function run(on) {
    going = on;
    playBtn.innerHTML = on ? ICON.pause : ICON.play;
    playBtn.setAttribute('aria-label', on ? say('Pause','रोक्नुहोस्') : say('Play','चलाउनुहोस्'));
    box.classList.toggle('playing', on);
  }
  function toggleSound() {
    sound.toggle();
    audio.setAttribute('aria-pressed', sound.live);
    if (sound.live) sound.ring(330);
  }
  function prompt() {
    const action = shots[i]?.do;
    hint.textContent = held ? w(action.hint) + (action.n ? ' · ' + num(done.size) + '/' + num(action.n) : '') : '';
    if (!held) targets.replaceChildren();
  }
  function finish() {
    over = true; held = false; prompt(); run(false);
    box.classList.add('over');
    if (sound.live) toggleSound();
    $('[data-t=open]').focus();
  }
  async function to(k) {
    if (!shots.length || gone) return;
    if (k >= shots.length) { finish(); return; }
    const token = ++version, next = shots[Math.max(0,k)];
    const cut = current?.set !== next.set || over;
    current = null; held = false; grab = null; prompt();
    if (cut) {
      box.classList.add('cut');
      cap.classList.remove('on');
    }
    const [set] = await Promise.all([need(next.set),
      cut && i >= 0 && !still ? new Promise(resolve => setTimeout(resolve,220)) : null]);
    if (token !== version || gone) return;
    i = Math.max(0,k); current = next; dirty = true;
    over = false; t = wait = 0; last = performance.now();
    done.clear(); hand.set(0,0); lean.set(0,0);
    const chapter = chapters.find(c => c.set === next.set);
    const applied = shots.slice(chapter.from,i).find(q => q.do);
    amount = progress = applied ? 1 : 0;
    if (applied) for (let j=0; j<(applied.do.n || 1); j++) done.add(j);
    if (set && renderer) {
      base.mainScene = ao.scene = set.scene;
      if (cut || !applied) set.reset?.();
      set.do.run(set, progress, done);
    }
    box.classList.toggle('stills', !set);
    box.style.setProperty('--still', renderer && set ? 'none' : 'url(../assets/stories/' + chapter.art + '.webp)');
    box.classList.remove('over','cut'); box.classList.add('inside');
    cap.querySelector('.kicker').textContent = w(next.say[0]) + (next.day ? ' · '+bs(...next.day) : '');
    cap.querySelector('p').textContent = w(next.say[1]);
    cap.classList.add('on');
    for (const [j,b] of [...spots.children].entries()) b.setAttribute('aria-current', chapters[j] === chapter);
    if (cut) sound.ring(264 + chapter.from*11,.09);
    const following = shots[chapter.end];
    if (following) need(following.set);
  }
  function jump(k) {
    run(true); to(k);
    canvas.focus({preventScroll:true});
  }
  function hold() {
    held = true; prompt();
    const action = current.do;
    if (!action.targets) return;
    targets.replaceChildren(...Array.from({length:action.n}, (_,j) => {
      const b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-label',say('Light lamp ','दियो बाल्नुहोस् ')+num(j+1));
      b.onclick = () => hit(j);
      return b;
    }));
  }
  function hit(j) {
    if (!current || !held || done.has(j)) return;
    if (!going) run(true);
    const n = current.do.n || 1;
    if (j == null) { j=0; while (done.has(j)) j++; }
    done.add(j); wait = 0; amount = done.size/n;
    if (targets.children[j]) targets.children[j].hidden = true;
    film.sets[current.set].do.hit?.(j);
    sound.ring(300+j*38,.08,1.4);
    held = amount < 1; prompt();
  }
  function shoot(s,p,dt) {
    const e = ease(0,1,p)*.75+p*.25;
    eye.fromArray(s.cam[0]).lerp(v.fromArray(s.to[0]),e);
    aim.fromArray(s.cam[1]).lerp(v.fromArray(s.to[1]),e);
    lean.lerp(hand,1-Math.exp(-6*dt));
    const distance = eye.distanceTo(aim);
    // Widen portrait shots, keeping the subject above the caption safe area.
    const framing = camera.aspect < .85 ? film.sets[s.set].portraitScale ?? 1 : 1;
    eye.sub(aim).multiplyScalar(framing*Math.max(1, Math.pow(1/camera.aspect,.65)));
    eye.x += distance*.16*lean.x; eye.y += distance*.11*lean.y;
    camera.position.copy(eye.add(aim));
    aim.y -= distance*(camera.aspect < .8 ? .14 : .065);
    camera.lookAt(aim); camera.updateMatrixWorld();
    const marks = film.sets[s.set].do.targets;
    [...targets.children].forEach((b,j)=>{
      marks[j].getWorldPosition(v).project(camera);
      b.hidden = done.has(j);
      b.style.left = (1+v.x)*50+'%'; b.style.top = (1-v.y)*50+'%';
    });
  }
  function frame(now) {
    if (gone) return;
    raf = requestAnimationFrame(frame);
    const ms = Math.max(0, now-last || 16), dt = Math.min(.12,ms/1000);
    last = now;
    if (!current || over || document.hidden || (!going && !dirty)) return;
    dirty = false;
    const s = current, set = film.sets[s.set];
    if (going) {
      film.time.value += dt;
      if (held && !renderer) { held=false; prompt(); }
      if (held) {
        wait += dt;
        if (wait > (done.size ? 2.5 : 7)) hit();
      } else {
        t += dt;
        if (renderer && set && s.do && !amount && t >= s.dur*s.do.wait) hold();
      }
      progress = damp(progress, amount, s.drag ? 1.3 : .62, dt);
      if (amount-progress < .001) progress = amount;
    }
    const p = clamp(0,1,t/s.dur);
    if (renderer && set) {
      if (s.do) set.do.run(set,progress,done);
      s.run?.(set,p,dt);
      set.update(film.time.value,going ? dt : 0);
      shoot(s,p,dt);
      try {
        if (composer) composer.render(dt);
        else renderer.render(set.scene,camera);
      } catch (error) {
        console.warn('Film effects unavailable',error);
        composer?.dispose(); composer = null;
        try { renderer.render(set.scene,camera); } catch { flat(); held = false; prompt(); }
      }
      frames++; if (ms>34) slow++;
      if (frames===12 && slow>=10 && ms>100 && composer) {
        // Keep input responsive on GPUs struggling even with the first shots.
        composer.dispose(); composer = null;
        renderer.shadowMap.enabled = false;
        ratio = .8; size();
      }
      if (frames===60) {
        if (slow>40 && ratio>.8) { ratio=Math.max(.8,ratio*.75); size(); }
        frames=slow=0;
      }
    }
    chapters.forEach((c,j)=>{
      const part=clamp(0,1,(i+p-c.from)/(c.end-c.from));
      spots.children[j].style.setProperty('--played',part*100+'%');
    });
    if (going && !held && p===1) to(i+1);
  }
  box.addEventListener('click', e => {
    const key = e.target.closest('[data-t]')?.dataset.t;
    if (key==='begin' || key==='again') jump(0);
    if (key==='play') { run(!going); canvas.focus(); }
    if (key==='sound') { toggleSound(); canvas.focus(); }
    if (key==='close') quit();
    if (key==='open') quit('date');
    if (key==='act') hit();
  });
  box.addEventListener('keydown', e => {
    if (i<0 || over) return;
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault(); to(i+(e.key==='ArrowRight'?1:-1));
    } else if (!e.target.closest('button')) {
      if (e.key===' ') { e.preventDefault(); run(!going); }
      if (e.key==='Enter' && held) hit();
    }
  });
  canvas.tabIndex=-1;
  canvas.addEventListener('pointerdown',e=>{
    if (!current || over) return;
    grab={x:e.clientX,y:e.clientY,far:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if (!grab) return;
    const dx=e.clientX-grab.x, dy=e.clientY-grab.y;
    if (Math.hypot(dx,dy)<12) return;
    grab.far=true;
    if (current?.drag && !amount && !held && renderer && film.sets[current.set]) hold();
    if (held && current?.drag) {
      hit(); grab.x=e.clientX; grab.y=e.clientY;
    } else { dirty = true; hand.set(clamp(-1,1,dx/200),clamp(-1,1,-dy/200)); }
  });
  canvas.addEventListener('pointerup',()=>{
    if (grab && !grab.far && current && !over) {
      if (current.do && !current.do.targets && !amount && !held && renderer && film.sets[current.set]) hold();
      if (!held) to(i+1);
      else if (!current.do.targets) hit();
    }
    grab=null; hand.set(0,0);
  });
  canvas.addEventListener('pointercancel',()=>{grab=null;hand.set(0,0);});
  start.disabled = true;
  audio.setAttribute('aria-pressed','false');
  import('./films/'+id+'.js').then(script=>{
    if (gone) return;
    shots=script.shots; film.sets={...script.sets};
    chapters=story.chapters.map(c=>({...c,from:shots.findIndex(s=>s.set===c.scene),
      end:shots.findLastIndex(s=>s.set===c.scene)+1,set:c.scene}));
    for (const c of chapters) {
      const b=document.createElement('button');
      b.type='button'; b.className='ch'; b.textContent=w(c.tag);
      b.onclick=()=>jump(c.from); spots.append(b);
    }
    need(shots[0].set);
    start.disabled=false; start.focus();
    raf=requestAnimationFrame(frame);
  });
}
