// What the site's story page says about Serupa, read from its source so none of it is typed in: the design principles,
// from their page.
//   node tools/site/facts.mjs   prints them as JSON
import fs from 'node:fs';
import path from 'node:path';

/** @returns {{ principles: Array<{ name: string, line: string }> }} */
export function siteFacts(root) {
  const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
  // Each principle is a "## Name" and the paragraph under it.
  const principles = [...read('docs', 'foundations', 'DesignPrinciples.mdx').matchAll(/^## (.+)\n+([^\n<#-][^\n]*)/gm)].map((m) => ({ name: m[1].trim(), line: m[2].trim() }));
  return { principles };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  console.log(JSON.stringify(siteFacts(path.resolve(import.meta.dirname, '..', '..')), null, 2));
}
