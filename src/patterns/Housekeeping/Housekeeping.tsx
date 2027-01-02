'use client';
import * as React from 'react';
import { CalendarMonth, CleaningServices, Concierge, Group, StickyNote2 } from '../../material/outlined';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Dialog } from '../../components/Dialog/Dialog';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Progress } from '../../components/Progress/Progress';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Stack } from '../../components/Stack/Stack';
import { Textarea } from '../../components/Textarea/Textarea';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';
import { useLocale } from '../../internal/provider';
import { demoRooms, type CleanRoom } from './housekeepingDemo';

/* Housekeeping: the rooms to clean, in the order guests need them, for a phone in a corridor. For an app to copy. What
   it carries (WCAG 2.2):
   - 2.5.8: one large button a room, for a thumb.
   - 1.4.1: what a room needs is a word, not only a color.
   - 3.3.4, 4.1.3: a step happens at once, a toast says it and offers Undo, and one that can't be saved goes back and
     says so.
   - 2.4.3: a room that goes when it's ready passes focus to the next one, or to its list's heading.
   Saving is the app's job: onChange gets the room as it now is. Reject its promise when saving fails. */

export interface HousekeepingProps {
  /** The hotel's rooms, in the order to list them. Default: a demo of fifteen. */
  rooms?: readonly CleanRoom[] | undefined;
  /** A room changed. Return its promise: a rejection puts it back and says so. */
  onChange?: ((room: CleanRoom) => unknown) | undefined;
  /** The rooms are on their way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** The rooms failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads them again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Front desk', href: '#front-desk', icon: Concierge },
  { label: 'Room calendar', href: '#room-calendar', icon: CalendarMonth },
  { label: 'Housekeeping', href: '#housekeeping', icon: CleaningServices },
  { label: 'Guests', href: '#guests', icon: Group },
  { label: 'Reports', href: '#reports', icon: 'bar_chart' },
] }];

/** The rooms to clean, by when they're needed. */
export function Housekeeping({ rooms: startRooms = demoRooms, onChange, loading = false, loadFailed = false, onRetry, online }: HousekeepingProps) {
  const locale = useLocale();
  const time = (t: string) => formatDate(`2026-01-01T${t}:00`, locale, { options: { hour: 'numeric', minute: '2-digit' } });
  const [rooms, setRooms] = React.useState(startRooms);
  // What the app passes once loading ends, or a retry works, replaces what was there.
  const waiting = loading || loadFailed;
  const [wasWaiting, setWasWaiting] = React.useState(waiting);
  if (wasWaiting !== waiting) { setWasWaiting(waiting); if (!waiting) setRooms(startRooms); }

  const [reporting, setReporting] = React.useState<string | null>(null);
  const [problem, setProblem] = React.useState('');
  const [tried, setTried] = React.useState(false);
  const afterReport = React.useRef<HTMLElement | null>(null);

  const show = (r: CleanRoom) => setRooms((all) => all.map((x) => (x.number === r.number ? r : x)));
  const drawn = React.useRef(true);
  // every render: a press counts once for each time the page is drawn, so a double one sends once.
  React.useEffect(() => { drawn.current = true; });
  // Every change goes through here: shown at once, sent, and put back when it can't be saved.
  const save = (room: CleanRoom, before: CleanRoom, title: string, undo = false) => {
    if (!drawn.current) return;
    drawn.current = false;
    show(room);
    const id = `room-${room.number}`;
    toast({ id, title, tone: 'success', action: undo ? undefined : { label: 'Undo', onClick: () => save(before, room, `Undone: ${title}`, true) } });
    void Promise.resolve().then(() => onChange?.(room)).catch(() => { show(before); toast({ id, title: 'That wasn’t saved', description: `“${title}” was put back. Try again.`, tone: 'danger' }); });
  };
  /** A room is about to leave its list: focus moves to the next one's button, or the list's heading after the last. */
  const passFocus = (number: string) => {
    const row = document.querySelector(`[data-room="${number}"]`);
    const next = (row?.nextElementSibling ?? row?.previousElementSibling)?.querySelector<HTMLElement>('button'), title = row?.closest('section')?.querySelector<HTMLElement>('h2');
    afterReport.current = next ?? title ?? null;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (document.activeElement === document.body) (next?.isConnected ? next : title)?.focus(); }));
  };
  const clean = (r: CleanRoom) => save({ ...r, state: 'cleaning' }, r, `Cleaning ${r.number}`);
  const ready = (r: CleanRoom) => { passFocus(r.number); save({ ...r, state: 'ready' }, r, `Room ${r.number} is ready`); };
  const report = (e: React.FormEvent) => {
    e.preventDefault(); setTried(true);
    const room = rooms.find((r) => r.number === reporting), what = problem.trim();
    if (!room || !what) return;
    passFocus(room.number);
    setReporting(null);
    save({ ...room, problem: what }, room, `Reported for room ${room.number}`);
  };

  const mine = rooms.filter((r) => (r.inside ? r.inside.leavesToday : true)), left = mine.filter((r) => r.state !== 'ready');
  const busy = (r: CleanRoom) => r.state === 'cleaning';
  const due = (r: CleanRoom) => r.next?.eta ?? '99';
  const groups: [string, string, CleanRoom[]][] = [
    ['Arriving today', 'No guest is waiting for a room.', left.filter((r) => r.next && !r.problem).sort((a, b) => due(a).localeCompare(due(b)))],
    ['No arrival today', 'Nothing else to clean.', left.filter((r) => !r.next && !r.problem)],
  ];
  const quiet: [string, CleanRoom[]][] = [['Ready', mine.filter((r) => r.state === 'ready' && !r.problem)], ['Occupied', rooms.filter((r) => r.inside && !r.inside.leavesToday && !r.problem)]];
  const broken = rooms.filter((r) => r.problem);

  return (
    <Workspace current="Housekeeping" product="Acme Hotel" nav={PLACES} person={{ name: 'Wayan Sudana', detail: 'Housekeeping' }} size="lg" busy={loading && !loadFailed}>
      <Stack gap={8}>
        <OfflineBanner online={online} placement="inline">These are the rooms as they were when you lost the connection. Changing one needs it back.</OfflineBanner>
        <div className="flex flex-col gap-4">
          <Heading level={1}>Housekeeping</Heading>
          {waiting || !mine.length ? null : <Progress value={mine.length - left.length} max={mine.length} label={`${mine.length - left.length} of ${mine.length} ready`} />}
        </div>
        {loadFailed ? <EmptyLoadFailed title="Couldn’t load the rooms" onRetry={onRetry} headingLevel={2} /> : loading ? <Card><Skeleton shape="text" lines={8} label="Loading the rooms" /></Card> : (
          <>
            {groups.map(([title, none, list]) => (
              <section key={title} aria-label={title} className="flex flex-col gap-4">
                {/* Takes focus when the last room, and its button, go. */}
                <Heading level={2} size="lg" tabIndex={-1} className="outline-none">{title}</Heading>
                {list.length ? (
                  <ul role="list" className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
                    {list.map((r) => (
                      <Card as="li" key={r.number} data-room={r.number} className={`flex flex-col gap-4 ${busy(r) ? 'border-accent ring-1 ring-accent' : ''}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div><Heading level={3} size="3xl" className="tabular-nums">{r.number}</Heading><p className="m-0 text-sm text-fg-secondary">{`${r.type}, ${r.floor.toLowerCase()}`}</p></div>
                          {r.next ? <p className="m-0 text-end"><span className="block font-semibold tabular-nums">{r.next.eta ? time(r.next.eta) : 'Today'}</span><span className="text-sm text-fg-secondary">{r.next.guest}</span></p> : null}
                        </div>
                        {r.note ? <p className="m-0 flex items-start gap-2 text-sm"><Icon icon={StickyNote2} size="sm" className="mt-0.5 text-fg-secondary" />{r.note}</p> : null}
                        {r.inside ? <p className="m-0 mt-auto flex items-center gap-2 text-sm text-fg-secondary"><Icon name="do_not_disturb_on" size="sm" />{`${r.inside.guest} hasn’t checked out`}</p> : (
                          <div className="mt-auto flex flex-wrap gap-2">
                            {r.state === 'dirty' ? <Button key="next" size="lg" variant="secondary" className="flex-1" aria-label={`Start cleaning ${r.number}`} onClick={() => clean(r)}>Start cleaning</Button>
                              : <Button key="next" size="lg" className="flex-1" aria-label={`Mark ready: ${r.number}`} onClick={() => ready(r)}>Mark ready</Button>}
                            <Button size="lg" variant="ghost" aria-haspopup="dialog" aria-label={`Report a problem in ${r.number}`} onClick={() => { setProblem(''); setTried(false); afterReport.current = null; setReporting(r.number); }}>Report</Button>
                          </div>
                        )}
                      </Card>
                    ))}
                  </ul>
                ) : <p className="m-0 text-fg-secondary">{none}</p>}
              </section>
            ))}
            {broken.length ? (
              <section aria-label="Out of service" className="flex flex-col gap-4">
                <Heading level={2} size="lg">Out of service</Heading>
                <Card padding="none"><ul role="list" className="m-0 list-none divide-y divide-separator p-0">
                  {broken.map((r) => <li key={r.number} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><p className="m-0 flex min-w-0 gap-3"><span className="font-semibold tabular-nums">{r.number}</span><span>{r.problem}</span></p><Button variant="secondary" aria-label={`Fixed: ${r.number}`} onClick={() => save({ ...r, problem: undefined }, r, `Room ${r.number} is fixed`)}>Fixed</Button></li>)}
                </ul></Card>
              </section>
            ) : null}
            {quiet.map(([title, list]) => list.length ? (
              <section key={title} aria-label={title} className="flex flex-col gap-3">
                <Heading level={2} size="base">{title}</Heading>
                <ul role="list" className="m-0 flex list-none flex-wrap gap-2 p-0">{list.map((r) => <li key={r.number}><Badge tone={title === 'Ready' ? 'success' : 'neutral'}>{r.number}</Badge></li>)}</ul>
              </section>
            ) : null)}
          </>
        )}
      </Stack>
      <Dialog open={reporting !== null} onOpenChange={(o) => { if (!o) setReporting(null); }} finalFocus={afterReport} title={`What’s wrong in ${reporting ?? 'this room'}?`} unsaved={reporting !== null && problem.trim() !== ''}>
        <form onSubmit={report} noValidate className="flex flex-col gap-4">
          <Field label="What’s broken or missing" hint="The room is marked out of service and the front desk is notified." error={tried && !problem.trim() ? 'Say what’s wrong, so it can be fixed.' : undefined} required>
            <Textarea rows={3} value={problem} onChange={(e) => setProblem(e.target.value)} />
          </Field>
          <div className="flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={() => setReporting(null)}>Cancel</Button><Button type="submit">Report it</Button></div>
        </form>
      </Dialog>
      <Toaster />
    </Workspace>
  );
}
