// The site's pages by address, drawn in the browser (main.tsx) and ahead of time into each page's HTML (server.tsx).
import * as React from 'react';
import { configure } from '../../src/internal/config';
import { Button } from '../../src/components/Button/Button';
import { EmptyState } from '../../src/components/EmptyState/EmptyState';
import { Heading } from '../../src/components/Heading/Heading';
import { ErrorBoundary } from '../../src/components/ErrorBoundary/ErrorBoundary';
import { Doc, loadDoc, type Loaded } from './Doc';
import type { StoryEntry } from './stories';
import { takeOver } from './drawn';
import { Frame, frameEntry } from './Frame';
import { Index } from './Index';
import { pageAt, sections } from './pages';
import { RouterLink, usePath } from './router';
import { Shell } from './Shell';
import { say } from './words';
import { loadView, View, VIEWS } from './views';

// Every Serupa component with an href (Navbar, Sidebar, Card, Button, Link) goes through the site's router.
configure({ link: RouterLink });

function NotFound() {
  React.useEffect(() => { document.title = `${say('Page not found')} · Serupa`; }, []);
  return <Shell>
    <Heading level={1} className="sr-only">{say('Page not found')}</Heading>
    <EmptyState icon="explore_off" title={say('There’s no page here')} description={say('The address may be old, or mistyped.')} headingLevel={2}
      actions={<><Button href="/">{say('Go to the front page')}</Button><Button href="/components" variant="outline">{say('Browse the components')}</Button></>} />
  </Shell>;
}

type Initial = Loaded | StoryEntry | null;
/** What the page at a site path needs before it can be drawn whole: a docs page's content, a frame's story, or
 *  nothing. */
export const preload = (path: string): Promise<Initial> => {
  if (path.startsWith('/frame/')) return frameEntry(path.slice(7));
  if (path in VIEWS) return loadView(path).then(() => null);
  const page = pageAt(path);
  return page ? loadDoc(page) : Promise.resolve(null);
};

/** The page for the address. initial is what preload gave for it. */
export function App({ initial = null }: { initial?: Initial }) {
  const path = usePath();
  const page = pageAt(path);
  const section = sections.find((s) => s.lead && s.path === path);
  // The page drawn ahead of time is taken over once the first render is in: what draws after it is the browser's own.
  // data-site-live: the page answers now. Its script comes after the page has drawn (tools/site/host.mjs), so a check
  // waits for this before it presses anything, rather than for the drawn page's heading.
  React.useEffect(() => { takeOver(false); document.documentElement.setAttribute('data-site-live', ''); }, []);
  return <ErrorBoundary resetKeys={[path]}>
    {path in VIEWS ? <View key={path} path={path} /> : page ? <Doc page={page} initial={initial && 'Content' in initial ? initial : null} /> : section ? <Index key={section.path} section={section} />
      : path.startsWith('/frame/') ? <Frame id={path.slice(7)} initial={initial && 'slug' in initial ? initial : null} /> : <NotFound />}
  </ErrorBoundary>;
}
