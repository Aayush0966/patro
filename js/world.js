// The 3D world. Prayer flags hang in the sky, one per day; below them a stone path runs past every festival of the year.
// Scrolling moves the camera: down from the flags, then along the path, 22 steps from one festival to the next.
import * as T from './vendor/three.min.js';
import { calm, clamp, damp, geometry, loop, mix, NOISE, ramp, random, texture } from './kit.js';
import { BUILD, clock, M, sky } from './objects.js';
import { digits, fromBS, fromNumber, monthLength, MONTHS, toNumber, yearLength } from './bs.js';

const STEP = 22, LIFT = 26, col = (h) => new T.Color(h);
// Sky, air, fire, water, earth: the traditional order of the five colours.
const CLOTH = ['#1c62c0', '#f8f4ea', '#d3202f', '#12915a', '#f9b515'].map(col);

// ---- Light for each time of day. Colours are blended while you walk.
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

export async function world(canvas, stops, now, year) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.1, 200), DAYS = yearLength(year);
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const [range, moon, path, pathNor, wall, wallNor] = await Promise.all([texture('tex/range'), texture('tex/moon'), texture('tex/path'), texture('tex/path-nor', false), texture('tex/wall'), texture('tex/wall-nor', false), document.fonts.load('600 100px Eczar', 'पुस १२'), document.fonts.load('600 40px Eczar', 'a')]);
  range.wrapS = T.ClampToEdgeWrapping; const NOW = LIGHT.day, L = Object.fromEntries(Object.entries(NOW).map(([k, v]) => [k, v.isColor ? v.clone() : Array.isArray(v) ? [...v] : v]));

  // ---- Sky and the Gaurishankar range
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { map: { value: range }, moonMap: { value: moon }, asp: { value: 1 }, shift: { value: new T.Vector2() }, time: clock, fit: { value: new T.Vector4() }, sun: { value: new T.Vector2() }, foot: { value: 0.5 }, deep: { value: 1 }, mist: { value: 0 }, pass: { value: 0 }, disc: { value: 0 }, dusk: { value: 0 }, shine: { value: 0 }, cloud: { value: 0 }, star: { value: 0 }, moon: { value: 0 }, ...Object.fromEntries(['top', 'mid', 'low', 'glow', 'land', 'field', 'ice', 'snow', 'haze'].map((k) => [k, { value: L[k] }])) },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `${NOISE}varying vec2 v;uniform sampler2D map,moonMap;uniform float asp,time,foot,deep,mist,pass,disc,dusk,shine,cloud,star,moon;uniform vec2 shift,sun;uniform vec4 fit;uniform vec3 top,mid,low,glow,land,field,ice,snow,haze;
    vec4 ridge(vec2 u){float x=abs(fract(u.x*.5)*2.-1.);x=1.-x;vec2 q=clamp(vec2(x,u.y),vec2(.001,.004),vec2(.999,.996));vec3 c=texture2D(map,vec2(q.x,.5+.5*q.y)).rgb;return vec4(c,texture2D(map,vec2(q.x,.5*q.y)).r*step(u.y,.996));}
    vec3 k(float a,float b,float c){return pow(vec3(a,b,c)/255.,vec3(2.2));}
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
      c=mix(c,k(12.,44.,88.),smoothstep(foot,foot-.52,v.y+max(v.x-.45,0.)*.16)*.94*deep);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=dither(gl_FragCoord.xy);}`,
  }));
  back.frustumCulled = false; back.renderOrder = -2; scene.add(back); const B = back.material.uniforms;

  // ---- Reflections: a small sky for day, evening and night
  const pm = new T.PMREMGenerator(gl), room = (a, b, c, ground, lamp, power) => { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(20, 40, 30), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: col(a) }, b: { value: col(b) }, c: { value: col(c) }, g: { value: col(ground) }, l: { value: col(lamp).multiplyScalar(power) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,c,g,l;void main(){vec3 k=mix(g,c,smoothstep(-.12,.05,p.y));k=mix(k,b,smoothstep(.05,.35,p.y));k=mix(k,a,smoothstep(.3,.95,p.y));k+=l*(smoothstep(.93,.97,dot(p,normalize(vec3(.65,.6,.5))))+.35*smoothstep(.95,.98,dot(p,normalize(vec3(-.8,.35,.55)))));gl_FragColor=vec4(k,1.);}' }))); return pm.fromScene(s, 0.02).texture; };
  const ENV = [room('#4a86cc', '#a8d2ea', '#ffe9cc', '#6b5138', '#ffdca4', 9), room('#4c78b4', '#f0c08a', '#ffc27a', '#5c3a2a', '#ffb45c', 10), room('#16307a', '#3f62ac', '#b08aa6', '#2a2038', '#ffc88a', 7)];
  scene.environment = ENV[0];
  const key = new T.DirectionalLight('#fff', 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 7, bottom: -4, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; scene.add(key, key.target);
  scene.fog = new T.Fog('#fff', 13, 44);

  // ---- One printed sheet: numbers 1 to 32 and the month names
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = 2048;
  {
    const g = sheet.getContext('2d'), cw = 256, ch = 300; g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center';
    for (let n = 1; n <= 32; n++) {
      g.save(); g.translate((n - 1) % 8 * cw, Math.floor((n - 1) / 8) * ch); g.lineWidth = 5; g.strokeRect(20, 20, cw - 40, ch - 40); g.lineWidth = 2; g.strokeRect(30, 30, cw - 60, ch - 60);
      for (let i = 0; i < 9; i++) for (const yy of [44, ch - 44]) { g.beginPath(); g.arc(48 + i * 20, yy, 4, 0, 7); g.fill(); }
      g.font = '600 150px Eczar'; g.fillText(digits(n), cw / 2, 182); g.restore();
    }
    MONTHS.ne.forEach((m, i) => { g.font = '600 62px Eczar'; g.fillText(m, (i % 6) * 340 + 170, 1290 + Math.floor(i / 6) * 100); });
  }
  const print = new T.CanvasTexture(sheet); print.anisotropy = 8; print.flipY = false;

  // ---- Cloth: every flag is one instance, moved by the wind in the shader
  const plane = new T.PlaneGeometry(1, 1, 9, 10);
  function cloths(n) { const g = new T.InstancedBufferGeometry(); g.index = plane.index; g.setAttribute('position', plane.attributes.position); for (const [k, s] of [['at', 4], ['along', 4], ['info', 4], ['tint', 3]]) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(n * s), s)); g.instanceCount = n; return g; }
  const put = (g, j, p, t, w, d, own = 0) => { const a = g.attributes, i = d.index, c = CLOTH[((i % 5) + 5) % 5], fade = 0.90 + 0.10 * ((i * 0.7548) % 1); a.at.setXYZW(j, p.x, p.y, p.z, w); a.along.setXYZW(j, t.x, t.y, t.z, (i * 0.618034) % 1); a.info.setXYZW(j, d.d - 1, d.m - 1, i, own); a.tint.setXYZ(j, c.r * fade, c.g * fade, c.b * fade); };
  const shared = { time: clock, print: { value: print }, mouse: { value: new T.Vector2(9, 9) }, gust: { value: 0 }, push: { value: 0 }, asp: { value: 1 }, sun: { value: new T.Vector3(0.48, 0.62, -0.62).normalize() }, key: { value: L.key }, amb: { value: L.amb }, haze: { value: L.haze }, lit: { value: 1 } };
  const clothMaterial = (own) => new T.ShaderMaterial({
    side: T.DoubleSide, toneMapped: false, uniforms: { ...shared, ...own },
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
    fragmentShader: `${NOISE}varying vec2 v;varying vec3 N,W,C;varying vec4 I;varying float hot;uniform sampler2D print;uniform vec3 sun,key,amb,haze;uniform float clear,lit;
    void main(){
      float away=length(cameraPosition-W);if(away<clear)discard; // nothing hangs between you and the chosen flag
      float near=smoothstep(10.,3.,away);
      if(v.y>1.-near*.035*noise(vec2(v.x*60.+I.z,1.)))discard;
      float dn=floor(I.x+.5),mn=floor(I.y+.5);vec2 cell=vec2(mod(dn,8.),floor((dn+.5)/8.));vec2 u=(cell+clamp(v,.01,.99))*vec2(256.,300.)/2048.;float ink=texture2D(print,u).r;
      vec2 nb=vec2((v.x-.14)/.72,(v.y-.655)/.18);if(all(greaterThan(nb,vec2(0.)))&&all(lessThan(nb,vec2(1.)))){vec2 nc=vec2(mod(mn,6.),floor((mn+.5)/6.));ink=max(ink,texture2D(print,(nc*vec2(340.,100.)+vec2(0.,1222.)+nb*vec2(340.,100.))/2048.).r);}
      ink*=1.-near*.16*smoothstep(.6,.3,noise(v*38.+I.z));
      float weave=1.+near*.07*(sin(v.x*420.)*sin(v.y*480.));
      float hem=1.-.22*smoothstep(.030,.018,min(min(v.x,1.-v.x),v.y))-.10*smoothstep(.05,.0,v.y);
      vec3 n=normalize(N),V=normalize(cameraPosition-W);if(dot(n,V)<0.)n=-n;
      float front=max(dot(n,sun),0.),through=max(dot(-n,sun),0.);
      vec3 sk=mix(vec3(.50,.46,.44),amb*vec3(1.75,1.27,1.),n.y*.5+.5);
      vec3 dye=mix(C,C*vec3(.10,.10,.17),ink*.90);
      if(I.w>.5){vec2 d=(v-vec2(.80,.17))*vec2(1.,1.17);float r=length(d),t=atan(d.y,d.x),e=.115+.012*sin(t*11.);dye=mix(dye,mix(vec3(1.,.55,.02),vec3(.95,.22,.0),smoothstep(.02,.10,r+.012*sin(t*8.+r*90.))),smoothstep(e,e-.012,r));dye*=1.-.35*smoothstep(e+.03,e,r)*smoothstep(e-.012,e,r);} // your own day wears a marigold
      vec3 c=dye*(sk*.62+key*front*1.15)+pow(dye,vec3(1.25))*key*through*1.9;
      c*=hem*weave*lit;c+=C*.10*hot;
      c=mix(c,haze,1.-exp(-max(away-14.,0.)*.016));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });

  // ---- The year in the sky: twelve strings from one high point, this month in front
  const high = cloths(DAYS), up = { pick: { value: -1 }, grow: { value: 0 }, clear: { value: 0 } }, heights = new T.Mesh(high, clothMaterial(up)), strings = [], flags = [], PEAK = new T.Vector3(), cord = new T.MeshBasicMaterial({ color: '#4b3a34', toneMapped: false }), YEAR0 = toNumber(year, 1, 1); heights.frustumCulled = false; scene.add(heights);
  function hang(tall) {
    strings.forEach((s) => { scene.remove(s); s.geometry.dispose(); }); strings.length = 0; PEAK.set(tall ? 5.5 : 12.5, (tall ? 13.5 : 11.2) + LIFT, -9); const v = new T.Vector3(), t = new T.Vector3(), front = now.y === year ? now.m - 1 : 0;
    for (let k = 0; k < 12; k++) {
      const q = 1 - ((k - front + 12) % 12) / 11, x = tall ? mix(-13, -3.1, q ** 0.85) : mix(-27, -6.9, q ** 0.9), z = tall ? mix(-21, 5.6, q) : mix(-24, 5.4, q);
      const a = new T.Vector3(x, LIFT + 1.7 + Math.hypot(x, 11.5 - z) * Math.tan((tall ? mix(7, 27, q ** 1.2) : mix(4.5, 19.5, q ** 1.15)) * Math.PI / 180), z), sag = mix(1.5, 1.35, q);
      const curve = new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const s = i / 39, o = new T.Vector3().lerpVectors(a, PEAK, s); o.y -= Math.sin(Math.PI * s ** 0.82) * sag; return o; })), tube = new T.Mesh(new T.TubeGeometry(curve, 90, 0.012, 5), cord); scene.add(tube); strings.push(tube);
      const n = monthLength(year, k + 1), wide = curve.getLength() * 0.93 / n;
      for (let d = 1; d <= n; d++) { const day = fromBS(year, k + 1, d), s = 0.035 + (d - 0.5) / n * 0.93, w = Math.min(wide * 0.93, 0.92); curve.getPointAt(s, v); curve.getTangentAt(s, t); put(high, day.index, v, t, w, day, mine.has(day.n) ? 1 : 0); flags[day.index] = { p: v.clone(), t: t.clone(), w }; }
    }
    Object.values(high.attributes).forEach((x) => { x.needsUpdate = true; });
  }

  // ---- The path: dry stone, a low wall behind, grass in the gaps. It follows the camera in whole steps.
  const ground = new T.Group(); scene.add(ground);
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

  // ---- A string of days over every festival, tied to poles between them
  const AROUND = 12, N = AROUND * 2 + 1, low = cloths((stops.length + 2) * N), near = { pick: { value: -1 }, grow: { value: 0 }, clear: { value: 0 } }, lows = new T.Mesh(low, clothMaterial(near)), trail = new T.Group(); lows.frustumCulled = false; scene.add(lows, trail);
  const numbers = stops.map((f) => toNumber(year, f.m, f.d)), v = new T.Vector3(), t = new T.Vector3(), poleShape = new T.CylinderGeometry(0.055, 0.085, 6.4, 12).translate(0, 3.2, 0);
  for (let k = 0; k < stops.length + 2; k++) {
    const mid = k === 0 ? YEAR0 - 12 : k > stops.length ? YEAR0 + DAYS : numbers[k - 1], x0 = k * STEP, a = new T.Vector3(x0 - STEP / 2, 6.15, -3.3), b = new T.Vector3(x0 + STEP / 2, 6.15, -3.3), curve = new T.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => { const s = i / 29, o = new T.Vector3().lerpVectors(a, b, s); o.y -= Math.sin(Math.PI * s) * 1.5; return o; })), g = new T.Group();
    g.add(new T.Mesh(new T.TubeGeometry(curve, 50, 0.014, 5), cord)); const pole = new T.Mesh(poleShape, M.wood); pole.position.set(x0 + STEP / 2, 0, -3.3); pole.castShadow = true; g.add(pole); for (let i = 0; i < 6; i++) { const s = new T.Mesh(new T.SphereGeometry(0.3 - i * 0.025, 7, 5), M.stone); s.scale.y = 0.6; s.position.set(x0 + STEP / 2 + Math.cos(i * 2.2) * 0.32, 0.1, -3.2 + Math.sin(i * 2.2) * 0.22); s.rotation.y = i; s.receiveShadow = true; g.add(s); } trail.add(g);
    for (let j = 0; j < N; j++) { const s = (j + 0.75) / (N + 0.5), d = fromNumber(mid + j - AROUND); curve.getPointAt(s, v); curve.getTangentAt(s, t); put(low, k * N + j, v, t, j === AROUND ? 0.98 : 0.68, d); }
    g.string = g.children[0]; g.pole = pole; g.base = Array.from({ length: N }, (_, j) => low.attributes.at.getY(k * N + j));
  }

  // ---- The festival objects, built just before you reach them
  const places = stops.map((f, i) => { const g = new T.Group(); g.position.x = (i + 1) * STEP; g.visible = false; scene.add(g); return { f, g, act: null, rise: 0, view: VIEW[f.scene] }; });
  function build(i) { const s = places[i]; if (!s || s.asked) return; s.asked = true; const g = new T.Group(); BUILD[s.f.scene](g).then(async (act) => { g.position.copy(s.g.position); act(0.5, 0); try { await gl.compileAsync(g, camera, scene); } catch { /* compiles on first draw instead */ } scene.remove(s.g); scene.add(g); s.g = g; g.visible = false; s.act = act; }).catch((e) => { s.asked = false; console.error(s.f.id, e); }); }

  // ---- Where the camera is for a place on the path. place: 0 is the sky, 1 the first festival.
  let W = 1, H = 1, tall = null, room4 = { left: 0, right: 0, top: 0, bottom: 0 };
  const home = { p: new T.Vector3(), l: new T.Vector3() }, focus = { p: new T.Vector3(), l: new T.Vector3() }, eye = new T.Vector3(), aim = new T.Vector3(), tmp = new T.Vector3(), side = new T.Vector3(), e2 = new T.Vector3(), a2 = new T.Vector3();
  const topOf = (i) => room4.tops?.[i - 1] ?? room4.top; // on phones each festival starts below its own text
  const FOV = 36, half = Math.tan(FOV * Math.PI / 360);
  function pose(i, p, out, look) { // i from 1; standing in front of one festival
    const s = VIEW[stops[i - 1]?.scene] ?? { y: 2.6, c: 1.9, w: 6 }, free = Math.max(200, W - room4.left - room4.right), high = Math.max(200, H - topOf(i) - room4.bottom), [yaw, close, lift] = i > stops.length ? [0, 1.25, 0] : shot(p), far = Math.max(s.w * H / free, (s.h ?? 3.7) * H / high) / 2 / half * close, pitch = Math.atan2(s.y - s.c, 8);
    look.set(i * STEP, s.c, 0); out.set(i * STEP + Math.sin(yaw) * far * Math.cos(pitch), s.c + Math.sin(pitch) * far + lift, Math.cos(yaw) * far * Math.cos(pitch));
  }
  // The string over a festival hangs just under the top bar, however high the camera looks at the object below it.
  function rehang() {
    const high = clamp(1 - 2 * (tall ? Math.max(0.145, 96 / H) : 0.20), 0, 1);
    trail.children.forEach((g, k) => { let y = 0; const top = topOf(k), sy = H / 2 - (top + (H - top - room4.bottom) / 2); if (k > 0) { for (const p of [0.05, 0.45]) { pose(k, p, eye, aim); const d = eye.z + 3.3, flat = Math.hypot(aim.x - eye.x, aim.z - eye.z), up = Math.atan2(aim.y - eye.y, flat) + Math.atan((high - sy / H * 2) * half); y += (eye.y + d * Math.tan(up)) / 2; } y = clamp(y + 0.55 - 4.65, -2.1, tall ? 7 : 1.6) + (k > stops.length ? 3 : 0); } g.drop = y; g.string.position.y = y; });
    trail.children.forEach((g, k) => { const q = trail.children[k + 1]?.drop ?? g.drop; g.pole.scale.y = (6.35 + Math.max(g.drop, q)) / 6.4; for (let j = 0; j < N; j++) low.attributes.at.setY(k * N + j, g.base[j] + g.drop); }); low.attributes.at.needsUpdate = true;
  }
  function resize(w, h, free) {
    W = w; H = h; room4 = free(); const t2 = room4.stacked; if (tall !== t2) { tall = t2; hang(t2); } camera.aspect = w / h; shared.asp.value = B.asp.value = w / h;
    home.p.set(tall ? 0.4 : 0, 1.7 + LIFT, 11.5); home.l.set(tall ? 0.3 : 0.6, (tall ? 3.3 : 3.55) + LIFT, 0); rehang();
  }

  // ---- State the page can change
  let mine = new Set(), zoomed = -1, picked = -1, over = -1, k = 0, moved = false, S = { place: 0, i: 0, p: 0 }, walked = -1; const mouse = { x: 0.2, y: 0.4, sx: 9, sy: 9, speed: 0, dir: 1 }, look = { x: 0, y: 0 }, tag = { index: -1, x: 0, y: 0 };
  const screen = (i) => { const f = flags[i]; tmp.copy(f.p); tmp.y -= f.w * 0.6; tmp.project(camera); return tmp.z > 1 ? null : [(tmp.x * 0.5 + 0.5) * W, (0.5 - tmp.y * 0.5) * H]; };
  const radius = (i) => flags[i].w * 0.62 / camera.position.distanceTo(flags[i].p) / Math.tan(camera.fov * Math.PI / 360) * H / 2;
  function nearest(x, y) { let b = -1, bd = 1e9; for (let i = 0; i < DAYS; i++) { const s = screen(i); if (!s) continue; const dist = camera.position.distanceTo(flags[i].p); if (Math.hypot(s[0] - x, s[1] - y) < Math.max(radius(i), 12) && dist < bd) { bd = dist; b = i; } } return b; }

  function lightAt(place) {
    const n = stops.length, a = clamp(Math.floor(place), 0, n + 1), f = ramp(place - a, 0.2, 0.8), m = (i) => LIGHT[i === 0 ? 'day' : i > n ? 'dawn' : stops[i - 1].mood], A = m(a), C = m(a + 1);
    for (const q in L) { if (L[q].isColor) L[q].copy(A[q]).lerp(C[q], f); else if (Array.isArray(L[q])) L[q] = A[q].map((x, i) => mix(x, C[q][i], f)); else L[q] = mix(A[q], C[q], f); }
    const env = ENV[(f < 0.5 ? A : C).env]; if (scene.environment !== env) scene.environment = env; return f < 0.5 ? A.dark : C.dark;
  }

  // One frame. state: { place, i, p } from the scroll position.
  let dark = 0;
  function frame(dt, time, state) {
    S = state; clock.value = calm ? 2.4 : time + 2; const { place } = S, down = ramp(place, 0, 1), here = Math.round(place);
    dark = lightAt(place); if (place > 0.35 && zoomed >= 0) api.fly(-1);
    if (mouse.sx > 5) { mouse.sx = mouse.x; mouse.sy = mouse.y; }
    mouse.sx = damp(mouse.sx, mouse.x, 9, dt); mouse.sy = damp(mouse.sy, mouse.y, 9, dt); mouse.speed *= Math.exp(-1.5 * dt); shared.mouse.value.set(mouse.sx, mouse.sy); shared.gust.value = damp(shared.gust.value, moved ? mouse.speed : 0, 6, dt); shared.push.value = damp(shared.push.value, mouse.dir, 3, dt);
    look.x = damp(look.x, moved ? mouse.x : 0, 2, dt); look.y = damp(look.y, moved ? mouse.y : 0, 2, dt);

    // the sky pose
    if (zoomed >= 0) { const f = flags[zoomed], far = f.w * (tall ? 4.6 : 4.4); side.set(-f.t.z, 0, f.t.x).normalize(); if (side.z < 0) side.negate(); focus.l.copy(f.p); focus.l.y -= f.w * 0.62; focus.p.copy(focus.l).addScaledVector(side, far); focus.p.y -= f.w * 0.35; focus.l.y -= f.w * (tall ? 0.9 : 0.26); }
    k = damp(k, zoomed >= 0 ? 1 : 0, 2.2, dt); const z = k * k * (3 - 2 * k); eye.copy(home.p); eye.x += look.x * 0.9; eye.y += look.y * 0.35; aim.copy(home.l); aim.x += look.x * 0.5; eye.lerp(focus.p, z); aim.lerp(focus.l, z);
    // the path pose
    if (place > 0) {
      const a = Math.max(1, Math.floor(place)), f = place < 1 ? 0 : place - a, last = stops.length + 1; pose(Math.min(a, last), S.i === a || place < 1 ? S.p : S.i > a ? 1 : 0, e2, a2); if (f > 0) { const b = Math.min(a + 1, last); pose(b, S.i === b ? S.p : 0, focus.p, focus.l); e2.lerp(focus.p, f); a2.lerp(focus.l, f); e2.z += Math.sin(f * Math.PI) * 1.4; }
      e2.x += look.x * 0.35; e2.y += look.y * 0.14; if (place > last - 1) { const g = ramp(place, last - 0.6, last); e2.y += g * 1.6; a2.y += g * 1.9; }
      eye.lerp(e2, down); aim.lerp(a2, down);
    }
    camera.fov = mix(tall ? 58 : 42, FOV, down); const sx = mix((room4.panel ?? 0) / 2, (W / 2 - (room4.left + (W - room4.left - room4.right) / 2)), down), pa = Math.max(1, Math.floor(place)), top = mix(topOf(pa), topOf(pa + 1), place < 1 ? 0 : place - pa), sy = mix(0, H / 2 - (top + (H - top - room4.bottom) / 2), down); camera.setViewOffset(W, H, sx, sy, W, H);
    camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld();

    // backdrop: the range slides slowly as you walk
    const size = range.image.width / range.image.height * 2, horizon = down ? clamp(horizonAt(), 0.05, 0.62) : 0, h0 = tall ? 0.42 : Math.max(0.50, W / H / size / 0.86), h1 = Math.max(tall ? 0.30 : 0.36, Math.min(tall ? 0.36 : 0.46, (0.97 - horizon) * 0.62)) * L.hill, hh = mix(h0, h1, down), spot = Math.max(1, Math.round(place)), wide = W / H / (hh * size), pan = wide > 0.96 ? 0.5 : mix(wide / 2 + 0.02, 0.98 - wide / 2, [0.75, 0.2, 0.95, 0.45, 0.05, 0.65, 0.3, 0.85, 0.1, 0.55][spot % 10]) + (place > 1 ? (place - spot) * 0.10 : 0), rise = (y) => horizon + (y - 0.30) * (0.97 - horizon) / 0.67;
    B.pass.value = place > 1 && place < stops.length + 1 ? ramp(1 - Math.abs(place - Math.floor(place) - 0.5) * 3.4, 0, 0.7) : 0;
    B.fit.value.set(1 / (hh * size), 1 / hh, mix(tall ? 0.60 : 0.5, pan, down), mix(0, horizon - 0.05, down)); B.foot.value = tall ? 0.70 : 0.57; B.deep.value = 1 - down; B.mist.value = down; B.shift.value.set(look.x * 0.011 + down * camera.rotation.y * -0.25, (1 - down) * ((camera.position.y - LIFT - 1.7) * 0.006 - look.y * 0.01));
    if (down < 0.5) { tmp.copy(shared.sun.value).multiplyScalar(90).add(camera.position).project(camera); B.sun.value.set(mix(tmp.x * 0.5 + 0.5, L.sun[0], down * 2), mix(tmp.y * 0.5 + 0.5, rise(L.sun[1]), down * 2)); } else B.sun.value.set(L.moon > 0.3 && !tall ? (room4.left + (W - room4.left - room4.right) * 0.16) / W : L.sun[0] * (1 - (room4.panel ?? 0) / W), L.moon > 0.3 ? (tall ? horizon + 0.17 : L.sun[1]) : rise(L.sun[1]));
    for (const q of ['shine', 'cloud', 'star', 'moon']) B[q].value = L[q]; B.disc.value = B.dusk.value = 0;

    // only what is close is drawn
    const still = Math.abs(place - walked) < 0.02 || walked < 0; walked = place;
    places.forEach((s, i) => { const d = Math.abs(i + 1 - place), show = d < 0.86 && place > 0.45; if (d < 1.7 && (still || d < 0.5) && (place > 0.15 || i < 1)) build(i); if (!s.act) return; s.g.visible = show; if (!show) return;
      s.rise = damp(s.rise, 1, 5, dt); s.g.scale.setScalar(mix(0.9, 1, s.rise)); const p = S.i === i + 1 ? S.p : S.i > i + 1 ? 1 : 0; s.act(p, clock.value);
      if (s.act.sun && d < 0.5) { const q = s.act.sun(p), w = ramp(0.5 - d, 0, 0.3); B.disc.value = w; B.dusk.value = q.dark * 0.92 * w; B.sun.value.y = mix(B.sun.value.y, q.y + horizon - 0.18, w); L.power *= 1 - 0.75 * q.dark * w; L.fill *= 1 - 0.6 * q.dark * w; } });
    trail.children.forEach((g, i) => { g.visible = Math.abs(i - place) < 1.7 && place > 0.05; }); ground.visible = lows.visible = trail.visible = place > 0.05; heights.visible = place < 0.9; strings.forEach((s) => { s.visible = heights.visible; });
    ground.position.x = Math.round(camera.position.x / 12) * 12;
    key.color.copy(L.key); key.intensity = L.power; key.position.set(camera.position.x * 0.5 + aim.x * 0.5 + L.from[0], L.from[1], L.from[2]); key.target.position.set(key.position.x - L.from[0], 0.6, 0); scene.environmentIntensity = L.fill; scene.fog.color.copy(L.haze); shared.lit.value = mix(0.55, 1, clamp(L.power / 2.6)) * (1 - 0.6 * B.dusk.value);
    sky.top.value.copy(L.top).multiplyScalar(1 - 0.7 * B.dusk.value); sky.low.value.copy(L.low).multiplyScalar(1 - 0.75 * B.dusk.value); sky.lit.value.copy(L.glow).multiplyScalar(1 - 0.8 * B.dusk.value); sky.sun.value.set((B.sun.value.x - 0.5) * 1.3, mix(0.12, 0.5, clamp(L.sun[1] - 0.4)), -0.8);
    near.pick.value = here > 0 && here <= stops.length ? fromNumber(numbers[here - 1]).index : -1; near.grow.value = here > 0 ? ramp(1 - Math.abs(place - here) * 2) * 0.35 : 0;

    // the flag under the pointer, the chosen one, or today
    const live = place < 0.12; over = moved && live && k < 0.3 && shared.gust.value < 1.2 && !mouse.away ? nearest((mouse.x * 0.5 + 0.5) * W, (0.5 - mouse.y * 0.5) * H) : -1;
    const chosen = zoomed >= 0 ? zoomed : over >= 0 ? over : picked; if (chosen >= 0 && up.pick.value !== chosen) { up.pick.value = chosen; up.grow.value = 0; } up.grow.value = damp(up.grow.value, chosen >= 0 ? 1 : 0, 8, dt); up.clear.value = zoomed >= 0 ? camera.position.distanceTo(flags[zoomed].p) - flags[zoomed].w * 1.6 : damp(up.clear.value, 0, 3, dt);
    const mark = !live || zoomed >= 0 ? -1 : over >= 0 ? over : picked >= 0 ? picked : now.y === year ? now.index : -1, at = mark >= 0 && screen(mark); tag.index = at ? mark : -1; if (at) { tag.x = at[0]; tag.y = at[1] + radius(mark) * 1.2 + 6; }
    gl.render(scene, camera);
  }
  function horizonAt() { tmp.set(camera.position.x, 0.35, -2.9).project(camera); return tmp.y * 0.5 + 0.5; }

  const api = {
    tag, get over() { return over; }, get zoomed() { return zoomed; }, get dark() { return dark; }, haze: L.haze,
    fly(i) { zoomed = i; api.onfly?.(i); },
    pick(i) { picked = i; },
    own(set) { mine = set; for (let i = 0; i < DAYS; i++) high.attributes.info.setW(i, set.has(YEAR0 + i) ? 1 : 0); high.attributes.info.needsUpdate = true; },
    pointer(e) { mouse.speed = Math.min(1.4, mouse.speed + Math.hypot(e.movementX, e.movementY) / 90); if (Math.abs(e.movementX) > 1) mouse.dir = Math.sign(e.movementX); mouse.x = e.clientX / W * 2 - 1; mouse.y = 1 - e.clientY / H * 2; mouse.away = e.target !== canvas; moved = true; },
    tap(x, y) { const i = nearest(x, y); if (i >= 0) api.fly(i === zoomed ? -1 : i); else if (zoomed >= 0) api.fly(-1); },
    resize: () => resize(W, H, api.free),
    run(free, state) { api.free = free; return loop(gl, (w, h) => resize(w, h, free), (dt, time) => frame(dt, time, state(dt))); },
    places, renderer: gl,
  };
  return api;
}
