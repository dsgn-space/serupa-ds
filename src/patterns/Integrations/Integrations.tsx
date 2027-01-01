'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { IconTile } from '../../components/IconTile/IconTile';
import { Field } from '../../components/Field/Field';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { Dialog } from '../../components/Dialog/Dialog';
import { Alert } from '../../components/Alert/Alert';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Toaster, toast } from '../../components/Toast/Toast';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed, EmptyNoResults } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';
import { GITHUB, GOOGLE_CALENDAR, GOOGLE_DRIVE, SLACK, STRIPE, ZAPIER } from './integrationLogos';

/* Integrations: the other apps a workspace can connect, which are connected, connecting one and disconnecting one.
   For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: connected and available apps are two lists under their own headings, and each app is a heading, so
     a screen reader can list them and jump between them.
   - 2.4.6, 4.1.2: each button is named with its app ("Connect Slack", "Disconnect GitHub"), so a list of them isn't
     "Connect, Connect, Connect".
   - 1.1.1: each logo is a picture beside the app's name, so it's hidden from screen readers.
   - 1.4.1: connected is said in words, not only by a color or a mark.
   - 4.1.3: how many apps match the search is a status, so it's said politely as people type.
   - 3.3.4: disconnecting stops what the app does at once, so it asks first and says what stops.
   - 3.3.1: a connect that fails says so on that app's card, with what to do; a failed disconnect says so in its dialog.
   - 2.4.3: after a connect or a disconnect, focus goes to the app's button in the list it moved to, never to the top.
   Connecting (usually a sign-in on the other app's page) and disconnecting are the app's job: onConnect and
   onDisconnect get the app's id. */

export interface Integration {
  id: string;
  name: string;
  /** What it does once connected, in a sentence. */
  description: string;
  /** Its logo, as an SVG, on a plain tile so its own colors hold; or a Serupa icon name, on a tinted one. */
  icon: React.ComponentProps<typeof IconTile>['icon'];
  connected?: boolean | undefined;
  /** Which account it's connected to, so people can tell two apart: "acme.slack.com". */
  account?: string | undefined;
  /** What stops when it's disconnected, said before it is: "New issues stop showing on your projects." */
  stops?: string | undefined;
}

export interface IntegrationsProps {
  /** The apps, in the order to show them. Default: six demo apps, two connected. */
  apps?: readonly Integration[] | undefined;
  /** Connect was pressed. Return its promise: a rejection says on the app's card that it didn't connect. */
  onConnect?: ((id: string) => unknown) | undefined;
  /** Disconnect was pressed and confirmed. Return its promise: a rejection keeps it connected and says so. */
  onDisconnect?: ((id: string) => unknown) | undefined;
  /** The apps are on their way: placeholder cards, named once ("Loading integrations"). Default: false. */
  loading?: boolean | undefined;
  /** The apps failed to load: a "Couldn’t load your integrations" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: Integration[] = [
  { id: 'slack', name: 'Slack', icon: SLACK, connected: true, account: 'acme.slack.com', description: 'Posts a message to a channel when a project changes.', stops: 'Messages stop going to your Slack channels.' },
  { id: 'github', name: 'GitHub', icon: GITHUB, connected: true, account: 'acme-studio', description: 'Links pull requests and issues to projects.', stops: 'Pull requests and issues stop showing on your projects.' },
  { id: 'calendar', name: 'Google Calendar', icon: GOOGLE_CALENDAR, description: 'Adds project due dates to a calendar.' },
  { id: 'drive', name: 'Google Drive', icon: GOOGLE_DRIVE, description: 'Attaches files from Drive to projects.' },
  { id: 'zapier', name: 'Zapier', icon: ZAPIER, description: 'Links thousands of other apps, without code.' },
  { id: 'stripe', name: 'Stripe', icon: STRIPE, description: 'Shows payments next to customers.' },
];

/** The apps whose name or description holds every word of the query. */
export function matchIntegrations(apps: readonly Integration[], query: string): Integration[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return apps.filter((a) => words.every((w) => `${a.name} ${a.description}`.toLocaleLowerCase().includes(w)));
}

/** The integrations page: a skip link, a header, then main with the h1, a search, and the connected and available apps. */
export function Integrations({ apps = demo, onConnect, onDisconnect, loading = false, loadFailed = false, onRetry, online }: IntegrationsProps) {
  const locale = useLocale();
  // Connected or not as changed here, with what `apps` said then: once `apps` says otherwise, that is shown, and
  // the change made here is forgotten.
  const [on, setOn] = React.useState<Record<string, { to: boolean; from: boolean }>>({});
  const [query, setQuery] = React.useState('');
  // The apps on their way in or out: each shows it's busy until its own answer, however many are going.
  const [busy, setBusy] = React.useState<ReadonlySet<string>>(() => new Set());
  const done = (id: string) => setBusy((b) => { const n = new Set(b); n.delete(id); return n; });
  // What's being sent, per item: a second press before its button shows it's busy sends nothing.
  const inFlight = React.useRef(new Set<string>());
  const search = React.useRef<HTMLInputElement>(null);
  const [failed, setFailed] = React.useState<string | null>(null);
  const [asking, setAsking] = React.useState<Integration | null>(null);
  const [disconnectFailed, setDisconnectFailed] = React.useState(false);
  const [seen, setSeen] = React.useState(apps);
  if (seen !== apps) {
    setSeen(apps);
    const moved = Object.keys(on).filter((id) => { const a = apps.find((x) => x.id === id); return !a || !!a.connected !== on[id]!.from; });
    if (moved.length) setOn((o) => Object.fromEntries(Object.entries(o).filter(([id]) => !moved.includes(id))));
  }
  const isOn = (a: Integration) => { const mine = on[a.id]; return mine && mine.from === !!a.connected ? mine.to : !!a.connected; };
  const found = matchIntegrations(apps, query);
  const connected = found.filter(isOn), available = found.filter((a) => !isOn(a));
  const later = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());

  const connect = (a: Integration) => {
    if (inFlight.current.has(a.id)) return;
    inFlight.current.add(a.id);
    setBusy((b) => new Set(b).add(a.id));
    setFailed(null);
    void Promise.resolve().then(() => onConnect?.(a.id)).then(() => {
      setOn((o) => ({ ...o, [a.id]: { to: true, from: !!a.connected } }));
      toast({ title: `Connected ${a.name}`, tone: 'success' });
      later(`disconnect-${a.id}`);
    }, () => setFailed(a.id)).finally(() => { inFlight.current.delete(a.id); done(a.id); });
  };
  const ask = (a: Integration | null) => { setAsking(a); setDisconnectFailed(false); };
  const disconnect = () => {
    const a = asking;
    if (!a || inFlight.current.has(a.id)) return;
    inFlight.current.add(a.id);
    setBusy((b) => new Set(b).add(a.id));
    setDisconnectFailed(false);
    void Promise.resolve().then(() => onDisconnect?.(a.id)).then(() => {
      setOn((o) => ({ ...o, [a.id]: { to: false, from: !!a.connected } }));
      setAsking(null);
      toast({ title: `Disconnected ${a.name}`, tone: 'success' });
      // The dialog gives focus back to its opener, which moved lists: Connect, in the available list, takes it.
      later(`connect-${a.id}`);
    }, () => setDisconnectFailed(true)).finally(() => { inFlight.current.delete(a.id); done(a.id); });
  };

  // A logo sits on a plain tile, so the brand's own colors hold; a Serupa icon takes the tinted one.
  const row = (a: Integration) => {
    const connectedNow = isOn(a);
    const logo = typeof a.icon !== 'string';
    return (
      <div className="flex w-full flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <IconTile icon={a.icon} size="lg" className={logo ? 'border border-separator bg-bg-raised text-fg' : undefined} />
          <div className="flex min-w-0 grow basis-40 flex-col gap-0.5">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <Heading level={3} size="base">{a.name}</Heading>
              {connectedNow && a.account ? <span className="text-sm text-fg-secondary wrap-anywhere">{a.account}</span> : null}
            </div>
            <p className="m-0 text-sm text-fg-secondary">{a.description}</p>
          </div>
          {connectedNow ? (
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="success" startIcon="check">Connected</Badge>
              <Button id={`disconnect-${a.id}`} size="sm" variant="outline" aria-label={`Disconnect ${a.name}`} onClick={() => ask(a)}>Disconnect</Button>
            </div>
          ) : (
            <Button id={`connect-${a.id}`} size="sm" variant="outline" aria-label={`Connect ${a.name}`} loading={busy.has(a.id)} onClick={() => connect(a)}>Connect</Button>
          )}
        </div>
        {failed === a.id ? <Alert tone="danger">Couldn’t connect {a.name}. Check that you allowed it on {a.name}’s page, then try again.</Alert> : null}
      </div>
    );
  };
  // What's connected is one list to look after; what's available is a shelf to choose from.
  const list = (title: string, items: Integration[], none: string, shelf = false) => (
    <section aria-labelledby={`integrations-${title.toLowerCase()}`} className="flex flex-col gap-4">
      <Heading level={2} size="lg" id={`integrations-${title.toLowerCase()}`}>{title} ({formatNumber(items.length, locale)})</Heading>
      {!items.length ? <p className="m-0 text-fg-secondary">{none}</p>
        : shelf ? <ul role="list" className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">{items.map((a) => <li key={a.id} className="flex"><Card padding="none" className="w-full justify-center p-4">{row(a)}</Card></li>)}</ul>
        : <Card padding="none"><ul role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">{items.map((a) => <li key={a.id} className="p-4">{row(a)}</li>)}</ul></Card>}
    </section>
  );

  return (
    <div className="min-h-screen bg-bg-sunken text-fg">
      <SkipLink />
      <AppHeader />
      <Container as="main" size="lg" className="py-8 outline-none" id="main">
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">These are the apps loaded before you went offline. Connecting or disconnecting needs a connection.</OfflineBanner>
          <PageHeader title="Integrations" description="Connect the other apps your team uses. Only admins can connect or disconnect them." />

          {loadFailed ? <EmptyLoadFailed title="Couldn’t load your integrations" onRetry={onRetry} headingLevel={2} /> : loading ? (
            <ul role="list" aria-busy="true" className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2">
              {/* One name for all of them: the first card is named, the others are only pictures. */}
              {[0, 1, 2, 3].map((i) => <li key={i}><Card><Skeleton shape="text" lines={3} label={i === 0 ? 'Loading integrations' : ''} /></Card></li>)}
            </ul>
          ) : <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <Field label="Search integrations" className="w-full max-w-md">
                <SearchInput ref={search} value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} clearLabel="Clear the search" />
              </Field>
              <p role="status" className="m-0 text-sm text-fg-secondary">{`${formatNumber(found.length, locale)} ${found.length === 1 ? 'app' : 'apps'}`}</p>
            </div>
            {found.length ? <>
              {list('Connected', connected, 'None of these are connected.')}
              {list('Available', available, 'Every one of these is connected.', true)}
            </> : (
              <EmptyNoResults query={query.trim()} headingLevel={2} title={(q) => `No apps match “${q}”`}
                description="Try another name, or what you want it to do." onClearFilters={() => { setQuery(''); search.current?.focus(); }} />
            )}
          </>}

          <Dialog alert open={!!asking} onOpenChange={(o) => { if (!o) ask(null); }}
            title={asking ? `Disconnect ${asking.name}?` : 'Disconnect?'}
            description={`${asking?.stops ?? 'It stops working with this workspace.'} You can connect it again at any time.`}>
            <div className="flex flex-col gap-4">
              {disconnectFailed ? <Alert tone="danger">Couldn’t disconnect {asking?.name}. It’s still connected. Try again.</Alert> : null}
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => ask(null)}>Keep it</Button>
                <Button variant="outline" destructive loading={!!asking && busy.has(asking.id)} onClick={disconnect}>Disconnect</Button>
              </div>
            </div>
          </Dialog>
        </Stack>
      </Container>
      <Toaster />
    </div>
  );
}
