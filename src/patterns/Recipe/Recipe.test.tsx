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

// Recipe: the facts as a description list, ingredients that rescale and say so, and each ingredient and step a checkbox
// named by its text, a ticked one struck through and its step saying "done".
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
    expect(spaced(document.querySelector('dl')?.textContent)).toBe(`Prep${mins(10)}Cook${mins(35)}Ready in${mins(45)}`);
    expect(document.querySelectorAll('[aria-labelledby="recipe-steps"] ol > li')).toHaveLength(4);
  });

  test('the times read in the page\'s language, as Indonesian writes them: "10 mnt", not "10 min"', async () => {
    await render(<SerupaProvider locale="id"><Recipe /></SerupaProvider>);
    expect([spaced(document.querySelector('dl')?.textContent), document.querySelector('dl time')?.getAttribute('datetime')]).toEqual([`Prep${mins(10, 'id')}Cook${mins(35, 'id')}Ready in${mins(45, 'id')}`, 'PT10M']);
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

  test('ticking an ingredient or a step is named by its text, and the count says how many are done', async () => {
    const screen = await render(<Recipe />);
    const lentils = screen.getByRole('checkbox', { name: /red lentils, rinsed/ });
    await lentils.click();
    expect((lentils.element() as HTMLInputElement).checked).toBe(true);
    await lentils.click();
    expect((lentils.element() as HTMLInputElement).checked).toBe(false);
    const step = screen.getByRole('checkbox', { name: /^Add the garlic and cumin/ });
    await step.click();
    expect(norm(document.body.textContent)).toContain('1 of 4 steps done.');
    expect(getComputedStyle(document.querySelectorAll('ol label[for^="recipe-step"]')[1]!).textDecorationLine).toBe('line-through');
    for (const n of [0, 2, 3]) await userEvent.click(document.querySelectorAll<HTMLInputElement>('ol input[type="checkbox"]')[n]!);
    expect(document.body.textContent).toContain('Every step done. Enjoy!');
    await step.click();
    expect(norm(document.body.textContent)).toContain('3 of 4 steps done.');
  });

  test('amounts for the recipe’s own number of people are shown as written', () => {
    expect(scaleAmount(1.2, 4, 4)).toBe(1.2);
    expect(scaleAmount(0.1, 2, 2)).toBe(0.1);
    expect(scaleAmount(1.2, 4, 8)).toBe(2.5);
  });

  test('a recipe of one step counts it as one step', async () => {
    const one: RecipeData = { title: 'Toast', about: 'Bread, toasted.', image: '', imageAlt: '', prep: 1, cook: 2, serves: 1, ingredients: [{ id: 'b', amount: 1, unit: '', name: 'slice of bread' }], steps: ['Toast the bread.'] };
    const screen = await render(<Recipe recipe={one} />);
    expect(norm(document.querySelector('main')!.textContent)).toContain('0 of 1 step done.');
    await screen.unmount();
  });

  test('another recipe in the same place starts with none of its steps done', async () => {
    const a: RecipeData = { title: 'Toast', about: 'Bread, toasted.', image: '', imageAlt: '', serves: 2, prep: 1, cook: 2, ingredients: [{ id: 'b', amount: 2, unit: 'slices', name: 'bread' }], steps: ['Slice', 'Toast', 'Butter'] };
    const b: RecipeData = { ...a, title: 'Tea', serves: 1, ingredients: [{ id: 't', amount: 1, unit: 'bag', name: 'tea' }], steps: ['Boil', 'Steep'] };
    const screen = await render(<SerupaProvider locale="en-US"><Recipe recipe={a} /></SerupaProvider>);
    for (const s of a.steps) await screen.getByRole('checkbox', { name: s }).click();
    await expect.element(screen.getByText('Every step done. Enjoy!')).toBeVisible();
    await screen.rerender(<SerupaProvider locale="en-US"><Recipe recipe={b} /></SerupaProvider>);
    await expect.element(screen.getByText('0 of 2 steps done.')).toBeVisible();
    expect([screen.getByRole('checkbox', { name: 'Boil' }).element().matches(':checked'), screen.getByRole('spinbutton', { name: 'Servings' }).element().getAttribute('aria-valuenow')]).toEqual([false, '1']);
  });

  test('on a page with its own digits, one person and the servings hint are in them too', async () => {
    const one: RecipeData = { title: 'Toast', about: 'Bread, toasted.', image: '', imageAlt: '', prep: 1, cook: 2, serves: 1, ingredients: [], steps: ['Toast the bread.'] };
    const screen = await render(<SerupaProvider locale="ar-EG"><Recipe recipe={one} /></SerupaProvider>);
    await expect.element(screen.getByText('From ١ to ٢٤.')).toBeVisible();
    expect(document.body.textContent).not.toMatch(/[0-9]/);
  });
});
