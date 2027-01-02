import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { CourseOverview, courseProgress } from './CourseOverview';
import { SerupaProvider } from '../../internal/provider';
import { formatDuration } from '../../components/Duration/Duration';
// The page's digits as Latin ones, so the words read the same in every language the tests run in.
const latin = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x966));

const active = () => document.activeElement as HTMLElement;
const bar = () => document.querySelector('[role="progressbar"]')!;
const mods = [{ id: 'a', title: 'A', lessons: [{ id: '1', title: 'One', minutes: 5 }, { id: '2', title: 'Two', minutes: 5 }] }, { id: 'b', title: 'B', lessons: [{ id: '3', title: 'Three', minutes: 70 }] }];

// Course overview: modules as headings that open ordered lists of lessons, progress as a named bar with words,
// Continue naming the next lesson, Done boxes named by their lesson, and a change in progress said.
describe('Patterns/Course overview', () => {
  test('progress and the next lesson', () => {
    expect(courseProgress(mods, ['1'])).toMatchObject({ done: 1, total: 3, next: { id: '2' }, nextModule: 'a' });
    expect(courseProgress(mods, ['1', '2'])).toMatchObject({ next: { id: '3' }, nextModule: 'b' });
    expect(courseProgress(mods, ['1', '2', '3'])).toMatchObject({ done: 3, next: null, nextModule: null });
  });

  test('the lessons\' times and the course\'s total read in the page\'s language: Indonesian "1 j, 30 mnt", not "1 h 30 min"', async () => {
    await render(<SerupaProvider locale="id"><CourseOverview /></SerupaProvider>);
    const words = (n: number) => formatDuration(n, 'id', { unit: 'minute' });
    // Shown, a number and its unit are held together with a no-break space.
    const text = (t: string | null | undefined) => (t ?? '').replace(/\u00a0/g, ' ');
    expect([text(document.body.textContent).includes(`${words(237)} in all`), text(document.querySelector('time[datetime="PT1H30M"]')?.textContent)]).toEqual([true, words(90)]);
  });

  test('one main and h1, the skip link first, modules as headings, and the next one\'s lessons open', async () => {
    const screen = await render(<CourseOverview />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Typography for the screen']);
    expect(screen.getByRole('heading', { level: 2 }).elements()).toHaveLength(3);
    expect(screen.getByRole('button', { name: /Setting text/ }).element().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: /Seeing type/ }).element().getAttribute('aria-expanded')).toBe('false');
    expect(bar().getAttribute('aria-valuetext')).toMatch(/^(4|٤) of (10|١٠) lessons$/);
    expect(screen.getByRole('link', { name: 'Continue: Leading' }).element().getAttribute('href')).toBe('#lesson-l5');
    expect(screen.getByRole('checkbox', { name: 'Done: Kerning and tracking' }).elements()).toHaveLength(1);
  });

  test('marking a lesson done moves progress and Continue on, and says so', async () => {
    const onDoneChange = vi.fn();
    const screen = await render(<CourseOverview onDoneChange={onDoneChange} />);
    await screen.getByRole('checkbox', { name: 'Done: Leading' }).click();
    expect(onDoneChange).toHaveBeenLastCalledWith('l5', true);
    await expect.poll(() => bar().getAttribute('aria-valuetext')).toMatch(/^(5|٥) of /);
    expect(screen.getByRole('link', { name: 'Continue: Kerning and tracking' }).elements()).toHaveLength(1);
    await expect.poll(() => document.body.textContent).toMatch(/(5|٥) of (10|١٠) lessons done\./);
    await screen.getByRole('checkbox', { name: 'Done: Leading' }).click();
    expect(onDoneChange).toHaveBeenLastCalledWith('l5', false);
    expect(screen.getByRole('link', { name: 'Continue: Leading' }).elements()).toHaveLength(1);
  });

  test('the last lesson done: the certificate, and it\'s said', async () => {
    const screen = await render(<CourseOverview modules={mods} defaultDone={['1', '2']} />);
    await screen.getByRole('checkbox', { name: 'Done: Three' }).click();
    expect(screen.getByRole('link', { name: 'Get your certificate' }).elements()).toHaveLength(1);
    await expect.poll(() => document.body.textContent).toContain('Every lesson done. Your certificate is ready.');
    expect(screen.getByRole('button', { name: /B/ }).element().textContent).toContain('Done');
  });

  test('while loading, one placeholder; a failed load says so, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<CourseOverview loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading the course']);
    expect(document.querySelectorAll('main h1')).toHaveLength(1);
    await screen.rerender(<CourseOverview loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load the course' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('a module of one lesson counts it as one lesson', async () => {
    const screen = await render(<CourseOverview modules={mods} />);
    expect(latin(document.querySelector('main')!.textContent)).toContain('0 of 1 lesson');
    expect(latin(document.querySelector('main')!.textContent)).not.toContain('of 1 lessons');
    await screen.unmount();
  });

  test('a course of one lesson says one lesson', async () => {
    const screen = await render(<CourseOverview modules={[mods[1]!]} />);
    expect(latin(document.querySelector('main')!.textContent)).toContain('1 lesson ·');
    await screen.unmount();
  });
});

describe('CourseOverview: no lessons, a module with none, long titles, modules that come later (Gemini 31 Dec)', () => {
  const en = (ui: React.ReactNode) => <SerupaProvider locale="en-US">{ui}</SerupaProvider>;
  test('a course with no lessons says so, with no progress, certificate or "0 of 100"', async () => {
    await render(en(<CourseOverview modules={[]} defaultDone={[]} />));
    expect(document.body.textContent).toContain('No lessons yet');
    expect(document.body.textContent).not.toMatch(/of 100|finished every lesson|certificate/);
  });

  test('a module with no lessons isn’t "Done"', async () => {
    await render(en(<CourseOverview modules={[{ id: 'a', title: 'First', lessons: [{ id: 'x', title: 'One', minutes: 5 }] }, { id: 'b', title: 'Coming soon', lessons: [] }]} defaultDone={[]} />));
    const head = [...document.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent?.includes('Coming soon'))!;
    expect(head.textContent).toContain('No lessons yet');
    expect(head.textContent).not.toContain('Done');
  });

  test('modules that arrive after a first render with none open the one with the next lesson', async () => {
    const screen = await render(en(<CourseOverview modules={[]} defaultDone={[]} />));
    await screen.rerender(en(<CourseOverview modules={[{ id: 'a', title: 'First module', lessons: [{ id: 'x', title: 'One', minutes: 5 }] }]} defaultDone={[]} />));
    const head = [...document.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent?.includes('First module'))!;
    await expect.poll(() => head.getAttribute('aria-expanded')).toBe('true');
  });

  test('long unbroken titles wrap at 320 px', async () => {
    await page.viewport(320, 720);
    try {
      const long = 'SuperLongUnbrokenTitleWithoutAnySpacesOrBreaks2026';
      await render(en(<CourseOverview title={long} teacher={long} modules={[{ id: 'a', title: long, lessons: [{ id: 'x', title: long, minutes: 5 }] }]} defaultDone={[]} />));
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    } finally { await page.viewport(900, 700); }
  });
});

test('a long course counts its done lessons by lookup, not by scanning the list for each (Gemini 1 Jan)', () => {
  const lessons = Array.from({ length: 2000 }, (_, i) => ({ id: 'l' + i, title: 'Lesson ' + i, minutes: 5 }));
  const done = lessons.slice(0, 1999).map((l) => l.id);
  let scans = 0;
  const watched = new Proxy(done, { get(t, k, r) { if (k === 'includes') scans++; return Reflect.get(t, k, r) as unknown; } });
  const p = courseProgress([{ id: 'm1', title: 'All', lessons }], watched);
  expect(p.done).toBe(1999);
  expect(p.next?.id).toBe('l1999');
  expect(scans).toBe(0);
});
