import { describe, expect, test } from 'vitest';
import script from './theme.js?raw';

type Info = { brand: string; mode: string; theme: string };
type Theme = { get(): Info; set(o: { brand?: string; mode?: string }): Info; onChange(fn: (i: Info) => void): () => void };

// theme.js runs once per page, so each case gets a page of its own: an iframe with the <html> attributes it starts from.
// The iframe shares this page's storage, so no case starts from a choice another one saved.
async function page(htmlAttrs: string) {
  localStorage.removeItem('serupa-theme');
  const frame = document.createElement('iframe');
  frame.srcdoc = `<!doctype html><html ${htmlAttrs}><head><script>${script}</script></head><body><p>x</p></body></html>`;
  document.body.appendChild(frame);
  await new Promise((ok) => frame.addEventListener('load', ok, { once: true }));
  const win = frame.contentWindow as Window & { Serupa: { theme: Theme } };
  return { win, html: frame.contentDocument!.documentElement, done: () => { frame.remove(); localStorage.removeItem('serupa-theme'); } };
}

describe('theme.js', () => {
  test('a page\'s own data-theme of a brand it names with a digit in it, like b2b-dark, is kept', async () => {
    const p = await page('data-brands="b2b" data-theme="b2b-dark"');
    try {
      expect([p.html.getAttribute('data-theme'), p.win.Serupa.theme.get().brand, p.win.Serupa.theme.get().mode]).toEqual(['b2b-dark', 'b2b', 'dark']);
    } finally { p.done(); }
  });

  test('onChange hears a change of mode that keeps the same colors, light to auto under a light system, crossfade or not', async () => {
    const p = await page('data-brand="blue" data-mode="light"');
    try {
      const seen: string[] = [];
      p.win.Serupa.theme.onChange((i) => seen.push(`${i.theme}:${i.mode}`));
      const scheme = p.win.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      p.win.Serupa.theme.set({ mode: scheme === 'dark' ? 'dark' : 'light' });
      p.win.Serupa.theme.set({ mode: 'auto' });
      await expect.poll(() => seen.at(-1)).toBe(`blue-${scheme}:auto`);
    } finally { p.done(); }
  });

  // Gemini's site review, 25 December: on a slowed phone a long docs page took a second to switch, the browser drawing
  // it twice for the crossfade. A crossfade that was slow to start is the last one: the next switch is at once.
  test('after a crossfade that was slow to start, the next switch is made at once, without one', async () => {
    const p = await page('data-brand="blue" data-mode="light"');
    try {
      if (p.win.document.readyState !== 'complete') await new Promise((ok) => p.win.addEventListener('load', ok, { once: true }));
      const doc: { startViewTransition?: (o: { update: () => void }) => object } = p.win.document;
      let fades = 0;
      // A crossfade that takes 200 ms to draw the page as it was before calling the change.
      doc.startViewTransition = (o: { update: () => void }) => {
        fades++;
        const done = new Promise<void>((ok) => p.win.setTimeout(() => { o.update(); ok(); }, 200));
        return { ready: done, updateCallbackDone: done, finished: done, skipTransition() {} };
      };
      p.win.Serupa.theme.set({ mode: 'dark' });
      expect(p.html.getAttribute('data-theme')).toBe('blue-light');
      await expect.poll(() => p.html.getAttribute('data-theme')).toBe('blue-dark');
      p.win.Serupa.theme.set({ mode: 'light' });
      expect([p.html.getAttribute('data-theme'), fades]).toEqual(['blue-light', 1]);
    } finally { p.done(); }
  });
});
