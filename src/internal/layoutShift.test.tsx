import * as React from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { beforeAll, describe, expect, inject, test } from 'vitest';
import { storiesToRun } from '../../tools/test/vitest/stories';

// Nothing a component draws on the server may move once the page hydrates and its fonts arrive (PF4): every story's
// server HTML goes in with the stylesheets, then hydrates, then waits for document.fonts.ready and two frames, and the
// layout-shift entries in that time (the Layout Instability API, Chromium only) must add up to 0. A shift there is
// what people see as a page that jumps under the pointer: an icon that was 0 wide on the server, a label measured
// only in an effect, a height set after mount.
const html = inject('serverStories');
const supported = typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('layout-shift');

// Stories that move on purpose, by "<Component>/<Story>", each with why. Each still has to stay under KNOWN_BUDGET.
// Take an entry out when its component's fix lands (GR62 works on Stepper and Pagination).
const KNOWN = new Map<string, string>([
  // Measure their row after mount and wrap or stack when it doesn't fit (useRowWrap): the server can't know the width.
  ['ButtonGroup/LongLabels', 'wraps to fit'],
  ['ButtonGroup/Narrow', 'wraps to fit'],
  ['ToggleGroup/LongLabels', 'wraps to fit'],
  ['Stepper/LongLabels', 'stacks to fit'],
  // Wraps a mark label longer than its room between the marks, and grows to hold its lines, once it has measured them.
  ['Slider/LongMarks', 'wraps to fit'],
  ['Stepper/Narrow', 'stacks to fit'],
  ['Stepper/DontLongTitles', 'stacks to fit'],
  // A Navbar in a box narrower than its links on a wide screen folds them behind the menu button once it has measured
  // them: the 768px media query is about the screen, not the box.
  ['Navbar/SmallScreen', 'folds to fit'],
  // The bar measures the room it takes once it's mounted, and the Fab rises to sit over it: the server can't know the
  // height. A page is only served offline here: in an app the bar arrives later, when the connection drops.
  ['Fab/WithOfflineBanner', 'rises over the bar'],
  ['Navbar/MenusSmallScreen', 'folds to fit'],
  ['Navbar/Overflow', 'folds to fit'],
  ['Navbar/DontEveryPage', 'folds to fit'],
  // Open from the start, its Show less moves up to the end of the last line once that is measured, as it was wrapped.
  ['ShowMore/Expanded', 'joins the last line'],
  // Drops page numbers one by one until the row fits.
  ['Pagination/Overflow', 'cuts to fit'],
  // Opens its months after it mounts, as a click on the heading would, to show them.
  ['Calendar/MonthsAndYears', 'opens its months'],
]);
// About a fifth of what Core Web Vitals counts as a good page (CLS 0.1) for one story.
const KNOWN_BUDGET = 0.03;
// With no locale prop or provider, dates and numbers are en-US in server HTML and switch to the browser's language
// right after hydration, on purpose (useLocale, internal/provider.tsx). So the promise of no movement at all holds
// where the browser is in en-US, as on a page whose provider passes the request's locale. When CI runs these in
// another language (run.mjs --locale), "Rabu" for "Wed" moves a line by a pixel, and a Calendar in Arabic digits
// and day names moves 0.08: there every story is held to what Core Web Vitals counts as a good page, CLS 0.1, so a
// real jump still fails.
const sameLocale = new Intl.DateTimeFormat().resolvedOptions().locale === 'en-US';
const SWITCH_BUDGET = 0.1;

type Shift = PerformanceEntry & { value: number; hadRecentInput: boolean; sources?: Array<{ node?: Node | null }> };
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

async function shiftOf(ui: React.ReactElement, serverHtml: string) {
  const host = document.createElement('div');
  host.style.width = '800px';
  host.innerHTML = serverHtml;
  document.body.appendChild(host);
  await frame(); await frame();
  const entries: Shift[] = [];
  const observer = new PerformanceObserver((list) => { for (const e of list.getEntries()) entries.push(e as Shift); });
  observer.observe({ type: 'layout-shift' });
  let root: Root | undefined;
  try {
    flushSync(() => { root = hydrateRoot(host, ui, { onRecoverableError: () => {} }); });
    await document.fonts.ready;
    await frame(); await frame();
    for (const e of observer.takeRecords()) entries.push(e as Shift);
  } finally {
    observer.disconnect();
    root?.unmount();
    host.remove();
  }
  const moved = entries.filter((e) => !e.hadRecentInput);
  const total = moved.reduce((sum, e) => sum + e.value, 0);
  const what = moved.flatMap((e) => (e.sources || []).map((s) => (s.node as Element | null)?.getAttribute?.('class') || s.node?.nodeName)).filter(Boolean);
  return { total, what: [...new Set(what)].slice(0, 5).join(', ') };
}

describe.skipIf(!supported)('layout shift', () => {
  // The fonts load once, first, as a returning visitor has them cached: the check is about what hydration moves, and a
  // first font load would shift every story the same way. Every face, not only the ones "Aa" needs: Inter comes in
  // subsets by unicode-range, and one loads only when a page first shows a character from it. Menu's ⌘ and ⇧ (the
  // symbols subset) did, in the middle of its Shortcuts story, and on a busy runner it arrived inside the window
  // watched for shifts (moved 0.00001).
  beforeAll(async () => {
    await Promise.all([...document.fonts].map((f) => f.load().catch(() => f)));
    document.body.insertAdjacentHTML('beforeend', '<p id="font-warm" style="position:absolute;opacity:0">Aa <b>Aa</b> <code>Aa</code></p>');
    await document.fonts.ready;
    await frame();
    document.getElementById('font-warm')?.remove();
  });

  for (const [name, list] of storiesToRun()) {
    describe(`${name} stories don't move when they hydrate`, () => {
      for (const [exportName, ui] of list) {
        const key = `${name}/${exportName}`;
        test(`${exportName}`, async () => {
          const serverHtml = html[key]!;
          if (/^Error: /.test(serverHtml)) return; // hydrateStories.test.tsx reports it
          const { total, what } = await shiftOf(ui, serverHtml);
          if (!KNOWN.has(key) && sameLocale) expect(total, `moved: ${what}`).toBe(0);
          else if (KNOWN.has(key) && sameLocale) expect(total, `moved more than a known mover may (${KNOWN.get(key)}): ${what}`).toBeLessThanOrEqual(KNOWN_BUDGET);
          else expect(total, `moved more than the switch to the browser's language may: ${what}`).toBeLessThanOrEqual(SWITCH_BUDGET);
        });
      }
    });
  }
});
