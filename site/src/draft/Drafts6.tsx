// Throwaway: Diki's own brief. A bento of boxes that each change the whole page: color, language, light and dark, icons,
// roundness, density and contrast; then a showcase, and the doors to foundations, components and patterns.
import * as React from 'react';
import { Button } from '../../../src/components/Button/Button';
import { Calendar } from '../../../src/components/Calendar/Calendar';
import { Heading } from '../../../src/components/Heading/Heading';
import { IconButton } from '../../../src/components/IconButton/IconButton';
import { Icon } from '../../../src/components/Icon/Icon';
import { SegmentedControl } from '../../../src/components/SegmentedControl/SegmentedControl';
import { Select } from '../../../src/components/Select/Select';
import { SerupaProvider } from '../../../src/internal/provider';
import * as F from '../../../src/material';
import * as O from '../../../src/material/outlined';
import { langProps, languageName, languages, ownName, pageLanguage, pickLanguage, useExampleLanguage } from '../language';
import { pages } from '../pages';
import { RouterLink } from '../router';
import { DEVICES, Screen } from '../Screen';
import { Shell } from '../Shell';
import { loadStories } from '../stories';
import { BRANDS, useTheme } from '../theme';
import { pathIn, siteLanguage, siteLanguages } from '../words';
import { Swatches } from './Drafts';
import { Squares } from './Drafts5';
import { Pixels } from './pixel';
import { SCENES } from './scenes';
import { OutlinedIcons } from './outlined';
import { fill, WORDS, type Words } from './words';
import './draft6.css';

const NAMES = ['Favorite', 'ShoppingBag', 'Home', 'LocalCafe', 'Mail', 'Bolt'] as const;
const SCREENS = pages.filter((p) => p.section === 'Patterns' && p.stories).sort((a, b) => a.name.localeCompare(b.name, 'en'));
const PARTS = pages.filter((p) => p.section === 'Components' && p.component).length;
/** A drawing in a brand color of its own. */
function Drawn({ name, brand, className }: { name: string; brand: string; className?: string }) { return <span className={'di-drawn ' + (className ?? '')} data-brand={brand} data-mode={useTheme().theme.endsWith('-dark') ? 'dark' : 'light'}><Pixels from={SCENES} name={name} /></span>; }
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
  return { axes, pick: (k: keyof Axes) => (v: string) => setAxes((a) => ({ ...a, [k]: v })), clear: () => setAxes({}) };
}
/** The language the page is in. The site's own languages each have an address, so choosing one opens it, at the same
 *  place on the page; Arabic isn't one of them and changes this page where it stands. */
function useSpoken(axes: Axes) {
  const example = useExampleLanguage(), demo = example.id === 'ar', language = demo ? example : pageLanguage();
  React.useLayoutEffect(() => { const y = kept().y; if (y) { window.scrollTo(0, y); requestAnimationFrame(() => window.scrollTo(0, y)); } }, []);
  const speak = (id: string) => {
    pickLanguage(id);
    if (id === 'ar' || id === siteLanguage()) return;
    keep({ axes, y: window.scrollY });
    window.location.assign(import.meta.env.BASE_URL.replace(/\/$/, '') + pathIn(window.location.pathname.replace(/^\/(id|ja)(?=\/|$)/, '') || '/', id));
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
    <div className="dj-field" {...(brand ? { 'data-brand': brand, 'data-mode': mode } : {})}>{brand && <><Squares seed={seed} /><Squares seed={seed + 3} end /></>}{children}</div>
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
    <div className="dj-field" data-brand="amber" data-mode={mode}><Squares seed={5} /><Squares seed={8} end /><div ref={ref} className="dj-stage" style={{ maxInlineSize: WINDOWS.find((d) => d.value === device)!.width }}><Drawn className="dj-perch" name="chameleon" brand="amber" />{story && <Screen key={story + language.id} story={story} device={WINDOWS.find((d) => d.value === device)!} language={language} title={page.name + ', an example page'} address={'acme.example/' + page.path.split('/').pop()} />}</div></div>
  </section>;
}

export function DraftJ() {
  const { theme, brand, set } = useTheme(), mode = theme.endsWith('-dark') ? 'dark' : 'light';
  const { axes, pick, clear } = useAxes(), outline = axes.icons === 'outline';
  const { language, speak } = useSpoken(axes), t = WORDS[language.id] ?? WORDS.en!;
  const more = axes.contrast ?? (window.matchMedia('(prefers-contrast: more)').matches ? 'more' : 'normal');
  const set4 = outline ? O : F, offered = [...siteLanguages.map((l) => l.id), 'ar'];
  const reset = () => { clear(); set({ brand: 'blue', mode: 'auto' }); speak('en'); };
  const doors: Array<[string, string, string, string, string]> = [
    [t.foundations, t.foundationsText, '/foundations', 'foundations', 'yellow'],
    [t.components, fill(t.componentsText, PARTS), '/components', 'components', 'orange'],
    [t.patterns, fill(t.patternsText, SCREENS.length), '/patterns', 'patterns', 'sky'],
  ];
  return <OutlinedIcons on={outline}><Shell>
    <SerupaProvider locale={language.locale} {...(language.labels ? { labels: language.labels } : {})}><div className="dj" {...langProps(language)}>
      <header className="dj-box dj-hero"><Squares seed={2} end /><div className="dj-hero__words"><Heading level={1}>{t.by}</Heading><p>{fill(t.intro, PARTS)}</p>
        <div className="dj-go"><span data-theme={brand + '-light'}><Button href="/components" size="lg" variant="secondary">{t.see}</Button></span><RouterLink href="/about">{t.story}</RouterLink></div></div>
        <div className="di-layers" dir="ltr"><Drawn className="dj-top" name="chameleon" brand={brand} />{([['layerPhone', brand], ['layerButton', 'orange'], ['layerSwitch', 'emerald'], ['layerCalendar', 'rose'], ['layerRating', 'amber'], ['layerMessage', 'violet']] as const).map(([n, b]) => <Drawn key={n} name={n} brand={b} />)}</div></header>
      <Box className="dj-color" title={t.color} text={fill(t.colorText, BRANDS.length)} mode={mode}><div className="dj-branch"><Squares seed={12} /><Drawn name="chameleon" brand={brand} /></div><div className="dj-paints"><Swatches className="di-sw" /><IconButton className="dj-reset" icon={F.RestartAlt} label={t.reset} variant="ghost" onClick={reset} /></div></Box>
      <Box className="dj-mode" title={t.mode} text={t.modeText} mode={mode} control={<Pick label={t.mode} value={mode} onChange={(v) => set({ mode: v as 'light' | 'dark' })} options={[['light', t.light], ['dark', t.dark]]} />}><Drawn name={mode === 'dark' ? 'lampOn' : 'lampOff'} brand="amber" /></Box>
      <Box className="dj-icons" title={t.icons} text={t.iconsText} brand="emerald" seed={9} mode={mode} control={<Pick label={t.icons} value={outline ? 'outline' : 'fill'} onChange={pick('icons')} options={[['fill', t.filled], ['outline', t.outlined]]} />}><div className="dj-ink"><Drawn name={outline ? 'stampOutline' : 'stampFill'} brand="sky" /><div className="dj-glyphs" data-theme={theme} aria-hidden="true">{NAMES.map((n) => <span key={n}><Icon icon={set4[n]} /></span>)}</div></div></Box>
      <Box className="dj-lang" title={t.language} text={fill(t.languageText, languages().length)} brand="rose" seed={4} mode={mode} control={<Pick label={t.language} value={language.id} onChange={speak} options={offered.map((l) => [l, l === 'en' ? languageName(l) : l === 'id' ? 'Indonesia' : ownName(l)])} />}>
        <div className="dj-world"><Drawn name="globe" brand="sky" /><div className="dj-piece" data-theme={theme} {...langProps(language)}><Calendar key={language.id} defaultValue={new Date(2026, 11, 22)} defaultMonth={new Date(2026, 11, 22)} /></div></div></Box>
      <Box className="dj-round" title={t.round} text={t.roundText} brand="violet" seed={6} mode={mode} control={<Pick label={t.round} value={axes.radius ?? 'default'} onChange={pick('radius')} options={[['sharp', t.sharp], ['default', t.standard], ['round', t.soft]]} />}><Drawn name={axes.radius === 'sharp' ? 'diceSharp' : axes.radius === 'round' ? 'diceRound' : 'diceDefault'} brand="rose" /></Box>
      <Box className="dj-density" title={t.density} text={t.densityText} brand="sky" seed={7} mode={mode} control={<Pick label={t.density} value={axes.density ?? 'comfortable'} onChange={pick('density')} options={[['comfortable', t.roomy], ['compact', t.compact]]} />}><Drawn name={axes.density === 'compact' ? 'shelfFull' : 'shelfRoomy'} brand="orange" /></Box>
      <Box className="dj-contrast" title={t.contrast} text={t.contrastText} brand="orange" seed={3} mode={mode} control={<Pick label={t.contrast} value={more} onChange={pick('contrast')} options={[['normal', t.standard], ['more', t.high]]} />}><Drawn name={more === 'more' ? 'chartClear' : 'chartFaint'} brand="blue" /></Box>
      <Showcase language={language} mode={mode} t={t} axes={axes} />
      {doors.map(([l, text, to, art, b], i) => <RouterLink key={to} href={to} className="dj-box dj-door"><span className="dj-field" data-brand={b} data-mode={mode}><Squares seed={11 + i} /><Squares seed={14 + i} end /><Drawn name={art} brand={['violet', 'blue', 'rose'][i]!} /></span><span className="dj-text"><span><b>{l}</b><span>{text}</span></span></span></RouterLink>)}
    </div></SerupaProvider></Shell></OutlinedIcons>;
}
