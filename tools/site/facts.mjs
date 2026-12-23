// What the site's story page says about Serupa, read from the sources so none of it is typed in: the design principles
// from their page and the decisions from docs/adr/.
//   node tools/site/facts.mjs   prints them as JSON
import fs from 'node:fs';
import path from 'node:path';

/** @returns {{ principles: Array<{ name: string, line: string }>, decisions: Array<{ id: string, title: string, replacedBy: string | null }> }} */
export function siteFacts(root) {
  const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
  // Each principle is a "## Name" and the sentence under it.
  const principles = [...read('docs', 'foundations', 'DesignPrinciples.mdx').matchAll(/^## (.+)\n+([^\n<#-][^\n]*)/gm)].map((m) => ({ name: m[1].trim(), line: m[2].trim() }));
  const decisions = fs.readdirSync(path.join(root, 'docs', 'adr')).filter((f) => /^\d{4}-.*\.md$/.test(f)).sort().map((f) => {
    const adr = read('docs', 'adr', f);
    const title = /^# (?:ADR-\d+:\s*)?(.+)$/m.exec(adr)?.[1]?.trim() ?? f;
    // A decision a later one replaced stays on record, said as such: "**Status:** Superseded by [ADR-0011](…)".
    const replacedBy = /^\*\*Status:\*\*\s*Superseded by \[?ADR-(\d{4})/m.exec(adr)?.[1] ?? null;
    return { id: f.slice(0, 4), title, replacedBy };
  });
  return { principles, decisions };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  console.log(JSON.stringify(siteFacts(path.resolve(import.meta.dirname, '..', '..')), null, 2));
}
