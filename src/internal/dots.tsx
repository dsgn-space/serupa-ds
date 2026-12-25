import * as React from 'react';

/** The tones a drawing is made of, in the order of their letters (tools/pictures/spots.mjs): the accent's five, paper,
 *  the floor's shadow, and three bright touches, each with a darker edge. Illustration.css gives each its color. */
const TONES = ['ink', 'deep', 'main', 'soft', 'light', 'paper', 'shadow', 'red', 'red-edge', 'yellow', 'yellow-edge', 'green', 'green-edge'];

/** Each tone's solid and dashed lines, worked out once for each drawing: the same picture on a page, or the page
 *  drawn again, reads its rows only the first time. */
// module state: keyed by the drawing's own rows, which are the same for every request, so nothing one request draws
// differs from another's.
const seen = new Map<string, readonly [string[], string[]]>();
function lines(rows: string) {
  let got = seen.get(rows);
  if (got) return got;
  const solid: string[] = [], dashed: string[] = [];
  rows.split('/').forEach((row, y) => {
    let x = 0;
    for (const [, a, b, count] of row.matchAll(/([a-z.])([A-Z_]?)(\d*)/g)) {
      const n = Number(count || 1), one = a!.charCodeAt(0) - 97, two = b ? b.charCodeAt(0) - 65 : 0;
      if (a === '.') { if (b) dashed[two] = (dashed[two] ?? '') + `M${x + 1} ${y}h${n - 1}`; }
      else if (b === '_') dashed[one] = (dashed[one] ?? '') + `M${x} ${y}h${n}`;
      else {
        solid[one] = (solid[one] ?? '') + `M${x} ${y}h${n}`;
        if (b) dashed[two] = (dashed[two] ?? '') + `M${x + 1} ${y}h${n - 1}`;
      }
      x += n;
    }
  });
  got = [solid, dashed];
  seen.set(rows, got);
  return got;
}

/** A drawing's rows of dots (text() in tools/pictures/spots.mjs says how they are written) as one path for each tone.
 *  colors, when given, are what the letters stand for instead: a picture that keeps its own, as people do.
 *  A checkerboard is a row of the first tone under a dashed row of the second, so it takes one line, not a dot each. */
export const Dots = /* @__PURE__ */ React.memo(function Dots({ rows, colors }: { rows: string; colors?: readonly string[] | undefined }) {
  const [solid, dashed] = lines(rows);
  const path = (dash?: string) => (d: string, i: number) => <path key={i} className={colors ? undefined : 'srp-illustration__' + TONES[i]} stroke={colors?.[i]} d={d} strokeDasharray={dash} />;
  // Half a dot down: a line is drawn around its middle.
  return <g transform="translate(0 .5)">{solid.map(path())}<g>{dashed.map(path('1'))}</g></g>;
}, (a, b) => a.rows === b.rows && String(a.colors) === String(b.colors));
