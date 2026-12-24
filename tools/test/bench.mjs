// Benchmarks over time (F9, 89): the mount-time and INP tests (src/internal/mountTime.test.tsx, inp.test.tsx) each
// have a budget that fails a story several times too slow, but a story that gets 10% slower each month passes them
// for a year. With SERUPA_BENCH=<folder> those tests also write every time they measure; this gathers them into one
// file and compares it with the previous night's, so a slow drift shows up as a change on one night.
//   SERUPA_BENCH=.bench npx vitest run --project components --no-file-parallelism src/internal/{mountTime,inp}.test.tsx
// (mountTime.test.tsx writes two suites: each story's mount, and its update, rendered again with nothing changed.)
// Run that twice into the one folder: each time counts as the faster of the two, and the test files run one at a
// time so they don't share the processor.
//   node tools/test/bench.mjs .bench --json bench.json                         gather them
//   node tools/test/bench.mjs .bench --json bench.json --previous last.json    and compare with an earlier run
//   … --recheck recheck.txt    and write a Vitest -t pattern for the components that got slower, to measure them again
// Nightly measures the components named in --recheck twice more into the same folder and compares again, so a
// component only fails on times that stay slow over four runs: one night every component's mount moved up to three
// times either way on one runner, and RangeCalendar's stories together took 13.5 → 21.3 ms with no change that reaches
// it (Nightly, 27 Nov).
// It fails when a component's stories together take half as long again to mount as before (and 3 ms more), when every
// story together takes a fifth longer, or when an answer takes half as long again (and two frames more). Mount
// times are compared a component at a time, not a story at a time: on one machine, two such nights an hour apart
// had 2 of 626 stories two or three times slower, each with another story of the same component that much faster
// (VirtualList's Links and MixedHeights, now List's VirtualLinks and VirtualMixedHeights, swapped 1.1 and 3.5 ms), while no component's total moved by more than 35%.
// Each story's change is still listed. Without a folder (the checks project) it tests the comparison itself.
import fs from 'node:fs';
import path from 'node:path';
import { PROJECT, report, done } from './lib.mjs';

const RATIO = 1.5, TOTAL_RATIO = 1.2;
// An update (a story rendered again with nothing changed, mountTime.test.tsx) is compared as a mount is, by component,
// with a smaller floor: most take well under a millisecond.
const FLOOR = { mount: 3, update: 2, inp: 32 };
// Event Timing reports nothing under 16 ms, which inp.test.tsx writes as 0: count it as 16.
const LEAST = { mount: 0, update: 0, inp: 16 };

/** The times a SERUPA_BENCH folder holds: { mount: { "Button/Playground": ms }, update: { … }, inp: { … } }. */
export function gather(dir) {
  const out = { mount: {}, update: {}, inp: {} };
  for (const suite of Object.keys(out)) {
    const file = path.join(dir, `${suite}.jsonl`);
    if (!fs.existsSync(file)) continue;
    // A folder can hold several runs of the tests: the fastest of them counts.
    for (const line of fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)) {
      for (const [name, ms] of Object.entries(JSON.parse(line))) out[suite][name] = Math.min(out[suite][name] ?? Infinity, ms);
    }
  }
  return out;
}

const change = (suite, name, was, now) => {
  const a = Math.max(was, LEAST[suite]), b = Math.max(now, LEAST[suite]);
  return { suite, name, was, now, ratio: a ? b / a : 1, past: b > a * RATIO && b - a > FLOOR[suite] };
};

/** What changed from `before` to `now`: what got slower past the noise (components, all stories, answers), and
 *  each story's and answer's change, largest first. Only what both runs measured is compared. */
export function compare(before, now) {
  const changes = [], slower = [];
  let all = { was: 0, now: 0 };
  for (const suite of ['mount', 'update']) {
    const components = new Map();
    for (const [name, ms] of Object.entries(now[suite] || {})) {
      const was = before[suite]?.[name];
      if (was === undefined) continue;
      changes.push(change(suite, name, was, ms));
      const c = name.split('/')[0], sum = components.get(c) || { was: 0, now: 0 };
      components.set(c, { was: sum.was + was, now: sum.now + ms });
    }
    for (const [c, { was, now: ms }] of components) { const x = change(suite, `${c} (its stories together)`, was, ms); if (x.past) slower.push(x); }
    const total = [...components.values()].reduce((s, v) => ({ was: s.was + v.was, now: s.now + v.now }), { was: 0, now: 0 });
    if (total.was && total.now > total.was * TOTAL_RATIO) slower.push({ ...change(suite, 'every story together', total.was, total.now), past: true });
    if (suite === 'mount') all = total;
  }
  for (const [name, ms] of Object.entries(now.inp || {})) {
    const was = before.inp?.[name];
    if (was === undefined) continue;
    const x = change('inp', name, was, ms);
    changes.push(x);
    if (x.past) slower.push(x);
  }
  changes.sort((x, y) => y.ratio - x.ratio);
  return { slower, changes, all };
}

/** A Vitest -t pattern for the mountTime tests of the components that got slower, or '' when none did (or when only
 *  answers, or every story together, did: those are measured again only whole). */
export function recheck(slower) {
  const names = [...new Set(slower.filter((c) => c.suite !== 'inp' && c.name.endsWith(' (its stories together)')).map((c) => c.name.split(' ')[0]))].sort();
  return names.length ? `(^| )(${names.join('|')}) stories each ` : '';
}

// A time that was too short to measure has no ratio: "from 0" says so, where ×1.00 read as no change (StatusTracker,
// 23 Dec: 0.0 → 7.0 ms, a real slowdown, printed as ×1.00).
const line = (c) => `${{ mount: 'mount ', update: 'update', inp: 'INP   ' }[c.suite]}  ${c.name}: ${c.was.toFixed(1)} → ${c.now.toFixed(1)} ms (${Math.max(c.was, LEAST[c.suite]) ? `×${c.ratio.toFixed(2)}` : 'from 0'})`;

const args = process.argv.slice(2);
const value = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : null);
const dir = !process.env.VITEST && args[0] && !args[0].startsWith('--') ? args[0] : null;

if (dir) {
  const now = gather(dir);
  const count = Object.keys(now.mount).length + Object.keys(now.update).length + Object.keys(now.inp).length;
  if (!count) { console.log(`FAIL  ${dir} holds no times: run the tests with SERUPA_BENCH=${dir}`); process.exit(1); }
  if (value('--json')) fs.writeFileSync(value('--json'), JSON.stringify(now, null, 2) + '\n');
  console.log(`${Object.keys(now.mount).length} mount times, ${Object.keys(now.update).length} update times, ${Object.keys(now.inp).length} INP times`);
  const prevFile = value('--previous');
  if (!prevFile || !fs.existsSync(prevFile)) { console.log('No earlier run to compare with: this one is the first.'); process.exit(0); }
  const result = compare(JSON.parse(fs.readFileSync(prevFile, 'utf8')), now), { slower, changes } = result;
  // With --recheck, what got slower is measured again before anything fails, and most of it is a busy runner (23 Dec:
  // four of five components were back within bounds), so this first pass says it will look again rather than FAIL.
  const again = value('--recheck') ? recheck(slower) : '';
  if (value('--recheck')) fs.writeFileSync(value('--recheck'), again);
  for (const c of slower) console.log(`${again && c.suite !== 'inp' && c.name.endsWith(' (its stories together)') ? 'AGAIN' : 'FAIL '} ${line(c)}`);
  if (again) console.log('AGAIN: slower on this pass; measured twice more, alone, and the comparison after that decides.');
  console.log('\nLargest changes:');
  for (const c of [...changes.slice(0, 10), ...changes.slice(-5).reverse()]) console.log(`      ${line(c)}`);
  console.log(`\nEvery story together: ${result.all.was.toFixed(0)} → ${result.all.now.toFixed(0)} ms`);
  process.exit(slower.length ? 1 : 0);
}

// The checks project: the comparison, on times made up for it.
const R = [];
const t = (name, ok, detail) => R.push({ name, ok: !!ok, detail });
const before = { mount: { 'A/x': 4, 'A/y': 2, 'B/x': 1, 'C/x': 10, 'E/x': 1, 'E/y': 4 }, inp: { 'Menu: open': 0, 'Dialog: open': 24 } };
const { slower } = compare(before, { mount: { 'A/x': 7, 'A/y': 3, 'B/x': 2.5, 'C/x': 12, 'D/x': 50, 'E/x': 4, 'E/y': 1 }, inp: { 'Menu: open': 40, 'Dialog: open': 80 } });
const names = slower.map((c) => c.name).sort();
t('a component whose stories together take half as long again and 3 ms more is slower (6 → 10 ms)', names.includes('A (its stories together)'), JSON.stringify(names));
t('a component that grows inside the noise is not (1 → 2.5 ms)', !names.includes('B (its stories together)'), JSON.stringify(names));
t('a component 20% slower is not (10 → 12 ms)', !names.includes('C (its stories together)'), JSON.stringify(names));
t('two stories of one component that swap times are not (1 and 4 → 4 and 1 ms)', !names.includes('E (its stories together)'), JSON.stringify(names));
t('a story with no earlier time is not compared', !names.includes('D (its stories together)'), JSON.stringify(names));
t('every story together a fifth slower is (22 → 29.5 ms)', names.includes('every story together'), JSON.stringify(names));
t('an answer under 16 ms counts as 16, so 0 → 40 ms is inside two frames', !names.includes('Menu: open'), JSON.stringify(names));
t('an answer that goes from 24 to 80 ms is slower', names.includes('Dialog: open'), JSON.stringify(names));
t('the same times are never slower', !compare(before, before).slower.length);
const again = recheck(slower);
t('the components that got slower are measured again by name, the answers and the total are not', again === '(^| )(A) stories each ', again);
t('a pattern names the component, not one that ends with its name', new RegExp(again).test('Mount times A stories each mount within their budget') && !new RegExp(again).test('Mount times DataA stories each mount within their budget'), again);
t('nothing slower, nothing to measure again', recheck([]) === '');
const updates = compare({ update: { 'A/x': 0.4, 'A/y': 0.3, 'B/x': 2, 'B/y': 2 } }, { update: { 'A/x': 1.2, 'A/y': 0.9, 'B/x': 6, 'B/y': 2 } }).slower.map((c) => `${c.suite} ${c.name}`);
t('updates are compared by component too: 4 → 8 ms is slower, 0.7 → 2.1 ms is inside the 2 ms floor', updates.includes('update B (its stories together)') && !updates.includes('update A (its stories together)'), JSON.stringify(updates));
const twice = fs.mkdtempSync(path.join(PROJECT, '.bench-test-'));
try {
  fs.writeFileSync(path.join(twice, 'mount.jsonl'), '{"A/x":9,"B/x":1}\n{"A/x":4}\n');
  const g = gather(twice);
  t('of two runs in one folder, the faster time counts', g.mount['A/x'] === 4 && g.mount['B/x'] === 1 && !Object.keys(g.inp).length && !Object.keys(g.update).length, JSON.stringify(g));
} finally { fs.rmSync(twice, { recursive: true, force: true }); }

done(report('Benchmarks over time', R));
