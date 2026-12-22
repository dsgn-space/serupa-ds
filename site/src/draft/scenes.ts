// Throwaway: the drawings for the boxes. Each is the thing its setting is about, drawn once for every choice, and a
// chameleon, who takes the color of whatever it sits on: "serupa" means alike.
import { GLOBES } from './globes';
import { OBJECTS } from './objects';
import { BAYER, chk, lit, paint, paper, shadow, solid, type Tone } from './pixel';

type Put = (x: number, y: number, t: Tone) => void;
const disc = (set: Put, cx: number, cy: number, r: number, t: Tone | ((x: number, y: number) => Tone)) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) set(x, y, typeof t === 'string' ? t : t(x, y)); };
const stroke = (set: Put, pts: Array<[number, number, number]>, t: Tone | ((x: number, y: number) => Tone)) => { for (let i = 1; i < pts.length; i++) { const [a, b, r] = pts[i - 1]!, [c, d, q] = pts[i]!, n = Math.ceil(Math.hypot(c - a, d - b) * 2) || 1; for (let k = 0; k <= n; k++) disc(set, a + (c - a) * k / n, b + (d - b) * k / n, r + (q - r) * k / n, t); } };

// Drawn small and shown at twice the size, the way a game draws its characters: few dots, three tones and a plain face.
const twice = (rows: string[]) => rows.flatMap((r) => { const w = [...r].map((c) => c + c).join(''); return [w, w]; });
type Ball = [x: number, y: number, rx: number, ry: number];
const inside = (x: number, y: number, [cx, cy, rx, ry]: Ball) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
/** A part of the body: its balls run together, edged in the dark tone, lit from the upper left. */
const part = (set: Put, balls: Ball[], tones: [Tone, Tone, Tone] = ['h', 'l', '#'], edge = true) => {
  const any = (x: number, y: number) => balls.some((b) => inside(x, y, b)), on = (x: number, y: number) => any(x, y) && [any(x + 1, y), any(x - 1, y), any(x, y + 1), any(x, y - 1)].filter(Boolean).length > 1;
  for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) { if (!on(x, y)) { if (edge && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) set(x, y, 'd'); continue; } const up = Math.min(...balls.filter((b) => inside(x, y, b)).map(([cx, cy, rx, ry]) => (x - cx) / rx + (y - cy) / ry)), low = Math.max(...balls.filter((b) => inside(x, y, b)).map(([cx, cy, rx, ry]) => (x - cx) / rx + (y - cy) / ry)); set(x, y, up < -0.78 && low < -0.2 ? tones[0] : up > 0.55 ? tones[2] : tones[1]); }
};
const line = (a: [number, number, number], b: [number, number, number]): Ball[] => Array.from({ length: 9 }, (_, i) => { const t = i / 8, r = a[2] + (b[2] - a[2]) * t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, r]; });
const dots = (set: Put, t: Tone, ...at: Array<[number, number]>) => { for (const [x, y] of at) set(x, y, t); };
const rowsAt = (set: Put, x: number, y: number, rows: string[]) => rows.forEach((r, b) => [...r].forEach((c, a) => { if (c !== '.') set(x + a, y + b, c as Tone); }));
/** Walking, seen from the side. */
const chameleon = twice(paint((_box, set) => {
  part(set, [[38, 15, 6, 6], [32, 16, 4, 4]]); dots(set, 'd', [38, 12], [39, 12], [40, 13], [41, 14], [41, 15], [41, 16], [40, 17], [39, 18], [38, 18], [37, 18], [36, 17], [36, 16], [36, 15], [37, 14], [38, 14], [39, 15], [38, 16]);
  for (const x of [28, 15]) { part(set, [...line([x, 18, 2.8], [x, 21, 2.6]), [x - 1, 22.6, 3.6, 1.6]], ['l', 'l', '#']); dots(set, 'w', [x - 4, 23], [x - 2, 23], [x, 23]); dots(set, 'd', [x - 3, 23], [x - 1, 23]); }
  part(set, [[23, 14, 11, 7.2]], ['h', 'l', 'l']); for (const [x, h] of [[18, 6], [23, 8], [28, 7]] as const) for (let y = 6; y < 7 + h; y++) for (let k = 0; k < (y > 4 + h ? 1 : y < 9 ? 3 : 2); k++) if (inside(x + k, y, [23, 14, 11, 7.2])) set(x + k + (y > 9 ? 1 : 0), y, '#');
  for (let x = 17; x < 28; x++) { set(x, 20, 's'); if (x > 18 && x < 26) set(x, 19, 's'); }
  part(set, [[9.5, 13, 8, 6.6], ...line([13, 9, 4], [16.5, 3.6, 1.6])]); for (let y = 16; y < 20; y++) for (let x = 3; x < 14; x++) if (inside(x, y, [9.5, 13, 8, 6.6]) && y > 16 + (x < 5 ? 1 : 0)) set(x, y, 's');
  rowsAt(set, 5, 8, ['..hhhh..', '.hddddh.', 'hdwwdddh', 'hdwwdddh', 'hdddddsh', '.hddddh.', '..hhhh..']); dots(set, 'd', [2, 15], [3, 16], [4, 16], [5, 16], [6, 15]);
}, 46, 26));
/** Saying hello: on two feet, one paw on its belly and the other waving. Three frames. */
const waver = (hand: -1 | 0 | 1) => twice(paint((_box, set) => {
  const n = hand > 0 ? 1 : 0, belly: Ball = [24.6, 30.5, 5.8, 7.4], trunk: Ball[] = [[22.5, 25, 6, 5], [22.5, 31, 8, 7.6]];
  // The tail, round behind and up into its curl.
  part(set, [...line([18, 36, 3.2], [10, 37.5, 2.6]), ...line([10, 37.5, 2.6], [4.5, 34, 2.3]), [6.5, 28, 5.3, 5.3]]);
  dots(set, 'd', [6, 25], [7, 25], [8, 26], [9, 27], [9, 28], [9, 29], [8, 30], [7, 31], [6, 31], [5, 30], [4, 29], [4, 28], [5, 27], [6, 27], [7, 28], [6, 29]); dots(set, '#', [2, 32], [3, 32], [3, 33], [6, 36], [7, 36], [7, 37], [7, 38], [11, 36], [12, 36], [12, 37], [12, 38]);
  // Feet with small white toes, then the body with its belly.
  for (const [x, y] of [[17, 39], [28, 40]] as const) { part(set, [[x, y - 3, 3.8, 3.6], [x + 1, y, 4.4, 1.9]]); dots(set, 'w', [x + 1, y + 1], [x + 3, y + 1], [x + 5, y]); dots(set, 'd', [x + 2, y + 1], [x + 4, y + 1]); }
  part(set, trunk); for (let y = 21; y < 40; y++) for (let x = 15; x < 33; x++) if (inside(x, y, belly) && trunk.some((b) => inside(x, y, b))) set(x, y, x > 28 || y > 35 ? 'h' : 's'); for (const y of [27, 31, 35]) for (let x = 22; x < 28; x++) set(x, y, 'h');
  // One paw on the belly.
  part(set, [...line([17, 25, 2], [17.5, 29, 1.9]), ...line([17.5, 29, 1.9], [21, 30, 1.7])]); dots(set, 'd', [22, 29], [22, 31]);
  // The other one waves.
  const [hx, hy] = hand < 0 ? [40, 20] as const : hand > 0 ? [38, 12] as const : [40, 16] as const; part(set, [...line([28, 25, 2.1], [33.5, 24.5, 1.9]), ...line([33.5, 24.5, 1.9], [hx, hy + 2, 1.6])]);
  const paw = ['l.l.l', 'ldldl', 'lllll', 'hlll#', '.ll#.'], at = (x: number, y: number) => (paw[y]?.[x] ?? '.') !== '.'; for (let y = -1; y < 6; y++) for (let x = -1; x < 6; x++) { if (at(x, y)) set(hx - 2 + x, hy - 3 + y, paw[y]![x] as Tone); else if (y < 4 && (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1))) set(hx - 2 + x, hy - 3 + y, 'd'); }
  // The head: a crest that rises to a point at the back, then a round face looking our way.
  part(set, [[22 + n, 14, 9.6, 7.4], ...line([19 + n, 9, 5.4], [16.5 + n, 3, 1.7]), [27.5 + n, 16, 5.8, 4.8]]);
  dots(set, '#', [18 + n, 4], [18 + n, 5], [19 + n, 6], [19 + n, 7], [14 + n, 11], [15 + n, 11], [14 + n, 12], [15 + n, 12], [16 + n, 12], [14 + n, 15], [15 + n, 15], [15 + n, 16], [16 + n, 16]);
  // The eyes stand on small cones, in a ring lighter than the face.
  rowsAt(set, 19 + n, 8, ['..hhhh..', '.hddddh.', 'hdwwdddh', 'hdwwdddh', 'hdddddsh', '.hddddh.', '..hhhh..']); rowsAt(set, 29 + n, 9, ['.hh', 'hdd', 'hwd', 'hwd', 'hdd', '.hh']);
  dots(set, 'd', [27 + n, 15], [30 + n, 15]); rowsAt(set, 23 + n, 17, ['d.......d', '.ddddddd.', '..d111d..', '...ddd...']);
}, 47, 43));

// What it says, in pixel letters (GNU Unifont), in an outlined bubble.
const HELLO: Record<string, string> = {
  en: '..................ddd.....ddd/dd...dd............dd......dd..............dd/dd...dd............dd......dd..............dd/dd...dd..ddddd.....dd......dd....ddddd.....dd/dd...dd.dd...dd....dd......dd...dd...dd....dd/ddddddd.dd...dd....dd......dd...dd...dd....dd/dd...dd.ddddddd....dd......dd...dd...dd....dd/dd...dd.dd.........dd......dd...dd...dd....dd/dd...dd.dd.........dd......dd...dd...dd/dd...dd.dd...dd....dd......dd...dd...dd....dd/dd...dd..ddddd...dddddd..dddddd..ddddd.....dd',
  id: '..................ddd/dd...dd............dd..............dd/dd...dd............dd..............dd/dd...dd..ddddd.....dd....ddddd.....dd/dd...dd.dd...dd....dd...dd...dd....dd/ddddddd......dd....dd...dd...dd....dd/dd...dd..dddddd....dd...dd...dd....dd/dd...dd.dd...dd....dd...dd...dd....dd/dd...dd.dd...dd....dd...dd...dd/dd...dd.dd..ddd....dd...dd...dd....dd/dd...dd..dddddd..dddddd..ddddd.....dd',
  ja: '....................d...............................d...........d.......d/..ddd...............d............d..................d...........d.......d..........d/.....dddd...........d............d...ddddd..........d..dd.......d.......d.........ddd/......d............d............d.......d.......ddddddd........d....dddddddd......ddd/.....d.............d............d..................d...........d........d.........ddd/...................d............d..................d...........d........d.........ddd/..................d.............d.................d............d........d..........d/..................d.dd..........d.................d..dddd......d........d..........d/.d................dd..d.........d................d.dd....d.....d........d..........d/d................d....d.........d....d...........dd.......d....d........d/d................d....d....d....d.d..d....................d....d.....dddd/.d..............d.....d...d......d....ddddd..............d.....d.d..d...ddd........d/..dddddddd......d......ddd.......d.....................dd.......d...d...d..d.......d/....................................................ddd.........d....ddd',
  ar: '................ddd/..............ddd/................ddd/......dd......ddd/dd....dd/dd....dd/dd....dd/dd....dd........dd......................dd/dd....dd.........dd..dddd........dd....dddd/dd....dd.........dd.....ddd.......dd..ddd.d/dd.....dddddddddddddddddddd.......ddddddddd/..................................dd/dd...............................dd/dd.............dd............dd.dd/..............................ddd',
};
const bubble = (word: string) => { const rows = HELLO[word]!.split('/'), w = Math.ceil((Math.max(...rows.map((r) => r.length)) + 20) / 2), h = 14; return paint((box, dot) => {
  const set = (x: number, y: number, t: Tone) => box(x * 2, y * 2, 2, 2, 0, solid(t));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.min(x, w - 1 - x), b = Math.min(y, h - 1 - y); if (a + b < 2) continue; set(x, y, a === 0 || b === 0 || a + b === 2 ? 'd' : 'w'); }
  const t = w - 21 > 4 ? w - 21 : 5; ['dwwwwd', 'dwwwd.', 'dwwd..', 'dwd...', 'dd....'].forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') set(t + x, h - 1 + y, c as Tone); }));
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'd') dot(x + 10, y + Math.round((h * 2 - rows.length) / 2), 'd'); }));
}, w * 2, (h + 4) * 2); };

// Roundness: two dice, cut square, eased or worn round.
const dice = (r: number) => paint((box, set) => {
  const die = (x: number, y: number, s: number, k: number, pips: Array<[number, number]>, face: Tone, side: Tone, dot: Tone) => { box(x + 5, y + 6, s, s, k, shadow); box(x + 3, y + 3, s, s, k, solid('d')); box(x + 2, y + 2, s, s, k, solid(side)); box(x, y, s, s, k, solid('d')); box(x + 1, y + 1, s - 2, s - 2, Math.max(0, k - 1), (a, b, i, j) => (face === 'w' ? paper(a, b, i, j) : a + b < 0.3 ? 'h' : face)); for (const [a, b] of pips) { const p = s > 32 ? 7 : 5; box(Math.round(x + a * s - p / 2), Math.round(y + b * s - p / 2), p, p, Math.min(p / 2, r / 4), solid(dot)); } };
  die(48, 7, 28, r * 0.72, [[0.5, 0.5], [0.25, 0.25], [0.75, 0.75]], '2', 'd', 'd'); die(12, 14, 42, r, [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]], 'w', 'l', '1'); void set;
}, 88, 66);

// Density: a bookcase, with room to spare or full.
const shelf = (full: boolean) => paint((box, set) => {
  box(8, 5, 84, 62, 1, shadow); box(4, 2, 84, 62, 1, solid('d')); box(5, 3, 82, 60, 0, solid('l')); box(5, 3, 82, 1, 0, solid('h'));
  const rows = full ? [6, 25, 44] : [7, 36]; const tall = full ? 16 : 24;
  const colors: Tone[] = ['1', '2', 'w', '3', '4', '#', 'h'];
  rows.forEach((y, r) => {
    box(8, y, 76, tall, 0, solid('d')); for (let x = 8; x < 84; x++) for (let k = 0; k < 3; k++) if (BAYER[(k & 3) * 4 + (x & 3)]! > 0.3 + k * 0.25) set(x, y + tall - 1 - k, '#');
    let x = 10, i = r * 3; const end = full ? 82 : [38, 32][r]!;
    while (x < end) { const w = full ? 3 + (i * 7) % 3 : 5 + (i * 5) % 3, h = tall - (full ? 2 : 4) - (i * 5) % (full ? 4 : 6); if (x + w > 83) break; const c = colors[i % colors.length]!; box(x, y + tall - h, w, h, 0, solid(c)); box(x, y + tall - h, 1, h, 0, solid(c === 'w' ? 's' : 'h')); box(x, y + tall - h + 3, w, 1, 0, solid('d')); box(x, y + tall - 4, w, 1, 0, solid('d')); x += w + 1; i++; }
    if (!full && r === 0) { box(60, y + 15, 14, 9, 2, solid('1')); box(59, y + 13, 16, 4, 1, solid('h')); for (const [a, b, q] of [[-6, -9, 0], [0, -12, 0], [6, -8, 0], [-3, -5, 0], [4, -4, 0]] as const) stroke(set, [[67, y + 12, 1], [67 + a, y + 13 + b, 2 + q]], '3'); }
    if (!full && r === 1) { disc(set, 68, y + 14, 8, (a, b) => (a + b < 68 + y + 9 ? 'h' : '2')); box(63, y + 22, 11, 2, 0, solid('w')); }
  });
}, 96, 70);

// Contrast: an eye chart that is faint, or clear, and the glasses for it.
const LETTERS: Record<string, string[]> = { E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'], P: ['###', '#.#', '###', '#..', '#..'], T: ['###', '.#.', '.#.', '.#.', '.#.'], O: ['###', '#.#', '#.#', '#.#', '###'], Z: ['###', '..#', '.#.', '#..', '###'] };
const chart = (strong: boolean) => paint((box, set) => {
  box(19, 5, 54, 62, 1, shadow); box(15, 2, 54, 62, 1, solid('d')); box(16, 3, 52, 60, 0, strong ? solid('w') : paper); box(12, 1, 60, 4, 2, solid('d')); box(13, 2, 58, 2, 1, solid('h'));
  const write = (word: string, y: number, k: number, gap: number) => { const w = word.length * 3 * k + (word.length - 1) * gap; let x = Math.round(42 - w / 2); for (const c of word) { LETTERS[c]!.forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') box(x + i * k, y + j * k, k, k, 0, solid(strong ? 'd' : 'h')); })); x += 3 * k + gap; } };
  write('E', 9, 3, 4); write('FP', 27, 2, 5); write('TOZ', 40, 1, 5);
  // The glasses, folded open at the foot of the chart.
  for (const x of [26, 50]) { disc(set, x + 4, 58, 10, 'd'); disc(set, x + 4, 58, 7.6, (a, b) => (a - b > x - 54 && a - b < x - 50 ? 'w' : strong ? 's' : 'h')); } stroke(set, [[39, 56, 0.8], [42, 54, 0.8], [45, 56, 0.8]], 'd'); stroke(set, [[20, 56, 1], [12, 52, 1]], 'd'); stroke(set, [[64, 56, 1], [73, 52, 1]], 'd');
}, 86, 70);

// Icons: a rubber stamp and the heart it left, inked solid or in outline.
const HEART = ['.###...###.', '#####.#####', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'];
const stamp = (outline: boolean) => paint((box, set) => {
  box(7, 25, 46, 38, 2, shadow); box(4, 22, 46, 38, 2, solid('d')); box(5, 23, 44, 36, 1, paper);
  const on = (x: number, y: number) => HEART[y >> 1]?.[x >> 1] === '#'; for (let y = 0; y < 20; y++) for (let x = 0; x < 22; x++) if (on(x, y) && !(outline && [[-3, 0], [3, 0], [0, -3], [0, 3], [2, 2], [-2, 2]].every(([a, b]) => x + a! >= 0 && y + b! >= 0 && on(x + a!, y + b!)))) set(16 + x, 31 + y, '1');
  box(50, 51, 38, 12, 2, shadow); box(48, 40, 38, 18, 3, solid('d')); box(49, 41, 36, 12, 2, lit); box(49, 54, 36, 3, 0, solid('1')); box(60, 22, 14, 20, 3, solid('d')); box(61, 23, 12, 18, 2, solid('2')); box(61, 23, 3, 18, 1, solid('w')); disc(set, 66.5, 15, 11, 'd'); disc(set, 66.5, 15, 10, (x, y) => (x + y < 74 ? 'w' : x + y < 80 && chk(x, y) ? 'w' : x + y > 92 ? '1' : '2'));
}, 92, 66);

// Localization: a globe on its stand, turned to where the language is spoken.
const globe = (map: string) => paint((box, set) => {
  box(28, 80, 38, 6, 3, shadow); box(24, 77, 38, 7, 3, solid('d')); box(25, 78, 36, 3, 1.5, solid('2')); box(40, 68, 6, 11, 0, solid('d')); box(41, 68, 4, 10, 0, solid('2'));
  for (const [r, t] of [[1.9, 'd'], [0.8, '2']] as const) for (let i = 0; i <= 120; i++) { const a = -1.25 + i / 120 * 3.3; disc(set, 43 + Math.cos(a) * 36.5, 37 + Math.sin(a) * 35.5, r, t); }
  disc(set, 43, 37, 32.4, 'd');
  map.split('/').forEach((runs, y) => { let x = 0; for (const [, n, c] of runs.matchAll(/(\d+)(.)/g)) for (let k = 0; k < Number(n); k++, x++) { if (c === '.') continue; const q = (x - 31 + y - 31) / 62; set(12 + x, 6 + y, c === 'x' ? '1' : c === 'l' ? '3' : q < -0.5 ? 'w' : q < -0.38 ? (chk(x, y) ? 'w' : 'h') : q < 0.05 ? 'h' : q < 0.17 ? (chk(x, y) ? 'h' : 'l') : q < 0.42 ? 'l' : '#'); } });
}, 84, 88);

// Light and dark: the same window by day and by night.
const pane = (night: boolean) => paint((box, set) => {
  box(18, 6, 66, 62, 1, shadow); box(14, 2, 66, 62, 1, solid('d')); box(15, 3, 64, 60, 0, paper); box(19, 7, 56, 52, 0, solid('d'));
  const sky: Array<Tone> = night ? ['d', 'd', '#', '#'] : ['l', 'h', 'h', 's'];
  for (let y = 0; y < 50; y++) for (let x = 0; x < 54; x++) { const v = y / 50 * 3, k = Math.floor(v); set(20 + x, 8 + y, sky[v - k > BAYER[(y & 3) * 4 + (x & 3)]! ? k + 1 : k]!); }
  if (night) { for (const [x, y] of [[26, 14], [34, 24], [30, 35], [44, 12], [40, 33], [52, 31], [69, 14], [66, 34]] as const) { set(x, y, 'w'); } for (const [x, y] of [[38, 17], [70, 27]] as const) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) set(x + a, y + b, 'w'); for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 66 && (x - 4) ** 2 + (y + 3) ** 2 > 46) set(59 + x, 21 + y, x + y < -5 ? 'w' : '2'); }
  else { disc(set, 59, 21, 8, (x, y) => (x + y < 75 ? 'w' : '2')); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const r of [11, 12, 13]) set(Math.round(59 + Math.cos(a) * r), Math.round(21 + Math.sin(a) * r), '2'); } for (const [x, y] of [[25, 18], [40, 31]] as const) { box(x, y, 14, 4, 2, solid('w')); box(x + 3, y - 3, 7, 6, 3, solid('w')); } }
  // Two hills, and a house with its light on at night.
  for (let x = 0; x < 54; x++) { const far = 40 + Math.round(5 * Math.sin(x * 0.09 + 2.2)), near = 45 + Math.round(3 * Math.sin(x * 0.12)); for (let y = far; y < 50; y++) set(20 + x, 8 + y, y < near ? (night ? 'd' : y === far ? '2' : '3') : night ? (chk(x, y) ? 'd' : '3') : chk(x, y) && y > near + 1 ? 'd' : '3'); }
  box(28, 43, 11, 9, 0, solid('d')); box(29, 44, 9, 8, 0, solid(night ? 'l' : 'w')); for (let i = 0; i < 6; i++) box(27 + i, 43 - i, 13 - i * 2, 1, 0, solid('1')); box(32, 46, 3, 4, 0, solid(night ? '2' : 'd'));
  // The bars of the window, its curtains and the sill with a plant.
  box(45, 7, 5, 52, 0, solid('d')); box(46, 7, 3, 52, 0, solid('w')); box(19, 33, 56, 4, 0, solid('d')); box(19, 34, 56, 2, 0, solid('w'));
  for (const side of [0, 1]) for (let y = 0; y < 55; y++) { const w = Math.round(15 - 9 * Math.sin(Math.min(1, y / 40) * Math.PI / 2) + (y > 42 ? (y - 42) * 0.35 : 0)); for (let x = 0; x <= w; x++) set(side ? 79 - x : 14 + x, 5 + y, x === w || y === 54 ? 'd' : x % 4 === 3 ? 'd' : x % 4 === 0 ? 'h' : '1'); }
  box(8, 1, 78, 5, 2, solid('d')); box(9, 2, 76, 2, 1, solid('2')); box(10, 61, 74, 8, 1, solid('d')); box(11, 62, 72, 4, 0, paper);
  for (const [a, b] of [[-6, -8], [0, -12], [6, -8], [-3, -4], [4, -4]] as const) { stroke(set, [[66, 53, 1.6], [66 + a, 54 + b, 2.6]], 'd'); } for (const [a, b] of [[-6, -8], [0, -12], [6, -8], [-3, -4], [4, -4]] as const) stroke(set, [[66, 53, 0.8], [66 + a, 54 + b, 1.7]], '3'); box(59, 53, 15, 11, 2, solid('d')); box(60, 54, 13, 9, 1, solid('2')); box(60, 54, 13, 2, 0, solid('w'));
}, 94, 72);

export const SCENES: Record<string, string[]> = { ...OBJECTS, chameleon, waveIn: waver(1), wave: waver(0), waveOut: waver(-1), sayEn: bubble('en'), sayId: bubble('id'), sayJa: bubble('ja'), sayAr: bubble('ar'), diceSharp: dice(0), diceDefault: dice(8), diceRound: dice(16), shelfRoomy: shelf(false), shelfFull: shelf(true), chartFaint: chart(false), chartClear: chart(true), stampFill: stamp(false), stampOutline: stamp(true), globeEn: globe(GLOBES.en!), globeId: globe(GLOBES.id!), globeJa: globe(GLOBES.ja!), globeAr: globe(GLOBES.ar!), windowDay: pane(false), windowNight: pane(true) };
