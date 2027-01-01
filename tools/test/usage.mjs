// The usage scanner (bin/serupa-usage.mjs, 34): which components a product renders, how often, in how many files and
// with which props; which it never uses; and the plain elements it writes where a component would do. Reads the
// component list from the build (dist/components.json), so it needs npm run build.
//   node tools/test/usage.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { usage } from '../../bin/serupa-usage.mjs';
import { PROJECT, done, report } from './lib.mjs';

const { components } = JSON.parse(fs.readFileSync(path.join(PROJECT, 'dist', 'components.json'), 'utf8'));
const files = [
  { file: 'src/App.tsx', code: `
import { Button, Card as Box, Navbar, NavbarLink } from '@diki-stwn/serupa-ds';
import type { ButtonProps } from '@diki-stwn/serupa-ds';
export const App = () => (
  <Box padding="none">
    <Navbar sticky brand={<a href="/">Acme</a>}><NavbarLink href="/" active>Home</NavbarLink></Navbar>
    <Button variant="ghost" onClick={() => count > 2 && go({ a: 1 })} disabled>Save</Button>
    <Button type="submit">Send</Button>
    <button className="raw">Old</button>
  </Box>
);` },
  { file: 'src/Other.jsx', code: `
import * as S from "@diki-stwn/serupa-ds";
export function Other() { return <><S.Button size="sm" /><S.Badge tone="success">New</S.Badge><img src="x.png" alt="" /></>; }` },
  { file: 'page.js', code: `
const { Button, Tooltip: Tip } = window.Serupa;
root.render(React.createElement(Button, null, 'Hi'));
const x = <Tip content="Saved" />;
if (a <button) {}` },
  { file: 'src/util.ts', code: 'export const less = (a: number, b: number) => a < b;' },
  { file: 'src/Fake.tsx', code: 'const Button = () => null; export const F = () => <Button size="lg" />;' },
];
const r = usage(files, components);
const by = (n) => r.exports.find((e) => e.name === n);
// Code without semicolons: an import before the package's isn't read as part of it.
const bare = usage([{ file: 'src/Bare.tsx', code: "import { useState } from 'react'\nimport { Button } from '@diki-stwn/serupa-ds'\nexport const B = () => <Button />\n" }], components);
// A quote inside a prop's braces, and comments in a tag or an import list.
const tricky = usage([{ file: 'src/T.tsx', code: "import { Button, // the main one\n  Card } from '@diki-stwn/serupa-ds';\nexport const T = () => <Card><Button onClick={() => log(\"}\")} variant=\"primary\" /><Button /* disabled */ size=\"sm\" /></Card>;\n" }], components);
const tb = tricky.exports.find((e) => e.name === 'Button');
// TypeScript's type arguments aren't tags: useRef<Alert | null>, Array<Tag> (hunt 4).
const generic = usage([{ file: 'src/G.tsx', code: "import { Alert, Tag } from '@diki-stwn/serupa-ds';\nconst r = useRef<Alert | null>(null);\nconst list: Array<Tag> = [];\nexport const G = () => <Alert tone=\"info\" />;\n" }], components);

// An apostrophe in a comment in the import list, and tags in a comment or a string (Gemini, 31 Dec).
const said = usage([{ file: 'src/Q.tsx', code: "import {\n  Button, // it's the button\n} from '@diki-stwn/serupa-ds';\n// <Button>commented</Button>\nconst s = \"<button>str</button>\";\nexport const Q = () => <Button>Real</Button>;\n" }], components);
const bin = path.join(PROJECT, 'bin', 'serupa-usage.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'serupa-usage-'));
fs.mkdirSync(path.join(tmp, 'src'));
fs.mkdirSync(path.join(tmp, 'node_modules', 'x'), { recursive: true });
fs.writeFileSync(path.join(tmp, 'src', 'App.tsx'), files[0].code);
fs.writeFileSync(path.join(tmp, 'node_modules', 'x', 'index.jsx'), files[1].code);
const text = spawnSync(process.execPath, [bin, 'src'], { cwd: tmp, encoding: 'utf8' });
const json = spawnSync(process.execPath, [bin, 'src', '--json'], { cwd: tmp, encoding: 'utf8' });
const twice = spawnSync(process.execPath, [bin, 'src', 'src/App.tsx', '--json'], { cwd: tmp, encoding: 'utf8' });
const none = spawnSync(process.execPath, [bin], { cwd: tmp, encoding: 'utf8' });
fs.rmSync(tmp, { recursive: true, force: true });
let parsed = null;
try { parsed = JSON.parse(json.stdout); } catch { /* reported below */ }

done(report('Usage scanner', [
  { name: 'counts named, renamed and namespace imports and window.Serupa, by the name each was exported as', ok: by('Button')?.uses === 3 && by('Button')?.files === 2 && by('Card')?.uses === 1 && by('Badge')?.uses === 1 && by('Tooltip')?.uses === 1, detail: JSON.stringify(r.exports) },
  { name: 'a quote inside braces ends nothing, a comment in a tag is no prop, and one in an import list hides no name', ok: JSON.stringify(tb?.props) === JSON.stringify({ onClick: 1, size: 1, variant: 1 }) && tricky.exports.find((e) => e.name === 'Card')?.uses === 1, detail: JSON.stringify(tricky.exports) },
  { name: 'a type argument (useRef<Alert | null>, Array<Tag>) is no tag', ok: JSON.stringify(generic.exports.map((e) => [e.name, e.uses])) === JSON.stringify([['Alert', 1]]), detail: JSON.stringify(generic.exports) },
  { name: 'code without semicolons: the package\'s import is read on its own, past the one before it', ok: bare.exports.find((e) => e.name === 'Button')?.uses === 1, detail: JSON.stringify(bare.exports) },
  { name: 'a sub-export (NavbarLink) is its own row and marks its component (Navbar) used', ok: by('NavbarLink')?.uses === 1 && !r.unused.includes('Navbar'), detail: JSON.stringify(r.unused) },
  { name: 'reads each prop once per tag, past braces and arrows inside a prop', ok: JSON.stringify(by('Button')?.props) === JSON.stringify({ disabled: 1, onClick: 1, size: 1, type: 1, variant: 1 }) && JSON.stringify(by('Navbar')?.props) === JSON.stringify({ brand: 1, sticky: 1 }), detail: JSON.stringify(by('Button')?.props) },
  { name: 'a type import, a local component of the same name, and a < comparison count for nothing', ok: r.importing === 3 && by('Button')?.uses === 3 },
  { name: 'plain elements that a component covers are counted, in JSX only', ok: JSON.stringify(r.native.map((n) => [n.element, n.uses, n.instead])) === JSON.stringify([['a', 1, 'Link'], ['button', 1, 'Button'], ['img', 1, 'Image']]), detail: JSON.stringify(r.native) },
  { name: 'every component not rendered is listed as unused', ok: r.unused.length === Object.keys(components).length - 5 && r.unused.includes('Dialog') && !r.unused.includes('Card'), detail: `${r.unused.length} unused` },
  { name: 'an apostrophe in a comment hides no import, and a tag in a comment or a string is no tag', ok: JSON.stringify(said.exports.map((e) => [e.name, e.uses])) === JSON.stringify([['Button', 1]]) && said.native.length === 0, detail: JSON.stringify([said.exports, said.native]) },
  { name: 'a file named twice, or in a folder also named, is read once', ok: (() => { try { const x = JSON.parse(twice.stdout); return x.files === 1 && x.importing === 1; } catch { return false; } })(), detail: twice.stdout.slice(0, 300) + twice.stderr },
  { name: 'the command reads a folder, skips node_modules, prints a table or JSON, and asks for a path', ok: text.status === 0 && /^1 source files, 1 of them use Serupa\./.test(text.stdout) && /Button\s+2\s+1\s+/.test(text.stdout) && parsed?.files === 1 && none.status === 2, detail: text.stdout + text.stderr + none.stderr },
]));
