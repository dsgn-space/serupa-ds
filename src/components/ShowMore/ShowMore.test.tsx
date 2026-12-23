import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { commands, page, userEvent } from 'vitest/browser';
import { css } from '../../../tools/test/vitest/helpers';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';
import { ShowMore } from './ShowMore';

const LONG = 'A long review that runs over many lines in a narrow column, so only the first few show until the button is pressed. '.repeat(4);
const el = (id: string) => document.getElementById(id) as HTMLElement;
const text = (id: string) => el(id).querySelector('[id$="-text"]') as HTMLElement;
const Narrow = ({ children }: { children: React.ReactNode }) => <div style={{ width: '200px', fontSize: '14px', lineHeight: '20px' }}>{children}</div>;

describe('ShowMore', () => {
  test('the toggle is the size of the text it opens and starts where it does, whatever that size is', async () => {
    await render(<>{[14, 18].map((n) => <div key={n} style={{ width: 200, fontSize: n, lineHeight: 1.5 }}><ShowMore id={'z' + n} lines={2}>{LONG}</ShowMore></div>)}</>);
    for (const n of [14, 18]) {
      const b = el('z' + n).querySelector('button')!, words = document.createRange(); words.selectNodeContents(b);
      expect([css(b).fontSize, Math.round(words.getBoundingClientRect().left - text('z' + n).getBoundingClientRect().left)]).toEqual([n + 'px', 0]);
      expect(b.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    }
  });

  test('renders a <div>; ref, className and other props reach it', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<ShowMore id="x" ref={ref} className="extra" data-x="y">Hello</ShowMore>);
    const e = el('x');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual(['DIV', true, 'srp-show-more extra', 'y', 'show-more']);
  });

  test('closed: cut after `lines` lines, with a Show more button that opens it and becomes Show less; the whole text is always in the page', async () => {
    await render(<Narrow><ShowMore id="s" lines={2}>{LONG}</ShowMore></Narrow>);
    const t = text('s');
    expect(Math.round(t.getBoundingClientRect().height)).toBe(40);
    expect(t.textContent).toBe(LONG);
    const more = page.getByRole('button', { name: 'Show more' });
    await expect.element(more).toHaveAttribute('aria-expanded', 'false');
    expect(more.element().getAttribute('aria-controls')).toBe(t.id);
    await userEvent.click(more);
    const less = page.getByRole('button', { name: 'Show less' });
    await expect.element(less).toHaveAttribute('aria-expanded', 'true');
    expect(t.getBoundingClientRect().height).toBeGreaterThan(100);
    expect(document.activeElement).toBe(less.element());
    expect(el('s').hasAttribute('data-expanded')).toBe(true);
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByRole('button', { name: 'Show more' })).toBeInTheDocument();
    expect(Math.round(t.getBoundingClientRect().height)).toBe(40);
  });

  test('short text that fits has no button; one that stops fitting when its box narrows gets it', async () => {
    function Box({ width }: { width: number }) { return <div style={{ width, fontSize: '14px', lineHeight: '20px' }}><ShowMore id="b" lines={2}>Fresh coffee, packed well and sent the same day.</ShowMore></div>; }
    const { rerender } = await render(<Box width={600} />);
    expect(page.getByRole('button').query()).toBeNull();
    await rerender(<Box width={60} />);
    await expect.element(page.getByRole('button', { name: 'Show more' })).toBeInTheDocument();
  });

  test('a web font that arrives after the first paint and lets the text fit takes the button away, though the box keeps its size', async () => {
    // The first font is Inter drawn half as large again (SmWide, loaded before the render), so the text takes three
    // lines, whatever fonts the machine has; the late one (SmLate) is Inter at its size, two lines. Its rule is added
    // only once the text is measured, so nothing loads it sooner, and the two-line box is as tall either way.
    const wide = new FontFace('SmWide', 'url(/fonts/InterVariable-latin.woff2)', { sizeAdjust: '150%' } as FontFaceDescriptors);   // sizeAdjust: in every browser, not yet in TypeScript's DOM types
    await wide.load();
    document.fonts.add(wide);
    const rule = document.createElement('style');
    rule.textContent = "@font-face { font-family: SmLate; src: url(/fonts/InterVariable-latin.woff2) format('woff2'); }";
    try {
      await render(<SerupaProvider locale="en"><div lang="en" style={{ width: '300px', fontSize: '14px', lineHeight: '20px', fontFamily: 'SmLate, SmWide' }}>
        <ShowMore id="f" lines={2}>Fresh coffee, packed well and sent the same day, with a note from the roaster.</ShowMore></div></SerupaProvider>);
      await expect.poll(() => page.getByRole('button', { name: 'Show more' }).query(), { timeout: 5000 }).not.toBeNull();
      document.head.append(rule);
      await expect.poll(() => page.getByRole('button').query(), { timeout: 5000 }).toBeNull();
      expect(text('f').scrollHeight).toBeLessThanOrEqual(text('f').clientHeight + 1);
    } finally { rule.remove(); document.fonts.delete(wide); }
  });

  test('lines runs from 1 to 6 (more counts as 6), set without a style attribute so a strict CSP keeps it', async () => {
    await render(<Narrow><ShowMore id="l1" lines={1}>{LONG}</ShowMore><ShowMore id="l9" lines={9}>{LONG}</ShowMore></Narrow>);
    expect([Math.round(text('l1').getBoundingClientRect().height), Math.round(text('l9').getBoundingClientRect().height), text('l9').hasAttribute('style')]).toEqual([20, 120, false]);
  });

  test('controlled: expanded with onExpandedChange; the default is 3 lines', async () => {
    const onExpandedChange = vi.fn();
    function Ctl() { const [open, setOpen] = React.useState(false); return <Narrow><ShowMore id="c" expanded={open} onExpandedChange={(v) => { onExpandedChange(v); setOpen(v); }}>{LONG}</ShowMore></Narrow>; }
    await render(<Ctl />);
    expect(Math.round(text('c').getBoundingClientRect().height)).toBe(60);
    await userEvent.click(page.getByRole('button', { name: 'Show more' }));
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    await expect.element(page.getByRole('button', { name: 'Show less' })).toBeInTheDocument();
    await render(<Narrow><ShowMore id="o" expanded>{LONG}</ShowMore></Narrow>);
    await userEvent.click(page.getByRole('button', { name: 'Show less' }).last());
    await expect.element(page.getByRole('button', { name: 'Show less' }).last()).toBeInTheDocument();
  });

  test('defaultExpanded opens it at first; the button speaks the provider\'s language; the cut ends in an ellipsis', async () => {
    await render(<SerupaProvider labels={idLabels}><Narrow><ShowMore id="d" defaultExpanded>{LONG}</ShowMore><ShowMore id="e">{LONG}</ShowMore></Narrow></SerupaProvider>);
    await expect.element(page.getByRole('button', { name: 'Tampilkan lebih sedikit' })).toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Tampilkan lebih banyak' })).toBeInTheDocument();
    expect(css(text('e')).webkitLineClamp).toBe('3');
  });
});

describe('ShowMore in print', () => {
  test('printed, closed text shows in full and the Show more button is left out, since paper can\'t press it', async () => {
    await render(<Narrow><ShowMore id="s" lines={2}>{LONG}</ShowMore></Narrow>);
    const t = text('s'), more = page.getByRole('button', { name: 'Show more' }).element() as HTMLElement;
    await commands.printMedia(true);
    try {
      // Read after the text has had its frames to grow: the button stays in the page, only not shown. It used to be
      // measured away (the whole text fits on paper), so a read raced the removal (display '' on a detached button).
      for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
      expect([Math.round(t.getBoundingClientRect().height) > 40, t.scrollHeight - t.clientHeight <= 1, more.isConnected, getComputedStyle(more).display]).toEqual([true, true, true, 'none']);
    } finally { await commands.printMedia(false); }
    expect(Math.round(t.getBoundingClientRect().height)).toBe(40);
  });
});

describe('from the bug hunt of 19 December', () => {
  const LONG = 'A long review that runs over many lines in a narrow column, so only the first few show until the button is pressed. '.repeat(4);
  const Narrow = ({ children }: { children: React.ReactNode }) => <div style={{ width: '200px', fontSize: '14px', lineHeight: '20px' }}>{children}</div>;
  test('two presses before it redraws open it and close it again', async () => {
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    await render(<Narrow><ShowMore lines={2} onExpandedChange={onExpandedChange}>{LONG}</ShowMore></Narrow>);
    const btn = page.getByRole('button', { name: 'Show more' }).element() as HTMLButtonElement;
    btn.click();
    btn.click();
    await expect.poll(() => onExpandedChange.mock.calls.length).toBe(2);
    expect(onExpandedChange.mock.calls.map((c) => c[0])).toEqual([true, false]);
  });
  test('opened from the start (defaultExpanded), text that fits shows no Show less', async () => {
    await render(<div style={{ width: '600px', fontSize: '14px', lineHeight: '20px' }}><ShowMore lines={2} defaultExpanded>Short review.</ShowMore></div>);
    expect(page.getByRole('button', { name: 'Show less' }).query()).toBeNull();
  });
  test('Show less on text that a wider box now fits: the button goes, and focus goes to the text, not the page', async () => {
    function Box({ width }: { width: number }) {
      return <div style={{ width, fontSize: '14px', lineHeight: '20px' }}><ShowMore lines={2}>Fresh coffee, packed well and sent the same day.</ShowMore></div>;
    }
    const r = await render(<Box width={100} />);
    await userEvent.click(page.getByRole('button', { name: 'Show more' }));
    const less = page.getByRole('button', { name: 'Show less' }).element() as HTMLElement;
    await r.rerender(<Box width={600} />);
    less.click();
    await expect.poll(() => less.isConnected).toBe(false);
    expect(document.activeElement).not.toBe(document.body);
  });
});
