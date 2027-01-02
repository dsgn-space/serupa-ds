'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Card } from '../../components/Card/Card';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { IconTile } from '../../components/IconTile/IconTile';
import { Stack } from '../../components/Stack/Stack';

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Product', href: '#product' }, { label: 'What’s new', href: '#whats-new' }, { label: 'Help', href: '#help' }];

/* What's new: the product's changes, newest first, by month; what's new since your last visit marked; a filter by kind;
   and older months on request. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: each month is a heading, each change an article named by its own heading, with its date in a <time>.
   - 1.4.1: the kind (New, Improved, Fixed) is a word in a badge, never a color alone; so is "Since your last visit".
   - 4.1.3: the filter says how many changes it shows, in a status.
   - 2.4.3: Show older months moves focus to the first change it adds.
   Where the changes come from is the app's job: pass them, and when this person last looked. */

export type ChangeKind = 'new' | 'improved' | 'fixed';
export interface Change { id: string; date: string; kind: ChangeKind; title: string; body: string; href?: string | undefined }

export interface WhatsNewProps {
  changes?: Change[] | undefined;
  /** When this person last looked, as YYYY-MM-DD: later changes are marked. */
  lastSeen?: string | undefined;
  /** How many months show at first. Default: 2. */
  months?: number | undefined;
  /** Still loading: a placeholder shows instead of the changes. Default: false. */
  loading?: boolean | undefined;
  /** Loading failed: a "Couldn’t load what’s new" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: Change[] = [
  { id: 'c9', date: '2026-03-12', kind: 'new', title: 'Share a board with people outside your team', body: 'Send a link that lets them view or comment, and turn it off when you’re done.', href: '#sharing' },
  { id: 'c8', date: '2026-03-05', kind: 'improved', title: 'Search finds words in attachments', body: 'PDFs and documents you attach are searched too, a few minutes after they’re added.' },
  { id: 'c7', date: '2026-03-02', kind: 'fixed', title: 'Due dates no longer move a day in some time zones', body: 'Dates set west of UTC kept their day when the board was opened elsewhere.' },
  { id: 'c6', date: '2026-02-20', kind: 'new', title: 'Dark mode', body: 'Choose it in Settings, or follow your system.', href: '#appearance' },
  { id: 'c5', date: '2026-02-11', kind: 'improved', title: 'Faster boards with many cards', body: 'Boards with over a thousand cards open about twice as fast.' },
  { id: 'c4', date: '2026-01-28', kind: 'fixed', title: 'Pasting a list makes one card per line again', body: 'A change in January had put the whole list in one card.' },
  { id: 'c3', date: '2026-01-14', kind: 'new', title: 'Recurring cards', body: 'A card can come back every day, week or month, with its checklist reset.' },
];
const KINDS: Record<ChangeKind, { label: string; tone: 'success' | 'info' | 'warning'; icon: string }> = {
  new: { label: 'New', tone: 'success', icon: 'auto_awesome' },
  improved: { label: 'Improved', tone: 'info', icon: 'trending_up' },
  fixed: { label: 'Fixed', tone: 'warning', icon: 'build' },
};

/** Changes grouped by month ("2026-03"), newest month first and newest change first in each. */
export function byMonth(changes: Change[]) {
  const sorted = [...changes].sort((a, b) => b.date.localeCompare(a.date));
  const out: { month: string; changes: Change[] }[] = [];
  for (const c of sorted) {
    const m = c.date.slice(0, 7);
    if (out.at(-1)?.month === m) out.at(-1)!.changes.push(c);
    else out.push({ month: m, changes: [c] });
  }
  return out;
}

/** The What's new page: a skip link, a header, then main with the h1, the filter, and the changes by month. */
export function WhatsNew({ changes = demo, lastSeen = '2026-03-03', months = 2, loading = false, loadFailed = false, onRetry, online }: WhatsNewProps) {
  const locale = useLocale();
  const [kind, setKind] = React.useState<'all' | ChangeKind>('all');
  // How many months show at first and each press adds: at least one, whatever months says. The months a press added
  // are kept apart, so a new months prop shows at once.
  const step = Number.isFinite(months) && months >= 1 ? Math.floor(months) : 1;
  const [extra, setExtra] = React.useState(0);
  const shown = step + extra;
  const firstAdded = React.useRef<string | null>(null);
  const shownList = kind === 'all' ? changes : changes.filter((c) => c.kind === kind);
  const groups = byMonth(shownList);
  const visible = groups.slice(0, shown);
  const count = visible.reduce((n, g) => n + g.changes.length, 0);
  // Newer than the last visit: a day on either side is compared as a day, so a change from that day isn't new.
  const isNew = (d: string) => (d.length > 10 && lastSeen.length > 10 ? d > lastSeen : d.slice(0, 10) > lastSeen.slice(0, 10));
  const unseen = changes.filter((c) => isNew(c.date)).length;
  const monthName = (m: string) => formatDate(`${m}-01`, locale, { options: { month: 'long', year: 'numeric' } });
  const dayName = (d: string) => formatDate(d, locale, { options: { day: 'numeric', month: 'long' } });

  const more = () => {
    firstAdded.current = groups[shown]?.changes[0]?.id ?? null;
    setExtra((x) => x + step);
  };
  React.useEffect(() => {
    if (!firstAdded.current) return;
    document.getElementById(`change-${firstAdded.current}-title`)?.focus();
    firstAdded.current = null;
  }, [extra]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Boards" links={LINKS} current="What’s new" />
      <Container as="main" size="md" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These are the changes loaded before you went offline.</OfflineBanner>
          <PageHeader title="What’s new" description={loading || loadFailed ? undefined : !changes.length ? 'Nothing has changed yet. New changes show here first.' : unseen ? `${formatNumber(unseen, locale)} ${unseen === 1 ? 'change' : 'changes'} since your last visit, marked below.` : 'You’ve seen every change. New ones show here first.'} />
          {loadFailed ? <div className="pt-6"><EmptyLoadFailed title="Couldn’t load what’s new" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card className="mt-6"><Skeleton shape="text" lines={6} label="Loading what’s new" /></Card> : !changes.length ? null : (<>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
            <SegmentedControl aria-label="Show" value={kind} onValueChange={(v) => { setKind(v); setExtra(0); }}
              options={[{ value: 'all', label: 'All' }, { value: 'new', label: 'New' }, { value: 'improved', label: 'Improved' }, { value: 'fixed', label: 'Fixed' }]} />
            <p role="status" id="changes-count" className="m-0 text-sm text-fg-secondary">{`Showing ${formatNumber(count, locale)} ${count === 1 ? 'change' : 'changes'}`}</p>
          </div>
          <div className="flex flex-col gap-8 pt-6">
            {visible.map((g) => (
              <section key={g.month} aria-labelledby={`month-${g.month}`} className="flex flex-col gap-4">
                <h2 id={`month-${g.month}`} className="m-0 border-b border-separator pb-2 text-lg font-semibold">{monthName(g.month)}</h2>
                {g.changes.map((c) => (
                  <article key={c.id} aria-labelledby={`change-${c.id}-title`} className="grid gap-x-6 gap-y-2 py-2 sm:grid-cols-4">
                    <time dateTime={c.date} className="text-sm text-fg-secondary">{dayName(c.date)}</time>
                    <div className="flex min-w-0 items-start gap-4 sm:col-span-3">
                      <IconTile icon={KINDS[c.kind].icon} tone={KINDS[c.kind].tone} />
                      <div className="flex min-w-0 flex-col items-start gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={KINDS[c.kind].tone}>{KINDS[c.kind].label}</Badge>
                          {isNew(c.date) ? <Badge tone="primary" variant="outline">Since your last visit</Badge> : null}
                        </div>
                        <h3 id={`change-${c.id}-title`} tabIndex={-1} className="m-0 text-lg font-semibold outline-none">{c.title}</h3>
                        <p className="m-0 text-fg-secondary">{c.body}</p>
                        {c.href ? <Button size="sm" variant="secondary" endIcon="arrow_forward" href={c.href} aria-label={`Try it: ${c.title}`}>Try it</Button> : null}
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            ))}
            {!visible.length ? <p className="m-0 text-fg-secondary">No changes of this kind yet.</p> : null}
            {groups.length > shown ? <div><Button variant="outline" onClick={more}>Show older months</Button></div> : null}
          </div>
          </>)}
        </Stack>
      </Container>
    </div>
  );
}
