'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Heading } from '../../components/Heading/Heading';
import { Link } from '../../components/Link/Link';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { RadioGroup, Radio } from '../../components/Radio/Radio';
import { CheckboxGroup, Checkbox } from '../../components/Checkbox/Checkbox';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { Icon } from '../../components/Icon/Icon';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';

/* Quiz: one question at a time, whether the answer was right and why straight after it, then the score and every
   question again. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 3.3.2: each question is a heading that names its group of answers; one with more than one answer says
     "Choose all that apply" and uses checkboxes, not radios.
   - 2.4.3: what happened takes focus after each step: "Right" or "Not quite" once checked, the next question's
     heading after Next, and the score at the end.
   - 1.4.1: right and wrong are said in words and drawn as a check or a cross, not by color alone, in the bar on top too.
   - 3.3.1: checking with nothing chosen says "Choose an answer." beside the answers and puts focus on the first.
   - 2.2.1: there's no time limit.
   Saving the score is the app's job: onCheck gets the answers and the score after the last question. */

export interface QuizQuestion {
  id: string;
  question: string;
  options: { value: string; label: string }[];
  /** The right answers: one for a radio question, more for "Choose all that apply". */
  answer: string[];
  /** Why that's the answer, shown right after it. */
  why: string;
}

export type QuizAnswers = Record<string, string[]>;

export interface QuizProps {
  /** The lesson's name, for the h1. Default: a demo lesson. */
  title?: string | undefined;
  /** The questions. Default: demo questions on accessible forms. */
  questions?: QuizQuestion[] | undefined;
  /** How many right to pass. Default: 4 of 5, or 80% of the questions rounded up. */
  pass?: number | undefined;
  /** Where they left off: the answers so far. The quiz opens on the first question without one, or on the score when
      each has one. Default: none, the first question. */
  saved?: QuizAnswers | undefined;
  /** Told the answers and the score after the last question. */
  onCheck?: ((answers: QuizAnswers, score: number) => void) | undefined;
  /** Still loading: a placeholder shows instead of the questions. Default: false. */
  loading?: boolean | undefined;
  /** Loading failed: a "Couldn’t load the quiz" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: QuizQuestion[] = [
  { id: 'q1', question: 'What should every form field have?', options: [{ value: 'label', label: 'A visible label' }, { value: 'placeholder', label: 'Placeholder text' }, { value: 'icon', label: 'An icon' }],
    answer: ['label'], why: 'A placeholder goes as soon as you type, and an icon can be read many ways. A label stays.' },
  { id: 'q2', question: 'Where should an error message be?', options: [{ value: 'field', label: 'Next to its field, and in a summary at the top' }, { value: 'toast', label: 'In a toast that disappears' }, { value: 'color', label: 'Only as a red border' }],
    answer: ['field'], why: 'Next to the field says what to fix where you fix it; the summary lets you find every problem at once.' },
  { id: 'q3', question: 'Which of these help people fill a form in faster?', options: [{ value: 'autocomplete', label: 'autocomplete on name, email and address fields' }, { value: 'types', label: 'The right input type, like email or tel' }, { value: 'captcha', label: 'A puzzle to prove you’re human' }],
    answer: ['autocomplete', 'types'], why: 'Autofill and the right keyboard save typing. A puzzle slows everyone down, and some can’t solve it at all.' },
  { id: 'q4', question: 'After a form is sent, where should focus go?', options: [{ value: 'answer', label: 'To the heading of what happened' }, { value: 'top', label: 'Back to the top of the page' }, { value: 'stay', label: 'Nowhere: leave it on the button' }],
    answer: ['answer'], why: 'The heading says what happened, and a screen reader reads it at once.' },
  { id: 'q5', question: 'How should a form mark which fields people must fill?', options: [{ value: 'both', label: 'A star on required fields and “(optional)” on the rest' }, { value: 'optional', label: 'Only “(optional)” on the optional ones' }, { value: 'star', label: 'Only a star on the required ones' }],
    answer: ['both'], why: 'People skip the note that explains a convention, so each field should say what it is. A sign-in form needs neither.' },
];

/** How many questions are answered right: every right option chosen and no other. */
export function scoreQuiz(questions: readonly QuizQuestion[], answers: QuizAnswers): number {
  return questions.filter((q) => {
    const a = answers[q.id] ?? [];
    return a.length === q.answer.length && q.answer.every((v) => a.includes(v));
  }).length;
}

/** The quiz page: a skip link, a header, then main with the lesson as its h1, one question at a time, and the score. */
export function Quiz({ title = 'Accessible forms: a quick check', questions = demo, pass = Math.ceil(questions.length * 0.8), saved = {}, onCheck, loading = false, loadFailed = false, onRetry, online }: QuizProps) {
  const locale = useLocale();
  const [answers, setAnswers] = React.useState<QuizAnswers>(saved);
  const [at, setAt] = React.useState(() => { const i = questions.findIndex((x) => !saved[x.id]?.length); return i < 0 ? questions.length : i; });
  const [checked, setChecked] = React.useState(false);
  const [missing, setMissing] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const verdict = React.useRef<HTMLHeadingElement>(null);
  const group = React.useRef<HTMLDivElement>(null);
  const n = (x: number) => formatNumber(x, locale);
  const q = questions[at];
  const done = questions.length > 0 && at >= questions.length;
  const score = scoreQuiz(questions, answers);
  const isRight = (x: QuizQuestion) => scoreQuiz([x], answers) === 1;
  const mine = q ? answers[q.id] ?? [] : [];
  const choose = (v: string[]) => { if (!q || checked) return; setAnswers((a) => ({ ...a, [q.id]: v })); setMissing(false); };

  // What happened takes focus: the verdict once checked, the next question (or the score) after Next. Not on arrival.
  const moved = React.useRef(false);
  React.useEffect(() => { if (moved.current) (checked ? verdict : heading).current?.focus(); }, [at, checked]);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (checked) return;
    if (!mine.length) { setMissing(true); group.current?.querySelector<HTMLInputElement>('input')?.focus(); return; }
    moved.current = true;
    setChecked(true);
  };
  // The second click of a double press lands here too: on Check answer it doesn't skip what was just said or take its focus, and on this
  // button it leaves the question once.
  const left = React.useRef(-1);
  const next = (e: React.MouseEvent) => {
    if (e.detail > 1 || left.current === at) return;
    left.current = at;
    setChecked(false);
    setAt(at + 1);
    if (at + 1 === questions.length) onCheck?.(answers, score);
  };
  const again = () => { moved.current = true; left.current = -1; setAnswers({}); setChecked(false); setMissing(false); setAt(0); };

  const option = (o: QuizQuestion['options'][number]) => {
    const right = q!.answer.includes(o.value), chose = mine.includes(o.value), mark = checked && (right || chose);
    return {
      value: o.value,
      className: `items-center ${mark ? (right ? 'border-success bg-success-subtle' : 'border-danger bg-danger-subtle') : ''}`,
      children: <span className="flex items-center gap-3"><span className="min-w-0 flex-1">{o.label}</span>
        {mark ? <><span className="sr-only">{right ? 'Right answer' : 'Your answer'}</span><Icon name={right ? 'check_circle' : 'cancel'} className={right ? 'text-success' : 'text-danger'} /></> : null}</span>,
    };
  };

  const answer = (x: QuizQuestion) => x.options.filter((o) => x.answer.includes(o.value)).map((o) => o.label).join(', and ');
  const names = { id: 'quiz-answers', 'aria-labelledby': 'quiz-question', 'aria-describedby': missing ? 'quiz-error' : undefined, variant: 'card', size: 'lg', invalid: missing, readOnly: checked } as const;

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <SkipLink />
      <AppHeader product="Acme Learning" size="prose"><Link href="#course">Back to the course</Link></AppHeader>
      <main id="main" className="flex grow flex-col pt-8 outline-none" aria-busy={loading && !loadFailed ? true : undefined}>
      <Container size="prose" className="flex flex-col gap-8">
        <OfflineBanner online={online} placement="inline">Your answers stay here. Your score needs a connection to save.</OfflineBanner>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h1 className="m-0 text-base font-semibold">{title}</h1>
            {q && !loading && !loadFailed ? <p className="m-0 text-sm text-fg-secondary">Question {n(at + 1)} of {n(questions.length)}</p> : null}
          </div>
          {loading || loadFailed || !questions.length ? null : (
            <div aria-hidden="true" className="flex gap-1.5">
              {questions.map((x, i) => {
                const known = i < at || (i === at && checked);
                return <span key={x.id} className={`h-2 flex-1 rounded-full ${known ? (isRight(x) ? 'bg-success' : 'bg-danger') : i === at ? 'bg-accent' : 'bg-border'}`} />;
              })}
            </div>
          )}
        </div>
      </Container>
        {loadFailed ? <Container size="prose" className="py-8"><EmptyLoadFailed title="Couldn’t load the quiz" onRetry={onRetry} headingLevel={2} /></Container>
          : loading ? <Container size="prose" className="py-8"><Skeleton shape="text" lines={6} label="Loading the quiz" /></Container>
          : q ? (
            <form key={q.id} onSubmit={check} noValidate aria-label="Quiz" className="flex grow flex-col">
              <Container size="prose" className="flex grow flex-col gap-6 py-10">
              <div className="flex flex-col gap-2">
                <Heading level={2} size="2xl" id="quiz-question" ref={heading} tabIndex={-1} className="text-balance outline-none">{q.question}{q.answer.length > 1 ? <span className="sr-only"> Choose all that apply.</span> : null}</Heading>
                <p className="m-0 text-fg-secondary" aria-hidden={q.answer.length > 1 ? true : undefined}>{q.answer.length > 1 ? 'Choose all that apply.' : 'Choose one.'}</p>
              </div>
              <div ref={group} className="flex flex-col gap-3">
                {q.answer.length > 1 ? (
                  <CheckboxGroup {...names} value={mine} onValueChange={(v: string[]) => choose(v)}>
                    {q.options.map((o) => <Checkbox key={o.value} {...option(o)} />)}
                  </CheckboxGroup>
                ) : (
                  <RadioGroup {...names} name={`quiz-${q.id}`} value={mine[0] ?? ''} onValueChange={(v: string) => choose([v])}>
                    {q.options.map((o) => <Radio key={o.value} {...option(o)} />)}
                  </RadioGroup>
                )}
                {missing ? <p id="quiz-error" role="alert" className="m-0 flex items-center gap-2 text-sm font-medium text-danger"><Icon name="error" size="sm" />Choose an answer.</p> : null}
              </div>
              </Container>
              {/* One bar across the page's foot: the action stays in the same place from question to question, and what
                  happened shows there too. Not sticky, so it never covers an answer that has focus (2.4.11). */}
              <div className={`border-t ${checked ? (isRight(q) ? 'border-success bg-success-subtle' : 'border-danger bg-danger-subtle') : 'border-separator'}`}>
                <Container size="prose" className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                  {checked ? (<>
                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 ref={verdict} tabIndex={-1} className="m-0 text-lg font-semibold outline-none">{isRight(q) ? 'Right' : 'Not quite'}</h3>
                      <p className="m-0">{isRight(q) ? '' : `The answer: ${answer(q)}. `}{q.why}</p>
                    </div>
                    <Button key="next" size="lg" className="shrink-0" onMouseDown={(e) => { if (e.detail > 1) e.preventDefault(); }} onClick={next}>{at + 1 < questions.length ? 'Next question' : 'See your score'}</Button>
                  </>) : (<>
                    <p className="m-0 text-sm text-fg-secondary">No time limit. Get {n(pass)} right to pass.</p>
                    <Button key="check" type="submit" size="lg" className="shrink-0">Check answer</Button>
                  </>)}
                </Container>
              </div>
            </form>
          ) : done ? (
            <Container size="prose" className="flex flex-col gap-10 py-10">
              <section aria-labelledby="quiz-score" className="flex flex-col items-start gap-5">
                <div className="flex flex-col gap-2">
                  <Heading level={2} size="2xl" id="quiz-score" ref={heading} tabIndex={-1} className="outline-none">
                    {score >= pass ? 'You passed' : 'Not passed yet'}: {n(score)} of {n(questions.length)} right
                  </Heading>
                  <p className="m-0 max-w-prose text-lg text-fg-secondary">{score >= pass ? 'The next lesson is open.' : `Get ${n(pass)} right to pass. Read why below, then try again as many times as you like.`}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {score >= pass ? <Button size="lg" href="#next">Go to the next lesson</Button> : null}
                  <Button size="lg" variant={score >= pass ? 'secondary' : 'primary'} onClick={again}>Try again</Button>
                </div>
              </section>
              <section aria-labelledby="quiz-review" className="flex flex-col gap-2">
                <Heading level={2} size="lg" id="quiz-review">Your answers</Heading>
                <ol role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">
                  {questions.map((x) => (
                    <li key={x.id} className="flex gap-3 py-5">
                      <Icon name={isRight(x) ? 'check_circle' : 'cancel'} className={`mt-0.5 shrink-0 ${isRight(x) ? 'text-success' : 'text-danger'}`} />
                      <div className="flex min-w-0 flex-col gap-1">
                        <h3 className="m-0 text-base font-semibold">{x.question}</h3>
                        <p className="m-0"><span className="font-medium">{isRight(x) ? 'Right' : 'Not quite'}.</span> {answer(x)}.</p>
                        <p className="m-0 text-sm text-fg-secondary">{x.why}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </Container>
          ) : null}
      </main>
    </div>
  );
}
