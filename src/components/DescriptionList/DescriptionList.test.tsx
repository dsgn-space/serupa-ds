import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { THEMES, contrast, css } from '../../../tools/test/vitest/helpers';
import { Skeleton } from '../Skeleton/Skeleton';
import { DescriptionItem, DescriptionList } from './DescriptionList';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const box = (e: Element) => e.getBoundingClientRect();
const List = (p: React.ComponentProps<typeof DescriptionList> & { width?: number }) => (
  <div style={{ width: p.width ?? 600 }}>
    <DescriptionList id="dl" {...p}>
      <DescriptionItem id="a" term="Owner">Ayu Lestari</DescriptionItem>
      <DescriptionItem id="b" term="Created">14 March 2026</DescriptionItem>
    </DescriptionList>
  </div>
);
const parts = (id: string) => [el(id).querySelector('dt')!, el(id).querySelector('dd')!] as const;

describe('DescriptionList', () => {
  test('a <dl> of <div>s, each a <dt> and a <dd>; ref, className and other props reach the list and the item', async () => {
    const ref = React.createRef<HTMLDListElement>(), item = React.createRef<HTMLDivElement>();
    await render(<DescriptionList id="x" ref={ref} className="extra" data-x="y"><DescriptionItem ref={item} id="i" className="mine" term="T">D</DescriptionItem></DescriptionList>);
    const e = el('x');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual(['DL', true, 'srp-description-list srp-description-list--inline extra', 'y', 'description-list']);
    expect([...el('i').children].map((c) => c.tagName)).toEqual(['DT', 'DD']);
    expect([item.current === el('i'), el('i').className, el('i').textContent]).toEqual([true, 'srp-description-list__item mine', 'TD']);
    expect(css(el('i').querySelector('dd')).marginInlineStart).toBe('0px');
  });

  test('inline: the term in a third-wide column beside its details, at the same top', async () => {
    await render(<List />);
    const [dt, dd] = parts('a');
    expect(box(dd).left).toBeGreaterThan(box(dt).right);
    expect(Math.abs(box(dd).top - box(dt).top)).toBeLessThan(1);
    expect(Math.round(box(dt).width)).toBe(200);
  });

  test('inline stacks when the list is narrower than 480px; stacked always does', async () => {
    const { rerender } = await render(<List width={300} />);
    let [dt, dd] = parts('a');
    expect(box(dd).top).toBeGreaterThanOrEqual(box(dt).bottom);
    await rerender(<List layout="stacked" />);
    [dt, dd] = parts('a');
    expect(box(dd).top).toBeGreaterThanOrEqual(box(dt).bottom);
    expect(Math.abs(box(dd).left - box(dt).left)).toBeLessThan(1);
  });

  test('split: the details at the end of the term\'s row, and on their own line under it when both don\'t fit', async () => {
    await render(<List layout="split" />);
    const [dt, dd] = parts('a');
    expect(Math.abs(box(dd).right - box(el('dl')).right)).toBeLessThan(1);
    expect(box(dd).top).toBeLessThan(box(dt).bottom);
    await render(<div style={{ width: 160 }}><DescriptionList layout="split"><DescriptionItem id="w" term="A rather long term">and long details here</DescriptionItem></DescriptionList></div>);
    const [t2, d2] = parts('w');
    expect(box(d2).top).toBeGreaterThanOrEqual(box(t2).bottom - 1);
  });

  test('in a box that takes its content\'s width, no layout breaks its words a letter a line', async () => {
    for (const layout of ['split', 'stacked', 'inline'] as const) {
      const { unmount } = await render(<div style={{ display: 'grid', justifyItems: 'center', width: 400 }}><div id="shrinks"><List layout={layout} width={'auto' as unknown as number} /></div></div>);
      const [dt, dd] = parts('b');
      expect(box(el('dl')).width, layout).toBeGreaterThan(80);
      expect([box(dt).height, box(dd).height].every((h) => h < 30), layout).toBe(true);
      await unmount();
    }
  });

  test('right to left: inline puts the term on the right, split puts the details on the left', async () => {
    await render(<div dir="rtl"><List /><DescriptionList layout="split" style={{ width: 600 }}><DescriptionItem id="s" term="T">D</DescriptionItem></DescriptionList></div>);
    const [dt, dd] = parts('a');
    expect(box(dt).left).toBeGreaterThan(box(dd).right);
    const [t2, d2] = parts('s');
    expect(box(d2).right).toBeLessThan(box(t2).left);
  });

  test('a long word or URL wraps inside the list instead of widening it', async () => {
    for (const layout of ['inline', 'stacked', 'split'] as const) {
      await render(<div style={{ width: 240 }}><DescriptionList id={layout} layout={layout}><DescriptionItem term="Donaudampfschifffahrtsgesellschaft">https://example.com/a/very/long/path/without/any/spaces/at/all</DescriptionItem></DescriptionList></div>);
      expect(el(layout).scrollWidth, layout).toBeLessThanOrEqual(240);
    }
  });

  test('dividers: a hairline between items, none above the first; emphasis makes a row semibold', async () => {
    await render(<DescriptionList dividers><DescriptionItem id="d1" term="A">1</DescriptionItem><DescriptionItem id="d2" term="B" emphasis>2</DescriptionItem></DescriptionList>);
    expect([css(el('d1')).borderTopWidth, css(el('d2')).borderTopWidth]).toEqual(['0px', '1px']);
    expect(css(el('d2').querySelector('dd')).fontWeight).toBe('600');
  });

  test('terms and details read 4.5:1 on the page in every theme', async () => {
    await render(<List />);
    const [dt, dd] = parts('a');
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(document.body).backgroundColor;
      for (const e of [dt, dd]) expect(contrast(css(e).color, bg), th).toBeGreaterThanOrEqual(4.5);
    }
  });

  // The README's loading recipe: the terms stay, each detail is a decorative skeleton line of the text's size, and the
  // list is busy. The rows keep their height when the details arrive, so nothing jumps.
  test('the loading recipe: a skeleton line per detail, sized to the text, keeps each row as tall as the loaded one', async () => {
    const SIZES = [['var(--text-xs)', 'sm'], ['var(--text-sm)', 'md'], ['var(--text-base)', 'lg']] as const;
    function Lists(p: { busy: boolean }) {
      return <>{SIZES.map(([font, size]) => (
        <div key={size} style={{ width: 600, fontSize: font, lineHeight: `var(--text-${size === 'sm' ? 'xs' : size === 'md' ? 'sm' : 'base'}--line-height)` }}>
          <DescriptionList id={'dl-' + size} aria-busy={p.busy || undefined} layout="inline">
            {['Owner', 'Created'].map((t) => <DescriptionItem key={t} term={t}>{p.busy ? <Skeleton size={size} label="" /> : 'Ayu Lestari'}</DescriptionItem>)}
          </DescriptionList>
        </div>
      ))}</>;
    }
    const heights = () => SIZES.map(([, size]) => [...el('dl-' + size).children].map((c) => box(c).height));
    const { rerender } = await render(<Lists busy />);
    expect(el('dl-md').getAttribute('aria-busy')).toBe('true');
    expect([...document.querySelectorAll('dd [data-component="loader"]')].every((x) => x.getAttribute('aria-hidden') === 'true')).toBe(true);
    const busy = heights();
    await rerender(<Lists busy={false} />);
    expect(heights()).toEqual(busy);
  });
});

describe('DescriptionList: Gemini, 26 December', () => {
  // At 320px (WCAG 1.4.10), with the page's own margin off, and the root font doubled for 200% zoom: how wide the
  // page is, and how far left anything starts.
  const narrow = async (ui: React.ReactNode, zoom = false) => {
    await page.viewport(320, 700);
    const root = document.documentElement, was = [document.body.style.margin, root.style.fontSize] as const;
    document.body.style.margin = '0';
    if (zoom) root.style.fontSize = '200%';
    try {
      const screen = await render(ui);
      await new Promise((r) => requestAnimationFrame(r));
      const left = Math.min(0, ...[...screen.container.querySelectorAll('*')].map((e) => Math.round(e.getBoundingClientRect().left)));
      const width = root.scrollWidth;
      await screen.unmount();
      return { width, left };
    } finally { document.body.style.margin = was[0]; root.style.fontSize = was[1]; await page.viewport(900, 700); }
  };

  test('AUD-005: inline, centered in a fit-content box, it fits 320px at 200% zoom', async () => {
    const ui = <div style={{ display: 'flex', justifyContent: 'center' }}><div style={{ width: 'fit-content' }}><DescriptionList layout="inline"><DescriptionItem term="Owner">Ana Lima</DescriptionItem></DescriptionList></div></div>;
    const got = await narrow(ui, true);
    expect([got.width, got.left]).toEqual([320, 0]);
  });
});
