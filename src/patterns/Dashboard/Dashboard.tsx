'use client';
import * as React from 'react';
import { ArrowDownward, ArrowUpward } from '../../material/icons';
import { Heading } from '../../components/Heading/Heading';
import { Avatar } from '../../components/Avatar/Avatar';
import { AvatarGroup } from '../../components/AvatarGroup/AvatarGroup';
import { Card } from '../../components/Card/Card';
import { Badge, type BadgeTone } from '../../components/Badge/Badge';
import { Link } from '../../components/Link/Link';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Icon } from '../../components/Icon/Icon';
import { Tab, TabList, TabPanel, Tabs } from '../../components/Tabs/Tabs';
import { Chart } from '../../components/Chart/Chart';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/Table/Table';
import { ActivityFeed, type ActivityEvent } from '../../blocks/ActivityFeed/ActivityFeed';
import { EmptyFirstRun, EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { useLocale } from '../../internal/provider';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';
import { Workspace } from '../../blocks/Workspace/Workspace';
import { ANA, BUDI, CHEN, DEWI } from './dashboardPictures';

/* Dashboard: the page an account lands on. The key numbers as tabs over one chart, each showing its own weeks, then the
   latest projects beside what the team did, with skeletons while it loads and a first-run state before there's anything
   to show. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: each part is a region named by its h2 (Overview, Recent projects, Activity), so a screen reader can list
     them and jump to one.
   - 1.3.1, 2.1.1, 4.1.2: the numbers are tabs: the arrow keys move between them, and the chart is the chosen one's panel.
   - 1.4.1: a change is an arrow with its amount, read as "Up 12%" or "Down 3%", not by color alone.
   - 1.1.1: the chart is a figure named by its number, with the same numbers as a table one press away (Chart).
   - 4.1.3: while the page loads, main says it's busy (aria-busy) and each part has one named skeleton, so a screen
     reader hears "Loading" once per part, not once per grey bar. Nothing moves focus when the data arrives.
   - 2.4.4: "All projects" and each project's name are links that say where they go.
   - 1.4.10: the parts stack in one column on a phone, where the tabs and the table scroll in their own boxes.
   - First run: with no projects yet, the page says so and offers the one button that starts one, instead of a row of
     zeros and empty boxes.
   Fetching the numbers, and what each one counts, is the app's job: pass them as `data`, or `loading` until then. */

/** A key number: a tab over the chart, and the chart of its weeks. */
export interface Metric {
  /** What it counts: "Tasks done". */
  label: string;
  /** The number now, formatted: "148". */
  value: string;
  /** How it changed since the period before. `good` says whether that's good news: by default, up is. */
  change?: { amount: string; direction: 'up' | 'down'; good?: boolean | undefined } | undefined;
  /** One value a week, in the order of `weeks`. null leaves a gap. */
  values: readonly (number | null)[];
  /** Turns a value into words on the chart: (v) => "$3,240". Default: the locale's number. */
  format?: ((value: number) => string) | undefined;
}
export interface RecentProject {
  name: string; href: string; status: string; updated: string;
  /** Who works on it: their faces, in a People column. Leave it out everywhere and the column isn't shown. */
  people?: readonly { name: string; avatar?: string | undefined }[] | undefined;
  /** The status badge's color: 'success' for running work, 'warning' for paused, 'neutral' (default) for the rest. Say the status in words too. */
  statusTone?: BadgeTone | undefined;
}
export interface DashboardData {
  /** The weeks along the chart, oldest first: "Oct 5". */
  weeks: readonly string[];
  /** The key numbers, two to four: each a tab over the chart. */
  metrics: readonly Metric[];
  /** The latest projects, newest first: five is plenty. */
  projects: readonly RecentProject[];
  /** What the team did, newest first: the first five show. */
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
  /** Their whole name, at the bottom of the sidebar. */
  fullName?: string | undefined;
  /** Their photo, in the Navbar. Without one, their initials. */
  avatar?: string | undefined;
  /** "New project" was pressed: in the header, or the first-run state. */
  onCreateProject?: (() => void) | undefined;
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
  weeks: ['Oct 5', 'Oct 12', 'Oct 19', 'Oct 26', 'Nov 2', 'Nov 9'],
  metrics: [
    { label: 'Tasks done', value: '189', change: { amount: '12%', direction: 'up' }, values: [24, 29, 31, 30, 35, 40] },
    { label: 'Active projects', value: '12', change: { amount: '20%', direction: 'up' }, values: [7, 8, 8, 9, 10, 12] },
    { label: 'Open issues', value: '23', change: { amount: '3%', direction: 'down', good: true }, values: [31, 28, 29, 26, 24, 23] },
    { label: 'Spend', value: '$3,240', change: { amount: '8%', direction: 'up', good: false }, values: [2700, 2850, 2790, 2940, 3000, 3240], format: (v) => `$${v.toLocaleString('en-US')}` },
  ],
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

const SHOWN = 5;

// A number, its name over it and its change beside it. The arrow is drawn; a screen reader hears "Up" or "Down".
function MetricTab({ label, value, change }: Metric) {
  const good = change && (change.good ?? change.direction === 'up');
  return (
    <span className="flex flex-col items-start gap-1">
      <span className="text-sm">{label}</span>{' '}
      <span className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-fg tabular-nums">{value}</span>{' '}
        {change ? <span className={`inline-flex items-center text-xs ${good ? 'text-fg-success' : 'text-fg-danger'}`}><Icon icon={change.direction === 'up' ? ArrowUpward : ArrowDownward} size="xs" /><span className="sr-only">{change.direction === 'up' ? 'Up' : 'Down'} </span>{change.amount}</span> : null}
      </span>
    </span>
  );
}

/** The dashboard page: the app’s frame, then main with the h1 and its parts. */
export function Dashboard({ data = demo, loading = false, loadFailed = false, onRetry, fullName = 'Ana Lima', avatar = ANA, onCreateProject, activityFailed = false, online }: DashboardProps) {
  const locale = useLocale();
  const firstRun = !loading && !loadFailed && data.projects.length === 0;
  const staffed = data.projects.some((p) => p.people?.length);

  return (
    <Workspace current="Dashboard" person={{ name: fullName, detail: 'Acme Design', src: avatar }} busy={loading && !loadFailed}>
        <Stack gap={8}>
          <OfflineBanner online={online} placement="inline">These numbers are from when the page loaded. They update when you’re back.</OfflineBanner>
          <PageHeader title="Dashboard" primary={firstRun ? undefined : { label: 'New project', icon: 'add', onSelect: () => onCreateProject?.() }} />
          {loadFailed ? (
            <EmptyLoadFailed title="Couldn’t load your dashboard" onRetry={onRetry} headingLevel={2} />
          ) : firstRun ? (
            <EmptyFirstRun title="No projects yet" headingLevel={2} createLabel="New project" onCreate={() => onCreateProject?.()}
              description="Create your first project to start tracking progress."
              learnHref="#guide" learnLabel="How projects work" />
          ) : (
            <>
              {loading || data.metrics.length ? (
                <section aria-labelledby="dash-overview">
                  <h2 id="dash-overview" className="sr-only">Overview</h2>
                  <Card padding="none" className="min-w-0">
                    {loading ? <div className="p-5"><Skeleton shape="text" lines={8} label="Loading: Overview" /></div> : (
                      <Tabs defaultValue={data.metrics[0]!.label}>
                        <TabList aria-label="Key numbers" className="gap-0">
                          {data.metrics.map((m) => <Tab key={m.label} value={m.label} className="h-auto min-w-40 flex-1 justify-start px-5 py-4 text-start"><MetricTab {...m} /></Tab>)}
                        </TabList>
                        {data.metrics.map((m) => (
                          <TabPanel key={m.label} value={m.label}>
                            <Chart className="p-5" aria-label={m.label} hideLegend height={240} categoryLabel="Week" formatValue={m.format} categories={[...data.weeks]} series={[{ name: m.label, values: [...m.values] }]} />
                          </TabPanel>
                        ))}
                      </Tabs>
                    )}
                  </Card>
                </section>
              ) : null}

              <div className="grid grid-cols-1 items-start gap-x-12 gap-y-8 lg:grid-cols-3">
                <section aria-labelledby="dash-projects" className="flex min-w-0 flex-col gap-4 lg:col-span-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <Heading level={2} size="lg" id="dash-projects">Recent projects</Heading>
                    <Link href="#projects" underline="hover" className="text-sm">All projects</Link>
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
                            <TableCell><Link href={p.href} underline="hover" className="font-medium">{p.name}</Link></TableCell>
                            <TableCell><Badge dot tone={p.statusTone ?? 'neutral'}>{p.status}</Badge></TableCell>
                            {staffed ? <TableCell>{p.people?.length ? <AvatarGroup size="xs" max={4} aria-label={`People on ${p.name}`}>{p.people.map((x) => <Avatar key={x.name} name={x.name} src={x.avatar} />)}</AvatarGroup> : null}</TableCell> : null}
                            <TableCell className="whitespace-nowrap"><time dateTime={p.updated}>{shortDay(p.updated, locale)}</time></TableCell>
                          </TableRow>
                        ))}</TableBody>
                      </Table>
                    )}
                  </Card>
                </section>
                {/* One shape loading and loaded, so the heading doesn't jump when the events arrive. */}
                <ActivityFeed events={data.activity.slice(0, SHOWN)} loading={loading} loadingCount={SHOWN} headingSize="lg" loadFailed={activityFailed && !loading} onRetry={onRetry} />
              </div>
            </>
          )}
        </Stack>
    </Workspace>
  );
}
