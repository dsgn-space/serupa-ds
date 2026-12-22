import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { coarsePointer } from '../../tools/test/vitest/helpers';
import { Button } from '../components/Button/Button';
import { Menu, MenuItem } from '../components/Menu/Menu';
import { Combobox } from '../components/Combobox/Combobox';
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

  // Every scroll event stopped and no resize seen, so script can't move the layer: only its own placing can.
  const unscripted = async (run: () => Promise<void>) => {
    const stop = (e: Event) => e.stopImmediatePropagation();
    window.addEventListener('scroll', stop, true);
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    try { await document.fonts.ready; await run(); }
    finally { window.removeEventListener('scroll', stop, true); vi.unstubAllGlobals(); document.documentElement.scrollTop = 0; }
  };
  const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const gap = (layer: Element, anchor: Element) => { const l = layer.getBoundingClientRect(), a = anchor.getBoundingClientRect(); return [Math.round(l.top - a.bottom) || 0, Math.round(l.left - a.left) || 0]; };

  test('an open Combobox in a card that clips, in a box that could scroll but has nothing to scroll, moves with its field as the page scrolls (the docs site\'s examples, on an iPhone)', async () => {
    await coarsePointer(async (active) => {
      if (!active) return;
      await unscripted(async () => {
        await render(<div style={{ height: 2000, paddingTop: 100 }}><div style={{ overflow: 'clip' }}><div style={{ overflowX: 'auto', padding: 24 }}><Combobox aria-label="Country" options={['Argentina', 'Australia', 'Brazil']} /></div></div></div>);
        const field = document.querySelector<HTMLElement>('[role="combobox"]')!;
        await page.elementLocator(field).click();
        await expect.poll(() => !!document.querySelector(':popover-open')).toBe(true);
        const list = document.querySelector<HTMLElement>(':popover-open')!, box = field.closest('.srp-combobox') ?? field;
        await frames();
        const before = gap(list, box);
        document.documentElement.scrollTop = 60;
        await frames();
        expect([getComputedStyle(list).position, gap(list, box)]).toEqual(['absolute', before]);
      });
    });
  });

  test('a menu in a box that scrolls sideways (a wide table) is placed in the page; in one that scrolls up and down, against the screen, where anchor() has it follow the box', async () => {
    await coarsePointer(async (active) => {
      if (!active) return;
      const box = (inner: React.CSSProperties) => <div style={{ overflow: 'auto', height: 160 }}><div style={inner}><Menu defaultOpen trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem></Menu></div></div>;
      await render(<div>{box({ width: 2000 })}{box({ height: 800 })}</div>);
      const menus = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')];
      await expect.poll(() => menus().filter((m) => m.matches(':popover-open')).length).toBe(2);
      expect(menus().map((m) => getComputedStyle(m).position)).toEqual(['absolute', 'fixed']);
    });
  });
});

describe('a layer whose field has scrolled under a sticky header', () => {
  const Page = ({ children }: { children: React.ReactNode }) => <div style={{ height: 2000 }}><div data-head style={{ position: 'sticky', top: 0, height: 80, zIndex: 10, background: 'Canvas' }}>Header</div><div style={{ paddingTop: 60 }}>{children}</div></div>;
  const shown = () => getComputedStyle(document.querySelector<HTMLElement>(':popover-open')!).visibility;

  test('a Combobox\'s list hides with its field and comes back with it, still open: it stayed on screen under the header with no field', async () => {
    try {
      await render(<Page><Combobox aria-label="Country" options={['Argentina', 'Australia', 'Brazil']} /></Page>);
      const field = document.querySelector<HTMLElement>('[role="combobox"]')!;
      await page.elementLocator(field).click();
      await expect.poll(() => !!document.querySelector(':popover-open')).toBe(true);
      const r = field.getBoundingClientRect();
      // Half under the header it is still there to see; wholly under it, it isn't.
      document.documentElement.scrollTop = r.top + r.height / 2 - 80;
      await expect.poll(shown).toBe('visible');
      document.documentElement.scrollTop = r.bottom - 70;
      await expect.poll(shown).toBe('hidden');
      expect(field.getAttribute('aria-expanded')).toBe('true');
      document.documentElement.scrollTop = 0;
      await expect.poll(shown).toBe('visible');
    } finally { document.documentElement.scrollTop = 0; }
  });

  test('a Popover someone is typing in stays: hiding it would take the focus and close it', async () => {
    try {
      await render(<Page><Popover title="Share" defaultOpen trigger={<Button>Share</Button>}><input aria-label="Email" /></Popover></Page>);
      const input = document.querySelector<HTMLElement>('input')!, button = document.querySelector<HTMLElement>('button')!;
      await expect.poll(() => !!document.querySelector(':popover-open')).toBe(true);
      input.focus({ preventScroll: true });
      document.documentElement.scrollTop = button.getBoundingClientRect().bottom - 70;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      expect([shown(), document.activeElement === input]).toEqual(['visible', true]);
    } finally { document.documentElement.scrollTop = 0; }
  });
});
