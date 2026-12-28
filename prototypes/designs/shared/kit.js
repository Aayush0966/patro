// What the designs share: renderer, frame loop, damping, scroll, drag and texture loading.
import * as T from './vendor/three.min.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Narrow or tall screens stack the words above the picture. The same rule is in each page's CSS.
export const stacked = matchMedia('(max-width:640px),(max-aspect-ratio:4/5)');
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Frame-rate independent easing towards a target. With reduced motion it arrives at once.
export const damp = (a, b, rate, dt) => (calm ? b : mix(a, b, 1 - Math.exp(-rate * dt)));
export const $ = (s) => document.querySelector(s);

export function renderer(canvas, options = {}) {
  let gl;
  try {
    gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', ...options });
  } catch {
    document.body.classList.add('no3d');
    throw new Error('This browser has no WebGL, so the page shows its words only.');
  }
  return gl;
}

// Calls frame(dt, time) while the page is visible, and lowers the resolution if the device falls behind.
export function loop(gl, resize, frame) {
  let dpr = Math.min(devicePixelRatio || 1, 2), last = 0, time = 0, slow = 0, count = 0;
  const fit = () => { gl.setPixelRatio(dpr); gl.setSize(innerWidth, innerHeight, false); resize(innerWidth, innerHeight, dpr); };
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
    if (count === 50) {
      if (slow > 30 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); fit(); }
      count = slow = 0;
    }
  });
}

// 0 at the top of the page, 1 at the bottom.
export const scrolled = () => clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
export const scrollToPart = (p) => scrollTo({ top: p * (document.documentElement.scrollHeight - innerHeight), behavior: calm ? 'auto' : 'smooth' });

// Sideways dragging anywhere except on controls. Vertical swipes still scroll the page.
export function drag({ start, move, end, tap }) {
  let id = null, x = 0, x0 = 0, y0 = 0, t0 = 0;
  addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button,a')) return;
    id = e.pointerId; x = x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp;
    start?.(e);
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x; x = e.clientX;
    move(dx, e);
  });
  const stop = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6 && e.timeStamp - t0 < 400) tap?.(e);
    end?.(e);
  };
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);
}

export async function texture(url, { srgb = false, size = 0 } = {}) {
  const blob = await (await fetch(url)).blob();
  const bitmap = await createImageBitmap(blob, size ? { resizeWidth: size, resizeHeight: size / 2, resizeQuality: 'high' } : undefined);
  const c = document.createElement('canvas');
  c.width = bitmap.width; c.height = bitmap.height;
  c.getContext('2d').drawImage(bitmap, 0, 0);
  const t = new T.CanvasTexture(c);
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float dither(vec2 p){return (fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5)/200.;}`;
