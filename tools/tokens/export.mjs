// Export tokens.json in the W3C Design Tokens format (DTCG 2025.10), for design tools and token pipelines.
//
//   node tools/tokens/export.mjs            write design-tokens/
//   node tools/tokens/export.mjs --check    exit 1 if design-tokens/ is out of date with tokens.json
//
// Writes
//   design-tokens/serupa.tokens.json            palette and every scale (the theme-independent tokens)
//   design-tokens/themes/<mode>.tokens.json     the alias colors in light and in dark (the default brand's), as
//                                               references into the palette ("{color.blue-600}")
//   design-tokens/brands/<theme>.tokens.json    a brand's overlay: the aliases it sets apart from its mode's file.
//                                               A theme is serupa.tokens.json, then its mode's file, then its overlay
//   design-tokens/components/<name>.tokens.json  component tokens (Button's --button-*), referencing the tokens above
//   design-tokens/css-values.json             tokens the format has no type for yet (degrees, em, %, viewport
//                                             units, keywords, CSS shorthands), as plain CSS values
//
// Token paths are "<group>.<token name>", e.g. color.blue-600, spacing.spacing-4. The format doesn't allow "."
// in a name, so "spacing-0.5" becomes "spacing-0_5"; $extensions["com.serupa"].cssVar always gives the CSS variable.
import fs from 'node:fs';
import path from 'node:path';

const P = path.resolve(import.meta.dirname, '..', '..');
const OUT = path.join(P, 'design-tokens');
const NS = 'com.serupa';
const BASE_FILE = 'serupa.tokens.json';

const round = (x, n) => Number(x.toFixed(n));
const first = (v) => (v && typeof v === 'object' ? Object.values(v)[0] : v);
const full = (re, s) => { const m = new RegExp('^(?:' + re.source + ')$', re.flags).exec(s); return m; };

function hexcolor(h) {
  h = h.replace(/^#/, '');
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  const v = { colorSpace: 'srgb', components: rgb.map((c) => round(c / 255, 4)), hex: '#' + h.slice(0, 6).toLowerCase() };
  if (a !== 1) v.alpha = round(a, 3);
  return v;
}
function rgbfn(s) {   // rgb(0 0 0 / 0.05)
  const m = full(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)/, s.trim());
  const [r, g, b] = [1, 2, 3].map((i) => parseFloat(m[i]));
  const a = m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  const hx = (n) => Math.trunc(n).toString(16).padStart(2, '0');
  const v = { colorSpace: 'srgb', components: [r, g, b].map((c) => round(c / 255, 4)), hex: '#' + hx(r) + hx(g) + hx(b) };
  if (a !== 1) v.alpha = round(a, 3);
  return v;
}
const color = (s) => (s.trim().startsWith('#') ? hexcolor(s.trim()) : rgbfn(s.trim()));
function dim(s) {
  const m = full(/(-?\d*\.?\d+)(px|rem)/, String(s).trim());
  return m ? { value: parseFloat(m[1]), unit: m[2] } : null;
}
// Letter spacing in em (the format's dimension has px and rem only) is that share of the style's font size.
function spacing(v, fontSize) {
  const em = full(/(-?\d*\.?\d+)em/, String(v ?? '0').trim());
  if (em) return { value: round(parseFloat(em[1]) * fontSize.value, 4), unit: fontSize.unit };
  return dim(String(v ?? '0')) || { value: 0, unit: 'px' };
}
function shadow(s) {
  const layers = [];
  for (let part of s.split(/,(?![^()]*\))/)) {
    part = part.trim();
    const inset = part.startsWith('inset ');
    if (inset) part = part.slice(6);
    const cm = /(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})$/.exec(part);
    if (!cm) return null;
    let nums = part.slice(0, cm.index).split(/\s+/).filter(Boolean);
    if (nums.length < 2 || nums.length > 4) return null;
    nums = nums.map((n) => (/(px|rem)$/.test(n) ? n : n + 'px')).concat(Array(4 - nums.length).fill('0px'));
    const L = { color: color(cm[1]), offsetX: dim(nums[0]), offsetY: dim(nums[1]), blur: dim(nums[2]), spread: dim(nums[3]) };
    if (inset) L.inset = true;
    layers.push(L);
  }
  return layers.length === 1 ? layers[0] : layers;
}

/** [type, value] in the format, or null when it has no type for this value yet. */
export function typed(group, name, v) {
  v = String(v).trim();
  if (group === 'color') return /^(#|rgb)/.test(v) ? ['color', color(v)] : null;
  if (name.startsWith('text-shadow')) return null;   // CSS text-shadow has no spread; the format's shadow type always has one
  if (group === 'shadow' || name.startsWith('drop-shadow-')) {
    const s = v !== 'none' ? shadow(v) : null;
    return s ? ['shadow', s] : null;
  }
  if (group === 'transitions') {
    let m = full(/(\d+)ms/, v);
    if (m) return ['duration', { value: parseInt(m[1], 10), unit: 'ms' }];
    m = full(/cubic-bezier\(([^)]*)\)/, v);
    if (m) return ['cubicBezier', m[1].split(',').map(parseFloat)];
    if (v === 'linear') return ['cubicBezier', [0, 0, 1, 1]];
    return null;
  }
  if (full(/font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)/, name) && /^\d+$/.test(v)) return ['fontWeight', parseInt(v, 10)];
  const d = dim(v);
  if (d) return ['dimension', d];
  if (full(/-?\d*\.?\d+/, v)) return ['number', parseFloat(v)];
  if (full(/-?\d*\.?\d+%/, v) && ['opacity', 'filters', 'transforms'].includes(group)) return ['number', round(parseFloat(v) / 100, 6)];   // opacity, brightness, scale… as ratios
  return null;
}

export const pathName = (n) => n.replace(/\./g, '_');
const ext = (name) => ({ [NS]: { cssVar: '--' + name } });
const setIn = (o, k) => (o[k] ||= {});

export function exportTokens(t, componentFiles) {
  const GROUPS = Object.fromEntries(Object.entries(t).filter(([, v]) => v && typeof v === 'object' && Array.isArray(v.tokens)));
  const ALIAS = GROUPS.color.tokens.filter((x) => x.value && typeof x.value === 'object' && Object.keys(x.value).length > 1);
  const THEMES = Object.keys(ALIAS[0].value);
  const base = {}, cssOnly = {}, FOLLOWS = [];
  const GROUP_OF = new Map(Object.entries(GROUPS).flatMap(([g, grp]) => grp.tokens.map((y) => [y.name, [g, y]])));
  for (const [g, grp] of Object.entries(GROUPS)) {
    for (const x of grp.tokens) {
      if (g === 'color' && ALIAS.includes(x)) continue;
      const v = first(x.value);
      // A role that names another token (motion-hover is {duration-150}, icon-size-md is {spacing-5}, in another group)
      // is exported as a reference to it.
      const to = full(/\{([^}]+)\}/, String(v)), at = to && GROUP_OF.get(to[1]), target = at && at[1];
      // A color that names a themed alias (the deprecated surface is {bg-raised}) changes with the theme too: it goes
      // in the theme files, as a reference to that alias.
      if (g === 'color' && target && ALIAS.includes(target)) { FOLLOWS.push([x, target]); continue; }
      const tr = target && typed(at[0], target.name, first(target.value));
      const r = tr ? [tr[0], `{${at[0]}.${pathName(target.name)}}`] : typed(g, x.name, v);
      if (!r) { setIn(cssOnly, g)[x.name] = { css: String(v), description: (x.usage || '').replace(/^Tailwind /, '') }; continue; }
      const tok = { $type: r[0], $value: r[1] };
      if (x.usage) tok.$description = x.usage;
      tok.$extensions = ext(x.name);
      setIn(base, g)[pathName(x.name)] = tok;
    }
  }
  // font families
  base.font = Object.fromEntries(Object.entries(t.type.families).map(([k, v]) => [k, {
    $type: 'fontFamily', $value: (v.match(/(?:"[^"]*"|'[^']*'|[^,])+/g) || []).map((f) => f.trim().replace(/^["']|["']$/g, '')).filter(Boolean), $extensions: ext('font-' + k) }]));
  // type styles as typography composites
  for (const grp of t.type.groups) {
    for (const s of grp.styles) {
      const fs_ = dim(s.fontSize), lhd = dim(s.lineHeight);
      const ratio = lhd && lhd.unit === fs_.unit ? round(lhd.value / fs_.value, 4) : parseFloat(s.lineHeight);
      // "heading" is the app's own --font-heading before the sans stack, unset by default: in the exported tokens it is sans.
      const fam = (s.family === 'heading' ? 'sans' : s.family) || grp.family || 'sans';
      setIn(base, 'type')[pathName(s.name)] = {
        $type: 'typography',
        $value: { fontFamily: `{font.${fam}}`, fontSize: fs_, fontWeight: parseInt(s.fontWeight ?? 400, 10),
          letterSpacing: spacing(s.letterSpacing, fs_), lineHeight: ratio },
        $description: s.usage || '', $extensions: { [NS]: { class: s.name } } };
    }
  }
  const ref = (v) => { const m = full(/\{(.+)\}/, v); return m ? `{color.${pathName(m[1])}}` : color(v); };
  const files = {
    [BASE_FILE]: base,
    'css-values.json': { $description: 'Tokens the W3C Design Tokens format (2025.10) has no type for yet: degrees, em, percentages of a box, viewport units, keywords, CSS shorthands, and text shadows (the shadow type in the format always has a spread, which CSS text-shadow does not allow). Use the CSS value as-is.', ...cssOnly },
  };
  // A theme is a mode's aliases (themes/light, themes/dark: the default brand's, blue) and its brand's overlay
  // (brands/<theme>): only the aliases the brand sets differently, 7 to 9 of the 101. Load the mode, then the overlay.
  const alias = (x, th) => ({ $type: 'color', $value: ref(x.value[th]), $description: x.usage || '', $extensions: ext(x.name) });
  const BASE_OF = { light: THEMES[0].replace(/-dark$/, '-light'), dark: THEMES[0].replace(/-light$/, '-dark') };
  const follows = ([x, to]) => [pathName(x.name), { $type: 'color', $value: `{color.${pathName(to.name)}}`, $description: x.usage || '',
    ...('$deprecated' in x ? { $deprecated: x.$deprecated } : {}), $extensions: ext(x.name) }];
  for (const [mode, th] of Object.entries(BASE_OF)) files[`themes/${mode}.tokens.json`] = { color: Object.fromEntries([...ALIAS.map((x) => [pathName(x.name), alias(x, th)]), ...FOLLOWS.map(follows)]) };
  for (const th of THEMES) {
    const own = BASE_OF[th.endsWith('-dark') ? 'dark' : 'light'];
    files[`brands/${th}.tokens.json`] = { color: Object.fromEntries(ALIAS.filter((x) => x.value[th] !== x.value[own]).map((x) => [pathName(x.name), alias(x, th)])) };
  }
  // component tokens (src/components/<Name>/<name>.tokens.json) are already in the format: published as they are
  for (const [name, data] of componentFiles) files['components/' + name] = data;
  return { files, counts: { typed: Object.values(base).reduce((n, v) => n + Object.keys(v).length, 0), aliases: ALIAS.length, themes: THEMES.length, css: Object.values(cssOnly).reduce((n, v) => n + Object.keys(v).length, 0) } };
}

export function componentTokenFiles(root = P) {
  const dir = path.join(root, 'src', 'components');
  return fs.readdirSync(dir).sort().flatMap((c) => fs.readdirSync(path.join(dir, c)).filter((f) => f.endsWith('.tokens.json')).sort()
    .map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, c, f), 'utf8'))]));
}

const dump = (d) => JSON.stringify(d, null, 2) + '\n';
// The files the export writes now: in themes/, brands/ and components/, and the two at the top.
const written = () => ['themes', 'brands', 'components'].flatMap((d) => (fs.existsSync(path.join(OUT, d)) ? fs.readdirSync(path.join(OUT, d)).filter((f) => f.endsWith('.json')).map((f) => `${d}/${f}`) : []));

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const { files, counts } = exportTokens(JSON.parse(fs.readFileSync(path.join(P, 'tokens.json'), 'utf8')), componentTokenFiles());
  if (process.argv.includes('--check')) {
    const stale = Object.entries(files).filter(([f, d]) => !fs.existsSync(path.join(OUT, f)) || fs.readFileSync(path.join(OUT, f), 'utf8') !== dump(d)).map(([f]) => f)
      .concat(written().filter((f) => !(f in files)));
    if (stale.length) { console.log('design-tokens/ is out of date: run npm run tokens (' + stale.join(', ') + ')'); process.exit(1); }
    console.log('design-tokens/ matches tokens.json'); process.exit(0);
  }
  for (const f of written()) if (!(f in files)) fs.rmSync(path.join(OUT, f));   // a file the export no longer makes
  for (const [f, d] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
    fs.writeFileSync(path.join(OUT, f), dump(d));
  }
  console.log(`design-tokens/: ${counts.typed} typed tokens, ${counts.aliases} aliases × ${counts.themes} themes, ${counts.css} CSS-only values`);
}
