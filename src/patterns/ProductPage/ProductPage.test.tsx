import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { ProductPage, countItems, countReviews, lineName, missingOptions, saving, type ProductInfo } from './ProductPage';

const active = () => document.activeElement as HTMLElement;
const toasted = (text: string) => [...document.querySelectorAll('li')].some((e) => e.textContent?.includes(text) && e.querySelector('button[aria-label="Dismiss"]'));
const px = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>');
const mug: ProductInfo = {
  name: 'Mug', summary: 'Holds tea.', price: 12, was: 16, rating: 4, left: 3,
  pictures: [{ src: px, alt: 'The mug from the side' }, { src: px + '#2', alt: 'The mug from above' }],
  options: [
    { id: 'color', label: 'Color', choices: [{ value: 'red', label: 'Red' }, { value: 'blue', label: 'Blue' }] },
    { id: 'size', label: 'Size', choices: [{ value: 's', label: 'Small' }, { value: 'l', label: 'Large', soldOut: true }, { value: 'm', label: 'Medium' }] },
  ],
  details: [{ term: 'Material', value: 'Stoneware' }],
  delivery: 'Arrives in a week.',
  reviews: [{ id: 'r1', author: 'Ana', rating: 5, date: '2025-02-18', title: 'Keeps tea hot', body: 'Thick walls.' }],
};

// Product page: the choices are named groups, a missing one is asked for by name, adding says what went in the
// cart, and a failed add keeps every choice.
describe('Patterns/Product page', () => {
  test('the words for a saving, the options still to choose, what was added, and counts', () => {
    expect([saving(39, 52), saving(39), saving(39, 39), saving(40, 30)]).toEqual([25, null, null, null]);
    expect(missingOptions(mug.options, {})).toEqual(['color', 'size']);
    expect(missingOptions(mug.options, { color: 'red', size: 'l' })).toEqual([]);   // out of stock still counts as picked: the page offers Notify me
    expect(missingOptions(mug.options, { color: 'red', size: 'm' })).toEqual([]);
    expect(lineName(mug, { options: { color: 'blue', size: 'm' }, quantity: 2 })).toBe('2 × Mug, Blue, Medium');
    expect(lineName(mug, { options: {}, quantity: 1 }, '١')).toBe('١ × Mug');
    expect([countItems(1), countItems(0), countItems(3, '٣'), countReviews(1), countReviews(12)]).toEqual(['1 item', '0 items', '٣ items', '1 review', '12 reviews']);
  });

  test('one main and h1 named by the product, the skip link first, every picture with its own alt, and the sale in words', async () => {
    const screen = await render(<ProductPage product={mug} />);
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Mug']);
    expect(screen.getByRole('heading', { level: 2 }).elements().map((h) => h.textContent)).toEqual(['Product details', 'Reviews']);
    expect([...document.querySelectorAll('main img')].filter((i) => !i.closest('dialog, button')).map((i) => i.getAttribute('alt'))).toEqual(['The mug from the side', 'The mug from above']);
    await expect.element(screen.getByRole('region', { name: 'Pictures of Mug' })).toBeVisible();
    expect(document.body.textContent).toContain('Was ');
    expect(document.body.textContent).toMatch(/\S+% off/);
    expect(document.body.textContent).toMatch(/Only .+ left/);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('View full size opens the pictures at the one showing; moving there moves the Carousel, and Escape gives focus back', async () => {
    const screen = await render(<ProductPage product={mug} />);
    const viewer = () => document.querySelector<HTMLDialogElement>('dialog');
    const title = () => document.getElementById(viewer()!.getAttribute('aria-labelledby') || '')?.textContent;
    const view = screen.getByRole('button', { name: 'View full size' });
    await view.click();
    await expect.poll(() => viewer()?.open).toBe(true);
    expect(title()).toBe('The mug from the side');
    await screen.getByRole('button', { name: 'Next image' }).click();
    await expect.poll(title).toBe('The mug from above');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => viewer()?.open ?? false).toBe(false);
    expect(active().textContent).toBe('View full size');
    expect(document.querySelector('[aria-roledescription="slide"]:not([inert])')?.getAttribute('aria-label')).toMatch(/2|٢|२/);
  });

  test('a size out of stock stays in its group, says so, and picking it offers Notify me in place of Add to cart', async () => {
    const onNotify = vi.fn(() => Promise.resolve()), onAdd = vi.fn();
    const screen = await render(<ProductPage product={mug} onNotify={onNotify} onAddToCart={onAdd} />);
    const size = screen.getByRole('group', { name: /Size/ });
    expect(size.getByRole('radio').elements()).toHaveLength(3);
    expect(size.getByRole('radio', { checked: true }).elements()).toHaveLength(0);
    await expect.element(size.getByRole('radio', { name: 'Large' })).toHaveAccessibleDescription('Out of stock');
    await screen.getByRole('radio', { name: 'Red' }).click();
    await size.getByRole('radio', { name: 'Large' }).click();
    await expect.element(screen.getByRole('status').filter({ hasText: 'Out of stock' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add to cart' }).elements()).toHaveLength(0);
    expect((screen.getByRole('spinbutton', { name: 'Quantity' }).element() as HTMLInputElement).disabled).toBe(true);
    await screen.getByRole('button', { name: 'Notify me' }).click();
    await expect.poll(() => toasted('Mug, Red, Large')).toBe(true);
    expect(onNotify).toHaveBeenCalledWith({ color: 'red', size: 'l' });
    expect(onAdd).not.toHaveBeenCalled();
    await expect.element(screen.getByRole('link', { name: 'Cart, empty' })).toBeVisible();
  });

  test('a request to be notified that fails says so; without onNotify there is no button', async () => {
    const screen = await render(<ProductPage product={{ ...mug, options: [mug.options[1]!] }} onNotify={() => Promise.reject(new Error('offline'))} />);
    await screen.getByRole('radio', { name: 'Large' }).click();
    await screen.getByRole('button', { name: 'Notify me' }).click();
    await expect.element(screen.getByRole('alert').filter({ hasText: 'Couldn’t save your request. Try again.' })).toBeVisible();
    await screen.rerender(<ProductPage product={{ ...mug, options: [mug.options[1]!] }} />);
    expect(screen.getByRole('button', { name: 'Notify me' }).elements()).toHaveLength(0);
  });

  test('colors are swatches named by their color, and the label says which is picked', async () => {
    const screen = await render(<ProductPage product={{ ...mug, options: [{ id: 'color', label: 'Color', choices: [{ value: 'sand', label: 'Sand', swatch: '#e9dfc8' }, { value: 'navy', label: 'Navy', swatch: '#2F55A4' }, { value: 'moss', label: 'Moss', swatch: '#556b2f', soldOut: true }] }] }} />);
    expect(screen.getByRole('radio').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Sand', 'Navy', 'Moss, out of stock']);
    await screen.getByRole('radio', { name: 'Navy' }).click();
    await expect.element(screen.getByText('Color: Navy')).toBeVisible();
  });

  test('Add to cart with a choice missing says which next to its group, focuses its first radio, and sends nothing', async () => {
    const onAdd = vi.fn();
    const screen = await render(<ProductPage product={mug} onAddToCart={onAdd} />);
    await screen.getByRole('radio', { name: 'Red' }).click();
    await screen.getByRole('button', { name: 'Add to cart' }).click();
    // Scoped to the group: the page's live announcer can hold the same words for a moment.
    await expect.element(screen.getByRole('group', { name: /Size/ }).getByText('Select a size.')).toBeVisible();
    expect(screen.getByRole('group', { name: /Color/ }).element().textContent).not.toContain('Select a color.');
    expect(active().closest('[data-option]')?.getAttribute('data-option')).toBe('size');
    expect(active().getAttribute('value')).toBe('s');
    expect(onAdd).not.toHaveBeenCalled();
    // Picking clears the message.
    await screen.getByRole('radio', { name: 'Medium' }).click();
    expect(screen.getByRole('group', { name: /Size/ }).element().textContent).not.toContain('Select a size.');
  });

  test('two on one page: a missing choice focuses the radio in the form that was sent', async () => {
    const screen = await render(<><ProductPage product={mug} /><ProductPage product={mug} /></>);
    const second = screen.getByRole('button', { name: 'Add to cart' }).nth(1);
    await second.click();
    await expect.element(screen.getByText('Select a color.').first()).toBeVisible();
    expect(active().closest('form')).toBe(second.element().closest('form'));
  });

  test('adding sends the choices and the quantity, says what was added, and the cart link carries the new count', async () => {
    const onAdd = vi.fn(() => Promise.resolve());
    const screen = await render(<ProductPage product={mug} cartCount={1} onAddToCart={onAdd} />);
    await expect.element(screen.getByRole('link', { name: /^Cart, .+ item$/ })).toBeVisible();
    await screen.getByRole('radio', { name: 'Blue' }).click();
    await screen.getByRole('radio', { name: 'Medium' }).click();
    await screen.getByRole('button', { name: 'Increase' }).click();
    await screen.getByRole('button', { name: 'Add to cart' }).click();
    await expect.poll(() => toasted('× Mug, Blue, Medium')).toBe(true);
    expect(onAdd).toHaveBeenCalledWith({ options: { color: 'blue', size: 'm' }, quantity: 2 });
    await expect.element(screen.getByRole('link', { name: /^Cart, .+ items$/ })).toBeVisible();
  });

  test('the quantity keeps to what\'s in stock', async () => {
    const onAdd = vi.fn();
    const screen = await render(<ProductPage product={{ ...mug, left: 2, options: [] }} onAddToCart={onAdd} />);
    const more = screen.getByRole('button', { name: 'Increase' });
    await more.click();
    expect((more.element() as HTMLButtonElement).disabled).toBe(true);
    await screen.getByRole('button', { name: 'Add to cart' }).click();
    await expect.poll(() => onAdd.mock.calls.length).toBe(1);
    expect(onAdd).toHaveBeenCalledWith({ options: {}, quantity: 2 });
  });

  test('an add that fails says so above the button and keeps every choice', async () => {
    const screen = await render(<ProductPage product={mug} onAddToCart={() => Promise.reject(new Error('offline'))} />);
    await screen.getByRole('radio', { name: 'Red' }).click();
    await screen.getByRole('radio', { name: 'Small' }).click();
    await screen.getByRole('button', { name: 'Add to cart' }).click();
    await expect.element(screen.getByRole('alert').filter({ hasText: 'Couldn’t add it to your cart. Try again.' })).toBeVisible();
    expect((screen.getByRole('radio', { name: 'Red' }).element() as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('radio', { name: 'Small' }).element() as HTMLInputElement).checked).toBe(true);
    await expect.element(screen.getByRole('link', { name: 'Cart, empty' })).toBeVisible();
  });

  test('the color in the first picture is picked to start with, and picking another shows its picture; the size guide is a link', async () => {
    const screen = await render(<ProductPage />);
    await expect.element(screen.getByRole('radio', { name: 'Sand' })).toBeChecked();
    await screen.getByRole('radio', { name: 'Navy' }).click();
    await expect.poll(() => document.querySelector('li button[aria-current]')?.getAttribute('aria-label')).toBe('The front of the shirt in Navy');
    expect(screen.getByRole('link', { name: 'Size guide' }).element().getAttribute('href')).toBe('#size-guide');
  });

  test('a group with one choice in stock is already made', async () => {
    const onAdd = vi.fn();
    const one: ProductInfo = { ...mug, options: [{ id: 'size', label: 'Size', choices: [{ value: 's', label: 'Small' }, { value: 'l', label: 'Large', soldOut: true }] }] };
    const screen = await render(<ProductPage product={one} onAddToCart={onAdd} />);
    expect((screen.getByRole('radio', { name: 'Small' }).element() as HTMLInputElement).checked).toBe(true);
    await screen.getByRole('button', { name: 'Add to cart' }).click();
    await expect.poll(() => onAdd.mock.calls.length).toBe(1);
    expect(onAdd).toHaveBeenCalledWith({ options: { size: 's' }, quantity: 1 });
  });

  test('none left says "Sold out" in place of the form; no reviews says so', async () => {
    const screen = await render(<ProductPage product={{ ...mug, left: 0, was: undefined, rating: undefined, reviews: [] }} />);
    expect(document.body.textContent).toContain('Sold out');
    expect(screen.getByRole('button', { name: 'Add to cart' }).elements()).toHaveLength(0);
    expect(screen.getByRole('radio').elements()).toHaveLength(0);
    expect(document.body.textContent).toContain('No reviews yet.');
    expect(document.body.textContent).not.toContain('% off');
  });

  test('the reviews link goes to the reviews, each with its rating as one named image', async () => {
    const screen = await render(<ProductPage product={mug} />);
    const to = screen.getByRole('link', { name: /review$/ }).element().getAttribute('href')!;
    expect([to[0], document.getElementById(to.slice(1))?.tagName]).toEqual(['#', 'H2']);
    expect(screen.getByRole('img', { name: /^Rating, / }).elements()).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 3, name: 'Keeps tea hot' }).elements()).toHaveLength(1);
  });

  test('while it loads: placeholders named once, still an h1; a failed load says so and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<ProductPage loading />);
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading product']);
    expect(screen.getByRole('button', { name: 'Add to cart' }).elements()).toHaveLength(0);
    await screen.rerender(<ProductPage loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load the product' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('ProductPage: a second press before the first send settles sends nothing', () => {
  const twice = (l: { element: () => Element }) => { const b = l.element() as HTMLElement; b.click(); b.click(); };
  test('pressing Add to cart twice adds once', async () => {
    const onAdd = vi.fn((..._a: unknown[]) => new Promise<never>(() => {}));
    const screen = await render(<ProductPage product={mug} onAddToCart={onAdd} />);
    await screen.getByRole('radio', { name: 'Blue' }).click();
    await screen.getByRole('radio', { name: 'Medium' }).click();
    twice(screen.getByRole('button', { name: 'Add to cart' }));
    await expect.poll(() => onAdd.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

describe('ProductPage: Gemini, 25 December', () => {
  test('BUG-001: an option with every choice sold out says sold out, with no form to dead-end in', async () => {
    const gone: ProductInfo = { ...mug, options: [mug.options[0]!, { id: 'size', label: 'Size', choices: mug.options[1]!.choices.map((c) => ({ ...c, soldOut: true })) }] };
    const screen = await render(<ProductPage product={gone} />);
    await expect.element(screen.getByText('Sold out', { exact: true }).first()).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add to cart' }).elements()).toHaveLength(0);
  });

  test('BUG-002: a new cartCount from the app shows in the header', async () => {
    const screen = await render(<ProductPage product={mug} cartCount={1} />);
    await expect.element(screen.getByRole('link', { name: /^Cart, .+ item$/ })).toBeVisible();
    await screen.rerender(<ProductPage product={mug} cartCount={3} />);
    await expect.element(screen.getByRole('link', { name: /^Cart, .+ items$/ })).toBeVisible();
  });

  test('BUG-003: two on one page use no id twice', async () => {
    await render(<><ProductPage product={mug} /><ProductPage product={mug} /></>);
    const ids = [...document.querySelectorAll('[id]')].map((n) => n.id).filter((x) => x !== 'main');
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
  });

  test('BUG-008: a saving under half a percent shows the old price and no "0% off"', async () => {
    const screen = await render(<ProductPage product={{ ...mug, price: 99.6, was: 100 }} />);
    await expect.element(screen.getByText(/^Was /)).toBeVisible();
    expect(screen.getByText(/% off$/).elements()).toHaveLength(0);
  });

  test('BUG-009: the saving is in the locale\'s digits', async () => {
    const { SerupaProvider } = await import('../../internal/provider');
    const screen = await render(<SerupaProvider locale="ar-EG"><ProductPage product={mug} /></SerupaProvider>);
    await expect.element(screen.getByText(/% off$/)).toHaveTextContent('٢٥% off');
  });

  test('BUG-010: with no pictures there is no View full size', async () => {
    const screen = await render(<ProductPage product={{ ...mug, pictures: [] }} />);
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Mug' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'View full size' }).elements()).toHaveLength(0);
  });
});
