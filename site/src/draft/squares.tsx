// Throwaway: the field of squares behind a picture. One grid fills the whole field: its columns and rows are chosen so
// that every square is whole, edge to edge, whatever the field's size, and each is drawn from one pixel line to the next.
import * as React from 'react';

const SIZE = 44, hash = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
/** The columns and rows that make the cells nearest to square, at about SIZE. */
function grid(w: number, h: number): [number, number] {
  let best: [number, number] = [1, 1], off = Infinity;
  for (let c = Math.max(1, Math.floor(w / (SIZE * 1.25))); c <= Math.ceil(w / (SIZE * 0.8)); c++) for (const r of [Math.floor(h / (w / c)), Math.ceil(h / (w / c))]) { if (r < 1) continue; const cw = w / c, ch = h / r, miss = Math.abs(Math.log(cw / ch)) * 6 + Math.abs(Math.log(cw / SIZE)); if (miss < off) { off = miss; best = [c, r]; } }
  return best;
}
export function Squares({ seed, from = 'both' }: { seed: number; from?: 'both' | 'end' }) {
  const ref = React.useRef<SVGSVGElement>(null), [[w, h], setSize] = React.useState([0, 0]);
  React.useLayoutEffect(() => { const el = ref.current!, read = () => { const p = el.parentElement!; setSize([p.clientWidth, p.clientHeight]); }; read(); const o = new ResizeObserver(read); o.observe(el.parentElement!); return () => o.disconnect(); }, []);
  const cells: React.ReactNode[] = [];
  if (w && h) {
    const [cols, rows] = grid(w, h), X = (x: number) => Math.round(x * w / cols), Y = (y: number) => Math.round(y * h / rows);
    // Gathered in two opposite corners, and thinning out between them.
    const tone = (x: number, y: number, s: number) => { const v = hash(x, y, s); return v > 0.78 - (x + y * 1.3) * 0.085 ? null : v < 0.16 ? 'di-sq--deep' : v < 0.4 ? 'di-sq--pale' : 'di-sq'; };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const t = (from === 'both' && tone(x, y, seed)) || tone(cols - 1 - x, rows - 1 - y, seed + 3); if (t) cells.push(<rect key={x + '-' + y} x={X(x)} y={Y(y)} width={X(x + 1) - X(x)} height={Y(y + 1) - Y(y)} className={t} />); }
  }
  return <svg ref={ref} className="dj-squares" width={w} height={h} shapeRendering="crispEdges" aria-hidden="true">{cells}</svg>;
}
