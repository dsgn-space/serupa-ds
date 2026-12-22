// Throwaway: the four references in one page. You say what you're building, and the page shows it working.
import * as React from 'react';
import { Badge } from '../../../src/components/Badge/Badge';
import { Button } from '../../../src/components/Button/Button';
import { Card, CardBody, CardHeader } from '../../../src/components/Card/Card';
import { CodeBlock } from '../../../src/components/CodeBlock/CodeBlock';
import { Heading } from '../../../src/components/Heading/Heading';
import { Icon } from '../../../src/components/Icon/Icon';
import { IconButton } from '../../../src/components/IconButton/IconButton';
import { Progress } from '../../../src/components/Progress/Progress';
import { SearchInput } from '../../../src/components/SearchInput/SearchInput';
import { SegmentedControl } from '../../../src/components/SegmentedControl/SegmentedControl';
import { Slider } from '../../../src/components/Slider/Slider';
import { ArrowUpward } from '../../../src/material';
import { pages } from '../pages';
import { navigate, RouterLink } from '../router';
import { Shell } from '../Shell';
import { useTheme } from '../theme';
import { Cover, type CoverName } from './covers';
import { Install, Mini, Swatches } from './Drafts';
import { COVERS, Phone } from './Drafts2';
import { Valley } from './pixel';
import './draft2.css';
import './draft3.css';

interface Scene { name: string; to: string; story: string; art: CoverName; brand: string | null }
// Each has its own drawing and brand color. The first takes the page's.
const SCENES: Scene[] = [
  { name: 'Dashboard', to: '/patterns/dashboard', story: 'patterns-dashboard--default', art: 'folds', brand: null },
  { name: 'Checkout', to: '/patterns/checkout', story: 'patterns-checkout--prefilled', art: 'balls', brand: 'emerald' },
  { name: 'Booking', to: '/patterns/booking', story: 'patterns-booking--default', art: 'path', brand: 'orange' },
  { name: 'Messages', to: '/patterns/messages', story: 'patterns-messages--default', art: 'arches', brand: 'violet' },
];
const wideNow = () => window.matchMedia('(min-width: 64rem)').matches;
function useWide() { return React.useSyncExternalStore((fn) => { const m = window.matchMedia('(min-width: 64rem)'); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); }, wideNow, () => false); }
const useMode = () => (useTheme().theme.endsWith('-dark') ? 'dark' : 'light');

/** An example screen in a theme of its own, whatever the page's is. */
export function Screen({ story, w, h, title, brand, mode }: { story: string; w: number; h: number; title: string; brand: string; mode: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { const t = setInterval(() => { const d = ref.current?.querySelector('iframe')?.contentDocument?.documentElement; if (d && d.dataset.theme !== `${brand}-${mode}`) d.dataset.theme = `${brand}-${mode}`; }, 80); return () => clearInterval(t); }, [brand, mode]);
  return <div ref={ref}><Mini story={story} w={w} h={h} title={title} /></div>;
}

function Hero() {
  const { brand: own } = useTheme(), mode = useMode(), wide = useWide();
  const [scene, setScene] = React.useState(SCENES[0]!), [q, setQ] = React.useState(''), [typed, setTyped] = React.useState(false);
  const timer = React.useRef(0); React.useEffect(() => () => clearInterval(timer.current), []);
  const t = q.trim().toLowerCase(), brand = scene.brand ?? own;
  const rank = (p: (typeof pages)[number]) => { const n = p.name.toLowerCase(); return n === t ? 0 : n.startsWith(t) ? 1 : n.includes(t) ? 2 : p.also.some((a) => a.toLowerCase().includes(t)) ? 3 : 9; };
  const hits = t && typed ? pages.map((p) => [rank(p), p] as const).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).slice(0, 5).map(([, p]) => p) : [];
  const go = () => { if (!typed) navigate(scene.to); else if (hits[0]) navigate(hits[0].path); };
  // Picking a screen writes its name in the box, then brings it on.
  const pick = (s: Scene) => { clearInterval(timer.current); setTyped(false); if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setQ(s.name); setScene(s); return; } let i = 0; setQ(''); timer.current = window.setInterval(() => { i++; setQ(s.name.slice(0, i)); if (i >= s.name.length) { clearInterval(timer.current); setScene(s); } }, 38); };
  return <>
    <header className="dg-head"><Heading level={1}>What are you building?</Heading>
      <div className="dd-ask"><search className="dd-box"><SearchInput size="lg" aria-label="Find a component or a screen" placeholder="Find a component or a screen" value={q} onChange={(e) => { clearInterval(timer.current); setTyped(true); setQ(e.target.value); }} onSearch={go} /><IconButton icon={<Icon icon={ArrowUpward} />} label="Open it" variant="primary" size="lg" onClick={go} /></search>
        <div role="status" className="dd-hits">{t && typed ? hits.length ? <ul role="list">{hits.map((p) => <li key={p.path}><RouterLink href={p.path}><b>{p.name}</b><span>{p.group || p.section}</span></RouterLink></li>)}</ul> : <p>Nothing has that name. Try “table” or “login”.</p> : null}</div>
        <div className="dg-try" role="group" aria-label="Show a screen">{SCENES.map((s) => <Button key={s.name} variant={s === scene ? 'secondary' : 'ghost'} aria-pressed={s === scene} size={wide ? 'md' : 'sm'} onClick={() => pick(s)}>{s.name}</Button>)}</div></div></header>
    <section className="dg-stage" aria-label={scene.name} data-brand={brand} data-mode={mode}><div key={scene.name} className="dg-world"><Cover name={scene.art} px={4} brand={brand} /></div>
      <div key={scene.name + wide} className="dg-screen">{wide ? <Screen story={scene.story} w={1180} h={860} title={scene.name + ', an example screen'} brand={brand} mode={mode} /> : <Screen story={scene.story} w={390} h={720} title={scene.name + ', an example screen'} brand={brand} mode={mode} />}</div></section>
  </>;
}

/** One screen, half in daylight and half at night, in the valley. */
function DayNight() {
  const { brand } = useTheme();
  return <section className="dg-sky" aria-labelledby="dg-sky">
    {(['light', 'dark'] as const).map((m) => <div key={m} className="dg-half" data-mode={m} data-brand={brand}><Valley mode={m} /><Phone story="patterns-booking--default" mode={m} h={800} /></div>)}
    <h2 id="dg-sky"><span>Light.</span> <span>Dark.</span></h2>
    <div className="dg-paint"><Swatches className="de-dots" /></div>
  </section>;
}

const STATES = [{ value: 'success', label: 'On track' }, { value: 'warning', label: 'At risk' }, { value: 'danger', label: 'Late' }] as const;
/** Code and what it draws, side by side: turn the controls and both change. */
function Workbench() {
  const [tone, setTone] = React.useState<(typeof STATES)[number]['value']>('success'), [v, setV] = React.useState(68), mode = useMode(), label = STATES.find((s) => s.value === tone)!.label;
  const code = `<Card>
  <CardHeader
    title="Website refresh"
    action={
      <Badge tone="${tone}" dot>${label}</Badge>
    }
  />
  <CardBody>
    <Progress
      label="Tasks done"
      value={${v}}
      tone="${tone}"
      showValue
    />
  </CardBody>
</Card>`;
  return <section className="dg-work"><h2>Change it. Copy it.</h2>
    <div className="dg-bench"><div className="dg-code" data-mode="dark" data-brand="fuchsia"><CodeBlock language="tsx" title="Project.tsx" code={code} highlight={[5, 11, 12]} /></div>
      <div className="dg-out" data-brand="fuchsia" data-mode={mode}><Cover name="weave" px={4} brand="fuchsia" /><div className="dg-card"><Card><CardHeader headingLevel={3} title="Website refresh" action={<Badge tone={tone} dot>{label}</Badge>} /><CardBody><Progress label="Tasks done" value={v} tone={tone} showValue /></CardBody></Card>
        <div className="dg-knobs"><SegmentedControl aria-label="State" fullWidth value={tone} onValueChange={(x) => setTone(x as typeof tone)} options={[...STATES]} /><Slider aria-label="Tasks done" value={v} onValueChange={(x) => setV(Array.isArray(x) ? x[0]! : x as number)} /></div></div></div></div></section>;
}

export function DraftG() {
  const mode = useMode();
  return <Shell><div className="dg">
    <Hero />
    <DayNight />
    <Workbench />
    <nav aria-label="Explore" className="dg-doors"><div className="dd-row dd-row--4">{COVERS.map(([l, to, brand, art]) => <RouterLink key={to} href={to}><span className="dd-art" data-brand={brand} data-mode={mode}><Cover name={art} /></span><b>{l}</b></RouterLink>)}</div></nav>
    <section className="dg-end"><h2>Start building.</h2><Install /><Button href="/getting-started" size="lg">Get started</Button></section>
  </div></Shell>;
}
