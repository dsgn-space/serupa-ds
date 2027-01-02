'use client';
import * as React from 'react';
import { CalendarMonth, Group, HowToReg, Payments, PersonSearch } from '../../material/icons';
import { Avatar } from '../../components/Avatar/Avatar';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { Meter } from '../../components/Meter/Meter';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Stack } from '../../components/Stack/Stack';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';
import { useLocale } from '../../internal/provider';
import { demoMembers, findMembers, type GymMember } from './gymMembers';

/* Member check-in: the desk at the gym's door. Scan a card or type three letters, press Enter, next. For an app to copy.
   What it carries (WCAG 2.2):
   - 2.1.1, 2.4.3: one field does it all. Enter lets the person in, and focus comes back.
   - 1.4.1: whether someone active is a sentence and an icon with a name, not only a color.
   - 3.3.3: a stop says why, and what the desk can do about it.
   - 3.3.4: Enter never lets in someone with a stop, and every check-in can be undone.
   - 4.1.3: who was found, and who came in, are said without moving focus.
   Saving is the app's job: onChange gets each change. Reject its promise when saving fails. */

export type { GymMember } from './gymMembers';
export interface MemberCheckInProps {
  /** The members. Default: a demo of eight. */
  members?: readonly GymMember[] | undefined;
  /** What's in the field at first. Default: nothing. */
  defaultSearch?: string | undefined;
  /** The gym's clock, "hh:mm". Default: the demo's. */
  now?: string | undefined;
  /** Puts focus in the field when the page opens, for a screen that does nothing else. Default: false. */
  focusOnLoad?: boolean | undefined;
  /** How many people are in, before the next one, and how many fit. Default: the demo's. */
  inside?: { now: number; most: number } | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** Someone came in ('in'), paid what they owed and came in ('paid'), came in this once ('once'), or it was undone
      ('undo'). Return its promise: a rejection puts it back and says so. */
  onChange?: ((change: { member: GymMember; kind: 'in' | 'paid' | 'once' | 'undo' }) => unknown) | undefined;
  /** The members are on their way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** They failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the members again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Check-in', href: '#check-in', icon: HowToReg },
  { label: 'Members', href: '#members', icon: Group },
  { label: 'Classes', href: '#classes', icon: CalendarMonth },
  { label: 'Payments', href: '#payments', icon: Payments },
  { label: 'Reports', href: '#reports', icon: 'bar_chart' },
] }];

/** Find a member, and let them in. */
export function MemberCheckIn({ members: start = demoMembers, defaultSearch = '', now = '17:44', focusOnLoad = false, inside = { now: 64, most: 120 }, currency = 'IDR', onChange, loading = false, loadFailed = false, onRetry, online }: MemberCheckInProps) {
  const locale = useLocale(), ids = React.useId();
  const time = (t: string) => formatDate(`2026-01-01T${t}`, locale, { options: { hour: 'numeric', minute: '2-digit' } });
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const [members, setMembers] = React.useState(start);
  // What the app passes once loading ends, or a retry works, replaces what was there.
  const waiting = loading || loadFailed;
  const [wasWaiting, setWasWaiting] = React.useState(waiting);
  if (wasWaiting !== waiting) { setWasWaiting(waiting); if (!waiting) setMembers(start); }
  const [text, setText] = React.useState(defaultSearch);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [welcome, setWelcome] = React.useState<GymMember | null>(null);
  const field = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => { if (focusOnLoad && !waiting) field.current?.focus({ preventScroll: true }); }, [focusOnLoad, waiting]);

  const found = findMembers(members, text), shown = found.find((m) => m.id === picked) ?? found[0], others = found.filter((m) => m !== shown).slice(0, 5);
  const came = members.filter((m) => m.cameIn).sort((a, b) => b.cameIn!.localeCompare(a.cameIn!));
  const extra = came.length - start.filter((m) => m.cameIn).length;

  const type = (value: string) => { setText(value); setPicked(null); if (value) setWelcome(null); };
  const drawn = React.useRef(true);
  // every render: a press counts once for each time the page is drawn, so a double one sends once.
  React.useEffect(() => { drawn.current = true; });
  const save = (member: GymMember, kind: 'in' | 'paid' | 'once' | 'undo') => {
    if (!drawn.current) return;
    drawn.current = false;
    const after: GymMember = kind === 'undo' ? { ...member, cameIn: undefined } : { ...member, cameIn: now, stop: kind === 'paid' ? undefined : member.stop };
    const put = (m: GymMember) => setMembers((list) => list.map((o) => (o.id === m.id ? m : o)));
    put(after);
    setWelcome(kind === 'undo' ? null : member);
    setText(''); setPicked(null);
    field.current?.focus();
    void Promise.resolve().then(() => onChange?.({ member: after, kind })).catch(() => {
      put(member); setWelcome(null);
      toast({ id: 'check-in', tone: 'danger', title: 'That wasn’t saved', description: `${member.name} is as before. Try again.` });
    });
  };

  return (
    <Workspace current="Check-in" product="Acme Gym" nav={PLACES} person={{ name: 'Rina Wulandari', detail: 'Front desk' }} busy={loading && !loadFailed}>
      <Stack gap={8}>
        <OfflineBanner online={online} placement="inline">You can find people in the list as it was. Letting them in is saved when you’re back.</OfflineBanner>
        <Heading level={1}>Member check-in</Heading>
        {waiting ? (loadFailed ? <EmptyLoadFailed title="Couldn’t load the members" onRetry={onRetry} headingLevel={2} /> : <Card><Skeleton shape="text" lines={8} label="Loading the members" /></Card>)
          : !members.length ? <EmptyState icon={Group} headingLevel={2} title="No members yet" description="Members will appear here when they join." /> : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
                <form role="search" onSubmit={(e) => { e.preventDefault(); if (shown && !shown.stop && !shown.cameIn) save(shown, 'in'); }}>
                  <Field label="Find a member">
                    <SearchInput ref={field} size="lg" placeholder="Name, phone or card number" autoComplete="off" value={text} onChange={(e) => type(e.target.value)} />
                  </Field>
                </form>
                <p role="status" className="sr-only">{welcome ? `${welcome.name} is in` : !text.trim() ? '' : shown ? `${shown.name}. ${shown.cameIn ? 'Already in' : shown.stop ? shown.stop.title : 'Active. Press Enter to check in.'}${others.length ? ` ${others.length} more found` : ''}` : 'Nobody found'}</p>
                {shown ? (
                  <Card as="section" variant="elevated" aria-labelledby={`${ids}-who`} className="flex flex-col gap-6">
                    <div className="flex items-center gap-5">
                      <Avatar size="xl" name={shown.name} aria-hidden="true" />
                      <div className="min-w-0">
                        <Heading level={2} size="2xl" id={`${ids}-who`}>{shown.name}</Heading>
                        <p className="m-0 text-fg-secondary">{`${shown.plan}, card ${shown.card}`}</p>
                      </div>
                    </div>
                    {shown.cameIn ? <p className="m-0 flex items-center gap-2 text-lg"><Icon name="check_circle" className="text-success" aria-hidden="true" />{`Came in at ${time(shown.cameIn)}`}</p>
                      : shown.stop ? <Alert tone="warning" title={shown.stop.title}>{shown.stop.detail}</Alert>
                        : <div className="flex flex-col gap-2"><p className="m-0 flex items-center gap-2 text-lg"><Icon name="check_circle" className="text-success" aria-hidden="true" />Active</p>{shown.note ? <p className="m-0 text-lg">{shown.note}</p> : null}</div>}
                    <div className="flex flex-col gap-3 sm:flex-row">
                      {shown.cameIn ? <Button size="lg" variant="secondary" onClick={() => save(shown, 'undo')}>Undo the check-in</Button>
                        : !shown.stop ? <Button size="lg" onClick={() => save(shown, 'in')}>Check in</Button> : (
                          <>
                            {shown.stop.owes ? <Button size="lg" onClick={() => save(shown, 'paid')}>{`Record payment: ${money(shown.stop.owes)}`}</Button> : null}
                            <Button size="lg" variant="secondary" onClick={() => save(shown, 'once')}>Check in anyway</Button>
                          </>
                        )}
                    </div>
                  </Card>
                ) : text.trim() ? <EmptyState icon={PersonSearch} headingLevel={2} title={`Nobody called “${text.trim()}”`} description="Try a phone number or card number." />
                  : welcome ? (
                    <Card className="flex flex-row flex-wrap items-center gap-5 bg-success-subtle">
                      <Avatar size="xl" name={welcome.name} aria-hidden="true" />
                      <div className="min-w-0 flex-1"><Heading level={2} size="2xl">{`${welcome.name} is in`}</Heading>{welcome.note ? <p className="m-0 text-lg">{welcome.note}</p> : null}</div>
                      <Button variant="secondary" onClick={() => save(welcome, 'undo')}>Undo</Button>
                    </Card>
                  ) : <Card variant="filled"><p className="m-0 text-fg-secondary">Ready for the next person. Press Enter to check in to let in the one that shows up.</p></Card>}
                {others.length ? (
                  <section aria-labelledby={`${ids}-others`} className="flex flex-col gap-3">
                    <Heading level={2} size="base" id={`${ids}-others`} className="text-fg-secondary">Other matches</Heading>
                    <ul role="list" className="m-0 flex list-none flex-wrap gap-3 p-0">{others.map((m) => <li key={m.id}><Button variant="secondary" onClick={() => { setPicked(m.id); field.current?.focus(); }}>{m.name}</Button></li>)}</ul>
                  </section>
                ) : null}
              </div>
              <Card as="section" aria-labelledby={`${ids}-in`} className="flex flex-col gap-5">
                <Heading level={2} size="lg" id={`${ids}-in`}>Checked in now</Heading>
                <Meter value={inside.now + extra} max={inside.most} label="People" showValue formatValue={(n) => `${n} of ${inside.most}`} />
                {came.length ? (
                  <ul role="list" aria-label="Just came in" className="m-0 flex list-none flex-col gap-4 p-0">
                    {came.slice(0, 6).map((m) => <li key={m.id} className="flex items-center gap-3"><Avatar name={m.name} size="sm" aria-hidden="true" /><span className="min-w-0 flex-1">{m.name}</span><span className="text-sm text-fg-secondary tabular-nums">{time(m.cameIn!)}</span></li>)}
                  </ul>
                ) : null}
              </Card>
            </div>
          )}
      </Stack>
      <Toaster />
    </Workspace>
  );
}
