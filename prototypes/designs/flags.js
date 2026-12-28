// Prayer Flags: twelve strings, one per month, and one cloth flag per day. The pointer is the wind.
import * as T from './shared/vendor/three.min.js';
import { $, calm, clamp, damp, loop, mix, NOISE, renderer, stacked, texture } from './shared/kit.js';
import { adText, bsText, day, DAYS, FESTIVALS, indexOf, LENGTHS, MONTHS, neDigits, tithiText, today } from './shared/patro.js';

const now = today(), canvas = $('#c'), gl = renderer(canvas), scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.1, 200);
// The traditional order: sky, air, fire, water, earth. 365 days is exactly 73 rounds of the five.
const CLOTH = ['#1c62c0', '#f8f4ea', '#d3202f', '#12915a', '#f9b515'].map((c) => new T.Color(c));
const [range] = await Promise.all([texture('shared/range-flags.webp'), document.fonts.load('600 100px Eczar', 'पुस १२'), document.fonts.load('600 40px Eczar', 'a')]);
range.wrapS = T.ClampToEdgeWrapping;

// ---- Sky and the real Gaurishankar range
const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { map: { value: range }, asp: { value: 1 }, shift: { value: new T.Vector2() }, time: { value: 0 }, fit: { value: new T.Vector3() }, sun: { value: new T.Vector2() }, foot: { value: 0.5 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `${NOISE}varying vec2 v;uniform sampler2D map;uniform float asp,time,foot;uniform vec2 shift,sun;uniform vec3 fit;
  vec4 ridge(vec2 u){vec2 q=clamp(u,vec2(.001,.004),vec2(.999,.996));vec3 c=texture2D(map,vec2(q.x,.5+.5*q.y)).rgb;return vec4(c,texture2D(map,vec2(q.x,.5*q.y)).r*step(u.y,.996));}
  vec3 k(float a,float b,float c){return pow(vec3(a,b,c)/255.,vec3(2.2));}
  void main(){
    float y=v.y+shift.y*.25;
    vec3 c=mix(k(253.,226.,200.),k(150.,205.,236.),smoothstep(.30,.62,y));c=mix(c,k(38.,112.,190.),smoothstep(.52,1.12,y));
    vec2 q=(v-sun)*vec2(asp,1.);float s=length(q);c+=k(255.,226.,180.)*(.55*exp(-s*3.2)+.35*exp(-s*9.));
    vec2 w=vec2(v.x*asp*1.1+shift.x*.3+time*.004,y*4.2);float cl=fbm(w+fbm(w*1.7)*.7);
    c=mix(c,k(255.,248.,240.),smoothstep(.50,.86,cl)*smoothstep(.34,.6,y)*.75);
    vec2 u=vec2((v.x-.5)*asp*fit.x+fit.z+shift.x*.5,(v.y+shift.y*.5)*fit.y);
    vec4 m=ridge(u);float a=m.a,L=m.r,snow=smoothstep(.45,.85,m.b);
    vec3 land=mix(k(34.,66.,104.),k(126.,150.,132.),smoothstep(.05,.75,L)),ice=mix(k(88.,136.,194.),k(255.,246.,232.),smoothstep(.12,.62,L));
    vec3 h=mix(land,ice,snow);h=mix(h,k(178.,210.,232.),smoothstep(.05,1.,m.g)*.72);
    float mist=smoothstep(.55,.05,u.y)*smoothstep(.30,.75,fbm(vec2(u.x*5.+time*.006,u.y*9.)));h=mix(h,k(206.,226.,238.),mist*.55*smoothstep(.12,.32,v.y));
    c=mix(c,h,a);
    c=mix(c,k(12.,44.,88.),smoothstep(foot,foot-.52,v.y+max(v.x-.45,0.)*.16)*.94);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
}));
back.frustumCulled = false; back.renderOrder = -2; scene.add(back);

// ---- Block print: 32 numbers and 12 month names on one sheet
const sheet = document.createElement('canvas'); sheet.width = 2048; sheet.height = 2048;
{
  const g = sheet.getContext('2d'), cw = 256, ch = 300; g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center';
  for (let n = 1; n <= 32; n++) {
    const x = (n - 1) % 8 * cw, y = Math.floor((n - 1) / 8) * ch; g.save(); g.translate(x, y);
    g.lineWidth = 5; g.strokeRect(20, 20, cw - 40, ch - 40); g.lineWidth = 2; g.strokeRect(30, 30, cw - 60, ch - 60);
    for (let i = 0; i < 9; i++) for (const yy of [44, ch - 44]) { g.beginPath(); g.arc(48 + i * 20, yy, 4, 0, 7); g.fill(); }
    g.font = '600 150px Eczar'; g.fillText(neDigits(n), cw / 2, 182); g.restore();
  }
  MONTHS.ne.forEach((m, i) => { g.font = '600 62px Eczar'; g.fillText(m, (i % 6) * 340 + 170, 1290 + Math.floor(i / 6) * 100); });
}
const print = new T.CanvasTexture(sheet); print.anisotropy = 8; print.flipY = false;

// ---- Twelve strings from one high point beyond the frame
const strings = [], flags = [], PEAK = new T.Vector3();
const at = new Float32Array(DAYS * 4), along = new Float32Array(DAYS * 4), info = new Float32Array(DAYS * 4), tint = new Float32Array(DAYS * 3);
const geo = new T.InstancedBufferGeometry(); { const p = new T.PlaneGeometry(1, 1, 9, 10); geo.index = p.index; geo.setAttribute('position', p.attributes.position); }
geo.setAttribute('at', new T.InstancedBufferAttribute(at, 4)); geo.setAttribute('along', new T.InstancedBufferAttribute(along, 4)); geo.setAttribute('info', new T.InstancedBufferAttribute(info, 4)); geo.setAttribute('tint', new T.InstancedBufferAttribute(tint, 3)); geo.instanceCount = DAYS;
const cord = new T.MeshBasicMaterial({ color: '#4b3a34' });
function hang(phone) {
  strings.forEach((s) => { scene.remove(s); s.geometry.dispose(); }); strings.length = 0;
  PEAK.set(phone ? 5.5 : 12.5, phone ? 13.5 : 11.2, -9);
  const f = new Set(FESTIVALS.map((x) => x.i)), v = new T.Vector3(), t = new T.Vector3();
  for (let k = 0; k < 12; k++) {
    // the strings open like a fan
    // this month hangs in front, the months that follow hang behind it
    const q = 1 - ((k - (now.m - 1) + 12) % 12) / 11, x = phone ? mix(-13, -3.1, q ** 0.85) : mix(-27, -6.9, q ** 0.9), z = phone ? mix(-21, 5.6, q) : mix(-24, 5.4, q);
    const a = new T.Vector3(x, 1.7 + Math.hypot(x, 11.5 - z) * Math.tan((phone ? mix(7, 27, q ** 1.2) : mix(4.5, 19.5, q ** 1.15)) * Math.PI / 180), z), sag = mix(1.5, 1.35, q);
    const point = (s, o) => { o.lerpVectors(a, PEAK, s); o.y -= Math.sin(Math.PI * Math.pow(s, 0.82)) * sag; return o; };
    const curve = new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => point(i / 39, new T.Vector3())));
    const tube = new T.Mesh(new T.TubeGeometry(curve, 90, 0.012, 5), cord); scene.add(tube); strings.push(tube);
    const n = LENGTHS[k], length = curve.getLength(), wide = length * 0.93 / n;
    for (let d = 1; d <= n; d++) {
      const i = indexOf(k + 1, d), s = 0.035 + (d - 0.5) / n * 0.93;
      curve.getPointAt(s, v); curve.getTangentAt(s, t);
      const w = Math.min(wide * 0.93, 0.92), special = f.has(i) || (now.inYear && i === now.i);
      at.set([v.x, v.y, v.z, w], i * 4); along.set([t.x, t.y, t.z, (i * 0.618034) % 1], i * 4); info.set([d - 1, k, i, special ? 1 : 0], i * 4);
      const c = CLOTH[i % 5], fade = 0.90 + 0.10 * ((i * 0.7548) % 1); tint.set([c.r * fade, c.g * fade, c.b * fade], i * 3);
      flags[i] = { p: v.clone(), t: t.clone(), w };
    }
  }
  Object.values(geo.attributes).forEach((x) => { x.needsUpdate = true; });
}
const uni = { time: { value: 0 }, print: { value: print }, mouse: { value: new T.Vector2(9, 9) }, gust: { value: 0 }, push: { value: 0 }, asp: { value: 1 }, pick: { value: -1 }, grow: { value: 0 }, clear: { value: 0 }, sun: { value: new T.Vector3(0.48, 0.62, -0.62).normalize() } };
const cloth = new T.Mesh(geo, new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: uni,
  vertexShader: `attribute vec4 at,along,info;attribute vec3 tint;uniform float time,gust,push,asp,pick,grow;uniform vec2 mouse;
  varying vec2 v;varying vec3 N,W,C;varying vec4 I;varying float hot;
  float wind,seed,chosen;vec3 T0,N0;
  vec3 cloth(vec2 q){float d=q.y,w=at.w*(1.+.35*chosen),h=w*1.17;
    float roll=sin(time*.7+at.x*.35+at.z*.2)*.5+.5;
    float calm=1.-.62*chosen;
    float a=(.18+.55*roll*roll+.12*sin(time*1.9+seed*30.)+wind*1.5*push)*calm;      // the whole flag leans with the wind
    vec3 down=normalize(vec3(0.,-1.,0.)*cos(a)+N0*sin(a)),n=normalize(cross(T0,down));
    float s=time*(3.4+seed)+seed*40.,amp=w*(.075+.075*roll+.22*abs(wind))*calm;
    float wave=sin(d*5.2-s+q.x*2.3)*d+.45*sin(d*9.-s*1.7+q.x*5.+seed*9.)*d+.35*sin(q.x*7.+s*.6)*d*d;
    return at.xyz+T0*q.x*w*(1.-.05*d)+down*d*h+n*wave*amp+vec3(0.,-.03*w*(1.-4.*q.x*q.x),0.);}
  void main(){seed=along.w;chosen=(1.-step(.5,abs(info.z-pick)))*grow;hot=chosen;
    T0=along.xyz;N0=normalize(cross(T0,vec3(0.,1.,0.)));if(N0.z>0.)N0=-N0;
    vec4 c=projectionMatrix*viewMatrix*vec4(at.xyz-vec3(0.,at.w*.5,0.),1.);vec2 m=(c.xy/c.w-mouse)*vec2(asp,1.);wind=gust*exp(-dot(m,m)*9.);
    vec2 q=vec2(position.x,.5-position.y);vec3 p=cloth(q),px=cloth(q+vec2(.04,0.))-p,py=cloth(q+vec2(0.,.04))-p;
    N=normalize(cross(px,py));W=p;v=vec2(q.x+.5,q.y);I=info;C=tint;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: `${NOISE}varying vec2 v;varying vec3 N,W,C;varying vec4 I;varying float hot;uniform sampler2D print;uniform vec3 sun;uniform float clear;
  void main(){
    float away=length(cameraPosition-W);if(away<clear)discard; // nothing hangs between you and the chosen flag
    float near=smoothstep(10.,3.,away);
    if(v.y>1.-near*.035*noise(vec2(v.x*60.+I.z,1.)))discard;
    vec2 cell=vec2(mod(I.x,8.),floor(I.x/8.));vec2 u=(cell+clamp(v,.01,.99))*vec2(256.,300.)/2048.;float ink=texture2D(print,u).r;
    vec2 nb=vec2((v.x-.14)/.72,(v.y-.655)/.18);if(all(greaterThan(nb,vec2(0.)))&&all(lessThan(nb,vec2(1.)))){vec2 nc=vec2(mod(I.y,6.),floor(I.y/6.));ink=max(ink,texture2D(print,(nc*vec2(340.,100.)+vec2(0.,1222.)+nb*vec2(340.,100.))/2048.).r);}
    ink*=1.-near*.35*smoothstep(.6,.3,noise(v*38.+I.z));
    float weave=1.+near*.07*(sin(v.x*420.)*sin(v.y*480.));
    float hem=1.-.22*smoothstep(.030,.018,min(min(v.x,1.-v.x),v.y))-.10*smoothstep(.05,.0,v.y);
    vec3 n=normalize(N),V=normalize(cameraPosition-W);if(dot(n,V)<0.)n=-n;
    float front=max(dot(n,sun),0.),through=max(dot(-n,sun),0.);
    vec3 sky=mix(vec3(.50,.46,.44),vec3(.62,.80,1.),n.y*.5+.5);
    vec3 dye=mix(C,C*vec3(.10,.10,.17),ink*.90);
    vec3 c=dye*(sky*.62+vec3(1.,.93,.80)*front*1.15)+pow(dye,vec3(1.25))*vec3(1.,.90,.70)*through*1.9;
    c*=hem*weave;c+=C*.10*hot;
    c=mix(c,vec3(.52,.72,.88),1.-exp(-max(length(cameraPosition-W)-14.,0.)*.016));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`,
}));
cloth.frustumCulled = false; scene.add(cloth);

// ---- Pointer, choosing a flag, flying to it
let W = 1, H = 1, phone = null, over = -1, zoomed = -1, k = 0, look = { x: 0, y: 0 }, moved = false;
const mouse = { x: 0.2, y: 0.4, sx: 9, sy: 9, speed: 0, dir: 1 }, home = { p: new T.Vector3(), l: new T.Vector3() }, eye = new T.Vector3(), aim = new T.Vector3(), tmp = new T.Vector3(), side = new T.Vector3();
function resize(w, h) {
  W = w; H = h; if (phone !== stacked.matches) { phone = stacked.matches; hang(phone); }
  camera.aspect = w / h; camera.fov = phone ? 58 : 42; camera.updateProjectionMatrix(); uni.asp.value = w / h;
  home.p.set(phone ? 0.4 : 0, 1.7, 11.5); home.l.set(phone ? 0.3 : 0.6, phone ? 3.3 : 3.55, 0);
  const u = back.material.uniforms, size = range.image.width / range.image.height * 2, tall = phone ? 0.42 : Math.max(0.50, w / h / size / 0.86); // height of the range on screen
  u.asp.value = w / h; u.foot.value = phone ? 0.70 : 0.57; u.fit.value.set(1 / (tall * size), 1 / tall, phone ? 0.60 : 0.5);
}
const words = (i) => {
  const x = day(i), t = now.inYear && i === now.i;
  $('#what').textContent = x.festival ? x.festival.en : t ? 'Today' : bsText(x, 'en');
  $('#when').textContent = x.festival || t ? `${bsText(x, 'en')}, ${adText(x, 'en')}` : `${adText(x, 'en')}. ${tithiText(x, 'en')}`;
};
$('#today').textContent = `${now.inYear ? 'Today is ' : ''}${bsText(now, 'en')}`; words(now.i);
const button = $('#go');
const fly = (i) => { zoomed = i; $('#one').style.opacity = $('#today').style.opacity = i < 0 ? 1 : 0; button.textContent = i < 0 ? 'Find today' : 'See all the flags'; words(i < 0 ? now.i : i); };
button.onclick = () => fly(zoomed < 0 ? now.i : -1);
const screen = (i) => { const f = flags[i]; tmp.copy(f.p); tmp.y -= f.w * 0.6; tmp.project(camera); return tmp.z > 1 ? null : [(tmp.x * 0.5 + 0.5) * W, (0.5 - tmp.y * 0.5) * H]; };
function nearest(x, y) { let b = -1, bd = 1e9; for (let i = 0; i < DAYS; i++) { const s = screen(i); if (!s) continue; const d = Math.hypot(s[0] - x, s[1] - y), dist = camera.position.distanceTo(flags[i].p), r = flags[i].w * 0.62 / dist / Math.tan(camera.fov * Math.PI / 360) * H / 2; if (d < Math.max(r, 12) && dist < bd) { bd = dist; b = i; } } return b; }
addEventListener('pointermove', (e) => {
  const x = e.clientX / W * 2 - 1, y = 1 - e.clientY / H * 2;
  mouse.speed = Math.min(1.4, mouse.speed + Math.hypot(e.movementX, e.movementY) / 90); if (Math.abs(e.movementX) > 1) mouse.dir = Math.sign(e.movementX);
  mouse.x = x; mouse.y = y; moved = true;
});
let downAt = null;
addEventListener('pointerdown', (e) => { downAt = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
addEventListener('pointerup', (e) => { if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return; const i = nearest(e.clientX, e.clientY); if (i >= 0) fly(i === zoomed ? -1 : i); else if (zoomed >= 0) fly(-1); });
addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) fly(clamp((zoomed < 0 ? now.i : zoomed) + s, 0, DAYS - 1)); if (e.key === 'Escape') fly(-1); });

const tag = $('#tag'), focus = { p: new T.Vector3(), l: new T.Vector3() };
function frame(dt, time) {
  uni.time.value = calm ? 2.4 : time + 2; back.material.uniforms.time.value = time;
  if (mouse.sx > 5) { mouse.sx = mouse.x; mouse.sy = mouse.y; }
  mouse.sx = damp(mouse.sx, mouse.x, 9, dt); mouse.sy = damp(mouse.sy, mouse.y, 9, dt); mouse.speed *= Math.exp(-1.5 * dt);
  uni.mouse.value.set(mouse.sx, mouse.sy); uni.gust.value = damp(uni.gust.value, moved ? mouse.speed : 0, 6, dt); uni.push.value = damp(uni.push.value, mouse.dir, 3, dt);
  look.x = damp(look.x, moved ? mouse.x : 0, 2, dt); look.y = damp(look.y, moved ? mouse.y : 0, 2, dt);

  if (zoomed >= 0) { // stand in front of the chosen flag, above the words
    const f = flags[zoomed]; side.set(-f.t.z, 0, f.t.x).normalize(); if (side.z < 0) side.negate();
    const far = f.w * (phone ? 4.6 : 4.4), c = tmp.copy(f.p); c.y -= f.w * 0.62;
    focus.p.copy(c).addScaledVector(side, far); focus.p.y -= f.w * 0.35;
    const right = side.clone().cross(new T.Vector3(0, 1, 0)).negate().multiplyScalar(phone ? 0 : f.w * 0.12); focus.l.copy(c).sub(right); focus.p.sub(right.multiplyScalar(0.4)); focus.l.y -= f.w * (phone ? 0.9 : 0.26);
  }
  k = damp(k, zoomed >= 0 ? 1 : 0, 2.2, dt); const e = k * k * (3 - 2 * k);
  eye.copy(home.p); eye.x += look.x * 0.9; eye.y += look.y * 0.35; aim.copy(home.l); aim.x += look.x * 0.5;
  camera.position.lerpVectors(eye, focus.p, e); camera.lookAt(aim.lerp(focus.l, e)); camera.updateMatrixWorld();
  back.material.uniforms.shift.value.set(camera.position.x * 0.012, (camera.position.y - 1.7) * 0.006 - look.y * 0.01);
  tmp.copy(uni.sun.value).multiplyScalar(90).add(camera.position).project(camera); back.material.uniforms.sun.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5);

  const was = over; over = moved && k < 0.3 && uni.gust.value < 1.2 ? nearest((mouse.x * 0.5 + 0.5) * W, (0.5 - mouse.y * 0.5) * H) : -1;
  if (over !== was && zoomed < 0) words(over >= 0 ? over : now.i);
  const chosen = zoomed >= 0 ? zoomed : over; if (chosen >= 0 && uni.pick.value !== chosen) { uni.pick.value = chosen; uni.grow.value = 0; }
  uni.grow.value = damp(uni.grow.value, chosen >= 0 ? 1 : 0, 8, dt);
  const mark = zoomed >= 0 ? -1 : over >= 0 ? over : now.inYear ? now.i : -1, s = mark >= 0 && screen(mark); // name the flag under the pointer, or today's
  tag.style.opacity = s && s[1] > 60 ? 1 : 0;
  if (s) { const x = day(mark); tag.textContent = mark === now.i ? 'Today' : x.festival ? x.festival.en : `${x.d} ${MONTHS.en[x.m - 1]}`; const f = flags[mark], h = f.w * 0.75 / camera.position.distanceTo(f.p) / Math.tan(camera.fov * Math.PI / 360) * H / 2; tag.style.transform = `translate(${clamp(s[0] - tag.offsetWidth / 2, 8, W - tag.offsetWidth - 8)}px,${s[1] + h + 6}px)`; }
  uni.clear.value = zoomed >= 0 ? camera.position.distanceTo(flags[zoomed].p) - flags[zoomed].w * 1.6 : damp(uni.clear.value, 0, 3, dt);
  gl.render(scene, camera);
}
loop(gl, resize, frame);
document.documentElement.dataset.ready = 1;
