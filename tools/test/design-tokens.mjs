// Checks design-tokens/ (the W3C Design Tokens export): in step with tokens.json, valid against the format
// (DTCG 2025.10) and against design-tokens/tokens.schema.json, every reference resolves, and every token in
// tokens.json is exported somewhere.
//
//   node tools/test/design-tokens.mjs [project dir]
import fs from 'node:fs';
import path from 'node:path';
import { loadThemes } from '../tokens/themeFiles.mjs';
import { spawnSync } from 'node:child_process';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { HERE, projectArg, report, done, fail } from './lib.mjs';

const P = projectArg();
const D = path.join(P, 'design-tokens');
const BASE_FILE = 'serupa.tokens.json';
const NS = 'com.serupa';
const R = [];
const check = (name, ok, detail = '') => R.push({ name, ok: !!ok, detail });
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

const r = spawnSync(process.execPath, [path.join(HERE, '..', 'tokens', 'export.mjs'), '--check'], { cwd: P, encoding: 'utf8' });
check('design-tokens/ is in step with tokens.json', r.status === 0, (r.stdout || '').trim());
if (r.status !== 0 && !fs.existsSync(path.join(D, BASE_FILE))) fail(`design-tokens/${BASE_FILE} is missing: ${(r.stdout || '').trim()}`);

const base = load(path.join(D, BASE_FILE));
const themes = loadThemes(D);
const themeFiles = ['themes', 'brands'].flatMap((d) => fs.readdirSync(path.join(D, d)).sort().map((f) => [`${d}/${f}`, load(path.join(D, d, f))]));
const cssOnly = load(path.join(D, 'css-values.json'));

// A CSS-only value is CSS: a bare token reference there ({bg-sunken}) is no value a tool can use.
const cssRefs = Object.values(cssOnly).filter((g) => g && typeof g === 'object').flatMap((g) => Object.entries(g)).filter(([, v]) => /^\{[^}]+\}$/.test(v?.css ?? ''));
check('css-values.json holds CSS values, not token references', !cssRefs.length, cssRefs.slice(0, 5).map(([k, v]) => `${k}: ${v.css}`).join(', '));
const schema = load(path.join(D, 'tokens.schema.json'));
const TYPES = new Set(schema.$defs.type.enum);   // the format's types, as the schema lists them
function* tokens(tree, p = []) {
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith('$') || !v || typeof v !== 'object') continue;
    if ('$value' in v) yield [[...p, k], v];
    else yield* tokens(v, [...p, k]);
  }
}
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isRef = (v) => typeof v === 'string' && /^\{[^{}]+\}$/.test(v);
const okColor = (v) => isRef(v) || (isObj(v) && v.colorSpace === 'srgb' && Array.isArray(v.components) && v.components.length === 3 && v.components.every((c) => c >= 0 && c <= 1)
  && (v.alpha ?? 1) >= 0 && (v.alpha ?? 1) <= 1 && /^#[0-9a-f]{6}$/.test(v.hex ?? '#000000'));
const okDim = (v) => isRef(v) || (isObj(v) && isNum(v.value) && ['px', 'rem'].includes(v.unit));
const okLayer = (v) => isObj(v) && okColor(v.color) && ['offsetX', 'offsetY', 'blur', 'spread'].every((k) => okDim(v[k])) && typeof (v.inset ?? false) === 'boolean';
const SHAPE = {
  color: okColor, dimension: okDim,
  fontFamily: (v) => isRef(v) || typeof v === 'string' || (Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'string')),
  fontWeight: (v) => isRef(v) || (isNum(v) && v >= 1 && v <= 1000),
  duration: (v) => isRef(v) || (isObj(v) && isNum(v.value) && ['ms', 's'].includes(v.unit)),
  cubicBezier: (v) => isRef(v) || (Array.isArray(v) && v.length === 4 && v[0] >= 0 && v[0] <= 1 && v[2] >= 0 && v[2] <= 1),
  number: (v) => isRef(v) || isNum(v),
  shadow: (v) => isRef(v) || okLayer(v) || (Array.isArray(v) && v.length > 0 && v.every(okLayer)),
  typography: (v) => isObj(v) && ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight'].every((k) => k in v),
};
const badType = [], badValue = [], badName = [];
const allFiles = [[BASE_FILE, base], ...themeFiles];
const compDir = path.join(D, 'components');
if (fs.existsSync(compDir)) for (const f of fs.readdirSync(compDir).sort()) allFiles.push([`components/${f}`, load(path.join(compDir, f))]);
for (const [f, tree] of allFiles) {
  for (const [p, tok] of tokens(tree)) {
    if (p.some((x) => /[.{}]|^\$/.test(x))) badName.push(p.join('.'));
    const ty = tok.$type;
    if (!TYPES.has(ty)) { badType.push(`${f}: ${p.join('.')} (${ty})`); continue; }
    if (SHAPE[ty] && !SHAPE[ty](tok.$value)) badValue.push(`${f}: ${p.join('.')}`);
  }
}
check('every token has a standard $type', !badType.length, badType.slice(0, 8).join('; '));
check('every $value has the shape its type requires', !badValue.length, badValue.slice(0, 8).join('; '));
check('token names avoid the reserved characters . { } and a leading $', !badName.length, badName.slice(0, 8).join('; '));

// The JSON Schema shipped for editors and pipelines: it must accept every file, and turn down what the checks above do,
// so the two can't drift apart.
const validate = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true }).compile(schema);
const schemaBad = allFiles.flatMap(([f, tree]) => validate(tree) ? [] : [`${f}: ${validate.errors.slice(0, 2).map((e) => `${e.instancePath} ${e.message}`).join(', ')}`]);
check('every file is valid against tokens.schema.json', !schemaBad.length, schemaBad.slice(0, 4).join('; '));
const WRONG = {
  'a token without $type': { a: { $value: 1 } },
  'an unknown $type': { a: { $type: 'colour', $value: '#fff' } },
  'a color as a hex string': { a: { $type: 'color', $value: '#ffffff' } },
  'a dimension in em': { a: { $type: 'dimension', $value: { value: 1, unit: 'em' } } },
  'a shadow without spread': { a: { $type: 'shadow', $value: { color: '{c}', offsetX: '{d}', offsetY: '{d}', blur: '{d}' } } },
  'a name with a dot': { 'a.b': { $type: 'number', $value: 1 } },
  'an unknown key on a token': { a: { $type: 'number', $value: 1, value: 1 } },
};
const passed = Object.keys(WRONG).filter((k) => validate(WRONG[k]));
check('tokens.schema.json turns down what the format does not allow', !passed.length, passed.join(', '));

const index = new Set([...tokens(base)].map(([p]) => p.join('.')));
for (const [p] of tokens(Object.values(themes)[0])) index.add(p.join('.'));   // component tokens may point at theme aliases
function* refs(v) {
  if (isRef(v)) yield v.slice(1, -1);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) yield* refs(x);
}
const unres = [];
for (const [f, tree] of allFiles) for (const [p, tok] of tokens(tree)) for (const rf of refs(tok.$value)) if (!index.has(rf)) unres.push(`${f}: ${p.join('.')} → {${rf}}`);
check(`every reference resolves (to ${BASE_FILE} or a theme alias)`, !unres.length, unres.slice(0, 8).join('; '));

const src = load(path.join(P, 'tokens.json'));
const exported = new Set();
for (const [, tree] of allFiles) for (const [, tok] of tokens(tree)) { const v = tok.$extensions?.[NS]?.cssVar; if (v) exported.add(v.slice(2)); }
for (const v of Object.values(cssOnly)) if (isObj(v)) for (const n of Object.keys(v)) exported.add(n);
const missing = Object.values(src).filter((g) => isObj(g) && Array.isArray(g.tokens)).flatMap((g) => g.tokens).map((x) => x.name).filter((n) => !exported.has(n));
check('every token in tokens.json is exported (typed, as an alias, or as a CSS value)', !missing.length, missing.slice(0, 10).join(', '));
// A font stack is one family per entry, even where a quoted name comes later ("Times New Roman"); a role naming a token
// of another group (icon-size-md is {spacing-5}) is a reference, not a raw "{…}" CSS value; letter spacing in em is kept.
const stacks = Object.entries(base.font || {}).filter(([, f]) => f.$value.some((x) => /[,"']/.test(x) || !x.trim())).map(([k]) => k);
check('each font stack has one family per entry, quoted names unquoted', Object.keys(base.font || {}).length && !stacks.length, stacks.join(', '));
// (A color naming a theme's alias, which differs by theme, stays a CSS value.)
const rawRefs = Object.entries(cssOnly).filter(([g, v]) => g !== 'color' && isObj(v)).flatMap(([, g]) => Object.entries(g).filter(([, v]) => /^\{[^{}]+\}$/.test(v.css)).map(([k]) => k));
check('a token that names another token is a reference, not a "{…}" CSS value', !rawRefs.length, rawRefs.slice(0, 8).join(', '));
const styles = src.type.groups.flatMap((g) => g.styles).filter((x) => parseFloat(x.letterSpacing ?? '0') !== 0);
const flat0 = styles.filter((x) => !base.type?.[x.name.replace(/\./g, '_')]?.$value.letterSpacing.value).map((x) => x.name);
check(`the ${styles.length} type styles with letter spacing keep it`, styles.length && !flat0.length, flat0.join(', '));
const nAlias = new Set(Object.values(themes).map((t) => Object.keys(t.color || {}).length));
check(`each of the ${Object.keys(themes).length} themes, its mode with its brand's overlay, has the same aliases`, nAlias.size === 1, [...nAlias].join(', '));
const light = Object.keys(load(path.join(D, 'themes', 'light.tokens.json')).color);
const strays = themeFiles.filter(([f]) => f.startsWith('brands/')).flatMap(([f, t]) => Object.keys(t.color || {}).filter((k) => !light.includes(k)).map((k) => `${f}: ${k}`));
check('a brand overlay sets only aliases its mode file has', !strays.length, strays.slice(0, 5).join('; '));
done(report('Design tokens', R));
