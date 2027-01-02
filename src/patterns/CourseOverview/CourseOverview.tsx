'use client';
import * as React from 'react';
import { Home, MenuBook, School, WorkspacePremium } from '../../material/outlined';
import { Accordion, AccordionItem } from '../../components/Accordion/Accordion';
import { Badge } from '../../components/Badge/Badge';
import { Avatar } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Link } from '../../components/Link/Link';
import { Progress } from '../../components/Progress/Progress';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Duration } from '../../components/Duration/Duration';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';
import { LENA } from './courseOverviewPictures';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';

/* Course overview: a course's modules and lessons, how far you are, where to carry on, and marking lessons done.
   For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: each module is a heading that opens its lessons, and says how many are done; the lessons are an
     ordered list, each a link with how long it takes.
   - 1.3.1, 4.1.3: progress is a progress bar named "Course progress", its value in words ("4 of 12 lessons"),
     and a change to it is said.
   - 2.4.4: Continue names the lesson it opens; once every lesson is done, it's the certificate instead.
   - 4.1.2: each lesson's checkbox, before its title, is named by the lesson ("Done: Kerning").
   - 2.4.3: the module with the next lesson starts open, so its lessons are where Tab goes.
   Saving progress is the app's job: onDoneChange gets the lesson and whether it's done. */

export interface Lesson { id: string; title: string; minutes: number }
export interface CourseModule { id: string; title: string; lessons: Lesson[] }

export interface CourseOverviewProps {
  /** The course's name. */
  title?: string | undefined;
  /** What people will be able to do at the end, in a sentence or two. */
  description?: string | undefined;
  /** Who teaches it. */
  teacher?: string | undefined;
  /** The teacher’s picture. Left out, their initials show. */
  teacherPhoto?: string | undefined;
  /** The modules in order, each with its lessons. */
  modules?: CourseModule[] | undefined;
  /** The ids of the lessons done so far. */
  defaultDone?: string[] | undefined;
  /** Saves a lesson as done or not. */
  onDoneChange?: ((lessonId: string, done: boolean) => void) | undefined;
  /** The lessons are still loading: a placeholder in their place. Default: false. */
  loading?: boolean | undefined;
  /** The lessons failed to load: a "Couldn’t load the course" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads them again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoModules: CourseModule[] = [
  { id: 'm1', title: 'Seeing type', lessons: [
    { id: 'l1', title: 'Welcome, and what you need', minutes: 4 },
    { id: 'l2', title: 'Anatomy of a letter', minutes: 12 },
    { id: 'l3', title: 'Serif, sans and the rest', minutes: 15 },
  ] },
  { id: 'm2', title: 'Setting text', lessons: [
    { id: 'l4', title: 'Size and line length', minutes: 18 },
    { id: 'l5', title: 'Leading', minutes: 10 },
    { id: 'l6', title: 'Kerning and tracking', minutes: 14 },
    { id: 'l7', title: 'Practice: a page of a book', minutes: 45 },
  ] },
  { id: 'm3', title: 'Pairing and hierarchy', lessons: [
    { id: 'l8', title: 'Pairing two typefaces', minutes: 16 },
    { id: 'l9', title: 'Headings that lead', minutes: 13 },
    { id: 'l10', title: 'Final project: a poster', minutes: 90 },
  ] },
];

/** How many lessons are done of how many, and the first one not done (null when every one is). */
export function courseProgress(modules: CourseModule[], done: string[]) {
  const all = modules.flatMap((m) => m.lessons), isDone = new Set(done);   // one lookup a lesson, not a scan
  const next = all.find((l) => !isDone.has(l.id)) ?? null;
  return { done: all.filter((l) => isDone.has(l.id)).length, total: all.length, next, nextModule: modules.find((m) => m.lessons.includes(next!))?.id ?? null };
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Home', href: '#home', icon: Home },
  { label: 'Your courses', href: '#courses', icon: School },
  { label: 'Library', href: '#library', icon: MenuBook },
  { label: 'Certificates', href: '#certificates', icon: WorkspacePremium },
] }];

/** The course page: the app’s frame, then main with the h1, progress, Continue, and the modules. */
export function CourseOverview({ title = 'Typography for the screen', description = 'Learn to choose, set and pair typefaces that read well on any screen.',
  teacher = 'Lena Vogel', teacherPhoto = teacher === 'Lena Vogel' ? LENA : undefined, modules = demoModules, defaultDone = ['l1', 'l2', 'l3', 'l4'], onDoneChange, loading = false, loadFailed = false, onRetry, online }: CourseOverviewProps) {
  const locale = useLocale();
  const num = (n: number) => formatNumber(n, locale);
  const [done, setDone] = React.useState(defaultDone);
  const p = courseProgress(modules, done), isDone = new Set(done);
  const [open, setOpen] = React.useState<string[]>(p.nextModule ? [p.nextModule] : []);
  // Modules that arrive after a first render with none (loaded later) open the one with the next lesson, once.
  const [seeded, setSeeded] = React.useState(!!p.nextModule);
  if (!seeded && p.nextModule) { setSeeded(true); setOpen([p.nextModule]); }
  const total = <Duration value={modules.flatMap((m) => m.lessons).reduce((a, l) => a + l.minutes, 0)} unit="minute" />;
  const lessonsWords = (d: number, t: number) => `${num(d)} of ${num(t)} ${t === 1 ? 'lesson' : 'lessons'}`;

  const mark = (id: string, on: boolean) => {
    const next = on ? [...done, id] : done.filter((d) => d !== id);
    setDone(next);
    onDoneChange?.(id, on);
    const after = courseProgress(modules, next);
    announce(after.next ? `${lessonsWords(after.done, after.total)} done.` : 'Every lesson done. Your certificate is ready.');
  };

  return (
    <Workspace current="Your courses" product="Acme Learning" nav={PLACES} busy={loading && !loadFailed}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">This is your progress as it was when the page loaded. Lessons need a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Your courses', href: '#courses' }, { label: title }]} title={title} description={description} />
          {loadFailed ? <div className="pt-6"><EmptyLoadFailed title="Couldn’t load the course" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card className="mt-6"><Skeleton shape="text" lines={6} label="Loading the course" /></Card>
            : !p.total ? <div className="pt-6"><EmptyState icon={School} title="No lessons yet" headingLevel={2}
                description="Lessons will appear here once they’re published." /></div> : (<>
          <div className="flex flex-col gap-6 pt-6">
            <p className="m-0 flex flex-wrap items-center gap-2 text-fg-secondary">
              <Avatar name={teacher} src={teacherPhoto} alt="" size="sm" />
              <span className="min-w-0 wrap-anywhere">With {teacher} · {num(p.total)} {p.total === 1 ? 'lesson' : 'lessons'} · {total}</span>
            </p>
            <Card className="flex flex-col gap-4">
              <Progress label="Course progress" value={p.done} max={p.total} showValue tone={p.next ? 'primary' : 'success'}
                formatValue={(v, m) => lessonsWords(v, m)} />
              {p.next ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <p className="m-0 min-w-0"><span className="block text-sm text-fg-secondary">Up next</span><span className="text-lg font-semibold">{p.next.title}</span></p>
                  </div>
                  <Button href={`#lesson-${p.next.id}`} aria-label={`Continue: ${p.next.title}`}>Continue</Button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <p className="m-0 font-semibold">You’ve finished every lesson.</p>
                  </div>
                  <Button href="#certificate">Get your certificate</Button>
                </div>
              )}
            </Card>
            <Accordion selectionMode="multiple" value={open} onValueChange={setOpen} headingLevel={2} variant="card">
              {modules.map((m, mi) => {
                const d = m.lessons.filter((l) => isDone.has(l.id)).length;
                return (
                  <AccordionItem key={m.id} value={m.id} title={<span className="flex flex-wrap items-baseline gap-x-3">
                    <span>{num(mi + 1)}. {m.title}</span>
                    <span className="text-sm font-normal text-fg-secondary">{!m.lessons.length ? 'No lessons yet' : d === m.lessons.length ? 'Done' : lessonsWords(d, m.lessons.length)}</span>
                  </span>}>
                    <ol role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">
                      {m.lessons.map((l) => (
                        <li key={l.id} className="flex items-center gap-3 py-3">
                          <Checkbox aria-label={`Done: ${l.title}`} checked={isDone.has(l.id)} onCheckedChange={(on) => mark(l.id, on)} />
                          <span className="flex min-w-0 grow flex-wrap items-center gap-x-2">
                            <Link href={`#lesson-${l.id}`} underline="hover" className="font-medium">{l.title}</Link>
                            {l.id === p.next?.id ? <Badge tone="primary">Up next</Badge> : null}
                          </span>
                          <span className="shrink-0 text-sm tabular-nums text-fg-secondary"><Duration value={l.minutes} unit="minute" /></span>
                        </li>
                      ))}
                    </ol>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
          </>)}
        </Stack>
    </Workspace>
  );
}
