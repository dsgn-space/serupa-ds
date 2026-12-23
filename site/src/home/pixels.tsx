// Pixel art in tones of the theme, so one drawing suits every brand, light and dark. A drawing is rows of characters, a
// dot a character, painted from shapes (drawings.ts) or written out (chameleon.ts): never an image file, so it stays sharp.
import * as React from 'react';

/** The tones a dot can have (home.css): the brand color in shade, as it is, in light and at its brightest; white with its
 *  shade; the quiet grays, lighter to darker; four colors that stay the same in every brand; and the chameleon's pupil
 *  and tongue. A dot is nothing. */
const TONES = { d: 'deep', '#': 'ink', l: 'light', h: 'bright', w: 'white', s: 'shade', '-': 'faint', '+': 'quiet', '=': 'dim', '1': 'red', '2': 'yellow', '3': 'green', '4': 'violet', k: 'pupil', p: 'tongue' } as const;
export type Tone = keyof typeof TONES;
/** The tone of each dot of a shape: a and b run from 0 to 1 across it, x and y count its dots. */
export type Shade = (a: number, b: number, x: number, y: number) => Tone | null;
/** The order dots light up in as a tone thins out (a 4 by 4 Bayer matrix). */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** Every other dot, as a chessboard: pixel art's way to a tone between two. */
export const chk = (x: number, y: number) => (x + y) % 2 === 0;
export type Box = (x: number, y: number, w: number, h: number, r: number, shade: Shade) => void;
/** Paints a drawing: boxes with rounded corners, given from the start and the top, and single dots. */
export function paint(draw: (box: Box, set: (x: number, y: number, t: Tone) => void) => void, width = 64, height = 64): string[] {
  const rows = Array.from({ length: height }, () => Array<string>(width).fill('.'));
  const set = (x: number, y: number, t: Tone) => { if (rows[y]?.[x]) rows[y]![x] = t; };
  const box: Box = (left, top, w, h, r, shade) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // Outside the round of the nearest corner is outside the box.
      const cx = Math.min(Math.max(x + 0.5, r), w - r), cy = Math.min(Math.max(y + 0.5, r), h - r);
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 > r * r + 0.3) continue;
      const t = shade((x + 0.5) / w, (y + 0.5) / h, x, y);
      if (t) set(left + x, top + y, t);
    }
  };
  draw(box, set);
  return rows.map((row) => row.join(''));
}
export const lit: Shade = (_a, b, x, y) => (b < 0.12 ? 'h' : b < 0.34 ? 'l' : b < 0.48 ? (chk(x, y) ? 'l' : '#') : b > 0.86 ? (chk(x, y) ? 'd' : '#') : '#');
export const paper: Shade = (a, b, x, y) => (a + b > 1.72 ? 's' : a + b > 1.5 ? (chk(x, y) ? 's' : 'w') : 'w');
export const shadow: Shade = (_a, _b, x, y) => (chk(x, y) ? '+' : null);
export const solid = (t: Tone): Shade => () => t;
export const block = (box: Box, x: number, y: number, w: number, h: number, r: number, s: Shade) => { box(x + 2, y + 3, w, h, r, shadow); box(x, y, w, h, r, solid('d')); box(x + 1, y + 1, w - 2, h - 3, Math.max(0, r - 1), s); };

/** One path for a tone: a run of dots in a row is one box. */
function pathOf(rows: readonly string[], tone: string): string {
  let d = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== tone) continue;
      const from = x;
      while (row[x + 1] === tone) x++;
      d += `M${from} ${y}h${x - from + 1}v1h-${x - from + 1}z`;
    }
  });
  return d;
}
/** Rows of tones as a picture. It decorates: the words beside it say the same, so assistive technology skips it. */
export function Pixels({ rows }: { rows: readonly string[] }) {
  return React.useMemo(() => <svg className="site-pixels" viewBox={`0 0 ${rows[0]!.length} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
    {(Object.keys(TONES) as Tone[]).map((tone) => {
      const d = pathOf(rows, tone);
      return d && <path key={tone} className={`site-pixels__${TONES[tone]}`} d={d} />;
    })}
  </svg>, [rows]);
}
