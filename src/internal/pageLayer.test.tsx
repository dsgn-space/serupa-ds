import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { coarsePointer } from '../../tools/test/vitest/helpers';
import { Button } from '../components/Button/Button';
import { Menu, MenuItem } from '../components/Menu/Menu';
import { Popover } from '../components/Popover/Popover';

// On a touch screen (a phone), a layer on a button in the page is placed in the page, so the page's scroll carries both
// together. With a mouse it stays placed against the screen (position.test.tsx).
describe('a layer on a button in the page, on a phone', () => {
  test('an open menu on a button in the page is laid out in the page, so a phone scrolls it with its button in the same frame instead of a frame behind', async () => {
    await coarsePointer(async (active) => {
      if (!active) return;
      // Safari on iPhone (and Chrome there, which is Safari) scrolls on its own thread and moves an anchor()ed or
      // script-placed layer a frame late, so a Menu wobbled against its button while the page scrolled. Placed in the
      // page (position: absolute in the top layer is against the page, not the screen), the scroll moves it as it
      // moves the button. Every scroll event is stopped and no resize is seen, so only that can keep it under the button.
      const stop = (e: Event) => e.stopImmediatePropagation();
      window.addEventListener('scroll', stop, true);
      vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
      try {
        await render(<div style={{ height: 2000, paddingTop: 100, paddingInlineStart: 300 }}><Menu placement="bottom-start" trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem><MenuItem>Delete</MenuItem></Menu></div>);
        const menu = document.querySelector<HTMLElement>('[role="menu"]')!, button = document.querySelector<HTMLElement>('button')!;
        await document.fonts.ready;
        button.click();
        await expect.poll(() => menu.matches(':popover-open')).toBe(true);
        const gap = () => [Math.round(menu.getBoundingClientRect().top - button.getBoundingClientRect().bottom) || 0, Math.round(menu.getBoundingClientRect().left - button.getBoundingClientRect().left) || 0];
        const before = gap();
        document.documentElement.scrollTop = 60;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        expect([getComputedStyle(menu).position, menu.style.top.includes('anchor('), before, gap()]).toEqual(['absolute', false, [4, 0], [4, 0]]);
      } finally { window.removeEventListener('scroll', stop, true); vi.unstubAllGlobals(); document.documentElement.scrollTop = 0; }
    });
  });

  test('one wider than the window (a min-width of its own) stays on the screen instead: in the page it made the page scroll sideways (WCAG 1.4.10)', async () => {
    await coarsePointer(async (active) => {
      if (!active) return;
      await page.viewport(320, 600);
      try {
        await render(<div style={{ display: 'flex', justifyContent: 'center', paddingTop: 100 }}><Popover title="Share" placement="right-end" defaultOpen style={{ minWidth: 500 }} trigger={<Button>Share</Button>}>Anyone with the link can view it.</Popover></div>);
        const layer = document.querySelector<HTMLElement>(':popover-open')!;
        await expect.poll(() => !!layer.style.left).toBe(true);
        expect([document.documentElement.scrollWidth, getComputedStyle(layer).position]).toEqual([320, 'fixed']);
      } finally { await page.viewport(400, 390); }
    });
  });
});
