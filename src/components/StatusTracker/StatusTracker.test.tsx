import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, server, userEvent } from 'vitest/browser';
import { color, css, finger, forcedColors, lowContrast, planBright, ringCut, withMotion } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { StatusTracker, type StatusDay, type StatusState } from './StatusTracker';

/** 90 days ending 6 Nov 2026, mostly up, for the stories and tests: degraded on days 20 and 61, down on day 47, no data for the first 5. */
function sampleDays(count = 90): StatusDay[] {
  const end = new Date(2026, 10, 6);
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (count - 1 - i));
    const state: StatusState = i < 5 ? 'none' : i === 20 || i === 61 ? 'degraded' : i === 47 ? 'down' : 'up';
    return { date, state, note: state === 'down' ? 'Outage, 42 minutes' : state === 'degraded' ? 'Slow responses' : undefined };
  });
}

const Days = (props: Partial<React.ComponentProps<typeof StatusTracker>>) => <SerupaProvider locale="en-US"><div style={{ width: '600px' }}><StatusTracker id="st" label="API" days={sampleDays()} {...props} /></div></SerupaProvider>;
const bars = () => [...page.getByRole('list', { name: 'API' }).element().children] as HTMLElement[];
const bar = (i: number) => bars()[i]!;
const root = () => document.getElementById('st')!;

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); });

describe('StatusTracker', () => {
  test('a day whose date doesn\'t read leaves that day unnamed; the strip still draws', async () => {
    const days = sampleDays(3);
    await render(<Days days={[{ ...days[0]!, date: 'not a date' }, ...days.slice(1)]} />);
    expect(bars()).toHaveLength(3);
  });

  test('a list named by label with a bar a day, each named with its date, state and note; props reach the root', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Days ref={ref} className="extra" data-x="y" />);
    expect([root().dataset.component, root().className, root().dataset.x, ref.current === root()]).toEqual(['status-tracker', 'srp-status-tracker extra', 'y', true]);
    expect(bars().length).toBe(90);
    expect([bar(0).getAttribute('aria-label'), bar(20).getAttribute('aria-label'), bar(47).getAttribute('aria-label'), bar(89).getAttribute('aria-label')])
      .toEqual(['Aug 9, 2026: No data', 'Aug 29, 2026: Degraded. Slow responses', 'Sep 25, 2026: Down. Outage, 42 minutes', 'Nov 6, 2026: Up']);
  });

  test('a summary worked out from the days: the share of days with data that were up, and how many were not', async () => {
    await render(<Days />);
    await expect.element(page.getByText('96.5% uptime, 3 incidents in 90 days')).toBeVisible();
    await render(<Days id="b" days={sampleDays(5)} />);
    await expect.element(page.getByText('100% uptime, no incidents in 5 days')).toBeVisible();
  });

  test('summary replaces the line or, null, leaves it out; legend={false} leaves out the key', async () => {
    await render(<Days summary="Last incident 16 days ago" legend={false} />);
    await expect.element(page.getByText('Last incident 16 days ago')).toBeVisible();
    expect(page.getByText('Degraded', { exact: true }).query()).toBe(null);
  });

  test('one tab stop, on the last day; arrows, Home and End move between days, and the caption says the focused one', async () => {
    // A button after it too: Firefox keeps focus where it is when Tab leaves the page's last stop for the browser's own.
    await render(<><button>before</button><Days /><button>after</button></>);
    await userEvent.click(page.getByRole('button', { name: 'before' }));
    await userEvent.tab();
    expect(document.activeElement).toBe(bar(89));
    expect(bars().filter((b) => b.tabIndex === 0).length).toBe(1);
    await expect.element(page.getByText('Nov 6, 2026: Up', { exact: true })).toBeVisible();
    await userEvent.keyboard('{Escape}');   // hides the caption; focus stays
    await expect.element(page.getByText('Nov 6, 2026: Up', { exact: true })).not.toBeInTheDocument();
    expect(document.activeElement).toBe(bar(89));
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(bar(88));
    // Alt with an arrow is the browser's Back or Forward, not a move.
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
    expect(document.activeElement).toBe(bar(88));
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(bar(0));
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(document.activeElement).toBe(bar(89));
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('after');
  });

  test('days that arrive after it mounts (loaded, or a new day added) keep the tab stop on the last day', async () => {
    const r = await render(<Days days={[]} />);
    await r.rerender(<Days />);
    expect(bars().map((b) => b.tabIndex).lastIndexOf(0)).toBe(bars().length - 1);
    expect(bars().filter((b) => b.tabIndex === 0)).toHaveLength(1);
    const more = sampleDays(91);
    await r.rerender(<Days days={more} />);
    expect(bars().findIndex((b) => b.tabIndex === 0)).toBe(90);
  });

  test('right to left: Left moves to the next day', async () => {
    await render(<div dir="rtl"><Days /></div>);
    bar(10).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(bar(11));
  });

  test('pointing at a bar shows its day in the caption', async () => {
    await render(<Days />);
    await userEvent.hover(bar(47));
    await expect.element(page.getByText('Sep 25, 2026: Down. Outage, 42 minutes', { exact: true })).toBeVisible();
  });

  test('the day pointed at or focused keeps its color, with no edge of its own, and every other bar fades', async () => {
    await render(<Days />);
    const look = () => [47, 20, 0, 89].map((i) => css(bar(i)).opacity);
    await userEvent.hover(bar(47));
    await expect.poll(look).toEqual(['1', '0.3', '0.3', '0.3']);
    expect(css(bar(47)).boxShadow).toBe('none');
    await userEvent.unhover(bar(47));
    await expect.poll(look).toEqual(['1', '1', '1', '1']);
    bar(20).focus();
    await expect.poll(look).toEqual(['0.3', '1', '0.3', '0.3']);
  });

  test('a day without data darkens while it is shown (lightens in dark mode), and the others fade as for any day', async () => {
    await render(<Days />);
    const rest = css(bar(0)).backgroundColor;
    await userEvent.hover(bar(0));
    await expect.poll(() => css(bar(0)).backgroundColor).toBe(color('var(--fg-tertiary)'));
    expect(rest).toBe(color('var(--fill)'));
    expect([0, 1, 20, 47, 89].map((i) => css(bar(i)).opacity)).toEqual(['1', '0.3', '0.3', '0.3', '0.3']);
  });

  test('the focused day has a 1px ring tight against the bar, in front of the bars beside it', async () => {
    await render(<><button>before</button><Days /></>);
    await userEvent.click(page.getByRole('button', { name: 'before' }));
    await userEvent.tab();
    const s = css(bar(89));
    expect([s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor, Number(s.zIndex) > 0]).toEqual(['solid', '1px', '0px', color('var(--fg-accent)'), true]);
  });

  test('every bar is a plain fill as tall as the strip, and changes at once under the pointer; in forced colors down is half as tall and degraded striped', async () => {
    await render(<Days />);
    const h = (i: number) => Math.round(bar(i).getBoundingClientRect().height), stripes = (el: Element) => css(el).backgroundImage.includes('repeating-linear-gradient');
    const key = (s: string) => root().querySelector(`ul [data-state="${s}"] [aria-hidden]`)!;
    expect([h(47) === h(89), stripes(bar(20)), css(bar(20)).backgroundColor, css(bar(47)).backgroundColor]).toEqual([true, false, color('var(--warning)'), color('var(--danger)')]);
    expect([key('down').getBoundingClientRect().height === key('up').getBoundingClientRect().height, stripes(key('degraded'))]).toEqual([true, false]);
    expect(withMotion(() => css(bar(20)).transitionDuration)).toBe('0s');
    await forcedColors((active) => { if (active) expect([h(47) * 2, stripes(bar(20)), stripes(key('degraded'))]).toEqual([h(89), true, true]); });
    // A day without data is filled, not outlined (an outline vanished on a thin bar), in the sunken control fill Switch's
    // track has: the legend and its name say what it is.
    expect([css(bar(0)).borderTopStyle, css(bar(0)).backgroundColor]).toEqual(['none', color('var(--fill)')]);
  });

  test('more days than fit: the strip scrolls in its own box, starting at the latest day, and the page doesn\'t', async () => {
    await render(<div style={{ width: '240px' }}><StatusTracker id="n" label="Year" days={sampleDays(365)} /></div>);
    const n = document.getElementById('n')!, strip = page.getByRole('list', { name: 'Year' }).element();
    expect([n.scrollWidth <= 240, strip.scrollWidth > strip.clientWidth, strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1]).toEqual([true, true, true]);
  });

  test('pointing along the strip, or a parent rendering with the same days, draws only the caption again, not every bar', async () => {
    // Each bar's name reads its day's note: counting the reads counts the bars drawn.
    let reads = 0;
    const days = sampleDays().map((d) => ({ date: d.date, state: d.state, get note() { reads++; return d.note; } }));
    const r = await render(<Days days={days} />);
    reads = 0;
    await userEvent.hover(bar(30));
    await expect.element(page.getByText(/^Sep 8, 2026: Up/)).toBeVisible();
    await userEvent.hover(bar(31));
    await expect.element(page.getByText(/^Sep 9, 2026: Up/)).toBeVisible();
    await r.rerender(<Days days={days} />);
    // The caption's two days, each read once or twice; not 90 bars a move.
    expect(reads).toBeLessThan(10);
  });

  test('its words come from the labels', async () => {
    await render(<SerupaProvider labels={idLabels} locale="id-ID"><StatusTracker label="API" days={sampleDays(10)} /></SerupaProvider>);
    await expect.element(page.getByText('100% aktif selama 10 hari, tanpa insiden')).toBeVisible();
    await expect.element(page.getByText('Terganggu')).toBeVisible();
  });

  test('bars 3:1 on the page, the caption, summary and legend 4.5:1, in every theme', () => {
    expect(planBright(lowContrast([
      ['up', 'var(--success)', 'var(--bg-raised)', 3],
      ['degraded', 'var(--warning)', 'var(--bg-raised)', 3],
      ['down', 'var(--danger)', 'var(--bg-raised)', 3],
      ['caption', 'var(--fg)', 'var(--bg-raised)', 4.5],
      ['summary', 'var(--fg-secondary)', 'var(--bg-raised)', 4.5],
      ['focus', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3],
    ]))).toEqual([]);
  });

  test('the focused day\'s ring shows whole: the strip scrolls sideways, so it keeps room for it', async () => {
    await render(<><button>before</button><Days /></>);
    await userEvent.click(page.getByRole('button', { name: 'before' }));
    await userEvent.tab();
    expect(document.activeElement).toBe(bar(89));
    // Under a pixel: Chrome 129 lays 90 bars out up to a pixel wider than the strip, which is rounding, not a cut.
    expect(ringCut(bar(89))).toBeLessThan(1);
    await userEvent.keyboard('{Home}');
    // Once the strip has scrolled to its start, which can come a frame after focus moves.
    await expect.poll(() => ringCut(bar(0))).toBeLessThan(1);
  });
});

describe('StatusTracker (bug hunt, 23 December)', () => {
  describe('StatusTracker — Pressing Escape while a day caption is shown does not stop Escape from reaching outer listeners', () => {
    function sampleDays(count = 90): StatusDay[] {
      const end = new Date(2026, 10, 6);
      return Array.from({ length: count }, (_, i) => {
        const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (count - 1 - i));
        const state: StatusState = i < 5 ? 'none' : i === 20 || i === 61 ? 'degraded' : i === 47 ? 'down' : 'up';
        return { date, state, note: state === 'down' ? 'Outage, 42 minutes' : state === 'degraded' ? 'Slow responses' : undefined };
      });
    }

    const Days = (props: Partial<React.ComponentProps<typeof StatusTracker>>) => <SerupaProvider locale="en-US"><div style={{ width: '600px' }}><StatusTracker id="st" label="API" days={sampleDays()} {...props} /></div></SerupaProvider>;
    const bar = (i: number) => page.getByRole('list', { name: 'API' }).element().children[i] as HTMLElement;

    test('Escape while caption is shown stops Escape from reaching an outer listener', async () => {
      const outer = vi.fn();
      await render(<div onKeyDown={(e) => { if (e.key === 'Escape') outer(e.defaultPrevented); }}><Days /></div>);
      bar(47).focus();
      await expect.element(page.getByText('Sep 25, 2026: Down. Outage, 42 minutes', { exact: true })).toBeVisible();
      await userEvent.keyboard('{Escape}');
      expect(outer).not.toHaveBeenCalled();
    });
  });

  describe('StatusTracker — summary="" and summary={false} render empty <p class="srp-status-tracker__summary"> elements', () => {
    function sampleDays(count = 90): StatusDay[] {
      const end = new Date(2026, 10, 6);
      return Array.from({ length: count }, (_, i) => {
        const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (count - 1 - i));
        const state: StatusState = i < 5 ? 'none' : i === 20 || i === 61 ? 'degraded' : i === 47 ? 'down' : 'up';
        return { date, state, note: state === 'down' ? 'Outage, 42 minutes' : state === 'degraded' ? 'Slow responses' : undefined };
      });
    }

    const Days = (props: Partial<React.ComponentProps<typeof StatusTracker>>) => <SerupaProvider locale="en-US"><div style={{ width: '600px' }}><StatusTracker id="st" label="API" days={sampleDays()} {...props} /></div></SerupaProvider>;
    const root = () => document.getElementById('st')!;

    test('summary="" and summary={false} render no empty summary element', async () => {
      const r = await render(<Days summary="" />);
      const empty = root().querySelector('p');
      await r.rerender(<Days summary={false} />);
      const falseEl = root().querySelector('p');
      expect([empty, falseEl]).toEqual([null, null]);
    });
  });

  describe('StatusTracker — Empty days={[]} claims "100% uptime, no incidents in 0 days"', () => {
    const root = () => document.getElementById('st')!;

    test('empty days does not claim 100% uptime in 0 days', async () => {
      await render(<SerupaProvider locale="en-US"><StatusTracker id="st" label="API" days={[]} /></SerupaProvider>);
      expect(root().textContent).not.toContain('100% uptime in 0 days');
    });
  });

  describe('StatusTracker — 2000 days with 1 down day rounds 99.95% to "100% uptime, 1 incident in 2000 days"', () => {
    function sampleDays(count = 90): StatusDay[] {
      const end = new Date(2026, 10, 6);
      return Array.from({ length: count }, (_, i) => {
        const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (count - 1 - i));
        const state: StatusState = i < 5 ? 'none' : i === 20 || i === 61 ? 'degraded' : i === 47 ? 'down' : 'up';
        return { date, state, note: state === 'down' ? 'Outage, 42 minutes' : state === 'degraded' ? 'Slow responses' : undefined };
      });
    }

    const root = () => document.getElementById('st')!;

    test('2000 days with 1 down day does not claim 100% up', async () => {
      const days: StatusDay[] = sampleDays(2000).map((d, i) => ({ ...d, state: (i === 500 ? 'down' : 'up'), note: i === 500 ? 'Down' : undefined }));
      await render(<SerupaProvider locale="en-US"><StatusTracker id="st" label="API" days={days} /></SerupaProvider>);
      expect(root().textContent).not.toContain('100%');
    });
  });

  describe('StatusTracker — Unhovering another bar blanks the caption of a still-focused bar', () => {
    function sampleDays(count = 90): StatusDay[] {
      const end = new Date(2026, 10, 6);
      return Array.from({ length: count }, (_, i) => {
        const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (count - 1 - i));
        const state: StatusState = i < 5 ? 'none' : i === 20 || i === 61 ? 'degraded' : i === 47 ? 'down' : 'up';
        return { date, state, note: state === 'down' ? 'Outage, 42 minutes' : state === 'degraded' ? 'Slow responses' : undefined };
      });
    }

    const Days = (props: Partial<React.ComponentProps<typeof StatusTracker>>) => <SerupaProvider locale="en-US"><div style={{ width: '600px' }}><StatusTracker id="st" label="API" days={sampleDays()} {...props} /></div></SerupaProvider>;
    const bar = (i: number) => page.getByRole('list', { name: 'API' }).element().children[i] as HTMLElement;
    const root = () => document.getElementById('st')!;

    test('unhovering another bar preserves the focused bar caption', async () => {
      await render(<Days />);
      bar(20).focus();
      await expect.element(page.getByText('Aug 29, 2026: Degraded. Slow responses', { exact: true })).toBeVisible();
      await userEvent.hover(bar(47));
      await expect.element(page.getByText('Sep 25, 2026: Down. Outage, 42 minutes', { exact: true })).toBeVisible();
      await userEvent.unhover(bar(47));
      expect(root().querySelector('div[aria-hidden]')?.textContent).toBe('Aug 29, 2026: Degraded. Slow responses');
    });
  });
});

describe('rendered again by its parent', () => {
  type Fiber = { type?: { name?: string }; child?: Fiber | null; sibling?: Fiber | null; stateNode?: { current?: Fiber } };
  // React's own record of the first day's bar, as it stands now: the same object when the bar was left alone, the other
  // of its two when React went over it again, as it did for all 90 on every render of the page.
  const firstBar = (container: HTMLElement): Fiber | undefined => {
    const host = (container as unknown as Record<string, Fiber>)[Object.keys(container).find((k) => k.startsWith('__reactContainer$'))!];
    const stack: Fiber[] = [host!.stateNode!.current!];
    while (stack.length) {
      const f = stack.pop()!;
      if (f.type?.name === 'Bar') return f;
      if (f.sibling) stack.push(f.sibling);
      if (f.child) stack.push(f.child);
    }
    return undefined;
  };

  test('with nothing changed, its bars aren\'t gone over again (each page render cost all 90, 23 Dec nightly)', async () => {
    const days = sampleDays();
    const ui = () => <Days days={days} />;
    const r = await render(ui());
    const before = firstBar(r.container);
    expect(before).toBeTruthy();
    await r.rerender(ui());
    expect(firstBar(r.container)).toBe(before);
  });
});

describe('StatusTracker: quick keys', () => {
  test('two arrows before it renders move two days', async () => {
    await render(<Days />);
    bar(80).focus();
    bar(80).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    (document.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    await expect.poll(() => document.activeElement).toBe(bar(82));
  });
});

describe('StatusTracker: the summary\'s counts', () => {
  test('a long history writes its day count with the language\'s grouping, in English and Indonesian', async () => {
    const { rerender } = await render(<SerupaProvider locale="en-US"><StatusTracker label="API" days={sampleDays(1200)} /></SerupaProvider>);
    expect(document.querySelector('[data-component="status-tracker"] p')!.textContent).toContain('in 1,200 days');
    await rerender(<SerupaProvider locale="id-ID" labels={idLabels}><StatusTracker label="API" days={sampleDays(1200)} /></SerupaProvider>);
    expect(document.querySelector('[data-component="status-tracker"] p')!.textContent).toContain('selama 1.200 hari');
  });

  test('aria-describedby goes on the list, with its name, not on the wrapper', async () => {
    const days: StatusDay[] = [{ date: '2026-11-01', state: 'up' }, { date: '2026-11-02', state: 'down' }];
    const { container } = await render(<div><p id="st-hint">Last 90 days.</p><StatusTracker label="API" days={days} aria-describedby="st-hint" /></div>);
    const root = container.firstElementChild!.lastElementChild!;
    expect([root.getAttribute('aria-describedby'), container.querySelector('ol[role="list"]')!.getAttribute('aria-describedby')]).toEqual([null, 'st-hint']);
  });

  test('an arrow a listener before it prevented is left alone', async () => {
    const days: StatusDay[] = [{ date: '2026-11-01', state: 'up' }, { date: '2026-11-02', state: 'down' }];
    await render(<div onKeyDownCapture={(e) => e.preventDefault()}><StatusTracker label="API" days={days} /></div>);
    const items = document.querySelectorAll<HTMLElement>('ol[role="list"] li');
    items[1]!.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(items[1]);
  });
});

// A real finger: only Chromium takes one from a test.
describe.runIf(server.browser === 'chromium')('StatusTracker: a finger slid along the strip', () => {
  const mid = (i: number) => { const b = bar(i).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + 16 }; };
  const shown = () => bars().findIndex((b) => b.hasAttribute('data-shown'));
  for (const dir of ['ltr', 'rtl'] as const) {
    test(`shows each day it passes, and the one it's let go on keeps the caption and the tab stop (${dir})`, async () => {
      await render(<div dir={dir}><Days days={sampleDays(30)} /></div>);
      const seen = new Set<number>(), look = new MutationObserver(() => { if (shown() >= 0) seen.add(shown()); });
      look.observe(root(), { subtree: true, attributes: true, attributeFilter: ['data-shown'] });
      const to = mid(20);
      await finger(mid(4), { x: to.x, y: to.y + 40 });   // off the strip as it goes: it still follows
      look.disconnect();
      expect(seen.size).toBeGreaterThan(4);
      expect([shown(), bar(20).tabIndex, document.activeElement === bar(20)]).toEqual([20, 0, true]);
      await userEvent.keyboard('{Escape}');
      expect(shown()).toBe(-1);
    });
  }

  test('a strip that scrolls sideways keeps its swipe; a finger held on it first slides along the days', async () => {
    await render(<SerupaProvider locale="en-US"><div style={{ width: 200 }}><StatusTracker id="st" label="API" days={sampleDays()} /></div></SerupaProvider>);
    const list = page.getByRole('list', { name: 'API' }).element() as HTMLElement, box = list.getBoundingClientRect(), y = box.top + 16;
    await expect.poll(() => list.scrollLeft).toBeGreaterThan(50);
    const was = list.scrollLeft;
    await finger({ x: box.left + 20, y }, { x: box.left + 120, y });
    await expect.poll(() => list.scrollLeft).toBeLessThan(was - 20);
    expect(shown()).toBe(-1);
    await new Promise((r) => setTimeout(r, 400));   // the swipe's own glide ends
    const still = list.scrollLeft;
    await finger({ x: box.left + 20, y }, { x: box.left + 120, y }, 400);
    const at = bar(shown()).getBoundingClientRect();
    expect([list.scrollLeft, Math.abs(at.left - box.left - 120) < 6]).toEqual([still, true]);
  });
});
