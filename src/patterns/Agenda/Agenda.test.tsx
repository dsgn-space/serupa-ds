import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { Agenda, byStart, clashes, type Session } from './Agenda';

const active = () => document.activeElement as HTMLElement;
const norm = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660));
const panel = () => document.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!;
const count = () => norm(document.getElementById('agenda-count')!.textContent);
const s = (id: string, day: string, start: string, end: string): Session => ({ id, day, start, end, title: id.toUpperCase(), speakers: '', room: '', track: 't' });

// Conference agenda: days as tabs, start times as headings, sessions as named articles, Save a toggle named by its
// session that says how many are saved, clashes said on both, and the filter's count said.
describe('Patterns/Conference agenda', () => {
  test('clashes and start times', () => {
    const list = [s('a', 'd1', '10:00', '11:00'), s('b', 'd1', '10:30', '11:30'), s('c', 'd1', '11:00', '12:00'), s('d', 'd2', '10:00', '11:00')];
    expect(clashes(list, ['a', 'b', 'c', 'd'])).toEqual({ a: ['B'], b: ['A', 'C'], c: ['B'], d: [] });
    expect(clashes(list, ['a', 'c'])).toEqual({ a: [], c: [] });
    expect(byStart(list).map((g) => [g.start, g.sessions.length])).toEqual([['10:00', 2], ['10:30', 1], ['11:00', 1]]);
  });

  test('one main and h1, the skip link first, days as tabs, and sessions as named articles', async () => {
    const screen = await render(<Agenda />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Agenda']);
    expect(screen.getByRole('tab').elements().map((t) => norm(t.textContent))).toEqual(['Day 1', 'Day 2', 'Your agenda (0)']);
    expect(screen.getByRole('article', { name: 'Forms that forgive' }).elements()).toHaveLength(1);
    expect(panel().querySelectorAll('h3')).toHaveLength(4);
    expect(count()).toBe('8 sessions in all');
  });

  test('Save is a toggle named by its session, says how many are saved, and a clash is said on both', async () => {
    const onSavedChange = vi.fn();
    const screen = await render(<Agenda onSavedChange={onSavedChange} />);
    // In Day 1's panel, the first: "Your agenda" holds a second Save for each saved session, in a kept panel hidden by
    // content-visibility, which Playwright's WebKit still counts as visible (it skips checkVisibility there).
    const save = (title: string) => screen.getByRole('tabpanel').first().getByRole('button', { name: new RegExp(`^Saved?: ${title}$`) });
    await save('Tokens across five brands').click();
    expect(save('Tokens across five brands').element().getAttribute('aria-pressed')).toBe('true');
    await expect.poll(() => norm(document.body.textContent)).toContain('Saved. 1 session in your agenda.');
    await save('Forms that forgive').click();
    expect(onSavedChange).toHaveBeenLastCalledWith(['b1', 'a1']);
    expect(screen.getByRole('article', { name: 'Tokens across five brands' }).first().element().textContent).toContain('Clashes with Forms that forgive.');
    expect(screen.getByRole('article', { name: 'Forms that forgive' }).first().element().textContent).toContain('Clashes with Tokens across five brands.');
    await save('Tokens across five brands').click();
    await expect.poll(() => norm(document.body.textContent)).toContain('Removed. 1 session in your agenda.');
    expect(document.body.textContent).not.toContain('Clashes with');
  });

  test('the track filter says how many it shows, and Your agenda lists what\'s saved', async () => {
    const screen = await render(<Agenda defaultSaved={['k2']} />);
    await screen.getByRole('combobox', { name: 'Track' }).selectOptions('Keynote');
    await expect.poll(count).toBe('2 sessions in Keynote');
    expect(panel().querySelectorAll('article')).toHaveLength(1);
    await screen.getByRole('tab').nth(1).click();
    expect(panel().textContent).toContain('Keynote: What we got wrong');
    await screen.getByRole('combobox', { name: 'Track' }).selectOptions('');
    await screen.getByRole('tab').last().click();
    expect(panel().querySelectorAll('article')).toHaveLength(1);
  });

  test('a saved session in its day and in your agenda keeps every id unique', async () => {
    await render(<Agenda defaultSaved={['k1', 'a1', 'b1']} />);
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  test('nothing saved, and a track with nothing on a day', async () => {
    const screen = await render(<Agenda sessions={[s('a', '2026-05-14', '10:00', '11:00'), { ...s('b', '2026-05-15', '10:00', '11:00'), track: 'x' }]} />);
    await screen.getByRole('combobox', { name: 'Track' }).selectOptions('x');
    expect(document.body.textContent).toContain('No sessions in this track today.');
    expect(count()).toBe('1 session in x');
    await screen.getByRole('tab').last().click();
    expect(document.body.textContent).toContain('Nothing saved yet.');
  });

  test('while loading, one placeholder; a failed load says so, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Agenda loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading the agenda']);
    expect(document.querySelectorAll('main h1')).toHaveLength(1);
    await screen.rerender(<Agenda loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load the agenda' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('before the sessions are out: it says so once, without a track filter, "0 sessions" or empty days', async () => {
    const screen = await render(<Agenda sessions={[]} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'The agenda isn’t out yet' })).toBeVisible();
    expect(document.querySelector('main select, main [role="tablist"]')).toBeNull();
    expect(document.querySelector('main')!.textContent).not.toMatch(/\b0 sessions/);
  });
});

describe('Agenda: the saved count, a vanished track, focus and long words (Gemini 31 Dec)', () => {
  test('a saved id the sessions no longer have isn’t counted in "Your agenda"', async () => {
    const screen = await render(<SerupaProvider locale="en-US"><Agenda defaultSaved={['k1', 'deleted-session']} /></SerupaProvider>);
    const mine = screen.getByRole('tab').last();
    await mine.click();
    expect(panel().querySelectorAll('article').length).toBe(1);
    expect(mine.element().textContent).toBe('Your agenda (1)');
  });

  test('when the sessions change and the chosen track is gone, every track shows', async () => {
    const first: Session[] = [{ id: '1', day: '2026-05-14', start: '09:00', end: '10:00', title: 'Alpha', speakers: 'A', room: 'R1', track: 'OldTrack' }];
    const second: Session[] = [{ id: '2', day: '2026-05-14', start: '09:00', end: '10:00', title: 'Beta', speakers: 'B', room: 'R2', track: 'NewTrack' }];
    const screen = await render(<SerupaProvider locale="en-US"><Agenda sessions={first} /></SerupaProvider>);
    await screen.getByRole('combobox', { name: 'Track' }).selectOptions('OldTrack');
    await screen.rerender(<SerupaProvider locale="en-US"><Agenda sessions={second} /></SerupaProvider>);
    expect(document.getElementById('agenda-count')!.textContent).toBe('1 session in all');
  });

  test('removing a session from your agenda moves focus to the next one, then to the heading', async () => {
    const screen = await render(<Agenda defaultSaved={['k1', 'b1']} />);
    await screen.getByRole('tab').last().click();
    const buttons = () => [...panel().querySelectorAll<HTMLButtonElement>('button[aria-pressed]')];
    const next = buttons()[1]!;
    await userEvent.click(buttons()[0]!);
    await expect.poll(() => document.activeElement).toBe(next);
    await userEvent.click(next);
    await expect.poll(() => document.activeElement?.tagName).toBe('H2');
  });

  test('long unbroken speakers and rooms wrap at 320 px', async () => {
    await page.viewport(320, 720);
    try {
      const sessions: Session[] = [{ id: 's1', day: '2026-05-14', start: '09:00', end: '10:00', title: 'SuperLongUnbrokenSessionTitleWithoutAnySpacesOrBreaks2026',
        speakers: 'VeryLongUnbrokenSpeakerNameWithoutSpaces2026', room: 'AuditoriumSuperLongUnbrokenRoomIdentifier2026', track: 'Accessibility' }];
      await render(<Agenda sessions={sessions} defaultSaved={['s1']} />);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    } finally { await page.viewport(900, 700); }
  });
});
