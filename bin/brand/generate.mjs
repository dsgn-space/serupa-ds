// A light and a dark theme from one brand color (I5). Pure: give it the shipped tokens.json and a color, get CSS.
//
// The brand's eleven shades (50 to 950) are made in OKLCH from the color's hue and chroma, at the lightness of the
// shipped palette's steps, each clipped into sRGB. The color itself takes the step nearest its own lightness, so the
// brand shows as given. Then each brand alias takes the shade that passes its contrast, the same pairs
// tools/test/foundation.mjs checks the shipped themes with:
//
//   light  surface-brand    the color itself when it passes, else the lightest of 500 to 800: white text at 4.5:1,
//                           4.5:1 on the surface, on surface-sunken and on the tints (surface-brand-subtle and the status
//                           ones, where it's a Badge's or an Alert link's text), and a hover one step darker that passes too (and 4.5:1 on
//                           surface-brand-subtle, brand 50); held down, surface-brand steps once more (surface-brand-pressed);
//                           surface-brand-subtle takes brand 100 on hover and 200 held down, where the hover text keeps 4.5:1
//          focus-ring       the lightest of 400 to 800 at 3:1 on the surface, on a popover and on surface-brand-subtle
//          more contrast    surface-brand the lightest of 600 to 900 at 7:1 on the surface and on brand 50, hover a step
//                           darker; focus ring the lightest at 4.5:1
//          text-brand       surface-brand itself: the shade is picked to pass as text too
//   dark   surface-brand    the light theme's, lightened as far as 3:1 on a raised card (zinc-800) asks, and a touch more,
//                           with white text, so a button is the same color in both modes; hover and held down are the
//                           light theme's, lightened as much
//          text-brand       the darkest of 500 to 200 at 4.5:1 on zinc-900, zinc-950, zinc-800 and the tints, with a
//                           hover one step lighter that passes too
//          more contrast    as before 18.0.0: surface-brand the darkest of 400 to 100 at 7:1, with brand 950 text on it
//
// Every other alias is copied from the blue theme of the same mode, so the neutrals, the status colors and the
// shadows are the system's own. A color too light or too dark for any step to pass is an error, with the reason.

// The contrast pairs (from tools/tokens/contrast-pairs.mjs) that a brand alias is in, plus the 7:1 that more contrast
// promises. "more:" names the more-contrast value of the alias.
/** @type {[string, string, number][]} */
const PAIRS_FOR_BRAND = [
  ['fg', 'bg-brand-subtle', 4.5], ['fg-on-brand', 'bg-brand', 4.5], ['fg-on-brand', 'bg-brand-hover', 4.5],
  ['bg-brand', 'bg', 3], ['bg-brand', 'bg-raised', 3], ['bg-brand', 'bg-sunken', 3], ['bg-brand', 'bg-overlay', 3],
  ['fg-brand', 'bg', 4.5], ['fg-brand-hover', 'bg', 4.5], ['focus-ring', 'bg', 3],
  ['fg-brand', 'bg-raised', 4.5], ['fg-brand', 'bg-sunken', 4.5], ['fg-brand', 'bg-overlay', 4.5],
  ['fg-brand-hover', 'bg-raised', 4.5], ['fg-brand-hover', 'bg-sunken', 4.5], ['fg-brand-hover', 'bg-brand-subtle', 4.5], ['fg-brand', 'bg-brand-subtle', 4.5],
  ['fg-on-brand', 'bg-brand-pressed', 4.5], ['fg-brand-hover', 'bg-brand-subtle-hover', 4.5], ['fg-brand-pressed', 'bg-brand-subtle-pressed', 4.5], ['bg-brand', 'bg-raised', 3], ['border-brand', 'bg-raised', 3], ['border-brand', 'bg-overlay', 3], ['more:fg-on-brand', 'more:bg-brand-pressed', 4.5],
  ['fg-link-visited', 'bg-raised', 4.5], ['fg-link-visited', 'bg-sunken', 4.5],
  ['focus-ring', 'bg-raised', 3], ['focus-ring', 'bg-overlay', 3], ['focus-ring', 'bg-brand-subtle', 3], ['focus-ring', 'bg-control', 3], ['fg-brand', 'bg-control', 4.5],
  ['more:fg-brand', 'bg-raised', 7], ['more:fg-brand', 'bg-brand-subtle', 7], ['more:fg-brand-hover', 'bg-raised', 7],
  ['more:fg-on-brand', 'more:bg-brand', 4.5], ['more:fg-on-brand', 'more:bg-brand-hover', 4.5], ['more:focus-ring', 'bg-raised', 3],
];

const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
// Chroma at each step, as a share of the color's own (peaks at 600, like the shipped hues).
const CHROMA = [0.06, 0.13, 0.24, 0.43, 0.67, 0.87, 1, 0.99, 0.81, 0.6, 0.37];
// The aliases the brand sets; every other one is copied.
export const BRAND_ALIASES = ['bg-brand', 'bg-brand-hover', 'bg-brand-pressed', 'bg-brand-subtle', 'bg-brand-subtle-hover', 'bg-brand-subtle-pressed', 'bg-selected', 'bg-selected-hover', 'bg-selected-pressed', 'fg-on-brand', 'fg-brand', 'fg-brand-hover', 'fg-brand-pressed', 'border-brand', 'focus-ring', 'fg-link-visited'];

// --- color math: sRGB hex <-> OKLCH (Björn Ottosson's OKLab), WCAG 2.2 contrast ---
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
/** @returns {[number, number, number] | null} */
export function parseHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return /** @type {[number, number, number]} */ ([0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
}
const hexOf = (rgb) => '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('');
function rgbToOklch([r, g, b]) {
  [r, g, b] = [r, g, b].map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function oklchToLinear([L, C, h]) {
  const A = C * Math.cos((h * Math.PI) / 180), B = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (lin) => lin.every((c) => c >= -1e-4 && c <= 1 + 1e-4);
// The color at this lightness and hue with as much of the chroma as sRGB can show.
function clip([L, C, h]) {
  let lo = 0, hi = C;
  if (inGamut(oklchToLinear([L, C, h]))) lo = C;
  else for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (inGamut(oklchToLinear([L, mid, h]))) lo = mid; else hi = mid; }
  return hexOf(oklchToLinear([L, lo, h]).map((c) => toGam(Math.min(1, Math.max(0, c)))));
}
export const oklchOf = (hex) => rgbToOklch(parseHex(hex));
const lum = (hex) => { const [r, g, b] = parseHex(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// A translucent #rrggbbaa drawn over an opaque color, as the screen shows it; an opaque color is itself.
export const over = (top, under) => {
  const t = top.replace(/^#/, '');
  if (t.length < 8) return top;
  const al = parseInt(t.slice(6, 8), 16) / 255, u = parseHex(under), c = parseHex(`#${t.slice(0, 6)}`);
  return hexOf(c.map((v, i) => v * al + u[i] * (1 - al)));
};
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// --- a dark theme's fills ---
// A dark theme fills with the light theme's own shade, so a primary button is the same color in both: lightened in
// OKLCH (hue and chroma kept) as far as 3:1 on a raised dark card asks, and at least DARK_LIFT, and white text keeps
// 4.5:1. Hover and held down are the light theme's too, lightened by the same amount.
export const FILL_ON_RAISED = 3.05;
// Every dark fill is at least this much lighter (OKLCH L) than its light theme's, as Apple's system colors are a touch
// brighter in dark (0.01 to 0.04), unless the text on it would fall under 4.5:1: then it goes as far as that allows.
export const DARK_LIFT = 0.02;
/** How much lighter (OKLCH L) a light theme's fill is in a dark theme: as far as 3:1 on the raised surface asks, and
 *  at least DARK_LIFT while the text on it (white unless given) keeps 4.5:1. */
export function darkFillShift(hex, raised, on = '#ffffff') {
  const [L, C, h] = oklchOf(hex);
  const at = (d) => (d ? clip([L + d, C, h]) : hex);
  const step = (d, by) => Math.round((d + by) * 1e4) / 1e4;
  let d = 0;
  while (d < 0.5 && contrast(at(d), raised) < FILL_ON_RAISED) d = step(d, 0.0005);
  let lift = Math.max(d, DARK_LIFT);
  while (lift > d && contrast(on, at(lift)) < 4.5) lift = step(lift, -0.0005);
  return Math.max(lift, d);
}
/** The color, this much lighter. */
export function lighter(hex, d) {
  if (!d) return hexOf(parseHex(hex));
  const [L, C, h] = oklchOf(hex);
  return clip([L + d, C, h]);
}

// --- the shipped tokens ---
const ref = (v) => /^\{(.+)\}$/.exec(String(v))?.[1];
/** The shipped tokens.json, read for what a theme needs: palette hex values and every alias per theme. */
export function readTokens(tokens) {
  const color = tokens.color.tokens;
  const multi = (x) => x.value && typeof x.value === 'object' && Object.keys(x.value).length > 1;
  const palette = new Map(color.filter((x) => !multi(x)).map((x) => [x.name, typeof x.value === 'object' ? Object.values(x.value)[0] : x.value]));
  const aliases = color.filter(multi);
  return { palette, aliases, radius: new Set(tokens.radius.tokens.map((x) => x.name)) };
}

/** The brand's shades, 50 to 950, as hex. The lightness of each step is the shipped blue's. */
export function ramp(hex, palette) {
  const [L, C, h] = oklchOf(hex);
  const target = STEPS.map((s) => oklchOf(palette.get(`blue-${s}`))[0]);
  const out = STEPS.map((s, i) => clip([target[i], C * CHROMA[i], h]));
  // The color takes the step nearest its own lightness.
  let near = 0;
  target.forEach((t, i) => { if (Math.abs(t - L) < Math.abs(target[near] - L)) near = i; });
  out[near] = hexOf(parseHex(hex));
  return { shades: Object.fromEntries(STEPS.map((s, i) => [s, out[i]])), seedStep: STEPS[near], hue: h, chroma: C };
}

const NAME = /^[a-z][a-z0-9]{0,23}$/;

/**
 * A brand's light and dark themes as CSS, to load after tokens.css.
 * @param {{ name: string, color: string, tokens: any }} o
 * @returns {{ css: string, shades: Record<string,string>, themes: Record<string, Record<string,string>>, picks: object }}
 */
export function brandTheme({ name, color, tokens }) {
  if (!NAME.test(String(name))) throw new Error(`the name "${name}" can't be a theme name: use lowercase letters and digits, starting with a letter (such as acme)`);
  if (!parseHex(color)) throw new Error(`"${color}" isn't a color: give a hex value, such as #0f766e`);
  const { palette, aliases } = readTokens(tokens);
  const shipped = new Set(tokens.$extensions?.['com.serupa']?.themes?.map((t) => t.id.replace(/-(light|dark)$/, '')) ?? ['blue', 'violet', 'emerald']);
  if (shipped.has(name)) throw new Error(`"${name}" is a theme Serupa ships: pick another name`);
  if (palette.has(`${name}-500`) || palette.has(name)) throw new Error(`"${name}" is a palette color's name (--${name}-500): pick another name`);

  const { shades, seedStep, hue } = ramp(color, palette);
  const S = (s) => shades[s];
  const base = (mode) => Object.fromEntries(aliases.map((x) => [x.name, x.value[`blue-${mode}`]]));
  const hexAt = (v, own) => { const r = ref(v); if (!r) return v; if (own[r] !== undefined) return hexAt(own[r], own); const m = /^(.+)-(\d+)$/.exec(r); if (m && m[1] === name) return shades[m[2]]; return palette.get(r); };
  const picks = {};
  const fail = (mode, what) => { throw new Error(`${color} can't make a ${mode} theme: no shade of it gives ${what}. Try a color with more contrast against ${mode === 'light' ? 'white' : 'black'}.`); };

  for (const mode of ['light', 'dark']) {
    const b = base(mode);
    const page = hexAt(b.bg, b), surface = hexAt(b['bg-raised'], b), overlay = hexAt(b['bg-overlay'], b), raised = overlay, muted = hexAt(b['bg-sunken'], b);
    // The field fill is translucent in dark: it is checked as drawn over each surface it can sit on.
    const fields = [page, surface, overlay, muted].map((under) => over(hexAt(b['bg-control'], b), under));
    const light = mode === 'light';
    // White on every fill. Only a dark theme with more contrast, whose fill is a light shade, takes brand 950.
    const on = palette.get('white'), onMore = light ? on : S('950');
    // When a very bright saturated seed (like #ffff00) pins step 50, keep surface-brand-subtle at a soft tint chroma
    // rather than neon yellow so badges and selected rows remain readable and chroma-monotonic.
    // Hover is the next step on (100, 900 in dark) and held down the one after (200, 800).
    const [L50, C50, h50] = oklchOf(S('50')), [L100, C100, h100] = oklchOf(S('100')), [L200, C200, h200] = oklchOf(S('200'));
    const subtleVal = light && C50 > 0.05 ? clip([L50, 0.03, h50]) : `{${name}-${light ? '50' : '950'}}`;
    const subtleHoverVal = light && C100 > 0.08 ? clip([L100, 0.05, h100]) : `{${name}-${light ? '100' : '900'}}`;
    const subtleHeldVal = light && C200 > 0.12 ? clip([L200, 0.08, h200]) : `{${name}-${light ? '200' : '800'}}`;
    const subtle = hexAt(subtleVal, b), subtleHover = hexAt(subtleHoverVal, b), subtleHeld = hexAt(subtleHeldVal, b);
    // Light themes look from light to dark, dark themes from dark to light; hover is the next shade on.
    const order = (from, to) => { const a = STEPS.slice(STEPS.indexOf(from), STEPS.indexOf(to) + 1); return light ? a : a.reverse(); };
    const next = (s) => STEPS[STEPS.indexOf(s) + (light ? 1 : -1)];
    // Held down, a step past hover, stopping at the end of the scale.
    const held = (s) => next(s) ?? s;
    // A link is brand text, on the page and on a muted panel (GR327: #16a34a passed on white, not on zinc-50).
    // It's text on the tints too: its own (a primary Badge, a selected tag) and the status ones (a link in an Alert).
    const tints = [subtle, ...['bg-info-subtle', 'bg-success-subtle', 'bg-warning-subtle', 'bg-danger-subtle'].map((n) => hexAt(b[n], b))];
    // In light the fill is the text shade too, so it carries white text; in dark the fill is worked out below. A text
    // action in a field (Input's Apply) is brand text too, so it needs 4.5:1 on the field.
    const okText = (s) => (!light || contrast(on, S(s)) >= 4.5) && contrast(S(s), surface) >= 4.5 && contrast(S(s), muted) >= 4.5 && contrast(S(s), overlay) >= 4.5 && contrast(S(s), page) >= 4.5 && fields.every((x) => contrast(S(s), x) >= 4.5)
      && tints.every((x) => contrast(S(s), x) >= 4.5);
    const passes = (s) => !!s && !!next(s) && okText(s) && okText(next(s)) && contrast(S(next(s)), subtle) >= 4.5 && contrast(S(next(s)), subtleHover) >= 4.5 && contrast(S(next(s)), subtleHeld) >= 4.5 && (!light || contrast(on, S(held(next(s)))) >= 4.5);
    // The color itself when it passes, so the buttons are the brand's own; for a near-black seed (950) use 900 in light
    // mode so a black brand doesn't collapse to the same mid-grey 500 as #808080.
    const cands = order(light ? '500' : '200', light ? '900' : '500');
    const seedCand = light && seedStep === '950' ? '900' : seedStep;
    const primary = cands.includes(seedCand) && passes(seedCand) ? seedCand : cands.find(passes);
    if (!primary) fail(mode, light ? 'white text at 4.5:1 and 4.5:1 on the white page, with a hover that passes too' : 'text at 4.5:1 on the dark page, with a hover that passes too');
    // A dark theme's fills: the light theme's, each lightened as far as 3:1 on a raised card asks of the first.
    const lp = picks.light?.primary;
    const lightFills = light ? null : [lp, STEPS[STEPS.indexOf(lp) + 1], STEPS[STEPS.indexOf(lp) + 2] ?? STEPS[STEPS.indexOf(lp) + 1]];
    const shift = light ? 0 : darkFillShift(S(lp), raised);
    const fills = light ? [`{${name}-${primary}}`, `{${name}-${next(primary)}}`, `{${name}-${held(next(primary))}}`] : lightFills.map((x) => lighter(S(x), shift));
    // The ring goes round a field and round an action inside one, so it needs 3:1 on the field's fill too, on every surface.
    const ring = (need) => (s) => contrast(S(s), page) >= need && contrast(S(s), surface) >= need && contrast(S(s), overlay) >= need && contrast(S(s), subtle) >= need && fields.every((x) => contrast(S(s), x) >= need);
    const focus = order(light ? '400' : '200', light ? '800' : '600').find(ring(3));
    if (!focus) fail(mode, 'a focus ring at 3:1 on the surface');
    const strong = (s) => contrast(S(s), surface) >= 7 && contrast(S(s), subtle) >= 7 && contrast(onMore, S(s)) >= 4.5;
    const more = order(light ? '600' : '100', light ? '900' : '400').find((s) => strong(s) && strong(next(s)));
    if (!more) fail(mode, 'a stronger primary at 7:1 for more contrast');
    const moreFocus = order(light ? '500' : '100', light ? '900' : '500').find(ring(4.5)) || more;
    // A visited link stays a hue apart: violet, or fuchsia when the brand is violet-ish (as the violet theme does).
    const violetHue = oklchOf(palette.get('violet-600'))[2];
    const dist = Math.min(Math.abs(hue - violetHue), 360 - Math.abs(hue - violetHue));
    const visited = dist < 30 ? (light ? '{fuchsia-700}' : '{fuchsia-300}') : b['fg-link-visited'];
    picks[mode] = { primary, hover: next(primary), focus, more, moreHover: next(more), moreFocus, ...(light ? {} : { fill: fills[0], fillFrom: lp }) };
    Object.assign(b, {
      'bg-brand': fills[0], 'bg-brand-hover': fills[1], 'bg-brand-pressed': fills[2],
      'bg-brand-subtle': subtleVal, 'bg-brand-subtle-hover': subtleHoverVal, 'bg-brand-subtle-pressed': subtleHeldVal,
      'bg-selected': subtleVal, 'bg-selected-hover': subtleHoverVal, 'bg-selected-pressed': subtleHeldVal,
      'fg-on-brand': '{white}', 'fg-brand': `{${name}-${primary}}`, 'fg-brand-hover': `{${name}-${next(primary)}}`, 'fg-brand-pressed': `{${name}-${held(next(primary))}}`,
      // The brand edge is the fill's own shade: in light the fill is the text shade, 4.5:1 on the page, so 3:1 is met.
      'border-brand': fills[0], 'focus-ring': `{${name}-${focus}}`, 'fg-link-visited': visited,
      'srp-more-bg-brand': `{${name}-${more}}`, 'srp-more-bg-brand-hover': `{${name}-${next(more)}}`, 'srp-more-bg-brand-pressed': `{${name}-${held(next(more))}}`,
      'srp-more-fg-on-brand': light ? '{white}' : `{${name}-950}`, 'srp-more-fg-brand': `{${name}-${more}}`, 'srp-more-fg-brand-hover': `{${name}-${next(more)}}`, 'srp-more-fg-brand-pressed': `{${name}-${held(next(more))}}`,
      'srp-more-border-brand': `{${name}-${more}}`, 'srp-more-focus-ring': `{${name}-${moreFocus}}`,
    });
    picks[mode].values = b;
  }

  const themes = {};
  for (const mode of ['light', 'dark']) {
    const own = picks[mode].values;
    themes[`${name}-${mode}`] = Object.fromEntries(Object.keys(own).map((k) => [k, hexAt(own[k], own)]));
  }
  // Every brand-color pair the shipped themes are held to, checked again on the result.
  const low = [];
  for (const [th, v] of Object.entries(themes)) for (const [fg, bg, need] of PAIRS_FOR_BRAND) {
    const pick = (n) => v[n.replace(/^more:/, 'srp-more-')] ?? v[n];
    // A translucent fill (bg-control) is checked as drawn over each surface it sits on.
    for (const under of bg === 'bg-control' ? ['bg', 'bg-raised', 'bg-overlay', 'bg-sunken'] : [null]) {
      const back = under ? over(pick(bg), pick(under)) : pick(bg), r = contrast(over(pick(fg), back), back);
      if (r < need - 1e-9) low.push(`${th}: ${fg} on ${bg}${under ? ` over ${under}` : ''} ${r.toFixed(2)}:1 (needs ${need})`);
    }
  }
  if (low.length) throw new Error(`${color} doesn't make themes that pass: ${low.join('; ')}`);

  const v = (x) => { const r = ref(x); return r ? `var(--${r})` : x; };
  const block = (sel, own) => `${sel} {\n${Object.entries(own).map(([k, x]) => `  --${k}: ${v(x)};\n`).join('')}}\n`;
  const L = picks.light.values, D = picks.dark.values;
  const pair = Object.fromEntries([...BRAND_ALIASES, 'srp-more-bg-brand', 'srp-more-bg-brand-hover', 'srp-more-bg-brand-pressed', 'srp-more-fg-on-brand', 'srp-more-fg-brand', 'srp-more-fg-brand-hover', 'srp-more-fg-brand-pressed', 'srp-more-border-brand', 'srp-more-focus-ring']
    .map((k) => [k, `light-dark(${v(L[k])}, ${v(D[k])})`]));
  const css = [
    `/* ${name}: a Serupa theme from ${hexOf(parseHex(color))} (${name}-${seedStep}), made by serupa-brand. Load it after tokens.css, then\n`,
    `   set data-theme="${name}-light" or "${name}-dark" (or data-brand="${name}" with data-mode). */\n`,
    // In tokens.css's layer, after it: the more-contrast and forced-colors rules there still win, as for a shipped theme.
    '@layer srp.tokens {\n',
    `:root {\n${STEPS.map((s) => `  --${name}-${s}: ${shades[s]};\n`).join('')}}\n`,
    block(`[data-theme="${name}-light"]`, L),
    block(`[data-theme="${name}-dark"]`, D),
    block(`:root[data-brand="${name}"]:not([data-theme]), [data-brand="${name}"]:not([data-theme])`, pair),
    block(`:is([data-theme^="${name}-"], [data-brand="${name}"]) [data-mode]:not([data-theme], [data-brand])`, pair),
    '}\n',
  ].join('');
  return { css, shades, themes, picks: { light: { ...picks.light, values: undefined }, dark: { ...picks.dark, values: undefined } } };
}
