'use client';
import * as React from 'react';
import { CalendarMonth, EventBusy, LocationOn } from '../../material/icons';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Alert } from '../../components/Alert/Alert';
import { Card } from '../../components/Card/Card';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { Textarea } from '../../components/Textarea/Textarea';
import { Calendar } from '../../components/Calendar/Calendar';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { SARI } from './appointmentPictures';
import { IconTile } from '../../components/IconTile/IconTile';
import { Avatar } from '../../components/Avatar/Avatar';
import { Icon } from '../../components/Icon/Icon';
import { Stack } from '../../components/Stack/Stack';

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Services', href: '#services' }, { label: 'Our people', href: '#people' }, { label: 'Visit us', href: '#visit' }];

/* Appointment: a time with someone, picked by day and then by time, with your details and a confirmation. For an
   app to copy. What it carries (WCAG 2.2):
   - 1.4.1, 1.3.1: days with no free time are struck through and can't be picked; once a day is picked, its times are
     a named group of radios, and a taken time is still listed, disabled, with "taken" in its name, so the reader
     knows it exists and why it can't be chosen.
   - 4.1.3, 2.4.3: picking a day says how many times are free on it, and the times' heading names the day.
   - 3.3.1, 3.3.2: name and email are required and say so; what's missing is said next to its field, and focus goes to
     the first. Book with no time says what to choose and puts focus on the times or the calendar.
   - 1.3.5: the name and email fields say what they are for autofill.
   - 1.3.1: the appointment is summed up as a description list: what, with whom, when and where.
   - 3.3.4, 4.1.3: Book shows it's busy and books only once the server says so; one that fails says so next to the
     button and keeps everything; a time taken meanwhile can be marked taken by the app, and is then no longer chosen.
   - 2.4.3, 4.1.3: once booked, the form gives way to a confirmation whose heading takes focus and says when;
     "Book another time" brings the form back with focus on its first heading.
   - 4.1.3, 3.3.1: while the times load, a placeholder named once; a failed load says so, with Try again.
   Booking is the app's job: onBook gets the day, the time and the details; reject its promise when it fails. */

export interface AppointmentService {
  /** What it is: "Eye test". */
  name: string;
  /** How long it takes, in minutes. */
  minutes: number;
  /** Who it's with: "Dr. Sari Wijaya". */
  with: string;
  /** Their picture, beside their name. */
  photo?: string | undefined;
  /** Where: "Jl. Riau 21, Bandung". */
  where: string;
}
/** A time on a day, as "HH:mm", and whether it's still free. */
export interface AppointmentSlot {
  time: string;
  free: boolean;
}
/** What's sent: the day as "yyyy-mm-dd", the time as "HH:mm", and the details. */
export interface AppointmentRequest {
  day: string;
  time: string;
  name: string;
  email: string;
  note: string;
}

export interface AppointmentProps {
  /** What's being booked. Default: a demo eye test. */
  service?: AppointmentService | undefined;
  /** The times on each day, by "yyyy-mm-dd". A day that isn't here has no times. Default: the demo's. */
  slots?: Readonly<Record<string, readonly AppointmentSlot[]>> | undefined;
  /** The earliest day, as "yyyy-mm-dd". Pass today's. Default: "2025-03-03", for the demo. */
  today?: string | undefined;
  /** Books the appointment. Return its promise: a rejection keeps the form and says so. */
  onBook?: ((request: AppointmentRequest) => unknown) | undefined;
  /** The times are on their way from the server: placeholders, named once ("Loading times"). Default: false. */
  loading?: boolean | undefined;
  /** The times failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the times again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoService: AppointmentService = { name: 'Eye test', minutes: 30, with: 'Dr. Sari Wijaya', photo: SARI, where: 'Jl. Riau 21, Bandung' };
const times = (free: string[], taken: string[] = []): AppointmentSlot[] =>
  [...free.map((time) => ({ time, free: true })), ...taken.map((time) => ({ time, free: false }))].sort((a, b) => (a.time < b.time ? -1 : 1));
const demoSlots: Record<string, AppointmentSlot[]> = {
  '2025-03-04': times(['09:00', '10:30', '14:00'], ['09:30', '11:00']),
  '2025-03-05': times(['13:00', '13:30'], ['09:00']),
  '2025-03-06': times([], ['09:00', '09:30', '10:00']),
  '2025-03-07': times(['09:00', '09:30', '10:00', '15:30']),
  '2025-03-11': times(['10:00', '11:30']),
  '2025-03-12': times(['09:00'], ['10:00', '10:30']),
};

// A "yyyy-mm-dd" day at local midnight, and a day as "yyyy-mm-dd".
const day = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y!, m! - 1, d); };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The days that have at least one free time, as "yyyy-mm-dd", in order. */
export const freeDays = (slots: Readonly<Record<string, readonly AppointmentSlot[]>>): string[] =>
  Object.keys(slots).filter((d) => slots[d]!.some((s) => s.free)).sort();

// Each formatter made once per locale: a day pick writes every slot's time and name (Gemini, 1 Jan).
// module state: a formatter for a locale and its options, the same for every request: it holds nothing of one.
const formats = new Map<string, Intl.DateTimeFormat>();
const dayFormat = (locale: string | undefined, time: boolean): Intl.DateTimeFormat => {
  const key = (time ? 't ' : 'd ') + (locale ?? '');
  let f = formats.get(key);
  if (!f) formats.set(key, f = new Intl.DateTimeFormat(locale, time ? { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' }
    : { weekday: 'long', month: 'long', day: 'numeric', calendar: 'gregory', numberingSystem: 'latn' }));
  return f;
};

/** A day and a time in words: "Tuesday, March 4 at 10:30 AM". */
export function slotWords(dayIso: string, time: string, locale?: string): string {
  const [h, m] = time.split(':').map(Number);
  const d = day(dayIso);
  d.setHours(h!, m);
  const date = dayFormat(locale, false).format(d);
  return `${date} at ${timeWords(time, locale)}`;
}
/** A time as the locale writes it: "10:30 AM", "10.30". */
export function timeWords(time: string, locale?: string): string {
  const [h, m] = time.split(':').map(Number);
  return dayFormat(locale, true).format(new Date(2000, 0, 1, h, m)).replace(/[\u2009\u202f]/g, ' ');
}

/** What's wrong with the details, by field, or {} when they can be sent. */
export function detailProblems(d: Pick<AppointmentRequest, 'name' | 'email'>): Partial<Record<'name' | 'email', string>> {
  const out: Partial<Record<'name' | 'email', string>> = {};
  if (!d.name.trim()) out.name = 'Enter your name.';
  if (!d.email.trim()) out.email = 'Enter your email address.';
  else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(d.email.trim())) out.email = 'Enter an email address like name@example.com.';
  return out;
}

/** The booking page: a skip link, a header, then main with the service's h1, the day and time, your details and Book. */
export function Appointment({ service = demoService, slots = demoSlots, today = '2025-03-03', onBook, loading = false, loadFailed = false, onRetry, online }: AppointmentProps) {
  const locale = useLocale(undefined);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [chosenTime, setTime] = React.useState<string | null>(null);
  const [details, setDetails] = React.useState({ name: '', email: '', note: '' });
  const [problems, setProblems] = React.useState<ReturnType<typeof detailProblems>>({});
  const [pickProblem, setPickProblem] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const [failed, setFailed] = React.useState(false);
  const [booked, setBooked] = React.useState<AppointmentRequest | null>(null);
  const calendar = React.useRef<HTMLDivElement>(null);
  const times = React.useRef<HTMLDivElement>(null);
  const done = React.useRef<HTMLHeadingElement>(null);
  const dayHeading = React.useRef<HTMLHeadingElement>(null);
  const again = React.useRef(false);
  // Free times before today can't be booked: with none from today on, there's nothing to choose.
  const open = React.useMemo(() => new Set(freeDays(slots).filter((d) => d >= today)), [slots, today]);
  const closed = React.useCallback((d: Date) => !open.has(iso(d)), [open]);
  const first = [...open][0];
  const daySlots = picked ? slots[picked] ?? [] : [];
  const freeCount = daySlots.filter((s) => s.free).length;
  // The time chosen, while it's still free: one taken meanwhile (the app loaded the times again) is no longer chosen.
  const time = daySlots.some((s) => s.free && s.time === chosenTime) ? chosenTime : null;
  const dayName = (d: string) => dayFormat(locale, false).format(day(d));

  const freeWords = (n: number, d: string) => `${formatNumber(n, locale)} ${n === 1 ? 'time free' : 'times free'} on ${dayName(d)}.`;
  // Said on every pick through the announcer: a status line drawn only once a day is picked isn't said by every reader.
  const pickDay = (_: Date, { iso: d }: { iso: string }) => {
    setPicked(d); setTime(null); setPickProblem(null); setFailed(false);
    announce(freeWords((slots[d] ?? []).filter((s) => s.free).length, d));
  };
  const edit = (patch: Partial<typeof details>) => {
    setDetails((now) => ({ ...now, ...patch }));
    setFailed(false);
  };
  const book = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed(false);
    const found = detailProblems(details);
    setProblems(found);
    if (!picked || !time) {
      // A day whose last free time went meanwhile asks for another day, as no day picked does.
      setPickProblem(picked && freeCount ? 'Choose a time.' : 'Choose a day, then a time.');
      const target = picked && freeCount ? times.current?.querySelector<HTMLElement>('input:not(:disabled)') : calendar.current?.querySelector<HTMLElement>('.srp-calendar__day[tabindex="0"]');
      target?.focus();
      return;
    }
    const firstProblem = (['name', 'email'] as const).find((k) => found[k]);
    if (firstProblem) { document.getElementById(`appointment-${firstProblem}`)?.focus(); return; }
    const request: AppointmentRequest = { day: picked, time, name: details.name.trim(), email: details.email.trim(), note: details.note.trim() };
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    void Promise.resolve().then(() => onBook?.(request)).then(() => setBooked(request), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  // Booked, focus goes to the confirmation; "Book another time" takes it to the form's first heading, not <body>.
  React.useEffect(() => { if (booked) done.current?.focus(); else if (again.current) { again.current = false; dayHeading.current?.focus(); } }, [booked]);

  const h2 = 'm-0 text-lg font-semibold';
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Clinic" links={LINKS} current="Services" search={false} />
      <Container as="main" size="lg" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These times are from when the page loaded and may have gone. Booking needs a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Services', href: '#services' }, { label: service.name }]} title={`Book ${/^[aeiou]/i.test(service.name) ? 'an' : 'a'} ${service.name.toLowerCase()}`}
            description={`${formatNumber(service.minutes, locale)} minutes with ${service.with}`} />

          <div className="pt-6">
            {loadFailed ? <EmptyLoadFailed title="Couldn’t load the times" onRetry={onRetry} headingLevel={2} />
              : loading ? <Card><Skeleton shape="text" lines={6} label="Loading times" /></Card>
              : !first && !booked ? <EmptyState icon={EventBusy} title="No free times" headingLevel={2}
                  description={`${service.with} is fully booked for the coming weeks. New times open every Monday.`} />
              : booked ? (
                <section aria-labelledby="booked" className="flex flex-col items-start gap-3">
                  <IconTile icon="check_circle" tone="success" size="lg" />
                <h2 id="booked" ref={done} tabIndex={-1} className="m-0 max-w-full text-2xl font-semibold outline-none wrap-anywhere">You’re booked for {slotWords(booked.day, booked.time, locale)}</h2>
                  <p className="m-0 max-w-full wrap-anywhere">We’ve sent the details to {booked.email}. To change the time, use the link in that email.</p>
                  <Button variant="outline" onClick={() => { again.current = true; setBooked(null); setPicked(null); setTime(null); }}>Book another time</Button>
                </section>
              ) : (
                <form onSubmit={book} noValidate className="grid items-start gap-8 lg:grid-cols-3">
                  <div className="flex flex-col gap-10 lg:col-span-2">
                    <div className="flex flex-col gap-px overflow-hidden rounded-lg border border-separator bg-separator sm:flex-row">
                      <section aria-labelledby="day" className="flex flex-col gap-3 bg-bg p-5">
                        <h2 id="day" ref={dayHeading} tabIndex={-1} className={`${h2} outline-none`}>Day</h2>
                        <div className="-mx-3.5 sm:mx-0">
                          <Calendar ref={calendar} style={{ '--calendar-day-size': 'var(--spacing-10)' } as React.CSSProperties} className="mx-auto" aria-labelledby="day" aria-describedby="day-hint" value={picked} onValueChange={pickDay} min={today}
                            defaultMonth={day(first ?? today)} isDateDisabled={closed} />
                        </div>
                        <p id="day-hint" className="sr-only">Crossed-out days are fully booked.</p>
                      </section>
                      <div className="flex min-w-0 flex-1 flex-col gap-4 bg-bg p-5">
                        {picked ? (<>
                          <Field label={`Times on ${dayName(picked)}`} group required>
                            <RadioGroup ref={times} name="appointment-time" value={time} variant="tile" className="grid grid-cols-2"
                              onValueChange={(v: string) => { setTime(v); setPickProblem(null); setFailed(false); }}>
                              {daySlots.map((s) => (
                                <Radio key={s.time} value={s.time} disabled={!s.free} aria-label={s.free ? undefined : `${timeWords(s.time, locale)}, taken`}>
                                  {s.free ? timeWords(s.time, locale) : <span className="line-through">{timeWords(s.time, locale)}</span>}
                                </Radio>
                              ))}
                            </RadioGroup>
                          </Field>
                          <p id="free-times" className="m-0 text-sm text-fg-secondary">{freeWords(freeCount, picked)}</p>
                        </>) : first ? (
                          <div className="my-auto flex flex-col items-center gap-3 text-center">
                            <p className="m-0 text-fg-secondary">Select a date to see available times.</p>
                            <Button variant="secondary" size="sm" onClick={() => pickDay(day(first), { iso: first })}>Next available: {dayName(first)}</Button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                    {pickProblem ? <Alert tone="danger">{pickProblem}</Alert> : null}
                    <section aria-labelledby="you" className="flex flex-col gap-4">
                      <h2 id="you" className={h2}>Contact details</h2>
                      <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Name" id="appointment-name" error={problems.name} required>
                        <Input autoComplete="name" value={details.name} onChange={(e) => edit({ name: e.target.value })} />
                      </Field>
                      <Field label="Email" id="appointment-email" hint="We’ll send your confirmation and a reminder here." error={problems.email} required>
                        <Input type="email" autoComplete="email" value={details.email} onChange={(e) => edit({ email: e.target.value })} />
                      </Field>
                      </div>
                      <Field label="Notes for the optometrist" optional>
                        <Textarea rows={3} value={details.note} onChange={(e) => edit({ note: e.target.value })} />
                      </Field>
                    </section>
                  </div>
                  <Card className="top-6 lg:sticky">
                    <section aria-labelledby="summary" className="flex flex-col gap-4">
                      <h2 id="summary" className={h2}>Summary</h2>
                      <div className="flex items-center gap-3">
                        <Avatar size="lg" name={service.with} src={service.photo} alt="" />
                        <p className="m-0 min-w-0"><span className="block font-semibold">{service.with}</span><span className="text-sm text-fg-secondary">{service.name}, {formatNumber(service.minutes, locale)} minutes</span></p>
                      </div>
                      <ul role="list" className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
                        <li className="flex gap-2"><Icon icon={CalendarMonth} aria-label="When" className="shrink-0 text-fg-secondary" />{picked && time ? slotWords(picked, time, locale) : picked ? dayName(picked) : 'Select a date'}</li>
                        <li className="flex gap-2"><Icon icon={LocationOn} aria-label="Where" className="shrink-0 text-fg-secondary" />{service.where}</li>
                      </ul>
                      {failed ? <Alert tone="danger">Couldn’t book this time. Try again, or choose another.</Alert> : null}
                      <Button type="submit" size="lg" loading={busy}>Book</Button>
                    </section>
                  </Card>
                </form>
              )}
          </div>
        </Stack>
      </Container>
    </div>
  );
}
