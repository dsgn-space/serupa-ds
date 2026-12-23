// The field an illustration stands on: a bright color with larger squares in lighter and darker tones of it, gathered
// in two opposite corners. It fills its parent, which is positioned.
import * as React from 'react';

const SIZE = 44;
/** A color with some black or white in it: how much of the color stays, in percent. */
export const mixed = (color: string, keep: number, into: '#000' | '#fff') => `color-mix(in oklab, ${color} ${keep}%, ${into})`;
/** A number from 0 to 1 that is always the same for a square, so the field never changes between visits. */
const chance = (x: number, y: number, seed: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };

/** The columns and rows whose cells are nearest to square, at about SIZE, so that every square is whole to the edge. */
function cells(w: number, h: number): [columns: number, rows: number] {
  let best: [number, number] = [1, 1], least = Infinity;
  for (let c = Math.max(1, Math.floor(w / (SIZE * 1.25))); c <= Math.ceil(w / (SIZE * 0.8)); c++) {
    for (const r of [Math.floor((h * c) / w), Math.ceil((h * c) / w)]) {
      if (r < 1) continue;
      const miss = Math.abs(Math.log((w * r) / (c * h))) * 6 + Math.abs(Math.log(w / c / SIZE));
      if (miss < least) { least = miss; best = [c, r]; }
    }
  }
  return best;
}

export function Squares({ color, seed }: { color: string; seed: number }) {
  const ref = React.useRef<SVGSVGElement>(null);
  const [[w, h], setSize] = React.useState([0, 0]);
  React.useLayoutEffect(() => {
    const box = ref.current!.parentElement!;
    const read = () => setSize([box.clientWidth, box.clientHeight]);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  const squares: React.ReactNode[] = [];
  if (w && h) {
    const [columns, rows] = cells(w, h);
    const left = (x: number) => Math.round((x * w) / columns), top = (y: number) => Math.round((y * h) / rows);
    // Fewer squares the further from the corner.
    const tone = (x: number, y: number, s: number) => {
      const v = chance(x, y, s);
      return v > 0.78 - (x + y * 1.3) * 0.085 ? undefined : v < 0.16 ? mixed(color, 86, '#000') : mixed(color, v < 0.4 ? 62 : 82, '#fff');
    };
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const fill = tone(x, y, seed) ?? tone(columns - 1 - x, rows - 1 - y, seed + 3);
      if (fill) squares.push(<rect key={`${x} ${y}`} x={left(x)} y={top(y)} width={left(x + 1) - left(x)} height={top(y + 1) - top(y)} style={{ fill }} />);
    }
  }
  return <svg ref={ref} width={w} height={h} shapeRendering="crispEdges" aria-hidden="true" focusable="false" style={{ position: 'absolute', insetBlockStart: 0, insetInlineStart: 0 }}>{squares}</svg>;
}
