// Own props stay off the DOM: every component hands the props it doesn't use itself to its DOM element through
// omit(props, { size: 1, … }). A prop the component declares, that isn't an HTML or ARIA attribute and isn't in
// that list, would land on the element as a stray attribute (size="lg" on a <div>, options="[object Object]").
// This reads every omit() call with the TypeScript checker and lists those props.
// And the guides' Props sections keep up with the types: every prop a component's folder declares on an exported
// …Props type is named in its README's Props section (in a table row or the text around it), and every name a
// Props table row starts with is a real prop, export or option of that folder.
// And the callbacks follow the API conventions in CONTRIBUTING.md: a component's own on…Change callback is named
// for the prop it reports (onOpenChange for open, onPressedChange for pressed, onValueChange for value), and only a
// wrapper of a native element, which takes value and onChange from React's own types, has a plain onChange.
// And booleans are named in the positive (CONTRIBUTING.md): for what they turn on or show, never noX, xHidden, enabled
// or disableX; hideX turns a part off.
// And one name for one idea: no prop says direction, layout, position, pending or delay where the API naming table in
// CONTRIBUTING.md has orientation, placement, loading or openDelay (NAME_GAPS lists the ones still to move).
//   node tools/test/props.mjs
import fs from 'node:fs';
import path from 'node:path';
// TypeScript 7 has no compiler API yet, so this reads the types with TypeScript 6's (see tools/typescript/api.mjs).
import ts from '@typescript/typescript6';
import { PROJECT, done, report } from './lib.mjs';

const config = ts.getParsedCommandLineOfConfigFile(path.join(PROJECT, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const program = ts.createProgram(config.fileNames, config.options);
const checker = program.getTypeChecker();
const SRC = path.join(PROJECT, 'src') + path.sep;

// The names React passes to a DOM element as they are: every HTML and ARIA attribute and event handler, from
// React's own types (React.AllHTMLAttributes & React.SVGAttributes), plus ref, key and children.
const types = program.getSourceFiles().find((f) => /node_modules[\\/]@types[\\/]react[\\/]index\.d\.ts$/.test(f.fileName));
const react = types && types.statements.find((s) => ts.isModuleDeclaration(s) && s.name.getText() === 'React');
const DOM = new Set(['ref', 'key', 'children']);
const walk = (n) => {
  if (ts.isInterfaceDeclaration(n) && ['AllHTMLAttributes', 'SVGAttributes'].includes(n.name.text)) {
    for (const p of checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(n.name)).getProperties()) DOM.add(p.name);
  }
  ts.forEachChild(n, walk);
};
if (react) walk(react);
const isDom = (name) => DOM.has(name) || /^(aria|data)-/.test(name);

const R = [];
let calls = 0;
for (const file of program.getSourceFiles()) {
  if (!file.fileName.startsWith(SRC) || !/[\\/]components[\\/]/.test(file.fileName) || /\.(test|stories)\.tsx$/.test(file.fileName)) continue;
  const visit = (n) => {
    if (ts.isCallExpression(n) && n.expression.getText(file) === 'omit' && n.arguments.length === 2) {
      calls++;
      // The list is written in place or in a constant (const OWN = { … } as const); its type names the keys either way.
      const listed = new Set(checker.getTypeAtLocation(n.arguments[1]).getProperties().map((p) => p.name));
      const leaks = checker.getTypeAtLocation(n.arguments[0]).getProperties()
        // Declared in this system (not inherited from React's DOM types), not handed on by name, not a DOM attribute.
        .filter((p) => (p.declarations || []).some((d) => d.getSourceFile().fileName.startsWith(SRC)))
        .map((p) => p.name)
        .filter((name) => !listed.has(name) && !isDom(name));
      const at = `${path.relative(PROJECT, file.fileName)}:${file.getLineAndCharacterOfPosition(n.getStart(file)).line + 1}`;
      R.push({ name: `${at}: every own prop that isn't an HTML attribute is kept off the DOM`, ok: !leaks.length, detail: leaks.length ? `not in the omit() list: ${[...new Set(leaks)].join(', ')}` : '' });
    }
    ts.forEachChild(n, visit);
  };
  visit(file);
}
// Props sections. Left out: children, and props tagged @internal or @deprecated (kept only to warn).
const DIR = path.join(SRC, 'components');
const NAME = /`([A-Za-z_$][\w$-]*)/g;   // a code span's first word: `size`, `aria-label`, `keepMounted={false}`
const real = (s) => (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);
let guides = 0;
// Callbacks that don't follow the naming yet, each with why. An entry that comes to follow it fails too, so this
// list only shrinks.
const NAMING_GAPS = {
};
// A callback's second argument, when it has one, is a details object ({ event?, reason?, iso? … }), never a bare event,
// string or number, so a project can read one more field without a new signature (TF7). These came before the rule;
// they move in the next major, one component per PR, with a warnOnce a minor before. This list only shrinks.
const SHAPE_GAPS = {
};
const shapes = new Set();
let seconds = 0;
// Booleans that don't follow the naming yet, each with why. Like NAMING_GAPS, this list only shrinks.
const BOOLEAN_GAPS = {};
const NEGATIVE = /^(no|not|dont|without|disable)[A-Z]|[a-z]Hidden$|^enabled$/;
const isBoolean = (p) => {
  const d = (p.declarations || [])[0];
  const t = d && checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(p, d));
  return !!t && (!!(t.flags & ts.TypeFlags.Boolean) || (t.isUnion() && t.types.every((u) => !!(u.flags & ts.TypeFlags.BooleanLiteral))));
};
// One name for one idea (CONTRIBUTING.md, API naming table, GR268): these props say it another way. Each maps to
// the name to use instead.
const NAME_FOR = { direction: 'orientation', layout: 'orientation', position: 'placement', side: 'placement', pending: 'loading', busy: 'loading', delay: 'openDelay (and closeDelay)', loadingText: 'loadingLabel, when the words are only said', leftIcon: 'startIcon', rightIcon: 'endIcon', active: 'current' };
// A name that ends in one of them is held to it too: labelPosition is labelPlacement.
const nameFor = (n) => NAME_FOR[n] ?? (/[a-z](?:Position|Side)$/.test(n) ? n.replace(/(?:Position|Side)$/, 'Placement') : undefined);
// Props that still use one of those names, each with why. A deprecated alias of the table's name is fine: it goes in
// the next scheduled major. Like the lists above, this one only shrinks.
const NAME_GAPS = {};
// Names that look like the ones above but mean something else, each with why. They stay.
const NAME_KEPT = {
  'StackProps.direction': "'row' or 'column', the flex-direction it sets, by the CSS name",
  'LoaderProps.delay': 'how long a load runs before the spinner shows: not an overlay, so not openDelay',
  'SkeletonProps.delay': 'how long a load runs before the placeholder shows: not an overlay, so not openDelay',
  'DescriptionListProps.layout': "'stacked', 'inline' or 'split': how each term sits beside its description, not an orientation",
  'ComboboxProps.loadingText': 'shown in the list while options load, not only said: a …Text prop is shown',
  'ComboboxSingleProps.loadingText': 'shown in the list while options load, not only said: a …Text prop is shown',
  'ComboboxFreeTextProps.loadingText': 'shown in the list while options load, not only said: a …Text prop is shown',
  'ComboboxMultipleProps.loadingText': 'shown in the list while options load, not only said: a …Text prop is shown',
  'TimeZonePickerProps.loadingText': "Combobox's, passed through: shown in the list while options load",
  'CommandPaletteProps.loadingText': 'shown under the commands while they load, not only said: a …Text prop is shown',
  'TableProps.layout': "'auto' or 'fixed', the table-layout it sets, by the CSS name",
};
const nameGaps = new Set();
const booleanGaps = new Set();
let booleans = 0;
const gaps = new Set();
let callbacks = 0;
const lower = (x) => x[0].toLowerCase() + x.slice(1);
for (const name of fs.readdirSync(DIR).sort()) {
  const index = program.getSourceFile(path.join(DIR, name, 'index.ts'));
  const readme = path.join(DIR, name, 'README.md');
  if (!index || !fs.existsSync(readme)) continue;
  guides++;
  const folder = path.join(DIR, name) + path.sep;
  const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(index));
  const own = new Set(), known = new Set(exports.map((e) => e.name));
  for (const e of exports) {
    const s = real(e);
    if (!(s.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias))) continue;
    for (const p of checker.getDeclaredTypeOfSymbol(s).getProperties()) {
      known.add(p.name);
      const decls = p.declarations || [];
      if (!/Props$/.test(e.name) || p.name === 'children' || !decls.some((d) => d.getSourceFile().fileName.startsWith(folder))) continue;
      if (ts.getJSDocTags(decls[0]).some((tag) => ['internal', 'deprecated'].includes(tag.tagName.text))) continue;
      own.add(p.name);
    }
  }
  for (const e of exports) {
    const s = real(e);
    if (!/Props$/.test(e.name) || !(s.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias))) continue;
    const props = checker.getDeclaredTypeOfSymbol(s).getProperties();
    const mine = (p) => (p.declarations || []).some((d) => d.getSourceFile().fileName.startsWith(SRC));
    // A @deprecated prop keeps its old name on purpose, to warn and point at the new one.
    const kept = (p) => ts.getJSDocTags((p.declarations || [])[0]).some((tag) => tag.tagName.text === 'deprecated');
    const value = props.find((p) => p.name === 'value');
    for (const p of props.filter((q) => mine(q) && !kept(q) && isBoolean(q))) {
      booleans++;
      const key = `${e.name}.${p.name}`, wrong = NEGATIVE.test(p.name);
      if (key in BOOLEAN_GAPS) { booleanGaps.add(key); R.push({ name: `${name}: ${key} is still a known gap (${BOOLEAN_GAPS[key]})`, ok: wrong, detail: wrong ? '' : 'it reads in the positive now: take it out of BOOLEAN_GAPS' }); }
      else if (wrong) R.push({ name: `${name}: ${key} is named in the positive`, ok: false, detail: `name it for what it turns on or shows (CONTRIBUTING.md, API conventions): hideX to turn a part off, a part shown by default turned off with ={false}; never noX, xHidden, enabled or disableX` });
    }
    for (const p of props.filter((q) => mine(q) && !kept(q) && nameFor(q.name))) {
      const key = `${e.name}.${p.name}`;
      if (key in NAME_KEPT) { nameGaps.add(key); continue; }
      if (key in NAME_GAPS) { nameGaps.add(key); R.push({ name: `${name}: ${key} is still a known gap (${NAME_GAPS[key]})`, ok: true }); }
      else R.push({ name: `${name}: ${key} uses the API naming table's name`, ok: false, detail: `call it ${nameFor(p.name)} (CONTRIBUTING.md, API naming table)` });
    }
    for (const p of props.filter((q) => mine(q) && !kept(q) && /^on\w*Change$/.test(q.name))) {
      callbacks++;
      const x = p.name.slice(2, -6), key = `${e.name}.${p.name}`;
      // onChange beside the component's own value is a composite's callback: onValueChange. Beside a value from
      // React's types it is the native element's own.
      const why = x ? (props.some((q) => q.name === lower(x)) ? '' : `${p.name} reports no prop: there's no ${lower(x)}`)
        : (value && mine(value) ? 'onChange beside its own value: a composite reports its value with onValueChange' : '');
      const fn = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(p, (p.declarations || [])[0]));
      const second = fn.getCallSignatures()[0]?.parameters[1];
      if (second) {
        seconds++;
        const t = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(second, second.valueDeclaration));
        const plain = !(t.flags & ts.TypeFlags.Object) || !!t.getCallSignatures().length || ['nativeEvent', 'target', 'getTime'].some((k) => t.getProperty(k));
        const what = `${checker.typeToString(t)} as its second argument`;
        if (key in SHAPE_GAPS) { shapes.add(key); R.push({ name: `${name}: ${key} still passes ${what} (known gap: ${SHAPE_GAPS[key]})`, ok: plain, detail: plain ? '' : 'it passes a details object now: take it out of SHAPE_GAPS' }); }
        else if (plain) R.push({ name: `${name}: ${key}'s second argument is a details object`, ok: false, detail: `it passes ${what}: make it an object ({ event, reason, … }), CONTRIBUTING.md, API conventions` });
      }
      if (key in NAMING_GAPS) { gaps.add(key); R.push({ name: `${name}: ${key} is still a known gap (${NAMING_GAPS[key]})`, ok: !!why, detail: why ? '' : 'it follows the conventions now: take it out of NAMING_GAPS' }); }
      else if (why) R.push({ name: `${name}: ${key} follows the API conventions`, ok: false, detail: why });
    }
  }
  const section = (/^## Props\s*$([\s\S]*?)(?=^## )/m.exec(fs.readFileSync(readme, 'utf8')) || [])[1] ?? '';
  const named = new Set([...section.matchAll(NAME)].map((m) => m[1]));
  // What a Props type takes from another and leaves out (Omit<ButtonProps, 'variant' | 'children'>), and doesn't
  // declare again itself: a reader who knows the other component reaches for those, so the guide says they're gone.
  // The site reviews found one missing on nearly every page before this read the types for them.
  const dropped = new Map();   // name -> the type it's left out of
  for (const e of exports) {
    const s = real(e);
    if (!/Props$/.test(e.name)) continue;
    for (const d of s.declarations || []) {
      if (!d.getSourceFile().fileName.startsWith(folder)) continue;
      const mine = new Set((ts.isInterfaceDeclaration(d) ? d.members : []).map((m) => m.name?.getText()).filter(Boolean));
      const roots = ts.isInterfaceDeclaration(d) ? (d.heritageClauses || []).flatMap((h) => h.types) : ts.isTypeAliasDeclaration(d) ? [d.type] : [];
      const look = (n) => {
        if (ts.isIntersectionTypeNode(n) || ts.isUnionTypeNode(n)) return n.types.forEach(look);
        if (ts.isParenthesizedTypeNode(n)) return look(n.type);
        const ref = ts.isExpressionWithTypeArguments(n) ? n.expression.getText() : ts.isTypeReferenceNode(n) ? n.typeName.getText() : '';
        const args = n.typeArguments || [];
        if (ref !== 'Omit' || args.length !== 2) return;
        const keys = ts.isUnionTypeNode(args[1]) ? args[1].types : [args[1]];
        for (const k of keys) if (ts.isLiteralTypeNode(k) && ts.isStringLiteral(k.literal) && !mine.has(k.literal.text)) dropped.set(k.literal.text, args[0].getText());
        look(args[0]);
      };
      roots.forEach(look);
    }
  }
  for (const n of own) dropped.delete(n);
  const unsaid = [...dropped.keys()].filter((n) => !named.has(n)).sort();
  if (dropped.size) R.push({ name: `${name}: the guide's Props section names the props it leaves out`, ok: !unsaid.length,
    detail: `left out by its Props type (Omit<…>) but not named in the guide: ${unsaid.map((n) => `${n} (of ${dropped.get(n)})`).join(', ')}; say so in a line under the table` });
  // A hook that comes with the component (### useShortcut(keys, handler, options)) has a table of its own arguments there.
  const ofProps = section.replace(/^### use[A-Z]\w*\([\s\S]*?(?=^### |(?![\s\S]))/gm, '');
  const rows = [...ofProps.matchAll(/^\|\s*([^|]+?)\s*\|/gm)].map((m) => m[1]).filter((c) => !/^(Prop|-+)$/.test(c));
  const unknown = rows.flatMap((c) => [...c.matchAll(NAME)].map((m) => m[1])).filter((n) => !known.has(n));
  const missing = [...own].filter((n) => !named.has(n));
  R.push({ name: `${name}: the guide's Props section names every prop, and its table names only real ones`, ok: !missing.length && !unknown.length,
    detail: [missing.length && `not in the guide: ${missing.join(', ')}`, unknown.length && `in the table but not a prop: ${unknown.join(', ')}`].filter(Boolean).join('; ') });
}
for (const key of [...Object.keys(NAME_GAPS), ...Object.keys(NAME_KEPT)].filter((k) => !nameGaps.has(k))) R.push({ name: `${key} in NAME_GAPS still uses that name`, ok: false, detail: 'no such prop now: take it out of NAME_GAPS or NAME_KEPT' });
for (const key of Object.keys(BOOLEAN_GAPS).filter((k) => !booleanGaps.has(k))) R.push({ name: `${key} in BOOLEAN_GAPS is still a boolean`, ok: false, detail: 'no such prop now: take it out of BOOLEAN_GAPS' });
for (const key of Object.keys(SHAPE_GAPS).filter((k) => !shapes.has(k))) R.push({ name: `${key} in SHAPE_GAPS is still a callback with a second argument`, ok: false, detail: 'no such callback now: take it out of SHAPE_GAPS' });
for (const key of Object.keys(NAMING_GAPS).filter((k) => !gaps.has(k))) R.push({ name: `${key} in NAMING_GAPS is still a callback`, ok: false, detail: 'no such prop now: take it out of NAMING_GAPS' });
R.unshift({ name: `React's DOM attribute list was read (${DOM.size} names), omit() calls were found (${calls}), the guides read (${guides}), the on…Change callbacks (${callbacks}, ${seconds} with a second argument) and the booleans (${booleans})`, ok: DOM.size > 500 && calls > 40 && guides > 60 && callbacks > 20 && seconds > 10 && booleans > 100, detail: `${guides} guides` });
done(report('Props', R));
