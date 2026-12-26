import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, contrast, css } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { KeyboardShortcuts, useShortcut, type ShortcutOptions } from './KeyboardShortcuts';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const dialog = () => document.querySelector<HTMLDialogElement>('dialog[open]');
// What the open dialog lists: [group heading or "", [[description, the keycaps' shown text], ...]] (the shown text, not
// the names screen readers hear, which are checked in Kbd.test.tsx).
const caps = (dd: Element) => [...dd.querySelectorAll('kbd kbd')].map((k) => (k.querySelector('[aria-hidden]') || k).textContent).join('+');
const listed = () => [...dialog()!.querySelectorAll('section')].map((s) => [s.querySelector('h3')?.textContent || '',
  [...s.querySelectorAll('dt')].map((dt) => [dt.textContent, caps(dt.nextElementSibling!)])]);
// The first ancestor with a background of its own.
const backdropOf = (e: HTMLElement): string => { for (let x: HTMLElement | null = e; x; x = x.parentElement) { const bg = css(x).backgroundColor; if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg; } return 'rgb(255, 255, 255)'; };

function Shortcut({ keys, log, name, ...options }: { keys: string[]; log: string[]; name: string } & ShortcutOptions) {
  useShortcut(keys, () => log.push(name), options);
  return null;
}

describe('useShortcut', () => {
  test('a letter matches what the layout types, and by position only when it types no Latin letter (AZERTY, Cyrillic, Mac Option) (L8E16)', async () => {
    const log: string[] = [];
    await render(<SerupaProvider platform="other">
      <Shortcut keys={['mod', 'Q']} log={log} name="quit" /><Shortcut keys={['mod', 'A']} log={log} name="all" />
    </SerupaProvider>);
    const press = (key: string, code: string) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, code, ctrlKey: true, bubbles: true, cancelable: true }));
    press('a', 'KeyQ');   // AZERTY: the key in Q's place types "a"
    press('q', 'KeyA');   // and the one in A's place types "q"
    press('й', 'KeyQ');   // Russian: the key in Q's place
    expect(log).toEqual(['all', 'quit', 'quit']);
  });

  test('runs on its keys anywhere on the page ("mod" is Ctrl off Apple devices); not while typing unless it has mod; the newest wins; gone when unmounted or disabled', async () => {
    const log: string[] = [];
    const screen = await render(<SerupaProvider platform="other">
      <input id="field" /><button id="btn">Button</button>
      <Shortcut keys={['mod', 'K']} log={log} name="search" />
      <Shortcut keys={['N']} log={log} name="new" />
      <Shortcut keys={['N']} log={log} name="newer" />
      <Shortcut keys={['shift', 'up']} log={log} name="up" />
    </SerupaProvider>);
    el('btn').focus();
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.keyboard('n');
    await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}');
    await userEvent.keyboard('{ArrowUp}');   // without Shift: not it
    await userEvent.keyboard('{Meta>}k{/Meta}');   // ⌘ isn't mod off Apple devices
    expect(log).toEqual(['search', 'newer', 'up']);
    el('field').focus();
    await userEvent.keyboard('n{Control>}k{/Control}');
    expect([log, (el('field') as HTMLInputElement).value]).toEqual([['search', 'newer', 'up', 'search'], 'n']);
    log.length = 0;
    el('btn').focus();
    await screen.rerender(<SerupaProvider platform="other">
      <Shortcut keys={['N']} log={log} name="new" enabled={false} />
      <Shortcut keys={['shift', 'up']} log={log} name="up" />
    </SerupaProvider>);
    await userEvent.keyboard('n{Control>}k{/Control}{Shift>}{ArrowUp}{/Shift}');
    expect(log).toEqual(['up']);
  });

  test('"mod" is ⌘ on Apple devices; a key something else already handled, or one in a text field without inInputs, is left alone', async () => {
    const log: string[] = [];
    await render(<SerupaProvider platform="apple">
      <div onKeyDown={(e) => { if (e.key === 'x') e.preventDefault(); }}><button id="inside">Inside</button></div>
      <textarea id="text" />
      <Shortcut keys={['mod', 'K']} log={log} name="search" />
      <Shortcut keys={['X']} log={log} name="x" />
      <Shortcut keys={['/']} log={log} name="slash" inInputs />
    </SerupaProvider>);
    el('inside').focus();
    await userEvent.keyboard('{Meta>}k{/Meta}{Control>}k{/Control}x');
    el('text').focus();
    await userEvent.keyboard('/');
    expect([log, (el('text') as HTMLTextAreaElement).value]).toEqual([['search', 'slash'], '']);
  });

  test('typing in a text field inside a web component\'s shadow root doesn\'t run a plain-key shortcut (L8E43)', async () => {
    const log: string[] = [];
    await render(<><div id="host" /><Shortcut keys={['G']} log={log} name="g" /></>);
    const field = document.createElement('input');
    el('host').attachShadow({ mode: 'open' }).append(field);
    field.focus();
    await userEvent.keyboard('g');
    expect([log, field.value]).toEqual([[], 'g']);
  });

  test('keys that aren\'t one key with its modifiers (["G", "I"], ["mod"]) aren\'t set up: a lone I doesn\'t run it, it isn\'t listed, and it warns once (GQ3)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const log: string[] = [];
      await render(<SerupaProvider platform="other">
        <button id="gq3">Button</button>
        <Shortcut keys={['G', 'I']} log={log} name="inbox" description="Go to inbox" />
        <Shortcut keys={['mod']} log={log} name="mod" description="Nothing" />
        <Shortcut keys={['Shift', 'I']} log={log} name="info" description="Show info" />
        <KeyboardShortcuts />
      </SerupaProvider>);
      el('gq3').focus();
      await userEvent.keyboard('gi{Control}{Shift>}i{/Shift}');
      await userEvent.keyboard('?');
      expect([log, listed(), warn.mock.calls.filter(([m]) => String(m).includes('shortcut-keys')).length]).toEqual([['info'], [['', [['Show info', 'Shift+I'], ['Show keyboard shortcuts', '?']]]], 2]);
    } finally { warn.mockRestore(); }
  });

  test('a shortcut on keys the browser keeps (mod with N, T, W, Q or Tab) warns once, since the page never hears them; mod+K and Alt+N don\'t', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const log: string[] = [];
      await render(<SerupaProvider platform="other">
        <Shortcut keys={['mod', 'N']} log={log} name="new" />
        <Shortcut keys={['ctrl', 'shift', 'T']} log={log} name="reopen" />
        <Shortcut keys={['mod', 'K']} log={log} name="search" />
        <Shortcut keys={['alt', 'N']} log={log} name="alt new" />
      </SerupaProvider>);
      const said = warn.mock.calls.map(([m]) => String(m)).filter((m) => m.includes('browser-shortcut'));
      expect([said.length, said.some((m) => m.includes('["mod","N"]')), said.some((m) => m.includes('["ctrl","shift","T"]'))]).toEqual([2, true, true]);
    } finally { warn.mockRestore(); }
  });
});

describe('KeyboardShortcuts', () => {
  test('? opens a dialog listing each shortcut with a description, by group, keys in Kbd; Escape closes it and focus goes back; shortcuts wait while it\'s open', async () => {
    const log: string[] = [];
    await render(<SerupaProvider platform="other">
      <button id="before">Before</button>
      <Shortcut keys={['mod', 'K']} log={log} name="search" description="Search" group="Navigation" />
      <Shortcut keys={['C']} log={log} name="compose" description="New message" group="Messages" />
      <Shortcut keys={['H']} log={log} name="hidden" />
      <KeyboardShortcuts id="ks" shortcuts={[{ keys: ['mod', 'B'], description: 'Bold', group: 'Messages' }]} />
    </SerupaProvider>);
    el('before').focus();
    await userEvent.keyboard('?');
    await expect.poll(() => dialog()?.id).toBe('ks');
    expect([dialog()!.querySelector('h2')!.textContent, dialog()!.classList.contains('srp-keyboard-shortcuts')]).toEqual(['Keyboard shortcuts', true]);
    expect(listed()).toEqual([
      ['Messages', [['Bold', 'Ctrl+B'], ['New message', 'C']]],
      ['Navigation', [['Search', 'Ctrl+K']]],
      ['General', [['Show keyboard shortcuts', '?']]],
    ]);
    expect(dialog()!.querySelectorAll('dd > kbd').length).toBe(4);
    await userEvent.keyboard('c');
    expect(log).toEqual([]);   // the page is inert behind the dialog
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog()).toBe(null);
    expect(document.activeElement).toBe(el('before'));
    await userEvent.keyboard('c');
    expect(log).toEqual(['compose']);
  });

  // WCAG 2.1.4: a shortcut that is one character key can be turned off by the person using the page.
  test('the dialog\'s "Single-key shortcuts" switch turns off "?" and every one-key shortcut, kept for the next page; mod shortcuts and named keys keep working', async () => {
    const log: string[] = [];
    try {
      const screen = await render(<SerupaProvider locale="en" platform="other">
        <button id="before">Before</button>
        <Shortcut keys={['mod', 'K']} log={log} name="search" description="Search" />
        <Shortcut keys={['N']} log={log} name="new" description="New" />
        <Shortcut keys={['F2']} log={log} name="rename" description="Rename" />
        <KeyboardShortcuts id="ks" />
      </SerupaProvider>);
      el('before').focus();
      await userEvent.keyboard('?');
      await expect.poll(() => dialog()?.id).toBe('ks');
      const single = () => dialog()!.querySelector<HTMLInputElement>('[role="switch"]')!;
      expect([single().checked, single().labels?.[0]?.textContent?.startsWith('Single-key shortcuts')]).toEqual([true, true]);
      await userEvent.click(single());
      await expect.poll(() => single().checked).toBe(false);
      expect(localStorage.getItem('serupa-single-key-shortcuts')).toBe('off');
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => dialog()).toBe(null);
      await userEvent.keyboard('?n{F2}{Control>}k{/Control}');
      expect([dialog(), log]).toEqual([null, ['rename', 'search']]);
      // A new page (a new mount) keeps the choice.
      await screen.rerender(<SerupaProvider locale="en" platform="other"><Shortcut keys={['N']} log={log} name="new2" /><KeyboardShortcuts id="ks2" defaultOpen /></SerupaProvider>);
      await expect.poll(() => dialog()?.id).toBe('ks2');
      expect(single().checked).toBe(false);
      await userEvent.click(single());
      await expect.poll(() => single().checked).toBe(true);
      expect(localStorage.getItem('serupa-single-key-shortcuts')).toBe(null);
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => dialog()).toBe(null);
      await userEvent.keyboard('n');
      expect(log).toEqual(['rename', 'search', 'new2']);
    } finally { localStorage.removeItem('serupa-single-key-shortcuts'); }
  });

  test('no switch when nothing is a single key: helpKeys with mod, and only mod shortcuts', async () => {
    await render(<SerupaProvider locale="en" platform="other"><Shortcut keys={['mod', 'K']} log={[]} name="search" description="Search" /><KeyboardShortcuts helpKeys={['mod', '/']} defaultOpen /></SerupaProvider>);
    await expect.poll(() => !!dialog()).toBe(true);
    expect(dialog()!.querySelector('[role="switch"]')).toBe(null);
  });

  test('a one-key shortcut only listed in shortcuts, with no "?" and none set up, still shows the switch; a listed mod shortcut alone does not', async () => {
    const screen = await render(<SerupaProvider locale="en" platform="other"><KeyboardShortcuts helpKeys={['mod', '/']} shortcuts={[{ keys: ['mod', 'S'], description: 'Save' }, { keys: ['G'], description: 'Go to' }]} defaultOpen /></SerupaProvider>);
    await expect.poll(() => !!dialog()).toBe(true);
    expect(dialog()!.querySelector('[role="switch"]')).not.toBe(null);
    await screen.rerender(<SerupaProvider locale="en" platform="other"><KeyboardShortcuts helpKeys={['mod', '/']} shortcuts={[{ keys: ['mod', 'S'], description: 'Save' }]} defaultOpen /></SerupaProvider>);
    await expect.poll(() => dialog()!.querySelector('[role="switch"]')).toBe(null);
  });

  test('one group shows no heading; helpKeys changes the keys or turns them off; open and onOpenChange control it', async () => {
    const changes: boolean[] = [];
    function Controlled() {
      const [open, setOpen] = React.useState(false);
      return <><button id="open" onClick={() => setOpen(true)}>Shortcuts</button>
        <KeyboardShortcuts id="ks" helpKeys={false} open={open} onOpenChange={(o) => { changes.push(o); setOpen(o); }} /></>;
    }
    // platform="other": WebKit in Playwright says Mac on any OS, and would draw Shift as ⇧.
    const screen = await render(<SerupaProvider platform="other"><KeyboardShortcuts id="ks" helpKeys={['shift', 'F1']} title="Shortcuts" /></SerupaProvider>);
    await userEvent.keyboard('?');
    expect(dialog()).toBe(null);
    await userEvent.keyboard('{Shift>}{F1}{/Shift}');
    await expect.poll(() => dialog()?.querySelector('h2')?.textContent).toBe('Shortcuts');
    expect(listed()).toEqual([['', [['Show keyboard shortcuts', 'Shift+F1']]]]);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog()).toBe(null);
    await screen.rerender(<SerupaProvider platform="other"><Controlled /></SerupaProvider>);
    await userEvent.keyboard('?');
    expect(dialog()).toBe(null);
    await userEvent.click(el('open'));
    await expect.poll(() => dialog()?.id).toBe('ks');
    expect(listed()).toEqual([]);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog()).toBe(null);
    expect(changes).toEqual([false]);
  });

  test('Indonesian labels from the provider', async () => {
    await render(<SerupaProvider labels={idLabels}><KeyboardShortcuts defaultOpen /></SerupaProvider>);
    await expect.poll(() => dialog()?.querySelector('h2')?.textContent).toBe('Pintasan keyboard');
    expect(listed()).toEqual([['', [['Tampilkan pintasan keyboard', '?']]]]);
  });

  test('group headings read 4.5:1 on the dialog in every theme', async () => {
    await render(<KeyboardShortcuts defaultOpen shortcuts={[{ keys: ['A'], description: 'One', group: 'First' }, { keys: ['B'], description: 'Two', group: 'Second' }]} />);
    await expect.poll(() => dialog() !== null).toBe(true);
    const heading = dialog()!.querySelector('h3') as HTMLElement;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(heading).color, backdropOf(heading)), th).toBeGreaterThanOrEqual(4.5);
    }
  });
});


describe('an empty title', () => {
  test("'' or false is no title: the dialog keeps its own name, Keyboard shortcuts, rather than having none", async () => {
    const r = await render(<KeyboardShortcuts title="" defaultOpen shortcuts={[{ keys: ['mod', 'B'], description: 'Bold' }]} />);
    await expect.element(r.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
  });
});

describe('useShortcut: Gemini, 25 December, AUD-001', () => {
  test('a lone Space or Enter shortcut leaves the key to a focused button or link, and still runs elsewhere', async () => {
    const log: string[] = [];
    await render(
      <SerupaProvider platform="other">
        <button id="g-save" type="button" onClick={() => log.push('button')}>Save</button>
        <a id="g-link" href="#g-there" onClick={(e) => { e.preventDefault(); log.push('link'); }}>There</a>
        <div id="g-plain" tabIndex={-1}>Plain</div>
        <Shortcut keys={['space']} log={log} name="space" />
        <Shortcut keys={['enter']} log={log} name="enter" />
        <Shortcut keys={['N']} log={log} name="n" />
      </SerupaProvider>,
    );
    el('g-save').focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('n');
    el('g-link').focus();
    await userEvent.keyboard('{Enter}');
    el('g-plain').focus();
    await userEvent.keyboard(' ');
    expect(log).toEqual(['button', 'n', 'link', 'space']);
  });
});

describe('KeyboardShortcuts: held shut by the app', () => {
  test('? asks to open without opening, and the list stays shut when the app lets go of open', async () => {
    const onOpenChange = vi.fn();
    const list = (open: boolean | undefined) => <SerupaProvider locale="en-US"><KeyboardShortcuts open={open} onOpenChange={onOpenChange} shortcuts={[{ keys: ['mod', 'K'], description: 'Search' }]} /></SerupaProvider>;
    const screen = await render(list(false));
    await userEvent.keyboard('?');
    expect(onOpenChange).toHaveBeenCalledWith(true, { reason: 'trigger' });
    const shown = () => [...document.querySelectorAll('dialog')].filter((d) => d.open).length;
    expect(shown()).toBe(0);
    await screen.rerender(list(undefined));
    expect(shown()).toBe(0);
  });
});
