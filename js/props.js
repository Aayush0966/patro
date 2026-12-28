// Patro festival films — prop workshop.
// Recovered from the Claude Code session "Patro landing page hero design"
// (https://claude.ai/code/cse_01W84Q5YLNgKUp85isvuV2Ht), 2026-12-28.
// This file existed only in the Claude cloud working directory (uncommitted).
// It builds every prop for the directed 3D festival films from real 3D objects:
// the doll family, lamps, kalash, marigolds, Newari house, pagoda temple,
// bamboo swing and the wooden map of Nepal. Animals (dog, crow, cow) are
// Blender-sculpted GLBs loaded separately; see RECOVERY.md.
import * as T from './vendor/three.js';
import { DISTRICTS, districts } from './map.js';
export const clamp = (a, b, v) => Math.max(a, Math.min(b, v)), ease = (a, b, t) => { const u = 1 - Math.pow(1 - t, 3); return a + (b - a) * u; }, ready = () => document.fonts.ready;
const L = 'lathe', R = 'round', C = 'clay', M = 'mat', B = 'bump';
export const PAINT = { red: '#9b2a21', blue: '#1c4480', cream: '#f2d7b4', yellow: '#dd9a2d', marigold: '#e58e0c', brass: '#caa64b', gold: '#d9a742', leaf: '#4b7a3f' };
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const DHAKA = () => canvas(64, 64, (c) => { c.fillStyle = PAINT.red; c.fillRect(0, 0, 64, 64); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const i = (y + x) % 2; c.fillStyle = i ? '#8b0d12' : PAINT.gold; c.fillRect(x * 16, y * 16, 16, 16); c.fillStyle = i ? PAINT.gold : '#8b0d12'; c.fillRect(x * 16 + 6, y * 16 + 6, 4, 4); } });
// The front of SphereGeometry (+Z) is at u=.25. Keep the forehead clear for tika.
const FACE = (o) => canvas(256, 128, c => {
  c.fillStyle = '#' + o.skin.toString(16); c.fillRect(0, 0, 256, 128);
  for (const x of [50, 78]) {
    c.fillStyle = '#32180e'; c.beginPath(); c.ellipse(x, 64, 3, 4, 0, 0, 7); c.fill();
    c.fillStyle = '#ffead0'; c.fillRect(x - 1, 62, 1.5, 1.5);
  }
  c.strokeStyle = '#842119'; c.lineWidth = 2; c.beginPath();
  c.moveTo(57, 77); c.quadraticCurveTo(64, 83, 71, 77); c.stroke();
});
const CLOTHES = (o) => canvas(64, 64, (c) => { c.fillStyle = o.cloth; c.fillRect(0, 0, 64, 64); c.fillStyle = '#7f121a'; for (let i = 0; i < 64; i += 8) c.fillRect(0, i, 64, 2); c.fillStyle = '#d9a742'; c.fillRect(0, 48, 64, 3); });
const LATTICE = () => canvas(64, 128, (c) => { c.fillStyle = '#160d07'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#7d5a2c'; for (let y = 0; y < 128; y += 16) c.fillRect(0, y, 64, 4); for (let x = 0; x < 64; x += 16) c.fillRect(x, 0, 4, 128); });
export const painted = (map, rough = 0.7) => new T.MeshStandardMaterial({ map, roughness: rough });
// Repeated houses share texture storage until the player releases its sets.
const surfaces = new Map();
export const surface = (n, rough = 0.8, { color = '#ffffff', size = 1 } = {}) => {
  const load = suffix => {
    const key = [n, suffix, size].join('/');
    if (surfaces.has(key)) return surfaces.get(key);
    const t = new T.TextureLoader().load('assets/textures/' + n + '-' + suffix + '.webp');
    surfaces.set(key, t);
    t.addEventListener('dispose', () => {
      if (surfaces.get(key) === t) surfaces.delete(key);
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(size, size);
    return t;
  };
  const map = load('d'); map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ color, roughness: rough, map, normalMap: load('n'), aoMap: load('a') });
};
export const plain = (color, rough = 0.7) => new T.MeshStandardMaterial({ color, roughness: rough });
export const wood = (color, rough = 0.7) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 });
export const cloth = (color, rough = 0.9) => new T.MeshStandardMaterial({ color, roughness: rough });
export const metal = (color, rough = 0.25, metal = 0.95) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
export const sky = () => { const m = new T.Mesh(new T.SphereGeometry(300, 32, 15), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { top: { value: new T.Color('#6f97c8') }, bottom: { value: new T.Color('#e9c98f') } }, vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 v; uniform vec3 top,bottom; void main(){ gl_FragColor=vec4(mix(bottom,top,clamp(v.y/300.,0.,1.)),1.); }' })); m.stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(600).map(() => (Math.random() - 0.5) * 480), 3)), new T.PointsMaterial({ color: 0xffffff, size: 0.7, sizeAttenuation: false })); m.stars.visible = false; m.add(m.stars); return m; };
export const floor = (material = surface('paving', .8, { size: 45 })) => { const m = new T.Mesh(new T.CircleGeometry(60, 48), material); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };
export const moon = () => { const m = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0xfff6d6 })); m.lookAt(0, 0, 0); return m; };
export const backdrop = (night, cover) => { const m = new T.Mesh(new T.CylinderGeometry(90, 90, 120, 32, 1, true), new T.MeshStandardMaterial({ side: T.BackSide, map: new T.TextureLoader().load(`assets/stories/${cover}.webp`) })); m.material.map.colorSpace = T.SRGBColorSpace; m.material.color.set(night); return m; };
export function dolls(kind) {
  const d = (r, ...l) => r.map((c, i) => new T.Mesh(new T.LatheGeometry(c, 32), l[i] || null)).flat();
  const o = { grandmother: { h: 1.5, skin: 0xb98a68, hair: '#e6e2d9', cloth: '#6d131f', topi: 0 }, grandfather: { h: 1.6, skin: 0x9c7a5c, hair: '#e6e2d9', cloth: '#1c4480', topi: 1 }, mother: { h: 1.55, skin: 0xc79b74, hair: '#2a1810', cloth: '#8b0d12', topi: 0 }, father: { h: 1.7, skin: 0xb98a68, hair: '#241812', cloth: '#1c4480', topi: 1 }, girl: { h: 1.05, skin: 0xc79b74, hair: '#2a1810', cloth: '#d94f9a', topi: 0 }, boy: { h: 1.1, skin: 0xc79b74, hair: '#241812', cloth: '#2d5e25', topi: 1 }, king: { h: 1.9, skin: 0xb98a68, hair: '#2a1810', cloth: '#6d131f', topi: 0, crown: 1 }, holika: { h: 1.7, skin: 0xc79b74, hair: '#1c0f08', cloth: '#7a1c0d', topi: 0 }, prahlad: { h: 1.05, skin: 0xc79b74, hair: '#241812', cloth: '#f2d7b4', topi: 0 }, white: { h: 1.15, skin: 0xd9c1a3, hair: '#e6e2d9', cloth: '#f5ede2', topi: 0 }, whitew: { h: 1.15, skin: 0xd9c1a3, hair: '#e6e2d9', cloth: '#f5ede2', topi: 0 } }[kind];
  const g = new T.Group(); g.kind = kind; g.tall = o.h; g.splash = (color, n = 7) => { for (let i = 0; i < n; i++) { const s = new T.Mesh(new T.SphereGeometry(0.02, 6, 5), plain(color, 0.9)); s.position.set((Math.random() - 0.5) * 0.5, Math.random() * 1.4 + 0.1, 0.15 + Math.random() * 0.1); g.add(s); } };
  const map = CLOTHES(o); map.offset.x = 0.5; const cloth = painted(map), skin = painted(FACE(o)), mat = painted(DHAKA());
  const body = new T.Mesh(new T.LatheGeometry([[0.11, 0], [0.22, 0.02], [0.25, 0.2], [0.2, 0.55], [0.15, 0.9], [0.12, 1.25], [0.14, 1.45], [0, 1.5]].map(p => new T.Vector2(p[0] * o.h / 1.6, p[1] * o.h / 1.6)), 32), cloth); body.castShadow = true; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.18 * o.h / 1.6, 24, 16), skin); head.position.y = 1.6 * o.h / 1.6; head.castShadow = true; g.add(head);
  const brow = new T.Group(); brow.add(new T.Mesh(new T.BoxGeometry(0.36 * o.h / 1.6, 0.05, 0.05), painted(DHAKA()))); brow.position.y = 1.78 * o.h / 1.6; g.add(brow);
  const neck = new T.Group(); neck.position.y = 1.5 * o.h / 1.6; g.add(neck);
  if (o.topi) { const topi = new T.Mesh(new T.LatheGeometry([[0.02, 0], [0.16, 0.02], [0.2, 0.08], [0.17, 0.12], [0, 0.13]].map(p => new T.Vector2(p[0] * o.h / 1.6, p[1] * o.h / 1.6)), 32), mat); topi.position.y = 1.72 * o.h / 1.6; g.add(topi); }
  else { const cap = new T.Mesh(new T.SphereGeometry(0.176 * o.h / 1.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: o.hair, roughness: 0.8 })); cap.position.y = 1.67 * o.h / 1.6; g.add(cap); g.add(new T.Mesh(new T.SphereGeometry(0.025, 8, 6), metal(PAINT.brass, 0.3)).translateX(0.17 * o.h / 1.6).translateY(1.64 * o.h / 1.6)); }
  if (o.crown) { const crown = new T.Group(); crown.position.y = 1.86 * o.h / 1.6; for (let i = 0; i < 5; i++) { const p = new T.Mesh(new T.ConeGeometry(0.035, 0.14, 4), metal(PAINT.gold, 0.25)); p.position.x = (i - 2) * 0.06; p.position.y = 0.07; crown.add(p); } g.add(crown); }
  const arms = [];
  for (const s of [-1, 1]) { const arm = new T.Group(); arm.position.set(s * 0.2 * o.h / 1.6, 1.35 * o.h / 1.6, 0); const m = new T.Mesh(new T.CylinderGeometry(0.03, 0.025, 0.5, 8), cloth); m.position.y = -0.25; arm.add(m); arm.rotation.z = s * 0.2; g.add(arm); arms.push(arm); }
  g.arms = arms; g.reach = (t) => { g.arms[0].rotation.x = -t * 0.8; g.arms[1].rotation.x = -t * 0.8; }; g.brow = brow; g.neck = neck; return g;
}
export function diyo() { const g = new T.Group(); const clay = new T.Mesh(new T.LatheGeometry([[0.02, 0], [0.1, 0.01], [0.14, 0.05], [0.09, 0.1], [0.11, 0.13], [0.05, 0.15], [0, 0.16]].map(p => new T.Vector2(p[0], p[1])), 24), plain('#7a4a2e', 0.8)); clay.castShadow = true; g.add(clay); g.oil = new T.Mesh(new T.CircleGeometry(0.08, 20), metal('#c99436', 0.15)); g.oil.rotation.x = -Math.PI / 2; g.oil.position.y = 0.12; g.add(g.oil); g.wick = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.1, 6), plain('#3a2a18', 0.9)); g.wick.position.set(0.06, 0.14, 0); g.wick.rotation.z = 0.5; g.add(g.wick); g.flame = new T.Mesh(new T.ConeGeometry(0.02, 0.09, 8), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { time: { value: 0 }, hot: { value: new T.Color('#ffb733') } }, vertexShader: 'uniform float time; varying vec2 v; void main(){ vec3 p = position; p.x += sin(position.y * 30. + time * 9.) * 0.006 * position.y; v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'varying vec2 v; uniform vec3 hot; void main(){ float a = smoothstep(0., 0.2, v.y) * (1. - v.y); gl_FragColor = vec4(hot, a * 0.9); }' })); g.flame.position.set(0.06, 0.2, 0); g.add(g.flame); g.goal = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), new T.MeshBasicMaterial({ transparent: true, opacity: 0.25, color: 0xffe9a8 })); g.goal.position.y = 0.15; g.add(g.goal); g.lit = 0; g.update = (t) => { g.flame.material.uniforms.time.value = t; g.flame.visible = g.lit > 0; g.flame.scale.setScalar(0.6 + g.lit * 0.5 + Math.sin(t * 7) * 0.08); }; return g; }
export function flowers() {
  const bloom = (size = 0.18, color = PAINT.marigold) => { const g = new T.Group(); for (const [r, n, s] of [[0, 6, 0.07], [0.05, 8, 0.08], [0.1, 10, 0.09], [0.15, 12, 0.1]]) { for (let i = 0; i < n; i++) { const p = new T.Mesh(new T.ConeGeometry(0.02 * size * 10 / 1.8, 0.06 * size * 10 / 1.8, 4), plain(color, 0.8)); p.position.set(Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r, 0); p.rotation.x = Math.PI / 2; g.add(p); } } const c = new T.Mesh(new T.SphereGeometry(0.04 * size * 10 / 1.8, 8, 6), plain('#d95f02', 0.8)); g.add(c); return g; };
  const ring = (r, n, size, color) => { const m = new T.InstancedMesh(new T.ConeGeometry(0.015, 0.05, 4), plain(color, 0.8), n); const q = new T.Object3D(); for (let i = 0; i < n; i++) { q.position.set(Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r, 0); q.lookAt(0, 0, 1); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } return m; };
  const g = new T.Group();
  g.bloom = bloom; g.garland = (n = 7) => { const g2 = new T.Group(); for (let i = 0; i < n; i++) { const b = bloom(); b.position.set(0, Math.sin(i / n * Math.PI * 2) * 0.4, Math.cos(i / n * Math.PI * 2) * 0.4); b.rotation.x = i / n * Math.PI * 2; g2.add(b); } return g2; };
  g.leaf = (s = 1) => { const m = new T.Mesh(new T.SphereGeometry(0.3 * s, 8, 4), plain(PAINT.leaf, 0.8)); m.scale.set(1, 0.25, 1.6); return m; };
  g.leafPlate = (s = 1) => { const m = new T.Mesh(new T.CircleGeometry(0.3 * s, 24), plain(PAINT.leaf, 0.85)); m.rotation.x = -Math.PI / 2; return m; };
  g.grains = (n = 60) => { const m = new T.InstancedMesh(new T.CapsuleGeometry(0.012, 0.03, 2, 6), plain('#e8d5a8', 0.8), n); const q = new T.Object3D(); for (let i = 0; i < n; i++) { q.position.set((Math.random() - 0.5) * 0.5, 0.01, (Math.random() - 0.5) * 0.5); q.rotation.set(Math.random(), Math.random(), Math.random()); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } return m; };
  g.mound = (s = 1) => { const m = new T.Mesh(new T.ConeGeometry(0.4 * s, 0.2 * s, 16), surface('sand')); m.position.y = 0.1 * s; return m; };
  g.dish = () => new T.Mesh(new T.CylinderGeometry(0.3, 0.25, 0.06, 24), surface('sand'));
  g.bowl = (color = '#7a4a2e') => { const m = new T.Mesh(new T.LatheGeometry([[0.02, 0], [0.14, 0.01], [0.18, 0.06], [0.15, 0.12], [0.12, 0.15], [0, 0.16]].map(p => new T.Vector2(p[0], p[1])), 24), plain(color, 0.8)); m.castShadow = true; return m; };
  return g;
}
export function dashain() { const g = new T.Group(); const kalash = new T.Group(); kalash.add(new T.Mesh(new T.LatheGeometry([[0.02, 0], [0.14, 0.01], [0.2, 0.06], [0.14, 0.18], [0.08, 0.26], [0.09, 0.32], [0.13, 0.38], [0.06, 0.42], [0, 0.44]].map(p => new T.Vector2(p[0], p[1])), 32), metal(PAINT.brass, 0.3))); for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(0.13 - i * 0.02, 0.008, 6, 24), metal(PAINT.gold, 0.2)); r.rotation.x = Math.PI / 2; r.position.y = 0.1 + i * 0.06; kalash.add(r); } const leaves = new T.Group(); for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.SphereGeometry(0.12, 8, 4), plain(PAINT.leaf, 0.8)); l.scale.set(0.4, 1, 1); l.position.set(Math.cos(i / 9 * Math.PI * 2) * 0.1, 0.48, Math.sin(i / 9 * Math.PI * 2) * 0.1); l.rotation.z = i / 9 * Math.PI * 2; leaves.add(l); } kalash.add(leaves); const coconut = new T.Mesh(new T.SphereGeometry(0.09, 12, 8), plain('#6b4a2f', 0.8)); coconut.position.y = 0.48; kalash.add(coconut); const red = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 0.1, 12), cloth('#8b0d12', 0.9)); red.position.y = 0.42; kalash.add(red); kalash.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.kalash = kalash; g.add(kalash);
  g.barley = (n = 200) => { const shoots = new T.InstancedMesh(new T.ConeGeometry(0.012, 0.25, 4), plain('#d8e36a', 0.8), n); const q = new T.Object3D(); for (let i = 0; i < n; i++) { q.position.set((Math.random() - 0.5) * 0.6, 0.12, (Math.random() - 0.5) * 0.6); q.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * Math.PI, (Math.random() - 0.5) * 0.3); q.scale.set(1, 0.3, 1); q.updateMatrix(); shoots.setMatrixAt(i, q.matrix); } shoots.castShadow = true; g.add(shoots); // Preserve each root while the blade stretches and bends.
    const roots = Array.from({ length: n }, (_, i) => {
      const a = i * 2.39996, r = .21 + .34 * Math.sqrt((i + .5) / n);
      return [Math.cos(a) * r, Math.sin(a) * r, .55 + Math.random() * .6];
    });
    shoots.grow = (t, bend = 0) => {
      roots.forEach(([x, z, h], i) => {
        const height = Math.max(.001, h * t);
        q.rotation.set(z * .5, 0, -x * .45 + bend);
        q.position.set(x, 0, z); q.translateY(.125 * height);
        q.scale.set(.55, height, .55); q.updateMatrix(); shoots.setMatrixAt(i, q.matrix);
      });
      shoots.instanceMatrix.needsUpdate = true;
    };
    shoots.grow(0);
    return shoots; };
  const mk = (fn) => { const g2 = new T.Group(); fn(g2); return g2; };
  g.trident = mk((t) => { t.add(new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 1.2, 8), metal(PAINT.gold, 0.25))); for (const s of [-1, 0, 1]) { const p = new T.Mesh(new T.ConeGeometry(0.03, 0.22, 8), metal(PAINT.gold, 0.25)); p.position.set(s * 0.09, 0.7, 0); t.add(p); } });
  g.discus = mk((t) => { const d = new T.Mesh(new T.TorusGeometry(0.14, 0.02, 8, 32), metal(PAINT.gold, 0.2)); d.rotation.x = Math.PI / 2; t.add(d); });
  g.conch = mk((t) => { const s = new T.Mesh(new T.TorusGeometry(0.12, 0.05, 8, 16, Math.PI * 1.5), plain('#f5ede2', 0.7)); s.rotation.z = Math.PI / 2; t.add(s); });
  g.bow = mk((t) => { const b = new T.Mesh(new T.TorusGeometry(0.5, 0.015, 8, 32, Math.PI), metal(PAINT.gold, 0.25)); b.rotation.z = Math.PI / 2; t.add(b); });
  g.thunderbolt = mk((t) => { const v = new T.Mesh(new T.ConeGeometry(0.06, 0.3, 4), metal(PAINT.gold, 0.25)); v.position.y = 0.15; t.add(v); });
  return g;
}
export function tika() { const g = new T.Group(); for (let i = 0; i < 46; i++) { const m = new T.Mesh(new T.SphereGeometry(0.015, 6, 5), plain(i % 2 ? '#c0392b' : '#f5f0e1', 0.9)); m.position.set((Math.random() - 0.5) * 0.5, 0.01, (Math.random() - 0.5) * 0.5); g.add(m); } return g; }
export function swing() { const g = new T.Group(); const H = 4.3, bamboo = wood('#8a9a5b', 0.7); for (const s of [-1, 1]) for (const z of [-0.8, 0.8]) { const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, H, 8), bamboo); p.position.set(s * 1.5, H / 2, z); p.rotation.z = s * 0.12; p.castShadow = true; g.add(p); } const bar = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.4, 8), bamboo); bar.rotation.z = Math.PI / 2; bar.position.y = H; g.add(bar); g.seat = new T.Group(); for (const s of [-1, 1]) { const rope = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 2.6, 6), plain('#c9a86a', 0.9)); rope.position.set(s * 0.9, H - 1.3, 0); g.seat.add(rope); } const seat = new T.Mesh(new T.BoxGeometry(1.8, 0.08, 0.5), wood('#7a5a34', 0.7)); seat.position.y = H - 2.6; seat.castShadow = true; g.seat.add(seat); g.add(g.seat); return g; }
export function kite() { const g = new T.Group(); const m = new T.Mesh(new T.PlaneGeometry(0.6, 0.8), new T.MeshStandardMaterial({ color: 0xdd2222, side: T.DoubleSide, roughness: 0.7 })); m.rotation.x = -Math.PI / 2; g.add(m); const t = new T.Mesh(new T.ConeGeometry(0.04, 0.3, 4), plain('#f2d7b4', 0.8)); t.position.y = -0.45; g.add(t); return g; }
function roof(w, h, levels = 1) { const g = new T.Group(); for (let i = 0; i < levels; i++) { const r = new T.Mesh(new T.ConeGeometry(w * 0.88, h, 4), surface('tiles')); r.position.y = h / 2 + i * h * 0.9; r.rotation.y = Math.PI / 4; r.castShadow = true; g.add(r); const e = new T.Mesh(new T.BoxGeometry(w * 1.3, 0.08, w * 1.3), wood('#4a2a12', 0.7)); e.position.y = i * h * 0.9; g.add(e); } return g; }
function windowBox(w = 0.5, h = 0.8) { const g = new T.Group(); const GLOW = () => canvas(64, 128, (c) => { const g = c.createRadialGradient(32, 64, 4, 32, 64, 60); g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, 'rgba(255,233,168,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 128); }); const frame = new T.Mesh(new T.BoxGeometry(w, h, 0.08), wood('#4a2a12', 0.7)); g.add(frame); const lattice = new T.Mesh(new T.PlaneGeometry(w * 0.85, h * 0.85), new T.MeshStandardMaterial({ map: LATTICE(), transparent: true })); lattice.position.z = 0.05; g.add(lattice); const glow = new T.Mesh(new T.PlaneGeometry(w * 1.2, h * 1.2), new T.MeshBasicMaterial({ map: GLOW(), transparent: true, depthWrite: false })); glow.position.z = -0.05; g.add(glow); g.lights = [new T.MeshStandardMaterial({ color: '#4a2a12', emissive: '#ffa63e', emissiveIntensity: 0 }), new T.MeshStandardMaterial({ color: '#4a2a12', emissive: '#ffa63e', emissiveIntensity: 0 })]; g.glow = (v) => g.lights.forEach((m) => { m.emissiveIntensity = v * 2.4; }); return g; }
export function house() { const g = new T.Group(); const walls = new T.Mesh(new T.BoxGeometry(3, 2.4, 2.4), surface('brick')); walls.position.y = 1.2; walls.castShadow = true; walls.receiveShadow = true; g.add(walls); const r = roof(3.4, 1.1, 2); r.position.y = 2.4; g.add(r); const door = new T.Mesh(new T.PlaneGeometry(0.7, 1.4), new T.MeshStandardMaterial({ color: '#4a2a12', emissive: '#ffa63e', emissiveIntensity: 0.4 })); door.position.set(0, 0.7, 1.21); g.add(door); for (const s of [-1, 1]) { const w = windowBox(); w.position.set(s * 0.9, 1.5, 1.21); g.add(w); } const bay = new T.Group(); bay.add(new T.Mesh(new T.BoxGeometry(1.2, 0.9, 0.5), wood('#4a2a12', 0.7))); const bayWindow = windowBox(.92,.68); bayWindow.position.z = .26; bay.add(bayWindow); bay.position.set(0, 1.6, 1.3); g.add(bay); return g; }
export function temple(levels = 3) { const g = new T.Group(); const plinth = new T.Mesh(new T.BoxGeometry(4, 0.6, 4), surface('brick')); plinth.position.y = 0.3; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth); for (let i = 0; i < levels; i++) { const w = 3.4 - i * 0.6, h = 1.1; const walls = new T.Mesh(new T.BoxGeometry(w, h, w), surface('brick')); walls.position.y = 0.6 + i * 1.1 + h / 2; walls.castShadow = true; g.add(walls); const r = roof(w + 0.6, 0.9, 1); r.position.y = 0.6 + (i + 1) * 1.1; g.add(r); } const finial = new T.Mesh(new T.ConeGeometry(0.15, 0.6, 8), metal(PAINT.gold, 0.2)); finial.position.y = 0.6 + levels * 1.1 + 0.9; g.add(finial); return g; }
export function valley() { const g = new T.Group(); const houses = new T.InstancedMesh(new T.BoxGeometry(3, 2.4, 2.4), surface('brick'), 40); const q = new T.Object3D(); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = 12 + Math.random() * 20; q.position.set(Math.cos(a) * r, 1.2, Math.sin(a) * r); q.rotation.y = Math.random() * Math.PI; q.updateMatrix(); houses.setMatrixAt(i, q.matrix); } g.add(houses); const lit = new T.InstancedMesh(new T.PlaneGeometry(0.5, 0.8), new T.MeshBasicMaterial({ color: 0xffc46b }), 40); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = 12 + Math.random() * 20; q.position.set(Math.cos(a) * r, 1.5, Math.sin(a) * r + 1.21); q.rotation.y = Math.random() * Math.PI; q.updateMatrix(); lit.setMatrixAt(i, q.matrix); } g.add(lit); return g; }
export function nepal() { const g = new T.Group(), hills = new Set(districts('hills', Object.keys(DISTRICTS))); g.pieces = {}; for (const [name, d] of Object.entries(DISTRICTS)) { const shape = new T.Shape(); shape.moveTo(d[0][0], d[0][1]); for (const p of d.slice(1)) shape.lineTo(p[0], p[1]); shape.closePath(); const m = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false }), hills.has(name) ? plain('#d9ae7c', 0.62) : plain('#d9ae7c', 0.62)); m.hills = hills.has(name); g.add(m); g.pieces[name] = m; } return g; }
export function swarm(color, n = 400) { const g = new T.Group(); const p = new T.PlaneGeometry(0.02, 0.02); const m = new T.InstancedMesh(p, new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, opacity: 0.85 }), n); const q = new T.Object3D(); m.burst = (x = 0, z = 0, spread = 3) => { for (let i = 0; i < n; i++) { q.position.set(x + (Math.random() - 0.5) * spread, Math.random() * 0.3, z + (Math.random() - 0.5) * spread); q.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } }; m.burst(0, 0, 3); return m; }
