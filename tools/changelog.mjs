// CHANGELOG.md's link definitions, as Keep a Changelog ends the file: each "## [x.y.z]" heading links to the
// changes since the version before it (a compare between their tags), the oldest to its own tag, and
// "## [Unreleased]" to everything since the latest. Versions that were never tagged (most before the 5.0.0 rename)
// are headings without brackets, so they don't ask for a link. tools/release.mjs writes the block on every release
// and its --check fails when the block isn't what the headings give.
import fs from 'node:fs';
import path from 'node:path';

const DEF = /^\[[^\]\n]+\]: \S+$/;

/** @param {string} root the repository; its package.json's repository URL is where the links go */
export function repoUrl(root) {
  const { repository } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  return String(typeof repository === 'string' ? repository : repository.url).replace(/^git\+/, '').replace(/\.git$/, '');
}

/** The file with its link definitions written from its headings, replacing the ones at its end.
 * @param {string} log CHANGELOG.md's text @param {string} repo https://github.com/owner/name */
export function withLinks(log, repo) {
  const lines = log.replace(/\s+$/, '').split('\n');
  while (lines.length && (DEF.test(lines[lines.length - 1]) || !lines[lines.length - 1].trim())) lines.pop();
  const names = [...log.matchAll(/^## \[([^\]]+)\]/gm)].map((m) => m[1]);
  const versions = names.filter((n) => n !== 'Unreleased');
  const defs = names.map((n) => {
    const at = versions.indexOf(n);
    if (n === 'Unreleased') return `[${n}]: ${repo}/compare/v${versions[0]}...HEAD`;
    return `[${n}]: ${repo}/${at + 1 < versions.length ? `compare/v${versions[at + 1]}...v${n}` : `releases/tag/v${n}`}`;
  });
  return `${lines.join('\n')}\n\n${defs.join('\n')}\n`;
}

/** The CHANGELOG.md a release ships (its prebuilt commit, tools/publish.mjs): the file's opening, then only the
 * sections of the version's major, newest first, their link definitions, and a link to the whole file on GitHub,
 * where every earlier version stays. A project reads the major it installed and its migration notes; the hundreds of KB of
 * every version since 1.0.0 stays in the repository.
 * @param {string} log CHANGELOG.md's text @param {string} version the release @param {string} repo https://github.com/owner/name */
export function forRelease(log, version, repo) {
  const major = version.split('.')[0];
  const lines = log.replace(/\s+$/, '').split('\n');
  while (lines.length && (DEF.test(lines[lines.length - 1]) || !lines[lines.length - 1].trim())) lines.pop();
  const text = lines.join('\n');
  const first = text.search(/^## /m);
  const head = first < 0 ? text : text.slice(0, first);
  // Each "## " section up to the next; the first one of an earlier major ends what ships.
  const sections = first < 0 ? [] : text.slice(first).split(/^(?=## )/m);
  const keep = [];
  for (const s of sections) {
    const name = /^## \[?([^\]\s]+)/.exec(s)?.[1] ?? '';
    if (name === 'Unreleased') continue;
    if (name.split('.')[0] !== major) break;
    keep.push(s.replace(/\s+$/, ''));
  }
  const names = new Set(keep.map((s) => /^## \[([^\]]+)\]/.exec(s)?.[1]).filter(Boolean));
  const defs = log.split('\n').filter((l) => DEF.test(l) && names.has(/^\[([^\]]+)\]/.exec(l)[1]));
  return `${head.replace(/\s+$/, '')}\n\nThis file has the ${major}.x releases. Every earlier one is in the [whole changelog](${repo}/blob/main/CHANGELOG.md).\n\n${keep.join('\n\n')}\n\n${defs.join('\n')}\n`;
}

/** The longest notes tools/publish.mjs gives a GitHub release. GitHub refuses a body over 125,000 characters, and
 * the Release workflow's screenshots job adds up to 12 pairs of pictures later (tools/release-screenshots.mjs), so
 * this leaves them room. */
export const NOTES_LIMIT = 110000;

/** A GitHub release's notes: the version's changelog section, then what follows it (the API report, the package's
 * SHA-256 line). A section that would take them over NOTES_LIMIT is cut after its last whole change that fits, and
 * says where the rest is: the changelog at the release's tag.
 * @param {string} section @param {string} rest @param {{ repo: string, tag: string }} at */
export function releaseNotes(section, rest, { repo, tag }) {
  const tail = `\n\n${rest.trim()}\n`;
  if (section.length + tail.length <= NOTES_LIMIT) return `${section}${tail}`;
  const more = `\n\nThat's the first part. Every change in ${tag.replace(/^v/, '')} is in the [changelog](${repo}/blob/${tag}/CHANGELOG.md).`;
  const room = NOTES_LIMIT - tail.length - more.length;
  // The last line that starts a change (a top-level "- ") or a heading at or before the room left: what comes before it stays.
  let end = room;
  const re = /\n(?=- |### )/g;
  let found = 0;
  for (let m; (m = re.exec(section)) && m.index <= room;) found = m.index;
  if (found) end = found;
  return `${section.slice(0, end).trimEnd()}${more}${tail}`;
}
