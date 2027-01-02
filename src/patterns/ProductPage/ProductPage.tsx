'use client';
import * as React from 'react';
import type { IconData } from '../../material/types';
import { Icon } from '../../components/Icon/Icon';
import { AssignmentReturn, LocalShipping } from '../../material/icons';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Breadcrumb, BreadcrumbItem } from '../../components/Breadcrumb/Breadcrumb';
import { Carousel } from '../../components/Carousel/Carousel';
import { Image } from '../../components/Image/Image';
import { Lightbox } from '../../components/Lightbox/Lightbox';
import { ColorPicker } from '../../components/ColorPicker/ColorPicker';
import { VisuallyHidden } from '../../components/VisuallyHidden/VisuallyHidden';
import { Rating } from '../../components/Rating/Rating';
import { Link } from '../../components/Link/Link';
import { Field } from '../../components/Field/Field';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { Alert } from '../../components/Alert/Alert';
import { Accordion, AccordionItem } from '../../components/Accordion/Accordion';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { RelativeTime } from '../../components/RelativeTime/RelativeTime';
import { Toaster, toast } from '../../components/Toast/Toast';
import { FormattedNumber } from '../../components/FormattedNumber/FormattedNumber';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { Avatar } from '../../components/Avatar/Avatar';
import { Stack } from '../../components/Stack/Stack';
import { ANA, CHEN, LINEN, LINEN_BACK, LINEN_NAVY } from './productPagePictures';

/* Product page: one product in a shop, with its pictures, its price, the choices to make (color, size), how many,
   and Add to cart. For an app to copy. What it carries (WCAG 2.2):
   - 1.1.1: every picture has its own alt text, which says what that picture shows that the others don't. The
     pictures are a Carousel that never moves on its own, and View full size opens a Lightbox at the one showing,
     which goes through them all by arrows or swipe, and back to the same picture in the Carousel.
   - 1.3.1, 1.4.1: the old price is struck through beside the new one, and a screen reader hears "Was" before it; the
     saving is a Badge. The rating is one image named by its value, with the number of reviews as a link to them.
   - 1.3.1, 4.1.2: each choice is a group of radios named by its label, which also says what's picked ("Color: Sand").
     Colors are swatches; sizes are tiles. One that's out of stock has a line across it and says "Out of stock" to a
     screen reader. It can still be picked: then the page says so in words and offers Notify me in place of Add to cart.
   - 3.3.1, 3.3.3: Add to cart with a choice missing says which ("Select a size.") next to that group, and focus
     goes to its first radio. Only the color in the picture is picked to start with, never a size.
   - 3.3.2, 3.3.4: the quantity is a NumberInput that keeps to what's in stock, and says how many are left when few.
   - 4.1.3: adding shows the button busy, then a toast says what was added, in full ("2 × Linen shirt, Sand, M"),
     and the cart link's name carries the new count. An add that fails says so above the button, and keeps every choice.
   - 2.4.6, 1.3.1: the product's name is the h1; Details, Delivery and Reviews are h2 sections.
   - 4.1.3, 3.3.1: while the product loads, placeholders named once; a failed load says so, with Try again.
   The cart is the app's job: onAddToCart gets the choices and the quantity; reject its promise when adding fails. */

export interface ProductPicture {
  src: string;
  /** What this picture shows that the others don't: "The back, with a box pleat". */
  alt: string;
}
export interface ProductChoice {
  value: string;
  /** "Sand", "M". */
  label: string;
  /** A hex color. When every choice has one, they're shown as round swatches, with the picked one's name in the label. */
  swatch?: string | undefined;
  /** Out of stock: a line crosses it, and picking it offers Notify me in place of Add to cart. */
  soldOut?: boolean | undefined;
  /** The picture to show once it's picked, counted from 0: the shirt in that color. */
  picture?: number | undefined;
}
export interface ProductOption {
  id: string;
  /** The group's name: "Color", "Size". */
  label: string;
  choices: readonly ProductChoice[];
  /** The choice made to start with: the color in the first picture. Left out, the shopper picks. */
  defaultChoice?: string | undefined;
  /** Where its guide is, such as a size guide: a link beside the group. */
  guide?: { label: string; href: string } | undefined;
}
export interface ProductReview {
  id: string;
  author: string;
  /** Their picture; left out, their initials show. */
  photo?: string | undefined;
  /** Out of 5. */
  rating: number;
  /** When it was written: an ISO date. */
  date: string;
  title: string;
  body: string;
}
export interface ProductInfo {
  name: string;
  /** What kind of thing it is, under the name: "Men’s shirt". */
  category?: string | undefined;
  /** One or two sentences under the price. */
  summary: string;
  /** The price of one now, in the currency's main unit (39.5 is $39.50). */
  price: number;
  /** The price before a sale, when it's on sale: higher than price. */
  was?: number | undefined;
  /** The average rating, out of 5. */
  rating?: number | undefined;
  pictures: readonly ProductPicture[];
  options: readonly ProductOption[];
  /** How many are in stock. 0 says "Sold out" in place of Add to cart; 5 or fewer says how many are left. */
  left?: number | undefined;
  /** Facts in pairs: "Fabric" and "100% linen". */
  details: readonly { term: string; value: string }[];
  /** Delivery and returns, in a sentence or two. */
  delivery: string;
  /** A few short reasons to buy: delivery, returns, care. Left out, none show. */
  perks?: { icon: IconData; label: string }[] | undefined;
  reviews: readonly ProductReview[];
}
/** What goes in the cart: the choice made for each option, by the option's id, and how many. */
export interface ProductCartLine {
  options: Record<string, string>;
  quantity: number;
}

export interface ProductPageProps {
  /** The product. Default: a demo shirt. */
  product?: ProductInfo | undefined;
  /** An ISO 4217 code. Default: "USD". */
  currency?: string | undefined;
  /** How many items the cart holds as the page opens. Default: 0. */
  cartCount?: number | undefined;
  /** Adds to the cart. Return its promise: a rejection says the add failed and keeps every choice. */
  onAddToCart?: ((line: ProductCartLine) => unknown) | undefined;
  /** Notify me was pressed, with a choice that's out of stock. Return its promise: a rejection says it failed. Left out, the button isn't shown. */
  onNotify?: ((options: Record<string, string>) => unknown) | undefined;
  /** The product is on its way: placeholders, named once ("Loading product"). Default: false. */
  loading?: boolean | undefined;
  /** The product failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the product again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: ProductInfo = {
  name: 'Linen shirt', category: 'Relaxed fit shirt',
  summary: 'A relaxed shirt in washed linen that softens with every wear. Straight cut with a box pleat at the back.',
  price: 39, was: 52, rating: 4.5, left: 4,
  pictures: [
    { src: LINEN, alt: 'The front of the shirt in Sand, with a button placket' },
    { src: LINEN_BACK, alt: 'The back, with a box pleat under the collar' },
    { src: LINEN_NAVY, alt: 'The front of the shirt in Navy' },
  ],
  options: [
    { id: 'color', label: 'Color', defaultChoice: 'sand', choices: [{ value: 'sand', label: 'Sand', swatch: '#e8d5ae', picture: 0 }, { value: 'navy', label: 'Navy', swatch: '#2f55a4', picture: 2 }] },
    { id: 'size', label: 'Size', guide: { label: 'Size guide', href: '#size-guide' }, choices: [{ value: 'xs', label: 'XS' }, { value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'l', label: 'L' }, { value: 'xl', label: 'XL', soldOut: true }, { value: 'xxl', label: 'XXL', soldOut: true }] },
  ],
  details: [
    { term: 'Fabric', value: '100% linen, 160 g/m²' },
    { term: 'Fit', value: 'Relaxed fit. True to size.' },
    { term: 'Care', value: 'Machine wash at 30 °C, dry on a line' },
    { term: 'Made in', value: 'Bandung, Indonesia' },
  ],
  perks: [{ icon: LocalShipping, label: 'Free delivery in 3 to 5 working days' }, { icon: AssignmentReturn, label: 'Free returns within 30 days' }],
  delivery: 'Free delivery in 3 to 5 working days. Free returns within 30 days on unworn items.',
  reviews: [
    { id: 'r1', author: 'Ana Lima', photo: ANA, rating: 5, date: '2025-02-18', title: 'Soft from the first wear', body: 'Lighter than I expected, and the medium fits like my other shirts.' },
    { id: 'r2', author: 'Chen Wei', photo: CHEN, rating: 4, date: '2025-01-30', title: 'Good shirt, creases fast', body: 'It’s linen, so it creases by lunch. The color is exactly as in the pictures.' },
  ],
};


/** The saving on a sale price as a whole percentage, or null when it isn't a sale: saving(39, 52) is 25. */
export const saving = (price: number, was?: number): number | null => (was != null && was > price ? Math.round((1 - price / was) * 100) : null);

/** The ids of the options with nothing picked yet, in the page's order. One that's out of stock counts as picked. */
export const missingOptions = (options: readonly ProductOption[], picked: Record<string, string>): string[] =>
  options.filter((o) => !o.choices.some((c) => c.value === picked[o.id])).map((o) => o.id);

/** What was added, in full: "2 × Linen shirt, Sand, M". `count` is the quantity as the reader's locale writes it. */
export function lineName(product: ProductInfo, line: ProductCartLine, count: string = String(line.quantity)): string {
  const chosen = product.options.map((o) => o.choices.find((c) => c.value === line.options[o.id])?.label).filter(Boolean);
  return `${count} × ${[product.name, ...chosen].join(', ')}`;
}

/** "1 item" or "3 items": English's rule, since the words are English; an app translating them uses its own. */
export const countItems = (n: number, formatted: string = String(n)): string => (n === 1 ? `${formatted} item` : `${formatted} items`);

/** The product page: a skip link, a header with the cart, then main with the pictures, the product's h1 and its form. */
export function ProductPage({ product = demo, currency = 'USD', cartCount = 0, onAddToCart, onNotify, loading = false, loadFailed = false, onRetry, online }: ProductPageProps) {
  const locale = useLocale(undefined);
  const money = (n: number) => <FormattedNumber value={n} format="currency" currency={currency} />;
  const off = saving(product.price, product.was);
  // None left, or none of some option's choices (every size gone): there's nothing to buy, so no form to dead-end in.
  const soldOut = product.left === 0 || product.options.some((o) => o.choices.length > 0 && o.choices.every((c) => c.soldOut));
  const max = product.left != null && product.left > 0 ? product.left : undefined;

  // A group with one choice in stock, or with a defaultChoice, is already made; the others wait for the shopper.
  const [picked, setPicked] = React.useState<Record<string, string>>(() => {
    const only: Record<string, string> = {};
    for (const o of product.options) { const open = o.choices.filter((c) => !c.soldOut); const made = open.length === 1 ? open[0] : open.find((c) => c.value === o.defaultChoice); if (made) only[o.id] = made.value; }
    return only;
  });
  const [quantity, setQuantity] = React.useState<number | null>(1);
  const [missing, setMissing] = React.useState<readonly string[]>([]);
  const [failed, setFailed] = React.useState(false);
  const [picture, setPicture] = React.useState(0);
  const [viewing, setViewing] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  // What's added here counts on top of cartCount; a new cartCount from the app is the cart as it is now.
  const [inCart, setInCart] = React.useState(cartCount);
  const [wasCount, setWasCount] = React.useState(cartCount);
  if (wasCount !== cartCount) { setWasCount(cartCount); setInCart(cartCount); }
  // Its own ids, so two on one page (a quick view over the page) don't share them.
  const ids = 'product-' + React.useId().replace(/[^\w-]/g, '') + '-', stockId = ids + 'stock', aboutId = ids + 'about', reviewsId = ids + 'reviews';

  const pick = (id: string, value: string) => {
    setPicked({ ...picked, [id]: value });
    const shows = product.options.find((o) => o.id === id)?.choices.find((c) => c.value === value)?.picture;
    if (shows != null && shows < product.pictures.length) setPicture(shows);
    if (missing.includes(id)) setMissing(missing.filter((m) => m !== id));
  };
  // A picked choice that's out of stock: nothing to add, so the form offers to say when it's back.
  const gone = product.options.some((o) => o.choices.some((c) => c.value === picked[o.id] && c.soldOut));
  const stock = gone ? 'Out of stock' : max != null && max <= 5 ? `Only ${formatNumber(max, locale)} left` : 'In stock';
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const gaps = missingOptions(product.options, picked);
    setMissing(gaps);
    if (gaps.length) { e.currentTarget.querySelector<HTMLElement>(`[data-option="${CSS.escape(gaps[0]!)}"] [role="radiogroup"] :is(input, button):not(:disabled)`)?.focus(); return; }
    const line: ProductCartLine = { options: picked, quantity: Math.min(Math.max(1, quantity ?? 1), max ?? Infinity) };
    setFailed(false);
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    void Promise.resolve().then(() => (gone ? onNotify?.(picked) : onAddToCart?.(line))).then(() => {
      if (gone) { toast({ title: 'We’ll email you when it’s back in stock', description: lineName(product, { ...line, quantity: 1 }).slice(4), tone: 'success' }); return; }
      setInCart((n) => n + line.quantity);
      toast({ title: 'Added to your cart', description: lineName(product, line, formatNumber(line.quantity, locale)), tone: 'success' });
    }, () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };

  // The name isn't known while it loads or after a failed load, so the h1 says only what the page is.
  const body = loadFailed ? <>
    <h1 className="sr-only">Product</h1>
    <EmptyLoadFailed title="Couldn’t load the product" onRetry={onRetry} headingLevel={2} />
  </> : loading ? (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2" aria-busy="true">
      <h1 className="sr-only">Product</h1>
      <Skeleton shape="rect" label="Loading product" className="aspect-square h-auto" />
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton shape="text" lines={2} label="" />
        <Skeleton shape="text" lines={5} label="" />
      </div>
    </div>
  ) : (<>
    <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:gap-12">
      <div className="flex min-w-0 flex-col items-start gap-3 top-6 md:sticky">
        <Carousel aria-label={`Pictures of ${product.name}`} index={picture} onIndexChange={setPicture} dots={false} className="w-full">
          {product.pictures.map((p, i) => <Image key={p.src} src={p.src} alt={p.alt} ratio="square" priority={i === 0} />)}
        </Carousel>
        {product.pictures.length > 1 ? (
          <ul role="list" aria-label="Choose a picture" className="m-0 flex list-none flex-wrap gap-3 p-0">
            {product.pictures.map((p, i) => (
              <li key={p.src}>
                <button type="button" aria-label={p.alt} aria-current={i === picture || undefined} onClick={() => setPicture(i)}
                  className={`block size-16 cursor-pointer overflow-hidden rounded-md border-2 bg-transparent p-0 ${i === picture ? 'border-accent' : 'border-separator'}`}>
                  <img src={p.src} alt="" className="block size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {product.pictures.length ? <>
          <Button variant="link" size="sm" className="px-0" startIcon="zoom_in" onClick={() => setViewing(true)}>View full size</Button>
          <Lightbox items={product.pictures} open={viewing} onOpenChange={setViewing} index={picture} onIndexChange={setPicture} />
        </> : null}
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 text-3xl font-semibold text-balance">{product.name}</h1>
          {product.category ? <p className="m-0 text-fg-secondary">{product.category}</p> : null}
        </div>
        {product.rating != null ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Rating readOnly value={product.rating} size="sm" aria-label="Rating" />
            {product.reviews.length ? <Link href={'#' + reviewsId}>{countReviews(product.reviews.length, formatNumber(product.reviews.length, locale))}</Link> : null}
          </div>
        ) : null}
        <p className="m-0 flex flex-wrap items-baseline gap-2">
          <span className="text-3xl font-semibold tabular-nums">{money(product.price)}</span>
          {off != null ? <>
            <del className="text-fg-secondary"><VisuallyHidden>Was </VisuallyHidden>{money(product.was!)}</del>
            {/* Under half a percent rounds to 0: no badge, since "0% off" would say there's none. */}
            {off > 0 ? <Badge tone="danger">{formatNumber(off, locale)}% off</Badge> : null}
          </> : null}
        </p>
        <p className="m-0 text-fg-secondary">{product.summary}</p>

        {soldOut ? <Alert tone="neutral" title="Sold out">None are left in any size or color.</Alert> : (
          <form onSubmit={add} noValidate className="flex flex-col gap-5">
            {product.options.map((o) => {
              const chosen = o.choices.find((c) => c.value === picked[o.id]);
              const label = <>{o.label}{chosen ? <span className="font-normal text-fg-secondary">: {chosen.label}</span> : null}</>;
              const error = missing.includes(o.id) ? `Select a ${o.label.toLowerCase()}.` : undefined;
              const swatches = o.choices.every((c) => c.swatch);
              return (
                <div key={o.id} data-option={o.id} className="flex flex-col gap-2">
                  {swatches ? (
                    <Field label={label} error={error}>
                      <ColorPicker custom={false} swatches={o.choices.map((c) => ({ value: c.swatch!, label: c.soldOut ? `${c.label}, out of stock` : c.label }))} value={chosen?.swatch ?? null}
                        onValueChange={(v) => pick(o.id, o.choices.find((c) => c.swatch!.toLowerCase() === v)!.value)} />
                    </Field>
                  ) : (
                    <Field group label={label} error={error}>
                      <RadioGroup name={`${ids}${o.id}`} variant="tile" orientation="horizontal" value={picked[o.id] ?? null} onValueChange={(v) => pick(o.id, String(v))} style={{ '--radio-tile-min-width': 'var(--spacing-16)' } as React.CSSProperties}>
                        {o.choices.map((c) => <Radio key={c.value} value={c.value} unavailable={c.soldOut ? 'Out of stock' : undefined}>{c.label}</Radio>)}
                      </RadioGroup>
                    </Field>
                  )}
                  {o.guide ? <Link href={o.guide.href} className="inline-flex items-center gap-1 self-start text-sm"><Icon name="straighten" />{o.guide.label}</Link> : null}
                </div>
              );
            })}
            {failed ? <Alert tone="danger">{gone ? 'Couldn’t save your request. Try again.' : 'Couldn’t add it to your cart. Try again.'}</Alert> : null}
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-3">
                <NumberInput name="quantity" aria-label="Quantity" aria-describedby={stockId} size="lg" value={quantity} onValueChange={setQuantity} min={1} max={max} steppers="split" disabled={gone} className="w-36 shrink-0" />
                {gone ? (onNotify ? <Button type="submit" size="lg" variant="secondary" loading={busy} className="flex-1">Notify me</Button> : null)
                  : <Button type="submit" size="lg" loading={busy} className="flex-1">Add to cart</Button>}
              </div>
              <p id={stockId} role="status" className="m-0 text-sm text-fg-secondary">{stock}</p>
            </div>
          </form>
        )}
        {product.perks?.length ? (
          <ul role="list" className="m-0 flex list-none flex-col gap-2 border-t border-separator p-0 pt-5 text-sm text-fg-secondary">
            {product.perks.map((p) => <li key={p.label} className="flex items-center gap-2"><Icon icon={p.icon} />{p.label}</li>)}
          </ul>
        ) : null}
      </div>
    </div>

    <section aria-labelledby={aboutId} className="flex flex-col gap-4">
      <h2 id={aboutId} className="m-0 text-lg font-semibold">Product details</h2>
      <Accordion selectionMode="multiple" defaultValue={['details']} headingLevel={3}>
        <AccordionItem value="details" title="Details">
          <DescriptionList layout="inline">
            {product.details.map((d) => <DescriptionItem key={d.term} term={d.term}>{d.value}</DescriptionItem>)}
          </DescriptionList>
        </AccordionItem>
        <AccordionItem value="delivery" title="Delivery and returns"><p className="m-0">{product.delivery}</p></AccordionItem>
      </Accordion>
    </section>

    <section aria-labelledby={reviewsId} className="flex flex-col gap-4">
      <h2 id={reviewsId} tabIndex={-1} className="m-0 text-lg font-semibold outline-none">Reviews</h2>
      {product.reviews.length ? (
        <ul className="m-0 grid list-none gap-x-16 gap-y-10 p-0 md:grid-cols-2" role="list">
          {product.reviews.map((r) => (
            <li key={r.id} className="flex flex-col gap-2">
              <Rating readOnly value={r.rating} size="sm" aria-label="Rating" />
              <h3 className="m-0 text-base font-semibold">{r.title}</h3>
              <p className="m-0">{r.body}</p>
              <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-fg-secondary"><Avatar size="xs" name={r.author} src={r.photo} alt="" />{r.author}, <RelativeTime date={r.date} /></p>
            </li>
          ))}
        </ul>
      ) : <p className="m-0 text-fg-secondary">No reviews yet.</p>}
    </section>
  </>);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader current="Clothes" cart={inCart} />
      <Container as="main" size="lg" className="py-8 outline-none" id="main">
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">This price and stock are from when the page loaded. Adding to your cart needs a connection.</OfflineBanner>
          <Breadcrumb>
            {/* The last item, the page itself, has no link. */}
            {[['Shop', '#shop'], ['Shirts', '#shirts'], [loading || loadFailed ? 'Product' : product.name, undefined]].map(([label, href]) => (
              <BreadcrumbItem key={label} href={href}>{label}</BreadcrumbItem>
            ))}
          </Breadcrumb>
          {body}
        </Stack>
      </Container>
      <Toaster />
    </div>
  );
}

/** "1 review" or "12 reviews". */
export const countReviews = (n: number, formatted: string = String(n)): string => (n === 1 ? `${formatted} review` : `${formatted} reviews`);
