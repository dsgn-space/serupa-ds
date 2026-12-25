import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css, safeArea } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { Tour, type TourStep } from './Tour';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const steps: TourStep[] = [
  { target: '#a', title: 'First', content: 'About a' },
  { target: '#b', title: 'Second', content: 'About b', placement: 'top' },
  { target: '#c', title: 'Third', content: 'About c', placement: 'right-start' },
];
function Page(props: Partial<React.ComponentProps<typeof Tour>>) {
  return (
    <div style={{ padding: 120 }}>
      <button id="opener">Opener</button>
      <button id="a">A</button> <button id="b">B</button> <button id="c">C</button>
      <Tour id="t" steps={steps} {...props} />
    </div>
  );
}
const button = (name: string) => [...el('t').querySelectorAll('button')].find((b) => b.textContent === name || b.getAttribute('aria-label') === name) as HTMLButtonElement;

describe('Tour', () => {
  test('the close button centers on the title line, at the padding corner (top and end insets equal)', async () => {
    await render(<Page defaultOpen />);
    const box = el('t').getBoundingClientRect();
    const x = button('Close').getBoundingClientRect();
    const title = el('t').querySelector('h2, [role=heading]') ?? el('t').querySelector('[id$="title"]')!;
    const range = document.createRange(); range.selectNodeContents(title); const line = range.getClientRects()[0]!;
    expect(Math.abs((x.top + x.height / 2) - (line.top + line.height / 2))).toBeLessThanOrEqual(0.5);
    expect(Math.round(x.top - box.top)).toBe(Math.round(box.right - x.right));
  });

  test('renders a <div>; ref, className and other props reach it', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Page defaultOpen ref={ref} className="extra" data-x="y" />);
    const e = el('t');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual(['DIV', true, 'srp-tour extra', 'y', 'tour']);
  });

  test('a dialog named by its title and described by its text; nothing shows when closed or with no steps', async () => {
    const { rerender } = await render(<Page />);
    expect(el('t').hidden).toBe(true);
    expect(el('t').textContent).toBe('');
    await rerender(<Page open />);
    const e = el('t');
    expect([e.hidden, e.getAttribute('role'), document.getElementById(e.getAttribute('aria-labelledby')!)!.textContent, document.getElementById(e.getAttribute('aria-describedby')!)!.textContent]).toEqual([false, 'dialog', 'First', 'About a']);
    expect(e.querySelector('h2')!.textContent).toBe('First');
    await rerender(<Page open steps={[]} />);
    expect(document.getElementById('t')).toBe(null);
  });

  test('headingLevel sets the title\'s heading', async () => {
    await render(<Page open headingLevel={3} />);
    expect(el('t').querySelector('h3')!.textContent).toBe('First');
  });

  test('the step\'s element gets the ring, and the panel sits beside it', async () => {
    await render(<Page open />);
    expect(el('a').hasAttribute('data-tour-target')).toBe(true);
    expect(css(el('a')).outlineStyle).toBe('solid');
    const a = el('a').getBoundingClientRect(), p = el('t').getBoundingClientRect();
    expect(p.top).toBeGreaterThanOrEqual(a.bottom);
    expect(el('t').classList.contains('srp-tour--center')).toBe(false);
  });

  test('Next, Back and Done walk the steps; the ring moves, onStepChange and onFinish are called', async () => {
    const onStepChange = vi.fn<(step: number) => void>(), onFinish = vi.fn(), onOpenChange = vi.fn();
    await render(<SerupaProvider locale="en"><Page defaultOpen onStepChange={onStepChange} onFinish={onFinish} onOpenChange={onOpenChange} /></SerupaProvider>);
    expect(button('Back')).toBe(undefined);
    await expect.element(page.getByText('Step 1 of 3')).toBeVisible();
    expect(getComputedStyle(page.getByText('Step 1 of 3').element()).fontVariantNumeric).toBe('tabular-nums');   // the count doesn't shift as the step changes
    await userEvent.click(button('Next'));
    expect([el('t').querySelector('h2')!.textContent, el('a').hasAttribute('data-tour-target'), el('b').hasAttribute('data-tour-target')]).toEqual(['Second', false, true]);
    await userEvent.click(button('Back'));
    expect(el('t').querySelector('h2')!.textContent).toBe('First');
    await userEvent.click(button('Next'));
    await userEvent.click(button('Next'));
    expect(button('Next')).toBe(undefined);
    await userEvent.click(button('Done'));
    expect(onStepChange.mock.calls.map((c) => c[0])).toEqual([1, 0, 1, 2]);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'close' });
    expect([el('t').hidden, el('c').hasAttribute('data-tour-target')]).toEqual([true, false]);
  });

  test('focus: each step\'s panel takes it, and it goes back to where it was when the tour ends', async () => {
    function Opened() {
      const [open, setOpen] = React.useState(false);
      return <><button id="go" onClick={() => setOpen(true)}>Go</button><Page open={open} onOpenChange={setOpen} /></>;
    }
    await render(<Opened />);
    await userEvent.click(el('go'));
    expect(document.activeElement).toBe(el('t'));
    await userEvent.click(button('Next'));
    expect(document.activeElement).toBe(el('t'));
    await userEvent.keyboard('{Escape}');
    expect(el('t').hidden).toBe(true);
    expect(document.activeElement).toBe(el('go'));
  });

  test('inside a shadow root, a selector finds its target there, and focus goes back to the button that opened it', async () => {
    function Opened() {
      const [open, setOpen] = React.useState(false);
      return <><button id="sgo" onClick={() => setOpen(true)}>Go</button><Page open={open} onOpenChange={setOpen} /></>;
    }
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Opened />, { container: inner });
      const root = host.shadowRoot!, tour = root.getElementById('t')!;
      await userEvent.click(root.getElementById('sgo')!);
      expect(root.activeElement).toBe(tour);
      expect(root.getElementById('a')!.hasAttribute('data-tour-target')).toBe(true);
      await userEvent.keyboard('{Escape}');
      expect(tour.hidden).toBe(true);
      expect(root.activeElement?.id).toBe('sgo');
    } finally { host.remove(); }
  });

  test('keyboard: Tab moves between the close button, Back and Next; Enter and Space press them', async () => {
    const onStepChange = vi.fn<(step: number) => void>();
    await render(<Page defaultOpen defaultStep={1} onStepChange={onStepChange} />);
    expect(document.activeElement).toBe(el('t'));
    await userEvent.tab();
    expect(document.activeElement).toBe(button('Close'));
    await userEvent.tab();
    expect(document.activeElement).toBe(button('Back'));
    await userEvent.tab();
    expect(document.activeElement).toBe(button('Next'));
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button('Back'));
    await userEvent.keyboard('{Enter}');
    expect(onStepChange).toHaveBeenLastCalledWith(0);
    el('t').focus();
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(button('Next'));
    await userEvent.keyboard(' ');
    expect(onStepChange).toHaveBeenLastCalledWith(1);
  });

  test('keyboard: Tab goes round the panel, never on to the page under it', async () => {
    await render(<Page defaultOpen defaultStep={1} />);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button('Next'));
    await userEvent.tab();
    expect(document.activeElement).toBe(button('Close'));
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button('Next'));
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button('Back'));
  });

  test('opened again, an uncontrolled tour starts over at defaultStep', async () => {
    function Reopen() {
      const [open, setOpen] = React.useState(true);
      return <><button id="again" onClick={() => setOpen(true)}>Take the tour</button><Page open={open} onOpenChange={setOpen} defaultStep={1} /></>;
    }
    await render(<Reopen />);
    expect(el('t').querySelector('h2')!.textContent).toBe('Second');
    await userEvent.click(button('Next'));
    expect(el('t').querySelector('h2')!.textContent).toBe('Third');
    await userEvent.click(button('Close'));
    expect(el('t').hidden).toBe(true);
    await userEvent.click(el('again'));
    expect([el('t').hidden, el('t').querySelector('h2')!.textContent, el('b').hasAttribute('data-tour-target')]).toEqual([false, 'Second', true]);
  });

  test('Escape and the close button end it, with their reasons; a press outside doesn\'t', async () => {
    const onOpenChange = vi.fn();
    await render(<Page defaultOpen onOpenChange={onOpenChange} />);
    await userEvent.click(el('opener'));
    expect(el('t').hidden).toBe(false);
    el('t').focus();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenLastCalledWith(false, { reason: 'escape' });
    expect(el('t').hidden).toBe(true);
  });

  test('the close button is named Close and ends it', async () => {
    const onOpenChange = vi.fn();
    await render(<Page open onOpenChange={onOpenChange} />);
    await userEvent.click(button('Close'));
    expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'close' });
  });

  test('a controlled step shows the step it is given', async () => {
    const { rerender } = await render(<Page open step={2} />);
    expect(el('t').querySelector('h2')!.textContent).toBe('Third');
    await userEvent.click(button('Back'));
    expect(el('t').querySelector('h2')!.textContent).toBe('Third');
    await rerender(<Page open step={0} />);
    expect(el('t').querySelector('h2')!.textContent).toBe('First');
  });

  test('a step with no target (or one not on the page) sits in the middle of the screen', async () => {
    await render(<Page open steps={[{ title: 'Welcome' }, { target: '#missing', title: 'Gone' }]} />);
    const p = el('t').getBoundingClientRect();
    expect(el('t').classList.contains('srp-tour--center')).toBe(true);
    expect(Math.abs(p.left + p.width / 2 - innerWidth / 2)).toBeLessThan(2);
    expect(el('t').getAttribute('aria-describedby')).toBe(null);
    await userEvent.click(button('Next'));
    expect(el('t').classList.contains('srp-tour--center')).toBe(true);
  });

  test('a target can be a ref or an element', async () => {
    function Refs() {
      const r = React.useRef<HTMLButtonElement>(null);
      return <><button ref={r} id="r">R</button><Tour id="t" open steps={[{ target: r, title: 'Ref' }]} /></>;
    }
    await render(<Refs />);
    expect(el('r').hasAttribute('data-tour-target')).toBe(true);
  });

  test('its text reads 4.5:1 on its background in every theme', async () => {
    await render(<SerupaProvider locale="en"><Page open /></SerupaProvider>);
    const count = page.getByText('Step 1 of 3').element() as HTMLElement;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(el('t')).color, css(el('t')).backgroundColor), th).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(count).color, css(el('t')).backgroundColor), th + ' count').toBeGreaterThanOrEqual(4.5);
    }
  });

  test('on a phone with a notch and a home bar, a step in the middle of the screen sits between them, and a long one stops short of them', async () => {
    await render(<Page open steps={[{ title: 'Welcome' }]} />);
    await safeArea(async (on) => {
      if (!on) return;
      await expect.poll(() => [css(el('t')).top, css(el('t')).bottom]).toEqual(['47px', '34px']);
      expect(parseFloat(css(el('t')).maxHeight)).toBe(innerHeight - 16 - 47 - 34);
    });
  });
});

describe('Tour ending on a step with no target (bug hunt C33)', () => {
  test('its panel leaves the top layer', async () => {
    const centered: TourStep[] = [{ title: 'Welcome', content: 'A look around' }];
    const { rerender } = await render(<Page steps={centered} open />);
    await expect.poll(() => el('t').matches(':popover-open')).toBe(true);
    await rerender(<Page steps={centered} open={false} />);
    await expect.poll(() => el('t').matches(':popover-open')).toBe(false);
  });
});

describe('Tour: the 18 December audit, run 3', () => {

  test('from a step whose element scrolled out of view to a step in the middle, the middle one shows', async () => {
    const mixed: TourStep[] = [{ target: '#scrolled-target', title: 'Step 1', content: 'In scroller' }, { title: 'Step 2', content: 'Centered step' }];
    const ui = (step: number) => (
      <div>
        <div id="scroller" style={{ height: 100, overflow: 'auto' }}><button type="button" id="scrolled-target">Target</button><div style={{ height: 600 }} /></div>
        <Tour id="t" open step={step} steps={mixed} />
      </div>
    );
    const { rerender } = await render(ui(0));
    await expect.poll(() => el('t').matches(':popover-open')).toBe(true);
    el('scroller').scrollTop = 500;
    await expect.poll(() => el('t').style.visibility).toBe('hidden');
    await rerender(ui(1));
    await expect.element(page.getByText('Centered step')).toBeInTheDocument();
    expect([css(el('t')).visibility, el('t').style.getPropertyValue('position-anchor')]).toEqual(['visible', '']);
  });

  test('taken off the page while open, it gives focus back to what opened it', async () => {
    const ui = (show: boolean) => <><button type="button" id="open-btn">Start</button><button type="button" id="target">Target</button>{show ? <Tour id="t" open steps={[{ target: '#target', title: 'Hi' }]} /> : null}</>;
    const { rerender } = await render(ui(false));
    el('open-btn').focus();
    await rerender(ui(true));
    await expect.poll(() => document.activeElement).toBe(el('t'));
    await rerender(ui(false));
    expect(document.activeElement).toBe(el('open-btn'));
  });

  test('a page that writes its steps inline doesn\'t scroll to the same step\'s element again on every render', async () => {
    function Host({ count }: { count: number }) {
      return <div><span>{count}</span><button type="button" id="target">Target</button><Tour id="t" open steps={[{ target: '#target', title: 'One', content: 'Text' }]} /></div>;
    }
    const spy = vi.spyOn(Element.prototype, 'scrollIntoView');
    try {
      const { rerender } = await render(<Host count={0} />);
      const first = spy.mock.calls.length;
      await rerender(<Host count={1} />);
      expect(spy.mock.calls.length).toBe(first);
    } finally { spy.mockRestore(); }
  });
});

describe('Tour: the 19 December bug hunt', () => {
  test('Escape on the page, outside the panel, ends a centered step as it ends an anchored one', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = await render(<Page open onOpenChange={onOpenChange} steps={[{ title: 'Centered' }]} />);
    el('opener').focus();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'escape' }]]);
    onOpenChange.mockClear();
    await rerender(<Page open onOpenChange={onOpenChange} steps={[{ target: '#a', title: 'Anchored' }]} />);
    el('opener').focus();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  test('a step whose content is an empty string has no text for the panel to be described by', async () => {
    await render(<Page open steps={[{ title: 'No text', content: '' }]} />);
    expect(el('t').getAttribute('aria-describedby')).toBeNull();
    expect(document.getElementById('t-text')).toBeNull();
  });
});

describe('Tour: Gemini, 25 December (the kind of Navbar BUG-002)', () => {
  test('the panel keeps the name and the description it is given, beside its own text', async () => {
    await render(<><span id="g-more">Takes a minute</span><Page open aria-label="Getting started" aria-describedby="g-more" /></>);
    await expect.poll(() => el('t').hidden).toBe(false);
    const by = (el('t').getAttribute('aria-describedby') || '').split(/\s+/);
    expect([el('t').getAttribute('aria-label'), el('t').getAttribute('aria-labelledby'), by.length, by[0]]).toEqual(['Getting started', null, 2, 'g-more']);
  });
});
