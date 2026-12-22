import { useEffect, useRef } from 'react';

/* Photographed glass, coloured live.
   Each scene ships as two small pictures: the glass filled with plain water, and a map with three
   layers stacked on top of each other: how much of the light comes through the drink, how much tea it
   crosses on the way, and the leaves.
   Tea colour follows from those (Beer-Lambert), so one picture serves every recipe, strength and minute. */

const lin = Float32Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const enc = Uint8ClampedArray.from({ length: 4097 }, (_, v) => { const x = v / 4096; return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)); });
const rgb = (h) => [1, 3, 5].map((i) => lin[parseInt(h.slice(i, i + 2), 16)]);
const D_MAX = 3;
const cache = new Map();

async function bitmap(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return createImageBitmap(await r.blob());
}
function pixels(bmp) {
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(bmp, 0, 0);
  return x.getImageData(0, 0, c.width, c.height).data;
}
export const sceneUrl = (name, layer) => `${import.meta.env.BASE_URL}img/scene/${name}-${layer}.jpg`;
function load(name) {
  if (!cache.has(name)) {
    cache.set(name, (async () => {
      const [a, b] = await Promise.all([bitmap(sceneUrl(name, 'c')), bitmap(sceneUrl(name, 'm'))]);
      const w = a.width, h = a.height, n = w * h;
      const p = pixels(a), q = pixels(b);
      const s = { w, h, c: new Uint8Array(n * 3), s: new Uint8Array(n), d: new Uint8Array(n), m: new Uint8Array(n) };
      for (let i = 0; i < n; i++) {
        s.c[i * 3] = p[i * 4]; s.c[i * 3 + 1] = p[i * 4 + 1]; s.c[i * 3 + 2] = p[i * 4 + 2];
        s.s[i] = q[i * 4]; s.d[i] = q[(i + n) * 4]; s.m[i] = q[(i + 2 * n) * 4];
      }
      return s;
    })());
    cache.get(name).catch(() => cache.delete(name));
  }
  return cache.get(name);
}

// tea: colour of the light after a full steep · k: how far it steeped · leaf: colour of leaves or of an opaque drink
function paint(ctx, s, [x0, y0, w, h], { tea, k, leaf, milk, swirl }) {
  const out = ctx.createImageData(w, h);
  const o = out.data;
  const sig = rgb(tea).map((t) => -Math.log(Math.max(0.004, t)));
  const N = 1024, STEP = (D_MAX * 2.4) / N;
  const tab = sig.map((g) => Float32Array.from({ length: N }, (_, i) => Math.exp(-g * i * STEP)));
  const lf = leaf ? rgb(leaf).map((v) => v * 1.7) : [1, 1, 1];
  const mk = milk ? rgb(milk) : null;
  for (let y = 0; y < h; y++) {
    const yy = (y + y0) / s.h;
    for (let x = 0; x < w; x++) {
      const i = (y + y0) * s.w + x + x0, j = (y * w + x) * 4;
      const d = (s.d[i] / 255) * D_MAX, f = s.s[i] / 255, m = s.m[i] / 255;
      let kk = k;
      if (swirl != null && d > 0.3) {
        // colour leaves the leaves first and climbs in slow threads
        const xx = x / s.w, r = Math.min(1, Math.max(0, (yy - 0.42) / 0.36));
        const t = Math.sin(xx * 46 + Math.sin(yy * 21 + swirl) * 1.9 + swirl * 0.7) * 0.5 + 0.5;
        kk = k + (1 - Math.min(1, k)) * r * r * (0.18 + 0.62 * t * t);
      }
      const q = Math.min(N - 1, (d * kk) / STEP) | 0;
      const op = mk ? Math.min(1, Math.max(0, (d - 0.28) / 0.3)) * Math.min(1, Math.max(0, (f - 0.35) / 0.25)) : 0;
      const lum = lin[s.c[i * 3 + 1]];
      for (let c = 0; c < 3; c++) {
        const base = lin[s.c[i * 3 + c]];
        let v = base * (1 - f + f * (1 - m + m * lf[c]) * tab[c][q]);
        if (op) v += op * (lum * (1 - f) * 0.7 + mk[c] * (0.42 + 0.5 * lum) - v);
        o[j + c] = enc[Math.min(4096, (v * 4096) | 0)];
      }
      o[j + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
}

// The same picture with plain water, shown until the colour is ready and if it can't be drawn
const plain = (name, [x, y, w, h] = [0, 0, 1, 1]) => ({
  backgroundImage: `url(${sceneUrl(name, 'c')})`,
  backgroundSize: `${100 / w}% ${100 / h}%`,
  backgroundPosition: `${w < 1 ? (100 * x) / (1 - w) : 0}% ${h < 1 ? (100 * y) / (1 - h) : 0}%`,
});

export function Scene({ name, crop, tea = '#b5491a', k = 1, leaf, milk, live = false, steep = false, className = '', label }) {
  const ref = useRef(null);
  const last = useRef({});
  last.current = { tea, k, leaf, milk, steep };
  const box = crop?.join();
  useEffect(() => {
    let on = true, timer;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    load(name).then((s) => {
      const cv = ref.current;
      if (!on || !cv) return;
      const [x, y, w, h] = crop ? [crop[0] * s.w, crop[1] * s.h, crop[2] * s.w, crop[3] * s.h].map(Math.floor) : [0, 0, s.w, s.h];
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d');
      const draw = () => paint(ctx, s, [x, y, w, h], { ...last.current, swirl: last.current.steep ? (still ? 0 : performance.now() / 1400) : null });
      draw();
      cv.dataset.ready = '1';
      if (live && !still) timer = setInterval(draw, 140);
    }).catch(() => {});
    return () => { on = false; clearInterval(timer); };
  }, [name, box, tea, k, leaf, milk, live, steep]); // eslint-disable-line
  return (
    <span className={`scene ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={plain(name, crop)}>
      <canvas ref={ref} data-scene={JSON.stringify({ name, crop, tea, k, leaf, milk, steep })} />
    </span>
  );
}
