'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { DateRangePicker } from '../../components/DateRangePicker/DateRangePicker';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { ErrorSummary } from '../../components/ErrorSummary/ErrorSummary';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { Image } from '../../components/Image/Image';
import { Input } from '../../components/Input/Input';
import { Link } from '../../components/Link/Link';
import { Navbar, NavbarLink } from '../../components/Navbar/Navbar';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Radio, RadioGroup } from '../../components/Radio/Radio';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Textarea } from '../../components/Textarea/Textarea';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { useLocale } from '../../internal/provider';
import { cheaperDates, fullNights, nearestFree, nightLines, nightsOf, shiftDay, stayTotal, type HotelDates, type HotelRoomType } from './hotelRates';
import { GARDEN, HOUSE, SEA, SUITE } from './hotelBookingPictures';

/* Hotel booking: a small hotel's own website, from the dates to a booked room. For an app to copy. What it carries
   (WCAG 2.2):
   - 3.3.2, 3.3.4: the first price shown is the whole stay with taxes and fees, and it's the price on the last button.
     The bill is beside the form all the way.
   - 4.1.3: changing the dates or guests changes the rooms in place, and how many are free is said in a status.
   - 3.3.3: a room that's full says which night, and offers the nearest dates it's free.
   - 1.3.1, 3.2.2: two ways to pay as a named group of radios, each saying when it can be canceled. Neither is hidden.
   - 1.3.5, 3.3.1: a name and an email the browser can fill, nothing else needed, and every problem in a summary.
   - 2.4.3: each step's h1 takes focus, and going back keeps what was typed.
   Booking is the app's job: onBook gets it all. Reject its promise when the room can't be booked. */

/** Pay at the hotel and cancel for free, or pay now for less. */
export type HotelRate = 'flexible' | 'prepaid';
export interface HotelBookingRequest extends HotelDates {
  room: string;
  guests: number;
  rate: HotelRate;
  /** What they'll pay in all. */
  total: number;
  name: string;
  email: string;
  request: string;
}
export interface HotelBookingProps {
  /** The hotel's name. Default: a demo hotel. */
  hotel?: string | undefined;
  /** Its kinds of room, cheapest first. Default: a demo of three. */
  rooms?: readonly HotelRoomType[] | undefined;
  /** The day it is at the hotel, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** The dates chosen at first, as from a link in an ad. Default: none. */
  defaultDates?: HotelDates | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** How much less paying now costs, in percent. Default: 10. */
  prepaidDiscount?: number | undefined;
  /** How many days before arrival it can still be canceled for free. Default: 2. */
  cancelDays?: number | undefined;
  /** Books the room. Return its reference, or a promise of it: a rejection keeps the form and says so. */
  onBook?: ((booking: HotelBookingRequest) => unknown) | undefined;
  /** The rooms are on their way: placeholders, named once. Default: false. */
  loading?: boolean | undefined;
  /** The rooms failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the rooms again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: HotelRoomType[] = [
  { id: 'garden', name: 'Garden room', description: 'On the ground floor, with its own door to the garden.', facts: ['Queen bed', '22 m²', 'Garden view', 'Shower'], sleeps: 2,
    picture: { src: GARDEN, alt: 'A bed with a green blanket by a window onto the garden' }, price: 650_000, weekendPrice: 800_000, full: ['2026-03-21', '2026-03-22'] },
  { id: 'sea', name: 'Sea room', description: 'Upstairs, with a balcony over the beach.', facts: ['King bed', '28 m²', 'Sea view', 'Shower and bathtub'], sleeps: 3,
    picture: { src: SEA, alt: 'A bed with a blue blanket by a window onto the sea' }, price: 950_000, weekendPrice: 1_150_000, full: ['2026-03-14', '2026-03-21'] },
  { id: 'suite', name: 'Sunset suite', description: 'The corner of the top floor, with a sofa bed in the living room.', facts: ['King bed and sofa bed', '46 m²', 'Sunset over the sea', 'Shower and bathtub'], sleeps: 4,
    picture: { src: SUITE, alt: 'A bed and a red sofa under a wide window, with the sun setting over the sea' }, price: 1_750_000, weekendPrice: 2_050_000, full: ['2026-03-21'] },
];

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
type Problem = 'name' | 'email';

// The sun coming up over the water: put your own mark here.
function HotelBrand({ name }: { name: string }) {
  return <span className="inline-flex items-center gap-2 text-lg font-semibold"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-accent"><path d="M5.5 12a6.5 6.5 0 0 1 13 0z" fill="currentColor" stroke="none" /><path d="M3 15.5h18M7 20h10" /></svg>{name}</span>;
}

/** The hotel's website: its rooms for your dates, then your details, then a booked room. */
export function HotelBooking({ hotel = 'Tirta Pagi Hotel', rooms = demo, today = '2026-03-11', defaultDates, currency = 'IDR', prepaidDiscount = 10, cancelDays = 2, onBook, loading = false, loadFailed = false, onRetry, online }: HotelBookingProps) {
  const locale = useLocale(), ids = React.useId();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const dayOptions = { weekday: 'short', month: 'short', day: 'numeric' } as const;
  const day = (iso: string) => formatDate(iso, locale, { options: dayOptions });
  const range = (d: HotelDates) => formatDate(d.start, locale, { to: d.end, options: dayOptions });

  const [picked, setPicked] = React.useState<{ start: string | null; end: string | null }>(defaultDates ?? { start: null, end: null });
  const [guests, setGuests] = React.useState<number | null>(2);
  const [chosen, setChosen] = React.useState<string | null>(null);
  const [rate, setRate] = React.useState<HotelRate>('flexible');
  const [form, setForm] = React.useState({ name: '', email: '', request: '' });
  const [problems, setProblems] = React.useState<Partial<Record<Problem, string>>>({});
  const [attempt, setAttempt] = React.useState(0);
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [booked, setBooked] = React.useState<{ reference: string } | null>(null);
  const title = React.useRef<HTMLHeadingElement>(null), picker = React.useRef<HTMLDivElement>(null);
  const inFlight = React.useRef(false);

  const dates: HotelDates | null = picked.start && picked.end && picked.start < picked.end ? { start: picked.start, end: picked.end } : null;
  const nights = dates ? nightsOf(dates).length : 0;
  const people = guests ?? 1;
  const room = rooms.find((r) => r.id === chosen);
  const fits = rooms.filter((r) => r.sleeps >= people);
  const free = dates ? fits.filter((r) => !fullNights(r, dates).length) : [];
  const tip = dates && free[0] ? cheaperDates(free[0], dates, today) : undefined;

  const full = room && dates ? stayTotal(room, dates) : 0;
  const off = rate === 'prepaid' ? Math.round(full * prepaidDiscount / 100) : 0, total = full - off;
  const cancelBy = dates ? shiftDay(dates.start, -cancelDays) : today;

  // A new step starts at the top, with focus on its h1.
  const toTop = () => requestAnimationFrame(() => { window.scrollTo({ top: 0, behavior: 'instant' }); title.current?.focus({ preventScroll: true }); });
  const choose = (id: string) => { setChosen(id); setFailed(false); toTop(); };
  const edit = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setProblems((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !(k in patch))));
  };
  const book = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !dates || inFlight.current) return;
    const found: typeof problems = {};
    if (!form.name.trim()) found.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = form.email.trim() ? 'Enter a whole email address, like ana@example.com.' : 'Enter your email address.';
    setProblems(found);
    setFailed(false);
    if (found.name || found.email) { setAttempt((n) => n + 1); return; }
    inFlight.current = true;
    setSending(true);
    const request = { ...dates, room: room.id, guests: people, rate, total, name: form.name.trim(), email: form.email.trim(), request: form.request.trim() };
    void Promise.resolve().then(() => onBook?.(request)).then((ref) => { setBooked({ reference: typeof ref === 'string' && ref ? ref : 'TPH-4821' }); toTop(); }, () => setFailed(true))
      .finally(() => { inFlight.current = false; setSending(false); });
  };

  const bill = room && dates ? (
    <DescriptionList layout="split">
      {nightLines(room, dates).map((l) => <DescriptionItem key={String(l.weekend)} term={plural(l.nights, l.weekend ? 'weekend night' : 'weeknight')}>{money(l.nights * l.price)}</DescriptionItem>)}
      {off ? <DescriptionItem term={`Pay now, ${prepaidDiscount}% off`}>{money(-off)}</DescriptionItem> : null}
      <DescriptionItem term="Taxes and fees">Included</DescriptionItem>
      <DescriptionItem term="Total" emphasis>{money(total)}</DescriptionItem>
    </DescriptionList>
  ) : null;

  let page: React.ReactNode;
  if (booked && room && dates) {
    page = (
      <Container size="md" className="flex flex-col gap-6 py-12">
        <div className="flex flex-col gap-2">
          <Heading level={1} ref={title} tabIndex={-1} className="outline-none">{`See you on ${formatDate(dates.start, locale, { options: { weekday: 'long', month: 'long', day: 'numeric' } })}`}</Heading>
          <p className="m-0 text-lg text-fg-secondary">{`Your ${room.name.toLowerCase()} is booked. We’ve sent the details to ${form.email.trim()}.`}</p>
        </div>
        <Card>
          <DescriptionList dividers>
            <DescriptionItem term="Booking reference"><span className="font-semibold">{booked.reference}</span></DescriptionItem>
            <DescriptionItem term="Your stay">{`${range(dates)}, ${plural(nights, 'night')}, ${plural(people, 'guest')}`}</DescriptionItem>
            <DescriptionItem term="Arrive">From 2:00 PM. Earlier? We’ll keep your bags.</DescriptionItem>
            <DescriptionItem term={rate === 'prepaid' ? 'Paid' : 'To pay at the hotel'}>{money(total)}</DescriptionItem>
            <DescriptionItem term="Plans change?">{rate === 'prepaid' ? 'This booking can’t be changed or refunded.' : `Cancel for free until ${day(cancelBy)}, from the link in your email.`}</DescriptionItem>
          </DescriptionList>
        </Card>
        <div><Button variant="secondary" onClick={() => { setBooked(null); setChosen(null); setPicked({ start: null, end: null }); toTop(); }}>Back to the hotel</Button></div>
      </Container>
    );
  } else if (room && dates) {
    page = (
      <Container size="lg" className="flex flex-col gap-6 py-8">
        <div className="flex flex-col items-start gap-2">
          <Button variant="link" className="px-0" startIcon="arrow_back" onClick={() => { setChosen(null); toTop(); }}>All rooms</Button>
          <Heading level={1} ref={title} tabIndex={-1} className="outline-none">Almost yours</Heading>
        </div>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <form onSubmit={book} noValidate className="flex min-w-0 flex-col gap-6 lg:col-span-2">
            <ErrorSummary key={attempt} errors={(['name', 'email'] as const).flatMap((k) => (problems[k] ? [{ field: `${ids}-${k}`, message: problems[k] }] : []))} />
            <Field group label="How would you like to pay?">
              <RadioGroup variant="card" value={rate} onValueChange={(v) => setRate(v)}>
                <Radio value="flexible" description={cancelBy >= today ? `Cancel for free until ${day(cancelBy)}. No card needed now.` : 'It’s too close to your stay to cancel for free. No card needed now.'}>{`Pay at the hotel, ${money(full)}`}</Radio>
                <Radio value="prepaid" description="Can’t be changed or refunded.">{`Pay now, ${money(full - Math.round(full * prepaidDiscount / 100))}`}</Radio>
              </RadioGroup>
            </Field>
            <Field label="Your name" id={`${ids}-name`} error={problems.name} required hint="As on the ID you’ll bring.">
              <Input autoComplete="name" value={form.name} onChange={(e) => edit({ name: e.target.value })} />
            </Field>
            <Field label="Email" id={`${ids}-email`} error={problems.email} required hint="For your booking, and nothing else.">
              <Input type="email" autoComplete="email" value={form.email} onChange={(e) => edit({ email: e.target.value })} />
            </Field>
            <Field label="Anything we should know?" optional hint="A late arrival, a cot, a birthday. We’ll reply by email.">
              <Textarea rows={3} value={form.request} onChange={(e) => edit({ request: e.target.value })} />
            </Field>
            {failed ? <Alert tone="danger" title="Your room isn’t booked yet">Something went wrong on our side, and nothing was charged. Try again, or call us on 0363 555 0142.</Alert> : null}
            <div><Button type="submit" size="lg" loading={sending}>{rate === 'prepaid' ? `Book and pay ${money(total)}` : `Book for ${money(total)}`}</Button></div>
          </form>
          <Card as="section" aria-label="Your stay" className="flex flex-col gap-4 top-4 lg:sticky">
            <Image src={room.picture.src} alt={room.picture.alt} ratio={1.6} />
            <div className="flex flex-col gap-1">
              <Heading level={2} size="lg">{room.name}</Heading>
              <p className="m-0">{range(dates)}</p>
              <p className="m-0 text-fg-secondary">{`${plural(nights, 'night')}, ${plural(people, 'guest')}`}</p>
            </div>
            {bill}
          </Card>
        </div>
      </Container>
    );
  } else {
    page = (
      <>
        <Container size="xl" className="grid grid-cols-1 items-center gap-8 py-8 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-3">
              <Heading level={1} size="4xl" ref={title} tabIndex={-1} className="text-balance outline-none">Wake up to the sea in Amed</Heading>
              <p className="m-0 text-lg text-fg-secondary">Fifteen rooms in a garden on Bali’s quiet east coast. Breakfast is included, and the reef is ten steps from the gate.</p>
            </div>
            <Card ref={picker} className="flex flex-col gap-4">
              <Field label="When are you coming?" id={`${ids}-dates`}>
                <DateRangePicker min={today} startLabel="Arrive" endLabel="Leave" value={picked} onValueChange={(_, { iso }) => setPicked(iso)} />
              </Field>
              <Field label="How many guests?"><NumberInput min={1} max={Math.max(...rooms.map((r) => r.sleeps), 1)} value={guests} onValueChange={setGuests} /></Field>
              <p role="status" className="m-0 font-semibold">
                {loading || loadFailed ? '' : !dates ? 'Choose your dates to see what the whole stay costs.'
                  : free.length ? `${plural(free.length, 'kind')} of room free for ${plural(nights, 'night')}` : 'Nothing is free for all of these nights. The nearest dates are below.'}
              </p>
            </Card>
          </div>
          <Image src={HOUSE} alt="The hotel, a white house with a red roof between two palms, with the sea and the sunrise behind it" ratio={1.6} priority />
        </Container>
        <section id="rooms" aria-labelledby={`${ids}-rooms`} className="scroll-mt-4 border-t border-separator bg-bg-sunken">
          <Container size="xl" className="flex flex-col gap-6 py-12">
            <div className="flex flex-col gap-1">
              <Heading level={2} size="2xl" id={`${ids}-rooms`}>{dates ? `Rooms, ${range(dates)}` : 'Rooms'}</Heading>
              <p className="m-0 text-fg-secondary">Every price includes breakfast, taxes and fees.</p>
            </div>
            {tip ? (
              <Alert tone="info" icon="savings" actions={<Button size="sm" variant="secondary" onClick={() => setPicked(tip.dates)}>{`Change to ${range(tip.dates)}`}</Button>}>
                {`The same ${plural(nights, 'night')} cost ${money(tip.saves)} less if you arrive on ${day(tip.dates.start)}.`}
              </Alert>
            ) : null}
            {loadFailed ? <Card><EmptyLoadFailed title="Couldn’t load the rooms" onRetry={onRetry} headingLevel={3} /></Card>
              : loading ? <Card><Skeleton shape="text" lines={6} label="Loading the rooms" /></Card> : (
              <ul role="list" className="m-0 flex list-none flex-col gap-4 p-0">
                {[...rooms].sort((a, b) => Number(b.sleeps >= people) - Number(a.sleeps >= people)).map((r) => {
                  const small = r.sleeps < people, missing = dates ? fullNights(r, dates) : [];
                  const near = !small && dates && missing.length ? nearestFree(r, dates, today) : undefined;
                  return (
                    <Card as="li" key={r.id} padding="none" className="grid grid-cols-1 overflow-hidden md:grid-cols-3">
                      <Image src={r.picture.src} alt={r.picture.alt} ratio={1.6} rounded={false} />
                      <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row md:col-span-2">
                        <div className="flex min-w-0 flex-col gap-2">
                          <Heading level={3} size="xl">{r.name}</Heading>
                          <p className="m-0 text-fg-secondary">{r.description}</p>
                          <p className="m-0 text-sm">{[...r.facts, `Sleeps ${r.sleeps}`].join(' · ')}</p>
                        </div>
                        <div className="flex shrink-0 flex-col items-start justify-end gap-2 sm:items-end sm:text-end">
                          {small ? <Badge>{`Too small for ${people}`}</Badge> : missing.length ? (
                            <>
                              <Badge tone="warning">{missing.length === 1 ? `Full on ${day(missing[0] ?? '')}` : `Full on ${plural(missing.length, 'night')}`}</Badge>
                              {near ? <Button variant="secondary" aria-label={`Free ${range(near)}: change to these dates for the ${r.name.toLowerCase()}`} onClick={() => { setPicked(near); }}>{`Free ${range(near)}`}</Button> : null}
                            </>
                          ) : dates ? (
                            <>
                              <p className="m-0"><span className="block text-2xl font-semibold tabular-nums">{money(stayTotal(r, dates))}</span><span className="text-sm text-fg-secondary">{`for ${plural(nights, 'night')}, all in`}</span></p>
                              <Button aria-label={`Choose the ${r.name.toLowerCase()}`} onClick={() => choose(r.id)}>Choose</Button>
                            </>
                          ) : (
                            <>
                              <p className="m-0"><span className="text-sm text-fg-secondary">From </span><span className="text-xl font-semibold tabular-nums">{money(r.price)}</span><span className="text-sm text-fg-secondary"> a night</span></p>
                              <Button variant="secondary" aria-label={`Choose dates for the ${r.name.toLowerCase()}`} onClick={() => { picker.current?.scrollIntoView({ block: 'center' }); document.getElementById(`${ids}-dates`)?.focus(); }}>Choose dates</Button>
                            </>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </ul>
            )}
          </Container>
        </section>
        <section id="good-to-know" aria-labelledby={`${ids}-know`} className="scroll-mt-4">
          <Container size="xl" className="grid grid-cols-1 gap-6 py-12 lg:grid-cols-3">
            <Heading level={2} size="2xl" id={`${ids}-know`}>Good to know</Heading>
            <DescriptionList dividers className="lg:col-span-2">
              <DescriptionItem term="Arrive and leave">Check in from 2:00 PM, check out by 12:00 PM.</DescriptionItem>
              <DescriptionItem term="Getting here">Jalan Raya Amed 48, Karangasem. Two and a half hours from Bali’s airport; we can send a car.</DescriptionItem>
              <DescriptionItem term="Children">Welcome. A cot is free, and the suite’s sofa bed sleeps two.</DescriptionItem>
              <DescriptionItem term="Getting around">The ground floor has no steps. The sea rooms and the suite are up one flight, with no lift.</DescriptionItem>
            </DescriptionList>
          </Container>
        </section>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <Navbar brand={<HotelBrand name={hotel} />}>
        {!room || !dates ? <><NavbarLink href="#rooms">Rooms</NavbarLink><NavbarLink href="#good-to-know">Good to know</NavbarLink></> : null}
      </Navbar>
      <main id="main" className="outline-none" aria-busy={loading && !loadFailed ? true : undefined}>
        <OfflineBanner online={online} placement="inline" className="m-4">The rooms are as they were when the page loaded. Booking one needs a connection.</OfflineBanner>
        {page}
      </main>
      <footer className="border-t border-separator">
        <Container size="xl" className="flex flex-wrap justify-between gap-3 py-6 text-sm text-fg-secondary">
          <p className="m-0">© 2026 {hotel}</p>
          <p className="m-0"><Link href="tel:+623635550142">0363 555 0142</Link> · <Link href="mailto:hello@tirtapagi.example">hello@tirtapagi.example</Link></p>
        </Container>
      </footer>
    </div>
  );
}
