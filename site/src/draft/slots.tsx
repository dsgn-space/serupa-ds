// Throwaway: the brand colors, each named on hover, and in the last square a slot machine that picks one of them.
import * as React from 'react';
import { Button } from '../../../src/components/Button/Button';
import { IconButton } from '../../../src/components/IconButton/IconButton';
import { Popover } from '../../../src/components/Popover/Popover';
import { Tooltip } from '../../../src/components/Tooltip/Tooltip';
import { Check } from '../../../src/material';
import { BRANDS, brandName, useTheme } from '../theme';
import { LETTERS } from './letters';
import { lit, paint, Pixels, shadow, solid } from './pixel';
import { Squares } from './squares';
import type { Words } from './words';

/** The machine, 120 by 108 dots: a sign with bulbs, a window for the three reels, the display, and the lever up or pulled. */
const machine = (pulled: boolean) => paint((box) => {
  box(12, 20, 92, 87, 6, shadow);
  // The lever: its socket, the rod and the ball.
  const top = pulled ? 74 : 26;
  box(98, 50, 11, 18, 3, solid('d')); box(98, 52, 9, 14, 2, solid('h')); box(107, Math.min(top, 57), 5, Math.abs(top - 57) + 4, 0, solid('d')); box(108, Math.min(top, 57), 3, Math.abs(top - 57) + 3, 0, solid('s'));
  box(102, top - 8, 15, 15, 7.5, solid('d')); box(103, top - 7, 13, 13, 6.5, solid('2')); box(105, top - 5, 4, 4, 2, solid('w'));
  // The body, then its foot.
  box(6, 15, 92, 86, 6, solid('d')); box(7, 16, 90, 82, 5, (a, b, x, y) => (y < 2 || x < 2 ? 'h' : a > 0.965 ? 'd' : lit(a, b * 0.62 + 0.3, x, y))); box(2, 96, 100, 9, 2, solid('d')); box(3, 97, 98, 6, 1, (_a, b) => (b < 0.34 ? 'h' : 'l'));
  // The sign.
  box(18, 2, 68, 19, 7, solid('d')); box(19, 3, 66, 16, 6, solid('2')); box(24, 7, 56, 8, 3, solid('d')); for (let i = 0; i < 7; i++) { box(27 + i * 7.5 | 0, 9, 4, 4, 2, solid(i % 2 ? '2' : 'w')); }
  // The window of the reels, and the marks of the winning line.
  box(11, 27, 82, 42, 4, solid('d')); box(12, 28, 80, 40, 3, solid('2')); box(14, 30, 76, 36, 1, solid('d'));
  // The display, for the color's name.
  box(21, 75, 62, 16, 3, solid('d')); box(22, 76, 60, 14, 2, solid('2')); box(23, 77, 58, 12, 1, solid('d'));
}, 120, 110);
const SMALL = '...dddddd...../..d222222d..22/.dddddddddd.22/.d########d.d./.d44d22d33d.d./.d44d22d33ddd./.d44d22d33d.../.d########d.../.d#dddddd#d.../.dddddddddd...'.split('/');
const ART = { up: machine(false), pulled: machine(true), small: SMALL };

/** How far each reel turns, in colors, and for how long. The last one ends the spin. */
const REELS = [{ turns: 14, ms: 1100 }, { turns: 20, ms: 1550 }, { turns: 27, ms: 2050 }];
const PULL = 260;
const other = (brand: string) => { const rest = BRANDS.filter((b) => b !== brand); return rest[Math.floor(Math.random() * rest.length)]!; };
/** A reel's strip, from the color it shows to the one it stops on, with a neighbor past each end. */
const strip = (from: string, to: string, turns: number, shift: number) => [BRANDS[shift]!, from, ...Array.from({ length: turns - 1 }, (_, i) => BRANDS[(i * 5 + shift) % BRANDS.length]!), to, BRANDS[(shift + 7) % BRANDS.length]!];

/** The display's words, drawn in pixel letters over the text that screen readers hear. */
function Said({ text }: { text: string }) {
  const drawn = LETTERS[text];   // as high as the display, with every word on one line
  return <span className="dj-said">{drawn && <svg width={drawn[0]} height={24} viewBox={`0 0 ${drawn[0]} 24`} shapeRendering="crispEdges" aria-hidden="true"><path fill="currentColor" d={drawn[1]} /></svg>}<span role="status" dir="auto" className={drawn && 'sr-only'}>{text}</span></span>;
}

function Slots({ t, tile }: { t: Words; tile: string }) {
  const { brand, theme, set } = useTheme(), mode = theme.endsWith('-dark') ? 'dark' : 'light';
  const [spin, setSpin] = React.useState({ n: 0, from: brand, to: brand }), [busy, setBusy] = React.useState(false), [pulled, setPulled] = React.useState(false), [shown, setShown] = React.useState(false);
  const timers = React.useRef<number[]>([]);
  const stop = () => { timers.current.forEach((id) => window.clearTimeout(id)); timers.current = []; };
  React.useEffect(() => stop, []);
  const go = () => {
    if (busy) return;
    const to = other(brand), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSpin((s) => ({ n: s.n + 1, from: brand, to }));
    if (still) { set({ brand: to }); return; }
    setBusy(true); setPulled(true);
    timers.current = [window.setTimeout(() => setPulled(false), PULL), window.setTimeout(() => { setBusy(false); set({ brand: to }); }, REELS[2]!.ms + 80)];
  };
  // Closed while it spins: the page keeps the color it had.
  const onOpenChange = (open: boolean) => { setShown(open); if (open) go(); else { stop(); setBusy(false); setPulled(false); } };
  return <Popover className="dj-slots" aria-label={t.random} placement="bottom-end" open={shown} onOpenChange={onOpenChange} trigger={<Tooltip content={t.random} disabled={shown} role="label" openDelay={150}><button type="button" className={tile}><span data-brand="rose" data-mode={mode}><Pixels from={ART} name="small" /></span></button></Tooltip>}>
    {(close) => <><span className={'dj-slots__wall dj-slots__wall--' + mode} dir="ltr"><Squares seed={6} />
      <span className="dj-slots__machine" data-brand="rose" data-mode={mode}><Pixels from={ART} name={pulled ? 'pulled' : 'up'} />
        {REELS.map((r, i) => <span key={i} className="dj-reel" aria-hidden="true"><span key={spin.n} className={spin.n ? 'dj-reel__strip' : undefined} style={{ '--turns': r.turns, animationDuration: r.ms + 'ms' } as React.CSSProperties}>{strip(spin.from, spin.to, r.turns, i * 4 + 2).map((b, k) => <i key={k} data-brand={b} data-mode={mode} />)}</span></span>)}
        <Said text={busy ? t.spinning : t.colors[brand] ?? brandName(brand)} /></span></span>
    <span className="dj-slots__foot"><Button variant="secondary" onClick={go} aria-disabled={busy || undefined}>{t.again}</Button><IconButton variant="primary" icon={Check} label={t.finish} onClick={close} disabled={busy} /></span></>}
  </Popover>;
}

export function Colors({ t }: { t: Words }) {
  const { brand, theme, set } = useTheme(), mode = theme.endsWith('-dark') ? 'dark' : 'light';
  return <div className="di-sw"><div role="radiogroup" aria-label={t.color}>{BRANDS.map((b) => <span key={b} className="dj-chip" data-brand={b} data-mode={mode}>
    <Tooltip content={t.colors[b] ?? brandName(b)} role="label" openDelay={150}><input type="radio" name="d-brand" value={b} checked={b === brand} onChange={() => set({ brand: b })} /></Tooltip></span>)}</div><Slots t={t} tile="dj-slots__open" /></div>;
}
