'use client';
import * as React from 'react';
import { CreditCardOff, Database, Notifications as NotificationsIcon, Settings } from '../../material/outlined';
import { Avatar } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import { IconButton } from '../../components/IconButton/IconButton';
import { IconTile } from '../../components/IconTile/IconTile';
import { Badge } from '../../components/Badge/Badge';
import { List, ListItem, ListVirtualItems } from '../../components/List/List';
import { NotificationCenter, type NotificationItem } from '../../components/NotificationCenter/NotificationCenter';
import { RelativeTime } from '../../components/RelativeTime/RelativeTime';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { Workspace } from '../../blocks/Workspace/Workspace';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';
import { ANA, BUDI } from './notificationsPictures';

/* Notifications: a bell beside the app's name that opens the recent ones in a drawer, and a full inbox page with a filter,
   mark as read and mark all as read. Both read the same list. For an app to copy. What it carries (WCAG 2.2):
   - 4.1.2, 1.3.1: the bell is named with its count ("Notifications, 3 unread"), so the number is heard, not only seen.
   - 1.4.1: an unread notification says "Unread" in words to a screen reader, besides the dot before it and its bolder
     title, which are what make it stand out at a glance (the same dot and weight as the drawer's).
   - 1.1.1: the face or icon at a row's start says at a glance who or what it's about; the title says it in words, so
     it's a picture only.
   - 1.3.1, 2.4.6: they're grouped by day under a heading each (Today, Yesterday, Earlier), up to 30 of them; a longer
     list is one that scrolls, and draws only the rows in view.
   - 4.1.3, 3.3.3: a failed load says so once, in the list's place, with Try again (EmptyLoadFailed).
   - 4.1.3: while they load, the count says "Loading notifications" and the list is busy, with placeholder rows.
   - 4.1.3: the count above the list is a status, so marking one read or changing the filter is said politely.
   - 2.4.3: marking one read on the page takes its button away (and, under "Unread", the notification too), so focus
     goes to the next unread one's button, or the heading when none are left; after Mark all as read it goes to the
     heading. Never to the top of the page. In the drawer, focus stays in the drawer.
   - People choose what interrupts them: "Notification settings" sits by the heading (in More actions on a phone), and the empty state links there
     too (the Ethical design rule: turning notifications off takes no more steps than turning them on).
   Storing what's read is the app's job: onMarkRead and onMarkAllRead hear it. */

/** A notification, with what its row starts with: who did it, or an icon for what happened. */
export interface InboxItem extends NotificationItem {
  /** Who it's from: their photo, or their initials without one. */
  person?: { name: string; photo?: string | undefined } | undefined;
  /** An icon for what happened, when it's from nobody. Default: one for its tone. */
  icon?: React.ComponentProps<typeof IconTile>['icon'] | undefined;
  /** The one thing to do about it, when there is one: "Update card". */
  action?: { label: string; href: string } | undefined;
}

export interface NotificationsProps {
  /** The notifications, newest first. Default: a demo account's. */
  items?: readonly InboxItem[] | undefined;
  /** One was marked read. */
  onMarkRead?: ((id: string) => void) | undefined;
  /** All were marked read. */
  onMarkAllRead?: (() => void) | undefined;
  /** The notifications failed to load: a "Couldn’t load" message with Try again, which calls onRetry, in their place. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** The notifications are on their way: placeholder rows, and the count says "Loading notifications". Default: false. */
  loading?: boolean | undefined;
  /** Where "Notification settings" leads: the page where people choose which notifications they get. Default: "#settings-notifications". */
  settingsHref?: string | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

// Times are minutes before the page loaded, so they read the same whenever the page is drawn.
const now = Date.now();
const ago = (minutes: number) => now - minutes * 60_000;
const demo: InboxItem[] = [
  { id: 'n1', title: 'Ana Lima mentioned you in Website redesign', description: '“Can you check the new pricing copy?”', tone: 'info', time: ago(5), person: { name: 'Ana Lima', photo: ANA } },
  { id: 'n2', title: 'Your export is ready', description: 'projects-october.csv, 2.4 MB', tone: 'success', time: ago(42), icon: 'file_download_done', action: { label: 'Download', href: '#export' } },
  { id: 'n3', title: 'A payment failed', description: 'The card ending 4242 was declined. Update it to keep your plan.', tone: 'danger', time: ago(180), icon: CreditCardOff, action: { label: 'Update card', href: '#billing' } },
  { id: 'n4', title: 'Budi Santoso joined the team', tone: 'info', time: ago(60 * 20), read: true, person: { name: 'Budi Santoso', photo: BUDI } },
  { id: 'n5', title: 'Storage is almost full', description: '8.6 GB of 10 GB used.', tone: 'warning', time: ago(60 * 23), read: true, icon: Database },
];

const ICONS = { neutral: NotificationsIcon, info: 'info', success: 'check_circle', warning: 'warning', danger: 'error' } as const;

type Filter = 'all' | 'unread';

/** The notifications page: the app's frame with the bell, then main with the inbox. */
const ROW = 72;   // a notification's height in px, about: for the rows not drawn yet
const FEW = 30;   // up to this many, the page shows them all and scrolls itself

// The days the notifications fall on, by the visitor's clock: read only in the browser, so the server's page hydrates.
const DAY_NAMES = ['Today', 'Yesterday', 'Earlier'] as const;
const startOfToday = () => new Date().setHours(0, 0, 0, 0);
const never = () => () => {};
const noDay = () => null;
const dayOf = (time: number | Date | undefined, today: number) => {
  const t = Number(time ?? now), before = new Date(today);
  before.setDate(before.getDate() - 1);
  return t >= today ? 0 : t >= Number(before) ? 1 : 2;
};

export function Notifications({ items = demo, onMarkRead, onMarkAllRead, settingsHref = '#settings-notifications', loading = false, loadFailed = false, onRetry, online }: NotificationsProps) {
  const locale = useLocale();
  // Marked read here, on top of what the items say, so items that arrive later (after loading) keep their own.
  const [read, setRead] = React.useState<ReadonlySet<string>>(() => new Set());
  const [filter, setFilter] = React.useState<Filter>('all');
  const [open, setOpen] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const focusTo = React.useRef<string | null>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const all = items.map((n) => ({ ...n, read: !!n.read || read.has(n.id) }));
  const today = React.useSyncExternalStore(never, startOfToday, noDay);
  const unread = all.filter((n) => !n.read).length;
  const shown = filter === 'unread' ? all.filter((n) => !n.read) : all;

  // The next unread row can be far out of view, and so not drawn (ListVirtualItems draws only the rows in view): the
  // list scrolls to where it should be, a frame at a time, until its button is there to take focus. If it never
  // comes, the heading takes focus, never the page.
  const reach = (id: string, at: number, tries: number) => {
    const button = document.getElementById(`read-${id}`), box = list.current;
    if (button) { button.focus(); return; }
    const drawn = box ? [...box.querySelectorAll<HTMLElement>(':scope > li[data-index]')] : [];
    if (!box || at < 0 || !drawn.length || !tries) { heading.current?.focus(); return; }
    const near = Number(drawn[0]!.dataset.index) > at ? drawn[0]! : drawn[drawn.length - 1]!;
    box.scrollTop += near.getBoundingClientRect().top - box.getBoundingClientRect().top + (at - Number(near.dataset.index)) * ROW;
    requestAnimationFrame(() => reach(id, at, tries - 1));
  };
  // every render: a focus asked for by a handler (focusTo) moves once the render it caused is on screen.
  React.useEffect(() => {
    const to = focusTo.current;
    focusTo.current = null;
    if (to === 'heading') heading.current?.focus();
    else if (to) reach(to, shown.findIndex((n) => n.id === to), 10);
  });

  // onPage: pressed on the page, whose button goes away with it; the drawer keeps focus itself.
  const markRead = (id: string, onPage?: boolean) => {
    if (onPage) {
      const at = shown.findIndex((n) => n.id === id);
      const next = shown.slice(at + 1).find((n) => !n.read) || shown.slice(0, at).reverse().find((n) => !n.read);
      focusTo.current = next ? next.id : 'heading';
    }
    setRead((r) => new Set(r).add(id));
    onMarkRead?.(id);
  };
  const markAll = (onPage?: boolean) => {
    if (onPage) focusTo.current = 'heading';
    setRead(new Set(items.map((n) => n.id)));
    onMarkAllRead?.();
  };
  const row = (n: InboxItem) => (
    <ListItem key={n.id}
      // The drawer's unread dot, then who or what it's about (and room for the dot on read ones, so they line up).
      leading={<span className="flex items-center gap-2"><span className={'srp-notification-center__dot' + (n.read ? ' invisible' : '')} aria-hidden="true" />
        {n.person ? <Avatar name={n.person.name} src={n.person.photo} alt="" /> : <IconTile shape="circle" tone={n.tone ?? 'neutral'} icon={n.icon ?? ICONS[n.tone ?? 'neutral']} />}</span>}
      title={<span className={n.read ? undefined : 'font-semibold'}>{n.title}{n.read ? null : <span className="sr-only">. Unread</span>}</span>}
      description={n.action ? <span className="flex flex-col items-start gap-2">{n.description}<Button variant="outline" href={n.action.href}>{n.action.label}</Button></span> : n.description}
      // The time in a column of its own, short, so the ages line up; room for the check on read ones.
      trailing={<span className="flex flex-col items-end gap-1 sm:flex-row sm:items-center"><RelativeTime date={n.time ?? now} format="narrow" className="text-xs whitespace-nowrap text-fg-secondary" />
        {n.read ? <span className="hidden size-8 sm:block" /> : <IconButton id={`read-${n.id}`} icon="check" label={typeof n.title === 'string' ? `Mark as read: ${n.title}` : 'Mark as read'} onClick={() => markRead(n.id, true)} />}</span>} />
  );
  const listName = filter === 'unread' ? 'Unread notifications' : 'All notifications';
  const bellName = unread ? `Notifications, ${formatNumber(unread, locale)} unread` : 'Notifications';

  return (
    <Workspace actions={(
      <Button variant="ghost" startIcon={NotificationsIcon} aria-label={bellName} onClick={() => setOpen(true)}>
        {unread ? <Badge count={unread} /> : null}
      </Button>
    )}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">These are the notifications loaded before you went offline. New ones show when you’re back.</OfflineBanner>
          <PageHeader title="Notifications" headingRef={heading}
            secondary={[{ label: 'Notification settings', icon: Settings, href: settingsHref }]} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl aria-label="Show" value={filter} onValueChange={setFilter}
              options={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }]} />
            <div className="flex flex-wrap items-center gap-3">
            <p role="status" className="m-0 text-sm text-fg-secondary">{loadFailed ? '' : loading ? 'Loading notifications' : unread ? `${formatNumber(unread, locale)} unread` : 'All caught up'}</p>
            <Button variant="outline" startIcon="done_all" disabled={loading || loadFailed || !unread}
              disabledReason={loading || loadFailed ? 'Your notifications haven’t loaded' : 'Everything is read'} onClick={() => markAll(true)}>Mark all as read</Button>
            </div>
          </div>
          {loadFailed ? (
            <EmptyLoadFailed title="Couldn’t load your notifications" onRetry={onRetry} headingLevel={2} />
          ) : loading ? (
            // Placeholder rows the shape of a notification; the status above says it's loading, so they're pictures only.
            <ul role="list" aria-busy="true" aria-label="All notifications" className="m-0 flex list-none flex-col gap-4 rounded-lg border border-separator bg-bg-raised p-4">
              {[0, 1, 2].map((i) => <li key={i}><Skeleton shape="text" size="sm" lines={2} label="" /></li>)}
            </ul>
          ) : !items.length ? (
            <EmptyState icon={NotificationsIcon} title="No notifications yet" headingLevel={2}
              description="Mentions, updates and alerts will appear here."
              actions={<Button variant="outline" href={settingsHref}>Choose what you hear about</Button>} />
          ) : shown.length ? (
            // A few show whole. ListVirtualItems: a year of them draws only the rows in view, in a box that scrolls by
            // keyboard, and each row still says where it is ("5 of 1,200").
            shown.length > FEW || today == null ? (
              <List ref={list} variant="card" divided aria-label={listName}>
                {shown.length <= FEW ? shown.map(row) : <ListVirtualItems count={shown.length} itemKey={(i) => shown[i]!.id} estimatedItemHeight={ROW} renderItem={(i) => row(shown[i]!)} />}
              </List>
            ) : DAY_NAMES.map((name, d) => {
              const those = shown.filter((n) => dayOf(n.time, today) === d);
              return those.length ? (
                <section key={name} aria-label={name} className="flex flex-col gap-3">
                  <h2 className="m-0 text-lg font-semibold">{name}</h2>
                  <List variant="card" divided aria-label={`${listName}, ${name.toLowerCase()}`}>{those.map(row)}</List>
                </section>
              ) : null;
            })
          ) : (
            <p className="m-0 rounded-lg border border-separator bg-bg-raised p-6 text-center text-fg-secondary">No unread notifications. You’re all caught up.</p>
          )}
        </Stack>
      <NotificationCenter items={all.slice(0, 5)} open={open} onOpenChange={setOpen} onMarkRead={(id) => markRead(id)} onMarkAllRead={() => markAll()} />
    </Workspace>
  );
}
