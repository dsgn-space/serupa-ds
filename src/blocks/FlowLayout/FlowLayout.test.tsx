import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { FlowLayout } from './FlowLayout';

const STEPS = ['Recipient', 'Amount', 'Review'];

// Flow layout: a skip link into the one main, named steps, and Back and Close in words.
describe('Blocks/Flow layout', () => {
  test('the skip link is first, into the one main; the steps are named and mark the current one', async () => {
    const screen = await render(<FlowLayout steps={STEPS} current={1} stepsLabel="Transfer steps" closeHref="#accounts"><h1>Amount</h1></FlowLayout>);
    await userEvent.tab();
    expect(document.activeElement?.getAttribute('href')).toBe('#main');
    expect(document.querySelectorAll('main')).toHaveLength(1);
    expect(screen.getByRole('navigation', { name: 'Transfer steps' }).element().querySelector('[aria-current="step"]')?.textContent).toContain('Amount');
    expect(screen.getByRole('link', { name: 'Close' }).element().getAttribute('href')).toBe('#accounts');
  });

  test('onStepClick makes the steps that are done buttons; onBack and onClose are buttons', async () => {
    const onStepClick = vi.fn(), onBack = vi.fn(), onClose = vi.fn();
    const screen = await render(<FlowLayout steps={STEPS} current={1} onStepClick={onStepClick} onBack={onBack} onClose={onClose} closeLabel="Cancel transfer"><h1>Amount</h1></FlowLayout>);
    await screen.getByRole('button', { name: /Recipient/ }).click();
    await screen.getByRole('button', { name: 'Back' }).click();
    await screen.getByRole('button', { name: 'Cancel transfer' }).click();
    expect(onStepClick).toHaveBeenCalledWith(0);
    expect([onBack.mock.calls.length, onClose.mock.calls.length]).toEqual([1, 1]);
  });

  test('one step: no steps, and no way out it wasn’t given', async () => {
    await render(<FlowLayout><h1>Amount</h1></FlowLayout>);
    expect(document.querySelector('nav')).toBeNull();
    expect(document.querySelector('header button, header a[aria-label]')).toBeNull();
  });

  test('at 320px the steps take their own row and nothing scrolls sideways', async () => {
    await page.viewport(320, 640);
    try {
      await render(<FlowLayout steps={STEPS} current={1} closeHref="#accounts"><h1>Amount</h1></FlowLayout>);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
      expect(document.querySelector('header nav')!.getBoundingClientRect().top).toBeGreaterThan(document.querySelector('header a[href="#accounts"]')!.getBoundingClientRect().top);
    } finally { await page.viewport(900, 700); }
  });
});
