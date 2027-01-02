'use client';
import * as React from 'react';
import { SentimentDissatisfied, SentimentNeutral, SentimentSatisfied, SentimentVeryDissatisfied, SentimentVerySatisfied } from '../../material/icons';
import { Heading } from '../../components/Heading/Heading';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Alert } from '../../components/Alert/Alert';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { Textarea } from '../../components/Textarea/Textarea';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { Checkbox, CheckboxGroup } from '../../components/Checkbox/Checkbox';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { Container } from '../../components/Container/Container';
import { IconTile } from '../../components/IconTile/IconTile';
import { Icon } from '../../components/Icon/Icon';
import { Stack } from '../../components/Stack/Stack';

/* Feedback survey: a few questions after something happened (a visit, an order, a call): a rating, what you came to
   do, what could be better, your words, and whether we may write back. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 4.1.2: the rating is a named group of radios, one per face, each with its word ("Good") under it, so it's
     chosen with the arrow keys and read as a choice, not a picture (1.1.1).
   - 3.3.2: the page says how many questions there are and which one is needed; each optional one says so.
   - 1.3.1: the choices are named groups, radios for one answer and checkboxes for several.
   - 3.3.1: a missing rating, or an email asked for and not given, is said next to its question when you send, and
     focus goes to the first; the email field shows only once you've said we may write back.
   - 1.3.5: the email field tells autofill what it's for.
   - 3.3.4, 4.1.3: Send shows it's busy and thanks you only once the server says so; one that fails says so next to the
     button and keeps every answer.
   - 2.4.3, 4.1.3: once sent, the questions give way to a thank-you whose heading takes focus.
   Sending is the app's job: onSend gets the answers; reject its promise when they can't be sent. */

export interface SurveyAnswers {
  /** 1 to 5, or null when not chosen. */
  rating: number | null;
  /** What they came to do, one of the topic values, or empty. */
  reason: string;
  /** What could be better, any of the improvement values. */
  better: string[];
  comments: string;
  /** They said we may write back. */
  contact: boolean;
  /** Where to write, when contact is on. */
  email: string;
}

export interface FeedbackSurveyProps {
  /** What the survey is about, for the h1: "your visit". Default: "your visit". */
  about?: string | undefined;
  /** Sends the answers. Return its promise: a rejection keeps them and says so. */
  onSend?: ((answers: SurveyAnswers) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const FACES = [
  { value: 1, label: 'Terrible', icon: SentimentVeryDissatisfied },
  { value: 2, label: 'Bad', icon: SentimentDissatisfied },
  { value: 3, label: 'Okay', icon: SentimentNeutral },
  { value: 4, label: 'Good', icon: SentimentSatisfied },
  { value: 5, label: 'Great', icon: SentimentVerySatisfied },
];
const REASONS = [
  { value: 'buy', label: 'Shopping' },
  { value: 'return', label: 'A return or exchange' },
  { value: 'ask', label: 'Help or advice' },
  { value: 'browse', label: 'Just browsing' },
];
const BETTER = [
  { value: 'wait', label: 'Wait time' },
  { value: 'staff', label: 'Staff service' },
  { value: 'stock', label: 'Product availability' },
  { value: 'price', label: 'Prices' },
];
const empty: SurveyAnswers = { rating: null, reason: '', better: [], comments: '', contact: false, email: '' };

/** What's missing from the answers, by question, or {} when they can be sent. */
export function surveyProblems(a: SurveyAnswers): Partial<Record<'rating' | 'email', string>> {
  const out: Partial<Record<'rating' | 'email', string>> = {};
  if (!a.rating) out.rating = 'Choose how it was.';
  if (a.contact) {
    if (!a.email.trim()) out.email = 'Enter your email address, or untick “You can contact me about my feedback”.';
    else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(a.email.trim())) out.email = 'Enter an email address like name@example.com.';
  }
  return out;
}

/** The survey page: a skip link, a header, then main with the h1 and the questions, or the thanks. */
export function FeedbackSurvey({ about = 'your visit', onSend, online }: FeedbackSurveyProps) {
  const [answers, setAnswers] = React.useState<SurveyAnswers>(empty);
  const [problems, setProblems] = React.useState<ReturnType<typeof surveyProblems>>({});
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const [failed, setFailed] = React.useState(false);
  // The answers as they were sent: the thanks say what was sent, not what changed while it was sending.
  const [sent, setSent] = React.useState<SurveyAnswers | null>(null);
  const rating = React.useRef<HTMLDivElement>(null);
  const thanks = React.useRef<HTMLHeadingElement>(null);
  const edit = (patch: Partial<SurveyAnswers>) => { setAnswers((now) => ({ ...now, ...patch })); setFailed(false); };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed(false);
    const found = surveyProblems(answers);
    setProblems(found);
    if (found.rating) { rating.current?.querySelector<HTMLInputElement>('input')?.focus(); return; }
    if (found.email) { document.getElementById('survey-email')?.focus(); return; }
    const out: SurveyAnswers = { ...answers, comments: answers.comments.trim(), email: answers.contact ? answers.email.trim() : '' };
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    void Promise.resolve().then(() => onSend?.(out)).then(() => setSent(out), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  React.useEffect(() => { if (sent) thanks.current?.focus(); }, [sent]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <AppHeader size="prose" />
      <Container as="main" size="prose" className="py-8 outline-none" id="main">
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">Your answers stay here. Sending them needs a connection.</OfflineBanner>
          <div className="pt-4">
            {sent ? (
              <section aria-labelledby="thanks" className="flex flex-col items-start gap-5">
                <IconTile icon="check" tone="success" size="lg" />
                <div className="flex flex-col gap-2">
                  <h1 id="thanks" ref={thanks} tabIndex={-1} className="m-0 text-3xl font-semibold tracking-tight outline-none">Thank you</h1>
                  <p className="m-0 text-lg text-fg-secondary">We read every answer. {sent.contact ? 'If we write back, it’ll be to the address you gave.' : 'You won’t hear from us about this.'}</p>
                </div>
              </section>
            ) : (
              <form onSubmit={send} noValidate aria-label="Survey" className="flex flex-col gap-10">
                <div className="flex flex-col gap-2">
                  <Heading level={1} size="3xl">{`How was ${about}?`}</Heading>
                  <p className="m-0 text-fg-secondary">It takes about a minute.</p>
                </div>
                <Field label="How was your experience?" error={problems.rating} required group>
                  <RadioGroup ref={rating} name="survey-rating" variant="tile" size="lg" className="grid grid-cols-5" value={answers.rating} onValueChange={(v: number) => { edit({ rating: v }); setProblems((p) => ({ ...p, rating: undefined })); }} invalid={!!problems.rating}>
                    {FACES.map((f) => <Radio key={f.value} value={f.value} className="px-1"><span className="flex flex-col items-center gap-2 text-sm"><Icon icon={f.icon} size="xl" />{f.label}</span></Radio>)}
                  </RadioGroup>
                </Field>
                <Field label="What brought you in today?" optional group>
                  <RadioGroup name="survey-reason" variant="tile" orientation="horizontal" value={answers.reason || null} onValueChange={(v: string) => edit({ reason: v })}>
                    {REASONS.map((r) => <Radio key={r.value} value={r.value}>{r.label}</Radio>)}
                  </RadioGroup>
                </Field>
                <Field label="What could we improve?" hint="Select all that apply." optional group>
                  <CheckboxGroup name="survey-better" variant="tile" orientation="horizontal" value={answers.better} onValueChange={(v: string[]) => edit({ better: v })}>
                    {BETTER.map((b) => <Checkbox key={b.value} value={b.value}>{b.label}</Checkbox>)}
                  </CheckboxGroup>
                </Field>
                <Field label="Additional comments" optional>
                  <Textarea rows={4} value={answers.comments} onChange={(e) => edit({ comments: e.target.value })} />
                </Field>
                <Checkbox checked={answers.contact} onCheckedChange={(on) => { edit({ contact: on }); if (!on) setProblems((p) => ({ ...p, email: undefined })); }}>You can contact me about my feedback</Checkbox>
                {answers.contact ? (
                  <Field label="Email" id="survey-email" error={problems.email} required>
                    <Input type="email" autoComplete="email" value={answers.email} onChange={(e) => edit({ email: e.target.value })} />
                  </Field>
                ) : null}
                <div className="flex flex-col items-start gap-3">
                  {failed ? <Alert tone="danger">Couldn’t send your answers. Try again; they’re all still here.</Alert> : null}
                  <Button type="submit" size="lg" loading={busy}>Send</Button>
                </div>
              </form>
            )}
          </div>
        </Stack>
      </Container>
    </div>
  );
}
