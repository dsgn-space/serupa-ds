'use client';
import * as React from 'react';
import { BeachAccess, Event as EventIcon, Group, Home, ReceiptLong, Schedule, ShoppingBag } from '../../material/outlined';
import type { IconData } from '../../material/types';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Avatar } from '../../components/Avatar/Avatar';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { Dialog } from '../../components/Dialog/Dialog';
import { Field } from '../../components/Field/Field';
import { Link } from '../../components/Link/Link';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { Textarea } from '../../components/Textarea/Textarea';
import { Toaster, toast } from '../../components/Toast/Toast';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';
import { DEWI, KOFI, LENA } from './approvalsPictures';

/* Approvals: the requests waiting on you (expenses, leave, purchases), each with what you need to decide, approved in
   one press with Undo, or declined with a reason the asker will read. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: each request is an article whose heading names who asked and for what; the amount is said to be one.
   - 2.4.6, 4.1.2: Approve and Decline start with their visible words and go on to name the request.
   - 3.3.4: approving can be undone while its toast is up, and nothing is sent until it closes; declining asks for a
     reason first, in a dialog that says the asker will read it.
   - 3.3.1: declining without a reason says what's missing at the field.
   - 2.4.3: once a request is decided, focus goes to the next one's heading, or to the list's when none is left.
   - 4.1.3: switching between Waiting and Decided says how many each holds; Undo says the request is back.
   - 1.4.1: a decision is a word (Approved, Declined), never only a color.
   Sending the decision is the app's job: onDecide gets it once the Undo time is over. */

export type RequestKind = 'expense' | 'leave' | 'purchase';
export interface ApprovalRequest {
  id: string;
  who: string;
  /** Their photo; their initials without one. */
  photo?: string | undefined;
  kind: RequestKind;
  what: string;
  amount?: number | undefined;
  days?: number | undefined;
  /** When they asked: "2026-11-14". */
  asked: string;
  note?: string | undefined;
  /** What to weigh it against: the budget, or the days, that are left. */
  context?: string | undefined;
  /** What they attached: a receipt, a quote. */
  file?: { name: string; href: string } | undefined;
}
export interface Decision { id: string; approved: boolean; reason?: string | undefined }

export interface ApprovalsProps {
  /** What waits for a decision, each with who asks and what it takes to decide. */
  requests?: ApprovalRequest[] | undefined;
  /** The money amounts are in. Default: "USD". */
  currency?: string | undefined;
  /** Sends a decision, once its Undo time is over. */
  onDecide?: ((decision: Decision) => void) | undefined;
  /** Still loading: a placeholder shows instead of the requests. Default: false. */
  loading?: boolean | undefined;
  /** Loading failed: a "Couldn’t load your requests" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: ApprovalRequest[] = [
  { id: 'r1', who: 'Dewi Lestari', photo: DEWI, kind: 'expense', what: 'Taxi to the Jakarta client visit', amount: 46.5, asked: '2026-11-14', note: 'Train service was canceled.', context: '$1,240 left for travel', file: { name: 'taxi-receipt.pdf', href: '#taxi-receipt' } },
  { id: 'r2', who: 'Kofi Mensah', photo: KOFI, kind: 'leave', what: 'Annual leave, 22 to 26 December', days: 5, asked: '2026-11-13', context: '12 days left this year' },
  { id: 'r3', who: 'Lena Vogel', photo: LENA, kind: 'purchase', what: 'A second monitor for design work', amount: 329, asked: '2026-11-12', note: 'Same model as the rest of the team.', context: 'Within the team’s budget' },
];
const KIND: Record<RequestKind, string> = { expense: 'Expense', leave: 'Leave', purchase: 'Purchase' };
const KIND_ICON: Record<RequestKind, IconData> = { expense: ReceiptLong, leave: EventIcon, purchase: ShoppingBag };

/** The id whose heading takes focus once one is decided: the next waiting one, else the one before, else none. */
export function nextAfter(ids: string[], id: string): string | null {
  const i = ids.indexOf(id);
  const rest = ids.filter((x) => x !== id);
  if (!rest.length) return null;
  return rest[Math.min(Math.max(i, 0), rest.length - 1)]!;
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Home', href: '#home', icon: Home },
  { label: 'Time off', href: '#time-off', icon: BeachAccess },
  { label: 'Timesheets', href: '#timesheets', icon: Schedule },
  { label: 'Expenses', href: '#expenses', icon: ReceiptLong },
  { label: 'Approvals', href: '#approvals', icon: 'task_alt' },
  { label: 'Your team', href: '#team', icon: Group },
] }];

/** The approvals page: the app’s frame, then main with the h1, Waiting or Decided, and the requests. */
export function Approvals({ requests = demo, currency = 'USD', onDecide, loading = false, loadFailed = false, onRetry, online }: ApprovalsProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency });
  const day = (iso: string) => formatDate(iso, locale, { options: { day: 'numeric', month: 'long' } });
  // Each decision with the request as it was decided, so one the app takes out of requests still shows under Decided.
  const [decided, setDecided] = React.useState<Array<{ d: Decision; r: ApprovalRequest }>>([]);
  const [show, setShow] = React.useState<'waiting' | 'decided'>('waiting');
  const [declining, setDeclining] = React.useState<ApprovalRequest | null>(null);
  const [reason, setReason] = React.useState('');
  const [reasonError, setReasonError] = React.useState('');
  const [focusTo, setFocusTo] = React.useState<{ id: string | null } | null>(null);
  const listHeading = React.useRef<HTMLHeadingElement>(null);
  const after = React.useRef<HTMLElement | null>(null);
  const waiting = requests.filter((r) => !decided.some((x) => x.d.id === r.id));
  const done = decided.map(({ d, r: was }) => ({ d, r: requests.find((r) => r.id === d.id) ?? was }));
  const title = (r: ApprovalRequest) => `${r.who}: ${r.what}`;
  const heading = (id: string | null): HTMLElement | null => (id ? document.getElementById(`approval-${id}`) : listHeading.current);

  // Each request is decided once: a second press before the list has drawn again doesn't decide it twice.
  const taken = React.useRef(new Set<string>());
  const decide = (r: ApprovalRequest, d: Decision): string | null | undefined => {
    if (taken.current.has(r.id)) return undefined;
    taken.current.add(r.id);
    const next = nextAfter(waiting.map((w) => w.id), r.id);
    setDecided((now) => [{ d, r }, ...now]);
    toast.undo({
      title: `${d.approved ? 'Approved' : 'Declined'} ${r.who}’s ${KIND[r.kind].toLowerCase()}`,
      commit: () => onDecide?.(d),
      onUndo: () => { taken.current.delete(r.id); setDecided((now) => now.filter((x) => x.d.id !== d.id)); setShow('waiting'); setFocusTo({ id: r.id }); announce(`${title(r)} is back in Waiting`); },
    });
    return next;
  };
  const approve = (r: ApprovalRequest) => { const next = decide(r, { id: r.id, approved: true }); if (next !== undefined) setFocusTo({ id: next }); };
  const decline = () => {
    if (!declining) return;
    if (!reason.trim()) { setReasonError(`Say why, so ${declining.who} knows what to change.`); document.getElementById('approval-reason')?.focus(); return; }
    const next = decide(declining, { id: declining.id, approved: false, reason: reason.trim() });
    if (next === undefined) return;
    after.current = heading(next);
    setDeclining(null);
  };
  React.useEffect(() => {
    // A request the list no longer has (its parent took it away) sends focus to the list's heading.
    if (focusTo) ((focusTo.id && document.getElementById(`approval-${focusTo.id}`)) || listHeading.current)?.focus();
  }, [focusTo]);

  // Who and what at the start, how much at the end, so a stack of them is compared down one column.
  const summary = (r: ApprovalRequest, below: React.ReactNode, decision?: React.ReactNode) => (
    <div className="flex items-start gap-3">
      <Avatar name={r.who} src={r.photo} alt="" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div className="flex min-w-0 grow basis-40 flex-col gap-1">
            <Heading level={3} size="base" id={`approval-${r.id}`} tabIndex={-1} aria-label={title(r)} className="outline-none wrap-anywhere">
              <span className="block text-sm font-normal text-fg-secondary">{r.who}</span>{r.what}
            </Heading>
            <p className="m-0 flex items-center gap-1.5 text-sm text-fg-secondary"><Icon icon={KIND_ICON[r.kind]} size="sm" className="shrink-0" /><span>{KIND[r.kind]} · Asked {day(r.asked)}</span></p>
          </div>
          <div className="flex flex-col gap-1 sm:items-end">
            {r.amount !== undefined ? <p className="m-0 text-lg font-semibold tabular-nums"><span className="sr-only">Amount: </span>{money(r.amount)}</p> : null}
            {r.days !== undefined ? <p className="m-0 text-lg font-semibold tabular-nums">{`${formatNumber(r.days, locale)} ${r.days === 1 ? 'working day' : 'working days'}`}</p> : null}
            {r.context && !decision ? <p className="m-0 text-sm text-fg-secondary">{r.context}</p> : null}
            {decision}
          </div>
        </div>
        {r.note ? <blockquote className="m-0 border-0 border-s-2 border-solid border-separator ps-3 text-sm wrap-anywhere">{r.note}</blockquote> : null}
        {r.file ? <Link href={r.file.href} className="inline-flex max-w-full items-center gap-1.5 self-start text-sm"><Icon name="attach_file" size="sm" className="shrink-0" /><span className="min-w-0 wrap-anywhere">{r.file.name}</span></Link> : null}
        {below}
      </div>
    </div>
  );

  return (
    <Workspace current="Approvals" product="Acme People" nav={PLACES} busy={loading && !loadFailed}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These are the requests loaded before you went offline. Approving or declining needs a connection.</OfflineBanner>
          <PageHeader title="Approvals" description={loading || loadFailed ? undefined : waiting.length ? `${formatNumber(waiting.length, locale)} ${waiting.length === 1 ? 'request is' : 'requests are'} waiting on you.` : 'Nothing is waiting on you.'} />
          {loadFailed ? <div className="pt-6"><EmptyLoadFailed title="Couldn’t load your requests" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card className="mt-6"><Skeleton shape="text" lines={6} label="Loading requests" /></Card> : (<>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
            <SegmentedControl aria-label="Show" value={show} onValueChange={setShow}
              options={[{ value: 'waiting', label: 'Waiting' }, { value: 'decided', label: 'Decided' }]} />
            <p role="status" id="approvals-shown" className="m-0 text-sm text-fg-secondary">
              {show === 'waiting' ? `${formatNumber(waiting.length, locale)} waiting` : `${formatNumber(done.length, locale)} decided`}
            </p>
          </div>
          {/* The control above shows which list this is; its heading is for a screen reader to jump to. */}
          <section aria-labelledby="approvals-list" className="flex flex-col gap-4 pt-4">
            <Heading level={2} size="lg" id="approvals-list" ref={listHeading} tabIndex={-1} className="sr-only">{show === 'waiting' ? 'Waiting' : 'Decided'}</Heading>
            {show === 'waiting' ? (
              waiting.length ? waiting.map((r) => (
                <Card key={r.id} as="article" aria-labelledby={`approval-${r.id}`}>
                  {summary(r, <div className="flex flex-wrap gap-2 pt-2">
                    <Button onClick={() => approve(r)} aria-label={`Approve ${title(r)}`}>Approve</Button>
                    <Button variant="outline" onClick={() => { after.current = null; setReason(''); setReasonError(''); setDeclining(r); }} aria-label={`Decline ${title(r)}`}>Decline</Button>
                  </div>)}
                </Card>
              )) : <p className="m-0 text-fg-secondary">You’re all caught up. New requests show here.</p>
            ) : (
              done.length ? done.map(({ d, r }) => (
                <Card key={r.id} as="article" aria-labelledby={`approval-${r.id}`}>
                  {summary(r, d.reason ? <p className="m-0 text-sm wrap-anywhere">Your reason: {d.reason}</p> : null,
                    <Badge tone={d.approved ? 'success' : 'danger'}>{d.approved ? 'Approved' : 'Declined'}</Badge>)}
                </Card>
              )) : <p className="m-0 text-fg-secondary">You haven’t decided anything yet.</p>
            )}
          </section>
          <Dialog open={!!declining} onOpenChange={(open) => { if (!open) setDeclining(null); }} finalFocus={after}
            title={declining ? `Decline ${declining.who}’s ${KIND[declining.kind].toLowerCase()}?` : 'Decline this request?'}
            description={declining ? `${declining.what}. ${declining.who} will read your reason.` : ''}>
            <div className="flex flex-col gap-4">
              <Field label="Why are you declining it?" id="approval-reason" error={reasonError || undefined} required>
                <Textarea value={reason} onChange={(e) => { setReason(e.target.value); setReasonError(''); }} />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button destructive onClick={decline}>Decline</Button>
                <Button variant="outline" onClick={() => setDeclining(null)}>Cancel</Button>
              </div>
            </div>
          </Dialog>
          </>)}
        </Stack>
      <Toaster />
    </Workspace>
  );
}
