import * as T from './shared/vendor/three.min.js';
import { LENGTHS, MONTHS, neDigits, today, bsText, adText, setupLanguage } from './shared/patro.js';

// Units are kilometres with Gaurishankar at the origin: x east, z south, y up.
// Heights come from shared/gaurishankar.webp (1280 px square, 47 m per pixel, 2 m steps packed in red and green).
const L = 60.46, X0 = -25.3, Z0 = -36.8, EX = 1.36; // window size, its north-west corner, vertical exaggeration
const $ = (s) => document.querySelector(s);
const canvas = $('#sky'), marks = $('#marks');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = Math.min(innerWidth, innerHeight) < 700;
const now = today();
const col = (hex) => new T.Color(hex);
const { clamp, lerp, degToRad: rad } = T.MathUtils;
const ease = (x) => x * x * (3 - 2 * x), out = (x) => 1 - (1 - x) ** 3;

const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.autoClear = false;
const camera = new T.PerspectiveCamera(28, 1, 0.05, 140);

/* ---------- three skies, one palette each ---------- */
const skies = [
  { // dawn: simrik crimson down to marigold
    s0: '#6A0A22', s1: '#B0142A', s2: '#E9513A', s3: '#FFB868', shade: '#23184F', mid: '#C2304A', light: '#FFD9A6', haze: '#F0795A', mist: '#FFA98A', disc: '#FFF0C4', glow: '#FFB04A',
    sun: [84, 9], amb: 0.2, power: 1.5, stars: 0, hazeK: 0.021,
  },
  { // noon: marigold
    s0: '#F58A12', s1: '#FFB42E', s2: '#FFCB62', s3: '#FFE6B0', shade: '#6E1330', mid: '#D9502C', light: '#FFF3D6', haze: '#FFC777', mist: '#FFE2AE', disc: '#FFFBEA', glow: '#FFF3C8',
    sun: [150, 44], amb: 0.3, power: 1.05, stars: 0, hazeK: 0.017,
  },
  { // night: the blue of the flag's border
    s0: '#0A1238', s1: '#16226B', s2: '#3A2C86', s3: '#A8386E', shade: '#0B0F33', mid: '#33418F', light: '#D9DEFF', haze: '#4A2F7E', mist: '#6A4C9A', disc: '#FFF8E8', glow: '#8C9BFF',
    sun: [200, 38], amb: 0.24, power: 0.95, stars: 1, hazeK: 0.019,
  },
].map((k) => Object.fromEntries(Object.entries(k).map(([n, v]) => [n, typeof v === 'string' ? col(v) : v])));
const K = { ...Object.fromEntries(Object.entries(skies[0]).map(([n, v]) => [n, v.isColor ? v.clone() : v])) };
const colorU = Object.fromEntries(Object.entries(K).filter(([, v]) => v.isColor).map(([n, v]) => [n, { value: v }]));

const IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
const NOISE = `float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/* ---------- full-screen passes ---------- */
const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = (mat) => { const s = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), mat); m.frustumCulled = false; s.add(m); return s; };
const passVert = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const rt = (n, mip) => new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, generateMipmaps: mip, minFilter: mip ? T.LinearMipmapLinearFilter : T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, colorSpace: T.NoColorSpace });

const ground = rt(1280, true); // height - 4 km, slope x, slope z, open sky
const shade = rt(phone ? 384 : 640, false);
const bakeGround = (tex) => renderPass(quad(new T.ShaderMaterial({
  depthTest: false, uniforms: { t: { value: tex } }, vertexShader: passVert,
  fragmentShader: `varying vec2 vUv;uniform sampler2D t;const float N=1280.,E=${EX},KM=${(L / 1280).toFixed(6)};
  float h(vec2 u){vec4 c=texture2D(t,clamp(u,.5/N,1.-.5/N));return (c.r*255.*256.+c.g*255.)*.002;}
  void main(){float p=1./N,c=h(vUv);
    float dx=(h(vUv+vec2(p,0.))-h(vUv-vec2(p,0.)))*E/(2.*KM),dz=(h(vUv+vec2(0.,p))-h(vUv-vec2(0.,p)))*E/(2.*KM);
    float open=0.;for(int a=0;a<8;a++){float an=float(a)*.7854+.3;vec2 d=vec2(cos(an),sin(an));float m=0.;
      for(int s=1;s<=6;s++){float r=pow(float(s),1.7)*2.;m=max(m,(h(vUv+d*r*p)-c)*E/(r*KM));} open+=1.-m/sqrt(1.+m*m);}
    gl_FragColor=vec4(c-4.,dx,dz,open/8.);}`,
})), ground);
const shadeMat = new T.ShaderMaterial({
  depthTest: false, uniforms: { t: { value: ground.texture }, uL: { value: new T.Vector3() } }, vertexShader: passVert,
  fragmentShader: `varying vec2 vUv;uniform sampler2D t;uniform vec3 uL;
  void main(){float h0=(textureLod(t,vUv,0.).r)*${EX}+.02,v=1.;vec2 d=normalize(uL.xz);float k=uL.y/length(uL.xz);
    for(int i=1;i<=${phone ? 26 : 40};i++){float r=pow(float(i),1.45)*.085;vec2 u=vUv+d*r/${L};if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;
      float g=h0+r*k-textureLod(t,u,0.).r*${EX}; v=min(v,.5+g/(r*.07+.02)*.5); if(v<0.)break;}
    gl_FragColor=vec4(smoothstep(0.,1.,v));}`,
});
const shadeScene = quad(shadeMat);
function renderPass(scene, target) { renderer.setRenderTarget(target); renderer.render(scene, flat); renderer.setRenderTarget(null); }

/* ---------- sky ---------- */
const skyU = { ...colorU, uHor: { value: 0.3 }, uSun: { value: new T.Vector2() }, uAsp: { value: 1 }, uStars: { value: 0 }, uTime: { value: 0 }, uGlow: { value: 1 } };
const sky = quad(new T.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: skyU, vertexShader: passVert,
  fragmentShader: `${IGN}${NOISE}varying vec2 vUv;uniform vec3 s0,s1,s2,s3,glow;uniform float uHor,uAsp,uStars,uTime,uGlow;uniform vec2 uSun;
  void main(){float y=(vUv.y-uHor)/(1.-uHor);
    vec2 d=(vUv-uSun)*vec2(uAsp,1.);float r=length(d);
    float yy=y-uGlow*.10*exp(-d.x*d.x*2.2); // the horizon warms and lifts around the Sun
    vec3 c=mix(s3,s2,smoothstep(-.02,.2,yy));c=mix(c,s1,smoothstep(.14,.46,yy));c=mix(c,s0,smoothstep(.45,1.05,yy));
    float w=fbm(vec2(vUv.x*uAsp*2.2+uTime*.006,y*15.+vUv.x*1.6)); // thin high cloud, only near the ridge
    c=mix(c,mix(s2,s3,.65),smoothstep(.52,.86,w)*smoothstep(.62,.12,y)*.5);
    c=mix(c,glow,uGlow*(.62*exp(-r*7.5)+.22*exp(-r*2.6)));
    vec2 g=vUv*vec2(uAsp,1.)*95.;vec2 id=floor(g);float n=hh(id+7.);vec2 q=fract(g)-.5-(vec2(hh(id+3.),hh(id+9.))-.5)*.7;
    c+=uStars*step(.88,n)*smoothstep(.085*(.4+n*.6),.0,length(q))*smoothstep(.05,.5,y)*(.35+.65*hh(id+1.));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(ign(gl_FragCoord.xy)-.5)/190.;}`,
}));

/* ---------- Suns and Moons, drawn behind the mountains ---------- */
const N = 27; // 12 Suns, 15 Moons
const discGeo = new T.InstancedBufferGeometry();
{ const g = new T.PlaneGeometry(2, 2); discGeo.index = g.index; discGeo.setAttribute('position', g.attributes.position); }
const aPos = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), aKind = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2);
for (let i = 0; i < N; i++) aKind.setXY(i, i < 12 ? 0 : 1, i < 12 ? 0 : ((i - 12 + 0.55) / 14.55) * Math.PI);
discGeo.setAttribute('aPos', aPos); discGeo.setAttribute('aKind', aKind); discGeo.instanceCount = N;
const discs = new T.Scene();
{
  const m = new T.Mesh(discGeo, new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { disc: colorU.disc, glow: colorU.glow, uRes: { value: new T.Vector2(1, 1) } },
    vertexShader: `attribute vec4 aPos;attribute vec2 aKind;uniform vec2 uRes;varying vec2 q;varying float k,ph,al,px;
    void main(){q=position.xy*1.08;k=aKind.x;ph=aKind.y;al=aPos.w;px=aPos.z;vec2 p=aPos.xy+position.xy*aPos.z*1.08;gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);}`,
    fragmentShader: `${NOISE}uniform vec3 disc,glow;varying vec2 q;varying float k,ph,al,px;
    void main(){float r=length(q),e=1.3/px,a=1.-smoothstep(1.-e,1.+e,r);vec3 c=disc;
      if(k>.5){vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));vec3 l=vec3(sin(ph),.0,-cos(ph));float lit=smoothstep(-.03,.1,dot(n,l));
        float mare=smoothstep(.46,.66,fbm(q*2.3+4.))*.2; c=mix(vec3(.045,.05,.2),vec3(1.,.93,.8)*(1.-mare),lit);a*=mix(.6,1.,lit);}
      else c=mix(disc,glow,smoothstep(.7,1.,r)*.35);
      gl_FragColor=vec4(c,a*al);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false; discs.add(m); discs.userData.u = m.material.uniforms;
}

/* ---------- the land: a fan of points opening from the viewpoint ---------- */
const land = new T.Scene();
const landU = { ...colorU, t: { value: ground.texture }, sh: { value: shade.texture }, uL: { value: shadeMat.uniforms.uL.value }, uAmb: { value: 0.2 }, uPow: { value: 1 }, uHazeK: { value: 0.02 }, uTime: skyU.uTime, uMist: { value: 1 } };
{
  const cols = phone ? 420 : 860, rows = phone ? 420 : 720, ox = -21.6, oz = 21.6, spread = 0.66;
  const pos = new Float32Array(cols * rows * 3), idx = new Uint32Array((cols - 1) * (rows - 1) * 6);
  let k = 0;
  for (let j = 0; j < rows; j++) { const f = j / (rows - 1), r = 0.4 + f * 40 + f * f * 22; for (let i = 0; i < cols; i++) { const a = -Math.PI / 4 + ((i / (cols - 1)) * 2 - 1) * spread; pos[k++] = ox + Math.cos(a) * r; pos[k++] = j === rows - 1 ? -1 : 0; pos[k++] = oz + Math.sin(a) * r; } }
  k = 0;
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i; idx[k++] = a; idx[k++] = a + 1; idx[k++] = a + cols; idx[k++] = a + 1; idx[k++] = a + cols + 1; idx[k++] = a + cols; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(idx, 1));
  const m = new T.Mesh(g, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: landU,
    vertexShader: `uniform sampler2D t;varying vec3 vP;varying vec2 vT;varying float vH;
    void main(){vec3 p=position;vT=(p.xz-vec2(${X0},${Z0}))/${L};vH=textureLod(t,vT,0.).r+4.;p.y=(vH+position.y*3.)*${EX};vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `${IGN}${NOISE}uniform sampler2D t,sh;uniform vec3 uL,shade,mid,light,haze,mist,s3;uniform float uAmb,uPow,uHazeK,uTime,uMist;varying vec3 vP;varying vec2 vT;varying float vH;
    void main(){
      vec4 g=texture2D(t,vT);float dist=length(cameraPosition-vP);
      // the survey stops at 47 m, so add finer gullies that run down the slope
      vec2 sl=g.yz;float st=length(sl);float fine=1.-smoothstep(14.,46.,dist);
      vec2 w=vP.xz*5.+sl*.35;float e=.09;
      float n0=fbm(w),nx=fbm(w+vec2(e,0.)),nz=fbm(w+vec2(0.,e));
      vec2 dn=(vec2(nx,nz)-n0)/e; vec2 q=sl+dn*(.34+.5*clamp(st,0.,1.4))*mix(.3,1.,fine);
      vec3 n=normalize(vec3(-q.x,1.,-q.y));
      float sun=max(dot(n,uL),0.)*texture2D(sh,vT).r, open=clamp(g.w*1.25-.18,0.,1.);
      float steep=smoothstep(.95,2.1,length(q));
      float snow=smoothstep(4.55,5.35,vH+(n0-.5)*1.1)*(1.-steep*.62);
      float wood=1.-smoothstep(2.9,4.0,vH+(n0-.5)*.8);
      float alb=mix(mix(.4,.24,wood),1.,snow);
      float lum=alb*(uAmb*open*(.65+.35*n.y)+uPow*sun);
      vec3 c=mix(shade,mid,smoothstep(.02,.42,lum));c=mix(c,light,smoothstep(.36,1.02,lum));
      c=mix(c*mix(.72,1.,open),c,.5);
      // haze with distance, mist lying in the valleys
      float air=1.-exp(-pow(max(dist-3.,0.)*uHazeK,1.35));
      float drift=fbm(vP.xz*.16+vec2(uTime*.006,-uTime*.004));
      float top=2.15+drift*1.5; float low=smoothstep(top+.55,top-.9,vH)*smoothstep(3.,15.,dist)*uMist;
      c=mix(c,mix(haze,s3,smoothstep(20.,52.,dist)*.45),clamp(air,0.,.94));
      c=mix(c,mix(mist,haze,.35)*(.86+.3*drift),low*.86);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(ign(gl_FragCoord.xy)-.5)/190.;}`,
  }));
  m.frustumCulled = false; land.add(m);
}

/* ---------- words pinned to the picture ---------- */
const span = (c) => { const s = document.createElement('span'); s.className = c; marks.append(s); return s; };
const sunNum = LENGTHS.map(() => span('n')), sunName = LENGTHS.map(() => span('m'));
const FEAST = [ // nights of Dashain 2083 by tithi: index 0 is the first night after new Moon
  { i: 0, en: ['Ghatasthapana', '25 Ashoj'], ne: ['घटस्थापना', '२५ असोज'] },
  { i: 6, en: ['Phulpati', '31 Ashoj'], ne: ['फूलपाती', '३१ असोज'] },
  { i: 9, en: ['Vijaya Dashami', '4 Kartik'], ne: ['विजया दशमी', '४ कात्तिक'] },
  { i: 14, en: ['Kojagrat Purnima', '9 Kartik'], ne: ['कोजाग्रत पूर्णिमा', '९ कात्तिक'] },
].map((f) => ({ ...f, el: span('f') }));
const peak = span('p'); peak.id = 'peak';

/* ---------- state ---------- */
let W = 1, H = 1, narrow = false, p = 0, goal = 0, born = 0, ready = false, prev = performance.now(), mx = 0, my = 0, gx = 0, gy = 0;
const lightDir = shadeMat.uniforms.uL.value, lastL = new T.Vector3(9, 9, 9), v = new T.Vector3();
const views = [ // camera at each stop: position, compass bearing, tilt (share of height the horizon sits at)
  { x: -20.2, y: 6.25, z: 20.2, az: 45, hor: 0.285 }, { x: -17.6, y: 7.1, z: 18.2, az: 45, hor: 0.235 }, { x: -18.8, y: 6.5, z: 16.4, az: 47.5, hor: 0.245 },
];
const C = { ...views[0] };
function readScroll() { const a = $('#noon').offsetTop, b = $('#night').offsetTop, y = scrollY; goal = y <= a ? y / a : 1 + clamp((y - a) / (b - a), 0, 1); }
function resize() {
  W = canvas.clientWidth; H = canvas.clientHeight; narrow = W / H < 0.9;
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75)); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.fov = narrow ? 40 : W / H < 1.4 ? 32 : 28; readScroll();
}
function arc(f) { // f 0..1 from left ridge to right ridge
  const a = Math.PI * (narrow ? 0.94 - 0.88 * f : 0.945 - 0.89 * f), rx = W * (narrow ? 0.435 : Math.min(0.44, (H * 0.86) / W)), base = H * (narrow ? 0.73 : 0.66), ry = H * (narrow ? 0.23 : 0.535);
  return [W / 2 + Math.cos(a) * rx, base - Math.sin(a) * ry];
}
const put = (el, x, y, o) => { el.style.opacity = o.toFixed(3); if (o > 0) el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; };

function frame(t) {
  const dt = Math.min(0.05, (t - prev) / 1000); prev = t; if (!ready) return; born += dt;
  p += (goal - p) * (calm ? 1 : 1 - Math.exp(-dt * 5)); mx += (gx - mx) * (1 - Math.exp(-dt * 3)); my += (gy - my) * (1 - Math.exp(-dt * 3));
  const i = Math.min(1, Math.floor(p)), f = ease(clamp(p - i, 0, 1)), A = skies[i], B = skies[i + 1];
  for (const n in K) { if (K[n].isColor) K[n].lerpColors(A[n], B[n], f); else if (n !== 'sun') K[n] = lerp(A[n], B[n], f); }
  for (const n in C) C[n] = lerp(views[i][n], views[i + 1][n], f);
  const rise = calm ? 1 : out(clamp(born / 3.6, 0, 1)); // the one entrance: the Sun comes up and light runs down the faces
  const dawn = 1 - clamp(p, 0, 1);

  // light: follows the hour, and at dawn the pointer nudges it
  const az = rad(lerp(A.sun[0], B.sun[0], f) + mx * 16 * dawn), el = rad(lerp(A.sun[1], B.sun[1], f) - (1 - rise) * 7.6 * dawn + (rise * 1.5 - my * 2) * dawn);
  lightDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  if (lightDir.distanceToSquared(lastL) > 1e-6) { renderPass(shadeScene, shade); lastL.copy(lightDir); }
  landU.uAmb.value = K.amb; landU.uPow.value = K.power * (1 - (1 - rise) * 0.55 * dawn); landU.uHazeK.value = K.hazeK; skyU.uTime.value = calm ? 0 : born; skyU.uStars.value = K.stars * K.stars;

  // camera
  const b = rad(C.az + mx * 0.5), dx = Math.sin(b), dz = -Math.cos(b);
  camera.position.set(C.x + mx * 0.35, C.y - my * 0.08, C.z + mx * 0.35);
  camera.lookAt(camera.position.x + dx, camera.position.y, camera.position.z + dz);
  const hor = narrow ? C.hor + 0.03 : C.hor; camera.setViewOffset(W, H, 0, -(0.5 - hor) * H, W, H); camera.updateMatrixWorld();
  skyU.uHor.value = hor + 0.05; skyU.uAsp.value = W / H;

  // twelve Suns: all of them start as the one at dawn, then spread along the arc
  const [px, py] = (() => { v.set(0, 7.05 * EX, 0).project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; })();
  const sx = px + (narrow ? 0.27 : 0.155) * W * (1 + mx * 0.12), sy = lerp(py + H * 0.16, py + H * (narrow ? 0.03 : 0.045) + my * 10, rise);
  const R0 = clamp(Math.min(W * 0.045, H * 0.062), 26, 62), R1 = narrow ? W * 0.034 : clamp(W * 0.0205, 20, 34), M1 = narrow ? W * 0.026 : clamp(W * 0.0175, 16, 28);
  const go = clamp(p, 0, 1), set = clamp(p - 1, 0, 1);
  for (let k = 0; k < 12; k++) {
    const s = ease(clamp((go - 0.12 - (11 - k) * 0.018) / 0.62, 0, 1)), u = clamp(s * (k / 11) + (1 - s) * 1.02, 0, 1.02) + ease(clamp(set * 2.1 - (11 - k) * 0.045, 0, 1)) * 0.35;
    const [ax, ay] = arc(u), near = clamp(go / 0.16, 0, 1), x = lerp(sx, ax, ease(near) * (go > 0 ? 1 : 0)), y = lerp(sy, ay + (u > 1 ? (u - 1) * H * 0.9 : 0), ease(near));
    const vis = (k === 11 ? 1 : clamp((go - 0.13) / 0.1, 0, 1)) * (1 - clamp((set - 0.32) / 0.3, 0, 1));
    aPos.setXYZW(k, x, y, lerp(R0, R1, ease(go)), vis);
    const lab = clamp((go - 0.84) / 0.14, 0, 1) * (1 - clamp(set / 0.16, 0, 1));
    put(sunNum[k], x, y + 1, lab);
    const cx = W / 2, cy = H * (narrow ? 0.73 : 0.66), len = Math.hypot(x - cx, y - cy), o = R1 + (narrow ? 14 : 22), showName = !narrow || k === 2 || k === 9 ? 1 : 0;
    put(sunName[k], x + ((x - cx) / len) * (o + (narrow ? 0 : Math.abs((x - cx) / len) * 20)), y + ((y - cy) / len) * o, lab * showName);
  }
  // fifteen Moons rise from the left ridge in order
  const mo = clamp((set - 0.22) / 0.74, 0, 1);
  for (let k = 0; k < 15; k++) {
    const s = ease(clamp(mo * 1.5 - (14 - k) * 0.03, 0, 1)), u = (k / 14) * s - (1 - s) * 0.06, [x, y0] = arc(Math.max(-0.06, u)), y = y0 + (1 - s) * 30;
    aPos.setXYZW(12 + k, x, y, M1 * (k === 9 || k === 14 ? 1.22 : 1), clamp(s * 3, 0, 1));
    const fe = FEAST.find((q) => q.i === k);
    if (fe) {
      const lab = clamp((set - 0.86) / 0.12, 0, 1), w = fe.el.offsetWidth / 2, below = narrow || k === 0 || k === 14;
      const lx = clamp(x, w + 14, W - w - 14), ly = narrow ? y + (k === 6 || k === 9 ? -1 : 1) * (M1 + 28) : y + (below ? -(M1 + 36) : -(M1 + 34));
      put(fe.el, narrow && k === 6 ? lx - 34 : narrow && k === 9 ? lx + 30 : k === 6 ? lx - 16 : k === 9 ? lx + 58 : lx, ly, lab);
    }
  }
  aPos.needsUpdate = true; discs.userData.u.uRes.value.set(W, H);
  skyU.uSun.value.set(lerp(sx / W, 0.5, ease(clamp(go * 1.4, 0, 1))), lerp(1 - sy / H, 0.62, ease(go))); skyU.uGlow.value = rise * lerp(1, 0.35, ease(go)) * (1 - ease(set));

  const pk = (calm ? 1 : clamp((born - 3) / 0.8, 0, 1)) * (1 - clamp(p / 0.25, 0, 1));
  put(peak, px, py - 44 - peak.offsetHeight / 2 - 12, pk);

  renderer.clear(); renderer.render(sky, flat); renderer.render(discs, flat); renderer.clearDepth(); renderer.render(land, camera);
}

/* ---------- start ---------- */
addEventListener('resize', resize); addEventListener('scroll', readScroll, { passive: true });
if (!calm) addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; gx = (e.clientX / W) * 2 - 1; gy = (e.clientY / H) * 2 - 1; }, { passive: true });
setupLanguage((l) => {
  const bs = $('#bs'); bs.textContent = bsText(now, 'ne');
  $('#ad').textContent = l === 'ne'
    ? (now.inYear ? `नेपालमा आजको मिति। तपाईंको फोनमा भने ${adText(now, 'ne')} होला।` : `वि.सं. २०८३ को पहिलो दिन, ${adText(now, 'ne')}।`)
    : (now.inYear ? `Today in Nepal is ${bsText(now, 'en')}. You probably know it as ${adText(now, 'en')}.` : `${bsText(now, 'en')}, the first day of Nepal's year, fell on ${adText(now, 'en')}.`);
  sunNum.forEach((s, m) => { s.textContent = l === 'ne' ? neDigits(LENGTHS[m]) : LENGTHS[m]; });
  sunName.forEach((s, m) => { s.textContent = MONTHS[l][m]; });
  FEAST.forEach((f) => { const b = document.createElement('b'); b.textContent = f[l][0]; f.el.replaceChildren(b, f[l][1]); });
  peak.replaceChildren(...(l === 'ne' ? ['गौरीशंकर', 'नेपालको घडी यही हिमालले मिलाउँछ'] : ['Gaurishankar', 'Nepal sets its clocks by this mountain']).flatMap((x, n) => (n ? [document.createElement('br'), x] : [x])));
});
resize(); p = goal;
const img = new Image();
img.onload = () => {
  const tex = new T.Texture(img); tex.flipY = false; tex.colorSpace = T.NoColorSpace; tex.minFilter = tex.magFilter = T.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  bakeGround(tex); tex.dispose(); ready = true; prev = performance.now(); canvas.classList.add('on');
};
img.src = 'shared/gaurishankar.webp';
renderer.setAnimationLoop(frame);
