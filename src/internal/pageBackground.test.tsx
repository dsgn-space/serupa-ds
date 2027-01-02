import { describe, expect, test } from 'vitest';

// Build a page says every page is bg-bg, whatever it's built from, so nothing flashes from white to gray between two
// screens of one app. Before, the screens made of Cards were bg-bg-sunken and the rest bg-bg, side by side in one app.
const guide = Object.values(import.meta.glob<string>('../../docs/BuildAPage.mdx', { eager: true, query: '?raw', import: 'default' }))[0] ?? '';
const sources = import.meta.glob<string>('../patterns/*/*.tsx', { eager: true, query: '?raw', import: 'default' });
const gray = (files: Record<string, string>) => Object.entries(files)
  .filter(([file, src]) => !/\.test\.tsx$/.test(file) && (/min-h-screen[^"]*\bbg-bg-sunken\b/.test(src) || /<(?:AppShell|Workspace)\b[^>]*background="muted"/.test(src)))
  .map(([file]) => file.split('/')[2]!);

describe('Page background', () => {
  test('every pattern draws its page on bg-bg, as Build a page says', () => {
    expect(guide).toContain('The page is `bg-bg`, on every screen');
    expect(Object.keys(sources).length).toBeGreaterThan(60);
    expect(gray(sources)).toEqual([]);
  });
  test('the check finds a gray page', () => {
    expect(gray({ '../patterns/A/A.tsx': '<div className="flex min-h-screen bg-bg-sunken text-fg">', '../patterns/B/B.tsx': '<AppShell background="muted" header={x}>',
      '../patterns/C/C.tsx': '<div className="min-h-screen bg-bg text-fg"><p className="bg-bg-sunken">' })).toEqual(['A', 'B']);
  });
});
