import * as React from 'react';
import { flushSync } from 'react-dom';
import { afterAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, safeArea, withMotion, settled, flexAlign } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { topModal } from '../../internal/layers';
import { Popover } from '../Popover/Popover';
import { Dialog, useUnsavedChanges } from './Dialog';
import { Drawer } from '../Drawer/Drawer';
import { Combobox } from '../Combobox/Combobox';
import { DatePicker } from '../DatePicker/DatePicker';
const active = () => document.activeElement as HTMLElement;

const el = (id: string) => document.getElementById(id) as HTMLElement;
const dlg = (id: string) => el(id) as HTMLDialogElement;
const panel = (id: string) => el(id).firstElementChild as HTMLElement;
const isOpen = (id: string) => dlg(id).open;
// The title is the element that names the dialog (aria-labelledby).
const titleOf = (id: string) => document.getElementById(el(id).getAttribute('aria-labelledby')!) as HTMLElement;
const descOf = (id: string) => document.getElementById(el(id).getAttribute('aria-describedby')!) as HTMLElement;
// The body is the panel's part that holds the dialog's children.
const bodyOf = (id: string, inner: Element) => [...panel(id).children].find((c) => c.contains(inner)) as HTMLElement;
// The panel scales in from 95%: measure once every finite animation has ended (headless WebKit can start it late).

type Ctl = { setOpen: (v: boolean) => void; setAlert: (v: boolean) => void; setSize: (s: 'sm' | 'md' | 'lg') => void };
function App(props: { asks: string[]; ctl: Partial<Ctl>; dref?: React.Ref<HTMLDialogElement>; why?: string[] }) {
  const [open, setOpen] = React.useState(false), [al, setAlert] = React.useState(false), [size, setSize] = React.useState<'sm' | 'md' | 'lg'>('md');
  Object.assign(props.ctl, { setOpen, setAlert, setSize });
  const ask = (k: string, set: (v: boolean) => void) => (v: boolean, d?: { reason: string }) => { props.asks.push(k + ':' + v); if (props.why && d) props.why.push(d.reason); set(v); };
  return <div style={{ height: '2000px' }}>
    <Button id="opener" onClick={() => setOpen(true)}>Open</Button>
    <Button id="aopener" onClick={() => setAlert(true)}>Delete</Button>
    <button id="behind">Behind</button>
    <Dialog id="dlg" open={open} onOpenChange={ask('dlg', setOpen)} size={size} title="Invite people" description="They’ll get an email." ref={props.dref} className="extra"
      footer={[<Button key={1} variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>, <Button key={2} id="send">Send</Button>]}>
      <Input id="email" aria-label="Email" />
    </Dialog>
    <Dialog id="alert" alert open={al} onOpenChange={ask('alert', setAlert)} title="Delete Atlas?" description="This can’t be undone." size="sm"
      footer={[<Button key={1} id="keep" variant="secondary" onClick={() => setAlert(false)}>Keep</Button>, <Button key={2} destructive>Delete</Button>]} />
  </div>;
}
const openDlg = async () => { await userEvent.click(el('opener')); await expect.poll(() => isOpen('dlg')).toBe(true); await settled(); };

describe('Dialog', () => {
  test('finalFocus: deleting the row it was opened from, focus goes to finalFocus, not <body>; without it, the opener when it\'s still there (L8E19)', async () => {
    function Rows({ final }: { final: boolean }) {
      const [rows, setRows] = React.useState(['a', 'b']);
      const [open, setOpen] = React.useState<string | null>(null);
      const next = React.useRef<HTMLHeadingElement>(null);
      return <>
        <h2 id="rows-h" tabIndex={-1} ref={next}>Rows</h2>
        {rows.map((r) => <button key={r} id={'del-' + r} onClick={() => setOpen(r)}>Delete {r}</button>)}
        <Dialog id="fd" open={open != null} onOpenChange={(o) => { if (!o) setOpen(null); }} title="Delete?" finalFocus={final ? next : undefined}
          footer={<><Button id="fd-keep" onClick={() => setOpen(null)}>Keep</Button><Button id="fd-yes" onClick={() => { setRows((x) => x.filter((y) => y !== open)); setOpen(null); }}>Delete</Button></>} />
      </>;
    }
    const screen = await render(<Rows final />);
    await userEvent.click(el('del-a'));
    await expect.poll(() => isOpen('fd')).toBe(true);
    await userEvent.click(el('fd-yes'));
    await expect.poll(() => document.activeElement?.id).toBe('rows-h');
    await screen.rerender(<Rows final={false} />);
    await userEvent.click(el('del-b'));
    await expect.poll(() => isOpen('fd')).toBe(true);
    await userEvent.click(el('fd-keep'));
    await expect.poll(() => document.activeElement?.id).toBe('del-b');
  });

  beforeEach(async () => { await page.viewport(1000, 700); });
  afterAll(async () => { await page.viewport(900, 700); });

  test('inside a shadow root, focus goes back to the button that opened it, closed or taken off the page (GR95)', async () => {
    function Shadow() {
      const [open, setOpen] = React.useState(false), [shown, setShown] = React.useState(true);
      return <>
        <Button id="sopen" onClick={() => setOpen(true)}>Open</Button>
        {shown && <Dialog id="sdlg" open={open} onOpenChange={setOpen} title="Rename"><Input aria-label="Name" />
          <button id="sremove" onClick={() => setShown(false)}>Remove it</button></Dialog>}
      </>;
    }
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Shadow />, { container: inner });
      const root = host.shadowRoot!, opener = root.getElementById('sopen')!;
      await userEvent.click(opener);
      await expect.poll(() => (root.getElementById('sdlg') as HTMLDialogElement).open).toBe(true);
      await settled();
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => (root.getElementById('sdlg') as HTMLDialogElement).open).toBe(false);
      expect(root.activeElement?.id).toBe('sopen');
      // Taken off the page while open (the browser gives focus back to nothing then): the opener again.
      await userEvent.click(opener);
      await expect.poll(() => (root.getElementById('sdlg') as HTMLDialogElement).open).toBe(true);
      await settled();
      await userEvent.click(root.getElementById('sremove')!);
      await expect.poll(() => root.getElementById('sdlg')).toBe(null);
      expect(root.activeElement?.id).toBe('sopen');
    } finally { host.remove(); }
  });

  test('closed at first: not shown', async () => {
    await render(<App asks={[]} ctl={{}} />);
    expect([isOpen('dlg'), getComputedStyle(el('dlg')).display]).toEqual([false, 'none']);
  });

  test('data-state says open or closed, as the other overlays do (G11, ADR 0012)', async () => {
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    expect(el('dlg').dataset.state).toBe('closed');
    await openDlg();
    expect(el('dlg').dataset.state).toBe('open');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => el('dlg').dataset.state).toBe('closed');
  });

  test('a dialog drawn open inside the page, not as a modal (as the docs\' anatomy pictures draw one), doesn\'t stop the page scrolling; a modal one does', async () => {
    const s = await render(<div style={{ height: 3000 }}>
      <dialog className="srp-dialog srp-dialog--lg" open><div className="srp-dialog__panel">Still</div></dialog>
      <dialog className="srp-drawer srp-drawer--right" open><div className="srp-drawer__panel">Still</div></dialog>
    </div>);
    expect(getComputedStyle(document.documentElement).overflowY).not.toBe('hidden');
    await s.unmount();
    await render(<Dialog open title="Modal" onOpenChange={() => {}}>Body</Dialog>);
    expect(getComputedStyle(document.documentElement).overflowY).toBe('hidden');
  });

  test('open: a modal <dialog> (top layer), named by the title and described by the description, focus inside; ref and className reach it; md: 512px wide, centered on the screen; the page behind doesn\'t scroll and can\'t be clicked', async () => {
    const ref = React.createRef<HTMLDialogElement>();
    await render(<App asks={[]} ctl={{}} dref={ref} />);
    el('opener').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => isOpen('dlg')).toBe(true);
    await settled();
    const d = dlg('dlg'), pn = panel('dlg').getBoundingClientRect();
    expect([d.matches(':modal'), d.tagName, d.getAttribute('aria-modal'), d.getAttribute('role'), d.dataset.component]).toEqual([true, 'DIALOG', 'true', null, 'dialog']);
    expect([document.getElementById(d.getAttribute('aria-labelledby')!)!.textContent, document.getElementById(d.getAttribute('aria-describedby')!)!.textContent]).toEqual(['Invite people', 'They’ll get an email.']);
    expect([d.contains(document.activeElement), ref.current === d]).toEqual([true, true]);
    expect(d.className).toMatch(/extra/);
    expect([Math.round(pn.width), Math.round(pn.left + pn.width / 2)]).toEqual([512, 500]);
    expect(Math.abs(Math.round(pn.top + pn.height / 2) - 350)).toBeLessThanOrEqual(1);
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    const r = el('behind').getBoundingClientRect(), hit = document.elementFromPoint(r.left + 2, r.top + 2);
    expect(hit && hit.id).not.toBe('behind');
  });

  test('Tab stays inside the dialog; Escape asks to close (onOpenChange(false)), and focus goes back to the button that opened it', async () => {
    const asks: string[] = [];
    await render(<App asks={asks} ctl={{}} />);
    el('opener').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => isOpen('dlg')).toBe(true);
    for (let i = 0; i < 8; i++) await userEvent.keyboard('{Tab}');
    expect(el('dlg').contains(document.activeElement) || document.activeElement === document.body).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('dlg')).toBe(false);
    expect([asks.join(), document.activeElement!.id]).toEqual(['dlg:false', 'opener']);
  });

  test('a click inside the panel doesn\'t close it; nor does a press that starts on the panel and ends on the backdrop (selecting text); a click on the backdrop asks to close, with reason "outside"', async () => {
    const asks: string[] = [], why: string[] = [];
    await render(<App asks={asks} why={why} ctl={{}} />);
    await openDlg();
    await userEvent.click(panel('dlg'), { position: { x: 30, y: 120 } });
    expect(isOpen('dlg')).toBe(true);
    // The press goes down on the panel and up on the backdrop, which the browser reports as a click on the <dialog>.
    let clicks = 0; const count = () => { clicks++; };
    el('dlg').addEventListener('click', count);
    await userEvent.dragAndDrop(panel('dlg'), el('dlg'), { sourcePosition: { x: 30, y: 120 }, targetPosition: { x: 20, y: 20 } });
    el('dlg').removeEventListener('click', count);
    expect([isOpen('dlg'), asks.join(), clicks]).toEqual([true, '', 1]);
    await userEvent.click(el('dlg'), { position: { x: 20, y: 20 } });
    await expect.poll(() => isOpen('dlg')).toBe(false);
    expect([asks.join(), why.join()]).toEqual(['dlg:false', 'outside']);
  });

  test('a backdrop press with a Popover open inside closes only the Popover; the next one asks to close the Dialog', async () => {
    const asks: boolean[] = [];
    await render(<Dialog id="bp" open onOpenChange={(v) => asks.push(v)} title="Share"><Popover trigger={<Button id="bpt">Options</Button>}><p id="bpc">Pick one</p></Popover></Dialog>);
    await expect.poll(() => isOpen('bp')).toBe(true);
    await userEvent.click(el('bpt'));
    await expect.poll(() => !!el('bpc') && el('bpc').getBoundingClientRect().height > 0).toBe(true);
    await userEvent.click(el('bp'), { position: { x: 20, y: 20 } });
    await expect.poll(() => !el('bpc') || el('bpc').getBoundingClientRect().height === 0).toBe(true);
    expect([isOpen('bp'), asks.length]).toEqual([true, 0]);
    await userEvent.click(el('bp'), { position: { x: 20, y: 20 } });
    await expect.poll(() => asks.join()).toBe('false');
  });

  test('the × (a button named "Close") asks to close', async () => {
    await render(<App asks={[]} ctl={{}} />);
    await openDlg();
    const c = el('dlg').querySelector('button[aria-label="Close"]') as HTMLElement;
    expect([c.getAttribute('aria-label'), c.tagName]).toEqual(['Close', 'BUTTON']);
    await userEvent.click(c);
    await expect.poll(() => isOpen('dlg')).toBe(false);
  });

  test('keyboard table: Enter or Space on the × closes it, the same as Escape (FH1)', async () => {
    await render(<App asks={[]} ctl={{}} />);
    const closedBy: string[] = [];
    for (const k of ['{Enter}', '[Space]']) {
      await openDlg();
      (el('dlg').querySelector('button[aria-label="Close"]') as HTMLElement).focus();
      await userEvent.keyboard(k);
      await expect.poll(() => isOpen('dlg')).toBe(false);
      closedBy.push(document.activeElement!.id);
    }
    expect(closedBy).toEqual(['opener', 'opener']);
  });

  test('closed by the browser (dialog.close(), form method="dialog"): asks to close, and opens again next time', async () => {
    const asks: string[] = [];
    await render(<App asks={asks} ctl={{}} />);
    await openDlg();
    dlg('dlg').close();
    await expect.poll(() => asks.join()).toBe('dlg:false');
    await openDlg();
    const f = document.createElement('form'); f.method = 'dialog'; f.id = 'fdlg'; f.innerHTML = '<button id="fsub">OK</button>';
    bodyOf('dlg', el('email')).appendChild(f);
    el('fsub').click();
    await expect.poll(() => asks.join()).toBe('dlg:false,dlg:false');
    f.remove();
    await openDlg();
    expect(isOpen('dlg')).toBe(true);
  });

  test('defaultOpen: open on arrival with no open prop; the ×, Escape and the browser close it by themselves, tell onOpenChange(false) with why, and it stays closed', async () => {
    const asks: string[] = [];
    const one = (k: string) => <Dialog key={k} id="dd" defaultOpen onOpenChange={(v, d) => asks.push(v + ' ' + d.reason)} title="Welcome"><Input aria-label="Name" /></Dialog>;
    const screen = await render(one('a'));
    await expect.poll(() => isOpen('dd')).toBe(true);
    expect(dlg('dd').matches(':modal')).toBe(true);
    await userEvent.click(el('dd').querySelector('button[aria-label="Close"]')!);
    await expect.poll(() => isOpen('dd')).toBe(false);
    await screen.rerender(one('b'));
    await expect.poll(() => isOpen('dd')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('dd')).toBe(false);
    await screen.rerender(one('c'));
    await expect.poll(() => isOpen('dd')).toBe(true);
    dlg('dd').close();
    await expect.poll(() => asks.join()).toBe('false close,false escape,false api');
    await expect.poll(() => [isOpen('dd'), getComputedStyle(el('dd')).display]).toEqual([false, 'none']);
  });

  test('lg: 672px; on a small screen it keeps 16px from each edge and fits the height', async () => {
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    React.act(() => { ctl.setSize!('lg'); ctl.setOpen!(true); });
    await expect.poll(() => isOpen('dlg')).toBe(true);
    await settled();
    expect(Math.round(panel('dlg').getBoundingClientRect().width)).toBe(672);
    React.act(() => ctl.setOpen!(false));
    await page.viewport(360, 300);
    React.act(() => { ctl.setSize!('md'); ctl.setOpen!(true); });
    await expect.poll(() => isOpen('dlg')).toBe(true);
    await settled();
    const r = panel('dlg').getBoundingClientRect();
    expect([Math.round(r.left), Math.round(r.width)]).toEqual([16, 328]);
    expect(Math.round(r.top)).toBeGreaterThanOrEqual(16);
    expect(Math.round(r.bottom)).toBeLessThanOrEqual(284);
    React.act(() => ctl.setOpen!(false));
  });

  // GR52: at 320x256 (400% zoom) the header and footer filled the panel, the body was squeezed to 0px and the footer
  // sat below the screen, clipped, with nothing to scroll; Tab focused Send off screen.
  test('a short screen (320x256, 400% zoom): the panel scrolls as a whole, the body keeps its height, and Tab brings the footer into view (GR52)', async () => {
    await page.viewport(320, 256);
    await render(<Dialog id="dz" open onOpenChange={() => {}} title="Invite people to Atlas" description="They’ll get an email with a link. The link works for seven days."
      footer={[<Button key={1} variant="secondary">Cancel</Button>, <Button key={2} id="send">Send</Button>]}><Input id="email" aria-label="Email" /></Dialog>);
    await expect.poll(() => isOpen('dz')).toBe(true);
    await settled();
    const p = panel('dz'), r = p.getBoundingClientRect(), body = el('email').parentElement!.parentElement as HTMLElement;
    expect([Math.round(r.bottom) <= 256 - 16, body.getBoundingClientRect().height >= el('email').getBoundingClientRect().height, getComputedStyle(p).overflowY]).toEqual([true, true, 'auto']);
    el('send').focus();
    await expect.poll(() => { const b = el('send').getBoundingClientRect(), q = p.getBoundingClientRect(); return b.top >= q.top - 0.5 && b.bottom <= q.bottom + 0.5 && b.bottom <= 256; }).toBe(true);
  });

  test('a 320px screen: a long footer label wraps onto more lines inside the panel, whole, not cut with an ellipsis (GR74)', async () => {
    await page.viewport(320, 640);
    const label = 'Send the signed agreement back to the legal team';
    await render(<Dialog id="dw" open onOpenChange={() => {}} title="Agreement" footer={[<Button key={1} variant="secondary">Cancel</Button>, <Button key={2} id="dwsend">{label}</Button>]}>Ready.</Dialog>);
    await expect.poll(() => isOpen('dw')).toBe(true);
    await settled();
    const b = el('dwsend'), r = b.getBoundingClientRect(), q = panel('dw').getBoundingClientRect();
    const text = [...b.querySelectorAll('*')].find((x) => x.textContent === label) as HTMLElement;
    expect([r.right <= q.right + 0.5, text.scrollWidth <= text.clientWidth + 1, r.height > 40, b.textContent]).toEqual([true, true, true, label]);
    expect(el('dwsend').previousElementSibling!.getBoundingClientRect().height).toBe(32);
  });

  test('data-autofocus on a child chooses where focus lands when it opens, not the ×', async () => {
    function Pick() {
      const [open, setOpen] = React.useState(false);
      return <><Button id="afopen" onClick={() => setOpen(true)}>Open</Button>
        <Dialog id="af" open={open} onOpenChange={setOpen} title="Rename"><Input id="afname" aria-label="Name" data-autofocus /></Dialog></>;
    }
    await render(<Pick />);
    await userEvent.click(el('afopen'));
    await expect.poll(() => isOpen('af')).toBe(true);
    expect(document.activeElement!.id).toBe('afname');
  });

  function Confirm({ inside }: { inside: boolean }) {
    const [open, setOpen] = React.useState(false);
    const cancel = React.useRef<HTMLButtonElement>(null), outside = React.useRef<HTMLButtonElement>(null);
    return <><Button id="ifopen" ref={outside} onClick={() => setOpen(true)}>Delete</Button>
      <Dialog id="if" open={open} onOpenChange={setOpen} title="Delete the file?" initialFocus={inside ? cancel : outside}
        footer={<><Button id="ifcancel" ref={cancel} variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button id="ifdelete" destructive data-autofocus>Delete</Button></>} /></>;
  }

  test('initialFocus picks where focus lands when it opens, over data-autofocus', async () => {
    await render(<Confirm inside />);
    await userEvent.click(el('ifopen'));
    await expect.poll(() => isOpen('if')).toBe(true);
    expect(document.activeElement!.id).toBe('ifcancel');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('if')).toBe(false);
  });

  test('initialFocus pointing outside the dialog is ignored, so focus stays in the modal', async () => {
    await render(<Confirm inside={false} />);
    await userEvent.click(el('ifopen'));
    await expect.poll(() => isOpen('if')).toBe(true);
    expect(document.activeElement!.id).toBe('ifdelete');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('if')).toBe(false);
  });

  test('a parent that keeps open true: Escape asks each time and it stays open, even when the browser force-closes it on a second Escape', async () => {
    const asks: boolean[] = [];
    function Keep() {
      const [open, setOpen] = React.useState(false);
      return <><Button id="kopen" onClick={() => setOpen(true)}>Open</Button><Dialog id="keep" open={open} onOpenChange={(v) => asks.push(v)} title="Unsaved changes" /></>;
    }
    await render(<Keep />);
    await userEvent.click(el('kopen'));
    await expect.poll(() => isOpen('keep')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('keep')).toBe(true);
    expect(asks.length).toBeGreaterThanOrEqual(3);   // the forced close asks once more
    expect([asks.every((v) => !v), dlg('keep').matches(':modal'), topModal() === dlg('keep')]).toEqual([true, true, true]);
  });

  test('alert: role="alertdialog", 384px (sm), no ×, the backdrop doesn\'t close it, Escape does', async () => {
    await render(<App asks={[]} ctl={{}} />);
    await userEvent.click(el('aopener'));
    await expect.poll(() => isOpen('alert')).toBe(true);
    await settled();
    const d = el('alert');
    expect([d.getAttribute('role'), !!d.querySelector('button[aria-label="Close"]'), Math.round(panel('alert').getBoundingClientRect().width)]).toEqual(['alertdialog', false, 384]);
    await userEvent.click(d, { position: { x: 20, y: 20 } });
    expect(isOpen('alert')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('alert')).toBe(false);
  });

  test('stacked: a Dialog opened from inside another takes focus, and Escape, the × and its backdrop close only it; the next Escape closes the outer one', async () => {
    const asks: string[] = [];
    function Stack() {
      const [outer, setOuter] = React.useState(true), [inner, setInner] = React.useState(false);
      const ask = (k: string, set: (v: boolean) => void) => (v: boolean) => { asks.push(k + ':' + v); set(v); };
      return <Dialog id="outer" open={outer} onOpenChange={ask('outer', setOuter)} title="Settings">
        <Button id="more" onClick={() => setInner(true)}>More</Button>
        <Dialog id="inner" open={inner} onOpenChange={ask('inner', setInner)} title="Advanced"><Input id="deep" aria-label="Deep" /></Dialog>
      </Dialog>;
    }
    await render(<Stack />);
    await expect.poll(() => isOpen('outer')).toBe(true);
    for (const how of ['escape', 'close', 'backdrop'] as const) {
      await userEvent.click(el('more'));
      await expect.poll(() => isOpen('inner')).toBe(true);
      await settled();
      expect(dlg('inner').contains(document.activeElement)).toBe(true);
      if (how === 'escape') await userEvent.keyboard('{Escape}');
      else if (how === 'close') await userEvent.click(el('inner').querySelector('button[aria-label="Close"]')!);
      else await userEvent.click(el('inner'), { position: { x: 5, y: 5 } });
      await expect.poll(() => isOpen('inner')).toBe(false);
      expect([how, isOpen('outer'), asks.join()]).toEqual([how, true, 'inner:false']);
      expect(document.activeElement).toBe(el('more'));
      asks.length = 0;
    }
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('outer')).toBe(false);
    expect(asks.join()).toBe('outer:false');
  });

  test('look: 24px padding, 12px corners, shadow-xl, 16px between parts, a text-lg semibold title, actions at the end; contrast: title and description 4.5:1 on the panel in every theme; closed again, the page scrolls', async () => {
    const ctl: Partial<Ctl> = {};
    await render(<App asks={[]} ctl={ctl} />);
    React.act(() => ctl.setOpen!(true));
    await expect.poll(() => isOpen('dlg')).toBe(true);
    await settled();
    const s = getComputedStyle(panel('dlg')), ti = getComputedStyle(titleOf('dlg'));
    expect([s.paddingTop, s.borderTopLeftRadius, s.rowGap, ti.fontSize, ti.fontWeight, flexAlign(getComputedStyle(panel('dlg').lastElementChild!).justifyContent)]).toEqual(['24px', '12px', '16px', '18px', '600', 'flex-end']);
    expect(s.boxShadow).toMatch(/20px 25px -5px/);
    const still = document.createElement('style'); still.textContent = '* { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = getComputedStyle(panel('dlg')).backgroundColor;
      for (const [sel, part] of [['title', titleOf('dlg')], ['description', descOf('dlg')]] as const) { const r = contrast(getComputedStyle(part).color, bg); n++; if (r < 4.5) low.push(`${th} ${sel} ${r.toFixed(2)}`); }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light'); still.remove();
    expect(low).toEqual([]);
    expect(n).toBe(12);
    React.act(() => ctl.setOpen!(false));
    await expect.poll(() => getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });

  test('--dialog-bg overrides one dialog', async () => {
    await render(<Dialog id="tok" open={false} title="T" style={{ '--dialog-bg': 'rgb(1, 2, 3)' } as React.CSSProperties}>x</Dialog>);
    const d = dlg('tok');
    d.showModal();
    const c = getComputedStyle(panel('tok')).backgroundColor;
    d.close();
    expect(c).toBe('rgb(1, 2, 3)');
  });

  test('fullScreen: true fills the screen with square corners and the footer at the bottom; "mobile" only under 640px (idea 53)', async () => {
    await render(<>
      <Dialog id="fs" open fullScreen title="Edit profile" footer={<Button>Save</Button>}><p>Body</p></Dialog>
    </>);
    await settled();
    const r = panel('fs').getBoundingClientRect(), s = getComputedStyle(panel('fs'));
    expect([Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), s.borderTopLeftRadius]).toEqual([0, 0, 1000, 700, '0px']);
    const foot = panel('fs').lastElementChild!.getBoundingClientRect();
    expect(Math.round(foot.bottom)).toBe(700 - 24);
  });

  test('fullScreen="mobile": a centered panel on a wide screen, the whole screen on a phone', async () => {
    await render(<Dialog id="fm" open fullScreen="mobile" title="Filters"><p>Body</p></Dialog>);
    await settled();
    expect(Math.round(panel('fm').getBoundingClientRect().width)).toBe(512);
    await page.viewport(390, 700);
    await expect.poll(() => { const r = panel('fm').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }).toEqual([390, 700]);
  });

  test('StrictMode: a Dialog open on mount stays on the modal stack, so toasts and announcements move into it (A1)', async () => {
    await render(<React.StrictMode><Dialog id="sm" open title="Opened on mount" /></React.StrictMode>);
    await expect.poll(() => isOpen('sm')).toBe(true);
    expect(topModal()).toBe(dlg('sm'));
  });

  test('StrictMode: a Dialog mounted open when a button is pressed gives focus back to that button when it closes (L8E19)', async () => {
    function App() {
      const [show, setShow] = React.useState(false);
      return <><button id="smo" onClick={() => setShow(true)}>Delete</button>{show ? <Dialog id="smb" open onOpenChange={() => setShow(false)} title="Delete it?" /> : null}</>;
    }
    await render(<React.StrictMode><App /></React.StrictMode>);
    await userEvent.click(el('smo'));
    await expect.poll(() => isOpen('smb')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.getElementById('smb')).toBeNull();
    expect(document.activeElement!.id).toBe('smo');
  });
});

describe('Dialog: a body that scrolls', () => {
  test('a long body with nothing focusable takes Tab focus after the ×, as a region named by the title with a focus ring, and Page Down scrolls it; aria-label names it without a title; a short one stays out of the Tab order', async () => {
    const text = []; for (let i = 0; i < 80; i++) text.push(<p key={i}>Line {i}</p>);
    const screen = await render(<Dialog id="dsl" open onOpenChange={() => {}} title="Terms">{text}</Dialog>);
    const d = dlg('dsl');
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
    await screen.rerender(<Dialog id="dsl" open onOpenChange={() => {}} aria-label="Terms of use">{text}</Dialog>);
    await expect.poll(() => body.getAttribute('aria-label')).toBe('Terms of use');
    expect([body.getAttribute('role'), body.hasAttribute('aria-labelledby')]).toEqual(['region', false]);
    await screen.rerender(<Dialog id="dsl" open onOpenChange={() => {}} title="Terms"><p>Short</p></Dialog>);
    await expect.poll(() => body.hasAttribute('tabindex')).toBe(false);
    expect(body.hasAttribute('role')).toBe(false);
  });
});

describe('Dialog: unsaved (13)', () => {
  function Form(props: { why: string[]; unsaved?: boolean }) {
    const [open, setOpen] = React.useState(true);
    return <>
      <button id="opener" onClick={() => setOpen(true)}>Open</button>
      <Dialog id="form" open={open} unsaved={props.unsaved ?? true} onOpenChange={(v, d) => { props.why.push(d.reason); setOpen(v); }} title="Rename project"
        footer={<Button id="cancel" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>}>
        <Input id="name" aria-label="Name" defaultValue="Atlas" />
      </Dialog>
    </>;
  }
  const question = () => document.querySelector<HTMLDialogElement>('dialog[role="alertdialog"]');
  const button = (name: string) => [...question()!.querySelectorAll('button')].find((b) => b.textContent === name)!;

  test('the app closing it while the question shows takes the question away, and opening it again asks afresh (GR96)', async () => {
    let set: (v: boolean) => void = () => {};
    function App() {
      const [open, setOpen] = React.useState(true); set = setOpen;
      return <Dialog id="form" open={open} unsaved onOpenChange={setOpen} title="Rename project"><Input id="name" aria-label="Name" /></Dialog>;
    }
    await render(<App />);
    await expect.poll(() => isOpen('form')).toBe(true);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(true);
    set(false);
    await expect.poll(() => [isOpen('form'), !!question()?.open]).toEqual([false, false]);
    set(true);
    await expect.poll(() => isOpen('form')).toBe(true);
    expect(question()?.open ?? false).toBe(false);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Discard'));
    await expect.poll(() => [isOpen('form'), !!question()?.open]).toEqual([false, false]);
  });

  test('Escape, the × and the backdrop ask "Discard changes?" first, with Keep editing focused; Keep editing and Escape go back to the form; Discard closes it with the first reason', async () => {
    const why: string[] = [];
    await render(<Form why={why} />);
    await expect.poll(() => isOpen('form')).toBe(true);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(true);
    expect([why, isOpen('form'), question()!.getAttribute('aria-labelledby') && document.getElementById(question()!.getAttribute('aria-labelledby')!)!.textContent]).toEqual([[], true, 'Discard changes?']);
    await expect.poll(() => document.activeElement?.textContent).toBe('Keep editing');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => question()?.open).toBe(false);
    expect([why, isOpen('form')]).toEqual([[], true]);
    await userEvent.click(page.getByRole('button', { name: 'Close' }));
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Keep editing'));
    await expect.poll(() => question()?.open).toBe(false);
    expect([why, isOpen('form'), (el('name') as HTMLInputElement).value]).toEqual([[], true, 'Atlas']);
    const r = dlg('form').getBoundingClientRect();
    await userEvent.click(document.body, { position: { x: Math.max(2, r.left / 2), y: 2 } });
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Discard'));
    await expect.poll(() => isOpen('form')).toBe(false);
    expect([why, question()?.open ?? false]).toEqual([['outside'], false]);
  });

  test('without changes it closes at once; your own Cancel closes without asking; a browser close asks and keeps it open', async () => {
    const why: string[] = [];
    const screen = await render(<Form why={why} unsaved={false} />);
    await expect.poll(() => isOpen('form')).toBe(true);
    el('name').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('form')).toBe(false);
    expect([why, question()]).toEqual([['escape'], null]);
    await screen.rerender(<Form why={why} unsaved />);
    await userEvent.click(el('opener'));
    await expect.poll(() => isOpen('form')).toBe(true);
    flushSync(() => dlg('form').close());
    await expect.poll(() => question()?.open).toBe(true);
    expect([why, isOpen('form')]).toEqual([['escape'], true]);
    await userEvent.click(button('Keep editing'));
    await expect.poll(() => question()?.open).toBe(false);
    await userEvent.click(el('cancel'));
    await expect.poll(() => isOpen('form')).toBe(false);
    expect([why, question()?.open ?? false]).toEqual([['escape'], false]);
  });

  test('while open with changes, leaving the page asks (beforeunload is cancelled); not once closed', async () => {
    const why: string[] = [];
    const screen = await render(<Form why={why} />);
    await expect.poll(() => isOpen('form')).toBe(true);
    const leave = () => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
    expect(leave()).toBe(true);
    await screen.rerender(<Form why={why} unsaved={false} />);
    expect(leave()).toBe(false);
  });
});

describe('useUnsavedChanges: a form or page (13)', () => {
  const question = () => document.querySelector<HTMLDialogElement>('dialog[role="alertdialog"]');
  const button = (name: string) => [...question()!.querySelectorAll('button')].find((b) => b.textContent === name)!;
  const leave = () => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
  let api: { confirm: () => Promise<boolean> } = { confirm: async () => true };
  function Settings(props: { saved?: string }) {
    const [name, setName] = React.useState(props.saved ?? 'Atlas');
    const guard = useUnsavedChanges(name !== (props.saved ?? 'Atlas'));
    api = guard;
    return <form>
      <Input id="name" aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} />
      {guard.dialog}
    </form>;
  }
  test('nothing changed: confirm() is true at once, no question, and leaving the page doesn\'t ask', async () => {
    await render(<Settings />);
    expect([await api.confirm(), question(), leave()]).toEqual([true, null, false]);
  });
  test('with changes: leaving the page asks; confirm() asks "Discard changes?" with Keep editing focused, false on Keep editing or Escape, true on Discard; focus goes back', async () => {
    await render(<Settings />);
    el('name').focus();
    await userEvent.keyboard('s');
    expect(leave()).toBe(true);
    let got = api.confirm();
    await expect.poll(() => question()?.open).toBe(true);
    await expect.poll(() => document.activeElement?.textContent).toBe('Keep editing');
    await userEvent.click(button('Keep editing'));
    expect([await got, question()?.open]).toEqual([false, false]);
    await expect.poll(() => document.activeElement?.id).toBe('name');
    got = api.confirm();
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(await got).toBe(false);
    got = api.confirm();
    await expect.poll(() => question()?.open).toBe(true);
    await userEvent.click(button('Discard'));
    expect([await got, question()?.open, (el('name') as HTMLInputElement).value]).toEqual([true, false, 'Atlass']);
  });
  test('a newer confirm() answers the one before with false; saving while it asks answers true; unmounting answers false', async () => {
    const screen = await render(<Settings />);
    el('name').focus();
    await userEvent.keyboard('s');
    const first = api.confirm(), second = api.confirm();
    expect(await first).toBe(false);
    await expect.poll(() => question()?.open).toBe(true);
    await screen.rerender(<Settings saved="Atlass" />);
    expect([await second, leave()]).toEqual([true, false]);
    await expect.poll(() => question()?.open ?? false).toBe(false);
    await userEvent.keyboard('!');
    const third = api.confirm();
    await expect.poll(() => question()?.open).toBe(true);
    await screen.unmount();
    expect([await third, leave()]).toEqual([false, false]);
  });
});

describe('Dialog: motion (DZ1)', () => {
  // WebKit reports a ::backdrop transition with no pseudoElement, on the dialog itself; the dialog has no opacity transition of its own.
  const backdropOf = (d: Element) => document.getAnimations().filter((a) => a.effect instanceof KeyframeEffect && a.effect.target === d && (a.effect.pseudoElement === '::backdrop' || (!a.effect.pseudoElement && a instanceof CSSTransition && a.transitionProperty === 'opacity')));
  const ms = (a: Animation) => Number(a.effect!.getComputedTiming().duration);
  test('opens with transitions (the backdrop fading in, the panel fading and scaling in 50ms after it) and closes faster, shown until the fade ends while focus is back at once and presses go through; reopened mid-way it turns back from where it is', async () => {
    await withMotion(async () => {
      const ctl: Partial<Ctl> = {};
      await render(<App asks={[]} ctl={ctl} />);
      const d = dlg('dlg'), pn = panel('dlg');
      // Held where they start: the click is a round trip to the browser, and on a busy runner it could come back after
      // the 250ms the transitions run, with none left to read (a flake in CI). transitionrun comes from the page itself.
      const held = new Set<Animation>();
      const hold = () => { for (const a of [...pn.getAnimations(), ...backdropOf(d)]) if (!held.has(a)) { a.pause(); held.add(a); } };
      d.addEventListener('transitionrun', hold);
      await userEvent.click(el('opener'));
      await expect.poll(() => held.size).toBe(3);
      d.removeEventListener('transitionrun', hold);
      const enter = pn.getAnimations();
      expect([enter.filter((a) => a instanceof CSSTransition).map((a) => (a).transitionProperty).sort(), enter.some((a) => a instanceof CSSAnimation), enter.map(ms)]).toEqual([['opacity', 'scale'], false, [200, 200]]);
      expect(backdropOf(d).map((a) => [(a as CSSTransition).transitionProperty, ms(a)])).toEqual([['opacity', 200]]);
      // A sequence: the backdrop starts at once, the panel motion-sequence (50ms) later.
      const delay = (a: Animation) => Number(a.effect!.getTiming().delay);
      expect([enter.map(delay), backdropOf(d).map(delay)]).toEqual([[50, 50], [0]]);
      for (const a of held) a.play();
      await settled();
      expect([getComputedStyle(pn).opacity, getComputedStyle(pn).scale]).toEqual(['1', 'none']);

      // Held where they start too, as on the way in: the 150ms close could be over before the click comes back.
      const closing = new Set<Animation>();
      const holdClose = () => { for (const a of document.getAnimations()) { const target = (a.effect as KeyframeEffect | null)?.target; if ((target === d || target === pn) && !closing.has(a)) { a.pause(); closing.add(a); } } };
      d.addEventListener('transitionrun', holdClose);
      await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
      // Kept in the top layer while it fades only where overlay can be held (Chromium); elsewhere it closes at once.
      const holds = CSS.supports('overlay', 'auto');
      if (holds) await expect.poll(() => pn.getAnimations().length).toBe(2);
      d.removeEventListener('transitionrun', holdClose);
      expect([isOpen('dlg'), document.activeElement, getComputedStyle(d).display]).toEqual([false, el('opener'), holds ? 'flex' : 'none']);
      if (!holds) { for (const a of closing) a.play(); return; }
      expect([getComputedStyle(d).pointerEvents, pn.getAnimations().map(ms), backdropOf(d).map(ms)]).toEqual(['none', [150, 150], [150]]);
      // 60ms into the 150ms fade, held there: a real 60ms wait on a busy runner could land at the end of the fade.
      for (const a of closing) if ((a.effect as KeyframeEffect).target !== pn) a.play();
      for (const a of pn.getAnimations()) { a.pause(); a.currentTime = 60; }
      const mid = Number(getComputedStyle(pn).opacity);
      expect(mid).toBeGreaterThan(0.05);
      flushSync(() => ctl.setOpen!(true));
      expect(isOpen('dlg')).toBe(true);
      expect(Math.abs(Number(getComputedStyle(pn).opacity) - mid)).toBeLessThan(0.3);
      await settled();
      expect(getComputedStyle(pn).opacity).toBe('1');

      await userEvent.keyboard('{Escape}');
      await settled();
      expect([isOpen('dlg'), getComputedStyle(d).display]).toEqual([false, 'none']);
    });
  });

  test('open on arrival (defaultOpen): there from the first frame, not faded in; closing it, and opening it again, move as usual', async () => {
    await withMotion(async () => {
      const screen = await render(<Dialog id="arr" defaultOpen title="Welcome" />);
      const d = dlg('arr'), pn = panel('arr');
      await expect.poll(() => d.open).toBe(true);
      expect([pn.getAnimations().length, backdropOf(d).length, getComputedStyle(pn).opacity]).toEqual([0, 0, '1']);
      await screen.rerender(<Dialog id="arr" open={false} title="Welcome" />);
      expect([d.open, d.hasAttribute('data-instant')]).toEqual([false, false]);
      if (CSS.supports('overlay', 'auto')) expect(pn.getAnimations().length).toBe(2);
      await settled();
      await screen.rerender(<Dialog id="arr" open title="Welcome" onOpenChange={() => {}} />);
      expect(pn.getAnimations().map(ms)).toEqual([200, 200]);
    });
  });

  test('closing, the panel shrinks where it stands: its centre stays put every frame of the fade, not jumping to the corner (FM1)', async () => {
    if (!CSS.supports('overlay', 'auto')) return;
    await withMotion(async () => {
      const ctl: Partial<Ctl> = {};
      await render(<App asks={[]} ctl={ctl} />);
      await openDlg();
      const pn = panel('dlg'), centre = (r: DOMRect) => [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
      const at = centre(pn.getBoundingClientRect());
      flushSync(() => ctl.setOpen!(false));
      const seen: number[][] = [];
      while (pn.getAnimations().length) { seen.push(centre(pn.getBoundingClientRect())); await new Promise(requestAnimationFrame); }
      expect(seen.length).toBeGreaterThan(1);
      expect(seen.filter(([x, y]) => Math.abs(x! - at[0]!) > 1 || Math.abs(y! - at[1]!) > 1)).toEqual([]);
    });
  });

  test('opened inside a <form> with a field or form in it, it warns once (overlay-in-form); outside a form, or with only text, it doesn\'t', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const calls = () => warn.mock.calls.filter(([m]) => /overlay-in-form/.test(String(m)) && /^Dialog:/.test(String(m)));
    try {
      const { rerender } = await render(<><Dialog open title="Share" onOpenChange={() => {}}><input aria-label="Email" /></Dialog><form><Dialog open title="Info" onOpenChange={() => {}}>Plain words.</Dialog></form></>);
      expect(calls()).toHaveLength(0);
      await rerender(<></>);
      await render(<form><Dialog open title="Rename" onOpenChange={() => {}}><input aria-label="Name" /></Dialog></form>);
      expect(calls()).toHaveLength(1);
      expect(String(calls()[0]![0])).toMatch(/^Dialog: it's inside a <form>/);
    } finally { warn.mockRestore(); }
  });
});

describe('Dialog and Drawer on a phone', () => {
  afterAll(async () => { await page.viewport(900, 700); });
  test('under 640px wide the panel pads 16px, not 24px, so the content gets 256px of a 320px screen; wider, 24px', async () => {
    // Each panel is its <dialog>'s first child (the <dialog> itself is the margin around it).
    const panels = () => page.getByRole('dialog').elements().map((d) => d.firstElementChild as HTMLElement);
    const pads = () => panels().map((p) => getComputedStyle(p).paddingInlineStart);
    await page.viewport(320, 600);
    const screen = await render(<><Dialog open title="Rename" onOpenChange={() => {}}><Input aria-label="Name" /></Dialog><Drawer open title="Filters" onOpenChange={() => {}}>Body</Drawer></>);
    await expect.poll(pads).toEqual(['16px', '16px']);
    // 320 less the 16px margin and the 16px padding on each side: 256px for the content (it was 240).
    const panel = panels()[0]!, cs = getComputedStyle(panel);
    expect(Math.round(panel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))).toBe(256);
    await page.viewport(1000, 700);
    await expect.poll(pads).toEqual(['24px', '24px']);
    await screen.unmount();
  });

  test('a form field in a dialog, drawer or popover stands out from it in every theme: its soft translucent edge (border-control) is held to 1.3:1 on the surface, and in dark its fill lifts above it', async () => {
    const screen = await render(<>
      <Dialog open title="Rename" onOpenChange={() => {}}><Input aria-label="In dialog" /></Dialog>
      <Drawer open title="Filters" onOpenChange={() => {}}><Input aria-label="In drawer" /></Drawer>
      <Popover defaultOpen trigger={<Button>More</Button>}><Input aria-label="In popover" /></Popover>
    </>);
    const field = (name: string) => page.getByRole('textbox', { name }).element() as HTMLElement;
    // The fill may be on the box around the <input>, so read the nearest painted one.
    const painted = (e: HTMLElement | null): HTMLElement | null => { for (; e; e = e.parentElement) if (getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)') return e; return null; };
    const surface = (e: HTMLElement) => getComputedStyle(painted(e.closest('dialog > *, [popover]'))!).backgroundColor;
    await expect.poll(() => ['In dialog', 'In drawer', 'In popover'].every((n) => field(n).checkVisibility())).toBe(true);
    const flat: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const name of ['In dialog', 'In drawer', 'In popover']) {
        const f = field(name), r = contrast(getComputedStyle(painted(f)!).borderTopColor, surface(f));
        // The field border is soft by design in every theme (Foundations, Contrast); in dark the field's translucent fill lifts it too.
        if (r < 1.3) flat.push(`${th} ${name} ${r.toFixed(2)}`);
        if (th.endsWith('-dark') && contrast(getComputedStyle(painted(f)!).backgroundColor, surface(f), surface(f)) < 1.05) flat.push(`${th} ${name} fill`);
      }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect(flat).toEqual([]);
    await screen.unmount();
  });

  test('on a phone with a notch and a home bar, the margin round the panel clears them, and the sides in landscape', async () => {
    const screen = await render(<Dialog id="sa" open title="Rename" onOpenChange={() => {}}>Body</Dialog>);
    const pad = () => { const s = getComputedStyle(dlg('sa')); return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft]; };
    expect(pad()).toEqual(['16px', '16px', '16px', '16px']);
    await safeArea(async (on) => { if (on) await expect.poll(pad).toEqual(['47px', '16px', '34px', '16px']); });
    await safeArea(async (on) => { if (on) await expect.poll(pad).toEqual(['16px', '47px', '21px', '47px']); }, true);
    await screen.unmount();
  });

  test('fullScreen on a phone in landscape: the panel\'s padding clears the notch on either side, in right-to-left text too', async () => {
    const screen = await render(<div dir="rtl"><Dialog id="saf" open fullScreen title="Rename" onOpenChange={() => {}}>Body</Dialog></div>);
    const pad = () => { const s = getComputedStyle(panel('saf')); return [s.paddingLeft, s.paddingRight]; };
    expect(pad()).toEqual(['24px', '24px']);
    await safeArea(async (on) => { if (on) await expect.poll(pad).toEqual(['47px', '47px']); }, true);
    await screen.unmount();
  });
});

describe('Dialog: a held Enter (GR406)', () => {
  // Enter held for half a second repeats. The first press opens the dialog and focus moves to a button in it; the
  // repeats used to press that button (closing it, or pressing its action), and then the opener again, 30 times a second.
  test('Enter held on the button that opens it opens it once and presses nothing in it', async () => {
    let opens = 0, keeps = 0;
    function App() {
      const [open, setOpen] = React.useState(false);
      return <>
        <button id="he-open" onClick={() => { opens++; setOpen(true); }}>Open</button>
        <Dialog id="he" open={open} onOpenChange={setOpen} title="Delete the file?" footer={<Button id="he-keep" autoFocus onClick={() => { keeps++; setOpen(false); }}>Keep</Button>} />
      </>;
    }
    await render(<App />);
    el('he-open').focus();
    await userEvent.keyboard('{Enter>8}');
    await expect.poll(() => isOpen('he')).toBe(true);
    expect([opens, keeps]).toEqual([1, 0]);
    await userEvent.keyboard('{/Enter}');
    // Let go and pressed again, Enter presses the focused button as ever.
    el('he-keep').focus();
    await userEvent.keyboard('{Enter}');
    expect(keeps).toBe(1);
  });

  test('Enter held on one button still repeats there', async () => {
    let n = 0;
    await render(<><button id="he-b" onClick={() => { n++; }}>Add</button><Dialog id="he2" open={false} onOpenChange={() => {}} title="T" /></>);
    el('he-b').focus();
    await userEvent.keyboard('{Enter>4/}');
    expect(n).toBeGreaterThan(1);
  });
  test('the close button centers on the title\'s first line in Dialog and Drawer (a 28px line, a 24px button)', async () => {
    await render(<><Dialog open title="Rename" onOpenChange={() => {}}>Body</Dialog></>);
    const check = (name: string) => {
      const d = page.getByRole('dialog', { name }).element();
      const x = [...d.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Close')!.getBoundingClientRect();
      const title = [...d.querySelectorAll('h2')].find((h) => h.textContent === name)!;
      const range = document.createRange(); range.selectNodeContents(title); const line = range.getClientRects()[0]!;
      return Math.abs((x.top + x.height / 2) - (line.top + line.height / 2));
    };
    expect(check('Rename')).toBeLessThanOrEqual(0.5);
  });
  test('a control at the body\'s edge keeps its whole focus ring in Dialog and Drawer, and still lines up with the title', async () => {
    for (const Panel of [Dialog, Drawer]) {
      const r = await render(<Panel open title="Filters" onOpenChange={() => {}}><Button>Only mine</Button></Panel>);
      const d = page.getByRole('dialog', { name: 'Filters' }).element();
      const btn = [...d.querySelectorAll('button')].find((b) => b.textContent === 'Only mine')!;
      for (let i = 0; i < 4 && document.activeElement !== btn; i++) await userEvent.tab();
      expect(document.activeElement).toBe(btn);
      const s = getComputedStyle(btn), reach = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset), b = btn.getBoundingClientRect();
      const body = [...d.firstElementChild!.children].find((c) => c.contains(btn)) as HTMLElement, bb = body.getBoundingClientRect(), bs = getComputedStyle(body);
      const clip = { top: bb.top + parseFloat(bs.borderTopWidth), left: bb.left + parseFloat(bs.borderLeftWidth), right: bb.left + parseFloat(bs.borderLeftWidth) + body.clientWidth };
      expect([reach > 0, b.top - reach >= clip.top - 0.5, b.left - reach >= clip.left - 0.5, b.right + reach <= clip.right + 0.5]).toEqual([true, true, true, true]);
      const title = [...d.querySelectorAll('h2')].find((h) => h.textContent === 'Filters')!;
      expect(Math.abs(b.left - title.getBoundingClientRect().left)).toBeLessThanOrEqual(0.5);
      await r.unmount();
    }
  });
});

describe('Dialog with pickers inside (hunt r3)', () => {
  const COUNTRIES = ['Brazil', 'Canada', 'Denmark'];
  function Host({ onClosed }: { onClosed?: (why: string) => void }) {
    const [open, setOpen] = React.useState(false);
    return (<>
      <Button onClick={() => setOpen(true)}>Open form</Button>
      <Dialog open={open} onOpenChange={(o, d) => { setOpen(o); if (!o) onClosed?.(d?.reason ?? ''); }} title="Form">
        <Combobox aria-label="Country" options={COUNTRIES} />
        <DatePicker aria-label="Due" locale="en-US" />
        <Button onClick={() => setOpen(false)}>Done</Button>
      </Dialog>
    </>);
  }
  const visiblePopups = () => [...document.querySelectorAll<HTMLElement>('[popover]')].filter((p) => p.matches(':popover-open') && !p.hidden);

  test('Combobox: Escape closes the list first and the dialog stays; a second Escape closes the dialog; focus back on the opener', async () => {
    const closed: string[] = [];
    const screen = await render(<Host onClosed={(w) => closed.push(w)} />);
    await screen.getByRole('button', { name: 'Open form' }).click();
    await screen.getByRole('combobox', { name: 'Country' }).click();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(screen.getByRole('listbox')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument().catch(() => expect.element(screen.getByRole('listbox')).not.toBeVisible());
    expect([closed, document.querySelector('dialog')!.open, active().getAttribute('aria-label')]).toEqual([[], true, 'Country']);
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(false));
    expect([closed, active().textContent]).toEqual([['escape'], 'Open form']);
  });

  test('Combobox: choose with the keyboard, then Escape once closes the dialog', async () => {
    const closed: string[] = [];
    const screen = await render(<Host onClosed={(w) => closed.push(w)} />);
    await screen.getByRole('button', { name: 'Open form' }).click();
    await screen.getByRole('combobox', { name: 'Country' }).click();
    await userEvent.keyboard('Can{ArrowDown}{Enter}');
    await expect.element(screen.getByRole('combobox', { name: 'Country' })).toHaveValue('Canada');
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(false));
    expect(closed).toEqual(['escape']);
  });

  test('DatePicker: Escape closes the calendar, focus to the field, dialog stays; choosing a day closes it and keeps the dialog', async () => {
    const closed: string[] = [];
    const screen = await render(<Host onClosed={(w) => closed.push(w)} />);
    await screen.getByRole('button', { name: 'Open form' }).click();
    await screen.getByRole('button', { name: 'Choose a date' }).click();
    await vi.waitFor(() => expect(visiblePopups().length).toBe(1));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(visiblePopups().length).toBe(0));
    expect([closed, document.querySelector('dialog')!.open, active().getAttribute('aria-label')]).toEqual([[], true, 'Due']);
    await screen.getByRole('button', { name: 'Choose a date' }).click();
    await vi.waitFor(() => expect(visiblePopups().length).toBe(1));
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await vi.waitFor(() => expect(visiblePopups().length).toBe(0));
    expect([closed, document.querySelector('dialog')!.open]).toEqual([[], true]);
    expect((screen.getByRole('textbox', { name: 'Due' }).element() as HTMLInputElement).value).not.toBe('');
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(false));
    expect([closed, active().textContent]).toEqual([['escape'], 'Open form']);
  });

  test('the dialog closed by the app while a picker is open leaves no picker on screen; opening again shows none', async () => {
    const screen = await render(<Host />);
    await screen.getByRole('button', { name: 'Open form' }).click();
    await screen.getByRole('button', { name: 'Choose a date' }).click();
    await vi.waitFor(() => expect(visiblePopups().length).toBe(1));
    // The app closes it (a timeout, a save elsewhere): click Done by script so the calendar's focus doesn't move first.
    (screen.getByRole('button', { name: 'Done' }).element() as HTMLButtonElement).click();
    await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(false));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect([visiblePopups().length, active().textContent]).toEqual([0, 'Open form']);
    await screen.getByRole('button', { name: 'Open form' }).click();
    await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(true));
    expect(visiblePopups().length).toBe(0);
  });

  test('the dialog closed by the app while the Combobox list is open leaves no list on screen', async () => {
    const screen = await render(<Host />);
    await screen.getByRole('button', { name: 'Open form' }).click();
    await screen.getByRole('combobox', { name: 'Country' }).click();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(visiblePopups().length).toBe(1));
    (screen.getByRole('button', { name: 'Done' }).element() as HTMLButtonElement).click();
    await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(false));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect([visiblePopups().length, active().textContent]).toEqual([0, 'Open form']);
    await screen.getByRole('button', { name: 'Open form' }).click();
    await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(true));
    expect([visiblePopups().length, screen.getByRole('combobox', { name: 'Country' }).element().getAttribute('aria-expanded')]).toEqual([0, 'false']);
  });
  test('unsaved: Escape in the open calendar or list closes only that, without asking "Discard changes?"', async () => {
    const screen = await render(<Dialog defaultOpen unsaved title="Edit"><Combobox aria-label="Country" options={COUNTRIES} /><DatePicker aria-label="Due" locale="en-US" /></Dialog>);
    await screen.getByRole('button', { name: 'Choose a date' }).click();
    await vi.waitFor(() => expect(visiblePopups().length).toBe(1));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(visiblePopups().length).toBe(0));
    await screen.getByRole('combobox', { name: 'Country' }).click();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(visiblePopups().length).toBe(1));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(visiblePopups().length).toBe(0));
    expect(document.querySelector('[role="alertdialog"]')?.closest('dialog')?.open ?? false).toBe(false);
  });
});
