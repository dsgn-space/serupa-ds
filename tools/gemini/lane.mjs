// Gemini's lane (GEMINI.md): the files a gemini/… branch may change. Lists every changed file outside it and fails if
// there is one, so Gemini checks itself before a push and a Claude reviewer checks the pull request before queueing it.
//   node tools/gemini/lane.mjs            the branch against origin/main
//   node tools/gemini/lane.mjs <base>     against another base, such as a commit
import { execFileSync } from 'node:child_process';

// Docs, stories, tests and patterns. A component's own code, CSS, labels and tokens are Claude's.
const LANE = [
  /^GEMINI\.md$/,
  /^tools\/gemini\/TASKS\.md$/,
  /^src\/(components|blocks)\/[A-Z]\w*\/(README\.md|[A-Z]\w*\.mdx|[A-Z]\w*\.stories\.tsx|[A-Z]\w*\.test\.tsx)$/,
  /^src\/patterns\/[A-Z]\w*\/[\w.-]+$/,
  /^src\/patterns\/Introduction\.mdx$/,
  /^src\/internal\/patternStates\.test\.tsx$/,
  /^docs\/[\w-]+\.mdx$/,
  /^docs\/foundations\/[\w-]+\.mdx$/,
  /^site\/content\//,
  /^tools\/test\/baseline-(aria|server)\//,
];

export const inLane = (file) => LANE.some((re) => re.test(file));

const base = process.argv[2] || 'origin/main';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const from = git('merge-base', base, 'HEAD');
const changed = git('diff', '--name-only', from, 'HEAD').split('\n').filter(Boolean);
const outside = changed.filter((f) => !inLane(f));

if (outside.length) {
  console.error(`Outside Gemini's lane (GEMINI.md), ${outside.length} of ${changed.length} changed files:`);
  for (const f of outside) console.error(`  ${f}`);
  console.error('Take these out of the branch, and write what they were for under "Found outside my lane" in the pull request.');
  process.exit(1);
}
console.log(`In Gemini's lane: all ${changed.length} changed files.`);
