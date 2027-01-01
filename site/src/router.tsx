// The site's router: the address bar's path picks the page, with no library. A link to another page of the site
// changes the path and the page without a reload; a modified click, a download or another site's link is the
// browser's. Storybook's own links in the docs (?path=/docs/…--docs) are followed to the site's page for them.
import * as React from 'react';
import { pageForFile, pageForStorybook } from './pages';
import { pathIn, siteLanguage, splitLanguage } from './words';
import pkg from '../../package.json';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** A site path ("/components/button") as an address, under the folder the site is served from, in the page's language. */
export const href = (to: string) => BASE + pathIn(to);
const whole = () => (window.location.pathname.startsWith(BASE) ? window.location.pathname.slice(BASE.length) : window.location.pathname).replace(/\/+$/, '') || '/';
/** The site path in the address bar, without its language. */
export const current = () => splitLanguage(whole()).path;
/** The language the address bar names. */
export const languageAsked = () => splitLanguage(whole()).language;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

// The heading of the page being left, from the moment the address changes until the new page's heading takes the focus.
let leaving: { heading: Element | null; text: string | null } | null = null;
const leave = () => { const heading = document.querySelector('#main h1'); leaving = { heading, text: heading?.textContent ?? null }; };
/** Hands the focus to the new page's heading, once it is drawn (the old page stays while the new one loads). On a
 *  reload the browser starts a screen reader on the new page; without one, nothing said the page had changed. */
export function takeFocus(main: HTMLElement | null) {
  const heading = leaving ? main?.querySelector<HTMLElement>('h1') : null;
  if (!heading || (heading === leaving!.heading && heading.textContent === leaving!.text)) return;
  leaving = null;
  heading.tabIndex = -1;
  heading.addEventListener('blur', () => heading.removeAttribute('tabindex'), { once: true });
  heading.focus({ preventScroll: true });
}

/** Go to a site path, with an optional #section. */
export function navigate(to: string, { replace = false } = {}) {
  const [path = '/', hash] = to.split('#');
  const same = path === current();
  window.history[replace ? 'replaceState' : 'pushState'](null, '', href(path) + (hash ? '#' + hash : ''));
  if (!same && !replace) leave();
  for (const fn of listeners) fn();
  if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
  else if (!same) window.scrollTo(0, 0);
}

// The path a page is drawn for ahead of time, into its HTML (tools/site/prerender.mjs), where there is no address bar.
let drawing = '/';
/** Draws the next render for this path, outside a browser. */
export const drawFor = (path: string) => { drawing = path; };

/** The current site path, without a trailing slash: "/" or "/components/button". */
export function usePath(): string {
  // In the browser the page drawn ahead of time is taken over at the address it was drawn for, so the first render
  // reads the address too.
  return React.useSyncExternalStore(subscribe, current, () => (typeof window === 'undefined' ? drawing : current()));
}

// The repository's files on GitHub, for a link the docs write relative to a file of it (CONTRIBUTING.md, LICENSE).
const REPO = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '') + '/blob/main/';

// Pages only Storybook has, and what the site has in their place.
const ELSEWHERE: Record<string, string> = { introduction: '/getting-started', 'guides-choose-a-component': '/components', 'versioning-and-tools': '/changelog#versioning' };

/** Where a link in the docs leads on the site: a Storybook link's page, a page's .mdx file's page, another file of the
 *  repository on GitHub, or the href as it is. */
export function resolve(to: string): string {
  // A link written relative to its file, as GitHub follows it: on the site the browser would take it relative to the
  // page's address, to a page there is none of (/changelog linked /CONTRIBUTING.md).
  // Only a file's name (README.md, LICENSE) or a folder's (docs/rfcs/): an example's own relative link stays as it is.
  const file = /^(?![/#?]|[a-z][a-z0-9+.-]*:)(?:\.{1,2}\/)*((?:[\w.-]+\/)*(?:[\w-]+\.[a-z]+|[A-Z][A-Z_]+|[\w.-]+\/))(#.*)?$/.exec(to);
  if (file) {
    // Another component's guide (../SplitButton/README.md, in a guide or an example's note) is its page here.
    const guide = /^(?:src\/components\/)?(\w+)\/README\.md$/.exec(file[1]!)?.[1];
    const page = guide ? pageForFile(`src/components/${guide}/${guide}.mdx`) : file[1]!.endsWith('.mdx') ? pageForFile(file[1]!) : undefined;
    return page ? page.path + (file[2] ?? '') : REPO + file[1]! + (file[2] ?? '');
  }
  // A docs link may name a section of its page (#props): it leads to the same section of the site's page.
  const story = /^\?path=\/(docs|story)\/([a-z0-9-]+?)(?:--([a-z0-9-]+))?(#[\w-]+)?$/.exec(to);
  if (!story) return to;
  const page = pageForStorybook(story[2]!);
  if (!page) return ELSEWHERE[story[2]!] ?? to;
  return page.path + (story[1] === 'story' && story[3] ? '#' + story[3] : story[4] ?? '');
}

if (typeof window !== 'undefined') {
  // Back and Forward, not a #section of the same page.
  let shown = current();
  listeners.add(() => { shown = current(); });
  window.addEventListener('popstate', () => { if (current() !== shown) leave(); for (const fn of listeners) fn(); });
  // One listener for every link on the page: the components' own links, the Markdown's and the docs' plain <a>s.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href]');
    if (!a || a.getAttribute('target') || a.hasAttribute('download')) return;
    const raw = a.getAttribute('href')!;
    const to = resolve(raw);
    if (to.startsWith('?path=')) { e.preventDefault(); return; }   // a Storybook page the site doesn't have
    if (!to.startsWith('/') || to.startsWith('//')) return;        // another site, #section, mailto:
    const path = to.startsWith(BASE + '/') || to === BASE ? to.slice(BASE.length) || '/' : to;
    // Another language's address is a page of its own: the browser opens it.
    const at = splitLanguage(path);
    if (at.path !== path && at.language !== siteLanguage()) return;
    e.preventDefault();
    navigate(at.path);
  });
  // Opened at a Storybook address (a link copied from the docs): go to the site's page for it.
  const asked = new URLSearchParams(window.location.search).get('path');
  // A page the site doesn't have says so, rather than showing the front page. The address's own #section goes along, unless the Storybook link named one.
  if (asked) { const to = resolve('?path=' + asked); navigate(to.startsWith('?') ? '/not-found' : to.includes('#') || !window.location.hash ? to : to + window.location.hash, { replace: true }); }
}

/** A link to a site path. Serupa's components get it through configure({ link }), so their href is a site path too. */
export const RouterLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(function RouterLink({ href: to, ...rest }, ref) {
  const target = to == null ? undefined : resolve(to);
  // eslint-disable-next-line jsx-a11y-x/anchor-has-content -- the content comes with the props
  return <a ref={ref} href={target != null && target.startsWith('/') && !target.startsWith('//') ? href(target) : target} {...rest} />;
});
