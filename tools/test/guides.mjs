// Usage guides: every component's README.md has the sections docs/usage-guide-template.md requires, so each
// Storybook page says when to use the component, when not to, and how it meets accessibility; and every test or
// tool file a guide names (`tools/test/menu.mjs`, `Menu.test.tsx`) exists; and every class the docs name exists in
// dist/bundle.css (npm run build first), so a page never recommends one that does nothing; and every Storybook link
// in the docs, guides and stories opens a page or story that exists.
//   node tools/test/guides.mjs
import fs from 'node:fs';
import path from 'node:path';
import { PROJECT, report, done } from './lib.mjs';

const REQUIRED = ['When to use', 'When not to use', 'How to use', 'Accessibility', 'Props', 'Component tokens'];
const DIR = path.join(PROJECT, 'src', 'components');
const COMPONENTS = new Set(fs.readdirSync(DIR).map((n) => n.toLowerCase()));
const R = [];
const t = (name, ok, detail) => R.push({ name, ok: !!ok, detail });
for (const name of fs.readdirSync(DIR).sort()) {
  if (!fs.existsSync(path.join(DIR, name, `${name}.tsx`))) continue;
  const file = path.join(DIR, name, 'README.md');
  if (!fs.existsSync(file)) { t(`${name}: has a usage guide (README.md)`, false, 'missing'); continue; }
  const raw = fs.readFileSync(file, 'utf8'), md = raw.replace(/```[\s\S]*?```/g, '');
  const named = [...raw.matchAll(/`(tools\/[\w./-]+\.\w+|\w+\.test\.tsx)`/g)].map((m) => m[1]);
  const gone = named.filter((f) => !fs.existsSync(f.startsWith('tools/') ? path.join(PROJECT, f) : path.join(DIR, name, f)));
  if (named.length) t(`${name}: the files the guide names exist`, !gone.length, `not found: ${gone.join(', ')}`);
  const headings = [...md.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]);
  const missing = REQUIRED.filter((h) => !headings.includes(h));
  const order = REQUIRED.filter((h) => headings.includes(h)).map((h) => headings.indexOf(h));
  const inOrder = order.every((v, i) => !i || v > order[i - 1]);
  t(`${name}: the guide has ${REQUIRED.join(', ')}, in that order`, !missing.length && inOrder, missing.length ? `missing: ${missing.join(', ')}` : `order: ${headings.join(' · ')}`);
  // Other names (LG1): an optional "**Also called:**" line right under the first paragraph, which Guides/Choose a
  // component lists. A name another component has (Stepper, Calendar) would send the reader to the wrong page.
  const also = /^\*\*Also called:\*\* (.+)$/m.exec(md);
  if (also) {
    const intro = md.split(/^## /m)[0], names = also[1].replace(/\.\s*$/, '').split(/,\s*/);
    const taken = names.filter((n) => n.toLowerCase().replace(/\s+/g, '') !== name.toLowerCase() && COMPONENTS.has(n.toLowerCase().replace(/\s+/g, '')));
    t(`${name}: "Also called" sits in the intro and names no other component`, intro.includes(also[0]) && !taken.length && names.every(Boolean), taken.length ? `another component's name: ${taken.join(', ')}` : 'move it under the first paragraph');
  }
  // Where an id lands (BC2): the root, the native field inside, or nowhere. A reader needs to know before pointing a
  // <label htmlFor>, aria-describedby or a link at it. A `| \`id\` |` row, or `id` named in prose, under Props.
  const props = (md.split(/^## Props\s*$/m)[1] || '').split(/^## /m)[0];
  t(`${name}: the Props section says where \`id\` goes`, /`id`/.test(props), 'add an `id` row: the root element, the native field inside, or not a prop');
  // What the keyboard does, under Accessibility: a "### Keyboard" part or a "**Keyboard:**" line ("none: it isn't
  // focusable" is an answer). A component that handles keys itself (keydown in its source) needs a | Key | … | table.
  const a11y = (md.split(/^## Accessibility\s*$/m)[1] || '').split(/^## /m)[0];
  const said = /^### Keyboard\b|\*\*Keyboard:\*\*/m.test(a11y);
  const table = /^\s*\| Key \|/m.test(a11y);
  const keys = /onKeyDown|keydown/.test(fs.readFileSync(path.join(DIR, name, `${name}.tsx`), 'utf8'));
  const ok = said && (!keys || table);
  const why = !said ? 'no "### Keyboard" part or "**Keyboard:**" line under Accessibility' : 'it handles keys: add a | Key | Does | table';
  t(`${name}: the guide says what the keyboard does`, ok, why);
  // A keys table sits under its own "### Keyboard" heading, where readers and the page's contents find it, not inside a bullet.
  if (table) t(`${name}: the keys table sits under "### Keyboard"`, /^### Keyboard\b[\s\S]*^\| Key \|/m.test(a11y), 'put "### Keyboard" over the | Key | Does | table, after the Accessibility bullets, and take the table out of the list');
  // ...and nowhere else: a "### Keyboard" or a keys table under Props (Timeline's was) is missed by a reader looking
  // under Accessibility, where every other guide has it (Gemini's site review, 25 December).
  const outside = md.replace(/^## Accessibility\s*$[\s\S]*?(?=^## )/m, '').replace(/^```[\s\S]*?^```/gm, '');
  t(`${name}: "### Keyboard" and the keys table are only under Accessibility`, !/^### Keyboard\b|^\s*\| Key \|/m.test(outside), 'move them under ## Accessibility, after its bullets');
  // A table ends at a blank line: a sentence right under its last row is read as one more row of one cell
  // (FormattedNumber's note under Props was, Gemini's site review, 25 December).
  const glued = md.replace(/^```[\s\S]*?^```/gm, '').split('\n').map((l, i, a) => (/^\|/.test(l) && a[i + 1] && /^[^|\s<]/.test(a[i + 1]) ? a[i + 1] : null)).filter(Boolean);
  t(`${name}: every table ends with a blank line`, !glued.length, `put a blank line before: ${glued.map((l) => l.slice(0, 60)).join(' | ')}`);
  // Every component's page has the same sections, so people find the same thing in the same place. What a picture shows
  // (variants, sizes, states, motion) is said beside its example, whose note is the comment above the story.
  const extra = [...md.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]).filter((h) => !REQUIRED.includes(h) && h !== 'Anatomy');
  t(`${name}: only the sections every guide has`, !extra.length, `${extra.join(', ')}: make it a "### " part of How to use, or a note on its example`);
  const storySource = fs.readFileSync(path.join(DIR, name, `${name}.stories.tsx`), 'utf8');
  const exported = [...storySource.matchAll(/^export const (\w+)[^\n]*/gm)];
  const bare = exported.filter((m, i) => i > 0 && !/^(Do|Dont)[A-Z]/.test(m[1]) && !/'!autodocs'/.test(storySource.slice(m.index, exported[i + 1]?.index)) && !/\*\/\s*$/.test(storySource.slice(0, m.index))).map((m) => m[1]);
  t(`${name}: each example has a note`, !bare.length, `${bare.join(', ')}: say what it shows in a /** comment */ above it`);
  // Do and don't (docs/doDont.tsx): each Do followed by its Don't, and every story they name exported from the stories file.
  const dd = (md.split(/^### Do and don't\s*$/m)[1] || '').split(/^##+ /m)[0];
  if (dd) {
    // It closes "How to use": the rules of thumb sit beside the other advice on when and how to use it, in every guide alike.
    const under = [...md.split(/^### Do and don't\s*$/m)[0].matchAll(/^## (.+?)\s*$/gm)].pop()?.[1];
    t(`${name}: Do and don't sits under How to use`, under === 'How to use', `it's under "${under}": move "### Do and don't" to the end of "## How to use"`);
    const items = [...dd.matchAll(/^- \*\*(Do|Don't):\*\* .+? \(`(\w+)`\)\s*$/gm)].map((m) => ({ kind: m[1], story: m[2] }));
    const bullets = (dd.match(/^- /gm) || []).length;
    const paired = items.length > 0 && items.length === bullets && items.length % 2 === 0 && items.every((it, i) => it.kind === (i % 2 ? "Don't" : 'Do'));
    t(`${name}: each Do has its Don't, and each names its story`, paired, 'write "- **Do:** <rule> (`Story`)" then "- **Don\'t:** <rule> (`Story`)"');
    const storiesFile = path.join(DIR, name, `${name}.stories.tsx`);
    const src = fs.existsSync(storiesFile) ? fs.readFileSync(storiesFile, 'utf8') : '';
    const missingStories = items.filter((it) => !new RegExp(`^export const ${it.story}\\b`, 'm').test(src)).map((it) => it.story);
    t(`${name}: the Do and don't stories exist`, !missingStories.length, `not exported: ${missingStories.join(', ')}`);
  }
}
// The classes the docs name: each word of a class="…" in an example, and each prefixed class in backticks
// (`md:gap-12`). Utilities have only breakpoint prefixes, so `hover:scale-105` or `focus:not-sr-only` would silently
// do nothing. A bare `scale-105` in backticks is left alone: a token has the same name.
const bundle = path.join(PROJECT, 'dist', 'bundle.css');
if (!fs.existsSync(bundle)) t('the classes the docs name exist in dist/bundle.css', false, 'npm run build first');
else {
  const css = fs.readFileSync(bundle, 'utf8');
  const exists = (c) => css.includes('.' + c.replace(/[:/.[\]%]/g, (m) => '\\' + m));
  const docs = ['README.md', ...fs.readdirSync(path.join(PROJECT, 'docs')).filter((f) => /\.mdx?$/.test(f)).map((f) => `docs/${f}`),
    ...fs.readdirSync(DIR).map((n) => `src/components/${n}/README.md`).filter((f) => fs.existsSync(path.join(PROJECT, f)))];
  const unknown = [];
  for (const f of docs) {
    const text = fs.readFileSync(path.join(PROJECT, f), 'utf8');
    const named = [
      ...[...text.matchAll(/class(?:Name)?="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => /^[a-z-]/.test(c)),
      ...[...text.matchAll(/`([^`\n]+)`/g)].flatMap((m) => m[1].split(/\s+/)).filter((w) => /^[a-z0-9]+:[a-z-][\w\-/.[\]%]*$/.test(w)),
    ];
    for (const c of new Set(named)) if (!exists(c)) unknown.push(`${f}: ${c}`);
  }
  t('the classes the docs name exist in dist/bundle.css', !unknown.length, unknown.slice(0, 12).join(', '));
}
// Choose a component (docs/ChooseAComponent.mdx) places every component next to the ones it can be mistaken for, so a
// new one is placed when it merges. A component with nothing alike can be listed here instead; adding one is a
// decision. Since 11 Nov 2026 every component is on the page, the ones for showing text and values included.
const ALONE = [];
const choose = fs.readFileSync(path.join(PROJECT, 'docs', 'ChooseAComponent.mdx'), 'utf8');
const unplaced = fs.readdirSync(DIR).filter((n) => fs.existsSync(path.join(DIR, n, `${n}.tsx`)) && !ALONE.includes(n) && !choose.includes(`-${n.toLowerCase()}--docs)`));
t('Choose a component: every component is on the page, or on the nothing-alike list in tools/test/guides.mjs', !unplaced.length, `not placed: ${unplaced.join(', ')}`);
const placedAlone = ALONE.filter((n) => choose.includes(`-${n.toLowerCase()}--docs)`) || !fs.existsSync(path.join(DIR, n, `${n}.tsx`)));
t('Choose a component: the nothing-alike list names only components that exist and are not on the page', !placedAlone.length, `take off the list: ${placedAlone.join(', ')}`);
// Every Storybook link (?path=/docs/<id>--docs or ?path=/story/<id>--<story>) in the docs pages, the doc blocks, the
// guides and the stories goes to a page that exists: a component's stories or an MDX page, by its title as Storybook
// makes the id ("Guides/Choose a component" → guides-choose-a-component). A story link also names a story the file exports.
const storyId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
const titles = new Set(), stories = new Set(), linking = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== 'generated') walk(p); continue; }
    if (/\.(mdx?|tsx)$/.test(e.name)) linking.push(p);
    if (!/\.(stories\.tsx|mdx)$/.test(e.name)) continue;
    const text = fs.readFileSync(p, 'utf8');
    for (const m of text.matchAll(/(?:^\s*title: |<Meta title=)['"]([^'"]+)['"]/gm)) {
      const id = storyId(m[1]);
      titles.add(id);
      for (const x of text.matchAll(/^export const (\w+)\s*(?::[^=]+)?=/gm)) stories.add(`${id}--${kebab(x[1])}`);
    }
  }
};
walk(path.join(PROJECT, 'src')); walk(path.join(PROJECT, 'docs'));
const broken = [];
for (const f of linking) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/\?path=\/(docs|story)\/([a-z0-9-]+?)--([a-z0-9-]+)/g)) {
    const ok = m[1] === 'docs' ? m[3] === 'docs' && titles.has(m[2]) : stories.has(`${m[2]}--${m[3]}`);
    if (!ok) broken.push(`${path.relative(PROJECT, f)}: ${m[0].slice(6)}`);
  }
}
t('every Storybook link in the docs, guides and stories goes to a page or story that exists', !broken.length, broken.slice(0, 12).join(', '));
// Patterns and blocks (PT0, BL0): each docs page says when to use it before what each part is for, as a component's
// guide does, so nobody copies a whole screen for a job it isn't meant for.
for (const group of ['patterns', 'blocks']) {
  const root = path.join(PROJECT, 'src', group);
  for (const name of fs.readdirSync(root).sort()) {
    const file = path.join(root, name, `${name}.mdx`);
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
    const headings = [...text.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]);
    const when = headings.findIndex((h) => /^(When to use|Which one to use)/.test(h)), parts = headings.indexOf('What each part is for');
    t(`${group}/${name}: the page says when to use it, before what each part is for`, when >= 0 && (parts < 0 || when < parts), `headings: ${headings.join(' · ')}`);
    // Every story after the first is in the page's Examples, under its name: a <Canvas> further down showed it with
    // neither, and nobody could tell a form that fails to send from the same form above it.
    const source = fs.readFileSync(path.join(root, name, `${name}.stories.tsx`), 'utf8');
    const stories = [...source.matchAll(/^export const (\w+): Story\b/gm)].map((m) => m[1]);
    const shown = [...text.matchAll(/<Canvas of=\{\w+\.(\w+)\}/g)].map((m) => m[1]), examples = text.indexOf('<Examples title="Examples" includePrimary={false} />');
    t(`${group}/${name}: the page opens with its first story and lists the rest as Examples, before what each part is for`,
      shown.length === 1 && shown[0] === stories[0] && (stories.length < 2 || (examples > text.indexOf('## When not to use') && examples < text.indexOf('## What each part is for'))),
      `<Canvas>: ${shown.join(', ') || 'none'}; the first story: ${stories[0]}; put <Examples title="Examples" includePrimary={false} /> above "## What each part is for"`);
    const bare = stories.slice(1).filter((s) => !new RegExp(`\\*/\\s*(?://[^\\n]*\\n\\s*)*export const ${s}: Story\\b`).test(source));
    t(`${group}/${name}: each example says what it shows`, !bare.length, `no doc comment above ${bare.join(', ')}`);
    const caption = /^(?![-#*|>\s]).+:\n\n+(?=## |[A-Z])/m.exec(fs.readFileSync(file, 'utf8'));
    t(`${group}/${name}: no caption is left over an example that isn't there`, !caption, `${caption?.[0].trim()}`);
    const wrongPackage = /change the imports to (?!`@diki-stwn\/serupa-ds`)\S+/i.exec(text);
    t(`${group}/${name}: "change the imports to" names the package`, !wrongPackage, `${wrongPackage?.[0]}: write \`@diki-stwn/serupa-ds\``);
    // "that's the Billing pattern" is a link the first time, so it can't name a page there isn't: the link check above
    // reads it. A name the page has already linked, and its own, may stand alone.
    const unlinked = [...text.matchAll(/\b([A-Z][\w’'-]*(?: [\w’'-]+){0,5}? (?:pattern|block))\b(?!\])/g)].map((m) => m[1])
      .filter((n) => !/^(The|This|That|One|Copy|It)\b/.test(n) && !text.includes(`[${n}](`));
    t(`${group}/${name}: it links each pattern and block it names`, !unlinked.length, `not linked: ${unlinked.join(', ')}`);
  }
}
done(report('Usage guides', R));
