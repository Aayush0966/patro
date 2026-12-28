// The Wheel: a gold and enamel drum. Every panel is a real month of 2083, and the Sun is inside.
import * as T from './shared/vendor/three.min.js';
import { $, calm, clamp, damp, drag, loop, mix, NOISE, ramp, renderer, scrolled, stacked } from './shared/kit.js';
import { adText, bsText, day, FESTIVALS, indexOf, LENGTHS, MONTHS, neDigits, today } from './shared/patro.js';

const TAU = Math.PI * 2, STEP = TAU / 12, R = 1.62, TALL = 2.2;
// Enamel for each month, and the pale tint its panel throws on the room.
const ENAMEL = ['#0f7f86', '#12806a', '#3d8a45', '#8d9a2b', '#d99a1c', '#e2701f', '#d23a2a', '#b81d44', '#8f2163', '#59308a', '#2b3f99', '#125f9c'];
const ROOM = ['#c4e6e2', '#c8e8d5', '#dcebc8', '#f0ecc3', '#fbe3b0', '#fbd7b4', '#f9cdbd', '#f6c9cc', '#efcbdc', '#dccdec', '#ccd3f1', '#c5def1'];
const now = today(), MT = Math.min;

const canvas = $('#c'), gl = renderer(canvas);
gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 0.1, 80), drum = new T.Group(), rig = new T.Group();
scene.add(rig); rig.add(drum);
await Promise.all([document.fonts.load('100px Yatra', 'पुस'), document.fonts.load('100px Yatra', 'Poush')]);

// ---- Panels: one drawing per month, made twice: colour, and relief (height, roughness, metal)
const PW = gl.capabilities.maxTextureSize >= 8192 && innerWidth > 820 ? 640 : 340, PH = Math.round(PW * TALL / (R * STEP));
const sheet = () => { const c = document.createElement('canvas'); c.width = PW * 12; c.height = PH; return c; };
const colourSheet = sheet(), reliefSheet = sheet();
function drawPanels(cv, relief) {
  const g = cv.getContext('2d'), u = PW / 640, H = PH / u;
  const gold = relief ? 'rgb(255,58,255)' : '#ffd98f', stone = relief ? 'rgb(225,20,0)' : '#d81f2c', cut = relief ? 'rgb(60,40,0)' : null;
  for (let m = 0; m < 12; m++) {
    g.save(); g.scale(u, u); g.translate(m * 640, 0);
    g.beginPath(); g.rect(0, 0, 640, H); g.clip();
    if (relief) { g.fillStyle = 'rgb(105,34,0)'; g.fillRect(0, 0, 640, H); } else {
      const c = new T.Color(ENAMEL[m]), hsl = {}; c.getHSL(hsl);
      const tone = (l, s = 1) => '#' + new T.Color().setHSL(hsl.h, clamp(hsl.s * s), clamp(hsl.l * l)).getHexString();
      const a = g.createRadialGradient(320, H * 0.42, 40, 320, H * 0.5, H * 0.62);
      a.addColorStop(0, tone(1.32)); a.addColorStop(0.55, tone(0.95)); a.addColorStop(1, tone(0.5, 1.05));
      g.fillStyle = a; g.fillRect(0, 0, 640, H);
    }
    // fine wave lines under the enamel
    g.lineWidth = 1.6; g.strokeStyle = relief ? 'rgba(150,34,0,.5)' : 'rgba(255,255,255,.10)';
    for (let k = 0; k < H / 26; k++) { g.beginPath(); for (let a = 0; a <= 640; a += 8) { const y = k * 26 + Math.sin(a / 640 * TAU * 4 + (k % 2) * Math.PI) * 9; a ? g.lineTo(a, y) : g.moveTo(a, y); } g.stroke(); }
    // frame: a cusped arch over a straight body
    const arch = (inset) => {
      const l = 46 + inset, r = 640 - l, base = H - 46 - inset, spring = 250, top = 46 + inset, n = 5;
      g.beginPath(); g.moveTo(l, base); g.lineTo(l, spring);
      for (let k = 1; k <= n * 16; k++) { const t = k / (n * 16), an = Math.PI * (1 - t), lobe = Math.abs(Math.sin(t * Math.PI * n)); const k2 = 0.90 + 0.10 * lobe; g.lineTo(320 + Math.cos(an) * (320 - l) * k2, spring - Math.sin(an) * (spring - top) * k2); }
      g.lineTo(r, base); g.closePath();
    };
    g.strokeStyle = gold; g.lineJoin = 'round';
    g.lineWidth = 11; arch(0); g.stroke(); g.lineWidth = 3.5; arch(19); g.stroke();
    // corner flowers outside the arch
    for (const sx of [1, -1]) { g.save(); g.translate(320 + sx * 262, 60); for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, 19, 7, 15, 0, 0, TAU); g.fillStyle = gold; g.fill(); } g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fillStyle = stone; g.fill(); g.restore(); }
    // names
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = gold;
    let size = 244; do { size -= 4; g.font = `${size}px Yatra`; } while (g.measureText(MONTHS.ne[m]).width > 452);
    g.fillText(MONTHS.ne[m], 320, 398); g.font = '66px Yatra'; g.fillText(MONTHS.en[m], 320, 560);
    // the month itself, Sunday first
    const first = day(indexOf(m + 1, 1)).weekday, weeks = Math.ceil((first + LENGTHS[m]) / 7), cw = 74, ch = MT(150, (H - 46 - 700) / weeks), x0 = 320 - cw * 3, y0 = 690;
    for (let d = 1; d <= LENGTHS[m]; d++) {
      const s = first + d - 1, x = x0 + (s % 7) * cw, y = y0 + Math.floor(s / 7) * ch, i = indexOf(m + 1, d);
      const f = FESTIVALS.some((q) => q.i === i), t = now.inYear && i === now.i;
      if (f || t) { g.beginPath(); g.arc(x, y, 39, 0, TAU); g.fillStyle = gold; g.fill(); if (f) { g.beginPath(); g.arc(x, y, 33, 0, TAU); g.fillStyle = stone; g.fill(); } }
      g.font = '56px Yatra'; g.fillStyle = t && !f ? (cut || '#3a1030') : gold; g.fillText(neDigits(d), x, y + 19);
    }
    g.restore();
  }
}
drawPanels(colourSheet, false); drawPanels(reliefSheet, true);
const tex = (c, srgb) => { const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; return t; };
const map = tex(colourSheet, true), relief = tex(reliefSheet, false);

// ---- Materials
const gold = new T.MeshStandardMaterial({ color: new T.Color().setRGB(1, 0.69, 0.27), metalness: 1, roughness: 0.2 });
const goldSoft = new T.MeshStandardMaterial({ color: new T.Color().setRGB(0.92, 0.58, 0.2), metalness: 1, roughness: 0.42 });
const enamel = new T.MeshPhysicalMaterial({ map, metalnessMap: relief, roughnessMap: relief, bumpMap: relief, metalness: 1, roughness: 1, bumpScale: 2.2, clearcoat: 0.3, clearcoatRoughness: 0.06 });
const gem = (hex) => new T.MeshPhysicalMaterial({ color: hex, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 });
const coral = gem('#d3202b'), turquoise = gem('#17a7a0'), lapis = gem('#1f3fa8');

// ---- Geometry helpers
const lathe = (pts, seg = 96) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);
function smooth(pts, per = 7) { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal'); return c.getPoints(pts.length * per).map((p) => [Math.max(p.x, 0.0001), p.y]); }
const tmp = new T.Object3D();
function ringOf(geo, mat, n, set) { const m = new T.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { tmp.position.set(0, 0, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); set(tmp, i / n * TAU, i); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); } return m; }
const bead = new T.SphereGeometry(1, 20, 14);
function petal() { // one lotus petal, tip up and curling out
  const g = new T.SphereGeometry(1, 20, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), w = Math.pow(Math.max(1 - y * y, 0), 0.12) * (1 - 0.42 * Math.max(y, 0) ** 2), up = (y + 1) / 2; p.setXYZ(i, p.getX(i) * w, y, p.getZ(i) * 0.34 + up ** 2.4 * 0.75 - 0.2 * Math.abs(p.getX(i)) ** 2); }
  g.computeVertexNormals(); return g;
}
const leaf = petal();

// ---- Twelve segments that can move apart
const inside = new T.MeshStandardMaterial({ color: '#c0591c', metalness: 0.35, roughness: 0.55, side: T.BackSide });
const segs = [], H2 = TALL / 2, wide = STEP * 0.955;
for (let m = 0; m < 12; m++) {
  const g = new T.Group(), geo = new T.CylinderGeometry(R, R, TALL, 14, 1, true, -wide / 2, wide), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, (m + 0.004 + uv.getX(i) * 0.992) / 12);
  const front = new T.Mesh(geo, enamel), back = new T.Mesh(new T.CylinderGeometry(R - 0.05, R - 0.05, TALL, 14, 1, true, -wide / 2, wide), inside);
  g.add(front, back);
  for (const s of [-1, 1]) {
    const post = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, TALL + 0.06, 14), gold); post.position.set(Math.sin(s * STEP * 0.487) * R, 0, Math.cos(STEP * 0.487) * R); g.add(post);
    const rail = new T.Mesh(new T.TorusGeometry(R, 0.042, 10, 14, STEP * 0.975).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2 + 0).rotateY(0), gold); rail.rotation.y = Math.PI - STEP * 0.4875 + Math.PI; rail.position.y = s * H2; g.add(rail);
  }
  drum.add(g); segs.push(g);
}
{ // torus arcs start at +x; bring them to the front of each panel
  segs.forEach((g) => g.children.forEach((c) => { if (c.geometry.type === 'TorusGeometry') { c.geometry.dispose(); c.geometry = new T.TorusGeometry(R, 0.042, 10, 14, STEP * 0.975).rotateX(Math.PI / 2).rotateY(Math.PI / 2 - Math.PI + STEP * 0.4875); c.rotation.y = 0; } }));
}

// ---- Crown and base
const crown = new T.Group(), base = new T.Group(); drum.add(crown, base);
const band = (g, y, s) => {
  g.add(new T.Mesh(lathe(smooth([[R - 0.02, y], [R + 0.09, y + s * 0.02], [R + 0.13, y + s * 0.10], [R + 0.05, y + s * 0.17], [R + 0.05, y + s * 0.40], [R + 0.14, y + s * 0.47], [R + 0.13, y + s * 0.56], [R - 0.06, y + s * 0.62]]), 128), gold));
  g.add(ringOf(bead, gold, 84, (o, a) => { o.position.set(Math.sin(a) * (R + 0.11), y + s * 0.055, Math.cos(a) * (R + 0.11)); o.scale.setScalar(0.046); }));
  for (const [k, mat] of [[0, coral], [1, turquoise], [2, lapis]]) g.add(ringOf(bead, mat, 12, (o, a) => { a += (k + 0.0) * TAU / 36; o.position.set(Math.sin(a) * (R + 0.05), y + s * 0.285, Math.cos(a) * (R + 0.05)); o.rotation.y = a; o.scale.set(0.105, 0.078, 0.06); }));
  g.add(ringOf(new T.TorusGeometry(1, 0.17, 10, 28), gold, 36, (o, a) => { o.position.set(Math.sin(a) * (R + 0.055), y + s * 0.285, Math.cos(a) * (R + 0.055)); o.rotation.y = a; o.scale.set(0.112, 0.085, 0.09); }));
};
band(crown, H2 + 0.03, 1); band(base, -H2 - 0.03, -1);
const Y = H2 + 0.62;
crown.add(ringOf(leaf, gold, 24, (o, a) => { o.position.set(Math.sin(a) * (R - 0.10), Y + 0.13, Math.cos(a) * (R - 0.10)); o.rotation.set(0.12, a, 0, 'YXZ'); o.scale.set(0.2, 0.26, 0.2); }));
crown.add(ringOf(leaf, goldSoft, 24, (o, a) => { a += TAU / 48; o.position.set(Math.sin(a) * (R - 0.24), Y + 0.22, Math.cos(a) * (R - 0.24)); o.rotation.set(-0.05, a, 0, 'YXZ'); o.scale.set(0.18, 0.26, 0.18); }));
// roof and gajur, the gold pinnacle of a Nepali temple
crown.add(new T.Mesh(lathe(smooth([[R - 0.12, Y - 0.02], [R - 0.3, Y + 0.16], [1.0, Y + 0.38], [0.62, Y + 0.62], [0.42, Y + 0.80], [0.36, Y + 0.90]]), 128), gold));
crown.add(new T.Mesh(lathe(smooth([[0.36, Y + 0.88], [0.44, Y + 0.93], [0.36, Y + 1.0], [0.22, Y + 1.05], [0.30, Y + 1.17], [0.37, Y + 1.32], [0.28, Y + 1.47], [0.13, Y + 1.55], [0.17, Y + 1.61], [0.12, Y + 1.68], [0.055, Y + 1.78], [0.03, Y + 1.98], [0.001, Y + 2.16]]), 64), gold));
crown.add(ringOf(leaf, gold, 12, (o, a) => { o.position.set(Math.sin(a) * 0.33, Y + 0.97, Math.cos(a) * 0.33); o.rotation.set(0.35, a, 0, 'YXZ'); o.scale.set(0.09, 0.13, 0.1); }));
base.add(ringOf(leaf, gold, 24, (o, a) => { o.position.set(Math.sin(a) * (R - 0.10), -Y - 0.13, Math.cos(a) * (R - 0.10)); o.rotation.set(-0.12, a, 0, 'YXZ'); o.scale.set(0.2, -0.26, 0.2); }));
base.add(new T.Mesh(lathe(smooth([[R - 0.12, -Y + 0.02], [R - 0.3, -Y - 0.14], [0.8, -Y - 0.28], [0.3, -Y - 0.38], [0.2, -Y - 0.5], [0.27, -Y - 0.6], [0.13, -Y - 0.72], [0.001, -Y - 0.92]]), 96), gold));
gold.side = T.DoubleSide;

// ---- The Sun
const sun = new T.Mesh(new T.SphereGeometry(1, 64, 48), new T.ShaderMaterial({
  uniforms: { time: { value: 0 }, on: { value: 0 } }, toneMapped: false,
  vertexShader: 'varying vec3 P,N;void main(){P=position;N=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `${NOISE}varying vec3 P,N;uniform float time,on;
  void main(){float f=max(N.z,0.);vec2 q=vec2(atan(P.z,P.x)*2.,P.y*3.);float n=fbm(P.xy*3.2+P.z*2.1+time*.05+fbm(P.yz*4.-time*.04)*1.4);
    vec3 a=vec3(1.,.93,.66),b=vec3(1.,.55,.10),c=vec3(.86,.13,.05);
    vec3 col=mix(c,b,smoothstep(.0,.55,f+n*.25));col=mix(col,a,smoothstep(.45,1.05,f*.85+n*.42));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`,
}));
const glow = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { on: { value: 0 }, time: { value: 0 }, size: { value: 1 } }, toneMapped: false,
  vertexShader: 'varying vec2 v;uniform float size;void main(){v=position.xy;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy*7.5*size,0.,0.));}',
  fragmentShader: `${NOISE}varying vec2 v;uniform float on,time;void main(){float r=length(v)*7.5;float g=exp(-max(r-1.05,0.)*1.7)*.62+exp(-max(r-1.05,0.)*.5)*.13;g*=smoothstep(7.5,4.,r);gl_FragColor=vec4(vec3(1.,.50,.16)*g*on+dither(gl_FragCoord.xy),1.);}`,
}));
const lamp = new T.PointLight(new T.Color(1, 0.62, 0.28), 0, 30, 1.6);
rig.add(sun, glow, lamp);

// ---- Room: backdrop, the year in huge numerals behind the drum, soft shadow
const room = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tint: { value: new T.Color(ROOM[0]) }, deep: { value: new T.Color(ENAMEL[0]) }, open: { value: 0 }, at: { value: new T.Vector2(0.5, 0.5) }, asp: { value: 1 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `${NOISE}varying vec2 v;uniform vec3 tint,deep;uniform float open,asp;uniform vec2 at;
  void main(){float d=length((v-at)*vec2(asp,1.));
    vec3 day=mix(mix(tint,vec3(1.),.62),mix(tint,deep,.10),smoothstep(.05,1.15,d));day=mix(day,day*mix(vec3(1.),tint,.55),smoothstep(.5,0.,v.y));
    vec3 dusk=mix(vec3(.30,.03,.045),mix(vec3(.055,.008,.045),deep*.10,.35),smoothstep(0.,.95,d));
    gl_FragColor=vec4(mix(day,dusk,open),1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
}));
room.frustumCulled = false; room.renderOrder = -3; scene.add(room);
const yearCanvas = document.createElement('canvas'); yearCanvas.width = 2048; yearCanvas.height = 900;
{ const g = yearCanvas.getContext('2d'); g.font = '760px Yatra'; g.textAlign = 'center'; g.fillStyle = '#fff'; const w = g.measureText('२०८३').width; g.font = `${760 * Math.min(1, 1960 / w)}px Yatra`; g.fillText('२०८३', 1024, 690); }
const year = new T.Mesh(new T.PlaneGeometry(20.48, 9), new T.MeshBasicMaterial({ map: tex(yearCanvas, false), transparent: true, depthWrite: false, toneMapped: false }));
year.position.set(0, 0.15, -5); year.renderOrder = -2; scene.add(year);
const shadow = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { c: { value: new T.Color() }, a: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform vec3 c;uniform float a;void main(){float r=length(v);gl_FragColor=vec4(c,a*(.62*exp(-r*r*14.)+.2*exp(-r*r*4.))*smoothstep(1.,.7,r));
  #include <colorspace_fragment>
}` }));
shadow.position.y = -Y - 1.35; shadow.renderOrder = -1; rig.add(shadow);

// ---- Studio light, baked into reflections
{
  const s = new T.Scene(), dome = new T.Mesh(new T.SphereGeometry(20, 32, 24), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.10,.035,.05),vec3(.78,.50,.46),smoothstep(-.7,.05,y));c=mix(c,vec3(1.2,1.05,1.),smoothstep(0.,.9,y));c*=mix(.22,1.,smoothstep(.12,.42,abs(fract(atan(p.x,p.z)/6.2831853*3.+.12)-.5)));gl_FragColor=vec4(c,1.);}` }));
  const card = (x, y, z, w, h, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color().setRGB(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(dome); card(-10, 3, 6, 2.2, 13, [7, 6.5, 6]); card(10, 1, 5, 1.6, 12, [6.5, 4.6, 3.6]); card(2, 11, 3, 9, 5, [7, 6.6, 6.4]); card(5, -7, 9, 7, 2, [2.6, 0.7, 0.6]); card(0, 3, -12, 12, 5, [1.6, 2.0, 2.8]);
  const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(s, 0.012).texture;
}
const key = new T.DirectionalLight('#fff1e2', 1.5); key.position.set(-4, 6, 8); scene.add(key);

// ---- State and controls
let turn = calm ? now.m - 1 : now.m - 1 - 9, goal = now.m - 1, speed = 0, held = false, p = 0, W = 1, H = 1, half = 1, phone = false, said = -1;
const DIST = 15, tint = new T.Color(ROOM[now.m - 1]), deep = new T.Color(ENAMEL[now.m - 1]), ink = new T.Color(), look = { x: 0, y: 0 }, wrap = (n) => ((n % 12) + 12) % 12;
$('#today').textContent = `${now.inYear ? 'Today is ' : ''}${bsText(now, 'en')}`;
function resize(w, h) { W = w; H = h; phone = stacked.matches; camera.aspect = w / h; camera.updateProjectionMatrix(); half = Math.tan(camera.fov * Math.PI / 360); room.material.uniforms.asp.value = w / h; }
const spin = (k) => { goal = Math.round(goal) + k; speed = 0; };
drag({
  start: () => { held = true; speed = 0; },
  move: (dx) => { const s = -dx / (Math.min(W, H * 1.2) * 0.105); goal += s; speed = mix(speed, s, 0.5); },
  end: () => { held = false; goal = Math.round(goal + clamp(speed * 9, -14, 14)); },
  tap: (e) => { const x = (e.clientX / W * 2 - 1) * half * W / H * DIST - rig.position.x, a = Math.asin(clamp(x / (R * rig.scale.x), -1, 1)); if (Math.abs(x) < R * 1.05) spin(Math.round(a / STEP)); },
});
addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) spin(s); });
addEventListener('pointermove', (e) => { look.x = e.clientX / W * 2 - 1; look.y = e.clientY / H * 2 - 1; });
$('#now').onclick = () => { const m = now.m - 1; goal = m + Math.round((goal - m) / 12) * 12; };
const short = (x) => adText(x, 'en').replace(/ \d{4}$/, '');
function say(m) {
  if (m === said) return; said = m;
  const a = day(indexOf(m + 1, 1)), b = day(indexOf(m + 1, LENGTHS[m])), f = FESTIVALS.filter((x) => x.m === m + 1).map((x) => x.en);
  const list = f.length > 1 ? `${f.slice(0, -1).join(', ')} and ${f.at(-1)}` : f[0];
  $('#name').textContent = MONTHS.en[m]; $('#span').textContent = `${short(a)} to ${short(b)}`; $('#fest').textContent = list || `${LENGTHS[m]} days`;
  $('#big').textContent = `${MONTHS.en[m]} has ${LENGTHS[m]} days`;
  $('#about').textContent = `It runs from ${adText(a, 'en')} to ${adText(b, 'en')}. ${f.length ? `Look for ${list}.` : 'No festival is marked here.'}`;
  $('#tkey').style.display = now.inYear && now.m === m + 1 ? '' : 'none';
}

function frame(dt, time) {
  p = damp(p, scrolled(), 6, dt);
  const near = ramp(p, 0.10, 0.36) * (1 - ramp(p, 0.52, 0.74)), open = ramp(p, 0.56, 0.95);
  turn = damp(turn, goal, held ? 18 : 2.6, dt);
  const m = wrap(Math.round(turn)); say(m);
  $('#one').classList.toggle('on', p < 0.14); $('#read').classList.toggle('on', p < 0.14);
  $('#two').classList.toggle('on', p > 0.28 && p < 0.58); $('#three').classList.toggle('on', p > 0.78);

  $('#today').style.opacity = near > 0.3 && open < 0.5 ? 0 : 1;
  tint.lerp(ink.set(ROOM[m]), calm ? 1 : 1 - Math.exp(-3.5 * dt)); deep.lerp(ink.set(ENAMEL[m]), calm ? 1 : 1 - Math.exp(-3.5 * dt));
  document.body.style.setProperty('--ink', open > 0.45 ? '#ffeeda' : '#3a1030');

  // where the drum stands
  const hw = half * DIST * W / H, hh = half * DIST;
  const s0 = phone ? Math.min(hw / 2.1, hh / 6.7) : Math.min(hh / 4.05, hw / 5.2), s1 = phone ? hw / 1.9 : Math.min(hh / 1.62, hw * 0.36), s2 = phone ? hw / 3.95 : Math.min(hh / 4.1, hw / 7);
  const s = mix(mix(s0, s1, near), s2, open), x = phone ? 0 : hw * (0.58 * near + 0.40 * open), y0 = phone ? hh * 0.42 - 3.88 * s0 : -hh * 0.10, y1 = phone ? hh * 0.41 - 3.88 * s1 : -hh * 0.02;
  rig.scale.setScalar(s); rig.position.set(x, mix(mix(y0, y1, near), phone ? -hh * 0.22 : -hh * 0.03, open), 0);
  rig.rotation.x = mix(0.06 + look.y * 0.03, 0.42 + look.y * 0.08, open); rig.rotation.y = look.x * mix(0.05, 0.12, open);
  rig.rotation.z = -0.16 * open;
  drum.rotation.y = -turn * STEP - time * 0.05 * open;

  // open: the months move out, the crown lifts, the Sun shows
  const out = open * 1.55;
  segs.forEach((g, i) => { const a = i * STEP, wave = ramp(open, i % 2 * 0.08, 0.9 + i % 2 * 0.08); g.rotation.y = a; g.position.set(Math.sin(a) * out * wave, 0, Math.cos(a) * out * wave); g.scale.setScalar(1 - 0.18 * open); });
  crown.position.y = open * 1.5; base.position.y = -open * 1.5; crown.scale.setScalar(1 - 0.35 * open); base.scale.setScalar(1 - 0.35 * open);
  const lit = ramp(open, 0.08, 0.7); sun.scale.setScalar(mix(0.7, 1.12, lit)); sun.visible = glow.visible = open > 0.01;
  sun.material.uniforms.time.value = time; glow.material.uniforms.on.value = lit; lamp.intensity = lit * 16; glow.material.uniforms.size.value = rig.scale.x;
  scene.environmentIntensity = mix(1.0, 0.72, open); key.intensity = mix(1.5, 1.1, open);
  shadow.material.uniforms.a.value = (1 - open) * (1 - near) * (phone ? 0 : 1); shadow.material.uniforms.c.value.copy(deep).multiplyScalar(0.35);

  const u = room.material.uniforms; u.tint.value.copy(tint); u.deep.value.copy(deep); u.open.value = open;
  u.at.value.set(rig.position.x / hw * 0.5 + 0.5, rig.position.y / hh * 0.5 + 0.55);
  const back = (DIST + 5) / DIST, ys = phone ? hh * back * 1.5 / 9 : hw * back * 1.95 / 20.48;
  year.scale.setScalar(ys); year.position.x = -look.x * 0.25; year.position.y = phone ? rig.position.y : hh * 0.16; year.material.color.copy(deep).lerp(tint, 0.62); year.material.opacity = 0.8 * (1 - ramp(near + open, 0, 0.5)); year.visible = year.material.opacity > 0.01;
  camera.position.set(0, 0, DIST);
  gl.render(scene, camera);
}
loop(gl, resize, frame);
document.documentElement.dataset.ready = 1;
