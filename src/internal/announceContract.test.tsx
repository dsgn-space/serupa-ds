// The announcement contract (E16): every place a component calls announce() is heard while a Dialog is open.
// The page behind a modal dialog is inert, so a screen reader reads nothing there, a live region included; the shared
// regions move into the innermost open modal (announce.ts). Each component's own test reads the region on a page
// with no dialog. Here every call site runs inside an open one, and its message has to land in a live region that is
// inside the dialog: polite (role="status") for news, assertive (role="alert") for an error.
// A component that starts calling announce() fails the last test until it has a row in SITES.
import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { commands, page, userEvent } from 'vitest/browser';
import { Badge } from '../components/Badge/Badge';
import { Button } from '../components/Button/Button';
import { Combobox } from '../components/Combobox/Combobox';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { CopyButton } from '../components/CopyButton/CopyButton';
import { QRCode } from '../components/QRCode/QRCode';
import { Countdown } from '../components/Countdown/Countdown';
import { ChatApproval, ChatMessage } from '../components/Chat/Chat';
import { DataGrid } from '../components/DataGrid/DataGrid';
import { Dialog } from '../components/Dialog/Dialog';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { EventCalendar } from '../components/EventCalendar/EventCalendar';
import { Field } from '../components/Field/Field';
import { FileUpload } from '../components/FileUpload/FileUpload';
import { ImageCropper } from '../components/ImageCropper/ImageCropper';
import { InlineEdit } from '../components/InlineEdit/InlineEdit';
import { Input } from '../components/Input/Input';
import { Lightbox } from '../components/Lightbox/Lightbox';
import { Loader } from '../components/Loader/Loader';
import { LoadMore } from '../components/LoadMore/LoadMore';
import { SerupaProvider } from './provider';
import { topModal } from './layers';
import { MentionInput } from '../components/MentionInput/MentionInput';
import { NumberInput } from '../components/NumberInput/NumberInput';
import { OfflineBanner } from '../components/OfflineBanner/OfflineBanner';
import { Progress } from '../components/Progress/Progress';
import { SaveStatus } from '../components/SaveStatus/SaveStatus';
import { Skeleton } from '../components/Skeleton/Skeleton';
import { Pagination } from '../components/Pagination/Pagination';
import { PasswordInput } from '../components/PasswordInput/PasswordInput';
import { PhoneInput } from '../components/PhoneInput/PhoneInput';
import { Kanban } from '../components/Kanban/Kanban';
import { TagGroup } from '../components/TagGroup/TagGroup';
import { SortableList } from '../components/SortableList/SortableList';
import { TransferList } from '../components/TransferList/TransferList';
import { FieldList } from '../components/FieldList/FieldList';
import { Splitter } from '../components/Splitter/Splitter';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../components/Table/Table';
import { toast, Toaster } from '../components/Toast/Toast';

// A reply whose versions the app keeps: the next one is said once it shows.
function Versions() {
  const [at, setAt] = React.useState(1);
  return <ChatMessage branch={at} branches={3} onBranchChange={setAt}>One</ChatMessage>;
}

function RemovableTags() {
  const [items, setItems] = React.useState([{ id: 'a', label: 'Design' }, { id: 'b', label: 'Bug' }]);
  return <TagGroup aria-label="Labels" items={items} onRemove={(id) => setItems((t) => t.filter((x) => x.id !== id))} />;
}

interface Site {
  /** What sits in the dialog, at step 0 and after next(). */
  ui: (step: number) => React.ReactElement;
  /** Makes the component speak: as people do, or by moving to step 1. */
  act: (next: () => Promise<void>) => Promise<void>;
  /** What is said, and in which region. */
  says: RegExp;
  assertive?: true;
}

const $ = (sel: string) => document.querySelector(sel) as HTMLElement;
const ITEMS = ['Apollo', 'Gemini', 'Mercury'].map((name) => ({ id: name, name }));

// Keyed "Component" or "Component: what happens"; the part before the colon is the component that calls announce().
const SITES: Record<string, Site> = {
  'Button: successText once the action is done': {
    ui: () => <Button id="go" onClick={async () => {}} successText="Invite sent">Send invite</Button>,
    act: async () => { await userEvent.click($('#go')); }, says: /Invite sent/ },
  'Badge: loadingLabel when it starts loading': {
    ui: (s) => <Badge loading={s === 1} loadingLabel="Refreshing status">Live</Badge>,
    act: (next) => next(), says: /Refreshing status/ },
  'Loader: its label when it shows': {
    ui: (s) => (s ? <Loader label="Loading results" delay={0} /> : <span />),
    act: (next) => next(), says: /Loading results/ },
  'Skeleton: its label when it shows': {
    ui: (s) => (s ? <Skeleton label="Loading profile" delay={0} /> : <span />),
    act: (next) => next(), says: /Loading profile/ },
  'Toast: a toast': {
    ui: () => <span />,
    act: async () => { React.act(() => { toast({ title: 'Link copied', duration: 0 }); }); }, says: /Link copied/ },
  'Toast: a danger toast interrupts': {
    ui: () => <span />,
    act: async () => { React.act(() => { toast({ title: 'Upload failed', tone: 'danger', duration: 0 }); }); }, says: /Upload failed/, assertive: true },
  'FieldList: a row added': {
    ui: () => <FieldList label="Guests" itemLabel={(i) => `Guest ${i + 1}`} newItem={() => ''} addLabel="Add guest">{(_row, { label }) => <input aria-label={label} />}</FieldList>,
    act: async () => { await userEvent.click(page.getByRole('button', { name: 'Add guest' })); }, says: /Guest/ },
  'Combobox: how many options match once typing stops': {
    ui: () => <Combobox aria-label="Planet" options={['Mars', 'Mercury', 'Venus']} />,
    act: async () => { await userEvent.click($('input[role="combobox"]')); await userEvent.keyboard('M'); }, says: /[2٢] results/ },
  'CommandPalette: how many commands match once typing stops (the palette is a dialog on top)': {
    ui: (s) => <CommandPalette open={!!s} hotkey={false} commands={[{ id: 'a', label: 'Mars' }, { id: 'b', label: 'Mercury' }, { id: 'c', label: 'Venus' }]} />,
    act: async (next) => { await next(); await expect.poll(() => document.activeElement?.getAttribute('role')).toBe('combobox'); await userEvent.keyboard('M'); }, says: /[2٢] commands/ },
  'EmptyState: a result with announce as it appears': {
    ui: (s) => (s ? <EmptyState announce title="No results for “mars”" /> : <span />),
    act: (next) => next(), says: /No results for “mars”/ },
  'Field: a new error message': {
    ui: (s) => <Field label="Email" error={s ? 'Enter an email address with an @' : 'Enter an email address'}><Input /></Field>,
    act: (next) => next(), says: /Enter an email address with an @/ },
  'ImageCropper: the picture fails to load': {
    ui: (s) => (s ? <ImageCropper aria-label="Photo" src="data:image/png;base64,broken" /> : <span />),
    act: (next) => next(), says: /The picture couldn’t be loaded/ },
  'OfflineBanner: the connection drops': {
    ui: (s) => <OfflineBanner online={s !== 1} />,
    act: (next) => next(), says: /You’re offline/ },
  'FileUpload: a file added': {
    ui: () => <FileUpload id="fu" />,
    act: async () => { await userEvent.upload($('#fu'), [new File(['x'], 'report.pdf', { type: 'application/pdf' })]); }, says: /report\.pdf added/ },
  'FileUpload: a file removed': {
    ui: () => <FileUpload id="fu" />,
    act: async () => { await userEvent.upload($('#fu'), [new File(['x'], 'report.pdf', { type: 'application/pdf' })]); await userEvent.click($('[data-component="file-upload"] li button')); }, says: /report\.pdf removed/ },
  'InlineEdit: a failed save': {
    ui: () => <InlineEdit label="Slug" defaultValue="apollo" validate={(x) => (x.includes(' ') ? 'Use dashes instead of spaces.' : null)} />,
    act: async () => { await userEvent.click($('[data-component="inline-edit"] button')); await userEvent.fill($('[data-component="inline-edit"] input'), 'apollo plan'); await userEvent.keyboard('{Enter}'); }, says: /Use dashes instead of spaces/ },
  'Lightbox: the picture it moved to, and where it is (the Lightbox is a dialog on top)': {
    ui: (s) => <Lightbox open={!!s} items={[{ src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: 'Mars' }, { src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: 'Venus' }]} />,
    act: async (next) => { await next(); await expect.poll(() => document.activeElement?.closest('dialog')?.textContent).toContain('Mars'); await userEvent.keyboard('{End}'); }, says: /Venus, [2٢]/ },
  'LoadMore: what a load added': {
    ui: (s) => <SerupaProvider locale="en-US"><LoadMore onLoadMore={() => {}} count={s ? 40 : 20} total={134} /></SerupaProvider>,   // pinned: the digits follow the browser's locale
    act: (next) => next(), says: /20 more loaded\. Showing 40 of 134/ },
  'MentionInput: how many people match once typing stops': {
    ui: () => <MentionInput aria-label="Comment" options={[{ id: 'a', label: 'Mars' }, { id: 'b', label: 'Mercury' }, { id: 'c', label: 'Venus' }]} />,
    act: async () => { await userEvent.click($('textarea')); await userEvent.keyboard('@M'); }, says: /[2٢] results/ },
  'NumberInput: typed text that isn\'t a number': {
    ui: () => <NumberInput id="qty" aria-label="Quantity" defaultValue={5} />,
    act: async () => { await userEvent.fill($('#qty'), 'abc'); $('#qty').blur(); }, says: /“abc” wasn’t accepted/, assertive: true },
  'SortableList: picking an item up with Space': {
    ui: () => <SortableList items={ITEMS} getKey={(t) => t.id} getLabel={(t) => t.name} renderItem={(t) => t.name} onReorder={() => {}} />,
    act: async () => { $('button[aria-label$=" Gemini"]').focus(); await userEvent.keyboard(' '); }, says: /Gemini.*2.*3/ },
  'Countdown: a step it crosses': {
    ui: (s) => <SerupaProvider locale="en-US"><Countdown seconds={s === 1 ? 60 : 61} label="Time left" announceAt={[60]} /></SerupaProvider>,
    act: (next) => next(), says: /Time left: 1 minute/ },
  'TransferList: what Add moved, and where': {
    ui: () => <SerupaProvider locale="en-US"><TransferList aria-label="Columns" options={[{ value: 'a', label: 'Name' }, { value: 'b', label: 'Email' }]} /></SerupaProvider>,
    act: async () => { await userEvent.click($('input[value="a"]')); await userEvent.click([...document.querySelectorAll<HTMLElement>('dialog button')].find((b) => b.textContent === 'Add')!); }, says: /Name moved to Chosen/ },
  'DataGrid: how many cells were copied': {
    ui: () => <SerupaProvider locale="en-US"><DataGrid aria-label="Stock" columns={[{ key: 'name', header: 'Name' }, { key: 'qty', header: 'Qty' }]} rows={[{ id: 'a', name: 'Kopi', qty: 4 }]} /></SerupaProvider>,   // pinned: the count follows the locale's digits
    act: async () => { await userEvent.click(document.querySelector('[role="gridcell"]') as HTMLElement); await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}'); await userEvent.copy(); }, says: /2 cells copied/ },
  'Kanban: picking a card up with Space': {
    ui: () => <Kanban aria-label="Board" columns={[{ id: 'a', title: 'To do', items: ITEMS }, { id: 'b', title: 'Done', items: [] }]} getKey={(t) => t.id} getLabel={(t) => t.name} renderCard={(t) => t.name} onMove={() => {}} />,
    act: async () => { $('button[aria-label="Move Gemini"]').focus(); await userEvent.keyboard(' '); }, says: /Gemini.*To do.*2.*3/ },
  'EventCalendar: an event moved a day with Shift and an arrow key': {
    ui: () => <SerupaProvider locale="en-US"><EventCalendar events={[{ id: 'r', title: 'Design review', start: new Date(2025, 2, 4, 14), end: new Date(2025, 2, 4, 15) }]} defaultMonth={new Date(2025, 2, 1)} onEventMove={() => {}} /></SerupaProvider>,   // pinned: the dates follow the browser's locale
    act: async () => { $('[data-event-id="r"]').focus(); await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}'); }, says: /Design review.*March 5/ },
  'TagGroup: a tag removed with Delete': {
    ui: () => <RemovableTags />,   // the app takes it out of items: only then is it said removed
    act: async () => { $('[data-tag-id="a"]').focus(); await userEvent.keyboard('{Delete}'); }, says: /Design/ },
  'Splitter: a press on the handle that starts placing it': {
    ui: () => <Splitter style={{ width: '400px', height: '100px' }}><p>Start</p><p>End</p></Splitter>,
    act: async () => { await userEvent.click($('[role=separator]')); }, says: /Press where the handle should go/ },
  'PasswordInput: Caps Lock turning on': {
    ui: () => <PasswordInput aria-label="Password" />,
    act: async () => { const f = $('input'); f.focus(); f.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true, modifierCapsLock: true })); }, says: /Caps Lock is on/ },
  'PhoneInput: how many countries match once typing stops in the country list': {
    ui: () => <PhoneInput aria-label="Phone" defaultCountry="ID" />,
    act: async () => { await userEvent.click($('button[aria-haspopup="listbox"]')); await expect.poll(() => document.activeElement?.getAttribute('role')).toBe('combobox'); await userEvent.keyboard('+62'); }, says: /[0-9٠-٩]+ result/ },
  'Progress: announceComplete when the value reaches max': {
    ui: (s) => <Progress label="Upload" value={s ? 100 : 60} announceComplete />,
    act: (next) => next(), says: /Upload: complete/ },
  'SaveStatus: saved': {
    ui: (s) => <SaveStatus status={s ? 'saved' : 'saving'} />,
    act: (next) => next(), says: /Saved/ },
  'SaveStatus: a failed save': {
    ui: (s) => <SaveStatus status={s ? 'error' : 'saving'} errorText="Couldn’t save: you’re offline" />,
    act: (next) => next(), says: /you’re offline/, assertive: true },
  'Table: a new sort order': {
    ui: (s) => <Table><TableHead><TableRow><TableHeaderCell sort={s ? 'ascending' : 'none'} onSort={() => {}}>Name</TableHeaderCell></TableRow></TableHead><TableBody><TableRow><TableCell>Apollo</TableCell></TableRow></TableBody></Table>,
    act: (next) => next(), says: /Sorted by Name, ascending/ },
  'Chat: an approval answered': {
    ui: (s) => <ChatApproval status={s ? 'approved' : 'pending'}>Reverse refund 2</ChatApproval>,
    act: (next) => next(), says: /Approved: Reverse refund 2/ },
  'Pagination: Go to page': {
    ui: () => <Pagination count={50} jump onPageChange={() => {}} />,
    act: async () => { $('dialog[open] input').focus(); await userEvent.keyboard('7{Enter}'); }, says: /Page [7٧]/ },
  'Chat: the next version of a reply': {
    ui: () => <Versions />,
    act: async () => { await userEvent.click($('button[aria-label="Next response"]')); }, says: /Response 2 of 3/ },
  'CopyButton: copied': {
    ui: () => <CopyButton id="copy" value="https://serupa.dev" />,
    act: async () => { await userEvent.click($('#copy')); }, says: /Copied/ },
  'CopyButton: copying failed': {
    ui: () => <CopyButton id="copy" value="https://serupa.dev" />,
    act: async () => { writeText.mockRejectedValue(new DOMException('Denied', 'NotAllowedError')); vi.spyOn(document, 'execCommand').mockReturnValue(false); await userEvent.click($('#copy')); }, says: /Couldn’t copy/, assertive: true },
  'QRCode: scanned': {
    ui: (s) => <QRCode value="https://serupa.dev/login" label="Sign-in code" status={s ? 'scanned' : 'active'} />,
    act: (next) => next(), says: /Scanned/ },
};

let writeText: ReturnType<typeof vi.fn>;
beforeEach(() => {
  writeText = vi.fn(async () => {});
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
});
afterEach(() => { React.act(() => toast.dismiss()); vi.restoreAllMocks(); });

function InDialog({ site, step }: { site: Site; step: number }) {
  return <><Toaster /><Dialog open onOpenChange={() => {}} title="Settings">{site.ui(step)}</Dialog></>;
}

describe('every announcement is heard inside an open Dialog', () => {
  test.each(Object.entries(SITES))('%s', async (_name, site) => {
    const r = await render(<InDialog site={site} step={0} />);
    await expect.poll(() => !!document.querySelector('dialog[open]')).toBe(true);
    const sel = site.assertive ? '[data-srp-announcer-assertive]' : '[data-srp-announcer]';
    // Every message said from here on, wherever it was said.
    const heard: string[] = [];
    const watch = new MutationObserver(() => {
      for (const el of document.querySelectorAll<HTMLElement>(sel)) if (el.textContent && $('dialog[open]')?.contains(el)) heard.push(el.textContent);
    });
    watch.observe(document.body, { childList: true, characterData: true, subtree: true });
    try {
      await site.act(async () => { await r.rerender(<InDialog site={site} step={1} />); });
      await expect.poll(() => heard.join(' | '), { timeout: 4000 }).toMatch(site.says);
      const region = [...document.querySelectorAll<HTMLElement>(sel)].find((el) => $('dialog[open]').contains(el))!;
      expect([region.getAttribute('role'), region.getAttribute('aria-live')]).toEqual(site.assertive ? ['alert', 'assertive'] : ['status', 'polite']);
    } finally {
      watch.disconnect();
    }
  }, 15_000);

  test('every component that calls announce() has a row above', async () => {
    // The component folders, from the generated index (tools/build/registry.mjs builds it from them).
    const index = await commands.readFile('src/generated/components.ts');
    const DIRS = [...index.matchAll(/from "\.\.\/components\/(\w+)"/g)].map((m) => m[1]);
    const covered = new Set(Object.keys(SITES).map((k) => k.split(':')[0]));
    const callers: string[] = [];
    for (const dir of DIRS) {
      let src = '';
      try { src = await commands.readFile(`src/components/${dir}/${dir}.tsx`); } catch { continue; }
      if (/\bannounce\(/.test(src)) callers.push(dir!);
    }
    expect(callers.length).toBeGreaterThan(5);
    expect(callers.filter((c) => !covered.has(c))).toEqual([]);
  });
});

// The regions move in before showModal(), not after. Leaving <body> changes which of its children is last, so every
// `:last-child` rule asks for the whole page's styles again: moved after, that came on top of the style update
// showModal() makes, and opening a dialog on a page of a few thousand elements took twice as long (about 270 ms more
// at a 4x CPU slowdown). Moved first, the two are one.
describe('the live regions move into a Dialog before it opens', () => {
  test('they are inside the dialog when showModal() runs, and a dialog that fails to open leaves them on the page', async () => {
    await render(<Button>Save</Button>);   // makes the polite region, on <body>
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.parentElement).toBe(document.body);
    const real = HTMLDialogElement.prototype.showModal;
    const at: boolean[] = [];
    vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function (this: HTMLDialogElement) {
      at.push(this.contains(document.querySelector('[data-srp-announcer]')));
      real.call(this);
    });
    const r = await render(<Dialog open onOpenChange={() => {}} title="Settings">Body</Dialog>);
    await expect.poll(() => !!document.querySelector('dialog[open]')).toBe(true);
    expect(at).toEqual([true]);
    await r.rerender(<></>);
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.parentElement).toBe(document.body);
    // showModal() throws (here as if the dialog were already open without being modal): it isn't left on the modal
    // stack, so the regions stay on the page, where they're still heard.
    vi.mocked(HTMLDialogElement.prototype.showModal).mockImplementation(() => { throw new DOMException('already open', 'InvalidStateError'); });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    class Catch extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
      override state = { failed: false };
      static getDerivedStateFromError() { return { failed: true }; }
      override render() { return this.state.failed ? <p>Failed</p> : this.props.children; }
    }
    await r.rerender(<Catch><Dialog open onOpenChange={() => {}} title="Settings">Body</Dialog></Catch>);
    await expect.element(page.getByText('Failed')).toBeInTheDocument();
    expect([topModal(), document.querySelector('[data-srp-announcer]')?.parentElement]).toEqual([null, document.body]);
  });
});
