import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, forcedColors, press, settle, withMotion, iconPoints, settled, disabledLook, tinted } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Tooltip } from '../Tooltip/Tooltip';
import { ContextMenu, keyShortcuts, Menu, MenuCheckboxItem, MenuGroup, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuSub } from './Menu';
import { page } from 'vitest/browser';
import { holdTime } from '../../internal/timing';
import { useShortcut } from '../KeyboardShortcuts/KeyboardShortcuts';
import { SerupaProvider } from '../../internal/provider';

const modded = (t: Element, key: string) => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });
const el = (id: string) => document.getElementById(id) as HTMLElement;
const RouterLink = React.forwardRef<HTMLAnchorElement, { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>>(function RouterLink({ to, ...p }, ref) {
  return <a {...p} ref={ref} href={'#router' + to} data-router="" />;
});
const menuOf = (id: string) => document.getElementById(el(id).getAttribute('aria-controls') || '') as HTMLElement;
const openMenu = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')].find((m) => !m.hidden);
// The focused item's label, or the focused element's id.
const focus = () => { const a = document.activeElement as HTMLElement; return a.getAttribute('role') === 'menuitem' ? a.querySelector(':scope > span:not([aria-hidden])')!.textContent : a.id; };
const rect = (e: Element) => e.getBoundingClientRect();
// Distances in CSS px: the test page may be drawn scaled, which leaves layout px a fraction off.
const near = (a: number, b: number) => Math.abs(a - b) <= 1;

function Actions({ chosen }: { chosen: string[] }) {
  const pick = (k: string) => () => { chosen.push(k); };
  return <Menu trigger={<Button id="mb" variant="secondary" endIcon="expand_more">Actions</Button>}>
    <MenuItem icon="edit" shortcut="⌘E" onSelect={pick('edit')}>Edit</MenuItem>
    <MenuItem icon="content_copy" onSelect={pick('dup')}>Duplicate</MenuItem>
    <MenuItem disabled onSelect={pick('arch')}>Archive</MenuItem>
    <MenuItem href="#share" id="lnk" onSelect={pick('share')}>Share link</MenuItem>
    <MenuSeparator />
    <MenuGroup label="Danger zone"><MenuItem icon="delete" destructive onSelect={pick('del')}>Delete</MenuItem></MenuGroup>
  </Menu>;
}

function Nested({ chosen, dir }: { chosen: string[]; dir?: 'rtl' }) {
  const pick = (k: string) => () => { chosen.push(k); };
  return <div dir={dir} style={{ padding: '0 300px' }}><Menu trigger={<Button id="nb">File</Button>}>
    <MenuItem onSelect={pick('new')}>New</MenuItem>
    <MenuSub id="share" icon="share" label="Share">
      <MenuItem onSelect={pick('email')}>Email</MenuItem>
      <MenuItem onSelect={pick('link')}>Copy link</MenuItem>
      <MenuSub id="more" label="More apps"><MenuItem onSelect={pick('chat')}>Chat</MenuItem></MenuSub>
    </MenuSub>
    <MenuItem onSelect={pick('close')}>Close</MenuItem>
  </Menu></div>;
}
const sub = (id: string) => document.getElementById(el(id).getAttribute('aria-controls') || '');

describe('Menu', () => {
  test('opened by a press on its Button, it holds still as the Button grows back, where it rode the press\'s scale', async () => {
    await withMotion(async () => {
    // Where the layer sits, each frame for a while, while it shows.
    // To a tenth of a px: WebKit lays out in 64ths of a px, and a layer that holds still reads 95.97px one frame and 95.99px the next.
    const px = (v: string) => Math.round(parseFloat(v) * 10) / 10;
    const spots = async (layer: () => HTMLElement | null, ms: number) => {
      const seen = new Set<string>();
      for (let t = performance.now(); performance.now() - t < ms;) { const l = layer(); if (l?.matches(':popover-open')) { const cs = getComputedStyle(l); seen.add(px(cs.left) + ' ' + px(cs.top)); } await new Promise(requestAnimationFrame); }
      return [...seen];
    };
      await render(<div style={{ padding: 80 }}><Menu placement="bottom-start" trigger={<Button id="mpress" style={{ '--button-press-scale': 'var(--scale-97)' } as React.CSSProperties}>Actions</Button>}><MenuItem>Edit</MenuItem></Menu></div>);
      const b = document.getElementById('mpress')!;
      b.focus();
      await userEvent.keyboard('[Space>]');
      await expect.poll(() => getComputedStyle(b).scale).toBe('0.97');
      await userEvent.keyboard('[/Space]');
      expect(await spots(() => document.querySelector<HTMLElement>('[role="menu"]'), 400)).toHaveLength(1);
    });
  });

  test('MenuItem: as is typed (G10), with the props of the element it names, an <a>\'s by default', async () => {
    const r = React.createRef<HTMLElement>();
    await render(<Menu defaultOpen trigger={<Button id="mt-t">More</Button>}>
      <MenuItem id="mt-a" onSelect={() => {}}>Action</MenuItem>
      <MenuItem id="mt-h" href="#h" target="_blank">Link</MenuItem>
      <MenuItem id="mt-r" as={RouterLink} to="/settings" ref={r}>Settings</MenuItem>
      {/* @ts-expect-error RouterLink needs to */}
      <MenuItem id="mt-x" as={RouterLink}>No to</MenuItem>
      {/* @ts-expect-error an <a> has no to */}
      <MenuItem id="mt-y" to="/y">Stray to</MenuItem>
    </Menu>);
    expect([el('mt-a').tagName, el('mt-h').getAttribute('rel'), el('mt-r').getAttribute('href'), el('mt-r').getAttribute('role'), r.current === el('mt-r')])
      .toEqual(['SPAN', 'noopener noreferrer', '#router/settings', 'menuitem', true]);
  });

  test('with Alt, Ctrl or ⌘ the arrows, Home and End are left to the browser, on the trigger and in the open menu (L8E36)', async () => {
    await render(<Menu trigger={<Button id="mmk">Actions</Button>}><MenuItem>Copy</MenuItem><MenuItem>Paste</MenuItem><MenuItem>Delete</MenuItem></Menu>);
    const t = el('mmk');
    t.focus();
    const trigger = [modded(t, 'ArrowDown'), modded(t, 'ArrowUp'), t.getAttribute('aria-expanded')];
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => (document.activeElement as HTMLElement).textContent).toBe('Copy');
    const first = document.activeElement as HTMLElement;
    expect([trigger, modded(first, 'ArrowDown'), modded(first, 'End'), document.activeElement === first]).toEqual([[[false, false, false], [false, false, false], 'false'], [false, false, false], [false, false, false], true]);
  });

  test('a letter typed to find an item doesn\'t also run a page shortcut on that letter (L8E42)', async () => {
    const ran: string[] = [];
    const Page = () => { useShortcut('g', () => ran.push('g')); return <Menu trigger={<Button id="mts">Actions</Button>}><MenuItem>Copy</MenuItem><MenuItem>Go to file</MenuItem></Menu>; };
    await render(<Page />);
    el('mts').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => (document.activeElement as HTMLElement).textContent).toBe('Copy');
    await userEvent.keyboard('g');
    await expect.poll(() => (document.activeElement as HTMLElement).textContent).toBe('Go to file');
    expect(ran).toEqual([]);
  });

  test('the panel takes the other HTML attributes and a ref: id, data-testid, aria-describedby, and an onKeyDown that runs first (GJ2)', async () => {
    const ref = React.createRef<HTMLDivElement>();
    const keys: string[] = [];
    await render(<><p id="hint">Hint</p><Menu ref={ref} id="acts" data-testid="acts-menu" aria-describedby="hint" onKeyDown={(e) => keys.push(e.key)} defaultOpen trigger={<Button id="mb">Actions</Button>}>
      <MenuItem>Edit</MenuItem><MenuItem>Delete</MenuItem>
    </Menu></>);
    const m = document.querySelector<HTMLElement>('[data-testid="acts-menu"]')!;
    expect(ref.current).toBe(m);
    expect(m.id).toBe('acts');
    expect(m.getAttribute('role')).toBe('menu');
    expect(el('mb').getAttribute('aria-controls')).toBe('acts');
    expect(m.getAttribute('aria-describedby')).toBe('hint');
    expect(m.getAttribute('aria-labelledby')).toBe('mb');
    await settle();
    await userEvent.keyboard('{ArrowDown}');
    expect(keys).toEqual(['ArrowDown']);
    expect(focus()).toBe('Delete');
  });
  test('MenuCheckboxItem, MenuRadioItem and MenuSub take data-* and a ref on their item too (GJ2)', async () => {
    const box = React.createRef<HTMLElement>(), radio = React.createRef<HTMLElement>(), sub = React.createRef<HTMLElement>();
    await render(<Menu defaultOpen trigger={<Button id="mgj">View</Button>}>
      <MenuCheckboxItem ref={box} data-testid="grid" checked onCheckedChange={() => {}}>Show grid</MenuCheckboxItem>
      <MenuRadioGroup value="a"><MenuRadioItem ref={radio} data-testid="sort-a" value="a">By name</MenuRadioItem></MenuRadioGroup>
      <MenuSub ref={sub} data-testid="more" label="More"><MenuItem>Archive</MenuItem></MenuSub>
    </Menu>);
    const q = (t: string) => document.querySelector<HTMLElement>(`[data-testid="${t}"]`);
    expect([box.current === q('grid'), q('grid')!.getAttribute('role'), radio.current === q('sort-a'), q('sort-a')!.getAttribute('role'), sub.current === q('more'), q('more')!.getAttribute('aria-haspopup')])
      .toEqual([true, 'menuitemcheckbox', true, 'menuitemradio', true, 'menu']);
  });
  test('an onSelect that moves focus itself keeps it there: a row\'s Delete that focuses the next row; one that doesn\'t sends focus back to the button (L8E21)', async () => {
    function Rows() {
      const [rows, setRows] = React.useState(['a', 'b']);
      return <>{rows.map((r, i) => <div key={r} id={'row-' + r} tabIndex={-1}>
        <Menu trigger={<Button id={'mb-' + r}>More</Button>}>
          <MenuItem onSelect={() => { el('row-' + rows[i + 1])?.focus(); setRows(rows.filter((x) => x !== r)); }}>Delete</MenuItem>
          <MenuItem>Rename</MenuItem>
        </Menu>
      </div>)}</>;
    }
    await render(<Rows />);
    await userEvent.click(el('mb-a'));
    await expect.poll(() => focus()).toBe('Delete');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.getElementById('row-a')).toBeNull();
    expect(document.activeElement!.id).toBe('row-b');
    await userEvent.click(el('mb-b'));
    await expect.poll(() => focus()).toBe('Delete');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect.poll(() => openMenu()).toBeUndefined();
    expect(document.activeElement!.id).toBe('mb-b');
  });

  test('defaultOpen: open on arrival, uncontrolled; Escape closes it by itself and tells onOpenChange(false)', async () => {
    const asks: boolean[] = [];
    await render(<Menu defaultOpen onOpenChange={(v) => asks.push(v)} trigger={<Button id="mdef">Actions</Button>}><MenuItem>Edit</MenuItem></Menu>);
    await expect.poll(() => !menuOf('mdef').hidden).toBe(true);
    expect(el('mdef').getAttribute('aria-expanded')).toBe('true');
    menuOf('mdef').focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => openMenu()).toBe(undefined);
    expect([asks.join(), el('mdef').getAttribute('aria-expanded')]).toEqual(['false', 'false']);
  });

  test('onOpenChange says why: trigger, select, escape, blur (Tab), outside', async () => {
    const why: string[] = [];
    await render(<div><button id="mafter">After</button><Menu onOpenChange={(v, d) => why.push((v ? 'open ' : 'shut ') + d.reason)} trigger={<Button id="mwhy">Actions</Button>}><MenuItem>Edit</MenuItem></Menu></div>);
    const reopen = async () => { await userEvent.click(el('mwhy')); await expect.poll(() => !!openMenu()).toBe(true); };
    await reopen();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => openMenu()).toBe(undefined);
    await reopen();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => openMenu()).toBe(undefined);
    await reopen();
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => openMenu()).toBe(undefined);
    await reopen();
    await userEvent.click(el('mafter'));
    await expect.poll(() => openMenu()).toBe(undefined);
    expect(why).toEqual(['open trigger', 'shut select', 'open trigger', 'shut escape', 'open trigger', 'shut blur', 'open trigger', 'shut outside']);
  });

  test('closed: the button has aria-haspopup="menu" and aria-expanded="false"; the menu is empty and hidden', async () => {
    await render(<Actions chosen={[]} />);
    const b = el('mb'), m = document.querySelector('[role="menu"]') as HTMLElement;
    expect([b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded'), b.getAttribute('aria-controls')]).toEqual(['menu', 'false', null]);
    expect([m.getAttribute('aria-labelledby'), m.hidden, m.children.length]).toEqual(['mb', true, 0]);
  });

  test('click opens it under the button (start-aligned, 4px away, at least 192px, top layer) on the first item; items have tabindex -1; groups are named', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    await settled();
    const b = el('mb'), m = menuOf('mb'), g = m.querySelector('[role="group"]')!;
    expect([b.getAttribute('aria-expanded'), m.getAttribute('role'), m.matches(':popover-open')]).toEqual(['true', 'menu', true]);
    expect([near(rect(m).top - rect(b).bottom, 4), near(rect(m).left, rect(b).left), m.offsetWidth >= 192]).toEqual([true, true, true]);
    expect([...m.querySelectorAll<HTMLElement>('[role="menuitem"]')].map((x) => x.tabIndex)).toEqual([-1, -1, -1, -1, -1]);
    expect(document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent).toBe('Danger zone');
    expect([!!m.querySelector('[role="separator"]'), m.querySelectorAll('[aria-disabled="true"]').length, m.querySelector('kbd')!.textContent]).toEqual([true, 1, '⌘E']);
    expect(focus()).toBe('Edit');
    // The separator still shows in forced colors, which drops backgrounds: it's drawn as a border. A disabled item
    // is GrayText there, as the system draws one, not the same color as the rest.
    await forcedColors(async (on) => {
      const sep = getComputedStyle(m.querySelector('[role="separator"]')!);
      expect([sep.borderTopStyle, sep.borderTopWidth]).toEqual(['solid', '1px']);
      if (!on) return;
      const off = m.querySelector<HTMLElement>('[aria-disabled="true"]')!, gray = document.createElement('span');
      gray.style.color = 'GrayText'; document.body.append(gray);
      expect(getComputedStyle(off).color).toBe(getComputedStyle(gray).color);
      gray.remove();
    });
  });

  test('a mouse opens it on the press: drag onto an item and let go chooses it; a quick click leaves it open; a press on the open button closes it (GG3)', async () => {
    const chosen: string[] = [];
    await render(<Actions chosen={chosen} />);
    const b = el('mb');
    await press(b, async () => {
      await expect.poll(() => b.getAttribute('aria-expanded')).toBe('true');
      expect(focus()).toBe('Edit');
      await new Promise((r) => setTimeout(r, 250));
      await userEvent.hover(menuOf('mb').querySelectorAll('[role="menuitem"]')[1]!);
    });
    await expect.poll(() => chosen).toEqual(['dup']);
    expect([b.getAttribute('aria-expanded'), document.activeElement]).toEqual(['false', b]);
    await userEvent.click(b);
    await expect.poll(() => focus()).toBe('Edit');
    expect([b.getAttribute('aria-expanded'), chosen]).toEqual(['true', ['dup']]);
    await press(b, () => expect.poll(() => b.getAttribute('aria-expanded')).toBe('false'));
    expect(document.activeElement).toBe(b);
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => focus()).toBe('Edit');
  });

  test('keys: ↓ ↑ move and wrap, disabled items are still reachable, Home and End jump, a letter goes to the next item starting with it', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    const seen: string[] = [];
    for (const k of ['{ArrowDown}', '{ArrowDown}', '{End}', '{ArrowDown}', '{ArrowUp}', '{Home}', 's', 'd', 'd']) { await userEvent.keyboard(k); seen.push(focus()); }
    expect(seen).toEqual(['Duplicate', 'Archive', 'Delete', 'Edit', 'Delete', 'Edit', 'Share link', 'Delete', 'Duplicate']);
  });

  test('typing a word goes to the item starting with it: "de" passes Duplicate for Delete; after a pause a letter starts again', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    await userEvent.keyboard('de');
    expect(focus()).toBe('Delete');
    await userEvent.keyboard('du');
    expect(focus()).toBe('Duplicate');
    await new Promise((r) => setTimeout(r, 600));
    await userEvent.keyboard('e');
    expect(focus()).toBe('Edit');
  });

  test('a Space typed within a word is part of it ("save a" finds "Save as…"), not a choice, on an item or a MenuSub; after a pause Space chooses (GQ4)', async () => {
    const chosen: string[] = [];
    await render(<Menu trigger={<Button id="mb">File</Button>}>
      <MenuSub id="sto" label="Save to"><MenuItem onSelect={() => chosen.push('drive')}>Drive</MenuItem></MenuSub>
      <MenuItem onSelect={() => chosen.push('save')}>Save</MenuItem>
      <MenuItem onSelect={() => chosen.push('saveas')}>Save as…</MenuItem>
      <MenuItem onSelect={() => chosen.push('settings')}>Settings</MenuItem>
    </Menu>);
    await userEvent.click(el('mb'));
    await expect.poll(() => document.activeElement?.id).toBe('sto');
    await userEvent.keyboard('save ');   // on "Save to", a submenu: the space doesn't open it
    expect(el('sto').getAttribute('aria-expanded')).toBe('false');
    await userEvent.keyboard('a');
    expect(focus()).toBe('Save as…');
    expect(chosen).toEqual([]);
    await new Promise((r) => setTimeout(r, 600));
    await userEvent.keyboard(' ');
    expect(chosen).toEqual(['saveas']);
  });

  test('the pointer on a disabled item lights nothing up; reached with the keys, it shows the highlight', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    const item = (name: string) => [...openMenu()!.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((m) => m.textContent.includes(name))!;
    await userEvent.hover(item('Archive'));
    expect([document.activeElement === item('Archive'), getComputedStyle(item('Archive')).backgroundColor]).toEqual([true, 'rgba(0, 0, 0, 0)']);
    await userEvent.hover(item('Duplicate'));
    const lit = getComputedStyle(item('Duplicate')).backgroundColor;
    expect(lit).not.toBe('rgba(0, 0, 0, 0)');
    await userEvent.unhover(item('Duplicate'));
    await userEvent.keyboard('{ArrowDown}');
    expect([document.activeElement === item('Archive'), getComputedStyle(item('Archive')).backgroundColor]).toEqual([true, lit]);
  });

  test('Enter on a disabled item does nothing; Enter on an item chooses it, closes the menu and returns focus to the button', async () => {
    const chosen: string[] = [];
    await render(<Actions chosen={chosen} />);
    await userEvent.click(el('mb'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect([!!openMenu(), chosen.join()]).toEqual([true, '']);
    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect([!!openMenu(), chosen.join(), focus(), el('mb').getAttribute('aria-expanded')]).toEqual([false, 'dup', 'mb', 'false']);
  });

  test('↑ on the button opens it on the last item, ↓ on the first; Escape closes it; Space chooses; Tab closes it and moves on', async () => {
    const chosen: string[] = [];
    await render(<><Actions chosen={chosen} /><button id="after">After</button></>);
    el('mb').focus();
    await userEvent.keyboard('{ArrowUp}');
    expect([!!openMenu(), focus()]).toEqual([true, 'Delete']);
    await userEvent.keyboard('{Escape}');
    expect([!!openMenu(), focus()]).toEqual([false, 'mb']);
    await userEvent.keyboard('{ArrowDown}');
    expect(focus()).toBe('Edit');
    await userEvent.keyboard(' ');
    expect([!!openMenu(), chosen.join()]).toEqual([false, 'edit']);
    await userEvent.keyboard('{Enter}');
    expect(!!openMenu()).toBe(true);
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => !!openMenu()).toBe(false);
    expect(focus()).not.toBe('mb');
  });

  test('hover highlights (focuses) an item; a click outside closes it', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    await userEvent.hover(menuOf('mb').querySelectorAll('[role="menuitem"]')[1]!);
    expect(focus()).toBe('Duplicate');
    await userEvent.click(document.body, { position: { x: 800, y: 500 } });
    expect(!!openMenu()).toBe(false);
  });

  test('a link item is an <a> with href; following it runs onSelect and closes the menu', async () => {
    const chosen: string[] = [];
    await render(<Actions chosen={chosen} />);
    await userEvent.click(el('mb'));
    expect([el('lnk').tagName, el('lnk').getAttribute('href')]).toEqual(['A', '#share']);
    await userEvent.click(el('lnk'));
    expect([chosen.join(), !!openMenu(), location.hash]).toEqual(['share', false, '#share']);
    history.replaceState(null, '', location.pathname + location.search);
  });

  test('Space on a link item follows it, as Enter does: runs onSelect, closes the menu and goes there (L8E66)', async () => {
    const chosen: string[] = [];
    await render(<Actions chosen={chosen} />);
    await userEvent.click(el('mb'));
    el('lnk').focus();
    await userEvent.keyboard(' ');
    await expect.poll(() => location.hash).toBe('#share');
    expect([chosen.join(), !!openMenu()]).toEqual(['share', false]);
    history.replaceState(null, '', location.pathname + location.search);
  });

  test('aria-label names the menu; bottom-end lines up the ends; onSelect with preventDefault keeps it open', async () => {
    const chosen: string[] = [];
    await render(<div style={{ paddingLeft: '300px' }}><Menu trigger={<IconButton id="ib" icon="more_vert" label="More" />} placement="bottom-end" aria-label="Row actions">
      <MenuItem onSelect={(e) => { e.preventDefault(); chosen.push('stay'); }}>Stay open</MenuItem><MenuItem>Two</MenuItem>
    </Menu></div>);
    await userEvent.click(el('ib'));
    await expect.poll(() => !!menuOf('ib') && near(rect(menuOf('ib')).right, rect(el('ib')).right)).toBe(true);
    const m = menuOf('ib');
    expect([m.getAttribute('aria-label'), m.getAttribute('aria-labelledby')]).toEqual(['Row actions', null]);
    await userEvent.keyboard('{Enter}');
    expect([!!openMenu(), chosen.join()]).toEqual([true, 'stay']);
  });

  test('controlled: a click only asks; open decides; --menu-bg overrides one menu', async () => {
    const opens: boolean[] = [];
    let setOpen: (v: boolean) => void = () => {};
    function Controlled() {
      const [open, set] = React.useState(false); setOpen = set;
      return <Menu trigger={<button id="cb">Controlled</button>} open={open} onOpenChange={(v) => { opens.push(v); }} style={{ '--menu-bg': 'rgb(1, 2, 3)' } as React.CSSProperties}><MenuItem>One</MenuItem></Menu>;
    }
    await render(<Controlled />);
    await userEvent.click(el('cb'));
    expect([!!openMenu(), opens.join()]).toEqual([false, 'true']);
    React.act(() => setOpen(true));
    await expect.poll(() => menuOf('cb') && getComputedStyle(menuOf('cb')).backgroundColor).toBe('rgb(1, 2, 3)');
  });

  test('a new placement while open moves it there', async () => {
    const menu = (placement: 'bottom-start' | 'top-start') => <div style={{ paddingTop: '200px' }}><Menu placement={placement} trigger={<button id="pm">Move</button>}><MenuItem>One</MenuItem></Menu></div>;
    const { rerender } = await render(menu('bottom-start'));
    await userEvent.click(el('pm'));
    expect(menuOf('pm').dataset.side).toBe('bottom');
    await rerender(menu('top-start'));
    expect(menuOf('pm').dataset.side).toBe('top');
  });

  test('MenuSub: an item with aria-haspopup and a chevron; → opens its submenu at the end edge on its first item; ← closes it back on the item', async () => {
    await render(<Nested chosen={[]} />);
    await userEvent.click(el('nb'));
    await userEvent.keyboard('{ArrowDown}');
    const item = el('share');
    expect([focus(), item.getAttribute('aria-haspopup'), item.getAttribute('aria-expanded'), !!item.querySelector(':scope > span[aria-hidden]:last-child [data-icon]')]).toEqual(['Share', 'menu', 'false', true]);
    await userEvent.keyboard('{ArrowRight}');
    const panel = sub('share')!;
    expect([focus(), item.getAttribute('aria-expanded'), panel.getAttribute('role'), panel.matches(':popover-open')]).toEqual(['Email', 'true', 'menu', true]);
    expect(document.getElementById(panel.getAttribute('aria-labelledby')!)!.textContent).toBe('Share');
    expect([rect(panel).left >= rect(item).right - 8, near(rect(panel).top, rect(item).top)]).toEqual([true, true]);
    await userEvent.keyboard('{ArrowLeft}');
    expect([focus(), item.getAttribute('aria-expanded'), sub('share')]).toEqual(['Share', 'false', null]);
  });

  test('MenuSub at 320px: with no room on either side, both submenu levels stay on screen and the page doesn\'t scroll sideways (RF1)', async () => {
    await page.viewport(320, 640);
    try {
      await render(<Menu trigger={<Button id="nb">File</Button>}>
        <MenuSub id="share" icon="share" label="Share"><MenuItem>Email</MenuItem><MenuSub id="more" label="More apps"><MenuItem>Chat</MenuItem></MenuSub></MenuSub>
      </Menu>);
      await userEvent.click(el('nb'));
      await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}{ArrowRight}');
      await settle();
      const panels = [sub('share')!, sub('more')!];
      expect([focus(), ...panels.map((p) => rect(p).left >= -1 && rect(p).right <= 321), document.documentElement.scrollWidth <= 320]).toEqual(['Chat', true, true, true]);
    } finally { await page.viewport(900, 700); }
  });

  test('MenuSub: ↑ ↓ Home End and letters stay inside the submenu; Escape closes only the submenu, a second Escape the menu', async () => {
    await render(<Nested chosen={[]} />);
    await userEvent.click(el('nb'));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    const seen: string[] = [];
    for (const k of ['{ArrowDown}', '{ArrowDown}', '{ArrowDown}', '{End}', '{Home}', 'c', 'm', 'n']) { await userEvent.keyboard(k); seen.push(focus()); }
    expect(seen).toEqual(['Copy link', 'More apps', 'Email', 'More apps', 'Email', 'Copy link', 'More apps', 'More apps']);
    await userEvent.keyboard('{Escape}');
    expect([focus(), !!openMenu()]).toEqual(['Share', true]);
    await userEvent.keyboard('{Escape}');
    expect([focus(), !!openMenu()]).toEqual(['nb', false]);
  });

  test('MenuSub: choosing an item two levels down closes every menu and focus goes back to the button', async () => {
    const chosen: string[] = [];
    await render(<Nested chosen={chosen} />);
    await userEvent.click(el('nb'));
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{End}{ArrowRight}');
    expect(focus()).toBe('Chat');
    await userEvent.keyboard('{Enter}');
    expect([chosen.join(), !!openMenu(), focus()]).toEqual(['chat', false, 'nb']);
  });

  test('MenuSub: hovering the item opens it after a moment, a click opens it at once; moving to another item closes it', async () => {
    await render(<Nested chosen={[]} />);
    await userEvent.click(el('nb'));
    await userEvent.hover(el('share'));
    expect(sub('share')).toBe(null);
    await expect.poll(() => el('share').getAttribute('aria-expanded')).toBe('true');
    expect(focus()).toBe('Share');
    await userEvent.hover(sub('share')!.querySelector('[role="menuitem"]')!);
    await settle(250);
    expect([focus(), el('share').getAttribute('aria-expanded')]).toEqual(['Email', 'true']);
    await userEvent.hover(menuOf('nb').querySelector('[role="menuitem"]')!);
    await expect.poll(() => el('share').getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(el('share'));
    expect([el('share').getAttribute('aria-expanded'), focus()]).toEqual(['true', 'Email']);
  });

  test('MenuSub: a diagonal move toward the open submenu, across the items below its own, keeps it open; resting on another item closes it (the pointer\'s path, as native menus do)', async () => {
    await render(<Nested chosen={[]} />);
    await userEvent.click(el('nb'));
    await userEvent.click(el('share'));
    const share = rect(el('share')), more = rect(el('more'));
    const move = async (x: number, y: number) => {
      const t = document.elementFromPoint(x, y)!;
      t.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType: 'mouse', bubbles: true }));
      await settle(40);
    };
    // From the lower start of Share to More apps, two rows down in the submenu: the path crosses Close first.
    const from = { x: share.left + 24, y: share.bottom - 4 }, to = { x: more.left + 16, y: more.top + more.height / 2 };
    for (let k = 0; k <= 10; k++) await move(from.x + (to.x - from.x) * k / 10, from.y + (to.y - from.y) * k / 10);
    expect([el('share').getAttribute('aria-expanded'), focus()]).toEqual(['true', 'More apps']);
    // Resting on Close, the submenu goes after a moment.
    const close = [...menuOf('nb').querySelectorAll<HTMLElement>(':scope > [role="menuitem"]')].pop()!, c = rect(close);
    await move(c.left + 24, c.top + c.height / 2);
    expect(focus()).toBe('Close');
    await expect.poll(() => el('share').getAttribute('aria-expanded')).toBe('false');
  });

  test('MenuSub in rtl: ← opens it on the left, → closes it; the chevron points left', async () => {
    await render(<Nested chosen={[]} dir="rtl" />);
    await userEvent.click(el('nb'));
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    expect(sub('share')).toBe(null);
    await userEvent.keyboard('{ArrowLeft}');
    const item = el('share'), panel = sub('share')!;
    expect([focus(), rect(panel).right <= rect(item).left + 8]).toEqual(['Email', true]);
    expect(iconPoints(item.querySelector(':scope > span[aria-hidden]:last-child [data-icon]')!)).toBe('left');
    await userEvent.keyboard('{ArrowRight}');
    expect([focus(), sub('share')]).toEqual(['Share', null]);
  });

  test('MenuSub disabled: reachable, but → Enter and a click don\'t open it', async () => {
    await render(<Menu trigger={<Button id="db">More</Button>}><MenuItem>One</MenuItem><MenuSub id="ds" disabled label="Move to"><MenuItem>A</MenuItem></MenuSub></Menu>);
    await userEvent.click(el('db'));
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{Enter}');
    expect([focus(), el('ds').getAttribute('aria-disabled'), sub('ds')]).toEqual(['Move to', 'true', null]);
    el('ds').click();   // Playwright won't click an aria-disabled item
    await settle(50);
    expect(sub('ds')).toBe(null);
  });

  test('look: 4px padding, 8px corners, shadow-lg; 32px items, text-sm, 3px corners nested in the menu\'s, 16px icons', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    await settled();
    const m = menuOf('mb'), it = m.querySelector<HTMLElement>('[role="menuitem"]')!, s = getComputedStyle(m), i = getComputedStyle(it);
    expect([s.paddingTop, s.borderTopLeftRadius, it.offsetHeight, i.fontSize, i.borderTopLeftRadius]).toEqual(['4px', '8px', 32, '14px', '3px']);
    expect(s.boxShadow).toMatch(/10px 15px -3px/);
    expect(getComputedStyle(it.querySelector('[data-icon]')!).fontSize).toBe('16px');
  });

  test('a long label wraps inside a menu at most 320px wide (--menu-max-width), even under a narrow button (BH2)', async () => {
    const long = 'Move this conversation to the archive and stop notifications about it from now on';
    await render(<Menu trigger={<Button id="mw" size="sm">More</Button>}><MenuItem>Short</MenuItem><MenuItem id="ml">{long}</MenuItem></Menu>);
    await userEvent.click(el('mw'));
    await settled();
    const m = menuOf('mw'), short = m.querySelector<HTMLElement>('[role="menuitem"]')!, item = el('ml');
    expect([near(rect(m).width, 320), short.offsetHeight, item.offsetHeight > 32, item.scrollWidth <= item.clientWidth]).toEqual([true, 32, true, true]);
  });

  test('shortcut: shown as <kbd>, left out of the item\'s name, and given as aria-keyshortcuts; your own aria-keyshortcuts wins', async () => {
    await render(<Menu open trigger={<Button id="ks">More</Button>}>
      <MenuItem shortcut="⌘E">Edit</MenuItem>
      <MenuItem shortcut="Ctrl+Shift+P" aria-keyshortcuts="Control+Shift+KeyP">Palette</MenuItem>
      <MenuItem>Plain</MenuItem>
    </Menu>);
    const items = [...menuOf('ks').querySelectorAll<HTMLElement>('[role=menuitem]')];
    expect(items.map((i) => i.getAttribute('aria-keyshortcuts'))).toEqual(['Meta+E', 'Control+Shift+KeyP', null]);
    expect([items[0]!.querySelector('kbd')!.textContent, items[0]!.querySelector('kbd')!.getAttribute('aria-hidden')]).toEqual(['⌘E', 'true']);
    await expect.element(page.getByRole('menuitem', { name: 'Edit', exact: true })).toBeInTheDocument();
  });

  test(`shortcut as keys follows the platform: ["mod", "shift", "K"] is "⇧⌘K" (Meta) on an Apple device, modifiers in each platform's order, and "Ctrl+Shift+K" (Control) elsewhere`, async () => {
    const items = (id: string) => [...menuOf(id).querySelectorAll<HTMLElement>('[role=menuitem]')].map((i) => [i.querySelector('kbd')!.textContent, i.getAttribute('aria-keyshortcuts')]);
    const menu = (id: string) => <Menu open trigger={<Button id={id}>More</Button>}>
      <MenuItem shortcut={['mod', 'shift', 'K']}>Search</MenuItem>
      <MenuItem shortcut={['alt', 'up']}>Move up</MenuItem>
      <MenuItem shortcut={['mod', '+']}>Zoom in</MenuItem>
    </Menu>;
    const screen = await render(<SerupaProvider platform="other">{menu('kso')}</SerupaProvider>);
    expect(items('kso')).toEqual([['Ctrl+Shift+K', 'Control+Shift+K'], ['Alt+↑', 'Alt+ArrowUp'], ['Ctrl++', 'Control+Plus']]);
    await screen.unmount();
    await render(<SerupaProvider platform="apple">{menu('ksa')}</SerupaProvider>);
    expect(items('ksa')).toEqual([['⇧⌘K', 'Meta+Shift+K'], ['⌥↑', 'Alt+ArrowUp'], ['⌘+', 'Meta+Plus']]);
  });

  test('shortcut as keys: named keys written in lower case and the space bar are given to aria-keyshortcuts by their KeyboardEvent.key names, as they show', async () => {
    await render(<SerupaProvider platform="other"><Menu open trigger={<Button id="ksn">More</Button>}>
      <MenuItem shortcut={['shift', 'backspace']}>Delete word</MenuItem>
      <MenuItem shortcut={['mod', ' ']}>Play</MenuItem>
    </Menu></SerupaProvider>);
    const items = [...menuOf('ksn').querySelectorAll<HTMLElement>('[role=menuitem]')].map((i) => [i.querySelector('kbd')!.textContent, i.getAttribute('aria-keyshortcuts')]);
    expect(items).toEqual([['Shift+Backspace', 'Shift+Backspace'], ['Ctrl+Space', 'Control+Space']]);
  });

  test('keyShortcuts: Mac symbols written together, words with + or spaces, named keys, single letters upper case', () => {
    expect(['⌘K', '⌘⇧K', '⌥⌘I', 'Ctrl+Shift+P', 'ctrl + c', 'Alt F4', 'Cmd+Enter', '⇧Tab', 'Esc', '?', 'Delete'].map(keyShortcuts))
      .toEqual(['Meta+K', 'Meta+Shift+K', 'Alt+Meta+I', 'Control+Shift+P', 'Control+C', 'Alt+F4', 'Meta+Enter', 'Shift+Tab', 'Escape', '?', 'Delete']);
  });

  test('keyShortcuts: a last + or - is the key ("Ctrl++" is Control+Plus), hyphens separate ("Cmd-K"), "G then I" is two presses (CE1)', () => {
    expect(['Ctrl++', 'Ctrl+-', '⌘+', '+', 'Cmd-K', 'Ctrl-S', 'ctrl - shift - p', 'G then I', 'Ctrl+K then Ctrl+S', 'Shift+Plus'].map(keyShortcuts))
      .toEqual(['Control+Plus', 'Control+-', 'Meta+Plus', 'Plus', 'Meta+K', 'Control+S', 'Control+Shift+P', 'G I', 'Control+K Control+S', 'Shift+Plus']);
  });

  test('contrast: labels, shortcuts and group labels 4.5:1 (also highlighted), icons 3:1, in every theme', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    const still = document.createElement('style'); still.textContent = '* { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const m = menuOf('mb'), items = m.querySelectorAll<HTMLElement>('[role="menuitem"]'), first = items[0]!, second = items[1]!, del = items[items.length - 1]!;
    const c = (e: Element) => getComputedStyle(e).color, bgOf = (e: Element) => getComputedStyle(e).backgroundColor;
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = bgOf(m), checks: Array<[string, string, string, number]> = [];
      second.focus();
      checks.push(['label', c(first), bg, 4.5], ['shortcut', c(first.querySelector('kbd')!), bg, 4.5], ['group label', c(m.querySelector('[role=presentation]')!), bg, 4.5], ['delete', c(del), bg, 4.5]);
      first.focus();
      checks.push(['highlighted label', c(first), bgOf(first), 4.5], ['highlighted shortcut', c(first.querySelector('kbd')!), bgOf(first), 4.5], ['highlighted icon', c(first.querySelector(':scope > span[aria-hidden]:first-child')!), bgOf(first), 3]);
      del.focus();
      checks.push(['highlighted delete', c(del), bgOf(del), 4.5]);
      for (const [k, fg, back, min] of checks) { const r = contrast(fg, back); if (r < min) low.push(`${th} ${k} ${r.toFixed(2)}`); }
    }
    still.remove();
    expect(low).toEqual([]);
  });

  test('a checked item keeps its words readable on the brand tint, at rest, highlighted and held, in every theme', () => {
    // Laid one, two or three times over the menu (the item's three looks), as a mixed color.
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const checks: Array<[string, string, 1 | 2 | 3, number]> = [['label', 'var(--fg)', 3, 4.5], ['shortcut', 'var(--fg-secondary)', 1, 4.5], ['icon', 'var(--fg-secondary)', 3, 3], ['check', 'var(--fg-accent)', 3, 3]];
      for (const [k, fg, times, min] of checks) { const r = contrast(fg, tinted(times, '--accent-subtle', 'var(--bg-raised)')); if (r < min) low.push(`${th} ${k} ${r.toFixed(2)}`); }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('pressed: an item held down fills with pressed, one step past the highlight', async () => {
    await render(<Actions chosen={[]} />);
    await userEvent.click(el('mb'));
    const item = menuOf('mb').querySelectorAll<HTMLElement>('[role="menuitem"]')[1]!;
    await press(item, () => expect.poll(() => getComputedStyle(item).backgroundColor).toBe(color('var(--fill)')));
  });

  test('a Tooltip around the trigger: the button still gets aria-haspopup, opens the menu on click and keeps its own onClick and ref', async () => {
    const clicks: string[] = [], ref = React.createRef<HTMLButtonElement>();
    await render(<Menu trigger={<Tooltip content="More"><IconButton id="tb" ref={ref} icon="more_vert" label="More" hideTitle onClick={() => clicks.push('own')} /></Tooltip>}>
      <MenuItem>Edit</MenuItem>
    </Menu>);
    const b = el('tb');
    expect([b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded'), ref.current]).toEqual(['menu', 'false', b]);
    expect(b.getAttribute('aria-describedby')).toBe(document.querySelector('[role="tooltip"]')!.id);
    await userEvent.click(b);
    await expect.poll(() => openMenu()).toBeTruthy();
    expect([b.getAttribute('aria-expanded'), b.getAttribute('aria-controls'), clicks]).toEqual(['true', openMenu()!.id, ['own']]);
    expect(openMenu()!.getAttribute('aria-labelledby')).toBe(b.id);
  });

  test('your onClick and onKeyDown run first, on the button, the items and a submenu, and preventDefault stops the menu; a menu with no items takes focus itself', async () => {
    const calls: string[] = [];
    const stop = (n: string) => (e: React.SyntheticEvent) => { calls.push(n); e.preventDefault(); };
    const note = (n: string) => () => { calls.push(n); };
    await render(<div>
      <Menu trigger={<Button id="sb" onClick={stop('btn-click')} onKeyDown={stop('btn-key')}>Stopped</Button>}><MenuItem>One</MenuItem></Menu>
      <Menu trigger={<Button id="hb">Handlers</Button>}>
        <MenuItem id="it" onClick={note('it-click')} onKeyDown={stop('it-key')} onSelect={note('it-select')}>Item</MenuItem>
        <MenuSub id="sub" label="More" onClick={stop('sub-click')} onKeyDown={stop('sub-key')}><MenuItem>Inner</MenuItem></MenuSub>
      </Menu>
      <Menu trigger={<Button id="eb">Empty</Button>}>{null}</Menu>
    </div>);
    await userEvent.click(el('sb'));
    el('sb').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect([el('sb').getAttribute('aria-expanded'), calls.join()]).toEqual(['false', 'btn-click,btn-key']);
    calls.length = 0;
    await userEvent.click(el('hb'));
    await expect.poll(() => focus()).toBe('Item');
    await userEvent.keyboard('{Enter}');
    expect([el('hb').getAttribute('aria-expanded'), calls.join()]).toEqual(['true', 'it-key']);
    el('sub').focus();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.click(el('sub'));
    expect(el('sub').getAttribute('aria-expanded')).toBe('false');
    expect(calls).toEqual(expect.arrayContaining(['sub-key', 'sub-click']));
    await userEvent.click(el('it'));
    expect(calls).toEqual(expect.arrayContaining(['it-click', 'it-select']));
    await expect.poll(() => el('hb').getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(el('eb'));
    await expect.poll(() => document.activeElement).toBe(menuOf('eb'));
  });

  test('MenuCheckboxItem: role menuitemcheckbox with aria-checked and a check after the label while on; choosing flips it, tells onCheckedChange and closes the menu; ↓ reaches it; the state is the parent\'s (checked), so one the parent doesn\'t change stays', async () => {
    const asks: boolean[] = [];
    function View() {
      const [grid, setGrid] = React.useState(false), [rulers, setRulers] = React.useState(true);
      return <Menu trigger={<Button id="vb">View</Button>}>
        <MenuItem>Zoom in</MenuItem>
        <MenuCheckboxItem checked={grid} onCheckedChange={(v) => { asks.push(v); setGrid(v); }}>Show grid</MenuCheckboxItem>
        <MenuCheckboxItem checked={rulers} onCheckedChange={setRulers} shortcut="⌘R">Rulers</MenuCheckboxItem>
        <MenuCheckboxItem checked={false} onSelect={(e) => e.preventDefault()}>Locked</MenuCheckboxItem>
      </Menu>;
    }
    await render(<View />);
    const items = () => [...menuOf('vb').querySelectorAll<HTMLElement>('[role^="menuitem"]')];
    const state = () => items().map((x) => x.getAttribute('role')!.replace('menuitem', '') + ':' + x.getAttribute('aria-checked'));
    const ticks = () => items().map((x) => { const c = x.querySelector('[data-icon="check"]'); return c ? getComputedStyle(c).visibility : '-'; });
    await userEvent.click(el('vb'));
    expect(state()).toEqual([':null', 'checkbox:false', 'checkbox:true', 'checkbox:false']);
    expect(ticks()).toEqual(['-', 'hidden', 'visible', 'hidden']);
    expect(items()[2]!.getAttribute('aria-keyshortcuts')).toBe('Meta+R');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement!.textContent).toBe('Show grid');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => openMenu()).toBe(undefined);
    expect(asks).toEqual([true]);
    await userEvent.click(el('vb'));
    expect(state()).toEqual([':null', 'checkbox:true', 'checkbox:true', 'checkbox:false']);
    await userEvent.click(items()[2]!);
    await userEvent.click(el('vb'));
    expect(state()[2]).toBe('checkbox:false');
    await userEvent.click(items()[3]!);
    expect([!!openMenu(), state()[3]]).toEqual([true, 'checkbox:false']);
  });

  test('MenuRadioGroup: a group named by its label, MenuRadioItems with role menuitemradio and aria-checked on the chosen one; choosing one tells onValueChange and moves the check', async () => {
    const asks: string[] = [];
    function Sort() {
      const [by, setBy] = React.useState('name');
      return <Menu trigger={<Button id="sb">Sort</Button>}>
        <MenuRadioGroup label="Sort by" value={by} onValueChange={(v) => { asks.push(v); setBy(v); }}>
          <MenuRadioItem value="name">Name</MenuRadioItem>
          <MenuRadioItem value="date">Date</MenuRadioItem>
          <MenuRadioItem value="size" disabled>Size</MenuRadioItem>
        </MenuRadioGroup>
      </Menu>;
    }
    await render(<Sort />);
    const radios = () => [...menuOf('sb').querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    await userEvent.click(el('sb'));
    const g = menuOf('sb').querySelector('[role="group"]')!;
    expect(document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent).toBe('Sort by');
    expect(radios().map((x) => x.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false']);
    expect(document.activeElement!.textContent).toBe('Name');
    await userEvent.click(radios()[1]!);
    await userEvent.click(el('sb'));
    expect(radios().map((x) => x.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
    radios()[2]!.click();
    expect([asks, radios()[2]!.getAttribute('aria-checked')]).toEqual([['date'], 'false']);
  });

  test('L8E112: choosing the MenuRadioItem that is chosen already closes the menu but calls no onValueChange', async () => {
    const asks: string[] = [];
    await render(<Menu trigger={<Button id="rs">Sort</Button>}>
      <MenuRadioGroup label="Sort by" value="name" onValueChange={(v) => asks.push(v)}>
        <MenuRadioItem value="name">Name</MenuRadioItem>
        <MenuRadioItem value="date">Date</MenuRadioItem>
      </MenuRadioGroup>
    </Menu>);
    await userEvent.click(el('rs'));
    await userEvent.keyboard('{Enter}');
    expect([el('rs').getAttribute('aria-expanded'), asks]).toEqual(['false', []]);
  });

  test('Space on a MenuCheckboxItem or MenuRadioItem changes it and keeps the menu open on it, so several settings take one trip; Enter and a click still close (APG)', async () => {
    const asks: string[] = [];
    function View() {
      const [grid, setGrid] = React.useState(false), [by, setBy] = React.useState('name');
      return <Menu trigger={<Button id="sp">View</Button>}>
        <MenuCheckboxItem checked={grid} onCheckedChange={(v) => { asks.push('grid:' + v); setGrid(v); }}>Show grid</MenuCheckboxItem>
        <MenuRadioGroup label="Sort by" value={by} onValueChange={(v) => { asks.push('sort:' + v); setBy(v); }}>
          <MenuRadioItem value="name">Name</MenuRadioItem>
          <MenuRadioItem value="date">Date</MenuRadioItem>
        </MenuRadioGroup>
      </Menu>;
    }
    await render(<View />);
    const checked = () => [...menuOf('sp').querySelectorAll<HTMLElement>('[aria-checked]')].map((x) => x.getAttribute('aria-checked')).join();
    el('sp').focus();
    await userEvent.keyboard('{Enter}');
    expect(document.activeElement!.textContent).toBe('Show grid');
    await userEvent.keyboard(' ');
    expect([el('sp').getAttribute('aria-expanded'), document.activeElement!.textContent, checked()]).toEqual(['true', 'Show grid', 'true,true,false']);
    await userEvent.keyboard('{ArrowDown}{ArrowDown} ');
    expect([el('sp').getAttribute('aria-expanded'), document.activeElement!.textContent, checked()]).toEqual(['true', 'Date', 'true,false,true']);
    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect([el('sp').getAttribute('aria-expanded'), asks]).toEqual(['false', ['grid:true', 'sort:date', 'sort:name']]);
  });

  test('L8E80: an item hidden by CSS or the hidden attribute is skipped by the arrows, Home, End and on open, so focus never sticks', async () => {
    await render(<Menu trigger={<Button id="hb">More</Button>}>
      <MenuItem hidden>Gone first</MenuItem>
      <MenuItem>One</MenuItem>
      <MenuItem style={{ display: 'none' }}>Gone</MenuItem>
      <MenuItem>Two</MenuItem>
      <MenuItem hidden>Gone last</MenuItem>
    </Menu>);
    await userEvent.click(el('hb'));
    const seen = [focus()];
    for (const k of ['{ArrowDown}', '{ArrowDown}', '{ArrowUp}', '{End}', '{Home}', '{ArrowUp}']) { await userEvent.keyboard(k); seen.push(focus()); }
    expect(seen).toEqual(['One', 'Two', 'One', 'Two', 'Two', 'One', 'Two']);
  });
});

describe('ContextMenu', () => {
  function Area({ chosen, ...p }: { chosen: string[]; disabled?: boolean; onOpenChange?: (open: boolean, d: { reason: string }) => void }) {
    return <>
      <button id="before">Before</button>
      <ContextMenu aria-label="File actions" {...p} target={<div id="area" tabIndex={0} style={{ width: '300px', height: '200px', margin: '40px' }}>Report.pdf</div>}>
        <MenuItem onSelect={() => chosen.push('open')}>Open</MenuItem>
        <MenuItem onSelect={() => chosen.push('rename')}>Rename</MenuItem>
        <MenuItem destructive onSelect={() => chosen.push('delete')}>Delete</MenuItem>
      </ContextMenu>
    </>;
  }

  test('the panel takes the other HTML attributes and a ref: id, data-testid, aria-describedby, and an onKeyDown that runs first (GJ2)', async () => {
    const ref = React.createRef<HTMLDivElement>();
    const keys: string[] = [];
    await render(<><p id="hint">Hint</p><ContextMenu ref={ref} id="file-acts" data-testid="file-menu" aria-label="File actions" aria-describedby="hint" onKeyDown={(e) => keys.push(e.key)}
      target={<div id="area" tabIndex={0}>Report.pdf</div>}>
      <MenuItem>Open</MenuItem><MenuItem>Rename</MenuItem>
    </ContextMenu></>);
    const r = rect(el('area'));
    el('area').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5, button: 2 }));
    const m = document.querySelector<HTMLElement>('[data-testid="file-menu"]')!;
    expect([ref.current === m, m.id, m.getAttribute('role'), m.getAttribute('aria-describedby')]).toEqual([true, 'file-acts', 'menu', 'hint']);
    await expect.poll(() => focus()).toBe('Open');
    await userEvent.keyboard('{ArrowDown}');
    expect([keys, focus()]).toEqual([['ArrowDown'], 'Rename']);
  });

  test('a right-click opens a role="menu" named by aria-label at the pointer, focus on the first item; the browser\'s menu is kept away', async () => {
    await render(<Area chosen={[]} />);
    const r = rect(el('area'));
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 50, clientY: r.top + 60, button: 2 });
    el('area').dispatchEvent(ev);
    await expect.poll(() => focus()).toBe('Open');
    const m = openMenu()!;
    expect([ev.defaultPrevented, m.getAttribute('aria-label'), focus()]).toEqual([true, 'File actions', 'Open']);
    const mr = rect(m);
    expect(near(mr.left, r.left + 50) && mr.top >= r.top + 60 && mr.top <= r.top + 60 + 8).toBe(true);
  });

  // Safari on an iPhone sends no contextmenu for a long press; Chrome on Android does.
  test('a finger held on the area opens it there, and lifting it isn\'t a tap on the area; a short press, one that moves and one on a field don\'t', async () => {
    await render(<ContextMenu aria-label="File actions" target={<div id="area" style={{ width: '300px', height: '200px' }}>Report.pdf <input id="field" aria-label="Name" /></div>}><MenuItem>Open</MenuItem></ContextMenu>);
    const r = rect(el('area')), x = r.left + 50, y = r.top + 60;
    const point = (type: string, dx = 0, on = el('area')) => on.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType: 'touch', isPrimary: true, pointerId: 5, clientX: x + dx, clientY: y }));
    const lift = () => { const e = new Event('touchend', { bubbles: true, cancelable: true }); el('area').dispatchEvent(e); return e.defaultPrevented; };
    const wait = () => new Promise((done) => setTimeout(done, holdTime + 100));
    point('pointerdown'); point('pointerup');
    expect(lift()).toBe(false);
    await wait();
    point('pointerdown'); point('pointermove', 20);
    await wait();
    point('pointerup');
    point('pointerdown', 0, el('field'));
    await wait();
    point('pointerup', 0, el('field'));
    expect(openMenu()).toBe(undefined);
    point('pointerdown'); point('pointermove', 4);
    await expect.poll(() => focus()).toBe('Open');
    const m = rect(openMenu()!);
    expect(near(m.left, x) && m.top >= y && m.top <= y + 8).toBe(true);
    point('pointerup');
    expect([lift(), openMenu() !== undefined]).toEqual([true, true]);
  });

  test('after a long press opened it, a right-click with a mouse opens it again', async () => {
    await render(<ContextMenu aria-label="File actions" target={<div id="area" style={{ width: '300px', height: '200px' }}>Report.pdf</div>}><MenuItem>Open</MenuItem></ContextMenu>);
    const r = rect(el('area')), x = r.left + 50, y = r.top + 60;
    const point = (type: string) => el('area').dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType: 'touch', isPrimary: true, pointerId: 5, clientX: x, clientY: y }));
    point('pointerdown');
    await expect.poll(() => focus()).toBe('Open');
    point('pointerup');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => openMenu()).toBe(undefined);
    await userEvent.click(el('area'), { button: 'right' });
    await expect.poll(() => focus()).toBe('Open');
  });

  test('held on a target inside another\'s, only the inner menu opens, and its app hears of one contextmenu', async () => {
    const seen: string[] = [];
    await render(<ContextMenu aria-label="Outer" target={<div style={{ padding: '40px' }}><ContextMenu aria-label="Inner" target={<div id="inner" onContextMenu={() => seen.push('inner')}>Row</div>}><MenuItem>Row action</MenuItem></ContextMenu></div>}><MenuItem>Table action</MenuItem></ContextMenu>);
    const r = rect(el('inner'));
    el('inner').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true, pointerType: 'touch', isPrimary: true, pointerId: 5, clientX: r.left + 5, clientY: r.top + 5 }));
    await expect.poll(() => focus()).toBe('Row action');
    await new Promise((done) => setTimeout(done, 200));
    expect([seen, openMenu()!.getAttribute('aria-label')]).toEqual([['inner'], 'Inner']);
  });

  test('Shift+F10 or the Menu key on the focused area opens it at the area\'s lower corner; Escape closes it and focus goes back', async () => {
    await render(<Area chosen={[]} />);
    el('area').focus();
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    await expect.poll(() => [!!openMenu(), focus()]).toEqual([true, 'Open']);
    expect(near(rect(openMenu()!).left, rect(el('area')).left)).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => [openMenu(), document.activeElement!.id]).toEqual([undefined, 'area']);
    await userEvent.keyboard('{ContextMenu}');
    await expect.poll(() => focus()).toBe('Open');
  });

  test('Menu\'s keys work in it; choosing an item runs onSelect, closes it and puts focus back; a click outside closes it', async () => {
    const chosen: string[] = [];
    await render(<Area chosen={chosen} />);
    el('area').focus();
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    await expect.poll(() => focus()).toBe('Open');
    await userEvent.keyboard('{ArrowDown}');
    expect(focus()).toBe('Rename');
    await userEvent.keyboard('d');
    expect(focus()).toBe('Delete');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => [chosen.join(), openMenu(), document.activeElement!.id]).toEqual(['delete', undefined, 'area']);
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    await expect.poll(() => !!openMenu()).toBe(true);
    await userEvent.click(el('before'));
    await expect.poll(() => openMenu()).toBeUndefined();
  });

  test('open from the start, before any right-click: the menu shows at the target\'s top corner, its first item focused', async () => {
    await render(<ContextMenu aria-label="File actions" open target={<div id="area" style={{ width: '300px', height: '200px', margin: '40px' }}>Report.pdf</div>}>
      <MenuItem>Open</MenuItem>
      <MenuItem>Rename</MenuItem>
    </ContextMenu>);
    const menu = () => document.querySelector<HTMLElement>('[role="menu"]')!;
    await expect.poll(() => menu().matches(':popover-open')).toBe(true);
    const area = document.getElementById('area')!.getBoundingClientRect(), m = menu().getBoundingClientRect();
    expect([Math.abs(m.top - area.top) < 12, Math.abs(m.left - area.left) < 12, document.activeElement?.textContent]).toEqual([true, true, 'Open']);
  });

  test('opened from outside again after the target moved: at the target\'s corner where it is now, not where it was', async () => {
    const Moving = ({ open, top }: { open: boolean; top: number }) => <ContextMenu aria-label="File actions" open={open}
      target={<div id="area" style={{ width: '300px', height: '100px', marginTop: top + 'px' }}>Report.pdf</div>}><MenuItem>Open</MenuItem></ContextMenu>;
    const r = await render(<Moving open top={20} />);
    const menu = () => document.querySelector<HTMLElement>('[role="menu"]')!;
    const near = () => Math.abs(menu().getBoundingClientRect().top - document.getElementById('area')!.getBoundingClientRect().top) < 12;
    await expect.poll(() => menu().matches(':popover-open') && near()).toBe(true);
    await r.rerender(<Moving open={false} top={20} />);
    await expect.poll(() => menu().matches(':popover-open')).toBe(false);
    await r.rerender(<Moving open={false} top={260} />);
    await r.rerender(<Moving open top={260} />);
    await expect.poll(() => menu().matches(':popover-open')).toBe(true);
    await expect.poll(near).toBe(true);
  });

  test('ContextMenu onOpenChange says why: trigger (right-click or keys), select, escape, outside', async () => {
    const why: string[] = [];
    await render(<Area chosen={[]} onOpenChange={(v, d) => why.push((v ? 'open ' : 'shut ') + d.reason)} />);
    const keysOpen = async () => { el('area').focus(); await userEvent.keyboard('{Shift>}{F10}{/Shift}'); await expect.poll(() => !!openMenu()).toBe(true); };
    await keysOpen();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => openMenu()).toBe(undefined);
    await keysOpen();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => openMenu()).toBe(undefined);
    await keysOpen();
    await userEvent.click(el('before'));
    await expect.poll(() => openMenu()).toBe(undefined);
    expect(why).toEqual(['open trigger', 'shut select', 'open trigger', 'shut escape', 'open trigger', 'shut outside']);
  });

  test('disabled: the browser keeps its own menu and the keys do nothing; the target\'s own onContextMenu runs first and can stop it', async () => {
    await render(<Area chosen={[]} disabled />);
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 60, clientY: 60 });
    el('area').dispatchEvent(ev);
    el('area').focus();
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    await settle();
    expect([ev.defaultPrevented, openMenu()]).toEqual([false, undefined]);
    const seen: string[] = [];
    await render(<ContextMenu aria-label="Own" target={<div id="own" onContextMenu={(e) => { seen.push('own'); e.preventDefault(); }}>Own</div>}><MenuItem>One</MenuItem></ContextMenu>);
    el('own').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }));
    await settle();
    expect([seen.join(), openMenu()]).toEqual(['own', undefined]);
  });

  test('the menu scales in from the point on its edge facing the trigger, level with the trigger\'s centre (EO1)', async () => {
    await render(<div style={{ padding: '40px 120px' }}><Menu trigger={<Button id="mo">Actions</Button>}><MenuItem>Edit</MenuItem><MenuItem>Duplicate</MenuItem></Menu></div>);
    await userEvent.click(el('mo'));
    const m = document.querySelector('[role=menu]') as HTMLElement, b = el('mo').getBoundingClientRect(), r = m.getBoundingClientRect();
    const [x, y] = getComputedStyle(m).transformOrigin.split(' ').map(parseFloat);
    expect([m.dataset.side, Math.round(y!), Math.abs(r.left + x! - (b.left + b.width / 2)) <= 1]).toEqual(['bottom', 0, true]);
  });
});

describe('Menu: motion (DZ1)', () => {
  const ms = (a: Animation) => Number(a.effect!.getComputedTiming().duration);
  const runs = (e: Element) => e.getAnimations().filter((a) => a instanceof CSSTransition && /^(opacity|scale)$/.test(a.transitionProperty)).map((a) => [(a as CSSTransition).transitionProperty, ms(a)]).sort();
  // Kept in the top layer while it fades only where overlay can be held (Chromium); elsewhere it closes at once.
  const holds = () => CSS.supports('overlay', 'auto');
  test('opens with a transition and fades and shrinks out faster, its items kept (inert) until the fade ends; focus is back at once', async () => {
    await withMotion(async () => {
      await render(<Actions chosen={[]} />);
      // Each look is taken as the menu's transitions start, not after the click returns: a click is a round trip
      // through the driver, and on a busy runner the 150ms open or 100ms fade can be over by then.
      let opening: unknown[] | undefined, closing: unknown[] | undefined;
      const look = (e: Event) => {
        const t = e.target as HTMLElement;
        if (t.getAttribute('role') !== 'menu') return;
        if (!t.inert) opening ??= [runs(t), t.getAnimations().some((a) => a instanceof CSSAnimation)];
        else closing ??= [getComputedStyle(t).display, t.inert, t.querySelectorAll('[role="menuitem"]').length, runs(t)];
      };
      document.addEventListener('transitionrun', look, true);
      try {
        await userEvent.click(el('mb'));
        const m = menuOf('mb');
        await expect.poll(() => opening).toBeDefined();
        expect(opening).toEqual([[['opacity', 150], ['scale', 150]], false]);
        await settled(m, { subtree: true });
        expect([getComputedStyle(m).opacity, getComputedStyle(m).scale]).toEqual(['1', 'none']);
        await userEvent.click(el('mb'));
        expect([openMenu(), document.activeElement]).toEqual([undefined, el('mb')]);
        if (!holds()) { expect(getComputedStyle(m).display).toBe('none'); return; }
        await expect.poll(() => closing).toBeDefined();
        expect(closing).toEqual(['block', true, 5, [['opacity', 100], ['scale', 100]]]);
        await settled(m, { subtree: true });
        await expect.poll(() => m.querySelectorAll('[role="menuitem"]').length).toBe(0);
        expect(getComputedStyle(m).display).toBe('none');
      } finally { document.removeEventListener('transitionrun', look, true); }
    });
  });

  test('opening, the items arrive with the menu as one: no item waits or moves on its own', async () => {
    await withMotion(async () => {
      await render(<Actions chosen={[]} />);
      await userEvent.click(el('mb'));
      const m = menuOf('mb'), items = [...m.querySelectorAll('[role="menuitem"]')];
      const moves = (e: Element) => e.getAnimations().map((a) => (a as CSSTransition).transitionProperty).filter((p) => p === 'opacity' || p === 'translate');
      expect(items.flatMap(moves)).toEqual([]);
      expect(items.map((i) => getComputedStyle(i).transitionDelay)).toEqual(items.map(() => '0s'));
      await settled(m, { subtree: true });
      expect(items.map((i) => disabledLook(i) === 'neutral')).toEqual([false, false, true, false, false]);   // Archive is disabled
    });
  });

  test('a submenu open when its item is chosen fades out with its menu; one open on arrival is there from the first frame; ContextMenu fades out too', async () => {
    // Each menu's fade is read as its transitions start, not after the click returns: on a busy runner the 100ms fade
    // can be over by then (as in the test above).
    const closing = new Map<Element, unknown[]>();
    const look = (e: Event) => {
      const t = e.target as HTMLElement;
      if (t.getAttribute('role') === 'menu' && t.inert && !closing.has(t)) closing.set(t, [runs(t), getComputedStyle(t).display, t.querySelectorAll('[role="menuitem"]').length]);
    };
    document.addEventListener('transitionrun', look, true);
    try { await withMotion(async () => {
      await render(<Nested chosen={[]} />);
      await userEvent.click(el('nb'));
      await userEvent.click(el('share'));
      const s = sub('share')!;
      await expect.poll(() => s.hidden).toBe(false);
      expect(el('share').getAttribute('aria-expanded')).toBe('true');
      const m = menuOf('nb');
      await settled(m, { subtree: true });
      await userEvent.click(page.getByRole('menuitem', { name: 'Email' }));
      expect([openMenu(), s.hidden]).toEqual([undefined, true]);
      if (holds()) {
        const fade = [['opacity', 100], ['scale', 100]];
        await expect.poll(() => [closing.get(m)?.[0], closing.get(s)?.slice(0, 2)]).toEqual([fade, [fade, 'block']]);
        await settled(m, { subtree: true });
      }
      await expect.poll(() => m.querySelectorAll('[role="menuitem"]').length).toBe(0);

      await render(<Menu defaultOpen trigger={<Button id="marr">Actions</Button>}><MenuItem>Edit</MenuItem></Menu>);
      await expect.poll(() => !menuOf('marr').hidden).toBe(true);
      expect([menuOf('marr').getAnimations().length, getComputedStyle(menuOf('marr')).opacity]).toEqual([0, '1']);

      await render(<ContextMenu aria-label="Card actions" target={<div id="ctx" style={{ width: 200, height: 100 }}>Card</div>}><MenuItem>Rename</MenuItem></ContextMenu>);
      await userEvent.click(el('ctx'), { button: 'right' });
      const c = openMenu()!;
      await settled(c, { subtree: true });
      await userEvent.click(el('ctx'), { position: { x: 4, y: 4 } });
      expect(c.hidden).toBe(true);
      if (holds()) await expect.poll(() => [c.inert, closing.get(c)?.[0], closing.get(c)?.[2]]).toEqual([true, [['opacity', 100], ['scale', 100]], 1]);
    }); } finally { document.removeEventListener('transitionrun', look, true); }
  });

  test('from the keyboard (KW1): opened by Enter, a submenu by ArrowRight, both are there at once; Escape takes each away at once', async () => {
    await withMotion(async () => {
      await render(<Nested chosen={[]} />);
      el('nb').focus();
      await userEvent.keyboard('{Enter}');
      const m = menuOf('nb');
      expect([m.hidden, m.getAnimations().length, getComputedStyle(m).opacity]).toEqual([false, 0, '1']);
      el('share').focus();
      await userEvent.keyboard('{ArrowRight}');
      const s = sub('share')!;
      await expect.poll(() => s.hidden).toBe(false);
      expect([s.getAnimations().length, getComputedStyle(s).opacity]).toEqual([0, '1']);
      await userEvent.keyboard('{Escape}');
      expect([s.hidden, getComputedStyle(s).display, s.getAnimations().length, m.hidden]).toEqual([true, 'none', 0, false]);
      await userEvent.keyboard('{Escape}');
      expect([m.hidden, getComputedStyle(m).display, m.getAnimations().length, m.querySelectorAll('[role="menuitem"]').length]).toEqual([true, 'none', 0, 0]);
    });
  });

  test('L8E104: the <dialog> it sits in closing closes it, so it is not open again when the dialog reopens', async () => {
    await render(<dialog id="l8e104d"><Menu trigger={<Button id="l8e104t">Actions</Button>}><MenuItem>Rename</MenuItem></Menu></dialog>);
    const d = document.getElementById('l8e104d') as HTMLDialogElement;
    d.showModal();
    await userEvent.click(document.getElementById('l8e104t')!);
    d.close();
    // The close event comes in a task after close().
    await new Promise((r) => setTimeout(r, 50));
    d.showModal();
    expect([document.getElementById('l8e104t')!.getAttribute('aria-expanded'), document.querySelectorAll('[role="menu"]:popover-open').length]).toEqual(['false', 0]);
    d.close();
  });
});

describe('Menu inside a shadow root (GR60)', () => {
  test('ArrowDown and ArrowUp move from the item that has focus, not always to the first', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Menu trigger={<Button>Shadow</Button>}><MenuItem>One</MenuItem><MenuItem>Two</MenuItem><MenuItem>Three</MenuItem></Menu>, { container: inner });
      const root = host.shadowRoot!;
      root.querySelector<HTMLElement>('button')!.click();
      await expect.poll(() => root.activeElement?.textContent).toBe('One');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowDown}');
      expect(root.activeElement?.textContent).toBe('Three');
      await userEvent.keyboard('{ArrowUp}');
      expect(root.activeElement?.textContent).toBe('Two');
    } finally { host.remove(); }
  });
});

describe('Menu: the check', () => {
  test('a checkable item\'s check is at the end of the row in the brand color, after its shortcut; shortcuts line up with those of items without one', async () => {
    await render(<Menu defaultOpen trigger={<Button>View</Button>}>
      <MenuItem shortcut="⌘N">New</MenuItem>
      <MenuCheckboxItem checked shortcut="⌘R">Rulers</MenuCheckboxItem>
      <MenuCheckboxItem checked={false}>Grid</MenuCheckboxItem>
    </Menu>);
    const [plain, on, off] = [...openMenu()!.querySelectorAll<HTMLElement>('[role^="menuitem"]')], r = (e: Element) => e.getBoundingClientRect();
    const check = on!.querySelector('[data-icon="check"]')!;
    expect(getComputedStyle(check).color).toBe(color('var(--fg-accent)'));
    expect([r(on!).right - r(check).right, r(off!).right - r(off!.querySelector('[data-icon="check"]')!).right].map(Math.round)).toEqual([8, 8]);
    expect(r(on!.querySelector('kbd')!).right).toBeLessThan(r(check).left);
    expect(Math.round(r(plain!.querySelector('kbd')!).right)).toBe(Math.round(r(on!.querySelector('kbd')!).right));
  });
});

describe('Menu labels line up', () => {
  // where each label's text starts: the first letter of every item, and of each group's heading (found by the group's name)
  const textLeft = (l: Element) => { const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT, (n) => n.textContent!.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP).nextNode()!; const r = document.createRange(); r.selectNodeContents(w); return Math.round(r.getBoundingClientRect().left); };
  const lefts = (m: Element) => [...m.querySelectorAll<HTMLElement>(':scope > [role^="menuitem"], :scope > [role="group"], :scope > [role="group"] > [role^="menuitem"]')]
    .map((l) => textLeft(l.getAttribute('role') === 'group' ? document.getElementById(l.getAttribute('aria-labelledby')!)! : l));
  test('items without an icon keep its space, so every label (and group heading) starts in one column; a menu with neither keeps its plain inset; a submenu works out its own', async () => {
    await render(<div>
      <Menu defaultOpen trigger={<Button>Mixed</Button>}>
        <MenuItem icon="content_copy">Copy</MenuItem>
        <MenuItem>Paste</MenuItem>
        <MenuGroup label="View"><MenuCheckboxItem checked>Show grid</MenuCheckboxItem><MenuItem icon="zoom_in">Zoom in</MenuItem><MenuItem>Reset</MenuItem></MenuGroup>
        <MenuSub label="More"><MenuItem>Rename</MenuItem><MenuItem>Archive</MenuItem></MenuSub>
      </Menu>
    </div>);
    const m = openMenu()!;
    const all = lefts(m);
    expect(all).toEqual(Array(7).fill(all[0]));
    // The label column is past an icon, 16px with the 8px gap, after the 8px inset. Checks are at the end, so they take no room there.
    expect(all[0]! - Math.round(m.querySelector<HTMLElement>('[role="menuitem"]')!.getBoundingClientRect().left)).toBe(8 + 24);
    // The submenu has no icons or checks: its labels sit at the plain inset.
    await userEvent.keyboard('{End}{ArrowRight}');
    const sub = [...document.querySelectorAll<HTMLElement>('[role="menu"]')].find((x) => x !== m && !x.hidden)!;
    await expect.poll(() => !!sub && sub.matches(':popover-open')).toBe(true);
    const item = sub.querySelector<HTMLElement>('[role="menuitem"]')!;
    expect(lefts(sub).map((l) => l - Math.round(item.getBoundingClientRect().left))).toEqual([8, 8]);
  });

  test('an item\'s corners nest in the menu\'s: its radius less the gap around the item, with the default corners and with data-radius="round" (GR269)', async () => {
    const nest = (outer: Element, inner: Element) => { const o = getComputedStyle(outer), i = getComputedStyle(inner); return [parseFloat(i.borderStartStartRadius), Math.max(0, parseFloat(o.borderStartStartRadius) - (inner.getBoundingClientRect().left - outer.getBoundingClientRect().left))]; };
    await render(<div id="mn-host"><Menu defaultOpen trigger={<Button id="mn-t">More</Button>}><MenuItem id="mn-a" onSelect={() => {}}>Action</MenuItem></Menu></div>);
    const menu = el('mn-a').closest('[role=menu]')!;
    expect(nest(menu, el('mn-a'))).toEqual([3, 3]);
    el('mn-host').setAttribute('data-radius', 'round');
    const [r, want] = nest(menu, el('mn-a'));
    expect([r, r]).toEqual([want, 11]);
  });
});

describe('Menu: a link item whose onClick prevents the default (C26)', () => {
  test('keeps the menu open, as a plain item does', async () => {
    const chosen: string[] = [];
    await render(<Menu trigger={<Button id="pd">Open</Button>}>
      <MenuItem href="#stay" id="pd-l" onClick={(e) => e.preventDefault()} onSelect={() => chosen.push('l')}>Stay</MenuItem>
    </Menu>);
    await userEvent.click(el('pd'));
    await userEvent.click(el('pd-l'));
    expect([chosen.join(), el('pd').getAttribute('aria-expanded'), location.hash]).toEqual(['l', 'true', '']);
  });

  test('a trigger that is aria-disabled (a loading Button, or one disabled with a reason) stays closed on a click and on the arrows', async () => {
    await render(<>
      <Menu trigger={<Button id="ld" loading>Actions</Button>}><MenuItem>One</MenuItem></Menu>
      <Menu trigger={<Button id="dr" disabled disabledReason="Wait">More</Button>}><MenuItem>Two</MenuItem></Menu>
      <Menu trigger={<button id="ad" type="button" aria-disabled="true">Plain</button>}><MenuItem>Three</MenuItem></Menu>
    </>);
    for (const id of ['ld', 'dr', 'ad']) {
      el(id).click();
      el(id).focus();
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowUp}');
      expect([id, el(id).getAttribute('aria-expanded')]).toEqual([id, 'false']);
    }
  });

  test('controlled open that the app keeps true: Escape leaves focus in the menu, not on the button', async () => {
    await render(<Menu open onOpenChange={() => {}} trigger={<Button id="ctrl">Actions</Button>}><MenuItem id="ci">One</MenuItem></Menu>);
    el('ci').focus();
    await userEvent.keyboard('{Escape}');
    expect(document.activeElement).toBe(el('ci'));
  });
});


describe('an empty group label', () => {
  test("'' or false is no label: the group isn't named by an empty heading", async () => {
    await render(<Menu defaultOpen trigger={<Button>Actions</Button>}><MenuGroup label=""><MenuItem>Delete</MenuItem></MenuGroup></Menu>);
    const group = page.getByRole('group');
    await expect.element(group).toBeInTheDocument();
    expect(group.element().hasAttribute('aria-labelledby')).toBe(false);
  });
});

describe('Menu (audit, 24 December)', () => {
  describe('Menu — Unmounting between pointerdown and pointerup leaves document pointer listeners attached', () => {
    // Add to src/components/Menu/Menu.test.tsx
    test('unmounting Menu between pointerdown and pointerup removes document pointerup/pointercancel listeners', async () => {
      const added: Array<[string, EventListenerOrEventListenerObject]> = [];
      const removed: Array<[string, EventListenerOrEventListenerObject]> = [];
      const origAdd = document.addEventListener.bind(document);
      const origRem = document.removeEventListener.bind(document);
      document.addEventListener = ((type: string, fn: EventListenerOrEventListenerObject, opts?: boolean | AddEventListenerOptions) => {
        if (type === 'pointerup' || type === 'pointercancel') added.push([type, fn]);
        return origAdd(type, fn, opts);
      }) as typeof document.addEventListener;
      document.removeEventListener = ((type: string, fn: EventListenerOrEventListenerObject, opts?: boolean | EventListenerOptions) => {
        if (type === 'pointerup' || type === 'pointercancel') removed.push([type, fn]);
        return origRem(type, fn, opts);
      }) as typeof document.removeEventListener;
      try {
        const r = await render(<Menu trigger={<Button id="mpd">Actions</Button>}><MenuItem>Edit</MenuItem></Menu>);
        el('mpd').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse' }));
        expect(added.length).toBe(2);
        await r.unmount();
        const leaked = added.filter(([t, f]) => !removed.some(([rt, rf]) => rt === t && rf === f));
        expect(leaked.length).toBe(0);
      } finally {
        document.addEventListener = origAdd;
        document.removeEventListener = origRem;
      }
    });
  });
});
