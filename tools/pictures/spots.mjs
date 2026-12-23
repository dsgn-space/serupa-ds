// The Illustration component's drawings, 80 by 60 dots. They follow the theme, so a dot holds a tone's name rather than
// a color: five tones of the accent (a0 ink to a4 highlight), paper, a floor shadow, and small touches of red, yellow
// and green that are the same in every theme. Illustration.css says what each tone is.
import { Picture, circle, rect } from './draw.mjs';
import { SKIN, person } from './faces.mjs';

export const TONES = ['a0', 'a1', 'a2', 'a3', 'a4', 'paper', 'shadow', 'red', 'red-dark', 'yellow', 'yellow-dark', 'green', 'green-dark'];
const T = Object.fromEntries(TONES.map((t, i) => [t, [i, 0, 0]]));   // a stand-in color for each
const ACCENT = [T.a0, T.a1, T.a2, T.a3, T.a4], PAPER = [T.a0, T.a3, T.a4, T.paper, T.paper], DARK = [T.a0, T.a0, T.a1, T.a2, T.a2], YELLOW = [T['yellow-dark'], T['yellow-dark'], T.yellow, T.yellow, T.yellow];
const RED = [T['red-dark'], T['red-dark'], T.red, T.red, T.red];
const start = (d) => { const p = new Picture(80, 60); p.flat(d, T.shadow, { checker: true }); return p; };
/** Small squares in the air, each with a darker right and lower edge. */
const squares = (p, ...q) => { for (const [x, y, s, c, dark] of q) { p.flat(rect(x, y, s, s), T[c]); if (dark && s > 2) p.line(`M${x + s - 0.5} ${y + 0.5} V${y + s - 0.5} H${x + 0.5}`, T[dark]); } };

export const spots = {
  empty() {
    const p = start('M20 48 L40 54 L64 47 L73 51 L46 59.5 L26 54 Z');
    p.fill('M19 26 L40 19 L61 26 L40 33 Z', DARK, { base: 0.25, amp: 0.4, light: [0.7, 0] });
    p.fill('M19 26 L40 33 V54.6 L19 47.5 Z', ACCENT, { base: 0.72, amp: 0.55 }); p.fill('M61 26 L40 33 V54.6 L61 47.5 Z', ACCENT, { base: 0.36, amp: 0.55 });
    p.fill('M19 26 L40 19 L33 11 L12 18 Z', PAPER, { base: 0.5, amp: 0.75 }); p.fill('M61 26 L40 19 L47 11 L68 18 Z', [T.a0, T.a3, T.a3, T.a4, T.a4], { base: 0.5, amp: 0.7 });
    p.flat('M23 37 L31 39.7 V46 L23 43.3 Z', T.paper); p.line('M25 40.2 L29.6 41.7 M25 42.2 L28 43.2', T.a3);
    squares(p, [38, 1, 5, 'yellow', 'yellow-dark'], [25, 3, 4, 'a2', 'a0'], [52, 2, 4, 'red', 'red-dark'], [34, 9, 2, 'a3'], [47, 8, 2, 'yellow']);
    return p;
  },
  search() {
    const p = start('M14 51 H58 L70 55 H26 Z');
    const page = p.fill('M16 7 H42 L51 16 V52 H16 Z', PAPER, { base: 0.62, amp: 0.4 }); p.fill('M42 7 L51 16 H42 Z', ACCENT, { base: 0.8, amp: 0.3 });
    p.line('M21 14 H36', T.a2, { inside: page, width: 1.8 }); for (const y of [20, 25, 30, 35, 40, 45]) p.line(`M21 ${y}.5 H${y % 10 ? 34 : 29}`, T.a3, { inside: page });
    p.fill('M57 43 L69 55.5', DARK, { stroke: 6.4, base: 0.75, amp: 0.4 }); p.fill('M54.5 40.5 L58.5 44.5', YELLOW, { stroke: 5.4, base: 0.6 });
    p.fill(circle(45, 31, 15), ACCENT, { base: 0.55, amp: 0.7 }); const glass = p.fill(circle(45, 31, 11), PAPER, { base: 0.66, amp: 0.4 });
    p.line('M38 32 C38 27 41 24 45 24', T.paper, { width: 2, inside: glass }); p.line('M40 36 L50 26', T.a4, { width: 1.4, inside: glass, dash: 0 });
    p.line('M41 34.5 Q45 31.5 49 34.5', T.a1, { inside: glass, width: 1.1 }); p.set(T.a0, [41, 28], [41, 29], [48, 28], [48, 29]);
    squares(p, [62, 6, 5, 'yellow', 'yellow-dark'], [57, 14, 2, 'a3'], [70, 17, 4, 'a2', 'a0'], [6, 13, 4, 'red', 'red-dark'], [9, 24, 2, 'yellow']);
    return p;
  },
  error() {
    const p = start('M18 53 H62 L74 57 H30 Z');
    p.fill(rect(29, 44, 22, 5), DARK, { base: 0.6 }); p.fill('M20 48 H60 L63 55 H17 Z', PAPER, { base: 0.55, amp: 0.5 }); p.line('M23 51.5 H40', T.a3, { dash: 4 }); p.flat(rect(52, 50, 5, 2), T.red);
    p.fill(rect(15, 6, 50, 39, 4), PAPER, { base: 0.62, amp: 0.55 });
    const s = p.fill(rect(20, 11, 40, 27, 2), DARK, { base: 0.5, amp: 0.8 });
    p.line('M31 19 L35 23 M35 19 L31 23 M45 19 L49 23 M49 19 L45 23', T.paper, { width: 1.5, inside: s }); p.line('M34 32.5 Q40 27.5 46 32.5', T.paper, { width: 1.6, inside: s });
    p.set(T.a3, [22, 13], [23, 13], [24, 13], [22, 14], [22, 15]); p.flat(rect(20, 40, 8, 2), T.a3); p.flat(rect(57, 40, 3, 2), T.yellow);
    p.fill('M64 24 L77 47 H51 Z', YELLOW, { base: 0.6 }); p.line('M64 32 V39', T.a0, { width: 2.4 }); p.flat(rect(63, 41.5, 2.4, 2.4), T.a0);
    squares(p, [70, 8, 4, 'red', 'red-dark'], [68, 16, 2, 'a3'], [6, 14, 4, 'a2', 'a0'], [8, 25, 2, 'yellow'], [3, 32, 3, 'red']);
    return p;
  },
  offline() {
    const p = start('M10 53 H64 L74 57 H22 Z');
    const cloud = 'M22 34 C12 34 11 21 21 20 C21 9 36 4 42 12 C49 7 59 12 58 20 C68 20 69 34 59 34 Z', c = p.fill(cloud, PAPER, { base: 0.62, amp: 0.75, folds: [['M24 33 H58', 5, 2, -0.3]] });
    p.line('M26 23 Q27 15 34 14', T.paper, { width: 2, inside: c });
    p.set(T.a0, [32, 22], [32, 23], [47, 22], [47, 23], [37, 28], [38, 27], [39, 27], [40, 27], [41, 27], [42, 28]); p.set(T.red, [29, 26], [30, 26], [49, 26], [50, 26]);
    // A cable pulled apart, with sparks between its ends.
    p.fill('M2 47 C8 41 12 53 19 47', ACCENT, { stroke: 3, base: 0.55 }); p.fill('M61 47 C68 41 72 53 79 47', ACCENT, { stroke: 3, base: 0.55 });
    p.fill(rect(29, 43, 5, 2.4), YELLOW, { base: 0.5 }); p.fill(rect(29, 49, 5, 2.4), YELLOW, { base: 0.5 }); p.fill(rect(17, 41, 13, 13, 3), ACCENT, { base: 0.6, amp: 0.6 }); p.line('M21 44 V51', T.a4);
    p.fill(rect(49, 41, 13, 13, 3), ACCENT, { base: 0.45, amp: 0.6 }); p.flat(rect(49, 43.5, 3, 2), T.a0); p.flat(rect(49, 49.5, 3, 2), T.a0); p.line('M57 44 V51', T.a3);
    p.line('M41 38 L38.5 43 H42.5 L40 48', T.yellow, { width: 1.5 });
    squares(p, [68, 8, 4, 'yellow', 'yellow-dark'], [7, 10, 4, 'red', 'red-dark'], [72, 18, 2, 'a3'], [4, 21, 2, 'a2']);
    return p;
  },
  'no-access'() {
    const p = start('M18 52 H54 L70 57 H32 Z');
    const metal = [T.a0, T.a3, T.a4, T.paper, T.paper]; p.fill('M27 30 V19 C27 5 51 5 51 19 V30', metal, { stroke: 6, base: 0.5, amp: 0.8 });
    const b = p.fill(rect(18, 25, 42, 30, 5), ACCENT, { base: 0.55, amp: 0.7 }); p.line('M23 30 H42', T.a4, { width: 1.8, inside: b }); p.line('M22 50.5 H56', T.a1, { inside: b });
    p.flat(circle(39, 36, 5) + 'M37 38 H41 L42.4 47.6 H35.6 Z', T.a0); p.flat(circle(39, 36, 5), T.a0);
    p.fill(circle(64, 39, 6.4), YELLOW, { base: 0.6 }); p.fill(circle(64, 39, 2.4), PAPER, { flat: 0.6, outline: T['yellow-dark'] }); p.fill('M62.4 45 H65.8 V58 H62.4 Z', YELLOW, { base: 0.6 }); p.fill(rect(65, 50, 4.4, 2.6), YELLOW, { base: 0.6 }); p.fill(rect(65, 54.6, 4.4, 2.6), YELLOW, { base: 0.6 });
    squares(p, [62, 9, 5, 'red', 'red-dark'], [69, 20, 3, 'a2'], [10, 12, 4, 'yellow', 'yellow-dark'], [14, 21, 2, 'a3'], [57, 18, 2, 'yellow']);
    return p;
  },
  success() {
    const p = start('M24 54 H56 L68 58 H36 Z');
    p.fill('M29 36 L23 57 L31 53.5 L35.5 59 L40 40 Z', RED, { base: 0.6 }); p.fill('M51 36 L57 57 L49 53.5 L44.5 59 L40 40 Z', RED, { base: 0.4 });
    let star = ''; for (let i = 0; i < 24; i++) { const r = i % 2 ? 19.6 : 23, a = i / 24 * Math.PI * 2; star += `${i ? 'L' : 'M'}${(40 + r * Math.sin(a)).toFixed(1)} ${(26 - r * Math.cos(a)).toFixed(1)} `; }
    p.fill(star + 'Z', YELLOW, { base: 0.6 }); p.fill(circle(40, 26, 16.5), ACCENT, { base: 0.55, amp: 0.8 }); p.line('M29 21 C31 16 35 14 39 13.5', T.a4, { width: 1.6 });
    p.line('M31 27 L37.5 33.5 L49 20.5', T.a0, { width: 7 }); p.line('M31 27 L37.5 33.5 L49 20.5', T.paper, { width: 4.4 });
    squares(p, [7, 9, 5, 'green', 'green-dark'], [14, 22, 2, 'yellow'], [68, 7, 4, 'red', 'red-dark'], [71, 23, 4, 'a2', 'a0'], [65, 16, 2, 'a3'], [6, 32, 3, 'a2'], [66, 36, 3, 'yellow'], [13, 41, 2, 'red'], [16, 4, 2, 'a3'], [74, 38, 2, 'green']);
    return p;
  },
};

/** A puzzle piece, s dots a side: each side is flat, or has a tab (1) or the hole for one (-1). */
function piece(x, y, s, { top = 0, right = 0, bottom = 0, left = 0 }) {
  const m = s / 2, k = 3.2, n = 5.4;   // half the tab's neck, and how far it reaches
  const side = (dx, dy, ox, oy, at, v) => {   // along (dx, dy) from a corner, a tab out toward (ox, oy)
    const P = (u, o) => `${(at[0] + dx * u + ox * o * v).toFixed(2)} ${(at[1] + dy * u + oy * o * v).toFixed(2)}`;
    return v ? `L${P(m - k * 0.7, 0)} C${P(m - k * 2, n)} ${P(m - k, n * 1.35)} ${P(m, n * 1.1)} C${P(m + k, n * 1.35)} ${P(m + k * 2, n)} ${P(m + k * 0.7, 0)} L${P(s, 0)}` : `L${P(s, 0)}`;
  };
  return `M${x} ${y} ${side(1, 0, 0, -1, [x, y], top)} ${side(0, 1, 1, 0, [x + s, y], right)} ${side(-1, 0, 0, 1, [x + s, y + s], bottom)} ${side(0, -1, -1, 0, [x, y + s], left)} Z`;
}
/** The people of the Inclusion drawing: two behind, three in front. Their skin and hair keep their own colors. */
export function crowd() {
  const p = new Picture(80, 60);
  const put = (x, y, look) => person(null, look).dots.forEach((c, n) => { if (c) p.set(c, [x + (n % 32), y + Math.floor(n / 32)]); });
  put(12, 4, { skin: SKIN.tan, hair: ['#8b5cf6', '#5b21b6'], kind: 'scarf', top: 'violet' });
  put(36, 4, { skin: SKIN.light, hair: ['#d4d4d8', '#a1a1aa'], kind: 'short', top: 'yellow', glasses: '#1e40af' });
  put(0, 25, { skin: SKIN.brown, hair: ['#27272a', '#09090b'], kind: 'short', top: 'yellow' });
  put(48, 25, { skin: SKIN.light, hair: ['#c2662d', '#7c3516'], kind: 'long', top: 'green' });
  put(24, 25, { skin: SKIN.deep, hair: ['#3b1f14', '#1c0f0a'], kind: 'curly', top: 'red' });
  return p;
}

/** One for each design principle (docs/foundations/DesignPrinciples.mdx), in the same tones. */
export const principles = {
  // An arrow in the middle of a target: one goal, and everything points at it.
  purpose() {
    const p = start('M20 53 H56 L70 57 H34 Z');
    p.fill('M27 44 L20 58 M49 44 L56 58', DARK, { stroke: 4, base: 0.6 });
    p.fill(circle(38, 29, 23), ACCENT, { base: 0.55, amp: 0.7 }); p.fill(circle(38, 29, 17), PAPER, { base: 0.62, amp: 0.45 });
    p.fill(circle(38, 29, 11.4), ACCENT, { base: 0.55, amp: 0.7 }); p.fill(circle(38, 29, 5.6), YELLOW, { base: 0.6 });
    p.line('M38 29 L62 11', T.a0, { width: 4 }); p.line('M38.5 28.6 L61 11.7', T.a4, { width: 1.6 });
    p.fill('M58 14 L60 5 L68 1 L67 8 L74 9 L68 15 Z', RED, { base: 0.6 });
    return p;
  },
  // Puzzle pieces: the last one goes where its shape says it does.
  familiarity() {
    const p = start('M10 53 H52 L64 58 H20 Z');
    // Red reads against its neighbors in every brand, so the loose piece is yellow and the ones in place are the accent.
    p.fill(piece(9, 34, 21, { top: -1, right: 1 }), ACCENT, { base: 0.5, amp: 0.7 });
    p.fill(piece(30, 34, 21, { top: -1, left: -1 }), RED, { base: 0.62 });
    p.fill(piece(9, 13, 21, { right: 1, bottom: 1 }), ACCENT, { base: 0.68, amp: 0.7 });
    p.flat(piece(41, 9, 21, { left: -1, bottom: 1 }), T.shadow, { checker: true });
    p.fill(piece(39, 4, 21, { left: -1, bottom: 1 }), YELLOW, { base: 0.62 }); p.line('M43 7.5 H56', T.paper, { width: 1.4 }); p.line('M13 16.5 H25', T.paper, { width: 1.4 });
    return p;
  },
  // Five different people, side by side (crowd() draws them on top, in their own colors).
  inclusion() {
    return start('M8 56 H70 L76 59.5 H14 Z');
  },
  // A picture made one dot at a time, with a pencil at the last one.
  craft() {
    const p = start('M12 53 H56 L70 57 H24 Z');
    const page = p.fill(rect(10, 9, 45, 45, 2), PAPER, { base: 0.66, amp: 0.35 });
    for (let i = 15; i < 55; i += 5) p.line(`M${i} 10 V53 M11 ${i - 1}.5 H54`, T.a4, { inside: page });
    ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'].forEach((row, y) => [...row].forEach((c, x) => {
      if (c === 'X' && !(x === 5 && y === 3)) { const l = 16 + x * 5 - 1, t = 15 + y * 5 - 0; p.flat(rect(l, t, 5, 5), T.red); p.line(`M${l + 4.5} ${t} V${t + 4.5} H${l}`, T['red-dark']); if (x === 1 && y === 0) p.flat(rect(l + 1, t + 1, 2, 2), T.paper); }
    }));
    p.fill('M43 33 L45.5 24 L66 3.5 L73 10.5 L52.5 31 Z', YELLOW, { base: 0.6 }); p.fill('M43 33 L45.5 24 L52.5 31 Z', PAPER, { base: 0.6 }); p.flat('M42.6 33.4 L44 28.6 L47.4 32 Z', T.a0);
    p.fill('M62 7.5 L66 3.5 L73 10.5 L69 14.5 Z', ACCENT, { base: 0.6 }); p.line('M49 24.5 L63 10.5', T.paper, { width: 1.2 });
    return p;
  },
};

/** A drawing as text, for src/internal/dots.tsx: a letter for each tone (its place in TONES) and how many dots of it
 *  ("c12"), a dot for an empty stretch (".5"), two letters for a checkerboard of both ("cD8", the second a capital or
 *  "_" for empty), and a slash between rows. */
export function text(p) {
  const L = (c) => (c ? String.fromCharCode(97 + c[0]) : '.'), rows = [];
  for (let y = 0; y < p.h; y++) {
    const row = Array.from({ length: p.w }, (_, x) => L(p.dots[y * p.w + x]));
    const mixed = (x) => { let n = x + 1; if (row[n] !== undefined && row[n] !== row[x]) while (n < p.w && row[n] === row[x + (n - x) % 2]) n++; return n - x; };
    let out = '';
    for (let x = 0; x < p.w;) {
      const m = mixed(x);
      if (m >= 4) { out += row[x] + (row[x + 1] === '.' ? '_' : row[x + 1].toUpperCase()) + m; x += m; continue; }
      let n = x + 1; while (n < p.w && row[n] === row[x] && mixed(n) < 4) n++;
      out += row[x] + (n - x > 1 ? n - x : ''); x = n;
    }
    rows.push(out.replace(/\.\d*$/, ''));
  }
  return rows.join('/').replace(/\/+$/, '');
}

/** A drawing in its own colors as text: at most 26 of them (the closest pairs are merged), then its rows. */
export function ownColors(p) {
  const seen = new Map(); for (const c of p.dots) if (c) seen.set(c.join(), (seen.get(c.join()) ?? 0) + 1);
  const list = [...seen].map(([k, n]) => ({ rgb: k.split(',').map(Number), n, was: [k] }));
  while (list.length > 26) {
    let best = [Infinity, 0, 1];
    list.forEach((a, i) => list.forEach((b, j) => { if (j > i) { const d = Math.hypot(...a.rgb.map((v, k) => v - b.rgb[k])); if (d < best[0]) best = [d, i, j]; } }));
    const [, i, j] = best, [keep, drop] = list[i].n >= list[j].n ? [i, j] : [j, i];
    list[keep].was.push(...list[drop].was); list[keep].n += list[drop].n; list.splice(drop, 1);
  }
  const at = new Map(list.flatMap((c, i) => c.was.map((k) => [k, i])));
  const q = new Picture(p.w, p.h); q.dots = p.dots.map((c) => (c ? [at.get(c.join()), 0, 0] : c));
  return { colors: list.map((c) => '#' + c.rgb.map((v) => v.toString(16).padStart(2, '0')).join('')), rows: text(q) };
}
