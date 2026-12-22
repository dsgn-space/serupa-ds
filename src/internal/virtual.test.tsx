import * as React from 'react';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { useVirtual, type VirtualRange } from './virtual';

// useVirtual on its own: a plain scroller of fixed 20px rows, and scrollToIndex, which ListVirtualItems uses for a row Tab reaches.
function Rows(props: { count: number; out: { r?: VirtualRange } }) {
  const r = useVirtual({ count: props.count, estimate: 20, overscan: 0 });
  props.out.r = r;
  const rows: React.ReactNode[] = [];
  for (let i = r.start; i < r.end; i++) rows.push(<div key={i} data-index={i} style={{ height: 20 }}>{i}</div>);
  return <div ref={r.ref} id="s" style={{ height: 100, overflowY: 'auto' }}><div style={{ height: r.before }} />{rows}<div style={{ height: r.after }} /></div>;
}
const frame = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
const shown = () => [...document.querySelectorAll<HTMLElement>('#s [data-index]')].map((e) => Number(e.dataset.index));

test('scrollToIndex brings a row into view (nearest edge) and leaves one already in view alone', async () => {
  const out: { r?: VirtualRange } = {};
  await render(<Rows count={1000} out={out} />);
  const s = document.getElementById('s')!;
  out.r!.scrollToIndex(500);
  await frame();
  expect(s.scrollTop).toBe(501 * 20 - 100);   // the row's bottom at the view's bottom
  await expect.poll(() => shown()).toContain(500);
  out.r!.scrollToIndex(498);
  await frame();
  expect(s.scrollTop).toBe(501 * 20 - 100);   // already in view: no move
  out.r!.scrollToIndex(10);
  await frame();
  expect(s.scrollTop).toBe(200);               // the row's top at the view's top
  out.r!.scrollToIndex(-1); out.r!.scrollToIndex(1000);
  await frame();
  expect(s.scrollTop).toBe(200);               // out of range: nothing
});

test('past the height limit (1,000,000 rows of 20px), scrollToIndex maps the row to the scaled range: the last and a middle row come into view', async () => {
  const out: { r?: VirtualRange } = {};
  await render(<Rows count={1_000_000} out={out} />);
  const s = document.getElementById('s')!;
  // The cap, give or take a pixel per spacer: at 15 million pixels Firefox's layout keeps a height to about a pixel, so
  // its two spacers can add up to 15,000,002. Its limit is near 17.9 million, so that's still well under it.
  await expect.poll(() => s.scrollHeight).toBeLessThanOrEqual(15_000_004);
  expect(s.scrollHeight).toBeGreaterThan(14_999_000);
  out.r!.scrollToIndex(999_999);
  await expect.poll(() => shown()).toContain(999_999);
  out.r!.scrollToIndex(400_000);
  await expect.poll(() => shown()).toContain(400_000);
  expect(out.r!.offsetOf(400_000)).toBeGreaterThanOrEqual(s.scrollTop - 1);
});

test('a list under the height limit leaves the wheel to the browser: no wheel listener that could hold scrolling up; one past it takes the wheel', async () => {
  const real = HTMLElement.prototype.addEventListener, wheels: Array<[string, boolean]> = [];
  HTMLElement.prototype.addEventListener = function (this: HTMLElement, type: string, fn: EventListenerOrEventListenerObject, o?: boolean | AddEventListenerOptions) {
    if (type === 'wheel' && this.id === 's') wheels.push([this.id, typeof o === 'object' && o.passive === false]);
    return real.call(this, type, fn, o);
  } as typeof real;
  try {
    const small = await render(<Rows count={50} out={{}} />);
    await frame();
    expect(wheels).toEqual([]);
    await small.unmount();
    await render(<Rows count={1_000_000} out={{}} />);
    await expect.poll(() => wheels).toEqual([['s', true]]);
  } finally { HTMLElement.prototype.addEventListener = real; }
});

test('past the height limit with a header above the rows (origin), ArrowDown moves down the list, never back up', async () => {
  function Headed(props: { out: { r?: VirtualRange } }) {
    const r = useVirtual({ count: 1_000_000, estimate: 20, overscan: 0, origin: () => 80 });
    props.out.r = r;
    const rows: React.ReactNode[] = [];
    for (let i = r.start; i < r.end; i++) rows.push(<div key={i} data-index={i} style={{ height: 20 }}>{i}</div>);
    return <div ref={r.ref} id="s" tabIndex={0} style={{ height: 100, overflowY: 'auto' }}><div style={{ height: 80 }}>Header</div><div style={{ height: r.before }} />{rows}<div style={{ height: r.after }} /></div>;
  }
  const out: { r?: VirtualRange } = {};
  await render(<Headed out={out} />);
  const s = document.getElementById('s')!;
  await expect.poll(() => s.scrollHeight).toBeGreaterThan(14_999_000);
  s.scrollTop = 10_000;
  s.dispatchEvent(new Event('scroll'));
  await frame();
  const first = () => Math.min(...shown());
  const seen = [first()];
  for (let k = 0; k < 2; k++) {
    s.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    await frame();
    seen.push(first());
  }
  expect(seen[1]! > seen[0]! && seen[2]! > seen[1]!, seen.join(' → ')).toBe(true);
});

test('past its end, as an iPhone bounces a list there, the scroll position is left to the browser: putting it back at the end cut the bounce short, and the list shook', async () => {
  await render(<Rows count={14} out={{}} />);
  const s = document.getElementById('s')!, max = 14 * 20 - 100;
  s.scrollTop = max;
  await expect.poll(() => shown()).toContain(13);
  await frame();
  // The bounce, which only Safari on iPhone and Mac has: scrollTop reads past the end, then comes back to it.
  let past = 0;
  const set: number[] = [];
  Object.defineProperty(s, 'scrollTop', { configurable: true, get: () => max + past, set: (v: number) => { set.push(v); } });
  for (past of [12, 40, 54, 31, 8, 2, 0]) { s.dispatchEvent(new Event('scroll')); await frame(); }
  expect([set, shown().at(-1)]).toEqual([[], 13]);
});

test('content below the last row (a list\'s padding, a footer) can be scrolled to and stays: the list was pulled back to its last row', async () => {
  function Footed() {
    const r = useVirtual({ count: 14, estimate: 20, overscan: 0 });
    const rows: React.ReactNode[] = [];
    for (let i = r.start; i < r.end; i++) rows.push(<div key={i} data-index={i} style={{ height: 20 }}>{i}</div>);
    return <div ref={r.ref} id="s" style={{ height: 100, overflowY: 'auto' }}><div style={{ height: r.before }} />{rows}<div style={{ height: r.after }} /><div style={{ height: 30 }}>Footer</div></div>;
  }
  await render(<Footed />);
  const s = document.getElementById('s')!;
  await frame();
  s.scrollTop = 9999;
  await frame();
  await frame();
  expect(s.scrollTop).toBe(s.scrollHeight - s.clientHeight);
});
