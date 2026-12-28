// The Twelve Gates: walk through the year. One room per month, one lamp per day.
import * as T from './shared/vendor/three.min.js';
import { $, calm, clamp, damp, loop, mix, NOISE, ramp, renderer, scrolled, scrollToPart, stacked } from './shared/kit.js';
import { adText, bsText, day, DAYS, FESTIVALS, indexOf, LENGTHS, MONTHS, today } from './shared/patro.js';

const D = 7.2, EYE = 1.62, now = today();
// Each room: deep colour, light colour, what drifts in the air, and a line about the month.
// Air: [kind, colour, colour]. Kinds: 0 petals, 1 rain, 2 snow, 3 colour powder, 4 sparks, 5 dust.
const ROOMS = [
  ['#b3123c', '#ff8d74', [0, '#ffd9c9', '#ff5f7a'], 'The new year begins in spring.'],
  ['#c9480f', '#ffc061', [5, '#fff0c9', '#ffd27a'], 'Hot and dry. The hills wait for rain.'],
  ['#1f7a4d', '#c4e07c', [1, '#eaffd9', '#c4f0c0'], 'The rains arrive and rice is planted. At 32 days, it is the longest month.'],
  ['#0a6a6c', '#6fdcc0', [1, '#dffff6', '#a8efe0'], 'Deep monsoon. Everything is green.'],
  ['#14589c', '#86cdec', [1, '#eaf8ff', '#bfe4fa'], 'The last of the rain, with Janai Purnima and Teej.'],
  ['#a5152c', '#ff8a55', [0, '#ffb02e', '#ff6a2b'], 'Skies clear and Dashain begins.'],
  ['#c26a05', '#ffd873', [4, '#fff3c4', '#ffb52e'], 'Dashain, then Tihar, when every house lights lamps.'],
  ['#6d3f8f', '#e0a9d8', [5, '#fbe6ff', '#e7bdf0'], 'Harvest is in. Mornings turn cold.'],
  ['#263a94', '#8fa6f2', [2, '#ffffff', '#cfdcff'], 'Winter. New rice becomes yomari, sweet and steamed.'],
  ['#2f7fb5', '#c9ecf8', [2, '#ffffff', '#ffffff'], 'Cold and clear. It opens with Maghe Sankranti.'],
  ['#b0226f', '#ff9fc0', [3, '#ffd23f', '#38c6d9'], 'Winter ends. Shivaratri falls near the new Moon.'],
  ['#7c1f5e', '#ff8f9c', [3, '#ff4f7b', '#ffc93c'], 'Holi colours, and red laliguras on the hills.'],
].map(([deep, light, air, note]) => ({ deep: new T.Color(deep), light: new T.Color(light), hex: light, air, note }));
const OUT = { deep: new T.Color('#1e1a58'), light: new T.Color('#7a55b8') }, DAWN = { deep: new T.Color('#ffc98a'), light: new T.Color('#fff3da') };
const room = (k) => (k < 0 ? OUT : k > 11 ? DAWN : ROOMS[k]);

const canvas = $('#c'), gl = renderer(canvas), scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.05, 120);
const world = new T.Group(), mirror = new T.Group(); mirror.scale.y = -1; scene.add(mirror, world);

// ---- The gate: a stupa, cut out of the wall. Dome, square harmika, thirteen steps, parasol and pinnacle.
const RX = 2.62, RY = 2.72, HALF = [];
for (let i = 0; i <= 26; i++) { const t = i / 26 * 1.335; HALF.push([RX * Math.cos(t), RY * Math.sin(t)]); }
HALF.push([0.62, 2.80], [0.80, 2.80], [0.80, 3.40], [0.95, 3.40], [0.95, 3.52]);
for (let i = 0; i < 13; i++) { const w = 0.70 - i * 0.043, y = 3.52 + i * 0.128; HALF.push([w, y], [w, y + 0.128]); }
HALF.push([0.14, 5.184], [0.46, 5.22], [0.44, 5.30], [0.12, 5.46], [0.12, 5.52], [0.20, 5.62], [0.17, 5.74], [0.05, 5.84], [0.035, 6.1], [0, 6.35]);
const wall = new T.Shape(); wall.moveTo(-26, 0); wall.lineTo(-HALF[0][0], 0); // the opening reaches the floor, so the outline runs around it
HALF.slice(1).forEach(([x, y]) => wall.lineTo(-x, y)); [...HALF].reverse().slice(1).forEach(([x, y]) => wall.lineTo(x, y));
wall.lineTo(26, 0); wall.lineTo(26, 20); wall.lineTo(-26, 20); wall.closePath();
const THICK = 0.55, gateGeo = new T.ExtrudeGeometry(wall, { depth: THICK, bevelEnabled: false, curveSegments: 1 });
gateGeo.translate(0, 0, -THICK);
// distance from a point on the wall to the opening
const EDGE = `float edge(vec2 p){p.x=abs(p.x);float dome=(length(p/vec2(${RX},${RY}))-1.)*${RX};
  float w=mix(.88,.10,clamp((p.y-3.4)/2.3,0.,1.));float spire=length(vec2(max(p.x-w,0.),max(p.y-6.1,0.)+max(2.6-p.y,0.)));return max(min(dome,spire),0.);}`;
const HAZE = 'vec3 haze(vec3 c,float d){float f=1.-exp(-pow(max(d-9.,0.)*.0205,1.15));return mix(c,vec3(1.,.74,.47),f*.95);}';
function gateMaterial(k) {
  const a = room(k - 1), b = room(k);
  return new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { deep: { value: a.deep }, light: { value: a.light }, nd: { value: b.deep }, nl: { value: b.light }, time: clock, dim: { value: 1 } },
    vertexShader: 'varying vec3 P,W,N;void main(){P=position;N=normal;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `${NOISE}${EDGE}${HAZE}varying vec3 P,W,N;uniform vec3 deep,light,nd,nl;uniform float time,dim;
    void main(){vec3 c;
      float grain=noise(P.xy*vec2(34.,30.))*.6+noise(P.xy*110.)*.4;
      if(N.z>.5){float d=edge(P.xy);
        float flick=.96+.04*sin(time*2.3+P.x);
        float lamp=exp(-P.y*.50)*exp(-pow(max(abs(P.x)-2.6,0.)*.20,2.))*flick;     // light thrown up from the lamps
        c=mix(deep,light,clamp(.05+.80*lamp,0.,1.));c*=mix(1.,.50,smoothstep(1.5,9.,P.y));
        c+=mix(nl,light,.35)*.20*exp(-d*1.25);                                     // the next room, leaking softly round the edge
        c*=mix(.80,1.,smoothstep(.0,.05,abs(d-.26)));                              // one carved line around the opening
      }else{ // inside of the cut: lit by the next room
        float z=clamp(-P.z/${THICK},0.,1.);
        c=mix(light,nl,smoothstep(0.,.8,z));c=mix(c,vec3(1.,.90,.74),.12+.40*z*z);c*=mix(.70,1.,smoothstep(0.,.55,z));
      }
      c*=.965+.07*grain;
      c=haze(c,abs(cameraPosition.z-W.z));
      gl_FragColor=vec4(c*dim,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
  });
}
const clock = { value: 0 };
const gates = [];
for (let k = 0; k <= 12; k++) { const m = gateMaterial(k), g = new T.Mesh(gateGeo, m), r = new T.Mesh(gateGeo, m); g.position.z = r.position.z = -k * D; world.add(g); mirror.add(r); gates.push([g, r]); }

// ---- The end: the light of the next new year
const dawn = new T.Mesh(new T.PlaneGeometry(90, 50), new T.ShaderMaterial({
  uniforms: { time: clock }, side: T.DoubleSide, vertexShader: 'varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 P;void main(){float y=P.y+25.;float r=length(vec2(P.x,(y-3.2)));vec3 c=mix(vec3(1.,.80,.50),vec3(.93,.36,.30),smoothstep(0.,17.,y));c=mix(vec3(1.,.86,.60),c,smoothstep(2.6,10.,r));c=mix(mix(vec3(.90,.10,.05),vec3(1.,.36,.10),smoothstep(5.8,.6,y)),c,smoothstep(2.6,2.64,r));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}` }));
dawn.position.set(0, 25, -12 * D - 16); world.add(dawn); { const m = dawn.clone(); mirror.add(m); }

// ---- Polished floor: tinted glass over the mirrored world
const floor = new T.Mesh(new T.PlaneGeometry(60, D * 12 + 60).rotateX(-Math.PI / 2), new T.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { deep: { value: [OUT, ...ROOMS, DAWN].map((r) => r.deep) }, light: { value: [OUT, ...ROOMS, DAWN].map((r) => r.light) }, time: clock },
  vertexShader: 'varying vec3 W;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `${NOISE}${HAZE}varying vec3 W;uniform vec3 deep[14],light[14];
  void main(){int k=int(clamp(floor(-W.z/${D.toFixed(1)})+1.,0.,13.));vec3 a=deep[0],b=light[0];for(int i=0;i<14;i++)if(i==k){a=deep[i];b=light[i];}
    vec3 V=cameraPosition-W;float dist=length(V),f=V.y/dist;float z=fract(-W.z/${D.toFixed(1)});
        vec3 c=mix(a*.7,b,.05+.40*exp(-pow((abs(W.x)-2.)*.9,2.)));
    float joint=min(abs(fract(W.x/.75+.5)-.5)*.75,abs(fract(W.z/.75)-.5)*.75);c*=mix(.80,1.,smoothstep(0.,.012+dist*.0012,joint));
    c*=.95+.1*noise(W.xz*22.);c=haze(c,dist);
    gl_FragColor=vec4(c,mix(.22,.90,smoothstep(.0,.60,f)));
    #include <colorspace_fragment>
  }`,
}));
floor.position.z = -D * 6; floor.renderOrder = 1; scene.add(floor);

// ---- 365 lamps
const spot = (i) => { const x = day(i), row = Math.floor((x.d - 1) / 2), rows = Math.ceil(LENGTHS[x.m - 1] / 2), side = x.d % 2 ? -1 : 1; return [side * 1.86, -(x.m - 1) * D - THICK - 0.42 - row / (rows - 1) * (D - THICK - 0.95)]; };
const special = new Map(FESTIVALS.map((f) => [f.i, f.en])); if (now.inYear) special.set(now.i, special.has(now.i) ? `Today, ${special.get(now.i)}` : 'Today');
const tall = (i) => (special.has(i) ? 1.02 : 0.16);
const lathe = (p, n = 20) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), n);
const clay = new T.ShaderMaterial({
  uniforms: { time: clock }, side: T.DoubleSide, vertexShader: 'varying vec3 N,W,P;void main(){P=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);W=w.xyz;N=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `${HAZE}varying vec3 N,W,P;void main(){vec3 V=normalize(cameraPosition-W);float f=abs(dot(normalize(N),V));vec3 c=mix(vec3(.95,.55,.18),vec3(.30,.07,.03),smoothstep(.1,.9,f));c+=vec3(1.,.62,.2)*smoothstep(.02,.10,P.y)*.55*step(P.y,.2);gl_FragColor=vec4(haze(c,length(cameraPosition-W)),1.);
  #include <colorspace_fragment>
}` });
const bowl = lathe([[0.0, 0.0], [0.05, 0.0], [0.06, 0.02], [0.125, 0.075], [0.135, 0.105], [0.11, 0.09], [0, 0.07]]), stand = lathe([[0.0, 0.0], [0.17, 0.0], [0.17, 0.03], [0.06, 0.07], [0.03, 0.14], [0.025, 0.42], [0.055, 0.46], [0.025, 0.5], [0.025, 0.8], [0.06, 0.86], [0, 0.87]]);
const o = new T.Object3D(), bowls = new T.InstancedMesh(bowl, clay, DAYS), stands = new T.InstancedMesh(stand, clay, special.size), flames = new Float32Array(DAYS * 4);
let n = 0;
for (let i = 0; i < DAYS; i++) {
  const [x, z] = spot(i), big = special.has(i), h = big ? 0.86 : 0, s = big ? 1.5 : 1;
  o.position.set(x, h, z); o.scale.setScalar(s); o.updateMatrix(); bowls.setMatrixAt(i, o.matrix);
  if (big) { o.position.y = 0; o.scale.setScalar(1); o.updateMatrix(); stands.setMatrixAt(n++, o.matrix); }
  flames.set([x, h + 0.1 * s, z, big ? 2.0 : 1], i * 4);
}
const billboards = (attr, count, material) => { const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); Object.entries(attr).forEach(([k, v]) => g.setAttribute(k, v)); g.instanceCount = count; const m = new T.Mesh(g, material); m.frustumCulled = false; return m; };
const fire = new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: 5, blendSrc: 201, blendDst: 205, uniforms: { time: clock, day: { value: 0 } },
  vertexShader: `attribute vec4 at;uniform float time,day;varying vec2 v;varying float s,seed,fade;
  void main(){v=position.xy*2.;seed=fract(at.x*3.1+at.z*7.7);float near=exp(-pow((at.z-day)*1.6,2.));s=at.w*(1.+.6*near*step(at.w,1.5));vec3 p=at.xyz;p.y+=.115*s;vec4 q=viewMatrix*modelMatrix*vec4(p,1.);
    float d=-q.z;fade=smoothstep(.9,2.1,d)*mix(1.,.45,smoothstep(12.,45.,d));q.xy+=position.xy*.82*s*vec2(1.,(modelMatrix*vec4(0.,1.,0.,0.)).y);gl_Position=projectionMatrix*q;}`,
  fragmentShader: `${NOISE}varying vec2 v;varying float s,seed,fade;uniform float time;
  void main(){vec2 p=v/.36;float w=noise(vec2(p.y*1.1-time*2.6,seed*40.+time*.7))-.5;p.x+=w*.38*smoothstep(-.7,1.2,p.y);
    float y=(p.y+.62)/1.75,body=smoothstep(1.,.35,abs(p.x)/(.40*pow(max(y,0.),.45)*pow(max(1.-y,0.),.8)*1.9+.001))*step(0.,y)*step(y,1.);
    float halo=exp(-dot(v,v)*6.)*.20+exp(-dot(v,v)*40.)*.22;halo*=smoothstep(1.,.6,length(v));
    vec3 c=mix(vec3(1.,.50,.12),vec3(1.,.95,.74),smoothstep(.0,.8,body)*smoothstep(1.05,.2,y))*body+vec3(1.,.50,.18)*halo*(.9+.2*sin(time*7.+seed*50.));
    gl_FragColor=vec4(c*fade,body*fade);}`,
});
const at = new T.InstancedBufferAttribute(flames, 4);
world.add(bowls, stands); { const a = new T.InstancedMesh(bowl, clay, DAYS), b = new T.InstancedMesh(stand, clay, special.size); a.instanceMatrix = bowls.instanceMatrix; b.instanceMatrix = stands.instanceMatrix; [a, b, bowls, stands].forEach((m) => { m.frustumCulled = false; }); mirror.add(a, b); }
const f1 = billboards({ at }, DAYS, fire), f2 = billboards({ at }, DAYS, fire); f1.renderOrder = 3; world.add(f1); mirror.add(f2);

// ---- Weather: every room has its own
const PER = 170, air = new Float32Array(12 * PER * 4), tone = new Float32Array(12 * PER * 4), rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(83);
ROOMS.forEach((r, k) => { const [kind, c1, c2] = r.air, a = new T.Color(c1), b = new T.Color(c2); for (let i = 0; i < PER; i++) { const j = (k * PER + i) * 4, c = rnd() < 0.5 ? a : b; air.set([(rnd() * 2 - 1) * 4.6, rnd(), -k * D - THICK - 0.2 - rnd() * (D - THICK - 0.4), rnd()], j); tone.set([c.r, c.g, c.b, kind], j); } });
const weather = billboards({ air: new T.InstancedBufferAttribute(air, 4), tone: new T.InstancedBufferAttribute(tone, 4) }, 12 * PER, new T.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { time: clock, z: { value: 0 } },
  vertexShader: `attribute vec4 air,tone;uniform float time;varying vec2 v;varying vec4 c;varying float a,r;
  void main(){float k=tone.w;r=air.w;vec3 p=air.xyz;float H=6.4,sp=k<.5?.34:k<1.5?5.2:k<2.5?.30:k<3.5?-.16:k<4.5?-.55:.05;
    p.y=mod(air.y*H-time*sp*(.7+.6*r),H);p.x+=(k<.5||k>1.5&&k<2.5?sin(time*(.4+r*.6)+r*30.)*.35:k>2.5&&k<3.5?sin(time*.25+r*40.)*.7:0.);
    vec4 q=viewMatrix*vec4(p,1.);float d=-q.z,s=k<.5?.095:k<1.5?.55:k<2.5?.055:k<3.5?.75:k<4.5?.05:.035;s*=.6+.8*r;
    v=position.xy*2.;vec2 e=position.xy*s;if(k<.5){float an=time*(.6+r)+r*20.;e.x*=.35+.65*abs(cos(an));e=mat2(cos(an*.6),sin(an*.6),-sin(an*.6),cos(an*.6))*e;}else if(k<1.5)e.x*=.022;
    q.xy+=e;c=tone;a=smoothstep(1.2,3.2,d)*smoothstep(26.,9.,d)*smoothstep(0.,.5,p.y)*smoothstep(H,H-1.2,p.y)*(k<1.5&&k>.5?.42:k>2.5&&k<3.5?.17:k>4.5?.5:.92);gl_Position=projectionMatrix*q;}`,
  fragmentShader: `varying vec2 v;varying vec4 c;varying float a,r;void main(){float k=c.w,l=length(v),m;
    if(k<.5)m=smoothstep(1.,.82,length(vec2(v.x*(1.5+.5*v.y),v.y)));else if(k<1.5)m=(1.-abs(v.x))*smoothstep(1.,.2,abs(v.y));else if(k>2.5&&k<3.5)m=pow(max(1.-l,0.),1.4);else m=smoothstep(1.,.25,l);
    gl_FragColor=vec4(c.rgb*(k<.5?.8+.35*v.y:1.),m*a);if(gl_FragColor.a<.004)discard;
    #include <colorspace_fragment>
  }`,
}));
weather.renderOrder = 4; scene.add(weather);

// ---- Walking
const FIRST = 9.6, LAST = -(12 * D) + 1.0, total = FIRST - LAST; // where the walk starts and ends
const AHEAD = 3.1; // the lamp this far in front is the day being read out
const partFor = (z) => (FIRST - z) / total, monthView = (m) => partFor(-(m - 1) * D - THICK - 0.35);
let z = FIRST, W = 1, H = 1, phone = false, current = -2; const look = { x: 0, y: 0, tx: 0, ty: 0 };
$('#today').textContent = `${now.inYear ? 'Today is ' : ''}${bsText(now, 'en')}`;
const buttons = ROOMS.map((r, k) => { const b = document.createElement('button'); b.style.setProperty('--c', r.hex); b.innerHTML = '<span></span>'; b.firstChild.textContent = MONTHS.en[k]; b.ariaLabel = `Walk to ${MONTHS.en[k]}`; b.onclick = () => scrollToPart(monthView(k + 1)); $('#path').append(b); return b; });
$('#go').onclick = () => scrollToPart(partFor(spot(now.i)[1] + AHEAD));
addEventListener('pointermove', (e) => { look.tx = e.clientX / W * 2 - 1; look.ty = e.clientY / H * 2 - 1; });
addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) scrollToPart(monthView(clamp(current + 1 + s, 1, 12))); });
const labs = [...special].map(([i, name]) => { const el = document.createElement('span'); el.className = 'lab'; el.textContent = name; $('#labs').append(el); const [x, zz] = spot(i); return { el, p: new T.Vector3(x, 1.02 + 0.62, zz) }; });
const v = new T.Vector3();
// The picture sits low, and at the start also to the right, to leave room for the words.
function aim(side) { camera.setViewOffset(W, H, phone ? 0 : -W * 0.15 * side, -H * (phone ? 0.17 : 0.13), W, H); }
function resize(w, h) {
  W = w; H = h; phone = stacked.matches; camera.aspect = w / h; camera.fov = phone ? 62 : 50;
  aim(0);
}
function frame(dt, time) {
  clock.value = time;
  const p = scrolled(), goal = FIRST - p * total;
  z = damp(z, goal, 3.2, dt);
  look.x = damp(look.x, look.tx, 2.5, dt); look.y = damp(look.y, look.ty, 2.5, dt);
  const bob = calm ? 0 : Math.sin(z * 2.2) * 0.018;
  camera.position.set(look.x * 0.42, EYE + bob - look.y * 0.12, z); camera.rotation.set(-look.y * 0.02, -look.x * 0.045, 0);
  aim(ramp(z, 1.2, FIRST));
  gates.forEach(([g, r], k) => { g.visible = r.visible = -k * D < z + 0.6; });
  fire.uniforms.day.value = z - AHEAD;

  // the lamp beside you is the day you are in
  const inside = z < 0.4, over = z < -(12 * D) + 2.6, k = clamp(Math.floor(-(z - AHEAD + 0.5) / D), 0, 11);
  const f = clamp((-(z - AHEAD) - k * D - THICK - 0.42) / (D - THICK - 0.95)), d = clamp(1 + Math.round(f * (LENGTHS[k] - 1)), 1, LENGTHS[k]), x = day(indexOf(k + 1, d));
  $('#one').classList.toggle('on', !inside); $('#room').classList.toggle('on', inside && !over); $('#end').classList.toggle('on', over); $('.over').classList.toggle('dawn', over);
  if (k !== current) { current = k; $('#ne').textContent = MONTHS.ne[k]; $('#note').textContent = ROOMS[k].note; }
  $('#date').textContent = `${x.d} ${MONTHS.en[k]}, ${adText(x, 'en')}`;
  buttons.forEach((b, i) => b.setAttribute('aria-current', inside && i === k));

  labs.forEach(({ el, p }) => {
    const ahead = z - p.z; let show = ahead > 1.5 && ahead < D * 0.95 && Math.floor((-p.z - THICK) / D) === Math.floor((-z + 0.9 - THICK) / D);
    if (show) { v.copy(p).project(camera); const lx = (v.x * 0.5 + 0.5) * W, ly = (0.5 - v.y * 0.5) * H, w = el.offsetWidth; show = lx > 0 && lx < W; el.style.transform = `translate(${clamp(lx - w / 2, 8, W - w - 8)}px,${ly - 30}px)`; }
    el.style.opacity = show ? 1 : 0;
  });
  gl.render(scene, camera);
}
loop(gl, resize, frame);
document.documentElement.dataset.ready = 1;
