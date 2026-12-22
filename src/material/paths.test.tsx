import { describe, expect, test } from 'vitest';
import * as builtin from './builtin';
import * as filled from './icons';
import * as outlined from './outlined';
import type { IconData } from './types';

// Every path is relative (m, l, h, v, q, t, z) on the 960 grid, as tools/icons/material.py writes it. A quadratic
// whose control point is the previous quadratic's mirrored through the current point is the same curve as a smooth
// quadratic (t) with only its end point: writing the control point again only makes the icon set bigger.
const ARGS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, q: 4, t: 2, z: 0 };
function repeatedControls(d: string): number {
  const tokens = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)/gi) || [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, qc: [number, number] | null = null, count = 0;
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i]!)) cmd = tokens[i++]!;
    if (cmd !== cmd.toLowerCase()) throw new Error(`absolute command ${cmd} in ${d.slice(0, 40)}`);
    const a = tokens.slice(i, i + ARGS[cmd]!).map(Number);
    i += ARGS[cmd]!;
    if (cmd === 'q') {
      const cx = x + a[0]!, cy = y + a[1]!;
      if (qc && cx === 2 * x - qc[0] && cy === 2 * y - qc[1]) count++;
      qc = [cx, cy]; x += a[2]!; y += a[3]!;
    } else if (cmd === 't') {
      qc = qc ? [2 * x - qc[0], 2 * y - qc[1]] : [x, y]; x += a[0]!; y += a[1]!;
    } else {
      qc = null;
      if (cmd === 'm') { x += a[0]!; y += a[1]!; sx = x; sy = y; cmd = 'l'; }
      else if (cmd === 'l') { x += a[0]!; y += a[1]!; }
      else if (cmd === 'h') x += a[0]!;
      else if (cmd === 'v') y += a[0]!;
      else if (cmd === 'z') { x = sx; y = sy; }
    }
  }
  return count;
}
const icons = (set: object) => Object.values(set).filter((v): v is IconData => !!v && typeof v === 'object' && typeof (v as IconData).d === 'string');

describe('Material Symbol paths', () => {
  test('a quadratic that continues the curve before it smoothly is written as t, not with its control point again', () => {
    const repeated = (set: object) => icons(set).filter((i) => repeatedControls(i.d) > 0).map((i) => i.name);
    expect(icons(builtin).length).toBeGreaterThan(40);
    expect(icons(filled).length).toBeGreaterThan(3000);
    expect([repeated(builtin), repeated(filled).slice(0, 5), repeated(outlined).slice(0, 5)]).toEqual([[], [], []]);
  });

  test('a smooth quadratic draws the curve the full form does (the browser reads t as its mirrored control point)', () => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    document.body.append(svg);
    try {
      const path = (d: string) => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); svg.append(p); return p; };
      const smooth = path('m440-440q-17 0-28.5-11.5t-11.5-28.5 11.5-28.5'), full = path('m440-440q-17 0-28.5-11.5q-11.5-11.5-11.5-28.5q0-17 11.5-28.5');
      const at = (p: SVGPathElement) => [0, 0.25, 0.5, 0.75, 1].map((f) => { const q = p.getPointAtLength(p.getTotalLength() * f); return [Math.round(q.x * 100), Math.round(q.y * 100)]; });
      expect(at(smooth)).toEqual(at(full));
    } finally { svg.remove(); }
  });

  // Compares what is drawn, not the path data: an outline whose hole is filled by a contour of its own is different
  // data and the same picture.
  test('every outlined icon is drawn differently from its filled one, and the open ones have an open middle', () => {
    const S = 48, g = new OffscreenCanvas(S, S).getContext('2d', { willReadFrequently: true })!;
    const draw = (d: string) => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S);
      g.setTransform(S / 960, 0, 0, S / 960, 0, S);   // viewBox 0 -960 960 960
      g.fill(new Path2D(d));
      return g.getImageData(0, 0, S, S).data;
    };
    const ink = (d: string) => { const px = draw(d); let n = 0; for (let i = 3; i < px.length; i += 4) n += px[i]! / 255; return n; };
    const differs = (a: string, b: string) => { const p = draw(a), q = draw(b); let n = 0; for (let i = 3; i < p.length; i += 4) if (Math.abs(p[i]! - q[i]!) > 64) n++; return n; };
    const f = filled as unknown as Record<string, IconData>, o = outlined as unknown as Record<string, IconData>;
    const own = Object.keys(o).filter((k) => o[k] !== f[k]);
    expect(own.length).toBeGreaterThan(2000);
    // Five of the 2,304 pixels: less is the font's rounding, and such an icon is re-exported from the filled set.
    const same = own.filter((k) => differs(o[k]!.d, f[k]!.d) < 5);
    expect([same.length, same.slice(0, 5)]).toEqual([0, []]);
    const solid = ['Home', 'Favorite', 'Mail', 'Settings', 'Bookmark', 'Schedule', 'RadioButtonUnchecked'].filter((k) => ink(o[k]!.d) > ink(f[k]!.d) * 0.85);
    expect(solid).toEqual([]);
  });
});
