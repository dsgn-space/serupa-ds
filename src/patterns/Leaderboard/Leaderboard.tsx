'use client';
import * as React from 'react';
import { Group, Leaderboard as LeaderboardIcon, Trophy } from '../../material/outlined';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/Table/Table';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Card } from '../../components/Card/Card';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Icon } from '../../components/Icon/Icon';
import { Stack } from '../../components/Stack/Stack';
import { MEDALS } from './medals';
import { ANA, CHEN, DEWI, KOFI, LENA, SARA } from './leaderboardPictures';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';

/* Leaderboard: who's ahead this week, this month or of all time, where you are, and who's moving. For an app to copy.
   What it carries (WCAG 2.2):
   - 1.3.1: the board is a table with a caption; each row's name is its row header, so every cell is read with it.
   - 1.3.1: a tie shares its place, said as "Joint 3rd" to a screen reader, and its medal or number is drawn for the eye.
   - 1.4.1: your row says "You" in a badge, as well as being shaded; a move up or down is said in words ("Up 2"),
     never only an arrow or a color.
   - 4.1.3: switching the period says which period the board shows.
   - 1.3.2: when you're outside the top places, your row follows them after a row that says how many are between.
   Scoring is the app's job: pass the people and their points for each period. */

export type Period = 'week' | 'month' | 'all';
export interface Player { id: string; name: string; photo?: string | undefined; points: Record<Period, number>; moved?: Partial<Record<Period, number>> | undefined }

export interface LeaderboardProps {
  /** Everyone in it, with their points. The page puts them in order. */
  players?: Player[] | undefined;
  /** Your id. */
  me?: string | undefined;
  /** How many places show before yours. Default: 5. */
  top?: number | undefined;
  /** Still loading: a placeholder shows instead of the board. Default: false. */
  loading?: boolean | undefined;
  /** Loading failed: a "Couldn’t load the leaderboard" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const P = (id: string, name: string, week: number, month: number, all: number, moved: Partial<Record<Period, number>> = {}, photo?: string): Player => ({ id, name, photo, points: { week, month, all }, moved });
const demo: Player[] = [
  P('dewi', 'Dewi Lestari', 420, 1630, 18210, { week: 1, month: 0 }, DEWI),
  P('chen', 'Chen Wei', 410, 1720, 20480, { week: -1, month: 2 }, CHEN),
  P('sara', 'Sara Haddad', 380, 1490, 15020, { week: 3 }, SARA),
  P('kofi', 'Kofi Mensah', 380, 1210, 9900, { week: 0, month: -1 }, KOFI),
  P('lena', 'Lena Vogel', 300, 1490, 12040, { week: -2 }, LENA),
  P('tomas', 'Tomás Ruiz', 260, 980, 8800),
  P('eko', 'Eko Prasetyo', 240, 900, 7700, { week: 1 }),
  P('maya', 'Maya Chen', 200, 870, 6100),
  P('ana', 'Ana Lima', 150, 640, 4300, { week: -1, month: 1 }, ANA),
];
const PERIODS: { value: Period; label: string; long: string }[] = [
  { value: 'week', label: 'This week', long: 'this week' },
  { value: 'month', label: 'This month', long: 'this month' },
  { value: 'all', label: 'All time', long: 'of all time' },
];

/** Players by points for a period, highest first, with their place; equal points share a place. */
export function rank(players: Player[], period: Period) {
  const sorted = [...players].sort((a, b) => b.points[period] - a.points[period] || a.name.localeCompare(b.name));
  return sorted.map((p, i) => {
    const place = sorted.findIndex((q) => q.points[period] === p.points[period]) + 1;
    const joint = sorted.filter((q) => q.points[period] === p.points[period]).length > 1;
    return { ...p, place, joint, index: i };
  });
}

/** "1st", "2nd", "3rd", "11th", "22nd". */
export function ordinal(n: number) {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${s}`;
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Today', href: '#today', icon: 'directions_walk' },
  { label: 'Challenges', href: '#challenges', icon: Trophy },
  { label: 'Friends', href: '#friends', icon: Group },
  { label: 'History', href: '#history', icon: 'bar_chart' },
] }];

/** How many places someone moved: an arrow and the words. */
function Moved({ by, words, short }: { by: number; words: string; short: string }) {
  return (
    <span className="flex items-center gap-1 whitespace-nowrap">
      <Icon name={by > 0 ? 'arrow_upward' : by < 0 ? 'arrow_downward' : 'remove'} size="sm" className={by > 0 ? 'text-success' : by < 0 ? 'text-danger' : undefined} />
      {/* On a phone the arrow and the number, so the table fits; the words are still there for a screen reader. */}
      <span className="sr-only">{words}</span>
      <span aria-hidden="true" className="sm:hidden">{short}</span>
      <span aria-hidden="true" className="hidden sm:inline">{words}</span>
    </span>
  );
}

/** The leaderboard page: the app’s frame, then main with the h1, the period, and the board. */
export function Leaderboard({ players = demo, me = 'ana', top = 5, loading = false, loadFailed = false, onRetry, online }: LeaderboardProps) {
  const locale = useLocale();
  const num = (n: number) => formatNumber(n, locale);
  const [period, setPeriod] = React.useState<Period>('week');
  const ranked = rank(players, period);
  const mine = ranked.find((r) => r.id === me);
  const shown = ranked.slice(0, top);
  const apart = mine && mine.index >= top ? mine : null;
  const between = apart ? apart.index - top : 0;
  const long = PERIODS.find((p) => p.value === period)!.long;
  const placeWords = (r: (typeof ranked)[number]) => `${r.joint ? 'Joint ' : ''}${num(r.place)}${ordinal(r.place).slice(String(r.place).length)}`;
  const movedWords = (m: number | undefined) => (!m ? 'No change' : m > 0 ? `Up ${num(m)}` : `Down ${num(-m)}`);

  const row = (r: (typeof ranked)[number]) => (
    <TableRow key={r.id} selected={r.id === me}>
      <TableCell className="whitespace-nowrap">
        {/* The medal or the number for the eye, "Joint 3rd" for a screen reader. */}
        <span className="sr-only">{placeWords(r)}</span>
        <span aria-hidden="true" className="flex size-8 items-center justify-center font-medium tabular-nums">
          {MEDALS[r.place - 1] ? <img src={MEDALS[r.place - 1]} alt="" className="size-7" /> : num(r.place)}
        </span>
      </TableCell>
      <TableHeaderCell scope="row" className="font-normal">
        <span className="flex items-center gap-3">
          <Avatar name={r.name} src={r.photo} alt="" />
          <span className="flex min-w-0 flex-wrap items-center gap-x-2">
            <span className="min-w-0 text-base font-medium wrap-break-word">{r.name}</span>
            {r.id === me ? <Badge tone="primary">You</Badge> : null}
          </span>
        </span>
      </TableHeaderCell>
      <TableCell align="end" className="text-base font-semibold tabular-nums">{num(r.points[period])}</TableCell>
      <TableCell className="text-fg-secondary">{period === 'all' ? '' : <Moved by={r.moved?.[period] ?? 0} words={movedWords(r.moved?.[period])} short={r.moved?.[period] ? num(Math.abs(r.moved[period])) : ''} />}</TableCell>
    </TableRow>
  );

  return (
    <Workspace current="Challenges" product="Acme Steps" nav={PLACES} busy={loading && !loadFailed}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These scores are from when the page loaded. They update when you’re back.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Challenges', href: '#challenges' }, { label: 'Leaderboard' }]} title="Leaderboard"
            description={loading || loadFailed || !players.length ? undefined : mine ? `You’re ${placeWords(mine).toLowerCase()} of ${num(players.length)} ${long}, with ${num(mine.points[period])} ${mine.points[period] === 1 ? 'point' : 'points'}.` : `${num(players.length)} ${players.length === 1 ? 'person' : 'people'} taking part.`} />
          {loadFailed ? <div className="pt-6"><EmptyLoadFailed title="Couldn’t load the leaderboard" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card className="mt-6"><Skeleton shape="text" lines={6} label="Loading the leaderboard" /></Card>
            : !players.length ? <div className="pt-6"><EmptyState icon={LeaderboardIcon} title="No scores yet" headingLevel={2}
                description="Log your steps to start earning points." /></div> : (<>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
            <SegmentedControl aria-label="Period" value={period} onValueChange={setPeriod} options={PERIODS.map(({ value, label }) => ({ value, label }))} />
            <p role="status" id="board-period" className="sr-only">Showing points {long}</p>
          </div>
          <div className="pt-6">
            <Table caption={`Leaderboard, points ${long}`} hideCaption>
              <TableHead><TableRow>
                <TableHeaderCell className="w-20">Place</TableHeaderCell>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell align="end">Points</TableHeaderCell>
                <TableHeaderCell>{period === 'all' ? <span className="sr-only">Change</span> : 'Change'}</TableHeaderCell>
              </TableRow></TableHead>
              <TableBody>
                {shown.map(row)}
                {apart ? (
                  <>
                    {between ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-sm text-fg-secondary">{`${num(between)} more ${between === 1 ? 'member' : 'members'}`}</TableCell>
                      </TableRow>
                    ) : null}
                    {row(apart)}
                  </>
                ) : null}
              </TableBody>
            </Table>
          </div>
          </>)}
        </Stack>
    </Workspace>
  );
}
