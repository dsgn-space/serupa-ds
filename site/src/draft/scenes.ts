// Throwaway: the drawings for the boxes. Each is the thing its setting is about, drawn once for every choice, and a
// chameleon, who takes the color of whatever it sits on: "serupa" means alike.
import { OBJECTS } from './objects';
import { BAYER, chk, lit, paint, paper, shadow, solid, type Tone } from './pixel';

type Put = (x: number, y: number, t: Tone) => void;
const disc = (set: Put, cx: number, cy: number, r: number, t: Tone | ((x: number, y: number) => Tone)) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) set(x, y, typeof t === 'string' ? t : t(x, y)); };
const stroke = (set: Put, pts: Array<[number, number, number]>, t: Tone | ((x: number, y: number) => Tone)) => { for (let i = 1; i < pts.length; i++) { const [a, b, r] = pts[i - 1]!, [c, d, q] = pts[i]!, n = Math.ceil(Math.hypot(c - a, d - b) * 2) || 1; for (let k = 0; k <= n; k++) disc(set, a + (c - a) * k / n, b + (d - b) * k / n, r + (q - r) * k / n, t); } };
/** Draws a dark edge around everything in the picture. */
const edged = (rows: string[]) => rows.map((row, y) => [...row].map((c, x) => (c === '.' && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => (rows[y + b!]?.[x + a!] ?? '.') !== '.') ? 'd' : c)).join(''));

const chameleon = edged(paint((_box, set) => {
  // The tail winds in on itself, getting thinner.
  const tail: Array<[number, number, number]> = [[57, 25, 6]]; for (let i = 0; i <= 44; i++) { const q = i / 44, a = -2.5 + q * 10.4, r = 11.5 - q * 9.5; tail.push([73 + Math.cos(a) * r, 33 + Math.sin(a) * r, 3.4 - q * 2.2]); }
  stroke(set, tail, (x, y) => ((x + y) % 9 < 3 ? 'l' : '#'));
  // Far legs, then the body: an arched back with bands across it and a pale belly.
  stroke(set, [[37, 33, 2.4], [40, 40, 1.8], [37, 46, 1.6], [34, 47, 1.4]], 'd'); stroke(set, [[50, 32, 2.4], [48, 40, 1.8], [51, 46, 1.6], [54, 47, 1.4]], 'd');
  for (let y = 8; y < 42; y++) for (let x = 24; x < 64; x++) { const u = (x - 44) / 20, top = 24 - 13 * Math.sqrt(Math.max(0, 1 - u * u)), low = 26 + 11 * Math.sqrt(Math.max(0, 1 - u * u)); if (Math.abs(u) > 1 || y < top || y > low) continue; const band = Math.sin(x * 0.72 + (y - 24) * 0.12) > 0.35, q = (y - top) / (low - top); set(x, y, q < 0.1 ? 'h' : q > 0.86 ? 's' : q > 0.74 ? (chk(x, y) ? 's' : 'h') : band ? (q < 0.5 ? 'h' : 'l') : q > 0.55 && chk(x, y) ? 'l' : '#'); }
  for (let i = 0; i < 8; i++) { const x = 30 + i * 4, u = (x - 44) / 20; set(x, Math.round(24 - 13 * Math.sqrt(1 - u * u)) - 1, 'h'); }
  // The head, with its tall crest, one round eye and a small smile.
  for (let y = 6; y < 24; y++) for (let x = 12; x < 36; x++) { if (y >= 21 - (x - 15) * 0.86 && y >= 7 + Math.max(0, x - 31) * 3.4 && x < 34) set(x, y, x - y > 14 ? 'l' : '#'); }
  for (let y = 14; y < 36; y++) for (let x = 5; x < 34; x++) { const a = ((x - 22) / 11) ** 2 + ((y - 25) / 8) ** 2 <= 1, b = ((x - 13) / 7) ** 2 + ((y - 27) / 4.8) ** 2 <= 1; if (a || b) set(x, y, y > 30 ? 's' : y > 28 ? 'h' : y < 21 ? 'l' : '#'); }
  for (let i = 0; i < 15; i++) set(7 + i, i < 11 ? 29 : 29 - (i - 10 >> 1), 'd'); set(8, 25, 'd');
  disc(set, 20, 22, 5, 'd'); disc(set, 20, 22, 4, (x, y) => (x + y < 41 ? 's' : 'h')); disc(set, 19, 22, 1.6, 'd'); set(18, 21, 'w');
  // Near legs, each with its two-fingered grip.
  stroke(set, [[33, 32, 3], [28, 39, 2.2], [31, 45, 1.8]], (x, y) => (chk(x, y) && y < 36 ? 'l' : '#')); stroke(set, [[27, 47, 1.4], [34, 47, 1.4]], 'l'); stroke(set, [[55, 31, 3.4], [60, 39, 2.2], [56, 45, 1.8]], (x, y) => (chk(x, y) && y < 36 ? 'l' : '#')); stroke(set, [[52, 47, 1.4], [59, 47, 1.4]], 'l');
}, 90, 50));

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
  box(19, 5, 54, 62, 1, shadow); box(15, 2, 54, 62, 1, solid('d')); box(16, 3, 52, 60, 0, strong ? solid('w') : paper); if (strong) { box(16, 3, 52, 60, 0, solid('d')); box(18, 5, 48, 56, 0, solid('w')); } box(12, 1, 60, 4, 2, solid('d')); box(13, 2, 58, 2, 1, solid('h'));
  const write = (word: string, y: number, k: number, gap: number) => { const w = word.length * 3 * k + (word.length - 1) * gap; let x = Math.round(42 - w / 2); for (const c of word) { LETTERS[c]!.forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') box(x + i * k, y + j * k, k + (strong && k > 1 ? 1 : 0), k + (strong && k > 1 ? 1 : 0), 0, solid(strong ? 'd' : '#')); })); x += 3 * k + gap; } };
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

// Language: a globe on its stand.
const globe = paint((box, set) => {
  box(20, 63, 36, 6, 3, shadow); box(16, 60, 36, 7, 3, solid('d')); box(17, 61, 34, 3, 1.5, solid('2')); box(31, 53, 6, 9, 0, solid('d')); box(32, 53, 4, 8, 0, solid('2'));
  for (let i = 0; i <= 60; i++) { const a = -1.25 + i / 60 * 3.3; disc(set, 33 + Math.cos(a) * 28, 30 + Math.sin(a) * 27, 1.9, 'd'); } for (let i = 0; i <= 90; i++) { const a = -1.25 + i / 90 * 3.3; disc(set, 33 + Math.cos(a) * 28, 30 + Math.sin(a) * 27, 0.8, '2'); }
  const land = (x: number, y: number) => ((x - 24) / 9) ** 2 + ((y - 19) / 6) ** 2 < 1 + Math.sin(x * 1.1) * 0.25 || ((x - 28) / 5) ** 2 + ((y - 37) / 9) ** 2 < 1 + Math.sin(y) * 0.2 || ((x - 45) / 8) ** 2 + ((y - 24) / 8) ** 2 < 1 + Math.cos(x + y) * 0.25 || ((x - 45) / 5) ** 2 + ((y - 41) / 3) ** 2 < 1;
  disc(set, 33, 30, 24, 'd'); disc(set, 33, 30, 23, (x, y) => { const q = (x - 33 + y - 30) / 46; return land(x, y) ? '3' : q < -0.42 ? 'w' : q < -0.3 ? (chk(x, y) ? 'w' : 'h') : q < 0 ? 'h' : q < 0.12 ? (chk(x, y) ? 'h' : 'l') : q < 0.36 ? 'l' : '#'; });
}, 68, 70);

export const SCENES: Record<string, string[]> = { ...OBJECTS, chameleon, diceSharp: dice(0), diceDefault: dice(8), diceRound: dice(16), shelfRoomy: shelf(false), shelfFull: shelf(true), chartFaint: chart(false), chartClear: chart(true), stampFill: stamp(false), stampOutline: stamp(true), globe };
