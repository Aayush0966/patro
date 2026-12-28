// The 3D world. A month of cloth flags hangs over the Himalaya, one string to a week; other months hang to the left and right, and you turn to face them.
// Stepping back folds the month into its place among the twelve strings of the year. A festival opens onto a stone terrace where its object stands.
import * as T from './vendor/three.min.js';
import { calm, clamp, damp, geometry, loop, mix, NOISE, ramp, random, texture } from './kit.js';
import { BUILD, clock, garland, M, sky } from './objects.js';
import { banner, COLS, flag, pic, ROWS } from './art.js';
import { digits, fromBS, fromNumber, monthLength, toNumber, yearLength } from './bs.js';
import { LIGHTS, WORLD } from './months.js';
import { hillside } from './hillside.js';
import { moons } from './moons.js';

const col = (h) => new T.Color(h), HIGH = 60, FOV = 40, TAN = Math.tan(FOV * Math.PI / 360), PITCH = 0.13;

// ---- Light on the terrace, by time of day.
const LIGHT = {
  day:      { top: '#2670be', mid: '#96cdec', low: '#fde2c8', glow: '#ffe2b4', land: '#2c5a72', field: '#93a878', ice: '#5888c2', snow: '#fff6e8', haze: '#b9d8e8', key: '#fff0d8', amb: '#9ed0ff', sun: [0.74, 0.80], shine: 0.55, cloud: 0.75, star: 0, moon: 0, power: 3.1, fill: 1.0, env: 0, from: [4.5, 7, 5], dark: 0, hill: 1 },
  dawn:     { top: '#5f9fd2', mid: '#c4dfe8', low: '#ffd3b0', glow: '#ffc48c', land: '#4a5f82', field: '#b99a80', ice: '#8ba3cf', snow: '#ffe0c0', haze: '#f0d3c4', key: '#ffdcb4', amb: '#b9d4f2', sun: [0.80, 0.56], shine: 0.8, cloud: 0.6, star: 0, moon: 0, power: 3.0, fill: 0.95, env: 1, from: [6, 5, 4.5], dark: 0, hill: 1 },
  monsoon:  { top: '#58899a', mid: '#a5c6c8', low: '#e0ead9', glow: '#f2f3d6', land: '#20554a', field: '#7ea966', ice: '#8fb0ba', snow: '#edf4ee', haze: '#c8dcd6', key: '#eef5ea', amb: '#b7d8dc', sun: [0.7, 0.86], shine: 0.28, cloud: 1.0, star: 0, moon: 0, power: 2.2, fill: 1.1, env: 0, from: [3, 8, 5], dark: 0, hill: 1 },
  gold:     { top: '#3a80bb', mid: '#f4d09c', low: '#ffb676', glow: '#ffbf62', land: '#5a4a70', field: '#d08f5a', ice: '#a48ab4', snow: '#ffdca6', haze: '#f6c89c', key: '#ffd09a', amb: '#c6c9ea', sun: [0.82, 0.60], shine: 0.9, cloud: 0.7, star: 0, moon: 0, power: 3.3, fill: 0.9, env: 1, from: [6.5, 4.8, 4], dark: 0, hill: 1 },
  sunset:   { top: '#38609c', mid: '#eba27c', low: '#ffb861', glow: '#ff9a4a', land: '#3c3a62', field: '#94566c', ice: '#8270a0', snow: '#ffbd8e', haze: '#ea9c80', key: '#ffb072', amb: '#c0a4c8', sun: [0.72, 0.40], shine: 1.0, cloud: 0.8, star: 0, moon: 0, power: 2.8, fill: 0.8, env: 1, from: [5, 3.6, -2.5], dark: 1, hill: 0.62 },
  moonrise: { top: '#173a7c', mid: '#4a76b4', low: '#d99aa8', glow: '#ffd8c0', land: '#1c3260', field: '#4f6590', ice: '#5c80ba', snow: '#f3dfe0', haze: '#8492c0', key: '#ffe6cf', amb: '#8fa8e6', sun: [0.80, 0.765], shine: 0.35, cloud: 0.45, star: 0.45, moon: 1, power: 2.2, fill: 0.62, env: 2, from: [5, 6.5, 4.5], dark: 1, hill: 0.6 },
  night:    { top: '#0b1b4c', mid: '#1f3c80', low: '#6d5f9e', glow: '#8ea0e0', land: '#0f1c46', field: '#2f4678', ice: '#35539a', snow: '#a3b8e8', haze: '#344684', key: '#c4d0ff', amb: '#6480d0', sun: [0.5, 0.9], shine: 0.15, cloud: 0.35, star: 1, moon: 0, power: 1.25, fill: 0.42, env: 2, from: [-4, 7, 4], dark: 1, hill: 1 },
};
for (const m of Object.values(LIGHT)) for (const k in m) if (typeof m[k] === 'string') m[k] = col(m[k]);

for (const m of Object.values(LIGHT)) m.deep = col('#0c2c58');

// How the camera looks at each object: height of the eye, height of the centre, width that must fit.
const VIEW = {
  chariot: { y: 2.1, c: 1.85, w: 5.8 }, lotus: { y: 2.35, c: 0.85, w: 5.0 }, orrery: { y: 2.8, c: 1.35, w: 4.0 }, paddy: { y: 3.9, c: 0.35, w: 6.0 }, linga: { y: 2.3, c: 1.45, w: 4.4 }, naga: { y: 1.7, c: 1.15, w: 4.3 },
  thread: { y: 2.6, c: 0.75, w: 4.4 }, cow: { y: 1.9, c: 1.45, w: 4.4 }, flute: { y: 1.9, c: 1.2, w: 3.8 }, bangles: { y: 2.0, c: 1.2, w: 4.2 }, pole: { y: 1.9, c: 2.1, w: 6.4 }, jamara: { y: 2.9, c: 0.9, w: 4.4 }, swing: { y: 2.1, c: 1.9, w: 6.2 },
  dog: { y: 1.7, c: 1.15, w: 4.9 }, diyo: { y: 4.5, c: 0.2, w: 5.0 }, colours: { y: 2.8, c: 1.0, w: 4.9 }, sun: { y: 1.8, c: 1.5, w: 5.0 }, mandap: { y: 2.1, c: 1.75, w: 5.0, h: 4.4 }, yomari: { y: 2.7, c: 0.8, w: 5.3 }, wheel: { y: 2.0, c: 1.6, w: 5.3 },
  plate: { y: 3.2, c: 0.45, w: 4.6 }, drum: { y: 1.9, c: 1.45, w: 4.2 }, slate: { y: 1.9, c: 1.1, w: 4.8 }, trident: { y: 1.8, c: 1.75, w: 5.0 }, stupa: { y: 2.0, c: 1.7, w: 5.6 }, powder: { y: 2.3, c: 1.4, w: 5.6 }, horse: { y: 1.6, c: 1.3, w: 4.7 },
};
// Three angles on every object: the whole scene, close, and a last look from the other side.
const TURN = [[0, -0.34, 1.10, 0.0], [0.45, 0.30, 0.80, 0.10], [1, -0.10, 0.96, 0.35]];
const shot = (p) => { const a = p < TURN[1][0] ? 0 : 1, A = TURN[a], B = TURN[a + 1], t = ramp(p, A[0], B[0]); return [mix(A[1], B[1], t), mix(A[2], B[2], t), mix(A[3], B[3], t)]; };


export const parts = (key) => ({ y: Math.floor(key / 12), m: key % 12 + 1 });
// Where every flag of a month goes on the screen. box: the space it may fill, in pixels.
export function arrange(key, box, tall) {
  const { y, m } = parts(key), first = fromBS(y, m, 1), n = monthLength(y, m), rows = Math.ceil((first.weekday + n) / COLS), cw = box.w / COLS, fw = cw * (tall ? 0.87 : 0.88), fh = Math.min(box.h / rows * 0.80, fw * (tall ? 1.34 : 0.80)), pitch = Math.min(box.h / rows, fh / 0.76), days = [];
  const line = (r, u) => box.y + r * pitch + (r % 2 ? -1 : 1) * pitch * 0.05 * (u - 0.5) * 2 + pitch * 0.13 * (1 - (2 * u - 1) ** 2), deep = (r, u) => 9.8 - 0.34 * r - 0.55 * (2 * u - 1) ** 2;
  for (let i = 0; i < n; i++) { const cell = first.weekday + i, c = cell % COLS, r = Math.floor(cell / COLS), u = (c + 0.5) / COLS; days.push({ n: first.n + i, d: i + 1, cell, c, r, x: box.x + (c + 0.5) * cw, y: line(r, u), z: deep(r, u), w: fw, h: fh }); }
  return { key, rows, days, cw, fw, fh, pitch, box, line, deep, bottom: box.y + (rows - 1) * pitch + pitch * 0.13 + fh };
}

export async function world(canvas, read) { // read(x) says what is on a day: { x, now, list, own }
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 1, 0.1, 200);
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const [range, moon, path, pathNor, wall, wallNor] = await Promise.all([texture('tex/range'), texture('tex/moon'), texture('tex/path'), texture('tex/path-nor', false), texture('tex/wall'), texture('tex/wall-nor', false), document.fonts.load('600 100px Eczar', 'पुस १२'), document.fonts.load('600 40px Eczar', 'a'), document.fonts.load('600 40px Mukta', 'aक'), document.fonts.load('400 40px Mukta', 'aक')]);
  range.wrapS = T.ClampToEdgeWrapping; const L = Object.fromEntries(Object.entries(LIGHTS[0]).map(([k, v]) => [k, v.isColor ? v.clone() : Array.isArray(v) ? [...v] : v]));

  // ---- Sky and the Gaurishankar range
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { map: { value: range }, moonMap: { value: moon }, asp: { value: 1 }, shift: { value: new T.Vector2() }, time: clock, fit: { value: new T.Vector4() }, sun: { value: new T.Vector2() }, foot: { value: 0.5 }, deepness: { value: 1 }, mist: { value: 0 }, pass: { value: 0 }, disc: { value: 0 }, dusk: { value: 0 }, shine: { value: 0 }, cloud: { value: 0 }, side: { value: 0 }, star: { value: 0 }, moon: { value: 0 }, ...Object.fromEntries(['top', 'mid', 'low', 'glow', 'land', 'field', 'ice', 'snow', 'haze', 'deep'].map((k) => [k, { value: L[k] }])) },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `${NOISE}varying vec2 v;uniform sampler2D map,moonMap;uniform float asp,time,foot,deepness,side,mist,pass,disc,dusk,shine,cloud,star,moon;uniform vec2 shift,sun;uniform vec4 fit;uniform vec3 top,mid,low,glow,land,field,ice,snow,haze,deep;
    vec4 ridge(vec2 u){float x=abs(fract(u.x*.5)*2.-1.);x=1.-x;vec2 q=clamp(vec2(x,u.y),vec2(.001,.004),vec2(.999,.996));vec3 c=texture2D(map,vec2(q.x,.5+.5*q.y)).rgb;return vec4(c,texture2D(map,vec2(q.x,.5*q.y)).r*step(u.y,.996));}
    void main(){
      float y=v.y+shift.y*.25;
      vec3 c=mix(low,mid,smoothstep(.30,.62,y));c=mix(c,top,smoothstep(.52,1.12,y));
      vec2 st=(v+vec2(shift.x*.10,0.))*vec2(asp,1.)*46.,id=floor(st),fr=fract(st)-.5;float h0=hash(id+3.);c+=star*smoothstep(.55,.9,y)*step(.80,h0)*smoothstep(.10*h0,.0,length(fr-vec2(hash(id+9.)-.5,hash(id+5.)-.5)*.7))*(.7+.3*sin(time*2.+h0*90.))*vec3(1.,.96,.88);
      vec2 q=(v-sun)*vec2(asp,1.);float s=length(q);c+=glow*(shine*exp(-s*3.2)+shine*.62*exp(-s*9.));
      vec2 w=vec2(v.x*asp*1.1+shift.x*.3+time*.004,y*4.2);float cl=fbm(w+fbm(w*1.7)*.7);
      c=mix(c,mix(snow,haze,.25),smoothstep(.50,.86,cl)*smoothstep(.34,.6,y)*cloud);
      float r=.062;if(moon>.01&&s<r*1.02){vec2 e=q/r;float z=sqrt(max(1.-dot(e,e),0.));vec3 m=texture2D(moonMap,vec2(.5+atan(e.x,z)/6.2832,.5+asin(clamp(e.y,-1.,1.))/3.1416)).rgb;c=mix(c,m*vec3(1.35,1.22,1.05),smoothstep(1.,.965,length(e))*moon);}
      c=mix(c,vec3(1.,.84,.52),smoothstep(.060,.054,s)*disc);
      vec2 u=vec2((v.x-.5)*asp*fit.x+fit.z+shift.x*.5,(v.y-fit.w+shift.y*.5)*fit.y);
      vec4 m=ridge(u);float a=m.a,l=m.r,sn=smoothstep(.45,.85,m.b);
      vec3 h=mix(mix(land,field,smoothstep(.05,.75,l)),mix(ice,snow,smoothstep(.12,.62,l)),sn);h=mix(h,haze,smoothstep(.05,1.,m.g)*.72);
      float ms=smoothstep(.55,.05,u.y)*smoothstep(.30,.75,fbm(vec2(u.x*5.+time*.006,u.y*9.)));h=mix(h,mix(haze,snow,.35),ms*.55*smoothstep(.12,.32,v.y));
      c=mix(c,h,a*(1.-smoothstep(0.,.45,pass*1.45-.45*fbm(vec2(v.x*asp*2.2,v.y*4.+time*.05)))));
      float ground=smoothstep(fit.w+.26,fit.w-.02,v.y+.05*fbm(vec2(v.x*asp*3.+shift.x*2.,time*.05)));c=mix(c,mix(haze,snow,.12),ground*mist);
      c+=glow*disc*exp(-s*4.5)*.35;c*=mix(vec3(1.),vec3(.16,.20,.42),dusk);
      c=mix(c,deep,smoothstep(foot,foot-.52,v.y+max(v.x-.45,0.)*.16)*.94*deepness);c=mix(c,deep,side*smoothstep(.46,.0,v.x)*.62);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
  }));
  back.frustumCulled = false; back.renderOrder = -2; scene.add(back); const B = back.material.uniforms;


  // ---- Reflections: a small sky for day, evening and night
  const pm = new T.PMREMGenerator(gl), mirror = (a, b, c, ground, lamp, power) => { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(20, 40, 30), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: col(a) }, b: { value: col(b) }, c: { value: col(c) }, g: { value: col(ground) }, l: { value: col(lamp).multiplyScalar(power) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,c,g,l;void main(){vec3 k=mix(g,c,smoothstep(-.12,.05,p.y));k=mix(k,b,smoothstep(.05,.35,p.y));k=mix(k,a,smoothstep(.3,.95,p.y));k+=l*(smoothstep(.93,.97,dot(p,normalize(vec3(.65,.6,.5))))+.35*smoothstep(.95,.98,dot(p,normalize(vec3(-.8,.35,.55)))));gl_FragColor=vec4(k,1.);}' }))); return pm.fromScene(s, 0.02).texture; };
  const ENV = [mirror('#4a86cc', '#a8d2ea', '#ffe9cc', '#6b5138', '#ffdca4', 9), mirror('#4c78b4', '#f0c08a', '#ffc27a', '#5c3a2a', '#ffb45c', 10), mirror('#16307a', '#3f62ac', '#b08aa6', '#2a2038', '#ffc88a', 7)];
  scene.environment = ENV[0];
  const key = new T.DirectionalLight('#fff', 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 7, bottom: -4, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; scene.add(key, key.target);
  scene.fog = new T.Fog('#fff', 13, 44);


  // ---- The terrace: dry stone, a low wall behind, grass in the gaps
  const ground = new T.Group(); ground.visible = false; scene.add(ground);
  path.repeat.set(18, 1.5); pathNor.repeat.set(18, 1.5); wall.repeat.set(24, 1); wallNor.repeat.set(24, 1);
  const floor = new T.Mesh(new T.PlaneGeometry(72, 6).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: path, normalMap: pathNor, roughness: 0.95, envMapIntensity: 0.55 })); floor.position.z = 0; floor.receiveShadow = true; ground.add(floor);
  const face = new T.Mesh(new T.PlaneGeometry(72, 3), new T.MeshStandardMaterial({ map: wall, normalMap: wallNor, roughness: 1, envMapIntensity: 0.5 })); face.position.set(0, -1.62, 3); ground.add(face);
  {
    const r = random(77), rock = new T.BoxGeometry(1, 1, 1, 4, 4, 4), p = rock.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = v.length(); v.multiplyScalar(mix(1, 0.62 / l, 0.38)); const k = 1 + 0.10 * Math.sin(v.x * 9 + v.y * 5) * Math.sin(v.z * 8 + v.y * 7 + 1); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } rock.computeVertexNormals();
    const stone = path.clone(), stoneNor = pathNor.clone(); [stone, stoneNor].forEach((t) => { t.repeat.set(0.13, 0.10); t.offset.set(0.30, 0.52); t.needsUpdate = true; });
    const list = [], blades = []; for (let row = 0; row < 2; row++) for (let x = 0; x < 12;) { const w = 0.45 + r() * 0.6; list.push([x + w / 2, 0.13 + row * 0.24, -2.85 + (r() - 0.5) * 0.10, w * 1.12, 0.28 + r() * 0.05, 0.5, (r() - 0.5) * 0.14]); x += w; } for (let x = 0; x < 12;) { const w = 0.8 + r() * 0.7; list.push([x + w / 2, -0.06, 2.86, w * 1.08, 0.26, 0.56 + r() * 0.12, (r() - 0.5) * 0.05]); x += w; }
    for (let i = 0; i < 34; i++) { const x = r() * 12, z = r() < 0.72 ? -2.5 + r() * 0.25 : 2.45 + r() * 0.3; for (let j = 0; j < 9; j++) blades.push([x + (r() - 0.5) * 0.22, z + (r() - 0.5) * 0.14, 0.10 + r() * 0.20, r() * 7, 0.15 + r() * 0.5]); }
    const o = new T.Object3D(), copies = [-24, -12, 0, 12, 24], rocks = new T.InstancedMesh(rock, new T.MeshStandardMaterial({ map: stone, normalMap: stoneNor, roughness: 1, envMapIntensity: 0.6 }), list.length * 5), grass = new T.InstancedMesh(new T.ConeGeometry(0.018, 1, 3).translate(0, 0.5, 0), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), blades.length * 5); let n = 0, g = 0;
    for (const c of copies) { list.forEach(([x, y, z, w, h, d, t], i) => { o.position.set(x + c - 6, y, z); o.rotation.set(0, t, 0); o.scale.set(w, h, d); o.updateMatrix(); rocks.setMatrixAt(n, o.matrix); const k = 0.78 + 0.34 * ((i * 0.618) % 1); rocks.setColorAt(n++, new T.Color(k, k * 0.98, k * 0.94)); }); blades.forEach(([x, z, h, a, b], i) => { o.position.set(x + c - 6, 0, z); o.rotation.set(b * Math.cos(a), 0, b * Math.sin(a)); o.scale.set(1, h, 1); o.updateMatrix(); grass.setMatrixAt(g, o.matrix); grass.setColorAt(g++, col(['#6f9440', '#88a94a', '#5b7f39', '#a3a552'][i % 4])); }); }
    rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = grass.frustumCulled = false; ground.add(rocks, grass);
  }


  //CLOTH
  // ---- Cloth. Every flag is one instance: it has a place in the month and a place in the year, and the wind moves it in the shader.
  const plane = new T.PlaneGeometry(1, 1, 9, 10), SETS = [['at', 4], ['along', 4], ['at2', 4], ['along2', 4], ['info', 4], ['tint', 3]];
  function cloths(n) { const g = new T.InstancedBufferGeometry(); g.index = plane.index; g.setAttribute('position', plane.attributes.position); for (const [k, s] of SETS) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(n * s), s)); g.instanceCount = n; return g; }
  const shared = { time: clock, mouse: { value: new T.Vector2(9, 9) }, gust: { value: 0 }, push: { value: 1 }, asp: { value: 1 }, sun: { value: new T.Vector3(0.42, 0.60, -0.68).normalize() }, key: { value: L.key }, amb: { value: L.amb }, haze: { value: L.haze }, born: { value: calm ? 1 : 0 } };
  const own = () => ({ art: { value: null }, sheet: { value: new T.Vector2(COLS, ROWS) }, ratio: { value: 1 }, ratio2: { value: 0.82 }, pick: { value: -1 }, grow: { value: 0 }, hide: { value: -1 }, morph: { value: 0 }, dim: { value: 0 }, still: { value: 0 }, show: { value: 1 }, skip: { value: -1 }, month: { value: -1 }, lift: { value: 0 } });
  const clothMaterial = (uniforms, inked) => new T.ShaderMaterial({
    side: T.DoubleSide, toneMapped: false, defines: inked ? { INKED: 1 } : {}, uniforms: { ...shared, ...uniforms },
    vertexShader: `attribute vec4 at,along,at2,along2,info;attribute vec3 tint;uniform float time,gust,push,asp,ratio,ratio2,pick,grow,hide,morph,dim,still,show,skip,month,lift,born;uniform vec2 mouse;
    varying vec2 v;varying vec3 N,W,C;varying vec4 I;varying float hot,away,near;
    float wind,seed,chosen,rat,w;vec3 A,T0,N0;
    vec3 cloth(vec2 q){float d=q.y,h=w*rat;
      float roll=sin(time*.7+A.x*.35+A.y*.5)*.5+.5,calm=(1.-.55*chosen)*(1.-still);
      float a=(.03+.20*roll*roll+.05*sin(time*1.9+seed*30.)+wind*1.3*push)*calm;                                  // the whole flag leans with the wind
      vec3 down=normalize(vec3(0.,-1.,0.)*cos(a)+N0*sin(a)),n=normalize(cross(T0,down));
      float s=time*(2.8+seed)+seed*40.,amp=w*(.030+.040*roll+.20*abs(wind))*(1.-.5*chosen)*(1.-still*.55);
      float wave=sin(d*5.2-s+q.x*2.3)*d+.45*sin(d*9.-s*1.7+q.x*5.+seed*9.)*d+.35*sin(q.x*7.+s*.6)*d*d;
      return A+T0*q.x*w*(1.-.04*d)+down*d*h+n*wave*amp+vec3(0.,-.03*w*(1.-4.*q.x*q.x),0.);}
    void main(){seed=along.w;chosen=(1.-step(.5,abs(info.z-pick)))*grow;hot=chosen;
      float m=clamp(morph*1.7-along2.w*.7,0.,1.);m=m*m*(3.-2.*m);A=mix(at.xyz,at2.xyz,m);A+=normalize(A)*-.9*sin(m*3.1416);w=mix(at.w,at2.w,m);rat=mix(ratio,ratio2,m);T0=normalize(mix(along.xyz,along2.xyz,m));
      A*=1.+.34*dim-.07*chosen;w*=1.+.10*chosen;w*=1.-step(abs(info.z-hide),.5);
      #ifdef INKED
      float on=clamp(show*2.2-info.w*.05-seed*.35,0.,1.);on=on*on*(3.-2.*on);w*=on*(1.-step(abs(info.y-skip),.5));float up=(1.-step(.5,abs(info.y-month)))*lift;w*=1.+.16*up;A*=1.-.05*up;hot=up;
      #else
      float on=clamp(born*2.4-info.x*.034,0.,1.);on=1.-pow(1.-on,3.);w*=on;
      #endif
      N0=normalize(cross(T0,vec3(0.,1.,0.)));if(dot(N0,A)<0.)N0=-N0;
      vec4 c=projectionMatrix*modelViewMatrix*vec4(A-vec3(0.,w*rat*.5,0.),1.);vec2 e=(c.xy/c.w-mouse)*vec2(asp,1.);wind=gust*exp(-dot(e,e)*9.)*(1.-still);
      vec2 q=vec2(position.x,.5-position.y);vec3 p=cloth(q),px=cloth(q+vec2(.04,0.))-p,py=cloth(q+vec2(0.,.04))-p;
      N=normalize(mat3(modelMatrix)*cross(px,py));W=(modelMatrix*vec4(p,1.)).xyz;away=length(p);v=vec2(q.x+.5,q.y);I=info;C=tint;near=smoothstep(.10,.30,w/away*4.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `${NOISE}varying vec2 v;varying vec3 N,W,C;varying vec4 I;varying float hot,away,near;uniform sampler2D art;uniform vec3 sun,key,amb,haze;uniform vec2 sheet;uniform float dim,still;
    void main(){
      if(v.y>1.-(1.-still)*near*.022*noise(vec2(v.x*60.+I.z,1.))-still*.010*fbm(vec2(v.x*150.,2.)))discard;
      float cell=floor(I.x+.5);
      #ifdef INKED
      vec2 u=(vec2(mod(cell,8.),floor((cell+.5)/8.))+clamp(v,.01,.99))/vec2(8.,4.);vec3 dye=mix(C,dot(C,vec3(.21,.72,.07))>.25?C*vec3(.10,.11,.20):vec3(1.,.96,.88),texture2D(art,u).r*.92);
      #else
      if(I.y>.5&&v.y>1.-.115*(1.-abs(v.x-.5)*2.))discard;
      vec2 u=(vec2(mod(cell,sheet.x),floor((cell+.5)/sheet.x))+clamp(v,.006,.994))/sheet;vec3 dye=texture2D(art,u).rgb;
      dye=mix(dye,mix(vec3(dot(dye,vec3(.3,.6,.1))),vec3(.80,.78,.74),.45),I.w);                                     // days gone by have weathered
      #endif
      dye*=1.+near*.05*(sin(v.x*420.)*sin(v.y*380.));
      float hem=1.-.16*smoothstep(.022,.012,min(min(v.x,1.-v.x),v.y))-.14*smoothstep(.06,.0,v.y);
      vec3 n=normalize(N),V=normalize(cameraPosition-W);if(dot(n,V)<0.)n=-n;
      float front=max(dot(n,sun),0.),through=max(dot(-n,sun),0.);
      vec3 sk=mix(vec3(.62,.58,.56),amb*vec3(1.55,1.22,1.),n.y*.5+.5);
      vec3 c=dye*(sk*.66+key*(front*1.1+.12))+pow(dye,vec3(1.18))*key*through*(.95-.35*still);
      c*=hem;c+=dye*.16*hot;
      c=mix(c,haze,(1.-exp(-max(away-13.,0.)*.030))*.8);c=mix(c,haze*.72,dim*.62);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });

  // ---- From pixels to places in the sky, seen from where you stand
  const TALL = { is: false }; let W = 1, H = 1, box = { x: 0, y: 0, w: 1, h: 1 }, room = { left: 0, right: 0, top: 0, bottom: 0 }, turnBy = 1, fan = { x: 0, y: 0, w: 1, h: 1 };
  const spot = (x, y, z, out = new T.Vector3()) => { const a = (x / W * 2 - 1) * TAN * W / H, b = (1 - y / H * 2) * TAN; return out.set(a * z, (Math.sin(PITCH) + b * Math.cos(PITCH)) * z, (-Math.cos(PITCH) + b * Math.sin(PITCH)) * z); }, unit = (z) => 2 * TAN * z / H;
  const cordMaterial = (fade) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { fade }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float fade;void main(){gl_FragColor=vec4(.13,.09,.09,fade*.9);\n#include <colorspace_fragment>\n}' });
  function cords(list, thick) { const p = [], ix = []; for (const pts of list) pts.forEach((q, i) => { const k = p.length / 3, t = thick * unit(q.length()) / 2; p.push(q.x, q.y + t, q.z, q.x, q.y - t, q.z); if (i) ix.push(k - 2, k - 1, k, k - 1, k + 1, k); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; }

  // ---- Three months at a time: the one you face and its neighbours
  const heaven = new T.Group(); heaven.position.y = HIGH; scene.add(heaven);
  const slots = [0, 1, 2].map(() => { const u = own(), g = new T.Group(), mesh = new T.Mesh(cloths(32), clothMaterial(u)), fade = { value: 1 }, line = new T.Mesh(new T.BufferGeometry(), cordMaterial(fade)), pole = new T.Group(); mesh.frustumCulled = line.frustumCulled = false; line.renderOrder = 1; g.add(line, mesh, pole); g.visible = false; heaven.add(g); return { key: -1, u, g, mesh, line, fade, pole, canvas: document.createElement('canvas'), wreath: null, plan: null }; });
  const slotFor = (key) => slots[key % 3], v = new T.Vector3(), t = new T.Vector3();
  const reed = new T.MeshStandardMaterial({ color: '#b98d4e', roughness: 0.6 }), reedShape = new T.CylinderGeometry(1, 1.25, 1, 14), knot = new T.TorusGeometry(1, 0.34, 6, 18).rotateX(Math.PI / 2);
  function build(slot, key) {
    slot.key = key; const plan = slot.plan = arrange(key, box, TALL.is), a = slot.mesh.geometry.attributes, { y, m } = parts(key), Y = year.where, k = m - 1; slot.u.ratio.value = plan.fh / plan.fw;
    for (let i = 0; i < 32; i++) {
      const q = plan.days[i]; if (!q) { a.at.setW(i, 0); a.at2.setW(i, 0); continue; } spot(q.x, q.y, q.z, v); const e = 0.4 / COLS, uu = (q.c + 0.5) / COLS; t.copy(spot(q.x + plan.cw * 0.4, plan.line(q.r, uu + e), plan.deep(q.r, uu + e))).sub(spot(q.x - plan.cw * 0.4, plan.line(q.r, uu - e), plan.deep(q.r, uu - e))).normalize();
      a.at.setXYZW(i, v.x, v.y, v.z, q.w * unit(q.z)); a.along.setXYZW(i, t.x, t.y, t.z, (q.n * 0.618034) % 1); const far = Y(k, (i + 0.5) / plan.days.length); a.at2.setXYZW(i, far.p.x, far.p.y, far.p.z, far.w(plan.days.length)); a.along2.setXYZW(i, far.t.x, far.t.y, far.t.z, q.cell / 42);
    }
    for (const s of SETS) a[s[0]].needsUpdate = true;
    const left = TALL.is ? -80 : box.x - 18, right = W + 90; slot.line.geometry.dispose(); slot.line.geometry = cords(Array.from({ length: plan.rows }, (_, r) => Array.from({ length: 41 }, (_, i) => { const x = mix(left, right, i / 40), uu = (x - box.x) / box.w; return spot(x, plan.line(r, uu), 9.8 - 0.34 * r - 0.55 * clamp((2 * uu - 1) ** 2, 0, 1.4)); })), 2.2);
    slot.pole.clear(); if (!TALL.is) { const top = spot(left, box.y - 74, 9.35), foot = spot(left, H + 60, 9.35), long = top.distanceTo(foot), r = 5.5 * unit(9.35), p = new T.Mesh(reedShape, reed); slot.pole.position.copy(top).lerp(foot, 0.5); slot.pole.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), top.clone().sub(foot).normalize()); p.scale.set(r, long, r); slot.pole.add(p); for (let i = 1; i < 9; i++) { const q = new T.Mesh(knot, reed); q.scale.set(r * 1.06, r * 0.7, r * 1.06); q.position.y = long * (0.5 - i / 9 + 0.03 * Math.sin(i * 7)); slot.pole.add(q); } const cap = new T.Mesh(new T.SphereGeometry(r * 1.9, 18, 12), M.brass); cap.position.y = long / 2 + r * 1.2; slot.pole.add(cap); }
    draw(slot);
  }
  const DPR = () => Math.min(devicePixelRatio || 1, 2);
  function draw(slot) {
    const plan = slot.plan, a = slot.mesh.geometry.attributes, cw = Math.round(clamp(plan.fw * DPR() * 1.3, 110, 330)), ch = Math.round(cw * plan.fh / plan.fw), c = slot.canvas, small = plan.fw < 84; if (c.width !== cw * COLS || c.height !== ch * ROWS) { c.width = cw * COLS; c.height = ch * ROWS; slot.u.art.value?.dispose(); const tex = slot.u.art.value = new T.CanvasTexture(c); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; }
    const g = c.getContext('2d'); let here = null;
    plan.days.forEach((q, i) => { const day = read(fromNumber(q.n)); g.save(); g.translate(q.cell % COLS * cw, Math.floor(q.cell / COLS) * ch); flag(g, cw, ch, day, small); g.restore(); a.info.setXYZW(i, q.cell, q.c === 6 ? 1 : 0, q.n, day.past ? 0.26 : 0); if (day.now) here = q; const f = day.list[0]; if (f?.scene) { const p = pic(f.id); if (!p.done && !p.asked) { p.asked = true; p.ready.then(() => { slots.forEach((s) => { if (s.plan?.days.some((e) => read(fromNumber(e.n)).list[0]?.id === f.id)) draw(s); }); }); } } });
    a.info.needsUpdate = true; slot.u.art.value.needsUpdate = true;
    if (slot.wreath) { slot.g.remove(slot.wreath); slot.wreath = null; }
    if (here) { const w = slot.wreath = new T.Group(), z = here.z - 0.12, px = here.w / 2; const pts = [[-1.02, 0], [-0.62, 0.17], [0, 0.25], [0.62, 0.17], [1.02, 0]].map(([x, y]) => spot(here.x + x * px, here.y + 1 + y * here.h * (small ? 0.8 : 1), z)); garland(w, pts, here.w * unit(z) * (small ? 0.058 : 0.043)); for (const s of [-1.02, 1.02]) garland(w, [spot(here.x + s * px, here.y, z), spot(here.x + s * px * 1.01, here.y + here.h * 0.44, z)], here.w * unit(z) * (small ? 0.05 : 0.037)); slot.g.add(w); }
  }

  // ---- The year: twelve strings running from beside you up to one far peak
  const numbers = document.createElement('canvas'); numbers.width = 1024; numbers.height = 512; { const g = numbers.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.font = '600 84px Eczar'; g.lineWidth = 2; for (let n = 0; n < 32; n++) { const x = n % 8 * 128, y = Math.floor(n / 8) * 128; g.strokeRect(x + 9, y + 9, 110, 110); g.fillText(digits(n + 1), x + 64, y + 92); } }
  const inkSheet = new T.CanvasTexture(numbers); inkSheet.flipY = false; inkSheet.anisotropy = 8;
  const year = (() => {
    const u = own(), mesh = new T.Mesh(cloths(372), clothMaterial(u, true)), fade = { value: 0 }, line = new T.Mesh(new T.BufferGeometry(), cordMaterial(fade)), lines = []; u.art.value = inkSheet; u.show.value = 0; mesh.frustumCulled = line.frustumCulled = false; heaven.add(line, mesh); let shown = 0, at = [];
    const where = (k, s) => { const c = lines[k], q = 0.012 + s * 0.976; return { p: c.getPointAt(q, new T.Vector3()), t: c.getTangentAt(q, new T.Vector3()), w: (n) => Math.min(c.getLength() * 0.976 / n * 0.88, fan.size * unit(c.getPointAt(q, v).length())) }; };
    function lay() { lines.length = 0; for (let k = 0; k < 12; k++) { const s = k / 11, a = spot(fan.x, fan.y + s * fan.h, fan.near), b = spot(fan.x + fan.w, fan.top + s * fan.rise, fan.far); lines.push(new T.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const q = new T.Vector3().lerpVectors(a, b, i / 23); q.y -= Math.sin(Math.PI * i / 23) * fan.sag; return q; }))); } line.geometry.dispose(); line.geometry = cords(lines.map((c) => c.getPoints(40)), 1.6); shown = 0; }
    function fill(y) { if (shown === y) return; shown = y; const a = mesh.geometry.attributes; let i = 0; at = []; for (let k = 0; k < 12; k++) { const n = monthLength(y, k + 1); for (let d = 0; d < n; d++, i++) { const q = where(k, (d + 0.5) / n), w = q.w(n), c = col(WORLD[k].cloth[d % 5]); a.at.setXYZW(i, q.p.x, q.p.y, q.p.z, w); a.along.setXYZW(i, q.t.x, q.t.y, q.t.z, (i * 0.618034) % 1); a.at2.setXYZW(i, q.p.x, q.p.y, q.p.z, w); a.along2.setXYZW(i, q.t.x, q.t.y, q.t.z, 0); a.info.setXYZW(i, d, k, i, k + d * 0.12); a.tint.setXYZ(i, c.r, c.g, c.b); at.push({ k, d: d + 1, p: q.p, w }); } } mesh.geometry.instanceCount = i; for (const s of SETS) a[s[0]].needsUpdate = true; u.ratio.value = u.ratio2.value; }
    return { u, mesh, line, fade, where, lay, fill, hit(x, y) { let b = null, bd = 1e9; for (const f of at) { v.copy(f.p); v.y -= f.w * 0.4; v.add(heaven.position).project(camera); const d = Math.hypot((v.x * 0.5 + 0.5) * W - x, (0.5 - v.y * 0.5) * H - y); if (d < bd) { bd = d; b = f; } } return bd < 60 ? b : null; } };
  })();

  // ---- The day you chose, on a flag of its own
  const big = (() => { const u = own(), mesh = new T.Mesh(cloths(1), clothMaterial(u)), c = document.createElement('canvas'); c.width = 1200; c.height = 900; const tex = new T.CanvasTexture(c); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; u.art.value = tex; u.sheet.value = new T.Vector2(1, 1); mesh.frustumCulled = false; mesh.visible = false; const line = new T.Mesh(new T.BufferGeometry(), cordMaterial({ value: 1 })); line.frustumCulled = false; heaven.add(line, mesh); return { u, mesh, c, tex, line, k: 0, to: 0, day: null, from: null }; })();
  const paint = (words = []) => { const g = big.c.getContext('2d'), f = big.day.scene; if (f) { const p = pic(f.id); g.fillStyle = `#${LIGHT[f.mood].haze.getHexString()}`; g.fillRect(0, 0, 1200, 900); if (p.img) g.drawImage(p.img, 0, 0, 1200, 900); } else banner(g, 1200, 900, big.day, words); big.tex.needsUpdate = true; };

  // ---- Weather
  const air = (() => {
    const n = 260, r = random(41), s = new Float32Array(n * 4), g = new T.BufferGeometry(); for (let i = 0; i < n; i++) s.set([r(), r(), r(), r()], i * 4); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('s', new T.BufferAttribute(s, 4));
    const u = { time: clock, kind: { value: 0 }, amount: { value: 0 }, fall: { value: 0 }, sway: { value: 0 }, size: { value: 0.1 }, a: { value: col('#fff') }, b: { value: col('#fff') }, alpha: { value: 0 }, slide: { value: 0 }, high: { value: 1 }, wide: { value: 12 } };
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `attribute vec4 s;uniform float time,kind,amount,fall,sway,size,slide,high,wide;varying float q,on,ph;varying vec4 k;void main(){k=s;float z=mix(3.6,15.,s.z);vec3 p=vec3((fract(s.x+slide*.8*(1.-.5*s.z)+time*.004*sway*(s.w-.3))-.5)*wide*z/8.,0.,-z);float d=fract(s.y-time*fall*(.7+.6*s.w)/9.);
      if(kind>4.5&&kind<5.5)d=mix(.62,.93,s.y)+sin(time*.5+s.w*9.)*.02;p.y=(d-.5)*z*.95+1.2;p.x+=sin(time*(.5+s.w)+s.y*40.)*.35*sway;ph=time*(.8+s.w*1.6)+s.w*40.;on=step(s.w,amount);vec4 c=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;gl_PointSize=on*size*(.6+.8*s.x)*projectionMatrix[1][1]*high*.5/-c.z;q=smoothstep(15.5,11.,z)*smoothstep(0.,.06,d)*smoothstep(1.,.94,d);}`,
      fragmentShader: `uniform vec3 a,b;uniform float kind,alpha;varying float q,on,ph;varying vec4 k;void main(){if(on<.5)discard;vec2 p=gl_PointCoord-.5;vec3 c=mix(a,b,k.x);float o=1.;
      if(kind<1.5){float r=ph*.7;p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;p.y/=(.30+.55*abs(sin(ph)));o=smoothstep(.46,.40,length(p*vec2(1.+.7*(p.x+.5),1.6)));c*=.82+.3*p.x+.18;}
      else if(kind<2.5)o=smoothstep(.5,.0,length(p))*.55*(.6+.4*sin(ph));
      else if(kind<3.5)o=smoothstep(.022,.0,abs(p.x+p.y*.06))*smoothstep(.5,.1,abs(p.y))*.42;
      else if(kind<4.5)o=smoothstep(.5,.15,length(p))*.9;
      else if(kind<5.5){float r=.35*sin(ph*.5);p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;float d=abs(p.x)*1.15+abs(p.y+.08);float tail=smoothstep(.012,.0,abs(p.x-.03*sin(p.y*30.+ph*2.)))*step(.2,p.y);if(d>.30&&tail<.1)discard;c=d>.30?vec3(1.):(p.x*(p.y+.08)>0.?a:b);c*=.92+.2*p.y;o=d>.30?tail*.8:1.;}
      else{float d=length(p);o=smoothstep(.5,.0,d)*.35+smoothstep(.12,.05,d);c=mix(c,vec3(1.,.95,.8),smoothstep(.12,.03,d));o*=.75+.25*sin(ph*1.7);}
      gl_FragColor=vec4(c,o*q*alpha);
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 4; heaven.add(m); const KIND = { petal: 1, mote: 2, rain: 3, snow: 4, kite: 5, glow: 6 }; let now = -1;
    return { m, u, step(k, dt, visible) { const want = visible && now === k ? 1 : 0; u.alpha.value = damp(u.alpha.value, want, want ? 2 : 6, dt); if (now !== k && (u.alpha.value < 0.04 || calm)) { now = k; const [shape, amount, fall, sway, size, a, b] = WORLD[k].weather; u.kind.value = KIND[shape]; u.amount.value = amount; u.fall.value = fall; u.sway.value = sway; u.size.value = size; u.a.value.set(a); u.b.value.set(b); if (calm) u.alpha.value = visible ? 1 : 0; } } };
  })();

  // ---- The terrace. One festival at a time, built when you ask for it.
  const stage = { f: null, act: null, g: null, p: 0, yaw: 0, turn: 0, spin: 0, view: null, close: 0 }, made = new Map();
  function prepare(f) { if (!made.has(f.scene)) made.set(f.scene, (async () => { const g = new T.Group(), act = await BUILD[f.scene](g); act(0.5, 0); try { await gl.compileAsync(g, camera, scene); } catch { /* compiles on first draw instead */ } g.visible = false; scene.add(g); return { g, act }; })().catch((e) => { made.delete(f.scene); throw e; })); return made.get(f.scene); }
  function stand(p, out, look) {
    const s = stage.view, free = Math.max(200, W - room.left - room.right), high = Math.max(200, H - room.top - room.bottom), [yaw, close, lift] = shot(p), half = Math.tan(18 * Math.PI / 180), far = Math.max(s.w * H / free, (s.h ?? 3.7) * H / high) / 2 / half * close * (1 + stage.close), pitch = Math.atan2(s.y - s.c, 8), a = yaw + stage.yaw;
    look.set(0, s.c, 0); out.set(Math.sin(a) * far * Math.cos(pitch), s.c + Math.sin(pitch) * far + lift, Math.cos(a) * far * Math.cos(pitch));
  }

  // ---- What the page asks for
  let home = 0, want = 0, pos = 0, drag = 0, back2 = 0, morph = 0, hovered = -1, focused = -1, mode = 'sky', ready = false, turned = 0, lifted = -1; const mouse = { x: 0, y: 0, sx: 0, sy: 0, speed: 0, dir: 1, on: false }, look = { x: 0, y: 0 }, eye = new T.Vector3(), aim = new T.Vector3(), HOME = new T.Vector3(0, HIGH, 0), arrivals = [];
  const lerpLight = (A, C, f) => { for (const q in L) { if (L[q].isColor) L[q].copy(A[q]).lerp(C[q], f); else if (Array.isArray(L[q])) L[q] = A[q].map((x, i) => mix(x, C[q][i], f)); else L[q] = mix(A[q], C[q], f); } const env = ENV[(f < 0.5 ? A : C).env]; if (scene.environment !== env) scene.environment = env; };
  const rest = (k, wide) => k + (wide > 0.93 ? 0.5 : clamp([0.28, 0.62, 0.42, 0.75, 0.35, 0.55, 0.7][((k % 7) + 7) % 7], wide / 2 + 0.02, 0.98 - wide / 2)); // the photograph is mirrored at whole numbers, so never stop on one

  function frame(dt, time) {
    clock.value = calm ? 2.4 : time + 2; shared.born.value = ready ? damp(shared.born.value, 1.05, 1.5, dt) : shared.born.value;
    if (mouse.on && mouse.sx === 0) { mouse.sx = mouse.x; mouse.sy = mouse.y; } mouse.sx = damp(mouse.sx, mouse.x, 9, dt); mouse.sy = damp(mouse.sy, mouse.y, 9, dt); mouse.speed *= Math.exp(-1.5 * dt); shared.mouse.value.set(mouse.sx, mouse.sy); shared.gust.value = damp(shared.gust.value, mouse.on ? mouse.speed : 0, 6, dt); shared.push.value = damp(shared.push.value, mouse.dir, 3, dt); look.x = damp(look.x, mouse.on ? mouse.x : 0, 2, dt); look.y = damp(look.y, mouse.on ? mouse.y : 0, 2, dt);
    if (mode === 'stage') terrace(dt); else if (other) { ground.visible = false; other.frame(dt); } else heavens(dt);
    key.color.copy(L.key); key.intensity = L.power; scene.environmentIntensity = L.fill; scene.fog.color.copy(L.haze);
    gl.render(scene, camera);
  }

  function heavens(dt) {
    const before = pos; pos = damp(pos, want + drag, drag ? 22 : 5.2, dt); if (Math.abs(pos - want - drag) < 0.0006) pos = want + drag; const speed = (pos - before) / Math.max(dt, 1e-3), base = Math.floor(pos), f = pos - base;
    morph = calm ? back2 : clamp(morph + Math.sign(back2 - morph) * dt / 1.15); if (Math.abs(back2 - morph) < 0.01) morph = back2;
    big.k = calm ? big.to : clamp(big.k + Math.sign(big.to - big.k) * dt / (big.day?.scene ? 0.85 : 0.75)); if (Math.abs(big.to - big.k) < 0.012) big.k = big.to;
    // the light of the two months you are between; in the year, of the string you point at
    const now = Math.round(pos), tone = lifted >= 0 && morph > 0.5 ? lifted : -1; if (tone >= 0) { turned = damp(turned, 1, 3, dt); } else turned = damp(turned, 0, 3, dt); lerpLight(LIGHTS[((base % 12) + 12) % 12], LIGHTS[(((base + 1) % 12) + 12) % 12], ramp(f, 0.15, 0.85));
    if (turned > 0.01 && (tone >= 0 || heavens.last >= 0)) { if (tone >= 0) heavens.last = tone; const C = LIGHTS[heavens.last]; for (const q in L) { if (L[q].isColor) L[q].lerp(C[q], turned); else if (typeof L[q] === 'number') L[q] = mix(L[q], C[q], turned); } }
    // the flags
    for (const k of [now, now + 1, now - 1]) if (inside(k) && slotFor(k).key !== k && (k === now || Math.abs(speed) < 0.4 || Math.abs(pos - k) < 1.02)) { build(slotFor(k), k); if (k !== now) break; }
    const dim = big.k ? ramp(big.k, 0, 0.7) : 0;
    for (const s of slots) {
      const off = s.key - pos; s.g.visible = s.key >= 0 && Math.abs(off) < 1.05 && (Math.abs(off) < 0.5 || morph < 0.02); if (!s.g.visible) continue; s.g.rotation.y = -off * turnBy; const u = s.u; u.morph.value = morph; u.dim.value = dim; s.fade.value = clamp(1 - morph * 4) * (1 - dim * 0.7); s.pole.visible = morph < 0.02; if (morph) s.pole.visible = false; if (s.wreath) s.wreath.visible = morph < 0.02 && big.k < 0.05 && shared.born.value > 0.9;
      const p = hovered >= 0 ? hovered : focused; if (p !== u.pick.value && p >= 0) { u.pick.value = p; u.grow.value = 0; } u.grow.value = damp(u.grow.value, p >= 0 && !big.day ? 1 : 0, 9, dt); u.hide.value = big.day && big.k > 0 ? big.day.x.n : -1;
    }
    shared.gust.value = Math.min(1.2, shared.gust.value + Math.abs(speed) * 0.02);
    const Y = year.u; year.mesh.visible = year.line.visible = morph > 0.001; if (morph > 0.001) { const { y, m } = parts(now); year.fill(y); Y.show.value = morph; Y.skip.value = morph > 0.985 && back2 === 1 ? -1 : m - 1; year.fade.value = ramp(morph, 0.4, 1); if (lifted >= 0) { if (Y.month.value !== lifted) { Y.month.value = lifted; Y.lift.value = 0; } } Y.lift.value = damp(Y.lift.value, lifted >= 0 ? 1 : 0, 8, dt); for (const s of slots) if (s.g.visible && Y.skip.value < 0) s.mesh.visible = false; else s.mesh.visible = true; } else for (const s of slots) s.mesh.visible = true;
    // the chosen flag flies to you, or fills the view when a festival opens behind it
    big.mesh.visible = big.line.visible = !!big.day && big.k > 0; if (big.day) {
      const e = big.k * big.k * (3 - 2 * big.k), q = big.from, scene2 = !!big.day.scene, tw = scene2 ? Math.max(W * 1.16, H * 1.16 * 4 / 3) : Math.min((W - room.left - room.right) * 0.86, (H - room.top - room.bottom) * 0.80 * 4 / 3), th = tw * 0.75, tx = scene2 ? W / 2 : room.left + (W - room.left - room.right) / 2, ty = scene2 ? H / 2 - th / 2 : room.top + (H - room.top - room.bottom - th) / 2, z = mix(q.z - 0.2, 6.2, e), x = mix(q.x, tx, e), y = mix(q.y, ty, e), w = Math.exp(mix(Math.log(q.w), Math.log(tw), e)), a = big.mesh.geometry.attributes; spot(x, y, z, v); a.at.setXYZW(0, v.x, v.y, v.z, w * unit(z)); a.along.setXYZW(0, 1, 0, 0, 0.3); a.at.needsUpdate = a.along.needsUpdate = true; big.u.ratio.value = mix(q.h / q.w, 0.75, e); big.u.still.value = scene2 ? e : 0.25; big.line.visible = !scene2;
      if (!scene2) { big.line.geometry.dispose(); big.line.geometry = cords([[-0.7, -0.5, 0.5, 0.7].map((s) => spot(x + s * Math.max(w, 10) * (Math.abs(s) > 0.6 ? 4 : 1), y - (Math.abs(s) > 0.6 ? w * 0.55 : 1), z))], 3 * e); }
      if (big.k === big.to) { arrivals.splice(0).forEach((r) => r()); if (big.to === 0) big.day = null; }
    }
    heaven.visible = true; ground.visible = false; for (const m of made.values()) m.then((s) => { if (mode !== 'stage' && !other) s.g.visible = false; }, () => {});
    air.step(turned > 0.5 && heavens.last >= 0 ? heavens.last : ((now % 12) + 12) % 12, dt, Math.abs(speed) < 1.2); air.u.slide.value = pos - home;
    // where you stand
    camera.fov = FOV; camera.clearViewOffset(); camera.position.set(look.x * 0.42, HIGH + look.y * 0.20, 0); aim.set(look.x * 0.12, HIGH + Math.sin(PITCH) * 9 + look.y * 0.08, -Math.cos(PITCH) * 9); camera.lookAt(aim); camera.updateMatrixWorld();
    key.position.set(4, HIGH + 7, 5); key.target.position.set(0, HIGH, -8);
    // the mountains turn with you
    const size = range.image.width / range.image.height * 2, hh = TALL.is ? 0.40 : Math.max(0.52, W / H / size / 0.90), wide = W / H / (hh * size), even = base - base % 2, pan = mix(rest(base, wide), rest(base + 1, wide), f) - even, up = 1 - 0.06 * morph;
    B.fit.value.set(1 / (hh * size) * up, 1 / hh * up, pan, 0); B.pass.value = ramp(1 - Math.abs(f - 0.5) * 2.3, 0.05, 0.75) * 0.85; B.foot.value = TALL.is ? 0.46 : 0.44; B.deepness.value = 1; B.side.value = TALL.is ? 0.25 : 1; B.mist.value = 0; B.shift.value.set(look.x * 0.012, -look.y * 0.012); B.sun.value.set(L.sun[0] + (0.5 - Math.abs(f - 0.5)) * 0.4, L.sun[1]); for (const q of ['shine', 'cloud', 'star', 'moon']) B[q].value = L[q]; B.disc.value = B.dusk.value = 0;
  }
  heavens.last = -1;

  function terrace(dt) {
    heaven.visible = false; ground.visible = back.visible = true; const A = LIGHT[stage.f.mood]; lerpLight(A, A, 0); stage.p = calm ? (stage.at ?? 0.8) : stage.at ?? Math.min(1, stage.p + dt / 7.5); const p = ramp(stage.p) * 0.35 + stage.p * 0.65;
    stage.turn += stage.spin * dt; stage.spin *= Math.exp(-3 * dt); stage.yaw = damp(stage.yaw, stage.turn, 10, dt); stage.close = damp(stage.close, 0, 2.2, dt); stand(p, eye, aim); eye.x += look.x * 0.35; eye.y = Math.max(0.35, eye.y + look.y * 0.14);
    camera.fov = 36; camera.position.copy(eye); camera.setViewOffset(W, H, W / 2 - (room.left + (W - room.left - room.right) / 2), H / 2 - (room.top + (H - room.top - room.bottom) / 2), W, H); camera.lookAt(aim); camera.updateMatrixWorld();
    v.set(camera.position.x * 0, 0.35, -2.9).project(camera); const horizon = clamp(v.y * 0.5 + 0.5, 0.05, 0.62), tall = TALL.is, size = range.image.width / range.image.height * 2, hh = Math.max(tall ? 0.30 : 0.36, Math.min(tall ? 0.36 : 0.46, (0.97 - horizon) * 0.62)) * L.hill, wide = W / H / (hh * size), n = stage.f.m * 3 + stage.f.d, rise = (y) => horizon + (y - 0.30) * (0.97 - horizon) / 0.67;
    B.fit.value.set(1 / (hh * size), 1 / hh, (wide > 0.96 ? 0.5 : mix(wide / 2 + 0.02, 0.98 - wide / 2, [0.75, 0.2, 0.95, 0.45, 0.05, 0.65, 0.3, 0.85, 0.1, 0.55][n % 10])) - stage.yaw * 0.28, horizon - 0.05); B.pass.value = 0; B.deepness.value = B.side.value = 0; B.mist.value = 1; B.shift.value.set(look.x * 0.011 + camera.rotation.y * -0.05, look.y * -0.01);
    B.sun.value.set(L.moon > 0.3 && !tall ? (room.left + (W - room.left - room.right) * 0.16) / W : L.sun[0] * (1 - room.right / W), L.moon > 0.3 ? (tall ? horizon + 0.17 : L.sun[1]) : rise(L.sun[1])); for (const q of ['shine', 'cloud', 'star', 'moon']) B[q].value = L[q]; B.disc.value = B.dusk.value = 0;
    stage.act(p, clock.value); if (stage.act.sun) { const q = stage.act.sun(p); B.disc.value = 1; B.dusk.value = q.dark * 0.92; B.sun.value.y = q.y + horizon - 0.18; L.power *= 1 - 0.75 * q.dark; L.fill *= 1 - 0.6 * q.dark; }
    const d = B.dusk.value; sky.top.value.copy(L.top).multiplyScalar(1 - 0.7 * d); sky.low.value.copy(L.low).multiplyScalar(1 - 0.75 * d); sky.lit.value.copy(L.glow).multiplyScalar(1 - 0.8 * d); sky.sun.value.set((B.sun.value.x - 0.5) * 1.3, mix(0.12, 0.5, clamp(L.sun[1] - 0.4)), -0.8);
    key.position.set(L.from[0], L.from[1], L.from[2]); key.target.position.set(0, 0.6, 0);
  }

  // The other two designs draw their own sky. They share the light, the mountains, the festival objects and the terrace.
  let other = null; const views = {}, size = () => ({ W, H, box, room, tall: TALL.is });
  const kit = { gl, scene, camera, B, back, L, key, ENV, range, moon, look, shared, lerpLight, rest, prepare, stage, size, read, build: BUILD };
  function use(name) {
    if (other) other.leave(); heaven.visible = name === 'flags'; other = name === 'flags' ? null : (views[name] ??= { hillside, moons }[name](kit)); drag = 0; back.visible = true; scene.fog.near = 13; scene.fog.far = 44; Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 7, bottom: -4, near: 1, far: 30 }); key.shadow.camera.updateProjectionMatrix();
    if (other) { other.resize(); other.enter(want); } else { pos = want; slots.forEach((s) => { s.key = -1; }); }
  }

  const inside = (k) => k >= 2001 * 12 && k <= 2090 * 12 + 11;
  const api = {
    // Sizes come from the page: box for the month, room for the free part of the screen, fan for the year.
    use, get design() { return other ? other.name : 'flags'; }, places: (k) => (other ? other.places(k) : arrange(k, box, TALL.is).days), get other() { return other; },
    layout(s) { box = s.box; room = s.room; fan = s.fan; TALL.is = s.tall; },
    resize(w, h) { W = w; H = h; api.measure?.(w, h); camera.aspect = w / h; shared.asp.value = B.asp.value = w / h; air.u.high.value = h * gl.getPixelRatio(); air.u.wide.value = Math.max(8, 9 * w / h); turnBy = 2 * Math.atan(TAN * w / h) * 1.16 + 0.12; year.lay(); slots.forEach((s) => { s.key = -1; s.g.visible = false; }); other?.resize(); if (big.day && big.k) { const q = arrange(Math.round(want), box, TALL.is).days.find((e) => e.n === big.day.x.n); if (q) big.from = q; } },
    show(key, jump) { if (jump && Math.abs(key - pos) > 1.5) pos = key - Math.sign(key - pos); want = key; drag = 0; other?.show(key, jump); if (!ready) pos = home = key; }, drag(d) { drag = d; other?.drag?.(d); }, back(on) { other?.back?.(on); back2 = on && !other ? 1 : 0; if (on) hovered = -1; },
    hover(n) { hovered = n; other?.hover?.(n); }, focus(n) { focused = n; other?.hover?.(n); }, lift(k) { lifted = k; }, stringAt: (x, y) => (morph > 0.9 ? year.hit(x, y) : null),
    redraw() { other?.redraw(); slots.forEach((s) => { if (s.key >= 0) draw(s); }); },
    // Take one flag down. Resolves when it has arrived.
    take(day, words) { if (other) return other.take(day, words); big.day = day; big.to = 1; big.from = arrange(want, box, TALL.is).days.find((q) => q.n === day.x.n); paint(words); return new Promise((r) => arrivals.push(r)); }, words: (w) => (other ? other.words?.(w) : big.day && paint(w)), release() { if (other) return other.release(); big.to = 0; return big.day ? new Promise((r) => arrivals.push(r)) : Promise.resolve(); }, drop() { other?.drop(); big.k = big.to = 0; big.day = null; arrivals.splice(0).forEach((r) => r()); },
    prepare, async enter(f) { const s = await prepare(f); for (const m of made.values()) m.then((o) => { o.g.visible = o === s; }, () => {}); Object.assign(stage, { f, act: s.act, g: s.g, view: VIEW[f.scene], p: 0, yaw: 0, turn: 0, spin: 0, close: 0.35 }); s.g.position.set(0, 0, 0); s.g.scale.setScalar(1); s.g.rotation.set(0, 0, 0); if (s.g.parent !== scene) scene.add(s.g); mode = 'stage'; other?.away?.(); }, leave() { mode = 'sky'; for (const m of made.values()) m.then((o) => { if (mode !== 'stage') o.g.visible = false; }, () => {}); Promise.resolve().then(() => mode === 'sky' && other?.home?.()); }, replay() { stage.p = 0; }, turn(d, v2 = 0) { stage.turn += d; stage.spin = v2; },
    pointer(e) { mouse.speed = Math.min(1.4, mouse.speed + Math.hypot(e.movementX, e.movementY) / 90); if (Math.abs(e.movementX) > 1) mouse.dir = Math.sign(e.movementX); mouse.x = e.clientX / W * 2 - 1; mouse.y = 1 - e.clientY / H * 2; mouse.on = true; },
    mood: (f) => LIGHT[f.mood], stage, renderer: gl, get settled() { return other ? other.settled : pos === want + drag && morph === back2 && big.k === big.to; }, get mode() { return mode; },
    run() { const fit = loop(gl, (w, h) => api.resize(w, h), frame); ready = true; api.fit = fit; return fit; },
  };
  return api;
}
