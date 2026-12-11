// Works out every tint from the color it tints and writes it into the token source: --accent-subtle is --accent at 8%
// in light and 20% in dark, in every theme and with more contrast too. tokens/serupa.tokens.json's tint says where
// each one comes from ({ "of": "{color.accent}", "light": 8, "dark": 20 }), and source.mjs checks the two still
// agree. Run it after the tinted color or a strength changes, then npm run tokens.
//   node tools/tokens/tints.mjs
import fs from 'node:fs';
import { SOURCE, toSource, fromSource, tintValues } from './source.mjs';

const src = JSON.parse(fs.readFileSync(SOURCE, 'utf8'));
for (const [name, tok] of Object.entries(src.color)) {
  const tint = tok.$extensions?.['com.serupa']?.tint;
  if (!tint) continue;
  const { $value, ext } = tintValues(src, tint);
  tok.$value = $value;
  const own = tok.$extensions['com.serupa'];
  for (const k of ['themes', 'dark', 'contrastMore']) delete own[k];
  Object.assign(own, ext);
  // The keys in the source's usual order: the values first, then where they come from.
  const { tint: t, ...rest } = own;
  tok.$extensions['com.serupa'] = { ...rest, tint: t };
  console.log(`${name}: ${tint.of} at ${tint.light}% · ${tint.dark}%`);
}
const { problems } = fromSource(src);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
fs.writeFileSync(SOURCE, JSON.stringify(toSource(fromSource(src).tokens), null, 2) + '\n');
