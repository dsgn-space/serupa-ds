'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Dialog } from '../../components/Dialog/Dialog';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { Textarea } from '../../components/Textarea/Textarea';
import { Card } from '../../components/Card/Card';
import { Alert } from '../../components/Alert/Alert';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { IconTile } from '../../components/IconTile/IconTile';
import { Progress } from '../../components/Progress/Progress';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';

/* Session time-out warning: warns well before a session ends, lets one action keep it, and loses nothing
   typed if it ends anyway. For an app to copy. What it carries (WCAG 2.2):
   - 2.2.1: typing or clicking on the page counts as activity and keeps the session (at most once every
     `activityEvery` seconds, through `onExtend`), so nobody writing a long message is interrupted mid-sentence.
   - 2.2.1: with nothing happening, a Dialog opens `warnBefore` seconds before the end (two minutes by default, well over the 20 seconds
     2.2.1 asks for). "Stay signed in", focused first, is the one action that extends it; Escape extends it too,
     since pressing anything means someone is there.
   - 4.1.3: the time left is said when the warning opens, then only at each whole minute and at 30 seconds, never
     every second. The countdown on screen updates every second, outside any live region.
   - 2.2.6, 3.3.7: what's typed is kept as it's typed (here in sessionStorage under `saveKey`), so if the session
     ends, signing in again in the same tab brings it all back, and the page says so before and after. Signing out on
     purpose or sending the message clears it, so the next person on the computer doesn't find it. Closing the tab
     doesn't: a browser that reopens a closed tab brings its sessionStorage back, so sign out on a shared computer.
     Only the subject and the message are kept: never a password, card number or ID number.
   - 2.4.3: when the warning closes, focus goes back to where it was; when the session ends, to the "Signed out"
     heading.
   Keeping the session on the server (a request from `onExtend`), and signing in again, is the app's job. */

export interface SessionTimeoutProps {
  /** How long the session lasts with nothing done, in seconds. Default: 1200 (20 minutes). */
  duration?: number | undefined;
  /** How long before the end the warning opens, in seconds. Default: 120. */
  warnBefore?: number | undefined;
  /** Refresh the session on the server: "Stay signed in" was pressed, or the person typed or clicked (at most once every
      `activityEvery` seconds). A rejected promise lets the session run out. */
  onExtend?: (() => void | Promise<unknown>) | undefined;
  /** The session ended: sign out on the server. */
  onExpire?: (() => void) | undefined;
  /** Typing or clicking keeps the session, at most once every this many seconds. Default: 60. */
  activityEvery?: number | undefined;
  /** Keeps what's typed in sessionStorage under this key, so it survives a time-out or a reload in the same tab.
      Signing out or sending the message clears it; a closed tab that the browser reopens brings it back. */
  saveKey?: string | undefined;
  /** Send the message. Once it resolves, the kept draft is cleared (unless more was typed while it sent); a rejected promise keeps it. */
  onSend?: ((draft: { subject: string; message: string }) => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

interface Draft { subject: string; message: string }
const TICK = 1000;
const REMAINING = 'Time left';

/** Words for a time left: "2 minutes", "1 minute 30 seconds", "45 seconds". */
export function timeLeft(seconds: number, locale = 'en-US'): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const unit = (n: number, one: string) => `${formatNumber(n, locale)} ${one}${n === 1 ? '' : 's'}`;
  return [m ? unit(m, 'minute') : '', s || !m ? unit(s, 'second') : ''].filter(Boolean).join(' ');
}
/** Whether the time left is worth saying: each whole minute, and 30 seconds. */
const worthSaying = (seconds: number) => seconds > 0 && (seconds % 60 === 0 || seconds === 30);

// Drafts go in sessionStorage, not localStorage: they last for the tab, not for every later visit from the computer.
// Only the two fields below are written, so a field added to the form isn't kept until it's named here; never name a
// password, card number or ID number.
const keep = (d: Partial<Draft>): Draft => ({ subject: String(d.subject ?? ''), message: String(d.message ?? '') });
function load(key: string | undefined): Draft | null {
  if (!key) return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? keep(JSON.parse(raw) as Partial<Draft>) : null;
  } catch { return null; }
}
function forget(key: string | undefined) {
  if (!key) return;
  try { window.sessionStorage.removeItem(key); } catch { /* blocked: nothing was kept */ }
}
function save(key: string | undefined, draft: Draft) {
  if (!key) return;
  try { window.sessionStorage.setItem(key, JSON.stringify(keep(draft))); } catch { /* full or blocked: the draft stays in the page */ }
}

/** A page with a form, a warning Dialog before the session ends, and a signed-out page that keeps what was typed. */
export function SessionTimeout({ duration = 1200, warnBefore = 120, activityEvery = 60, onExtend, onExpire, onSend, saveKey, online }: SessionTimeoutProps) {
  const locale = useLocale();
  const [deadline, setDeadline] = React.useState(() => Date.now() + duration * 1000);
  const [left, setLeft] = React.useState(duration);
  const [draft, setDraft] = React.useState<Draft>(() => load(saveKey) ?? { subject: '', message: '' });
  const expired = left <= 0;
  const warning = !expired && left <= warnBefore;
  const signedOut = React.useRef<HTMLHeadingElement | null>(null);
  const [byChoice, setByChoice] = React.useState(false);

  // The session ends once: a second press of Sign out before the page redraws, or the clock running out after it,
  // doesn't call onExpire again. Signing in again starts a new one.
  const ended = React.useRef(false);
  React.useEffect(() => {
    if (expired) return;
    const id = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(next);
      if (!next && !ended.current) { ended.current = true; onExpire?.(); }
    }, TICK);
    return () => window.clearInterval(id);
  }, [deadline, expired, onExpire]);

  // Say the time left when the warning opens, then only at sensible steps.
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (!warning) { opened.current = false; return; }
    if (!opened.current) { opened.current = true; announce(`You’ll be signed out in ${timeLeft(left, locale)}.`); }
    else if (worthSaying(left)) announce(`${timeLeft(left, locale)} left.`);
  }, [warning, left, locale]);

  React.useEffect(() => { if (expired) signedOut.current?.focus(); }, [expired]);

  const [extendFailed, setExtendFailed] = React.useState(false);
  // Counts sign-outs: an onExtend that answers after the person signed out doesn't sign them back in.
  const session = React.useRef(0);
  // "Stay signed in" shows it's working while onExtend runs, and takes no second press.
  const [extending, setExtending] = React.useState(false);
  const extendingNow = React.useRef(false);
  // Counts sessions: an onExtend still waiting when the person signs in again belongs to the old one, so its answer
  // neither says it failed in the new one nor leaves the new warning's button busy.
  const run = React.useRef(0);
  const restart = React.useCallback(() => {
    run.current++;
    ended.current = false;
    extendingNow.current = false;
    setDeadline(Date.now() + duration * 1000); setLeft(duration); setByChoice(false); setExtendFailed(false); setExtending(false);
  }, [duration]);

  // Typing or clicking is activity: it refreshes the session, at most once every activityEvery seconds. Not while
  // the warning is open, where staying takes the warning's own answer.
  // The session last started at deadline - duration, and one refresh is asked for at a time.
  // A refresh that failed counts too, so a failing onExtend isn't asked again on every key.
  const asking = React.useRef(false), askedAt = React.useRef(0);
  React.useEffect(() => {
    if (expired || warning) return;
    const active = () => {
      if (asking.current || Date.now() - Math.max(deadline - duration * 1000, askedAt.current) < activityEvery * 1000) return;
      asking.current = true;
      askedAt.current = Date.now();
      const now = session.current;
      // Through then(), so an onExtend that throws at once is a failed refresh too, not a stuck one.
      Promise.resolve().then(() => onExtend?.()).then(() => { if (Date.now() < deadline && now === session.current) restart(); }, () => { /* the session runs out as warned */ }).finally(() => { asking.current = false; });
    };
    document.addEventListener('keydown', active, true);
    document.addEventListener('pointerdown', active, true);
    return () => { document.removeEventListener('keydown', active, true); document.removeEventListener('pointerdown', active, true); };
  }, [expired, warning, deadline, duration, activityEvery, onExtend, restart]);

  const signOut = () => {
    if (ended.current) return;
    ended.current = true;
    session.current++;
    // A message still sending belongs to the session that ended: the new one starts with the form idle and nothing said.
    sendingNow.current = false; setSending(false); setOutcome(null); setMissing({});
    forget(saveKey);
    setDraft({ subject: '', message: '' });
    setByChoice(true);
    setLeft(0);
    onExpire?.();
  };
  // When "Stay signed in" fails, the warning stays open and says so, with the time still counting, so the person can
  // try again or save their work.
  const extend = async () => {
    if (extendingNow.current) return;
    extendingNow.current = true;
    setExtending(true);
    setExtendFailed(false);
    // An answer that comes after the session ran out is too late: onExpire was called, and it stays signed out.
    const asked = deadline, now = session.current, mine = run.current;
    try { await onExtend?.(); if (Date.now() < asked && now === session.current) { restart(); announce('You’re still signed in.'); } } catch {
      if (mine === run.current) {
        setExtendFailed(true);
        announce('Couldn’t keep you signed in. Check your connection and try again.');
      }
    } finally { if (mine === run.current) { extendingNow.current = false; setExtending(false); } }
  };
  // While a send is under way the button shows it and takes no more presses, so a second click doesn't send the
  // message twice (the ref covers a second press before the re-render). An empty Subject or Message isn't sent: each
  // says what's missing and the first takes focus. The outcome shows on screen, not only to a screen reader: a sent
  // message is confirmed above the form, which takes focus (the form is empty again); a failed one says so beside
  // the button, and what was typed stays.
  const [sending, setSending] = React.useState(false);
  const [missing, setMissing] = React.useState<{ subject?: string; message?: string }>({});
  const [outcome, setOutcome] = React.useState<'sent' | 'failed' | null>(null);
  const sentRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { if (outcome === 'sent') sentRef.current?.focus(); }, [outcome]);
  const sendingNow = React.useRef(false);
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sendingNow.current) return;
    const form = e.currentTarget;
    const empty = { subject: draft.subject.trim() ? undefined : 'Enter a subject', message: draft.message.trim() ? undefined : 'Enter your message' };
    setMissing(empty);
    if (empty.subject || empty.message) { setOutcome(null); (form.elements.namedItem(empty.subject ? 'subject' : 'message') as HTMLElement).focus(); return; }
    sendingNow.current = true;
    setSending(true);
    setOutcome(null);
    const now = session.current;
    let ok = true;
    try { await onSend?.(draft); } catch { ok = false; }
    if (now !== session.current) return;   // signed out meanwhile: its answer is the old session's
    sendingNow.current = false; setSending(false);
    if (!ok) { setOutcome('failed'); return; }
    // What was typed while it sent is kept, on the screen and in the saved draft; only the words it sent are cleared.
    const same = (d: Draft | null) => !!d && d.subject === draft.subject && d.message === draft.message;
    if (same(load(saveKey))) forget(saveKey);
    setDraft((typed) => (same(typed) ? { subject: '', message: '' } : typed));
    setOutcome('sent');
  };
  const type = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...draft, [k]: e.target.value };
    if (missing[k] && e.target.value.trim()) setMissing({ ...missing, [k]: undefined });
    setDraft(next);
    save(saveKey, next);
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <AppHeader product="Acme" />
      <Container as="main" size="prose" className="py-8 outline-none" id="main">
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">Your work stays here. Staying signed in needs a connection.</OfflineBanner>
          {expired ? (
            <Card className="flex flex-col items-start gap-3">
              <IconTile icon="lock" tone="neutral" />
              <Heading level={1} ref={signedOut} tabIndex={-1} className="outline-none">{byChoice ? 'You’ve signed out' : 'You’ve been signed out'}</Heading>
              <p className="m-0">{byChoice
                ? 'What you typed is cleared from this computer, so nobody else finds it.'
                : `We signed you out because nothing happened for ${timeLeft(duration, locale)}. What you typed is kept: sign in again to carry on where you left off.`}</p>
              <div className="pt-2"><Button startIcon="login" onClick={restart}>Sign in again</Button></div>
            </Card>
          ) : (
            <>
              <PageHeader title="Contact support"
                description={<>For your security, you’re signed out after {timeLeft(duration, locale)} with nothing happening: typing counts. We’ll warn you first, and keep what you’ve typed.</>} />
              <Card as="section" aria-labelledby="message-title">
                <form className="flex flex-col gap-4" noValidate onSubmit={(e) => void send(e)}>
                  <Heading level={2} size="lg" id="message-title">Your message</Heading>
                  {outcome === 'sent' ? <Alert ref={sentRef} tabIndex={-1} tone="success" className="outline-none">Message sent. We’ll reply by email.</Alert> : null}
                  <p className="m-0 text-fg-secondary">Fields marked * are required.</p>
                  <Field label="Subject" error={missing.subject} required>
                    <Input name="subject" value={draft.subject} onChange={type('subject')} />
                  </Field>
                  <Field label="Message" hint="What happened, and what you expected." error={missing.message} required>
                    <Textarea name="message" rows={6} value={draft.message} onChange={type('message')} />
                  </Field>
                  {outcome === 'failed' ? <Alert tone="danger">The message wasn’t sent. What you typed is kept: try again.</Alert> : null}
                  <div><Button type="submit" startIcon="send" loading={sending}>Send message</Button></div>
                </form>
              </Card>
            </>
          )}
        </Stack>
      </Container>
      <Dialog open={warning} alert size="sm" title="You’ll be signed out soon"
        onOpenChange={(open) => { if (!open) void extend(); }}
        footer={<>
          <Button variant="secondary" onClick={signOut}>Sign out</Button>
          <Button data-autofocus loading={extending} onClick={() => void extend()}>Stay signed in</Button>
        </>}>
        <div className="flex items-start gap-4">
          <IconTile icon="timer" tone="warning" />
          <p className="m-0 min-w-0 flex-1">You’ll be signed out in <strong>{timeLeft(left, locale)}</strong> because nothing has happened for a while.</p>
        </div>
        <Progress className="mt-4" value={left} max={warnBefore} tone="warning" aria-label={REMAINING} />
        <p className="m-0 mt-2 text-sm text-fg-secondary">If the time runs out, what you’ve typed is kept. Signing out clears it.</p>
        {extendFailed ? <p className="m-0 mt-2 text-sm text-fg-danger">Couldn’t keep you signed in. Check your connection and try again.</p> : null}
      </Dialog>
    </div>
  );
}
