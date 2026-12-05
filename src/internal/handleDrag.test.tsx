// The drag handles' pointer half (SortableList, Kanban): a press that starts while another is still held, and the
// scroll near an edge of a box with no room.
import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { edgeScroll, useHandleDrag } from './handleDrag';

describe('useHandleDrag (Audit 5 CMP-04)', () => {
  test('a second press while one is held ends the first and follows the second, leaving no listener behind', async () => {
    let api: ReturnType<typeof useHandleDrag> | null = null;
    const placed: number[] = [];
    function Probe() { api = useHandleDrag(); return <div id="hd-row" style={{ height: 40 }} />; }
    await render(<Probe />);
    const row = document.getElementById('hd-row')!;
    const h = { axis: 'y' as const, place: (p: { id: number }) => { placed.push(p.id); }, scroll: () => false, end: () => {} };
    const press = (id: number) => ({ pointerId: id, clientX: 10, clientY: 10 }) as unknown as React.PointerEvent<HTMLElement>;
    api!.begin('a', press(1), row, h);
    api!.begin('b', press(2), row, h);
    expect(api!.pointerRef.current?.id).toBe(2);
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, clientX: 10, clientY: 40 }));
    expect(placed).toEqual([2]);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2, clientX: 10, clientY: 40 }));
    expect(api!.pointerRef.current).toBeNull();
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, clientX: 10, clientY: 80 }));
    expect(placed).toEqual([2]);
  });

  test('a box with no room to scroll in (its edges meet or cross) is not scrolled', () => {
    const box = document.createElement('div');
    box.style.cssText = 'height: 100px; overflow: auto';
    box.innerHTML = '<div style="height: 400px"></div>';
    document.body.append(box);
    try {
      box.scrollTop = 50;
      expect(edgeScroll(box, false, 50, 100, 100)).toBe(false);
      expect(edgeScroll(box, false, 50, 100, 90)).toBe(false);
      expect(box.scrollTop).toBe(50);
    } finally { box.remove(); }
  });
});
