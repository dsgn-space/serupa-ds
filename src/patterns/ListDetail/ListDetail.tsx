'use client';
import * as React from 'react';
import { flushSync } from 'react-dom';
import { Avatar } from '../../components/Avatar/Avatar';
import { IconTile } from '../../components/IconTile/IconTile';
import { Workspace } from '../../blocks/Workspace/Workspace';
import { ANA, BUDI, CHEN, DEWI } from './listDetailPictures';
import { Stack } from '../../components/Stack/Stack';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { List, ListItem } from '../../components/List/List';
import { Splitter } from '../../components/Splitter/Splitter';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { withViewTransition } from '../../internal/viewTransition';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';

/* List and detail: a list of messages beside the one that's open, in two panes on a wide screen and one at a time on
   a phone. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: the list and the open message are regions named by their headings; the open item is aria-current.
   - 1.4.10: on a narrow screen the panes don't squeeze side by side: the list shows, choosing one shows it alone
     with "Back to messages", and nothing scrolls sideways.
   - 3.2.3: on a phone, the browser's or the system's Back from a message returns to the list, as "Back to messages"
     does, rather than leaving the page: opening a message adds a history entry (with no new address).
   - 2.4.3: on a phone, opening a message puts focus on its heading, and Back puts it on the message it came from,
     still marked as open, so the place in the list is never lost. On a wide screen focus stays in the list.
   - 2.1.1: the panes' divider is a Splitter, moved with the arrow keys as well as by dragging.
   - 4.1.3: while the messages load, the list's pane shows placeholder rows, busy and named once ("Loading messages").
   - 4.1.3, 3.3.3: a failed load says so once, in the panes' place, with Try again (EmptyLoadFailed).
   - With no messages, an empty state says what will show up here, instead of two empty panes and "Messages (0)".
   Motion (the Motion foundation's "Layout changes"): on a phone, an opened message slides in from the end while its
   subject glides from its row up into the heading, and "Back to messages" plays it the other way, so the message
   is seen to come from its place in the list and go back to it. Under reduced motion the two views crossfade; where
   View Transitions are missing they swap at once. The browser's own Back swaps at once: it may animate on its own.
   Loading the messages is the app's job: pass them as `messages`, and onSelect hears which one is open. */

export interface Message { id: string; from: string; subject: string; date: string; body: string;
  /** The sender's photo; without one, their initials. */
  photo?: string | undefined;
  /** What came with it. */
  files?: readonly { name: string; size: string; href: string }[] | undefined }

export interface ListDetailProps {
  /** The messages, newest first. Default: a demo inbox. */
  messages?: readonly Message[] | undefined;
  /** The message open at first. Default: the first on a wide screen, none on a phone. */
  defaultSelected?: string | undefined;
  /** A message was opened. */
  onSelect?: ((id: string) => void) | undefined;
  /** The messages failed to load: a "Couldn’t load" message with Try again, which calls onRetry, in their place. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** The messages are on their way: the list's pane with placeholder rows, named once ("Loading messages"). Default: false. */
  loading?: boolean | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: Message[] = [
  { id: 'm1', from: 'Ana Lima', subject: 'Launch checklist', date: '2026-11-06', body: 'Three of five steps are done. The pricing page and the forms are still to check.\n\nThe pricing page needs the new plan names and one more look at the yearly prices. For the forms, I’d like someone to go through them with the keyboard only, from sign-up to the first invoice.\n\nIf both are done by Tuesday we can go live on Thursday morning.', photo: ANA, files: [{ name: 'Launch checklist.pdf', size: '240 kB', href: '#launch-checklist' }] },
  { id: 'm2', from: 'Budi Santoso', subject: 'Invoice for October', date: '2026-11-05', body: 'The invoice is attached. It is due at the end of the month.', photo: BUDI, files: [{ name: 'Invoice October.pdf', size: '86 kB', href: '#invoice-october' }] },
  { id: 'm3', from: 'Chen Wei', subject: 'New photos for the home page', date: '2026-11-04', body: 'Here are twelve photos from the shoot. Pick three for the home page.', photo: CHEN },
  { id: 'm4', from: 'Dewi Lestari', subject: 'Help center: new articles', date: '2026-11-02', body: 'Four new articles are ready for review: billing, exports, teams and sign-in.', photo: DEWI },
];

// "6 Nov 2026" (medium) or "6 November 2026" (long) in the reader's locale for "2026-11-06", read as that calendar
// day wherever the reader is; anything else as it came.
function day(iso: string, locale: string, style: 'medium' | 'long'): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return formatDate(iso, locale, { dateStyle: style }) || iso;
}

const WIDE = '(min-width: 48rem)';
const subscribe = (f: () => void) => { const m = matchMedia(WIDE); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
/** Whether the screen is wide enough for both panes. */
function useWide() { return React.useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches, () => true); }

/** The list-and-detail page: the app’s frame, then main with the list and the open message. */
export function ListDetail({ messages = demo, defaultSelected, onSelect, loading = false, loadFailed = false, onRetry, online }: ListDetailProps) {
  const locale = useLocale();
  const wide = useWide();
  const [picked, setPicked] = React.useState<string | undefined>(defaultSelected);
  const [showing, setShowing] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const focus = React.useRef<'detail' | string | null>(null);
  const open = messages.find((m) => m.id === picked) || (wide ? messages[0] : undefined);

  // every render: a focus asked for by a handler (focus) moves once the render it caused is on screen.
  React.useEffect(() => {
    const to = focus.current;
    focus.current = null;
    if (to === 'detail') heading.current?.focus();
    else if (to) document.getElementById(`message-${to}`)?.focus();
  });

  // On a phone, a message open on its own has a history entry of its own (pushed), so the browser's Back closes it.
  const pushed = React.useRef(false);
  const choose = (m: Message) => (e: React.MouseEvent) => {
    e.preventDefault();
    // On a phone the row is marked open first, so its subject is the named element in the picture taken before.
    if (wide) setPicked(m.id); else flushSync(() => setPicked(m.id));
    onSelect?.(m.id);
    if (!wide) {
      if (!pushed.current) { history.pushState(history.state, ''); pushed.current = true; }
      void withViewTransition(() => { setShowing(true); focus.current = 'detail'; }, { types: ['forward'] });
    }
  };
  const close = () => { setShowing(false); focus.current = open?.id ?? null; };
  // "Back to messages" closes it at once, and takes back the entry it added, which the listener below then ignores.
  const back = () => {
    void withViewTransition(close, { types: ['back'] });
    if (pushed.current) { pushed.current = false; history.back(); }
  };
  const closeRef = React.useRef(close);
  // every render: the popstate listener reads the latest close through this ref.
  React.useEffect(() => { closeRef.current = close; });
  React.useEffect(() => {
    const onPop = () => { if (pushed.current) { pushed.current = false; closeRef.current(); } };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // On a phone, the open message's subject is one element that travels between its row and the heading, and the pane
  // that holds the list or the message slides as a step (base.css).
  const subject = (id: string, text: string) => (!wide && open?.id === id ? <span style={{ viewTransitionName: 'list-detail-subject' }}>{text}</span> : text);
  const pane = wide ? undefined : ({ viewTransitionName: 'list-detail-pane', viewTransitionClass: 'step' } as React.CSSProperties);
  const list = (
    <section aria-labelledby="messages-title" className="flex h-full min-w-0 flex-col gap-4 p-4">
      <Heading level={2} size="lg" id="messages-title">Messages ({formatNumber(messages.length, locale)})</Heading>
      <List divided>
        {messages.map((m) => (
          <ListItem key={m.id} leading={<Avatar size="sm" name={m.from} src={m.photo} alt="" />} title={subject(m.id, m.subject)} description={<>{m.from} · <time dateTime={m.date}>{day(m.date, locale, 'medium')}</time></>} href={`#${m.id}`}
            linkProps={{ id: `message-${m.id}` }} selected={open?.id === m.id} onClick={choose(m)} />
        ))}
      </List>
    </section>
  );
  const detail = open ? (
    <section aria-labelledby="message-title" className="flex min-w-0 flex-col gap-4 p-4 lg:p-6">
      {/* Pulled back by a ghost button's padding, so its arrow lines up with the heading under it. */}
      {wide ? null : <div className="-ms-3"><Button variant="ghost" startIcon="arrow_back" onClick={back}>Back to messages</Button></div>}
      <Heading level={2} size="lg" id="message-title" ref={heading} tabIndex={-1} className="outline-none">{subject(open.id, open.subject)}</Heading>
      <div className="flex items-center gap-3 border-b border-separator pb-4">
        <Avatar name={open.from} src={open.photo} alt="" />
        <p className="m-0 text-sm text-fg-secondary">From {open.from}, <time dateTime={open.date}>{day(open.date, locale, 'long')}</time></p>
      </div>
      <p className="m-0 max-w-prose whitespace-pre-line">{open.body}</p>
      {open.files?.length ? (
        <ul role="list" aria-label="Attachments" className="m-0 flex list-none flex-wrap gap-3 p-0">
          {open.files.map((f) => (
            <li key={f.name}><a href={f.href} className="flex items-center gap-3 rounded-lg border border-separator p-3 text-sm text-fg no-underline">
              <IconTile icon="attach_file" size="sm" /><span className="flex flex-col"><span className="font-medium">{f.name}</span><span className="text-fg-secondary">{f.size}</span></span>
            </a></li>
          ))}
        </ul>
      ) : null}
    </section>
  ) : null;

  return (
    <Workspace current="Inbox" size="full" background="muted">
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">These are the messages loaded before you went offline. New ones show when you’re back.</OfflineBanner>
        <PageHeader title="Inbox" />
        {loadFailed ? (
          <EmptyLoadFailed title="Couldn’t load your messages" onRetry={onRetry} headingLevel={2} />
        ) : loading ? (
          <section aria-labelledby="messages-title" className="flex min-w-0 flex-col gap-4 rounded-lg border border-separator bg-bg-raised p-4">
            <Heading level={2} size="lg" id="messages-title">Messages</Heading>
            <ul role="list" aria-busy="true" className="m-0 flex list-none flex-col gap-4 p-0">
              {/* One name for all of them: the first row is named, the others are only pictures. */}
              {[0, 1, 2, 3].map((i) => <li key={i}><Skeleton shape="text" size="sm" lines={2} label={i === 0 ? 'Loading messages' : ''} /></li>)}
            </ul>
          </section>
        ) : messages.length ? <div className="min-w-0 rounded-lg border border-separator bg-bg-raised">
          {wide ? (
            <Splitter defaultSize={35} min={25} max={60} separatorLabel="Resize the message list" className="min-h-96">
              {list}{detail}
            </Splitter>
          ) : <div style={pane}>{showing && open ? detail : list}</div>}
        </div> : (
          <EmptyState icon="inbox" title="No messages yet" headingLevel={2}
            description="When someone writes to you, their message shows up here." />
        )}
        </Stack>
    </Workspace>
  );
}
