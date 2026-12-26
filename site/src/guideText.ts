// A component's guide as text for someone, or something, outside the site: "Copy page" copies it and
// /components/button.md serves it (tools/site/host.mjs). Its links to other guides go to their pages' own Markdown.
const PACKAGE = '@diki-stwn/serupa-ds';

/** name: the component. source: its README.md. site: where the site is ("https://serupa-ds.pages.dev"), or "" for
 *  addresses from its root. */
export function guideText(name: string, source: string, version: string, site: string): string {
  const text = source.trim()
    .replace(/\]\(\.\.\/(\w+)\/README\.md(#[\w-]+)?\)/g, (_, to: string, hash = '') => `](${site}/components/${to.toLowerCase()}.md${hash})`)
    .replace(/\]\(\?path=\/docs\/([\w-]+)--docs(#[\w-]+)?\)/g, (_, id: string, hash = '') => `](${site}/?path=/docs/${id}--docs${hash})`);
  return `<!-- ${PACKAGE} ${version}: the ${name} component's usage guide. Import it with: import { ${name} } from '${PACKAGE}'; -->\n\n${text}\n`;
}
