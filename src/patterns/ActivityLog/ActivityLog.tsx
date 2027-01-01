'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Field } from '../../components/Field/Field';
import { Select } from '../../components/Select/Select';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { LoadMore } from '../../components/LoadMore/LoadMore';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell, TableLoadingRows } from '../../components/Table/Table';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed, EmptyNoResults } from '../../blocks/EmptyStates/EmptyStates';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { FormattedDate } from '../../components/FormattedDate/FormattedDate';
import { useLocale } from '../../internal/provider';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';
import { ANA, BUDI, CHEN, DEWI } from './activityLogPictures';

/* Activity log: what people did in a workspace, newest first, with a search, a type filter, more on request, and an
   export. For an app to copy, as the record admins check after something changes. What it carries (WCAG 2.2):
   - 1.3.1: the events are a table with a caption, so each cell is read with its column ("What happened", "Type", "When").
   - 1.3.1, 1.4.1: each event says what happened in a sentence ("changed Chen Wei's role to Admin"), and its type in
     words beside it, not only by color.
   - 4.1.3: how many events match is a status, so a search or a filter is said politely; Load more says what it added
     and keeps focus on its button.
   - 3.3.3: a search with no matches says so, with a way back to everything; a failed load says so, with Try again.
   - The time is the reader's locale's date and time, with the exact moment in <time dateTime>.
   Fetching and exporting are the app's job: events is what it has, and onExport gets the events that match. */

export type ActivityKind = 'members' | 'billing' | 'security' | 'projects';
export interface ActivityEvent {
  id: string;
  /** When it happened: a time in ms or an ISO string. */
  time: number | string;
  /** Who did it. */
  actor: string;
  /** Their photo. Without one, their initials. */
  avatar?: string | undefined;
  /** What they did, as the rest of a sentence after their name: "changed Chen Wei's role to Admin". */
  action: string;
  kind: ActivityKind;
}

export interface ActivityLogProps {
  /** The events, newest first. Default: a demo workspace's. */
  events?: readonly ActivityEvent[] | undefined;
  /** How many show at first, and how many more each Load more adds. Default: 8. */
  pageSize?: number | undefined;
  /** Export was pressed: the events that match the search and filter, newest first. */
  onExport?: ((events: ActivityEvent[]) => void) | undefined;
  /** The events are on their way: a busy table with placeholder rows, named once ("Loading activity"). Default: false. */
  loading?: boolean | undefined;
  /** The events failed to load: a "Couldn’t load the activity log" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const KINDS: { value: ActivityKind; label: string; icon: string }[] = [
  { value: 'members', label: 'Members', icon: 'group' }, { value: 'billing', label: 'Billing', icon: 'credit_card' },
  { value: 'security', label: 'Security', icon: 'shield' }, { value: 'projects', label: 'Projects', icon: 'folder' },
];
const kindOf = (k: ActivityKind) => KINDS.find((x) => x.value === k)!;
const kindLabel = (k: ActivityKind) => kindOf(k).label;

// Times are hours before 9:00 UTC on 12 November 2026, so the demo reads the same whenever it's drawn.
const at = (hours: number) => Date.UTC(2026, 10, 12, 9) - hours * 3600_000;
const demo: ActivityEvent[] = [
  { id: 'e1', time: at(1), actor: 'Ana Lima', avatar: ANA, action: 'changed Chen Wei’s role to Admin', kind: 'members' },
  { id: 'e2', time: at(3), actor: 'Budi Santoso', avatar: BUDI, action: 'turned on two-step verification', kind: 'security' },
  { id: 'e3', time: at(5), actor: 'Ana Lima', avatar: ANA, action: 'invited fay@example.com as a Viewer', kind: 'members' },
  { id: 'e4', time: at(9), actor: 'Chen Wei', avatar: CHEN, action: 'created the project Website redesign', kind: 'projects' },
  { id: 'e5', time: at(26), actor: 'Ana Lima', avatar: ANA, action: 'changed the plan from Starter to Team', kind: 'billing' },
  { id: 'e6', time: at(30), actor: 'Dewi Lestari', avatar: DEWI, action: 'signed out of Firefox on a Windows PC', kind: 'security' },
  { id: 'e7', time: at(49), actor: 'Budi Santoso', avatar: BUDI, action: 'deleted the project Old landing page', kind: 'projects' },
  { id: 'e8', time: at(52), actor: 'Ana Lima', avatar: ANA, action: 'removed Eko Prasetyo from the team', kind: 'members' },
  { id: 'e9', time: at(75), actor: 'Ana Lima', avatar: ANA, action: 'updated the card to Visa ending 4242', kind: 'billing' },
  { id: 'e10', time: at(98), actor: 'Chen Wei', avatar: CHEN, action: 'renamed the project Brand refresh to Website redesign', kind: 'projects' },
  { id: 'e11', time: at(120), actor: 'Dewi Lestari', avatar: DEWI, action: 'changed their password', kind: 'security' },
];

/** The events whose person or action holds every word of the query, and whose type is kind (or any). */
export function matchEvents(events: readonly ActivityEvent[], query: string, kind: ActivityKind | 'all'): ActivityEvent[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return events.filter((e) => (kind === 'all' || e.kind === kind)
    && words.every((w) => `${e.actor} ${e.action}`.toLocaleLowerCase().includes(w)));
}

/** The activity page: a skip link, a header, then main with the h1, the search and filter, and the events. */
export function ActivityLog({ events = demo, pageSize = 8, onExport, loading = false, loadFailed = false, onRetry, online }: ActivityLogProps) {
  const locale = useLocale();
  const [query, setQuery] = React.useState('');
  const [kind, setKind] = React.useState<ActivityKind | 'all'>('all');
  // Pages shown, not rows: a new pageSize takes effect at once.
  const [pages, setPages] = React.useState(1);
  const found = React.useMemo(() => matchEvents(events, query, kind), [events, query, kind]);   // not again for Load more
  const rows = found.slice(0, pages * pageSize);
  const search = React.useRef<HTMLInputElement>(null);
  const filtered = !!query.trim() || kind !== 'all';
  // A new search or filter starts from the first page again.
  const refine = (f: () => void) => { f(); setPages(1); };
  const count = loading ? 'Loading activity' : `${formatNumber(found.length, locale)} ${found.length === 1 ? 'event' : 'events'}`;

  return (
    <div className="min-h-screen bg-bg-sunken text-fg">
      <SkipLink />
      <AppHeader />
      <Container as="main" size="lg" className="py-8 outline-none" id="main">
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">These are the events loaded before you went offline. New ones show when you’re back.</OfflineBanner>
          <PageHeader title="Activity log" description="What people did in this workspace, newest first. Kept for a year."
            primary={onExport && !loading && !loadFailed ? { label: 'Export', icon: 'download', variant: 'secondary', onSelect: () => onExport(found) } : undefined} />
          {loadFailed ? <EmptyLoadFailed title="Couldn’t load the activity log" onRetry={onRetry} headingLevel={2} /> : <>
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Search the log" className="min-w-0 grow basis-60">
                <SearchInput ref={search} value={query} onChange={(e) => refine(() => setQuery(e.target.value))} onClear={() => refine(() => setQuery(''))} clearLabel="Clear the search" />
              </Field>
              <Field label="Type" className="w-44">
                <Select value={kind} onChange={(e) => refine(() => setKind(e.target.value as ActivityKind | 'all'))}
                  options={[{ value: 'all', label: 'All types' }, ...KINDS.map(({ value, label }) => ({ value, label }))]} />
              </Field>
            </div>
            <p role="status" className="m-0 text-sm text-fg-secondary">{count}</p>

            {loading ? (
              <Table caption="Events" hideCaption loading>
                <TableHead><TableRow><TableHeaderCell>What happened</TableHeaderCell><TableHeaderCell>Type</TableHeaderCell><TableHeaderCell>When</TableHeaderCell></TableRow></TableHead>
                <TableLoadingRows columns={3} rows={5} label="" />
              </Table>
            ) : !events.length ? (
              <EmptyState icon="history" title="Nothing has happened yet" headingLevel={2}
                description="When people join, change settings or edit projects, it’s recorded here." />
            ) : !found.length ? (
              <EmptyNoResults query={query.trim() || kindLabel(kind as ActivityKind)} headingLevel={2}
                title={(q) => (query.trim() ? `No events match “${q}”` : `No ${q.toLowerCase()} events`)}
                description="Try other words, or another type." onClearFilters={() => {
                  refine(() => { setQuery(''); setKind('all'); });
                  search.current?.focus();   // the button goes with the empty state: focus goes back to the search
                }} />
            ) : <>
              <Table caption="Events" hideCaption>
                <TableHead><TableRow><TableHeaderCell>What happened</TableHeaderCell><TableHeaderCell>Type</TableHeaderCell><TableHeaderCell>When</TableHeaderCell></TableRow></TableHead>
                <TableBody>{rows.map((e) => (
                  <TableRow key={e.id}>
                    {/* No nowrap: the day and the time each keep to one line (FormattedDate), so on a phone the time goes
                        under the day. One unbroken "Nov 12, 2026, 8:00 AM" took half the screen and pushed the sentence out of it. */}
                    <TableCell>
                      <span className="flex items-center gap-3">
                        <Avatar size="sm" name={e.actor} src={e.avatar} alt="" className="hidden sm:inline-flex" />
                        <span className="min-w-0"><span className="font-medium">{e.actor}</span> {e.action}</span>
                      </span>
                    </TableCell>
                    <TableCell><Badge startIcon={kindOf(e.kind).icon}>{kindLabel(e.kind)}</Badge></TableCell>
                    <TableCell className="text-fg-secondary"><FormattedDate value={e.time} timeStyle="short" /></TableCell>
                  </TableRow>
                ))}</TableBody>
              </Table>
              <LoadMore onLoadMore={() => setPages((p) => p + 1)} hasMore={rows.length < found.length}
                count={rows.length} total={found.length} endText={filtered || found.length > pageSize ? 'That’s every event' : null} />
            </>}
          </>}
        </Stack>
      </Container>
    </div>
  );
}
