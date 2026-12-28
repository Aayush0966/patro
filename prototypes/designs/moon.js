// The Moon: drag it through its nights. The nights form a spiral, and scrolling lays the whole year out flat.
import * as T from './shared/vendor/three.min.js';
import { $, calm, clamp, damp, drag, loop, mix, NOISE, ramp, renderer, scrolled, scrollToPart, stacked, texture } from './shared/kit.js';
import { adText, bsText, day, DAYS, FESTIVALS, MOON, PHASE, tithiText, today } from './shared/patro.js';

const TAU = Math.PI * 2, LUNATION = 29.53;
// Unwrapped angle: grows by 360 each lunar month, so night i has a place on one long spiral.
const turn = []; let laps = 0;
PHASE.forEach((a, i) => { if (i && a < PHASE[i - 1]) laps++; turn.push(laps + a / 360); });
const at = (arr, x) => { const i = clamp(Math.floor(x), 0, DAYS - 2); return mix(arr[i], arr[i + 1], clamp(x - i)); };
const rows = turn[DAYS - 1] | 0;

const canvas = $('#c'), gl = renderer(canvas);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
camera.position.z = 12;
const [colour, normal] = await Promise.all([texture('shared/moon.webp', { srgb: true, size: Math.min(4096, gl.capabilities.maxTextureSize) }), texture('shared/moon-normal.webp')]);

// Sky
const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { asp: { value: 1 }, lit: { value: 0 }, at: { value: new T.Vector3() }, time: { value: 0 }, flat_: { value: 0 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `${NOISE}varying vec2 v;uniform float asp,lit,time,flat_;uniform vec3 at;
  vec3 c3(float a,float b,float c){return pow(vec3(a,b,c)/255.,vec3(2.2));}
  void main(){
    float y=1.-v.y+(fbm(v*vec2(asp,1.)*1.6)-.5)*.22;
    vec3 a=mix(c3(11.,16.,54.),c3(26.,42.,112.),lit),b=mix(c3(33.,28.,92.),c3(74.,70.,156.),lit),c=mix(c3(92.,48.,112.),c3(205.,132.,160.),lit);
    vec3 col=mix(a,b,smoothstep(0.,.62,y));col=mix(col,c,smoothstep(.55,1.18,y));
    vec2 p=(v-at.xy)*vec2(asp,1.);float d=length(p);
    col+=c3(255.,226.,196.)*(.05+.30*lit)*exp(-max(d-at.z,0.)*7.)*(1.-flat_);
    vec2 g=v*vec2(asp,1.)*70.,id=floor(g);float n=hash(id+4.);vec2 q=fract(g)-.5-(vec2(hash(id+1.),hash(id+2.))-.5)*.8;
    col+=step(.86,n)*smoothstep(.07*n,0.,length(q))*(.55-.4*lit)*(.6+.4*sin(time*1.3+n*90.))*smoothstep(1.05,.3,y);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=dither(gl_FragCoord.xy);
  }`,
}));
sky.frustumCulled = false; sky.renderOrder = -2; scene.add(sky);

// The large Moon. The lit side is set by the real angle between Moon and Sun.
const SHADE = `
  uniform vec3 sun;uniform float lit;
  vec3 shade(vec3 albedo,vec3 n,vec3 N){
    float d=dot(n,sun),D=dot(N,sun),view=max(N.z,.05),l=smoothstep(-.02,.09,D)*max(d,0.);
    l=mix(l,l/(l+view+.001)*1.35,.45);
    vec3 warm=mix(vec3(1.,.62,.38),vec3(1.,.95,.87),smoothstep(0.,.3,D));
    vec3 night=vec3(.12,.12,.34)*(.35+1.5*pow(1.-view,2.5)); // earthshine and a soft rim
    return albedo*(warm*l*2.35+night*(1.25-.7*lit))+vec3(.045,.035,.11)*pow(1.-view,3.);
  }`;
const big = new T.Mesh(new T.SphereGeometry(1, 128, 96).rotateY(-Math.PI / 2), new T.ShaderMaterial({
  uniforms: { map: { value: colour }, bump: { value: normal }, sun: { value: new T.Vector3() }, lit: { value: 0 } },
  vertexShader: 'varying vec2 v;varying vec3 N;void main(){v=uv;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `${NOISE}varying vec2 v;varying vec3 N;uniform sampler2D map,bump;${SHADE}
  void main(){vec3 n=normalize(N),e=normalize(cross(vec3(0.,1.,0.),n)),b=cross(n,e),t=texture2D(bump,v).xyz*2.-1.;
    vec3 a=texture2D(map,v).rgb;a=pow(a,vec3(1.18))*1.12;
    gl_FragColor=vec4(shade(a,normalize(e*t.x*1.25+b*t.y*1.25+n*t.z),n),1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
}));
scene.add(big);

// 365 small moons, one per night, each with its own phase
const place = new T.InstancedBufferAttribute(new Float32Array(DAYS * 4), 4).setUsage(35048);
const look = new T.InstancedBufferAttribute(new Float32Array(DAYS * 3), 3).setUsage(35048);
const quad = new T.InstancedBufferGeometry();
{ const p = new T.PlaneGeometry(2, 2); quad.index = p.index; quad.setAttribute('position', p.attributes.position); }
quad.setAttribute('place', place); quad.setAttribute('look', look); quad.instanceCount = DAYS;
const nights = new T.Mesh(quad, new T.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { map: { value: colour } },
  vertexShader: `attribute vec4 place;attribute vec3 look;varying vec2 v;varying vec3 L;varying float px;
  void main(){v=position.xy*1.6;L=look;vec4 p=projectionMatrix*viewMatrix*vec4(place.xyz+vec3(v*place.w,0.),1.);px=place.w*projectionMatrix[1][1]/p.w;gl_Position=p;}`,
  fragmentShader: `varying vec2 v;varying vec3 L;varying float px;uniform sampler2D map;
  void main(){float r=length(v),w=fwidth(r)*.75;float disc=1.-smoothstep(1.-w,1.+w,r);
    vec3 n=vec3(v,sqrt(max(1.-r*r,0.)));vec3 sun=vec3(sin(L.x),0.,-cos(L.x));
    vec2 uv=vec2(.5+atan(n.x,n.z)/6.2831853,.5+asin(clamp(n.y,-1.,1.))/3.1415927);
    vec3 a=pow(textureLod(map,uv,3.5).rgb,vec3(1.1))*1.5;float d=dot(n,sun);
    vec3 c=a*vec3(1.,.95,.86)*smoothstep(-.02,.35,d)*1.5+vec3(.028,.027,.105);
    float ring=L.z*(1.-smoothstep(.07,.07+w*2.,abs(r-1.34)));
    c=mix(c,vec3(.70,.035,.06),ring*(1.-disc));
    gl_FragColor=vec4(c,max(disc,ring)*L.y);
    if(gl_FragColor.a<.004)discard;
    #include <colorspace_fragment>
  }`,
}));
nights.frustumCulled = false; scene.add(nights);

// Festival nights are drawn last, so a neighbour never covers their ring.
const festival = new Set(FESTIVALS.map((f) => f.i)), slot = [];
[...Array(DAYS).keys()].sort((a, b) => festival.has(a) - festival.has(b)).forEach((i, n) => { slot[i] = n; });

// State
const now = today(), start = now.i;
let night = calm ? start : start - 11, goal = start, speed = 0, held = false, flat = 0, W = 1, H = 1, half = 1, phone = false, shown = -1, tipOn = -1;
const pointer = { x: -9, y: -9, lx: 0, ly: 0 }, C = { x: 0, y: 0, r: 1, ring: 1 };
const fullMoon = ['Buddha Jayanti', 'Janai Purnima', 'Yomari Punhi', 'Holi'];
$('#today').textContent = `${now.inYear ? 'Today is ' : ''}${bsText(now, 'en')}`;

const tags = FESTIVALS.map((f) => { const el = document.createElement('span'); el.className = 'tag'; el.textContent = f.en; $('#tags').append(el); return { f, el, w: 0 }; });
const tip = document.createElement('span'); tip.className = 'tag'; $('#tags').append(tip);
document.fonts.ready.then(() => tags.forEach((t) => { t.w = t.el.offsetWidth; }));

const toScreen = (x, y, z = 0) => { const k = half * (12 - z) / 12; return [(x / (k * W / H) * 0.5 + 0.5) * W, (0.5 - y / k * 0.5) * H]; };
function resize(w, h) {
  W = w; H = h; phone = stacked.matches; half = 12 * Math.tan(Math.PI / 12);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const hw = half * w / h;
  if (phone) {
    const top = $('#one p').getBoundingClientRect().bottom || 220, low = 172;               // space between the words and the read-out
    const room = Math.max(150, h - top - low), size = Math.min(room / h * half * 2, hw * 2.02);
    C.ring = size / 2 * 0.88; C.r = C.ring * 0.71; C.x = 0; C.y = half - (top + room / 2) / h * half * 2;
    $('#one').style.setProperty('--night', `${h - low - 84 + 6}px`);
  } else {
    C.ring = Math.min(half * 0.80, hw * 0.44); C.r = C.ring * 0.69; C.x = hw - C.ring * 1.22; C.y = -0.08;
  }
  sky.material.uniforms.asp.value = w / h;
}

// Words for the night in front
function say(i) {
  if (i === shown) return;
  shown = i;
  const x = day(i), f = x.festival;
  $('#what').textContent = f ? f.en : i === start && now.inYear ? 'Tonight' : bsText(x, 'en');
  $('#when').textContent = f || (i === start && now.inYear) ? `${bsText(x, 'en')}, ${adText(x, 'en')}` : adText(x, 'en');
  $('#phase').textContent = `${tithiText(x, 'en')}, ${MOON[i]}% lit`;
}
const goTo = (i) => { goal = clamp(i, 0, DAYS - 1); speed = 0; };
$('#next').onclick = () => { const f = FESTIVALS.find((x) => x.i > Math.round(goal)) || FESTIVALS[0]; goTo(f.i); };
$('#now').onclick = () => goTo(start);
addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) goTo(Math.round(goal) + s); });

drag({
  start: () => { held = true; speed = 0; },
  move: (dx, e) => {
    if (flat > 0.3) return;
    const [cx, cy] = toScreen(C.x, C.y), px = H / (half * 2), rx = e.clientX - cx, ry = e.clientY - cy, r = Math.hypot(rx, ry);
    // On the ring the nights turn like a dial. On the Moon itself, swipe sideways.
    const step = r > C.r * px * 1.02 && r < C.ring * px * 1.5 ? (rx * e.movementY - ry * dx) / (r * r) / TAU * LUNATION : -dx / (C.r * px) * 7;
    goal = clamp(goal - (r > C.r * px * 1.02 && r < C.ring * px * 1.5 ? step : -step), 0, DAYS - 1);
    speed = mix(speed, step, 0.4);
  },
  end: () => { held = false; goal = Math.round(goal); },
  tap: (e) => { const i = nearest(e.clientX, e.clientY, 26); if (i >= 0) { goTo(i); if (flat > 0.5) scrollToPart(0); } },
});
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; });

function nearest(x, y, within) {
  let best = -1, bd = within;
  for (let i = 0; i < DAYS; i++) {
    const k = slot[i] * 4;
    if (look.array[slot[i] * 3 + 1] < 0.3) continue;
    const [sx, sy] = toScreen(place.array[k], place.array[k + 1], place.array[k + 2]), d = Math.hypot(sx - x, sy - y);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

function frame(dt, time) {
  const p = scrolled();
  flat = damp(flat, ramp(p, 0.12, 0.8), 7, dt);
  night = damp(night, goal, held ? 16 : 3.4, dt);
  const i0 = Math.round(night), a = (at(turn, night) % 1) * TAU, lit = (1 - Math.cos(a)) / 2;
  say(i0);
  $('#one').classList.toggle('on', p < 0.22);
  $('#two').classList.toggle('on', p > 0.5);

  // flat layout: one row per lunar month
  const hw = half * W / H, top = half - ($('#two').offsetTop + $('#two').offsetHeight + (phone ? 34 : 44)) / H * half * 2, foot = -half + (phone ? 0.22 : 0.3);
  const across = phone ? hw * 1.76 : hw * 1.80, tall = top - foot;
  const small = Math.min(across / 30, tall / (rows + 1)) * (phone ? 0.44 : 0.37);
  const spot = (i) => { const q = turn[i] % 1 - 0.5, r = (turn[i] | 0) - rows / 2; return [q * across, (top + foot) / 2 - r * tall / (rows + 1)]; };

  // the large Moon shrinks into its own place in the year
  const s = ramp(flat, 0.05, 0.75), [fx, fy] = spot(i0), radius = mix(C.r, small, s);
  big.position.set(mix(C.x, fx, s), mix(C.y, fy, s), 0); big.scale.setScalar(Math.max(radius, 0.001)); big.visible = s < 0.995;
  pointer.lx = damp(pointer.lx, clamp(pointer.x / W * 2 - 1, -1, 1), 3, dt); pointer.ly = damp(pointer.ly, clamp(pointer.y / H * 2 - 1, -1, 1), 3, dt);
  big.rotation.set(pointer.ly * 0.07, pointer.lx * 0.1, 0);
  big.material.uniforms.sun.value.set(Math.sin(a), 0.06, -Math.cos(a)).normalize(); big.material.uniforms.lit.value = lit;
  const [mx, my] = toScreen(big.position.x, big.position.y), u = sky.material.uniforms;
  u.at.value.set(mx / W, 1 - my / H, radius / (half * 2)); u.lit.value = lit * (1 - s * 0.75); u.flat_.value = s; u.time.value = time;

  const front = phone ? Math.PI / 2 : Math.PI, unit = C.ring * TAU / LUNATION, tn = at(turn, night);
  for (let i = 0; i < DAYS; i++) {
    const d = i - night, near = Math.abs(d), t = ramp(flat, 0.1 + Math.min(near, 180) / 180 * 0.38, 0.58 + Math.min(near, 180) / 180 * 0.4);
    const ang = front - (turn[i] - tn) * TAU, r = C.ring * (1 + d * 0.0062) * (1 + Math.max(near - 15, 0) * 0.004), pop = Math.exp(-d * d * 1.6);
    const [gx, gy] = spot(i), f = festival.has(i), k = slot[i] * 4, l = slot[i] * 3;
    // on the way, the year opens like a fan before it settles into rows
    const swell = Math.sin(t * Math.PI) * (phone ? 0.4 : 0.9);
    place.array[k] = mix(C.x + Math.cos(ang) * r, gx, t) + Math.cos(ang) * swell;
    place.array[k + 1] = mix(C.y + Math.sin(ang) * r, gy, t) + Math.sin(ang) * swell;
    place.array[k + 2] = mix(d * 0.004, 0.02, t);
    const ringSize = unit * (0.29 + pop * 0.17 + (f ? 0.03 : 0));
    place.array[k + 3] = mix(ringSize, small * (f ? 1.12 : 1), t) * (i === tipOn ? 1.35 : 1);
    const spiral = clamp(1.05 - Math.max(near - 11, 0) / 8);
    look.array[l] = turn[i] % 1 * TAU;
    look.array[l + 1] = mix(spiral, i === i0 && s < 0.99 ? 0 : 1, t);
    look.array[l + 2] = f ? 1 : 0;
  }
  place.needsUpdate = look.needsUpdate = true;

  // names beside festival nights
  const over = nearest(pointer.x, pointer.y, phone ? 0 : 18); tipOn = over;
  tags.forEach(({ f, el, w }) => {
    const k = slot[f.i] * 4, alpha = look.array[slot[f.i] * 3 + 1], [x, y] = toScreen(place.array[k], place.array[k + 1], place.array[k + 2]), size = place.array[k + 3] / (half * 2) * H;
    const wide = flat > 0.9, moving = flat > 0.04 && !wide, chosen = f.i === i0 && !wide;
    const show = !moving && !chosen && alpha > 0.6 && (!wide || fullMoon.includes(f.en) || f.i === over);
    el.style.opacity = show ? 1 : 0;
    if (!show) return;
    const right = wide ? 1 : x > toScreen(C.x, C.y)[0] ? 1 : 0;
    const lx = right ? x + size * 1.5 + 5 : x - w - size * 1.5 - 5, fits = lx > 6 && lx + w < W - 6;
    el.style.transform = fits ? `translate(${lx}px,${y - 13}px)` : `translate(${clamp(x - w / 2, 8, W - w - 8)}px,${y - size * 1.5 - 30}px)`;
  });
  const free = over >= 0 && !festival.has(over) && (flat > 0.9 || (flat < 0.04 && over !== i0));
  tip.style.opacity = free ? 1 : 0;
  if (free) { const [x, y] = toScreen(place.array[slot[over] * 4], place.array[slot[over] * 4 + 1]); tip.textContent = `${bsText(day(over), 'en')}, ${tithiText(day(over), 'en')}`; tip.style.transform = `translate(${clamp(x - tip.offsetWidth / 2, 8, W - tip.offsetWidth - 8)}px,${y - 46}px)`; }
  gl.render(scene, camera);
}
loop(gl, resize, frame);
document.fonts.ready.then(() => resize(innerWidth, innerHeight));
document.documentElement.dataset.ready = 1;
