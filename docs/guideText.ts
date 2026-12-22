// A component's guide (its README.md) as text: for a docs page, with links that work there, and for a coding agent.
// Storybook's Guide block (blocks.tsx) and the site's component page (site/src/ComponentPage.tsx) both use them.
import pkg from '../package.json';
import { componentDocs as docsId } from './generated/pages';

// Links between component guides (../Loader/README.md) become links to their Storybook pages, to the same section
// when they name one (#props).
export function relink(md: string): string {
  return md.replace(/\]\((?:\.\.\/)?(?:src\/components\/)?(\w+)\/README\.md(#[\w-]+)?\)/g, (_, name: string, hash?: string) => `](?path=/docs/${docsId[name] || `components-${name.toLowerCase()}`}--docs${hash ?? ''})`)
    .replace(/\]\(README\.md(#[\w-]+)?\)/g, (_, hash?: string) => `](?path=/docs/introduction--docs${hash ?? ''})`);
}

/** A component's guide as an agent reads it: a line saying what it is and where it comes from, then the README as it
 *  is, so an agent pasted it knows the import, the props and the accessibility rules without a link it can't open. */
export function forAgent(name: string, source: string): string {
  return `<!-- ${pkg.name} ${pkg.version}: the ${name} component's usage guide. Import it with: import { ${name} } from "${pkg.name}"; -->\n\n${source.trim()}\n`;
}
