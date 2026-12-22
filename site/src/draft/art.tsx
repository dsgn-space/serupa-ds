// Throwaway drafts of the front page. Pictures drawn in square dots, as the mark is.
import * as React from 'react';
const G: Record<string, string[]> = {
  switch: ['...##########...','.##############.','#########++++###','########++++++##','########++++++##','########++++++##','########++++++##','#########++++###','.##############.','...##########...'],
  calendar: ['..##......##..','..##......##..','##############','##############','##############','+............+','+.++.++.++.+.+','+.++.++.++...+','+............+','+.++.##.++...+','+.++.##.++...+','+............+','++++++++++++++'],
  chart: ['...........##.','...........##.','...........##.','.......++..##.','.......++..##.','...##..++..##.','...##..++..##.','...##..++..##.','++.##..++..##.','++.##..++..##.','++.##..++..##.','..............','##############'],
  chat: ['.############.','##############','##############','##+++++++++###','##############','##++++++######','##############','.############.','...###........','...##.........','...#..........'],
  search: ['...######....','..########...','.###....###..','###......###.','##...++...##.','##..+.....##.','##..+.....##.','###......###.','.###....###..','..#########..','...#######+++','.........++++','..........+++','...........+.'],
  heart: ['..###....###..','.#####..#####.','##############','##++##########','##++##########','##############','.############.','..##########..','...########...','....######....','.....####.....','......##......'],
  button: ['.############..','##############.','##############.','###++++++#####.','##############.','########.#####.','.#######+.###..','........++.....','........+++....','........++++...','........+++++..','........++++++.','........+++....','........+.++...','...........+...'],
  check: ['############..','############..','##........##+.','##........+++.','##.......+++..','##.+....+++...','##.++..+++##..','##.+++++..##..','##..+++...##..','##...+....##..','############..','############..'],
  slider: ['....####......','....####......','####++++++++++','####++++++++++','....####......','....####......','..............','.........####.','.........####.','#########++++.','#########++++.','.........####.','.........####.'],
  person: ['....######....','...########...','...########...','...########...','...########...','....######....','.....++++.....','..++++++++++..','.++++++++++++.','++++++++++++++','++++++++++++++','++++++++++++++'],
  bell: ['......##......','....######....','...########...','..##########..','..##########..','..##########..','..##########..','.############.','##############','##############','.....++++.....','......++......'],
  window: ['##############','#+#+#+########','##############','+....+.......+','+.++.+.#####.+','+....+.#####.+','+.++.+.......+','+....+.++.++.+','+.++.+.++.++.+','+....+.......+','++++++++++++++'],
  type: ['######........','######........','##..##........','..##..........','..##...++++++.','..##...++++++.','..##...+.++.+.','..##.....++...','..##.....++...','..##.....++...','.####....++...','.####...++++..'],
  star: ['......##......','......##......','.....####.....','.....####.....','##############','.############.','..####++####..','...###++###...','...########...','..####..####..','..###....###..','.##........##.'],
};
const N = 16;
type Fn = (x: number, y: number) => string;
const wrap = (v: number) => ((v % N) + N) % N;
const B: Record<string, Fn> = {
  kawung: (x, y) => { const dx = (x % 16) - 7.5, dy = (y % 16) - 7.5; const a = Math.abs(dx) - 4, b = Math.abs(dy) - 4; const s = Math.sign(dx) * Math.sign(dy) > 0 ? 1 : 1; const u = (a + b) / 1.414, v = s * (a - b) / 1.414; const e = (u / 5) ** 2 + (v / 2.7) ** 2; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return '+'; return e < 0.13 ? '+' : e < 1 ? '#' : ''; },
  parang: (x, y) => { const d = wrap(x + y) % 8, t = wrap(x - y) % 8; if (d === 7) return '+'; if (d < 5) return (t < 2 && d > 1 && d < 4) ? '+' : (t >= 4 && t < 6 && (d === 0 || d === 4)) ? '' : '#'; return ''; },
  ceplok: (x, y) => { const dx = Math.abs(x - 7.5), dy = Math.abs(y - 7.5), m = dx + dy; if (m < 3) return '+'; if (m >= 5 && m < 8) return '#'; if (m > 12) return '#'; if (m > 10 && m < 12) return '+'; return ''; },
  truntum: (x, y) => { const p = (cx: number, cy: number) => { const dx = Math.abs(wrap(x - cx + 8) - 8), dy = Math.abs(wrap(y - cy + 8) - 8); return dx + dy < 1 ? '+' : (dx === 0 || dy === 0) && dx + dy < 4 ? '#' : dx === dy && dx < 3 ? '#' : ''; }; return p(4, 4) || p(12, 12); },
  weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? '#' : (x % 4 === 0 && y % 4 === 0 ? '+' : ''),
};
const GLYPH_NAMES = Object.keys(G);
const cache = new Map<string, [string, string]>();
function paths(name: string): [string, string] {
  const had = cache.get(name); if (had) return had;
  let a = '', b = '';
  const dot = (x: number, y: number) => `M${x} ${y}h.8v.8h-.8z`;
  const put = (c: string | undefined, x: number, y: number) => { if (c === '#') a += dot(x, y); else if (c === '+') b += dot(x, y); };
  if (B[name]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) put(B[name]!(x, y), x, y);
  else { const r = G[name]!, w = Math.max(...r.map((l) => l.length)), ox = Math.floor((N - w) / 2), oy = Math.floor((N - r.length) / 2); r.forEach((l, y) => [...l].forEach((c, x) => put(c, x + ox, y + oy))); }
  const out: [string, string] = [a, b]; cache.set(name, out); return out;
}
export const Dots = ({ name, crop, className, style }: { name: string; crop?: boolean; className?: string; style?: React.CSSProperties }) => {
  const [a, b] = paths(name); const h = G[name]?.length ?? N, w = G[name] ? Math.max(...G[name]!.map((l) => l.length)) : N;
  return <svg aria-hidden="true" className={'dots ' + (className ?? '')} style={style} viewBox={crop ? `${Math.floor((N - w) / 2)} ${Math.floor((N - h) / 2)} ${w - .2} ${h - .2}` : `-.1 -.1 ${N} ${N}`}><path d={a} /><path className="dots__q" d={b} /></svg>;
};
export { GLYPH_NAMES };
const TONES = ['a', 'b', 'c', 'd'];
/** The cloth: patches of batik and patches of interface, in the brand's color at four strengths. */
export function Cloth({ n, order, className }: { n: number; order?: string[]; className?: string }) {
  const list = order ?? ['kawung', 'switch', 'parang', 'calendar', 'ceplok', 'chart', 'truntum', 'chat', 'kawung', 'search', 'parang', 'heart', 'weave', 'person', 'ceplok', 'slider', 'truntum', 'bell', 'kawung', 'check', 'parang', 'person', 'ceplok', 'window', 'truntum', 'star', 'weave', 'type'];
  return <div className={'cloth ' + (className ?? '')} aria-hidden="true">{Array.from({ length: n }, (_, i) => <span key={i} data-t={TONES[(i * 7 + (i >> 2) * 3) % 4]}><Dots name={list[i % list.length]!} /></span>)}</div>;
}
