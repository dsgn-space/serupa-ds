import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { commands, page, userEvent } from 'vitest/browser';
import { css, withClampLeftOut } from '../../../tools/test/vitest/helpers';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';
import { ShowMore } from './ShowMore';
import { Button } from '../Button/Button';

const LONG = 'A long review that runs over many lines in a narrow column, so only the first few show until the button is pressed. '.repeat(4);
const el = (id: string) => document.getElementById(id) as HTMLElement;
const text = (id: string) => el(id).querySelector('[id$="-text"]') as HTMLElement;
const Narrow = ({ children }: { children: React.ReactNode }) => <div style={{ width: '200px', fontSize: '14px', lineHeight: '20px' }}>{children}</div>;

describe('ShowMore', () => {
  test('the toggle has the size and weight of the text it opens and sits at the end of its last line, closed and open, whatever that size is', async () => {
    await render(<>{[14, 18].map((n) => <div key={n} style={{ width: 240, fontSize: n, lineHeight: 1.5, fontWeight: 400 }}><ShowMore id={'z' + n} lines={2}>{LONG}</ShowMore></div>)}</>);
    for (const n of [14, 18]) {
      const b = el('z' + n).querySelector('button')!, t = text('z' + n);
      const inLastLine = () => { const r = b.getBoundingClientRect(), box = t.getBoundingClientRect(); return [Math.abs((r.top + r.bottom) / 2 - (box.bottom - n * 0.75)) <= 1, r.left >= box.left, r.right <= box.right + 1]; };
      expect([css(b).fontSize, css(b).fontWeight, inLastLine()]).toEqual([n + 'px', '400', [true, true, true]]);
      expect(t.getBoundingClientRect().height).toBe(n * 3);   // the room for it is taken from the last line, which stays one line
      expect(b.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
      b.click();
      await expect.poll(() => b.textContent).toBe('Show less');
      const words = document.createRange(); words.selectNodeContents(t);
      const last = [...words.getClientRects()].at(-1)!, r = b.getBoundingClientRect();
      // After the last word, or on a line of its own where that line is full.
      expect(b.hasAttribute('data-inline') ? r.left - last.right : r.left - t.getBoundingClientRect().left).toBeLessThan(10);
    }
  });

  test('only the last line gives way to the button; in several paragraphs it ends the last line that shows, and right to left it sits at the left', async () => {
    const P = 'Our Toraja beans are grown at 1,400 m on smallholder farms around Rantepao.';
    await render(<div style={{ width: '260px', fontSize: '14px', lineHeight: '20px' }}>
      <ShowMore id="w" lines={3}>{LONG}</ShowMore>
      <ShowMore id="p" lines={3}><p>{P}</p><p>{P}</p></ShowMore>
      <div dir="rtl"><ShowMore id="r" lines={2}>{LONG}</ShowMore></div>
    </div>);
    const lines = (id: string) => { const r = document.createRange(); r.selectNodeContents(text(id).querySelector('p') || text(id).firstChild!.firstChild!); return [...r.getClientRects()].filter((x) => x.height < 30); };
    const cut = lines('w').slice(0, 2).map((r) => Math.round(r.width));
    text('w').removeAttribute('data-room');   // as the lines are with no button
    expect(cut).toEqual(lines('w').slice(0, 2).map((r) => Math.round(r.width)));
    const at = (id: string) => { const b = el(id).querySelector('button')!.getBoundingClientRect(), t = text(id).getBoundingClientRect(); return { mid: Math.round(t.bottom - (b.top + b.bottom) / 2), left: b.left - t.left, right: t.right - b.right }; };
    expect([Math.abs(at('p').mid - 10) <= 1, at('p').right >= -1, Math.abs(at('r').mid - 10) <= 1, at('r').left < at('r').right]).toEqual([true, true, true, true]);
  });

  test('where not even a word fits beside the button, or the text doesn\'t end in words, it has a line of its own under the text', async () => {
    await render(<><div style={{ width: '70px', fontSize: '14px', lineHeight: '20px' }}><ShowMore id="n" lines={2}>{LONG}</ShowMore></div>
      <Narrow><ShowMore id="i" defaultExpanded lines={2}>{LONG}<div style={{ height: 60 }} /></ShowMore></Narrow></>);
    for (const id of ['n', 'i']) {
      const b = el(id).querySelector('button')!;
      expect([b.hasAttribute('data-inline'), b.getBoundingClientRect().top >= text(id).getBoundingClientRect().bottom - 1]).toEqual([false, true]);
    }
    expect(Math.round(text('n').getBoundingClientRect().height)).toBe(40);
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

  // WebKit (27 December): its scrollHeight leaves out the lines past the clamp, so cut text read as fitting and had no button.
  test('where scrollHeight leaves out the lines past the clamp, cut text still gets its Show more button, and text that fits still has none', () => withClampLeftOut(async () => {
    await render(<><Narrow><ShowMore id="w" lines={2}>{LONG}</ShowMore></Narrow><Narrow><ShowMore id="wf" lines={2}>Fresh coffee.</ShowMore></Narrow></>);
    expect(text('w').scrollHeight).toBe(text('w').clientHeight);   // the stand-in is on
    await expect.element(page.getByRole('button', { name: 'Show more' })).toHaveAttribute('aria-expanded', 'false');
    expect([el('wf').querySelector('button'), text('w').style.getPropertyValue('line-clamp'), text('w').style.getPropertyValue('-webkit-line-clamp'), text('w').style.getPropertyValue('display')]).toEqual([null, '', '', '']);   // the clamp put back
  }));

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

  test('lines runs from 1 to 6 (more counts as 6), from an attribute, so the cut is there before any script and under a strict CSP', async () => {
    await render(<Narrow><ShowMore id="l1" lines={1}>{LONG}</ShowMore><ShowMore id="l9" lines={9}>{LONG}</ShowMore></Narrow>);
    expect([Math.round(text('l1').getBoundingClientRect().height), Math.round(text('l9').getBoundingClientRect().height), text('l9').dataset.lines]).toEqual([20, 120, '6']);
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
    expect(css(text('e')).webkitLineClamp || css(text('e')).getPropertyValue('line-clamp')).toMatch(/^3( ellipsis)?$/);   // WebKit (December 2026) reads the clamp as line-clamp only, "3 ellipsis"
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

describe('ShowMore: focus kept on the text after Show less (Gemini 1 Jan)', () => {
  test('the text takes tabindex only while it holds focus', async () => {
    function Box({ width }: { width: number }) {
      return <SerupaProvider locale="en-US"><div style={{ width, fontSize: '14px', lineHeight: '20px' }}><ShowMore id="sm-blur" lines={2}>Fresh coffee, packed well and sent the same day.</ShowMore><Button id="sm-next">Next</Button></div></SerupaProvider>;
    }
    const r = await render(<Box width={100} />);
    await userEvent.click(page.getByRole('button', { expanded: false }));
    const less = page.getByRole('button', { expanded: true }).element() as HTMLElement;
    await r.rerender(<Box width={600} />);
    less.click();
    await expect.poll(() => less.isConnected).toBe(false);
    const text = el('sm-blur').querySelector('[id$="-text"]') as HTMLElement;
    expect(document.activeElement).toBe(text);
    el('sm-next').focus();
    expect(text.hasAttribute('tabindex')).toBe(false);
  });
});
