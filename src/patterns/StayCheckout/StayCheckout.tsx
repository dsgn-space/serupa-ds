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
import { Image } from '../../components/Image/Image';
import { Input } from '../../components/Input/Input';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Radio, RadioGroup } from '../../components/Radio/Radio';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Textarea } from '../../components/Textarea/Textarea';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { useLocale } from '../../internal/provider';
import { SEA_BED } from './stayCheckoutPhotos';

/* Booking checkout: the last page before a stay is booked, and the page after. For an app to copy. What it carries
   (WCAG 2.2):
   - 3.3.4: the stay and its whole bill are open on the page, and the last button says the total.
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
  /** When they can arrive, as a sentence. */
  arrive: string;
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
  /** Goes back to the stay. Left out, there's no Back button. */
  onBack?: (() => void) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoStay: CheckoutStay = {
  name: 'Sea room', line: 'Tirta Pagi Hotel, Amed', start: '2026-03-16', end: '2026-03-19', guests: 2,
  photo: { src: SEA_BED, alt: 'A white bed under a white net tied back at the sides, on a wooden floor' }, // Photo: Geneva Vanderzeil, CC BY 2.0
  bill: [{ label: '3 nights', amount: 2_850_000 }, { label: 'Airport pickup', amount: 450_000 }], cancelBy: '2026-03-14', arrive: 'From 2:00 PM. Earlier? We’ll keep your bags.',
};
type Problem = 'name' | 'email';
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Stays', href: '#stays' }, { label: 'Saved', href: '#saved' }, { label: 'Trips', href: '#trips' }];

/** The stay and its bill beside a short form, then the booked page. */
export function StayCheckout({ stay = demoStay, currency = 'IDR', prepaidDiscount = 10, phone = '0363 555 0142', onBook, onBack, online }: StayCheckoutProps) {
  const locale = useLocale(), ids = React.useId();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const dayOptions = { weekday: 'short', month: 'short', day: 'numeric' } as const;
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
  const cancel = stay.cancelBy ? `Cancel for free until ${formatDate(stay.cancelBy, locale, { options: dayOptions })}` : undefined;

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
          <Container size="md" className="flex flex-col gap-8 py-12">
            {stay.photo ? <Image src={stay.photo.src} alt={stay.photo.alt} ratio={2.2} /> : null}
            <div className="flex flex-col gap-2">
              <Heading level={1} ref={title} tabIndex={-1} className="text-balance outline-none">{`See you on ${formatDate(stay.start, locale, { options: { weekday: 'long', month: 'long', day: 'numeric' } })}`}</Heading>
              <p className="m-0 text-fg-secondary">{`Your ${stay.name.toLowerCase()} is booked. We’ve sent the details to ${form.email.trim()}.`}</p>
            </div>
            <DescriptionList dividers>
              <DescriptionItem term="Booking reference"><span className="font-semibold">{reference}</span></DescriptionItem>
              <DescriptionItem term="Your stay">{`${range}, ${plural(nights, 'night')}, ${plural(stay.guests, 'guest')}`}</DescriptionItem>
              <DescriptionItem term="Arrive">{stay.arrive}</DescriptionItem>
              <DescriptionItem term={rate === 'prepaid' ? 'Paid' : 'To pay when you arrive'}>{money(total)}</DescriptionItem>
              <DescriptionItem term="Plans change?">{rate === 'flexible' && cancel ? `${cancel}, from the link in your email.` : 'This booking can’t be refunded.'}</DescriptionItem>
            </DescriptionList>
          </Container>
        </main>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Stays" links={LINKS} current="Stays" search={false} />
      <main id="main" className="outline-none">
        <Container size="lg" className="flex flex-col gap-8 py-8">
          <OfflineBanner online={online} placement="inline">You can fill this in now. Booking needs a connection.</OfflineBanner>
          <div className="flex flex-col items-start gap-2">
            {onBack ? <Button variant="link" className="px-0" startIcon="arrow_back" onClick={onBack}>Back</Button> : null}
            <Heading level={1}>Confirm and book</Heading>
          </div>
          <div className="flex flex-col gap-8 lg:flex-row-reverse lg:gap-16">
            <div className="lg:w-5/12 lg:shrink-0">
              <Card as="section" aria-label="Your stay" className="top-8 flex flex-col gap-5 lg:sticky">
                <div className="flex items-center gap-4">
                  {stay.photo ? <Image src={stay.photo.src} alt={stay.photo.alt} ratio={1} className="w-24 shrink-0" /> : null}
                  <div><Heading level={2} size="lg">{stay.name}</Heading><p className="m-0 text-sm text-fg-secondary">{stay.line}</p></div>
                </div>
                <div className="border-t border-separator pt-5"><p className="m-0 font-semibold">{range}</p><p className="m-0 text-sm text-fg-secondary">{`${plural(nights, 'night')}, ${plural(stay.guests, 'guest')}`}</p></div>
                <DescriptionList layout="split" className="border-t border-separator pt-5">
                  {stay.bill.map((l) => <DescriptionItem key={l.label} term={l.label}>{money(l.amount)}</DescriptionItem>)}
                  {rate === 'prepaid' ? <DescriptionItem term={`Pay now, ${prepaidDiscount}% off`}>{money(-less)}</DescriptionItem> : null}
                  <DescriptionItem term="Taxes and fees">Included</DescriptionItem>
                  <DescriptionItem term="Total" emphasis>{money(total)}</DescriptionItem>
                </DescriptionList>
              </Card>
            </div>
            <form onSubmit={book} noValidate className="flex min-w-0 flex-col gap-6 lg:flex-1">
              <ErrorSummary key={attempt} errors={(['name', 'email'] as const).flatMap((k) => (problems[k] ? [{ field: `${ids}-${k}`, message: problems[k] }] : []))} />
              <Field group label="When would you like to pay?">
                <RadioGroup variant="card" value={rate} onValueChange={(v) => setRate(v)}>
                  <Radio value="flexible" description={cancel ? `${cancel}. No card needed now.` : 'It’s too close to your stay to cancel for free. No card needed now.'}>{`When you arrive, ${money(full)}`}</Radio>
                  <Radio value="prepaid" description={`Save ${money(less)}. Can’t be changed or refunded.`}>{`Now, ${money(full - less)}`}</Radio>
                </RadioGroup>
              </Field>
              <p className="m-0 text-sm text-fg-secondary">Fields marked * are required.</p>
              <Field label="Your name" id={`${ids}-name`} error={problems.name} required hint="As on the ID you’ll bring.">
                <Input autoComplete="name" value={form.name} onChange={(e) => edit({ name: e.target.value })} />
              </Field>
              <Field label="Email" id={`${ids}-email`} error={problems.email} required hint="For your booking, and nothing else.">
                <Input type="email" autoComplete="email" value={form.email} onChange={(e) => edit({ email: e.target.value })} />
              </Field>
              <Field label="Anything we should know?" optional hint="A late arrival, a cot, a birthday. We’ll reply by email.">
                <Textarea rows={3} value={form.request} onChange={(e) => edit({ request: e.target.value })} />
              </Field>
              {failed ? <Alert tone="danger" title="Your stay isn’t booked yet">{`Something went wrong on our side, and nothing was charged. Try again, or call us on ${phone}.`}</Alert> : null}
              <Button type="submit" size="lg" className="w-full" loading={sending}>{rate === 'prepaid' ? `Book and pay ${money(total)}` : `Book for ${money(total)}`}</Button>
            </form>
          </div>
        </Container>
      </main>
    </div>
  );
}
