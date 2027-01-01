#!/usr/bin/env node
// Apply a major version's renames to a project's code (205, I8).
//
// usage:  npx serupa-migrate <source files or folders...> [--from <version>] [--write] [--list]
//
// Without --write it only says what it would change, file by file, so the first run changes nothing. --from names
// the version the project is on (12, 12.0.0, 11.4.2…) and runs the changes of every later major; without it, all of
// them run, which is safe: each one only touches the old name. --list prints the changes and the version of each.
//
// Each change is one breaking entry of the changelog that can be made without reading the code around it: a prop
// renamed on one component, a type or a file renamed. What a script can't decide (a removed token with nothing to
// put instead, a prop passed in an object rather than written on the tag) is listed at the end as file:line to
// check by hand, and a note-only change points at the lines a breaking entry touches when there is nothing to rename
// (a class that moved to another stylesheet, a removed label). The upgrade guide (docs/Upgrading.mdx) lists every
// breaking entry, made here or not, and the command ends by saying so.
//
// It reads the text, without a parser, so it needs nothing installed: a tag is found from its name to the `>` that
// closes it, skipping what's inside {…} and quotes. It never touches node_modules, dist or build output.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './lib/fileProblem.mjs';

import { ALL, migrate, renamePackage, transformsAfter } from './migrate/transforms.mjs';

export { migrate, TRANSFORMS, transformsAfter, renameProp, removeProp, openTags, renamePackage, TOKENS_15, TOKENS_20, TOKENS_21, SPLIT_21, REMOVED_21, SCALES_21, DEPTH_TOKENS_16, COMPONENT_TOKENS_REMOVED_16, MOTION_TOKENS_16, EASINGS_16, EASINGS_NEAREST_16 } from './migrate/transforms.mjs';

// The package this command came in. From 15.0.0 it is published under a scoped name, so its
// serupa-migrate also rewrites `serupa-ds` in imports and paths to that name. Run from a package still called
// serupa-ds, it leaves them: an app must not import a name it hasn't installed.
const OWN = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8')).name;
/** The change that rewrites imports of `serupa-ds` to `name`, or none while the package is still serupa-ds. */
export const packageNameChange = (name = OWN) => (name === 'serupa-ds' ? [] : [{
  version: '15.0.0', id: 'package-name', exts: ALL,
  title: `The package is \`${name}\` (it was \`serupa-ds\`): every import and path changes once`,
  run: (src) => ({ ...renamePackage(src, name), notes: [] }),
}]);
const SKIP = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit', 'storybook-static', 'coverage'];

// A linked folder is skipped (it may lead back up); a linked file is read.
function* files(p) {
  const st = fs.statSync(p);
  if (st.isFile()) { yield p; return; }
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    const f = path.join(p, e.name);
    if (e.isDirectory()) { if (!SKIP.includes(e.name)) yield* files(f); }
    else if (ALL.includes(path.extname(e.name).toLowerCase()) && (e.isFile() || (e.isSymbolicLink() && fs.statSync(f, { throwIfNoEntry: false })?.isFile()))) yield f;
  }
}

const USAGE = 'usage: serupa-migrate <source files or folders...> [--from <version>] [--write] [--list]';
const major = (v) => Number(/^v?(\d+)(?:\.\d+){0,2}$/.exec(String(v))?.[1]);   // 12, v12, 12.0 or 12.0.0; not 12abc
const stop = (message) => { console.error(`serupa-migrate: ${message}\n${USAGE}`); process.exit(2); };

export function main(argv) {
  const sources = [];
  let from = null, write = false, list = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--write') write = true;
    else if (a === '--list') list = true;
    else if (a === '--from') {
      from = argv[++i];
      if (!from || from.startsWith('-')) stop('--from needs a version, such as --from 12');
      if (Number.isNaN(major(from))) stop(`--from takes a version, such as 12 or 12.0.0, not ${from}`);
    } else if (a === '-h' || a === '--help') { console.log(USAGE); return 0; }
    else if (a.startsWith('-')) stop(`unknown option ${a}`);
    else sources.push(a);
  }
  // The rename runs between: 7.0.0's and 8.0.0's changes find `serupa-ds` in an import or a path, so they go first, and
  // those from 15.0.0 on find `@diki-stwn/serupa-ds` (19.0.0's VirtualList import), so they go after it.
  const after = transformsAfter(from), late = (t) => major(t.version) >= 15;
  const transforms = [...after.filter((t) => !late(t)), ...(from == null || major(from) < 15 ? packageNameChange() : []), ...after.filter(late)];
  if (list) {
    for (const t of transforms) console.log(`${t.version.padEnd(7)} ${t.id.padEnd(24)} ${t.title.replace(/`/g, '')}`);
    return 0;
  }
  if (!sources.length) stop('no source files or folders given');
  for (const s of sources) if (!fs.existsSync(s)) stop(`no such file or folder: ${s}`);
  const total = {}, notes = [];
  let changed = 0;
  const seen = new Set();   // a file named twice, or inside a folder also named, is read once
  for (const s of sources) for (const f of files(s)) {
    if (seen.has(path.resolve(f))) continue;
    seen.add(path.resolve(f));
    const src = fs.readFileSync(f, 'utf8');
    const r = migrate(src, f, transforms);
    const rel = path.relative(process.cwd(), f) || f;
    for (const n of r.notes) notes.push(`${rel}:${n.line}: ${n.message} (${n.id})`);
    if (r.text === src) continue;
    changed++;
    for (const [k, v] of Object.entries(r.counts)) total[k] = (total[k] || 0) + v;
    console.log(`${write ? 'changed' : 'would change'} ${rel}: ${Object.entries(r.counts).map(([k, v]) => `${k} ×${v}`).join(', ')}`);
    if (write) fs.writeFileSync(f, r.text);
  }
  const what = Object.entries(total).map(([k, v]) => `${k} ×${v}`).join(', ');
  console.log(changed ? `${changed} file${changed === 1 ? '' : 's'} ${write ? 'changed' : 'to change'} (${what}).${write ? '' : ' Run again with --write to change them.'}` : 'Nothing to change.');
  if (notes.length) console.log(`\nTo check by hand (${notes.length}):\n${notes.join('\n')}`);
  // Some breaking changes can't be seen in code at all (a changed default, a new peer version), so say where they are.
  if (transforms.length) console.log(`\nThis covers what a script can find. The Upgrading page in the docs (and the changelog's Breaking entries) lists every breaking change${from ? ` since ${major(from)}.x` : ''}, with what to do.`);
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await run('serupa-migrate', main, process.argv.slice(2));
