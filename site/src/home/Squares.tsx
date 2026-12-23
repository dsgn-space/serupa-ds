// The field of squares behind a picture. One grid fills the whole field: its columns and rows are chosen so that every
// square is whole, edge to edge, whatever the field's size, and each is drawn from one pixel line to the next.
import * as React from 'react';

/** About how wide a square is. */
const SIZE = 44;
/** A number from 0 to 1 that is always the same for a square, so the page draws the same field every time. */
const chance = (x: number, y: number, seed: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };

/** The columns and rows whose cells are nearest to square, at about SIZE. */
function grid(w: number, h: number): [number, number] {
  let best: [number, number] = [1, 1], least = Infinity;
  for (let cols = Math.max(1, Math.floor(w / (SIZE * 1.25))); cols <= Math.ceil(w / (SIZE * 0.8)); cols++) {
    const cell = w / cols;
    for (const rows of [Math.floor(h / cell), Math.ceil(h / cell)]) {
      if (rows < 1) continue;
      const miss = Math.abs(Math.log(cell / (h / rows))) * 6 + Math.abs(Math.log(cell / SIZE));
      if (miss < least) { least = miss; best = [cols, rows]; }
    }
  }
  return best;
}
/** What a square is, counted from a corner: they gather there and thin out away from it. null is an empty place. */
function toneOf(x: number, y: number, seed: number): string | null {
  const v = chance(x, y, seed);
  if (v > 0.78 - (x + y * 1.3) * 0.085) return null;
  return v < 0.16 ? 'site-squares__deep' : v < 0.4 ? 'site-squares__pale' : 'site-squares__plain';
}

/** Fills its parent, from two opposite corners or from the end's alone. A seed is an arrangement. */
export function Squares({ seed, from = 'both' }: { seed: number; from?: 'both' | 'end' }) {
  const ref = React.useRef<SVGSVGElement>(null);
  const [[w, h], setSize] = React.useState([0, 0]);
  React.useLayoutEffect(() => {
    const field = ref.current!.parentElement!;
    const read = () => setSize([field.clientWidth, field.clientHeight]);
    read();
    const seen = new ResizeObserver(read);
    seen.observe(field);
    return () => seen.disconnect();
  }, []);
  const squares: React.ReactNode[] = [];
  if (w && h) {
    const [cols, rows] = grid(w, h), left = (x: number) => Math.round(x * w / cols), top = (y: number) => Math.round(y * h / rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const tone = (from === 'both' && toneOf(x, y, seed)) || toneOf(cols - 1 - x, rows - 1 - y, seed + 3);
      if (tone) squares.push(<rect key={`${x}-${y}`} x={left(x)} y={top(y)} width={left(x + 1) - left(x)} height={top(y + 1) - top(y)} className={tone} />);
    }
  }
  return <svg ref={ref} className="site-squares" width={w} height={h} shapeRendering="crispEdges" aria-hidden="true">{squares}</svg>;
}
