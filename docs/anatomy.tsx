// Anatomy diagrams (128): a component's parts, numbered on the live component. The parts come from its README's
// "## Anatomy" section, a numbered list of `**Name** (`.selector`): what it is`, so the picture and the words come
// from one place and tools/test/anatomy.mjs can check that every part is in the story it's drawn on.
//   ## Anatomy
//
//   Drawn from the `Confirmation` story.        (", opened." after it: the diagram opens the story's menu or popover)
//
//   1. **Panel** (`.srp-dialog__panel`): the box over the dimmed page.
import * as React from 'react';
import { DocsContext, Story } from '@storybook/addon-docs/blocks';

export type AnatomyPart = { n: number; name: string; selector: string };
export type Anatomy = { story?: string; opened?: boolean; parts: AnatomyPart[] };

/** The parts and the story an "## Anatomy" section names. */
export function parseAnatomy(section: string): Anatomy {
  const drawn = /^Drawn from the `(\w+)` story(, opened)?\./m.exec(section);
  const parts = [...section.matchAll(/^(\d+)\. \*\*(.+?)\*\* \(`([^`]+)`\)/gm)].map((m) => ({ n: Number(m[1]), name: m[2]!, selector: m[3]! }));
  return { story: drawn?.[1], opened: !!drawn?.[2], parts };
}

// export name → the story id's last part, as Storybook makes it (FullScreen → full-screen, WithRTL → with-rtl)
const idPart = (exportName: string) => exportName.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();

type Box = { n: number; x: number; y: number; w: number; h: number };

/** Whether an element shows in the boxes around it that scroll or clip sideways: a carousel's slide out of view isn't
 *  what its number points at. */
function inView(e: Element, until: Element): boolean {
  const own = e.getBoundingClientRect();
  for (let p = e.parentElement; p && p !== until; p = p.parentElement) {
    if (getComputedStyle(p).overflowX === 'visible') continue;
    const r = p.getBoundingClientRect();
    if (r.width > 0 && (own.right <= r.left + 1 || own.left >= r.right - 1)) return false;
  }
  return true;
}

/** Where an element is drawn: its own box, or the boxes of what's in it when it has no size of its own (a mark that
 * only places its label), or nothing when it isn't drawn or can't be seen. */
function drawnBox(e: Element): { left: number; top: number; right: number; bottom: number } | null {
  // A part laid out but not shown (a loading button's icon, faded out under its spinner) isn't pointed at: the next
  // one that shows is.
  const cs = getComputedStyle(e);
  if (cs.visibility === 'hidden' || cs.opacity === '0') return null;
  const own = e.getBoundingClientRect();
  if (own.width > 0 && own.height > 0) return own;
  // A dot drawn as a line with no length has no box: its stroke is all there is of it (Sparkline's).
  if (e instanceof SVGElement && cs.stroke !== 'none' && own.width === 0 && own.height === 0) {
    const half = parseFloat(cs.strokeWidth) / 2;
    return { left: own.left - half, top: own.top - half, right: own.left + half, bottom: own.top + half };
  }
  const rs = [...e.querySelectorAll('*')].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  if (!rs.length) return null;
  return { left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) };
}

// Nothing in an anatomy picture scrolls the page: it is a picture, opened on arrival. A Tour scrolls its step's element
// into view and focuses its panel, which brought the page down to the anatomy as it loaded.
if (typeof window !== 'undefined') {
  const proto = window.HTMLElement.prototype, into = proto.scrollIntoView, focus = proto.focus;
  proto.scrollIntoView = function (this: HTMLElement, ...args: Parameters<typeof into>) { if (!this.closest('.sb-anatomy__stage')) into.apply(this, args); };
  proto.focus = function (this: HTMLElement, options?: FocusOptions) { focus.call(this, this.closest('.sb-anatomy__stage') ? { ...options, preventScroll: true } : options); };
}

/** The story with each part outlined and numbered. An overlay (a dialog, a popover) is drawn from a still copy of it
 * set open in the page's flow, under the story, so its parts can be pointed at without opening anything. */
export function AnatomyDiagram({ parts, story, opened }: Anatomy) {
  const ctx = React.useContext(DocsContext);
  const stories = ctx.componentStories();
  const chosen = (story && stories.find((s) => s.id.endsWith('--' + idPart(story)))) || stories[0];
  const stage = React.useRef<HTMLDivElement>(null);
  const frozen = React.useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = React.useState<Box[]>([]);
  // A picture: the list under it names each part. The stage turns inert once the story has had a moment to open
  // what it opens on arrival, so the copies above can be taken first.
  const [still, setStill] = React.useState(false);
  React.useEffect(() => { const t = setTimeout(() => setStill(true), 800); return () => clearTimeout(t); }, []);
  React.useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let frame = 0;
    // Still copies of the story's overlays, open and in flow, without ids (the story keeps its own). Each is copied
    // the first time it's there with content: a menu or popover a story opens on arrival may close once the stage
    // turns inert.
    const copied = new WeakSet<Element>();
    // The copy is what's numbered, so the live one closes: a menu or popover a story opens on arrival would otherwise
    // stay over the docs page. A panel the component keeps drawn while its state says open (Tour's, which also
    // outlines its step's element) is asked to close as a person would, with Escape, so its state agrees.
    const shut = (o: HTMLElement) => {
      if (o instanceof HTMLDialogElement) { if (!o.open) return; o.close(); }
      else if (o.matches(':popover-open')) { try { o.hidePopover(); } catch { /* closed already */ } }
      else if (o.dataset.state !== 'open') return;
      if (o.getAttribute('role') === 'dialog' && !(o instanceof HTMLDialogElement)) o.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    };
    const freeze = () => {
      const box = frozen.current;
      if (!box) return;
      for (const o of el.querySelectorAll<HTMLElement>('dialog, [popover]')) {
        if (box.contains(o)) continue;
        // Copied already and open again (the story opened it once more: a Tour shown again as it lays out): closed
        // again, as the picture has its copy. Left open, it stayed over the docs page (nightly, 21 Dec).
        if (copied.has(o)) { shut(o); continue; }
        // Empty, or a tooltip's words alone, which are only copied where the tooltip is what the picture shows.
        if (!o.childElementCount && !(o.textContent && parts.some((p) => o.matches(p.selector)))) continue;
        // A picture or an icon still loading is copied blank (Lightbox's stage hides it until it says it's loaded): wait for it,
        // as its arrival changes the markup and measures again.
        if ([...o.querySelectorAll('img')].some((i) => !i.complete) || o.querySelector('[data-state="loading"], [data-icon]:empty')) continue;
        copied.add(o);
        // One copy a panel: a component may draw its panel anew as it opens (Tour's), which left two copies side by side.
        const dup = [...box.children].some((x) => x.className === o.className && x.textContent === o.textContent);
        const c = o.cloneNode(true) as HTMLElement;
        c.removeAttribute('popover');
        c.removeAttribute('hidden');
        for (const k of ['left', 'top', 'right', 'bottom', 'inset', 'position-anchor', 'visibility']) c.style.removeProperty(k);   // where it was placed, and the hiding it does while it measures where to go
        if (c.dataset.state === 'closed') c.dataset.state = 'open';
        for (const x of [c, ...c.querySelectorAll('[id]')]) x.removeAttribute('id');
        if (c instanceof HTMLDialogElement) c.setAttribute('open', '');
        if (!dup) box.append(c);
        shut(o);
      }
    };
    // "opened": a menu or popover that only has content while open is opened once the story is there, copied, and
    // the page put back as it was (scroll and focus), so reading the page doesn't jump to it.
    let open: ReturnType<typeof setTimeout> | undefined, release: ReturnType<typeof setTimeout> | undefined, unstay = () => {};
    const openOnce = () => {
      const trigger = opened && open === undefined ? el.querySelector<HTMLElement>('[aria-haspopup][aria-expanded="false"]') : null;
      if (!trigger) return;
      const { scrollX, scrollY } = window, had = document.activeElement as HTMLElement | null;
      // The page stays where it is while the story opens and closes again: a Tour scrolls its step's element into
      // view, and closing hands focus back to its button, which scrolled the page down to the anatomy on arrival.
      const stay = () => window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
      window.addEventListener('scroll', stay);
      trigger.click();
      open = setTimeout(() => {
        freeze();
        if (trigger.getAttribute('aria-expanded') === 'true') trigger.click();   // closed again: the copy stays
        stay();
        had?.focus?.({ preventScroll: true });
        measure();
        release = setTimeout(() => window.removeEventListener('scroll', stay), 600);
      }, 150);
      unstay = () => window.removeEventListener('scroll', stay);
    };
    const measure = () => {
      freeze();
      openOnce();
      const o = el.getBoundingClientRect();
      const found: Box[] = [];
      for (const p of parts) {
        // The first one that is drawn: a part can be in the markup more than once (one per item), or hidden in one.
        const hit = [...(frozen.current?.querySelectorAll(p.selector) || []), ...el.querySelectorAll(p.selector)].filter((e) => inView(e, el)).map(drawnBox).find(Boolean);
        // Kept inside the stage: a part wider than a box that scrolls (a long code line) is outlined where it shows,
        // not past the page's edge, where at 320px it made the docs scroll sideways (WCAG 1.4.10).
        const l = hit ? Math.max(hit.left, o.left) : 0, r = hit ? Math.min(hit.right, o.right) : 0;
        if (hit && r > l) found.push({ n: p.n, x: l - o.left, y: hit.top - o.top, w: r - l, h: hit.bottom - hit.top });
      }
      setBoxes((was) => (JSON.stringify(was) === JSON.stringify(found) ? was : found));
    };
    // At most one measure a frame, and never put off: a story that changes its markup every frame (a chart that
    // re-lays out after a resize) pushed a debounced one back each time, and in WebKit the boxes kept the old, wider
    // size for seconds after the page narrowed, so the docs scrolled sideways at 320px.
    const later = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; measure(); }); };
    const ro = new ResizeObserver(later);
    ro.observe(el);
    const mo = new MutationObserver(later);
    mo.observe(el, { subtree: true, childList: true, attributes: true });
    // Showing a popover changes no markup the observer sees: its toggle says so.
    el.addEventListener('toggle', later, true);
    // Nor does a part that fades in (Loader's, after its delay): the end of its motion does.
    el.addEventListener('animationend', later, true);
    el.addEventListener('transitionend', later, true);
    // One copied already stays closed: a Tour whose step's element scrolls back into view shows its panel again, and
    // closing it each time it came back left it open over the docs page whenever a check looked in between (CI,
    // 26 Dec). beforetoggle can be called off before it opens.
    const keepShut = (e: Event) => { if ((e as ToggleEvent).newState === 'open' && copied.has(e.target as Element)) e.preventDefault(); };
    el.addEventListener('beforetoggle', keepShut, true);
    const t = setTimeout(measure, 300);   // after the story's fonts and its own first layout
    later();
    return () => { for (const type of ['toggle', 'animationend', 'transitionend']) el.removeEventListener(type, later, true); el.removeEventListener('beforetoggle', keepShut, true); ro.disconnect(); mo.disconnect(); cancelAnimationFrame(frame); clearTimeout(t); clearTimeout(open); clearTimeout(release); unstay(); };
  }, [parts, chosen?.id, opened]);
  // Each number outside its outline's top-left corner; one that would sit on an earlier number (parts nested or side
  // by side: an alert's icon and title, an accordion's header and title) moves along the top edge until it's clear.
  const placed: { mx: number; my: number }[] = [];
  const marks = [...boxes].sort((a, b) => a.n - b.n).map((b) => {
    let mx = b.x - 17;
    const my = b.y - 17;
    while (placed.some((p) => Math.abs(p.mx - mx) < 22 && Math.abs(p.my - my) < 22)) mx += 22;
    placed.push({ mx, my });
    return { ...b, mx, my };
  });
  if (!chosen) return null;
  return <figure className="sb-anatomy sb-unstyled" role="img" aria-label={`Anatomy: ${parts.length} parts, numbered as in the list that follows`}>
    <div className="sb-anatomy__stage" ref={stage} inert={still} aria-hidden="true">
      <Story of={chosen.moduleExport} />
      <div className="sb-anatomy__frozen" ref={frozen} />
      {marks.map((b) => <React.Fragment key={b.n}>
        {/* The outline stands 3px off the part, so it shows on a part filled in the brand color (a primary button)
            and doesn't cover its edge; the number sits outside the outline's corner, off the part's text. */}
        <span className="sb-anatomy__box" style={{ transform: `translate(${b.x - 3}px, ${b.y - 3}px)`, width: b.w + 6, height: b.h + 6 }} />
        <span className="sb-anatomy__n" style={{ transform: `translate(${b.mx}px, ${b.my}px)` }}>{b.n}</span>
      </React.Fragment>)}
    </div>
  </figure>;
}
