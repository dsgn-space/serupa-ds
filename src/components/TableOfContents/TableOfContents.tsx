'use client';
import * as React from 'react';
import { cn, domId, omit, useMergedRef } from '../../internal/cn';
import { reducedMotion as reduced } from '../../internal/mediaList';
import { named } from '../../internal/component';
import { pageHash } from '../../internal/hash';
import { useSettings } from '../../internal/provider';
import { useServerStyles } from '../../internal/serverStyles';
import { en as words } from './labels';

/** One entry: the id of the heading it goes to, its text, and its level (2 for an h2). */
export interface TocItem {
  id: string;
  label: React.ReactNode;
  /** 2 (default) for a section, 3 for one under it, and so on: each step indents it. */
  level?: number | undefined;
}

export interface TableOfContentsProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** The entries. Leave it out to read them from the headings in `container`. */
  items?: TocItem[] | undefined;
  /** Where to find the headings when items is left out: an element, or a selector. Default: the page's <main>, else <body>. */
  container?: Element | string | null | undefined;
  /** Which headings it lists, as a selector. Default: "h2, h3". */
  headings?: string | undefined;
  /** The title over the list, and the landmark's name. Default: "On this page"; null for none (then name it with aria-label). */
  title?: React.ReactNode | null | undefined;
  /** How far from the top of the window a heading counts as reached, in pixels: past it, its section is the current one.
   *  Set it to a sticky header's height plus a little. Default: 96. */
  offset?: number | undefined;
  /** "list" (default): the title and the links. "rail": a narrow column of short dashes, one per heading, indented by
   *  level, the current section's in the accent color; pointing at it, focusing a link or tapping it shows the full
   *  list in a panel over the page. For a side column with little room. */
  variant?: 'list' | 'rail' | undefined;
}

const slug = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'section';

function TableOfContentsRender({ ref, ...props }: TableOfContentsProps & React.RefAttributes<HTMLElement>) {
  const sds = useSettings(words), L = sds.labels;
  const rest = omit(props, { items: 1, container: 1, headings: 1, title: 1, offset: 1, variant: 1, className: 1 } as const);
  const rail = props.variant === 'rail';
  const titleId = domId('srp-toc', React.useId()) + '-title';
  const offset = props.offset ?? 96;
  const [found, setFound] = React.useState<TocItem[]>([]);
  const items = props.items || found;
  const [current, setCurrent] = React.useState<string | null>(null);
  const selector = props.headings || 'h2, h3';
  // After a click, the clicked section stays current while the page scrolls to it (until it stops, or a second).
  const pinned = React.useRef(0);
  // Each entry's indent is an inline style: after hydration under a strict CSP it's applied again (serverStyles).
  const styled = useServerStyles(ref);

  // Read the headings once mounted, again when headings are added, removed or renamed later (content loaded after
  // the page, a tab that renders its panel), and when what to read changes.
  React.useEffect(() => {
    if (props.items) return;
    const box = typeof props.container === 'string' ? document.querySelector(props.container) : props.container || document.querySelector('main') || document.body;
    if (!box) return;
    let last = '', frameId = 0, hashDone = false;
    const read = () => {
      frameId = 0;
      const used = new Set<string>();
      const next = [...box.querySelectorAll<HTMLElement>(selector)].filter((h) => !h.closest("[data-component='table-of-contents']") && !h.closest('[hidden]:not([hidden="until-found"])')).map((h) => {
        // An id from the heading's text for a heading without one, kept unique on the page.
        if (!h.id) { const b = slug(h.textContent); let id = b, n = 2; while (document.getElementById(id) || used.has(id)) id = b + '-' + n++; h.id = id; }
        used.add(h.id);
        return { id: h.id, label: h.textContent, level: Number(h.tagName.slice(1)) || 2 };
      });
      const key = JSON.stringify(next);
      if (key !== last) { last = key; setFound(next); }
      // A shared link to a heading whose id is made here (#beta-part): the browser looked for it before it existed,
      // so the page opened at the top. Go there once, as the browser would have, the first time the id exists.
      if (!hashDone) {
        const hash = pageHash();
        const h = hash ? document.getElementById(hash) : null;
        if (!hash) hashDone = true;
        else if (h && used.has(hash)) { hashDone = true; h.scrollIntoView({ block: 'start' }); }
      }
    };
    read();
    // Only the headings' own changes matter: mutations inside this list (its links re-render) are left out.
    const watch = new MutationObserver((list) => {
      const mine = (n: Node) => { const e = n instanceof Element ? n : n.parentElement; return !!e && !!e.closest("[data-component='table-of-contents']"); };
      if (frameId || list.every((m) => mine(m.target))) return;
      frameId = requestAnimationFrame(read);
    });
    // hidden too: a heading in a part of the page that's hidden isn't listed, and is once that part shows.
    watch.observe(box, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
    return () => { watch.disconnect(); if (frameId) cancelAnimationFrame(frameId); };
  }, [props.items, props.container, selector]);

  // The current section: the last heading whose top has passed the offset line (the first one before any has).
  const ids = items.map((i) => i.id).join('\n');
  React.useEffect(() => {
    if (!ids) return;
    const list = ids.split('\n');
    let frame = 0;
    // The box the headings scroll in: the page, or a pane of its own (overflow auto or scroll) around them.
    const scroller = (): HTMLElement | null => {
      for (let e = document.getElementById(list[0] ?? '')?.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
        const o = getComputedStyle(e).overflowY;
        if ((o === 'auto' || o === 'scroll' || o === 'overlay') && e.scrollHeight > e.clientHeight) return e;
      }
      return null;
    };
    const update = () => {
      frame = 0;
      if (Date.now() < pinned.current) return;
      const pane = scroller(), top = pane ? pane.getBoundingClientRect().top : 0;
      let at: string | null = null;
      for (const id of list) {
        const h = document.getElementById(id);
        if (!h) continue;
        if (h.getBoundingClientRect().top - top - offset <= 1 || at == null) at = id;
        else break;
      }
      // At the very bottom, the last section is current even when its heading can't reach the line.
      // Only once scrolled: a page too short to scroll is at its bottom and its top, and the first section is current.
      const bottom = pane ? pane.scrollTop > 0 && pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2 : window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (bottom) { const last = list[list.length - 1]; if (last && document.getElementById(last)) at = last; }
      setCurrent(at);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const onEnd = () => { pinned.current = 0; };
    update();
    // Scroll doesn't bubble, but it reaches the document while capturing: the page's scroll and a pane's alike.
    const opts = { capture: true, passive: true } as const;
    document.addEventListener('scroll', onScroll, opts);
    document.addEventListener('scrollend', onEnd, { capture: true });
    window.addEventListener('resize', onScroll);
    return () => { document.removeEventListener('scroll', onScroll, opts); document.removeEventListener('scrollend', onEnd, { capture: true }); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [ids, offset]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const h = document.getElementById(id);
    if (!h) return;
    e.preventDefault();
    pinned.current = Date.now() + 1000;
    h.scrollIntoView({ behavior: reduced(h) ? 'auto' : 'smooth', block: 'start' });
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
    // The decoded fragment: location.hash is percent-encoded, so "#日本" never equals it.
    if (pageHash() !== id) window.history.pushState(null, '', '#' + id);
    setCurrent(id);
  };

  // A link that takes focus in the rail's panel is scrolled into the panel's view. WebKit doesn't, as the panel is still
  // hidden when focus arrives. Measured on the layout, not on the panel's scale while it grows in.
  const reveal = (e: React.FocusEvent<HTMLDivElement>) => {
    const p = e.currentTarget, a = e.target.getBoundingClientRect(), r = p.getBoundingClientRect();
    const k = r.height / p.offsetHeight || 1, top = (a.top - r.top) / k - p.clientTop + p.scrollTop, end = top + a.height / k;
    if (top < p.scrollTop) p.scrollTop = top; else if (end > p.scrollTop + p.clientHeight) p.scrollTop = end - p.clientHeight;
  };
  // The rail's panel: shown by the pointer over it or focus in it (CSS), and by a tap (open). Escape hides it until the
  // pointer or focus leaves (dismissed), as content shown on hover or focus must be dismissible (WCAG 1.4.13).
  const [open, setOpen] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const navEl = React.useRef<HTMLElement | null>(null);
  const setNav = useMergedRef(styled, (n: HTMLElement | null) => { navEl.current = n; });
  React.useEffect(() => {
    if (!open) return;
    // A tap anywhere else closes it.
    const away = (e: PointerEvent) => { if (navEl.current && !navEl.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [open]);
  // The mouse over the rail shows the panel wherever focus is, so Escape anywhere on the page hides it then too.
  const [hovered, setHovered] = React.useState(false);
  React.useEffect(() => {
    if (!(hovered || open) || dismissed) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); setDismissed(true); setOpen(false); } };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [hovered, open, dismissed]);
  const railHandlers = rail ? {
    // Escape inside it is the panel's alone: a Dialog or Drawer around it stays open.
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => { if (props.onKeyDown) props.onKeyDown(e); if (e.key === 'Escape' && !e.defaultPrevented && !dismissed) { e.preventDefault(); e.stopPropagation(); setDismissed(true); setOpen(false); } },
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => { if (props.onPointerEnter) props.onPointerEnter(e); if (e.pointerType === 'mouse') setHovered(true); },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { if (props.onPointerLeave) props.onPointerLeave(e); if (e.pointerType === 'mouse') setHovered(false); if (e.pointerType === 'mouse' && navEl.current && !navEl.current.contains(document.activeElement)) setDismissed(false); },
    // Focus coming in from outside shows the panel again, even under a mouse that hid it with Escape.
    onFocus: (e: React.FocusEvent<HTMLElement>) => { if (props.onFocus) props.onFocus(e); if (!e.currentTarget.contains(e.relatedTarget)) setDismissed(false); },
    onBlur: (e: React.FocusEvent<HTMLElement>) => { if (props.onBlur) props.onBlur(e); if (!e.currentTarget.contains(e.relatedTarget)) { setDismissed(false); setOpen(false); } },
  } : null;

  const title = props.title === undefined ? L.tocTitle : props.title;
  // An empty title ('' or false) is no title, as null is: no empty heading for the list to be named by.
  const titled = title != null && title !== false && title !== '';
  const minLevel = items.reduce((m, i) => Math.min(m, i.level ?? 2), 6);
  const list = (
    <ul className="srp-toc__list" role="list">
      {items.map((it) => (
        <li key={it.id} className="srp-toc__item" style={{ '--srp-toc-depth': Math.max(0, (it.level ?? 2) - minLevel) } as React.CSSProperties}>
          <a className="srp-toc__link" href={'#' + it.id} aria-current={current === it.id ? 'location' : undefined} onClick={(e) => { go(e, it.id); if (rail) setOpen(false); }}>{it.label}</a>
        </li>
      ))}
    </ul>
  );
  const head = titled ? <p className="srp-toc__title" id={titleId}>{title}</p> : null;
  // No sections given: no "On this page" landmark with nothing in it.
  if (props.items && !props.items.length) return null;
  return (
    <nav {...rest} {...railHandlers} ref={setNav} className={cn('srp-toc', rail && 'srp-toc--rail', props.className)} data-component="table-of-contents"
      data-variant={rail ? 'rail' : undefined} data-open={rail && open ? '' : undefined} data-dismissed={rail && dismissed ? '' : undefined}
      aria-labelledby={props['aria-label'] || props['aria-labelledby'] || !titled ? props['aria-labelledby'] : titleId}>
      {rail ? <>
        {/* The dashes are a picture of the list: the links are in the panel, for the keyboard and screen readers. A
            tap (touch or pen) shows the panel, as the pointer over it does with a mouse. */}
        <div className="srp-toc__rail" aria-hidden="true" onPointerDown={(e) => { if (e.pointerType !== 'mouse') { setDismissed(false); setOpen((o) => !o); } }}>
          {items.map((it) => <span key={it.id} className="srp-toc__dash" data-current={current === it.id ? '' : undefined}
            style={{ '--srp-toc-depth': Math.min(2, Math.max(0, (it.level ?? 2) - minLevel)) } as React.CSSProperties} />)}
        </div>
        <div className="srp-toc__panel" onFocus={rail ? reveal : undefined}>{head}{list}</div>
      </> : <>{head}{list}</>}
    </nav>
  );
}

/* TableOfContents: an "On this page" list of links to the page's sections, as a navigation landmark. It reads the
   headings from the page (giving an id to one that has none) or takes items. As the page scrolls, the link to the
   section being read is marked aria-current="location" and highlighted: the last heading above the offset line.
   A click scrolls to the heading (smoothly, unless motion is reduced), puts its id in the address, and moves focus to
   it, so the next Tab continues from there. */
/** An "On this page" list of links to the page's sections, marking the one being read.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const TableOfContents = /* @__PURE__ */ named('TableOfContents', TableOfContentsRender);
