// Throwaway: Diki's own brief. A bento of boxes that each change the whole page: color, language, light and dark, icons,
// roundness, density and contrast; then a showcase, and the doors to foundations, components and patterns.
import * as React from 'react';
import { Button } from '../../../src/components/Button/Button';
import { Calendar } from '../../../src/components/Calendar/Calendar';
import { Checkbox } from '../../../src/components/Checkbox/Checkbox';
import { Heading } from '../../../src/components/Heading/Heading';
import { Icon } from '../../../src/components/Icon/Icon';
import { Radio, RadioGroup } from '../../../src/components/Radio/Radio';
import { SegmentedControl } from '../../../src/components/SegmentedControl/SegmentedControl';
import { Select } from '../../../src/components/Select/Select';
import { Slider } from '../../../src/components/Slider/Slider';
import { Switch } from '../../../src/components/Switch/Switch';
import { ToggleButton } from '../../../src/components/ToggleButton/ToggleButton';
import { ToggleGroup } from '../../../src/components/ToggleGroup/ToggleGroup';
import { SerupaProvider } from '../../../src/internal/provider';
import * as F from '../../../src/material';
import * as O from '../../../src/material/outlined';
import { langProps, languageName, languages, ownName, pageLanguage, pickLanguage } from '../language';
import { pages } from '../pages';
import { RouterLink } from '../router';
import { DEVICES, Screen } from '../Screen';
import { Shell } from '../Shell';
import { loadStories } from '../stories';
import { BRANDS, useTheme } from '../theme';
import { pathIn, siteLanguage, siteLanguages } from '../words';
import { Swatches } from './Drafts';
import { Flag } from './flags';
import { Pixels } from './pixel';
import { SCENES } from './scenes';
import { Squares } from './squares';
import { OutlinedIcons } from './outlined';
import { fill, WORDS, type Words } from './words';
import { DAY, NIGHT, ZZZ } from './windows';
import './draft6.css';

const NAMES = ['Favorite', 'ShoppingBag', 'Home', 'LocalCafe', 'Mail', 'Bolt'] as const;
const SCREENS = pages.filter((p) => p.section === 'Patterns' && p.stories).sort((a, b) => a.name.localeCompare(b.name, 'en'));
const PARTS = pages.filter((p) => p.section === 'Components' && p.component).length;
/** A drawing in a brand color of its own. */
function Drawn({ name, brand, className }: { name: string; brand: string; className?: string }) { return <span className={'di-drawn ' + (className ?? '')} data-brand={brand} data-mode={useTheme().theme.endsWith('-dark') ? 'dark' : 'light'}><Pixels from={SCENES} name={name} /></span>; }
/** Whether the drawing is in view: it moves for a few seconds then, and again under the pointer. */
function useSeen() {
  const ref = React.useRef<HTMLDivElement>(null), [seen, setSeen] = React.useState(false);
  React.useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.8 }); o.observe(ref.current!); return () => o.disconnect(); }, []);
  return { ref, 'data-seen': seen || undefined };
}
/** The chameleon waves hello. */
function Hello({ brand, children }: { brand: string; children: React.ReactNode }) {
  return <div {...useSeen()} className="dj-hello">{children}{['wave', 'waveIn', 'waveOut'].map((n) => <Drawn key={n} name={n} brand={brand} />)}</div>;
}
/** The window: a plant by day, and at night the lamp is on and the chameleon sleeps on the sill. */
function Sill({ night, brand }: { night: boolean; brand: string }) {
  return <div {...useSeen()} className="dj-sill" dir="ltr" aria-hidden="true"><img src={night ? NIGHT : DAY} alt="" />{night && <><Drawn name="asleep" brand={brand} /><i style={{ backgroundImage: `url(${ZZZ})` }} /></>}</div>;
}
const ROUND = ['sharp', 'default', 'round'];
type Axis = 'radius' | 'density' | 'contrast';

type Axes = Partial<Record<Axis | 'icons', string>>;
/** What the boxes have changed, for this visit: it stays when the page opens again in another language. */
const KEPT = 'serupa-front-page';
const kept = (): { axes: Axes; y?: number } => { try { return { axes: {}, ...(JSON.parse(sessionStorage.getItem(KEPT) ?? '{}') as object) }; } catch { return { axes: {} }; } };
const keep = (v: { axes: Axes; y?: number }) => { try { sessionStorage.setItem(KEPT, JSON.stringify(v)); } catch { /* storage off: this page only */ } };

/** The settings the boxes change, on the page's own <html>, for as long as this page is open. */
function useAxes() {
  const [axes, setAxes] = React.useState<Axes>(() => kept().axes);
  React.useEffect(() => { const d = document.documentElement.dataset; for (const [k, v] of Object.entries(axes)) d[k] = v; keep({ axes }); return () => { for (const k of Object.keys(axes)) delete d[k]; }; }, [axes]);
  return { axes, pick: (k: keyof Axes) => (v: string) => setAxes((a) => ({ ...a, [k]: v })) };
}
/** The language the page is in. Each of the site's languages has an address, so choosing one opens it, at the same place
 *  on the page. */
function useSpoken(axes: Axes) {
  const language = pageLanguage();
  React.useLayoutEffect(() => { const y = kept().y; if (y) { window.scrollTo(0, y); requestAnimationFrame(() => window.scrollTo(0, y)); } }, []);
  const speak = (id: string) => {
    pickLanguage(id);
    if (id === siteLanguage()) return;
    keep({ axes, y: window.scrollY });
    window.location.assign(import.meta.env.BASE_URL.replace(/\/$/, '') + pathIn(window.location.pathname.replace(/^\/(id|ja|ar)(?=\/|$)/, '') || '/', id));
  };
  return { language, speak };
}
/** Gives the pages framed inside an element the same settings as this one. */
function useFramed(axes: Axes) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { const el = ref.current!; const go = () => { for (const f of el.querySelectorAll('iframe')) { const d = f.contentDocument?.documentElement; if (d) for (const k of ['radius', 'density', 'contrast', 'icons'] as const) { if (axes[k]) d.dataset[k] = axes[k]; else delete d.dataset[k]; } } }; go(); el.addEventListener('load', go, true); return () => el.removeEventListener('load', go, true); }, [axes]);
  return ref;
}

interface BoxProps { className: string; title: string; text: string; brand?: string | undefined; mode: string; seed?: number; control?: React.ReactNode; children: React.ReactNode }
/** A box: a field of color with something live in it, and under it the name, one line and the switch. */
function Box({ className, title, text, brand, mode, seed = 1, control, children }: BoxProps) {
  return <section className={'dj-box ' + className}>
    <div className="dj-field" {...(brand ? { 'data-brand': brand, 'data-mode': mode } : {})}>{brand && <Squares seed={seed} />}{children}</div>
    <div className="dj-text"><div><Heading level={2}>{title}</Heading><p>{text}</p></div>{control}</div></section>;
}
const Pick = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: Array<[string, string]> }) => <SegmentedControl aria-label={label} fullWidth value={value} onValueChange={onChange} options={options.map(([v, l]) => ({ value: v, label: l }))} />;

// The windows are shorter than the showcase's own, so the boxes under it are near; each page scrolls inside its window.
const WINDOWS = DEVICES.map((d) => ({ ...d, height: ({ phone: 640, tablet: 760, desktop: 660 } as Record<string, number>)[d.value] ?? d.height }));
function Showcase({ t, axes, mode, language }: { t: Words; mode: string; axes: Axes; language: ReturnType<typeof pageLanguage> }) {
  const [path, setPath] = React.useState(() => (SCREENS.find((p) => p.name === 'Product page') ?? SCREENS[0]!).path), [story, setStory] = React.useState('');
  const [device, setDevice] = React.useState(() => (window.innerWidth < 640 ? 'phone' : 'desktop'));
  const ref = useFramed(axes), page = SCREENS.find((p) => p.path === path)!;
  React.useEffect(() => { let live = true; void loadStories(page.stories!).then((all) => { if (live && all[0]) setStory(`${page.id}--${all[0].slug}`); }, () => {}); return () => { live = false; }; }, [page]);
  const labels: Record<string, string> = { phone: t.phone, tablet: t.tablet, desktop: t.laptop };
  return <section className="dj-box dj-show">
    <div className="dj-text"><div><Heading level={2}>{t.show}</Heading><p>{fill(t.showText, SCREENS.length)}</p></div>
      <div className="dj-show__pick"><Select aria-label={t.screen} value={path} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPath(e.target.value)} options={SCREENS.map((p) => ({ value: p.path, label: p.name }))} /><Pick label={t.width} value={device} onChange={setDevice} options={WINDOWS.map((d) => [d.value, labels[d.value] ?? d.label])} /></div></div>
    <div className="dj-field" data-brand="amber" data-mode={mode}><Squares seed={5} /><div ref={ref} className="dj-stage" style={{ maxInlineSize: WINDOWS.find((d) => d.value === device)!.width }}>{story && <Screen key={story + language.id} story={story} device={WINDOWS.find((d) => d.value === device)!} language={language} title={page.name + ', an example page'} address={'acme.example/' + page.path.split('/').pop()} />}</div></div>
  </section>;
}

export function DraftJ() {
  const { theme, brand, set } = useTheme(), mode = theme.endsWith('-dark') ? 'dark' : 'light';
  const { axes, pick } = useAxes(), outline = axes.icons === 'outline';
  const { language, speak } = useSpoken(axes), t = WORDS[language.id] ?? WORDS.en!;
  const more = axes.contrast ?? (window.matchMedia('(prefers-contrast: more)').matches ? 'more' : 'normal');
  const set4 = outline ? O : F, offered = siteLanguages.map((l) => l.id);
  const doors: Array<[string, string, string, string, string]> = [
    [t.foundations, t.foundationsText, '/foundations', 'foundations', 'yellow'],
    [t.components, fill(t.componentsText, PARTS), '/components', 'components', 'orange'],
    [t.patterns, fill(t.patternsText, SCREENS.length), '/patterns', 'patterns', 'sky'],
  ];
  return <OutlinedIcons on={outline}><Shell>
    <SerupaProvider locale={language.locale} {...(language.labels ? { labels: language.labels } : {})}><div className="dj" {...langProps(language)}>
      <header className="dj-box dj-hero"><Squares seed={2} from="end" /><div className="dj-hero__words"><Heading level={1}>{t.by}</Heading><p>{fill(t.intro, PARTS)}</p>
        <div className="dj-go"><span data-theme={brand + '-light'}><Button href="/components" size="lg" variant="secondary">{t.see}</Button></span><RouterLink href="/about">{t.story}</RouterLink></div></div>
        <div className="di-layers" dir="ltr">{([['layerPhone', brand], ['layerButton', 'orange'], ['layerSwitch', 'emerald'], ['layerCalendar', 'rose'], ['layerRating', 'amber'], ['layerMessage', 'violet']] as const).map(([n, b]) => <Drawn key={n} name={n} brand={b} />)}</div></header>
      <Box className="dj-color" title={t.color} text={fill(t.colorText, BRANDS.length)} mode={mode}><div className="dj-branch"><Squares seed={12} /><Drawn name="balance" brand={brand} /></div><Swatches className="di-sw" /></Box>
      <Box className="dj-mode" title={t.mode} text={t.modeText} brand={mode === 'dark' ? 'indigo' : 'yellow'} seed={8} mode={mode} control={<Switch checked={mode === 'dark'} onCheckedChange={(v: boolean) => set({ mode: v ? 'dark' : 'light' })}>{t.darkMode}</Switch>}><Sill night={mode === 'dark'} brand={brand} /></Box>
      <Box className="dj-icons" title={t.icons} text={t.iconsText} brand="emerald" seed={9} mode={mode} control={<ToggleGroup aria-label={t.icons} required value={[outline ? 'outline' : 'fill']} onValueChange={([v]) => { if (v) pick('icons')(v); }}><ToggleButton value="fill" startIcon={F.Favorite}>{t.filled}</ToggleButton><ToggleButton value="outline" startIcon={O.Favorite}>{t.outlined}</ToggleButton></ToggleGroup>}><div className="dj-ink"><Drawn name={outline ? 'stampOutline' : 'stampFill'} brand="sky" /><div className="dj-glyphs" data-theme={theme} aria-hidden="true">{NAMES.map((n) => <span key={n}><Icon icon={set4[n]} /></span>)}</div></div></Box>
      <Box className="dj-lang" title={t.language} text={fill(t.languageText, languages().length)} brand="rose" seed={4} mode={mode} control={<RadioGroup aria-label={t.language} variant="card" orientation="horizontal" className="dj-flags" value={language.id} onValueChange={speak}>{offered.map((l) => <Radio key={l} value={l} lang={l}><span className="dj-tongue"><Flag of={l} />{l === 'en' ? languageName(l) : l === 'id' ? 'Indonesia' : ownName(l)}</span></Radio>)}</RadioGroup>}>
        <div className="dj-world"><div className="dj-guests" dir="ltr"><Drawn name={'globe' + language.id.charAt(0).toUpperCase() + language.id.slice(1)} brand="sky" /><Hello brand={brand}><div className="dj-say"><span {...langProps(language)}>{t.hello}</span><Drawn name={'say' + language.id.charAt(0).toUpperCase() + language.id.slice(1)} brand={brand} /></div></Hello></div><div className="dj-piece" data-theme={theme} {...langProps(language)}><Calendar key={language.id} defaultValue={new Date(2026, 11, 22)} defaultMonth={new Date(2026, 11, 22)} /></div></div></Box>
      <Box className="dj-round" title={t.round} text={t.roundText} brand="violet" seed={6} mode={mode} control={<Slider aria-label={t.round} min={0} max={2} step={1} value={ROUND.indexOf(axes.radius ?? 'default')} onValueChange={(v: number) => pick('radius')(ROUND[v]!)} formatValue={(v) => [t.sharp, t.standard, t.soft][v]!} marks={[t.sharp, t.standard, t.soft].map((label, value) => ({ value, label }))} />}><Drawn name={axes.radius === 'sharp' ? 'diceSharp' : axes.radius === 'round' ? 'diceRound' : 'diceDefault'} brand="rose" /></Box>
      <Box className="dj-density" title={t.density} text={t.densityText} brand="sky" seed={7} mode={mode} control={<RadioGroup aria-label={t.density} orientation="horizontal" value={axes.density ?? 'comfortable'} onValueChange={pick('density')}><Radio value="comfortable">{t.roomy}</Radio><Radio value="compact">{t.compact}</Radio></RadioGroup>}><Drawn name={axes.density === 'compact' ? 'shelfFull' : 'shelfRoomy'} brand="orange" /></Box>
      <Box className="dj-contrast" title={t.contrast} text={t.contrastText} brand="orange" seed={3} mode={mode} control={<Checkbox checked={more === 'more'} onCheckedChange={(v) => pick('contrast')(v ? 'more' : 'normal')}>{t.high}</Checkbox>}><Drawn name={more === 'more' ? 'chartClear' : 'chartFaint'} brand="blue" /></Box>
      <Showcase language={language} mode={mode} t={t} axes={axes} />
      {doors.map(([l, text, to, art, b], i) => <RouterLink key={to} href={to} className="dj-box dj-door"><span className="dj-field" data-brand={b} data-mode={mode}><Squares seed={11 + i} /><Drawn name={art} brand={['violet', 'blue', 'rose'][i]!} /></span><span className="dj-text"><span><b>{l}</b><span>{text}</span></span></span></RouterLink>)}
    </div></SerupaProvider></Shell></OutlinedIcons>;
}
