import * as React from 'react';
import { Button } from '../../../src/components/Button/Button';
import { Heading } from '../../../src/components/Heading/Heading';
import { IconButton } from '../../../src/components/IconButton/IconButton';
import { Icon } from '../../../src/components/Icon/Icon';
import { SearchInput } from '../../../src/components/SearchInput/SearchInput';
import { Slider } from '../../../src/components/Slider/Slider';
import { Switch } from '../../../src/components/Switch/Switch';
import { ArrowUpward } from '../../../src/material';
import { pages } from '../pages';
import { href, navigate, RouterLink } from '../router';
import { InviteCard, ProjectCard, WaitingAlert } from '../Sample';
import { Shell } from '../Shell';
import { useTheme } from '../theme';
import { Install, Mini, Swatches } from './Drafts';
import { Cover, type CoverName } from './covers';
import { Pixels, Valley } from './pixel';
import './draft2.css';

/* ── 4: ask first ── */
// The names people reach for first, each a whole screen.
const TRY: Array<[string, string]> = [['Checkout', '/patterns/checkout'], ['Dashboard', '/patterns/dashboard'], ['Messages', '/patterns/messages'], ['Booking', '/patterns/booking']];
export const COVERS: Array<[string, string, string, CoverName, string]> = [['Components', '/components', 'violet', 'cubes', 'Buttons, forms, tables, charts'], ['Patterns', '/patterns', 'orange', 'arches', 'Whole screens, ready to copy'], ['Foundations', '/foundations', 'emerald', 'balls', 'Color, type, space, icons'], ['Guides', '/guides', 'rose', 'path', 'From install to release']];
const SCREENS: Array<[string, string, string, string]> = [['Checkout', '/patterns/checkout', 'patterns-checkout--details', 'sky'], ['Booking', '/patterns/booking', 'patterns-booking--default', 'amber'], ['Messages', '/patterns/messages', 'patterns-messages--default', 'fuchsia']];
function Ask() {
  const [q, setQ] = React.useState(''); const t = q.trim().toLowerCase();
  const rank = (p: (typeof pages)[number]) => { const n = p.name.toLowerCase(); return n === t ? 0 : n.startsWith(t) ? 1 : n.includes(t) ? 2 : p.also.some((a) => a.toLowerCase().includes(t)) ? 3 : 9; };
  const hits = t ? pages.map((p) => [rank(p), p] as const).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).slice(0, 5).map(([, p]) => p) : [];
  const go = () => { if (hits[0]) navigate(hits[0].path); };
  return <div className="dd-ask"><search className="dd-box"><SearchInput size="lg" aria-label="Find a component or a screen" placeholder="Find a component or a screen" value={q} onChange={(e) => setQ(e.target.value)} onSearch={go} /><IconButton icon={<Icon icon={ArrowUpward} />} label="Go" variant="primary" size="lg" onClick={go} /></search>
    <div role="status" className="dd-hits">{t ? hits.length ? <ul role="list">{hits.map((p) => <li key={p.path}><RouterLink href={p.path}><b>{p.name}</b><span>{p.group || p.section}</span></RouterLink></li>)}</ul> : <p>Nothing has that name. Try “table” or “login”.</p> : null}</div>
    {t ? null : <div className="dd-try">{TRY.map(([l, to]) => <Button key={to} href={to} variant="outline" size="md">{l}</Button>)}</div>}</div>;
}
export function DraftD() {
  const { theme } = useTheme(), mode = theme.endsWith('-dark') ? 'dark' : 'light';
  return <Shell><div className="dd">
    <header className="dd-head"><Heading level={1}>What are you building?</Heading><Ask /></header>
    <section className="dd-big" aria-label="Get started"><Cover name="folds" px={4} /><div className="dd-float"><Mini story="patterns-dashboard--default" w={1180} h={900} title="Dashboard, an example screen" /></div><div className="dd-float dd-float--phone"><Mini story="patterns-dashboard--default" w={390} h={640} title="Dashboard on a phone, an example screen" /></div></section>
    <div className="dd-cap"><h2>Serupa, a design system for React</h2><Button href="/getting-started" size="lg">Get started</Button></div>
    <nav aria-label="Explore" className="dd-row dd-row--4">{COVERS.map(([l, to, brand, art, line]) => <RouterLink key={to} href={to}><span className="dd-art" data-brand={brand} data-mode={mode}><Cover name={art} /></span><b>{l}</b><span>{line}</span></RouterLink>)}</nav>
    <section aria-labelledby="dd-screens"><div className="dd-title"><h2 id="dd-screens">Screens</h2><RouterLink href="/patterns">View all</RouterLink></div><div className="dd-row dd-row--3">{SCREENS.map(([l, to, story, brand]) => <div key={to} className="dd-screen"><div className="dd-art" data-brand={brand} data-mode={mode}><Mini story={story} w={390} h={680} title={l + ', an example screen'} /></div><RouterLink href={to}><b>{l}</b></RouterLink></div>)}</div></section>
    <div className="dd-end"><Install /></div>
  </div></Shell>;
}

/* ── 5: one idea a screen ── */
export function Phone({ story, mode, className, h = 780 }: { story: string; mode?: 'light' | 'dark'; className?: string; h?: number }) {
  const ref = React.useRef<HTMLDivElement>(null), { brand } = useTheme();
  // One half of the pair keeps its own mode, whatever the page's is.
  React.useEffect(() => { if (!mode) return; const want = `${brand}-${mode}`, t = setInterval(() => { const doc = ref.current?.querySelector('iframe')?.contentDocument?.documentElement; if (doc && doc.dataset.theme !== want) { doc.dataset.theme = want; doc.style.colorScheme = mode; } }, 80); return () => clearInterval(t); }, [mode, brand]);
  return <div ref={ref} className={'de-phone ' + (className ?? '')}><Mini story={story} w={390} h={h} title="An example screen" /></div>;
}
export function DraftE() {
  return <Shell><div className="de">
    <section className="de-hero"><Heading level={1}>Serupa</Heading><p>Components for React.</p><Button href="/getting-started" size="lg">Get started</Button><div className="de-stage"><Phone story="patterns-booking--default" /></div></section>
    <section className="de-duo" aria-labelledby="de-duo"><div data-mode="light" className="de-half"><Phone story="patterns-checkout--details" mode="light" /></div><div data-mode="dark" className="de-half"><Phone story="patterns-checkout--details" mode="dark" /></div><div className="de-duo__t"><h2 id="de-duo"><span>Light.</span> <span>Dark.</span></h2></div></section>
    <section className="de-color"><h2>Seventeen colors.</h2><Swatches className="de-dots" /><div className="de-wide"><Mini story="patterns-dashboard--default" w={1180} h={470} title="Dashboard, an example screen" /></div></section>
    <section className="de-touch"><h2>Made for thumbs.</h2><div className="de-big"><Switch defaultChecked aria-label="Sample" /></div><div className="de-slide"><Slider aria-label="Sample" size="lg" defaultValue={64} /></div></section>
    <section className="de-end"><h2>Start building.</h2><Install /><p><a href={href('/components')}>See every component</a></p></section>
  </div></Shell>;
}

/* ── 6: the valley ── */
const DOORS: Array<[string, string, string]> = [['Components', '/components', 'components'], ['Patterns', '/patterns', 'patterns'], ['Foundations', '/foundations', 'foundations'], ['Guides', '/guides', 'guides']];
export function DraftF() {
  return <Shell><div className="df">
    <header className="df-hero"><Valley /><div className="df-text"><Heading level={1}>Start your next app here.</Heading><div className="df-go"><Button href="/getting-started" size="lg">Get started</Button><Button href="/components" size="lg" variant="outline" className="df-solid">See the components</Button></div></div>
      <div className="df-cards"><div><ProjectCard headingLevel={2} /></div><div><InviteCard headingLevel={2} /></div><div><Swatchcard /><WaitingAlert /></div></div></header>
    <nav aria-label="Explore" className="df-doors">{DOORS.map(([l, to, a]) => <a key={to} href={href(to)}><Pixels name={a} /><span>{l}</span></a>)}</nav>
    <div className="df-end"><Install /></div>
  </div></Shell>;
}
function Swatchcard() { return <div className="df-pick"><h2>Repaint the valley</h2><Swatches className="d-chips" /></div>; }
