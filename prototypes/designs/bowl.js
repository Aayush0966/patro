// The Singing Bowl: the rim is the year. Rub it and the bowl sings, and the months colour the water.
import * as T from './shared/vendor/three.min.js';
import { $, calm, clamp, damp, loop, mix, NOISE, renderer, stacked } from './shared/kit.js';
import { adText, bsText, day, DAYS, FESTIVALS, indexOf, LENGTHS, MONTHS, today } from './shared/patro.js';

const TAU = Math.PI * 2, now = today(), canvas = $('#c'), gl = renderer(canvas), scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, 0.1, 80), rig = new T.Group();
gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
scene.add(rig);
// Each month's ink, in an order that blends well with its neighbours
const INK = ['#e8455c', '#f4793b', '#7fbf4d', '#1fa184', '#1c86b8', '#f2a13a', '#f7c22f', '#c65b8f', '#5d4bb0', '#5aa9dd', '#e35a9a', '#d42a4a'].map((c) => new T.Color(c));
const R0 = 2.24, R1 = 2.64, WATER = -0.34, WR = 2.19;
const angleOf = (i) => (i + 0.5) / DAYS * TAU; // clockwise from the far side, like a clock
await document.fonts.load('100px Tiro', 'पुस');

// ---- Rim: names, a tick for every day, a coral dot for every festival
const RW = Math.min(8192, gl.capabilities.maxTextureSize, innerWidth > 640 ? 8192 : 4096), RH = Math.round(RW * (R1 - R0) / (TAU * (R0 + R1) / 2));
function rimSheet(kind) {
  const c = document.createElement('canvas'); c.width = RW; c.height = RH; const g = c.getContext('2d'), s = RH / 214;
  g.fillStyle = '#fff'; g.fillRect(0, 0, RW, RH);
  g.fillStyle = kind === 'relief' ? '#000' : '#3a1c0c';
  const X = (i) => (i / DAYS) * RW;
  for (let i = 0; i < DAYS; i++) { const first = day(i).d === 1, five = day(i).d % 5 === 0; g.fillRect(X(i) - (first ? 2.2 : 1) * s, 8 * s, (first ? 4.4 : 2) * s, (first ? 198 : five ? 34 : 22) * s); }
  g.fillRect(0, 4 * s, RW, 2.5 * s); g.fillRect(0, 207 * s, RW, 2.5 * s);
  g.textAlign = 'center'; g.font = `${104 * s}px Tiro`;
  for (let m = 0; m < 12; m++) {
    const i = indexOf(m + 1, 1) + LENGTHS[m] / 2, far = Math.cos(i / DAYS * TAU) > 0;
    g.save(); g.translate(X(i), 122 * s); if (!far) g.rotate(Math.PI); g.fillText(MONTHS.ne[m], 0, 30 * s); g.restore();
  }
  for (const f of FESTIVALS) { const x = X(f.i + 0.5); g.fillStyle = kind === 'relief' ? '#fff' : '#d81f33'; g.beginPath(); g.arc(x, 186 * s, 13 * s, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = kind === 'relief' ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = 16; t.wrapS = T.RepeatWrapping; return t;
}
function dimples() { // hammer marks
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, 1024, 1024); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { const x = r() * 1024, y = r() * 1024, q = 17 + r() * 22; for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { if (x + dx < -40 || x + dx > 1064 || y + dy < -40 || y + dy > 1064) continue; const a = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); a.addColorStop(0, 'rgba(40,40,40,.85)'); a.addColorStop(0.75, 'rgba(120,120,120,.55)'); a.addColorStop(0.9, 'rgba(215,215,215,.5)'); a.addColorStop(1, 'rgba(136,136,136,0)'); g.fillStyle = a; g.beginPath(); g.arc(x + dx, y + dy, q, 0, 7); g.fill(); } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 1); t.anisotropy = 8; return t;
}
const bronze = (o) => new T.MeshStandardMaterial({ color: new T.Color().setRGB(0.92, 0.50, 0.17), metalness: 1, roughness: 0.27, ...o });
const smooth = (pts) => new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal').getPoints(70).map((p) => new T.Vector2(Math.max(p.x, 0.0001), p.y));
const marks = dimples();
const outer = new T.Mesh(new T.LatheGeometry(smooth([[0, -1.78], [1.1, -1.78], [1.75, -1.6], [2.3, -1.05], [2.56, -0.42], [2.66, -0.10], [R1 + 0.015, 0]]), 200), bronze({ bumpMap: marks, bumpScale: 2.2, roughness: 0.33 }));
const inner = new T.Mesh(new T.LatheGeometry(smooth([[R0, 0], [R0 - 0.03, -0.12], [2.18, -0.5], [1.85, -1.1], [1.2, -1.5], [0, -1.6]]), 160), bronze({ side: T.DoubleSide, color: new T.Color().setRGB(0.80, 0.44, 0.17), bumpMap: marks, bumpScale: 1.8, roughness: 0.38 }));
const rimGeo = new T.RingGeometry(R0, R1, 256, 6); // slightly domed, and mapped by angle
{ const p = rimGeo.attributes.position, uv = rimGeo.attributes.uv, ix = rimGeo.index.array; for (let i = 0; i < p.count; i++) { const seg = i % 257, ring = Math.floor(i / 257), a = seg / 256 * TAU, k = ring / 6, r = mix(R0, R1, k); p.setXYZ(i, Math.sin(a) * r, 0.045 * Math.sin(k * Math.PI), -Math.cos(a) * r); uv.setXY(i, seg / 256, k); } for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } rimGeo.computeVertexNormals(); }
const rim = new T.Mesh(rimGeo, bronze({ map: rimSheet('colour'), bumpMap: rimSheet('relief'), bumpScale: 2.5, roughness: 0.24, side: T.DoubleSide }));
outer.castShadow = rim.castShadow = true; outer.receiveShadow = rim.receiveShadow = inner.receiveShadow = true;
rig.add(outer, inner, rim);
// red ring cushion
const stitch = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#b01c30'; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { g.save(); g.translate(i * 64 + (j ? 32 : 0) + 16, j * 64 + 32); g.fillStyle = '#e9b04a'; for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, 10, 3.6, 8, 0, 0, 7); g.fill(); } g.restore(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 2); t.anisotropy = 8; return t; })();
const cushion = new T.Mesh(new T.TorusGeometry(1.62, 0.44, 28, 120).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ map: stitch, roughness: 0.75 })); cushion.position.y = -1.86; cushion.scale.y = 0.72; cushion.castShadow = cushion.receiveShadow = true; rig.add(cushion);

// ---- Mallet
const mallet = new T.Group(), wood = new T.MeshStandardMaterial({ color: '#7a4424', roughness: 0.42 }), felt = new T.MeshStandardMaterial({ color: '#c2203a', roughness: 0.95 });
mallet.add(new T.Mesh(new T.LatheGeometry(smooth([[0, 3.0], [0.13, 2.96], [0.155, 2.7], [0.12, 2.3], [0.13, 1.2], [0.15, 0.5]]), 32), wood), new T.Mesh(new T.LatheGeometry(smooth([[0.15, 1.12], [0.215, 1.05], [0.225, 0.3], [0.215, -0.5], [0.16, -0.6], [0, -0.62]]), 32), felt));
const goldBand = new T.Mesh(new T.TorusGeometry(0.175, 0.03, 10, 32).rotateX(Math.PI / 2), bronze({})); goldBand.position.y = 1.13; mallet.add(goldBand);
mallet.traverse((m) => { m.castShadow = true; }); rig.add(mallet);

// ---- Water you can stir: a small fluid simulation carrying twelve inks
const target = (n) => new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
const pair = (n) => ({ a: target(n), b: target(n), swap() { [this.a, this.b] = [this.b, this.a]; } });
const flow = pair(160), press = pair(160), dye = pair(innerWidth > 640 ? 640 : 448), curl = target(160), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new T.Mesh(new T.PlaneGeometry(2, 2)), lab = new T.Scene(); sheet.frustumCulled = false; lab.add(sheet);
const step = (body, uniforms) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `${NOISE}varying vec2 v;uniform float dt;${body}` });
const run = (m, to) => { sheet.material = m; gl.setRenderTarget(to); gl.render(lab, flat); gl.setRenderTarget(null); };
const u = (value) => ({ value }), dtU = u(0.016), SPLAT = 'uniform vec2 at;uniform float size;float blob(){vec2 d=v-at;return exp(-dot(d,d)/size);}', IN = 'float inside(vec2 p){return smoothstep(.5,.485,length(p-.5));}';
const TARGET = `uniform vec3 ink[12];uniform float time;
  vec3 wheel(vec2 p,float twist){vec2 q=p-.5;float r=length(q)*2.;float a=atan(q.x,q.y)/6.2831853+twist*(1.-r)*(1.-r)+.42*(fbm(p*2.6+fbm(p*4.+5.)*.9+time*.02)-.5)*(1.15-r*.5);float k=fract(a+1.)*12.-.5;k=mod(k+12.,12.);int i=int(floor(k)),j=int(mod(floor(k)+1.,12.));vec3 A,B;for(int n=0;n<12;n++){if(n==i)A=ink[n];if(n==j)B=ink[n];}vec3 c=mix(A,B,smoothstep(0.,1.,fract(k)));
    float band=fract(r*4.2+fbm(p*2.2+9.)*3.4);c*=.80+.30*smoothstep(0.,1.,band);return mix(c,vec3(1.,.90,.72),smoothstep(.05,.0,abs(band-.5))*.62);} /* fine pale lines, like marbled paper */`;
const M = {
  start: step(`${TARGET}void main(){gl_FragColor=vec4(wheel(v,.95),1.);}`, { dt: dtU, ink: u(INK), time: u(3) }),
  move: step(`uniform sampler2D flow,src;uniform float keep;${IN}void main(){vec2 p=v-dt*texture2D(flow,v).xy;gl_FragColor=texture2D(src,p)*keep*inside(v);}`, { dt: dtU, flow: u(null), src: u(null), keep: u(1) }),
  push: step(`uniform sampler2D src;uniform vec2 force;uniform float idle;${SPLAT}void main(){vec4 c=texture2D(src,v);vec2 q=v-.5;c.xy+=force*blob()+vec2(q.y,-q.x)*idle*dt;gl_FragColor=c;}`, { dt: dtU, src: u(null), at: u(new T.Vector2()), size: u(0.004), force: u(new T.Vector2()), idle: u(0) }),
  curl: step('uniform sampler2D src;uniform float px;void main(){float x=texture2D(src,v+vec2(px,0.)).x-texture2D(src,v-vec2(px,0.)).x,y=texture2D(src,v+vec2(0.,px)).y-texture2D(src,v-vec2(0.,px)).y;gl_FragColor=vec4(.5*(x+y));}', { dt: dtU, src: u(null), px: u(1 / 160) }),
  press: step('uniform sampler2D src,div;uniform float px;void main(){float s=texture2D(src,v+vec2(px,0.)).x+texture2D(src,v-vec2(px,0.)).x+texture2D(src,v+vec2(0.,px)).x+texture2D(src,v-vec2(0.,px)).x;gl_FragColor=vec4((s-texture2D(div,v).x)*.25);}', { dt: dtU, src: u(null), div: u(null), px: u(1 / 160) }),
  settle: step(`uniform sampler2D src,p;uniform float px;${IN}void main(){vec2 g=.5*vec2(texture2D(p,v+vec2(px,0.)).x-texture2D(p,v-vec2(px,0.)).x,texture2D(p,v+vec2(0.,px)).x-texture2D(p,v-vec2(0.,px)).x);vec2 f=texture2D(src,v).xy-g;vec2 n=normalize(v-.5+1e-5);float r=length(v-.5);f-=n*max(dot(f,n),0.)*smoothstep(.42,.49,r);gl_FragColor=vec4(f*inside(v),0.,1.);}`, { dt: dtU, src: u(null), p: u(null), px: u(1 / 160) }),
  colour: step(`uniform sampler2D src;uniform vec3 tint;uniform float much,back;${SPLAT}${TARGET}void main(){vec3 c=texture2D(src,v).rgb;c=mix(c,tint,clamp(blob()*much,0.,1.));c=mix(c,wheel(v,.95),back);gl_FragColor=vec4(c,1.);}`, { dt: dtU, src: u(null), tint: u(new T.Color()), much: u(0), back: u(0), at: u(new T.Vector2()), size: u(0.006), ink: u(INK), time: u(3) }),
};
run(M.start, dye.a);
function stir(dt, at, force, tint, much, idle) {
  dtU.value = dt; const set = (m, o) => { for (const k in o) m.uniforms[k].value = o[k]; };
  set(M.move, { flow: flow.a.texture, src: flow.a.texture, keep: Math.exp(-dt * 0.55) }); run(M.move, flow.b); flow.swap();
  M.push.uniforms.at.value.copy(at); M.push.uniforms.force.value.copy(force); set(M.push, { src: flow.a.texture, idle }); run(M.push, flow.b); flow.swap();
  M.curl.uniforms.src.value = flow.a.texture; run(M.curl, curl); M.press.uniforms.div.value = curl.texture;
  for (let i = 0; i < 12; i++) { M.press.uniforms.src.value = press.a.texture; run(M.press, press.b); press.swap(); }
  set(M.settle, { src: flow.a.texture, p: press.a.texture }); run(M.settle, flow.b); flow.swap();
  set(M.move, { flow: flow.a.texture, src: dye.a.texture, keep: 1 }); run(M.move, dye.b); dye.swap();
  M.colour.uniforms.at.value.copy(at); M.colour.uniforms.tint.value.copy(tint); set(M.colour, { src: dye.a.texture, much, back: Math.min(dt * 0.10, 0.02) }); run(M.colour, dye.b); dye.swap();
}
const water = new T.Mesh(new T.CircleGeometry(WR, 128).rotateX(-Math.PI / 2), new T.ShaderMaterial({
  toneMapped: false, uniforms: { dye: u(null), time: u(0), amp: u(0), hit: u(9), power: u(0), at: u(new T.Vector2()), rub: u(0) },
  vertexShader: 'varying vec2 p;varying vec3 W;void main(){p=position.xz;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `${NOISE}varying vec2 p;varying vec3 W;uniform sampler2D dye;uniform float time,amp,hit,power,rub;uniform vec2 at;
  // Sound shapes water. Six waves crossing at 30 degrees give a pattern with twelve-fold symmetry: one lobe for each month.
  float wave(vec2 q){float s=0.,r=length(q)/${WR.toFixed(2)};for(int i=0;i<6;i++){float a=float(i)*.5235988;s+=cos(dot(q,vec2(cos(a),sin(a)))*11.);}
    float h=s*amp*(.25+1.1*r*r)*cos(time*9.);
    float d=length(q-at);h+=rub*sin(d*24.-time*22.)*exp(-d*1.5)*2.2;
    h+=power*sin(r*34.-hit*15.)*exp(-hit*.75)*smoothstep(hit*1.1+.12,hit*1.1-.1,1.-r)*2.6;
    h+=.30*(noise(q*2.3+time*.22)+noise(q*4.1-time*.17)-1.);return h;}
  float glow(vec2 a,vec2 c,vec2 s,float e){vec2 d=abs(a-c)-s;return smoothstep(e,-e,max(d.x,d.y));}
  void main(){
    float e=.02,h=wave(p),hx=wave(p+vec2(e,0.))-h,hz=wave(p+vec2(0.,e))-h;vec3 n=normalize(vec3(-hx*.30,1.,-hz*.30)*vec3(1.,e*6.,1.));
    float r=length(p)/${WR.toFixed(2)};vec3 V=normalize(cameraPosition-W);
    vec2 uv=vec2(p.x,-p.y)/${(WR * 2).toFixed(3)}+.5+n.xz*vec2(1.,-1.)*.035*(1.-r);
    vec3 ink=texture2D(dye,uv).rgb;
    float deep=1.-r*r;vec3 c=ink*(.50+.42*deep);c=mix(c,vec3(.50,.23,.08)*(.5+ink),smoothstep(.80,1.,r)*.55);   // bronze showing at the shallow edge
    c+=ink*max(h,0.)*.10+pow(ink,vec3(.7))*smoothstep(.6,3.4,h)*.30;                                             // light gathered by the crests
    vec3 R=reflect(-V,n);vec2 a=R.xz/max(R.y,.15);
    float f=.03+.97*pow(1.-max(dot(n,V),0.),5.);
    vec3 room=mix(vec3(.05,.20,.22),vec3(.55,.62,.58),smoothstep(-1.4,.9,-a.y*.4+a.x*-.3));
    float lamp=glow(a,vec2(-.75,-1.05),vec2(.36,.52),.10)+.55*glow(a,vec2(.62,-1.35),vec2(.15,.55),.07);
    c=mix(c,room,f*.9)+vec3(1.,.95,.86)*lamp*(.26+f*1.5);
    c*=smoothstep(1.,.965,r)*.35+.65;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
}));
water.position.y = WATER; rig.add(water);

// ---- Room
const room = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false, uniforms: { at: u(new T.Vector2(0.5, 0.5)), asp: u(1), tint: u(new T.Color()), sing: u(0) }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `${NOISE}varying vec2 v;uniform vec2 at;uniform float asp,sing;uniform vec3 tint;vec3 k(float a,float b,float c){return pow(vec3(a,b,c)/255.,vec3(2.2));}
  void main(){float d=length((v-at)*vec2(asp,1.));vec3 c=mix(k(38.,132.,130.),k(14.,82.,90.),smoothstep(.05,.75,d));c=mix(c,k(9.,48.,62.),smoothstep(.55,1.5,d));c=mix(c,c*.55+tint*.20,(.22+.35*sing)*exp(-d*1.9));
  c*=.97+.06*noise(v*vec2(asp,1.)*420.);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=dither(gl_FragCoord.xy);}` }));
room.frustumCulled = false; room.renderOrder = -2; scene.add(room);
const table = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new T.ShadowMaterial({ color: '#032028', opacity: 0.42 })); table.position.y = -2.16; table.receiveShadow = true; rig.add(table);
const pool = new T.Mesh(new T.PlaneGeometry(11, 11).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float r=length(v)*5.5;gl_FragColor=vec4(.004,.05,.07,.72*exp(-pow(max(r-1.5,0.)*.85,2.)));}' })); pool.position.y = -2.15; pool.renderOrder = -1; rig.add(pool);
{
  const s = new T.Scene(), dome = new T.Mesh(new T.SphereGeometry(20, 32, 24), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 c=mix(vec3(.30,.15,.07),vec3(.22,.24,.20),smoothstep(-.7,.1,p.y));c=mix(c,vec3(.55,.60,.56),smoothstep(.0,1.,p.y));gl_FragColor=vec4(c,1.);}' }));
  const card = (x, y, z, w, h, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color().setRGB(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(dome); card(-8, 7, 5, 6, 7, [7.5, 6.6, 5.2]); card(9, 4, 6, 2, 9, [6, 4.4, 3]); card(1, 10, -7, 11, 4, [4.2, 3.7, 2.9]); card(-3, -3, 10, 9, 2, [2.6, 1.5, 0.8]); card(-11, 1, -3, 2, 8, [2.4, 3.2, 3.2]);
  scene.environment = new T.PMREMGenerator(gl).fromScene(s, 0.015).texture;
}
const key = new T.DirectionalLight('#fff0dc', 2.1); key.position.set(-5, 9, 4.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); rig.add(key, key.target);

// ---- Sound: a few pure tones that beat against each other, as in a real bowl
let audio = null, muted = false;
function wake() {
  if (audio) { audio.ctx.resume?.(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  const ctx = new Ctx(), out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
  const parts = [[1, 0.34, 7], [2.71, 0.20, 4.5], [5.16, 0.075, 2.4], [8.4, 0.025, 1.2]].map(([k, level, last], n) => {
    const g = ctx.createGain(); g.gain.value = 0; g.connect(out);
    for (const off of [-0.45 - n * 0.35, 0.45 + n * 0.35]) { const o = ctx.createOscillator(); o.frequency.value = 176 * k + off; o.connect(g); o.start(); }
    return { g, level, last };
  });
  audio = { ctx, parts, out };
}
let ring = 0, hitAt = 99, hitPower = 0;
function strike() { wake(); hitAt = 0; hitPower = 1; ring = Math.max(ring, 0.85); if (!audio) return; const t = audio.ctx.currentTime; audio.parts.forEach(({ g, level, last }) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(level, t, 0.006); g.gain.setTargetAtTime(0, t + 0.05, last * 0.42); }); audio.until = t + 2.2; }
$('#hit').onclick = strike;
$('#mute').onclick = (e) => { muted = !muted; if (audio) audio.out.gain.setTargetAtTime(muted ? 0 : 0.5, audio.ctx.currentTime, 0.05); e.currentTarget.textContent = muted ? 'Turn sound on' : 'Turn sound off'; e.currentTarget.setAttribute('aria-pressed', muted); };

// ---- Rubbing the rim
let W = 1, H = 1, phone = false, held = false, goal = angleOf(now.i), turn = calm ? goal : goal - TAU * 0.8, spin = 0, said = -1; const look = { x: 0, y: 0, tx: 0, ty: 0 };
$('#today').textContent = `${now.inYear ? 'Today is ' : ''}${bsText(now, 'en')}`;
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hitPoint = new T.Vector3(), ndc = new T.Vector2();
function aimAt(e) {
  ndc.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(ndc, camera); plane.constant = -rig.position.y; if (!ray.ray.intersectPlane(plane, hitPoint)) return;
  hitPoint.sub(rig.position); const a = Math.atan2(hitPoint.x, -hitPoint.z); goal += Math.atan2(Math.sin(a - goal), Math.cos(a - goal));
}
addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; held = true; wake(); aimAt(e); });
addEventListener('pointermove', (e) => { look.tx = e.clientX / W * 2 - 1; look.ty = e.clientY / H * 2 - 1; if (held) aimAt(e); });
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { held = false; }));
addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) goal += s * TAU / DAYS; });
function resize(w, h) { W = w; H = h; phone = stacked.matches; camera.aspect = w / h; camera.updateProjectionMatrix(); room.material.uniforms.asp.value = w / h; }

const atUv = new T.Vector2(), force = new T.Vector2(), tint = new T.Color(), quiet = new T.Vector3();
function frame(dt, time) {
  const before = turn; turn = damp(turn, goal, held ? 11 : 2.1, dt); const rate = dt ? (turn - before) / dt : 0; spin = damp(spin, rate, 8, dt || 0.016);
  const rubbing = clamp(Math.abs(spin) / 2.4); ring = Math.max(damp(ring, rubbing, rubbing > ring ? 1.6 : 0.5, dt || 0.016), 0); hitAt += dt;
  if (audio && audio.ctx.currentTime > (audio.until || 0)) audio.parts.forEach(({ g, level }, n) => g.gain.setTargetAtTime(level * ring * (n > 1 ? ring : 1) * 0.9, audio.ctx.currentTime, 0.12));

  const f = (turn / TAU % 1 + 1) % 1, i = Math.min(DAYS - 1, Math.floor(f * DAYS)), x = day(i);
  if (i !== said) { said = i; const t = now.inYear && i === now.i; $('#what').textContent = x.festival ? x.festival.en : t ? 'Today' : bsText(x, 'en'); $('#when').textContent = x.festival || t ? `${bsText(x, 'en')}, ${adText(x, 'en')}` : adText(x, 'en'); }
  const m = (x.m - 1), sx = Math.sin(turn), cz = -Math.cos(turn); tint.copy(INK[m]);

  // stir the water just inside the mallet
  atUv.set(sx, -cz).multiplyScalar(0.43).addScalar(0.5); force.set(-cz, -sx).multiplyScalar(clamp(spin, -7, 7) * 0.085);
  if (!calm) stir(Math.min(dt, 0.033) || 0.016, atUv, force, tint, clamp(Math.abs(spin) * 0.12, 0, 0.5), 0.05);
  const w = water.material.uniforms; w.dye.value = dye.a.texture; w.time.value = time; w.amp.value = 0.05 + ring * 0.42; w.hit.value = hitAt; w.power.value = hitPower * (hitAt < 6 ? 1 : 0); w.rub.value = rubbing * 0.6; w.at.value.set(sx * WR * 0.97, cz * WR * 0.97);

  look.x = damp(look.x, look.tx, 2.5, dt); look.y = damp(look.y, look.ty, 2.5, dt);
  const shake = ring * 0.0035 * Math.sin(time * 70);
  mallet.position.set(sx * (R1 + 0.29), 0.05, cz * (R1 + 0.29)); quiet.set(sx * 0.17 - Math.cos(turn) * spin * 0.02, 1, cz * 0.17 - Math.sin(turn) * spin * 0.02).normalize(); mallet.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), quiet);

  const el = (phone ? 50 : 44) * Math.PI / 180, half = Math.tan(camera.fov * Math.PI / 360), dist = phone ? Math.max(3.05 / (half * W / H), 11) : Math.max(3.5 / half, 3.35 / (half * W / H * 0.5));
  camera.position.set(look.x * 0.7, Math.sin(el) * dist - look.y * 0.4, Math.cos(el) * dist); camera.lookAt(0, 0, 0);
  const side = phone ? 0 : 0.235 * W, down = phone ? -0.035 * H : -0.02 * H; camera.setViewOffset(W, H, -side, down, W, H);
  rig.position.x = shake;
  room.material.uniforms.at.value.set(0.5 + side / W, 0.5 + down / H); room.material.uniforms.tint.value.copy(tint); room.material.uniforms.sing.value = ring;
  gl.render(scene, camera);
}
loop(gl, resize, frame);
document.documentElement.dataset.ready = 1;
