import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page as browser, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { Appointment, detailProblems, freeDays, slotWords, timeWords, type AppointmentSlot } from './Appointment';
// What the shared announcer has been given to say.
const said = () => [...document.querySelectorAll('[data-srp-announcer]')].map((e) => e.textContent).join(' ');

const active = () => document.activeElement as HTMLElement;
const day = (d: string) => document.querySelector<HTMLElement>(`button[data-date="${d}"]`)!;
const radio = (t: string) => document.querySelector<HTMLInputElement>(`input[type="radio"][value="${t}"]`)!;
const alertText = () => [...document.querySelectorAll('[role="alert"]')].map((e) => e.textContent).join(' ');
const slots: Record<string, AppointmentSlot[]> = {
  '2025-03-04': [{ time: '09:00', free: true }, { time: '09:30', free: false }, { time: '10:00', free: true }],
  '2025-03-06': [{ time: '09:00', free: false }],
};
const page = (over: Partial<React.ComponentProps<typeof Appointment>> = {}) => <Appointment slots={slots} today="2025-03-03" {...over} />;
const fill = async (screen: Awaited<ReturnType<typeof render>>, name: string, email: string) => {
  await screen.getByRole('textbox', { name: /^Name/ }).fill(name);
  await screen.getByRole('textbox', { name: /^Email/ }).fill(email);
};

// Appointment: days without a free time are closed, a taken time is listed and named taken, what's missing is said
// next to its field, and a booking is shown only once the server says so.
describe('Patterns/Appointment', () => {
  test('the days with a free time, a day and time in words, and what\'s wrong with the details', () => {
    expect(freeDays(slots)).toEqual(['2025-03-04']);
    expect(timeWords('14:05', 'en-US')).toBe('2:05 PM');
    expect(slotWords('2025-03-04', '10:30', 'en-US')).toBe('Tuesday, March 4 at 10:30 AM');
    expect(detailProblems({ name: ' ', email: '' })).toEqual({ name: 'Enter your name.', email: 'Enter your email address.' });
    expect(detailProblems({ name: 'Ana', email: 'ana@' })).toEqual({ email: 'Enter an email address like name@example.com.' });
    expect(detailProblems({ name: 'Ana', email: ' ana@example.com ' })).toEqual({});
  });

  test('one main and h1, the skip link first, the calendar named, days with no free time closed, and autofill on the details', async () => {
    const screen = await render(page());
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Book an eye test']);
    expect(['2025-03-04', '2025-03-05', '2025-03-06', '2025-03-02'].map((d) => day(d).getAttribute('aria-disabled'))).toEqual([null, 'true', 'true', 'true']);
    expect(screen.getByRole('textbox', { name: /^Name/ }).element().getAttribute('autocomplete')).toBe('name');
    expect(screen.getByRole('textbox', { name: /^Email/ }).element().getAttribute('autocomplete')).toBe('email');
    expect(['When', 'Where'].map((name) => screen.getByRole('img', { name }).elements().length)).toEqual([1, 1]);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('picking a day says how many times are free and lists them as radios, a taken one disabled and named taken', async () => {
    const screen = await render(page());
    await userEvent.click(day('2025-03-04'));
    await expect.poll(() => document.getElementById('free-times')?.textContent).toMatch(/times free on/);
    // Said through the announcer, on the first pick as on every other.
    await expect.poll(said).toMatch(/times free on/);
    expect([radio('09:00').disabled, radio('09:30').disabled, radio('10:00').disabled]).toEqual([false, true, false]);
    expect(radio('09:30').getAttribute('aria-label')).toMatch(/, taken$/);
    expect(screen.getByRole('group', { name: /^Times on/ }).elements()).toHaveLength(1);
    await userEvent.click(radio('10:00'));
    expect(screen.getByRole('img', { name: 'When' }).element().parentElement!.textContent).toContain(' at ');
  });

  test('Next available picks the first day with a free time and lists its times', async () => {
    const screen = await render(page());
    await screen.getByRole('button', { name: /^Next available: / }).click();
    await expect.poll(() => screen.getByRole('group', { name: /^Times on/ }).elements().length).toBe(1);
    expect(radio('09:00').disabled).toBe(false);
  });

  test('Book with no day, then with no time, says what to choose and moves focus to the calendar, then the times', async () => {
    const onBook = vi.fn();
    const screen = await render(page({ onBook }));
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(alertText).toBe('Choose a day, then a time.');
    expect(active().getAttribute('data-date')).not.toBeNull();
    await userEvent.click(day('2025-03-04'));
    expect(alertText()).toBe('');
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(alertText).toBe('Choose a time.');
    expect(active()).toBe(radio('09:00'));
    await userEvent.click(radio('09:00'));
    expect(alertText()).toBe('');
    expect(onBook).not.toHaveBeenCalled();
  });

  test('missing details are said next to their fields, and focus goes to the first', async () => {
    const onBook = vi.fn();
    const screen = await render(page({ onBook }));
    await userEvent.click(day('2025-03-04'));
    await userEvent.click(radio('09:00'));
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(() => active().id).toBe('appointment-name');
    expect(active().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('textbox', { name: /^Email/ }).element().getAttribute('aria-invalid')).toBe('true');
    await screen.getByRole('textbox', { name: /^Name/ }).fill('Ana Lima');
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(() => active().id).toBe('appointment-email');
    expect(onBook).not.toHaveBeenCalled();
  });

  test('Book sends the day, time and details; the confirmation takes focus; Book another time starts again', async () => {
    const onBook = vi.fn(() => Promise.resolve());
    const screen = await render(page({ onBook }));
    await userEvent.click(day('2025-03-04'));
    await userEvent.click(radio('10:00'));
    await fill(screen, ' Ana Lima ', 'ana@example.com');
    await screen.getByRole('textbox', { name: /^Notes for the optometrist/ }).fill('Contacts ');
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(() => active().tagName).toBe('H2');
    expect(active().textContent).toMatch(/^You’re booked for /);
    expect(onBook).toHaveBeenCalledWith({ day: '2025-03-04', time: '10:00', name: 'Ana Lima', email: 'ana@example.com', note: 'Contacts' });
    expect(document.body.textContent).toContain('ana@example.com');
    await screen.getByRole('button', { name: 'Book another time' }).click();
    await expect.element(screen.getByRole('button', { name: 'Book' })).toBeVisible();
    expect(document.getElementById('free-times')).toBeNull();
  });

  test('a booking that fails says so next to the button and keeps everything; editing takes the message away', async () => {
    const screen = await render(page({ onBook: () => Promise.reject(new Error('taken')) }));
    await userEvent.click(day('2025-03-04'));
    await userEvent.click(radio('10:00'));
    await fill(screen, 'Ana', 'ana@example.com');
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(alertText).toBe('Couldn’t book this time. Try again, or choose another.');
    expect(radio('10:00').checked).toBe(true);
    await screen.getByRole('textbox', { name: /^Name/ }).fill('Ana Lima');
    await expect.poll(alertText).toBe('');
  });

  test('while it loads: the h1 and one placeholder named "Loading times"; a failed load says so and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(page({ loading: true }));
    expect(document.querySelector('h1')?.textContent).toBe('Book an eye test');
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading times']);
    await screen.rerender(page({ loadFailed: true, onRetry }));
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load the times' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('no free times at all: it says so, in place of a month of struck-through days and a form', async () => {
    const screen = await render(<Appointment slots={{}} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No free times' })).toBeVisible();
    expect(document.querySelector('main [role="grid"], main form')).toBeNull();
  });

  test('free times only before today are none: it says so too, and the calendar opens on a day that can be booked', async () => {
    const screen = await render(<Appointment today="2025-03-10" slots={{ '2025-03-04': [{ time: '10:00', free: true }] }} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No free times' })).toBeVisible();
    expect(document.querySelector('main [role="grid"], main form')).toBeNull();
  });
});

describe('Appointment: a second press before the first send settles sends nothing', () => {
  const twice = (l: { element: () => Element }) => { const b = l.element() as HTMLElement; b.click(); b.click(); };
  test('pressing Book twice books once', async () => {
    const onBook = vi.fn((..._a: unknown[]) => new Promise<never>(() => {}));
    const screen = await render(page({ onBook }));
    await userEvent.click(day('2025-03-04'));
    await userEvent.click(radio('10:00'));
    await fill(screen, 'Ana Lima', 'ana@example.com');
    twice(screen.getByRole('button', { name: 'Book' }));
    await expect.poll(() => onBook.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(onBook).toHaveBeenCalledTimes(1);
  });
});

describe('HUNT4: Appointment flows', () => {
  test('HUNT4: the chosen time taken meanwhile (booking fails, the app loads the times again): Book doesn\'t send the taken time again', async () => {
    const onBook = vi.fn((..._a: unknown[]) => Promise.reject(new Error('taken')));
    const screen = await render(page({ onBook }));
    await userEvent.click(day('2025-03-04'));
    await userEvent.click(radio('10:00'));
    await fill(screen, 'Ana Lima', 'ana@example.com');
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(alertText).toBe('Couldn’t book this time. Try again, or choose another.');
    // As the guide says: reject when the time was taken, then load the times again, so it shows as taken.
    const after = { ...slots, '2025-03-04': [{ time: '09:00', free: true }, { time: '09:30', free: false }, { time: '10:00', free: false }] };
    await screen.rerender(page({ onBook, slots: after }));
    await expect.poll(() => radio('10:00').disabled).toBe(true);
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(() => onBook.mock.calls.length > 1 || alertText().includes('Choose a time.')).toBe(true);
    expect(onBook.mock.calls.map((c) => (c[0] as { time: string }).time)).toEqual(['10:00']);
  });

  test('HUNT4: Book another time leaves focus on the page, not on <body>', async () => {
    const screen = await render(page({ onBook: () => Promise.resolve() }));
    await userEvent.click(day('2025-03-04'));
    await userEvent.click(radio('10:00'));
    await fill(screen, 'Ana Lima', 'ana@example.com');
    await screen.getByRole('button', { name: 'Book' }).click();
    await expect.poll(() => active().tagName).toBe('H2');
    (screen.getByRole('button', { name: 'Book another time' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(screen.getByRole('button', { name: 'Book' })).toBeVisible();
    expect(active()).not.toBe(document.body);
  });
});

describe('Appointment: the heading’s article and a long email (Gemini 31 Dec)', () => {
  test('the heading says "a" before a consonant and "an" before a vowel', async () => {
    const slots = { '2025-03-04': [{ time: '09:00', free: true }] };
    const screen = await render(<SerupaProvider locale="en-US"><Appointment service={{ name: 'Dental checkup', minutes: 30, with: 'Dr. Sari', where: 'Clinic' }} slots={slots} today="2025-03-03" /></SerupaProvider>);
    expect(document.querySelector('h1')?.textContent).toBe('Book a dental checkup');
    await screen.rerender(<SerupaProvider locale="en-US"><Appointment service={{ name: 'Eye exam', minutes: 30, with: 'Dr. Sari', where: 'Clinic' }} slots={slots} today="2025-03-03" /></SerupaProvider>);
    expect(document.querySelector('h1')?.textContent).toBe('Book an eye exam');
  });

  test('a long unbroken email wraps in the confirmation at 320 px', async () => {
    await browser.viewport(320, 720);
    try {
      const screen = await render(<SerupaProvider locale="en-US"><Appointment service={{ name: 'Consultation', minutes: 30, with: 'Dr. Sari', where: 'Clinic' }}
        slots={{ '2025-03-04': [{ time: '09:00', free: true }] }} today="2025-03-03" onBook={() => Promise.resolve()} /></SerupaProvider>);
      await userEvent.click(day('2025-03-04'));
      await userEvent.click(radio('09:00'));
      await screen.getByRole('textbox', { name: /^Name/ }).fill('Sara');
      await screen.getByRole('textbox', { name: /^Email/ }).fill('verylongunbrokenemailaddressfortestingoverflow@subdomain.example.org');
      await screen.getByRole('button', { name: 'Book' }).click();
      await expect.poll(() => document.querySelector('#booked')?.textContent).toMatch(/^You’re booked/);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    } finally { await browser.viewport(900, 700); }
  });
});

test('many slots in one locale make their date formatters once (Gemini 1 Jan)', () => {
  const I = Intl as unknown as Record<'DateTimeFormat', object>, DF = I.DateTimeFormat;
  let n = 0;
  I.DateTimeFormat = new Proxy(DF, { construct(t, a, nt) { n++; return Reflect.construct(t as typeof Intl.DateTimeFormat, a, nt) as object; } });
  try {
    for (let i = 0; i < 200; i++) { slotWords('2026-03-04', '10:30', 'en-GB'); timeWords('09:15', 'en-GB'); }
    expect(n).toBeLessThanOrEqual(2);
  } finally { I.DateTimeFormat = DF; }
});
