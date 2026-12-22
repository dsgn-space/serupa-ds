// The site's own pages (the front page, the story, the theme gallery, the showcase), each loaded when someone goes to
// it: with them in the first script, every docs page also brought their screens, samples and icons.
import * as React from 'react';
import { Loader } from '../../src/components/Loader/Loader';
import { fromSite } from './reload';
import { Shell } from './Shell';
import { say } from './words';

export const VIEWS: Record<string, () => Promise<React.ComponentType>> = {
  '/': () => import('./Home').then((m) => m.Home),
  '/about': () => import('./About').then((m) => m.About),
  '/themes': () => import('./Themes').then((m) => m.Themes),
  '/showcase': () => import('./Showcase').then((m) => m.Showcase),
  '/draft-a': () => import('./draft/Drafts').then((m) => m.DraftA),
  '/draft-b': () => import('./draft/Drafts').then((m) => m.DraftB),
  '/draft-c': () => import('./draft/Drafts').then((m) => m.DraftC),
  '/draft-d': () => import('./draft/Drafts2').then((m) => m.DraftD),
  '/draft-e': () => import('./draft/Drafts2').then((m) => m.DraftE),
  '/draft-f': () => import('./draft/Drafts2').then((m) => m.DraftF),
  '/draft-g': () => import('./draft/Drafts3').then((m) => m.DraftG),
  '/draft-h': () => import('./draft/Drafts4').then((m) => m.DraftH),
  '/draft-i': () => import('./draft/Drafts5').then((m) => m.DraftI),
  '/draft-j': () => import('./draft/Drafts6').then((m) => m.DraftJ),
};
const loaded = new Map<string, React.ComponentType>();
/** Loads one of VIEWS, which View then draws at once. */
export const loadView = (path: string): Promise<void> => fromSite(VIEWS[path]!).then((view) => { loaded.set(path, view); });

/** One of the site's own pages, by its path. Already loaded (drawn ahead of time, or seen before), it is there from
 *  the first render. */
export function View({ path }: { path: string }) {
  const [Page, setPage] = React.useState(() => loaded.get(path));
  const [failed, setFailed] = React.useState<Error | null>(null);
  React.useEffect(() => {
    if (Page) return;
    let live = true;
    loadView(path).then(() => { if (live) setPage(() => loaded.get(path)); }, (e: unknown) => { if (live) setFailed(e instanceof Error ? e : new Error(String(e))); });
    return () => { live = false; };
  }, [path, Page]);
  if (failed) throw failed;
  return Page ? <Page /> : <Shell><div className="site-loading"><Loader size="lg" label={say('Loading the page')} /></div></Shell>;
}
