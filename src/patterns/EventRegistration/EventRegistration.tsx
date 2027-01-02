'use client';
import * as React from 'react';
import { LocationOn } from '../../material/outlined';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Alert } from '../../components/Alert/Alert';
import { Card } from '../../components/Card/Card';
import { Divider } from '../../components/Divider/Divider';
import { Icon } from '../../components/Icon/Icon';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { Textarea } from '../../components/Textarea/Textarea';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { ErrorSummary, type ErrorSummaryItem } from '../../components/ErrorSummary/ErrorSummary';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { SerupaProvider, useLocale } from '../../internal/provider';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { ANA, CHEN, COVER, DEWI, KOFI } from './eventRegistrationPictures';
import { IconTile } from '../../components/IconTile/IconTile';
import { Avatar } from '../../components/Avatar/Avatar';
import { AvatarGroup } from '../../components/AvatarGroup/AvatarGroup';
import { Stack } from '../../components/Stack/Stack';

// The pages of this site. Yours go here.
const LINKS = [{ label: 'All events', href: '#events' }, { label: 'Calendar', href: '#calendar' }, { label: 'Host one', href: '#host' }];

/* Event registration: what, when and where an event is, who hosts it and who's going, the schedule, and a ticket card
   with the spots left and a short form, or the waitlist once it's full. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: when and where are text beside their icons; the time says its time zone, so nobody turns up an hour out.
     The schedule is an ordered list, each talk with its time.
   - 1.4.1: spots left are said in words in the ticket card.
   - 3.3.2, 1.3.5: each ticket type says its price and who it's for; how many tickets says its limit, and the total
     is worked out as you choose. The first ticket is chosen to start with. Name and email say what they are for autofill. What would make it easier to come is
     asked for, optional.
   - 3.3.1, 2.4.3: registering with problems shows a summary at the top that takes focus, each problem a link to its
     field.
   - 3.3.4, 4.1.3: Register shows it's busy; a registration that can't be sent says so next to the button and keeps
     every field.
   - 2.4.3: once registered, the answer's heading takes focus, with the tickets, the total, and a link to add it to a
     calendar.
   Registering is the app's job: onRegister gets the registration; reject when it can't be sent. */

export interface EventDetails {
  title: string;
  /** Starts, as an ISO date and time with its offset: "2026-03-12T18:30:00+07:00". */
  start: string;
  /** Ends, the same way. */
  end: string;
  /** The event's IANA time zone, which its times are shown in: "Asia/Jakarta". */
  timeZone: string;
  /** That time zone's name for people: "Jakarta time (UTC+7)". */
  zone: string;
  place: string;
  /** What it is, in a paragraph or two. */
  about?: readonly string[] | undefined;
  /** Who runs it: a name, and a line on who they are. */
  host?: { name: string; about?: string | undefined; photo?: string | undefined } | undefined;
  /** What happens when: the time as an ISO date and time, what it is, and who gives it. */
  schedule?: readonly { time: string; title: string; speaker?: { name: string; role: string; photo?: string | undefined } | undefined }[] | undefined;
  /** How to get in for people who need a step-free way, or an interpreter. */
  access?: string | undefined;
  /** A picture across the top, and some of the people going: a name and a photo each. */
  cover?: string | undefined;
  going?: readonly { name: string; photo?: string | undefined }[] | undefined;
  /** Places in all, and places taken. */
  capacity: number;
  taken: number;
  tickets: { value: string; label: string; price: number; who: string }[];
}

export interface Registration {
  ticket: string;
  count: number;
  name: string;
  email: string;
  /** What would make it easier to come, optional. */
  needs: string;
  /** On the waiting list, not a ticket: the event was full. */
  waitlist: boolean;
}

export interface EventRegistrationProps {
  /** The event. Default: a demo event. */
  event?: EventDetails | undefined;
  /** ISO 4217 currency. Default: "USD". */
  currency?: string | undefined;
  /** Registers. Reject when it can't be sent. */
  onRegister?: ((registration: Registration) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: EventDetails = {
  title: 'Design systems meetup', start: '2026-03-12T18:30:00+07:00', end: '2026-03-12T21:00:00+07:00', timeZone: 'Asia/Jakarta', zone: 'Jakarta time (UTC+7)',
  place: 'Acme office, 5th floor, Jl. Sudirman 21, Jakarta', capacity: 60, taken: 47, cover: COVER,
  about: [
    'An evening of short talks on how design systems are built and kept useful: what to put in one, how to roll out a change, and how to know it’s working.',
    'Talks are in English with live captions. Dinner is served afterwards, with vegetarian and halal options.',
  ],
  host: { name: 'Jakarta Design Systems', about: 'A community of 1,200 designers and engineers', photo: undefined },
  schedule: [
    { time: '2026-03-12T18:30:00+07:00', title: 'Doors open' },
    { time: '2026-03-12T19:00:00+07:00', title: 'Naming tokens that last', speaker: { name: 'Dewi Lestari', role: 'Design systems lead, Acme', photo: DEWI } },
    { time: '2026-03-12T19:25:00+07:00', title: 'Shipping a breaking change to 40 teams', speaker: { name: 'Kofi Mensah', role: 'Staff engineer, Northwind', photo: KOFI } },
    { time: '2026-03-12T19:50:00+07:00', title: 'Measuring adoption', speaker: { name: 'Ana Lima', role: 'Product designer, Contoso', photo: ANA } },
    { time: '2026-03-12T20:15:00+07:00', title: 'Dinner and networking' },
  ],
  access: 'Step-free entrance, with a lift to the 5th floor',
  going: [{ name: 'Ana Lima', photo: ANA }, { name: 'Chen Wei', photo: CHEN }, { name: 'Dewi Lestari', photo: DEWI }, { name: 'Kofi Mensah', photo: KOFI }],
  tickets: [
    { value: 'general', label: 'General', price: 12, who: 'Includes dinner and drinks' },
    { value: 'student', label: 'Student', price: 5, who: 'Bring your student ID' },
  ],
};
const MOST = 4;

// Each formatter made once per locale and options, not on every render (Gemini, 1 Jan).
// module state: a formatter for a locale and its options, the same for every request: it holds nothing of one.
const formats = new Map<string, Intl.DateTimeFormat>();
const dateFormat = (locale: string | undefined, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = (locale ?? '') + JSON.stringify(opts);
  let f = formats.get(key);
  if (!f) formats.set(key, f = new Intl.DateTimeFormat(locale, opts));
  return f;
};
type Problems = Partial<Record<'ticket' | 'count' | 'name' | 'email', string>>;

/** Places left, in words: "13 spots left", "1 spot left", "Full". */
export function placesWords(left: number, locale?: string): string {
  if (left <= 0) return 'Full';
  return `${formatNumber(left, locale)} ${left === 1 ? 'spot' : 'spots'} left`;
}

/** What's wrong with the registration, by field, in the order of the form, or {} when it can be sent. */
export function registrationProblems(r: Registration, left: number, locale?: string): Problems {
  const out: Problems = {};
  if (!r.waitlist) {
    if (!r.ticket) out.ticket = 'Choose a ticket.';
    const most = Math.min(MOST, left);
    if (!Number.isInteger(r.count) || r.count < 1 || r.count > most) out.count = most === 1 ? `Choose ${formatNumber(1, locale)} ticket.` : `Choose from ${formatNumber(1, locale)} to ${formatNumber(most, locale)} tickets.`;
  }
  if (!r.name.trim()) out.name = 'Enter your name, as it should be on the guest list.';
  if (!r.email.trim()) out.email = 'Enter your email address, for the tickets.';
  else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(r.email.trim())) out.email = 'Enter an email address like name@example.com.';
  return out;
}

const icsTime = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`);
/** The event as an iCalendar file, for "Add to calendar". */
export function icsFor(e: EventDetails): string {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Acme//Events//EN', 'BEGIN:VEVENT', `UID:${icsTime(e.start)}-${e.title.length}@acme.example`,
    `DTSTAMP:${icsTime(e.start)}`, `DTSTART:${icsTime(e.start)}`, `DTEND:${icsTime(e.end)}`, `SUMMARY:${icsText(e.title)}`, `LOCATION:${icsText(e.place)}`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

/** The event's page: a skip link, a header, then main with the h1, when and where, spots left, and the form, or the answer. */
export function EventRegistration({ event = demo, currency = 'USD', onRegister, online }: EventRegistrationProps) {
  const locale = useLocale();
  const left = Math.max(0, event.capacity - event.taken);
  const full = left === 0;
  const [r, setR] = React.useState<Registration>({ ticket: event.tickets[0]?.value ?? '', count: 1, name: '', email: '', needs: '', waitlist: full });
  const [problems, setProblems] = React.useState<Problems>({});
  const [tries, setTries] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const [failed, setFailed] = React.useState(false);
  const [done, setDone] = React.useState<Registration | null>(null);
  const answer = React.useRef<HTMLHeadingElement>(null);
  const edit = (patch: Partial<Registration>) => { setR((now) => ({ ...now, ...patch })); setFailed(false); };
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency });
  const ticket = event.tickets.find((t) => t.value === r.ticket);
  // The Gregorian day in Latin digits in every locale, as the calendar file and the rest of the page give it.
  const time = (iso: string, opts: Intl.DateTimeFormatOptions) => dateFormat(locale, { ...opts, timeZone: event.timeZone, calendar: 'gregory', numberingSystem: 'latn' }).format(new Date(iso));
  const clock = (iso: string) => time(iso, { timeStyle: 'short' });
  const errors: ErrorSummaryItem[] = (['ticket', 'count', 'name', 'email'] as const).filter((f) => problems[f]).map((f) => ({ field: `event-${f}`, message: problems[f] }));

  const register = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed(false);
    // The waiting list is whether it's full now: the event can fill up, or a place come free, while the form is open.
    const now: Registration = { ...r, waitlist: full };
    const found = registrationProblems(now, left, locale);
    setProblems(found);
    setTries((t) => t + 1);
    if (Object.keys(found).length) return;
    const out: Registration = full ? { ...now, ticket: '', count: 0, name: r.name.trim(), email: r.email.trim(), needs: r.needs.trim() }
      : { ...now, name: r.name.trim(), email: r.email.trim(), needs: r.needs.trim() };
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    void Promise.resolve().then(() => onRegister?.(out)).then(() => setDone(out), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  React.useEffect(() => { if (done) answer.current?.focus(); }, [done]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme events" links={LINKS} current="All events" />
      <Container as="main" size="lg" className="py-8 outline-none" id="main">
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">Your details stay here. Registering needs a connection, and the spots left may have changed.</OfflineBanner>
          <div className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-5">
            <div className="flex min-w-0 flex-col gap-8 lg:col-span-3">
              {event.cover ? <img src={event.cover} alt="" className="block h-64 w-full rounded-xl object-cover" /> : null}
              <PageHeader title={event.title} />
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div aria-hidden="true" className="flex w-12 shrink-0 flex-col overflow-hidden rounded-lg border border-separator text-center">
                    <span className="bg-fill-tertiary text-xs font-medium text-fg-secondary">{time(event.start, { month: 'short' })}</span>
                    <span className="text-lg font-semibold tabular-nums">{time(event.start, { day: 'numeric' })}</span>
                  </div>
                  <p className="m-0"><time dateTime={event.start} className="block font-semibold">{time(event.start, { dateStyle: 'full' })}</time>
                    <span className="block text-sm text-fg-secondary">{clock(event.start)} to {clock(event.end)}, {event.zone}</span></p>
                </div>
                <div className="flex items-center gap-4">
                  <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-separator text-fg-secondary"><Icon icon={LocationOn} size="md" /></span>
                  <p className="m-0"><span className="block font-semibold">{event.place.split(',')[0]}</span>
                    <span className="block text-sm text-fg-secondary">{event.place.split(',').slice(1).join(',').trim()}</span>
                    {event.access ? <span className="block text-sm text-fg-secondary">{event.access}</span> : null}</p>
                </div>
              </div>
            </div>
            <Card className="top-6 row-span-2 lg:sticky lg:col-span-2">
            {done ? (
              <section aria-labelledby="registered" className="flex flex-col items-start gap-3">
                <IconTile icon="check_circle" tone="success" size="lg" />
                <h2 id="registered" ref={answer} tabIndex={-1} className="m-0 text-2xl font-semibold outline-none">{done.waitlist ? 'You’re on the waitlist' : 'You’re registered'}</h2>
                {done.waitlist
                  ? <p className="m-0">We’ll email {done.email} if a spot opens up, and hold it for 24 hours.</p>
                  : <p className="m-0">{`${formatNumber(done.count, locale)} ${ticket!.label} ${done.count === 1 ? 'ticket' : 'tickets'}`}, {money(ticket!.price * done.count)}. We sent your tickets to {done.email}.</p>}
                {done.waitlist ? null : <Button variant="secondary" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(icsFor(event))}`} download="event.ics">Add to your calendar</Button>}
              </section>
            ) : (
              <SerupaProvider size="lg">
<form onSubmit={register} noValidate aria-labelledby="register" className="flex flex-col gap-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 id="register" className="m-0 text-lg font-semibold">{full ? 'Join the waitlist' : 'Get tickets'}</h2>
                  <p id="event-left" className="m-0 text-sm text-fg-secondary">{placesWords(left, locale)}</p>
                </div>
                {full ? <p className="m-0">This event is full. We’ll email you if a spot opens up.</p> : null}
                <ErrorSummary key={tries} errors={errors} />
                <p className="m-0 text-sm text-fg-secondary">Fields marked * are required.</p>
                {full ? null : (
                  <>
                    <Field label="Ticket" error={problems.ticket} group required>
                      <RadioGroup id="event-ticket" name="event-ticket" variant="card" value={r.ticket} onValueChange={(v: string) => edit({ ticket: v })}>
                        {event.tickets.map((t) => <Radio key={t.value} value={t.value} description={t.who}>{t.label}: {money(t.price)}</Radio>)}
                      </RadioGroup>
                    </Field>
                    <Field label="Quantity" id="event-count" hint={`Up to ${formatNumber(Math.min(MOST, left), locale)}.`} error={problems.count} required>
                      <NumberInput min={1} max={Math.min(MOST, left)} value={r.count} onValueChange={(n) => edit({ count: n ?? 0 })} className="max-w-36" />
                    </Field>
                    
                  </>
                )}
                <Field label="Your name" id="event-name" error={problems.name} required>
                  <Input autoComplete="name" value={r.name} onChange={(e) => edit({ name: e.target.value })} />
                </Field>
                <Field label="Email" id="event-email" error={problems.email} required>
                  <Input type="email" autoComplete="email" spellCheck={false} value={r.email} onChange={(e) => edit({ email: e.target.value })} />
                </Field>
                <Field label="Accessibility or dietary needs" id="event-needs" hint="For example, step-free seating, a sign language interpreter or a vegan meal." optional>
                  <Textarea rows={3} maxLength={500} value={r.needs} onChange={(e) => edit({ needs: e.target.value })} />
                </Field>
                {full ? null : (
                  <>
                    <Divider />
                    <p id="event-total" className="m-0 flex justify-between gap-4 font-semibold" aria-live="polite">{ticket && r.count > 0 ? <><span>Total</span> <span className="tabular-nums">{money(ticket.price * r.count)}</span></> : 'Choose a ticket to see your total.'}</p>
                  </>
                )}
                <div className="flex flex-col gap-3">
                  {failed ? <Alert tone="danger">We couldn’t complete your registration. Try again.</Alert> : null}
                  <Button type="submit" size="lg" className="w-full" loading={busy}>{full ? 'Join waitlist' : 'Register'}</Button>
                </div>
              </form>
</SerupaProvider>
            )}
            </Card>
            <div className="flex min-w-0 flex-col gap-8 lg:col-span-3">
              {event.about?.length ? (
                <section aria-labelledby="event-about" className="flex flex-col gap-3">
                  <h2 id="event-about" className="m-0 text-lg font-semibold">About this event</h2>
                  {event.about.map((t) => <p key={t} className="m-0">{t}</p>)}
                </section>
              ) : null}
              {event.schedule?.length ? (
                <section aria-labelledby="event-schedule" className="flex flex-col gap-4">
                  <h2 id="event-schedule" className="m-0 text-lg font-semibold">Schedule</h2>
                  <ol className="m-0 flex list-none flex-col gap-5 p-0">
                    {event.schedule.map((x) => (
                      <li key={x.time} className="flex gap-4">
                        <time dateTime={x.time} className="w-20 shrink-0 text-fg-secondary tabular-nums">{clock(x.time)}</time>
                        <div className="flex min-w-0 flex-col gap-2">
                          <span className="font-medium">{x.title}</span>
                          {x.speaker ? (
                            <span className="flex items-center gap-2 text-sm text-fg-secondary"><Avatar name={x.speaker.name} src={x.speaker.photo} size="sm" alt="" /><span>{x.speaker.name}, {x.speaker.role}</span></span>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}
              {event.host ? (
                <section aria-labelledby="event-host" className="flex flex-col gap-3">
                  <h2 id="event-host" className="m-0 text-lg font-semibold">Hosted by</h2>
                  <div className="flex items-center gap-3">
                    <Avatar name={event.host.name} src={event.host.photo} alt="" />
                    <p className="m-0"><span className="block font-medium">{event.host.name}</span>
                      {event.host.about ? <span className="block text-sm text-fg-secondary">{event.host.about}</span> : null}</p>
                  </div>
                </section>
              ) : null}
              {event.going?.length ? (
                <section aria-labelledby="event-going" className="flex flex-col gap-3">
                  <h2 id="event-going" className="m-0 text-lg font-semibold">{formatNumber(event.taken, locale)} going</h2>
                  <AvatarGroup max={4} total={event.taken} aria-label="Some of the people going">{event.going.map((g) => <Avatar key={g.name} name={g.name} src={g.photo} />)}</AvatarGroup>
                </section>
              ) : null}
            </div>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
