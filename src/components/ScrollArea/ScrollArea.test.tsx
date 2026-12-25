import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { commands, page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css } from '../../../tools/test/vitest/helpers';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';
import { ScrollArea } from './ScrollArea';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const rows = (n: number) => Array.from({ length: n }, (_, i) => <p key={i} style={{ margin: 0, height: 40 }}>Row {i + 1}</p>);

// Keyboard scrolling is smooth: wait for it to stop before reading where it ended.
const settle = async (at: () => number) => { let was = NaN, now = at(); while (was !== now) { was = now; await new Promise((r) => setTimeout(r, 120)); now = at(); } return now; };

describe('ScrollArea', () => {
  test('renders a <div>; ref, className and other props reach it', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<ScrollArea id="x" ref={ref} className="extra" data-x="y">Hello</ScrollArea>);
    const e = el('x');
    expect([e.tagName, e.textContent, ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual(['DIV', 'Hello', true, 'srp-scroll-area srp-scroll-area--vertical extra', 'y', 'scroll-area']);
  });

  test('while its content overflows it is a Tab stop and a region named by aria-label; when it fits, neither', async () => {
    const { rerender } = await render(<><button>Before</button><ScrollArea id="s" aria-label="Recent activity" style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea></>);
    await expect.element(page.getByRole('region', { name: 'Recent activity' })).toBeInTheDocument();
    await userEvent.click(page.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    expect(document.activeElement === el('s')).toBe(true);
    await rerender(<><button>Before</button><ScrollArea id="s" aria-label="Recent activity" style={{ maxHeight: 100 }}>{rows(1)}</ScrollArea></>);
    // Focus stays on it (tabindex -1) until it leaves; then it's a plain div.
    await expect.poll(() => el('s').getAttribute('tabindex')).toBe('-1');
    await userEvent.click(page.getByRole('button', { name: 'Before' }));
    await expect.poll(() => el('s').getAttribute('role')).toBe(null);
    expect([el('s').hasAttribute('tabindex'), el('s').hasAttribute('aria-label')]).toEqual([false, false]);
  });

  test('once it has focus, the arrow keys scroll it a step, Page Down and Page Up a page, End and Home to the end and the start', async () => {
    await render(<ScrollArea id="s" aria-label="List" style={{ maxHeight: 100 }}>{rows(40)}</ScrollArea>);
    const s = el('s'), top = () => s.scrollTop;
    s.focus();
    await userEvent.keyboard('{ArrowDown}');
    const step = await settle(top);
    expect(step).toBeGreaterThan(0);
    await userEvent.keyboard('{ArrowUp}');
    expect(await settle(top)).toBe(0);
    await userEvent.keyboard('{PageDown}');
    const down = await settle(top);
    expect(down).toBeGreaterThan(step);
    await userEvent.keyboard('{PageUp}');
    expect(await settle(top)).toBe(0);
    await userEvent.keyboard('{End}');
    expect(await settle(top)).toBeGreaterThanOrEqual(s.scrollHeight - s.clientHeight - 1);
    await userEvent.keyboard('{Home}');
    expect(await settle(top)).toBe(0);
  });

  test('with no name of its own it is named "Scrolling content", in the provider\'s language', async () => {
    const { rerender } = await render(<ScrollArea style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea>);
    await expect.element(page.getByRole('region', { name: 'Scrolling content' })).toBeInTheDocument();
    await rerender(<SerupaProvider labels={idLabels}><ScrollArea style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea></SerupaProvider>);
    await expect.element(page.getByRole('region', { name: 'Konten bergulir' })).toBeInTheDocument();
    await rerender(<><h2 id="h">Log</h2><ScrollArea aria-labelledby="h" style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea></>);
    await expect.element(page.getByRole('region', { name: 'Log' })).toBeInTheDocument();
  });

  test('horizontal scrolls sideways only; both scrolls either way', async () => {
    const { rerender } = await render(<ScrollArea id="s" orientation="horizontal" aria-label="Row" style={{ width: 200 }}><div style={{ width: 600, height: 20 }} /></ScrollArea>);
    expect([css(el('s')).overflowX, css(el('s')).overflowY]).toEqual(['auto', 'hidden']);
    await expect.element(page.getByRole('region', { name: 'Row' })).toBeInTheDocument();
    await rerender(<ScrollArea id="s" orientation="both" aria-label="Row" style={{ width: 200 }}><div style={{ width: 600, height: 20 }} /></ScrollArea>);
    expect([css(el('s')).overflowX, css(el('s')).overflowY]).toEqual(['auto', 'auto']);
  });

  test('fade: masks the edge with more past it, and neither edge once it fits', async () => {
    const { rerender } = await render(<ScrollArea id="s" fade aria-label="List" style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea>);
    const cls = () => [el('s').classList.contains('srp-scroll-area--more-start'), el('s').classList.contains('srp-scroll-area--more-end')];
    await expect.poll(cls).toEqual([false, true]);
    expect(css(el('s')).maskImage).toContain('linear-gradient');
    el('s').scrollTop = 120;
    await expect.poll(cls).toEqual([true, true]);
    el('s').scrollTop = 10000;
    await expect.poll(cls).toEqual([true, false]);
    await rerender(<ScrollArea id="s" fade aria-label="List" style={{ maxHeight: 100 }}>{rows(1)}</ScrollArea>);
    await expect.poll(cls).toEqual([false, false]);
    expect(css(el('s')).maskImage).toBe('none');
  });

  test('fade: a control scrolled to (focus, scrollIntoView with "nearest", as Firefox and WebKit do on Tab) stops clear of the fade, not in it', async () => {
    await render(<ScrollArea id="sf" fade aria-label="Links" style={{ maxHeight: 120 }}>
      {Array.from({ length: 10 }, (_, i) => <p key={i} style={{ margin: 0, height: 40 }}><a href={'#r' + i} id={'sf' + i}>Row {i + 1}</a></p>)}
    </ScrollArea>);
    await expect.poll(() => el('sf').classList.contains('srp-scroll-area--more-end')).toBe(true);
    el('sf3').scrollIntoView({ block: 'nearest' });   // the fourth row starts at 120px, under the box's end
    const box = el('sf').getBoundingClientRect(), row = el('sf3').getBoundingClientRect();
    expect(box.bottom - row.bottom).toBeGreaterThanOrEqual(32 - 1);   // the 32px fade's room left below it
  });

  test('fade: content that grows while it already scrolls (rows added, a row that wraps once a font loads) fades the end again', async () => {
    const { rerender } = await render(<ScrollArea id="g" fade aria-label="List" style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea>);
    const cls = () => [el('g').classList.contains('srp-scroll-area--more-start'), el('g').classList.contains('srp-scroll-area--more-end')];
    el('g').scrollTop = 10000;
    await expect.poll(cls).toEqual([true, false]);
    await rerender(<ScrollArea id="g" fade aria-label="List" style={{ maxHeight: 100 }}>{rows(20)}</ScrollArea>);
    await expect.poll(cls).toEqual([true, true]);
    el('g').scrollTop = 10000;
    await expect.poll(cls).toEqual([true, false]);
    (el('g').lastElementChild as HTMLElement).style.height = '200px';   // no render: only its size changes
    await expect.poll(cls).toEqual([true, true]);
  });

  test('the scrollbar thumb reads 1.3:1 or more on the surface (border, soft by design), and the focus ring 3:1, in every theme', async () => {
    await render(<div id="bg" style={{ background: 'var(--bg-raised)' }}><ScrollArea id="s" aria-label="List" style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea></div>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const thumb = css(el('s')).scrollbarColor.split(/\s(?![^(]*\))/)[0]!;
      expect(contrast(thumb, css(el('bg')).backgroundColor), th + ' thumb').toBeGreaterThanOrEqual(1.3);
      el('s').focus();
      expect(contrast(css(el('s')).outlineColor, css(el('bg')).backgroundColor), th + ' ring').toBeGreaterThanOrEqual(3);
    }
    document.documentElement.removeAttribute('data-theme');
  });
});

describe('ScrollArea in print', () => {
  test('printed, a vertical ScrollArea shows all of its content, not only the part scrolled into view; on screen it still scrolls', async () => {
    await render(<ScrollArea id="p" aria-label="Policy" style={{ height: 120 }}>{rows(30)}</ScrollArea>);
    const box = el('p');
    expect(Math.round(box.getBoundingClientRect().height)).toBe(120);
    await commands.printMedia(true);
    try {
      expect([Math.round(box.getBoundingClientRect().height) >= 1200, box.scrollHeight - box.clientHeight <= 1, getComputedStyle(box).maskImage]).toEqual([true, true, 'none']);
    } finally { await commands.printMedia(false); }
    expect(Math.round(box.getBoundingClientRect().height)).toBe(120);
  });
});

describe('ScrollArea (audit, 19 December)', () => {
  test('vertical ScrollArea with only clipped horizontal overflow is not a focusable region', async () => {
    await render(
      <ScrollArea id="sa-hx" orientation="vertical" aria-label="Box" style={{ width: 200, maxHeight: 200 }}>
        <div style={{ width: 500, height: 40 }}>Wide content clipped by overflow-x: hidden</div>
      </ScrollArea>
    );
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(undefined))));
    expect(el('sa-hx').getAttribute('role')).toBeNull();
    expect(el('sa-hx').hasAttribute('tabindex')).toBe(false);
  });
});

// Gemini's bug hunt of 24 December: each test failed on main before its fix.
describe('ScrollArea: Gemini, 24 December (1)', () => {
  const el = (id: string) => document.getElementById(id) as HTMLElement;

  describe('ScrollArea', () => {
    test('switching orientation from vertical to horizontal updates role and tabIndex', async () => {
      const { rerender } = await render(
        <ScrollArea id="sa-ori" orientation="vertical" aria-label="Wide" style={{ width: 200, maxHeight: 200 }}>
          <div style={{ width: 500, height: 40 }}>Wide content</div>
        </ScrollArea>,
      );
      await expect.poll(() => el('sa-ori').getAttribute('role')).toBeNull();
      await rerender(
        <ScrollArea id="sa-ori" orientation="horizontal" aria-label="Wide" style={{ width: 200, maxHeight: 200 }}>
          <div style={{ width: 500, height: 40 }}>Wide content</div>
        </ScrollArea>,
      );
      await expect.poll(() => el('sa-ori').getAttribute('role'), { timeout: 500 }).toBe('region');
      expect(el('sa-ori').tabIndex).toBe(0);
    });
  });
});

// Gemini's bug hunt of 24 December: each test failed on main before its fix.
describe('ScrollArea: Gemini, 24 December (2)', () => {
  const el = (id: string) => document.getElementById(id) as HTMLElement;
  const rows = (n: number) => Array.from({ length: n }, (_, i) => <p key={i} style={{ margin: 0, height: 40 }}>Row {i + 1}</p>);

  describe('ScrollArea', () => {
    test('consumer role="log" is not overwritten with role="region" when content overflows', async () => {
      await render(
        <ScrollArea id="sa-log" role="log" aria-label="Build output" style={{ maxHeight: 100 }}>
          {rows(10)}
        </ScrollArea>,
      );
      await expect.poll(() => el('sa-log').hasAttribute('tabindex')).toBe(true);
      expect(el('sa-log').getAttribute('role')).toBe('log');
    });

    test('consumer tabIndex={-1} is not overwritten with tabIndex={0} when content overflows', async () => {
      await render(
        <ScrollArea id="sa-tab" tabIndex={-1} aria-label="Programmatic" style={{ maxHeight: 100 }}>
          {rows(10)}
        </ScrollArea>,
      );
      await expect.poll(() => el('sa-tab').getAttribute('role')).toBe('region');
      expect(el('sa-tab').tabIndex).toBe(-1);
    });
  });
});

describe('bug hunt s5', () => {
  test('focused while it scrolls, then its content shrinks to fit: keyboard focus stays on it rather than dropping to the page', async () => {
    const { rerender } = await render(<><button>Before</button><ScrollArea id="s" aria-label="Results" style={{ maxHeight: 100 }}>{rows(10)}</ScrollArea><button>After</button></>);
    await expect.element(page.getByRole('region', { name: 'Results' })).toBeInTheDocument();
    await userEvent.click(page.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    expect(document.activeElement === el('s')).toBe(true);
    await rerender(<><button>Before</button><ScrollArea id="s" aria-label="Results" style={{ maxHeight: 100 }}>{rows(1)}</ScrollArea><button>After</button></>);
    await expect.poll(() => el('s').classList.length).toBeGreaterThan(0);
    await new Promise((r) => setTimeout(r, 100));
    expect(document.activeElement === document.body).toBe(false);
  });
});
