import * as React from 'react';
import { Container, type ContainerSize } from '../../components/Container/Container';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { AppHeader } from '../AppHeader/AppHeader';

/* Page layout: a page on its own, for an app to copy: the product's bar, and one column under it with the same space
   above it and between its parts on every page. What it carries (WCAG 2.2):
   - 2.4.1: a skip link first, past the bar to main.
   - 1.3.1: the bar is the banner, and the page is in main.
   - 3.2.3: the bar is in the same place on every page.
   - 1.4.10: one column that narrows with the screen; nothing scrolls sideways at 320px. */

export interface PageLayoutProps {
  /** The product's name. Default: "Acme". */
  product?: string | undefined;
  /** Its mark, as AppHeader's. */
  mark?: React.ReactNode;
  /** At the other end of the bar: a link back, a button, a bell. */
  actions?: React.ReactNode;
  /** The widest the page gets, as Container's; the bar lines up with it. Default: "lg". */
  size?: ContainerSize | undefined;
  /** "page" (default): the content has the page's padding and width, and the page scrolls. "panes": the content fills
      the space under the bar edge to edge, as tall as the screen from lg up, for panes that scroll on their own: an
      inbox, a map beside its list. */
  layout?: 'page' | 'panes' | undefined;
  /** The page's content is on its way: main says it's busy. Default: false. */
  busy?: boolean | undefined;
  /** The page's main element. */
  ref?: React.Ref<HTMLElement> | undefined;
  /** The page's parts, from its h1 down: each one 32px under the last. */
  children?: React.ReactNode;
}

/** A page on its own: the product's bar, and its parts in one evenly spaced column. */
export function PageLayout({ product, mark, actions, size = 'lg', layout = 'page', busy = false, ref, children }: PageLayoutProps) {
  const panes = layout === 'panes';
  return (
    <div className={`flex min-h-screen flex-col bg-bg text-fg${panes ? ' lg:h-dvh' : ''}`}>
      <SkipLink />
      <AppHeader product={product} mark={mark} size={panes ? 'full' : size}>{actions}</AppHeader>
      <main ref={ref} id="main" aria-busy={busy || undefined} className={panes ? 'flex min-h-0 min-w-0 grow flex-col outline-none' : 'grow outline-none'}>
        {panes ? children : <Container size={size} className="flex flex-col gap-8 py-8">{children}</Container>}
      </main>
    </div>
  );
}
