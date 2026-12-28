import * as T from './shared/vendor/three.min.js';
import { LENGTHS, MONTHS, MOON, DAYS, FESTIVALS, neDigits, day, today, bsText, adText, tithiText, setupLanguage } from './shared/patro.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#sky'), label = $('#day'), festBox = $('#fests');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, R = 5, H0 = 0.5, H1 = 2.75, GAP = 1.5;
const now = today();
const col = (hex) => new T.Color(hex);
const clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp, ease = (x) => x * x * (3 - 2 * x);
const monthOf = (i) => day(clamp(Math.round(i), 0, DAYS - 1)).m - 1;
// angle of a day round the ring; months sit a little apart so their different lengths show
const angle = (i, m = monthOf(i)) => ((i + 0.5 + GAP * (m + 0.5)) / (DAYS + 12 * GAP)) * TAU;

const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setClearColor(0xb3121f);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 0.1, 200);
const year = new T.Group();
scene.add(year);

/* ---------- red field, brightest behind the Sun ---------- */
const field = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { uSun: { value: new T.Vector2(0.5, 0.5) }, uAspect: { value: 1 }, a: { value: col('#C81A1E') }, b: { value: col('#B01020') }, c: { value: col('#700A22') } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `varying vec2 vUv;uniform vec2 uSun;uniform float uAspect;uniform vec3 a,b,c;
  float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec2 d=(vUv-uSun)*vec2(uAspect,1.);float r=length(d);
    vec3 k=mix(a,b,smoothstep(.0,.7,r));k=mix(k,c,smoothstep(.6,1.7,r+(1.-vUv.y)*.3));
    gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)/160.;}`,
}));
field.frustumCulled = false; field.renderOrder = -10;
scene.add(field);

/* ---------- 365 petals ---------- */
const petal = new T.InstancedBufferGeometry();
{
  const g = new T.PlaneGeometry(2, 1, 6, 18); // x: -1..1 across, y: 0..1 along
  g.translate(0, 0.5, 0);
  petal.index = g.index; petal.setAttribute('position', g.attributes.position);
  const info = new Float32Array(DAYS * 4), extra = new Float32Array(DAYS * 2);
  for (let i = 0; i < DAYS; i++) {
    const m = monthOf(i), f = FESTIVALS.find((x) => x.i === i);
    info.set([i, angle(i, m), MOON[i] / 100, f ? 1 : 0], i * 4);
    extra.set([Math.sin(i * 12.9898) * 43758.5453 % 1, m], i * 2);
  }
  petal.setAttribute('aInfo', new T.InstancedBufferAttribute(info, 4));
  petal.setAttribute('aExtra', new T.InstancedBufferAttribute(extra, 2));
  petal.instanceCount = DAYS;
}
const U = {
  uBloom: { value: 0 }, uGrow: { value: calm ? 1 : 0 }, uSel: { value: now.i }, uSelOn: { value: 1 }, uFest: { value: 0 }, uTime: { value: 0 }, uSunPos: { value: new T.Vector3(0, 1.5, 0) },
  cMak: { value: col('#8A0F55') }, cLow: { value: col('#A90D25') }, cMid: { value: col('#F0461A') }, cHigh: { value: col('#FF9A14') }, cTip: { value: col('#FFDC78') }, cJam: { value: col('#CFE04E') }, cRice: { value: col('#FFF6E6') }, cBg: { value: col('#A00E20') },
};
const petals = new T.Mesh(petal, new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: U,
  vertexShader: `
  attribute vec4 aInfo; attribute vec2 aExtra;
  uniform float uBloom,uGrow,uSel,uSelOn,uFest,uTime;
  varying vec3 vN,vP; varying vec2 vQ; varying vec4 vI; varying float vDist;
  void main(){
    float i=aInfo.x, th=aInfo.y, k=aInfo.z, seed=aExtra.x, u=position.x, v=position.y;
    // the ring opens like a wave from 1 Baisakh round to the end of Chaitra
    float g=clamp(uGrow*1.7-i/${DAYS}.*.7,0.,1.); g=1.-pow(1.-g,3.);
    float near=exp(-pow(i-uSel,2.)/.3)*uSelOn;
    float H=mix(${H0.toFixed(2)},${H1.toFixed(2)},k)*(1.+seed*.05)*g + near*.3;
    H=mix(H,H+.35,aInfo.w*uFest);
    vec3 er=vec3(cos(th),0.,-sin(th)), et=vec3(-sin(th),0.,-cos(th)), up=vec3(0.,1.,0.);
    float sway=sin(uTime*.7+i*.11)*.018*(1.-uBloom);
    float a0=mix(-.16,1.02,uBloom)+seed*.07+sway+(1.-g)*-.5, c=mix(1.02,.46,uBloom)+(1.-g)*1.4;
    float a=a0+c*v;
    float r=H*(cos(a0)-cos(a))/c, y=H*(sin(a)-sin(a0))/c;
    vec3 N0=cos(a)*er-sin(a)*up;
    float tw=.5+seed*.12;
    vec3 W=cos(tw)*et+sin(tw)*N0, N=-sin(tw)*et+cos(tw)*N0;
    float tip=max(0.,(v-.5)/.5);
    float shape=mix(.72,1.,smoothstep(0.,.5,v))*sqrt(max(0.,1.-pow(tip,2.4)));
    float hw=mix(.12,.15,uBloom)*shape*(.75+.25*k);
    vec3 p=(${R.toFixed(1)}+r)*er+y*up+W*u*hw+N*(u*u*.32-.1)*hw;
    vN=normalize(mat3(modelMatrix)*(N-W*u*.62)); vec4 wp=modelMatrix*vec4(p,1.); vP=wp.xyz; vQ=vec2(u,v);
    vI=vec4(k,aInfo.w,near,v*H/${H1.toFixed(2)});
    vec4 mv=viewMatrix*wp; vDist=-mv.z; gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader: `
  uniform vec3 uSunPos,cMak,cLow,cMid,cHigh,cTip,cJam,cRice,cBg; uniform float uFest,uBloom;
  varying vec3 vN,vP; varying vec2 vQ; varying vec4 vI; varying float vDist;
  void main(){
    float u=vQ.x,v=vQ.y,k=vI.x,h=vI.w;
    vec3 low=mix(cMak,cLow,smoothstep(.0,.5,k));
    vec3 c=mix(low,cMid,smoothstep(.12,.42,h)); c=mix(c,cHigh,smoothstep(.36,.74,h)); c=mix(c,cTip,smoothstep(.74,1.04,h));
    c=mix(c,cMak*1.5,(1.-smoothstep(.0,.34,k))*smoothstep(.2,1.,v)*.8);
    vec3 V=normalize(cameraPosition-vP), N=normalize(vN);
    if(!gl_FrontFacing) N=-N;
    vec3 toS=uSunPos-vP; float d=length(toS); vec3 L=toS/d; float at=9./(4.+d*d*.32);
    float nl=dot(N,L);
    float lit=max(nl,0.)*at, thru=max(-nl,0.)*at*.72;
    float key=pow(max(dot(N,normalize(vec3(-.5,.9,.6)))*.5+.5,0.),1.6);
    float ao=smoothstep(-.12,.6,v);
    float rib=1.-.16*exp(-u*u*60.); rib*=1.+.05*sin(u*26.)*smoothstep(.1,.5,v);
    // shade falls towards deep red, never towards grey, so marigold stays marigold in shadow
    vec3 dark=mix(cMak*.32,c*vec3(.72,.2,.12),.62);
    float L0=clamp(key*.62+lit*.62+thru*.95+uBloom*.3,0.,1.35)*ao;
    vec3 o=mix(dark,c,min(L0,1.))*rib; o+=c*c*max(L0-1.,0.)*.6;
    o+=mix(cMid,cHigh,h)*thru*.34*smoothstep(.1,.8,v); // light coming through the petal
    o=mix(cLow*.2,o,smoothstep(-.05,.34,v));
    o=mix(o,cJam*(.5+.55*key+.3*lit+.25*thru)*mix(.3,1.,smoothstep(0.,.5,v)),vI.y*uFest);
    o=mix(o,cRice*(.72+.4*v),vI.z*smoothstep(.0,.3,v));
    o=mix(o,cBg,smoothstep(17.,34.,vDist)*.5);
    gl_FragColor=vec4(o,1.);
    #include <colorspace_fragment>
  }`,
}));
petals.frustumCulled = false;
year.add(petals);

/* ---------- floor: shade under the petals, month names ---------- */
const floor = new T.Mesh(new T.CircleGeometry(13, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uBloom: U.uBloom, uGrow: U.uGrow, s: { value: col('#4A0518') }, l: { value: col('#DD5A1C') } },
  vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 vP;uniform float uBloom,uGrow;uniform vec3 s,l;void main(){float r=length(vP.xz);
    float sh=exp(-pow((r-5.2)/mix(1.15,1.9,uBloom),2.))*mix(.82,.7,uBloom)*uGrow; float gl=exp(-r*r/3.)*.42;
    vec3 c=mix(s,l,gl/(gl+sh+.001)); gl_FragColor=vec4(c,max(sh,gl));
    #include <colorspace_fragment>
  }`,
}));
floor.position.y = -0.02; floor.renderOrder = -5;
year.add(floor);

const names = LENGTHS.map((_, m) => {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 224;
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new T.Mesh(new T.PlaneGeometry(2.3, 0.805).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
  const start = LENGTHS.slice(0, m).reduce((a, b) => a + b, 0);
  mesh.userData.th = angle(start + LENGTHS[m] / 2 - 0.5, m);
  const from = angle(start, m) - 0.006, arc = new T.Mesh(new T.RingGeometry(4.5, 4.545, 40, 1, from, angle(start + LENGTHS[m] - 1, m) + 0.006 - from).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffb52e, transparent: true, depthWrite: false, opacity: 0 }));
  arc.position.y = 0.02;
  year.add(mesh, arc);
  return { cv, tex, mesh, arc, m };
});
function drawNames(lang) {
  for (const { cv, tex, m } of names) {
    const x = cv.getContext('2d'); x.clearRect(0, 0, 640, 224);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#FFEBD6';
    x.font = `700 ${lang === 'ne' ? 104 : 92}px Anek`; x.fillText(MONTHS[lang][m], 320, 112);
    x.fillStyle = '#FFB52E'; x.font = '600 72px Anek'; x.fillText(lang === 'ne' ? neDigits(LENGTHS[m]) : LENGTHS[m], 320, 192);
    tex.needsUpdate = true;
  }
}

/* ---------- the Sun, and the Moon that rides the ring ---------- */
const noise = `float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1)*.28+n3(p*4.3)*.17;}`;
const ballVert = 'varying vec3 vN,vO,vV;void main(){vO=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
const sun = new T.Mesh(new T.SphereGeometry(1.22, 64, 48), new T.ShaderMaterial({
  uniforms: { uTime: U.uTime, a: { value: col('#FFF1BE') }, b: { value: col('#FFB727') }, c: { value: col('#D9480F') } }, vertexShader: ballVert,
  fragmentShader: `${noise}varying vec3 vN,vO,vV;uniform float uTime;uniform vec3 a,b,c;void main(){float f=max(dot(vN,vV),0.);
    float n=fb(vO*5.5+vec3(0.,uTime*.05,uTime*.03)); float t=pow(f,.9)+(n-.5)*.09;
    vec3 k=mix(c,b,smoothstep(-.02,.6,t));k=mix(k,a,smoothstep(.5,1.02,t));gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
  }`,
}));
sun.position.copy(U.uSunPos.value);
scene.add(sun);
const glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { c: { value: col('#EC6A1C') } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv*2.-1.;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy*6.4;gl_Position=projectionMatrix*mv;}',
  fragmentShader: `varying vec2 vUv;uniform vec3 c;void main(){float r=length(vUv);float g=pow(max(0.,1.-r),1.7)*.95;gl_FragColor=vec4(c,g);
    #include <colorspace_fragment>
  }`,
}));
glow.position.copy(sun.position); glow.renderOrder = 2;
scene.add(glow);

const moon = new T.Mesh(new T.SphereGeometry(0.3, 48, 32), new T.ShaderMaterial({
  uniforms: { uPhase: { value: 0 }, a: { value: col('#FFF7EA') }, b: { value: col('#5C0A22') } }, vertexShader: ballVert,
  fragmentShader: `${noise}varying vec3 vN,vO,vV;uniform float uPhase;uniform vec3 a,b;void main(){
    // uPhase: Moon's angle from the Sun. 0 new, PI full. Light swings round the viewer to match.
    vec3 L=normalize(vec3(sin(uPhase),.12,-cos(uPhase)));
    float d=smoothstep(-.05,.16,dot(vN,L)); float m=fb(vO*9.);
    vec3 k=mix(b,a*(.84+.24*m)-smoothstep(.5,.72,fb(vO*5.+3.))*.16,d);gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
  }`,
}));
scene.add(moon);

/* ---------- festivals ---------- */
const tags = FESTIVALS.map((f) => { const el = document.createElement('span'); festBox.append(el); return { f, el, th: angle(f.i, f.m - 1) }; });

/* ---------- state ---------- */
let W = 1, H = 1, narrow = false, lang = 'en';
const aToday = angle(now.i, now.m - 1);
const shots = [ // what the camera does at each stop of the scroll
  { el: 16, dist: 16.2, ty: 1.15, tz: 0, sx: 0.215, sy: 0.12, bloom: 0, yaw: 1.12 - aToday, fest: 0, names: 0.0 },
  { el: 89, dist: 30, ty: 0, tz: 0, sx: 0.205, sy: 0.0, bloom: 1, yaw: Math.PI / 2, fest: 0, names: 1 },
  { el: 13, dist: 13.2, ty: 1.35, tz: 3.4, sx: 0.225, sy: 0.2, bloom: 0.06, yaw: -Math.PI / 2 - angle(198, 6), fest: 1, names: 0 },
];
for (let i = 1; i < 3; i++) shots[i].yaw = shots[i - 1].yaw + ((((shots[i].yaw - shots[i - 1].yaw) % TAU) + TAU * 1.5) % TAU) - Math.PI;
const small = [{ dist: 1.52, sx: 0.0, sy: 0.285 }, { dist: 1.78, sx: 0, sy: 0.2 }, { dist: 1.42, sx: 0, sy: 0.23 }];
const S = { ...shots[0] };
let p = 0, pGoal = 0, spin = 0, spinV = 0, hover = -1, sel = now.i, touching = false, focusToday = 0, focusGoal = 0;

function readScroll() {
  const tops = ['#intro', '#sun', '#moon'].map((s) => $(s).offsetTop), y = scrollY;
  pGoal = y <= tops[1] ? y / tops[1] : 1 + clamp((y - tops[1]) / (tops[2] - tops[1]), 0, 1);
}
function resize() {
  W = canvas.clientWidth; H = canvas.clientHeight; narrow = W / H < 0.95;
  renderer.setPixelRatio(Math.min(devicePixelRatio, W < 760 ? 1.75 : 2)); renderer.setSize(W, H, false);
  camera.aspect = W / H; readScroll();
}
function mixShots(t) {
  const i = Math.min(1, Math.floor(t)), f = ease(clamp(t - i, 0, 1));
  const at = (k, n) => { const s = shots[n], q = small[n]; if (!narrow) return k === 'dist' ? s.dist * Math.max(1, 1.6 / camera.aspect) ** 1.3 : k === 'sx' ? s.sx + clamp(1.6 - camera.aspect, 0, 0.3) * 0.1 : s[k]; return k === 'dist' ? s.dist * q.dist * Math.max(0.8, 0.5 / camera.aspect) : k in q ? q[k] : s[k]; };
  for (const k in S) S[k] = lerp(at(k, i), at(k, i + 1), f);
}

/* ---------- pointer: read a day, or turn the ring ---------- */
const ray = new T.Raycaster(), ptr = new T.Vector2(), hit = new T.Vector3(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
let last = null;
function pick(e) {
  ptr.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1); ray.setFromCamera(ptr, camera);
  hover = -1;
  for (const y of [1.7, 1.0, 0.3]) { // petals stand up, so test a few heights and take the first that meets the ring
    plane.constant = -y; if (!ray.ray.intersectPlane(plane, hit)) continue;
    const r = Math.hypot(hit.x, hit.z); if (r < R - 0.5 || r > R + 2.9) continue;
    const th = (((Math.atan2(-hit.z, hit.x) - year.rotation.y) % TAU) + TAU) % TAU;
    let best = 0, bd = 9; for (let i = 0; i < DAYS; i++) { const d = Math.abs(angles[i] - th); if (d < bd) { bd = d; best = i; } }
    hover = best; break;
  }
}
const angles = Array.from({ length: DAYS }, (_, i) => angle(i));
canvas.addEventListener('pointermove', (e) => {
  if (last !== null) { const dx = e.clientX - last; last = e.clientX; spinV = (dx / W) * 3.2; spin += spinV; if (Math.abs(dx) > 0) focusGoal = 0; if (e.pointerType !== 'touch') return; }
  pick(e);
});
canvas.addEventListener('pointerdown', (e) => { last = e.clientX; spinV = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); pick(e); });
const release = () => { last = null; canvas.classList.remove('drag'); };
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerleave', () => { hover = -1; });
$('#find').addEventListener('click', () => { spin %= TAU; focusGoal = focusGoal ? 0 : 1; hover = -1; });

/* ---------- words that follow the picture ---------- */
let shown = '';
function setLabel(i) {
  const key = i + lang; if (key === shown) return; shown = key;
  const x = day(i), isNow = now.inYear && i === now.i;
  const rows = [];
  if (x.festival) rows.push(x.festival[lang]); else if (isNow) rows.push(lang === 'ne' ? 'आज, काठमाडौं' : 'Today in Kathmandu');
  label.replaceChildren(...rows.map((t) => Object.assign(document.createElement('span'), { textContent: t })),
    Object.assign(document.createElement('b'), { textContent: bsText(x, lang) }),
    ...[adText(x, lang), tithiText(x, lang)].map((t) => Object.assign(document.createElement('span'), { textContent: t })));
}

const v = new T.Vector3();
const project = (x, y, z) => { v.set(x, y, z).project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; };
const petalTip = (i, bloom, extra = 0) => { // same curve as the vertex shader, at the tip
  const k = MOON[i] / 100, h = lerp(H0, H1, k) + extra, a0 = lerp(-0.16, 1.02, bloom), c = lerp(1.02, 0.46, bloom), a = a0 + c;
  return [R + (h * (Math.cos(a0) - Math.cos(a))) / c, (h * (Math.sin(a) - Math.sin(a0))) / c];
};

let prev = performance.now(), born = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - prev) / 1000); prev = t; born += dt;
  const k = calm ? 1 : 1 - Math.exp(-dt * 5.5);
  U.uTime.value = calm ? 0 : born;
  U.uGrow.value = calm ? 1 : Math.min(1, born / 2.6);
  p += (pGoal - p) * k; focusToday += (focusGoal - focusToday) * k * 0.7;
  if (last === null) { spin += spinV; spinV *= Math.exp(-dt * 3.2); }
  const away = clamp(1 - Math.abs(p - 1) * 1.6, 0, 1); // in the overhead view the ring returns to 1 Baisakh at the top
  mixShots(p);
  const f = ease(clamp(focusToday, 0, 1)) * (1 - clamp(p, 0, 1));
  const el = T.MathUtils.degToRad(lerp(S.el, 24, f)), dist = lerp(S.dist, S.dist * (narrow ? 0.62 : 0.8), f);
  year.rotation.y = S.yaw + spin * (1 - away) * (1 - f);
  const selA = angles[Math.round(clamp(sel, 0, DAYS - 1))] + year.rotation.y;
  const tx = Math.cos(selA) * R * 0.72 * f, tz = lerp(S.tz, -Math.sin(selA) * R * 0.72, f), ty = lerp(S.ty, 2.2, f);
  camera.position.set(tx, ty + Math.sin(el) * dist, tz + Math.cos(el) * dist);
  camera.up.set(0, Math.cos(el), -Math.sin(el)); camera.lookAt(tx, ty, tz);
  camera.setViewOffset(W, H, -(S.sx + (narrow ? 0 : 0.115 * f)) * W, -S.sy * H, W, H);
  camera.updateMatrixWorld();

  U.uBloom.value = S.bloom; U.uFest.value = S.fest;
  const want = hover >= 0 ? hover : now.i;
  let dSel = want - sel; if (Math.abs(dSel) > DAYS / 2) dSel -= Math.sign(dSel) * DAYS; // go the short way round
  sel = (sel + dSel * (calm ? 1 : 1 - Math.exp(-dt * 9)) + DAYS) % DAYS;
  U.uSel.value = Math.round(sel); U.uSelOn.value = U.uGrow.value > 0.96 ? 1 : 0;

  // Moon: just above the petal it is reading, lit as it was that night
  const i0 = Math.floor(sel) % DAYS, i1 = (i0 + 1) % DAYS, fr = sel - i0;
  const [r0, y0] = petalTip(i0, S.bloom, 0.3), [r1, y1] = petalTip(i1, S.bloom, 0.3);
  const mr = lerp(r0, r1, fr) + S.bloom * 0.62, my = lerp(y0, y1, fr) + lerp(0.52, 0.2, S.bloom), ma = angle(sel, monthOf(sel)) + year.rotation.y;
  moon.position.set(Math.cos(ma) * mr, my, -Math.sin(ma) * mr);
  const showMoon = ease(clamp((born - 1.9) / 0.6, 0, 1)); moon.scale.setScalar(calm ? 1 : Math.max(0.001, showMoon));
  const lit = lerp(MOON[i0], MOON[i1], fr) / 100, waning = day(i0).tithi > 15;
  const ph = Math.acos(clamp(1 - 2 * lit, -1, 1)); moon.material.uniforms.uPhase.value = waning ? TAU - ph : ph;

  names.forEach(({ mesh, arc }) => {
    const th = mesh.userData.th; mesh.position.set(Math.cos(th) * 3.62, 0.03, -Math.sin(th) * 3.62);
    const scr = th + year.rotation.y, flip = Math.sin(scr) < -0.02; mesh.rotation.y = th - Math.PI / 2 + (flip ? Math.PI : 0);
    mesh.material.opacity = arc.material.opacity = S.names * S.names;
  });
  const sp = project(...sun.position.toArray()); field.material.uniforms.uSun.value.set(sp[0] / W, 1 - sp[1] / H); field.material.uniforms.uAspect.value = W / H;

  // label sits beside the Moon and flips before it would leave the screen
  setLabel(hover >= 0 ? hover : now.i);
  const [mx, mpy] = project(moon.position.x, moon.position.y, moon.position.z);
  const [ex] = project(moon.position.x + 0.3, moon.position.y, moon.position.z), off = Math.abs(ex - mx) + 16;
  const lw = label.offsetWidth, lh = label.offsetHeight, right = mx + off + lw < W - 16;
  label.style.textAlign = right ? 'left' : 'right';
  label.style.transform = `translate(${clamp(right ? mx + off : mx - off - lw, 16, W - lw - 16).toFixed(1)}px,${clamp(mpy - lh * (narrow ? 0.98 : 0.85), 72, H - lh - 12).toFixed(1)}px)`;
  label.style.opacity = (calm || showMoon > 0.5) && (hover >= 0 || p < 0.35) ? 1 : 0;

  tags.forEach(({ f, el: tag, th }, n) => {
    const row = f.row ?? n % 4;
    const a = th + year.rotation.y, front = -Math.sin(a), [tr, tyy] = petalTip(f.i, S.bloom, 0.35);
    const [x, y] = project(Math.cos(a) * tr, tyy, -Math.sin(a) * tr);
    const edge = narrow ? 8 : W * 0.4; // keep clear of the text column
    const o = clamp((S.fest - 0.55) / 0.45, 0, 1) * clamp((front - 0.42) / 0.2, 0, 1) * clamp((x - edge) / 40, 0, 1) * (x > W - 60 ? 0 : 1);
    tag.style.opacity = o.toFixed(3); if (!o) return;
    const top = narrow ? H * 0.5 + row * 27 : H * 0.13 + row * 40, stem = Math.max(6, y - top - 29); // names hang on staggered lines above the ring
    tag.style.setProperty('--stem', `${stem.toFixed(1)}px`); tag.style.transform = `translate(${x.toFixed(1)}px,${top.toFixed(1)}px)`;
  });
  renderer.render(scene, camera);
}

addEventListener('resize', resize); addEventListener('scroll', readScroll, { passive: true });
setupLanguage((l) => {
  lang = l; shown = ''; tags.forEach(({ f, el }) => { el.textContent = f[l]; el.lang = l; });
  document.fonts.load('700 90px Anek', 'पुस Magh ३२').then(() => drawNames(l));
});
resize(); p = pGoal;
renderer.setAnimationLoop(frame);
window.__patro = { set born(x) { born = x; } };
