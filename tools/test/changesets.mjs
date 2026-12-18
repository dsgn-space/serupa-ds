// Changesets the release can read: tools/changesets.mjs, which both the pull request check (changeset-check.mjs) and
// the release (version.mjs) use, reads each kind of changeset right, and every pending .changeset/*.md parses, so a
// changeset that names the package wrong or lost its front matter fails here rather than on main in the release.
//   node tools/test/changesets.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { PROJECT, read, report, done } from './lib.mjs';
import { entriesOf, parseChangeset } from '../changesets.mjs';

const R = [];
const t = (name, ok, detail) => R.push({ name, ok: !!ok, detail });
const name = 'serupa-ds';
const cases = [
  ['double quotes', '---\n"serupa-ds": minor\n---\n\n- Added: x.\n', 'minor'],
  ['single quotes', "---\n'serupa-ds': major\n---\n\n- Changed: x.\n", 'major'],
  ['no quotes', '---\nserupa-ds: patch\n---\n\n- Fixed: x.\n', 'patch'],
  ['Windows line ends', '---\r\n"serupa-ds": minor\r\n---\r\n\r\n- Added: x.\r\n', 'minor'],
];
for (const [label, text, want] of cases) {
  const got = parseChangeset(text, name);
  t(`reads a ${want} bump (${label})`, got.bump === want && got.body.includes('x.'), JSON.stringify(got));
}
const bad = [
  ['no front matter', '- Fixed: x.\n', 'front matter'],
  ['another package', '---\n"serupa": minor\n---\n\n- Added: x.\n', 'no bump'],
  ['a longer name that starts the same', '---\n"serupa-ds-extra": minor\n---\n\n- Added: x.\n', 'no bump'],
  ['an unknown bump', '---\n"serupa-ds": huge\n---\n\n- Added: x.\n', 'no bump'],
];
for (const [label, text, word] of bad) {
  const got = parseChangeset(text, name);
  t(`refuses a changeset with ${label}`, got.error?.includes(word), JSON.stringify(got));
}
// The name is matched as text: a dot in a future scoped name doesn't stand for any character.
t('matches a scoped name literally', parseChangeset('---\n"@diki/serupa.ds": minor\n---\n', '@diki/serupa.ds').bump === 'minor'
  && !!parseChangeset('---\n"@diki/serupaXds": minor\n---\n', '@diki/serupa.ds').error, 'escape the name');

const dir = path.join(PROJECT, '.changeset');
const pkg = JSON.parse(read('package.json')).name;
const pending = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md') : [];
const unreadable = pending.map((f) => [f, parseChangeset(fs.readFileSync(path.join(dir, f), 'utf8'), pkg).error]).filter(([, e]) => e);
t(`every pending changeset has a bump for ${pkg} (${pending.length})`, !unreadable.length, unreadable.map(([f, e]) => `.changeset/${f}: ${e}`).join('; '));

// A lone * outside code is an emphasis mark to the docs' markdown: "Fields marked * are required." italicised the rest
// of its entry and turned the code spans after it inside out, so one inline code ran 1,962px wide and every page that
// lists the entry (the Changelog, Card, Field…) scrolled sideways 856px at 1280px. A * that is meant goes in code (`*`,
// `aria-*`) or is escaped (\*); ** (bold) and a "* " bullet are fine.
const loneStars = (file, text) => text.split('\n').flatMap((line, i) => {
  const bare = line.replace(/`[^`]*`/g, '').replace(/\\\*/g, '').replace(/\*\*/g, '').replace(/^\s*\* /, '');
  return bare.includes('*') ? [`${file}:${i + 1} …${bare.match(/.{0,30}\*.{0,30}/)[0]}…`] : [];
});
t('loneStars finds a bare * and leaves code, escapes, bold and bullets alone',
  loneStars('x', 'Fields marked * are required.').length === 1 && loneStars('x', 'data-* and id').length === 1
  && !loneStars('x', '* A `*` on each, `aria-*`, \\* and **bold**.').length);
const starred = [['CHANGELOG.md', read('CHANGELOG.md')], ...pending.map((f) => [`.changeset/${f}`, fs.readFileSync(path.join(dir, f), 'utf8')])].flatMap(([f, x]) => loneStars(f, x));
t('no changeset or CHANGELOG.md line has a lone * outside code (the docs read it as emphasis)', !starred.length,
  `${starred.slice(0, 5).join('; ')}: put it in code (\`*\`) or escape it (\\*)`);

t('a fenced example keeps its lines under the entry, not joined into one inline code',
  JSON.stringify(entriesOf('New x\nmore.\n\n```js\na();\nb();\n```\n\nAfter.')) === JSON.stringify(['New x more.\n\n  ```js\n  a();\n  b();\n  ```\n\n  After.']),
  JSON.stringify(entriesOf('New x\nmore.\n\n```js\na();\nb();\n```\n\nAfter.')));
const flattened = read('CHANGELOG.md').split('\n').flatMap((l, i) => (/\S.*```/.test(l) && !/^\s*```/.test(l) ? [`CHANGELOG.md:${i + 1}`] : []));
t('no CHANGELOG.md entry has a code fence joined into its line', !flattened.length, flattened.join(', '));

// GR195: a lead sentence with bullets stays one entry, the bullets nested; bullets alone are one entry each.
t('a lead sentence keeps its bullets nested under it', JSON.stringify(entriesOf('Four mistakes warn.\n\n- Select: a.\n- NumberInput: b.\n')) === JSON.stringify(['Four mistakes warn.\n  - Select: a.\n  - NumberInput: b.']), JSON.stringify(entriesOf('Four mistakes warn.\n\n- Select: a.\n- NumberInput: b.\n')));
t('bullets alone are one entry each, and plain text is one', JSON.stringify(entriesOf('- Fixed: a.\n- Added: b.')) === JSON.stringify(['Fixed: a.', 'Added: b.']) && JSON.stringify(entriesOf('One\nline.')) === JSON.stringify(['One line.']));

// changeset-check.mjs: which changes need a changeset. Each case is a commit on a scratch repository holding a copy of
// the check, compared with the commit before it.
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'serupa-changeset-check-'));
  // Without GIT_* from the caller: run from a git hook (GIT_DIR set), -C alone would commit into the caller's repository.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8', env });
  const put = (f, text) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); };
  for (const f of ['tools/changeset-check.mjs', 'tools/changesets.mjs', 'tools/api-diff.mjs', 'tools/build/registry.mjs', 'docs/changes.ts']) put(f, read(f));
  const pkg = { name, version: '1.0.0', scripts: { test: 'a' }, devDependencies: { vitest: '1.0.0' }, dependencies: {} };
  put('package.json', JSON.stringify(pkg));
  git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'base');
  const needs = (label, change) => {
    const base = git('rev-parse', 'HEAD').trim();
    change(); git('add', '-A'); git('commit', '-qm', label);
    const r = spawnSync(process.execPath, [path.join(dir, 'tools/changeset-check.mjs'), base], { cwd: dir, encoding: 'utf8' });
    return r.status !== 0;
  };
  t('a devDependency or script update needs no changeset', !needs('dev', () => put('package.json', JSON.stringify({ ...pkg, scripts: { test: 'b' }, devDependencies: { vitest: '2.0.0' } }))));
  t('a new dependency needs one (package.json reaches every project)', needs('dep', () => put('package.json', JSON.stringify({ ...pkg, dependencies: { x: '1.0.0' } }))));
  t('a change to tools/tokens/ needs one (the build writes it into tokens.css and debug.js)', needs('tokens', () => put('tools/tokens/contrast-pairs.mjs', 'export const PAIRS = [];')));
  t('a change to tools/lint/a11y-components.mjs needs one (the build writes it into eslint.js)', needs('lint', () => put('tools/lint/a11y-components.mjs', 'export const a = 1;')));
  t('a change to another lint rule needs none', !needs('rule', () => put('tools/lint/no-literal-words.mjs', 'export const b = 1;')));
  // The API decides the smallest bump: a prop that goes away is a major, not the minor a new prop is.
  const api = (props) => `// exports: Chip, type ChipProps\ninterface ChipProps {\n${props.map((p) => `    ${p}?: string | undefined;\n`).join('')}}\ndeclare const Chip: (props: ChipProps) => null;\n`;
  const bump = (b) => `---\n"${name}": ${b}\n---\n\n- Chip changed.\n`;
  const chip = (props, b, f) => { put('tools/test/baseline-api/Chip.d.ts', api(props)); put('src/components/Chip/Chip.tsx', `// ${props.join(', ')}\n`); put(`.changeset/${f}.md`, bump(b)); };
  t('a new component with a minor changeset passes', !needs('chip', () => chip(['tone'], 'minor', 'chip')));
  t('a new prop with a minor changeset passes', !needs('add', () => chip(['tone', 'size'], 'minor', 'add')));
  t('a removed prop with a minor changeset fails (it breaks code that passes it)', needs('remove', () => chip(['size'], 'minor', 'remove')));
  t('a removed prop with a major changeset passes', !needs('remove-major', () => chip([], 'major', 'remove-major')));
  // An alpha or beta component may change its API in a minor (registry.mjs, status).
  put('src/components/Chip/Chip.tsx', '/** A chip. @beta */\nexport const Chip = () => null;\n'); git('add', '-A'); git('commit', '-qm', 'beta');
  t('a removed prop of a beta component with a minor changeset passes', !needs('beta', () => { put('tools/test/baseline-api/Chip.d.ts', api(['tone'])); put('src/components/Chip/Chip.tsx', '/** A chip. @beta */\nexport const Chip = () => null; // tone\n'); put('.changeset/beta.md', bump('minor')); }));
  t('…and the same component once stable needs a major again', needs('stable', () => { put('tools/test/baseline-api/Chip.d.ts', api(['tone', 'size'])); put('src/components/Chip/Chip.tsx', '/** A chip. */\nexport const Chip = () => null;\n'); put('.changeset/stable.md', bump('minor')); }) === false
    && needs('stable-remove', () => { put('tools/test/baseline-api/Chip.d.ts', api(['size'])); put('src/components/Chip/Chip.tsx', '/** A chip. */\nexport const Chip = () => null; // size\n'); put('.changeset/stable-remove.md', bump('minor')); }));
  // main moves on after the branch starts: what main added since is not something the branch removed.
  {
    const tok = (names) => JSON.stringify({ color: { tokens: names.map(([n, v]) => ({ name: n, value: v })) } });
    put('tokens.json', tok([['a', '#000000']])); git('add', '-A'); git('commit', '-qm', 'tokens');
    const main = git('rev-parse', '--abbrev-ref', 'HEAD').trim();
    git('checkout', '-qb', 'side');
    put('tokens.json', tok([['a', '#111111']])); put('.changeset/side.md', bump('patch')); git('add', '-A'); git('commit', '-qm', 'side');
    git('checkout', '-q', main);
    put('tokens.json', tok([['a', '#000000'], ['b', '#222222']])); git('add', '-A'); git('commit', '-qm', 'main adds b');
    git('checkout', '-q', 'side');
    const r = spawnSync(process.execPath, [path.join(dir, 'tools/changeset-check.mjs'), main], { cwd: dir, encoding: 'utf8' });
    t('a token main added after the branch started isn\'t read as one the branch removed', r.status === 0, (r.stdout + r.stderr).slice(0, 400));
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

done(report('Changesets', R));
