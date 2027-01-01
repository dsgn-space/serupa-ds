'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Avatar } from '../../components/Avatar/Avatar';
import { AvatarGroup } from '../../components/AvatarGroup/AvatarGroup';
import { Navbar, NavbarLink } from '../../components/Navbar/Navbar';
import { Card } from '../../components/Card/Card';
import { Badge, type BadgeTone } from '../../components/Badge/Badge';
import { Link } from '../../components/Link/Link';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Meter } from '../../components/Meter/Meter';
import { Progress } from '../../components/Progress/Progress';
import { Chart } from '../../components/Chart/Chart';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/Table/Table';
import { StatsRow, type Stat } from '../../blocks/StatsRow/StatsRow';
import { ActivityFeed, type ActivityEvent } from '../../blocks/ActivityFeed/ActivityFeed';
import { EmptyFirstRun, EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { useLocale } from '../../internal/provider';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Brand } from '../../blocks/AppHeader/AppHeader';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { FabMenu } from '../../components/FabMenu/FabMenu';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';
import { ANA, BUDI, CHEN, DEWI } from './dashboardPictures';

/* Dashboard: the page an account lands on. Key numbers, how much of the plan is used, the latest projects and what
   the team did, with skeletons while it loads and a first-run state before there's anything to show. For an app to
   copy. What it carries (WCAG 2.2):
   - 1.3.1: each part is a region named by its h2 (the numbers, Usage, Recent projects, Activity), so a screen reader
     can list them and jump to one. The numbers and the projects are a list and a table, not boxes of text.
   - 1.4.1: a change says "Up 12%" or "Down 3%" in words with its arrow (StatsRow); the storage meter says "almost
     full" in words when it turns amber, not by color alone.
   - 4.1.3: while the page loads, main says it's busy (aria-busy) and each part has one named skeleton, so a screen
     reader hears "Loading" once per part, not once per grey bar. Nothing moves focus when the data arrives.
   - 2.4.4: "All projects" and each project's name are links that say where they go.
   - 1.4.10: the parts stack in one column on a phone; the table scrolls inside its own box rather than the page.
   - First run: with no projects yet, the page says so and offers the one button that starts one, instead of a row of
     zeros and empty boxes.
   Fetching the numbers, and what each one counts, is the app's job: pass them as `data`, or `loading` until then. */

export interface RecentProject {
  name: string; href: string; status: string; updated: string;
  /** Who works on it: their faces, in a People column. Leave it out everywhere and the column isn't shown. */
  people?: readonly { name: string; avatar?: string | undefined }[] | undefined;
  /** The status badge's color: 'success' for running work, 'warning' for paused, 'neutral' (default) for the rest. Say the status in words too. */
  statusTone?: BadgeTone | undefined;
}
export interface DashboardData {
  /** The key numbers, two to four (StatsRow). */
  stats: readonly Stat[];
  /** Tasks opened and done each week, oldest first, for the chart. Leave it out and the chart isn't shown. */
  weekly?: { weeks: readonly string[]; opened: readonly (number | null)[]; done: readonly (number | null)[] } | undefined;
  /** Storage used and the plan's limit, in GB. */
  storage: { used: number; limit: number };
  /** A goal for the period: "Launch checklist", 3 of 5 done. */
  goal: { label: string; done: number; total: number };
  /** The latest projects, newest first: five is plenty. */
  projects: readonly RecentProject[];
  /** What the team did, newest first. */
  activity: readonly ActivityEvent[];
}

export interface DashboardProps {
  /** What the page shows. Default: a demo account. */
  data?: DashboardData | undefined;
  /** Shows skeletons in place of each part until the data arrives. */
  loading?: boolean | undefined;
  /** The numbers failed to load: a "Couldn’t load" message with Try again, which calls onRetry, in their place. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** The person's name, for the greeting. */
  name?: string | undefined;
  /** Their photo, in the Navbar. Without one, their initials. */
  avatar?: string | undefined;
  /** "New project" was pressed: in the header, or the first-run state. */
  onCreateProject?: (() => void) | undefined;
  /** "Invite someone" was picked in the Create button, on a phone. */
  onInvite?: (() => void) | undefined;
  /** "Upload a file" was picked in the Create button, on a phone. */
  onUpload?: (() => void) | undefined;
  /** Loads more activity. Return its promise, so the button shows it's busy. Without it, the demo pages through `data`. */
  onLoadMoreActivity?: (() => PromiseLike<unknown>) | undefined;
  /** With `onLoadMoreActivity`: false after the last page. */
  hasMoreActivity?: boolean | undefined;
  /** The rest loaded but the activity didn't: its card says so, with Try again, which calls onRetry. Default: false. */
  activityFailed?: boolean | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const day = (n: number) => new Date(Date.UTC(2026, 10, 6, 9) - n * 3600_000 * 5).toISOString();
const PEOPLE = [{ name: 'Ana Lima', avatar: ANA }, { name: 'Budi Santoso', avatar: BUDI }, { name: 'Chen Wei', avatar: CHEN }, { name: 'Dewi Lestari', avatar: DEWI }] as const;
const team = (...i: number[]) => i.map((n) => PEOPLE[n % 4]!);
const demo: DashboardData = {
  stats: [
    { label: 'Active projects', value: '12', change: { amount: '2', direction: 'up' }, trend: [7, 8, 8, 9, 10, 12] },
    { label: 'Tasks done', value: '148', change: { amount: '12%', direction: 'up' }, trend: [96, 110, 104, 121, 132, 148] },
    { label: 'Open issues', value: '23', change: { amount: '3%', direction: 'down', good: true }, trend: [31, 28, 29, 26, 24, 23] },
    { label: 'Spend', value: '$3,240', change: { amount: '8%', direction: 'up', good: false }, trend: [2700, 2850, 2790, 2940, 3000, 3240] },
  ],
  weekly: { weeks: ['Oct 5', 'Oct 12', 'Oct 19', 'Oct 26', 'Nov 2', 'Nov 9'], opened: [30, 34, 28, 36, 31, 38], done: [24, 29, 31, 30, 35, 40] },
  storage: { used: 8.6, limit: 10 },
  goal: { label: 'Launch checklist', done: 3, total: 5 },
  projects: [
    { name: 'Website redesign', href: '#website-redesign', status: 'Active', updated: '2026-11-06', people: team(0, 1, 2), statusTone: 'success' },
    { name: 'Billing migration', href: '#billing-migration', status: 'Active', updated: '2026-11-05', people: team(2, 3), statusTone: 'success' },
    { name: 'Help center', href: '#help-center', status: 'Paused', updated: '2026-11-03', people: team(3), statusTone: 'warning' },
    { name: 'Mobile app', href: '#mobile-app', status: 'Active', updated: '2026-11-02', people: team(0, 1, 2, 3), statusTone: 'success' },
    { name: 'Data export', href: '#data-export', status: 'Done', updated: '2026-10-30', people: team(1, 3) },
  ],
  activity: ([
    ['commented on', 'Website redesign'], ['closed', 'Issue 214'], ['created', 'Billing migration'], ['uploaded 3 files to', 'Help center'],
    ['invited Dewi Lestari to', 'Mobile app'], ['moved to Done', 'Data export'], ['commented on', 'Billing migration'], ['reopened', 'Issue 198'],
    ['renamed', 'Help center'], ['archived', 'Old brand kit'],
  ] satisfies Array<[string, string]>).map(([action, target], i) => ({
    id: `e${i}`, actor: PEOPLE[i % 4]!, action, target: { label: target, href: `#${target.toLowerCase().replace(/\s+/g, '-')}` }, date: day(i),
  })),
};

// "6 Nov 2026" in the reader's locale for "2026-11-06", read as that calendar day wherever the reader is; anything
// else as it came. The <time> keeps the ISO day in dateTime.
function shortDay(iso: string, locale: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return formatDate(iso, locale) || iso;
}

const PAGE = 4;
// In the provider's locale, as the days are, so the server's render and the browser's agree.
const gb = (n: number, locale: string) => `${formatNumber(n, locale, { maximumFractionDigits: 1 })} GB`;

/** The dashboard page: a skip link, a header, then main with the h1 and its parts. */
export function Dashboard({ data = demo, loading = false, loadFailed = false, onRetry, name = 'Ana', avatar = ANA, onCreateProject, onInvite, onUpload, onLoadMoreActivity, hasMoreActivity = false, activityFailed = false, online }: DashboardProps) {
  const locale = useLocale();
  const [shown, setShown] = React.useState(PAGE);
  const firstRun = !loading && !loadFailed && data.projects.length === 0;
  const events = onLoadMoreActivity ? data.activity : data.activity.slice(0, shown);
  const more = () => (onLoadMoreActivity ? onLoadMoreActivity() : Promise.resolve().then(() => setShown((n) => n + PAGE)));
  const { used, limit } = data.storage;
  const staffed = data.projects.some((p) => p.people?.length);

  return (
    <div className="min-h-screen bg-bg-sunken text-fg">
      <SkipLink />
      <Navbar brand={<Brand />} actions={<Avatar size="sm" name={name} src={avatar} />}>
        <NavbarLink href="#dashboard" current>Dashboard</NavbarLink>
        <NavbarLink href="#projects">Projects</NavbarLink>
        <NavbarLink href="#team">Team</NavbarLink>
      </Navbar>
      <Container as="main" size="xl" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">These numbers are from when the page loaded. They update when you’re back.</OfflineBanner>
          <PageHeader title={`Good morning, ${name}`} primary={firstRun ? undefined : { label: 'New project', icon: 'add', onSelect: () => onCreateProject?.() }} />
          {/* On a phone, Create sits under the thumb: a FabMenu with what people start from here. From md up it
              hides: New project is in the header, and the rest are on their own pages. */}
          {firstRun || loading || loadFailed ? null : (
            <FabMenu label="Create" icon="add" extended className="md:hidden" actions={[
              { label: 'New project', icon: 'create_new_folder', onSelect: () => onCreateProject?.() },
              { label: 'Invite someone', icon: 'person_add', onSelect: () => onInvite?.() },
              { label: 'Upload a file', icon: 'upload', onSelect: () => onUpload?.() },
            ]} />
          )}

          {loadFailed ? (
            <Card>
              <EmptyLoadFailed title="Couldn’t load your dashboard" onRetry={onRetry} headingLevel={2} />
            </Card>
          ) : firstRun ? (
            <Card>
              <EmptyFirstRun title="No projects yet" headingLevel={2} createLabel="New project" onCreate={() => onCreateProject?.()}
                description="A project holds the tasks, files and people for one piece of work. Start one, and its numbers show up here."
                learnHref="#guide" learnLabel="How projects work" />
            </Card>
          ) : (
            <>
              <StatsRow title="This month" period="vs last month" stats={data.stats} loading={loading} />

              {/* Two columns from lg: the work on one side, what surrounds it on the other, so neither leaves a gap. */}
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
              {data.weekly || loading ? (
                <section aria-labelledby="dash-weekly" className="flex min-w-0 flex-col gap-4">
                  <Heading level={2} size="lg" id="dash-weekly">Tasks each week</Heading>
                  <Card>
                    <Chart aria-label="Tasks each week" type="bar" height={200} categoryLabel="Week" loading={loading} loadingLabel="Loading: Tasks each week"
                      categories={loading ? [] : [...(data.weekly?.weeks ?? [])]}
                      series={loading ? [] : [{ name: 'Done', values: [...(data.weekly?.done ?? [])] }, { name: 'Opened', values: [...(data.weekly?.opened ?? [])] }]} />
                  </Card>
                </section>
              ) : null}
                <section aria-labelledby="dash-projects" className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <Heading level={2} size="lg" id="dash-projects">Recent projects</Heading>
                    <Link href="#projects">All projects</Link>
                  </div>
                  <Card padding="none" className="min-w-0 overflow-x-auto">
                    {loading ? (
                      <div className="p-4"><Skeleton shape="text" lines={5} label="Loading: Recent projects" /></div>
                    ) : (
                      <Table caption="Recent projects" hideCaption>
                        <TableHead><TableRow>
                          <TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell>{staffed ? <TableHeaderCell>People</TableHeaderCell> : null}<TableHeaderCell>Updated</TableHeaderCell>
                        </TableRow></TableHead>
                        <TableBody>{data.projects.map((p) => (
                          <TableRow key={p.href}>
                            <TableCell><Link href={p.href}>{p.name}</Link></TableCell>
                            <TableCell><Badge dot tone={p.statusTone ?? 'neutral'}>{p.status}</Badge></TableCell>
                            {staffed ? <TableCell>{p.people?.length ? <AvatarGroup size="xs" max={4} aria-label={`People on ${p.name}`}>{p.people.map((x) => <Avatar key={x.name} name={x.name} src={x.avatar} />)}</AvatarGroup> : null}</TableCell> : null}
                            <TableCell className="whitespace-nowrap"><time dateTime={p.updated}>{shortDay(p.updated, locale)}</time></TableCell>
                          </TableRow>
                        ))}</TableBody>
                      </Table>
                    )}
                  </Card>
                </section>
                </div>
                <div className="flex min-w-0 flex-col gap-6">
                <section aria-labelledby="dash-usage" className="flex min-w-0 flex-col gap-4">
                  <Heading level={2} size="lg" id="dash-usage">Usage</Heading>
                  <Card className="flex flex-col gap-4">
                    {loading ? <Skeleton shape="text" lines={4} label="Loading: Usage" /> : (
                      <>
                        <Meter label="Storage" showValue value={used} max={limit} high={limit * 0.8} optimum={0}
                          formatValue={(v, _, max) => `${gb(v, locale)} of ${gb(max, locale)}${max > 0 && v >= max * 0.8 ? ', almost full' : ''}`} />
                        <Progress label={data.goal.label} showValue value={data.goal.done} max={data.goal.total}
                          formatValue={(v) => `${formatNumber(v, locale)} of ${formatNumber(data.goal.total, locale)} done`} />   {/* the goal's own total: Progress counts a 0 as 100 */}
                        <Link href="#billing">Change plan</Link>
                      </>
                    )}
                  </Card>
                </section>
              {/* One shape loading and loaded, so the heading doesn't jump when the events arrive: the feed's own
                  skeleton rows (an avatar and two lines) stand in for the events. */}
              {activityFailed && !loading ? (
                <Card>
                  <section aria-labelledby="dash-activity" className="flex flex-col gap-4">
                    <Heading level={2} size="lg" id="dash-activity">Activity</Heading>
                    <EmptyLoadFailed size="sm" headingLevel={3} title="Couldn’t load the activity" description="The rest of the dashboard is up to date." onRetry={onRetry} />
                  </section>
                </Card>
              ) : <Card>
                <ActivityFeed events={events} loading={loading} headingSize="lg" onLoadMore={more} total={onLoadMoreActivity ? undefined : data.activity.length}
                  hasMore={onLoadMoreActivity ? hasMoreActivity : shown < data.activity.length} />
              </Card>}
                </div>
              </div>

            </>
          )}
        </Stack>
      </Container>
    </div>
  );
}
