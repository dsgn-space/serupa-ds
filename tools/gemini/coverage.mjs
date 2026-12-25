#!/usr/bin/env node
// What the Gemini chats have covered, and what each should take next. It lists everything the repository ships or
// shows (every component, pattern and block, the language packs, the tokens, hooks and testing helpers, the agent
// guide, the command-line tools and kits, every docs site page) and reads the shared ledger the chats write to
// (~/gemini-reports/ledger.md), so each run takes what was covered longest ago and everyone can see when a round
// is done.
//
//   node tools/gemini/coverage.mjs                      the summary: each lane's round, what's never been covered
//   node tools/gemini/coverage.mjs --next hunt          the 15 targets the Bug Hunter should take next, oldest first
//   node tools/gemini/coverage.mjs --next audit:3       the same for the Auditor's topic 3, --next site for pages
//   node tools/gemini/coverage.mjs --table              every item and when each lane last covered it, as Markdown
//   --ledger <file>  another ledger            --limit <n>  how many --next lists
//
// Ledger lines it reads (others are left alone):
//   2026-12-25-1937 hunt <Name>[+<Name>…] <sha>               a target, or the components a flow put together
//   2026-12-25-1937 audit t<N> <Name>[,<Name>…] <sha>         one Auditor topic, the family it checked
//   2026-12-25-1937 site <page source path> <sha>             a page's facts
//   2026-12-25-1937 site task <N> <sha>                       a Site reviewer build task
// An older `audit <Name> <sha>` line, from before the topics, counts for every component topic.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const LEDGER = opt('--ledger') ?? path.join(os.homedir(), 'gemini-reports', 'ledger.md');
const LIMIT = Number(opt('--limit') ?? 15);

/** The Auditor's topics, by number, as auditor.md lists them, and the kinds of item each one covers. */
const TOPICS = {
  1: ['Siblings agree', ['component', 'pattern', 'block']],
  2: ['Names and roles', ['component', 'pattern', 'block']],
  3: ['API and types', ['component']],
  4: ['Keyboard and focus', ['component', 'pattern', 'block']],
  5: ['Layout under stress', ['component', 'pattern', 'block']],
  6: ['States, motion and targets', ['component']],
  7: ['Performance', ['component', 'pattern', 'block']],
  8: ['Tokens and themes', ['tokens']],
  9: ['Language packs', ['labels']],
  10: ['Hooks and helpers', ['hooks', 'testing']],
  11: ['The agent guide', ['guide']],
  12: ['What ships beside the components', ['shipped']],
};
/** The Site reviewer's build tasks, by number, as site-reviewer.md lists them. */
const TASKS = 10;

const dirs = (rel) => fs.existsSync(path.join(ROOT, rel)) ? fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : [];
const files = (rel, re) => fs.existsSync(path.join(ROOT, rel)) ? fs.readdirSync(path.join(ROOT, rel)).filter((f) => re.test(f)).sort() : [];
const walk = (rel, re, out = []) => {
  for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    const p = path.posix.join(rel, e.name);
    if (e.isDirectory()) { if (!['generated', 'adr', 'rfcs'].includes(e.name)) walk(p, re, out); } else if (re.test(e.name)) out.push(p);
  }
  return out;
};

/** Everything there is to cover: { id, kind, page } where page is the docs site source for it, if any. */
function inventory() {
  const items = [];
  for (const name of dirs('src/components')) items.push({ id: name, kind: 'component', page: `src/components/${name}/README.md` });
  for (const name of dirs('src/patterns')) items.push({ id: `patterns/${name}`, kind: 'pattern', page: `src/patterns/${name}/${name}.mdx` });
  for (const name of dirs('src/blocks')) items.push({ id: `blocks/${name}`, kind: 'block', page: `src/blocks/${name}/${name}.mdx` });
  for (const f of files('src/labels', /^[a-z]{2}\.ts$/)) if (f !== 'en.ts') items.push({ id: `labels/${f.slice(0, -3)}`, kind: 'labels' });
  items.push({ id: 'tokens', kind: 'tokens' }, { id: 'hooks', kind: 'hooks' }, { id: 'testing', kind: 'testing' }, { id: 'skills/serupa', kind: 'guide' });
  // What a project installs beside the components: the command-line tools, and each export that isn't a component.
  for (const f of files('bin', /^serupa-.*\.mjs$/)) items.push({ id: `bin/${f.replace(/\.mjs$/, '')}`, kind: 'shipped' });
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const skip = new Set(['.', './testing', './package.json', './tokens.json', './tokens.css', './base.css', './bundle.css', './components.css', './labels/*', './design-tokens/*']);
  for (const key of Object.keys(pkg.exports ?? {})) if (!skip.has(key)) items.push({ id: `export ${key.replace(/^\.\//, '')}`, kind: 'shipped' });
  // Every docs site page that isn't a component's, pattern's or block's.
  for (const f of walk('docs', /\.mdx$/)) items.push({ id: f, kind: 'page', page: f });
  for (const p of ['site: home', 'site: search', 'site: 404', 'site: language menu', 'site: theme switch']) items.push({ id: p, kind: 'page', page: p });
  return items;
}

const SHA = /^[0-9a-f]{7,40}$/;
/** The ledger's lines, as { when, lane, names, topic, task }. */
function readLedger(text) {
  const out = [];
  for (const raw of text.split('\n')) {
    const words = raw.trim().replace(/^[-*]\s+/, '').split(/\s+/);
    if (!/^\d{4}-\d{2}-\d{2}-\d{4}$/.test(words[0] ?? '')) continue;
    const [when, lane, ...rest] = words;
    if (!['hunt', 'audit', 'site'].includes(lane)) continue;
    const shaAt = rest.findIndex((w) => SHA.test(w));
    const body = shaAt >= 0 ? rest.slice(0, shaAt) : rest;
    if (lane === 'site' && body[0] === 'task') { out.push({ when, lane, names: [], task: Number(body[1]) }); continue; }
    let topic = null;
    if (lane === 'audit' && /^t\d+$/.test(body[0] ?? '')) topic = Number(body.shift().slice(1));
    const names = body.join(' ').split(/[,+]/).map((n) => n.trim()).filter(Boolean);
    out.push({ when, lane, names, topic });
  }
  return out;
}

/** The inventory id a ledger name means: "Select", "src/components/Select/README.md", "Checkout", "patterns/Checkout". */
function resolver(items) {
  const byId = new Map(items.map((i) => [i.id.toLowerCase(), i]));
  const byPage = new Map(items.filter((i) => i.page).map((i) => [i.page.toLowerCase(), i]));
  return (name) => {
    const n = name.replace(/^src\//, '').replace(/^components\//, '').replace(/\/$/, '').toLowerCase();
    return byPage.get(name.toLowerCase()) ?? byPage.get(`src/${n}`) ?? byId.get(n) ?? byId.get(n.split('/')[0])
      ?? byId.get(`patterns/${n}`) ?? byId.get(`blocks/${n}`) ?? byId.get(`labels/${n}`) ?? byId.get(n.replace(/\/readme\.md$|\.mdx$/, ''));
  };
}

/** The lanes an item can be covered in: hunt, site, and each Auditor topic that applies to its kind. */
function lanesOf(item) {
  const lanes = [];
  if (['component', 'pattern', 'block', 'shipped'].includes(item.kind)) lanes.push('hunt');
  if (item.page) lanes.push('site');
  for (const [n, [, kinds]] of Object.entries(TOPICS)) if (kinds.includes(item.kind)) lanes.push(`audit:${n}`);
  return lanes;
}

/** For each item and lane, every time it was covered, oldest first. */
function coverage(items, ledger) {
  const find = resolver(items);
  const seen = new Map(items.map((i) => [i.id, Object.fromEntries(lanesOf(i).map((l) => [l, []]))]));
  const mark = (item, lane, when) => { const s = seen.get(item.id)[lane]; if (s) s.push(when); };
  const tasks = Array.from({ length: TASKS }, () => []);
  for (const line of ledger) {
    if (line.task) { if (tasks[line.task - 1]) tasks[line.task - 1].push(line.when); continue; }
    for (const name of line.names) {
      const item = find(name);
      if (!item) continue;
      if (line.lane === 'hunt') mark(item, 'hunt', line.when);
      else if (line.lane === 'site') mark(item, 'site', line.when);
      else if (line.topic) mark(item, `audit:${line.topic}`, line.when);
      else for (const n of [1, 2, 3, 4, 5, 6, 7]) mark(item, `audit:${n}`, line.when);
    }
  }
  return { seen, tasks };
}

/** A lane's round: every item in it covered once more makes a round. */
function round(items, seen, lane) {
  const counts = items.filter((i) => seen.get(i.id)[lane]).map((i) => seen.get(i.id)[lane].length);
  const done = Math.min(...counts);
  return { lane, total: counts.length, rounds: done, left: counts.filter((c) => c === done).length };
}

/** The items a lane should take next: never covered first, then the one covered longest ago. */
function next(items, seen, lane) {
  const last = (i) => seen.get(i.id)[lane].at(-1) ?? '';
  return items.filter((i) => seen.get(i.id)[lane]).sort((a, b) => last(a).localeCompare(last(b)) || a.id.localeCompare(b.id));
}

function main() {
  const items = inventory();
  const ledger = fs.existsSync(LEDGER) ? readLedger(fs.readFileSync(LEDGER, 'utf8')) : [];
  const { seen, tasks } = coverage(items, ledger);
  const lanes = ['hunt', 'site', ...Object.keys(TOPICS).map((n) => `audit:${n}`)];
  const name = (lane) => lane === 'hunt' ? 'Bug Hunter' : lane === 'site' ? 'Site reviewer, page facts' : `Auditor topic ${lane.slice(6)}: ${TOPICS[lane.slice(6)][0]}`;
  if (args.includes('--next')) {
    const lane = opt('--next');
    if (lane === 'task') {
      const order = tasks.map((t, i) => [i + 1, t.at(-1) ?? '']).sort((a, b) => a[1].localeCompare(b[1]) || a[0] - b[0]);
      for (const [n, when] of order) console.log(`task ${n}  ${when || 'never'}`);
      return;
    }
    if (!lanes.includes(lane)) { console.error(`--next takes one of: task, ${lanes.join(', ')}`); process.exit(1); }
    for (const i of next(items, seen, lane).slice(0, LIMIT)) console.log(`${i.id}  ${seen.get(i.id)[lane].at(-1) ?? 'never'}${lane === 'site' ? `  ${i.page}` : ''}`);
    return;
  }
  if (args.includes('--table')) {
    console.log(`| Item | Kind | ${lanes.map((l) => l.replace('audit:', 't')).join(' | ')} |`);
    console.log(`|${' --- |'.repeat(lanes.length + 2)}`);
    for (const i of items) console.log(`| ${i.id} | ${i.kind} | ${lanes.map((l) => seen.get(i.id)[l] ? (seen.get(i.id)[l].at(-1)?.slice(0, 10) ?? '·') : '').join(' | ')} |`);
    return;
  }
  console.log(`Ledger: ${fs.existsSync(LEDGER) ? `${LEDGER}, ${ledger.length} lines read` : `${LEDGER} not found, so nothing is covered yet`}\n`);
  for (const lane of lanes) {
    const r = round(items, seen, lane);
    console.log(`${name(lane)}: ${r.rounds} full round${r.rounds === 1 ? '' : 's'} of ${r.total}; ${r.left} left in this one`);
  }
  const never = tasks.map((t, i) => (t.length ? null : i + 1)).filter(Boolean);
  console.log(`Site reviewer, build tasks: ${never.length ? `never done: ${never.join(', ')}` : 'each done at least once'}`);
}

main();
