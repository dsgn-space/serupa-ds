// The site's illustrations: pixel art on a grid of 64 by 64 or any other size, in tones of the theme, so one drawing
// suits every brand, light and dark. A drawing is a few shapes in code, or rows of text, never an image file: it weighs
// next to nothing and stays sharp. Serupa's own mark is made of squares too (brand/README.md); it is never redrawn here.
import * as React from 'react';

/** The tones a pixel can have, each a color of the theme (component-page.css): the brand color in shade, as it is, in
 *  light and at its brightest; white with its shade; and the quiet grays, lighter to darker. A dot is nothing. */
const TONES = { d: 'deep', '#': 'ink', l: 'light', h: 'bright', w: 'white', s: 'shade', '-': 'faint', '+': 'quiet', '=': 'dim' } as const;
type Tone = keyof typeof TONES;

/** One path for a tone: a run of pixels in a row is one box, so a filled shape is a box a row. */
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

/** A drawing. It decorates: the words beside it say the same, so assistive technology skips it. */
export function Nitik({ rows, className }: { rows: readonly string[]; className?: string }) {
  const width = Math.max(...rows.map((r) => r.length));
  return <svg className={['site-nitik', className].filter(Boolean).join(' ')} viewBox={`0 0 ${width} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
    {(Object.keys(TONES) as Tone[]).map((tone) => {
      const d = pathOf(rows, tone);
      return d && <path key={tone} className={`site-nitik__${TONES[tone]}`} d={d} />;
    })}
  </svg>;
}

type Shade = (x: number, y: number) => Tone | null;
/** Paints shapes onto a grid, each over the last, and gives the rows. */
export function paint(width: number, height: number, draw: (pill: (x: number, y: number, w: number, h: number, shade: Shade) => void) => void): string[] {
  const grid = Array.from({ length: height }, () => Array<string>(width).fill('.'));
  // A pill, or a disc when it's as wide as it's tall. x and y in shade run from 0 to 1 across it.
  draw((left, top, w, h, shade) => {
    const r = Math.min(w, h) / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cx = Math.min(Math.max(x + 0.5, r), w - r), cy = Math.min(Math.max(y + 0.5, r), h - r);
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 > r * r) continue;
      const tone = shade((x + 0.5) / w, (y + 0.5) / h), row = grid[top + y];
      if (tone && row && left + x >= 0 && left + x < width) row[left + x] = tone;
    }
  });
  return grid.map((row) => row.join(''));
}
/** Every other pixel, as a chessboard: pixel art's way to a tone between two. */
const every = (x: number, y: number, w: number, h: number) => (Math.floor(x * w) + Math.floor(y * h)) % 2 === 0;

/** A switch: its shadow, its track lit from above, and its thumb. */
function drawSwitch(pill: (x: number, y: number, w: number, h: number, shade: Shade) => void, x: number, y: number, w: number, h: number, on: boolean) {
  const [edge, body, lit, top]: [Tone, Tone, Tone, Tone] = on ? ['d', '#', 'l', 'h'] : ['=', '+', '-', '-'];
  pill(x + 2, y + 4, w, h, (a, b) => (every(a, b, w, h) ? '+' : null));
  pill(x, y, w, h, () => edge);
  pill(x + 1, y + 1, w - 2, h - 3, (a, b) => (b < 0.12 ? top : b < 0.3 ? lit : b < 0.42 ? (every(a, b, w - 2, h - 3) ? lit : body) : b > 0.86 ? (every(a, b, w - 2, h - 3) ? edge : body) : body));
  const t = h - 6, tx = on ? x + w - t - 3 : x + 3;
  pill(tx + 1, y + 4, t, t, () => edge);
  pill(tx, y + 2, t, t, (a, b) => {
    const far = (a - 0.35) ** 2 + (b - 0.3) ** 2;
    return far > 0.42 ? 's' : far > 0.3 ? (every(a, b, t, t) ? 's' : 'w') : 'w';
  });
}

/** Each component's drawing, by its name. */
export const DRAWINGS: Record<string, readonly string[]> = {
  // Two switches: one off, behind, and one on.
  Switch: paint(64, 64, (pill) => {
    drawSwitch(pill, 2, 5, 40, 22, false);
    drawSwitch(pill, 10, 29, 52, 28, true);
  }),
};
