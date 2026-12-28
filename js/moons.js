// The month as the Moon sees it. Every day is that night's Moon, in its own phase, on a great ring over a lake.
// Spin the ring to move through time. When a festival comes to the front, its object rises out of the water.
import * as T from './vendor/three.min.js';
import { calm, clamp, damp, mix, NOISE, ramp, random } from './kit.js';
import { clock, diyos, garland, M } from './objects.js';
import { digits, fromBS, fromNumber, MONTHS, toNumber, yearLength } from './bs.js';
import { LIGHTS } from './months.js';

const SIDE = 15, N = SIDE * 2 + 1, MONTHLY = 29.530589, NEW = 10962.76; // days from 1970 to the new Moon of 6 January 2000
// How far through its month the Moon is, 0 to 1. The patro's lunar day where it is known, the mean Moon elsewhere.
const age = (x) => (x.tithi ? ((x.tithi - 0.35) / 30) % 1 : (((x.n - NEW) / MONTHLY) % 1 + 1) % 1);

export function moons(kit) {
  const { scene, camera, L, key, look, range, moon, read, prepare, ENV } = kit, all = new T.Group(), C = (h) => new T.Color(h); all.visible = false; scene.add(all);

  // ---- Night, mountains, and the lake that holds them
  const P = Object.fromEntries(['top', 'mid', 'low', 'glow', 'land', 'snow', 'deep'].map((k) => [k, { value: C('#123') }])), S = { map: { value: range }, time: clock, asp: { value: 1 }, hz: { value: 0.3 }, fit: { value: new T.Vector4() }, shift: { value: 0 }, cx: { value: 0.5 }, side: { value: 1 }, ...P };
  const lake = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: S, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `${NOISE}varying vec2 v;uniform sampler2D map;uniform float time,asp,hz,shift,cx,side;uniform vec4 fit;uniform vec3 top,mid,low,glow,land,snow,deep;
    vec4 ridge(vec2 u){float x=1.-abs(fract(u.x*.5)*2.-1.);vec2 q=clamp(vec2(x,u.y),vec2(.001,.004),vec2(.999,.996));vec3 c=texture2D(map,vec2(q.x,.5+.5*q.y)).rgb;return vec4(c,texture2D(map,vec2(q.x,.5*q.y)).r*step(u.y,.996));}
    vec3 night(vec2 p,float dry){float h=(p.y-hz)/(1.-hz);vec3 c=mix(low,mid,smoothstep(.0,.42,h));c=mix(c,top,smoothstep(.28,1.05,h));
      c+=glow*.30*exp(-length((vec2(p.x,h*.55)-vec2(cx,.05))*vec2(asp,1.))*2.6);
      float cl=fbm(vec2(p.x*asp*1.3+time*.006+shift*.2,h*3.4)+fbm(vec2(p.x*asp*2.,h*4.))*.6);c=mix(c,mix(mid,snow,.32),smoothstep(.50,.85,cl)*smoothstep(.02,.4,h)*.42);
      vec2 st=vec2(p.x*asp+shift*.06,p.y)*52.,id=floor(st),fr=fract(st)-.5;float k=hash(id+3.);c+=dry*smoothstep(.12,.5,h)*step(.80,k)*smoothstep(.09*k,.0,length(fr-vec2(hash(id+9.)-.5,hash(id+5.)-.5)*.7))*(.55+.45*sin(time*1.7+k*90.))*vec3(1.,.96,.86);
      vec4 m=ridge(vec2((p.x-.5)*asp*fit.x+fit.z,(p.y-hz)*fit.y));float s=smoothstep(.45,.85,m.b)*mix(.25,1.,dry);vec3 r=mix(mix(land*.55,land*1.25,smoothstep(.05,.8,m.r)),mix(mid,snow,smoothstep(.05,.75,m.r)*.80),s);r=mix(r,mix(low,mid,.5),smoothstep(.05,1.,m.g)*.60+.30*smoothstep(.12,.0,h));c=mix(c,r,m.a);
      float bank=hz+.010+.012*fbm(vec2(p.x*asp*9.,1.))+.006*noise(vec2(p.x*asp*60.,2.));c=mix(c,land*.22,smoothstep(bank,bank-.004,p.y));return max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.24));}
    void main(){vec3 c;if(v.y>=hz)c=night(v,1.);else{float d=hz-v.y,z=1./(d*7.+.10);float a=noise(vec2((v.x-.5)*asp*z*5.,z*22.-time*.5)),b=noise(vec2((v.x-.5)*asp*z*13.+4.,z*50.+time*.7));vec2 p=vec2(v.x+(a-.5)*.035*(d*2.+.2),hz+d*1.02+(a+b-1.)*(.008+d*.05));
        c=night(p,0.)*mix(.80,.50,smoothstep(0.,.32,d));c=mix(c,deep*.62,smoothstep(.01,.26,d)*.80);c+=mix(low,glow,.4)*smoothstep(.66,.95,a*.6+b*.4)*.20*exp(-d*3.5);}
      c+=low*.38*exp(-abs(v.y-hz)*34.);c=mix(c,deep*.75,side*smoothstep(.42,.0,v.x)*.50);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=dither(gl_FragCoord.xy);}` })); lake.frustumCulled = false; lake.renderOrder = -3; all.add(lake);

  // ---- The Moons, each a real sphere lit from where the Sun was
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = 2048; { const g = sheet.getContext('2d'); g.scale(2, 2); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '600 104px Eczar'; for (let n = 0; n < 32; n++) g.fillText(digits(n + 1), n % 8 * 128 + 64, Math.floor(n / 8) * 128 + 98); g.font = '600 88px Eczar'; MONTHS.ne.forEach((m, i) => g.fillText(m, (i % 4) * 256 + 128, 512 + Math.floor(i / 4) * 160 + 108)); }
  const ink = new T.CanvasTexture(sheet); ink.flipY = false; ink.anisotropy = 8;
  const MAX = 420, quad = new T.InstancedBufferGeometry(); { const q = new T.PlaneGeometry(1, 1); quad.index = q.index; quad.setAttribute('position', q.attributes.position); } const spot = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), info = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), marks = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); quad.setAttribute('spot', spot); const lay = new T.InstancedBufferAttribute(new Float32Array(MAX * 2), 2); lay.setUsage(35048); quad.setAttribute('lay', lay); quad.setAttribute('info', info); quad.setAttribute('marks', marks); for (const a of [spot, info, marks]) a.setUsage(35048);
  const U = { moon: { value: moon }, ink: { value: ink }, view: { value: new T.Vector2(1, 1) }, time: clock, hzp: { value: 0 }, low: P.low, words: { value: 1 } };
  const face = (mirror) => { const m = new T.Mesh(quad, new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, toneMapped: false, defines: mirror ? { MIRROR: 1 } : {}, uniforms: U, // spot: x, y, radius in pixels, opacity. info: phase, number, month name or -1, how near the front. marks: today, festival, your own, Saturday
    vertexShader: `attribute vec4 spot,info,marks;attribute vec2 lay;varying vec2 Y;varying float K2;uniform vec2 view;uniform float hzp;varying vec2 q;varying vec4 I,K;varying float o,r;void main(){Y=lay;K2=1.;I=info;I.w=min(info.w,1.);K2-=max(0.,info.w-1.);K=marks;o=spot.w;r=spot.z;vec2 a=position.xy*vec2(8.6,9.4);
      #ifdef MIRROR
      a=position.xy*vec2(5.,7.);
      #endif
      q=a;vec2 p=vec2(spot.x+a.x*r,spot.y-a.y*r);
      #ifdef MIRROR
      p.y=2.*hzp-spot.y-a.y*r;K2=exp(-max(0.,p.y-hzp)/view.y*4.2);
      #endif
      gl_Position=vec4(p.x/view.x*2.-1.,1.-p.y/view.y*2.,.9999,1.);}`,
    fragmentShader: `${NOISE}varying vec2 q,Y;varying float K2;varying vec4 I,K;varying float o,r;uniform sampler2D moon,ink;uniform float time,hzp,words;uniform vec2 view;uniform vec3 low;
      vec4 disc(vec2 p,float soft){float d=length(p),lit=.5-.5*cos(I.x*6.28318);vec3 c=vec3(0.);float cover=smoothstep(1.,1.-soft,d);vec3 halo=mix(vec3(.62,.72,1.),vec3(1.,.86,.62),lit)*(.07+.65*lit)*exp(-max(d-1.,0.)*3.6)*mix(.20,.40,I.w)*smoothstep(1.8,1.2,d)*(1.-cover);
        if(d<1.){vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));vec3 l=vec3(sin(I.x*6.28318),.0,-cos(I.x*6.28318));float k=smoothstep(-.04,.30,dot(n,l));vec3 t=texture2D(moon,vec2(.5+atan(n.x,n.z)/6.28318,.5+asin(clamp(n.y,-1.,1.))/3.14159)).rgb;c=pow(t,vec3(1.55))*vec3(1.95,1.74,1.42)*k*1.28+t*vec3(.045,.075,.16)*(1.-k)+vec3(.012,.022,.060);}
        return vec4(c*cover+halo,cover);}
      void main(){
      #ifdef MIRROR
        float lit=.5-.5*cos(I.x*6.28318);vec2 p=q;p.x+=(noise(vec2(q.y*5.-time*1.1,r))-.5)*.7;float glowy=exp(-dot(p*vec2(1.15,.62),p*vec2(1.15,.62))*1.5);float band=smoothstep(.34,.72,noise(vec2(q.x*1.3+r,q.y*11.-time*1.8))*.6+noise(vec2(q.x*3.,q.y*23.+time*1.2))*.4);gl_FragColor=vec4(mix(vec3(.55,.66,1.),vec3(1.,.88,.66),lit)*(.04+.50*lit)*glowy*(.25+.80*band)*o*K2,0.);
      #else
        float px=1.6/max(r,2.);vec4 c=disc(q,px*1.2);float d=length(q),an=atan(q.y,q.x);
        if(K.y>.5){float w=1.19+.055*sin(an*18.);float g=smoothstep(px,0.,abs(d-w)-.050);c=mix(c,vec4(1.,.62,.09,1.),g);}
        if(K.x>.5){float g=smoothstep(px,0.,abs(d-1.15)-mix(.075,.026,I.w));c=mix(c,vec4(.90,.035,.06,1.),g);}
        float hs=mix(1.02,.44,I.w),far=mix(1.98,1.60,I.w);if(K.y>.5||K.x>.5)far+=.18;vec2 cp=vec2(Y.x,-Y.y)*far;vec2 n=(q-cp)/hs*.5+.5;float a=0.;if(n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){float i=floor(I.y+.5);a=texture2D(ink,(vec2(mod(i,8.),floor((i+.5)/8.))+vec2(n.x,1.-n.y))*.125).r;}
        vec3 tone=K.w>.5?vec3(1.,.55,.52):vec3(1.);if(I.z>-.5&&K2>.5){vec2 t=(q-cp-vec2(Y.x*1.1,Y.y>0.?-hs*1.35:hs*1.35))/vec2(hs*1.75,hs*1.09)*.5+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float i=floor(I.z+.5);a=max(a,texture2D(ink,(vec2(mod(i,4.),floor((i+.5)/4.))*vec2(256.,160.)+vec2(0.,512.)+vec2(t.x,1.-t.y)*vec2(256.,160.))/1024.).r);}}
        a*=words*K2;c=mix(c,vec4(tone,1.),a);
        if(K.z>.5){float k=min(.24,6.5/r);float g=K2*smoothstep(px,-px,length(q-vec2(.80,.80)*(1.+k*.6))-k);c=mix(c,vec4(1.,.64,.10,1.),g);}
        gl_FragColor=c*o;
      #endif
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = mirror ? 1 : 2; all.add(m); return m; };
  const mirrored = face(true), faces = face(false);

  // ---- On the water: a stone raft for the festival, lamps set afloat
  const water = new T.Group(), below = new T.Group(); all.add(water, below); below.scale.y = -1;
  const raft = new T.Group(), top = new T.Mesh(new T.CylinderGeometry(1.62, 1.70, 0.16, 56), new T.MeshStandardMaterial({ color: '#6d6a74', roughness: 0.75 })); top.position.y = 0.10; top.receiveShadow = true; raft.add(top); { const pts = Array.from({ length: 41 }, (_, i) => [Math.cos(i / 40 * Math.PI * 2) * 1.66, 0.19, Math.sin(i / 40 * Math.PI * 2) * 1.66]); garland(raft, pts, 0.055); }
  const r = random(23), afloat = Array.from({ length: 30 }, () => { const z = -5.6 - r() * 20, x = (r() - 0.5) * (2.2 - z * 1.05); return [Math.abs(x) < 2.6 && z > -14 && z < -8 ? x + Math.sign(x || 1) * 2.9 : x, z, r() * 6]; }); const lamps = new T.Group(); diyos(lamps, afloat, 0.085); water.add(lamps, raft); const lamps2 = new T.Group(); diyos(lamps2, afloat, 0.085); const raft2 = raft.clone(); below.add(lamps2, raft2);
  const skin = new T.Mesh(new T.PlaneGeometry(80, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { deep: P.deep, mid: P.mid, time: clock }, vertexShader: 'varying vec3 W;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `${NOISE}varying vec3 W;uniform vec3 deep,mid;uniform float time;void main(){float a=noise(W.xz*vec2(1.4,5.)+vec2(0.,time*.5)),b=noise(W.xz*vec2(3.,11.)-time*.3);gl_FragColor=vec4(mix(deep*.55,mid,.35+.4*a*b),(.34+.34*a*b)*smoothstep(-26.,-8.,W.z)*smoothstep(3.2,1.7,length(W.xz-vec2(0.,-10.6))));
    #include <colorspace_fragment>
    }` })); skin.position.set(0, 0.001, -20); skin.renderOrder = 3; all.add(skin);

  // ---- State
  let at = 0, want = 0, drag = 0, morph = 0, whole = 0, fly = 0, to = 0, big = null, away = false, told = -1, guest = null, list = []; const done = [], EYE = 1.75, RAFT = -10.6, tone = Object.fromEntries(Object.keys(P).map((k) => [k, C('#000')])); let G = {};
  const day = new Map(), known = (n) => { if (!day.has(n)) { const x = fromNumber(n); if (!x) return null; const d = read(x); day.set(n, { x, age: age(x), now: d.now, fest: !!d.list.length, own: !!d.own.length, f: d.list.find((q) => q.scene) }); } return day.get(n); };
  let turn = null;
  function space() { // the same distance between neighbours all the way round, with room for the front one
    const n = 720, sum = [0]; for (let i = 1; i <= n; i++) { const a = (i - 0.5) / n * Math.PI; sum.push(sum[i - 1] + Math.hypot(G.a * Math.cos(a), G.b * Math.sin(a) * 1.25) / n * Math.PI); } const all = sum[n], room = G.front * 1.12, one = (all - room) / (SIDE + 0.5); turn = new Float32Array(400); for (let i = 0, k = 0; i < 400; i++) { const j = i / 399 * (SIDE + 0.5), want = Math.min(all, j * one + room * Math.tanh(j * 1.3)); while (k < n && sum[k + 1] < want) k++; turn[i] = (k + (want - sum[k]) / Math.max(1e-6, (sum[k + 1] ?? all) - sum[k])) / n * Math.PI; }
  }
  const angle = (j) => { const q = clamp(Math.abs(j) / (SIDE + 0.5)) * 399, i = Math.min(398, Math.floor(q)); return Math.sign(j) * mix(turn[i], turn[i + 1], q - i); };
  function ringAt(j) { const a = angle(j), s = (1 + Math.cos(a)) / 2, f = Math.exp(-j * j * 1.6); const ox = Math.sin(a) * G.b, oy = Math.cos(a) * G.a, ol = Math.hypot(ox, oy); return { ox: ox / ol * (1 - f), oy: mix(oy / ol, 1, f), x: G.cx + G.a * Math.sin(a) + look.x * (s - 0.4) * 16, y: G.cy + G.b * Math.cos(a) - look.y * (s - 0.4) * 9 + f * G.dip, r: mix(G.back, G.near, s ** 1.5) * (1 - f) + G.front * f, f, s, o: clamp((SIDE + 0.5 - Math.abs(j)) * 1.4) }; }
  function rise(f) { // the festival at the front
    if (guest?.f === f) return; if (guest) { guest.go = true; return; } if (!f) return; const me = guest = { f, k: 0, go: false, o: null }; prepare(f).then((o) => { if (guest !== me || away) return; me.o = o; seat(); }).catch(() => { if (guest === me) guest = null; });
  }
  function seat() { const o = guest.o; o.act(0.86, clock.value); o.g.rotation.set(0, 0, 0); o.g.visible = true; water.add(o.g); if (guest.twin) below.remove(guest.twin); guest.twin = o.g.clone(); below.add(guest.twin); }

  const api = {
    name: 'moons', onday: null, get day() { return Math.round(at); }, get want() { return want; }, get settled() { return at === want && !drag && fly === to && morph === whole; },
    enter(k) { api.show(k, true, true); at = want; all.visible = true; away = false; fly = to = 0; told = -1; day.clear(); kit.back.visible = false; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 30 }); key.shadow.camera.updateProjectionMatrix(); },
    leave() { all.visible = false; if (guest?.o) { guest.o.g.visible = false; scene.add(guest.o.g); if (guest.twin) below.remove(guest.twin); } guest = null; kit.back.visible = true; },
    away() { away = true; all.visible = false; if (guest?.twin) below.remove(guest.twin); }, home() { away = false; all.visible = true; kit.back.visible = false; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 30 }); key.shadow.camera.updateProjectionMatrix(); if (guest?.o) seat(); },
    resize() { const { W, H, box, tall } = kit.size(); G = tall ? { cx: W / 2, cy: H * 0.375, a: W * 0.375, b: H * 0.135, back: W * 0.026, near: W * 0.052, front: W * 0.135, dip: H * 0.035, hz: H * 0.655, x0: 78, y0: 206, w: W - 78 - 12, h: H - 206 - 170 } : { cx: box.x + box.w / 2 - 10, cy: H * 0.335, a: box.w * 0.455, b: H * 0.165, back: H * 0.017, near: H * 0.034, front: H * 0.096, dip: H * 0.035, hz: H * 0.70, x0: box.x + 104, y0: H * 0.17, w: box.w - 104, h: H * 0.72 }; space(); },
    redraw() { day.clear(); }, places: () => null,
    show(k, jump, fresh) { const now = fromNumber(want); if (!fresh && now && now.y * 12 + now.m - 1 === k) return; const y = Math.floor(k / 12), m = k % 12 + 1, first = toNumber(y, m, 1); let n = first; for (let i = 0; i < 32; i++) { const d = known(first + i); if (d?.now && d.x.m === m) n = first + i; } api.go(n); },
    go(n) { if (!fromNumber(n)) return; if (Math.abs(n - at) > 34) at = n - Math.sign(n - at) * 30; want = n; drag = 0; }, spin(d) { drag = clamp(d, -40, 40); if (!fromNumber(Math.round(want + drag))) drag = 0; }, fling(v) { const n = Math.round(want + drag + v); drag = 0; if (fromNumber(n)) want = n; }, back(on) { whole = on ? 1 : 0; }, hover(n) { if (n >= 0 && !whole && fly === 0) api.go(n); },
    pick(x, y) { let b = null, bd = 1e9; for (const q of list) { const d = Math.hypot(q.x - x, q.y - y) / Math.max(q.r * 1.5, 20); if (d < 1 && d - q.s * 0.2 < bd) { bd = d - q.s * 0.2; b = q; } } return b ? b.n : -1; },
    take(d) { api.go(d.x.n); big = { n: d.x.n, scene: !!d.scene }; to = 1; return new Promise((q) => done.push(q)); }, release() { to = 0; return new Promise((q) => done.push(q)); }, drop() { fly = to = 0; big = null; done.splice(0).forEach((q) => q()); },
    frame(dt) {
      const { W, H, room, tall } = kit.size(), aim = want + drag; at = damp(at, aim, drag ? 20 : 4.5, dt); if (Math.abs(at - aim) < 0.004) at = aim; const mid = Math.round(at); if (mid !== told) { told = mid; api.onday?.(mid); }
      morph = calm ? whole : clamp(morph + Math.sign(whole - morph) * dt / 1.2); if (Math.abs(whole - morph) < 0.01) morph = whole; if (big && Math.abs(at - want) > 0.6 && to) { /* turn to the day first */ } else fly = calm ? to : clamp(fly + Math.sign(to - fly) * dt / 1.0); if (Math.abs(to - fly) < 0.012) fly = to; if (fly === to && Math.abs(at - want) < 0.6) { done.splice(0).forEach((q) => q()); if (!to) big = null; }
      const e = fly * fly * (3 - 2 * fly), M2 = morph * morph * (3 - 2 * morph), x0 = known(mid)?.x ?? fromNumber(want), len = 30, t = (x0.d - 1) / len, k = x0.m - 1; kit.lerpLight(LIGHTS[k], LIGHTS[(k + 1) % 12], ramp(t, 0.8, 1) * 0.5);
      // each month's own twilight
      tone.top.copy(L.deep).multiplyScalar(0.72); tone.mid.copy(L.deep).lerp(L.top, 0.52).multiplyScalar(0.86); tone.low.copy(L.low).lerp(L.glow, 0.45).multiplyScalar(0.62); tone.glow.copy(L.glow).multiplyScalar(0.9); tone.land.copy(L.land).lerp(L.deep, 0.45).multiplyScalar(0.55); tone.snow.copy(L.snow).lerp(L.top, 0.28).multiplyScalar(0.78); tone.deep.copy(L.deep).multiplyScalar(0.62); for (const q in P) { if (told === mid && P[q].value.r + P[q].value.b > 0.12 && !calm) P[q].value.lerp(tone[q], 1 - Math.exp(-2.2 * dt)); else P[q].value.copy(tone[q]); }
      const size = range.image.width / range.image.height * 2, hh = tall ? 0.21 : Math.max(0.31, W / H / size / 1.21), wide = W / H / (hh * size), hz = 1 - G.hz / H; S.asp.value = W / H; S.hz.value = hz; S.fit.value.set(1 / (hh * size), 1 / hh, tall ? 0.42 + 0.1 * Math.sin(at / 40) + look.x * 0.01 : (wide > 0.96 ? 0.32 * wide : 0.5) + look.x * 0.012, 0); S.shift.value = look.x * 0.2 + (at % 1000) * 0.03; S.cx.value = G.cx / W; S.side.value = tall ? 0 : 1;
      U.view.value.set(W, H); U.hzp.value = G.hz;
      // the ring, back to front; in the year it opens into a chart, a row to a month
      list = []; const put = (q) => list.push(q), free = { x: room.left + (W - room.left - room.right) / 2, y: room.top + (H - room.top - room.bottom) * 0.46, r: Math.min((W - room.left - room.right) * 0.36, (H - room.top - room.bottom) * 0.36) }, base = Math.floor(at + 0.5);
      const cell = (x) => { const cw = G.w / 32, ch = G.h / 11; return { x: G.x0 + (x.d - 0.5) * cw, y: G.y0 + (x.m - 1) * ch, r: Math.min(cw * 0.42, ch * 0.40) }; }, year = x0.y;
      if (M2 > 0) { const s0 = toNumber(year, 1, 1); for (let i = 0; i < yearLength(year); i++) { const d = known(s0 + i), j = s0 + i - at; if (Math.abs(j) <= SIDE + 0.5) continue; const c = cell(d.x), g = clamp(M2 * 1.6 - (d.x.d / 32) * 0.6); if (g > 0) put({ n: d.x.n, d, x: c.x, y: c.y, r: c.r * g, o: g, f: 0, s: 0, w: 0 }); } }
      for (let i = -SIDE - 1; i <= SIDE + 1; i++) { const d = known(base + i), j = base + i - at; if (!d || Math.abs(j) > SIDE + 0.5) continue; const q = ringAt(j), c = M2 > 0 && d.x.y === year ? cell(d.x) : null; let { x, y, r: rr, o, f } = q; if (M2 > 0) { if (c) { x = mix(x, c.x, M2); y = mix(y, c.y, M2); rr = mix(rr, c.r, M2); f *= 1 - M2; o = mix(o, 1, M2); } else o *= 1 - M2; } if (e > 0) { if (big && base + i === big.n && !big.scene) { x = mix(x, free.x, e); y = mix(y, free.y, e); rr = mix(rr, free.r, e); f = 1 + Math.min(1, e * 3); } else o *= 1 - e; } if (o > 0.004) put({ n: d.x.n, d, x, y, r: rr, o, f, ox: q.ox, oy: q.oy, s: q.s, w: 1 - M2 }); }
      list.sort((p, q) => p.s - q.s || p.r - q.r); if (list.length > MAX) list.length = MAX; list.forEach((q, i) => { spot.setXYZW(i, q.x, q.y, q.r, q.o); info.setXYZW(i, q.d.age, q.d.x.d - 1, q.d.x.d === 1 && q.w > 0.5 ? q.d.x.m - 1 : -1, q.f > 0.8 && guest?.o ? q.f + guest.k : q.f); lay.setXY(i, q.ox ?? 0, q.oy ?? 1); marks.setXYZW(i, +q.d.now, +q.d.fest, +q.d.own, +(q.d.x.weekday === 6)); }); quad.instanceCount = list.length; lay.needsUpdate = spot.needsUpdate = info.needsUpdate = marks.needsUpdate = true; U.words.value = clamp(1 - morph * 3); mirrored.visible = M2 < 0.5 && e < 0.9;
      // the water
      const f0 = known(mid)?.f, still = Math.abs(at - want) < 0.45 && !drag && !whole; rise(still ? f0 ?? null : guest && f0 === guest.f && !whole ? f0 : null); if (guest) { if (still && guest.f === f0) guest.go = false; const up = guest.o && !guest.go && !whole ? 1 : 0; guest.k = damp(guest.k, up, up ? 2.6 : 6, dt); if (guest.go && (guest.k < 0.02 || !guest.o)) { if (guest.o) { guest.o.g.visible = false; scene.add(guest.o.g); if (guest.twin) below.remove(guest.twin); } guest = null; } }
      const up = guest?.o ? guest.k : 0, wd = guest ? WIDE[guest.f.scene] : 5; raft.position.set(0, mix(-0.5, 0, up), RAFT); raft.visible = raft2.visible = up > 0.01; raft2.position.copy(raft.position); if (guest?.o && !away) { const s = 2.62 / wd * (0.6 + 0.4 * up); guest.o.g.position.set(0, mix(-1.6, 0.18, up), RAFT); guest.o.g.scale.setScalar(s); guest.o.act(0.86, clock.value); if (guest.twin) { guest.twin.position.copy(guest.o.g.position); guest.twin.scale.copy(guest.o.g.scale); } }
      water.visible = below.visible = skin.visible = M2 < 0.98; lamps.position.y = Math.sin(clock.value * 0.9) * 0.012;
      const z = big?.scene ? -e * 6.3 : 0; camera.fov = 40; camera.position.set(look.x * 0.35, EYE - (big?.scene ? e * 0.65 : 0), z); camera.rotation.set(0, 0, 0); camera.setViewOffset(W, H, mix(W / 2 - G.cx, W / 2 - (room.left + (W - room.left - room.right) / 2), e), H / 2 - G.hz - M2 * 0, W, H); camera.updateMatrixWorld();
      if (scene.environment !== ENV[2]) scene.environment = ENV[2]; L.key.setRGB(1, 0.86, 0.66); L.power = 2.6; L.fill = 0.75; scene.fog.near = 40; scene.fog.far = 90; key.position.set(-3.5, 6.5, RAFT + 6.5); key.target.position.set(0, 0.5, RAFT);
    },
  };
  return api;
}
const WIDE = { chariot: 5.4, lotus: 5, orrery: 4.2, paddy: 6.4, linga: 4.4, naga: 4.2, thread: 4.6, cow: 4.2, flute: 3.8, bangles: 4.0, pole: 6.2, jamara: 4.2, swing: 6.2, dog: 4.2, diyo: 5.4, colours: 4.8, sun: 4.8, mandap: 5.4, yomari: 5.2, wheel: 5.0, plate: 4.6, drum: 4.4, slate: 4.6, trident: 5.0, stupa: 5.8, powder: 5.6, horse: 4.6 };
