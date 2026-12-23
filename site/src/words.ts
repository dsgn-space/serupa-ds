// The site's own words in the language of the address: /id/components is Indonesian, /ja/components Japanese, /ar/components
// Arabic (right to left), and an address with none is English. The code says each phrase in English, say('Search'), and
// site/content/<language>.json has it in the others, so an English page downloads no translation. A page keeps one
// language for its whole life: the switcher opens the same page at the other language's address, whose HTML is already
// drawn in it.
// The docs' pages themselves are in English for now: site/src/Shell.tsx says so on each.
import list from './site-languages.json';
import { loadLanguage, setPageLanguage } from './language';
import { fromSite } from './reload';

export interface SiteLanguage { id: string; name: string; dir?: string }
export const siteLanguages: SiteLanguage[] = list;
export const DEFAULT = 'en';

/** What a language's file holds. */
interface Words {
  /** Each phrase by its English. */
  words: Record<string, string>;
  /** What people type in this language to find a page, by its path. */
  search: Record<string, string>;
}
const files = import.meta.glob<Words>('../content/*.json', { import: 'default' });
const NONE: Words = { words: {}, search: {} };
let language = DEFAULT, spoken = NONE;

/** The page's language. */
export const siteLanguage = () => language;
/** Whether the page is in another language than the docs are written in. */
export const translated = () => language !== DEFAULT;
/** What an element in the page's language carries, inside one that is in English. */
export const spokenProps = () => ({ lang: language, dir: siteLanguages.find((l) => l.id === language)?.dir ?? 'ltr' });
/** What an element whose text is in English carries, on a page in another language. */
export const englishProps = () => (translated() ? { lang: DEFAULT, dir: 'ltr' } : {});

/** Takes the language off the front of a path: "/id/components" is id and "/components". A frame has none. */
export function splitLanguage(path: string): { language: string; path: string } {
  const at = siteLanguages.find((l) => l.id !== DEFAULT && (path === `/${l.id}` || path.startsWith(`/${l.id}/`)));
  return at ? { language: at.id, path: path.slice(at.id.length + 1) || '/' } : { language: DEFAULT, path };
}
/** A site path in a language: "/components" is "/id/components" in Indonesian. */
export const pathIn = (path: string, id: string = language) => (id === DEFAULT || path.startsWith('/frame/') ? path : `/${id}${path === '/' ? '' : path}`);

/** Loads a language's words and its components' words, before the first render. */
export async function speak(id: string): Promise<void> {
  const file = files[`../content/${id}.json`];
  const [words, components] = await Promise.all([file && id !== DEFAULT ? fromSite(file) : NONE, loadLanguage(id)]);
  language = id; spoken = words;
  setPageLanguage(components);
  if (typeof document !== 'undefined' && id !== DEFAULT) Object.assign(document.documentElement, spokenProps());
}

/** A phrase of the site's own, given in English, in the page's language, with {name} filled in. A phrase its file
 *  hasn't got shows in English; tools/test/site.mjs holds that each has them all. */
export function say(english: string, values: Record<string, string | number> = {}): string {
  return (spoken.words[english] ?? english).replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));
}
/** The words people type in the page's language to find a page. */
export const searchWords = (path: string): string[] => (spoken.search[path] ?? '').split(/[,、،]\s*/).filter(Boolean);

/** Opens a page in another language, and keeps the choice: from then on an address without a language opens in it
 *  (index.html's script). The examples go along, whatever they were in. */
export function openIn(id: string, path: string): void {
  try { localStorage.setItem('serupa-site-language', id); localStorage.removeItem('serupa-site-example-language'); } catch { /* storage off: this page only */ }
  if (id === language) return;
  window.location.assign(import.meta.env.BASE_URL.replace(/\/$/, '') + pathIn(path, id) + window.location.hash);
}
