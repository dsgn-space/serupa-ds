import * as React from 'react';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { DateRangePicker } from '../components/DateRangePicker/DateRangePicker';
import { latePart } from './latePart';

// DatePicker's and DateRangePicker's calendars are chunks of their own (ADR-0027). The first open in this file is the
// first on the page, so the calendar isn't loaded yet: the popup must still never show without it, as a popup that
// opens empty and fills a moment later reads as a loading state.
function watchEmpty(label: string) {
  const seen: string[] = [];
  const look = () => {
    const d = document.querySelector<HTMLElement>(`[role=dialog][aria-label="${label}"]`);
    if (d && !d.hidden && !d.querySelector('[role=grid]')) seen.push('open without its calendar');
  };
  const o = new MutationObserver(look);
  o.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
  return { seen, stop: () => o.disconnect() };
}

test('DatePicker opens with its calendar the first time, never an empty popup', async () => {
  await render(<DatePicker aria-label="Due" />);
  const w = watchEmpty('Choose a date');
  await userEvent.click(page.getByRole('button', { name: 'Choose a date' }));
  await vi.waitFor(() => { if (!document.querySelector('[role=dialog] [role=grid]')) throw new Error('no calendar yet'); });
  w.stop();
  expect(w.seen).toEqual([]);
  await expect.element(page.getByRole('dialog', { name: 'Choose a date' })).toBeVisible();
});

test('DateRangePicker opens with its months the first time, never an empty popup', async () => {
  await render(<DateRangePicker aria-label="Stay" />);
  const w = watchEmpty('Choose dates');
  await userEvent.click(page.getByRole('button', { name: 'Choose dates' }));
  await vi.waitFor(() => { if (!document.querySelector('[role=dialog] [role=grid]')) throw new Error('no months yet'); });
  w.stop();
  expect(w.seen).toEqual([]);
  await expect.element(page.getByRole('dialog', { name: 'Choose dates' })).toBeVisible();
});

test('DateRangePicker still calls its own onPointerEnter and onFocus', async () => {
  const enter = vi.fn(), focus = vi.fn();
  await render(<DateRangePicker aria-label="Trip" onPointerEnter={enter} onFocus={focus} />);
  await userEvent.click(page.getByRole('textbox', { name: 'Start date' }));
  expect(enter).toHaveBeenCalled();
  expect(focus).toHaveBeenCalled();
});

test('a late part fetched ahead draws at once, and a failed fetch is tried again', async () => {
  let tries = 0;
  const Hello = ({ who }: { who: string }) => <p>Hello {who}</p>;
  const part = latePart<{ who: string }>(() => (++tries === 1 ? Promise.reject(new Error('offline')) : Promise.resolve(Hello)));
  // The first fetch fails: whenReady still goes on, so a press still opens the popup.
  const went = vi.fn();
  await new Promise<void>((done) => part.whenReady(() => { went(); done(); }));
  expect(went).toHaveBeenCalledTimes(1);
  // Drawn before it's loaded, it waits in Suspense and fetches again.
  const first = await render(<part.Part who="late" />);
  await expect.element(page.getByText('Hello late')).toBeVisible();
  expect(tries).toBe(2);
  await first.unmount();
  part.warm();
  // Loaded now: drawn at once, in the first commit.
  const now = await render(<part.Part who="now" />);
  expect(now.container.textContent).toBe('Hello now');
  expect(tries).toBe(2);
});

test('warm after a failed fetch tries again', async () => {
  let tries = 0;
  const part = latePart(() => (++tries === 1 ? Promise.reject(new Error('offline')) : Promise.resolve(() => <p>Back</p>)));
  part.warm();
  await vi.waitFor(() => expect(tries).toBe(1));
  await new Promise((r) => setTimeout(r, 0));
  part.warm();
  await vi.waitFor(() => expect(tries).toBe(2));
  await new Promise<void>((done) => part.whenReady(done));
  expect(tries).toBe(2);
});

test('a part whose fetch fails draws nothing instead of throwing to the error boundary, and a later mount draws it once it loads', async () => {
  let fail = true;
  const part = latePart(() => (fail ? Promise.reject(new Error('offline')) : Promise.resolve(() => <p>Back</p>)));
  const caught = vi.fn();
  class Catch extends React.Component<{ children: React.ReactNode }, { broke: boolean }> {
    override state = { broke: false };
    static getDerivedStateFromError() { return { broke: true }; }
    override componentDidCatch(e: unknown) { caught(e); }
    override render() { return this.state.broke ? <p>Broke</p> : this.props.children; }
  }
  const first = await render(<Catch><part.Part /></Catch>);
  await new Promise((r) => setTimeout(r, 50));
  expect(caught).not.toHaveBeenCalled();
  expect(first.container.textContent).toBe('');
  await first.unmount();
  fail = false;
  await render(<Catch><part.Part /></Catch>);
  await expect.element(page.getByText('Back')).toBeVisible();
  expect(caught).not.toHaveBeenCalled();
});
