/// <reference types="vite/client" />
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { partFiles, storyElement, type Meta } from '../../tools/test/vitest/stories';
import { announcerIdle } from './announce';
import { toast, watchToasts } from '../components/Toast/Toast';

/* Nothing said for a screen that has gone, in every block and pattern: an answer that comes once the person has left
   (closed the dialog, moved on) says nothing, since what it would speak of isn't there. Every story is drawn with
   each of its part's sends (a prop typed to return a promise) answering only when told, each of its buttons in turn
   is pressed, the story is taken off the page, and then every send answers; a word said after that fails. A toast is
   the page's, not the screen's: one that confirms what the send did still shows, and says so, on the next screen. */

const SOURCES = import.meta.glob<string>(['../patterns/*/*.tsx', '../blocks/*/*.tsx', '!../**/*.stories.tsx', '!../**/*.test.tsx'], { query: '?raw', import: 'default', eager: true });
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
const regions = () => [...document.querySelectorAll('[data-srp-announcer], [data-srp-announcer-assertive]')];

describe('nothing is said once a screen has gone', () => {
  test.each(parts.map((p) => [p.name, p.mod] as const))('%s', async (name, mod) => {
    const stay = (e: Event) => { if (e.type === 'submit' || (e.target as Element).closest?.('a[href]')) e.preventDefault(); };
    window.addEventListener('submit', stay);
    window.addEventListener('click', stay);
    const late: string[] = [];
    try {
      const meta = (mod.default || {}) as Meta;
      for (const [exportName, story] of Object.entries(mod)) {
        if (exportName === 'default' || !story || typeof story !== 'object') continue;
        for (let i = 0; ; i++) {
          const answers: (() => void)[] = [];
          const spies = Object.fromEntries([...sends[name]!].map((h) => [h, () => new Promise<void>((done) => { answers.push(() => done()); })]));
          const screen = await render(storyElement(meta, story, { ...meta.args, ...story.args, ...spies }));
          await pause(0);
          const button = pressable()[i];
          if (!button) { await screen.unmount(); break; }
          const said = (button.textContent || button.getAttribute('aria-label') || '').trim();
          button.click();
          await pause(20);
          await screen.unmount();
          if (!answers.length) continue;
          await expect.poll(announcerIdle, { timeout: 3000 }).toBe(true);
          for (const r of regions()) r.textContent = '';
          const toasts: string[] = [];
          const stop = watchToasts((t) => { toasts.push([t.title, t.description].filter((w) => typeof w === 'string').join('. ')); });
          for (const answer of answers) answer();
          await pause(30);
          await expect.poll(announcerIdle, { timeout: 3000 }).toBe(true);
          stop();
          toast.dismiss();
          let words = regions().map((r) => (r.textContent || '').trim()).filter(Boolean).join(' / ');
          for (const t of toasts) if (t) words = words.split(t).join('');
          words = words.replace(/^[\s./\u00a0]+$/, '');
          if (words) late.push(`${exportName}, “${said}”: ${words}`);
          for (const r of regions()) r.textContent = '';
        }
      }
    } finally {
      window.removeEventListener('submit', stay);
      window.removeEventListener('click', stay);
    }
    expect(late).toEqual([]);
  }, 180_000);
});
