'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Progress } from '../../components/Progress/Progress';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';
import { Tour, type TourStep } from '../../components/Tour/Tour';

/* Onboarding / first run: the first page a new account sees. A checklist of setup steps with how far along it
   is, an empty state that says what to do first, and progress that's kept between visits. For an app to copy.
   What it carries (WCAG 2.2):
   - 1.3.1 in Safari: role="list" on the lists without bullets, since WebKit stops calling them lists.
   - 1.3.1: the steps are an ordered list, each a heading (h3 under the checklist's h2), so a screen reader can list
     and jump between them, and hears "1 of 4".
   - 1.4.10: a long title or a URL in a description wraps inside its card at 320 px, not past it.
   - 1.4.1: a done step says "Done" in words as well as its tick, not by color or a strike-through alone.
   - 2.4.6, 4.1.2: each step's checkbox is named with its step ("Mark “Invite your team” as done").
   - 4.1.3: ticking a step says the new count ("2 of 4 steps done") politely, without moving focus. The last tick says
     "You're all set" once, and the page shows what's next.
   - 2.4.3: hiding the checklist moves focus to "Show the checklist", which takes its place; showing it again moves
     focus to the checklist's heading, so focus never drops to the page's start.
   - Progress and the hidden choice are kept between visits (here in localStorage under
     `saveKey`; an app keeps them on its server with `onChange`), so nobody is asked to do a step twice.
   Doing each step (the pages its link opens) is the app's job; here the links go nowhere. */

export interface SetupStep {
  id: string;
  /** What to do, as a short command: "Invite your team". */
  title: string;
  /** Why, in a sentence. */
  description: string;
  /** Where the step is done. */
  action: { label: string; href: string };
}

export interface OnboardingState {
  /** The ids of the steps that are done. */
  done: string[];
  /** The checklist is folded away. */
  hidden: boolean;
}

export interface OnboardingProps {
  /** The person's first name, for the welcome. */
  name?: string | undefined;
  /** The setup steps, in order. Default: four steps for the demo workspace. */
  steps?: readonly SetupStep[] | undefined;
  /** Where it starts when nothing is saved yet. Default: nothing done, shown. */
  initial?: Partial<OnboardingState> | undefined;
  /** Keeps the state in localStorage under this key, so a reload or a later visit picks up where it was. */
  saveKey?: string | undefined;
  /** Called with each new state: save it on your server. */
  onChange?: ((state: OnboardingState) => void) | undefined;
  /** Where "Go to your dashboard" goes once every step is done. Default: "#dashboard". */
  dashboardHref?: string | undefined;
  /** Still loading the saved progress: a placeholder shows instead of the checklist. Default: false. */
  loading?: boolean | undefined;
  /** Loading failed: a "Couldn’t load your setup checklist" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoSteps: SetupStep[] = [
  { id: 'profile', title: 'Add your photo and job title', description: 'Your team sees them next to everything you write.', action: { label: 'Edit your profile', href: '#profile' } },
  { id: 'team', title: 'Invite your team', description: 'Projects are more use with the people you work with.', action: { label: 'Invite people', href: '#invite' } },
  { id: 'project', title: 'Create your first project', description: 'A project holds tasks, files and the talk about them.', action: { label: 'Create a project', href: '#new-project' } },
  { id: 'notifications', title: 'Choose your notifications', description: 'Pick what reaches you by email and what waits in the app.', action: { label: 'Open notification settings', href: '#notifications' } },
];

function load(key: string | undefined): Partial<OnboardingState> | null {
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    const s = raw ? (JSON.parse(raw) as { done?: unknown; hidden?: unknown } | null) : null;
    // Only the shape this page writes: anything else under the key (another script's value, an older shape) would
    // throw on every visit until the storage was cleared.
    return s && typeof s === 'object' ? { done: Array.isArray(s.done) ? s.done.filter((id): id is string => typeof id === 'string') : [], hidden: s.hidden === true } : null;
  } catch { return null; }
}
function save(key: string | undefined, state: OnboardingState) {
  if (!key) return;
  try { window.localStorage.setItem(key, JSON.stringify(state)); } catch { /* private mode or full: keeping it is a nicety */ }
}

const noChange = () => () => {};
const yes = () => true;
const no = () => false;

/** The first-run page: a skip link, a header, then main with the welcome, the setup checklist and an empty project list. */
/** The tour: three stops, each at the part of the page it explains. */
const TOUR: TourStep[] = [
  { target: '#setup-title', title: 'Your setup checklist', content: 'A few steps that get your workspace ready. Tick each one off as you go; we keep your place.' },
  { target: '#projects-title', title: 'Your projects', content: 'Each project holds a piece of work: its tasks, its files and the talk about them.' },
  { title: 'That’s the tour', content: 'Take it again any time from Take a quick tour at the top of this page.' },
];

export function Onboarding({ name = 'Ada', steps = demoSteps, initial, saveKey, onChange, dashboardHref = '#dashboard', loading = false, loadFailed = false, onRetry, online }: OnboardingProps) {
  const locale = useLocale();
  const start = (stored = true): OnboardingState => {
    const saved = (stored ? load(saveKey) : null) ?? initial ?? {};
    const ids = new Set(steps.map((s) => s.id));
    return { done: (saved.done ?? []).filter((id) => ids.has(id)), hidden: saved.hidden ?? false };
  };
  // Saved progress is read only in the browser: a server can't see it, so hydration draws the server's HTML first (no
  // mismatch) and the next render, before the page is painted, the saved progress.
  const inBrowser = React.useSyncExternalStore(noChange, yes, no);
  const [own, setState] = React.useState<OnboardingState | null>(null);
  const state = own ?? start(inBrowser);
  // The saved progress the app passes once loading ends replaces where it started.
  const [wasLoading, setWasLoading] = React.useState(loading);
  if (wasLoading !== loading) { setWasLoading(loading); if (!loading) setState(null); }
  // Another saveKey is another workspace: its own saved progress, not this one's.
  const [wasKey, setWasKey] = React.useState(saveKey);
  if (wasKey !== saveKey) { setWasKey(saveKey); setState(null); }
  const update = (next: OnboardingState) => { setState(next); save(saveKey, next); onChange?.(next); };
  const count = (n: number) => `${formatNumber(n, locale)} of ${formatNumber(steps.length, locale)} steps done`;
  // What's done, counted from the steps there are now: each once, and none that has been taken away.
  const doneIds = steps.map((s) => s.id).filter((x) => state.done.includes(x));
  const nextId = steps.find((s) => !state.done.includes(s.id))?.id;
  const finished = steps.length > 0 && doneIds.length === steps.length;

  const tick = (id: string, on: boolean) => {
    const done = steps.map((s) => s.id).filter((x) => (x === id ? on : state.done.includes(x)));
    update({ ...state, done });
    announce(done.length && done.length === steps.length ? `${count(done.length)}. You’re all set.` : count(done.length));
  };

  // After hiding or showing, focus goes to what took the place of the button that was pressed.
  const showButton = React.useRef<HTMLButtonElement | null>(null);
  const [touring, setTouring] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement | null>(null);
  const moved = React.useRef(false);
  React.useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    (state.hidden ? showButton.current : heading.current)?.focus();
  }, [state.hidden]);
  const setHidden = (hidden: boolean) => { moved.current = true; update({ ...state, hidden }); };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <AppHeader />
      <Container as="main" size="md" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">Your progress is kept on this device. Some steps need a connection.</OfflineBanner>
          <PageHeader title={`Welcome to Acme, ${name}`} description="A few steps, in any order. We keep your place."
            primary={{ label: 'Take a quick tour', icon: 'explore', variant: 'secondary', onSelect: () => setTouring(true) }} />
          <Tour open={touring} onOpenChange={setTouring} steps={TOUR} />

          {loadFailed ? <EmptyLoadFailed title="Couldn’t load your setup checklist" onRetry={onRetry} headingLevel={2} />
            : loading ? <Card><Skeleton shape="text" lines={6} label="Loading your setup checklist" /></Card> : (
          <section aria-labelledby="setup-title" className="flex flex-col gap-4">
            {state.hidden ? (
              <Card padding="sm" className="flex flex-row flex-wrap items-center justify-between gap-3">
                <Heading level={2} size="base" id="setup-title">Set up your workspace: {count(doneIds.length)}</Heading>
                <Button ref={showButton} variant="secondary" size="sm" onClick={() => setHidden(false)}>Show the checklist</Button>
              </Card>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Heading level={2} size="lg" id="setup-title" ref={heading} tabIndex={-1} className="outline-none">Set up your workspace</Heading>
                  <Button variant="ghost" size="sm" onClick={() => setHidden(true)}>Hide the checklist</Button>
                </div>
                {steps.length ? <Progress label="Setup progress" value={doneIds.length} max={steps.length} showValue tone={finished ? 'success' : 'primary'}
                  formatValue={(v) => count(v)} /> : null}
                {finished ? (
                  <Card>
                    <EmptyState icon="check_circle" size="sm" headingLevel={3} title="You’re all set"
                      description="Your workspace is ready. Everything here stays where you left it."
                      actions={<Button href={dashboardHref}>Go to your dashboard</Button>} />
                  </Card>
                ) : null}
                <Card padding="none">
                  <ol role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">
                    {steps.map((s) => {
                      const done = state.done.includes(s.id);
                      // One step at a time: the next one to do has the page's main button, the others wait their turn.
                      return (
                        <li key={s.id} className="flex min-w-0 items-start gap-3 p-4 wrap-anywhere" aria-labelledby={`step-${s.id}`}>
                          <Checkbox size="lg" checked={done} onCheckedChange={(on) => tick(s.id, on)} aria-label={`Mark “${s.title}” as done`} />
                          <div className="flex min-w-0 flex-1 flex-col items-start gap-x-4 gap-y-3 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Heading level={3} size="base" id={`step-${s.id}`} className={done ? 'text-fg-secondary' : undefined}>{s.title}</Heading>
                                {done ? <Badge tone="success">Done</Badge> : null}
                              </div>
                              <p className="m-0 text-sm text-fg-secondary">{s.description}</p>
                            </div>
                            <Button href={s.action.href} variant={done ? 'ghost' : s.id === nextId ? 'primary' : 'outline'} size="sm">{s.action.label}</Button>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </Card>
              </>
            )}
          </section>
          )}

          <section aria-labelledby="projects-title" className="flex flex-col gap-4">
            <Heading level={2} size="lg" id="projects-title">Your projects</Heading>
            <Card variant="filled">
              <EmptyState icon="folder_open" size="sm" headingLevel={3} title="No projects yet"
                description="A project holds a piece of work: its tasks, its files and the talk about them. Start with one you’re doing now."
                actions={<Button variant="outline" startIcon="add" href="#new-project">Create a project</Button>} />
            </Card>
          </section>
        </Stack>
      </Container>
    </div>
  );
}
