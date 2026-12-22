// Throwaway: the drawings for the boxes. Each is the thing its setting is about, drawn once for every choice, and a
// chameleon, who takes the color of whatever it sits on: "serupa" means alike.
import { GLOBES } from './globes';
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
  disc(set, 20, 21, 6.6, 'd'); disc(set, 20, 21, 5.6, (x, y) => (x + y < 38 ? 'h' : 'l')); disc(set, 20, 21, 4.8, 'w'); disc(set, 19.5, 21.4, 3.7, 'd'); disc(set, 18, 20, 1, 'w'); set(21, 23, 'h');
  for (let y = 28; y < 32; y++) for (let x = 21; x < 27; x++) if (chk(x, y) && ((x - 23.5) / 3) ** 2 + ((y - 29.5) / 2) ** 2 <= 1) set(x, y, '1');
  // Near legs, each with its two-fingered grip.
  stroke(set, [[33, 32, 3], [28, 39, 2.2], [31, 45, 1.8]], (x, y) => (chk(x, y) && y < 36 ? 'l' : '#')); stroke(set, [[27, 47, 1.4], [34, 47, 1.4]], 'l'); stroke(set, [[55, 31, 3.4], [60, 39, 2.2], [56, 45, 1.8]], (x, y) => (chk(x, y) && y < 36 ? 'l' : '#')); stroke(set, [[52, 47, 1.4], [59, 47, 1.4]], 'l');
}, 90, 50));

// The same chameleon saying hello: a big round head on a small body, up on one front leg, the back running in one curve
// into the tail. Three frames of a wave; the head leans with the hand.
const waver = (hand: -1 | 0 | 1) => edged(paint((_box, dot) => {
  const set: Put = (x, y, t) => dot(x + 8, y - 1, t), lean = hand, spine: Array<[number, number, number]> = [];
  // The back: from the chest, along the ground and up into the curl.
  const knots: Array<[number, number, number]> = [[31, 42, 8.5], [30, 51, 10.5], [36, 59, 11.5], [50, 62, 10], [64, 62, 6.8], [75, 56, 4.4]];
  for (let i = 0; i < knots.length - 1; i++) { const at = (k: number) => knots[Math.max(0, Math.min(knots.length - 1, k))]!, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24; spine.push([0, 1, 2].map((n) => 0.5 * (2 * b[n]! + (c[n]! - a[n]!) * t + (2 * a[n]! - 5 * b[n]! + 4 * c[n]! - d[n]!) * t * t + (3 * b[n]! - a[n]! - 3 * c[n]! + d[n]!) * t ** 3)) as [number, number, number]); } }
  for (let i = 0; i <= 90; i++) { const q = i / 90, a = 0.85 - q * 8.4, r = 11 - q * 9; spine.push([68 + Math.cos(a) * r, 47.5 + Math.sin(a) * r, 4.3 - q * 2.8]); }
  // The waving arm: short, with a round mitten of a hand.
  const palm = hand < 0 ? [1.5, 42] as const : hand > 0 ? [5, 31] as const : [2, 36] as const, tilt = hand * 0.35 - 0.45;
  for (const [t, g] of [['d', 1.1], ['#', 0]] as const) stroke(set, [[24, 50, 3.4 + g], [12, 48 - hand, 3 + g], [palm[0], palm[1], 2.6 + g]], t);
  for (const [t, g] of [['d', 1.1], ['l', 0]] as const) { disc(set, palm[0], palm[1], 3 + g, t); for (const a of [-1, 0, 1]) disc(set, palm[0] + Math.sin(a + tilt) * 5, palm[1] - Math.cos(a + tilt) * 5, 1.6 + g, t); }
  // Every dot of the body takes its shade from where it is along the back and across it.
  const seen = new Map<string, number>(); spine.forEach(([x, y, r], n) => { const [px, py] = spine[Math.max(0, n - 1)]!, [nx, ny] = spine[Math.min(spine.length - 1, n + 1)]!, l = Math.hypot(nx - px, ny - py) || 1; for (let b = Math.floor(y - r); b <= Math.min(71, y + r); b++) for (let a = Math.floor(x - r); a <= x + r; a++) { const d = ((a - x) ** 2 + (b - y) ** 2) / (r * r); if (d > 1.02) continue; const key = a + ',' + b, side = ((a - x) * (ny - py) - (b - y) * (nx - px)) / l / r, old = seen.get(key); if (old === undefined || d < old) { seen.set(key, d); set(a, b, side < -0.3 && n < 60 ? (side > -0.46 && chk(a, b) ? 'h' : 's') : side > 0.72 ? 'h' : side > 0.5 && chk(a, b) ? 'h' : (n + side * 5) % 17 < 5 ? 'l' : '#'); } } });
  // The haunch, and the front leg it leans on.
  disc(set, 53, 64, 7.6, 'd'); disc(set, 53, 64, 6.6, (x, y) => (x + y < 111 ? 'h' : x + y < 115 && chk(x, y) ? 'h' : '#'));
  for (const [t, g] of [['d', 1.1], ['l', 0]] as const) stroke(set, [[49, 71, 2.2 + g], [55, 71, 2.2 + g]], t);
  for (const [t, g] of [['d', 1.1], ['#', 0]] as const) stroke(set, [[38, 53, 3.6 + g], [38, 62, 3.4 + g], [36, 69, 3 + g]], t);
  for (const [t, g] of [['d', 1.1], ['l', 0]] as const) stroke(set, [[33, 71, 2.2 + g], [38, 71, 2.2 + g]], t);
  // The head. Everything on it is placed on a face tipped to one side.
  const ang = 0.1 + lean * 0.07, cx = 32 + lean * 1.5, cy = 26, at = (u: number, v: number): [number, number] => [cx + u * Math.cos(ang) - v * Math.sin(ang), cy + u * Math.sin(ang) + v * Math.cos(ang)];
  const face = (f: (u: number, v: number, x: number, y: number) => Tone | null) => { for (let y = -1; y < 52; y++) for (let x = 4; x < 62; x++) { const a = x - cx, b = y - cy, t = f(a * Math.cos(ang) + b * Math.sin(ang), -a * Math.sin(ang) + b * Math.cos(ang), x, y); if (t) set(x, y, t); } };
  const oval = (u: number, v: number, a: number, b: number, p: number, q: number) => ((u - a) / p) ** 2 + ((v - b) / q) ** 2 <= 1;
  // A soft crest, then a round head with full cheeks and a pale chin.
  face((u, v) => (oval(u, v, 0.5, -12, 7.5, 7.5) ? (u < -2 ? 'h' : u < 0.5 ? 'l' : '#') : null));
  const head = (u: number, v: number, g: number) => oval(u, v, 0, 0, 19 + g, 13.5 + g) || oval(u, v, 0, 5, 20 + g, 11 + g);
  face((u, v) => (head(u, v, 1) ? 'd' : null)); face((u, v, x, y) => (head(u, v, 0) ? (oval(u, v, 0, 14, 17, 8.5) ? 's' : oval(u, v, 0, 13, 19, 9.5) && chk(x, y) ? 's' : v < -8 ? 'h' : v < -5 && chk(x, y) ? 'h' : '#') : null));
  // Rosy cheeks, and a small open smile with the tongue in it.
  for (const u of [-14.5, 14.5]) face((a, v, x, y) => (oval(a, v, u, 6.5, 3.6, 2.4) && chk(x, y) ? '1' : null));
  face((u, v) => (v > 5.4 && oval(u, v, 0, 5.4, 6.4, 6.6) ? (v > 6.6 && oval(u, v, 0, 5.8, 5.2, 5) ? (v > 8.4 ? '1' : 'd') : 'd') : null)); for (const u of [-7, 7]) { const [x, y] = at(u, 5); set(Math.round(x), Math.round(y), 'd'); }
  for (const u of [-1.6, 1.6]) { const [x, y] = at(u, 1.6); set(Math.round(x), Math.round(y), 'd'); }
  // Big eyes, mostly pupil, with the light in them.
  for (const u of [-11, 11]) { const [x, y] = at(u, -7).map(Math.round) as [number, number]; disc(set, x, y, 8.8, 'd'); disc(set, x, y, 7.8, (p, q) => (p + q < x + y - 5 ? 'h' : 'l')); disc(set, x, y, 6.6, 'w'); disc(set, x + (u < 0 ? 0.6 : -0.6), y + 0.5, 5.2, 'd'); disc(set, x - 2, y - 2, 1.7, 'w'); set(x + 2, y + 3, 'w'); set(x + 3, y + 2, 'h'); set(x + 3, y + 3, 'h'); }
}, 94, 74));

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

export const SCENES: Record<string, string[]> = { ...OBJECTS, chameleon, waveIn: waver(1), wave: waver(0), waveOut: waver(-1), diceSharp: dice(0), diceDefault: dice(8), diceRound: dice(16), shelfRoomy: shelf(false), shelfFull: shelf(true), chartFaint: chart(false), chartClear: chart(true), stampFill: stamp(false), stampOutline: stamp(true), globeEn: globe(GLOBES.en!), globeId: globe(GLOBES.id!), globeJa: globe(GLOBES.ja!), globeAr: globe(GLOBES.ar!), windowDay: pane(false), windowNight: pane(true) };
