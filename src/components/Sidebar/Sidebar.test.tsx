import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { SerupaProvider } from '../../internal/provider';
import { config, configure } from '../../internal/config';
import { cdp, server, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, forcedColors, press, tabTo, withMotion, settled, withMoreContrast, fillOf, tinted } from '../../../tools/test/vitest/helpers';
import { Badge } from '../Badge/Badge';
import { Tooltip } from '../Tooltip/Tooltip';
import { Sidebar, SidebarItem as I, SidebarSection as S } from './Sidebar';

// The tests that read digits say they mean en-US: with no locale, a count is in the browser's digits ("٣" in ar-EG).
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;

const el = (id: string) => document.getElementById(id) as HTMLElement;
const rect = (e: Element) => e.getBoundingClientRect();
// An item (a link or button) holds its icon span (the icon, then the dot), the label, the badge and a group's
// chevron icon. The label is its first span without an icon, and the badge the span after it.
const labelOf = (item: Element) => [...item.children].find((c) => c.tagName === 'SPAN' && !c.matches('[data-icon]') && !c.querySelector('[data-icon]'))!;
const badgeOf = (item: Element) => labelOf(item).nextElementSibling!;
const DOT = ':scope > span > [data-icon] + span[aria-hidden]';
// A section title is what names its list.
const sectionTitle = (n: Element) => document.getElementById(n.querySelector('ul[aria-labelledby]')!.getAttribute('aria-labelledby')!)!;
const pick = (e: Element, ks: Array<keyof CSSStyleDeclaration>) => { const s = css(e); return ks.map((k) => s[k]); };
const away = () => userEvent.hover(document.body, { position: { x: 880, y: 680 } });

const RouterLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }>(function RouterLink({ to, ...p }, ref) {
  return <a {...p} ref={ref} href={'#router' + to} data-router="" />;
});

let setCollapsed: (v: boolean) => void = () => {};
function App(props: { sref?: React.Ref<HTMLElement>; iref?: React.Ref<HTMLAnchorElement> }) {
  const [collapsed, set] = React.useState(false); setCollapsed = set;
  return <div style={{ display: 'flex', height: '600px' }}>
    <Sidebar id="sb" ref={props.sref} className="extra" data-x="y" collapsed={collapsed} header={<strong id="hdr">Acme</strong>} footer={<span id="ftr">Ada</span>}>
      <S>
        <I href="#home" icon="home" label="Home" current id="ihome" ref={props.iref} />
        <I href="#inbox" icon="inbox" label="Inbox" badge={<Badge count={4} />} id="iinbox" />
      </S>
      <S title="Workspace">
        <I icon="folder" label="Projects" id="gproj">
          <I href="#web" label="Website" id="iweb" />
          <I href="#app" label="Mobile app" current={false} />
        </I>
        <I icon="group" label="Team" id="gteam" defaultOpen={false}>
          <I href="#members" label="Members" current id="imembers" />
        </I>
        <I as={RouterLink} to="/reports" icon="bar_chart" label="Reports" id="irep" />
      </S>
    </Sidebar>
    <Sidebar id="sloose" aria-label="Docs"><I href="#x" label="Loose" icon="star" /><I href="#y" label="Item" /></Sidebar>
    <Sidebar id="stok" style={{ '--sidebar-width': '200px', '--sidebar-item-text': 'rgb(1, 2, 3)' } as React.CSSProperties}><I href="#t" label="T" /></Sidebar>
  </div>;
}

// A section's list, found by the name its title gives it (aria-labelledby).
const listNamed = (name: string) => [...document.querySelectorAll<HTMLElement>('ul[aria-labelledby]')].find((u) => document.getElementById(u.getAttribute('aria-labelledby')!)?.textContent === name)!;

describe('Sidebar', () => {
  test('SidebarItem: as is typed (G10), with the props of the element it names, an <a>\'s by default; the ref is an HTMLElement', async () => {
    const a = React.createRef<HTMLAnchorElement>(), r = React.createRef<HTMLAnchorElement>(), g = React.createRef<HTMLElement>();
    await render(<Sidebar aria-label="Typed">
      <I id="st-a" href="#a" label="A" ref={a} />
      <I id="st-r" as={RouterLink} to="/r" label="Router" ref={r} current />
      <I id="st-g" label="Group" ref={g}><I href="#g1" label="G1" /></I>
      {/* @ts-expect-error RouterLink needs to */}
      <I id="st-x" as={RouterLink} label="No to" />
      {/* @ts-expect-error an <a> has no to */}
      <I id="st-y" href="#y" to="/y" label="Stray to" />
    </Sidebar>);
    const el = (id: string) => document.getElementById(id);
    expect([a.current === el('st-a'), r.current === el('st-r'), g.current === el('st-g'), el('st-r')?.getAttribute('href'), el('st-r')?.getAttribute('aria-current'), el('st-g')?.tagName])
      .toEqual([true, true, true, '#router/r', 'page', 'BUTTON']);
  });

  test('in a container narrower than its width (320 px at 125% text), it fits the container instead of overflowing it', async () => {
    await render(<div id="narrow" style={{ width: 200, height: 300, display: 'flex' }}><Sidebar id="sbn" aria-label="Main"><I href="#a" label="Inbox" /></Sidebar></div>);
    const nav = document.getElementById('sbn')!;
    expect(nav.getBoundingClientRect().width).toBeLessThanOrEqual(200);
    expect(document.getElementById('narrow')!.scrollWidth).toBeLessThanOrEqual(200);
  });

  test('a <nav aria-label="Main">, 256px wide, the parent\'s height, a 1px inner edge; refs and props reach it', async () => {
    const sref = React.createRef<HTMLElement>(), iref = React.createRef<HTMLAnchorElement>();
    await render(<App sref={sref} iref={iref} />);
    const n = el('sb'), r = rect(n);
    expect([n.tagName, n.getAttribute('aria-label'), n.className, n.dataset.component, n.dataset.x]).toEqual(['NAV', 'Main', 'srp-sidebar extra', 'sidebar', 'y']);
    expect([sref.current === n, iref.current?.id]).toEqual([true, 'ihome']);
    expect([Math.round(r.width), Math.round(r.height), css(n).borderRightWidth]).toEqual([256, 600, '1px']);
  });

  test('header at the top, footer pinned to the bottom', async () => {
    await render(<App />);
    const top = rect(el('sb')).top;
    expect(rect(el('hdr')).top - top).toBeLessThan(30);
    expect(rect(el('ftr')).bottom - top).toBeGreaterThan(560);
  });

  test('items: links in list items, a 20px icon, text-sm font-medium, 8px by 12px padding; the current page has aria-current="page"', async () => {
    await render(<App />);
    const a = el('ihome'), s = css(a), icon = a.querySelector<HTMLElement>('[data-icon]')!;
    expect([a.tagName, a.parentElement!.tagName, a.getAttribute('aria-current'), icon.dataset.icon, css(icon).fontSize]).toEqual(['A', 'LI', 'page', 'home', '20px']);
    expect([s.fontSize, s.fontWeight, s.paddingTop, s.paddingLeft]).toEqual(['14px', '500', '8px', '12px']);
  });

  test('muted items, shaded (zinc-100 in light) and text-colored on hover; the current page has no bar (2px at its start with more contrast, which hover never draws), and its tint gets stronger under the pointer', async () => {
    await render(<App />);
    const keys: Array<keyof CSSStyleDeclaration> = ['color', 'backgroundColor', 'boxShadow'];
    await expect.poll(() => pick(el('iinbox'), keys)[1]).toBe('rgba(0, 0, 0, 0)');
    const rest = pick(el('iinbox'), keys), current = pick(el('ihome'), keys);
    // The current page is marked as BottomNav's current item is: the accent tint behind it, its text in fg-accent.
    expect([current[0], current[1]]).toEqual([color('var(--fg-accent)'), color('var(--accent-subtle)')]);
    expect(rest[2]).toBe('none');
    expect(current[2]).toMatch(/\) 0px 0px 0px 0px inset$/);
    await withMoreContrast(() => expect([css(el('ihome')).boxShadow, css(el('iinbox')).boxShadow]).toEqual([expect.stringMatching(/\) 2px 0px 0px 0px inset$/), 'none']));
    await userEvent.hover(el('iinbox'));
    // Under the pointer an item takes the text color and the hover fill, so the shade shows on white; only the
    // current page draws the bar.
    await expect.poll(() => pick(el('iinbox'), keys)).toEqual([color('var(--fg)'), color('var(--fill-secondary)'), 'none']);
    // The current page under the pointer keeps its own look, as BottomNav's current item does: the accent tint and
    // fg-accent text, with no hover layer and no switch to the hover text color.
    await userEvent.hover(el('ihome'));
    await expect.poll(() => [...pick(el('ihome'), keys), fillOf(el('ihome'))]).toEqual([...current, tinted(2)]);
    await away();
  });

  test('right to left: with more contrast the current page’s bar is at the right edge', async () => {
    await render(<div dir="rtl"><App /></div>);
    await withMoreContrast(() => expect(css(el('ihome')).boxShadow).toMatch(/\) -2px 0px 0px 0px inset$/));
  });

  test('a badge sits at the end, 12px in', async () => {
    await render(<App />, { wrapper: EnUS });
    const b = badgeOf(el('iinbox'));
    expect([b.textContent, Math.round(rect(el('iinbox')).right - rect(b).right)]).toEqual(['4', 12]);
  });

  test('a section title: muted text-xs, naming its list', async () => {
    await render(<App />);
    const ul = listNamed('Workspace'), ti = document.getElementById(ul.getAttribute('aria-labelledby')!)!;
    expect([ti.textContent, css(ti).fontSize, ul.getAttribute('aria-labelledby') === ti.id]).toEqual(['Workspace', '12px', true]);
  });

  test('a group is a button (aria-expanded, aria-controls), closed when no child is active; pressing it shows the nested items, lined up with its label, and the chevron turns', async () => {
    await render(<App />);
    const b = el('gproj'), list = el(b.getAttribute('aria-controls')!);
    expect([b.tagName, b.getAttribute('aria-expanded'), !!list.hidden]).toEqual(['BUTTON', 'false', true]);
    await userEvent.click(b);
    expect([b.getAttribute('aria-expanded'), rect(el('iweb')).height > 0]).toEqual(['true', true]);
    await expect.poll(() => css(b.querySelector(':scope > [data-icon]')).rotate).toBe('180deg');
    expect(Math.round(rect(labelOf(b)).left - rect(labelOf(el('iweb'))).left)).toBe(0);
  });

  test('a group\'s items unfold and fold as an Accordion panel does: a fade and a clip from the top, kept (inert) while they fold, then hidden (GM4)', async () => {
    await withMotion(async () => {
      const runs = (e: Element) => e.getAnimations().filter((x) => x instanceof CSSTransition).map((x) => (x).transitionProperty).sort();
      await render(<App />);
      const b = el('gproj'), list = el(b.getAttribute('aria-controls')!);
      // What the list is like as each fold starts, taken then: on a busy runner the fold can end before the click returns.
      let opening: unknown[] | undefined, closing: unknown[] | undefined;
      const look = (e: TransitionEvent) => {
        if (e.target !== list) return;
        if (!list.inert) opening ??= [list.hidden, list.inert, runs(list), list.getAnimations().some((x) => x instanceof CSSAnimation)];
        else closing ??= [b.getAttribute('aria-expanded'), list.hidden, list.inert, runs(list), rect(list).height > 0];
      };
      list.addEventListener('transitionrun', look);
      await userEvent.click(b);
      await expect.poll(() => opening).toBeDefined();
      expect(opening).toEqual([false, false, ['clip-path', 'opacity'], false]);
      await settled(list);
      expect([css(list).opacity, css(list).clipPath]).toEqual(['1', 'inset(0px)']);
      await userEvent.click(b);
      await expect.poll(() => closing).toBeDefined();
      expect(closing).toEqual(['false', false, true, ['clip-path', 'opacity'], true]);
      list.removeEventListener('transitionrun', look);
      await settled(list);
      await expect.poll(() => list.getAttribute('hidden')).toBe('until-found');
      expect(rect(list).height).toBe(0);
    });
  });

  test('find-in-page reaches a closed group: its list is hidden="until-found" (not inert, which find skips), and a match (beforematch) opens it', async () => {
    await render(<App />);
    const b = el('gproj'), list = el(b.getAttribute('aria-controls')!);
    await expect.poll(() => list.getAttribute('hidden')).toBe('until-found');
    expect([list.inert, rect(el('iweb')).height]).toEqual([false, 0]);
    list.dispatchEvent(new Event('beforematch'));
    await expect.poll(() => b.getAttribute('aria-expanded')).toBe('true');
    expect([list.hasAttribute('hidden'), rect(el('iweb')).height > 0]).toEqual([false, true]);
  });

  test('from the keyboard a group opens at once as it closes at once: Enter shows its items with no fold, and Enter again hides them (KW1)', async () => {
    await withMotion(async () => {
      const runs = (e: Element) => e.getAnimations().filter((x) => x instanceof CSSTransition).map((x) => (x).transitionProperty).sort();
      await render(<App />);
      const b = el('gproj'), list = el(b.getAttribute('aria-controls')!);
      b.focus();
      await userEvent.keyboard('{Enter}');
      expect([b.getAttribute('aria-expanded'), list.hidden, runs(list), css(list).opacity, css(list).clipPath]).toEqual(['true', false, [], '1', 'inset(0px)']);
      await userEvent.keyboard('{Enter}');
      expect([b.getAttribute('aria-expanded'), !!list.hidden]).toEqual(['false', true]);
    });
  });

  test('defaultOpen={false} keeps a group with the active page closed; the group is still text-colored', async () => {
    await render(<App />);
    expect([el('gteam').getAttribute('aria-expanded'), el('gteam').classList.contains('srp-sidebar__item--active')]).toEqual(['false', true]);
  });

  test('L8E108: the page moving to an item in a closed group opens the group, unless defaultOpen or open is set', async () => {
    let go: (p: string) => void = () => {};
    function Nav() {
      const [page, set] = React.useState('home'); go = set;
      return <Sidebar aria-label="Main">
        <I href="#home" label="Home" current={page === 'home'} />
        <I label="Team" id="l8e108a"><I href="#members" label="Members" current={page === 'members'} /></I>
        <I label="Billing" id="l8e108b" defaultOpen={false}><I href="#plans" label="Plans" current={page === 'plans'} /></I>
      </Sidebar>;
    }
    await render(<Nav />);
    const shown = () => ['l8e108a', 'l8e108b'].map((id) => el(id).getAttribute('aria-expanded'));
    expect(shown()).toEqual(['false', 'false']);
    React.act(() => go('members'));
    expect(shown()).toEqual(['true', 'false']);
    await userEvent.click(el('l8e108a'));   // closed by hand while its page is current: it stays closed
    expect(shown()).toEqual(['false', 'false']);
    React.act(() => go('plans'));            // defaultOpen={false}: left closed
    expect(shown()).toEqual(['false', 'false']);
    React.act(() => go('members'));          // back to Team's page: open again
    expect(shown()).toEqual(['true', 'false']);
  });

  test('as: renders a router link', async () => {
    await render(<App />);
    expect([el('irep').hasAttribute('data-router'), el('irep').getAttribute('href')]).toEqual([true, '#router/reports']);
  });

  test('keyboard: Tab moves through items and groups, with a focus ring', async () => {
    await render(<App />);
    el('ihome').focus();
    await userEvent.keyboard('{Tab}{Tab}');
    expect([document.activeElement!.id, css(document.activeElement).outlineStyle]).toEqual(['gproj', 'solid']);
  });

  test('items placed directly in the Sidebar get a list; aria-label names it', async () => {
    await render(<App />);
    const n = el('sloose');
    expect([n.getAttribute('aria-label'), n.querySelectorAll('ul > li').length, n.querySelector(':scope > div > ul') !== null]).toEqual(['Docs', 2, true]);
  });

  test('Sidebar tokens (--sidebar-width, --sidebar-item-text) override one sidebar', async () => {
    await render(<App />);
    const n = el('stok');
    await expect.poll(() => Math.round(rect(n).width)).toBe(200);
    expect(css(n.querySelector('a')).color).toBe('rgb(1, 2, 3)');
  });

  test('collapsed: a 64px rail of centered icons; labels, section titles and badges hidden on screen (still read); a dot on the icon of an item with a badge', async () => {
    await render(<App />, { wrapper: EnUS });
    React.act(() => setCollapsed(true));
    await expect.poll(() => Math.round(rect(el('sb')).width)).toBe(64);
    const a = el('ihome'), r = rect(a), i = rect(a.querySelector('[data-icon]')!);
    expect(rect(labelOf(a)).width).toBeLessThanOrEqual(1);
    expect(Math.abs(Math.round((i.left + i.right) / 2 - (r.left + r.right) / 2))).toBeLessThanOrEqual(1);
    const badge = badgeOf(el('iinbox')), dot = el('iinbox').querySelector(DOT)!, icon = rect(el('iinbox').querySelector('[data-icon]')!), d = rect(dot);
    expect([rect(badge).width <= 1, badge.textContent, dot.getAttribute('aria-hidden'), Math.round(d.width), el('ihome').querySelector(DOT)]).toEqual([true, '4', 'true', 8, null]);
    expect([Math.round(d.top - icon.top), Math.round(d.right - icon.right)]).toEqual([-2, 2]);   // on the icon's top end corner
    expect(rect(sectionTitle(el('sb'))).width).toBeLessThanOrEqual(1);
  });

  test('collapsed: a long header or footer stays in the rail and ends in an ellipsis, in both directions (GR51)', async () => {
    await render(<>{(['ltr', 'rtl'] as const).map((dir) => <div key={dir} dir={dir} style={{ display: 'flex', height: '300px', width: '390px' }}>
      <Sidebar id={'sb' + dir} collapsed header={<b id={'h' + dir}>Toko Serupa Nusantara</b>} footer={<span id={'f' + dir}>Ada Lovelace Wijaya</span>}><S><I href="#h" icon="home" label="Home" /></S></Sidebar>
      <div style={{ flex: 'auto' }}>Page</div>
    </div>)}</>);
    for (const dir of ['ltr', 'rtl']) {
      const n = el('sb' + dir), sb = rect(n);
      for (const box of [el('h' + dir).parentElement!, el('f' + dir).parentElement!]) {
        const b = rect(box);
        // The name is wider than the rail, and its box clips it there with an ellipsis instead of painting it over the page.
        expect([box.scrollWidth > box.clientWidth, pick(box, ['overflowX', 'textOverflow', 'whiteSpace']), b.left >= sb.left - 0.5 && b.right <= sb.right + 0.5]).toEqual([true, ['hidden', 'ellipsis', 'nowrap'], true]);
      }
    }
  });

  // EA1: the collapse animated width, so the page beside it laid out on every frame (225ms of layout in a 200ms
  // collapse next to 3,000 rows). Now the width changes once and only a clip-path and a translate move.
  test('collapsing and expanding with motion on: the width changes once, only clip-path and translate animate, the page lays out at most twice, and a reversal turns back', async () => {
    const still = document.getElementById('serupa-still') as HTMLStyleElement | null;
    if (still) still.disabled = true;
    const session = server.browser === 'chromium' ? (cdp() as unknown as { send: (m: string, p?: object) => Promise<{ metrics: Array<{ name: string; value: number }> }> }) : null;
    const layouts = async () => session ? (await session.send('Performance.getMetrics')).metrics.find((m) => m.name === 'LayoutCount')!.value : 0;
    try {
      await session?.send('Performance.enable');
      await render(<div style={{ display: 'flex' }}><App /><div id="page" style={{ flex: 'auto' }}>{Array.from({ length: 3000 }, (_, i) => <p key={i} style={{ margin: 0 }}>Row {i}</p>)}</div></div>);
      const n = el('sb'), page = el('page');
      for (const [to, w] of [[true, 64], [false, 256]] as const) {
        const before = await layouts();
        React.act(() => setCollapsed(to));
        const widths = new Set<number>(), props = new Set<string>();
        const t0 = performance.now();
        let frames = 0;
        while (n.dataset.slide !== undefined && performance.now() - t0 < 1000) {
          widths.add(Math.round(page.getBoundingClientRect().left));
          for (const a of n.getAnimations({ subtree: true })) if (a instanceof CSSTransition && (a.effect as KeyframeEffect).target === n) props.add(a.transitionProperty);
          frames++;
          await new Promise((r) => requestAnimationFrame(r));
        }
        // While it slides the page sits still: one position (expanding, the new one; collapsing, the old one).
        expect([widths.size, [...props].sort(), Math.round(rect(n).width), n.dataset.slide]).toEqual([1, ['clip-path', 'translate'], w, undefined]);
        // The class and clip changes at the start and end each lay out once; a width transition laid out on every frame
        // (at least frames + 2). Idle this is 3 to 6 over about 16 frames; on a loaded machine 7 or 8, from style
        // changes that land in separate frames, so the limit is 10 and holds only when there were frames enough to tell.
        if (session && frames >= 12) expect((await layouts()) - before, `${frames} frames`).toBeLessThanOrEqual(10);
      }
      React.act(() => setCollapsed(true));
      await new Promise((r) => setTimeout(r, 60));
      React.act(() => setCollapsed(false));
      await expect.poll(() => n.dataset.slide).toBeUndefined();
      expect([Math.round(rect(n).width), n.classList.contains('srp-sidebar--collapsed')]).toEqual([256, false]);
    } finally { if (still) still.disabled = false; await session?.send('Performance.disable'); }
  });

  test('collapsed: focus shows the label as a tooltip to the right, and the tooltip names the link', async () => {
    await render(<App />);
    React.act(() => setCollapsed(true));
    await expect.poll(() => Math.round(rect(el('sb')).width)).toBe(64);
    await tabTo(el('ihome'));   // keyboard focus: the tooltip shows on :focus-visible
    const tip = () => document.getElementById(el('ihome').getAttribute('aria-labelledby') || '');
    await expect.poll(() => tip()?.matches(':popover-open')).toBe(true);
    expect(tip()!.textContent).toBe('Home');
    expect(Math.round(rect(tip()!).left - rect(el('ihome')).right)).toBeGreaterThan(0);
  });

  test('collapsed: an element label gets the tooltip too, on a link and on a group button, and still names it (GM5)', async () => {
    await render(<Sidebar collapsed>
      <I href="#drafts" icon="draft" id="idraft" label={<span>Drafts <em>(new)</em></span>} />
      <I icon="folder" id="gfiles" label={<span>Files</span>}><I href="#a" label="A" /></I>
    </Sidebar>);
    for (const [id, name] of [['idraft', 'Drafts (new)'], ['gfiles', 'Files']]) {
      await tabTo(el(id!));
      const tip = () => document.getElementById(el(id!).getAttribute('aria-labelledby') || '');
      await expect.poll(() => tip()?.matches(':popover-open')).toBe(true);
      expect(tip()!.textContent).toBe(name);
    }
  });

  test('collapsed: an item with a badge is named by its label and described by the badge, so "4" is still read (CP1)', async () => {
    await render(<App />, { wrapper: EnUS });
    const text = (attr: string) => (el('iinbox').getAttribute(attr) || '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent).join(' ');
    expect(el('iinbox').hasAttribute('aria-describedby')).toBe(false);   // expanded, the badge is in the link's own text
    React.act(() => setCollapsed(true));
    await expect.poll(() => Math.round(rect(el('sb')).width)).toBe(64);
    expect([text('aria-labelledby'), text('aria-describedby')]).toEqual(['Inbox', '4']);
    expect(el('ihome').hasAttribute('aria-describedby')).toBe(false);
  });

  test('collapsing or expanding keeps focus in the item it was in: a nested link\'s group button in the rail, a link itself (GM3)', async () => {
    await render(<App />);
    await userEvent.click(el('gproj'));
    el('iweb').focus();
    React.act(() => setCollapsed(true));
    await expect.poll(() => Math.round(rect(el('sb')).width)).toBe(64);
    expect(document.activeElement).toBe(el('gproj'));
    React.act(() => setCollapsed(false));
    await expect.poll(() => Math.round(rect(el('sb')).width)).toBe(256);
    expect([document.activeElement, el('gproj').getAttribute('aria-expanded')]).toEqual([el('gproj'), 'true']);
    el('ihome').focus();
    React.act(() => setCollapsed(true));
    await expect.poll(() => Math.round(rect(el('sb')).width)).toBe(64);
    expect(document.activeElement).toBe(el('ihome'));
  });

  test('inside a shadow root, collapsing and expanding keep focus in the item it was in too (GR90)', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<App />, { container: inner });
      const root = host.shadowRoot!, id = (x: string) => root.getElementById(x) as HTMLElement;
      id('ihome').focus();
      React.act(() => setCollapsed(true));
      await expect.poll(() => root.activeElement).toBe(id('ihome'));
      React.act(() => setCollapsed(false));
      await expect.poll(() => root.activeElement).toBe(id('ihome'));
    } finally { host.remove(); }
  });

  test('collapsed: a group opens its items in a menu', async () => {
    await render(<App />);
    React.act(() => setCollapsed(true));
    await expect.poll(() => Math.round(rect(el('sb')).width)).toBe(64);
    await userEvent.click(listNamed('Workspace').querySelector('li:first-child button')!);
    const menu = () => [...document.querySelectorAll('[role="menu"]')].find((x) => x.matches(':popover-open'));
    await expect.poll(() => !!menu()).toBe(true);
    expect([...menu()!.querySelectorAll('[role="menuitem"]')].map((i) => [i.tagName, i.getAttribute('href'), i.textContent].join(':'))).toEqual(['A:#web:Website', 'A:#app:Mobile app']);
    await userEvent.keyboard('{Escape}');
  });

  test('collapsed: a group button also shows its label as a tooltip on focus, and still opens its menu', async () => {
    await render(<Sidebar id="stip" collapsed>
      <I icon="folder" label="Docs" id="gtip"><I href="#intro" label="Intro" /></I>
    </Sidebar>);
    await tabTo(el('gtip'));
    const tip = () => document.getElementById((el('gtip').getAttribute('aria-labelledby') || '').split(' ').pop() || '');
    await expect.poll(() => tip()?.matches(':popover-open')).toBe(true);
    expect([tip()!.textContent, el('gtip').getAttribute('aria-haspopup')]).toEqual(['Docs', 'menu']);
    await userEvent.click(el('gtip'));
    await expect.poll(() => [...document.querySelectorAll('[role="menu"]')].some((x) => x.matches(':popover-open'))).toBe(true);
    await userEvent.keyboard('{Escape}');
  });

  test('the ref reaches a group item\'s button, expanded and in the rail', async () => {
    const open = React.createRef<HTMLElement>(), railed = React.createRef<HTMLElement>();
    await render(<>
      <Sidebar collapsed={false}><I ref={open} icon="folder" label="Docs" id="gref1"><I href="#a" label="A" /></I></Sidebar>
      <Sidebar collapsed><I ref={railed} icon="folder" label="Docs" id="gref2"><I href="#b" label="B" /></I></Sidebar>
    </>);
    expect([open.current === el('gref1'), railed.current === el('gref2'), el('gref2').tagName]).toEqual([true, true, 'BUTTON']);
  });

  test('onClick on a group gets the button as currentTarget, which its type (HTMLElement) allows, then the group toggles', async () => {
    const seen: string[] = [];
    await render(<Sidebar><I icon="folder" label="Docs" id="gclick" onClick={(e) => seen.push(e.currentTarget.tagName)}><I href="#c" label="C" /></I></Sidebar>);
    await userEvent.click(el('gclick'));
    expect([seen, el('gclick').getAttribute('aria-expanded')]).toEqual([['BUTTON'], 'true']);
  });

  test('links go through the app\'s configure({ link }) component; as still wins for one item (BL1)', async () => {
    const Marked = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(function Marked(p, r) { return <a {...p} ref={r} data-marked="" />; });
    const was = config.link;
    configure({ link: Marked });
    try {
      await render(<Sidebar><I href="#m" label="Marked" id="lm" /><I as="a" href="#p" label="Plain" id="lp" /></Sidebar>);
      expect([el('lm').hasAttribute('data-marked'), el('lp').hasAttribute('data-marked')]).toEqual([true, false]);
    } finally { config.link = was; }
  });

  test('a group opens and shows active when a grandchild is the current page', async () => {
    await render(<Sidebar id="snest" collapsed={false}>
      <I icon="folder" label="Docs" id="gdocs">
        <I label="Guides" id="gguides"><I href="#g1" label="Getting started" current id="ig1" /></I>
        <I as={RouterLink} to="/api" label="API" />
      </I>
    </Sidebar>);
    // Expanded: Docs and Guides open, and both show as active, though only a grandchild is the current page.
    expect([el('gdocs').getAttribute('aria-expanded'), el('gguides').getAttribute('aria-expanded'), el('gdocs').classList.contains('srp-sidebar__item--active'), el('ig1').getAttribute('aria-current')]).toEqual(['true', 'true', true, 'page']);
  });

  test('collapsed rail menu: router links stay router links, and the current page is marked', async () => {
    await render(<Sidebar id="srail" collapsed>
      <I icon="folder" label="Docs" id="grail">
        <I href="#intro" label="Intro" current />
        <I as={RouterLink} to="/api" label="API" target="_self" />
      </I>
    </Sidebar>);
    await userEvent.click(el('grail'));
    const menu = () => [...document.querySelectorAll('[role="menu"]')].find((x) => x.matches(':popover-open'));
    await expect.poll(() => !!menu()).toBe(true);
    const items = [...menu()!.querySelectorAll('[role="menuitem"]')];
    expect(items.map((i) => [i.tagName, i.getAttribute('href'), i.getAttribute('aria-current'), i.hasAttribute('data-router'), i.getAttribute('target')].join(':'))).toEqual(['A:#intro:page:false:', 'A:#router/api::true:_self']);
    await userEvent.keyboard('{Escape}');
  });

  test('collapsed rail menu: a nested group is a submenu, so its items can still be reached (L8E68)', async () => {
    await render(<Sidebar id="srailn" collapsed>
      <I icon="folder" label="Docs" id="grailn">
        <I label="Guides" icon="book" id="grailg"><I href="#g1" label="Getting started" current id="ig1n" /></I>
        <I href="#api" label="API" />
      </I>
    </Sidebar>);
    await userEvent.click(el('grailn'));
    const menus = () => [...document.querySelectorAll('[role="menu"]')].filter((x) => x.matches(':popover-open'));
    await expect.poll(() => menus().length).toBe(1);
    const guides = [...menus()[0]!.querySelectorAll('[role="menuitem"]')].find((i) => i.textContent === 'Guides') as HTMLElement;
    expect([guides.getAttribute('aria-haspopup'), guides.getAttribute('aria-current')]).toEqual(['menu', 'page']);
    guides.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => menus().length).toBe(2);
    const sub = [...menus()[1]!.querySelectorAll('[role="menuitem"]')];
    expect(sub.map((i) => [i.tagName, i.getAttribute('href'), i.getAttribute('aria-current'), i.textContent].join(':'))).toEqual(['A:#g1:page:Getting started']);
    await userEvent.keyboard('{Escape}{Escape}');
  });

  test('contrast: items, the current page and hovered items, and section titles keep 4.5:1 in every theme', async () => {
    await render(<App />);
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(el('sb')).backgroundColor, cur = css(el('ihome'));
      const pairs: Array<[string, string, string]> = [['item', css(el('iinbox')).color, bg], ['current page and hovered items', cur.color, cur.backgroundColor], ['section title', css(sectionTitle(el('sb'))).color, bg]];
      for (const [name, fg, on] of pairs) { const r = contrast(fg, on); n++; if (r < 4.5) low.push(`${th} ${name}: ${r.toFixed(2)}`); }
    }
    still.remove();
    expect([low, n]).toEqual([[], 18]);
  });

  test('contrast: the collapsed rail\'s badge dot keeps 3:1 on the sidebar and on the current page\'s highlight in every theme', async () => {
    await render(<App />);
    React.act(() => setCollapsed(true));
    await expect.poll(() => el('iinbox').querySelector(DOT)).not.toBeNull();
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const dot = css(el('iinbox').querySelector(DOT)).backgroundColor;
      for (const [name, on] of [['sidebar', css(el('sb')).backgroundColor], ['the current page', color('var(--sidebar-item-bg-active, var(--accent-subtle))')]]) {
        const r = contrast(dot, on!); n++; if (r < 3) low.push(`${th} on ${name}: ${r.toFixed(2)}`);
      }
    }
    expect([low, n]).toEqual([[], 12]);
  });

  test('focus ring on the current page keeps 3:1 against both sides in every theme: a surface gap inside it, not the highlight fill', async () => {
    await render(<App />);
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    await tabTo(el('ihome'));
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const s = css(el('ihome')), gap = /rgba?\([^)]*\)/.exec(s.boxShadow)?.[0] ?? s.backgroundColor;
      for (const [name, on] of [['outside', css(el('sb')).backgroundColor], ['inside', gap]]) { const r = contrast(s.outlineColor, on!); n++; if (r < 3) low.push(`${th} ${name}: ${r.toFixed(2)}`); }
    }
    document.documentElement.removeAttribute('data-theme');
    still.remove();
    expect([low, n]).toEqual([[], 12]);
  });

  test('in every theme the hover fill shows: a step off the surface, on the page and on a raised surface (GR415)', () => {
    const same: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const c = (v: string) => color(`var(--${v})`);
      if (c('bg') === c('bg-hover')) same.push(`${th}: bg and bg-hover are both ${c('bg')}`);
      if (c('bg-raised') === c('bg-raised-hover')) same.push(`${th}: surface-raised and surface-raised-hover are both ${c('bg-raised')}`);
    }
    document.documentElement.removeAttribute('data-theme');
    expect(same).toEqual([]);
  });

  test('pressed: an item held down fills with pressed, one step past hover', async () => {
    await render(<App />);
    const i = el('iinbox');
    await press(i, () => expect.poll(() => css(i).backgroundColor).toBe(color('var(--fill)')));
    await away();
  });

  test('nested items inside a Fragment count: a group with the current page inside opens on its own', async () => {
    await render(<Sidebar id="sfrag"><I href="/" icon="home" label="Home" /><I label="Teams" icon="group"><><I href="/t1" label="One" /><I href="/t2" label="Two" current /></></I></Sidebar>);
    const group = [...el('sfrag').querySelectorAll<HTMLElement>('[aria-expanded]')].find((b) => b.textContent.includes('Teams'))!;
    expect(group.getAttribute('aria-expanded')).toBe('true');
  });
  test('open with onOpenChange: the app controls a group; the button asks with reason trigger and the group follows only the prop (DO1)', async () => {
    const calls: Array<[boolean, string]> = [];
    function Ctl() {
      const [open, setOpen] = React.useState(false);
      return <Sidebar id="sctl"><I label="Teams" icon="group" id="gctl" open={open} onOpenChange={(o, d) => { calls.push([o, d.reason]); setOpen(o); }}><I href="/t1" label="One" current /></I>
        <I label="Fixed" icon="lock" id="gfix" open onOpenChange={(o, d) => calls.push([o, d.reason])}><I href="/t2" label="Two" /></I></Sidebar>;
    }
    await render(<Ctl />);
    // The active child doesn't open a controlled group.
    expect(el('gctl').getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(el('gctl'));
    expect([el('gctl').getAttribute('aria-expanded'), (el('gctl').nextElementSibling as HTMLElement).hidden]).toEqual(['true', false]);
    await userEvent.click(el('gfix'));
    expect(el('gfix').getAttribute('aria-expanded')).toBe('true');
    expect(calls).toEqual([[true, 'trigger'], [false, 'trigger']]);
  });
  test('a label cut later, by a font that loads or changes, shows in full then; in a Tooltip, which shows the cut label itself, it adds none', async () => {
    const long = 'Benachrichtigungseinstellungen und Datenschutz';
    await render(<div style={{ height: 600 }}><Sidebar aria-label="Late">
      <S><I id="late" href="#a" icon="settings" label="Notifications" />
        <Tooltip content="Opens in a new tab"><I id="tipped" href="#b" icon="mail" label={long} /></Tooltip></S>
    </Sidebar></div>);
    await settled();
    const label = (id: string) => [...el(id).querySelectorAll('span')].find((n) => n.textContent === (id === 'late' ? 'Notifications' : long))!;
    expect([label('late').hasAttribute('data-truncated'), el('tipped').querySelector('[data-component="truncated-text"]')]).toEqual([false, null]);
    // A wider font in the same box: the label's size doesn't change, so only the font event says so.
    label('late').style.letterSpacing = '12px';
    document.fonts.dispatchEvent(new Event('loadingdone'));
    await expect.poll(() => label('late').hasAttribute('data-truncated')).toBe(true);
  });
  test('a label cut with an ellipsis shows in full on the item\'s keyboard focus too, not only as a hover title; a short one, a title of its own and the rail have none', async () => {
    const long = 'Benachrichtigungseinstellungen und Datenschutz';
    const tip = () => document.querySelector<HTMLElement>('[data-component="tooltip"][data-state="open"]');
    const { rerender } = await render(<div style={{ height: 600 }}><button id="before">Before</button><Sidebar aria-label="Cut">
      <S><I id="long" href="#a" icon="settings" label={long} /><I id="short" href="#b" icon="home" label="Home" /><I id="own" href="#c" icon="mail" label={long} title="Mine" />
        <I id="grp" icon="folder" label={long}><I href="#d" label="Child" /></I></S>
    </Sidebar></div>);
    await settled();
    const cut = (id: string) => !!el(id).querySelector('[data-truncated]');
    expect([cut('long'), cut('short'), cut('own'), cut('grp')]).toEqual([true, false, false, true]);
    // The item is the one tab stop: the label adds none of its own, and the item's name is still the whole label.
    expect([el('long').querySelector('[tabindex]'), el('long').getAttribute('title')]).toEqual([null, null]);
    el('before').focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(el('long'));
    await expect.poll(() => tip()?.textContent).toBe(long);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect.poll(() => tip()).toBeNull();
    await rerender(<div style={{ height: 600 }}><Sidebar aria-label="Cut" collapsed>
      <S><I id="long" href="#a" icon="settings" label={long} /></S>
    </Sidebar></div>);
    await settled();
    expect([cut('long'), el('long').getAttribute('title')]).toEqual([false, null]);
  });
});

describe('Sidebar group whose onClick prevents the default (Audit 5)', () => {
  test('stays as it was, as a link item does', async () => {
    await render(<Sidebar aria-label="Main"><S><I id="pg" label="Projects" icon="folder" onClick={(e) => e.preventDefault()}><I label="Web" href="#web" /></I></S></Sidebar>);
    await userEvent.click(el('pg'));
    expect(el('pg').getAttribute('aria-expanded')).toBe('false');
  });

  test('forced colors: keyboard focus on the current item shows in another color than its current outline', async () => {
    await render(<Sidebar aria-label="App"><S><I href="#fc-home" icon="home" label="Home" current id="fc-home" /><I href="#fc-b" icon="search" label="Search" /></S></Sidebar>);
    await forcedColors(async (on) => {
      if (!on) return;
      const el = document.querySelector<HTMLElement>('#fc-home')!;
      const ring = () => getComputedStyle(el).outlineColor;
      const idle = ring();
      // Tab to it: Firefox doesn't count el.focus() as keyboard focus, even after a key.
      await tabTo(el);
      expect(el.matches(':focus-visible')).toBe(true);
      // Not only moved: drawn in another color, so focus on it can be told from the item's own outline.
      expect(ring()).not.toBe(idle);
    });
  });
});

describe('Sidebar: quick presses', () => {
  test('two clicks on a group before it renders open and close it again', async () => {
    const calls: boolean[] = [];
    await render(<Sidebar id="sdbl"><I label="Teams" icon="group" id="gdbl" onOpenChange={(o) => calls.push(o)}><I href="/t1" label="One" /></I></Sidebar>);
    const b = el('gdbl');
    b.click();
    b.click();
    expect(calls).toEqual([true, false]);
    await expect.poll(() => b.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('Sidebar: Gemini, 25 December', () => {
  test('BUG-008: an item\'s badge in a group shows in the rail\'s menu too', async () => {
    await render(<EnUS><Sidebar id="g1" collapsed><I icon="folder" label="Mail" id="g1-g"><I href="#inbox" label="Inbox" badge={4} /><I href="#sent" label="Sent" /></I></Sidebar></EnUS>);
    await userEvent.click(el('g1-g'));
    const menu = () => document.querySelector('[role="menu"]:popover-open');
    await expect.poll(() => !!menu()).toBe(true);
    const items = [...menu()!.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent);
    expect(items).toEqual(['Inbox 4', 'Sent']);
    await userEvent.keyboard('{Escape}');
  });
  test('BUG-009: an item in the rail keeps the aria-label it is given', async () => {
    await render(<EnUS><Sidebar id="g4" collapsed><I href="#inbox" icon="inbox" label="Inbox" aria-label="Inbox, 4 unread" id="g4-i" /><I href="#sent" icon="send" label="Sent" id="g4-s" /></Sidebar></EnUS>);
    const name = (id: string) => { const by = el(id).getAttribute('aria-labelledby'); return by ? document.getElementById(by)?.textContent : el(id).getAttribute('aria-label'); };
    expect([name('g4-i'), name('g4-s')]).toEqual(['Inbox, 4 unread', 'Sent']);
  });
  test('BUG-019: a badge of "" or false draws no dot and no empty badge, and 0 still shows', async () => {
    await render(<EnUS>
      <Sidebar id="g2" collapsed><I href="#a" icon="inbox" label="A" badge="" id="g2-a" /><I href="#z" icon="inbox" label="Z" id="g2-z" /></Sidebar>
      <Sidebar id="g3"><I href="#b" icon="inbox" label="B" badge={false} id="g3-b" /><I href="#c" icon="inbox" label="C" badge={0} id="g3-c" /><I href="#d" icon="inbox" label="D" id="g3-d" /></Sidebar>
    </EnUS>);
    const count = (id: string) => el(id).querySelectorAll('*').length;
    expect([el('g2-a').querySelector(DOT), el('g2-a').getAttribute('aria-describedby'), count('g2-a')]).toEqual([null, null, count('g2-z')]);
    expect([count('g3-b'), el('g3-c').textContent]).toEqual([count('g3-d'), 'C0']);
  });
});

describe('Sidebar list: Gemini, 25 December (the kind of Breadcrumb AUD-003)', () => {
  test('its list keeps role="list", as its markers are off (Safari drops a list\'s role then)', async () => {
    await render(<Sidebar id="g-l"><I href="#a" label="A" /><I label="Group" defaultOpen><I href="#b" label="B" /></I></Sidebar>);
    const l = document.querySelector('#g-l ul')!;
    expect([getComputedStyle(l).listStyleType, l.getAttribute('role')]).toEqual(['none', 'list']);
  });

  test('collapsed: a group in the rail still calls its onClick, and onOpenChange as its menu opens', async () => {
    const calls: string[] = [];
    await render(
      <Sidebar collapsed aria-label="Main">
        <I label="Reports" icon="bar_chart" onClick={() => calls.push('click')} onOpenChange={(o) => calls.push(`open ${o}`)}>
          <I label="Daily" href="#daily" />
        </I>
      </Sidebar>,
    );
    (document.querySelector('nav button') as HTMLElement).click();
    await expect.poll(() => calls).toEqual(['click', 'open true']);
  });
});
