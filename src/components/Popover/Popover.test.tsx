import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, withMotion, settled } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { Popover } from './Popover';
import { Tooltip } from '../Tooltip/Tooltip';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const panel = (tid: string) => el(tid).nextElementSibling as HTMLElement;
// The title is the element that names the dialog (aria-labelledby).
const titleIn = (p: Element) => document.getElementById(p.getAttribute('aria-labelledby')!) as HTMLElement;
const isOpen = (tid: string) => { const p = panel(tid); return !!p && p.matches(':popover-open') && !p.hidden; };
const active = () => document.activeElement && document.activeElement.id;
const rect = (e: Element) => e.getBoundingClientRect();
// Distances in CSS px: the test page may be drawn scaled, which leaves layout px a fraction off.
const near = (a: number, b: number) => Math.abs(a - b) <= 1;

// Centered, so a 256px panel has room on both sides of its trigger.
function Share() {
  return <div style={{ display: 'flex', justifyContent: 'center' }}><Popover title="Share" className="extra" trigger={<Button id="tshare" variant="outline">Share</Button>}>
    {(close) => <div><input id="email" aria-label="Email" /><a href="#x" id="plink">Settings</a><Button id="done" onClick={close}>Done</Button></div>}
  </Popover></div>;
}

describe('Popover', () => {
  test('the panel takes the other HTML attributes and a ref: id, data-testid, aria-describedby, and an onKeyDown that can keep Escape (GJ2)', async () => {
    const ref = React.createRef<HTMLDivElement>();
    let keep = true;
    await render(<><p id="hint">Hint</p><Popover ref={ref} id="filters" data-testid="filters-pop" aria-describedby="hint" title="Filters" defaultOpen
      onKeyDown={(e) => { if (keep && e.key === 'Escape') e.preventDefault(); }} trigger={<Button id="pt">Filters</Button>}>
      <Button id="apply">Apply</Button>
    </Popover></>);
    const p = document.querySelector<HTMLElement>('[data-testid="filters-pop"]')!;
    expect(ref.current).toBe(p);
    expect(p.id).toBe('filters');
    expect(p.getAttribute('role')).toBe('dialog');
    expect(el('pt').getAttribute('aria-controls')).toBe('filters');
    expect(p.getAttribute('aria-describedby')).toBe('hint');
    expect(titleIn(p).textContent).toBe('Filters');
    await userEvent.keyboard('{Escape}');
    expect(isOpen('pt')).toBe(true);
    keep = false;
    await userEvent.keyboard('{Escape}');
    expect(isOpen('pt')).toBe(false);
  });
  test('opened from a pressed Button, it stays put while the Button grows back from its press, where it rode the scale (a Button that opts in to a shrink)', async () => {
    await withMotion(async () => {
      await render(<div style={{ padding: 80 }}><Popover title="Share" placement="bottom-start" trigger={<Button id="tpress" style={{ '--button-press-scale': 'var(--scale-97)' } as React.CSSProperties}>Share</Button>}><input aria-label="Email" /></Popover></div>);
      const b = document.getElementById('tpress')!;
      b.focus();
      await userEvent.keyboard('[Space>]');
      await expect.poll(() => getComputedStyle(b).scale).toBe('0.97');
      await userEvent.keyboard('[/Space]');
      const pop = page.getByRole('dialog', { name: 'Share' }).element() as HTMLElement;
      // To a tenth of a px: WebKit lays out in 64ths of a px, and a layer that holds still reads 95.97px one frame and 95.99px the next.
      const px = (v: string) => Math.round(parseFloat(v) * 10) / 10;
      const seen = new Set<string>();
      for (let t = performance.now(); performance.now() - t < 400;) {
        if (!pop.hidden) { const cs = getComputedStyle(pop); seen.add(px(cs.left) + ' ' + px(cs.top)); }
        await new Promise(requestAnimationFrame);
      }
      expect(getComputedStyle(b).scale).toBe('none');
      expect([...seen]).toHaveLength(1);
    });
  });

  test('defaultOpen: open on arrival, uncontrolled; Escape closes it by itself and tells onOpenChange(false)', async () => {
    const asks: boolean[] = [];
    await render(<Popover title="Share" defaultOpen onOpenChange={(v) => asks.push(v)} trigger={<Button id="tdef">Share</Button>}><input aria-label="Email" /></Popover>);
    await expect.poll(() => isOpen('tdef')).toBe(true);
    expect(el('tdef').getAttribute('aria-expanded')).toBe('true');
    panel('tdef').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('tdef')).toBe(false);
    expect([asks.join(), el('tdef').getAttribute('aria-expanded')]).toEqual(['false', 'false']);
  });

  test('onOpenChange says why: trigger, close(), escape, outside, blur', async () => {
    const why: string[] = [];
    await render(<div><Button id="away">Away</Button><Popover title="Why" onOpenChange={(v, d) => why.push((v ? 'open ' : 'shut ') + d.reason)} trigger={<Button id="twhy">Why</Button>}>
      {(close) => <Button id="wdone" onClick={close}>Done</Button>}
    </Popover></div>);
    const reopen = async () => { await userEvent.click(el('twhy')); await expect.poll(() => isOpen('twhy')).toBe(true); };
    await reopen();
    await userEvent.click(el('wdone'));
    await expect.poll(() => isOpen('twhy')).toBe(false);
    await reopen();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('twhy')).toBe(false);
    await reopen();
    await userEvent.click(document.body, { position: { x: 5, y: 400 } });
    await expect.poll(() => isOpen('twhy')).toBe(false);
    await reopen();
    el('away').focus();
    await expect.poll(() => isOpen('twhy')).toBe(false);
    expect(why).toEqual(['open trigger', 'shut close', 'open trigger', 'shut escape', 'open trigger', 'shut outside', 'open trigger', 'shut blur']);
  });

  test('closed: the trigger has aria-haspopup="dialog" and aria-expanded="false"; the panel is hidden and empty', async () => {
    await render(<Share />);
    const b = el('tshare'), p = panel('tshare');
    expect([b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded'), b.getAttribute('aria-controls')]).toEqual(['dialog', 'false', null]);
    expect([p.getAttribute('role'), p.hidden, p.children.length]).toEqual(['dialog', true, 0]);
  });

  test('opening: a dialog named by its title in the top layer, centered under the trigger 8px away; 256px wide, 16px padding, 8px corners; focus on the first control', async () => {
    await render(<Share />);
    await userEvent.click(el('tshare'));
    await expect.poll(() => isOpen('tshare') && panel('tshare').contains(document.activeElement)).toBe(true);
    const b = el('tshare'), p = panel('tshare'), title = titleIn(p), s = getComputedStyle(p);
    expect(isOpen('tshare')).toBe(true);
    expect(b.getAttribute('aria-expanded')).toBe('true');
    expect(b.getAttribute('aria-controls')).toBe(p.id);
    expect(p.getAttribute('aria-labelledby')).toBe(title.id);
    expect([title.textContent, getComputedStyle(title).fontWeight, p.className, p.dataset.component]).toEqual(['Share', '600', 'srp-popover extra', 'popover']);
    expect(p.dataset.side).toBe('bottom');
    expect(near(rect(p).top - rect(b).bottom, 8)).toBe(true);
    expect(Math.abs((rect(p).left + rect(p).right) / 2 - (rect(b).left + rect(b).right) / 2)).toBeLessThanOrEqual(1);
    expect([p.offsetWidth, s.paddingTop, s.borderTopLeftRadius]).toEqual([256, '16px', '8px']);
    expect(active()).toBe('email');
  });

  test('Tab moves through the content; Escape closes it and returns focus to the trigger', async () => {
    await render(<Share />);
    await userEvent.click(el('tshare'));
    await userEvent.keyboard('{Tab}{Tab}');
    expect(active()).toBe('done');
    await userEvent.keyboard('{Escape}');
    expect(isOpen('tshare')).toBe(false);
    expect(active()).toBe('tshare');
    expect(el('tshare').getAttribute('aria-expanded')).toBe('false');
  });

  test('keyboard table: Space on the trigger opens it and moves focus inside (FH1)', async () => {
    await render(<Share />);
    el('tshare').focus();
    await userEvent.keyboard(' ');
    await expect.poll(() => isOpen('tshare')).toBe(true);
    expect(panel('tshare').contains(document.activeElement)).toBe(true);
  });

  test('Enter on the trigger opens it; a close() button inside closes it and returns focus; the trigger closes it again', async () => {
    await render(<Share />);
    el('tshare').focus();
    await userEvent.keyboard('{Enter}');
    expect(isOpen('tshare')).toBe(true);
    await userEvent.click(el('done'));
    expect(isOpen('tshare')).toBe(false);
    expect(active()).toBe('tshare');
    await userEvent.click(el('tshare'));
    await userEvent.click(el('tshare'));
    expect(isOpen('tshare')).toBe(false);
  });

  test('a click outside, or focus moving elsewhere, closes it', async () => {
    await render(<><Share /><button id="other">Other</button></>);
    await userEvent.click(el('tshare'));
    await userEvent.click(document.body, { position: { x: 800, y: 650 } });
    expect(isOpen('tshare')).toBe(false);
    await userEvent.click(el('tshare'));
    el('plink').focus();
    el('other').focus();
    await expect.poll(() => isOpen('tshare')).toBe(false);
    expect(active()).toBe('other');
  });

  test('the title is an <h2> by default (14px, 8px under it, no other margin); headingLevel sets its level, and an unknown one falls back to 2', async () => {
    await render(<div style={{ display: 'flex', gap: '200px', justifyContent: 'center' }}>
      <Popover title="Share" trigger={<Button id="th2">A</Button>}><p>One</p></Popover>
      <Popover title="Filters" headingLevel={4} trigger={<Button id="th4">B</Button>}><p>Two</p></Popover>
      <Popover title="Odd" headingLevel={9 as 2} trigger={<Button id="th9">C</Button>}><p>Three</p></Popover>
    </div>);
    const heading = (tid: string) => titleIn(panel(tid));
    const tags: string[] = [];
    for (const tid of ['th2', 'th4', 'th9']) {
      await userEvent.click(el(tid)); await expect.poll(() => isOpen(tid)).toBe(true);
      tags.push(heading(tid).tagName);
      expect(panel(tid).getAttribute('aria-labelledby')).toBe(heading(tid).id);
      const s = getComputedStyle(heading(tid));
      expect([s.fontSize, s.marginTop, s.marginBottom, s.marginInlineStart]).toEqual(['14px', '0px', '8px', '0px']);
    }
    expect(tags).toEqual(['H2', 'H4', 'H2']);
  });

  test('focus goes to the first control that can take it: past one hidden, in a closed <details>, in a disabled <fieldset> or out of the Tab order; Escape then closes it (L8E22)', async () => {
    await render(<Popover title="Filters" trigger={<Button id="tff">Filters</Button>}>
      <button id="ffh" style={{ display: 'none' }}>Hidden</button>
      <details><summary>More</summary><button id="ffd">Inside</button></details>
      <fieldset disabled><button id="ffx">Off</button></fieldset>
      <button id="ffn" tabIndex={-1}>Skipped</button>
      <input id="ffi" aria-label="Name" />
    </Popover>);
    await userEvent.click(el('tff'));
    await expect.poll(() => isOpen('tff')).toBe(true);
    expect(active()).toBe('ffi');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('tff')).toBe(false);
    expect(active()).toBe('tff');
  });

  test('aria-label names it without a title; right-start sits to the right, tops lined up; initialFocus="panel" focuses the panel', async () => {
    await render(<Popover aria-label="Info" placement="right-start" initialFocus="panel" trigger={<Button id="tinfo">Info</Button>}><p>Plain text, nothing to focus.</p></Popover>);
    await userEvent.click(el('tinfo'));
    await expect.poll(() => isOpen('tinfo') && panel('tinfo').dataset.side).toBe('right');
    const b = el('tinfo'), p = panel('tinfo');
    expect([p.getAttribute('aria-label'), p.dataset.side]).toEqual(['Info', 'right']);
    expect([near(rect(p).left - rect(b).right, 8), near(rect(p).top, rect(b).top)]).toEqual([true, true]);
    expect(document.activeElement).toBe(p);
  });

  test('initialFocus and finalFocus as refs, as on Dialog: focus starts on the ref inside, and Escape and close() return it to finalFocus', async () => {
    function Refs() {
      const start = React.useRef<HTMLInputElement>(null), back = React.useRef<HTMLButtonElement>(null);
      return <>
        <Button id="rback" ref={back}>Back here</Button>
        <Popover aria-label="Refs" initialFocus={start} finalFocus={back} trigger={<Button id="trefs">Refs</Button>}>
          {(close) => <><input id="rfirst" aria-label="First" /><input id="rstart" aria-label="Start" ref={start} /><Button id="rdone" onClick={close}>Done</Button></>}
        </Popover>
      </>;
    }
    await render(<Refs />);
    await userEvent.click(el('trefs'));
    await expect.poll(() => isOpen('trefs')).toBe(true);
    expect(active()).toBe('rstart');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('trefs')).toBe(false);
    expect(active()).toBe('rback');
    await userEvent.click(el('trefs'));
    await expect.poll(() => isOpen('trefs')).toBe(true);
    await userEvent.click(el('rdone'));
    await expect.poll(() => isOpen('trefs')).toBe(false);
    expect(active()).toBe('rback');
  });

  test('finalFocus no longer on the page: focus goes back to the trigger', async () => {
    function Gone() {
      const back = React.useRef<HTMLButtonElement>(null);
      const [shown, setShown] = React.useState(true);
      return <>
        {shown ? <Button id="gback" ref={back}>Gone soon</Button> : null}
        <Popover aria-label="Gone" finalFocus={back} trigger={<Button id="tgone">Gone</Button>}>
          <Button id="gdel" onClick={() => setShown(false)}>Delete</Button>
        </Popover>
      </>;
    }
    await render(<Gone />);
    await userEvent.click(el('tgone'));
    await expect.poll(() => isOpen('tgone')).toBe(true);
    await userEvent.click(el('gdel'));
    await expect.poll(() => el('gback')).toBe(null);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('tgone')).toBe(false);
    expect(active()).toBe('tgone');
  });

  test('a new placement while open moves it there', async () => {
    const { rerender } = await render(<Popover aria-label="Move" placement="bottom" trigger={<Button id="tmove">Move</Button>}><p>m</p></Popover>);
    await userEvent.click(el('tmove'));
    expect(panel('tmove').dataset.side).toBe('bottom');
    await rerender(<Popover aria-label="Move" placement="right" trigger={<Button id="tmove">Move</Button>}><p>m</p></Popover>);
    expect(panel('tmove').dataset.side).toBe('right');
  });

  test('controlled: onOpenChange gets each change, the parent sets it', async () => {
    const changes: boolean[] = [];
    function Controlled() {
      const [open, setOpen] = React.useState(false);
      return <Popover open={open} onOpenChange={(v) => { changes.push(v); setOpen(v); }} aria-label="Controlled" trigger={<Button id="tctl">Ctl</Button>}><p>c</p></Popover>;
    }
    await render(<Controlled />);
    await userEvent.click(el('tctl'));
    expect([isOpen('tctl'), changes.join()]).toEqual([true, 'true']);
    await userEvent.keyboard('{Escape}');
    expect([isOpen('tctl'), changes.join()]).toEqual([false, 'true,false']);
  });

  test("it flips to the top when there's no room below", async () => {
    await render(<div style={{ position: 'fixed', bottom: '8px', left: '40px' }}><Popover title="Low" trigger={<Button id="tlow">Low</Button>}><p>Flips up.</p></Popover></div>);
    await userEvent.click(el('tlow'));
    await expect.poll(() => isOpen('tlow') && panel('tlow').dataset.side).toBe('top');
    expect(rect(panel('tlow')).bottom).toBeLessThanOrEqual(rect(el('tlow')).top);
  });

  test('Popover tokens (--popover-width, --popover-padding) override one popover', async () => {
    await render(<Popover title="Tok" style={{ '--popover-width': '300px', '--popover-padding': '7px' } as React.CSSProperties} trigger={<Button id="ttok">Tok</Button>}><p>t</p></Popover>);
    await userEvent.click(el('ttok'));
    await expect.poll(() => [isOpen('ttok'), panel('ttok').offsetWidth, getComputedStyle(panel('ttok')).paddingTop]).toEqual([true, 300, '7px']);
  });

  test('contrast: text and title keep 4.5:1 on the panel in every theme', async () => {
    await render(<Popover title="Tok" trigger={<Button id="tc">C</Button>}><p>t</p></Popover>);
    await userEvent.click(el('tc'));
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const p = panel('tc'), bg = getComputedStyle(p).backgroundColor;
      for (const [name, e] of [['text', p], ['title', titleIn(p)]] as const) {
        const r = contrast(getComputedStyle(e).color, bg);
        if (r < 4.5) low.push(`${th} ${name} ${r.toFixed(2)}`);
      }
    }
    expect(low).toEqual([]);
  });
  test('a Tooltip around the trigger: the button gets aria-haspopup and a click opens the popover', async () => {
    await render(<Popover trigger={<Tooltip content="Filters"><Button id="tpt">Filter</Button></Tooltip>}><p id="tpc">Pick one</p></Popover>);
    const b = document.getElementById('tpt')!;
    expect([b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded')]).toEqual(['dialog', 'false']);
    await userEvent.click(b);
    await expect.poll(() => b.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById(b.getAttribute('aria-controls')!)!.contains(document.getElementById('tpc'))).toBe(true);
  });

  test('the panel scales in from the point on its edge facing the trigger, level with the trigger\'s centre (EO1)', async () => {
    await render(<Share />);
    await userEvent.click(el('tshare'));
    await expect.poll(() => isOpen('tshare')).toBe(true);
    const p = panel('tshare'), b = rect(el('tshare')), r = rect(p);
    const [x, y] = getComputedStyle(p).transformOrigin.split(' ').map(parseFloat);
    expect([p.dataset.side, Math.round(y!), near(r.left + x!, b.left + b.width / 2)]).toEqual(['bottom', 0, true]);
  });
});

describe('Popover: motion (DZ1)', () => {
  const ms = (a: Animation) => Number(a.effect!.getComputedTiming().duration);
  const runs = (e: Element) => e.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => [(a).transitionProperty, ms(a)]).sort();
  test('opens with a transition and fades and shrinks out faster, its content kept (inert) until the fade ends; focus is back at once; reopened mid-way it turns back from where it is', async () => {
    await withMotion(async () => {
      await render(<Share />);
      const p = panel('tshare');
      // What the panel is like as each fade starts, taken then: on a busy runner a 100ms or 150ms fade can end before
      // the click returns, with no transition left to read.
      let opening: unknown[] | undefined, closing: unknown[] | undefined;
      const look = (e: TransitionEvent) => {
        if (e.target !== p) return;
        if (!p.inert) opening ??= [runs(p), p.getAnimations().some((a) => a instanceof CSSAnimation)];
        else closing ??= [getComputedStyle(p).display, p.inert, !!p.querySelector('#email'), runs(p)];
      };
      p.addEventListener('transitionrun', look);
      await userEvent.click(el('tshare'));
      await expect.poll(() => opening).toBeDefined();
      expect(opening).toEqual([[['opacity', 150], ['scale', 150]], false]);
      await settled(p);
      expect([getComputedStyle(p).opacity, getComputedStyle(p).scale]).toEqual(['1', 'none']);

      await userEvent.click(el('tshare'));
      expect([isOpen('tshare'), active()]).toEqual([false, 'tshare']);
      // Kept in the top layer while it fades only where overlay can be held (Chromium); elsewhere it closes at once.
      if (!CSS.supports('overlay', 'auto')) { expect(getComputedStyle(p).display).toBe('none'); return; }
      await expect.poll(() => closing).toBeDefined();
      expect(closing).toEqual(['block', true, true, [['display', 100], ['opacity', 100], ['overlay', 100], ['scale', 100]]]);
      p.removeEventListener('transitionrun', look);
      await settled(p);
      await expect.poll(() => p.querySelector('#email')).toBe(null);
      expect(getComputedStyle(p).display).toBe('none');

      await userEvent.click(el('tshare'));
      await settled(p);
      await userEvent.click(el('tshare'));
      await new Promise((ok) => setTimeout(ok, 40));
      // Mid-fade: a busy runner can go 40 ms without a frame, and the fade hasn't moved until one comes.
      await expect.poll(() => Number(getComputedStyle(p).opacity)).toBeLessThan(1);
      const mid = Number(getComputedStyle(p).opacity);
      await userEvent.click(el('tshare'));
      expect([isOpen('tshare'), p.inert]).toEqual([true, false]);
      expect(Number(getComputedStyle(p).opacity)).toBeLessThan(1);
      expect(mid).toBeLessThan(1);
      await settled(p);
      expect(getComputedStyle(p).opacity).toBe('1');
    });
  });

  test('open on arrival (defaultOpen): there from the first frame, not faded in', async () => {
    await withMotion(async () => {
      await render(<Popover title="Share" defaultOpen trigger={<Button id="tarr">Share</Button>}><input aria-label="Email" /></Popover>);
      await expect.poll(() => isOpen('tarr')).toBe(true);
      expect([panel('tarr').getAnimations().length, getComputedStyle(panel('tarr')).opacity]).toEqual([0, '1']);
    });
  });

  test('from the keyboard (KW1): opened by Enter it is there at once, closed by Escape it is gone at once; a press after keeps the motion', async () => {
    await withMotion(async () => {
      await render(<Share />);
      el('tshare').focus();
      await userEvent.keyboard('{Enter}');
      const p = panel('tshare');
      expect([isOpen('tshare'), p.getAnimations().length, getComputedStyle(p).opacity]).toEqual([true, 0, '1']);
      await userEvent.keyboard('{Escape}');
      expect([isOpen('tshare'), getComputedStyle(p).display, p.getAnimations().length, !!p.querySelector('#email')]).toEqual([false, 'none', 0, false]);
      await userEvent.click(el('tshare'));
      expect([isOpen('tshare'), runs(p).length > 0]).toEqual([true, true]);
    });
  });

  test('L8E104: the <dialog> it sits in closing closes it, so it is not open again when the dialog reopens', async () => {
    await render(<dialog id="l8e104d"><Popover aria-label="Share" trigger={<Button id="l8e104t">Share</Button>}><p>Link</p></Popover></dialog>);
    const d = el('l8e104d') as HTMLDialogElement;
    d.showModal();
    await userEvent.click(el('l8e104t'));
    d.close();
    // The close event comes in a task after close().
    await new Promise((r) => setTimeout(r, 50));
    d.showModal();
    expect([el('l8e104t').getAttribute('aria-expanded'), panel('l8e104t').matches(':popover-open')]).toEqual(['false', false]);
    d.close();
  });

  test('L8E113: a close() kept by the content and called after the popover closed calls no onOpenChange', async () => {
    const calls: string[] = [];
    let shut = () => {};
    await render(<Popover title="Edit" trigger={<Button id="l8e113t">Edit</Button>} onOpenChange={(v, d) => calls.push(v + ':' + d.reason)}>
      {(close) => { shut = close; return <input aria-label="Name" />; }}
    </Popover>);
    await userEvent.click(el('l8e113t'));
    await userEvent.keyboard('{Escape}');
    shut();   // a save that finished after Escape, say
    await new Promise((r) => setTimeout(r, 50));
    expect(calls).toEqual(['true:trigger', 'false:escape']);
  });
});

describe('Popover inside a shadow root (GR60)', () => {
  test('opening it focuses its first control, not the panel', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Popover title="Filters" trigger={<Button>Filters</Button>}><input aria-label="Search filters" /></Popover>, { container: inner });
      const root = host.shadowRoot!;
      root.querySelector<HTMLElement>('button')!.click();
      await expect.poll(() => root.activeElement?.getAttribute('aria-label')).toBe('Search filters');
    } finally { host.remove(); }
  });

  test('a click or focus inside the open popover keeps it open, in a shadow root as in the page', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Popover title="Filters" trigger={<Button>Filters</Button>}><input aria-label="Search filters" /><Button>Apply</Button></Popover>, { container: inner });
      const root = host.shadowRoot!;
      root.querySelector<HTMLElement>('button')!.click();
      await expect.poll(() => root.querySelector('[role="dialog"]:popover-open')).not.toBeNull();
      const apply = [...root.querySelectorAll<HTMLElement>('button')].find((b) => b.textContent === 'Apply')!;
      await userEvent.click(apply);
      apply.focus();
      await new Promise((r) => setTimeout(r, 100));
      expect(root.querySelector('[role="dialog"]:popover-open')).not.toBeNull();
    } finally { host.remove(); }
  });

  describe('sheet (54)', () => {
    function Sheet({ sheet }: { sheet: true | 'mobile' }) {
      return <div style={{ display: 'flex', justifyContent: 'center' }}><Popover title="Filters" sheet={sheet} trigger={<Button id="tsheet" variant="outline">Filters</Button>}>
        {(close) => <div><input id="sheet-q" aria-label="Search" /><Button id="sheet-done" onClick={close}>Done</Button></div>}
      </Popover></div>;
    }
    test('sheet: the screen\'s width along its foot, top corners rounded, no border under it; still a dialog, Escape returns focus', async () => {
      await page.viewport(900, 700);
      await render(<Sheet sheet />);
      await userEvent.click(el('tsheet'));
      await expect.poll(() => isOpen('tsheet')).toBe(true);
      await settled();
      const p = panel('tsheet'), r = rect(p), cs = getComputedStyle(p);
      expect([Math.round(r.left), Math.round(r.width), Math.round(r.bottom)]).toEqual([0, document.documentElement.clientWidth, window.innerHeight]);
      expect([cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomLeftRadius, cs.borderBottomWidth]).toEqual(['12px', '12px', '0px', '0px']);
      expect(p.classList.contains('srp-popover--sheet')).toBe(true);
      expect(p.getAttribute('role')).toBe('dialog');
      expect(active()).toBe('sheet-q');
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => isOpen('tsheet')).toBe(false);
      expect(active()).toBe('tsheet');
    });
    test("a tall one stops 64px short of the screen's top and scrolls inside", async () => {
      await page.viewport(900, 500);
      await render(<Popover title="Long" sheet defaultOpen trigger={<Button id="tlong">Long</Button>}><div style={{ height: 2000 }}>Text</div></Popover>);
      await expect.poll(() => isOpen('tlong')).toBe(true);
      await settled();
      const p = panel('tlong');
      expect(Math.round(rect(p).top)).toBe(64);
      expect(p.scrollHeight).toBeGreaterThan(p.clientHeight);
      await page.viewport(900, 700);
    });
    test('a focused sheet draws its focus ring inside its edges, where the screen would cut an outside one (GR113)', async () => {
      await page.viewport(390, 700);
      await render(<Popover title="Note" sheet="mobile" trigger={<Button id="tnote">Note</Button>}><p>Nothing to press here.</p></Popover>);
      el('tnote').focus();
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => isOpen('tnote')).toBe(true);
      await settled();
      const p = panel('tnote'), cs = getComputedStyle(p);
      expect([document.activeElement === p, p.matches(':focus-visible'), cs.outlineStyle]).toEqual([true, true, 'solid']);
      expect(parseFloat(cs.outlineOffset)).toBe(-parseFloat(cs.outlineWidth));
      await page.viewport(900, 700);
    });
    test("sheet='mobile': next to its trigger on a wide screen, a sheet under 640px; it follows the screen while open", async () => {
      await page.viewport(900, 700);
      await render(<Sheet sheet="mobile" />);
      await userEvent.click(el('tsheet'));
      await expect.poll(() => isOpen('tsheet')).toBe(true);
      await settled();
      const p = panel('tsheet');
      expect(p.classList.contains('srp-popover--sheet')).toBe(false);
      expect(near(rect(p).top, rect(el('tsheet')).bottom + 8)).toBe(true);
      await page.viewport(400, 700);
      await expect.poll(() => p.classList.contains('srp-popover--sheet')).toBe(true);
      await settled();
      expect([Math.round(rect(p).left), Math.round(rect(p).width), Math.round(rect(p).bottom)]).toEqual([0, document.documentElement.clientWidth, window.innerHeight]);
      await page.viewport(900, 700);
      await expect.poll(() => p.classList.contains('srp-popover--sheet')).toBe(false);
      await settled();
      expect(near(rect(p).top, rect(el('tsheet')).bottom + 8)).toBe(true);
      await userEvent.click(document.body, { position: { x: 5, y: 650 } });
      await expect.poll(() => isOpen('tsheet')).toBe(false);
    });
    test('it rises from below as it opens, with motion', async () => {
      await page.viewport(900, 700);
      await withMotion(async () => {
        await render(<Sheet sheet />);
        await userEvent.click(el('tsheet'));
        await expect.poll(() => isOpen('tsheet')).toBe(true);
        const p = panel('tsheet');
        expect(getComputedStyle(p).transitionProperty).toContain('translate');
        await settled();
        expect(getComputedStyle(p).translate).toMatch(/^(none|0px)$/);
      });
    });
  });
});

describe('Popover inside a form (GR170)', () => {
  test('opened inside a <form> with a field or form in it, it warns once (overlay-in-form); outside a form, or with only text, it doesn\'t', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const calls = () => warn.mock.calls.filter(([m]) => /overlay-in-form/.test(String(m)));
    try {
      const { rerender } = await render(<><Popover title="Share" defaultOpen trigger={<Button>Share</Button>}><input aria-label="Email" /></Popover><form><Popover title="Info" defaultOpen trigger={<Button>Info</Button>}>Plain words.</Popover></form></>);
      expect(calls()).toHaveLength(0);
      await rerender(<></>);
      await render(<form><Popover title="Rename" defaultOpen trigger={<Button>Rename</Button>}><input aria-label="Name" /></Popover></form>);
      expect(calls()).toHaveLength(1);
      expect(String(calls()[0]![0])).toMatch(/^Popover: it's inside a <form>/);
    } finally { warn.mockRestore(); }
  });
});

describe('Popover sheet="mobile": the narrow-screen query (GR278)', () => {
  test('50 mobile Popovers make the query at most once, through re-renders', async () => {
    const real = window.matchMedia;
    let asked = 0;
    window.matchMedia = ((q: string) => { if (q.includes('width')) asked++; return real.call(window, q); });
    try {
      const many = (label: string) => <>{Array.from({ length: 50 }, (_, i) => <Popover key={i} title="Note" sheet="mobile" trigger={<Button>{label + i}</Button>}><p>Note</p></Popover>)}</>;
      const { rerender } = await render(many('Note '));
      await rerender(many('Info '));
      expect(asked).toBeLessThanOrEqual(1);
    } finally { window.matchMedia = real; }
  });
});

describe('Popover (bug hunt, 24 December)', () => {
  describe('Popover — Controlled open={true} still pulls focus back to trigger when parent refuses close', () => {
    const el = (id: string) => document.getElementById(id) as HTMLElement;
    const panel = (tid: string) => el(tid).nextElementSibling as HTMLElement;

    test('controlled open={true} keeps focus inside panel when parent refuses close on Escape or close()', async () => {
      const onOpenChange = vi.fn();
      let closeFn!: () => void;
      const screen = await render(
        <Popover title="Stay open" open={true} onOpenChange={onOpenChange} trigger={<Button id="tstay">Open</Button>}>
          {(close) => {
            closeFn = close;
            return <input id="stay-input" aria-label="Note" />;
          }}
        </Popover>,
      );
      const input = screen.getByRole('textbox', { name: 'Note' }).element() as HTMLInputElement;
      await expect.poll(() => document.activeElement === input).toBe(true);
      await userEvent.keyboard('{Escape}');
      expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'escape' });
      expect(panel('tstay').contains(document.activeElement)).toBe(true);
      closeFn();
      expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'close' });
      expect(panel('tstay').contains(document.activeElement)).toBe(true);
    });
  });
});

test('controlled, closed by the app from a Save button inside (open={false}): focus goes back to the trigger, not to the page', async () => {
  function Filters() {
    const [open, setOpen] = React.useState(false);
    return <Popover title="Filters" open={open} onOpenChange={setOpen} trigger={<Button id="tfilt">Filters</Button>}>
      <Button id="fsave" onClick={() => setOpen(false)}>Save</Button>
    </Popover>;
  }
  await render(<Filters />);
  await userEvent.click(el('tfilt'));
  await expect.poll(() => active()).toBe('fsave');
  await userEvent.keyboard('{Enter}');
  expect(isOpen('tfilt')).toBe(false);
  expect(active()).toBe('tfilt');
});

test('opening on a group of radios focuses the checked one, as Tab does, not the first: Space there would change the choice', async () => {
  await render(<Popover title="Sort by" trigger={<Button id="tsort">Sort</Button>}>
    <label><input type="radio" name="sort" value="name" /> Name</label>
    <label><input type="radio" name="sort" value="new" id="snew" defaultChecked /> Newest</label>
  </Popover>);
  await userEvent.click(el('tsort'));
  await expect.poll(() => (document.activeElement as HTMLInputElement).value).toBe('new');
});

describe('Popover: a closed titled popover (Gemini 1 Jan)', () => {
  test('points at its title only while the title is there', async () => {
    const screen = await render(<Popover title="Filters" trigger={<Button>Open</Button>}><p>Body</p></Popover>);
    const panel = () => document.querySelector('[data-component=popover]')!;
    expect(panel().hasAttribute('aria-labelledby')).toBe(false);
    await userEvent.click(screen.container.querySelector('button')!);
    await expect.poll(() => panel().getAttribute('aria-labelledby')).toBeTruthy();
    expect(document.getElementById(panel().getAttribute('aria-labelledby')!)?.textContent).toBe('Filters');
  });
});
