// A component's page on the site: what someone choosing or using it needs, in the order they need it. One sentence, the
// component live, when to use it and what to use instead (each shown as itself), the rules as pairs of live examples, the
// examples, the keys, the props. What the README says beyond that is for people going deeper, a link away, and for coding
// agents, a press away. tools/site/guide-parts.mjs picks the parts and sets how long each may be.
import * as React from 'react';
import { Card, CardHeader } from '../../src/components/Card/Card';
import { CopyButton } from '../../src/components/CopyButton/CopyButton';
import { Heading } from '../../src/components/Heading/Heading';
import { Icon } from '../../src/components/Icon/Icon';
import { Kbd } from '../../src/components/Kbd/Kbd';
import { Link } from '../../src/components/Link/Link';
import { DoDont, doDontAt, type DoDontPair } from '../../docs/doDont';
import { forAgent, relink } from '../../docs/guideText';
import { guideParts } from '../../tools/site/guide-parts.mjs';
import { PropsSection, Stories, Title } from './blocks';
import { Check } from './icons';
import { Preview } from './Index';
import { Markdown } from './markdown';
import { DRAWINGS, Nitik } from './nitik';
import { pages, type Page } from './pages';
import { TryIt } from './TryIt';

const REPO = 'https://github.com/dsgn-space/serupa-ds/blob/main';

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return <section aria-labelledby={id} className="site-part">
    <Heading level={2} id={id} className="site-h site-h2">{title}</Heading>
    {children}
  </section>;
}

/** What to use instead, as a card with that component drawn on it; a situation with no component to name is words alone. */
function Instead({ when, name, text }: { when: string; name: string | null; text: string }) {
  const page = name ? pages.find((p) => p.component === name) : undefined;
  if (!page) return <Card as="li" className="site-alt"><Markdown plain>{relink(text)}</Markdown></Card>;
  return <Card as="li" href={page.path} className="site-card site-alt">
    {page.stories && <Preview file={page.stories} />}
    <CardHeader headingLevel={3} title={page.name} description={when} />
  </Card>;
}

// "Shift + Tab" is one press of two keys; "Enter, Space" is either; "Enter in a form field" is words.
const KEY = /^(?:[A-Z][A-Za-z]{0,8}|Page (?:Up|Down)|[A-Z0-9/?↑↓←→])$/;
function Keys({ text }: { text: string }) {
  return <>{text.split(/,\s*/).map((one, i) => {
    const parts = one.split(/\s*\+\s*/);
    return <React.Fragment key={i}>{i > 0 && ' '}{parts.every((p) => KEY.test(p)) ? <Kbd keys={parts} /> : <span>{one}</span>}</React.Fragment>;
  })}</>;
}

export function ComponentPage({ page, source }: { page: Page; source: string }) {
  const name = page.component ?? page.name;
  const parts = React.useMemo(() => guideParts(source), [source]);
  const pairs = React.useMemo(() => doDontAt(source).find((p): p is DoDontPair[] => Array.isArray(p))?.map((p) => ({ do: { ...p.do, text: relink(p.do.text) }, dont: { ...p.dont, text: relink(p.dont.text) } })) ?? [], [source]);
  const drawing = DRAWINGS[name];
  return <>
    <div className="site-open">
      <Title lead={parts.lead} actions={<CopyButton value={() => forAgent(name, source)} variant="outline" size="sm">Copy for AI</CopyButton>} />
      {drawing && <Nitik rows={drawing} className="site-open__art" />}
    </div>
    <TryIt />

    <Section id="when-to-use" title="When to use">
      <ul className="site-checks" role="list">
        {parts.use.map((text) => <li key={text}><Icon icon={Check} className="site-checks__icon" /><Markdown plain>{relink(text)}</Markdown></li>)}
      </ul>
      {parts.instead.length > 0 && <>
        <Heading level={3} id="use-instead" className="site-h site-h3">Use something else for</Heading>
        <ul className="site-alts" role="list">{parts.instead.map((i) => <Instead key={i.text} {...i} />)}</ul>
      </>}
    </Section>

    {pairs.length > 0 && <Section id="do-and-dont" title="Do and don’t"><DoDont pairs={pairs} /></Section>}

    <Section id="examples" title="Examples">
      <div className="site-examples"><Stories includePrimary={false} /></div>
    </Section>

    {(parts.keys.length > 0 || parts.know.length > 0) && <Section id="good-to-know" title="Good to know">
      {parts.keys.length > 0 && <dl className="site-keys">
        {parts.keys.map((k) => <div key={k.keys}><dt><Keys text={k.keys} /></dt><dd><Markdown plain>{k.does}</Markdown></dd></div>)}
      </dl>}
      {parts.know.length > 0 && <Markdown>{relink(parts.know.map((k) => `- ${k}`).join('\n'))}</Markdown>}
    </Section>}

    <PropsSection title="Props" />

    {parts.tokens && <details className="site-fold">
      <summary>Component tokens</summary>
      <Markdown>{parts.tokens}</Markdown>
    </details>}
    <p className="site-deeper">Going deeper? <Link href={`${REPO}/src/components/${name}/README.md`} external>Read the full {name} reference</Link></p>
  </>;
}
