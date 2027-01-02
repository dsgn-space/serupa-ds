import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { MultiStepForm, stepProblems, type Application } from './MultiStepForm';

const active = () => document.activeElement as HTMLElement;
const input = (id: string) => document.getElementById(id) as HTMLInputElement;
// Numbers are written in the reader's digits (Arabic-Indic in ar-EG): read them back as Latin.
const latin = (t: string | null) => (t || '').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
const ANSWERS: Partial<Application> = {
  business: 'Kopi Senja', type: 'sole', line1: 'Jalan Braga 12', city: 'Bandung', postcode: '40111', country: 'ID',
  name: 'Ani Wijaya', email: 'ani@example.com', phone: '0812 3456 7890', payments: 'few', cards: 2,
};
const help = () => document.getElementById('apply-help')!.closest('aside')!;

// Multi-step form: each step checked as it's left, every answer kept on the way back, an address asked for once,
// every answer shown with a way to change it before sending, and help in the same place on every step.
describe('Patterns/Multi-step form', () => {
  test('each step’s problems in the order of its fields; a registration number only for a limited company', () => {
    const empty = { ...ANSWERS, business: '', type: '', city: '' } as Application;
    expect(stepProblems(0, empty).map((e) => e.field)).toEqual(['apply-business', 'apply-type-sole', 'apply-city']);
    expect(stepProblems(0, { ...ANSWERS, type: 'company', registration: '12' } as Application).map((e) => e.message)).toEqual(['Enter the registration number as it is on the certificate: 6 to 20 letters and numbers']);
    expect(stepProblems(1, { ...ANSWERS, email: 'ani@example', sameAddress: false, cardLine1: '', cardCity: 'Bandung', cardPostcode: '40111', cardCountry: 'ID' } as Application).map((e) => e.field)).toEqual(['apply-email', 'apply-cardLine1']);
    expect(stepProblems(2, { ...ANSWERS, payments: '', cards: 0 } as Application).map((e) => e.field)).toEqual(['apply-payments-few', 'apply-cards']);
    expect(stepProblems(3, {} as Application)).toEqual([]);
  });

  test('one main and one h1, the skip link first; Continue on an empty step lists every problem and focuses the list', async () => {
    await render(<MultiStepForm />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    // The app's header, as on the other app pages, a banner landmark before main.
    expect(document.querySelector('header')?.textContent).toMatch(/^Acme Bank/);
    // The page's title in the same type as every app page's h1, in the page header with its line under it.
    const probe = document.createElement('h1'); probe.className = 'srp-heading srp-heading--1'; document.body.append(probe);
    expect(getComputedStyle(document.querySelector('main h1')!).fontSize).toBe(getComputedStyle(probe).fontSize);
    probe.remove();
    const ruled = (e: Element | null): boolean => !!e && e.tagName !== 'MAIN' && (getComputedStyle(e).borderBottomWidth !== '0px' || ruled(e.parentElement));
    expect(ruled(document.querySelector('main h1'))).toBe(true);
    expect(document.querySelector('header')?.compareDocumentPosition(document.querySelector('main')!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => latin(active().textContent)).toMatch(/There are 6 problems/);
    expect(page.getByRole('link', { name: 'Choose what kind of business it is' }).elements()).toHaveLength(1);
    expect(page.getByRole('navigation', { name: 'Application steps' }).element().textContent).toMatch(/has an error/);
  });

  test('a good step goes on with its heading focused, and Back keeps every answer', async () => {
    await render(<MultiStepForm initial={{ ...ANSWERS, name: '' }} />);
    await userEvent.fill(input('apply-business'), 'Kopi Senja Dua');
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toBe('Contact person');
    await userEvent.fill(input('apply-name'), 'Budi Santoso');
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => active().textContent).toBe('Your business');
    expect(input('apply-business').value).toBe('Kopi Senja Dua');
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toBe('Contact person');
    expect(input('apply-name').value).toBe('Budi Santoso');
  });

  test('a limited company is asked for its registration number, right after the choice', async () => {
    await render(<MultiStepForm />);
    expect(document.getElementById('apply-registration')).toBeNull();
    await userEvent.click(page.getByRole('radio', { name: /Limited company/ }));
    expect(input('apply-registration')).not.toBeNull();
  });

  test('the cards go to the business address unless that’s unticked; only then is another address asked for', async () => {
    await render(<MultiStepForm start={1} initial={ANSWERS} />);
    const box = page.getByRole('checkbox', { name: 'Post the cards to the business address' });
    expect(box.element()).toHaveProperty('checked', true);
    expect(document.getElementById('apply-cardLine1')).toBeNull();
    expect(page.getByText('Jalan Braga 12, Bandung').elements()).toHaveLength(1);
    await userEvent.click(box);
    expect(input('apply-cardLine1').getAttribute('autocomplete')).toBe('shipping address-line1');
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => latin(active().textContent)).toMatch(/There are 4 problems/);
  });

  test('every kind of field keeps what is picked: the countries, the currency, the payments and the number of cards reach the review', async () => {
    await render(<MultiStepForm initial={{ ...ANSWERS, country: '' }} />);
    await userEvent.selectOptions(input('apply-country'), 'Malaysia');
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toBe('Contact person');
    await userEvent.click(page.getByRole('checkbox', { name: 'Post the cards to the business address' }));
    await userEvent.fill(input('apply-cardLine1'), 'Orchard Road 1');
    await userEvent.fill(input('apply-cardCity'), 'Singapore');
    await userEvent.fill(input('apply-cardPostcode'), '238801');
    await userEvent.selectOptions(input('apply-cardCountry'), 'Singapore');
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toBe('The account');
    await userEvent.selectOptions(input('apply-currency'), 'US dollar (USD)');
    await userEvent.click(page.getByRole('radio', { name: '50 to 500 a month' }));
    await userEvent.fill(input('apply-cards'), '5');
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toBe('Check your answers');
    const review = latin(page.getByRole('region', { name: 'Check your answers' }).element().textContent);
    for (const said of ['Malaysia', 'Orchard Road 1', 'Singapore', 'US dollar (USD)', '50 to 500 a month']) expect(review).toContain(said);
    expect(review).toMatch(/Debit cards\s*5/);
  });

  test('the review shows every answer; Change opens that step, and its button comes back to the answers', async () => {
    await render(<MultiStepForm start={3} initial={ANSWERS} />);
    const review = () => page.getByRole('region', { name: 'Check your answers' }).element().textContent;
    expect(review()).toMatch(/Kopi Senja/);
    expect(review()).toMatch(/Cards posted toThe business address/);
    await userEvent.click(page.getByRole('button', { name: 'Change the contact person' }));
    await expect.poll(() => active().textContent).toBe('Contact person');
    await userEvent.fill(input('apply-email'), 'budi@example.com');
    await userEvent.click(page.getByRole('button', { name: 'Save and go back to your answers' }));
    await expect.poll(() => active().textContent).toBe('Check your answers');
    expect(review()).toMatch(/budi@example\.com/);
  });

  test('a change that breaks a step stops there with the problem, on the way back to the answers', async () => {
    await render(<MultiStepForm start={3} initial={ANSWERS} />);
    await userEvent.click(page.getByRole('button', { name: 'Change the contact person' }));
    await userEvent.fill(input('apply-email'), 'budi');
    await userEvent.click(page.getByRole('button', { name: 'Save and go back to your answers' }));
    await expect.poll(() => active().textContent).toMatch(/There is a problem/);
    expect(page.getByRole('link', { name: 'Enter an email address like name@example.com' }).elements()).toHaveLength(1);
  });

  test('sending: nothing goes before Send; a failure keeps the review and says so; then the confirmation takes focus', async () => {
    let fail = true;
    const onSubmit = vi.fn(() => (fail ? Promise.reject(new Error('503')) : Promise.resolve()));
    await render(<MultiStepForm start={3} initial={ANSWERS} onSubmit={onSubmit} />);
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole('button', { name: 'Send application' }));
    await expect.element(page.getByText('Your application wasn’t sent')).toBeVisible();
    fail = false;
    // WebKit has kept "Try sending again" here without calling onSubmit a second time: what the click and the submit
    // met is kept, and said if the confirmation doesn't come, so the failure shows which of them went missing.
    const met: unknown[] = [];
    const note = (when: string) => (e: Event) => {
      const b = (e as SubmitEvent).submitter ?? (e.target as Element).closest?.('button');
      // Where the send button and the page are at each event: WebKit once met pointerup on the help below the form.
      const at = document.querySelector('form button[type="submit"]')?.getBoundingClientRect();
      met.push([when, e.type, (e.target as Element).tagName, (e as MouseEvent).detail, b?.textContent, b?.getAttribute('aria-disabled'), b?.getAttribute('aria-busy'), e.defaultPrevented,
        (e as MouseEvent).clientY, at && [Math.round(at.top), Math.round(at.bottom)], Math.round(scrollY), document.documentElement.scrollHeight]);
    };
    const kinds = ['pointerdown', 'mousedown', 'pointerup', 'click', 'submit'], before = note('capture'), after = note('bubble');
    kinds.forEach((k) => { document.addEventListener(k, before, true); window.addEventListener(k, after); });
    // On the screen first: WebKit has pressed where the button was before its scroll into view landed (the events
    // came 100px below it, the press on the button and the release on the help under the form).
    const again = page.getByRole('button', { name: 'Try sending again' });
    again.element().scrollIntoView({ block: 'center' });
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
    await userEvent.click(again);
    // Waits as a poll does, then says what it met if the confirmation never came.
    await expect.poll(() => active().textContent).toBe('Application sent').catch(() => {});
    kinds.forEach((k) => { document.removeEventListener(k, before, true); window.removeEventListener(k, after); });
    expect(active().textContent, JSON.stringify({ met, sends: onSubmit.mock.calls.length, button: document.querySelector('button[type="submit"]')?.outerHTML.slice(0, 200) })).toBe('Application sent');
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onSubmit.mock.calls[1]).toMatchObject([{ business: 'Kopi Senja', email: 'ani@example.com', cards: 2 }]);
    expect(page.getByRole('main').element().textContent).toMatch(/The cards arrive by post/);
  });

  test('help is in the same place, with the same words, on every step, the review and the confirmation', async () => {
    const seen: string[] = [];
    const { rerender } = await render(<MultiStepForm key="0" initial={ANSWERS} />);
    const record = () => { const h = help(); seen.push(`${h.previousElementSibling?.tagName} ${h.nextElementSibling?.tagName} ${h.textContent}`); };
    record();
    for (const name of ['Continue', 'Continue', 'Continue']) {
      await userEvent.click(page.getByRole('button', { name }));
      await expect.poll(() => document.querySelectorAll('section:not([hidden])').length).toBe(1);
      record();
    }
    await rerender(<MultiStepForm key="sent" sent initial={ANSWERS} />);
    record();
    expect(seen.length).toBe(5);
    expect(new Set(seen.map((x) => x.replace(/^\w+ /, ''))).size).toBe(1);
    expect(help().textContent).toMatch(/Need help\?/);
  });

  test('on a right-to-left page, the email and phone in the answers still read left to right', async () => {
    await render(<div dir="rtl"><MultiStepForm start={3} initial={{ ...ANSWERS, phone: '+62 811 0000 1234' }} /></div>);
    for (const text of ['+62 811 0000 1234', 'ani@example.com']) {
      const node = [...document.querySelectorAll('bdi')].find((n) => n.textContent === text)!.firstChild as Text;
      const x = (i: number) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect().left; };
      expect(x(0)).toBeLessThan(x(text.length - 1));
    }
  });
});

describe('MultiStepForm: Gemini, 24 December, AUD-003', () => {
  test('a later step that fails its check opens with focus on its error summary, not its heading', async () => {
    await render(<MultiStepForm start={3} initial={ANSWERS} />);
    await userEvent.click(page.getByRole('button', { name: 'Change the contact person' }));
    await userEvent.fill(input('apply-email'), 'budi');
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => active().textContent).toBe('Your business');
    await userEvent.click(page.getByRole('button', { name: 'Save and go back to your answers' }));
    await expect.poll(() => document.querySelectorAll('section:not([hidden]) h2')[0]?.textContent).toBe('Contact person');
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    expect(active().getAttribute('data-component')).toBe('error-summary');
  });
  test('moving between steps that pass still puts focus on the heading', async () => {
    await render(<MultiStepForm start={3} initial={ANSWERS} />);
    await userEvent.click(page.getByRole('button', { name: 'Change the contact person' }));
    await expect.poll(() => active().textContent).toBe('Contact person');
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => active().textContent).toBe('Your business');
  });
});

describe('MultiStepForm: going back to change an answer (bug hunt r3)', () => {
  test('a limited company changed to a sole trader is sent without the registration number the review no longer shows', async () => {
    const onSubmit = vi.fn<(answers: Application) => void>();
    await render(<MultiStepForm start={3} initial={{ ...ANSWERS, type: 'company', registration: 'AB123456' }} onSubmit={onSubmit} />);
    await userEvent.click(page.getByRole('button', { name: 'Change your business’s details' }));
    await userEvent.click(page.getByRole('radio', { name: /Sole trader/ }));
    await userEvent.click(page.getByRole('button', { name: 'Save and go back to your answers' }));
    await expect.poll(() => active().textContent).toBe('Check your answers');
    expect(page.getByRole('region', { name: 'Check your answers' }).element().textContent).not.toMatch(/AB123456/);
    await userEvent.click(page.getByRole('button', { name: 'Send application' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit.mock.calls[0]![0].registration).toBe('');
  });
});
