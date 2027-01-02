'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { Link } from '../../components/Link/Link';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { Heading } from '../../components/Heading/Heading';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { ErrorSummary, type ErrorSummaryItem } from '../../components/ErrorSummary/ErrorSummary';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { SerupaProvider, useLocale } from '../../internal/provider';
import { FlowLayout } from '../../blocks/FlowLayout/FlowLayout';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';

// The decimals a currency is shown in (none for yen or rupiah), as formatNumber writes it in every engine.
const shownDigits = (currency: string) => (formatNumber(0, 'en-US', { format: 'currency', currency, currencyDisplay: 'code' }).split('.')[1] ?? '').length;

/* Donation: give once or every month, choose an amount that says what it pays for, cover the card fee if you like, and
   see the total before you donate. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: how often and how much are groups of radios named by their question; each amount says what it pays for, as
     its description, so it's read with it; Other amount brings a number field right after it.
   - 3.3.2: the lowest amount is said before you type; covering the fee says how much it adds.
   - 4.1.3, 3.3.4: the total says what you'll give and how often, and the button names it ("Donate $52 a month").
   - 3.3.1, 2.4.3: donating with problems shows a summary at the top that takes focus, each problem a link to its field.
   - 3.3.4, 4.1.3: Donate shows it's busy; a gift that can't be taken says so and keeps everything.
   - 2.4.3: once given, the thank-you's heading takes focus, says what was taken and how to stop a monthly gift.
   Paying is the app's job: onGive gets the gift; reject when it can't be taken. */

export interface Gift { amount: number; fee: number; monthly: boolean; name: string; email: string }

export interface DonationProps {
  /** The money it's in. Default: "USD". */
  currency?: string | undefined;
  /** The amounts to choose from, each with what it pays for. */
  amounts?: { amount: number; buys: string }[] | undefined;
  /** The amount chosen to start with, one of `amounts`. Default: the second. */
  defaultAmount?: number | undefined;
  /** The lowest gift. Default: 2. */
  min?: number | undefined;
  /** The card fee as a share of the gift, and a fixed part. Default: 2.9% and 0.30. */
  fee?: { rate: number; fixed: number } | undefined;
  /** Takes the gift. Reject when it can't be taken. */
  onGive?: ((gift: Gift) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoAmounts = [
  { amount: 10, buys: 'School meals for one child for a week' },
  { amount: 25, buys: 'A year of schoolbooks for one child' },
  { amount: 50, buys: 'One month of teacher training' },
  { amount: 100, buys: 'Desks for a classroom' },
];
const FIELDS = ['amount', 'other', 'name', 'email'] as const;
type Problems = Partial<Record<(typeof FIELDS)[number], string>>;

/** The fee that covers the card's cut of a gift, so the charity gets all of it, rounded up to the cent, or to the
    currency's smallest amount with `digits` (0 for yen, which has no cents). */
export function coverFee(amount: number, fee: { rate: number; fixed: number }, digits = 2) {
  if (amount <= 0) return 0;
  // Rounded to a millionth of a cent before rounding up, so the arithmetic's last bit isn't a cent more (0.3 is 0.30).
  return Math.ceil(Math.round(((amount + fee.fixed) / (1 - fee.rate) - amount) * 10 ** (digits + 6)) / 1e6) / 10 ** digits;
}

/** What's wrong with a gift, by field, in the order of the form, or {} when it can be given. */
export function giftProblems(d: { amount: string; other: number | null; name: string; email: string }, min: number, money: (n: number) => string = String): Problems {
  const out: Problems = {};
  if (!d.amount) out.amount = 'Choose an amount.';
  else if (d.amount === 'other' && (d.other === null || d.other < min)) out.other = `Enter an amount of ${money(min)} or more.`;
  if (!d.name.trim()) out.name = 'Enter your name, for the receipt.';
  if (!d.email.trim()) out.email = 'Enter your email address, for the receipt.';
  else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(d.email.trim())) out.email = 'Enter an email address like name@example.com.';
  return out;
}

/** The donation page: a skip link, a header, then main with the h1, and the form or the thank-you. */
export function Donation({ currency = 'USD', amounts = demoAmounts, defaultAmount = amounts[1]?.amount, min = 2, fee = { rate: 0.029, fixed: 0.3 }, onGive, online }: DonationProps) {
  const locale = useLocale();
  // In the decimals the currency is shown in (none for yen), whole amounts without them.
  const digits = shownDigits(currency);
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, minimumFractionDigits: Number.isInteger(n) ? 0 : digits, maximumFractionDigits: digits });
  const [d, setD] = React.useState({ monthly: 'once', amount: defaultAmount === undefined ? '' : String(defaultAmount), other: null as number | null, cover: false, name: '', email: '' });
  const [problems, setProblems] = React.useState<Problems>({});
  const [tries, setTries] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const [failed, setFailed] = React.useState(false);
  const [given, setGiven] = React.useState<Gift | null>(null);
  const answer = React.useRef<HTMLHeadingElement>(null);
  const edit = (patch: Partial<typeof d>) => { setD((now) => ({ ...now, ...patch })); setFailed(false); };
  const amount = d.amount === 'other' ? d.other ?? 0 : Number(d.amount || 0);
  const added = d.cover ? coverFee(amount, fee, digits) : 0;
  const monthly = d.monthly === 'monthly';
  const every = monthly ? ' a month' : '';
  const errors: ErrorSummaryItem[] = FIELDS.filter((f) => problems[f]).map((f) => ({ field: `donate-${f}`, message: problems[f] }));

  const give = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed(false);
    const found = giftProblems(d, min, money);
    setProblems(found);
    setTries((t) => t + 1);
    if (Object.keys(found).length) return;
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    const gift: Gift = { amount, fee: added, monthly, name: d.name.trim(), email: d.email.trim() };
    void Promise.resolve().then(() => onGive?.(gift)).then(() => setGiven(gift), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  React.useEffect(() => { if (given) answer.current?.focus(); }, [given]);

  return (
    <FlowLayout product="Acme Schools" closeHref="#about">
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">Your choices stay here. Donating needs a connection.</OfflineBanner>
          <PageHeader title="Donate to Acme Schools" description="Your donation funds meals, books and teacher training in rural schools. Donations are tax-deductible." />
          {given ? (
            <section aria-labelledby="donate-thanks" className="flex flex-col items-start gap-3 pt-6">
              <Heading level={2} size="2xl" id="donate-thanks" ref={answer} tabIndex={-1} className="outline-none">Thank you, {given.name}</Heading>
              <p className="m-0">
                Your donation of {money(given.amount + given.fee)}{given.monthly ? ' a month' : ''} went through. We sent your receipt to {given.email}.
              </p>
              {given.monthly ? <p className="m-0">You can change or cancel your monthly donation at any time from the link in the receipt.</p> : null}
              <Link href="#about">See how donations are used</Link>
            </section>
          ) : (
            <SerupaProvider size="lg">
<form onSubmit={give} noValidate aria-label="Your donation" className="flex flex-col gap-8 pt-6">
              <ErrorSummary key={tries} errors={errors} />
              <p className="m-0 text-sm text-fg-secondary">Fields marked * are required.</p>
              <Field label="Frequency">
                <SegmentedControl name="donate-often" fullWidth value={d.monthly} onValueChange={(v) => edit({ monthly: v })}
                  options={[{ value: 'once', label: 'Once' }, { value: 'monthly', label: 'Monthly' }]} />
              </Field>
              <Field label="Amount" group error={problems.amount} required>
                <RadioGroup id="donate-amount" name="donate-amount" variant="card" className="grid grid-cols-1 sm:grid-cols-2" value={d.amount} onValueChange={(v: string) => edit({ amount: v })}>
                  {amounts.map((a) => <Radio key={a.amount} value={String(a.amount)} description={a.buys}><span className="text-xl leading-5 font-semibold tabular-nums">{money(a.amount)}</span>{every}</Radio>)}
                  <Radio value="other" className="sm:col-span-full">Other amount</Radio>
                </RadioGroup>
              </Field>
              {d.amount === 'other' ? (
                <Field label={`Your amount${every}`} id="donate-other" hint={`${money(min)} or more.`} error={problems.other} required>
                  <NumberInput currency={currency} min={0} value={d.other} onValueChange={(n) => edit({ other: n })} className="max-w-48" />
                </Field>
              ) : null}
              <Checkbox checked={d.cover} onCheckedChange={(on) => edit({ cover: on })}
                description={amount ? `Adds ${money(coverFee(amount, fee, digits))}${every}, so 100% of your donation reaches Acme Schools.` : 'So 100% of your donation reaches Acme Schools.'}>
                Cover the card fee
              </Checkbox>
              <div className="flex flex-col gap-4">
              <Field label="Full name" id="donate-name" error={problems.name} required>
                <Input autoComplete="name" value={d.name} onChange={(e) => edit({ name: e.target.value })} />
              </Field>
              <Field label="Email" id="donate-email" hint="We’ll send your receipt here." error={problems.email} required>
                <Input type="email" autoComplete="email" value={d.email} onChange={(e) => edit({ email: e.target.value })} />
              </Field>
              </div>
              <div className="flex flex-col gap-4">
                <div aria-live="polite" id="donate-total" className="flex justify-between gap-4 border-t border-separator pt-6">
                  {amount ? <>
                    <span className="font-semibold">Total{added ? <span className="block text-sm font-normal text-fg-secondary">Includes a {money(added)} card fee</span> : null}</span>{' '}
                    <span className="font-semibold tabular-nums">{money(amount + added)}{every}</span>
                  </> : 'Choose an amount to see your total.'}
                </div>
                {failed ? <Alert tone="danger">Your donation didn’t go through, and nothing was charged. Try again.</Alert> : null}
                <Button type="submit" size="lg" className="w-full" loading={busy}>{amount ? `Donate ${money(amount + added)}${every}` : 'Donate'}</Button>
              </div>
            </form>
</SerupaProvider>
          )}
        </Stack>
    </FlowLayout>
  );
}
