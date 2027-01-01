// The about page: Diki's introduction, in their own words (change it only when Diki asks), then what Serupa has, the main
// design decisions and why, and the principles behind them. Its counts are read
// from the site's pages, so none is typed in.
import * as React from 'react';
import { PrinciplePicture } from '../../docs/illustrations';
import { Button } from '../../src/components/Button/Button';
import { Heading } from '../../src/components/Heading/Heading';
import { Link } from '../../src/components/Link/Link';
import { languages } from './language';
import { COUNT, pages } from './pages';
import { Shell } from './Shell';
import { BRANDS } from './theme';

const count = (section: string) => pages.filter((p) => p.section === section && p.stories).length;
const FACTS: Array<[number, string]> = [[COUNT, 'components'], [count('Patterns'), 'page patterns'], [count('Blocks'), 'blocks'], [BRANDS.length, 'brand colors'], [languages().length, 'languages']];

/** Each decision, why it was made, and where to see it. */
const DECISIONS: Array<{ name: string; why: string; href: string; see: string }> = [
  { name: 'Change the look with settings', why: 'Brand, light or dark, contrast, density and roundness are each one attribute on the page. Components read design tokens that follow them, so a new brand needs no component changes.', href: '/showcase', see: 'Try the settings in Showcase' },
  { name: 'Keep the brand the same in the dark', why: 'Dark themes often switch to a paler accent, and the product starts to look like two brands. Here a filled button keeps nearly the same color in both modes. Brand text on dark needs more contrast, so it has a lighter color of its own.', href: '/foundations/themes', see: 'How themes work' },
  { name: 'Make compact tighter, not cramped', why: 'Compact density tightens rows, cards and controls together through shared spacing tokens. The space between sections of a page stays, and controls stay at least 24px high.', href: '/foundations/control-sizes', see: 'Control sizes' },
  { name: 'Show every state', why: 'A pattern that loads data also shows its loading, empty, failed and offline states. A test fails when one is missing without a reason.', href: '/patterns', see: 'Browse the patterns' },
  { name: 'Give motion a job', why: 'Each animation takes its timing from a named role, such as entering or pressing, so related things move alike. For people who ask for less motion, only fades remain.', href: '/foundations/motion', see: 'How motion works' },
];

const PRINCIPLES: Array<[name: string, line: string]> = [
  ['Purpose', 'Everything on a screen serves what people came to do.'],
  ['Familiarity', 'Use patterns people know, and solve the same problem the same way everywhere.'],
  ['Inclusion', 'Work on any device, with any input, and for people with disabilities.'],
  ['Craft', 'Finish the details: alignment, timing, wording and every state.'],
];

export function About() {
  React.useEffect(() => { document.title = 'About · Serupa'; window.scrollTo(0, 0); }, []);
  return <Shell english>
    <article className="site-doc">
      <header className="site-title">
        <Heading level={1} className="site-h1">Hi, I’m Diki</Heading>
        <p className="site-p">I’m a senior product designer based in Indonesia. This is Serupa, a design system I make for my own projects.</p>
      </header>

      <Heading level={2} id="why" className="site-h site-h2">Why a design system, now</Heading>
      <p className="site-p">AI has made it easy to produce a screen. Keeping the tenth screen consistent with the first is still hard, because AI only knows what it’s been told.</p>
      <p className="site-p">So I started writing things down: which blue, how much space, what an error should say. Serupa is the result. It gives AI, and me, the same answers every time.</p>

      <Heading level={2} id="name" className="site-h site-h2">About the name</Heading>
      <p className="site-p">“Serupa” is Indonesian for “alike”. That’s all I wanted from it: things that look like they belong together.</p>
      <p className="site-p">I made the design decisions, and AI helped me build it. It’s still a work in progress, and I learn something from every component.</p>

      <Heading level={2} id="system" className="site-h site-h2">What’s in it</Heading>
      <ul className="site-facts" role="list">{FACTS.map(([n, what]) => <li key={what}><b>{n}</b> {what}</li>)}</ul>

      <Heading level={2} id="decisions" className="site-h site-h2">Design decisions</Heading>
      <ul className="site-decisions" role="list">{DECISIONS.map((d) => <li key={d.name}>
        <Heading level={3}>{d.name}</Heading>
        <p>{d.why}</p>
        <Link href={d.href}>{d.see}</Link>
      </li>)}</ul>

      <Heading level={2} id="principles" className="site-h site-h2">Principles</Heading>
      <ul className="site-principles" role="list">{PRINCIPLES.map(([name, line]) => <li key={name}>
        <PrinciplePicture name={name} />
        <Heading level={3}>{name}</Heading>
        <p>{line}</p>
      </li>)}</ul>

      <Heading level={2} id="accessibility" className="site-h site-h2">Accessibility</Heading>
      <p className="site-p">The target is WCAG 2.2 AA in every theme, and a check measures the components’ color pairs in each one. One exception is deliberate: in the bright brands, such as orange and sky, the white label on a filled button is under 4.5:1. <Link href="/accessibility-statement">Read the accessibility statement</Link></p>
      <p className="site-more"><Button href="/showcase" endIcon="arrow_forward">Open Showcase</Button></p>
    </article>
  </Shell>;
}
