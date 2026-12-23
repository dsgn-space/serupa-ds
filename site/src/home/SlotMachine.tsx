// The slot machine behind the color box's last square: it spins as it opens, and the page takes the color it lands on.
import * as React from 'react';
import { Button } from '../../../src/components/Button/Button';
import { Popover } from '../../../src/components/Popover/Popover';
import { Tooltip } from '../../../src/components/Tooltip/Tooltip';
import { BRANDS, brandName, useTheme } from '../theme';
import { say } from '../words';
import type { SiteIcons } from './icons';
import { lit, paint, Pixels, shadow, solid } from './pixels';
import { Squares } from './Squares';

/** The machine, 120 by 110 dots, with its lever up or pulled. */
const machine = (pulled: boolean) => paint((box) => {
  box(12, 20, 92, 87, 6, shadow);
  // The lever: its socket, the rod and the ball.
  const top = pulled ? 74 : 26, rod = Math.min(top, 57), reach = Math.abs(top - 57);
  box(98, 50, 11, 18, 3, solid('d')); box(98, 52, 9, 14, 2, solid('h'));
  box(107, rod, 5, reach + 4, 0, solid('d')); box(108, rod, 3, reach + 3, 0, solid('s'));
  box(102, top - 8, 15, 15, 7.5, solid('d')); box(103, top - 7, 13, 13, 6.5, solid('2')); box(105, top - 5, 4, 4, 2, solid('w'));
  // The body, then its foot.
  box(6, 15, 92, 86, 6, solid('d')); box(7, 16, 90, 82, 5, (a, b, x, y) => (y < 2 || x < 2 ? 'h' : a > 0.965 ? 'd' : lit(a, b * 0.62 + 0.3, x, y)));
  box(2, 96, 100, 9, 2, solid('d')); box(3, 97, 98, 6, 1, (_a, b) => (b < 0.34 ? 'h' : 'l'));
  // The sign, with its bulbs.
  box(18, 2, 68, 19, 7, solid('d')); box(19, 3, 66, 16, 6, solid('2')); box(24, 7, 56, 8, 3, solid('d'));
  for (let i = 0; i < 7; i++) box(27 + Math.floor(i * 7.5), 9, 4, 4, 2, solid(i % 2 ? '2' : 'w'));
  // The window of the three reels.
  box(11, 27, 82, 42, 4, solid('d')); box(12, 28, 80, 40, 3, solid('2')); box(14, 30, 76, 36, 1, solid('d'));
  // The display, for the color's name.
  box(21, 75, 62, 16, 3, solid('d')); box(22, 76, 60, 14, 2, solid('2')); box(23, 77, 58, 12, 1, solid('d'));
}, 120, 110);
const UP = machine(false), PULLED = machine(true);
/** The same machine in the square that opens it. */
const SMALL = '...dddddd...../..d222222d..22/.dddddddddd.22/.d########d.d./.d44d22d33d.d./.d44d22d33ddd./.d44d22d33d.../.d########d.../.d#dddddd#d.../.dddddddddd...'.split('/');

/** How many colors go by on each reel, and for how long. The last one ends the spin. */
const REELS = [{ turns: 14, ms: 1100 }, { turns: 20, ms: 1550 }, { turns: 27, ms: 2050 }];
const SPIN = 2130, PULL = 260;
/** Any color but this one. */
function other(brand: string): string { const rest = BRANDS.filter((b) => b !== brand); return rest[Math.floor(Math.random() * rest.length)]!; }
/** A reel's strip, from the color it shows to the one it stops on, with a neighbor past each end. */
const strip = (from: string, to: string, turns: number, shift: number) =>
  [BRANDS[shift]!, from, ...Array.from({ length: turns - 1 }, (_, i) => BRANDS[(i * 5 + shift) % BRANDS.length]!), to, BRANDS[(shift + 7) % BRANDS.length]!];

type Letters = Record<string, [width: number, d: string]>;
/** The words on the display, in pixel letters over the text that screen readers hear. */
function Display({ text }: { text: string }) {
  const [letters, setLetters] = React.useState<Letters>({});
  React.useEffect(() => { import('./letters').then((m) => setLetters(m.LETTERS), () => { /* plain text, then */ }); }, []);
  const drawn = letters[text];
  return <span className="site-slots__display">
    {drawn && <svg width={drawn[0]} height={24} viewBox={`0 0 ${drawn[0]} 24`} shapeRendering="crispEdges" aria-hidden="true"><path fill="currentColor" d={drawn[1]} /></svg>}
    <span role="status" dir="auto" className={drawn && 'sr-only'}>{text}</span>
  </span>;
}

export function SlotMachine({ icons }: { icons: SiteIcons }) {
  const { brand, set } = useTheme();
  const [open, setOpen] = React.useState(false);
  const [spin, setSpin] = React.useState({ n: 0, from: brand, to: brand });
  const [busy, setBusy] = React.useState(false);
  const [pulled, setPulled] = React.useState(false);
  const timers = React.useRef<number[]>([]);
  const stop = () => { timers.current.forEach((id) => window.clearTimeout(id)); timers.current = []; };
  React.useEffect(() => stop, []);

  const go = () => {
    if (busy) return;
    const to = other(brand);
    setSpin(({ n }) => ({ n: n + 1, from: brand, to }));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { set({ brand: to }); return; }
    setBusy(true);
    setPulled(true);
    timers.current = [window.setTimeout(() => setPulled(false), PULL), window.setTimeout(() => { setBusy(false); set({ brand: to }); }, SPIN)];
  };
  // Closed while it spins, the page keeps the color it had.
  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) { go(); return; }
    stop();
    setBusy(false);
    setPulled(false);
  };

  const label = say('Random color');
  // The tooltip rests while the machine is open: over it, it would take the Escape that closes it.
  const trigger = <Tooltip content={label} disabled={open} role="label" openDelay={150}>
    <button type="button" className="site-colors__open"><span data-brand="rose"><Pixels rows={SMALL} /></span></button>
  </Tooltip>;
  return <Popover className="site-slots" aria-label={label} placement="bottom-end" open={open} onOpenChange={onOpenChange} trigger={trigger}>
    {(close) => <>
      <div className="site-slots__wall" dir="ltr"><Squares seed={6} />
        <div className="site-slots__machine" data-brand="rose"><Pixels rows={pulled ? PULLED : UP} />
          {REELS.map(({ turns, ms }, i) => <div key={i} className="site-slots__reel" aria-hidden="true">
            <div key={spin.n} className={spin.n ? 'site-slots__strip' : undefined} style={{ '--site-turns': turns, animationDuration: `${ms}ms` } as React.CSSProperties}>
              {strip(spin.from, spin.to, turns, i * 4 + 2).map((b, k) => <i key={k} data-brand={b} />)}
            </div>
          </div>)}
          <Display text={busy ? say('Spinning…') : say(brandName(brand))} />
        </div>
      </div>
      <div className="site-slots__actions">
        <Button variant="secondary" startIcon={icons.Autorenew} onClick={go} aria-disabled={busy || undefined}>{say('Spin')}</Button>
        <Button startIcon={icons.Check} onClick={close} disabled={busy}>{say('Finish')}</Button>
      </div>
    </>}
  </Popover>;
}
