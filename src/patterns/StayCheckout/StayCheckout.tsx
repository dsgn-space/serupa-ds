'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { ErrorSummary } from '../../components/ErrorSummary/ErrorSummary';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { Link } from '../../components/Link/Link';
import { Icon } from '../../components/Icon/Icon';
import { Image } from '../../components/Image/Image';
import { Input } from '../../components/Input/Input';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Radio, RadioGroup } from '../../components/Radio/Radio';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Stack } from '../../components/Stack/Stack';
import { Textarea } from '../../components/Textarea/Textarea';
import { FlowLayout } from '../../blocks/FlowLayout/FlowLayout';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { SerupaProvider, useLocale } from '../../internal/provider';
import { SEA_BED } from './stayCheckoutPhotos';

/* Booking checkout: the last page before a stay is booked, and the page after. The site's menu gives way to Back and
   Close, so nothing pulls people off the booking. For an app to copy. What it carries (WCAG 2.2):
   - 3.3.4: the stay and its whole bill are open on the page, and the button that pays says the total.
   - 1.3.1, 3.2.2: two ways to pay as a named group of radios, each with its price and when it can be canceled.
   - 1.3.5, 3.3.1: a name and an email the browser can fill, nothing else needed, and every problem in a summary.
   - 2.4.3: once it's booked, the new page's h1 takes focus.
   Booking is the app's job: onBook gets it all. Reject its promise when the stay can't be booked. */

/** Pay on arrival and cancel for free, or pay now for less. */
export type StayRate = 'flexible' | 'prepaid';
export interface CheckoutStay {
  name: string;
  /** Under the name: what it is and where. */
  line: string;
  photo?: { src: string; alt: string } | undefined;
  /** The days they arrive and leave, "yyyy-mm-dd". */
  start: string;
  end: string;
  guests: number;
  /** The bill, a line each, taxes and fees in. They add up to the price of paying on arrival. */
  bill: readonly { label: string; amount: number }[];
  /** The last day it can be canceled for free, "yyyy-mm-dd". Leave it out when that day has passed. */
  cancelBy?: string | undefined;
  /** When they can check in and by when they check out: "After 2:00 PM", "Before 12:00 PM". */
  checkIn: string;
  checkOut: string;
  /** What guests gave it, and how many of them. */
  rating?: { score: number; reviews: number } | undefined;
}
export interface StayBooking { rate: StayRate; total: number; name: string; email: string; request: string }
export interface StayCheckoutProps {
  /** What's being booked, and its bill. Default: a demo stay. */
  stay?: CheckoutStay | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** How much less paying now costs, in percent. Default: 10. */
  prepaidDiscount?: number | undefined;
  /** The phone number to call when booking fails. Default: the demo's. */
  phone?: string | undefined;
  /** Books the stay. Return its reference, or a promise of it: a rejection keeps the form and says so. */
  onBook?: ((booking: StayBooking) => unknown) | undefined;
  /** Where Close leads: the stay they came from. Default: "#stay". */
  closeHref?: string | undefined;
  /** Where Change leads, to pick other dates or guests. Default: "#dates". */
  changeHref?: string | undefined;
  /** Goes back to the stay. Left out, there's no Back button. */
  onBack?: (() => void) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoStay: CheckoutStay = {
  name: 'Sea view room', line: 'Tirta Pagi Hotel, Amed', start: '2026-03-16', end: '2026-03-19', guests: 2,
  photo: { src: SEA_BED, alt: 'A white bed under a white net tied back at the sides, on a wooden floor' }, // Photo: Geneva Vanderzeil, CC BY 2.0
  bill: [{ label: '3 nights', amount: 2_850_000 }, { label: 'Airport pickup', amount: 450_000 }], cancelBy: '2026-03-14', checkIn: 'After 2:00 PM', checkOut: 'Before 12:00 PM', rating: { score: 4.9, reviews: 214 },
};
type Problem = 'name' | 'email';
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Stays', href: '#stays' }, { label: 'Saved', href: '#saved' }, { label: 'Trips', href: '#trips' }];

/** The stay and its bill beside a short form, then the booked page. */
export function StayCheckout({ stay = demoStay, currency = 'IDR', prepaidDiscount = 10, phone = '0363 555 0142', onBook, onBack, closeHref = '#stay', changeHref = '#dates', online }: StayCheckoutProps) {
  const locale = useLocale(), ids = React.useId();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const dayOptions = { weekday: 'short', month: 'short', day: 'numeric' } as const;
  const day = (iso: string) => formatDate(iso, locale, { options: dayOptions });
  // Node and the browser space a range differently, so both get a plain space.
  const range = formatDate(stay.start, locale, { to: stay.end, options: dayOptions }).replace(/\u2009/g, ' ');
  const nights = Math.round((Date.parse(stay.end) - Date.parse(stay.start)) / 86_400_000);

  const [rate, setRate] = React.useState<StayRate>('flexible');
  const [form, setForm] = React.useState({ name: '', email: '', request: '' });
  const [problems, setProblems] = React.useState<Partial<Record<Problem, string>>>({});
  const [attempt, setAttempt] = React.useState(0);
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [reference, setReference] = React.useState<string | null>(null);
  const title = React.useRef<HTMLHeadingElement>(null), inFlight = React.useRef(false);

  const full = stay.bill.reduce((sum, l) => sum + l.amount, 0), less = Math.round(full * prepaidDiscount / 100);
  const total = rate === 'prepaid' ? full - less : full;
  const cancel = stay.cancelBy ? `Free cancellation until ${formatDate(stay.cancelBy, locale, { options: dayOptions })}` : undefined;

  React.useEffect(() => { if (reference) { window.scrollTo({ top: 0, behavior: 'instant' }); title.current?.focus({ preventScroll: true }); } }, [reference]);
  const edit = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setProblems((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !(k in patch))));
  };
  const book = (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    const name = form.name.trim(), email = form.email.trim(), found: typeof problems = {};
    if (!name) found.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(email)) found.email = email ? 'Enter a whole email address, like ana@example.com.' : 'Enter your email address.';
    setProblems(found);
    setFailed(false);
    if (found.name || found.email) { setAttempt((n) => n + 1); return; }
    inFlight.current = true;
    setSending(true);
    void Promise.resolve().then(() => onBook?.({ rate, total, name, email, request: form.request.trim() }))
      .then((ref) => setReference(typeof ref === 'string' && ref ? ref : 'TPH-4821'), () => setFailed(true))
      .finally(() => { inFlight.current = false; setSending(false); });
  };

  if (reference) {
    return (
      <div className="min-h-screen bg-bg text-fg">
        <SkipLink />
        <SiteHeader product="Acme Stays" links={LINKS} current="Stays" search={false} />
        <main id="main" className="outline-none">
          <Container size="prose" className="flex flex-col gap-8 py-12">
            <div className="flex flex-col gap-2">
              <Heading level={1} ref={title} tabIndex={-1} className="text-balance outline-none">Your booking is confirmed</Heading>
              <p className="m-0 text-fg-secondary">{`We sent your confirmation to ${form.email.trim()}.`}</p>
            </div>
            <Card className="flex flex-col gap-5">
              {stay.photo ? <Image src={stay.photo.src} alt={stay.photo.alt} ratio={2.2} /> : null}
              <div><Heading level={2} size="lg">{stay.name}</Heading><p className="m-0 text-sm text-fg-secondary">{stay.line}</p></div>
              <div className="grid grid-cols-2 gap-4 border-t border-separator pt-5">
                <p className="m-0"><span className="block text-sm text-fg-secondary">Check-in</span><span className="block font-semibold">{day(stay.start)}</span><span className="block text-sm text-fg-secondary">{stay.checkIn}</span></p>
                <p className="m-0"><span className="block text-sm text-fg-secondary">Checkout</span><span className="block font-semibold">{day(stay.end)}</span><span className="block text-sm text-fg-secondary">{stay.checkOut}</span></p>
              </div>
              <DescriptionList layout="split" className="border-t border-separator pt-5">
                <DescriptionItem term="Confirmation code"><span className="font-semibold">{reference}</span></DescriptionItem>
                <DescriptionItem term="Guests">{plural(stay.guests, 'guest')}</DescriptionItem>
                <DescriptionItem term={rate === 'prepaid' ? 'Total paid' : 'Due at the hotel'}>{money(total)}</DescriptionItem>
                <DescriptionItem term="Cancellation">{rate === 'flexible' && stay.cancelBy ? `Free until ${day(stay.cancelBy)}` : 'Non-refundable'}</DescriptionItem>
              </DescriptionList>
            </Card>
          </Container>
        </main>
      </div>
    );
  }
  const review = stay.rating ? `${formatNumber(stay.rating.score, locale)} (${plural(stay.rating.reviews, 'review')})` : null;
  return (
    <FlowLayout product="Acme Stays" closeHref={closeHref} onBack={onBack} size="lg">
      <Stack gap={8}>
        <OfflineBanner online={online} placement="inline">Your details stay here. Booking needs a connection.</OfflineBanner>
        <Heading level={1}>Confirm and book</Heading>
        <div className="flex flex-col gap-8 lg:flex-row-reverse lg:gap-16">
          <div className="lg:w-5/12 lg:shrink-0">
            <Card as="section" aria-label="Your stay" className="top-8 flex flex-col gap-5 lg:sticky">
              <div className="flex items-center gap-4">
                {stay.photo ? <Image src={stay.photo.src} alt={stay.photo.alt} ratio={1} className="w-24 shrink-0" /> : null}
                <div className="min-w-0"><Heading level={2} size="lg">{stay.name}</Heading><p className="m-0 text-sm text-fg-secondary">{stay.line}</p>
                  {review ? <p className="m-0 flex items-center gap-1 text-sm"><Icon name="star" size="xs" aria-label="Rated" /><span>{review}</span></p> : null}</div>
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-separator pt-5">
                <p className="m-0"><span className="block font-semibold">{range}</span><span className="block text-sm text-fg-secondary">{`${plural(nights, 'night')}, ${plural(stay.guests, 'guest')}`}</span></p>
                <Link href={changeHref} className="text-sm">Change<span className="sr-only"> dates or guests</span></Link>
              </div>
              <div className="flex flex-col gap-3 border-t border-separator pt-5">
                <Heading level={3}>Price details</Heading>
                <DescriptionList layout="split">
                  {stay.bill.map((l) => <DescriptionItem key={l.label} term={l.label}>{money(l.amount)}</DescriptionItem>)}
                  {rate === 'prepaid' ? <DescriptionItem term={`Pay now discount (${prepaidDiscount}%)`}>{money(-less)}</DescriptionItem> : null}
                  <DescriptionItem term="Taxes and fees">Included</DescriptionItem>
                  <DescriptionItem term="Total" emphasis>{money(total)}</DescriptionItem>
                </DescriptionList>
              </div>
            </Card>
          </div>
            <SerupaProvider size="lg">
<form onSubmit={book} noValidate className="flex min-w-0 flex-col gap-8 lg:flex-1">
              <ErrorSummary key={attempt} errors={(['name', 'email'] as const).flatMap((k) => (problems[k] ? [{ field: `${ids}-${k}`, message: problems[k] }] : []))} />
              <section aria-labelledby={`${ids}-pay`} className="flex flex-col gap-4">
                <Heading level={2} size="lg" id={`${ids}-pay`}>When to pay</Heading>
                <RadioGroup variant="card" aria-labelledby={`${ids}-pay`} value={rate} onValueChange={(v) => setRate(v)}>
                  <Radio value="flexible" description={cancel ? `${cancel}. No payment needed today.` : 'Non-refundable. No payment needed today.'}>{`Pay ${money(full)} at the hotel`}</Radio>
                  <Radio value="prepaid" description={`Save ${money(less)}. Non-refundable.`}>{`Pay ${money(full - less)} now`}</Radio>
                </RadioGroup>
              </section>
              <section aria-labelledby={`${ids}-guest`} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <Heading level={2} size="lg" id={`${ids}-guest`}>Guest details</Heading>
                  <p className="m-0 text-sm text-fg-secondary">Fields marked * are required.</p>
                </div>
                <Field label="Full name" id={`${ids}-name`} error={problems.name} required hint="As it appears on your ID.">
                  <Input autoComplete="name" value={form.name} onChange={(e) => edit({ name: e.target.value })} />
                </Field>
                <Field label="Email" id={`${ids}-email`} error={problems.email} required hint="We’ll send your confirmation here.">
                  <Input type="email" autoComplete="email" value={form.email} onChange={(e) => edit({ email: e.target.value })} />
                </Field>
                <Field label="Special requests" optional hint="For example, a late arrival or a baby cot.">
                  <Textarea rows={3} value={form.request} onChange={(e) => edit({ request: e.target.value })} />
                </Field>
              </section>
              <section aria-labelledby={`${ids}-cancel`} className="flex flex-col gap-2">
                <Heading level={2} size="lg" id={`${ids}-cancel`}>Cancellation policy</Heading>
                <p className="m-0">{rate === 'flexible' && cancel ? `${cancel}. After that, the hotel charges the first night.` : 'This booking is non-refundable.'}</p>
              </section>
              <div className="flex flex-col gap-4 border-t border-separator pt-8">
                {failed ? <Alert tone="danger" title="Your stay isn’t booked yet">{`Something went wrong on our side, and nothing was charged. Try again, or call us on ${phone}.`}</Alert> : null}
                <p className="m-0 text-sm text-fg-secondary">By booking, you agree to the <Link href="#house-rules">house rules</Link> and <Link href="#terms">terms of service</Link>.</p>
                <Button type="submit" size="lg" className="w-full" loading={sending}>{rate === 'prepaid' ? `Confirm and pay ${money(total)}` : 'Confirm booking'}</Button>
              </div>
            </form>
            </SerupaProvider>
        </div>
      </Stack>
    </FlowLayout>
  );
}
