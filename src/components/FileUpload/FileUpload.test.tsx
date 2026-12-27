import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, forcedColors, disabledLook, press, fillOf } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { FileUpload, formatFileSize } from './FileUpload';
import { formatNumber } from '../FormattedNumber/formatNumber';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';

const file = (name: string, type: string, size: number) => new File([new Uint8Array(size).fill(1)], name, { type });
const q = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector(sel) as T;
const many = '[data-testid=many]';
const rootOf = (id: string) => document.getElementById(id)!.closest('[data-component=file-upload]') as HTMLElement;
// The chosen files are the items of the named list; rejections are the alert.
// The drop zone is the presentational box: its icon, the title (its first p), the choose button and the hint (the p
// with an id). A chosen file is an item holding an Attachment: its icon, the name (the element whose parts are hidden
// from screen readers), and the name's description (an id ending -meta): the kind, the size, then "Complete" once done.
const ZONE = '[role=presentation]', TITLE = `${ZONE} > p:first-of-type`, HINT = `${ZONE} > p[id]`, NAME = 'span[dir="auto"]:has(> [aria-hidden])', SIZE = '[id$="-meta"] > :nth-child(2)', DONE = '[id$="-meta"] > :nth-child(3)';
const items = (root: Element) => [...root.querySelectorAll<HTMLElement>('ul[aria-label] > li')];
const row = (li: Element) => li.firstElementChild as HTMLElement;
// The whole name: the name's last part, the one screen readers read (the others are hidden from them).
const whole = (n: Element) => n.lastElementChild!.textContent;
const list = (root: Element) => items(root).map((li) => whole(li.querySelector(NAME)!) + ' ' + li.querySelector(SIZE)!.textContent + ' ' + row(li).querySelector<HTMLElement>(':scope > [data-icon]')!.dataset.icon);
const errs = (root: Element) => { const e = root.querySelector('[role=alert]'); return e ? e.getAttribute('role') + ': ' + [...e.querySelectorAll(':scope > p')].map((x) => x.textContent.replace(/^error/, '')).join(' / ') : null; };
const names = (root: Element) => [...root.querySelectorAll(NAME)].map(whole).join();
const input = (root: Element) => root.querySelector('input[type=file]') as HTMLInputElement;
const choose = (root: Element) => root.querySelector(`${ZONE} > button`) as HTMLButtonElement;
// The button opens the picker by clicking the native input; count those clicks and stop the picker from opening.
const watchPicker = (root: Element) => { const w = { opened: 0 }; input(root).addEventListener('click', (e) => { w.opened++; e.preventDefault(); }); return w; };

// en-US, so the sizes are written the same way under every CI locale (GR20).
function Many(props: { rejects?: string[]; fref?: React.Ref<HTMLDivElement> }) {
  return <SerupaProvider locale="en-US"><div style={{ width: '420px' }}><FileUpload id="many" data-testid="many" multiple accept="image/*,.pdf" maxSize={1_000_000} maxFiles={3} hint="Images or PDF, up to 1 MB" name="docs" ref={props.fref} className="extra"
    onReject={(r) => { if (props.rejects) props.rejects.push(r.map((x) => x.reason).join(',')); }} /></div></SerupaProvider>;
}
function Controlled(props: { changes: string[]; setRef: { set?: (f: File[]) => void } }) {
  const [files, set] = React.useState<File[]>([]);
  props.setRef.set = set;
  return <FileUpload id="ctl" files={files} onFilesChange={(f) => { props.changes.push(f.map((x) => x.name).join('|')); set(f); }} />;
}

describe('FileUpload', () => {
  test('a drop area titled "Drag files here" with a "Choose files" button described by the hint; a hidden native input with accept, multiple, name and the given id; ref and className', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Many fref={ref} />);
    const el = q(many), btn = choose(el), inp = input(el);
    expect(ref.current).toBe(el);
    expect(el.className).toMatch(/extra/);
    expect([el.dataset.component, el.querySelector(TITLE)!.textContent, btn.textContent, document.getElementById(btn.getAttribute('aria-describedby')!)!.textContent]).toEqual(['file-upload', 'Drag files here', 'Choose files', 'Images or PDF, up to 1 MB']);
    expect([inp.accept, inp.multiple, inp.name, inp.id, inp.getAttribute('aria-hidden'), inp.tabIndex]).toEqual(['image/*,.pdf', true, 'docs', 'many', 'true', -1]);
  });

  test('pointing at the drop area darkens its dashed edge and leaves its fill as it is; not while disabled, read-only or invalid', async () => {
    await render(<div><FileUpload data-testid="live" /><FileUpload data-testid="off" disabled /><FileUpload data-testid="ro" readOnly /><FileUpload data-testid="bad" invalid /></div>);
    const zone = (id: string) => document.querySelector(`[data-testid=${id}] ${ZONE}`) as HTMLElement;
    const edge = (id: string) => css(zone(id)).borderTopColor;
    for (const id of ['live', 'off', 'ro', 'bad']) {
      const [at, fill] = [edge(id), fillOf(zone(id))];
      await userEvent.hover(zone(id));
      await new Promise((r) => setTimeout(r, 400));
      expect([id, edge(id) !== at, fillOf(zone(id)) === fill]).toEqual([id, id === 'live', true]);
      await userEvent.unhover(zone(id));
    }
    // Read-only shows the plain arrow over the area and its button, not not-allowed: nothing is refused.
    expect([getComputedStyle(zone('ro')).cursor, getComputedStyle(zone('ro').querySelector('button')!).cursor]).toEqual(['default', 'default']);
  });

  test('form: a FileUpload outside its form submits with it (the native input carries the form attribute)', async () => {
    await render(<><form id="fu-f" /><FileUpload data-testid="fuf" name="docs" form="fu-f" /></>);
    const input = q<HTMLInputElement>('[data-testid=fuf] input[type=file]');
    expect([input.form?.id, new FormData(document.getElementById('fu-f') as HTMLFormElement).has('docs')]).toEqual(['fu-f', true]);
  });

  test('a drag that carries no files (text, a link) doesn\'t light the area up or allow a drop; a file drag does', async () => {
    await render(<Many />);
    const zone = q(many).querySelector(ZONE) as HTMLElement;
    const text = new DataTransfer(); text.setData('text/plain', 'hello');
    const enterText = new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: text });
    zone.dispatchEvent(enterText);
    await new Promise((ok) => setTimeout(ok, 50));
    expect([zone.hasAttribute('data-dragging'), enterText.defaultPrevented]).toEqual([false, false]);
    const files = new DataTransfer(); files.items.add(file('a.png', 'image/png', 10));
    zone.dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: files }));
    await expect.poll(() => zone.hasAttribute('data-dragging')).toBe(true);
  });

  test('inside a disabled fieldset, as a native file input: a dropped or pasted file is not taken', async () => {
    const got = vi.fn();
    await render(<fieldset disabled><FileUpload id="fs" onFilesChange={got} /></fieldset>);
    const zone = rootOf('fs').querySelector(ZONE) as HTMLElement;
    const files = new DataTransfer(); files.items.add(file('a.png', 'image/png', 10));
    const enter = new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: files });
    zone.dispatchEvent(enter);
    zone.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: files }));
    zone.dispatchEvent(new DragEvent('dragleave', { bubbles: true, cancelable: true, dataTransfer: files }));
    zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: files }));
    rootOf('fs').dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: files }));
    await new Promise((ok) => setTimeout(ok, 50));
    expect([enter.defaultPrevented, zone.hasAttribute('data-dragging'), got.mock.calls.length]).toEqual([false, false, 0]);
  });

  test('submitted without a required file: no browser bubble on the hidden input; the choose button takes focus and is described by "Choose a file.", the input is invalid; a file clears it', async () => {
    let submitted = 0;
    await render(<form id="req" onSubmit={(e) => { e.preventDefault(); submitted++; }}><FileUpload id="rq" name="doc" required /><button id="go">Send</button></form>);
    const root = rootOf('rq');
    await userEvent.click(document.getElementById('go')!);
    await expect.poll(() => document.activeElement).toBe(choose(root));
    expect([submitted, errs(root), choose(root).hasAttribute('aria-invalid'), input(root).getAttribute('aria-invalid'), choose(root).getAttribute('aria-describedby')!.split(' ').map((i) => document.getElementById(i)!.textContent.replace(/^error/, '')).join(' | ')])
      .toEqual([0, 'alert: Choose a file.', false, 'true', 'Required | Choose a file.']);
    await userEvent.upload(input(root), [file('a.pdf', 'application/pdf', 10)]);
    await expect.poll(() => errs(root)).toBe(null);
    expect(input(root).hasAttribute('aria-invalid')).toBe(false);
  });

  test('accept="*/*", or a list with no type in it, takes every file (bug hunt C11)', async () => {
    for (const accept of ['*/*', ' , ']) {
      const rejected: string[] = [];
      const screen = await render(<FileUpload id="c11" multiple accept={accept} onReject={(r) => rejected.push(...r.map((x) => x.reason))} />);
      await userEvent.upload(input(rootOf('c11')), [file('photo.png', 'image/png', 10), file('doc.pdf', 'application/pdf', 10)]);
      await new Promise((r) => setTimeout(r, 50));
      expect([accept, rejected]).toEqual([accept, []]);
      await screen.unmount();
    }
  });

  test('refusal messages in the provider\'s words: Indonesian under id-ID, the types joined with "atau"', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><FileUpload id="fid" multiple accept="image/*,.pdf" maxSize={1000} maxFiles={1} /></SerupaProvider>);
    const root = rootOf('fid');
    await userEvent.upload(input(root), [file('catatan.txt', 'text/plain', 10), file('besar.png', 'image/png', 4096), file('a.png', 'image/png', 10), file('b.png', 'image/png', 10)]);
    expect(errs(root)).toBe('alert: catatan.txt bukan gambar atau PDF. / besar.png lebih besar dari 1 kB. / b.png tidak ditambahkan: maksimal 1 file.');
  });

  test('a click anywhere on the drop area opens the picker once: its padding, icon, title and hint as well as the button; held down it keeps its fill', async () => {
    await render(<Many />);
    const root = q(many), w = watchPicker(root), zone = root.querySelector<HTMLElement>(ZONE)!;
    for (const part of [zone, zone.querySelector('[data-icon]')!, root.querySelector(TITLE)!, root.querySelector(HINT)!, choose(root)]) await userEvent.click(part, part === zone ? { position: { x: 4, y: 4 } } : { force: true });
    expect(w.opened).toBe(5);
    const rest = getComputedStyle(zone).backgroundColor;
    expect(rest).toBe(color('var(--fill-tertiary)'));   // a large quiet area, one step off what's behind it
    await press(zone, () => { expect(fillOf(zone)).toBe(rest); }, { x: 4, y: 4 });
  });

  test('the button opens the file picker (it clicks the native input, which allows several files)', async () => {
    await render(<Many />);
    const w = watchPicker(q(many));
    await userEvent.click(choose(q(many)));
    expect([w.opened, input(q(many)).multiple]).toEqual([1, true]);
  });

  test('chosen files are listed with a type icon, name and size; the native input holds them; accept and maxSize refuse files in a role="alert" message, a duplicate is skipped and said so (FQ1); maxFiles=3 says why the fourth isn\'t added', async () => {
    const rejects: string[] = [];
    await render(<Many rejects={rejects} />);
    const el = q(many);
    await userEvent.upload(input(el), [file('photo.png', 'image/png', 2048), file('report.pdf', 'application/pdf', 768_000)]);
    expect(list(el)).toEqual(['photo.png 2 kB image', 'report.pdf 768 kB picture_as_pdf']);
    await expect.poll(() => [...input(el).files!].map((f) => f.name).join()).toBe('photo.png,report.pdf');
    await userEvent.upload(input(el), [file('notes.txt', 'text/plain', 10), file('huge.png', 'image/png', 2_000_000), file('photo.png', 'image/png', 2048)]);
    expect([list(el).length, errs(el), rejects.join(';')]).toEqual([2, 'alert: notes.txt isn’t an image or PDF. / huge.png is larger than 1 MB. / photo.png is already added.', 'type,size,duplicate']);
    await userEvent.upload(input(el), [file('a.jpg', 'image/jpeg', 100), file('b.jpg', 'image/jpeg', 100)]);
    expect([list(el).length, errs(el)]).toEqual([3, 'alert: b.jpg wasn’t added: up to 3 files.']);
  });

  test('a row shows the icon Attachment shows for the file\'s kind, by MIME type and then by extension (RU6)', async () => {
    await render(<FileUpload data-testid="kinds" multiple />);
    const el = q('[data-testid=kinds]');
    await userEvent.upload(input(el), [file('Q3.xlsx', '', 10), file('notes.txt', 'text/plain', 10), file('app.tsx', '', 10), file('deck.pptx', '', 10), file('data.bin', '', 10)]);
    expect(items(el).map((li) => row(li).querySelector<HTMLElement>(':scope > [data-icon]')!.dataset.icon)).toEqual(['table_chart', 'description', 'code', 'slideshow', 'draft']);
  });

  test('N9: pasting files with focus on the choose button adds them, checked like dropped ones; a paste with no files, or read-only, adds nothing', async () => {
    await render(<><Many /><FileUpload id="ro" readOnly /></>);
    const el = q(many);
    const paste = (target: Element, ...files: File[]) => {
      const dt = new DataTransfer(); for (const f of files) dt.items.add(f);
      if (!files.length) dt.setData('text/plain', 'hello');
      // Firefox's ClipboardEvent constructor drops the clipboardData it's given and makes an empty one, so the files
      // go on the event itself, where a real paste has them.
      const e = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(e, 'clipboardData', { value: dt });
      target.dispatchEvent(e); return e.defaultPrevented;
    };
    choose(el).focus();
    expect(paste(choose(el), file('image.png', 'image/png', 40), file('notes.txt', 'text/plain', 10))).toBe(true);
    await expect.poll(() => names(el)).toBe('image.png');
    expect([input(el).files!.length, errs(el)]).toEqual([1, 'alert: notes.txt isn’t an image or PDF.']);
    expect(paste(choose(el))).toBe(false);
    expect(names(el)).toBe('image.png');
    const ro = rootOf('ro');
    expect(paste(choose(ro), file('shot.png', 'image/png', 40))).toBe(false);
    expect(names(ro)).toBe('');
  });

  test('a screenshot pasted with focus on the choose button is added in Chrome before 125, which sends the paste to the body', async () => {
    await render(<Many />);
    const el = q(many);
    const paste = (...files: File[]) => {
      const dt = new DataTransfer(); for (const f of files) dt.items.add(f);
      const e = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(e, 'clipboardData', { value: dt });
      document.body.dispatchEvent(e); return e.defaultPrevented;
    };
    expect(paste(file('away.png', 'image/png', 40))).toBe(false);   // focus outside: the page's own paste
    expect(names(el)).toBe('');
    choose(el).focus();
    expect(paste(file('shot.png', 'image/png', 40))).toBe(true);
    await expect.poll(() => names(el)).toBe('shot.png');
  });

  test('an error under it is a Field error\'s size, 12px, with the icon centred on the first line (GR392)', async () => {
    await render(<><Field label="Contract" error="Add the signed contract"><FileUpload id="gr392f" /></Field><FileUpload id="gr392" accept="image/*" /></>);
    const fieldError = document.querySelector('[data-icon="error"]')!.parentElement!;   // the only error until the upload
    await userEvent.upload(input(rootOf('gr392')), [file('notes.txt', 'text/plain', 10)]);
    await expect.poll(() => rootOf('gr392').querySelector('[role=alert] > p')).not.toBeNull();
    const look = (text: Element, icon: Element) => [css(text).fontSize, css(text).lineHeight, css(text).gap, Math.round(icon.getBoundingClientRect().height)];
    const own = rootOf('gr392').querySelector('[role=alert] > p')!;
    expect(look(own, own.querySelector('[data-icon]')!)).toEqual(look(fieldError, fieldError.querySelector('[data-icon]')!));
    expect(css(own).fontSize).toBe('12px');
  });

  test('L8E110: files that are all refused (a duplicate, a wrong type) call no onFilesChange; the list is as it was', async () => {
    const changes: string[] = [];
    await render(<FileUpload id="l8e110" multiple accept="image/*" onFilesChange={(f) => changes.push(f.map((x) => x.name).join('|'))} />);
    const el = rootOf('l8e110');
    await userEvent.upload(input(el), [file('photo.png', 'image/png', 20)]);
    await userEvent.upload(input(el), [file('photo.png', 'image/png', 20), file('notes.txt', 'text/plain', 10)]);
    expect([names(el), changes]).toEqual(['photo.png', ['photo.png']]);
  });

  test('a refused pick leaves the shown files on the input, so the form sends what the list shows, in single and multiple mode (GR75)', async () => {
    await render(<><form id="gr75-1"><FileUpload id="gr75a" name="report" accept=".pdf" maxSize={50} /></form><form id="gr75-2"><FileUpload id="gr75b" name="report" multiple accept=".pdf" maxSize={50} /></form></>);
    const sent = (id: string) => new FormData(document.getElementById(id) as HTMLFormElement).getAll('report').map((f) => (f as File).name).join();
    for (const [id, form] of [['gr75a', 'gr75-1'], ['gr75b', 'gr75-2']]) {
      const el = rootOf(id!);
      await userEvent.upload(input(el), [file('ok.pdf', 'application/pdf', 10)]);
      await userEvent.upload(input(el), [file('big.pdf', 'application/pdf', 100)]);
      await expect.poll(() => sent(form!)).toBe('ok.pdf');
      await userEvent.upload(input(el), [file('photo.png', 'image/png', 10)]);
      await expect.poll(() => sent(form!)).toBe('ok.pdf');
      expect([id, names(el), errs(el) !== null]).toEqual([id, 'ok.pdf', true]);
    }
  });

  test('the remove button (named "Remove report.pdf") takes the file off the list, clears old messages and moves focus to the next file\'s remove button (FQ1)', async () => {
    await render(<Many />);
    const el = q(many);
    await userEvent.upload(input(el), [file('photo.png', 'image/png', 2048), file('report.pdf', 'application/pdf', 10), file('a.jpg', 'image/jpeg', 100), file('b.jpg', 'image/jpeg', 100)]);
    expect(errs(el)).not.toBeNull();
    await userEvent.click(items(el)[0]!.querySelector('button')!);
    await expect.poll(() => document.activeElement!.getAttribute('aria-label')).toBe('Remove report.pdf');
    expect([names(el), items(el)[0]!.querySelector('button')!.getAttribute('aria-label'), !!el.querySelector('[role=alert]')]).toEqual(['report.pdf,a.jpg', 'Remove report.pdf', false]);
  });

  test('dragging files over the area highlights it; dropping adds them and ends the highlight', async () => {
    await render(<Many />);
    const zone = q(`${many} > ${ZONE}`), dt = new DataTransfer();
    dt.items.add(new File([new Uint8Array(300)], 'drop.gif', { type: 'image/gif' }));
    zone.dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt }));
    await expect.poll(() => zone.className).toMatch(/zone--over/);
    zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    await expect.poll(() => zone.className).not.toMatch(/zone--over/);
    expect(names(q(many))).toBe('drop.gif');
  });

  test('the drop area is fill-tertiary with a dashed border at rest, border-strong under the pointer, and stays dashed while files are dragged over it, in every theme', async () => {
    await render(<Many />);
    const zone = q(`${many} > ${ZONE}`);
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; }'; document.head.appendChild(still);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      await userEvent.unhover(zone);
      await expect.poll(() => zone.matches(':hover')).toBe(false);
      expect([th, css(zone).borderTopColor, css(zone).borderTopStyle, css(zone).backgroundColor]).toEqual([th, color('var(--border)'), 'dashed', color('var(--fill-tertiary)')]);
      await userEvent.hover(zone, { position: { x: 8, y: 8 } });
      expect([th, css(zone).borderTopColor, css(zone).backgroundColor]).toEqual([th, color('var(--border-strong)'), color('var(--fill-tertiary)')]);
      zone.setAttribute('data-over', '');
      expect([th, css(zone).borderTopStyle, css(zone).borderTopColor]).toEqual([th, 'dashed', color('var(--fg-accent)')]);
      zone.removeAttribute('data-over');
    }
    still.remove(); document.documentElement.setAttribute('data-theme', 'blue-light');
  });

  test('forced colors: the drag-over area keeps a Highlight border, unlike the resting one', async () => {
    await render(<Many />);
    const zone = q(`${many} > ${ZONE}`), dt = new DataTransfer();
    dt.items.add(new File(['x'], 'a.txt', { type: 'text/plain' }));   // only a drag of files highlights the area
    const r = await forcedColors(async (active) => {
      if (!active) return null;
      const rest = css(zone).borderTopColor;
      zone.dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt }));
      await expect.poll(() => zone.className).toMatch(/zone--over/);
      return [css(zone).borderTopColor !== rest, css(zone).borderTopStyle];
    });
    if (r) expect(r).toEqual([true, 'dashed']);
  });

  test('single file (no multiple): "Drag a file here", "Choose a file"; a new file replaces the old one; onFilesChange gets the list; controlled: clearing it from outside empties it', async () => {
    const changes: string[] = [], setRef: { set?: (f: File[]) => void } = {};
    await render(<Controlled changes={changes} setRef={setRef} />);
    const el = rootOf('ctl');
    expect([el.querySelector(TITLE)!.textContent, choose(el).textContent, input(el).multiple]).toEqual(['Drag a file here', 'Choose a file', false]);
    await userEvent.upload(input(el), file('one.png', 'image/png', 10));
    await userEvent.upload(input(el), file('two.png', 'image/png', 10));
    expect([changes.join(';'), list(el).length]).toEqual(['one.png;two.png', 1]);
    React.act(() => setRef.set!([]));
    await expect.poll(() => list(el).length).toBe(0);
  });

  test('in a Field: the button is named "Due date, Choose a file" and described by the Field\'s hint, then its own; outside a Field it keeps its own name', async () => {
    await render(<>
      <Field label="Due date" hint="The signed form"><FileUpload data-testid="fu1" hint="PDF, up to 5 MB" /></Field>
      <FileUpload data-testid="fu2" />
    </>);
    const root = (t: string) => document.querySelector<HTMLElement>(`[data-testid=${t}]`)!;
    const text = (ids: string | null) => (ids || '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' / ');
    const b = choose(root('fu1'));
    expect([text(b.getAttribute('aria-labelledby')), text(b.getAttribute('aria-describedby')), root('fu1').getAttribute('aria-describedby')])
      .toEqual(['Due date / Choose a file', 'The signed form / PDF, up to 5 MB', null]);
    expect([choose(root('fu2')).getAttribute('aria-labelledby'), choose(root('fu2')).textContent]).toEqual([null, 'Choose a file']);
  });

  test('ref.current.focus() and autoFocus land on the choose button, as a form library focusing the first invalid field expects; disabled, nothing is focused', async () => {
    const on = React.createRef<HTMLDivElement>(), off = React.createRef<HTMLDivElement>();
    await render(<>
      <FileUpload id="ffa" autoFocus />
      <FileUpload id="ffr" ref={on} />
      <FileUpload id="ffd" ref={off} disabled />
    </>);
    await expect.poll(() => document.activeElement).toBe(choose(rootOf('ffa')));
    expect(rootOf('ffa').hasAttribute('autofocus')).toBe(false);
    on.current!.focus();
    expect(document.activeElement).toBe(choose(rootOf('ffr')));
    off.current!.focus();
    expect(document.activeElement).toBe(choose(rootOf('ffr')));
    expect(on.current).toBe(rootOf('ffr'));
  });

  test('disabled: the button and input are disabled, the area in the neutral disabled colors', async () => {
    await render(<FileUpload id="dis" disabled />);
    const el = rootOf('dis');
    expect([choose(el).disabled, input(el).disabled]).toEqual([true, true]);
    await expect.poll(() => disabledLook(el.querySelector(ZONE))).toBe('neutral');
    // Nothing inside is faded: the area and its button are drawn in the neutral disabled colors at full opacity.
    let shown = 1;
    for (let n: Element | null = choose(el); n && n !== el; n = n.parentElement) shown *= Number(getComputedStyle(n).opacity);
    expect(shown).toBe(1);
  });

  test('in a Field with an error and required: the button is described by "Required" first, then the error (a button supports neither aria-invalid nor aria-errormessage, TF1b), the input is aria-invalid, the native input required, the area outlined in danger; nothing leaks onto the wrapper and React doesn\'t warn', async () => {
    const seen: string[] = [], orig = console.error;
    console.error = (...a: unknown[]) => { seen.push(a.map(String).join(' ')); };
    try {
      await render(<>
        <Field label="Contract" error="Add the signed contract" required><FileUpload data-testid="fi1" required /></Field>
        <FileUpload id="fi2" invalid readOnly={false} />
        <FileUpload id="fi3" />
      </>);
    } finally { console.error = orig; }
    const root = document.querySelector<HTMLElement>('[data-testid=fi1]')!, b = choose(root);
    const text = (ids: string | null) => (ids || '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' / ');
    expect([b.hasAttribute('aria-invalid'), b.hasAttribute('aria-errormessage'), b.hasAttribute('aria-required'), text(b.getAttribute('aria-describedby')), input(root).required, input(root).getAttribute('aria-invalid')])
      .toEqual([false, false, false, 'Required / Add the signed contract', true, 'true']);
    expect(['invalid', 'required', 'readonly', 'aria-invalid', 'aria-required', 'aria-readonly'].filter((a) => root.hasAttribute(a))).toEqual([]);
    expect(seen.filter((m) => /invalid|required|readOnly/i.test(m))).toEqual([]);
    const zone = (id: string) => getComputedStyle(rootOf(id).querySelector(ZONE)!);
    expect([rootOf('fi2').className, zone('fi2').borderTopStyle, zone('fi2').borderTopColor === zone('fi3').borderTopColor, input(rootOf('fi3')).hasAttribute('aria-invalid')])
      .toEqual(['srp-file-upload srp-file-upload--invalid', 'dashed', false, false]);   // dashed as at rest: only its color says invalid
  });

  test('invalid with your own aria-errormessage: the message joins the button\'s description once, and the drop area is presentational with no state (TF1b)', async () => {
    await render(<><p id="up-err">Upload a PDF</p><FileUpload id="fe" invalid aria-errormessage="up-err" /><FileUpload id="fe2" invalid aria-errormessage="up-err" aria-describedby="up-err" disabled /></>);
    const b = choose(rootOf('fe')), b2 = choose(rootOf('fe2'));
    expect([b.getAttribute('aria-describedby'), b2.getAttribute('aria-describedby'), b.hasAttribute('aria-errormessage'), input(rootOf('fe')).getAttribute('aria-invalid')]).toEqual(['up-err', 'up-err', false, 'true']);
    const zone = b2.parentElement!;   // the drop area holds the button
    expect([zone.getAttribute('role'), zone.hasAttribute('aria-disabled'), rootOf('fe2').getAttribute('aria-disabled'), rootOf('fe').hasAttribute('aria-disabled')]).toEqual(['presentation', false, 'true', false]);
  });

  test('readOnly: the files are listed (and submitted) without remove buttons; the button stays focusable (aria-disabled) but opens no picker; dropped files are ignored', async () => {
    const changes: string[] = [];
    await render(<form id="rof"><FileUpload id="ro" name="doc" readOnly files={[file('a.pdf', 'application/pdf', 10)]} onFilesChange={(f) => { changes.push(f.map((x) => x.name).join()); }} /></form>);
    const el = rootOf('ro'), w = watchPicker(el), b = choose(el);
    await expect.poll(() => input(el).files?.length).toBe(1);
    expect([names(el), el.querySelector('ul[aria-label] > li button'), b.disabled, b.getAttribute('aria-disabled'), input(el).disabled, el.className])
      .toEqual(['a.pdf', null, false, 'true', false, 'srp-file-upload srp-file-upload--readonly']);
    b.focus();
    expect(document.activeElement).toBe(b);
    await userEvent.keyboard('{Enter}');
    await userEvent.click(el.querySelector(ZONE)!, { position: { x: 4, y: 4 } });
    const dt = new DataTransfer(); dt.items.add(file('b.pdf', 'application/pdf', 10));
    el.querySelector(ZONE)!.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    expect([w.opened, changes, names(el), new FormData(document.getElementById('rof') as HTMLFormElement).getAll('doc').length]).toEqual([0, [], 'a.pdf', 1]);
  });

  test('formatFileSize steps by 1000: 0 bytes, 12 bytes, 999 bytes, 1 kB, 1.5 kB, 10 MB, 3.3 GB; 1024 is 1 kB', () => {
    expect([0, 12, 999, 1000, 1500, 10_000_001, 3.25e9, 1024].map((b) => formatFileSize(b)).join('|')).toBe('0 bytes|12 bytes|999 bytes|1 kB|1.5 kB|10 MB|3.3 GB|1 kB');
  });

  test('contrast: text 4.5:1 (also while dragging), the icon and outline (also invalid) 3:1, in every theme', async () => {
    await render(<Many />);
    const el = q(many);
    await userEvent.upload(input(el), file('photo.png', 'image/png', 10));
    await userEvent.upload(input(el), file('x.txt', 'text/plain', 1));
    const prevBg = document.body.style.background; document.body.style.background = 'var(--bg-raised)';
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const zone = el.querySelector(ZONE)!, zs = getComputedStyle(zone), pg = getComputedStyle(document.body).backgroundColor, ib = getComputedStyle(row(items(el)[0]!)).backgroundColor;
      const c = (sel: string) => getComputedStyle(el.querySelector(sel)!).color;
      const pairs: Array<[string, string, string, number]> = [['title', c(TITLE), zs.backgroundColor, 4.5], ['hint', c(HINT), zs.backgroundColor, 4.5], ['icon', c(`${ZONE} > [data-icon]`), zs.backgroundColor, 3], ['error', c('[role=alert] > p'), pg, 4.5], ['file name', c(NAME), ib, 4.5], ['size', c(SIZE), ib, 4.5]];
      zone.setAttribute('data-over', '');
      const zo = getComputedStyle(zone).backgroundColor;
      pairs.push(['hint while dragging', c(HINT), zo, 4.5], ['title while dragging', c(TITLE), zo, 4.5]);
      zone.removeAttribute('data-over');
      el.setAttribute('data-invalid', '');
      pairs.push(['invalid outline', getComputedStyle(zone).borderTopColor, pg, 3]);
      el.removeAttribute('data-invalid');
      for (const [k, fg, bg, min] of pairs) { const r = contrast(fg, bg); n++; if (r < min) low.push(`${th} ${k} ${r.toFixed(2)}`); }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light'); still.remove(); document.body.style.background = prevBg;
    expect(low).toEqual([]);
    expect(n).toBe(54);
  });

  test('--file-upload-zone-bg overrides one upload', async () => {
    await render(<FileUpload id="tok" style={{ '--file-upload-zone-bg': 'rgb(1, 2, 3)' } as React.CSSProperties} />);
    await expect.poll(() => getComputedStyle(rootOf('tok').querySelector(ZONE)!).backgroundColor).toBe('rgb(1, 2, 3)');
  });

  test('keyboard: Tab reaches the choose button first (the hidden input and the drop area are skipped); Enter and Space open the file picker; Tab then reaches each file\'s remove button, named after the file; Enter removes the file and focus moves to the one before it, and to the choose button once none are left (FQ1)', async () => {
    await render(<Many />);
    const el = q(many), w = watchPicker(el);
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(choose(el));
    await userEvent.keyboard('{Enter}');
    expect(w.opened).toBe(1);
    await userEvent.keyboard(' ');
    expect(w.opened).toBe(2);
    await userEvent.upload(input(el), [file('a.png', 'image/png', 10), file('b.pdf', 'application/pdf', 10)]);
    await expect.poll(() => items(el).length).toBe(2);
    choose(el).focus();
    const stops: Array<string | null> = [];
    for (let i = 0; i < 2; i++) { await userEvent.keyboard('{Tab}'); stops.push(document.activeElement!.getAttribute('aria-label')); }
    expect(stops).toEqual(['Remove a.png', 'Remove b.pdf']);
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => items(el).length).toBe(1);
    await expect.poll(() => document.activeElement!.getAttribute('aria-label')).toBe('Remove a.png');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => items(el).length).toBe(0);
    await expect.poll(() => document.activeElement).toBe(choose(el));
  });

  test('a refused type says what is accepted, in words from accept: "a PNG or JPG", "an SVG", "an audio file or MP4"; a type with no short name keeps the general message', async () => {
    await render(<>
      <FileUpload id="fa" accept=".png,.jpg,.jpeg" />
      <FileUpload id="fb" accept="image/svg+xml" />
      <FileUpload id="fc" accept="audio/*,video/mp4" />
      <FileUpload id="fd" accept=".csv,application/vnd.ms-excel" />
    </>);
    const msgs: string[] = [];
    for (const id of ['fa', 'fb', 'fc', 'fd']) {
      await userEvent.upload(input(rootOf(id)), [file('photo.heic', 'image/heic', 10)]);
      msgs.push(errs(rootOf(id))!);
    }
    expect(msgs).toEqual(['alert: photo.heic isn’t a PNG or JPG.', 'alert: photo.heic isn’t an SVG.', 'alert: photo.heic isn’t an audio file or MP4.', 'alert: photo.heic: this type of file isn’t accepted.']);
  });
  test('L8E12: accept takes the names a file picker treats as one: .jpg lets photo.jpeg in, image/jpg a JPEG, .tiff a .tif', async () => {
    await render(<><FileUpload id="ax" multiple accept=".jpg,.tiff" /><FileUpload id="am" multiple accept="image/jpg" /></>);
    const ax = rootOf('ax'), am = rootOf('am');
    await userEvent.upload(input(ax), [file('photo.jpeg', 'image/jpeg', 10), file('scan.TIF', 'image/tiff', 10), file('a.png', 'image/png', 10)]);
    await userEvent.upload(input(am), [file('b.jpg', 'image/jpeg', 10), file('c.png', 'image/png', 10)]);
    await expect.poll(() => [items(ax).length, items(am).length]).toEqual([2, 1]);
  });
  test('a <label for> that focuses the hidden input (as its click does) hands focus to the choose button', async () => {
    await render(<><label htmlFor="ful">Attachment</label><FileUpload id="ful" /></>);
    const inp = document.getElementById('ful') as HTMLInputElement;
    inp.focus();
    await expect.poll(() => document.activeElement && document.activeElement.closest('[data-component=file-upload] [role=presentation] > button')).toBeTruthy();
    expect(document.activeElement).not.toBe(inp);
  });
  test('L8E6: the form\'s reset empties the list with the input, and a controlled list keeps its files on the input', async () => {
    function Kept() { const [files, setFiles] = React.useState<File[]>([]); return <FileUpload id="fk" multiple files={files} onFilesChange={setFiles} />; }
    await render(<form id="fr"><FileUpload id="fo" multiple /><Kept /></form>);
    const own = rootOf('fo'), kept = rootOf('fk');
    await userEvent.upload(input(own), [file('a.pdf', 'application/pdf', 10), file('b.pdf', 'application/pdf', 10)]);
    await userEvent.upload(input(kept), [file('c.pdf', 'application/pdf', 10)]);
    await expect.poll(() => [items(own).length, items(kept).length]).toEqual([2, 1]);
    (document.getElementById('fr') as HTMLFormElement).reset();
    await expect.poll(() => items(own).length).toBe(0);
    await expect.poll(() => [input(own).files!.length, items(kept).length, input(kept).files!.length]).toEqual([0, 1, 1]);
  });

});

describe('FileUpload: drops, folders and what is said (FQ1)', () => {
  const said = () => document.querySelector('[data-srp-announcer]')?.textContent ?? '';
  const fileDrag = (type: string, target: EventTarget) => {
    const dt = new DataTransfer(); dt.items.add(file('stray.png', 'image/png', 10));
    const e = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt });
    target.dispatchEvent(e);
    return e.defaultPrevented;
  };
  test('a file dropped outside the area doesn\'t open in the tab while a FileUpload can take it; a text drag, a read-only one and an unmounted one leave the page alone', async () => {
    const screen = await render(<Many />);
    const out = document.createElement('div'); document.body.appendChild(out);
    try {
      expect([fileDrag('dragover', out), fileDrag('drop', out)]).toEqual([true, true]);
      const text = new DataTransfer(); text.setData('text/plain', 'hi');
      const t = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: text }); out.dispatchEvent(t);
      expect(t.defaultPrevented).toBe(false);
      await screen.rerender(<FileUpload readOnly />);
      expect(fileDrag('drop', out)).toBe(false);
      await screen.unmount();
      expect(fileDrag('drop', out)).toBe(false);
    } finally { out.remove(); }
  });

  test('adding and removing are said politely: one file by name, several by count; in the provider\'s words', async () => {
    await render(<Many />);
    const el = q(many);
    await userEvent.upload(input(el), [file('report.pdf', 'application/pdf', 10)]);
    await expect.poll(said).toBe('report.pdf added.');
    await userEvent.upload(input(el), [file('a.png', 'image/png', 10), file('b.png', 'image/png', 10)]);
    await expect.poll(said).toBe('2 files added.');
    await userEvent.click(items(el)[0]!.querySelector('button')!);
    await expect.poll(said).toBe('report.pdf removed.');
  });

  test('Indonesian words for what is said and the new messages', async () => {
    await render(<SerupaProvider labels={idLabels}><FileUpload id="idfu" multiple /></SerupaProvider>);
    const el = rootOf('idfu');
    await userEvent.upload(input(el), [file('laporan.pdf', 'application/pdf', 10)]);
    await expect.poll(said).toBe('laporan.pdf ditambahkan.');
    await userEvent.upload(input(el), [file('laporan.pdf', 'application/pdf', 10)]);
    expect(errs(el)).toBe('alert: laporan.pdf sudah ditambahkan.');
    await userEvent.click(items(el)[0]!.querySelector('button')!);
    await expect.poll(said).toBe('laporan.pdf dihapus.');
  });

  test('a dropped folder is refused with reason "folder" and a message, while the files dropped with it are added', async () => {
    const rejects: string[] = [];
    await render(<Many rejects={rejects} />);
    const zone = q(`${many} > ${ZONE}`), folder = new File([], 'Invoices'), pic = file('a.png', 'image/png', 10);
    // A real folder can't be put in a synthetic DataTransfer; this one says what the browser says for a dropped folder.
    const dt = { types: ['Files'], files: [folder, pic], dropEffect: 'none', items: [{ kind: 'file', webkitGetAsEntry: () => ({ isDirectory: true }) }, { kind: 'file', webkitGetAsEntry: () => ({ isDirectory: false }) }] };
    const e = new DragEvent('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'dataTransfer', { value: dt });
    zone.dispatchEvent(e);
    await expect.poll(() => names(q(many))).toBe('a.png');
    expect([errs(q(many)), rejects.join(';')]).toEqual(['alert: Invoices is a folder: choose the files in it instead.', 'folder']);
  });
});

describe('FileUpload: long file names (GR17)', () => {
  const LONG = 'quarterly-report-final-v2-approved-by-finance-department-';
  const fits = (el: Element) => el.scrollWidth <= el.clientWidth + 0.5;
  test.each(['ltr', 'rtl'])('a long name is cut in the middle in a %s page: the year and extension stay, the whole name is read once', async (dir) => {
    await render(<div dir={dir} style={{ width: 320 }}><FileUpload id={'gr17-' + dir} readOnly files={[file(LONG + '2025.pdf', 'application/pdf', 10), file(LONG + '2026.pdf', 'application/pdf', 10), file('a b.pdf', 'application/pdf', 10)]} /></div>);
    // A cut name holds the start (cut), the end (kept) and the whole name for screen readers, in that order; one that
    // fits is one run of text, then the whole name.
    const rows = items(rootOf('gr17-' + dir)).map((li) => li.querySelector(NAME)!);
    await expect.poll(() => rows.map((n) => n.children.length)).toEqual([3, 3, 2]);
    const shown = rows.slice(0, 2).map((n) => { const [start, end] = n.children; return [end!.textContent, fits(end!), fits(start!), css(n).direction]; });
    expect(shown).toEqual([['t-2025.pdf', true, false, 'ltr'], ['t-2026.pdf', true, false, 'ltr']]);
    expect([rows[2]!.children[0]!.textContent, fits(rows[2]!.children[0] as HTMLElement)]).toEqual(['a b.pdf', true]);
    // The start ends where the end begins, with nothing lost or doubled.
    expect(rows.slice(0, 2).map((n) => { const [start, end, read] = n.children; return [whole(n), start!.textContent + end!.textContent, read!.textContent, start!.getAttribute('aria-hidden'), end!.getAttribute('aria-hidden')]; })).toEqual(
      [LONG + '2025.pdf', LONG + '2026.pdf'].map((n) => [n, n, n, 'true', 'true']));
  });

  // A Devanagari conjunct with its vowel sign, a ZWJ family emoji and a decomposed accent are each one character.
  const NAMES = ['राष्ट्रीय रिपोर्ट.pdf', '👨‍👩‍👧‍👦.pdf', 'Cafe\u0301 menu.pdf'];
  test('Devanagari, a ZWJ emoji and a decomposed accent show whole while they fit, and are cut between characters people see when they don\'t', async () => {
    const long = NAMES.map((n) => 'Lampiran panjang sekali untuk rapat bulanan ' + n);
    await render(<><div style={{ width: 460 }}><FileUpload id="gw" readOnly files={NAMES.map((n) => file(n, 'application/pdf', 10))} /></div>
      <div style={{ width: 320 }}><FileUpload id="gc" readOnly files={long.map((n) => file(n, 'application/pdf', 10))} /></div></>);
    const parts = (id: string) => items(rootOf(id)).map((li) => [...li.querySelector(NAME)!.children].filter((c) => c.getAttribute('aria-hidden') === 'true').map((c) => c.textContent));
    expect(parts('gw')).toEqual(NAMES.map((n) => [n]));
    await expect.poll(() => parts('gc').map((p) => p.length)).toEqual([2, 2, 2]);
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    for (const [i, [a, b]] of parts('gc').entries()) {
      expect(a! + b!).toBe(long[i]);
      expect(Array.from(seg.segment(long[i]!), (x) => x.index)).toContain(a!.length);
    }
  });
});

describe('FileUpload as a grid or flex item (GR30)', () => {
  test.each(['ltr', 'rtl'])('in a %s page at 320px, a long file name is cut in the middle and the FileUpload keeps to its grid cell or flex row', async (dir) => {
    const name = 'laporan-keuangan-triwulan-ketiga-2026-final-revisi.pdf';
    await render(<div dir={dir} style={{ width: 320 }}>
      <div style={{ display: 'grid' }}><FileUpload id={'g-' + dir} readOnly files={[file(name, 'application/pdf', 10)]} /></div>
      <div style={{ display: 'flex' }}><FileUpload id={'f-' + dir} readOnly files={[file(name, 'application/pdf', 10)]} /></div>
    </div>);
    const out = ['g-', 'f-'].map((k) => { const r = rootOf(k + dir).getBoundingClientRect(), p = rootOf(k + dir).parentElement!.getBoundingClientRect(); return [Math.round(r.left - p.left), Math.round(p.right - r.right)]; });
    const cut = ['g-', 'f-'].map((k) => { const n = items(rootOf(k + dir))[0]!.querySelector(NAME)!; return n.children[0]!.scrollWidth > n.children[0]!.clientWidth; });
    expect([out, cut]).toEqual([[[0, 0], [0, 0]], [true, true]]);
  });
});

describe('FileUpload: sizes in the reader\'s locale (GR20)', () => {
  // Each row's size, in the name's description (whose direction follows its words).
  const sizes = (root: Element) => [...root.querySelectorAll<HTMLElement>(`li ${SIZE}`)].map((x) => [x.textContent, x.parentElement!.dir]);
  test.each([
    ['en-US', ['1.5 MB', '2 kB'], 'larger than 1 kB'],
    ['id-ID', ['1,5 MB', '2 kB'], 'lebih besar dari 1 kB'],
    ['de-DE', ['1,5 MB', '2 kB'], 'larger than 1 kB'],
  ] as const)('%s: each size and the size in a refusal are written as FormattedNumber writes bytes', async (locale, want, refusal) => {
    await render(<SerupaProvider locale={locale} labels={locale === 'id-ID' ? idLabels : undefined}><FileUpload id={'sz-' + locale} multiple maxSize={1000} readOnly={false} /></SerupaProvider>);
    const root = rootOf('sz-' + locale);
    await userEvent.upload(input(root), [file('big.png', 'image/png', 4096)]);
    expect(errs(root)).toContain(refusal);
    await render(<SerupaProvider locale={locale}><FileUpload id={'sl-' + locale} readOnly files={[file('a.pdf', 'application/pdf', 1_500_000), file('b.png', 'image/png', 2048)]} /></SerupaProvider>);
    expect(sizes(rootOf('sl-' + locale))).toEqual(want.map((w) => [w, 'auto']));
  });

  test('ar-EG writes Arabic digits, and the size is isolated with dir="auto" so an English size in an RTL page isn\'t turned round', async () => {
    await render(<SerupaProvider locale="ar-EG"><div dir="rtl"><FileUpload id="sz-ar" readOnly files={[file('b.png', 'image/png', 2048)]} /></div></SerupaProvider>);
    const [text, dir] = sizes(rootOf('sz-ar'))[0]!;
    expect([/[\u0660-\u0669]/.test(text ?? ''), dir]).toEqual([true, 'auto']);
  });

  test('formatFileSize: a size that rounds up to 1000 of a unit is written in the next one, as formatNumber bytes does', () => {
    expect([1e6 - 1, 1e9 - 1, 999.6 * 1000].map((b) => [formatFileSize(b), formatFileSize(b, 'en-US')])).toEqual([['1 MB', '1 MB'], ['1 GB', '1 GB'], ['1 MB', '1 MB']]);
  });
  test('formatFileSize with a locale matches formatNumber bytes; without one it writes en-US; an index from map() is not a locale', () => {
    expect([formatFileSize(1_500_000, 'de-DE'), formatFileSize(1_500_000), formatFileSize(2048, 1 as unknown as string)]).toEqual(['1,5 MB', '1.5 MB', '2 kB']);
  });
  test('formatFileSize writes a size the one way FormattedNumber does, locale or not: 512 bytes, 1 byte, and 2 PB rather than 2000 TB (GR271)', () => {
    const sizes = [512, 1, 0, 2e15, 999.6 * 1e12];
    expect(sizes.map((b) => formatFileSize(b))).toEqual(sizes.map((b) => formatNumber(b, 'en-US', { format: 'bytes' })));
    expect(sizes.map((b) => formatFileSize(b))).toEqual(['512 bytes', '1 byte', '0 bytes', '2 PB', '1 PB']);
    expect([Infinity, -Infinity, NaN, -1].map((b) => formatFileSize(b))).toEqual(['', '', '', '']);
  });
  test('accept="image/*" falls back to known image extensions when File.type is empty (e.g. HEIC)', async () => {
    await render(<FileUpload id="heic" accept="image/*" multiple />);
    const root = rootOf('heic');
    // Pasted, not uploaded: a file input given these fills in the type from the name, so File.type wouldn't be empty.
    const dt = new DataTransfer(); for (const f of [file('photo.heic', '', 128), file('bad.exe', '', 128)]) dt.items.add(f);
    const e = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'clipboardData', { value: dt });
    choose(root).focus(); choose(root).dispatchEvent(e);
    await expect.poll(() => names(root)).toBe('photo.heic');
    expect(errs(root)).toMatch(/bad\.exe/);
  });
  test('GR119: the same refusal twice puts a new alert in, so a screen reader says it again', async () => {
    await render(<FileUpload id="fr" accept="image/png" />);
    await userEvent.upload(input(rootOf('fr')), [file('a.pdf', 'application/pdf', 10)]);
    const first = rootOf('fr').querySelector('[role=alert]');
    await userEvent.upload(input(rootOf('fr')), [file('a.pdf', 'application/pdf', 10)]);
    const second = rootOf('fr').querySelector('[role=alert]');
    expect([errs(rootOf('fr')), second !== first, first!.isConnected]).toEqual(['alert: a.pdf isn’t a PNG.', true, false]);
  });
});

describe('FileUpload: each file\'s upload and thumbnails (N9)', () => {
  const said = () => document.querySelector('[data-srp-announcer]')?.textContent ?? '';
  const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), (ch) => ch.charCodeAt(0));
  const a = file('a.png', 'image/png', 10), b = file('b.pdf', 'application/pdf', 10), c = file('c.pdf', 'application/pdf', 10);
  type S = import('./FileUpload').FileUploadStatus;
  function Uploads(props: { status: Map<File, S>; retried?: string[]; readOnly?: boolean; retry?: boolean }) {
    return <SerupaProvider locale="en-US"><FileUpload id="up" multiple files={[a, b, c]} readOnly={props.readOnly} fileStatus={(f) => props.status.get(f)}
      onRetry={props.retry === false ? undefined : (f) => props.retried?.push(f.name)} /></SerupaProvider>;
  }

  test('uploading: a bar under the name, named by the file, with its progress (or moving on its own); done: "Uploaded" after the size; error: the message and a retry button named for the file', async () => {
    const retried: string[] = [];
    const screen = await render(<Uploads retried={retried} status={new Map<File, S>([[a, { state: 'uploading', progress: 40 }], [b, { state: 'uploading' }], [c, { state: 'done' }]])} />);
    const el = rootOf('up');
    await expect.element(screen.getByRole('progressbar', { name: 'a.png' })).toHaveAttribute('aria-valuenow', '40');
    await expect.element(screen.getByRole('progressbar', { name: 'b.pdf' })).not.toHaveAttribute('aria-valuenow');
    expect([items(el)[2]!.querySelector(DONE)!.textContent, items(el)[0]!.querySelector(DONE)]).toEqual(['Complete', null]);
    await screen.rerender(<Uploads retried={retried} status={new Map<File, S>([[a, { state: 'error' }], [b, { state: 'error', message: 'The server is busy.' }]])} />);
    expect(screen.container.querySelectorAll('[role=progressbar]').length).toBe(0);
    const retry = screen.getByRole('button', { name: 'Try again b.pdf' });
    await expect.element(retry).toHaveAccessibleDescription('The server is busy.');
    await expect.element(screen.getByRole('button', { name: 'Try again a.png' })).toHaveAccessibleDescription('Couldn’t upload');
    await userEvent.click(retry);
    expect(retried).toEqual(['b.pdf']);
    expect(items(el).map((li) => row(li).className.includes('--error'))).toEqual([true, true, false]);
  });

  test('the retry button, an icon, keeps its full square beside a long failure message, which wraps instead', async () => {
    const long = { state: 'error' as const, message: "The server didn't answer in time, so the file wasn't sent. Try again in a moment, or check your connection." };
    const screen = await render(<div style={{ width: '320px' }}><Uploads status={new Map<File, S>([[a, long]])} /></div>);
    const b = screen.getByRole('button', { name: 'Try again a.png' }).element().getBoundingClientRect();
    expect([Math.round(b.width), Math.round(b.width) === Math.round(b.height)]).toEqual([Math.round(b.height), true]);
  });

  test('a failure message that wraps keeps its icon on the first line, not centred on the whole message', async () => {
    const long = { state: 'error' as const, message: "The server didn't answer in time, so the file wasn't sent. Try again in a moment, or check your connection." };   // two lines under the box, which runs the row's width
    await render(<div style={{ width: '320px' }}><Uploads status={new Map<File, S>([[a, long]])} /></div>);
    const failed = [...document.querySelectorAll('span')].find((s) => s.textContent === long.message)!, icon = failed.querySelector('svg')!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents([...failed.childNodes].find((n) => n.nodeType === 3)!);
    const lines = range.getClientRects();
    expect(lines.length).toBeGreaterThan(1);
    expect(Math.abs((icon.top + icon.bottom) / 2 - (lines[0]!.top + lines[0]!.bottom) / 2)).toBeLessThanOrEqual(1);
  });

  test('no retry button without onRetry or when read-only; removing a file still moves focus to the next remove button', async () => {
    const status = new Map<File, S>([[a, { state: 'error' }]]);
    const screen = await render(<Uploads status={status} retry={false} />);
    expect(screen.container.querySelectorAll('button').length).toBe(4);   // choose + three removes
    await screen.rerender(<Uploads status={status} readOnly />);
    await expect.element(screen.getByRole('button', { name: 'Try again a.png' })).not.toBeInTheDocument();
    function Removable() {
      const [files, set] = React.useState([a, b, c]);
      return <FileUpload multiple files={files} onFilesChange={set} fileStatus={(f) => (f === a ? { state: 'error' } : null)} onRetry={() => {}} />;
    }
    await screen.rerender(<Removable />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove a.png' }));
    await expect.element(screen.getByRole('button', { name: 'Remove b.pdf' })).toHaveFocus();
  });

  test('screen readers hear a file finish or fail after uploading, in the provider\'s words; a file that arrives done says nothing', async () => {
    const screen = await render(<Uploads status={new Map<File, S>([[a, { state: 'uploading', progress: 10 }], [b, { state: 'uploading' }], [c, { state: 'done' }]])} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(said()).not.toMatch(/c\.pdf/);
    await screen.rerender(<Uploads status={new Map<File, S>([[a, { state: 'done' }], [b, { state: 'uploading' }], [c, { state: 'done' }]])} />);
    await expect.poll(said).toBe('a.png: complete');
    await screen.rerender(<Uploads status={new Map<File, S>([[a, { state: 'done' }], [b, { state: 'error' }], [c, { state: 'done' }]])} />);
    await expect.poll(said).toBe('b.pdf: Couldn’t upload');
    await screen.rerender(<SerupaProvider labels={idLabels}><FileUpload multiple files={[a]} fileStatus={() => ({ state: 'uploading' })} /></SerupaProvider>);
    await screen.rerender(<SerupaProvider labels={idLabels}><FileUpload multiple files={[a]} fileStatus={() => ({ state: 'done' })} /></SerupaProvider>);
    await expect.poll(said).toBe('a.png: selesai');
    await expect.element(screen.getByText('Selesai')).toBeVisible();
  });

  test('thumbnails: an image file shows a decorative 40px picture (a canvas, no file URL) in place of its icon; other files, an image the browser can\'t draw, and an upload without thumbnails keep the icon', async () => {
    const photo = new File([PNG], 'photo.png', { type: 'image/png' }), heic = new File([new Uint8Array(8)], 'phone.heic', { type: 'image/heic' });
    const screen = await render(<FileUpload id="th" multiple thumbnails files={[photo, b, heic]} />);
    const el = rootOf('th');
    // What stands first in each row: the picture (a canvas) or a kind icon.
    const first = (li: Element) => { const f = row(li).firstElementChild!; return f.hasAttribute('data-icon') || f.querySelector(':scope > [data-icon]') ? 'icon' : f.querySelector(':scope > canvas') ? 'canvas' : f.tagName; };
    await expect.poll(() => items(el).map(first)).toEqual(['canvas', 'icon', 'icon']);
    const pic = items(el)[0]!.querySelector('canvas')!;
    expect([pic.getAttribute('aria-hidden'), Math.round(pic.getBoundingClientRect().width), Math.round(pic.getBoundingClientRect().height)]).toEqual(['true', 40, 40]);
    await expect.poll(() => pic.width).toBeGreaterThanOrEqual(40);   // drawn, at the screen's pixel ratio
    await screen.rerender(<FileUpload id="th" multiple files={[photo]} />);
    expect(items(el)[0]!.querySelector('canvas')).toBeNull();
  });

  test('"Uploaded", the failed message and the failed outline have contrast in every theme', async () => {
    await render(<Uploads status={new Map<File, S>([[a, { state: 'done' }], [b, { state: 'error' }]])} />);
    const el = rootOf('up'), still = document.createElement('style');
    still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const [ok, bad] = items(el).map(row), bg = css(ok!).backgroundColor;
      const pairs: Array<[string, string, number]> = [['done', css(ok!.querySelector(DONE)).color, 4.5], ['failed', css(bad!.querySelector('[id$="-error"]')).color, 4.5], ['failed outline', getComputedStyle(bad!, '::before').borderTopColor, 3]];
      for (const [k, fg, min] of pairs) { const r = contrast(fg, bg); if (r < min) low.push(`${th} ${k} ${r.toFixed(2)}`); }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light'); still.remove();
    expect(low).toEqual([]);
  });
});

describe('FileUpload: Remove pressed twice', () => {
  test('two quick presses of one Remove call onFilesChange once', async () => {
    const onFilesChange = vi.fn();
    const file = new File(['%PDF-1.4'], 'invoice.pdf', { type: 'application/pdf' });
    function Harness() {
      const [files, setFiles] = React.useState<File[]>([file]);
      return <SerupaProvider locale="en-US"><FileUpload files={files} onFilesChange={(next) => { onFilesChange(next); setFiles(next); }} /></SerupaProvider>;
    }
    const screen = await render(<Harness />);
    const b = screen.getByRole('button', { name: 'Remove invoice.pdf' }).element() as HTMLButtonElement;
    b.click();
    b.click();
    expect(onFilesChange).toHaveBeenCalledTimes(1);
  });
});
