// The code an example's "Show code" shows: what someone would write in their own app to get that example, not the
// story as Storybook has it. For each story of a .stories.tsx file it writes the imports from the package, whatever
// the example needs of the file (its data, its helper components), and the JSX with the story's args in it:
//   import { ToggleButton } from '@diki-stwn/serupa-ds';
//
//   <ToggleButton startIcon="grid_on">Show grid</ToggleButton>
// An example with state, or with parts of its own, is a component to paste. Read from the file's syntax tree, so it
// can't drift from the example; tools/test/example-code.mjs checks every one.
//   node tools/site/example-code.mjs ToggleButton [Story]     prints a component's examples
import fs from 'node:fs';
import path from 'node:path';
import ts from '@typescript/typescript6';
import * as prettier from 'prettier';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PACKAGE = '@diki-stwn/serupa-ds';
const K = ts.SyntaxKind;

const parse = (file, text) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const isJsx = (n) => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n);
/** What a name, a string or an import's path says. @returns {string} */
const word = (/** @type {any} */ n) => n.text;
/** An expression without the parentheses, `as` and `satisfies` around it. */
const bare = (n) => { while (n && (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isSatisfiesExpression(n))) n = n.expression; return n; };

/** A module's top-level declarations and imports, by the name each is known by. */
const modules = new Map();
function moduleOf(file) {
  let m = modules.get(file);
  const text = fs.readFileSync(file, 'utf8');
  if (m && m.text === text) return m;
  const source = parse(file, text), decls = new Map(), imports = new Map();
  for (const s of source.statements) {
    if (ts.isImportDeclaration(s) && s.importClause) {
      const from = word(s.moduleSpecifier), c = s.importClause, type = c.isTypeOnly;
      if (c.name) imports.set(c.name.text, { from, name: 'default', type });
      if (c.namedBindings && ts.isNamespaceImport(c.namedBindings)) imports.set(c.namedBindings.name.text, { from, name: '*', type });
      if (c.namedBindings && ts.isNamedImports(c.namedBindings)) for (const e of c.namedBindings.elements) imports.set(e.name.text, { from, name: (e.propertyName ?? e.name).text, type: type || e.isTypeOnly });
    } else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) {
      if (ts.isIdentifier(d.name)) decls.set(d.name.text, { node: s, init: d.initializer });
      else for (const e of d.name.elements) if (ts.isBindingElement(e) && ts.isIdentifier(e.name)) decls.set(e.name.text, { node: s });
    } else if ((ts.isFunctionDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isClassDeclaration(s)) && s.name) decls.set(s.name.text, { node: s, init: s });
  }
  m = { file, text, source, decls, imports };
  modules.set(file, m);
  return m;
}

/** What the package's entry point exports, and its named ones of React's own. */
let exported = null;
function packageExports(root = ROOT) {
  if (exported) return exported;
  const out = new Set(), seen = new Set();
  const read = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const s of parse(file, fs.readFileSync(file, 'utf8')).statements) {
      if (ts.isExportDeclaration(s)) {
        if (s.exportClause && ts.isNamedExports(s.exportClause)) for (const e of s.exportClause.elements) out.add(e.name.text);
        else if (!s.exportClause && s.moduleSpecifier) read(resolve(file, word(s.moduleSpecifier)));
      } else if (ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === K.ExportKeyword)) {
        const name = /** @type {any} */ (s).name;
        if (name) out.add(word(name));
        else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) out.add(d.name.text);
      }
    }
  };
  read(path.join(root, 'src', 'index.ts'));
  return (exported = out);
}
function resolve(from, spec) {
  const base = path.resolve(path.dirname(from), spec);
  return [base + '.tsx', base + '.ts', path.join(base, 'index.ts'), base].find((f) => fs.existsSync(f) && fs.statSync(f).isFile()) ?? base;
}

/** Whether an identifier only names a property or an attribute, rather than using something called that. */
const isName = (n) => {
  const p = n.parent;
  return !!p && ((ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isJsxAttribute(p) && p.name === n)
    || (ts.isPropertySignature(p) && p.name === n) || (ts.isBindingElement(p) && p.propertyName === n) || (ts.isQualifiedName(p) && p.right === n) || ts.isJsxNamespacedName(p));
};
/** The names a node uses from outside itself, roughly: every identifier that isn't a property's or an attribute's name. */
function namesIn(node) {
  const out = new Set();
  const visit = (n) => {
    if (ts.isIdentifier(n)) {
      if (!isName(n)) out.add(n.text);
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return out;
}

/** A story's or the meta's object: its properties by name, those it spreads from another story first. */
function propsOf(object, mod) {
  const out = new Map();
  if (!object || !ts.isObjectLiteralExpression(object)) return out;
  for (const p of object.properties) {
    if (ts.isSpreadAssignment(p)) {
      const e = bare(p.expression);
      const from = ts.isIdentifier(e) ? bare(mod.decls.get(e.text)?.init)
        : ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) ? bare(propsOf(bare(mod.decls.get(e.expression.text)?.init), mod).get(e.name.text)?.value) : ts.isObjectLiteralExpression(e) ? e : null;
      for (const [k, v] of propsOf(from, mod)) out.set(k, v);
    } else if (ts.isPropertyAssignment(p)) out.set(word(p.name), { value: p.initializer });
    else if (ts.isShorthandPropertyAssignment(p)) out.set(word(p.name), { value: p.name });
    else if (ts.isMethodDeclaration(p)) out.set(word(p.name), { value: p, method: true });
  }
  return out;
}

const text = (n) => n.getText();
const byName = (a, b) => a.replace('type ', '').localeCompare(b.replace('type ', ''));
/** An arg as a JSX attribute: disabled, size="sm", items={ITEMS}. */
function attribute(name, value) {
  const v = bare(value);
  if (v.kind === K.TrueKeyword) return name;
  if (ts.isStringLiteralLike(v) && !/["\\\n{]/.test(v.text)) return `${name}="${v.text.replace(/&/g, '&amp;')}"`;
  return `${name}={${text(v)}}`;
}
/** An arg as what's between the tags. */
function child(value) {
  const v = bare(value);
  if (isJsx(v)) return text(v);
  if (ts.isStringLiteralLike(v) && !/[<>{}&\n]/.test(v.text) && v.text.trim() === v.text && v.text) return v.text;
  return `{${text(v)}}`;
}
/** Whether an arg says nothing: off, undefined, or what the component does without it. */
const idle = (name, value, defaults) => {
  const v = bare(value);
  if (v.kind === K.FalseKeyword) return !defaults[name] || defaults[name] === 'false';
  if (ts.isIdentifier(v) && v.text === 'undefined') return true;
  const said = ts.isStringLiteralLike(v) ? v.text : text(v);
  if (name === 'size' && said === 'md') return true;   // every component's own size, unless what's around it sets one
  return defaults[name] != null && defaults[name].replace(/^['"]|['"]$/g, '') === said;
};

/** The render's own text with the args written into it. */
function withArgs(node, params, args, defaults, title, parameters) {
  const edits = [], start = node.getStart();
  const bound = params[0]?.name, context = params[1]?.name.getText();
  const whole = bound && ts.isIdentifier(bound) ? bound.text : null;
  const single = new Map();   // ({ children, ...rest }) => …
  let rest = null;
  if (bound && ts.isObjectBindingPattern(bound)) for (const e of bound.elements) {
    if (e.dotDotDotToken) rest = word(e.name); else single.set(word(e.name), args.get(word(e.propertyName ?? e.name)) ?? e.initializer ?? null);
  }
  const taken = new Set(bound && ts.isObjectBindingPattern(bound) ? bound.elements.filter((e) => !e.dotDotDotToken).map((e) => word(e.propertyName ?? e.name)) : []);
  const put = (n, by) => edits.push([n.getStart() - start, n.getEnd() - start, by]);
  const visit = (n) => {
    if (context && ts.isPropertyAccessExpression(n) && text(n.expression) === `${context}.parameters`) {
      const v = parameters.get(n.name.text);
      put(n, v ? text(v.value) : 'undefined');
      return;
    }
    if (context && ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === context) {
      put(n, { viewMode: "'docs'", name: JSON.stringify(title) }[n.name.text] ?? 'undefined');
      return;
    }
    if (whole && ts.isIdentifier(n) && n.text === whole && !isName(n)) {
      put(n, `{ ${[...args].map(([k, v]) => `${k}: ${text(v)}`).join(', ')} }`);
      return;
    }
    if (ts.isJsxSpreadAttribute(n) && ts.isIdentifier(n.expression) && [whole, rest].includes(n.expression.text)) {
      const all = n.parent, element = all.parent, own = new Set(all.properties.filter((p) => ts.isJsxAttribute(p)).map((p) => p.name.getText()));
      const opens = ts.isJsxOpeningElement(element), filled = opens && element.parent.children.some((c) => !ts.isJsxText(c) || c.text.trim());
      const list = [...args].filter(([k, v]) => k !== 'children' && !own.has(k) && !(word(n.expression) === rest && taken.has(k)) && !idle(k, v, defaults));
      put(n, list.map(([k, v]) => attribute(k, v)).join(' '));
      const kids = args.get('children');
      if (kids && !own.has('children') && !(n.expression.text === rest && taken.has('children'))) {
        if (ts.isJsxSelfClosingElement(element)) edits.push([element.getEnd() - 2 - start, element.getEnd() - start, `>${child(kids)}</${element.tagName.getText()}>`]);
        else if (!filled) edits.push([element.getEnd() - start, element.getEnd() - start, child(kids)]);
      }
      return;
    }
    if (whole && ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === whole) {
      const v = args.get(n.name.text), jsx = ts.isJsxExpression(n.parent) && !ts.isJsxAttribute(n.parent.parent);
      if (jsx) put(n.parent, v ? child(v) : ''); else put(n, v ? text(v) : 'undefined');
      return;
    }
    if (ts.isIdentifier(n) && single.has(n.text) && !isName(n)) {
      const v = single.get(n.text), jsx = ts.isJsxExpression(n.parent) && !ts.isJsxAttribute(n.parent.parent);
      if (jsx) put(n.parent, v ? child(v) : ''); else put(n, (ts.isShorthandPropertyAssignment(n.parent) ? `${n.text}: ` : '') + (v ? text(v) : 'undefined'));
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return apply(text(node), edits);
}
const apply = (from, edits) => edits.sort((a, b) => b[0] - a[0] || b[1] - a[1]).reduce((s, [a, b, by]) => s.slice(0, a) + by + s.slice(b), from);

// A picture made for the docs is a long data: address: in the code it's a file in the reader's own app.
const picture = (v) => ts.isStringLiteralLike(v) && v.text.startsWith('data:');
const slug = (s) => s.toLowerCase().replace(/_/g, '-');

/** What's decided once the args are written in, worked out as a reader would: `undefined ?? 'a'` is 'a'. The docs' sample
    names and people come through hooks of Storybook's toolbar, so the code has the sample itself. */
function simplify(code, mod) {
  const hook = (n) => ts.isCallExpression(n) && ts.isIdentifier(n.expression) && mod.imports.get(n.expression.text)?.from.endsWith('.storybook/content') ? n.expression.text : null;
  for (let round = 0; round < 40; round++) {
    const lead = code.trimStart().startsWith('{') ? '() => ' : '(', source = parse('x.tsx', lead + code + (lead === '(' ? ')' : '')), edits = [];
    const put = (n, by) => { edits.push([n.getStart() - lead.length, n.getEnd() - lead.length, by]); return true; };
    const value = (n) => { n = bare(n); return ts.isStringLiteralLike(n) ? { v: n.text } : n.kind === K.TrueKeyword ? { v: true } : n.kind === K.FalseKeyword ? { v: false } : ts.isIdentifier(n) && n.text === 'undefined' ? { v: undefined } : n.kind === K.NullKeyword ? { v: null } : null; };
    const present = (n) => { n = bare(n); return isJsx(n) || ts.isArrayLiteralExpression(n) || ts.isObjectLiteralExpression(n) || ts.isArrowFunction(n); };
    const fold = (n) => {
      const called = hook(n);
      if (called) return put(n, { useName: () => text(n.arguments[0]), useNames: () => text(n.arguments[0]), useContent: () => "'demo'", usePeople: () => people(mod), useNameMap: () => '(name) => name' }[called]());
      if (ts.isPrefixUnaryExpression(n) && n.operator === K.ExclamationToken && value(n.operand)) return put(n, String(!value(n.operand).v));
      if (ts.isConditionalExpression(n) && (value(n.condition) || present(n.condition))) return put(n, text((value(n.condition) ? value(n.condition).v : true) ? n.whenTrue : n.whenFalse));
      if (ts.isBinaryExpression(n)) {
        const op = n.operatorToken.kind, a = value(n.left), b = value(n.right), there = !a && present(n.left);
        if (a && b && op === K.EqualsEqualsEqualsToken) return put(n, String(a.v === b.v));
        if (a && b && op === K.ExclamationEqualsEqualsToken) return put(n, String(a.v !== b.v));
        if ((a || there) && op === K.AmpersandAmpersandToken) return put(n, text(there || a.v ? n.right : n.left));
        if ((a || there) && op === K.BarBarToken) return put(n, text(there || a.v ? n.left : n.right));
        if ((a || there) && op === K.QuestionQuestionToken) return put(n, text(there || a.v != null ? n.left : n.right));
      }
      // Room the docs' own page needs, and the key that starts an example again for other sample content.
      if (ts.isJsxAttribute(n) && (text(n.name) === 'data-room-for-overlay' || /^key=\{(?:useContent\(\)|'demo')\}$/.test(text(n)))) return put(n, '');
      if (ts.isJsxAttribute(n) && n.initializer && ts.isJsxExpression(n.initializer) && n.initializer.expression) {
        const a = value(n.initializer.expression);
        if (a && a.v === undefined) return put(n, '');
        if (a?.v === true) return put(n, text(n.name));
      }
      if (ts.isJsxExpression(n) && !ts.isJsxAttribute(n.parent) && n.expression) {
        const a = value(n.expression);
        if (a && (a.v == null || typeof a.v === 'boolean')) return put(n, '');
        if (isJsx(bare(n.expression))) return put(n, text(bare(n.expression)));
      }
      // const open = undefined; … open={open}: the value goes where it's used.
      if (ts.isVariableStatement(n) && n.declarationList.declarations.length === 1 && n.declarationList.flags & ts.NodeFlags.Const) {
        const d = n.declarationList.declarations[0], a = d.initializer && value(d.initializer), map = d.initializer && text(d.initializer) === '(name) => name';
        if (ts.isIdentifier(d.name) && (map || (a && typeof a.v !== 'string'))) {
          const uses = [];
          const find = (m) => { if (ts.isIdentifier(m) && m.text === word(d.name) && m !== d.name && !isName(m)) uses.push(m); ts.forEachChild(m, find); };
          find(n.parent);
          if (!uses.some((m) => ts.isShorthandPropertyAssignment(m.parent)) && (!map || uses.every((m) => ts.isCallExpression(m.parent) && m.parent.expression === m))) {
            put(n, '');
            for (const m of uses) if (map) put(m.parent, text(m.parent.arguments[0])); else put(m, text(d.initializer));
            return 'alone';
          }
        }
      }
      return false;
    };
    let alone = false;
    const visit = (n) => {
      if (alone) return;
      const before = edits.length;
      ts.forEachChild(n, visit);
      if (alone || edits.length > before) return;   // the innermost first, one level a round
      if (fold(n) === 'alone') { alone = true; edits.splice(0, before); }
    };
    visit(source);
    if (!edits.length) return code;
    code = apply(code, edits);
  }
  return code;
}
/** A declaration of the file, with the sample names and people in it. */
const withSample = (code, mod) => {
  if (![...mod.imports].some(([n, i]) => i.from.endsWith('.storybook/content') && new RegExp(`\\b${n}\\(`).test(code))) return code;
  return simplify(`{${code}}`, mod).slice(1, -1).trim();
};
const people = (mod) => {
  const content = moduleOf(resolve(mod.file, '../../../.storybook/content')), list = bare(content.decls.get('DEMO')?.init);
  return list && ts.isArrayLiteralExpression(list) ? `[${list.elements.slice(0, 3).map(text).join(', ')}]` : '[]';
};

/**
 * The code of each story in a stories file: { Playground: '…' }.
 * @param {string} file from the repository's root
 * @param {Record<string, Record<string, string>>} [defaults] each component's props' defaults, left out of the code
 * @returns {Promise<Record<string, string>>}
 */
export async function exampleCode(file, defaults = {}, root = ROOT) {
  const mod = moduleOf(path.join(root, file)), out = {};
  const meta = propsOf(bare(mod.decls.get('meta')?.init), mod);
  for (const [name, { node, init }] of mod.decls) {
    if (!ts.isVariableStatement(node) || !node.modifiers?.some((m) => m.kind === K.ExportKeyword) || !init) continue;
    const story = propsOf(bare(init), mod);
    const code = write(name, mod, meta, story, defaults, root);
    if (code) out[name] = await format(code, `${file} ${name}`);
  }
  return out;
}

function write(name, mod, meta, story, defaults, root) {
  // An example drawn by hand for its page (a menu shown open, say) has the code to write in parameters.docs.source.code.
  const at = (from, key) => propsOf(bare(from.get(key)?.value), mod), said = bare(at(at(at(story, 'parameters'), 'docs'), 'source').get('code')?.value);
  if (said && ts.isStringLiteralLike(said)) return said.text;
  const args = new Map();
  for (const from of [meta, story]) for (const [k, p] of propsOf(bare(from.get('args')?.value), mod)) if (!p.method) { args.delete(k); args.set(k, p.value); }
  const component = bare(meta.get('component')?.value), tag = component ? text(component) : '';
  const known = defaults[tag] ?? {};
  let render = bare((story.get('render') ?? meta.get('render'))?.value);
  if (render && ts.isIdentifier(render)) render = bare(mod.decls.get(render.text)?.init) ?? render;
  // What the example is: JSX on its own, or the lines of a component.
  let jsx = null, body = null;
  if (render && (ts.isArrowFunction(render) || ts.isFunctionExpression(render) || ts.isMethodDeclaration(render) || ts.isFunctionDeclaration(render))) {
    const title = story.get('name') ? bare(story.get('name').value).text : name.replace(/(?<=[a-z\d])(?=[A-Z])/g, ' ');
    const inside = simplify(withArgs(bare(render.body), render.parameters, args, known, title, new Map([...propsOf(bare(meta.get('parameters')?.value), mod), ...propsOf(bare(story.get('parameters')?.value), mod)])), mod);
    const tree = bare(parse('x.tsx', ts.isBlock(render.body) ? `(() => ${inside})` : `(() => (${inside}))`).statements.map((/** @type {any} */ s) => s.expression)[0]).body;
    const only = !ts.isBlock(tree) ? bare(tree) : tree.statements.length === 1 && ts.isReturnStatement(tree.statements[0]) ? bare(tree.statements[0].expression) : null;
    if (only) jsx = text(only); else body = inside;
  } else if (tag) {
    const list = [...args].filter(([k, v]) => k !== 'children' && !idle(k, v, known)).map(([k, v]) => attribute(k, v)).join(' '), kids = args.get('children');
    jsx = simplify(kids ? `<${tag} ${list}>${child(kids)}</${tag}>` : `<${tag} ${list} />`, mod);
  } else return '';
  let code = jsx ?? body;

  // What it uses of the file, and of the files beside it, each in the order it's written.
  const parts = [], imports = new Map(), done = new Set();
  const bring = (from, name, type) => {
    const list = imports.get(from) ?? new Map();
    imports.set(from, list); list.set(type ? `type ${name}` : name, name);
  };
  const need = (names, m) => {
    for (const n of names) {
      const key = m.file + '#' + n;
      if (done.has(key)) continue;
      const d = m.decls.get(n), i = m.imports.get(n);
      if (!d && !i) continue;
      done.add(key);
      if (d) {
        const value = bare(d.init);
        const own = value && picture(value) ? `const ${n} = '/pictures/${slug(n)}.jpg';` : withSample(text(d.node).replace(/^export (?:default )?/, ''), m);
        const tree = parse('x.tsx', own);
        need(namesIn(tree), m);
        if (!parts.some((p) => p.node === d.node)) parts.push({ node: d.node, code: own, comment: '' });
        continue;
      }
      if (!i.from.startsWith('.')) {
        if (i.name === '*' || i.name === 'default') imports.set(i.from + '\0' + n, new Map([[i.name, n]])); else bring(i.from, i.name === n ? n : `${i.name} as ${n}`, i.type);
        continue;
      }
      const target = resolve(m.file, i.from), rel = path.relative(root, target).split(path.sep).join('/');
      const screen = /^src\/(?:patterns|blocks)\/(\w+)\/\1\.tsx$/.exec(rel)?.[1];
      if (packageExports(root).has(i.name)) bring(PACKAGE, i.name === n ? n : `${i.name} as ${n}`, i.type);
      else if (/^src\/material\/(?:icons|builtin|outlined)/.test(rel)) {
        const icons = PACKAGE + (rel.includes('outlined') ? '/icons/outlined' : '/icons');
        if (i.name === '*') imports.set(`${icons}\0${n}`, new Map([['*', n]])); else bring(icons, i.name === n ? n : `${i.name} as ${n}`);
      }
      else if (/^src\/internal\/labels/.test(rel)) bring(PACKAGE + '/labels/id', n === 'idLabels' ? 'labels as idLabels' : n);
      else if (screen) bring(`./serupa/${screen}`, i.name === n ? n : `${i.name} as ${n}`, i.type);   // where serupa-add writes it
      else if (fs.existsSync(target)) { done.delete(key); need([i.name], moduleOf(target)); done.add(key); }
    }
  };
  need(namesIn(parse('x.tsx', jsx ? `(${code})` : `function X() ${code}`)), mod);

  // One helper and nothing around it: the helper is the example.
  const alone = jsx && /^<([A-Z]\w*)\s*\/>$/.exec(code.trim())?.[1];
  const helper = alone && parts.find((p) => ts.isFunctionDeclaration(p.node) && p.node.name?.text === alone);
  if (helper) { helper.code = 'export ' + helper.code; code = ''; parts.push(...parts.splice(parts.indexOf(helper), 1)); }
  else if (body) code = `export function ${name}Example() ${code}`;
  else if (parts.length) code = `export function ${name}Example() { return (${code}); }`;
  // React's own names are imported by name, as an app writes them (useState, not React.useState).
  let all = [...parts.map((p) => p.code), code].filter(Boolean).join('\n\n');
  const react = new Set();
  all = all.replace(/\bReact\.((?:use|create|memo|lazy|start|forwardRef|cloneElement|isValidElement|Children)\w*|Fragment|Suspense)\b/g, (_, n) => { react.add(n); return n; })
    .replace(/\bReact\.([A-Z]\w+)\b/g, (_, n) => { react.add('type ' + n); return n; });
  for (const key of [...imports.keys()]) if (key.split('\0')[0] === 'react') imports.delete(key);
  const lines = [];
  if (react.size) lines.push(`import { ${[...react].sort(byName).join(', ')} } from 'react';`);
  for (const [from, list] of [...imports].sort(([a], [b]) => (a.startsWith('.') ? 1 : 0) - (b.startsWith('.') ? 1 : 0))) {
    const [spec, ns] = from.split('\0');
    lines.push(ns ? `import ${list.has('*') ? '* as ' : ''}${ns} from '${spec}';` : `import { ${[...list.keys()].sort(byName).join(', ')} } from '${spec}';`);
  }
  return `${lines.join('\n')}\n\n${all}`;
}

async function format(code, what) {
  try {
    const nice = await prettier.format(code, { parser: 'typescript', singleQuote: true, printWidth: 80 });
    return nice.trimEnd().replace(/(<\/[\w.]*>|\/>);$/, '$1');   // JSX on its own is what to paste, not a statement
  } catch (e) { throw new Error(`${what}: its example code doesn't parse: ${e instanceof Error ? e.message.split('\n')[0] : e}\n${code}`, { cause: e }); }
}

const KEYWORDS = new Set(['as', 'async', 'await', 'break', 'case', 'catch', 'const', 'continue', 'default', 'else', 'export', 'extends', 'finally', 'for', 'from', 'function', 'if', 'import', 'in', 'interface', 'let', 'new', 'of', 'return', 'satisfies', 'switch', 'throw', 'try', 'type', 'typeof', 'while']);
/** Where the code's colors go: [start, end, kind] for each keyword, component or tag name, attribute, string and comment. */
export function colorsOf(code) {
  const source = parse('x.tsx', code), out = [];
  const add = (n, kind) => out.push([n.getStart(source), n.getEnd(), kind]);
  const comments = (at) => { for (const c of ts.getLeadingCommentRanges(code, at) ?? []) out.push([c.pos, c.end, 'comment']); };
  const visit = (n) => {
    if (n.kind === K.JsxText) return;
    const kids = n.getChildren(source);
    if (!kids.length && n.kind !== K.EndOfFileToken) {
      comments(n.getFullStart());
      const p = n.parent;
      if (ts.isStringLiteralLike(n) || [K.TemplateHead, K.TemplateMiddle, K.TemplateTail, K.RegularExpressionLiteral].includes(n.kind)) add(n, 'string');
      else if (ts.isIdentifier(n)) {
        if (ts.isJsxAttribute(p) && p.name === n) add(n, 'attribute');
        else if ((ts.isJsxOpeningElement(p) || ts.isJsxClosingElement(p) || ts.isJsxSelfClosingElement(p)) && p.tagName === n) add(n, 'tag');
      } else if (KEYWORDS.has(n.getText(source))) add(n, 'keyword');
    }
    for (const k of kids) visit(k);
  };
  visit(source);
  const seen = new Set();
  return out.sort((a, b) => a[0] - b[0]).filter(([a]) => !seen.has(a) && seen.add(a));
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const [name = 'ToggleButton', only] = process.argv.slice(2);
  const found = await exampleCode(`src/components/${name}/${name}.stories.tsx`);
  for (const [k, code] of Object.entries(found)) if (!only || k === only) console.log(`// ${k}\n${code}\n`);
}
