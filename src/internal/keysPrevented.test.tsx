import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { stories } from '../../tools/test/vitest/stories';

/* A key a listener before the component prevented is left alone: the page (a shortcut of the app's, an editor around
   it) has taken it. In each of these components' stories every control in turn has the focus, and each key the
   component uses arrives already prevented: nothing may move, open, close or change. */

const NAMES = ['Calendar', 'Chart', 'CommandPalette', 'DataGrid', 'DateField', 'EventCalendar', 'ImageCropper', 'Kanban', 'List', 'PeriodPicker', 'StatusTracker', 'Table', 'TagGroup'];
// Escape isn't among them: it closes a tooltip whoever else heard it (WCAG 1.4.13), and each component's own tests
// check the Escape it handles.
const KEYS = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageDown', 'PageUp', 'Enter', ' ', 'Delete', '/', '-'];
const frame = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
// The page's markup without what changes by itself: a button's pressed look (it shows a key going down, whoever takes
// it) and icons drawn as they load.
const html = (root: Element) => root.innerHTML.replace(/ data-pressed=""/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
const focusable = (root: Element) => [...root.querySelectorAll<HTMLElement>('button, input, [tabindex], a[href], [role="separator"]')]
  .filter((el) => el.tabIndex >= 0 && el.checkVisibility());

describe('a key prevented before the component reaches it is left alone', () => {
  test.each(stories.filter(([name]) => NAMES.includes(name)))('%s', async (name, list) => {
    const moved: string[] = [];
    for (const [story, element] of list.slice(0, 3)) {
      const screen = await render(element);
      await new Promise((done) => setTimeout(done, 800));   // past a skeleton's wait and the first animations
      const root = screen.container;
      for (const el of focusable(root).slice(0, 8)) {
        if (!el.isConnected) continue;
        el.focus();
        await frame();
        for (const key of KEYS) {
          const before = [document.activeElement, html(root)] as const;
          await frame();
          if (html(root) !== before[1]) break;   // still changing by itself (a skeleton's wait, an animation): not a key's doing
          const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
          e.preventDefault();
          (document.activeElement || el).dispatchEvent(e);
          await frame();
          if (document.activeElement !== before[0] || html(root) !== before[1]) {
            const a = before[1], b = html(root); let i = 0; while (a[i] === b[i]) i++;
            moved.push(`${story}: ${el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 30) || el.tagName} [${key}] ${document.activeElement !== before[0] ? 'focus moved' : a.slice(i - 60, i + 40) + ' => ' + b.slice(i - 60, i + 40)}`);
            break;
          }
        }
      }
      await screen.unmount();
    }
    expect(moved, name).toEqual([]);
  });
});
