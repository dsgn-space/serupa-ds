import * as React from 'react';
import { flushSync } from 'react-dom';
import { afterAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, withMotion, settled } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { Dialog } from '../Dialog/Dialog';
import { topModal } from '../../internal/layers';
import { Popover } from '../Popover/Popover';
import { Kanban, type KanbanColumn } from '../Kanban/Kanban';
import { SortableList } from '../SortableList/SortableList';
import { Drawer, type DrawerProps } from './Drawer';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const drw = () => el('drw') as HTMLDialogElement;
const panel = (id = 'drw') => el(id).firstElementChild as HTMLElement;
const isOpen = () => drw().open;
// The title is the element that names the dialog (aria-labelledby).
const titleOf = (id: string) => document.getElementById(el(id).getAttribute('aria-labelledby')!) as HTMLElement;
const descOf = (id: string) => document.getElementById(el(id).getAttribute('aria-describedby')!) as HTMLElement;
// The body is the panel's part that holds the drawer's children.
const bodyOf = (id: string, inner: Element) => [...panel(id).children].find((c) => c.contains(inner)) as HTMLElement;
const box = () => { const r = panel().getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); };
// The panel slides in: read positions once every finite animation has ended (headless WebKit can start it late).

type Ctl = { setOpen: (v: boolean) => void; setSide: (s: DrawerProps['placement']) => void; setSize: (s: DrawerProps['size']) => void; setBd: (v: boolean) => void };
function App(props: { asks: boolean[]; ctl: Partial<Ctl>; dref?: React.Ref<HTMLDialogElement>; why?: string[] }) {
  const [open, setOpen] = React.useState(false), [side, setSide] = React.useState<DrawerProps['placement']>('end'), [size, setSize] = React.useState<DrawerProps['size']>('md'), [bd, setBd] = React.useState(true);
  Object.assign(props.ctl, { setOpen, setSide, setSize, setBd });
  const rows = []; for (let i = 0; i < 60; i++) rows.push(<p key={i}>Row {i}</p>);
  return <div style={{ height: '2000px' }}>
    <Button id="opener" onClick={() => setOpen(true)}>Filters</Button>
    <button id="behind">Behind</button>
    <Drawer id="drw" open={open} placement={side} size={size} closeOnBackdrop={bd} onOpenChange={(v, d) => { props.asks.push(v); if (props.why) props.why.push(d.reason); setOpen(v); }} title="Filters" description="Narrow the list." ref={props.dref} className="extra"
      footer={[<Button key={1} variant="secondary">Reset</Button>, <Button key={2} id="apply">Apply</Button>]}>
      <Input id="q" aria-label="Search" />{rows}
    </Drawer>
  </div>;
}
const openDrw = async () => { await userEvent.click(el('opener')); await expect.poll(() => isOpen()).toBe(true); await settled(); };
const reopen = async (ctl: Partial<Ctl>, fn: () => void) => {
  React.act(() => ctl.setOpen!(false));
  React.act(fn);
  React.act(() => ctl.setOpen!(true));
  await expect.poll(() => isOpen()).toBe(true);
  await settled();
};

describe('Drawer', () => {
  beforeEach(async () => { await page.viewport(1000, 700); });
  afterAll(async () => { await page.viewport(900, 700); });

  for (const modal of [true, false]) test(`inside a shadow root, focus goes back to the button that opened it, closed or taken off the page${modal ? '' : ', non-modal too'} (GR95)`, async () => {
    function Shadow() {
      const [open, setOpen] = React.useState(false), [shown, setShown] = React.useState(true);
      return <>
        <Button id="sopen" onClick={() => setOpen(true)}>Open</Button>
        {shown && <Drawer id="sdrw" modal={modal} open={open} onOpenChange={setOpen} title="Filters"><Input aria-label="Name" />
          <button id="sremove" onClick={() => setShown(false)}>Remove it</button></Drawer>}
      </>;
    }
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Shadow />, { container: inner });
      const root = host.shadowRoot!, opener = root.getElementById('sopen')!;
      const isOpen = () => (root.getElementById('sdrw') as HTMLDialogElement).open;
      await userEvent.click(opener);
      await expect.poll(isOpen).toBe(true);
      await settled();
      (root.querySelector('#sdrw input') as HTMLElement).focus();
      await userEvent.keyboard('{Escape}');
      await expect.poll(isOpen).toBe(false);
      expect(root.activeElement?.id).toBe('sopen');
      // Taken off the page while open, with focus inside it: the opener again.
      await userEvent.click(opener);
      await expect.poll(isOpen).toBe(true);
      await settled();
      await userEvent.click(root.getElementById('sremove')!);
      await expect.poll(() => root.getElementById('sdrw')).toBe(null);
      expect(root.activeElement?.id).toBe('sopen');
    } finally { host.remove(); }
  });

  test('a 320px screen: a long footer label wraps onto more lines inside the panel, whole, not cut with an ellipsis (GR74)', async () => {
    await page.viewport(320, 640);
    const label = 'Apply these filters to every one of your saved views';
    await render(<Drawer id="dww" open onOpenChange={() => {}} title="Filters" footer={[<Button key={1} variant="secondary">Reset</Button>, <Button key={2} id="dwapply">{label}</Button>]}>Pick filters.</Drawer>);
    await expect.poll(() => (el('dww') as HTMLDialogElement).open).toBe(true);
    await settled();
    const b = el('dwapply'), r = b.getBoundingClientRect(), q = panel('dww').getBoundingClientRect();
    const text = [...b.querySelectorAll('*')].find((x) => x.textContent === label) as HTMLElement;
    expect([r.right <= q.right + 0.5, text.scrollWidth <= text.clientWidth + 1, r.height > 40, b.textContent]).toEqual([true, true, true, label]);
    expect(b.previousElementSibling!.getBoundingClientRect().height).toBe(32);
  });

  // GR52: at 320x256 (400% zoom) a bottom drawer's header and footer filled the panel, the body was squeezed to 0px
  // and the footer sat below the screen (309-341px), clipped, with nothing to scroll; Tab focused Apply off screen.
  test('a short screen (320x256, 400% zoom), bottom and right: the panel scrolls as a whole, the body keeps its height, and focusing Apply brings it into view (GR52)', async () => {
    await page.viewport(320, 256);
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    for (const side of ['bottom', 'end'] as const) {
      React.act(() => ctl.setSide!(side));
      await openDrw();
      const p = panel(), r = p.getBoundingClientRect(), body = p.children[1] as HTMLElement;
      expect([side, Math.round(r.bottom) <= 256, body.getBoundingClientRect().height >= el('q').getBoundingClientRect().height, getComputedStyle(p).overflowY, p.scrollWidth <= p.clientWidth])
        .toEqual([side, true, true, 'auto', true]);
      el('apply').focus();
      await expect.poll(() => { const b = el('apply').getBoundingClientRect(), q = p.getBoundingClientRect(); return b.top >= q.top - 0.5 && b.bottom <= q.bottom + 0.5 && b.bottom <= 256; }).toBe(true);
      React.act(() => ctl.setOpen!(false));
      await expect.poll(() => isOpen()).toBe(false);
    }
  });

  test('closed at first: not shown', async () => {
    await render(<App asks={[]} ctl={{}} />);
    expect([isOpen(), getComputedStyle(drw()).display]).toEqual([false, 'none']);
  });

  test('data-state says open or closed, as the other overlays do (G11, ADR 0012)', async () => {
    await render(<App asks={[]} ctl={{}} />);
    expect(drw().dataset.state).toBe('closed');
    await openDrw();
    expect(drw().dataset.state).toBe('open');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => drw().dataset.state).toBe('closed');
  });

  test('open: a modal <dialog> named by the title and described by the description, focus inside; ref and className reach it; right, md (default): 384px wide, full height, against the right edge; the page behind doesn\'t scroll and can\'t be clicked', async () => {
    const ref = React.createRef<HTMLDialogElement>();
    await render(<App asks={[]} ctl={{}} dref={ref} />);
    el('opener').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => isOpen()).toBe(true);
    await settled();
    const d = drw();
    expect([d.matches(':modal'), d.getAttribute('aria-modal'), d.dataset.component, d.dataset.side]).toEqual([true, 'true', 'drawer', 'end']);
    expect([document.getElementById(d.getAttribute('aria-labelledby')!)!.textContent, document.getElementById(d.getAttribute('aria-describedby')!)!.textContent]).toEqual(['Filters', 'Narrow the list.']);
    expect([d.contains(document.activeElement), ref.current === d]).toEqual([true, true]);
    expect(d.className).toMatch(/extra/);
    expect(box()).toEqual([616, 0, 384, 700]);
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    const r = el('behind').getBoundingClientRect(), hit = document.elementFromPoint(r.left + 2, r.top + 2);
    expect(hit && hit.id).not.toBe('behind');
  });

  test('a backdrop press with a Popover open inside closes only the Popover; the next one asks to close the Drawer', async () => {
    const asks: boolean[] = [];
    await render(<Drawer id="dbp" open onOpenChange={(v) => asks.push(v)} title="Filters"><Popover trigger={<Button id="dbpt">Options</Button>}><p id="dbpc">Pick one</p></Popover></Drawer>);
    const d = el('dbp') as HTMLDialogElement;
    await expect.poll(() => d.open).toBe(true);
    await settled();
    await userEvent.click(el('dbpt'));
    await expect.poll(() => !!el('dbpc') && el('dbpc').getBoundingClientRect().height > 0).toBe(true);
    await userEvent.click(d, { position: { x: 20, y: 20 } });
    await expect.poll(() => !el('dbpc') || el('dbpc').getBoundingClientRect().height === 0).toBe(true);
    expect([d.open, asks.length]).toEqual([true, 0]);
    await userEvent.click(d, { position: { x: 20, y: 20 } });
    await expect.poll(() => asks.join()).toBe('false');
  });

  test('modal={false}: a side panel beside a usable page: not :modal or aria-modal, off the modal stack, the page still clicks and scrolls; Escape inside and the × close it; Escape on the page doesn\'t', async () => {
    const why: string[] = [], clicks: string[] = [];
    function Side() {
      const [open, setOpen] = React.useState(false);
      return <div style={{ height: '2000px' }}>
        <Button id="nmopen" onClick={() => setOpen(true)}>Details</Button>
        <button id="nmpage" onClick={() => clicks.push('page')}>On the page</button>
        <Drawer id="nm" modal={false} open={open} onOpenChange={(v, d) => { why.push(d.reason); setOpen(v); }} title="Details"><Input id="nmin" aria-label="Note" /></Drawer>
      </div>;
    }
    await render(<Side />);
    await userEvent.click(el('nmopen'));
    const d = el('nm') as HTMLDialogElement;
    await expect.poll(() => d.open).toBe(true);
    expect([d.matches(':modal'), d.getAttribute('aria-modal'), topModal() === d, d.contains(document.activeElement)]).toEqual([false, null, false, true]);
    const r = panel('nm').getBoundingClientRect();
    expect([Math.round(r.right), Math.round(r.width)]).toEqual([window.innerWidth, 384]);
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
    await userEvent.click(el('nmpage'));
    expect([clicks.join(), d.open, document.activeElement!.id]).toEqual(['page', true, 'nmpage']);
    await userEvent.keyboard('{Escape}');
    expect(d.open).toBe(true);
    el('nmin').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => d.open).toBe(false);
    expect(document.activeElement!.id).toBe('nmopen');
    await userEvent.click(el('nmopen'));
    await expect.poll(() => d.open).toBe(true);
    await userEvent.click(d.querySelector('button[aria-label="Close"]')!);
    await expect.poll(() => d.open).toBe(false);
    expect(why).toEqual(['escape', 'close']);
  });

  test('swipe to close: a touch drag toward the edge past a third closes it (reason "swipe"); a short slow one, a drag across, a mouse drag or swipeToClose={false} leave it open', async () => {
    const why: string[] = [];
    const one = (k: string, p: Partial<DrawerProps> = {}) => <Drawer key={k} id="sw" defaultOpen onOpenChange={(_, d) => why.push(d.reason)} title="Filters" {...p}><p id="swb">Body</p></Drawer>;
    // Events at real times, 100ms apart: a drag's speed comes from their time stamps.
    const swipe = async (dx: number, dy: number, o: { type?: string; from?: Element } = {}) => {
      const p = o.from || panel('sw'), r = p.getBoundingClientRect(), x = r.left + 40, y = r.top + 40;
      const ev = (name: string, cx: number, cy: number) => p.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: o.type || 'touch', clientX: cx, clientY: cy }));
      ev('pointerdown', x, y);
      for (let i = 1; i <= 4; i++) { await new Promise((f) => setTimeout(f, 100)); ev('pointermove', x + dx * i / 4, y + dy * i / 4); }
      ev('pointerup', x + dx, y + dy);
    };
    const d = () => el('sw') as HTMLDialogElement;
    const screen = await render(one('a'));
    await expect.poll(() => d().open).toBe(true);
    await swipe(60, 0);
    await swipe(0, 200);
    await swipe(200, 0, { type: 'mouse' });
    expect([d().open, panel('sw').style.translate, why.join()]).toEqual([true, '', '']);
    await swipe(200, 0);
    await expect.poll(() => d().open).toBe(false);
    await screen.rerender(one('b', { swipeToClose: false }));
    await expect.poll(() => d().open).toBe(true);
    await swipe(300, 0);
    expect(d().open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => d().open).toBe(false);
    // Bottom: dragged by the header (here its title), not the body (which scrolls).
    await screen.rerender(one('c', { placement: 'bottom' }));
    await expect.poll(() => d().open).toBe(true);
    await swipe(0, 300, { from: el('swb') });
    expect(d().open).toBe(true);
    await swipe(0, 300, { from: d().querySelector('h2')! });
    await expect.poll(() => d().open).toBe(false);
    expect(why).toEqual(['swipe', 'escape', 'swipe']);
  });

  test('keyboard table: Enter or Space on the × closes it, the same as Escape (FH1)', async () => {
    await render(<App asks={[]} ctl={{}} />);
    const closedBy: string[] = [];
    for (const k of ['{Enter}', '[Space]']) {
      await openDrw();
      (drw().querySelector('button[aria-label="Close"]') as HTMLElement).focus();
      await userEvent.keyboard(k);
      await expect.poll(() => isOpen()).toBe(false);
      closedBy.push(document.activeElement!.id);
    }
    expect(closedBy).toEqual(['opener', 'opener']);
  });

  // A touch drag along x through `path`: [dx from the start, ms after the move before]. Each event carries the time
  // the path gives it as its timeStamp, which the swipe speed is read from: a busy runner's late timer would otherwise
  // stretch 100ms to 300 and turn a flick into a slow drag (a flake in CI).
  const trace = async (p: HTMLElement, path: [number, number][], up = true) => {
    const r = p.getBoundingClientRect(), x = r.left + 40, y = r.top + 40;
    let t = performance.now();
    const ev = (name: string, cx: number) => {
      const e = new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 8, isPrimary: true, pointerType: 'touch', clientX: cx, clientY: y });
      Object.defineProperty(e, 'timeStamp', { value: t });
      p.dispatchEvent(e);
    };
    ev('pointerdown', x);
    let at = 0;
    for (const [dx, ms] of path) { await new Promise((f) => setTimeout(f, ms)); t += ms; ev('pointermove', x + dx); at = dx; }
    if (up) ev('pointerup', x + at);
  };

  test('swipe speed is the last 100ms (EN1): a slow drag that ends in a flick closes it short of a third; a flick back keeps it open past one', async () => {
    const why: string[] = [];
    const one = (k: string) => <Drawer key={k} id="sv" defaultOpen onOpenChange={(_, d) => why.push(d.reason)} title="Filters"><p>Body</p></Drawer>;
    const d = () => el('sv') as HTMLDialogElement;
    const screen = await render(one('a'));
    await expect.poll(() => d().open).toBe(true);
    const third = panel('sv').offsetWidth / 3;
    // Out past a third, then back a little, quickly: it stays.
    await trace(panel('sv'), [[20, 100], [third + 60, 100], [third + 80, 100], [third + 40, 30]]);
    await new Promise((f) => setTimeout(f, 50));
    expect([d().open, why]).toEqual([true, []]);
    // 30px in 300ms, then a flick: closed, though it ends short of a third.
    await screen.rerender(one('b'));
    await trace(panel('sv'), [[12, 100], [20, 100], [30, 100], [third - 10, 40]]);
    await expect.poll(() => d().open).toBe(false);
    expect(why).toEqual(['swipe']);
  });

  test('momentum (KW11): let go 8px short of a third while still moving that way at 0.15px/ms, it carries on about 15px and closes, as a scroll would; at 0.05px/ms (about 5px on) it springs back', async () => {
    const why: string[] = [];
    const one = (k: string) => <Drawer key={k} id="sm" defaultOpen onOpenChange={(_, d) => why.push(d.reason)} title="Filters"><p>Body</p></Drawer>;
    const d = () => el('sm') as HTMLDialogElement;
    const screen = await render(one('a'));
    await expect.poll(() => d().open).toBe(true);
    const third = panel('sm').offsetWidth / 3, end = Math.floor(third - 8);
    // Steady and slow, 5px every 100ms (0.05px/ms): it would only go on about 5px, so it stays.
    await trace(panel('sm'), Array.from({ length: 6 }, (_, i): [number, number] => [end - 25 + i * 5, 100]));
    await new Promise((f) => setTimeout(f, 50));
    expect([d().open, why]).toEqual([true, []]);
    // Steady, 15px every 100ms (0.15px/ms, under a flick): it would go on about 15px, past a third, so it closes.
    await screen.rerender(one('b'));
    await expect.poll(() => d().open).toBe(true);
    await trace(panel('sm'), Array.from({ length: 6 }, (_, i): [number, number] => [end - 75 + i * 15, 100]));
    await expect.poll(() => d().open).toBe(false);
    expect(why).toEqual(['swipe']);
  });

  test('a gentle flick closes it (0.2px/ms over the last 100ms); a pull away from the edge gives a little against resistance, with no gap behind it, and goes back (KW5a)', async () => {
    const why: string[] = [];
    const one = (k: string) => <Drawer key={k} id="sk" defaultOpen onOpenChange={(_, d) => why.push(d.reason)} title="Filters"><p>Body</p></Drawer>;
    const d = () => el('sk') as HTMLDialogElement;
    const screen = await render(one('a'));
    await expect.poll(() => d().open).toBe(true);
    // 25px in the last 100ms (0.25px/ms), 45px in all: short of a third, but a flick.
    await trace(panel('sk'), [[12, 100], [20, 100], [45, 100]]);
    await expect.poll(() => d().open).toBe(false);
    await screen.rerender(one('b'));
    await expect.poll(() => d().open).toBe(true);
    // Away from the edge: 200px inward moves it a little, at most 24px; the panel's ::after, a copy of its background just past its edge, covers the gap.
    const p = panel('sk');
    await trace(p, [[-40, 100], [-120, 100], [-200, 100]], false);
    const moved = -parseFloat(p.style.translate);
    const behind = getComputedStyle(p, '::after');
    expect([moved > 10 && moved < 24, behind.content, behind.translate, behind.backgroundColor === getComputedStyle(p).backgroundColor]).toEqual([true, '""', '100%', true]);   // a copy just past its edge
    p.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 8, isPrimary: true, pointerType: 'touch', clientX: 0, clientY: 0 }));
    await expect.poll(() => p.style.translate).toBe('');
    await expect.poll(() => getComputedStyle(p, '::after').content).toBe('none');   // back in place: no copy, so nothing spills
    expect([d().open, why]).toEqual([true, ['swipe']]);
  });

  test('let go after a swipe (EN1), the panel carries on from under the finger on a translate transition: back when it stays, out past its edge when it closes', async () => {
    await withMotion(async () => {
      const screen = await render(<Drawer key="a" id="sg" defaultOpen title="Filters"><p>Body</p></Drawer>);
      const d = () => el('sg') as HTMLDialogElement;
      await expect.poll(() => d().open).toBe(true);
      await settled();
      const p = panel('sg'), rest = p.getBoundingClientRect().left;
      await trace(p, [[20, 100], [40, 100], [60, 100]]);
      const back = p.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.transitionProperty);
      expect([back, p.getBoundingClientRect().left - rest > 30]).toEqual([['translate'], true]);
      await settled();
      await expect.poll(() => p.hasAttribute('data-settling')).toBe(false);
      expect([d().open, Math.round(p.getBoundingClientRect().left - rest), p.style.translate]).toEqual([true, 0, '']);
      await screen.rerender(<Drawer key="b" id="sg" defaultOpen title="Filters"><p>Body</p></Drawer>);
      await expect.poll(() => d().open).toBe(true);
      await settled();
      const q = panel('sg');
      await trace(q, [[40, 50], [120, 50], [200, 50]]);
      expect([d().open, q.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.transitionProperty)]).toEqual([true, ['translate']]);
      await expect.poll(() => d().open).toBe(false);
      await expect.poll(() => q.style.translate).toBe('');
    });
  });

  test('data-autofocus on a child chooses where focus lands when it opens, not the ×', async () => {
    await render(<Drawer id="daf" open title="Filters"><Input id="dafq" aria-label="Search" data-autofocus /></Drawer>);
    await expect.poll(() => (el('daf') as HTMLDialogElement).open).toBe(true);
    expect(document.activeElement!.id).toBe('dafq');
  });

  test('initialFocus picks where focus lands when it opens; finalFocus where it goes when it closes, back to the opener when that\'s gone (L8E20)', async () => {
    function App() {
      const [open, setOpen] = React.useState(false), [gone, setGone] = React.useState(false);
      const first = React.useRef<HTMLInputElement>(null), next = React.useRef<HTMLButtonElement>(null);
      return <>
        <button id="ifo" onClick={() => setOpen(true)}>Edit</button>
        {gone ? null : <button id="ifn" ref={next}>Next row</button>}
        <button id="ifg" onClick={() => setGone(true)}>Remove next</button>
        <Drawer id="ifd" open={open} onOpenChange={setOpen} title="Edit" initialFocus={first} finalFocus={next}>
          <Input aria-label="Notes" /><Input id="iff" ref={first} aria-label="Name" />
        </Drawer>
      </>;
    }
    await render(<App />);
    await userEvent.click(el('ifo'));
    await expect.poll(() => document.activeElement!.id).toBe('iff');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => (el('ifd') as HTMLDialogElement).open).toBe(false);
    expect(document.activeElement!.id).toBe('ifn');
    await userEvent.click(el('ifg'));
    await userEvent.click(el('ifo'));
    await expect.poll(() => document.activeElement!.id).toBe('iff');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => (el('ifd') as HTMLDialogElement).open).toBe(false);
    expect(document.activeElement!.id).toBe('ifo');
  });

  test('modal={false} unmounting leaves focus where it is when people had moved on to the page, and gives it back from inside it (L8E20)', async () => {
    function App({ show }: { show: boolean }) {
      const [open, setOpen] = React.useState(false);
      return <>
        <button id="nuo" onClick={() => setOpen(true)}>Details</button><input id="nup" aria-label="Page field" />
        {show ? <Drawer id="nud" modal={false} open={open} onOpenChange={setOpen} title="Details"><Input id="nui" aria-label="Note" /></Drawer> : null}
      </>;
    }
    const screen = await render(<App show />);
    await userEvent.click(el('nuo'));
    await expect.poll(() => (el('nud') as HTMLDialogElement).open).toBe(true);
    el('nui').focus();
    await screen.rerender(<App show={false} />);
    expect(document.activeElement!.id).toBe('nuo');
    await screen.rerender(<App show />);   // still open: it mounts open
    await expect.poll(() => (el('nud') as HTMLDialogElement).open).toBe(true);
    await userEvent.click(el('nup'));
    await screen.rerender(<App show={false} />);
    expect(document.activeElement!.id).toBe('nup');
  });

  test('StrictMode: a Drawer mounted open when a button is pressed gives focus back to that button when it closes (L8E20)', async () => {
    function App() {
      const [show, setShow] = React.useState(false);
      return <><button id="smo" onClick={() => setShow(true)}>Filters</button>{show ? <Drawer id="smd" open onOpenChange={() => setShow(false)} title="Filters" /> : null}</>;
    }
    await render(<React.StrictMode><App /></React.StrictMode>);
    await userEvent.click(el('smo'));
    await expect.poll(() => (el('smd') as HTMLDialogElement | null)?.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.getElementById('smd')).toBeNull();
    expect(document.activeElement!.id).toBe('smo');
  });

  test('defaultOpen: open on arrival with no open prop; the ×, Escape and the browser close it by themselves and tell onOpenChange(false) with why', async () => {
    const asks: string[] = [];
    const one = (k: string) => <Drawer key={k} id="drw" defaultOpen onOpenChange={(v, d) => asks.push(v + ' ' + d.reason)} title="Filters"><Input aria-label="Name" /></Drawer>;
    const screen = await render(one('a'));
    await expect.poll(() => isOpen()).toBe(true);
    expect(drw().matches(':modal')).toBe(true);
    await userEvent.click(drw().querySelector('button[aria-label="Close"]')!);
    await expect.poll(() => isOpen()).toBe(false);
    await screen.rerender(one('b'));
    await expect.poll(() => isOpen()).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen()).toBe(false);
    await screen.rerender(one('c'));
    await expect.poll(() => isOpen()).toBe(true);
    drw().close();
    await expect.poll(() => asks.join()).toBe('false close,false escape,false api');
  });

  test('right-to-left page: placement="end", the default, opens on the left, where the reading ends', async () => {
    document.documentElement.dir = 'rtl';
    try {
      await render(<Drawer id="drr" open title="Filters" />);
      await settled();
      expect(Math.round(panel('drr').getBoundingClientRect().left)).toBe(0);
    } finally { document.documentElement.dir = ''; }
  });

  test('right-to-left page: placement="start" opens on the right', async () => {
    document.documentElement.dir = 'rtl';
    try {
      await render(<Drawer id="drl2" open placement="start" title="Menu" />);
      await settled();
      const r = panel('drl2').getBoundingClientRect();
      expect([Math.round(r.right), Math.round(r.left) > 0]).toEqual([window.innerWidth, true]);
    } finally { document.documentElement.dir = ''; }
  });

  test('placement="start" and "end" follow the reading: start is the left edge, and the right one in a right-to-left page, where a drag to the right closes it', async () => {
    const edges = () => ['dst', 'den'].map((id) => { const r = panel(id).getBoundingClientRect(); return [Math.round(r.left) === 0, Math.round(r.right) === window.innerWidth]; });
    const screen = await render(<><Drawer id="dst" open modal={false} placement="start" title="Menu" /><Drawer id="den" open modal={false} placement="end" title="Details" /></>);
    await settled();
    expect(edges()).toEqual([[true, false], [false, true]]);
    document.documentElement.dir = 'rtl';
    try {
      const why: string[] = [];
      await screen.rerender(<><Drawer id="dst" open modal={false} placement="start" title="Menu" onOpenChange={(_, d) => why.push(d.reason)} /><Drawer id="den" open modal={false} placement="end" title="Details" /></>);
      await settled();
      expect(edges()).toEqual([[false, true], [true, false]]);
      const p = panel('dst'), r = p.getBoundingClientRect(), x = r.left + 40, y = r.top + 40;
      const ev = (name: string, cx: number) => p.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 9, isPrimary: true, pointerType: 'touch', clientX: cx, clientY: y }));
      ev('pointerdown', x);
      for (let i = 1; i <= 4; i++) { await new Promise((f) => setTimeout(f, 100)); ev('pointermove', x + 50 * i); }
      ev('pointerup', x + 200);
      await expect.poll(() => why.join()).toBe('swipe');
    } finally { document.documentElement.dir = ''; }
  });


  test('a parent that keeps open true: Escape asks each time and it stays open, even when the browser force-closes it on a second Escape', async () => {
    const asks: boolean[] = [];
    function Keep() {
      const [open, setOpen] = React.useState(false);
      return <><Button id="kopen" onClick={() => setOpen(true)}>Open</Button><Drawer id="dkeep" open={open} onOpenChange={(v) => asks.push(v)} title="Filters" /></>;
    }
    await render(<Keep />);
    await userEvent.click(el('kopen'));
    const d = el('dkeep') as HTMLDialogElement;
    await expect.poll(() => d.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => d.open).toBe(true);
    expect(asks.length).toBeGreaterThanOrEqual(3);   // the forced close asks once more
    expect([asks.every((v) => !v), d.matches(':modal'), topModal() === d]).toEqual([true, true, true]);
  });

  test('a Dialog opened from inside it: Escape closes only the Dialog, and the next Escape the Drawer', async () => {
    const asks: string[] = [];
    function Stack() {
      const [d, setD] = React.useState(true), [inner, setInner] = React.useState(false);
      return <Drawer id="drw" open={d} onOpenChange={(v) => { asks.push('drawer:' + v); setD(v); }} title="Filters">
        <Button id="more" onClick={() => setInner(true)}>Save as…</Button>
        <Dialog id="inner" open={inner} onOpenChange={(v) => { asks.push('dialog:' + v); setInner(v); }} title="Name"><Input aria-label="Name" /></Dialog>
      </Drawer>;
    }
    await render(<Stack />);
    await userEvent.click(el('more'));
    await expect.poll(() => (el('inner') as HTMLDialogElement).open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => (el('inner') as HTMLDialogElement).open).toBe(false);
    expect([isOpen(), asks.join()]).toEqual([true, 'dialog:false']);
    await userEvent.keyboard('{Escape}');
    await expect.poll(isOpen).toBe(false);
    expect(asks.join()).toBe('dialog:false,drawer:false');
  });

  test('long content scrolls in the body; the footer is pinned to the bottom, edge to edge, under a 1px line', async () => {
    await render(<App asks={[]} ctl={{}} />);
    await openDrw();
    const bd = bodyOf('drw', el('q')), ft = panel().lastElementChild as HTMLElement, f = ft.getBoundingClientRect();
    expect([bd.scrollHeight > bd.clientHeight, getComputedStyle(bd).overflowY]).toEqual([true, 'auto']);
    expect([Math.round(f.bottom), Math.round(f.left), Math.round(f.right), getComputedStyle(ft).borderTopWidth]).toEqual([700, 616, 1000, '1px']);
  });

  test('Tab stays inside the drawer; Escape asks to close, and focus goes back to the button that opened it', async () => {
    const asks: boolean[] = [];
    await render(<App asks={asks} ctl={{}} />);
    el('opener').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => isOpen()).toBe(true);
    for (let i = 0; i < 8; i++) await userEvent.keyboard('{Tab}');
    expect(drw().contains(document.activeElement) || document.activeElement === document.body).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen()).toBe(false);
    expect([asks.join(), document.activeElement!.id]).toEqual(['false', 'opener']);
  });

  test('a click inside the panel doesn\'t close it; nor does a press that starts on the panel and ends on the backdrop; a click on the backdrop asks to close, with reason "outside"', async () => {
    const asks: boolean[] = [], why: string[] = [];
    await render(<App asks={asks} why={why} ctl={{}} />);
    await openDrw();
    const title = titleOf('drw');
    await userEvent.click(title);
    expect(isOpen()).toBe(true);
    // The press goes down on the title and up on the backdrop, which the browser reports as a click on the <dialog>.
    let clicks = 0; const count = () => { clicks++; };
    drw().addEventListener('click', count);
    await userEvent.dragAndDrop(title, drw(), { sourcePosition: { x: 4, y: 4 }, targetPosition: { x: 20, y: 20 } });
    drw().removeEventListener('click', count);
    expect([isOpen(), asks.join(), clicks]).toEqual([true, '', 1]);
    await userEvent.click(drw(), { position: { x: 20, y: 20 } });
    await expect.poll(() => isOpen()).toBe(false);
    expect([asks.join(), why.join()]).toEqual(['false', 'outside']);
  });

  test('the × (a button named "Close") asks to close', async () => {
    await render(<App asks={[]} ctl={{}} />);
    await openDrw();
    const c = el('drw').querySelector('button[aria-label="Close"]') as HTMLElement;
    expect(c.getAttribute('aria-label')).toBe('Close');
    await userEvent.click(c);
    await expect.poll(() => isOpen()).toBe(false);
  });

  test('closed by the browser (dialog.close(), form method="dialog"): asks to close, and opens again next time', async () => {
    const asks: boolean[] = [];
    await render(<App asks={asks} ctl={{}} />);
    await openDrw();
    drw().close();
    await expect.poll(() => asks.join()).toBe('false');
    await openDrw();
    const f = document.createElement('form'); f.method = 'dialog'; f.id = 'fdrw'; f.innerHTML = '<button id="fsub">OK</button>';
    bodyOf('drw', el('q')).prepend(f);
    el('fsub').click();
    await expect.poll(() => asks.join()).toBe('false,false');
    f.remove();
    await openDrw();
    expect(isOpen()).toBe(true);
  });

  test('closeOnBackdrop={false}: a backdrop click leaves it open', async () => {
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    await reopen(ctl, () => ctl.setBd!(false));
    await userEvent.click(drw(), { position: { x: 20, y: 20 } });
    expect(isOpen()).toBe(true);
  });

  test('left, sm: 320px against the left edge; lg: 512px; bottom: full width against the bottom, at most the screen less 64px, rounded only on top; top: against the top, rounded only below', async () => {
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    await reopen(ctl, () => { ctl.setSide!('start'); ctl.setSize!('sm'); });
    const l = box();
    expect([l[0], l[2], l[3]]).toEqual([0, 320, 700]);
    await reopen(ctl, () => { ctl.setSide!('end'); ctl.setSize!('lg'); });
    const lg = box();
    expect([lg[0], lg[2]]).toEqual([488, 512]);
    await reopen(ctl, () => ctl.setSide!('bottom'));
    let r = panel().getBoundingClientRect(), s = getComputedStyle(panel());
    expect([Math.round(r.left), Math.round(r.width), Math.round(r.top), Math.round(r.bottom), s.borderTopLeftRadius, s.borderBottomLeftRadius]).toEqual([0, 1000, 64, 700, '12px', '0px']);
    await reopen(ctl, () => ctl.setSide!('top'));
    r = panel().getBoundingClientRect(); s = getComputedStyle(panel());
    expect([Math.round(r.top), Math.round(r.bottom), s.borderTopLeftRadius, s.borderBottomLeftRadius]).toEqual([0, 636, '0px', '12px']);
  });

  test('on a screen narrower than the drawer it takes the full width', async () => {
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    await page.viewport(300, 600);
    await reopen(ctl, () => ctl.setSide!('end'));
    const n = box();
    expect([n[0], n[2]]).toEqual([0, 300]);
  });

  test('look: 24px padding, the modal shadow cast toward the page, 16px between parts, a text-lg semibold title, slides in over 300ms; contrast: title, description and body text 4.5:1 on the panel in every theme; closed again, the page scrolls', async () => {
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    await reopen(ctl, () => {});
    const s = getComputedStyle(panel()), ti = getComputedStyle(titleOf('drw'));
    expect([s.paddingTop, s.rowGap, ti.fontSize, ti.fontWeight, withMotion(() => getComputedStyle(panel()).transitionDuration)]).toEqual(['24px', '16px', '18px', '600', '0.3s, 0.3s']);
    expect(s.boxShadow).toMatch(/-20px 0px 25px -5px/);
    const still = document.createElement('style'); still.textContent = '* { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = getComputedStyle(panel()).backgroundColor;
      for (const [sel, part] of [['title', titleOf('drw')], ['description', descOf('drw')], ['body text', bodyOf('drw', el('q')).querySelector('p')!]] as const) { const r = contrast(getComputedStyle(part).color, bg); n++; if (r < 4.5) low.push(`${th} ${sel} ${r.toFixed(2)}`); }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light'); still.remove();
    expect(low).toEqual([]);
    expect(n).toBe(18);
    React.act(() => ctl.setOpen!(false));
    await expect.poll(() => getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });

  test('the shadow falls from the panel toward the page, from one light above: up from a bottom sheet, sideways from a side panel, mirrored right to left; a top panel\'s falls down; --drawer-shadow sets one for every side', async () => {
    const cases = { bottom: ['bottom'], top: ['top'], start: ['start'], end: ['end'], startRtl: ['start', 'rtl'], endRtl: ['end', 'rtl'], own: ['bottom', 'ltr', { '--drawer-shadow': '0 0 0 1px red' }] } as const;
    await render(<>{Object.entries(cases).map(([k, [placement, dir = 'ltr', style]]: [string, readonly unknown[]]) => <div key={k} dir={dir as string}><Drawer id={`sh-${k}`} open={false} placement={placement as DrawerProps['placement']} title={k} style={style as React.CSSProperties}>x</Drawer></div>)}</>);
    const got = Object.fromEntries(Object.keys(cases).map((k) => {
      const d = el(`sh-${k}`) as HTMLDialogElement;
      d.showModal();
      const s = getComputedStyle(panel(`sh-${k}`)).boxShadow;
      d.close();
      return [k, s.replace(/rgba?\([^)]*\)\s*/g, '').trim()];
    }));
    const up = '0px -20px 25px -5px, 0px -8px 10px -6px', down = '0px 20px 25px -5px, 0px 8px 10px -6px';
    const toRight = '20px 0px 25px -5px, 8px 0px 10px -6px', toLeft = '-20px 0px 25px -5px, -8px 0px 10px -6px';
    expect(got).toEqual({ bottom: up, top: down, start: toRight, end: toLeft, startRtl: toLeft, endRtl: toRight, own: '0px 0px 0px 1px' });
  });

  test('--drawer-bg overrides one drawer', async () => {
    await render(<Drawer id="tok" open={false} title="T" style={{ '--drawer-bg': 'rgb(1, 2, 3)' } as React.CSSProperties}>x</Drawer>);
    const d = el('tok') as HTMLDialogElement;
    d.showModal();
    const c = getComputedStyle(panel('tok')).backgroundColor;
    d.close();
    expect(c).toBe('rgb(1, 2, 3)');
  });

  test('StrictMode: a Drawer open on mount stays on the modal stack (A1)', async () => {
    await render(<React.StrictMode><Drawer id="smd" open title="Opened on mount" /></React.StrictMode>);
    await expect.poll(() => (el('smd') as HTMLDialogElement).open).toBe(true);
    expect(topModal()).toBe(el('smd'));
  });
});

describe('Drawer: a body that scrolls', () => {
  test('a long body with nothing focusable takes Tab focus after the ×, as a region named by the title with a focus ring, and Page Down scrolls it; a short one stays out of the Tab order', async () => {
    const text = []; for (let i = 0; i < 80; i++) text.push(<p key={i}>Line {i}</p>);
    const screen = await render(<Drawer id="dsl" open onOpenChange={() => {}} title="Terms">{text}</Drawer>);
    const d = el('dsl') as HTMLDialogElement;
    await expect.poll(() => d.open).toBe(true);
    await settled();
    const body = bodyOf('dsl', d.querySelector('p')!);
    await expect.poll(() => body.tabIndex).toBe(0);
    expect([body.getAttribute('role'), document.getElementById(body.getAttribute('aria-labelledby')!)!.textContent]).toEqual(['region', 'Terms']);
    (d.querySelector('button[aria-label="Close"]') as HTMLElement).focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(body);
    expect([getComputedStyle(body).outlineStyle, parseFloat(getComputedStyle(body).outlineWidth) >= 2]).toEqual(['solid', true]);
    await userEvent.keyboard('{PageDown}');
    await expect.poll(() => body.scrollTop).toBeGreaterThan(100);
    await screen.rerender(<Drawer id="dsl" open onOpenChange={() => {}} title="Terms"><p>Short</p></Drawer>);
    await expect.poll(() => body.hasAttribute('tabindex')).toBe(false);
    expect(body.hasAttribute('role')).toBe(false);
  });
  test('your onCancel, onClose, onPointerDown and onClick run too, and the drawer still asks to close', async () => {
    const calls: string[] = [], asks: boolean[] = [];
    const rec = (n: string) => () => { calls.push(n); };
    await render(<Drawer id="dh" open onOpenChange={(v) => { asks.push(v); }} title="Hooks"
      onCancel={rec('cancel')} onClose={rec('close')} onPointerDown={rec('down')} onClick={rec('click')}><p>Body</p></Drawer>);
    const d = el('dh') as HTMLDialogElement;
    await expect.poll(() => d.open).toBe(true);
    await settled();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(d, { position: { x: 20, y: 20 } });
    d.close();
    await expect.poll(() => calls.includes('close')).toBe(true);
    expect([calls.filter((c) => c !== 'close').join(), asks.join()]).toEqual(['cancel,down,click', 'false,false,false']);
  });

  test('aria-labelledby and aria-describedby you pass win; no title, description or ×: no header, and a long body is a region named by aria-label, or with no name just a Tab stop', async () => {
    const text = []; for (let i = 0; i < 80; i++) text.push(<p key={i}>Line {i}</p>);
    const screen = await render(<div><h2 id="ext">Outside name</h2><p id="extd">Outside text</p>
      <Drawer id="dn" open onOpenChange={() => {}} title="Own" description="Own text" aria-labelledby="ext" aria-describedby="extd"><p>Short</p></Drawer></div>);
    const d = () => el('dn') as HTMLDialogElement;
    await expect.poll(() => d().open).toBe(true);
    expect([d().getAttribute('aria-labelledby'), d().getAttribute('aria-describedby')]).toEqual(['ext', 'extd']);
    await screen.rerender(<div><Drawer id="dn" open onOpenChange={() => {}} closeButton={false} aria-label="Terms">{text}</Drawer></div>);
    const body = () => bodyOf('dn', d().querySelector('p')!);
    // No header: the body is the panel's only part.
    expect([panel('dn').children.length, panel('dn').firstElementChild === body()]).toEqual([1, true]);
    await expect.poll(() => body().getAttribute('role')).toBe('region');
    expect([body().getAttribute('aria-label'), body().tabIndex]).toEqual(['Terms', 0]);
    await screen.rerender(<div><Drawer id="dn" open onOpenChange={() => {}} closeButton={false}>{text}</Drawer></div>);
    await expect.poll(() => body().hasAttribute('role')).toBe(false);
    expect([body().tabIndex, body().hasAttribute('aria-label')]).toEqual([0, false]);
  });
});

describe('Drawer: motion (DZ1)', () => {
  // WebKit reports a ::backdrop transition with no pseudoElement, on the dialog itself; the dialog has no opacity transition of its own.
  const backdropOf = (d: Element) => document.getAnimations().filter((a) => a.effect instanceof KeyframeEffect && a.effect.target === d && (a.effect.pseudoElement === '::backdrop' || (!a.effect.pseudoElement && a instanceof CSSTransition && a.transitionProperty === 'opacity')));
  const ms = (a: Animation) => Number(a.effect!.getComputedTiming().duration);
  const props = (l: Animation[]) => l.filter((a) => a instanceof CSSTransition).map((a) => [(a).transitionProperty, ms(a)]);
  test('slides in with a transition (backdrop fading with it) and back out to its edge faster, shown until it has gone while focus is back at once and presses go through; reopened mid-way it turns back from where it is', async () => {
    await withMotion(async () => {
      const ctl: Partial<Ctl> = {};
      await render(<App asks={[]} ctl={ctl} />);
      const d = drw(), pn = panel();
      await userEvent.click(el('opener'));
      expect([props(pn.getAnimations()), pn.getAnimations().some((a) => a instanceof CSSAnimation), props(backdropOf(d))]).toEqual([[['translate', 300]], false, [['opacity', 300]]]);
      await settled();
      expect(getComputedStyle(pn).translate).toBe('none');

      React.act(() => ctl.setOpen!(false));
      // Kept in the top layer while it slides out only where overlay can be held (Chromium); elsewhere it closes at once.
      const holds = CSS.supports('overlay', 'auto');
      expect([isOpen(), document.activeElement, getComputedStyle(d).display]).toEqual([false, el('opener'), holds ? 'flex' : 'none']);
      if (!holds) return;
      expect([getComputedStyle(pn).pointerEvents, props(pn.getAnimations()), props(backdropOf(d))]).toEqual(['none', [['translate', 200]], [['opacity', 200]]]);
      await new Promise((ok) => setTimeout(ok, 80));
      const mid = parseFloat(getComputedStyle(pn).translate);
      expect(mid).toBeGreaterThan(5);
      flushSync(() => ctl.setOpen!(true));
      expect(isOpen()).toBe(true);
      expect(Math.abs(parseFloat(getComputedStyle(pn).translate) - mid)).toBeLessThan(40);
      await settled();
      expect(getComputedStyle(pn).translate).toBe('none');
      React.act(() => ctl.setOpen!(false));
      await settled();
      expect(getComputedStyle(d).display).toBe('none');
    });
  });

  test('open on arrival (defaultOpen): there from the first frame, not slid in; a swipe follows the finger with no transition, and let go short it slides back', async () => {
    await withMotion(async () => {
      await render(<Drawer id="drw" defaultOpen title="Filters"><p>Body</p></Drawer>);
      const d = drw(), pn = panel();
      await expect.poll(() => d.open).toBe(true);
      expect([pn.getAnimations().length, backdropOf(d).length, getComputedStyle(pn).translate]).toEqual([0, 0, 'none']);
      const r = pn.getBoundingClientRect(), y = r.top + 40, x0 = r.left + 40;
      const ev = (name: string, cx: number) => pn.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: cx, clientY: y }));
      // A slow drag, 30px over 150ms, let go well short of a third: it goes back.
      ev('pointerdown', x0); ev('pointermove', x0 + 20);
      await new Promise((ok) => setTimeout(ok, 150));
      ev('pointermove', x0 + 50);
      expect([pn.hasAttribute('data-dragging'), getComputedStyle(pn).translate, pn.getAnimations().length]).toEqual([true, '50px', 0]);
      ev('pointerup', x0 + 50);
      expect([d.open, pn.hasAttribute('data-dragging')]).toEqual([true, false]);
      expect(pn.getAnimations().length).toBeGreaterThan(0);
      await settled();
      expect(getComputedStyle(pn).translate).toBe('none');
    });
  });

  test('right and bottom: the panel slides straight in from its edge and straight back out to it, every frame, and the drawer never scrolls (FN1)', async () => {
    if (!CSS.supports('overlay', 'auto')) return;
    await withMotion(async () => {
      const ctl: Partial<Ctl> = {};
      await render(<App asks={[]} ctl={ctl} />);
      const d = drw(), pn = panel();
      for (const side of ['end', 'bottom'] as const) {
        React.act(() => ctl.setSide!(side));
        const edge = () => { const r = pn.getBoundingClientRect(); return Math.round(side === 'end' ? r.left : r.top); };
        const frames = async () => { const seen: number[] = []; do { seen.push(edge()); await new Promise(requestAnimationFrame); } while (pn.getAnimations().length); if (getComputedStyle(d).display !== 'none') seen.push(edge()); return seen; };
        const scrolled: number[] = [];
        const onScroll = () => scrolled.push(d.scrollLeft + d.scrollTop);
        d.addEventListener('scroll', onScroll);
        flushSync(() => ctl.setOpen!(true));
        const enter = await frames();
        flushSync(() => ctl.setOpen!(false));
        const exit = await frames();
        d.removeEventListener('scroll', onScroll);
        // In: from past the screen's edge, only ever toward where it rests; out: only ever back past the edge.
        const rest = enter[enter.length - 1]!, far = side === 'end' ? innerWidth : innerHeight;
        expect([enter[0]! >= far - 2, enter.every((v, i) => i === 0 || v <= enter[i - 1]! + 1), rest < far]).toEqual([true, true, true]);
        expect([exit[0]! <= rest + 1, exit.every((v, i) => i === 0 || v >= exit[i - 1]! - 1), exit.filter((v) => v < rest - 1)]).toEqual([true, true, []]);
        expect([scrolled, d.scrollLeft, d.scrollTop]).toEqual([[], 0, 0]);
      }
    });
  });
});

describe('Drawer: unsaved (13)', () => {
  function Form(props: { why: string[]; unsaved?: boolean; modal?: boolean }) {
    const [open, setOpen] = React.useState(true);
    return <>
      <button id="opener" onClick={() => setOpen(true)}>Open</button>
      <Drawer id="form" open={open} modal={props.modal} unsaved={props.unsaved ?? true} onOpenChange={(v, d) => { props.why.push(d.reason); setOpen(v); }} title="Edit filter"
        footer={<Button id="cancel" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>}>
        <Input id="name" aria-label="Name" defaultValue="Atlas" />
      </Drawer>
    </>;
  }
  const form = () => el('form') as HTMLDialogElement;
  const question = () => document.querySelector<HTMLDialogElement>('dialog[role="alertdialog"]');
  const button = (name: string) => [...question()!.querySelectorAll('button')].find((b) => b.textContent === name)!;

  test('the app closing it while the question shows takes the question away, and opening it again asks afresh (GR96)', async () => {
    let set: (v: boolean) => void = () => {};
    function App() {
      const [open, setOpen] = React.useState(true); set = setOpen;
      return <Drawer id="form" open={open} unsaved onOpenChange={setOpen} title="Edit filter"><Input id="name" aria-label="Name" /></Drawer>;
    }
    await render(<App />);
    await expect.poll(() => form().open).toBe(true);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(true);
    set(false);
    await expect.poll(() => [form().open, !!question()?.open]).toEqual([false, false]);
    set(true);
    await expect.poll(() => form().open).toBe(true);
    expect(question()?.open ?? false).toBe(false);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Discard'));
    await expect.poll(() => [form().open, !!question()?.open]).toEqual([false, false]);
  });

  test('Escape, the ×, the backdrop and a swipe ask "Discard changes?" first, with Keep editing focused; Keep editing goes back; Discard closes it with the first reason', async () => {
    const why: string[] = [];
    await render(<Form why={why} />);
    await expect.poll(() => form().open).toBe(true);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(true);
    await expect.poll(() => document.activeElement?.textContent).toBe('Keep editing');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(false);
    expect([why, form().open]).toEqual([[], true]);
    await userEvent.click(page.getByRole('button', { name: 'Close' }));
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Keep editing'));
    await expect.poll(() => question()?.open).toBe(false);
    // A swipe past a third: the panel comes back, and it asks.
    const p = panel('form'), r = p.getBoundingClientRect(), x = r.left + 40, y = r.top + 40;
    const ev = (name: string, cx: number) => p.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 9, isPrimary: true, pointerType: 'touch', clientX: cx, clientY: y }));
    ev('pointerdown', x);
    for (let i = 1; i <= 4; i++) { await new Promise((f) => setTimeout(f, 100)); ev('pointermove', x + 300 * i / 4); }
    ev('pointerup', x + 300);
    await expect.poll(() => question()?.open).toBe(true);
    expect([why, form().open, p.style.translate]).toEqual([[], true, '']);
    await userEvent.click(button('Keep editing'));
    await expect.poll(() => question()?.open).toBe(false);
    await userEvent.click(document.body, { position: { x: 4, y: 4 } });
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Discard'));
    await expect.poll(() => form().open).toBe(false);
    expect([why, (el('name') as HTMLInputElement | null)?.value]).toEqual([['outside'], 'Atlas']);
  });

  test('without changes it closes at once; Cancel closes without asking; a browser close asks and keeps it open; beforeunload is cancelled only while open with changes', async () => {
    const why: string[] = [];
    const screen = await render(<Form why={why} unsaved={false} />);
    await expect.poll(() => form().open).toBe(true);
    const leave = () => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
    expect(leave()).toBe(false);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => form().open).toBe(false);
    expect([why, question()]).toEqual([['escape'], null]);
    await screen.rerender(<Form why={why} unsaved />);
    await userEvent.click(el('opener'));
    await expect.poll(() => form().open).toBe(true);
    expect(leave()).toBe(true);
    flushSync(() => form().close());
    await expect.poll(() => question()?.open).toBe(true);
    expect([why, form().open]).toEqual([['escape'], true]);
    await userEvent.click(button('Keep editing'));
    await expect.poll(() => question()?.open).toBe(false);
    await userEvent.click(el('cancel'));
    await expect.poll(() => form().open).toBe(false);
    expect([why, question()?.open ?? false, leave()]).toEqual([['escape'], false, false]);
  });

  test('a side panel (modal={false}) asks too: Escape inside it, and a browser close shows it again', async () => {
    const why: string[] = [];
    await render(<Form why={why} modal={false} />);
    await expect.poll(() => form().open).toBe(true);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Keep editing'));
    await expect.poll(() => question()?.open).toBe(false);
    flushSync(() => form().close());
    await expect.poll(() => question()?.open).toBe(true);
    expect(form().open).toBe(true);
    await userEvent.click(button('Discard'));
    await expect.poll(() => form().open).toBe(false);
    expect(why).toEqual(['api']);
  });

  test('opened inside a <form> with a field or form in it, it warns once (overlay-in-form); outside a form, or with only text, it doesn\'t', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const calls = () => warn.mock.calls.filter(([m]) => /overlay-in-form/.test(String(m)) && /^Drawer:/.test(String(m)));
    try {
      const { rerender } = await render(<><Drawer open title="Share" onOpenChange={() => {}}><input aria-label="Email" /></Drawer><form><Drawer open title="Info" onOpenChange={() => {}}>Plain words.</Drawer></form></>);
      expect(calls()).toHaveLength(0);
      await rerender(<></>);
      await render(<form><Drawer open title="Rename" onOpenChange={() => {}}><input aria-label="Name" /></Drawer></form>);
      expect(calls()).toHaveLength(1);
      expect(String(calls()[0]![0])).toMatch(/^Drawer: it's inside a <form>/);
    } finally { warn.mockRestore(); }
  });

  // The sheet's handle: the button named Expand, or Collapse at the tallest stop.
  const handleOf = (d: HTMLElement) => d.querySelector<HTMLButtonElement>('button[aria-label="Expand"], button[aria-label="Collapse"]');
  describe('snapPoints (bottom sheet)', () => {
    const vh = () => (el('bs') as HTMLDialogElement).clientHeight;
    const height = () => Math.round(panel('bs').getBoundingClientRect().height);
    const handle = () => handleOf(el('bs'))!;
    // A touch drag along y from the sheet's header, events 100ms apart, at real times.
    const pull = async (dy: number, steps = 4, gap = 100) => {
      const p = el('bs').querySelector('h2')!, r = p.getBoundingClientRect(), x = r.left + 20, y = r.top + 10;
      const ev = (name: string, cy: number) => p.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 9, isPrimary: true, pointerType: 'touch', clientX: x, clientY: cy }));
      ev('pointerdown', y);
      for (let i = 1; i <= steps; i++) { await new Promise((f) => setTimeout(f, gap)); ev('pointermove', y + dy * i / steps); }
      ev('pointerup', y + dy);
    };
    const sheet = (p: Partial<DrawerProps> = {}) => <Drawer id="bs" placement="bottom" defaultOpen title="Route" snapPoints={[0.4, 0.9]} {...p}><p>Body</p></Drawer>;

    test('it opens at the shortest stop; the handle goes to the next and back, named for what it does', async () => {
      const snaps: number[] = [];
      await render(sheet({ onSnapChange: (i) => snaps.push(i) }));
      await expect.poll(() => (el('bs') as HTMLDialogElement).open).toBe(true);
      await expect.poll(() => Math.abs(height() - Math.round(vh() * 0.4))).toBeLessThan(2);
      expect([handle().getAttribute('aria-label'), panel('bs').dataset.snap]).toEqual(['Expand', '0']);
      await userEvent.click(handle());
      await expect.poll(() => Math.abs(height() - Math.round(vh() * 0.9))).toBeLessThan(2);
      expect(handle().getAttribute('aria-label')).toBe('Collapse');
      await userEvent.click(handle());
      expect(snaps).toEqual([1, 0]);
    });

    test('a drag up past the middle goes to the tall stop, a short one goes back, and one well down from the shortest closes it', async () => {
      const why: string[] = [];
      await render(sheet({ onOpenChange: (_, d) => why.push(d.reason) }));
      await expect.poll(() => (el('bs') as HTMLDialogElement).open).toBe(true);
      await pull(-40, 4, 150);
      await expect.poll(() => panel('bs').dataset.snap).toBe('0');
      await pull(-(vh() * 0.4), 4, 150);
      await expect.poll(() => panel('bs').dataset.snap).toBe('1');
      await expect.poll(() => Math.abs(height() - Math.round(vh() * 0.9))).toBeLessThan(2);
      expect(panel('bs').style.height).toBe('');   // back to its stop's share, so it follows the screen's height
      await pull(vh() * 0.5, 4, 150);
      await expect.poll(() => panel('bs').dataset.snap).toBe('0');
      expect(why).toEqual([]);
      await pull(vh() * 0.35, 4, 150);
      await expect.poll(() => (el('bs') as HTMLDialogElement).open).toBe(false);
      expect(why).toEqual(['swipe']);
    });

    test('with motion, the handle and a let-go drag glide on translate, never height, then hand back to the stop; one well down slides out', async () => {
      await withMotion(async () => {
        await render(sheet());
        await expect.poll(() => (el('bs') as HTMLDialogElement).open).toBe(true);
        await settled();
        const p = panel('bs');
        const moving = () => p.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.transitionProperty);
        await userEvent.click(handle());
        expect([moving(), p.hasAttribute('data-settling')]).toEqual([['translate'], true]);
        await expect.poll(() => p.hasAttribute('data-settling')).toBe(false);
        expect([p.style.height, p.style.translate, Math.abs(height() - Math.round(vh() * 0.9)) < 2]).toEqual(['', '', true]);
        await pull(vh() * 0.5, 4, 150);
        await expect.poll(() => panel('bs').dataset.snap).toBe('0');
        expect(moving()).toEqual(['translate']);
        await expect.poll(() => p.hasAttribute('data-settling')).toBe(false);
        expect([p.style.height, p.style.translate]).toEqual(['', '']);
        await pull(vh() * 0.35, 4, 150);
        expect(moving()).toEqual(['translate']);
        await expect.poll(() => (el('bs') as HTMLDialogElement).open).toBe(false);
      });
    });

    test('swipeToClose={false} keeps the drag between stops; only closing by a drag is off', async () => {
      const why: string[] = [];
      await render(sheet({ swipeToClose: false, onOpenChange: (_, d) => why.push(d.reason) }));
      await expect.poll(() => (el('bs') as HTMLDialogElement).open).toBe(true);
      await pull(-(vh() * 0.4), 4, 150);
      await expect.poll(() => panel('bs').dataset.snap).toBe('1');
      await pull(vh() * 0.5, 4, 150);
      await expect.poll(() => panel('bs').dataset.snap).toBe('0');
      await pull(vh() * 0.35, 4, 150);
      await expect.poll(() => panel('bs').hasAttribute('data-settling')).toBe(false);
      expect([(el('bs') as HTMLDialogElement).open, why, panel('bs').dataset.snap, panel('bs').style.translate]).toEqual([true, [], '0', '']);
    });

    test('controlled: snap says where it is, and a drag only reports where to', async () => {
      const snaps: number[] = [];
      await render(sheet({ snap: 1, onSnapChange: (i) => snaps.push(i) }));
      await expect.poll(() => panel('bs').dataset.snap).toBe('1');
      await userEvent.click(handle());
      expect([snaps, panel('bs').dataset.snap]).toEqual([[0], '1']);
    });

    test('other sides, and a single stop, have no handle', async () => {
      await render(<><Drawer id="r" defaultOpen title="R" snapPoints={[0.5, 1]} /><Drawer id="one" placement="bottom" title="One" snapPoints={[0.5]} /></>);
      expect([handleOf(el('r')), handleOf(el('one')), el('r').classList.contains('srp-drawer--snaps')]).toEqual([null, null, false]);
    });

    test('the grip reads 3:1 on the sheet in every theme', async () => {
      await render(sheet());
      await expect.poll(() => (el('bs') as HTMLDialogElement).open).toBe(true);
      const grip = handleOf(el('bs'))!.firstElementChild!;   // the handle's grip, drawn inside it
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        expect(contrast(getComputedStyle(grip).backgroundColor, getComputedStyle(panel('bs')).backgroundColor), th).toBeGreaterThanOrEqual(3);
      }
    });
  });
  test('the close button centers on the title\'s first line (a 28px line, a 24px button)', async () => {
    await render(<Drawer open title="Filters" onOpenChange={() => {}}>Body</Drawer>);
    const d = page.getByRole('dialog', { name: 'Filters' }).element();
    const x = [...d.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Close')!.getBoundingClientRect();
    const title = [...d.querySelectorAll('h2')].find((h) => h.textContent === 'Filters')!;
    const range = document.createRange(); range.selectNodeContents(title); const line = range.getClientRects()[0]!;
    expect(Math.abs((x.top + x.height / 2) - (line.top + line.height / 2))).toBeLessThanOrEqual(0.5);
  });
});

describe('touch drags inside a side drawer (bug hunt r3)', () => {
  type K = { id: string; t: string };
  const touchDrag = async (from: Element, dx: number, dy: number) => {
    const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const ev = (name: string, cx: number, cy: number) => from.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 9, isPrimary: true, pointerType: 'touch', button: 0, clientX: cx, clientY: cy }));
    ev('pointerdown', x, y);
    for (let i = 1; i <= 4; i++) { await new Promise((f) => setTimeout(f, 50)); ev('pointermove', x + dx * i / 4, y + dy * i / 4); }
    ev('pointerup', x + dx, y + dy);
  };
  test('a Kanban card dragged by touch toward the drawer\'s edge moves the card, not the drawer', async () => {
    await page.viewport(1000, 700);
    const why: string[] = [];
    function P() {
      const [cols, setCols] = React.useState<KanbanColumn<K>[]>([{ id: 'todo', title: 'To do', items: [{ id: 'a', t: 'Alpha' }] }, { id: 'doing', title: 'Doing', items: [] }]);
      return <Drawer open size="lg" title="Board" onOpenChange={(_, d) => why.push(d.reason)}>
        <Kanban aria-label="Sprint" columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={(next) => setCols(next)} />
      </Drawer>;
    }
    await render(<P />);
    await expect.element(page.getByRole('dialog', { name: 'Board' })).toBeVisible();
    await settled();
    const h = page.getByRole('button', { name: 'Move Alpha', exact: true }).element();
    const doing = document.querySelectorAll('ul[role=list]')[1]!.getBoundingClientRect();
    await touchDrag(h, doing.left + 40 - h.getBoundingClientRect().left, 0);
    await settled();
    expect(why).toEqual([]);
    expect([...document.querySelectorAll('ul[role=list]')[1]!.querySelectorAll('li[data-key]')].map((l) => (l as HTMLElement).dataset.key)).toEqual(['a']);
  });
  test('a horizontal SortableList item dragged by touch toward the drawer\'s edge doesn\'t swipe the drawer away', async () => {
    await page.viewport(1000, 700);
    const why: string[] = [];
    function P() {
      const [items, setItems] = React.useState(['One', 'Two', 'Three']);
      return <Drawer open size="lg" title="Tabs" onOpenChange={(_, d) => why.push(d.reason)}>
        <SortableList orientation="horizontal" items={items} getKey={(x) => x} getLabel={(x) => x} renderItem={(x) => x} onReorder={setItems} />
      </Drawer>;
    }
    await render(<P />);
    await settled();
    await touchDrag(page.getByRole('button', { name: 'Reorder One' }).element(), 250, 0);
    await settled();
    expect(why).toEqual([]);
  });
});
