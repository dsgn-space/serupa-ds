import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, css, lowContrast, settle, press, THEMES, contrast } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { CascadeSelect, type CascadeOption } from './CascadeSelect';

/** A few of Indonesia's provinces, regencies and districts, for the stories and tests. */
const regions: CascadeOption[] = [
  { value: 'jabar', label: 'Jawa Barat', children: [
    { value: 'bandung', label: 'Kota Bandung', children: [
      { value: 'coblong', label: 'Coblong' }, { value: 'sukajadi', label: 'Sukajadi' }, { value: 'cicendo', label: 'Cicendo' }, { value: 'lengkong', label: 'Lengkong', disabled: true }] },
    { value: 'bogor', label: 'Kabupaten Bogor', children: [{ value: 'cibinong', label: 'Cibinong' }, { value: 'citeureup', label: 'Citeureup' }] },
    { value: 'bekasi', label: 'Kota Bekasi', children: [{ value: 'bekasi-barat', label: 'Bekasi Barat' }, { value: 'bekasi-timur', label: 'Bekasi Timur' }] }] },
  { value: 'jateng', label: 'Jawa Tengah', children: [
    { value: 'semarang', label: 'Kota Semarang', children: [{ value: 'tembalang', label: 'Tembalang' }, { value: 'banyumanik', label: 'Banyumanik' }] },
    { value: 'solo', label: 'Kota Surakarta', children: [{ value: 'laweyan', label: 'Laweyan' }] }] },
  { value: 'jatim', label: 'Jawa Timur', children: [
    { value: 'surabaya', label: 'Kota Surabaya', children: [{ value: 'gubeng', label: 'Gubeng' }, { value: 'wonokromo', label: 'Wonokromo' }] }] },
  { value: 'bali', label: 'Bali', children: [{ value: 'denpasar', label: 'Kota Denpasar', children: [{ value: 'denpasar-selatan', label: 'Denpasar Selatan' }] }] },
  { value: 'papua', label: 'Papua', disabled: true, children: [] },
];

const levels = ['Provinsi', 'Kabupaten/Kota', 'Kecamatan'];
const button = () => document.querySelector<HTMLButtonElement>('[role=combobox]')!;
const panel = () => document.querySelector<HTMLElement>('[role=dialog]')!;
const lists = () => [...panel().querySelectorAll<HTMLElement>('[role=listbox]')];
const texts = (list: HTMLElement) => [...list.querySelectorAll('[role=option]')].map((o) => o.textContent);
const focused = () => document.activeElement?.textContent;
const until = async (ok: () => boolean, ms = 2000) => { const end = Date.now() + ms; while (!ok() && Date.now() < end) await settle(20); expect(ok()).toBe(true); };

let errors: MockInstance<typeof console.error>;
// Wide enough for the columns side by side (narrower than 640px shows one at a time).
beforeEach(async () => { errors = vi.spyOn(console, 'error'); await page.viewport(900, 700); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); document.documentElement.removeAttribute('data-theme'); });

describe('CascadeSelect', () => {
  test('a second click on the button closes the popup without a change', async () => {
    const changes: string[][] = [];
    await render(<CascadeSelect aria-label="Wilayah" options={regions} onValueChange={(v) => changes.push(v)} />);
    await userEvent.click(button());
    await expect.poll(() => button().getAttribute('aria-expanded')).toBe('true');
    await userEvent.click(button());
    await expect.poll(() => button().getAttribute('aria-expanded')).toBe('false');
    expect([panel().hidden, changes]).toEqual([true, []]);
  });
  test('a chosen path cut short in a narrow field shows whole on hover and on keyboard focus', async () => {
    await render(<div style={{ width: 180 }}><CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} /></div>);
    const t = button().querySelector<HTMLElement>('[data-component="truncated-text"]')!;
    await expect.poll(() => t.hasAttribute('data-truncated')).toBe(true);
    await userEvent.hover(t);
    await expect.poll(() => document.querySelector<HTMLElement>('[data-component="tooltip"][data-state="open"]')?.textContent).toBe(t.textContent);
    expect(t.textContent).toContain('Coblong');
  });

  test('a combobox button (aria-haspopup dialog, collapsed) showing the placeholder, md 32px with a 1px field border and 6px corners; ref, className, data and aria props reach it', async () => {
    const ref = React.createRef<HTMLButtonElement>();
    await render(<CascadeSelect ref={ref} aria-label="Wilayah" className="extra" data-x="y" options={regions} />);
    const b = button(), root = b.parentElement!;
    expect([b.tagName, b.getAttribute('role'), b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded'), b.getAttribute('aria-label'), b.dataset.x, ref.current === b]).toEqual(['BUTTON', 'combobox', 'dialog', 'false', 'Wilayah', 'y', true]);
    expect([root.dataset.component, root.className]).toEqual(['cascade-select', 'srp-cascade-select srp-cascade-select--size-md extra']);
    expect(b.textContent).toBe('Choose…');
    expect([css(b).height, css(b).borderTopWidth, css(b).borderRadius]).toEqual(['32px', '1px', '6px']);
  });

  test('a chosen path reads as words, joined with ›; sizes sm and lg are 24 and 44px', async () => {
    await render(<>
      <CascadeSelect aria-label="A" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} />
      <CascadeSelect aria-label="B" size="sm" options={regions} />
      <CascadeSelect aria-label="C" size="lg" options={regions} />
    </>);
    const bs = [...document.querySelectorAll<HTMLButtonElement>('[role=combobox]')];
    expect(bs[0]!.textContent).toBe('Jawa Barat › Kota Bandung › Coblong');
    expect([css(bs[1]!).height, css(bs[2]!).height]).toEqual(['24px', '44px']);
  });

  test('with no levels, the columns are named "Level 1", "Level 2"… in the locale\'s digits ("Level ١" in ar-EG)', async () => {
    await render(<SerupaProvider locale="ar-EG"><CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} /></SerupaProvider>);
    await userEvent.click(button());
    expect(lists().map((l) => document.getElementById(l.getAttribute('aria-labelledby')!)!.textContent)).toEqual(['Level ١', 'Level ٢', 'Level ٣']);
  });

  test('a click opens a dialog named like the field, with a listbox per level of the chosen path, named by levels; the chosen options are selected and the last one has focus', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} levels={levels} defaultValue={['jabar', 'bandung', 'coblong']} />);
    await userEvent.click(button());
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect([panel().getAttribute('role'), panel().getAttribute('aria-label'), button().getAttribute('aria-controls')]).toEqual(['dialog', 'Wilayah', panel().id]);
    expect(lists().map((l) => document.getElementById(l.getAttribute('aria-labelledby')!)!.textContent)).toEqual(levels);
    expect(texts(lists()[0]!)).toEqual(['Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Bali', 'Papua']);
    expect([...panel().querySelectorAll('[aria-selected=true]')].map((o) => o.textContent)).toEqual(['Jawa Barat', 'Kota Bandung', 'Coblong']);
    await until(() => focused() === 'Coblong');
    expect([...panel().querySelectorAll('[role=option]:has([data-icon=check])')].map((o) => o.textContent)).toEqual(['Coblong']);
  });

  test('keyboard: ArrowDown on the button opens it; Down/Up move in a column (skipping disabled), Right goes into the children, Left back, Enter on a last step chooses and closes, focus returns to the button', async () => {
    const changes: string[][] = [];
    await render(<CascadeSelect aria-label="Wilayah" options={regions} levels={levels} onValueChange={(v) => changes.push(v)} />);
    button().focus();
    await userEvent.keyboard('{ArrowDown}');
    // Nothing chosen: focus goes to the first option, not to the column, so no ring is drawn round it.
    await until(() => focused() === 'Jawa Barat');
    expect([css(document.activeElement).outlineStyle, css(document.activeElement).backgroundColor]).toEqual(['none', color('var(--fill-secondary)')]);
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Jawa Tengah');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Bali');   // Papua is disabled
    await userEvent.keyboard('{Home}{ArrowRight}');
    await until(() => focused() === 'Kota Bandung');
    expect(lists().length).toBe(3);
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Jawa Barat');
    await userEvent.keyboard('{ArrowRight}{ArrowDown}{ArrowRight}');
    await until(() => focused() === 'Cibinong');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(changes).toEqual([['jabar', 'bogor', 'citeureup']]);
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button());
    expect(button().textContent).toBe('Jawa Barat › Kabupaten Bogor › Citeureup');
  });

  test('keyboard: Space or ArrowUp on the button opens it; ArrowUp moves to the previous option; Space on a last step chooses it', async () => {
    const changes: string[][] = [];
    await render(<CascadeSelect aria-label="Wilayah" options={regions} onValueChange={(v) => changes.push(v)} />);
    button().focus();
    await userEvent.keyboard('{ArrowUp}');
    await until(() => focused() === 'Jawa Barat');
    await userEvent.keyboard('{Escape}');
    await until(() => document.activeElement === button());
    await userEvent.keyboard('{Space}');
    await until(() => focused() === 'Jawa Barat');
    await userEvent.keyboard('{End}{ArrowUp}');
    expect(focused()).toBe('Jawa Timur');   // up from Bali
    await userEvent.keyboard('{ArrowRight}');
    await until(() => focused() === 'Kota Surabaya');
    await userEvent.keyboard('{ArrowRight}');
    await until(() => focused() === 'Gubeng');
    await userEvent.keyboard('{Space}');
    expect(changes).toEqual([['jatim', 'surabaya', 'gubeng']]);
    expect([button().getAttribute('aria-expanded'), document.activeElement === button()]).toEqual(['false', true]);
  });

  test('Enter on an option with children goes into them; letters jump to a matching option; Escape closes without a change', async () => {
    const changes: string[][] = [];
    await render(<CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} onValueChange={(v) => changes.push(v)} />);
    await userEvent.click(button());
    await until(() => focused() === 'Coblong');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(focused()).toBe('Jawa Barat');
    await userEvent.keyboard('b');
    expect(focused()).toBe('Bali');
    await userEvent.keyboard('{Enter}');
    await until(() => focused() === 'Kota Denpasar');
    await userEvent.keyboard('{Escape}');
    expect([changes, button().getAttribute('aria-expanded'), document.activeElement === button()]).toEqual([[], 'false', true]);
    expect(button().textContent).toBe('Jawa Barat › Kota Bandung › Coblong');
  });

  test('a click on a parent shows its children in the next column; a click on a last step chooses it; a disabled option does nothing', async () => {
    const changes: string[][] = [];
    await render(<CascadeSelect aria-label="Wilayah" options={regions} onValueChange={(v) => changes.push(v)} />);
    await userEvent.click(button());
    const option = (label: string) => [...panel().querySelectorAll<HTMLElement>('[role=option]')].find((o) => o.textContent === label)!;
    await userEvent.click(option('Papua'), { force: true });
    expect(lists().length).toBe(1);
    await userEvent.click(option('Jawa Timur'));
    expect(texts(lists()[1]!)).toEqual(['Kota Surabaya']);
    await userEvent.click(option('Kota Surabaya'));
    await userEvent.click(option('Gubeng'));
    expect(changes).toEqual([['jatim', 'surabaya', 'gubeng']]);
    expect(panel().hidden).toBe(true);
  });

  test('with selectParents, Enter (or a second click) on a parent chooses it', async () => {
    const changes: string[][] = [];
    await render(<CascadeSelect aria-label="Wilayah" options={regions} selectParents onValueChange={(v) => changes.push(v)} />);
    await userEvent.click(button());
    const option = (label: string) => [...panel().querySelectorAll<HTMLElement>('[role=option]')].find((o) => o.textContent === label)!;
    await userEvent.click(option('Bali'));
    expect(changes).toEqual([]);
    await userEvent.click(option('Bali'));
    expect(changes).toEqual([['bali']]);
  });

  test('loadOptions: children of an option without any load when it is opened, "Loading…" (aria-busy) meanwhile; a failed load says so and tries again next time', async () => {
    // Each load ends when the test says so (settle), not on a timer: a click is a round trip through the driver, and on
    // a slow CI machine a 50ms load had already failed before "Loading…" was read.
    let fail = true, settle = () => {};
    const load = vi.fn((path: CascadeOption[]) => new Promise<CascadeOption[]>((ok, no) => { settle = () => (fail ? no(new Error('x')) : ok([{ value: path[0]!.value + '1', label: path[0]!.label + ' 1' }])); }));
    await render(<CascadeSelect aria-label="Area" options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B', isLeaf: true }]} loadOptions={load} />);
    await userEvent.click(button());
    const option = (label: string) => [...panel().querySelectorAll<HTMLElement>('[role=option]')].find((o) => o.textContent === label)!;
    expect(option('A').querySelector('[data-icon]')).not.toBeNull();
    expect(option('B').querySelector('[data-icon]')).toBeNull();
    await userEvent.click(option('A'));
    const note = () => panel().querySelector<HTMLElement>('[role=status]');
    expect([note()?.textContent, note()?.getAttribute('aria-busy')]).toEqual(['Loading…', 'true']);
    settle();
    // The failure names the way out, and that way works: choosing the option again loads it again.
    await until(() => note()?.textContent === 'Couldn’t load the options. Open that option again to try again.');
    fail = false;
    await userEvent.click(option('A'));
    settle();
    await until(() => !!option('A 1'));
    expect(load).toHaveBeenCalledTimes(2);
    expect(load.mock.calls[0]![0].map((o) => o.value)).toEqual(['a']);
  });

  test('loadOptions: an option whose children load as none is a last step: no empty column, and choosing it again picks it', async () => {
    const onValueChange = vi.fn();
    await render(<CascadeSelect aria-label="Area" options={[{ value: 'a', label: 'A' }]} loadOptions={async () => []} onValueChange={onValueChange} />);
    await userEvent.click(button());
    const option = (label: string) => [...panel().querySelectorAll<HTMLElement>('[role=option]')].find((o) => o.textContent === label)!;
    await userEvent.click(option('A'));
    await until(() => !panel().querySelector('[role=status]'));
    expect([panel().querySelectorAll('[role=listbox]').length, option('A').querySelector('[data-icon]')]).toEqual([1, null]);
    await userEvent.click(option('A'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith(['a'], expect.anything());
  });

  test('loadOptions: a saved value three levels deep reads in words without opening, its levels loaded one at a time', async () => {
    const tree: Record<string, CascadeOption[]> = {
      '32': [{ value: '3273', label: 'Kota Bandung' }],
      '3273': [{ value: '327301', label: 'Coblong', isLeaf: true }],
    };
    const load = vi.fn((path: CascadeOption[]) => new Promise<CascadeOption[]>((ok) => setTimeout(() => ok(tree[path[path.length - 1]!.value] || []), 30)));
    await render(<CascadeSelect aria-label="Alamat" options={[{ value: '32', label: 'Jawa Barat' }]} loadOptions={load} defaultValue={['32', '3273', '327301']} />);
    await until(() => button().textContent === 'Jawa Barat › Kota Bandung › Coblong');
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(load.mock.calls.map((c) => c[0].map((o) => o.value))).toEqual([['32'], ['32', '3273']]);
  });

  test('options with children get "More options: press Right arrow" as their description', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} />);
    await userEvent.click(button());
    const o = panel().querySelector<HTMLElement>('[role=option]')!;
    expect(document.getElementById(o.getAttribute('aria-describedby')!)!.textContent).toBe('More options: press Right arrow');
  });

  test('right to left: Left goes into the children, Right goes back, and the hint says Left', async () => {
    await render(<div dir="rtl"><CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar']} /></div>);
    await userEvent.click(button());
    await until(() => focused() === 'Jawa Barat');
    await userEvent.keyboard('{ArrowLeft}');
    await until(() => focused() === 'Kota Bandung');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Jawa Barat');
    const o = panel().querySelector<HTMLElement>('[role=option]')!;
    expect(document.getElementById(o.getAttribute('aria-describedby')!)!.textContent).toBe('More options: press Left arrow');
  });

  test('the chosen path is a tinted fill alone, with no bar at its start, as in menus and lists', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung']} />);
    await userEvent.click(button());
    const on = panel().querySelector<HTMLElement>('[role=option][aria-selected=true]')!;
    const bar = css(on).boxShadow === 'none' ? 0 : Math.abs(parseFloat(css(on).boxShadow.match(/(-?[\d.]+)px/)![1]!));
    expect([css(on).backgroundColor !== 'rgba(0, 0, 0, 0)', bar]).toEqual([true, 0]);
  });

  test('the chosen path stays tinted while another is looked at, which is gray; the tint deepens with focus, with no outline', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} />);
    button().focus();
    await userEvent.keyboard('{ArrowDown}');
    await until(() => focused() === 'Coblong');
    const option = (label: string) => page.getByRole('option', { name: label, exact: true }).element() as HTMLElement;
    const tint = color('var(--accent-subtle)'), gray = color('var(--fill-secondary)');
    // With focus: the tint, once more over itself, and no outline (forced colors draw one).
    expect([css(option('Coblong')).backgroundColor, css(option('Coblong')).backgroundImage.startsWith('linear-gradient'), css(option('Coblong')).outlineStyle]).toEqual([tint, true, 'none']);
    expect([css(option('Jawa Barat')).backgroundColor, css(option('Jawa Barat')).backgroundImage]).toEqual([tint, 'none']);
    await userEvent.click(option('Jawa Tengah'));
    await until(() => !!page.getByRole('option', { name: 'Kota Semarang' }).query());
    await userEvent.hover(button());
    expect([css(option('Jawa Barat')).backgroundColor, css(option('Jawa Tengah')).backgroundColor]).toEqual([tint, gray]);
    expect([...panel().querySelectorAll('[aria-selected=true]')].map((o) => o.textContent)).toEqual(['Jawa Barat']);
    await userEvent.click(option('Kota Semarang'));
    await userEvent.click(option('Tembalang'));
    await userEvent.click(button());
    expect([...panel().querySelectorAll('[aria-selected=true]')].map((o) => o.textContent)).toEqual(['Jawa Tengah', 'Kota Semarang', 'Tembalang']);
  });

  test('the panel is spaced as Combobox\'s list: 32px rows 4px in from the edges, their corners inside the panel\'s, names in line with the rows\' text, lines between columns full height', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} levels={levels} defaultValue={['jabar', 'bandung', 'coblong']} />);
    await userEvent.click(button());
    await settle();
    const p = panel().getBoundingClientRect(), row = panel().querySelector<HTMLElement>('[role=option]')!, r = row.getBoundingClientRect();
    const col = lists()[1]!.parentElement!, words = document.createRange(); words.selectNodeContents(lists()[0]!.previousElementSibling!);
    const label = row.firstElementChild!.getBoundingClientRect();
    expect([r.height, r.left - p.left, css(row).paddingInlineStart, css(row).borderRadius]).toEqual([32, 5, '8px', '3px']);
    expect(Math.round(words.getBoundingClientRect().left - label.left)).toBe(0);
    expect([col.getBoundingClientRect().height, css(col).borderInlineStartWidth]).toEqual([p.height - 2, '1px']);
  });

  test('hover: the edge darkens from border to border-strong (cascade-select-border-hover), with no fill laid over it; invalid keeps its danger edge', async () => {
    await render(<><CascadeSelect aria-label="Wilayah" options={regions} /><CascadeSelect aria-label="Salah" invalid options={regions} /></>);
    const [ok, bad] = [...document.querySelectorAll<HTMLButtonElement>('[role=combobox]')] as [HTMLButtonElement, HTMLButtonElement];
    const rest = css(ok).backgroundColor;
    expect(css(ok).borderTopColor).toBe(color('var(--border)'));
    await userEvent.hover(ok);
    await expect.poll(() => css(ok).borderTopColor).toBe(color('var(--border-strong)'));
    expect(css(ok).backgroundColor).toBe(rest);
    await userEvent.hover(bad);
    await expect.poll(() => css(bad).borderTopColor).toBe(color('var(--danger)'));
  });

  test('in a Field: the label names the button and the dialog, the error makes it invalid and is its description, required reaches it', async () => {
    await render(<Field label="Alamat" error="Pilih kecamatan." required><CascadeSelect options={regions} /></Field>);
    const b = button();
    expect([b.labels?.[0]?.textContent?.includes('Alamat'), b.getAttribute('aria-invalid'), b.getAttribute('aria-required')]).toEqual([true, 'true', 'true']);
    expect(document.getElementById(b.getAttribute('aria-describedby')!.split(' ')[0]!)!.textContent).toContain('Pilih kecamatan.');
    expect(b.parentElement!.className).toContain('srp-cascade-select--invalid');
    await userEvent.click(b);
    expect(panel().getAttribute('aria-label')).toContain('Alamat');
  });

  test('controlled value and open; onOpenChange says why', async () => {
    const calls: Array<[boolean, string]> = [];
    function C() {
      const [v, setV] = React.useState<string[]>(['jatim', 'surabaya', 'gubeng']);
      const [open, setOpen] = React.useState(false);
      return <CascadeSelect aria-label="Wilayah" options={regions} value={v} onValueChange={setV} open={open} onOpenChange={(o, d) => { calls.push([o, d.reason]); setOpen(o); }} />;
    }
    await render(<C />);
    await userEvent.click(button());
    await until(() => focused() === 'Gubeng');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(button().textContent).toBe('Jawa Timur › Kota Surabaya › Wonokromo');
    await userEvent.click(button());
    await userEvent.keyboard('{Escape}');
    expect(calls).toEqual([[true, 'trigger'], [false, 'select'], [true, 'trigger'], [false, 'escape']]);
  });

  test('a click outside closes it; a disabled one can\'t open', async () => {
    await render(<><button>outside</button><CascadeSelect aria-label="Wilayah" options={regions} /><CascadeSelect aria-label="Off" disabled options={regions} /></>);
    await userEvent.click(button());
    expect(panel().hidden).toBe(false);
    await userEvent.click(document.querySelector('button')!);
    expect(panel().hidden).toBe(true);
    const off = document.querySelectorAll<HTMLButtonElement>('[role=combobox]')[1]!;
    expect(off.disabled).toBe(true);
  });

  test('readOnly: focusable, aria-readonly, shows its path; a click, ArrowDown or Space doesn\'t open it; the form still sends the value; field-readonly background, default cursor', async () => {
    const opened: boolean[] = [];
    await render(<form id="f"><CascadeSelect aria-label="Wilayah" name="area" readOnly options={regions} defaultValue={['bali', 'denpasar', 'denpasar-selatan']} onOpenChange={(o) => opened.push(o)} /></form>);
    await userEvent.click(button());
    await userEvent.keyboard('{ArrowDown}{ArrowUp} ');
    expect([document.activeElement === button(), button().disabled, button().getAttribute('aria-readonly'), button().getAttribute('aria-expanded'), panel().hidden, opened,
      new FormData(document.getElementById('f') as HTMLFormElement).get('area'), button().textContent]).toEqual([true, false, 'true', 'false', true, [], 'denpasar-selatan', expect.stringContaining('Denpasar Selatan')]);
    expect([css(button()).backgroundColor, css(button()).cursor]).toEqual([color('var(--fill-secondary)'), 'default']);
  });

  test('a form gets the last value under name, and a reset brings back defaultValue', async () => {
    await render(<form id="f"><CascadeSelect aria-label="Wilayah" name="area" options={regions} defaultValue={['bali', 'denpasar', 'denpasar-selatan']} /></form>);
    const form = document.getElementById('f') as HTMLFormElement;
    expect(new FormData(form).get('area')).toBe('denpasar-selatan');
    await userEvent.click(button());
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{Home}{ArrowRight}{ArrowRight}');
    await until(() => focused() === 'Coblong');
    await userEvent.keyboard('{Enter}');
    expect(new FormData(form).get('area')).toBe('coblong');
    form.reset();
    await until(() => new FormData(form).get('area') === 'denpasar-selatan');
  });

  test('in Indonesian: Pilih…, Tingkat 1', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><CascadeSelect aria-label="Wilayah" options={regions} /></SerupaProvider>);
    expect(button().textContent).toBe('Pilih…');
    await userEvent.click(button());
    expect(document.getElementById(lists()[0]!.getAttribute('aria-labelledby')!)!.textContent).toBe('Tingkat 1');
  });

  test('narrow: one column at a time, with a Back button to the one before', async () => {
    await render(<div style={{ width: 300 }}><CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung']} /></div>);
    await userEvent.click(button());
    await page.viewport(375, 700);
    const shown = () => lists().map((l) => l.parentElement!).filter((c) => css(c).display !== 'none');
    await until(() => shown().length === 1);
    expect(shown()[0]!.textContent).toContain('Kota Bandung');
    const back = shown()[0]!.querySelector<HTMLButtonElement>('button')!;
    expect([css(back).display, back.getAttribute('aria-label')]).toEqual(['flex', 'Back']);
    const size = css(back.querySelector('svg')).fontSize;
    await userEvent.click(back);
    await until(() => shown()[0]!.textContent.includes('Jawa Tengah'));
    // Its chevron is as big as the options' own.
    expect(size).toBe(css(shown()[0]!.querySelector('[role=option] svg')).fontSize);
  });

  test('contrast in every theme: text 4.5:1 on the field, placeholder and chevron 3:1, the soft border 1.3:1; option text, level names and notes 4.5:1 on the panel and on the highlight; the check 3:1', () => {
    expect(lowContrast([
      ['text', 'var(--fg)', 'var(--fill-quaternary)', 4.5],
      ['placeholder, a step back from a value as in Input', 'var(--fg-tertiary)', 'var(--fill-quaternary)', 3],
      ['chevron', 'var(--fg-tertiary)', 'var(--fill-quaternary)', 3],
      ['border, soft by design: under 3:1 on purpose, held to 1.3:1 (README, Accessibility)', 'var(--border)', 'var(--fill-quaternary)', 1.3],
      ['border on page, soft by design: under 3:1 on purpose, held to 1.3:1', 'var(--border)', 'var(--bg-raised)', 1.3],
      ['option', 'var(--fg)', 'var(--bg-raised)', 4.5],
      ['level', 'var(--fg-secondary)', 'var(--bg-raised)', 4.5],
      ['highlighted', 'var(--fg)', 'var(--accent-subtle)', 4.5],
      ['hovered', 'var(--fg)', 'var(--fill-secondary)', 4.5],
      ['check', 'var(--fg-accent)', 'var(--bg-raised)', 3],
      ['focus', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3],
    ])).toEqual([]);
  });

  test('focus looks like the other fields\': the border and a 1px ring hugging it take the focus color, with a transparent outline for forced colors; it stays while the panel is open', async () => {
    await render(<CascadeSelect aria-label="Region" options={regions} levels={levels} />);
    const ring = color('var(--srp-focus-ring, var(--fg-accent))');
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(button());
    await expect.poll(() => css(button()).borderTopColor).toBe(ring);
    const s = css(button());
    expect([s.boxShadow.includes(ring), /0px 0px 0px 1px/.test(s.boxShadow), s.outlineWidth, s.outlineColor, s.outlineOffset]).toEqual([true, true, '2px', 'rgba(0, 0, 0, 0)', '0px']);
    await userEvent.keyboard('{ArrowDown}');
    await until(() => !!panel() && !panel().hidden && document.activeElement !== button());
    expect(css(button()).borderTopColor).toBe(ring);
  });

  test('the chosen path keeps its labels at the weight of the others, so a long name wraps the same once picked; a start bar marks each (GR269)', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} />);
    await userEvent.click(button());
    const on = [...panel().querySelectorAll<HTMLElement>('[aria-selected=true]')], off = panel().querySelector<HTMLElement>('[role=option]:not([aria-selected=true])')!;
    expect(on.map((o) => css(o).fontWeight)).toEqual(on.map(() => css(off).fontWeight));
    expect(on.map((o) => /inset/.test(css(o).boxShadow))).toEqual([true, true, true]);
    expect(css(off).boxShadow).toBe('none');
  });
});

describe('CascadeSelect held state', () => {
  test('held down: an option fills one step past its hover (--cascade-select-option-bg-pressed), with or without a pointer that hovers', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} />);
    await userEvent.click(button());
    const b = page.getByRole('option', { name: 'Bali' }).element() as HTMLElement;
    // Its icon or text keeps 3:1 (4.5:1 for an option's text) on the held fill in every theme.
    const low = await press(b, async () => {
      await expect.poll(() => css(b).backgroundColor).toBe(color('var(--fill)'));
      const out: string[] = [];
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        const r = contrast(css(b).color, css(b).backgroundColor);
        if (r < 4.5) out.push(`${th}: ${r.toFixed(2)}`);
      }
      document.documentElement.removeAttribute('data-theme');
      return out;
    });
    expect(low).toEqual([]);
  });
});

describe('CascadeSelect: Enter on a parent (Audit 5 CMP-09)', () => {
  test('goes into its column on its first item, as → does', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} levels={levels} />);
    button().focus();
    await userEvent.keyboard('{ArrowDown}');
    await until(() => focused() === 'Jawa Barat');
    await userEvent.keyboard('{Home}{Enter}');
    await until(() => focused() === 'Kota Bandung');
    expect(lists().length).toBe(3);
  });
});

test('turning disabled on while open closes it, and turning it off again leaves it closed (hunt 4)', async () => {
  const opens: boolean[] = [];
  const { rerender } = await render(<CascadeSelect aria-label="Region" options={regions} defaultOpen onOpenChange={(o) => opens.push(o)} />);
  const btn = () => document.querySelector<HTMLButtonElement>('[role=combobox]')!;
  expect(btn().getAttribute('aria-expanded')).toBe('true');
  await rerender(<CascadeSelect aria-label="Region" options={regions} defaultOpen disabled onOpenChange={(o) => opens.push(o)} />);
  expect(btn().getAttribute('aria-expanded')).toBe('false');
  await rerender(<CascadeSelect aria-label="Region" options={regions} defaultOpen onOpenChange={(o) => opens.push(o)} />);
  expect(btn().getAttribute('aria-expanded')).toBe('false');
});

describe('CascadeSelect: the 18 December audit and bug hunt', () => {
  test('narrow: children loading, failing or loading as none keep focus in the panel, never on the page', async () => {
    await page.viewport(375, 700);
    let answer!: { ok: (k: CascadeOption[]) => void; no: () => void };
    const opts: CascadeOption[] = [{ value: 'a', label: 'Area A' }, { value: 'b', label: 'Area B' }];
    await render(<><button>Before</button><CascadeSelect aria-label="Area" options={opts} loadOptions={() => new Promise((ok, no) => { answer = { ok, no: () => no(new Error('down')) }; })} /></>);
    button().focus();
    await userEvent.keyboard('{ArrowDown}');
    await until(() => panel().contains(document.activeElement));
    await userEvent.keyboard('{Enter}');
    await until(() => !!answer);
    expect(panel().contains(document.activeElement)).toBe(true);
    answer.no();
    await settle(50);
    expect(panel().contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{Escape}');
    await until(() => document.activeElement === button());
    await userEvent.keyboard('{ArrowDown}');
    await until(() => panel().contains(document.activeElement));
    answer = undefined!;
    await userEvent.keyboard('{Enter}');
    await until(() => !!answer);
    answer.ok([]);
    await until(() => focused() === 'Area A');
  });

  test('aria-labelledby names the panel too', async () => {
    await render(<><h2 id="cs-h">Location</h2><CascadeSelect aria-labelledby="cs-h" options={regions} levels={levels} /></>);
    await userEvent.click(button());
    expect([panel().getAttribute('aria-labelledby'), panel().hasAttribute('aria-label')]).toEqual(['cs-h', false]);
  });

  test('in a disabled fieldset the button looks as disabled does: its fill, its text and the disabled cursor', async () => {
    await render(<><fieldset disabled><CascadeSelect aria-label="In" options={regions} /></fieldset><CascadeSelect aria-label="Off" disabled options={regions} /></>);
    const [inSet, off] = [...document.querySelectorAll<HTMLButtonElement>('[role=combobox]')];
    const look = (b: HTMLElement) => [css(b).backgroundColor, css(b).color, css(b).cursor];
    expect(look(inSet!)).toEqual(look(off!));
  });

  test('Alt, Ctrl or ⌘ with an arrow, Home or End is the browser\'s: focus and columns stay', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung']} defaultOpen />);
    page.getByRole('option', { name: 'Kota Bandung' }).element().focus();
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}{Control>}{ArrowDown}{/Control}{Meta>}{ArrowUp}{/Meta}{Control>}{End}{/Control}');
    expect([focused(), lists().length]).toEqual(['Kota Bandung', 3]);
  });

  test('StrictMode: open on arrival (defaultOpen) leaves focus where it is', async () => {
    await render(<React.StrictMode><button>Before</button><CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar']} defaultOpen /></React.StrictMode>);
    await settle(50);
    expect(panel().contains(document.activeElement)).toBe(false);
  });

  test('controlled open that the app keeps true: Escape leaves focus in the panel', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} open onOpenChange={() => {}} />);
    const o = page.getByRole('option', { name: 'Coblong' }).element() as HTMLElement;
    o.focus();
    await userEvent.keyboard('{Escape}');
    expect(document.activeElement).toBe(o);
  });

  test('ArrowUp in a column with nothing highlighted goes to its last option that can be picked', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} />);
    button().focus();
    await userEvent.keyboard('{ArrowUp}');
    await until(() => focused() === 'Jawa Barat');
    await userEvent.keyboard('{ArrowUp}');
    expect(focused()).toBe('Bali');
  });

  test('a form reset takes away the required marking a failed submit left', async () => {
    await render(<form onSubmit={(e) => e.preventDefault()}><CascadeSelect aria-label="Area" name="area" required options={regions} /><button type="submit">Send</button><button type="reset">Reset</button></form>);
    await userEvent.click(page.getByRole('button', { name: 'Send' }));
    await until(() => button().getAttribute('aria-invalid') === 'true');
    await userEvent.click(page.getByRole('button', { name: 'Reset' }));
    await until(() => !button().hasAttribute('aria-invalid'));
    expect(button().hasAttribute('aria-invalid')).toBe(false);
  });

  test('Ctrl or Meta with ArrowDown is left to the browser; inside a disabled fieldset it looks disabled', async () => {
    await render(<><CascadeSelect aria-label="A" options={regions} /><fieldset disabled><CascadeSelect aria-label="B" options={regions} /></fieldset><CascadeSelect aria-label="C" options={regions} disabled /></>);
    const [a, b, c] = [...document.querySelectorAll<HTMLButtonElement>('[role=combobox]')];
    a!.focus();
    await userEvent.keyboard('{Control>}{ArrowDown}{/Control}{Meta>}{ArrowDown}{/Meta}');
    expect(a!.getAttribute('aria-expanded')).toBe('false');
    const look = (x: Element) => [getComputedStyle(x).backgroundColor, getComputedStyle(x).color, getComputedStyle(x).cursor];
    expect(look(b!)).toEqual(look(c!));
  });
});

describe('CascadeSelect: a controlled close where the app moves focus', () => {
  test('the app closes it and focuses another field: focus stays on that field', async () => {
    function App() {
      const [open, setOpen] = React.useState(true);
      const other = React.useRef<HTMLInputElement>(null);
      return <><CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} open={open} onOpenChange={(o) => { setOpen(o); if (!o) other.current?.focus(); }} /><input ref={other} aria-label="Next" /></>;
    }
    await render(<App />);
    (page.getByRole('option', { name: 'Coblong' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Escape}');
    await settle();
    expect(document.activeElement).toBe(page.getByRole('textbox', { name: 'Next' }).element());
  });
});

describe("its Field's label", () => {
  test('a click on it focuses the control and leaves the popup shut, as a click on a Select\'s label does', async () => {
    const screen = await render(<Field label="Region"><CascadeSelect options={regions} /></Field>);
    await userEvent.click(screen.getByText('Region', { exact: true }));
    const control = screen.getByRole('combobox', { name: 'Region' }).element();
    expect([document.activeElement === control, control.getAttribute('aria-expanded')]).toEqual([true, 'false']);
  });

  test('HUNT: narrow, the column\'s listbox is named by its level alone, not "Back" and the level', async () => {
    await page.viewport(375, 700);
    await render(<CascadeSelect aria-label="Wilayah" options={regions} levels={levels} defaultValue={['jabar', 'bandung']} />);
    await userEvent.click(button());
    await until(() => focused() === 'Kota Bandung');
    await expect.element(page.getByRole('listbox', { name: 'Kabupaten/Kota', exact: true })).toBeInTheDocument();
  });
});

describe('CascadeSelect: Gemini, 26 December', () => {
  test('AUD-002: aria-readonly="true" keeps aria-readonly on the button and it doesn\'t open', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} aria-readonly="true" />);
    expect(button().getAttribute('aria-readonly')).toBe('true');
    await userEvent.click(button());
    await userEvent.keyboard('{ArrowDown}');
    expect(button().getAttribute('aria-expanded')).toBe('false');
  });

  test('AUD-003: choosing the path already chosen closes it without calling onValueChange', async () => {
    const onValueChange = vi.fn();
    await render(<CascadeSelect aria-label="Wilayah" options={regions} defaultValue={['jabar', 'bandung', 'coblong']} onValueChange={onValueChange} />);
    await userEvent.click(button());
    await until(() => focused() === 'Coblong');
    await userEvent.keyboard('{Enter}');
    await until(() => button().getAttribute('aria-expanded') === 'false');
    expect([onValueChange.mock.calls.length, document.activeElement === button()]).toEqual([0, true]);
  });

  test('AUD-004: focus moving outside closes it with the reason "blur"; a click outside is still "outside"', async () => {
    const reasons: string[] = [];
    await render(<><CascadeSelect aria-label="Wilayah" options={regions} onOpenChange={(o, d) => { if (!o) reasons.push(d.reason); }} /><button id="cs-after">After</button></>);
    await userEvent.click(button());
    await until(() => button().getAttribute('aria-expanded') === 'true');
    (document.getElementById('cs-after') as HTMLButtonElement).focus();
    await until(() => button().getAttribute('aria-expanded') === 'false');
    await userEvent.click(button());
    await until(() => button().getAttribute('aria-expanded') === 'true');
    await userEvent.click(document.body, { position: { x: 600, y: 5 } });
    await until(() => button().getAttribute('aria-expanded') === 'false');
    expect(reasons).toEqual(['blur', 'outside']);
  });
});

describe('CascadeSelect: keys from the focused option, a prevented key, a name of spaces (Gemini 31 Dec)', () => {
  test('with nothing chosen, ArrowUp on the first option stays there, as ArrowDown counts from it', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} />);
    button().focus();
    await userEvent.keyboard('{ArrowDown}');
    await until(() => focused() === 'Jawa Barat');
    await userEvent.keyboard('{ArrowUp}');
    await new Promise((r) => setTimeout(r, 50));
    expect(focused()).toBe('Jawa Barat');
  });

  test('a key a listener before it prevented moves nothing in the list', async () => {
    await render(<CascadeSelect aria-label="Wilayah" options={regions} />);
    button().focus();
    await userEvent.keyboard('{ArrowDown}');
    await until(() => focused() === 'Jawa Barat');
    const e = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
    e.preventDefault();
    document.activeElement!.dispatchEvent(e);
    await new Promise((r) => setTimeout(r, 50));
    expect(focused()).toBe('Jawa Barat');
  });

  test('an aria-label of spaces leaves the popup named by its Field', async () => {
    await render(<Field label="Region"><CascadeSelect aria-label="   " options={regions} /></Field>);
    await userEvent.click(button());
    await until(() => !!panel());
    expect(panel().getAttribute('aria-label')).toBe('Region');
  });
});
