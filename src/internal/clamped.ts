/** Whether the text of an element cut with line-clamp runs past its last line: more than `slack` px of it is hidden.
 *  Chromium counts the lines past the clamp in scrollHeight. WebKit's line-clamp (Playwright 1.66.1's build, December
 *  2026) lays them out no more, so scrollHeight there equals the height shown, and the text read as fitting. Where
 *  scrollHeight says it fits, the element is read once more without the clamp, and its style put back as it was,
 *  before the page paints. Browser only: call it from an effect. */
export function clampedOver(el: HTMLElement, slack = 0): boolean {
  const shown = el.clientHeight;
  if (el.scrollHeight > shown + slack) return true;
  // Unclamped through the style object, never the style attribute, which a strict Content-Security-Policy refuses.
  // display: block ends the clamp in every engine; line-clamp: none alone doesn't in Chrome 129, which reads only a
  // number there.
  const st = el.style, had = el.hasAttribute('style');
  const keep = ['display', '-webkit-line-clamp', 'line-clamp'].map((p) => [p, st.getPropertyValue(p), st.getPropertyPriority(p)] as const);
  st.setProperty('display', 'block', 'important');
  st.setProperty('-webkit-line-clamp', 'none', 'important');
  st.setProperty('line-clamp', 'none', 'important');
  const full = el.scrollHeight;
  for (const [p, v, prio] of keep) { if (v) st.setProperty(p, v, prio); else st.removeProperty(p); }
  if (!had && !st.length) el.removeAttribute('style');
  return full > shown + slack;
}
