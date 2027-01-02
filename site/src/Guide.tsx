// A component's guide (its README.md) as its page on the site: one order for every component. What it is and an example
// of it, when to use it, its examples, its parts, what to do and not to do, its keys, languages and props. guideText.ts
// picks the parts of the guide; the examples, the languages and the props table are drawn from the stories and the types.
import * as React from 'react';
import { AnatomyDiagram, parseAnatomy } from '../../docs/anatomy';
import { Heading } from '../../src/components/Heading/Heading';
import { Controls, Demo, Languages, Stories, leadOf, useDocs, type GuideProps } from './blocks';
import { functionsIn, pageOf, withoutClasses } from './guideText';

// The examples come before the first of these, and the languages before the props.
const AFTER_EXAMPLES = ['Anatomy', "Do and don't", 'Keyboard', 'Props'];

/** The numbered picture, and what each part is. The README names each part's class too, which finds it in the picture. */
function Parts({ text, Text, slugify }: { text: string } & Pick<GuideProps, 'Text' | 'slugify'>) {
  const anatomy = React.useMemo(() => parseAnatomy(text), [text]);
  const list = text.slice(Math.max(0, text.search(/^1\. /m)));
  return <>
    <Heading level={2} id="anatomy" className="site-h site-h2">Anatomy</Heading>
    <AnatomyDiagram {...anatomy} />
    <Text slugify={slugify}>{withoutClasses(list)}</Text>
  </>;
}

export function Guide({ source, Text, slugify }: GuideProps) {
  const { componentStories, docs } = useDocs();
  const { lead, sections } = React.useMemo(() => pageOf(source), [source]);
  const first = leadOf(componentStories());
  const examples = sections.find((s) => AFTER_EXAMPLES.includes(s.title))?.title;
  return <>
    {/* The other names are under the title (blocks.tsx Title), and each example has its own code: the page leaves out
        the ones the README opens with. */}
    <Text slugify={slugify}>{lead.replace(/^\*\*Also called:\*\* .*$/m, '').replace(/^```[\s\S]*?^```$/m, '')}</Text>
    {first?.description && first.exportName === 'Default' && <div className="site-lead-example"><Text slugify={slugify}>{first.description}</Text></div>}
    {first && <Demo entry={first} />}
    {sections.map(({ title, text }) => <React.Fragment key={title}>
      {title === examples && <Stories title="Examples" includePrimary={false} placed />}
      {title === 'Props' && <Languages />}
      {title === 'Props' && docs.length > 0
        ? <>
          <Heading level={2} id="props" className="site-h site-h2">Props</Heading>
          <Controls placed />
          <Text slugify={slugify}>{functionsIn(text)}</Text>
        </>
        : title === 'Anatomy' ? <Parts text={text} Text={Text} slugify={slugify} />
          : <Text slugify={slugify}>{`## ${title}\n${text}`}</Text>}
    </React.Fragment>)}
  </>;
}
