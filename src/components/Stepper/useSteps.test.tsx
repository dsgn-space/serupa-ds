import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { Stepper } from './Stepper';
import { useSteps } from './useSteps';
import type { UseSteps } from './useSteps';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const STEPS = [{ title: 'Account' }, { title: 'Profile' }, { title: 'Review' }];

let api: UseSteps;
function Form(props: { validate?: (i: number) => boolean | Promise<boolean>; onComplete?: () => void; defaultStep?: number; transition?: boolean }) {
  const s = useSteps({ steps: STEPS, ...props });
  api = s;
  return (
    <form onSubmit={(e) => { e.preventDefault(); void s.next(); }}>
      <Stepper id="stepper" {...s.stepperProps} />
      {STEPS.map((step, i) => (
        <section key={i} data-testid={'p' + i} {...s.panelProps(i)}>
          <h2 {...s.headingProps(i)}>{step.title}</h2>
          <input aria-label={'field ' + i} id={'f' + i} />
        </section>
      ))}
      <button type="button" id="back" onClick={s.back} disabled={s.isFirst}>Back</button>
      <button type="submit" id="next">{s.isLast ? 'Finish' : 'Next'}</button>
    </form>
  );
}
const shown = () => STEPS.map((_, i) => !(document.querySelector(`[data-testid=p${i}]`) as HTMLElement).hidden);
const current = () => el('stepper').querySelector('[aria-current="step"]')?.textContent ?? '';

describe('useSteps', () => {
  test('one step shown, the others rendered and hidden; each panel named by its heading; focus stays put on the first render', async () => {
    await render(<Form />);
    expect(shown()).toEqual([true, false, false]);
    const p1 = document.querySelector('[data-testid=p1]') as HTMLElement;
    expect(document.getElementById(p1.getAttribute('aria-labelledby')!)!.textContent).toBe('Profile');
    expect(current()).toContain('Account');
    expect(document.activeElement).toBe(document.body);
  });

  test('Next moves on and focus goes to the new step\'s heading; Back keeps what was typed (3.3.7)', async () => {
    await render(<Form />);
    await userEvent.type(el('f0'), 'dewi@example.com');
    await userEvent.click(el('next'));
    await expect.poll(shown).toEqual([false, true, false]);
    expect([document.activeElement!.textContent, current()]).toEqual(['Profile', expect.stringContaining('Profile')]);
    await userEvent.click(el('back'));
    await expect.poll(shown).toEqual([true, false, false]);
    expect([(el('f0') as HTMLInputElement).value, document.activeElement!.textContent]).toEqual(['dewi@example.com', 'Account']);
  });

  test('a step that fails its check stays, marked with an error in the Stepper; passing clears the mark', async () => {
    let ok = false;
    await render(<Form validate={(i) => i !== 0 || ok} />);
    expect(await api.next()).toBe(false);
    expect(shown()).toEqual([true, false, false]);
    await expect.poll(() => el('stepper').textContent).toContain('has an error');
    ok = true;
    expect(await api.next()).toBe(true);
    await expect.poll(shown).toEqual([false, true, false]);
    expect(el('stepper').textContent).not.toContain('has an error');
  });

  test('an async check: a second Next while it runs does nothing, so one press of Enter and a click make one move', async () => {
    let calls = 0;
    let release: (v: boolean) => void = () => {};
    await render(<Form validate={() => { calls++; return new Promise<boolean>((r) => { release = r; }); }} />);
    const a = api.next(), b = api.next();
    expect(await b).toBe(false);
    release(true);
    expect(await a).toBe(true);
    await expect.poll(shown).toEqual([false, true, false]);
    expect(calls).toBe(1);
  });

  test('goTo forward checks every step in between and stops at the first that fails; a click on a finished step goes back without a check', async () => {
    const checked: number[] = [];
    await render(<Form validate={(i) => { checked.push(i); return i !== 1; }} />);
    expect(await api.goTo(2)).toBe(false);
    await expect.poll(shown).toEqual([false, true, false]);
    expect(checked).toEqual([0, 1]);
    await userEvent.click(el('stepper').querySelector('button')!);
    await expect.poll(shown).toEqual([true, false, false]);
    expect(checked).toEqual([0, 1]);
  });

  test('Next on the last step checks it, then calls onComplete; defaultStep starts there; Back on the first does nothing', async () => {
    const done: string[] = [];
    await render(<Form defaultStep={2} validate={() => true} onComplete={() => done.push('submit')} />);
    expect([shown(), api.isLast, el('next').textContent]).toEqual([[false, false, true], true, 'Finish']);
    await userEvent.click(el('next'));
    await expect.poll(() => done).toEqual(['submit']);
    await api.goTo(0);
    await expect.poll(() => api.isFirst).toBe(true);
    api.back();
    expect(await api.goTo(0)).toBe(false);
    expect(shown()).toEqual([true, false, false]);
  });
  test('transition: each move is a View Transition typed by its way, and only the open step is named for it, also after an async check', async () => {
    const start = document.startViewTransition;
    const seen: { types: string[]; before: string[]; after: string[] }[] = [];
    const named = () => [...document.querySelectorAll<HTMLElement>('section')].filter((p) => p.style.viewTransitionName).map((p) => `${p.dataset.testid}:${p.style.getPropertyValue('view-transition-class')}`);
    document.startViewTransition = ((arg: { update: () => void; types: string[] }) => {
      const before = named();
      arg.update();
      seen.push({ types: arg.types, before, after: named() });
      return { finished: Promise.resolve(), ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), skipTransition() {} } as unknown as ViewTransition;
    }) as typeof document.startViewTransition;
    try {
      await render(<Form transition validate={async () => { await new Promise((r) => setTimeout(r, 10)); return true; }} />);
      await userEvent.click(el('next'));
      await expect.poll(shown).toEqual([false, true, false]);
      expect(document.activeElement?.textContent).toBe('Profile');
      await userEvent.click(el('back'));
      await expect.poll(shown).toEqual([true, false, false]);
      expect(seen).toEqual([
        { types: ['forward'], before: ['p0:step'], after: ['p1:step'] },
        { types: ['back'], before: ['p1:step'], after: ['p0:step'] },
      ]);
    } finally {
      document.startViewTransition = start;
    }
  });

  test('without transition, a move is no View Transition and no step is named', async () => {
    const start = document.startViewTransition;
    let calls = 0;
    document.startViewTransition = ((arg: () => void) => { calls++; arg(); return { finished: Promise.resolve() } as unknown as ViewTransition; }) as typeof document.startViewTransition;
    try {
      await render(<Form />);
      await userEvent.click(el('next'));
      await expect.poll(shown).toEqual([false, true, false]);
      expect([calls, [...document.querySelectorAll<HTMLElement>('section')].some((p) => p.style.viewTransitionName)]).toEqual([0, false]);
    } finally {
      document.startViewTransition = start;
    }
  });
});

test('a start step that isn\'t whole (NaN, 1.5) opens a real step; with no steps, next and goTo do nothing and nothing is checked or completed', async () => {
  await render(<Form defaultStep={NaN} />);
  expect(shown()).toEqual([true, false, false]);
  await render(<Form defaultStep={1.5} />);
  expect(api.current).toBe(1);
  const calls: string[] = [];
  let none: UseSteps | null = null;
  function Empty() { none = useSteps({ steps: [], validate: () => { calls.push('validate'); return true; }, onComplete: () => calls.push('complete') }); return null; }
  await render(<Empty />);
  const r = await Promise.all([none!.goTo(0), none!.next()]);
  expect([r, calls, none!.isLast, none!.current]).toEqual([[false, false], [], true, 0]);
});

describe('Gemini, 24 December, BUG-014', () => {
test('two rapid back() calls before re-render step back twice', async () => {
  await render(<Form defaultStep={2} />);
  expect(api.current).toBe(2);
  api.back();
  api.back();
  await expect.poll(() => api.current).toBe(0);
});

});

describe('Gemini, 24 December, BUG-015', () => {
test('shrinking steps below current clamps current so a panel stays visible', async () => {
  function Shrink({ count }: { count: number }) {
    const list = STEPS.slice(0, count);
    const s = useSteps({ steps: list, defaultStep: 2 });
    return (
      <div>
        <Stepper id="fv-st3" {...s.stepperProps} />
        {list.map((step, i) => (
          <section key={i} data-testid={'fv-st3-' + i} {...s.panelProps(i)}>{step.title}</section>
        ))}
      </div>
    );
  }
  const screen = await render(<Shrink count={3} />);
  await screen.rerender(<Shrink count={2} />);
  const visible = [...document.querySelectorAll<HTMLElement>('[data-testid^="fv-st3-"]')].filter((e) => !e.hidden);
  expect(visible.length).toBe(1);
});

});
