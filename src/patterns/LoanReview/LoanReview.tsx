'use client';
import * as React from 'react';
import { Dashboard, FactCheck, Group, Payments } from '../../material/outlined';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Slider } from '../../components/Slider/Slider';
import { Stack } from '../../components/Stack/Stack';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';
import { useLocale } from '../../internal/provider';
import { LoanIncome } from './LoanIncome';
import { LoanLetter } from './LoanLetter';
import { MOST_OF_INCOME, monthly, nextStep, plural, shareOf, tooMuch, type LoanAnswer, type LoanApplication } from './loanSums';
import { answerTime, money, percent } from './loanWords';

/* Loan application review: one person's application, whether they can afford it, and the answer. For an app to copy.
   What it carries (WCAG 2.2):
   - 1.4.1: each check says Fine, Missing or Problem, and the income bar has its numbers in a list under it.
   - 2.5.7: the amount moves with the keyboard as well as by dragging, and what's left to live on follows it.
   - 3.3.4: an answer waits until it goes out, and can be taken back until then. A no shows the letter first.
   - 2.4.3, 4.1.3: once there's an answer, focus goes to it, and one that can't be saved is taken back and says so.
   Sending is the app's job: onAnswer gets each answer. Reject its promise when saving fails. */

export type { LoanAnswer, LoanApplication } from './loanSums';
export interface LoanReviewProps {
  /** The application. Default: a demo of someone who asks for more than they can afford. */
  application?: LoanApplication | undefined;
  /** The answer given already, if any. */
  defaultAnswer?: LoanAnswer | undefined;
  /** The lender's day, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** When the answer goes out, "yyyy-mm-ddThh:mm". Until then it can be taken back. Default: the demo's. */
  sendsAt?: string | undefined;
  /** An answer was given, or taken back (null). Return its promise: a rejection puts it back and says so. */
  onAnswer?: ((answer: LoanAnswer | null) => unknown) | undefined;
  /** The application is on its way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** It failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads it again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const MARK = { yes: { name: 'check_circle', tone: 'text-success', word: 'Fine' }, no: { name: 'cancel', tone: 'text-danger', word: 'Problem' }, missing: { name: 'help', tone: 'text-warning', word: 'Missing' } } as const;

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Overview', href: '#overview', icon: Dashboard },
  { label: 'Applications', href: '#applications', icon: FactCheck },
  { label: 'Customers', href: '#customers', icon: Group },
  { label: 'Payments', href: '#payments', icon: Payments },
  { label: 'Reports', href: '#reports', icon: 'bar_chart' },
] }];

/** One loan application, and the answer to it. */
export function LoanReview({ application: a = tooMuch, defaultAnswer, today = '2026-03-25', sendsAt = '2026-03-25T18:00', onAnswer, loading = false, loadFailed = false, onRetry, online }: LoanReviewProps) {
  const locale = useLocale(), ids = React.useId();
  const step = nextStep(a), lends = step.kind === 'approve' || step.kind === 'offer';
  const [amount, setAmount] = React.useState(lends ? step.amount : a.amount);
  const [answer, setAnswer] = React.useState<LoanAnswer | null>(defaultAnswer ?? null);
  const [refusing, setRefusing] = React.useState(false);
  const decision = React.useRef<HTMLHeadingElement>(null), afterLetter = React.useRef<HTMLElement | null>(null);
  // Another application starts with its own amount and no answer.
  const [shown, setShown] = React.useState(a);
  if (shown !== a) { setShown(a); setAmount(lends ? step.amount : a.amount); setAnswer(defaultAnswer ?? null); }

  const drawn = React.useRef(true);
  // every render: a press counts once for each time the page is drawn, so a double one sends once.
  React.useEffect(() => { drawn.current = true; });
  const save = (next: LoanAnswer | null) => {
    if (!drawn.current) return;
    drawn.current = false;
    const before = answer;
    setAnswer(next);
    afterLetter.current = decision.current;   // the button that opened the letter is gone
    setRefusing(false);
    requestAnimationFrame(() => requestAnimationFrame(() => decision.current?.focus()));
    void Promise.resolve().then(() => onAnswer?.(next)).catch(() => {
      setAnswer((now) => (now === next ? before : now));
      toast({ id: 'loan-answer', title: 'Your decision wasn’t saved', description: 'Nothing was sent. Try again.', tone: 'danger' });
    });
  };
  const over = shareOf(a, amount) > MOST_OF_INCOME, first = a.person.split(' ')[0];

  return (
    <Workspace current="Applications" product="Acme Loans" nav={PLACES} person={{ name: 'Rina Wulandari', detail: 'Loan officer' }} busy={loading && !loadFailed}>
      <Stack gap={8}>
        <OfflineBanner online={online} placement="inline">You can read the application. Answering it needs a connection.</OfflineBanner>
        {loadFailed || loading ? (
          <>
            <Heading level={1}>Loan application</Heading>
            {loadFailed ? <EmptyLoadFailed title="Couldn’t load the application" onRetry={onRetry} headingLevel={2} /> : <Card><Skeleton shape="text" lines={8} label="Loading the application" /></Card>}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <Heading level={1}>{a.person}</Heading>
                <p className="m-0 text-fg-secondary">{`Requested ${money(a.amount, locale)} over ${plural(a.months, 'month')}, for ${a.purpose}.`}</p>
              </div>
              {answer ? null : <Badge tone={a.answerBy.slice(0, 10) === today ? 'warning' : 'neutral'}>{`Due ${answerTime(a.answerBy, today, locale)}`}</Badge>}
            </div>
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-5">
              <div className="flex min-w-0 flex-col gap-8 lg:col-span-3">
                <section aria-labelledby={`${ids}-checks`} className="flex flex-col gap-4">
                  <Heading level={2} size="lg" id={`${ids}-checks`}>Checks</Heading>
                  <Card padding="none">
                    <ul role="list" className="m-0 list-none divide-y divide-separator p-0">
                      {a.checks.map((c) => {
                        const mark = c.ok ? MARK.yes : c.ok === null ? MARK.missing : MARK.no;
                        return <li key={c.label} className="flex items-start gap-4 p-5"><Icon name={mark.name} size="lg" className={mark.tone} aria-label={mark.word} /><div className="min-w-0"><p className="m-0 font-semibold">{c.label}</p><p className="m-0 text-fg-secondary">{c.found}</p></div></li>;
                      })}
                    </ul>
                  </Card>
                </section>
                <section aria-labelledby={`${ids}-month`} className="flex flex-col gap-4">
                  <Heading level={2} size="lg" id={`${ids}-month`}>{`${first}’s monthly budget`}</Heading>
                  <Card><LoanIncome application={a} amount={answer?.kind === 'yes' ? answer.amount : amount} /></Card>
                </section>
              </div>
              <Card as="section" variant="elevated" aria-labelledby={`${ids}-answer`} className="top-8 flex flex-col gap-5 lg:sticky lg:col-span-2">
                <Heading level={2} size="lg" id={`${ids}-answer`} ref={decision} tabIndex={-1} className="outline-none">
                  {!answer ? 'Decision' : answer.kind === 'yes' ? `Approved for ${money(answer.amount, locale)}` : answer.kind === 'no' ? 'Declined' : `Waiting for a new ${answer.missing}`}
                </Heading>
                {answer ? (
                  <>
                    <p className="m-0 text-fg-secondary">{`${first} will be notified at ${answerTime(sendsAt, today, locale)}. You can undo this until then.`}</p>
                    <Button variant="secondary" className="w-full" onClick={() => save(null)}>Undo</Button>
                  </>
                ) : (
                  <>
                    {lends ? (
                      <div className="flex flex-col gap-3">
                        <p className="m-0"><span className="block text-3xl font-semibold tabular-nums">{money(amount, locale)}</span><span className="text-fg-secondary">{`${money(monthly(amount, a.months), locale)} a month`}</span></p>
                        <Slider aria-label="Loan amount" min={500_000} max={a.amount} step={500_000} value={amount} onValueChange={setAmount} formatValue={(n) => money(n, locale)} />
                        {step.kind === 'offer' ? <p className="m-0 text-sm text-fg-secondary">{`The full ${money(a.amount, locale)} would take ${percent(shareOf(a, a.amount), locale)} of their income. The most within our limit is ${money(step.amount, locale)}.`}</p> : null}
                      </div>
                    ) : <p className="m-0 text-fg-secondary">{step.kind === 'ask' ? `The ${step.missing} is missing. Request it to continue.` : a.checks.some((c) => c.ok === false) ? 'One or more checks failed.' : 'Repayments would be over our limit at any amount.'}</p>}
                    <div className="flex flex-col gap-3">
                      {lends ? <Button size="lg" className="w-full" disabled={over} disabledReason={over ? `More than ${percent(MOST_OF_INCOME, locale)} of their income` : undefined} onClick={() => save({ kind: 'yes', amount })}>{`${amount === a.amount ? 'Approve' : 'Offer'} ${money(amount, locale)}`}</Button>
                        : step.kind === 'ask' ? <Button size="lg" className="w-full" onClick={() => save({ kind: 'ask', missing: step.missing })}>{`Request a new ${step.missing}`}</Button> : null}
                      {step.kind === 'no' || step.kind === 'offer' ? <Button size="lg" variant={step.kind === 'no' ? 'primary' : 'secondary'} className="w-full" aria-haspopup="dialog" onClick={() => { afterLetter.current = null; setRefusing(true); }}>Decline</Button> : null}
                    </div>
                  </>
                )}
              </Card>
            </div>
          </>
        )}
      </Stack>
      <LoanLetter key={a.id} application={a} open={refusing} finalFocus={afterLetter} today={today} sendsAt={sendsAt} onClose={() => setRefusing(false)} onSend={(reasons) => save({ kind: 'no', reasons })} />
      <Toaster />
    </Workspace>
  );
}
