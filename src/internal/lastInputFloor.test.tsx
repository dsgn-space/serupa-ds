import * as React from 'react';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Button } from '../components/Button/Button';
import { IconButton } from '../components/IconButton/IconButton';
import { Menu, MenuItem } from '../components/Menu/Menu';
import { Popover } from '../components/Popover/Popover';
import { Slider } from '../components/Slider/Slider';
import { Splitter } from '../components/Splitter/Splitter';

// Chrome 129, the oldest Chrome supported, has no focusVisible in focus()'s options: it never reads it and draws the
// ring after focus moved by script. Here focus() is made to drop the option the same way, before anything asks for it.
// What decides the ring then is the engine's own rule for focus by script. Chromium's draws it after a key; Firefox's
// and WebKit's don't, as no version of theirs that this package supports lacks the option. So in every engine the
// stand-in follows Chrome 129's rule after a key, and asks for the ring itself while the last input was a key.
const own = HTMLElement.prototype.focus;
let keyed = false;
const onKey = () => { keyed = true; }, onPointer = () => { keyed = false; };
beforeAll(() => {
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('pointerdown', onPointer, true);
  HTMLElement.prototype.focus = function focus(this: HTMLElement, o?: FocusOptions) {
    const kept = o && Object.fromEntries(Object.keys(o).filter((k) => k !== 'focusVisible').map((k) => [k, o[k as keyof FocusOptions]]));
    own.call(this, keyed ? { ...kept, focusVisible: true } : kept);
  };
});
afterAll(() => {
  HTMLElement.prototype.focus = own;
  window.removeEventListener('keydown', onKey, true);
  window.removeEventListener('pointerdown', onPointer, true);
});

const button = (name: string) => page.getByRole('button', { name, exact: true });
const now = () => document.activeElement as HTMLElement;
const ringed = () => now().matches(':focus-visible:not([data-srp-quiet])') || getComputedStyle(now()).outlineStyle !== 'none';

describe('focus after a press, where focus() has no focusVisible option', () => {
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
    await userEvent.keyboard('{Shift}');   // any key brings the ring back
    expect([now() === button('Done').element(), ringed()]).toEqual([true, true]);
  });

  test('an icon button that opened a menu shows no tooltip as focus comes back to it', async () => {
    await render(<div style={{ padding: 200 }}><Menu trigger={<IconButton icon="add" label="Create" />}><MenuItem>Folder</MenuItem></Menu></div>);
    await button('Create').click();
    await page.getByRole('menuitem', { name: 'Folder' }).click();
    await expect.element(button('Create')).toHaveFocus();
    await new Promise((r) => setTimeout(r, 500));
    expect(page.getByRole('tooltip').elements()).toEqual([]);
  });

  test.each([
    ['a slider', <Slider key="s" aria-label="Volume" defaultValue={40} />, 'slider'],
    ['a splitter', <div key="p" style={{ height: 200 }}><Splitter separatorLabel="Folders" defaultSize={40}><p>Folders</p><p>Messages</p></Splitter></div>, 'separator'],
  ])('%s pressed shows no ring, and shows it at the next key', async (_, ui, role) => {
    await render(<div style={{ width: 300 }}>{ui}</div>);
    const el = page.getByRole(role).element() as HTMLElement;
    await userEvent.click(el, { force: true });   // forced: the slider's own input lies under its thumb
    const drawn = () => getComputedStyle(role === 'slider' ? el.parentElement! : el).outlineStyle;   // a slider's ring goes round its thumb
    expect([now() === el, ringed(), drawn()]).toEqual([true, false, 'none']);
    await userEvent.keyboard('{ArrowRight}');
    expect([now() === el, ringed(), drawn()]).toEqual([true, true, 'solid']);
  });
});
