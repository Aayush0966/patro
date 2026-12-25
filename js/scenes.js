// The living things in the 3D stories. Each function adds one to a world and returns { update, tap, move } as needed.
// Space: the camera starts at 0,0,0 and looks down -z. Things near the bottom of the screen at distance z sit at about y = -0.34 z.
import * as T from './vendor/three.js';

export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vnoise(p)*.55+vnoise(p*2.1+7.)*.3+vnoise(p*4.3+3.)*.15;}`;
const TURN = `mat3 turn(vec3 k,float a){float c=cos(a),s=sin(a),t=1.-c;return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y,t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x,t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c);}`;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), pick = (l) => l[Math.floor(Math.random() * l.length)], rgb = (h) => new T.Color(h).toArray();
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function many(base, n, attrs) { // one shape drawn n times
  const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of ['position', 'normal', 'uv']) if (base.attributes[k]) g.setAttribute(k, base.attributes[k]); g.instanceCount = n;
  for (const [k, [size, f, live]] of Object.entries(attrs)) { const a = new Float32Array(n * size); for (let i = 0; i < n; i++) a.set([].concat(f(i)), i * size); const b = new T.InstancedBufferAttribute(a, size); if (live) b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); }
  return g;
}
const place = (w, geometry, uniforms, vertexShader, fragmentShader, { order = 5, ...more } = {}) => { const m = new T.Mesh(geometry, new T.ShaderMaterial({ uniforms: { uTime: w.time, uShow: w.show, ...uniforms }, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: T.DoubleSide, ...more })); m.frustumCulled = false; m.renderOrder = order; w.scene.add(m); return m; };

// ---- Petals and grains, falling for ever. Thrown ones fly from the hand and drop.
const PETAL = `
uniform float uTime,uShow;varying vec2 vUv;varying vec3 vC;varying float vL,vA;${TURN}
vec3 shape(vec3 v,float cup){v.z+=(v.x*v.x*1.5-v.y*v.y*.8)*cup;return v;}
void finish(vec3 p,mat3 R,float size,float fade){vec3 v=shape(position,1.);vec3 n=normalize(vec3(-3.*position.x,1.6*position.y,1.));n=R*n;vec4 mv=viewMatrix*vec4(p+R*v*size,1.);
vL=.5+.5*abs(dot(n,normalize(vec3(.4,.8,.5))));vUv=uv;vA=fade*uShow*smoothstep(.45,1.1,-mv.z);gl_Position=projectionMatrix*mv;}`;
const PETAL_F = `varying vec2 vUv;varying vec3 vC;varying float vL,vA;uniform float uGrain;
void main(){vec2 p=vUv*2.-1.;float e=length(vec2(p.x*(1.25+.55*p.y*(1.-uGrain)),p.y));if(e>1.)discard;float vein=1.-.14*smoothstep(.09,.0,abs(p.x))*(1.-uGrain);vec3 c=vC*vL*vein*(.8+.32*smoothstep(-1.,.8,p.y));gl_FragColor=vec4(c,vA*smoothstep(1.,.9,e));}`;
export function petals(w, { count = 160, colors, size = 0.075, fall = 0.05, wind = 0, box = [7, 4.6, 7], grain = 0, thrown = 26 }) {
  const cols = colors.map(rgb), base = new T.PlaneGeometry(grain ? 0.42 : 0.9, 1, 3, 4), uWind = { value: wind }, pool = 300, still = w.still; let gust = 0, head = 0;
  if (!still) place(w, many(base, count, { aSeed: [4, () => [rnd(), rnd(), rnd(), rnd()]], aColor: [3, () => pick(cols)] }), { uWind, uDrift: w.drift, uFall: { value: fall }, uSize: { value: size }, uBox: { value: new T.Vector3(...box) }, uGrain: { value: grain } },
    `attribute vec4 aSeed;attribute vec3 aColor;uniform float uFall,uSize,uWind,uDrift;uniform vec3 uBox;${PETAL}
    void main(){float s=aSeed.w;vec3 p=aSeed.xyz;p.y=fract(p.y-uTime*uFall*(.6+s*.9));p.x=fract(p.x+(uTime*uWind+uDrift)*(.5+s*.7));vec3 c=(p-.5)*uBox;c.z-=uBox.z*.5+.7;c.x+=sin(uTime*(.5+s)+s*30.)*.3;c.y+=sin(uTime*(.8+s)+s*50.)*.08;
    vC=aColor;finish(c,turn(normalize(vec3(sin(s*50.),cos(s*70.),sin(s*90.))),uTime*(.7+s*1.7)+s*40.),uSize*(.6+s*.8),smoothstep(0.,.08,p.y)*smoothstep(1.,.92,p.y)*smoothstep(0.,.05,p.x)*smoothstep(1.,.95,p.x));}`, PETAL_F);
  const g = many(base, pool, { aFrom: [4, () => [0, 0, 0, -99], true], aGo: [4, () => [0, 0, 0, 0], true], aColor: [3, () => pick(cols), true] });
  place(w, g, { uSize: { value: size * 1.15 }, uGrain: { value: grain } }, `attribute vec4 aFrom,aGo;attribute vec3 aColor;uniform float uSize;${PETAL}
    void main(){float t=uTime-aFrom.w,s=aGo.w,k=(1.-exp(-1.7*t))/1.7;vec3 p=aFrom.xyz+aGo.xyz*k+vec3(sin(t*3.+s*30.)*.06*t,-.34*t*t*.5,0.);vC=aColor;float on=step(0.,t)*smoothstep(4.2,3.,t);finish(on>0.?p:vec3(0,0,9.),turn(normalize(vec3(sin(s*50.),cos(s*70.),sin(s*90.))),t*(2.+s*4.)+s*40.),uSize*(.6+s*.8),on);}`, PETAL_F, { order: 7 });
  return { update(dt) { gust = damp(gust, w.speed.x * 0.5, 2.5, dt); w.drift.value += gust * dt; },
    tap(p) { for (let i = 0; i < thrown; i++) { const a = rnd(6.28), v = rnd(1.5, 0.3), s = rnd(); g.attributes.aFrom.setXYZW(head, p.x + rnd(0.1, -0.1), p.y + rnd(0.1, -0.1), p.z + rnd(0.2, -0.2), w.time.value - rnd(0.05)); g.attributes.aGo.setXYZW(head, Math.cos(a) * v, Math.sin(a) * v + 0.7, rnd(1.2, -0.5), s); g.attributes.aColor.setXYZ(head, ...pick(cols)); head = (head + 1) % pool; } for (const k of ['aFrom', 'aGo', 'aColor']) g.attributes[k].needsUpdate = true; } };
}

// ---- Sparks that rise
export function sparks(w, { count = 260, color = '#ffb45a', at = [0, -0.7, -6], spread = [1.2, 3.6, 1.4], size = 5, speed = 0.16 }) {
  const n = w.still ? 40 : count, g = new T.BufferGeometry(), s = new Float32Array(n * 4).map(() => Math.random()), uGust = { value: 0 }; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aSeed', new T.BufferAttribute(s, 4));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { uTime: w.time, uShow: w.show, uDpr: w.dpr, uGust, uColor: { value: new T.Color(color) }, uAt: { value: new T.Vector3(...at) }, uSpread: { value: new T.Vector3(...spread) }, uSize: { value: size }, uSpeed: { value: speed } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 aSeed;uniform float uTime,uShow,uDpr,uGust,uSize,uSpeed;uniform vec3 uAt,uSpread;varying float vA;void main(){float s=aSeed.w,h=fract(aSeed.y+uTime*uSpeed*(.5+s)),r=.25+h*.9;vec3 p=uAt+vec3((aSeed.x-.5)*uSpread.x*r*2.+sin(uTime*1.3*(.5+s)+s*40.+h*6.)*.16*(h+.3),h*uSpread.y*(1.+uGust*.4),(aSeed.z-.5)*uSpread.z*2.);vec4 mv=viewMatrix*vec4(p,1.);vA=uShow*smoothstep(0.,.06,h)*pow(1.-h,1.3)*(.55+.45*sin(uTime*9.*s+s*70.))*(1.+uGust);gl_PointSize=uDpr*uSize*(.4+s)*(1.+uGust*.5)*6./-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 uColor;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(mix(uColor,vec3(1.,.96,.82),smoothstep(.5,0.,d)),a*a*vA);}` })); m.frustumCulled = false; m.renderOrder = 6; w.scene.add(m);
  return { update(dt) { uGust.value = damp(uGust.value, 0, 0.9, dt); }, tap() { uGust.value = Math.min(2.6, uGust.value + 1.1); w.flash.value = Math.min(0.7, w.flash.value + 0.35); } };
}

// ---- Clouds of coloured powder
let puffs; // four soft clouds in one small picture
function cloud() {
  if (puffs) return puffs; const N = 128, d = new Uint8Array(N * N * 4), h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const v = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const cx = (x % 64) / 32 - 1, cy = (y % 64) / 32 - 1, r = Math.hypot(cx, cy), n = v(x / 9, y / 9) * 0.5 + v(x / 4.5 + 9, y / 4.5) * 0.3 + v(x / 2.2, y / 2.2 + 5) * 0.2, a = Math.max(0, Math.min(1, (1 - r) * 1.7 - (1 - n) * 0.95 + 0.12)) * Math.max(0, Math.min(1, (1 - r) * 5)), i = (y * N + x) * 4; d.set([n * 255, n * 255, n * 255, a * 255], i); }
  puffs = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType); puffs.minFilter = puffs.magFilter = T.LinearFilter; puffs.needsUpdate = true; return puffs;
}
export function powder(w, { colors, every = 1.5, size = 1, area = [2.6, 1.1], z = [-4, -7] }) {
  const cols = colors.map(rgb), PUFF = 26, GRAIN = 70, EACH = PUFF + GRAIN, pool = 34, n = EACH * pool, g = new T.BufferGeometry(), arr = (k, s) => { const b = new T.BufferAttribute(new Float32Array(n * s), s); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); return b; };
  const from = arr('position', 3), go = arr('aGo', 4), col = arr('aColor', 4), when = arr('aWhen', 1); when.array.fill(-99); let head = 0, wait = 0.3, last = 0;
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { uTime: w.time, uShow: w.show, uDpr: w.dpr, uPuff: { value: cloud() } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `attribute vec4 aGo,aColor;attribute float aWhen;uniform float uTime,uShow,uDpr;varying vec4 vC;varying float vK,vS;void main(){float t=uTime-aWhen,s=aGo.w,puff=step(aColor.a,.5),k=(1.-exp(-3.1*t))/3.1;vec3 p=position+aGo.xyz*k*3.1+vec3(sin(t*.9+s*40.)*.1*t,.05*t-.03*t*t*(1.-puff*.8),cos(t*.7+s*20.)*.05*t);
      float life=mix(3.,5.4,puff),a=step(0.,t)*smoothstep(life,life*.25,t)*smoothstep(0.,.08,t);vec4 mv=viewMatrix*vec4(a>0.?p:vec3(0,0,9.),1.);vC=vec4(aColor.rgb,a*uShow*mix(.95,.4,puff)*smoothstep(.5,1.6,-mv.z));vK=puff;vS=floor(s*3.99);gl_PointSize=min(620.,uDpr*mix(2.+s*4.,(110.+s*150.)*(.35+1.1*(1.-exp(-1.5*t))),puff)*5.4/-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D uPuff;varying vec4 vC;varying float vK,vS;void main(){if(vK<.5){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC.rgb*1.08,vC.a*smoothstep(1.,.4,d));}else{vec2 q=vec2(gl_PointCoord.x,1.-gl_PointCoord.y);vec4 t=texture2D(uPuff,(q*.94+.03+vec2(mod(vS,2.),floor(vS/2.)))*.5);vec3 c=mix(vC.rgb*.74,mix(vC.rgb,vec3(1.),.3),smoothstep(.1,.95,q.y*.6+t.r*.55));gl_FragColor=vec4(c,t.a*vC.a);}}` }));
  m.frustumCulled = false; m.renderOrder = 8; w.scene.add(m);
  const burst = (p, c = pick(cols), k = 1) => { for (let i = 0; i < EACH; i++) { const j = head * EACH + i, puff = i < PUFF, a = rnd(6.28), u = rnd(1, -1), r = Math.cbrt(Math.random()) * (puff ? 0.5 : 0.95) * size * k, q = Math.sqrt(1 - u * u); from.setXYZ(j, p.x, p.y, p.z); go.setXYZW(j, Math.cos(a) * q * r * 1.25, u * r + 0.12 * k, Math.sin(a) * q * r, Math.random()); const l = rnd(0.12, -0.1); col.setXYZW(j, c[0] + l, c[1] + l, c[2] + l, puff ? 0 : 1); when.setX(j, w.time.value - rnd(0.07)); } head = (head + 1) % pool; for (const b of [from, go, col, when]) b.needsUpdate = true; };
  return { update(dt) { if (w.still || !w.near) return; wait -= dt; if (wait < 0) { wait = every * rnd(1.4, 0.6); const d = rnd(z[1], z[0]); burst({ x: w.slope * -d + rnd(area[0], -area[0]), y: rnd(area[1], -area[1] * 0.5), z: d }, pick(cols), rnd(1.3, 0.8)); } },
    tap: (p) => { burst(p, pick(cols), 1.1); burst({ x: p.x + rnd(0.4, -0.4), y: p.y + rnd(0.3, -0.1), z: p.z - 0.4 }, pick(cols), 0.8); }, drag(p) { if (w.time.value - last > 0.11) { last = w.time.value; burst(p, pick(cols), 0.62); } } };
}

// ---- Clay oil lamps. Touch one to light it.
export function lamps(w, { spots, floor = -1.02, size = 1, words }) {
  const n = spots.length, prof = [[0, 0], [0.07, 0], [0.085, 0.012], [0.12, 0.04], [0.15, 0.085], [0.158, 0.105], [0.146, 0.105], [0.128, 0.08], [0.08, 0.055], [0, 0.05]].map(([x, y]) => new T.Vector2(x, y)), lit = new Float32Array(n), goal = new Float32Array(n);
  const at = spots.map(([x, z, s = 1]) => [x, floor * (1 + 0.0 * z), z, s * size]), attrs = () => ({ aAt: [4, (i) => at[i]], aSeed: [1, () => rnd()], aLit: [1, () => 0, true] }), sets = [];
  const add = (geo, v, f, more) => { const g = many(geo, n, attrs()); sets.push(g.attributes.aLit); return place(w, g, { uColor: { value: null } }, `attribute vec4 aAt;attribute float aSeed,aLit;uniform float uTime,uShow;varying vec2 vUv;varying vec3 vN;varying float vLit,vS,vA,vY;void main(){vUv=uv;vS=aSeed;vA=uShow;float f=.86+.14*sin(uTime*(8.+aSeed*5.)+aSeed*60.)*sin(uTime*3.1+aSeed*9.);vLit=aLit*f;${v}}`, `uniform float uTime;varying vec2 vUv;varying vec3 vN;varying float vLit,vS,vA,vY;${f}`, more); };
  add(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), 'vec3 p=aAt.xyz+position*aAt.w*1.9+vec3(0,.004,0);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);', 'void main(){float d=length(vUv-.5)*2.;gl_FragColor=vec4(vec3(1.,.5,.16)*pow(max(0.,1.-d),2.2)*.75*vLit*vA,1.);}', { blending: T.AdditiveBlending, order: 5 });
  add(new T.LatheGeometry(prof, 26), 'vN=normal;vY=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(aAt.xyz+position*aAt.w,1.);', 'void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float rim=smoothstep(.07,.105,vY),in_=smoothstep(.0,-.2,-n.y);float amb=.2+.16*max(0.,n.y)+.1*max(0.,dot(n,normalize(vec3(.6,.3,.5))));vec3 clay=mix(vec3(.62,.3,.18),vec3(.78,.42,.26),rim);vec3 c=clay*amb+vec3(1.,.55,.2)*clay*vLit*(rim*1.25+.35*max(0.,n.y)+.1);gl_FragColor=vec4(c,vA);}', { depthWrite: true, order: 6 });
  add(new T.PlaneGeometry(1, 1), 'vec4 mv=viewMatrix*vec4(aAt.xyz+vec3(0.,.2*aAt.w,0.),1.);mv.xy+=position.xy*aAt.w*1.5;mv.z+=.02;gl_Position=projectionMatrix*mv;', 'void main(){float d=length(vUv-.5)*2.;gl_FragColor=vec4(vec3(1.,.55,.18)*pow(max(0.,1.-d),2.6)*.62*vLit*vA,1.);}', { blending: T.AdditiveBlending, order: 9 });
  add(new T.PlaneGeometry(1, 1), 'vec4 mv=viewMatrix*vec4(aAt.xyz+vec3(0.,.215*aAt.w,0.),1.);mv.xy+=position.xy*vec2(.17,.25)*aAt.w*(.3+.7*aLit);mv.z+=.03;gl_Position=projectionMatrix*mv;', 'void main(){vec2 p=vUv*2.-1.;p.x+=sin(uTime*6.+vS*40.+p.y*2.4)*.13*(p.y+1.)*.5;float t=(p.y+1.)*.5,wd=.62*sqrt(max(0.,t))*pow(max(0.,1.-t),.75)*1.7;float a=smoothstep(wd,wd*.55,abs(p.x));vec3 c=mix(vec3(1.,.5,.1),vec3(1.,.97,.8),smoothstep(wd*.95,wd*.2,abs(p.x))*smoothstep(1.05,.5,t));a*=smoothstep(0.,.14,t);gl_FragColor=vec4(c,a*min(1.,vLit*1.4)*vA);}', { order: 10 });
  const q = new T.Vector3(); let left = n;
  const touch = (s) => { let hit = false; for (let i = 0; i < n; i++) { if (goal[i]) continue; q.set(at[i][0], at[i][1] + 0.14, at[i][2]).project(w.camera); const r = Math.max(30, 0.24 * at[i][3] * s.h / (0.69 * -at[i][2])); if (Math.hypot((q.x * 0.5 + 0.5) * s.w - s.x, (0.5 - q.y * 0.5) * s.h - s.y) < r) { goal[i] = 1; left--; hit = true; } } if (hit) w.say(left ? words.some(n - left, n) : words.all); return hit; };
  return { update(dt) { if (w.q > 0.8 && w.near) for (let i = 0; i < n; i++) if (!goal[i] && Math.random() < dt * 1.6) { goal[i] = 1; left--; } let sum = 0; for (let i = 0; i < n; i++) { lit[i] = damp(lit[i], goal[i], 4, dt); sum += lit[i]; } for (const a of sets) { a.array.set(lit); a.needsUpdate = true; } w.lift.value = 0.72 + 0.4 * sum / n; }, move: (p, s) => touch(s), tap: (p, s) => touch(s) };
}

// ---- Jamara: barley shoots that grow as you scroll and bend under the hand
export function jamara(w, { count = 700 }) {
  const n = w.small ? 380 : count, uGrow = { value: 0 }, uHand = { value: new T.Vector3(0, 0, 0) }, geo = new T.PlaneGeometry(1, 1, 2, 8).translate(0, 0.5, 0);
  place(w, many(geo, n, { aAt: [4, () => { const z = -rnd(3.5, 1.75); return [rnd(1.05, -1.05), z, rnd(), rnd()]; }] }), { uGrow, uHand, uWide: w.wide, uSide: { value: w.wide.value > 0.4 ? 1 : 0 } }, `attribute vec4 aAt;uniform float uTime,uShow,uGrow,uWide,uSide;uniform vec3 uHand;varying vec2 vUv;varying float vS,vA,vN;void main(){vUv=uv;vS=aAt.w;float z=aAt.y,x=aAt.x*uWide*-z*1.1,y=position.y,low=mix(1.,smoothstep(-1.05,.35,aAt.x)*.72+.28,uSide),h=(.13+.2*aAt.z)*low*-z*.72*smoothstep(aAt.w*.45,aAt.w*.45+.55,uGrow);
    float lean=(aAt.z-.5)*.5+sin(uTime*(.9+aAt.w*.6)+aAt.z*20.+x)*.07,d=(x/-z-uHand.x)*3.4;lean+=uHand.z*exp(-d*d)*1.5+sign(d)*exp(-d*d)*.18*uHand.y;float b=y*y;vec3 p=vec3(x+lean*h*b+position.x*.0135*-z*.62*(1.-y*.9),-.365*-z+h*(y-.16*lean*lean*b*2.),z+(aAt.w-.5)*.16*b);vN=position.x*2.;vA=uShow*step(.004,h);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec2 vUv;varying float vS,vA,vN;void main(){float y=vUv.y;vec3 c=mix(vec3(.2,.13,.05),mix(vec3(.93,.76,.36),vec3(.8,.76,.34),vS),smoothstep(0.,.85,y));c*=.5+.5*smoothstep(0.,.9,y);c*=.84+.24*(1.-abs(vN));c+=vec3(.26,.15,.04)*pow(y,3.);gl_FragColor=vec4(c,vA*smoothstep(0.,.02,y));}`, { depthWrite: true, order: 7 });
  return { update(dt) { uGrow.value = Math.min(1, Math.max(0, w.q * 2.1 - 0.12)); if (w.still) uGrow.value = 1; const h = uHand.value; h.x = damp(h.x, w.hand.x * w.wide.value, 9, dt); h.z = damp(h.z, Math.max(-1, Math.min(1, w.speed.x * 0.5)), 6, dt); h.y = damp(h.y, w.touching ? 1 : 0.35, 3, dt); } };
}

// ---- Paper kites
export function kites(w, { colors, start = 5 }) {
  const pool = 11, uni = { uTime: w.time, uShow: w.show }, list = []; const geo = new T.PlaneGeometry(1, 1, 6, 6).rotateZ(Math.PI / 4), sg = new T.PlaneGeometry(1, 1, 1, 20);
  for (let i = 0; i < pool; i++) {
    const [a, b] = colors[i % colors.length].map((c) => new T.Color(c)), k = new T.Mesh(geo, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, uniforms: { ...uni, uA: { value: a }, uB: { value: b }, uS: { value: i } }, vertexShader: `uniform float uTime,uS;varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vec3 p=position;float r=length(p.xy);p.z=-.5*p.x*p.x+.05*sin(uTime*9.+p.y*8.+uS)*r;vN=normalMatrix*normalize(vec3(p.x*1.,0.,1.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform vec3 uA,uB;uniform float uShow,uS;varying vec2 vUv;varying vec3 vN;void main(){vec2 q=vUv;float cut=mod(uS,3.);float m=cut<.5?step(.5,q.x):cut<1.5?step(q.x+q.y,1.):step(.25,abs(q.x-q.y)*.7);vec3 c=mix(uA,uB,m);float stick=min(abs(q.x-q.y),abs(q.x+q.y-1.))*.7;c*=.82+.18*smoothstep(.0,.02,stick);c*=.62+.5*abs(normalize(vN).z)+.12*vN.y;c+=.1;gl_FragColor=vec4(c,uShow);}` }));
    const s = new T.Mesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...uni, uTop: { value: new T.Vector3() }, uLow: { value: new T.Vector3() } }, vertexShader: `uniform vec3 uTop,uLow;varying float vY;void main(){float t=uv.y;vY=t;vec3 p=mix(uLow,uTop,t);p.y-=sin(t*3.1416)*.35;vec4 mv=viewMatrix*vec4(p,1.);mv.x+=position.x*.0032*-mv.z*.5;gl_Position=projectionMatrix*mv;}`, fragmentShader: `uniform float uShow;varying float vY;void main(){gl_FragColor=vec4(1.,.97,.9,uShow*.5*smoothstep(0.,.3,vY));}` }));
    k.frustumCulled = s.frustumCulled = false; k.renderOrder = 7; s.renderOrder = 6; w.scene.add(k, s); const z = -rnd(9, 4.6); list.push({ k, s, z, size: rnd(0.62, 0.42), seed: rnd(9), t: i < start ? 9 : -1, x: (i < start ? (w.wide.value > 0.4 ? -0.12 + (i + 0.5) / start * 0.98 : -0.8 + (i + 0.5) / start * 1.6) * w.wide.value : 0) * -z, y: (0.06 + 0.21 * ((i * 2 + 1) % start) / start + rnd(0.03)) * -z, from: 0 });
  }
  let next = start; return { update() { const t = w.time.value; for (const q of list) { q.k.visible = q.s.visible = q.t >= 0; if (q.t < 0) continue; const up = w.still ? 1 : Math.min(1, q.t / 3.4), e = 1 - (1 - up) ** 3, sway = w.still ? 0 : 1; q.t += w.dt; const x = q.from + (q.x - q.from) * e + sway * (Math.sin(t * 0.5 + q.seed) * 0.34 + Math.sin(t * 1.3 + q.seed * 3) * 0.1), y = -0.5 * -q.z + (q.y + 0.5 * -q.z) * e + sway * Math.sin(t * 0.8 + q.seed * 2) * 0.16; q.k.position.set(x, y, q.z); q.k.scale.setScalar(q.size); q.k.rotation.set(-0.35 + Math.sin(t * 0.9 + q.seed) * 0.12, Math.sin(t * 0.6 + q.seed) * 0.4, Math.sin(t * 0.8 + q.seed * 2) * 0.22 * sway); q.s.material.uniforms.uTop.value.copy(q.k.position); q.s.material.uniforms.uLow.value.set(q.from * 0.5 + (w.slope - 0.12) * -q.z, -0.42 * -q.z, q.z + 0.6); } },
    tap(p) { const q = list[next % pool]; next++; q.t = 0; q.z = p.z - rnd(1.2); const k = q.z / p.z; q.x = p.x * k; q.y = Math.max(-0.02 * -q.z, p.y * k); q.from = q.x * 0.55; } };
}

// ---- Crows
export function crows(w, { count = 13 }) {
  const n = 40, wing = new T.BufferGeometry(); // a body with two wings, one unit across
  const v = [0, 0.02, 0.2, 0, 0.02, -0.26, 0.05, 0, 0, /**/ 0, 0.02, 0.2, -0.05, 0, 0, 0, 0.02, -0.26, /**/ 0.03, 0.01, 0.12, 0.5, 0.01, -0.04, 0.03, 0.01, -0.12, /**/ -0.03, 0.01, 0.12, -0.03, 0.01, -0.12, -0.5, 0.01, -0.04, /**/ 0.03, 0.01, 0.12, 0.3, 0.02, 0.14, 0.5, 0.01, -0.04, /**/ -0.03, 0.01, 0.12, -0.5, 0.01, -0.04, -0.3, 0.02, 0.14]; wing.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3));
  const g = many(wing, n, { aAt: [4, () => [0, 0, 9, 0], true], aTurn: [2, () => [0, rnd()], true] }), birds = Array.from({ length: n }, (_, i) => ({ on: i < count, p: new T.Vector3(rnd(6, -6), rnd(1.9, 0.3), -rnd(10, 5)), v: new T.Vector3(rnd(-0.35, -0.6), 0, rnd(0.08, -0.08)), s: rnd(0.34, 0.22), f: rnd(1), life: 99 })); let head = count;
  place(w, g, {}, `attribute vec4 aAt;attribute vec2 aTurn;uniform float uTime,uShow;varying float vA,vT;void main(){float flap=sin(uTime*(8.+aTurn.y*4.)+aTurn.y*40.)*smoothstep(-.35,.45,sin(uTime*.7+aTurn.y*20.));vec3 p=position;float r=abs(p.x);p.y+=r*r*2.1*flap+r*.12;p.x*=1.-.22*abs(flap);float c=cos(aTurn.x),s=sin(aTurn.x);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vA=uShow*step(.001,aAt.w);vT=.5+.5*flap*sign(position.x);gl_Position=projectionMatrix*viewMatrix*vec4(aAt.xyz+p*aAt.w,1.);}`, `varying float vA,vT;void main(){gl_FragColor=vec4(mix(vec3(.035,.03,.06),vec3(.13,.11,.2),vT*.7),vA);}`, { order: 6 });
  return { update(dt) { birds.forEach((b, i) => { if (b.on) { if (!w.still) { b.p.addScaledVector(b.v, dt); b.v.y = damp(b.v.y, 0.02, 0.5, dt); b.life -= dt; } if (b.life > 50 && b.p.x < -7) b.p.set(7, rnd(1.9, 0.4), -rnd(10, 5)); if (b.life < 0) b.on = false; } g.attributes.aAt.setXYZW(i, b.p.x, b.p.y, b.p.z, b.on ? b.s : 0); g.attributes.aTurn.setXY(i, Math.atan2(b.v.x, b.v.z), b.f); }); g.attributes.aAt.needsUpdate = g.attributes.aTurn.needsUpdate = true; },
    tap(p) { for (let i = 0; i < 7; i++) { const b = birds[head]; head = head + 1 < n ? head + 1 : count; b.on = true; b.life = 7; b.p.set(p.x + rnd(0.3, -0.3), p.y - rnd(0.3), p.z + rnd(0.4, -0.4)); b.v.set(rnd(0.9, -1.1), rnd(1.3, 0.6), rnd(-0.1, -1)); } } };
}

// ---- Strips of cloth on the chir
export function cloth(w, { colors, count = 54 }) {
  const cols = colors.map(rgb), uPush = { value: 0 };
  place(w, many(new T.PlaneGeometry(1, 1, 2, 18).translate(0, -0.5, 0), count, { aAt: [4, (i) => { const z = -rnd(7.5, 1.9); return [((i + rnd()) / count * 2 - 1), z, rnd(), rnd()]; }], aColor: [3, () => pick(cols)] }), { uPush, uWide: w.wide }, `attribute vec4 aAt;attribute vec3 aColor;uniform float uTime,uShow,uPush,uWide;varying vec3 vC;varying float vL,vA,vY;void main(){float z=aAt.y,s=aAt.z,y=-position.y,L=(.16+.26*s)*-z*mix(1.,.5+.5*smoothstep(-.7,.1,aAt.x),step(.4,uWide)),x=aAt.x*uWide*-z*1.15,t=uTime*(1.1+s*.7)+s*30.+x*.8;float a=sin(t-y*4.2)*.5+sin(t*1.7-y*7.)*.22,b=cos(t-y*4.2);vec3 p=vec3(x+position.x*(.035+.03*aAt.w)*-z*.55+(a*.16*y+(uPush*.7+.12)*y*y)*L,(.37+.05*aAt.w)*-z-y*L*(1.-.14*abs(uPush)*y),z+position.x*.1*b*y+a*.2*y*L);vC=aColor;vL=.66+.34*(.5+.5*b*sin(t*.8+position.x*2.));vA=uShow*smoothstep(1.,1.7,-z);vY=y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec3 vC;varying float vL,vA,vY;void main(){gl_FragColor=vec4(vC*vL*(1.05-.16*vY),vA);}`, { depthWrite: true, order: 7 });
  return { update(dt) { uPush.value = damp(uPush.value, Math.max(-1.2, Math.min(1.2, w.speed.x * 0.6)), 2.2, dt); }, tap() { uPush.value += rnd(1) < 0.5 ? 1 : -1; } };
}

// ---- A mandala of coloured powder that draws itself on the floor
export function mandala(w, { colors, at = [0, -1.0, -4.1], size = 1.25, count = 15000 }) {
  const cols = colors.map(rgb), n = w.small ? 8000 : count, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), seed = new Float32Array(n), uGrow = { value: 0 }, uSpin = { value: 0 };
  const rings = [[0, 0.1, 0, 0, 3], [0.13, 0.3, 8, 0.5, 0], [0.33, 0.36, 0, 0, 6], [0.38, 0.6, 12, 0.42, 1], [0.63, 0.66, 0, 0, 5], [0.68, 0.9, 16, 0.4, 2], [0.94, 0.98, 0, 0, 4]];
  for (let i = 0; i < n; i++) { let k = rings[Math.floor(Math.random() ** 0.62 * rings.length)], a, r; for (let j = 0; j < 40; j++) { a = rnd(6.2832); r = rnd(k[1], k[0]); if (!k[2]) break; const f = Math.abs(((a * k[2] / 6.2832) % 1) - 0.5) * 2, y = (r - k[0]) / (k[1] - k[0]); if (f < Math.sin(Math.min(1, y + 0.08) * 3.14) ** 0.7 * 0.92 && !(f < 0.3 && y > 0.25 && y < 0.62 && Math.random() < 0.75)) break; } pos.set([a, r, Math.random()], i * 3); const c = cols[k[4] % cols.length], l = rnd(0.1, -0.12); col.set([c[0] + l, c[1] + l, c[2] + l], i * 3); seed[i] = Math.random(); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aColor', new T.BufferAttribute(col, 3)); g.setAttribute('aSeed', new T.BufferAttribute(seed, 1));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: w.time, uShow: w.show, uDpr: w.dpr, uGrow, uSpin, uAt: { value: new T.Vector3(at[0] + w.slope * -at[2], at[1], at[2]) }, uSize: { value: size } }, vertexShader: `attribute vec3 aColor;attribute float aSeed;uniform float uTime,uShow,uDpr,uGrow,uSpin,uSize;uniform vec3 uAt;varying vec3 vC;varying float vA;void main(){float k=smoothstep(position.y*.55,position.y*.55+.42,uGrow-aSeed*.03),a=position.x+uSpin+(1.-k)*(2.4+aSeed*2.),r=position.y*uSize+(1.-k)*(.5+aSeed);vec3 p=uAt+vec3(cos(a)*r,(1.-k)*(.4+aSeed*1.5)+position.z*.02,sin(a)*r);vec4 mv=viewMatrix*vec4(p,1.);vC=aColor;vA=uShow*smoothstep(0.,.3,k);gl_PointSize=uDpr*(2.6+aSeed*2.2)*4./-mv.z;gl_Position=projectionMatrix*mv;}`, fragmentShader: `varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*(1.12-.25*d),vA*smoothstep(1.,.5,d));}` })); m.frustumCulled = false; m.renderOrder = 6; w.scene.add(m);
  return { update(dt) { uGrow.value = w.still ? 1.1 : Math.min(1.1, Math.max(0, w.q * 2.3 - 0.25)); if (!w.still) uSpin.value += dt * (0.05 + w.speed.x * 0.35); } };
}
