// The 3D stories. A painting with a depth map becomes a space the camera can move through, and scenes.js puts living things inside it.
// Scrolling moves the camera from chapter to chapter and back. The pointer only touches what is near.
import * as T from './vendor/three.js';
import { NOISE, cloth, crows, jamara, kites, lamps, mandala, petals, powder, sparks } from './scenes.js';
import { STORIES } from './stories.js';

T.ColorManagement.enabled = false; // the paintings go to the screen untouched
const BASE = 'assets/stories/', NEAR = 3, FAR = 17, FOV = 38, TAN = Math.tan(FOV / 360 * Math.PI), OVER = 1.07, ASPECT = 16 / 9, HALF = 0.17; // HALF: how far a change of chapter reaches on each side
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

const RED = ['#d3172c', '#e8352f', '#f26a2a', '#ffb02e'], GOLD = ['#ff8a12', '#ffa91c', '#ffc53a', '#f56a0d'], SEVEN = ['#e01f3d', '#ff7a1a', '#ffd22e', '#35b34a', '#2f7de0', '#e83f9c', '#fff6ea'], PLAY = ['#ff2f8e', '#ffb800', '#12c4c0', '#ff6a1f', '#a43bf0', '#ffe14a'];
const path = (w, words, rows = 9, gap = 0.62) => { const spots = []; for (let i = 0; i < rows; i++) { const z = -(3.35 + i * 0.62), x = w.slope * 0.92 * -z; for (const s of [-1, 1]) spots.push([x + s * gap * (1 - i * 0.02) + (s < 0 ? -0.1 : 0.1) * (i % 2), z + (s > 0 ? 0.2 : 0), 1.15]); } return lamps(w, { spots, words }); };
const SCENES = {
  jamara: (w) => [jamara(w, {}), sparks(w, { count: 110, color: '#ffd890', at: [w.slope * 5, -1.6, -5], spread: [3.4, 3.6, 2], size: 2.6, speed: 0.035 })],
  storm: (w) => [petals(w, { colors: RED, count: 230, wind: 0.13, fall: 0.03, size: 0.082 }), sparks(w, { count: 170, color: '#ffc766', at: [w.slope * 7, -2.2, -7], spread: [3, 4.6, 1.6], size: 4, speed: 0.1 })],
  kites: (w) => [kites(w, { colors: [['#e3203c', '#fff3dc'], ['#ffb51f', '#d42a4d'], ['#19a7a1', '#fff3dc'], ['#7a2bbf', '#ffc83a'], ['#ff6a2a', '#1f4fa8']] })],
  tika: (w) => [petals(w, { colors: ['#c80f26', '#e0243a', '#f7e8df', '#ff9a1c'], count: 150, size: 0.05, fall: 0.045, grain: 0, thrown: 34 }), sparks(w, { count: 80, color: '#ffce86', at: [w.slope * 5, -1.4, -5], spread: [3, 3, 1.5], size: 2.6, speed: 0.04 })],
  moon: (w) => [lamps(w, { spots: Array.from({ length: 15 }, (_, i) => { const a = (i / 14 - 0.5) * 2, z = -(3.3 + (1 - a * a) * 1.5 + (i % 2) * 0.35); return [w.slope * 0.8 * -z + a * Math.min(2.6, w.wide.value * 4.2), z, 1.1]; }), words: LIT }), sparks(w, { count: 70, color: '#ffe2a0', at: [w.slope * 6, -1.8, -6], spread: [4, 3.4, 2], size: 2.4, speed: 0.03 })],
  crows: (w) => [crows(w, {}), petals(w, { colors: GOLD, count: 46, size: 0.06, fall: 0.035, thrown: 0 })],
  marigold: (w) => [petals(w, { colors: GOLD, count: 150, size: 0.085, fall: 0.05, thrown: 34 })],
  lamps: (w) => [path(w, LIT), sparks(w, { count: 60, color: '#ffc870', at: [w.slope * 7, -1.6, -7], spread: [2.4, 3.4, 1.6], size: 2.6, speed: 0.05 })],
  mandala: (w) => [mandala(w, { colors: ['#e01f3d', '#ff8a12', '#ff3f98', '#fff3df', '#ffd22e', '#35b34a', '#8a35d6'] }), petals(w, { colors: GOLD, count: 50, size: 0.06, fall: 0.035 })],
  seven: (w) => [petals(w, { colors: SEVEN, count: 190, size: 0.066, fall: 0.05, thrown: 42 })],
  chir: (w) => [cloth(w, { colors: ['#e3203c', '#ff5fa2', '#ffc21f', '#2fae5a', '#1f7be0', '#ff7a1a', '#fff1dc'] })],
  fire: (w) => [sparks(w, { count: 520, color: '#ff9a3a', at: [w.slope * 7.5, -1.9, -7.5], spread: [1.9, 5.8, 1.2], size: 6.5, speed: 0.17 }), sparks(w, { count: 60, color: '#ffc47a', at: [w.slope * 3, -1.2, -3.4], spread: [2.2, 3, 1], size: 4, speed: 0.09 })],
  powder: (w) => [powder(w, { colors: PLAY, every: 1.05 })],
  dusk: (w) => [powder(w, { colors: ['#ff4fa0', '#ffb52e', '#ff7a3c', '#b45cf0'], every: 1.9, size: 1.2, area: [2.8, 0.7] })],
};
let LIT;

// ---- A painting as a space. Two sheets: what you see, and what is hidden behind the near things.
const PLACE = `uniform sampler2D uDepth;uniform vec4 uView;float fold(float x){return abs(mod(x+1.,2.)-1.);}
float far(vec2 uv,float back){vec2 q=clamp(vec2(fold(uv.x),fold(uv.y)),.003,.997);return texture2D(uDepth,vec2(q.x,q.y*.5+.5-back*.5)).r;}
vec3 put(vec2 uv,float back){float d=far(uv,back),z=1./mix(${(1 / FAR).toFixed(5)},${(1 / NEAR).toFixed(5)},d);return vec3((uv.x-uView.z)*2.*uView.x*uView.y,(uv.y-uView.w)*2.*uView.x,-1.)*z*(1.+back*.012);}`;
const GONE = `${NOISE} float gone(vec2 uv,float out_,vec2 mid){float r=length((uv-mid)*vec2(1.5,1.));return out_*2.1-(r*.72+fbm(uv*vec2(7.,4.))*.6+hash(floor(uv*vec2(520.,292.))*.013)*.5)-.06;}`;

class World {
  constructor(chapter, stage) {
    Object.assign(this, { chapter, stage, scene: new T.Scene(), camera: new T.PerspectiveCamera(FOV, 1, 0.05, 60), q: 0, near: false, still, small: stage.small, hand: stage.hand, speed: stage.speed, time: stage.time, dpr: stage.dpr, wide: stage.wide, live: [], textures: [], ready: false, dt: 0 });
    for (const k of ['show', 'lift', 'fade']) this[k] = { value: 1 }; for (const k of ['drift', 'flash', 'out']) this[k] = { value: 0 }; this.glow = { value: new T.Color(stage.story.light) }; this.view = { value: new T.Vector4() }; this.mid = { value: new T.Vector2(chapter.focus, 0.5) }; this.px = { value: new T.Vector2() }; this.frame();
  }
  get touching() { return this.stage.touching; }
  frame() { // fit the painting to the screen, with the subject in sight
    const { w, h } = this.stage, a = w / h, tan = TAN * OVER * Math.max(1, a / ASPECT), half = TAN * a / (2 * tan * ASPECT), room = Math.max(0, 0.5 - half - 0.012), want = a < 1 ? this.chapter.focus : 0.5; this.focus = clamp(want, 0.5 - room, 0.5 + room);
    this.view.value.set(tan, ASPECT, this.focus, a < 1 ? 0.44 : 0.5); this.slope = (this.chapter.focus - this.focus) * 2 * tan * ASPECT; this.px.value.set(TAN / tan / ASPECT / h, TAN / tan / h).divideScalar(this.dpr.value); this.camera.aspect = a; this.camera.updateProjectionMatrix();
  }
  async load() {
    const get = async (name, mips) => { const i = new Image(); i.src = BASE + name; await i.decode(); const t = new T.Texture(i); t.colorSpace = T.NoColorSpace; t.generateMipmaps = !!mips; t.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; if (mips) t.anisotropy = 4; t.needsUpdate = true; this.textures.push(t); return t; };
    const { art } = this.chapter, [map, back, depth] = await Promise.all([get(`${art}${this.small ? '-medium' : ''}.webp`, true), get(`${art}-back.webp`), get(`${art}-depth.webp`)]); if (this.dead) { this.free(); return; }
    const uniforms = { uDepth: { value: depth }, uView: this.view, uOut: this.out, uMid: this.mid, uFade: this.fade, uLift: this.lift, uFlash: this.flash, uGlow: this.glow, uTime: this.time, uPx: this.px }, sheet = new T.PlaneGeometry(1, 1, this.small ? 230 : 400, this.small ? 130 : 225), uv = sheet.attributes.uv.array; for (let i = 0; i < uv.length; i++) uv[i] = uv[i] * 1.24 - 0.12; // a mirrored margin, so an edge never shows
    for (const layer of [1, 0]) {
      const m = new T.Mesh(sheet, new T.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { ...uniforms, uMap: { value: layer ? back : map } }, vertexShader: `${PLACE}varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(put(uv,${layer}.),1.);}`,
        fragmentShader: `uniform sampler2D uMap;uniform float uOut,uFade,uLift,uFlash,uTime;uniform vec2 uMid,uPx;uniform vec3 uGlow;varying vec2 vUv;${GONE}
        void main(){${layer ? '' : 'vec2 a=dFdx(vUv),b=dFdy(vUv);float r=min(length(vec2(a.x,b.x))/uPx.x,length(vec2(a.y,b.y))/uPx.y);float keep=smoothstep(.2,.36,r);if(keep<.02)discard;'}
        float g=uOut>0.?gone(vUv,uOut,uMid):-1.;if(g>0.)discard;vec2 q=abs(mod(vUv+1.,2.)-1.);vec3 c=texture2D(uMap,q).rgb;c*=uLift*(1.+uFlash);c+=(uGlow*.8+c)*pow(smoothstep(-.3,0.,g),2.)*step(.0001,uOut)*.75;gl_FragColor=vec4(c,uFade${layer ? '' : '*keep'});}` }));
      m.frustumCulled = false; m.renderOrder = layer ? 0 : 1; this.scene.add(m);
    }
    if (!still) { // when a painting breaks up, its colours fly past the camera
      const nx = this.small ? 150 : 300, ny = Math.round(nx / ASPECT), n = nx * ny, g = new T.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([((i % nx) + Math.random()) / nx, (Math.floor(i / nx) + Math.random()) / ny, Math.random()], i * 3); g.setAttribute('position', new T.BufferAttribute(p, 3));
      this.dust = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...uniforms, uMap: { value: map }, uDpr: this.dpr }, vertexShader: `${PLACE}${GONE}uniform sampler2D uMap;uniform float uOut,uDpr,uTime;uniform vec2 uMid;varying vec4 vC;
        void main(){vec2 u=position.xy;float s=position.z,a=clamp((gone(u,uOut,uMid)+.06)/.75,0.,1.);vec3 p=put(u,0.);vec2 d=normalize(u-uMid+.0001);float n=vnoise(u*7.+s*3.)*6.28;p*=1.-a*(.3+.45*s);p+=vec3(d.x*1.9*(.3+s),d.y*1.3*(.3+s)+.3,0.)*a*a+vec3(cos(n+a*3.),sin(n+a*3.),0.)*a*.5;vec4 mv=viewMatrix*vec4(p,1.);vC=vec4(texture2D(uMap,u).rgb*1.25+.04,step(.001,a)*(1.-a)*smoothstep(.35,.9,-mv.z));gl_PointSize=a<=0.||a>=1.?0.:uDpr*(1.3+s*s*3.6)*5./-mv.z;gl_Position=projectionMatrix*mv;}`,
        fragmentShader: `varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(1.,.45,d));}` })); this.dust.frustumCulled = false; this.dust.renderOrder = 12; this.dust.visible = false; this.scene.add(this.dust);
    }
    this.live = SCENES[this.chapter.scene](this); this.textures.forEach((t) => this.stage.renderer.initTexture(t)); this.ready = true; this.stage.wake();
  }
  say(words) { this.stage.say(this, words); }
  at(s, deep = 5.2) { const v = new T.Vector3(s.x / s.w * 2 - 1, 1 - s.y / s.h * 2, 0.5).unproject(this.camera).sub(this.camera.position); return v.multiplyScalar(deep / -v.z).add(this.camera.position); }
  update(dt, q, out, inn) {
    this.dt = dt; this.q = q; this.near = out < 0.2 && inn > 0.6; this.out.value = still ? 0 : out; this.fade.value = still ? 1 - out : 1; this.show.value = still ? 1 - out : (1 - smooth(0.05, 0.6, out)) * smooth(0.3, 0.95, inn); if (this.dust) this.dust.visible = out > 0.001;
    this.flash.value = damp(this.flash.value, 0, 3, dt); if (this.chapter.scene === 'storm' && !still && Math.random() < dt * 0.35) this.flash.value = 0.5; if (this.chapter.scene === 'fire' && !still) this.flash.value = Math.max(this.flash.value, 0.07 + 0.07 * Math.sin(this.time.value * 9) * Math.sin(this.time.value * 5.3));
    const c = this.camera, m = still ? 0 : 1, e = q + out * 0.35, lean = this.stage.lean; c.position.set(m * ((q - 0.5) * 0.36 * (this.stage.worlds.indexOf(this) % 2 ? -1 : 1) + lean.x * 0.2), m * (lean.y * 0.1 + (q - 0.5) * 0.05), -m * (e * 1.15 + out * 0.8)); c.lookAt(c.position.x * 0.35 + this.slope * 5 * out * m, c.position.y * 0.35, c.position.z - 7);
    for (const l of this.live) l.update?.(dt);
  }
  free() { this.dead = true; this.ready = false; this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); this.textures.forEach((t) => t.dispose()); this.scene.clear(); this.textures = []; this.live = []; }
}

// ---- The page around it
const ARROW = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>', CROSS = ARROW.replace('M9 5l7 7-7 7', 'M6 6l12 12M6 18L18 6');
export function play(id, { ne, dates, leave }) {
  const story = STORIES[id], w = (t) => t[+ne], say = (en, np) => (ne ? np : en), { bs, ad, year } = dates, N = story.chapters.length, other = STORIES[story.next];
  LIT = { some: (k, n) => (ne ? `${n}${say('', ' मध्ये')} ${k} दियो बले`.replace(/\d/g, (d) => '०१२३४५६७८९'[+d]) : `${k} of ${n} lamps lit`), all: say('Every lamp is lit', 'सबै दियो बले') };
  const box = document.createElement('dialog'); box.className = 'tale3d'; box.setAttribute('aria-label', w(story.name)); box.style.cssText = `--night:${story.night};--light:${story.light}`;
  box.innerHTML = `<div class="stage" aria-hidden="true"><img src="${BASE}${story.chapters[0].art}-small.webp" alt=""><canvas></canvas><div class="shade"></div></div>
<div class="topline"><b>Patro</b><span>${w(story.name)}</span><button type="button" class="circle" data-t="close" aria-label="${say('Back to the calendar', 'पात्रोमा फर्कनुहोस्')}">${CROSS}</button></div>
<div class="road" tabindex="-1"><section class="open"><div class="words on"><h1>${w(story.name)}</h1><p>${w(story.line)}</p><small>${bs(...story.from)} – ${bs(...story.to, true)}</small><button type="button" class="begin" data-t="to:0">${say('Begin the story', 'कथा सुरु गर्नुहोस्')}<i></i></button></div></section>
${story.chapters.map((c, i) => `<section class="chapter"><article class="words"><div class="kicker">${w(c.tag)}${c.day ? `<span></span>${bs(...c.day)}` : ''}</div><h2>${w(c.title)}</h2><p>${w(c.text)}</p></article></section>`).join('')}
<section class="close"><div class="words"><h2>${say(`${story.name[0]} in 2083`, `२०८३ को ${story.name[1]}`)}</h2><p>${bs(...story.from)} – ${bs(...story.to, true)}<br>${ad(...story.from)} – ${ad(...story.to, true)}</p><div class="ways"><button type="button" class="create" data-t="date">${say('See it in the calendar', 'पात्रोमा हेर्नुहोस्')}</button><button type="button" class="nexttale" data-t="next"><img src="${BASE}${other.cover}-small.webp" alt=""><span><small>${say('Next story', 'अर्को कथा')}</small><b>${w(other.name)}</b></span>${ARROW}</button></div></div></section></div>
<p class="hint" aria-live="polite"></p><nav class="days" aria-label="${say('Chapters', 'अध्याय')}">${story.chapters.map((c, i) => `<button type="button" data-t="to:${i}"><i></i><span>${w(c.tag)}</span></button>`).join('')}</nav>`;
  document.body.append(box); box.showModal(); document.documentElement.classList.add('intale');
  const $ = (s) => box.querySelector(s), road = $('.road'), canvas = $('canvas'), hint = $('.hint'), parts = [...box.querySelectorAll('.chapter')], end = $('.close'), words = [...box.querySelectorAll('.words')], days = [...box.querySelectorAll('.days button')];
  const go = (i, how = still ? 'auto' : 'smooth') => { const p = parts[i]; road.scrollTo({ top: p.offsetTop + p.offsetHeight * 0.42 - (innerHeight * 0), behavior: how }); };
  let gone = false, raf = 0; const quit = (to) => { if (gone) return; gone = true; cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('patro:leave', back); stage.worlds.forEach((q) => q?.free()); stage.renderer?.dispose(); stage.renderer?.forceContextLoss?.(); box.close(); box.remove(); document.documentElement.classList.remove('intale'); leave(to); }, back = () => quit();
  document.addEventListener('patro:leave', back); box.addEventListener('cancel', (e) => { e.preventDefault(); quit(); });
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; const [a, v] = b.dataset.t.split(':'); if (a === 'close') quit(); if (a === 'date') quit('date'); if (a === 'next') quit(story.next); if (a === 'to') go(+v); });

  // scroll position as a number: 0 to N, one unit a chapter
  const read = () => { const y = road.scrollTop, a = parts[0].offsetTop; if (y < a) return -0.62 * (1 - y / a); const k = parts.findIndex((p) => y < p.offsetTop + p.offsetHeight); return k < 0 ? N + 0.42 * clamp((y - end.offsetTop) / Math.max(1, road.scrollHeight - innerHeight - end.offsetTop)) : k + (y - parts[k].offsetTop) / parts[k].offsetHeight; };
  const stage = { story, worlds: [], hand: { x: 0, y: 0 }, lean: { x: 0, y: 0 }, speed: { x: 0 }, touching: false, time: { value: 0 }, dpr: { value: 1 }, wide: { value: 1 }, w: 1, h: 1, small: Math.min(innerWidth, innerHeight) < 600, wake() {}, say(world, text) { if (stage.worlds.indexOf(world) === chapter) tellHint(text); } };
  let s = read(), last = 0, chapter = -9, slow = 0, frames = 0;
  const tellHint = (t) => { if (hint.textContent !== t) hint.textContent = t; };
  function mark(v) { // words and chapter list follow the true scroll position
    const k = v < 0 ? -1 : Math.min(N, Math.floor(v)); words[0].classList.toggle('on', v < -0.2); words.slice(1, -1).forEach((q, i) => q.classList.toggle('on', v > i + 0.2 && v < i + 0.83)); words.at(-1).classList.toggle('on', v > N + 0.1); box.classList.toggle('inside', v > 0.12 && v < N - 0.04);
    if (k !== chapter) { chapter = k; days.forEach((d, i) => { d.classList.toggle('on', i === k); if (i === k) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); }); const c = story.chapters[k]; tellHint(c ? w(c.hint) : ''); }
  }
  try { stage.renderer = new T.WebGLRenderer({ canvas, antialias: !stage.small, powerPreference: 'high-performance' }); } catch { box.classList.add('flat'); }
  if (!stage.renderer) { const img = $('.stage img'); const show = () => { const v = read(); mark(v); const a = story.chapters[clamp(Math.floor(v), 0, N - 1)].art; if (!img.src.endsWith(`${a}.webp`)) img.src = `${BASE}${a}.webp`; }; road.addEventListener('scroll', show); show(); return; }
  const { renderer } = stage; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.autoClear = false; renderer.setClearColor(story.night, 1);
  let ratio = Math.min(devicePixelRatio, stage.small ? 2 : 1.75);
  function size() { stage.w = innerWidth; stage.h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(stage.w, stage.h, false); stage.dpr.value = ratio; stage.wide.value = TAN * stage.w / stage.h; stage.worlds.forEach((q) => q?.frame()); }
  size(); addEventListener('resize', size);
  const need = (k) => { for (let i = 0; i < N; i++) { const want = Math.abs(i - k) <= 1; if (want && !stage.worlds[i]) { const q = stage.worlds[i] = new World(story.chapters[i], stage); q.load().catch(() => { box.classList.add('flat'); }); } else if (!want && stage.worlds[i] && Math.abs(i - k) > 2) { stage.worlds[i].free(); stage.worlds[i] = null; } } };
  const point = (e) => { const x = e.clientX, y = e.clientY; stage.speed.x += (x / stage.w * 2 - 1 - stage.hand.x) * 9; stage.hand.x = x / stage.w * 2 - 1; stage.hand.y = 1 - y / stage.h * 2; return { x, y, w: stage.w, h: stage.h }; }, now = () => { const q = stage.worlds[chapter]; return q?.ready ? q : null; };
  let down = null;
  box.addEventListener('pointermove', (e) => { const p = point(e), q = now(); if (!q) return; const v = q.at(p); q.live.forEach((l) => l.move?.(v, p)); if (e.pointerType === 'mouse' && e.buttons && down) q.live.forEach((l) => l.drag?.(v, p)); });
  box.addEventListener('pointerdown', (e) => { point(e); stage.touching = true; down = e.target.closest('button,a') ? null : { x: e.clientX, y: e.clientY }; const q = now(); if (down && q && e.pointerType === 'mouse') { const p = point(e), v = q.at(p); q.live.forEach((l) => l.tap?.(v, p)); down.done = true; } });
  box.addEventListener('pointerup', (e) => { stage.touching = false; const q = now(); if (down && !down.done && q && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12) { const p = point(e), v = q.at(p); q.live.forEach((l) => l.tap?.(v, p)); } down = null; }); box.addEventListener('pointercancel', () => { stage.touching = false; down = null; });
  box.addEventListener('touchmove', (e) => { const t = e.touches[0], q = now(); if (!q || !t) return; const p = { x: t.clientX, y: t.clientY, w: stage.w, h: stage.h }, v = q.at(p); stage.speed.x += (t.clientX / stage.w * 2 - 1 - stage.hand.x) * 6; stage.hand.x = t.clientX / stage.w * 2 - 1; q.live.forEach((l) => { l.move?.(v, p); l.drag?.(v, p); }); }, { passive: true });
  road.addEventListener('scroll', () => mark(read()), { passive: true });

  function frame(t) {
    raf = requestAnimationFrame(frame); const ms = Math.min(100, t - last || 16), dt = ms / 1000; last = t; const goal = read(); s = still || box.jump ? goal : damp(s, goal, 4.2, dt); if (!still) stage.time.value += dt; stage.time.value += still ? dt * 0.001 : 0;
    stage.speed.x = damp(stage.speed.x, 0, 4, dt); stage.lean.x = damp(stage.lean.x, stage.hand.x, 2.6, dt); stage.lean.y = damp(stage.lean.y, stage.hand.y, 2.6, dt);
    const k = clamp(Math.floor(s), 0, N - 1), f = s - k; need(k); const list = [k]; if (f > 1 - HALF && k < N - 1) list.unshift(k + 1); else if (f < HALF && k > 0) list.push(k - 1); // far world first, the one in front last
    renderer.clear(); let drawn = false;
    for (const i of list) { const q = stage.worlds[i]; if (!q?.ready) continue; const a = i ? i - HALF : -0.62, b = i < N - 1 ? i + 1 + HALF : N + 0.42, out = i < N - 1 ? clamp((s - (i + 1 - HALF)) / (2 * HALF)) : 0, inn = i ? clamp((s - (i - HALF)) / (2 * HALF)) : 1; q.update(dt, clamp((s - a) / (b - a)), out, inn); renderer.clearDepth(); renderer.render(q.scene, q.camera); drawn = true; }
    if (drawn && !box.classList.contains('ready')) box.classList.add('ready');
    frames++; slow += ms > 30 ? 1 : 0; if (frames === 50) { if (slow > 32 && ratio > 0.9 && !box.jump) { ratio = Math.max(0.85, ratio * 0.78); size(); } frames = slow = 0; }
  }
  box.stage = stage; mark(s); road.focus({ preventScroll: true }); raf = requestAnimationFrame(frame);
}
