// Throwaway: large pixel-art covers. Each is a brightness field put through ordered dithering in ten steps of one brand color.
import * as React from 'react';
import { useTheme } from '../theme';
import { BAYER, mix, noise, tone } from './pixel';

type Field = (W: number, H: number) => (x: number, y: number) => number;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ball = (x: number, y: number, cx: number, cy: number, r: number) => {
  const dx = (x - cx) / r, dy = (y - cy) / r, q = dx * dx + dy * dy; if (q > 1) return null;
  const z = Math.sqrt(1 - q), l = dx * -0.5 + dy * -0.62 + z * 0.6; return clamp(0.12 + Math.max(0, l) * 0.82 + Math.pow(Math.max(0, l), 14) * 0.3 + (1 - z) * 0.12);
};
const FIELDS: Record<string, Field> = {
  // Folds of cloth, lit along each crest, with a low sun behind them.
  folds: (W, H) => { const n = noise(5), m = noise(8), cx = W * 0.68, cy = H * 0.34, r = Math.min(W, H) * 0.23;
    const crest = Array.from({ length: 7 }, (_, i) => Array.from({ length: W }, (__, x) => { const u = x / W; return H * (0.34 + i * 0.105) + Math.sin(u * (3.1 + i * 0.35) + i * 1.35) * H * (0.15 - i * 0.008) + (n(u * 2.4 + i * 3.7) - 0.5) * H * 0.16; }));
    return (x, y) => { for (let i = 6; i >= 0; i--) { const d = (y - crest[i]![x]!) / H; if (d < 0) continue; const slope = (crest[i]![Math.min(W - 1, x + 3)]! - crest[i]![Math.max(0, x - 3)]!) / 6; return clamp(0.98 - Math.pow(d * 3.4, 0.62) * (0.92 - i * 0.03) - slope * 0.42 + (m(x * 0.05 + d * 22 + i * 5) - 0.5) * 0.07); }
      const q = Math.hypot(x - cx, y - cy); return q < r ? clamp(1.02 - (y - cy + r) / (2 * r) * 0.32) : clamp(0.5 + y / H * 0.5 + 0.34 * Math.exp(-(q - r) / (r * 0.9)) - 0.12); }; },
  // Columns of cubes at different heights, seen from above.
  cubes: (W, H) => { const s = Math.max(9, Math.round(Math.min(W, H) / 9)), h2 = Math.round(s / 2), out = new Float32Array(W * H).fill(-1), n = noise(3);
    for (let row = -4; row < H / h2 + 14; row++) for (let col = -1; col < W / (2 * s) + 2; col++) { const cx = Math.round(col * 2 * s + (row & 1 ? s : 0)), k = n(row * 5.13 + col * 11.7 + 20), up = Math.round(Math.floor(k * 4) * s * 0.75), cy = row * h2 - up;
      for (let x = -s; x < s; x++) { const top = cy + Math.abs(x + 0.5) * 0.5 - h2, bot = cy + h2 - Math.abs(x + 0.5) * 0.5; for (let y = Math.round(top); y < H; y++) { const px = cx + x; if (px < 0 || px >= W || y < 0) continue; const edge = Math.abs(y - Math.round(bot)) < 1; out[y * W + px] = y < bot ? 0.8 + k * 0.16 - (y - top) / (2 * s) * 0.12 : (edge ? 0.12 : 0) + (x < 0 ? 0.52 : 0.24) - (y - bot) / (s * 3.4) * 0.24; } } }
    return (x, y) => clamp(out[y * W + x]!); },
  // Doorways, one inside the other.
  arches: (W, H) => { const cx = W / 2, R = Math.min(W * 0.56, H * 0.86), n = 7; return (x, y) => { const cy = H * 0.94 - R * 0.12, dx = Math.abs(x - cx), q = y < cy ? Math.hypot(dx, (y - cy) * 1.02) : dx; const t = q / R * n; if (t > n) return clamp(0.2 + y / H * 0.22); const i = Math.floor(t), f = t - i; if (i < 1) return clamp(0.8 + (1 - y / H) * 0.25); return clamp((x < cx ? 0.26 : 0.5) + (1 - i / n) * 0.3 + (x < cx ? f : 1 - f) * 0.34 - (f < 0.07 ? 0.2 : 0)); }; },
  // Cloth up close: strands over and under each other.
  weave: (W, H) => { const s = Math.max(14, Math.round(Math.min(W, H) / 6)), g = 2; return (x, y) => { const cx = Math.floor(x / s), cy = Math.floor(y / s), over = (cx + cy) % 2 === 0, u = (x % s) / s, w = (y % s) / s, across = over ? w : u, along = over ? u : w; if ((over ? y : x) % s < g) return 0.02; const round = Math.sin(across * Math.PI), bend = Math.sin(along * Math.PI); return clamp((over ? 0.36 : 0.2) + round * 0.3 + bend * 0.36 - (across > 0.7 ? 0.14 : 0) - 0.12 + ((over ? y : x) % 4 === 0 ? 0.05 : 0)); }; },
  // Three balls and the shadow under them.
  balls: (W, H) => { const u = Math.min(W, H), B: number[][] = [[W * 0.32, H * 0.6, u * 0.24], [W * 0.68, H * 0.66, u * 0.18], [W * 0.56, H * 0.34, u * 0.15]].map((b) => b); return (x, y) => { for (let i = 2; i >= 0; i--) { const v = ball(x, y, B[i]![0]!, B[i]![1]!, B[i]![2]!); if (v !== null) return v; } let v = y < H * 0.7 ? 0.62 + y / H * 0.36 : 0.76 + (y - H * 0.7) / H * 0.5; for (const [bx, , br] of B.slice(0, 2)) { const s = Math.hypot((x - bx! - br! * 0.5) / 1.5, (y - H * 0.85) * 3.2) / br!; if (y > H * 0.7) v -= 0.6 * (1 - smooth(0.35, 1.15, s)); } return clamp(v); }; },
  // A path that winds up to the sun.
  path: (W, H) => { const hz = H * 0.42, n = noise(12), cx = W * 0.5, r = Math.min(W, H) * 0.17; return (x, y) => { const hill = hz - n(x / W * 5) * H * 0.1; if (y < hill) { const q = Math.hypot(x - cx, y - hz * 0.72); return q < r ? 1 : clamp(0.44 + y / hz * 0.34 + 0.3 * Math.exp(-(q - r) / (r * 1.1))); }
    if (y < hz) return clamp(0.2 + (y - hill) / H * 1.2); const p = (y - hz) / (H - hz), w = W * (0.012 + p * p * 0.3), mid = cx + Math.sin(3.1 / (p + 0.17)) * W * (0.05 + 0.24 * p) * (1 - p * 0.55), d = Math.abs(x - mid); if (d < w) return clamp(0.96 - p * 0.18 - (d > w * 0.9 ? 0.25 : 0)); const row = 1 / (p + 0.12) * 5; return clamp(0.42 - p * 0.14 + Math.sin(row * 3 + n(x / W * 9) * 2) * 0.1 - (x > mid && d < w * 1.5 ? 0.16 : 0)); }; },
};
export type CoverName = 'folds' | 'cubes' | 'arches' | 'balls' | 'path' | 'weave';
/** `px` is how many CSS pixels wide one drawn pixel is. */
export function Cover({ name, px = 3, brand }: { name: CoverName; px?: number; brand?: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null), { theme } = useTheme();
  React.useEffect(() => { const c = ref.current!; let last = '';
    const go = () => { const b = c.getBoundingClientRect(), k = b.width < 420 ? Math.min(px, 2.5) : px, W = Math.round(b.width / k), H = Math.round(b.height / k); if (!W || last === W + 'x' + H) return; last = W + 'x' + H;
      const acc = tone(c, '--accent'), K = [8, 10, 24], L = [255, 255, 255];
      const ramp = [mix(acc, K, 0.76), mix(acc, K, 0.58), mix(acc, K, 0.36), mix(acc, K, 0.15), acc, mix(acc, L, 0.2), mix(acc, L, 0.42), mix(acc, L, 0.64), mix(acc, L, 0.84), L];
      const f = FIELDS[name]!(W, H); c.width = W; c.height = H; const x2 = c.getContext('2d')!, img = x2.createImageData(W, H), d = img.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = Math.min(8.999, f(x, y) * 9), i = Math.floor(t), col = ramp[t - i > BAYER[(y & 3) * 4 + (x & 3)]! ? i + 1 : i]!, o = (y * W + x) * 4; d[o] = col[0]!; d[o + 1] = col[1]!; d[o + 2] = col[2]!; d[o + 3] = 255; }
      x2.putImageData(img, 0, 0); };
    go(); const o = new ResizeObserver(go); o.observe(c); return () => o.disconnect(); }, [name, px, theme, brand]);
  return <canvas ref={ref} className="cover" aria-hidden="true" />;
}
