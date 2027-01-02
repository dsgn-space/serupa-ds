'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Avatar } from '../../components/Avatar/Avatar';
import { AvatarGroup } from '../../components/AvatarGroup/AvatarGroup';
import { Badge } from '../../components/Badge/Badge';
import { CopyButton } from '../../components/CopyButton/CopyButton';
import { Dialog } from '../../components/Dialog/Dialog';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { Select } from '../../components/Select/Select';
import { Alert } from '../../components/Alert/Alert';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Card } from '../../components/Card/Card';
import { Icon } from '../../components/Icon/Icon';
import { Progress } from '../../components/Progress/Progress';
import { ANA, BUDI, CHEN } from './shareDialogPictures';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { Stack } from '../../components/Stack/Stack';

/* Share dialog: who can open one document, what each may do, and the link to it. For an app to copy.
   What it carries (WCAG 2.2):
   - One Share button, in the page's header where people look for it, and beside it who the document is shared with
     as soon as it is shared: the faces, and the count in words.
   - 1.3.1, 2.4.6: each person's access picker is named with the person ("Access for Budi Santoso").
   - 4.1.3: a changed access, a removal, its undo and the link's setting are each said.
   - 3.3.4, 2.4.3: Remove takes the person out at once and leaves "Removed" with Undo in their row, where focus
     goes, so nothing needs "Are you sure?" and focus is never lost. It's done for good when the dialog closes.
   - The link's setting is one picker whose choices are whole phrases ("Anyone with the link can view"), and the
     same phrase is on the page, so people never work out who can see the document from two controls.
   - 3.3.1, 3.3.3: the add-people field names each address that isn't one, or has access already, and keeps what
     was typed; an invite that fails says so, and the dialog stays open.
   - Copy link is always there. "Share via…" opens the device's own share sheet and shows only where the browser has one.
   Storing the changes and sending the email are the app's job: onInvite, onAccessChange, onRemove and
   onLinkAccessChange get them. */

export type ShareAccess = 'view' | 'edit';
export type ShareLinkAccess = 'restricted' | ShareAccess;
export interface SharePerson { id: string; name: string; email: string; access: ShareAccess | 'owner'; avatar?: string | undefined; you?: boolean | undefined }

export interface ShareDialogProps {
  /** The document's name. Default: a demo name. */
  name?: string | undefined;
  /** The link to it. Default: a demo link. */
  url?: string | undefined;
  /** The people with access, the owner first. Default: a demo list. */
  people?: readonly SharePerson[] | undefined;
  /** Who the link alone lets in at first: 'restricted' (only people added, the default), 'view' or 'edit'. */
  linkAccess?: ShareLinkAccess | undefined;
  /** Open on arrival. Default: false. */
  defaultOpen?: boolean | undefined;
  /** Invite was pressed with good addresses. Return its promise: a rejection keeps what was typed and says so. */
  onInvite?: ((emails: string[], access: ShareAccess) => unknown) | undefined;
  /** A person's access was changed. */
  onAccessChange?: ((id: string, access: ShareAccess) => void) | undefined;
  /** The dialog closed with this person removed and not undone: remove them for good. */
  onRemove?: ((id: string) => void) | undefined;
  /** The link's setting was changed. */
  onLinkAccessChange?: ((access: ShareLinkAccess) => void) | undefined;
  /** Opens the device's share sheet. Default: navigator.share where the browser has it. null leaves "Share via…" out. */
  nativeShare?: ((data: { title: string; url: string }) => unknown) | null | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoPeople: SharePerson[] = [
  { id: 'u1', name: 'Ana Lima', avatar: ANA, email: 'ana@example.com', access: 'owner', you: true },
  { id: 'u2', name: 'Budi Santoso', avatar: BUDI, email: 'budi@example.com', access: 'edit' },
  { id: 'u3', name: 'Chen Wei', avatar: CHEN, email: 'chen@example.com', access: 'view' },
];
const GOALS = [
  { title: 'Cut sign-up from six steps to three', owner: 'Ana Lima', src: ANA, done: 60 },
  { title: 'Answer every support message within a day', owner: 'Budi Santoso', src: BUDI, done: 35 },
  { title: 'Move every customer to the new billing', owner: 'Chen Wei', src: CHEN, done: 80 },
];
const ACCESS = [{ value: 'edit', label: 'Can edit' }, { value: 'view', label: 'Can view' }];
const LINK: Record<ShareLinkAccess, string> = {
  restricted: 'Only people added can open',
  view: 'Anyone with the link can view',
  edit: 'Anyone with the link can edit',
};
const linkOptions = (Object.keys(LINK) as ShareLinkAccess[]).map((value) => ({ value, label: LINK[value] }));
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

const still = () => () => {};
const never = () => false;
const canShare = () => typeof navigator.share === 'function';

/** What's wrong with what was typed, in words, or null when every address can be invited. */
export function shareProblem(emails: readonly string[], taken: readonly string[]): string | null {
  if (!emails.length) return 'Enter an email address.';
  const bad = emails.filter((e) => !EMAIL.test(e));
  if (bad.length) return `${bad.length === 1 ? 'This isn’t an email address' : 'These aren’t email addresses'}: ${bad.join(', ')}.`;
  const on = emails.filter((e) => taken.includes(e));
  if (on.length) return `Already has access: ${on.join(', ')}.`;
  return null;
}

/** How many people it's shared with, in words: the owner doesn't count. */
export function sharedWith(count: number, locale = 'en-US'): string {
  return count === 0 ? 'Not shared' : `Shared with ${formatNumber(count, locale)} ${count === 1 ? 'person' : 'people'}`;
}

/** A document page with Share in its header, and the dialog it opens: add people, change or remove access, and the link. */
export function ShareDialog({ name = 'Q3 plan', url = 'https://acme.example/d/q3-plan', people = demoPeople, linkAccess = 'restricted', defaultOpen = false,
  onInvite, onAccessChange, onRemove, onLinkAccessChange, nativeShare, online }: ShareDialogProps) {
  const locale = useLocale();
  const [open, setOpen] = React.useState(defaultOpen);
  const [list, setList] = React.useState<readonly SharePerson[]>(people);
  const [removed, setRemoved] = React.useState<ReadonlySet<string>>(new Set());
  const [link, setLink] = React.useState<ShareLinkAccess>(linkAccess);
  const [text, setText] = React.useState('');
  const [access, setAccess] = React.useState<ShareAccess>('view');
  const [problem, setProblem] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  // The device's share sheet. A browser never gains or loses it: no subscription. Hydration renders the server's answer (none) first.
  const found = React.useSyncExternalStore(still, canShare, never);
  const sheet = nativeShare !== undefined ? nativeShare : found ? (data: { title: string; url: string }) => navigator.share(data) : null;
  const later = (f: () => void) => requestAnimationFrame(f);
  const focusId = (id: string) => () => document.getElementById(id)?.focus();
  const others = list.filter((p) => p.access !== 'owner' && !removed.has(p.id));

  // Set as it closes, until it opens again: a second press of Done in the same moment (or Escape with it) tells the
  // app of each removal once. And one invite at a time: Add takes no second press while one is being sent.
  const shut = React.useRef(!defaultOpen);
  const sending = React.useRef(false);
  // Each opening is a round: an invite that fails after the dialog closed says nothing when it opens again.
  const round = React.useRef(0);
  const close = (o: boolean) => {
    if (!o && shut.current) return;
    shut.current = !o;
    round.current++;
    setOpen(o);
    if (o) return;
    // Closing is when a removal is for good.
    removed.forEach((id) => onRemove?.(id));
    setList((l) => l.filter((p) => !removed.has(p.id)));
    setRemoved(new Set());
    setProblem(null);
    setFailed(false);
  };
  const change = (p: SharePerson, a: ShareAccess) => {
    setList((l) => l.map((x) => (x.id === p.id ? { ...x, access: a } : x)));
    onAccessChange?.(p.id, a);
    announce(`${p.name} ${a === 'edit' ? 'can edit' : 'can view'}`);
  };
  const remove = (p: SharePerson) => {
    setRemoved((r) => new Set(r).add(p.id));
    announce(`Removed ${p.name}`);
    later(focusId(`undo-${p.id}`));
  };
  const undo = (p: SharePerson) => {
    setRemoved((r) => { const n = new Set(r); n.delete(p.id); return n; });
    announce(`${p.name} has access again`);
    later(focusId(`remove-${p.id}`));
  };
  const setLinkAccess = (a: ShareLinkAccess) => {
    setLink(a);
    onLinkAccessChange?.(a);
    announce(LINK[a]);
  };
  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const emails = [...new Set(text.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean))];
    const found = shareProblem(emails, list.filter((p) => !removed.has(p.id)).map((p) => p.email.toLowerCase()));
    setProblem(found);
    setFailed(false);
    if (found) { later(focusId('share-emails')); return; }
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    const typed = text, mine = round.current;
    void Promise.resolve().then(() => onInvite?.(emails, access)).then(() => {
      // Someone removed and invited again keeps their row, with the new access, rather than being removed on close.
      const back = list.filter((p) => removed.has(p.id) && emails.includes(p.email.toLowerCase()));
      const again = new Set(back.map((p) => p.email.toLowerCase())), ids = new Set(back.map((p) => p.id));
      setRemoved((r) => new Set([...r].filter((id) => !ids.has(id))));
      setList((l) => [...l.map((p) => (ids.has(p.id) ? { ...p, access } : p)), ...emails.filter((x) => !again.has(x)).map((email) => ({ id: email, name: email, email, access }))]);
      // What was typed while they were added isn't added yet, so it stays.
      setText((now) => (now === typed ? '' : now));
      announce(emails.length === 1 ? `Added ${emails[0]}` : `Added ${formatNumber(emails.length, locale)} people`);
      if (mine === round.current) later(focusId('share-emails'));
    }, () => { if (mine === round.current) setFailed(true); }).finally(() => { sending.current = false; setBusy(false); });
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <AppHeader product="Acme Docs">
        <div className="flex items-center gap-3">
          {others.length ? (
            <AvatarGroup size="sm" max={3} aria-label={sharedWith(others.length, locale)}>
              {others.map((p) => <Avatar key={p.id} name={p.name} src={p.avatar} />)}
            </AvatarGroup>
          ) : null}
          <Button startIcon="share" onClick={() => close(true)}>Share</Button>
        </div>
      </AppHeader>
      <Container as="main" size="prose" className="py-8 outline-none" id="main" tabIndex={-1}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">Sharing and changing who has access need a connection.</OfflineBanner>
          <Stack gap={2}>
            <Heading level={1}>{name}</Heading>
            <p className="m-0 flex items-center gap-2 text-sm text-fg-secondary"><Icon name={link === 'restricted' ? 'lock' : 'public'} size="sm" />{sharedWith(others.length, locale)} · {LINK[link]}</p>
          </Stack>
          <p className="m-0 text-lg">Goals for the quarter, who owns each, and what we’ll stop doing to make room.</p>
          <Stack as="section" gap={3} aria-labelledby="doc-goals">
            <Heading level={2} size="lg" id="doc-goals">Goals</Heading>
            <ul role="list" className="m-0 flex list-none flex-col gap-3 p-0">
              {GOALS.map((g) => (
                <Card as="li" key={g.title} padding="sm" className="flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <Avatar size="sm" name={g.owner} src={g.src} alt={g.owner} />
                    <span className="min-w-0 flex-1 font-medium">{g.title}</span>
                  </div>
                  <Progress size="sm" value={g.done} showValue label="Done so far" />
                </Card>
              ))}
            </ul>
          </Stack>
          <Stack as="section" gap={3} aria-labelledby="doc-stop">
            <Heading level={2} size="lg" id="doc-stop">What we’ll stop</Heading>
            <ul className="m-0 flex flex-col gap-2 ps-5"><li>The weekly status email. The board says the same thing, sooner.</li><li>Custom reports for single customers.</li></ul>
          </Stack>
        </Stack>
      </Container>

      <Dialog open={open} onOpenChange={close} title={`Share “${name}”`}
        footer={<>
          <CopyButton value={url} variant="secondary" size="md">Copy link</CopyButton>
          {sheet ? <Button variant="secondary" startIcon="ios_share" onClick={() => { void Promise.resolve(sheet({ title: name, url })).catch(() => {}); }}>Share via…</Button> : null}
          <Button onClick={() => close(false)}>Done</Button>
        </>}>
        <div className="flex flex-col gap-5">
          <form onSubmit={invite} noValidate className="flex flex-col gap-3">
            {failed ? <Alert tone="danger">Couldn’t add them. Try again.</Alert> : null}
            <Field label="Add people" id="share-emails" hint="Email addresses, separated by commas." error={problem ?? undefined}>
              <Input type="email" multiple value={text} onChange={(e) => { setText(e.target.value); if (problem) setProblem(null); }} autoComplete="off" data-autofocus />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <Select size="sm" aria-label="Access for the people you add" value={access} options={ACCESS}
                onChange={(e) => setAccess(e.target.value as ShareAccess)} className="w-32" />
              <Button type="submit" variant="secondary" size="sm" loading={busy}>Add</Button>
            </div>
          </form>

          <section aria-labelledby="share-people" className="flex flex-col gap-1">
            <Heading level={3} size="sm" id="share-people">People with access</Heading>
            <ul role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">
              {list.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 py-2">
                  {removed.has(p.id) ? (
                    <>
                      <span className="min-w-0 flex-1 text-sm wrap-break-word text-fg-secondary">Removed {p.name}</span>
                      <Button id={`undo-${p.id}`} size="sm" variant="ghost" aria-label={`Undo removing ${p.name}`} onClick={() => undo(p)}>Undo</Button>
                    </>
                  ) : (
                    <>
                      <Avatar name={p.name} src={p.avatar} alt="" />
                      <div className="flex min-w-0 grow basis-40 flex-col">
                        <span className="font-medium wrap-break-word">{p.name}{p.you ? <Badge className="ms-2">You</Badge> : null}</span>
                        {p.email !== p.name ? <span className="text-sm wrap-break-word text-fg-secondary">{p.email}</span> : null}
                      </div>
                      {p.access === 'owner' ? <span className="text-sm text-fg-secondary">Owner</span> : (
                        <div className="flex items-center gap-3">
                          <Select size="sm" aria-label={`Access for ${p.name}`} value={p.access} options={ACCESS}
                            onChange={(e) => change(p, e.target.value as ShareAccess)} className="w-32" />
                          <Button id={`remove-${p.id}`} size="sm" variant="ghost" aria-label={`Remove ${p.name}`} onClick={() => remove(p)}>Remove</Button>
                        </div>
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <Field label="Link" id="share-link" hint={link === 'restricted' ? 'The link opens only for the people above.' : 'Anyone who gets the link can open it, without signing in.'}>
            <Select value={link} options={linkOptions} onChange={(e) => setLinkAccess(e.target.value as ShareLinkAccess)} />
          </Field>
        </div>
      </Dialog>
    </div>
  );
}
