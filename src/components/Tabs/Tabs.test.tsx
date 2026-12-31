import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, contrast, css, forcedColors, press, settled, tabTo, THEMES, withMotion, seen, planFill } from '../../../tools/test/vitest/helpers';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const el = (id: string) => document.getElementById(id) as HTMLElement;
// "*" marks the selected tab, "0" the one in the Tab order; "+" a shown panel, "-" a hidden one, with its text.
const state = (id: string) => {
  const r = el(id);
  return [...r.querySelectorAll<HTMLElement>('[role="tab"]')].map((x) => (x.getAttribute('aria-selected') === 'true' ? '*' : '') + x.querySelector(':scope > span:not([aria-hidden])')!.textContent + (x.tabIndex === 0 ? '0' : '')).join(' ')
    + ' | ' + [...r.querySelectorAll<HTMLElement>('[role="tabpanel"]')].map((x) => (x.hidden ? '-' : '+') + (x.textContent || (x.querySelector('input') ? 'input' : ''))).join(' ');
};
const focused = () => { const a = document.activeElement!, l = a.querySelector(':scope > span:not([aria-hidden])'); return l ? l.textContent : a.textContent; };
const selected = (id: string) => el(id).querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')!;

function Set3(p: { icon?: boolean; dis?: boolean }) {
  return <>
    <TabList aria-label="Sections">
      <Tab value="one" icon={p.icon ? 'home' : undefined}>One</Tab><Tab value="two" disabled={p.dis}>Two</Tab><Tab value="three x">Three</Tab>
    </TabList>
    <TabPanel value="one"><input aria-label="kept" /></TabPanel>
    <TabPanel value="two">Panel two</TabPanel>
    <TabPanel value="three x" keepMounted={false}>Panel three</TabPanel>
  </>;
}
let changes: string[] = [], setCtl: (v: string) => void = () => {};
function App(props: { tref?: React.Ref<HTMLDivElement> }) {
  const [c, set] = React.useState('two'); setCtl = set;
  return <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '560px' }}>
    <Tabs id="un" ref={props.tref} className="extra" onValueChange={(v) => { changes.push(v); }}><Set3 icon /></Tabs>
    <Tabs id="dv" defaultValue="three x" variant="pill" size="sm"><Set3 /></Tabs>
    <Tabs id="ctl" value={c} onValueChange={(v) => { changes.push('ctl:' + v); }}><Set3 /></Tabs>
    <Tabs id="dis" activation="manual"><Set3 dis /></Tabs>
    <div dir="rtl"><Tabs id="rtl"><Set3 /></Tabs></div>
    {/* @ts-expect-error: an unknown variant and size, as plain JavaScript could pass */}
    <Tabs id="bad" variant="boxed" size="xl" style={{ '--tabs-indicator': 'rgb(1, 2, 3)', '--tabs-height-md': '40px' } as React.CSSProperties}><Set3 /></Tabs>
  </div>;
}
const setup = async (tref?: React.Ref<HTMLDivElement>) => { changes = []; await render(<App tref={tref} />); await expect.poll(() => !!selected('un')).toBe(true); };

/** A tab's slides on one pseudo-element: its CSS transitions, or the ones the script runs where the browser starts none
 *  (Safari, tabRow.ts). propsOf names what each moves. */
const slidesOn = (t: HTMLElement, pseudo: string) => document.getAnimations().filter((a) => { const e = a.effect as KeyframeEffect | null; return !!e && e.target === t && e.pseudoElement === pseudo; });
// The left side of an inset(), as CSS reads its 1 to 4 sides: WebKit writes inset(0px 0px 0px 0px) back as inset(0px).
const insetL = (v: string) => { const [t = 0, r = t, , l = r] = (v.split(' round')[0]!.match(/-?[\d.]+/g) || []).map(Number); return l; };
const propsOf = (a: Animation) => (a instanceof CSSTransition ? [a.transitionProperty] : Object.keys((a.effect as KeyframeEffect).getKeyframes()[0]!).filter((k) => !/^(offset|computedOffset|easing|composite)$/.test(k)).map((k) => (k === 'clipPath' ? 'clip-path' : k)));
const runsOn = (t: HTMLElement) => [...slidesOn(t, '::after'), ...slidesOn(t, '::before')].flatMap(propsOf).filter((k) => /^(translate|scale|clip-path)$/.test(k)).length;
// A driver's click can take seconds on a busy runner, longer than the slide (200ms), which has then ended before the
// test reads it. The tests that read a slide stretch it to a minute, read it, then end it with land().
const sliding = <T,>(fn: () => Promise<T>) => withMotion(async () => {
  const slow = document.createElement('style');
  // A move made at once (data-instant, from the keyboard) stays at once.
  slow.textContent = '.srp-tabs__tab:not([data-instant])::after, .srp-tabs__tab:not([data-instant])::before { transition-duration: 60s !important; }';
  document.head.append(slow);
  try { return await fn(); } finally { slow.remove(); }
});
const land = (all: (Animation | undefined)[]) => Promise.all(all.filter((a): a is Animation => !!a).map((a) => { a.finish(); return a.finished.catch(() => {}); }));

const modified = (t: Element, key = 'ArrowRight') => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });

describe('Tabs', () => {
  test('with Alt, Ctrl or ⌘ the arrow keys are left to the browser (Alt+← goes back a page) (L8E28)', async () => {
    await render(<Tabs id="mk" defaultValue="p"><TabList aria-label="X"><Tab value="p">P</Tab><Tab value="q">Q</Tab></TabList></Tabs>);
    const t = document.querySelector('#mk [role=tab]') as HTMLElement;
    t.focus();
    const before = t.getAttribute('aria-selected');
    expect([modified(t), modified(t, 'ArrowLeft'), document.activeElement === t, t.getAttribute('aria-selected') === before]).toEqual([[false, false, false], [false, false, false], true, true]);
  });

  test('roles: a tablist of type="button" tabs, each controlling its tabpanel (labelled by the tab, focusable); unique ids; ref and className reach Tabs', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await setup(ref);
    const r = el('un'), l = r.querySelector('[role="tablist"]')!, tab = r.querySelector<HTMLButtonElement>('[role="tab"]')!, pn = document.getElementById(tab.getAttribute('aria-controls')!)!;
    expect([l.getAttribute('aria-label'), tab.type, pn.getAttribute('role'), pn.getAttribute('aria-labelledby') === tab.id, pn.tabIndex]).toEqual(['Sections', 'button', 'tabpanel', true, -1]);   // it starts with a field, which takes the stop
    expect([ref.current === r, r.dataset.component, tab.querySelector(':scope > [aria-hidden]')!.getAttribute('aria-hidden')]).toEqual([true, 'tabs', 'true']);
    expect(r.className).toMatch(/extra/);
    expect(new Set([...document.querySelectorAll('[role="tab"]')].map((x) => x.id)).size).toBe(18);
  });

  test('uncontrolled without defaultValue: the first tab is selected, the only one in the Tab order; other panels hidden', async () => {
    await setup();
    expect(state('un')).toBe('*One0 Two Three | +input -Panel two -');
  });

  test('defaultValue selects that tab; keepMounted={false} renders the panel only while selected', async () => {
    await setup();
    expect(state('dv')).toBe('One Two *Three0 | -input -Panel two +Panel three');
  });

  test('click selects and calls onValueChange', async () => {
    await setup();
    await userEvent.click(el('un').querySelector('[role="tab"]:nth-child(2)')!);
    expect([state('un'), changes.join()]).toEqual(['One *Two0 Three | -input +Panel two -', 'two']);
  });

  test('L8E107: the selected tab pressed again (a click, Enter, Space) calls no onValueChange, controlled or not', async () => {
    await setup();
    const tab = (id: string, n: number) => el(id).querySelector<HTMLElement>('[role="tab"]:nth-child(' + n + ')')!;
    await userEvent.click(tab('un', 1));
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await userEvent.click(tab('ctl', 2));
    await userEvent.click(tab('ctl', 3));
    expect(changes).toEqual(['ctl:three x']);
  });

  test('keys: arrows move and select (wrapping), Home and End jump to the ends; Tab goes on to the selected panel\'s content', async () => {
    await setup();
    await userEvent.click(el('un').querySelector('[role="tab"]:nth-child(2)')!);
    selected('un').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Three');
    expect(state('un')).toMatch(/^One Two \*Three0/);
    await userEvent.keyboard('{ArrowRight}'); expect(focused()).toBe('One');
    await userEvent.keyboard('{ArrowLeft}'); expect(focused()).toBe('Three');
    await userEvent.keyboard('{End}'); expect(focused()).toBe('Three');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('One');
    expect(state('un')).toMatch(/^\*One0/);
    await userEvent.keyboard('{Tab}');
    const a = document.activeElement!;
    expect(a.getAttribute('aria-label') === 'kept' || a.getAttribute('role') === 'tabpanel').toBe(true);
  });

  test('controlled: a click only asks (onValueChange); value decides', async () => {
    await setup();
    await userEvent.click(el('ctl').querySelector('[role="tab"]:nth-child(1)')!);
    expect(state('ctl')).toMatch(/^One \*Two0/);
    expect(changes).toContain('ctl:one');
    React.act(() => setCtl('three x'));
    expect(state('ctl')).toMatch(/^One Two \*Three0/);
  });

  test('keyboard table: Space selects the focused tab, as Enter does (FH1)', async () => {
    await setup();
    selected('dis').focus();
    await userEvent.keyboard('{ArrowRight}[Space]');
    expect(state('dis')).toMatch(/^One Two \*Three0/);
  });

  test('manual activation: arrows only move (skipping a disabled tab), Enter selects', async () => {
    await setup();
    selected('dis').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Three');
    expect(state('dis')).toMatch(/^\*One0/);
    await userEvent.keyboard('{Enter}');
    expect(state('dis')).toMatch(/^One Two \*Three0/);
    expect(el('dis').querySelector<HTMLButtonElement>('[role="tab"]:nth-child(2)')!.disabled).toBe(true);
  });

  test('right-to-left: ArrowLeft goes to the next tab', async () => {
    await setup();
    selected('rtl').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Two');
  });

  test('closing the selected tab (uncontrolled) selects the next enabled one, or else the previous; the list stays in the Tab order; controlled warns instead', async () => {
    const calls: string[] = [];
    function Closable(p: { controlled?: boolean }) {
      const [open, setOpen] = React.useState(['a', 'b', 'c', 'd']);
      const [v, setV] = React.useState('b');
      const extra = p.controlled ? { value: v, onValueChange: setV } : { defaultValue: 'b', onValueChange: (x: string) => calls.push(x) };
      return <div><Tabs id={p.controlled ? 'ctl' : 'cl'} {...extra}>
        <TabList aria-label="Files">{open.map((x) => <Tab key={x} value={x} disabled={x === 'c'}>{x.toUpperCase()}</Tab>)}</TabList>
        {open.map((x) => <TabPanel key={x} value={x}>Panel {x}</TabPanel>)}
      </Tabs>{open.map((x) => <button key={x} id={`${p.controlled ? 'c' : 'u'}-close-${x}`} onClick={() => setOpen((o) => o.filter((y) => y !== x))}>Close {x}</button>)}</div>;
    }
    await render(<Closable />);
    const sel = () => el('cl').querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.dataset.value;
    const stops = () => [...el('cl').querySelectorAll<HTMLElement>('[role="tab"]')].filter((t) => t.tabIndex === 0).map((t) => t.dataset.value).join();
    await userEvent.click(el('u-close-b'));   // the next one, c, is disabled: d
    expect([sel(), stops(), calls.join()]).toEqual(['d', 'd', 'd']);
    expect(el('cl').querySelector('[role="tabpanel"]:not([hidden])')!.textContent).toBe('Panel d');
    await userEvent.click(el('u-close-d'));   // nothing after it that's enabled: the previous, a
    expect([sel(), stops(), calls.join()]).toEqual(['a', 'a', 'd,a']);
    await userEvent.click(el('u-close-c'));   // not the selected one: nothing changes
    expect([sel(), calls.join()]).toEqual(['a', 'd,a']);

    const warn = console.warn, warned: string[] = [];
    console.warn = (m: string) => { warned.push(m); };
    try {
      await render(<Closable controlled />);
      await userEvent.click(el('c-close-b'));
      expect(el('ctl').querySelector('[role="tab"][aria-selected="true"]')).toBe(null);
      expect(warned.join()).toMatch(/Tabs: the selected tab "b" was removed/);
    } finally { console.warn = warn; }
    // Closing the focused tab from within (its own × or a Delete key the app handles): focus goes to the tab now
    // selected, not to the page. Focus elsewhere stays put.
    let close: (x: string) => void = () => {};
    function Own() {
      const [open, setOpen] = React.useState(['p', 'q', 'r']);
      close = (x) => setOpen((o) => o.filter((y) => y !== x));
      return <><Tabs id="own" defaultValue="q"><TabList aria-label="Docs">{open.map((x) => <Tab key={x} value={x}>{x.toUpperCase()}</Tab>)}</TabList></Tabs><button id="own-out">Out</button></>;
    }
    await render(<Own />);
    selected('own').focus();
    close('q');
    await expect.poll(() => [selected('own').dataset.value, document.activeElement === selected('own')]).toEqual(['r', true]);
    el('own-out').focus();
    close('r');
    await expect.poll(() => selected('own').dataset.value).toBe('p');
    expect(document.activeElement).toBe(el('own-out'));
    await render(<Tabs id="nomatch" defaultValue="zzz"><TabList aria-label="X"><Tab value="p">P</Tab><Tab value="q">Q</Tab></TabList></Tabs>);
    expect(el('nomatch').querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.dataset.value).toBe('p');
  });

  test('closing a focused tab next to the selected one (manual activation) puts focus on the selected tab, not the page', async () => {
    function Man() {
      const [open, setOpen] = React.useState(['a', 'b']);
      return <Tabs id="man" activation="manual" defaultValue="a"><TabList aria-label="Docs">{open.map((x) => <Tab key={x} value={x} onClose={() => setOpen((o) => o.filter((y) => y !== x))}>{x.toUpperCase()}</Tab>)}</TabList></Tabs>;
    }
    await render(<Man />);
    el('man').querySelector<HTMLElement>('[data-value="b"]')!.focus();
    await userEvent.keyboard('{Delete}');
    await expect.poll(() => document.activeElement === selected('man')).toBe(true);
  });

  test('line: a 1px line under the row, 36px tabs (text-sm, font-medium, 12px sides), a 2px primary line under the selected one, whose label is darker; 16px icons', async () => {
    await setup();
    const r = el('un'), sel = selected('un'), other = r.querySelector('[aria-selected="false"]')!, a = getComputedStyle(sel, '::after'), s = css(sel);
    expect([css(r.querySelector('[role="tablist"]')).backgroundSize, sel.getBoundingClientRect().height, a.height, a.backgroundColor]).toEqual(['100% 1px', 36, '2px', color('var(--fg-accent)')]);
    expect([s.fontSize, s.fontWeight, s.paddingLeft, css(sel.querySelector('[data-icon]')).fontSize]).toEqual(['14px', '500', '12px', '16px']);
    await expect.poll(() => css(sel).color).not.toBe(css(other).color);
  });

  test('the selected tab\'s line covers the row\'s own, with none of it left under or beside, and the labels stand where they do unselected: in a row, a column and right to left', async () => {
    await render(<>{(['ltr', 'rtl'] as const).flatMap((dir) => (['horizontal', 'vertical'] as const).map((o) => <div key={dir + o} dir={dir}><Tabs id={dir + o} orientation={o}><Set3 /></Tabs></div>))}</>);
    for (const dir of ['ltr', 'rtl']) for (const o of ['horizontal', 'vertical']) {
      const root = el(dir + o), list = root.querySelector('[role="tablist"]')!, sel = selected(dir + o), a = getComputedStyle(sel, '::after');
      const t = sel.getBoundingClientRect(), l = list.getBoundingClientRect();
      // How far the line's outer edge is from the list's: 0 means it ends where the row's own line ends.
      const gap = o === 'horizontal' ? l.bottom - (t.bottom - parseFloat(a.bottom)) : dir === 'ltr' ? l.right - (t.right - parseFloat(a.right)) : t.left + parseFloat(a.left) - l.left;
      expect([Math.round(gap), o === 'horizontal' ? a.height : a.width], dir + o).toEqual([0, '2px']);
      const other = root.querySelectorAll<HTMLElement>('[role="tab"]')[1]!, at = () => { const r = document.createRange(); r.selectNodeContents(other); const { x, y } = r.getBoundingClientRect(); return [x, y]; }, was = at();
      await userEvent.click(other);
      await expect.poll(() => other.getAttribute('aria-selected')).toBe('true');
      expect(at(), dir + o).toEqual(was);
    }
  });

  test('pill, size sm: 32px tabs, the selected one filled in primary with 6px corners, no row border or line', async () => {
    await setup();
    const sel = selected('dv'), s = css(sel);
    await expect.poll(() => getComputedStyle(sel, '::before').backgroundColor).toBe(color('var(--accent)'));
    expect([sel.getBoundingClientRect().height, css(el('dv').querySelector('[role="tablist"]')).borderBottomStyle, s.borderTopLeftRadius, getComputedStyle(sel, '::after').content]).toEqual([32, 'none', '6px', 'none']);
  });

  test('size lg: 44px tabs with 16px text and a 20px icon, the same height as a large Button and Input', async () => {
    await render(<Tabs id="lg" size="lg"><Set3 icon /></Tabs>);
    // The first tab is picked after mount, as in setup(), and the named icon draws once its set has loaded.
    await expect.poll(() => !!selected('lg')?.querySelector('svg')).toBe(true);
    const sel = selected('lg'), s = css(sel);
    expect([sel.getBoundingClientRect().height, s.fontSize, s.paddingLeft, sel.querySelector('svg')!.getBoundingClientRect().width])
      .toEqual([44, '16px', '16px', 20]);
  });

  test('unknown variant and size fall back to line and md; --tabs-indicator and --tabs-height-md override', async () => {
    await setup();
    const sel = selected('bad');
    expect([el('bad').dataset.variant, Math.round(sel.getBoundingClientRect().height), getComputedStyle(sel, '::after').backgroundColor]).toEqual(['line', 40, 'rgb(1, 2, 3)']);
  });

  test('focus from the keyboard: a 2px focus-ring inside the tab', async () => {
    await setup();
    // Arrive by Tab (to the panel and back) so focus counts as keyboard focus in every engine, then rove with the arrows.
    selected('un').focus();
    await userEvent.keyboard('{Tab}{Shift>}{Tab}{/Shift}{ArrowRight}{ArrowLeft}');
    const a = document.activeElement as HTMLElement;
    expect([a.getAttribute('role'), !!a.closest('#un')]).toEqual(['tab', true]);
    expect(css(a).boxShadow).toMatch(/0px 0px 0px 2px inset|inset 0px 0px 0px 2px/);
  });

  test('contrast: labels 4.5:1, the selected line and pill 3:1 against surface, in every theme', async () => {
    await setup();
    const still = document.createElement('style'); still.textContent = '* { transition: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const un = el('un').querySelector('[aria-selected="false"]')!, sel = selected('un'), pill = selected('dv');
      const checks: Array<[string, string, string, number]> = [['tab', css(un).color, 'var(--bg-raised)', 4.5], ['selected', css(sel).color, 'var(--bg-raised)', 4.5], ['line', getComputedStyle(sel, '::after').backgroundColor, 'var(--bg-raised)', 3], ['pill', css(pill).color, getComputedStyle(pill, '::before').backgroundColor, 4.5], ['pill fill', seen(pill, '::before'), 'var(--bg-raised)', 3]];
      for (const [k, a, c, min] of checks) { const r = contrast(a, c); n++; if (r < min) low.push(`${th} ${k}: ${r.toFixed(2)}`); }
    }
    still.remove();
    expect([planFill(low), n]).toEqual([[], 30]);
  });

  test('L8E81: a tab hidden by CSS or the hidden attribute is skipped by the arrows, Home and End, and never selected from the keyboard', async () => {
    await render(<Tabs id="h" defaultValue="a">
      <TabList aria-label="Hidden"><Tab value="z" hidden>Z</Tab><Tab value="a">A</Tab><Tab value="x" style={{ display: 'none' }}>X</Tab><Tab value="b">B</Tab><Tab value="y" hidden>Y</Tab></TabList>
      <TabPanel value="z">pz</TabPanel><TabPanel value="a">pa</TabPanel><TabPanel value="x">px</TabPanel><TabPanel value="b">pb</TabPanel><TabPanel value="y">py</TabPanel>
    </Tabs>);
    selected('h').focus();
    const seen: (string | null)[] = [];
    for (const k of ['{ArrowRight}', '{ArrowRight}', '{ArrowLeft}', '{End}', '{Home}', '{ArrowLeft}']) { await userEvent.keyboard(k); seen.push(focused() + ':' + selected('h').dataset.value); }
    expect(seen).toEqual(['B:b', 'A:a', 'B:b', 'B:b', 'A:a', 'B:b']);
  });

  test('GR67: when the selected tab is hidden by CSS, the first shown tab takes the Tab stop, and gives it back once the selected one shows again', async () => {
    await render(<><button id="before">Before</button><Tabs id="hs" defaultValue="a">
      <TabList aria-label="Hidden selected"><Tab value="a">A</Tab><Tab value="b">B</Tab><Tab value="c" disabled>C</Tab></TabList>
      <TabPanel value="a">pa</TabPanel><TabPanel value="b">pb</TabPanel>
    </Tabs></>);
    const stops = () => Array.from(document.querySelectorAll<HTMLElement>('#hs [role="tab"]')).map((t) => t.tabIndex).join();
    expect(stops()).toBe('0,-1,-1');
    // A responsive class hides the selected tab: the next shown, enabled tab is reachable with Tab.
    (document.querySelector('#hs [data-value="a"]') as HTMLElement).style.display = 'none';
    await expect.poll(stops).toBe('0,0,-1');
    (document.getElementById('before') as HTMLElement).focus();
    await userEvent.tab();
    expect(focused()).toBe('B');
    (document.querySelector('#hs [data-value="a"]') as HTMLElement).style.display = '';
    await expect.poll(stops).toBe('0,-1,-1');
  });
});

// Server rendering: without defaultValue the first enabled tab is picked while rendering, so the HTML already
// has a selected tab in the Tab order and its panel visible. (aria-controls comes after mount, once the panels
// are known, since a tab row may have no TabPanel at all.)
describe('Tabs on the server', () => {
  test('uncontrolled with no defaultValue: the first enabled tab is selected in the HTML', () => {
    const html = renderToString(
      <Tabs>
        <TabList aria-label="Sections">
          <Tab value="a" disabled>A</Tab>
          <Tab value="b">B</Tab>
          <Tab value="c">C</Tab>
        </TabList>
        <TabPanel value="b">Panel B</TabPanel>
        <TabPanel value="c">Panel C</TabPanel>
      </Tabs>,
    );
    const box = document.createElement('div');
    box.innerHTML = html;
    const tabs = [...box.querySelectorAll('[role="tab"]')].map((t) => [t.getAttribute('aria-selected'), t.getAttribute('tabindex')]);
    expect(tabs).toEqual([['false', '-1'], ['true', '0'], ['false', '-1']]);
    expect([...box.querySelectorAll('[role="tabpanel"]')].map((p) => (p as HTMLElement).hidden)).toEqual([false, true]);
  });

  test('pressed: an unselected pill tab held down fills with pressed until it is selected', async () => {
    await setup();
    const t = el('dv').querySelector<HTMLElement>('[role="tab"][aria-selected="false"]')!;
    await press(t, () => expect.poll(() => css(t).backgroundColor).toBe(color('var(--fill)')));
  });

  test('controlled with a value no tab has: the first enabled tab takes the Tab stop, so the list is still reachable', async () => {
    await render(<><button id="tb4">Before</button><Tabs id="tf" value="missing" onValueChange={() => undefined}>
      <TabList aria-label="Views"><Tab value="a" disabled>A</Tab><Tab value="b">B</Tab><Tab value="c">C</Tab></TabList>
      <TabPanel value="b">Panel B</TabPanel></Tabs><button id="ta4">After</button></>);
    const tabs = [...el('tf').querySelectorAll<HTMLElement>('[role="tab"]')];
    await expect.poll(() => tabs.map((t) => t.tabIndex).join()).toBe('-1,0,-1');
    expect(tabs.some((t) => t.getAttribute('aria-selected') === 'true')).toBe(false);
    el('tb4').focus();
    await userEvent.tab();
    expect(focused()).toBe('B');
  });

  test('a kept panel of another tab is hidden="until-found" with no height; find-in-page\'s beforematch selects its tab (CN1)', async () => {
    await setup();
    const panels = [...el('un').querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    expect(panels.map((p) => p.getAttribute('hidden'))).toEqual([null, 'until-found', '']);   // three isn't kept: plainly hidden
    expect(Math.round(panels[1]!.getBoundingClientRect().height)).toBe(0);
    panels[1]!.dispatchEvent(new Event('beforematch'));
    await expect.poll(() => selected('un').textContent).toBe('Two');
    expect([changes, panels[1]!.hidden, panels[0]!.getAttribute('hidden')]).toEqual([['two'], false, 'until-found']);
    // A disabled tab's panel stays plainly hidden, so a match can't pick it.
    const dis = [...el('dis').querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    expect(dis.map((p) => p.getAttribute('hidden'))).toEqual([null, '', '']);
  });

  test('a tab disabled later: its kept panel goes from hidden="until-found" to plainly hidden, so find-in-page or a form\'s invalid field can\'t show it', async () => {
    const ui = (off: boolean) => <Tabs aria-label="Steps" defaultValue="one"><TabList><Tab value="one">One</Tab><Tab value="two" disabled={off}>Two</Tab></TabList>
      <TabPanel value="one">First</TabPanel><TabPanel value="two">Second</TabPanel></Tabs>;
    const screen = await render(ui(false));
    const panel = () => [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')][1]!;
    await expect.poll(() => panel().getAttribute('hidden')).toBe('until-found');
    await screen.rerender(ui(true));
    await expect.poll(() => [panel().getAttribute('hidden'), panel().hasAttribute('data-findable')]).toEqual(['', false]);
  });

  test('in a browser without until-found (Safari), a kept panel of another tab is plainly hidden: not shown, and not a second copy of its buttons for a screen reader', async () => {
    const had = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onbeforematch');
    delete (HTMLElement.prototype as { onbeforematch?: unknown }).onbeforematch;
    try {
      const screen = await render(<Tabs aria-label="Days" defaultValue="one"><TabList><Tab value="one">One</Tab><Tab value="two">Two</Tab></TabList>
        <TabPanel value="one"><button type="button">Save one</button></TabPanel><TabPanel value="two" className="flex"><button type="button">Save two</button></TabPanel></Tabs>);
      const panels = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
      expect(panels.map((p) => p.getAttribute('hidden'))).toEqual([null, '']);
      expect(getComputedStyle(panels[1]!).display).toBe('none');
      expect(screen.getByRole('button', { name: 'Save two' }).query()).toBeNull();
      await screen.getByRole('tab', { name: 'Two' }).click();
      await expect.poll(() => screen.getByRole('button', { name: 'Save two' }).query()).not.toBeNull();
      expect(panels[0]!.getAttribute('hidden')).toBe('');
    } finally { if (had) Object.defineProperty(HTMLElement.prototype, 'onbeforematch', had); }
  });

  test('only the shown panel is in the Tab order: a kept panel of another tab has no size to land on (CO1)', async () => {
    await setup();
    const panels = [...el('un').querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    expect(panels.map((p) => p.tabIndex)).toEqual([-1, -1, -1]);   // the shown one starts with a field, the stop
    (el('un').querySelector('[role="tab"][aria-selected="true"]') as HTMLElement).focus();
    await userEvent.tab();
    expect(document.activeElement!.getAttribute('aria-label')).toBe('kept');
    await userEvent.tab();
    expect(panels.some((p) => p.contains(document.activeElement))).toBe(false);
    panels[1]!.dispatchEvent(new Event('beforematch'));
    await expect.poll(() => panels.map((p) => p.tabIndex)).toEqual([-1, 0, -1]);
  });

  test('a panel is a Tab stop of its own only while its content starts with text: one that starts with a link or a field leaves the stop to that (APG)', async () => {
    let swap: (on: boolean) => void = () => {};
    function Late() { const [on, set] = React.useState(false); swap = set; return on ? <button type="button">Retry</button> : <>Loading</>; }
    await render(<Tabs id="ps">
      <TabList aria-label="Places"><Tab value="a">Links</Tab><Tab value="b">Words</Tab><Tab value="c">Late</Tab></TabList>
      <TabPanel value="a"><a href="#first">First link</a> and some words</TabPanel>
      <TabPanel value="b"><p>Some words first</p><button type="button">Then a button</button></TabPanel>
      <TabPanel value="c"><Late /></TabPanel>
    </Tabs>);
    const panels = [...el('ps').querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    expect(panels.map((p) => p.tabIndex)).toEqual([-1, -1, -1]);
    selected('ps').focus();
    await userEvent.tab();
    expect(document.activeElement!.textContent).toBe('First link');
    await userEvent.click(el('ps').querySelectorAll<HTMLElement>('[role="tab"]')[1]!);
    expect(panels.map((p) => p.tabIndex)).toEqual([-1, 0, -1]);
    await userEvent.tab();
    expect(document.activeElement).toBe(panels[1]);
    // What a panel starts with can change after it's shown: the stop follows.
    await userEvent.click(el('ps').querySelectorAll<HTMLElement>('[role="tab"]')[2]!);
    expect(panels[2]!.tabIndex).toBe(0);
    swap(true);
    await expect.poll(() => panels[2]!.tabIndex).toBe(-1);
    swap(false);
    await expect.poll(() => panels[2]!.tabIndex).toBe(0);
  });

  test('a tab picked near the edge of a scrolling list stops clear of the fade (32px), not under it', async () => {
    const many = Array.from({ length: 20 }, (_, i) => 'Tab ' + (i + 1));
    await render(<div style={{ width: '400px' }}><Tabs id="edge" defaultValue="Tab 1"><TabList aria-label="Many">{many.map((t) => <Tab key={t} value={t}>{t}</Tab>)}</TabList></Tabs></div>);
    const list = el('edge').querySelector<HTMLElement>('[role="tablist"]')!;
    const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
    const box = list.getBoundingClientRect();
    // The first tab that reaches past the end of the list: half hidden before it is picked.
    const cut = tabs.find((t) => t.getBoundingClientRect().right > box.right - 32)!;
    await userEvent.click(cut);
    await expect.poll(() => cut.getAttribute('aria-selected')).toBe('true');
    await expect.poll(() => Math.round(box.right - cut.getBoundingClientRect().right)).toBeGreaterThanOrEqual(32);
    expect(list.hasAttribute('data-fade-after')).toBe(true);
    // And back toward the start: the tab before the first one still in view lands clear of the start fade.
    const before = tabs[tabs.findIndex((t) => t.getBoundingClientRect().left >= box.left + 32) - 1]!;
    await userEvent.click(before, { force: true });
    await expect.poll(() => before.getAttribute('aria-selected')).toBe('true');
    await expect.poll(() => Math.round(before.getBoundingClientRect().left - box.left)).toBeGreaterThanOrEqual(tabs.indexOf(before) ? 32 : 0);
  });
  test('overflow (O4): 20 tabs in 400px with the last selected: it is scrolled into view; the start edge fades while tabs are past it, the end only while tabs are past it; nothing fades when it fits', async () => {
    const many = Array.from({ length: 20 }, (_, i) => 'Tab ' + (i + 1));
    function Wide() {
      const [v, set] = React.useState('Tab 20');
      return <div style={{ width: '400px' }}>
        <Tabs id="ov" value={v} onValueChange={set}><TabList aria-label="Many">{many.map((t) => <Tab key={t} value={t}>{t}</Tab>)}</TabList></Tabs>
        <Tabs id="fit"><TabList aria-label="Few"><Tab value="a">A</Tab><Tab value="b">B</Tab></TabList></Tabs>
        <button id="first" onClick={() => set('Tab 1')}>first</button>
      </div>;
    }
    await render(<Wide />);
    const list = el('ov').querySelector<HTMLElement>('[role="tablist"]')!;
    // Polled: once the fonts load, the tabs change width and the list scrolls the selected one back into view.
    await expect.poll(() => { const box = list.getBoundingClientRect(), t = selected('ov').getBoundingClientRect(); return [list.scrollLeft > 0, t.right <= box.right + 0.5, t.left >= box.left]; }).toEqual([true, true, true]);
    await expect.poll(() => [list.hasAttribute('data-fade-before'), list.hasAttribute('data-fade-after')]).toEqual([true, false]);
    // The fade eases in (KW13): stops at 16% and 84% between clear and solid, so it has no hard line where it starts.
    expect([/linear-gradient/.test(css(list).maskImage), (css(list).maskImage.match(/0\.16\)/g) || []).length, (css(list).maskImage.match(/0\.84\)/g) || []).length]).toEqual([true, 2, 2]);
    await userEvent.click(el('first'));
    await expect.poll(() => [list.scrollLeft, list.hasAttribute('data-fade-before'), list.hasAttribute('data-fade-after')]).toEqual([0, false, true]);
    const fit = el('fit').querySelector<HTMLElement>('[role="tablist"]')!;
    expect([fit.hasAttribute('data-fade-before'), fit.hasAttribute('data-fade-after'), css(fit).maskImage]).toEqual([false, false, 'none']);
  });

  test('web fonts arriving after the tabs draw (a wider face): the selected tab, pushed past the end, is scrolled back into view', async () => {
    const row = (id: string) => <div style={{ width: '400px' }}><Tabs id={id} defaultValue="Tab 20"><TabList aria-label="Many">{Array.from({ length: 20 }, (_, i) => <Tab key={i} value={'Tab ' + (i + 1)}>{'Tab ' + (i + 1)}</Tab>)}</TabList></Tabs></div>;
    // The tabs' real faces load first: one still on its way once the font set below is stood in for would widen the
    // tabs after they draw, and the row would wait for a ready that only this test resolves (the first poll then
    // timed out in the merge queue, under load).
    await render(row('wf-faces'));
    await document.fonts.ready;
    // Stand in for a page whose fonts are still loading, so the row waits for them.
    let loaded!: () => void;
    const ready = new Promise<FontFaceSet>((r) => { loaded = () => r(document.fonts); });
    Object.defineProperty(document.fonts, 'status', { configurable: true, get: () => 'loading' });
    Object.defineProperty(document.fonts, 'ready', { configurable: true, get: () => ready });
    try {
      await render(row('wf'));
      const list = el('wf').querySelector<HTMLElement>('[role="tablist"]')!;
      const inView = () => { const box = list.getBoundingClientRect(), t = selected('wf').getBoundingClientRect(); return t.left >= box.left - 0.5 && t.right <= box.right + 0.5; };
      await expect.poll(inView).toBe(true);
      // The real face arrives wider than the fallback: every tab grows and the selected one ends up past the end.
      list.style.letterSpacing = '4px';
      await new Promise((r) => requestAnimationFrame(r));
      expect(inView()).toBe(false);
      loaded();
      await expect.poll(inView).toBe(true);
    } finally {
      delete (document.fonts as unknown as Record<string, unknown>).status;
      delete (document.fonts as unknown as Record<string, unknown>).ready;
    }
  });

  test('the fade grows in and shrinks away (177) once the list scrolls: its width is a typed property, so it transitions instead of jumping; on mount it is just there', async () => {
    await withMotion(async () => {
      await render(<div style={{ width: '200px' }}><Tabs id="fd"><TabList aria-label="Fade">{['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'].map((t) => <Tab key={t} value={t}>{t}</Tab>)}</TabList></Tabs></div>);
      const list = el('fd').querySelector<HTMLElement>('[role="tablist"]')!;
      // On mount the fade is just there; it eases once the list scrolls. (After the fonts: they scroll the selected tab back into view.)
      expect([list.hasAttribute('data-fade-after'), list.getAnimations().length]).toEqual([true, 0]);
      await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(r));
      // A first nudge, too small to fade anything, so the list counts as scrolled.
      list.scrollTo({ left: 1, behavior: 'instant' });
      await expect.poll(() => list.hasAttribute('data-scrolled')).toBe(true);
      // Read the moment the start fade turns on, before the transition can end.
      const on = new Promise<void>((r) => { const mo = new MutationObserver(() => { if (list.hasAttribute('data-fade-before')) { mo.disconnect(); r(); } }); mo.observe(list, { attributes: true }); });
      list.scrollTo({ left: 60, behavior: 'instant' });
      await on;
      const moving = list.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.transitionProperty);
      const mid = parseFloat(css(list).getPropertyValue('--srp-tabs-fade-a'));
      await settled(list);
      expect([moving, mid >= 0 && mid < 32, css(list).getPropertyValue('--srp-tabs-fade-a')]).toEqual([['--srp-tabs-fade-a'], true, '32px']);
    });
  });

  test('orientation="vertical": aria-orientation vertical, the tabs in a column at the start with the line on their end side; ↓ and ↑ move and select (wrapping), ← → do nothing', async () => {
    await render(<Tabs id="ver" orientation="vertical"><Set3 /></Tabs>);
    const list = el('ver').querySelector<HTMLElement>('[role="tablist"]')!, tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
    expect([list.getAttribute('aria-orientation'), el('ver').dataset.orientation, Math.round(tabs[1]!.getBoundingClientRect().left - tabs[0]!.getBoundingClientRect().left), tabs[1]!.getBoundingClientRect().top > tabs[0]!.getBoundingClientRect().top]).toEqual(['vertical', 'vertical', 0, true]);
    const panel = el('ver').querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!;
    expect(panel.getBoundingClientRect().left).toBeGreaterThanOrEqual(list.getBoundingClientRect().right);
    expect([css(list).backgroundSize, css(list).paddingInlineEnd, css(list).paddingBlockEnd]).toEqual(['1px 100%', '1px', '0px']);
    const line = getComputedStyle(tabs[0]!, '::after');
    expect([line.width, line.height === '2px']).toEqual(['2px', false]);
    tabs[0]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Two');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Two');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect([focused(), selected('ver').textContent]).toEqual(['Three', 'Three']);
  });

  test('the line and the pill fill slide from the tab selected before (EG1): the line starts where it was, on translate and scale; the pill fill is cut from its shape to the new one, round corners kept (GO1); both come to rest in place', async () => {
    await sliding(async () => {
      await setup();
      const tabs = [...el('un').querySelectorAll<HTMLElement>('[role="tab"]')];
      await userEvent.click(tabs[2]!);
      const moves = slidesOn(tabs[2]!, '::after');
      const start = moves.find((a) => propsOf(a).includes('translate')), shift = start ? parseFloat(String((start.effect as KeyframeEffect).getKeyframes()[0]!.translate)) : NaN;
      // When no slide is found, the message says why: what the page runs on the tab, where the line starts from, and
      // whether the click was taken for a key.
      const why = () => JSON.stringify({ page: document.getAnimations().filter((a) => (a.effect as KeyframeEffect | null)?.target === tabs[2]).map((a) => `${(a as CSSTransition).transitionProperty} ${(a.effect as KeyframeEffect).pseudoElement}`), from: tabs[2]!.style.getPropertyValue('--srp-tabs-from-shift') || getComputedStyle(tabs[2]!).getPropertyValue('--srp-tabs-from-shift'), now: getComputedStyle(tabs[2]!, '::after').translate, instant: tabs[2]!.hasAttribute('data-instant') });
      expect([moves.flatMap(propsOf).sort(), Math.round(shift)], why()).toEqual([['scale', 'translate'], Math.round(tabs[0]!.offsetLeft - tabs[2]!.offsetLeft)]);
      await land(moves);
      expect([getComputedStyle(tabs[2]!, '::after').translate, getComputedStyle(tabs[2]!, '::after').scale]).toEqual(['none', 'none']);

      const pills = [...el('dv').querySelectorAll<HTMLElement>('[role="tab"]')];
      const [from, to] = [pills[2], pills[0]];
      await userEvent.click(to!);
      const cuts = slidesOn(to!, '::before');
      const first = String((cuts[0]?.effect as KeyframeEffect | undefined)?.getKeyframes()[0]!.clipPath ?? '');
      const px = (c: string) => (c.match(/-?[\d.]+px/g) || []).slice(0, 4).map((n) => Math.round(parseFloat(n)));
      // Cut to the last tab: its start edge is where that tab starts, from this one's (the fill spans both).
      expect([cuts.flatMap(propsOf), px(first)[3], /round/.test(first), cuts.some((a) => propsOf(a).includes('scale'))]).toEqual([['clip-path'], Math.round(from!.offsetLeft - to!.offsetLeft), true, false]);
      await land(cuts);
      const rest = getComputedStyle(to!, '::before'), r = to!.getBoundingClientRect(), box = { w: parseFloat(rest.width), cut: px(rest.clipPath) };
      expect([Math.round(box.w - box.cut[1]! - box.cut[3]!), box.cut[0], box.cut[2], /round/.test(rest.clipPath)]).toEqual([Math.round(r.width), 0, 0, true]);
    });
  });

  test("the pill fill slides under the other tabs' labels, and the new tab's label waits for it to take its color, so no label is blanked on the way", async () => sliding(async () => {
    await render(<Tabs variant="pill" defaultValue="Overview"><TabList aria-label="Views">{['Overview', 'Activity', 'Members'].map((v) => <Tab key={v} value={v}>{v}</Tab>)}</TabList></Tabs>);
    const tabs = page.getByRole('tab').elements() as HTMLElement[], z = () => tabs.map((t) => Number(getComputedStyle(t).zIndex));
    await userEvent.click(tabs[2]!);
    // Over a neighbour, the fill (inside its own tab) shows below that neighbour's label: the picked tab is the lowest.
    expect([z()[2]! < z()[0]!, z()[2]! < z()[1]!]).toEqual([true, true]);
    const st = getComputedStyle(tabs[2]!), color = st.transitionProperty.split(', ').indexOf('color');
    expect(parseFloat(st.transitionDelay.split(', ')[color]!)).toBeGreaterThan(0);
  }));

  test('where the browser starts no slide for the line or the fill (Safari, on a pseudo-element), the script runs it: from the same start, then at rest in place', async () => {
    await sliding(async () => {
      await setup();
      // The CSS slide turned off, as Safari leaves it: the transition time is there, but nothing starts.
      const off = document.createElement('style');
      off.textContent = '.srp-tabs__tab::after, .srp-tabs__tab::before { transition-property: none !important; }';
      document.head.append(off);
      try {
        const scripted = (t: HTMLElement, pseudo: string) => document.getAnimations().filter((a) => !(a instanceof CSSTransition) && (a.effect as KeyframeEffect | null)?.target === t && (a.effect as KeyframeEffect).pseudoElement === pseudo);
        const tabs = [...el('un').querySelectorAll<HTMLElement>('[role="tab"]')];
        await userEvent.click(tabs[2]!);
        const [line] = scripted(tabs[2]!, '::after'), start = (line?.effect as KeyframeEffect | undefined)?.getKeyframes()[0];
        expect([Math.round(parseFloat(String(start?.translate))), typeof start?.scale]).toEqual([Math.round(tabs[0]!.offsetLeft - tabs[2]!.offsetLeft), 'string']);
        await land([line]);
        expect(getComputedStyle(tabs[2]!, '::after').translate).toBe('none');
        const pills = [...el('dv').querySelectorAll<HTMLElement>('[role="tab"]')];
        await userEvent.click(pills[0]!);
        const [cut] = scripted(pills[0]!, '::before'), first = String((cut?.effect as KeyframeEffect | undefined)?.getKeyframes()[0]!.clipPath ?? '');
        expect([Math.round(parseFloat((first.match(/-?[\d.]+px/g) || [])[3] ?? 'NaN')), /round/.test(first)]).toEqual([Math.round(pills[2]!.offsetLeft - pills[0]!.offsetLeft), true]);
        await land([cut]);
      } finally { off.remove(); }
    });
  });
});

describe('Tabs indicator from the keyboard (KW1)', () => {
  test('an arrow moves the line and the pill fill at once, with no slide; a click after slides again', async () => {
    await withMotion(async () => {
      await setup();
      for (const id of ['un', 'dv']) {
        const tabs = [...el(id).querySelectorAll<HTMLElement>('[role="tab"]')];
        const on = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true')!;
        const runs = runsOn;
        // The click comes from the page itself and the slide is read as soon as React has drawn it: a driver click
        // (userEvent) comes back after a round trip, which on a busy runner outlasted the slide. One press (detail 1),
        // as a mouse's: a click with none is a key's, which moves it at once.
        const click = async (t: HTMLElement) => {
          t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
          for (let i = 0; i < 20 && !runs(t); i++) await Promise.resolve();
        };
        const was = on();
        was.focus();
        await userEvent.keyboard('{ArrowLeft}');
        expect([id, on() !== was, runs(on())]).toEqual([id, true, 0]);
        await click(was);
        expect([id, on() === was, runs(was) > 0]).toEqual([id, true, true]);
      }
    });
  });
});

describe('Tabs indicator after a keyboard pick, moved from elsewhere (GR61)', () => {
  test('controlled: an arrow moves the line at once; then a mouse click on an outside Next button slides it, with no data-instant', async () => {
    await sliding(async () => {
      const order = ['a', 'b', 'c'];
      function App() {
        const [v, set] = React.useState('a');
        return <>
          <Tabs id="gr61" value={v} onValueChange={set}><TabList aria-label="Steps">{order.map((k) => <Tab key={k} value={k}>Step {k}</Tab>)}</TabList></Tabs>
          <button id="gr61-next" onClick={() => set(order[(order.indexOf(v) + 1) % order.length]!)}>Next</button>
        </>;
      }
      await render(<App />);
      const tabs = [...document.querySelectorAll<HTMLElement>('#gr61 [role="tab"]')];
      const on = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true')!;
      const runs = runsOn;
      tabs[0]!.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect([on() === tabs[1], tabs[1]!.hasAttribute('data-instant'), runs(tabs[1]!)]).toEqual([true, true, 0]);
      await userEvent.click(document.getElementById('gr61-next')!);
      expect([on() === tabs[2], tabs[2]!.hasAttribute('data-instant'), runs(tabs[2]!) > 0]).toEqual([true, false, true]);
    });
  });
});

describe('Tabs indicator when picking a tab moves the tabs', () => {
  // A tab whose label is longer when it isn't selected (a count it shows only then): picking another widens it, and
  // the tabs after it move. The fill starts where it was drawn, on the tab as it stood, not as far off as they moved.
  function Counted() {
    const [v, set] = React.useState('one');
    return <Tabs id="cnt" value={v} onValueChange={set} variant="pill"><TabList aria-label="Inbox">
      <Tab value="one">{v === 'one' ? 'One' : 'One, 12 new'}</Tab><Tab value="two">Two</Tab>
    </TabList><TabPanel value="one">1</TabPanel><TabPanel value="two">2</TabPanel></Tabs>;
  }
  test('the pill fill slides from where it stood, though the tabs moved as the pick widened the tab before', async () => {
    await sliding(async () => {
      await render(<Counted />);
      const [one, two] = [...el('cnt').querySelectorAll<HTMLElement>('[role="tab"]')] as [HTMLElement, HTMLElement];
      const was = one.offsetLeft, twoWas = two.offsetLeft;
      await userEvent.click(two);
      expect(two.offsetLeft - twoWas).toBeGreaterThan(20);   // the tabs moved
      const slide = slidesOn(two, '::before')[0]!;
      const inset = insetL(String((slide.effect as KeyframeEffect).getKeyframes()[0]!.clipPath));
      const span = parseFloat(two.style.getPropertyValue('--srp-tabs-span-l')) || 0;
      expect(Math.abs(two.offsetLeft - span + inset - was)).toBeLessThan(1);
    });
  });
});

describe('Tabs indicator turned back mid-slide (GQ8)', () => {
  // The selected tab's transitions on one pseudo-element, held halfway.
  const slides = slidesOn;
  const halfway = (all: Animation[]) => { for (const a of all) { a.pause(); a.currentTime = Number(a.effect!.getTiming().duration) / 2; } };
  const nums = (v: string) => (v.match(/-?[\d.]+/g) || []).map(Number);
  test('picking another tab while the line or the fill is still sliding starts the new slide from where it has got to, not from the last tab (EH1)', async () => {
    await sliding(async () => {
      await setup();
      const tabs = [...el('un').querySelectorAll<HTMLElement>('[role="tab"]')];
      await userEvent.click(tabs[2]!);
      halfway(slides(tabs[2]!, '::after'));
      const at = tabs[2]!.offsetLeft + nums(getComputedStyle(tabs[2]!, '::after').translate)[0]!;
      expect(Math.abs(at - tabs[2]!.offsetLeft)).toBeGreaterThan(8);
      await userEvent.click(tabs[1]!);
      const move = slides(tabs[1]!, '::after').find((a) => propsOf(a).includes('translate'))!;
      const from = tabs[1]!.offsetLeft + parseFloat(String((move.effect as KeyframeEffect).getKeyframes()[0]!.translate));
      expect(Math.abs(from - at)).toBeLessThan(1);

      const pills = [...el('dv').querySelectorAll<HTMLElement>('[role="tab"]')];   // Three is selected: slide to One
      await userEvent.click(pills[0]!);
      const held = slides(pills[0]!, '::before');
      halfway(held);
      const span = (t: HTMLElement) => parseFloat(t.style.getPropertyValue('--srp-tabs-span-l')) || 0;
      const edge = pills[0]!.offsetLeft - span(pills[0]!) + insetL(getComputedStyle(pills[0]!, '::before').clipPath);
      expect(Math.abs(edge - pills[0]!.offsetLeft)).toBeGreaterThan(8);
      await userEvent.click(pills[1]!);
      const all = slides(pills[1]!, '::before');
      const cut = all[0]!;
      const first = insetL(String((cut.effect as KeyframeEffect).getKeyframes()[0]!.clipPath));
      // The message says which slide it read and from what.
      const why = JSON.stringify({ edge, left: pills[1]!.offsetLeft, span: span(pills[1]!), first, slides: all.map((a) => [a.constructor.name, (a.effect as KeyframeEffect).getKeyframes().map((k) => k.clipPath)]), from: ['t', 'r', 'b', 'l'].map((k) => pills[1]!.style.getPropertyValue('--srp-tabs-from-' + k)) });
      expect(Math.abs(pills[1]!.offsetLeft - span(pills[1]!) + first - edge), why).toBeLessThan(1);
    });
  });
});

describe('Tabs in a grid or flex row (GO2)', () => {
  test('a long tab row in a 320px grid track or flex row scrolls in its box instead of widening the row', async () => {
    const names = ['Overview', 'Members and permissions', 'Billing and invoices', 'Integrations', 'Audit log'];
    const row = (id: string) => <Tabs id={id} defaultValue="0"><TabList aria-label="Settings">{names.map((n, i) => <Tab key={i} value={String(i)}>{n}</Tab>)}</TabList>{names.map((n, i) => <TabPanel key={i} value={String(i)}>{n}</TabPanel>)}</Tabs>;
    await render(<div style={{ width: '320px' }}>
      <div id="go2-grid" style={{ display: 'grid', gridTemplateColumns: '1fr' }}>{row('go2-g')}</div>
      <div id="go2-flex" style={{ display: 'flex' }}>{row('go2-f')}</div>
    </div>);
    for (const [box, tabs] of [['go2-grid', 'go2-g'], ['go2-flex', 'go2-f']]) {
      const list = document.querySelector<HTMLElement>(`#${tabs} [role="tablist"]`)!;
      expect([document.getElementById(box!)!.scrollWidth, document.getElementById(tabs!)!.getBoundingClientRect().width <= 320, list.scrollWidth > list.clientWidth]).toEqual([320, true, true]);
    }
  });
});

describe('Tabs inside a shadow root (GR60)', () => {
  test('the arrows, Home and End move focus and the selection, as on the page', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Tabs defaultValue="a"><TabList aria-label="Shadow"><Tab value="a">A</Tab><Tab value="b">B</Tab><Tab value="c">C</Tab></TabList></Tabs>, { container: inner });
      const root = host.shadowRoot!, tabs = [...root.querySelectorAll<HTMLElement>('[role="tab"]')];
      const at = () => [tabs.indexOf(root.activeElement as HTMLElement), tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')];
      tabs[0]!.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(at()).toEqual([1, 1]);
      await userEvent.keyboard('{End}');
      expect(at()).toEqual([2, 2]);
      await userEvent.keyboard('{Home}');
      expect(at()).toEqual([0, 0]);
    } finally { host.remove(); }
  });
});

describe('Tabs and form validation (L8E100)', () => {
  test('L8E100 a required field on a tab that is not selected: submitting the form selects its tab and focuses the field; the submit was stopped with nothing shown', async () => {
    let sent = 0;
    await render(<form onSubmit={(e) => { e.preventDefault(); sent++; }}>
      <Tabs defaultValue="one"><TabList aria-label="Steps"><Tab value="one">One</Tab><Tab value="two">Two</Tab></TabList>
        <TabPanel value="one">First</TabPanel><TabPanel value="two"><label htmlFor="l8e100-city">City</label><input id="l8e100-city" required /></TabPanel></Tabs>
      <button id="l8e100-go">Send</button>
    </form>);
    await expect.poll(() => document.getElementById('l8e100-city')!.closest('[hidden]')?.getAttribute('hidden')).toBe('until-found');
    await userEvent.click(document.getElementById('l8e100-go')!);
    // The field can take focus a render before its tab shows as selected (WebKit), so both are waited for.
    await expect.poll(() => [document.activeElement?.id, document.querySelectorAll('[role="tab"]')[1]!.getAttribute('aria-selected')]).toEqual(['l8e100-city', 'true']);
    expect(sent).toBe(0);
  });
});

describe('Tabs: tabs people open and close', () => {
  function Docs({ onAdd = true }: { onAdd?: boolean }) {
    const [tabs, setTabs] = React.useState(['a', 'b', 'c']);
    const [added, setAdded] = React.useState(0);
    const bar = onAdd ? { onAdd: () => { setAdded((n) => n + 1); setTabs((all) => [...all, 'n' + all.length]); }, addLabel: 'New document' } : {};
    return (
      <>
        <Tabs id="docs">
          <TabList aria-label="Documents" {...bar}>
            <Tab value="home">Home</Tab>
            {tabs.map((t) => <Tab key={t} value={t} onClose={() => setTabs((all) => all.filter((x) => x !== t))}>{'Doc ' + t}</Tab>)}
          </TabList>
          {tabs.map((t) => <TabPanel key={t} value={t}>{t}</TabPanel>)}
        </Tabs>
        <output id="added">{added}</output>
      </>
    );
  }
  // A tab's words: its first span that isn't hidden (the × is aria-hidden, the Delete hint hidden).
  const words = (t: Element) => t.querySelector(':scope > span:not([aria-hidden]):not([hidden])')!.textContent;
  const tab = (name: string) => Array.from(el('docs').querySelectorAll<HTMLElement>('[role="tab"]')).find((t) => words(t) === name)!;
  const names = () => Array.from(el('docs').querySelectorAll('[role="tab"]')).map(words);

  test('a closable tab says Delete closes it, and its × is for the pointer only; a tab without onClose has neither', async () => {
    await render(<Docs />);
    const doc = tab('Doc a'), home = tab('Home');
    const hint = document.getElementById(doc.getAttribute('aria-describedby')!)!;
    expect([hint.textContent, doc.getAttribute('aria-keyshortcuts'), doc.querySelector('[data-closes]')!.getAttribute('aria-hidden')]).toEqual(['Press Delete to close.', 'Delete', 'true']);
    expect([home.hasAttribute('aria-describedby'), home.hasAttribute('aria-keyshortcuts'), home.querySelector('[data-closes]')]).toEqual([false, false, null]);
    // The × is at least 24px square (WCAG 2.5.8).
    const r = doc.querySelector('[data-closes]')!.getBoundingClientRect();
    expect([r.width >= 24, r.height >= 24]).toEqual([true, true]);
    // Its fill fades in on hover at motion-hover, as the tab's own and IconButton's do (it changed at once).
    const close = getComputedStyle(doc.querySelector('[data-closes]')!);
    expect(withMotion(() => close.transitionProperty.split(', '))).toContain('background-color');
  });

  test('Delete on the selected tab closes it; the next tab is selected and takes focus', async () => {
    await render(<Docs />);
    await userEvent.click(tab('Doc b'));
    await userEvent.keyboard('{Delete}');
    expect(names()).toEqual(['Home', 'Doc a', 'Doc c']);
    await expect.poll(() => document.activeElement === tab('Doc c') && tab('Doc c').getAttribute('aria-selected')).toBe('true');
  });

  test('Delete on a focused tab that isn\'t selected (manual activation) closes it, and focus goes to the tab beside it', async () => {
    function Manual() {
      const [tabs, setTabs] = React.useState(['a', 'b', 'c']);
      return <Tabs id="docs" activation="manual" defaultValue="a"><TabList aria-label="Documents">{tabs.map((t) => <Tab key={t} value={t} onClose={() => setTabs((all) => all.filter((x) => x !== t))}>{'Doc ' + t}</Tab>)}</TabList></Tabs>;
    }
    await render(<Manual />);
    tab('Doc a').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Doc b'));
    await userEvent.keyboard('{Delete}');
    expect(names()).toEqual(['Doc a', 'Doc c']);
    expect([document.activeElement === tab('Doc c'), tab('Doc a').getAttribute('aria-selected')]).toEqual([true, 'true']);
  });

  test('Delete leaves a tab without onClose, and with a modifier key, alone', async () => {
    await render(<Docs />);
    await userEvent.click(tab('Home'));
    await userEvent.keyboard('{Delete}');
    await userEvent.click(tab('Doc a'));
    await userEvent.keyboard('{Shift>}{Delete}{/Shift}');
    expect(names()).toEqual(['Home', 'Doc a', 'Doc b', 'Doc c']);
  });

  test('a click on the × closes that tab without selecting it first', async () => {
    await render(<Docs />);
    await userEvent.click(tab('Doc a'));
    await userEvent.click(tab('Doc c').querySelector('[data-closes]') as HTMLElement);
    expect([names(), tab('Doc a').getAttribute('aria-selected')]).toEqual([['Home', 'Doc a', 'Doc b'], 'true']);
  });

  test('onAdd shows a + with its words beside the tab list, not in it, and calls it', async () => {
    await render(<Docs />);
    const add = Array.from(el('docs').querySelectorAll('button')).find((b) => b.textContent === 'New document')!;
    expect([!!add, !!add.closest('[role="tablist"]')]).toEqual([true, false]);
    await userEvent.click(add);
    expect([el('added').textContent, names().length]).toEqual(['1', 5]);
  });

  test('without onAdd, TabList is the tablist itself, as before', async () => {
    await render(<Docs onAdd={false} />);
    expect(el('docs').firstElementChild!.getAttribute('role')).toBe('tablist');
  });

  test('values in other scripts each get their own ids: "東京" and "大阪" were both "__", so each tab named the same panel', async () => {
    await render(<Tabs id="cjk"><TabList aria-label="Cities"><Tab value="東京">東京</Tab><Tab value="大阪">大阪</Tab></TabList><TabPanel value="東京">Tokyo</TabPanel><TabPanel value="大阪">Osaka</TabPanel></Tabs>);
    const tabs = [...el('cjk').querySelectorAll('[role=tab]')], panels = [...el('cjk').querySelectorAll('[role=tabpanel]')];
    expect(new Set([...tabs, ...panels].map((x) => x.id)).size).toBe(4);
    expect(panels.map((p) => document.getElementById(p.getAttribute('aria-labelledby')!)!.textContent)).toEqual(['東京', '大阪']);
  });

  test('a disabled tab given as defaultValue leaves the Tab stop on the first enabled tab, so the tab list is still reached', async () => {
    await render(<><button id="before">Before</button><Tabs defaultValue="b"><TabList aria-label="Sections"><Tab value="a">A</Tab><Tab value="b" disabled>B</Tab></TabList><TabPanel value="a">Panel A</TabPanel><TabPanel value="b">Panel B</TabPanel></Tabs></>);
    el('before').focus();
    await userEvent.keyboard('{Tab}');
    expect([document.activeElement!.getAttribute('role'), document.activeElement!.textContent]).toEqual(['tab', 'A']);
  });

  test('forced colors: keyboard focus on the selected pill tab shows in another color than its selected outline', async () => {
    await render(<Tabs id="fc" variant="pill" defaultValue="one"><TabList aria-label="Views"><Tab value="one">One</Tab><Tab value="two">Two</Tab></TabList>
      <TabPanel value="one">1</TabPanel><TabPanel value="two">2</TabPanel></Tabs>);
    await forcedColors(async (on) => {
      if (!on) return;
      const el = document.querySelector<HTMLElement>('#fc [aria-selected="true"]')!;
      const ring = () => getComputedStyle(el).outlineColor;
      const idle = ring();
      await tabTo(el);
      expect(el.matches(':focus-visible')).toBe(true);
      // Not only moved: drawn in another color, so focus on it can be told from the item's own outline.
      expect(ring()).not.toBe(idle);
    });
  });
});

describe('Tabs (bug hunt, 24 December)', () => {
  describe('Tabs — Blurring to document.body leaves focusedIn true, so removing the selected tab steals focus back', () => {
    test('removing selected tab after blur to document.body does not steal focus back', async () => {
      function DynamicTabs() {
        const [items, setItems] = React.useState(['a', 'b']);
        return (
          <>
            <button type="button" onClick={() => setItems(['b'])}>Drop a</button>
            <Tabs defaultValue="a">
              <TabList aria-label="Docs">
                {items.map((v) => <Tab key={v} value={v}>{v}</Tab>)}
              </TabList>
              {items.map((v) => <TabPanel key={v} value={v}>{v} panel</TabPanel>)}
            </Tabs>
          </>
        );
      }
      const screen = await render(<DynamicTabs />);
      const tabA = screen.getByRole('tab', { name: 'a' }).element() as HTMLElement;
      tabA.focus();
      expect(document.activeElement).toBe(tabA);
      tabA.blur();
      expect(document.activeElement).toBe(document.body);
      (screen.getByRole('button', { name: 'Drop a' }).element() as HTMLElement).click();
      await expect.poll(() => screen.getByRole('tab', { name: 'a' }).elements().length).toBe(0);
      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('Tabs — startsFocusable matches a display: none first control and removes the panel from the Tab order', () => {
    test('TabPanel starting with a display:none button stays in Tab order', async () => {
      const screen = await render(
        <Tabs defaultValue="one">
          <TabList aria-label="Sections">
            <Tab value="one">One</Tab>
          </TabList>
          <TabPanel value="one">
            <button type="button" style={{ display: 'none' }}>Hidden action</button>
            <p>Visible text content</p>
          </TabPanel>
        </Tabs>,
      );
      const panelEl = screen.getByRole('tabpanel', { name: 'One' }).element() as HTMLElement;
      await expect.poll(() => panelEl.tabIndex).toBe(0);
    });
  });

  describe('Tabs — Plain-object panels lookup leaves dangling aria-controls for value="toString" after unmount', () => {
    test('Tab value="toString" does not keep dangling aria-controls after TabPanel unmounts', async () => {
      const { rerender } = await render(
        <Tabs defaultValue="toString">
          <TabList aria-label="Methods">
            <Tab value="toString">toString</Tab>
          </TabList>
          <TabPanel value="toString">Panel</TabPanel>
        </Tabs>,
      );
      await rerender(
        <Tabs defaultValue="toString">
          <TabList aria-label="Methods">
            <Tab value="toString">toString</Tab>
          </TabList>
        </Tabs>,
      );
      const tab = document.querySelector<HTMLElement>('[role="tab"]')!;
      expect(tab.hasAttribute('aria-controls')).toBe(false);
    });
  });

  test('a Tab with aria-disabled passed straight in is not chosen by a click, and the arrows go past it', async () => {
    const chosen: string[] = [];
    await render(
      <Tabs defaultValue="a" onValueChange={(v) => chosen.push(v)}>
        <TabList aria-label="Sections"><Tab value="a">A</Tab><Tab value="b" aria-disabled="true">B</Tab><Tab value="c">C</Tab></TabList>
        <TabPanel value="a">PA</TabPanel><TabPanel value="b">PB</TabPanel><TabPanel value="c">PC</TabPanel>
      </Tabs>,
    );
    const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')];
    tabs[1]!.click();
    await new Promise((r) => setTimeout(r, 0));
    expect([chosen, tabs[1]!.getAttribute('aria-selected')]).toEqual([[], 'false']);
    tabs[0]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => chosen).toEqual(['c']);
  });
});
