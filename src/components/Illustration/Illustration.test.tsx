import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { THEMES, contrast, css } from '../../../tools/test/vitest/helpers';
import { Illustration } from './Illustration';
import { EmptyState } from '../EmptyState/EmptyState';

const el = (id: string) => document.getElementById(id) as unknown as SVGSVGElement;
// A tone's line, by the class each <path> carries (the picture has no roles inside to find them by).
const tone = (svg: Element, name: string) => [...svg.querySelectorAll('path')].find((p) => p.getAttribute('class') === 'srp-illustration__' + name)!;
const NAMES = ['empty', 'search', 'error', 'offline', 'no-access', 'success'] as const;

describe('Illustration', () => {
  test('renders an <svg>; ref, className and other props reach it', async () => {
    const ref = React.createRef<SVGSVGElement>();
    await render(<Illustration id="x" ref={ref} className="extra" data-x="y" />);
    const e = el('x');
    expect([e.tagName, ref.current === e, e.getAttribute('class'), e.dataset.x, e.dataset.component, e.dataset.name]).toEqual(['svg', true, 'srp-illustration extra', 'y', 'illustration', 'empty']);
  });

  test('is hidden from screen readers by default, and an image with its name given a label', async () => {
    await render(<><Illustration id="a" /><Illustration id="b" name="offline" label="You're offline" /></>);
    expect([el('a').getAttribute('aria-hidden'), el('a').getAttribute('role'), el('a').getAttribute('focusable')]).toEqual(['true', null, 'false']);
    expect([el('b').getAttribute('aria-hidden'), el('b').getAttribute('role'), el('b').getAttribute('aria-label')]).toEqual([null, 'img', "You're offline"]);
  });

  test('draws each picture, and an unknown name falls back to empty', async () => {
    await render(<>{NAMES.map((n) => <Illustration key={n} id={n} name={n} />)}<Illustration id="u" name={'nope' as 'empty'} /></>);
    const drawn = NAMES.map((n) => tone(el(n), 'ink').getAttribute('d'));
    expect(new Set(drawn).size).toBe(NAMES.length);
    // Every dot is inside the 80 by 60 grid, and the drawing fills most of it.
    for (const n of NAMES) {
      const box = el(n).getBBox();
      expect(box.x >= 0 && box.y >= -0.5 && box.x + box.width <= 80 && box.y + box.height <= 60.5, n + ' stays in its grid').toBe(true);
      expect(box.width * box.height, n + ' fills its grid').toBeGreaterThan(80 * 60 * 0.6);
    }
    expect(el('u').dataset.name).toBe('empty');
  });

  test('sm, md and lg are 80, 160 and 240px wide at 4:3, one, two and three pixels a dot', async () => {
    await render(<><Illustration id="s" size="sm" /><Illustration id="m" /><Illustration id="l" size="lg" /></>);
    expect(['s', 'm', 'l'].map((id) => { const r = el(id).getBoundingClientRect(); return [r.width, r.height]; })).toEqual([[80, 60], [160, 120], [240, 180]]);
  });

  test('its outline or its light parts read 3:1 on the surface in every theme', async () => {
    await render(<div id="bg" style={{ background: 'var(--bg-raised)' }}><Illustration id="c" name="search" /></div>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(document.getElementById('bg')).backgroundColor;
      expect(Math.max(...['ink', 'paper'].map((t) => contrast(css(tone(el('c'), t)).stroke, bg))), th).toBeGreaterThanOrEqual(3);
    }
  });

  test('--illustration-accent recolors every tone mixed from it, and leaves the paper', async () => {
    await render(<><Illustration id="a" /><Illustration id="b" style={{ '--illustration-accent': 'rgb(220 38 38)' } as React.CSSProperties} /></>);
    const strokes = (id: string) => ['ink', 'deep', 'main', 'soft', 'light', 'paper'].map((t) => css(tone(el(id), t)).stroke);
    const a = strokes('a'), b = strokes('b');
    expect(a.map((c, i) => c === b[i])).toEqual([false, false, false, false, false, true]);
    expect(b[2]).toBe('rgb(220, 38, 38)');
  });

  test('sits in an EmptyState icon slot at its own size, without the circle', async () => {
    await render(<EmptyState id="e" icon={<Illustration id="i" name="search" />} title="No results" />);
    const slot = el('i').parentElement as HTMLElement;
    expect([slot.classList.contains('srp-empty-state__icon--custom'), slot.getBoundingClientRect().width, css(slot).backgroundColor]).toEqual([true, 160, 'rgba(0, 0, 0, 0)']);
  });
});

describe('rendered again by its parent', () => {
  type Fiber = { type?: unknown; child?: Fiber | null; sibling?: Fiber | null; stateNode?: { current?: Fiber } };
  // React's own record of the picture's first line, as it stands now: the same object when the drawing was left
  // alone, the other of its two when React drew it again, as it did on every render of the page (24 Dec nightly).
  const firstLine = (container: HTMLElement): Fiber | undefined => {
    const host = (container as unknown as Record<string, Fiber>)[Object.keys(container).find((k) => k.startsWith('__reactContainer$'))!];
    const stack: Fiber[] = [host!.stateNode!.current!];
    while (stack.length) {
      const f = stack.pop()!;
      if (f.type === 'path') return f;
      if (f.sibling) stack.push(f.sibling);
      if (f.child) stack.push(f.child);
    }
    return undefined;
  };

  test('with nothing changed, the drawing isn\'t worked out and drawn again', async () => {
    const ui = () => <Illustration id="x" name="empty" />;
    const r = await render(ui());
    const before = firstLine(r.container);
    expect(before).toBeTruthy();
    await r.rerender(ui());
    expect(firstLine(r.container)).toBe(before);
  });

  test('a new picture is still drawn', async () => {
    const r = await render(<Illustration id="x" name="empty" />);
    const d = tone(el('x'), 'ink').getAttribute('d');
    await r.rerender(<Illustration id="x" name="search" />);
    expect(tone(el('x'), 'ink').getAttribute('d')).not.toBe(d);
  });
});

describe('Illustration: Gemini, 26 December', () => {
  test('AUD-001: named by its own aria-label or aria-labelledby, it is an image, not hidden; a blank label stays decorative', async () => {
    await render(<><Illustration id="i-al" name="empty" aria-label="Empty box" /><span id="i-name">Empty box</span><Illustration id="i-by" name="empty" aria-labelledby="i-name" /><Illustration id="i-blank" name="empty" label="  " /></>);
    const look = (id: string) => [el(id).getAttribute('role'), el(id).hasAttribute('aria-hidden')];
    expect([look('i-al'), look('i-by'), look('i-blank')]).toEqual([['img', false], ['img', false], [null, true]]);
  });
});
