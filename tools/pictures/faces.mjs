// The avatars: people with plain faces, and animals, each on 32 dots a side. Eyes are two dots and a smile is four, so
// a face stays friendly at 24px. Skin and hair keep natural colors; the shirt carries the bright one.
import { Picture, mix } from './draw.mjs';

const N = 32, INK = '#27272a';
const oval = (cx, cy, rx, ry, p = 2) => (x, y) => Math.abs((x - cx) / rx) ** p + Math.abs((y - cy) / ry) ** p <= 1;
const and = (...f) => (x, y) => f.every((g) => g(x, y)), or = (...f) => (x, y) => f.some((g) => g(x, y)), not = (f) => (x, y) => !f(x, y);
/** How far past a slanted line toward the right a dot is, 0 to 1 and on, for the shadow side. */
const right = (cx, w) => (x, y) => (x - cx + (y - 14) * 0.3) / w;

function paint(p, shape, color, edge, [side, dark] = []) {
  const on = (x, y) => shape(x + 0.5, y + 0.5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!on(x, y)) continue;
    const v = side ? side(x + 0.5, y + 0.5) : 0, out = edge && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => y + b >= 0 && y + b < N && !on(x + a, y + b));
    p.set(out ? edge : v > 1 || (v > 0 && (x + y) % 2 === 0) ? dark : color, [x, y]);
  }
}
const shirt = (p, [color, dark]) => paint(p, and(oval(16, 34, 12.5, 9.5, 2.6), (_, y) => y > 24.5), color, dark, [right(21, 3), dark]);
const SHIRTS = { blue: ['#2563eb', '#1e40af'], yellow: ['#facc15', '#ca8a04'], red: ['#ef4444', '#991b1b'], green: ['#10b981', '#047857'], violet: ['#8b5cf6', '#5b21b6'] };

/** A person. skin: [light, shadow, line, blush]; hair: [color, dark], or the scarf's; kind: long, short, curly, bun, scarf, gray.
 *  @param {any} bg @param {any} look */
export function person(bg, { skin: [skin, shadow, line, blush], hair: [hair, dark], kind, top, beard, glasses }) {
  const p = new Picture(N, N, bg), top_ = oval(16, 14, 9.4, 10, 2.4);
  if (kind === 'long') paint(p, or(oval(16, 14, 10, 10.5, 2.3), (x, y) => x > 6 && x < 26 && y > 14 && y < 26), hair, dark);
  if (kind === 'curly') paint(p, or(oval(16, 12, 10.5, 9.5), oval(7.5, 17, 4, 5), oval(24.5, 17, 4, 5)), hair, dark);
  if (kind === 'bun') paint(p, oval(16, 4, 4, 3.6), hair, dark);
  paint(p, (x, y) => x > 12 && x < 20 && y > 20 && y < 27.5, skin, null, [(_, y) => (y < 24 ? 2 : 0), shadow]);
  shirt(p, SHIRTS[top]); paint(p, and(oval(16, 25, 4, 2.6), (_, y) => y > 24), skin);
  if (kind === 'short' || kind === 'bun') paint(p, or(oval(7.8, 16, 2, 2.4), oval(24.2, 16, 2, 2.4)), skin, line);
  paint(p, oval(16, 15, 8.5, 8.7, 2.7), skin, line, [right(21.6, 2.4), shadow]);
  if (beard) paint(p, and(oval(16, 15, 8.5, 8.7, 2.7), (x, y) => y > 17.4 + (Math.abs(x - 16) < 3.2 ? 1 : 0) ), hair, dark);
  if (kind === 'short') paint(p, and(top_, (x, y) => y < 10.4 - (x - 16) * 0.12 || (y < 14.5 && (x < 8.6 || x > 23.4))), hair, dark);
  if (kind === 'long') paint(p, and(or(top_, oval(16, 14, 10, 10.5, 2.3)), (x, y) => (y < 14 && (x < 17 ? y < 14 - Math.abs(x - 12) * 0.55 : y < 10.5 + (x - 17) * 0.35)) || (y < 22 && (x < 8.3 || x > 23.7))), hair);
  if (kind === 'curly') paint(p, or(...[[8, 11], [10.5, 7.8], [14, 6.2], [18, 6.2], [21.5, 7.8], [24, 11]].map(([a, b]) => oval(a, b, 2.7, 2.7))), hair);
  if (kind === 'bun') paint(p, and(top_, (x, y) => y < 9.6 + Math.abs(x - 16) * 0.35 && y < 13), hair, dark);
  if (kind === 'scarf') paint(p, and(oval(16, 16, 11, 12.2, 2.4), not(oval(16, 15.6, 7, 7.2, 2.4))), hair, dark, [right(23, 2), dark]);
  p.set(INK, [12, 15], [12, 16], [19, 15], [19, 16]); p.set(blush, [10, 18], [11, 18], [20, 18], [21, 18]); p.set(beard ? mix(skin, '#ffffff', 0.5) : line, [14, 19], [17, 19], [15, 20], [16, 20]);
  if (glasses) { for (const x of [10, 17]) for (let i = 0; i < 5; i++) p.set(glasses, [x + i, 13], [x + i, 17], [x, 13 + i], [x + 4, 13 + i]); p.set(glasses, [15, 14], [16, 14]); }
  return p;
}
/** An animal. coat: [color, shadow, line]; ear: cat, dog, bear or rabbit.
 *  @param {any} bg @param {any} look */
export function animal(bg, { coat: [coat, shadow, line], inner, ear, top }) {
  const p = new Picture(N, N, bg); shirt(p, SHIRTS[top]);
  for (const s of [1, -1]) {
    if (ear === 'cat') { paint(p, (x, y) => y > 4 && y < 13 && Math.abs((x - 16) * s - 6.5) < Math.min(3.6, (y - 3) * 0.75), coat, line); paint(p, (x, y) => y > 6.6 && y < 10 && Math.abs((x - 16) * s - 6.5) < (y - 5) * 0.45, inner); }
    if (ear === 'bear') { paint(p, oval(16 + 8 * s, 8, 3.6, 3.6), coat, line); paint(p, oval(16 + 8 * s, 8, 1.6, 1.6), inner); }
    if (ear === 'rabbit') { paint(p, oval(16 + 4.5 * s, 6, 2.9, 7, 2.4), coat, line); paint(p, oval(16 + 4.5 * s, 6.5, 1.1, 4.3), inner); }
  }
  paint(p, oval(16, 16.5, 10.5, 8.6, 2.4), coat, line, [right(22.5, 2.5), shadow]);
  if (ear === 'dog') for (const s of [1, -1]) paint(p, oval(16 + 9.3 * s, 15, 3, 6.6, 2.4), inner, line);
  if (ear !== 'rabbit') paint(p, oval(16, 19.6, 4.8, 3.6), '#ffffff');
  p.set(INK, [11, 15], [11, 16], [20, 15], [20, 16], [15, 18], [16, 18], [14, 20], [15, 21], [16, 21], [17, 20]); p.set('#fda4af', [8, 18], [9, 18], [22, 18], [23, 18]);
  return p;
}
const LIGHT = ['#fcd9bd', '#f5b895', '#b45f3c', '#f9a8a0'], TAN = ['#eebf95', '#dba274', '#9a5a33', '#eb9c84'], BROWN = ['#a8683f', '#8a5230', '#5c3219', '#c2704f'], DEEP = ['#7a4a2e', '#613820', '#3f2314', '#a1533a'];
export const SKIN = { light: LIGHT, tan: TAN, brown: BROWN, deep: DEEP };
export const people = {
  ada: () => person('#fef3c7', { skin: LIGHT, hair: ['#7c3f1d', '#4a2410'], kind: 'long', top: 'blue' }),
  budi: () => person('#dbeafe', { skin: BROWN, hair: ['#27272a', '#09090b'], kind: 'short', top: 'yellow' }),
  grace: () => person('#ede9fe', { skin: DEEP, hair: ['#3b1f14', '#1c0f0a'], kind: 'curly', top: 'red' }),
  siti: () => person('#d1fae5', { skin: TAN, hair: SHIRTS.violet, kind: 'scarf', top: 'violet' }),
  ken: () => person('#fee2e2', { skin: LIGHT, hair: ['#c2662d', '#7c3516'], kind: 'short', top: 'green', beard: true }),
  kofi: () => person('#fef3c7', { skin: DEEP, hair: ['#27272a', '#09090b'], kind: 'short', top: 'green', beard: true }),
  lena: () => person('#d1fae5', { skin: LIGHT, hair: ['#eab308', '#a16207'], kind: 'bun', top: 'blue' }),
  ana: () => person('#fee2e2', { skin: TAN, hair: ['#5b3016', '#33190a'], kind: 'curly', top: 'green' }),
  mei: () => person('#dbeafe', { skin: TAN, hair: ['#27272a', '#09090b'], kind: 'bun', top: 'red', glasses: '#1e40af' }),
};
export const animals = {
  cat: () => animal('#dbeafe', { coat: ['#fb923c', '#ea580c', '#9a3412'], inner: '#fecdd3', ear: 'cat', top: 'blue' }),
  dog: () => animal('#fef3c7', { coat: ['#e7c9a0', '#cfa571', '#7c4a21'], inner: '#a56a3a', ear: 'dog', top: 'red' }),
  bear: () => animal('#ede9fe', { coat: ['#a56a3a', '#8a5230', '#4a2410'], inner: '#e7c9a0', ear: 'bear', top: 'yellow' }),
  rabbit: () => animal('#d1fae5', { coat: ['#f4f4f5', '#d4d4d8', '#71717a'], inner: '#fda4af', ear: 'rabbit', top: 'violet' }),
};
