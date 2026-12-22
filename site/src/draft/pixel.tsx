// Throwaway: fine pixel art in the theme's tones. A scene is painted on a canvas from a brightness field and ordered
// dithering; the small drawings are rows of characters, as site/src/nitik.tsx (the shared one, on its own branch) has them.
import * as React from 'react';
import { useTheme } from '../theme';

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i]! - v) * t));
export function rgb(css: string): number[] {
  const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d', { willReadFrequently: true })!;
  x.fillStyle = css; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
}
// A token as it computes on this element: read through a color, since a token may be a light-dark() pair.
export const tone = (el: HTMLElement, token: string) => { el.style.color = `var(${token})`; const v = getComputedStyle(el).color; el.style.color = ''; return rgb(v); };
export const noise = (seed: number) => { const p = Array.from({ length: 256 }, (_, i) => { const s = Math.sin((i + 1) * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); }); return (x: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return p[((i % 256) + 256) % 256]! * (1 - u) + p[(((i + 1) % 256) + 256) % 256]! * u; }; };

/** A valley at the foot of two volcanoes, with rice terraces: day in light mode, night in dark. */
function paintValley(c: HTMLCanvasElement, W: number, H: number, dark: boolean) {
  const acc = tone(c, '--accent'), bg = tone(c, '--bg'), W3 = [255, 255, 255], K = [8, 10, 24];
  // From the darkest to the lightest: ten steps through the brand color.
  const ramp = [mix(acc, K, 0.82), mix(acc, K, 0.66), mix(acc, K, 0.48), mix(acc, K, 0.28), mix(acc, K, 0.1), mix(acc, W3, 0.14), mix(acc, W3, 0.34), mix(acc, W3, 0.55), mix(acc, W3, 0.76), mix(acc, W3, 0.92)];
  // The sky runs from the page's own color, where the words are, to the brand color at the horizon.
  const sky = dark ? [bg, mix(bg, acc, 0.12), mix(bg, acc, 0.26), mix(bg, acc, 0.44), mix(bg, acc, 0.66), acc, mix(acc, W3, 0.3)] : [bg, mix(bg, acc, 0.08), mix(bg, acc, 0.18), mix(bg, acc, 0.32), mix(bg, acc, 0.5), mix(bg, acc, 0.7), mix(acc, W3, 0.12)];
  const ctx = c.getContext('2d')!, img = ctx.createImageData(W, H), d = img.data;
  const pick = (r: number[][], v: number, x: number, y: number) => { const t = Math.max(0, Math.min(r.length - 1.001, v * (r.length - 1))), i = Math.floor(t); return r[t - i > BAYER[(y & 3) * 4 + (x & 3)]! ? i + 1 : i]!; };
  const put = (x: number, y: number, col: number[]) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; d[o] = col[0]!; d[o + 1] = col[1]!; d[o + 2] = col[2]!; d[o + 3] = 255; };
  const wide = W > 200, S = H / 170, n1 = noise(1), n2 = noise(2), n3 = noise(3), n4 = noise(4);
  const hz = Math.round(H * (wide ? 0.66 : 0.7)), sx = Math.round(W * (wide ? 0.66 : 0.68)), sy = Math.round(H * (wide ? 0.4 : 0.52)), sr = Math.round(15 * S);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = Math.max(0, (y - H * (wide ? 0.12 : 0.36)) / (hz - H * (wide ? 0.12 : 0.36))), r = Math.hypot(x - sx, y - sy);
    put(x, y, pick(sky, Math.pow(Math.min(1, t), 1.25) * 0.98 - (dark ? -1 : 1) * Math.max(0, 0.3 - r / (sr * 14)) * Math.min(1, t * 2), x, y));
    if (r < sr) put(x, y, dark ? (Math.hypot(x - sx + sr * 0.3, y - sy + sr * 0.35) < sr * 0.22 || Math.hypot(x - sx - sr * 0.35, y - sy - sr * 0.3) < sr * 0.3 || Math.hypot(x - sx + sr * 0.2, y - sy - sr * 0.5) < sr * 0.14 ? pick([mix(acc, W3, 0.6), W3], 0.45, x, y) : W3) : pick([mix(acc, W3, 0.72), W3], 1.25 - r / sr * 0.5 - (y - sy) / sr * 0.55, x, y));
  }
  if (dark) for (let i = 0; i < W * 0.45; i++) { const x = Math.floor(n1(i * 7.3 + 0.5) * W), y = Math.floor(n2(i * 5.1 + 0.5) * hz * 0.75); put(x, y, i % 5 ? mix(bg, W3, 0.55) : W3); }
  // Clouds: long flat pills, lit from above.
  const cloud = (cx: number, cy: number, s: number) => { for (const [ox, oy, w, h] of [[0, 0, 44, 5], [8, -4, 24, 6], [18, -8, 13, 6], [-12, 3, 34, 4]] as const) for (let y = 0; y < h * s; y++) for (let x = 0; x < w * s; x++) { const r = h * s / 2, qx = Math.min(Math.max(x, r), w * s - r); if ((x - qx) ** 2 + (y - r) ** 2 <= r * r) put(cx + ox * s + x, cy + oy * s + y, dark ? pick([mix(bg, acc, 0.3), mix(bg, acc, 0.62)], 1 - y / (h * s) * 1.3 + 0.2, x, y) : pick([mix(acc, W3, 0.62), W3], 1.35 - y / (h * s) * 1.4, x, y)); } };
  cloud(W * (wide ? 0.8 : 0.02), H * (wide ? 0.3 : 0.5), S * 0.9); if (wide) { cloud(W * 0.42, H * 0.5, S * 0.7); }
  // Volcanoes: steep at the top and wide at the foot, the near side of each ridge in shadow.
  const peak = (cx: number, top: number, w: number, base: number, lift: number) => { for (let x = 0; x < W; x++) { const u = Math.abs(x - cx) / w, crater = u < 0.075 ? 1 : 0; const h = (hz + 8 - top) * (crater ? 0.955 - (0.075 - u) * 0.35 : 1.13 * Math.exp(-u * 1.75) - 0.075 * Math.min(1, u)) + n1(x * 0.35 + top) * 2.2 - 1; const y0 = Math.round(hz + 8 - h); for (let y = y0; y < hz + 10; y++) { const dep = (y - y0) / Math.max(1, hz - top), ridge = n2((x - cx) * 0.22 / (0.35 + dep * 1.6) + 40 + top) - 0.5; const v = base + (x > cx ? 0.13 : -0.07) * (sx > cx ? 1 : -1) + ridge * 0.36 + (y < y0 + 2 ? 0.12 : 0) + dep * lift; put(x, y, pick(ramp, v, x, y)); } } };
  if (wide) { peak(W * 0.845, H * 0.4, W * 0.16, 0.46, 0.2); peak(W * 0.5, H * 0.27, W * 0.215, 0.27, 0.26); } else { peak(W * 0.98, H * 0.57, W * 0.4, 0.46, 0.2); peak(W * 0.32, H * 0.46, W * 0.5, 0.27, 0.26); }
  // Smoke from the near one.
  { const cx = wide ? W * 0.5 : W * 0.32, top = (wide ? H * 0.27 : H * 0.46); for (let i = 0; i < 9; i++) { const r = (2 + i * 0.75) * S, px = cx + i * i * 0.42 * S + i * 1.5 * S, py = top - i * 2.7 * S - 1; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) { const v = 0.95 - (y + r) / (2 * r) * 0.55 - i * 0.045; if (v > BAYER[((py + y) & 3) * 4 + ((px + x) & 3)]! * 0.8) put(px + x, py + y, dark ? mix(bg, acc, 0.35 + v * 0.35) : mix(acc, W3, 0.5 + v * 0.5)); } } }
  // Forest hills, then the terraces: each step has a bright edge of water and a planted bank below it.
  for (let x = 0; x < W; x++) { const y0 = hz - 2 - n3(x * 0.03) * 13 * S - n1(x * 0.6) * 3; for (let y = Math.round(y0); y < H; y++) put(x, y, pick(ramp, 0.2 + n4(x * 0.5 + y * 1.7) * 0.18 - (y < y0 + 2 ? -0.12 : 0), x, y)); }
  const steps = 9; for (let s = 0; s < steps; s++) { const f = s / (steps - 1), yb = hz + 4 + (H - hz) * Math.pow(f, 1.35) * 0.95, amp = (5 + f * 13) * S; for (let x = 0; x < W; x++) { const y0 = Math.round(yb + (n3(x * 0.017 + s * 0.23 + 9) - 0.5) * amp * 2 + Math.sin(x * 0.028 + s * 0.5) * amp * 0.35), wet = 2 + Math.round(f * 5 * S), glint = Math.max(0, 1 - Math.abs(x - sx) / (W * 0.28)); for (let y = y0; y < H; y++) { const k = y - y0; put(x, y, k < 1 ? pick(ramp, dark ? 0.62 : 0.95, x, y) : k < 1 + wet ? pick(ramp, (dark ? 0.36 : 0.68) + glint * 0.3 - k * 0.02 + (n2(x * 0.12 + s * 9) > 0.7 ? 0.08 : 0), x, y) : pick(ramp, 0.4 - Math.min(0.26, (k - wet) * 0.03) + (x % 3 === 0 ? 0.09 : 0) - (dark ? 0.08 : 0), x, y)); } } }
  // Palms and a farmhouse on the near bank.
  const palm = (px: number, py: number, h: number, lean: number) => { h *= S; for (let i = 0; i < h; i++) { const x = px + lean * (i / h) ** 2 * h * 0.35; put(x, py - i, ramp[0]!); put(x + 1, py - i, ramp[1]!); if (h > 34) put(x + 2, py - i, ramp[2]!); } const tx = px + lean * h * 0.35, ty = py - h; for (const [ax, ay] of [[1, -0.25], [0.8, -0.9], [0.15, -1.1], [-0.75, -0.95], [-1, -0.3], [0.95, 0.35], [-0.95, 0.35]] as const) { const L = h * 0.42; for (let i = 0; i < L; i++) { const q = i / L, x = tx + ax * i, y = ty + ay * i * (1 - q * 0.6) + q * q * L * 0.62; for (let k = 0; k < 3.6 * (1 - Math.abs(q - 0.4)); k++) put(x, y + k, ramp[k === 0 ? 3 : k === 1 ? 1 : 0]!); } } };
  const house = (hx: number, hy: number, s: number) => { const w = Math.round(34 * s), h = Math.round(11 * s), r = Math.round(15 * s); for (let y = 0; y < h; y++) for (let x = 3; x < w - 3; x++) put(hx + x, hy - h + y, (x - 3) % Math.round(7 * s) < 2 ? ramp[0]! : y > 3 && y < h - 2 && (x - 3) % Math.round(7 * s) > 2 ? (dark ? [255, 226, 150] : ramp[8]!) : ramp[2]!); for (let y = 0; y < r; y++) { const q = y / r, half = q < 0.55 ? w * (0.17 + q * 0.28) : w * (0.32 + (q - 0.55) * 0.62); for (let x = -half; x < half; x++) put(hx + w / 2 + x, hy - h - r + y, y === 0 || (y > r * 0.53 && y < r * 0.6) ? ramp[7]! : pick(ramp, (y % 2 ? 0.3 : 0.44) - (x / half) * -0.1, x | 0, y)); } };
  if (wide) { house(W * 0.27, H * 0.79, S * 0.9); palm(W * 0.09, H * 0.9, 46, 0.5); palm(W * 0.205, H * 0.88, 36, -0.4); palm(W * 0.93, H * 0.93, 58, -0.6); palm(W * 0.965, H * 0.95, 44, 0.4); } else { house(W * 0.1, H * 0.865, S * 0.8); palm(W * 0.9, H * 0.92, 44, -0.6); }
  c.width = W; c.height = H; ctx.putImageData(img, 0, 0);
}
export function Valley({ px = 4, mode }: { px?: number; mode?: 'light' | 'dark' }) {
  const ref = React.useRef<HTMLCanvasElement>(null), { theme } = useTheme();
  React.useEffect(() => { const c = ref.current!; let w0 = 0; const go = () => { const r = c.getBoundingClientRect(), k = r.width < 700 ? 2.5 : px, W = Math.round(r.width / k), H = Math.round(r.height / k); if (W && W !== w0) { w0 = W; paintValley(c, W, H, mode ? mode === 'dark' : theme.endsWith('-dark')); } }; go(); const o = new ResizeObserver(go); o.observe(c); return () => o.disconnect(); }, [theme, px, mode]);
  return <canvas ref={ref} className="valley" aria-hidden="true" />;
}

/* ── the 64 by 64 drawings ── */
const TONES = { d: 'deep', '#': 'ink', l: 'light', h: 'bright', w: 'white', s: 'shade', '-': 'faint', '+': 'quiet', '=': 'dim', '1': 'red', '2': 'yellow', '3': 'green', '4': 'violet', k: 'pupil', p: 'tongue' } as const;
export type Tone = keyof typeof TONES; export type Shade = (a: number, b: number, x: number, y: number) => Tone | null;
export const chk = (x: number, y: number) => (x + y) % 2 === 0;
export type Box = (x: number, y: number, w: number, h: number, r: number, shade: Shade) => void;
export function paint(draw: (box: Box, set: (x: number, y: number, t: Tone) => void) => void, W = 64, H = 64): string[] {
  const g = Array.from({ length: H }, () => Array<string>(W).fill('.')); const set = (x: number, y: number, t: Tone) => { if (g[y]?.[x]) g[y]![x] = t; };
  draw((l, t, w, h, r, shade) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.min(Math.max(x + 0.5, r), w - r), cy = Math.min(Math.max(y + 0.5, r), h - r); if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 > r * r + 0.3) continue; const c = shade((x + 0.5) / w, (y + 0.5) / h, x, y); if (c) set(l + x, t + y, c); } }, set);
  return g.map((r) => r.join(''));
}
export const lit: Shade = (_a, b, x, y) => (b < 0.12 ? 'h' : b < 0.34 ? 'l' : b < 0.48 ? (chk(x, y) ? 'l' : '#') : b > 0.86 ? (chk(x, y) ? 'd' : '#') : '#');
export const paper: Shade = (a, b, x, y) => (a + b > 1.72 ? 's' : a + b > 1.5 ? (chk(x, y) ? 's' : 'w') : 'w');
export const shadow: Shade = (_a, _b, x, y) => (chk(x, y) ? '+' : null);
export const solid = (t: Tone): Shade => () => t;
export const block = (box: Box, x: number, y: number, w: number, h: number, r: number, s: Shade) => { box(x + 2, y + 3, w, h, r, shadow); box(x, y, w, h, r, solid('d')); box(x + 1, y + 1, w - 2, h - 3, Math.max(0, r - 1), s); };
export const ART: Record<string, string[]> = {
  components: paint((box) => {
    block(box, 2, 5, 40, 17, 4, lit); box(9, 12, 20, 3, 1, solid('w')); box(33, 11, 4, 4, 2, solid('h'));
    block(box, 20, 26, 40, 20, 10, lit); box(42, 28, 15, 15, 7.5, solid('d')); box(41, 27, 15, 15, 7.5, paper);
    box(3, 53, 46, 5, 2.5, solid('+')); box(3, 53, 26, 4, 2, lit); box(24, 49, 12, 12, 6, solid('d')); box(25, 50, 10, 9, 4.5, paper);
  }),
  patterns: paint((box) => {
    block(box, 24, 3, 36, 40, 3, paper); box(25, 4, 34, 6, 2, lit); box(28, 6, 2, 2, 1, solid('w')); box(32, 6, 2, 2, 1, solid('w')); box(46, 14, 10, 3, 1, solid('+')); box(46, 20, 10, 3, 1, solid('+')); box(46, 26, 7, 3, 1, solid('+')); box(46, 33, 11, 5, 1, lit);
    block(box, 4, 12, 28, 49, 5, paper); box(7, 16, 21, 15, 2, (_a, b, x, y) => (b < 0.4 ? (chk(x, y) ? 'h' : 's') : b < 0.6 ? 'h' : 'l')); box(19, 18, 5, 5, 2.5, solid('w')); for (let i = 0; i < 8; i++) box(8 + i, 30 - i, 20 - i * 2, 1, 0, solid(i % 3 ? '#' : 'd')); box(7, 35, 16, 3, 1, solid('d')); box(7, 41, 21, 2, 1, solid('+')); box(7, 45, 17, 2, 1, solid('+')); box(7, 51, 21, 6, 2, lit);
  }),
  foundations: paint((box, set) => {
    const fan: Array<[number, Shade]> = [[0, solid('s')], [1, solid('h')], [2, solid('l')], [3, solid('#')], [4, solid('d')]];
    fan.forEach(([i, s]) => { const x = 4 + i * 8, y = 24 - i * 4; box(x + 2, y + 3, 22, 34, 3, shadow); box(x, y, 22, 34, 3, solid('d')); box(x + 1, y + 1, 20, 32, 2, paper); box(x + 1, y + 1, 20, 21, 2, s); box(x + 2, y + 2, 18, 1, 0, solid(i < 2 ? 'w' : 'h')); box(x + 4, y + 26, 9, 2, 1, solid('+')); });
    for (let i = 0; i < 9; i++) { set(47 - Math.floor(i / 2) + 0, 14 + i, 'w'); set(47 + Math.ceil(i / 2), 14 + i, 'w'); set(48 + Math.ceil(i / 2), 14 + i, 'w'); set(46 - Math.floor(i / 2), 14 + i, 'w'); } box(44, 19, 8, 1, 0, solid('w'));
    box(4, 57, 56, 6, 1, solid('=')); box(5, 58, 54, 4, 0, solid('-')); for (let i = 0; i < 13; i++) box(7 + i * 4, 58, 1, i % 4 ? 2 : 3, 0, solid('='));
  }),
  guides: paint((box, set) => {
    box(5, 17, 56, 41, 3, shadow); box(3, 13, 57, 42, 3, lit); box(3, 52, 57, 3, 1, solid('d'));
    for (const side of [0, 1]) for (let x = 0; x < 26; x++) { const q = side ? x / 25 : 1 - x / 25, dy = Math.round(5 - 5 * Math.sin((1 - q) * Math.PI * 0.62 + 0.25)); set((side ? 32 : 5) + x, 8 + dy, 'd'); set((side ? 32 : 5) + x, 7 + dy, 'd'); }
    box(3, 13, 2, 40, 0, solid('d')); box(58, 13, 2, 40, 0, solid('d'));
    for (const side of [0, 1]) for (let x = 0; x < 26; x++) { const q = side ? x / 25 : 1 - x / 25, dy = Math.round(5 - 5 * Math.sin((1 - q) * Math.PI * 0.62 + 0.25)); for (let y = 0; y < 40; y++) set((side ? 32 : 5) + x, 9 + dy + y, q < 0.1 ? 's' : q < 0.2 ? (chk(x, y) ? 's' : 'w') : y > 37 ? 's' : 'w'); }
    box(9, 18, 17, 3, 1, solid('d')); [25, 30, 35, 40].forEach((y, i) => box(9, y, i === 3 ? 11 : 18, 2, 1, solid('+'))); box(37, 17, 17, 13, 2, lit); for (let i = 0; i < 4; i++) { set(42 + i, 23 + i, 'w'); set(42 + i, 24 + i, 'w'); } for (let i = 0; i < 6; i++) { set(45 + i, 26 - i, 'w'); set(45 + i, 27 - i, 'w'); } [35, 40].forEach((y) => box(37, y, 17, 2, 1, solid('+')));
    box(47, 7, 6, 6, 0, solid('d')); box(48, 7, 4, 7, 0, solid('#'));
  }),
};
export function Pixels({ name, from = ART, className }: { name: string; from?: Record<string, string[]>; className?: string }) {
  const rows = from[name]!, W = rows[0]!.length;
  return <svg className={'pix ' + (className ?? '')} viewBox={`0 0 ${W} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">{(Object.keys(TONES) as Tone[]).map((t) => { let d = ''; rows.forEach((row, y) => { for (let x = 0; x < W; x++) { if (row[x] !== t) continue; const f = x; while (row[x + 1] === t) x++; d += `M${f} ${y}h${x - f + 1}v1h-${x - f + 1}z`; } }); return d && <path key={t} className={'pix__' + TONES[t]} d={d} />; })}</svg>;
}
