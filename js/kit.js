// Small shared pieces: easing, frame loop, loading models and textures, shader noise.
import * as T from './vendor/three.min.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, rate, dt) => (calm ? b : mix(a, b, 1 - Math.exp(-rate * dt)));
export const $ = (s, el = document) => el.querySelector(s);
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
// A repeatable random number, so the scene is the same on every visit.
export const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Draws while the page is visible, and lowers the resolution if the device falls behind.
export function loop(gl, resize, frame) {
  let dpr = Math.min(devicePixelRatio || 1, 2), last = 0, time = 0, slow = 0, count = 0;
  const fit = () => { gl.setPixelRatio(dpr); gl.setSize(innerWidth, innerHeight, false); resize(innerWidth, innerHeight); };
  addEventListener('resize', fit);
  fit();
  gl.setAnimationLoop((now) => {
    if (document.hidden) { last = now; return; }
    const raw = (now - last) / 1000 || 0.016, dt = Math.min(raw, 0.05);
    last = now;
    if (!calm) time += dt;
    frame(dt, time);
    count++;
    if (raw > 0.024 && raw < 0.3) slow++;
    if (count === 50) { if (slow > 30 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); fit(); } count = slow = 0; }
  });
  return fit;
}

const textures = new Map(), models = new Map();
export function texture(name, srgb = true) {
  if (!textures.has(name)) textures.set(name, (async () => {
    const bitmap = await createImageBitmap(await (await fetch(`assets/${name}.webp`)).blob()), c = document.createElement('canvas');
    c.width = bitmap.width; c.height = bitmap.height; c.getContext('2d').drawImage(bitmap, 0, 0);
    const t = new T.CanvasTexture(c);
    t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    return t;
  })());
  return textures.get(name);
}

// .bin layout: counts, bounding box, 16-bit positions, 8-bit normals, uvs, indices.
export function geometry(name) {
  if (!models.has(name)) models.set(name, (async () => {
    const b = await (await fetch(`assets/obj/${name}.bin`)).arrayBuffer(), [n, ni, hasUv, wide] = new Uint32Array(b, 0, 4), box = new Float32Array(b, 16, 6), g = new T.BufferGeometry();
    let o = 40; const q = new Uint16Array(b, o, n * 3), p = new Float32Array(n * 3), nn = new Float32Array(n * 3);
    for (let i = 0; i < p.length; i++) p[i] = box[i % 3] + q[i] / 65535 * (box[3 + i % 3] - box[i % 3]);
    o += n * 6; o += (4 - o % 4) % 4; const m = new Int8Array(b, o, n * 4); o += n * 4;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) nn[i * 3 + j] = m[i * 4 + j] / 127;
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 3));
    if (hasUv) { g.setAttribute('uv', new T.BufferAttribute(new Float32Array(b, o, n * 2), 2)); o += n * 8; }
    g.setIndex(new T.BufferAttribute(wide === 2 ? new Uint16Array(b, o, ni) : new Uint32Array(b, o, ni), 1));
    return g;
  })());
  return models.get(name);
}
// A scanned object with its own textures.
export async function scanned(name, props = {}) {
  const [g, map, arm, nor] = await Promise.all([geometry(name), texture(`obj/${name}`), texture(`obj/${name}-arm`, false), texture(`obj/${name}-nor`, false)]);
  [map, arm, nor].forEach((t) => { if (t.flipY) { t.flipY = false; t.needsUpdate = true; } });
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughnessMap: arm, metalnessMap: arm, metalness: 1, normalMap: nor, side: T.DoubleSide, ...props }));
  m.castShadow = m.receiveShadow = true;
  return m;
}

export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float dither(vec2 p){return (fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5)/200.;}`;
