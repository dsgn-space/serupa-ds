import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { Quiz, scoreQuiz, type QuizQuestion } from './Quiz';
// The page's digits as Latin ones, so the words read the same in every language the tests run in.
const latin = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x966));

const active = () => document.activeElement as HTMLElement;
const questions: QuizQuestion[] = [
  { id: 'a', question: 'Pick one', options: [{ value: 'x', label: 'Ex' }, { value: 'y', label: 'Why' }], answer: ['x'], why: 'Because x.' },
  { id: 'b', question: 'Pick two', options: [{ value: 'p', label: 'Pea' }, { value: 'q', label: 'Queue' }, { value: 'r', label: 'Are' }], answer: ['p', 'q'], why: 'Because p and q.' },
];

const pick = async (screen: Awaited<ReturnType<typeof render>>, role: 'radio' | 'checkbox', ...names: string[]) => { for (const name of names) await screen.getByRole(role, { name }).click(); };
const check = (screen: Awaited<ReturnType<typeof render>>) => screen.getByRole('button', { name: 'Check answer' }).click();

// Quiz: one question at a time, its heading naming its answers; whether it was right takes focus and says so in words,
// then the next question's heading does, and the score's at the end.
describe('Patterns/Quiz', () => {
  test('the score: every right option chosen and no other', () => {
    expect(scoreQuiz(questions, { a: ['x'], b: ['q', 'p'] })).toBe(2);
    expect(scoreQuiz(questions, { a: ['y'], b: ['p'] })).toBe(0);
    expect(scoreQuiz(questions, { a: ['x'], b: ['p', 'q', 'r'] })).toBe(1);
    expect(scoreQuiz(questions, {})).toBe(0);
  });

  test('one main and h1, the skip link first, and one question, named by its heading', async () => {
    const screen = await render(<Quiz questions={questions} />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    expect(screen.getByRole('radiogroup', { name: 'Pick one' }).elements()).toHaveLength(1);
    expect(document.body.textContent).not.toContain('Pick two');
    expect(latin(document.querySelector('main')!.textContent)).toContain('Question 1 of 2');
    expect(document.body.textContent).toContain('No time limit.');
  });

  test('Check answer with nothing chosen says so beside the answers and puts focus on the first', async () => {
    const screen = await render(<Quiz questions={questions} />);
    await check(screen);
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Choose an answer.');
    expect((active() as HTMLInputElement).value).toBe('x');
    expect(screen.getByRole('radiogroup').element().getAttribute('aria-describedby')).toContain('quiz-error');
    await pick(screen, 'radio', 'Ex');
    await expect.poll(() => document.body.textContent).not.toContain('Choose an answer.');
  });

  test('a right answer, then a wrong one, then the score: each takes focus and says it in words; Try again starts over', async () => {
    const onCheck = vi.fn();
    const screen = await render(<Quiz questions={questions} pass={2} onCheck={onCheck} />);
    await pick(screen, 'radio', 'Ex');
    await check(screen);
    await expect.poll(() => active().textContent).toBe('Right');
    expect(document.body.textContent).toContain('Because x.');
    // Once checked, the answer stays as it was.
    await screen.getByRole('radio', { name: 'Why' }).click();
    expect(document.querySelector<HTMLInputElement>('input[value="x"]')?.checked).toBe(true);
    await screen.getByRole('button', { name: 'Next question' }).click();
    await expect.poll(() => active().id).toBe('quiz-question');
    expect(screen.getByRole('group', { name: 'Pick two Choose all that apply.' }).element().querySelectorAll('input[type="checkbox"]')).toHaveLength(3);
    await pick(screen, 'checkbox', 'Pea');
    await check(screen);
    await expect.poll(() => active().textContent).toBe('Not quite');
    expect(document.body.textContent).toContain('The answer: Pea, and Queue. Because p and q.');
    expect(onCheck).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'See your score' }).click();
    await expect.poll(() => active().id).toBe('quiz-score');
    expect(latin(active().textContent)).toBe('Not passed yet: 1 of 2 right');
    expect(onCheck).toHaveBeenCalledWith({ a: ['x'], b: ['p'] }, 1);
    await screen.getByRole('button', { name: 'Try again' }).click();
    await expect.poll(() => active().textContent).toBe('Pick one');
    expect([...document.querySelectorAll('input')].some((i) => i.checked)).toBe(false);
  });

  test('saved answers open on the first question without one, and on the score when each has one', async () => {
    const screen = await render(<Quiz questions={questions} saved={{ a: ['x'] }} />);
    expect(screen.getByRole('heading', { level: 2, name: /^Pick two/ }).elements()).toHaveLength(1);
    await screen.unmount();
    const whole = await render(<Quiz questions={questions} saved={{ a: ['x'], b: ['p', 'q'] }} />);
    expect(whole.getByRole('heading', { level: 2, name: /^You passed: / }).elements()).toHaveLength(1);
    expect(whole.getByRole('link', { name: 'Go to the next lesson' }).elements()).toHaveLength(1);
    expect(whole.getByRole('heading', { level: 3 }).elements().map((h) => h.textContent)).toEqual(['Pick one', 'Pick two']);
  });

  test('while loading, one placeholder; a failed load says so, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Quiz loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading the quiz']);
    expect(document.querySelectorAll('main h1')).toHaveLength(1);
    await screen.rerender(<Quiz loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load the quiz' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('Quiz: Gemini, 24 December', () => {
  test('BUG-005: two quick presses of See your score tell the app once, and Try again lets it score again', async () => {
    const onCheck = vi.fn();
    const screen = await render(<Quiz questions={questions.slice(0, 1)} onCheck={onCheck} />);
    const go = async () => {
      await pick(screen, 'radio', 'Ex');
      await check(screen);
      const btn = screen.getByRole('button', { name: 'See your score' }).element() as HTMLButtonElement;
      btn.click();
      btn.click();
    };
    await go();
    expect(onCheck).toHaveBeenCalledTimes(1);
    await screen.getByRole('button', { name: 'Try again' }).click();
    await go();
    expect(onCheck).toHaveBeenCalledTimes(2);
  });

  test('a double press on Check answer doesn’t skip what it says', async () => {
    const screen = await render(<Quiz questions={questions} />);
    await pick(screen, 'radio', 'Ex');
    await screen.getByRole('button', { name: 'Check answer' }).dblClick();
    await expect.poll(() => active().textContent).toBe('Right');
    expect(screen.getByRole('button', { name: 'Next question' }).elements()).toHaveLength(1);
  });

  test('BUG-009: a quiz with no questions offers nothing to check and never says passed', async () => {
    const screen = await render(<Quiz questions={[]} />);
    expect(screen.getByRole('button', { name: 'Check answer' }).elements()).toHaveLength(0);
    expect(document.body.textContent).not.toContain('You passed');
  });
});
