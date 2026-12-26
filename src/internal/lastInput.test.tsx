import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Badge } from '../components/Badge/Badge';
import { Button } from '../components/Button/Button';
import { Calendar } from '../components/Calendar/Calendar';
import { Dialog } from '../components/Dialog/Dialog';
import { IconButton } from '../components/IconButton/IconButton';
import { ImageCropper } from '../components/ImageCropper/ImageCropper';
import { Input } from '../components/Input/Input';
import { Menu, MenuItem } from '../components/Menu/Menu';
import { Popover } from '../components/Popover/Popover';
import { Slider } from '../components/Slider/Slider';
import { Splitter } from '../components/Splitter/Splitter';

const PIC = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="tomato"/></svg>');

// Safari on an iPhone and a Mac doesn't focus a button that's tapped or clicked. Playwright's WebKit does, as every other
// browser does, so the press's own focus is taken away again here before its click arrives.
const likeSafari = (e: MouseEvent) => { const b = (e.target as Element).closest('button'); if (b && document.activeElement === b) b.blur(); };
beforeEach(() => { document.addEventListener('mouseup', likeSafari, true); });
afterEach(() => { document.removeEventListener('mouseup', likeSafari, true); });

const button = (name: string) => page.getByRole('button', { name, exact: true });
const now = () => document.activeElement as HTMLElement;
// The ring the styles draw: where focus() has no focusVisible option (Chrome 129), what got focus quietly is marked.
const ringed = () => now().matches(':focus-visible:not([data-srp-quiet])');

function Boxes() {
  const [open, setOpen] = React.useState(false);
  return <>
    <Button onClick={() => setOpen(true)}>Rename</Button>
    <Dialog open={open} onOpenChange={setOpen} title="Rename project"><p>Pick another name.</p></Dialog>
  </>;
}

describe('focus after a press, in a browser that leaves a pressed button unfocused', () => {
  test('a dialog shows no keyboard ring on its first button, and closing it goes back to the button that opened it, without one', async () => {
    await render(<Boxes />);
    await button('Rename').click();
    const close = page.getByRole('dialog').getByRole('button', { name: 'Close' });
    await expect.element(close).toHaveFocus();
    expect(ringed()).toBe(false);
    await close.click();
    await expect.element(button('Rename')).toHaveFocus();
    expect(ringed()).toBe(false);
  });

  test('opened from the keyboard, the dialog keeps the ring', async () => {
    await render(<Boxes />);
    await userEvent.keyboard('{Tab}{Enter}');
    await expect.element(page.getByRole('dialog').getByRole('button', { name: 'Close' })).toHaveFocus();
    expect(ringed()).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.element(button('Rename')).toHaveFocus();
    expect(ringed()).toBe(true);
  });

  test('a menu and a popover show no ring as they open or close', async () => {
    await render(<>
      <Menu trigger={<Button>Actions</Button>}><MenuItem>Copy</MenuItem></Menu>
      <Popover title="Share" trigger={<Button>Share</Button>}>{(close) => <Button onClick={close}>Done</Button>}</Popover>
    </>);
    await button('Actions').click();
    await expect.element(page.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
    expect(ringed()).toBe(false);
    await page.getByRole('menuitem', { name: 'Copy' }).click();
    await expect.element(button('Actions')).toHaveFocus();
    expect(ringed()).toBe(false);
    await button('Share').click();
    await expect.element(button('Done')).toHaveFocus();
    expect(ringed()).toBe(false);
    await button('Done').click();
    await expect.element(button('Share')).toHaveFocus();
    expect(ringed()).toBe(false);
  });

  test('an icon button that opened a menu shows no tooltip as focus comes back to it', async () => {
    await render(<div style={{ padding: 200 }}><Menu trigger={<IconButton icon="add" label="Create" />}><MenuItem>Folder</MenuItem></Menu></div>);
    await button('Create').click();
    await page.getByRole('menuitem', { name: 'Folder' }).click();
    await expect.element(button('Create')).toHaveFocus();
    // Chromium's interest invokers show it a moment after focus arrives (250ms).
    await new Promise((r) => setTimeout(r, 500));
    expect(page.getByRole('tooltip').elements()).toEqual([]);
  });

  test('a calendar shows no ring on the month or day it moves to after a press', async () => {
    await render(<Calendar defaultValue={new Date(2026, 5, 17)} locale="en-US" />);
    await page.getByRole('button', { name: /June 2026/ }).click();
    await expect.poll(() => now().closest('td') !== null && now().textContent).toContain('June 2026');
    expect(ringed()).toBe(false);
    await page.getByRole('button', { name: /March/ }).click();
    await expect.poll(() => now().closest('td') !== null && now().textContent).toContain('17');
    expect(ringed()).toBe(false);
  });

  test('what got focus without a ring shows it at the next key, and nobody hears focus leave', async () => {
    const heard: string[] = [];
    await render(<div onBlur={() => heard.push('blur')} onFocus={() => heard.push('focus')}><Boxes /></div>);
    await button('Rename').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await expect.element(button('Rename')).toHaveFocus();
    expect(ringed()).toBe(false);
    heard.length = 0;
    await userEvent.keyboard('{ArrowDown}');
    expect([now() === button('Rename').element(), ringed(), heard]).toEqual([true, true, []]);
  });

  test('removing a tag moves on to the next one without a ring', async () => {
    function Tags() {
      const [tags, setTags] = React.useState(['Design', 'Docs']);
      return <div>{tags.map((t) => <Badge key={t} onRemove={() => setTags((all) => all.filter((x) => x !== t))}>{t}</Badge>)}<Menu trigger={<Button>Actions</Button>}><MenuItem>Copy</MenuItem></Menu></div>;
    }
    await render(<Tags />);
    await page.getByRole('button', { name: /Design/ }).click();
    await expect.element(page.getByRole('button', { name: /Docs/ })).toHaveFocus();
    expect(ringed()).toBe(false);
  });

  test('a field a popover opens on keeps its ring', async () => {
    await render(<Popover title="Rename" trigger={<Button>Rename</Button>}><Input aria-label="Name" /></Popover>);
    await button('Rename').click();
    await expect.element(page.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    expect(ringed()).toBe(true);
  });

  test('a press that says it keeps focus where it is does', async () => {
    await render(<>
      <Menu trigger={<Button>Actions</Button>}><MenuItem>Copy</MenuItem></Menu>
      <button type="button" onMouseDown={(e) => e.preventDefault()}>Bold</button>
    </>);
    await button('Bold').click();
    expect(now()).toBe(document.body);
  });

  // Each moves focus itself on the press, which the browsers take for the keyboard's.
  test.each([
    ['a slider', <Slider key="s" aria-label="Volume" defaultValue={40} />, 'slider'],
    ['a splitter', <div key="p" style={{ height: 200 }}><Splitter separatorLabel="Folders" defaultSize={40}><p>Folders</p><p>Messages</p></Splitter></div>, 'separator'],
    ['an image cropper', <ImageCropper key="c" src={PIC} aria-label="Photo" />, 'application'],
  ])('%s pressed shows no ring, and shows it at the next key', async (_, ui, role) => {
    await render(<div style={{ width: 300 }}>{ui}</div>);
    const at = page.getByRole(role);
    await expect.element(at).toBeInTheDocument();   // the cropper's appears once its picture has loaded
    const el = at.element() as HTMLElement;
    await userEvent.click(el, { force: true });   // forced: the slider's own input lies under its thumb
    expect([now() === el, ringed()]).toEqual([true, false]);
    await userEvent.keyboard('{ArrowRight}');
    expect([now() === el, ringed()]).toEqual([true, true]);
  });
});
