// The photos' stand-ins: landscapes for Image, Carousel, Lightbox, ImageCropper and Button over a photo.
import { Picture, circle, mix, ramp, rect } from './draw.mjs';
import { person, SKIN } from './faces.mjs';

/** A row of pines standing on a line, near ones larger. */
function pine(p, x, y, s, r) {
  p.fill(rect(x - 1, y - 2, 2, 4), ramp('#7c4a21'), { outline: false, flat: 0.3 });
  for (const [k, w] of [[0, 0.62], [0.28, 0.46], [0.52, 0.3]]) p.fill(`M${x} ${y - s * (k + 0.5)} L${x + s * w * 0.6} ${y - s * k} H${x - s * w * 0.6} Z`, r, { base: 0.5, amp: 0.6, outline: false });
}
const cloud = (p, x, y, s, c, under) => { for (const [a, b, r] of [[0, 0, 1], [1.2, -0.5, 1.3], [2.6, 0, 1]]) p.flat(circle(x + a * s, y + b * s, r * s), c); p.flat(rect(x - s, y, 4.6 * s, s, s / 2), c); if (under) p.flat(rect(x - s * 0.6, y + s * 0.55, 3.8 * s, s * 0.45), under, { checker: true }); };
const stars = (p, c, list) => { for (const [x, y, big] of list) { p.set(c, [x, y]); if (big) p.set(mix(c, '#1e3a8a', 0.45), [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]); } };
/** A sun or a moon, with a ring of light round it. */
const disc = (p, x, y, r, c, glow) => { p.flat(circle(x, y, r + 4), glow, { checker: true }); p.flat(circle(x, y, r), c); };
const birds = (p, c, ...q) => { for (const [x, y] of q) p.set(c, [x - 2, y - 1], [x - 1, y], [x, y], [x + 1, y], [x + 2, y - 1]); };

const LIGHT = {
  dusk: { sky: ['#1e3a8a', '#3b4fa8', '#7c5bb5', '#d9698f', '#f59e6b', '#fcd38a'], sun: ['#fff3c4', '#fcd38a'], far: '#6d5aa8', mid: '#3f4a94', near: '#1f6b5c', tree: '#14523f' },
  noon: { sky: ['#38a3f0', '#5cb8f7', '#8fd0fb', '#c4e7fd', '#e8f6fe'], sun: ['#fffbe0', '#fde68a'], far: '#8fb7dc', mid: '#5a9f7d', near: '#3fae5a', tree: '#1f7a45', clouds: true },
  sunset: { sky: ['#7c2d5e', '#c2415d', '#ec6a4a', '#f99a4b', '#fdc76a'], sun: ['#fff1c2', '#fdc76a'], far: '#b4473f', mid: '#d97a3a', near: '#eba653', desert: true },
  night: { sky: ['#0b1437', '#121d4d', '#1b2a66', '#293c82'], sun: ['#f8fafc', '#93a8dc'], far: '#33447f', mid: '#22336b', near: '#1a3f4f', tree: '#0f2a3a', stars: true },
};
/** Hills or dunes under a sky. w and h in dots; at: dusk, noon, sunset or night. */
export function hills(at, w = 100, h = 75) {
  const p = new Picture(w, h), L = LIGHT[at], X = (v) => v * w / 100, Y = (v) => v * h / 75, u = Math.min(w / 100, h / 75);
  p.bands(L.sky, 0, Math.ceil(Y(52)));
  if (L.stars) stars(p, '#ffffff', [[8, 8, 1], [20, 18], [31, 6], [42, 14, 1], [55, 5], [90, 10, 1], [84, 24], [14, 30], [50, 26], [63, 17], [96, 32], [36, 24]].map(([x, y, b]) => [Math.round(X(x)), Math.round(Y(y)), b]));
  disc(p, X(70), Y(L.stars ? 17 : at === 'noon' ? 16 : 30), 8 * u, ...L.sun);
  if (L.stars) p.flat(circle(X(70) - 3.5 * u, Y(17) - 1.5 * u, 6.8 * u), L.sky[1]);
  if (L.clouds) { cloud(p, X(16), Y(17), 4 * u, '#ffffff', '#c4e0f5'); cloud(p, X(84), Y(28), 3 * u, '#ffffff', '#c4e0f5'); cloud(p, X(44), Y(9), 2.4 * u, '#ffffff'); }
  if (at === 'dusk' || at === 'sunset') { for (const [x, y, l] of [[8, 14, 26], [20, 18, 22], [52, 10, 18]]) p.flat(rect(X(x), Y(y), X(l), 1.4 * u, 0.7 * u), mix(L.sky[3], '#ffffff', 0.35)); birds(p, mix(L.sky[0], '#000000', 0.2), [Math.round(X(38)), Math.round(Y(26))], [Math.round(X(44)), Math.round(Y(23))]); }
  if (L.desert) {
    const far = ramp(L.far), d = ramp(L.near), m = ramp(L.mid), green = ramp('#2f8f5b');
    p.fill(`M${X(4)} ${Y(50)} V${Y(35)} H${X(8)} V${Y(30)} H${X(24)} V${Y(34)} H${X(28)} V${Y(50)} Z`, far, { base: 0.5, amp: 0.7, outline: far[1] }); p.fill(`M${X(34)} ${Y(50)} V${Y(40)} H${X(37)} V${Y(37)} H${X(45)} V${Y(50)} Z`, far, { base: 0.42, amp: 0.7, outline: far[1] });
    p.fill(`M0 ${Y(48)} Q${X(28)} ${Y(38)} ${X(58)} ${Y(47)} Q${X(80)} ${Y(53)} ${X(100)} ${Y(43)} V${h} H0 Z`, m, { base: 0.62, amp: 0.5, outline: false });
    p.fill(`M0 ${Y(60)} Q${X(38)} ${Y(44)} ${X(64)} ${Y(56)} Q${X(84)} ${Y(64)} ${X(100)} ${Y(56)} V${h} H0 Z`, d, { base: 0.62, amp: 0.7, outline: false, folds: [[`M${X(30)} ${Y(52)} Q${X(52)} ${Y(60)} ${X(44)} ${Y(75)}`, 5 * u, 2, -0.35]] });
    const c = (x, y, s) => { p.flat(`M${x} ${y} H${x + 9 * s} L${x + 12 * s} ${y + 2 * s} H${x} Z`, m[1], { checker: true }); p.fill(`M${x - 7 * s} ${y - 14 * s} V${y - 9 * s} Q${x - 7 * s} ${y - 7 * s} ${x} ${y - 7 * s}`, green, { stroke: 3.4 * s }); p.fill(`M${x + 7 * s} ${y - 18 * s} V${y - 13 * s} Q${x + 7 * s} ${y - 11 * s} ${x} ${y - 11 * s}`, green, { stroke: 3.4 * s, base: 0.4 }); p.fill(rect(x - 2.5 * s, y - 24 * s, 5 * s, 25 * s, 2.4 * s), green, { base: 0.6, amp: 0.5 }); };
    c(X(78), Y(66), u); c(X(14), Y(63), 0.6 * u);
    return p;
  }
  const far = ramp(L.far), mid = ramp(L.mid), near = ramp(L.near), snow = mix(L.far, '#ffffff', at === 'night' ? 0.45 : 0.8), t = ramp(L.tree, { light: 0.6 });
  const peak = (x, y, b, s) => { const m = p.fill(`M${X(x - s)} ${Y(b)} L${X(x)} ${Y(y)} L${X(x + s)} ${Y(b)} Z`, far, { base: 0.5, amp: 0.55, light: [-1, 0], outline: false }); const k = 0.34; p.flat(`M${X(x)} ${Y(y)} L${X(x - s * k)} ${Y(y + (b - y) * k)} L${X(x - s * 0.12)} ${Y(y + (b - y) * k * 0.72)} L${X(x + s * 0.05)} ${Y(y + (b - y) * k * 1.12)} L${X(x + s * 0.18)} ${Y(y + (b - y) * k * 0.76)} L${X(x + s * k)} ${Y(y + (b - y) * k)} Z`, snow, { inside: m }); };
  peak(52, 27, 52, 27); peak(22, 21, 54, 30); peak(88, 31, 52, 24);
  p.fill(`M0 ${Y(46)} Q${X(24)} ${Y(37)} ${X(48)} ${Y(46)} Q${X(74)} ${Y(55)} ${X(100)} ${Y(42)} V${h} H0 Z`, mid, { base: 0.6, amp: 0.5, outline: false });
  for (const [x, y] of [[6, 45], [11, 44], [17, 43], [88, 48], [93, 47], [98, 45], [62, 52], [67, 52]]) pine(p, X(x), Y(y), 8 * u, ramp(mix(L.tree, L.mid, 0.35), { light: 0.6 }));
  // A lake that mirrors the sky, then the near bank.
  p.flat(`M${X(28)} ${Y(54)} Q${X(54)} ${Y(50)} ${X(82)} ${Y(55)} L${X(100)} ${Y(64)} H${X(20)} Z`, L.sky.at(-2)); for (const [x, y, l] of [[40, 54.5, 16], [62, 56.5, 14], [34, 58, 20], [70, 60, 12]]) p.flat(rect(X(x), Y(y), X(l), 1), mix(L.sky.at(-1), '#ffffff', 0.4));
  p.fill(`M0 ${Y(56)} Q${X(26)} ${Y(53)} ${X(46)} ${Y(61)} Q${X(70)} ${Y(68)} ${X(100)} ${Y(59)} V${h} H0 Z`, near, { base: 0.62, amp: 0.6, outline: near[1] });
  for (const [x, y, s] of [[8, 63, 24], [19, 66, 18], [94, 67, 26], [84, 69, 17], [2, 70, 20]]) pine(p, X(x), Y(y), s * u, t);
  for (const [x, y] of [[34, 66], [42, 70], [56, 69], [66, 72], [28, 72], [74, 70]]) p.set(at === 'night' ? '#5b83b8' : '#fde68a', [Math.round(X(x)), Math.round(Y(y))]);
  return p;
}
/** The sea with a sail boat. */
export function sea(w = 100, h = 63) {
  const p = new Picture(w, h); p.bands(['#4db2f5', '#7cc9f9', '#b5e1fc', '#e3f4fe'], 0, 36); disc(p, 24, 15, 7, '#fffbe0', '#fde68a'); cloud(p, 62, 12, 4, '#ffffff', '#c4e0f5'); cloud(p, 88, 21, 2.8, '#ffffff', '#c4e0f5'); cloud(p, 42, 24, 2, '#ffffff');
  p.fill('M0 36 L10 28 L18 32 L27 26 L40 36 Z', ramp('#5a9f7d'), { base: 0.5, amp: 0.6, outline: false });
  p.bands(['#2f8fd8', '#1f78c4', '#1762a8', '#124f8c'], 36, h);
  for (const [x, y, l] of [[6, 40, 12], [30, 43, 9], [80, 41, 13], [12, 49, 16], [44, 53, 10], [76, 51, 18], [2, 58, 14], [34, 60, 18], [70, 59, 14]]) { p.flat(rect(x, y, l, 1), '#8fd0fb'); p.flat(rect(x + 2, y + 1, l - 4, 1), '#4ea7e6'); }
  p.flat('M50 49 H78 L72 53 H54 Z', '#0e3f73', { checker: true });
  const sail = ramp('#fafafa', { ink: '#1e3a5f' }); p.fill('M63.5 15 L64 43 H46 Q58 32 63.5 15 Z', sail, { base: 0.7, amp: 0.5 }); p.fill('M66 19 Q76 32 77 43 H66 Z', ramp('#ef4444'), { base: 0.55, amp: 0.6 }); p.line('M65 12 V46', '#5b3417', { width: 1.2 });
  p.fill('M45 45 H82 L76 52 H51 Z', ramp('#b5651d'), { base: 0.55, amp: 0.7 }); p.line('M48 47.5 H79', '#f7d9a8');
  return p;
}
/** A tower among a city's roofs, taller than wide. */
export function tower(w = 60, h = 90) {
  const p = new Picture(w, h); p.bands(['#5b6ee8', '#8b93f3', '#b9b6f9', '#e2d9fb', '#fde8ef']); cloud(p, 8, 24, 3.4, '#ffffff', '#d9d4f7'); cloud(p, 44, 40, 2.6, '#ffffff', '#d9d4f7');
  const back = ramp('#a5a3e0'); for (const [x, y, k] of [[0, 62, 12], [11, 55, 9], [43, 58, 10], [52, 50, 9]]) p.fill(rect(x, y, k, h - y), back, { base: 0.5, amp: 0.3, outline: back[1] });
  const t = ramp('#4f46e5'), win = '#fde68a'; p.fill('M30 5 L36 20 H24 Z', ramp('#ef4444'), { base: 0.55, amp: 0.6 }); p.line('M30 1 V6', t[0]);
  p.fill(rect(23, 20, 14, 10), t, { base: 0.6, amp: 0.5 }); p.fill(circle(30, 25, 3.8), ramp('#fafafa', { ink: t[0] }), { base: 0.9 }); p.set(t[0], [29, 24], [29, 23], [30, 24]);
  const s = p.fill(rect(20, 30, 20, 62), t, { base: 0.52, amp: 0.7, light: [-1.4, 0] }); p.line('M20 34.5 H40', t[0], { inside: s });
  for (let y = 39; y < 84; y += 8) for (const x of [24, 29, 34]) { p.flat(rect(x, y, 3, 4), (x + y) % 5 ? win : '#312e81'); }
  const f = ramp('#f59e6b'), g = ramp('#22a05a'); p.fill(rect(0, 74, 15, 18), f, { base: 0.55 }); p.fill('M-2 75 L7 67 L17 75 Z', ramp('#b5432d'), { base: 0.55 }); p.fill(rect(5, 80, 5, 12), ramp('#7c4a21')); p.fill(rect(46, 77, 15, 14), ramp('#7dd3fc'), { base: 0.55 }); p.fill('M44 78 L53 70 L63 78 Z', ramp('#1e40af'), { base: 0.55 }); p.flat(rect(50, 82, 3, 3), win); p.flat(rect(55, 82, 3, 3), win);
  for (const [x, y, r] of [[18, 85, 4.6], [42, 86, 4.6]]) p.fill(circle(x, y, r), g, { base: 0.6, amp: 0.6 });
  return p;
}
/** A field of sunflowers in rows, to the horizon. */
export function field(w = 80, h = 80) {
  const p = new Picture(w, h); p.bands(['#38a3f0', '#6ec0f8', '#a9dcfc', '#e1f3fe'], 0, 44); cloud(p, 12, 14, 4, '#ffffff', '#c4e0f5'); cloud(p, 56, 23, 3.4, '#ffffff', '#c4e0f5');
  p.fill('M0 40 Q20 32 42 40 Q62 46 80 36 V50 H0 Z', ramp('#5a9f7d'), { base: 0.55, amp: 0.5, outline: false }); const barn = ramp('#dc2626'); p.fill(rect(57, 32, 12, 9), barn, { base: 0.5 }); p.fill('M55 33 L63 26 L71 33 Z', ramp('#71717a'), { base: 0.6 }); p.flat(rect(61, 36, 4, 5), '#ffffff');
  p.fill('M0 44 H80 V80 H0 Z', ramp('#4d9a3a'), { base: 0.55, amp: 0.4, outline: false });
  const petal = ramp('#facc15'), heart = ramp('#7c3f1d');
  for (const [y, s, step] of [[47, 1.1, 5], [51.5, 1.7, 7], [57.5, 2.5, 10], [66, 3.6, 14], [77, 5, 19]]) for (let i = -1, x = -step / 2 + (y * 3) % step; x < w + step; x += step, i++) {
    if (s > 2) { p.line(`M${x} ${y} V${y + s * 3}`, '#2c6b2a', { width: 1.2 }); p.fill(`M${x} ${y + s * 2} Q${x + s} ${y + s * 0.9} ${x + s * 1.8} ${y + s * 1.5} Q${x + s} ${y + s * 2.3} ${x} ${y + s * 2} Z`, ramp('#3f8f3a'), { base: 0.6, outline: false }); }
    p.fill(circle(x, y, s + 0.4), petal, { base: 0.62, amp: 0.7, outline: s > 3 ? petal[0] : false }); if (s > 1.5) p.fill(circle(x, y, s * 0.55), heart, { base: 0.4, outline: false });
  }
  return p;
}
/** Someone in front of a hillside, left of the middle, so a crop has something to move to. */
export function portrait(w = 64, h = 43) {
  const p = new Picture(w, h); p.bands(['#5cb8f7', '#8fd0fb', '#c4e7fd', '#e8f6fe'], 0, 34); disc(p, 53, 9, 4, '#fffbe0', '#fde68a'); cloud(p, 6, 9, 2.4, '#ffffff', '#c4e0f5'); cloud(p, 43, 19, 2, '#ffffff', '#c4e0f5');
  p.fill('M0 27 L9 20 L20 29 L34 21 L46 29 L56 23 L64 28 V43 H0 Z', ramp('#8fb7dc'), { base: 0.55, amp: 0.5, outline: false });
  p.fill('M0 31 Q18 26 36 32 Q52 36 64 30 V43 H0 Z', ramp('#3fae5a'), { base: 0.62, amp: 0.6, outline: false });
  for (const [x, y, s] of [[4, 36, 13], [46, 38, 12], [52, 40, 16], [60, 38, 13]]) pine(p, x, y, s, ramp('#1f7a45', { light: 0.6 }));
  const who = person(null, { skin: SKIN.light, hair: ['#7c3f1d', '#4a2410'], kind: 'long', top: 'red' });
  who.dots.forEach((c, n) => { if (c) p.set(c, [(n % 32) + 9, Math.floor(n / 32) + h - 32]); });
  return p;
}
/** A long strip of hills, eight times as wide as tall. */
export function panorama(w = 240, h = 30) {
  const p = new Picture(w, h); p.bands(['#1e3a8a', '#3b4fa8', '#7c5bb5', '#d9698f', '#f59e6b', '#fcd38a'], 0, 24); disc(p, 168, 13, 5, '#fff3c4', '#fcd38a');
  const line = (y, a, step, off) => { let d = `M0 ${h}`; for (let x = 0; x <= w; x += step) d += ` L${x} ${(y + a * Math.sin((x + off) / 13) + a * 0.7 * Math.sin((x + off) / 5.3)).toFixed(1)}`; return `${d} V${h} Z`; };
  p.fill(line(15, 3.4, 6, 0), ramp('#6d5aa8'), { base: 0.55, amp: 0.5, outline: false }); p.fill(line(20, 1.8, 5, 40), ramp('#3f4a94'), { base: 0.55, amp: 0.5, outline: false }); p.fill(line(25, 1.2, 5, 90), ramp('#1f6b5c'), { base: 0.6, amp: 0.6, outline: false });
  for (let x = 5, i = 0; x < w; x += 11 + (i * 7) % 17, i++) pine(p, x, 28, 8 + (i * 5) % 6, ramp('#14523f', { light: 0.6 }));
  return p;
}
/** Three steps in a row: a box to install, a style sheet to import, a button to use. */
export function steps(w = 160, h = 60) {
  const p = new Picture(w, h), blue = ramp('#2563eb'), paper = [blue[0], blue[3], mix('#2563eb', '#ffffff', 0.85), [255, 255, 255], [255, 255, 255]], sun = ramp('#facc15');
  for (const x of [2, 58, 114]) { p.flat(rect(x + 3, 53, 43, 4), '#d4d4d8', { checker: true }); p.fill(rect(x, 6, 44, 46, 3), paper, { base: 0.62, amp: 0.45 }); p.fill(rect(x, 6, 44, 8, 3), blue, { base: 0.55 }); p.set([255, 255, 255], ...[4, 7, 10].map((k) => [x + k, 10])); }
  for (const x of [48, 104]) p.fill(`M${x} 27 H${x + 4} V23 L${x + 9} 29 L${x + 4} 35 V31 H${x} Z`, sun, { base: 0.6 });
  p.fill('M12 31 L24 27 L36 31 L24 35 Z', ramp('#1e40af'), { base: 0.3 }); p.fill('M12 31 L24 35 V47 L12 43 Z', blue, { base: 0.7 }); p.fill('M36 31 L24 35 V47 L36 43 Z', blue, { base: 0.4 }); p.fill('M22 17 H26 V23 H30 L24 29 L18 23 H22 Z', ramp('#ef4444'), { base: 0.6 });
  for (const [y, l, c] of [[20, 14, '#dc2626'], [25, 22, '#93b4f5'], [30, 18, '#93b4f5'], [35, 24, '#93b4f5'], [40, 14, '#dc2626']]) p.flat(rect(y === 20 || y === 40 ? 64 : 69, y, l, 2), c);
  p.fill(rect(121, 25, 30, 13, 3), ramp('#10b981'), { base: 0.55 }); p.flat(rect(127, 30, 18, 2), '#ffffff'); p.fill('M141 34 V47 L144.5 44 L147 49 L149.5 48 L147 43 H151 Z', paper, { base: 0.8 });
  return p;
}
