import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { THEMES, contrast, css, linesDrawnTwice } from '../../../tools/test/vitest/helpers';
import { Prose } from './Prose';
import { Kbd } from '../Kbd';
import { Pagination } from '../Pagination';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../Table';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const top = (id: string) => parseFloat(css(el(id)).marginTop);
const HTML = `<h2 id="h">Title</h2><p id="p1">One</p><p id="p2">Two <a id="a" href="#x">link</a> <code id="c">x</code></p>
<ul id="ul"><li id="l1">A<ul id="ul2"><li>B</li></ul></li><li id="l2">C</li></ul><ol id="ol"><li>One</li></ol>
<h3 id="h3">Next</h3><blockquote id="q"><p>Quote</p></blockquote><pre id="pre"><code>${'x'.repeat(400)}</code></pre>
<table id="t"><tr><td>${'cell '.repeat(5)}</td><td>${'y'.repeat(300)}</td></tr></table><img id="img" alt="Broken" src="data:image/png;base64,">`;

describe('Prose', () => {
  test('a <div> by default, or as; ref, className and other props reach it', async () => {
    const ref = React.createRef<HTMLElement>();
    await render(<><Prose id="x" ref={ref} className="extra" data-x="y">Hi</Prose><Prose id="y" as="article" /></>);
    const e = el('x');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual(['DIV', true, 'srp-prose extra', 'y', 'prose']);
    expect(el('y').tagName).toBe('ARTICLE');
  });

  test('blocks are spaced from the one before, with more before a heading and none before the first; list items closer', async () => {
    await render(<Prose dangerouslySetInnerHTML={{ __html: HTML }} />);
    expect(top('h')).toBe(0);
    expect(top('p1')).toBe(12);   // after a heading
    expect(top('p2')).toBe(16);
    expect(top('h3')).toBe(32);
    expect(top('l2')).toBe(8);
  });

  test('lists get their markers and a logical indent back; nested bullets change', async () => {
    await render(<Prose dangerouslySetInnerHTML={{ __html: HTML }} />);
    expect([css(el('ul')).listStyleType, css(el('ul2')).listStyleType, css(el('ol')).listStyleType]).toEqual(['disc', 'circle', 'decimal']);
    expect(css(el('ul')).paddingInlineStart).toBe('24px');
  });

  test('a long code line and a wide table scroll in their own boxes, not the column', async () => {
    await render(<div style={{ width: 300 }}><Prose id="pr" dangerouslySetInnerHTML={{ __html: HTML }} /></div>);
    expect(el('pr').scrollWidth).toBeLessThanOrEqual(300);
    for (const id of ['pre', 't']) {
      expect(el(id).clientWidth, id).toBeLessThanOrEqual(300);
      expect(el(id).scrollWidth, id).toBeGreaterThan(el(id).clientWidth);
      expect(css(el(id)).overflowX, id).toBe('auto');
    }
    expect(el('img').getBoundingClientRect().width).toBeLessThanOrEqual(300);
    expect([css(el('img')).fontStyle]).toEqual(['italic']);
  });

  test('text, headings, quotes and markers read 4.5:1, and visited links (the link color) 4.5:1 on surface and surface-muted, in every theme', async () => {
    await render(<><Prose dangerouslySetInnerHTML={{ __html: HTML }} /><span id="v" style={{ color: 'var(--prose-link-visited, var(--fg-accent))' }}>v</span></>);
    const page = (v: string) => { const d = document.createElement('div'); d.style.background = `var(--${v})`; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; };
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const bg of ['bg', 'bg-sunken']) {
        const b = page(bg);
        for (const id of ['p1', 'h', 'q', 'v']) expect(contrast(css(el(id)).color, b), `${th} ${id} on ${bg}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(getComputedStyle(el('l1'), '::marker').color, b), `${th} marker`).toBeGreaterThanOrEqual(4.5);
      }
      expect(css(el('v')).color, th).toBe(css(el('a')).color);
    }
  });

  test('a code block or table wider than the column takes focus so the keyboard can scroll it; one that fits, or has its own tabindex, is left alone', async () => {
    const html = `<pre id="w"><code>${'x'.repeat(400)}</code></pre><pre id="n"><code>short</code></pre><table id="tw"><tr><td>${'y'.repeat(300)}</td></tr></table><pre id="own" tabindex="-1"><code>${'z'.repeat(400)}</code></pre>`;
    await render(<div style={{ width: 300 }}><Prose id="pr" dangerouslySetInnerHTML={{ __html: html }} /></div>);
    await expect.poll(() => el('w').getAttribute('tabindex')).toBe('0');
    expect([el('tw').getAttribute('tabindex'), el('n').hasAttribute('tabindex'), el('own').getAttribute('tabindex')]).toEqual(['0', false, '-1']);
    // New content that fits (an editor preview re-rendering): the tab stop goes away again.
    (el('w').firstElementChild as HTMLElement).textContent = 'short';
    await expect.poll(() => el('w').hasAttribute('tabindex')).toBe(false);
  });
  test('a code block that fits once a late web font arrives stops taking focus then, though its box keeps its size', async () => {
    // The first font is Inter drawn half as large again (PrWide, loaded before the render), so the line overflows the
    // 280px inside the block (about 380px) whatever fonts the machine has; the late one (PrLate) is Inter at its size,
    // about 252px, which fits. Its rule is added only once the block is measured, so nothing loads it sooner. A fixed
    // line height, and no scrollbar to take room (as with overlay scrollbars), so the box's size never changes.
    const wide = new FontFace('PrWide', 'url(/fonts/InterVariable-latin.woff2)', { sizeAdjust: '150%' } as FontFaceDescriptors);   // sizeAdjust: in every browser, not yet in TypeScript's DOM types
    await wide.load();
    document.fonts.add(wide);
    const rule = document.createElement('style');
    rule.textContent = "@font-face { font-family: PrLate; src: url(/fonts/InterVariable-latin.woff2) format('woff2'); }";
    try {
      await render(<div lang="en" style={{ width: '312px' }}><Prose dangerouslySetInnerHTML={{ __html: '<pre id="late" style="font: 14px/20px PrLate, PrWide; scrollbar-width: none">Fresh coffee, packed well, sent today</pre>' }} /></div>);
      await expect.poll(() => el('late').getAttribute('tabindex')).toBe('0');
      document.head.append(rule);
      await expect.poll(() => el('late').hasAttribute('tabindex'), { timeout: 5000 }).toBe(false);
      expect(el('late').scrollWidth).toBeLessThanOrEqual(el('late').clientWidth + 1);
    } finally { rule.remove(); document.fonts.delete(wide); }
  });

  test('an embed or picture with a width attribute (a 560px video iframe, a 600px svg) is held to a 320px column, so the page doesn\'t scroll sideways (GR77)', async () => {
    await render(<div style={{ width: 320 }}><Prose id="pe" dangerouslySetInnerHTML={{ __html: '<p>Watch:</p><iframe id="pf" width="560" height="315" title="Video"></iframe><svg id="ps" width="600" height="300" viewBox="0 0 600 300"><rect width="600" height="300" /></svg><canvas id="pc" width="640" height="320"></canvas>' }} /></div>);
    expect(el('pe').scrollWidth).toBeLessThanOrEqual(320);
    expect(['pf', 'ps', 'pc'].map((id) => el(id).getBoundingClientRect().width <= 320)).toEqual([true, true, true]);
    expect([Math.round(el('pf').getBoundingClientRect().height), Math.round(el('ps').getBoundingClientRect().height)]).toEqual([315, 160]);
  });

  test('a code block on a right-to-left page reads left to right, starts at its left edge and opens scrolled to its start (GR78)', async () => {
    await render(<div dir="rtl" style={{ width: 200 }}><Prose id="pr2" dangerouslySetInnerHTML={{ __html: '<pre id="pc2"><code>run(); // done. and a line long enough to need scrolling inside its own box</code></pre>' }} /></div>);
    const pre = el('pc2'), code = pre.firstElementChild as HTMLElement;
    expect([css(pre).direction, css(pre).unicodeBidi, pre.scrollLeft, Math.round(code.getBoundingClientRect().left - pre.getBoundingClientRect().left - parseFloat(css(pre).paddingLeft))]).toEqual(['ltr', 'isolate', 0, 0]);
  });
  test('a component inside keeps its own look: Prose styles its content, not the Pagination, Table or Kbd in it', async () => {
    const parts = [
      <Pagination key="p" count={9} page={2} onPageChange={() => {}} />,
      <Table key="t" caption="Orders"><TableHead><TableRow><TableHeaderCell>Item</TableHeaderCell></TableRow></TableHead><TableBody><TableRow><TableCell>Tea</TableCell></TableRow></TableBody></Table>,
      <p key="k">Press <Kbd>K</Kbd></p>,
    ];
    await render(<><div id="out">{parts}</div><Prose id="in"><p>First</p>{parts}</Prose></>);
    const PROPS = ['display', 'margin-top', 'padding-inline-start', 'list-style-type', 'font-family', 'font-size', 'block-size', 'max-inline-size'];
    const look = (root: Element) => [...root.querySelectorAll('*')].filter((e) => ![root, null].includes(e.closest('[class^="srp-"]'))).map((e) => `${e.tagName} ${PROPS.map((p) => (p === 'margin-top' && e.parentElement === root ? '' : css(e as HTMLElement).getPropertyValue(p))).join(' ')}`);   // a root's own margin is the flow's
    expect(look(el('in'))).toEqual(look(el('out')));
    expect(parseFloat(css(el('in').children[1] as HTMLElement).marginTop)).toBe(16);   // still spaced from the paragraph before it
  });
});

test('tables: a column marked align="right" or "center" keeps it, and each line is drawn once', async () => {
  await render(<Prose dangerouslySetInnerHTML={{ __html: '<table id="num"><tr><th>Plan</th><th align="center">Seats</th><th align="right">Price</th></tr><tr><td>Team</td><td align="center">25</td><td align="right">$12</td></tr></table>' }} />);
  for (const r of el('num').querySelectorAll('tr')) expect([...r.children].map((c) => css(c).textAlign)).toEqual(['start', 'center', 'end']);
  expect(linesDrawnTwice(el('num'))).toEqual([]);
});
