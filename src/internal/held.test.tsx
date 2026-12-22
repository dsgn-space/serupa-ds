import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { coarsePointer, css, press } from '../../tools/test/vitest/helpers';
import { Attachment } from '../components/Attachment/Attachment';
import { Badge } from '../components/Badge/Badge';
import { Breadcrumb, BreadcrumbItem } from '../components/Breadcrumb/Breadcrumb';
import { ChatCitation } from '../components/Chat/Chat';
import { ColorPicker } from '../components/ColorPicker/ColorPicker';
import { ErrorSummary } from '../components/ErrorSummary/ErrorSummary';
import { Link } from '../components/Link/Link';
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
