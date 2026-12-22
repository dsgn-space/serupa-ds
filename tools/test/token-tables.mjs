// Every component's README shows its token table exactly as tools/tokens/readme-tables.mjs makes it from its
// <name>.tokens.json, so the docs list every token the package publishes, with the published default and
// description (E14). Fix a failure with npm run tokens; change a description in the tokens.json, not the README.
//   node tools/test/token-tables.mjs
import fs from 'node:fs';
import path from 'node:path';
import { PROJECT, done, report } from './lib.mjs';
import { cell, components, render, tableFor } from '../tokens/readme-tables.mjs';
import * as badge from '../tokens/badge-palette.mjs';

const R = [];
for (const c of components()) {
  const r = render(c);
  const name = `${c.name}: its README's token table matches ${path.basename(c.tokens)}`;
  if (r.error) R.push({ name, ok: false, detail: r.error });
  else R.push({ name, ok: r.text === r.old, detail: `${path.relative(PROJECT, c.readme)} is out of date: run npm run tokens` });
}
// Badge's palette tones are made from tokens.json too (F15): every chromatic family, its light solid step by contrast.
const b = badge.render();
R.push({ name: 'Badge.css: its palette tones match tokens.json', ok: !b.error && b.text === b.old, detail: b.error || 'src/components/Badge/Badge.css is out of date: run npm run tokens' });
const fams = (() => { try { return badge.families(JSON.parse(fs.readFileSync(path.join(PROJECT, 'tokens.json'), 'utf8'))); } catch (e) { return String(e); } })();
R.push({ name: 'Badge: 17 chromatic families, no grays, white on the light solid fill', ok: Array.isArray(fams) && fams.length === 17 && !fams.some((f) => /gray|slate|zinc|neutral|stone/.test(f.name)) && fams.find((f) => f.name === 'red')?.solid === 600 && fams.find((f) => f.name === 'amber')?.solid === 700, detail: JSON.stringify(fams) });
// The table itself: one row per token, the shared token as the default, and a heading per group on a long one.
const button = components().find((c) => c.name === 'Button');
const t = button ? tableFor(button.tokens) : '';
R.push({ name: 'a long table gets a heading per group, and a reference reads as the shared token\'s name', ok: /^\*\*Colors\*\*$/m.test(t) && t.includes('| `--button-gap-md` | `spacing-1.5` |') && t.includes('| `--button-ghost-bg` | `transparent` |'), detail: t.slice(0, 300) });
// A description's backslashes and pipes show as typed: every one, not only the first, outside code and in it.
const cases = [
  ['a | b | c', 'a \\| b \\| c'],
  ['C:\\x \\ y', 'C:\\\\x \\\\ y'],
  ['\\|', '\\\\\\|'],
  ['set `var(--spacing-0\\.5)` or `a|b`', 'set `var(--spacing-0\\.5)` or `a\\|b`'],
  ['two\nlines', 'two lines'],
];
const wrong = cases.filter(([s, want]) => cell(s) !== want);
R.push({ name: 'a cell escapes every backslash and pipe in prose, and only pipes in code', ok: !wrong.length, detail: wrong.map(([s, want]) => `${JSON.stringify(s)} gave ${JSON.stringify(cell(s))}, not ${JSON.stringify(want)}`).join('; ') });

// A token that isn't there draws nothing and says nothing: var(--color-border) left two Loader stories without their
// frame, and var(--focus-ring) the editor recipe without a focus ring. foundation.mjs checks the shipped CSS; this
// checks what people read and copy: stories, preview pages, guides, READMEs, the skills and the docs site. A var()
// with a fallback, one the file sets itself, and the internal --srp-, --sb- and --site- names are left alone.
const PREFIX = /^--(?:srp|sb|site)-/;
const plain = (s) => s.replace(/\\/g, '');
const known = new Set([...fs.readFileSync(path.join(PROJECT, 'tokens.css'), 'utf8').matchAll(/(--[\w.\\-]+)\s*:/g)].map((m) => plain(m[1])));
for (const c of components()) for (const m of fs.readFileSync(c.tokens, 'utf8').matchAll(/"cssVar": "([^"]+)"/g)) known.add(m[1]);
const files = ['src', 'docs', 'skills', 'site/src', '.storybook'].flatMap((d) => fs.readdirSync(path.join(PROJECT, d), { recursive: true }).map((f) => `${d}/${f}`))
  .filter((f) => /\.(?:mdx?|tsx|css|html)$/.test(f) && !/(?:^|\/)(?:generated|adr|rfcs)\/|\.test\.tsx$/.test(f));
const missing = [], retired = [];
for (const f of files) {
  const text = fs.readFileSync(path.join(PROJECT, f), 'utf8');
  const own = new Set([...text.matchAll(/(--[\w-]+)['"]?\s*:/g)].map((m) => m[1]));
  text.split('\n').forEach((line, i) => {
    for (const [, raw] of line.matchAll(/var\((--[\w.\\-]+)\s*\)/g)) {
      const name = plain(raw);
      if (name !== '--name' && !PREFIX.test(name) && !known.has(name) && !own.has(name)) missing.push(`${f}:${i + 1} ${name}`);
    }
    // A README that names a color by a bg- or fg- token that is gone, or by fg-muted, which no component reads.
    if (f.endsWith('/README.md')) for (const [, name] of line.matchAll(/`(?:--)?((?:bg|fg)-[a-z-]+)`/g)) {
      const cls = name.replace(/^bg-/, '');
      if (name === 'fg-muted' || !(known.has(`--${name}`) || known.has(`--${cls}`))) retired.push(`${f}:${i + 1} ${name}`);
    }
  });
}
R.push({ name: 'stories, previews and docs read only tokens that exist', ok: !missing.length, detail: missing.join('; ') });
R.push({ name: 'READMEs name the bg- and fg- tokens components read today', ok: !retired.length, detail: retired.join('; ') });

done(report('Token tables', R));
