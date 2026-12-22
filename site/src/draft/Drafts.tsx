import * as React from 'react';
import { Avatar } from '../../../src/components/Avatar/Avatar';
import { Button } from '../../../src/components/Button/Button';
import { Calendar } from '../../../src/components/Calendar/Calendar';
import { Chart } from '../../../src/components/Chart/Chart';
import { Chat, ChatMessage } from '../../../src/components/Chat/Chat';
import { CopyButton } from '../../../src/components/CopyButton/CopyButton';
import { Heading } from '../../../src/components/Heading/Heading';
import { Icon } from '../../../src/components/Icon/Icon';
import { Link } from '../../../src/components/Link/Link';
import { Rating } from '../../../src/components/Rating/Rating';
import { SegmentedControl } from '../../../src/components/SegmentedControl/SegmentedControl';
import { Slider } from '../../../src/components/Slider/Slider';
import { Switch } from '../../../src/components/Switch/Switch';
import * as M from '../../../src/material';
import { Shell } from '../Shell';
import { href } from '../router';
import { BRANDS, brandName, useTheme } from '../theme';
import { Cloth, Dots } from './art';
import './draft.css';

const INSTALL = 'npm install @diki-stwn/serupa-ds';
const Install = () => <div className="d-install"><code>{INSTALL}</code><CopyButton value={INSTALL} iconOnly variant="ghost" size="md">Copy the install command</CopyButton></div>;
function Swatches({ className }: { className?: string }) {
  const { brand, theme, set } = useTheme(); const mode = theme.endsWith('-dark') ? 'dark' : 'light';
  return <div role="radiogroup" aria-label="Brand color" className={className}>{BRANDS.map((b) => <label key={b} data-brand={b} data-mode={mode} title={brandName(b)}>
    <input type="radio" name="d-brand" value={b} checked={b === brand} onChange={() => set({ brand: b })} aria-label={brandName(b)} /></label>)}</div>;
}
const Orders = (p: { h?: number; labels?: boolean }) => <Chart title="Orders" type="bar" height={p.h ?? 180} categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} series={[{ name: 'Orders', values: [42, 58, 51, 74, 88, 120, 96] }]} />;
const Cal = () => <Calendar defaultValue={new Date(2026, 11, 22)} defaultMonth={new Date(2026, 11, 22)} />;
function DarkSwitch() { const { theme, set } = useTheme(); const dark = theme.endsWith('-dark'); return <Switch checked={dark} onCheckedChange={(v: boolean) => set({ mode: v ? 'dark' : 'light' })} aria-label="Dark mode" />; }
const DOORS: Array<[string, string, string]> = [['Components', '/components', 'switch'], ['Patterns', '/patterns', 'window'], ['Foundations', '/foundations', 'type'], ['Guides', '/guides', 'check']];
const ICONS = [M.Favorite, M.ShoppingBag, M.CalendarMonth, M.Flight, M.PhotoCamera, M.MusicNote, M.LocalCafe, M.Pets, M.Map, M.Lock, M.Bolt, M.Headphones, M.Eco, M.Palette, M.RocketLaunch, M.Savings, M.Mail, M.Cloud, M.SportsSoccer, M.Cake];
function Mini({ story, w, h, title, className }: { story: string; w: number; h: number; title: string; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null); const [s, setS] = React.useState(0);
  React.useEffect(() => { const el = ref.current!; const m = () => setS(el.clientWidth / w); m(); const o = new ResizeObserver(m); o.observe(el); return () => o.disconnect(); }, [w]);
  return <div ref={ref} className={'d-mini ' + (className ?? '')} style={{ blockSize: s ? h * s : undefined }}>{s ? <iframe title={title} src={href('/frame/' + story)} style={{ inlineSize: w, blockSize: h, transform: `scale(${s})` }} /> : null}</div>;
}

/* ── A: bento ── */
export function DraftA() {
  return <Shell><div className="site-home da">
    <section className="t t-hero"><Heading level={1}>React components that match.</Heading><div className="t-hero__go" data-mode="light" data-brand={useTheme().brand}><Button href="/getting-started" size="lg" variant="secondary">Get started</Button></div>
      <Cloth n={24} className="t-hero__cloth" /></section>
    <section className="t t-color"><Heading level={2}>Pick a color</Heading><Swatches className="d-chips" /></section>
    <section className="t t-dark"><DarkSwitch /><Heading level={2}>Dark mode</Heading></section>
    <section className="t t-icons"><div aria-hidden="true">{ICONS.map((n) => <Icon key={n.name} icon={n} />)}</div><Heading level={2}>4,000 icons</Heading></section>
    <section className="t t-chart"><Mini story="patterns-dashboard--default" w={760} h={420} title="Dashboard, an example screen" /></section>
    <section className="t t-cal"><Cal /></section>
    <section className="t t-phone"><Mini story="patterns-booking--default" w={390} h={760} title="Booking, an example screen" /></section>
    <section className="t t-chat"><Chat aria-label="Example conversation"><ChatMessage author="Sari" avatar={<Avatar size="sm" name="Sari Wijaya" />}>Is the new page live?</ChatMessage><ChatMessage own>Yes, since this morning.</ChatMessage></Chat></section>
    <section className="t t-rate"><Rating aria-label="Rating" size="lg" defaultValue={4} /><Slider aria-label="Volume" defaultValue={64} /></section>
    <section className="t t-install"><Cloth n={18} order={['parang', 'kawung', 'bell', 'truntum', 'search', 'ceplok', 'weave', 'person', 'kawung', 'slider', 'parang', 'star']} /><Install /></section>
    {DOORS.map(([l, to, g]) => <a key={to} href={href(to)} className="t t-door"><Dots name={g} crop /><span>{l}</span></a>)}
  </div></Shell>;
}
/* ── B: the cloth ── */
export function DraftB() {
  const pairs: Array<[string, string, string, React.ReactNode]> = [
    ['Components', '/components', 'switch', <div key="s" className="db-big"><DarkSwitch /></div>],
    ['Patterns', '/patterns', 'window', <Mini key="c" className="db-phone" story="patterns-booking--default" w={390} h={600} title="Booking, an example screen" />],
    ['Foundations', '/foundations', 'type', <Swatches key="o" className="d-chips db-chips" />],
  ];
  return <Shell><div className="db">
    <header className="db-hero"><Cloth n={96} /><div className="db-plate"><Heading level={1}>Serupa means alike.</Heading><p>Every part is cut from the same cloth.</p><div className="flex flex-wrap gap-3"><Button href="/getting-started" size="lg">Get started</Button><Button href="/components" size="lg" variant="outline">See the components</Button></div></div></header>
    {pairs.map(([l, to, g, live]) => <section key={l} className="db-pair"><div className="db-pair__art"><Dots name={g} crop /></div><div className="db-pair__live">{live}<Heading level={2}><Link href={to}>{l}</Link></Heading></div></section>)}
    <section className="db-end"><Install /></section>
  </div></Shell>;
}
/* ── C: pick a color ── */
const SCREENS = [{ value: 'dashboard', label: 'Dashboard' }, { value: 'checkout', label: 'Checkout' }, { value: 'booking', label: 'Booking' }];
export function DraftC() {
  const [s, setS] = React.useState('dashboard'); const [phone, setPhone] = React.useState(false);
  React.useLayoutEffect(() => setPhone(window.innerWidth < 640), []);
  return <Shell><div className="dc">
    <header className="dc-head"><Heading level={1}>React components in your color.</Heading><Button href="/getting-started" size="lg">Get started</Button></header>
    <Swatches className="dc-strips" />
    <div className="dc-stage"><SegmentedControl aria-label="Screen" options={SCREENS} value={s} onValueChange={setS} />
      <Mini key={s + phone} className="dc-screen" story={`patterns-${s}--default`} w={phone ? 390 : 1280} h={phone ? 700 : 780} title={`${s}, an example screen`} /></div>
    <nav aria-label="Explore" className="dc-nav">{DOORS.map(([l, to, g]) => <a key={to} href={href(to)}><Dots name={g} crop /><span>{l}</span></a>)}</nav>
    <Install />
  </div></Shell>;
}
