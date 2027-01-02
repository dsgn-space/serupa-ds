import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, css, lowContrast, settle, withMotion, press, THEMES, contrast, disabledLook } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { labels as deLabels } from '../../labels/de';
import { labels as frLabels } from '../../labels/fr';
import { labels as arLabels } from '../../labels/ar';
import * as icons from '../../material/builtin';
import { Input, InputAction } from './Input';
import { NumberInput } from '../NumberInput/NumberInput';
import { Textarea } from '../Textarea/Textarea';
import { Button } from '../Button/Button';
import { Combobox } from '../Combobox/Combobox';
import { SearchInput } from '../SearchInput/SearchInput';
import { PasswordInput } from '../PasswordInput/PasswordInput';
import { PhoneInput } from '../PhoneInput/PhoneInput';
import { DatePicker } from '../DatePicker/DatePicker';
import { TimePicker } from '../TimePicker/TimePicker';

// The tests that read digits say they mean en-US: with no locale, a count is in the browser's digits ("٣" in ar-EG).
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;

const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const box = (id: string) => field(id).parentElement as HTMLElement;
const count = (id: string) => box(id).querySelector(':scope > span[id]') as HTMLElement;
const announcer = () => document.querySelector<HTMLElement>('[data-srp-announcer]');

describe('Input', () => {
  test('the box takes its container\'s width in a grid and a flex row too, at 320px: it never pushes the page sideways or squeezes a button beside it (with flex-1); the fields built on it as well (GR23)', async () => {
    const fields: [string, React.ReactNode][] = [
      ['input', <Input aria-label="Kota" />], ['affixed', <Input aria-label="Harga" prefix="Rp" suffix="per bulan" showCount maxLength={20} />],
      ['number', <NumberInput aria-label="Jumlah" />], ['search', <SearchInput aria-label="Cari" />], ['password', <PasswordInput aria-label="Sandi" />],
      ['combobox', <Combobox aria-label="Negara" options={['Indonesia', 'Singapura']} />], ['phone', <PhoneInput aria-label="Telepon" defaultCountry="ID" />],
      ['date', <DatePicker aria-label="Tanggal" />], ['time', <TimePicker aria-label="Jam" />],
    ];
    await render(<div style={{ width: '320px' }}>
      {fields.map(([k, f]) => <div key={k} data-k={k} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>{f}{f}</div>)}
      <div data-k="plain-row" style={{ display: 'flex', gap: '8px' }}><Input aria-label="Kode" prefix="#" /><Button>Pakai</Button></div>
      <div data-k="row" style={{ display: 'flex', gap: '8px' }}><Input aria-label="Kode" prefix="#" className="flex-1" /><Button>Pakai</Button></div>
      <Button id="natural">Pakai</Button>
      {/* The same affixed pair in a wider font (a fallback before Inter loads is one): the affixes give way, the box doesn't. */}
      <div data-k="affixed-wide-font" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', '--font-sans': 'monospace' } as React.CSSProperties}>{fields[1]![1]}{fields[1]![1]}</div>
    </div>);
    await document.fonts.ready;
    const wide = [...document.querySelectorAll<HTMLElement>('[data-k]')].filter((r) => r.scrollWidth > r.clientWidth || [...r.children].some((c) => Math.round(c.getBoundingClientRect().right - r.getBoundingClientRect().right) > 0)).map((r) => r.dataset.k);
    const row = document.querySelector<HTMLElement>('[data-k=row]')!, button = row.lastElementChild!.getBoundingClientRect();
    const label = [...row.querySelector('button')!.querySelectorAll<HTMLElement>('span')].find((s) => s.textContent === 'Pakai')!;   // its label
    expect([wide, Math.round(button.width), label.scrollWidth > label.clientWidth]).toEqual([[], Math.round(document.getElementById('natural')!.getBoundingClientRect().width), false]);   // with flex-1, as the README says, the field takes what the button leaves
  });

  test('a prefix that ends in a sign touches what is typed after it; one that ends in a letter keeps the gap', async () => {
    await render(<><Input id="url" aria-label="URL" prefix="atlas.app/" /><Input id="rp" aria-label="Price" prefix="Rp" /></>);
    const gap = (id: string) => Math.round(field(id).getBoundingClientRect().left - field(id).previousElementSibling!.getBoundingClientRect().right);
    expect([gap('url'), gap('rp')]).toEqual([0, 8]);
  });

  test('a prefix and a suffix sit on the baseline of what is typed', async () => {
    await render(<Input id="base" aria-label="URL" prefix="atlas.app/" suffix=".com" defaultValue="studio" />);
    const box = document.getElementById('base')!.closest('.srp-input')!;
    expect([...box.children].map((e) => getComputedStyle(e).alignSelf)).toEqual(['baseline', 'baseline', 'baseline']);
  });

  test('prefix and suffix: muted text in the box around the field, heard after the field\'s own description; a press on one focuses the field; NumberInput takes them too', async () => {
    await render(<><span id="site-hint">Your shop</span>
      <Input id="site" aria-label="Website" prefix="https://" suffix=".com" aria-describedby="site-hint" />
      <NumberInput id="kg" aria-label="Weight" suffix="kg" defaultValue={12} />
      <Input id="none" aria-label="Plain" /></>);
    const said = (id: string) => (field(id).getAttribute('aria-describedby') || '').split(' ').map((x) => document.getElementById(x)!.textContent).join(' | ');
    const parts = [...box('site').children].map((c) => c.tagName === 'INPUT' ? 'field' : c.textContent);
    expect([parts, said('site'), said('kg'), field('none').hasAttribute('aria-describedby')]).toEqual([['https://', 'field', '.com'], 'Your shop | https:// | .com', 'kg', false]);
    const suffix = field('site').nextElementSibling as HTMLElement;
    expect([css(suffix).whiteSpace, css(suffix).color]).toEqual(['nowrap', color('var(--fg-secondary)')]);
    await userEvent.click(suffix);
    expect(document.activeElement).toBe(field('site'));
    await userEvent.click(field('kg').nextElementSibling as HTMLElement);
    expect(document.activeElement).toBe(field('kg'));
  });

  test('a press anywhere on the box (icons, side padding, the count) focuses the field with the caret at the end; a press on a disabled box does nothing (GE1)', async () => {
    await render(<div style={{ width: '300px' }}>
      <Input id="bx" size="lg" startIcon="search" endIcon="mail" defaultValue="hello" aria-label="Find" />
      <Input id="bx-off" size="lg" startIcon="search" disabled aria-label="Off" />
      <button id="bx-away">away</button>
    </div>);
    const b = box('bx').getBoundingClientRect(), y = b.height / 2;
    for (const x of [2, 20, b.width - 20, b.width - 2]) {
      (document.getElementById('bx-away') as HTMLElement).focus();
      await userEvent.click(box('bx'), { position: { x, y } });
      expect([x, document.activeElement === field('bx'), field('bx').selectionStart]).toEqual([x, true, 5]);
    }
    (document.getElementById('bx-away') as HTMLElement).focus();
    await userEvent.click(box('bx-off'), { position: { x: 4, y }, force: true });
    expect(document.activeElement).not.toBe(field('bx-off'));
  });

  test('keyboard table: Tab reaches the field; Enter submits the form it\'s in (FH1)', async () => {
    const sent: string[] = [];
    await render(<form onSubmit={(e) => { e.preventDefault(); sent.push(new FormData(e.currentTarget).get('who') as string); }}>
      <button type="button" id="kb-before">before</button><Input id="kb-in" name="who" aria-label="Who" /><button>Send</button>
    </form>);
    field('kb-before').focus();
    await userEvent.tab();
    const at = document.activeElement?.id;
    await userEvent.keyboard('Dana{Enter}');
    expect([at, sent]).toEqual(['kb-in', ['Dana']]);
  });

  test('a native <input type="text"> in a .srp-input box; md is 32px, text-sm, 12px padding, a 1px border and 6px corners', async () => {
    await render(<Input id="md" aria-label="Name" />);
    const s = css(box('md'));
    expect([field('md').tagName, field('md').type]).toEqual(['INPUT', 'text']);
    expect(box('md').className).toMatch(/srp-input srp-input--size-md/);
    expect(box('md').dataset.component).toBe('input');
    expect([s.height, s.fontSize, s.paddingLeft, s.borderTopWidth, s.borderTopLeftRadius]).toEqual(['32px', '14px', '12px', '1px', '6px']);
  });

  test('sizes: sm 24px, text-xs, 8px padding; lg 44px, text-base, 16px padding; an unknown size falls back to md', async () => {
    await render(<>
      <Input id="sm" size="sm" aria-label="Small" />
      <Input id="lg" size="lg" aria-label="Large" />
      {/* @ts-expect-error: an unknown size, as plain JavaScript could pass */}
      <Input id="bad" size="xl" aria-label="Bad" />
    </>);
    const m = (id: string) => { const s = css(box(id)); return [s.height, s.fontSize, s.paddingLeft]; };
    expect(m('sm')).toEqual(['24px', '12px', '8px']);
    expect(m('lg')).toEqual(['44px', '16px', '16px']);
    expect(box('bad').dataset.size).toBe('md');
  });

  test('ref and attributes go to the <input>, className to the box; a <label htmlFor> names it', async () => {
    const ref = React.createRef<HTMLInputElement>();
    await render(<><label htmlFor="a">Name</label><Input id="a" ref={ref} placeholder="Dana" className="extra" data-x="y" /></>);
    expect(ref.current).toBe(field('a'));
    expect(box('a').classList.contains('extra')).toBe(true);
    expect([field('a').dataset.x, field('a').placeholder]).toEqual(['y', 'Dana']);
    await expect.element(page.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
  });

  test('typing updates a controlled value through onChange', async () => {
    const changes: string[] = [];
    function App() {
      const [v, setV] = React.useState('');
      return <Input id="c" aria-label="Name" value={v} onChange={(e) => { changes.push(e.target.value); setV(e.target.value); }} />;
    }
    await render(<App />);
    await page.getByRole('textbox', { name: 'Name' }).click();
    await expect.poll(() => document.activeElement).toBe(field('c'));
    await userEvent.keyboard('Kim');
    await expect.poll(() => field('c').value).toBe('Kim');
    expect(changes).toEqual(['K', 'Ki', 'Kim']);
  });

  test('focus: the border and a 1px ring take the focus color; a transparent outline for forced-colors mode', async () => {
    await render(<Input id="f" aria-label="Focus" />);
    field('f').focus();
    const ring = color('var(--srp-focus-ring, var(--fg-accent))');
    // the border eases to the focus color; Firefox and WebKit can take longer than the 150ms to finish
    await expect.poll(() => css(box('f')).borderTopColor).toBe(ring);
    const s = css(box('f'));
    expect(s.boxShadow).toContain(ring);
    expect(s.boxShadow).toMatch(/0px 0px 0px 1px/);
    expect([s.outlineWidth, s.outlineColor]).toEqual(['2px', 'rgba(0, 0, 0, 0)']);
  });

  test('hover darkens the edge from border to border-strong and lays no fill over the field; an invalid field keeps its danger edge', async () => {
    await render(<><Input id="h" aria-label="Hover" /><Input id="r" aria-label="Rest" /><Input id="i" invalid aria-label="Invalid" /></>);
    expect(css(box('r')).borderTopColor).toBe(color('var(--border)'));
    await page.getByRole('textbox', { name: 'Hover' }).hover();
    await expect.poll(() => css(box('h')).borderTopColor).toBe(color('var(--border-strong)'));
    expect(css(box('h')).backgroundColor).toBe(css(box('r')).backgroundColor);
    await page.getByRole('textbox', { name: 'Invalid' }).hover();
    await expect.poll(() => css(box('i')).borderTopColor).toBe(color('var(--danger)'));
  });

  test('a hovered field is a step off a resting one, in every theme: border-strong over border', async () => {
    await render(<><Input id="hz" aria-label="Hover" /><Input id="rz" aria-label="Rest" /></>);
    await page.getByRole('textbox', { name: 'Hover' }).hover();
    const seen: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      await expect.poll(() => css(box('hz')).borderTopColor).toBe(color('var(--border-strong)'));
      if (css(box('hz')).borderTopColor === css(box('rz')).borderTopColor) seen.push(th);
    }
    document.documentElement.removeAttribute('data-theme');
    expect(seen).toEqual([]);
  });

  test('invalid: aria-invalid, a danger border and a danger focus ring', async () => {
    await render(<Input id="i" invalid aria-label="Invalid" />);
    const danger = color('var(--danger)');
    expect(field('i').getAttribute('aria-invalid')).toBe('true');
    expect(css(box('i')).borderTopColor).toBe(danger);
    field('i').focus();
    await expect.poll(() => css(box('i')).boxShadow).toContain(danger);
  });

  test('read-only: a field-readonly background, still focusable; disabled: native disabled, disabled-text, not-allowed', async () => {
    await render(<>
      <Input id="plain" aria-label="Plain" />
      <Input id="ro" readOnly defaultValue="INV-1" aria-label="Read-only" />
      <Input id="dis" disabled aria-label="Disabled" />
    </>);
    expect(css(box('ro')).backgroundColor).not.toBe(css(box('plain')).backgroundColor);
    expect(box('ro').className).toMatch(/readonly/);
    field('ro').focus();
    expect(document.activeElement).toBe(field('ro'));
    expect(field('dis').disabled).toBe(true);
    expect(disabledLook(box('dis'))).toBe('neutral');
    expect(box('dis').className).toMatch(/disabled/);
    expect(css(field('dis')).cursor).toBe('not-allowed');
  });

  test('in a <fieldset disabled>: the same look as disabled (field-readonly, disabled-text, not-allowed), with no hover border; fields built on Input follow (NumberInput\'s steppers are disabled too)', async () => {
    await render(<>
      <Input id="fdref" disabled aria-label="Disabled" />
      <fieldset disabled><legend>Billing</legend>
        <Input id="fdin" aria-label="Company" />
        <NumberInput id="fdnum" aria-label="Seats" defaultValue={3} />
      </fieldset>
    </>);
    const ref = css(box('fdref')), b = css(box('fdin'));
    expect(field('fdin').matches(':disabled')).toBe(true);
    expect([disabledLook(box('fdin')), b.backgroundColor, b.cursor, css(field('fdin')).cursor]).toEqual(['neutral', ref.backgroundColor, 'not-allowed', 'not-allowed']);
    const border = css(box('fdin')).getPropertyValue('--srp-input-bd');
    await userEvent.hover(box('fdin'), { force: true });
    expect(css(box('fdin')).getPropertyValue('--srp-input-bd')).toBe(border);
    const num = field('fdnum').parentElement as HTMLElement;
    expect(disabledLook(num)).toBe('neutral');
    expect([...num.querySelectorAll<HTMLElement>('button[aria-controls]')].map((s) => disabledLook(s))).toEqual(['neutral', 'neutral']);
  });

  test('icons: decorative, 16px at md, before and after the field, and they don\'t take clicks', async () => {
    await render(<Input id="ic" startIcon="search" endIcon="mail" aria-label="Icons" />);
    const w = box('ic'), l = w.querySelector(':scope > span:first-child')!, r = w.querySelector(':scope > span:last-child')!;
    expect([...w.children].map((c) => c.className.split(' ')[0])).toEqual(['srp-input__icon', 'srp-input__field', 'srp-input__icon']);
    expect(w.firstElementChild).toBe(l);
    expect(w.lastElementChild).toBe(r);
    expect([l.getAttribute('aria-hidden'), r.getAttribute('aria-hidden')]).toEqual(['true', 'true']);
    expect(css(l.querySelector('[data-icon]')).fontSize).toBe('16px');
    expect(css(l).pointerEvents).toBe('none');
  });

  test('contrast in every theme: text, placeholder, prefix and suffix 4.5:1 on the field; focus ring and invalid border 3:1, the soft border 1.3:1', () => {
    expect(lowContrast([
      ['text', 'var(--fg)', 'var(--fill-quaternary)', 4.5],
      ['placeholder', 'var(--fg-tertiary)', 'var(--fill-quaternary)', 3],
      ['prefix and suffix', 'var(--fg-secondary)', 'var(--fill-quaternary)', 4.5],
      ['border, soft by design: under 3:1 on purpose, held to 1.3:1 (README, Accessibility)', 'var(--border)', 'var(--fill-quaternary)', 1.3],
      ['border on page, soft by design: under 3:1 on purpose, held to 1.3:1', 'var(--border)', 'var(--bg-raised)', 1.3],
      ['focus', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3],
      ['invalid', 'var(--danger)', 'var(--fill-quaternary)', 3],
    ])).toEqual([]);
  });

  test('read-only: the prefix, suffix and count read text-secondary, 4.5:1 on the read-only fill in every theme (field-placeholder is 4.4:1 there)', async () => {
    await render(<Input id="rog" readOnly prefix="Rp" suffix="per bulan" showCount maxLength={20} placeholder="Harga" aria-label="Harga" />, { wrapper: EnUS });
    const affix = [...box('rog').children].find((c) => c.textContent === 'Rp')!;
    expect([css(affix).color, css(count('rog')).color]).toEqual([color('var(--fg-secondary)'), color('var(--fg-secondary)')]);
    expect(lowContrast([['read-only gray text', 'var(--fg-secondary)', 'var(--fill-secondary)', 4.5]])).toEqual([]);
  });

  test('showCount: "2 / 5" at the end of the field, linked by aria-describedby after the field\'s own; stops at maxLength and turns text-colored', async () => {
    await render(<><span id="hint">Up to 5</span><Input id="cnt" showCount maxLength={5} defaultValue="ab" aria-describedby="hint" aria-label="Code" endIcon={<b>i</b>} /></>, { wrapper: EnUS });
    const c0 = count('cnt'), col0 = css(c0).color;
    expect([c0.textContent, field('cnt').getAttribute('aria-describedby'), c0.nextElementSibling!.className, field('cnt').hasAttribute('maxlength')]).toEqual(['2 / 5', 'hint ' + c0.id, 'srp-input__icon srp-input__icon--end', false]);
    await userEvent.type(field('cnt'), 'cdefg');
    expect([field('cnt').value, count('cnt').textContent, count('cnt').classList.contains('srp-input__count--full')]).toEqual(['abcde', '5 / 5', true]);
    expect(css(count('cnt')).color).not.toBe(col0);
  });

  test('an email field past maxLength (which can\'t set a caret) is cut, counted and reported like any other', async () => {
    const seen: string[] = [];
    await render(<Input id="em" type="email" showCount maxLength={20} aria-label="Email" onChange={(e) => seen.push(e.target.value)} />, { wrapper: EnUS });
    await userEvent.fill(field('em'), 'user.longname@example.com');
    expect([field('em').value, count('em').textContent, seen.at(-1)]).toEqual(['user.longname@exampl', '20 / 20', 'user.longname@exampl']);
  });

  test('maxLength counts the characters people see: an emoji family and a flag are one each', async () => {
    await render(<Input id="emo" showCount maxLength={3} defaultValue="👨‍👩‍👧🇮🇩" aria-label="Emoji" />, { wrapper: EnUS });
    expect(count('emo').textContent).toBe('2 / 3');
    await userEvent.type(field('emo'), 'abc');
    expect([field('emo').value, count('emo').textContent]).toEqual(['👨‍👩‍👧🇮🇩a', '3 / 3']);
  });

  test('the count is read out only near the limit: once when few are left, once at the limit, not on every keystroke (idea 105)', async () => {
    await render(<Input id="near" showCount maxLength={20} aria-label="Near" />);
    const said: string[] = [];
    await settle();
    const seen = new MutationObserver(() => { const t = announcer()?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await userEvent.type(field('near'), 'a'.repeat(16));
    await expect.poll(() => said.join('|')).toMatch(/4 characters left\.$/);
    await userEvent.type(field('near'), 'bbbbbb');
    await expect.poll(() => said.at(-1)).toBe('Character limit reached.');
    seen.disconnect();
    expect(said.join('|')).not.toMatch(/(19|10|5|3|2) characters? left/);
  });

  test('the count in Indonesian, in the locale\'s digits', async () => {
    await render(<SerupaProvider locale="ar-EG" labels={idLabels}><Input id="ar" showCount maxLength={12} defaultValue="abc" aria-label="Ar" /></SerupaProvider>);
    expect(count('ar').textContent).toBe('٣ / ١٢');
    expect(idLabels.charactersLeft(2)).toBe('Sisa 2 karakter.');
  });

  test('a form reset puts the count back to the default', async () => {
    await render(<form id="f"><Input id="rs" showCount maxLength={10} defaultValue="ab" aria-label="Reset" /></form>, { wrapper: EnUS });
    await userEvent.type(field('rs'), 'cdef');
    expect(count('rs').textContent).toBe('6 / 10');
    (document.getElementById('f') as HTMLFormElement).reset();
    await expect.poll(() => [field('rs').value, count('rs').textContent]).toEqual(['ab', '2 / 10']);
  });

  test('email, URL, username, one-time-code, card, postcode and masked fields: no autocapitalize, autocorrect or spellcheck, unless set (idea 172)', async () => {
    await render(<>
      <Input id="em" type="email" aria-label="Email" />
      <Input id="url" type="url" aria-label="URL" />
      <Input id="un" autoComplete="username" aria-label="User" />
      <Input id="otp" autoComplete="one-time-code" aria-label="Code" />
      <Input id="cc" autoComplete="cc-number" aria-label="Card number" />
      <Input id="pc" autoComplete="shipping postal-code" aria-label="Postcode" />
      <Input id="iban" mask="AA99 **** **** **** **** **" aria-label="IBAN" />
      <Input id="own" type="email" spellCheck autoCapitalize="on" aria-label="Own" />
      <Input id="nm" aria-label="Name" />
    </>);
    const kb = (id: string) => [field(id).getAttribute('autocapitalize'), field(id).getAttribute('autocorrect'), field(id).getAttribute('spellcheck')];
    for (const id of ['em', 'url', 'un', 'otp', 'cc', 'pc', 'iban']) expect(kb(id)).toEqual(['off', 'off', 'false']);
    expect(kb('own')).toEqual(['on', 'off', 'true']);
    expect(kb('nm')).toEqual([null, null, null]);
  });
  test('a field the browser filled in keeps its look: its fill is clipped to the text, which keeps the field\'s color; PinInput\'s stays hidden (GR411)', () => {
    const rules: string[] = [];
    const walk = (list: CSSRuleList) => { for (const r of Array.from(list)) {
      if (r instanceof CSSStyleRule && r.selectorText.includes(':autofill')) rules.push(r.cssText);
      else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules);
    } };
    for (const sheet of Array.from(document.styleSheets)) { try { walk(sheet.cssRules); } catch { /* another origin */ } }
    const fill = (f: string) => { const r = rules.find((x) => x.includes('.' + f + ':autofill')) || ''; return [/background-clip: text/.test(r), (/-webkit-text-fill-color: ([^;]+);/.exec(r) || [])[1]]; };
    expect([fill('srp-input__field'), fill('srp-textarea__field'), fill('srp-select__field'), fill('srp-pin-input__field')])
      .toEqual([[true, 'var(--input-text, var(--fg))'], [true, 'var(--textarea-text, var(--fg))'], [true, 'var(--select-text, var(--fg))'], [true, 'transparent']]);
  });
  test('a field the browser filled in says so in more than colour: its border doubles inward (nothing moves) until it is focused, in Input, Textarea and Select', async () => {
    const rules: CSSStyleRule[] = [];
    const walk = (list: CSSRuleList) => { for (const r of Array.from(list)) {
      if (r instanceof CSSStyleRule && r.selectorText.includes(':has(') && r.selectorText.includes(':autofill')) rules.push(r);
      else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules);
    } };
    for (const sheet of Array.from(document.styleSheets)) { try { walk(sheet.cssRules); } catch { /* another origin */ } }
    const mark = (box: string) => {
      const r = rules.find((x) => x.selectorText.startsWith('.' + box + ':has(.' + box + '__field:autofill)'));
      return r ? [r.selectorText.includes(':not(:focus-within)'), r.style.boxShadow.startsWith('inset ')] : null;
    };
    expect([mark('srp-input'), mark('srp-textarea'), mark('srp-select')]).toEqual([[true, true], [true, true], [true, true]]);
    // The mark drawn on a real box: 2px of border colour inside, the box's size unchanged.
    await render(<Input id="af" aria-label="Email" />);
    const box = field('af').parentElement as HTMLElement, before = box.getBoundingClientRect();
    box.style.boxShadow = rules.find((x) => x.selectorText.startsWith('.srp-input:has('))!.style.boxShadow;
    expect([getComputedStyle(box).boxShadow, box.getBoundingClientRect().height]).toEqual([`${getComputedStyle(box).borderTopColor} 0px 0px 0px 1px inset`, before.height]);
  });
  test('iOS: Input, Textarea, Select and PinInput fields get 16px text where Safari would zoom into a smaller one (the rule only applies there)', () => {
    const rules: string[] = [];
    const walk = (list: CSSRuleList) => { for (const r of Array.from(list)) {
      if (r instanceof CSSSupportsRule && r.conditionText.includes('-webkit-touch-callout')) rules.push(...Array.from(r.cssRules).map((x) => x.cssText));
      else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules);
    } };
    for (const sheet of Array.from(document.styleSheets)) { try { walk(sheet.cssRules); } catch { /* another origin */ } }
    for (const f of ['srp-input__field', 'srp-textarea__field', 'srp-select__field', 'srp-pin-input__field']) {
      expect(rules.find((r) => r.includes('.' + f))).toMatch(/font-size: var\(--text-base\)/);
    }
  });

  test('the focus ring shows at once (no transition in), so a field focused as a popup opens doesn\'t animate on its first frame; it still fades out on blur', () => withMotion(async () => {
    await render(<><Input id="ring" aria-label="Name" /><button id="away">Away</button></>);
    const f = document.getElementById('ring') as HTMLInputElement, b = document.getElementById('ring')!.closest('[data-component=input]') as HTMLElement;
    const shadows = () => b.getAnimations().filter((a) => (a as CSSTransition).transitionProperty === 'box-shadow').length;
    f.focus();
    expect([shadows(), css(b).boxShadow]).toEqual([0, expect.stringMatching(/0px 0px 0px 1px/)]);
    (document.getElementById('away') as HTMLElement).focus();
    expect(shadows()).toBe(1);
  }));
});

describe('Input and Textarea: constraint messages in the provider\'s words (216)', () => {
  const said = (id: string) => { const el = document.getElementById(id) as HTMLInputElement; el.reportValidity(); return el.validationMessage; };
  test('with idLabels, each failed constraint is said in Indonesian; typing clears it and the field is judged again', async () => {
    const screen = await render(<SerupaProvider locale="id-ID" labels={idLabels}>
      <Input id="v-req" aria-label="Nama" required />
      <Input id="v-mail" aria-label="Email" type="email" defaultValue="nope" />
      <Input id="v-min" aria-label="Umur" type="number" min={18} max={99} defaultValue="12" />
      <Input id="v-max" aria-label="Jumlah" type="number" max={5} defaultValue="9" />
      <Input id="v-pat" aria-label="Kode" pattern="[0-9]{4}" title="Empat angka." defaultValue="12a" />
      <Input id="v-len" aria-label="Sandi" minLength={8} />
      <Textarea id="v-ta" aria-label="Catatan" required />
    </SerupaProvider>);
    expect(['v-req', 'v-mail', 'v-min', 'v-max', 'v-pat', 'v-ta'].map(said)).toEqual([
      'Isi kolom ini.', 'Masukkan alamat email yang benar.', 'Nilai harus 18 atau lebih.', 'Nilai harus 5 atau kurang.', 'Ikuti format yang diminta. Empat angka.', 'Isi kolom ini.']);
    // tooShort is only flagged after people type
    await screen.getByLabelText('Sandi').fill('abc');
    expect(said('v-len')).toBe('Minimal 8 karakter (sekarang 3).');
    // Typing a good value takes the message off: the field is valid again.
    await screen.getByLabelText('Email').fill('a@b.co');
    expect([field('v-mail').validity.valid, field('v-mail').validationMessage]).toEqual([true, '']);
    await screen.getByLabelText('Nama').fill('Ani');
    expect(field('v-req').validity.valid).toBe(true);
  });

  test('a min, max or step in the message is written as the locale writes it: grouped, in its digits, and dates in its own form', async () => {
    await render(<>
      <SerupaProvider locale="de-DE" labels={deLabels}><Input id="v-de" aria-label="Betrag" type="number" min={1000} defaultValue="12" /></SerupaProvider>
      <SerupaProvider locale="fr-FR" labels={frLabels}><Input id="v-fr" aria-label="Date" type="date" min="2026-11-11" defaultValue="2026-01-02" /><Input id="v-fr-month" aria-label="Mois" type="month" max="2026-03" defaultValue="2026-05" /></SerupaProvider>
      <SerupaProvider locale="ar-EG" labels={arLabels}><Input id="v-ar" aria-label="المبلغ" type="number" max={1000} defaultValue="5000" /></SerupaProvider>
    </>);
    const day = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(2026, 10, 11));
    const month = new Intl.DateTimeFormat('fr-FR', { year: 'numeric', month: 'long' }).format(new Date(2026, 2, 1));
    expect([said('v-de'), said('v-fr'), said('v-fr-month'), said('v-ar')]).toEqual([
      deLabels.invalidValue({ reason: 'rangeUnderflow', type: 'number', length: 2, min: '1.000' }),
      'La valeur doit être ' + day + ' ou plus.',
      // Firefox has no month box (type falls back to text), so no max and no message there.
      (document.getElementById('v-fr-month') as HTMLInputElement).type === 'month' ? frLabels.invalidValue({ reason: 'rangeOverflow', type: 'month', length: 7, max: month }) : '',
      arLabels.invalidValue({ reason: 'rangeOverflow', type: 'number', length: 4, max: new Intl.NumberFormat('ar-EG').format(1000) }),
    ]);
    expect(said('v-ar')).not.toMatch(/1000/);
  });

  test('English keeps the browser\'s own message; a message the product set itself stays; a controlled value change clears ours', async () => {
    function Controlled() {
      const [v, setV] = React.useState('');
      return <><Input id="v-ctl" aria-label="Ctl" required value={v} onChange={(e) => setV(e.target.value)} /><button type="button" onClick={() => setV('ok')}>Fill</button></>;
    }
    const screen = await render(<>
      <Input id="v-en" aria-label="Name" required />
      <SerupaProvider labels={idLabels}>
        <Input id="v-own" aria-label="Own" required />
        <Controlled />
      </SerupaProvider>
    </>);
    const browser = said('v-en');
    expect(browser).not.toBe('');
    expect(browser).not.toBe('Isi kolom ini.');
    field('v-own').setCustomValidity('Pick a username.');
    expect(said('v-own')).toBe('Pick a username.');
    expect(said('v-ctl')).toBe('Isi kolom ini.');
    // A DOM click, not a pointer one: Firefox's reportValidity() leaves its message bubble open over the page, and the
    // nightly Firefox run never saw the field turn valid. The value in the poll says which half failed if it does again.
    (screen.getByRole('button', { name: 'Fill' }).element() as HTMLButtonElement).click();
    await expect.poll(() => [field('v-ctl').value, field('v-ctl').validity.valid]).toEqual(['ok', true]);
  });
});

describe('Input mask', () => {
  const caret = (id: string) => [field(id).selectionStart, field(id).selectionEnd];

  test('typing fills the pattern: digits only where it takes digits, its own text shown between them, nothing past its end; the number keyboard for digits only', async () => {
    const seen: string[] = [];
    await render(<Input id="card" aria-label="Card number" mask="9999 9999 9999 9999" onChange={(e) => seen.push(e.target.value)} />);
    await userEvent.click(field('card'));
    await userEvent.keyboard('4242x42424242424242429');
    expect([field('card').value, caret('card'), field('card').inputMode]).toEqual(['4242 4242 4242 4242', [19, 19], 'numeric']);
    expect(seen.slice(0, 6)).toEqual(['4', '42', '424', '4242', '4242', '4242 4']);
  });

  test('L8E3: digits typed on a full-width or Arabic-Indic keyboard go in as 0-9', async () => {
    await render(<Input id="c2" aria-label="Card number" mask="9999 9999 9999 9999" />);
    await userEvent.click(field('c2'));
    await userEvent.keyboard('٤٢٤٢４２４２');
    expect([field('c2').value, caret('c2')]).toEqual(['4242 4242', [9, 9]]);
  });

  test('an edit in the middle keeps the caret after the same character; Backspace and Delete next to the pattern\'s text remove the typed character beyond it', async () => {
    await render(<Input id="d" aria-label="Date" mask="99/99/9999" defaultValue="01022024" />);
    expect(field('d').value).toBe('01/02/2024');
    await userEvent.click(field('d'));
    field('d').setSelectionRange(1, 1);
    await userEvent.keyboard('9');   // 0 9 | 1 / 0 2 …: everything after moves along one slot
    expect([field('d').value, caret('d')]).toEqual(['09/10/2202', [2, 2]]);
    field('d').setSelectionRange(3, 3);   // just after the first "/"
    await userEvent.keyboard('{Backspace}');
    expect([field('d').value, caret('d')]).toEqual(['01/02/202', [1, 1]]);
    field('d').setSelectionRange(2, 2);   // just before the first "/"
    await userEvent.keyboard('{Delete}');
    expect([field('d').value, caret('d')]).toEqual(['01/22/02', [2, 2]]);
  });

  test('inside a shadow root, an edit in the middle keeps the caret after the same character too, not at the end (GR95)', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Input id="sd" aria-label="Date" mask="99/99/9999" defaultValue="01022024" />, { container: inner });
      const i = host.shadowRoot!.getElementById('sd') as HTMLInputElement;
      i.focus();
      i.setSelectionRange(1, 1);
      await userEvent.keyboard('9');
      expect([i.value, i.selectionStart]).toEqual(['09/10/2202', 2]);
    } finally { host.remove(); }
  });

  test('L8E31: an onKeyDown that prevents Backspace or Delete also stops the caret skip past the pattern\'s text, and the skip waits while an input method is composing', async () => {
    await render(<Input id="mk" aria-label="Date" mask="99/99/9999" defaultValue="01022024" onKeyDown={(e) => { if (e.key === 'Delete') e.preventDefault(); }} />);
    const i = field('mk');
    i.focus();
    i.setSelectionRange(2, 2);   // just before the first "/"
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true }));
    const prevented = caret('mk');
    i.setSelectionRange(3, 3);   // just after it
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', isComposing: true, bubbles: true, cancelable: true }));
    expect([prevented, caret('mk'), i.value]).toEqual([[2, 2], [3, 3], '01/02/2024']);
  });

  test('text set at once (a paste, autofill) is laid into the pattern; A makes letters capitals; plain text at the start stays; \\ makes a pattern character plain; value and defaultValue show masked', async () => {
    function Iban() {
      const [v, setV] = React.useState('');
      return <><Input id="iban" aria-label="IBAN" mask="AA99 **** **** ****" value={v} onChange={(e) => setV(e.target.value)} /><output id="held">{v}</output></>;
    }
    await render(<>
      <Iban />
      <Input id="phone" aria-label="Phone" mask="+62 999-9999-9999" defaultValue="81234567890" />
      <Input id="plain" aria-label="Code" mask={'\\9-999'} value="12" onChange={() => {}} />
    </>);
    await userEvent.fill(field('iban'), 'de89 3704-0044.0532');   // all at once, as a paste or autofill comes
    expect([field('iban').value, document.getElementById('held')!.textContent, field('iban').inputMode]).toEqual(['DE89 3704 0044 0532', 'DE89 3704 0044 0532', '']);
    expect([field('phone').value, field('plain').value]).toEqual(['+62 812-3456-7890', '9-12']);
    await userEvent.click(field('phone'));
    field('phone').setSelectionRange(17, 17);
    await userEvent.keyboard('{Backspace}');
    expect(field('phone').value).toBe('+62 812-3456-789');
  });

  test('L8E7: a number autofilled or pasted with the mask\'s own prefix written differently ("+6281…", "+62-812…") isn\'t read as typed digits', async () => {
    await render(<Input id="p2" aria-label="Phone" mask="+62 999-9999-9999" />);
    const seen: string[] = [];
    for (const v of ['+6281234567890', '+62-812-3456-7890', '+62  812 3456 7890', '81234567890']) { await userEvent.fill(field('p2'), v); seen.push(field('p2').value); }
    expect(seen).toEqual(Array(4).fill('+62 812-3456-7890'));
  });

  test('plain digits inside the mask and an emoji at its start aren\'t read as typed: "12-0-34" stays, "🚀62 123" keeps 123', async () => {
    const seen: string[] = [];
    await render(<><Input id="m0" aria-label="Code" mask="99-0-99" onChange={(e) => seen.push(e.target.value)} /><Input id="mr" aria-label="Rocket" mask="🚀62 999" /></>);
    await userEvent.fill(field('m0'), '12-0-34');
    await userEvent.fill(field('mr'), '🚀62 123');
    expect([field('m0').value, field('mr').value]).toEqual(['12-0-34', '🚀62 123']);
    field('m0').focus();
    field('m0').setSelectionRange(7, 7);
    await userEvent.keyboard('{Backspace}');
    expect(field('m0').value).toBe('12-0-3');
  });
});

describe('Input actions (RU15)', () => {
  const actions = (id: string) => [...box(id).querySelectorAll('button')];

  test('actions sit at the end of the box, after the field and its right icon, as buttons that never send a form', async () => {
    let sent = 0;
    await render(<form onSubmit={(e) => { e.preventDefault(); sent++; }}><Input id="cp" aria-label="Coupon code" endIcon={<b>i</b>} actions={<InputAction label="Apply" />} /></form>);
    const b = actions('cp')[0]!;
    expect([box('cp').lastElementChild!.className, b.previousElementSibling, b.type, b.textContent]).toEqual(['srp-input__actions', null, 'button', 'Apply']);
    await userEvent.click(b);
    expect(sent).toBe(0);
  });

  test('an icon action is named by its label; a text action by its words', async () => {
    await render(<>
      <Input id="ln" aria-label="Invite link" readOnly defaultValue="https://serupa.app/join/7f3k2" actions={<InputAction icon={<b>c</b>} label="Copy invite link" />} />
      <Input id="cc" aria-label="Coupon code" actions={<InputAction label="Apply" />} />
    </>);
    await expect.element(page.getByRole('button', { name: 'Copy invite link' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Apply' })).toBeVisible();
    expect([actions('ln')[0]!.querySelector('[aria-hidden]')!.textContent, actions('ln')[0]!.dataset.component]).toEqual(['c', 'input-action']);
  });

  test('Tab goes from the field to each action in turn, and Enter or Space on one presses it', async () => {
    const pressed: string[] = [];
    await render(<Input id="tb" aria-label="Filter" actions={<><InputAction icon={<b>x</b>} label="Clear filter" onClick={() => pressed.push('clear')} /><InputAction label="Apply" onClick={() => pressed.push('apply')} /></>} />);
    field('tb').focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(actions('tb')[0]);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(actions('tb')[1]);
    await userEvent.keyboard(' ');
    expect(pressed).toEqual(['clear', 'apply']);
  });

  test('a press on an action presses it, not the field: focus stays out of the field', async () => {
    let n = 0;
    await render(<Input id="pr" aria-label="Coupon code" actions={<InputAction label="Apply" onClick={() => n++} />} />);
    await userEvent.click(actions('pr')[0]!);
    expect([n, document.activeElement === field('pr')]).toEqual([1, false]);
  });

  test('a disabled Input disables its actions; an action can still be disabled on its own, and then looks it', async () => {
    await render(<>
      <Input id="ds" aria-label="Off" disabled actions={<InputAction label="Apply" />} />
      <Input id="on" aria-label="On" actions={<><InputAction label="Apply" disabled /><InputAction label="Keep" /></>} />
    </>);
    expect([actions('ds')[0]!.disabled, actions('on')[0]!.disabled, actions('on')[1]!.disabled]).toEqual([true, true, false]);
    // Disabled alone, it dims as Button does; in a disabled field the box is dimmed already, so it isn't twice (GR282).
    expect([disabledLook(actions('on')[0]!), disabledLook(actions('on')[1]!) === 'neutral', disabledLook(actions('ds')[0]!) === 'neutral', disabledLook(box('ds'))]).toEqual(['neutral', false, true, 'neutral']);
  });

  test('an icon action is its icon with 4px round it (22, 24, 28px), as the field buttons of SearchInput and the pickers are; a text action is the field\'s height less its border and a 2px inset; each at least 24px to press', async () => {
    await render(<>
      {(['sm', 'md', 'lg'] as const).map((s) => <Input key={s} id={'h-' + s} size={s} aria-label={s} actions={<><InputAction label="Apply" /><InputAction icon={icons.Close} label="Clear" /></>} />)}
    </>);
    const h = (s: string, i: number) => Math.round(actions('h-' + s)[i]!.getBoundingClientRect().height);
    expect([h('sm', 1), h('md', 1), h('lg', 1)]).toEqual([22, 24, 28]);
    expect([h('sm', 0), h('md', 0), h('lg', 0)]).toEqual([18, 26, 38]);
    const sm = actions('h-sm')[1]!, hit = getComputedStyle(sm, '::after');
    expect([sm.getBoundingClientRect().width, parseFloat(hit.top)]).toEqual([22, -1]);
    expect(Math.round(box('h-md').getBoundingClientRect().right - actions('h-md')[1]!.getBoundingClientRect().right)).toBe(3);
  });

  test('contrast in every theme: a text action 4.5:1 on the field and its hover, an icon action 3:1, its ring 3:1', () => {
    expect(lowContrast([
      ['text action', 'var(--fg-accent)', 'var(--fill-quaternary)', 4.5],
      ['text action on hover', 'var(--fg-accent)', 'var(--accent-subtle)', 4.5],
      ['icon action', 'var(--fg-tertiary)', 'var(--fill-quaternary)', 3],
      ['icon action on hover', 'var(--fg)', 'var(--fill-secondary)', 3],
      ['focus ring', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--fill-quaternary)', 3],
    ])).toEqual([]);
  });
});

describe('Input held state', () => {
  test('held down: an icon action fills one step past its hover (--input-action-bg-pressed), with or without a pointer that hovers', async () => {
    await render(<Input aria-label="Invite link" readOnly defaultValue="https://serupa.app/join/7f3k2" actions={<InputAction icon="content_copy" label="Copy invite link" />} />);
    const b = page.getByRole('button', { name: 'Copy invite link' }).element() as HTMLElement;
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

  test('mask optional ? slots accept 19-digit cards and variable-length IBANs without emitting ?', async () => {
    await render(<div>
      <Input id="card19" aria-label="Card" mask="9999 9999 9999 9999 ?999" defaultValue="4111111111111111999" />
      <Input id="iban27" aria-label="IBAN" mask="AA99 **** **** **** ?**** **** **** **** **" defaultValue="fr7630006000011234567890189" />
    </div>);
    expect((document.getElementById('card19') as HTMLInputElement).value).toBe('4111 1111 1111 1111 999');
    expect((document.getElementById('iban27') as HTMLInputElement).value).toBe('FR76 3000 6000 0112 3456 7890 189');
  });
});

describe('Input (audit, 19 December)', () => {
  test('disabled Input disables its InputAction even when disabled={false} is passed on the action', async () => {
    await render(
      <Input aria-label="Code" disabled actions={<InputAction label="Apply" disabled={false} onClick={() => {}} />} />
    );
    const btn = page.getByRole('button', { name: 'Apply' }).element() as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });
});
