// Throwaway: the drawings for the boxes. Each is the thing its setting is about, drawn once for every choice, and a
// chameleon, who takes the color of whatever it sits on: "serupa" means alike.
import { GLOBES } from './globes';
import { OBJECTS } from './objects';
import { BAYER, chk, lit, paint, paper, shadow, solid, type Tone } from './pixel';
import { MASCOT } from './mascot';

type Put = (x: number, y: number, t: Tone) => void;
const disc = (set: Put, cx: number, cy: number, r: number, t: Tone | ((x: number, y: number) => Tone)) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) set(x, y, typeof t === 'string' ? t : t(x, y)); };
const stroke = (set: Put, pts: Array<[number, number, number]>, t: Tone | ((x: number, y: number) => Tone)) => { for (let i = 1; i < pts.length; i++) { const [a, b, r] = pts[i - 1]!, [c, d, q] = pts[i]!, n = Math.ceil(Math.hypot(c - a, d - b) * 2) || 1; for (let k = 0; k <= n; k++) disc(set, a + (c - a) * k / n, b + (d - b) * k / n, r + (q - r) * k / n, t); } };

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

export const SCENES: Record<string, string[]> = { ...OBJECTS, ...MASCOT, sayEn: bubble('en'), sayId: bubble('id'), sayJa: bubble('ja'), sayAr: bubble('ar'), diceSharp: dice(0), diceDefault: dice(8), diceRound: dice(16), shelfRoomy: shelf(false), shelfFull: shelf(true), chartFaint: chart(false), chartClear: chart(true), stampFill: stamp(false), stampOutline: stamp(true), globeEn: globe(GLOBES.en!), globeId: globe(GLOBES.id!), globeJa: globe(GLOBES.ja!), globeAr: globe(GLOBES.ar!), windowDay: pane(false), windowNight: pane(true) };
