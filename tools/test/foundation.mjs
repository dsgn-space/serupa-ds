// Foundation audit: checks that the system stays self-contained and that everything reads its tokens.
//
//   node tools/test/foundation.mjs [project dir]
//
// Checks
//   1. tokens.json: token names are unique and valid, and plain values hold no var().
//   2. bundle.css stays under 2 MB.
//   3. Every var(--x) in bundle.css names a real token (or a --srp-* internal variable), with no fallback value:
//      tokens.css always loads first, so a fallback would only be a second copy of the token to keep in step.
//      (That component styles read every color through a component token is the Stylelint rule
//      serupa/color-through-component-token.)
//   4. No utility class writes out a value that a token already holds (it should read the token).
//   5. Component styles use no values except tokens and the few listed in ALLOWED_COMPONENT_LITERALS.
//   6. Nothing loads from another server (no http(s) URLs or @import in the shipped CSS/JS).
//   7. tokens.json is exactly what tools/tokens/source.mjs makes from the source, tokens/serupa.tokens.json (and the
//      source turns back into itself), and tokens.css what tools/tokens/build.mjs makes from tokens.json (npm run tokens if not).
//   8. Text, control and focus colors pass WCAG contrast in every theme.
//   9. Responsive variants switch at the screen-* breakpoints.
//  10. base.css reads tokens only.
//  11. One version everywhere (tools/release.mjs --check).
//  12. Every stylesheet puts its rules in the srp.* cascade layers, declared in one order.
//  13. Every width in a media query in src/ (CSS and matchMedia) is a screen-* value (max-width may be value - 0.02px or - 1px).
//  14. One brand list: theme.js, debug.js's Theme panel, the ThemeBrand type, Storybook's toolbar and the tests' theme lists follow tokens.json.
//  15. Hover styles only inside @media (hover: hover).
//  16. Floating layers don't print; background-only states have a forced-colors fallback.
//  17. Every srp-* class a component stylesheet styles is one the code can produce.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { HERE, projectArg, report, done } from './lib.mjs';
import { PAIRS, FILL_SURFACES, CONTROL_SURFACES, BRIGHT_WHITE, BRIGHT_WHITE_FLOOR } from '../tokens/contrast-pairs.mjs';
import { toSource, fromSource } from '../tokens/source.mjs';
import { THEMES as SHOWN_THEMES } from '../design-qa.mjs';
import { isDeepStrictEqual } from 'node:util';

const P = projectArg();
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });
const read = (f) => fs.readFileSync(path.join(P, f), 'utf8');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
// A var(...) with up to three levels of nested parentheses.
const VAR = String.raw`var\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\)`;

const t = JSON.parse(read('tokens.json'));
const cssRaw = read('dist/bundle.css');
const css = stripComments(cssRaw);
const js = read('dist/serupa.iife.js');

const first = (v) => (v && typeof v === 'object' ? Object.values(v)[0] : v);
const groups = Object.fromEntries(Object.entries(t).filter(([, v]) => v && typeof v === 'object' && Array.isArray(v.tokens)));
const all = Object.values(groups).flatMap((g) => g.tokens);
const TV = new Map(all.map((x) => [x.name, String(first(x.value))]));
const FAM = new Set(Object.keys(t.type.families).map((k) => 'font-' + k));
for (const g of t.type.groups) for (const s of g.styles) FAM.add('text-' + s.name);
const isToken = (n) => TV.has(n) || FAM.has(n);
// Variables an app sets, always read with a fallback: --font-heading, which Serupa leaves unset, an app's own heading face
// (foundations.md, "Your own heading face"), in front of --font-sans so each language's stack still follows it.
// --surface-behind, the fill behind a ring (foundations.md, "The fill behind a ring"), which the page and every surface
// set, so Avatar's and Badge's rings match what they sit on; read in front of the ring token's default.
const HOOKS = new Set(['font-heading', 'surface-behind']);

// 1. tokens.json
const names = all.map((x) => x.name);
const dupes = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))].sort();
check('tokens.json: token names are unique', !dupes.length, dupes.join(', '));
const badn = names.filter((n) => !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(n));
check('tokens.json: token names use letters, digits, - _ .', !badn.length, badn.slice(0, 10).join(', '));
const badv = Object.entries(groups).filter(([k]) => k !== 'color').flatMap(([, g]) => g.tokens).filter((x) => String(first(x.value)).includes('var(')).map((x) => x.name);
check('tokens.json: values are plain values (no var())', !badv.length, badv.slice(0, 10).join(', '));

// 2. size
const size = fs.statSync(path.join(P, 'dist', 'bundle.css')).size;
check('bundle.css is under 2 MB', size < 2 * 1024 * 1024, `${(size / 1048576).toFixed(2)} MB`);

// component tokens (src/components/<Name>/<name>.tokens.json): their CSS variables are overrides with a default
const COMP = new Map();   // css var name (without --) -> [file, token]
for (const c of fs.readdirSync(path.join(P, 'src', 'components')).sort()) {
  for (const f of fs.readdirSync(path.join(P, 'src', 'components', c)).filter((f) => f.endsWith('.tokens.json')).sort()) {
    const rel = `src/components/${c}/${f}`;
    const walk = (tree) => {
      for (const [k, v] of Object.entries(tree)) {
        if (k.startsWith('$') || !v || typeof v !== 'object') continue;
        if ('$value' in v) COMP.set(v.$extensions['com.serupa'].cssVar.slice(2), [rel, v]);
        else walk(v);
      }
    };
    walk(JSON.parse(read(rel)));
  }
}

// A state's color is a step from the one before it in every theme: X-hover differs from X, and X-pressed from
// X-hover (or from X, when there's no hover). Carousel's dot-hover was text-muted over a dot of border-control, the
// same zinc in all 34 themes, so a dot under the pointer didn't change.
const colorOf = new Map(groups.color.tokens.map((x) => [x.name, x.value]));
const inTheme = (name, theme) => {
  for (let n = name, i = 0; i < 12; i++) {
    const v = colorOf.get(n);
    if (!v || typeof v !== 'object') return n;
    const x = String(v[theme] ?? Object.values(v)[0]);
    const ref = /^\{(.+)\}$/.exec(x);
    if (!ref) return x.toLowerCase();
    n = ref[1];
  }
  return name;
};
const goingPressed = (name, tok) => name.endsWith('-pressed') && !!tok.$deprecated;
const STATE_THEMES = Object.keys(colorOf.get('fg') || {});
const sameAs = [];
for (const [cssVar, [rel, v]] of COMP) {
  const m = /^(.*?)(?:-(hover|pressed))$/.exec(cssVar);
  if (!m || typeof v.$value !== 'string' || !v.$value.startsWith('{color.')) continue;
  // A state laid over the item as a layer (its description says so) adds to the color under it, so it may name the same token.
  if (/^The layer laid over/.test(v.$description ?? '')) continue;
  // A pressed color on its way out: a held part keeps the fill it has, and the token only shows where it's set.
  if (goingPressed(cssVar, v)) continue;
  const before = (m[2] === 'pressed' && COMP.has(`${m[1]}-hover`) ? `${m[1]}-hover` : m[1]);
  const b = COMP.get(before);
  if (!b || typeof b[1].$value !== 'string' || !b[1].$value.startsWith('{color.')) continue;
  const [x, y] = [v.$value.slice(7, -1), b[1].$value.slice(7, -1)];
  const equal = STATE_THEMES.filter((th) => inTheme(x, th) === inTheme(y, th));
  if (equal.length) sameAs.push(`${rel}: --${cssVar} (${x}) is --${before} (${y}) in ${equal.length} of ${STATE_THEMES.length} themes`);
}
check('component tokens: a hover or pressed color differs from the state before it in every theme', !sameAs.length, sameAs.join('; '));
const baseFile = path.join(P, 'design-tokens', 'serupa.tokens.json');
const DT_BASE = fs.existsSync(baseFile) ? JSON.parse(fs.readFileSync(baseFile, 'utf8')) : {};
// A shared token with no DTCG type (a keyword, a gradient) is in css-values.json instead, under its own name.
const cssOnlyFile = path.join(P, 'design-tokens', 'css-values.json');
const CSS_ONLY = fs.existsSync(cssOnlyFile) ? JSON.parse(fs.readFileSync(cssOnlyFile, 'utf8')) : {};
const ALIASES = new Set(groups.color.tokens.filter((x) => x.value && typeof x.value === 'object' && Object.keys(x.value).length > 1).map((x) => x.name));
function compDefault(tok) {
  const v = tok.$value;
  // A number the component owns outright, such as the opacity a solid fill takes on hover (88%) and pressed (76%):
  // no shared token stands behind it, so the CSS default is the number itself.
  if (typeof v === 'number' && tok.$type === 'number') return String(v);
  if (v && typeof v === 'object') return v.alpha === 0 ? 'transparent' : null;
  const [grp, name] = [v.slice(1, -1).split('.')[0], v.slice(1, -1).split('.').slice(1).join('.')];
  if (grp === 'color') return ALIASES.has(name) || TV.has(name) ? `var(--${name})` : null;
  const node = (DT_BASE[grp] || {})[name];
  if (!node) return (CSS_ONLY[grp] || {})[name] ? `var(--${name.replace(/[\\.]/g, '\\$&')})` : null;
  return `var(--${node.$extensions['com.serupa'].cssVar.slice(2).replace(/[\\.]/g, '\\$&')})`;
}
const norm = (v) => v.trim().replace(/^"|"$/g, '').replace(/"/g, "'").replace(/\s+/g, ' ');

// 3. var() references, with no fallback on a shared token
const missing = new Set(), withFallback = new Set();
for (const m of css.matchAll(/var\(--([A-Za-z0-9\\._-]+)(?:,\s*((?:[^()]|\((?:[^()]|\([^()]*\))*\))*))?\)/g)) {
  const n = m[1].replace(/\\/g, '');
  if (n.startsWith('srp-') || COMP.has(n) || HOOKS.has(n)) continue;
  if (!isToken(n)) { missing.add(n); continue; }
  if (m[2] != null) withFallback.add(`${n}, ${m[2].trim().slice(0, 30)}`);
}
check('bundle.css: every var() names a token', !missing.size, [...missing].sort().slice(0, 15).join(', '));
check('bundle.css: shared tokens are read with no fallback value', !withFallback.size, [...withFallback].sort().slice(0, 10).join('; '));

// 3b. component tokens: each refers to a shared token, is used, and every use carries exactly its default
const badRef = [], unused = [], wrong = [];
for (const [n, [, tok]] of COMP) {
  const d = compDefault(tok);
  if (d == null) { badRef.push(`${n} → ${JSON.stringify(tok.$value)}`); continue; }
  // Read with no default only as the origin of a relative color (oklch(from var(--x) …)): there, unset is the point.
  const uses = [...css.matchAll(new RegExp(String.raw`var\(--${esc(n)}(?:,\s*((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*))?\)`, 'g'))].filter((m) => !(m[1] == null && /\bfrom\s+$/.test(css.slice(Math.max(0, m.index - 8), m.index)))).map((m) => m[1]);
  if (!uses.length && !tok.$deprecated) unused.push(n);   // a deprecated token may have no effect until it's removed
  // An internal --srp- variable may stand in front of the default (var(--srp-x, default)): one the component works out
  // from another token, such as a hover color from a background that was set (Button, 176).
  // A renamed token's old name, deprecated, stands there too until it's removed (var(--new, var(--old, default))).
  const unwrap = (v) => { const m = /^var\(--([\w-]+),\s*([\s\S]*)\)$/.exec(v.trim()); return m && (m[1].startsWith('srp-') || HOOKS.has(m[1]) || COMP.get(m[1])?.[1].$deprecated) ? m[2] : v; };
  // What stands behind a pressed color on its way out is the fill the part already has, not a default of its own.
  if (goingPressed(n, tok)) continue;
  for (const fb of uses) if (fb == null || norm(unwrap(fb)) !== norm(d)) wrong.push(`${n}: CSS default ${String(fb).trim().slice(0, 50)} ≠ ${d}`);
}
if (COMP.size) {
  check(`component tokens: all ${COMP.size} refer to shared tokens`, !badRef.length, badRef.slice(0, 8).join('; '));
  check('component tokens: every one is used, with exactly the default its tokens file gives', !unused.length && !wrong.length, [...(unused.length ? ['unused: ' + unused.join(', ')] : []), ...wrong.slice(0, 8)].join('; '));
}

// 3c. that component styles read colors through their component tokens is a Stylelint rule
// (serupa/color-through-component-token, tools/lint/stylelint-serupa.mjs), so the editor shows it.

// 4. literal values that a token holds
const EXCEPT = /^-?(shadow|inset-shadow|text-shadow|drop-shadow|rounded(-[a-z]+)?-full)\b/;   // documented exceptions
const lit = [];
for (const m of css.matchAll(/(?:(?<=\} )|(?<=\*\/ )|^)\.(-?[a-z0-9-]+(?:\\[./][0-9a-z]+)?) \{([^{}]*)\}/gm)) {
  const cls = m[1].replace(/\\/g, ''), body = m[2];
  if (cls.startsWith('srp-') || EXCEPT.test(cls)) continue;
  const outside = body.replace(new RegExp(VAR, 'g'), '');
  const parts = cls.replace(/^-/, '').split('-');
  const cands = new Set();
  for (let i = 0; i < parts.length; i++) { cands.add(parts.slice(i).join('-')); cands.add('spacing-' + parts.slice(i).join('-')); }
  const fm = /-(\d+)\/(\d+)$/.exec(cls);
  if (fm) cands.add(`sizing-${fm[1]}-${fm[2]}`);
  for (const n of cands) {
    const v = TV.get(n);
    if (v && !['0', '1', 'none', 'auto', '0px', '100%'].includes(v) && new RegExp(String.raw`(?<![\w.-])${esc(v)}(?![\w.%])`).test(outside)) lit.push(`.${cls} writes ${v} (${n})`);
  }
}
check('utilities: no class writes out a value its token holds', !lit.length, lit.slice(0, 10).join('; '));

// 5. components
const ALLOWED_COMPONENT_LITERALS = new Set(['0', '1em']);   // 0 = none/off, 1em = an icon box that follows its own font size; an opacity of 1 and a number token as a percentage pass too
const comp = [...css.matchAll(/[^{}]*\.srp-[^{}]*\{[^{}]*\}/g)].map((m) => m[0]).join('\n');
const bad = new Set();
for (const [, prop, val] of comp.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)) {
  if (prop.startsWith('--srp')) continue;
  if (['opacity', 'fill-opacity', 'stroke-opacity'].includes(prop) && val.trim() === '1') continue;   // shown in full, as 0 is hidden
  // A number token as a percentage, for color-mix(): calc(var(--badge-hover-layer, 0.1) * 100%).
  const VAR_RE = String.raw`var\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)`;
  const outside = val.replace(new RegExp(String.raw`calc\(\s*${VAR_RE}\s*\*\s*100%\s*\)`, 'g'), '').replace(new RegExp(VAR_RE, 'g'), '');
  for (const [num] of outside.matchAll(/(?<![\w#-])-?\d*\.?\d+(?:px|rem|em|ms|s|%|deg)?(?![\w-])/g))
    if (!ALLOWED_COMPONENT_LITERALS.has(num)) bad.add(`${prop}: ${val.trim().slice(0, 60)}`);
}
check('components: Button and Icon use only tokens', !bad.size, [...bad].sort().slice(0, 10).join('; '));

// 6. self-contained (a link the console warnings print isn't something the page loads: internal/warn.ts)
// nor is the SVG namespace, which a standalone SVG document names (SignaturePad's value).
const LINKS = ['https://github.com/dsgn-space/serupa-ds/blob/main/docs/warnings.md#', 'http://www.w3.org/2000/svg'];
let extra = '';
for (const f of ['src/styles/base.css', 'src/theme.js']) if (fs.existsSync(path.join(P, f))) extra += read(f);
const ext = [...(cssRaw + js + extra).matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}\/[^\s"')]*/g)].map((m) => m[0]).filter((u) => !u.startsWith('//') && !LINKS.some((l) => u.startsWith(l)));
check('nothing loads from another server', !ext.length && !(cssRaw + extra).includes('@import'), ext.slice(0, 5).join(', '));

// 8. contrast in every theme (WCAG 2.2: 4.5:1 text, 3:1 large text, icons, borders and focus)
const PAL = new Map(groups.color.tokens.filter((x) => !ALIASES.has(x.name)).map((x) => [x.name, first(x.value)]));
const ALIAS = new Map(groups.color.tokens.filter((x) => ALIASES.has(x.name)).map((x) => [x.name, x.value]));
const THEMES = Object.keys(ALIAS.values().next().value);
const resolve = (name, th) => { const v = ALIAS.has(name) ? ALIAS.get(name)[th] : PAL.get(name); const m = /^\{(.+)\}$/.exec(v); return m ? resolve(m[1], th) : v; };
const lum = (h) => {
  h = h.replace(/^#/, '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
// A translucent color (#rrggbbaa) drawn over an opaque one, as the screen shows it.
const blend = (top, under) => {
  const t = top.replace(/^#/, ''), u = under.replace(/^#/, '');
  if (t.length < 8) return top;
  const al = parseInt(t.slice(6, 8), 16) / 255;
  return '#' + [0, 2, 4].map((i) => Math.round(parseInt(t.slice(i, i + 2), 16) * al + parseInt(u.slice(i, i + 2), 16) * (1 - al)).toString(16).padStart(2, '0')).join('');
};
// The pairs live in tools/tokens/contrast-pairs.mjs, which the Foundations/Contrast matrix page shows too.
const known = (n) => ALIAS.has(n) || PAL.has(n);
const low = [];
for (const th of THEMES) for (const [fg, bg, listed, , over] of PAIRS) {
  if (!known(fg) || !known(bg)) continue;
  const need = fg === 'fg-on-accent' && bg === 'accent' && BRIGHT_WHITE.some((b) => th.startsWith(b + '-')) ? BRIGHT_WHITE_FLOOR : listed;
  const back = over ? blend(resolve(bg, th), resolve(over, th)) : resolve(bg, th);
  const r = ratio(blend(resolve(fg, th), back), back);
  if (r < need) low.push(`${th}: ${fg} on ${bg}${over ? ` over ${over}` : ''} ${r.toFixed(2)}:1 (needs ${need})`);
}
check(`contrast: ${PAIRS.length} text, control and focus pairs pass WCAG in all ${THEMES.length} themes`, !low.length, low.slice(0, 8).join('; '));
// An accent fill passes 3:1 on every surface, in every theme but the light themes of the bright brands: Yellow Light
// keeps its yellow 400 fill (Diki, 12 December 2026), and Amber, Lime, Emerald, Teal, Cyan and Sky Light their bright
// system colors (Diki, 13 December 2026), each with no separate edge.
const BRIGHT_LIGHT = ['yellow', 'amber', 'lime', 'emerald', 'teal', 'cyan', 'sky'].map((b) => `${b}-light`);
const bare = [];
for (const th of THEMES) for (const bg of FILL_SURFACES) {
  const r = ratio(resolve('accent', th), resolve(bg, th));
  if (r < 3 && !BRIGHT_LIGHT.includes(th)) bare.push(`${th}: accent on ${bg} ${r.toFixed(2)}:1`);
}
check(`an accent fill is 3:1 on ${FILL_SURFACES.length} surfaces in all ${THEMES.length} themes but the light themes of Yellow, Amber, Lime, Emerald, Teal, Cyan and Sky`, !bare.length, bare.slice(0, 8).join('; '));
// The resting field border's floor in each mode, over the surfaces a control sits on, is what Foundations ("Form
// fields") and the ACR (1.4.11) say it is. Both still gave the numbers from before the backgrounds were restacked
// (1.5:1 in dark, where black bg-sunken gives 1.39:1).
const floor = (mode) => Math.min(...THEMES.filter((th) => th.endsWith('-' + mode)).flatMap((th) => CONTROL_SURFACES.map((bg) => { const back = resolve(bg, th); return ratio(blend(resolve('border', th), back), back); })));
const said = (mode) => (Math.floor(floor(mode) * 100) / 100).toFixed(2);
const fieldText = read('docs/foundations.md'), acrText = read('docs/acr.json');
const wantF = `${said('light')}:1 or more in light and ${said('dark')}:1 or more in dark`;
check('Foundations and the ACR give the resting field border\'s floor the tokens give', fieldText.includes(wantF) && acrText.includes(`(${wantF})`), `the tokens give ${wantF}`);

// The text on every solid status fill is white (Badge, Button, Toast): 4.5:1 or more on danger, 3:1 on the bright green
// success, 2.5:1 on the sky info and 2:1 on the amber warning, accepted exceptions (Diki, 13 December 2026), as Badge's tokens say.
const badgeTok = JSON.parse(read('src/components/Badge/badge.tokens.json')).badge.color;
const inkOn = (s) => /^\{color\.(.+)\}$/.exec(badgeTok[`${s}-solid-text`].$value)[1];
const onStatus = (bg) => Math.min(...THEMES.map((th) => ratio(resolve(inkOn(bg), th), resolve(bg, th))));
const weak = ['success', 'warning', 'danger', 'info'].filter((s) => onStatus(s) < ({ success: 3, warning: 2, info: 2.5 }[s] ?? 4.5)).map((s) => `${inkOn(s)} on ${s} ${onStatus(s).toFixed(2)}:1`);
check('the text on the solid status fills is white: 4.5:1 or more on danger, 3:1 on success, 2.5:1 on info and 2:1 on warning (accepted exceptions), in every theme', !weak.length && ['success', 'warning', 'danger', 'info'].every((s) => inkOn(s) === 'white'), weak.join('; '));
// …and Badge's docs and tests no longer give the old 3:1 exception for success and warning.
const stale = ['src/components/Badge/README.md', 'src/components/Badge/Badge.tsx', 'src/components/Badge/Badge.test.tsx'].flatMap((f) => read(f).split(/(?<=[.|])\s/).filter((x) => /3:1 white on solid|held to 3:1/i.test(x)).map((x) => `${f}: ${x.trim().slice(0, 90)}`));
check('Badge\'s docs and tests drop the old 3:1 exception for white on success and warning', !stale.length, stale.join('; '));

// A component token whose color is under 3:1 on the page in every theme doesn't say "(3:1…)" of itself: twelve took the
// soft border line (under 2:1 in every theme) and still said "(3:1 on the page)" in their README tables.
const softClaims = [];
for (const c of fs.readdirSync(path.join(P, 'src/components'))) {
  const dir = path.join('src/components', c);
  if (!fs.statSync(path.join(P, dir)).isDirectory()) continue;
  for (const j of fs.readdirSync(path.join(P, dir)).filter((x) => x.endsWith('.tokens.json'))) {
    const walk = (o, k) => {
      if (!o || typeof o !== 'object') return;
      const m = o.$type === 'color' && /^\{color\.(.+)\}$/.exec(o.$value ?? '');
      if (m && known(m[1]) && /\(3:1(?: on [a-z ]+)?\)/.test(o.$description ?? '')) {
        const top = Math.max(...THEMES.flatMap((th) => ['bg-raised', 'surface'].filter(known).map((bg) => { const back = resolve(bg, th); return ratio(blend(resolve(m[1], th), back), back); })));
        if (top < 3) softClaims.push(`${c} ${k} (${m[1]}, ${top.toFixed(2)}:1 at most)`);
      }
      for (const [kk, v] of Object.entries(o)) if (!kk.startsWith('$')) walk(v, kk);
    };
    walk(JSON.parse(read(path.join(dir, j))), '');
  }
}
check('component tokens: none under 3:1 on the page in every theme says it is 3:1', !softClaims.length, softClaims.join('; '));

// A component token's description that gives its default in pixels, "(32px)", gives what the default is: Menubar's
// item height said 32px after control-height-sm became 24px. A description that works a size out ("Unset, they nest
// in the list's…") or names another value to set ("set it to…") isn't the default's, and is left alone.
const cssDefault = {};
for (const m of read('tokens.css').matchAll(/--([a-z0-9-]+(?:\\\.[0-9]+)?):\s*([^;]+);/g)) { const name = m[1].replaceAll('\\', ''); if (!(name in cssDefault)) cssDefault[name] = m[2].trim(); }   // tokens.css writes spacing-1\.5; the token is spacing-1.5
const pxOf = (ref, depth = 0) => {
  const v = depth > 10 ? null : cssDefault[ref];
  if (v == null) return null;
  const r = /^var\(--([^,)]+)\)$/.exec(v); if (r) return pxOf(r[1].replaceAll('\\', ''), depth + 1);
  const n = /^(-?[\d.]+)(px|rem)$/.exec(v); return n ? (n[2] === 'rem' ? +n[1] * 16 : +n[1]) : v === '0' ? 0 : null;
};
const sizeClaims = [];
for (const c of fs.readdirSync(path.join(P, 'src/components'))) {
  const dir = path.join('src/components', c);
  if (!fs.statSync(path.join(P, dir)).isDirectory()) continue;
  for (const j of fs.readdirSync(path.join(P, dir)).filter((x) => x.endsWith('.tokens.json'))) {
    const walk = (o, k) => {
      if (!o || typeof o !== 'object') return;
      const ref = o.$type === 'dimension' && /^\{[a-z]+\.(.+)\}$/.exec(o.$value ?? '')?.[1];
      const said = [...(o.$description ?? '').matchAll(/\((\d+(?:\.\d+)?)px\)/g)].map((m) => +m[1]);
      if (ref && said.length === 1 && !/unset|set it to|nest/i.test(o.$description)) {
        const v = pxOf(ref);
        if (v != null && v !== said[0]) sizeClaims.push(`${c} ${k}: says ${said[0]}px, ${o.$value} is ${v}px`);
      }
      for (const [kk, v] of Object.entries(o)) if (!kk.startsWith('$')) walk(v, kk);
    };
    walk(JSON.parse(read(path.join(dir, j))), '');
  }
}
check('component tokens: a size in pixels in a description is the default\'s', !sizeClaims.length, sizeClaims.join('; '));

// 9. responsive variants use the breakpoint tokens
const SCR = Object.fromEntries(groups.layout.tokens.filter((x) => x.name.startsWith('screen-')).map((x) => [x.name.slice(7), x.value]));
const badBp = [...css.matchAll(/@media \(min-width: ([0-9a-z.]+)\) \{ \.([a-z0-9]+)\\:/g)].filter((m) => SCR[m[2]] !== m[1]).map((m) => `${m[2]}: at ${m[1]}, token says ${SCR[m[2]]}`);
check('responsive variants switch at the screen-* breakpoints', !badBp.length, badBp.join('; '));

// 10. base.css reads tokens only
if (fs.existsSync(path.join(P, 'src', 'styles', 'base.css'))) {
  const base = stripComments(read('src/styles/base.css'));
  // A component token (src/components/*/*.tokens.json) counts too: bare links read Link's --link-* tokens.
  const comp = new Set(fs.readdirSync(path.join(P, 'src', 'components')).flatMap((d) => fs.readdirSync(path.join(P, 'src', 'components', d)).filter((f) => f.endsWith('.tokens.json')).flatMap((f) => [...read(`src/components/${d}/${f}`).matchAll(/"cssVar": "--([^"]+)"/g)].map((m) => m[1]))));
  const miss = [...new Set([...base.matchAll(/var\(--([A-Za-z0-9._-]+)/g)].map((m) => m[1]).filter((n) => !isToken(n) && !comp.has(n) && n !== 'srp-focus-ring'))].sort();   // the focus ring a strong fill re-points (utilities)
  const lits = [];
  for (const [, prop, val] of base.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)) {
    if (prop.endsWith('text-size-adjust')) continue;   // a browser behaviour switch (stop phones inflating text), not a design value
    // calc(var(--x) * 100%) turns a token's 0–1 number into the percentage color-mix() takes: the 100% is the unit, not a value.
    const out = val.replace(/var\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\*\s*100%/g, '');
    if (/(?<![\w#-])\d*\.?\d+(?:px|rem|em|ms|s|%)(?![\w-])/.test(out)) lits.push(`${prop}: ${val.trim()}`);
  }
  check('base.css: every value is a token', !miss.length && !lits.length, [...miss, ...lits].join('; '));
}

// 11. one version everywhere (package.json, file headers, the version export, CHANGELOG)
const rv = spawnSync(process.execPath, [path.join(HERE, '..', 'release.mjs'), '--check'], { encoding: 'utf8' });
check('version: package.json, file headers, the version export and CHANGELOG agree', rv.status === 0, (rv.stdout || '').trim().replace(/\n/g, '; '));

// 7. tokens.css is generated from tokens.json (tools/tokens/build.mjs --check compares it byte for byte)
const tc = spawnSync(process.execPath, [path.join(HERE, '..', 'tokens', 'build.mjs'), '--check', P], { encoding: 'utf8' });
check('tokens.css is exactly what tokens.json gives (npm run tokens if not)', tc.status === 0, ((tc.stdout || '') + (tc.stderr || '')).trim());

// 7. tokens.json is generated from the DTCG source, and the source survives the round trip, so nothing in tokens.json
// is lost in it (tools/tokens/source.mjs)
const sc = spawnSync(process.execPath, [path.join(HERE, '..', 'tokens', 'source.mjs'), '--check', P], { encoding: 'utf8' });
check('tokens.json is exactly what tokens/serupa.tokens.json gives (npm run tokens if not)', sc.status === 0, ((sc.stdout || '') + (sc.stderr || '')).trim());
{
  const src = JSON.parse(read('tokens/serupa.tokens.json'));
  check('tokens/serupa.tokens.json turns into tokens.json and back without a change', isDeepStrictEqual(toSource(fromSource(src).tokens), src));
  // A lifted dark fill names its palette step (ADR-0026): a hex changed without its lift, or the other way, is caught.
  const lifted = Object.entries(src.color).filter(([, x]) => x.$extensions?.['com.serupa']?.lift);
  const off = structuredClone(src);
  off.color.accent.$extensions['com.serupa'].themes['violet-dark'] = '#00ff00';
  const caught = fromSource(off).problems.some((m) => m.startsWith('color.accent: violet-dark is #00ff00'));
  check(`every dark fill says the palette step it is lifted from (${lifted.length} tokens), and a hex that isn't that step lifted is caught`, lifted.length >= 1 && !fromSource(src).problems.length && caught, caught ? '' : 'a wrong hex beside its lift went through');
}

// 12. cascade layers: every shipped stylesheet declares the same layer order and keeps its rules inside its layer
const ORDER = '@layer srp.tokens, srp.base, srp.components, srp.utilities;';
const layered = { 'tokens.css': 'srp.tokens', 'brands/all.css': 'srp.tokens', 'brands/violet.css': 'srp.tokens', 'dist/base.css': 'srp.base', 'dist/components.css': 'srp.components', 'dist/utilities.css': 'srp.utilities' };
const unlayered = [];
for (const [f, layer] of Object.entries(layered)) {
  // Read with the whitespace a minifier may drop put back: "@layer a,b{" is "@layer a, b {".
  const body = stripComments(read(f)).trim().replace(/@layer\s+([^;{]+?)\s*([;{])/g, (_, names, end) => `@layer ${names.split(/\s*,\s*/).join(', ')}${end === '{' ? ' {' : ';'}`);
  if (!body.startsWith(ORDER)) { unlayered.push(`${f}: doesn't start with "${ORDER}"`); continue; }
  // Outside the layer blocks there may only be the order statement, @font-face and @property (page-wide either way).
  let rest = body.slice(ORDER.length), depth = 0, outside = '';
  for (let i = 0; i < rest.length; i++) {
    if (depth === 0 && rest.startsWith(`@layer ${layer} {`, i)) { depth = 1; i += `@layer ${layer} {`.length - 1; continue; }
    if (depth > 0) { if (rest[i] === '{') depth++; else if (rest[i] === '}') depth--; continue; }
    outside += rest[i];
  }
  outside = outside.replace(/@(font-face|property [\w-]+)\s*\{[^}]*\}/g, '').trim();
  if (outside) unlayered.push(`${f}: rules outside @layer ${layer}: ${outside.slice(0, 60)}`);
}
check('cascade layers: tokens, base, components and utilities each sit in their srp.* layer, in one order', !unlayered.length, unlayered.join('; '));

// 13. component breakpoints: every width in a media query is a screen-* value. CSS variables don't work inside
// @media, so the values are written out; this keeps them in step with the tokens. min-width (and width >= / >)
// must be a token value; max-width (and width <= / <) may also end just below one: value - 0.02px (the
// convention here, e.g. 767.98px) or value - 1px. Covers the CSS in src/ and matchMedia() strings in the source.
const SCREENS = groups.layout.tokens.filter((x) => x.name.startsWith('screen-')).map((x) => [x.name, parseFloat(x.value)]);
const srcFiles = (dir) => fs.readdirSync(path.join(P, dir), { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? srcFiles(path.join(dir, d.name)) : /\.(css|tsx?|js)$/.test(d.name) && !/\.(stories|test)\.tsx?$/.test(d.name) ? [path.join(dir, d.name)] : []);
const badMq = [];
let mqCount = 0;
for (const f of srcFiles('src')) {
  const text = stripComments(read(f));
  const preludes = f.endsWith('.css')
    ? [...text.matchAll(/@media([^{;]*)\{/g)].map((m) => m[1])
    : [...text.matchAll(/matchMedia\(\s*(["'`])(.*?)\1/g)].map((m) => m[2]);
  for (const pre of preludes) for (const [feat] of pre.matchAll(/\([^()]*\bwidth\b[^()]*\)/g)) {
    if (/device-width|aspect/.test(feat)) { badMq.push(`${f}: ${feat} (use min-width / max-width)`); continue; }
    let m, kind, num, unit;
    if ((m = /^\(\s*(min|max)-width\s*:\s*([\d.]+)([a-z]*)\s*\)$/.exec(feat))) [, kind, num, unit] = m;
    else if ((m = /^\(\s*width\s*(>=?|<=?)\s*([\d.]+)([a-z]*)\s*\)$/.exec(feat))) { kind = m[1][0] === '>' ? 'min' : 'max'; [, , num, unit] = m; }
    else if ((m = /^\(\s*([\d.]+)([a-z]*)\s*(<=?|>=?)\s*width\s*\)$/.exec(feat))) { kind = m[3][0] === '<' ? 'min' : 'max'; [, num, unit] = m; }
    else { badMq.push(`${f}: ${feat} (not a form this check reads)`); continue; }
    mqCount++;
    const v = parseFloat(num);
    const near = (a, b) => Math.abs(a - b) < 1e-6;
    const ok = unit === 'px' && SCREENS.some(([, s]) => near(v, s) || (kind === 'max' && (near(v, s - 0.02) || near(v, s - 1))));
    if (!ok) badMq.push(`${f}: ${feat} is not a screen-* value (${SCREENS.map(([n, s]) => `${n} ${s}px`).join(', ')})`);
  }
}
check(`breakpoints: all ${mqCount} widths in media queries are screen-* values`, !badMq.length && mqCount > 0, badMq.slice(0, 10).join('; '));

// 14. one brand list: tokens.json's color.themes ("<brand>-<mode>") is the source. Storybook's toolbar reads it
// directly; theme.js, the ThemeBrand type and the theme lists written out in the tests must name the same brands
// and themes, in the same order. Each brand needs a light and a dark theme, since theme.js puts the two together.
const THEME_IDS = t.color.themes.map((x) => x.id);
const BRANDS = [...new Set(THEME_IDS.map((id) => id.replace(/-(light|dark)$/, '')))];
const brandIssues = [];
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const badIds = THEME_IDS.filter((id) => !/^[a-z][a-z0-9]*-(light|dark)$/.test(id));
if (badIds.length) brandIssues.push(`tokens.json: theme ids must be <brand>-light or <brand>-dark: ${badIds.join(', ')}`);
const pairs = BRANDS.flatMap((b) => [`${b}-light`, `${b}-dark`]);
if (!same([...THEME_IDS].sort(), [...pairs].sort())) brandIssues.push(`tokens.json: each brand needs exactly a light and a dark theme (has ${THEME_IDS.join(', ')})`);
const listOf = (s) => [...s.matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
const themeJs = read('src/theme.js');
const jsBrands = /var BRANDS = \[([^\]]*)\]/.exec(themeJs);
if (!jsBrands) brandIssues.push('src/theme.js: no "var BRANDS = [...]" found');
else if (!same(listOf(jsBrands[1]), BRANDS)) brandIssues.push(`src/theme.js: BRANDS is [${listOf(jsBrands[1]).join(', ')}], tokens.json gives [${BRANDS.join(', ')}]`);
const jsDoc = /data-brand\s+([a-z0-9 |]+?)\s+\(default: ([a-z0-9]+)\)/.exec(themeJs);
if (!jsDoc || !same(jsDoc[1].split('|').map((s) => s.trim()), BRANDS) || jsDoc[2] !== BRANDS[0]) brandIssues.push(`src/theme.js: the header should read "data-brand  ${BRANDS.join(' | ')}  (default: ${BRANDS[0]})"`);
const jsDefault = /pick\(root\.getAttribute\(["']data-brand["']\), BRANDS, ["']([^"']+)["']\)/.exec(themeJs);
if (!jsDefault || jsDefault[1] !== BRANDS[0]) brandIssues.push(`src/theme.js: the default brand should be "${BRANDS[0]}" (the first theme's brand)`);
const dbgBrands = /brand: \[([^\]]*)\]/.exec(read('src/debug.js'));
if (!dbgBrands || !same(listOf(dbgBrands[1]), BRANDS)) brandIssues.push(`src/debug.js: the Theme panel's brand list should be [${BRANDS.join(', ')}]`);
const tsType = /export type ThemeBrand\s*=\s*([^;]+);/.exec(read('src/theme-types.ts'));
if (!tsType) brandIssues.push('src/theme-types.ts: no ThemeBrand type found');
else if (!same(listOf(tsType[1]), BRANDS)) brandIssues.push(`src/theme-types.ts: ThemeBrand is ${listOf(tsType[1]).join(' | ')}, tokens.json gives ${BRANDS.map((b) => `'${b}'`).join(' | ')}`);
if (fs.existsSync(path.join(P, '.storybook', 'preview.tsx')) && !read('.storybook/preview.tsx').includes("from '../tokens.json'"))
  brandIssues.push('.storybook/preview.tsx: the toolbar should take the brands from tokens.json');
// Theme lists written out in the tests: any array of two or more "<brand>-light|dark" strings must be the whole list,
// or the themes the tests and pictures run in.
const testFiles = (dir) => fs.readdirSync(path.join(P, dir), { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? (d.name.startsWith('baseline') ? [] : testFiles(path.join(dir, d.name))) : /\.(mjs|ts|tsx)$/.test(d.name) ? [path.join(dir, d.name)] : []);
let lists = 0;
for (const f of testFiles(path.join('tools', 'test'))) {
  for (const m of read(f).matchAll(/\[\s*((?:['"][a-z0-9]+-(?:light|dark)['"]\s*,\s*)+['"][a-z0-9]+-(?:light|dark)['"])\s*,?\s*\]/g)) {
    lists++;
    if (!same(listOf(m[1]), THEME_IDS) && !same(listOf(m[1]), SHOWN_THEMES)) brandIssues.push(`${f}: theme list [${listOf(m[1]).join(', ')}] is neither every theme of tokens.json nor the ones with pictures (tools/design-qa.mjs)`);
  }
}
// The themes with pictures (tools/design-qa.mjs) are some of them, in their order, the default first.
const shown = SHOWN_THEMES.filter((id) => THEME_IDS.includes(id));
if (shown.length !== SHOWN_THEMES.length || SHOWN_THEMES[0] !== THEME_IDS[0] || !same([...SHOWN_THEMES].sort((x, y) => THEME_IDS.indexOf(x) - THEME_IDS.indexOf(y)), SHOWN_THEMES)) brandIssues.push(`tools/design-qa.mjs: THEMES [${SHOWN_THEMES.join(', ')}] must be themes of tokens.json, in its order, starting with ${THEME_IDS[0]}`);
check(`one brand list: theme.js, debug.js, ThemeBrand, Storybook and ${lists} theme lists in the tests follow tokens.json (${BRANDS.length} brands, ${THEME_IDS.length} themes)`, !brandIssues.length, brandIssues.slice(0, 8).join('; '));

// 15. hover only where there is hover: on a touch screen the browser keeps :hover on the last element tapped, so a
// hover color would stick ("still selected"). Every :hover rule sits inside @media (hover: hover); :active still
// gives a tap its feedback.
const sticky = [];
for (const f of ['dist/base.css', 'dist/components.css']) {
  const body = stripComments(read(f)), stack = [];
  let prelude = '';
  for (const ch of body) {
    if (ch === '{') { stack.push(prelude.trim()); prelude = ''; }
    else if (ch === '}') { stack.pop(); prelude = ''; }
    else if (ch === ';') prelude = '';
    else prelude += ch;
    if (ch === '{' && /:hover/.test(stack[stack.length - 1]) && !stack.some((p) => /^@media[^{]*\(hover:\s*hover\)/.test(p))) sticky.push(`${f}: ${stack[stack.length - 1].slice(0, 80)}`);
  }
}
check('hover styles apply only with a pointer that hovers: every :hover rule is inside @media (hover: hover)', !sticky.length, sticky.slice(0, 6).join('; '));

// 16. print and forced colors, per component stylesheet (V5): the lists in base.css are kept by hand, so these say
// when a new component needs a line. A layer that floats over the page (position: fixed, or a popover) mustn't print
// on every page: it is in base.css's print list, or has its own @media print. Dialog and Drawer are the exception:
// an open one is what the reader is looking at, so it prints. And a state that only changes the background
// (--active, --selected, --checked, --over, --current, --pressed) vanishes in forced colors, where backgrounds are the
// system's: such a rule also changes a border, outline, color or text decoration, or the file has a forced-colors
// rule for that class.
const PRINTS = new Set(['Dialog', 'Drawer']);
const baseCss = stripComments(read('src/styles/base.css'));
const printBlock = (baseCss.match(/@media print\s*\{([\s\S]*?)\n\}/) || ['', ''])[1];
const printHidden = new Set([...printBlock.matchAll(/:where\(([^)]*)\)\s*\{\s*display:\s*none/g)].flatMap((w) => [...w[1].matchAll(/\.(srp-[\w-]+)/g)].map((m) => m[1])));
const floating = [], fadesInForcedColors = [];
for (const n of fs.readdirSync(path.join(P, 'src', 'components')).sort()) {
  const f = path.join('src', 'components', n, `${n}.css`);
  if (!fs.existsSync(path.join(P, f))) continue;
  const css = stripComments(read(f));
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
  const fixed = rules.filter(([, b]) => /(?:^|;)\s*position:\s*fixed/.test(b)).map(([sel]) => sel);
  const pops = /\[popover\]|:popover-open|popover/.test(rules.map(([sel]) => sel).join(' ')) ? ['popover'] : [];
  if ((fixed.length || pops.length) && !PRINTS.has(n) && !/@media print/.test(css)) {
    const own = [...new Set(rules.map(([sel]) => (sel.match(/^\.(srp-[\w-]+)/) || [])[1]).filter(Boolean))];
    // .srp-fab--bottom-end is hidden by .srp-fab in the list (a modifier's element carries the base class too).
    if (!own.some((c) => printHidden.has(c) || printHidden.has(c.replace(/(--|__).*$/, '')))) floating.push(`${n} (${[...fixed, ...pops][0].slice(0, 40)})`);
  }
  const forced = (css.match(/@media[^{]*forced-colors[^{]*\{(?:[^{}]|\{[^{}]*\})*\}/g) || []).join(' ');
  for (const [sel, body] of rules) {
    for (const c of new Set([...sel.matchAll(/\.(srp-[\w-]+--(?:active|selected|checked|over|current|pressed))\b/g)].map((m) => m[1]))) {
      if (/(?:^|;)\s*background(?:-color)?\s*:/.test(body) && !/(?:^|;)\s*(?:border[\w-]*|outline[\w-]*|color|text-decoration[\w-]*|box-shadow|font-weight)\s*:/.test(body) && !forced.includes(c)) fadesInForcedColors.push(`${n}: .${c}`);
    }
  }
}
check('print: every component that floats over the page (position: fixed, popover) is hidden when printing (base.css print list or its own @media print), apart from Dialog and Drawer', !floating.length, floating.join('; '));
check('forced colors: every state that only changes the background also changes a border, outline or color, or has a forced-colors rule', !fadesInForcedColors.length, [...new Set(fadesInForcedColors)].join('; '));

// 17. no dead component CSS (idea 80): every srp-* class a component stylesheet styles is one the code can produce:
// written out ("srp-btn__label"), built from a prefix the code joins ("srp-loader--" + variant, `srp-tag--${tone}`), or
// ending in a piece the code joins on ("srp-" + name + "__ripple"). A class nothing produces is a rule that never applies.
const sources = srcFiles('src').filter((f) => /\.tsx?$/.test(f)).map((f) => read(f)).join('\n')
  + fs.readdirSync(path.join(P, 'src', 'components')).flatMap((n) => fs.existsSync(path.join(P, 'src', 'components', n, 'preview.html')) ? [read(path.join('src', 'components', n, 'preview.html'))] : []).join('\n');
const written = new Set(sources.match(/srp-[a-z0-9_-]+/g) || []);
const joined = [...sources.matchAll(/(?<![a-z0-9_-])(srp-[a-z0-9_-]*)(?:["']\s*\+|\$\{)/g)].map((m) => m[1]).filter((pre) => pre.length > 3);   // not "srp-" alone
const tails = [...sources.matchAll(/(?:\+\s*["']|\}`?)((?:__|--)[a-z0-9_-]+)/g)].map((m) => m[1]);
const dead = [];
for (const n of fs.readdirSync(path.join(P, 'src', 'components')).sort()) {
  const f = path.join('src', 'components', n, `${n}.css`);
  if (!fs.existsSync(path.join(P, f))) continue;
  for (const c of new Set([...stripComments(read(f)).matchAll(/\.(srp-[a-z0-9_-]+)/g)].map((m) => m[1]))) {
    if (!written.has(c) && !joined.some((pre) => c.startsWith(pre)) && !tails.some((t) => c.endsWith(t))) dead.push(`${n}: .${c}`);
  }
}
check('no dead component CSS: every srp-* class in a component stylesheet is one its code can produce', !dead.length, dead.slice(0, 12).join('; '));

done(report('Foundation', results));
