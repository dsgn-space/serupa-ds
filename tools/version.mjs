// npm run version-packages: turns the pending changesets (.changeset/*.md) into the next version. The
// Release workflow runs it on main and opens a pull request with the result.
//   1. Each changeset's lines go under "## [Unreleased]" in CHANGELOG.md, in its Keep a Changelog
//      sections (Added, Changed, Deprecated, Removed, Fixed, Security), with what's already there.
//   2. The changesets are deleted, and tools/release.mjs makes the release: the biggest bump among them
//      (major, minor or patch), the notes under the new version, and the version in every file.
//   3. docs/since.json gives this version to every component, and every prop, that's new or changed in the API
//      baselines since the last release (tools/since.mjs), for the "Added in" line on its page.
//   4. When the new version has an RFC (docs/rfcs/<version>.md), its status line says it is released, as the upgrades
//      check asks of a shipped version: without it, the Release pull request for 15.0.0 failed in the queue.
//   5. Each component's size raise files (tools/test/baseline-size/<Name>.<branch>.json) fold into its <Name>.json.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { entriesOf, parseChangeset } from './changesets.mjs';

const P = path.resolve(import.meta.dirname, '..');
const DIR = path.join(P, '.changeset');
const { name } = JSON.parse(fs.readFileSync(path.join(P, 'package.json'), 'utf8'));
const SECTIONS = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security'];
const DEFAULT = { major: 'Changed', minor: 'Added', patch: 'Fixed' };
const RANK = { patch: 1, minor: 2, major: 3 };

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.md') && f !== 'README.md').sort();
if (!files.length) { console.log('No changesets: nothing to release.'); process.exit(0); }

let bump = 'patch';
const notes = Object.fromEntries(SECTIONS.map((s) => [s, []]));
for (const f of files) {
  const { bump: kind, body: raw, error } = parseChangeset(fs.readFileSync(path.join(DIR, f), 'utf8'), name);
  if (error) throw new Error(`.changeset/${f}: ${error}`);
  if (RANK[kind] > RANK[bump]) bump = kind;
  for (const e of entriesOf(raw)) {
    // "Fixed: …", or with a scope, "Fixed (Combobox): …", which files under Fixed as "Combobox: …".
    const s = /^(Added|Changed|Deprecated|Removed|Fixed|Security)(?:\s*\(([^)]+)\))?:\s*/.exec(e);
    const text = s ? (s[2] ? `${s[2]}: ` : '') + e.slice(s[0].length) : e;
    notes[s ? s[1] : DEFAULT[kind]].push(text.charAt(0).toUpperCase() + text.slice(1));
  }
}

// Merge into Unreleased, keeping what's there and the section order.
const logPath = path.join(P, 'CHANGELOG.md');
const log = fs.readFileSync(logPath, 'utf8');
const u = /^## \[Unreleased\]\n([\s\S]*?)(?=^## )/m.exec(log);
if (!u) throw new Error('CHANGELOG.md: no "## [Unreleased]" section');
const have = Object.fromEntries(SECTIONS.map((s) => [s, []]));
let current = null;
for (const line of u[1].split('\n')) {
  const h = /^### (\w+)/.exec(line);
  if (h) { current = SECTIONS.includes(h[1]) ? h[1] : (have[h[1]] = have[h[1]] || [], h[1]); continue; }
  if (!line.trim()) continue;
  // A note outside a "### Section", or text before a section's first "- ", has nowhere to go: stop rather than drop
  // it (T8). tools/README.md says notes can be written under [Unreleased] by hand.
  if (!current) throw new Error(`CHANGELOG.md: "${line.trim()}" under [Unreleased] is outside a "### Added/Changed/…" section`);
  if (/^- /.test(line)) have[current].push(line.slice(2));
  else if (!have[current].length) throw new Error(`CHANGELOG.md: "${line.trim()}" under [Unreleased] "### ${current}" comes before its first "- " note`);
  else have[current][have[current].length - 1] += '\n' + line;
}
const order = [...SECTIONS, ...Object.keys(have).filter((s) => !SECTIONS.includes(s))];
const merged = order.map((s) => /** @type {[string, string[]]} */ ([s, [...(have[s] || []), ...(notes[s] || [])]])).filter(([, list]) => list.length)
  .map(([s, list]) => `### ${s}\n\n${list.map((x) => '- ' + x).join('\n')}`).join('\n\n');
fs.writeFileSync(logPath, log.slice(0, u.index) + `## [Unreleased]\n\n${merged}\n\n` + log.slice(u.index + u[0].length));
for (const f of files) fs.rmSync(path.join(DIR, f));

execFileSync(process.execPath, [path.join(P, 'tools', 'release.mjs'), bump], { stdio: 'inherit' });
const { version } = JSON.parse(fs.readFileSync(path.join(P, 'package.json'), 'utf8'));
// Each component page's "Added in / changed in" line (docs/since.json): what the API baselines gained since the last
// release belongs to this one.
execFileSync(process.execPath, [path.join(P, 'tools', 'since.mjs'), '--release', version], { stdio: 'inherit' });
// 5. Every component's size raise files fold into its budget, so the files don't pile up between releases.
execFileSync(process.execPath, [path.join(P, 'tools', 'test', 'size.mjs'), '--fold'], { stdio: 'inherit' });
const rfc = path.join(P, 'docs', 'rfcs', `${version}.md`);
if (fs.existsSync(rfc)) {
  const day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  fs.writeFileSync(rfc, fs.readFileSync(rfc, 'utf8').replace(/^\*\*Status:\*\*.*$/m, `**Status:** Released in ${version} (${day}).`));
}
execFileSync('npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: P, stdio: 'inherit' });
