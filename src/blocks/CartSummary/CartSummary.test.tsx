import * as React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Toaster, toast } from '../../components/Toast/Toast';
import { SerupaProvider } from '../../internal/provider';
import { CartSummary, type CartItem, type CartSummaryProps } from './CartSummary';

const items: CartItem[] = [
  { id: 'linen', name: 'Linen shirt', href: '/p/linen', price: 39, quantity: 2, max: 5 },
  { id: 'oxford', name: 'Oxford shirt', href: '/p/oxford', price: 32, quantity: 1 },
];
/** The cart with its items in state, as an app keeps them; onRemove and onQuantityChange are spied on too. */
function Cart({ initial = items, spy, ...rest }: Partial<CartSummaryProps> & { initial?: readonly CartItem[]; spy?: { remove?: (id: string) => void; quantity?: (id: string, n: number) => void } }) {
  const [list, setList] = React.useState(initial);
  return <SerupaProvider locale="en-US"><CartSummary items={list} currency="USD" onCheckout={() => {}} {...rest}
    onQuantityChange={(id, n) => { spy?.quantity?.(id, n); setList((all) => all.map((i) => (i.id === id ? { ...i, quantity: n } : i))); }}
    onRemove={(id) => { spy?.remove?.(id); setList((all) => all.filter((i) => i.id !== id)); }} /><Toaster /></SerupaProvider>;
}
// The cart's own items (the Toaster's toasts are list items too).
const rows = () => page.getByRole('region', { name: 'Your cart' }).getByRole('listitem').elements();
const sums = () => [...document.querySelectorAll('dl > div, dl > dt')].map((n) => (n.textContent || '').replace(/\s/g, ' '));
// What the page's announcer said last (the polite live region the announce helper writes to).
const said = () => [...document.querySelectorAll('[aria-live="polite"]')].map((n) => n.textContent).join(' ');

afterEach(() => { toast.dismiss(); });

// Cart summary (RU19): a region named by its heading, items as a list with quantity and Remove named after each, Remove
// with Undo and focus kept, a coupon that says why it doesn't apply, and the new total said once it settles.
describe('Blocks/Cart summary', () => {
  test('Enter twice on the coupon before the first answer checks it once (hunt 4)', async () => {
    const onApplyCoupon = vi.fn(() => new Promise<number>(() => {}));
    await render(<Cart onApplyCoupon={onApplyCoupon} />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Coupon code' }), 'SAVE10');
    const form = (page.getByRole('textbox', { name: 'Coupon code' }).element() as HTMLInputElement).form!;
    form.requestSubmit(); form.requestSubmit();
    await new Promise((r) => setTimeout(r, 50));
    expect(onApplyCoupon).toHaveBeenCalledTimes(1);
  });

  // The rows line up as columns: a long name wraps inside its own space rather than pushing its row's quantity across
  // and its total onto a line of its own (the name's basis was thrown away by flex-auto, so it grew to its whole name).
  test('each row puts its quantity in the same place and its total on the quantity\'s line, a long name too', async () => {
    const image = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>');
    const long = [...items, { id: 'batik', name: 'Batik shirt, short sleeves', href: '/p/batik', price: 45.5, quantity: 1 }].map((i) => ({ ...i, image }));
    await render(<div style={{ width: 494 }}><Cart initial={long} /></div>);
    const at = rows().map((li) => {
      const q = li.querySelector('input')!.getBoundingClientRect(), total = li.lastElementChild!.getBoundingClientRect();
      return [q.left, Math.abs((total.top + total.bottom) / 2 - (q.top + q.bottom) / 2) < 4] as const;
    });
    // within 3px: the totals' own widths differ by a pixel or two ($78.00, $45.50)
    expect(at.map(([left, line]) => [Math.abs(left - at[0]![0]) <= 3, line])).toEqual(at.map(() => [true, true]));
  });

  test('a region named by its heading, the items a list, the sums a description list down to the total', async () => {
    await render(<Cart taxRate={0.1} />);
    await expect.element(page.getByRole('region', { name: 'Your cart' })).toBeVisible();
    expect(rows()).toHaveLength(2);
    expect(document.querySelector('ul')!.getAttribute('role')).toBe('list');
    expect(sums().join(' | ')).toMatch(/Subtotal.*\$110\.00.*Tax \(10%\).*\$11\.00.*Total.*\$121\.00/);
  });

  test('each quantity and Remove is named after its item, starting with the words people see', async () => {
    await render(<Cart />);
    await expect.element(page.getByRole('spinbutton', { name: 'Quantity, Linen shirt' })).toHaveValue('2');
    await expect.element(page.getByRole('button', { name: 'Remove Oxford shirt' })).toHaveTextContent('Remove');
  });

  test('a quantity changes the line and the total, and the new total is said once it settles', async () => {
    const quantity = vi.fn();
    await render(<Cart spy={{ quantity }} />);
    const field = page.getByRole('spinbutton', { name: 'Quantity, Oxford shirt' });
    await userEvent.click(field);
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(quantity).toHaveBeenLastCalledWith('oxford', 3);
    await expect.poll(() => sums().join(' | ')).toMatch(/Total.*\$174\.00/);
    await expect.poll(said).toContain('Total $174.00');
  });

  test('Remove takes the item away at once with Undo, moves focus to the next name, and removes it for good only when the toast goes', async () => {
    const remove = vi.fn();
    await render(<Cart spy={{ remove }} />);
    await userEvent.click(page.getByRole('button', { name: 'Remove Linen shirt' }));
    await expect.poll(() => rows().length).toBe(1);
    await expect.poll(() => document.activeElement?.textContent).toBe('Oxford shirt');
    await userEvent.click(page.getByRole('button', { name: 'Undo' }));
    await expect.poll(() => rows().length).toBe(2);
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole('button', { name: 'Remove Oxford shirt' }));
    toast.dismiss();
    await expect.poll(() => remove.mock.calls).toEqual([['oxford']]);
  });

  test('an item removed for good and then added again (the same product) shows in the cart and its sums', async () => {
    let add: () => void = () => {};
    function Shop() {
      const [list, setList] = React.useState<readonly CartItem[]>(items);
      add = () => setList((all) => [...all, items[0]!]);
      return <SerupaProvider locale="en-US"><CartSummary items={list} currency="USD" onCheckout={() => {}} onQuantityChange={() => {}}
        onRemove={(id) => setList((all) => all.filter((i) => i.id !== id))} /><Toaster /></SerupaProvider>;
    }
    await render(<Shop />);
    await userEvent.click(page.getByRole('button', { name: 'Remove Linen shirt' }));
    toast.dismiss();
    await expect.poll(() => rows().length).toBe(1);
    add();
    await expect.poll(() => rows().map((r) => r.querySelector('a')?.textContent)).toEqual(['Oxford shirt', 'Linen shirt']);
    expect(sums()[0]).toContain('$110.00');
  });

  test('removing the last item leaves focus on the heading, and the empty cart says so with a way back', async () => {
    await render(<Cart initial={items.slice(1)} continueHref="/shop" />);
    await userEvent.click(page.getByRole('button', { name: 'Remove Oxford shirt' }));
    await expect.poll(() => document.activeElement?.textContent).toBe('Your cart');
    await expect.element(page.getByText('Your cart is empty.')).toBeVisible();
    await expect.element(page.getByRole('link', { name: 'Continue shopping' })).toHaveAttribute('href', '/shop');
  });

  test('a coupon that doesn\'t apply says why in its field; one that does adds a discount line, and Remove coupon takes it off', async () => {
    const onApplyCoupon = (code: string) => (code === 'SAVE10' ? Promise.resolve(10) : Promise.reject(new Error('That code has expired.')));
    await render(<Cart onApplyCoupon={onApplyCoupon} />);
    const field = page.getByRole('textbox', { name: 'Coupon code' });
    await userEvent.type(field, 'OLD5{Enter}');
    await expect.element(field).toHaveAttribute('aria-invalid', 'true');
    await expect.element(field).toHaveAccessibleDescription(/That code has expired\./);
    await userEvent.clear(field);
    await userEvent.type(field, 'SAVE10');
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect.poll(() => sums().join(' | ')).toMatch(/Discount \(SAVE10\).*−\$10\.00.*Total.*\$100\.00/);
    await expect.element(field).toHaveValue('');
    await userEvent.click(page.getByRole('button', { name: 'Remove coupon' }));
    await expect.poll(() => sums().join(' | ')).not.toMatch(/Discount/);
  });

  test('Check out is busy until it settles', async () => {
    let done!: () => void;
    await render(<Cart onCheckout={() => new Promise<void>((r) => { done = r; })} />);
    const button = page.getByRole('button', { name: 'Check out' });
    await userEvent.click(button);
    await expect.element(button).toHaveAttribute('aria-busy', 'true');
    done();
    await expect.element(button).not.toHaveAttribute('aria-busy', 'true');
  });

  test('Check out right after a Remove, while its Undo is still up, removes the item for good first, so the order leaves it out', async () => {
    const ordered: string[][] = [];
    function Shop() {
      const [list, setList] = React.useState(items);
      return <SerupaProvider locale="en-US"><CartSummary items={list} currency="USD" onQuantityChange={() => {}}
        onRemove={(id) => setList((all) => all.filter((i) => i.id !== id))} onCheckout={() => { ordered.push(list.map((i) => i.id)); }} /><Toaster /></SerupaProvider>;
    }
    await render(<Shop />);
    await userEvent.click(page.getByRole('button', { name: 'Remove Linen shirt' }));
    await userEvent.click(page.getByRole('button', { name: 'Check out' }));
    await expect.poll(() => ordered).toEqual([['oxford']]);
    expect(page.getByRole('button', { name: 'Undo' }).elements()).toHaveLength(0);
  });

  test('money is written the locale\'s way, with the words in its language', async () => {
    await render(<SerupaProvider locale="id-ID"><CartSummary items={[{ id: 'b', name: 'Kemeja batik', price: 520000, quantity: 2 }]} currency="IDR" taxRate={0.11}
      onQuantityChange={() => {}} onRemove={() => {}} onCheckout={() => {}} labels={{ title: 'Keranjang Anda', tax: (r) => `PPN (${r})` }} /></SerupaProvider>);
    await expect.element(page.getByRole('region', { name: 'Keranjang Anda' })).toBeVisible();
    expect(sums().join(' | ')).toMatch(/PPN \(11%\).*Rp 114\.400.*Total.*Rp 1\.154\.400/);
  });

  test('in dinars (three decimals), the tax is to the fils, not rounded to two decimals', async () => {
    await render(<SerupaProvider locale="en-US"><CartSummary items={[{ id: 'k', name: 'Dates', price: 1.234, quantity: 1 }]} currency="KWD" taxRate={0.1}
      onQuantityChange={() => {}} onRemove={() => {}} onCheckout={() => {}} /></SerupaProvider>);
    expect(sums().join(' | ')).toMatch(/Tax.*KWD\s?0\.123\b/);
  });

  test('loading: the cart is busy under its heading with one name, and the total it arrives with isn\'t said as a change', async () => {
    const props = { currency: 'USD', onCheckout: () => {}, onQuantityChange: () => {}, onRemove: () => {} };
    const screen = await render(<SerupaProvider locale="en-US"><CartSummary {...props} items={[]} loading /></SerupaProvider>);
    const region = screen.getByRole('region', { name: 'Your cart' });
    await expect.element(region).toHaveAttribute('aria-busy', 'true');
    await expect.poll(() => [...region.element().querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))).toEqual(['Loading your cart']);
    expect(region.element().textContent).not.toContain('Your cart is empty.');
    await screen.rerender(<SerupaProvider locale="en-US"><CartSummary {...props} items={items} /></SerupaProvider>);
    await expect.poll(() => sums().join(' | ')).toMatch(/Total.*\$110\.00/);
    await new Promise((r) => setTimeout(r, 700));
    expect(said()).not.toContain('Total $110.00');
    expect(region.element().hasAttribute('aria-busy')).toBe(false);
  });

  test('a failed load says so under the heading, and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Cart loadFailed onRetry={onRetry} headingLevel={3} labels={{ loadFailed: 'Couldn’t load the cart' }} />);
    await expect.element(screen.getByRole('heading', { name: 'Couldn’t load the cart', level: 4 })).toBeVisible();
    expect(rows()).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  test('pressing Check out twice, before it shows it is busy, checks out once', async () => {
    const onCheckout = vi.fn(() => new Promise<void>(() => {}));
    await render(<Cart onCheckout={onCheckout} />);
    const button = page.getByRole('button', { name: 'Check out' }).element() as HTMLButtonElement;
    button.click(); button.click();
    await new Promise((r) => setTimeout(r, 50));
    expect(onCheckout).toHaveBeenCalledTimes(1);
  });
});

describe('hunt r4', () => {
  test('hunt r4: Add to cart on a product whose removal Undo is still up shows it in the cart, and checking out orders it', async () => {
    const ordered: string[][] = [];
    function Shop() {
      const [list, setList] = React.useState<readonly CartItem[]>(items);
      const add = () => setList((all) => all.some((i) => i.id === 'linen') ? all.map((i) => (i.id === 'linen' ? { ...i, quantity: i.quantity + 1 } : i)) : [...all, { ...items[0]!, quantity: 1 }]);
      return <SerupaProvider locale="en-US">
        <button type="button" onClick={add}>Add Linen shirt to cart</button>
        <CartSummary items={list} currency="USD" onQuantityChange={() => {}} onRemove={(id) => setList((all) => all.filter((i) => i.id !== id))}
          onCheckout={() => { ordered.push(list.map((i) => i.id)); }} />
        <Toaster /></SerupaProvider>;
    }
    await render(<Shop />);
    await userEvent.click(page.getByRole('button', { name: 'Remove Linen shirt' }));
    await expect.element(page.getByText('Removed Linen shirt')).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Add Linen shirt to cart' }));
    await userEvent.click(page.getByRole('button', { name: 'Check out' }));
    await expect.poll(() => ordered.length).toBe(1);
    expect(ordered[0]).toContain('linen');
  });

  test('hunt r4: a code typed while the last coupon is being checked is still in the field once that check answers', async () => {
    let answer = (_n: number) => {};
    const onApplyCoupon = vi.fn(() => new Promise<number>((ok) => { answer = ok; }));
    await render(<Cart onApplyCoupon={onApplyCoupon} />);
    const box = page.getByRole('textbox', { name: 'Coupon code' });
    await userEvent.fill(box, 'SAVE10');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => onApplyCoupon.mock.calls.length).toBe(1);
    await userEvent.fill(box, 'FREESHIP');
    answer(10);
    await expect.poll(sums).toContain('Discount (SAVE10)−$10.00Remove coupon');
    expect((box.element() as HTMLInputElement).value).toBe('FREESHIP');
  });
});

describe('CartSummary: a double press of Remove, and a cart gone during Check out', () => {
  test('two quick presses of Remove open one Undo and remove once, and Check out leaves no Undo behind', async () => {
    const remove = vi.fn(), onCheckout = vi.fn();
    await render(<Cart spy={{ remove }} onCheckout={onCheckout} />);
    const b = page.getByRole('button', { name: 'Remove Linen shirt' }).element() as HTMLButtonElement;
    b.click();
    b.click();
    await expect.poll(() => page.getByRole('button', { name: 'Undo' }).elements().length).toBe(1);
    await userEvent.click(page.getByRole('button', { name: 'Check out' }));
    await expect.poll(() => onCheckout.mock.calls.length).toBe(1);
    expect(remove).toHaveBeenCalledTimes(1);
    expect(page.getByRole('button', { name: 'Undo' }).elements()).toHaveLength(0);
  });

  test('a cart gone while Check out makes its removals final checks nothing out', async () => {
    const onCheckout = vi.fn();
    const screen = await render(<Cart onCheckout={onCheckout} />);
    await userEvent.click(page.getByRole('button', { name: 'Remove Linen shirt' }));
    (page.getByRole('button', { name: 'Check out' }).element() as HTMLButtonElement).click();
    await screen.unmount();
    await new Promise((done) => setTimeout(done, 50));
    expect(onCheckout).not.toHaveBeenCalled();
  });
});
