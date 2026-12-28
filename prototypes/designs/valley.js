// The Valley: one hillside of terraces through the twelve months. Drag to move the year.
import * as T from './shared/vendor/three.min.js';
import { $, calm, clamp, damp, loop, mix, NOISE, renderer, stacked, texture } from './shared/kit.js';
import { adText, bsText, day, DAYS, indexOf, LENGTHS, MONTHS, today } from './shared/patro.js';

// What the fields look like in each month: main crop, second crop, how much standing water, sky, horizon, Sun (bearing, height), and a line to say.
const YEAR = [
  ['#dcb65c', '#a9793f', 0.0, '#76b4dc', '#fdeacb', [-60, 42], 'Wheat is ripe. The new year begins with a harvest.'],
  ['#96603d', '#79b44a', 0.12, '#86bcd8', '#ffe6bd', [-45, 50], 'The ground is ploughed and rice seedlings are sown.'],
  ['#8fc06a', '#a7cf70', 1.0, '#4f8fcb', '#ffe2cc', [-34, 28], 'The rains flood the terraces and rice is planted by hand.'],
  ['#63bd42', '#86cc4c', 0.5, '#7ab6d2', '#f1f0dc', [-14, 40], 'Deep monsoon. The rice takes hold.'],
  ['#359a3c', '#55ae3e', 0.1, '#74b1d6', '#f3f2de', [10, 46], 'The whole hillside is green.'],
  ['#94b638', '#c3c13c', 0.0, '#3f92d8', '#dff1f8', [28, 40], 'The sky clears for Dashain and the rice begins to turn.'],
  ['#ecb02a', '#f1c750', 0.0, '#4f9ad6', '#ffe7c0', [40, 32], 'Gold from top to bottom, and marigolds for Tihar.'],
  ['#d9b576', '#c18f52', 0.0, '#7baedb', '#ffdcc0', [48, 26], 'The harvest is in. Straw dries in the fields.'],
  ['#f3d02c', '#8a6a48', 0.0, '#94bbe4', '#fcd9d2', [54, 22], 'Winter light, and the first yellow mustard flowers.'],
  ['#f6d935', '#6db35c', 0.0, '#98c3e8', '#f6e5ec', [40, 26], 'Mustard in full bloom beside young wheat.'],
  ['#4ea455', '#8fc256', 0.0, '#80bbe0', '#fee3da', [0, 34], 'Wheat stands green and the hills start to flower.'],
  ['#a4bd52', '#d2bf5a', 0.0, '#79b7dd', '#ffe0d0', [-40, 40], 'Laliguras covers the hills in red.'],
];
const C = (h) => new T.Color(h), now = today(), canvas = $('#c'), gl = renderer(canvas), scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.5, 160);
const STEP = 0.165, data = await (await fetch('shared/valley.json')).json(), [range, high] = await Promise.all([texture('shared/range-valley.webp'), texture('shared/valley-height.png')]);
range.wrapS = T.ClampToEdgeWrapping;
const [X0, Z0, X1, Z1] = data.box;
// height of the hillside, counted in terraces, as a smooth texture
const field = (() => {
  const c = high.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, f = new Float32Array(c.width * c.height);
  for (let i = 0; i < f.length; i++) f[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 65535 * 64;
  const o = new Float32Array(f.length * 4), w = c.width, h = c.height, sx = (X1 - X0) / w, sz = (Z1 - Z0) / h;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const g = (a, b) => f[clamp(b, 0, h - 1) * w + clamp(a, 0, w - 1)], k = (j * w + i) * 4; o[k] = f[j * w + i]; o[k + 1] = (g(i + 1, j) - g(i - 1, j)) / (2 * sx); o[k + 2] = (g(i, j + 1) - g(i, j - 1)) / (2 * sz); o[k + 3] = 1; }
  const half = new Uint16Array(o.length), v = new Float32Array(1), b = new Uint32Array(v.buffer);
  for (let i = 0; i < o.length; i++) { v[0] = o[i]; const x = b[0], e = ((x >> 23) & 255) - 112; half[i] = ((x >> 16) & 0x8000) | (e <= 0 ? 0 : (e << 10) | ((x >> 13) & 1023)); }
  const t = new T.DataTexture(half, w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();

const U = {
  time: { value: 0 }, m: { value: 0 }, field: { value: field }, box: { value: new T.Vector4(X0, Z0, X1 - X0, Z1 - Z0) },
  crop: { value: YEAR.map((y) => C(y[0])) }, other: { value: YEAR.map((y) => C(y[1])) }, wet: { value: YEAR.map((y) => y[2]) },
  sky: { value: C('#fff') }, rim: { value: C('#fff') }, sun: { value: new T.Vector3(0, 1, 0) }, warm: { value: C('#fff') }, asp: { value: 1 }, look: { value: new T.Vector2() }, shift: { value: new T.Vector4() }, map: { value: range }, bloom: { value: 0 }, haze: { value: 0 },
};
const SKY = `uniform vec3 sky,rim,sun,warm;uniform float time,haze;
vec3 heaven(vec3 d){float y=clamp(d.y,0.,1.);vec3 c=mix(rim,sky,smoothstep(.0,.52,y));float s=max(dot(d,sun),0.);return c+warm*(pow(s,900.)*6.+pow(s,24.)*.16);}
vec3 air(vec3 c,float d,float y){float f=1.-exp(-pow(max(d-25.,0.)*.030,1.5));return mix(c,mix(rim,sky,.55)*1.04,clamp(f,0.,.72));}`;

// ---- Sky and mountains
const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `${NOISE}${SKY}varying vec2 v;uniform sampler2D map;uniform float asp,m;vec4 ridge(vec2 u){vec2 q=clamp(u,vec2(.001,.004),vec2(.999,.996));vec3 c=texture2D(map,vec2(q.x,.5+.5*q.y)).rgb;return vec4(c,texture2D(map,vec2(q.x,.5*q.y)).r*step(u.y,.996));}uniform vec4 shift;uniform vec2 look;
  void main(){
    float y=(v.y-shift.z)/(1.-shift.z);vec3 c=mix(rim,sky,smoothstep(.02,.95,y));
    vec2 w=vec2(v.x*asp*1.2+time*.005+m*.5,v.y*4.);float cl=fbm(w+fbm(w*1.8)*.6);c=mix(c,vec3(1.,.985,.96),smoothstep(.62-.22*haze,.95,cl)*.8*smoothstep(-.1,.2,y));
    vec2 u=vec2((v.x-.5)*asp*shift.x+shift.w+look.x*.012,(v.y-shift.z)*shift.y);vec4 k=ridge(u);float a=k.a;float snow=smoothstep(.45,.85,k.b);
    vec3 h=mix(mix(sky*.45,vec3(.55,.62,.52),k.r*.8),mix(sky*.86,vec3(1.,.985,.95)*mix(vec3(1.),warm,.5),smoothstep(.12,.6,k.r)),snow);
    h=mix(h,mix(rim,sky,.6),.04+.40*k.g);h=mix(h,mix(rim,sky,.45),smoothstep(.50,.10,u.y)*.85);
    c=mix(c,h,a*(1.-.45*haze));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
}));
back.frustumCulled = false; back.renderOrder = -1; scene.add(back);

// ---- The terraces
const ground = new T.ShaderMaterial({
  uniforms: U, vertexShader: 'varying vec3 W,N;void main(){W=position;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `${NOISE}${SKY}varying vec3 W,N;uniform sampler2D field;uniform vec4 box;uniform vec3 crop[12],other[12];uniform float wet[12],m;
  vec2 hash2(vec2 p){return vec2(hash(p+3.1),hash(p+17.7));}
  void main(){
    vec3 V=cameraPosition-W;float dist=length(V);V/=dist;
    vec3 f=texture2D(field,(W.xz-box.xy)/box.zw).xyz;float level=floor(W.y/${STEP}+.5),t=clamp(f.x-level,0.,1.),g=max(length(f.yz),.05);vec2 up=f.yz/g;
    // plots: each terrace is divided into fields that keep slightly different time
    vec2 p=W.xz*vec2(.40,.40)+level*vec2(3.7,1.9),id=floor(p),q=fract(p);float d1=9.,d2=9.;vec2 cell=id;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),r=o+hash2(id+o)*.8+.1-q;float d=dot(r,r);if(d<d1){d2=d1;d1=d;cell=id+o;}else d2=min(d2,d);}
    float wall=sqrt(d2)-sqrt(d1),pick=hash(cell+5.),lag=(hash(cell+11.)-.5)*1.25+(level-16.)*.026;
    float mm=mod(m+lag+12.,12.),fr=fract(mm);int a=int(mm),b=int(mod(floor(mm)+1.,12.));float e=smoothstep(.12,.88,fr);
    vec3 ca,cb;float wa,wb;for(int i=0;i<12;i++){if(i==a){ca=mix(crop[i],other[i],step(.66,pick));wa=wet[i];}if(i==b){cb=mix(crop[i],other[i],step(.66,pick));wb=wet[i];}}
    vec3 c=mix(ca,cb,e);float water=mix(wa,wb,e);
    float lod=smoothstep(42.,10.,dist),n1=noise(W.xz*3.1),n2=noise(W.xz*26.);
    vec2 toSun=normalize(sun.xz+1e-4);float shade=1.,ndl;
    float edge=t/g;                                                      // distance from the lip of the terrace
    float foot=(1.-t)/g;                                                 // distance to the wall behind it
    vec3 col;
    if(N.y>.5){
      float reach=${STEP}*length(sun.xz)/max(sun.y,.12)*max(dot(up,toSun),0.);shade=smoothstep(reach*.75-.02,reach*1.05+.02,foot);
      float ao=mix(.62,1.,smoothstep(0.,.32,foot));
      float bund=max(smoothstep(.060,.035,edge),smoothstep(.030,.018,wall*2.4));
      float rows=.5+.5*sin(t*g*0.+f.x*(34./max(g,.55))*g*1.0);rows=mix(.5,rows,lod*smoothstep(.0,.6,lod));
      vec3 plant=c*(.78+.30*n1)*(.86+.28*n2*lod+.0)*(.84+.26*rows);
      ndl=sun.y;vec3 light=sky*.34+rim*.26+warm*ndl*1.42*mix(.18,1.,shade);
      col=plant*light*ao;
      col+=c*warm*.16*pow(1.-V.y,2.)*shade;                              // light through the leaves at a low angle
      if(water>.02){ // standing water: mirror of the sky between the seedlings
        vec2 r=vec2(noise(W.xz*6.+time*.35)-.5,noise(W.xz*6.+40.-time*.3)-.5)*.045;vec3 n=normalize(vec3(r.x,1.,r.y)),R=reflect(-V,n);
        float fres=.52+.48*pow(1.-max(dot(n,V),0.),2.2);
        vec3 mud=vec3(.20,.13,.075)*light*ao;vec3 mirror=mix(rim*1.05,sky*sky*1.05,smoothstep(.03,.33,R.y+r.x*2.));float cl=fbm(R.xz/max(R.y,.12)*1.1+vec2(time*.01,3.));mirror=mix(mirror,vec3(1.,.96,.90),smoothstep(.52,.80,cl)*.6)+warm*pow(max(dot(R,sun),0.),60.)*.8;mirror*=.72+.32*ao;
        float peak=smoothstep(.30,.16,R.y+.05*fbm(vec2(atan(R.x,-R.z)*4.,2.)));mirror=mix(mirror,mix(rim,sky,.60)*.82,peak*.12);
        vec3 pool=mix(mud,mirror,clamp(fres*1.25,0.,1.));
        float sprig=smoothstep(.62,.90,rows*.55+n2*.62)*lod*(.35+.65*step(.45,pick))+.03;pool=mix(pool,col*1.05,sprig*(1.-water*.55));
        col=mix(col,pool,smoothstep(.02,.55,water)*(1.-bund));
      }
      vec3 grass=mix(vec3(.30,.42,.12),vec3(.45,.33,.16),smoothstep(5.5,8.,abs(m-4.)))*(.75+.5*n1);col=mix(col,grass*light*ao*1.15,bund);
    }else{
      vec3 n=normalize(vec3(-up.x,.25,-up.y));ndl=max(dot(n,sun),0.);float h=fract(W.y/${STEP}+.4999);
      float green=smoothstep(7.5,3.,abs(m-4.2));vec3 earth=mix(vec3(.42,.25,.13),vec3(.30,.19,.12),noise(vec2((W.x+W.z)*9.,W.y*22.)));
      earth=mix(earth,mix(vec3(.40,.31,.11),vec3(.20,.42,.10),green),.48+.45*smoothstep(.25,.75,noise(vec2((W.x-W.z)*4.,W.y*9.))));
      col=earth*(sky*.34+rim*.16+warm*ndl*1.05)*mix(.72,1.25,h);
    }
    col=air(col,dist,W.y);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
});
for (const { l, p } of data.levels) for (const rings of p) {
  const loopOf = (r, Kind) => { const s = new Kind(); for (let i = 0; i < r.length; i += 2) i ? s.lineTo(r[i], -r[i + 1]) : s.moveTo(r[i], -r[i + 1]); s.closePath(); return s; };
  const s = loopOf(rings[0], T.Shape); rings.slice(1).forEach((r) => s.holes.push(loopOf(r, T.Path)));
  const g = new T.ExtrudeGeometry(s, { depth: STEP * 1.02, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2); g.translate(0, (l - 1.02) * STEP, 0);
  scene.add(new T.Mesh(g, ground));
}
{ const g = new T.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(-Math.PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2); scene.add(new T.Mesh(g, ground)); }

// ---- Houses and trees
const solid = (extra, colour) => new T.ShaderMaterial({
  uniforms: U, vertexShader: `attribute vec3 paint;varying vec3 W,N,L,P;varying float S;void main(){vec4 w=instanceMatrix*vec4(position,1.);W=w.xyz;P=paint;L=position;S=fract(instanceMatrix[3].x*7.31+instanceMatrix[3].z*3.7);N=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `${NOISE}${SKY}uniform float bloom,m;varying vec3 W,N,L,P;varying float S;void main(){vec3 n=normalize(N);${extra}
    float d=max(dot(n,sun),0.);vec3 col=c*(sky*(.40+.16*n.y)+rim*.20+warm*d*1.05);col=air(col,length(cameraPosition-W),W.y);gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`,
});
function join(parts) { // merge simple shapes, each with its own colour
  const P = [], Nn = [], K = []; parts.forEach(([g, hex]) => { const q = g.index ? g.toNonIndexed() : g, c = C(hex); P.push(...q.attributes.position.array); Nn.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) K.push(c.r, c.g, c.b); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(Nn), 3)); g.setAttribute('paint', new T.BufferAttribute(new Float32Array(K), 3)); return g;
}
const box = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
const roof = (() => { const s = new T.Shape(); s.moveTo(-0.44, 0); s.lineTo(0, 0.30); s.lineTo(0.44, 0); s.lineTo(0.44, -0.035); s.lineTo(0, 0.262); s.lineTo(-0.44, -0.035); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 1.06, bevelEnabled: false }).translate(0, 0.60, -0.53).rotateY(Math.PI / 2); })();
const gable = (() => { const s = new T.Shape(); s.moveTo(-0.33, 0); s.lineTo(0, 0.24); s.lineTo(0.33, 0); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.86, bevelEnabled: false }).translate(0, 0.60, -0.43).rotateY(Math.PI / 2); })();
// the hill houses of central Nepal: red clay below, white above
const house = join([[box(0.86, 0.32, 0.62, 0, 0.16, 0), '#b8452c'], [box(0.86, 0.30, 0.62, 0, 0.46, 0), '#f6ecdc'], [gable, '#f6ecdc'], [roof, '#6b5d58'], [box(0.13, 0.22, 0.02, -0.02, 0.12, 0.315), '#3a2119'], [box(0.12, 0.13, 0.02, -0.26, 0.45, 0.315), '#4a2a1d'], [box(0.12, 0.13, 0.02, 0, 0.45, 0.315), '#4a2a1d'], [box(0.12, 0.13, 0.02, 0.26, 0.45, 0.315), '#4a2a1d']]);
const crown = (() => { const parts = [[new T.CylinderGeometry(0.03, 0.05, 0.4, 5).translate(0, 0.18, 0), '#5a3d2b']]; for (const [x, y, z, r] of [[0, 0.62, 0, 0.32], [0.18, 0.50, 0.08, 0.22], [-0.17, 0.53, -0.06, 0.23], [0.03, 0.52, 0.18, 0.2]]) parts.push([new T.SphereGeometry(r, 9, 7).translate(x, y, z), '#ffffff']); return join(parts); })();
const o = new T.Object3D();
const homes = new T.InstancedMesh(house, solid('vec3 c=P;'), data.homes.length), trees = new T.InstancedMesh(crown, solid(`float leaf=step(.9,P.b);
    vec3 green=mix(vec3(.10,.26,.09),vec3(.22,.40,.12),S)*(.75+.6*noise(W.xz*9.+W.y*7.));green=mix(green,green*vec3(1.35,.95,.6),smoothstep(5.,8.,m)*smoothstep(11.,9.,m)*.6);
    float red=step(.52,S)*bloom*(.72+.28*noise(W.xz*30.+W.y*21.));green=mix(green,mix(vec3(.80,.03,.10),vec3(.95,.20,.24),noise(W.xz*22.)),red);vec3 c=mix(P,green,leaf);`), data.trees.length);
data.homes.forEach(([x, z, l, a], i) => { o.position.set(x, l * STEP, z); o.rotation.set(0, a, 0); o.scale.setScalar(0.50); o.updateMatrix(); homes.setMatrixAt(i, o.matrix); });
data.trees.forEach(([x, z, l, s], i) => { o.position.set(x, l * STEP - 0.03, z); o.rotation.set(0, x * 9, 0); o.scale.set(s * 0.40, s * 0.50, s * 0.40); o.updateMatrix(); trees.setMatrixAt(i, o.matrix); });
[homes, trees].forEach((m) => { m.frustumCulled = false; scene.add(m); });
// soft shadows on the ground, turning with the Sun
const cast = new T.InstancedMesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, vertexShader: 'uniform vec3 sun;varying vec2 v;varying vec3 W;void main(){v=position.xy;vec3 c=instanceMatrix[3].xyz;float s=length(instanceMatrix[0].xyz),h=length(instanceMatrix[1].xyz);vec2 d=-normalize(sun.xz),n=vec2(-d.y,d.x);float r=h*length(sun.xz)/max(sun.y,.2);vec2 p=d*(r*.5+v.y*(r*.5+s*.8))+n*v.x*s;W=c+vec3(p.x,.015,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}',
  fragmentShader: 'varying vec2 v;varying vec3 W;void main(){float a=smoothstep(1.,.35,length(v))*.42*smoothstep(40.,18.,length(cameraPosition-W));gl_FragColor=vec4(.02,.05,.06,a);}',
}), data.homes.length + data.trees.length);
o.rotation.set(0, 0, 0);
data.homes.forEach(([x, z, l], i) => { o.position.set(x, l * STEP, z); o.scale.set(0.30, 0.40, 1); o.updateMatrix(); cast.setMatrixAt(i, o.matrix); });
data.trees.forEach(([x, z, l, s], i) => { o.position.set(x, l * STEP, z); o.scale.set(s * 0.15, s * 0.36, 1); o.updateMatrix(); cast.setMatrixAt(i + data.homes.length, o.matrix); });
cast.frustumCulled = false; cast.renderOrder = 1; scene.add(cast);

// ---- The year ruler
const start = (m) => indexOf(m + 1, 1);
$('#months').innerHTML = MONTHS.en.map((n, i) => `<span style="flex:${LENGTHS[i]}">${n}</span>`).join('');
$('#strip').style.background = `linear-gradient(90deg in oklab,${YEAR.map((y, i) => `${i === 2 ? '#8fc4dc' : y[0]} ${(start(i) + LENGTHS[i] / 2) / DAYS * 100}%`).join(',')})`;
$('#today').textContent = `${now.inYear ? 'Today is ' : ''}${bsText(now, 'en')}`;
let W = 1, H = 1, phone = false, goal = now.i, pos = calm ? now.i : Math.max(0, now.i - 200), hold = null, said = -1; const look = { x: 0, y: 0, tx: 0, ty: 0 };
const mid = (i) => { const x = day(clamp(Math.floor(i), 0, DAYS - 1)); return x.m - 1 + (x.d - 0.5 + (i % 1)) / LENGTHS[x.m - 1] - 0.5; }; // 0 is the middle of Baisakh
addEventListener('pointerdown', (e) => { if (e.target.id === 'go') return; hold = { ruler: !!e.target.closest('#path') }; if (hold.ruler) slide(e); });
addEventListener('pointermove', (e) => { look.tx = e.clientX / W * 2 - 1; look.ty = e.clientY / H * 2 - 1; if (!hold) return; if (hold.ruler) slide(e); else goal = clamp(goal - e.movementX / W * 190, 0, DAYS - 1); });
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { hold = null; }));
const slide = (e) => { const r = $('#strip').getBoundingClientRect(); goal = clamp((e.clientX - r.left) / r.width, 0, 1) * (DAYS - 1); };
addEventListener('keydown', (e) => { const s = { ArrowRight: 7, ArrowLeft: -7 }[e.key]; if (s) goal = clamp(goal + s, 0, DAYS - 1); });
$('#go').onclick = () => { goal = now.i; };
function resize(w, h) {
  W = w; H = h; phone = stacked.matches; camera.aspect = w / h; camera.fov = phone ? 40 : 30; camera.updateProjectionMatrix(); U.asp.value = w / h;
  const size = range.image.width / range.image.height * 2, asp = w / h, tall = phone ? 0.27 : Math.max(0.42, asp / size / 0.965), wide = asp / (tall * size);
  U.shift.value.set(1 / (tall * size), 1 / tall, phone ? 0.44 : Math.min(0.40, 0.89 - tall), 0.982 - wide / 2); // the range always reaches the right edge
  $('#months').querySelectorAll('span').forEach((s, i) => { s.textContent = w < 760 ? MONTHS.en[i].slice(0, w < 520 ? 1 : 3) : MONTHS.en[i]; });
}
const c1 = C('#fff');
function frame(dt, time) {
  pos = damp(pos, goal, hold ? 9 : 1.9, dt); U.time.value = time;
  const m = (mid(pos) + 12) % 12, a = Math.floor(m), b = (a + 1) % 12, f = m - a, e = f * f * (3 - 2 * f); U.m.value = m;
  U.sky.value.copy(C(YEAR[a][3])).lerp(c1.set(YEAR[b][3]), e); U.rim.value.copy(C(YEAR[a][4])).lerp(c1.set(YEAR[b][4]), e);
  const az = mix(YEAR[a][5][0], YEAR[b][5][0], e) * Math.PI / 180, el = mix(YEAR[a][5][1], YEAR[b][5][1], e) * Math.PI / 180;
  U.sun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el) * 0.55).normalize();
  U.warm.value.setRGB(1.5, mix(1.16, 1.36, el / 0.9), mix(0.74, 1.12, el / 0.9)); U.haze.value = Math.exp(-((m - 2.6) ** 2) / 2.2); U.bloom.value = Math.exp(-(Math.min(Math.abs(m - 10.8), 12 - Math.abs(m - 10.8)) ** 2) / 0.9);
  look.x = damp(look.x, look.tx, 2, dt); look.y = damp(look.y, look.ty, 2, dt); U.look.value.set(look.x, look.y);
  camera.position.set(-1.5 + look.x * 1.1 + Math.sin(time * 0.05) * 0.4, (phone ? 9.6 : 8.6) - look.y * 0.35, phone ? 23 : 20.5); camera.lookAt(-1.2 + look.x * 0.3, phone ? 5.2 : 5.35, -4);
  const i = clamp(Math.round(pos), 0, DAYS - 1), x = day(i);
  if (i !== said) { said = i; $('#what').textContent = `${bsText(x, 'en')}`; $('#note').textContent = YEAR[x.m - 1][6]; $('#dot').setAttribute('aria-valuenow', i + 1); $('#dot').setAttribute('aria-valuetext', `${bsText(x, 'en')}, ${adText(x, 'en')}`); $('#go').hidden = Math.abs(i - now.i) < 2 || !now.inYear; }
  $('#dot').style.left = `${pos / (DAYS - 1) * 100}%`;
  gl.render(scene, camera);
}
loop(gl, resize, frame);
document.fonts.ready.then(() => resize(innerWidth, innerHeight));
document.documentElement.dataset.ready = 1;
