import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Button } from '../../components/Button/Button';
import { ActionBar } from './ActionBar';

// Action bar: a named region when it stands alone, sticky only when asked, its button in reach at every width.
describe('Blocks/Action bar', () => {
  test('a label makes it a region; without one it is no landmark', async () => {
    const screen = await render(<ActionBar label="Your stay" action={<Button>Continue</Button>}>Garden room</ActionBar>);
    await expect.element(screen.getByRole('region', { name: 'Your stay' }).getByRole('button', { name: 'Continue' })).toBeVisible();
    await screen.rerender(<ActionBar action={<Button>Continue</Button>}>Garden room</ActionBar>);
    expect(document.querySelector('section')).toBeNull();
  });

  test('it is in the page’s flow until it is sticky', async () => {
    const screen = await render(<ActionBar label="Your stay" action={<Button>Continue</Button>} />);
    const at = () => getComputedStyle(document.querySelector('section')!).position;
    expect(at()).toBe('static');
    await screen.rerender(<ActionBar label="Your stay" sticky action={<Button>Continue</Button>} />);
    expect(at()).toBe('sticky');
  });

  test('on a phone the button takes the full width in the flow, and stays beside the words when sticky', async () => {
    await page.viewport(390, 700);
    try {
      const screen = await render(<ActionBar action={<Button>Continue</Button>}><p className="m-0">Garden room</p></ActionBar>);
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      expect(box('button').top).toBeGreaterThanOrEqual(box('p').bottom);
      expect(box('button').width).toBeGreaterThan(300);
      await screen.rerender(<ActionBar sticky action={<Button>Continue</Button>}><p className="m-0">Garden room</p></ActionBar>);
      expect(box('button').left).toBeGreaterThan(box('p').left);
      expect(box('button').top).toBeLessThan(box('p').bottom);
    } finally { await page.viewport(900, 700); }
  });
});
