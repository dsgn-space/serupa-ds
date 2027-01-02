import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render as draw } from 'vitest-browser-react';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { commands, page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, withMotion } from '../../../tools/test/vitest/helpers';
import { Chart, markerPath, niceTicks } from './Chart';
import { Card } from '../Card/Card';

// The tests read the numbers as en-US writes them; the second-language runs (ar-EG's digits) would write them otherwise.
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
const render = (ui: React.ReactNode) => draw(ui, { wrapper: EnUS });
const el = (id: string) => document.getElementById(id) as HTMLElement;
const CATS = ['Jan', 'Feb', 'Mar', 'Apr'];
const TWO = [{ name: 'Visitors', values: [10, 20, null, 40] }, { name: 'Sign-ups', values: [1, 2, 3, 4] }];
const focused = () => document.activeElement?.getAttribute('aria-label');
// Tab into the chart from a button just before it (tabTo's stand-in can't go inside an SVG).
async function tabIn(chart: Element = document.querySelector('figure[data-component="chart"]')!) {
  const from = document.createElement('button');
  chart.before(from);
  try { from.focus(); await userEvent.tab(); await userEvent.tab(); } finally { from.remove(); }   // the button, then the plot
}

describe('Chart', () => {
  test('beside a long toggle in a narrow box, a short title stays on one line and the toggle shows all its words', async () => {
    await draw(<SerupaProvider locale="id" labels={idLabels}><div style={{ width: 230 }}><Chart id="narrow" title="Readings" categories={CATS} series={TWO} /></div></SerupaProvider>);
    expect(el('narrow').querySelector('figcaption')!.getBoundingClientRect().height).toBeLessThan(25);
    const label = page.getByRole('button', { name: idLabels.chartShowTable }).element();
    expect([...label.querySelectorAll('span'), label].every((x) => x.scrollWidth <= x.clientWidth + 1 || css(x).display === 'inline')).toBe(true);
  });

  test('a heatmap with no series yet draws its category labels at real positions, not NaN', async () => {
    const errors = vi.spyOn(console, 'error');
    await render(<Chart id="hm" type="heatmap" title="Visits" categories={['Mon', 'Tue', 'Wed']} series={[]} />);
    expect([...el('hm').querySelectorAll('text')].map((t) => t.getAttribute('x')).filter((x) => x === 'NaN')).toEqual([]);
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  test('the key sets a numeric series name (a year) in tabular figures, so keys of years line up', async () => {
    await render(<Chart title="Visitors" categories={CATS} series={[{ name: '2025', values: [1, 2, 3, 4] }, { name: '2026', values: [2, 3, 4, 5] }]} />);
    expect([...document.querySelectorAll('li')].filter((li) => /^202[56]/.test(li.textContent)).map((k) => css(k).fontVariantNumeric)).toEqual(['tabular-nums', 'tabular-nums']);
  });

  test('it prints its colors, even with background graphics off, in every supported browser', async () => {
    await render(<Chart id="c" title="Visitors" categories={CATS} series={TWO} />);
    // Chrome before 136 has only the prefixed property, which the CSS sets too.
    const exact = (e: Element) => { const c = getComputedStyle(e) as CSSStyleDeclaration & { webkitPrintColorAdjust?: string }; return c.printColorAdjust ?? c.webkitPrintColorAdjust; };
    await commands.printMedia(true);
    try {
      expect(exact(el('c'))).toBe('exact');
    } finally { await commands.printMedia(false); }
  });

  test('a <figure> named by its title; ref, className and other props reach it', async () => {
    const ref = React.createRef<HTMLElement>();
    await render(<Chart id="c" ref={ref} className="extra" data-x="y" title="Visitors" categories={CATS} series={TWO} />);
    const e = el('c');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component, e.dataset.type]).toEqual(['FIGURE', true, 'srp-chart srp-chart--line extra', 'y', 'chart', 'line']);
    await expect.element(page.getByRole('figure', { name: 'Visitors' })).toBeInTheDocument();
  });

  test('the plot is a group named by its kind, described by a summary of the series', async () => {
    await render(<Chart title="Visitors" categories={CATS} series={TWO} />);
    const plot = page.getByRole('group', { name: 'Line chart' });
    await expect.element(plot).toHaveAccessibleDescription('Line chart, 2 series, 4 points from Jan to Apr. Visitors: lowest 10 in Jan, highest 40 in Apr. Sign-ups: lowest 1 in Jan, highest 4 in Apr.');
  });

  test('every point with a value is named with its series, category and value; a missing one has none', async () => {
    await render(<Chart title="Visitors" categories={CATS} series={TWO} />);
    const names = [...document.querySelectorAll('g[role="group"] > [role="img"]')].map((p) => [p.getAttribute('role'), p.getAttribute('aria-label')].join(' '));
    expect(names).toEqual(['img Visitors, Jan: 10', 'img Visitors, Feb: 20', 'img Visitors, Apr: 40', 'img Sign-ups, Jan: 1', 'img Sign-ups, Feb: 2', 'img Sign-ups, Mar: 3', 'img Sign-ups, Apr: 4']);
    await render(<Chart title="One" categories={CATS} series={[TWO[1]!]} />);
    expect(document.querySelectorAll('figure[data-component="chart"]')[1]!.querySelector('g[role="group"] > [role="img"]')!.getAttribute('aria-label')).toBe('Jan: 1');
  });

  test('one tab stop; arrows move along a series and across series, skipping gaps; Home and End', async () => {
    await render(<><button>before</button><Chart title="Visitors" categories={CATS} series={TWO} /><button>after</button></>);
    expect(document.querySelectorAll('g[role="group"] > [tabindex="0"]').length).toBe(1);
    await userEvent.click(page.getByRole('button', { name: 'before' }));
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement?.textContent).toBe('Show as table');
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe('Visitors, Jan: 10');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(focused()).toBe('Visitors, Apr: 40');   // Mar has no value
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Sign-ups, Apr: 4');
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Sign-ups, Mar: 3');
    await userEvent.keyboard('{ArrowUp}');
    expect(focused()).toBe('Sign-ups, Mar: 3');    // Visitors has no Mar
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('Sign-ups, Jan: 1');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Sign-ups, Apr: 4');
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement?.textContent).toBe('after');
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(focused()).toBe('Sign-ups, Apr: 4');     // back to the point it left
  });

  test('right to left: the first category is on the right, and ArrowLeft moves on', async () => {
    await render(<div dir="rtl"><Chart title="Visitors" categories={CATS} series={TWO} /></div>);
    const pts = [...document.querySelectorAll('svg[aria-describedby] g[role="group"]')[0]!.querySelectorAll('g[role="group"] > [role="img"]')].map((p) => p.getBoundingClientRect().x);
    expect(pts[0]).toBeGreaterThan(pts[1]!);
    await tabIn();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Visitors, Feb: 20');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Visitors, Jan: 10');
  });

  test('dark: the gap around bars is the fill behind the chart, the page\'s or a Card\'s, not a lighter outline on the page', async () => {
    const bars = (id: string) => <Chart id={id} type="bar" title="B" categories={CATS} series={TWO} />;
    await render(<div data-theme="blue-dark" id="dark-page">{bars('c-page')}<Card>{bars('c-card')}</Card></div>);
    const gap = (id: string) => css(el(id).querySelector('g[role="group"] > [role="img"]')).stroke;
    expect([gap('c-page'), gap('c-card')]).toEqual([css(el('dark-page')).backgroundColor, css(el('c-card').closest('[data-component=card]')).backgroundColor]);
    expect(gap('c-page')).not.toBe(gap('c-card'));
  });

  test('a focused point shows its category\'s values beside it, and the focus ring', async () => {
    // A control after the chart, so Tab lands in the page: off the end of the test's frame, Firefox keeps the point
    // focused in its own document and nothing blurs.
    await render(<><Chart title="Visitors" categories={CATS} series={TWO} /><button type="button" id="after">After</button></>);
    const first = document.querySelector('g[role="group"] > [tabindex="0"]') as HTMLElement;
    await tabIn();
    expect(document.activeElement).toBe(first);
    const tip = document.querySelector('svg[aria-describedby] + div') as HTMLElement;
    expect([tip.getAttribute('aria-hidden'), tip.textContent]).toEqual(['true', 'JanVisitors10Sign-ups1']);
    const probe = document.body.appendChild(document.createElement('span'));
    probe.style.color = 'var(--srp-focus-ring, var(--fg-accent))';
    const ring = document.querySelector('svg[aria-describedby] > :is(circle, rect)') as SVGElement;
    expect([css(ring).stroke, css(ring).strokeWidth]).toEqual([css(probe).color, '3px']);
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(document.getElementById('after'));
    expect(document.querySelector('svg[aria-describedby] > :is(circle, rect)')).toBeNull();
    probe.remove();
  });

  test('right to left: the tip sits beside the point, not stretched to the right edge (GR145)', async () => {
    await render(<div dir="rtl" style={{ width: 390 }}><Chart title="Visitors" categories={CATS} series={TWO} /></div>);
    const frame = (document.querySelector('svg[aria-describedby]') as SVGElement).parentElement!.getBoundingClientRect();
    await tabIn();
    for (const key of ['', '{End}']) {
      if (key) await userEvent.keyboard(key);
      const point = (document.activeElement as Element).getBoundingClientRect();
      const tip = (document.querySelector('svg[aria-describedby] + div') as HTMLElement).getBoundingClientRect();
      // Beside it: wholly on one side of the point, and not reaching to the frame's right edge unless it must.
      expect(tip.right <= point.left || tip.left >= point.right).toBe(true);
      expect(tip.width).toBeLessThan(frame.width / 2);
    }
  });

  test('a narrow chart: long names and values wrap inside the tip, which never covers the point (GR146)', async () => {
    const eur = (v: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(v);
    const series = [{ name: 'Besucherinnen und Besucher', values: [1200000, 1500000, 900000, 1100000] }, { name: 'Sign-ups', values: [1200, 900, 1500, 1300] }];
    await render(<div style={{ width: 320 }}><Chart title="Visitors" categories={CATS} series={series} formatValue={eur} /></div>);
    await tabIn();
    for (const key of ['', '{ArrowRight}', '{End}']) {
      if (key) await userEvent.keyboard(key);
      const point = (document.activeElement as Element).getBoundingClientRect();
      const el = document.querySelector('svg[aria-describedby] + div') as HTMLElement;
      const tip = el.getBoundingClientRect();
      expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
      const apart = tip.right <= point.left || tip.left >= point.right || tip.bottom <= point.top || tip.top >= point.bottom;
      expect(apart).toBe(true);
    }
  });

  test('Escape hides the tip, focused or hovered, without moving focus; the next point shows it again (GR156)', async () => {
    await render(<Chart title="Visitors" categories={CATS} series={TWO} />);
    const tip = () => document.querySelector('svg[aria-describedby] + div');
    await tabIn();
    expect([focused(), tip() != null]).toEqual(['Visitors, Jan: 10', true]);
    await userEvent.keyboard('{Escape}');
    expect([focused(), tip()]).toEqual(['Visitors, Jan: 10', null]);
    await userEvent.keyboard('{ArrowRight}');
    expect([focused(), tip()?.textContent]).toEqual(['Visitors, Feb: 20', 'FebVisitors20Sign-ups2']);
    (document.activeElement as HTMLElement).blur();
    const pt = document.querySelectorAll('g[role="group"] > [role="img"]')[2] as SVGElement;   // Visitors, Apr (Mar has none)
    await userEvent.hover(pt);
    await expect.poll(() => tip()?.textContent).toBe('AprVisitors40Sign-ups4');
    await userEvent.keyboard('{Escape}');
    expect(tip()).toBeNull();
  });

  test('the pointer over a category shows its values and a line there; leaving hides them', async () => {
    await render(<Chart title="Visitors" categories={CATS} series={TWO} />);
    const pt = document.querySelectorAll('g[role="group"] > [role="img"]')[1] as SVGElement;
    await userEvent.hover(pt);
    await expect.poll(() => document.querySelector('svg[aria-describedby] + div')?.textContent).toBe('FebVisitors20Sign-ups2');
    expect(document.querySelector('svg[aria-describedby] > line')).not.toBeNull();
    await userEvent.unhover(pt);
    await userEvent.hover(page.getByRole('figure').element().querySelector('figcaption')!);
    await expect.poll(() => document.querySelector('svg[aria-describedby] + div')).toBeNull();
  });

  test('the pointer moving across the plot draws the tip and marks the category\'s markers, without drawing every point again', async () => {
    // formatValue is asked for each point drawn (its name says its value), each tick and each row of the tip: with
    // 100 categories in two series, drawing the points again would ask it 200 times more.
    const formatValue = vi.fn((v: number) => String(v));
    const cats = Array.from({ length: 100 }, (_, i) => 'D' + i);
    const two = [{ name: 'A', values: cats.map((_, i) => i) }, { name: 'B', values: cats.map((_, i) => 100 - i) }];
    await render(<Chart title="Daily" categories={cats} series={two} formatValue={formatValue} />);
    const marks = () => [...document.querySelectorAll<SVGElement>('g[role="group"] > [role="img"]')];
    formatValue.mockClear();
    await userEvent.hover(marks()[10]!);
    await expect.poll(() => document.querySelector('svg[aria-describedby] + div')?.textContent).toBe('D10A10B90');
    expect(formatValue.mock.calls.length).toBeLessThan(30);
    expect(marks().filter((m) => m.hasAttribute('data-active')).map((m) => m.getAttribute('aria-label'))).toEqual(['A, D10: 10', 'B, D10: 90']);
    await userEvent.hover(marks()[40]!);
    await expect.poll(() => marks().filter((m) => m.hasAttribute('data-active')).map((m) => m.getAttribute('aria-label'))).toEqual(['A, D40: 40', 'B, D40: 60']);
  });

  test('each series has its own marker shape, in the legend too', async () => {
    await render(<Chart title="Eight" categories={['a', 'b']} series={Array.from({ length: 8 }, (_, s) => ({ name: 'S' + s, values: [s, s + 1] }))} />);
    const shapes = new Set(Array.from({ length: 8 }, (_, s) => markerPath(s, 0, 0, 4)));
    expect(shapes.size).toBe(8);
    const legend = [...document.querySelectorAll('figure ul svg path:last-child')].map((m) => m.getAttribute('d'));
    expect(new Set(legend).size).toBe(8);
    expect(document.querySelector('figure ul')!.getAttribute('aria-hidden')).toBe('true');
  });

  test('bars: one per value, from zero, a pattern on every series after the first; negative bars go down', async () => {
    await render(<Chart type="bar" title="Profit" categories={['Q1', 'Q2']} series={[{ name: 'A', values: [10, -5] }, { name: 'B', values: [4, 8] }]} />);
    const bars = [...document.querySelectorAll('g[role="group"] > rect')] as SVGRectElement[];
    expect(bars.length).toBe(4);
    const base = document.querySelector('svg[aria-describedby] > g[aria-hidden] > line')!.getBoundingClientRect().y;
    const [up, down] = [bars[0]!.getBoundingClientRect(), bars[1]!.getBoundingClientRect()];
    expect(Math.abs(up.bottom - base)).toBeLessThan(1.5);
    expect(Math.abs(down.top - base)).toBeLessThan(1.5);
    expect([bars[0]!.getAttribute('fill'), bars[2]!.getAttribute('fill')?.startsWith('url(#')]).toEqual([null, true]);
  });

  test('area: a line with the space under it filled down to zero, a filled shape per series, named "Area chart"', async () => {
    await render(<Chart type="area" title="Visits" categories={CATS} series={TWO} />);
    await expect.element(page.getByRole('group', { name: 'Area chart' })).toBeInTheDocument();
    expect(document.querySelector('figure')!.dataset.type).toBe('area');
    const marks = [...document.querySelectorAll('[role="img"]')].map((m) => m.getAttribute('aria-label'));
    expect(marks).toContain('Visitors, Feb: 20');
    // The filled shapes come before the series, so the lines and markers are drawn over them.
    const groups = [...document.querySelectorAll('svg[aria-describedby] > g[aria-hidden]')];
    const fills = [...groups[groups.length - 1]!.querySelectorAll('path')];
    expect(fills).toHaveLength(2);
    // A missing value breaks the first series' shape in two.
    expect(fills[0]!.getAttribute('d')!.match(/M/g)).toHaveLength(2);
    const base = groups[1]!.querySelector('line')!.getBoundingClientRect().y;
    expect(Math.abs(fills[1]!.getBoundingClientRect().bottom - base)).toBeLessThan(1.5);
  });

  test('area, stacked: each series stands on the one before it, and its points still say their own value', async () => {
    const two = [{ name: 'Shop', values: [10, 10] }, { name: 'App', values: [5, 5] }];
    const y = (name: string) => { const r = page.getByRole('img', { name }).element().getBoundingClientRect(); return r.top + r.height / 2; };
    const { rerender } = await render(<Chart type="area" title="Orders" categories={['Jan', 'Feb']} series={two} />);
    expect(y('App, Jan: 5')).toBeGreaterThan(y('Shop, Jan: 10'));   // unstacked, 5 is lower than 10
    await rerender(<EnUS><Chart type="area" stacked title="Orders" categories={['Jan', 'Feb']} series={two} /></EnUS>);
    expect(y('App, Jan: 5')).toBeLessThan(y('Shop, Jan: 10'));   // stacked, App's line is at 15, above Shop's
    const groups = [...document.querySelectorAll('svg[aria-describedby] > g[aria-hidden]')];
    expect([...groups[0]!.querySelectorAll('text')].map((t) => t.textContent)).toContain('15');
  });

  const SOURCES = ['Search', 'Direct', 'Social', 'Email', 'Referral'];
  const VISITS = [{ name: 'Visits', values: [4200, 2600, 1800, 900, 500] }];
  test('donut: a slice per category, named with its value and share; the summary gives the total', async () => {
    await render(<Chart type="donut" title="Traffic" categories={SOURCES} series={VISITS} />);
    const plot = page.getByRole('group', { name: 'Donut chart' });
    await expect.element(plot).toBeInTheDocument();
    expect([...document.querySelectorAll('[role="img"]')].map((m) => m.getAttribute('aria-label')))
      .toEqual(['Search: 4,200 (42%)', 'Direct: 2,600 (26%)', 'Social: 1,800 (18%)', 'Email: 900 (9%)', 'Referral: 500 (5%)']);
    expect(plot.element().querySelector('desc')!.textContent).toBe('Donut chart, 1 series, 5 points from Search to Referral. Total: 10,000 Visits: lowest 500 (5%) in Referral, highest 4,200 (42%) in Search.');
    // The legend names each slice with its share, so they're told apart in words; a pattern on every slice after the first.
    expect([...document.querySelectorAll('figure ul li')].map((li) => li.textContent)).toEqual(['Search4,200 (42%)', 'Direct2,600 (26%)', 'Social1,800 (18%)', 'Email900 (9%)', 'Referral500 (5%)']);
    expect([...document.querySelectorAll('[role="img"]')].map((m) => !!m.getAttribute('fill'))).toEqual([false, true, true, true, true]);
    await expect.element(page.getByText('Total: 10,000')).toBeInTheDocument();
  });

  test('donut: one tab stop; arrows go round the slices, Home and End; the focused slice shows its share', async () => {
    await render(<Chart type="donut" title="Traffic" categories={SOURCES} series={VISITS} />);
    expect([...document.querySelectorAll('[role="img"]')].map((m) => m.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1', '-1']);
    await tabIn();
    expect(focused()).toBe('Search: 4,200 (42%)');
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    expect(focused()).toBe('Social: 1,800 (18%)');
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Direct: 2,600 (26%)');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Referral: 500 (5%)');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Referral: 500 (5%)');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('Search: 4,200 (42%)');
    await expect.element(page.getByText('4,200 (42%)', { exact: true }).first()).toBeInTheDocument();
  });

  test('donut: past seven categories the rest are one "Other" slice; zero, negative and missing values have none', async () => {
    const cats = Array.from({ length: 10 }, (_, i) => 'C' + (i + 1));
    await render(<Chart type="donut" title="Many" categories={[...cats, 'Zero', 'Less', 'None']} series={[{ name: 'N', values: [...cats.map(() => 10), 0, -5, null] }]} />);
    const names = [...document.querySelectorAll('[role="img"]')].map((m) => m.getAttribute('aria-label'));
    expect(names).toHaveLength(8);
    expect(names[6]).toBe('C7: 10 (10%)');
    expect(names[7]).toBe('Other: 30 (30%)');
    // The table still lists every category.
    await userEvent.click(page.getByRole('button', { name: 'Show as table' }));
    expect(page.getByRole('row').elements()).toHaveLength(14);
  });

  test('donut, right to left: the slices go round the other way, and ArrowLeft moves on', async () => {
    await render(<div dir="rtl"><Chart type="donut" title="Traffic" categories={SOURCES} series={VISITS} /></div>);
    const first = page.getByRole('img', { name: 'Search: 4,200 (42%)' }).element().getBoundingClientRect();
    const plot = document.querySelector('svg[aria-describedby]')!.getBoundingClientRect();
    expect(first.left + first.width / 2).toBeLessThan(plot.left + plot.width / 2);   // the first slice is on the left
    await tabIn();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Direct: 2,600 (26%)');
  });

  test('"Show as table" shows the same numbers as a sortable table, and back', async () => {
    const onViewChange = vi.fn();
    await render(<Chart title="Visitors" categories={CATS} series={TWO} onViewChange={onViewChange} />);
    await userEvent.click(page.getByRole('button', { name: 'Show as table' }));
    expect(onViewChange).toHaveBeenCalledWith('table');
    const table = page.getByRole('table', { name: 'Visitors' });
    await expect.element(table).toBeInTheDocument();
    const rows = () => [...table.element().querySelectorAll('tbody tr')].map((r) => r.textContent);
    expect(rows()).toEqual(['Jan101', 'Feb202', 'MarNo value3', 'Apr404']);
    await userEvent.click(page.getByRole('button', { name: 'Visitors' }));
    expect(rows()).toEqual(['Jan101', 'Feb202', 'Apr404', 'MarNo value3']);
    await userEvent.click(page.getByRole('button', { name: 'Visitors' }));
    expect(rows()).toEqual(['Apr404', 'Feb202', 'Jan101', 'MarNo value3']);
    expect(document.querySelector('svg[aria-describedby]')).toBeNull();
    await userEvent.click(page.getByRole('button', { name: 'Show as chart' }));
    await expect.element(page.getByRole('group', { name: 'Line chart' })).toBeInTheDocument();
  });

  test('view is controlled when given', async () => {
    const r = await render(<Chart title="V" categories={CATS} series={TWO} view="table" />);
    await userEvent.click(page.getByRole('button', { name: 'Show as chart' }));
    await expect.element(page.getByRole('table')).toBeInTheDocument();
    await r.rerender(<Chart title="V" categories={CATS} series={TWO} view="chart" />);
    await expect.element(page.getByRole('group', { name: 'Line chart' })).toBeInTheDocument();
  });

  test('takes its box\'s width, and follows it', async () => {
    await render(<div id="box" style={{ width: 300 }}><Chart title="V" categories={CATS} series={TWO} /></div>);
    const svg = () => document.querySelector('svg[aria-describedby]') as SVGSVGElement;
    expect(svg().getAttribute('width')).toBe('300');
    el('box').style.width = '500px';
    await expect.poll(() => svg().getAttribute('width')).toBe('500');
  });

  test('formatValue reaches the axis, the points and the summary; labels change the words', async () => {
    await render(<Chart title="V" categories={['a', 'b']} series={[{ name: 'S', values: [1000, 2000] }]} formatValue={(v) => `$${v / 1000}k`} />);
    expect(document.querySelector('g[role="group"] > [role="img"]')!.getAttribute('aria-label')).toBe('a: $1k');
    expect([...document.querySelectorAll('svg[aria-describedby] > g[aria-hidden] > g > text')].map((t) => t.textContent)).toContain('$2k');
  });

  test('ticks are round numbers that cover the values', () => {
    expect(niceTicks(0, 330, 4)).toEqual([0, 100, 200, 300, 400]);
    expect(niceTicks(-8, 18, 4)).toEqual([-10, 0, 10, 20]);
    // Bug hunt C02: no number, the widest range, and a range of tiny numbers each end in finite ticks.
    for (const [lo, hi, n] of [[NaN, 10, 5], [0, 10, NaN], [-1e308, 1e308, 5], [1e-25, 2e-25, 4]] as const) {
      const t = niceTicks(lo, hi, n);
      expect(t.length > 1 && t.every(Number.isFinite), `${lo}..${hi}: ${t.join()}`).toBe(true);
    }
    expect(niceTicks(1e-25, 2e-25, 4)[0]).toBeGreaterThan(0);
    expect(niceTicks(0, 0, 4)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(niceTicks(0.1, 0.9, 4)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  test('a chart comes in slowly enough to follow: the line draws, the bars grow and the areas fade over 700ms, and the points come in as the line reaches them', async () => {
    await render(<><Chart title="L" categories={CATS} series={TWO} /><Chart type="bar" title="B" categories={CATS} series={TWO} /></>);
    await withMotion(async () => {
      const line = css(document.querySelector('svg[aria-describedby] g[role="group"] > path[aria-hidden]'));
      const bar = css(document.querySelector('figure[data-type="bar"] g[role="group"] > [role="img"]'));
      const marker = css(document.querySelector('figure:not([data-type="bar"]) g[role="group"] > path[role="img"]'));
      expect([line.animationDuration, bar.animationDuration, marker.animationDelay]).toEqual(['0.7s', '0.7s', '0.42s']);
    });
  });

  test('the line draws in once and the bars grow, unless motion is reduced (CSS)', async () => {
    await render(<><Chart title="L" categories={CATS} series={TWO} /><Chart type="bar" title="B" categories={CATS} series={TWO} /></>);
    await withMotion(async () => {
      expect(css(document.querySelector('svg[aria-describedby] g[role="group"] > path[aria-hidden]')).animationName).toBe('srp-chart-draw');
      expect(css(document.querySelector('figure[data-type="bar"] g[role="group"] > [role="img"]')).animationName).toBe('srp-chart-grow');
    });
    const sheet = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } });
    const text = sheet.map((r) => r.cssText).join('\n');
    expect(text).toMatch(/prefers-reduced-motion: no-preference\)[^@]*srp-chart-draw/);
  });

  test('labels, title and table text read 4.5:1 on the surface in every theme', async () => {
    await render(<div id="bg" style={{ background: 'var(--bg-raised)' }}><Chart id="c" title="V" categories={CATS} series={TWO} /></div>);
    const label = document.querySelector('svg[aria-describedby] > g[aria-hidden] > g > text') as SVGElement;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(el('bg')).backgroundColor;
      expect(contrast(css(label).fill, bg), th + ' label').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(el('c')).color, bg), th + ' title').toBeGreaterThanOrEqual(4.5);
    }
    document.documentElement.removeAttribute('data-theme');
  });

  test('loading: before the first numbers, a placeholder as tall as the plot that is said once; with numbers, they stay', async () => {
    const { rerender } = await render(<Chart id="c" title="Visitors" categories={[]} series={[]} loading loadingLabel="Loading visitors" height={200} />);
    const e = el('c');
    expect(e.getAttribute('aria-busy')).toBe('true');
    // The title, the table button (disabled), the placeholder and the legend's empty line: no plot, and nothing a
    // screen reader reads.
    const toggle = page.getByRole('button').all();
    expect([toggle.length, toggle[0] && (toggle[0].element() as HTMLButtonElement).disabled, e.querySelector('svg'), page.getByRole('progressbar').all().length]).toEqual([1, true, null, 0]);
    const tall = e.getBoundingClientRect().height;
    const art = e.querySelector('[data-component="skeleton"]') as HTMLElement;
    expect(art.getAttribute('aria-hidden')).toBe('true');
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toContain('Loading visitors');
    const block = art.getBoundingClientRect().height;
    await rerender(<Chart id="c" title="Visitors" categories={CATS} series={TWO} height={200} />);
    expect([block, (e.querySelector('svg') as SVGElement).getBoundingClientRect().height, e.hasAttribute('aria-busy')]).toEqual([200, 200, false]);
    // Nothing below the chart moves when the numbers arrive: the button and the legend's line were already there.
    expect(e.getBoundingClientRect().height).toBe(tall);
    // Refreshing numbers already shown: the chart stays, busy.
    await rerender(<Chart id="c" title="Visitors" categories={CATS} series={TWO} loading />);
    expect([e.getAttribute('aria-busy'), !!e.querySelector('svg'), e.querySelector('[data-component="skeleton"]')]).toEqual(['true', true, null]);
    // Without a loadingLabel it says the shared "Loading…".
    await rerender(<Chart id="d" aria-label="Orders" categories={[]} series={[]} loading />);
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toContain('Loading…');
  });

  const DAYS = ['Mon', 'Tue', 'Wed'];
  const HOURS = [{ name: 'Morning', values: [0, 10, 20] }, { name: 'Evening', values: [30, null, 50] }];
  const step = (name: string) => /srp-chart__cell--([sd]\d)/.exec(page.getByRole('img', { name }).element().getAttribute('class') ?? '')?.[1];

  test('heatmap: a cell per value named with its row, column and value, shaded low to high on the sequential scale', async () => {
    await render(<Chart type="heatmap" title="Visits" categories={DAYS} series={HOURS} />);
    await expect.element(page.getByRole('group', { name: 'Heatmap' })).toBeInTheDocument();
    expect(['Morning, Mon: 0', 'Morning, Tue: 10', 'Evening, Mon: 30', 'Evening, Wed: 50'].map(step)).toEqual(['s1', 's2', 's4', 's5']);
    // The missing value has no cell to reach, and says nothing.
    expect(page.getByRole('img', { name: /^Evening, Tue/ }).elements()).toHaveLength(0);
  });

  test('heatmap, diverging: the midpoint is the neutral middle step, red below and blue above, as far as the furthest value', async () => {
    await render(<Chart type="heatmap" scale="diverging" midpoint={100} title="Index" categories={['A', 'B', 'C']} series={[{ name: 'Sales', values: [60, 100, 140] }]} />);
    expect(['Sales, A: 60', 'Sales, B: 100', 'Sales, C: 140'].map(step)).toEqual(['d1', 'd4', 'd7']);
  });

  test('the series cycle through eight system colors, as Apple\'s charts do: blue, red, fuchsia, green, indigo, orange, violet, pink', async () => {
    const hues = ['blue', 'red', 'fuchsia', 'green', 'indigo', 'orange', 'violet', 'pink'];
    await render(<Chart type="line" title="Eight" categories={['A']} series={hues.map((name, i) => ({ name, values: [i + 1] }))} />);
    expect(hues.map((h, i) => css(page.getByRole('img', { name: `${h}, A: ${i + 1}` }).element()).fill)).toEqual(hues.map((h) => color(`var(--${h})`)));
  });

  test('heatmap shading is a system color at an opacity: blue at 20% to 100% low to high; orange, fill-secondary and blue either side of a midpoint', async () => {
    const fill = (name: string) => css(page.getByRole('img', { name }).element()).fill;
    const at = (c: string, pct: number) => color(`color-mix(in srgb, var(--${c}) ${pct}%, transparent)`);
    const s = await render(<Chart type="heatmap" title="Visits" categories={DAYS} series={HOURS} />);
    expect(['Morning, Mon: 0', 'Morning, Tue: 10', 'Evening, Mon: 30', 'Evening, Wed: 50'].map(fill)).toEqual([at('blue', 20), at('blue', 40), at('blue', 80), at('blue', 100)]);
    await s.rerender(<Chart type="heatmap" scale="diverging" midpoint={100} title="Index" categories={['A', 'B', 'C', 'D', 'E']} series={[{ name: 'Sales', values: [60, 86, 100, 114, 140] }]} />);
    expect(['Sales, A: 60', 'Sales, B: 86', 'Sales, C: 100', 'Sales, D: 114', 'Sales, E: 140'].map(fill))
      .toEqual([at('orange', 100), at('orange', 40), color('var(--fill-secondary)'), at('blue', 40), at('blue', 100)]);
  });

  test('heatmap: one tab stop; arrows move along a row and between rows, skipping a missing cell', async () => {
    await render(<Chart type="heatmap" title="Visits" categories={DAYS} series={HOURS} />);
    await tabIn();
    expect(focused()).toBe('Morning, Mon: 0');
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    expect(focused()).toBe('Morning, Tue: 10');   // no evening value on Tuesday
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    expect(focused()).toBe('Evening, Wed: 50');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('Evening, Mon: 30');
  });

  test('heatmap: a focused cell shows its row and value beside it, and the legend gives the scale\'s ends', async () => {
    await render(<Chart type="heatmap" title="Visits" categories={DAYS} series={HOURS} />);
    await tabIn();
    await userEvent.keyboard('{ArrowRight}');
    const tip = page.getByText('Tue', { exact: true }).elements().find((e) => e.closest('[aria-hidden]') && e.tagName === 'DIV')!;
    expect(tip.parentElement!.textContent).toBe('TueMorning10');
    expect(tip.closest('figure')!.lastElementChild!.textContent).toBe('050');   // the scale: lowest, the steps, highest
  });

  test('heatmap: the pointer near a cell\'s edge shows that cell, not the next column\'s', async () => {
    await render(<Chart type="heatmap" title="Visits" categories={DAYS} series={HOURS} />);
    const svg = page.getByRole('figure').element().querySelector('svg')!;
    const tip = () => [...document.querySelectorAll('figure [aria-hidden] div')].map((e) => e.parentElement!.textContent).find((t) => /Morning/.test(t));
    for (const [name, dx] of [['Morning, Mon: 0', -2], ['Morning, Tue: 10', 2], ['Morning, Wed: 20', -2]] as const) {
      const r = page.getByRole('img', { name }).element().getBoundingClientRect();
      svg.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: (dx < 0 ? r.right : r.left) + dx, clientY: r.top + r.height / 2 }));
      await expect.poll(tip, { timeout: 1000 }).toBe(name.replace(/^Morning, (\w+): /, '$1Morning'));
    }
  });

  test('heatmap: rows past eight are kept, and the default height gives each row its room', async () => {
    const rows = Array.from({ length: 12 }, (_, k) => ({ name: 'Row ' + (k + 1), values: [k, k + 1] }));
    await render(<Chart type="heatmap" title="Grid" categories={['A', 'B']} series={rows} />);
    expect(page.getByRole('img', { name: 'Row 12, B: 12' }).elements()).toHaveLength(1);
    expect(Number(page.getByRole('group', { name: 'Heatmap' }).element().getAttribute('height'))).toBe(12 * 32 + 8 + 24);
  });

  test('table view spans the full chart width and niceTicks stays distinct above 1e14', async () => {
    await render(<div style={{ width: 640 }}><Chart title="Sales" defaultView="table" categories={['Jan', 'Feb']} series={[{ name: 'Revenue', values: [10, 20] }]} /></div>);
    const fig = page.getByRole('figure').element();
    const wrap = page.getByRole('table').element().parentElement!;
    expect(Math.round(wrap.getBoundingClientRect().width)).toBe(Math.round(fig.getBoundingClientRect().width));
    expect(niceTicks(1e15, 1e15 + 3, 4)).toEqual([1e15, 1e15 + 1, 1e15 + 2, 1e15 + 3]);
  });
});

describe('Chart: the 18 December audit, run 3', () => {

  test('hovered, then switched to the table: Escape is left to the page, as no tip shows', async () => {
    await render(
      <div style={{ width: 600 }}>
        <Chart title="Sales" categories={['Jan', 'Feb', 'Mar']} series={[{ name: 'Revenue', values: [10, 20, 30] }]} />
        <button type="button" id="after">After</button>
      </div>,
    );
    const svg = page.getByRole('group', { name: 'Line chart' }).element();
    const r = svg.getBoundingClientRect();
    svg.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
    await expect.poll(() => [...document.querySelectorAll('[data-component="chart"] div[aria-hidden]')].some((d) => d.textContent?.includes('Feb'))).toBe(true);
    await userEvent.click(page.getByRole('button', { name: 'Show as table' }));
    await expect.element(page.getByRole('table')).toBeVisible();
    el('after').focus();
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    el('after').dispatchEvent(esc);
    expect(esc.defaultPrevented).toBe(false);
  });
});

describe('Chart: long labels on a narrow screen', () => {
  test('at 320px, a heatmap row named in 40 letters keeps most of the width for its cells and cuts the name short', async () => {
    await page.viewport(320, 700);
    try {
      await render(<Chart type="heatmap" title="Activity" categories={['Mon', 'Tue', 'Wed']} series={[{ name: 'VeryLongDepartmentNameWithoutSpacesAtAll', values: [1, 5, 10] }]} />);
      await expect.poll(() => page.getByRole('img', { name: /Mon/ }).element().getBoundingClientRect().width).toBeGreaterThan(50);
      const plot = document.querySelector('figure svg')!, svg = plot.getBoundingClientRect();
      const label = [...plot.querySelectorAll('text')].find((t) => t.textContent.startsWith('VeryLong'))!;
      expect(label.getBoundingClientRect().left).toBeGreaterThanOrEqual(svg.left - 1);
      expect(label.textContent).toMatch(/…$/);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    } finally {
      await page.viewport(800, 600);
    }
  });

  test('at 320px, a bar chart in rupiah says each amount on its value axis whole', async () => {
    await page.viewport(320, 700);
    try {
      const rp = (v: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(v);
      await render(<Chart type="bar" title="Revenue" categories={['Jan', 'Feb', 'Mar']} formatValue={rp} series={[{ name: 'Revenue', values: [1_200_000_000, 1_500_000_000, 1_900_000_000] }]} />);
      const ticks = () => [...document.querySelectorAll('figure svg text')].map((t) => t.textContent || '').filter((t) => t.startsWith('Rp'));
      await expect.poll(() => ticks().length).toBeGreaterThan(1);
      expect(ticks().filter((t) => t.endsWith('…'))).toEqual([]);
      expect(ticks()).toContain(rp(1_000_000_000));
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    } finally {
      await page.viewport(800, 600);
    }
  });

  test('view="table" keeps the name a Chart takes from aria-labelledby', async () => {
    const { container } = await draw(<div><h2 id="ch-title">Monthly sales</h2><Chart aria-labelledby="ch-title" view="table" categories={['Jan', 'Feb']} series={[{ name: 'Sales', values: [10, 20] }]} /></div>);
    await expect.poll(() => container.querySelector('table')?.getAttribute('aria-labelledby')).toBe('ch-title');
  });
});

describe('Chart: an unfinished last category', () => {
  const rest = (id: string) => [...el(id).querySelectorAll('g[role="group"] > path[aria-hidden]')].slice(1);   // the line, then its unfinished step
  const DAYS = ['Mon', 'Tue', 'Wed'];

  test('a line: the step to the last point is its own dashed line, the solid one stops before it, and the point says "so far"', async () => {
    await render(<><Chart id="u" title="Visitors" unfinished categories={DAYS} series={[{ name: 'Visitors', values: [3, 5, 1] }]} /><Chart id="full" title="Visitors" categories={DAYS} series={[{ name: 'Visitors', values: [3, 5, 1] }]} /></>);
    expect([rest('u').length, rest('full').length]).toEqual([1, 0]);
    expect(css(rest('u')[0]!).strokeDasharray).not.toBe('none');
    const steps = (id: string) => el(id).querySelector('g[role="group"] > path[aria-hidden]')!.getAttribute('d')!.split('L').length;
    expect([steps('u'), steps('full')]).toEqual([2, 3]);
    expect([...el('u').querySelectorAll('g[role="group"] > [role="img"]')].map((p) => p.getAttribute('aria-label'))).toEqual(['Mon: 3', 'Tue: 5', 'Wed (so far): 1']);
  });

  test('bars: only the last category\'s are drawn as unfinished; the table says so too', async () => {
    await render(<Chart id="b" type="bar" title="Visitors" unfinished categories={DAYS} series={[{ name: 'A', values: [3, 5, 1] }, { name: 'B', values: [1, 2, 1] }]} />);
    expect([...el('b').querySelectorAll('g[role="group"] > [role="img"]')].filter((x) => css(x).fillOpacity !== '1').map((x) => x.getAttribute('aria-label'))).toEqual(['A, Wed (so far): 1', 'B, Wed (so far): 1']);
    await userEvent.click(page.getByRole('button', { name: 'Show as table' }));
    await expect.element(page.getByRole('rowheader', { name: 'Wed (so far)' })).toBeVisible();
  });

  test('a gap before it, a single category, or a donut: nothing dashed', async () => {
    await render(<><Chart id="gap" title="a" unfinished categories={DAYS} series={[{ name: 'A', values: [3, null, 1] }]} /><Chart id="one" title="b" unfinished categories={['Mon']} series={[{ name: 'A', values: [3] }]} /><Chart id="donut" type="donut" title="c" unfinished categories={DAYS} series={[{ name: 'A', values: [3, 5, 1] }]} /></>);
    expect([rest('gap').length, rest('one').length, rest('donut').length]).toEqual([0, 0, 0]);
    expect(el('donut').textContent).not.toContain('so far');
  });
});
