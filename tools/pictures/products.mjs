// The shop's pictures: what the product, cart and wishlist examples sell.
import { Picture, circle, mix, ramp, rect, rgb, shade } from './draw.mjs';

const BODY = 'M25 15 C22 16.5 17.5 18 15 20 C11 25 7 32 4.5 38 L15 43.5 L19.5 36 C20 44 19.5 54 18.5 62 Q36 65.5 53.5 62 C52.5 54 52 44 52.5 36 L57 43.5 L67.5 38 C65 32 61 25 57 20 C54.5 18 50 16.5 47 15 Q36 21 25 15 Z';
const LEFT = 'M15 20 C11 25 7 32 4.5 38 L15 43.5 L19.5 36 C20 30 19 25 15 20 Z', RIGHT = 'M57 20 C61 25 65 32 67.5 38 L57 43.5 L52.5 36 C52 30 53 25 57 20 Z';
const FOLDS = [['M21 60 Q25 48 22 37', 2.2, 1.1, -0.34], ['M29 62 Q31 52 28 44', 1.6, 1, -0.2], ['M50 60 Q46 50 50 38', 2.6, 1.2, -0.36], ['M42 63 Q41 54 45 46', 1.6, 1, -0.24], ['M25 58 Q28 50 26 44', 1.4, 1, 0.2], ['M22 26 Q30 30 33 38', 1.6, 1.2, -0.14], ['M50 26 Q43 30 40 38', 1.6, 1.2, -0.2]];

/** A backdrop: a light tint with a few lighter squares. */
export function backdrop(w, h, bg, tint = mix(bg, '#ffffff', 0.55), s = 9) {
  const p = new Picture(w, h, bg);
  p.blocks(tint, [0, 0, s], [w - s, s, s], [w - 2 * s, 0, s], [0, h - 2 * s, s], [w - s, h - s, s], [s, h - s, s]);
  return p;
}

/** A short-sleeved shirt. kind: 'button' (a collar and a placket), 'back' or 'polo'; print draws on the cloth.
 *  @param {string} color @param {string} bg @param {{ kind?: 'button' | 'back' | 'polo', print?: (p: any, body: any) => void, ink?: any, light?: number }} [options] */
export function shirt(color, bg, { kind = 'button', print, ink, light } = {}) {
  const p = backdrop(72, 72, bg), r = ramp(color, { ink, light }), pale = rgb(color).reduce((a, b) => a + b) > 600;
  p.flat(BODY, shade(bg), { checker: true, dx: 3, dy: 3 });
  const body = p.fill(BODY, r, { folds: FOLDS, base: 0.6, amp: 0.42 });
  const left = p.fill(LEFT, r, { base: 0.66, amp: 0.4, folds: [['M13 40 Q14 33 12 28', 1.6, 0.9, -0.3], ['M18.5 37 Q19 30 17.5 24', 2.4, 1.2, -0.3]] });
  const right = p.fill(RIGHT, r, { base: 0.42, amp: 0.4, folds: [['M59 40 Q58 33 60 28', 1.6, 0.9, -0.26], ['M53.5 37 Q53 30 54.5 24', 2.2, 1, -0.2]] });
  if (print) { print(p, body); p.outline(body, r[0]); p.outline(left, r[0]); p.outline(right, r[0]); }
  p.line('M6.5 35.5 L16.6 40.8', r[1], { inside: left }); p.line('M65.5 35.5 L55.4 40.8', r[1], { inside: right }); p.line('M19.5 59 Q36 62.5 52.5 59', r[1], { inside: body });
  if (kind === 'back') {
    p.line('M20.5 23 Q36 29 51.5 23', r[0]); p.line('M33.5 28 V46 M38.5 28 V46', r[1]); p.line('M36 28 V42', r[1], { dash: 4 });
    p.fill('M25 15 Q27 12.4 30 12 Q36 11 42 12 Q45 12.4 47 15 L48.5 17.5 Q36 22 23.5 17.5 Z', r, { base: 0.82, amp: 0.3 });
    return p;
  }
  p.fill('M27 14.6 Q36 12 45 14.6 L36 24 Z', ramp(r[1]), { base: 0.3, amp: 0.3 });
  const foot = kind === 'polo' ? 40 : 63.4;
  p.fill(`M33.5 23 H38.5 V${foot} H33.5 Z`, r, { base: 0.72, amp: 0.1 });
  p.fill('M25 15 L27.5 12.6 L36 24 L29.5 29 L23 18 Z', r, { base: 0.82, amp: 0.3 }); p.fill('M47 15 L44.5 12.6 L36 24 L42.5 29 L49 18 Z', r, { base: 0.6, amp: 0.3 });
  for (const y of kind === 'polo' ? [28, 34] : [28, 36, 44, 52]) { p.set(pale ? r[0] : '#ffffff', [35, y], [36, y], [35, y + 1]); p.set(r[1], [36, y + 1]); }
  if (kind === 'button') { const pocket = p.fill('M42 32 H50 V40 L46 42.5 L42 40 Z', r, { base: 0.62, amp: 0.3 }); p.line('M43 34.5 H49', r[1], { inside: pocket }); }
  return p;
}
/** Flannel's checks: bands both ways, darker where they cross. */
export const checks = (dark, line) => (p, body) => body.forEach((v, n) => { if (!v) return; const [x, y] = p.at(n), a = (x + 1) % 10 < 4, b = (y + 2) % 10 < 4; if (a && b) p.dots[n] = rgb(dark); else if ((a || b) && (x + y) % 2) p.dots[n] = rgb(dark); else if (x % 10 === 6 || y % 10 === 5) p.dots[n] = mix(p.dots[n], line, 0.5); });
/** Batik's kawung: rings of four petals. */
export const kawung = (light, dot) => (p, body) => body.forEach((v, n) => { if (!v) return; const [x, y] = p.at(n), a = (x + 200) % 8 - 4, b = (y + 2) % 8 - 4, d = Math.abs(Math.abs(a) - Math.abs(b)), r = Math.abs(a) + Math.abs(b); if (d <= 0.5 && r > 2 && r < 8) p.dots[n] = mix(light, p.dots[n], 0.15); else if (!a && !b) p.dots[n] = rgb(dot); });

/** A canvas tote with a printed band. */
export function tote(color, bg, stripe = '#2563eb') {
  const p = backdrop(72, 72, bg), r = ramp(color), bag = 'M15 27 Q36 29.5 57 27 L60 61 Q36 66 12 61 Z';
  p.flat(bag, shade(bg), { checker: true, dx: 3, dy: 3 });
  p.fill('M27 30 C26 6 46 6 45 30', ramp(r[1]), { stroke: 3.6, base: 0.4 });
  const body = p.fill(bag, r, { base: 0.6, amp: 0.44, folds: [['M20 60 Q24 46 20 32', 2.4, 1.2, -0.3], ['M52 61 Q48 46 53 32', 3, 1.3, -0.36], ['M27 58 Q29 46 26 34', 1.6, 1, 0.22]] });
  p.line('M15 31.5 Q36 34 57 31.5', r[1], { inside: body, dash: 4 });
  p.fill('M23 33 C21 5 51 5 49 33', r, { stroke: 4, base: 0.7, amp: 0.4 });
  for (const x of [23, 49]) { p.fill(rect(x - 3, 30, 6, 7), r, { base: 0.62, amp: 0.2 }); p.line(`M${x - 1.5} 32 L${x + 1.5} 35 M${x + 1.5} 32 L${x - 1.5} 35`, r[1]); }
  const t = ramp(stripe); p.fill('M10 47 Q36 52 62 47 V54 Q36 59 10 54 Z', t, { base: 0.62, amp: 0.4, outline: false, inside: body }); p.line('M10 44.5 Q36 49.5 62 44.5', t[2], { inside: body }); p.outline(body, r[0]);
  return p;
}
/** A ceramic dripper on a glass jug. */
export function pourOver(color, bg) {
  const p = backdrop(72, 72, bg), r = ramp(color), glass = ramp('#cfe6f5', { ink: '#33536e' }), coffee = ramp('#8a4b22');
  p.flat('M14 60 H60 L66 66 H20 Z', shade(bg), { checker: true });
  p.fill('M51 42 C64 40 64 57 50 56', glass, { stroke: 3.2, base: 0.5 });
  const jug = 'M27 38 H45 L52 56 Q53 62 47 63 H25 Q19 62 20 56 Z', g = p.fill(jug, glass, { base: 0.72, amp: 0.5 });
  p.fill('M21.8 51 Q36 53 50.2 51 L51.6 56 Q52 61 47 62 H25 Q20.4 61 21 56 Z', coffee, { base: 0.42, amp: 0.5, outline: coffee[0], inside: g });
  p.line('M26 42 L23.5 49', '#ffffff', { width: 1.4 }); p.outline(g, glass[0]);
  p.fill(rect(20, 34, 32, 5, 2), r, { base: 0.62, amp: 0.4 });
  p.fill('M53 17 C63 16 62 30 49 27', r, { stroke: 3.2, base: 0.45 });
  const cone = p.fill('M16 12 H56 L43 35 H29 Z', r, { base: 0.62, amp: 0.55, folds: [['M24 14 L31 33', 1.4, 0.9, 0.3], ['M50 14 L42 33', 3, 1.4, -0.3]] });
  for (const [a, b] of [[24, 31.5], [36, 36], [48, 40.5]]) p.line(`M${a} 18 L${b} 34`, r[1], { inside: cone });
  p.fill('M16 12 Q36 6 56 12 Q36 18 16 12 Z', ramp(r[1]), { base: 0.3, amp: 0.4 }); p.fill('M21 12.4 Q36 8.6 51 12.4 Q36 16.4 21 12.4 Z', coffee, { base: 0.35, amp: 0.6 });
  return p;
}
/** A knitted hat with a pompom. */
export function beanie(color, bg, pom = '#fef3c7') {
  const p = backdrop(72, 72, bg), r = ramp(color), dome = 'M14 47 C12 26 22 16 36 16 C50 16 60 26 58 47 Z', cuff = rect(10, 44, 52, 16, 5);
  p.flat(dome + cuff, shade(bg), { checker: true, dx: 3, dy: 3 });
  const d = p.fill(dome, r, { base: 0.6, amp: 0.55, folds: [['M50 44 Q50 28 42 19', 4, 1.6, -0.22]] });
  for (const [a, q] of [[20, 25], [28, 31], [36, 36], [44, 41], [52, 47]]) p.line(`M${a} 44 Q${a} 28 ${q} 18`, r[1], { inside: d });
  for (let y = 22; y < 44; y += 3) for (const x of [24, 32, 40, 48]) if (d[y * 72 + x]) p.set(r[4], [x, y]);
  p.outline(d, r[0]);
  const c = p.fill(cuff, r, { base: 0.66, amp: 0.34 });
  for (let x = 14; x < 60; x += 4) { p.line(`M${x} 46 V58`, r[1], { inside: c }); } p.outline(c, r[0]);
  p.fill(circle(36, 12, 7.5), ramp(pom), { base: 0.62, amp: 0.6 }); p.set(ramp(pom)[1], [33, 14], [37, 9], [39, 14], [35, 17], [31, 10]);
  return p;
}
/** Headphones that go over the ears. */
export function headphones(band, cup, bg) {
  const p = backdrop(72, 72, bg), b = ramp(band, { light: 0.8 }), c = ramp(cup, { light: 0.9 });
  const arc = 'M15 44 C13 2 59 2 57 44';
  p.flat(arc, shade(bg), { checker: true, dx: 3, dy: 3, stroke: 7 }); for (const x of [8, 48]) p.flat(rect(x, 36, 16, 26, 7), shade(bg), { checker: true, dx: 3, dy: 3 });
  p.fill(arc, b, { stroke: 7, base: 0.55, amp: 0.7 }); p.line('M18.5 34 C19 9 47 9 52 27', b[4], { width: 1.1, dash: 6 });
  p.fill('M24 13.5 Q36 7.5 48 13.5 L46.5 18.5 Q36 13.5 25.5 18.5 Z', c, { base: 0.55, amp: 0.5 });
  for (const s of [0, 1]) {
    const x = (v) => (s ? 72 - v : v), q = (a, y, w, h, r) => rect(s ? 72 - a - w : a, y, w, h, r);
    p.fill(q(18, 38, 7, 21, 3), ramp(mix(band, '#000000', 0.25)), { base: 0.4, amp: 0.4 });
    p.fill(q(8, 35, 13, 27, 6), c, { base: s ? 0.42 : 0.62, amp: 0.55 });
    p.fill(q(11, 42, 7, 13, 2.5), b, { base: 0.55, amp: 0.6 }); p.set(b[4], [Math.floor(x(14.5)) - 1, 45], [Math.floor(x(14.5)) - 1, 46]);
    p.fill(q(12.5, 30, 5, 6, 1), ramp('#d4d4d8'), { base: 0.6 });
  }
  return p;
}
/** A bowl of soup on a table, from a little above. */
export function soup(bg = '#fef3c7') {
  const p = new Picture(128, 72, bg), dish = ramp('#2563eb'), white = ramp('#f1f5f9', { ink: dish[0] }), broth = ramp('#f08a24'), leaf = ramp('#22a05a');
  p.blocks(mix(bg, '#ffffff', 0.55), [0, 0, 8], [8, 8, 8], [112, 0, 8], [120, 8, 8]);
  p.flat('M0 46 H128 V72 H0 Z', '#f6c98f'); for (const y of [54, 63]) p.line(`M0 ${y} H128`, '#e3a764'); p.line('M22 46 V54 M84 46 V54 M50 54 V63 M112 54 V63 M20 63 V72 M92 63 V72', '#e3a764'); p.line('M0 46.4 H128', '#b9793c');
  p.flat('M36 62 Q66 72 104 62 L100 56 H40 Z', '#c98a4b', { checker: true, dx: 4, dy: 2 });
  p.fill('M46 58 H82 L85 66 H43 Z', dish, { base: 0.4 });
  const bowl = p.fill('M28 30 C29 52 44 63 64 63 C84 63 99 52 100 30 Z', dish, { base: 0.58, amp: 0.6, folds: [['M36 38 Q42 52 54 57', 2, 1, 0.34]] });
  p.line('M31 42 Q64 58 97 42', white[4], { inside: bowl, width: 1.6 }); for (let x = 36; x < 96; x += 8) p.fill(circle(x, 52 - Math.abs(x - 64) * 0.13, 1.6), white, { base: 0.9, outline: false, inside: bowl }); p.outline(bowl, dish[0]);
  p.fill(circle(64, 29, 37, 12), white, { base: 0.75, amp: 0.3 });
  p.fill(circle(64, 30, 32, 9.2), broth, { base: 0.52, amp: 0.55 });
  p.line('M48 31 C50 25 62 25 61 30 C60 35 74 36 76 30 C77 26 84 27 85 30', '#fffaf0', { width: 2.2 });
  for (const [x, y, k] of [[46, 27, 1], [71, 26, -1], [57, 34, 1], [80, 34, -1]]) { p.fill(`M${x - 4 * k} ${y + 1} Q${x} ${y - 4} ${x + 4 * k} ${y - 1} Q${x} ${y + 3} ${x - 4 * k} ${y + 1} Z`, leaf, { base: 0.62, amp: 0.6 }); }
  p.set('#dc2626', [52, 28], [66, 33], [67, 33], [77, 29], [40, 31], [88, 32]); p.set('#ffe9b0', [43, 33], [54, 24], [70, 23]);
  for (const [x, y] of [[50, 13], [64, 9], [78, 13]]) p.line(`M${x} ${y + 4} Q${x - 4} ${y} ${x} ${y - 4} Q${x + 4} ${y - 8} ${x} ${y - 12}`, '#ffffff', { width: 1.7 });
  return p;
}
/** Gift card designs. */
export function giftCard(kind) {
  const plain = kind === 'plain', p = new Picture(120, 75, plain ? '#f4f4f5' : kind === 'leaves' ? '#d1fae5' : '#2563eb');
  if (kind === 'confetti') {
    p.bands(['#1e40af', '#1d4ed8', '#2563eb', '#3b82f6']); const C = ['#facc15', '#f87171', '#34d399', '#ffffff', '#a78bfa'];
    [[8, 9], [22, 22], [9, 36], [25, 45], [12, 58], [28, 67], [33, 8], [50, 5], [70, 7], [88, 10], [104, 5], [97, 24], [112, 20], [106, 38], [97, 52], [113, 55], [103, 67], [30, 32], [5, 71], [90, 68]].forEach(([x, y], i) => {
      const c = ramp(C[i % 5]);
      if (i % 3 === 1) p.line(`M${x} ${y} L${x + 3} ${y + 2} L${x + 1} ${y + 5}`, c[2]); else { const k = i % 3 ? 3 : 4; p.fill(rect(x, y, k, k), c, { flat: 0.4, outline: false }); p.line(`M${x + k - 0.5} ${y + 0.5} V${y + k - 0.5} H${x + 0.5}`, c[1]); }
    });
  }
  if (kind === 'leaves') {
    p.blocks('#ecfdf5', [0, 0, 10], [110, 10, 10], [100, 0, 10], [0, 55, 10]); const g = [ramp('#10b981'), ramp('#0f8a5f'), ramp('#65a30d')];
    const leaf = (x, y, a, l, r) => { const c = Math.cos(a), t = Math.sin(a), q = (u, v) => `${x + u * c - v * t} ${y + u * t + v * c}`; p.fill(`M${q(0, 0)} Q${q(l * 0.45, -l * 0.42)} ${q(l, 0)} Q${q(l * 0.45, l * 0.42)} ${q(0, 0)} Z`, r, { base: 0.58, amp: 0.6 }); p.line(`M${q(2, 0)} L${q(l * 0.8, 0)}`, r[0], { width: 0.8 }); };
    for (const [x, y, a, l, i] of [[-4, 40, -0.5, 26, 1], [-2, 60, 0.05, 30, 0], [8, 80, -0.9, 30, 2], [124, 30, 2.7, 28, 0], [122, 12, 3.3, 26, 2], [112, -5, 2, 26, 1], [30, 82, -1.3, 24, 1], [122, 78, 3.9, 26, 1], [100, 82, 4.4, 20, 0]]) leaf(x, y, a, l, g[i]);
  }
  if (plain) { p.blocks('#fafafa', [0, 0, 10], [110, 10, 10], [100, 0, 10], [0, 55, 10], [110, 65, 10]); p.line('M5 5 H114.5 V69.5 H5 Z', '#a1a1aa'); }
  // The present in the middle.
  const box = ramp(plain ? '#e4e4e7' : kind === 'leaves' ? '#fef3c7' : '#ffffff', { ink: plain ? '#3f3f46' : kind === 'leaves' ? '#7c4a21' : '#172554' }), ribbon = ramp(plain ? '#2563eb' : kind === 'leaves' ? '#ef4444' : '#facc15');
  p.flat('M42 66 H82 L90 60 V34 H82 Z', shade(kind === 'confetti' ? '#1d4ed8' : kind === 'leaves' ? '#d1fae5' : '#f4f4f5'), { checker: true });
  p.fill(rect(43, 36, 34, 29), box, { base: 0.55, amp: 0.5 }); p.fill(rect(56.5, 36, 7, 29), ribbon, { base: 0.5, amp: 0.4 });
  p.fill(rect(40, 27, 40, 10, 1), box, { base: 0.72, amp: 0.3 }); p.fill(rect(56.5, 27, 7, 10), ribbon, { base: 0.62, amp: 0.3 });
  p.fill('M60 27 C52 27 43 24 46 17 C49 11 58 18 60 27 Z', ribbon, { base: 0.62, amp: 0.6 }); p.fill('M60 27 C68 27 77 24 74 17 C71 11 62 18 60 27 Z', ribbon, { base: 0.46, amp: 0.6 });
  p.line('M50 19.5 Q55 21 58 25 M70 19.5 Q65 21 62 25', ribbon[0], { width: 0.8 }); p.fill(rect(57, 23, 6, 6, 2), ribbon, { base: 0.7 });
  return p;
}
