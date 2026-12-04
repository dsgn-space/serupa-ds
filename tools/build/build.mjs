// npm run build: everything a project installs, into dist/ (never edited or committed).
//   index.js, index.d.ts   the components as ES modules, with types (React is a peer dependency): index.js and
//                          icons.js re-export js/, which has one module per source file, so each interactive
//                          component keeps its "use client" and works from React Server Components
//   icons.js, icons-outlined.js  serupa-ds/icons and serupa-ds/icons/outlined: every Material Symbol, filled and outlined
//   serupa.iife.js           the browser script: reads window.React, sets window.Serupa
//   components.css         the srp-* component styles, from src/components/<Name>/<Name>.css
//   utilities.css          the utility classes, from src/styles/utilities.template.css (tools/utilities/build.mjs)
//   bundle.css             both in one file, components first (what bundle.css has always been)
//   base.css, theme.js     page defaults and automatic dark mode, from src/
//   debug.js               the opt-in debug overlay (?serupa-debug), from src/
//   vscode/                VS Code custom data for editor autocomplete: utility classes and tokens (editor-data.mjs)
//   native/                the tokens for native apps: Swift, Kotlin and Android resources (native-tokens.mjs)
//   email/                 the email-safe kit: each brand's email CSS and a starting email, and tokens.json (email-kit.mjs)
//   components.json        each component's exports, CSS classes and the components it needs (for serupa-purge --components)
//   eslint.js, eslint.d.ts what each component renders, for eslint-plugin-jsx-a11y in a project's lint (serupa-ds/eslint)
//   lib/                   React for plain pages: react.production.min.js sets window.React, and
//                          react-dom.production.min.js sets window.ReactDOM (react-dom and react-dom/client)
//   node tools/build/build.mjs [--css]     --css skips the JavaScript (tsup) step
// First it brings tokens.css (at the package root, committed) up to date with tokens.json: tools/tokens/build.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { build, transformSync } from 'esbuild';
import { compileReact, compiles } from './react-compiler.mjs';
import { buildUtilities } from '../utilities/build.mjs';
import { compactCss } from './compact-css.mjs';
import { withMotionAttribute } from './motion-attribute.mjs';
import { assertTrimmed } from '../utilities/trimmed.mjs';
import { buildRegistry, cascade, components as componentFolders } from './registry.mjs';
import { editorData } from './editor-data.mjs';
import { nativeFiles } from './native-tokens.mjs';
import { emailFiles } from './email-kit.mjs';
import { tokenDescriptions } from '../tokens/build.mjs';
import { docsData, llmsTxt } from './docs-data.mjs';
import { templates } from './templates.mjs';
import { a11yComponents } from '../lint/a11y-components.mjs';
import { PAIRS as CONTRAST_PAIRS } from '../tokens/contrast-pairs.mjs';

const P = path.resolve(import.meta.dirname, '..', '..');
const D = path.join(P, 'dist');
const { version } = JSON.parse(fs.readFileSync(path.join(P, 'package.json'), 'utf8'));
const read = (f) => fs.readFileSync(path.join(P, f), 'utf8');

// The lists built from the component folders (src/generated/), and the order the styles cascade in.
buildRegistry(P);
const IMPORTS = cascade(P);

// Progress goes to stderr (the child processes' stdout too): npm runs this as "prepare", and npm pack --json
// must print nothing but its JSON.
/** @type {import('node:child_process').StdioOptions} */
const toStderr = ['inherit', 2, 'inherit'];
const tokens = spawnSync(process.execPath, [path.join(P, 'tools', 'tokens', 'build.mjs')], { cwd: P, stdio: toStderr });
if (tokens.status !== 0) process.exit(tokens.status || 1);

fs.mkdirSync(D, { recursive: true });
if (!process.argv.includes('--css')) {
  // tsup reads tsconfig.json and bundles index.d.ts with TypeScript's compiler API: TypeScript 6's (tools/typescript/api.mjs).
  // --import takes a URL: a Windows path ('D:\a\…') reads as a URL with the scheme 'd:', so it goes as a file URL.
  const r = spawnSync(process.execPath, ['--import', pathToFileURL(path.join(P, 'tools', 'typescript', 'api.mjs')).href, path.join(P, 'node_modules', 'tsup', 'dist', 'cli-default.js')], { cwd: P, stdio: toStderr });
  if (r.status !== 0) process.exit(r.status || 1);
  await buildModules();
}

const components = IMPORTS.map((n) => read(`src/components/${n}/${n}.css`)).join('');
const utilities = buildUtilities(P);
// Each file declares the system's cascade layers in one order (srp.tokens, srp.base, srp.components, srp.utilities),
// so page styles outside the layers win over them whatever loads first.
const banner = (what) => `/*! Serupa v${version} by Diki · ${what} · CHANGELOG.md */\n@layer srp.tokens, srp.base, srp.components, srp.utilities;\n`;
// Shipped without the source comments (the explained copy is src/), which are about 40% of components.css
// gzipped, and compacted: no spaces or line breaks around { } ; : , > (compact-css.mjs, about 5 KiB gzipped across
// components.css and utilities.css, 9 Nov 2026). Only whitespace goes, and each rule still ends its line, so devtools
// still reads well. The /*! banner lines stay.
// Each reduced-motion rule also answers an app's own setting, data-motion="reduce" (motion-attribute.mjs).
const bare = (css) => compactCss(withMotionAttribute(css.replace(/\/\*(?!!)[\s\S]*?\*\//g, '')));
fs.writeFileSync(path.join(D, 'components.css'), banner('components') + bare(components));
// 17.0.0 removed the palette-step, mask, gradient, filter and 3D families (tools/utilities/trimmed.mjs); this fails
// when a template edit brings one back.
assertTrimmed(utilities);
fs.writeFileSync(path.join(D, 'utilities.css'), banner('utilities') + bare(utilities));
fs.writeFileSync(path.join(D, 'bundle.css'), banner('utilities and components') + bare(components) + bare(utilities));
// base.css and theme.js say __VERSION__ in src/; the build writes package.json's version there, so a release changes
// the number in one place.
const stamp = (s) => s.replaceAll('__VERSION__', version);
fs.writeFileSync(path.join(D, 'base.css'), stamp(bare(read('src/styles/base.css'))));

// components.json: for each component, the names it exports, the srp-* classes its CSS uses and the components it
// needs (the ones it imports, and the ones whose classes it writes out). serupa-purge --components reads it to
// drop the styles of components a project never uses.
const cssOf = Object.fromEntries(IMPORTS.map((n) => [n, read(`src/components/${n}/${n}.css`)]));
const classesOf = Object.fromEntries(IMPORTS.map((n) => [n, [...new Set([...cssOf[n].replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(srp-[A-Za-z0-9_-]+)/g)].map((m) => m[1]))].sort()]));
// A component's code, with the shared drawings it renders from src/internal/*.tsx (Loader's ring in Button, GR311):
// the classes those write out are the component's too.
const ownTsx = (n) => fs.readdirSync(path.join(P, 'src', 'components', n)).filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f)).map((f) => read(`src/components/${n}/${f}`)).join('\n');
const drawn = (code) => [...new Set([...code.matchAll(/from ["']\.\.\/\.\.\/internal\/(\w+)["']/g)].map((m) => m[1]))].filter((m) => fs.existsSync(path.join(P, 'src', 'internal', m + '.tsx'))).map((m) => read(`src/internal/${m}.tsx`));
const tsxOf = (n) => { const own = ownTsx(n); return [own, ...drawn(own)].join('\n'); };
// Every component is in it, the ones with no CSS of their own too (FormattedDate): they have no classes, and the
// skill's index (tools/test/skill.mjs) and serupa-purge still find them.
const ALL = [...IMPORTS, ...componentFolders(P).filter((n) => !IMPORTS.includes(n))];
const manifest = {};
for (const n of ALL) {
  const code = tsxOf(n);
  // Its own exports only: a drawing it renders from src/internal/ (provider.tsx's SerupaProvider) isn't its export.
  const exports = [...new Set([...ownTsx(n).matchAll(/^export (?:const|function|class) (\w+)/gm)].map((m) => m[1]))].sort();
  // A part loaded when it's first shown, import("../Calendar/Calendar") (ADR-0027), is used as much as an import is: its styles must stay.
  const imported = [...code.matchAll(/(?:from |import\()["']\.\.\/(\w+)\//g)].map((m) => m[1]);
  // A class written out in the code ("srp-btn", or a "srp-btn--" prefix) belongs to the first component in the cascade
  // whose CSS has it: a component's own styles come before the ones that style it in context (index.css).
  const written = [...new Set([...code.matchAll(/srp-[a-z0-9_-]+/g)].map((m) => m[0]))];
  const owners = written.flatMap((w) => IMPORTS.filter((o) => classesOf[o].some((c) => c === w || (w.endsWith('-') && c.startsWith(w)))).slice(0, 1));
  manifest[n] = { exports, uses: [...new Set([...imported, ...owners])].filter((u) => u !== n && ALL.includes(u)).sort(), classes: classesOf[n] ?? [] };
}
// Utility classes the components put on elements themselves (the announcer's sr-only): serupa-purge keeps them
// whatever the sources use. Any word in a string in src/ that names a utility class counts, which keeps a few extra
// ("hidden" from type="hidden"), never too few. Blocks and patterns are left out: they're source an app copies, so the
// app's own files carry their classes, and counting them here kept every pattern's classes in every project's CSS.
const code = [];
const scan = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) { if (!(dir === path.join(P, 'src') && /^(blocks|patterns)$/.test(e.name))) scan(f); } else if (/\.tsx?$/.test(e.name) && !/\.(test|stories)\.tsx?$/.test(e.name)) code.push(fs.readFileSync(f, 'utf8')); } };
scan(path.join(P, 'src'));
// Component classes a utility rule names (the focus ring on a Card inside a fill, GR80) are not utilities.
const utilityNames = new Set([...utilities.matchAll(/\.((?:[A-Za-z0-9_-]|\\.)+)/g)].map((m) => m[1].replace(/\\(.)/g, '$1')).filter((n) => !n.startsWith('srp-')));
const runtimeUtilities = [...new Set(code.join('\n').match(/["'`][^"'`\n]*["'`]/g)?.flatMap((q) => q.slice(1, -1).split(/\s+/)) || [])].filter((w) => /^[a-z]/.test(w) && utilityNames.has(w)).sort();
fs.writeFileSync(path.join(D, 'components.json'), JSON.stringify({ version, runtimeUtilities, components: manifest }, null, 1) + '\n');
// The versions serupa-create pins in a new app: the ones this release was tested with, from devDependencies, which a
// release's package.json leaves out (tools/publish.mjs), so bin/serupa-create.mjs reads them here.
const devDependencies = JSON.parse(read('package.json')).devDependencies;
const STARTER = ['react', 'react-dom', 'vite', 'typescript', '@types/react', '@types/react-dom', '@types/node', 'eslint', 'typescript-eslint', '@typescript/typescript6', 'eslint-plugin-jsx-a11y-x', 'stylelint'];
fs.writeFileSync(path.join(D, 'starter.json'), JSON.stringify(Object.fromEntries(STARTER.map((n) => [n, devDependencies[n]])), null, 1) + '\n');
// theme.js runs in <head> before anything paints, so it ships minified (its notes stay in src/theme.js and the docs);
// the /*! … */ banner with the version stays.
fs.writeFileSync(path.join(D, 'theme.js'), transformSync(stamp(read('src/theme.js')), { minify: true, legalComments: 'inline', target: 'es2022', loader: 'js' }).code);
// What bin/serupa-docs.mjs answers from (every guide, the skill's topics, the token descriptions) and llms.txt, the
// summary a coding agent reads first: both from this release, so a lookup never names something it doesn't have.
fs.writeFileSync(path.join(D, 'docs.json'), JSON.stringify(docsData(P, version)) + '\n');
fs.writeFileSync(path.join(D, 'llms.txt'), llmsTxt(P, version));
// The patterns and blocks serupa-add writes into an app, their imports pointed at the package (tools/build/templates.mjs).
const made = templates(P);
fs.writeFileSync(path.join(D, 'templates.json'), JSON.stringify({ version, templates: made.templates }) + '\n');
// debug.js (204): the opt-in overlay that names each component on a page, its classes, state and overridden tokens.
// Its contrast guard (203) checks the pairs tools/test/foundation.mjs checks, written in at build.
fs.writeFileSync(path.join(D, 'debug.js'), stamp(read('src/debug.js')).replace('/*__PAIRS__*/[]', JSON.stringify(CONTRAST_PAIRS)));
// eslint.js (TF2): jsx-a11y skips a component it doesn't know, so a project's <Image src> with no alt or an
// <IconButton> with no name passes its lint. This teaches it what each component renders, from the same map our own
// lint uses (tools/lint/a11y-components.mjs), under both plugins' settings keys: eslint-plugin-jsx-a11y reads
// "jsx-a11y" and its maintained fork eslint-plugin-jsx-a11y-x reads "jsx-a11y-x". labelAttributes is for the rule
// control-has-associated-label: IconButton and TableSelectCell take their name as label.
const a11y = { components: a11yComponents(P), polymorphicPropName: 'as' };
const eslintConfig = { name: 'serupa-ds/jsx-a11y', settings: { 'jsx-a11y': a11y, 'jsx-a11y-x': a11y } };
fs.writeFileSync(path.join(D, 'eslint.js'), `// serupa-ds/eslint ${version}: an ESLint flat-config object that tells eslint-plugin-jsx-a11y what each Serupa
// component renders, so its rules check <Image>, <Link> and <IconButton> as they check img, a and button.
/** The props that name a control, for control-has-associated-label's labelAttributes. */
export const labelAttributes = ["label"];
export default ${JSON.stringify(eslintConfig, null, 1)};
`);
fs.writeFileSync(path.join(D, 'eslint.d.ts'), `/** What each Serupa component renders, under eslint-plugin-jsx-a11y's settings ("jsx-a11y") and its fork's ("jsx-a11y-x"). */
export interface SerupaA11ySettings {
  /** Each component's name and the element it renders: Image is "img", Link is "a". */
  components: Record<string, string>;
  /** The prop that changes the element a component renders. */
  polymorphicPropName: "as";
}
/** The props that name a control, for control-has-associated-label's labelAttributes. */
export declare const labelAttributes: string[];
/** An ESLint flat-config object: put it in your eslint.config.js array, after the jsx-a11y config. */
declare const config: { name: string; settings: { "jsx-a11y": SerupaA11ySettings; "jsx-a11y-x": SerupaA11ySettings } };
export default config;
`);
// stylelint.js: the Stylelint config for an app's own CSS (serupa-ds/stylelint), shipped as written.
fs.writeFileSync(path.join(D, 'stylelint.js'), stamp(read('src/stylelint.js')));
fs.copyFileSync(path.join(P, 'src', 'stylelint.d.ts'), path.join(D, 'stylelint.d.ts'));
// testing.js (184): the testers and forEachTheme() for an app's own tests (serupa-ds/testing), as written.
fs.writeFileSync(path.join(D, 'testing.js'), stamp(read('src/testing.js')));
fs.copyFileSync(path.join(P, 'src', 'testing.d.ts'), path.join(D, 'testing.d.ts'));
// Language packs (I7): serupa-ds/labels/<language> is dist/js/labels/<language>.js, one module per src/labels/ file,
// with these types beside it.
fs.mkdirSync(path.join(D, 'labels'), { recursive: true });
for (const f of fs.readdirSync(path.join(P, 'src', 'labels')).filter((x) => x.endsWith('.ts'))) {
  fs.writeFileSync(path.join(D, 'labels', f.replace(/\.ts$/, '.d.ts')), `import type { SerupaLabels } from "../index.js";\n/** Every built-in word, in this language: <SerupaProvider locale={locale} labels={labels}>. */\nexport declare const labels: SerupaLabels;\n/** The locale the words are written for. */\nexport declare const locale: string;\n`
    // The pseudo-locale also gives its two helpers, for an app's own words.
    + (f === 'pseudo.ts' ? `/** Pseudo text: accented, about 40% longer, between ⟦ ⟧, for an app's own words beside these labels. */\nexport declare function pseudo(text: string): string;\n/** A whole label set in the pseudo-locale, the text each function label is given left as it was. */\nexport declare function pseudoLabels<T extends object>(labels: T): T;\n` : ''));
}
// purge.js (D11): serupa-purge as a Vite and a PostCSS plugin (serupa-ds/purge), as written; it imports bin/serupa-purge.mjs.
fs.writeFileSync(path.join(D, 'purge.js'), stamp(read('src/purge.js')));
fs.copyFileSync(path.join(P, 'src', 'purge.d.ts'), path.join(D, 'purge.d.ts'));
// VS Code custom data: the utility classes and tokens, for editor autocomplete (tools/build/editor-data.mjs).
// Every brand's themes: tokens.css has blue, brands/all.css the rest (17.0.0).
const editor = editorData(utilities, read('tokens.css') + read('brands/all.css'), tokenDescriptions(JSON.parse(read('tokens.json'))));
fs.mkdirSync(path.join(D, 'vscode'), { recursive: true });
fs.writeFileSync(path.join(D, 'vscode', 'serupa.html-data.json'), JSON.stringify(editor.html) + '\n');
fs.writeFileSync(path.join(D, 'vscode', 'serupa.css-data.json'), JSON.stringify(editor.css) + '\n');
// Tokens for native apps (138): Swift, Kotlin and Android resources (tools/build/native-tokens.mjs).
for (const [f, body] of Object.entries(nativeFiles(path.join(P, 'design-tokens'), version))) {
  fs.mkdirSync(path.dirname(path.join(D, 'native', f)), { recursive: true });
  fs.writeFileSync(path.join(D, 'native', f), body);
}
// The email-safe kit (139): hex and px CSS for HTML email, a starting email per brand, and tokens.json.
fs.mkdirSync(path.join(D, 'email'), { recursive: true });
for (const [f, body] of Object.entries(emailFiles(path.join(P, 'design-tokens'), version))) fs.writeFileSync(path.join(D, 'email', f), body);

// React 19 ships no browser builds (React 18's umd/ folder), so they're built here, under the names and globals
// React 18's had. react-dom takes React from window.React, so both use the one copy.
fs.mkdirSync(path.join(D, 'lib'), { recursive: true });
/** @type {import('esbuild').Plugin} */
const windowReact = { name: 'window-react', setup(b) {
  b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'window-react' }));
  b.onLoad({ filter: /.*/, namespace: 'window-react' }, () => ({ contents: 'module.exports = window.React;', loader: 'js' }));
} };
const libs = [
  { file: 'react.production.min.js', contents: "window.React = require('react');", plugins: [] },
  { file: 'react-dom.production.min.js', contents: "window.ReactDOM = Object.assign({}, require('react-dom'), require('react-dom/client'));", plugins: [windowReact] },
];
for (const { file, contents, plugins } of libs) await build({
  stdin: { contents, resolveDir: P, loader: 'js' }, bundle: true, format: 'iife', platform: 'browser', target: 'es2022',
  minify: true, legalComments: 'inline', define: { 'process.env.NODE_ENV': '"production"' }, plugins, outfile: path.join(D, 'lib', file), logLevel: 'warning',
});
console.error(`Built dist/ (v${version})`);

// dist/js/: every source file as its own ES module (src/components/Button/Button.tsx → js/components/Button/Button.js),
// imports kept as imports. Bundled into one file, React Server Components would see one module: either all of it a
// client module, so buttonClass() and paginationRange() couldn't run on the server, or none of it, so no
// interactive component could be used there. Kept apart, each file carries its own "use client" (or none), and a
// project's bundler still drops the components it doesn't import.
async function buildModules() {
  const SRC = path.join(P, 'src');
  const entries = fs.readdirSync(SRC, { recursive: true }).map(String)
    .filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$|\.d\.ts$|^browser(-icons)?\.ts$|^theme-types\.ts$/.test(f))
    // Blocks and patterns are source for an app to copy, not part of the package: no export reaches them (GR164).
    .filter((f) => !/^(blocks|patterns)[\\/]/.test(f))
    .map((f) => path.join(SRC, f));
  /** @type {import('esbuild').Plugin} */
  const keepImports = { name: 'keep-imports', setup(b) {
    b.onResolve({ filter: /.*/ }, async (a) => {
      if (a.kind === 'entry-point' || a.pluginData === 'resolving') return undefined;
      if (!a.path.startsWith('.')) return { path: a.path, external: true };   // react, react-dom
      const r = await b.resolve(a.path, { kind: a.kind, resolveDir: a.resolveDir, pluginData: 'resolving' });
      if (r.errors.length) return { errors: r.errors };
      const rel = path.relative(path.dirname(a.importer), r.path).replace(/\.tsx?$/, '.js');
      return { path: rel.startsWith('.') ? rel : './' + rel, external: true };
    });
  } };
  /** @type {import('esbuild').Plugin} */
  const reactCompiler = { name: 'react-compiler', setup(b) {
    b.onLoad({ filter: /\.tsx$/ }, async (a) => {
      const code = fs.readFileSync(a.path, 'utf8');
      if (!compiles(a.path, code)) return undefined;
      const out = await compileReact(a.path, code);
      return { contents: out.code + '\n//# sourceMappingURL=data:application/json;base64,' + Buffer.from(JSON.stringify(out.map)).toString('base64'), loader: 'tsx' };
    });
  } };
  for (const f of fs.readdirSync(D)) if (/^(chunk|icons)-[A-Z0-9]+\.js(\.map)?$|^(index|icons|icons-outlined)\.js\.map$/.test(f) || f === 'js') fs.rmSync(path.join(D, f), { recursive: true });
  await build({
    entryPoints: entries, outdir: path.join(D, 'js'), outbase: SRC, bundle: true, plugins: [reactCompiler, keepImports],
    format: 'esm', target: 'es2022', platform: 'neutral', sourcemap: true, jsx: 'transform', logLevel: 'warning',
    define: { __VERSION__: JSON.stringify(version) },
  });
  // The generated icon table is data with nothing to step through, and its map was 3 MB of the package: none, for
  // icons.js and each of its parts (material/part/NN.js), nor for the outlined ones (outlined.js, material/outlined/NN.js).
  const parts = ['part', 'outlined'].flatMap((d) => { const dir = path.join(D, 'js', 'material', d); return fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => path.join(dir, f)); });
  for (const table of [path.join(D, 'js', 'material', 'icons.js'), path.join(D, 'js', 'material', 'outlined.js'), ...parts]) {
    fs.rmSync(table + '.map');
    fs.writeFileSync(table, fs.readFileSync(table, 'utf8').replace(/\/\/# sourceMappingURL=[\w.]+\.js\.map\n?$/, ''));
  }
  fs.writeFileSync(path.join(D, 'index.js'), 'export * from "./js/index.js";\n');
  fs.writeFileSync(path.join(D, 'icons.js'), 'export * from "./js/material/index.js";\n');
  fs.writeFileSync(path.join(D, 'icons-outlined.js'), 'export * from "./js/material/outlined.js";\n');
}
