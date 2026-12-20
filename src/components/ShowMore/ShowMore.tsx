'use client';
import * as React from 'react';
import { cn, domId, omit, useIsoLayoutEffect } from '../../internal/cn';
import { named } from '../../internal/component';
import { onFontsLoaded } from '../../internal/fontsLoaded';
import { useSettings } from '../../internal/provider';
import { Button } from '../Button/Button';
import { en as words } from './labels';
import { useControllable } from '../../internal/controllable';

export interface ShowMoreProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How many lines show while it's closed (1 to 6); the last is cut with an ellipsis. Default: 3. */
  lines?: number | undefined;
  /** Open (controlled): all of it shows. Use with onExpandedChange. */
  expanded?: boolean | undefined;
  /** Open at first (uncontrolled). Default: false. */
  defaultExpanded?: boolean | undefined;
  /** Called with the new open state when the button is pressed. */
  onExpandedChange?: ((expanded: boolean) => void) | undefined;
  /** The long text: a string, or paragraphs. */
  children?: React.ReactNode;
}

/* ShowMore: long text cut after a few lines, with a "Show more" button under it that shows the rest and becomes
   "Show less". The button appears only when the text is cut (measured, and again when its width changes), so short
   text shows as it is. The hidden lines stay in the page: screen readers read them and find-in-page finds them;
   the button is for the eye. The line count goes in an attribute the CSS reads, not a style attribute, so the cut
   holds under a strict Content Security Policy, before any script runs. */
const OWN = { lines: 1, expanded: 1, defaultExpanded: 1, onExpandedChange: 1, className: 1, children: 1 } as const;

function ShowMoreRender({ ref, ...props }: ShowMoreProps & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, OWN);
  const L = useSettings(words).labels;
  const base = domId('srp-sm', React.useId());
  const lines = Math.min(6, Math.max(1, Math.floor(Number(props.lines)) || 3));
  const [expanded, setOwn, controlled] = useControllable(props.expanded, !!props.defaultExpanded, 'ShowMore', 'expanded');
  const open = !!expanded;
  const content = React.useRef<HTMLDivElement | null>(null);
  // Until it's measured (on the server, and the first render), open text counts as long: open from the start is
  // usually long text, so its Show less is in the page's first HTML, and short text drops it before the page paints.
  const [cut, setCut] = React.useState(open);
  // Opened with the button: then Show less stays while it's open, even once a wider box would fit the text, so the
  // button someone is on doesn't go from under them. Opened from the start (defaultExpanded), it shows only for text
  // that would be cut.
  const [opened, setOpened] = React.useState(false);
  // Show less pressed on text that now fits: the button goes, and focus goes to the text rather than to the page.
  const refocus = React.useRef(false);
  // Whether the text is cut closed: measured after each render, when its box changes size, and when a web font
  // arrives (the text rewraps in a box that keeps its size, so no ResizeObserver fires). Open, it is measured as it
  // would be closed: cut for a moment, inside the layout effect, before the page paints.
  useIsoLayoutEffect(() => {
    const n = content.current;
    if (!n) return;
    // Not while printing: the whole text fits on paper, and measuring then took the (hidden) button out and put it
    // back after, a re-render in the middle of printing.
    const measure = () => {
      if (window.matchMedia?.('print').matches) return;
      if (open) { n.classList.add('srp-show-more__text--cut'); n.setAttribute('data-lines', String(lines)); }
      const over = n.scrollHeight > n.clientHeight + 1;
      if (open) { n.classList.remove('srp-show-more__text--cut'); n.removeAttribute('data-lines'); }
      setCut(over);
      if (!open && !over && refocus.current) { n.tabIndex = -1; n.focus({ preventScroll: true }); }
      refocus.current = false;
    };
    measure();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    if (ro) ro.observe(n);
    const stop = onFontsLoaded(measure);
    return () => { if (ro) ro.disconnect(); stop(); };
  }, [open, lines, props.children]);
  // The state as last pressed, not as last drawn: two presses before a render open it and close it again.
  const now = React.useRef(open);
  useIsoLayoutEffect(() => { now.current = open; });   // every render: a controlled expanded that stays put resets it
  const toggle = (e: React.MouseEvent<HTMLElement>) => {
    const next = !now.current;
    now.current = next;
    setOpened(next);
    refocus.current = !next && e.currentTarget === document.activeElement;
    if (!controlled) setOwn(next);
    if (props.onExpandedChange) props.onExpandedChange(next);
  };
  return (
    <div {...rest} ref={ref} className={cn('srp-show-more', props.className)} data-component="show-more" data-expanded={open ? '' : undefined}>
      <div id={base + '-text'} ref={content} className={cn('srp-show-more__text', !open && 'srp-show-more__text--cut')}
        data-lines={open ? undefined : lines}>{props.children}</div>
      {cut || (open && opened) ? (
        <Button variant="link" size="sm" className="srp-show-more__toggle" aria-expanded={open} aria-controls={base + '-text'} onClick={toggle}>
          {open ? L.showLess : L.showMore}
        </Button>
      ) : null}
    </div>
  );
}

/** Long text cut after a few lines, with a Show more button that shows the rest.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const ShowMore = /* @__PURE__ */ named('ShowMore', ShowMoreRender);
