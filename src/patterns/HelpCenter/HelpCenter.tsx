'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Card, CardHeader } from '../../components/Card/Card';
import { Link } from '../../components/Link/Link';
import { Field } from '../../components/Field/Field';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { Select } from '../../components/Select/Select';
import { Textarea } from '../../components/Textarea/Textarea';
import { Alert } from '../../components/Alert/Alert';
import { Faq, type FaqGroup } from '../../blocks/Faq/Faq';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { IconTile } from '../../components/IconTile/IconTile';
import { Stack } from '../../components/Stack/Stack';

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Product', href: '#product' }, { label: 'Pricing', href: '#pricing' }, { label: 'Help', href: '#help' }];

/* Help center: the topics people come for, the common questions, one search over both, and a way to write to a person that
   says when they'll answer. For an app to copy. What it carries (WCAG 2.2):
   - 3.2.6: the way to reach a person is in the same place, last on the page, and every topic and the questions'
     "Still stuck?" lead to it.
   - 1.3.1, 2.4.4: each topic is a heading whose link is named by its title, with what it covers under it, and the
     whole card takes the click.
   - 4.1.3: the search says how many topics and questions match, and points to a person when none do; a sent message is said with what happens next.
   - 3.3.1, 3.3.2: the message form says what to write before it's sent, names a missing topic or message next to its
     field and moves focus to the first, and a send that fails says so and keeps every word.
   Sending the message is the app's job: onSend gets it. */

export interface HelpTopic {
  id: string;
  title: string;
  description: string;
  href: string;
  /** A picture of what it's about, over its title. Default: none. */
  icon?: React.ComponentProps<typeof IconTile>['icon'] | undefined;
}
export interface HelpMessage { topic: string; message: string }

export interface HelpCenterProps {
  /** The topics people come for, as links to their articles. Default: four demo topics. */
  topics?: readonly HelpTopic[] | undefined;
  /** The common questions, in groups. Default: demo questions. */
  questions?: readonly FaqGroup[] | undefined;
  /** Where replies go, shown with the form and after sending. Default: "ana@example.com". */
  email?: string | undefined;
  /** How soon a person answers, as the end of "We answer …". Default: "within one working day". */
  replyTime?: string | undefined;
  /** Send was pressed with a topic and a message. Return its promise: a rejection says it wasn't sent. */
  onSend?: ((message: HelpMessage) => unknown) | undefined;
  /** The form's first answers, to bring a message back. */
  initial?: Partial<HelpMessage> | undefined;
  /** Start at the form, or with the message already sent. Default: "form". */
  start?: 'form' | 'sent' | undefined;
  /** Start with what went wrong already said: "empty" names what's missing, "send" says the last send failed. */
  failed?: 'empty' | 'send' | undefined;
  /** The articles are still loading: a placeholder in their place. Default: false. */
  loading?: boolean | undefined;
  /** The articles failed to load: a "Couldn’t load the help articles" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads them again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoTopics: HelpTopic[] = [
  { id: 'start', title: 'Getting started', description: 'Set up a workspace, invite your team and make a first project.', href: '#help-start', icon: 'rocket_launch' },
  { id: 'account', title: 'Your account', description: 'Sign-in, two-step verification, and changing your email.', href: '#help-account', icon: 'account_circle' },
  { id: 'billing', title: 'Billing', description: 'Plans, invoices, refunds and canceling.', href: '#help-billing', icon: 'credit_card' },
  { id: 'data', title: 'Your data', description: 'Exports, imports, and where your data is kept.', href: '#help-data', icon: 'database' },
];
const demoQuestions: FaqGroup[] = [
  { id: 'q-account', title: 'Your account', questions: [
    { id: 'change-email', question: 'How do I change my email address?', answer: 'Go to Settings, then Account, and choose Change email. We send a link to the new address; the change takes effect once you open it.' },
    { id: 'two-step', question: 'How do I turn on two-step verification?', answer: 'Go to Settings, then Security, and choose Turn on. You need an authenticator app on your phone.', keywords: '2fa mfa authenticator' },
  ] },
  { id: 'q-billing', title: 'Billing', questions: [
    { id: 'cancel-plan', question: 'How do I cancel my plan?', answer: 'Go to Settings, then Billing, and choose Cancel plan. Your plan runs until the end of the period you paid for.', keywords: 'stop subscription' },
    { id: 'refund', question: 'Can I get a refund?', answer: 'Yes, within 14 days of a payment, for any reason. Write to us below and we refund it to the card you paid with.', keywords: 'money back' },
  ] },
];
const TOPICS = ['Your account', 'Billing', 'Your data', 'Something else'];

/** What's missing from a message, by field, in the order of the form. */
export function messageProblems(m: HelpMessage): { field: 'topic' | 'message'; text: string }[] {
  const found: { field: 'topic' | 'message'; text: string }[] = [];
  if (!m.topic) found.push({ field: 'topic', text: 'Choose what your message is about.' });
  if (!m.message.trim()) found.push({ field: 'message', text: 'Write what happened, or what you’re trying to do.' });
  return found;
}

const wordsOf = (q: string) => q.toLocaleLowerCase().split(/\s+/).filter(Boolean);
const has = (words: string[], ...text: (string | undefined)[]) => { const t = text.join(' ').toLocaleLowerCase(); return words.every((w) => t.includes(w)); };
/** The topics and questions that have every word searched for; a question's answer counts when it's plain text. */
export function findHelp(topics: readonly HelpTopic[], questions: readonly FaqGroup[], query: string) {
  const words = wordsOf(query);
  return {
    topics: topics.filter((t) => has(words, t.title, t.description)),
    questions: questions.map((g) => ({ ...g, questions: g.questions.filter((x) => has(words, x.question, typeof x.answer === 'string' ? x.answer : '', x.keywords)) })).filter((g) => g.questions.length),
  };
}

/** The help page: a skip link, a header, then main with the h1, the topics, the questions and the message form. */
export function HelpCenter({ topics = demoTopics, questions = demoQuestions, email = 'ana@example.com', replyTime = 'within one working day', onSend,
  initial, start = 'form', failed, loading = false, loadFailed = false, onRetry, online }: HelpCenterProps) {
  const [value, setValue] = React.useState<HelpMessage>({ topic: '', message: '', ...initial });
  const [problems, setProblems] = React.useState(() => (failed === 'empty' ? messageProblems(value) : []));
  const [state, setState] = React.useState<'editing' | 'sending' | 'sent' | 'failed'>(start === 'sent' ? 'sent' : failed === 'send' ? 'failed' : 'editing');
  const locale = useLocale();
  const [query, setQuery] = React.useState('');
  const searching = !!query.trim();
  const found = findHelp(topics, questions, query);
  const count = found.topics.length + found.questions.reduce((n, g) => n + g.questions.length, 0);
  // Focus moves to "We got your message" when it's sent here, not when the page opens on it.
  const sentHere = React.useRef(false);
  const sentHeading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => { if (state === 'sent' && sentHere.current) sentHeading.current?.focus(); }, [state]);
  const problem = (f: 'topic' | 'message') => problems.find((p) => p.field === f)?.text;
  const set = (patch: Partial<HelpMessage>) => {
    const next = { ...value, ...patch };
    setValue(next);
    // A problem goes as soon as it's fixed; new ones wait for Send.
    if (problems.length) setProblems(messageProblems(next).filter((p) => problems.some((q) => q.field === p.field)));
  };
  // One message at a time: a second press before the first answers sends nothing.
  const inFlight = React.useRef(false);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    const found = messageProblems(value);
    setProblems(found);
    if (found[0]) { document.getElementById(`help-${found[0].field}`)?.focus(); return; }
    setState('sending');
    inFlight.current = true;
    void Promise.resolve().then(() => onSend?.(value)).then(() => { sentHere.current = true; setState('sent'); }, () => setState('failed')).finally(() => { inFlight.current = false; });
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader links={LINKS} current="Help" />
      <Container as="main" size="lg" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={10}>
          <OfflineBanner online={online} placement="inline">You can read the answers already loaded. Searching for more and sending a question need a connection.</OfflineBanner>
          <PageHeader title="Help" description={<>Find an answer, or <Link href="#contact">write to us</Link>. We answer {replyTime}.</>} />
          {loadFailed ? <div><EmptyLoadFailed title="Couldn’t load the help articles" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card><Skeleton shape="text" lines={6} label="Loading help articles" /></Card> : (<>

          <div role="search" aria-label="Help" className="-mt-4 flex max-w-xl flex-col gap-2">
            <Field label="Search for an answer" id="help-search">
              <SearchInput size="lg" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} />
            </Field>
            <p role="status" className={searching ? 'm-0 text-sm text-fg-secondary' : 'sr-only'}>{!searching ? '' : count ? `${formatNumber(count, locale)} ${count === 1 ? 'result' : 'results'}` : <>Nothing matches “{query.trim()}”. Try other words, or <Link href="#contact">write to us</Link>.</>}</p>
          </div>

          {found.topics.length ? <section aria-labelledby="help-topics" className="flex flex-col gap-4">
            <Heading level={2} size="lg" id="help-topics">Topics</Heading>
            <ul role="list" className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {found.topics.map((t) => (
                <li key={t.id} className="flex">
                  <Card href={t.href} className="w-full">
                    {t.icon ? <IconTile icon={t.icon} /> : null}
                    <CardHeader title={t.title} description={t.description} headingLevel={3} />
                  </Card>
                </li>
              ))}
            </ul>
          </section> : null}

          {found.questions.length ? <Faq groups={found.questions} headingLevel={2} searchable={false} /> : null}

          <section id="contact" aria-labelledby="help-contact" className="flex flex-col gap-4">
            {state === 'sent' ? (
              <>
                <IconTile icon="check_circle" tone="success" size="lg" />
                <Heading level={2} size="lg" id="help-contact" ref={sentHeading} tabIndex={-1} className="outline-none">We got your message</Heading>
                <p className="m-0">We answer {replyTime}, by email to <strong>{email}</strong>. You don’t need to do anything else.</p>
              </>
            ) : (
              <>
                <Heading level={2} size="lg" id="help-contact">Write to us</Heading>
                <p className="m-0 text-fg-secondary">A person reads every message and answers {replyTime}, by email to {email}.</p>
                <form noValidate onSubmit={send} className="flex max-w-xl flex-col gap-4">
                  {state === 'failed' ? <Alert tone="danger">Couldn’t send your message. Try again: your words are still here.</Alert> : null}
                  <p className="m-0 text-sm text-fg-secondary">Fields marked * are required.</p>
                  <Field label="What is it about?" error={problem('topic')} required>
                    <Select id="help-topic" placeholder="Choose one" value={value.topic} options={TOPICS.map((t) => ({ value: t, label: t }))}
                      onChange={(e) => set({ topic: e.target.value })} />
                  </Field>
                  <Field label="Your message" hint="What happened, and what you expected. Add the page or project name if it helps." error={problem('message')} required>
                    <Textarea id="help-message" rows={5} value={value.message} onChange={(e) => set({ message: e.target.value })} />
                  </Field>
                  <Button type="submit" className="self-start" loading={state === 'sending'}>Send</Button>
                </form>
              </>
            )}
          </section>
          </>)}
        </Stack>
      </Container>
    </div>
  );
}
