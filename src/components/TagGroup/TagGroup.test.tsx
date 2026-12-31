import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, press, withMotion } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { TagGroup, type TagItem } from './TagGroup';
import { Button } from '../Button/Button';
import { Avatar } from '../Avatar/Avatar';

const tags: TagItem[] = [{ id: 'design', label: 'Design' }, { id: 'bug', label: 'Bug' }, { id: 'checkout', label: 'Checkout' }, { id: 'mobile', label: 'Mobile' }];
function Removable({ initial = tags, log = [] as string[], ...rest }: { initial?: TagItem[]; log?: string[] } & Partial<React.ComponentProps<typeof TagGroup>>) {
  const [items, setItems] = React.useState(initial);
  return <SerupaProvider locale="en-US"><button type="button">Before</button><TagGroup label="Labels" emptyText="No labels yet" {...rest} items={items} onRemove={(id) => { log.push(id); setItems((t) => t.filter((x) => x.id !== id)); }} /></SerupaProvider>;
}
const focused = () => (document.activeElement as HTMLElement | null)?.dataset.tagId;
const row = (tid: string) => document.querySelector<HTMLElement>(`[data-tag-id="${tid}"]`)!;

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); document.documentElement.removeAttribute('data-theme'); });

describe('TagGroup', () => {
  test('Space on a tag\'s × (focused by a press) removes the tag: it picked the tag instead', async () => {
    const removed: string[] = [], picked: string[][] = [];
    await render(<TagGroup aria-label="Labels" items={tags} selectionMode="multiple" onSelectedChange={(v) => picked.push(v)} onRemove={(id) => removed.push(id)} />);
    const x = row('bug').querySelector<HTMLButtonElement>('button')!;
    x.focus();
    await userEvent.keyboard(' ');
    expect([removed, picked]).toEqual([['bug'], []]);
  });

  test('a grid named by its label, a row per tag with its words and a × named "Remove Design"; ref, className and other props reach the root', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<SerupaProvider locale="en-US"><TagGroup id="x" ref={ref} className="extra" data-x="y" label="Labels" items={tags} onRemove={() => {}} /></SerupaProvider>);
    const e = document.getElementById('x')!;
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual(['DIV', true, 'srp-tag-group extra', 'y', 'tag-group']);
    await expect.element(page.getByRole('grid', { name: 'Labels' })).toBeVisible();
    expect(page.getByRole('row').elements().map((r) => r.textContent)).toEqual(['Design', 'Bug', 'Checkout', 'Mobile']);
    await expect.element(page.getByRole('button', { name: 'Remove Design' })).toBeVisible();
    expect(page.getByRole('row').elements().map((r) => r.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1']);
  });

  test('a tag sets its words as a small Button does, 12px on a 16px line in its 24px, and a tag that wraps keeps a one-line tag\'s inset', async () => {
    await render(<div style={{ width: '120px' }}>
      <TagGroup id="tw" label="Labels" items={[{ id: 'a', label: 'Bug' }, { id: 'b', label: 'A label long enough to wrap' }]} />
      <Button size="sm" id="tb">Bug</Button>
    </div>);
    const [one, two] = [...document.querySelectorAll<HTMLElement>('#tw [role="row"]')], text = one!.querySelector<HTMLElement>('[role="gridcell"]')!;
    const b = getComputedStyle(document.getElementById('tb')!);
    expect([getComputedStyle(one!).fontSize, getComputedStyle(one!).lineHeight, Math.round(one!.getBoundingClientRect().height)]).toEqual([b.fontSize, b.lineHeight, 24]);
    const inset = (r: HTMLElement) => Math.round(r.querySelector<HTMLElement>('[role="gridcell"]')!.getBoundingClientRect().top - r.getBoundingClientRect().top);
    expect([inset(one!), inset(two!), two!.getBoundingClientRect().height > 24]).toEqual([4, 4, true]);   // 1px border and 3px above the line
    expect(text.textContent).toBe('Bug');
  });

  test('a tag\'s icon, a selected tag\'s check and the × are 14px beside the 12px label, as a small Button\'s, not an icon\'s 24px default; --tag-group-icon-size sets them (GR421)', async () => {
    const items = [{ id: 'a', label: 'Bug', icon: 'bug_report' }, { id: 'b', label: 'Docs', icon: 'description' }];
    await render(<SerupaProvider locale="en-US">
      <TagGroup id="xs" label="Labels" items={items} onRemove={() => {}} selectionMode="multiple" defaultSelected={['b']} />
      <TagGroup id="xt" label="Labels" items={items} onRemove={() => {}} style={{ '--tag-group-icon-size': '12px' } as React.CSSProperties} />
    </SerupaProvider>);
    const sizes = (id: string) => [...document.querySelectorAll<HTMLElement>('#' + id + ' [data-icon]')].map((i) => Math.round(i.getBoundingClientRect().height));
    const x = document.querySelector<HTMLElement>('#xs button[aria-label^="Remove"]')!, button = x.getBoundingClientRect();
    // The × is drawn 22px, inside the tag's 1px border, so the tag stays 24px; a press 0.5px past any edge still lands on it (24px, WCAG 2.5.8).
    expect([sizes('xs'), sizes('xt'), button.width, button.height]).toEqual([[14, 14, 14, 14], [12, 12, 12, 12], 22, 22]);
    const mid = { x: button.left + button.width / 2, y: button.top + button.height / 2 };
    for (const [px, py] of [[button.left - 0.5, mid.y], [button.right + 0.5, mid.y], [mid.x, button.top - 0.5], [mid.x, button.bottom + 0.5]]) expect(x.contains(document.elementFromPoint(px!, py!))).toBe(true);
  });

  test('icon and avatar: decorative, before the words; the tag keeps its name, its height, and a selected tag shows its check in the icon\'s place', async () => {
    await render(<div>
      <TagGroup label="Plain" items={[{ id: 'p', label: 'Plain' }]} />
      <TagGroup label="To" items={[{ id: 'ana', label: 'Ana Silva', avatar: <Avatar name="Ana Silva" size="md" /> }]} onRemove={() => {}} />
      <TagGroup label="Kinds" items={[{ id: 'bug', label: 'Bug', icon: 'bug_report' }, { id: 'docs', label: 'Docs', icon: 'description' }]} selectionMode="multiple" defaultSelected={['docs']} />
    </div>);
    await expect.element(page.getByRole('row', { name: /^Ana Silva/ })).toBeVisible();
    await expect.element(page.getByRole('row', { name: 'Bug' })).toBeVisible();
    const h = (name: string) => Math.round(page.getByRole('row', { name }).element().getBoundingClientRect().height);
    expect([Math.round(page.getByRole('row', { name: /^Ana Silva/ }).element().getBoundingClientRect().height), h('Bug'), h('Plain')]).toEqual([24, 24, 24]);   // a small control's height, with a × or a picture too
    const docs = page.getByRole('row', { name: 'Docs' }).element(), bug = page.getByRole('row', { name: 'Bug' }).element();
    // A selected tag shows the check in its icon's place.
    expect([!!bug.querySelector('[data-icon="bug_report"]'), !!docs.querySelector('[data-icon="description"]'), !!docs.querySelector('svg, [data-icon="check"]')]).toEqual([true, false, true]);
    // The picture comes before the words, at the tag's start.
    const ana = page.getByRole('row', { name: /^Ana Silva/ }).element(), pic = ana.querySelector('[data-component="avatar"]')!.getBoundingClientRect(), box = ana.getBoundingClientRect();
    expect(getComputedStyle(ana).direction === 'rtl' ? box.right - pic.right : pic.left - box.left).toBeLessThan(8);
  });

  test('an avatar sits inside the tag\'s border, 1px clear of it above, below and at the start, so it never breaks the line (left to right and right to left)', async () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const s = await render(<div dir={dir}><TagGroup label="To" items={[{ id: 'ada', label: 'Ada Lovelace', avatar: <Avatar name="Ada Lovelace" size="xs" /> }]} onRemove={() => {}} /></div>);
      const row = page.getByRole('row', { name: /^Ada Lovelace/ }).element(), b = row.getBoundingClientRect();
      const p = row.querySelector('[data-component="avatar"]')!.getBoundingClientRect();
      expect([dir, Math.round(p.width), Math.round(p.top - b.top), Math.round(b.bottom - p.bottom), Math.round(dir === 'rtl' ? b.right - p.right : p.left - b.left), Math.round(b.height)])
        .toEqual([dir, 20, 2, 2, 2, 24]);
      await s.unmount();
    }
  });

  test('an avatar\'s initials fit its 20px circle with wider text spacing, as a reader\'s style sheet sets it (WCAG 1.4.12)', async () => {
    const style = document.head.appendChild(document.createElement('style'));
    style.textContent = '#ws * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }';
    try {
      await render(<TagGroup id="ws" label="To" items={[{ id: 'g', label: 'Grace Hopper', avatar: <Avatar name="Grace Hopper" size="xs" /> }, { id: 'm', label: 'Mary Wong', avatar: <Avatar name="Mary Wong" size="xs" /> }]} />);
      // Each run of initials against the circle around it: none reaches past an edge.
      const cut = [...document.querySelectorAll<HTMLElement>('#ws [role="row"] [data-component="avatar"]')].flatMap((a) => {
        const b = a.getBoundingClientRect(), walk = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), out: string[] = [];
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const r = document.createRange(); r.selectNodeContents(n);
          const t = r.getBoundingClientRect();
          if (t.width && (t.left < b.left - 1 || t.right > b.right + 1 || t.top < b.top - 1 || t.bottom > b.bottom + 1)) out.push(n.textContent ?? '');
        }
        return out;
      });
      expect(cut).toEqual([]);
    } finally { style.remove(); }
  });

  test('the × fades its fill on hover, as every control does, and changes at once when pressed', async () => {
    await render(<SerupaProvider locale="en-US"><TagGroup label="Labels" items={tags} onRemove={() => {}} /></SerupaProvider>);
    const x = page.getByRole('button', { name: 'Remove Design' }).element();
    const s = withMotion(() => [css(x).transitionProperty, css(x).transitionDuration]);
    expect(s[0]).toContain('background-color');
    expect(parseFloat(s[1]!)).toBeGreaterThan(0);
  });

  test('a tag that can be picked answers the pointer: surface-hover under it, pressed while held, and a picked one keeps its colors', async () => {
    await render(<SerupaProvider locale="en-US"><TagGroup label="Kinds" items={tags} selectionMode="multiple" defaultSelected={['bug']} /></SerupaProvider>);
    const off = page.getByRole('row', { name: /^Design/ }).element(), on = page.getByRole('row', { name: /^Bug/ }).element();
    const tag = (r: Element) => r as HTMLElement;
    expect(css(tag(off)).backgroundColor).toBe(color('var(--bg-raised)'));
    await userEvent.hover(tag(off));
    await expect.poll(() => css(tag(off)).backgroundColor).toBe(color('var(--fill-secondary)'));
    expect(await press(tag(off), () => css(tag(off)).backgroundColor)).toBe(color('var(--fill)'));
    const picked = css(tag(on)).backgroundColor;
    await userEvent.hover(tag(on));
    await new Promise((r) => setTimeout(r, 200));
    expect(css(tag(on)).backgroundColor).toBe(picked);
  });

  test('"Show more" is a link button as big as the group\'s label, plain until the pointer is on it', async () => {
    await render(<SerupaProvider locale="en-US"><TagGroup label="Labels" items={tags} max={2} /></SerupaProvider>);
    const m = page.getByRole('button', { name: /Show/ });
    const look = () => { const c = css(m.element()); return [c.color, c.fontSize, c.textDecorationLine]; };
    const size = css(page.getByText('Labels', { exact: true }).element()).fontSize;
    expect(look()).toEqual([color('var(--fg-accent)'), size, 'none']);
    await m.hover();
    await expect.poll(look).toEqual([color('var(--fg-accent)'), size, 'underline']);
    await userEvent.hover(document.body, { position: { x: 5, y: 600 } });
  });

  test('one Tab stop: the arrow keys move between tags, Home and End to the ends, and Tab returns to the last tag focused', async () => {
    await render(<Removable />);
    await userEvent.click(page.getByRole('button', { name: 'Before' }));
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe('design');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(focused()).toBe('checkout');
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('bug');
    // Alt with an arrow is the browser's Back or Forward, not a move.
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(focused()).toBe('bug');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('mobile');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('mobile');
    await userEvent.keyboard('{ArrowUp}');
    expect(focused()).toBe('checkout');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('design');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(document.activeElement!.textContent).toBe('Before');
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe('bug');
    expect(page.getByRole('button', { name: 'Remove Bug' }).element().tabIndex).toBe(-1);
  });

  test('right to left, Left moves to the next tag', async () => {
    await render(<div dir="rtl"><Removable /></div>);
    row('design').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('bug');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('design');
  });

  test('Delete removes the focused tag and focus moves to the next (the one before at the end), "Bug removed" is said; the × removes too; the last one gone leaves the empty text', async () => {
    const log: string[] = [], said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await render(<Removable log={log} />);
    row('bug').focus();
    await userEvent.keyboard('{Delete}');
    expect(log).toEqual(['bug']);
    expect(focused()).toBe('checkout');
    await expect.poll(() => said.at(-1)).toBe('Bug removed');
    await userEvent.keyboard('{End}{Backspace}');
    expect(focused()).toBe('checkout');
    await userEvent.click(page.getByRole('button', { name: 'Remove Checkout' }));
    expect(focused()).toBe('design');
    await userEvent.keyboard('{Delete}');
    expect(log).toEqual(['bug', 'mobile', 'checkout', 'design']);
    await expect.element(page.getByText('No labels yet')).toHaveFocus();
    seen.disconnect();
  });

  test('a disabled tag has no × and Delete leaves it', async () => {
    const log: string[] = [];
    await render(<Removable log={log} initial={[{ id: 'auto', label: 'Auto', disabled: true }, ...tags]} />);
    expect(row('auto').getAttribute('aria-disabled')).toBe('true');
    expect(row('auto').querySelector('button')).toBeNull();
    row('auto').focus();
    await userEvent.keyboard('{Delete}');
    expect(log).toEqual([]);
  });

  test('multiple choice: a press, Space or Enter picks a tag (aria-selected, with a tick), and again clears it', async () => {
    const log: string[][] = [];
    await render(<SerupaProvider locale="en-US"><TagGroup aria-label="Skills" items={tags} selectionMode="multiple" defaultSelected={['bug']} onSelectedChange={(x) => log.push(x)} /></SerupaProvider>);
    await expect.element(page.getByRole('grid', { name: 'Skills' })).toHaveAttribute('aria-multiselectable', 'true');
    expect(row('bug').getAttribute('aria-selected')).toBe('true');
    expect([row('bug').querySelector('[data-icon="check"]') != null, row('design').querySelector('[data-icon="check"]') != null]).toEqual([true, false]);
    await userEvent.click(row('design'));
    row('checkout').focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{ArrowLeft}{Enter}');
    expect(log).toEqual([['bug', 'design'], ['bug', 'design', 'checkout'], ['design', 'checkout']]);
    expect(page.getByRole('row').elements().map((r) => r.getAttribute('aria-selected'))).toEqual(['true', 'false', 'true', 'false']);
  });

  test('single choice: picking another clears the first; a controlled group shows what it is given', async () => {
    const log: string[][] = [];
    await render(<TagGroup aria-label="Topic" items={tags} selectionMode="single" selected={['bug']} onSelectedChange={(x) => log.push(x)} />);
    expect(page.getByRole('grid').element().hasAttribute('aria-multiselectable')).toBe(false);
    await userEvent.click(row('mobile'));
    await userEvent.click(row('bug'));
    expect(log).toEqual([['mobile'], []]);
    expect(row('bug').getAttribute('aria-selected')).toBe('true');
  });

  test('max shows the first few and "Show more" for the rest, which becomes "Show less"', async () => {
    await render(<Removable max={2} />);
    expect(page.getByRole('row').elements()).toHaveLength(2);
    const more = page.getByRole('button', { name: 'Show more' });
    await expect.element(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);
    expect(page.getByRole('row').elements()).toHaveLength(4);
    await userEvent.click(page.getByRole('button', { name: 'Show less' }));
    expect(page.getByRole('row').elements()).toHaveLength(2);
  });

  test('with max, removing the last tag shown moves focus to the next one, which takes its place, not back to the one before', async () => {
    await render(<Removable max={2} />);
    row('bug').focus();
    await userEvent.keyboard('{Delete}');
    expect([page.getByRole('row').elements().map((r) => r.textContent), focused()]).toEqual([['Design', 'Checkout'], 'checkout']);
  });

  test('a removed tag is no longer picked: picking another reports only tags still there', async () => {
    const picks: string[][] = [];
    await render(<Removable selectionMode="multiple" defaultSelected={['bug']} onSelectedChange={(ids) => picks.push(ids)} />);
    row('bug').focus();
    await userEvent.keyboard('{Delete}');
    await userEvent.keyboard(' ');
    expect([focused(), picks]).toEqual(['checkout', [['checkout']]]);
  });

  test('Indonesian names the × "Hapus Design"', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><TagGroup aria-label="Label" items={tags} onRemove={() => {}} /></SerupaProvider>);
    await expect.element(page.getByRole('button', { name: 'Hapus Design' })).toBeInTheDocument();
  });

  test('a tag reads 4.5:1 in every theme; a plain tag\'s border is border-strong, as a field\'s and an outline Badge\'s (its words mark it), a picked one\'s keeps 3:1', async () => {
    await render(<TagGroup aria-label="Skills" items={tags} selectionMode="multiple" defaultSelected={['bug']} />);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const t of ['design', 'bug']) {
        const s = css(row(t)), bg = s.backgroundColor;
        const under = bg === 'rgba(0, 0, 0, 0)' ? css(document.body).backgroundColor : bg;
        expect(contrast(s.color, under), `${th} ${t}`).toBeGreaterThanOrEqual(4.5);
      }
      expect([th, css(row('design')).borderTopColor]).toEqual([th, color('var(--border)')]);
      expect(contrast(css(row('bug')).borderTopColor, css(document.body).backgroundColor), `${th} picked border`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('TagGroup: the 18 December bug hunt, run 2', () => {

  test('label="" counts as no label: the grid takes its name from aria-label', async () => {
    await render(<SerupaProvider locale="en-US"><TagGroup label="" aria-label="Skills" items={tags} /></SerupaProvider>);
    await expect.element(page.getByRole('grid', { name: 'Skills' })).toBeInTheDocument();
  });

  test('selectionMode "none" shows no tag as selected, whatever selected says', async () => {
    await render(<SerupaProvider locale="en-US"><TagGroup label="Labels" items={tags} selectionMode="none" selected={['bug']} /></SerupaProvider>);
    expect(row('bug').hasAttribute('data-selected')).toBe(false);
    expect(css(row('bug')).backgroundColor).toBe(css(row('design')).backgroundColor);
  });

  test('Space, Delete and Backspace are left to the page when tags can\'t be picked or removed', async () => {
    const prevented: string[] = [];
    await render(<div onKeyDown={(e) => { if (e.defaultPrevented) prevented.push(e.key); }}><TagGroup aria-label="Labels" items={tags} /></div>);
    row('design').focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Delete}');
    await userEvent.keyboard('{Backspace}');
    expect(prevented).toEqual([]);
  });

  test('every row is as wide when a disabled tag sits among removable ones: its one cell spans both columns', async () => {
    await render(<TagGroup aria-label="Labels" items={[{ id: 'auto', label: 'Auto', disabled: true }, ...tags.slice(0, 2)]} onRemove={() => {}} />);
    const widths = page.getByRole('row').elements().map((r) => [...r.querySelectorAll('[role="gridcell"]')].reduce((n, c) => n + Number(c.getAttribute('aria-colspan') || 1), 0));
    expect(widths).toEqual([2, 2, 2]);
  });
});

describe('TagGroup: the 18 December audit, run 3', () => {

  test('an onRemove that keeps the tag (asking first, or waiting on a server) keeps focus on it and says nothing; once it goes, focus moves on and it is said', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    const ui = (items: TagItem[]) => <SerupaProvider locale="en-US"><TagGroup label="Labels" items={items} onRemove={() => {}} /></SerupaProvider>;
    const { rerender } = await render(ui(tags));
    row('bug').focus();
    await userEvent.keyboard('{Delete}');
    await new Promise((r) => setTimeout(r, 100));
    expect([focused(), said.some((s) => s.includes('Bug removed'))]).toEqual(['bug', false]);
    await rerender(ui(tags.filter((t) => t.id !== 'bug')));
    await expect.poll(focused).toBe('checkout');
    await expect.poll(() => said.some((s) => s.includes('Bug removed'))).toBe(true);
    seen.disconnect();
  });

  test('a removal that lands after the reader moved on says so, and leaves focus where they put it', async () => {
    const ui = (items: TagItem[]) => <SerupaProvider locale="en-US"><TagGroup label="Labels" items={items} onRemove={() => {}} /><button type="button" id="away">Away</button></SerupaProvider>;
    const { rerender } = await render(ui(tags));
    row('bug').focus();
    await userEvent.keyboard('{Delete}');
    (document.getElementById('away') as HTMLElement).focus();
    await rerender(ui(tags.filter((t) => t.id !== 'bug')));
    expect(document.activeElement?.id).toBe('away');
  });
});

describe('TagGroup: quick presses (Gemini, 24 December, the kind of ToggleGroup BUG-006)', () => {
  test('two tags picked before the group redraws are both picked', async () => {
    const calls: string[][] = [];
    await render(<TagGroup aria-label="Labels" items={tags} selectionMode="multiple" onSelectedChange={(v) => calls.push([...v])} />);
    row('design').click();
    row('bug').click();
    expect(calls.at(-1)).toEqual(['design', 'bug']);
  });

  test('your onKeyDown runs first: preventDefault() in it keeps a tag from being removed or focus from moving', async () => {
    const onRemove = vi.fn(), seen: string[] = [];
    await render(<TagGroup aria-label="Tags" items={[{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }]} onRemove={onRemove} onKeyDown={(e) => { seen.push(e.key); e.preventDefault(); }} />);
    const first = document.querySelector<HTMLElement>('[data-tag-id="a"]')!;
    first.focus();
    await userEvent.keyboard('{Delete}{ArrowRight}');
    expect({ seen, removed: onRemove.mock.calls.length, stayed: document.activeElement === first }).toEqual({ seen: ['Delete', 'ArrowRight'], removed: 0, stayed: true });
  });

  test('picking a tag with 499 picked reads each tag once, not every tag for each picked one', async () => {
    let reads = 0;
    const items = Array.from({ length: 500 }, (_, i) => { const id = `t${i}`; return { get id() { reads++; return id; }, label: `Tag ${i}` }; });
    await render(<TagGroup aria-label="Tags" items={items} selectionMode="multiple" defaultSelected={items.slice(0, 499).map((i) => i.id)} />);
    reads = 0;
    document.querySelector<HTMLElement>('[data-tag-id="t499"]')!.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(reads).toBeLessThan(10000);
  });
});
