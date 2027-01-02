// The language the live examples speak: the components' own words, their dates and numbers, and which way they read,
// from the language packs the package ships (src/labels). It is one choice for every example on the site, kept in this
// browser, and the page's own language (words.ts) until someone picks another: the browser's language never changes it.
// The text a story passes in stays as written. A pack (about 20 KB) loads only once its language is picked.
import * as React from 'react';
import type { SerupaLabels } from '../../src/internal/labels';
import { localeDir } from '../../src/internal/locale';
import { fromSite } from './reload';

/** A language with its words loaded. English has none: they are the components' defaults. */
export interface ExampleLanguage { id: string; locale: string; labels?: SerupaLabels }
export const ENGLISH: ExampleLanguage = { id: 'en', locale: 'en-US' };

const packs = import.meta.glob<{ labels: SerupaLabels; locale: string }>(['../../src/labels/*.ts', '!**/en.ts', '!**/pseudo.ts']);
const idOf = (file: string) => file.replace(/^.*\/|\.ts$/g, '');
const loaders = new Map(Object.entries(packs).map(([file, load]) => [idOf(file), load]));

// The names come from the build, not the browser's Intl: engines spell some differently ("čeština", "Čeština"), and
// the page drawn ahead of time has to match what the browser draws.
const named = (id: string) => __LANGUAGE_NAMES__[id];
/** A language's name in English: "Japanese". */
export const languageName = (id: string) => (id === ENGLISH.id ? 'English' : named(id)?.en ?? id);
/** A language's name in itself: "日本語". */
export const ownName = (id: string) => named(id)?.own ?? id;
/** Every language there is a pack for: English, then the rest by their English names. */
export const languages = (): string[] => [ENGLISH.id, ...[...loaders.keys()].sort((a, b) => languageName(a).localeCompare(languageName(b), 'en'))];

/** A language's words, loaded. One there is no pack for is English. */
export async function loadLanguage(id: string | null): Promise<ExampleLanguage> {
  // The id may come from the address or from storage: it only picks a pack from the list, and what runs is the list's own.
  const pack = [...loaders].find(([known]) => known === id);
  if (!pack) return ENGLISH;
  const { locale, labels } = await fromSite(pack[1]);
  return { id: pack[0], locale, labels };
}

// The page's own language, set before the first render.
let page = ENGLISH;
/** The components' words in the page's own language. */
export const pageLanguage = (): ExampleLanguage => page;

/** What an element around an example in this language carries: nothing for English on an English page. */
export const langProps = (language: ExampleLanguage): { lang?: string; dir?: 'ltr' | 'rtl' } =>
  (language.labels || page.labels ? { lang: language.locale, dir: localeDir(language.locale) ?? 'ltr' } : {});

const KEPT = 'serupa-site-example-language';
let shown = ENGLISH, asked = ENGLISH.id, started = false;
const listeners = new Set<() => void>();
/** Sets the page's own language, which the examples start in (words.ts). */
export function setPageLanguage(language: ExampleLanguage): void { page = shown = language; asked = language.id; }

// The examples change once the words are here, so nothing goes through a half-translated moment. When two are picked
// quickly the last one wins, and a pack that can't load (offline) leaves the examples as they were.
async function show(id: string) {
  asked = id;
  try {
    const next = await loadLanguage(id);
    if (asked !== id) return;
    shown = next;
    chosen = true;
    for (const fn of listeners) fn();
  } catch { if (asked === id) asked = shown.id; }
}

// Whether the examples are in a language someone picked, English included, now or on an earlier visit.
let chosen = false;
const picked = () => chosen;
/** Shows every example in this language, and keeps the choice for the next visit. */
export function pickLanguage(id: string): void {
  try { localStorage.setItem(KEPT, id); } catch { /* storage off: kept until the page reloads */ }
  void show(id);
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  if (!started) {
    started = true;
    let kept: string | null = null;
    try { kept = localStorage.getItem(KEPT); } catch { /* storage off: the page's language */ }
    chosen = !!kept;
    if (kept && kept !== page.id) void show(kept);
  }
  return () => { listeners.delete(fn); };
}

/** The language the examples are in. */
export const useExampleLanguage = (): ExampleLanguage => React.useSyncExternalStore(subscribe, () => shown, () => page);

const SAMPLE = 'ar';
let sample: ExampleLanguage | null = null;
/** The language of a docs page's one example in another language: the one someone picked, or else the page's own, or on
 *  an English page Arabic, whose words and right-to-left layout show at once what a language changes. Its words load as
 *  the example comes near the screen. */
export function useSampleLanguage(near: React.RefObject<Element | null>): ExampleLanguage {
  React.useEffect(() => {
    const el = near.current;
    if (!el || sample || page.id !== ENGLISH.id || picked()) return;
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      if (picked()) return;
      loadLanguage(SAMPLE).then((next) => { sample = next; for (const fn of listeners) fn(); }, () => { /* it stays in English */ });
    }, { rootMargin: '600px 0px' });
    seen.observe(el);
    return () => seen.disconnect();
  }, [near]);
  return React.useSyncExternalStore(subscribe, () => (picked() ? shown : sample ?? shown), () => page);
}

/** The address of a story's frame in this language. */
export const inLanguage = (address: string, language: ExampleLanguage) => (language.labels ? `${address}?lang=${language.id}` : address);
