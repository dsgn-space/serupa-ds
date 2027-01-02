import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { DataImport, checkRows, guessMapping, mappingProblems, parseCsv } from './DataImport';
import { SerupaProvider } from '../../internal/provider';

const active = () => document.activeElement as HTMLElement;
const select = (id: string) => document.getElementById(id) as HTMLSelectElement;
const CSV = 'Full name,E-mail,Mobile,Town\nAni,ani@example.com,0812,Bandung\nCitra,citra@example,,Surabaya\nDewi,dewi@example.com,,Yogyakarta\n';
const FILE = { name: 'customers.csv', text: CSV };

// Numbers are written in the reader's digits (Arabic-Indic in ar-EG): read them back as Latin.
const latin = (t: string | null | undefined) => (t || '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
// A name with its digits in Latin or Arabic-Indic, for a role query that runs in every locale.
const digits = (s: string) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d/g, (d) => `[${d}${String.fromCharCode(0x660 + Number(d))}]`)}$`);

// Data import: a CSV file, its columns matched, every row checked and shown before anything is saved, then what
// happened in words; each step's heading takes focus, and every problem is listed with what to do.
describe('Patterns/Data import', () => {
  test('reading a CSV file: quoted cells with commas, quotes and line breaks; empty lines left out', () => {
    expect(parseCsv('﻿a,b\r\n"x, y","say ""hi"""\n\n"two\nlines",z')).toEqual([['a', 'b'], ['x, y', 'say "hi"'], ['two\nlines', 'z']]);
  });

  test('columns matched by their headings; a required field unmatched or a column used twice is a problem', () => {
    const m = guessMapping(['Full name', 'E-mail', 'Notes']);
    expect(m).toEqual({ name: 0, email: 1, phone: -1, city: -1 });
    expect(mappingProblems(m, ['Full name', 'E-mail', 'Notes'])).toEqual([]);
    expect(mappingProblems({ name: 0, email: -1, phone: 0, city: -1 }, ['Full name', 'E-mail']).map((e) => [e.field, e.message])).toEqual([
      ['import-email', 'Choose the column that holds each customer’s email'],
      ['import-phone', 'Choose another column for phone: “Full name” is already used for name'],
    ]);
  });

  test('each row checked: a missing name, an email that isn’t one, the same email twice; a known email updates', () => {
    const rows = checkRows([['Ani', 'ani@example.com'], ['', 'x@example'], ['Ani 2', 'ANI@example.com'], ['Budi', 'budi@example.com']], { name: 0, email: 1, phone: -1, city: -1 }, ['budi@example.com']);
    expect(rows.map((r) => [r.line, r.problems, r.update])).toEqual([
      [2, [], false], [3, ['No name', '“x@example” isn’t an email address'], false], [4, ['Same email as line 2'], false], [5, [], true],
    ]);
  });

  test('one main and one h1, the skip link first; Continue with no file lists the problem and focuses it', async () => {
    await render(<DataImport />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    // The app's header, as on the other app pages, a banner landmark before main.
    expect(document.querySelector('header p')?.textContent).toBe('Acme');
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
    await expect.poll(() => active().textContent).toMatch(/There is a problem/);
    expect(page.getByRole('link', { name: 'Choose a CSV file to import' }).elements()).toHaveLength(1);
  });

  test('a file chosen goes on to matching, with the heading focused and the columns matched by their headings', async () => {
    await render(<DataImport />);
    await userEvent.upload(document.getElementById('import-file') as HTMLInputElement, [new File([CSV], 'customers.csv', { type: 'text/csv' })]);
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => latin(active().textContent)).toBe('Match columns');
    expect([select('import-name').value, select('import-email').value, select('import-phone').value, select('import-city').value]).toEqual(['0', '1', '2', '3']);
    expect(page.getByRole('navigation').element().textContent).toMatch(/Choose a file/);
  });

  test('a file with headings only says so', async () => {
    await render(<DataImport />);
    await userEvent.upload(document.getElementById('import-file') as HTMLInputElement, [new File(['Name,Email\n'], 'empty.csv', { type: 'text/csv' })]);
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => page.getByRole('link', { name: /empty\.csv has no rows/ }).elements().length).toBe(1);
  });

  test('matching: a field left out or a column used twice is listed; Back keeps the file, and the matches are kept', async () => {
    await render(<DataImport start="match" file={FILE} />);
    await userEvent.selectOptions(select('import-email'), 'Not in the file');
    await userEvent.selectOptions(select('import-city'), 'Full name');
    await userEvent.click(page.getByRole('button', { name: 'Check rows' }));
    await expect.poll(() => latin(active().textContent)).toMatch(/There are 2 problems/);
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => latin(active().textContent)).toBe('Match columns');
    expect([select('import-email').value, select('import-city').value]).toEqual(['-1', '0']);
  });

  test('checking: each row is numbered by the line it starts on in the file, past empty lines and cells of two lines', async () => {
    const text = 'Name,Email,Note\nBudi,budi@example.com,"one\ntwo"\n\nAna,ana@example.com,\nAni,BUDI@example.com,\n';
    await render(<DataImport start="check" file={{ name: 'gaps.csv', text }} />);
    const rows = page.getByRole('row').elements().slice(1).map((r) => [...r.querySelectorAll('td')].map((c) => latin(c.textContent)));
    expect(rows.map((r) => [r[0], r[2]])).toEqual([['6', 'Same email as line 2'], ['2', ''], ['5', '']]);
  });

  test('checking: rows with problems first, in words; importing them waits for "skip"; then what happened is listed', async () => {
    const onImport = vi.fn();
    await render(<DataImport start="check" file={FILE} existing={['ani@example.com']} onImport={onImport} />);
    expect(latin(page.getByRole('main').element().textContent)).toMatch(/2 rows are ready: 1 new customer and 1 update to customers you have\. 1 row has problems, listed first\. Nothing is saved until you import\./);
    const rows = page.getByRole('row').elements().slice(1).map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent));
    expect(rows.map((r) => [latin(r[0]), r[1], r[2]])).toEqual([['3', 'Problem', '“citra@example” isn’t an email address'], ['2', 'Update', ''], ['4', 'New', '']]);
    await userEvent.click(page.getByRole('button', { name: digits('Import 2 customers') }));
    await expect.poll(() => active().textContent).toMatch(/There is a problem/);
    expect(onImport).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole('checkbox', { name: digits('Skip the 1 row with problems') }));
    await userEvent.click(page.getByRole('button', { name: digits('Import 2 customers') }));
    await expect.poll(() => latin(active().textContent)).toBe('Import finished');
    expect(onImport).toHaveBeenCalledWith([{ name: 'Ani', email: 'ani@example.com', phone: '0812', city: 'Bandung' }, { name: 'Dewi', email: 'dewi@example.com', phone: '', city: 'Yogyakarta' }]);
    expect(page.getByRole('listitem').elements().filter((l) => !l.closest('nav')).map((l) => latin(l.textContent))).toEqual(['1 customer added', '1 customer updated', '1 row skipped, still in your file to fix']);
    await userEvent.click(page.getByRole('button', { name: 'Import another file' }));
    await expect.poll(() => latin(active().textContent)).toBe('Choose a file');
  });

  test('an import that fails says so, saves nothing, and Try again goes on', async () => {
    let fail = true;
    const onImport = vi.fn(() => (fail ? Promise.reject(new Error('503')) : Promise.resolve()));
    await render(<DataImport start="check" file={{ name: 'ok.csv', text: 'Name,Email\nAni,ani@example.com\n' }} onImport={onImport} />);
    await userEvent.click(page.getByRole('button', { name: digits('Import 1 customer') }));
    await expect.element(page.getByText('Nothing was saved. Check your connection and try again.')).toBeVisible();
    fail = false;
    await userEvent.click(page.getByRole('button', { name: 'Try again' }));
    await expect.poll(() => latin(active().textContent)).toBe('Import finished');
    expect(onImport).toHaveBeenCalledTimes(2);
  });

  test('on a right-to-left page, phone numbers and emails still read left to right', async () => {
    await render(<div dir="rtl"><DataImport start="check" file={{ name: 'p.csv', text: 'Name,Email,Phone\nAni,ani@example.com,+62 811 0000 1234\n' }} /></div>);
    const cellOf = (text: string) => page.getByRole('cell', { name: text }).element();
    for (const text of ['+62 811 0000 1234', 'ani@example.com']) {
      const node = [...cellOf(text).querySelectorAll('*')].find((n) => n.textContent === text)!.firstChild as Text;
      const x = (i: number) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect().left; };
      expect(x(0)).toBeLessThan(x(text.length - 1));
    }
  });

  test('each step slides as a step: back on Back, forward on Continue', async () => {
    const start = document.startViewTransition;
    const types: string[][] = [];
    document.startViewTransition = ((arg: { update: () => void; types: string[] }) => {
      types.push(arg.types);
      arg.update();
      return { finished: Promise.resolve(), ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), skipTransition() {} } as unknown as ViewTransition;
    }) as typeof document.startViewTransition;
    try {
      await render(<DataImport start="match" file={FILE} />);
      const panel = page.getByRole('heading', { name: 'Match columns' }).element().closest<HTMLElement>('[style]')!;
      expect([panel.style.viewTransitionName, panel.style.getPropertyValue('view-transition-class')]).toEqual(['data-import-step', 'step']);
      await userEvent.click(page.getByRole('button', { name: 'Back' }));
      await expect.poll(() => latin(active().textContent)).toBe('Choose a file');
      await userEvent.click(page.getByRole('button', { name: 'Continue' }));
      await expect.poll(() => latin(active().textContent)).toBe('Match columns');
      expect(types).toEqual([['back'], ['forward']]);
    } finally {
      document.startViewTransition = start;
    }
  });

  test('Back from checking goes to the matches, kept', async () => {
    await render(<DataImport start="check" file={FILE} />);
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => latin(active().textContent)).toBe('Match columns');
    expect(select('import-email').value).toBe('1');
  });

  test('counts follow the locale’s digits', async () => {
    const bodyText = () => document.body.textContent ?? '';
    await render(<SerupaProvider locale="ar-EG"><DataImport start="check" file={FILE} /></SerupaProvider>);
    expect(bodyText()).toMatch(/[٠-٩] rows? (is|are) ready/);
  });
});

describe('DataImport (audit, 24 December)', () => {
  describe('patterns/DataImport — Going Back and continuing after uploading a file wipes custom column mappings', () => {
    // Add to src/patterns/DataImport/DataImport.test.tsx
    test('uploaded file: changing mappings, going Back, and pressing Continue keeps the chosen mappings', async () => {
      await render(<DataImport />);
      await userEvent.upload(document.getElementById('import-file') as HTMLInputElement, [new File([CSV], 'customers.csv', { type: 'text/csv' })]);
      await userEvent.click(page.getByRole('button', { name: 'Continue' }));
      await expect.poll(() => latin(active().textContent)).toBe('Match columns');
      await userEvent.selectOptions(select('import-email'), 'Not in the file');
      await userEvent.selectOptions(select('import-city'), 'Full name');
      await userEvent.click(page.getByRole('button', { name: 'Back' }));
      await expect.poll(() => latin(active().textContent)).toBe('Choose a file');
      await userEvent.click(page.getByRole('button', { name: 'Continue' }));
      await expect.poll(() => latin(active().textContent)).toBe('Match columns');
      expect([select('import-email').value, select('import-city').value]).toEqual(['-1', '0']);
    });
  });
  test('pressing Import twice, before it shows it is importing, imports the rows once', async () => {
    const onImport = vi.fn(() => new Promise<void>(() => {}));
    await render(<DataImport start="check" file={FILE} onImport={onImport} />);
    await userEvent.click(page.getByRole('checkbox', { name: /^Skip the/ }));
    const button = page.getByRole('button', { name: /^Import / }).element() as HTMLButtonElement;
    button.click(); button.click();
    await new Promise((r) => setTimeout(r, 50));
    expect(onImport).toHaveBeenCalledTimes(1);
  });
});

describe('DataImport (bug hunt r4)', () => {
  test('Back while an import is on its way: the import that lands does not jump past the step the person went back to', async () => {
    let done!: () => void;
    const onImport = vi.fn(() => new Promise<void>((r) => { done = r; }));
    await render(<DataImport start="check" file={FILE} onImport={onImport} />);
    await userEvent.click(page.getByRole('checkbox', { name: digits('Skip the 1 row with problems') }));
    await userEvent.click(page.getByRole('button', { name: digits('Import 2 customers') }));
    await expect.poll(() => onImport.mock.calls.length).toBe(1);
    (page.getByRole('button', { name: 'Back' }).element() as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 100));
    // Still on Check rows while it saves: going back to change the columns of rows already being saved can't be undone.
    expect(page.getByRole('heading', { name: 'Check rows' }).elements()).toHaveLength(1);
    done();
  });

  test('a file removed on the first step is not imported: Continue asks for a file', async () => {
    await render(<DataImport />);
    await userEvent.upload(document.getElementById('import-file') as HTMLInputElement, [new File([CSV], 'customers.csv', { type: 'text/csv' })]);
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => latin(active().textContent)).toBe('Match columns');
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => latin(active().textContent)).toBe('Choose a file');
    await userEvent.click(page.getByRole('button', { name: 'Remove customers.csv' }));
    expect(page.getByRole('list', { name: /chosen/i }).elements()).toHaveLength(0);
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toMatch(/There is a problem/);
  });
});

describe('DataImport: another file, an unreadable one, a stale failure (Gemini 1 Jan)', () => {
  test('skip checkbox does not carry over to a different file uploaded after going Back', async () => {
    const onImport = vi.fn();
    const FILE_A = { name: 'first.csv', text: 'Name,Email\nAni,ani@example.com\nBad,not-an-email\n' };
    const FILE_B_TEXT = 'Name,Email\nBudi,budi@example.com\nBad1,bad1\nBad2,bad2\n';
    await render(<SerupaProvider locale="en-US"><DataImport onImport={onImport} /></SerupaProvider>);
    await userEvent.upload(document.getElementById('import-file') as HTMLInputElement, [
      new File([FILE_A.text], FILE_A.name, { type: 'text/csv' }),
    ]);
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toBe('Match columns');
    await userEvent.click(page.getByRole('button', { name: 'Check rows' }));
    await expect.poll(() => active().textContent).toBe('Check rows');
    await userEvent.click(page.getByRole('checkbox', { name: digits('Skip the 1 row with problems') }));
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => active().textContent).toBe('Match columns');
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => active().textContent).toBe('Choose a file');
    await userEvent.click(page.getByRole('button', { name: `Remove ${FILE_A.name}` }));
    await userEvent.upload(document.getElementById('import-file') as HTMLInputElement, [
      new File([FILE_B_TEXT], 'second.csv', { type: 'text/csv' }),
    ]);
    await userEvent.click(page.getByRole('button', { name: 'Continue' }));
    await expect.poll(() => active().textContent).toBe('Match columns');
    await userEvent.click(page.getByRole('button', { name: 'Check rows' }));
    await expect.poll(() => active().textContent).toBe('Check rows');
    // Waits for the new file's rows to be checked: .element() alone reads the page before they are.
    await expect.element(page.getByRole('checkbox', { name: digits('Skip the 2 rows with problems') })).not.toBeChecked();
    await userEvent.click(page.getByRole('button', { name: digits('Import 1 customer') }));
    expect(onImport).not.toHaveBeenCalled();
  });

  test('Continue on upload step handles unreadable file.text() without unhandled rejection', async () => {
    const errors: unknown[] = [];
    const onUnhandled = (e: PromiseRejectionEvent) => errors.push(e.reason);
    window.addEventListener('unhandledrejection', onUnhandled);
    try {
      await render(<SerupaProvider locale="en-US"><DataImport /></SerupaProvider>);
      const badFile = new File(['Name,Email\nAni,ani@example.com\n'], 'unreadable.csv', { type: 'text/csv' });
      vi.spyOn(badFile, 'text').mockRejectedValue(new Error('Read failed'));
      const input = document.getElementById('import-file') as HTMLInputElement;
      const dt = new DataTransfer();
      dt.items.add(badFile);
      Object.defineProperty(input, 'files', { value: dt.files, configurable: true });
      input.dispatchEvent(new Event('change', { bubbles: true }));
      await expect.element(page.getByRole('button', { name: 'Remove unreadable.csv' })).toBeVisible();
      await userEvent.click(page.getByRole('button', { name: 'Continue' }));
      await new Promise((r) => setTimeout(r, 80));
      expect(errors).toEqual([]);
      await expect.poll(() => document.body.textContent).toContain('unreadable.csv couldn’t be read');
    } finally {
      window.removeEventListener('unhandledrejection', onUnhandled);
    }
  });

  test('removing a file while file.text() is pending does not advance to Match columns', async () => {
    let resolveText!: (v: string) => void;
    await render(<SerupaProvider locale="en-US"><DataImport /></SerupaProvider>);
    const slowFile = new File(['Name,Email\nAni,ani@example.com\n'], 'slow.csv', { type: 'text/csv' });
    vi.spyOn(slowFile, 'text').mockImplementation(() => new Promise((r) => { resolveText = r; }));
    const input = document.getElementById('import-file') as HTMLInputElement;
    const dt = new DataTransfer();
    dt.items.add(slowFile);
    Object.defineProperty(input, 'files', { value: dt.files, configurable: true });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await expect.element(page.getByRole('button', { name: 'Remove slow.csv' })).toBeVisible();
    const btn = page.getByRole('button', { name: 'Continue' }).element() as HTMLButtonElement;
    btn.click();
    btn.click();
    await userEvent.click(page.getByRole('button', { name: 'Remove slow.csv' }));
    resolveText('Name,Email\nAni,ani@example.com\n');
    await new Promise((r) => setTimeout(r, 80));
    expect(page.getByRole('heading', { name: 'Choose a file' }).elements()).toHaveLength(1);
  });

  test('failed import alert clears when going Back to Match columns and returning to Check rows', async () => {
    const onImport = vi.fn(() => Promise.reject(new Error('503')));
    await render(
      <SerupaProvider locale="en-US">
        <DataImport start="check" file={{ name: 'ok.csv', text: 'Name,Email\nAni,ani@example.com\n' }} onImport={onImport} />
      </SerupaProvider>,
    );
    await userEvent.click(page.getByRole('button', { name: digits('Import 1 customer') }));
    await expect.element(page.getByText('Nothing was saved. Check your connection and try again.')).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Back' }));
    await expect.poll(() => active().textContent).toBe('Match columns');
    await userEvent.click(page.getByRole('button', { name: 'Check rows' }));
    await expect.poll(() => active().textContent).toBe('Check rows');
    expect(page.getByText('Nothing was saved. Check your connection and try again.').elements()).toHaveLength(0);
  });

  test('a blank column heading is named by its number', () => {
    expect(mappingProblems({ name: 0, email: 0, phone: -1, city: -1 }, ['', 'Email'])[0]?.message).toContain('“Column 1”');
  });
});
