'use client';
import * as React from 'react';
import { cn } from '../../internal/cn';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Avatar, type AvatarStatus } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { List, ListItem } from '../../components/List/List';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Chat, ChatDivider, ChatMessage, ChatComposer } from '../../components/Chat/Chat';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';
import { RelativeTime } from '../../components/RelativeTime/RelativeTime';
import { ANA, BUDI, CHEN, DEWI, LENA } from './messagesPictures';

/* Messages: one-to-one conversations, the list beside the open one, with a field to write in. For an app to copy.
   What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: the conversations are a list under an h2, each named by the person, with how many are unread in
     words ("2 unread") and the last message; the open conversation is an h2 named by the person.
   - 2.4.3: opening a conversation moves focus to its heading; on a phone, where one pane shows at a time, "Back to
     conversations" returns focus to the row it came from.
   - 4.1.3: a message shows at once as "Sending…"; one that can't be sent says "Not sent" with Try again, keeps its
     text, and the page says so once. A new message from the other person is said too, with their name.
   - 3.3.2: the field is named "Message to Ana Lima", so it's clear who will read it; Enter sends, Shift+Enter starts a
     new line (ChatComposer).
   - 4.1.3, 3.3.1: while the conversations load, one placeholder named once; a failed load says so, with Try again.
   Sending is the app's job: onSend gets the conversation and the text; reject its promise when it can't be sent. */

export interface DirectMessage {
  id: string;
  /** Written by the person reading: true. */
  own?: boolean | undefined;
  text: string;
  /** When it was sent: an ISO date and time. */
  at: string;
  /** Your own message on its way, or one that couldn't be sent. Set by the pattern as it sends. */
  status?: 'sending' | 'failed' | undefined;
}
export interface Conversation {
  id: string;
  /** Who it's with: "Ana Lima". */
  name: string;
  /** Their photo. Without one, their initials. */
  avatar?: string | undefined;
  /** Whether they're there now: a dot on the photo, and in words under the name of the open conversation. */
  status?: AvatarStatus | undefined;
  /** Oldest first. */
  messages: readonly DirectMessage[];
  /** How many of their messages haven't been read. Opening the conversation reads them. */
  unread?: number | undefined;
}

export interface MessagesProps {
  /** The conversations, the latest first. Default: a demo of three. */
  conversations?: readonly Conversation[] | undefined;
  /** The conversation open at first, read as it opens. Default: none, so nothing is marked read before it's seen. */
  defaultOpen?: string | undefined;
  /** A conversation was opened, and its messages read. */
  onOpen?: ((id: string) => void) | undefined;
  /** Sends a message. Return its promise: a rejection marks the message "Not sent", with Try again. */
  onSend?: ((conversationId: string, text: string) => unknown) | undefined;
  /** The conversations are on their way: one placeholder, named once ("Loading conversations"). Default: false. */
  loading?: boolean | undefined;
  /** The conversations failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the conversations again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: Conversation[] = [
  { id: 'ana', name: 'Ana Lima', avatar: ANA, status: 'online', unread: 2, messages: [
    { id: 'a0', text: 'Morning! The launch moved to Thursday.', at: '2025-03-03T08:40:00' },
    { id: 'a1', own: true, text: 'Is the launch checklist ready for review?', at: '2025-03-04T09:12:00' },
    { id: 'a2', text: 'Nearly. The pricing page and the forms are still to check.', at: '2025-03-04T09:20:00' },
    { id: 'a3', text: 'Could you look at the forms this afternoon?', at: '2025-03-04T09:21:00' },
  ] },
  { id: 'budi', name: 'Budi Santoso', avatar: BUDI, status: 'away', messages: [
    { id: 'b1', text: 'The October invoice is in your inbox.', at: '2025-03-03T16:02:00' },
    { id: 'b2', own: true, text: 'Thanks, I’ll pay it this week.', at: '2025-03-03T16:30:00' },
  ] },
  { id: 'chen', name: 'Chen Wei', avatar: CHEN, unread: 1, messages: [{ id: 'c1', text: 'Twelve photos from the shoot are in the shared folder.', at: '2025-03-01T11:45:00' }] },
  { id: 'dewi', name: 'Dewi Lestari', avatar: DEWI, messages: [{ id: 'd1', own: true, text: 'The new logo files are on the brand page.', at: '2025-02-27T14:10:00' }] },
  { id: 'lena', name: 'Lena Vogel', avatar: LENA, messages: [{ id: 'l1', text: 'Thanks for the walkthrough, that helped.', at: '2025-02-26T10:25:00' }] },
];

/** "1 unread" or "3 unread" in the locale's digits; "" for none. */
export const unreadWords = (n: number | undefined, locale?: string): string => (n ? `${formatNumber(n, locale)} unread` : '');

/** What a row says under the name: the last message, "You: " first when it's yours. */
export const lastLine = (c: Conversation): string => {
  const m = c.messages[c.messages.length - 1];
  return m ? (m.own ? `You: ${m.text}` : m.text) : 'No messages yet';
};

const PRESENCE: Record<AvatarStatus, string> = { online: 'Here now', away: 'Away', busy: 'Busy', offline: 'Not here now' };
const dayOf = (at: string) => new Date(at).toDateString();

const WIDE = '(min-width: 48rem)';
const subscribe = (f: () => void) => { const m = matchMedia(WIDE); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
function useWide() { return React.useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches, () => true); }

/** The messages page: a skip link, a header, then main with the conversations beside the open one. */
export function Messages({ conversations: start = demo, defaultOpen, onOpen, onSend, loading = false, loadFailed = false, onRetry, online }: MessagesProps) {
  const locale = useLocale(undefined);
  const wide = useWide();
  const [picked, setPicked] = React.useState<string | undefined>(defaultOpen);
  const [showing, setShowing] = React.useState(!!defaultOpen);
  // What's shown is the app's conversations, as they come, with what happened here on top: the messages sent from
  // here, and the conversations read here. A message sent here shows until the app's copy of it (yours, the same
  // text, after the messages the conversation had when it was sent) arrives; one on its way or not sent stays here.
  const [mine, setMine] = React.useState<Readonly<Record<string, readonly { m: DirectMessage; after: number }[]>>>({});
  // Read here, with the unread count the app had then: the open one is read, and one read earlier stays read until
  // the app counts it again.
  const [read, setRead] = React.useState<Readonly<Record<string, number | undefined>>>({});
  const list = start.map((c): Conversation => {
    const unread = c.id === picked || (c.id in read && read[c.id] === c.unread) ? 0 : c.unread;
    const own = mine[c.id];
    if (!own?.length) return unread === c.unread ? c : { ...c, unread };
    const used = new Set<number>();
    const extra = own.filter(({ m, after }) => {
      if (m.status) return true;
      const i = c.messages.findIndex((x, n) => n >= after && !used.has(n) && x.own && x.text === m.text);
      if (i < 0) return true;
      used.add(i);
      return false;
    }).map((o) => o.m);
    // Oldest first, as the app's are: a reply that came after a message sent here shows after it.
    const messages = extra.length ? [...c.messages, ...extra].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)) : c.messages;
    return { ...c, unread, messages };
  });
  const open = list.find((c) => c.id === picked);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const focus = React.useRef<string | null>(null);
  const made = React.useRef(0);
  const sending = React.useRef(new Set<string>());   // the messages on their way
  // A send that answers after the screen has gone says nothing: what it would speak of isn't there.
  const alive = React.useRef(true);
  React.useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  // every render: a focus asked for by a handler moves once the render it caused is on screen.
  React.useEffect(() => {
    const to = focus.current;
    focus.current = null;
    if (to === 'thread') heading.current?.focus();
    else if (to) document.getElementById(`conversation-${to}`)?.focus();
  });

  const choose = (c: Conversation) => (e: React.MouseEvent) => {
    e.preventDefault();
    setPicked(c.id);
    if (picked) { const was = picked; setRead((now) => ({ ...now, [was]: start.find((x) => x.id === was)?.unread })); }
    onOpen?.(c.id);
    setShowing(true);
    focus.current = 'thread';
  };
  const back = () => { setShowing(false); focus.current = open?.id ?? null; };

  const patch = (cid: string, mid: string, change: Partial<DirectMessage>) =>
    setMine((now) => ({ ...now, [cid]: (now[cid] ?? []).map((o) => (o.m.id === mid ? { ...o, m: { ...o.m, ...change } } : o)) }));
  const deliver = (cid: string, mid: string, text: string) => {
    if (sending.current.has(mid)) return;   // a second click on Try again while it's on its way
    sending.current.add(mid);
    patch(cid, mid, { status: 'sending' });
    void Promise.resolve().then(() => onSend?.(cid, text)).finally(() => { sending.current.delete(mid); }).then(
      () => { if (alive.current) patch(cid, mid, { status: undefined }); },
      () => { if (!alive.current) return; patch(cid, mid, { status: 'failed' }); announce('Your message wasn’t sent. Try again.', { assertive: true }); },
    );
  };
  const send = (text: string) => {
    if (!open || !text.trim()) return;
    const mid = `sent-${++made.current}`;
    const m: DirectMessage = { id: mid, own: true, text, at: new Date().toISOString(), status: 'sending' };
    const after = start.find((c) => c.id === open.id)?.messages.length ?? 0;
    setMine((now) => ({ ...now, [open.id]: [...(now[open.id] ?? []), { m, after }] }));
    deliver(open.id, mid, text);
  };

  const rows = (
    <section aria-labelledby="conversations-title" className={cn('flex min-w-0 flex-col gap-2 md:p-3', wide && 'border-e border-separator')}>
      <Heading level={2} size="base" id="conversations-title" className="md:px-3 md:py-2">Conversations</Heading>
      <List divided={false}>
        {list.map((c) => {
          const unread = unreadWords(c.unread, locale), last = c.messages[c.messages.length - 1];
          return (
            <ListItem key={c.id} href={`#${c.id}`} selected={open?.id === c.id} linkProps={{ id: `conversation-${c.id}`, onClick: choose(c) }}
              leading={<Avatar name={c.name} src={c.avatar} status={c.status} alt="" />}
              title={unread ? <span className="flex flex-wrap items-center gap-2 font-semibold">{c.name}<Badge tone="primary" variant="solid">{unread}</Badge></span> : c.name}
              description={<span className="line-clamp-1">{lastLine(c)}</span>}
              trailing={last ? <RelativeTime date={last.at} format="narrow" className="text-xs text-fg-secondary" /> : null} />
          );
        })}
      </List>
    </section>
  );
  const thread = open ? (
    <section aria-labelledby="thread-title" className="flex min-h-0 min-w-0 flex-col gap-3 md:col-span-2 md:gap-0">
      {/* Pulled back by a ghost button's padding, so its arrow lines up with the name under it. */}
      {wide ? null : <div className="-ms-3"><Button variant="ghost" startIcon="arrow_back" onClick={back}>Back to conversations</Button></div>}
      <div className="flex items-center gap-3 border-b border-separator pb-3 md:px-5 md:py-3">
        <Avatar name={open.name} src={open.avatar} status={open.status} alt="" />
        <div className="flex min-w-0 flex-col">
          <Heading level={2} size="base" id="thread-title" ref={heading} tabIndex={-1} className="outline-none">{open.name}</Heading>
          {open.status ? <p className="m-0 text-sm text-fg-secondary">{PRESENCE[open.status]}</p> : null}
        </div>
      </div>
      <Chat aria-labelledby="thread-title" className="min-h-96 flex-1 md:px-5 md:py-4">
        {open.messages.map((m, i) => {
          const before = open.messages[i - 1], newDay = !before || dayOf(before.at) !== dayOf(m.at);
          return (
            <React.Fragment key={m.id}>
              {newDay ? <ChatDivider date={m.at} /> : null}
              <ChatMessage own={m.own} author={m.own ? undefined : open.name} avatar={m.own ? undefined : <Avatar name={open.name} src={open.avatar} size="sm" />}
                hideAuthor={!newDay && !!before.own === !!m.own} time={m.at} status={m.status} onRetry={() => deliver(open.id, m.id, m.text)}>{m.text}</ChatMessage>
            </React.Fragment>
          );
        })}
      </Chat>
      {/* Keyed to the conversation: another person's thread starts with an empty field, never the text typed to someone else. */}
      <div className={cn('md:p-4', wide && 'border-t border-separator')}><ChatComposer key={open.id} aria-label={`Message to ${open.name}`} placeholder={`Write to ${open.name}`} onSend={send} /></div>
    </section>
  ) : null;

  return (
    <div className="min-h-screen bg-bg-sunken text-fg">
      <SkipLink />
      <AppHeader />
      <Container as="main" size="xl" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These are the conversations loaded before you went offline. Sending needs a connection.</OfflineBanner>
          <PageHeader title="Messages" />
          <div className="pt-6">
            {loadFailed ? <EmptyLoadFailed title="Couldn’t load your messages" onRetry={onRetry} headingLevel={2} />
              : loading ? <Skeleton shape="text" lines={6} label="Loading conversations" />
              : !list.length ? <EmptyState icon="chat" title="No messages yet" headingLevel={2} description="When someone writes to you, the conversation shows here." />
              : wide ? <div className="grid min-h-96 grid-cols-3 rounded-lg border border-separator bg-bg-raised">{rows}{thread ?? (
                <div className="col-span-2 grid place-items-center"><EmptyState icon="forum" title="Choose a conversation" headingLevel={2} description="Its messages show here, with a field to reply in." /></div>
              )}</div>
              : showing && thread ? thread : rows}
          </div>
        </Stack>
      </Container>
    </div>
  );
}
