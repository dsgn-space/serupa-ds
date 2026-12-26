/// <reference types="vite/client" />
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { partFiles, storyElement, type Meta } from '../../tools/test/vitest/stories';

/* One send per press, in every block and pattern: a button pressed twice before it shows it's busy sends once.
   React draws the busy state only after the click's handler returns, so each screen holds its own guard (a ref, or
   the promise handed to Button); DataImport's Import and CartSummary's Check out each sent twice before theirs.
   Every story is drawn with each of its part's sends (a prop typed to return a promise) answering never, and each of
   its buttons in turn is pressed twice in one go; a send heard twice fails. */

const SOURCES = import.meta.glob<string>(['../patterns/*/*.tsx', '../blocks/*/*.tsx', '!../**/*.stories.tsx', '!../**/*.test.tsx'], { query: '?raw', import: 'default', eager: true });
// A send: a prop that can return a promise, `onX?: ((…) => Promise<…>)` or `=> unknown`, on one line of the props.
const sends: Record<string, Set<string>> = {};
for (const [path, src] of Object.entries(SOURCES)) {
  const set = (sends[path.split('/').at(-2)!] ||= new Set());
  for (const m of src.matchAll(/\b(on[A-Z]\w*)\??:[^\n;]*=>[^\n;]*(?:\bPromise(?:Like)?<|\bunknown\b)/g)) set.add(m[1]!);
}
// ErrorPages' Try again reloads the page by default, which would end the test run.
const SKIP = new Set(['ErrorPages']);

const parts = Object.entries(partFiles)
  .map(([file, mod]) => ({ name: file.split('/').at(-2)!, mod }))
  .filter(({ name }) => !SKIP.has(name) && sends[name]?.size);
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const pressable = () => [...document.querySelectorAll<HTMLButtonElement>('button:not([disabled]):not([aria-disabled="true"])')]
  .filter((b) => b.offsetParent !== null);

describe('a double press sends once', () => {
  test('the check finds the sends', () => {
    expect(sends.DataImport).toContain('onImport');
    expect(sends.CartSummary).toContain('onCheckout');
    expect(parts.length).toBeGreaterThan(20);
  });

  test.each(parts.map((p) => [p.name, p.mod] as const))('%s', async (name, mod) => {
    // A form or link a press reaches stays on this page.
    const stay = (e: Event) => { if (e.type === 'submit' || (e.target as Element).closest?.('a[href]')) e.preventDefault(); };
    window.addEventListener('submit', stay);
    window.addEventListener('click', stay);
    const twice: string[] = [];
    try {
      const meta = (mod.default || {}) as Meta;
      for (const [exportName, story] of Object.entries(mod)) {
        if (exportName === 'default' || !story || typeof story !== 'object') continue;
        for (let i = 0; ; i++) {
          const spies = Object.fromEntries([...sends[name]!].map((h) => [h, vi.fn(() => new Promise<void>(() => {}))]));
          const screen = await render(storyElement(meta, story, { ...meta.args, ...story.args, ...spies }));
          await pause(0);
          const button = pressable()[i];
          if (!button) { await screen.unmount(); break; }
          button.click();
          button.click();
          await pause(20);
          const said = (button.textContent || button.getAttribute('aria-label') || '').trim();
          for (const [h, spy] of Object.entries(spies)) if (spy.mock.calls.length > 1) twice.push(`${exportName}, “${said}”: ${h} ×${spy.mock.calls.length}`);
          await screen.unmount();
        }
      }
    } finally {
      window.removeEventListener('submit', stay);
      window.removeEventListener('click', stay);
    }
    expect(twice).toEqual([]);
  }, 120_000);
});
