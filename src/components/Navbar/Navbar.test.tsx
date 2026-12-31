import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { commands, page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, forcedColors, keepMotion, press, safeArea, withMotion, withMoreContrast, fillOf, tinted } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { Menu, MenuItem } from '../Menu/Menu';
import { Navbar, NavbarLink, NavbarMenu, NavbarMenuGroup, NavbarMenuLink } from './Navbar';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const q = (sel: string) => document.querySelector(sel) as HTMLElement;
const vis = (sel: string) => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; };
const toggle = () => q('#nav .srp-navbar__toggle') as HTMLButtonElement;
const RouterLink = React.forwardRef<HTMLAnchorElement, { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>>(function RouterLink({ to, ...p }, ref) {
  return <a {...p} ref={ref} href={'#router' + to} data-router="" />;
});
const resize = async (w: number) => { await page.viewport(w, 700); await expect.poll(() => window.innerWidth).toBe(w); };
const away = () => userEvent.hover(document.body, { position: { x: 5, y: 600 } });

// The bar spans the page: no body padding, a 1100px wide screen.
beforeEach(async () => { document.body.style.padding = '0'; document.body.style.margin = '0'; await resize(1100); });
afterEach(async () => {
  document.body.style.padding = '16px'; document.body.style.margin = '';
  window.scrollTo(0, 0);
  history.replaceState(null, '', location.pathname + location.search);
  await page.viewport(900, 700);
});

function Main({ r, lr }: { r?: React.Ref<HTMLElement>; lr?: React.Ref<HTMLAnchorElement> }) {
  return <Navbar id="nav" ref={r} className="extra" data-x="y" brand={<a href="#home" id="brand">Serupa</a>} actions={<Button size="sm" id="act">Sign in</Button>}>
    <NavbarLink href="#dash" current ref={lr}>Dashboard</NavbarLink>
    <NavbarLink href="#projects" id="lp">Projects</NavbarLink>
    <NavbarLink as={RouterLink} to="/team" id="lr">Team</NavbarLink>
  </Navbar>;
}

describe('Navbar', () => {
  test('on a phone the menu button stands 8px after the last action', async () => {
    await page.viewport(390, 640);
    await render(<Main />);
    await expect.poll(() => vis('#nav [aria-expanded]')).toBe(true);
    expect(Math.round(page.getByRole('button', { name: 'Menu' }).element().getBoundingClientRect().left - el('act').getBoundingClientRect().right)).toBe(8);
  });

  test('a brand passed as text that the actions cut short shows whole on hover', async () => {
    await page.viewport(360, 640);
    await render(<Navbar aria-label="Main" brand="Acme Corporation International Holdings" actions={<Button size="sm">Sign in to your account</Button>} />);
    const t = document.querySelector<HTMLElement>('[data-component="navbar"] [data-component="truncated-text"]')!;
    await expect.poll(() => t.hasAttribute('data-truncated')).toBe(true);
    await userEvent.hover(t);
    await expect.poll(() => document.querySelector<HTMLElement>('[data-component="tooltip"][data-state="open"]')?.textContent).toBe('Acme Corporation International Holdings');
  });

  test('NavbarLink: as is typed (G10), with the props and ref of the element it names, an <a>\'s by default', async () => {
    const a = React.createRef<HTMLAnchorElement>(), r = React.createRef<HTMLAnchorElement>(), b = React.createRef<HTMLButtonElement>(), wrong = React.createRef<HTMLAnchorElement>();
    await render(<Navbar id="nav-t">
      <NavbarLink id="nt-a" href="#a" ref={a}>A</NavbarLink>
      <NavbarLink id="nt-r" as={RouterLink} to="/r" ref={r} current>Router</NavbarLink>
      <NavbarLink id="nt-b" as="button" type="button" ref={b}>Button</NavbarLink>
      {/* @ts-expect-error RouterLink needs to */}
      <NavbarLink id="nt-x" as={RouterLink}>No to</NavbarLink>
      {/* @ts-expect-error an <a> has no to */}
      <NavbarLink id="nt-y" href="#y" to="/y">Stray to</NavbarLink>
      {/* @ts-expect-error a <button>'s ref isn't an anchor's */}
      <NavbarLink id="nt-z" as="button" ref={wrong}>Ref</NavbarLink>
    </Navbar>);
    const is = (n: Element | null, id: string) => n === el(id);
    expect([is(a.current, 'nt-a'), is(r.current, 'nt-r'), is(b.current, 'nt-b'), el('nt-r').getAttribute('aria-current'), el('nt-b').tagName])
      .toEqual([true, true, true, 'page', 'BUTTON']);
  });

  test('a <header> with a <nav aria-label="Main"> list; 64px tall plus a 1px line; refs and props reach it', async () => {
    const r = React.createRef<HTMLElement>(), lr = React.createRef<HTMLAnchorElement>();
    await render(<Main r={r} lr={lr} />);
    const n = el('nav'), nav = n.querySelector('nav')!;
    expect([n.tagName, n.className, n.dataset.component, r.current === n, n.dataset.x, n.getBoundingClientRect().height, css(n).borderBottomWidth, nav.getAttribute('aria-label'), nav.querySelectorAll('li').length, lr.current?.tagName])
      .toEqual(['HEADER', 'srp-navbar extra', 'navbar', true, 'y', 65, '1px', 'Main', 3, 'A']);
  });

  test('wide screens: brand, links, then actions on the right, in a Container xl (1280px max, padded); no menu button', async () => {
    await render(<Main />);
    const [b, n, a] = ['#brand', '#nav nav', '#act'].map((s) => Math.round(q(s).getBoundingClientRect().left));
    expect(b! < n! && n! < a! && a! > 900).toBe(true);
    const inner = q('#nav .srp-navbar__inner');
    expect([Math.round(inner.getBoundingClientRect().width), css(inner).paddingLeft]).toEqual([1100, '32px']);
    expect(vis('#nav .srp-navbar__toggle')).toBe(false);
  });

  test('links: muted text-sm font-medium; hover and the current page (aria-current="page") are shaded and text-colored; no bar along the bottom of the current page (2px with more contrast), and its tint gets stronger under the pointer', async () => {
    await render(<Main />);
    const cur = q('#nav [aria-current]');
    expect([cur.textContent, cur.getAttribute('aria-current')]).toEqual(['Dashboard', 'page']);
    const ls = css(el('lp')), rest = { color: ls.color, fontSize: ls.fontSize, fontWeight: ls.fontWeight, bg: ls.backgroundColor };
    const active = { color: css(cur).color, bg: css(cur).backgroundColor };
    expect([rest.fontSize, rest.fontWeight, rest.bg]).toEqual(['14px', '500', 'rgba(0, 0, 0, 0)']);
    // The current page is marked as BottomNav's current item is: the accent tint behind it, its text in fg-accent.
    expect([active.bg, active.color]).toEqual([color('var(--accent-subtle)'), color('var(--fg-accent)')]);
    expect([css(el('lp')).boxShadow, css(cur).boxShadow]).toEqual(['none', expect.stringMatching(/\) 0px 0px 0px 0px inset$/)]);
    await withMoreContrast(() => expect([css(el('lp')).boxShadow, css(cur).boxShadow]).toEqual(['none', expect.stringMatching(/\) 0px -2px 0px 0px inset$/)]));
    await userEvent.hover(el('lp'));
    // Under the pointer a link takes the text color and the hover fill; only the current page draws the bar, with
    // more contrast.
    await expect.poll(() => [css(el('lp')).backgroundColor, css(el('lp')).color, css(el('lp')).boxShadow]).toEqual([color('var(--fill-secondary)'), color('var(--fg)'), 'none']);
    // The current page under the pointer keeps its own look, as BottomNav's current item does: the accent tint and
    // fg-accent text, with no hover layer and no switch to the hover text color.
    await userEvent.hover(cur);
    await expect.poll(() => [fillOf(cur), css(cur).color]).toEqual([tinted(2), active.color]);
    await away();
  });

  test('forced colors: the current page keeps a 2px CanvasText outline, since the shading is dropped; other links have none', async () => {
    await render(<Main />);
    const cur = q('#nav [aria-current]');
    const r = await forcedColors(async (active) => (active ? [css(cur).outlineStyle, css(cur).outlineWidth, css(el('lp')).outlineStyle] : null));
    if (r) expect(r).toEqual(['solid', '2px', 'none']);
  });

  test('as: a router link with the link styles', async () => {
    await render(<Main />);
    const a = el('lr');
    expect([a.hasAttribute('data-router'), a.getAttribute('href'), a.className]).toEqual([true, '#router/team', 'srp-navbar__link']);
  });

  test('keyboard: Tab goes brand, links, actions; links show a focus ring', async () => {
    await render(<Main />);
    el('brand').focus();
    await userEvent.keyboard('{Tab}{Tab}');
    expect([document.activeElement?.id, css(document.activeElement).outlineStyle]).toEqual(['lp', 'solid']);
  });

  test('a Navbar with no links has no nav and no menu button; an unknown size falls back to xl', async () => {
    await render(<Navbar id="nbare" brand="Only a brand" size={'huge' as never} />);
    const n = el('nbare');
    expect([n.querySelector('nav'), n.querySelector('button[aria-controls]'), n.firstElementChild!.className])
      .toEqual([null, null, 'srp-navbar__inner srp-container srp-container--padded srp-container--xl']);
  });

  test('sticky: stays at the top (z-40) while the page scrolls; aria-label names the nav; size lg', async () => {
    await render(<div>
      <Main />
      <Navbar id="nsticky" sticky size="lg" aria-label="Docs" menuLabel="Open the menu" brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <div style={{ height: '2000px' }} />
    </div>);
    window.scrollTo(0, 600);
    await expect.poll(() => window.scrollY).toBe(600);
    const n = el('nsticky');
    expect([Math.round(n.getBoundingClientRect().top), css(n).zIndex, n.querySelector('nav')!.getAttribute('aria-label'), css(n.firstElementChild).maxWidth]) // lg: 1024px of content plus 32px padding each side
      .toEqual([0, '40', 'Docs', '1088px']);
  });

  test('sticky: a field focused inside a shadow root stays in view, out from under the bar (GR95)', async () => {
    await render(<div>
      <Navbar id="nshadow" sticky brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <div id="shost" />
    </div>);
    const host = el('shost'), root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<div style="height: 2400px"></div><input id="sf" aria-label="Name"><div style="height: 600px"></div>';
    window.scrollTo(0, 0);
    const f = root.getElementById('sf') as HTMLInputElement;
    f.focus();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise((r) => setTimeout(r, 100));
    const bar = el('nshadow').getBoundingClientRect(), r = f.getBoundingClientRect();
    expect([r.top >= Math.round(bar.bottom) - 1, r.bottom <= window.innerHeight]).toEqual([true, true]);
  });

  test('sticky: focus that asks for no scroll (preventScroll) leaves the page where it is, so a smooth scroll to it glides', async () => {
    await render(<div>
      <Navbar id="nquiet" sticky brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <div style={{ height: '2400px' }} />
      <h2 id="nquiet-h" tabIndex={-1}>Far down</h2>
      <div style={{ height: '2400px' }} />
    </div>);
    window.scrollTo(0, 0);
    await expect.poll(() => window.scrollY).toBe(0);
    const frames = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await new Promise((r) => setTimeout(r, 100)); };
    // Below the window: the page stays at the top.
    el('nquiet-h').focus({ preventScroll: true });
    await frames();
    expect([document.activeElement?.id, window.scrollY]).toEqual(['nquiet-h', 0]);
    // Above it too.
    (document.activeElement as HTMLElement).blur();
    window.scrollTo(0, 3400);
    await expect.poll(() => window.scrollY).toBe(3400);
    el('nquiet-h').focus({ preventScroll: true });
    await frames();
    expect([document.activeElement?.id, window.scrollY]).toEqual(['nquiet-h', 3400]);
  });

  test('sticky: no shadow at the top of the page; scrolled under, the bar lifts with the shadow-scrolled token, tied to the scroll (149)', async () => withMotion(async () => {
    await render(<div>
      <Navbar id="nlift" sticky brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <div style={{ height: '2000px' }} />
    </div>);
    const n = el('nlift'), shadow = () => css(n).boxShadow, lifts = CSS.supports('animation-timeline: scroll()');
    // At the start of the range the shadow is there at zero strength: fully transparent, nothing drawn.
    const shows = () => shadow() !== 'none' && !/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)*$/.test(shadow());
    window.scrollTo(0, 0);
    await expect.poll(() => window.scrollY).toBe(0);
    expect(shows()).toBe(false);
    // Without scroll-driven animations (Firefox), the line under the bar alone: no shadow however far it scrolls.
    if (!lifts) {
      window.scrollTo(0, 600);
      await expect.poll(() => window.scrollY).toBe(600);
      expect(shows()).toBe(false);
      return;
    }
    // Half a bar height down (64px bar), half the shadow: it follows the scroll.
    window.scrollTo(0, 32);
    await expect.poll(() => window.scrollY).toBe(32);
    await expect.poll(shows).toBe(true);
    const half = shadow();
    // Past the first bar height, the whole token, not a share of it.
    const probe = document.createElement('div'); probe.style.boxShadow = 'var(--shadow-md)'; document.body.append(probe);
    const full = css(probe).boxShadow;
    probe.remove();
    expect(half).not.toBe(full);
    window.scrollTo(0, 600);
    await expect.poll(() => window.scrollY).toBe(600);
    await expect.poll(shadow).toBe(full);
    // A bar that isn't sticky never lifts.
    n.classList.remove('srp-navbar--sticky');
    expect(shows()).toBe(false);
  }));

  test('condense: scrolled under, a sticky bar goes up with the page to 48px and stays, its content centered in what shows; a press on the strip it left reaches the page', async () => withMotion(async () => {
    await render(<div>
      <Navbar id="ncond" sticky condense brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <button type="button" id="under" style={{ display: 'block', width: '100%', height: '2000px' }}>Page</button>
    </div>);
    const n = el('ncond'), brand = () => [...n.querySelectorAll('span')].find((x) => x.textContent === 'Docs')!.getBoundingClientRect();
    const shown = () => { const r = n.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; };
    window.scrollTo(0, 0);
    await expect.poll(() => window.scrollY).toBe(0);
    expect(shown()).toEqual([0, 65]);
    if (!CSS.supports('animation-timeline: scroll()')) return;
    // 8px down, the lower edge has gone up 8px with the page; past 16px it stays at 48px (and its 1px line).
    window.scrollTo(0, 8);
    await expect.poll(() => window.scrollY).toBe(8);
    await expect.poll(shown).toEqual([-8, 57]);
    window.scrollTo(0, 600);
    await expect.poll(() => window.scrollY).toBe(600);
    await expect.poll(shown).toEqual([-16, 49]);
    const b = brand();
    expect(Math.round(b.top + b.height / 2)).toBe(24);
    // The 16px strip under the condensed bar is the page's: a press there lands on it, not on the bar.
    // All of it, to its top: the content, moved down to the middle of what shows, doesn't take the strip's top 8px.
    expect([50, 53, 56, 63].map((y) => document.elementFromPoint(200, y)?.id)).toEqual(['under', 'under', 'under', 'under']);
    expect(n.contains(document.elementFromPoint(200, 40))).toBe(true);
  }));

  test('condense needs sticky: a bar that isn\'t sticky keeps its height and doesn\'t move', async () => {
    await render(<div>
      <Navbar id="nflat" condense brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <div style={{ height: '2000px' }} />
    </div>);
    window.scrollTo(0, 600);
    await expect.poll(() => window.scrollY).toBe(600);
    expect([css(el('nflat')).translate, Math.round(el('nflat').getBoundingClientRect().height)]).toEqual(['none', 65]);
  });

  test('sticky, dark themes: scrolled under, the bar also turns the raised surface, where a shadow barely shows; light themes stay white (GR64)', async () => withMotion(async () => {
    await render(<div>
      <Navbar id="ndark" sticky brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <div style={{ height: '2000px' }} />
    </div>);
    const n = el('ndark'), paint = (v: string) => { const d = document.createElement('div'); d.style.background = `var(--${v})`; document.body.append(d); const c = css(d).backgroundColor; d.remove(); return c; };
    try {
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        window.scrollTo(0, 0);
        await expect.poll(() => css(n).backgroundColor, { message: th }).toBe(paint('bg-raised'));
        window.scrollTo(0, 600);
        // Scrolled, the bar keeps its surface and lifts by its shadow alone.
        await expect.poll(() => css(n).backgroundColor, { message: th }).toBe(paint('bg-raised'));
      }
    } finally { window.scrollTo(0, 0); }
  }));

  test('sticky: Tab to a field above the screen scrolls it into view below the bar, not under it (WCAG 2.4.11); the page padding follows the bar and goes away with it', async () => {
    const r = await render(<div>
      <Navbar id="nfocus" sticky brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar>
      <div style={{ height: '900px' }} />
      <input id="above" aria-label="Above" />
      <div style={{ height: '2000px' }} />
    </div>);
    const field = el('above'), bar = el('nfocus');
    expect(getComputedStyle(document.documentElement).scrollPaddingTop).toBe(Math.round(bar.getBoundingClientRect().height) + 'px');
    // Scroll so the field sits just under the top edge, behind the bar, then focus it.
    window.scrollTo(0, field.offsetTop - 20);
    await expect.poll(() => Math.round(field.getBoundingClientRect().top)).toBe(20);
    field.focus();
    await expect.poll(() => field.getBoundingClientRect().top).toBeGreaterThanOrEqual(bar.getBoundingClientRect().bottom - 1);
    await r.rerender(<div><Navbar id="nfocus" brand="Docs" /></div>);
    expect(getComputedStyle(document.documentElement).scrollPaddingTop).toBe('auto');
    expect(document.documentElement.style.getPropertyValue('--srp-navbar-offset')).toBe('');
  });

  test('tokens (--navbar-height, --navbar-link-text) override one navbar', async () => {
    await render(<Navbar id="ntok" style={{ '--navbar-height': '48px', '--navbar-link-text': 'rgb(1, 2, 3)' } as React.CSSProperties}><NavbarLink href="#t">T</NavbarLink></Navbar>);
    expect([q('#ntok .srp-navbar__inner').getBoundingClientRect().height, css(q('#ntok .srp-navbar__link')).color]).toEqual([48, 'rgb(1, 2, 3)']);
  });

  test('below 768px: the links hide behind a menu button (aria-expanded, aria-controls), at the right; menuLabel names the button', async () => {
    await render(<><Main /><Navbar id="nsticky" menuLabel="Open the menu" brand="Docs"><NavbarLink href="#a">A</NavbarLink></Navbar></>);
    await resize(500);
    const b = toggle();
    expect(vis('#nav nav')).toBe(false);
    expect([b.getAttribute('aria-label'), b.getAttribute('aria-expanded'), b.getAttribute('aria-controls') === q('#nav nav').id, b.querySelector<HTMLElement>('[data-icon]')?.dataset.icon, Math.round(b.getBoundingClientRect().right)])
      .toEqual(['Menu', 'false', true, 'menu', 484]);
    expect(q('#nsticky .srp-navbar__toggle').getAttribute('aria-label')).toBe('Open the menu');
  });

  test('small screens with wide actions: the brand shrinks and ends in an ellipsis, so the menu button stays on screen and nothing scrolls sideways (GH1)', async () => {
    await render(<Navbar id="nav" brand={<a href="#home" id="brand">Serupa Analytics</a>} actions={<><Button size="sm">Sign in</Button><Button size="sm">Start free trial</Button></>}>
      <NavbarLink href="#dash">Dashboard</NavbarLink>
    </Navbar>);
    for (const w of [390, 320]) {
      await resize(w);
      const b = el('brand');
      expect([w, Math.round(toggle().getBoundingClientRect().right) <= w, document.documentElement.scrollWidth <= w, b.scrollWidth > b.clientWidth, css(b).textOverflow]).toEqual([w, true, true, true, 'ellipsis']);
    }
    await resize(1100);
    expect(el('brand').scrollWidth > el('brand').clientWidth).toBe(false);
  });

  test('small screens with actions wider than the screen: they scroll within the bar, so the menu button stays on screen and the page never scrolls sideways', async () => {
    // Two button groups (a language and a theme switch) are wider than 320px on their own, so the brand giving way
    // isn't enough: the menu button was pushed past the edge and the page scrolled.
    await render(<Navbar id="nav" brand={<a href="#home">Serupa</a>} actions={<>
      <Button size="sm" variant="outline">English</Button><Button size="sm" variant="outline">Bahasa Indonesia</Button>
      <Button size="sm" variant="outline">Auto</Button><Button size="sm" variant="outline">Light</Button><Button size="sm" variant="outline" id="last">Dark</Button>
    </>}>
      <NavbarLink href="#dash">Dashboard</NavbarLink>
    </Navbar>);
    for (const w of [390, 320]) {
      await resize(w);
      const acts = q('#nav .srp-navbar__actions');
      expect([w, Math.round(toggle().getBoundingClientRect().right) <= w, document.documentElement.scrollWidth <= w, w > 320 || acts.scrollWidth > acts.clientWidth]).toEqual([w, true, true, true]);
    }
    // The last action is reached by Tab: focus scrolls it into view inside the bar, with its focus ring unclipped.
    el('last').focus();
    await expect.poll(() => Math.round(el('last').getBoundingClientRect().right) <= Math.round(q('#nav .srp-navbar__actions').getBoundingClientRect().right)).toBe(true);
    await resize(1100);
    expect(q('#nav .srp-navbar__actions').scrollWidth > q('#nav .srp-navbar__actions').clientWidth).toBe(false);
  });

  test('360px: a Menu among scrolling actions opens in full, not clipped by the bar (it opens in the top layer)', async () => {
    await render(<Navbar id="nav" brand={<a href="#home">Serupa</a>} actions={<>
      <Button size="sm" variant="outline">English</Button><Button size="sm" variant="outline">Bahasa Indonesia</Button>
      <Menu trigger={<Button size="sm" variant="outline" id="acct">Account</Button>}>
        <MenuItem>Profile</MenuItem><MenuItem>Settings</MenuItem><MenuItem id="out">Sign out</MenuItem>
      </Menu>
    </>}>
      <NavbarLink href="#dash">Dashboard</NavbarLink>
    </Navbar>);
    await resize(360);
    await userEvent.click(el('acct'));
    await expect.poll(() => q('[role=menu]')?.getBoundingClientRect().height ?? 0).toBeGreaterThan(60);
    // What's drawn at the last item's middle is that item: nothing cut it off at the bar's edge.
    const r = el('out').getBoundingClientRect();
    expect([r.top > q('#nav .srp-navbar__actions').getBoundingClientRect().bottom, el('out').contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))]).toEqual([true, true]);
  });

  test('320px: a brand given as plain text ends in an ellipsis too, and never runs under the actions (GR79, GR81)', async () => {
    await render(<Navbar id="nav" brand="Kommunikationsplattform" actions={<><Button size="sm" variant="ghost" id="act">Sign in</Button><Button size="sm">Start free trial</Button></>}>
      <NavbarLink href="#dash">Dashboard</NavbarLink>
    </Navbar>);
    await resize(320);
    // A string brand gets a span of its own, so the ellipsis rule reaches it (GR81): text-overflow on the flex
    // brand box itself never reaches its anonymous text, which was cut off with no ellipsis.
    const b = q('#nav .srp-navbar__brand > span');
    expect(b?.textContent).toBe('Kommunikationsplattform');
    // Measured against the actions' box, the edge people see: the actions scroll sideways inside it, and Firefox's
    // run had the Sign in button 34px left of the brand's end with the brand ending at the box. The message gives the
    // edges and the box's scroll, so a failure says by how much.
    const edges = () => JSON.stringify({ brandEnd: b.getBoundingClientRect().right, boxEnd: q('#nav .srp-navbar__brand').getBoundingClientRect().right, actionsStart: el('act').getBoundingClientRect().left, actionsBox: q('#nav .srp-navbar__actions').getBoundingClientRect().left, scrolled: q('#nav .srp-navbar__actions').scrollLeft, brand: [b.scrollWidth, b.clientWidth] });
    expect([Math.round(b.getBoundingClientRect().right) <= Math.round(q('#nav .srp-navbar__actions').getBoundingClientRect().left), b.scrollWidth > b.clientWidth, css(b).overflow, css(b).textOverflow, document.documentElement.scrollWidth <= 320], edges()).toEqual([true, true, 'hidden', 'ellipsis', true]);
    await resize(1100);
    expect(b.scrollWidth > b.clientWidth).toBe(false);
  });

  test('320px, menu open: a link with a long unbroken word wraps inside the panel, not cut off or scrolled sideways (RF1)', async () => {
    await render(<Navbar id="nav" brand="Serupa"><NavbarLink href="#a">Dashboard</NavbarLink><NavbarLink href="#w" id="lw">Donaudampfschifffahrtsgesellschaftskapitänskajüte</NavbarLink></Navbar>);
    await resize(320);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    const nav = q('#nav nav'), a = el('lw');
    expect([nav.scrollWidth <= nav.clientWidth, a.scrollWidth <= a.clientWidth, Math.round(a.getBoundingClientRect().right) <= 320, document.documentElement.scrollWidth <= 320]).toEqual([true, true, true, true]);
  });

  test('keyboard table: Enter or Space on the menu button opens or closes the menu (FH1)', async () => {
    await render(<Main />);
    await resize(500);
    toggle().focus();
    const seen: Array<string | null> = [];
    for (const k of ['{Enter}', '{Enter}', '[Space]', '[Space]']) { await userEvent.keyboard(k); seen.push(toggle().getAttribute('aria-expanded')); }
    expect(seen).toEqual(['true', 'false', 'true', 'false']);
  });

  test('pressing it opens the links in a full-width panel under the bar, one per line; the icon becomes close', async () => {
    await render(<Main />);
    await resize(500);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    const n = el('nav'), nav = n.querySelector('nav')!, r = nav.getBoundingClientRect(), top = [...nav.querySelectorAll('a')].map((a) => Math.round(a.getBoundingClientRect().top));
    const gap = Math.round(r.top - n.getBoundingClientRect().bottom);
    expect([toggle().getAttribute('aria-expanded'), toggle().querySelector<HTMLElement>('[data-icon]')?.dataset.icon, Math.round(r.width), top[0]! < top[1]! && top[1]! < top[2]!]).toEqual(['true', 'close', 500, true]);
    expect(gap <= 0 && gap >= -1).toBe(true);
  });

  test('open, Tab goes from the menu button into the links, in order (WCAG 2.4.3); Tab past the last one leaves the header and closes the menu', async () => {
    await render(<><Main /><button id="after">After</button></>);
    await resize(500);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) { await userEvent.tab(); seen.push((document.activeElement as HTMLElement).textContent || ''); }
    expect(seen).toEqual(['Dashboard', 'Projects', 'Team', 'After']);
    expect([toggle().getAttribute('aria-expanded'), vis('#nav nav')]).toEqual(['false', false]);
  });

  test('open, Shift+Tab from the first link goes back to the menu button, and the menu stays open', async () => {
    await render(<Main />);
    await resize(500);
    await userEvent.click(toggle());
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect([document.activeElement === toggle(), toggle().getAttribute('aria-expanded')]).toEqual([true, 'true']);
  });

  test('closed, and on wide screens, Tab still goes brand, links, actions', async () => {
    await render(<Main />);
    el('brand').focus();
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) { await userEvent.tab(); seen.push((document.activeElement as HTMLElement).textContent || ''); }
    expect(seen).toEqual(['Dashboard', 'Projects', 'Team', 'Sign in']);
  });

  test('Escape closes it and returns focus to the menu button', async () => {
    await render(<Main />);
    await resize(500);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    el('lp').focus();
    await userEvent.keyboard('{Escape}');
    expect([toggle().getAttribute('aria-expanded'), document.activeElement === toggle(), vis('#nav nav')]).toEqual(['false', true, false]);
  });

  test('a press outside the bar closes it; a press inside it does not', async () => {
    await render(<Main />);
    await resize(500);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    el('brand').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(vis('#nav nav')).toBe(true);
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await expect.poll(() => [toggle().getAttribute('aria-expanded'), vis('#nav nav')]).toEqual(['false', false]);
  });

  test('following a link closes it', async () => {
    await render(<Main />);
    await resize(500);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    await userEvent.click(el('lp'));
    expect([vis('#nav nav'), location.hash]).toEqual([false, '#projects']);
  });

  test('wider than 768px, links that don\'t fit between the brand and the actions fold behind the menu button, and come back once there is room', async () => {
    const labels = ['Übersicht', 'Rechnungen', 'Kundenverwaltung', 'Lieferungen', 'Auswertungen', 'Einstellungen', 'Hilfe und Kontakt'];
    await render(<Navbar id="nav" brand="Firma" actions={<Button>Abmelden</Button>}>{labels.map((l, i) => <NavbarLink key={l} id={'l' + i} href={'#' + i}>{l}</NavbarLink>)}</Navbar>);
    await resize(800);
    // Folded: no link runs under the actions, the menu button shows, and it opens the links in the panel.
    await expect.poll(() => vis('#nav .srp-navbar__toggle')).toBe(true);
    expect(vis('#nav nav')).toBe(false);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    expect(el('l6').getBoundingClientRect().bottom > q('#nav .srp-navbar__inner').getBoundingClientRect().bottom).toBe(true);
    // With room for them all, back in the bar, the menu closed and its button gone.
    await resize(1400);
    await expect.poll(() => [vis('#nav .srp-navbar__toggle'), el('nav').dataset.state]).toEqual([false, 'closed']);
    expect([vis('#nav nav'), el('l6').getBoundingClientRect().right <= q('#nav .srp-navbar__actions').getBoundingClientRect().left]).toEqual([true, true]);
    // Narrow again: folded again.
    await resize(800);
    await expect.poll(() => vis('#nav .srp-navbar__toggle')).toBe(true);
  });

  test('growing past 768px closes it, so it\'s closed when the screen shrinks again', async () => {
    await render(<Main />);
    await resize(500);
    await userEvent.click(toggle());
    await expect.poll(() => vis('#nav nav')).toBe(true);
    await resize(1000);
    await expect.poll(() => el('nav').dataset.state).toBe('closed');
    await resize(500);
    expect(vis('#nav nav')).toBe(false);
  });

  test('contrast: links, and the current page and hovered links (text on the shaded background), keep 4.5:1 in every theme', async () => {
    await render(<Main />);
    const cur = q('#nav [aria-current]'), low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      // The links' colors transition into the new theme: read them once that's done.
      await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
      for (const [name, fg, bg] of [['link', css(el('lp')).color, css(el('nav')).backgroundColor], ['current page and hovered links', css(cur).color, css(cur).backgroundColor]] as const) {
        const r = contrast(fg, bg);
        if (r < 4.5) low.push(`${th} ${name} ${r.toFixed(2)}`);
      }
    }
    expect(low).toEqual([]);
  });

  test('small screen, sticky, more links than fit: the open menu ends at the bottom of the screen and scrolls, so the last link can be reached', async () => {
    await page.viewport(375, 400);
    await expect.poll(() => window.innerWidth).toBe(375);
    const links = []; for (let i = 0; i < 25; i++) links.push(<NavbarLink key={i} href={'#l' + i} id={'l' + i}>Link {i}</NavbarLink>);
    await render(<div style={{ height: '2000px' }}><Navbar id="nav" sticky brand="Docs">{links}</Navbar></div>);
    await userEvent.click(toggle());
    const panel = q('#nav .srp-navbar__nav');
    await expect.poll(() => vis('#nav .srp-navbar__nav')).toBe(true);
    expect([Math.round(panel.getBoundingClientRect().bottom) <= 400, panel.scrollHeight > panel.clientHeight, css(panel).overscrollBehaviorY]).toEqual([true, true, 'contain']);
    el('l24').focus();
    await expect.poll(() => el('l24').getBoundingClientRect().bottom <= 400).toBe(true);
  });

  test('links inside a Fragment each get their own list item', async () => {
    await render(<Navbar id="nfrag" brand="Acme"><NavbarLink href="/">Home</NavbarLink><><NavbarLink href="/a">A</NavbarLink><NavbarLink href="/b">B</NavbarLink></>{false}</Navbar>);
    expect([...el('nfrag').querySelectorAll('ul > li')].map((li) => li.textContent)).toEqual(['Home', 'A', 'B']);
  });

  test('pressed: a link held down fills with pressed at once, with no fade in (ED1)', async () => {
    await render(<Main />);
    await press(el('lp'), () => {
      expect([css(el('lp')).backgroundColor, css(el('lp')).transitionDuration.split(',')[0]!.trim()]).toEqual([color('var(--fill)'), '0s']);
    });
  });
});

describe('Navbar panel motion (GH2)', () => {
  keepMotion();
  test('the small-screen panel fades in, and fades out after the menu button before it goes back between brand and actions', async () => {
    await resize(375);
    await render(<Main />);
    // Fades long enough that a slow machine still sees them running, whatever its pace between the steps: 1.5 s had
    // ended before the check after Escape in the 28-minute ar-EG nightly job (run 52174223671).
    el('nav').style.setProperty('--motion-enter-sm', '6s');
    el('nav').style.setProperty('--motion-exit-sm', '6s');
    const nav = () => q('#nav nav');
    const fades = () => nav().getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.transitionProperty).sort().join();
    await userEvent.click(toggle());
    expect(fades()).toMatch(/opacity/);
    await expect.poll(() => getComputedStyle(nav()).opacity, { timeout: 15000 }).toBe('1');
    await userEvent.keyboard('{Escape}');
    // Closing: still shown, after the button and inert, while it fades.
    expect([vis('#nav nav'), !!(toggle().compareDocumentPosition(nav()) & Node.DOCUMENT_POSITION_FOLLOWING), nav().inert]).toEqual([true, true, true]);
    expect(fades()).toMatch(/opacity/);
    await expect.poll(() => !!(toggle().compareDocumentPosition(nav()) & Node.DOCUMENT_POSITION_PRECEDING), { timeout: 15000 }).toBe(true);
    expect([vis('#nav nav'), nav().inert]).toEqual([false, false]);
  });
});

describe('NavbarMenu (RU14)', () => {
  function Mega() {
    return <><Navbar id="mega" brand={<a href="#home">Serupa</a>}>
      <NavbarLink href="#dash">Dashboard</NavbarLink>
      <NavbarMenu label="Products">
        <NavbarMenuGroup title="Analytics">
          <NavbarMenuLink href="#dashboards" description="Charts and reports for your team">Dashboards</NavbarMenuLink>
          <NavbarMenuLink href="#alerts" current>Alerts</NavbarMenuLink>
        </NavbarMenuGroup>
        <NavbarMenuGroup title="Payments">
          <NavbarMenuLink href="#billing" description="Invoices and plans">Billing</NavbarMenuLink>
        </NavbarMenuGroup>
      </NavbarMenu>
      <NavbarMenu label="Resources">
        <NavbarMenuLink href="#docs">Docs</NavbarMenuLink>
        <NavbarMenuLink href="#blog">Blog</NavbarMenuLink>
      </NavbarMenu>
    </Navbar><button type="button">After</button><p style={{ marginTop: 480 }}>Page</p></>;
  }
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const expanded = (name: string) => button(name).element().getAttribute('aria-expanded');

  // The panel faded in from the keyboard too, while Menu's, Popover's and every list's are there at once from a key.
  test('a press fades the panel in; Enter or Space on the button shows it at once, with no motion (KW1)', async () => withMotion(async () => {
    await render(<Mega />);
    const panel = () => document.getElementById(button('Products').element().getAttribute('aria-controls')!)!;
    const fades = () => panel().getAnimations().filter((a) => a instanceof CSSTransition && (a).transitionProperty === 'opacity').length;
    await userEvent.click(button('Products').element());
    expect([expanded('Products'), fades()]).toEqual(['true', 1]);
    await userEvent.click(button('Products').element());
    await expect.poll(() => expanded('Products')).toBe('false');
    (button('Products').element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    expect([expanded('Products'), fades(), css(panel()).opacity]).toEqual(['true', 0, '1']);
    await away();
  }));

  test('active: the menu button says it holds the current page, with aria-current="true" (GR297)', async () => {
    await render(<><Navbar brand={<a href="#home">Serupa</a>}>
      <NavbarMenu label="Products" current><NavbarMenuLink href="#alerts" current>Alerts</NavbarMenuLink></NavbarMenu>
      <NavbarMenu label="Resources"><NavbarMenuLink href="#docs">Docs</NavbarMenuLink></NavbarMenu>
    </Navbar></>);
    expect([button('Products').element().getAttribute('aria-current'), button('Resources').element().hasAttribute('aria-current')]).toEqual(['true', false]);
  });

  test('the current menu link has no bar; with more contrast, a 2px bar at its start (the end in right to left) that a hovered link never has', async () => {
    await render(<Mega />);
    await userEvent.click(button('Products').element());
    const alerts = page.getByRole('link', { name: 'Alerts' }).element(), dash = page.getByRole('link', { name: 'Dashboards' }).element();
    expect(css(alerts).boxShadow).toMatch(/\) 0px 0px 0px 0px inset$/);
    await withMoreContrast(() => expect(css(alerts).boxShadow).toMatch(/\) 2px 0px 0px 0px inset$/));
    await userEvent.hover(dash);
    // The panel floats, so the link pointed at takes the raised hover step, and never the current link's bar.
    await expect.poll(() => [css(dash).backgroundColor, css(dash).boxShadow]).toEqual([color('var(--fill-secondary)'), 'none']);
    // The current link under the pointer keeps its tint, with no hover layer over it.
    await userEvent.hover(alerts);
    await expect.poll(() => fillOf(alerts)).toBe(tinted(2));
    document.documentElement.dir = 'rtl';
    try { await withMoreContrast(() => expect(css(alerts).boxShadow).toMatch(/\) -2px 0px 0px 0px inset$/)); } finally { document.documentElement.dir = ''; }
    await away();
  });

  test('a disclosure: a button with aria-expanded that shows a panel of titled groups; each link is named by its text and described by its line', async () => {
    await render(<Mega />);
    const b = button('Products').element();
    expect([b.tagName, expanded('Products'), document.getElementById(b.getAttribute('aria-controls')!)!.hidden]).toEqual(['BUTTON', 'false', true]);
    expect(page.getByRole('menu').elements()).toHaveLength(0);
    await userEvent.click(b);
    expect(expanded('Products')).toBe('true');
    await expect.element(page.getByRole('group', { name: 'Analytics' })).toBeVisible();
    const link = page.getByRole('link', { name: 'Dashboards' });
    await expect.element(link).toHaveAccessibleDescription('Charts and reports for your team');
    await expect.element(page.getByRole('link', { name: 'Alerts' })).toHaveAttribute('aria-current', 'page');
    // Wide, the panel spans the bar, under it.
    const bar = el('mega').getBoundingClientRect(), panel = document.getElementById(b.getAttribute('aria-controls')!)!.getBoundingClientRect();
    expect(Math.round(panel.width)).toBe(Math.round(bar.width));
    expect(Math.abs(panel.top - bar.bottom)).toBeLessThanOrEqual(1);
  });

  test('Tab goes from the button into its links; Escape closes it and puts focus back on the button', async () => {
    await render(<Mega />);
    button('Products').element().focus();
    await userEvent.keyboard('{Enter}');
    expect(expanded('Products')).toBe('true');
    await userEvent.tab();
    expect(document.activeElement).toBe(page.getByRole('link', { name: 'Dashboards' }).element());
    await userEvent.keyboard('{Escape}');
    expect(expanded('Products')).toBe('false');
    expect(document.activeElement).toBe(button('Products').element());
  });

  test('one open at a time; a press outside, focus leaving it or following a link closes it', async () => {
    await render(<Mega />);
    await userEvent.click(button('Products'));
    await userEvent.click(button('Resources'));
    expect([expanded('Products'), expanded('Resources')]).toEqual(['false', 'true']);
    await userEvent.click(page.getByText('Page'));
    expect(expanded('Resources')).toBe('false');
    await userEvent.click(button('Resources'));
    page.getByRole('link', { name: 'Blog' }).element().focus();
    await userEvent.tab();   // past the last link, to the button after the bar
    expect(expanded('Resources')).toBe('false');
    await userEvent.click(button('Resources'));
    await userEvent.click(page.getByRole('link', { name: 'Docs' }));
    expect(expanded('Resources')).toBe('false');
  });

  test('in the small-screen menu it opens in place, and Escape closes it but leaves the menu open', async () => {
    await resize(375);
    await render(<Mega />);
    await userEvent.click(page.getByRole('button', { name: 'Menu' }));
    await userEvent.click(button('Products'));
    const link = page.getByRole('link', { name: 'Billing' }).element();
    const b = button('Products').element().getBoundingClientRect();
    expect(link.getBoundingClientRect().top).toBeGreaterThan(b.bottom - 1);   // under its button, in the flow
    expect(link.getBoundingClientRect().right).toBeLessThanOrEqual(375);
    link.focus();
    await userEvent.keyboard('{Escape}');
    expect(expanded('Products')).toBe('false');
    expect(page.getByRole('button', { name: 'Menu' }).element().getAttribute('aria-expanded')).toBe('true');
  });

  test('sticky on a phone with a notch: the bar\'s fill runs up under it and its content starts below it; the menu panel clears the home bar', async () => {
    await page.viewport(390, 700);
    const screen = await render(<Navbar id="nsa" sticky menuLabel="Open the menu" brand={<a href="#home" id="sab">Serupa</a>}><NavbarLink href="#a">A</NavbarLink></Navbar>);
    const top = () => el('sab').getBoundingClientRect().top - el('nsa').getBoundingClientRect().top;
    const before = top();
    await safeArea(async (on) => {
      if (!on) return;
      await expect.poll(() => css(el('nsa')).paddingTop).toBe('47px');
      expect(Math.round(top() - before)).toBe(47);
      const panel = el('nsa').querySelector('nav') as HTMLElement;
      expect(css(panel).paddingBottom).toBe('34px');
    });
    await page.viewport(1000, 700);
    await screen.unmount();
  });
});

describe('Navbar in print', () => {
  // A printed page is narrower than the screen the links were laid out for, and nothing measures the bar again on
  // paper, so the links have to wrap there by themselves: they used to stay on one row and run under the actions.
  test('printed, the links wrap beside the brand and the actions go under them, instead of the links running under the actions', async () => {
    await render(<Main />);
    await commands.printMedia(true);
    try {
      const inner = q('#nav .srp-navbar__inner'), links = q('#nav ul');
      expect([getComputedStyle(inner).flexWrap, getComputedStyle(links).flexWrap, getComputedStyle(q('#nav .srp-navbar__nav')).flexBasis]).toEqual(['wrap', 'wrap', '0px']);
    } finally { await commands.printMedia(false); }
    expect(getComputedStyle(q('#nav ul')).flexWrap).toBe('nowrap');
  });
});

describe('Navbar: Gemini, 25 December', () => {
  test('BUG-001: links taken away while folded on a wide screen unfold it once the rest fit', async () => {
    const Dynamic = ({ count }: { count: number }) => (
      <Navbar id="nav" brand="Brand" actions={<Button>Sign in</Button>}>
        {Array.from({ length: count }, (_, i) => <NavbarLink key={i} href={`#l${i}`}>{`Long navigation link ${i + 1}`}</NavbarLink>)}
      </Navbar>
    );
    await resize(900);
    const screen = await render(<Dynamic count={8} />);
    await expect.poll(() => q('#nav').hasAttribute('data-fold')).toBe(true);
    await screen.rerender(<Dynamic count={1} />);
    await expect.poll(() => q('#nav').hasAttribute('data-fold')).toBe(false);
  });
  test('BUG-014: all links taken away while the small-screen menu is open closes it', async () => {
    const Nav = ({ links }: { links: boolean }) => <Navbar id="nav" brand="Brand">{links ? <NavbarLink href="#home">Home</NavbarLink> : null}</Navbar>;
    await resize(500);
    const screen = await render(<Nav links />);
    await userEvent.click(toggle());
    await expect.poll(() => q('#nav').dataset.state).toBe('open');
    await screen.rerender(<Nav links={false} />);
    await expect.poll(() => q('#nav').dataset.state).toBe('closed');
  });
  test('BUG-002: a NavbarMenuLink keeps the aria-describedby and the name it is given', async () => {
    await resize(1100);
    await render(<>
      <span id="extra-info">Beta feature</span>
      <Navbar id="nav" brand="Brand">
        <NavbarMenu label="Products">
          <NavbarMenuLink id="g-d" href="#dash" description="Live metrics" aria-describedby="extra-info">Dashboards</NavbarMenuLink>
          <NavbarMenuLink id="g-r" href="#rep" description="Weekly" aria-label="Reports, new">Reports</NavbarMenuLink>
        </NavbarMenu>
      </Navbar>
    </>);
    await userEvent.click(q('.srp-navbar__menu-button'));
    const ids = (q('#g-d').getAttribute('aria-describedby') || '').split(/\s+/);
    expect([ids.length, ids[0]]).toEqual([2, 'extra-info']);
    expect([q('#g-r').getAttribute('aria-labelledby'), q('#g-r').getAttribute('aria-label')]).toEqual([null, 'Reports, new']);
  });
});

describe('Navbar list: Gemini, 25 December (the kind of Breadcrumb AUD-003)', () => {
  test('its list keeps role="list", as its markers are off (Safari drops a list\'s role then)', async () => {
    await render(<Navbar id="nav" brand="Brand"><NavbarLink href="#a">A</NavbarLink></Navbar>);
    const l = document.querySelector('#nav ul')!;
    expect([getComputedStyle(l).listStyleType, l.getAttribute('role')]).toEqual(['none', 'list']);
  });
});
