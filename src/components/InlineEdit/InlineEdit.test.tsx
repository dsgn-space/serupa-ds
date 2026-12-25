import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, contrast, css, press } from '../../../tools/test/vitest/helpers';
import { announcerIdle } from '../../internal/announce';
import { SerupaProvider } from '../../internal/provider';
import { DescriptionItem, DescriptionList } from '../DescriptionList/DescriptionList';
import { Dialog } from '../Dialog/Dialog';
import { Field } from '../Field/Field';
import { Input } from '../Input/Input';
import { InlineEdit } from './InlineEdit';

const root = (id: string) => document.getElementById(id) as HTMLDivElement;
const view = (id: string) => root(id).querySelector(':scope > :is(button, span):first-child') as HTMLElement;
// The words shown: the view's own span (the hidden words are VisuallyHidden, the pencil an Icon).
const TEXT = ':scope > span:not([data-component]):not([data-icon])';
const input = (id: string) => root(id).querySelector<HTMLInputElement>('input');
const said = () => document.querySelector<HTMLElement>('[data-srp-announcer]')!.textContent;
const Box = ({ children }: { children: React.ReactNode }) => <div style={{ width: '320px', display: 'grid', gap: '12px', background: 'var(--bg-raised)' }}>{children}</div>;

function Controlled({ calls }: { calls: string[] }) {
  const [v, setV] = React.useState('Apollo');
  return <><InlineEdit id="ctl" label="Project name" value={v} onValueChange={(n) => { calls.push(n); setV(n); }} /><output id="ctl-out">{v}</output></>;
}

describe('InlineEdit', () => {
  test('pressed: the text button fills one step past its hover while held, as a List or Sidebar row does', async () => {
    await render(<InlineEdit label="Project name" value="Atlas" onValueChange={() => {}} />);
    const view = document.querySelector<HTMLButtonElement>('button')!;
    await userEvent.hover(view); await expect.poll(() => getComputedStyle(view).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    const hover = getComputedStyle(view).backgroundColor;
    const probe = document.createElement('span'); probe.style.background = 'var(--fill)'; document.body.append(probe); const want = getComputedStyle(probe).backgroundColor; probe.remove();
    await press(view, () => { expect(getComputedStyle(view).backgroundColor).toBe(want); expect(want).not.toBe(hover); });
  });

  test('switching to another window or tab mid-edit keeps the field open and saves nothing; leaving it then saves (L8E25)', async () => {
    const saved: string[] = [];
    await render(<><InlineEdit id="wb" label="Name" defaultValue="Atlas" onValueChange={(v) => saved.push(v)} /><button id="wbn">Next</button></>);
    await userEvent.click(view('wb'));
    await expect.poll(() => document.activeElement).toBe(input('wb'));
    await userEvent.keyboard('Atlas 2');
    // The window losing focus: the field gets blur (focusout) and stays document.activeElement.
    input('wb')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    input('wb')!.dispatchEvent(new FocusEvent('blur'));
    await new Promise((r) => setTimeout(r, 30));
    expect([!!input('wb'), saved]).toEqual([true, []]);
    await userEvent.click(document.getElementById('wbn')!);
    await expect.poll(() => input('wb')).toBeNull();
    expect(saved).toEqual(['Atlas 2']);
  });

  test('inside a shadow root, switching windows mid-edit keeps the field open too, and an Enter whose check settles later puts focus back on the button (GR95)', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    const saved: string[] = [];
    const pending: Array<(m: string | null) => void> = [];
    try {
      await render(<InlineEdit id="sh" label="Name" defaultValue="Atlas" onValueChange={(v) => saved.push(v)} validate={() => new Promise<string | null>((res) => { pending.push(res); })} />, { container: inner });
      const sr = host.shadowRoot!, field = () => sr.querySelector<HTMLInputElement>('input');
      sr.querySelector<HTMLElement>('button')!.click();
      await expect.poll(() => sr.activeElement?.tagName).toBe('INPUT');
      await userEvent.keyboard('Atlas 2');
      field()!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      field()!.dispatchEvent(new FocusEvent('blur'));
      await new Promise((r) => setTimeout(r, 30));
      expect([!!field(), pending.length]).toEqual([true, 0]);
      await userEvent.keyboard('{Enter}');
      pending[0]!(null);
      await expect.poll(() => field()).toBeNull();
      await expect.poll(() => sr.activeElement?.tagName).toBe('BUTTON');
      expect(saved).toEqual(['Atlas 2']);
    } finally { host.remove(); }
  });

  test('the text in a button named "label: text, Edit"; a click opens an Input named by label with the text selected; ref and props reach the outer div', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Box><InlineEdit id="a" ref={ref} className="extra" data-x="y" label="Project name" defaultValue="Apollo" /></Box>);
    const b = view('a');
    expect([b.tagName, b.getAttribute('type'), b.textContent, root('a').dataset.state, root('a').dataset.component, ref.current === root('a'), root('a').className, root('a').dataset.x])
      .toEqual(['BUTTON', 'button', 'Project name: Apollo, Edit', 'viewing', 'inline-edit', true, 'srp-inline-edit srp-inline-edit--size-md extra', 'y']);
    expect(css(b.querySelector(TEXT)).position).not.toBe('absolute');
    await userEvent.click(b);
    const i = input('a')!;
    expect([root('a').dataset.state, document.activeElement === i, i.getAttribute('aria-label'), i.value, i.selectionStart, i.selectionEnd]).toEqual(['editing', true, 'Project name', 'Apollo', 0, 6]);
  });

  test('Enter saves and puts focus back on the button; Escape puts the text back; both from the keyboard alone', async () => {
    const calls: string[] = [], cancels: number[] = [];
    await render(<Box><InlineEdit id="k" label="Name" defaultValue="Apollo" onValueChange={(v) => calls.push(v)} onCancel={() => cancels.push(1)} /></Box>);
    view('k').focus();
    await userEvent.keyboard('{Enter}');
    expect(document.activeElement).toBe(input('k'));
    await userEvent.keyboard('{Control>}a{/Control}Artemis{Enter}');
    expect([input('k'), document.activeElement === view('k'), view('k').textContent, calls]).toEqual([null, true, 'Name: Artemis, Edit', ['Artemis']]);
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Control>}a{/Control}Gemini{Escape}');
    expect([input('k'), document.activeElement === view('k'), view('k').textContent, calls, cancels]).toEqual([null, true, 'Name: Artemis, Edit', ['Artemis'], [1]]);
  });

  test('leaving the field saves, once, without taking focus back; an unchanged text calls nothing', async () => {
    const calls: string[] = [];
    await render(<Box><InlineEdit id="b" label="Name" defaultValue="Apollo" onValueChange={(v) => calls.push(v)} /><button id="next">Next</button></Box>);
    await userEvent.click(view('b'));
    await userEvent.fill(input('b')!, 'Apollo 11');
    await userEvent.click(document.getElementById('next')!);
    expect([input('b'), document.activeElement?.id, view('b').textContent, calls]).toEqual([null, 'next', 'Name: Apollo 11, Edit', ['Apollo 11']]);
    await userEvent.click(view('b'));
    await userEvent.keyboard('{Enter}');
    expect(calls).toEqual(['Apollo 11']);
  });

  test('keyboard table: Tab leaves the field, which saves (FH1)', async () => {
    const calls: string[] = [];
    await render(<Box><InlineEdit id="kt" label="Name" defaultValue="Apollo" onValueChange={(v) => calls.push(v)} /><button id="kt-next">Next</button></Box>);
    view('kt').focus();
    await userEvent.keyboard('{Enter}{Control>}a{/Control}Orion');
    await userEvent.tab();
    expect([input('kt'), document.activeElement?.id, view('kt').textContent, calls]).toEqual([null, 'kt-next', 'Name: Orion, Edit', ['Orion']]);
  });

  test('controlled: value and onValueChange', async () => {
    const calls: string[] = [];
    await render(<Controlled calls={calls} />);
    await userEvent.click(view('ctl'));
    await userEvent.fill(input('ctl')!, 'Artemis');
    await userEvent.keyboard('{Enter}');
    expect([calls, document.getElementById('ctl-out')!.textContent, view('ctl').textContent]).toEqual([['Artemis'], 'Artemis', 'Project name: Artemis, Edit']);
  });

  test('validate: an error keeps the field open, invalid and described by the message; typing clears it; a valid text saves', async () => {
    const calls: string[] = [];
    await render(<Box><InlineEdit id="v" label="Slug" defaultValue="apollo" onValueChange={(x) => calls.push(x)} validate={(x) => (x.includes(' ') ? 'Use dashes instead of spaces.' : null)} /></Box>);
    await userEvent.click(view('v'));
    await userEvent.fill(input('v')!, 'apollo plan');
    await userEvent.keyboard('{Enter}');
    const i = input('v')!, err = root('v').querySelector(':scope > div[id]')!;
    expect([i.getAttribute('aria-invalid'), i.getAttribute('aria-describedby') === err.id, err.textContent, document.activeElement === i, calls]).toEqual(['true', true, 'Use dashes instead of spaces.', true, []]);
    await userEvent.fill(i, 'apollo-plan');
    expect([i.hasAttribute('aria-invalid'), root('v').querySelector('[data-icon="error"]')]).toEqual([false, null]);
    await userEvent.keyboard('{Enter}');
    expect([input('v'), calls]).toEqual([null, ['apollo-plan']]);
  });

  test('a failed save is said, since focus stays in the field and its description isn\'t read again; each try is said, even with the same words', async () => {
    await render(<Box><InlineEdit id="va" label="Slug" defaultValue="apollo" validate={(x) => (x.includes(' ') ? 'Use dashes instead of spaces.' : null)} /></Box>);
    await userEvent.click(view('va'));
    await userEvent.fill(input('va')!, 'apollo plan');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => announcerIdle() && said()).toBe('Use dashes instead of spaces.');
    document.querySelector<HTMLElement>('[data-srp-announcer]')!.textContent = '';
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => announcerIdle() && said()).toBe('Use dashes instead of spaces.');
  });

  test('leaving the field with a failing text keeps it open with the message, says it, and leaves focus where it went', async () => {
    const calls: string[] = [];
    await render(<Box><InlineEdit id="vb" label="Slug" defaultValue="apollo" onValueChange={(x) => calls.push(x)} validate={(x) => (x.includes(' ') ? 'Use dashes instead of spaces.' : null)} /><button id="vb-next">Next</button></Box>);
    await userEvent.click(view('vb'));
    await userEvent.fill(input('vb')!, 'apollo plan');
    await userEvent.click(document.getElementById('vb-next')!);
    const i = input('vb')!;
    expect([document.activeElement?.id, i.value, i.getAttribute('aria-invalid'), document.getElementById(i.getAttribute('aria-describedby')!)!.textContent, calls])
      .toEqual(['vb-next', 'apollo plan', 'true', 'Use dashes instead of spaces.', []]);
    await expect.poll(() => announcerIdle() && said()).toBe('Use dashes instead of spaces.');
  });

  test('validate can return a Promise: busy until it settles, only the latest check counts, Escape drops it', async () => {
    const calls: string[] = [];
    const pending: Array<(m: string | null) => void> = [];
    const check = () => new Promise<string | null>((res) => { pending.push(res); });
    await render(<Box><InlineEdit id="vp" label="Slug" defaultValue="apollo" onValueChange={(x) => calls.push(x)} validate={check} /></Box>);
    await userEvent.click(view('vp'));
    await userEvent.fill(input('vp')!, 'taken');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => input('vp')!.getAttribute('aria-busy')).toBe('true');
    pending[0]!('That slug is taken.');
    await expect.poll(() => input('vp')!.getAttribute('aria-invalid')).toBe('true');
    expect([input('vp')!.hasAttribute('aria-busy'), document.getElementById(input('vp')!.getAttribute('aria-describedby')!)!.textContent, calls]).toEqual([false, 'That slug is taken.', []]);
    await expect.poll(() => announcerIdle() && said()).toBe('That slug is taken.');
    // A check whose text was edited since doesn't count.
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('-2');
    pending[1]!(null);
    await new Promise((r) => setTimeout(r, 50));
    expect([input('vp')!.value, input('vp')!.hasAttribute('aria-busy'), calls]).toEqual(['taken-2', false, []]);
    await userEvent.keyboard('{Enter}');
    pending[2]!(null);
    await expect.poll(() => input('vp')).toBe(null);
    expect([calls, document.activeElement === view('vp'), view('vp').textContent]).toEqual([['taken-2'], true, 'Slug: taken-2, Edit']);
    // Escape while a check runs puts the text back, and its answer is ignored.
    await userEvent.keyboard(' ');
    await userEvent.fill(input('vp')!, 'later');
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{Escape}');
    pending[3]!(null);
    await new Promise((r) => setTimeout(r, 50));
    expect([input('vp'), calls, view('vp').textContent]).toEqual([null, ['taken-2'], 'Slug: taken-2, Edit']);
  });

  test('Enter with an async validate, then Tab away while it runs: the save goes through and focus stays where the person went (GD3)', async () => {
    const calls: string[] = [];
    let done: (m: string | null) => void = () => {};
    await render(<Box><InlineEdit id="vt" label="Slug" defaultValue="apollo" onValueChange={(x) => calls.push(x)} validate={() => new Promise<string | null>((res) => { done = res; })} /><button id="vt-next">Next</button></Box>);
    await userEvent.click(view('vt'));
    await userEvent.fill(input('vt')!, 'apollo-2');
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement?.id).toBe('vt-next');
    done(null);
    await expect.poll(() => input('vt')).toBe(null);
    await new Promise((r) => setTimeout(r, 50));
    expect([calls, document.activeElement?.id]).toEqual([['apollo-2'], 'vt-next']);
  });

  test('controlled editing closed and opened again while a check runs: the old check\'s answer saves nothing and closes nothing', async () => {
    const calls: string[] = [];
    let done: (m: string | null) => void = () => {};
    function Page() {
      const [editing, setEditing] = React.useState(false);
      return <Box><InlineEdit id="ce" label="Slug" defaultValue="apollo" editing={editing} onEditingChange={setEditing} onValueChange={(x) => calls.push(x)} validate={() => new Promise<string | null>((res) => { done = res; })} />
        <button id="ce-toggle" type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setEditing((x) => !x)}>Toggle</button></Box>;
    }
    await render(<Page />);
    await userEvent.click(view('ce'));
    await userEvent.fill(input('ce')!, 'apollo-2');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => input('ce')!.getAttribute('aria-busy')).toBe('true');
    await userEvent.click(document.getElementById('ce-toggle')!);   // closed from outside
    await expect.poll(() => input('ce')).toBe(null);
    await userEvent.click(document.getElementById('ce-toggle')!);   // and opened again
    await expect.poll(() => input('ce')).not.toBe(null);
    done(null);
    await new Promise((r) => setTimeout(r, 50));
    expect([calls, input('ce') != null, input('ce')!.getAttribute('aria-busy')]).toEqual([[], true, null]);
  });

  test('an empty value with no placeholder shows its pencil, so the button can be found (GD4); with text or a placeholder the pencil waits for hover or focus', async () => {
    await render(<Box><InlineEdit id="eb" label="Notes" defaultValue="" /><InlineEdit id="ep" label="Notes" defaultValue="" placeholder="Add notes" /><InlineEdit id="et" label="Notes" defaultValue="Ready" /></Box>);
    // The pencil is the button's last child.
    const pencil = (id: string) => css(view(id).lastElementChild).opacity;
    expect([pencil('eb'), pencil('ep'), pencil('et')]).toEqual(['1', '0', '0']);
  });

  test('validate\'s Promise rejected: the field stays open with the text, not busy and with no message', async () => {
    const calls: string[] = [];
    await render(<Box><InlineEdit id="vr" label="Slug" defaultValue="apollo" onValueChange={(x) => calls.push(x)} validate={() => Promise.reject(new Error('offline'))} /></Box>);
    await userEvent.click(view('vr'));
    await userEvent.fill(input('vr')!, 'gemini');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => input('vr')!.hasAttribute('aria-busy')).toBe(false);
    expect([input('vr')!.value, input('vr')!.hasAttribute('aria-invalid'), calls]).toEqual(['gemini', false, []]);
  });

  test('Escape inside a Dialog cancels the edit and leaves the dialog open', async () => {
    const asks: boolean[] = [];
    await render(<Dialog open title="Rename" onOpenChange={(o) => asks.push(o)}><InlineEdit id="d" label="Name" defaultValue="Apollo" /></Dialog>);
    await userEvent.click(view('d'));
    await userEvent.keyboard('{Escape}');
    expect([input('d'), asks]).toEqual([null, []]);
  });

  test('editing and onEditingChange (controlled); disabled and readOnly show the text without a button; placeholder when empty', async () => {
    const changes: boolean[] = [];
    await render(<SerupaProvider labels={{ edit: 'Ubah' }}><Box>
      <InlineEdit id="e" label="Name" defaultValue="Apollo" editing onEditingChange={(x) => changes.push(x)} />
      <InlineEdit id="dis" label="Name" defaultValue="Apollo" disabled />
      <InlineEdit id="ro" label="Name" defaultValue="Apollo" readOnly />
      <InlineEdit id="ph" label="Description" placeholder="Add a description" />
    </Box></SerupaProvider>);
    expect([root('e').dataset.state, document.activeElement === input('e')]).toEqual(['editing', true]);
    await userEvent.keyboard('{Enter}');
    expect([changes, root('e').dataset.state]).toEqual([[false], 'editing']);
    expect([view('dis').tagName, view('dis').textContent, view('ro').tagName, root('ro').querySelector('button')]).toEqual(['SPAN', 'Apollo', 'SPAN', null]);
    // The placeholder is the text the button shows, muted: a different color from a value's text.
    const shown = (id: string, t: string) => [...view(id).querySelectorAll('span')].find((s) => s.textContent === t)!;
    expect([view('ph').textContent, getComputedStyle(shown('ph', 'Add a description')).color !== getComputedStyle(shown('ro', 'Apollo')).color]).toEqual(['Description: Add a description, Ubah', true]);
  });

  test('opened by the editing prop: the field starts from the current text, not a draft from before or the text at first (L8E53)', async () => {
    let set: (e: { editing: boolean; value: string }) => void = () => {};
    function Own() {
      const [s, setS] = React.useState({ editing: false, value: 'Apollo' });
      set = setS;
      return <InlineEdit id="op" label="Name" value={s.value} editing={s.editing} onEditingChange={(editing) => setS((x) => ({ ...x, editing }))} validate={(v) => (v ? null : 'Required')} />;
    }
    await render(<Own />);
    set({ editing: true, value: 'Gemini' });
    await expect.poll(() => input('op')?.value).toBe('Gemini');
    await userEvent.clear(input('op')!);
    await userEvent.keyboard('{Enter}');
    expect([root('op').textContent, input('op')!.getAttribute('aria-invalid')]).toEqual(['Required', 'true']);
    // Closed from outside (a Menu's Rename again, say), with the empty draft and its error still there.
    set({ editing: false, value: 'Gemini' });
    await expect.poll(() => input('op')).toBe(null);
    set({ editing: true, value: 'Mercury' });
    await expect.poll(() => input('op')?.value).toBe('Mercury');
    expect([root('op').textContent, input('op')!.getAttribute('aria-invalid')]).toEqual(['', null]);
  });

  test('opening moves nothing: the button and the field have the same height at sm, md and lg, and the text starts at the same x', async () => {
    const out: string[] = [];
    await render(<Box>{(['sm', 'md', 'lg'] as const).map((s) => <InlineEdit key={s} id={'s-' + s} size={s} label="Name" defaultValue="Apollo" />)}</Box>);
    for (const size of ['sm', 'md', 'lg'] as const) {
      const b = view('s-' + size).getBoundingClientRect(), x = (view('s-' + size).querySelector(TEXT) as HTMLElement).getBoundingClientRect().left;
      await userEvent.click(view('s-' + size));
      const box = input('s-' + size)!.parentElement!.getBoundingClientRect(), fx = input('s-' + size)!.getBoundingClientRect().left;
      out.push(`${size} ${Math.round(b.height)} ${Math.round(box.height)} ${Math.round(x - fx)}`);
      await userEvent.keyboard('{Escape}');
    }
    expect(out).toEqual(['sm 24 24 0', 'md 32 32 0', 'lg 44 44 0']);
  });

  test('contrast: the text keeps 4.5:1 and the placeholder 3:1, as in an Input, on the page and on the hover background, in every theme', async () => {
    await render(<Box><InlineEdit id="c" label="Name" defaultValue="Apollo" /><InlineEdit id="cp" label="Name" placeholder="Add a name" /><div id="hover-bg" style={{ background: 'var(--fill-secondary)' }} /></Box>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
      const page = css(root('c').parentElement).backgroundColor, hover = css(document.getElementById('hover-bg')).backgroundColor;
      for (const [id, need] of [['c', 4.5], ['cp', 3]] as const) {
        const fg = css(view(id).querySelector(TEXT)).color;
        { const r = contrast(fg, page); if (r < need) low.push(`${th} ${id} on page ${r.toFixed(2)}`); }
        // Under the pointer the placeholder steps to text-muted-shaded, read from the hovered button itself.
        await userEvent.hover(view(id));
        await expect.poll(() => css(view(id)).backgroundColor).toBe(hover);
        const on = css(view(id).querySelector(TEXT)).color, r = contrast(on, hover);
        if (r < need) low.push(`${th} ${id} on hover ${r.toFixed(2)}`);
        await userEvent.unhover(view(id));
      }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('its error is a Field error\'s size, 12px, with the icon centered on the first line, at every size (GR392)', async () => {
    await render(<><Field label="Name" error="Name is required"><Input /></Field>
      {(['sm', 'md', 'lg'] as const).map((sz) => <InlineEdit key={sz} id={'gr392-' + sz} size={sz} label="Slug" defaultValue="apollo" validate={() => 'Use letters only'} />)}</>);
    const look = (e: Element) => [css(e).fontSize, css(e).lineHeight, css(e).gap, Math.round(e.querySelector('[data-icon]')!.getBoundingClientRect().height)];
    const want = look(document.querySelector('[data-icon="error"]')!.parentElement!), got: string[] = [];   // the Field's, the only error so far
    for (const sz of ['sm', 'md', 'lg']) {
      await userEvent.click(root('gr392-' + sz).querySelector('button')!);
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => root('gr392-' + sz).querySelector('[data-icon="error"]')).not.toBeNull();
      const e = root('gr392-' + sz).querySelector('[data-icon="error"]')!.parentElement!;
      if (JSON.stringify(look(e)) !== JSON.stringify(want)) got.push(sz + ' ' + look(e).join(' '));
      await userEvent.keyboard('{Escape}');
    }
    expect([want[0], got]).toEqual(['12px', []]);
  });

  test('an error with one long word stays inside the field (GR392)', async () => {
    await render(<div style={{ width: 160 }}><InlineEdit id="lw" label="Slug" defaultValue="apollo" validate={() => 'Zeichenbeschraenkungsueberschreitungsfehlermeldung'} /></div>);
    await userEvent.click(root('lw').querySelector('button')!);
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => root('lw').querySelector('[data-icon="error"]')).not.toBeNull();
    const e = root('lw').querySelector('[data-icon="error"]')!.parentElement!;
    expect(e.scrollWidth).toBeLessThanOrEqual(e.clientWidth);
  });

  test('no errors or warnings while rendering', async () => {
    const error = vi.spyOn(console, 'error'), warn = vi.spyOn(console, 'warn');
    await render(<InlineEdit label="Name" defaultValue="Apollo" />);
    expect([error.mock.calls, warn.mock.calls]).toEqual([[], []]);
    error.mockRestore(); warn.mockRestore();
  });
  test('autoFocus focuses the edit button, not the wrapper', async () => {
    await render(<><InlineEdit id="ia" label="Name" defaultValue="Apollo" autoFocus /></>);
    await expect.poll(() => document.activeElement).toBe(view('ia'));
    expect(root('ia').hasAttribute('autofocus')).toBe(false);
  });

  test('autoFocus with editing: the field takes focus', async () => {
    await render(<InlineEdit id="ib" label="Name" defaultValue="Apollo" editing autoFocus />);
    await expect.poll(() => document.activeElement).toBe(input('ib'));
  });

});

test('as a value in a DescriptionList, its text starts where a plain value does and its row is as tall as a plain one', async () => {
  await render(<div style={{ width: '480px' }}><DescriptionList>
    <DescriptionItem term="Name"><InlineEdit id="dl-ie" label="Name" defaultValue="Website redesign" /></DescriptionItem>
    <DescriptionItem term="Owner"><span id="dl-plain">Ana Lima</span></DescriptionItem>
  </DescriptionList></div>);
  const text = view('dl-ie').querySelector<HTMLElement>(TEXT)!.getBoundingClientRect(), plain = document.getElementById('dl-plain')!.getBoundingClientRect();
  const row = (el: Element) => el.closest('dd')!.getBoundingClientRect().height;
  expect([Math.round(text.left), Math.round(row(root('dl-ie')))]).toEqual([Math.round(plain.left), Math.round(row(document.getElementById('dl-plain')!))]);
});

describe('bug hunt s5', () => {
  test('disabled mid-edit, then turned back on: the field doesn\'t reopen by itself and take focus', async () => {
    const changes: boolean[] = [];
    const ui = (disabled: boolean) => <><InlineEdit id="dm" label="Name" defaultValue="Atlas" disabled={disabled} onEditingChange={(on) => changes.push(on)} /><button id="dmn">Next</button></>;
    const { rerender } = await render(ui(false));
    await userEvent.click(view('dm'));
    await expect.poll(() => input('dm')).not.toBeNull();
    await rerender(ui(true));
    await expect.poll(() => input('dm')).toBeNull();
    document.getElementById('dmn')!.focus();
    await rerender(ui(false));
    await new Promise((r) => setTimeout(r, 100));
    expect([input('dm') === null, document.activeElement && document.activeElement.id]).toEqual([true, 'dmn']);
  });
});

describe('bug hunt s5 (controlled editing)', () => {
  test('editing held open by its parent after a save: a second edit is saved when the field is left', async () => {
    const saved: string[] = [];
    await render(<><InlineEdit id="held" label="Name" defaultValue="Atlas" editing onEditingChange={() => {}} onValueChange={(v) => saved.push(v)} /><button id="heldn">Next</button></>);
    await expect.poll(() => input('held')).not.toBeNull();
    await userEvent.fill(input('held')!, 'Apollo');
    await userEvent.keyboard('{Enter}');
    await userEvent.fill(input('held')!, 'Gemini');
    await userEvent.click(document.getElementById('heldn')!);
    expect(saved).toEqual(['Apollo', 'Gemini']);
  });
});

describe('InlineEdit: Gemini, 25 December', () => {
  const box = (id: string) => document.getElementById(id) as HTMLDivElement;
  const view = (id: string) => box(id).querySelector(':scope > :is(button, span):first-child') as HTMLElement;
  const input = (id: string) => box(id).querySelector<HTMLInputElement>('input');

  test('BUG-002: Enter again while a check of the same text runs asks validate once', async () => {
    const calls: string[] = [];
    let answer!: (v: React.ReactNode) => void;
    const validate = (v: string) => { calls.push(v); return new Promise<React.ReactNode>((r) => { answer = r; }); };
    await render(<SerupaProvider locale="en-US"><InlineEdit id="g-ie1" label="Name" defaultValue="Atlas" validate={validate} /></SerupaProvider>);
    await userEvent.click(view('g-ie1'));
    await expect.poll(() => input('g-ie1')).not.toBeNull();
    await userEvent.fill(input('g-ie1')!, 'Apollo');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => input('g-ie1')?.getAttribute('aria-busy')).toBe('true');
    await userEvent.keyboard('{Enter}');
    answer(null);
    await expect.poll(() => input('g-ie1')).toBeNull();
    expect(calls).toEqual(['Apollo']);
  });

  test('BUG-003: closed later by the editing prop, it leaves focus where someone went', async () => {
    const ui = (editing: boolean) => <SerupaProvider locale="en-US"><InlineEdit id="g-ie2" label="Name" defaultValue="Atlas" editing={editing} onEditingChange={() => {}} /><button id="g-ie2-other">Other</button></SerupaProvider>;
    const { rerender } = await render(ui(true));
    await expect.poll(() => input('g-ie2')).not.toBeNull();
    await userEvent.keyboard('{Enter}');
    const other = document.getElementById('g-ie2-other')!;
    other.focus();
    await rerender(ui(false));
    await expect.poll(() => input('g-ie2')).toBeNull();
    expect(document.activeElement).toBe(other);
  });
});
