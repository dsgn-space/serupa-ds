// module state: refs attach only in a browser, so a server request never sets it.
let seen: IntersectionObserver | undefined;

/** Marks an element with `data-off-screen` while none of it shows, so its CSS can stop motion nobody sees: an endless
    animation has the browser redo the page on every frame, scrolling included. One observer for the whole page. Returns
    what stops it. */
export function watchOffScreen(el: Element | null): (() => void) | undefined {
  if (!el || typeof IntersectionObserver === 'undefined') return undefined;
  const all = seen ||= new IntersectionObserver(function (list) {
    for (const e of list) e.target.toggleAttribute('data-off-screen', !e.isIntersecting);
  });
  all.observe(el);
  return function () { all.unobserve(el); };
}
