// Throwaway: the set for the bento. Things on a desk, each lit from the top left with its shadow to the lower right,
// in the brand color's tones. Each stands for what its tile is about.
import { ART, BAYER, type Box, chk, lit, paint, paper, shadow, solid, type Tone } from './pixel';

type Set = (x: number, y: number, t: Tone) => void;
const line = (set: Set, x0: number, y0: number, x1: number, y1: number, w: number, t: Tone, edge?: Tone) => {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
  for (const [r, c] of edge ? [[w + 1, edge], [w, t]] as const : [[w, t]] as const) for (let i = 0; i <= n; i++) { const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.4) set(Math.round(cx + x), Math.round(cy + y), c); }
};
const tail = (set: Set, x: number, y: number, dir: number, face: Tone) => { for (let i = 0; i < 7; i++) for (let k = 0; k <= 7 - i; k++) set(x + k * dir, y + i, k === 0 || k === 7 - i ? 'd' : face); };

// Color: a painter's palette with its paints, and a brush.
ART.palette = paint((_box, set) => {
  const inside = (x: number, y: number, g = 0) => { const a = (x - 30) / (28 - g), b = (y - 35) / (23 - g); return a * a + b * b <= 1 && !((x - 40) ** 2 + (y - 47) ** 2 < (6 + g) ** 2) && !((x - 57) ** 2 + (y - 53) ** 2 < (13 + g) ** 2); };
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { if (inside(x - 2, y - 3) && chk(x, y)) set(x, y, '+'); }
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { if (!inside(x, y)) continue; const low = !inside(x + 1, y + 2, 1), v = (x - 2) / 56 + (y - 12) / 46; set(x, y, !inside(x, y, 1) ? 'd' : low ? 'h' : v > 1.35 ? 's' : v > 1.15 && chk(x, y) ? 's' : 'w'); }
  for (const [cx, cy, t] of [[14, 40, '#'], [15, 27, '1'], [27, 20, '2'], [41, 22, '3'], [26, 49, '4']] as const) for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const r = x * x + y * y; if (r <= 27) set(cx + x, cy + y, r > 19 && (x + y > 1) ? 'd' : r < 8 && x + y < -1 ? 'w' : t); }
  line(set, 35, 36, 57, 9, 1.5, 'l', 'd'); line(set, 36, 35, 57, 8, 0, 'h'); line(set, 33, 39, 36, 35, 2, 's', 'd'); line(set, 28, 45, 32, 40, 1.6, '1', 'd');
});

// Light and dark: a desk lamp, off and on.
const lamp = (on: boolean) => paint((box, set) => {
  // The light widens and thins out as it falls.
  if (on) for (let y = 28; y < 61; y++) { const q = (y - 28) / 33, c = 21 - q * 2, w = 9 + q * 12; for (let x = Math.round(c - w); x <= c + w; x++) if (Math.min(1, (1 - Math.abs(x - c) / w) * 2.6) * (1.15 - q * 0.75) > BAYER[(y & 3) * 4 + (x & 3)]!) set(x, y, q < 0.22 ? 'w' : q < 0.55 ? 's' : 'h'); }
  box(34, 58, 26, 5, 2, shadow); box(31, 54, 27, 6, 3, solid('d')); box(32, 55, 25, 3, 1.5, lit);
  line(set, 45, 54, 54, 32, 1, '#', 'd'); line(set, 54, 32, 34, 13, 1, '#', 'd'); line(set, 53, 31, 34, 12, 0, 'h'); box(51, 29, 7, 7, 3.5, solid('d')); box(52, 30, 5, 5, 2.5, solid('l'));
  for (let i = 0; i < 19; i++) { const w = 4 + i * 0.52, cx = 31 - i * 0.55, cy = 9 + i; for (let x = Math.round(cx - w); x <= cx + w; x++) { const a = (x - cx + w) / (2 * w); set(x, cy, i === 0 || i === 18 || x === Math.round(cx - w) || x + 1 > cx + w ? 'd' : a < 0.3 ? 'h' : a < 0.5 ? (chk(x, cy) ? 'h' : 'l') : a < 0.7 ? 'l' : '#'); } }
  box(16, 27, 11, 5, 2.5, solid('d')); box(17, 27, 9, 4, 2, solid(on ? 'w' : '+'));
});
ART.lampOff = lamp(false); ART.lampOn = lamp(true);

// Dates: a desk calendar with one day circled.
ART.calendar = paint((box) => {
  box(6, 11, 54, 49, 4, shadow); box(4, 12, 54, 46, 4, solid('d')); box(3, 8, 54, 47, 4, solid('d')); box(4, 9, 52, 45, 3, paper); box(4, 9, 52, 12, 3, lit); box(4, 18, 52, 3, 0, solid('#')); box(4, 21, 52, 1, 0, solid('d'));
  for (const x of [14, 42]) { box(x, 3, 5, 12, 2.5, solid('d')); box(x + 1, 4, 3, 10, 1.5, solid('s')); box(x + 2, 4, 1, 10, 0, solid('w')); }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { if (r === 3 && c > 3) continue; box(9 + c * 8, 26 + r * 7, 4, 3, 1, solid(c === 5 ? 'l' : '+')); }
  box(29, 30, 12, 12, 6, solid('d')); box(30, 31, 10, 10, 5, lit); box(33, 34, 4, 4, 2, solid('w'));
});

// Conversations: two speech bubbles, one asking and one answering.
ART.talk = paint((box, set) => {
  box(6, 8, 42, 24, 7, shadow); box(3, 4, 42, 25, 7, solid('d')); tail(set, 11, 28, 1, 'w'); box(4, 5, 40, 22, 6, paper); box(10, 11, 27, 3, 1, solid('+')); box(10, 18, 18, 3, 1, solid('+'));
  box(21, 34, 41, 23, 7, shadow); box(18, 31, 43, 24, 7, solid('d')); tail(set, 53, 54, -1, '#'); box(19, 32, 41, 21, 6, lit); for (const x of [28, 37, 46]) { box(x, 41, 5, 5, 2.5, solid('d')); box(x, 40, 5, 5, 2.5, solid('w')); }
});

// The hero: a phone being put together. Its parts are on their way in, and one place is still empty.
const part = (box: Box, x: number, y: number, w: number, h: number, r: number, s = paper) => { box(x + 3, y + 4, w, h, r, (_a, _b, i, j) => (chk(i, j) ? 'd' : null)); box(x, y, w, h, r, solid('d')); box(x + 1, y + 1, w - 2, h - 3, Math.max(0, r - 1), s); box(x + 1, y + h - 2, w - 2, 1, 0, solid('h')); };
ART.assembly = paint((box, set) => {
  box(56, 7, 47, 90, 8, (_a, _b, i, j) => (chk(i, j) ? 'd' : null)); box(52, 2, 47, 92, 8, solid('d')); box(53, 3, 45, 90, 7, solid('h')); box(55, 5, 41, 90, 5, solid('d')); box(56, 6, 39, 90, 4, paper); box(69, 8, 13, 3, 1.5, solid('d'));
  box(60, 15, 31, 22, 2, (_a, b, x, y) => (b < 0.45 ? (chk(x, y) ? 'h' : 's') : b < 0.7 ? 'h' : 'l')); box(79, 18, 6, 6, 3, solid('w')); for (let i = 0; i < 10; i++) box(62 + i, 36 - i, 24 - i * 2, 1, 0, solid(i % 3 ? '#' : 'd')); box(60, 41, 22, 3, 1, solid('d')); box(60, 47, 31, 2, 1, solid('+')); box(60, 51, 25, 2, 1, solid('+'));
  // The empty place, dashed, and the button on its way to it.
  for (let x = 0; x < 31; x++) if (x % 4 < 2) { set(60 + x, 58, '#'); set(60 + x, 69, '#'); } for (let y = 0; y < 12; y++) if (y % 4 < 2) { set(60, 58 + y, '#'); set(90, 58 + y, '#'); }
  part(box, 104, 54, 36, 16, 4, lit); box(112, 60, 20, 3, 1, solid('w'));
  for (const x of [100, 97, 94]) box(x, 61, 2, 2, 0, solid('w'));
  // A switch, a calendar, a rating and a message.
  part(box, 10, 9, 32, 17, 8.5, lit); box(26, 10, 14, 14, 7, solid('d')); box(26, 10, 13, 13, 6.5, paper);
  part(box, 112, 10, 32, 31, 3); box(113, 11, 30, 7, 2, lit); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) box(117 + c * 6, 21 + r * 6, 3, 3, 0, solid(r === 1 && c === 2 ? '#' : '+'));
  part(box, 4, 35, 40, 14, 3); for (let i = 0; i < 5; i++) { const x = 8 + i * 7, t: Tone = i < 4 ? '#' : '+'; for (const [a, b] of [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [1, 4], [3, 4]] as const) set(x + a, 39 + b, t); }
  part(box, 12, 59, 32, 19, 5); box(17, 64, 20, 2, 1, solid('+')); box(17, 69, 13, 2, 1, solid('+'));
}, 150, 84);

// The same picture in layers, one a part, so each part can have a brand color of its own.
ART.layerPhone = paint((box, set) => {
  box(56, 7, 47, 90, 8, (_a, _b, i, j) => (chk(i, j) ? 'd' : null)); box(52, 2, 47, 92, 8, solid('d')); box(53, 3, 45, 90, 7, solid('h')); box(55, 5, 41, 90, 5, solid('d')); box(56, 6, 39, 90, 4, paper); box(69, 8, 13, 3, 1.5, solid('d'));
  box(60, 15, 31, 22, 2, (_a, b, x, y) => (b < 0.45 ? (chk(x, y) ? 'h' : 's') : b < 0.7 ? 'h' : 'l')); box(79, 18, 6, 6, 3, solid('w')); for (let i = 0; i < 10; i++) box(62 + i, 36 - i, 24 - i * 2, 1, 0, solid(i % 3 ? '#' : 'd')); box(60, 41, 22, 3, 1, solid('d')); box(60, 47, 31, 2, 1, solid('+')); box(60, 51, 25, 2, 1, solid('+'));
  // The empty place, dashed, and the button on its way to it.
  for (let x = 0; x < 31; x++) if (x % 4 < 2) { set(60 + x, 58, '#'); set(60 + x, 69, '#'); } for (let y = 0; y < 12; y++) if (y % 4 < 2) { set(60, 58 + y, '#'); set(90, 58 + y, '#'); }
}, 150, 84);
ART.layerButton = paint((box) => {
  part(box, 104, 54, 36, 16, 4, lit); box(112, 60, 20, 3, 1, solid('w'));
  for (const x of [100, 97, 94]) box(x, 61, 2, 2, 0, solid('w'));
}, 150, 84);
ART.layerSwitch = paint((box) => {
  part(box, 10, 9, 32, 17, 8.5, lit); box(26, 10, 14, 14, 7, solid('d')); box(26, 10, 13, 13, 6.5, paper);
}, 150, 84);
ART.layerCalendar = paint((box) => {
  part(box, 112, 10, 32, 31, 3); box(113, 11, 30, 7, 2, lit); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) box(117 + c * 6, 21 + r * 6, 3, 3, 0, solid(r === 1 && c === 2 ? '#' : '+'));
}, 150, 84);
ART.layerRating = paint((box, set) => {
  part(box, 4, 35, 40, 14, 3); for (let i = 0; i < 5; i++) { const x = 8 + i * 7, t: Tone = i < 4 ? '#' : '+'; for (const [a, b] of [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [1, 4], [3, 4]] as const) set(x + a, 39 + b, t); }
}, 150, 84);
ART.layerMessage = paint((box) => {
  part(box, 12, 59, 32, 19, 5); box(17, 64, 20, 2, 1, solid('+')); box(17, 69, 13, 2, 1, solid('+'));
}, 150, 84);

export const OBJECTS = ART;
