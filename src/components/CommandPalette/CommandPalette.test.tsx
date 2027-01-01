import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, forcedColors, press, settled } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { CommandPalette, type Command } from './CommandPalette';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const isOpen = (id: string) => (el(id) as HTMLDialogElement).open;
const field = () => document.querySelector<HTMLInputElement>('dialog [role="combobox"]')!;
// The first ancestor with a background of its own (the dialog's panel).
const backdropOf = (e: HTMLElement): string => { for (let x: HTMLElement | null = e; x; x = x.parentElement) { const bg = css(x).backgroundColor; if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg; } return 'rgb(255, 255, 255)'; };
const options = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];
const labels = () => options().map((o) => o.textContent);
const activeLabel = () => document.getElementById(field().getAttribute('aria-activedescendant') || '')?.textContent;
const headings = () => [...document.querySelectorAll('[role="group"]')].map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent);

const COMMANDS: Command[] = [
  { id: 'home', label: 'Home', group: 'Pages' },
  { id: 'settings', label: 'Settings', group: 'Pages', keywords: ['preferences'] },
  { id: 'new', label: 'New project', group: 'Actions' },
  { id: 'off', label: 'Archive project', group: 'Actions', disabled: true },
  { id: 'theme', label: 'Switch theme', group: 'Actions' },
];

describe('CommandPalette', () => {
  test('a modal <dialog> named "Command palette"; ref, className and other props reach it; focus starts in the combobox', async () => {
    const ref = React.createRef<HTMLDialogElement>();
    await render(<CommandPalette id="p" ref={ref} className="extra" data-x="y" defaultOpen commands={COMMANDS} />);
    const d = el('p') as HTMLDialogElement;
    expect([d.tagName, d.open, ref.current === d, d.classList.contains('srp-command-palette'), d.classList.contains('extra'), d.dataset.x, d.getAttribute('aria-label')])
      .toEqual(['DIALOG', true, true, true, true, 'y', 'Command palette']);
    await expect.poll(() => document.activeElement).toBe(field());
    const f = field();
    expect([f.getAttribute('role'), f.getAttribute('aria-expanded'), document.getElementById(f.getAttribute('aria-controls')!)?.getAttribute('role'), f.getAttribute('aria-label')])
      .toEqual(['combobox', 'true', 'listbox', 'Search commands and pages']);
    expect(headings()).toEqual(['Pages', 'Actions']);
    expect(labels()).toEqual(['Home', 'Settings', 'New project', 'Archive project', 'Switch theme']);
    expect(activeLabel()).toBe('Home');
    expect(options()[3]!.getAttribute('aria-disabled')).toBe('true');
  });

  test('it opens near the top and stays there: a phone\'s keyboard taking half the screen, or fewer matches, doesn\'t move it (centered, it jumped up as the keyboard came and down as it went)', async () => {
    const top = () => Math.round(el('kb').querySelector('div')!.getBoundingClientRect().top);
    await page.viewport(375, 667);
    await render(<CommandPalette id="kb" defaultOpen commands={COMMANDS} />);
    const atRest = top();
    await page.viewport(375, 330);   // the keyboard is up
    const typing = top();
    await userEvent.keyboard('arch');
    await expect.poll(() => options().length).toBe(1);
    expect([atRest, typing, top()]).toEqual([16, 16, 16]);
    await page.viewport(1280, 800);
    expect(top()).toBe(96);
  });

  test('the line under the search field runs to the dialog\'s edges, and the field starts where the commands do', async () => {
    await render(<CommandPalette open onOpenChange={() => {}} commands={[{ id: 'a', label: 'Open' }]} />);
    const field = document.querySelector<HTMLElement>('dialog [role="combobox"]')!, line = field.parentElement!, panel = document.querySelector('dialog > div')!, r = (e: Element) => e.getBoundingClientRect();
    await settled();
    expect([r(line).left - r(panel).left, r(line).right - r(panel).right].map(Math.round)).toEqual([0, 0]);
    expect(Math.round(r(field).left)).toBe(Math.round(r(document.querySelector('dialog [role="listbox"]')!).left));
  });

  test('an option held down fills one step past the highlight (pressed), as a Menu item does; a disabled one doesn\'t', async () => {
    await render(<CommandPalette id="pp" defaultOpen commands={COMMANDS} />);
    await expect.poll(() => options().length).toBe(5);
    const o = options()[0]!, off = options()[3]!;
    expect(await press(off, () => css(off).backgroundColor)).not.toBe(color('var(--fill)'));
    expect(await press(o, () => css(o).backgroundColor)).toBe(color('var(--fill)'));   // last: letting go runs it and closes
  });

  test('a command\'s icon is 20px beside its 14px label, as a Sidebar item\'s, not an icon\'s 24px default; --command-palette-icon-size sets it (GR421)', async () => {
    const commands = [{ id: 'home', label: 'Home', icon: 'home' }, { id: 'set', label: 'Settings', icon: 'settings' }];
    const { rerender } = await render(<CommandPalette id="pi" defaultOpen commands={commands} />);
    const sizes = () => [...document.querySelectorAll<HTMLElement>('#pi [role=option] [data-icon]')].map((i) => Math.round(i.getBoundingClientRect().height));
    expect(sizes()).toEqual([20, 20]);
    await rerender(<CommandPalette id="pi" defaultOpen commands={commands} style={{ '--command-palette-icon-size': '16px' } as React.CSSProperties} />);
    expect(sizes()).toEqual([16, 16]);
  });

  test('typing filters, ignoring case and accents, best matches first, by keyword too; nothing matched shows the empty text', async () => {
    await render(<CommandPalette defaultOpen commands={[...COMMANDS, { id: 'cafe', label: 'Café menu' }]} />);
    await userEvent.type(field(), 'pro');
    expect(labels()).toEqual(['New project', 'Archive project']);
    await userEvent.clear(field());
    await userEvent.type(field(), 'cafe');
    expect([labels(), headings()]).toEqual([['Café menu'], ['Commands']]);
    expect(document.querySelector('[role="option"] mark')?.textContent).toBe('Café');
    await userEvent.clear(field());
    await userEvent.type(field(), 'PREFER');
    expect(labels()).toEqual(['Settings']);
    await userEvent.clear(field());
    await userEvent.type(field(), 's');
    expect(labels().slice(0, 2)).toEqual(['Settings', 'Switch theme']);   // starts with "s" before only has an "s"
    await userEvent.type(field(), 'zzz');
    expect([labels(), document.querySelector('dialog[open] p')?.textContent, field().hasAttribute('aria-activedescendant')]).toEqual([[], 'No matching commands', false]);
  });

  test('the label itself comes first, then the shorter of labels that match alike', async () => {
    const pages = ['Table toolbar', 'TableOfContents', 'Table', 'TabNav', 'Tabs', 'Icons', 'Icon'].map((label) => ({ id: label, label }));
    await render(<CommandPalette defaultOpen commands={pages} />);
    await userEvent.type(field(), 'tab');
    expect(labels()).toEqual(['Tabs', 'Table', 'TabNav', 'Table toolbar', 'TableOfContents']);
    await userEvent.clear(field());
    await userEvent.type(field(), 'table');
    expect(labels()[0]).toBe('Table');
    await userEvent.clear(field());
    await userEvent.type(field(), 'icon');
    expect(labels()).toEqual(['Icon', 'Icons']);
  });

  test('ArrowDown and ArrowUp move over the enabled rows and wrap; PageUp and PageDown go to the ends; Enter chooses', async () => {
    const onSelect = vi.fn(), log: string[] = [], onOpenChange = vi.fn();
    const commands = COMMANDS.map((c) => ({ ...c, onSelect: () => log.push(c.id) }));
    await render(<CommandPalette id="p" defaultOpen commands={commands} onSelect={onSelect} onOpenChange={onOpenChange} />);
    await expect.poll(() => document.activeElement).toBe(field());
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(activeLabel()).toBe('Switch theme');   // passes over the disabled row
    await userEvent.keyboard('{ArrowDown}');
    expect(activeLabel()).toBe('Home');
    await userEvent.keyboard('{ArrowUp}');
    expect(activeLabel()).toBe('Switch theme');
    await userEvent.keyboard('{PageUp}');
    expect(activeLabel()).toBe('Home');
    await userEvent.keyboard('{PageDown}{ArrowUp}');
    expect(activeLabel()).toBe('New project');
    await userEvent.keyboard('{Enter}');
    expect([log, onSelect.mock.calls.map((c) => (c[0] as Command).id), onOpenChange.mock.calls[0]]).toEqual([['new'], ['new'], [false, { reason: 'select' }]]);
    await expect.poll(() => isOpen('p')).toBe(false);
  });

  test('an arrow key or the pointer moving the highlight redraws the two rows it moves between, not every row', async () => {
    // Each row drawn reads its command's label once: counting the reads counts the rows drawn.
    let reads = 0;
    const many: Command[] = Array.from({ length: 200 }, (_, i) => {
      const label = 'Command ' + i;
      return { id: 'c' + i, get label() { reads++; return label; } };
    });
    await render(<CommandPalette open hotkey={false} commands={many} />);
    await expect.poll(() => options().length).toBe(200);
    reads = 0;
    await userEvent.keyboard('{ArrowDown}');
    expect(activeLabel()).toBe('Command 1');
    expect(reads).toBeLessThanOrEqual(4);
    reads = 0;
    await userEvent.hover(options()[5]!);
    expect(activeLabel()).toBe('Command 5');
    expect(reads).toBeLessThanOrEqual(4);
  });

  test('a press on a row leaves focus in the field; a row focused another way (as a screen reader can) is chosen with Enter', async () => {
    const onSelect = vi.fn();
    await render(<CommandPalette id="p" defaultOpen commands={COMMANDS} onSelect={onSelect} />);
    await expect.poll(() => document.activeElement).toBe(field());
    options()[1]!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(field());
    options()[2]!.focus();
    await userEvent.keyboard('{Enter}');
    expect((onSelect.mock.calls[0]![0] as Command).id).toBe('new');
  });

  test('a click chooses; a disabled row does nothing; a row with only href goes there', async () => {
    const onSelect = vi.fn();
    const before = location.hash;
    try {
      await render(<CommandPalette id="p" defaultOpen commands={[...COMMANDS, { id: 'docs', label: 'Docs', href: '#cmdk-docs' }]} onSelect={onSelect} />);
      options()[3]!.click();
      expect([onSelect.mock.calls.length, isOpen('p')]).toEqual([0, true]);
      options()[5]!.click();
      await expect.poll(() => onSelect.mock.calls.length).toBe(1);
      expect([location.hash, (onSelect.mock.calls[0]![0] as Command).id, isOpen('p')]).toEqual(['#cmdk-docs', 'docs', false]);
    } finally { history.replaceState(null, '', before || location.pathname + location.search); }
  });

  test('an href that isn\'t a web page, mailto: or tel: (javascript:, data:) runs nothing and warns once', async () => {
    const w = window as unknown as { __cmdkRan?: number };
    w.__cmdkRan = 0;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await render(<CommandPalette id="x" defaultOpen commands={[{ id: 'js', label: 'Run', href: 'javascript:window.__cmdkRan=1' }, { id: 'jsu', label: 'Run upper', href: ' JavaScript:window.__cmdkRan=2' }]} />);
      options()[0]!.click();
      await expect.poll(() => isOpen('x')).toBe(false);
      await new Promise((r) => setTimeout(r, 50));
      expect([w.__cmdkRan, warn.mock.calls.filter((c) => String(c[0]).includes('command-palette-href') || String(c[0]).includes("isn't a web page")).length]).toEqual([0, 1]);
    } finally { warn.mockRestore(); delete w.__cmdkRan; }
  });

  test('a command runs after the palette has closed and given focus back: its onSelect can focus a field on the page (GR97)', async () => {
    const order: string[] = [];
    function App() {
      const [open, setOpen] = React.useState(false);
      return <>
        <button id="opener" onClick={() => setOpen(true)}>Commands</button>
        <input id="q" aria-label="Search" />
        <CommandPalette id="p" open={open} onOpenChange={setOpen} onSelect={() => order.push('palette ' + (document.activeElement?.id || ''))}
          commands={[{ id: 'focus', label: 'Focus search', onSelect: () => { order.push('command ' + String(isOpen('p'))); el('q').focus(); } }]} />
      </>;
    }
    await render(<App />);
    el('opener').focus();
    el('opener').click();
    await expect.poll(() => isOpen('p')).toBe(true);
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => order).toEqual(['command false', 'palette q']);
    await expect.poll(() => document.activeElement?.id).toBe('q');
  });

  test('forced colors: the active row has an outline in Highlight (GR98)', async () => {
    await render(<CommandPalette id="p" defaultOpen commands={COMMANDS} />);
    await forcedColors(async (active) => {
      if (!active) return;
      const on = el(field().getAttribute('aria-activedescendant')!), off = options().find((o) => o !== on)!;
      expect([css(on).outlineStyle, css(off).outlineStyle]).toEqual(['solid', 'none']);
    });
  });

  test('closed, its commands aren\'t on the page: they are drawn when it first opens, with the first highlighted, and stay as it closes', async () => {
    const page = (open: boolean) => <CommandPalette id="p" open={open} onOpenChange={() => {}} commands={COMMANDS} />;
    const screen = await render(page(false));
    expect([options().length, field().hasAttribute('aria-activedescendant')]).toEqual([0, false]);
    await screen.rerender(page(true));
    expect([labels().length, activeLabel()]).toEqual([5, 'Home']);
    await screen.rerender(page(false));
    await expect.poll(() => isOpen('p')).toBe(false);
    expect(options().length).toBe(5);
  });

  test('Ctrl+K (⌘K on Apple devices), or its hotkey, opens it from anywhere; each opening starts empty, and Tab stays on its field; hotkey false turns it off', async () => {
    const page = (hotkey?: string[] | false) => <SerupaProvider platform="other"><button id="b">B</button><CommandPalette id="p" commands={COMMANDS} hotkey={hotkey} /></SerupaProvider>;
    const screen = await render(page());
    el('b').focus();
    await userEvent.keyboard('{Control>}k{/Control}');
    await expect.poll(() => isOpen('p')).toBe(true);
    await expect.poll(() => document.activeElement).toBe(field());
    // The field is the dialog's only stop: Tab leaves for the browser's own controls, never the page behind.
    await userEvent.tab();
    expect([document.activeElement === el('b'), isOpen('p')]).toEqual([false, true]);
    await userEvent.type(field(), 'set');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('p')).toBe(false);
    await userEvent.keyboard('{Control>}k{/Control}');
    await expect.poll(() => isOpen('p')).toBe(true);
    expect([field().value, labels().length]).toEqual(['', 5]);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('p')).toBe(false);
    await screen.rerender(page(['mod', 'P']));
    el('b').focus();
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(isOpen('p')).toBe(false);
    await userEvent.keyboard('{Control>}p{/Control}');
    await expect.poll(() => isOpen('p')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('p')).toBe(false);
    await screen.rerender(page(false));
    el('b').focus();
    await userEvent.keyboard('{Control>}k{/Control}{Control>}p{/Control}');
    expect(isOpen('p')).toBe(false);
  });

  test('how many match is said once typing stops, and "No matching commands" when none do', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    try {
      await render(<SerupaProvider locale="en"><CommandPalette defaultOpen commands={COMMANDS} /></SerupaProvider>);
      await userEvent.type(field(), 'pro');
      await expect.poll(() => said.at(-1)).toBe('1 command');   // the disabled one isn't counted
      await userEvent.type(field(), 'zzz');
      await expect.poll(() => said.at(-1)).toBe('No matching commands');
    } finally { seen.disconnect(); }
  });

  test('the pointer over a row makes it the active one; over a disabled row it stays where it was', async () => {
    await render(<CommandPalette defaultOpen commands={COMMANDS} />);
    expect(activeLabel()).toBe('Home');
    const row = (label: string) => options().find((o) => o.textContent === label)!;
    await userEvent.hover(row('Switch theme'));
    await expect.poll(() => activeLabel()).toBe('Switch theme');
    await userEvent.hover(row('Archive project'));
    await new Promise((r) => setTimeout(r, 50));
    expect(activeLabel()).toBe('Switch theme');
    expect(document.activeElement).toBe(field());
  });

  test('in Indonesian: its name, the field and the count it says come from the id labels', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    try {
      await render(<SerupaProvider locale="id-ID" labels={idLabels}><CommandPalette id="cp" defaultOpen commands={COMMANDS} /></SerupaProvider>);
      expect([el('cp').getAttribute('aria-label'), field().getAttribute('aria-label')]).toEqual(['Palet perintah', 'Cari perintah dan halaman']);
      await userEvent.type(field(), 'pro');
      await expect.poll(() => said.at(-1)).toBe('1 perintah');
    } finally { seen.disconnect(); }
  });

  test('the count it says is in the locale\'s digits and grouping: "١ command" in ar-EG, "1,200 commands" in en-US', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    try {
      const { unmount } = await render(<SerupaProvider locale="ar-EG"><CommandPalette defaultOpen commands={COMMANDS} /></SerupaProvider>);
      await userEvent.type(field(), 'pro');
      await expect.poll(() => said.at(-1)).toBe('١ command');
      await unmount();
      const many = Array.from({ length: 1200 }, (_, i) => ({ id: 'c' + i, label: 'Command ' + i }));
      await render(<SerupaProvider locale="en-US"><CommandPalette defaultOpen commands={many} limit={2000} /></SerupaProvider>);
      await userEvent.type(field(), 'com');
      await expect.poll(() => said.at(-1)).toBe('1,200 commands');
    } finally { seen.disconnect(); }
  });

  test('limit caps the rows while searching', async () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ id: 'c' + i, label: 'Command ' + i }));
    await render(<CommandPalette defaultOpen commands={many} limit={10} />);
    expect(labels().length).toBe(80);
    await userEvent.type(field(), 'com');
    expect(labels().length).toBe(10);
  });

  test('its field, headings, rows and active row, every word in it with the shortcut\'s "+", read 4.5:1 in every theme', async () => {
    await render(<CommandPalette id="p" defaultOpen commands={[{ ...COMMANDS[0]!, shortcut: ['mod', 'shift', 'H'], description: 'Your projects' }, { ...COMMANDS[1]!, description: 'Profile and appearance' }, ...COMMANDS.slice(2)]} />);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = backdropOf(field());
      const check = (name: string, e: Element, on = bg) => { const r = contrast(css(e).color, on); if (r < 4.5) low.push(`${th} ${name} ${r.toFixed(2)}`); };
      check('field', field());
      check('heading', document.getElementById(document.querySelector('[role="group"]')!.getAttribute('aria-labelledby')!)!);
      check('row', options()[1]!);
      check('description', document.getElementById(options()[1]!.getAttribute('aria-describedby')!)!);
      const act = document.querySelector('[role="option"][aria-selected="true"]')!;
      const actBg = css(act).backgroundColor;
      check('active', act, actBg === 'rgba(0, 0, 0, 0)' ? bg : actBg);
      // Every word in the active row, its shortcut's "+" too, on the highlight.
      for (const e of act.querySelectorAll('*')) if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && css(e).backgroundColor === 'rgba(0, 0, 0, 0)') check(`active "${e.textContent.trim()}"`, e, actBg === 'rgba(0, 0, 0, 0)' ? bg : actBg);
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect(low).toEqual([]);
  });

  test('a description is a muted line under the label, read after it, and found by what it says', async () => {
    await render(<CommandPalette id="p" defaultOpen commands={[{ ...COMMANDS[1]!, description: 'Profile, notifications and appearance' }, ...COMMANDS.filter((c) => c.id !== 'settings')]} />);
    const row = options()[0]!;
    const d = document.getElementById(row.getAttribute('aria-describedby')!)!;
    expect([d.textContent, row.contains(d), options()[1]!.hasAttribute('aria-describedby')]).toEqual(['Profile, notifications and appearance', true, false]);
    expect(parseFloat(css(d).fontSize)).toBeLessThan(parseFloat(css(row).fontSize));
    await userEvent.type(field(), 'notif');
    expect(labels()).toEqual(['SettingsProfile, notifications and appearance']);
  });

  test('searching a server: onQueryChange gets what is typed (and "" when it opens again); filter={false} lists the commands as given; loading shows a row, marks the list busy and holds back "No matching commands"', async () => {
    const asked: string[] = [];
    const ALL = [{ id: 'a', label: 'Invoice 1042' }, { id: 'b', label: 'Refund 1042' }];
    function Server() {
      const [open, setOpen] = React.useState(true);
      const [q, setQ] = React.useState('');
      const [loading, setLoading] = React.useState(false);
      const [found, setFound] = React.useState<Command[]>([]);
      React.useEffect(() => {
        if (!q) { setFound([]); setLoading(false); return; }
        setLoading(true);
        const t = setTimeout(() => { setFound(ALL.filter((c) => c.label.includes(q))); setLoading(false); }, 150);
        return () => clearTimeout(t);
      }, [q]);
      return <>
        <button id="again" onClick={() => setOpen(true)}>Search</button>
        <CommandPalette id="sv" open={open} onOpenChange={setOpen} commands={found} filter={false} loading={loading} loadingText="Searching…"
          onQueryChange={(x) => { asked.push(x); setQ(x); }} />
      </>;
    }
    await render(<Server />);
    await expect.poll(() => document.activeElement).toBe(field());
    const list = () => document.getElementById(field().getAttribute('aria-controls')!)!;
    // The loading row's words. The page's announcer, also a status, moves into an open dialog, so it's left out (empty or not ours).
    const status = () => [...document.querySelectorAll('dialog [role="status"]')].find((x) => x.querySelector('[data-component="loader"]'))?.textContent ?? null;
    await userEvent.keyboard('10');
    await expect.poll(() => status()).toBe('Searching…');
    expect([list().getAttribute('aria-busy'), document.querySelector('dialog')!.textContent.includes('No matching commands')]).toEqual(['true', false]);
    // Polled together: on a slow runner "1" alone can answer with these same two before "0" is typed, and "10" is still searching.
    await expect.poll(() => labels()).toEqual(['Invoice 1042', 'Refund 1042']);   // as given: "Refund" doesn't start with "10" and still shows, in order
    await expect.poll(() => [status(), list().hasAttribute('aria-busy'), activeLabel(), labels()]).toEqual([null, false, 'Invoice 1042', ['Invoice 1042', 'Refund 1042']]);
    await userEvent.keyboard('9');
    await expect.poll(() => status()).toBe(null);
    await expect.poll(() => document.querySelector('dialog')!.textContent.includes('No matching commands')).toBe(true);
    expect(asked).toEqual(['1', '10', '109']);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('sv')).toBe(false);
    await userEvent.click(el('again'));
    await expect.poll(() => asked.at(-1)).toBe('');
    expect(labels()).toEqual([]);
  });

  test('loading with nothing typed or listed yet: "Loading…" by default, "Memuat…" in Indonesian', async () => {
    const r = await render(<CommandPalette id="ld" defaultOpen commands={[]} loading />);
    await expect.poll(() => [...document.querySelectorAll('dialog [role="status"]')].find((x) => x.querySelector('[data-component="loader"]'))?.textContent).toBe('Loading…');
    await r.rerender(<SerupaProvider labels={idLabels}><CommandPalette id="ld" defaultOpen commands={[]} loading /></SerupaProvider>);
    await expect.poll(() => [...document.querySelectorAll('dialog [role="status"]')].find((x) => x.querySelector('[data-component="loader"]'))?.textContent).toBe('Memuat…');
  });
  test('query held by the app: it opens on that search, selected, typing goes to onQueryChange at once, and reopening keeps it selected so typing replaces it', async () => {
    const asked: string[] = [];
    function Held() {
      const [open, setOpen] = React.useState(true);
      const [q, setQ] = React.useState('proj');
      return <>
        <button id="reopen" onClick={() => setOpen(true)}>Open</button>
        <CommandPalette id="hq" open={open} onOpenChange={setOpen} commands={COMMANDS} query={q} onQueryChange={(x) => { asked.push(x); setQ(x); }} />
      </>;
    }
    await render(<Held />);
    await expect.poll(() => document.activeElement).toBe(field());
    expect([field().value, labels()]).toEqual(['proj', ['New project', 'Archive project']]);
    expect([field().selectionStart, field().selectionEnd]).toEqual([0, 4]);   // all of it, in every engine
    await userEvent.keyboard('{ArrowRight}{Backspace}');
    expect(asked).toEqual(['pro']);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('hq')).toBe(false);
    await userEvent.click(el('reopen'));
    await expect.poll(() => isOpen('hq')).toBe(true);
    await expect.poll(() => document.activeElement).toBe(field());
    expect([field().value, field().selectionStart, field().selectionEnd, asked]).toEqual(['pro', 0, 3, ['pro']]);
    await userEvent.keyboard('t');
    expect(asked).toEqual(['pro', 't']);
  });

  test('a × named "Clear search" shows once something is typed: it empties the search, lists every command again and puts focus back in the field', async () => {
    const asked: string[] = [];
    await render(<CommandPalette id="clr" defaultOpen commands={COMMANDS} onQueryChange={(x) => asked.push(x)} />);
    expect(page.getByRole('button', { name: 'Clear search' }).elements()).toHaveLength(0);
    await userEvent.type(field(), 'proj');
    expect(labels()).toEqual(['New project', 'Archive project']);
    await userEvent.click(page.getByRole('button', { name: 'Clear search' }));
    expect([field().value, document.activeElement === field(), isOpen('clr')]).toEqual(['', true, true]);
    expect(labels()).toEqual(COMMANDS.map((c) => c.label));
    await expect.poll(() => asked.at(-1)).toBe('');
    expect(page.getByRole('button', { name: 'Clear search' }).elements()).toHaveLength(0);
  });

  test('the search row is 44px with its line, empty or with the × in it, as the field alone was', async () => {
    await render(<CommandPalette defaultOpen commands={COMMANDS} />);
    const row = () => field().parentElement!.getBoundingClientRect().height;
    expect(row()).toBe(44);
    await userEvent.type(field(), 'a');
    expect(row()).toBe(44);
  });

  test('the × is "Hapus pencarian" in Indonesian', async () => {
    await render(<SerupaProvider labels={idLabels}><CommandPalette defaultOpen commands={COMMANDS} /></SerupaProvider>);
    await userEvent.type(field(), 'a');
    expect(page.getByRole('button', { name: 'Hapus pencarian' }).elements()).toHaveLength(1);
  });

  test('Alt, Ctrl or ⌘ with an arrow, Page Up or Down, or Enter is the browser\'s or the app\'s: the highlight stays and nothing runs', async () => {
    const onSelect = vi.fn();
    await render(<CommandPalette id="pmod" defaultOpen commands={COMMANDS} onSelect={onSelect} />);
    await userEvent.keyboard('{Control>}{PageDown}{/Control}{Meta>}{ArrowDown}{/Meta}{Alt>}{ArrowDown}{/Alt}');
    expect(activeLabel()).toBe('Home');
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    expect([onSelect.mock.calls.length, isOpen('pmod')]).toEqual([0, true]);
  });

  test('a search that matches only a disabled command lists it, and says it matched, not "No matching commands"', async () => {
    await render(<CommandPalette defaultOpen commands={COMMANDS} />);
    await userEvent.type(field(), 'archive');
    expect(labels()).toEqual(['Archive project']);
    expect(page.getByText('No matching commands').elements()).toHaveLength(0);
  });

  test('a query the app sets (a reset, a filter tab) starts the highlight on its best match', async () => {
    function App() {
      const [q, setQ] = React.useState('');
      return <><CommandPalette open commands={COMMANDS} query={q} onQueryChange={setQ} /><button type="button" onClick={() => setQ('e')}>Reset</button></>;
    }
    await render(<App />);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(activeLabel()).toBe('New project');
    [...document.querySelectorAll('button')].find((b) => b.textContent === 'Reset')!.click();
    await expect.poll(() => field().value).toBe('e');
    expect(activeLabel()).toBe(labels()[0]);
  });

  test('narrow: a long description wraps instead of cutting off with an ellipsis', async () => {
    await page.viewport(320, 640);
    try {
      await render(<CommandPalette defaultOpen commands={[{ id: 's', label: 'Settings', description: 'Profile, notifications, appearance and everything else about your account' }]} />);
      const d = [...options()[0]!.querySelectorAll<HTMLElement>('span')].find((s) => s.textContent?.startsWith('Profile'))!;
      expect([css(d).whiteSpace, d.scrollWidth <= d.clientWidth]).toEqual(['normal', true]);
    } finally { await page.viewport(900, 700); }
  });
});

describe('hunt s2', () => {
  test('hunt: a label with a word that starts with the query ranks above one that only has it inside a word', async () => {
    const pages = ['Offset', 'Asset settings'].map((label) => ({ id: label, label }));
    await render(<CommandPalette defaultOpen commands={pages} />);
    await userEvent.type(field(), 'set');
    expect(labels()).toEqual(['Asset settings', 'Offset']);
  });
});

describe('CommandPalette: many commands in one group', () => {
  test('the group is built without copying it for each command', async () => {
    const commands: Command[] = Array.from({ length: 100 }, (_, i) => ({ id: `c-${i}`, label: `Command ${i}`, group: 'All' }));
    const was = Array.prototype.concat;
    let copies = 0;
    Array.prototype.concat = function (this: unknown[], ...args: unknown[]) {
      const one = args[0];
      if (args.length === 1 && one && typeof one === 'object' && 'c' in one && 's' in one) copies++;
      return was.apply(this, args as never) as unknown[];
    };
    try {
      await render(<SerupaProvider locale="en-US"><CommandPalette defaultOpen commands={commands} /></SerupaProvider>);
      expect(copies).toBe(0);
    } finally {
      Array.prototype.concat = was;
    }
    await expect.element(page.getByRole('option', { name: 'Command 99' })).toBeInTheDocument();
  });
});

test('on an option, Ctrl+Enter, Alt+Space or a prevented Enter chooses nothing (Gemini 31 Dec)', async () => {
  const onSelect = vi.fn();
  await render(<SerupaProvider locale="en-US"><CommandPalette defaultOpen commands={COMMANDS} onSelect={onSelect} /></SerupaProvider>);
  const option = page.getByRole('option').first().element() as HTMLElement;
  for (const init of [{ key: 'Enter', ctrlKey: true }, { key: ' ', altKey: true }, { key: 'Enter' }]) {
    const e = new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true });
    if (!init.ctrlKey && !init.altKey) e.preventDefault();
    option.dispatchEvent(e);
  }
  await new Promise((r) => setTimeout(r, 50));
  expect(onSelect).not.toHaveBeenCalled();
  expect(document.querySelector('dialog[open]')).not.toBeNull();
});
