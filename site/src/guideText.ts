// A component's guide (its README.md) as the site shows it: its page (Guide.tsx), and the same text as Markdown, which
// "Copy page" copies and /components/button.md serves (tools/site/host.mjs). The README itself, which ships in the
// package, says more: how to use it, all of its accessibility notes and its tokens.
const PACKAGE = '@diki-stwn/serupa-ds';

export interface Section { title: string; text: string }
/** The text under a heading, up to the next one at that level or above; code left alone. */
function split(source: string, level: number): Section[] {
  const parts: Section[] = [{ title: '', text: '' }];
  const heading = new RegExp(`^#{${level}} (.+?)\\s*$`);
  let code = false;
  for (const line of source.split('\n')) {
    if (/^\s*```/.test(line)) code = !code;
    const title = !code && heading.exec(line)?.[1];
    if (title) parts.push({ title, text: '' }); else parts.at(-1)!.text += line + '\n';
  }
  return parts;
}

/** What the page shows of a guide: its lead, then its sections. The keys are the only part of Accessibility on it, the
 *  pairs the only part of How to use, and the tokens are in the README. */
export function pageOf(source: string): { lead: string; sections: Section[] } {
  const [lead, ...all] = split(source.replace(/^# .*\n+/, ''), 2);
  const text = (title: string) => all.find((s) => s.title === title)?.text ?? '';
  const part = (under: string, title: string) => split(text(under), 3).find((s) => s.title === title)?.text ?? '';
  const keys = part('Accessibility', 'Keyboard');
  const sections = [
    ...['When to use', 'When not to use'].map((title) => ({ title, text: text(title) })),
    // The story its picture is drawn from is a note to whoever writes the guide (docs/anatomy.tsx reads it).
    { title: 'Anatomy', text: text('Anatomy') },
    { title: "Do and don't", text: part('How to use', "Do and don't") },
    { title: 'Keyboard', text: /^\s*\| Key \|/m.test(keys) ? keys : '' },
    { title: 'Props', text: text('Props') },
  ].filter((s) => s.text.trim());
  return { lead: lead!.text, sections };
}

/** An Anatomy section's list as people read it: a part's class, in brackets after its name or what it is, finds it in the
 *  picture and is for whoever styles it, so it stays in the guide and its Markdown. */
export const withoutClasses = (anatomy: string): string => anatomy.replace(/ \((?:`(?:\.srp-|\[data-)[^`]*`(?:, )?)+(?:the `\w+` story)?\)/g, '').replace(/ \(the `\w+` story\)/g, '');

/** The functions a guide's Props section documents beside the component, each under its own heading: a hook's or a
 *  call's arguments (useSteps(options), toast(options)), which the component's props don't list. */
export const functionsIn = (props: string): string => split(props, 3).filter((s) => /\(|^Helpers$/.test(s.title)).map((s) => `### ${s.title}\n${s.text}`).join('');

/** The tables of a Props section, each under its heading, without the notes between them. */
const tablesIn = (props: string): string => split(props, 3).filter((s) => !/\(|^Helpers$/.test(s.title))
  .map((s) => ({ title: s.title, table: s.text.split('\n').filter((l) => /^\|/.test(l)).join('\n') })).filter((s) => s.table)
  .map((s) => `${s.title ? `### ${s.title}\n\n` : ''}${s.table}\n`).join('\n');

/** name: the component. source: its README.md. site: where the site is ("https://serupa-ds.pages.dev"), or "" for
 *  addresses from its root. */
export function guideText(name: string, source: string, version: string, site: string): string {
  const { lead, sections } = pageOf(source);
  const page = [`# ${name}`, lead.trim(), ...sections.map(({ title, text }) => `## ${title}\n\n${(title === 'Props' ? `${tablesIn(text)}\n${functionsIn(text)}`
    : title === 'Anatomy' ? text.replace(/^Drawn from .*$/m, '') : text).trim()}`)].join('\n\n');
  const text = page
    .replace(/\]\(\.\.\/(\w+)\/README\.md(#[\w-]+)?\)/g, (_, to: string, hash = '') => `](${site}/components/${to.toLowerCase()}.md${hash})`)
    .replace(/\]\(\?path=\/docs\/([\w-]+)--docs(#[\w-]+)?\)/g, (_, id: string, hash = '') => `](${site}/?path=/docs/${id}--docs${hash})`)
    // The stories a rule or a part is drawn from have no address of their own in Markdown.
    .replace(/^(- \*\*(?:Do|Don't):\*\* .+?) \(`\w+`\)$/gm, '$1').replace(/\n{3,}/g, '\n\n');
  return `<!-- ${PACKAGE} ${version}: the ${name} component. Import it with: import { ${name} } from '${PACKAGE}'; The whole guide ships in the package: npx serupa-docs ${name} -->\n\n${text}\n`;
}
