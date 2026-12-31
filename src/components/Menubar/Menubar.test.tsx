import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css } from '../../../tools/test/vitest/helpers';
import { MenuItem, MenuSub } from '../Menu/Menu';
import { Menubar, MenubarMenu } from './Menubar';

const top = (name: string) => page.getByRole('menubar').getByRole('menuitem', { name, exact: true }).element() as HTMLElement;
const openMenu = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')].find((m) => !m.hidden);
const focused = () => (document.activeElement as HTMLElement).textContent;

function Editor({ chosen = [], dir }: { chosen?: string[]; dir?: 'rtl' }) {
  const pick = (k: string) => () => { chosen.push(k); };
  return (
    <div dir={dir}>
      <Menubar aria-label="Editor" id="bar">
        <MenubarMenu label="File">
          <MenuItem onSelect={pick('new')}>New</MenuItem>
          <MenuSub label="Share"><MenuItem onSelect={pick('mail')}>Email</MenuItem></MenuSub>
        </MenubarMenu>
        <MenubarMenu label="Edit"><MenuItem onSelect={pick('undo')}>Undo</MenuItem><MenuItem>Redo</MenuItem></MenubarMenu>
        <MenubarMenu label="Format" disabled><MenuItem>Bold</MenuItem></MenubarMenu>
        <MenubarMenu label="View"><MenuItem>Zoom in</MenuItem></MenubarMenu>
      </Menubar>
      <button type="button">After</button>
    </div>
  );
}

describe('Menubar', () => {
  test('a named menubar of menuitems with popups; one Tab stop; className, ref and other props reach the bar', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Menubar aria-label="Editor" ref={ref} className="extra" data-x="y"><MenubarMenu label="File"><MenuItem>New</MenuItem></MenubarMenu><MenubarMenu label="Edit"><MenuItem>Undo</MenuItem></MenubarMenu></Menubar>);
    const bar = page.getByRole('menubar', { name: 'Editor' }).element() as HTMLElement;
    expect([ref.current === bar, bar.classList.contains('extra'), bar.dataset.x, bar.dataset.component]).toEqual([true, true, 'y', 'menubar']);
    expect([top('File').getAttribute('aria-haspopup'), top('File').getAttribute('aria-expanded'), top('File').tabIndex, top('Edit').tabIndex]).toEqual(['menu', 'false', 0, -1]);
  });

  test('← → move across the names (wrapping), Home and End jump, typing goes to a name; Tab leaves the bar', async () => {
    await render(<Editor />);
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe('File');
    await userEvent.keyboard('{ArrowRight}');
    expect([focused(), top('Edit').tabIndex, top('File').tabIndex]).toEqual(['Edit', 0, -1]);
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(focused()).toBe('View');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('File');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('View');
    await userEvent.keyboard('f');
    expect(focused()).toBe('File');
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe('After');
  });

  test('↓ opens a menu on its first item; ← → move to the next menu, open, skipping into a disabled one closed; Escape goes back to its name', async () => {
    await render(<Editor />);
    top('File').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect([openMenu()?.getAttribute('aria-labelledby') === top('File').id, focused(), top('File').getAttribute('aria-expanded')]).toEqual([true, 'New', 'true']);
    await userEvent.keyboard('{ArrowRight}');
    expect([openMenu()?.getAttribute('aria-labelledby') === top('Edit').id, focused(), top('File').getAttribute('aria-expanded')]).toEqual([true, 'Undo', 'false']);
    await userEvent.keyboard('{ArrowRight}');
    expect([openMenu(), focused(), top('Format').getAttribute('aria-disabled')]).toEqual([undefined, 'Format', 'true']);
    await userEvent.keyboard('{ArrowDown}');
    expect(openMenu()).toBeUndefined();
    await userEvent.keyboard('{ArrowLeft}{ArrowUp}');
    expect([focused(), openMenu() !== undefined]).toEqual(['Redo', true]);
    await userEvent.keyboard('{Escape}');
    expect([focused(), openMenu()]).toEqual(['Edit', undefined]);
    await userEvent.keyboard(' ');
    expect([focused(), top('Edit').getAttribute('aria-expanded')]).toEqual(['Undo', 'true']);
    await userEvent.keyboard('{Escape}{Enter}');
    expect([focused(), top('Edit').getAttribute('aria-expanded')]).toEqual(['Undo', 'true']);
  });

  test('→ on a submenu opens the submenu, not the next menu; ← closes it; an item chosen closes the menu', async () => {
    const chosen: string[] = [];
    await render(<Editor chosen={chosen} />);
    top('File').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');
    expect([focused(), top('File').getAttribute('aria-expanded')]).toEqual(['Email', 'true']);
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Share');
    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect([chosen, openMenu()]).toEqual([['new'], undefined]);
  });

  test('right to left, ← moves on and → back', async () => {
    await render(<Editor dir="rtl" />);
    top('File').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Edit');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('File');
  });

  test('a click opens a menu; while one is open, pointing at another name opens that one', async () => {
    await render(<Editor />);
    await userEvent.click(top('File'));
    expect(top('File').getAttribute('aria-expanded')).toBe('true');
    await userEvent.hover(top('View'));
    expect([top('File').getAttribute('aria-expanded'), top('View').getAttribute('aria-expanded')]).toEqual(['false', 'true']);
    await userEvent.click(top('View'));
    expect(openMenu()).toBeUndefined();
    await userEvent.hover(top('Edit'));
    expect(top('Edit').getAttribute('aria-expanded')).toBe('false');
  });

  test('an open name has the gray fill of a hovered one, and keeps it under the pointer', async () => {
    await render(<Editor />);
    await userEvent.click(top('Edit'));
    expect(top('Edit').getAttribute('aria-expanded')).toBe('true');
    await userEvent.hover(top('Edit'));
    await expect.poll(() => css(top('Edit')).backgroundColor).toBe(color('var(--fill-secondary)'));
    await userEvent.hover(document.body, { position: { x: 5, y: 600 } });
    await expect.poll(() => css(top('Edit')).backgroundColor).toBe(color('var(--fill-secondary)'));
  });

  test('pointing from one open menu to the next swaps them at once, as desktop menu bars do: no fade out and in; the first open still fades in', async () => {
    await render(<Editor />);
    const panel = (name: string) => document.getElementById(top(name).getAttribute('aria-controls')!)!;
    await userEvent.click(top('File'));
    const file = panel('File');
    expect(file.hasAttribute('data-instant')).toBe(false);
    await userEvent.hover(top('View'));
    expect([top('View').getAttribute('aria-expanded'), panel('View').hasAttribute('data-instant')]).toEqual(['true', true]);
    // The menu left behind goes at once too, so two never show while one fades.
    expect([file.hidden, file.hasAttribute('data-instant'), file.getAnimations().length]).toEqual([true, true, 0]);
  });

  test('a disabled menu does not open on a click', async () => {
    await render(<Editor />);
    await userEvent.click(top('Format'), { force: true });
    expect([openMenu(), top('Format').getAttribute('aria-expanded')]).toEqual([undefined, 'false']);
  });

  test('defaultOpen opens that menu on arrival', async () => {
    await render(<Menubar aria-label="Editor"><MenubarMenu label="File"><MenuItem>New</MenuItem></MenubarMenu><MenubarMenu label="Edit" defaultOpen><MenuItem>Undo</MenuItem></MenubarMenu></Menubar>);
    expect([top('Edit').getAttribute('aria-expanded'), top('Edit').tabIndex]).toEqual(['true', 0]);
  });

  test('outside a Menubar, a MenubarMenu is a plain menu behind its button', async () => {
    await render(<MenubarMenu label="Alone"><MenuItem>One</MenuItem></MenubarMenu>);
    const b = page.getByRole('menuitem', { name: 'Alone' }).element() as HTMLElement;
    await userEvent.click(b);
    expect([b.getAttribute('aria-expanded'), focused()]).toEqual(['true', 'One']);
  });

  test('names read 4.5:1 on the bar, under the pointer and open, and the focus ring 3:1, in every theme', async () => {
    await render(<Editor />);
    const bar = page.getByRole('menubar').element() as HTMLElement;
    top('File').focus();
    await userEvent.keyboard('{ArrowDown}');
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(bar).backgroundColor;
      expect(contrast(css(top('Edit')).color, bg), th + ' name').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(top('File')).color, css(top('File')).backgroundColor), th + ' open').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(top('Edit')).color, getComputedStyle(document.documentElement).getPropertyValue('--fill-secondary').trim() || bg), th + ' hover').toBeGreaterThanOrEqual(4.5);
      expect(contrast(getComputedStyle(document.documentElement).getPropertyValue('--fg-accent').trim(), bg), th + ' ring').toBeGreaterThanOrEqual(3);
    }
  });

  test('Shift+Tab in an open menu closes it and leaves the bar, as Tab does the other way', async () => {
    await render(<><button>Before</button><Editor /><button>After</button></>);
    top('Edit').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => !!openMenu()).toBe(true);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect.poll(() => [openMenu(), focused()]).toEqual([undefined, 'Before']);
  });

  test('the open menu taken off the bar: the bar keeps its Tab stop, and pointing at another doesn\'t open it', async () => {
    const bar = (both: boolean) => <Menubar aria-label="Editor"><MenubarMenu label="File"><MenuItem>New</MenuItem></MenubarMenu>{both ? <MenubarMenu label="Edit"><MenuItem>Undo</MenuItem></MenubarMenu> : null}</Menubar>;
    const { rerender } = await render(bar(true));
    await userEvent.click(top('Edit'));
    expect(top('Edit').getAttribute('aria-expanded')).toBe('true');
    await rerender(bar(false));
    expect(top('File').tabIndex).toBe(0);
    await userEvent.hover(top('File'));
    expect(openMenu()).toBeUndefined();
  });

  test('a disabled menu never counts as open: defaultOpen on it, or disabled while open, leaves pointing at another doing nothing', async () => {
    const bar = (editOff: boolean) => <Menubar aria-label="Editor"><MenubarMenu label="File" disabled defaultOpen><MenuItem>New</MenuItem></MenubarMenu><MenubarMenu label="Edit" disabled={editOff}><MenuItem>Undo</MenuItem></MenubarMenu><MenubarMenu label="View"><MenuItem>Zoom</MenuItem></MenubarMenu></Menubar>;
    const { rerender } = await render(bar(false));
    expect(openMenu()).toBeUndefined();
    await userEvent.hover(top('Edit'));
    expect(openMenu()).toBeUndefined();
    await userEvent.click(top('Edit'));
    expect(top('Edit').getAttribute('aria-expanded')).toBe('true');
    await rerender(bar(true));
    expect(openMenu()).toBeUndefined();
    await userEvent.hover(top('View'));
    expect(openMenu()).toBeUndefined();
  });

  test('a MenubarMenu on its own, disabled while open, stays closed when enabled again', async () => {
    const { rerender } = await render(<MenubarMenu label="Alone" defaultOpen><MenuItem>One</MenuItem></MenubarMenu>);
    const b = () => page.getByRole('menuitem', { name: 'Alone' }).element() as HTMLElement;
    expect(b().getAttribute('aria-expanded')).toBe('true');
    await rerender(<MenubarMenu label="Alone" defaultOpen disabled><MenuItem>One</MenuItem></MenubarMenu>);
    await rerender(<MenubarMenu label="Alone" defaultOpen><MenuItem>One</MenuItem></MenubarMenu>);
    expect(b().getAttribute('aria-expanded')).toBe('false');
  });

  test('at 320px with text at 200%, an open menu stays inside the window', async () => {
    await page.viewport(320, 640);
    document.documentElement.style.fontSize = '200%';
    try {
      await render(<Editor />);
      await userEvent.click(top('File'));
      await expect.poll(() => !!openMenu()).toBe(true);
      expect(openMenu()!.getBoundingClientRect().right).toBeLessThanOrEqual(320);
    } finally { document.documentElement.style.fontSize = ''; await page.viewport(900, 700); }
  });

  test('a disabled menu doesn\'t call onClick, and aria-disabled passed straight in doesn\'t open on a click either', async () => {
    let clicks = 0;
    await render(
      <Menubar aria-label="Editor">
        <MenubarMenu label="File" disabled onClick={() => { clicks++; }}><MenuItem>New</MenuItem></MenubarMenu>
        <MenubarMenu label="Edit" aria-disabled="true"><MenuItem>Cut</MenuItem></MenubarMenu>
      </Menubar>,
    );
    const tops = [...document.querySelectorAll<HTMLButtonElement>('[role=menubar] > [role=menuitem]')];
    const opened = () => [...document.querySelectorAll<HTMLElement>('[role=menu]')].some((m) => !m.hidden && m.checkVisibility());
    tops[0]!.click();
    tops[1]!.click();
    await new Promise((r) => setTimeout(r, 50));
    expect({ clicks, opened: opened(), edit: tops[1]!.getAttribute('aria-disabled') }).toEqual({ clicks: 0, opened: false, edit: 'true' });
  });
});
