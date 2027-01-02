'use client';
import * as React from 'react';
import { PersonAdd, PersonRemove } from '../../material/outlined';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { Dialog } from '../../components/Dialog/Dialog';
import { Field } from '../../components/Field/Field';
import { Select } from '../../components/Select/Select';
import { Textarea } from '../../components/Textarea/Textarea';
import { Alert } from '../../components/Alert/Alert';
import { Toaster, toast } from '../../components/Toast/Toast';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';
import { Workspace } from '../../blocks/Workspace/Workspace';
import { IconButton } from '../../components/IconButton/IconButton';
import { ANA, BUDI, CHEN, DEWI } from './teamMembersPictures';

/* Team members: who is on the team, what each may do, inviting more people, and removing someone. For an app to copy.
   What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: each member's role picker is named with the member ("Role for Ana Lima"), so a list of them isn't
     a list of "Role, Role, Role".
   - 4.1.3: a changed role is said ("Ana Lima is now an Admin"); an invite sent, resent or revoked is said in a toast.
   - 3.3.4: removing a member or revoking an invite happens at once with Undo in a toast, and is done for good only
     when the toast goes, so nothing needs "Are you sure?" first.
   - 2.4.3: after a removal, focus goes to the next row's button (or the list's heading), never to the top of the page.
   - 3.3.1, 3.3.3: the invite form names each address that isn't one, or is on the team already, and keeps what was
     typed; an invite that fails says so in the dialog, which stays open.
   - 4.1.3, 3.3.1: while the team loads, the list is busy with one placeholder name ("Loading members"); a failed load
     says so in its place, with Try again.
   - The owner can't be removed or demoted here, and the row says why in words, not only by a missing button.
   Storing the changes is the app's job: onInvite, onRoleChange, onRemove, onResend and onRevoke get them. */

export type TeamRole = 'admin' | 'member' | 'viewer';
export interface TeamMember { id: string; name: string; email: string; role: TeamRole | 'owner'; avatar?: string | undefined; you?: boolean | undefined }
/** An invite not accepted yet. `expires` is the day it stops working, "2026-12-08". */
export interface TeamInvite { email: string; role: TeamRole; expires?: string | undefined }

export interface TeamMembersProps {
  /** The people on the team. Default: a demo team. */
  members?: readonly TeamMember[] | undefined;
  /** Invites sent and not yet accepted. Default: one demo invite. */
  invites?: readonly TeamInvite[] | undefined;
  /** Invite was pressed with good addresses. Return its promise: a rejection keeps the dialog open and says so. */
  onInvite?: ((emails: string[], role: TeamRole) => unknown) | undefined;
  /** A member's role was changed. */
  onRoleChange?: ((id: string, role: TeamRole) => void) | undefined;
  /** A removed member's toast closed without Undo: remove them for good. */
  onRemove?: ((id: string) => void) | undefined;
  /** Resend was pressed on an invite. */
  onResend?: ((email: string) => void) | undefined;
  /** A revoked invite's toast closed without Undo: revoke it for good. */
  onRevoke?: ((email: string) => void) | undefined;
  /** The team is on its way: placeholder rows in place of the members and invites, named once ("Loading members"). Default: false. */
  loading?: boolean | undefined;
  /** The team failed to load: a "Couldn’t load your team" message with Try again, which calls onRetry, in their place. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** The members loaded but the invites didn't: the Invites card says so, with Try again, which calls onRetry. Default: false. */
  invitesFailed?: boolean | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoMembers: TeamMember[] = [
  { id: 'u1', name: 'Ana Lima', email: 'ana@example.com', role: 'owner', you: true, avatar: ANA },
  { id: 'u2', name: 'Budi Santoso', email: 'budi@example.com', role: 'admin', avatar: BUDI },
  { id: 'u3', name: 'Chen Wei', email: 'chen@example.com', role: 'member', avatar: CHEN },
  { id: 'u4', name: 'Dewi Lestari', email: 'dewi@example.com', role: 'viewer', avatar: DEWI },
];
const demoInvites: TeamInvite[] = [{ email: 'eko@example.com', role: 'member', expires: '2026-12-08' }];

const ROLES: { value: TeamRole; label: string; hint: string }[] = [
  { value: 'admin', label: 'Admin', hint: 'can invite and remove people' },
  { value: 'member', label: 'Member', hint: 'can edit projects' },
  { value: 'viewer', label: 'Viewer', hint: 'can only look' },
];
const roleName = (r: TeamMember['role']) => (r === 'owner' ? 'Owner' : ROLES.find((x) => x.value === r)!.label);
const options = ROLES.map((r) => ({ value: r.value, label: r.label }));
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

/** The addresses in what was typed, split at commas, semicolons, spaces and new lines, each once. */
export function emailsIn(text: string): string[] {
  return [...new Set(text.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
}

/** What's wrong with these addresses, in words, or null when they can all be invited. */
export function inviteProblem(emails: readonly string[], taken: readonly string[]): string | null {
  if (!emails.length) return 'Enter at least one email address.';
  const bad = emails.filter((e) => !EMAIL.test(e));
  if (bad.length) return `${bad.length === 1 ? 'This isn’t an email address' : 'These aren’t email addresses'}: ${bad.join(', ')}.`;
  const on = emails.filter((e) => taken.includes(e));
  if (on.length) return `Already on the team or invited: ${on.join(', ')}.`;
  return null;
}

/** The team page: the app’s frame, then main with the h1 and Invite members, the members, and the open invites. */
export function TeamMembers({ members = demoMembers, invites = demoInvites, onInvite, onRoleChange, onRemove, onResend, onRevoke, loading = false, loadFailed = false, onRetry, invitesFailed = false, online }: TeamMembersProps) {
  const locale = useLocale();
  // A role changed here, with the role `members` had then: once `members` brings another role, that one is shown,
  // and the change made here is forgotten.
  const [roles, setRoles] = React.useState<Record<string, { to: TeamRole; from: TeamMember['role'] }>>({});
  const [gone, setGone] = React.useState<ReadonlySet<string>>(new Set());
  // Rows taken out for good (their toast closed). Once `members` or `invites` no longer has one, the app has the
  // removal, so it's no longer hidden: someone added back later, or an address invited again, shows.
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set());
  const [seen, setSeen] = React.useState([members, invites] as const);
  if (seen[0] !== members || seen[1] !== invites) {
    setSeen([members, invites]);
    const moved = Object.keys(roles).filter((id) => members.find((m) => m.id === id)?.role !== roles[id]!.from);
    if (moved.length) setRoles((x) => Object.fromEntries(Object.entries(x).filter(([id]) => !moved.includes(id))));
    const left = [...done].filter((k) => !members.some((m) => m.id === k) && !invites.some((i) => i.email === k));
    if (left.length) {
      setDone((d) => new Set([...d].filter((k) => !left.includes(k))));
      setGone((g) => new Set([...g].filter((k) => !left.includes(k))));
    }
  }
  const [sent, setSent] = React.useState<TeamInvite[]>([]);
  const [inviting, setInviting] = React.useState(false);
  const [text, setText] = React.useState('');
  const [role, setRole] = React.useState<TeamRole>('member');
  const [problem, setProblem] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  const membersHeading = React.useRef<HTMLHeadingElement>(null);
  const invitesHeading = React.useRef<HTMLHeadingElement>(null);
  const shown = members.filter((m) => !gone.has(m.id));
  // An address invited again is one row, with the role it was sent last.
  const all = [...invites, ...sent];
  const open = all.filter((i, n) => !gone.has(i.email) && !all.some((j, k) => k > n && j.email === i.email));
  // Revokes whose toast is still up, and those of them invited again since, which mustn't be revoked when it closes.
  const pending = React.useRef(new Set<string>()), again = React.useRef(new Set<string>());
  // The rows taken out, as the presses left them before React draws it.
  const out = React.useRef(new Set<string>());
  const later = (f: () => void) => requestAnimationFrame(f);
  const focusId = (id: string) => () => document.getElementById(id)?.focus();

  // Takes a row out with Undo, and moves focus to the next row's button, or the one before, or the list's heading.
  const takeOut = <T,>(rows: readonly T[], row: T, key: string, button: (r: T) => string, heading: React.RefObject<HTMLHeadingElement | null>,
    title: string, commit: () => void, undone?: () => void) => {
    if (out.current.has(key)) return;   // a second press before the row has gone takes nothing more out
    out.current.add(key);
    const at = rows.indexOf(row), next = rows[at + 1] ?? rows[at - 1];
    setGone((g) => new Set(g).add(key));
    later(next !== undefined ? focusId(button(next)) : () => heading.current?.focus());
    toast.undo({
      title,
      // Gone for good: the row is hidden until the app's list no longer has it, so pressing it again can't happen.
      commit: () => { out.current.delete(key); setDone((d) => new Set(d).add(key)); commit(); },
      onUndo: () => { out.current.delete(key); undone?.(); setGone((g) => { const n = new Set(g); n.delete(key); return n; }); later(focusId(button(row))); },
    });
  };
  const remove = (m: TeamMember) => takeOut(shown.filter((r) => r.role !== 'owner'), m, m.id, (r) => `remove-${r.id}`, membersHeading, `Removed ${m.name}`, () => onRemove?.(m.id));
  const revoke = (i: TeamInvite) => {
    pending.current.add(i.email);
    takeOut(open, i, i.email, (r) => `revoke-${r.email}`, invitesHeading, `Revoked the invite to ${i.email}`, () => {
      pending.current.delete(i.email);
      if (!again.current.delete(i.email)) onRevoke?.(i.email);
    }, () => pending.current.delete(i.email));
  };
  const resend = (i: TeamInvite) => { onResend?.(i.email); toast({ title: `Sent the invite to ${i.email} again`, tone: 'success' }); };
  const change = (m: TeamMember, r: TeamRole) => {
    setRoles((x) => ({ ...x, [m.id]: { to: r, from: m.role } }));
    onRoleChange?.(m.id, r);
    announce(`${m.name} is now ${r === 'admin' ? 'an' : 'a'} ${roleName(r)}`);
  };

  // Each opening of the dialog: an invite that answers after it was closed and opened again leaves the new one, and
  // what's typed there, alone.
  const asked = React.useRef(0);
  const ask = (o: boolean) => { if (o) asked.current++; setInviting(o); if (!o) { setProblem(null); setFailed(false); } };
  const [busy, setBusy] = React.useState(false);
  const sending = React.useRef(false);   // a second press, or Enter again, before the button shows it's busy sends nothing
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    const emails = emailsIn(text);
    const found = inviteProblem(emails, [...members.map((m) => m.email.toLowerCase()), ...open.map((i) => i.email)]);
    setProblem(found);
    setFailed(false);
    if (found) { later(focusId('invite-emails')); return; }
    // A failed invite, by rejecting or by throwing, keeps the dialog open and says so; the addresses stay typed.
    sending.current = true;
    setBusy(true);
    const mine = asked.current;
    void Promise.resolve().then(() => onInvite?.(emails, role)).then(() => {
      emails.forEach((x) => { if (pending.current.has(x)) again.current.add(x); out.current.delete(x); });
      setGone((g) => new Set([...g].filter((x) => !emails.includes(x))));
      setSent((s) => [...s, ...emails.map((email) => ({ email, role }))]);
      if (asked.current === mine) { setInviting(false); setText(''); }
      toast({ title: emails.length === 1 ? `Invited ${emails[0]}` : `Invited ${formatNumber(emails.length, locale)} people`, tone: 'success' });
    }, () => { if (asked.current === mine) setFailed(true); }).finally(() => { sending.current = false; setBusy(false); });
  };

  return (
    <Workspace current="Team">
        <Stack gap={8}>
          <OfflineBanner online={online} placement="inline">These are the members loaded before you went offline. Inviting and changing roles need a connection.</OfflineBanner>
          <PageHeader title="Team" description="Manage who has access to this workspace."
            primary={{ label: 'Invite members', icon: PersonAdd, onSelect: () => ask(true) }} />

          {loadFailed ? <EmptyLoadFailed title="Couldn’t load your team" onRetry={onRetry} headingLevel={2} /> : loading ? (
            <section className="flex flex-col gap-4">
              <Heading level={2} size="lg">Members</Heading>
              <ul role="list" aria-busy="true" className="m-0 flex list-none flex-col gap-4 p-0">
                {/* One name for all of them: the first row is named, the others are only pictures. */}
                {[0, 1, 2].map((i) => <li key={i}><Skeleton shape="text" size="sm" lines={2} label={i === 0 ? 'Loading members' : ''} /></li>)}
              </ul>
            </section>
          ) : <>
          <section className="flex flex-col gap-4">
            <Heading level={2} size="lg" ref={membersHeading} tabIndex={-1} className="outline-none">Members ({formatNumber(shown.length, locale)})</Heading>
            <p className="-mt-3 mb-0 text-sm text-fg-secondary">Admins can manage members, members can edit projects, and viewers have read-only access.</p>
            <ul role="list" className="m-0 flex list-none flex-col divide-y divide-separator border-y border-separator p-0">
              {shown.map((m) => {
                const mine = roles[m.id];
                const r = m.role === 'owner' ? 'owner' : mine && mine.from === m.role ? mine.to : m.role;
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar size="md" name={m.name} src={m.avatar} alt="" />
                    <div className="flex min-w-0 grow basis-40 flex-col">
                      <span className="font-medium">{m.name}{m.you ? <Badge className="ms-2">You</Badge> : null}</span>
                      <span className="text-sm wrap-break-word text-fg-secondary">{m.email}</span>
                    </div>
                    {r === 'owner' ? (
                      <span className="text-sm text-fg-secondary">Owner</span>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Select aria-label={`Role for ${m.name}`} value={r} options={options}
                          onChange={(e) => change(m, e.target.value as TeamRole)} className="w-32" />
                        <IconButton id={`remove-${m.id}`} variant="ghost" icon={PersonRemove} label={`Remove ${m.name}`} onClick={() => remove(m)} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="flex flex-col gap-4">
            <Heading level={2} size="lg" ref={invitesHeading} tabIndex={-1} className="outline-none">{invitesFailed ? 'Invites' : `Invites (${formatNumber(open.length, locale)})`}</Heading>
            {invitesFailed ? <EmptyLoadFailed size="sm" headingLevel={3} title="Couldn’t load the invites" description="Your member list isn’t affected." onRetry={onRetry} />
            : open.length ? (
              <ul role="list" className="m-0 flex list-none flex-col divide-y divide-separator border-y border-separator p-0">
                {open.map((i) => (
                  <li key={i.email} className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar size="md" alt="" />
                    <div className="flex min-w-0 grow basis-40 flex-col">
                      <span className="font-medium wrap-break-word">{i.email} <Badge tone="warning" className="ms-1">Pending</Badge></span>
                      <span className="text-sm text-fg-secondary">{roleName(i.role)}{i.expires ? `, expires ${formatDate(i.expires, locale, { options: { month: 'long', day: 'numeric' } })}` : ''}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button variant="outline" aria-label={`Resend the invite to ${i.email}`} onClick={() => resend(i)}>Resend</Button>
                      <Button id={`revoke-${i.email}`} variant="ghost" aria-label={`Revoke the invite to ${i.email}`} onClick={() => revoke(i)}>Revoke</Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="m-0 text-fg-secondary">No pending invites.</p>}
          </section>

          </>}

          <Dialog open={inviting} onOpenChange={ask} title="Invite members" description="They’ll get an email invitation that expires in 7 days.">
            <form onSubmit={send} noValidate className="flex flex-col gap-4">
              {failed ? <Alert tone="danger">Couldn’t send the invites. Try again.</Alert> : null}
              <p className="m-0 text-sm text-fg-secondary">Fields marked * are required.</p>
              <Field label="Email addresses" id="invite-emails" hint="Separate emails with commas or new lines." error={problem ?? undefined} required>
                <Textarea rows={3} value={text} onChange={(e) => { setText(e.target.value); if (problem) setProblem(null); }} autoComplete="off" inputMode="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
              </Field>
              <Field label="Role" id="invite-role" hint={ROLES.find((x) => x.value === role)!.hint.replace(/^./, (c) => c.toUpperCase()) + '.'}>
                <Select value={role} options={options} onChange={(e) => setRole(e.target.value as TeamRole)} />
              </Field>
              <Button type="submit" className="self-start" loading={busy}>Send invites</Button>
            </form>
          </Dialog>
        </Stack>
      <Toaster />
    </Workspace>
  );
}
