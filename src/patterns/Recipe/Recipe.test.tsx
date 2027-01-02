import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { Recipe, scaleAmount, type RecipeData } from './Recipe';
import { SerupaProvider } from '../../internal/provider';
import { formatDuration } from '../../components/Duration/Duration';

// A time as the browser's own language writes it, which the second-language runs change.
const mins = (n: number, locale?: string) => formatDuration(n, locale, { unit: 'minute' });
// Shown, a number and its unit are held together with a no-break space.
const spaced = (t: string | null | undefined) => (t ?? '').replace(/\u00a0/g, ' ');

const active = () => document.activeElement as HTMLElement;
const norm = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/٫/g, '.');
const ingredients = () => [...document.querySelectorAll('[aria-labelledby="recipe-ingredients"] li')].map((l) => norm(l.textContent));

// Recipe: the facts as a description list, ingredients that rescale and say so, and each ingredient a checkbox
// named by its text, a ticked one struck through.
describe('Patterns/Recipe', () => {
  test('amounts for more or fewer people', () => {
    expect([scaleAmount(2, 4, 2), scaleAmount(1.5, 4, 6), scaleAmount(250, 4, 6), scaleAmount(1, 4, 3), scaleAmount(0.5, 4, 1)]).toEqual([1, 2.25, 375, 0.75, 0.25]);
  });

  test('one main and h1, the skip link first, the picture described, and the facts', async () => {
    const screen = await render(<Recipe />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Red lentil soup']);
    expect(screen.getByRole('img', { name: /^A bowl of orange lentil soup/ }).elements()).toHaveLength(1);
    expect(spaced(document.querySelector('dl')?.textContent)).toBe(`Prep${mins(10)}Cook${mins(35)}Total${mins(45)}`);
    expect(document.querySelectorAll('[aria-labelledby="recipe-steps"] ol > li')).toHaveLength(4);
  });

  test('the times read in the page\'s language, as Indonesian writes them: "10 mnt", not "10 min"', async () => {
    await render(<SerupaProvider locale="id"><Recipe /></SerupaProvider>);
    expect([spaced(document.querySelector('dl')?.textContent), document.querySelector('dl time')?.getAttribute('datetime')]).toEqual([`Prep${mins(10, 'id')}Cook${mins(35, 'id')}Total${mins(45, 'id')}`, 'PT10M']);
  });

  test('Servings rescales every amount and says so', async () => {
    const screen = await render(<Recipe />);
    expect(ingredients()[4]).toBe('250 g red lentils, rinsed');
    await screen.getByRole('spinbutton', { name: /^Servings/ }).fill('6');
    await userEvent.tab();
    await expect.poll(() => ingredients()[4]).toBe('375 g red lentils, rinsed');
    expect(ingredients()[3]).toMatch(/^2[.,]25 tsp ground cumin/);
    expect(ingredients()[8]).toBe('Salt and pepper, to taste');
    await expect.poll(() => norm(document.body.textContent)).toContain('Amounts now for 6 people.');
  });

  test('ticking an ingredient is named by its text and strikes it through', async () => {
    const screen = await render(<Recipe />);
    const lentils = screen.getByRole('checkbox', { name: /red lentils, rinsed/ });
    await lentils.click();
    expect((lentils.element() as HTMLInputElement).checked).toBe(true);
    await lentils.click();
    expect((lentils.element() as HTMLInputElement).checked).toBe(false);
    expect(screen.getByRole('heading', { level: 3 }).elements()).toHaveLength(4);
  });

  test('amounts for the recipe’s own number of people are shown as written', () => {
    expect(scaleAmount(1.2, 4, 4)).toBe(1.2);
    expect(scaleAmount(0.1, 2, 2)).toBe(0.1);
    expect(scaleAmount(1.2, 4, 8)).toBe(2.5);
  });

  test('another recipe in the same place starts with nothing ticked and its own servings', async () => {
    const a: RecipeData = { title: 'Toast', about: 'Bread, toasted.', image: '', imageAlt: '', serves: 2, prep: 1, cook: 2, ingredients: [{ id: 'b', amount: 2, unit: 'slices', name: 'bread' }], steps: ['Slice', 'Toast', 'Butter'] };
    const b: RecipeData = { ...a, title: 'Tea', serves: 1, ingredients: [{ id: 'b', amount: 1, unit: 'bag', name: 'tea' }], steps: ['Boil', 'Steep'] };
    const screen = await render(<SerupaProvider locale="en-US"><Recipe recipe={a} /></SerupaProvider>);
    await screen.getByRole('checkbox', { name: /bread/ }).click();
    await screen.rerender(<SerupaProvider locale="en-US"><Recipe recipe={b} /></SerupaProvider>);
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Tea' })).toBeVisible();
    expect([screen.getByRole('checkbox', { name: /tea/ }).element().matches(':checked'), screen.getByRole('spinbutton', { name: 'Servings' }).element().getAttribute('aria-valuenow')]).toEqual([false, '1']);
  });

  test('on a page with its own digits, one person is in them too', async () => {
    const one: RecipeData = { title: 'Toast', about: 'Bread, toasted.', image: '', imageAlt: '', prep: 1, cook: 2, serves: 1, ingredients: [], steps: ['Toast the bread.'] };
    await render(<SerupaProvider locale="ar-EG"><Recipe recipe={one} /></SerupaProvider>);
    expect(document.body.textContent).not.toMatch(/[0-9]/);
  });
});
