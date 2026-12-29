/** Whether the text of an element cut with line-clamp runs past its last line: more than `slack` px of it is hidden.
 *  Chromium counts the lines past the clamp in scrollHeight. WebKit's line-clamp (Playwright 1.66.1's build, December
 *  2026) lays them out no more, so scrollHeight there equals the height shown, and the text read as fitting. Where
 *  scrollHeight says it fits, the element is read once more without the clamp, and its style put back as it was,
 *  before the page paints. Browser only: call it from an effect. */
export function clampedOver(el: HTMLElement, slack = 0): boolean {
  const shown = el.clientHeight;
  if (el.scrollHeight > shown + slack) return true;
  const had = el.getAttribute('style');
  el.style.setProperty('-webkit-line-clamp', 'none', 'important');
  el.style.setProperty('line-clamp', 'none', 'important');
  const full = el.scrollHeight;
  if (had === null) el.removeAttribute('style');
  else el.setAttribute('style', had);
  return full > shown + slack;
}
