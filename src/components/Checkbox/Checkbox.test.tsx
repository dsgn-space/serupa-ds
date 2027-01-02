import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, css, lowContrast, press, settle, withMotion, disabledLook } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { Checkbox, CheckboxGroup } from './Checkbox';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';

const input = (id: string) => document.getElementById(id) as HTMLInputElement;
const label = (id: string) => input(id).closest('[data-component="checkbox"]') as HTMLElement;

describe('Checkbox', () => {
  test('a native checkbox in a <label class="srp-checkbox">: md is a 16px box with a 1px field border, 4px corners and text-sm', async () => {
    await render(<Checkbox id="md">Newsletter</Checkbox>);
    const i = input('md'), s = css(i);
    expect(i.type).toBe('checkbox');
    expect(label('md').tagName).toBe('LABEL');
    expect(label('md').dataset.component).toBe('checkbox');
    expect(label('md').className).toMatch(/srp-checkbox srp-checkbox--size-md/);
    expect([s.appearance, s.width, s.height, s.borderTopWidth, s.borderTopLeftRadius]).toEqual(['none', '16px', '16px', '1px', '4px']);
    expect(s.borderTopColor).toBe(color('var(--border)'));
    expect(css(label('md')).fontSize).toBe('14px');
  });

  test('sizes: sm is a 14px box with text-xs, lg 20px with text-base, each centered on the first line; an unknown size falls back to md', async () => {
    await render(<>
      <Checkbox id="sm" size="sm">Small</Checkbox>
      <Checkbox id="lg" size="lg">Large</Checkbox>
      {/* @ts-expect-error: an unknown size, as plain JavaScript could pass */}
      <Checkbox id="bad" size="xl">Bad</Checkbox>
    </>);
    const mid = (id: string) => {
      const box = input(id).getBoundingClientRect(), text = label(id).querySelector(':scope > span + span > span:first-child')!.getBoundingClientRect();
      const line = Math.min(text.height, parseFloat(css(label(id)).lineHeight));
      return Math.abs(box.top + box.height / 2 - (text.top + line / 2));
    };
    expect([css(input('sm')).width, css(label('sm')).fontSize]).toEqual(['14px', '12px']);
    expect([css(input('lg')).width, css(label('lg')).fontSize]).toEqual(['20px', '16px']);
    expect(mid('sm')).toBeLessThan(1);
    expect(mid('lg')).toBeLessThan(1);
    expect(label('bad').dataset.size).toBe('md');
  });

  test('ref, name, value and attributes go to the <input>; className to the label; type can\'t be changed', async () => {
    const ref = React.createRef<HTMLInputElement>();
    // @ts-expect-error: type isn't a Checkbox prop, but plain JavaScript could pass it
    await render(<Checkbox id="a" ref={ref} name="news" value="yes" className="extra" data-x="y" type="radio">Newsletter</Checkbox>);
    expect(ref.current).toBe(input('a'));
    expect([input('a').type, input('a').name, input('a').value, input('a').dataset.x]).toEqual(['checkbox', 'news', 'yes', 'y']);
    expect(label('a').classList.contains('extra')).toBe(true);
  });

  test('its accessible name is the label alone (not the hidden check or the description), or aria-label without one', async () => {
    await render(<>
      <Checkbox>Newsletter</Checkbox>
      <Checkbox description="Get an email when someone mentions you.">Mentions</Checkbox>
      <Checkbox aria-label="Select row" />
    </>);
    await expect.element(page.getByRole('checkbox', { name: 'Newsletter', exact: true })).toBeInTheDocument();
    await expect.element(page.getByRole('checkbox', { name: 'Mentions', exact: true })).toBeInTheDocument();
    await expect.element(page.getByRole('checkbox', { name: 'Select row', exact: true })).toBeInTheDocument();
  });

  test('a click on the label and Space both toggle a controlled checkbox; checked is the primary fill with the check in on-primary', async () => {
    const changes: boolean[] = [];
    function App() {
      const [on, setOn] = React.useState(false);
      return <Checkbox id="c" checked={on} onChange={(e) => { changes.push(e.target.checked); setOn(e.target.checked); }}>Newsletter</Checkbox>;
    }
    await render(<App />);
    const icon = input('c').nextElementSibling as HTMLElement;
    expect(css(icon).visibility).toBe('hidden');
    await page.getByText('Newsletter').click();
    await page.getByText('Newsletter').unhover();
    await settle(250);
    expect(input('c').checked).toBe(true);
    expect(changes).toEqual([true]);
    expect(css(input('c')).backgroundColor).toBe(color('var(--accent)'));
    expect(css(input('c')).borderTopColor).toBe(color('var(--accent)'));   // the border is the fill's edge: transparent over it, but in Yellow Light
    expect(css(icon).visibility).toBe('visible');
    expect(css(icon).color).toBe(color('var(--fg-on-accent)'));
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    input('c').focus();
    await userEvent.keyboard('[Space]');
    // Firefox and WebKit can report back before React has re-rendered the controlled checkbox
    await expect.poll(() => input('c').checked).toBe(false);
  });

  test('onCheckedChange gets the new state and the event after onChange, in a group too; not when read-only', async () => {
    const calls: string[] = [];
    await render(<div>
      <Checkbox id="occ" onChange={() => calls.push('change')} onCheckedChange={(v, { event: e }) => calls.push(v + ' ' + e.type)}>Alone</Checkbox>
      <Checkbox id="ocr" readOnly onCheckedChange={(v) => calls.push('ro ' + v)}>Locked</Checkbox>
    </div>);
    await userEvent.click(input('occ'));
    await userEvent.click(input('occ'));
    await userEvent.click(input('ocr'));
    expect(calls).toEqual(['change', 'true change', 'change', 'false change']);
  });

  test('onCheckedChange on a box in a CheckboxGroup runs with the group\'s onValueChange', async () => {
    const calls: string[] = [];
    await render(<CheckboxGroup aria-label="Days" onValueChange={(v) => calls.push('group ' + v.join('+'))}>
      <Checkbox id="ocg" value="mon" onCheckedChange={(v) => calls.push('box ' + v)}>Monday</Checkbox>
    </CheckboxGroup>);
    await userEvent.click(input('ocg'));
    expect(calls).toEqual(['group mon', 'box true']);
  });

  test('indeterminate: a dash on the primary fill (the native mixed state); it follows the prop after a click', async () => {
    function App() {
      const [mixed, setMixed] = React.useState(true);
      return <Checkbox id="m" indeterminate={mixed} onChange={() => setMixed(false)}>Select all</Checkbox>;
    }
    await render(<App />);
    const icon = () => input('m').nextElementSibling as HTMLElement;
    expect(input('m').indeterminate).toBe(true);
    expect((icon().querySelector<HTMLElement>('[data-icon]'))?.dataset.icon).toBe('remove');
    expect(css(icon()).visibility).toBe('visible');
    expect(css(input('m')).backgroundColor).toBe(color('var(--accent)'));
    await page.getByText('Select all').click();
    expect(input('m').indeterminate).toBe(false);
    expect(input('m').checked).toBe(true);
    expect((icon().querySelector<HTMLElement>('[data-icon]'))?.dataset.icon).toBe('check');
  });

  test('description: a muted second line under the label, added after the checkbox\'s own aria-describedby', async () => {
    await render(<>
      <Checkbox id="d" description="Get an email when someone mentions you." aria-describedby="outside" defaultChecked>Mentions</Checkbox>
      <span id="outside">Outside</span>
    </>);
    const d = label('d').querySelector(':scope > span + span > span:last-child') as HTMLElement;
    expect(input('d').getAttribute('aria-describedby')).toBe('outside ' + d.id);
    expect(d.textContent).toBe('Get an email when someone mentions you.');
    expect(css(d).color).toBe(color('var(--fg-secondary)'));
    expect(d.getBoundingClientRect().top).toBeGreaterThanOrEqual(label('d').querySelector(':scope > span + span > span:first-child')!.getBoundingClientRect().bottom - 1);
  });

  test('without a label it is just the 16px box', async () => {
    await render(<Checkbox id="b" aria-label="Select row" />);
    expect(label('b').className).toMatch(/srp-checkbox--bare/);
    expect(label('b').getBoundingClientRect().height).toBe(16);
    expect(label('b').querySelector(':scope > span + span')).toBeNull();
  });

  test('hover darkens an unchecked box\'s edge to border-strong and lays no gray fill over it', async () => {
    await render(<Checkbox id="h">Hover me</Checkbox>);
    await page.getByText('Hover me').hover();
    await expect.poll(() => css(input('h')).borderTopColor).toBe(color('var(--border-strong)'));
    expect(css(input('h')).backgroundColor).toBe(color('var(--fill-quaternary)'));
  });

  test('keyboard focus: a 2px focus-ring outline 2px out, like Button; the gap is transparent, with no box-shadow ring', async () => {
    await render(<><button type="button">Before</button><Checkbox id="f">Focus me</Checkbox></>);
    await page.getByRole('button', { name: 'Before' }).click();
    await userEvent.tab();
    await expect.poll(() => { const s = css(input('f')); return `${s.outlineStyle} ${s.outlineColor} ${s.outlineWidth} ${s.outlineOffset} ${s.boxShadow}`; }).toBe(`solid ${color('var(--srp-focus-ring, var(--fg-accent))')} 2px 2px none`);
  });

  test('invalid: aria-invalid and a danger border', async () => {
    await render(<Checkbox id="i" invalid>Terms</Checkbox>);
    expect(input('i').getAttribute('aria-invalid')).toBe('true');
    expect(css(input('i')).borderTopColor).toBe(color('var(--danger)'));
    expect(label('i').className).toMatch(/srp-checkbox--invalid/);
  });

  test('disabled: native disabled in the neutral disabled colors with a not-allowed cursor; clicks do nothing', async () => {
    const onChange = vi.fn();
    await render(<Checkbox id="x" disabled onChange={onChange}>Disabled</Checkbox>);
    const s = css(label('x'));
    expect([disabledLook(label('x')), s.cursor]).toEqual(['neutral', 'not-allowed']);
    expect(css(input('x')).backgroundColor).toBe(color('var(--fill-secondary)'));
    // In dark the unticked box is a faint white lift over whatever it sits on, never a dark hole.
    for (const th of ['blue-dark', 'violet-dark']) {
      document.documentElement.setAttribute('data-theme', th);
      expect([th, css(input('x')).backgroundColor]).toEqual([th, color('var(--fill-secondary)')]);
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect(label('x').className).toMatch(/srp-checkbox--disabled/);
    label('x').click();
    expect(input('x').checked).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('readOnly: focusable with aria-readonly; a click on the box or label and Space leave it as it was (checked or not), onClick still runs, and a checked box is submitted', async () => {
    const onChange = vi.fn(), onClick = vi.fn();
    await render(<form id="ro-form"><Checkbox id="ro" name="a" readOnly defaultChecked onChange={onChange} onClick={onClick}>Agreed</Checkbox><Checkbox id="ro2" readOnly>Not yet</Checkbox></form>);
    expect([input('ro').getAttribute('aria-readonly'), label('ro').className.includes('srp-checkbox--readonly'), css(label('ro')).cursor]).toEqual(['true', true, 'default']);
    await userEvent.click(label('ro'));
    await userEvent.click(input('ro2'));
    input('ro').focus();
    await userEvent.keyboard(' ');
    expect([input('ro').checked, input('ro2').checked, document.activeElement === input('ro'), onChange.mock.calls.length, onClick.mock.calls.length]).toEqual([true, false, true, 0, 2]);
    expect(new FormData(document.getElementById('ro-form') as HTMLFormElement).get('a')).toBe('on');
  });

  test('readOnly and controlled (checked without onChange): no React warning, and it stays checked', async () => {
    const warned: unknown[] = [], warn = console.error;
    console.error = (...a: unknown[]) => { warned.push(a[0]); };
    try { await render(<Checkbox id="roc" checked readOnly>Locked</Checkbox>); } finally { console.error = warn; }
    await userEvent.click(label('roc'));
    expect([input('roc').checked, warned]).toEqual([true, []]);
  });

  test('in a Field: described and invalid with the error; in a disabled Field group every checkbox is disabled and drawn in disabled-text', async () => {
    await render(<>
      <Field label="Agreement" error="Accept the terms to go on."><Checkbox id="fld">I accept the terms</Checkbox></Field>
      <Field label="Notify me" group disabled><Checkbox id="g1">Email</Checkbox><Checkbox id="g2">SMS</Checkbox></Field>
    </>);
    expect([...(input('fld').labels || [])].map((l) => l.textContent).join('|')).toMatch(/I accept the terms/);
    expect(input('fld').getAttribute('aria-invalid')).toBe('true');
    expect(label('fld').className).toMatch(/srp-checkbox--invalid/);
    expect(input('fld').getAttribute('aria-describedby')).toBeTruthy();
    expect(disabledLook(label('g1'))).toBe('neutral');
    expect(input('g2').matches(':disabled')).toBe(true);
  });

  test('contrast in every theme: label and description 4.5:1; checked fill, focus ring and invalid border 3:1, the soft border 1.3:1; the check 4.5:1 on its fill', () => {
    expect(lowContrast([
      ['label', 'var(--fg)', 'var(--bg-raised)', 4.5],
      ['description', 'var(--fg-secondary)', 'var(--bg-raised)', 4.5],
      ['border, soft by design: under 3:1 on purpose, held to 1.3:1 (README, Accessibility)', 'var(--border)', 'var(--fill-quaternary)', 1.3],
      ['border on page, soft by design: under 3:1 on purpose, held to 1.3:1', 'var(--border)', 'var(--bg-raised)', 1.3],
      ['checked fill', 'var(--accent)', 'var(--bg-raised)', 3],
      ['check on fill', 'var(--fg-on-accent)', 'var(--accent)', 4.5],
      ['check on hover fill', 'var(--fg-on-accent)', 'color-mix(in srgb, var(--accent) 88%, transparent)', 3],
      ['focus ring', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3],
      ['invalid border', 'var(--danger)', 'var(--bg-raised)', 3],
    ]).filter((x) => !x.startsWith('yellow-light checked fill'))).toEqual([]);   // the token plan keeps Yellow Light's yellow 500 fill (1.9:1)
  });
});

describe('CheckboxGroup', () => {
  test('a box turned disabled and back keeps its place: the values still come out in the boxes\' order', async () => {
    const got: (string | number)[][] = [];
    const Days = ({ off }: { off: boolean }) => <CheckboxGroup aria-label="Days" onValueChange={(v) => got.push(v)}>
      <Checkbox value="mon">Mon</Checkbox><Checkbox value="tue" disabled={off}>Tue</Checkbox><Checkbox value="wed">Wed</Checkbox>
    </CheckboxGroup>;
    const s = await render(<Days off={false} />);
    await s.rerender(<Days off />);
    await s.rerender(<Days off={false} />);
    await userEvent.click(page.getByRole('checkbox', { name: 'Wed' }));
    await userEvent.click(page.getByRole('checkbox', { name: 'Tue' }));
    await userEvent.click(page.getByRole('checkbox', { name: 'Mon' }));
    expect(got.at(-1)).toEqual(['mon', 'tue', 'wed']);
  });

  const box = (v: string) => document.querySelector<HTMLInputElement>(`#grp input[value="${v}"]`)!;
  const all = () => document.querySelector<HTMLInputElement>('#grp [data-component=checkbox]:first-child input')!;

  test('a named group: one name for every box, values in the boxes\' order, numbers stay numbers, and size, invalid and disabled reach the boxes', async () => {
    const seen: unknown[] = [];
    function App() {
      const [v, set] = React.useState<number[]>([]);
      return <CheckboxGroup id="grp" aria-label="Days" value={v} onValueChange={(n) => { seen.push(n); set(n); }} size="sm" invalid>
        <Checkbox value={1}>Mon</Checkbox><Checkbox value={2}>Tue</Checkbox><Checkbox value={3} disabled>Wed</Checkbox>
      </CheckboxGroup>;
    }
    await render(<App />);
    const g = document.getElementById('grp')!;
    // role="group" supports neither aria-invalid nor aria-required, so invalid is on each box (TF1a).
    expect([g.getAttribute('role'), g.getAttribute('aria-invalid'), g.dataset.component]).toEqual(['group', null, 'checkbox-group']);
    expect([...g.querySelectorAll('input')].map((i) => i.getAttribute('aria-invalid'))).toEqual(['true', 'true', 'true']);
    const names = [...g.querySelectorAll('input')].map((i) => i.name);
    expect(new Set(names).size).toBe(1);
    expect(names[0]).not.toBe('');
    expect([...g.querySelectorAll('[data-component=checkbox]')].map((l) => [l.getAttribute('data-size'), l.classList.contains('srp-checkbox--invalid')])).toEqual([['sm', true], ['sm', true], ['sm', true]]);
    await userEvent.click(box('2'));
    await userEvent.click(box('1'));
    await userEvent.click(box('2'));
    expect(seen).toEqual([[2], [1, 2], [1]]);
    expect([box('1').checked, box('2').checked, box('3').disabled]).toEqual([true, false, true]);
  });

  test('selectAll: unchecked with none, indeterminate (announced as mixed) with some, checked with all; a click checks every enabled box, then clears them, and leaves a disabled box as it is', async () => {
    const seen: string[][] = [];
    await render(<CheckboxGroup id="grp" aria-label="Toppings" defaultValue={['olives']} onValueChange={(v) => { seen.push(v); }}>
      <Checkbox selectAll>All toppings</Checkbox>
      <Checkbox value="cheese">Cheese</Checkbox><Checkbox value="ham">Ham</Checkbox><Checkbox value="olives" disabled>Olives</Checkbox>
    </CheckboxGroup>);
    expect([all().checked, all().indeterminate, all().name]).toEqual([false, false, '']);
    await userEvent.click(box('cheese'));
    expect([all().checked, all().indeterminate]).toEqual([false, true]);
    await userEvent.click(all());
    expect([all().checked, all().indeterminate, box('cheese').checked, box('ham').checked, box('olives').checked]).toEqual([true, false, true, true, true]);
    await userEvent.click(all());
    expect([all().checked, box('cheese').checked, box('ham').checked, box('olives').checked]).toEqual([false, false, false, true]);
    expect(seen).toEqual([['cheese', 'olives'], ['cheese', 'ham', 'olives'], ['olives']]);
  });

  test('required means at least one: every box is required (and the form won\'t submit) until one is checked; then none is', async () => {
    await render(<form id="rq"><CheckboxGroup id="grp" aria-label="Contact" name="via" required>
      <Checkbox value="mail">Email</Checkbox><Checkbox value="sms">SMS</Checkbox>
    </CheckboxGroup></form>);
    const form = document.getElementById('rq') as HTMLFormElement;
    expect([document.getElementById('grp')!.getAttribute('aria-required'), box('mail').required, box('sms').required, form.checkValidity()]).toEqual([null, true, true, false]);
    await userEvent.click(box('sms'));
    expect([box('mail').required, box('sms').required, form.checkValidity()]).toEqual([false, false, true]);
  });

  test('required: the browser says "Choose at least one option." (the group\'s message, in the provider\'s words), not its one-box message, until a box is checked; a box\'s own message is left alone (EW1)', async () => {
    const bx = (v: string) => document.querySelector<HTMLInputElement>(`input[value="${v}"]`)!;
    await render(<><form id="rqm"><CheckboxGroup aria-label="Contact" name="via" required>
      <Checkbox value="mail">Email</Checkbox><Checkbox value="sms">SMS</Checkbox>
    </CheckboxGroup></form><SerupaProvider locale="id-ID" labels={idLabels}><CheckboxGroup aria-label="Kontak" required><Checkbox value="wa">WhatsApp</Checkbox></CheckboxGroup></SerupaProvider>
    <CheckboxGroup aria-label="Own"><Checkbox value="own">Own</Checkbox></CheckboxGroup></>);
    bx('own').setCustomValidity('Mine');
    expect([bx('mail').validationMessage, bx('sms').validationMessage, bx('wa').validationMessage]).toEqual(['Choose at least one option.', 'Choose at least one option.', 'Centang setidaknya satu pilihan.']);
    await userEvent.click(bx('mail'));
    expect([bx('mail').validationMessage, bx('sms').validationMessage, (document.getElementById('rqm') as HTMLFormElement).checkValidity(), bx('own').validationMessage]).toEqual(['', '', true, 'Mine']);
    await userEvent.click(bx('mail'));   // none again
    expect(bx('sms').validationMessage).toBe('Choose at least one option.');
  });

  test('a form gets every checked value under the name, and a reset brings back defaultValue', async () => {
    await render(<form id="fr"><CheckboxGroup id="grp" aria-label="Tags" name="tags" defaultValue={['a']}>
      <Checkbox value="a">A</Checkbox><Checkbox value="b">B</Checkbox><Checkbox value="c">C</Checkbox>
    </CheckboxGroup></form>);
    const form = document.getElementById('fr') as HTMLFormElement;
    await userEvent.click(box('c'));
    expect(new FormData(form).getAll('tags')).toEqual(['a', 'c']);
    form.reset();
    await expect.poll(() => new FormData(form).getAll('tags')).toEqual(['a']);
    expect(box('c').checked).toBe(false);
  });

  test('a reset of a form the group sits outside of, named by the boxes\' form attribute, brings back defaultValue and select-all follows (L8E54)', async () => {
    await render(<><form id="fro" /><CheckboxGroup id="grp" aria-label="Tags" name="tags" defaultValue={['a']}>
      <Checkbox selectAll>All</Checkbox><Checkbox value="a" form="fro">A</Checkbox><Checkbox value="b" form="fro">B</Checkbox>
    </CheckboxGroup></>);
    const form = document.getElementById('fro') as HTMLFormElement;
    await userEvent.click(box('b'));
    expect([new FormData(form).getAll('tags'), all().checked]).toEqual([['a', 'b'], true]);
    form.reset();
    await expect.poll(() => new FormData(form).getAll('tags')).toEqual(['a']);
    // Select-all shows the reset choice (some, not all), as it does for a group inside its form.
    await expect.poll(() => [all().checked, all().indeterminate]).toEqual([false, true]);
  });

  test('disabled: every box and select-all are disabled, and the group says aria-disabled', async () => {
    await render(<CheckboxGroup id="grp" aria-label="Off" disabled defaultValue={['x']}><Checkbox selectAll>All</Checkbox><Checkbox value="x">X</Checkbox><Checkbox value="y">Y</Checkbox></CheckboxGroup>);
    expect([document.getElementById('grp')!.getAttribute('aria-disabled'), all().disabled, box('x').disabled, box('y').disabled]).toEqual(['true', true, true, true]);
  });

  test('in a Field group: the legend names the group, and the boxes keep their own labels', async () => {
    await render(<Field label="Notify me about" group><CheckboxGroup id="grp"><Checkbox value="a">Replies</Checkbox><Checkbox value="b">Mentions</Checkbox></CheckboxGroup></Field>);
    await expect.element(page.getByRole('group', { name: 'Notify me about' })).toBeInTheDocument();
    await expect.element(page.getByRole('checkbox', { name: 'Replies' })).toBeInTheDocument();
    await expect.element(page.getByRole('checkbox', { name: 'Mentions' })).toBeInTheDocument();
  });

  test('pressed: while the row is held the box takes its held colors, (unchecked: its own fill, no gray, and a border-strong edge; checked: the fill at 76%), and stays full size; an invalid box keeps its danger edge; not when disabled (ED1)', async () => {
    await render(<><Checkbox id="pc">Press me</Checkbox><Checkbox id="pk" defaultChecked>On</Checkbox><Checkbox id="pi" invalid>Wrong</Checkbox><Checkbox id="pd" disabled>Off</Checkbox></>);
    const el = (id: string) => document.getElementById(id) as HTMLElement;
    const box = (id: string) => el(id).parentElement as HTMLElement;   // the control around the input
    const look = (id: string) => [css(el(id)).backgroundColor, css(el(id)).borderTopColor, css(box(id)).scale.replace('none', '1')];
    const rest = look('pd');
    expect(await press(el('pc').closest('label')!, () => look('pc'))).toEqual([color('var(--fill-quaternary)'), color('var(--border-strong)'), '1']);
    expect(await press(el('pk').closest('label')!, () => look('pk'))).toEqual([color('color-mix(in srgb, var(--accent) 76%, var(--black))'), color('var(--accent)'), '1']);
    expect((await press(el('pi').closest('label')!, () => look('pi')))[1]).toBe(color('var(--danger)'));
    expect(await press(el('pd').closest('label')!, () => look('pd'))).toEqual(rest);
  });
  test('the box has no transition, under the pointer too: a tick is instant, and select all on 1,000 rows starts none (GR168)', async () => {
    await withMotion(async () => {
      await render(<><Checkbox id="far">Far</Checkbox><Checkbox id="near">Near</Checkbox></>);
      const still = (id: string) => css(document.getElementById(id)).transitionDuration.split(', ').every((d) => d === '0s');
      await userEvent.hover(document.getElementById('near')!.closest('label')!);
      expect([still('near'), still('far')]).toEqual([true, true]);
    });
  });
  test('server markup: an indeterminate box, and a select-all box with some checked, show the dash on the fill before the script runs; once it runs, the native state takes over (GI3)', async () => {
    const tree = <><Checkbox id="ssr-m" indeterminate>Some</Checkbox>
      <CheckboxGroup aria-label="Toppings" defaultValue={['ham']}><Checkbox id="ssr-all" selectAll>All</Checkbox><Checkbox value="ham">Ham</Checkbox><Checkbox value="cheese">Cheese</Checkbox></CheckboxGroup></>;
    const host = document.createElement('div');
    host.innerHTML = renderToString(tree);
    document.body.append(host);
    try {
      const shown = (id: string) => [input(id).indeterminate, input(id).hasAttribute('data-indeterminate'), css(input(id)).backgroundColor, css(input(id).nextElementSibling).visibility];
      expect([shown('ssr-m'), shown('ssr-all')]).toEqual([[false, true, color('var(--accent)'), 'visible'], [false, true, color('var(--accent)'), 'visible']]);
    } finally { host.remove(); }
    await render(tree);
    expect([input('ssr-m').indeterminate, input('ssr-m').hasAttribute('data-indeterminate'), input('ssr-all').indeterminate]).toEqual([true, false, true]);
  });
  test('labelPlacement="start": the box at the end of each card, all in a line, right to left too; one can set its own, and a press on the text still picks it', async () => {
    const screen = await render(<div style={{ width: 320 }}><CheckboxGroup aria-label="Plan" variant="card" labelPlacement="start" defaultValue={['a']}>
      <Checkbox value="a" description="Up to three projects">Free</Checkbox>
      <Checkbox value="b">Pro, with unlimited projects</Checkbox>
      <Checkbox value="c" labelPlacement="end">Team</Checkbox>
    </CheckboxGroup></div>);
    const side = (name: RegExp) => { const i = screen.getByRole('checkbox', { name }).element(), at = i.getBoundingClientRect(), row = i.closest('label')!.getBoundingClientRect(); return [at.left - row.left, row.right - at.right].map(Math.round); };
    expect([side(/Free/)[1], side(/Pro/)[1], side(/Team/)[0]]).toEqual([17, 17, 17]);   // the card's 16px padding and 1px edge
    document.documentElement.dir = 'rtl';
    try { expect([side(/Free/)[0], side(/Pro/)[0], side(/Team/)[1]]).toEqual([17, 17, 17]); } finally { document.documentElement.removeAttribute('dir'); }
    await userEvent.click(screen.getByText('Pro, with unlimited projects'));
    await expect.element(screen.getByRole('checkbox', { name: /Pro/ })).toBeChecked();
  });

  test('icon: in a column of its own, so the label and description share one edge, on either side of the box; it stays out of the name', async () => {
    const screen = await render(<div style={{ width: 320 }}><CheckboxGroup aria-label="Type" variant="card">
      <Checkbox value="a" icon={<svg width="16" height="16" />} description="One person runs it">Sole trader</Checkbox>
      <Checkbox value="b" disabled labelPlacement="start" icon={<svg width="16" height="16" />} description="Two or more people">Partnership</Checkbox>
    </CheckboxGroup></div>);
    const left = (text: string) => screen.getByText(text).element().getBoundingClientRect().left;
    const icons = [...document.querySelectorAll('label > span > svg')].map((e) => e.getBoundingClientRect());
    expect(left('Sole trader')).toBe(left('One person runs it'));
    // Quieter than the label, and as faint as the rest of the card once it's disabled.
    expect([...document.querySelectorAll('label > span > svg')].map((e) => getComputedStyle(e).color)).toEqual([color('var(--fg-secondary)'), color('var(--fg-tertiary)')]);
    expect(left('Partnership')).toBe(left('Two or more people'));
    expect(left('Sole trader')).toBeGreaterThan(icons[0]!.right);
    expect(left('Partnership')).toBeGreaterThan(icons[1]!.right);
    const at = screen.getByRole('checkbox', { name: 'Partnership', exact: true }).element().getBoundingClientRect();
    expect(at.left).toBeGreaterThan(left('Partnership'));
  });

  test('variant card: the description is a text size smaller than the title; plain keeps one size', async () => {
    const screen = await render(<>{(['sm', 'md', 'lg'] as const).map((size) => <CheckboxGroup key={size} aria-label={size} variant="card" size={size}><Checkbox value="a" description={'Note ' + size}>{'Title ' + size}</Checkbox></CheckboxGroup>)}
      <CheckboxGroup aria-label="Plain"><Checkbox value="a" description="Note plain">Title plain</Checkbox></CheckboxGroup></>);
    const sizes = (k: string) => ['Title ', 'Note '].map((t) => css(screen.getByText(t + k).element()).fontSize);
    expect(['sm', 'md', 'lg', 'plain'].map(sizes)).toEqual([['12px', '12px'], ['14px', '12px'], ['16px', '14px'], ['14px', '14px']]);
  });

  test('variant card: a checked card under the pointer keeps its primary border, not the gray hover edge', async () => {
    await render(<CheckboxGroup aria-label="Add-ons" variant="card" defaultValue={['a']}>
      <Checkbox value="a" description="Rp 15.000">Gift wrap</Checkbox>
      <Checkbox value="b" description="A printed note">Greeting card</Checkbox>
    </CheckboxGroup>);
    const [a, b] = page.getByRole('checkbox').elements().map((i) => i.closest('label') as HTMLElement);
    await userEvent.hover(a!);
    await expect.poll(() => css(a!).borderTopColor).toBe(color('var(--fg-accent)'));
    await userEvent.hover(b!);
    await expect.poll(() => css(b!).borderTopColor).toBe(color('var(--border-strong)'));   // an unchecked one still answers
  });

  test('variant tile: no box to see, the whole tile to press, and a card\'s 1px primary edge once checked', async () => {
    await render(<CheckboxGroup aria-label="Pick" variant="tile" orientation="horizontal" defaultValue={['s']}><Checkbox value="s">S</Checkbox><Checkbox value="m">M</Checkbox></CheckboxGroup>);
    const input = (name: string) => page.getByRole('checkbox', { name, exact: true }).element() as HTMLInputElement;
    const tile = (name: string) => input(name).closest('label') as HTMLElement;
    expect(getComputedStyle(input('M')).opacity).toBe('0');
    expect(input('M').getBoundingClientRect().width).toBeGreaterThan(40);
    const edge = (name: string) => { const c = getComputedStyle(tile(name)); return [c.borderTopWidth, c.borderTopColor, c.boxShadow]; };
    expect(edge('S')).toEqual(['1px', color('var(--fg-accent)'), 'none']);
    expect(edge('M')[1]).not.toBe(color('var(--fg-accent)'));
    await page.getByRole('checkbox', { name: 'M', exact: true }).click();
    await expect.poll(() => edge('M')).toEqual(['1px', color('var(--fg-accent)'), 'none']);
  });

  test('variant card, disabled: a fainter edge, and a checked one a neutral fill in place of the tint', async () => {
    await render(<CheckboxGroup aria-label="Add-ons" variant="card" disabled defaultValue={['a']}>
      <Checkbox value="a">Gift wrap</Checkbox>
      <Checkbox value="b">Greeting card</Checkbox>
    </CheckboxGroup>);
    const [a, b] = page.getByRole('checkbox').elements().map((i) => css(i.closest('label')));
    expect([a!.backgroundColor, a!.borderTopColor, b!.borderTopColor]).toEqual([color('var(--fill-secondary)'), color('var(--border)'), color('var(--border-subtle)')]);
  });

  test('variant card: a bordered card pressed as a whole, a primary border and tint once checked, the focus ring round the card; Space still toggles', async () => {
    const onValueChange = vi.fn();
    await render(<CheckboxGroup aria-label="Add-ons" variant="card" defaultValue={['a']} onValueChange={onValueChange}>
      <Checkbox value="a" description="Rp 15.000">Gift wrap</Checkbox>
      <Checkbox value="b" description="A printed note">Greeting card</Checkbox>
      <Checkbox value="c" variant="plain">Plain</Checkbox>
    </CheckboxGroup>);
    const [a, b, c] = page.getByRole('checkbox').elements() as HTMLInputElement[];
    const card = (i: HTMLInputElement) => i.closest('label') as HTMLElement;
    expect(card(a!).className).toMatch(/srp-checkbox--card/);
    expect(card(c!).className).not.toMatch(/srp-checkbox--card/);
    expect(page.getByRole('group').element().className).toMatch(/srp-checkbox-group--card/);
    const shell = css(card(b!));
    expect([shell.borderTopWidth, shell.paddingTop, shell.borderTopLeftRadius]).toEqual(['1px', '16px', '8px']);
    expect(css(card(a!)).borderTopColor).toBe(color('var(--fg-accent)'));
    expect([css(card(a!)).borderTopWidth, css(card(a!)).boxShadow, css(card(a!)).backgroundColor]).toEqual(['1px', 'none', color('var(--accent-subtle)')]);
    // At rest a card has border, the edge every control has.
    expect(css(card(b!)).borderTopColor).toBe(color('var(--border)'));
    // Under the pointer an unchecked card's quiet edge steps up to border-strong.
    await userEvent.hover(page.getByText('A printed note', { exact: true }));
    await expect.poll(() => css(card(b!)).borderTopColor).toBe(color('var(--border-strong)'));
    await userEvent.click(page.getByText('A printed note', { exact: true }));
    expect(b!.checked).toBe(true);
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b'], expect.anything());
    expect([css(card(b!)).outlineStyle, b!.hasAttribute('data-key-focus')]).toEqual(['none', false]);   // a click: no ring
    // Space after the click rings the card in every engine: Firefox's :focus-visible stays off for a key on a clicked
    // checkbox, which left its keyboard users no ring, so the box the keyboard has is marked data-key-focus too.
    await userEvent.keyboard(' ');
    expect([b!.checked, document.activeElement === b, b!.hasAttribute('data-key-focus')]).toEqual([false, true, true]);
    expect([css(card(b!)).outlineStyle, css(b!).outlineStyle]).toEqual(['solid', 'none']);
    b!.blur();
    expect([b!.hasAttribute('data-key-focus'), css(card(b!)).outlineStyle]).toEqual([false, 'none']);
    await expect.element(page.getByRole('checkbox', { name: 'Greeting card', exact: true })).toHaveAccessibleDescription('A printed note');
    expect(lowContrast([['checked card border', 'var(--fg-accent)', 'var(--bg-raised)', 3]])).toEqual([]);
  });

  test('a card clicked in Safari, where the label passes the click on to its box with detail 0 as a key would, shows no keyboard ring', async () => {
    await render(<CheckboxGroup aria-label="Add-ons" variant="card">
      <Checkbox value="a" description="Rp 15.000">Gift wrap</Checkbox>
    </CheckboxGroup>);
    const box = page.getByRole('checkbox').element() as HTMLInputElement;
    const label = box.closest('label')!;
    // What WebKit does: the label's own click (detail 1) is passed to the box as a simulated click, with detail 0.
    const safari = (e: MouseEvent) => { if (e.detail === 0) return; e.preventDefault(); box.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })); };
    label.addEventListener('click', safari);
    try { await userEvent.click(page.getByText('Rp 15.000', { exact: true })); } finally { label.removeEventListener('click', safari); }
    expect([box.checked, box.hasAttribute('data-key-focus')]).toEqual([true, false]);
    // A click with no pointer at all (a screen reader's, or Space) still counts as the keyboard's.
    box.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
    expect([box.checked, box.hasAttribute('data-key-focus')]).toEqual([false, true]);
  });

  test('L8E91 ref.current.focus() on a CheckboxGroup (a form library focusing the first invalid field) focuses its first box that isn\'t disabled', async () => {
    const g = React.createRef<HTMLDivElement>();
    await render(<CheckboxGroup ref={g} aria-label="Toppings"><Checkbox value="ham" disabled>Ham</Checkbox><Checkbox value="egg">Egg</Checkbox></CheckboxGroup>);
    g.current!.focus();
    expect((document.activeElement as HTMLInputElement).value).toBe('egg');
  });
  test('L8E91 autoFocus on a CheckboxGroup focuses its first box, as it does on SegmentedControl and Slider', async () => {
    await render(<><button>Before</button><CheckboxGroup aria-label="Toppings" autoFocus><Checkbox value="ham">Ham</Checkbox><Checkbox value="egg">Egg</Checkbox></CheckboxGroup></>);
    await expect.poll(() => (document.activeElement as HTMLInputElement).value).toBe('ham');
  });
});

// A toggle in a long group used to redraw every Checkbox in it (Audit run 276): 300 boxes took 60 to 90 ms a click in
// a development build. Each box sets its input's indeterminate as it draws (the dash), so a setter on each input
// counts the boxes that drew again.
describe('CheckboxGroup with many boxes', () => {
  const N = 300;
  const boxes = () => [<Checkbox key="all" selectAll id="mall">All</Checkbox>].concat(Array.from({ length: N }, (_, i) => <Checkbox key={i} value={'v' + i} id={'m' + i}>{'Option ' + i}</Checkbox>));
  const watch = (drawn: Set<string>) => {
    const own = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'indeterminate')!;
    for (const i of document.querySelectorAll<HTMLInputElement>('[id^="m"][type="checkbox"]')) {
      Object.defineProperty(i, 'indeterminate', { configurable: true, get: () => own.get!.call(i) as boolean, set: (v: boolean) => { drawn.add(i.id); own.set!.call(i, v); } });
    }
  };

  test('checking a box redraws only that box and select-all, uncontrolled or with the app\'s boxes memoised', async () => {
    const drawn = new Set<string>();
    function Controlled() {
      const [value, setValue] = React.useState<readonly (string | number)[]>([]);
      const kids = React.useMemo(boxes, []);
      return <CheckboxGroup aria-label="Controlled" value={value} onValueChange={setValue}>{kids}</CheckboxGroup>;
    }
    const first = await render(<CheckboxGroup aria-label="Options">{boxes()}</CheckboxGroup>);
    await settle();
    watch(drawn);
    await userEvent.click(input('m5'));
    expect([input('m5').checked, input('mall').indeterminate, [...drawn].sort()]).toEqual([true, true, ['m5', 'mall']]);
    await first.unmount();
    await render(<Controlled />);
    await settle();
    drawn.clear();
    watch(drawn);
    await userEvent.click(input('m7'));
    await userEvent.click(input('m8'));
    expect([input('m7').checked, input('m8').checked, [...drawn].sort()]).toEqual([true, true, ['m7', 'm8', 'mall']]);
  });

  test('description text stays selectable so policy or explanatory text can be copied', async () => {
    await render(<Checkbox id="sel" description="Copy this policy text.">Accept</Checkbox>);
    const desc = document.getElementById(input('sel').getAttribute('aria-describedby')!)!;
    expect(getComputedStyle(desc).userSelect).toBe('text');
  });
});

describe('CheckboxGroup, controlled, in a form that resets (bug hunt C20)', () => {
  test('the boxes keep showing the value the group is given', async () => {
    const { rerender } = await render(<form id="cr"><CheckboxGroup aria-label="Tags" name="tags" value={['a']} onValueChange={() => {}}>
      <Checkbox id="cr-a" value="a">A</Checkbox><Checkbox id="cr-b" value="b">B</Checkbox>
    </CheckboxGroup></form>);
    await rerender(<form id="cr"><CheckboxGroup aria-label="Tags" name="tags" value={['b']} onValueChange={() => {}}>
      <Checkbox id="cr-a" value="a">A</Checkbox><Checkbox id="cr-b" value="b">B</Checkbox>
    </CheckboxGroup></form>);
    (document.getElementById('cr') as HTMLFormElement).reset();
    await new Promise((r) => setTimeout(r, 50));
    expect([input('cr-a').checked, input('cr-b').checked]).toEqual([false, true]);
  });
});


describe('the error link', () => {
  test('an invalid CheckboxGroup points each box at the message that says why, as each box carries aria-invalid', async () => {
    await render(<><p id="why">Pick at least one</p><CheckboxGroup aria-label="Topics" invalid aria-errormessage="why"><Checkbox value="a">News</Checkbox><Checkbox value="b">Offers</Checkbox></CheckboxGroup></>);
    const boxes = page.getByRole('checkbox').elements();
    expect(boxes.map((b) => [b.getAttribute('aria-invalid'), document.getElementById(b.getAttribute('aria-errormessage') ?? '')?.textContent, (b.getAttribute('aria-describedby') ?? '').split(' ').includes(b.getAttribute('aria-errormessage') ?? '-')])).toEqual([['true', 'Pick at least one', true], ['true', 'Pick at least one', true]]);
    expect(page.getByRole('group', { name: 'Topics' }).element().hasAttribute('aria-errormessage')).toBe(false);
  });
});

describe('read-only, inside a form', () => {
  test("a click tells the form's onChange nothing, as nothing changed", async () => {
    const onChange = vi.fn();
    const screen = await render(<form onChange={onChange}><Checkbox readOnly>Terms</Checkbox></form>);
    const box = screen.getByRole('checkbox', { name: 'Terms' });
    await userEvent.click(box);
    box.element().focus();
    await userEvent.keyboard(' ');
    expect([onChange.mock.calls.length, (box.element() as HTMLInputElement).checked]).toEqual([0, false]);
  });
});


describe('hunt s2', () => {
  test('hunt: a controlled indeterminate box whose parent keeps its state after a click still shows the dash', async () => {
    // The parent turns the change down (a confirm that was canceled, a rule): checked and indeterminate stay as they are.
    await render(<Checkbox id="hold" checked={false} indeterminate onChange={() => {}}>Select all</Checkbox>);
    expect(input('hold').indeterminate).toBe(true);
    await page.getByText('Select all').click();
    await new Promise((r) => setTimeout(r, 50));
    expect([input('hold').checked, input('hold').indeterminate]).toEqual([false, true]);
  });
});
