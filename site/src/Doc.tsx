// A docs page: the .mdx file Storybook shows, drawn with the site's blocks and elements, with the page's sections
// listed beside it and the pages before and after it under it.
import * as React from 'react';
import { Button } from '../../src/components/Button/Button';
import { ErrorBoundary } from '../../src/components/ErrorBoundary/ErrorBoundary';
import { Loader } from '../../src/components/Loader/Loader';
import { TableOfContents } from '../../src/components/TableOfContents/TableOfContents';
import { DocsContext, PageHeading, type Docs } from './blocks';
import { Guide } from './Guide';
import { takingOver } from './drawn';
import { elements } from './markdown';
import { loadBuiltWith, loadPage, loadProps, pagesOf, sectionOf, titleOf, type BuiltWith, type ComponentDoc, type Page } from './pages';
import { PartDetails } from './Part';
import { href, resolve } from './router';
import { PageWords, Shell } from './Shell';
import { storiesOf } from './stories';
import { say } from './words';

export type Loaded = { page: Page; Content: React.ComponentType<{ components?: Record<string, React.ElementType> }>; docs: ComponentDoc[]; builtWith: BuiltWith | null };

// The page's sections: its h2 and h3, without the headings inside a story, the docs' pictures or a part that starts closed.
const HEADINGS = ['h2', 'h3'].map((h) => `${h}[id]:not([data-site-demo] *, .sb-anatomy *, .sb-dodont *, .sb-unstyled *, .sb-fold__body *)`).join(', ');

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

/** Gives every heading in the article an id (the ones Markdown wrote have none), each once, so the section list
 *  and a #link can reach it. */
function nameHeadings(article: HTMLElement) {
  const taken = new Set([...document.querySelectorAll('[id]')].map((e) => e.id));
  for (const h of article.querySelectorAll<HTMLElement>('h2, h3, h4')) {
    if (h.id || h.closest('[data-site-demo]')) continue;   // a story's own headings are its, not the page's
    const base = slug(h.textContent ?? '');
    let id = base;
    for (let n = 1; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);
    h.id = id;
  }
}

/** Points the docs' Storybook links (?path=/docs/…) at the site's pages, in the address itself, so a new tab or a
 *  copied link goes to the right place. The blocks write some as plain <a>s, and some arrive after the page. */
function pointLinks(root: ParentNode) {
  for (const a of root.querySelectorAll<HTMLAnchorElement>('a[href^="?path="]')) {
    const to = resolve(a.getAttribute('href')!);
    if (!to.startsWith('?')) a.setAttribute('href', href(to.split('#')[0]!) + (to.includes('#') ? '#' + to.split('#')[1] : ''));
  }
}

function PrevNext({ page }: { page: Page }) {
  const section = sectionOf(page.path);
  const list = section ? pagesOf(section) : [];
  const i = list.findIndex((p) => p.path === page.path);
  const prev = list[i - 1], next = list[i + 1];
  if (!prev && !next) return null;
  return <nav className="site-prevnext" aria-label={say('More pages')} data-print="hide">
    {prev && <Button variant="outline" href={prev.path} startIcon="arrow_back"><span className="sr-only">{say('Previous')}: </span>{prev.name}</Button>}
    {next && <Button className="site-prevnext__next" variant="outline" href={next.path} endIcon="arrow_forward"><span className="sr-only">{say('Next')}: </span>{next.name}</Button>}
  </nav>;
}

/** A page's content and its props, loaded: what a page needs before it can be drawn. */
export const loadDoc = (page: Page): Promise<Loaded> =>
  Promise.all([loadPage(page), loadProps(page.component ?? page.part), loadBuiltWith(page.part)]).then(([mod, docs, builtWith]) => ({ page, Content: mod.default, docs, builtWith }));

/** A docs page. With initial, it starts drawn: its HTML was drawn ahead of time (tools/site/prerender.mjs), or loaded
 *  before the page was taken over. */
export function Doc({ page, initial = null }: { page: Page; initial?: Loaded | null }) {
  const [loaded, setLoaded] = React.useState<Loaded | null>(() => (initial?.page === page ? initial : null));
  const given = React.useRef(initial?.page);
  // A page drawn ahead of time may have been scrolled before the browser took it over: it stays where the reader is.
  const drawnAhead = React.useRef(takingOver() ? page : null);
  const [failed, setFailed] = React.useState<Error | null>(null);
  // How many times the article has been named: the section list reads the headings again when it changes.
  const [named, setNamed] = React.useState(0);
  const article = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (given.current === page) return;   // it came loaded
    given.current = undefined;
    let live = true;
    setFailed(null);
    loadDoc(page).then((d) => { if (live) setLoaded(d); }, (e: unknown) => { if (live) setFailed(e instanceof Error ? e : new Error(String(e))); });
    return () => { live = false; };
  }, [page]);
  // The page that's showing: the last one loaded stays until the next has arrived, so the frame never empties.
  const shown = loaded;
  const ready = shown?.page === page;
  React.useEffect(() => {
    if (!ready || !article.current) return;
    // The page keeps its own title: an example that names the tab as a whole page would (the error pages) doesn't
    // rename the docs page it's shown on, for a reader or a crawler that runs the page.
    const title = titleOf(page);
    document.title = title;
    const keep = new MutationObserver(() => { if (document.title !== title) document.title = title; });
    keep.observe(document.head, { childList: true, subtree: true, characterData: true });
    const el = article.current;
    nameHeadings(el);
    setNamed((n) => n + 1);
    pointLinks(el);
    // Some sections arrive after the page (one that loads its data when drawn): they get ids, and the section list
    // reads the headings again.
    let count = el.querySelectorAll(HEADINGS).length;
    const links = new MutationObserver(() => {
      pointLinks(el);
      nameHeadings(el);
      const now = el.querySelectorAll(HEADINGS).length;
      if (now !== count) { count = now; setNamed((n) => n + 1); }
    });
    links.observe(el, { childList: true, subtree: true });
    // A hash that isn't valid percent-encoding ("#%") is taken as written: decoding it threw URIError, and the page broke.
    const hash = ((h) => { try { return decodeURIComponent(h); } catch { return h; } })(window.location.hash.slice(1));
    if (drawnAhead.current !== page) drawnAhead.current = null;   // another page since: it opens at its top
    if (hash) document.getElementById(hash)?.scrollIntoView(); else if (!drawnAhead.current) window.scrollTo(0, 0);
    return () => { links.disconnect(); keep.disconnect(); };
  }, [ready, page]);
  const docs = React.useMemo<Docs>(() => ({ componentStories: () => storiesOf(shown?.page.stories), page: shown?.page ?? null, docs: shown?.docs ?? [], guide: Guide }), [shown]);
  if (failed) throw failed;
  return <Shell english aside={shown && <TableOfContents key={`${shown.page.path}:${named}`} variant="rail" container="#article" headings={HEADINGS} />}>
    {!shown ? <div className="site-loading"><Loader size="lg" label={say('Loading {page}', { page: page.name })} /></div> : <DocsContext.Provider value={docs}>
      <article id="article" ref={article} className="site-doc" aria-busy={!ready || undefined} key={shown.page.path}>
        <ErrorBoundary className="site-broken" title="This page couldn’t be shown" resetKeys={[shown.page.path]}>
          <shown.Content components={{ ...elements, h1: PageHeading }} />
          {shown.page.part && <PartDetails docs={shown.docs} builtWith={shown.builtWith} />}
        </ErrorBoundary>
      </article>
      <PageWords><PrevNext page={shown.page} /></PageWords>
    </DocsContext.Provider>}
  </Shell>;
}
