import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent, page } from 'vitest/browser';
import { THEMES, contrast, css, color, press, withMotion, fillOf, tinted } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { Field } from '../Field/Field';
import { PhoneInput, type PhoneValueDetails } from './PhoneInput';
import { PHONE_COUNTRIES, formatNational, formatPhone, isPhoneComplete, parsePhone, phoneCountry, toE164 } from './phone';

const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const box = (id: string) => field(id).parentElement as HTMLElement;
const menu = (id: string) => box(id).querySelector('button[aria-haspopup="listbox"]') as HTMLButtonElement;
const code = (id: string) => menu(id).dataset.value;
const list = () => document.querySelector<HTMLElement>('[role="listbox"]');
const search = () => document.querySelector('[popover] input[role="combobox"]') as HTMLInputElement;
// Opens the country list (a press on the menu) and gives its options.
const options = async (id: string) => {
  if (menu(id).getAttribute('aria-expanded') !== 'true') await userEvent.click(menu(id));
  await expect.poll(() => !!list()).toBe(true);
  return [...list()!.querySelectorAll<HTMLElement>('[role="option"]')];
};
const part = (id: string) => box(id).firstElementChild as HTMLElement;
const dial = (id: string) => box(id).firstElementChild!.children[1]!.textContent;
const settled = () => expect.poll(() => document.getAnimations().length).toBe(0);
const pick = async (button: HTMLButtonElement, value: string) => {
  const id = (button.closest('[data-component="phone-input"]')!.querySelector('input[type="tel"]') as HTMLInputElement).id;
  const o = (await options(id)).find((x) => x.dataset.value === value)!;
  await userEvent.click(o);
};

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); });

// The examples are in English whatever language the browser is in (run.mjs --locale); a test of another locale sets its own.
const Wrap = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US"><div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '12px' }}>{children}</div></SerupaProvider>;

describe('PhoneInput', () => {
  // The country list opened and closed with no motion while Combobox's, TimePicker's and Menu's fade and grow.
  test('the country list fades in and grows from the edge facing the field, and fades out with its countries still in it; from the keyboard it comes and goes at once (KW1)', async () => {
    await withMotion(async () => {
      await render(<Wrap><button id="mo-out">out</button><PhoneInput id="mo" aria-label="Phone" defaultCountry="ID" /></Wrap>);
      const pop = () => box('mo').querySelector<HTMLElement>('[popover]')!;   // the list's layer
      // What starts on the list, heard as it starts (transitionrun), with the countries in it then: on a busy machine the
      // click can come back once the fade is over.
      let ran: string[] = [], held: number[] = [];
      box('mo').addEventListener('transitionrun', (e) => {
        if (e.target !== pop() || !['opacity', 'scale'].includes(e.propertyName)) return;
        ran.push(e.propertyName);
        held.push(pop().querySelectorAll('[role=option]').length);
      });
      const moves = () => [...new Set(ran)].sort();
      await userEvent.click(menu('mo'));
      await expect.poll(moves).toEqual(['opacity', 'scale']);
      expect([pop().dataset.side, css(pop()).transformOrigin.split(' ')[1]]).toEqual(['bottom', '0px']);
      await settled();
      ran = []; held = [];
      await userEvent.click(document.getElementById('mo-out')!);
      // It fades out in the top layer only where overlay can be held there (Chromium); elsewhere it closes at once.
      if (CSS.supports('overlay', 'auto')) {
        await expect.poll(moves).toEqual(['opacity', 'scale']);
        expect([pop().hidden, held.every((n) => n > 0)]).toEqual([true, true]);
      } else {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        expect([pop().hidden, moves()]).toEqual([true, []]);
      }
      await settled();
      await expect.poll(() => pop().querySelectorAll('[role=option]').length).toBe(0);
      ran = [];
      menu('mo').focus();
      await userEvent.keyboard('{ArrowDown}');
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));   // a transition would have started by now
      expect([pop().hidden, moves()]).toEqual([false, []]);
    });
  });
  test('the chosen country is tinted in the list, and held down its tint is laid twice more, as in a Combobox', async () => {
    await render(<Wrap><PhoneInput id="hp" aria-label="Phone" defaultCountry="ID" /></Wrap>);
    const o = (await options('hp')).find((x) => x.dataset.value === 'ID')!;   // the picked one, scrolled into view as the list opens
    expect(css(o).backgroundColor).toBe(color('var(--accent-subtle)'));
    expect(await press(o, () => fillOf(o))).toBe(tinted(3));
  });
  // The dialling code in the country button is in tabular figures, as the code beside it and the button are (+62 and
  // +44 take the same room).
  test('the dialling code shows in tabular figures, as the rest of the country button does', async () => {
    await render(<PhoneInput id="p" aria-label="Phone" defaultCountry="ID" />);
    const button = box('p').firstElementChild!;
    expect([...button.children].map((x) => x.textContent && /\d/.test(x.textContent) ? getComputedStyle(x).fontVariantNumeric : 'tabular-nums')).toEqual([...button.children].map(() => 'tabular-nums'));
  });

  test('countries without the locale\'s country or the US: the first of them is picked, not a US the menu doesn\'t offer', async () => {
    await render(<SerupaProvider locale="en-US"><form><PhoneInput id="cl" aria-label="Phone" countries={['ID', 'SG']} name="phone" /></form></SerupaProvider>);
    expect(code('cl')).toBe('ID');
  });

  test('a press on the box past the number field focuses it with the caret at the end; a disabled box stays put (GG2)', async () => {
    await render(<Wrap><PhoneInput id="bx" size="lg" aria-label="Phone" defaultCountry="US" defaultValue="+12015550123" />
      <PhoneInput id="bx-off" size="lg" aria-label="Off" disabled /><button id="bx-away">away</button></Wrap>);
    const b = box('bx').getBoundingClientRect(), y = b.height / 2;
    (document.getElementById('bx-away') as HTMLElement).focus();
    await userEvent.click(box('bx'), { position: { x: b.width - 2, y } });
    expect([document.activeElement === field('bx'), field('bx').selectionStart]).toEqual([true, field('bx').value.length]);
    (document.getElementById('bx-away') as HTMLElement).focus();
    await userEvent.click(box('bx-off'), { position: { x: b.width - 4, y }, force: true });
    expect(document.activeElement).not.toBe(field('bx-off'));
  });

  test('Input\'s box around a country menu and a tel field (autocomplete tel, so autofill brings the country code; inputmode tel); ref to the field, className and style to the box', async () => {
    const ref = React.createRef<HTMLInputElement>();
    await render(<Wrap><PhoneInput id="p" aria-label="Phone" defaultCountry="ID" ref={ref} className="extra" style={{ marginTop: '2px' }} /></Wrap>);
    const i = field('p'), b = box('p');
    expect([i.type, i.inputMode, i.getAttribute('autocomplete'), ref.current === i]).toEqual(['tel', 'tel', 'tel', true]);
    expect([b.className, b.dataset.component, b.style.marginTop, b.getBoundingClientRect().height]).toEqual(['srp-input srp-phone-input srp-input--size-md extra', 'phone-input', '2px', 32]);
    // The menu is a button named by its label and the country, with the calling code showing.
    expect([menu('p').textContent, menu('p').getAttribute('aria-haspopup'), menu('p').getAttribute('aria-expanded'), code('p'), dial('p')]).toEqual(['Country: Indonesia +62', 'listbox', 'false', 'ID', '+62']);
    // Each option names the country in the locale's words, with its calling code, sorted by name; the picked one is selected.
    const opts = await options('p');
    const names = opts.map((o) => o.firstElementChild!.textContent);
    expect(opts.find((o) => o.dataset.value === 'ID')!.textContent).toBe('Indonesia+62');
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en-US')));
    expect([names.length, opts.filter((o) => o.getAttribute('aria-selected') === 'true').map((o) => o.dataset.value)]).toEqual([PHONE_COUNTRIES.length, ['ID']]);
  });

  test('right to left (GR49): the calling code still reads "+20", the plus before the digits, and each option keeps its code in a left-to-right isolate', async () => {
    await render(<div dir="rtl"><SerupaProvider locale="ar-EG"><PhoneInput id="prtl" aria-label="Phone" defaultCountry="EG" /></SerupaProvider></div>);
    const prefix = [...menu('prtl').children].find((c) => c.textContent.startsWith('+'))!;   // the visible part of the country menu: "+" and the code
    const left = (n: Node) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().left; };
    expect([prefix.textContent, left(prefix.firstChild!) < left(prefix.lastChild!)]).toEqual(['+20', true]);
    const eg = (await options('prtl')).find((o) => o.dataset.value === 'EG')!.querySelector(':scope > span:nth-of-type(2)')!;
    expect([eg.textContent, css(eg).direction, css(eg).unicodeBidi]).toEqual(['+20', 'ltr', 'isolate']);
  });

  test('digits from an Arabic or Persian keyboard, or full width from a Japanese IME, are the same number (GR43)', async () => {
    const calls: Array<[string, PhoneValueDetails]> = [];
    await render(<Wrap>
      <PhoneInput id="eg" aria-label="Phone" defaultCountry="EG" onValueChange={(v, d) => calls.push([v, d])} />
      <PhoneInput id="jp" aria-label="Phone" defaultCountry="JP" />
    </Wrap>);
    await userEvent.type(field('eg'), '٠١٠۱٢٣٤٥٦٧٨');
    expect([field('eg').value.replace(/\D/g, ''), calls.at(-1)![0]]).toEqual(['1012345678', '+201012345678']);
    await userEvent.fill(field('jp'), '＋８１ ９０ １２３４ ５６７８');
    expect(field('jp').value.replace(/\D/g, '')).toBe('9012345678');
  });

  test('typing groups the number by the country\'s pattern and drops a typed trunk 0; onValueChange gets E.164 and whether it\'s complete', async () => {
    const calls: Array<[string, PhoneValueDetails]> = [];
    await render(<Wrap><PhoneInput id="p" aria-label="Phone" defaultCountry="ID" onValueChange={(v, d) => calls.push([v, d])} /></Wrap>);
    await userEvent.type(field('p'), '0812345');
    expect(field('p').value).toBe('812-345');
    expect(calls.at(-1)).toEqual(['+62812345', { country: 'ID', national: '812345', complete: false }]);
    await userEvent.type(field('p'), '67890');
    expect(field('p').value).toBe('812-3456-7890');
    expect(calls.at(-1)).toEqual(['+6281234567890', { country: 'ID', national: '81234567890', complete: true }]);
    // No more digits than the country uses (12 in ID).
    await userEvent.type(field('p'), '12345');
    expect(field('p').value.replace(/\D/g, '').length).toBe(12);
  });

  test('keyboard table: Tab goes to the country menu, then the number; ArrowDown opens the list on the picked country, typing searches it, Enter picks and goes to the number, Escape closes it; Delete before a separator removes the digit beyond it (FH1)', async () => {
    await render(<Wrap><button id="kb-before">before</button><PhoneInput id="kp" aria-label="Phone" defaultCountry="US" defaultValue="+12015550123" /></Wrap>);
    document.getElementById('kb-before')!.focus();
    await userEvent.tab();
    const order = [document.activeElement === menu('kp')];
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => document.activeElement).toBe(search());
    const at = () => document.getElementById(search().getAttribute('aria-activedescendant')!)!.dataset.value;
    expect([menu('kp').getAttribute('aria-expanded'), at()]).toEqual(['true', 'US']);
    // Escape closes the list and puts focus back on the menu, nothing picked.
    await userEvent.keyboard('{Escape}');
    expect([list(), document.activeElement === menu('kp'), code('kp')]).toEqual([null, true, 'US']);
    // A letter on the menu opens the list searching for it; the arrows move through the matches; Enter picks.
    await userEvent.keyboard('c');
    await expect.poll(() => search()?.value).toBe('c');
    await userEvent.keyboard('anada');
    expect(at()).toBe('CA');
    await userEvent.keyboard('{ArrowDown}{ArrowUp}{Enter}');
    expect([list(), code('kp'), document.activeElement === field('kp'), field('kp').value]).toEqual([null, 'CA', true, '(201) 555-0123']);
    // Space opens it too; a digit on the menu searches for a calling code.
    menu('kp').focus();
    await userEvent.keyboard('{Space}');
    await expect.poll(() => document.activeElement).toBe(search());
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('6');
    await expect.poll(() => search()?.value).toBe('6');
    await userEvent.keyboard('{Escape}');
    // A calling code finds its countries too.
    menu('kp').focus();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.fill(search(), '+62');
    expect(at()).toBe('ID');
    await userEvent.keyboard('{Escape}');
    await userEvent.tab();
    order.push(document.activeElement === field('kp'));
    const i = field('kp');
    i.setSelectionRange(9, 9);   // before the "-" of "(201) 555-0123"
    await userEvent.keyboard('{Delete}');
    expect([order, i.value]).toEqual([[true, true], '(201) 555-123']);
  });

  test('with Alt, Ctrl or ⌘ held, Backspace and Delete after a separator are left to the browser (word or line deletion) (L8E30)', async () => {
    await render(<Wrap><PhoneInput id="pm" aria-label="Phone" defaultCountry="US" defaultValue="+12015550123" /></Wrap>);
    const i = field('pm');
    i.focus();
    const held = (key: string, at: number) => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { i.setSelectionRange(at, at); const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); i.dispatchEvent(ev); return ev.defaultPrevented; });
    expect([held('Backspace', 10), held('Delete', 9), i.value]).toEqual([[false, false, false], [false, false, false], '(201) 555-0123']);
  });

  test('while an input method is composing (Safari sends the keydown), Backspace and Delete after a separator are left to it', async () => {
    await render(<Wrap><PhoneInput id="pc" aria-label="Phone" defaultCountry="US" defaultValue="+12015550123" /></Wrap>);
    const i = field('pc');
    i.focus();
    const composing = (key: string, at: number) => { i.setSelectionRange(at, at); const ev = new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true }); i.dispatchEvent(ev); return ev.defaultPrevented; };
    expect([composing('Backspace', 10), composing('Delete', 9), i.value]).toEqual([false, false, '(201) 555-0123']);
  });

  test('readOnly: Backspace or Delete next to a separator changes nothing and reports nothing (L8E69)', async () => {
    const seen: string[] = [];
    await render(<Wrap><PhoneInput id="pro" aria-label="Phone" readOnly defaultCountry="US" defaultValue="+12015550123" onValueChange={(v) => seen.push(v)} /></Wrap>);
    const i = field('pro');
    i.focus();
    i.setSelectionRange(10, 10);   // after "555-"
    await userEvent.keyboard('{Backspace}');
    i.setSelectionRange(9, 9);     // before the "-"
    await userEvent.keyboard('{Delete}');
    expect([i.value, seen]).toEqual(['(201) 555-0123', []]);
  });

  test('inside a shadow root, typing in the middle keeps the caret after the new digit too, not at the end (GR90)', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Wrap><PhoneInput id="sp" aria-label="Phone" defaultCountry="US" defaultValue="+12015550123" /></Wrap>, { container: inner });
      const i = host.shadowRoot!.getElementById('sp') as HTMLInputElement;
      i.focus();
      i.setSelectionRange(1, 1);     // after "("
      await userEvent.keyboard('9');
      expect([i.value, i.selectionStart]).toEqual(['(920) 155-5012', 2]);   // the 11th digit doesn't fit
    } finally { host.remove(); }
  });

  test('Backspace after a separator removes the digit before it; typing in the middle keeps the caret after the new digit', async () => {
    await render(<Wrap><PhoneInput id="p" aria-label="Phone" defaultCountry="US" defaultValue="+12015550123" /></Wrap>);
    const i = field('p');
    expect(i.value).toBe('(201) 555-0123');
    i.focus();
    i.setSelectionRange(10, 10);   // after "555-"
    await userEvent.keyboard('{Backspace}');
    expect([i.value, i.selectionStart]).toEqual(['(201) 550-123', 8]);
    i.setSelectionRange(1, 1);     // after "("
    await userEvent.keyboard('9');
    expect([i.value, i.selectionStart]).toEqual(['(920) 155-0123', 2]);
  });

  test('a letter typed among the digits is dropped and the caret stays where it was (hunt 4)', async () => {
    await render(<Wrap><PhoneInput id="pl" aria-label="Phone" defaultCountry="US" defaultValue="+12015550123" /></Wrap>);
    const i = field('pl');
    i.focus();
    i.setSelectionRange(3, 3);     // after "(20"
    await userEvent.keyboard('a');
    expect([i.value, i.selectionStart]).toEqual(['(201) 555-0123', 3]);
  });

  test('pasting "+…" picks the country from the calling code (the picked one first when it shares it); picking a country keeps the digits', async () => {
    const countries: string[] = [];
    await render(<Wrap>
      <PhoneInput id="p" aria-label="Phone" defaultCountry="US" onCountryChange={(c) => countries.push(c)} />
      <PhoneInput id="ca" aria-label="Canada" defaultCountry="CA" />
    </Wrap>);
    await userEvent.fill(field('p'), '+44 7400 123456');   // as a paste into the empty field
    expect([code('p'), dial('p'), field('p').value, countries.join()]).toEqual(['GB', '+44', '7400 123456', 'GB']);
    await pick(menu('p'), 'AU');
    expect([dial('p'), field('p').value, countries.join()]).toEqual(['+61', '740 012 345', 'GB,AU']);
    await userEvent.fill(field('ca'), '001 416 555 0199');
    expect([code('ca'), field('ca').value]).toEqual(['CA', '(416) 555-0199']);
  });

  test('the list\'s look: "Search" in its field, the line under it from edge to edge, the chosen country\'s check in the brand color, and a calling code the same color highlighted or not', async () => {
    await render(<Wrap><PhoneInput id="look" aria-label="Phone" defaultCountry="ID" /></Wrap>);
    const opts = await options('look'), my = opts.find((o) => o.dataset.value === 'MY')!, dialCode = () => css(my.querySelector(':scope > span:nth-of-type(2)')).color;
    expect(search().placeholder).toBe('Search');
    const pop = search().closest<HTMLElement>('[popover]')!, line = search().parentElement!;
    expect([line.offsetLeft, line.offsetWidth]).toEqual([0, pop.clientWidth]);
    expect(css(opts.find((o) => o.dataset.value === 'ID')!.querySelector('[data-icon="check"]')).color).toBe(color('var(--fg-accent)'));
    const rest = dialCode();
    await userEvent.hover(my);
    expect([my.hasAttribute('data-active'), dialCode()]).toEqual([true, rest]);
  });

  test('the country list: a press opens and picks, the pointer highlights; a press outside, Tab or focus moving away closes it; no match says so and is announced; names, codes and the highlight read in every theme', async () => {
    await render(<Wrap><button id="cl-out">out</button><PhoneInput id="cl" aria-label="Phone" defaultCountry="ID" /></Wrap>);
    let opts = await options('cl');
    await userEvent.hover(opts.find((o) => o.dataset.value === 'MY')!);
    expect(document.getElementById(search().getAttribute('aria-activedescendant')!)!.dataset.value).toBe('MY');
    // The highlight, names and calling codes keep 4.5:1 on the list in every theme.
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const act = document.getElementById(search().getAttribute('aria-activedescendant')!)!, other = [...list()!.querySelectorAll<HTMLElement>('[role="option"]')].find((o) => o !== act)!;
      const bg = css(list()!.closest('[popover]')).backgroundColor;
      for (const [n, fg, b] of [['name', css(other).color, bg], ['code', css(other.querySelector(':scope > span:nth-of-type(2)')).color, bg], ['active code', css(act.querySelector(':scope > span:nth-of-type(2)')).color, css(act).backgroundColor]] as const) {
        const r = contrast(fg, b);
        if (r < 4.5) low.push(`${th} ${n} ${r.toFixed(2)}`);
      }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
    await userEvent.click(opts.find((o) => o.dataset.value === 'MY')!);
    expect([code('cl'), list(), document.activeElement === field('cl')]).toEqual(['MY', null, true]);
    // A press outside closes it; so does Tab, on to the number.
    await options('cl');
    await userEvent.click(document.getElementById('cl-out')!);
    await expect.poll(() => list()).toBe(null);
    opts = await options('cl');
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => list()).toBe(null);
    // Focus moved off the list another way (a screen reader's own move, a script) closes it too.
    await options('cl');
    document.getElementById('cl-out')!.focus();
    await expect.poll(() => list()).toBe(null);
    // Nothing matches: the list says so, and so does the announcer after a pause; Enter then picks nothing.
    await options('cl');
    await userEvent.fill(search(), 'zzz');
    expect([list()!.children.length, list()!.nextElementSibling!.textContent]).toEqual([0, 'No results. Try other words.']);
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toMatch(/No results/);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect([code('cl'), !!list()]).toEqual(['MY', true]);
    await userEvent.fill(search(), 'mal');
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toMatch(/\d+ results?/);
    // A second press on the menu closes it.
    await userEvent.click(menu('cl'));
    await expect.poll(() => list()).toBe(null);
  });

  test('form reset: the default number and country come back, in the field and in what the form sends', async () => {
    await render(<form id="pf"><PhoneInput id="pr" aria-label="Phone" name="phone" defaultValue="+6281234567890" /></form>);
    const f = document.getElementById('pf') as HTMLFormElement, start = field('pr').value;
    await userEvent.fill(field('pr'), '5551234');
    await pick(menu('pr'), 'US');
    await expect.poll(() => new FormData(f).get('phone')).not.toBe('+6281234567890');
    f.reset();
    await expect.poll(() => new FormData(f).get('phone')).toBe('+6281234567890');
    expect([field('pr').value, code('pr')]).toEqual([start, 'ID']);
  });

  test('one focus ring, on the box: the country menu from the keyboard rings the box as the number field does, with no ring of its own; it shades instead, so it shows which part has focus', async () => {
    await render(<Wrap><button id="one-before">Before</button><PhoneInput id="one" aria-label="Phone" defaultCountry="ID" /></Wrap>);
    const rest = css(box('one')).boxShadow, plain = css(part('one')).backgroundColor;
    document.getElementById('one-before')!.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(menu('one'));
    await settled();
    const ringed = css(box('one')).boxShadow;
    expect([ringed !== rest, css(part('one')).outlineStyle, css(part('one')).backgroundColor]).toEqual([true, 'none', color('var(--fill-secondary)')]);
    await userEvent.tab();
    expect(document.activeElement).toBe(field('one'));
    await settled();
    expect([css(box('one')).boxShadow, css(part('one')).backgroundColor]).toEqual([ringed, plain]);
  });

  test('form reset with the country unchanged: the menu shows it, and the list opens on it, not on the first country (GR86)', async () => {
    await render(<form id="pg"><PhoneInput id="pgb" aria-label="Phone" name="phone" defaultValue="+442079460958" /><button type="reset" id="pgr">Reset</button></form>);
    const f = document.getElementById('pg') as HTMLFormElement;
    await userEvent.click(document.getElementById('pgr')!);
    await new Promise((r) => setTimeout(r, 100));
    expect([code('pgb'), new FormData(f).get('phone')]).toEqual(['GB', '+442079460958']);
    menu('pgb').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => document.getElementById(search()?.getAttribute('aria-activedescendant') || '')?.dataset.value).toBe('GB');
    await userEvent.keyboard('{Escape}');
    expect(new FormData(f).get('phone')).toBe('+442079460958');
  });

  test('controlled: value in E.164 is shown grouped and follows the parent; the default country comes from the locale\'s region', async () => {
    function Ctl() {
      const [v, setV] = React.useState('+819012345678');
      return <>
        <PhoneInput id="c" aria-label="Ctl" value={v} onValueChange={setV} />
        <button type="button" onClick={() => setV('+33612345678')}>France</button>
        <output>{v}</output>
      </>;
    }
    await render(<Wrap><SerupaProvider locale="ja-JP"><Ctl /><PhoneInput id="d" aria-label="Default" /></SerupaProvider></Wrap>);
    expect([code('c'), field('c').value, code('d')]).toEqual(['JP', '90-1234-5678', 'JP']);
    await userEvent.type(field('c'), '{Backspace}');
    expect([field('c').value, document.querySelector('output')!.textContent]).toEqual(['90-1234-567', '+81901234567']);
    await userEvent.click(page.getByRole('button', { name: 'France' }));
    await expect.poll(() => [code('c'), field('c').value]).toEqual(['FR', '6 12 34 56 78']);
  });

  test('controlled from outside: cleared, or a number of another country with country fixed; form reset: no default gives an empty field and the locale\'s country, a controlled field shows its value again', async () => {
    function Ctl(p: { country?: string }) {
      const [v, setV] = React.useState('+6281234567890');
      return <>
        <PhoneInput id="o" aria-label="Out" value={v} onValueChange={setV} country={p.country} />
        {['', '+33612345678', '+6281234567890'].map((n) => <button key={n} type="button" id={'set' + n.length} onClick={() => setV(n)}>{n || 'clear'}</button>)}
      </>;
    }
    const to = (n: number) => userEvent.click(document.getElementById('set' + n)!);
    const node: ((n: HTMLInputElement | null) => void) & { got?: HTMLInputElement | null } = (n) => { node.got = n; };
    const screen = await render(<Wrap><SerupaProvider locale="en-US"><form id="rf"><Ctl /><PhoneInput id="u" aria-label="Plain" name="u" ref={node} /></form></SerupaProvider></Wrap>);
    expect(node.got).toBe(field('u'));
    await to(0);
    await expect.poll(() => field('o').value).toBe('');
    expect(code('o')).toBe('ID');
    await screen.rerender(<Wrap><SerupaProvider locale="en-US"><form id="rf"><Ctl country="ID" /><PhoneInput id="u" aria-label="Plain" name="u" ref={node} /></form></SerupaProvider></Wrap>);
    await to(12);
    await expect.poll(() => code('o')).toBe('ID');
    await to(14);
    await expect.poll(() => field('o').value).not.toBe('');
    const shown = field('o').value;
    await userEvent.fill(field('u'), '2025550123');
    await pick(menu('u'), 'GB');
    (document.getElementById('rf') as HTMLFormElement).reset();
    await expect.poll(() => [field('u').value, code('u')]).toEqual(['', 'US']);
    expect(field('o').value).toBe(shown);
  });

  test('invalid marks the field; readOnly locks the country menu too; picking the country it already has reports nothing', async () => {
    const calls: string[] = [];
    await render(<Wrap><PhoneInput id="iv" aria-label="Bad" invalid defaultCountry="ID" /><PhoneInput id="ro" aria-label="Locked" readOnly defaultValue="+6281234567890" />
      <PhoneInput id="same" aria-label="Same" defaultCountry="ID" onValueChange={(v) => { calls.push(v); }} onCountryChange={(c) => { calls.push(c); }} /></Wrap>);
    expect([field('iv').getAttribute('aria-invalid'), box('iv').className.includes('srp-input--invalid'), menu('ro').disabled, menu('iv').disabled]).toEqual(['true', true, true, false]);
    // Read-only refuses nothing: the country part shows the plain arrow, as Combobox's and Select's do, not not-allowed.
    expect(getComputedStyle(menu('ro')).cursor).toBe('default');
    await pick(menu('same'), 'ID');
    expect(calls).toEqual([]);
  });

  test('Field labels the number; countries limits the menu; name submits E.164; disabled covers both; Indonesian labels; size sm and lg', async () => {
    await render(<Wrap>
      <form id="f">
        <Field label="Nomor HP"><PhoneInput id="fp" name="phone" countries={['SG', 'ID', 'MY']} defaultValue="+6591234567" /></Field>
      </form>
      <SerupaProvider labels={idLabels}><PhoneInput id="id" aria-label="HP" defaultCountry="ID" size="sm" /></SerupaProvider>
      <PhoneInput id="dis" aria-label="Off" disabled size="lg" />
    </Wrap>);
    expect([field('fp').labels![0]!.textContent, (await options('fp')).map((o) => o.dataset.value).join(), code('fp')]).toEqual(['Nomor HP', 'ID,MY,SG', 'SG']);
    await userEvent.keyboard('{Escape}');
    expect(new FormData(document.getElementById('f') as HTMLFormElement).get('phone')).toBe('+6591234567');
    expect([menu('id').textContent, Math.round(box('id').getBoundingClientRect().height)]).toEqual(['Negara: Indonesia +62', 24]);
    expect([field('dis').disabled, menu('dis').disabled, box('dis').className.includes('srp-input--disabled'), Math.round(box('dis').getBoundingClientRect().height)]).toEqual([true, true, true, 44]);
    // The calling code dims with the number, not left in full text color beside a dimmed field.
    const dial = [...box('dis').querySelectorAll('span')].find((n) => n.children.length === 0 && n.textContent.startsWith('+'))!;
    expect(getComputedStyle(dial).color).toBe(getComputedStyle(field('dis')).color);
  });

  test('the menu rings the box (--phone-input-focus-ring overrides that ring); the tokens override it; contrast of the code and chevron in every theme', async () => {
    await render(<Wrap>
      <PhoneInput id="p" aria-label="Phone" defaultCountry="ID" />
      <PhoneInput id="t" aria-label="Tok" style={{ '--phone-input-dial': 'rgb(1, 2, 3)', '--phone-input-focus-ring': 'rgb(4, 5, 6)' } as React.CSSProperties} />
    </Wrap>);
    field('t').focus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(document.activeElement).toBe(menu('t'));
    await settled();
    expect([css(part('t')).outlineStyle, css(box('t')).boxShadow]).toEqual(['none', 'rgb(4, 5, 6) 0px 0px 0px 1px']);
    expect(css(part('t')).color).toBe('rgb(1, 2, 3)');
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      void css(box('p')).backgroundColor;
      await settled();
      const bg = css(box('p')).backgroundColor;
      for (const [name, fg, min] of [['code', css(part('p')).color, 4.5], ['chevron', css(part('p').querySelector('[data-icon]')).color, 3], ['number', css(field('p')).color, 4.5]] as const) {
        const r = contrast(fg, bg);
        if (r < min) low.push(`${th} ${name} ${r.toFixed(2)}`);
      }
    }
    expect(low).toEqual([]);
  });

  test('a calling code typed without "+" ("62 812…" with Indonesia picked) is dropped once the number is too long to be national, not doubled', async () => {
    const calls: string[] = [];
    await render(<Wrap><PhoneInput id="p" aria-label="Phone" defaultCountry="ID" onValueChange={(v) => calls.push(v)} /></Wrap>);
    await userEvent.type(field('p'), '62 812-3456-7890');
    expect([field('p').value, calls.at(-1)]).toEqual(['812-3456-7890', '+6281234567890']);
    await pick(menu('p'), 'US');
    await userEvent.fill(field('p'), '1 415 555 0123');
    expect([field('p').value, calls.at(-1)]).toEqual(['(415) 555-0123', '+14155550123']);
  });

  test('GR83: a calling code typed key by key ("+44 …" or "0044 …") stays in the field until it names a country, which it then picks, as a paste does', async () => {
    const calls: string[] = [];
    await render(<Wrap>
      <form id="f83"><PhoneInput id="p" aria-label="Phone" name="tel" onValueChange={(v) => calls.push(v)} /></form>
      <PhoneInput id="q" aria-label="Phone" defaultCountry="DE" onValueChange={(v) => calls.push(v)} />
    </Wrap>);
    await userEvent.type(field('p'), '+');
    expect(field('p').value).toBe('+');
    await userEvent.type(field('p'), '4');
    expect([field('p').value, code('p')]).toEqual(['+4', 'US']);
    await userEvent.type(field('p'), '4 20 7946 0958');
    expect([code('p'), calls.at(-1), new FormData(document.getElementById('f83') as HTMLFormElement).get('tel')]).toEqual(['GB', '+442079460958', '+442079460958']);
    await userEvent.type(field('q'), '0044 20 7946 0958');
    expect([code('q'), calls.at(-1)]).toEqual(['GB', '+442079460958']);
  });

  test('GR85: "0044 …" typed key by key in a +1 field picks the country too, and a lone 0 still starts an Italian number', async () => {
    const calls: string[] = [];
    await render(<Wrap>
      <PhoneInput id="p" aria-label="Phone" onValueChange={(v) => calls.push(v)} />
      <PhoneInput id="q" aria-label="Phone" defaultCountry="IT" onValueChange={(v) => calls.push(v)} />
    </Wrap>);
    await userEvent.type(field('p'), '0');
    expect([field('p').value, code('p')]).toEqual(['0', 'US']);
    await userEvent.type(field('p'), '044 20 7946 0958');
    expect([code('p'), calls.at(-1)]).toEqual(['GB', '+442079460958']);
    await userEvent.type(field('q'), '06 1234 5678');
    expect([code('q'), calls.at(-1)]).toEqual(['IT', '+390612345678']);
  });

  test('Germany groups by the area code: "030 123456" is "30 123456"', async () => {
    await render(<Wrap><PhoneInput id="p" aria-label="Phone" defaultCountry="DE" /></Wrap>);
    await userEvent.type(field('p'), '030 123456');
    expect(field('p').value).toBe('30 123456');
  });

  test('countries takes your own rows, which replace the built-in one; an unknown "+" code warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const mine = { code: 'SG', dial: '65', trunk: '', pattern: '## ## ## ##', min: 8, max: 8 };
    await render(<Wrap><PhoneInput id="p" aria-label="Phone" countries={['ID', mine]} defaultCountry="SG" /></Wrap>);
    expect((await options('p')).map((o) => o.dataset.value).join()).toBe('ID,SG');
    await userEvent.keyboard('{Escape}');
    await userEvent.type(field('p'), '91234567');
    expect(field('p').value).toBe('91 23 45 67');
    await userEvent.fill(field('p'), '+65 8123 4567');
    expect([code('p'), field('p').value]).toEqual(['SG', '81 23 45 67']);
    await userEvent.fill(field('p'), '+999 123');
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("calling code PhoneInput doesn't know")).length).toBe(1);
    warn.mockRestore();
  });

  test('an international number whose own digits start like the trunk prefix keeps them: +7 800 is a Russian toll-free number', () => {
    expect([parsePhone('+7 800 555-35-35')!.national, parsePhone('+370 612 34567')!.national, parsePhone('+7 8 800 555-35-35')!.national, formatPhone('+78005553535')])
      .toEqual(['8005553535', '61234567', '8005553535', '+7 800 555-35-35']);
  });

  test('parsePhone reads a number written in Arabic-Indic, Persian or full-width digits, and an Argentine mobile with its 9 (+54 9 11…)', () => {
    expect(['+٩٦٦ ٥٠ ١٢٣ ٤٥٦٧', '+۹۸ ۹۱۲ ۳۴۵ ۶۷۸۹', '＋６２ ８１２ ３４５６ ７８９０'].map((v) => { const p = parsePhone(v); return p && toE164(p.national, p.country); }))
      .toEqual(['+966501234567', '+989123456789', '+6281234567890']);
    const ar = parsePhone('+54 9 11 2345-6789')!;
    expect([ar.country.code, ar.national, isPhoneComplete(ar.national, ar.country), formatPhone('+5491123456789')]).toEqual(['AR', '91123456789', true, '+54 9 11 2345-6789']);
    expect(formatPhone('+541123456789')).toBe('+54 11 2345-6789');
  });

  test('the helpers: parsePhone, formatPhone, formatNational', () => {
    expect(parsePhone('+62 0812-3456-7890')).toEqual({ country: phoneCountry('ID'), national: '81234567890' });
    expect(parsePhone('+1 416 555 0199', 'CA')!.country.code).toBe('CA');
    // A shared calling code: the area picks the country (Canada's 416, American Samoa's 684, Kazakhstan's 7xx, Guernsey's 1481).
    expect(['+1 416 555 0199', '+1 684 733 1234', '+1 212 555 0199', '+7 701 123 4567', '+7 495 123 4567', '+44 1481 123456', '+44 7400 123456'].map((v) => parsePhone(v)!.country.code)).toEqual(['CA', 'AS', 'US', 'KZ', 'RU', 'GG', 'GB']);
    expect([parsePhone('+1 212 555 0199', 'CA')!.country.code, parsePhone('+1 4', 'CA')!.country.code]).toEqual(['US', 'CA']);
    // Every calling code in the world: Sri Lanka, and a country with no listed grouping (Aruba) keeps its digits ungrouped.
    expect([formatPhone('+94771234567'), formatPhone('+2975601234'), PHONE_COUNTRIES.length]).toEqual(['+94 77 123 4567', '+297 5601234', 244]);
    // German area codes are 2 to 5 digits: Berlin, a mobile, Cologne, and a 4-digit one.
    expect(['+4930123456', '+4915123456789', '+492211234567', '+4946211234567'].map((v) => formatPhone(v))).toEqual(['+49 30 123456', '+49 151 23456789', '+49 221 1234567', '+49 4621 1234567']);
    expect([parsePhone('0812'), parsePhone('+999 1')]).toEqual([undefined, undefined]);
    expect([formatPhone('+6281234567890'), formatPhone('+74951234567'), formatPhone('+999123')]).toEqual(['+62 812-3456-7890', '+7 495 123-45-67', '+999123']);
    expect(formatNational('81234567890123', phoneCountry('ID')!)).toBe('812-3456-7890123');
    expect([
      formatNational('1012345678', phoneCountry('CN')!),
      formatNational('2112345678', phoneCountry('ID')!),
      formatNational('212345678', phoneCountry('KR')!),
      formatNational('12345678', phoneCountry('IE')!),
      formatNational('212345678', phoneCountry('PH')!),
    ]).toEqual(['10 1234 5678', '21-1234-5678', '2-1234-5678', '1 234 5678', '2 1234 5678']);
    expect([
      10 >= phoneCountry('CN')!.min,
      8 >= phoneCountry('KR')!.min,
      8 >= phoneCountry('IE')!.min,
      9 >= phoneCountry('PH')!.min,
      8 >= phoneCountry('ID')!.min,
    ]).toEqual([true, true, true, true, true]);
  });
  test('GR128, GR129: a pasted tel: link reads as its number, and an extension is left off rather than joined onto it', async () => {
    const got: [string, boolean][] = [];
    await render(<Wrap><PhoneInput id="tel" aria-label="Phone" defaultCountry="DE" onValueChange={(v, d) => got.push([v, d.complete])} /></Wrap>);
    const out: string[] = [];
    for (const pasted of ['tel:+4930123456', 'tel:+49-30-1234567;ext=12', '+49 30 1234567 ext. 12', '+49 30 1234567 x12', '+49 30 1234567 Durchwahl 12', '030 1234567 #12']) {
      await userEvent.clear(field('tel'));
      await userEvent.fill(field('tel'), pasted);
      out.push(got.at(-1)![0]);
    }
    expect(out).toEqual(['+4930123456', '+49301234567', '+49301234567', '+49301234567', '+49301234567', '+49301234567']);
    expect(parsePhone('tel:+4930123456;phone-context=example.com')).toEqual({ country: phoneCountry('DE'), national: '30123456' });
  });
});

describe('PhoneInput held state', () => {
  test('held down: the country picker fills one step past its hover (--phone-input-bg-pressed), with or without a pointer that hovers', async () => {
    await render(<PhoneInput aria-label="Phone" countryLabel="Dialling code" />);
    const b = page.getByRole('button', { name: /^Dialling code: / }).element() as HTMLElement;
    // Its icon or text keeps 3:1 (4.5:1 for an option's text) on the held fill in every theme.
    const low = await press(b, async () => {
      await expect.poll(() => css(b).backgroundColor).toBe(color('var(--fill)'));
      const out: string[] = [];
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        const r = contrast(css(b).color, css(b).backgroundColor);
        if (r < 3) out.push(`${th}: ${r.toFixed(2)}`);
      }
      document.documentElement.removeAttribute('data-theme');
      return out;
    });
    expect(low).toEqual([]);
  });

  test('in the country search, Ctrl or ⌘ with an arrow is the browser\'s: the active country stays', async () => {
    await render(<Wrap><PhoneInput id="pmod" aria-label="Phone" defaultCountry="US" /></Wrap>);
    menu('pmod').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => document.activeElement).toBe(search());
    const at = () => search().getAttribute('aria-activedescendant');
    const before = at();
    await userEvent.keyboard('{Control>}{ArrowDown}{/Control}{Meta>}{ArrowUp}{/Meta}{Alt>}{ArrowDown}{/Alt}');
    expect(at()).toBe(before);
    await userEvent.keyboard('{ArrowDown}');
    expect(at()).not.toBe(before);
  });
});

describe('Gemini, 24 December, BUG-001', () => {
test('required PhoneInput rejects a lone calling prefix "+" instead of submitting empty string', async () => {
  await render(
    <form id="fv-ph1-form">
      <PhoneInput id="fv-ph1" name="phone" aria-label="Phone" required />
    </form>,
  );
  await userEvent.type(field('fv-ph1'), '+');
  const form = document.getElementById('fv-ph1-form') as HTMLFormElement;
  if (form.checkValidity()) {
    expect(new FormData(form).get('phone')).not.toBe('');
  } else {
    expect(form.checkValidity()).toBe(false);
  }
});

});

describe('Gemini, 24 December, BUG-006', () => {
test('setting disabled while country menu is open closes the listbox popup', async () => {
  const view = await render(<PhoneInput id="fv-ph2" aria-label="Phone" />);
  await userEvent.click(menu('fv-ph2'));
  await expect.poll(() => !!list()).toBe(true);
  await view.rerender(<PhoneInput id="fv-ph2" aria-label="Phone" disabled />);
  await expect.poll(() => menu('fv-ph2').disabled).toBe(true);
  expect(list()).toBeNull();
});

test('setting readOnly while country menu is open closes the listbox popup', async () => {
  const view = await render(<PhoneInput id="fv-ph3" aria-label="Phone" />);
  await userEvent.click(menu('fv-ph3'));
  await expect.poll(() => !!list()).toBe(true);
  await view.rerender(<PhoneInput id="fv-ph3" aria-label="Phone" readOnly />);
  await expect.poll(() => menu('fv-ph3').disabled).toBe(true);
  expect(list()).toBeNull();
});

});

describe('Gemini, 24 December, BUG-022', () => {
test('disabled and readOnly together should not expose data-readonly', async () => {
  await render(<PhoneInput id="fv-ph4" aria-label="Phone" disabled readOnly />);
  expect(box('fv-ph4').hasAttribute('data-readonly')).toBe(false);
});

});

describe('bug hunt s5', () => {
  test('a Russian number whose own digits start with 8 (St Petersburg, +7 812) keeps them when its last digit is erased', async () => {
    const got: string[] = [];
    await render(<Wrap><PhoneInput id="p" aria-label="Phone" defaultValue="+78121234567" onValueChange={(v) => got.push(v)} /></Wrap>);
    expect(field('p').value).toBe('812 123-45-67');
    await userEvent.click(field('p'));
    field('p').setSelectionRange(field('p').value.length, field('p').value.length);
    await userEvent.keyboard('{Backspace}');
    expect([field('p').value, got.at(-1)]).toEqual(['812 123-45-6', '+7812123456']);
  });
});

describe('PhoneInput: Gemini, 25 December, AUD-001', () => {
  test('Tab in the open country list closes it and goes on to the number; Shift+Tab goes back to the country', async () => {
    await render(<Wrap><PhoneInput id="ptab" aria-label="Phone" defaultCountry="ID" /><button id="after">After</button></Wrap>);
    await userEvent.click(menu('ptab'));
    await expect.poll(() => !!search()).toBe(true);
    expect(document.activeElement).toBe(search());
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => list()).toBe(null);
    expect(document.activeElement).toBe(field('ptab'));
    await userEvent.click(menu('ptab'));
    await expect.poll(() => document.activeElement === search()).toBe(true);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect.poll(() => list()).toBe(null);
    expect(document.activeElement).toBe(menu('ptab'));
  });
});
