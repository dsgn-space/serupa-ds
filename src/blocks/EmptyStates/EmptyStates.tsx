'use client';
import * as React from 'react';
import { AddCircle, CloudOff, Lock } from '../../material/outlined';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Link } from '../../components/Link/Link';
import { announce } from '../../internal/announce';

/* Empty states (BL5): the four empties most apps need, each with its next step, built from EmptyState only, for an app
   to copy. What they carry (WCAG 2.2):
   - 3.3.3 / 2.4.6: each says what happened in words and offers the way out as a real button or link, not only a
     picture.
   - 4.1.3: the ones that appear after something the person did (no results, failed to load) are said once,
     politely; the first-run and no-access ones are on the page when it arrives, so they aren't.
   - 2.2.1 / 3.2.2: nothing retries or requests on its own; the person presses the button.
   - Each takes its words as props, English by default, so a page in another language passes its own. */

export interface EmptyFirstRunProps {
  /** "No projects yet". */
  title?: string | undefined;
  /** What it's for, and what the first step is. */
  description?: string | undefined;
  /** The first step's button: "New project". */
  createLabel: string;
  /** The button that makes the first one was pressed. */
  onCreate: () => void;
  /** A guide for people who want to read first. */
  learnHref?: string | undefined;
  /** The guide link's words. Default: "How it works". */
  learnLabel?: string | undefined;
  /** The level of its heading, one under the page's own. */
  headingLevel?: 2 | 3 | 4 | 5 | undefined;
  /** 'md' (default) on a page, or 'sm' inside a card, a table or a panel, as EmptyState's own size. */
  size?: 'sm' | 'md' | undefined;
}

/** The first visit: nothing made yet, and the one button that makes the first. */
export function EmptyFirstRun({ title = 'Nothing here yet', description, createLabel, onCreate, learnHref, learnLabel = 'How it works', headingLevel, size }: EmptyFirstRunProps) {
  return (
    <EmptyState icon={AddCircle} title={title} description={description} headingLevel={headingLevel} size={size}
      actions={<><Button onClick={onCreate}>{createLabel}</Button>{learnHref ? <Link href={learnHref}>{learnLabel}</Link> : null}</>} />
  );
}

export interface EmptyNoResultsProps {
  /** What was searched for. Shown in the title: No results for “mars”. */
  query: string;
  /** The title, from the query. Default: No results for “query”. */
  title?: ((query: string) => string) | undefined;
  /** Default: "Check the spelling, or try fewer words." */
  description?: string | undefined;
  /** Other searches to try, such as a spelling fix. */
  suggestions?: string[] | undefined;
  /** A suggested search was pressed. Gets its words. */
  onSuggestion?: ((suggestion: string) => void) | undefined;
  /** Adds Clear filters, the usual way out. */
  onClearFilters?: (() => void) | undefined;
  /** The level of its heading, one under the page's own. */
  headingLevel?: 2 | 3 | 4 | 5 | undefined;
  /** 'md' (default) on a page, or 'sm' inside a card, a table or a panel, as EmptyState's own size. */
  size?: 'sm' | 'md' | undefined;
}

/** A search or filter that found nothing: the query in the title, searches to try, and Clear filters. Said once. */
export function EmptyNoResults({ query, title = (q) => `No results for “${q}”`, description = 'Check the spelling, or try fewer words.', suggestions, onSuggestion, onClearFilters, headingLevel, size }: EmptyNoResultsProps) {
  return (
    <EmptyState icon="search_off" announce title={title(query)} description={description} headingLevel={headingLevel} size={size}
      suggestions={suggestions} onSuggestion={onSuggestion} onClearFilters={onClearFilters} />
  );
}

export interface EmptyNoAccessProps {
  /** Default: "You don’t have access". */
  title?: string | undefined;
  /** Who can give access, in a sentence: "Ana Putri owns this project. Ask them, or request access here." */
  description: string;
  /** Sends the request. Return a promise: the button then shows it's working, and requestedLabel once it's sent. */
  onRequest?: (() => Promise<unknown>) | undefined;
  /** Default: "Request access". */
  requestLabel?: string | undefined;
  /** Said and shown on the button once the request is sent. Default: "Request sent". */
  requestedLabel?: string | undefined;
  /** Said and shown under the description when onRequest rejects; the button can be pressed again.
      Default: "Couldn’t send the request. Try again." */
  requestFailedLabel?: string | undefined;
  /** Where to go instead: the list this page belongs to. */
  backHref?: string | undefined;
  /** Default: "Go back". */
  backLabel?: string | undefined;
  /** The level of its heading, one under the page's own. */
  headingLevel?: 2 | 3 | 4 | 5 | undefined;
  /** 'md' (default) on a page, or 'sm' inside a card, a table or a panel, as EmptyState's own size. */
  size?: 'sm' | 'md' | undefined;
}

/** A page the person can't see: who can let them in, Request access, and a way back. */
export function EmptyNoAccess({ title = 'You don’t have access', description, onRequest, requestLabel = 'Request access', requestedLabel = 'Request sent', requestFailedLabel = 'Couldn’t send the request. Try again.', backHref, backLabel = 'Go back', headingLevel, size }: EmptyNoAccessProps) {
  // Once sent, the button keeps saying so and does nothing more, so one person can't send the same request twice.
  // It stays focusable (aria-disabled, not disabled), so focus isn't lost from under the keyboard.
  // A request that fails says so, in words under the description and once to a screen reader, and the button stays
  // Request access, so it can be pressed again (GR136). Nothing is said as sent unless onRequest resolved.
  const [sent, setSent] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  // An answer that comes once the page has gone says nothing.
  const alive = React.useRef(true);
  React.useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const request = async () => {
    if (sent || !onRequest) return;
    setFailed(false);
    try { await onRequest(); } catch { if (alive.current) { setFailed(true); announce(requestFailedLabel); } return; }
    if (!alive.current) return;
    setSent(true);
    announce(requestedLabel);
  };
  return (
    <EmptyState icon={Lock} title={title} headingLevel={headingLevel} size={size}
      description={failed ? <>{description}<br /><span className="text-fg-danger">{requestFailedLabel}</span></> : description}
      actions={<>{onRequest ? <Button onClick={request} aria-disabled={sent || undefined}>{sent ? requestedLabel : requestLabel}</Button> : null}{backHref ? <Link href={backHref}>{backLabel}</Link> : null}</>} />
  );
}

export interface EmptyLoadFailedProps {
  /** Default: "Couldn’t load this". */
  title?: string | undefined;
  /** What happened and what to do. Default: "Check your connection, then try again." */
  description?: string | undefined;
  /** Loads again. Return a promise: the button shows it's working until it settles. Without it there's no Try again
   *  button, rather than one that does nothing. */
  onRetry?: (() => Promise<unknown> | void) | undefined;
  /** Default: "Try again". */
  retryLabel?: string | undefined;
  /** A code to give support, shown under the description: "Reference: 7F3A-91". */
  reference?: string | undefined;
  /** The words before the code. Default: "Reference". */
  referenceLabel?: string | undefined;
  /** The level of its heading, one under the page's own. */
  headingLevel?: 2 | 3 | 4 | 5 | undefined;
  /** 'md' (default) on a page, or 'sm' inside a card, a table or a panel, as EmptyState's own size. */
  size?: 'sm' | 'md' | undefined;
}

/** Loading failed: what to do, Try again, and a reference for support. Said once. */
export function EmptyLoadFailed({ title = 'Couldn’t load this', description = 'Check your connection, then try again.', onRetry, retryLabel = 'Try again', reference, referenceLabel = 'Reference', headingLevel, size }: EmptyLoadFailedProps) {
  // Once the retry works, this message and its Try again go: focus would fall to the page. The page's h1 takes it
  // instead, as it does after any action that takes away the button that had focus (2.4.3).
  const retry = React.useRef<HTMLButtonElement>(null);
  React.useLayoutEffect(() => () => {
    const b = retry.current;
    if (!b || b !== document.activeElement) return;
    // Outside a <main> with an h1 (a dialog, a panel, a card of a dashboard), the heading of the section it's in, or
    // that section itself: not its own heading, which goes with it.
    const own = b.closest('[data-component="empty-state"]');
    const box = b.closest<HTMLElement>('section, [role="region"], dialog, [role="dialog"], article, aside');
    const named = box?.getAttribute('aria-labelledby')?.split(' ').map((id) => document.getElementById(id)).find((x) => x && !own?.contains(x));
    const h = b.closest('main')?.querySelector<HTMLElement>('h1') ?? named ?? [...(box?.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6') ?? [])].find((x) => !own?.contains(x)) ?? box;
    if (!h) return;
    if (!h.hasAttribute('tabindex')) { h.tabIndex = -1; h.style.outline = 'none'; }
    h.focus();
  }, []);
  return (
    <EmptyState icon={CloudOff} announce title={title} headingLevel={headingLevel} size={size}
      description={reference ? <>{description}<br />{referenceLabel}: <span className="font-mono">{reference}</span></> : description}
      actions={onRetry ? <Button ref={retry} onClick={() => onRetry()}>{retryLabel}</Button> : undefined} />
  );
}
