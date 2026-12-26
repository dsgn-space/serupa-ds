// A component's guide (its README.md) as its page on the site: one order for every component. What it is and an example
// of it, when to use it, its parts, how to use it, its examples, accessibility, languages, props and tokens. The guide's
// text says most of it; the examples, the languages and the props table are drawn from the stories and the types.
import * as React from 'react';
import { Heading } from '../../src/components/Heading/Heading';
import { Controls, Demo, Languages, Stories, useDocs, type GuideProps } from './blocks';

/** The guide's lead and its sections, by their "## " headings, code left alone. */
export function sectionsOf(source: string): { lead: string; sections: { title: string; text: string }[] } {
  const parts: { title: string; text: string }[] = [{ title: '', text: '' }];
  let code = false;
  for (const line of source.replace(/^# .*\n+/, '').split('\n')) {
    if (/^\s*```/.test(line)) code = !code;
    const title = !code && /^## (.+?)\s*$/.exec(line)?.[1];
    if (title) parts.push({ title, text: '' }); else parts.at(-1)!.text += line + '\n';
  }
  // The other names are under the title (blocks.tsx Title), and each example has its own code: the page leaves out the
  // ones the README opens with.
  const lead = parts[0]!.text.replace(/^\*\*Also called:\*\* .*$/m, '').replace(/^```[\s\S]*?^```$/m, '');
  return { lead, sections: parts.slice(1) };
}

/** The guide's own props table without the props the types' table has just listed: what's left is what only it says
 *  (where an id goes, a hook's options). */
export function withoutProps(text: string, known: ReadonlySet<string>): string {
  return text.replace(/^\|\s*Prop\s*\|.*\n\|[-\s|:]+\|\n(?:\|.*(?:\n|$))*/gm, (table) => {
    const [head = '', rule = '', ...rows] = table.trimEnd().split('\n');
    const kept = rows.filter((row) => { const names = [...(row.split('|')[1] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]!); return !names.length || !names.every((n) => known.has(n)); });
    return kept.length ? [head, rule, ...kept].join('\n') + '\n' : '';
  }).replace(/^###+ .*\n+(?=###? |$(?![\s\S]))/gm, '').replace(/\n{3,}/g, '\n\n');
}

export function Guide({ source, Text, slugify }: GuideProps) {
  const { componentStories, docs } = useDocs();
  const { lead, sections } = React.useMemo(() => sectionsOf(source), [source]);
  const known = React.useMemo(() => new Set(docs.flatMap((d) => d.props.map((p) => p.name))), [docs]);
  const first = componentStories()[0];
  return <>
    <div className="site-lead"><Text slugify={slugify}>{lead}</Text></div>
    {first && <Demo entry={first} />}
    {sections.map(({ title, text }) => <React.Fragment key={title}>
      {title === 'Accessibility' && <Stories title="Examples" includePrimary={false} placed />}
      {title === 'Props' && <Languages />}
      {title === 'Props' && docs.length > 0
        ? <>
          <Heading level={2} id="props" className="site-h site-h2">Props</Heading>
          <Controls placed />
          <Text slugify={slugify}>{withoutProps(text, known)}</Text>
        </>
        : <Text slugify={slugify}>{`## ${title}\n${text}`}</Text>}
    </React.Fragment>)}
  </>;
}
