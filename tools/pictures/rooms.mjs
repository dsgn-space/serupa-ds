// The hotel's pictures for its booking site: the house by the sea, and its rooms, each told apart by its view and color.
import { Picture, circle, mix, ramp, rect } from './draw.mjs';

/** A palm leaning from its foot at x, y. */
function palm(p, x, y, s, lean = 1) {
  const top = [x + 5 * lean * s, y - 24 * s], leaf = ramp('#1f8a5b');
  p.line(`M${x} ${y} Q${x + lean * s} ${y - 14 * s} ${top[0]} ${top[1]}`, '#8a5a34', { width: 2.2 * s });
  for (const [dx, dy] of [[-13, 2], [-10, -5], [0, -8], [10, -5], [13, 3], [7, 7], [-7, 7]]) p.fill(`M${top[0]} ${top[1]} Q${top[0] + dx * 0.5 * s} ${top[1] + (dy - 6) * s} ${top[0] + dx * s} ${top[1] + dy * s} Q${top[0] + dx * 0.5 * s} ${top[1] + (dy - 1) * s} ${top[0]} ${top[1]} Z`, leaf, { base: 0.5, amp: 0.7, outline: false });
}
/** What a window looks out on: the garden, the sea by day or the sea at sunset. */
function view(p, kind, x, y, w, h) {
  const sky = kind === 'sunset' ? ['#c2415d', '#ec6a4a', '#f99a4b', '#fdc76a'] : ['#5cb8f7', '#8fd0fb', '#c4e7fd'], line = y + Math.round(h * 0.55);
  p.bands(sky, y, line, x, x + w);
  if (kind === 'garden') {
    p.bands(['#5fb26a', '#3f9a55'], line - 4, y + h, x, x + w);
    for (const [a, b, r] of [[0.15, 0.55, 5], [0.45, 0.62, 6], [0.8, 0.52, 7]]) p.flat(circle(x + w * a, y + h * b, r), '#2c7f48', { inside: inside(p, x, y, w, h) });
  } else {
    p.bands(kind === 'sunset' ? ['#b4475f', '#7c3a68'] : ['#2f8fd8', '#1762a8'], line, y + h, x, x + w);
    p.flat(circle(x + w * 0.68, kind === 'sunset' ? line - 4 : y + 7, 4), kind === 'sunset' ? '#fff1c2' : '#fffbe0');
    for (const [a, b] of [[0.1, 4], [0.45, 7], [0.65, 3]]) p.flat(rect(x + Math.round(w * a), line + b, Math.round(w * 0.2), 1), kind === 'sunset' ? '#fdc76a' : '#8fd0fb');
  }
}
const inside = (p, x, y, w, h) => p.dots.map((_, n) => { const [a, b] = p.at(n); return a >= x && a < x + w && b >= y && b < y + h; });

/** A room with its bed, a window on its view and a lamp. big: a wider window and a sofa. */
export function bedroom(kind, { wall, cover, big = false }, w = 112, h = 70) {
  const p = new Picture(w, h), wood = ramp('#a9683a'), cloth = ramp('#f8f5ee', { ink: '#8f8577' }), blanket = ramp(cover);
  p.bands([mix(wall, '#ffffff', 0.25), wall], 0, 52);
  p.bands(['#d8a876', '#c08a58'], 52, h);
  for (const y of [56, 61, 66]) p.flat(rect(0, y, w, 1), '#b07a4a', { checker: true });
  const [x, width] = big ? [56, 48] : [68, 32];
  p.fill(rect(x - 2, 7, width + 4, 38), wood, { base: 0.5, amp: 0.3 });
  view(p, kind, x, 9, width, 34);
  p.flat(rect(x + width / 2 - 1, 9, 2, 34), wood[2]);
  for (const a of [x - 6, x + width]) p.fill(rect(a, 5, 6, 42), cloth, { base: 0.62, amp: 0.4 });
  // The bed, its headboard to the left.
  p.flat(rect(8, 62, 48, 3), '#9c6b40', { checker: true });
  p.fill(rect(5, 27, 6, 34, 2), wood, { base: 0.5 });
  p.fill(rect(10, 50, 47, 10), wood, { base: 0.45 });
  p.fill(rect(10, 41, 48, 12, 3), cloth, { base: 0.7, amp: 0.4 });
  p.fill(rect(29, 39, 29, 15, 3), blanket, { base: 0.58, amp: 0.6, folds: [['M38 40 Q36 47 39 54', 2, 1, -0.2], ['M49 40 Q51 47 48 54', 2, 1, -0.2]] });
  p.fill(rect(12, 34, 14, 9, 3), cloth, { base: 0.78, amp: 0.4 });
  // A lamp over the bed, and a picture of a wave.
  p.line('M20 0 V10', '#6b4a2f'); p.fill('M14 17 L17 10 H23 L26 17 Z', ramp('#f2b94b'), { base: 0.65 });
  p.fill(rect(33, 12, 16, 13), wood, { base: 0.5 }); p.flat(rect(35, 14, 12, 9), '#f8f5ee'); p.line('M36 20 Q39 15 41 19 Q43 22 46 18', cover, { width: 1.2 });
  if (big) { p.fill(rect(66, 46, 34, 9, 3), blanket, { base: 0.6 }); p.fill(rect(63, 52, 40, 9, 3), blanket, { base: 0.5 }); p.fill(rect(71, 47, 8, 7, 2), cloth, { base: 0.75 }); }
  else { p.fill(rect(88, 50, 9, 9, 1), ramp('#c9653b'), { base: 0.5 }); for (const [dx, dy] of [[-7, -12], [-3, -17], [2, -18], [7, -13]]) p.line(`M92.5 50 Q${92.5 + dx * 0.3} ${50 + dy * 0.7} ${92.5 + dx} ${50 + dy}`, '#2c7f48', { width: 2 }); }
  return p;
}
/** The hotel: a white house with a tiled roof, palms and the sea behind it at sunrise. */
export function hotelHouse(w = 144, h = 90) {
  const p = new Picture(w, h), wall = ramp('#f7efe2', { ink: '#8a6f55' }), roof = ramp('#c9532f'), wood = ramp('#8a5a34');
  p.bands(['#5b8fe0', '#8fb4ee', '#f3c6b8', '#fbd9a5', '#fdebc4'], 0, 50);
  p.flat(circle(28, 40, 12), '#fdebc4', { checker: true }); p.flat(circle(28, 40, 8), '#fffbe0');
  p.fill('M84 50 L112 27 L128 36 L144 30 V50 Z', ramp('#8c9fd0'), { base: 0.55, amp: 0.4, outline: false });
  p.bands(['#4aa5dd', '#2f8fd8', '#1f78c4'], 48, 66);
  for (const [x, y, l] of [[16, 51, 24], [22, 55, 14], [4, 59, 18], [30, 62, 12], [118, 54, 16], [126, 60, 14]]) p.flat(rect(x, y, l, 1), '#fdebc4');
  p.fill('M0 66 Q40 60 80 64 Q116 68 144 62 V90 H0 Z', ramp('#f0d6a2'), { base: 0.62, amp: 0.4, outline: false });
  p.fill('M36 72 Q80 64 144 70 V90 H30 Z', ramp('#57ab62'), { base: 0.6, amp: 0.5, outline: false });
  p.fill(rect(54, 40, 62, 36), wall, { base: 0.72, amp: 0.4 });
  p.fill('M47 41 L60 25 H110 L123 41 Z', roof, { base: 0.55, amp: 0.6 });
  for (const y of [30, 35]) p.line(`M${y === 30 ? 57 : 53} ${y} H${y === 30 ? 113 : 117}`, roof[1]);
  for (const x of [60, 74, 88, 102]) { p.fill(rect(x, 45, 8, 9), wood, { base: 0.5 }); p.flat(rect(x + 1, 46, 6, 7), x === 88 ? '#fde68a' : '#8fd0fb'); }
  p.fill(rect(56, 56, 58, 3), wood, { base: 0.55 });
  for (const x of [60, 74, 102]) { p.fill(rect(x, 62, 8, 9), wood, { base: 0.5 }); p.flat(rect(x + 1, 63, 6, 7), '#fde68a'); }
  p.fill(rect(87, 61, 10, 15), ramp('#2f7f86'), { base: 0.5 });
  p.fill('M86 76 H98 L108 90 H78 Z', ramp('#e6cfa4'), { base: 0.65, amp: 0.3, outline: false });
  palm(p, 44, 80, 1.5, -1); palm(p, 129, 79, 1.3, 1);
  for (const [x, y] of [[52, 78], [66, 80], [116, 78], [110, 82], [136, 82]]) { p.fill(circle(x, y, 3.6), ramp('#2c7f48'), { base: 0.55 }); p.set('#f9a8d4', [x - 1, y - 2], [x + 2, y]); }
  return p;
}
