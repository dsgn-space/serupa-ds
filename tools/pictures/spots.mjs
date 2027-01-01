// The Illustration component's drawings, 80 by 60 dots. They follow the theme, so a dot holds a tone's name rather than
// a color: five tones of the accent (a0 ink to a4 highlight), paper, a floor shadow, and small touches of red, yellow
// and green that are the same in every theme. Illustration.css says what each tone is.
import { Picture, circle, rect } from './draw.mjs';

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
