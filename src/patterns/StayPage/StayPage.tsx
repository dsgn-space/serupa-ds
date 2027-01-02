'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { DateRangePicker } from '../../components/DateRangePicker/DateRangePicker';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { Link } from '../../components/Link/Link';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { useLocale } from '../../internal/provider';
import { StayInside, StayOutside } from './StayAbout';
import { StayGallery } from './StayGallery';
import { demoPlace } from './stayDemo';
import { cheaperDates, nearestFree, nightLines, nightsOf, noChangeover, shiftDay, stayTotal, takenNights, type StayDates, type StayPlace } from './stayRates';

/* Stay page: one place to stay, from its photos to Reserve. For an app to copy. What it carries (WCAG 2.2):
   - 1.1.1: every photo says what it shows, and opens full size from the keyboard.
   - 3.3.2: the price is the whole stay with taxes and fees, and its bill is open, not behind a link.
   - 3.3.3: dates someone else has say which night, and offer the nearest that are free.
   - 4.1.3: a change of dates says the new price in a status.
   Reserving is the app's job: onReserve gets the dates, the guests and the total. */

export interface StayReservation extends StayDates { guests: number; total: number }
export interface StayPageProps {
  /** The place: its photos, prices and words. Default: a demo villa. */
  place?: StayPlace | undefined;
  /** Today where the place is, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** The dates chosen at first, as from a search. Default: none. */
  defaultDates?: StayDates | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** How many days before arrival it can still be canceled for free. Default: 5. */
  cancelDays?: number | undefined;
  /** Reserve was pressed: open your checkout. */
  onReserve?: ((reservation: StayReservation) => void) | undefined;
  /** The place is on its way: placeholders, named once. Default: false. */
  loading?: boolean | undefined;
  /** The place failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads it again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Stays', href: '#stays' }, { label: 'Saved', href: '#saved' }, { label: 'Trips', href: '#trips' }];

/** One place to stay: its photos, what people ask, and a price that follows the dates. */
export function StayPage({ place = demoPlace, today = '2026-03-11', defaultDates, currency = 'IDR', cancelDays = 5, onReserve, loading = false, loadFailed = false, onRetry, online }: StayPageProps) {
  const locale = useLocale(), ids = React.useId();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const dayOptions = { weekday: 'short', month: 'short', day: 'numeric' } as const;
  const day = (iso: string) => formatDate(iso, locale, { options: dayOptions });
  // Node and the browser space a range differently, so both get a plain space.
  const range = (d: StayDates) => formatDate(d.start, locale, { to: d.end, options: dayOptions }).replace(/\u2009/g, ' ');
  const short = (d: StayDates) => formatDate(d.start, locale, { to: d.end, options: { month: 'short', day: 'numeric' } }).replace(/\u2009/g, ' ');

  const [picked, setPicked] = React.useState<{ start: string | null; end: string | null }>(defaultDates ?? { start: null, end: null });
  const [guests, setGuests] = React.useState<number | null>(2);
  const card = React.useRef<HTMLDivElement>(null);
  // The bar at the bottom carries the price once the card has scrolled away.
  const [away, setAway] = React.useState(false);
  React.useEffect(() => {
    if (!card.current || typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new IntersectionObserver((seenNow) => setAway(!seenNow.at(-1)?.isIntersecting));
    seen.observe(card.current);
    return () => seen.disconnect();
  }, [loading, loadFailed]);

  const dates: StayDates | null = picked.start && picked.end && picked.start < picked.end ? { start: picked.start, end: picked.end } : null;
  const nights = dates ? nightsOf(dates).length : 0, total = dates ? stayTotal(place, dates) : 0;
  const taken = dates ? takenNights(place, dates) : [], free = !!dates && !taken.length;
  const near = dates && taken.length ? nearestFree(place, dates, today) : undefined;
  const tip = dates && free ? cheaperDates(place, dates, today) : undefined;
  const cancelBy = dates ? shiftDay(dates.start, -cancelDays) : today;

  const toDates = () => { card.current?.scrollIntoView({ block: 'center' }); document.getElementById(`${ids}-dates`)?.focus(); };
  const reserve = () => { if (dates && free) onReserve?.({ ...dates, guests: guests ?? 1, total }); else toDates(); };

  const [amount, note] = free ? [money(total), `for ${plural(nights, 'night')}`]
    : dates ? [taken.length === 1 ? `Someone has ${day(taken[0] ?? '')}` : `Someone has ${taken.length} of these nights`, '']
    : [money(Math.min(place.price, place.weekendPrice)), 'a night and up'];

  if (loading || loadFailed) {
    return (
      <div className="min-h-screen bg-bg text-fg">
        <SkipLink />
        <SiteHeader product="Acme Stays" links={LINKS} current="Stays" search={false} size="xl" />
        <main id="main" className="outline-none" aria-busy={loading && !loadFailed ? true : undefined}>
          <Container size="xl" className="py-8">
            <Heading level={1} className="sr-only">A place to stay</Heading>
            {loadFailed ? <EmptyLoadFailed title="Couldn’t load this place" onRetry={onRetry} headingLevel={2} /> : <Skeleton shape="text" lines={10} label="Loading the place" />}
          </Container>
        </main>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Stays" links={LINKS} current="Stays" search={false} size="xl" />
      <main id="main" className="outline-none">
        <Container size="xl" className="flex flex-col gap-6 py-8">
          <OfflineBanner online={online} placement="inline">This is the place as it was when the page loaded. Reserving it needs a connection.</OfflineBanner>
          <div className="flex flex-col gap-2">
            <Heading level={1} className="text-balance">{place.name}</Heading>
            <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-secondary">
              <Link href="#reviews" className="inline-flex items-center gap-1"><Icon name="star" size="sm" />{`${place.score} from ${place.count} guests`}</Link>
              <span>{place.line}</span>
              <span>{`Sleeps ${place.sleeps}, in ${plural(place.bedrooms.length, 'bedroom')}`}</span>
            </p>
          </div>
          <StayGallery photos={place.photos} />
        </Container>
        <Container size="xl" className="flex flex-col gap-10 pb-12 lg:flex-row-reverse lg:gap-16">
          <div className="lg:w-1/3 lg:shrink-0">
            <Card as="section" variant="elevated" aria-label="Your stay" ref={card} className="top-8 flex flex-col gap-5 lg:sticky">
              <p role="status" className="m-0 text-lg"><span className={dates && !free ? 'font-semibold' : 'text-2xl font-semibold tabular-nums'}>{amount}</span>{note ? ` ${note}` : null}</p>
              <Field label="When are you coming?" id={`${ids}-dates`}>
                <DateRangePicker min={today} isDateDisabled={(d) => noChangeover(place, d)} startLabel="Arrive" endLabel="Leave" value={picked} onValueChange={(_, { iso }) => setPicked(iso)} />
              </Field>
              <Field label="How many guests?"><NumberInput min={1} max={place.sleeps} value={guests} onValueChange={setGuests} /></Field>
              {dates && taken.length ? (near ? <Button size="lg" className="w-full" onClick={() => setPicked(near)}>{`Change to ${short(near)}`}</Button> : <Alert tone="info">Nothing as long is free within two weeks of these dates.</Alert>) : null}
              {tip ? (
                <div className="flex flex-col items-start gap-2 rounded-lg bg-accent-subtle p-4 text-sm">
                  <p className="m-0">{`${plural(nights, 'night')} cost `}<strong>{`${money(tip.saves)} less`}</strong>{` from ${day(tip.dates.start)}.`}</p>
                  <Button size="sm" variant="secondary" onClick={() => setPicked(tip.dates)}>{range(tip.dates)}</Button>
                </div>
              ) : null}
              {dates && free ? (
                <DescriptionList layout="split" className="border-t border-separator pt-5">
                  {nightLines(place, dates).map((l) => <DescriptionItem key={String(l.weekend)} term={plural(l.nights, l.weekend ? 'weekend night' : 'weeknight')}>{money(l.nights * l.price)}</DescriptionItem>)}
                  <DescriptionItem term="Taxes and fees">Included</DescriptionItem>
                  <DescriptionItem term="Total" emphasis>{money(total)}</DescriptionItem>
                </DescriptionList>
              ) : null}
              {free || !dates ? (
                <div className="flex flex-col gap-3">
                  <Button size="lg" className="w-full" onClick={reserve}>{dates ? 'Reserve' : 'Choose your dates'}</Button>
                  <p className="m-0 text-center text-sm text-fg-secondary">{dates && cancelBy >= today ? `You don’t pay anything yet. Cancel for free until ${day(cancelBy)}.` : 'You don’t pay anything yet.'}</p>
                </div>
              ) : null}
            </Card>
          </div>
          <div className="flex min-w-0 flex-col gap-12 lg:flex-1"><StayInside place={place} /></div>
        </Container>
        <div className="border-t border-separator"><Container size="xl" className="flex flex-col gap-16 py-16"><StayOutside place={place} /></Container></div>
        {away ? (
          <section aria-label="Price" className="sticky bottom-0 z-sticky border-t border-separator bg-bg">
            <Container size="xl" className="flex items-center justify-between gap-4 py-3">
              <p className="m-0 min-w-0"><span className="block text-lg font-semibold tabular-nums">{amount}</span><span className="text-sm text-fg-secondary">{note || range(dates ?? { start: today, end: today })}</span></p>
              <Button size="lg" className="shrink-0" onClick={free ? reserve : toDates}>{free ? 'Reserve' : dates ? 'Change dates' : 'Choose dates'}</Button>
            </Container>
          </section>
        ) : null}
      </main>
    </div>
  );
}
