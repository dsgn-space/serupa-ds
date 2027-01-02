'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { Link } from '../../components/Link/Link';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { ErrorSummary, type ErrorSummaryItem } from '../../components/ErrorSummary/ErrorSummary';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Avatar } from '../../components/Avatar/Avatar';
import { IconTile } from '../../components/IconTile/IconTile';
import { Icon } from '../../components/Icon/Icon';
import { Stack } from '../../components/Stack/Stack';
import { CHEN, DEWI, LENA } from './sendMoneyPictures';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';

// The decimals a currency is shown in (none for yen or rupiah), as formatNumber writes it in every engine.
const shownDigits = (currency: string) => (formatNumber(0, 'en-US', { format: 'currency', currency, currencyDisplay: 'code' }).split('.')[1] ?? '').length;

/* Send money: choose who, say how much, see what they'll get, check it all on a review step, then send. For an app to
   copy. What it carries (WCAG 2.2):
   - 1.3.1: who it's to is a group of radios named by the question, each with their bank as its description.
   - 3.3.2, 4.1.3: your balance is said before you type; what they'll get, the fee and the rate follow the amount.
   - 3.3.1, 2.4.3: continuing with problems shows a summary at the top that takes focus, each problem a link.
   - 3.3.4: money moves only after a review step that lists who, how much, the fee, what they get and when it
     arrives; Change goes back with everything kept.
   - 2.4.3: each step's heading takes focus: the review, back to the form on Change, and the answer once sent.
   - 3.3.4, 4.1.3: Send shows it's busy; a transfer that can't be sent says nothing moved and stays on the review.
   Moving the money is the app's job: onSend gets the transfer; reject when it can't be sent. */

export interface Recipient { id: string; name: string; bank: string; photo?: string | undefined; currency: string; rate: number; arrives: string }
export interface Transfer { to: string; amount: number; fee: number; receives: number; reference: string }

export interface SendMoneyProps {
  /** Your money: its currency and how much you have. Default: USD 1,240.50. */
  account?: { currency: string; balance: number } | undefined;
  /** The people you've sent to before. */
  recipients?: Recipient[] | undefined;
  /** Who and how much to start with, as from “Send again” on an earlier transfer: a recipient’s id and an amount. Default: nothing chosen. */
  defaultTo?: string | undefined;
  defaultAmount?: number | undefined;
  /** The fee: a share of the amount and a smallest fee. Default: 0.5% and 1. */
  fee?: { rate: number; min: number } | undefined;
  /** Sends the money. Reject when it can't be sent. */
  onSend?: ((transfer: Transfer) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoRecipients: Recipient[] = [
  { id: 'dewi', photo: DEWI, name: 'Dewi Lestari', bank: 'Bank Mandiri, account ending 4821', currency: 'IDR', rate: 15890, arrives: 'Today, within an hour' },
  { id: 'chen', photo: CHEN, name: 'Chen Wei', bank: 'Bank of China, account ending 0037', currency: 'CNY', rate: 7.12, arrives: 'In 1 to 2 working days' },
  { id: 'lena', photo: LENA, name: 'Lena Vogel', bank: 'Sparkasse, IBAN ending 3104', currency: 'EUR', rate: 0.92, arrives: 'Tomorrow' },
];
const FIELDS = ['to', 'amount'] as const;
type Problems = Partial<Record<(typeof FIELDS)[number], string>>;

/** The fee, what leaves your account and what arrives, for an amount at a rate: each rounded to the cent, or to the
    decimals each currency has (`digits`: 0 for yen or rupiah, which aren't paid in cents). */
export function transferQuote(amount: number, rate: number, fee: { rate: number; min: number }, digits = { from: 2, to: 2 }) {
  const from = 10 ** digits.from, to = 10 ** digits.to;
  const f = amount > 0 ? Math.max(fee.min, Math.round(amount * fee.rate * from) / from) : 0;
  return { fee: f, total: Math.round((amount + f) * from) / from, receives: Math.round(amount * rate * to) / to };
}

/** What's wrong with a transfer, by field, or {} when it can go to review. */
export function transferProblems(to: string, amount: number | null, total: number, balance: number, money: (n: number) => string = String): Problems {
  const out: Problems = {};
  if (!to) out.to = 'Choose who to send it to.';
  if (!amount || amount <= 0) out.amount = 'Enter how much to send.';
  else if (total > balance) out.amount = `Enter a smaller amount: with the fee, it’s more than your ${money(balance)}.`;
  return out;
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Home', href: '#home', icon: 'home' },
  { label: 'Accounts', href: '#accounts', icon: 'account_balance' },
  { label: 'Payments', href: '#payments', icon: 'swap_horiz' },
  { label: 'Cards', href: '#cards', icon: 'credit_card' },
  { label: 'Savings', href: '#savings', icon: 'savings' },
] }, { title: 'You', links: [{ label: 'Messages', href: '#messages', icon: 'mail' }, { label: 'Settings', href: '#settings', icon: 'settings' }] }];

/** The send money page: the app’s frame, then main with the h1, and the form, the review or the answer. */
export function SendMoney({ defaultTo = '', defaultAmount, account = { currency: 'USD', balance: 1240.5 }, recipients = demoRecipients, fee = { rate: 0.005, min: 1 }, onSend, online }: SendMoneyProps) {
  const locale = useLocale();
  // Pinned to the decimals each currency is shown in, the same in every engine (rupiah has none).
  const money = (n: number, currency = account.currency) => formatNumber(n, locale, { format: 'currency', currency });
  const [to, setTo] = React.useState(defaultTo);
  const [amount, setAmount] = React.useState<number | null>(defaultAmount ?? null);
  const [reference, setReference] = React.useState('');
  const [step, setStep] = React.useState<'form' | 'review' | 'sent'>('form');
  const [problems, setProblems] = React.useState<Problems>({});
  const [tries, setTries] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const moved = React.useRef(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const who = recipients.find((r) => r.id === to);
  // Who it went to and what they get, as they were when it was sent: a recipients list that changes later doesn't
  // rewrite the receipt.
  const [done, setDone] = React.useState<{ who: Recipient; receives: number } | null>(null);
  // A recipient who leaves the list while their transfer is on review takes it back to the form, where the
  // choice is asked again, rather than to a receipt for money that never moved.
  const view = step === 'review' && !who ? 'form' : step;
  const q = transferQuote(amount ?? 0, who?.rate ?? 1, fee, { from: shownDigits(account.currency), to: shownDigits(who?.currency ?? account.currency) });
  const errors: ErrorSummaryItem[] = FIELDS.filter((f) => problems[f]).map((f) => ({ field: `send-${f}`, message: problems[f] }));
  const go = (next: typeof step) => { moved.current = true; setStep(next); };

  const review = (e: React.FormEvent) => {
    e.preventDefault();
    const found = transferProblems(to, amount, q.total, account.balance, money);
    setProblems(found);
    setTries((t) => t + 1);
    if (!Object.keys(found).length) go('review');
  };
  // Returned to the Button, which takes no second press until it settles: one transfer, however fast the presses.
  const send = () => {
    if (!who) return undefined;
    setFailed(false);
    setBusy(true);
    const receives = q.receives;
    return Promise.resolve().then(() => onSend?.({ to, amount: amount!, fee: q.fee, receives, reference: reference.trim() }))
      .then(() => { setDone({ who, receives }); go('sent'); }, () => setFailed(true)).finally(() => setBusy(false));
  };
  React.useEffect(() => { if (moved.current) heading.current?.focus(); }, [view]);
  const h2 = 'm-0 text-lg font-semibold outline-none';

  return (
    <Workspace current="Payments" product="Acme Bank" nav={PLACES}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">Your transfer stays here. Sending it needs a connection, and the fee is checked again first.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Accounts', href: '#accounts' }, { label: 'Send money' }]} title="Send money"
            description={`You have ${money(account.balance)} in your account.`} />
          <div className="pt-6">
            {view === 'form' ? (
              <form onSubmit={review} noValidate aria-labelledby="send-form" className="grid items-start gap-8 lg:grid-cols-5">
                <div className="flex min-w-0 flex-col gap-5 lg:col-span-3">
                <h2 id="send-form" ref={heading} tabIndex={-1} className={h2}>Who and how much</h2>
                <ErrorSummary key={tries} errors={errors} />
                <p className="m-0 text-fg-secondary">Fields marked * are required.</p>
                <Field label="Send to" group error={problems.to} required>
                  <RadioGroup id="send-to" name="send-to" variant="card" value={to} onValueChange={(v: string) => { setTo(v); setFailed(false); }}>
                    {recipients.map((r) => <Radio key={r.id} value={r.id} description={r.bank}><span className="flex items-center gap-2"><Avatar size="xs" name={r.name} src={r.photo} alt="" />{r.name}</span></Radio>)}
                  </RadioGroup>
                </Field>
                <Field label={`Amount in ${account.currency}`} id="send-amount" hint={`Up to ${money(account.balance)}, with the fee.`} error={problems.amount} required>
                  <NumberInput currency={account.currency} min={0} value={amount} onValueChange={setAmount} className="max-w-56" />
                </Field>
                <Field label="Reference" id="send-reference" hint="They see this on their statement." optional>
                  <Input maxLength={35} value={reference} onChange={(e) => setReference(e.target.value)} />
                </Field>
                </div>
                <Card className="lg:col-span-2">
                  <div className="flex items-center gap-3">
                    {who ? <Avatar size="lg" name={who.name} src={who.photo} alt="" /> : <IconTile icon="currency_exchange" tone="primary" />}
                    <p className="m-0 min-w-0">
                      <span className="block text-sm text-fg-secondary">{who ? `${who.name} gets` : 'They get'}</span>
                      <span className="text-2xl font-semibold tabular-nums wrap-anywhere">{who && amount ? money(q.receives, who.currency) : '–'}</span>
                    </p>
                  </div>
                  {who && amount ? (
                    <DescriptionList layout="split">
                      <DescriptionItem term="You send">{money(amount)}</DescriptionItem>
                      <DescriptionItem term="Fee">{money(q.fee)}</DescriptionItem>
                      <DescriptionItem term="Rate">1 {account.currency} = {formatNumber(who.rate, locale)} {who.currency}</DescriptionItem>
                      <DescriptionItem term="Leaves your account" emphasis>{money(q.total)}</DescriptionItem>
                    </DescriptionList>
                  ) : null}
                  <p className={who && amount ? 'sr-only' : 'm-0 text-fg-secondary'} id="send-quote" aria-live="polite">
                    {who && amount ? <>{who.name} gets <strong>{money(q.receives, who.currency)}</strong>. Fee {money(q.fee)}; {money(q.total)} leaves your account. 1 {account.currency} = {formatNumber(who.rate, locale)} {who.currency}.</>
                      : 'Choose who and how much to see what they get.'}
                  </p>
                  {who ? <p className="m-0 flex items-center gap-2 text-sm text-fg-secondary"><Icon name="schedule" size="sm" />{who.arrives}</p> : null}
                  <Button type="submit" endIcon="arrow_forward" className="w-full">Review</Button>
                </Card>
              </form>
            ) : view === 'review' && who ? (
              <section aria-labelledby="send-review" className="flex max-w-prose flex-col items-start gap-4">
                <h2 id="send-review" ref={heading} tabIndex={-1} className={h2}>Check and send</h2>
                <p className="m-0">Nothing has moved yet. Once you send, it can’t be stopped.</p>
                <DescriptionList layout="split" className="w-full max-w-md">
                  <DescriptionItem term="To">{who.name}<span className="block text-sm text-fg-secondary">{who.bank}</span></DescriptionItem>
                  <DescriptionItem term="You send">{money(amount!)}</DescriptionItem>
                  <DescriptionItem term="Fee">{money(q.fee)}</DescriptionItem>
                  <DescriptionItem term="Leaves your account">{money(q.total)}</DescriptionItem>
                  <DescriptionItem term="They get">{money(q.receives, who.currency)}</DescriptionItem>
                  <DescriptionItem term="Arrives">{who.arrives}</DescriptionItem>
                  {reference.trim() ? <DescriptionItem term="Reference">{reference.trim()}</DescriptionItem> : null}
                </DescriptionList>
                {failed ? <Alert tone="danger">Couldn’t send it, and nothing has moved. Try again in a moment.</Alert> : null}
                <div className="flex flex-wrap gap-3">
                  <Button startIcon="send" onClick={send} loading={busy}>Send {money(q.total)}</Button>
                  <Button variant="secondary" onClick={() => { setFailed(false); go('form'); }} disabled={busy} disabledReason="Your money is being sent">Change</Button>
                </div>
              </section>
            ) : done ? (
              <section aria-labelledby="send-done" className="flex flex-col items-start gap-3">
                <IconTile icon="check_circle" tone="success" size="lg" />
                <h2 id="send-done" ref={heading} tabIndex={-1} className="m-0 text-2xl font-semibold outline-none">Sent to {done.who.name}</h2>
                <p className="m-0">{money(done.receives, done.who.currency)} arrives {done.who.arrives.toLowerCase()}. We’ve emailed you a receipt.</p>
                <div className="flex flex-wrap gap-3">
                  <Link href="#accounts">Back to accounts</Link>
                  <Link href="#send" onClick={(e) => { e.preventDefault(); setAmount(null); setReference(''); setTo(''); setProblems({}); go('form'); }}>Send more money</Link>
                </div>
              </section>
            ) : null}
          </div>
        </Stack>
    </Workspace>
  );
}
