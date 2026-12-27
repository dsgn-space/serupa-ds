import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { coarsePointer, css, press } from '../../tools/test/vitest/helpers';
import { Attachment } from '../components/Attachment/Attachment';
import { Badge } from '../components/Badge/Badge';
import { Breadcrumb, BreadcrumbItem } from '../components/Breadcrumb/Breadcrumb';
import { ChatCitation } from '../components/Chat/Chat';
import { ColorPicker } from '../components/ColorPicker/ColorPicker';
import { ErrorSummary } from '../components/ErrorSummary/ErrorSummary';
import { Link } from '../components/Link/Link';
import { FileUpload } from '../components/FileUpload/FileUpload';
import { Button } from '../components/Button/Button';
import { Menu, MenuItem } from '../components/Menu/Menu';
import { SerupaProvider } from './provider';
import { TagGroup } from '../components/TagGroup/TagGroup';

// The page turns the phone's own tap highlight off (base.css), so what answers a pointer with its text, underline or
// outline has to show a press by itself: on a touch screen nothing hovers. tools/test/held-states.mjs checks every
// stylesheet for the rule; this presses them.
const look = (el: Element) => [el, ...el.querySelectorAll('*')].map((e) => { const s = css(e); return [s.color, s.textDecoration, s.outline, s.opacity].join(' '); }).join('\n');
const CASES: [string, React.ReactElement, () => Element][] = [
  ['a link', <Link key="l" href="#a">Terms</Link>, () => page.getByRole('link', { name: 'Terms' }).element()],
  ['a breadcrumb', <Breadcrumb key="b"><BreadcrumbItem href="#h">Home</BreadcrumbItem><BreadcrumbItem>Now</BreadcrumbItem></Breadcrumb>, () => page.getByRole('link', { name: 'Home' }).element()],
  ['an attachment\'s name', <Attachment key="a" name="Invoice.pdf" href="#f" />, () => page.getByRole('link', { name: /Invoice/ }).element()],
  ['a citation', <ChatCitation key="c" index={1} href="#c" />, () => page.getByRole('link').element()],
  ['an error in the summary', <ErrorSummary key="e" errors={[{ field: 'n', message: 'Enter your name' }]} />, () => page.getByRole('link', { name: 'Enter your name' }).element()],
  ['a badge\'s ×', <Badge key="x" onRemove={() => {}}>Design</Badge>, () => page.getByRole('button').element()],
  ['a color swatch', <ColorPicker key="s" aria-label="Color" swatches={[{ value: '#1d4ed8', label: 'Blue' }, { value: '#b91c1c', label: 'Red' }]} defaultValue="#1d4ed8" />, () => page.getByRole('radio', { name: 'Red' }).element()],
  ['Show more', <TagGroup key="t" label="Labels" max={1} items={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]} />, () => page.getByRole('button', { name: 'Show more' }).element()],
];

describe('pressed on a touch screen', () => {
  test.each(CASES)('%s changes while it is held', async (_, ui, find) => {
    await render(<SerupaProvider locale="en-US"><div style={{ padding: 40 }}>{ui}</div></SerupaProvider>);
    await coarsePointer(async (on) => {
      if (!on) return;   // Chromium only
      expect(matchMedia('(hover: hover)').matches).toBe(false);
      const el = find(), before = look(el);
      await press(el, () => expect.poll(() => look(el)).not.toBe(before));
    });
  });
});

describe('on a touch screen', () => {
  test('a menu opened by a tap shows no item as chosen; an item fills while it is held', async () => {
    await render(<SerupaProvider locale="en-US"><Menu trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem><MenuItem>Duplicate</MenuItem><MenuItem destructive>Delete</MenuItem></Menu></SerupaProvider>);
    await coarsePointer(async (on) => {
      if (!on) return;   // Chromium only
      await userEvent.click(page.getByRole('button', { name: 'Actions' }));
      const item = (name: string) => page.getByRole('menuitem', { name }).element();
      await expect.poll(() => document.activeElement).toBe(item('Edit'));
      const none = 'rgba(0, 0, 0, 0)', fill = (name: string) => css(item(name)).backgroundColor;
      await expect.poll(() => [fill('Edit'), fill('Duplicate'), fill('Delete')]).toEqual([none, none, none]);
      await press(item('Duplicate'), () => expect.poll(() => fill('Duplicate')).not.toBe(none));
    });
  });

  test('from the keyboard its first item is highlighted', async () => {
    await render(<SerupaProvider locale="en-US"><Menu trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem><MenuItem>Duplicate</MenuItem></Menu></SerupaProvider>);
    await coarsePointer(async (on) => {
      if (!on) return;
      (page.getByRole('button', { name: 'Actions' }).element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(() => css(page.getByRole('menuitem', { name: 'Edit' }).element()).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    });
  });

  test('FileUpload doesn\'t ask a phone to drag; a title of the app\'s own stays', async () => {
    await render(<SerupaProvider locale="en-US"><FileUpload aria-label="CV" /><FileUpload aria-label="Photo" title="Your passport photo" /></SerupaProvider>);
    await expect.element(page.getByText('Drag a file here')).toBeVisible();
    await coarsePointer(async (on) => {
      if (!on) return;
      await expect.element(page.getByText('Drag a file here')).not.toBeVisible();
      await expect.element(page.getByText('Your passport photo')).toBeVisible();
      await expect.element(page.getByRole('button').first()).toBeVisible();
    });
  });
});
