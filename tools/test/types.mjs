// Type-level tests (D2): types/consumer.tsx, a project using the package, compiles against the built types
// (dist/index.d.ts and dist/icons.d.ts, found through package.json's exports) under each module resolution projects
// use. Its assertions are what the types promise (a Button with href takes an anchor's ref, onValueChange gets
// Date | null, IconButton needs a label); its @ts-expect-error lines are mistakes the types must keep catching.
// api.mjs notices that the types changed; this says whether they still do what projects rely on. Build first.
//   node tools/test/types.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { HERE, PROJECT, done, report } from './lib.mjs';

const tsc = path.join(PROJECT, 'node_modules', 'typescript', 'bin', 'tsc');
const built = fs.existsSync(path.join(PROJECT, 'dist', 'index.d.ts'));
// Vite, Next.js and other bundlers; Node's own ES modules (a server or a test runner without a bundler).
const MODES = [['Bundler', 'ESNext'], ['NodeNext', 'NodeNext'], ['Node16', 'Node16']];
const R = MODES.map(([resolution, module]) => {
  const run = built && spawnSync(process.execPath, [tsc, '-p', path.join(HERE, 'types'), '--moduleResolution', resolution, '--module', module], { cwd: PROJECT, encoding: 'utf8' });
  const errors = run ? (run.stdout + run.stderr).split('\n').filter((l) => /error TS/.test(l)).map((l) => l.replace(/^.*types[\\/]/, '')) : ['dist/index.d.ts is missing: npm run build first'];
  return { name: `consumer.tsx type-checks against the package (moduleResolution ${resolution})`, ok: run && run.status === 0, detail: errors.slice(0, 10).join(' | ') };
});

// What the package exports, read from dist/index.d.ts's export lists and declarations.
const dts = built ? fs.readFileSync(path.join(PROJECT, 'dist', 'index.d.ts'), 'utf8') : '';
const exported = new Set();
for (const m of dts.matchAll(/^export (?:type )?\{([^}]*)\}/gm)) for (const n of m[1].split(',')) { const x = n.trim().split(/\s+as\s+/).pop(); if (x) exported.add(x); }
for (const m of dts.matchAll(/^export (?:declare )?(?:const|function|interface|type|class) (\w+)/gm)) exported.add(m[1]);
// Every interface or type a component file exports reaches the package, so a project can name a prop's type
// (TreeView's items as TreeViewItem[]). labels.ts files are left out: their types make up SerupaLabels.
const COMP = path.join(PROJECT, 'src', 'components');
const unexported = [];
for (const dir of fs.readdirSync(COMP)) for (const f of fs.readdirSync(path.join(COMP, dir))) {
  if (!/\.tsx?$/.test(f) || f === 'labels.ts' || f === 'index.ts' || /\.(test|stories)\./.test(f)) continue;
  for (const m of fs.readFileSync(path.join(COMP, dir, f), 'utf8').matchAll(/^export (?:interface|type) (\w+)/gm)) if (!exported.has(m[1])) unexported.push(`${dir}/${f}: ${m[1]}`);
}
R.push({ name: 'every type a component file exports is exported by the package (its folder\'s index.ts)', ok: built && !unexported.length, detail: unexported.join(', ') });
// Every name a README or guide imports from serupa-ds is one the package exports.
const docs = [path.join(PROJECT, 'README.md'), ...fs.readdirSync(path.join(PROJECT, 'docs')).filter((f) => /\.mdx?$/.test(f) && !f.includes('template')).map((f) => path.join(PROJECT, 'docs', f)),
  ...fs.readdirSync(COMP).map((d) => path.join(COMP, d, 'README.md')).filter((f) => fs.existsSync(f))];
const unknown = [];
for (const f of docs) for (const m of fs.readFileSync(f, 'utf8').matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["'](?:@diki-stwn\/)?serupa-ds["']/g)) {
  for (const n of m[1].split(',')) { const x = n.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]; if (x && !exported.has(x)) unknown.push(`${path.relative(PROJECT, f)}: ${x}`); }
}
R.push({ name: 'every name a README or guide imports from serupa-ds is exported', ok: built && !unknown.length, detail: unknown.join(', ') });
// What the package costs a project's type check (E10), counted by tsc for consumer.tsx: types and instantiations are
// the same on every run and machine (the time isn't). Measured on 25 Oct 2026 at 92,126 and 197,269, about 15,000 of
// the types being the Material Symbol names in IconName, which cost about 10 ms and 2.5 MB and give autocomplete, so
// they stay. The budgets are about 10% over; a TypeScript upgrade that moves the counts may raise them. SegmentedControl's
// and Combobox's typed values (83) cost about 1,900 and 470 instantiations, which took them from 216,882 to about 219,300. SkipLink and Prose (31 Oct) took it to about 220,200 and past the
// budget, which moved to 223,000. HoverCard (1 Nov) fits within it. Tour, a new component (2 Nov 2026), took them to
// 223,090, so the budget went to 224,000, with room for Logo, the next new component. Illustration and Sparkline (77 and
// CH3, 2 Nov 2026) cost about 570 each, which takes them to about 225,140, so it went to 226,000. Measured with both
// merged (and the day's Dependabot updates) it is 226,914, so 228,000 on 2 Nov 2026.
// Chart (CH2, 2 Nov 2026), a new component with typed series, takes them to 228,644, so 229,500.
// TimeZonePicker (56, 6 Nov 2026), a new component over Combobox's props, takes them to 229,672, so 229,800.
// Chat (RU4, 7 Nov 2026), a new component, takes them to 230,647, so 231,000.
// Kanban (RU1, 7 Nov 2026), a new component generic over its card type, takes them to 231,542, so 232,000.
// CascadeSelect (RU3, 7 Nov 2026), a new component, takes them to 232,458, so 234,000, with room for FilterBar,
// StatusTracker and TableOfContents (RU2, RU7, RU5), queued behind it with about 500 each.
// Input's actions and InputAction (RU15, 8 Nov 2026) add about 450 on top, so 235,000.
// Menubar and MenubarMenu (10 Nov 2026), two new components over the div's and the button's props, add about 1,400.
// DataGrid (10 Nov 2026), a new component over the table's own props, takes them to 237,313, so 237,800.
// ListItem generic over `as`, with linkProps typed by it (GR276, 11 Nov 2026), takes them to 239,131, so 239,600.
// DataGrid generic over its rows, with three DataGrid cases added to consumer.tsx (GR356, 11 Nov 2026), takes them to 240,285, so 240,800.
// MentionInput and its MentionOption type (12 Nov 2026) take them to 241,591, so 241,800.
// Lightbox and its LightboxItem type (12 Nov 2026) add about 760 more, so 242,600.
// TagGroup and its TagItem type (13 Nov 2026) take them to 243,414, so 243,800.
// List's selectionMode and ListSelectAll (13 Nov 2026) take them to 244,397, so 244,800.
// SplitButton and its props (15 Nov 2026) take them to 245,215, so 245,400.
// FieldList, generic over its rows, with FieldListRow (20 Nov 2026) takes them to 246,241, so 246,800.
// FabMenu and its FabMenuAction type (20 Nov 2026), on top of FieldList, take them to 247,156, so 247,600.
// 17.0.0's components as plain functions taking ref as a prop, each typed React.FC<Props & React.RefAttributes<T>>
// (20 Nov 2026, ES1): with FieldList and FabMenu, types fall to 96,312 and instantiations come to 247,579, so 96,500 and 248,000.
// Main's StatTile and StatsRow (21 Nov 2026), on top of that, take types to 96,508, so 96,800.
// Form, generic over its schema, with FormSteps and the Standard Schema types (21 Nov 2026), takes them to 96,562 and
// 248,612, so 96,600 and 248,800.
// Main's merges of 21 Nov evening, with Form, take types to 96,620, so 96,800.
// TypeScript 7.1 counts the same code as 98,903 types and 250,380 instantiations, where 7.0.2 counted 96,685 and
// 247,960 (28 Dec 2026, with nothing of ours changed), so 99,100 and 250,600.
// StatTabs, BarList and ListSection (3 Jan 2027) take instantiations past 250,600, so 251,500.
const BUDGET = { Types: 99100, Instantiations: 251500 };
const diag = built && spawnSync(process.execPath, [tsc, '-p', path.join(HERE, 'types'), '--extendedDiagnostics'], { cwd: PROJECT, encoding: 'utf8' });
for (const [what, budget] of Object.entries(BUDGET)) {
  const n = diag ? Number((diag.stdout.match(new RegExp(`^${what}:\\s+(\\d+)`, 'm')) || [])[1]) : NaN;
  R.push({ name: `a project's type check of consumer.tsx makes ${n.toLocaleString('en')} ${what.toLowerCase()}, within ${budget.toLocaleString('en')}`, ok: n > 0 && n <= budget,
    detail: Number.isNaN(n) ? 'tsc printed no count: npm run build first' : `${(n - budget).toLocaleString('en')} over: a type that grew this much slows every project's editor; raise BUDGET in tools/test/types.mjs only if it's worth it` });
}
done(report('Types', R));
