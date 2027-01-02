'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Navbar, NavbarLink } from '../../components/Navbar/Navbar';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Link } from '../../components/Link/Link';
import { PageSection } from '../../components/PageSection/PageSection';
import { Grid } from '../../components/Grid/Grid';
import { AvatarGroup } from '../../components/AvatarGroup/AvatarGroup';
import { Badge } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { Icon } from '../../components/Icon/Icon';
import { Progress } from '../../components/Progress/Progress';
import { ANA, BUDI, CHEN, DEWI, HILLS, KOFI } from './landingPictures';
import { Brand } from '../../blocks/AppHeader/AppHeader';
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
  icon: React.ComponentProps<typeof Icon>['icon'];
}

export interface LandingQuote { id: string; text: string; author: string; source: string;
  /** Their photo; without one, their initials. */
  src?: string | undefined }

export interface LandingProps {
  /** The product's name, in the header and the footer. Default: "Acme". */
  product?: string | undefined;
  /** The product's logo in the header (a Logo's sources), its small mark on a phone. Without one, the mark and name
      AppHeader shows. */
  logo?: Pick<LogoProps, 'src' | 'darkSrc' | 'markSrc' | 'markDarkSrc'> | undefined;
  /** The h1: what the product does for the person, in their words. */
  headline?: string | undefined;
  /** The line under it: who it's for and what changes. */
  lead?: string | undefined;
  /** The call to action, the same everywhere it appears. Default: "Start free trial". */
  action?: string | undefined;
  /** Under the call to action: what it costs to try. Default: "14 days free. No card needed." */
  actionNote?: string | undefined;
  /** What the product does, each with an icon, a title and a sentence. */
  features?: readonly LandingFeature[] | undefined;
  /** The plans to choose from, each with its prices and what it includes. */
  plans?: readonly PricingPlan[] | undefined;
  /** An ISO 4217 code for the plans' prices. Default: "USD". */
  currency?: string | undefined;
  /** The questions people ask before they start, in groups. */
  questions?: readonly FaqGroup[] | undefined;
  /** What customers say, two or three: their words, name and role. An empty list leaves the section out. */
  quotes?: readonly LandingQuote[] | undefined;
  /** The site's links, at the foot of the page. */
  footer?: readonly FooterLinkGroup[] | undefined;
  /** The product, shown under the hero. null leaves it out. Default: a demo board built from the components. */
  preview?: React.ReactNode;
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
  { id: 'q1', text: 'We stopped asking “where is this at?” in meetings. The board answers it.', author: 'Dewi Lestari', src: DEWI, source: 'Head of Product, Kopi Co' },
  { id: 'q2', text: 'Set up on a Monday, the whole team was in it by Wednesday. Nobody needed training.', author: 'Chen Wei', src: CHEN, source: 'Engineering Manager, Orbit Labs' },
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

const PLACES = ['dashboard', 'inbox', 'folder', 'view_kanban', 'calendar_month', 'settings'] as const;
const NUMBERS = [{ label: 'Done this week', value: '24', note: '6 more than last week' }, { label: 'In progress', value: '9', note: '2 due today' }, { label: 'On time', value: '96%', note: 'Best month so far' }];
const COLUMNS = [
  { title: 'To do', tasks: [{ title: 'Write the release notes', tag: 'Content', tone: 'neutral', who: 'Dewi Lestari', src: DEWI }, { title: 'Test on a slow phone', tag: 'Quality', tone: 'info', who: 'Kofi Mensah', src: KOFI }] },
  { title: 'In progress', tasks: [{ title: 'New sign-up in three steps', tag: 'Design', tone: 'primary', who: 'Ana Lima', src: ANA, done: 70 }, { title: 'Faster search', tag: 'Build', tone: 'warning', who: 'Chen Wei', src: CHEN, done: 40 }] },
  { title: 'Done', tasks: [{ title: 'Move files to the new storage', tag: 'Build', tone: 'success', who: 'Budi Santoso', src: BUDI }, { title: 'Five customer calls', tag: 'Research', tone: 'success', who: 'Ana Lima', src: ANA }] },
] as const;
const PREVIEW = 'A project board in the product: tasks to do, in progress and done, each with its owner';

/** The product itself under the hero, built from the components rather than a screenshot, so it follows the theme. It's
    one picture to a screen reader, and nothing in it takes focus. */
function ProductPreview() {
  return (
    <div role="img" aria-label={PREVIEW} className="w-full overflow-hidden rounded-lg border border-separator bg-bg-sunken text-start shadow-lg">
      <div inert className="flex">
        <div className="hidden flex-col items-center gap-3 border-e border-separator bg-bg-raised p-3 sm:flex">
          <span className="mb-2 text-base font-semibold"><Brand product="" /></span>
          {PLACES.map((p, i) => <span key={p} className={i === 3 ? 'flex rounded-md bg-accent-subtle p-2 text-fg' : 'flex p-2 text-fg-secondary'}><Icon name={p} /></span>)}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-lg font-semibold">Website redesign</span>
            <AvatarGroup size="sm" max={4}>{[['Ana Lima', ANA], ['Budi Santoso', BUDI], ['Chen Wei', CHEN], ['Dewi Lestari', DEWI]].map(([who, src]) => <Avatar key={who} name={who} src={src} />)}</AvatarGroup>
          </div>
          <div className="hidden gap-4 sm:grid sm:grid-cols-3">
            {NUMBERS.map((x) => <div key={x.label} className="flex flex-col rounded-lg border border-separator bg-bg-raised p-4"><span className="text-sm text-fg-secondary">{x.label}</span><span className="text-2xl font-semibold tabular-nums">{x.value}</span><span className="text-sm text-fg-secondary">{x.note}</span></div>)}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {COLUMNS.map((c, i) => (
              <div key={c.title} className={i === 1 ? 'flex flex-col gap-3' : 'hidden flex-col gap-3 sm:flex'}>
                <span className="text-sm font-semibold">{c.title}</span>
                {c.tasks.map((t) => (
                  <div key={t.title} className="flex flex-col gap-3 rounded-lg border border-separator bg-bg-raised p-3 text-sm">
                    <span className="font-medium">{t.title}</span>
                    {'done' in t ? <Progress size="sm" value={t.done} /> : null}
                    <span className="flex items-center justify-between gap-2"><Badge tone={t.tone}>{t.tag}</Badge><Avatar size="xs" name={t.who} src={t.src} /></span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A product's landing page: header, hero, features, pricing, what customers say, questions, a last call to action and the footer. */
export function Landing({ product = 'Acme', logo, headline = 'Plan the work, and see it get done', lead = 'One place for your team’s projects, from the first idea to the release. No setup, no training.',
  action = 'Start free trial', actionNote = '14 days free. No card needed.', features = demoFeatures, plans = demoPlans, currency = 'USD',
  questions = demoQuestions, quotes = demoQuotes, footer = demoFooter, preview = <ProductPreview />, onStart, onChoose }: LandingProps) {
  const start = <Button onClick={onStart}>{action}</Button>;
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <Navbar size="lg" brand={<a href="#top" aria-label={logo ? product : undefined} className="flex min-w-0 text-base font-semibold text-fg no-underline">
        {logo ? <Logo {...logo} alt="" variant="auto" /> : <Brand product={product} />}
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
        <PageSection spacing="lg" size="lg" align="center" gap={6} aria-labelledby="landing-title">
          <Heading level={1} size="4xl" id="landing-title" className="max-w-3xl text-balance">{headline}</Heading>
          <p className="m-0 max-w-2xl text-lg text-fg-secondary">{lead}</p>
          <Stack gap={2} align="center">
            <Stack direction="row" wrap gap={3} justify="center">
              {start}
              <Button variant="outline" href="#features">See what it does</Button>
            </Stack>
            <p className="m-0 text-sm text-fg-secondary">{actionNote}</p>
          </Stack>
          {preview}
        </PageSection>

        <PageSection id="features" tone="muted" divider size="lg" aria-labelledby="landing-features" className="scroll-mt-16">
          <Heading level={2} size="2xl" id="landing-features">What it does</Heading>
          <Grid as="ul" columns={{ base: 1, sm: 2 }} gap={6}>
            {features.map((f) => (
              <li key={f.id} className="flex flex-col gap-3">
                <Icon icon={f.icon} className="text-fg-secondary" />
                <Stack gap={1}>
                  <Heading level={3} size="lg">{f.title}</Heading>
                  <p className="m-0 text-fg-secondary">{f.description}</p>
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
            <Grid columns={{ base: 1, md: 2 }} gap={6}>
              {quotes.map((q) => <Card key={q.id} padding="lg"><Quote author={q.author} source={q.source} avatar={<Avatar name={q.author} src={q.src} alt="" />}>{q.text}</Quote></Card>)}
            </Grid>
          </PageSection>
        ) : null}

        <PageSection as="div" id="questions" divider size="md" className="scroll-mt-16">
          <Faq groups={questions} headingLevel={2} searchable={false} labels={{ title: 'Questions' }}
            contact={<p className="m-0">Something else? <Link href="#contact">Write to us</Link> and a person answers within a day.</p>} />
        </PageSection>

        <PageSection tone="muted" divider size="lg" aria-labelledby="landing-last">
          <Card padding="none" className="grid overflow-hidden md:grid-cols-2">
            <div className="flex flex-col items-start justify-center gap-4 p-6 sm:p-10">
              <Heading level={2} size="2xl" id="landing-last">Try it with your team</Heading>
              <p className="m-0 text-fg-secondary">Bring one project and two people. You’ll know by Friday.</p>
              {start}
              <p className="m-0 text-sm text-fg-secondary">{actionNote}</p>
            </div>
            <img src={HILLS} alt="" className="order-first block h-40 w-full object-cover md:order-none md:h-full" />
          </Card>
        </PageSection>
      </main>
      <Footer groups={footer} legal={<p className="m-0">© 2026 {product}, Inc. <Link href="#terms">Terms</Link> · <Link href="#privacy">Privacy</Link></p>} />
    </div>
  );
}
