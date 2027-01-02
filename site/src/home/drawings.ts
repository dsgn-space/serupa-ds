// The front page's drawings: pixel art in the theme's tones, painted from shapes (pixels.tsx). Each is the thing its
// setting is about, drawn once for every choice, lit from the top left with its shadow to the lower right.
import { CHAMELEON } from './chameleon';
import { GLOBES } from './globes';
import { BAYER, block, type Box, chk, lit, paint, paper, type Shade, shadow, solid, type Tone } from './pixels';

type Put = (x: number, y: number, t: Tone) => void;
type Fill = Tone | ((x: number, y: number) => Tone);
/** A filled circle. */
function disc(set: Put, cx: number, cy: number, r: number, t: Fill) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) set(x, y, typeof t === 'string' ? t : t(x, y));
  }
}
/** A line through points, each with its own thickness. */
function stroke(set: Put, points: Array<[number, number, number]>, t: Fill) {
  for (let i = 1; i < points.length; i++) {
    const [a, b, r] = points[i - 1]!, [c, d, q] = points[i]!, n = Math.ceil(Math.hypot(c - a, d - b) * 2) || 1;
    for (let k = 0; k <= n; k++) disc(set, a + (c - a) * k / n, b + (d - b) * k / n, r + (q - r) * k / n, t);
  }
}

// The hero: a phone being put together. Its parts are on their way in, and one place is still empty. Each part is a
// layer of its own on the same grid, so each can have a brand color of its own.
const part = (box: Box, x: number, y: number, w: number, h: number, r: number, s = paper) => { box(x + 3, y + 4, w, h, r, (_a, _b, i, j) => (chk(i, j) ? 'd' : null)); box(x, y, w, h, r, solid('d')); box(x + 1, y + 1, w - 2, h - 3, Math.max(0, r - 1), s); box(x + 1, y + h - 2, w - 2, 1, 0, solid('h')); };
const phone = () => paint((box, set) => {
  box(56, 7, 47, 90, 8, (_a, _b, i, j) => (chk(i, j) ? 'd' : null)); box(52, 2, 47, 92, 8, solid('d')); box(53, 3, 45, 90, 7, solid('h')); box(55, 5, 41, 90, 5, solid('d')); box(56, 6, 39, 90, 4, paper); box(69, 8, 13, 3, 1.5, solid('d'));
  box(60, 15, 31, 22, 2, (_a, b, x, y) => (b < 0.45 ? (chk(x, y) ? 'h' : 's') : b < 0.7 ? 'h' : 'l')); box(79, 18, 6, 6, 3, solid('w')); for (let i = 0; i < 10; i++) box(62 + i, 36 - i, 24 - i * 2, 1, 0, solid(i % 3 ? '#' : 'd')); box(60, 41, 22, 3, 1, solid('d')); box(60, 47, 31, 2, 1, solid('+')); box(60, 51, 25, 2, 1, solid('+'));
  // The empty place, dashed, and the button on its way to it.
  for (let x = 0; x < 31; x++) if (x % 4 < 2) { set(60 + x, 58, '#'); set(60 + x, 69, '#'); } for (let y = 0; y < 12; y++) if (y % 4 < 2) { set(60, 58 + y, '#'); set(90, 58 + y, '#'); }
}, 150, 84);
const button = () => paint((box) => {
  part(box, 104, 54, 36, 16, 4, lit); box(112, 60, 20, 3, 1, solid('w'));
  for (const x of [100, 97, 94]) box(x, 61, 2, 2, 0, solid('w'));
}, 150, 84);
const toggle = () => paint((box) => {
  part(box, 10, 9, 32, 17, 8.5, lit); box(26, 10, 14, 14, 7, solid('d')); box(26, 10, 13, 13, 6.5, paper);
}, 150, 84);
const calendar = () => paint((box) => {
  part(box, 112, 10, 32, 31, 3); box(113, 11, 30, 7, 2, lit); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) box(117 + c * 6, 21 + r * 6, 3, 3, 0, solid(r === 1 && c === 2 ? '#' : '+'));
}, 150, 84);
const rating = () => paint((box, set) => {
  part(box, 4, 35, 40, 14, 3); for (let i = 0; i < 5; i++) { const x = 8 + i * 7, t: Tone = i < 4 ? '#' : '+'; for (const [a, b] of [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [1, 4], [3, 4]] as const) set(x + a, 39 + b, t); }
}, 150, 84);
const message = () => paint((box) => {
  part(box, 12, 59, 32, 19, 5); box(17, 64, 20, 2, 1, solid('+')); box(17, 69, 13, 2, 1, solid('+'));
}, 150, 84);

// The doors: the parts, whole pages, and the type and rulers under both.
const foundations = () => paint((box, set) => {
    const fan: Array<[number, Shade]> = [[0, solid('s')], [1, solid('h')], [2, solid('l')], [3, solid('#')], [4, solid('d')]];
    fan.forEach(([i, s]) => { const x = 4 + i * 8, y = 24 - i * 4; box(x + 2, y + 3, 22, 34, 3, shadow); box(x, y, 22, 34, 3, solid('d')); box(x + 1, y + 1, 20, 32, 2, paper); box(x + 1, y + 1, 20, 21, 2, s); box(x + 2, y + 2, 18, 1, 0, solid(i < 2 ? 'w' : 'h')); box(x + 4, y + 26, 9, 2, 1, solid('+')); });
    for (let i = 0; i < 9; i++) { set(47 - Math.floor(i / 2) + 0, 14 + i, 'w'); set(47 + Math.ceil(i / 2), 14 + i, 'w'); set(48 + Math.ceil(i / 2), 14 + i, 'w'); set(46 - Math.floor(i / 2), 14 + i, 'w'); } box(44, 19, 8, 1, 0, solid('w'));
    box(4, 57, 56, 6, 1, solid('=')); box(5, 58, 54, 4, 0, solid('-')); for (let i = 0; i < 13; i++) box(7 + i * 4, 58, 1, i % 4 ? 2 : 3, 0, solid('='));
  });
const components = () => paint((box) => {
    block(box, 2, 5, 40, 17, 4, lit); box(9, 12, 20, 3, 1, solid('w')); box(33, 11, 4, 4, 2, solid('h'));
    block(box, 20, 26, 40, 20, 10, lit); box(42, 28, 15, 15, 7.5, solid('d')); box(41, 27, 15, 15, 7.5, paper);
    box(3, 53, 46, 5, 2.5, solid('+')); box(3, 53, 26, 4, 2, lit); box(24, 49, 12, 12, 6, solid('d')); box(25, 50, 10, 9, 4.5, paper);
  });
const patterns = () => paint((box) => {
    block(box, 24, 3, 36, 40, 3, paper); box(25, 4, 34, 6, 2, lit); box(28, 6, 2, 2, 1, solid('w')); box(32, 6, 2, 2, 1, solid('w')); box(46, 14, 10, 3, 1, solid('+')); box(46, 20, 10, 3, 1, solid('+')); box(46, 26, 7, 3, 1, solid('+')); box(46, 33, 11, 5, 1, lit);
    block(box, 4, 12, 28, 49, 5, paper); box(7, 16, 21, 15, 2, (_a, b, x, y) => (b < 0.4 ? (chk(x, y) ? 'h' : 's') : b < 0.6 ? 'h' : 'l')); box(19, 18, 5, 5, 2.5, solid('w')); for (let i = 0; i < 8; i++) box(8 + i, 30 - i, 20 - i * 2, 1, 0, solid(i % 3 ? '#' : 'd')); box(7, 35, 16, 3, 1, solid('d')); box(7, 41, 21, 2, 1, solid('+')); box(7, 45, 17, 2, 1, solid('+')); box(7, 51, 21, 6, 2, lit);
  });

// The guides and foundations
// A capital and a small letter on their baseline, as a type specimen has them.
const specimen = () => paint((box, set) => {
  box(7, 6, 78, 56, 2, shadow); box(4, 3, 78, 56, 2, solid('d')); box(5, 4, 76, 54, 1, paper);
  for (const y of [13, 27, 46]) for (let x = 9; x < 77; x++) if (x % 4 < 2) set(x, y, y === 46 ? '1' : '+');
  const letter = (t: Tone, dx: number, dy: number) => {
    const at = (p: Array<[number, number, number]>) => stroke(set, p.map(([x, y, r]) => [x + dx, y + dy, r]), t);
    at([[14, 43, 2.4], [26, 16, 2.4], [38, 43, 2.4]]); at([[19, 35, 1.8], [33, 35, 1.8]]);
    at([[50, 32, 2.2], [56, 29, 2.2], [63, 31, 2.4], [65, 36, 2.4], [65, 43, 2.4]]);
    at([[64, 35, 1.6], [55, 35, 1.8], [50, 39, 2.2], [53, 43, 2.2], [59, 43, 2], [64, 39, 1.8]]);
  };
  letter('h', 2, 1); letter('d', 0, 0);
}, 88, 66);
// A form with its answers in, and the button that sends it.
const form = () => paint((box, set) => {
  block(box, 10, 2, 52, 58, 3, paper); box(11, 3, 50, 6, 2, lit);
  const tick = (x: number, y: number) => { for (const [a, b] of [[0, 1], [1, 2], [2, 1], [3, 0], [4, -1]] as const) { set(x + a, y + b, '3'); set(x + a, y + b + 1, '3'); } };
  for (const [y, w] of [[14, 20], [29, 13]] as const) { box(16, y, w - 3, 2, 0, solid('+')); box(16, y + 4, 40, 8, 1, solid('d')); box(17, y + 5, 38, 6, 0, solid('w')); box(19, y + 7, w, 2, 0, solid('d')); tick(48, y + 7); }
  box(30, 46, 26, 10, 2, solid('d')); box(31, 47, 24, 8, 1, lit); box(37, 50, 12, 2, 0, solid('w'));
}, 72, 66);
// A parcel, taped up, with its label.
const parcel = () => paint((box, set) => {
  box(7, 20, 66, 44, 1, shadow); box(3, 16, 66, 44, 1, solid('d')); box(4, 17, 64, 42, 0, lit);
  for (let y = 0; y < 13; y++) { const x = 3 + Math.round((12 - y) * 0.7), w = 66 - Math.round((12 - y) * 1.4); box(x, 4 + y, w, 1, 0, solid('d')); if (y && y < 12) box(x + 1, 4 + y, w - 2, 1, 0, solid(y < 3 ? 'h' : 'l')); }
  box(30, 4, 12, 26, 0, solid('2')); box(30, 16, 12, 1, 0, solid('d')); for (let x = 30; x < 42; x += 2) set(x, 30, '2');
  box(44, 40, 20, 14, 1, solid('d')); box(45, 41, 18, 12, 0, solid('w')); box(47, 43, 9, 2, 0, solid('d')); box(47, 47, 14, 1, 0, solid('+')); box(47, 50, 11, 1, 0, solid('+'));
}, 76, 66);
// A list of releases: a dot and a line for each.
const releases = () => paint((box, set) => {
  block(box, 8, 2, 54, 58, 3, paper); box(18, 10, 1, 42, 0, solid('+'));
  ([[11, '1', 24], [24, '2', 17], [37, '3', 26], [50, '#', 14]] as const).forEach(([y, t, w]) => { disc(set, 18, y, 4, 'd'); disc(set, 18, y, 2.9, t); box(27, y - 3, w, 3, 0, solid('d')); box(27, y + 2, 27, 2, 0, solid('+')); });
}, 70, 66);

// What the chameleon says, in pixel letters (GNU Unifont, SIL Open Font License 1.1), in an outlined bubble.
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
const dice = (r: number) => paint((box) => {
  const die = (x: number, y: number, s: number, k: number, pips: Array<[number, number]>, face: Tone, side: Tone, dot: Tone) => { box(x + 5, y + 6, s, s, k, shadow); box(x + 3, y + 3, s, s, k, solid('d')); box(x + 2, y + 2, s, s, k, solid(side)); box(x, y, s, s, k, solid('d')); box(x + 1, y + 1, s - 2, s - 2, Math.max(0, k - 1), (a, b, i, j) => (face === 'w' ? paper(a, b, i, j) : a + b < 0.3 ? 'h' : face)); for (const [a, b] of pips) { const p = s > 32 ? 7 : 5; box(Math.round(x + a * s - p / 2), Math.round(y + b * s - p / 2), p, p, Math.min(p / 2, r / 4), solid(dot)); } };
  die(48, 7, 28, r * 0.72, [[0.5, 0.5], [0.25, 0.25], [0.75, 0.75]], '2', 'd', 'd'); die(12, 14, 42, r, [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]], 'w', 'l', '1');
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

// Language: a globe on its stand, turned to where the language is spoken.
const globe = (map: string) => paint((box, set) => {
  box(28, 80, 38, 6, 3, shadow); box(24, 77, 38, 7, 3, solid('d')); box(25, 78, 36, 3, 1.5, solid('2')); box(40, 68, 6, 11, 0, solid('d')); box(41, 68, 4, 10, 0, solid('2'));
  for (const [r, t] of [[1.9, 'd'], [0.8, '2']] as const) for (let i = 0; i <= 120; i++) { const a = -1.25 + i / 120 * 3.3; disc(set, 43 + Math.cos(a) * 36.5, 37 + Math.sin(a) * 35.5, r, t); }
  disc(set, 43, 37, 32.4, 'd');
  map.split('/').forEach((runs, y) => { let x = 0; for (const [, n, c] of runs.matchAll(/(\d+)(.)/g)) for (let k = 0; k < Number(n); k++, x++) { if (c === '.') continue; const q = (x - 31 + y - 31) / 62; set(12 + x, 6 + y, c === 'x' ? '1' : c === 'l' ? '3' : q < -0.5 ? 'w' : q < -0.38 ? (chk(x, y) ? 'w' : 'h') : q < 0.05 ? 'h' : q < 0.17 ? (chk(x, y) ? 'h' : 'l') : q < 0.42 ? 'l' : '#'); } });
}, 84, 88);

// Each is painted the first time it is drawn.
const PAINTERS = {
  phone, button, toggle, calendar, rating, message, foundations, components, patterns, specimen, form, parcel, releases,
  diceSharp: () => dice(0), diceDefault: () => dice(8), diceRound: () => dice(16),
  shelfRoomy: () => shelf(false), shelfFull: () => shelf(true),
  chartFaint: () => chart(false), chartClear: () => chart(true),
  stampFill: () => stamp(false), stampOutline: () => stamp(true),
};
export type Drawing = keyof typeof PAINTERS | keyof typeof CHAMELEON | `globe-${string}` | `hello-${string}`;
const painted = new Map<Drawing, readonly string[]>();
/** A drawing's rows. globe-<language> and hello-<language> are English's for a language that has none of its own. */
export function drawing(name: Drawing): readonly string[] {
  const seen = painted.get(name);
  if (seen) return seen;
  const [kind, language = 'en'] = name.split('-');
  const rows = kind === 'globe' ? globe(GLOBES[language] ?? GLOBES.en!)
    : kind === 'hello' ? bubble(HELLO[language] ? language : 'en')
      : name in CHAMELEON ? CHAMELEON[name as keyof typeof CHAMELEON] : PAINTERS[name as keyof typeof PAINTERS]();
  painted.set(name, rows);
  return rows;
}
