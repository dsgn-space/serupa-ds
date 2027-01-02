'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Alert } from '../../components/Alert/Alert';
import { Link } from '../../components/Link/Link';
import { Card } from '../../components/Card/Card';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Field } from '../../components/Field/Field';
import { FieldList } from '../../components/FieldList/FieldList';
import { Input } from '../../components/Input/Input';
import { Textarea } from '../../components/Textarea/Textarea';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { FileUpload } from '../../components/FileUpload/FileUpload';
import { ErrorSummary, type ErrorSummaryItem } from '../../components/ErrorSummary/ErrorSummary';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { Icon } from '../../components/Icon/Icon';
import { IconTile } from '../../components/IconTile/IconTile';
import { Stack } from '../../components/Stack/Stack';

// The pages of this site. Yours go here.
const LINKS = [{ label: 'All jobs', href: '#jobs' }, { label: 'Teams', href: '#teams' }, { label: 'Life at Acme', href: '#life' }];

/* Job application: what the job is, then one short form to apply, and what happens next. For an app to copy. What it
   carries (WCAG 2.2):
   - 1.3.1: what the job is (team, place, hours, pay) is a list of named facts above the form, so it's read before
     applying.
   - 3.3.2, 1.3.5: each field says what it's for, which are optional, and its format; name, email and phone say what
     they are for autofill. The CV says the file types and size it takes.
   - 1.3.1, 4.1.3: links to their work are a FieldList, a group named by its legend whose rows are "Link 1", "Link 2";
     Add a link puts focus in the new row, and it stops at 3 saying why.
   - 3.3.1, 2.4.3: applying with problems shows a summary at the top that takes focus, each problem a link to its
     field (the CV's link lands on its Choose button, the question's on its first answer), and each field says its own.
   - 3.3.4, 4.1.3: Apply shows it's busy; an application that can't be sent says so next to the button and keeps
     every field and the file.
   - 2.4.3: once sent, the form gives way to an answer whose heading takes focus, with what happens next, in order.
   Sending is the app's job: onApply gets the application; reject when it can't be sent. */

export interface JobApplicationAnswers {
  name: string;
  email: string;
  phone: string;
  /** The CV, one file. */
  cv: File | null;
  /** Links to their work, optional: a portfolio, a case study, a repository. Up to 3. */
  links?: string[] | undefined;
  /** Why this job, optional. */
  letter: string;
  /** "yes" or "no": can work where the job is. */
  rightToWork: string;
  /** Agreed to how the application is kept. */
  consent: boolean;
}

export interface JobPosting {
  title: string;
  team: string;
  place: string;
  hours: string;
  pay: string;
}

export interface JobApplicationProps {
  /** The job. Default: a demo job. */
  job?: JobPosting | undefined;
  /** Sends the application. Reject when it can't be sent. */
  onApply?: ((answers: JobApplicationAnswers) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoJob: JobPosting = { title: 'Product designer', team: 'Payments', place: 'Jakarta or remote in UTC+7 to UTC+9', hours: 'Full time', pay: '$48,000 to $62,000 a year' };
const MB = 1024 * 1024;
const LETTER = 2000;
const FIELDS = ['name', 'email', 'phone', 'cv', 'links', 'letter', 'rightToWork', 'consent'] as const;
type Problems = Partial<Record<(typeof FIELDS)[number], string>>;
const blank: JobApplicationAnswers = { name: '', email: '', phone: '', cv: null, letter: '', rightToWork: '', consent: false };

/** Each link's problem, in the list's order, or undefined for one that's fine or left blank. */
export function linkProblems(links: readonly string[]): (string | undefined)[] {
  return links.map((l, i) => (!l.trim() || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(l.trim()) ? undefined : `Enter link ${i + 1} as a full address, like https://example.com/work.`));
}

/** What's wrong with the application, by field, in the order of the form, or {} when it can be sent. */
export function applicationProblems(a: JobApplicationAnswers): Problems {
  const out: Problems = {};
  if (!a.name.trim()) out.name = 'Enter your full name.';
  if (!a.email.trim()) out.email = 'Enter your email address, so we can reply.';
  else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(a.email.trim())) out.email = 'Enter an email address like name@example.com.';
  if (a.phone.trim() && a.phone.replace(/\D/g, '').length < 7) out.phone = 'Enter a phone number with its area code, like +62 21 555 0142.';
  if (!a.cv) out.cv = 'Choose your CV.';
  const link = linkProblems(a.links ?? []).find(Boolean);
  if (link) out.links = link;
  if (a.letter.length > LETTER) out.letter = `Shorten this to ${LETTER} characters.`;
  if (!a.rightToWork) out.rightToWork = 'Say whether you can work where the job is.';
  if (!a.consent) out.consent = 'Agree to how we keep your application, so we can read it.';
  return out;
}

// A fact's name with its icon.
const fact = (icon: string, term: string) => <span className="flex items-center gap-2"><Icon name={icon} size="sm" />{term}</span>;

/** The job's page: a skip link, a header, then main with the h1, what the job is, and the form, or the answer once sent. */
export function JobApplication({ job = demoJob, onApply, online }: JobApplicationProps) {
  const [a, setA] = React.useState<JobApplicationAnswers>(blank);
  const [problems, setProblems] = React.useState<Problems>({});
  const [tries, setTries] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  // The answers as they were sent: a name or email changed while sending isn't where the copy went.
  const [sent, setSent] = React.useState<JobApplicationAnswers | null>(null);
  const answer = React.useRef<HTMLHeadingElement>(null);
  const inFlight = React.useRef(false);   // a second click before the button shows it's busy sends nothing
  const edit = (patch: Partial<JobApplicationAnswers>) => { setA((now) => ({ ...now, ...patch })); setFailed(false); };
  const linkErrors = problems.links ? linkProblems(a.links ?? []) : [];
  // A link's problem goes to its own field: the first link that has one.
  const fieldOf = (f: (typeof FIELDS)[number]) => (f === 'links' ? `job-link-${linkErrors.findIndex(Boolean)}` : `job-${f}`);
  // A links problem goes once no link has one left (the row was fixed or removed).
  const errors: ErrorSummaryItem[] = FIELDS.filter((f) => problems[f] && (f !== 'links' || linkErrors.some(Boolean))).map((f) => ({ field: fieldOf(f), message: problems[f] }));

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed(false);
    const found = applicationProblems(a);
    setProblems(found);
    setTries((t) => t + 1);
    if (Object.keys(found).length || inFlight.current) return;
    inFlight.current = true;
    const out = { ...a, links: (a.links ?? []).map((l) => l.trim()).filter(Boolean), name: a.name.trim(), email: a.email.trim(), phone: a.phone.trim(), letter: a.letter.trim() };
    setBusy(true);
    void Promise.resolve().then(() => onApply?.(out)).then(() => setSent(out), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  React.useEffect(() => { if (sent) answer.current?.focus(); }, [sent]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme careers" links={LINKS} current="All jobs" person={null} />
      <Container as="main" size="lg" className="py-8 outline-none" id="main">
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">Your answers stay here. Sending the application needs a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Jobs', href: '#jobs' }, { label: job.title }]} title={job.title}
            description="Applying takes about 5 minutes. All fields are needed unless they say they’re optional." />
          <div className="grid items-start gap-8 pt-6 lg:grid-cols-5">
            <Card className="top-6 lg:sticky lg:order-2 lg:col-span-2">
              <section aria-labelledby="about-job" className="flex flex-col gap-4">
                <h2 id="about-job" className="m-0 text-lg font-semibold">About the job</h2>
                <DescriptionList>
                  <DescriptionItem term={fact('group', 'Team')}>{job.team}</DescriptionItem>
                  <DescriptionItem term={fact('location_on', 'Where')}>{job.place}</DescriptionItem>
                  <DescriptionItem term={fact('schedule', 'Hours')}>{job.hours}</DescriptionItem>
                  <DescriptionItem term={fact('payments', 'Pay')}>{job.pay}</DescriptionItem>
                </DescriptionList>
              </section>
            </Card>
            <div className="min-w-0 lg:order-1 lg:col-span-3">
            {sent ? (
              <section aria-labelledby="applied" className="flex flex-col items-start gap-3">
                <IconTile icon="check_circle" tone="success" size="lg" />
                <h2 id="applied" ref={answer} tabIndex={-1} className="m-0 text-2xl font-semibold outline-none">Application sent</h2>
                <p className="m-0">Thank you, {sent.name}. We’ve sent a copy to {sent.email}. What happens next:</p>
                <ol className="m-0 flex flex-col gap-1 ps-6">
                  <li>Someone from the {job.team} team reads it within 10 working days.</li>
                  <li>If it’s a match, we email you to book a 30-minute call.</li>
                  <li>If it isn’t, we email you too, so you’re never left waiting.</li>
                </ol>
                <Link href="#jobs">See other jobs</Link>
              </section>
            ) : (
              <form onSubmit={apply} noValidate aria-labelledby="apply" className="flex flex-col gap-4">
                <h2 id="apply" className="m-0 text-lg font-semibold">Apply</h2>
                <ErrorSummary key={tries} errors={errors} />
                <p className="m-0 text-fg-secondary">Fields marked * are required.</p>
                <Field label="Full name" id="job-name" error={problems.name} required>
                  <Input autoComplete="name" value={a.name} onChange={(e) => edit({ name: e.target.value })} />
                </Field>
                <Field label="Email" id="job-email" error={problems.email} required>
                  <Input type="email" autoComplete="email" spellCheck={false} value={a.email} onChange={(e) => edit({ email: e.target.value })} />
                </Field>
                <Field label="Phone" id="job-phone" hint="Only to book a call, if email doesn’t reach you." error={problems.phone} optional>
                  <Input type="tel" autoComplete="tel" value={a.phone} onChange={(e) => edit({ phone: e.target.value })} className="max-w-64" />
                </Field>
                <Field label="CV" error={problems.cv} required>
                  <FileUpload id="job-cv" accept=".pdf,.doc,.docx,application/pdf" maxSize={5 * MB} hint="PDF or Word, up to 5 MB"
                    files={a.cv ? [a.cv] : []} onFilesChange={(f) => edit({ cv: f.at(-1) ?? null })} />
                </Field>
                <FieldList label="Links to your work" hint="Optional. A portfolio, a case study or a repository: up to 3." itemLabel={(i) => `Link ${i + 1}`}
                  addLabel="Add a link" newItem={() => ''} min={0} max={3} value={a.links ?? []} onValueChange={(links) => edit({ links })}
                  errors={linkErrors}>
                  {(link, row) => (
                    <Field label="Web address" id={`job-link-${row.index}`}>
                      <Input type="url" inputMode="url" spellCheck={false} invalid={!!row.error} value={link} onChange={(e) => row.update(e.target.value)} />
                    </Field>
                  )}
                </FieldList>
                <Field label="Why this job?" id="job-letter" hint={`A few lines are plenty. Up to ${LETTER} characters.`} error={problems.letter} optional>
                  <Textarea rows={5} maxLength={LETTER} showCount value={a.letter} onChange={(e) => edit({ letter: e.target.value })} />
                </Field>
                <Field label="Are you allowed to work where the job is?" hint={job.place} error={problems.rightToWork} group required>
                  <RadioGroup id="job-rightToWork" name="job-right-to-work" variant="card" value={a.rightToWork} onValueChange={(v: string) => edit({ rightToWork: v })}>
                    <Radio value="yes">Yes</Radio>
                    <Radio value="no" description="We can sometimes help with a visa: say so in “Why this job?”.">Not yet</Radio>
                  </RadioGroup>
                </Field>
                <Field error={problems.consent}>
                  <Checkbox id="job-consent" checked={a.consent} onCheckedChange={(on) => edit({ consent: on })} invalid={!!problems.consent}>
                    Keep my application for 6 months, as the <Link href="#privacy">privacy notice</Link> says
                  </Checkbox>
                </Field>
                <div className="flex flex-col items-start gap-3">
                  {failed ? <Alert tone="danger">Couldn’t send your application. Try again; everything, your CV too, is still here.</Alert> : null}
                  <Button type="submit" size="lg" startIcon="send" loading={busy}>Send application</Button>
                </div>
              </form>
            )}
            </div>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
