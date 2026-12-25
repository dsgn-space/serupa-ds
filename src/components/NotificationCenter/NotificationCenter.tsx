'use client';
import * as React from 'react';
import { cn, domId, hasContent, omit, oneOf, useIsoLayoutEffect } from '../../internal/cn';
import { named } from '../../internal/component';
import { useSettings } from '../../internal/provider';
import { Drawer, type DrawerProps } from '../Drawer/Drawer';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Tooltip } from '../Tooltip/Tooltip';
import { Icon } from '../Icon/Icon';
import { RelativeTime } from '../RelativeTime/RelativeTime';
import { watchToasts, type ToastTone } from '../Toast/Toast';
import * as icons from '../../material/builtin';
import type { IconData } from '../../material/types';
import { en as words } from './labels';

/** One notification in the list. */
export interface NotificationItem {
  /** Unique in the list; a toast's id when it came from one. */
  id: string;
  /** The main line. */
  title: React.ReactNode;
  /** A muted line under it. */
  description?: React.ReactNode | undefined;
  /** 'neutral' (default, no icon), 'info', 'success', 'warning' or 'danger', as a toast's. */
  tone?: ToastTone | undefined;
  /** When it happened, shown as "5 minutes ago". */
  time?: Date | number | undefined;
  /** Whether it's been read. Unread ones have a dot, bolder titles and a "Mark as read" button. */
  read?: boolean | undefined;
}

// DrawerProps with four of them closed off, not an Omit<>, which costs every project's type check more (types.mjs).
export interface NotificationCenterProps extends DrawerProps {
  /** The drawer's title. Default: "Notifications" (labels.notificationCenter). */
  title?: React.ReactNode | undefined;
  /** Not taken: the list is the drawer's content. */
  description?: never | undefined;
  /** Not taken: the footer holds "Mark all as read" and "Clear all". */
  footer?: never | undefined;
  /** Not taken: the list is the drawer's content. */
  children?: never | undefined;
  /** Not taken: there's nothing to edit, so nothing to lose. */
  unsaved?: never | undefined;
  /** The notifications, newest first: useToastHistory().items, or your own. */
  items: NotificationItem[];
  /** Called with an unread one's id when its "Mark as read" is chosen. Without it, there's no button. */
  onMarkRead?: ((id: string) => void) | undefined;
  /** Called when "Mark all as read" in the footer is chosen; the button shows while one is unread. Without it, there's no button. */
  onMarkAllRead?: (() => void) | undefined;
  /** Called when "Clear all" in the footer is chosen; the button shows while the list has any. Without it, there's no button. */
  onClear?: (() => void) | undefined;
  /** What shows with no notifications. Default: "No notifications yet" (labels.noNotifications). */
  emptyText?: React.ReactNode | undefined;
  /** Where people choose which notifications they get. Given, the footer starts with a "Notification settings" link
   *  (labels.notificationSettings) to it, so someone who gets too many can turn some off from here. */
  settingsHref?: string | undefined;
}

export interface ToastHistoryOptions {
  /** The most kept; older ones drop off the end. Default: 50. */
  limit?: number | undefined;
}

/** What useToastHistory returns. */
export interface ToastHistory {
  /** The toasts shown since it mounted, newest first, unread until marked read. */
  items: NotificationItem[];
  /** How many are unread, for a badge on the button that opens the NotificationCenter. */
  unread: number;
  /** Marks one read, or every one with no id. */
  markRead: (id?: string) => void;
  /** Empties the list. */
  clear: () => void;
}

/* useToastHistory: every toast() shown while it's mounted, newest first and unread, with the time it was shown. A
   toast replaced by id (toast.promise's "Saving…" → "Saved") stays one entry with the newer words, and a repeat
   ("×3") moves it back to the top, unread. Call it once, in the layout that renders the NotificationCenter. */
/** Records the toasts shown while it's mounted, for a NotificationCenter: { items, unread, markRead, clear }. */
export function useToastHistory(options?: ToastHistoryOptions): ToastHistory {
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const limit = Math.max(1, Math.floor(options && options.limit && options.limit > 0 ? options.limit : 50));
  React.useEffect(() => watchToasts((t) => {
    const time = Date.now();   // when it was shown, not when React gets to the update
    setItems((l) => [{ id: t.id, title: t.title, description: t.description, tone: t.tone, time: time, read: false }, ...l.filter((x) => x.id !== t.id)].slice(0, limit));
  }), [limit]);
  const markRead = React.useCallback((id?: string) => setItems((l) => l.map((x) => (id == null || x.id === id ? Object.assign({}, x, { read: true }) : x))), []);
  const clear = React.useCallback(() => setItems([]), []);
  return { items, unread: items.filter((x) => !x.read).length, markRead, clear };
}

const ICONS: Record<ToastTone, IconData | null> = { neutral: null, info: icons.Info, success: icons.CheckCircle, warning: icons.Warning, danger: icons.Error };
const TONES: readonly ToastTone[] = ['neutral', 'info', 'success', 'warning', 'danger'];

function NotificationCenterRender({ ref, ...props }: NotificationCenterProps & React.RefAttributes<HTMLDialogElement>) {
  const labels = useSettings(words).labels;
  const base = domId('srp-nc', React.useId());
  // The Drawer's own props are named below, so its other attributes (id, aria-*) pass through in rest.
  const rest = omit(props, { title: 1, description: 1, footer: 1, children: 1, items: 1, onMarkRead: 1, onMarkAllRead: 1, onClear: 1, emptyText: 1, settingsHref: 1, className: 1, open: 1, defaultOpen: 1, onOpenChange: 1,
    placement: 1, size: 1, modal: 1, closeButton: 1, closeLabel: 1, closeOnBackdrop: 1, swipeToClose: 1, initialFocus: 1, finalFocus: 1, unsaved: 1, snapPoints: 1, snap: 1, defaultSnap: 1, onSnapChange: 1 } as const);
  const emptyText = props.emptyText;
  const { items, onMarkRead, onMarkAllRead, onClear } = props;
  // Each footer button only while it has something to do: "Mark all as read" while one is unread, "Clear all" while
  // the list has any (GR176). The one chosen may go away with it, so focus moves on (see below) instead of dropping.
  const markAll = !!onMarkAllRead && items.some((n) => !n.read), clear = !!onClear && items.length > 0;
  const clearButton = React.useRef<HTMLButtonElement | null>(null);
  const fromFooter = React.useRef(false);
  // "Clear all" can't be undone, so it asks first, in the footer: the question, a destructive "Clear all" that does it,
  // and "Keep them", which has focus, so a second Enter or a stray tap doesn't empty the list.
  const [asking, setAsking] = React.useState(false);
  const keep = React.useRef<HTMLButtonElement | null>(null);
  const askId = base + '-ask';
  useIsoLayoutEffect(() => { if (asking) keep.current?.focus(); }, [asking]);
  // The list emptied some other way while it asked, or the app closed it: the question goes with it, in this render,
  // not an effect after, so it isn't still asking when it opens again.
  if (asking && (!clear || props.open === false)) setAsking(false);
  // One answer per question: a second press of the destructive "Clear all" before the render clears nothing more.
  const answered = React.useRef(false);
  const ask = () => { answered.current = false; setAsking(true); };
  const onOpenChange: typeof props.onOpenChange = (open, details) => { if (!open) setAsking(false); props.onOpenChange?.(open, details); };
  const footer = asking && clear ? <>
    <p className="srp-notification-center__ask" id={askId}>{labels.clearNotificationsConfirm}</p>
    <Button destructive variant="outline" size="sm" onClick={() => { if (answered.current) return; answered.current = true; fromFooter.current = true; setAsking(false); onClear?.(); }}>{labels.clearNotifications}</Button>
    <Button ref={keep} variant="ghost" size="sm" aria-describedby={askId} onClick={() => { setAsking(false); requestAnimationFrame(() => clearButton.current?.focus()); }}>{labels.keepNotifications}</Button>
  </> : markAll || clear || props.settingsHref ? <>
    {props.settingsHref ? <Button className="srp-notification-center__settings" href={props.settingsHref} variant="link" size="sm">{labels.notificationSettings}</Button> : null}
    {markAll ? <Button variant="ghost" size="sm" onClick={() => { fromFooter.current = true; onMarkAllRead?.(); }}>{labels.markAllRead}</Button> : null}
    {clear ? <Button ref={clearButton} variant="ghost" size="sm" onClick={ask}>{labels.clearNotifications}</Button> : null}
  </> : null;
  // The row focus is in, if any. When the app takes that row away (an inbox that hides read ones, so "Mark as read"
  // removes the row it just focused), focus goes to the row now in its place, else the last, else the empty line,
  // instead of dropping to the page.
  const list = React.useRef<HTMLUListElement | null>(null);
  const none = React.useRef<HTMLParagraphElement | null>(null);
  const at = React.useRef(-1);
  const rowOf = (t: EventTarget | null) => { const l = list.current, li = t instanceof Element ? t.closest('li') : null; return l && li && li.parentElement === l ? Array.prototype.indexOf.call(l.children, li) : -1; };
  useIsoLayoutEffect(() => {
    if (fromFooter.current) {
      fromFooter.current = false;
      const active = document.activeElement;
      if (!active || active === document.body || !active.isConnected) (clearButton.current || list.current?.firstElementChild as HTMLElement | null || none.current)?.focus();
      return;
    }
    if (at.current < 0) return;
    const active = document.activeElement, l = list.current;
    if (active && active !== document.body && active.isConnected) { at.current = rowOf(active); return; }
    const rows = l ? l.children : null;
    const to = (rows && rows.length ? rows[Math.min(at.current, rows.length - 1)] : none.current) as HTMLElement | null;
    at.current = -1;
    if (to) to.focus();
    // asking too: "Clear all" confirmed against an app that empties the list later still keeps focus in the drawer.
  }, [items, asking]);
  return (
    <Drawer {...rest} ref={ref} className={cn('srp-notification-center', props.className)} open={props.open} defaultOpen={props.defaultOpen} onOpenChange={onOpenChange}
      placement={props.placement} size={props.size} modal={props.modal} closeButton={props.closeButton} closeLabel={props.closeLabel} closeOnBackdrop={props.closeOnBackdrop} swipeToClose={props.swipeToClose} initialFocus={props.initialFocus} finalFocus={props.finalFocus}
      snapPoints={props.snapPoints} snap={props.snap} defaultSnap={props.defaultSnap} onSnapChange={props.onSnapChange}
      title={hasContent(props.title) ? props.title : labels.notificationCenter} footer={footer}>
      {items.length ? (
        <ul role="list" className="srp-notification-center__list" ref={list}
          onFocus={(e) => { at.current = rowOf(e.target); fromFooter.current = false; }} onBlur={(e) => {
            // Focus went elsewhere, or to the page from a row still there (a click on nothing): a row taken away later
            // isn't the one focus is in. A row being removed is the effect's to follow.
            if (e.relatedTarget ? !e.currentTarget.contains(e.relatedTarget) : e.target.isConnected) at.current = -1;
          }}>
          {items.map((n, i) => {
            const tone = oneOf(TONES, n.tone, 'neutral'), icon = ICONS[tone], titleId = base + '-' + i;
            return (
              // Focusable from script only: "Mark as read" goes away once chosen, and focus stays on its row.
              <li key={n.id} tabIndex={-1} className={cn('srp-notification-center__item', 'srp-notification-center__item--' + tone)} data-tone={tone} data-read={n.read ? '' : undefined}>
                {icon ? <span className="srp-notification-center__icon" aria-hidden="true"><Icon icon={icon} /></span> : null}
                <div className="srp-notification-center__content">
                  <p className="srp-notification-center__title">
                    {n.read ? null : <span className="srp-visually-hidden">{labels.unreadNotification + ': '}</span>}
                    <span id={titleId}>{n.title}</span>
                  </p>
                  {hasContent(n.description) ? <p className="srp-notification-center__description">{n.description}</p> : null}
                  {n.time != null ? <RelativeTime className="srp-notification-center__time" date={n.time} format="short" /> : null}
                </div>
                {n.read ? null : <span className="srp-notification-center__dot" aria-hidden="true" />}
                {/* Every unread row has one, so it's described by its row's title: "Mark as read, button, Invoice paid" (TF4).
                    IconButton leaves its own tooltip out when it's described, so this one shows its name on hover and focus. */}
                {!n.read && onMarkRead ? <Tooltip content={labels.markRead} role="label"><IconButton icon={icons.Check} label={labels.markRead} hideTitle aria-describedby={titleId} size="sm" onClick={(e) => { e.currentTarget.closest('li')?.focus(); onMarkRead(n.id); }} /></Tooltip> : null}
              </li>
            );
          })}
        </ul>
      ) : <p className="srp-notification-center__empty" ref={none} tabIndex={-1}>{emptyText != null ? emptyText : labels.noNotifications}</p>}
    </Drawer>
  );
}

/* NotificationCenter: a Drawer listing past notifications, newest first: each with its tone icon, title,
   description and time, and unread ones with a dot, a bolder title and "Mark as read". The footer has "Mark all as
   read" and "Clear all". Feed it useToastHistory() for the toasts already shown, or your own list. */
/** A drawer of past notifications with read states: feed it useToastHistory() or your own list. */
export const NotificationCenter = /* @__PURE__ */ named('NotificationCenter', NotificationCenterRender);
