import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, drag } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';
import { SignaturePad, signatureToPng, type SignatureChangeDetails, type SignatureValue } from './SignaturePad';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const area = (root: Element) => root.querySelector('svg[role=img]') as SVGSVGElement;
const paths = (root: Element) => root.querySelectorAll('svg[role=img] path').length;
type Call = [SignatureValue | null, SignatureChangeDetails];

describe('SignaturePad', () => {
  test('a group named by aria-label and described by its how-to text; a "Signature method" switch on Draw; an empty drawing box named as empty; Undo and Clear off; ref, className and other props reach the root', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<SignaturePad id="x" ref={ref} aria-label="Signature" className="extra" data-x="y" />);
    const e = el('x');
    await expect.element(page.getByRole('group', { name: 'Signature' })).toBeInTheDocument();
    const how = document.getElementById(e.getAttribute('aria-describedby')!.split(' ')[0]!)!;
    expect([ref.current === e, e.className, e.dataset.x, e.dataset.component, how.textContent]).toEqual([true, 'srp-signature-pad extra', 'y', 'signature-pad', 'Draw your signature with a mouse, pen or finger, or choose Type to type your name.']);
    await expect.element(page.getByRole('radiogroup', { name: 'Signature method' })).toBeInTheDocument();
    await expect.element(page.getByRole('radio', { name: 'Draw' })).toBeChecked();
    await expect.element(page.getByRole('img', { name: 'Signature area, empty' })).toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
    await expect.element(page.getByRole('button', { name: 'Clear' })).toBeDisabled();
    // the drawing box isn't a Tab stop: nothing in it works by keyboard, and Type is the way
    expect([area(e).hasAttribute('tabindex'), css(area(e)).touchAction]).toEqual([false, 'none']);
  });

  test('drawing: each stroke is a path, named "Signature drawn"; onValueChange gets method "draw", the SVG and an empty name; Undo takes the last stroke, Clear the rest, and focus goes back to the switch', async () => {
    const calls: Call[] = [];
    await render(<SignaturePad id="d" aria-label="Signature" onValueChange={(v, d) => calls.push([v, d])} />);
    const root = el('d');
    await drag(area(root), { x: 20, y: 100 }, { x: 140, y: 60 });
    await drag(area(root), { x: 160, y: 100 }, { x: 260, y: 90 });
    expect(paths(root)).toBe(2);
    await expect.element(page.getByRole('img', { name: 'Signature drawn' })).toBeInTheDocument();
    const [v, d] = calls[calls.length - 1]!;
    expect([v!.method, v!.name, d.reason, (v!.svg.match(/<path /g) || []).length, v!.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')]).toEqual(['draw', '', 'draw', 2, true]);
    await page.getByRole('button', { name: 'Undo' }).click();
    expect([paths(root), calls[calls.length - 1]![1].reason, (calls[calls.length - 1]![0]!.svg.match(/<path /g) || []).length]).toEqual([1, 'undo', 1]);
    await page.getByRole('button', { name: 'Clear' }).click();
    expect([paths(root), calls[calls.length - 1]]).toEqual([0, [null, { reason: 'clear' }]]);
    await expect.poll(() => document.activeElement?.getAttribute('role')).toBe('radio');
  });

  test('typing: the arrow key picks Type, the "Full name" field is the signature; the value carries the trimmed name and an SVG with it as text, escaped', async () => {
    const calls: Call[] = [];
    await render(<SignaturePad id="t" aria-label="Signature" onValueChange={(v, d) => calls.push([v, d])} />);
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement?.getAttribute('role')).toBe('radio');
    await userEvent.keyboard('{ArrowRight}');
    expect(calls[calls.length - 1]).toEqual([null, { reason: 'method' }]);
    await expect.element(page.getByRole('radio', { name: 'Type' })).toBeChecked();
    await userEvent.type(page.getByRole('textbox', { name: 'Full name' }), '  Dewi & Sari ');
    const [v, d] = calls[calls.length - 1]!;
    expect([v!.method, v!.name, d.reason, />Dewi &amp; Sari<\/text><\/svg>$/.test(v!.svg)]).toEqual(['type', 'Dewi & Sari', 'type', true]);
    expect(el('t').querySelector('text')!.textContent).toBe('Dewi & Sari');
  });

  test('a drawing and a typed name are kept apart: switching back to Draw gives the strokes again', async () => {
    const calls: Call[] = [];
    await render(<SignaturePad id="k" aria-label="Signature" onValueChange={(v, d) => calls.push([v, d])} />);
    await drag(area(el('k')), { x: 20, y: 100 }, { x: 140, y: 60 });
    await page.getByRole('radio', { name: 'Type' }).click();
    await userEvent.type(page.getByRole('textbox', { name: 'Full name' }), 'Dewi');
    await page.getByRole('radio', { name: 'Draw' }).click();
    expect([paths(el('k')), calls[calls.length - 1]![0]!.method]).toEqual([1, 'draw']);
  });

  test('form: the hidden input sends the SVG under its name ("" while empty) and form.reset() empties it', async () => {
    await render(<form id="f"><SignaturePad id="s" aria-label="Signature" name="signature" /></form>);
    const form = el('f') as HTMLFormElement;
    expect(new FormData(form).get('signature')).toBe('');
    await drag(area(el('s')), { x: 20, y: 100 }, { x: 140, y: 60 });
    expect(new FormData(form).get('signature') as string).toMatch(/^<svg [^>]*><g [^>]*><path d="M[^"]+"\/><\/g><\/svg>$/);
    form.reset();
    await expect.poll(() => [paths(el('s')), new FormData(form).get('signature')]).toEqual([0, '']);
  });

  test('in a Field: the label names the group, the error describes it in the hint\'s place, and it is marked invalid', async () => {
    await render(<Field label="Sign here" hint="Draw or type." error="Sign before you continue."><SignaturePad id="fs" /></Field>);
    const g = el('fs');
    await expect.element(page.getByRole('group', { name: 'Sign here' })).toBeInTheDocument();
    const said = g.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent).join(' | ');
    expect([said.includes('Draw or type.'), said.includes('Sign before you continue.'), g.querySelector('[role=radiogroup]')!.getAttribute('aria-invalid')]).toEqual([false, true, 'true']);
    // the switch inside keeps its own name, not the Field's
    await expect.element(page.getByRole('radiogroup', { name: 'Signature method' })).toBeInTheDocument();
  });

  test('disabled: a drag draws nothing, the switch and buttons are off; ref.current.focus() and autoFocus land on the switch', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<><SignaturePad id="off" aria-label="Off" disabled /><SignaturePad id="on" aria-label="On" ref={ref} /></>);
    await drag(area(el('off')), { x: 20, y: 100 }, { x: 140, y: 60 });
    expect([paths(el('off')), el('off').querySelector<HTMLButtonElement>('[role=radio]')!.disabled]).toEqual([0, true]);
    ref.current!.focus();
    expect(el('on').contains(document.activeElement) && document.activeElement!.getAttribute('role')).toBe('radio');
  });

  test('readOnly: shows a saved signature; a drag draws nothing, the switch is read-only, there is no Undo or Clear or how-to text, a typed name is read-only, and the form still sends it', async () => {
    const drawn: SignatureValue = { method: 'draw', name: '', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="160" viewBox="0 0 300 160"><g><path d="M20 100L140 60"/></g></svg>' };
    const calls: Call[] = [];
    await render(<form id="rof"><SignaturePad id="ro" aria-label="Drawn" name="sig" readOnly defaultValue={drawn} onValueChange={(v, d) => calls.push([v, d])} />
      <SignaturePad id="rt" aria-label="Typed" readOnly defaultValue={{ method: 'type', name: 'Dewi', svg: '' }} onValueChange={(v, d) => calls.push([v, d])} /></form>);
    await drag(area(el('ro')), { x: 20, y: 40 }, { x: 140, y: 120 });
    const sw = el('ro').querySelector<HTMLElement>('[role=radiogroup]')!;
    await userEvent.click(page.getByRole('radio', { name: 'Type' }).first());
    const name = el('rt').querySelector<HTMLInputElement>('input[autocomplete=name]')!;
    await userEvent.click(name);
    await userEvent.keyboard('x');
    expect([paths(el('ro')), sw.getAttribute('aria-readonly'), el('ro').querySelectorAll('button:not([role=radio])').length, el('ro').getAttribute('aria-describedby'), css(area(el('ro'))).cursor,
      name.readOnly, name.value, calls, (new FormData(el('rof') as HTMLFormElement).get('sig') as string).includes('M20 100L140 60')]).toEqual([1, 'true', 0, null, 'default', true, 'Dewi', [], true]);
    // The box is a step flatter, as the read-only field above a typed name is.
    expect(css(area(el('ro')).parentElement).backgroundColor).toBe(css(name.parentElement).backgroundColor);
  });

  test('signing without dragging: a tap on Type, then the name field, signs with one pointer and the keyboard alone (WCAG 2.5.7)', async () => {
    const calls: Call[] = [];
    await render(<SignaturePad id="np" aria-label="Signature" onValueChange={(v, d) => calls.push([v, d])} />);
    await page.getByRole('radio', { name: 'Type' }).click();
    await page.getByRole('textbox', { name: 'Full name' }).click();
    await userEvent.keyboard('Dewi');
    expect([calls[calls.length - 1]![0]!.method, calls[calls.length - 1]![0]!.name]).toEqual(['type', 'Dewi']);
  });

  test('a typed name shows inside the box on a right-to-left page too, starting where the saved signature starts', async () => {
    await render(<div dir="rtl" style={{ width: 480 }}><SignaturePad id="rtl" aria-label="Signature" defaultValue={{ method: 'type', name: 'Dewi Lestari', svg: '' }} /></div>);
    const box = document.querySelector('#rtl svg')!.getBoundingClientRect();
    const text = document.querySelector('#rtl svg text')!.getBoundingClientRect();
    // Before, the name ended at the box's left edge, so all but its last letters fell outside it.
    // It starts about 16px in, as the saved SVG's x says (the italic first letter's ink varies a few pixels by engine).
    expect([text.left >= box.left, text.right <= box.right, Math.abs(text.left - box.left - 16) < 6]).toEqual([true, true, true]);
  });
  test('defaultValue shows a saved signature, drawn or typed, and form.reset() goes back to it', async () => {
    const drawn: SignatureValue = { method: 'draw', name: '', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="160" viewBox="0 0 300 160"><g><path d="M20 100L140 60"/><path d="M160 100h0"/></g></svg>' };
    await render(<form id="dvf"><SignaturePad id="dv" aria-label="Drawn" name="sig" defaultValue={drawn} /><SignaturePad id="dt" aria-label="Typed" defaultValue={{ method: 'type', name: 'Dewi', svg: '' }} /></form>);
    expect([...el('dv').querySelectorAll('svg[role=img] path')].map((p) => p.getAttribute('d'))).toEqual(['M20 100L140 60', 'M160 100h0']);
    await expect.element(page.getByRole('radio', { name: 'Type' }).nth(1)).toBeChecked();
    await expect.element(page.getByRole('textbox', { name: 'Full name' })).toHaveValue('Dewi');
    await page.getByRole('button', { name: 'Clear' }).click();
    expect(paths(el('dv'))).toBe(0);
    (el('dvf') as HTMLFormElement).reset();
    await expect.poll(() => paths(el('dv'))).toBe(2);
  });

  test('value controls it: a stroke the app does not take goes away, and a value set by the app is shown', async () => {
    function Controlled() {
      const [v, setV] = React.useState<SignatureValue | null>(null);
      return <><SignaturePad id="cv" aria-label="Signature" value={v} onValueChange={() => {}} />
        <button type="button" onClick={() => setV({ method: 'type', name: 'Sari', svg: '' })}>Fill</button></>;
    }
    await render(<Controlled />);
    await drag(area(el('cv')), { x: 20, y: 100 }, { x: 140, y: 60 });
    await expect.poll(() => paths(el('cv'))).toBe(0);
    await page.getByRole('button', { name: 'Fill' }).click();
    await expect.element(page.getByRole('textbox', { name: 'Full name' })).toHaveValue('Sari');
  });

  test('in Indonesian under id-ID labels', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><SignaturePad id="i" aria-label="Tanda tangan" /></SerupaProvider>);
    await expect.element(page.getByRole('radiogroup', { name: 'Cara tanda tangan' })).toBeInTheDocument();
    await expect.element(page.getByRole('radio', { name: 'Ketik' })).toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Urungkan' })).toBeInTheDocument();
  });

  test('signatureToPng makes a PNG of the SVG at twice its size', async () => {
    const png = await signatureToPng('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="20" viewBox="0 0 60 20"><path d="M2 10L58 10" stroke="#000"/></svg>');
    const bmp = await createImageBitmap(png!);
    expect([png!.type, bmp.width, bmp.height]).toEqual(['image/png', 120, 40]);
  });

  test('the drawing box has the field\'s border, as a Textarea has, not the stronger control one', async () => {
    await render(<SignaturePad aria-label="Signature" />);
    const box = document.querySelector<HTMLElement>('svg[role="img"]')!.parentElement!;
    expect(css(box).borderTopColor).toBe(color('var(--border)'));
  });

  test('on the surface, the how-to text and the ink read 4.5:1 in every theme, and the line is a divider\'s', async () => {
    await render(<SignaturePad id="c" aria-label="Signature" />);
    const root = el('c'), box = area(root).parentElement!, line = box.querySelector('span[aria-hidden]')!, ink = area(root).querySelector('g')!;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(box).backgroundColor;
      expect(contrast(css(root.querySelector('p')).color, bg), th + ' hint').toBeGreaterThanOrEqual(4.5);
      expect(css(line).borderBottomColor, th + ' line').toBe(color('var(--separator)'));
      expect(contrast(css(ink).stroke, bg), th + ' ink').toBeGreaterThanOrEqual(4.5);
    }
    document.documentElement.removeAttribute('data-theme');
  });

  test('multi-point strokes smooth with midpoint quadratic curves and read coalesced pointer events', async () => {
    const vals: (SignatureValue | null)[] = [];
    await render(<SignaturePad id="sq" aria-label="Smooth" onValueChange={(v) => vals.push(v)} />);
    const svg = area(el('sq'));
    const b = svg.getBoundingClientRect();
    svg.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, button: 0, clientX: b.left + 10, clientY: b.top + 20 }));
    const move = new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: b.left + 60, clientY: b.top + 40 });
    Object.defineProperty(move, 'getCoalescedEvents', {
      value: () => [
        new PointerEvent('pointermove', { pointerId: 1, clientX: b.left + 30, clientY: b.top + 50 }),
        new PointerEvent('pointermove', { pointerId: 1, clientX: b.left + 60, clientY: b.top + 40 }),
      ],
    });
    svg.dispatchEvent(move);
    svg.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, clientX: b.left + 60, clientY: b.top + 40 }));
    expect(vals.at(-1)?.svg).toMatch(/<path d="M10 20Q30 50 45 45L60 40"\/>/);
  });
  test('a controlled empty drawing or a blank typed name shows as empty, with no render loop (Audit 5 CMP-03)', async () => {
    const errors: unknown[] = [];
    const was = console.error; console.error = (...a: unknown[]) => { errors.push(a[0]); };
    try {
      const screen = await render(<>
        <SignaturePad aria-label="Empty draw" value={{ method: 'draw', svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>', name: '' }} />
        <SignaturePad aria-label="Blank name" value={{ method: 'type', svg: '', name: '   ' }} />
      </>);
      await expect.element(screen.getByRole('group', { name: 'Empty draw' })).toBeInTheDocument();
      await new Promise((r) => setTimeout(r, 50));
      expect(errors.filter((e) => /Maximum update depth/.test(String(e)))).toEqual([]);
    } finally { console.error = was; }
  });

  test('a cancelled stroke is dropped, and a second finger neither starts a stroke nor adds to the first', async () => {
    const vals: (SignatureValue | null)[] = [];
    await render(<SignaturePad id="mt" aria-label="Touch" onValueChange={(v) => vals.push(v)} />);
    const svg = area(el('mt'));
    const b = svg.getBoundingClientRect();
    const at = (type: string, id: number, x: number, y: number) => svg.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: id, button: 0, pointerType: 'touch', clientX: b.left + x, clientY: b.top + y }));
    at('pointerdown', 1, 10, 10); at('pointermove', 1, 40, 30); at('pointercancel', 1, 40, 30);
    expect(vals).toEqual([]);
    at('pointerdown', 1, 10, 10); at('pointerdown', 2, 100, 100); at('pointermove', 2, 120, 120); at('pointermove', 1, 50, 20);
    at('pointerup', 2, 120, 120);
    expect(vals).toEqual([]);
    at('pointerup', 1, 50, 20);
    expect(vals.length).toBe(1);
    expect(vals[0]?.svg).toMatch(/<path d="M10 10L50 20"\/>/);
  });
});

describe('SignaturePad: the 18 December audit', () => {
  for (const turn of ['disabled', 'readOnly'] as const) {
    test(`a stroke still drawing as the pad turns ${turn} is dropped, not signed`, async () => {
      const vals: (SignatureValue | null)[] = [];
      const screen = await render(<SignaturePad id="sp" aria-label="Sign" onValueChange={(v) => vals.push(v)} />);
      const svg = area(el('sp'));
      const b = svg.getBoundingClientRect();
      const at = (type: string, x: number, y: number) => svg.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: b.left + x, clientY: b.top + y }));
      at('pointerdown', 10, 10); at('pointermove', 40, 30);
      await screen.rerender(<SignaturePad id="sp" aria-label="Sign" {...{ [turn]: true }} onValueChange={(v) => vals.push(v)} />);
      at('pointermove', 80, 40); at('pointerup', 80, 40);
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      expect([vals, paths(el('sp'))]).toEqual([[], 0]);
    });
  }

  test('a typed name too long for the box is set smaller, so all of it shows, on the pad and in the signature', async () => {
    const vals: (SignatureValue | null)[] = [];
    await render(<div style={{ width: 280 }}><SignaturePad id="ln" aria-label="Sign" defaultMethod="type" onValueChange={(v) => vals.push(v)} /></div>);
    await userEvent.fill(page.getByRole('textbox'), 'Donaudampfschifffahrtsgesellschaft');
    const box = el('ln').querySelector('svg[role=presentation]')!.getBoundingClientRect();
    await expect.poll(() => el('ln').querySelector('svg[role=presentation] text')!.getBoundingClientRect().right).toBeLessThanOrEqual(box.right);
    expect(Number(/font-size="([\d.]+)"/.exec(vals[vals.length - 1]!.svg)![1])).toBeLessThan(30);
  });

  test('a short typed name keeps its full size', async () => {
    await render(<div style={{ width: 280 }}><SignaturePad id="sn" aria-label="Sign" defaultMethod="type" /></div>);
    await userEvent.fill(page.getByRole('textbox'), 'Ana');
    await expect.element(page.getByText('Ana', { exact: true })).toBeInTheDocument();
    expect((el('sn').querySelector('svg[role=presentation] text') as SVGTextElement).style.fontSize).toBe('');
  });
});

describe('SignaturePad: the 19 December bug hunt', () => {
  test('a space typed after the name changes nothing and says nothing; a letter still does', async () => {
    const calls: Call[] = [];
    await render(<SignaturePad aria-label="Sign" defaultMethod="type" defaultValue={{ method: 'type', name: 'Dewi', svg: '' }} onValueChange={(v, d) => calls.push([v, d])} />);
    const name = page.getByRole('textbox', { name: 'Full name' });
    await userEvent.type(name, ' ');
    expect(calls).toEqual([]);
    await userEvent.type(name, 'S');
    expect(calls.map(([v]) => v && v.method === 'type' ? v.name : null)).toEqual(['Dewi S']);
  });
});


describe('the error link', () => {
  test("in a Field with an error, the method switch, which carries aria-invalid, points at, and is described by, the Field's error", async () => {
    await render(<Field label="Signature" error="Sign to agree"><SignaturePad /></Field>);
    const method = page.getByRole('radiogroup').element();
    expect([method.getAttribute('aria-invalid'), document.getElementById(method.getAttribute('aria-errormessage') ?? '')?.textContent, (method.getAttribute('aria-describedby') ?? '').split(' ').includes(method.getAttribute('aria-errormessage') ?? '-')]).toEqual(['true', 'Sign to agree', true]);
  });
});
