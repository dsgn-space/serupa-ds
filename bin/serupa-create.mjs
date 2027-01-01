#!/usr/bin/env node
// Start a new app with Serupa set up (135): Vite, React and TypeScript, the stylesheets in order, theme.js first in
// <head> so the page never flashes the wrong theme, a skip link and main landmark, a theme switch, a small form,
// and serupaPurge() so `npm run build` ships only the classes and components the app uses. `npm run check` is the app's "done":
// the types, ESLint with jsx-a11y and serupa-ds/eslint (an <Image> with no alt), and Stylelint with
// serupa-ds/stylelint (a raw color, spacing or radius where a token belongs), so the app's coding agent can check
// its own work and fix until it passes. AGENTS.md (and CLAUDE.md, which imports it) sends that agent to the skill in
// node_modules/serupa-ds, which matches the installed release.
//
// usage:  npx --package=github:dsgn-space/serupa-ds#v<version> serupa-create <folder> [--brand <color>] [--template <page>]
//
// --template dashboard (or settings-form, sign-in, task-board, any pattern's name in any spelling) starts the app on
// that page instead of the small form: the pattern and the blocks it builds on go into src/serupa/ as source the app
// owns, as serupa-add writes them, and App.tsx renders it. --template with no name lists the pages.
//
// The folder must be new or empty. The app installs this same release of serupa-ds (its tag, as the README's install
// line does), and the React, Vite and TypeScript versions this release was tested with. --serupa <spec> installs
// another one instead (a tarball, a path), which the package's own tests use.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './lib/fileProblem.mjs';
import { CLAUDE, withSection } from './serupa-agents.mjs';
import { find, plan } from './serupa-add.mjs';

// The versions this release was tested with: dist/starter.json, which the build writes from the repository's
// devDependencies (a release's package.json leaves them out), so a dependency bump moves the starter app with it.
export const VERSIONS = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../dist/starter.json', import.meta.url)), 'utf8'));
const BRANDS = ['blue', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];

/**
 * The patterns an app can start on: whole pages whose component, named as the pattern, takes no prop it must be given
 * (each has demo data). A file of several pages, such as ErrorPages, isn't one.
 * @param {{ name: string, kind: string, summary: string, needs: string[], files: Record<string, string> }[]} list dist/templates.json's templates
 */
export function pages(list) {
  return list.filter((t) => {
    if (t.kind !== 'pattern') return false;
    const src = t.files[`${t.name}.tsx`] || '';
    if (!new RegExp(`^export function ${t.name}\\(`, 'm').test(src)) return false;
    const props = new RegExp(`^export interface ${t.name}Props[^{]*\\{([\\s\\S]*?)^\\}`, 'm').exec(src);
    return !props || !/^ {2}[A-Za-z_$][\w$]*:/m.test(props[1]);
  });
}

/** The list of pages --template takes, with what each is for. */
export function pageList(list) {
  return `Pages an app can start on (serupa-create <folder> --template <page>):\n${pages(list).map((t) => `  ${t.name}: ${t.summary}`).join('\n')}\n`;
}

/**
 * The app's files, by path.
 * @param {{ name: string, serupa: string, brand: string, template?: { name: string, files: Record<string, string> } }} o
 *   template: the pattern the app starts on, with its files and its blocks' (plan() in serupa-add.mjs)
 * @returns {Record<string, string>}
 */
export function files({ name, serupa, brand, template }) {
  const app = starter({ name, serupa, brand });
  if (!template) return app;
  const own = Object.fromEntries(Object.entries(template.files).map(([f, text]) => [`src/serupa/${f}`, text]));
  return {
    ...app,
    ...own,
    'src/App.tsx': `import { ${template.name} } from './serupa/${template.name}';

// The ${template.name} pattern, as source this app owns: src/serupa/ holds it and the blocks it builds on. It starts on
// demo data; pass your own through its props, or change the files. Its Storybook page shows each of its states.
export function App() {
  return <${template.name} />;
}
`,
  };
}

function starter({ name, serupa, brand }) {
  const title = name.replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  const json = (v) => JSON.stringify(v, null, 2) + '\n';
  return {
    'package.json': json({
      name,
      private: true,
      version: '0.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
        typecheck: 'tsc --noEmit',
        lint: 'eslint . && stylelint "src/**/*.css" --allow-empty-input',
        check: 'npm run typecheck && npm run lint',
      },
      dependencies: { react: VERSIONS.react, 'react-dom': VERSIONS['react-dom'], '@diki-stwn/serupa-ds': serupa },
      devDependencies: Object.fromEntries(Object.entries(VERSIONS).filter(([k]) => !k.startsWith('react')).sort(([a], [b]) => a.localeCompare(b))),
      // typescript-eslint asks for TypeScript 6 or older; eslint.config.js gives it TypeScript 6's API (see there).
      overrides: { 'typescript-eslint': { typescript: '$typescript' } },
    }),
    'eslint.config.js': `import { registerHooks } from 'node:module';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import serupa from '@diki-stwn/serupa-ds/eslint';

// TypeScript 7 (tsc, npm run typecheck) has no compiler API yet, so typescript-eslint reads TypeScript 6's, from
// @typescript/typescript6. Remove these lines, and that package, once typescript-eslint supports TypeScript 7.
registerHooks({
  resolve: (specifier, context, next) => next(/^typescript(\\/|$)/.test(specifier) ? specifier.replace('typescript', '@typescript/typescript6') : specifier, context),
});
const { default: tseslint } = await import('typescript-eslint');

// npm run lint: TypeScript's recommended rules, and jsx-a11y's on every component. serupa-ds/eslint tells jsx-a11y
// what each Serupa component renders, so an <Image> with no alt or an <IconButton> with no label fails like the
// plain element would.
export default [
  { ignores: ['dist'] },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.tsx'],
    plugins: { 'jsx-a11y-x': jsxA11y },
    rules: {
      ...jsxA11y.configs.recommended.rules,
      // role="list" on a list styled without bullets, on purpose: Safari's VoiceOver stops calling it a list otherwise.
      'jsx-a11y-x/no-redundant-roles': ['error', { ul: ['list'], ol: ['list'] }],
    },
  },
  serupa,
];
`,
    'stylelint.config.js': `// npm run lint: the app's own CSS uses Serupa's tokens, not a raw color, spacing or radius that ignores the theme.
// A line that needs a raw value takes /* stylelint-disable-next-line serupa/no-raw-color -- why */ above it.
export default { extends: ['@diki-stwn/serupa-ds/stylelint'] };
`,
    'index.html': `<!doctype html>
<html lang="en" data-brand="${brand}" data-mode="auto">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
`,
    'vite.config.ts': `import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { serupaPurge } from '@diki-stwn/serupa-ds/purge';

// theme.js has to run before the first paint, so it is a plain script first in <head>, not part of the bundle.
// This serves it in development and copies it into the build, from the installed serupa-ds.
const themeFile = fileURLToPath(import.meta.resolve('@diki-stwn/serupa-ds/theme.js'));
function serupaTheme(): Plugin {
  let base = '/';
  return {
    name: 'serupa-theme',
    configResolved(config) { base = config.base; },
    configureServer(server) {
      server.middlewares.use('/serupa-theme.js', (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript');
        res.end(fs.readFileSync(themeFile));
      });
    },
    transformIndexHtml: () => [{ tag: 'script', attrs: { src: \`\${base}serupa-theme.js\` }, injectTo: 'head-prepend' }],
    generateBundle() { this.emitFile({ type: 'asset', fileName: 'serupa-theme.js', source: fs.readFileSync(themeFile, 'utf8') }); },
  };
}

// serupaPurge() trims Serupa's stylesheets in \`vite build\` to the classes and components your code uses (a component
// counts once its name is in src/, as \`<Button\` or \`import { Button }\`); the dev server keeps them all.
export default defineConfig({
  plugins: [serupaTheme(), serupaPurge({ components: true })],
  build: {
    rollupOptions: {
      // The components' "use client" lines are for React Server Components; a browser bundle doesn't need them kept.
      onwarn(warning, warn) { if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning); },
    },
  },
});
`,
    'tsconfig.json': json({
      compilerOptions: {
        target: 'ES2022',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        isolatedModules: true,
        types: ['vite/client', 'node'],
      },
      include: ['src', 'vite.config.ts'],
    }),
    'src/main.tsx': `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@diki-stwn/serupa-ds/tokens.css';
${brand === 'blue' ? '' : `import '@diki-stwn/serupa-ds/brands/${brand}.css';\n`}import '@diki-stwn/serupa-ds/base.css';
import '@diki-stwn/serupa-ds/bundle.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
`,
    'src/App.tsx': `import { useEffect, useState } from 'react';
import { Button, Card, Container, Field, Heading, Input, SegmentedControl, SkipLink, Stack, Text, announce } from '@diki-stwn/serupa-ds';
import type { ThemeMode } from '@diki-stwn/serupa-ds';

// theme.js (first in <head>) follows the visitor's light or dark setting and remembers a choice made here.
function ThemeSwitch() {
  const [mode, setMode] = useState<ThemeMode>(() => window.Serupa?.theme?.get().mode ?? 'auto');
  useEffect(() => window.Serupa?.theme?.onChange((info) => setMode(info.mode)), []);
  return (
    <SegmentedControl
      aria-label="Theme"
      value={mode}
      onValueChange={(value) => window.Serupa?.theme?.set({ mode: value as ThemeMode })}
      options={[{ value: 'auto', label: 'Auto' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]}
    />
  );
}

export function App() {
  const [email, setEmail] = useState('');
  return (
    <>
      <SkipLink />
      <Container as="header" className="flex items-center justify-between gap-4 py-4">
        <Text as="span" weight="semibold">${title}</Text>
        <ThemeSwitch />
      </Container>
      <Container as="main" id="main" size="prose" className="py-8">
        <Stack gap={6}>
          <Heading level={1}>${title}</Heading>
          <Text>Edit src/App.tsx to start. The components and what each is for are in node_modules/@diki-stwn/serupa-ds/README.md.</Text>
          <Card>
            <form onSubmit={(e) => { e.preventDefault(); announce(\`Signed up \${email}\`); }}>
              <Stack gap={4}>
                <Field label="Email" required>
                  <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </Field>
                <Button type="submit" className="self-start">Sign up</Button>
              </Stack>
            </form>
          </Card>
        </Stack>
      </Container>
    </>
  );
}
`,
    // The app's coding agents read the skill from the installed release (serupa-agents adds the same to an existing app).
    'AGENTS.md': withSection('', title),
    'CLAUDE.md': CLAUDE,
    '.gitignore': 'node_modules\ndist\n',
    'README.md': `# ${title}

Made with \`serupa-create\`: React, Vite and TypeScript, with the Serupa design system set up.

- \`npm run dev\` starts it at http://localhost:5173
- \`npm run build\` builds it into \`dist/\`, with Serupa's CSS trimmed to the classes the app uses
- \`npm run typecheck\` checks the types
- \`npm run check\` checks the types, then lints: jsx-a11y on every component (an \`<Image>\` needs \`alt\`) and Serupa's tokens in your CSS (\`var(--fg-muted)\`, not \`#6b7280\`). Run it before you call a change done.

To update Serupa, change the tag of \`@diki-stwn/serupa-ds\` in \`package.json\`, run \`npm install\`, and read its CHANGELOG.md entries in between.
`,
  };
}

const templateList = () => JSON.parse(fs.readFileSync(fileURLToPath(new URL('../dist/templates.json', import.meta.url)), 'utf8')).templates;

function main(argv) {
  const USAGE = 'usage: serupa-create <folder> [--brand <color>] [--template <page>]';
  if (argv.includes('-h') || argv.includes('--help')) { console.log(USAGE); return 0; }
  // Read in order: each option takes the word after it, which can't be missing or another option.
  const NEEDS = { '--brand': 'a color', '--serupa': 'a version or a source', '--template': "a page's name" };
  const got = {}, rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a in NEEDS) {
      const v = argv[i + 1];
      if (v === undefined && a === '--template' && argv.length === 1) { process.stdout.write(pageList(templateList())); return 0; }   // the pages to start on
      if (v === undefined || v.startsWith('-')) { console.error(`serupa-create: ${a} needs ${NEEDS[a]}\n${USAGE}`); return 2; }
      got[a] = v; i++;
    } else if (a.startsWith('-')) { console.error(`serupa-create: unknown option ${a}\n${USAGE}`); return 2; }
    else rest.push(a);
  }
  const brand = got['--brand'] ?? 'blue';
  let serupa = got['--serupa'];
  let template;
  if (got['--template'] !== undefined) {
    const list = templateList(), asked = got['--template'];
    const page = find(pages(list), asked);
    if (!page) { console.error(`serupa-create: no page called "${asked}".\n\n${pageList(list)}`); return 2; }
    template = { name: page.name, files: plan(list, [page.name]).files };
  }
  const [dir, extra] = rest;
  if (!dir || extra !== undefined) { console.error(USAGE); return 2; }
  if (!BRANDS.includes(brand)) { console.error(`--brand is one of ${BRANDS.join(', ')}, not "${brand}"`); return 2; }
  const target = path.resolve(dir);
  if (fs.existsSync(target) && !fs.statSync(target).isDirectory()) { console.error(`serupa-create: ${dir} is a file, not a folder: pick a new folder.`); return 1; }
  if (fs.existsSync(target) && fs.readdirSync(target).length) { console.error(`${dir} isn't empty: pick a new folder.`); return 1; }
  const name = path.basename(target).toLowerCase().replace(/[^a-z0-9-._~]+/g, '-').replace(/^[-._]+/, '') || 'app';
  if (!serupa) {
    const pkg = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8'));
    const repo = pkg.repository.url.replace(/^git\+https:\/\/github\.com\//, '').replace(/\.git$/, '');
    serupa = `github:${repo}#v${pkg.version}`;
  }
  for (const [file, text] of Object.entries(files({ name, serupa, brand, template }))) {
    fs.mkdirSync(path.dirname(path.join(target, file)), { recursive: true });
    fs.writeFileSync(path.join(target, file), text);
  }
  console.log(`Made ${dir}${template ? `, starting on ${template.name} (src/serupa/)` : ''}. Next:\n\n  cd ${dir}\n  npm install\n  npm run dev\n`);
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await run('serupa-create', main, process.argv.slice(2));
