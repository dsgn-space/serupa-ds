'use client';
import * as React from 'react';
import { Call, Directions, MyLocation } from '../../material/outlined';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Alert } from '../../components/Alert/Alert';
import { Badge } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Field } from '../../components/Field/Field';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { Switch } from '../../components/Switch/Switch';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';

/* Store locator: find a shop by town or postcode, or by where you are, with each one's distance, whether it's open
   now, its hours and directions. A list, not a map alone, so it works with any screen reader and at any zoom. For an
   app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: the search is a labelled landmark; the results are a list, each shop named by its heading.
   - 1.4.1: "Open now" or "Closed now" is said in words in a badge, with when it next opens or closes, not a color.
   - 4.1.3: how many stores match, and in what order, is said in a status line as the search or the filter changes.
   - 3.3.1: when the browser can't give your location, it says so next to the button and what to do instead.
   - 2.5.3: each Directions link's name ends with its shop ("Directions: Acme Kemang").
   - A map is an extra the app can add beside the list; nothing here needs one.
   Finding where someone is, and the stores, are the app's: locate stands in for the browser's location. */

export interface Store {
  id: string;
  name: string;
  address: string;
  /** Words people search by: town, district, postcode. */
  area: string;
  lat: number;
  lng: number;
  /** Opening hours for each day, Sunday first: ["10:00", "21:00"], or null when closed all day. */
  hours: ([string, string] | null)[];
  phone: string;
}

export interface StoreLocatorProps {
  /** The stores. Default: demo stores in Jakarta. */
  stores?: Store[] | undefined;
  /** Now, for open or closed. Default: the visitor's clock, read in the browser and kept up to the minute (a server
      renders the stores without open or closed, since its time and time zone aren't the visitor's). */
  now?: Date | undefined;
  /** Where the person is. Default: the browser's geolocation. Reject when it can't be had. */
  locate?: (() => Promise<{ lat: number; lng: number }>) | undefined;
  /** The stores are still loading: a placeholder in their place. Default: false. */
  loading?: boolean | undefined;
  /** The stores failed to load: a "Couldn’t load the stores" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads them again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const week = (open: string, close: string, sunday: [string, string] | null = ['11:00', '18:00']) =>
  [sunday, ...Array.from({ length: 6 }, () => [open, close] as [string, string])];
const demo: Store[] = [
  { id: 's1', name: 'Acme Kemang', address: 'Jl. Kemang Raya 8, South Jakarta 12730', area: 'Kemang South Jakarta 12730', lat: -6.2607, lng: 106.8137, hours: week('10:00', '21:00'), phone: '+62 21 555 0101' },
  { id: 's2', name: 'Acme Sudirman', address: 'Jl. Jend. Sudirman 21, Central Jakarta 10220', area: 'Sudirman Central Jakarta 10220', lat: -6.2088, lng: 106.8227, hours: week('08:00', '20:00', null), phone: '+62 21 555 0102' },
  { id: 's3', name: 'Acme Kelapa Gading', address: 'Jl. Boulevard Raya 3, North Jakarta 14240', area: 'Kelapa Gading North Jakarta 14240', lat: -6.1588, lng: 106.9056, hours: week('10:00', '22:00'), phone: '+62 21 555 0103' },
  { id: 's4', name: 'Acme Bintaro', address: 'Jl. Bintaro Utama 5, South Jakarta 12330', area: 'Bintaro South Jakarta 12330', lat: -6.2737, lng: 106.7428, hours: week('09:00', '21:00'), phone: '+62 21 555 0104' },
];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The distance between two points in km, along the earth's surface. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Whether a shop is open at a time, and when that changes, in words: "Open now · closes 21:00". */
export function openState(store: Store, at: Date): { open: boolean; words: string } {
  const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h! * 60 + m!; };
  const day = at.getDay(), now = at.getHours() * 60 + at.getMinutes(), today = store.hours[day];
  if (today && now >= mins(today[0]) && now < mins(today[1])) return { open: true, words: `closes ${today[1]}` };
  if (today && now < mins(today[0])) return { open: false, words: `opens ${today[0]}` };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7, h = store.hours[d];
    if (h) return { open: false, words: `opens ${i === 1 ? 'tomorrow' : DAYS[d]} ${h[0]}` };
  }
  return { open: false, words: 'closed for now' };
}

/** The stores whose name or area has every word searched for. */
export function matchStores(stores: readonly Store[], q: string): Store[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return stores.filter((s) => words.every((w) => `${s.name} ${s.area} ${s.address}`.toLowerCase().includes(w)));
}

const fromBrowser = () => new Promise<{ lat: number; lng: number }>((ok, no) => {
  if (!navigator.geolocation) { no(new Error('none')); return; }
  navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude }), no, { timeout: 10000 });
});

// The visitor's clock to the minute, read only in the browser, and ticking each minute so "Open now" keeps up.
const everyMinute = (tick: () => void) => { const t = setInterval(tick, 60000); return () => clearInterval(t); };
const thisMinute = () => Math.floor(Date.now() / 60000);
const noClock = () => null;

/** Where the stores are beside each other, each pin with its number in the list. Drawn from the stores' own places, so it
    loads nothing: put your map provider's map here. Hidden from screen readers, as the list says it all. */
function StoreMap({ stores, here }: { stores: readonly Store[]; here: { lat: number; lng: number } | null }) {
  const locale = useLocale();
  const all = here ? [...stores, here] : stores;
  const lats = all.map((s) => s.lat), lngs = all.map((s) => s.lng);
  // 12 to 88 percent of the box, so a pin at the edge isn't cut off; stores close together are spread a little.
  const along = (v: number, of: number[]) => { const a = Math.min(...of), b = Math.max(...of); return b - a < 0.0001 ? 50 : 12 + ((v - a) / (b - a)) * 76; };
  const at = (s: { lat: number; lng: number }) => ({ left: `${along(s.lng, lngs)}%`, top: `${100 - along(s.lat, lats)}%` });
  return (
    <div aria-hidden="true" data-print="hide" className="sticky top-0 h-dvh max-h-full min-h-96 overflow-hidden rounded-lg border border-separator bg-bg-raised">
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <path className="fill-accent-subtle" d="M0 0h400v36c-60 22-110 4-170 20S90 34 0 64z" />
        <g className="fill-success-subtle"><path d="M262 92h72v58h-72z" /><path d="M36 196h88v52H36z" /></g>
        <g fill="none" className="stroke-separator" strokeWidth="10"><path d="M0 130c90-20 170 30 400 0" /><path d="M150 50c-20 90 40 150 10 250" /></g>
        <g fill="none" className="stroke-separator" strokeWidth="4"><path d="M0 180h400M0 260h400M60 64v236M240 56v244M340 50v250M0 92h400" /></g>
      </svg>
      {here ? <span className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg-raised bg-accent" style={at(here)} /> : null}
      {stores.map((s, i) => (
        <span key={s.id} className="absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-bg-raised bg-accent text-sm font-semibold text-fg-on-accent shadow-md" style={at(s)}>{formatNumber(i + 1, locale)}</span>
      ))}
    </div>
  );
}

/** What to do about a shop, in one quiet row: get there, call, or see the week's hours, which open under the row.
    Today is in bold at the list's size: emphasis is for a total, and its larger text would stand out of the column. */
function StoreActions({ store, today }: { store: Store; today: number | null }) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <>
      <div className="-ms-2 flex flex-wrap gap-1 pt-2">
        <Button size="sm" variant="ghost" startIcon={Directions} href={`https://www.openstreetmap.org/directions?to=${store.lat}%2C${store.lng}`} aria-label={`Directions: ${store.name}`}>Directions</Button>
        <Button size="sm" variant="ghost" startIcon={Call} href={`tel:${store.phone.replace(/\s/g, '')}`} aria-label={`Call ${store.phone}: ${store.name}`}>Call</Button>
        <Button size="sm" variant="ghost" endIcon={open ? 'expand_less' : 'expand_more'} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>Opening hours</Button>
      </div>
      <div id={id} hidden={!open} className="pt-2">
        <DescriptionList layout="split" className="max-w-xs text-sm">
          {DAYS.map((d, i) => (
            <DescriptionItem key={d} term={d} className={i === today ? 'font-semibold' : undefined}>{store.hours[i] ? `${store.hours[i][0]} to ${store.hours[i][1]}` : 'Closed'}</DescriptionItem>
          ))}
        </DescriptionList>
      </div>
    </>
  );
}

/** The store locator: a skip link, a header, then main with the h1, the search, and the stores. */
export function StoreLocator({ stores = demo, now, locate = fromBrowser, loading = false, loadFailed = false, onRetry, online }: StoreLocatorProps) {
  const locale = useLocale();
  const minute = React.useSyncExternalStore(everyMinute, thisMinute, noClock);
  const at = now ?? (minute == null ? null : new Date(minute * 60000));
  const [q, setQ] = React.useState('');
  const [here, setHere] = React.useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = React.useState(false);
  const [noLocation, setNoLocation] = React.useState(false);
  const [openOnly, setOpenOnly] = React.useState(false);
  const matched = matchStores(stores, q).filter((s) => !openOnly || (at != null && openState(s, at).open));
  const shown = here ? [...matched].sort((a, b) => distanceKm(here, a) - distanceKm(here, b)) : matched;
  const km = (s: Store) => formatNumber(distanceKm(here!, s), locale, { maximumFractionDigits: 1 });

  const findMe = () => {
    setLocating(true); setNoLocation(false);
    // The search clears for the nearest stores, unless a town was typed while the location was found: that one stays.
    const typed = q;
    void locate().then((p) => { setHere(p); setQ((now) => (now === typed ? '' : now)); }, () => setNoLocation(true)).finally(() => setLocating(false));
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader bag={2} />
      <Container as="main" size="lg" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These stores and hours are from when the page loaded. Finding stores near you needs a connection.</OfflineBanner>
          <PageHeader title="Find a store" />
          {loadFailed ? <div className="pt-6"><EmptyLoadFailed title="Couldn’t load the stores" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card className="mt-6"><Skeleton shape="text" lines={6} label="Loading stores" /></Card> : (<>
          <div className="grid gap-x-8 pt-6 lg:grid-cols-5">
            <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
            <div role="search" aria-label="Shops" className="flex flex-col gap-3">
              <div className="flex flex-wrap items-end gap-3">
                <Field label="City or postcode" className="min-w-0 flex-1">
                  <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} />
                </Field>
                <Button variant="secondary" startIcon={MyLocation} loading={locating} onClick={findMe}>Use my location</Button>
              </div>
              {noLocation ? <Alert tone="warning">Couldn’t get your location. Your browser may have been asked not to share it; search by town or postcode instead.</Alert> : null}
              <Switch checked={openOnly} onCheckedChange={setOpenOnly}>Open now only</Switch>
            </div>
            <p id="store-count" role="status" className="m-0 text-sm text-fg-secondary">
              {`${formatNumber(shown.length, locale)} ${shown.length === 1 ? 'store' : 'stores'}`}{here && shown.length ? ', nearest first' : ''}
            </p>
            {shown.length ? (
              <ol role="list" className="m-0 flex list-none flex-col divide-y divide-separator border-t border-separator p-0">
                {shown.map((s, i) => {
                  const st = at ? openState(s, at) : null;
                  return (
                    <li key={s.id} aria-labelledby={`store-${s.id}`} className="flex gap-4 py-5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-fg-on-accent" aria-hidden="true">{formatNumber(i + 1, locale)}</span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <h2 id={`store-${s.id}`} className="m-0 min-w-0 text-lg font-semibold">{s.name}</h2>
                          {here ? <span className="text-sm text-fg-secondary">{km(s)} km away</span> : null}
                        </div>
                        <p className="m-0 text-fg-secondary">{s.address}</p>
                        {st ? (
                          <p className="m-0 flex flex-wrap items-center gap-2 pt-1">
                            <Badge tone={st.open ? 'success' : 'neutral'}>{st.open ? 'Open now' : 'Closed now'}</Badge>
                            <span className="text-sm text-fg-secondary">{st.words}</span>
                          </p>
                        ) : null}
                        <StoreActions store={s} today={at ? at.getDay() : null} />
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <EmptyState icon="search_off" headingLevel={2} title="No stores match"
                description={openOnly ? 'None that match are open now. Turn off “Open now only” to see the rest.' : 'Try a town or a postcode near you, or use your location.'} />
            )}
            </div>
            {/* As tall as the list, up to the window, and it stays in view as the list scrolls. */}
            <div className="hidden lg:col-span-3 lg:block"><StoreMap stores={shown} here={here} /></div>
          </div>
          </>)}
        </Stack>
      </Container>
    </div>
  );
}
