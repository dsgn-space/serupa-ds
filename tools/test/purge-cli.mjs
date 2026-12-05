// serupa-purge's command line, without a browser (page.mjs checks what it keeps): a mistake in the arguments ends
// with a message and exit 2, not a stack trace; a linked source file is read and a linked folder or a link to a
// folder is skipped without crashing; a CSS escape for no character reads as U+FFFD, as CSS says; the rules inside
// @starting-style are trimmed like those inside @media, and an @scope goes with its root; with --components, a word every component exports (their
// label sets, en and id) marks none of them used. Build first.
//   node tools/test/purge-cli.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { PROJECT, report, done, fail } from './lib.mjs';
import { purge, unusedComponentClasses, usedClasses } from '../../bin/serupa-purge.mjs';

const R = [];
const t = (name, ok, detail) => R.push({ name, ok: !!ok, detail });
if (!fs.existsSync(path.join(PROJECT, 'dist', 'components.json'))) fail('dist/components.json is missing: run npm run build first');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'serupa-purge-'));
const cli = (...args) => spawnSync(process.execPath, [path.join(PROJECT, 'bin', 'serupa-purge.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
try {
  fs.writeFileSync(path.join(dir, 'page.html'), '<div class="flex"></div>');
  for (const [label, args, word] of [
    ['-o with no file name', ['page.html', '-o'], '-o needs a file name'],
    ['--css followed by an option', ['page.html', '--css', '--components'], '--css needs a file name'],
    ['an unknown option', ['page.html', '--minify'], 'unknown option --minify'],
    ['a source that isn\'t there', ['missing.html'], 'no such file or folder: missing.html'],
    ['a safelist file that isn\'t there', ['page.html', '--keep', '@safe.txt'], 'no such file or folder: safe.txt'],
    ['no sources', [], 'no source files or folders given'],
  ]) {
    const r = cli(...args);
    t(`stops on ${label}, saying so`, r.status === 2 && String(r.stderr).includes(String(word)) && String(r.stderr).includes('usage:') && !/\n\s+at /.test(String(r.stderr)), `exit ${r.status}: ${String(r.stderr).slice(0, 300)}`);
  }
  const ok = cli('page.html', '-o', 'out.css');
  t('a correct command still writes the file', ok.status === 0 && fs.existsSync(path.join(dir, 'out.css')), ok.stderr.slice(0, 300));
  const negative = cli('page.html', '--keep', '-m-2', '-o', 'neg.css');
  t('--keep takes a negative utility class (-m-2), not as an option', negative.status === 0, negative.stderr.slice(0, 300));
  const after = cli('--keep', 'foo', '--components', 'page.html', '-o', 'after.css');
  t('--components ends the --keep list: the source after it is a source', after.status === 0, after.stderr.slice(0, 300));

  // Links in a source folder: a linked file is read; a link to a folder whose name looks like a source, and a link
  // back up the tree, are skipped.
  const src = path.join(dir, 'src');
  fs.mkdirSync(path.join(src, 'real'), { recursive: true });
  fs.writeFileSync(path.join(src, 'real', 'a.tsx'), 'className="grid"');
  fs.writeFileSync(path.join(dir, 'outside.ts'), 'className="hidden"');
  let linked = true;
  try {
    fs.symlinkSync(path.join(dir, 'outside.ts'), path.join(src, 'linked.ts'));
    fs.symlinkSync(path.join(src, 'real'), path.join(src, 'folder.js'));
    fs.symlinkSync(src, path.join(src, 'real', 'up'));
  } catch { linked = false; }   // no symbolic links on this system (Windows without the right): nothing to check
  if (linked) {
    let used = null, error = '';
    try { used = usedClasses([src]); } catch (e) { error = String(e); }
    t('reads a linked source file, and skips linked folders without crashing', used?.has('grid') && used.has('hidden'), error || [...(used || [])].join(' '));
  }

  // Escapes: \0, a surrogate and a code point past U+10FFFF are U+FFFD in CSS; String.fromCodePoint throws on the last.
  let out = '', error = '';
  try { out = purge('.a\\110000 b { color: red } .\\31 0 { color: blue } .x\\D800 { color: green }', new Set(['10', 'a�b', 'x�'])); } catch (e) { error = String(e); }
  t('reads a CSS escape for no character as U+FFFD instead of throwing', !error && out.includes('color: red') && out.includes('color: blue') && out.includes('color: green'), error || out);

  // A selector list with nested parentheses (ButtonGroup's :is(.x, .y + :not(.z)), GR217): split only at its top-level
  // commas, so a dropped component's selector goes whole and the rest stays valid CSS.
  const nested = purge('.srp-button-group > :is(.srp-btn--primary, .srp-btn--primary + :not(.srp-btn)) + .srp-btn--primary, .srp-btn { color: red }', new Set(), new Set(['srp-button-group']));
  t('splits a selector list only at its top-level commas', nested.trim() === '.srp-btn { color: red }', nested);
  const kept = purge('.srp-btn:is(.a, .b + :not(.c)), .srp-x[title="1,2"] { color: red }', new Set(['a', 'b', 'c']));
  const either = purge(':is(.srp-btn, .link) { cursor: pointer } :where(.grid, .flex) > p { margin: 0 } :is(.nope, .gone) { color: red } .grid:not(.unused) { gap: 0 }', new Set(['grid']), new Set(['srp-btn']));
  t('keeps an :is() or :where() rule when any one of its selectors is used, and reads :not() as needing nothing', either.includes(':where(.grid, .flex) > p') && either.includes('.grid:not(.unused)') && !either.includes('.nope') && !either.includes(':is(.srp-btn'), either);
  const one = purge(':is(.srp-btn, .link) { cursor: pointer }', new Set(['link']));
  t('…a used utility in an :is() keeps the rule though a component beside it is dropped', one.includes(':is(.srp-btn, .link)'), one);
  t('keeps a selector whose parentheses or attribute value hold commas, whole', kept.includes('.srp-btn:is(.a, .b + :not(.c))') && kept.includes('.srp-x[title="1,2"]'), kept);

  // An attribute selector's text is no class, a "/*" in a string is no comment, and a "{" in a string opens no block.
  const strings = purge('a[href$=\'.pdf\'] { text-decoration: underline; } .srp-a::before { content: "/* keep me */"; } /* gone */ .b[data-x=".c"] { color: red }', new Set(['b']));
  t('keeps a rule whose attribute selector holds a dot, and a "/*" inside a string', strings.includes("a[href$='.pdf'] {") && strings.includes('content: "/* keep me */"') && strings.includes('.b[data-x=".c"]') && !strings.includes('gone'), strings);
  // An escaped quote in a selector (.it\'s) is a character of the class, not the start of a string that runs on.
  const quote = purge(".it\\'s { color: red } .unused { color: blue } .srp-gone { color: green }", new Set(["it's"]), new Set(['srp-gone']));
  t('reads an escaped quote in a selector as part of the class, so the rules after it are still read', quote.includes('color: red') && !quote.includes('unused') && !quote.includes('srp-gone'), quote);
  const imported = purge('@import "foo{bar}.css";\n.srp-a { color: red; }', new Set());
  t('keeps an @import whose address holds braces as it is', imported === '@import "foo{bar}.css";\n.srp-a { color: red; }', imported);

  // @starting-style holds rules like @media does: a dropped component's or an unused class's go with it.
  const start = purge('@starting-style { .srp-dialog { opacity: 0 } .srp-btn { opacity: 0 } .grid { opacity: 0 } }', new Set(), new Set(['srp-dialog']));
  t('trims the rules inside @starting-style', start.includes('.srp-btn') && !start.includes('srp-dialog') && !start.includes('.grid'), start);

  // @scope goes with its root: a dropped component's scope goes whole; a kept one's rules are trimmed as the rest are.
  const scoped = purge('@scope (.srp-prose) to (.srp-x) { :scope :where(ul) { color: red } } @scope (.srp-card) { :scope .grid { color: red } :scope p { color: blue } }', new Set(), new Set(['srp-prose']));
  t('drops an @scope whose root is a dropped component, and trims the rules inside a kept one', !scoped.includes('srp-prose') && scoped.includes('@scope (.srp-card)') && scoped.includes(':scope p') && !scoped.includes('.grid'), scoped);

  // --components: a word every component's label sets share (en, id) marks none of them used (GR99).
  const manifest = JSON.parse(fs.readFileSync(path.join(PROJECT, 'dist', 'components.json'), 'utf8'));
  const dropped = (words) => [...unusedComponentClasses(manifest, new Set(words))].sort();
  const button = dropped(['Button', 'Save']);
  t('--components: id="save" or lang="en" in the sources keeps no more components than without', JSON.stringify(dropped(['Button', 'Save', 'id', 'en', 'lang'])) === JSON.stringify(button) && !button.includes('srp-btn') && button.includes('srp-toast'), `${dropped(['Button', 'id', 'en']).length} classes dropped, ${button.length} without id and en`);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
done(report('serupa-purge command line', R));
