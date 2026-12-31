import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css, safeArea, ringCut } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { Lightbox, type LightboxItem } from './Lightbox';

const pic = (color: string, w = 80, h = 50) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${color}"/></svg>`);
const PHOTOS: LightboxItem[] = [
  { src: pic('red'), alt: 'A red square', caption: 'First' },
  { src: pic('green'), alt: 'A green square' },
  { src: pic('blue', 50, 80), alt: 'A blue tower', caption: 'Third' },
];
// The count is written in the language's digits, so a test that reads "2 of 3" says which language.
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
const dialog = () => document.querySelector('dialog') as HTMLDialogElement;
const title = () => document.getElementById(dialog().getAttribute('aria-labelledby') || '')?.textContent;
const described = () => document.getElementById(dialog().getAttribute('aria-describedby') || '')?.textContent;
// The arrow that leads nowhere is hidden, so it's found by asking for hidden ones too.
const prev = () => page.getByRole('button', { name: 'Previous image', includeHidden: true });
const next = () => page.getByRole('button', { name: 'Next image', includeHidden: true });
const said = (text: string) => expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toContain(text);

function Gallery(p: Partial<React.ComponentProps<typeof Lightbox>>) {
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  return (
    <>
      {PHOTOS.map((x, i) => <button key={x.src} type="button" onClick={() => { setIndex(i); setOpen(true); }}>{'Open ' + x.alt}</button>)}
      <Lightbox items={PHOTOS} {...p} open={open} onOpenChange={setOpen} index={index} onIndexChange={(n) => { setIndex(n); p.onIndexChange?.(n); }} />
    </>
  );
}

describe('Lightbox', () => {
  test('a modal dialog titled with the picture\'s alt and described by where it is; ref, className and props reach it', async () => {
    const ref = React.createRef<HTMLDialogElement>();
    await render(<Lightbox id="x" ref={ref} className="extra" data-x="y" items={PHOTOS} defaultOpen defaultIndex={1} />, { wrapper: EnUS });
    const d = dialog();
    expect([d.id, ref.current === d, d.classList.contains('extra'), d.dataset.x, d.open, title(), described()]).toEqual(['x', true, true, 'y', true, 'A green square', '2 of 3']);
    expect(d.querySelector('img')!.getAttribute('alt')).toBe('');   // the title names it; not read twice
    await expect.element(page.getByText('2 of 3', { exact: true }).last()).toBeVisible();
    expect(d.textContent.split('2 of 3').length - 1).toBe(1);   // shown once, between the arrows, not again under the title
  });

  test('the arrows move through the pictures, say each one, and stop at the ends; the caption follows', async () => {
    const onIndexChange = vi.fn<(i: number) => void>();
    await render(<Lightbox items={PHOTOS} defaultOpen onIndexChange={onIndexChange} />, { wrapper: EnUS });
    await expect.element(prev()).toBeDisabled();
    expect(prev().element().className).toContain('srp-btn--outline');
    await expect.element(page.getByText('First')).toBeVisible();
    await userEvent.click(next());
    expect([title(), described(), onIndexChange.mock.calls[0]![0]]).toEqual(['A green square', '2 of 3', 1]);
    await said('A green square, 2 of 3');
    await userEvent.click(next());
    await expect.element(next()).toBeDisabled();
    await expect.element(page.getByText('Third')).toBeVisible();
    await userEvent.click(prev());
    expect(title()).toBe('A green square');
  });

  test('Right and Left arrow, Home and End move it; in right-to-left text the arrows swap', async () => {
    const { rerender } = await render(<Lightbox items={PHOTOS} defaultOpen />);
    await userEvent.keyboard('{ArrowRight}');
    expect(title()).toBe('A green square');
    await userEvent.keyboard('{End}');
    expect(title()).toBe('A blue tower');
    await userEvent.keyboard('{ArrowRight}');   // the end, without loop
    expect(title()).toBe('A blue tower');
    await userEvent.keyboard('{Home}');
    expect(title()).toBe('A red square');
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');   // the browser's
    expect(title()).toBe('A red square');
    await rerender(<div dir="rtl"><Lightbox items={PHOTOS} defaultOpen /></div>);
    (next().element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowLeft}');   // forward in right-to-left text
    expect(title()).toBe('A green square');
    expect(next().element().querySelector('svg')).toBeTruthy();
  });

  test('the arrow that reaches the end turns off under focus, and focus goes to the other arrow, not out of the dialog', async () => {
    await render(<Lightbox items={PHOTOS} defaultOpen />);
    await userEvent.click(next());
    await userEvent.click(next());
    expect(title()).toBe('A blue tower');
    await expect.element(prev()).toHaveFocus();
    await userEvent.keyboard('{Enter}{Enter}');
    expect(title()).toBe('A red square');
    await expect.element(next()).toHaveFocus();
  });

  test('at either end the arrow that leads nowhere is gone, and the count stays where it was', async () => {
    await render(<Gallery />, { wrapper: EnUS });
    await userEvent.click(page.getByRole('button', { name: 'Open A red square' }));
    const dir = (name: string) => css(page.getByRole('button', { name, includeHidden: true }).element()).visibility, x = () => Math.round(page.getByText(/^\d of \d$/).last().element().getBoundingClientRect().x);
    const at = x();
    expect([dir('Previous image'), dir('Next image')]).toEqual(['hidden', 'visible']);
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => [dir('Previous image'), dir('Next image'), x()]).toEqual(['visible', 'visible', at]);
    await userEvent.keyboard('{End}');
    await expect.poll(() => [dir('Previous image'), dir('Next image'), x()]).toEqual(['visible', 'hidden', at]);
  });

  test('loop goes from the last picture to the first, and back', async () => {
    await render(<Lightbox items={PHOTOS} defaultOpen defaultIndex={2} loop />);
    await expect.element(next()).toBeEnabled();
    await userEvent.click(next());
    expect(title()).toBe('A red square');
    await userEvent.click(prev());
    expect(title()).toBe('A blue tower');
  });

  test('a sideways swipe with a finger moves it; a mouse drag and a mostly-upward swipe don\'t', async () => {
    await render(<Lightbox items={PHOTOS} defaultOpen />);
    const body = dialog().querySelector('[data-index]') as HTMLElement;
    const swipe = (type: string, x0: number, x1: number, y1 = 100) => {
      body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: type, isPrimary: true, clientX: x0, clientY: 100 }));
      body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: type, isPrimary: true, clientX: x1, clientY: y1 }));
    };
    swipe('mouse', 300, 100);
    expect(title()).toBe('A red square');
    swipe('touch', 300, 280, 300);   // mostly down: a scroll, not a swipe
    expect(title()).toBe('A red square');
    swipe('touch', 300, 100);
    await expect.poll(title).toBe('A green square');
    swipe('touch', 100, 300);
    await expect.poll(title).toBe('A red square');
    body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true, clientX: 300, clientY: 100 }));
    body.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerType: 'touch' }));
    body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', isPrimary: true, clientX: 50, clientY: 100 }));
    expect(title()).toBe('A red square');   // cancelled: the browser took it over
  });

  test('opened from a thumbnail at its picture, Escape closes it and focus goes back to that thumbnail', async () => {
    await render(<Gallery />);
    await userEvent.click(page.getByRole('button', { name: 'Open A blue tower' }));
    await expect.poll(() => dialog().open).toBe(true);
    expect(title()).toBe('A blue tower');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog()?.open ?? false).toBe(false);
    expect(document.activeElement?.textContent).toBe('Open A blue tower');
  });

  test('one picture has no arrows and no count; one that fails shows the broken-image icon and the arrows still work', async () => {
    const { rerender } = await render(<Lightbox items={[PHOTOS[0]!]} defaultOpen />);
    expect([dialog().querySelectorAll('button').length, described()]).toEqual([1, undefined]);   // only the ×
    await rerender(<Lightbox items={[{ src: 'data:image/png;base64,broken', alt: 'A receipt' }, ...PHOTOS]} defaultOpen />);
    await expect.poll(() => dialog().querySelector('[data-state]')?.getAttribute('data-state')).toBe('error');
    expect(dialog().querySelector('[data-state] svg')).toBeTruthy();
    await userEvent.click(next());
    await expect.poll(() => dialog().querySelector('[data-state]')?.getAttribute('data-state')).toBe('loaded');
  });

  test('a picture takes its own shape once loaded, and the given width and height before that', async () => {
    await render(<Lightbox items={[{ src: pic('blue', 50, 80), alt: 'Tall', width: 50, height: 80 }]} defaultOpen />);
    const stage = dialog().querySelector<HTMLElement>('[data-state]')!;
    expect(stage.style.getPropertyValue('--srp-lightbox-ratio')).toBe('50 / 80');
    await expect.poll(() => stage.getAttribute('data-state')).toBe('loaded');
    const r = stage.getBoundingClientRect();
    expect(Math.round((r.width / r.height) * 100) / 100).toBeCloseTo(0.63, 1);
  });

  test("the count is in the language's own digits, shown and said", async () => {
    await render(<SerupaProvider locale="ar-EG"><Lightbox items={PHOTOS} defaultOpen /></SerupaProvider>);
    expect(described()).toBe('١ of ٣');
    await userEvent.click(next());
    await said('A green square, ٢ of ٣');
  });

  test('the caption and the count read 4.5:1 on the dialog in every theme', async () => {
    await render(<Lightbox items={PHOTOS} defaultOpen />, { wrapper: EnUS });
    const caption = page.getByText('First').element() as HTMLElement, count = page.getByText('1 of 3', { exact: true }).last().element() as HTMLElement;
    const still = document.createElement('style'); still.textContent = '* { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(dialog().firstElementChild).backgroundColor;   // the Dialog's panel
      expect(contrast(css(caption).color, bg), th + ' caption').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(count).color, bg), th + ' count').toBeGreaterThanOrEqual(4.5);
    }
    document.documentElement.removeAttribute('data-theme');
    still.remove();
  });

  test('on a phone with a notch and a home bar, a tall picture shrinks by them, so the arrows stay on the screen', async () => {
    await page.viewport(390, 700);
    const screen = await render(<Lightbox open onOpenChange={() => {}} index={0} items={[{ src: pic('tomato', 400, 1200), alt: 'Tall' }]} />);
    const stage = () => (dialog().querySelector('img') as HTMLElement).parentElement!;
    await expect.poll(() => stage().getAttribute('data-state')).toBe('loaded');
    const before = Math.round(stage().getBoundingClientRect().height);
    await safeArea(async (on) => {
      if (!on) return;
      await expect.poll(() => before - Math.round(stage().getBoundingClientRect().height)).toBeGreaterThanOrEqual(80);
    });
    await page.viewport(1000, 700);
    await screen.unmount();
  });

  test('at 200% text on a phone the picture and both arrows still fit the dialog', async () => {
    await page.viewport(390, 844);
    document.documentElement.style.fontSize = '200%';
    try {
      await render(<Lightbox items={PHOTOS} defaultOpen defaultIndex={1} />, { wrapper: EnUS });
      const end = (role: 'button' | 'figure', name?: string) => page.getByRole(role, name ? { name } : {}).element().getBoundingClientRect().right;
      // The close button stands at the dialog's inner edge.
      await expect.poll(() => [end('button', 'Next image') <= end('button', 'Close') + 1, end('figure') <= end('button', 'Close') + 1]).toEqual([true, true]);
    } finally { document.documentElement.style.fontSize = ''; await page.viewport(1000, 700); }
  });

  test('the arrows stand over the picture\'s sides, 8px in and level with its middle, the count centered under the caption; Tab goes from Previous to Next', async () => {
    for (const w of [1000, 390]) {
      await page.viewport(w, 700);
      const r = await render(<Lightbox items={[pic('red', 800, 500), pic('green', 800, 500), pic('blue', 800, 500)].map((src, i) => ({ src, alt: 'Wide ' + i, caption: 'Said ' + i }))} defaultOpen defaultIndex={1} />, { wrapper: EnUS });
      await expect.poll(() => dialog().querySelector('img')?.parentElement?.getAttribute('data-state')).toBe('loaded');
      const box = (e: Element) => e.getBoundingClientRect(), img = box(dialog().querySelector('img')!), a = box(prev().element()), b = box(next().element());
      expect([a.left - img.left, img.right - b.right].map(Math.round), String(w)).toEqual([8, 8]);
      for (const x of [a, b]) expect(Math.abs((x.top + x.bottom) / 2 - (img.top + img.bottom) / 2)).toBeLessThanOrEqual(1);
      const count = box(page.getByText('2 of 3').element()), caption = box(page.getByText('Said 1').element());
      expect([count.top >= caption.bottom, Math.abs((count.left + count.right) / 2 - (img.left + img.right) / 2) <= 1]).toEqual([true, true]);
      (prev().element() as HTMLElement).focus();
      await userEvent.tab();
      expect(document.activeElement).toBe(next().element());
      await r.unmount();
    }
    await page.viewport(1000, 700);
  });

  test('a finger that starts on an arrow doesn\'t swipe: it presses it', async () => {
    const moves: number[] = [];
    await render(<Lightbox items={PHOTOS} defaultOpen defaultIndex={1} onIndexChange={(i) => moves.push(i)} />);
    const fire = (type: string, x: number) => next().element().dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 5, clientX: x, clientY: 100 }));
    fire('pointerdown', 300); fire('pointerup', 200);
    expect(moves).toEqual([]);
  });

  test('on a phone the arrows stay under the finger from one picture to the next, whatever their shapes', async () => {
    await page.viewport(390, 844);
    const shapes = [pic('red', 800, 500), pic('blue', 500, 800), pic('green', 900, 300)].map((src, i) => ({ src, alt: 'Shape ' + (i + 1), caption: i === 1 ? 'Only this one has a caption' : undefined }));
    const screen = await render(<Lightbox items={shapes} defaultOpen />, { wrapper: EnUS });
    const at: number[] = [], heights: number[] = [], middle = (r: DOMRect) => (r.top + r.bottom) / 2;
    for (let i = 0; i < 3; i++) {
      await expect.element(page.getByText(`${i + 1} of 3`)).toBeInTheDocument();
      await expect.poll(() => dialog().querySelector('img')?.parentElement?.getAttribute('data-state')).toBe('loaded');
      at.push(middle(next().element().getBoundingClientRect()));
      heights.push(dialog().querySelector('img')!.getBoundingClientRect().height);
      if (i < 2) await userEvent.click(next());
    }
    expect(new Set(heights.map(Math.round)).size).toBe(3);   // the shapes do differ
    expect(at.every((y) => Math.abs(y - at[0]!) <= 1), at.join()).toBe(true);
    await page.viewport(1000, 700);
    await screen.unmount();
  });

  test('the arrows\' focus rings show whole at the bottom of the dialog, whose body scrolls and clips', async () => {
    await render(<Lightbox items={PHOTOS} defaultOpen defaultIndex={1} />);
    await expect.element(next()).toBeEnabled();
    for (const arrow of [next(), prev()]) {
      const el = arrow.element() as HTMLElement;
      el.focus({ focusVisible: true });
      expect(ringCut(el)).toBe(0);
    }
  });
});

describe('Lightbox arrows in right-to-left text (bug hunt C24)', () => {
  // The way an arrow's chevron points on screen: its icon, flipped when the icon's CSS mirrors it.
  const way = (b: Element) => { const i = b.querySelector<HTMLElement>('[data-icon]')!; const flipped = getComputedStyle(i.querySelector('svg')!).scale.startsWith('-1'); return (i.dataset.icon === 'chevron_left') !== flipped ? 'left' : 'right'; };
  test('Previous points right and Next points left, flipped once', async () => {
    const { rerender } = await render(<div dir="ltr"><Lightbox items={PHOTOS} defaultOpen /></div>);
    expect([way(prev().element()), way(next().element())]).toEqual(['left', 'right']);
    await rerender(<div dir="rtl"><Lightbox items={PHOTOS} defaultOpen /></div>);
    await expect.poll(() => [way(prev().element()), way(next().element())]).toEqual(['right', 'left']);
  });
});

describe('Gemini, 24 December, AUD-002', () => {
  // Add to src/components/Lightbox/Lightbox.test.tsx
  describe('the audit\'s case', () => {
    test('pressing ArrowRight on Next image when reaching the last image hands focus to Previous image', async () => {
      await render(<Lightbox items={PHOTOS} defaultOpen defaultIndex={1} />, { wrapper: EnUS });
      (next().element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(title()).toBe('A blue tower');
      expect(next().element()).toBeDisabled();
      expect(document.activeElement).toBe(prev().element());
    });
  });
  
});

describe('Lightbox: quick presses', () => {
  test('two presses of Next before it renders move two pictures', async () => {
    const seen: number[] = [];
    await render(<Lightbox items={PHOTOS} defaultOpen onIndexChange={(i) => seen.push(i)} />, { wrapper: EnUS });
    const b = next().element() as HTMLButtonElement;
    b.click();
    b.click();
    expect(seen).toEqual([1, 2]);
  });
});

describe('Lightbox: Gemini, 25 December', () => {
  test('BUG-004: an aria-describedby you give is added to the count, not in place of it', async () => {
    await render(<><p id="g-lb-extra">Press Escape to close.</p><Lightbox items={PHOTOS} defaultOpen aria-describedby="g-lb-extra" /></>, { wrapper: EnUS });
    const ids = (dialog().getAttribute('aria-describedby') || '').split(/\s+/);
    expect([ids.length, ids[0], document.getElementById(ids[1]!)?.textContent]).toEqual([2, 'g-lb-extra', '1 of 3']);
  });

  test('BUG-005: the pictures coming down to one while Next image has focus moves it to the close button', async () => {
    const { rerender } = await render(<Lightbox items={PHOTOS} defaultOpen />, { wrapper: EnUS });
    (next().element() as HTMLElement).focus();
    await rerender(<Lightbox items={[PHOTOS[0]!]} defaultOpen />);
    await expect.poll(() => next().elements().length).toBe(0);
    await expect.poll(() => document.activeElement).toBe(page.getByRole('button', { name: 'Close' }).element());
  });

  test('BUG-008: an empty caption draws no empty caption', async () => {
    await render(<Lightbox items={[{ ...PHOTOS[0]!, caption: '' }]} defaultOpen />, { wrapper: EnUS });
    await expect.poll(() => !!dialog()?.open).toBe(true);
    expect(dialog().querySelector('figcaption')).toBeNull();
  });

  test('BUG-009: Shift+→ is left to the page (it selects text), not a turn of the page', async () => {
    await render(<Lightbox items={PHOTOS} defaultOpen />, { wrapper: EnUS });
    await expect.poll(() => title()).toBe(PHOTOS[0]!.alt);
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(title()).toBe(PHOTOS[0]!.alt);
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => title()).toBe(PHOTOS[1]!.alt);
  });
});
