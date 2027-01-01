#!/usr/bin/env node
// Trim Serupa's bundle.css to the classes a product actually uses.
//
// usage:  npx serupa-purge <source files or folders...> [-o out.css] [--css path/to/bundle.css] [--components] [--keep class ... | --keep @file]
//
// Scans the sources (HTML, JSX/TSX, JS/TS, Vue, Svelte, templates…) for anything that looks like a class name
// and writes a copy of bundle.css (by default the one in this package) with only the rules those classes need.
// Kept always: the component styles (srp-*, which components add at runtime), the few utility classes components
// add themselves (sr-only on the screen-reader announcer; dist/components.json lists them), @keyframes, @property,
// @font-face and rules that select no class. Responsive variants are matched by their full name ("md:flex").
//
// --components also drops the styles of components the sources never name. A component counts as used when one
// of its exports appears as a word (<Button, Serupa.Button, import { Button }), and it keeps the components it
// needs (IconButton keeps Button and Icon), from dist/components.json. Use it when the sources name every
// component the product renders.
//
// Class names must appear whole in the source: "md:grid-cols-3" is found, but a name built at runtime
// ("grid-cols-" + n) is not. List those with --keep, or a safelist file with --keep @file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './lib/fileProblem.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXT = ['.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.vue', '.svelte', '.astro', '.md', '.mdx', '.php', '.erb', '.hbs', '.njk', '.liquid', '.twig', '.py', '.json'];
const SKIP = ['node_modules', '.git', 'dist', 'build', '.next'];

// A link inside a folder is read when it points at a source file; a linked folder is left out (it may lead back up).
function* files(p) {
  const st = fs.statSync(p);
  if (st.isFile()) { yield p; return; }
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    const f = path.join(p, e.name);
    if (e.isDirectory()) { if (!SKIP.includes(e.name)) yield* files(f); }
    else if (EXT.some((x) => e.name.endsWith(x)) && (e.isFile() || (e.isSymbolicLink() && fs.statSync(f, { throwIfNoEntry: false })?.isFile()))) yield f;
  }
}

// Split CSS into top-level items: { kind: 'at' | 'rule' | 'stmt', pre, body }, without a full parser.
function blocks(s) {
  const out = [];
  let i = 0;
  const n = s.length;
  while (i < n) {
    if (/\s/.test(s[i])) { i++; continue; }
    let j = i, depth = 0, q = null, brace = -1;
    while (j < n) {
      const ch = s[j];
      if (q) {
        if (ch === '\\') { j += 2; continue; }
        if (ch === q) q = null;
      } else if (ch === '\\') { j += 2; continue; }   // an escaped character (.it\'s), not a quote or a brace
      else if (ch === '"' || ch === "'") q = ch;
      else if (ch === '{') { if (depth === 0) brace = j; depth++; }
      else if (ch === '}') { depth--; if (depth === 0) { j++; break; } }
      else if (ch === ';' && depth === 0) { j++; break; }
      j++;
    }
    const chunk = s.slice(i, j);
    if (brace >= 0) {   // a { in a string (@import "a{b}.css";) opens no block
      const pre = s.slice(i, brace).trim();
      out.push({ kind: pre.startsWith('@') ? 'at' : 'rule', pre, body: s.slice(brace + 1, j - 1) });
    } else out.push({ kind: 'stmt', pre: chunk.trim() });
    i = j;
  }
  return out;
}

// "\32 xl\:flex" -> "2xl:flex". An escape for no character (zero, a surrogate, past U+10FFFF) is U+FFFD, as in CSS.
const char = (h) => { const n = parseInt(h, 16); return n === 0 || (n >= 0xd800 && n <= 0xdfff) || n > 0x10ffff ? '\uFFFD' : String.fromCodePoint(n); };
const unescape = (c) => c.replace(/\\([0-9a-fA-F]{1,6}) ?/g, (_, h) => char(h)).replace(/\\(.)/g, '$1');
// The classes a selector names, not the text of an attribute selector or a string ([href$='.pdf'] names no class).
const classesIn = (sel) => [...sel.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""').replace(/\[[^\]]*\]/g, '[]').matchAll(/\.((?:[A-Za-z0-9_-]|\\[0-9a-fA-F]{1,6} ?|\\.)+)/g)].map((m) => unescape(m[1]));

// The srp-* classes to drop: those of the components in the manifest (dist/components.json) that the sources never
// name, nor any component they name needs.
export function unusedComponentClasses(manifest, used) {
  const words = new Set([...used].flatMap((w) => w.split(/[./:]/)));
  const all = manifest.components, keep = new Set();
  // A name more than one component exports (each one's label sets, en and id) says nothing about which is used: a
  // source with id="save" or lang="en" in it kept 45 components (GR99).
  const owners = new Map();
  for (const c of Object.values(all)) for (const e of c.exports) owners.set(e, (owners.get(e) || 0) + 1);
  const add = (n) => { if (keep.has(n) || !all[n]) return; keep.add(n); all[n].uses.forEach(add); };
  for (const [n, c] of Object.entries(all)) if (c.exports.some((e) => owners.get(e) === 1 && words.has(e))) add(n);
  const kept = new Set([...keep].flatMap((n) => all[n].classes));
  return new Set(Object.values(all).flatMap((c) => c.classes).filter((c) => !kept.has(c)));
}

// A selector with its :is() and :where() lists settled: one is kept when any of its selectors is (it matches when one
// does), and :not() needs none of its classes (:not(.unused) matches every element). What's left must all be used.
function settle(sel, ok) {
  const at = /:(is|where|matches|not)\(/i.exec(sel);
  if (!at) return sel;
  let d = 0, end = -1;
  for (let i = at.index + at[0].length - 1; i < sel.length; i++) { if (sel[i] === '(') d++; else if (sel[i] === ')' && --d === 0) { end = i; break; } }
  if (end < 0) return sel;
  const inner = sel.slice(at.index + at[0].length, end);
  if (at[1].toLowerCase() !== 'not' && !splitSelectors(inner).some((x) => ok(x.trim()))) return null;
  const rest = settle(sel.slice(end + 1), ok);
  return rest == null ? null : sel.slice(0, at.index) + rest;
}

export function purge(css, used, drop = new Set()) {
  const own = (sel) => classesIn(sel).every((c) => (c.startsWith('srp-') && !drop.has(c)) || used.has(c));
  const keepSelector = (sel) => { const s = settle(sel, keepSelector); return s != null && own(s); };
  const walk = (s) => {
    const out = [];
    for (const { kind, pre, body } of blocks(s)) {
      if (kind === 'stmt') { out.push(pre); continue; }
      if (kind === 'at') {
        // @scope (root) to (limit): goes with its root, a component's class; the rules inside are trimmed like the rest.
        const scope = /^@scope\s*\(([^)]*)\)/.exec(pre);
        if (scope && !keepSelector(scope[1])) continue;
        if (scope || /^@(media|supports|layer|container|starting-style)\b/.test(pre)) {   // rules inside: trimmed like the rest
          const inner = walk(body);
          if (inner.trim()) out.push(`${pre} { ${inner} }`);
        } else out.push(`${pre} {${body}}`);   // @keyframes, @property, @font-face…
        continue;
      }
      const kept = splitSelectors(pre).map((x) => x.trim()).filter(keepSelector);
      if (kept.length) out.push(`${kept.join(', ')} {${body}}`);
    }
    return out.join('\n');
  };
  // comments go first (an apostrophe in one would look like a string)
  return walk(stripComments(css));
}

// A selector list split at its top-level commas: not inside (), [] or a string, however deeply nested. A regex
// lookahead can't count depth: :is(.a, .b + :not(.c)) split inside the :is() and left invalid CSS (GR217).
export function splitSelectors(list) {
  const parts = [];
  let depth = 0, quote = '', start = 0;
  for (let i = 0; i < list.length; i++) {
    const ch = list[i];
    if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(' || ch === '[') depth++;
    else if ((ch === ')' || ch === ']') && depth) depth--;
    else if (ch === ',' && !depth) { parts.push(list.slice(start, i)); start = i + 1; }
  }
  parts.push(list.slice(start));
  return parts;
}

// A scan, not /\/\*[\s\S]*?\*\//g: on a stylesheet full of unclosed "/*" that regex tries every one to the end
// (quadratic), and this reads it once. An unclosed comment stays as it is, as the regex left it. A "/*" in a string
// (content: "/* x */") is text, not a comment.
function stripComments(css) {
  let out = '', i = 0, from = 0;
  const n = css.length;
  while (i < n) {
    const c = css[i];
    if (c === '"' || c === "'") {
      i++;
      while (i < n && css[i] !== c && css[i] !== '\n') i += css[i] === '\\' ? 2 : 1;
      i++;
      continue;
    }
    if (c === '/' && css[i + 1] === '*') {
      const close = css.indexOf('*/', i + 2);
      if (close < 0) break;
      out += css.slice(from, i);
      i = from = close + 2;
      continue;
    }
    i++;
  }
  return out + css.slice(from);
}

export function usedClasses(sources, keep = []) {
  const used = new Set();
  for (const src of sources) {
    for (const f of files(src)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/[A-Za-z0-9_:./%@-]+/g)) used.add(m[0]);
  }
  for (const k of keep) {
    if (k.startsWith('@')) for (const w of fs.readFileSync(k.slice(1), 'utf8').split(/\s+/)) { if (w) used.add(w); }
    else used.add(k);
  }
  return used;
}

const USAGE = 'usage: serupa-purge <source files or folders...> [-o out.css] [--css bundle.css] [--components] [--keep class ...]';
// A mistake on the command line ends with what went wrong and the usage, not a stack trace.
const stop = (message) => { console.error(`serupa-purge: ${message}\n${USAGE}`); process.exit(2); };

function main(argv) {
  const sources = [], keep = [];
  let out = 'bundle.min.css', css = path.join(HERE, '..', 'dist', 'bundle.css'), mode = 'src', components = false;
  const value = (i) => (argv[i] && !argv[i].startsWith('-') ? argv[i] : stop(`${argv[i - 1]} needs a file name`));
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\nimport ')[0].replace(/^#!.*\n/, '').replace(/^\/\/ ?/gm, '')); return; }
    if (a === '-o' || a === '--out') { out = value(++i); mode = 'src'; }
    else if (a === '--css') { css = value(++i); mode = 'src'; }
    else if (a === '--keep') mode = 'keep';
    else if (a === '--components') { components = true; mode = 'src'; }
    else if (mode === 'keep' && /^-[a-z]/i.test(a) && a.length > 2) keep.push(a);   // a negative utility: -m-2, -translate-x-1
    else if (a.startsWith('-')) stop(`unknown option ${a}`);
    else if (mode === 'keep') keep.push(a);
    else sources.push(a);
  }
  if (!sources.length) stop('no source files or folders given');
  for (const f of [...sources, css, ...keep.filter((k) => k.startsWith('@')).map((k) => k.slice(1))]) if (!fs.existsSync(f)) stop(`no such file or folder: ${f}`);
  const full = fs.readFileSync(css, 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'dist', 'components.json'), 'utf8'));
  const used = usedClasses(sources, [...keep, ...manifest.runtimeUtilities]);
  const drop = components ? unusedComponentClasses(manifest, used) : new Set();
  const result = purge(full, used, drop);
  fs.writeFileSync(out, result + '\n');
  console.log(`${out}: ${(result.length / 1024).toFixed(1)} KB (from ${Math.round(full.replace(/\/\*[\s\S]*?\*\//g, '').length / 1024)} KB)`);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // No top-level await here: the PostCSS plugin require()s this file, and require() refuses a module that awaits.
  Promise.resolve(run('serupa-purge', main, process.argv.slice(2))).then((code) => { if (code !== undefined) process.exitCode = code; });
}
