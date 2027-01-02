import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, css, lowContrast, press, disabledLook } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { Radio, RadioGroup } from './Radio';

const input = (id: string) => document.getElementById(id) as HTMLInputElement;
const wrap = (id: string) => input(id).closest('[data-component="radio"]') as HTMLElement;
const dot = (id: string) => input(id).nextElementSibling as HTMLElement;
// How far the circle's middle is from the middle of the label's first line, in px.
const mid = (id: string) => {
  const ir = input(id).getBoundingClientRect(), tr = wrap(id).querySelector(':scope > span + span > span:first-child')!.getBoundingClientRect();
  return Math.abs(ir.top + ir.height / 2 - (tr.top + Math.min(tr.height, parseFloat(css(wrap(id)).lineHeight)) / 2));
};

let errors: MockInstance<typeof console.error>, warnings: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); warnings = vi.spyOn(console, 'warn'); });
afterEach(() => {
  expect(errors).not.toHaveBeenCalled();
  expect(warnings).not.toHaveBeenCalled();
  errors.mockRestore(); warnings.mockRestore();
});

const Grid = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'grid', gap: '16px', width: '420px', justifyItems: 'start' }}>{children}</div>;
function Letters({ changes, gref, rref }: { changes: string[]; gref?: React.Ref<HTMLDivElement>; rref?: React.Ref<HTMLInputElement> }) {
  const [v, setV] = React.useState('b');
  return <RadioGroup id="ctl" ref={gref} aria-label="Letters" value={v} onValueChange={(val, { event: e }) => { changes.push(val + ':' + e.type); setV(val); }} className="extra" data-x="y">
    <Radio id="a" value="a" ref={rref} name="ignored" defaultChecked>Alpha</Radio>
    <Radio id="b" value="b" description="The second letter.">Bravo</Radio>
    <Radio id="c" value="c" size="lg">Charlie</Radio>
  </RadioGroup>;
}
const Numbers = () => <RadioGroup id="unc" aria-label="Sizes" size="sm" orientation="horizontal" defaultValue={2} name="num">
  <Radio id="n1" value={1}>One</Radio><Radio id="n2" value={2}>Two</Radio><Radio id="n3" value={3}>Three</Radio>
</RadioGroup>;
const Invalid = () => <RadioGroup id="none" aria-label="Nothing picked" invalid required>
  <Radio id="x1" value="x">X</Radio><Radio id="x2" value="y">Y</Radio>
</RadioGroup>;
const Solo = () => <div>
  <Radio id="s1" name="solo" value="1" defaultChecked>Solo one</Radio>
  {/* @ts-expect-error: an unknown size, as plain JavaScript could pass */}
  <Radio id="s2" name="solo" value="2" size="xl">Solo two</Radio>
  <Radio id="bare" name="bare" aria-label="Bare" />
</div>;

describe('Radio', () => {
  test('RadioGroup: a <div role="radiogroup"> (data-component="radio-group"), vertical by default; ref and attributes go to it; every radio gets one generated name (the group\'s wins over a radio\'s own)', async () => {
    const gref = React.createRef<HTMLDivElement>();
    await render(<Grid><Letters changes={[]} gref={gref} /></Grid>);
    const g = document.getElementById('ctl')!, names = [...g.querySelectorAll('input')].map((i) => i.name);
    expect([g.getAttribute('role'), gref.current === g, g.dataset.x, g.dataset.component, g.dataset.orientation, css(g).flexDirection]).toEqual(['radiogroup', true, 'y', 'radio-group', 'vertical', 'column']);
    expect(g.className).toMatch(/srp-radio-group srp-radio-group--vertical extra/);
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toBeTruthy();
    expect(names[0]).not.toBe('ignored');
  });

  test('form reset: the first choice is checked again and the group follows it (uncontrolled); a controlled group shows its value again', async () => {
    await render(<form id="rr">
      <RadioGroup aria-label="Plan" name="plan" defaultValue="free"><Radio id="rr-free" value="free">Free</Radio><Radio id="rr-pro" value="pro">Pro</Radio></RadioGroup>
      <RadioGroup aria-label="Ship" value="air" onValueChange={() => {}}><Radio id="rr-air" value="air">Air</Radio><Radio id="rr-sea" value="sea">Sea</Radio></RadioGroup>
    </form>);
    await userEvent.click(input('rr-pro'));
    expect(input('rr-pro').checked).toBe(true);
    (document.getElementById('rr') as HTMLFormElement).reset();
    await expect.poll(() => input('rr-free').checked).toBe(true);
    expect([input('rr-pro').checked, input('rr-air').checked, new FormData(document.getElementById('rr') as HTMLFormElement).get('plan')]).toEqual([false, true, 'free']);
    // The group's state followed: one more click on Pro checks it (it would do nothing if the group still held "pro").
    await userEvent.click(input('rr-pro'));
    expect(input('rr-pro').checked).toBe(true);
  });

  test('Radio: a native radio (no system look) in a <label class="srp-radio"> (data-component="radio"); md: a 16px circle, 1px field border, text-sm, centered on the label\'s first line; ref goes to the <input>', async () => {
    const rref = React.createRef<HTMLInputElement>();
    await render(<Grid><Letters changes={[]} rref={rref} /></Grid>);
    await document.fonts.ready;
    const s = css(input('a'));
    expect([input('a').tagName + ':' + input('a').type, wrap('a').tagName, wrap('a').dataset.component, s.appearance, s.width, s.borderTopWidth, css(wrap('a')).fontSize, rref.current === input('a')])
      .toEqual(['INPUT:radio', 'LABEL', 'radio', 'none', '16px', '1px', '14px', true]);
    expect(parseFloat(s.borderTopLeftRadius)).toBeGreaterThanOrEqual(8);
    expect(mid('a')).toBeLessThan(1);
    await expect.poll(() => css(input('a')).borderTopColor).toBe(color('var(--border)'));
  });

  test('controlled: the group\'s value checks its radio (a radio\'s defaultChecked is ignored); checked: a primary fill with a centered 6px dot in on-primary', async () => {
    await render(<Grid><Letters changes={[]} /></Grid>);
    const prim = color('var(--accent)');
    expect([input('a').checked, input('b').checked]).toEqual([false, true]);
    // The fill eases in over 100ms (motion-press).
    await expect.poll(() => [css(input('b')).backgroundColor, css(input('b')).borderTopColor]).toEqual([prim, color('var(--accent)')]);   // the border is the fill's edge: transparent over it, but in Yellow Light
    expect([css(dot('b')).visibility, css(dot('a')).visibility, dot('b').getBoundingClientRect().width, css(dot('b')).backgroundColor]).toEqual(['visible', 'hidden', 6, color('var(--fg-on-accent)')]);
    const dr = dot('b').getBoundingClientRect(), ir = input('b').getBoundingClientRect();
    expect(Math.abs(dr.left + dr.width / 2 - (ir.left + ir.width / 2)) + Math.abs(dr.top + dr.height / 2 - (ir.top + ir.height / 2))).toBeLessThan(0.5);
  });

  test('a click on a label calls onValueChange(value, event) and moves the check; arrow keys move the choice, natively', async () => {
    const changes: string[] = [];
    await render(<Grid><Letters changes={changes} /></Grid>);
    await userEvent.click(wrap('a').querySelector(':scope > span + span > span:first-child')!);
    await expect.poll(() => input('a').checked).toBe(true);
    expect([input('b').checked, changes.join()]).toEqual([false, 'a:change']);
    input('a').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => input('b').checked).toBe(true);
    expect([document.activeElement!.id, changes.join()]).toEqual(['b', 'a:change,b:change']);
  });

  test('keyboard table: Tab lands on the checked radio (or the first); every arrow moves the choice, wrapping and skipping disabled ones; Space checks the focused radio when none is (FH1)', async () => {
    const seen: string[] = [];
    await render(<Grid><button id="kb-before">Before</button><RadioGroup aria-label="Fruit" name="kb" onValueChange={(v) => seen.push(String(v))}>
      <Radio id="kb-a" value="a">A</Radio><Radio id="kb-b" value="b" disabled>B</Radio><Radio id="kb-c" value="c">C</Radio><Radio id="kb-d" value="d">D</Radio>
    </RadioGroup></Grid>);
    input('kb-before').focus();
    await userEvent.keyboard('{Tab}');
    expect([document.activeElement!.id, input('kb-a').checked]).toEqual(['kb-a', false]);   // none checked: the first, not checked yet
    await userEvent.keyboard(' ');
    await expect.poll(() => input('kb-a').checked).toBe(true);
    const at = async (key: string) => { await userEvent.keyboard(`{${key}}`); return document.activeElement!.id + (input(document.activeElement!.id).checked ? '*' : ''); };
    expect([await at('ArrowRight'), await at('ArrowDown'), await at('ArrowRight'), await at('ArrowUp'), await at('ArrowLeft'), await at('ArrowLeft')])
      .toEqual(['kb-c*', 'kb-d*', 'kb-a*', 'kb-d*', 'kb-c*', 'kb-a*']);   // B is skipped, and the ends wrap
    expect(seen.join()).toBe('a,c,d,a,d,c,a');
    input('kb-before').focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement!.id).toBe('kb-a');   // back to the checked one
  });

  test('right to left: ArrowLeft is next and wraps from the last radio to the first, ArrowRight wraps back, in every engine', async () => {
    const seen: string[] = [];
    await render(<Grid><div dir="rtl"><RadioGroup aria-label="Fruit" name="rtl" defaultValue="c" onValueChange={(v) => seen.push(String(v))}>
      <Radio id="rtl-a" value="a">A</Radio><Radio id="rtl-b" value="b">B</Radio><Radio id="rtl-c" value="c">C</Radio>
    </RadioGroup></div></Grid>);
    input('rtl-c').focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect.poll(() => input('rtl-a').checked).toBe(true);
    expect(document.activeElement!.id).toBe('rtl-a');
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => input('rtl-c').checked).toBe(true);
    expect([document.activeElement!.id, seen.join()]).toEqual(['rtl-c', 'a,c']);
  });

  test('the old onChange alias is gone: from plain JavaScript it is the group div\'s own handler, getting the radios\' bubbling change event after onValueChange', async () => {
    const calls: string[] = [];
    const old = { onChange: (e: React.ChangeEvent<HTMLInputElement>) => calls.push('change:' + e.target.value + ':' + e.type) } as object;   // as plain JavaScript passes it; TypeScript rejects onChange
    await render(<Grid><RadioGroup aria-label="Ship" onValueChange={(v, { event: e }) => calls.push('value:' + v + ':' + e.type)} {...old}>
      <Radio id="dc-air" value="air">Air</Radio><Radio id="dc-sea" value="sea">Sea</Radio>
    </RadioGroup></Grid>);
    await userEvent.click(input('dc-sea'));
    expect(calls).toEqual(['value:sea:change', 'change:sea:change']);
  });

  test('a radio\'s own size wins over the group\'s: lg is a 20px circle with text-base, centered', async () => {
    await render(<Grid><Letters changes={[]} /></Grid>);
    await document.fonts.ready;
    expect([css(input('c')).width, css(wrap('c')).fontSize, wrap('c').dataset.size]).toEqual(['20px', '16px', 'lg']);
    expect(mid('c')).toBeLessThan(1);
  });

  test('uncontrolled: defaultValue (numbers too) and clicks; the group\'s name and size (sm: a 14px circle, text-xs); horizontal: a row with 16px gaps', async () => {
    await render(<Grid><Numbers /></Grid>);
    await document.fonts.ready;
    const g = document.getElementById('unc')!, tops = [...g.querySelectorAll('[data-component="radio"]')].map((x) => x.getBoundingClientRect().top);
    expect([input('n2').checked, input('n1').checked, input('n1').name, css(input('n1')).width, css(wrap('n1')).fontSize]).toEqual([true, false, 'num', '14px', '12px']);
    expect(mid('n1')).toBeLessThan(1);
    expect([css(g).flexDirection, css(g).columnGap, tops.every((y) => Math.abs(y - tops[0]!) < 1)]).toEqual(['row', '16px', true]);
    await userEvent.click(input('n3'), { force: true });
    await expect.poll(() => input('n3').checked).toBe(true);
    expect(input('n2').checked).toBe(false);
  });

  test('description: a muted line in aria-describedby, kept out of the name; the label names the radio, or aria-label without one', async () => {
    await render(<Grid><Letters changes={[]} /><Solo /></Grid>);
    const d = wrap('b').querySelector(':scope > span + span > span:last-child')!;
    expect(input('b').getAttribute('aria-describedby')).toBe(d.id);
    expect(css(d).color).toBe(color('var(--fg-secondary)'));
    await expect.element(page.getByRole('radio', { name: 'Bravo', exact: true })).toBeInTheDocument();
    await expect.element(page.getByRole('radio', { name: 'Bare', exact: true })).toBeInTheDocument();
    expect(wrap('bare').className).toMatch(/srp-radio--bare/);
  });

  test('invalid and required on the group: aria-invalid and aria-required on it, required on each radio, a danger border on each', async () => {
    await render(<Grid><Invalid /></Grid>);
    const g = document.getElementById('none')!;
    expect([g.getAttribute('aria-invalid'), g.getAttribute('aria-required'), input('x1').required]).toEqual(['true', 'true', true]);
    expect(g.className).toMatch(/srp-radio-group--invalid/);
    expect(wrap('x1').className).toMatch(/srp-radio--invalid/);
    await expect.poll(() => css(input('x1')).borderTopColor).toBe(color('var(--danger)'));
  });

  test('disabled group: every radio disabled, disabled-text, not-allowed; the unchecked one on fill-secondary (a faint lift in dark, not a dark hole); clicks do nothing', async () => {
    await render(<Grid><RadioGroup id="dis" aria-label="Disabled" disabled defaultValue="p"><Radio id="p" value="p">P</Radio><Radio id="q" value="q">Q</Radio></RadioGroup></Grid>);
    expect([input('p').matches(':disabled'), input('q').matches(':disabled'), disabledLook(wrap('q')), css(wrap('q')).cursor]).toEqual([true, true, 'neutral', 'not-allowed']);
    await expect.poll(() => css(input('q')).backgroundColor).toBe(color('var(--fill-secondary)'));
    document.documentElement.setAttribute('data-theme', 'blue-dark');
    expect(css(input('q')).backgroundColor).toBe(color('var(--fill-secondary)'));
    document.documentElement.setAttribute('data-theme', 'blue-light');
    await userEvent.click(input('q'), { force: true });
    expect([input('p').checked, input('q').checked, document.getElementById('dis')!.getAttribute('aria-disabled')]).toEqual([true, false, 'true']);
  });

  test('readOnly group: aria-readonly on the group, radios focusable (not disabled); arrows, Space and clicks leave the choice and focus, and neither onValueChange nor a radio\'s onChange runs; the form still sends it; default cursor, no hover change', async () => {
    const changes: string[] = [];
    await render(<Grid><form id="ro-form"><button type="button" id="ro-before">before</button>
      <RadioGroup id="ro" aria-label="Plan" name="plan" readOnly defaultValue="b" onValueChange={(v) => changes.push('group:' + v)}>
        <Radio id="ro-a" value="a" onChange={() => changes.push('radio:a')}>Alpha</Radio><Radio id="ro-b" value="b">Bravo</Radio><Radio id="ro-c" value="c">Charlie</Radio>
      </RadioGroup></form>
      <RadioGroup aria-label="Editable"><Radio id="rw" value="x">X</Radio></RadioGroup></Grid>);
    input('ro-before').focus();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{ArrowUp}{ArrowUp} ');
    const at = document.activeElement?.id;
    await userEvent.click(page.getByText('Charlie'));
    await userEvent.click(input('ro-a'));
    const checked = ['ro-a', 'ro-b', 'ro-c'].filter((id) => input(id).checked);
    const sent = new FormData(document.getElementById('ro-form') as HTMLFormElement).get('plan');
    await userEvent.hover(input('rw'));
    await expect.poll(() => css(input('rw')).borderTopColor).toBe(color('var(--border-strong)'));   // an editable radio under the pointer darkens its edge
    const hoverEditable = css(input('rw')).borderTopColor;
    await userEvent.hover(input('ro-c'));
    expect([at, checked, changes, sent, document.getElementById('ro')!.getAttribute('aria-readonly'), input('ro-a').disabled]).toEqual(['ro-b', ['ro-b'], [], 'b', 'true', false]);
    expect([css(wrap('ro-c')).cursor, wrap('ro-c').className]).toEqual(['default', expect.stringMatching(/srp-radio--readonly/)]);
    expect(css(input('ro-c')).borderTopColor === hoverEditable).toBe(false);
  });

  test('on its own: name and defaultChecked as usual; an unknown size falls back to md; keyboard focus: a 2px focus-ring outline 2px out, like Button, with a transparent gap', async () => {
    await render(<Grid><button id="before">Before</button><Solo /></Grid>);
    expect([input('s1').checked, input('s1').name, wrap('s2').dataset.size]).toEqual([true, 'solo', 'md']);
    await userEvent.click(input('s2'));
    await expect.poll(() => input('s2').checked).toBe(true);
    expect(input('s1').checked).toBe(false);
    await userEvent.unhover(input('s2'));
    input('s1').focus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Tab}');
    expect(document.activeElement!.id).toBe('s2');
    const ring = color('var(--srp-focus-ring, var(--fg-accent))');
    await expect.poll(() => css(input('s2')).outlineColor).toBe(ring);
    const s = css(input('s2'));
    expect(`${s.outlineStyle} ${s.outlineWidth} ${s.outlineOffset} ${s.boxShadow}`).toBe('solid 2px 2px none');
  });

  test('hover: an unchecked circle\'s edge darkens to border-strong, with no gray fill; invalid keeps the danger border', async () => {
    await render(<Grid><Numbers /><Invalid /></Grid>);
    await userEvent.hover(input('x2'));
    await expect.poll(() => css(input('x2')).borderTopColor).toBe(color('var(--danger)'));
    await userEvent.hover(input('n1'));
    await expect.poll(() => css(input('n1')).borderTopColor).toBe(color('var(--border-strong)'));
    expect(css(input('n1')).backgroundColor).toBe(color('var(--fill-quaternary)'));
  });

  test('in a Field group: a fieldset and legend described by the error in the hint\'s place; the error makes the RadioGroup invalid; a disabled Field group disables its radios', async () => {
    await render(<Grid>
      <Field group label="Plan" hint="You can change it later." error="Pick a plan.">
        <RadioGroup id="fg"><Radio id="f1" value="free">Free</Radio><Radio id="f2" value="pro">Pro</Radio></RadioGroup>
      </Field>
      <Field group label="Off" disabled><RadioGroup><Radio id="o1" value="o">O</Radio></RadioGroup></Field>
    </Grid>);
    const g = document.getElementById('fg')!, fs = g.closest('fieldset')!;
    expect(fs.querySelector('legend')!.textContent).toBe('Plan');
    expect(fs.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent).join('|')).toBe('Pick a plan.');
    expect(g.getAttribute('aria-invalid')).toBe('true');
    expect(wrap('f1').className).toMatch(/srp-radio--invalid/);
    expect([input('o1').matches(':disabled'), disabledLook(wrap('o1'))]).toEqual([true, 'neutral']);
  });

  test('contrast in every theme: label and description 4.5:1; checked fill, dot, focus ring and invalid border 3:1, the soft border 1.3:1', () => {
    expect(lowContrast([
      ['label', 'var(--fg)', 'var(--bg-raised)', 4.5],
      ['description', 'var(--fg-secondary)', 'var(--bg-raised)', 4.5],
      ['border, soft by design: under 3:1 on purpose, held to 1.3:1 (README, Accessibility)', 'var(--border)', 'var(--fill-quaternary)', 1.3],
      ['border on page, soft by design: under 3:1 on purpose, held to 1.3:1', 'var(--border)', 'var(--bg-raised)', 1.3],
      ['checked fill', 'var(--accent)', 'var(--bg-raised)', 3],
      ['dot on fill', 'var(--fg-on-accent)', 'var(--accent)', 3],
      ['dot on hover fill', 'var(--fg-on-accent)', 'color-mix(in srgb, var(--accent) 88%, transparent)', 3],
      ['focus', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3],
      ['invalid', 'var(--danger)', 'var(--bg-raised)', 3],
    ]).filter((x) => !x.startsWith('yellow-light checked fill'))).toEqual([]);   // the token plan keeps Yellow Light's yellow 500 fill (1.9:1)
  });

  test('labelPlacement="start": the radio at the end of each card, all in a line, right to left too; one can set its own, and a press on the text still picks it', async () => {
    const screen = await render(<div style={{ width: 320 }}><RadioGroup aria-label="Plan" variant="card" labelPlacement="start" defaultValue="a">
      <Radio value="a" description="Up to three projects">Free</Radio>
      <Radio value="b">Pro, with unlimited projects</Radio>
      <Radio value="c" labelPlacement="end">Team</Radio>
    </RadioGroup></div>);
    const side = (name: RegExp) => { const i = screen.getByRole('radio', { name }).element(), at = i.getBoundingClientRect(), row = i.closest('label')!.getBoundingClientRect(); return [at.left - row.left, row.right - at.right].map(Math.round); };
    expect([side(/Free/)[1], side(/Pro/)[1], side(/Team/)[0]]).toEqual([17, 17, 17]);   // the card's 16px padding and 1px edge
    document.documentElement.dir = 'rtl';
    try { expect([side(/Free/)[0], side(/Pro/)[0], side(/Team/)[1]]).toEqual([17, 17, 17]); } finally { document.documentElement.removeAttribute('dir'); }
    await userEvent.click(screen.getByText('Pro, with unlimited projects'));
    await expect.element(screen.getByRole('radio', { name: /Pro/ })).toBeChecked();
  });

  test('icon: in a column of its own, so the label and description share one edge, on either side of the radio; it stays out of the name', async () => {
    const screen = await render(<div style={{ width: 320 }}><RadioGroup aria-label="Type" variant="card">
      <Radio value="a" icon={<svg width="16" height="16" />} description="One person runs it">Sole trader</Radio>
      <Radio value="b" disabled labelPlacement="start" icon={<svg width="16" height="16" />} description="Two or more people">Partnership</Radio>
    </RadioGroup></div>);
    const left = (text: string) => screen.getByText(text).element().getBoundingClientRect().left;
    const icons = [...document.querySelectorAll('label > span > svg')].map((e) => e.getBoundingClientRect());
    expect(left('Sole trader')).toBe(left('One person runs it'));
    // Quieter than the label, and as faint as the rest of the card once it's disabled.
    expect([...document.querySelectorAll('label > span > svg')].map((e) => getComputedStyle(e).color)).toEqual([color('var(--fg-secondary)'), color('var(--fg-tertiary)')]);
    expect(left('Partnership')).toBe(left('Two or more people'));
    expect(left('Sole trader')).toBeGreaterThan(icons[0]!.right);
    expect(left('Partnership')).toBeGreaterThan(icons[1]!.right);
    const at = screen.getByRole('radio', { name: 'Partnership', exact: true }).element().getBoundingClientRect();
    expect(at.left).toBeGreaterThan(left('Partnership'));
  });

  test('variant card: the description is a text size smaller than the title; plain keeps one size', async () => {
    const screen = await render(<>{(['sm', 'md', 'lg'] as const).map((size) => <RadioGroup key={size} aria-label={size} variant="card" size={size}><Radio value="a" description={'Note ' + size}>{'Title ' + size}</Radio></RadioGroup>)}
      <RadioGroup aria-label="Plain"><Radio value="a" description="Note plain">Title plain</Radio></RadioGroup></>);
    const sizes = (k: string) => ['Title ', 'Note '].map((t) => css(screen.getByText(t + k).element()).fontSize);
    expect(['sm', 'md', 'lg', 'plain'].map(sizes)).toEqual([['12px', '12px'], ['14px', '12px'], ['16px', '14px'], ['14px', '14px']]);
  });

  test('variant card: a checked card under the pointer keeps its primary border, not the gray hover edge', async () => {
    await render(<RadioGroup aria-label="Add-ons" variant="card" defaultValue={'a'}>
      <Radio value="a" description="Rp 15.000">Gift wrap</Radio>
      <Radio value="b" description="A printed note">Greeting card</Radio>
    </RadioGroup>);
    const [a, b] = page.getByRole('radio').elements().map((i) => i.closest('label') as HTMLElement);
    await userEvent.hover(a!);
    await expect.poll(() => css(a!).borderTopColor).toBe(color('var(--fg-accent)'));
    await userEvent.hover(b!);
    await expect.poll(() => css(b!).borderTopColor).toBe(color('var(--border-strong)'));   // an unchecked one still answers
  });

  test('variant tile: no circle to see, the whole tile to press, and a card\'s 1px primary edge once checked', async () => {
    await render(<RadioGroup aria-label="Pick" variant="tile" orientation="horizontal" defaultValue="s"><Radio value="s">S</Radio><Radio value="m">M</Radio></RadioGroup>);
    const input = (name: string) => page.getByRole('radio', { name, exact: true }).element() as HTMLInputElement;
    const tile = (name: string) => input(name).closest('label') as HTMLElement;
    expect(getComputedStyle(input('M')).opacity).toBe('0');
    expect(input('M').getBoundingClientRect().width).toBeGreaterThan(40);
    const edge = (name: string) => { const c = getComputedStyle(tile(name)); return [c.borderTopWidth, c.borderTopColor, c.boxShadow]; };
    expect(edge('S')).toEqual(['1px', color('var(--fg-accent)'), 'none']);
    expect(edge('M')[1]).not.toBe(color('var(--fg-accent)'));
    await page.getByRole('radio', { name: 'M', exact: true }).click();
    await expect.poll(() => edge('M')).toEqual(['1px', color('var(--fg-accent)'), 'none']);
  });

  test('unavailable: a line across the tile, said after its name, and still a choice that can be picked', async () => {
    await render(<RadioGroup aria-label="Size" variant="tile" orientation="horizontal"><Radio value="m">M</Radio><Radio value="xl" unavailable="Out of stock">XL</Radio></RadioGroup>);
    const xl = page.getByRole('radio', { name: 'XL', exact: true });
    await expect.element(xl).toHaveAccessibleDescription('Out of stock');
    const line = (name: string) => getComputedStyle(page.getByRole('radio', { name, exact: true }).element().closest('label')!, '::before').backgroundImage;
    expect([line('XL').includes('linear-gradient'), line('M')]).toEqual([true, 'none']);
    await xl.click();
    await expect.element(xl).toBeChecked();
  });

  test('variant card, disabled: a fainter edge, and a checked one a neutral fill in place of the tint', async () => {
    await render(<RadioGroup aria-label="Add-ons" variant="card" disabled defaultValue="a">
      <Radio value="a">Gift wrap</Radio>
      <Radio value="b">Greeting card</Radio>
    </RadioGroup>);
    const [a, b] = page.getByRole('radio').elements().map((i) => css(i.closest('label')));
    expect([a!.backgroundColor, a!.borderTopColor, b!.borderTopColor]).toEqual([color('var(--fill-secondary)'), color('var(--border)'), color('var(--border-subtle)')]);
  });

  test('variant card: a bordered card pressed as a whole, a primary border and tint once checked, the focus ring round the card; the arrows still move the choice', async () => {
    const onValueChange = vi.fn();
    await render(<RadioGroup aria-label="Delivery" variant="card" defaultValue="a" onValueChange={onValueChange}>
      <Radio value="a" description="3 to 5 days">Standard</Radio>
      <Radio value="b" description="Next day">Express</Radio>
      <Radio value="c" variant="plain">Plain</Radio>
    </RadioGroup>);
    const [a, b, c] = page.getByRole('radio').elements() as HTMLInputElement[];
    const card = (i: HTMLInputElement) => i.closest('label') as HTMLElement;
    expect(card(a!).className).toMatch(/srp-radio--card/);
    expect(card(c!).className).not.toMatch(/srp-radio--card/);
    expect(page.getByRole('radiogroup').element().className).toMatch(/srp-radio-group--card/);
    const shell = css(card(b!));
    expect([shell.borderTopWidth, shell.paddingTop, shell.borderTopLeftRadius]).toEqual(['1px', '16px', '8px']);
    expect(css(card(a!)).borderTopColor).toBe(color('var(--fg-accent)'));
    expect([css(card(a!)).borderTopWidth, css(card(a!)).boxShadow, css(card(a!)).backgroundColor]).toEqual(['1px', 'none', color('var(--accent-subtle)')]);
    // At rest a card has border, the edge every control has.
    expect(css(card(b!)).borderTopColor).toBe(color('var(--border)'));
    // Under the pointer an unchecked card's quiet edge steps up to border-strong.
    await userEvent.hover(page.getByText('Next day', { exact: true }));
    await expect.poll(() => css(card(b!)).borderTopColor).toBe(color('var(--border-strong)'));
    // Pressed anywhere on the card, the description included.
    await userEvent.click(page.getByText('Next day', { exact: true }));
    expect(b!.checked).toBe(true);
    expect(onValueChange).toHaveBeenLastCalledWith('b', expect.anything());
    expect([css(card(b!)).outlineStyle, b!.hasAttribute('data-key-focus')]).toEqual(['none', false]);   // a click: no ring
    // An arrow after the click rings the card in every engine: Safari's :focus-visible stays off for an arrow between
    // radios, which left its keyboard users no ring, so the radio the keyboard has is marked data-key-focus too.
    await userEvent.keyboard('{ArrowUp}');
    expect([a!.checked, document.activeElement === a, a!.hasAttribute('data-key-focus')]).toEqual([true, true, true]);
    expect([css(card(a!)).outlineStyle, css(a!).outlineStyle]).toEqual(['solid', 'none']);
    await userEvent.keyboard('{ArrowDown}');
    expect([b!.checked, document.activeElement === b, a!.hasAttribute('data-key-focus')]).toEqual([true, true, false]);
    expect([css(card(b!)).outlineStyle, css(card(a!)).outlineStyle, css(b!).outlineStyle]).toEqual(['solid', 'none', 'none']);
    // Its name is the label alone; the description describes it.
    await expect.element(page.getByRole('radio', { name: 'Express', exact: true })).toHaveAccessibleDescription('Next day');
  });

  test('variant card: a checked card\'s border 3:1 on the card and the page, in every theme', () => {
    expect(lowContrast([
      ['checked card border', 'var(--fg-accent)', 'var(--bg-raised)', 3],
    ])).toEqual([]);
  });

  test('pressed: while the row is held the circle takes its held colors, (unchecked: its own fill, no gray, and a border-strong edge; checked: the fill at 76%), and stays full size; not when disabled (ED1)', async () => {
    await render(<RadioGroup aria-label="Press" defaultValue="c"><Radio id="pr" value="a">Press me</Radio><Radio id="pq" value="b" disabled>Off</Radio><Radio id="pk" value="c">On</Radio></RadioGroup>);
    const input = (id: string) => document.getElementById(id) as HTMLElement;
    const dot = (id: string) => input(id).parentElement as HTMLElement;   // the control around the input
    const look = (id: string) => [css(input(id)).backgroundColor, css(input(id)).borderTopColor, css(dot(id)).scale.replace('none', '1')];
    const rest = look('pq');
    expect(await press(dot('pk').closest('label')!, () => look('pk'))).toEqual([color('color-mix(in srgb, var(--accent) 76%, var(--black))'), color('var(--accent)'), '1']);
    expect(await press(dot('pr').closest('label')!, () => look('pr'))).toEqual([color('var(--fill-quaternary)'), color('var(--border-strong)'), '1']);
    expect(await press(dot('pq').closest('label')!, () => look('pq'))).toEqual(rest);
  });

  test('L8E82: wrapping at the ends skips a radio hidden by CSS, rather than checking it out of sight while focus stays put', async () => {
    const seen: string[] = [];
    await render(<RadioGroup aria-label="Size" name="hid" defaultValue="b" onValueChange={(v) => seen.push(String(v))}>
      <Radio id="hid-x" value="x" style={{ display: 'none' }}>X</Radio><Radio id="hid-a" value="a">A</Radio><Radio id="hid-b" value="b">B</Radio>
    </RadioGroup>);
    input('hid-b').focus();
    const at = async (key: string) => { await userEvent.keyboard(`{${key}}`); return document.activeElement!.id + (input(document.activeElement!.id).checked ? '*' : ''); };
    expect([await at('ArrowRight'), await at('ArrowLeft')]).toEqual(['hid-a*', 'hid-b*']);
    expect(seen.join()).toBe('a,b');
  });
  test('L8E90 ref.current.focus() (a form library focusing the first invalid field) focuses the checked radio, else the first one that isn\'t disabled; aria-required is kept', async () => {
    const a = React.createRef<HTMLDivElement>(), b = React.createRef<HTMLDivElement>();
    await render(<>
      <RadioGroup ref={a} aria-label="Plan" defaultValue="pro"><Radio value="free">Free</Radio><Radio value="pro">Pro</Radio></RadioGroup>
      <RadioGroup ref={b} aria-label="Size" aria-required><Radio value="s" disabled>S</Radio><Radio value="m">M</Radio></RadioGroup>
    </>);
    a.current!.focus();
    const now = () => (document.activeElement as HTMLInputElement).value;
    const first = now();
    b.current!.focus();
    expect([first, now(), b.current!.getAttribute('aria-required')]).toEqual(['pro', 'm', 'true']);
  });
  test('L8E93 autoFocus on a RadioGroup focuses the checked radio, else the first, as it does on SegmentedControl and Slider', async () => {
    await render(<><button>Before</button><RadioGroup aria-label="Size" defaultValue="m" autoFocus><Radio value="s">S</Radio><Radio value="m">M</Radio></RadioGroup></>);
    await expect.poll(() => (document.activeElement as HTMLInputElement).value).toBe('m');
  });
});

describe('read-only, inside a form', () => {
  test("a click tells the form's onChange nothing, as nothing changed", async () => {
    const onChange = vi.fn();
    const screen = await render(<form onChange={onChange}><RadioGroup aria-label="Plan" readOnly defaultValue="a"><Radio value="a">Free</Radio><Radio value="b">Pro</Radio></RadioGroup></form>);
    const box = screen.getByRole('radio', { name: 'Pro' });
    await userEvent.click(box);
    box.element().focus();
    await userEvent.keyboard(' ');
    expect([onChange.mock.calls.length, (box.element() as HTMLInputElement).checked]).toEqual([0, false]);
  });
});

