// The code "Show code" gives on the docs site is code people paste, so it has to work as it stands: every example of every
// component, pattern and block is written out by tools/site/example-code.mjs, as the site does, and type-checked against
// src/ the way an app's own code would be. A piece that names something the story keeps to itself, forgets an import or
// passes a prop that isn't there fails here.
//   node tools/test/example-code.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECT, done, report } from './lib.mjs';
import { colorsOf, exampleCode } from '../site/example-code.mjs';

const R = [];
const t = (name, ok, detail) => R.push({ name, ok: !!ok, detail });

// Inside the project, so the pieces find React and its types; its name is in .gitignore.
const dir = path.join(PROJECT, '.example-code');
const at = (...p) => path.join(PROJECT, ...p);
const folders = (/** @type {string} */ g) => fs.readdirSync(at('src', g)).filter((n) => fs.existsSync(at('src', g, n, `${n}.stories.tsx`)));
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(path.join(dir, 'serupa'), { recursive: true });
let count = 0;
const failed = [], uncolored = [];
for (const group of ['components', 'patterns', 'blocks']) for (const name of folders(group)) {
  try {
    for (const [story, code] of Object.entries(await exampleCode(`src/${group}/${name}/${name}.stories.tsx`))) {
      count++;
      if (!colorsOf(code).length) uncolored.push(`${name}.${story}`);
      // A lone element is an expression: closed with a semicolon, it is a file of its own.
      fs.writeFileSync(path.join(dir, `${name}.${story}.tsx`), `${code}${code.includes('export ') ? '' : ';'}\nexport {};\n`);
    }
  } catch (e) { failed.push(`${name}: ${e instanceof Error ? e.message.slice(0, 300) : e}`); }
}
// A pattern's or a block's code is copied into the app as ./serupa/<Name>, which here is the one in src/.
for (const group of ['patterns', 'blocks']) for (const name of folders(group)) fs.writeFileSync(path.join(dir, 'serupa', `${name}.ts`), `export * from '../../src/${group}/${name}/${name}';\n`);
const pkg = '@diki-stwn/serupa-ds';
fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify({
  extends: '../tsconfig.json',
  compilerOptions: { noEmit: true, jsx: 'react-jsx', noUnusedLocals: false, noUnusedParameters: false, noImplicitAny: false, noImplicitReturns: false, noUncheckedIndexedAccess: false,
    paths: { [pkg]: ['../src/index.ts'], [`${pkg}/icons`]: ['../src/material/icons.ts'], [`${pkg}/icons/outlined`]: ['../src/material/outlined.ts'], [`${pkg}/labels/*`]: ['../src/labels/*.ts'] } },
  include: ['./*.tsx', '../src/**/*.d.ts'],
}));
const run = spawnSync(process.execPath, [at('node_modules', 'typescript', 'bin', 'tsc'), '-p', dir], { cwd: PROJECT, encoding: 'utf8', maxBuffer: 1 << 26 });
// src/ itself is checked by its own config (npm run typecheck), which is stricter in places and reads types this one doesn't.
const wrong = run.stdout.split('\n').filter((l) => l.startsWith('.example-code/'));
fs.rmSync(dir, { recursive: true, force: true });

t(`every example's code can be written out (${count})`, count > 0 && !failed.length, failed.join('\n'));
t('every example has colored code', !uncolored.length, uncolored.join(', '));
t('every example type-checks as an app\'s own code', run.status !== null && !run.stderr && !wrong.length, wrong.slice(0, 20).join('\n') || run.stderr);
done(report('Example code', R));
