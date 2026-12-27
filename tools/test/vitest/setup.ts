// Loaded before every component test: the tokens, page defaults and component styles, as a project loads them.
import '../../../tokens.css';
// Every brand: the tests draw the components in brands other than the default (an app loads only its own).
import '../../../brands/all.css';
import '../../../src/styles/base.css';
import '../../../src/styles/index.css';
import { afterEach, beforeEach, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { announcerIdle } from '../../../src/internal/announce';
import { resetWarnings } from '../../../src/internal/warn';
import { toast } from '../../../src/components/Toast/Toast';

// Every test file starts at the same moment, the one the visual and Storybook checks use (CLOCK in tools/test/lib.mjs),
// and the clock ticks from there: what a component shows for "today" or "5 minutes ago" can't change with the day the
// suite runs (a month that starts on a Sunday, a leap day, a clock change). vi.useFakeTimers fakes Date on top of it
// and puts it back after.
const CLOCK = '2025-03-12T10:00:00';
const RealDate = Date;
const shift = new RealDate(CLOCK).getTime() - RealDate.now();
function FixedDate(this: unknown, ...a: unknown[]) {
  if (!new.target) return new RealDate(RealDate.now() + shift).toString();
  return Reflect.construct(RealDate, a.length ? a : [RealDate.now() + shift], new.target) as Date;
}
FixedDate.prototype = RealDate.prototype;
Object.setPrototypeOf(FixedDate, RealDate);
FixedDate.now = () => RealDate.now() + shift;
Object.defineProperty(globalThis, 'Date', { value: FixedDate, writable: true, configurable: true });

afterEach(() => { document.documentElement.setAttribute('data-theme', 'blue-light'); });
// The toasts live in the page, not in a Toaster, so one test's toasts were still there in the next: with three left
// over, AccountSecurity's new toast sat behind "+3 more" and its test failed in the order one seed shuffles to
// (ar-EG, 20 Nov). Every test starts with none.
afterEach(() => { toast.dismiss(); });
document.documentElement.setAttribute('data-theme', 'blue-light');
// No transitions or animations: a test reads the end state, which Firefox and WebKit can otherwise still be
// easing towards. Tests about motion turn it back on with keepMotion() or withMotion() (helpers.ts).
const still = document.createElement('style');
still.id = 'serupa-still';
still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
document.head.appendChild(still);
// The pointer rests at the top-left corner between tests; padding keeps it off the component under test.
// Nothing moves it back on its own (the test files share one page too), and left where a test clicked, it
// hovers whatever the next test renders there, which then reads its hover look: so it goes back after each.
document.body.style.padding = '16px';
afterEach(() => userEvent.hover(document.documentElement, { position: { x: 0, y: 0 }, force: true }));
// A field that failed its check (a submit, reportValidity()) has the browser show its message, and Firefox keeps that
// bubble open into the next test, where the first click only closes it: the click never reaches the page (Tabs' KW1
// test after its form one). After a test that showed one, a click in the empty corner closes it.
let invalid = false;
document.addEventListener('invalid', () => { invalid = true; }, true);
afterEach(async () => {
  if (!invalid) return;
  invalid = false;
  await userEvent.click(document.documentElement, { position: { x: 0, y: 0 }, force: true });
});
// A test that narrows the page (page.viewport) and doesn't put it back leaves every later test in its file, in random
// order, at that size: in Firefox the clicks of those tests then landed beside their targets (Accordion, after its
// 320px test). After each test, the page goes back to the size it had when the test started (a file's own size, set in
// its beforeAll, stays).
let size: [number, number] = [0, 0];
beforeEach(() => { size = [window.innerWidth, window.innerHeight]; });
afterEach(async () => {
  if (window.innerWidth !== size[0] || window.innerHeight !== size[1]) await page.viewport(size[0], size[1]);
});
// The two live regions are shared by the whole page (internal/announce.ts): what one test queued would otherwise be
// said during the next one, which then reads it as its own. Let it finish, then empty them.
afterEach(async () => {
  await vi.waitFor(() => { if (!announcerIdle()) throw new Error('the announcer is still speaking'); }, { timeout: 3000 });
  for (const el of document.querySelectorAll('[data-srp-announcer], [data-srp-announcer-assertive]')) el.textContent = '';
});
// The tests run in a frame, and Firefox gives a frame keyboard focus only once something clicks into it: until then
// el.focus() leaves focus on the body and keys go nowhere. So a click in the empty corner first, when it's needed.
// Each test starts with no warning given yet (warnOnce remembers them for the page's lifetime).
beforeEach(resetWarnings);
// A key press before each test, so a script's focus() is :focus-visible as on a page nobody has clicked yet: after a
// test that clicked, Chromium would otherwise draw no focus ring and a test that reads one would depend on the order.
beforeEach(() => userEvent.keyboard('{Shift}'));
beforeEach(async () => {
  if (document.hasFocus()) return;
  window.focus();
  await userEvent.click(document.documentElement, { position: { x: 0, y: 0 }, force: true });
});

// In the merge queue a failed test runs once more (retry in vitest.config.ts), so one flake can't drop a group. A test
// that passes only on its second try says so in the log; CI collects these lines on the queue run's summary page ("Flaky tests"), where
// each is a test to fix.
beforeEach((ctx) => {
  ctx.onTestFinished(() => {
    const r = ctx.task.result;
    if (r?.state === 'pass' && (r.retryCount ?? 0) > 0) console.log(`FLAKY ${ctx.task.file?.name ?? ''} > ${ctx.task.name}`);
  });
});
