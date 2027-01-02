'use client';
import * as React from 'react';
import { EventBusy } from '../../material/outlined';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { Dialog } from '../../components/Dialog/Dialog';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { useLocale } from '../../internal/provider';
import { addDays, before, clashOf, demoMine, demoWeek, freeIn, type ClassKind, type ClassPlace, type GymClass, type MyClasses } from './gymWeek';

/* Class schedule: a week at the gym, one day at a time, and the classes you have a place in. For an app to copy. What it
   carries (WCAG 2.2):
   - 1.3.1: the days are a list of buttons, and a day's classes are lists under Morning, Afternoon and Evening.
   - 1.4.1: a full class, a place and a wait are words, not only colors.
   - 2.4.6: every button names its class and its time, so a row of Reserve buttons isn't a row of the same thing.
   - 3.3.4: a place given up late costs money, so it asks first and says how much. Any other change can be undone.
   - 4.1.3: each change is said in a toast, and one that can't be saved is put back and says so.
   Saving is the app's job: onChange gets each change. Reject its promise when saving fails. */

export type { GymClass, MyClasses } from './gymWeek';
export interface ClassScheduleProps {
  /** The classes of the seven days from `now`. Default: a demo week. */
  classes?: readonly GymClass[] | undefined;
  /** The classes they're in or wait for, by id: 'in' or 'line'. Default: two of the demo's. */
  defaultMine?: MyClasses | undefined;
  /** The gym's clock, "yyyy-mm-ddThh:mm". A class that has started isn't shown. Default: the demo's. */
  now?: string | undefined;
  /** Until how many hours before a class a place is free to give up. Default: 4. */
  freeUntil?: number | undefined;
  /** What giving it up later costs. Default: Rp 50,000. */
  lateFee?: number | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** A place was taken ('in'), a wait started ('line'), or either given up (null). Return its promise: a rejection puts
      it back and says so. */
  onChange?: ((change: { item: GymClass; place: ClassPlace | null; fee: number }) => unknown) | undefined;
  /** The classes are on their way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** They failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the classes again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const NOW = '2026-03-25T08:10';
const DEMO = demoWeek(NOW.slice(0, 10));
const PARTS = [{ name: 'Morning', until: '12:00' }, { name: 'Afternoon', until: '17:00' }, { name: 'Evening', until: '24:00' }];
const KINDS: { value: 'all' | ClassKind; label: string }[] = [{ value: 'all', label: 'All' }, { value: 'strength', label: 'Strength' }, { value: 'cardio', label: 'Cardio' }, { value: 'calm', label: 'Calm' }];

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Classes', href: '#classes' }, { label: 'Coaches', href: '#coaches' }, { label: 'Membership', href: '#membership' }];

/** A week of classes, and a place in them. */
export function ClassSchedule({ classes = DEMO, defaultMine = demoMine, now = NOW, freeUntil = 4, lateFee = 50_000, currency = 'IDR', onChange, loading = false, loadFailed = false, onRetry, online }: ClassScheduleProps) {
  const locale = useLocale(), ids = React.useId(), today = now.slice(0, 10);
  const time = (iso: string) => formatDate(iso, locale, { options: { hour: 'numeric', minute: '2-digit' } });
  const dayName = (day: string) => (day === today ? 'Today' : day === addDays(today, 1) ? 'Tomorrow' : formatDate(day, locale, { options: { weekday: 'long', month: 'long', day: 'numeric' } }));
  const short = (iso: string) => `${iso.startsWith(today) ? 'today' : iso.startsWith(addDays(today, 1)) ? 'tomorrow' : formatDate(iso.slice(0, 10), locale, { options: { weekday: 'short' } })} at ${time(iso)}`;
  const fee = formatNumber(lateFee, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });

  const [mine, setMine] = React.useState(defaultMine);
  const [day, setDay] = React.useState(today);
  const [kind, setKind] = React.useState<'all' | ClassKind>('all');
  const [asking, setAsking] = React.useState<{ item: GymClass; open: boolean } | null>(null);

  const put = (item: GymClass, place: ClassPlace | null) => setMine((m) => ({ ...Object.fromEntries(Object.entries(m).filter(([id]) => id !== item.id)), ...(place ? { [item.id]: place } : {}) }));
  const drawn = React.useRef(true);
  // every render: a press counts once for each time the page is drawn, so a double one sends once.
  React.useEffect(() => { drawn.current = true; });
  const change = (item: GymClass, place: ClassPlace | null, cost = 0, undo = false) => {
    if (!drawn.current) return;
    drawn.current = false;
    const was = mine[item.id] ?? null, id = `class-${item.id}`;
    put(item, place);
    const title = undo ? 'Undone' : place === 'in' ? `Reserved ${item.name}` : place === 'line' ? `You’re on the waitlist for ${item.name}` : was === 'line' ? `You left the waitlist for ${item.name}` : `${item.name} canceled`;
    toast({ id, tone: 'success', title, description: undo ? undefined : place === 'line' ? 'We’ll message you when a place opens. You have an hour to say yes.' : cost ? `${fee} goes on your next bill.` : short(item.start).replace(/^./, (c) => c.toUpperCase()),
      action: undo || cost ? undefined : { label: 'Undo', onClick: () => change({ ...item }, was, 0, true) } });
    void Promise.resolve().then(() => onChange?.({ item, place, fee: cost })).catch(() => { put(item, was); toast({ id, tone: 'danger', title: 'That wasn’t saved', description: `${item.name} is as it was. Try again.` }); });
  };
  const leave = (item: GymClass) => (mine[item.id] === 'in' && before(item.start, freeUntil) < now ? setAsking({ item, open: true }) : change(item, null));

  const coming = classes.filter((c) => c.start > now).sort((a, b) => a.start.localeCompare(b.start));
  const shown = coming.filter((c) => c.start.startsWith(day) && (kind === 'all' || c.kind === kind));
  const own = coming.filter((c) => mine[c.id]), waitingToLoad = loading || loadFailed;

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Gym" links={LINKS} current="Classes" search={false} size="xl" />
      <main id="main" className="outline-none" aria-busy={loading && !loadFailed ? true : undefined}>
        <Container size="xl" className="flex flex-col gap-8 py-8">
          <OfflineBanner online={online} placement="inline">You can look at the week. Taking or giving up a place needs a connection.</OfflineBanner>
          <Heading level={1}>Class schedule</Heading>
          {waitingToLoad ? (loadFailed ? <EmptyLoadFailed title="Couldn’t load the classes" onRetry={onRetry} headingLevel={2} /> : <Card><Skeleton shape="text" lines={8} label="Loading the classes" /></Card>)
            : !classes.length ? <EmptyState icon={EventBusy} headingLevel={2} title="No classes this week" description="Next week’s schedule is published on Sunday." /> : (
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
                <div className="flex min-w-0 flex-col gap-8 lg:col-span-2">
                  <ul role="list" aria-label="Days" className="m-0 grid list-none grid-cols-7 gap-1 p-0">
                    {Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((d) => {
                      const on = d === day, booked = own.some((c) => c.start.startsWith(d));
                      return (
                        <li key={d}>
                          <button type="button" aria-pressed={on} onClick={() => setDay(d)}
                            className={`flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg border-0 py-3 ${on ? 'bg-accent text-fg-on-accent' : 'bg-transparent text-fg'}`}>
                            <span className="text-sm">{formatDate(d, locale, { options: { weekday: 'short' } })}</span>
                            <span className="text-xl font-semibold tabular-nums">{formatDate(d, locale, { options: { day: 'numeric' } })}</span>
                            <span className={`size-2 rounded-full ${!booked ? 'bg-transparent' : on ? 'bg-fg-on-accent' : 'bg-accent'}`} />
                            {booked ? <span className="sr-only">you have a class</span> : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading level={2} size="lg" aria-live="polite">{dayName(day)}</Heading>
                    <SegmentedControl aria-label="Kind of class" value={kind} onValueChange={setKind} options={KINDS} />
                  </div>
                  {shown.length ? PARTS.map((part, n) => {
                    const list = shown.filter((c) => c.start.slice(11) < part.until && c.start.slice(11) >= (PARTS[n - 1]?.until ?? ''));
                    return list.length ? (
                      <section key={part.name} aria-labelledby={`${ids}-${n}`} className="flex flex-col">
                        <Heading level={3} size="sm" id={`${ids}-${n}`} className="text-fg-secondary">{part.name}</Heading>
                        <ul role="list" className="m-0 list-none divide-y divide-separator p-0">
                          {list.map((c) => {
                            const place = mine[c.id], free = freeIn(c), clash = place ? undefined : clashOf(c, classes, mine), which = `${c.name}, ${time(c.start)}`;
                            return (
                              <li key={c.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
                                <p className="m-0 w-24 shrink-0"><span className="block text-lg font-semibold tabular-nums">{time(c.start)}</span><span className="text-sm text-fg-secondary">{`${c.minutes} min`}</span></p>
                                <div className="min-w-0 flex-1">
                                  <p className="m-0 flex flex-wrap items-center gap-2"><span className="text-lg font-semibold">{c.name}</span>{place ? <Badge tone={place === 'in' ? 'success' : 'info'}>{place === 'in' ? 'Reserved' : 'In line'}</Badge> : null}</p>
                                  <p className="m-0 text-fg-secondary">{`${c.coach}, ${c.room}`}</p>
                                </div>
                                <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
                                  <p className={`m-0 text-sm ${!place && free > 0 && free <= 3 ? 'font-semibold' : 'text-fg-secondary'}`}>{place === 'line' ? `${c.waiting ?? 0} ahead of you on the waitlist` : place ? `Cancel free until ${time(before(c.start, freeUntil))}` : clash ? `Conflicts with ${clash.name}` : free ? `${free} ${free === 1 ? 'spot' : 'spots'} left` : 'Full'}</p>
                                  {place ? <Button variant="secondary" aria-label={`${place === 'in' ? 'Cancel' : 'Leave the line'}: ${which}`} onClick={() => leave(c)}>{place === 'in' ? 'Cancel' : 'Leave the line'}</Button>
                                    : <Button variant={free ? 'primary' : 'secondary'} disabled={!!clash} disabledReason={clash ? `Reserved ${clash.name} then` : undefined} aria-label={`${free ? 'Reserve' : 'Join waitlist'}: ${which}`} onClick={() => change(c, free ? 'in' : 'line')}>{free ? 'Reserve' : 'Join waitlist'}</Button>}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ) : null;
                  }) : <EmptyState icon={EventBusy} headingLevel={3} title="No classes available" description="Try another day or class type." />}
                </div>
                <Card as="section" aria-labelledby={`${ids}-mine`} className="top-8 flex flex-col gap-4 lg:sticky">
                  <Heading level={2} size="lg" id={`${ids}-mine`}>Your reservations</Heading>
                  {own.length ? (
                    <ul role="list" className="m-0 flex list-none flex-col gap-4 p-0">
                      {own.map((c) => (
                        <li key={c.id} className="flex items-center gap-3">
                          <div className="min-w-0"><p className="m-0 font-semibold">{c.name}</p><p className="m-0 text-sm text-fg-secondary">{`${short(c.start).replace(/^./, (x) => x.toUpperCase())}${mine[c.id] === 'line' ? ', in line' : ''}`}</p></div>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="m-0 text-fg-secondary">Nothing yet. Reserve a class and it shows up here.</p>}
                  <p className="m-0 border-t border-separator pt-4 text-sm text-fg-secondary">{`Cancel for free until ${freeUntil} hours before. After that it’s ${fee}.`}</p>
                </Card>
              </div>
            )}
        </Container>
      </main>
      {asking ? (
        <Dialog open={asking.open} onOpenChange={(open) => setAsking({ ...asking, open })} title={`Give up ${asking.item.name}?`} description={`It starts ${short(asking.item.start)}, and it was free to cancel until ${time(before(asking.item.start, freeUntil))}. Now it costs ${fee}.`}
          footer={<><Button variant="secondary" onClick={() => setAsking({ ...asking, open: false })}>Keep my place</Button><Button onClick={() => { setAsking({ ...asking, open: false }); change(asking.item, null, lateFee); }}>{`Give it up for ${fee}`}</Button></>} />
      ) : null}
      <Toaster />
    </div>
  );
}
