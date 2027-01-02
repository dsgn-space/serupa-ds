// The props tables, read from the TypeScript types and their TSDoc with react-docgen-typescript: the same reader,
// with the same options, as Storybook's <Controls /> (.storybook/main.ts imports docgenOptions from here), so the
// site's table and Storybook's can't say different things.
//   node tools/site/props.mjs Button     prints one component's table as JSON
// TypeScript 7 has no compiler API yet, so this reads the types with TypeScript 6's (tools/typescript/api.mjs).
import '../typescript/api.mjs';
import fs from 'node:fs';
import path from 'node:path';
import ts from '@typescript/typescript6';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

/** react-docgen-typescript's options, for Storybook's props tables and the site's. */
export const docgenOptions = {
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  propFilter: (prop) => {
    // A tag in the TSDoc ("renders a <button>") is code here, not HTML the docs page should render.
    prop.description = prop.description.replace(/(?<!`)<\/?[a-z][\w-]*(?:\s[^<>]*)?>(?!`)/g, '`$&`');
    // Props typed only as undefined (href on the <button> form of Button) exist to rule a combination out, and
    // @internal ones (Calendar's plumbing for DateRangePicker) aren't in the package's public types. React's own DOM
    // attributes stay out: every component takes them, and they'd bury its own props.
    // A ref goes to every component's element too: only the generic ones (Kanban, DataGrid) write it in their own type.
    return prop.name !== 'ref' && prop.type.name !== 'undefined' && !('internal' in (prop.tags ?? {})) && (!prop.parent || !/node_modules/.test(prop.parent.fileName));
  },
};

/** Whether brackets hold the whole text, "((text: string) => void)", not only its start and its end, "(A) | (B)". */
function wrapped(text) {
  if (!text.startsWith('(') || !text.endsWith(')')) return false;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) return i === text.length - 1;
  }
  return false;
}

/** A prop's type as the table shows it: the union's values for an enum, else the type's own text, without the brackets
 *  TypeScript writes around an optional function and the DOM event it adds to React's own (MouseEvent<…, MouseEvent>). */
export function typeText(t) {
  const text = (t.name === 'enum' && Array.isArray(t.value) ? t.value.map((v) => v.value).join(' | ') : t.raw || t.name).replace(/\b(\w+Event)<(\w+), \1>/g, '$1<$2>');
  return wrapped(text) ? text.slice(1, -1) : text;
}

/** Whether a block's or pattern's default is its demo data rather than a value to know: a picture, a sentence, a drawing,
 *  an object, or code that works one out. */
const isDemo = (value) => /^(data:|[[{(<])/.test(value) ? value.length > 24 : value.length > 40 || /[;?]|=>|\w\(/.test(value);

/** A prop's default and its description. A block's or pattern's comments say the default in words too, for whoever reads
 *  the copied code: the table has a column for it. Its demo data is left to those words ("Default: a demo account"). */
function defaultOf(p, part) {
  const value = p.defaultValue?.value != null ? String(p.defaultValue.value) : null;
  if (!part || value == null) return { default: value, description: p.description };
  return isDemo(value) ? { default: null, description: p.description } : { default: value, description: p.description.replace(/\s+Default: [^.]*\.$/, '') };
}

/**
 * Each component's props, by folder name: the components its <Name>.tsx exports, the one the folder is named for
 * first, each with its props (required first, then as declared). A block or pattern is read the same way.
 * @param {string[]} names the component, block and pattern folders to read
 * @returns {Promise<Record<string, { name: string, description: string, props: { name: string, type: string, required: boolean, default: string | null, description: string, deprecated: string | null }[] }[]>>}
 */
export async function componentProps(names, root = ROOT) {
  const { withCustomConfig } = await import('react-docgen-typescript');
  const files = names.flatMap((n) => ['components', 'blocks', 'patterns'].map((kind) => path.join(root, 'src', kind, n, `${n}.tsx`))).filter((f) => fs.existsSync(f));
  const parser = withCustomConfig(path.join(root, 'tsconfig.json'), docgenOptions);
  // One program for every file: a program per file would read React's types 120 times.
  const config = ts.getParsedCommandLineOfConfigFile(path.join(root, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
  const program = ts.createProgram(files, config.options);
  const out = {};
  for (const file of files) {
    const name = path.basename(file, '.tsx');
    const docs = parser.parseWithProgramProvider(file, () => program);
    // The components the folder's index.ts exports: a helper beside them (buttonClass) or a part kept inside isn't one.
    // A block or pattern has no index.ts: everything it exports is for the app that copies it.
    const index = [path.join(path.dirname(file), 'index.ts')].filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8'))[0];
    const exported = new Set([...(index ?? '').matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((v) => v.trim().split(/\s+as\s+/).pop())));
    out[name] = docs
      .filter((d) => /^[A-Z]/.test(d.displayName) && (index == null || exported.has(d.displayName)))
      .map((d) => ({
        name: d.displayName,
        description: d.description,
        props: Object.values(d.props)
          .map((p) => ({
            name: p.name, type: typeText(p.type), required: p.required, ...defaultOf(p, index == null), deprecated: /** @type {Record<string, string> | undefined} */ (p.tags)?.deprecated ?? null,
          }))
          .sort((a, b) => Number(b.required) - Number(a.required)),
      }))
      .filter((d) => d.props.length)
      .sort((a, b) => Number(b.name === name) - Number(a.name === name));
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  console.log(JSON.stringify(await componentProps(process.argv.slice(2)), null, 1));
}
