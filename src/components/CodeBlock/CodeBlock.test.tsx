import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { commands } from 'vitest/browser';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { CodeBlock } from './CodeBlock';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const CODE = 'const a = 1;\nconst b = 2;\nconst c = a + b;\n';
const pre = () => document.querySelector('pre') as HTMLPreElement;

// Keyboard scrolling is smooth: wait for it to stop before reading where it ended.
const settle = async (at: () => number) => { let was = NaN, now = at(); while (was !== now) { was = now; await new Promise((r) => setTimeout(r, 120)); now = at(); } return now; };

describe('CodeBlock', () => {
  test('a startLine that is Infinity is none: the lines count from 1', async () => {
    const s = await render(<CodeBlock code={'a\nb'} lineNumbers startLine={Infinity} />);
    expect(s.container.innerHTML).not.toContain('Infinity');
  });

  test('startLine={0} counts from 0, and line 0 can be highlighted', async () => {
    await render(<CodeBlock code={'a\nb'} lineNumbers startLine={0} highlight={[0]} />);
    expect([pre().style.counterReset, [...pre().querySelector('code')!.children].map((l) => l.tagName)]).toEqual(['srp-code-line -1', ['MARK', 'SPAN']]);
  });

  test('renders a <div>; ref, className and other props reach it; the code is in a <pre><code>', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<CodeBlock id="x" ref={ref} className="extra" data-x="y" code={CODE} language="js" />);
    const e = el('x');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component, e.dataset.language]).toEqual(['DIV', true, 'srp-code-block extra', 'y', 'code-block', 'js']);
    expect(pre().textContent).toBe('const a = 1;\nconst b = 2;\nconst c = a + b;');   // the last line break left out
    expect(pre().querySelector('code')!.className).toBe('srp-code-block__code language-js');
  });

  test('the copy button copies the whole code, and is named', async () => {
    let copied = '';
    const was = navigator.clipboard.writeText;
    navigator.clipboard.writeText = async (t: string) => { copied = t; };
    try {
      await render(<CodeBlock code={CODE} />);
      await userEvent.click(page.getByRole('button', { name: 'Copy code' }));
      await expect.poll(() => copied).toBe('const a = 1;\nconst b = 2;\nconst c = a + b;');
    } finally { navigator.clipboard.writeText = was; }
  });

  test('copyable={false} has no button; without a title the language shows in the header', async () => {
    await render(<><CodeBlock id="a" code={CODE} copyable={false} /><CodeBlock id="b" code={CODE} language="sh" /></>);
    expect(el('a').querySelector('button')).toBeNull();
    expect(el('a').firstElementChild!.tagName).toBe('PRE');   // no header above the code
    expect((el('b').firstElementChild as HTMLElement).innerText).toBe('sh');   // innerText: the copy button's tooltip is hidden
  });

  test('a box that scrolls is a named region in the tab order; one that fits is neither', async () => {
    await render(<div style={{ width: 200 }}><CodeBlock id="w" title="App.tsx" code={'x'.repeat(200)} /><CodeBlock id="n" code="ok" /></div>);
    const wide = el('w').querySelector('pre')!, small = el('n').querySelector('pre')!;
    await expect.poll(() => wide.getAttribute('tabindex')).toBe('0');
    await expect.element(page.getByRole('region', { name: 'App.tsx' })).toBeInTheDocument();
    expect([small.getAttribute('tabindex'), small.getAttribute('role')]).toEqual([null, null]);
    wide.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await expect.poll(() => wide.scrollLeft).toBeGreaterThan(0);
  });

  test('keyboard table: Tab reaches the copy button, then the code when it scrolls; the arrows scroll it each way', async () => {
    const code = Array.from({ length: 40 }, (_, i) => `const line${i} = '${'x'.repeat(120)}';`).join('\n');
    await render(<SerupaProvider locale="en-US"><div style={{ width: 240 }}><button id="cb-before">Before</button><CodeBlock id="t" title="long.ts" code={code} /></div></SerupaProvider>);
    const box = el('t').querySelector('pre')!;
    box.style.maxBlockSize = '120px';
    await expect.poll(() => box.getAttribute('tabindex')).toBe('0');
    el('cb-before').focus();
    await userEvent.tab();
    expect(document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent).toMatch(/Copy/);
    await userEvent.tab();
    expect(document.activeElement).toBe(box);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    const down = await settle(() => box.scrollTop);
    expect(down).toBeGreaterThan(0);
    await userEvent.keyboard('{ArrowUp}');
    expect(await settle(() => box.scrollTop)).toBeLessThan(down);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    const right = await settle(() => box.scrollLeft);
    expect(right).toBeGreaterThan(0);
    await userEvent.keyboard('{ArrowLeft}');
    expect(await settle(() => box.scrollLeft)).toBeLessThan(right);
  });

  test('a scrolling box with no title is named by its language, or "Code"', async () => {
    await render(<div style={{ width: 160 }}><CodeBlock language="sql" code={'y'.repeat(200)} /><CodeBlock code={'z'.repeat(200)} /></div>);
    await expect.element(page.getByRole('region', { name: 'sql' })).toBeInTheDocument();
    await expect.element(page.getByRole('region', { name: 'Code' })).toBeInTheDocument();
  });

  test('line numbers count from startLine, out of the copied text; highlight marks lines and ranges', async () => {
    await render(<CodeBlock code={'a\nb\nc\nd\ne'} lineNumbers startLine={9} highlight={[9, [11, 12], 40]} />);
    const lines = [...pre().querySelector('code')!.children];
    // Drawn, but not read: the counter's alternative text is empty, so a screen reader doesn't say "9 a 10 b…".
    expect(lines.map((l) => getComputedStyle(l, '::before').content)).toEqual(Array(5).fill('counter(srp-code-line) / ""'));
    expect(await commands.ariaSnapshot('pre')).not.toMatch(/\b(9|10|11)\b/);
    expect(lines.map((l) => l.tagName)).toEqual(['MARK', 'SPAN', 'MARK', 'MARK', 'SPAN']);
    expect(pre().textContent).toBe('a\nb\nc\nd\ne');
    // The numbers are counters: 9 to 13, the gutter two digits wide.
    expect(pre().style.counterReset).toBe('srp-code-line 8');
    expect(pre().style.getPropertyValue('--srp-code-digits')).toBe('2');
  });

  test('copied by hand, the code keeps its blank lines and indents, with line numbers or without (GR114)', async () => {
    const code = 'a = 1\n\n\nb = 2\n  c\n';
    await render(<><CodeBlock id="n" code={code} lineNumbers /><CodeBlock id="p" code={code} /><CodeBlock id="h" code={code} lineNumbers highlight={[2]} /></>);
    const copied = (id: string) => {
      const r = document.createRange();
      r.selectNodeContents(el(id).querySelector('code')!);
      const sel = getSelection()!;
      sel.removeAllRanges(); sel.addRange(r);
      // Safari ends a selection that runs to the end of a block line with a line break; code ends with one anyway.
      const text = sel.toString().replace(/\n$/, '');
      sel.removeAllRanges();
      return text;
    };
    expect(['n', 'p', 'h'].map(copied)).toEqual(Array(3).fill('a = 1\n\n\nb = 2\n  c'));
  });

  test('wrap breaks long lines instead of scrolling', async () => {
    await render(<div style={{ width: 200 }}><CodeBlock code={'word '.repeat(40)} wrap /></div>);
    expect(pre().scrollWidth).toBeLessThanOrEqual(pre().clientWidth + 1);
    expect(pre().getAttribute('tabindex')).toBeNull();
  });

  test('code reads left to right on a right-to-left page', async () => {
    await render(<div dir="rtl"><CodeBlock code="run();" /></div>);
    expect(css(pre()).direction).toBe('ltr');
  });

  test('its text, the muted words and marked lines read 4.5:1 in every theme', async () => {
    await render(<CodeBlock id="c" code={'a\nb'} language="ts" lineNumbers highlight={[2]} />);
    const mark = el('c').querySelector('mark')!, lang = el('c').firstElementChild!.firstElementChild!;   // the header's language
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(el('c')).backgroundColor;
      expect(contrast(css(el('c')).color, bg), th).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(lang).color, bg), th + ' language').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(mark).color, css(mark).backgroundColor), th + ' marked').toBeGreaterThanOrEqual(4.5);
      expect(contrast(getComputedStyle(mark, '::before').color, css(mark).backgroundColor), th + ' marked number').toBeGreaterThanOrEqual(4.5);
    }
    document.documentElement.removeAttribute('data-theme');
  });
});
