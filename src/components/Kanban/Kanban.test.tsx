import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, server, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, finger, press, settled, withMotion } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { SortableList } from '../SortableList/SortableList';
import { Kanban, type KanbanColumn, type KanbanMove } from './Kanban';

type T = { id: string; t: string };
const START = (): KanbanColumn<T>[] => [
  { id: 'todo', title: 'To do', items: [{ id: 'a', t: 'Alpha' }, { id: 'b', t: 'Bravo' }, { id: 'c', t: 'Charlie' }] },
  { id: 'doing', title: 'Doing', limit: 1, items: [{ id: 'd', t: 'Delta' }] },
  { id: 'done', title: 'Done', items: [] },
];
const said = (text: string | RegExp) => expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toMatch(text);
// Columns are the board's sections; a column's count sits after its heading.
const columns = () => [...document.querySelectorAll<HTMLElement>('section[data-column]')];
const count = (col: Element) => col.querySelector('h1, h2, h3, h4, h5, h6')!.nextElementSibling!;
const names = () => columns().map((c) => c.querySelector('h3')!.textContent + ': ' + [...c.querySelectorAll<HTMLElement>('li[data-key]')].map((li) => li.dataset.key).join(''));
const handle = (name: string) => page.getByRole('button', { name: 'Move ' + name, exact: true });

function Board({ moves, dir, start, dragFrom }: { moves?: KanbanMove<T>[]; dir?: 'rtl'; dragFrom?: 'handle' | 'item'; start?: KanbanColumn<T>[] }) {
  const [cols, setCols] = React.useState(start || START());
  return <div dir={dir} style={{ width: '1000px' }}><Kanban aria-label="Sprint" columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} dragFrom={dragFrom}
    onMove={(next, m) => { if (moves) moves.push(m); setCols(next); }} /></div>;
}

describe('Kanban', () => {
  test("a column's icon is decorative: the heading and the region keep the title alone as their name", async () => {
    await render(<Kanban aria-label="Sprint" columns={[{ id: 'done', title: 'Done', icon: <svg data-testid="status" />, items: [{ id: 'a', t: 'Alpha' }] }]} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    await expect.element(page.getByRole('region', { name: 'Done', exact: true })).toBeVisible();
    expect(page.getByTestId('status').element().closest('[aria-hidden="true"]')).not.toBeNull();
  });

  test('dragged from anywhere, a card shows its handle and menu as it is pointed at or focused, over its corner', async () => {
    await render(<Board dragFrom="item" />);
    const menu = page.getByRole('button', { name: /Alpha/ }).nth(1).element() as HTMLElement;
    const grip = handle('Alpha').element() as HTMLElement;
    const shown = () => [grip, menu].map((b) => getComputedStyle(b).opacity);
    expect(shown()).toEqual(['0', '0']);
    await userEvent.hover(page.getByText('Alpha', { exact: true }).first());
    await expect.poll(shown).toEqual(['1', '1']);
    await userEvent.unhover(page.getByText('Alpha', { exact: true }).first());
    await expect.poll(shown).toEqual(['0', '0']);
    grip.focus();
    await expect.poll(shown).toEqual(['1', '1']);
    const card = grip.closest('li')!.getBoundingClientRect();
    for (const b of [grip, menu]) expect(b.getBoundingClientRect().right).toBeLessThanOrEqual(card.right);
  });

  test('in a narrow column a long "over the limit" goes under the title, so the title keeps its words whole', async () => {
    const over = [{ id: 'p', title: 'In progress', limit: 1, items: [{ id: 'a', t: 'Alpha' }, { id: 'b', t: 'Bravo' }] }];
    await render(<SerupaProvider locale="id" labels={idLabels}><div style={{ width: 230 }}><Kanban aria-label="Sprint" columns={over} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} /></div></SerupaProvider>);
    const title = page.getByRole('heading', { name: 'In progress' }).element().getBoundingClientRect();
    expect(title.height).toBeLessThan(25);
    expect(count(columns()[0]!).getBoundingClientRect().top).toBeGreaterThanOrEqual(title.bottom);
  });

  test('a short count stays beside a title long enough to wrap', async () => {
    const long = [{ id: 'l', title: 'Waiting for the customer to reply and approve', items: [{ id: 'a', t: 'Alpha' }] }];
    await render(<div style={{ width: 230 }}><Kanban aria-label="Sprint" columns={long} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} /></div>);
    const title = page.getByRole('heading', { name: /^Waiting/ }).element().getBoundingClientRect();
    expect(title.height).toBeGreaterThan(30);
    expect(count(columns()[0]!).getBoundingClientRect().bottom).toBeLessThanOrEqual(title.bottom);
  });

  test('a big board: picking a card up, moving it and dropping it redraws only the cards whose place changes, not all 300', async () => {
    const draws = new Map<string, number>();
    const big = ['To do', 'Doing', 'Done'].map((title, c) => ({ id: title, title, items: Array.from({ length: 100 }, (_, i) => ({ id: c + '-' + i, t: title + ' ' + i })) }));
    // renderCard is the same function every render, as it is when it's defined outside the component or in a useCallback.
    const card = (x: T) => { draws.set(x.id, (draws.get(x.id) || 0) + 1); return x.t; };
    function Big() {
      const [cols, setCols] = React.useState<KanbanColumn<T>[]>(big);
      return <Kanban aria-label="Big" columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={card} onMove={setCols} />;
    }
    await render(<Big />);
    expect(draws.size).toBe(300);
    draws.clear();
    await userEvent.click(handle('To do 0'));
    await said('Picked up To do 0. To do, position 1 of 100.');
    expect([...draws.keys()]).toEqual(['0-0']);
    draws.clear();
    await userEvent.keyboard('{ArrowDown}');
    await said('To do 0, To do, position 2 of 100.');
    expect([...draws.keys()].sort()).toEqual(['0-0', '0-1']);
    draws.clear();
    await userEvent.keyboard(' ');
    await said('To do 0 moved to To do, position 2 of 100.');
    expect([...draws.keys()]).toEqual(['0-0']);
  });
  test('the drag handle\'s icon is 20px in its 24px button, as SortableList\'s, not an icon\'s 24px default (GR421)', async () => {
    await render(<><Kanban id="kh" aria-label="Sprint" columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />
      <SortableList id="sh" aria-label="Order" items={['a', 'b']} getKey={(x) => x} getLabel={(x) => x} renderItem={(x) => x} onReorder={() => {}} /></>);
    const sizes = (id: string) => { const b = document.querySelector<HTMLElement>('#' + id + ' button[aria-pressed]')!, i = b.querySelector<HTMLElement>('[data-icon]')!.getBoundingClientRect(); return [b.getBoundingClientRect().width, i.width, i.height]; };
    expect([sizes('kh'), sizes('sh')]).toEqual([[24, 20, 20], [24, 20, 20]]);
  });

  test('the drag handle answers a pointer as SortableList\'s does: the secondary fill on hover, a step darker while held, its icon 3:1 on both in every theme', async () => {
    await render(<Kanban aria-label="Sprint" columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    const h = handle('Alpha'), b = h.element() as HTMLElement;
    expect(css(b).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    const low: string[] = [];
    const check = (state: string) => { for (const th of THEMES) { document.documentElement.setAttribute('data-theme', th); const r = contrast(css(b).color, css(b).backgroundColor); if (r < 3) low.push(`${state} ${th}: ${r.toFixed(2)}`); } document.documentElement.removeAttribute('data-theme'); };
    await h.hover();
    await expect.poll(() => css(b).backgroundColor).toBe(color('var(--fill-secondary)'));
    check('hover');
    await press(b, async () => {
      await expect.poll(() => css(b).backgroundColor).toBe(color('var(--fill)'));
      check('held');
    });
    expect(low).toEqual([]);
  });

  test('a named group of columns, each a section headed by its title with a list of its cards; ref, className and props reach the board', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Kanban ref={ref} id="k" className="extra" data-x="y" aria-label="Sprint" columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    const k = document.getElementById('k')!;
    expect([ref.current === k, k.className, k.dataset.x, k.dataset.component]).toEqual([true, 'srp-kanban extra', 'y', 'kanban']);
    await expect.element(page.getByRole('group', { name: 'Sprint' })).toBeVisible();
    await expect.element(page.getByRole('region', { name: 'To do' })).toBeVisible();
    await expect.element(page.getByRole('list', { name: 'To do' })).toBeVisible();
    expect(names()).toEqual(['To do: abc', 'Doing: d', 'Done: ']);
  });

  test('each column shows its count; over its limit it says "Over limit" in words; an empty column says "No cards"', async () => {
    const start = [...START().slice(0, 2), { id: 'done', title: 'Done', items: [] }].map((c, i) => i === 1 ? { ...c, items: [...c.items, { id: 'e', t: 'Echo' }] } : c);
    const { rerender } = await render(<SerupaProvider locale="en-US"><Board start={start} /></SerupaProvider>);
    expect(columns().map((c) => count(c).textContent)).toEqual(['3', '2 of 1Over limit', '0']);
    // Every number in the locale's digits, the ones in "2 of 1" too (the label gets them written already).
    await rerender(<SerupaProvider locale="ar-EG"><Board start={start} /></SerupaProvider>);
    await expect.poll(() => columns().map((c) => count(c).textContent)).toEqual(['٣', '٢ of ١Over limit', '٠']);
    expect(document.querySelector('li:not([data-key])')!.textContent).toBe('No cards');
  });

  test('keyboard: Space picks a card up, Down moves it, Right moves it to the next column, Space drops it; each step is said and onMove gets the move', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    await userEvent.click(handle('Alpha'));
    await said('Picked up Alpha. To do, position 1 of 3.');
    await expect.element(handle('Alpha')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{ArrowDown}');
    await said('Alpha, To do, position 2 of 3.');
    // Alt with an arrow is the browser's Back or Forward, not a move: the card stays in To do.
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    await userEvent.keyboard('{ArrowRight}');
    await said('Alpha, Doing, position 2 of 2.');
    expect(document.activeElement).toBe(handle('Alpha').element());
    await userEvent.keyboard(' ');
    await said('Alpha moved to Doing, position 2 of 2.');
    expect(names()).toEqual(['To do: bc', 'Doing: da', 'Done: ']);
    expect(moves.map((m) => [m.item.id, m.from, m.to])).toEqual([['a', { column: 'todo', index: 0 }, { column: 'doing', index: 1 }]]);
    expect(document.activeElement).toBe(handle('Alpha').element());
  });

  test('a column removed while a card is held over it (another user deleted it): the board still draws, the card is back in its place, and dropping it moves nothing', async () => {
    const moves: KanbanMove<T>[] = [];
    const board = (cols: KanbanColumn<T>[]) => <Kanban aria-label="Sprint" columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={(_, m) => moves.push(m)} />;
    const { rerender } = await render(board(START()));
    await userEvent.click(handle('Alpha'));
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await said('Alpha, Done, position 1 of 1.');
    await rerender(board(START().slice(0, 2)));
    expect(names()).toEqual(['To do: abc', 'Doing: d']);
    await userEvent.keyboard(' ');
    expect(names()).toEqual(['To do: abc', 'Doing: d']);
    expect(moves).toEqual([]);
  });

  test('keyboard: Enter picks a card up and Enter again drops it where it is; nothing is reported', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    handle('Bravo').element().focus();
    await userEvent.keyboard('{Enter}');
    await said('Picked up Bravo. To do, position 2 of 3.');
    await expect.element(handle('Bravo')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Enter}');
    await said('Bravo moved to To do, position 2 of 3.');
    await expect.element(handle('Bravo')).toHaveAttribute('aria-pressed', 'false');
    expect(moves).toEqual([]);
  });

  test('Escape puts the card back and says so; nothing is reported', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    await userEvent.click(handle('Bravo'));
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{Escape}');
    await said('Canceled. Bravo is back in To do, position 2 of 3.');
    expect([names(), moves.length]).toEqual([['To do: abc', 'Doing: d', 'Done: '], 0]);
  });

  test('Escape after moving to another column keeps focus on the card, back in its first column (hunt 4)', async () => {
    await render(<Board />);
    (handle('Bravo').element() as HTMLElement).focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => names()).toEqual(['To do: ac', 'Doing: db', 'Done: ']);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Move Bravo');
  });

  test('Home and End go to the top and bottom; Left at the first column and Up at the top stay put', async () => {
    await render(<Board />);
    await userEvent.click(handle('Bravo'));
    await userEvent.keyboard('{End}');
    await said('Bravo, To do, position 3 of 3.');
    await userEvent.keyboard('{Home}');
    await said('Bravo, To do, position 1 of 3.');
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}');
    await said('Bravo, To do, position 1 of 3.');
    await userEvent.keyboard('{Escape}');
    expect(names()).toEqual(['To do: abc', 'Doing: d', 'Done: ']);
  });

  test('right to left: Left moves to the next column in reading order', async () => {
    await render(<Board dir="rtl" />);
    await userEvent.click(handle('Alpha'));
    await userEvent.keyboard('{ArrowLeft}');
    await said('Alpha, Doing, position 1 of 2.');
    expect(names()).toEqual(['To do: bc', 'Doing: ad', 'Done: ']);
    await userEvent.keyboard('{Escape}');
  });

  test('Tab away drops the card where it stands', async () => {
    await render(<Board />);
    await userEvent.click(handle('Alpha'));
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.tab();
    await said('Alpha moved to Doing, position 1 of 2.');
    expect(names()).toEqual(['To do: bc', 'Doing: ad', 'Done: ']);
  });

  test('"Move to…" moves the card to the end of the chosen column and keeps focus on it (a way without dragging)', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    await userEvent.click(page.getByRole('button', { name: 'Move Charlie to…' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Done' }));
    await expect.poll(names).toEqual(['To do: ab', 'Doing: d', 'Done: c']);
    await said('Charlie moved to Done, position 1 of 1.');
    await expect.poll(() => document.activeElement).toBe(handle('Charlie').element());
    expect(moves[0]!.to).toEqual({ column: 'done', index: 0 });
  });

  test('"Move to…" lists only the other columns', async () => {
    await render(<Board />);
    await userEvent.click(page.getByRole('button', { name: 'Move Delta to…' }));
    const items = [...document.querySelectorAll('[role=menuitem]')].map((m) => m.textContent);
    expect(items).toEqual(['To do', 'Done']);
    await userEvent.keyboard('{Escape}');
  });

  test('a picked-up card shows the dragged state SortableList\'s rows share: one focus ring around the whole card (the handle\'s own ring hidden), its usual edge and the raised shadow', async () => {
    await render(<Board />);
    const li = handle('Alpha').element().closest('li')!;
    const probe = document.body.appendChild(document.createElement('div'));
    probe.style.cssText = 'border: 1px solid var(--separator); outline: 2px solid var(--srp-focus-ring, var(--fg-accent)); box-shadow: var(--elevation-raised)';
    handle('Alpha').element().focus();
    await userEvent.keyboard(' ');
    await expect.poll(() => li.dataset.state).toBe('dragging');
    expect([css(li).borderTopColor, css(li).outlineColor, css(li).outlineStyle, css(li).boxShadow, css(handle('Alpha').element()).outlineStyle])
      .toEqual([css(probe).borderTopColor, css(probe).outlineColor, 'solid', css(probe).boxShadow, 'none']);
    await userEvent.keyboard('{Escape}');
    probe.remove();
  });

  test('the picked-up card\'s ring sits on its edge, in place of the border, so there\'s one line around it', async () => {
    await render(<Board />);
    handle('Alpha').element().focus();
    await userEvent.keyboard(' ');
    const li = handle('Alpha').element().closest('li')!;
    await expect.poll(() => li.dataset.state).toBe('dragging');
    expect(parseFloat(css(li).outlineOffset)).toBe(-parseFloat(css(li).borderTopWidth));
    await userEvent.keyboard('{Escape}');
  });

  test('once a card is picked up, it can be dragged from anywhere on it, not only by its handle', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    handle('Alpha').element().focus();
    await userEvent.keyboard(' ');
    const li = handle('Alpha').element().closest('li')!;
    await expect.poll(() => li.dataset.state).toBe('dragging');
    const body = handle('Alpha').element().nextElementSibling as HTMLElement, a = body.getBoundingClientRect(), b = document.querySelectorAll('ul[role=list]')[2]!.getBoundingClientRect();
    body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 8, clientX: a.x + 4, clientY: a.y + 4 }));
    for (let i = 1; i <= 5; i++) window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 8, clientX: a.x + 4 + (b.x + 40 - a.x) * i / 5, clientY: a.y + 4 + (b.y + 10 - a.y) * i / 5 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 8, clientX: b.x + 40, clientY: b.y + 10 }));
    await expect.poll(names).toEqual(['To do: bc', 'Doing: d', 'Done: a']);
  });

  describe('dragging a card with the pointer (visual review 4)', () => {
    // Press Alpha's handle and move it to (x, y), relative to where the handle was; returns the handle and its card.
    const lift = (dx: number, dy: number) => {
      const h = handle('Alpha').element(), li = h.closest('li')!, a = h.getBoundingClientRect();
      h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 7, clientX: a.x + 4, clientY: a.y + 4 }));
      for (let i = 1; i <= 5; i++) window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 7, clientX: a.x + 4 + dx * i / 5, clientY: a.y + 4 + dy * i / 5 }));
      return { h, li, x: a.x + 4 + dx, y: a.y + 4 + dy };
    };
    const frames = async (n = 2) => { for (let f = 0; f < n; f++) await new Promise((r) => requestAnimationFrame(r)); };

    test('the card is drawn above the columns, so it never disappears at a column\'s edge or between columns', async () => {
      await render(<Board />);
      const first = columns()[0]!.getBoundingClientRect(), second = columns()[1]!.getBoundingClientRect();
      // Halfway across the gap between the first two columns.
      const h0 = handle('Alpha').element().getBoundingClientRect();
      const { li, x, y } = lift((first.right + second.left) / 2 - h0.x - 4, 0);
      await frames();
      // Hit-tested where the card is drawn (it lets the pointer through while it floats, so it's turned back on here).
      li.style.pointerEvents = 'auto';
      const r = li.getBoundingClientRect(), hit = document.elementFromPoint(Math.round(r.left + 6), Math.round(r.top + r.height / 2));
      li.style.pointerEvents = '';
      const seen = !!hit && li.contains(hit);
      window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 7, clientX: x, clientY: y }));
      expect(seen).toBe(true);
    });

    test('a dashed slot as big as the card shows where it will land; the column it lands in keeps its look', async () => {
      await render(<Board />);
      const target = columns()[2]!, list = target.querySelector('ul')!, b = list.getBoundingClientRect();
      const h0 = handle('Alpha').element().getBoundingClientRect();
      const height = handle('Alpha').element().closest('li')!.getBoundingClientRect().height;
      const { x, y } = lift(b.x + 40 - h0.x - 4, b.y + 10 - h0.y - 4);
      await frames();
      await expect.poll(() => [...list.children].find((c) => !(c as HTMLElement).dataset.key)?.getAttribute('aria-hidden')).toBe('true');   // React may draw the move a little later (WebKit)
      const slot = [...list.children].find((c) => !(c as HTMLElement).dataset.key) as HTMLElement | undefined;
      const got = [slot ? css(slot).borderTopStyle : 'none', slot ? Math.round(slot.getBoundingClientRect().height) : 0, css(target).borderTopColor];
      window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 7, clientX: x, clientY: y }));
      expect(got).toEqual(['dashed', Math.round(height), 'rgba(0, 0, 0, 0)']);
    });

    test('dropped with the mouse, the handle shows no keyboard focus ring', async () => {
      await render(<Board />);
      const target = columns()[2]!.querySelector('ul')!.getBoundingClientRect(), h0 = handle('Alpha').element().getBoundingClientRect();
      const { x, y } = lift(target.x + 40 - h0.x - 4, target.y + 10 - h0.y - 4);
      window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, clientX: x, clientY: y }));
      await expect.poll(names).toEqual(['To do: bc', 'Doing: d', 'Done: a']);
      await frames(3);
      expect(document.querySelectorAll(':focus-visible').length).toBe(0);
    });
  });

  test('pointer: dragging a handle onto another column drops the card there', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    const h = handle('Alpha').element(), target = document.querySelectorAll('ul[role=list]')[2]!;
    const a = h.getBoundingClientRect(), b = target.getBoundingClientRect();
    h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, clientX: a.x + 4, clientY: a.y + 4 }));
    for (let i = 1; i <= 5; i++) window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: a.x + 4 + (b.x + 40 - a.x) * i / 5, clientY: a.y + 4 + (b.y + 10 - a.y) * i / 5 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, clientX: b.x + 40, clientY: b.y + 10 }));
    await expect.poll(names).toEqual(['To do: bc', 'Doing: d', 'Done: a']);
    expect(moves[0]!.to).toEqual({ column: 'done', index: 0 });
  });

  test('pointer: moves within one place re-render no card, and the card still follows the pointer (GR239)', async () => {
    let renders = 0;
    function Counted() {
      const [cols, setCols] = React.useState(START());
      return <div style={{ width: '1000px' }}><Kanban aria-label="Sprint" columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t}
        renderCard={(x) => { renders++; return x.t; }} onMove={(next) => setCols(next)} /></div>;
    }
    await render(<Counted />);
    const h = handle('Alpha').element(), li = h.closest('li')!;
    const a = h.getBoundingClientRect(), start = li.getBoundingClientRect();
    h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 3, clientX: a.x + 4, clientY: a.y + 4 }));
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 3, clientX: a.x + 24, clientY: a.y + 4 }));
    await expect.poll(() => document.querySelector('[data-component="kanban"]')!.className).toMatch(/moving/);
    for (let f = 0; f < 3; f++) await new Promise((r) => requestAnimationFrame(r));
    const before = renders;
    // 20 small moves sideways inside the first column: the same place each time.
    for (let i = 1; i <= 20; i++) window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 3, clientX: a.x + 24 + i, clientY: a.y + 4 }));
    await new Promise((r) => requestAnimationFrame(r));
    expect(renders - before).toBe(0);
    // 40px right of where it started, lifted above the board (its transform places it from the screen's corner).
    const r = li.getBoundingClientRect();
    expect([Math.round(r.left - start.left), Math.round(r.top - start.top)]).toEqual([40, 0]);
    window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 3, clientX: a.x, clientY: a.y }));
    await expect.poll(() => li.style.transform).toBe('');
  });

  test('a picked-up card is dropped where it stands when focus leaves it (a click elsewhere on the page)', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<><Board moves={moves} /><button id="elsewhere">Elsewhere</button></>);
    await userEvent.click(handle('Alpha'));
    await userEvent.keyboard('{ArrowDown}');
    await said('Alpha, To do, position 2 of 3.');
    await userEvent.click(document.getElementById('elsewhere')!);
    await said('Alpha moved to To do, position 2 of 3.');
    expect([names(), moves.map((m) => m.to)]).toEqual([['To do: bac', 'Doing: d', 'Done: '], [{ column: 'todo', index: 1 }]]);
  });

  test('dragFrom="item": the mouse drags a card by its text; a finger that moves at once, a control on it, and the default only by the handle; the hands follow', async () => {
    const moves: KanbanMove<T>[] = [];
    const { rerender } = await render(<Board moves={moves} dragFrom="item" />);
    const board = document.querySelector<HTMLElement>('[data-component="kanban"]')!;
    const pull = async (el: Element, pointerType: string) => {
      const a = el.getBoundingClientRect(), b = document.querySelectorAll('ul[role=list]')[2]!.getBoundingClientRect();
      const at = (type: string, i: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 31, pointerType, clientX: a.x + 4 + (b.x + 40 - a.x) * i / 4, clientY: a.y + 4 + (b.y + 10 - a.y) * i / 4 }));
      at('pointerdown', 0, el);
      for (let i = 1; i <= 4; i++) { at('pointermove', i); await new Promise((r) => requestAnimationFrame(r)); }
      const cursor = css(board).cursor;
      at('pointerup', 4);
      return cursor;
    };
    const body = (name: string) => handle(name).element().nextElementSibling!;
    expect([css(handle('Alpha').element().closest('li')).cursor, css(board).cursor]).toEqual(['grab', 'auto']);
    expect(await pull(body('Alpha'), 'mouse')).toBe('grabbing');
    await expect.poll(names).toEqual(['To do: bc', 'Doing: d', 'Done: a']);
    await pull(body('Bravo'), 'touch');
    await pull(page.getByRole('button', { name: 'Move Bravo to…' }).element(), 'mouse');
    await userEvent.click(body('Bravo'));
    await rerender(<Board moves={moves} />);
    await pull(body('Bravo'), 'mouse');
    expect([names(), moves.length]).toEqual([['To do: bc', 'Doing: d', 'Done: a'], 1]);
  });

  test.runIf(server.browser === 'chromium')('dragFrom="item" on a phone: a finger held on a card, or on its handle at once, drags it to another column', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} dragFrom="item" />);
    // Well into the words: beside the handle, its touch area would take the finger.
    const a = handle('Alpha').element().nextElementSibling!.getBoundingClientRect(), from = { x: a.x + 30, y: a.y + a.height / 2 }, b = document.querySelectorAll('ul[role=list]')[1]!.getBoundingClientRect();
    expect(document.elementFromPoint(from.x, from.y)!.closest('button')).toBe(null);
    await finger(from, { x: b.x + 40, y: b.y + 8 }, 450);
    await expect.poll(() => moves.map((m) => m.to.column)).toEqual(['doing']);
    // By the handle at once, with no hold, and out of the column it's drawn in.
    const h = handle('Bravo').element().getBoundingClientRect();
    await finger({ x: h.x + 5, y: h.y + 5 }, { x: b.x + 40, y: b.y + 8 });
    await expect.poll(() => [names()[0], moves.map((m) => m.to.column)]).toEqual(['To do: c', ['doing', 'doing']]);
  });

  test('a pointer drag that is cancelled changes nothing', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    const h = handle('Alpha').element(), a = h.getBoundingClientRect();
    h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 2, clientX: a.x, clientY: a.y }));
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 2, clientX: a.x + 400, clientY: a.y }));
    window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 2, clientX: a.x + 400, clientY: a.y }));
    await said(/^Canceled/);
    expect([names(), moves.length]).toEqual([['To do: abc', 'Doing: d', 'Done: '], 0]);
  });

  test('disabled: no handles and no menus', async () => {
    await render(<Kanban id="dk" aria-label="S" disabled columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    expect(document.getElementById('dk')!.querySelectorAll('button')).toHaveLength(0);
  });

  // The count is in the page's locale digits (CI runs these in ar-EG too, where 3 is ٣).
  const three = new Intl.NumberFormat(navigator.language).format(3);

  test('loading with no cards yet: each column keeps its title, shows two placeholder cards and no count; the board says so once', async () => {
    const empty = START().map((c) => ({ ...c, items: [] }));
    const { rerender } = await render(<Kanban id="dk" aria-label="S" loading loadingLabel="Loading tasks" columns={empty} getKey={(x: T) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    const board = document.getElementById('dk')!;
    expect([board.getAttribute('aria-busy'), board.tabIndex]).toEqual(['true', 0]);   // nothing inside takes focus, so the board does
    expect(names()).toEqual(['To do: ', 'Doing: ', 'Done: ']);
    expect(columns().map((c) => [count(c).textContent, c.querySelectorAll('li').length])).toEqual([['', 2], ['', 2], ['', 2]]);
    expect([...board.querySelectorAll('[data-component="loader"]')].every((x) => x.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect([board.querySelectorAll('button').length, board.textContent?.includes('No cards'), document.getElementById(board.id + '-hint')]).toEqual([0, false, null]);
    await said('Loading tasks');
    await rerender(<Kanban id="dk" aria-label="S" columns={START()} getKey={(x: T) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    expect([board.getAttribute('aria-busy'), board.getAttribute('tabindex'), count(columns()[0]!).textContent]).toEqual([null, null, three]);
    expect(names()).toEqual(['To do: abc', 'Doing: d', 'Done: ']);
  });

  test('loading with cards already shown keeps them (a reload); with no cards, it says the shared "Loading…" label', async () => {
    const { rerender } = await render(<Kanban id="dk" aria-label="S" loading columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    expect([document.getElementById('dk')!.getAttribute('aria-busy'), names(), count(columns()[0]!).textContent]).toEqual(['true', ['To do: abc', 'Doing: d', 'Done: '], three]);
    await rerender(<Kanban aria-label="S" loading columns={START().map((c) => ({ ...c, items: [] }))} getKey={(x: T) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    expect(document.querySelectorAll('[aria-busy="true"] li')).toHaveLength(6);
    await said('Loading…');
  });

  test('headingLevel sets the column headings', async () => {
    await render(<Kanban aria-label="S" headingLevel={2} columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />);
    await expect.element(page.getByRole('heading', { level: 2, name: 'Doing' })).toBeVisible();
  });

  test('its words come from the labels', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><Board /></SerupaProvider>);
    await expect.element(page.getByRole('button', { name: 'Pindahkan Alpha', exact: true })).toBeVisible();
    expect(count(columns()[1]!).textContent).toBe('1 dari 1');
  });

  test('a narrow board scrolls sideways in its own box, not the page', async () => {
    await render(<div style={{ width: '320px' }}><Kanban id="n" aria-label="S" columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} /></div>);
    const n = document.getElementById('n')!;
    expect([n.getBoundingClientRect().width <= 320, n.scrollWidth > n.clientWidth, css(n).overflowX]).toEqual([true, true, 'auto']);
  });

  test('text, counts and "Over limit" read 4.5:1 and the handle 3:1 on the column and card, in every theme', async () => {
    await render(<Board start={START().map((c, i) => i === 1 ? { ...c, items: [...c.items, { id: 'e', t: 'Echo' }] } : c)} />);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const col = columns()[0]!, card = document.querySelector('li[data-key]')!;
      const colBg = css(col).backgroundColor, cardBg = css(card).backgroundColor;
      expect(contrast(css(col.querySelector('h3')).color, colBg), th + ' title').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(count(col)).color, colBg), th + ' count').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(count(columns()[1]!)).color, colBg), th + ' over').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(card.lastElementChild).color, cardBg), th + ' card').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(card.querySelector('button')).color, cardBg), th + ' handle').toBeGreaterThanOrEqual(3);
    }
    document.documentElement.removeAttribute('data-theme');
  });

  test('a card picked up by keyboard and then taken off the board by the app (a sync, another person) lets go: the other cards still drag', async () => {
    let removeAlpha!: () => void;
    function LiveBoard() {
      const [cols, setCols] = React.useState(START());
      removeAlpha = () => setCols((c) => [{ ...c[0]!, items: c[0]!.items.slice(1) }, ...c.slice(1)]);
      return <Kanban columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={setCols} />;
    }
    await render(<LiveBoard />);
    handle('Alpha').element().focus();
    await userEvent.keyboard(' ');
    expect(handle('Alpha').element().getAttribute('aria-pressed')).toBe('true');
    removeAlpha();
    await expect.poll(() => document.querySelector('[data-key="a"]')).toBeNull();
    await expect.poll(() => document.querySelector('[aria-pressed="true"]')).toBeNull();
    const h = handle('Bravo').element(), a = h.getBoundingClientRect(), b = document.querySelectorAll('ul[role=list]')[2]!.getBoundingClientRect();
    h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 9, clientX: a.x + 4, clientY: a.y + 4 }));
    for (let i = 1; i <= 5; i++) window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 9, clientX: a.x + 4 + (b.x + 40 - a.x) * i / 5, clientY: a.y + 4 + (b.y + 10 - a.y) * i / 5 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 9, clientX: b.x + 40, clientY: b.y + 10 }));
    await expect.poll(names).toEqual(['To do: c', 'Doing: d', 'Done: b']);
  });

  test('Tab after moving a picked-up card to another column drops it there and goes on from its new place: to its "Move to" button', async () => {
    await render(<Board />);
    handle('Alpha').element().focus();
    await userEvent.keyboard(' {ArrowRight}');
    await userEvent.tab();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Move Alpha to…');
    expect(names()).toEqual(['To do: bc', 'Doing: ad', 'Done: ']);
  });
});

describe('Kanban: the 19 December audit', () => {
  test('a board disabled while a card is being moved puts the card back where it was', async () => {
    const ui = (off: boolean) => <Kanban aria-label="Sprint" disabled={off} columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} />;
    const screen = await render(ui(false));
    const before = names();
    handle('Alpha').element().focus();
    await userEvent.keyboard(' {ArrowRight}');
    expect(names()).not.toEqual(before);
    await screen.rerender(ui(true));
    expect(names()).toEqual(before);
  });

  test('a board disabled while a finger carries a card: let go over another column, nothing moves', async () => {
    const moves: KanbanMove<T>[] = [];
    const ui = (off: boolean) => <div style={{ width: '1000px' }}><Kanban aria-label="Sprint" disabled={off} dragFrom="item" columns={START()} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={(_, m) => moves.push(m)} /></div>;
    const screen = await render(ui(false));
    const before = names();
    const a = handle('Alpha').element().nextElementSibling!, r = a.getBoundingClientRect(), b = document.querySelectorAll('ul[role=list]')[1]!.getBoundingClientRect();
    const at = (type: string, x: number, y: number) => (type === 'pointerdown' ? a : window).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, button: 0, pointerId: 41, pointerType: 'touch', clientX: x, clientY: y }));
    at('pointerdown', r.x + 30, r.y + 5);
    await expect.poll(() => a.closest('li')!.hasAttribute('data-dragging')).toBe(true);   // held: picked up
    await screen.rerender(ui(true));
    at('pointermove', b.x + 40, b.y + 8);
    at('pointerup', b.x + 40, b.y + 8);
    expect([moves.length, names()]).toEqual([0, before]);
    expect([a.closest('li')!.hasAttribute('data-lifted'), a.closest('li')!.style.transform]).toEqual([false, '']);   // back in its column
  });

  test('clicking another card\'s handle while one is moved by keyboard drops it where it stands', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    handle('Alpha').element().focus();
    await userEvent.keyboard(' {ArrowRight}');
    await userEvent.click(handle('Bravo'));
    await expect.poll(names).toEqual(['To do: bc', 'Doing: ad', 'Done: ']);
    expect(moves.map((m) => m.to)).toEqual([{ column: 'doing', index: 0 }]);
    await userEvent.keyboard('{Escape}');
  });

  // WebKit (27 December): the click on the other handle came after the blur had dropped the card and before that drop
  // was drawn, so it dropped it again, and onMove heard the same move twice.
  test('a click that lands after focus left a card moved by keyboard, before the drop is drawn, doesn\'t drop it again', async () => {
    const moves: KanbanMove<T>[] = [];
    await render(<Board moves={moves} />);
    handle('Alpha').element().focus();
    await userEvent.keyboard(' {ArrowRight}');
    const bravo = handle('Bravo').element() as HTMLElement;
    bravo.focus();   // the blur drops it a frame later; this frame's next callback clicks before React draws that
    await new Promise<void>((r) => requestAnimationFrame(() => { bravo.click(); r(); }));
    await expect.poll(names).toEqual(['To do: bc', 'Doing: ad', 'Done: ']);
    expect(moves.map((m) => m.to)).toEqual([{ column: 'doing', index: 0 }]);
    await userEvent.keyboard('{Escape}');
  });
});

describe('Kanban: the docs site review', () => {
  test('no cards on a board wider than its frame: the board is the Tab stop, so a keyboard can scroll it (axe scrollable-region-focusable)', async () => {
    const { default: axe } = await import('axe-core');
    const empty = START().map((c) => ({ ...c, items: [] }));
    const screen = await render(<div style={{ width: '320px' }}><Kanban id="ek" aria-label="Sprint" columns={empty} getKey={(x: T) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} /></div>);
    const board = document.getElementById('ek')!;
    expect(board.scrollWidth).toBeGreaterThan(board.clientWidth);
    const r = await axe.run(screen.container, { runOnly: ['scrollable-region-focusable'] });
    expect([r.violations.map((v) => v.id), board.tabIndex]).toEqual([[], 0]);
    await screen.rerender(<div style={{ width: '320px' }}><Kanban id="ek" aria-label="Sprint" columns={START()} getKey={(x: T) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={() => {}} /></div>);
    expect(board.getAttribute('tabindex')).toBeNull();   // with cards, their handles are the stops
  });
});

describe('Kanban: the columns change while a card is held (bug hunt r3)', () => {
  test('a column taken away before the one a card is held over (another user): the card stays over that column and drops there', async () => {
    const moves: KanbanMove<T>[] = [];
    const board = (cols: KanbanColumn<T>[]) => <Kanban aria-label="Sprint" columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={(_, m) => moves.push(m)} />;
    const { rerender } = await render(board([...START(), { id: 'archive', title: 'Archive', items: [] }]));
    await userEvent.click(handle('Delta'));
    await userEvent.keyboard('{ArrowRight}');
    await said('Delta, Done, position 1 of 1.');
    await rerender(board([START()[1]!, START()[2]!, { id: 'archive', title: 'Archive', items: [] }]));
    expect(names()).toEqual(['Doing: ', 'Done: d', 'Archive: ']);
    await userEvent.keyboard(' ');
    expect(moves.map((m) => m.to.column)).toEqual(['done']);
  });
  test('the column a card is held over taken away: the card goes back to its own place, and dropping it moves nothing', async () => {
    const moves: KanbanMove<T>[] = [];
    const board = (cols: KanbanColumn<T>[]) => <Kanban aria-label="Sprint" columns={cols} getKey={(x) => x.id} getLabel={(x) => x.t} renderCard={(x) => x.t} onMove={(_, m) => moves.push(m)} />;
    const { rerender } = await render(board(START()));
    await userEvent.click(handle('Delta'));
    await userEvent.keyboard('{ArrowRight}');
    await said('Delta, Done, position 1 of 1.');
    await rerender(board([START()[0]!, START()[1]!, { id: 'archive', title: 'Archive', items: [] }]));
    expect(names()).toEqual(['To do: abc', 'Doing: d', 'Archive: ']);
    await userEvent.keyboard(' ');
    expect(moves).toEqual([]);
  });
});

describe('Kanban: cards glide', () => {
  const li = (key: string) => document.querySelector<HTMLElement>(`li[data-key="${key}"]`)!;
  const place = (key: string) => { const b = li(key).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; };
  // Where a card shows as its move starts: the transition is set back to its start to be measured. WebKit says it has
  // started a frame or two on, with the card already that far along.
  const starts = (prop: 'translate' | 'transform') => {
    const seen: Record<string, number[]> = {};
    const run = (e: TransitionEvent) => {
      const el = e.target as HTMLElement, key = el.dataset.key;
      if (!key || e.propertyName !== prop || seen[key]) return;
      const t = el.getAnimations().find((a): a is CSSTransition => a instanceof CSSTransition && a.transitionProperty === prop), now = t?.currentTime;
      if (t) t.currentTime = 0;
      seen[key] = place(key);
      if (t) t.currentTime = now ?? null;
    };
    document.addEventListener('transitionrun', run, true);
    return { seen, stop: () => document.removeEventListener('transitionrun', run, true) };
  };
  const near = (a: number[] | undefined, b: number[]) => !!a && Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!) < 12;
  const point = (type: string, x: number, y: number) => new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 9, pointerType: 'mouse', clientX: x, clientY: y });

  test('within a column, from the keyboard: the card and the one it passes start where they were', async () => {
    await withMotion(async () => {
      await render(<Board />);
      const a = place('a'), b = place('b');
      const { seen, stop } = starts('translate');
      handle('Alpha').element().focus();
      await userEvent.keyboard(' {ArrowDown}');
      await expect.poll(() => Object.keys(seen).sort()).toEqual(['a', 'b']);
      stop();
      expect([near(seen.a, a), near(seen.b, b)]).toEqual([true, true]);
      await settled();
      expect([place('a'), place('b')]).toEqual([b, a].map((p) => [p[0], p[1]]));
      expect(names()[0]).toBe('To do: bac');
    });
  });

  test('to another column it flies above the board from where it was, and the cards there make room; then it is back in its column', async () => {
    await withMotion(async () => {
      await render(<Board />);
      const a = place('a'), d = place('d');
      const flies = starts('transform');
      handle('Alpha').element().focus();
      await userEvent.keyboard(' {ArrowRight}');
      await expect.poll(() => flies.seen.a).toBeTruthy();
      flies.stop();
      expect(near(flies.seen.a, a)).toBe(true);
      await expect.poll(() => li('a').hasAttribute('data-lifted')).toBe(false);
      await settled();
      expect([place('a'), li('a').style.transform, document.activeElement === handle('Alpha').element(), names()[1]]).toEqual([d, '', true, 'Doing: ad']);
      expect(columns()[1]!.querySelectorAll('li:not([data-key])')).toHaveLength(0);
    });
  });

  test('let go of by the pointer, it flies from there into its slot; "Move to…" flies too', async () => {
    await withMotion(async () => {
      const moves: KanbanMove<T>[] = [];
      await render(<Board moves={moves} />);
      const h = handle('Alpha').element().getBoundingClientRect(), a = place('a'), done = columns()[2]!.getBoundingClientRect();
      handle('Alpha').element().dispatchEvent(point('pointerdown', h.x + 4, h.y + 4));
      window.dispatchEvent(point('pointermove', h.x + 20, h.y + 4));
      const x = done.left + 60, y = done.top + 140;
      window.dispatchEvent(point('pointermove', x, y));
      await expect.poll(() => names()[2]).toBe('Done: a');
      const drop = starts('transform');
      window.dispatchEvent(point('pointerup', x, y));
      await expect.poll(() => drop.seen.a).toBeTruthy();
      drop.stop();
      const from = [Math.round(a[0]! + x - h.x - 4), Math.round(a[1]! + y - h.y - 4)];
      expect([drop.seen.a, near(drop.seen.a, from)]).toEqual([drop.seen.a, true]);
      await expect.poll(() => li('a').hasAttribute('data-lifted')).toBe(false);
      expect(moves).toHaveLength(1);

      await settled();
      await userEvent.click(li('b').querySelector('[aria-haspopup="menu"]')!);
      await settled();
      const was = place('b'), menu = starts('transform');   // as the board stands now: the click scrolled it
      (page.getByRole('menuitem', { name: 'Done' }).element() as HTMLElement).click();
      await expect.poll(() => menu.seen.b).toBeTruthy();
      menu.stop();
      expect(near(menu.seen.b, was)).toBe(true);
      await expect.poll(() => [names()[2], li('b').hasAttribute('data-lifted')]).toEqual(['Done: ab', false]);
    });
  });

  test('let go of over its slot, it lands and no other card moves: none jumps up as it is let go of, or down as it lands', async () => {
    await withMotion(async () => {
      await render(<Board />);
      const h = handle('Alpha').element().getBoundingClientRect(), b = li('b').getBoundingClientRect();
      const x = h.x + 14, y = b.bottom - 2;
      handle('Alpha').element().dispatchEvent(point('pointerdown', h.x + 4, h.y + 4));
      window.dispatchEvent(point('pointermove', x, h.y + 4));
      window.dispatchEvent(point('pointermove', x, y));
      await expect.poll(() => names()[0]).toBe('To do: bac');
      await settled();
      const others = () => ['b', 'c'].map((k) => place(k)[1]), stood = others();
      const glides = starts('translate');
      window.dispatchEvent(point('pointerup', x, y));
      await expect.poll(() => li('a').hasAttribute('data-flying')).toBe(true);
      expect(others()).toEqual(stood);
      await expect.poll(() => li('a').hasAttribute('data-lifted')).toBe(false);
      expect(others()).toEqual(stood);
      await settled();
      glides.stop();
      expect([glides.seen, others()]).toEqual([{}, stood]);

      // Sent to another column from the keyboard, only the cards it makes room for move, once each.
      const again: string[] = [], run = (e: TransitionEvent) => { if (e.propertyName === 'translate') again.push((e.target as HTMLElement).dataset.key!); };
      document.addEventListener('transitionrun', run, true);
      handle('Alpha').element().focus();
      await userEvent.keyboard(' {ArrowRight}');
      await expect.poll(() => [names()[1]!.includes('a'), li('a').hasAttribute('data-lifted')]).toEqual([true, false]);
      await settled();
      document.removeEventListener('transitionrun', run, true);
      expect(again.length).toBe(new Set(again).size);
    });
  });

  test('sent on before it lands, it goes on from where it shows; Escape flies it back; with reduced motion nothing flies', async () => {
    await withMotion(async () => {
      await render(<Board />);
      const a = place('a');
      handle('Alpha').element().focus();
      await userEvent.keyboard(' {ArrowRight}{ArrowDown}{ArrowRight}');
      await expect.poll(() => [names()[2], li('a').hasAttribute('data-lifted')]).toEqual(['Done: a', false]);
      const back = starts('transform');
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => back.seen.a).toBeTruthy();
      back.stop();
      await expect.poll(() => li('a').hasAttribute('data-lifted')).toBe(false);
      expect([place('a'), names()[0]]).toEqual([a, 'To do: abc']);
      document.documentElement.dataset.motion = 'reduce';
      try {
        await userEvent.keyboard(' {ArrowRight}');
        await expect.poll(() => names()[1]).toBe('Doing: ad');
        expect([li('a').hasAttribute('data-lifted'), li('a').getAnimations()]).toEqual([false, []]);
      } finally { delete document.documentElement.dataset.motion; }
    });
  });
});
