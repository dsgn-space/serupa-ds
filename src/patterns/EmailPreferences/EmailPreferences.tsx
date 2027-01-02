'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Alert } from '../../components/Alert/Alert';
import { Card } from '../../components/Card/Card';
import { Switch } from '../../components/Switch/Switch';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { IconTile } from '../../components/IconTile/IconTile';
import { Stack } from '../../components/Stack/Stack';

/* Email preferences: the page an email's "Manage emails" or "Unsubscribe" link opens, with no sign-in. Which emails
   come, each one a switch that says what it is and how often, and one button to stop them all. For an app to copy.
   What it carries (WCAG 2.2):
   - 1.3.1, 3.3.2: the address it's about is said first; each kind of email is a switch named by what it is, with how
     often it comes as its description.
   - Ethical design: stopping every email is one button, beside Save, and asks no "Are you sure?"; it
     takes effect at once and the answer says how to undo it.
   - 4.1.3, 3.3.4: Save shows it's busy and says what changed once saved; one that fails says so next to the button
     and keeps the switches as set.
   - 2.4.3: after "Stop all emails", the answer's heading takes focus, with "Turn them back on".
   - The emails that can't be turned off (receipts, security) are named in a sentence, not as switches that can't be
     switched.
   Saving is the app's job: onSave gets every topic's choice; reject when it can't be saved. */

export interface EmailTopic {
  id: string;
  label: string;
  /** How often it comes, and what's in it: "Weekly: what's new in the shop". */
  about: string;
  on: boolean;
  /** An icon for what it’s about. */
  icon?: string | undefined;
}

export interface EmailPreferencesProps {
  /** The address the link was sent to. Default: a demo address. */
  email?: string | undefined;
  /** The kinds of email. Default: demo topics. */
  topics?: EmailTopic[] | undefined;
  /** Saves the choices, by topic id. Reject when they can't be saved. */
  onSave?: ((choices: Record<string, boolean>) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: EmailTopic[] = [
  { id: 'news', label: 'News and offers', about: 'Weekly: what’s new in the shop, and sales before anyone else.', icon: 'campaign', on: true },
  { id: 'back', label: 'Back in stock', about: 'When something you saved can be bought again.', icon: 'inventory_2', on: true },
  { id: 'tips', label: 'Tips for what you bought', about: 'Now and then: how to look after it, and what goes with it.', icon: 'lightbulb', on: false },
  { id: 'survey', label: 'Surveys', about: 'A few times a year: tell us how we’re doing.', icon: 'rate_review', on: true },
];

/** What changed between two sets of choices, as the names turned on and off. */
export function emailChanges(topics: readonly EmailTopic[], before: Record<string, boolean>, after: Record<string, boolean>): { on: string[]; off: string[] } {
  return {
    on: topics.filter((t) => !before[t.id] && after[t.id]).map((t) => t.label),
    off: topics.filter((t) => before[t.id] && !after[t.id]).map((t) => t.label),
  };
}

/** Changes in words: "Turned on Surveys. Turned off News and offers.", or "Nothing changed." */
export function changeWords(c: { on: string[]; off: string[] }): string {
  const parts = [c.on.length ? `Turned on ${c.on.join(', ')}.` : '', c.off.length ? `Turned off ${c.off.join(', ')}.` : ''].filter(Boolean);
  return parts.length ? parts.join(' ') : 'Nothing changed.';
}

const choicesOf = (topics: readonly EmailTopic[]) => Object.fromEntries(topics.map((t) => [t.id, t.on]));

/** The email preferences page: a skip link, a header, then main with the h1, the address, the switches, Save and Stop all. */
export function EmailPreferences({ email = 'ana@example.com', topics = demo, onSave, online }: EmailPreferencesProps) {
  const [saved, setSaved] = React.useState<Record<string, boolean>>(() => choicesOf(topics));
  const [choices, setChoices] = React.useState<Record<string, boolean>>(() => choicesOf(topics));
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [stopped, setStopped] = React.useState<Record<string, boolean> | null>(null);
  const [said, setSaid] = React.useState('');
  const answer = React.useRef<HTMLHeadingElement>(null);
  const focusFirst = React.useRef(false);
  const page = React.useRef<HTMLElement>(null);

  // One save at a time: a second press (of Save, Unsubscribe from all or Turn back on) before the first answers saves nothing.
  const inFlight = React.useRef(false);
  const save = (next: Record<string, boolean>, done: () => void) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setFailed(false); setBusy(true);
    void Promise.resolve().then(() => onSave?.(next)).then(done, () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = { ...choices };
    if (!inFlight.current) setSaid('');
    save(next, () => {
      const words = changeWords(emailChanges(topics, saved, next));
      setSaved(next); setSaid(words);
    });
  };
  const stopAll = () => {
    const none = Object.fromEntries(topics.map((t) => [t.id, false]));
    save(none, () => { setStopped(saved); setSaved(none); setChoices(none); });
  };
  const turnBack = () => {
    const back = stopped!;
    save(back, () => { focusFirst.current = true; setSaved(back); setChoices(back); setStopped(null); setSaid(''); });
  };
  React.useEffect(() => {
    if (stopped) answer.current?.focus();
    else if (focusFirst.current) { focusFirst.current = false; page.current?.querySelector<HTMLInputElement>('[role="switch"]')?.focus(); }
  }, [stopped]);

  return (
    <div className="min-h-screen bg-bg-sunken text-fg">
      <SkipLink />
      <SiteHeader bag={2} />
      <Container as="main" size="prose" className="py-8 outline-none" ref={page} id="main">
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">Your choices stay here. Saving them needs a connection.</OfflineBanner>
          <PageHeader title="Emails from Acme" description={`Choose what comes to ${email}. Changes take effect within a day.`} />
          <Card padding="lg" className="mt-6">
            {stopped ? (
              <section aria-labelledby="stopped" className="flex flex-col items-start gap-3">
                <h2 id="stopped" ref={answer} tabIndex={-1} className="m-0 text-2xl font-semibold outline-none">You won’t get these emails any more</h2>
                <p className="m-0">We’ll still send receipts, delivery updates and security alerts, as they’re about orders and your account.</p>
                {failed ? <Alert tone="danger">Couldn’t turn them back on. Try again.</Alert> : null}
                <Button variant="secondary" loading={busy} onClick={turnBack}>Turn them back on</Button>
              </section>
            ) : (
              <form onSubmit={submit} aria-labelledby="choose" className="flex flex-col gap-4">
                <h2 id="choose" className="m-0 text-lg font-semibold">What we send</h2>
                <div className="flex flex-col divide-y divide-separator">
                  {topics.map((t) => (
                    <div key={t.id} className="flex items-start gap-4 py-4">
                    <IconTile icon={t.icon ?? 'mail'} tone={choices[t.id] ? 'primary' : 'neutral'} />
                    <Switch checked={!!choices[t.id]} description={t.about}
                      onCheckedChange={(on) => { setChoices((c) => ({ ...c, [t.id]: on })); setSaid(''); setFailed(false); }}>
                      {t.label}
                    </Switch>
                    </div>
                  ))}
                </div>
                <p className="m-0 text-sm text-fg-secondary">Receipts, delivery updates and security alerts always come, as they’re about your orders and your account.</p>
                {failed ? <Alert tone="danger">Couldn’t save your choices. Try again; they’re still set as you left them.</Alert> : null}
                <div className="flex flex-wrap gap-x-2 gap-y-3">
                  <Button type="submit" startIcon="check" loading={busy}>Save choices</Button>
                  <Button variant="secondary" startIcon="notifications_off" disabled={busy} disabledReason="Your choices are being saved" onClick={stopAll}>Stop all emails</Button>
                  <p id="email-saved" role="status" className="m-0 self-center">{said ? `Saved. ${said}` : ''}</p>
                </div>
              </form>
            )}
          </Card>
        </Stack>
      </Container>
    </div>
  );
}
