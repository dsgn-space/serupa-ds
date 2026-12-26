// The story page: why Serupa exists and how it is made (site/content/story.md, the one piece of the site written
// for it alone), then the principles, read from their page.
import * as React from 'react';
import story from '../content/story.md?raw';
import { Button } from '../../src/components/Button/Button';
import { Heading } from '../../src/components/Heading/Heading';
import { Principle, PRINCIPLES } from './principles';
import { Markdown } from './markdown';
import { Shell } from './Shell';

export function About() {
  React.useEffect(() => { document.title = 'The story · Serupa'; window.scrollTo(0, 0); }, []);
  return <Shell english>
    <article className="site-doc site-about">
      <header className="site-title">
        <p className="site-eyebrow">About</p>
        <Heading level={1} className="site-h1">The story behind Serupa</Heading>
        <p className="site-lead">A design system by Diki: one set of tokens, themes and accessible components that every project starts from.</p>
      </header>
      <Markdown>{story}</Markdown>

      <Heading level={2} id="principles" className="site-h site-h2">The principles</Heading>
      <p className="site-p">These principles guide how the components, the tokens and the docs are made. When two of them pull apart, accessibility comes first.</p>
      <ol className="site-principles site-principles--two" role="list">
        {PRINCIPLES.map((p, i) => <Principle key={p.name} name={p.name} line={p.line} n={i + 1} />)}
      </ol>
      <p className="site-more"><Button href="/foundations/design-principles" variant="outline" endIcon="arrow_forward">The design principles</Button></p>

      <Heading level={2} id="next" className="site-h site-h2">See it at work</Heading>
      <p className="site-p">The showcase puts the patterns on a phone, a tablet and a laptop, and the themes page shows one piece of product under every theme.</p>
      <p className="site-more flex flex-wrap gap-3"><Button href="/showcase" endIcon="arrow_forward">Open the showcase</Button><Button href="/themes" variant="outline">Compare the themes</Button></p>
    </article>
  </Shell>;
}
