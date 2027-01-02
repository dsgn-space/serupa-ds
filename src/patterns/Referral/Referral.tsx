'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Alert } from '../../components/Alert/Alert';
import { Badge, type BadgeTone } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { CopyButton } from '../../components/CopyButton/CopyButton';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { Textarea } from '../../components/Textarea/Textarea';
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/Table/Table';
import { Toaster, toast } from '../../components/Toast/Toast';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { FormattedDate } from '../../components/FormattedDate/FormattedDate';
import { useLocale } from '../../internal/provider';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { StatsRow } from '../../blocks/StatsRow/StatsRow';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { Heading } from '../../components/Heading/Heading';
import { IconTile } from '../../components/IconTile/IconTile';
import { Stack } from '../../components/Stack/Stack';

/* Referral: invite friends with your own link or by email, and see who joined and what you've earned. For an app to
   copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: the link is a read-only field labelled "Your invite link", with a Copy button that names what it
     copies and says "Copied" when it has (4.1.3).
   - 3.3.2: the email box says how to separate addresses; 3.3.1: a bad one is named next to it, and one already
     invited is said so, before anything is sent.
   - 3.3.4, 4.1.3: Send shows it's busy, and a toast says how many were sent; a send that fails says so next to the
     button and keeps the addresses.
   - 1.3.1, 1.4.1: who you've invited is a table with a caption; where each is ("Invited", "Joined", "Earned you $10")
     is said in words in a badge, not by color alone.
   - The rules are said in a sentence before the link: what each of you gets, and when.
   The invites are the app's: onInvite gets the addresses; reject its promise when they can't be sent. */

export type ReferralState = 'invited' | 'joined' | 'rewarded';

export interface ReferralInvite {
  email: string;
  state: ReferralState;
  /** When they were invited: "2025-03-04". */
  invited: string;
}

export interface ReferralProps {
  /** Your invite link. Default: a demo link. */
  link?: string | undefined;
  /** What each of you gets, in the currency's units. Default: 10. */
  reward?: number | undefined;
  /** ISO 4217 currency. Default: "USD". */
  currency?: string | undefined;
  /** Who you've invited, newest first. Default: demo invites. */
  referrals?: ReferralInvite[] | undefined;
  /** Sends invites. Reject its promise when they can't be sent. */
  onInvite?: ((emails: string[]) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: ReferralInvite[] = [
  { email: 'chen@example.com', state: 'rewarded', invited: '2025-02-11' },
  { email: 'dewi@example.com', state: 'joined', invited: '2025-02-26' },
  { email: 'eko@example.com', state: 'invited', invited: '2025-03-02' },
];
const STATE: Record<ReferralState, { label: string; tone: BadgeTone; icon: string }> = {
  invited: { label: 'Invited', tone: 'neutral', icon: 'schedule' },
  joined: { label: 'Joined', tone: 'info', icon: 'person' },
  rewarded: { label: 'Earned you', tone: 'success', icon: 'check' },
};
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** The addresses in text, split at commas, semicolons, spaces and new lines, lowercased, once each. */
export const addressesIn = (text: string): string[] => [...new Set(text.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];

/** What's wrong with these addresses, in words, or null when they can all be invited. */
export function referralProblem(emails: readonly string[], invited: readonly string[]): string | null {
  if (!emails.length) return 'Enter at least one email address.';
  const bad = emails.filter((e) => !EMAIL.test(e));
  if (bad.length) return `${bad.length === 1 ? 'This isn’t an email address' : 'These aren’t email addresses'}: ${bad.join(', ')}.`;
  const again = emails.filter((e) => invited.includes(e));
  if (again.length) return `Already invited: ${again.join(', ')}.`;
  return null;
}

/** The referral page: a skip link, a header, then main with the h1, the totals, the link, the invite form and the invites. */
export function Referral({ link = 'https://acme.example/r/ana-7k2', reward = 10, currency = 'USD', referrals = demo, onInvite, online }: ReferralProps) {
  const locale = useLocale();
  const [list, setList] = React.useState(referrals);
  const focusing = React.useRef(false);   // the press that focuses the link field
  const [text, setText] = React.useState('');
  const [problem, setProblem] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const [failed, setFailed] = React.useState(false);
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, maximumFractionDigits: 0 });
  const joined = list.filter((r) => r.state !== 'invited').length;
  const earned = list.filter((r) => r.state === 'rewarded').length * reward;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const emails = addressesIn(text);
    const found = referralProblem(emails, list.map((r) => r.email));
    setProblem(found);
    setFailed(false);
    if (found) { document.getElementById('referral-emails')?.focus(); return; }
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    const typed = text;
    void Promise.resolve().then(() => onInvite?.(emails)).then(() => {
      const today = new Date();
      const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      setList((l) => [...emails.map((email) => ({ email, state: 'invited' as const, invited: iso })), ...l]);
      // What was typed while they sent isn't sent yet, so it stays.
      setText((now) => (now === typed ? '' : now));
      toast({ title: emails.length === 1 ? `Invite sent to ${emails[0]!}` : `${formatNumber(emails.length, locale)} invites sent`, tone: 'success' });
    }, () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader bag={2} />
      <Container as="main" size="lg" className="py-8 outline-none" id="main">
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">You can copy your link. Sending invites needs a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Account', href: '#account' }, { label: 'Invite friends' }]} title="Invite friends"
            description={`Give ${money(reward)}, get ${money(reward)}. A friend gets ${money(reward)} off their first order, and you get ${money(reward)} in credit once it ships.`} />
          <div className="flex flex-col gap-8 pt-6">
            <section aria-labelledby="how" className="flex flex-col gap-4">
              <Heading level={2} size="lg" id="how">How it works</Heading>
              <ol role="list" className="m-0 grid list-none gap-4 p-0 sm:grid-cols-3">
                {[
                  { icon: 'send', title: 'Send your link', text: 'To anyone who hasn’t ordered from us.' },
                  { icon: 'redeem', title: `They get ${money(reward)} off`, text: 'Taken off their first order for them.' },
                  { icon: 'account_balance_wallet', title: `You get ${money(reward)}`, text: 'In credit, once their order ships.' },
                ].map((s) => (
                  <li key={s.icon} className="flex items-start gap-3 rounded-lg bg-bg-sunken p-5">
                    <IconTile icon={s.icon} tone="primary" />
                    <div className="min-w-0"><p className="m-0 font-semibold">{s.title}</p><p className="m-0 text-sm text-fg-secondary">{s.text}</p></div>
                  </li>
                ))}
              </ol>
            </section>

            <Card>
              <section aria-labelledby="share" className="flex flex-col gap-4">
                <h2 id="share" className="m-0 text-lg font-semibold">Share your link</h2>
                <div className="flex flex-wrap items-end gap-2">
                  <Field label="Your invite link" id="referral-link" className="min-w-0 flex-1">
                    {/* Safari puts the caret where the click lands on the mouseup after focus, which undid the select-all: that
                        one mouseup is passed over. */}
                    <Input readOnly value={link} onFocus={(e) => e.currentTarget.select()}
                      onMouseDown={(e) => { focusing.current = document.activeElement !== e.currentTarget; }}
                      onMouseUp={(e) => { if (focusing.current) e.preventDefault(); focusing.current = false; }} />
                  </Field>
                  <CopyButton value={link} copiedLabel="Copied" size="md">Copy link</CopyButton>
                </div>
                <form onSubmit={send} noValidate aria-label="Invite by email" className="flex flex-col items-start gap-3">
                  <Field label="Or invite by email" id="referral-emails" hint="Separate addresses with commas or new lines." error={problem ?? undefined} className="w-full">
                    <Textarea rows={3} autoComplete="off" inputMode="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={text} onChange={(e) => { setText(e.target.value); if (problem) setProblem(null); setFailed(false); }} />
                  </Field>
                  {failed ? <Alert tone="danger">Couldn’t send the invites. Try again; the addresses are still here.</Alert> : null}
                  <Button type="submit" startIcon="send" loading={busy}>Send invites</Button>
                </form>
              </section>
            </Card>

            <StatsRow title="So far" stats={[
              { label: 'Invited', value: formatNumber(list.length, locale) },
              { label: 'Joined', value: formatNumber(joined, locale) },
              { label: 'Earned', value: money(earned) },
            ]} />

            <section aria-labelledby="invited" className="flex flex-col gap-4">
              <h2 id="invited" className="m-0 text-lg font-semibold">Who you’ve invited</h2>
              {list.length ? (
                <Table caption="Friends you’ve invited, newest first" hideCaption>
                  <TableHead><TableRow>
                    <TableHeaderCell>Friend</TableHeaderCell>
                    <TableHeaderCell>Invited</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                  </TableRow></TableHead>
                  <TableBody>{list.map((r) => (
                    <TableRow key={r.email}>
                      {/* On a phone an address breaks after its @, not past the screen's edge. */}
                      <TableCell className="wrap-break-word">{r.email.includes('@') ? <>{r.email.slice(0, r.email.indexOf('@') + 1)}<wbr />{r.email.slice(r.email.indexOf('@') + 1)}</> : r.email}</TableCell>
                      <TableCell className="whitespace-nowrap"><FormattedDate value={r.invited} /></TableCell>
                      <TableCell><Badge tone={STATE[r.state].tone} startIcon={STATE[r.state].icon}>{r.state === 'rewarded' ? `${STATE.rewarded.label} ${money(reward)}` : STATE[r.state].label}</Badge></TableCell>
                    </TableRow>
                  ))}</TableBody>
                </Table>
              ) : <p className="m-0 text-fg-secondary">Nobody yet. Friends you invite show here, with where they’ve got to.</p>}
            </section>
          </div>
        </Stack>
      </Container>
      <Toaster />
    </div>
  );
}
