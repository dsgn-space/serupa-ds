import { reflow } from './reflow';

// Where each row stood in its list, by its data-key, when it was last noted: along the list's axis, in the list's own
// coordinates, so a scroll between two moves isn't one.
// module state: browser only, by the list element itself. Rows are noted in effects and handlers, never in a render.
const places = new WeakMap<HTMLElement, Map<string, number>>();
const rowsOf = (list: HTMLElement) => ([...list.children] as HTMLElement[]).filter((r) => r.dataset.key !== undefined);
const at = (r: HTMLElement, across: boolean) => (across ? r.offsetLeft : r.offsetTop);

/** Notes where a list's rows stand, for the next glide to start from. */
export function notePlaces(list: HTMLElement, across = false): void {
  places.set(list, new Map(rowsOf(list).map((r) => [r.dataset.key!, at(r, across)])));
}

/** Glides the rows that changed place to where they are now (FLIP): each starts where it showed (mid-way through an
 *  earlier move, or where the pointer left it), offset by translate, and the transition in the component's CSS takes it
 *  to its new place; reduced motion has none, so it moves at once. held, the row under the pointer, is left to follow it.
 *  Call it in a layout effect after the rows are drawn. across: the rows run sideways. */
export function glide(list: HTMLElement, held: string | null, across = false): void {
  const rows = rowsOf(list), was = places.get(list), next = new Map<string, number>(), moved: [HTMLElement, number][] = [];
  // The window in the rows' own offsets: a row out of it before and after the move has nothing to show gliding, so it
  // isn't measured (End in a list of 1,000 moves every row, and read each one's style).
  const first = rows[0], d = first ? first.getBoundingClientRect()[across ? 'left' : 'top'] - at(first, across) : 0;
  const lo = -d, hi = (across ? window.innerWidth : window.innerHeight) - d;
  for (const r of rows) {
    // Lifted out of the list (a card carried over a board), it has no place in it.
    if (r.dataset.lifted !== undefined) continue;
    const key = r.dataset.key!, to = at(r, across), from = was?.get(key);
    next.set(key, to);
    // A row in its old place still glides there when the pointer has just let go of it somewhere else (its transform).
    if (from === undefined || key === held || (from === to && !r.style.transform)) continue;
    const size = across ? r.offsetWidth : r.offsetHeight, out = (p: number) => p + size < lo || p > hi;
    if (out(from) && out(to)) continue;
    const cs = getComputedStyle(r), t = cs.transform === 'none' ? null : new DOMMatrix(cs.transform);
    const shift = (t ? (across ? t.m41 : t.m42) : 0) + (parseFloat(cs.translate.split(' ')[across ? 0 : 1] ?? '') || 0);
    const by = Math.round(from + shift - to);
    if (by) moved.push([r, by]);
  }
  places.set(list, next);
  if (!moved.length) return;
  for (const [r, by] of moved) { r.dataset.flip = ''; r.style.translate = across ? by + 'px 0' : '0 ' + by + 'px'; }
  reflow(list);   // one reflow: they start from where they were
  for (const [r] of moved) { delete r.dataset.flip; r.style.translate = ''; }
}
