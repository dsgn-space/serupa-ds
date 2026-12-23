// The drawing kit of the pixel pictures (docs/foundations/Illustration.mdx): shapes on a grid of dots, each filled with
// the tones of one color. Light comes from the top left; where two tones meet, their dots mix in a checkerboard; the
// shape is outlined one dot wide in its darkest tone, never in black.
import { deflateSync } from 'node:zlib';

const SUB = 6;   // samples across a dot
export const rgb = (c) => (Array.isArray(c) ? c : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
export const mix = (a, b, t) => rgb(a).map((x, i) => Math.round(x + (rgb(b)[i] - x) * t));

/** @typedef {string | number[] | null} Color a hex color, or its red, green and blue
 *  @typedef {{ base?: number, amp?: number, light?: number[], folds?: any[], outline?: boolean | Color, stroke?: number, inside?: Uint8Array | number[] | any, flat?: number }} Fill
 *  @typedef {{ width?: number, inside?: any, dash?: number }} Line
 *  @typedef {{ checker?: boolean, dx?: number, dy?: number, inside?: any, stroke?: number }} Flat */

/** The five tones of a color, from ink to highlight. A warm color's shadows lean brown, a cool one's lean blue.
 *  @param {Color} color @param {{ ink?: Color, light?: number }} [options] */
export function ramp(color, { ink, light = 1 } = {}) {
  const c = rgb(color), warm = c[0] > c[2] + 12;
  const tones = warm ? [mix(c, [70, 28, 16], 0.78), mix(c, [150, 72, 40], 0.36), c, mix(c, [255, 250, 235], 0.34 * light), mix(c, [255, 253, 247], 0.75 * light)]
    : [mix(mix(c, [20, 24, 70], 0.62), [0, 0, 0], 0.12), mix(c, [30, 34, 96], 0.26), c, mix(c, [255, 250, 235], 0.25 * light), mix(c, [255, 252, 245], 0.61 * light)];
  return ink ? [rgb(ink), ...tones.slice(1)] : tones;
}
/** A background's shadow: the background itself, a step darker. */
export const shade = (bg) => mix(bg, [20, 24, 70], 0.2);

/** The corners of an SVG path (absolute M L H V Q C Z), curves cut into short lines. */
function points(d) {
  const t = d.match(/[MLHVQCZ]|-?\d*\.?\d+/g), out = [];
  let cmd = '', p = [0, 0], i = 0;
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) cmd = t[i++];
    if (cmd === 'Z') { out.at(-1).push(out.at(-1)[0]); continue; }
    const n = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6 }[cmd], a = t.slice(i, i += n).map(Number);
    if (cmd === 'M') { out.push([a]); p = a; cmd = 'L'; continue; }
    const to = cmd === 'H' ? [[a[0], p[1]]] : cmd === 'V' ? [[p[0], a[0]]] : cmd === 'L' ? [a] : Array.from({ length: 14 }, (_, s) => {
      const u = (s + 1) / 14, v = 1 - u, w = cmd === 'Q' ? [v * v, 2 * u * v, u * u] : [v ** 3, 3 * u * v * v, 3 * u * u * v, u ** 3];
      return [0, 1].map((k) => w.reduce((sum, x, j) => sum + x * (j ? a[(j - 1) * 2 + k] : p[k]), 0));
    });
    out.at(-1).push(...to); p = to.at(-1);
  }
  return out;
}
export const circle = (x, y, rx, ryy = rx) => { const k = 0.5523, r = rx - 0.25, ry = ryy - 0.25; return `M${x - r} ${y} C${x - r} ${y - ry * k} ${x - r * k} ${y - ry} ${x} ${y - ry} C${x + r * k} ${y - ry} ${x + r} ${y - ry * k} ${x + r} ${y} C${x + r} ${y + ry * k} ${x + r * k} ${y + ry} ${x} ${y + ry} C${x - r * k} ${y + ry} ${x - r} ${y + ry * k} ${x - r} ${y} Z`; };
export const rect = (x, y, w, h, r = 0) => (r ? `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z` : `M${x} ${y} H${x + w} V${y + h} H${x} Z`);

export class Picture {
  /** Its dots, each a color or null for see-through. */
  constructor(w, h, bg = null) { this.w = w; this.h = h; this.dots = Array(w * h).fill(bg && rgb(bg)); }
  /** How much of each dot a path covers, 0 to 1: filled, or as a line `stroke` wide. */
  cover(d, stroke = 0, blur = 0) {
    const { w, h } = this, out = new Float32Array(w * h), lines = points(d);
    for (let sy = 0; sy < h * SUB; sy++) {
      const y = (sy + 0.5) / SUB;
      if (stroke) {
        for (let sx = 0; sx < w * SUB; sx++) {
          const x = (sx + 0.5) / SUB;
          if (lines.some((l) => l.some((b, i) => { const a = l[Math.max(i - 1, 0)], dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy, u = len ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / len)) : 0; return (x - a[0] - u * dx) ** 2 + (y - a[1] - u * dy) ** 2 <= stroke * stroke / 4; }))) out[Math.floor(y) * w + Math.floor(x)] += 1 / SUB / SUB;
        }
        continue;
      }
      const cross = [];
      for (const l of lines) for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; if ((a[1] <= y) !== (b[1] <= y)) cross.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      cross.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cross.length; i += 2) for (let sx = Math.max(0, Math.ceil(cross[i] * SUB - 0.5)); sx < Math.min(w * SUB, cross[i + 1] * SUB - 0.5); sx++) out[Math.floor(y) * w + Math.floor((sx + 0.5) / SUB)] += 1 / SUB / SUB;
    }
    return blur ? this.blur(out, blur) : out;
  }
  blur(v, r) {
    const { w, h } = this, k = Math.ceil(r * 2.5), g = Array.from({ length: 2 * k + 1 }, (_, i) => Math.exp(-((i - k) ** 2) / (2 * r * r))), sum = g.reduce((a, b) => a + b);
    const pass = (from, step, size, at) => from.map((_, n) => { const p = at(n); let s = 0; for (let i = -k; i <= k; i++) if (p + i >= 0 && p + i < size) s += from[n + i * step] * g[i + k]; return s / sum; });
    return pass(pass(v, 1, w, (n) => n % w), w, h, (n) => Math.floor(n / w));
  }
  at(n) { return [n % this.w, Math.floor(n / this.w)]; }
  /** Fills a path with a ramp's tones. base and amp: how light it is and how much that turns with the light; folds: soft
   *  lines [path, width, blur, amount] darker (-) or lighter (+). Returns the dots it took, to draw inside of.
   *  @param {string} d @param {any} tones @param {Fill} [options] */
  fill(d, tones, { base = 0.52, amp = 0.5, light = [-0.5, -0.6], folds = [], outline = true, stroke = 0, inside, flat } = {}) {
    const c = this.cover(d, stroke), took = c.map((v, n) => (v >= 0.5 && (!inside || inside[n]) ? 1 : 0)), xs = [], ys = [];
    took.forEach((v, n) => { if (v) { const [x, y] = this.at(n); xs.push(x); ys.push(y); } });
    if (!xs.length) return took;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), R = Math.max(x1 - x0, y1 - y0) / 2 + 1;
    const soft = folds.map(([p, width, blur, amount]) => [this.cover(p, width, blur), amount]);
    took.forEach((v, n) => {
      if (!v) return;
      const [x, y] = this.at(n);
      const tone = flat ?? base + amp * ((x - (x0 + x1) / 2) / R * light[0] + (y - (y0 + y1) / 2) / R * light[1]) + soft.reduce((s, [f, a]) => s + f[n] * a, 0);
      const q = Math.min(2.999, Math.max(0, tone * 3)), low = Math.floor(q), part = q - low;
      this.dots[n] = rgb(tones[Math.min(4, low + 1 + (part > 0.7 || (part > 0.36 && (x + y) % 2 === 0) ? 1 : 0))]);
    });
    if (outline) this.outline(took, outline === true ? tones[0] : outline);
    return took;
  }
  /** Its edge, one dot wide. Where the shape runs off the picture there's none. */
  outline(took, color) {
    const { w, h } = this;
    took.forEach((v, n) => { const [x, y] = this.at(n); if (v && ((x > 0 && !took[n - 1]) || (x < w - 1 && !took[n + 1]) || (y > 0 && !took[n - w]) || (y < h - 1 && !took[n + w]))) this.dots[n] = rgb(color); });
  }
  /** @param {string} d @param {any} color @param {Line} [options] */
  line(d, color, { width = 0.9, inside, dash } = {}) {
    this.cover(d, width).forEach((v, n) => { const [x, y] = this.at(n); if (v >= 0.45 && (!inside || inside[n]) && (!dash || (x + y) % dash < dash / 2)) this.dots[n] = rgb(color); });
  }
  /** A flat shape with no outline: a sky, a hill far off. checker: every other dot only, for a shadow or a haze.
   *  @param {string} d @param {any} color @param {Flat} [options] */
  flat(d, color, { checker, dx = 0, dy = 0, inside, stroke = 0 } = {}) {
    const c = this.cover(d, stroke);
    c.forEach((_, n) => { const [x, y] = this.at(n), from = [x - dx, y - dy]; if (from[0] >= 0 && from[1] >= 0 && from[0] < this.w && from[1] < this.h && c[from[1] * this.w + from[0]] >= 0.5 && (!checker || (x + y) % 2 === 0) && (!inside || inside[n])) this.dots[n] = rgb(color); });
  }
  /** Bands of color from top to bottom, one melting into the next through a checkerboard. */
  bands(colors, y0 = 0, y1 = this.h, x0 = 0, x1 = this.w) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const q = (y - y0 + 0.5) / (y1 - y0) * colors.length, i = Math.floor(q), part = q - i;
      this.dots[y * this.w + x] = rgb(colors[Math.min(colors.length - 1, part > 0.72 && (x + y) % 2 === 0 ? i + 1 : i)]);
    }
  }
  /** Squares on the background. */
  blocks(color, ...q) { for (const [x, y, s] of q) this.flat(rect(x, y, s, s), color); }
  set(color, ...q) { for (const [x, y] of q) if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.dots[y * this.w + x] = rgb(color); }
  /** A PNG of the picture, each dot `scale` pixels across, so it stays sharp when a page draws it larger. */
  png(scale = 8) {
    const { w, h } = this, palette = [], index = new Map(), W = w * scale;
    const key = this.dots.map((c) => { const k = c ? c.join() : ''; if (!index.has(k)) { index.set(k, palette.length); palette.push(c); } return index.get(k); });
    if (palette.length > 256) throw new Error('A picture takes 256 colors at most: ' + palette.length);
    const bits = [1, 2, 4, 8].find((b) => 2 ** b >= palette.length), row = Math.ceil(W * bits / 8), raw = Buffer.alloc((row + 1) * h * scale);
    for (let y = 0; y < h * scale; y++) {
      if (y % scale) { raw[y * (row + 1)] = 2; continue; }   // the row above, again
      for (let x = 0; x < W; x++) raw[y * (row + 1) + 1 + (x * bits >> 3)] |= key[y / scale * w + Math.floor(x / scale)] << (8 - bits - x * bits % 8);
    }
    const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(b.length + 8); out.writeUInt32BE(data.length); b.copy(out, 4); out.writeUInt32BE(crc(b), b.length + 4); return out; };
    const head = Buffer.alloc(13); head.writeUInt32BE(W); head.writeUInt32BE(h * scale, 4); head[8] = bits; head[9] = 3;
    const clear = palette.indexOf(null);
    return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('PLTE', Buffer.from(palette.flatMap((c) => c || [0, 0, 0]))),
      ...(clear < 0 ? [] : [chunk('tRNS', Buffer.from(palette.slice(0, clear + 1).map((c) => (c ? 255 : 0))))]), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
  }
}
function crc(b) { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }
