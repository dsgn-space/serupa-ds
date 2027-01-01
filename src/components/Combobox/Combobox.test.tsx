import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent, page } from 'vitest/browser';
import { THEMES, contrast, css, forcedColors, settle, withMotion, settled, color, press } from '../../../tools/test/vitest/helpers';
import { Combobox, type ComboboxOption, type ComboboxOptionGroup } from './Combobox';
import { Dialog } from '../Dialog/Dialog';
import * as Stories from './Combobox.stories';
import { Field } from '../Field/Field';
import { Loader } from '../Loader/Loader';
import { DEFAULT_LABELS, idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';
const modded = (t: Element, key: string) => ['ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });

const COUNTRIES: ComboboxOption[] = ['Argentina', 'Brazil', 'Canada', { value: 'ci', label: 'Côte d’Ivoire', description: 'Africa' }, { value: 'dk', label: 'Denmark', disabled: true }, 'Egypt', 'France'];
const el = (id: string) => document.getElementById(id) as HTMLInputElement;
// The parts found by role and state: the listbox's popup, the chevron (the button with aria-expanded), the × (the other
// button), the option aria-activedescendant points at, and the popup's status line.
const popOf = (id: string) => el(id).parentElement!.querySelector('[role=listbox]')!.parentElement as HTMLElement;
const toggleOf = (id: string) => el(id).parentElement!.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
const clearOf = (id: string) => el(id).parentElement!.querySelector<HTMLButtonElement>('button:not([aria-expanded])');
const activeOf = (id: string) => document.getElementById(el(id).getAttribute('aria-activedescendant')!)!;
// The popup's message rows: Loading (role=status), "No results" and "Couldn't load" (plain text: the announcer says them, GR53).
const messagesOf = (pop: Element) => [...pop.children].filter((c) => c.getAttribute('role') !== 'listbox');
const statusOf = (id: string) => messagesOf(popOf(id))[0]!;
const label = (o: Element) => o.firstElementChild!.firstElementChild!.textContent;
const st = (id: string) => {
  const i = el(id), list = i.closest('[data-component=combobox]')!.querySelector('[role=listbox]')!, pop = list.parentElement!, ad = i.getAttribute('aria-activedescendant');
  return { open: i.getAttribute('aria-expanded'), shown: !pop.hidden && pop.matches(':popover-open'), opts: [...list.querySelectorAll('[role=option]')].map(label), active: ad ? label(document.getElementById(ad)!) : null, text: i.value, focus: document.activeElement === i };
};
const selectAll = () => userEvent.keyboard('{Control>}a{/Control}');

function Countries(props: { cref?: React.Ref<HTMLInputElement> }) {
  return <div style={{ width: '320px' }}>
    <button id="before">Before</button>
    <label htmlFor="cb">Country</label>
    <Combobox id="cb" options={COUNTRIES} placeholder="Pick a country" ref={props.cref} className="extra" />
  </div>;
}
const open = async () => { el('before').focus(); await userEvent.keyboard('{Tab}{ArrowDown}'); };

describe('Combobox', () => {
  test('forced colors: the option the keyboard is on has a focus-width outline drawn inside it, so the scrolling list can\'t clip its sides (GR388)', async () => {
    await render(<Countries />);
    await open();
    const o = activeOf('cb');
    const r = await forcedColors((active) => active && [css(o).outlineStyle, css(o).outlineWidth, parseFloat(css(o).outlineOffset) < 0]);
    if (r) expect(r).toEqual(['solid', '2px', true]);
  });

  test('an option held down fills one step past the highlight (pressed), as a Menu item does', async () => {
    await render(<Countries />);
    await open();
    const o = activeOf('cb');
    expect(await press(o, () => css(o).backgroundColor)).toBe(color('var(--fill)'));
  });

  test('as the list narrows, the typed text is marked in each option, as it was matched: ignoring case and accents (185)', async () => {
    await render(<>
      <Combobox id="chl" aria-label="City" options={['Łódź', 'Kłodzko', 'Lodi', 'Paris']} />
      <Combobox id="chf" aria-label="City" options={['Łódź', 'Lodi']} filter={(o, t) => o.label.length > t.length} />
    </>);
    const marks = (id: string) => [...el(id).parentElement!.querySelectorAll('[role=option]')].map((o) => [...o.querySelectorAll('mark')].map((m) => m.textContent).join('|'));
    await userEvent.click(el('chl'));
    expect(marks('chl')).toEqual(['', '', '', '']);   // just opened: every option, nothing typed
    await userEvent.keyboard('LOD');
    await expect.poll(() => marks('chl')).toEqual(['Łód', 'łod', 'Lod']);
    expect(st('chl').opts).toEqual(['Łódź', 'Kłodzko', 'Lodi']);   // the label reads the same
    // A filter of the app's own may match on something else: nothing is marked.
    await userEvent.keyboard('{Escape}');
    await userEvent.click(el('chf'));
    await userEvent.keyboard('lo');
    await expect.poll(() => st('chf').opts).toEqual(['Łódź', 'Lodi']);
    expect(marks('chf')).toEqual(['', '']);
  });

  test('with Ctrl or ⌘ the arrows and Page keys are left to the system and the browser: closed, nothing opens; open, nothing moves (L8E35)', async () => {
    await render(<Combobox id="cmk" aria-label="Country" options={COUNTRIES} />);
    const t = document.getElementById('cmk') as HTMLInputElement;
    t.focus();
    const closed = [modded(t, 'ArrowDown'), modded(t, 'ArrowUp'), t.getAttribute('aria-expanded')];
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => t.getAttribute('aria-expanded')).toBe('true');
    const at = t.getAttribute('aria-activedescendant');
    expect([closed, modded(t, 'PageDown'), modded(t, 'ArrowDown'), t.getAttribute('aria-activedescendant') === at]).toEqual([[[false, false], [false, false], 'false'], [false, false], [false, false], true]);
  });

  test('switching to another window or tab mid-typing keeps the typed text and the value; leaving the field then puts the text back (L8E26)', async () => {
    const calls: unknown[] = [];
    await render(<><Combobox id="cwb" aria-label="Country" options={COUNTRIES} defaultValue="Brazil" onValueChange={(v) => calls.push(v)} /><button id="cwbn">Next</button></>);
    await userEvent.click(el('cwb'));
    await userEvent.clear(el('cwb'));
    await userEvent.keyboard('Arg');
    // The window losing focus: the field gets blur (focusout) and stays document.activeElement.
    el('cwb').dispatchEvent(new FocusEvent('focusout', { bubbles: true })); el('cwb').dispatchEvent(new FocusEvent('blur'));
    await new Promise((r) => setTimeout(r, 30));
    expect([el('cwb').value, document.activeElement, calls]).toEqual(['Arg', el('cwb'), []]);
    document.getElementById('cwbn')!.focus();
    await expect.poll(() => el('cwb').value).toBe('Brazil');
  });

  test('multiple: pasting a list picks every option it names (any case and accents, by label or value), says so once, and leaves what matched nothing in the field', async () => {
    const seen: string[][] = [];
    await render(<Combobox aria-label="Countries" id="pst" multiple options={COUNTRIES} defaultValue={['Brazil']} onValueChange={(v) => seen.push(v)} />);
    // Firefox gives a ClipboardEvent made in script an empty copy of the clipboardData passed in, so the paste carries it as its own.
    const paste = (text: string) => {
      const data = new DataTransfer(); data.setData('text/plain', text);
      const ev = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(ev, 'clipboardData', { value: data });
      el('pst').dispatchEvent(ev);
      return ev.defaultPrevented;
    };
    el('pst').focus();
    expect(paste('argentina; cote d’ivoire\nBrazil, Narnia,\tdk')).toBe(true);
    // Brazil was picked already; Denmark (dk) is disabled; Narnia matches nothing.
    expect(seen).toEqual([['Brazil', 'Argentina', 'ci']]);
    await expect.poll(() => el('pst').value).toBe('Narnia, dk');
    await expect.poll(() => (document.querySelector('[data-srp-announcer]') as HTMLElement).textContent).toBe('Argentina, Côte d’Ivoire added');
  });

  test('multiple: a paste with no separator, or one that matches nothing, is pasted as text; a single Combobox never splits', async () => {
    await render(<><Combobox aria-label="A" id="ps1" multiple options={COUNTRIES} /><Combobox aria-label="B" id="ps2" options={COUNTRIES} /></>);
    const paste = (id: string, text: string) => {
      const data = new DataTransfer(); data.setData('text/plain', text);
      const ev = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(ev, 'clipboardData', { value: data });
      el(id).dispatchEvent(ev);
      return ev.defaultPrevented;
    };
    expect([paste('ps1', 'Argentina'), paste('ps1', 'Narnia, Atlantis'), paste('ps2', 'Argentina, Brazil')]).toEqual([false, false, false]);
  });

  test('required with multiple: the form submits once a tag is picked and not before; it stays aria-required (L8E18)', async () => {
    const screen = await render(<form id="rq"><Combobox aria-label="Fruit" id="rm" multiple required name="fruit" options={['Apple', 'Banana']} defaultValue={['Apple']} /></form>);
    const f = () => document.getElementById('rq') as HTMLFormElement, field = () => document.getElementById('rm') as HTMLInputElement;
    expect([f().checkValidity(), field().getAttribute('aria-required')]).toEqual([true, 'true']);
    await screen.rerender(<form id="rq"><Combobox aria-label="Fruit" id="rm" multiple required name="fruit" options={['Apple', 'Banana']} value={[]} /></form>);
    expect([f().checkValidity(), field().getAttribute('aria-required')]).toEqual([false, 'true']);
  });

  test('in a Field: labelled (the listbox too), described by the error in the hint\'s place, aria-required and invalid; two on a page share no id; in a disabled fieldset it doesn\'t open and the form leaves it out', async () => {
    await render(<React.StrictMode><form id="ff">
      <Field label="Country" hint="Where you live" error="Pick one" required><Combobox options={COUNTRIES} name="country" defaultValue="Brazil" /></Field>
      <Field label="Again"><Combobox options={COUNTRIES} /></Field>
      <fieldset disabled><Combobox aria-label="Off" options={COUNTRIES} name="off" defaultValue="Canada" /></fieldset>
    </form></React.StrictMode>);
    const [a, , off] = [...document.querySelectorAll<HTMLInputElement>('input[role=combobox]')];
    const text = (ids: string | null) => (ids || '').split(' ').map((i) => document.getElementById(i)?.textContent);
    expect([a!.labels![0]!.textContent, text(a!.getAttribute('aria-describedby')), a!.getAttribute('aria-required'), a!.getAttribute('aria-invalid')])
      .toEqual(['Country*', ['Pick one'], 'true', 'true']);
    a!.focus();
    await userEvent.keyboard('{ArrowDown}');
    const lb = document.getElementById(a!.getAttribute('aria-controls')!)!;
    expect(text(lb.getAttribute('aria-labelledby'))).toEqual(['Country*']);
    await userEvent.keyboard('{Escape}');
    const ids = [...document.querySelectorAll('[id]')].map((n) => n.id);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
    await userEvent.click(off!, { force: true });
    expect([off!.getAttribute('aria-expanded'), off!.parentElement!.querySelector('button[aria-expanded]')!.matches(':disabled'), [...new FormData(document.getElementById('ff') as HTMLFormElement).keys()]])
      .toEqual(['false', true, ['country']]);
  });

  test('a role="combobox" field (aria-autocomplete list, collapsed) controlling a hidden role="listbox"; Input\'s 32px box; a chevron button out of the Tab order; ref and className', async () => {
    const ref = React.createRef<HTMLInputElement>();
    await render(<Countries cref={ref} />);
    const i = el('cb'), box = i.parentElement!, list = box.querySelector('[role=listbox]')!, toggle = toggleOf('cb');
    expect([i.getAttribute('role'), i.getAttribute('aria-expanded'), i.getAttribute('aria-autocomplete'), i.getAttribute('aria-haspopup'), i.autocomplete]).toEqual(['combobox', 'false', 'list', 'listbox', 'off']);
    // aria-controls only while the list is open, on the field and the chevron.
    expect([i.getAttribute('aria-controls'), toggle.getAttribute('aria-controls')]).toEqual([null, null]);
    expect([list.getAttribute('role'), list.parentElement!.hidden, i.labels![0]!.textContent, ref.current === i]).toEqual(['listbox', true, 'Country', true]);
    expect(box.className).toMatch(/srp-input srp-combobox.*extra/);
    expect([box.dataset.component, box.offsetHeight, toggle.getAttribute('aria-label'), toggle.tabIndex]).toEqual(['combobox', 32, 'Show options', -1]);
  });

  // QA4: on a phone the first letter typed was capitalized, so a creatable value or a free-text query kept the capital.
  test('the field has autocapitalize, autocorrect and spellcheck off; autoCapitalize is yours to set (QA4)', async () => {
    await render(<><Combobox id="cap" aria-label="Country" options={COUNTRIES} /><Combobox id="cap2" aria-label="Name" options={COUNTRIES} autoCapitalize="words" /></>);
    expect([el('cap').getAttribute('autocapitalize'), el('cap').getAttribute('autocorrect'), el('cap').spellcheck, el('cap2').getAttribute('autocapitalize')]).toEqual(['off', 'off', false, 'words']);
  });

  test('a press on the box (left icon, side padding, past the chevron) focuses the field with the caret at the end; a disabled box stays put (GG2)', async () => {
    await render(<div style={{ width: '320px' }}>
      <Combobox id="bx" size="lg" startIcon="search" options={COUNTRIES} defaultValue="Canada" aria-label="Country" />
      <Combobox id="bx-off" size="lg" startIcon="search" options={COUNTRIES} disabled aria-label="Off" />
      <button id="bx-away">away</button>
    </div>);
    const box = (id: string) => el(id).closest('[data-component=combobox]') as HTMLElement;
    const b = box('bx').getBoundingClientRect(), y = b.height / 2;
    for (const x of [2, 20, b.width - 2]) {
      el('bx-away').focus();
      await userEvent.click(box('bx'), { position: { x, y } });
      expect([x, document.activeElement === el('bx'), el('bx').selectionStart]).toEqual([x, true, 6]);
    }
    el('bx-away').focus();
    await userEvent.click(box('bx-off'), { position: { x: 4, y }, force: true });
    expect(document.activeElement).not.toBe(el('bx-off'));
  });

  test('the chevron and × names come from the labels: Indonesian under an id-ID provider, with the field\'s label', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><Field label="Negara"><Combobox id="cb-id" options={COUNTRIES} defaultValue="Brazil" clearable /></Field></SerupaProvider>);
    const names = [...el('cb-id').parentElement!.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'));
    expect(names).toEqual(['Hapus Negara', 'Tampilkan pilihan']);
  });

  test('long lists: closed, 2,000 options keep no option nodes in the page; open, only the rows in view are drawn, with full counts; the arrows reach every match (51)', async () => {
    const many = Array.from({ length: 2000 }, (_, i) => 'Option ' + i);
    await render(<div style={{ width: '320px' }}><button id="before">Before</button><Combobox id="cb" aria-label="Many" options={many} /></div>);
    const list = () => el('cb').parentElement!.querySelector('[role=listbox]')!;
    expect(list().querySelectorAll('[role=option]').length).toBe(0);
    await open();
    const rows = () => [...list().querySelectorAll('[role=option]')];
    // The rows in view are drawn once the list has read its height. Firefox and WebKit can report it (a ResizeObserver)
    // a frame after the popup opens, and drew 5 rows until then.
    await expect.poll(() => rows().length).toBeGreaterThan(5);
    const drawn = rows().length;
    expect(drawn).toBeLessThan(30);
    expect([st('cb').active, rows()[0]!.getAttribute('aria-posinset'), rows()[0]!.getAttribute('aria-setsize')]).toEqual(['Option 0', '1', '2000']);
    // No "keep typing" line: every match is in reach.
    expect(popOf('cb').textContent).not.toMatch(/Keep typing/);
    await userEvent.keyboard('{ArrowDown}');
    expect(st('cb').active).toBe('Option 1');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(st('cb').active).toBe('Option 1999');   // the arrows wrap through every match, drawing the last one
    const last = activeOf('cb');
    expect([last.getAttribute('aria-posinset'), list().scrollTop > 1000]).toEqual(['2000', true]);
    const lr = list().getBoundingClientRect(), r = last.getBoundingClientRect();
    expect(r.top >= lr.top - 1 && r.bottom <= lr.bottom + 1).toBe(true);   // scrolled into view
    expect(rows().length).toBeLessThan(30);
    await userEvent.keyboard('1999');
    await expect.poll(() => st('cb').opts).toEqual(['Option 1999']);
    expect(rows()[0]!.getAttribute('aria-setsize')).toBe('1');
    await userEvent.keyboard('{Escape}');
    expect(list().querySelectorAll('[role=option]').length).toBe(0);
  });

  test('long lists: a picked option far down is drawn, highlighted and in view when the list opens', async () => {
    const many = Array.from({ length: 500 }, (_, i) => 'Option ' + i);
    await render(<div><button id="before">Before</button><Combobox id="cb" aria-label="Many" options={many} defaultValue="Option 400" /></div>);
    await open();
    const a = activeOf('cb'), lb = el('cb').parentElement!.querySelector('[role=listbox]')!;
    expect([st('cb').active, a.getAttribute('aria-posinset')]).toEqual(['Option 400', '401']);
    await expect.poll(() => { const r = a.isConnected ? activeOf('cb').getBoundingClientRect() : null, l = lb.getBoundingClientRect(); return !!r && r.top >= l.top - 1 && r.bottom <= l.bottom + 1; }).toBe(true);
    expect(lb.querySelectorAll('[role=option]').length).toBeLessThan(30);
  });

  test('groups: options under headings, in role="group"s named after them; the arrows run through every group; a group with no match hides its heading; a disabled group\'s options can\'t be picked (185)', async () => {
    const GROUPED: Array<ComboboxOption | ComboboxOptionGroup> = [
      'Anywhere',
      { label: 'Africa', options: [{ value: 'eg', label: 'Egypt' }, { value: 'ke', label: 'Kenya' }] },
      { label: 'Europe', options: ['France', 'Germany'] },
      { label: 'Closed', disabled: true, options: ['Atlantis'] },
    ];
    await render(<div style={{ width: '320px' }}><button id="before">Before</button><Combobox id="cb" aria-label="Place" options={GROUPED} /></div>);
    await open();
    const list = el('cb').parentElement!.querySelector('[role=listbox]')!;
    const groups = () => [...list.querySelectorAll('[role=group]')].map((g) => [g.getAttribute('aria-label'), [...g.querySelectorAll('[role=option]')].map(label)]);
    const heads = () => [...list.querySelectorAll('[role=presentation]')].map((h) => [h.textContent, h.getAttribute('aria-hidden')]);
    expect(st('cb').opts).toEqual(['Anywhere', 'Egypt', 'Kenya', 'France', 'Germany', 'Atlantis']);
    expect(groups()).toEqual([['Africa', ['Egypt', 'Kenya']], ['Europe', ['France', 'Germany']], ['Closed', ['Atlantis']]]);
    expect(heads()).toEqual([['Africa', 'true'], ['Europe', 'true'], ['Closed', 'true']]);
    expect(list.querySelector('[role=group] [role=option]')!.getAttribute('aria-setsize')).toBe('6');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(st('cb').active).toBe('France');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');   // past Germany, Atlantis is disabled: wraps to Anywhere
    expect(st('cb').active).toBe('Anywhere');
    await userEvent.keyboard('ny');
    await expect.poll(() => st('cb').opts).toEqual(['Anywhere', 'Kenya', 'Germany']);
    expect(heads().map((h) => h[0])).toEqual(['Africa', 'Europe']);
    expect(groups()).toEqual([['Africa', ['Kenya']], ['Europe', ['Germany']]]);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect([st('cb').text, st('cb').open]).toEqual(['Kenya', 'false']);
    await userEvent.click(el('cb'));
    await expect.poll(() => list.querySelector('[role=option][aria-disabled=true]')?.textContent).toBe('Atlantis');
  });

  test('groups with a long list: the headings are drawn as rows and only the rows in view are drawn; a picked option far down opens in view inside its group (185, 51)', async () => {
    const big: ComboboxOptionGroup[] = Array.from({ length: 40 }, (_, g) => ({ label: 'Team ' + (g + 1), options: Array.from({ length: 50 }, (_, i) => ({ value: g + '-' + i, label: 'Person ' + (g * 50 + i + 1) })) }));
    await render(<div><button id="before">Before</button><Combobox id="cb" aria-label="People" options={big} defaultValue="30-10" /></div>);
    await open();
    const lb = el('cb').parentElement!.querySelector('[role=listbox]')!;
    expect(st('cb').active).toBe('Person 1511');
    expect(lb.querySelectorAll('[role=option]').length).toBeLessThan(30);
    const a = activeOf('cb');
    expect(a.closest('[role=group]')!.getAttribute('aria-label')).toBe('Team 31');
    await expect.poll(() => { const r = activeOf('cb').getBoundingClientRect(), l = lb.getBoundingClientRect(); return r.top >= l.top - 1 && r.bottom <= l.bottom + 1; }).toBe(true);
    await userEvent.keyboard('{ArrowUp}'.repeat(11));
    expect(st('cb').active).toBe('Person 1500');   // the last of Team 30
    expect(activeOf('cb').closest('[role=group]')!.getAttribute('aria-label')).toBe('Team 30');
    await expect.poll(() => { const r = activeOf('cb').getBoundingClientRect(), l = lb.getBoundingClientRect(); return r.top >= l.top - 1 && r.bottom <= l.bottom + 1; }).toBe(true);
  });
  test('long lists: with 5,000 options, a picked option far down opens in place, its neighbours drawn around it, and the arrows step from it (GR100)', async () => { await withMotion(async () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({ value: 'v' + i, label: 'Member number ' + (i + 1) }));
    await render(<div><button id="before">Before</button><Combobox id="cb" aria-label="Many" options={many} defaultValue="v3999" /></div>);
    await userEvent.click(el('cb'));
    const lb = el('cb').parentElement!.querySelector('[role=listbox]')!;
    const inView = (label: string) => {
      const r = [...lb.querySelectorAll('[role=option]')].find((o) => o.textContent === label);
      if (!r) return false;
      const a = r.getBoundingClientRect(), l = lb.getBoundingClientRect();
      return a.top >= l.top - 1 && a.bottom <= l.bottom + 1;
    };
    expect(st('cb').active).toBe('Member number 4000');
    await expect.poll(() => [inView('Member number 4000'), inView('Member number 3999')]).toEqual([true, true]);
    await userEvent.keyboard('{ArrowDown}');
    expect(st('cb').active).toBe('Member number 4001');
    await expect.poll(() => [inView('Member number 4001'), inView('Member number 4000')]).toEqual([true, true]);
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(st('cb').active).toBe('Member number 3999');
    await expect.poll(() => inView('Member number 3999')).toBe(true);
  }); });

  test('long lists: labels of two heights, ArrowUp from the first option wraps to the last, drawn whole (GR100)', async () => { await withMotion(async () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({ value: 'v' + i, label: 'Member number ' + (i + 1) + (i % 7 === 6 ? ', with a label long enough to wrap onto a second line' : '') }));
    await render(<div style={{ width: '240px' }}><button id="before">Before</button><Combobox id="cb" aria-label="Many" options={many} /></div>);
    await userEvent.click(el('cb'));
    const lb = el('cb').parentElement!.querySelector('[role=listbox]')!;
    await userEvent.keyboard('{ArrowDown}');
    expect(st('cb').active).toBe('Member number 1');
    await userEvent.keyboard('{ArrowUp}');
    expect(st('cb').active).toBe('Member number 5000');
    await expect.poll(() => { const a = activeOf('cb').getBoundingClientRect(), l = lb.getBoundingClientRect(); return a.top >= l.top - 1 && a.bottom <= l.bottom + 1; }).toBe(true);
  }); });

  test.each([false, true])('long lists: labels of two heights, with motion %s, ArrowUp from the first option wraps to the last, scrolled to the very end (GR101)', async (motion) => { const go = async () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({ value: 'v' + i, label: 'Member number ' + (i + 1) + (i % 7 === 6 ? ', with a label long enough to wrap onto a second line' : '') }));
    await render(<div style={{ width: '240px' }}><button id="before">Before</button><Combobox id="cb" aria-label="Many" options={many} /></div>);
    await userEvent.click(el('cb'));
    const lb = el('cb').parentElement!.querySelector('[role=listbox]')!;
    await userEvent.keyboard('{ArrowDown}{ArrowUp}');
    expect(st('cb').active).toBe('Member number 5000');
    // Scrolled to the very end, and the last row's bottom at the list's (to a pixel's rounding): it was short by 2 to
    // 11px once the rows around it measured shorter and the browser clamped the scroll.
    await expect.poll(() => lb.scrollHeight - lb.clientHeight - lb.scrollTop).toBeLessThan(1);
    const a = activeOf('cb').getBoundingClientRect(), l = lb.getBoundingClientRect();
    expect(a.bottom - l.bottom).toBeLessThan(1);
  }; if (motion) await withMotion(go); else await go(); });

  test('ArrowDown opens the list in the top layer with every option, the first highlighted, focus staying in the field', async () => {
    await render(<Countries />);
    await open();
    const s = st('cb');
    expect([s.open, s.shown, s.opts.length, s.active, s.focus]).toEqual(['true', true, 7, 'Argentina', true]);
  });

  test('arrows: down to Côte d’Ivoire, skip the disabled Denmark to Egypt, wrap past France to Argentina, ArrowUp wraps back to France', async () => {
    await render(<Countries />);
    await open();
    const seen: Array<string | null> = [];
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}'); seen.push(st('cb').active);
    await userEvent.keyboard('{ArrowDown}'); seen.push(st('cb').active);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}'); seen.push(st('cb').active);
    await userEvent.keyboard('{ArrowUp}'); seen.push(st('cb').active);
    expect(seen).toEqual(['Côte d’Ivoire', 'Egypt', 'Argentina', 'France']);
  });

  test('Enter picks the highlighted option and closes the list; reopening highlights it, marked aria-selected with a check', async () => {
    await render(<Countries />);
    await open();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{Enter}');
    const s = st('cb');
    expect([s.text, s.open, s.shown, s.focus]).toEqual(['Egypt', 'false', false, true]);
    await userEvent.keyboard('{ArrowDown}');
    const sel = popOf('cb').querySelector('[aria-selected=true]')!;
    expect([st('cb').active, label(sel), !!sel.querySelector('[data-icon]')]).toEqual(['Egypt', 'Egypt', true]);
  });

  test('typing filters, ignoring case and accents, and highlights the first match; no match shows "No results"; Escape puts back the picked label', async () => {
    await render(<Countries />);
    await open();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{Enter}');
    await selectAll(); await userEvent.keyboard('cote');
    let s = st('cb');
    expect([s.open, s.opts, s.active]).toEqual(['true', ['Côte d’Ivoire'], 'Côte d’Ivoire']);
    await userEvent.keyboard('xyz');
    const m = statusOf('cb');
    expect([st('cb').opts.length, m.textContent, m.getAttribute('role')]).toEqual([0, 'No results. Try other words.', null]);
    await userEvent.keyboard('{Escape}');
    s = st('cb');
    expect([s.open, s.text]).toEqual(['false', 'Egypt']);
  });

  test('spaces around the typed text don\'t stop a match: " cote " still finds Côte d’Ivoire (GR277)', async () => {
    await render(<Countries />);
    await open();
    await selectAll(); await userEvent.keyboard('cote ');
    expect([st('cb').opts, st('cb').active]).toEqual([['Côte d’Ivoire'], 'Côte d’Ivoire']);
    await selectAll(); await userEvent.keyboard(' egy');
    expect(st('cb').opts).toEqual(['Egypt']);
  });

  test('onCreate: text that isn\'t an option\'s label ends the list with Add "text"; Enter or a click adds it and picks the value onCreate returns; an exact label shows no add row; it says the add row when nothing matches (185)', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    const made: string[] = [], picked: Array<string | null> = [];
    function Tags() {
      const [opts, setOpts] = React.useState<ComboboxOption[]>(['Design', 'Docs']);
      const [v, setV] = React.useState<string | null>(null);
      return <Combobox id="ct" aria-label="Tag" options={opts} value={v} onValueChange={(x) => { picked.push(x); setV(x); }}
        onCreate={(t) => { made.push(t); setOpts((o) => o.concat({ value: 'new-' + t, label: t })); return 'new-' + t; }} />;
    }
    await render(<Tags />);
    el('ct').focus();
    await userEvent.keyboard('{ArrowDown}de');
    expect([st('ct').opts, st('ct').active]).toEqual([['Design', 'Add \u201cde\u201d'], 'Design']);
    await userEvent.keyboard('sign');
    expect(st('ct').opts).toEqual(['Design']);   // the label, any case: no add row
    await selectAll(); await userEvent.keyboard('  Research ');
    expect([st('ct').opts, st('ct').active, statusOf('ct')]).toEqual([['Add \u201cResearch\u201d'], 'Add \u201cResearch\u201d', undefined]);
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe('Add \u201cResearch\u201d');
    await userEvent.keyboard('{Enter}');
    expect([made, picked, st('ct').text, st('ct').open]).toEqual([['Research'], ['new-Research'], 'Research', 'false']);
    // A click on the add row adds too; the new option is in the list from then on.
    await selectAll(); await userEvent.keyboard('Ops');
    const rows = [...popOf('ct').querySelectorAll('[role=option]')];
    expect(rows.at(-1)!.getAttribute('aria-selected')).toBe('false');
    await userEvent.click(rows.at(-1)!);
    expect([made, picked.at(-1), st('ct').text]).toEqual([['Research', 'Ops'], 'new-Ops', 'Ops']);
    await userEvent.keyboard('{ArrowDown}');
    expect(st('ct').opts).toEqual(['Design', 'Docs', 'Research', 'Ops']);
    seen.disconnect();
  });
  test('onCreate with multiple: the added text becomes a tag and the field empties; onCreate returning nothing picks nothing (185)', async () => {
    const got: string[][] = [];
    await render(<>
      <Combobox id="cm" aria-label="Labels" multiple options={['Bug', 'Idea'] as string[]} onValueChange={(v) => got.push(v)} onCreate={(t) => t.toLowerCase()} />
      <Combobox id="cn" aria-label="Note" options={['One']} onCreate={() => undefined} />
    </>);
    el('cm').focus();
    await userEvent.keyboard('{ArrowDown}Chore{Enter}');
    const tags = [...el('cm').closest('[data-component=combobox]')!.querySelectorAll('[data-component=badge]')].map((b) => b.firstChild!.textContent);
    expect([got, tags, st('cm').text, st('cm').open]).toEqual([[['chore']], ['Chore'], '', 'true']);
    el('cn').focus();
    await userEvent.keyboard('{ArrowDown}Two{Enter}');
    expect([st('cn').text, st('cn').open]).toEqual(['', 'false']);
  });
  test('typing ignores letters that don\'t decompose and width too: "lodz" finds Łódź, "strasse" finds Straße, "ｔｏｋｙｏ" finds Tokyo', async () => {
    await render(<div><button id="before">Before</button><Combobox id="cb" aria-label="City" options={['Łódź', 'Straße', 'Ørsted', 'Tokyo', 'Paris']} /></div>);
    await open();
    for (const [typed, found] of [['lodz', 'Łódź'], ['strasse', 'Straße'], ['orsted', 'Ørsted'], ['ｔｏｋｙｏ', 'Tokyo']]) {
      await selectAll(); await userEvent.keyboard(typed!);
      expect(st('cb').opts, typed).toEqual([found]);
    }
  });

  test('leaving with half-typed text puts back the picked label; emptying the field and leaving clears the selection', async () => {
    await render(<Countries />);
    await open();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{Enter}');
    await selectAll(); await userEvent.keyboard('bra');
    el('before').focus();
    await expect.poll(() => el('cb').value).toBe('Egypt');
    el('cb').focus();
    await selectAll(); await userEvent.keyboard('{Backspace}');
    el('before').focus();
    await expect.poll(() => [el('cb').value, !!popOf('cb').querySelector('[aria-selected=true]')]).toEqual(['', false]);
  });

  test('a typed full label picks that option when focus leaves ("brazil" then Tab, "cote d’ivoire" without accents then a click elsewhere); onValueChange gets it; a disabled option\'s label doesn\'t pick it', async () => {
    const calls: Array<string | null> = [];
    await render(<div style={{ width: '320px' }}><button id="before">Before</button>
      <Combobox id="cb" aria-label="Country" options={COUNTRIES} onValueChange={(v) => calls.push(v)} /><button>After</button></div>);   // Tab stays on the page: Firefox fires no blur when it leaves
    el('cb').focus();
    await userEvent.keyboard('brazil{Tab}');
    await expect.poll(() => [el('cb').value, calls]).toEqual(['Brazil', ['Brazil']]);
    el('cb').focus();
    await selectAll(); await userEvent.keyboard('cote d’ivoire');
    await userEvent.click(el('before'));
    await expect.poll(() => [el('cb').value, calls]).toEqual(['Côte d’Ivoire', ['Brazil', 'ci']]);
    el('cb').focus();
    await selectAll(); await userEvent.keyboard('denmark');
    el('before').focus();
    await settle(50);
    expect([el('cb').value, calls]).toEqual(['Côte d’Ivoire', ['Brazil', 'ci']]);
  });

  test('a click on the field opens it (all options); a click on an option picks it and keeps focus in the field', async () => {
    await render(<Countries />);
    await userEvent.click(el('cb'));
    await expect.poll(() => [st('cb').open, st('cb').opts.length]).toEqual(['true', 7]);
    await userEvent.click(popOf('cb').querySelectorAll('[role=option]')[1]!);
    const s = st('cb');
    expect([s.text, s.open, s.focus]).toEqual(['Brazil', 'false', true]);
  });

  test('the chevron opens and closes the list, focusing the field; a disabled option can\'t be picked', async () => {
    await render(<Countries />);
    const toggle = toggleOf('cb');
    await userEvent.click(toggle);
    expect([st('cb').open, st('cb').focus]).toEqual(['true', true]);
    await userEvent.click(popOf('cb').querySelectorAll('[role=option]')[4]!, { force: true });
    expect([st('cb').text, st('cb').open]).toEqual(['', 'true']);
    await userEvent.click(toggle);
    expect(st('cb').open).toBe('false');
  });

  test('the list sits 4px under the field, aligned and at least as wide, at most 240px tall', async () => {
    await render(<Countries />);
    await userEvent.click(el('cb'));
    await expect.poll(() => Math.abs(popOf('cb').getBoundingClientRect().top - el('cb').parentElement!.getBoundingClientRect().bottom - 4) <= 1).toBe(true);
    const box = el('cb').parentElement!.getBoundingClientRect(), pop = popOf('cb');
    const r = pop.getBoundingClientRect();
    expect(Math.abs(r.top - box.bottom - 4)).toBeLessThanOrEqual(1);
    expect(Math.abs(r.left - box.left)).toBeLessThanOrEqual(1);
    expect(pop.offsetWidth).toBeGreaterThanOrEqual(el('cb').parentElement!.offsetWidth);
    expect(pop.offsetHeight).toBeLessThanOrEqual(240);
  });

  test('controlled: shows the value\'s label; picking calls onValueChange and the hidden input follows; clearable × clears to null; a new value from outside shows its label', async () => {
    const calls: string[] = [];
    let setValue: (v: string | null) => void = () => {};
    function Controlled() {
      const [v, set] = React.useState<string | null>('Canada'); setValue = set;
      return <Combobox id="ctl" aria-label="Country" options={COUNTRIES} value={v} clearable name="country" onValueChange={(n) => { calls.push(String(n)); set(n); }} />;
    }
    await render(<><button id="before">Before</button><Controlled /></>);
    const hidden = () => document.querySelector<HTMLInputElement>('#ctl ~ input[type=hidden]')!.value;
    const clear = () => clearOf('ctl');
    expect([el('ctl').value, hidden(), clear()!.getAttribute('aria-label')]).toEqual(['Canada', 'Canada', 'Clear Country']);
    await userEvent.click(el('ctl'));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect([calls.join(), el('ctl').value, hidden()]).toEqual(['ci', 'Côte d’Ivoire', 'ci']);
    await userEvent.click(clear()!);
    expect([calls.join(), el('ctl').value, document.activeElement!.id, !!clear()]).toEqual(['ci,null', '', 'ctl', false]);
    el('before').focus();
    React.act(() => setValue('France'));
    expect(el('ctl').value).toBe('France');
  });

  test('filter={false}: the list shows what the app passes (from onInputValueChange); loading shows a status row with a loader', async () => {
    const typed: string[] = [];
    function Async() {
      const [q, setQ] = React.useState(''), [loading, setLoading] = React.useState(false);
      const opts = ['Ada', 'Grace', 'Linus'].filter((n) => n.toLowerCase().startsWith(q.toLowerCase()));
      return <Combobox id="async" aria-label="Person" options={opts} filter={false} loading={loading} loadingText="Finding people…" onInputValueChange={(t) => { typed.push(t); setQ(t); setLoading(t === 'zz'); }} />;
    }
    await render(<Async />);
    await userEvent.click(el('async'));
    await userEvent.keyboard('gr');
    expect([st('async').opts, typed.slice(0, 2)]).toEqual([['Grace'], ['g', 'gr']]);
    await selectAll(); await userEvent.keyboard('zz');
    const m = statusOf('async');
    expect([m.textContent, m.getAttribute('role'), !!m.querySelector('[data-component=loader]')]).toEqual(['Finding people…', 'status', true]);
  });

  test('inputValue: the text is the app\'s, and onInputValueChange hears typing, picking, Escape, clearing and a new value; defaultInputValue starts it (AQ1)', async () => {
    const heard: string[] = [];
    let setValue: (v: string | null) => void = () => {};
    function Owned() {
      const [text, setText] = React.useState('Br'), [value, setV] = React.useState<string | null>(null);
      setValue = setV;
      return <Combobox id="own" aria-label="Country" options={COUNTRIES} clearable value={value} onValueChange={setV} inputValue={text} onInputValueChange={(t) => { heard.push(t); setText(t.toUpperCase() === 'XX' ? 'yy' : t); }} />;
    }
    await render(<>
      <Owned />
      <Combobox id="dflt" aria-label="Start" options={COUNTRIES} defaultValue="Canada" defaultInputValue="Can" />
    </>);
    expect([el('own').value, el('dflt').value]).toEqual(['Br', 'Can']);
    await userEvent.click(el('own'));
    await userEvent.keyboard('a');
    expect([el('own').value, st('own').opts]).toEqual(['Bra', ['Brazil']]);
    await userEvent.keyboard('{Enter}');
    expect([el('own').value, heard]).toEqual(['Brazil', ['Bra', 'Brazil']]);
    await selectAll(); await userEvent.keyboard('Fr{Escape}');
    expect([el('own').value, heard.slice(2)]).toEqual(['Brazil', ['F', 'Fr', 'Brazil']]);
    setValue('Egypt'); await settle();
    expect([el('own').value, heard.at(-1)]).toEqual(['Egypt', 'Egypt']);
    await userEvent.click(clearOf('own')!);
    expect([el('own').value, heard.at(-1)]).toEqual(['', '']);
    await userEvent.keyboard('xx');
    expect(el('own').value).toBe('yy');   // the app's text wins over what was typed
  });

  test('open: onOpenChange says why the list opens and closes; the app can hold it open or shut; defaultOpen starts it open (188)', async () => {
    const heard: string[] = [];
    let setShut: (v: boolean) => void = () => {};
    function Owned() {
      const [open, setOpen] = React.useState(false), [shut, setS] = React.useState(false);
      setShut = setS;
      return <Combobox id="oc" aria-label="Country" options={COUNTRIES} open={open && !shut} onOpenChange={(v, d) => { heard.push(v + ':' + d.reason); setOpen(v); }} />;
    }
    await render(<>
      <Owned />
      <Combobox id="dop" aria-label="Start" options={COUNTRIES} defaultOpen />
    </>);
    expect([st('dop').open, st('dop').shown, st('dop').opts.length]).toEqual(['true', true, 7]);
    await userEvent.click(el('oc'));
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await userEvent.keyboard('E');
    await userEvent.click(toggleOf('oc'));
    await userEvent.click(toggleOf('oc'));
    expect(heard).toEqual(['true:trigger', 'false:escape', 'true:trigger', 'false:select', 'true:trigger', 'false:trigger', 'true:trigger']);
    setShut(true); await settle();
    expect([st('oc').open, st('oc').shown]).toEqual(['false', false]);   // the app's open wins
    await userEvent.keyboard('g');
    expect(st('oc').open).toBe('false');
    setShut(false); await settle();
    expect(st('oc').open).toBe('true');
    await userEvent.click(document.body);
    expect([st('oc').open, heard.at(-1)]).toEqual(['false', 'false:blur']);
  });

  test('disabled: doesn\'t open, and the chevron is disabled; --combobox-chevron overrides one field', async () => {
    await render(<>
      <Combobox id="dis" aria-label="Dis" options={COUNTRIES} disabled />
      <Combobox id="tok" aria-label="Tok" options={COUNTRIES} style={{ '--combobox-chevron': 'rgb(1, 2, 3)' } as React.CSSProperties} />
    </>);
    await userEvent.click(el('dis'), { force: true });
    expect([st('dis').open, toggleOf('dis').disabled]).toEqual(['false', true]);
    expect(getComputedStyle(toggleOf('tok')).color).toBe('rgb(1, 2, 3)');
  });

  test('PageDown and PageUp move by what the list shows at once (six 32px rows, 4px apart, in 240px), stopping at the ends (BH1)', async () => {
    const many = Array.from({ length: 50 }, (_, n) => 'Option ' + (n + 1));
    await render(<Combobox id="cpg" aria-label="Many" options={many} />);
    el('cpg').focus();
    await userEvent.keyboard('{ArrowDown}');
    const seen: Array<string | null> = [st('cpg').active];
    for (const k of ['{PageDown}', '{PageDown}', '{PageUp}', '{PageUp}', '{PageUp}']) { await userEvent.keyboard(k); seen.push(st('cpg').active); }
    expect(seen).toEqual(['Option 1', 'Option 7', 'Option 13', 'Option 7', 'Option 1', 'Option 1']);
    for (let n = 0; n < 9; n++) await userEvent.keyboard('{PageDown}');
    expect(st('cpg').active).toBe('Option 50');
  });

  test('the list is at most 28rem wide (or the field\'s width, if wider), and a long label wraps (BH2)', async () => {
    const long = 'A very long option label that would otherwise stretch the list right across the window and beyond';
    await render(<div style={{ width: '200px' }}><Combobox id="cwide" aria-label="Wide" options={['Short', long, 'x'.repeat(120)]} /></div>);
    el('cwide').focus();
    await userEvent.keyboard('{ArrowDown}');
    const pop = popOf('cwide');
    await expect.poll(() => pop.matches(':popover-open')).toBe(true);
    const w = pop.getBoundingClientRect().width, opt = pop.querySelectorAll<HTMLElement>('[role=option]');
    expect([w <= 448.5, w >= 200, opt[1]!.offsetHeight > 32, opt[2]!.scrollWidth <= opt[2]!.clientWidth]).toEqual([true, true, true, true]);
  });

  test('an option is named by its label; a text description is its aria-description (N8)', async () => {
    await render(<Countries />);
    await open();
    const ci = [...popOf('cb').querySelectorAll('[role=option]')].find((o) => label(o) === 'Côte d’Ivoire')!;
    expect([ci.getAttribute('aria-description'), ci.firstElementChild!.lastElementChild!.getAttribute('aria-hidden')]).toEqual(['Africa', 'true']);
  });

  test('once typing stops, how many options match is said ("2 results"); Indonesian "2 hasil" (BE1)', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    // In English, whatever language the browser runs in: the digits' own test follows.
    await render(<SerupaProvider locale="en"><Countries /></SerupaProvider>);
    el('cb').focus();
    await userEvent.keyboard('{ArrowDown}');
    await new Promise((r) => setTimeout(r, 900));
    expect(said).toEqual([]);   // opening shows every option; nothing is said until something is typed
    await userEvent.keyboard('an');
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe('2 results');
    seen.disconnect();
    expect([idLabels.resultsCount(2, '2'), DEFAULT_LABELS.resultsCount(1, '1')]).toEqual(['2 hasil', '1 result']);
  });

  test('the count said is in the locale\'s digits and grouping: "٢ results" in ar-EG, "1,200 results" in en-US', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    const many = Array.from({ length: 1200 }, (_, i) => 'Item ' + (i + 1));
    await render(<>
      <SerupaProvider locale="ar-EG"><Combobox id="cb-ar" aria-label="Country" options={COUNTRIES} /></SerupaProvider>
      <SerupaProvider locale="en-US"><Combobox id="cb-many" aria-label="Item" options={many} /></SerupaProvider>
    </>);
    el('cb-ar').focus();
    await userEvent.keyboard('an');
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe('٢ results');
    el('cb-many').focus();
    await userEvent.keyboard('item');
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe('1,200 results');
    seen.disconnect();
  });

  // GR53: "No results" sat in a role=status row inserted with its text already in it, which VoiceOver and JAWS don't
  // read, so typing that matched nothing said nothing. The shared announcer says it now, as it says the counts.
  test('typing that matches nothing says "No results" through the announcer, then a match says its count again; the row is plain text, said once (GR53)', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await render(<SerupaProvider locale="en"><Countries /></SerupaProvider>);
    el('cb').focus();
    await userEvent.keyboard('{ArrowDown}zzz');
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe('No results. Try other words.');
    expect([statusOf('cb').textContent, statusOf('cb').getAttribute('role'), popOf('cb').querySelectorAll('[role=status], [aria-live]').length]).toEqual(['No results. Try other words.', null, 0]);
    await selectAll(); await userEvent.keyboard('an');
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe('2 results');
    seen.disconnect();
  });

  test('a load that fails says "Couldn\'t load" through the announcer (GR53)', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await render(<Combobox id="lf" aria-label="Country" debounce={0} loadOptions={() => Promise.reject(new Error('offline'))} />);
    el('lf').focus();
    await userEvent.keyboard('{ArrowDown}ca');
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe(DEFAULT_LABELS.loadFailed);
    seen.disconnect();
  });

  test('contrast: labels and descriptions keep 4.5:1, even highlighted, and the chevron 3:1, in every theme', async () => {
    await render(<Countries />);
    await open();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const pop = popOf('cb'), act = activeOf('cb'), c = (e: Element) => getComputedStyle(e).color;
      const bg = getComputedStyle(pop).backgroundColor, abg = getComputedStyle(act).backgroundColor, field = getComputedStyle(el('cb').parentElement!).backgroundColor;
      const pairs: Array<[string, string, string, number]> = [['label', c(pop.querySelector('[role=option] > span > span')!), bg, 4.5], ['active label', c(act), abg, 4.5], ['description on active', c(act.firstElementChild!.lastElementChild!), abg, 4.5], ['chevron', c(toggleOf('cb')), field, 3]];
      for (const [k, fg, on, min] of pairs) { const r = contrast(fg, on); if (r < min) low.push(`${th} ${k} ${r.toFixed(2)}`); }
    }
    still.remove();
    expect(low).toEqual([]);
  });

  test('the highlighted option: the grey highlight fill and no bar; with more contrast a 2px bar at its start, 3:1 on the fill, on the right in rtl', async () => {
    await render(<Countries />);
    await open();
    await userEvent.keyboard('{ArrowDown}');
    const act = () => activeOf('cb');
    const probe = document.createElement('div'); probe.style.background = 'var(--fill-secondary)'; probe.style.color = 'var(--fg)'; document.body.appendChild(probe);
    const fill = () => getComputedStyle(probe).backgroundColor;
    await expect.poll(() => getComputedStyle(act()).backgroundColor).toBe(fill());
    expect(getComputedStyle(act()).boxShadow).toBe(`${getComputedStyle(probe).color} 0px 0px 0px 0px inset`);
    document.documentElement.setAttribute('data-contrast', 'more');
    await expect.poll(() => getComputedStyle(act()).boxShadow).toBe(`${getComputedStyle(probe).color} 2px 0px 0px 0px inset`);
    expect(contrast(getComputedStyle(probe).color, fill())).toBeGreaterThanOrEqual(3);
    document.documentElement.dir = 'rtl';
    await expect.poll(() => getComputedStyle(act()).boxShadow).toBe(`${getComputedStyle(probe).color} -2px 0px 0px 0px inset`);
    document.documentElement.removeAttribute('dir'); document.documentElement.removeAttribute('data-contrast'); probe.remove();
  });

  test('the × is named after the field: "Clear Country" from a Field label (without its * or "(optional)"), aria-labelledby or aria-label; "Clear" with no label; clearLabel wins', async () => {
    await render(<>
      <Field label="Country" required><Combobox id="f1" options={COUNTRIES} defaultValue="Canada" clearable /></Field>
      <Field label="Region" optional><Combobox id="f2" options={COUNTRIES} defaultValue="Canada" clearable /></Field>
      <span id="by">Ship to</span><Combobox id="f3" aria-labelledby="by" options={COUNTRIES} defaultValue="Canada" clearable />
      <Combobox id="f4" options={COUNTRIES} defaultValue="Canada" clearable />
      <Combobox id="f5" aria-label="Country" options={COUNTRIES} defaultValue="Canada" clearable clearLabel="Remove country" />
    </>);
    const name = (id: string) => clearOf(id)!.getAttribute('aria-label');
    expect(['f1', 'f2', 'f3', 'f4', 'f5'].map(name)).toEqual(['Clear Country', 'Clear Region', 'Clear Ship to', 'Clear', 'Remove country']);
  });
});

describe('Combobox: autocomplete', () => {
  test('off by default; a passed autoComplete ("country-name") reaches the field', async () => {
    await render(<><Combobox id="cbac" aria-label="Topic" options={COUNTRIES} /><Combobox id="cbcn" aria-label="Country" options={COUNTRIES} autoComplete="country-name" /></>);
    const a = document.getElementById('cbac') as HTMLInputElement, b = document.getElementById('cbcn') as HTMLInputElement;
    expect([a.getAttribute('autocomplete'), b.getAttribute('autocomplete')]).toEqual(['off', 'country-name']);
  });
  test('a filter function decides the matches; ArrowUp opens on the last option and Alt+ArrowDown on the picked one; Enter on a typed exact label picks it, and with no match closes and puts the label back', async () => {
    const picked: (string | null)[] = [];
    const starts = (o: { label: string }, t: string) => o.label.toLowerCase().startsWith(t.trim().toLowerCase());
    await render(<div style={{ width: '320px' }}><button id="before">Before</button>
      <Combobox id="cb" aria-label="Country" options={COUNTRIES} filter={starts} defaultValue="Brazil" onValueChange={(v) => { picked.push(v); }} /></div>);
    el('before').focus();
    await userEvent.keyboard('{Tab}{ArrowUp}');
    expect(st('cb').active).toBe('Brazil');
    await userEvent.keyboard('{Escape}');
    await selectAll();
    await userEvent.keyboard('an');
    expect(st('cb').opts).toEqual([]);
    await selectAll();
    await userEvent.keyboard('ca');
    expect(st('cb').opts).toEqual(['Canada']);
    await selectAll();
    await userEvent.keyboard('egypt');
    await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowUp}');
    await userEvent.keyboard('{Enter}');
    expect([st('cb').text, picked.join()]).toEqual(['Egypt', 'Egypt']);
    await selectAll();
    await userEvent.keyboard('zz{Enter}');
    expect([st('cb').open, st('cb').text]).toEqual(['false', 'Egypt']);
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect([st('cb').open, st('cb').active]).toEqual(['true', 'Egypt']);
  });

  test('form reset brings the default back; invalid marks the field; your onKeyDown can stop its keys; readOnly never opens', async () => {
    await render(<form id="f" style={{ width: '320px' }}>
      <Combobox id="cb" aria-label="Country" name="country" options={COUNTRIES} defaultValue="Canada" invalid />
      <Combobox id="ks" aria-label="Keys" options={COUNTRIES} onKeyDown={(e) => { if (e.key === 'ArrowDown') e.preventDefault(); }} />
      <Combobox id="ro" aria-label="Locked" options={COUNTRIES} readOnly defaultValue="France" />
    </form>);
    expect([el('cb').getAttribute('aria-invalid'), el('cb').parentElement!.className.includes('srp-input--invalid')]).toEqual(['true', true]);
    await userEvent.click(el('cb'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(el('cb').value).not.toBe('Canada');
    (document.getElementById('f') as HTMLFormElement).reset();
    await expect.poll(() => el('cb').value).toBe('Canada');
    el('ks').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(st('ks').open).toBe('false');
    el('ro').focus();
    await userEvent.keyboard('{ArrowDown}x');
    expect([st('ro').open, st('ro').text]).toEqual(['false', 'France']);
  });
});

describe('Combobox multiple (DF1)', () => {
  const box = (id: string) => el(id).closest('[data-component=combobox]') as HTMLElement;
  // Each tag's remove button is named "Remove" and the option's label.
  const tags = (id: string) => [...box(id).querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || '').filter((l) => l.startsWith('Remove ')).map((l) => l.slice(7));
  const options = (id: string) => [...box(id).querySelectorAll('[role=option]')];
  const picked = (id: string) => options(id).filter((o) => o.getAttribute('aria-selected') === 'true').map(label);

  test('tags before the text; picking toggles an option and keeps the list open; Backspace in the empty field removes the last tag; a hidden input per value; form reset', async () => {
    const calls: string[][] = [];
    await render(<form id="mf" style={{ width: '360px' }}>
      <Combobox id="m" aria-label="Countries" name="country" multiple options={COUNTRIES} defaultValue={['Brazil']} onValueChange={(v) => calls.push(v)} />
    </form>);
    expect(tags('m')).toEqual(['Brazil']);
    el('m').focus();
    await userEvent.keyboard('{ArrowDown}');
    const list = box('m').querySelector('[role=listbox]')!;
    expect([list.getAttribute('aria-multiselectable'), st('m').active, picked('m')]).toEqual(['true', 'Argentina', ['Brazil']]);
    await userEvent.keyboard('{Enter}');
    expect([tags('m'), st('m').open, st('m').active, picked('m')]).toEqual([['Brazil', 'Argentina'], 'true', 'Argentina', ['Argentina', 'Brazil']]);
    await userEvent.keyboard('fr');
    expect(st('m').opts).toEqual(['France']);
    await userEvent.keyboard('{Enter}');
    expect([tags('m'), st('m').text, st('m').opts.length, st('m').active]).toEqual([['Brazil', 'Argentina', 'France'], '', COUNTRIES.length, 'France']);
    await userEvent.keyboard('{Enter}');   // France again: unpicked
    expect(tags('m')).toEqual(['Brazil', 'Argentina']);
    await userEvent.keyboard('{Escape}{Backspace}');
    expect([st('m').open, tags('m')]).toEqual(['false', ['Brazil']]);
    const form = document.getElementById('mf') as HTMLFormElement;
    expect(new FormData(form).getAll('country')).toEqual(['Brazil']);
    await userEvent.click(box('m').querySelector('button[aria-label="Remove Brazil"]')!);
    expect([tags('m'), new FormData(form).getAll('country'), st('m').focus]).toEqual([[], [], true]);
    expect(calls).toEqual([['Brazil', 'Argentina'], ['Brazil', 'Argentina', 'France'], ['Brazil', 'Argentina'], ['Brazil'], []]);
    form.reset();
    await expect.poll(() => tags('m')).toEqual(['Brazil']);
  });

  // Firefox and WebKit: the list had been measured one row tall (France alone), and a pick that empties the text drew
  // rows for that height until the next frame's resize report: 6 of 7 (27 December).
  test('a pick that empties the search text draws every option in that same render, not a frame later', async () => {
    await render(<Combobox id="mx" aria-label="Countries" multiple options={COUNTRIES} />);
    el('mx').focus();
    await userEvent.keyboard('{ArrowDown}fr');
    await expect.poll(() => st('mx').opts).toEqual(['France']);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));   // measured at its one row
    // Enter sent here, and read once React has rendered it (in a microtask): no frame between, so no resize report.
    el('mx').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    for (let i = 0; i < 5; i++) await Promise.resolve();
    expect([tags('mx'), st('mx').text, st('mx').opts.length]).toEqual([['France'], '', COUNTRIES.length]);
  });

  test('controlled; each pick and removal is read out ("Argentina added", "Argentina removed"; Indonesian "ditambahkan", "dihapus"); × clears every tag; leaving the field empties the search text', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    function Team() {
      const [v, setV] = React.useState<string[]>(['ci']);
      return <div style={{ width: '360px' }}>
        <Combobox id="t" aria-label="Team" multiple clearable value={v} onValueChange={setV} options={COUNTRIES} />
        <button id="after">After</button>
        <output id="tv">{v.join(',')}</output>
      </div>;
    }
    await render(<Team />);
    expect(tags('t')).toEqual(['Côte d’Ivoire']);
    el('t').focus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect.poll(() => said.at(-1)).toBe('Argentina added');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => said.at(-1)).toBe('Argentina removed');
    await userEvent.keyboard('can{Enter}');
    expect(document.getElementById('tv')!.textContent).toBe('ci,Canada');
    await userEvent.keyboard('xyz{Tab}');
    expect([st('t').text, st('t').open, document.activeElement!.id, tags('t')]).toEqual(['', 'false', 'after', ['Côte d’Ivoire', 'Canada']]);
    await userEvent.click(box('t').querySelector<HTMLButtonElement>('button[aria-label="Clear Team"]')!);
    expect([tags('t'), document.getElementById('tv')!.textContent]).toEqual([[], '']);
    seen.disconnect();
    expect([idLabels.valueAdded('Kanada'), idLabels.valueRemoved('Kanada')]).toEqual(['Kanada ditambahkan', 'Kanada dihapus']);
  });

  test('the box is 32px with no tags and grows a row at a time as tags wrap, with the buttons kept inside it; disabled tags have no remove button', async () => {
    const all = COUNTRIES.map((o) => (typeof o === 'string' ? o : o.value));
    await render(<div style={{ width: '240px' }}>
      <Combobox id="e" aria-label="None" multiple options={COUNTRIES} />
      <Combobox id="g" aria-label="Many" multiple options={COUNTRIES} defaultValue={all} />
      <Combobox id="d" aria-label="Off" multiple disabled options={COUNTRIES} defaultValue={['Egypt']} />
    </div>);
    expect(box('e').offsetHeight).toBe(32);
    const b = box('g').getBoundingClientRect(), toggle = box('g').querySelector('button[aria-expanded]')!.getBoundingClientRect();
    expect(b.height).toBeGreaterThan(60);
    expect(toggle.right <= b.right && toggle.left >= b.left).toBe(true);
    expect(tags('g').length).toBe(all.length);
    expect([box('d').textContent.includes('Egypt'), tags('d')]).toEqual([true, []]);
  });
});

describe('Combobox loadOptions (DG1)', () => {
  // A loadOptions whose answers the test hands back one at a time, in any order.
  function server() {
    const calls: { text: string; signal: AbortSignal; ok: (o: ComboboxOption[]) => void; fail: () => void }[] = [];
    const loadOptions = (text: string, { signal }: { signal: AbortSignal }) => new Promise<ComboboxOption[]>((ok, no) => { calls.push({ text, signal, ok, fail: () => no(new Error('offline')) }); });
    return { calls, loadOptions };
  }
  const box = (id: string) => el(id).closest('[data-component=combobox]') as HTMLElement;
  const status = (id: string) => messagesOf(box(id).querySelector('[popover]')!).map((s) => s.textContent).join(' | ');

  test('each new text aborts the request before it, and a late answer for older text is dropped ("ca" never replaces "can")', async () => {
    const s = server();
    await render(<div style={{ width: '320px' }}><Combobox id="l" aria-label="Country" loadOptions={s.loadOptions} debounce={0} /></div>);
    el('l').focus();
    await userEvent.keyboard('ca');
    await userEvent.keyboard('n');
    expect(s.calls.map((c) => [c.text, c.signal.aborted])).toEqual([['c', true], ['ca', true], ['can', false]]);
    expect(status('l')).toBe('Loading…');
    s.calls[2]!.ok(['Canada']);
    await expect.poll(() => st('l').opts).toEqual(['Canada']);
    s.calls[1]!.ok(['Cameroon', 'Canada']);   // too late: aborted, so dropped
    await new Promise((r) => setTimeout(r, 30));
    expect([st('l').opts, st('l').active, status('l')]).toEqual([['Canada'], 'Canada', '']);
  });

  test('typing waits for a pause (debounce) before loading; opening loads what "" finds; a rejected load says so and typing tries again', async () => {
    const s = server();
    await render(<div style={{ width: '320px' }}><Combobox id="d" aria-label="Country" loadOptions={s.loadOptions} debounce={150} /></div>);
    el('d').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(s.calls.map((c) => c.text)).toEqual(['']);
    s.calls[0]!.ok(['Argentina', 'Brazil']);
    await expect.poll(() => st('d').opts).toEqual(['Argentina', 'Brazil']);
    // The pause runs on a fake clock, so slow keystrokes (a busy runner) can't outlast it and load early.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      await userEvent.keyboard('per');
      await React.act(async () => { vi.advanceTimersByTime(149); });
      expect(s.calls.length).toBe(1);   // still typing
      await React.act(async () => { vi.advanceTimersByTime(1); });
    } finally { vi.useRealTimers(); }
    expect(s.calls.length).toBe(2);
    expect(s.calls[1]!.text).toBe('per');
    s.calls[1]!.fail();
    await expect.poll(() => status('d')).toBe('Couldn’t load options. Type to try again.');
    await userEvent.keyboard('u');
    await expect.poll(() => s.calls.length).toBe(3);
    s.calls[2]!.ok(['Peru']);
    await expect.poll(() => [st('d').opts, status('d')]).toEqual([['Peru'], '']);
    expect(idLabels.loadFailed).toBe('Gagal memuat pilihan. Ketik untuk mencoba lagi.');
  });

  test('a request aborted by newer text that then rejects (as fetch does) says nothing; a loadOptions that throws at once says it failed', async () => {
    const s = server();
    await render(<div style={{ width: '320px' }}><Combobox id="x" aria-label="Country" loadOptions={s.loadOptions} debounce={0} /></div>);
    el('x').focus();
    await userEvent.keyboard('p');
    await userEvent.keyboard('e');
    expect(s.calls.map((c) => [c.text, c.signal.aborted])).toEqual([['p', true], ['pe', false]]);
    s.calls[0]!.fail();
    s.calls[1]!.ok(['Peru']);
    await expect.poll(() => st('x').opts).toEqual(['Peru']);
    expect(status('x')).not.toMatch(/load/i);
    const thrown = () => { throw new Error('no network'); };
    await render(<div style={{ width: '320px' }}><Combobox id="y" aria-label="Country" loadOptions={thrown} debounce={0} /></div>);
    el('y').focus();
    await userEvent.keyboard('a');
    await expect.poll(() => status('y')).toBe('Couldn’t load options. Type to try again.');
  });

  test('a picked option keeps its label when later answers leave it out; unmounting aborts the request in flight', async () => {
    const s = server();
    const { unmount } = await render(<div style={{ width: '320px' }}><Combobox id="p" aria-label="Country" loadOptions={s.loadOptions} debounce={0} /></div>);
    el('p').focus();
    await userEvent.keyboard('can');
    s.calls.at(-1)!.ok([{ value: 'ca', label: 'Canada' }]);
    await expect.poll(() => st('p').opts).toEqual(['Canada']);
    await userEvent.keyboard('{Enter}');
    expect(st('p').text).toBe('Canada');
    await userEvent.keyboard('{Control>}a{/Control}xyz');
    s.calls.at(-1)!.ok([]);
    await expect.poll(() => status('p')).toBe('No results. Try other words.');
    await userEvent.keyboard('{Escape}');
    expect(st('p').text).toBe('Canada');
    await userEvent.keyboard('{Control>}a{/Control}q');
    const last = s.calls.at(-1)!;
    await unmount();
    expect([last.text, last.signal.aborted]).toEqual(['q', true]);
  });

  test('entry: the list fades in and grows from its top edge with a transition, not keyframes; only the fade under reduced motion (EF1)', async () => {
    await withMotion(async () => {
      await render(<Countries />);
      // Caught as each starts, so a busy runner that lets the fade end before the click returns still sees it.
      const pop = popOf('cb'), started: string[] = [], keyframes: string[] = [];
      pop.addEventListener('transitionrun', (e) => { if (e.target === pop) started.push(e.propertyName); });
      pop.addEventListener('animationstart', (e) => { keyframes.push(e.animationName); });
      await userEvent.click(toggleOf('cb'));
      await expect.poll(() => started.length).toBeGreaterThanOrEqual(2);
      const moves = [...started].sort();
      expect([moves, keyframes.length > 0 || pop.getAnimations().some((a) => a instanceof CSSAnimation), pop.dataset.side, css(pop).transformOrigin.split(' ')[1]]).toEqual([['opacity', 'scale'], false, 'bottom', '0px']);
      await settled(pop);
      expect([css(pop).opacity, css(pop).scale]).toEqual(['1', 'none']);
    });
  });
  test('exit: a press fades and shrinks the list out over 100ms, kept (inert, options in place) until the fade ends, as DatePicker\'s does (GK1); Escape takes it away at once (KW1)', async () => {
    await withMotion(async () => {
      const ms = (x: Animation) => Number(x.effect!.getComputedTiming().duration);
      const runs = (e: Element) => e.getAnimations().filter((x) => x instanceof CSSTransition && /^(opacity|scale)$/.test(x.transitionProperty)).map((x) => [(x as CSSTransition).transitionProperty, ms(x)]).sort();
      await render(<Countries />);
      await userEvent.click(toggleOf('cb'));
      const pop = popOf('cb');
      await settled(pop);
      // What the list is like as its fade starts, taken then: on a busy runner the 100ms fade can end before the
      // click returns.
      let fading: unknown[] | undefined;
      const look = (e: TransitionEvent) => { if (e.target === pop && !fading) fading = [css(pop).display, pop.inert, pop.querySelectorAll('[role=option]').length, runs(pop)]; };
      pop.addEventListener('transitionrun', look);
      await userEvent.click(toggleOf('cb'));
      expect([pop.hidden, toggleOf('cb').getAttribute('aria-expanded')]).toEqual([true, 'false']);
      // Kept in the top layer while it fades only where overlay can be held (Chromium); elsewhere it closes at once.
      if (CSS.supports('overlay', 'auto')) {
        await expect.poll(() => fading).toBeDefined();
        expect(fading).toEqual(['flex', true, 7, [['opacity', 100], ['scale', 100]]]);
        await settled(pop);
      }
      pop.removeEventListener('transitionrun', look);
      await expect.poll(() => pop.querySelectorAll('[role=option]').length).toBe(0);
      expect(css(pop).display).toBe('none');
      await userEvent.click(toggleOf('cb'));
      await settled(pop);
      await userEvent.keyboard('{Escape}');
      expect([pop.hidden, css(pop).display, pop.getAnimations().length, pop.querySelectorAll('[role=option]').length]).toEqual([true, 'none', 0, 0]);
    });
  });

  test('Enter or leaving before the answer waits for it: "bandung" picks Bandung, "Band" then Enter picks the first match, the request goes at once; a failed answer keeps the text after Enter (GR106)', async () => {
    const s = server(), got: unknown[] = [];
    await render(<div style={{ width: '320px' }}>
      <Combobox id="w" aria-label="City" loadOptions={s.loadOptions} debounce={300} onValueChange={(v) => got.push(v)} />
      <Combobox id="w2" aria-label="City" loadOptions={s.loadOptions} debounce={300} onValueChange={(v) => got.push(v)} />
      <button id="after">Next</button>
    </div>);
    el('w').focus();
    await userEvent.keyboard('bandung{Enter}');
    expect([s.calls.map((c) => c.text), st('w').text]).toEqual([['bandung'], 'bandung']);   // sent at once, text kept
    s.calls[0]!.ok(['Bandung']);
    await expect.poll(() => [st('w').text, got]).toEqual(['Bandung', ['Bandung']]);
    el('w2').focus();
    await userEvent.keyboard('band');
    await userEvent.tab();   // leaving waits too
    expect(st('w2').text).toBe('band');
    s.calls.at(-1)!.ok(['Bandung', 'Bandar Lampung']);
    await expect.poll(() => st('w2').text).toBe('');   // no exact label: as leaving a list that was there
    el('w2').focus();
    await userEvent.keyboard('band{Enter}');
    s.calls.at(-1)!.ok(['Bandung', 'Bandar Lampung']);
    await expect.poll(() => [st('w2').text, got]).toEqual(['Bandung', ['Bandung', 'Bandung']]);
    await userEvent.keyboard('{Control>}a{/Control}x{Enter}');
    s.calls.at(-1)!.fail();
    await expect.poll(() => status('w2')).toBe('Couldn’t load options. Type to try again.');
    expect(st('w2').text).toBe('x');
  });

  test('leaving while the answer is pending closes the list at once (aria-expanded false), keeps the text, and the answer still picks; one that never comes leaves it closed (GR107)', async () => {
    const s = server(), got: unknown[] = [];
    await render(<div style={{ width: '320px' }}>
      <Combobox id="g1" aria-label="City" loadOptions={s.loadOptions} debounce={0} onValueChange={(v) => got.push(v)} />
      <Combobox id="g2" aria-label="Town" loadOptions={s.loadOptions} debounce={0} />
    </div>);
    el('g1').focus();
    await userEvent.keyboard('bandung');
    expect(el('g1').getAttribute('aria-expanded')).toBe('true');
    await userEvent.tab();
    expect([document.activeElement?.id, el('g1').getAttribute('aria-expanded'), popOf('g1').matches(':popover-open'), st('g1').text]).toEqual(['g2', 'false', false, 'bandung']);
    s.calls.at(-1)!.ok(['Bandung']);
    await expect.poll(() => [st('g1').text, got]).toEqual(['Bandung', ['Bandung']]);
    expect(el('g1').getAttribute('aria-expanded')).toBe('false');
    el('g1').focus();
    await userEvent.keyboard('{Control>}a{/Control}x');
    await userEvent.tab();   // this answer never comes
    await new Promise((r) => setTimeout(r, 50));
    expect([el('g1').getAttribute('aria-expanded'), popOf('g1').matches(':popover-open')]).toEqual(['false', false]);
  });

  test('with onCreate, an answer with no match highlights the add row, as a list that was there does (GR106)', async () => {
    const s = server(), made: string[] = [];
    await render(<div style={{ width: '320px' }}><Combobox id="ac" aria-label="City" loadOptions={s.loadOptions} debounce={0} onCreate={(t) => { made.push(t); return 'new'; }} /></div>);
    el('ac').focus();
    await userEvent.keyboard('Zz');
    s.calls.at(-1)!.ok([]);
    await expect.poll(() => activeOf('ac')?.textContent).toContain('Zz');
    await userEvent.keyboard('{Enter}');
    expect([made, st('ac').text]).toEqual([['Zz'], 'Zz']);
  });

  test('GR161: options that share a value warn once in development (picking the second showed the first one\'s label); distinct values don\'t', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const said = () => warn.mock.calls.map((c) => String(c[0])).filter((m) => /combobox-duplicate-value/.test(m));
      const screen = await render(<Combobox aria-label="Pick" options={[{ value: 'x', label: 'One' }, { value: 'y', label: 'Two' }]} />);
      expect(said()).toEqual([]);
      await screen.rerender(<Combobox aria-label="Pick" options={[{ value: 'x', label: 'One' }, { label: 'More', options: [{ value: 'x', label: 'Two' }] }]} />);
      await expect.poll(said).toHaveLength(1);
      expect(said()[0]).toMatch(/more than one option has the value "x"/);
    } finally { warn.mockRestore(); }
  });
});

// GR311: Combobox drew its loading ring with the whole Loader; it now draws Loader's ring itself, the same markup.
describe('loading ring', () => {
  const SOURCE = import.meta.glob<string>('./Combobox.tsx', { query: '?raw', import: 'default', eager: true })['./Combobox.tsx'];
  test('Combobox does not load Loader, and its ring is the markup Loader draws', async () => {
    expect(SOURCE).not.toMatch(/from '\.\.\/Loader\//);
    await render(<>
      <Combobox id="ring-combo" aria-label="Person" options={[]} filter={false} loading defaultOpen />
      <div id="ring-loader"><Loader size="sm" delay={0} label="" /></div>
    </>);
    const ring = () => document.querySelector('[role="status"] > [data-component="loader"]');
    await expect.poll(ring).toBeTruthy();
    expect(ring()!.outerHTML).toBe(document.querySelector('#ring-loader > [data-component="loader"]')!.outerHTML);
  });
});

describe('Combobox: freeText, the typed text is the value', () => {
  const CITIES = ['Jakarta', 'Jayapura', 'Bandung', 'Bogor', 'Surabaya'];
  function City(props: { inline?: boolean; onValue?: (v: string | null) => void; onSubmit?: () => void; defaultValue?: string }) {
    return <form onSubmit={(e) => { e.preventDefault(); props.onSubmit?.(); }} style={{ width: '320px' }}>
      <button type="button" id="before">Before</button>
      <Combobox id="ft" aria-label="City" name="city" freeText inlineComplete={props.inline} options={CITIES} defaultValue={props.defaultValue} onValueChange={props.onValue} />
    </form>;
  }

  test('what is typed is the value as it is typed; the list suggests; leaving the field and Escape keep the text', async () => {
    const got: (string | null)[] = [];
    await render(<City onValue={(v) => got.push(v)} />);
    el('ft').focus();
    await userEvent.keyboard('Bekasi');
    expect([got.at(-1), st('ft').open]).toEqual(['Bekasi', 'true']);
    await userEvent.keyboard('{Escape}');
    expect([st('ft').text, st('ft').open]).toEqual(['Bekasi', 'false']);
    el('before').focus();
    await expect.poll(() => [st('ft').text, (document.querySelector('input[name=city]') as HTMLInputElement).value]).toEqual(['Bekasi', 'Bekasi']);
    expect(got.at(-1)).toBe('Bekasi');
  });

  test('Enter keeps the typed text that only starts a suggestion, and sends the form; a reset puts the default text back (hunt 4)', async () => {
    const got: (string | null)[] = [];
    const submit = vi.fn();
    await render(<City onValue={(v) => got.push(v)} onSubmit={submit} defaultValue="Depok" />);
    el('ft').focus();
    el('ft').select();
    await userEvent.keyboard('Ja');
    expect(st('ft').open).toBe('true');
    await userEvent.keyboard('{Enter}');
    expect([st('ft').text, got.at(-1), submit.mock.calls.length]).toEqual(['Ja', 'Ja', 1]);
    el('ft').closest('form')!.reset();
    await expect.poll(() => [st('ft').text, (document.querySelector('input[name=city]') as HTMLInputElement).value]).toEqual(['Depok', 'Depok']);
  });

  test('picking a suggestion puts its label in the field and makes it the value', async () => {
    const got: (string | null)[] = [];
    await render(<City onValue={(v) => got.push(v)} />);
    el('ft').focus();
    // Nothing is highlighted while typing (Enter would keep the text), so the first ↓ goes to Bandung.
    await userEvent.keyboard('ba{ArrowDown}{ArrowDown}');
    expect(st('ft').opts).toEqual(['Bandung', 'Surabaya']);
    await userEvent.keyboard('{Enter}');
    expect([st('ft').text, st('ft').open, got.at(-1)]).toEqual(['Surabaya', 'false', 'Surabaya']);
  });

  test('Enter with no suggestion active sends the form, with the text', async () => {
    const sent = vi.fn();
    await render(<City onSubmit={sent} />);
    el('ft').focus();
    await userEvent.keyboard('Bekasi{Enter}');
    expect([sent.mock.calls.length, st('ft').open, st('ft').text]).toEqual([1, 'false', 'Bekasi']);
  });

  test('emptying the field makes the value null', async () => {
    const got: (string | null)[] = [];
    await render(<City defaultValue="Bogor" onValue={(v) => got.push(v)} />);
    expect(st('ft').text).toBe('Bogor');
    el('ft').focus();
    await selectAll();
    await userEvent.keyboard('{Backspace}');
    expect(got.at(-1)).toBe(null);
  });

  test('inlineComplete fills in the first suggestion that starts with the text, the rest selected; typing on replaces it, Backspace removes it', async () => {
    await render(<City inline />);
    const f = el('ft');
    expect(f.getAttribute('aria-autocomplete')).toBe('both');
    f.focus();
    await userEvent.keyboard('j');
    expect([f.value, f.selectionStart, f.selectionEnd]).toEqual(['jakarta', 1, 7]);
    await userEvent.keyboard('a');
    expect([f.value, f.selectionStart, f.selectionEnd]).toEqual(['jakarta', 2, 7]);
    await userEvent.keyboard('y');
    expect([f.value, f.selectionStart, f.selectionEnd]).toEqual(['jayapura', 3, 8]);
    await userEvent.keyboard('{Backspace}');
    expect(f.value).toBe('jay');
  });

  test('inline completion waits for an input method (Japanese, Chinese, Korean) to confirm its text, then completes it once', async () => {
    await render(<Combobox id="ime" aria-label="City" freeText inlineComplete options={['東京', '東京都庁', '大阪']} />);
    const f = el('ime');
    f.focus();
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    const compose = (v: string) => { setValue.call(f, v); f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data: v, isComposing: true })); };
    f.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    compose('と');
    compose('東');
    await settle(30);
    expect([f.value, f.selectionStart, f.selectionEnd]).toEqual(['東', 1, 1]);   // left alone under the IME
    f.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '東' }));
    await settle(30);
    expect([f.value, f.selectionStart, f.selectionEnd]).toEqual(['東京', 1, 2]);
  });

  test('inline completion keeps the case typed, and only completes from the start of a label', async () => {
    await render(<City inline />);
    const f = el('ft');
    f.focus();
    await userEvent.keyboard('BAN');
    expect(f.value).toBe('BANdung');
    await selectAll();
    await userEvent.keyboard('dung');
    expect(f.value).toBe('dung');
  });
});

describe('Combobox: a search box with recent searches (the SearchWithRecent recipe)', () => {
  const Recipe = Stories.SearchWithRecent.render as unknown as () => React.ReactElement;
  const optionTexts = () => [...document.querySelectorAll('[role=option]')].map((o) => o.textContent);
  const groupNames = () => [...document.querySelectorAll('[role=listbox] [role=group]')].map((g) => g.getAttribute('aria-label') || document.getElementById(g.getAttribute('aria-labelledby') || '')?.textContent);

  test('opened empty it lists the recent searches under their heading; typing swaps them for suggestions', async () => {
    const screen = await render(<Recipe />);
    const box = screen.getByRole('combobox', { name: 'Search help articles' });
    await box.click();
    await expect.poll(optionTexts).toEqual(['invoice', 'password']);
    expect(groupNames()).toEqual(['Recent searches']);
    await userEvent.keyboard('refu');
    await expect.poll(optionTexts).toEqual(['Refunds', 'Refund a card payment']);
    expect(groupNames()).toEqual(['Suggestions']);
  });

  test('Enter adds the text to the recent searches, newest first, and Clear recent searches empties them', async () => {
    const screen = await render(<Recipe />);
    const box = screen.getByRole('combobox', { name: 'Search help articles' });
    await box.click();
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('tax{Enter}');
    await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
    await box.click();
    await expect.poll(optionTexts).toEqual(['tax', 'invoice', 'password']);
    await userEvent.keyboard('{Escape}');
    await screen.getByRole('button', { name: 'Clear recent searches' }).click();
    await box.click();
    await expect.poll(optionTexts).toEqual([]);
    expect(screen.getByText('No recent searches').element()).toBeTruthy();
  });
});

describe('Combobox: limit', () => {
  const MANY = Array.from({ length: 30 }, (_, i) => 'Item ' + (i + 1));
  test('shows at most limit matches, with "+N more, keep typing" under them, said with the count', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await render(<SerupaProvider locale="en-US"><Combobox id="lim" aria-label="Item" options={MANY} limit={5} /></SerupaProvider>);   // digits read as en-US
    el('lim').focus();
    await userEvent.keyboard('item');
    expect(st('lim').opts).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5']);
    expect(messagesOf(popOf('lim')).map((m) => m.textContent)).toEqual(['+25 more, keep typing']);
    await expect.poll(() => said.at(-1), { timeout: 3000 }).toBe('30 results. +25 more, keep typing');
    await userEvent.keyboard(' 2');
    expect(st('lim').opts).toEqual(['Item 2', 'Item 20', 'Item 21', 'Item 22', 'Item 23']);
    await userEvent.keyboard('9');
    expect([st('lim').opts, messagesOf(popOf('lim')).length]).toEqual([['Item 29'], 0]);
    seen.disconnect();
  });

  test('its words come from the labels', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><Combobox id="lim" aria-label="Item" options={MANY} limit={10} defaultOpen /></SerupaProvider>);
    await expect.poll(() => messagesOf(popOf('lim')).map((m) => m.textContent)).toEqual(['+20 lagi, terus ketik']);
  });

  test('an option\'s corners nest in the list\'s: its radius less the gap around the option, with the default corners and with data-radius="round" (GR269)', async () => {
    const nest = (outer: Element, inner: Element) => { const o = getComputedStyle(outer), i = getComputedStyle(inner); return [parseFloat(i.borderStartStartRadius), Math.max(0, parseFloat(o.borderStartStartRadius) - (inner.getBoundingClientRect().left - outer.getBoundingClientRect().left))]; };
    await render(<div id="cn-host"><Combobox id="cn" aria-label="City" options={['Bandung', 'Jakarta']} /></div>);
    await userEvent.click(el('cn'));
    const opt = el('cn').parentElement!.querySelector('[role=option]')!, popup = opt.closest('[popover]')!;
    expect(nest(popup, opt)).toEqual([3, 3]);
    el('cn-host').setAttribute('data-radius', 'round');
    const [r, want] = nest(popup, opt);
    expect([r, r]).toEqual([want, 11]);
  });
});

describe('Combobox held state', () => {
  test('held down: the chevron button fills one step past its hover (--combobox-chevron-bg-pressed), with or without a pointer that hovers', async () => {
    await render(<Combobox aria-label="Country" options={COUNTRIES} toggleLabel="All countries" />);
    const b = page.getByRole('button', { name: 'All countries' }).element() as HTMLElement;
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
});

test('mounting with a long option list renders once: neither the mount nor a render with the same options copies the labels it has seen', async () => {
  // The labels seen are kept for a picked option a later answer leaves out. Filling them in a second render on
  // mount, copying every label, made Combobox's stories slower to mount by a fifth here (Benchmarks, 29 Nov).
  const options = Array.from({ length: 2000 }, (_, i) => ({ value: 'v' + i, label: 'Option ' + i }));
  const Real = globalThis.Map, copies: number[] = [];
  globalThis.Map = class extends Real<unknown, unknown> {
    constructor(init?: Iterable<readonly [unknown, unknown]> | null) { super(init); if (init instanceof Real && init.size >= 2000) copies.push(init.size); }
  };
  try {
    const screen = await render(<Combobox aria-label="Item" id="many" options={options} defaultValue="v5" />);
    await screen.rerender(<Combobox aria-label="Item" id="many" options={options} defaultValue="v5" disabled />);
    await screen.rerender(<Combobox aria-label="Item" id="many" options={options} defaultValue="v5" />);
    expect([copies.length, el('many').value]).toEqual([0, 'Option 5']);
  } finally { globalThis.Map = Real; }
});

describe('Combobox: freeText with options whose value and label differ (C19)', () => {
  test('the typed text matching an option’s label marks that option selected', async () => {
    await render(<Combobox id="ftl" aria-label="City" freeText options={[{ value: 'jkt', label: 'Jakarta' }, { value: 'bdg', label: 'Bandung' }]} defaultValue="Jakarta" />);
    el('ftl').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => st('ftl').open).toBe('true');
    const list = el('ftl').closest('[data-component=combobox]')!.querySelector('[role=listbox]')!;
    expect([...list.querySelectorAll('[role=option]')].map((o) => o.getAttribute('aria-selected'))).toEqual(['true', 'false']);
  });
});

describe('Combobox: a list scrolled to its end', () => {
  test('stays where it was scrolled when the popup is placed again (a phone\'s keyboard or a pan of the screen), rather than jumping back to the top', async () => {
    const many = Array.from({ length: 40 }, (_, i) => `Country ${i + 1}`);
    await page.viewport(375, 260);   // a phone with its keyboard up: less room below than the list's own height
    await render(<Combobox id="end" aria-label="Country" options={many} />);
    await userEvent.click(el('end'));
    const list = popOf('end').querySelector<HTMLElement>('[role=listbox]')!;
    await expect.poll(() => list.scrollHeight > list.clientHeight + 50).toBe(true);
    list.scrollTop = list.scrollHeight;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));   // the rows at the end are measured
    const end = list.scrollTop;
    expect(end).toBeGreaterThan(0);
    window.dispatchEvent(new Event('resize'));   // what a phone's keyboard or a pan sends: the popup is placed again
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(list.scrollTop).toBe(end);
  });

  test('clearable with loadOptions: × while the list is open loads the options for an empty search again', async () => {
    const load = async (q: string) => ['Bandung', 'Jakarta', 'Surabaya'].filter((c) => c.toLowerCase().includes(q.toLowerCase()));
    await render(<Combobox id="cl" aria-label="City" clearable defaultValue="Bandung" loadOptions={load} debounce={0} />);
    await userEvent.click(el('cl'));
    await expect.poll(() => st('cl').open).toBe('true');
    await userEvent.fill(el('cl'), 'ban');
    await expect.poll(() => popOf('cl').querySelectorAll('[role=option]').length).toBe(1);
    await userEvent.click(page.getByRole('button', { name: /^Clear/ }));
    await expect.poll(() => popOf('cl').querySelectorAll('[role=option]').length).toBe(3);
  });

  test('controlled, and the app keeps its value when the field is emptied and left: the field shows the value\'s label again', async () => {
    await render(<><Combobox id="cblur" aria-label="Country" options={['Indonesia', 'Japan']} value="Indonesia" onValueChange={() => {}} /><button id="cblur-out">Out</button></>);
    await userEvent.fill(el('cblur'), '   ');
    await userEvent.tab();
    await expect.poll(() => el('cblur').value).toBe('Indonesia');
  });

  test('uncontrolled: emptying the field and leaving it still clears the value and the text', async () => {
    const got: (string | null)[] = [];
    await render(<><Combobox id="cunc" aria-label="Country" options={['Indonesia', 'Japan']} defaultValue="Indonesia" onValueChange={(v) => got.push(v)} /><button>Out</button></>);
    await userEvent.fill(el('cunc'), '');
    await userEvent.tab();
    expect([el('cunc').value, got]).toEqual(['', [null]]);
  });
});

describe('Combobox (audit, 24 December)', () => {
  describe('Combobox — Required single Combobox passes native form validation with non-matching text while loadOptions is pending', () => {
    const el = (id: string) => document.getElementById(id) as HTMLInputElement;

    test('required single combobox with pending loadOptions rejects non-matching text instead of validating an empty hidden value', async () => {
      const load = () => new Promise<ComboboxOption[]>(() => {});
      await render(
        <form id="cbx-req">
          <Combobox id="cbx-r" aria-label="City" name="city" required loadOptions={load} debounce={0} />
          <button id="cbx-out" type="button">Out</button>
        </form>,
      );
      await userEvent.click(el('cbx-r'));
      await userEvent.fill(el('cbx-r'), 'zzz');
      await userEvent.tab();
      const f = document.getElementById('cbx-req') as HTMLFormElement;
      expect(f.checkValidity()).toBe(false);
    });
  });

  describe('Combobox — useFormReset clears the field text when defaultValue is no longer in the latest loadOptions results', () => {
    const el = (id: string) => document.getElementById(id) as HTMLInputElement;
    const popOf = (id: string) => el(id).parentElement!.querySelector('[role=listbox]')!.parentElement as HTMLElement;

    test('form reset with loadOptions keeps the default option label from seen when current loaded options omit it', async () => {
      const load = async (q: string) => (q ? [{ value: 'de', label: 'Germany' }] : [{ value: 'fr', label: 'France' }]);
      await render(
        <form id="cbx-rst">
          <Combobox id="cbx-l" aria-label="Country" name="country" defaultValue="fr" loadOptions={load} debounce={0} />
        </form>,
      );
      await userEvent.click(el('cbx-l'));
      await expect.poll(() => popOf('cbx-l').querySelectorAll('[role=option]').length).toBe(1);
      await userEvent.fill(el('cbx-l'), 'ge');
      await expect.poll(() => popOf('cbx-l').textContent).toContain('Germany');
      (document.getElementById('cbx-rst') as HTMLFormElement).reset();
      await expect.poll(() => el('cbx-l').value).toBe('France');
    });
  });

  describe('Combobox — multiple + onCreate returning an already-selected value removes it instead of keeping it selected', () => {
    const el = (id: string) => document.getElementById(id) as HTMLInputElement;

    test('multiple + onCreate returning an already-selected value keeps it selected instead of removing it', async () => {
      await render(
        <Combobox
          id="cbx-dup"
          aria-label="Tags"
          multiple
          defaultValue={['design']}
          options={[{ value: 'design', label: 'Design' }]}
          onCreate={() => 'design'}
        />,
      );
      await userEvent.click(el('cbx-dup'));
      await userEvent.fill(el('cbx-dup'), 'design-alias');
      await userEvent.keyboard('{ArrowDown}{Enter}');
      const tags = [...el('cbx-dup').closest('[data-component=combobox]')!.querySelectorAll('[data-component=badge]')].map((b) => b.firstChild!.textContent);
      expect(tags).toEqual(['Design']);
    });
  });

  describe('Combobox — limit announces nothing when all shown matches are disabled but additional matches remain', () => {
    const el = (id: string) => document.getElementById(id) as HTMLInputElement;

    test('limit with only disabled matches shown still announces remaining matches', async () => {
      const opts: ComboboxOption[] = [
        { value: '1', label: 'Apple', disabled: true },
        { value: '2', label: 'Apricot' },
      ];
      await render(<Combobox id="cbx-lim" aria-label="Fruit" options={opts} limit={1} />);
      await userEvent.click(el('cbx-lim'));
      await userEvent.fill(el('cbx-lim'), 'ap');
      await new Promise((r) => setTimeout(r, 900));
      const ann = document.querySelector('[data-srp-announcer]')?.textContent ?? '';
      expect(ann).toContain('more');
    });
  });
});

describe("its Field's label", () => {
  test('a click on it focuses the control and leaves the popup shut, as a click on a Select\'s label does', async () => {
    const screen = await render(<Field label="Country"><Combobox options={COUNTRIES} /></Field>);
    await userEvent.click(screen.getByText('Country', { exact: true }));
    const control = screen.getByRole('combobox', { name: 'Country' }).element();
    expect([document.activeElement === control, control.getAttribute('aria-expanded')]).toEqual([true, 'false']);
  });
});


test('a Dialog that closes while a load is out calls the load off: its field has gone (Gemini 31 Dec)', async () => {
  let signal: AbortSignal | null = null;
  const loadOptions = (_t: string, o: { signal: AbortSignal }) => { signal = o.signal; return new Promise<ComboboxOption[]>(() => {}); };
  function Host() {
    const [open, setOpen] = React.useState(true);
    return <><button type="button" onClick={() => setOpen(false)}>Shut</button>
      <Dialog open={open} onOpenChange={setOpen} title="Pick"><Combobox id="dl" aria-label="Country" debounce={0} loadOptions={loadOptions} /></Dialog></>;
  }
  await render(<SerupaProvider locale="en-US"><Host /></SerupaProvider>);
  el('dl').focus();
  await userEvent.keyboard('ca');
  await expect.poll(() => signal).not.toBeNull();
  await userEvent.keyboard('{Escape}{Escape}');
  await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
  await expect.poll(() => signal!.aborted).toBe(true);
});
