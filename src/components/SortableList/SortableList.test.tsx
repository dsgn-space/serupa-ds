import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent, page, server } from 'vitest/browser';
import { contrast, css, drag, finger, settled, THEMES, withMotion, color, press } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { SortableList } from './SortableList';

type Item = { id: string; name: string };
const ITEMS: Item[] = ['Apollo', 'Gemini', 'Mercury', 'Artemis'].map((name) => ({ id: name.toLowerCase(), name }));
const names = () => [...document.querySelectorAll('#sl li > div')].map((n) => n.textContent);
const handle = (name: string) => document.querySelector(`#sl button[aria-label$=" ${name}"]`) as HTMLButtonElement;
const announcer = () => document.querySelector<HTMLElement>('[data-srp-announcer]');
const said = (text: string | RegExp) => expect.poll(() => announcer()?.textContent || '', { timeout: 3000 }).toMatch(text);

function List({ moves, disabled, dragFrom }: { moves?: Array<{ from: number; to: number }>; disabled?: boolean; dragFrom?: 'handle' | 'item' }) {
  const [items, setItems] = React.useState(ITEMS);
  return <div style={{ width: '320px' }}><SortableList id="sl" aria-label="Missions" items={items} getKey={(i) => i.id} getLabel={(i) => i.name} disabled={disabled} dragFrom={dragFrom}
    renderItem={(i, s) => <span data-index={s.index} data-dragging={s.dragging || undefined}>{i.name}</span>}
    onReorder={(next, m) => { moves?.push({ from: m.from, to: m.to }); setItems(next); }} /><button id="after">After</button></div>;
}

describe('SortableList', () => {
  test('a <ul> of <li> rows, each with a handle named "Reorder <name>", described by the instructions; renderItem gets the index; ref and props reach the <ul>', async () => {
    const ref = React.createRef<HTMLUListElement>();
    await render(<SortableList ref={ref} id="sl" className="extra" aria-label="Missions" items={ITEMS} getKey={(i) => i.id} getLabel={(i) => i.name}
      renderItem={(i, s) => `${s.index}:${i.name}`} onReorder={() => undefined} />);
    const ul = document.getElementById('sl')!, h = handle('Apollo');
    expect([ul.tagName, ref.current === ul, ul.className, ul.getAttribute('aria-label'), ul.dataset.component, ul.children.length, names()])
      .toEqual(['UL', true, 'srp-sortable-list extra', 'Missions', 'sortable-list', 4, ['0:Apollo', '1:Gemini', '2:Mercury', '3:Artemis']]);
    expect([h.getAttribute('type'), h.getAttribute('aria-pressed'), document.getElementById(h.getAttribute('aria-describedby')!)!.textContent])
      .toEqual(['button', 'false', 'Press Space to pick it up, the arrow keys to move it, Space again to drop it, or Escape to cancel.']);
  });

  test('a long single word wraps inside its row, so a narrow list never makes the page scroll sideways (RF1, WCAG 1.4.10)', async () => {
    await render(<div style={{ width: '220px' }}><SortableList id="lw" aria-label="Tasks" items={[{ id: 'a', name: 'Donaudampfschifffahrtsgesellschaftskapitänskajüte' }]} getKey={(i) => i.id} getLabel={(i) => i.name} onReorder={() => undefined} renderItem={(i) => i.name} /></div>);
    const li = document.querySelector('#lw li')!, row = li.getBoundingClientRect();
    const r = document.createRange(); r.selectNodeContents(li.lastElementChild!);
    expect([Math.round(row.width), r.getBoundingClientRect().right <= row.right]).toEqual([220, true]);
  });

  test('without items (a plain-JS caller) it renders an empty list instead of throwing', async () => {
    const Loose = SortableList as unknown as React.ComponentType<Record<string, unknown>>;
    const screen = await render(<Loose id="noitems" getKey={(s: string) => s} getLabel={(s: string) => s} renderItem={(s: string) => s} onReorder={() => {}} />);
    expect(screen.container.querySelector('#noitems')!.querySelectorAll('li').length).toBe(0);
  });

  test('moving a picked-up item a step redraws the rows whose place changes, not every row', async () => {
    // renderItem is called once per row drawn: counting the calls counts the rows drawn.
    let drawn = 0;
    const many = Array.from({ length: 100 }, (_, i) => ({ id: 'i' + i, name: 'Item ' + i }));
    await render(<SortableList id="sl" items={many} getKey={(t) => t.id} getLabel={(t) => t.name} renderItem={(t) => { drawn++; return t.name; }} onReorder={() => {}} />);
    handle('Item 0').focus();
    await userEvent.keyboard(' ');
    drawn = 0;
    await userEvent.keyboard('{ArrowDown}');
    expect(names().slice(0, 2)).toEqual(['Item 1', 'Item 0']);
    expect(drawn).toBeLessThanOrEqual(2);
  });

  test('onReorder says which item moved, as Kanban\'s onMove does: { item, from, to }', async () => {
    const got: Array<{ item: Item; from: number; to: number }> = [];
    await render(<SortableList id="sl" aria-label="Missions" items={ITEMS} getKey={(i) => i.id} getLabel={(i) => i.name} renderItem={(i) => i.name} onReorder={(_, m) => { got.push(m); }} />);
    handle('Gemini').focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard(' ');
    expect(got).toEqual([{ item: ITEMS[1], from: 1, to: 2 }]);
  });

  test('keyboard: Space picks up, the arrows move (focus stays on the handle), Space drops and reports the move once; each step is announced', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    handle('Gemini').focus();
    await userEvent.keyboard(' ');
    expect(handle('Gemini').getAttribute('aria-pressed')).toBe('true');
    await said('Picked up Gemini, position 2 of 4.');
    // Alt with an arrow is the browser's Back or Forward, not a move.
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}');
    await userEvent.keyboard('{ArrowDown}');
    await said('Gemini, position 3 of 4.');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect([names(), document.activeElement === handle('Gemini'), moves]).toEqual([['Apollo', 'Mercury', 'Artemis', 'Gemini'], true, []]);
    await userEvent.keyboard(' ');
    await said('Dropped Gemini at position 4 of 4.');
    expect([names(), moves, handle('Gemini').getAttribute('aria-pressed'), document.activeElement === handle('Gemini')])
      .toEqual([['Apollo', 'Mercury', 'Artemis', 'Gemini'], [{ from: 1, to: 3 }], 'false', true]);
  });

  test('keyboard table: ArrowRight moves the picked-up row down a place, ArrowLeft and ArrowUp up one (FH1)', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    handle('Gemini').focus();
    await userEvent.keyboard(' {ArrowRight}{ArrowRight}');
    await said('Gemini, position 4 of 4.');
    await userEvent.keyboard('{ArrowLeft}');
    await said('Gemini, position 3 of 4.');
    await userEvent.keyboard('{ArrowUp}{ArrowUp} ');
    expect([names(), moves]).toEqual([['Gemini', 'Apollo', 'Mercury', 'Artemis'], [{ from: 1, to: 0 }]]);
  });

  test('Enter works like Space; Home and End move to the ends; Escape puts it back without reporting a move', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    handle('Mercury').focus();
    await userEvent.keyboard('{Enter}{Home}');
    expect(names()).toEqual(['Mercury', 'Apollo', 'Gemini', 'Artemis']);
    await userEvent.keyboard('{End}');
    expect(names()).toEqual(['Apollo', 'Gemini', 'Artemis', 'Mercury']);
    await userEvent.keyboard('{Escape}');
    await said('Canceled. Mercury is back at position 3 of 4.');
    expect([names(), moves, document.activeElement === handle('Mercury')]).toEqual([['Apollo', 'Gemini', 'Mercury', 'Artemis'], [], true]);
    await userEvent.keyboard('{Enter}{Home}{Enter}');
    expect([names(), moves]).toEqual([['Mercury', 'Apollo', 'Gemini', 'Artemis'], [{ from: 2, to: 0 }]]);
  });

  test('rows taken away while one is held past them (another user deleted them): the drop reports the place it lands, and says so', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    const list = (items: Item[]) => <SortableList id="sl" aria-label="Missions" items={items} getKey={(i) => i.id} getLabel={(i) => i.name} renderItem={(i) => i.name} onReorder={(_, m) => moves.push({ from: m.from, to: m.to })} />;
    const { rerender } = await render(list(ITEMS));
    handle('Apollo').focus();
    await userEvent.keyboard('{Enter}{End}');
    await rerender(list(ITEMS.filter((i) => i.name !== 'Gemini' && i.name !== 'Mercury')));
    expect(names()).toEqual(['Artemis', 'Apollo']);
    await userEvent.keyboard('{Enter}');
    expect(moves).toEqual([{ from: 0, to: 1 }]);
    await said('Dropped Apollo at position 2 of 2.');
  });

  test('Tab or a click elsewhere while an item is picked up drops it where it stands; only Escape puts it back', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    handle('Apollo').focus();
    await userEvent.keyboard(' {ArrowDown}');
    await userEvent.tab();
    expect([names(), moves, handle('Apollo').getAttribute('aria-pressed')]).toEqual([['Gemini', 'Apollo', 'Mercury', 'Artemis'], [{ from: 0, to: 1 }], 'false']);
    // Tab went on from its new place: to the next row's handle.
    expect(document.activeElement).toBe(handle('Mercury'));
    handle('Apollo').focus();
    await userEvent.keyboard(' {ArrowDown}');
    await userEvent.click(document.getElementById('after')!);
    await said('Dropped Apollo at position 3 of 4.');
    expect([names(), moves.at(-1)]).toEqual([['Gemini', 'Mercury', 'Apollo', 'Artemis'], { from: 1, to: 2 }]);
  });

  // A mouse (or a finger) pressed on el and moved down by dy, in steps.
  const pull = async (el: Element, dy: number, pointerType = 'mouse', then?: () => void) => {
    const b = el.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    const at = (type: string, to: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 21, pointerType, clientX: x, clientY: to }));
    at('pointerdown', y, el);
    for (let i = 1; i <= 4; i++) { at('pointermove', y + dy * i / 4); await new Promise((r) => requestAnimationFrame(r)); }
    if (then) then();
    at('pointerup', y + dy);
    (document.elementFromPoint(x, y + dy) || el).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  };

  test('dragFrom="item": the mouse drags a row by its text as well as its handle; a finger that moves at once, and the default, only by the handle; a plain click changes nothing', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    const { rerender } = await render(<List moves={moves} dragFrom="item" />);
    const text = (name: string) => handle(name).closest('li')!.querySelector('span[data-index]')!;
    const step = handle('Gemini').getBoundingClientRect().top - handle('Apollo').getBoundingClientRect().top;
    await pull(text('Apollo'), step + 4);
    await expect.poll(() => names()).toEqual(['Gemini', 'Apollo', 'Mercury', 'Artemis']);
    await pull(handle('Apollo'), step + 4);
    await expect.poll(() => names()).toEqual(['Gemini', 'Mercury', 'Apollo', 'Artemis']);
    await pull(text('Gemini'), step + 4, 'touch');
    await userEvent.click(text('Gemini'));
    expect([names(), moves.length, handle('Gemini').getAttribute('aria-pressed')]).toEqual([['Gemini', 'Mercury', 'Apollo', 'Artemis'], 2, 'false']);
    await rerender(<List moves={moves} />);
    await pull(text('Gemini'), step + 4);
    expect(moves.length).toBe(2);
  });

  test.runIf(server.browser === 'chromium')('dragFrom="item" on a phone: a finger held on a row drags it and the page stays still; a swipe across it scrolls the page', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<div style={{ height: '3000px' }}><List moves={moves} dragFrom="item" /></div>);
    const text = (name: string) => handle(name).closest('li')!.querySelector('span[data-index]')!.getBoundingClientRect();
    const step = text('Gemini').top - text('Apollo').top, a = text('Apollo');
    await finger({ x: a.x + 5, y: a.y + 5 }, { x: a.x + 5, y: a.y + 9 + step }, 450);
    await expect.poll(() => names()).toEqual(['Gemini', 'Apollo', 'Mercury', 'Artemis']);
    expect([moves, window.scrollY]).toEqual([[{ from: 0, to: 1 }], 0]);
    const last = text('Artemis');
    try {
      await finger({ x: last.x + 5, y: last.y + 5 }, { x: last.x + 5, y: last.y - 95 });
      await expect.poll(() => window.scrollY).toBeGreaterThan(20);
      expect(moves.length).toBe(1);
    } finally { window.scrollTo(0, 0); }
  });

  test('dragFrom="item": a finger held on a row lifts it before it moves; let go it stays, moved first or taken away by the browser it was never picked up', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} dragFrom="item" />);
    const row = handle('Apollo').closest('li')!, text = row.querySelector('span[data-index]')!, b = text.getBoundingClientRect();
    const at = (type: string, dy = 0, id = 41) => (type === 'pointerdown' ? text : window).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, button: 0, pointerId: id, pointerType: 'touch', clientX: b.x + 4, clientY: b.y + 4 + dy }));
    const rest = () => new Promise((r) => setTimeout(r, 400));
    at('pointerdown'); at('pointermove', 3);
    expect(window.dispatchEvent(new MouseEvent('contextmenu', { cancelable: true }))).toBe(false);   // no menu for a long press
    await rest();
    expect(row.hasAttribute('data-dragging')).toBe(true);
    at('pointerup', 3);
    await expect.poll(() => row.hasAttribute('data-dragging')).toBe(false);
    for (const end of [() => at('pointermove', 30), () => at('pointercancel')]) {
      at('pointerdown'); at('pointermove', 60, 42); at('pointerup', 0, 42); end(); await rest();
      expect(row.hasAttribute('data-dragging')).toBe(false);
      at('pointerup');
    }
    expect([moves, window.dispatchEvent(new MouseEvent('contextmenu', { cancelable: true }))]).toEqual([[], true]);
  });

  test('a list disabled while a finger carries a row: let go further down, the order stays', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    const screen = await render(<List moves={moves} dragFrom="item" />);
    const text = handle('Apollo').closest('li')!.querySelector('span[data-index]')!, b = text.getBoundingClientRect();
    const at = (type: string, dy = 0) => (type === 'pointerdown' ? text : window).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, button: 0, pointerId: 41, pointerType: 'touch', clientX: b.x + 4, clientY: b.y + 4 + dy }));
    at('pointerdown');
    await expect.poll(() => text.closest('li')!.hasAttribute('data-dragging')).toBe(true);   // held: picked up
    await screen.rerender(<List moves={moves} dragFrom="item" disabled />);
    at('pointermove', 120); at('pointerup', 120);
    expect([moves, names()]).toEqual([[], ['Apollo', 'Gemini', 'Mercury', 'Artemis']]);
  });

  test('a list disabled during a mouse drag by the handle: let go further down, the order stays', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    const screen = await render(<List moves={moves} />);
    const h = handle('Apollo'), b = h.getBoundingClientRect();
    const at = (type: string, dy = 0) => (type === 'pointerdown' ? h : window).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, button: 0, pointerId: 1, pointerType: 'mouse', clientX: b.x + 4, clientY: b.y + 4 + dy }));
    at('pointerdown'); at('pointermove', 20);
    await screen.rerender(<List moves={moves} disabled />);
    at('pointermove', 120); at('pointerup', 120);
    expect([moves, names()]).toEqual([[], ['Apollo', 'Gemini', 'Mercury', 'Artemis']]);
  });

  test('dragFrom="item": a button, a link or a field in a row keeps its press; the click a drag ends in presses nothing', async () => {
    const pressed: string[] = [], moves: number[] = [];
    function Rows() {
      const [items, setItems] = React.useState(ITEMS);
      return <SortableList id="sl" aria-label="Missions" dragFrom="item" items={items} getKey={(i) => i.id} getLabel={(i) => i.name} onReorder={(next, m) => { moves.push(m.to); setItems(next); }}
        renderItem={(i) => <div onClick={() => pressed.push('row')}><b>{i.name}</b> <button type="button" onClick={(e) => { e.stopPropagation(); pressed.push('Open'); }}>Open</button> <a href="#x">Link</a> <input aria-label={'Note ' + i.name} /></div>} />;
    }
    await render(<Rows />);
    const li = handle('Apollo').closest('li')!;
    for (const el of li.querySelectorAll('div > button, a, input')) await pull(el, 60);
    expect([moves, li.hasAttribute('data-dragging')]).toEqual([[], false]);
    pressed.length = 0;
    await pull(li.querySelector('b')!, 60);
    expect([moves, pressed]).toEqual([[1], []]);
    await userEvent.click(li.querySelector('b')!);
    expect(pressed).toEqual(['row']);
  });

  test('the closed hand shows only while the pointer carries a row, not on one picked up with a click; dragFrom="item" shows the open hand over the row', async () => {
    await render(<List dragFrom="item" />);
    const li = handle('Apollo').closest('li')!, hands = () => [css(li).cursor, css(handle('Apollo')).cursor, css(li.parentElement).cursor];
    expect(hands()).toEqual(['grab', 'grab', 'auto']);
    await userEvent.click(handle('Apollo'));
    await expect.poll(() => handle('Apollo').getAttribute('aria-pressed')).toBe('true');
    expect(hands()).toEqual(['grab', 'grab', 'auto']);
    await userEvent.keyboard('{Escape}');
    let held: string[] = [];
    await pull(handle('Apollo'), 40, 'mouse', () => { held = hands(); });
    expect(held).toEqual(['grabbing', 'grabbing', 'grabbing']);
  });

  test('pointer: dragging a handle moves the row under the pointer, the others make room, and dropping reports the move', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    const rows = [...document.querySelectorAll('#sl > li')] as HTMLElement[];
    const step = rows[1]!.getBoundingClientRect().top - rows[0]!.getBoundingClientRect().top;
    const h = handle('Apollo'), c = { x: h.offsetWidth / 2, y: h.offsetHeight / 2 };
    await drag(h, c, { x: c.x, y: c.y + step * 2 + 4 }, 8);
    expect([names(), moves]).toEqual([['Gemini', 'Mercury', 'Apollo', 'Artemis'], [{ from: 0, to: 2 }]]);
    await said('Dropped Apollo at position 3 of 4.');
    expect(([...document.querySelectorAll('#sl > li')] as HTMLElement[]).map((r) => r.style.transform)).toEqual(['', '', '', '']);
  });

  test('pointer: let go right after a move (before it renders), the row drops where the pointer is', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    const h = handle('Apollo'), r = h.getBoundingClientRect(), last = handle('Artemis').getBoundingClientRect();
    const at = (type: string, y: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 8, button: 0, isPrimary: true, clientX: r.left + 4, clientY: y }));
    at('pointerdown', r.top + 4, h);
    at('pointermove', r.top + 20);
    at('pointermove', last.bottom);
    at('pointerup', last.bottom);
    await expect.poll(() => names()).toEqual(['Gemini', 'Mercury', 'Artemis', 'Apollo']);
    expect(moves).toEqual([{ from: 0, to: 3 }]);
  });

  test('pointer: held near the bottom of a scrolling container, the list scrolls and the row keeps moving down; near the top it scrolls back', async () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ id: 'm' + i, name: 'Mission ' + i }));
    const moves: Array<{ from: number; to: number }> = [];
    await render(<div id="box" style={{ width: '320px', height: '200px', overflowY: 'auto' }}><SortableList id="sl" aria-label="Missions" items={many} getKey={(i) => i.id} getLabel={(i) => i.name}
      onReorder={(_next, m) => { moves.push({ from: m.from, to: m.to }); }} renderItem={(i) => <span>{i.name}</span>} /></div>);
    const box = document.getElementById('box')!, h = handle('Mission 0'), r = h.getBoundingClientRect(), b = box.getBoundingClientRect();
    const at = (type: string, y: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, button: 0, isPrimary: true, clientX: r.left + 4, clientY: y }));
    at('pointerdown', r.top + 4, h);
    at('pointermove', r.top + 20);
    at('pointermove', b.bottom - 4);
    await expect.poll(() => box.scrollTop, { timeout: 3000 }).toBeGreaterThan(150);
    at('pointermove', b.top + 4);
    const down = box.scrollTop;
    await expect.poll(() => box.scrollTop).toBeLessThan(down);
    at('pointermove', b.bottom - 60);
    at('pointerup', b.bottom - 60);
    expect(moves.length === 1 && moves[0]!.from === 0 && moves[0]!.to > 0).toBe(true);
  });

  test('a press without moving picks the row up (2.5.7, FG1); a press on another row\'s handle drops it in that row\'s place, on its own handle where it is; each is announced', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    await userEvent.click(handle('Apollo'));
    await said('Picked up Apollo, position 1 of 4.');
    expect([handle('Apollo').getAttribute('aria-pressed'), document.activeElement === handle('Apollo')]).toEqual(['true', true]);
    await userEvent.click(handle('Mercury'));
    await said('Dropped Apollo at position 3 of 4.');
    expect([names(), moves, handle('Apollo').getAttribute('aria-pressed')]).toEqual([['Gemini', 'Mercury', 'Apollo', 'Artemis'], [{ from: 0, to: 2 }], 'false']);
    await userEvent.click(handle('Artemis'));
    await userEvent.click(handle('Artemis'));
    await said('Dropped Artemis at position 4 of 4.');
    expect([names(), moves.length]).toEqual([['Gemini', 'Mercury', 'Apollo', 'Artemis'], 1]);
  });

  test('a picked-up row carries the one focus ring, around the whole row; its handle\'s own ring hides, so there are never two', async () => {
    await render(<List />);
    handle('Apollo').focus({ focusVisible: true });
    await userEvent.keyboard(' ');
    await said('Picked up Apollo, position 1 of 4.');
    const li = handle('Apollo').closest('li')!, s = css(li);
    expect([s.outlineStyle, s.outlineWidth, s.outlineColor === color('var(--srp-focus-ring, var(--fg-accent))'), css(handle('Apollo')).outlineStyle])
      .toEqual(['solid', '2px', true, 'none']);
    await userEvent.keyboard('{Escape}');
  });

  test('the picked-up row\'s ring sits on its edge, in place of the border, so there\'s one line around it, not a ring around a border', async () => {
    await render(<List />);
    handle('Apollo').focus({ focusVisible: true });
    await userEvent.keyboard(' ');
    await said('Picked up Apollo, position 1 of 4.');
    const s = css(handle('Apollo').closest('li'));
    expect(parseFloat(s.outlineOffset)).toBe(-parseFloat(s.borderTopWidth));
    await userEvent.keyboard('{Escape}');
  });

  test('once a row is picked up, it can be dragged from anywhere on it, not only by its handle', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    handle('Apollo').focus({ focusVisible: true });
    await userEvent.keyboard(' ');
    await said('Picked up Apollo, position 1 of 4.');
    const body = handle('Apollo').closest('li')!.querySelector('span')!, b = body.getBoundingClientRect();
    const last = handle(ITEMS[ITEMS.length - 1]!.name).closest('li')!.getBoundingClientRect();
    body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 9, clientX: b.x + 4, clientY: b.y + 4 }));
    for (let i = 1; i <= 6; i++) window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 9, clientX: b.x + 4, clientY: b.y + 4 + (last.bottom - b.y) * i / 6 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 9, clientX: b.x + 4, clientY: last.bottom }));
    await expect.poll(() => moves).toEqual([{ from: 0, to: ITEMS.length - 1 }]);
    expect(names()[ITEMS.length - 1]).toBe(ITEMS[0]!.name);
  });

  test('the row starts 8px before its handle', async () => {
    await render(<List />);
    const li = handle('Apollo').closest('li')!;
    expect(Math.round(handle('Apollo').getBoundingClientRect().left - li.getBoundingClientRect().left)).toBe(9);   // 1px border + 8px
  });

  test('picked up with Space, the row can still be dragged with the pointer; dragging another row\'s handle drops the pick-up and drags that one', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    const rows = [...document.querySelectorAll('#sl > li')] as HTMLElement[];
    const step = rows[1]!.getBoundingClientRect().top - rows[0]!.getBoundingClientRect().top;
    handle('Apollo').focus({ focusVisible: true });
    await userEvent.keyboard(' ');
    await said('Picked up Apollo, position 1 of 4.');
    let h = handle('Apollo'), c = { x: h.offsetWidth / 2, y: h.offsetHeight / 2 };
    await drag(h, c, { x: c.x, y: c.y + step * 2 + 4 }, 8);
    expect([names(), moves]).toEqual([['Gemini', 'Mercury', 'Apollo', 'Artemis'], [{ from: 0, to: 2 }]]);
    handle('Artemis').focus({ focusVisible: true });
    await userEvent.keyboard(' ');
    await said('Picked up Artemis, position 4 of 4.');
    h = handle('Gemini'); c = { x: h.offsetWidth / 2, y: h.offsetHeight / 2 };
    await drag(h, c, { x: c.x, y: c.y + step + 4 }, 8);
    expect([names(), moves.at(-1), handle('Artemis').getAttribute('aria-pressed')]).toEqual([['Mercury', 'Gemini', 'Apollo', 'Artemis'], { from: 0, to: 1 }, 'false']);
  });

  test('a slow press on another row\'s handle still drops there: focus moving to it on the press doesn\'t drop it first', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    await userEvent.click(handle('Apollo'));
    await said('Picked up Apollo, position 1 of 4.');
    await userEvent.click(handle('Mercury'), { delay: 150 });
    await said('Dropped Apollo at position 3 of 4.');
    expect([names(), moves]).toEqual([['Gemini', 'Mercury', 'Apollo', 'Artemis'], [{ from: 0, to: 2 }]]);
  });

  test('a drag back to where it started reports nothing, and the press that ends a drag doesn\'t pick the row up', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<List moves={moves} />);
    const h = handle('Gemini'), c = { x: h.offsetWidth / 2, y: h.offsetHeight / 2 };
    await drag(h, c, { x: c.x, y: c.y + 6 }, 4);
    expect([names(), moves, handle('Gemini').getAttribute('aria-pressed')]).toEqual([['Apollo', 'Gemini', 'Mercury', 'Artemis'], [], 'false']);
  });

  test('horizontal: the items run in a row; a sideways drag moves one along it and drops it there', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<SortableList id="sl" aria-label="Missions" orientation="horizontal" items={ITEMS} getKey={(i) => i.id} getLabel={(i) => i.name}
      renderItem={(i) => i.name} onReorder={(_n, m) => { moves.push({ from: m.from, to: m.to }); }} />);
    const rows = [...document.querySelectorAll('#sl > li')] as HTMLElement[], [a, b] = rows.map((r) => r.getBoundingClientRect());
    expect([document.getElementById('sl')!.dataset.orientation, a!.top === b!.top, b!.left > a!.right]).toEqual(['horizontal', true, true]);
    const h = handle('Apollo'), r = h.getBoundingClientRect(), third = rows[2]!.getBoundingClientRect();
    const at = (type: string, x: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, button: 0, isPrimary: true, clientX: x, clientY: r.top + 4 }));
    at('pointerdown', r.left + 4, h);
    at('pointermove', r.left + 20);
    at('pointermove', third.right - 4);
    await expect.poll(() => names()).toEqual(['Gemini', 'Mercury', 'Apollo', 'Artemis']);
    expect(rows[0]!.style.transform).toMatch(/^translateX\(/);
    at('pointerup', third.right - 4);
    await expect.poll(() => moves).toEqual([{ from: 0, to: 2 }]);
  });

  test('horizontal, right to left: ArrowLeft moves an item later and ArrowRight earlier; a drag to the left moves it later', async () => {
    const moves: Array<{ from: number; to: number }> = [];
    await render(<div dir="rtl"><SortableList id="sl" aria-label="Missions" orientation="horizontal" items={ITEMS} getKey={(i) => i.id} getLabel={(i) => i.name}
      renderItem={(i) => i.name} onReorder={(_n, m) => { moves.push({ from: m.from, to: m.to }); }} /></div>);
    handle('Gemini').focus();
    await userEvent.keyboard(' {ArrowLeft}');
    await said('Gemini, position 3 of 4.');
    await userEvent.keyboard('{ArrowRight}{ArrowRight} ');
    expect(moves).toEqual([{ from: 1, to: 0 }]);
    const rows = [...document.querySelectorAll('#sl > li')] as HTMLElement[];
    const h = handle('Apollo'), r = h.getBoundingClientRect(), third = rows[2]!.getBoundingClientRect();
    expect(third.right < r.left).toBe(true);
    const at = (type: string, x: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 10, button: 0, isPrimary: true, clientX: x, clientY: r.top + 4 }));
    at('pointerdown', r.right - 4, h);
    at('pointermove', r.right - 20);
    at('pointermove', third.left + 4);
    at('pointerup', third.left + 4);
    await expect.poll(() => moves).toEqual([{ from: 1, to: 0 }, { from: 0, to: 2 }]);
  });

  test('horizontal: a row wider than its space scrolls inside itself, not the page (WCAG 1.4.10); held near its right edge, it scrolls that way', async () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ id: 'm' + i, name: 'Mission ' + i }));
    await render(<div style={{ width: '320px' }}><SortableList id="sl" aria-label="Missions" orientation="horizontal" items={many} getKey={(i) => i.id} getLabel={(i) => i.name}
      onReorder={() => undefined} renderItem={(i) => <span>{i.name}</span>} /></div>);
    const ul = document.getElementById('sl')!, h = handle('Mission 0'), r = h.getBoundingClientRect(), b = ul.getBoundingClientRect();
    expect([Math.round(b.width), ul.scrollWidth > ul.clientWidth]).toEqual([320, true]);
    const at = (type: string, x: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 11, button: 0, isPrimary: true, clientX: x, clientY: r.top + 4 }));
    at('pointerdown', r.left + 4, h);
    at('pointermove', r.left + 20);
    at('pointermove', b.right - 4);
    await expect.poll(() => ul.scrollLeft, { timeout: 3000 }).toBeGreaterThan(150);
    at('pointerup', b.right - 4);
  });

  test('disabled: no handles and no instructions; the rows stay', async () => {
    await render(<List disabled />);
    expect([document.querySelectorAll('#sl button').length, names().length, document.getElementById('sl')!.classList.contains('srp-sortable-list--disabled')]).toEqual([0, 4, true]);
  });

  test('words from SerupaProvider labels (Indonesian)', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><SortableList id="sl" items={ITEMS.slice(0, 2)} getKey={(i) => i.id} getLabel={(i) => i.name} renderItem={(i) => i.name} onReorder={() => undefined} /></SerupaProvider>);
    expect(handle('Apollo').getAttribute('aria-label')).toBe('Ubah urutan Apollo');
    handle('Apollo').focus();
    await userEvent.keyboard(' ');
    await said('Apollo diangkat, posisi 1 dari 2.');
    await userEvent.keyboard('{Escape}');
  });

  test('reorderLabel names the handles', async () => {
    await render(<SortableList id="sl" reorderLabel="Move" items={ITEMS.slice(0, 1)} getKey={(i) => i.id} getLabel={(i) => i.name} renderItem={(i) => i.name} onReorder={() => undefined} />);
    expect(handle('Apollo').getAttribute('aria-label')).toBe('Move Apollo');
  });

  test('contrast: the handle keeps 3:1 and the text 4.5:1 on the row, in every theme', async () => {
    await render(<List />);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
      const row = document.querySelector('#sl > li')!, bg = css(row).backgroundColor;
      for (const [el, need] of [[row.querySelector('button'), 3], [row.querySelector(':scope > div'), 4.5]] as const) {
        const r = contrast(css(el).color, bg);
        if (r < need) low.push(`${th} ${(el as Element).className} ${r.toFixed(2)}`);
      }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });
  test('autoFocus focuses the first handle, not the list', async () => {
    await render(<SortableList id="sl" autoFocus items={ITEMS} getKey={(i) => i.id} getLabel={(i) => i.name} renderItem={(i) => i.name} onReorder={() => undefined} />);
    await expect.poll(() => document.activeElement).toBe(handle('Apollo'));
    expect(document.getElementById('sl')!.hasAttribute('autofocus')).toBe(false);
  });

  test('moves glide (EP1): the rows that change place start where they were and slide to their slot on translate; at rest nothing is offset', async () => {
    await withMotion(async () => {
      await render(<List />);
      const row = (name: string) => handle(name).closest('li') as HTMLElement;
      const top = (name: string) => row(name).getBoundingClientRect().top;
      const before = { gemini: top('Gemini'), mercury: top('Mercury') };
      // Each row's transitions, and where Gemini is as its slide starts, taken as each one starts: by the time the
      // key press's round trip came back, on a busy machine the slide was past halfway (or over), and Gemini was
      // already nearer its new slot than its old one.
      // (Grabbing fades the row's border and shadow too; only the moves are counted.)
      const ran: Record<string, string[]> = { Gemini: [], Mercury: [], Apollo: [] };
      let geminiAtStart: number | null = null;
      const onRun = (e: TransitionEvent) => {
        if (e.propertyName !== 'translate') return;
        for (const n of Object.keys(ran)) if (e.target === row(n)) ran[n]!.push(e.propertyName);
        if (e.target === row('Gemini') && geminiAtStart == null) geminiAtStart = top('Gemini');
      };
      document.addEventListener('transitionrun', onRun, true);
      try {
        handle('Gemini').focus();
        await userEvent.keyboard(' {ArrowDown}');
        await expect.poll(() => ran.Gemini!.length > 0 && ran.Mercury!.length > 0).toBe(true);
      } finally { document.removeEventListener('transitionrun', onRun, true); }
      // As it starts, each is still at its old place: Gemini above its new slot, Mercury below its new one.
      expect([ran.Gemini, ran.Mercury, Math.abs(geminiAtStart! - before.gemini) < Math.abs(geminiAtStart! - before.mercury), ran.Apollo])
        .toEqual([['translate'], ['translate'], true, []]);
      await settled();
      expect([names(), Math.round(top('Gemini')), Math.round(top('Mercury')), css(row('Gemini')).translate])
        .toEqual([['Apollo', 'Mercury', 'Gemini', 'Artemis'], Math.round(before.mercury), Math.round(before.gemini), 'none']);
    });
  });

  for (const orientation of ['horizontal', 'vertical'] as const) {
    test(`GR69: an item moved with the keyboard stays in view, ${orientation}, in a box shorter than the list`, async () => {
      const many = Array.from({ length: 12 }, (_, i) => ({ id: 'm' + i, name: 'Mission ' + (i + 1) }));
      await render(<div id="box" style={{ width: 300, height: 200, overflow: 'auto' }}><SortableList id="sl" aria-label="Missions" orientation={orientation} items={many} getKey={(i) => i.id} getLabel={(i) => i.name}
        renderItem={(i) => i.name} onReorder={() => {}} /></div>);
      const box = document.getElementById('box')!, h = handle('Mission 1');
      h.focus();
      await userEvent.keyboard(' ');
      for (let i = 0; i < 11; i++) await userEvent.keyboard(orientation === 'horizontal' ? '{ArrowRight}' : '{ArrowDown}');
      const row = h.closest('li')!.getBoundingClientRect(), b = box.getBoundingClientRect();
      expect([row.left >= b.left - 1, row.right <= b.right + 1, row.top >= b.top - 1, row.bottom <= b.bottom + 1]).toEqual([true, true, true, true]);
      await userEvent.keyboard(' ');
    });
  }
});

describe('SortableList held state', () => {
  test('held down: a drag handle fills one step past its hover (--sortable-list-handle-bg-pressed), with or without a pointer that hovers', async () => {
    await render(<List />);
    const b = page.getByRole('button', { name: /Apollo/ }).element() as HTMLElement;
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

describe('SortableList (bug hunt, 23 December)', () => {
  describe('SortableList — Removing the held row from items leaves stale drag state and crashes on ArrowDown', () => {
    type Item = { id: string; name: string };
    const ITEMS: Item[] = ['Apollo', 'Gemini', 'Mercury', 'Artemis'].map((name) => ({ id: name.toLowerCase(), name }));
    const handle = (name: string) => document.querySelector(`#sl button[aria-label$=" ${name}"]`) as HTMLButtonElement;

    test('removing the held row and pressing ArrowDown on another handle does not throw TypeError', async () => {
      const caught: string[] = [];
      const onError = (e: ErrorEvent) => { e.preventDefault(); caught.push(e.message); };
      window.addEventListener('error', onError);
      try {
        const list = (items: Item[]) => <SortableList id="sl" aria-label="Missions" items={items} getKey={(i) => i.id} getLabel={(i) => i.name} renderItem={(i) => i.name} onReorder={() => undefined} />;
        const r = await render(list(ITEMS));
        handle('Apollo').focus();
        await userEvent.keyboard(' ');
        await r.rerender(list(ITEMS.filter((i) => i.id !== 'apollo')));
        handle('Gemini').focus();
        await userEvent.keyboard('{ArrowDown}');
        expect(caught).toEqual([]);
      } finally {
        window.removeEventListener('error', onError);
      }
    });
  });

  describe('SortableList — Disabling and re-enabling SortableList while a row is picked up leaves dragging state stuck', () => {
    type Item = { id: string; name: string };
    const ITEMS: Item[] = ['Apollo', 'Gemini', 'Mercury', 'Artemis'].map((name) => ({ id: name.toLowerCase(), name }));
    const handle = (name: string) => document.querySelector(`#sl button[aria-label$=" ${name}"]`) as HTMLButtonElement;

    function List({ disabled }: { disabled?: boolean }) {
      const [items, setItems] = React.useState(ITEMS);
      return <SortableList id="sl" aria-label="Missions" items={items} getKey={(i) => i.id} getLabel={(i) => i.name} disabled={disabled}
        renderItem={(i) => <span>{i.name}</span>} onReorder={(next) => setItems(next)} />;
    }

    test('disabling SortableList while a row is picked up and re-enabling clears the dragging state', async () => {
      const r = await render(<List />);
      handle('Apollo').focus();
      await userEvent.keyboard(' ');
      expect(handle('Apollo').getAttribute('aria-pressed')).toBe('true');
      await r.rerender(<List disabled />);
      await r.rerender(<List />);
      expect(handle('Apollo').getAttribute('aria-pressed')).toBe('false');
      expect(document.getElementById('sl')!.classList.contains('srp-sortable-list--sorting')).toBe(false);
    });
  });

  describe('SortableList — Rapid double-clicking a handle picks up twice instead of toggling off', () => {
    type Item = { id: string; name: string };
    const ITEMS: Item[] = ['Apollo', 'Gemini', 'Mercury', 'Artemis'].map((name) => ({ id: name.toLowerCase(), name }));
    const handle = (name: string) => document.querySelector(`#sl button[aria-label$=" ${name}"]`) as HTMLButtonElement;

    function List() {
      const [items, setItems] = React.useState(ITEMS);
      return <SortableList id="sl" aria-label="Missions" items={items} getKey={(i) => i.id} getLabel={(i) => i.name}
        renderItem={(i) => <span>{i.name}</span>} onReorder={(next) => setItems(next)} />;
    }

    test('two rapid clicks on the same handle pick up then drop (ending aria-pressed=false)', async () => {
      await render(<List />);
      const h = handle('Apollo');
      h.click();
      h.click();
      await expect.poll(() => document.getElementById('sl')!.classList.contains('srp-sortable-list--sorting')).toBe(false);
      expect(h.getAttribute('aria-pressed')).toBe('false');
    });
  });
});

describe('SortableList: Gemini, 26 December', () => {
  test('AUD-004: a key something before it already handled (preventDefault) leaves the picked-up row as it is', async () => {
    await render(<SerupaProvider locale="en-US"><div onKeyDownCapture={(e) => { if (e.key === 'Escape') e.preventDefault(); }}><List /></div></SerupaProvider>);
    const h = handle('Apollo');
    h.focus();
    await userEvent.keyboard(' ');
    expect(h.getAttribute('aria-pressed')).toBe('true');
    await userEvent.keyboard('{Escape}');
    expect(h.getAttribute('aria-pressed')).toBe('true');
  });

  test('End in a list of 1,000 measures only the rows in view, not every row it moves', async () => {
    const items = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), name: `Item ${i}` }));
    await render(<SortableList items={items} getKey={(x) => x.id} getLabel={(x) => x.name} renderItem={(x) => x.name} onReorder={() => {}} />);
    const h = document.querySelector<HTMLElement>('button[aria-pressed]')!;
    h.focus();
    h.click();
    await new Promise((r) => setTimeout(r, 0));
    const orig = window.getComputedStyle;
    let calls = 0;
    window.getComputedStyle = ((...args: Parameters<typeof window.getComputedStyle>) => { calls++; return orig(...args); });
    try {
      h.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 0));
    } finally { window.getComputedStyle = orig; }
    expect(calls).toBeLessThan(100);
  });
});

describe('SortableList: the row keeps up with the finger', () => {
  const point = (type: string, x: number, y: number) => new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 7, pointerType: 'mouse', clientX: x, clientY: y });
  for (const orientation of ['vertical', 'horizontal'] as const) {
    test(`${orientation}, dragged by the row: it's under the pointer as soon as the pointer moves, and moves within one place draw no row again`, async () => {
      let draws = 0;
      const moves: number[] = [];
      function Counted() {
        const [items, set] = React.useState(['Ada', 'Bo', 'Cy', 'Di']);
        return <div style={{ width: 600 }}><SortableList aria-label="People" dragFrom="item" orientation={orientation} items={items} getKey={(x) => x} getLabel={(x) => x}
          renderItem={(x) => { draws++; return <span>{x}</span>; }} onReorder={(next, m) => { moves.push(m.to); set(next); }} /></div>;
      }
      await render(<Counted />);
      const li = page.getByText('Ada').element().closest('li')!, at = li.getBoundingClientRect(), across = orientation === 'horizontal';
      const from = { x: at.left + 40, y: at.top + 10 };
      const to = (by: number) => point('pointermove', from.x + (across ? by : 0), from.y + (across ? 0 : by));
      const moved = () => { const b = li.getBoundingClientRect(); return Math.round(across ? b.left - at.left : b.top - at.top); };
      li.dispatchEvent(point('pointerdown', from.x, from.y));
      window.dispatchEvent(to(5));
      await expect.poll(() => li.dataset.state).toBe('dragging');
      const before = draws;
      for (const by of [7, 9, 12]) {
        window.dispatchEvent(to(by));
        expect(moved()).toBe(by);   // in the same task: before React could have drawn anything
      }
      await new Promise((r) => requestAnimationFrame(r));
      expect(draws).toBe(before);
      const next = page.getByText('Bo').element().closest('li')!.getBoundingClientRect(), far = Math.round((across ? next.left - at.left : next.top - at.top) + 4);
      window.dispatchEvent(to(far));
      await expect.poll(() => [...li.parentElement!.children].indexOf(li)).toBe(1);
      expect(moved()).toBe(far);
      window.dispatchEvent(point('pointerup', from.x + (across ? far : 0), from.y + (across ? 0 : far)));
      await expect.poll(() => moves).toEqual([1]);
      expect(li.style.transform).toBe('');
    });
  }

  test('let go of, the row glides from the pointer into its slot, even back into the place it came from', async () => {
    await withMotion(async () => {
      await render(<SortableList aria-label="People" items={['Ada', 'Bo', 'Cy']} getKey={(x) => x} getLabel={(x) => x} renderItem={(x) => x} onReorder={() => {}} />);
      const ada = () => page.getByRole('button', { name: 'Reorder Ada' }).element();
      const li = ada().closest('li')!, at = li.getBoundingClientRect();
      ada().dispatchEvent(point('pointerdown', at.left + 12, at.top + 12));
      window.dispatchEvent(point('pointermove', at.left + 12, at.top + 24));
      await expect.poll(() => li.dataset.state).toBe('dragging');
      let start: number | null = null;
      const run = (e: TransitionEvent) => { if (e.target === li && e.propertyName === 'translate') start ??= li.getBoundingClientRect().top - at.top; };
      document.addEventListener('transitionrun', run, true);
      window.dispatchEvent(point('pointerup', at.left + 12, at.top + 24));
      await expect.poll(() => start).not.toBeNull();
      document.removeEventListener('transitionrun', run, true);
      expect(start!).toBeGreaterThan(6);
      await settled();
      expect(Math.round(li.getBoundingClientRect().top - at.top)).toBe(0);
    });
  });
});
