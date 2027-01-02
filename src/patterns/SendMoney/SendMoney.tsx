'use client';
import * as React from 'react';
import { MaskedValue } from '../../components/MaskedValue/MaskedValue';
import { Alert } from '../../components/Alert/Alert';
import { Avatar } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Field } from '../../components/Field/Field';
import { Heading } from '../../components/Heading/Heading';
import { IconTile } from '../../components/IconTile/IconTile';
import { Input } from '../../components/Input/Input';
import { List, ListItem } from '../../components/List/List';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { Stack } from '../../components/Stack/Stack';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { FlowLayout } from '../../blocks/FlowLayout/FlowLayout';
import { CHEN, DEWI, LENA } from './sendMoneyPictures';

// The decimals a currency is shown in (none for yen or rupiah), as formatNumber writes it in every engine.
const shownDigits = (currency: string) => (formatNumber(0, 'en-US', { format: 'currency', currency, currencyDisplay: 'code' }).split('.')[1] ?? '').length;

/* Send money: pick who, enter the amount and see what they get, check it all, then send. One question a step, in the
   frame of a task (FlowLayout). For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: each step has its own h1, and the steps say which are done in words.
   - 2.1.1, 4.1.2: recipients are a list of buttons named by the person and their account; search filters it and says how
     many are left (4.1.3).
   - 3.3.2, 4.1.3: the balance is said beside the amount; what they get, the fee and the total follow as it's typed.
   - 3.3.1: an amount that can't be sent says why on the field, which takes focus.
   - 3.3.4: money moves only after a review that lists who, how much, the fee, what they get and when it arrives; going
     back keeps everything.
   - 2.4.3: each step's h1 takes focus when the step changes.
   - 3.3.4, 4.1.3: Send shows it's busy; a transfer that can't be sent says nothing was sent and stays on the review.
   Moving the money is the app's job: onSend gets the transfer; reject when it can't be sent. */

export interface Recipient { id: string; name: string; bank: string; /** The last four digits of their account. */ last4?: string | undefined; photo?: string | undefined; currency: string; rate: number; arrives: string }
export interface Transfer { to: string; amount: number; fee: number; receives: number; reference: string }

export interface SendMoneyProps {
  /** Your money: its currency and how much you have. Default: USD 1,240.50. */
  account?: { currency: string; balance: number } | undefined;
  /** The people you've sent to before. */
  recipients?: Recipient[] | undefined;
  /** Transfer details to start with, as from “Send again” on an earlier transfer: a recipient’s id and an amount. Default: nothing chosen. */
  defaultTo?: string | undefined;
  /** The amount it starts with. */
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
  { id: 'dewi', photo: DEWI, name: 'Dewi Lestari', bank: 'Bank Mandiri', last4: '4821', currency: 'IDR', rate: 15890, arrives: 'Within an hour' },
  { id: 'chen', photo: CHEN, name: 'Chen Wei', bank: 'Bank of China', last4: '0037', currency: 'CNY', rate: 7.12, arrives: 'In 1 to 2 business days' },
  { id: 'lena', photo: LENA, name: 'Lena Vogel', bank: 'Sparkasse', last4: '3104', currency: 'EUR', rate: 0.92, arrives: 'Tomorrow' },
];
const BankName = ({ of }: { of: Recipient }) => <>{of.bank}{of.last4 ? <> <MaskedValue label="account" value={`••••${of.last4}`} /></> : null}</>;

/** The fee, what leaves your account and what arrives, for an amount at a rate: each rounded to the cent, or to the
    decimals each currency has (`digits`: 0 for yen or rupiah, which aren't paid in cents). */
export function transferQuote(amount: number, rate: number, fee: { rate: number; min: number }, digits = { from: 2, to: 2 }) {
  const from = 10 ** digits.from, to = 10 ** digits.to;
  const f = amount > 0 ? Math.max(fee.min, Math.round(amount * fee.rate * from) / from) : 0;
  return { fee: f, total: Math.round((amount + f) * from) / from, receives: Math.round(amount * rate * to) / to };
}

/** What's wrong with an amount, or undefined when it can go to review. */
export function amountProblem(amount: number | null, total: number, balance: number, money: (n: number) => string = String): string | undefined {
  if (!amount || amount <= 0) return 'Enter an amount.';
  return total > balance ? `The total with fees is more than your ${money(balance)} balance.` : undefined;
}

const STEPS = ['Recipient', 'Amount', 'Review'];
type Step = 0 | 1 | 2 | 3;

/** The send money flow: recipient, amount, review, and the answer once it's sent. */
export function SendMoney({ defaultTo = '', defaultAmount, account = { currency: 'USD', balance: 1240.5 }, recipients = demoRecipients, fee = { rate: 0.005, min: 1 }, onSend, online }: SendMoneyProps) {
  const locale = useLocale();
  // Pinned to the decimals each currency is shown in, the same in every engine (rupiah has none).
  const money = (n: number, currency = account.currency) => formatNumber(n, locale, { format: 'currency', currency });
  const [to, setTo] = React.useState(defaultTo);
  const [amount, setAmount] = React.useState<number | null>(defaultAmount ?? null);
  const [reference, setReference] = React.useState('');
  const [query, setQuery] = React.useState('');
  const [step, setStep] = React.useState<Step>(recipients.some((r) => r.id === defaultTo) ? 1 : 0);
  const [problem, setProblem] = React.useState<string>();
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const moved = React.useRef(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const who = recipients.find((r) => r.id === to);
  // Who it went to and what they get, as they were when it was sent: a recipients list that changes later doesn't
  // rewrite the receipt.
  const [done, setDone] = React.useState<{ who: Recipient; receives: number; total: number } | null>(null);
  // A recipient who leaves the list before their transfer is sent takes it back to the choice, rather than to a
  // receipt for money that never moved.
  const view = step < 3 && step > 0 && !who ? 0 : step;
  const q = transferQuote(amount ?? 0, who?.rate ?? 1, fee, { from: shownDigits(account.currency), to: shownDigits(who?.currency ?? account.currency) });
  const go = (next: Step) => { moved.current = true; setFailed(false); setStep(next); };
  const found = recipients.filter((r) => `${r.name} ${r.bank} ${r.last4 ?? ''}`.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)));

  const review = (e: React.FormEvent) => {
    e.preventDefault();
    const wrong = amountProblem(amount, q.total, account.balance, money);
    setProblem(wrong);
    if (wrong) document.getElementById('send-amount')?.focus(); else go(2);
  };
  // Returned to the Button, which takes no second press until it settles: one transfer, however fast the presses.
  const send = () => {
    if (!who) return undefined;
    setFailed(false);
    setBusy(true);
    const { receives, total } = q;
    return Promise.resolve().then(() => onSend?.({ to, amount: amount!, fee: q.fee, receives, reference: reference.trim() }))
      .then(() => { setDone({ who, receives, total }); go(3); }, () => setFailed(true)).finally(() => setBusy(false));
  };
  const again = () => { setAmount(null); setReference(''); setTo(''); setQuery(''); setProblem(undefined); go(0); };
  React.useEffect(() => { if (moved.current) heading.current?.focus(); }, [view]);

  const title = (words: React.ReactNode) => <Heading level={1} size="3xl" ref={heading} tabIndex={-1} className="text-balance outline-none">{words}</Heading>;
  const costs = who && amount ? (
    <>
      <DescriptionItem term={`${who.name} gets`} emphasis>{money(q.receives, who.currency)}</DescriptionItem>
      <DescriptionItem term="Exchange rate">1 {account.currency} = {formatNumber(who.rate, locale)} {who.currency}</DescriptionItem>
      <DescriptionItem term="Fee">{money(q.fee)}</DescriptionItem>
      <DescriptionItem term="Arrives">{who.arrives}</DescriptionItem>
    </>
  ) : null;
  return (
    <FlowLayout product="Acme Bank" steps={STEPS} current={view} stepsLabel="Transfer steps" closeHref="#accounts"
      onStepClick={view === 3 || busy ? undefined : (i) => go(i as Step)}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">You can prepare a transfer now and send it once you’re back online.</OfflineBanner>
          {view === 0 ? (
            <>
              {title('Recipient')}
              <SearchInput aria-label="Search recipients" placeholder="Name or bank" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} />
              <p role="status" className="sr-only">{query.trim() ? `${formatNumber(found.length, locale)} ${found.length === 1 ? 'recipient' : 'recipients'}` : ''}</p>
              {found.length ? (
                <List aria-label="Recipients" divided="inset">
                  {found.map((r) => (
                    <ListItem key={r.id} leading={<Avatar size="lg" name={r.name} src={r.photo} alt="" />} title={r.name} description={<BankName of={r} />}
                      trailing={<span className="text-sm text-fg-secondary">{r.currency}</span>} onClick={() => { setTo(r.id); go(1); }} />
                  ))}
                </List>
              ) : <EmptyState icon="search" headingLevel={2} title="No recipients found" description="Try a different name or bank." />}
            </>
          ) : view === 1 && who ? (
            <form onSubmit={review} noValidate className="flex flex-col gap-6">
              {title('Amount')}
              <Field label="You send" id="send-amount" hint={`${money(account.balance)} available`} error={problem} required>
                <NumberInput variant="display" currency={account.currency} min={0} value={amount} placeholder={money(0)}
                  onValueChange={(v) => { setAmount(v); setProblem(undefined); }} />
              </Field>
              {costs ? (
                <DescriptionList layout="split" className="text-sm">
                  {costs}
                  <DescriptionItem term="Total" emphasis>{money(q.total)}</DescriptionItem>
                </DescriptionList>
              ) : null}
              <p className="sr-only" id="send-quote" aria-live="polite">
                {amount ? `${who.name} gets ${money(q.receives, who.currency)}. Fee ${money(q.fee)}. Total ${money(q.total)}.` : ''}
              </p>
              <Field label="Reference" id="send-reference" hint={`${who.name} will see this.`} optional>
                <Input maxLength={35} value={reference} onChange={(e) => setReference(e.target.value)} />
              </Field>
              <Button type="submit" size="lg" className="w-full">Continue</Button>
            </form>
          ) : view === 2 && who ? (
            <>
              {title('Review')}
              <List aria-label="Recipient" divided={false}>
                <ListItem className="px-0" leading={<Avatar size="lg" name={who.name} src={who.photo} alt="" />} title={who.name} description={<BankName of={who} />}
                  trailing={<Button size="sm" variant="secondary" aria-label="Change recipient" disabled={busy} disabledReason="Your transfer is being sent" onClick={() => go(0)}>Change</Button>} />
              </List>
              <DescriptionList layout="split" className="border-t border-separator pt-6 text-sm">
                <DescriptionItem term="You send">{money(amount!)}</DescriptionItem>
                {costs}
                {reference.trim() ? <DescriptionItem term="Reference">{reference.trim()}</DescriptionItem> : null}
                <DescriptionItem term="Total" emphasis>{money(q.total)}</DescriptionItem>
              </DescriptionList>
              {failed ? <Alert tone="danger" title="Transfer failed">No money was sent. Please try again.</Alert> : null}
              <div className="flex flex-col gap-3">
                <Button size="lg" className="w-full" onClick={send} loading={busy}>Send {money(q.total)}</Button>
                <Button size="lg" className="w-full" variant="ghost" onClick={() => go(1)} disabled={busy} disabledReason="Your transfer is being sent">Edit amount</Button>
              </div>
              <p className="m-0 text-center text-sm text-fg-secondary">Transfers can’t be canceled once sent.</p>
            </>
          ) : done ? (
            <div className="flex flex-col items-center gap-6 py-8 text-center">
              <IconTile icon="check" tone="success" size="xl" shape="circle" />
              <div className="flex flex-col gap-2">
                {title('Transfer sent')}
                <p className="m-0 text-fg-secondary"><span className="font-semibold text-fg">{money(done.receives, done.who.currency)}</span> to {done.who.name}. Arrives {done.who.arrives.replace(/^./, (c) => c.toLocaleLowerCase(locale))}.</p>
              </div>
              <div className="flex w-full flex-col gap-3">
                <Button size="lg" className="w-full" href="#accounts">Done</Button>
                <Button size="lg" className="w-full" variant="ghost" onClick={again}>Make another transfer</Button>
              </div>
            </div>
          ) : null}
        </Stack>
    </FlowLayout>
  );
}
