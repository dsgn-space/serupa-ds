'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Navbar, NavbarLink } from '../../components/Navbar/Navbar';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Link } from '../../components/Link/Link';
import { IconTile } from '../../components/IconTile/IconTile';
import { PageSection } from '../../components/PageSection/PageSection';
import { Grid } from '../../components/Grid/Grid';
import { Stack } from '../../components/Stack/Stack';
import { Logo, type LogoProps } from '../../components/Logo/Logo';
import { Quote } from '../../components/Quote/Quote';
import { Avatar } from '../../components/Avatar/Avatar';
import { Pricing, type PricingPeriod, type PricingPlan } from '../../blocks/Pricing/Pricing';
import { Faq, type FaqGroup } from '../../blocks/Faq/Faq';
import { Footer, type FooterLinkGroup } from '../../blocks/Footer/Footer';
import { Bolt, Groups, Lock, Sync } from '../../material/icons';

/* Landing page: the page a product shows people who don't use it yet. A hero that says what it is and the one thing
   to do, what it does as named features, the plans, the questions people ask before buying, and the footer. For an
   app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: one h1 that says what the product does, and each section a region named by its h2, so a list of
     headings or landmarks reads as the page's outline.
   - 2.4.4, 3.2.4: the call to action says where it goes ("Start free trial"), and is the same words and the same
     place each time it appears, so it's known again.
   - 1.1.1: each feature's icon is decoration (its heading says it), so it isn't read out.
   - 2.4.1: a skip link first, into main; the header's links are a navigation landmark, as the footer's groups are.
   - 1.4.10, 1.4.4: one column on a phone, and nothing in a fixed height, so text at 200% or 320px wide still fits.
   Signing up and choosing a plan are the app's job: onStart and onChoose get them. */

export interface LandingFeature {
  id: string;
  /** What it does, short: "Works offline". */
  title: string;
  /** What that means for the person, in a sentence. */
  description: string;
  icon: React.ComponentProps<typeof IconTile>['icon'];
}

// The made-up brand's logo, drawn for light and dark backgrounds: swap in your own files.
const drawn = (w: number, body: string) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="32" viewBox="0 0 ${w} 32">${body}</svg>`);
const mark = (bg: string, fg: string) => `<rect width="32" height="32" rx="8" fill="${bg}"/><path d="M9 23 16 8l7 15h-4l-3-7-3 7z" fill="${fg}"/>`;
const word = (fill: string) => `<text x="42" y="23" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" fill="${fill}">Acme</text>`;
const acmeLogo = { src: drawn(104, mark('#1d4ed8', '#fff') + word('#0f172a')), darkSrc: drawn(104, mark('#60a5fa', '#0f172a') + word('#f8fafc')),
  markSrc: drawn(32, mark('#1d4ed8', '#fff')), markDarkSrc: drawn(32, mark('#60a5fa', '#0f172a')) };

export interface LandingQuote { id: string; text: string; author: string; source: string }

export interface LandingProps {
  /** The product's name, in the header and the footer. Default: "Acme". */
  product?: string | undefined;
  /** The product's logo in the header (a Logo's sources), its small mark on a phone. null shows the name as text.
      Default: Acme's. */
  logo?: Pick<LogoProps, 'src' | 'darkSrc' | 'markSrc' | 'markDarkSrc'> | null | undefined;
  /** The h1: what the product does for the person, in their words. */
  headline?: string | undefined;
  /** The line under it: who it's for and what changes. */
  lead?: string | undefined;
  /** The call to action, the same everywhere it appears. Default: "Start free trial". */
  action?: string | undefined;
  /** Under the call to action: what it costs to try. Default: "14 days free. No card needed." */
  actionNote?: string | undefined;
  features?: readonly LandingFeature[] | undefined;
  plans?: readonly PricingPlan[] | undefined;
  /** An ISO 4217 code for the plans' prices. Default: "USD". */
  currency?: string | undefined;
  questions?: readonly FaqGroup[] | undefined;
  /** What customers say, two or three: their words, name and role. An empty list leaves the section out. */
  quotes?: readonly LandingQuote[] | undefined;
  footer?: readonly FooterLinkGroup[] | undefined;
  /** The call to action was pressed (in the hero, the header or the last section). */
  onStart?: (() => void) | undefined;
  /** A plan's button was pressed. */
  onChoose?: ((planId: string, period: PricingPeriod) => void) | undefined;
}

const demoFeatures: LandingFeature[] = [
  { id: 'fast', title: 'Fast on any connection', description: 'Pages open in under a second, even on a slow phone network.', icon: Bolt },
  { id: 'offline', title: 'Works offline', description: 'Keep working on a plane. Changes sync when you’re back online.', icon: Sync },
  { id: 'team', title: 'Made for teams', description: 'Share a project with a link, and see who changed what.', icon: Groups },
  { id: 'private', title: 'Private by default', description: 'Your data is encrypted, and only your team can open it.', icon: Lock },
];
const demoPlans: PricingPlan[] = [
  { id: 'free', name: 'Free', description: 'For trying it on your own.', monthly: 0, yearly: 0, features: ['1 project', '2 people', 'Community help'] },
  { id: 'team', name: 'Team', description: 'For a team that ships every week.', monthly: 12, yearly: 120, features: ['Unlimited projects', 'Up to 20 people', 'Email help within a day'], recommended: true },
  { id: 'business', name: 'Business', description: 'For a company with rules to follow.', monthly: 30, yearly: 300, features: ['Everything in Team', 'Sign-in with your company account', 'An audit log'] },
];
const demoQuotes: LandingQuote[] = [
  { id: 'q1', text: 'We stopped asking “where is this at?” in meetings. The board answers it.', author: 'Dewi Lestari', source: 'Head of Product, Kopi Co' },
  { id: 'q2', text: 'Set up on a Monday, the whole team was in it by Wednesday. Nobody needed training.', author: 'Chen Wei', source: 'Engineering Manager, Orbit Labs' },
];

const demoQuestions: FaqGroup[] = [
  { id: 'landing-faq', questions: [
    { id: 'trial', question: 'What happens when the trial ends?', answer: 'You choose a plan, or stay on Free. Nothing is charged without you choosing, and nothing you made is deleted.' },
    { id: 'switch', question: 'Can I change plans later?', answer: 'Yes, at any time in Billing settings. Moving up takes effect at once; moving down at the end of the period you paid for.' },
    { id: 'data-export', question: 'Can I take my data with me?', answer: 'Yes. Export everything as CSV or JSON from Settings, on every plan, Free included.', keywords: 'export leave' },
  ] },
];
const demoFooter: FooterLinkGroup[] = [
  { title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }, { label: 'Changelog', href: '#changelog' }] },
  { title: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'Blog', href: '#blog' }, { label: 'Contact', href: '#contact' }] },
];

/** A product's landing page: header, hero, features, pricing, what customers say, questions, a last call to action and the footer. */
export function Landing({ product = 'Acme', logo = acmeLogo, headline = 'Plan the work, and see it get done', lead = 'One place for your team’s projects, from the first idea to the release. No setup, no training.',
  action = 'Start free trial', actionNote = '14 days free. No card needed.', features = demoFeatures, plans = demoPlans, currency = 'USD',
  questions = demoQuestions, quotes = demoQuotes, footer = demoFooter, onStart, onChoose }: LandingProps) {
  const start = <Button onClick={onStart}>{action}</Button>;
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <Navbar brand={<a href="#top" aria-label={logo ? product : undefined} className="text-base font-semibold text-fg no-underline">
        {logo ? <Logo {...logo} alt="" variant="auto" /> : product}
      </a>} actions={<>
        {/* Side by side on a phone the two push Start past the bar's edge: there, Sign in goes in the menu. */}
        <Button variant="ghost" href="#sign-in" className="hidden sm:inline-flex">Sign in</Button>
        {start}
      </>}>
        <NavbarLink href="#features">Features</NavbarLink>
        <NavbarLink href="#pricing">Pricing</NavbarLink>
        <NavbarLink href="#questions">Questions</NavbarLink>
        <NavbarLink href="#sign-in" className="sm:hidden">Sign in</NavbarLink>
      </Navbar>
      <main id="main" className="outline-none">
        <PageSection spacing="lg" size="md" align="center" gap={6} aria-labelledby="landing-title">
          <Heading level={1} size="4xl" id="landing-title" className="text-balance">{headline}</Heading>
          <p className="m-0 max-w-2xl text-lg text-fg-secondary">{lead}</p>
          <Stack gap={2} align="center">
            <Stack direction="row" wrap gap={3} justify="center">
              {start}
              <Button variant="outline" href="#features">See what it does</Button>
            </Stack>
            <p className="m-0 text-sm text-fg-secondary">{actionNote}</p>
          </Stack>
        </PageSection>

        <PageSection id="features" tone="muted" divider size="lg" aria-labelledby="landing-features" className="scroll-mt-16">
          <Heading level={2} size="2xl" id="landing-features">What it does</Heading>
          <Grid as="ul" columns={{ base: 1, sm: 2 }} gap={8}>
            {features.map((f) => (
              <li key={f.id}>
                <Stack direction="row" gap={4} align="start">
                  <IconTile icon={f.icon} tone="primary" />
                  <Stack gap={1}>
                    <Heading level={3} size="lg">{f.title}</Heading>
                    <p className="m-0 text-fg-secondary">{f.description}</p>
                  </Stack>
                </Stack>
              </li>
            ))}
          </Grid>
        </PageSection>

        <PageSection id="pricing" size="lg" aria-labelledby="landing-pricing" className="scroll-mt-16">
          <Stack gap={2}>
            <Heading level={2} size="2xl" id="landing-pricing">Pricing</Heading>
            <p className="m-0 text-fg-secondary">Every plan has every feature above. Pay for the people and projects you need.</p>
          </Stack>
          <Pricing plans={plans} currency={currency} headingLevel={3} onChoose={(id, period) => onChoose?.(id, period)} />
        </PageSection>

        {quotes.length ? (
          <PageSection tone="muted" divider size="lg" aria-labelledby="landing-quotes">
            <Heading level={2} size="2xl" id="landing-quotes">What teams say</Heading>
            <Grid columns={{ base: 1, md: 2 }} gap={8}>
              {quotes.map((q) => <Quote key={q.id} author={q.author} source={q.source} avatar={<Avatar name={q.author} alt="" />}>{q.text}</Quote>)}
            </Grid>
          </PageSection>
        ) : null}

        <PageSection as="div" id="questions" divider size="md" className="scroll-mt-16">
          <Faq groups={questions} headingLevel={2} searchable={false} labels={{ title: 'Questions' }}
            contact={<p className="m-0">Something else? <Link href="#contact">Write to us</Link> and a person answers within a day.</p>} />
        </PageSection>

        <PageSection tone="muted" divider size="md" align="center" gap={4} aria-labelledby="landing-last">
          <Heading level={2} size="2xl" id="landing-last">Try it with your team</Heading>
          {start}
          <p className="m-0 text-sm text-fg-secondary">{actionNote}</p>
        </PageSection>
      </main>
      <Footer groups={footer} legal={<p className="m-0">© 2026 {product}, Inc. <Link href="#terms">Terms</Link> · <Link href="#privacy">Privacy</Link></p>} />
    </div>
  );
}
