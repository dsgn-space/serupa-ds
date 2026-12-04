'use client';
import * as React from 'react';
import { ControlSize } from './controlSize';
import type { IconData } from '../material/types';
import { isIconData } from '../icons';
import { DEFAULT_LABELS, SHARED_LABELS, type SerupaLabels, type SharedLabels } from './labels';
import type { ComponentLabels } from '../generated/labels';
import { canonicalLocale } from './locale';
import { warnOnce } from './warn';

export interface SerupaProviderProps {
  /** A BCP 47 locale (such as "id-ID") for Calendar, DatePicker, DateRangePicker, TimePicker and NumberInput: how dates, times and numbers
   *  are written and typed, month and weekday names, and the first day of the week. Default: the browser's.
   *  "en_US" is read as "en-US"; one Intl can't read is skipped, with a warning in development. */
  locale?: string;
  /** Replaces some or all of the words the components say on their own, such as { close: "Tutup" }, or a whole
   *  set (idLabels). Keys left out keep the outer provider's words, else English. */
  labels?: Partial<SerupaLabels>;
  /** Language packs to choose the words from by `locale`, so one setting switches the words with the dates, numbers
   *  and direction: languages={[en, id]} with `import * as id from "@diki-stwn/serupa-ds/labels/id"`. The pack whose
   *  locale matches (the whole tag, else its language: "id-ID" takes id) gives every word; `labels` still wins over
   *  it. Nested providers inherit the list, so an inner locale picks from it too. Include en to switch back to English. */
  languages?: readonly LanguagePack[];
  /** Icons that work by name inside this provider, in the shape registerIcons takes: one icon, or a module of them. */
  icons?: Array<IconData | Readonly<Record<string, IconData>>> | IconData | Readonly<Record<string, IconData>>;
  /** The device's platform, for Kbd's key names (⌘ or Ctrl): 'apple' or 'other'. Set it from the request (the
   *  User-Agent or Sec-CH-UA-Platform header) so the server writes the right keys and nothing changes on hydration.
   *  Default: found on the device after it mounts. */
  platform?: 'apple' | 'other';
  /** The size of every control inside that doesn't set its own: Buttons and the fields (Input, Select, Checkbox,
   *  DatePicker …), as on a dense admin screen or one form. A control's own size, or a group's, still wins. Put it on
   *  a provider around a form for that form only. Default: each control's own default, md. */
  size?: 'sm' | 'md' | 'lg';
  /** The part of the page these settings apply to. */
  children?: React.ReactNode;
}

/** A language pack, as each serupa-ds/labels/<language> entry exports it: the words and the locale they're written for. */
export interface LanguagePack {
  locale: string;
  labels: Partial<SerupaLabels>;
}

/** The pack written for `locale`: the same tag, else the same language ("id-ID" takes the id pack). */
function packFor(packs: readonly LanguagePack[], locale: string | undefined): LanguagePack | undefined {
  const want = locale && canonicalLocale(locale)?.toLowerCase();
  if (!want) return undefined;
  const tag = (p: LanguagePack) => canonicalLocale(p.locale)?.toLowerCase();
  return packs.find((p) => tag(p) === want) ?? packs.find((p) => tag(p)?.split('-')[0] === want.split('-')[0]);
}

/** What the components read: the nearest provider's settings, merged with the outer ones. */
export interface SerupaSettings {
  locale: string | undefined;
  labels: SerupaLabels;
  icons: ReadonlyMap<string, IconData>;
  platform: 'apple' | 'other' | undefined;
}

/** What the context holds: the shared English words and whatever providers set. A component's own English words
    aren't in it (useSettings(en) adds them), so a bundle carries only the words of the components in it (GL4). */
interface Settings extends Omit<SerupaSettings, 'labels'> {
  /** At run time it also holds the component words a provider set; typed as the shared ones so a component can't
      read its own words without passing them to useSettings. */
  labels: SharedLabels;
  /** The nearest provider's language packs, for an inner provider that sets only a locale. */
  languages: readonly LanguagePack[] | undefined;
}
const NONE: Settings = { locale: undefined, labels: SHARED_LABELS, icons: new Map(), platform: undefined, languages: undefined };
const Context = /* @__PURE__ */ React.createContext<Settings>(NONE);

/* SerupaProvider: settings for every component inside it (ADR-0010), as React context rather than module state, so
   they reach client components from a server layout, differ between concurrent server requests, and can change for
   one part of a page. Nested providers merge: an inner one changes only what it sets. labels and icons written
   inline (a new object each render, with the same contents) keep the settings as they were, so a parent's render
   doesn't re-render every component under it. */
/** Locale, built-in words and extra icons for every component inside it. A component's own prop still wins. */
export function SerupaProvider(props: SerupaProviderProps): React.ReactElement {
  const outer = React.useContext(Context), outerSize = React.useContext(ControlSize);
  const { platform } = props;
  // A locale Intl can't use ("not a locale") leaves the outer one, as no locale does.
  const locale = props.locale && canonicalLocale(props.locale) ? props.locale : undefined;
  const labels = useSameAsBefore(props.labels, 0), icons = useSameAsBefore(props.icons, 1);   // icons={[{ Star }]}: one level deeper
  const languages = useSameAsBefore(props.languages, 0);   // languages={[en, id]}: the same pack modules each render
  const value = React.useMemo<Settings>(() => {
    const merged: SharedLabels & Partial<ComponentLabels> = { ...outer.labels };
    const packs = languages ?? outer.languages;
    // A pack only where this provider changes the locale or the packs; otherwise the outer words stand as they are.
    const pack = (locale || languages) && packs ? packFor(packs, locale || outer.locale) : undefined;
    for (const set of [pack?.labels, labels]) if (set) for (const k of Object.keys(set) as (keyof SerupaLabels)[]) {
      const v = set[k];
      if (v != null && v !== '') (merged as unknown as Record<string, unknown>)[k] = v;
    }
    let map = outer.icons;
    if (icons) {
      const m = new Map(outer.icons);
      for (const x of Array.isArray(icons) ? icons : [icons]) {
        if (isIconData(x)) m.set(x.name, x);
        else for (const v of Object.values(x)) if (isIconData(v)) m.set(v.name, v);
      }
      map = m;
    }
    return { locale: locale || outer.locale, labels: merged, icons: map, platform: platform === 'apple' || platform === 'other' ? platform : outer.platform, languages: packs };
  }, [outer, locale, labels, icons, platform, languages]);
  const size = props.size === 'sm' || props.size === 'md' || props.size === 'lg' ? props.size : undefined;
  // Always the same two providers, so setting or clearing size keeps everything under it mounted.
  return <ControlSize.Provider value={size ?? outerSize}><Context.Provider value={value}>{props.children}</Context.Provider></ControlSize.Provider>;
}
SerupaProvider.displayName = 'SerupaProvider';

// The same keys holding the same values (===, or compared the same way depth levels further down): an object or
// array written inline again with the same contents. A key missing on one side and undefined on the other counts as
// the same, as it does when the settings are merged.
function same(a: unknown, b: unknown, depth: number): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a != 'object' || typeof b != 'object') return false;
  if (Array.isArray(a) != Array.isArray(b) || (Array.isArray(a) && a.length != (b as unknown[]).length)) return false;
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>;
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].every((k) => (depth ? same(x[k], y[k], depth - 1) : x[k] === y[k]));
}
/** The value from the render before while the new one has the same contents, so a memo that depends on it holds. */
function useSameAsBefore<T>(v: T, depth: number): T {
  const [kept, setKept] = React.useState(() => v);
  if (same(kept, v, depth)) return kept;
  setKept(() => v);   // during render: React renders again with it before the children
  return v;
}

/** The components' view of the settings. The labels are the shared words, and a component's own words only where a
    provider set them; pass the component's English (its labels.ts en) as own to have them under the providers' words.
    own must be the same object every render (a module constant), so the merge is kept between renders. */
export function useSettings(): Settings;
export function useSettings<T extends object>(own: T): Settings & { labels: T & Settings['labels'] };
export function useSettings(own?: object): Settings {
  const settings = React.useContext(Context);
  return React.useMemo(() => (own ? { ...settings, labels: Object.assign({}, own, settings.labels) } : settings), [settings, own]);
}

/** The nearest SerupaProvider's settings, or the defaults (browser locale, English words) without one. */
export function useSerupa(): SerupaSettings {
  const settings = React.useContext(Context);
  return React.useMemo(() => ({ locale: settings.locale, labels: Object.assign({}, DEFAULT_LABELS, settings.labels), icons: settings.icons, platform: settings.platform }), [settings]);
}

/* With no locale from a prop or a provider, a component follows the browser's. The server can't know it, so
   server HTML and the first client render use SERVER_LOCALE, and React switches to the browser's right after
   hydration (useSyncExternalStore's server snapshot). A client-only render uses the browser's from the start. */
const SERVER_LOCALE = 'en-US';
// module state: the browser's locale, read once and kept until the browser says it changed (languagechange). It is
// the visitor's own browser setting, never a request's: the server doesn't read it (its snapshot is SERVER_LOCALE).
// Building a DateTimeFormat to ask costs about 0.6ms on a slow phone, and useSyncExternalStore asks at least twice a
// render, so 21 components each paid that on every render: 2.4s to tick one row of a 1,000-row Table (GR58).
// One window listener for every component (GR241: one each was about 5,000 in a 1,000-row table with five dates a
// row). It is added on the first read or subscribe, forgets the locale first and then tells each subscriber, so a
// component told of the change reads the new one.
let seenLocale: string | undefined;
const told = new Set<() => void>();
let listening = false;
const listen = () => {
  if (listening) return;
  listening = true;
  window.addEventListener('languagechange', () => { seenLocale = undefined; told.forEach((cb) => cb()); });
};
const browserLocale = () => {
  if (seenLocale === undefined) { seenLocale = new Intl.DateTimeFormat().resolvedOptions().locale; listen(); }
  return seenLocale;
};
const onLanguageChange = (cb: () => void) => { listen(); told.add(cb); return () => { told.delete(cb); }; };
/** A locale given to a component or provider, made safe for Intl: canonical, else undefined with a warning in development. */
function usable(locale: string | undefined): string | undefined {
  if (!locale) return undefined;
  const ok = canonicalLocale(locale);
  if (!ok && process.env.NODE_ENV !== 'production') warnOnce('bad-locale', `Serupa: "${locale}" isn't a locale Intl can read, so it's ignored. Use a BCP 47 tag such as "en-US" or "id-ID".`, 'bad-locale:' + locale);
  return ok;
}
/** The locale a component uses: its own prop, else the nearest SerupaProvider's, else the browser's (en-US until hydrated).
 *  A malformed one is mended ("en_US" to "en-US") or skipped, never passed to Intl to throw. */
export function useLocale(own?: string): string {
  const fromProvider = React.useContext(Context).locale;
  const browser = React.useSyncExternalStore(onLanguageChange, browserLocale, () => SERVER_LOCALE);
  // Said on the server, where the switch after hydration can't be seen yet; once per process.
  if (process.env.NODE_ENV !== 'production' && !own && !fromProvider && typeof window === 'undefined') warnOnce('server-locale', `Serupa: rendered on the server without a locale, so dates and numbers are ${SERVER_LOCALE} until hydration, then the browser's. Set <SerupaProvider locale> from the request.`);
  return usable(own) || usable(fromProvider) || browser;
}
/** The lang for text a component writes in its own locale prop, when that differs from the locale it would use
 *  without one (the provider's, else the browser's), so screen readers read "Januari" in an Indonesian voice on an
 *  English page (F13). undefined when the prop is unset or the same. */
export function useOwnLang(own?: string): string | undefined {
  const base = useLocale(), mine = own ? canonicalLocale(own) : undefined;
  return mine && mine.toLowerCase() !== base.toLowerCase() ? mine : undefined;
}
