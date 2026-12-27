import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { THEMES, color, contrast, css, withMotion, splitWords, seen, planFill, planBright } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { Meter, meterState } from './Meter';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const mt = (id: string) => el(id).querySelector('[role=meter]') as HTMLElement;
const share = (id: string) => {
  const tr = el(id).querySelector('[role=meter]')!.getBoundingClientRect(), f = el(id).querySelector('[role=meter] > div')!.getBoundingClientRect();
  return Math.round((Math.min(f.right, tr.right) - Math.max(f.left, tr.left)) / tr.width * 100); // the part the track shows
};
const thick = (id: string) => Math.round(el(id).querySelector('[role=meter]')!.getBoundingClientRect().height);
const value = (id: string) => el(id).querySelector('span[aria-hidden]')?.textContent ?? null;
const aria = (id: string) => { const b = mt(id); return [b.getAttribute('aria-valuenow'), b.getAttribute('aria-valuemin'), b.getAttribute('aria-valuemax'), b.getAttribute('aria-valuetext')]; };
const fill = (id: string) => css(el(id).querySelector('[role=meter] > div')).backgroundColor;

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); });

// The examples are in English whatever language the browser is in (run.mjs --locale); a test of another locale sets its own.
const Wrap = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US"><div style={{ width: '400px', display: 'flex', flexDirection: 'column', gap: '16px' }}>{children}</div></SerupaProvider>;

describe('Meter', () => {
  test('a label with a word longer than the line wraps inside the box, so the page never scrolls sideways (GR116)', async () => {
    const LONG = 'Datenschutzgrundverordnungskonformitätsprüfung';
    await render(<div id="box" style={{ width: 288 }}><Meter id="m" label={LONG} value={40} showValue /></div>);
    const box = el('box').getBoundingClientRect(), m = el('m').getBoundingClientRect();
    expect([m.right <= box.right + 0.5, el('m').scrollWidth <= el('m').clientWidth + 1, el('m').textContent.includes(LONG)]).toEqual([true, true, true]);
  });

  test('a meter with valuenow 72, min 0, max 100 and valuetext "72%", named by its label; ref, className and props reach the outer box', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Wrap><Meter id="m1" value={72} label="Storage" showValue ref={ref} className="extra" data-x="y" /></Wrap>);
    expect(aria('m1')).toEqual(['72', '0', '100', '72%']);
    expect(document.getElementById(mt('m1').getAttribute('aria-labelledby')!)!.textContent).toBe('Storage');
    expect([el('m1').getAttribute('role'), ref.current === el('m1'), el('m1').dataset.component, el('m1').dataset.x, el('m1').dataset.state, el('m1').className]).toEqual([null, true, 'meter', 'y', 'none', 'srp-meter srp-meter--size-md extra']);
  });

  test('the fill covers 72% of the track; showValue shows "72%"; md is 8px thick and primary without zones; aria-label names it without a label', async () => {
    await render(<Wrap><Meter id="m1" value={72} label="Storage" showValue /><Meter id="m2" value={30} aria-label="Seats" /></Wrap>);
    await expect.poll(() => share('m1')).toBe(72);
    expect([value('m1'), thick('m1'), fill('m1'), mt('m2').getAttribute('aria-label'), mt('m2').hasAttribute('aria-labelledby'), el('m2').hasAttribute('aria-label'), value('m2')])
      .toEqual(['72%', 8, color('var(--accent)'), 'Seats', false, false, null]);
  });

  test('min, max and clamping: 7.2 of 10 is 72%; values outside are clamped; formatValue gets (value, min, max) and is shown and read out', async () => {
    await render(<Wrap>
      <Meter id="gb" value={7.2} max={10} label="Storage" showValue formatValue={(v, mn, mx) => `${v} of ${mx} GB (from ${mn})`} />
      <Meter id="hi" value={140} aria-label="High" />
      <Meter id="lo" value={-5} min={10} max={20} aria-label="Low" />
    </Wrap>);
    await expect.poll(() => share('gb')).toBe(72);
    expect([value('gb'), mt('gb').getAttribute('aria-valuetext'), aria('hi')[0], aria('lo')]).toEqual(['7.2 of 10 GB (from 0)', '7.2 of 10 GB (from 0)', '100', ['10', '10', '20', '0%']]);
  });

  test('zones, as HTML <meter> works them out: low is good, high is good, the middle is good; the fill is success, warning or danger', async () => {
    const cases: Array<[string, Partial<React.ComponentProps<typeof Meter>>, string]> = [
      ['a', { value: 40, low: 80, high: 95, optimum: 0 }, 'optimum'],
      ['b', { value: 88, low: 80, high: 95, optimum: 0 }, 'suboptimal'],
      ['c', { value: 98, low: 80, high: 95, optimum: 0 }, 'poor'],
      ['d', { value: 85, low: 20, high: 60, optimum: 100 }, 'optimum'],
      ['e', { value: 45, low: 20, high: 60, optimum: 100 }, 'suboptimal'],
      ['f', { value: 12, low: 20, high: 60, optimum: 100 }, 'poor'],
      ['g', { value: 50, low: 30, high: 70 }, 'optimum'],
      ['h', { value: 80, low: 30, high: 70 }, 'suboptimal'],
      ['i', { value: 10, low: 30 }, 'suboptimal'],
    ];
    await render(<Wrap>{cases.map(([id, p]) => <Meter key={id} id={id} value={0} aria-label={id} {...p} />)}</Wrap>);
    const tone: Record<string, string> = { optimum: color('var(--success)'), suboptimal: color('var(--warning)'), poor: color('var(--danger)') };
    expect(cases.map(([id]) => el(id).dataset.state)).toEqual(cases.map((c) => c[2]));
    expect(cases.map(([id]) => fill(id))).toEqual(cases.map((c) => tone[c[2]]));
  });

  test('outside the best zone the read-out and shown value say where it falls ("92%, high"), so the zone is not only a color (GH4); in the best zone, without zones, or with formatValue, it is the value alone; Indonesian words from the provider', async () => {
    await render(<Wrap>
      <Meter id="z-high" value={92} high={80} optimum={10} showValue aria-label="Storage" />
      <Meter id="z-low" value={12} low={20} high={60} optimum={100} aria-label="Battery" />
      <Meter id="z-mid" value={45} low={20} high={60} optimum={100} aria-label="Battery" />
      <Meter id="z-best" value={85} low={20} high={60} optimum={100} aria-label="Battery" />
      <Meter id="z-none" value={92} aria-label="Plain" />
      <Meter id="z-own" value={92} high={80} optimum={10} formatValue={() => 'Almost full'} aria-label="Own" />
      <SerupaProvider locale="id-ID" labels={idLabels}><Meter id="z-id" value={92} high={80} optimum={10} aria-label="Penyimpanan" /></SerupaProvider>
    </Wrap>);
    const pct = (l: string) => new Intl.NumberFormat(l, { style: 'percent' }).format(0.92);
    expect(['z-high', 'z-low', 'z-mid', 'z-best', 'z-none', 'z-own', 'z-id'].map((id) => mt(id).getAttribute('aria-valuetext')))
      .toEqual([pct('en-US') + ', high', '12%, low', '45%, medium', '85%', pct('en-US'), 'Almost full', pct('id-ID') + ', tinggi']);
    expect(value('z-high')).toBe(pct('en-US') + ', high');
  });

  test('meterState: no zones without low and high; edges as the HTML spec sets them (low and high clamped into min..max, high never under low, optimum clamped)', () => {
    expect([
      meterState(50, 0, 100),
      meterState(30, 0, 100, 30, 70), meterState(70, 0, 100, 30, 70), meterState(29.9, 0, 100, 30, 70),
      meterState(80, 0, 100, 30, 70, 0), meterState(70, 0, 100, 30, 70, 0), meterState(30, 0, 100, 30, 70, 0),
      meterState(30, 0, 100, 30, 70, 100), meterState(29, 0, 100, 30, 70, 100),
      meterState(50, 0, 100, 60, 40, 0),   // high under low: high becomes 60, and 50 is under low, which is good
      meterState(50, 0, 100, -20, 200, 500),   // all clamped: one zone, optimum at max is inside it
      meterState(5, 0, 10, 2, 8, 50),   // optimum over max is clamped to 10, over high: high is good
    ]).toEqual(['none', 'optimum', 'optimum', 'suboptimal', 'poor', 'suboptimal', 'suboptimal', 'suboptimal', 'poor', 'optimum', 'optimum', 'suboptimal']);
  });

  test('the value is written as the locale writes a percentage: ٧٢٪ in ar-EG, %72 in tr-TR', async () => {
    const LOCALES = ['ar-EG', 'tr-TR', 'en-US'];
    await render(<Wrap>{LOCALES.map((l) => <SerupaProvider key={l} locale={l}><Meter id={'loc-' + l} value={72} label="Storage" showValue /></SerupaProvider>)}</Wrap>);
    expect(LOCALES.map((l) => [value('loc-' + l), mt('loc-' + l).getAttribute('aria-valuetext')])).toEqual(LOCALES.map((l) => { const t = new Intl.NumberFormat(l, { style: 'percent' }).format(0.72); return [t, t]; }));
  });

  test('sizes: sm 4px, lg 12px; an unknown size falls back to md', async () => {
    await render(<Wrap><Meter id="sm" value={50} size="sm" aria-label="s" /><Meter id="lg" value={50} size="lg" aria-label="l" /><Meter id="bad" value={50} size={'huge' as never} aria-label="b" /></Wrap>);
    expect([thick('sm'), thick('lg'), thick('bad')]).toEqual([4, 12, 8]);
  });

  test('the bar\'s track is the fill layer with no edge, as Progress\'s and Slider\'s, in every theme', async () => {
    await render(<Meter id="tk" value={40} label="Storage" />);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const t = el('tk').querySelector('[role=meter]')!;
      expect([th, css(t).backgroundColor, css(t).boxShadow]).toEqual([th, color('var(--fill)'), 'none']);
    }
  });

  // The README gave the track a border-strong edge with the page's surface inside, and every zone's fill 3:1 against it.
  // The track is the fill layer with no edge, and a fill can be under 3:1 on it.
  const README = import.meta.glob<string>('./README.md', { query: '?raw', import: 'default', eager: true })['./README.md'];
  test('the track is the fill layer with no edge, and the README claims 3:1 on it only where every theme gives it', async () => {
    await render(<Wrap>
      <Meter id="tp" value={60} aria-label="p" />
      <Meter id="to" value={10} low={30} high={70} optimum={0} aria-label="o" />
      <Meter id="ts" value={50} low={30} high={70} optimum={0} aria-label="s" />
      <Meter id="tx" value={90} low={30} high={70} optimum={0} aria-label="x" />
    </Wrap>);
    let lowest = Infinity;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const id of ['tp', 'to', 'ts', 'tx']) {
        const track = mt(id), s = css(track);
        expect(s.backgroundColor, th).toBe(color('var(--fill)'));
        expect(s.boxShadow, th).toBe('none');
        lowest = Math.min(lowest, contrast(seen(track.querySelector('div')!), s.backgroundColor, 'var(--bg-raised)'));   // the fill, or the edge a theme gives it
      }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect(README).not.toMatch(/border-strong` edge/);
    if (lowest < 3) expect(README).not.toMatch(/fill keeps 3:1 against it|3:1 on the track/);
  });

  test('contrast: every zone\'s fill keeps 3:1 on the page (WCAG 1.4.11) and the label and value 4.5:1, in every theme', async () => {
    await render(<Wrap>
      <Meter id="p" value={60} label="Storage" showValue />
      <Meter id="o" value={10} low={30} high={70} optimum={0} aria-label="o" />
      <Meter id="s" value={50} low={30} high={70} optimum={0} aria-label="s" />
      <Meter id="x" value={90} low={30} high={70} optimum={0} aria-label="x" />
    </Wrap>);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const id of ['p', 'o', 's', 'x']) {
        const r = contrast(seen(el(id).querySelector<HTMLElement>('[role=meter] > div')!), 'var(--bg-raised)'); n++; if (r < 3) low.push(`${th} ${id} fill ${r.toFixed(2)}`);   // the fill, or the edge a theme gives it (Yellow Light's primary)
      }
      for (const sel of ['#p .srp-meter__label', '#p .srp-meter__value']) { const r = contrast(css(document.querySelector(sel)).color, 'var(--bg-raised)'); n++; if (r < 4.5) low.push(`${th} ${sel} ${r.toFixed(2)}`); }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect([planBright(planFill(low)), n]).toEqual([[], 36]);
  });

  test('--meter-fill-poor overrides one meter', async () => {
    await render(<Wrap><Meter id="tok" value={90} low={30} high={70} optimum={0} aria-label="tok" style={{ '--meter-fill-poor': 'rgb(1, 2, 3)' } as React.CSSProperties} /></Wrap>);
    expect(fill('tok')).toBe('rgb(1, 2, 3)');
  });
  test('a new value moves the fill on translate, not its width, and right to left it fills from the right (FB1)', async () => {
    const bar = (v: number) => <Wrap><div dir="rtl"><Meter id="mv" value={v} aria-label="mv" /></div></Wrap>;
    const { rerender } = await render(bar(30));
    const own = () => el('mv').querySelector('[role=meter]')!.firstElementChild as HTMLElement;
    await withMotion(async () => {
      void css(own()).translate;   // where it starts from
      await rerender(bar(70));
      const moves = own().getAnimations().filter((a): a is CSSTransition => a instanceof CSSTransition);
      expect(moves.map((a) => a.transitionProperty)).toEqual(['translate']);
      await Promise.all(moves.map((a) => a.finished.catch(() => {})));
    });
    const tr = own().parentElement!.getBoundingClientRect(), f = own().getBoundingClientRect();
    expect([share('mv'), Math.round(Math.max(f.left, tr.left) - tr.left)]).toEqual([70, 120]); // the 30% not filled is on the left
  });

  test('a label keeps its words whole beside a long value: the value goes under it (PL-LINKWRAP)', async () => {
    const screen = await render(<div lang="de" style={{ width: 200 }}><Meter showValue label="Storage" value={8.6} max={10} formatValue={() => '8.6 GB of 10 GB, almost full'} /></div>);
    expect(splitWords(screen.getByText('Storage').element().parentElement!, 150)).toEqual([]);
  });
});

describe('Meter: Gemini, 26 December', () => {
  test('AUD-003: aria-describedby goes to the meter itself, not the wrapper around it', async () => {
    await render(<><Meter id="m-d" label="Storage" value={50} aria-describedby="m-note" /><p id="m-note">10 GB plan</p></>);
    const meter = el('m-d').querySelector('[role="meter"]')!;
    expect([meter.getAttribute('aria-describedby'), el('m-d').hasAttribute('aria-describedby')]).toEqual(['m-note', false]);
  });
});
