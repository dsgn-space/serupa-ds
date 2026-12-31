import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, contrast, css, forcedColors, press, settle, THEMES, withMotion, withMoreContrast, flexAlign, fillOf, layered, tabTo } from '../../../tools/test/vitest/helpers';
import { idLabels } from '../../internal/labels';
import { Text } from '../Text/Text';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { Card } from '../Card/Card';
import { Avatar } from '../Avatar/Avatar';
import { SerupaProvider } from '../../internal/provider';
import { Table, TableActionBar, TableBody, TableCell, TableColumnsMenu, TableDetailRow, TableExpandCell, TableFoot, TableHead, TableHeaderCell, TableLoadingRows, TableMessageRow, TableRow, TableSelectCell, TableVirtualBody, type SortDirection, type TableColumnOption } from './Table';

const ROWS: Array<[string, string, number]> = [['Ada', 'Admin', 1200], ['Grace', 'Editor', 30], ['Linus', 'Viewer', 450]];
const el = (id: string) => document.getElementById(id) as HTMLElement;
const q = (sel: string) => document.querySelector(sel) as HTMLElement;
const header = () => layered(color('var(--fill-tertiary)'), color('var(--bg-raised)'));
const bg = (v: string) => { const d = document.createElement('div'); d.style.background = v; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; };
const away = () => userEvent.hover(document.body, { position: { x: 880, y: 5 } });
const NONE = 'rgba(0, 0, 0, 0)';

function Sortable() {
  const [s, set] = React.useState<SortDirection>('none');
  const sorted = ROWS.slice().sort((a, b) => (s === 'none' ? 0 : (s === 'ascending' ? 1 : -1) * (a[2] - b[2])));
  return <Table id="tsort" caption="Usage" hideCaption>
    <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell id="hsort" align="end" sort={s} onSort={() => set(s === 'ascending' ? 'descending' : 'ascending')}>Calls</TableHeaderCell></TableRow></TableHead>
    <TableBody>{sorted.map((r) => <TableRow key={r[0]}><TableCell>{r[0]}</TableCell><TableCell align="end">{r[2]}</TableCell></TableRow>)}</TableBody>
  </Table>;
}
const body = (sel?: boolean) => <TableBody>{ROWS.map((r, i) => <TableRow key={r[0]} selected={sel ? i === 1 : undefined} data-i={i}><TableCell>{r[0]}</TableCell><TableCell><Text as="span" tone="muted">{r[1]}</Text></TableCell><TableCell align="end">{r[2]}</TableCell></TableRow>)}</TableBody>;
const head = () => <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell><TableHeaderCell align="end">Calls</TableHeaderCell></TableRow></TableHead>;

function App(props: { tref?: React.Ref<HTMLTableElement> }) {
  return <div style={{ width: '600px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <Table id="tdef" ref={props.tref} className="extra" caption="Team members" containerProps={{ 'data-frame': 'f' } as React.HTMLAttributes<HTMLDivElement>}>
      {head()}{body(true)}
      <TableFoot><TableRow><TableCell colSpan={2}>Total</TableCell><TableCell align="end">1680</TableCell></TableRow></TableFoot>
    </Table>
    <Table id="tsm" size="sm" striped>{head()}{body()}</Table>
    <Sortable />
    <div style={{ width: '200px' }}><Table id="twide" caption="Wide" style={{ minWidth: '500px' }}>{head()}{body()}</Table></div>
    <Table id="tsticky" stickyHeader containerProps={{ style: { maxHeight: '120px' }, 'aria-label': 'Sticky' }}>
      {head()}<TableBody>{[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <TableRow key={i}><TableCell>{'Row ' + i}</TableCell><TableCell>x</TableCell><TableCell>{i}</TableCell></TableRow>)}</TableBody>
    </Table>
    {/* @ts-expect-error: an unknown size and align, as plain JavaScript could pass */}
    <Table id="tbad" size="xl"><TableBody><TableRow><TableCell align="middle">x</TableCell></TableRow></TableBody></Table>
    <Table id="ttok" style={{}} containerProps={{ style: { '--table-header-bg': 'rgb(1, 2, 3)', '--table-padding-x': '20px' } as React.CSSProperties }}>{head()}{body()}</Table>
  </div>;
}
const setup = async (tref?: React.Ref<HTMLTableElement>) => {
  await render(<App tref={tref} />);
  // the frame turns into a region once its ResizeObserver has measured it
  await expect.poll(() => el('twide').parentElement!.getAttribute('role')).toBe('region');
};

describe('Table', () => {
  test('a row header (scope="row") reads as its row\'s first cell: the row\'s text on the row\'s fill, shading with it on selection, not the column header\'s muted band', async () => {
    const screen = await render(<Table caption="Rows"><TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Count</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableHeaderCell scope="row">Apples</TableHeaderCell><TableCell>3</TableCell></TableRow><TableRow selected><TableHeaderCell scope="row">Pears</TableHeaderCell><TableCell>4</TableCell></TableRow></TableBody></Table>);
    const [apples, pears] = screen.getByRole('rowheader').elements();
    const cell = screen.getByRole('cell').elements()[0]!;
    expect([css(apples!).color, css(apples!).backgroundColor]).toEqual([css(cell).color, 'rgba(0, 0, 0, 0)']);
    expect(fillOf(screen.getByRole('columnheader').elements()[0]!)).toBe(header());
    expect(css(pears!.closest('tr')).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(css(pears!).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  test('a Table filling a Card with no padding takes the card\'s frame: no second border inside the card\'s, and corners that follow the card\'s curve', async () => {
    await render(<Card id="tcard" padding="none"><Table caption="Projects" hideCaption>{head()}{body()}</Table></Card>);
    const card = el('tcard'), frame = page.getByRole('table').element().parentElement!;
    const c = getComputedStyle(card), f = getComputedStyle(frame);
    expect([f.borderTopWidth, f.borderRightWidth, f.borderBottomWidth, f.borderLeftWidth]).toEqual(['0px', '0px', '0px', '0px']);
    const inner = `${parseFloat(c.borderTopLeftRadius) - parseFloat(c.borderTopWidth)}px`;
    expect([f.borderTopLeftRadius, f.borderTopRightRadius, f.borderBottomRightRadius, f.borderBottomLeftRadius]).toEqual([inner, inner, inner, inner]);
    // Its own frame stays everywhere else.
    await render(<Table caption="Alone" hideCaption>{head()}{body()}</Table>);
    expect(getComputedStyle(page.getByRole('table', { name: 'Alone' }).element().parentElement!).borderTopWidth).toBe('1px');
  });

  test('an end cell sets its numbers in tabular figures, digit under digit; a start cell keeps proportional ones, so a hyphen in its text isn\'t widened', async () => {
    await render(<Table aria-label="Totals"><TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell align="end">Total</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell id="tn">hotel-invoice.pdf</TableCell><TableCell id="tt" align="end">1,111</TableCell></TableRow></TableBody></Table>);
    expect([css(el('tn')).fontVariantNumeric, css(el('tt')).fontVariantNumeric]).toEqual(['normal', 'tabular-nums']);
  });

  test('a native <table> in a frame; caption, scope="col" headers; ref and className on the table, containerProps on the frame; a table that fits adds no tab stop or region', async () => {
    const ref = React.createRef<HTMLTableElement>();
    await setup(ref);
    const t = el('tdef') as HTMLTableElement, f = t.parentElement!;
    expect([t.tagName, t.className, ref.current === t, f.className, f.dataset.component, f.dataset.frame, t.caption?.textContent]).toEqual(['TABLE', 'srp-table__table extra', true, 'srp-table', 'table', 'f', 'Team members']);
    expect([...t.querySelectorAll('th')].map((x) => x.scope)).toEqual(['col', 'col', 'col']);
    expect([f.getAttribute('tabindex'), f.getAttribute('role')]).toEqual([null, null]);
  });

  test('a containerProps aria-label stays off a frame that fits (a div without a role can\'t be named), and names it once it scrolls', async () => {
    await render(<div style={{ width: '200px' }}>
      <Table id="tfit" containerProps={{ 'aria-label': 'Fits' }}><TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody></Table>
      <Table id="tover" containerProps={{ 'aria-label': 'Wide' }}><TableBody><TableRow><TableCell><div style={{ width: '600px' }}>wide</div></TableCell></TableRow></TableBody></Table>
    </div>);
    const fit = el('tfit').parentElement!, over = el('tover').parentElement!;
    await expect.poll(() => over.getAttribute('role')).toBe('region');
    expect([fit.hasAttribute('aria-label'), fit.getAttribute('role'), over.getAttribute('aria-label')]).toEqual([false, null, 'Wide']);
  });

  test('a number in a cell is written in the locale\'s digits, ungrouped as given; text and FormattedNumber-style strings stay as they are (GR44)', async () => {
    const cells = (locale?: string) => {
      const t = <Table caption="Calls"><TableBody><TableRow><TableCell id={`n-${locale}`}>{1204}</TableCell><TableCell>{'Q3 2026'}</TableCell><TableCell>{0}</TableCell></TableRow></TableBody></Table>;
      return locale ? <SerupaProvider locale={locale}>{t}</SerupaProvider> : t;
    };
    await render(<>{cells('ar-EG')}{cells('en-US')}</>);
    const text = (locale: string) => [...document.getElementById(`n-${locale}`)!.closest('tr')!.querySelectorAll('td')].map((c) => c.textContent);
    expect([text('ar-EG'), text('en-US')]).toEqual([['١٢٠٤', 'Q3 2026', '٠'], ['1204', 'Q3 2026', '0']]);
  });

  test('the frame: a 1px border, 8px corners, scrolls on overflow; the table fills it', async () => {
    await setup();
    const s = css(el('tdef').parentElement);
    expect([s.borderTopWidth, s.borderTopStyle, s.borderTopLeftRadius, s.overflowX, css(el('tdef')).width]).toEqual(['1px', 'solid', '8px', 'auto', '598px']);
  });

  test('cells: 12px padding, text-sm, a 1px line below; no double line at the bottom of the body', async () => {
    await setup();
    const c = css(q('#tdef td'));
    expect([c.paddingTop, c.paddingLeft, c.fontSize, c.borderBottomWidth]).toEqual(['12px', '12px', '14px', '1px']);
    expect(css(q('#tdef tbody tr:last-child td')).borderBottomWidth).toBe('0px');
  });

  test('header: fill-tertiary over the table, muted text, font-medium; align="end": right-aligned, tabular digits', async () => {
    await setup();
    const h = css(q('#tdef th')), e = css(q('#tdef td.srp-table__cell--end'));
    expect([fillOf(q('#tdef th')), h.color, h.fontWeight]).toEqual([header(), color('var(--fg-secondary)'), '500']);
    expect([e.textAlign, e.fontVariantNumeric]).toEqual(['end', 'tabular-nums']);
  });

  test('a row\'s background eases only while the pointer is over the body, so select all from the header repaints every row at once (GR168)', async () => {
    await withMotion(async () => {
      await render(<Table id="gr168"><TableHead><TableRow><TableHeaderCell id="gr168h">Name</TableHeaderCell></TableRow></TableHead>
        <TableBody><TableRow id="gr168a"><TableCell>Ada</TableCell></TableRow><TableRow id="gr168b"><TableCell>Bo</TableCell></TableRow></TableBody></Table>);
      const row = (id: string) => document.getElementById(id) as HTMLElement;
      await userEvent.hover(document.getElementById('gr168h')!);
      expect([css(row('gr168a')).transitionDuration, css(row('gr168b')).transitionDuration]).toEqual(['0s', '0s']);
      await userEvent.hover(row('gr168a'));
      expect(css(row('gr168a')).transitionProperty).toBe('background-color');
      expect(css(row('gr168a')).transitionDuration).not.toBe('0s');
    });
  });

  test('selected: shaded, with no bar; more contrast draws a 2px bar at its start (GR407, GR413); no aria-selected (ignored in a table: TableSelectCell says it)', async () => {
    await setup();
    const r = q('#tdef [data-i="1"]'), bar = css(r.firstElementChild);
    expect([r.hasAttribute('aria-selected'), q('#tdef [data-i="0"]').hasAttribute('aria-selected')]).toEqual([false, false]);
    await expect.poll(() => css(r).backgroundColor).toBe(bg('var(--accent-subtle)'));
    expect(bar.boxShadow).toMatch(/\) 0px 0px 0px 0px inset$/);
    await withMoreContrast(() => { expect(bar.boxShadow).toMatch(/\) 2px 0px 0px 0px inset$/); expect(bar.boxShadow).toContain(color('var(--fg)')); });
    // Under the pointer a selected row keeps its tint: hover shades only the rows that aren't selected.
    await userEvent.hover(r);
    await expect.poll(() => css(r).backgroundColor).toBe(bg('var(--accent-subtle)'));
    await away();
  });

  test('an Avatar keeps its color in a selected or striped row, resting and hovered', async () => {
    await render(<Table aria-label="People"><TableBody>
      <TableRow data-i="p"><TableCell><Avatar id="avp" name="Ada Lovelace" size="sm" /></TableCell></TableRow>
      <TableRow data-i="s" selected><TableCell><Avatar id="avs" name="Grace Hopper" size="sm" /></TableCell></TableRow>
    </TableBody></Table>);
    const fill = (i: string) => css(q(`#av${i}`).firstElementChild).backgroundColor;   // the Avatar's frame
    await expect.poll(() => css(q('[data-i="s"]')).backgroundColor).toBe(bg('var(--accent-subtle)'));
    expect([fill('p'), fill('s')]).toEqual([bg('var(--fill-secondary)'), bg('var(--fill-secondary)')]);
    await userEvent.hover(q('[data-i="s"]'));
    expect(fill('s')).toBe(bg('var(--fill-secondary)'));
    await away();
  });

  test('forced colors: a selected row, which the shading alone would lose, keeps its bar at its start in Highlight; a plain row has none', async () => {
    await setup();
    const sel = q('#tdef [data-i="1"]').firstElementChild!, plain = q('#tdef [data-i="0"]').firstElementChild!;
    const r = await forcedColors((active) => active && [css(sel).borderInlineStartStyle, css(sel).borderInlineStartWidth, css(plain).borderInlineStartStyle]);
    if (r) expect(r).toEqual(['solid', '2px', 'none']);
  });

  test('TableSelectCell: a narrow cell with a checkbox named by label (a <th scope="col"> with header); checked, indeterminate, onChange, name and ref reach it; a checked row is shaded with the bar, uncontrolled too', async () => {
    const r = React.createRef<HTMLInputElement>(), picks: string[] = [];
    function Pick() {
      const [sel, set] = React.useState<string[]>(['Grace']);
      const all = sel.length === ROWS.length;
      return <Table id="tsel" caption="Pick">
        <TableHead><TableRow><TableSelectCell inHeader label="Select all rows" checked={all} indeterminate={!all && sel.length > 0} onChange={() => set(all ? [] : ROWS.map((x) => x[0]))} /><TableHeaderCell>Name</TableHeaderCell></TableRow></TableHead>
        <TableBody>{ROWS.map((x, i) => <TableRow key={x[0]} data-i={i} selected={sel.includes(x[0])}>
          <TableSelectCell label={'Select ' + x[0]} name="who" value={x[0]} ref={i === 0 ? r : undefined} cellProps={{ 'data-c': 'c' } as React.TdHTMLAttributes<HTMLTableCellElement>} checked={sel.includes(x[0])}
            onChange={(e) => { picks.push(x[0]); set(e.target.checked ? [...sel, x[0]] : sel.filter((n) => n !== x[0])); }} />
          <TableCell>{x[0]}</TableCell></TableRow>)}</TableBody>
      </Table>;
    }
    await render(<><Pick /><Table id="tun"><TableBody><TableRow data-i="u"><TableSelectCell label="Select Ada" /><TableCell>Ada</TableCell></TableRow></TableBody></Table></>);
    const boxes = [...el('tsel').querySelectorAll<HTMLInputElement>('input[type=checkbox]')], head = q('#tsel thead .srp-table__select');
    expect([head.tagName, head.getAttribute('scope'), boxes.map((b) => b.getAttribute('aria-label')).join('|'), boxes.map((b) => b.checked).join(), boxes[0]!.indeterminate, r.current === boxes[1], boxes[1]!.name, boxes[1]!.value, (boxes[1]!.closest('td') as HTMLElement).dataset.c])
      .toEqual(['TH', 'col', 'Select all rows|Select Ada|Select Grace|Select Linus', 'false,false,true,false', true, true, 'who', 'Ada', 'c']);
    expect(Math.round(head.getBoundingClientRect().width) < 48).toBe(true);
    await userEvent.click(boxes[1]!);
    expect([picks, boxes.map((b) => b.checked).join(), q('#tsel [data-i="0"]').classList.contains('srp-table__row--selected')]).toEqual([['Ada'], 'false,true,true,false', true]);
    await userEvent.click(boxes[0]!);
    expect([boxes.map((b) => b.checked).join(), boxes[0]!.indeterminate]).toEqual(['true,true,true,true', false]);
    const u = q('#tun [data-i="u"]');
    await userEvent.click(u.querySelector('input')!);
    await expect.poll(() => css(u).backgroundColor).toBe(bg('var(--accent-subtle)'));
    await withMoreContrast(() => expect(css(u.firstElementChild).boxShadow).toMatch(/\) 2px 0px 0px 0px inset$/));
  });

  test('a body row shades on hover', async () => {
    await setup();
    const r = q('#tdef [data-i="2"]');
    expect(css(r).backgroundColor).toBe(NONE);
    await userEvent.hover(r.querySelector('td')!);
    await expect.poll(() => css(r).backgroundColor).toBe(bg('var(--fill-secondary)'));
    await away();
  });

  test('footer: a line above, font-medium', async () => {
    await setup();
    const f = css(q('#tdef tfoot td'));
    expect([f.borderTopWidth, f.fontWeight]).toEqual(['1px', '500']);
  });

  test('size sm: 8px top and bottom; striped: every other row shaded with the quiet fill-tertiary, and every row takes the hover fill; no aria-selected', async () => {
    await setup();
    const rows = [...el('tsm').querySelectorAll('tbody tr')];
    expect(css(q('#tsm td')).paddingTop).toBe('8px');
    await expect.poll(() => rows.map((x) => css(x).backgroundColor)).toEqual([NONE, bg('var(--fill-tertiary)'), NONE]);
    expect(rows[0]!.hasAttribute('aria-selected')).toBe(false);
    await userEvent.hover(rows[0]!.querySelector('td')!);
    await expect.poll(() => css(rows[0]!).backgroundColor).toBe(bg('var(--fill-secondary)'));
    await userEvent.hover(rows[1]!.querySelector('td')!);
    await expect.poll(() => css(rows[1]!).backgroundColor).toBe(bg('var(--fill-secondary)'));
    await away();
  });

  test('sortable header: a button inside the th, no aria-sort until sorted; a hidden caption still names the table; idle sort icon keeps full opacity and 3:1 contrast', async () => {
    await setup();
    const th = el('hsort'), b = th.querySelector('button')!, icon = b.querySelector<HTMLElement>('[data-icon]')!;
    expect([th.getAttribute('aria-sort'), b.type, b.textContent, icon.dataset.icon, css(icon).opacity]).toEqual([null, 'button', 'Calls', 'unfold_more', '1']);
    expect(contrast(css(icon).color, css(th).backgroundColor)).toBeGreaterThanOrEqual(3);
    expect(q('#tsort caption').getBoundingClientRect().width).toBeLessThanOrEqual(1);
  });

  test('pressing it calls onSort: aria-sort and the arrow follow the order', async () => {
    await setup();
    const state = () => [el('hsort').getAttribute('aria-sort'), [...el('tsort').querySelectorAll('tbody tr td:first-child')].map((x) => x.textContent).join(), q('#hsort .srp-icon').dataset.icon];
    q('#hsort button').focus();
    await userEvent.keyboard('{Enter}');
    expect(state()).toEqual(['ascending', 'Grace,Linus,Ada', 'arrow_upward']);
    await userEvent.keyboard(' ');
    expect(state()).toEqual(['descending', 'Ada,Linus,Grace', 'arrow_downward']);
  });

  test('a new order is read out ("Sorted by Calls, ascending."), not on the first render; Indonesian words (180)', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await setup();
    await new Promise((r) => setTimeout(r, 700));
    expect(said.filter((t) => /Sorted/.test(t))).toEqual([]);
    q('#hsort button').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => said.at(-1)).toMatch(/Sorted by Calls, ascending\.$/);
    await userEvent.keyboard(' ');
    await expect.poll(() => said.at(-1)).toMatch(/Sorted by Calls, descending\.$/);
    seen.disconnect();
    expect(idLabels.tableSorted('Jumlah', 'ascending')).toBe('Diurutkan menurut Jumlah, naik.');
  });

  test('sort without onSort warns once in development: its button would do nothing; with onSort, or without sort, it does not', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const calls = () => warn.mock.calls.filter(([m]) => String(m).includes('warning table-sort:'));
    await render(<Table caption="T"><TableHead><TableRow>
      <TableHeaderCell sort="none">Name</TableHeaderCell><TableHeaderCell sort="ascending">Role</TableHeaderCell>
      <TableHeaderCell sort="none" onSort={() => {}}>Team</TableHeaderCell><TableHeaderCell>Notes</TableHeaderCell>
    </TableRow></TableHead><TableBody><TableRow><TableCell>Ada</TableCell><TableCell>Admin</TableCell><TableCell>Core</TableCell><TableCell>-</TableCell></TableRow></TableBody></Table>);
    expect(calls()).toHaveLength(1);
    expect(String(calls()[0]![0])).toMatch(/^TableHeaderCell: sort without onSort/);
    warn.mockRestore();
  });

  test('print: the frame shows the whole table, the header repeats on each page and rows aren\'t split (201)', () => {
    const rules: CSSStyleRule[] = [];
    const walk = (list: CSSRuleList, inPrint: boolean) => { for (const r of Array.from(list)) { if (r instanceof CSSMediaRule) walk(r.cssRules, inPrint || /print/.test(r.conditionText)); else if (r instanceof CSSStyleRule) { if (inPrint) rules.push(r); } else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules, inPrint); } };
    for (const sh of Array.from(document.styleSheets)) { try { walk(sh.cssRules, false); } catch { /* another origin */ } }
    const get = (sel: string) => rules.find((r) => r.selectorText === sel)?.style;
    expect([get('.srp-table')?.overflow, get('.srp-table__head')?.display, get('.srp-table__row')?.breakInside, get('.srp-card')?.breakInside]).toEqual(['visible', 'table-header-group', 'avoid', 'avoid']);
  });

  test('the sort button fills the header, lines up with align="end", and shows a focus ring', async () => {
    await setup();
    // Firefox shows a ring after script focus only once the keyboard has moved focus, so Tab away and back.
    q('#hsort button').focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    const b = q('#hsort button'), s = css(b);
    expect(document.activeElement).toBe(b);
    expect(Math.round(b.getBoundingClientRect().width)).toBe(Math.round(b.parentElement!.getBoundingClientRect().width));
    expect([flexAlign(s.justifyContent), s.outlineStyle]).toEqual(['flex-end', 'solid']);
  });

  test('select all next to a sortable header: the checkbox keeps 24px around its center clear of the sort button (2.5.8)', async () => {
    const screen = await render(<Table caption="People"><TableHead><TableRow>
      <TableSelectCell inHeader label="Select all rows" /><TableHeaderCell sort="none" onSort={() => {}}>Name</TableHeaderCell>
    </TableRow></TableHead><TableBody><TableRow><TableSelectCell label="Select Ada" /><TableCell>Ada</TableCell></TableRow></TableBody></Table>);
    const box = screen.getByRole('checkbox', { name: 'Select all rows' }).element().getBoundingClientRect();
    const sort = screen.getByRole('button', { name: /Name/ }).element().getBoundingClientRect();
    const reach = getComputedStyle(document.querySelector('table') as Element).direction === 'rtl' ? box.left + box.width / 2 - sort.right : sort.left - (box.left + box.width / 2);
    expect(reach).toBeGreaterThanOrEqual(12);
  });

  test('a table too wide for its frame scrolls, and the frame becomes a focusable region named by the caption', async () => {
    await setup();
    const f = el('twide').parentElement!;
    expect([f.getAttribute('tabindex'), f.getAttribute('role'), f.getAttribute('aria-labelledby') === q('#twide caption').id, f.scrollWidth > f.clientWidth]).toEqual(['0', 'region', true, true]);
  });

  test('keyboard table: with focus on the scrolling frame, the arrow keys scroll the table (FH1)', async () => {
    await setup();
    const f = el('twide').parentElement!;
    f.focus();
    await userEvent.keyboard('{ArrowRight}');
    // WebKit scrolls smoothly: let the scroll end before the key back, or it starts from partway
    await expect.poll(async () => { const x = f.scrollLeft; await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); return x > 0 && f.scrollLeft === x; }).toBe(true);
    await userEvent.keyboard('{ArrowLeft}');
    await expect.poll(() => f.scrollLeft).toBe(0);
  });

  test('stickyHeader: the header stays at the top while the frame scrolls; the region takes its name from containerProps', async () => {
    await setup();
    const f = el('tsticky').parentElement!, th = f.querySelector('th')!;
    f.scrollTop = 80;
    await expect.poll(() => f.scrollTop).toBe(80);
    expect(Math.round(th.getBoundingClientRect().top - f.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    expect([css(th).position, f.getAttribute('aria-label'), f.getAttribute('tabindex')]).toEqual(['sticky', 'Sticky', '0']);
  });

  test('stickyHeader with link rows: a row scrolled under the header stays under it, so its checkbox and button don\'t paint over the header or take its clicks (GR76)', async () => {
    await render(<Table id="tlsh" stickyHeader containerProps={{ style: { maxHeight: '240px' }, 'aria-label': 'Projects' }}>
      <TableHead><TableRow><TableSelectCell inHeader label="Select all" /><TableHeaderCell>Project</TableHeaderCell><TableHeaderCell>Actions</TableHeaderCell></TableRow></TableHead>
      <TableBody>{Array.from({ length: 12 }, (_, i) => <TableRow key={i} href={'#p' + i}><TableSelectCell label={'Select Project ' + i} /><TableCell>{'Project ' + i}</TableCell><TableCell><Button size="sm" variant="ghost">{'Edit ' + i}</Button></TableCell></TableRow>)}</TableBody>
    </Table>);
    const f = el('tlsh').parentElement!;
    f.scrollTop = 85;
    await expect.poll(() => f.scrollTop).toBe(85);
    // What is on top at a checkbox's middle, named by the checkbox of the cell it's in: WebKit hits the Checkbox's
    // drawn box over the input, Chromium the input itself, and either is the header's own checkbox.
    const at = (name: string) => { const b = f.querySelector<HTMLElement>(`[aria-label="${name}"]`)!.getBoundingClientRect(); const x = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) as HTMLElement; return x.closest('th, td')?.querySelector('[aria-label]')?.getAttribute('aria-label') ?? x.textContent; };
    const edit = [...f.querySelectorAll('thead th')][2]!.getBoundingClientRect(), hit = document.elementFromPoint(edit.left + 12, edit.top + edit.height / 2) as HTMLElement;
    expect([at('Select all'), hit.closest('thead') !== null]).toEqual(['Select all', true]);
  });

  test('stickyHeader: the header lifts with a shadow once rows scroll under it, and is flat at the top (KW16); with neither scroll-state queries nor scroll timelines it stays flat', async () => {
    await setup();
    const f = el('tsticky').parentElement!, th = f.querySelector('th')!;
    // A shadow shows when one of its colors isn't fully transparent.
    const lifted = () => (css(th).boxShadow.match(/rgba?\([^)]*\)/g) || []).some((c) => { const n = c.match(/[\d.]+/g)!; return n.length < 4 || Number(n[3]) > 0; });
    const lifts = CSS.supports('container-type: scroll-state') || CSS.supports('animation-timeline: scroll()');
    await withMotion(async () => {
      f.scrollTop = 0;
      await expect.poll(lifted).toBe(false);
      f.scrollTop = 80;
      if (lifts) await expect.poll(lifted).toBe(true);
      else { await settle(100); expect(lifted()).toBe(false); }
      f.scrollTop = 0;
      await expect.poll(lifted).toBe(false);
    });
  });

  test('unknown size and align fall back to md and start', async () => {
    await setup();
    expect([el('tbad').parentElement!.className, q('#tbad td').className]).toEqual(['srp-table', 'srp-table__cell']);
  });

  test('Table tokens (--table-header-bg, --table-padding-x) override one table', async () => {
    await setup();
    const c = css(q('#ttok th'));
    expect([fillOf(q('#ttok th')), c.paddingLeft]).toEqual([layered('rgb(1, 2, 3)', c.backgroundColor), '20px']);
  });

  test('contrast: text and muted text on plain, hovered, striped and selected rows, and the header, keep 4.5:1; the select checkbox outline holds; every theme', async () => {
    await setup();
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const surf = bg('var(--bg-raised)'), muted = bg('var(--bg-sunken)'), shaded = bg('var(--fill-secondary)');
      // Muted text in a selected row (shaded like a hovered or striped one) is read from that row: it steps to text-muted-shaded.
      const text = css(q('#tdef td')).color, mt = css(q('#tdef [data-i="0"] .srp-text')).color, mts = css(q('#tdef [data-i="1"] .srp-text')).color, hd = css(q('#tdef th')).color;
      const pairs: Array<[string, string, string]> = [['text', text, surf], ['muted text', mt, surf], ['text on a shaded row', text, shaded], ['muted text on a shaded row', mts, css(q('#tdef [data-i="1"]')).backgroundColor], ['header', hd, muted]];
      for (const [name, fg, on] of pairs) { const r = contrast(fg, on); n++; if (r < 4.5) low.push(`${th} ${name}: ${r.toFixed(2)}`); }
      // A TableSelectCell's unchecked box, on a shaded row: the field border is soft by design, under 3:1 on purpose
      // (Checkbox README, Accessibility), so it's held to 1.3:1, where it still shows.
      const box = contrast('var(--border)', shaded); n++;
      if (box < 1.3) low.push(`${th} checkbox outline on a shaded row: ${box.toFixed(2)}`);
    }
    still.remove();
    expect([low, n]).toEqual([[], 36]);
  });
});

describe('Table: stickyHeader and focus', () => {
  test('walking up the rows with Shift+Tab, no focused link ends up under the sticky header (WCAG 2.4.11); the frame measures the header into --srp-table-head', async () => {
    const rows = []; for (let i = 0; i < 40; i++) rows.push(<TableRow key={i}><TableCell>Invoice {i}</TableCell><TableCell><a href={'#e' + i} id={'e' + i}>Edit</a></TableCell></TableRow>);
    await render(<Table stickyHeader caption="Invoices" containerProps={{ style: { maxHeight: '240px' } }}>
      <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Action</TableHeaderCell></TableRow></TableHead>
      <TableBody>{rows}</TableBody>
    </Table>);
    const head = document.querySelector('thead') as HTMLElement, frame = head.closest('[data-component="table"]') as HTMLElement;
    await expect.poll(() => frame.style.getPropertyValue('--srp-table-head')).toBe(head.getBoundingClientRect().height + 'px');
    el('e39').focus();
    const covered: number[] = [];
    for (let i = 38; i >= 0; i--) {
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      await new Promise((r) => requestAnimationFrame(r));   // where it is by the next frame, which is what people see
      expect(document.activeElement!.id).toBe('e' + i);
      // The header cells are what stick (the <thead> box itself scrolls away).
      if (document.activeElement!.getBoundingClientRect().top < head.querySelector('th')!.getBoundingClientRect().bottom - 1) covered.push(i);
    }
    expect(covered).toEqual([]);
  });

  test('pressed: a sortable header held down fills with pressed at once (ED1)', async () => {
    await render(<Sortable />);
    const b = el('hsort').querySelector('button') as HTMLButtonElement;
    expect(css(b).backgroundColor).not.toBe(color('var(--fill)'));
    await press(b, () => expect.poll(() => css(b).backgroundColor).toBe(color('var(--fill)')));
  });
});

function Picker(props: { log: string[] }) {
  const [picked, setPicked] = React.useState<string[]>([]);
  const all = picked.length === ROWS.length;
  return <>
    <TableActionBar id="bar" count={picked.length} onClear={() => setPicked([])}>
      <Button size="sm" variant="outline" onClick={() => { props.log.push('delete ' + picked.join(',')); setPicked([]); }}>Delete</Button>
    </TableActionBar>
    <Table caption="People">
      <TableHead><TableRow><TableSelectCell inHeader label="Select all rows" checked={all} indeterminate={!all && picked.length > 0} onChange={() => setPicked(all ? [] : ROWS.map((r) => r[0]))} /><TableHeaderCell>Name</TableHeaderCell></TableRow></TableHead>
      <TableBody>{ROWS.map((r) => <TableRow key={r[0]} selected={picked.includes(r[0])}>
        <TableSelectCell label={'Select ' + r[0]} checked={picked.includes(r[0])} onChange={() => setPicked((l) => (l.includes(r[0]) ? l.filter((x) => x !== r[0]) : [...l, r[0]]))} />
        <TableCell>{r[0]}</TableCell>
      </TableRow>)}</TableBody>
    </Table>
  </>;
}
const box = (name: string) => document.querySelector(`input[aria-label="${name}"]`) as HTMLInputElement;
const barButton = (name: string) => [...el('bar').querySelectorAll('button')].find((b) => b.textContent === name) as HTMLButtonElement;

describe('TableActionBar (62)', () => {
  test('hidden with nothing selected; "2 selected", the actions and "Clear selection" while rows are; a group named by the count', async () => {
    const log: string[] = [];
    await render(<SerupaProvider locale="en"><Picker log={log} /></SerupaProvider>);
    expect(el('bar').hidden).toBe(true);
    await userEvent.click(box('Select Ada'));
    await userEvent.click(box('Select Linus'));
    await expect.poll(() => el('bar').hidden).toBe(false);
    expect(el('bar').getAttribute('role')).toBe('group');
    expect(document.getElementById(el('bar').getAttribute('aria-labelledby')!)?.textContent).toBe('2 selected');
    expect(getComputedStyle(document.getElementById(el('bar').getAttribute('aria-labelledby')!)!).fontVariantNumeric).toBe('tabular-nums');   // the count doesn't shift as it changes
    expect([...el('bar').querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Delete', 'Clear selection']);
    await userEvent.click(barButton('Delete'));
    expect(log).toEqual(['delete Ada,Linus']);
    await expect.poll(() => el('bar').hidden).toBe(true);
  });

  test('the count is in the locale\'s digits and grouping: "٢ selected" in ar-EG, "1,200 selected" in en-US', async () => {
    await render(<>
      <SerupaProvider locale="ar-EG"><TableActionBar id="bar-ar" count={2} /></SerupaProvider>
      <SerupaProvider locale="en-US"><TableActionBar id="bar-many" count={1200} /></SerupaProvider>
    </>);
    expect(['bar-ar', 'bar-many'].map((b) => document.getElementById(el(b).getAttribute('aria-labelledby')!)?.textContent)).toEqual(['٢ selected', '1,200 selected']);
  });

  test('hiding with focus in it (Clear, or an action that empties the selection) moves focus to the table\'s "Select all", not the page', async () => {
    await render(<Picker log={[]} />);
    await userEvent.click(box('Select Grace'));
    barButton('Clear selection').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => el('bar').hidden).toBe(true);
    expect(document.activeElement).toBe(box('Select all rows'));
    expect(box('Select Grace').checked).toBe(false);
    await userEvent.click(box('Select all rows'));
    barButton('Delete').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => el('bar').hidden).toBe(true);
    expect(document.activeElement).toBe(box('Select all rows'));
  });

  test('inside a shadow root, Clear with focus in the bar moves focus to "Select all" too, not the page (GR95)', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Picker log={[]} />, { container: inner });
      const sr = host.shadowRoot!, cb = (name: string) => sr.querySelector<HTMLInputElement>(`input[aria-label="${name}"]`)!;
      cb('Select Grace').click();
      await expect.poll(() => sr.getElementById('bar')!.hidden).toBe(false);
      [...sr.getElementById('bar')!.querySelectorAll('button')].find((b) => b.textContent === 'Clear selection')!.focus();
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => sr.getElementById('bar')!.hidden).toBe(true);
      expect(sr.activeElement).toBe(cb('Select all rows'));
    } finally { host.remove(); }
  });

  test('a new count is read out ("3 selected"), not on the first render or at 0; Indonesian words', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await render(<SerupaProvider locale="en"><Picker log={[]} /></SerupaProvider>);
    await new Promise((r) => setTimeout(r, 300));
    expect(said.filter((t) => /selected/.test(t))).toEqual([]);
    await userEvent.click(box('Select all rows'));
    await expect.poll(() => said.at(-1)).toMatch(/3 selected$/);
    seen.disconnect();
    expect([idLabels.tableSelected(3, '3'), idLabels.clearSelection]).toEqual(['3 dipilih', 'Hapus pilihan']);
  });

  test('GR55: a bar rendered only while rows are selected reads out its first count', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    const screen = await render(<div />);
    await screen.rerender(<SerupaProvider locale="en"><TableActionBar id="bar" count={1} /></SerupaProvider>);
    await expect.poll(() => said.at(-1)).toMatch(/1 selected$/);
    seen.disconnect();
  });

  test('no "Clear selection" without onClear; clearLabel renames it; Indonesian labels from the provider', async () => {
    const screen = await render(<TableActionBar id="bar" count={1}><Button size="sm">Export</Button></TableActionBar>);
    expect([...el('bar').querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Export']);
    await screen.rerender(<TableActionBar id="bar" count={1} onClear={() => {}} clearLabel="Deselect" />);
    expect(barButton('Deselect')).toBeTruthy();
    await screen.rerender(<SerupaProvider locale="id-ID" labels={idLabels}><TableActionBar id="bar" count={4} onClear={() => {}} /></SerupaProvider>);
    expect(el('bar').textContent).toBe('4 dipilihHapus pilihan');
  });

  test('contrast: the count reads 4.5:1 on the bar in every theme', async () => {
    await render(<TableActionBar id="bar" count={2} />);
    const count = el('bar').firstElementChild as HTMLElement;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(count).color, css(el('bar')).backgroundColor), th).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('with total and onSelectAll: "Select all 1,240" past the page, then "All 1,240 selected", and focus goes on to the next button', async () => {
    function Pages() {
      const [count, setCount] = React.useState(3);
      return <TableActionBar id="bar-pages" count={count} total={1240} onSelectAll={() => setCount(1240)} onClear={() => setCount(0)}>
        <Button size="sm" variant="outline">Export</Button>
      </TableActionBar>;
    }
    await render(<SerupaProvider locale="en-US"><Pages /></SerupaProvider>);
    const bar = el('bar-pages'), names = () => [...bar.querySelectorAll('button')].map((b) => b.textContent);
    const count = () => document.getElementById(bar.getAttribute('aria-labelledby')!)?.textContent;
    expect(count()).toBe('3 selected');
    expect(names()).toEqual(['Select all 1,240', 'Export', 'Clear selection']);
    (bar.querySelector('button') as HTMLButtonElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(count).toBe('All 1,240 selected');
    expect(names()).toEqual(['Export', 'Clear selection']);
    expect(document.activeElement?.textContent).toBe('Export');   // the next button: not lost to the page with the button it was on
  });

  test('total alone, or onSelectAll with every row on the page: no "Select all" button, and the count in the locale\'s grouping', async () => {
    await render(<>
      <SerupaProvider locale="en-US"><TableActionBar id="bar-total" count={2} total={1240} /></SerupaProvider>
      <SerupaProvider locale="de-DE"><TableActionBar id="bar-de" count={1240} total={1240} onSelectAll={() => {}} /></SerupaProvider>
    </>);
    expect(el('bar-total').querySelector('button')).toBe(null);
    expect(el('bar-de').querySelector('button')).toBe(null);
    expect(['bar-total', 'bar-de'].map((b) => document.getElementById(el(b).getAttribute('aria-labelledby')!)?.textContent)).toEqual(['2 selected', 'All 1.240 selected']);
    expect(idLabels.tableSelectAll(1240, '1.240')).toBe('Pilih semua 1.240');
    expect(idLabels.tableAllSelected(1240, '1.240')).toBe('Semua 1.240 dipilih');
  });

  test('sticky: held at the top of the page\'s scroll, at the table.action-bar-top offset, above the table\'s own sticky cells', async () => {
    await render(<div id="page" style={{ height: '200px', overflow: 'auto' }}>
      <TableActionBar id="bar-sticky" sticky count={2} />
      <TableActionBar id="bar-flat" count={2} />
      <div style={{ height: '1000px' }} />
    </div>);
    const s = css(el('bar-sticky'));
    expect(s.position).toBe('sticky');
    expect(s.top).toBe('0px');
    expect(Number(s.zIndex)).toBeGreaterThan(Number(css(document.documentElement).getPropertyValue('--z-30')));
    expect(css(el('bar-flat')).position).toBe('static');
    el('page').scrollTop = 400;
    await expect.poll(() => el('bar-sticky').getBoundingClientRect().top - el('page').getBoundingClientRect().top).toBe(0);
    el('page').style.setProperty('--table-action-bar-top', '48px');
    await expect.poll(() => el('bar-sticky').getBoundingClientRect().top - el('page').getBoundingClientRect().top).toBe(48);
  });
});

describe('TableRow href (TF3)', () => {
  function Linked(p: { onEdit?: () => void; markSecond?: boolean; onClick?: () => void; target?: string }) {
    return <Table caption="Users"><TableBody>
      <TableRow id="r1" href="#ada" target={p.target} onClick={p.onClick}>
        <TableSelectCell label="Select Ada" />
        <TableCell id="c1">Ada</TableCell>
        <TableCell id="c2" link={p.markSecond}>Admin</TableCell>
        <TableCell><Button size="sm" onClick={p.onEdit}>Edit</Button></TableCell>
      </TableRow>
      <TableRow id="r2"><TableCell>Grace</TableCell></TableRow>
    </TableBody></Table>;
  }

  test('one real link, in the first TableCell by default (not the select cell), named by its text; a row without href has none', async () => {
    const s = await render(<Linked />);
    const links = s.container.getElementsByTagName('a');
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute('href')).toBe('#ada');
    expect(links[0]!.parentElement!.id).toBe('c1');
    await expect.element(s.getByRole('link', { name: 'Ada' })).toBeInTheDocument();
    expect(el('r2').getElementsByTagName('a')).toHaveLength(0);
  });

  test('link marks the cell that holds it instead; target="_blank" adds rel="noopener noreferrer"', async () => {
    const s = await render(<Linked markSecond target="_blank" />);
    const a = s.getByRole('link').element() as HTMLAnchorElement;
    expect(a.parentElement!.id).toBe('c2');
    expect(a.target).toBe('_blank');
    expect(a.rel).toBe('noopener noreferrer');
  });

  test("the link's area covers the row: a click anywhere in it follows the link; the Edit button and the checkbox still work on their own", async () => {
    const onEdit = vi.fn();
    const s = await render(<Linked onEdit={onEdit} />);
    const a = s.getByRole('link').element() as HTMLAnchorElement;
    const follow = vi.fn((e: Event) => e.preventDefault());
    a.addEventListener('click', follow);
    const row = el('r1').getBoundingClientRect(), cover = getComputedStyle(a, '::after');
    expect(cover.position).toBe('absolute');
    // A point in the Role cell (not the link's text) hits the link's stretched area.
    const c2 = el('c2').getBoundingClientRect();
    expect(document.elementFromPoint(c2.right - 4, c2.top + c2.height / 2)).toBe(a);
    expect(document.elementFromPoint(row.left + row.width / 2, row.top + 1)).toBe(a);
    await userEvent.click(el('c2'), { position: { x: c2.width - 4, y: c2.height / 2 }, force: true });   // the link is on top, as elementFromPoint says
    expect(follow).toHaveBeenCalledTimes(1);
    await s.getByRole('button', { name: 'Edit' }).click();
    expect(onEdit).toHaveBeenCalledTimes(1);
    await s.getByRole('checkbox', { name: 'Select Ada' }).click();
    await expect.element(s.getByRole('checkbox', { name: 'Select Ada' })).toBeChecked();
    expect(follow).toHaveBeenCalledTimes(1);
  });

  test('held down, a linked row shades a step past its hover (--fill), as a List row does; its words keep 4.5:1 on it in every theme', async () => {
    const s = await render(<Linked />);
    const a = s.getByRole('link').element() as HTMLAnchorElement;
    a.addEventListener('click', (e) => e.preventDefault());
    const low: string[] = [];
    await press(el('c2'), async () => {
      await expect.poll(() => css(el('r1')).backgroundColor).toBe(color('var(--fill)'));
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        for (const id of ['c1', 'c2']) { const r = contrast(css(el(id)).color, css(el('r1')).backgroundColor); if (r < 4.5) low.push(`${th} ${id}: ${r.toFixed(2)}`); }
      }
      document.documentElement.removeAttribute('data-theme');
    }, { x: 8, y: 8 });
    expect(low).toEqual([]);
  });

  test('the keyboard reaches the link with Tab and follows it with Enter; the row shows its focus ring', async () => {
    const s = await render(<Linked />);
    const a = s.getByRole('link').element() as HTMLAnchorElement;
    const follow = vi.fn((e: Event) => e.preventDefault());
    a.addEventListener('click', follow);
    (s.getByRole('checkbox', { name: 'Select Ada' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(a);
    expect(css(el('r1')).outlineStyle).toBe('solid');
    await userEvent.keyboard('{Enter}');
    expect(follow).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(s.getByRole('button', { name: 'Edit' }).element());
    expect(css(el('r1')).outlineStyle).toBe('none');
  });

  test('onClick on a row without href warns once (mouse only); with href it does not', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const calls = () => warn.mock.calls.filter(([m]) => /TableRow: onClick/.test(String(m)));
    await render(<><Linked onClick={() => {}} /><Table caption="T"><TableBody><TableRow onClick={() => {}}><TableCell>x</TableCell></TableRow><TableRow onClick={() => {}}><TableCell>y</TableCell></TableRow></TableBody></Table></>);
    expect(calls()).toHaveLength(1);
    expect(String(calls()[0]![0])).toMatch(/give the row an href/);
    warn.mockRestore();
  });
});

describe('Table: no negative zero (GR84)', () => {
  test('a cell holding -0 shows 0, and a real negative keeps its minus', async () => {
    await render(<Table id="tnz"><TableBody><TableRow><TableCell id="cz">{-0}</TableCell><TableCell id="cn">{-2}</TableCell></TableRow></TableBody></Table>);
    // In the locale the tests run in: ar-EG writes 0 as ٠ and its minus with a direction mark.
    const minus = /[-\u2212]/;
    const zero = document.getElementById('cz')!.textContent;
    expect(zero).not.toMatch(minus);
    expect(Number(zero.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[^\d]/g, ''))).toBe(0);
    expect(document.getElementById('cn')!.textContent).toMatch(minus);
  });
});

describe('TableVirtualBody (51)', () => {
  const frames = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  function Big(p: { striped?: boolean }) {
    return <Table id="vt" caption="Orders" stickyHeader striped={p.striped} containerProps={{ id: 'vt-frame', style: { maxHeight: '300px' } }}>
      <TableHead><TableRow><TableHeaderCell>Order</TableHeaderCell><TableHeaderCell>Total</TableHeaderCell></TableRow></TableHead>
      <TableVirtualBody count={10000} renderRow={(i) => <TableRow><TableCell><a href={'#o' + i}>{'Order ' + i}</a></TableCell><TableCell>{i * 3}</TableCell></TableRow>} />
    </Table>;
  }
  const drawn = () => [...el('vt').querySelectorAll<HTMLElement>('tbody > tr[data-index]')];
  test('aria-rowcount goes with the virtual body: a table that switches to drawing every row has none left (GR270)', async () => {
    function Switch({ all }: { all: boolean }) {
      return <Table id="vs" caption="Orders">
        <TableHead><TableRow><TableHeaderCell>Order</TableHeaderCell></TableRow></TableHead>
        {all
          ? <TableBody><TableRow><TableCell>Order 1</TableCell></TableRow><TableRow><TableCell>Order 2</TableCell></TableRow></TableBody>
          : <TableVirtualBody count={500} renderRow={(i) => <TableRow><TableCell>{'Order ' + i}</TableCell></TableRow>} />}
      </Table>;
    }
    const { rerender } = await render(<Switch all={false} />);
    await frames();
    expect(el('vs').getAttribute('aria-rowcount')).toBe('501');
    await rerender(<Switch all />);
    expect(el('vs').hasAttribute('aria-rowcount')).toBe(false);
  });

  test('draws only the rows in view, with aria-rowindex under the header and aria-rowcount on the table; the frame scrolls through all 10,000', async () => {
    await render(<Big />);
    await frames();
    const f = el('vt-frame');
    expect([drawn().length < 40, drawn()[0]!.getAttribute('aria-rowindex'), el('vt').getAttribute('aria-rowcount'), f.scrollTop]).toEqual([true, '2', '10001', 0]);
    expect(f.scrollHeight).toBeGreaterThan(10000 * 30);   // the spacer rows stand in for the rows not drawn
    f.scrollTop = f.scrollHeight;
    await expect.poll(() => drawn().at(-1)!.getAttribute('data-index')).toBe('9999');
    const last = drawn().at(-1)!.getBoundingClientRect(), box = f.getBoundingClientRect();
    expect([last.bottom <= box.bottom + 1, last.top >= box.top, drawn().length < 40, drawn().at(-1)!.getAttribute('aria-rowindex')]).toEqual([true, true, true, '10001']);
    // Halfway: the rows drawn are the ones in view, under the sticky header.
    f.scrollTop = f.scrollHeight / 2;
    await frames(); await frames();
    const head = el('vt').querySelector('thead')!.getBoundingClientRect();
    const shown = drawn().filter((r) => { const b = r.getBoundingClientRect(); return b.bottom > head.bottom && b.top < box.bottom; });
    expect(shown.length).toBeGreaterThan(4);
    const idx = shown.map((r) => Number(r.dataset.index));
    expect([idx[0]! > 4000 && idx[0]! < 6000, idx.every((n, k) => k === 0 || n === idx[k - 1]! + 1)]).toEqual([true, true]);
  });
  test('at the top, measuring the rows never scrolls the header away; striped shades the same rows as a TableBody while scrolling', async () => {
    await render(<Big striped />);
    await frames(); await frames();
    const f = el('vt-frame');
    expect(f.scrollTop).toBe(0);
    const shade = (i: number) => getComputedStyle(el('vt').querySelector<HTMLElement>(`tr[data-index="${i}"]`)!).backgroundColor;
    expect([shade(0) === NONE, shade(1) !== NONE]).toEqual([true, true]);
    for (const top of [4101, 4142, 8333]) {
      f.scrollTop = top;
      await frames(); await frames();
      const r = drawn().filter((x) => x.style.position !== 'absolute');
      const odd = r.filter((x) => Number(x.dataset.index) % 2 === 1);
      expect([odd.every((x) => getComputedStyle(x).backgroundColor !== NONE), r.filter((x) => Number(x.dataset.index) % 2 === 0).every((x) => getComputedStyle(x).backgroundColor === NONE)]).toEqual([true, true]);
    }
  });
  test('in print, every row is in the page (the first 5,000), with no spacers; afterwards the view is as it was (GR103)', async () => {
    await render(<Big />);
    await frames();
    const f = el('vt-frame');
    f.scrollTop = 120000;
    await frames(); await frames();
    const at = f.scrollTop, first = drawn()[0]!.getAttribute('aria-rowindex');
    const body = el('vt').querySelector('tbody')!;
    window.dispatchEvent(new Event('beforeprint'));
    // Drawn at once, before the browser lays the page out for print.
    const rows = [...body.querySelectorAll<HTMLElement>(':scope > tr')];
    expect([rows.length, rows[0]!.getAttribute('aria-rowindex'), rows[4999]!.getAttribute('aria-rowindex'), rows.at(-1)!.textContent, body.querySelectorAll(':scope > tr[aria-hidden]').length])
      .toEqual([5001, '2', '5001', `Showing ${(5000).toLocaleString()} of ${(10000).toLocaleString()}`, 0]);   // numbers in the browser's language
    window.dispatchEvent(new Event('afterprint'));
    // Back to the window once React has drawn it: taking 5,000 rows out came after four frames in WebKit on the CI runner.
    await expect.poll(() => drawn().length, { timeout: 20_000 }).toBeGreaterThan(0);
    await frames(); await frames();
    expect([drawn().length < 40, drawn()[0]!.getAttribute('aria-rowindex'), Math.abs(f.scrollTop - at) < 1]).toEqual([true, first, true]);
  }, 40_000);   // 5,000 rows drawn and laid out at once: WebKit on the CI runner took more than the default 15 s.
  test('a row with focus stays in the page when it scrolls away, so focus is never lost', async () => {
    await render(<Big />);
    await frames();
    const link = el('vt').querySelector<HTMLAnchorElement>('tr[data-index="2"] a')!;
    link.focus();
    const f = el('vt-frame');
    f.scrollTop = 200000;
    await frames(); await frames();
    expect([document.activeElement === link, link.isConnected, drawn().length < 45]).toEqual([true, true, true]);
  });
});

describe('Table layout="fixed" (PT4)', () => {
  const PAGES = [[['Ada', 'Admin'], ['Grace', 'Editor']], [['Maximiliana Wolfeschlegelsteinhausen', 'Viewer'], ['Li', 'Owner of the whole billing and invoicing workspace']]];
  function Paged(p: { page: number; layout?: 'auto' | 'fixed'; widths?: boolean }) {
    return <div style={{ width: 480 }}><Table caption="Users" layout={p.layout}>
      <TableHead><TableRow><TableHeaderCell id="h1" width={p.widths ? '30%' : undefined}>Name</TableHeaderCell><TableHeaderCell id="h2">Role</TableHeaderCell></TableRow></TableHead>
      <TableBody>{PAGES[p.page]!.map(([a, b]) => <TableRow key={a}><TableCell>{a}</TableCell><TableCell>{b}</TableCell></TableRow>)}</TableBody>
    </Table></div>;
  }
  const widths = () => [el('h1').getBoundingClientRect().width, el('h2').getBoundingClientRect().width];

  test('with auto layout the columns follow each page\'s content; fixed keeps them the same on both pages, and long text wraps', async () => {
    const s = await render(<Paged page={0} />);
    const auto0 = widths();
    await s.rerender(<Paged page={1} />);
    expect(widths()).not.toEqual(auto0);
    await s.rerender(<Paged page={0} layout="fixed" />);
    const fixed0 = widths();
    expect(Math.abs(fixed0[0]! - fixed0[1]!)).toBeLessThanOrEqual(1);   // no widths: they share the table
    await s.rerender(<Paged page={1} layout="fixed" />);
    expect(widths()).toEqual(fixed0);
    expect(s.getByText('Owner of the whole billing and invoicing workspace').element().getBoundingClientRect().height).toBeGreaterThan(30);
  });

  test('a header cell\'s width sets its column, as a CSS length or pixels; the select column stays the checkbox\'s width', async () => {
    const s = await render(<Paged page={0} layout="fixed" widths />);
    expect(widths()[0]).toBeCloseTo(480 * 0.3, -1);
    await s.rerender(<div style={{ width: 480 }}><Table caption="T" layout="fixed"><TableHead><TableRow><TableSelectCell inHeader label="Select all rows" /><TableHeaderCell id="h1" width={200} style={{ color: 'red' }}>Name</TableHeaderCell><TableHeaderCell id="h2">Role</TableHeaderCell></TableRow></TableHead></Table></div>);
    expect(el('h1').style.width).toBe('200px');
    expect(el('h1').style.color).toBe('red');
    const box = s.getByRole('checkbox').element().closest('th')!.getBoundingClientRect().width;
    expect(box).toBeLessThan(48);
  });

  test('select all next to a sortable header, fixed: the checkbox sits whole in its cell, clear of the sort button (2.5.8); the expand column holds its button', async () => {
    const screen = await render(<div style={{ width: 480 }}><Table caption="People" layout="fixed"><TableHead><TableRow>
      <TableSelectCell inHeader label="Select all rows" /><TableExpandCell inHeader /><TableHeaderCell sort="none" onSort={() => {}}>Name</TableHeaderCell>
    </TableRow></TableHead><TableBody><TableRow><TableSelectCell label="Select Ada" /><TableExpandCell label="Ada" expanded={false} controls="dada" onExpandedChange={() => {}} /><TableCell>Ada</TableCell></TableRow></TableBody></Table></div>);
    const check = screen.getByRole('checkbox', { name: 'Select all rows' }).element();
    const box = check.getBoundingClientRect(), cell = check.closest('th')!.getBoundingClientRect();
    const sort = screen.getByRole('button', { name: /Name/ }).element().getBoundingClientRect();
    const rtl = getComputedStyle(document.querySelector('table') as Element).direction === 'rtl';
    const reach = rtl ? box.left + box.width / 2 - sort.right : sort.left - (box.left + box.width / 2);
    const expand = screen.getByRole('button', { name: /Ada/ }).element(), ecell = expand.closest('td')!.getBoundingClientRect(), eb = expand.getBoundingClientRect();
    expect([box.left >= cell.left - 0.5 && box.right <= cell.right + 0.5, reach >= 12, eb.left >= ecell.left - 0.5 && eb.right <= ecell.right + 0.5]).toEqual([true, true, true]);
  });
});

describe('Table column tools (RU10)', () => {
  function Resizing(p: { onWidthChange?: (w: number) => void; dir?: 'rtl' }) {
    const [width, setWidth] = React.useState(160);
    const change = p.onWidthChange ? (n: number) => { setWidth(n); p.onWidthChange!(n); } : undefined;
    return <div style={{ width: 600 }} dir={p.dir}><Table caption="Users" layout="fixed">
      <TableHead><TableRow><TableHeaderCell id="h1" resizable width={change ? width : 160} minWidth={80} maxWidth={400} onWidthChange={change}>Name</TableHeaderCell><TableHeaderCell id="h2">Role</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell>Maximiliana Wolfeschlegelsteinhausen</TableCell><TableCell>Admin</TableCell></TableRow></TableBody>
    </Table></div>;
  }
  const w = () => el('h1').getBoundingClientRect().width;

  test('a resizable header has a focusable separator named for its column; arrows step 16px, Home and End go to the limits', async () => {
    const seen: number[] = [];
    const s = await render(<Resizing onWidthChange={(n) => seen.push(n)} />);
    const handle = s.getByRole('separator', { name: 'Resize Name column' });
    await expect.element(handle).toHaveAttribute('aria-orientation', 'vertical');
    await expect.element(handle).toHaveAttribute('aria-valuenow', '160');
    await expect.element(handle).toHaveAttribute('aria-valuemin', '80');
    await expect.element(handle).toHaveAttribute('aria-valuemax', '400');
    (handle.element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(handle).toHaveAttribute('aria-valuenow', '176');
    expect(w()).toBeCloseTo(176, 0);
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect.element(handle).toHaveAttribute('aria-valuenow', '144');
    await userEvent.keyboard('{Home}');
    await expect.element(handle).toHaveAttribute('aria-valuenow', '80');
    await userEvent.keyboard('{End}');
    await expect.element(handle).toHaveAttribute('aria-valuenow', '400');
    expect(seen).toEqual([176, 160, 144, 80, 400]);
  });

  test('in a right-to-left table ArrowLeft widens the column', async () => {
    const s = await render(<Resizing dir="rtl" />);
    const handle = s.getByRole('separator', { name: 'Resize Name column' });
    (handle.element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(handle).toHaveAttribute('aria-valuenow', '176');
  });

  test('with Ctrl, ⌘ or Alt the arrows, Home and End on a handle are left to the system: the width stays (L8E35)', async () => {
    const seen: number[] = [];
    const s = await render(<Resizing onWidthChange={(n) => seen.push(n)} />);
    const handle = s.getByRole('separator', { name: 'Resize Name column' });
    (handle.element() as HTMLElement).focus();
    await userEvent.keyboard('{Control>}{ArrowRight}{ArrowLeft}{Home}{/Control}{Meta>}{ArrowRight}{End}{/Meta}{Alt>}{ArrowLeft}{/Alt}');
    await expect.element(handle).toHaveAttribute('aria-valuenow', '160');
    expect([seen, w()]).toEqual([[], expect.closeTo(160, 0)]);
  });

  test('dragging the handle changes the width, within the limits; a double-click fits the widest cell on one line', async () => {
    const s = await render(<Resizing />);
    const h = s.getByRole('separator').element() as HTMLElement;
    const r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const fire = (type: string, dx: number) => h.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, button: 0, clientX: x + dx, clientY: y }));
    fire('pointerdown', 0); fire('pointermove', 50); fire('pointerup', 50);
    await expect.poll(w).toBeCloseTo(210, 0);
    fire('pointerdown', 0); fire('pointermove', -500); fire('pointerup', -500);
    await expect.poll(w).toBeCloseTo(80, 0);
    await userEvent.dblClick(h);
    const text = s.getByText('Maximiliana Wolfeschlegelsteinhausen').element() as HTMLElement;
    await expect.poll(() => text.getBoundingClientRect().height).toBeLessThan(48);   // one line, in the cell's padding
    expect(w()).toBeGreaterThan(210);
    expect(w()).toBeLessThan(400);
  });

  test('a click or Enter on the handle opens Narrower, Wider and Fit, so no width needs a drag (2.5.7, GR296)', async () => {
    const s = await render(<Resizing />);
    const handle = s.getByRole('separator', { name: 'Resize Name column' });
    const h = handle.element() as HTMLElement;
    expect(document.getElementById(h.getAttribute('aria-describedby')!)!.textContent).toBe('Press Enter for width buttons');
    await userEvent.click(h);
    const dialog = page.getByRole('dialog', { name: 'Resize Name column' });
    await expect.element(dialog).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Wider' }));
    await expect.element(handle).toHaveAttribute('aria-valuenow', '176');
    expect(w()).toBeCloseTo(176, 0);
    await userEvent.click(page.getByRole('button', { name: 'Narrower' }));
    await userEvent.click(page.getByRole('button', { name: 'Narrower' }));
    await expect.element(handle).toHaveAttribute('aria-valuenow', '144');
    await userEvent.click(page.getByRole('button', { name: 'Fit to content' }));
    const text = s.getByText('Maximiliana Wolfeschlegelsteinhausen').element() as HTMLElement;
    await expect.poll(() => text.getBoundingClientRect().height).toBeLessThan(48);
    expect(w()).toBeLessThan(400);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('[role=dialog]')!.matches(':popover-open')).toBe(false);
    expect(document.activeElement).toBe(h);
    await userEvent.keyboard('{Home}{Enter}');
    await expect.element(dialog).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Narrower' })).toBeDisabled();   // at its 80px least
  });

  test('bug bash: two tables in StrictMode, the second in a Dialog; each handle opens its own width buttons, over the dialog, and Escape closes only them', async () => {
    const T = (p: { id: string; caption: string }) => <Table caption={p.caption} layout="fixed">
      <TableHead><TableRow><TableHeaderCell id={p.id} resizable width={160}>Nom élevé 🚀</TableHeaderCell><TableHeaderCell>Rôle</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell>Łucja Żółć</TableCell><TableCell>Admin</TableCell></TableRow></TableBody>
    </Table>;
    const s = await render(<React.StrictMode><T id="ha" caption="Équipe" /><Dialog open title="Membres" onOpenChange={() => {}}><T id="hb" caption="Membres" /></Dialog></React.StrictMode>);
    const handles = s.getByRole('separator', { name: 'Resize Nom élevé 🚀 column' });
    const [, inDialog] = handles.elements() as HTMLElement[];
    inDialog!.focus();
    await userEvent.keyboard('{Enter}');
    const open = () => [...document.querySelectorAll('[role=dialog][popover]')].filter((d) => d.matches(':popover-open'));
    await expect.poll(() => open().length).toBe(1);
    const panel = open()[0]!;
    expect([inDialog!.closest('dialog')!.contains(panel), document.elementFromPoint(...((r) => [r.left + r.width / 2, r.top + r.height / 2] as const)(panel.getBoundingClientRect()))?.closest('[popover]') === panel]).toEqual([true, true]);
    await userEvent.click(s.getByRole('button', { name: 'Wider' }));
    await expect.poll(() => el('hb').getBoundingClientRect().width).toBeCloseTo(176, 0);
    expect(el('ha').getBoundingClientRect().width).toBeCloseTo(160, 0);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => open().length).toBe(0);
    expect([(document.querySelector('dialog') as HTMLDialogElement).open, document.activeElement]).toEqual([true, inDialog]);
  });

  test('the width buttons stay under their handle as the page scrolls, not where the handle was when they opened', async () => {
    const s = await render(<div style={{ width: 600, paddingBlock: '40vh 150vh' }}><Table caption="Users" layout="fixed">
      <TableHead><TableRow><TableHeaderCell id="h1" resizable width={200}>Name</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell>Ada</TableCell><TableCell>Admin</TableCell></TableRow></TableBody>
    </Table></div>);
    const h = s.getByRole('separator').element() as HTMLElement;
    h.focus();
    await userEvent.keyboard('{Enter}');
    const panel = document.querySelector('[role=dialog][popover]') as HTMLElement;
    await expect.poll(() => panel.matches(':popover-open')).toBe(true);
    const gap = () => Math.round(panel.getBoundingClientRect().top - h.getBoundingClientRect().bottom);
    const before = gap();
    try {
      window.scrollBy(0, 120);
      await expect.poll(gap).toBe(before);
    } finally { window.scrollTo(0, 0); }
  });

  test('the click that ends a drag doesn\'t open the popover; with no width set, the value is the drawn width (GR296)', async () => {
    const s = await render(<div style={{ width: 600 }}><Table caption="Users" layout="fixed">
      <TableHead><TableRow><TableHeaderCell id="h1" resizable>Name</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell>Ada</TableCell><TableCell>Admin</TableCell></TableRow></TableBody>
    </Table></div>);
    const h = s.getByRole('separator').element() as HTMLElement;
    await expect.poll(() => Number(h.getAttribute('aria-valuenow'))).toBeCloseTo(w(), 0);
    const r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const fire = (type: string, dx: number) => h.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, button: 0, clientX: x + dx, clientY: y }));
    fire('pointerdown', 0); fire('pointermove', 40); fire('pointerup', 40);
    h.click();
    await settle();
    expect(document.querySelector('[role=dialog]')!.matches(':popover-open')).toBe(false);
  });

  function Wide(p: { pin?: boolean }) {
    return <div style={{ width: 300 }}><Table id="tw" caption="Wide" layout="fixed" pinStart={p.pin} pinEnd={p.pin}>
      <TableHead><TableRow><TableHeaderCell width={100}>Name</TableHeaderCell><TableHeaderCell width={200}>A</TableHeaderCell><TableHeaderCell width={200}>B</TableHeaderCell><TableHeaderCell width={80}>Act</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell id="first">Ada</TableCell><TableCell>a</TableCell><TableCell>b</TableCell><TableCell id="last">Edit</TableCell></TableRow></TableBody>
    </Table></div>;
  }
  test('both pinned on a phone 320px wide, or a wider one with large text, the last column scrolls with the rest, so the ones between can be read', async () => {
    const was = [innerWidth, innerHeight] as const;
    await page.viewport(320, 640);
    try {
      await render(<div style={{ width: 280 }}><Table caption="Keys" layout="fixed" pinStart pinEnd style={{ width: 600 }}><TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Key</TableHeaderCell><TableHeaderCell>Action</TableHeaderCell></TableRow></TableHead><TableBody><TableRow><TableCell>Bot</TableCell><TableCell>First key</TableCell><TableCell>Revoke</TableCell></TableRow></TableBody></Table></div>);
      const frame = page.getByRole('cell', { name: 'Bot' }).element().closest<HTMLElement>('[data-component="table"]')!;
      const last = () => page.getByRole('cell', { name: 'Revoke' }).element().getBoundingClientRect().right <= frame.getBoundingClientRect().right + 1;
      expect(last()).toBe(false);
      await page.viewport(390, 640);
      expect(last()).toBe(true);
      document.documentElement.style.fontSize = '200%';
      expect(last()).toBe(false);
    } finally { document.documentElement.style.fontSize = ''; await page.viewport(...was); }
  });

  test('pinStart and pinEnd keep the first and last columns in view while the rest scroll sideways', async () => {
    const s = await render(<Wide />);
    const frame = el('tw').parentElement as HTMLElement;   // the scrolling frame around the <table>
    const at = () => [el('first').getBoundingClientRect().left, el('last').getBoundingClientRect().right];
    const before = at();
    frame.scrollLeft = 120;
    await settle();
    expect(at()[0]).toBeLessThan(before[0]! - 100);   // unpinned: it scrolls away
    await s.rerender(<Wide pin />);
    frame.scrollLeft = 0;
    await settle();
    const start = at(), box = frame.getBoundingClientRect();
    expect(start[1]).toBeLessThanOrEqual(box.right);   // the last column sits at the frame's end
    frame.scrollLeft = 120;
    await settle();
    expect(at()[0]).toBeCloseTo(start[0]!, 0);
    expect(at()[1]).toBeCloseTo(start[1]!, 0);
  });

  test('a pinned column has a line and a shade beside its inner edge while there is more to scroll to under it, and none at the end of the scroll', async () => {
    await render(<Wide pin />);
    const frame = el('tw').parentElement as HTMLElement;
    const lifted = (id: string) => { const s = getComputedStyle(el(id), '::after'); return s.backgroundImage.startsWith('linear-gradient') && s.width === '4px' && Number(s.opacity) > 0; };
    const both = () => [lifted('first'), lifted('last')];
    if (!CSS.supports('container-type: scroll-state') && !CSS.supports('animation-timeline: scroll()')) return;
    await withMotion(async () => {
      await expect.poll(both).toEqual([false, true]);
      frame.scrollLeft = 60;
      await expect.poll(both).toEqual([true, true]);
      frame.scrollLeft = frame.scrollWidth;
      await expect.poll(both).toEqual([true, false]);
    });
  });

  test('a pinned cell of a selected row is solid, so the cells scrolling under it never show through', async () => {
    await render(<div style={{ width: 300 }}><Table id="tp" caption="Wide" layout="fixed" pinStart pinEnd>
      <TableHead><TableRow><TableHeaderCell width={100}>Name</TableHeaderCell><TableHeaderCell width={200}>A</TableHeaderCell><TableHeaderCell width={200}>B</TableHeaderCell><TableHeaderCell width={80}>Act</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow selected><TableCell id="pf">Ada</TableCell><TableCell>a</TableCell><TableCell>b</TableCell><TableCell id="pl">Edit</TableCell></TableRow></TableBody>
    </Table></div>);
    const shaded = layered(color('var(--accent-subtle)'), color('var(--bg-raised)'));
    for (const id of ['pf', 'pl']) {
      expect(fillOf(el(id))).toBe(shaded);   // the row's shade over the table's own solid background
    }
  });

  test('TableColumnsMenu: a checkbox per column; a required column and the last one shown can\'t be cleared', async () => {
    const seen: { id: string; visible: boolean }[] = [];
    function Menu() {
      const [cols, set] = React.useState<TableColumnOption[]>([{ id: 'name', label: 'Name', visible: true, required: true }, { id: 'role', label: 'Role', visible: true }, { id: 'calls', label: 'Calls', visible: false }]);
      return <TableColumnsMenu columns={cols} onColumnsChange={(next, d) => { seen.push(d); set(next); }} />;
    }
    const s = await render(<Menu />);
    await s.getByRole('button', { name: 'Columns' }).click();
    const dialog = s.getByRole('dialog', { name: 'Columns' });
    await expect.element(dialog).toBeVisible();
    await expect.element(s.getByRole('checkbox', { name: 'Name' })).toBeChecked();
    await expect.element(s.getByRole('checkbox', { name: 'Name' })).toBeDisabled();
    await expect.element(s.getByRole('checkbox', { name: 'Calls' })).not.toBeChecked();
    await s.getByRole('checkbox', { name: 'Calls' }).click();
    await expect.element(s.getByRole('checkbox', { name: 'Calls' })).toBeChecked();
    expect(seen).toEqual([{ id: 'calls', visible: true }]);   // and the list came back with Calls shown
    // Without a required column, the last one shown can't be cleared.
    await s.rerender(<TableColumnsMenu columns={[{ id: 'a', label: 'A', visible: true }, { id: 'b', label: 'B', visible: false }]} onColumnsChange={() => {}} />);
    await s.getByRole('button', { name: 'Columns' }).click();
    await expect.element(s.getByRole('checkbox', { name: 'A' })).toBeDisabled();
    await expect.element(s.getByRole('checkbox', { name: 'B' })).toBeEnabled();
  });

  function Expanding(p: { striped?: boolean }) {
    const [open, setOpen] = React.useState<Record<string, boolean>>({});
    return <Table caption="Orders" striped={p.striped}>
      <TableHead><TableRow><TableExpandCell inHeader /><TableHeaderCell>Order</TableHeaderCell></TableRow></TableHead>
      <TableBody>{['1', '2', '3'].map((n) => <React.Fragment key={n}>
        <TableRow data-row={n}><TableExpandCell label={'Order ' + n} expanded={!!open[n]} controls={'d' + n} onExpandedChange={(v) => setOpen({ ...open, [n]: v })} /><TableCell>Order {n}</TableCell></TableRow>
        <TableDetailRow id={'d' + n} open={!!open[n]} colSpan={2}>Notes for {n}</TableDetailRow>
      </React.Fragment>)}</TableBody>
    </Table>;
  }
  test('TableExpandCell: a button per row named for it, with aria-expanded and aria-controls; it shows the row\'s details', async () => {
    const s = await render(<Expanding />);
    await expect.element(s.getByRole('columnheader', { name: 'Details' })).toBeInTheDocument();
    const b = s.getByRole('button', { name: 'Details, Order 2' });
    await expect.element(b).toHaveAttribute('aria-expanded', 'false');
    await expect.element(b).toHaveAttribute('aria-controls', 'd2');
    await expect.element(s.getByText('Notes for 2')).not.toBeVisible();
    await b.click();
    await expect.element(b).toHaveAttribute('aria-expanded', 'true');
    await expect.element(s.getByText('Notes for 2')).toBeVisible();
    expect(el('d2').querySelector('td')!.colSpan).toBe(2);
  });

  test('keyboard table: Enter or Space on a row\'s details button shows and hides its details', async () => {
    const s = await render(<Expanding />);
    const b = s.getByRole('button', { name: 'Details, Order 2' });
    (b.element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(s.getByText('Notes for 2')).toBeVisible();
    await userEvent.keyboard(' ');
    await expect.element(b).toHaveAttribute('aria-expanded', 'false');
    await expect.element(s.getByText('Notes for 2')).not.toBeVisible();
  });

  test('a row whose name is a link shows it in the brand color, underlined under the pointer; on a tint it takes the text color', async () => {
    await render(<Table aria-label="Projects"><TableBody>
      <TableRow data-i="l" href="#a"><TableCell>Apollo</TableCell></TableRow>
      <TableRow data-i="ls" href="#b" selected><TableCell>Borealis</TableCell></TableRow>
    </TableBody></Table>);
    const link = (i: string) => q(`[data-i="${i}"] a`), look = (i: string) => [css(link(i)).color, css(link(i)).textDecorationLine];
    await away();
    expect([look('l'), look('ls')]).toEqual([[color('var(--fg-accent)'), 'none'], [color('var(--fg-accent)'), 'none']]);
    await userEvent.hover(q('[data-i="l"]'));
    await expect.poll(() => look('l')).toEqual([color('var(--fg-accent)'), 'underline']);
    await userEvent.hover(q('[data-i="ls"]'));
    await expect.poll(() => look('ls')).toEqual([color('var(--fg)'), 'underline']);
    await away();
  });

  test('in a fixed layout the column of expand buttons is as wide as its square button, not a sliver', async () => {
    await render(<Table aria-label="Orders" layout="fixed"><TableBody><TableRow><TableExpandCell label="Order 1" expanded={false} onExpandedChange={() => {}} /><TableCell>Order 1</TableCell></TableRow></TableBody></Table>);
    const b = page.getByRole('button', { name: 'Details, Order 1' }).element().getBoundingClientRect(), cell = q('.srp-table__expand').getBoundingClientRect();
    expect([b.width, b.height]).toEqual([24, 24]);
    expect([true, b.left >= cell.left, b.right <= cell.right]).toEqual([true, true, true]);
  });

  test('a column resizer is a 1px line about as tall as the header text; focused, the line itself turns the brand color at 2px, with no box round it', async () => {
    await render(<Table aria-label="Projects" layout="fixed"><TableHead><TableRow><TableHeaderCell width={200} resizable>Name</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell></TableRow></TableHead><TableBody><TableRow><TableCell>Apollo</TableCell><TableCell>Open</TableCell></TableRow></TableBody></Table>);
    const grip = q('.srp-table__resize'), line = () => getComputedStyle(grip, '::after');
    expect([line().width, line().height, grip.getBoundingClientRect().width]).toEqual(['1px', '16px', 12]);
    await tabTo(grip);
    expect([line().width, line().backgroundColor, css(grip).outlineColor, css(grip).backgroundColor]).toEqual(['2px', color('var(--fg-accent)'), 'rgba(0, 0, 0, 0)', NONE]);
  });

  test('the action bar says its count at the regular weight', async () => {
    await render(<TableActionBar id="bar-w" count={3} />);
    expect(css(q('#bar-w .srp-table-action-bar__count, #bar-w [class*=count]')).fontWeight).toBe('400');
  });

  test('striped shades every other data row, whether or not detail rows sit between them', async () => {
    const s = await render(<Expanding striped />);
    const shade = () => ['1', '2', '3'].map((n) => getComputedStyle(q('[data-row="' + n + '"]')).backgroundColor !== NONE);
    expect(shade()).toEqual([false, true, false]);
    await s.getByRole('button', { name: 'Details, Order 1' }).click();
    await away();
    expect(shade()).toEqual([false, true, false]);
  });

  test('Indonesian labels', async () => {
    const s = await render(<SerupaProvider labels={idLabels}><Resizing /><Expanding /></SerupaProvider>);
    await expect.element(s.getByRole('separator', { name: 'Ubah lebar kolom Name' })).toBeInTheDocument();
    await expect.element(s.getByRole('button', { name: 'Rincian Order 1' })).toBeInTheDocument();
    await expect.element(s.getByRole('columnheader', { name: 'Rincian' })).toBeInTheDocument();
  });
});

describe('Table loading and messages (GR316)', () => {
  test('busy sets aria-busy; TableLoadingRows draws a placeholder in every cell, its rows as tall as real ones in both sizes, and the wait is said once', async () => {
    function Loading(props: { size?: 'sm' | 'md'; loading: boolean }) {
      return <Table id={'tl-' + (props.size || 'md')} size={props.size} loading={props.loading} caption="Projects">
        {head()}
        {props.loading ? <TableLoadingRows columns={3} rows={4} label="Loading projects" /> : body()}
      </Table>;
    }
    const { rerender } = await render(<div style={{ width: '600px' }}><Loading loading /><Loading size="sm" loading /></div>);
    for (const id of ['tl-md', 'tl-sm']) {
      const table = el(id), rows = [...table.querySelectorAll('tbody tr')] as HTMLElement[];
      expect(table.getAttribute('aria-busy')).toBe('true');
      expect(rows.map((r) => r.children.length)).toEqual([3, 3, 3, 3]);
    }
    // One name for the whole table: the rest of the placeholders are hidden from screen readers.
    // The placeholders are hidden from screen readers; the wait is said once, after the loader's delay.
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toContain('Loading projects');
    // Once shown, no cell is a progress bar a screen reader can land on; the table's aria-busy says it's loading.
    expect(page.getByRole('progressbar').all().length).toBe(0);
    expect([...el('tl-md').querySelectorAll('tbody td > *')].every((x) => x.getAttribute('aria-hidden') === 'true')).toBe(true);
    const loadingHeights = ['tl-md', 'tl-sm'].map((id) => (el(id).querySelector('tbody tr') as HTMLElement).getBoundingClientRect().height);
    await rerender(<div style={{ width: '600px' }}><Loading loading={false} /><Loading size="sm" loading={false} /></div>);
    const realHeights = ['tl-md', 'tl-sm'].map((id) => (el(id).querySelector('tbody tr') as HTMLElement).getBoundingClientRect().height);
    expect(loadingHeights).toEqual(realHeights);
    expect(el('tl-md').hasAttribute('aria-busy')).toBe(false);
  });

  test('TableMessageRow is one cell across every column, for an empty or failed load', async () => {
    await render(<Table id="tmsg" caption="Projects">{head()}<TableBody><TableMessageRow colSpan={3} id="msg"><span role="alert">Couldn't load projects.</span><Button>Retry</Button></TableMessageRow></TableBody></Table>);
    const row = el('msg');
    expect([row.tagName, row.children.length, (row.firstElementChild as HTMLTableCellElement).colSpan]).toEqual(['TR', 1, 3]);
    expect(row.getBoundingClientRect().width).toBe((el('tmsg').querySelector('thead tr') as HTMLElement).getBoundingClientRect().width);
    await expect.element(page.getByRole('alert')).toHaveTextContent("Couldn't load projects.");
  });
});

describe('TableRow href: a ticked checkbox (GR408)', () => {
  // The row lifts its controls above the link that covers it. Lifting the checkbox's input too put it in a layer
  // of its own, over the tick drawn after it: a ticked box in a linked row was a blank blue square.
  test('the tick of a ticked box in a linked row is drawn over the box, and the box still ticks without following the link', async () => {
    const s = await render(<Table caption="Users"><TableBody>
      <TableRow id="k1" href="#ada"><TableSelectCell label="Select Ada" defaultChecked /><TableCell>Ada</TableCell></TableRow>
    </TableBody></Table>);
    const input = s.container.querySelector('input')!;
    expect(getComputedStyle(input).zIndex).toBe('auto');   // no layer of its own: the tick, after it, paints over it
    expect(getComputedStyle(input.closest('label')!).zIndex).toBe('10');   // the whole checkbox is above the row's link
    const before = location.hash;
    await userEvent.click(input);
    expect(input.checked).toBe(false);
    expect(location.hash).toBe(before);
  });
});

describe('Table: Fit to content (Audit 5 CMP-05)', () => {
  const fit = async (column: string) => {
    await userEvent.click(page.getByRole('separator', { name: `Resize ${column} column` }));
    await userEvent.click(page.getByRole('button', { name: 'Fit to content' }));
  };
  test('a wide column of short text shrinks to it, rather than keeping the handle\'s reach', async () => {
    await render(<div style={{ width: 600 }}><Table caption="Users" layout="fixed">
      <TableHead><TableRow><TableHeaderCell id="fw" resizable width={300} minWidth={40} maxWidth={500}>Ab</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell>Cd</TableCell><TableCell>Admin</TableCell></TableRow></TableBody>
    </Table></div>);
    await fit('Ab');
    await expect.poll(() => el('fw').getBoundingClientRect().width).toBeLessThan(150);
  });
  test('a row with a cell across two columns still has its cells counted by column', async () => {
    await render(<div style={{ width: 900 }}><Table caption="Plan" layout="fixed">
      <TableHead><TableRow><TableHeaderCell>A</TableHeaderCell><TableHeaderCell>B</TableHeaderCell><TableHeaderCell id="fc" resizable width={80} minWidth={40} maxWidth={600}>C</TableHeaderCell></TableRow></TableHead>
      <TableBody><TableRow><TableCell colSpan={2}>x</TableCell><TableCell><span id="long">Maximiliana Wolfeschlegelsteinhausen</span></TableCell></TableRow></TableBody>
    </Table></div>);
    await fit('C');
    await expect.poll(() => el('long').getBoundingClientRect().height).toBeLessThan(30);
  });
});

describe('Table: the 18 December audit, run 3', () => {

  test('Narrower pressed down to minWidth moves focus to the next button in the panel, not the page', async () => {
    await render(
      <div style={{ width: 600 }}>
        <Table caption="Team" layout="fixed">
          <TableHead><TableRow><TableHeaderCell resizable width={110} minWidth={100} maxWidth={300}>Name</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell></TableRow></TableHead>
          <TableBody><TableRow><TableCell>Ana</TableCell><TableCell>Admin</TableCell></TableRow></TableBody>
        </Table>
      </div>,
    );
    (page.getByRole('separator', { name: /Name/ }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    const narrower = page.getByRole('button', { name: 'Narrower' }).element() as HTMLButtonElement;
    await userEvent.click(narrower);
    await expect.poll(() => narrower.disabled).toBe(true);
    expect(document.activeElement?.textContent).toBe('Wider');
  });

  test('TableActionBar: a slow "Select all" leaves focus where the reader moved it meanwhile', async () => {
    const ui = (count: number) => <SerupaProvider locale="en-US"><TableActionBar count={count} total={10} onSelectAll={() => {}} onClear={() => {}} /><button type="button" id="elsewhere">Elsewhere</button></SerupaProvider>;
    const { rerender } = await render(ui(2));
    await userEvent.click(page.getByRole('button', { name: /Select all 10/ }));
    el('elsewhere').focus();
    await rerender(ui(10));
    expect(document.activeElement?.id).toBe('elsewhere');
  });

  test('TableColumnsMenu counts a required column as shown, so the last optional one can still be hidden', async () => {
    await render(<TableColumnsMenu columns={[{ id: 'name', label: 'Name', visible: false, required: true }, { id: 'role', label: 'Role', visible: true }]} onColumnsChange={() => {}} />);
    await userEvent.click(page.getByRole('button', { name: 'Columns' }));
    expect((page.getByRole('checkbox', { name: 'Role' }).element() as HTMLInputElement).disabled).toBe(false);
  });
});

describe('Table (bug hunt, 19 December)', () => {
  test('TableVirtualBody updates aria-rowcount when TableFoot is added while count stays unchanged', async () => {
    const ui = (withFoot: boolean) => (
      <div style={{ height: 200 }}>
        <Table id="tv" caption="Rows">
          <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell></TableRow></TableHead>
          <TableVirtualBody count={20} renderRow={(i) => <TableRow><TableCell>Row {i}</TableCell></TableRow>} />
          {withFoot ? <TableFoot><TableRow><TableCell>Total 20</TableCell></TableRow></TableFoot> : null}
        </Table>
      </div>
    );
    const { rerender } = await render(ui(false));
    expect(el('tv').getAttribute('aria-rowcount')).toBe('21');
    await rerender(ui(true));
    expect(el('tv').getAttribute('aria-rowcount')).toBe('22');
  });

  test('TableHeaderCell resizable does not fire duplicate onWidthChange at min/max bounds', async () => {
    const changes: number[] = [];
    await render(
      <div style={{ width: 600 }}>
        <Table caption="Team" layout="fixed">
          <TableHead><TableRow><TableHeaderCell resizable width={100} minWidth={100} maxWidth={200} onWidthChange={(w) => changes.push(w)}>Name</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell></TableRow></TableHead>
          <TableBody><TableRow><TableCell>Ana</TableCell><TableCell>Admin</TableCell></TableRow></TableBody>
        </Table>
      </div>
    );
    const sep = page.getByRole('separator', { name: /Name/ }).element() as HTMLElement;
    sep.focus();
    await userEvent.keyboard('{ArrowLeft}{Home}');
    expect(changes).toEqual([]);
  });

  test('TableActionBar does not steal focus when count reaches total externally after a rejected Select all click', async () => {
    const ui = (count: number) => <SerupaProvider locale="en-US"><TableActionBar count={count} total={10} onSelectAll={() => {}} onClear={() => {}} /></SerupaProvider>;
    const { rerender } = await render(ui(2));
    await userEvent.click(page.getByRole('button', { name: /Select all 10/ }));
    (document.activeElement as HTMLElement | null)?.blur?.();
    await rerender(ui(10));
    expect(document.activeElement).toBe(document.body);
  });

  test('TableRow with href and cells wrapped in a Fragment still renders a link', async () => {
    await render(
      <Table caption="Links">
        <TableBody>
          <TableRow href="#item-1">
            <>
              <TableCell>Alpha</TableCell>
              <TableCell>Beta</TableCell>
            </>
          </TableRow>
        </TableBody>
      </Table>
    );
    await expect.element(page.getByRole('link', { name: 'Alpha' })).toHaveAttribute('href', '#item-1');
  });
});

describe('hunt s2', () => {
  test('hunt: a number cell writes every digit it is given, not the value rounded to three decimals', async () => {
    await render(<SerupaProvider locale="en-US"><Table caption="Rates"><TableBody><TableRow><TableCell id="rate">{0.00045}</TableCell><TableCell id="pi">{3.14159}</TableCell></TableRow></TableBody></Table></SerupaProvider>);
    expect([el('rate').textContent, el('pi').textContent]).toEqual(['0.00045', '3.14159']);
  });

  test('the resize handle leaves an arrow a listener before it prevented alone', async () => {
    const onWidthChange = vi.fn();
    await render(
      <div onKeyDownCapture={(e) => e.preventDefault()}>
        <Table layout="fixed" caption="Resize">
          <TableHead><TableRow><TableHeaderCell resizable width={120} onWidthChange={onWidthChange}>Name</TableHeaderCell></TableRow></TableHead>
          <TableBody><TableRow><TableCell>Alpha</TableCell></TableRow></TableBody>
        </Table>
      </div>,
    );
    const handle = document.querySelector<HTMLElement>('[role="separator"]')!;
    handle.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onWidthChange).not.toHaveBeenCalled();
  });

  test('Fit column puts every cell on one line before it measures any: one layout, not one a row', async () => {
    const rows = Array.from({ length: 20 }, (_, i) => i);
    const { container } = await render(
      <Table layout="fixed" caption="Resize">
        <TableHead><TableRow><TableHeaderCell resizable width={120}>Name</TableHeaderCell><TableHeaderCell>Val</TableHeaderCell></TableRow></TableHead>
        <TableBody>{rows.map((i) => <TableRow key={i}><TableCell>Item {i}</TableCell><TableCell>{i}</TableCell></TableRow>)}</TableBody>
      </Table>,
    );
    const cells = [...container.querySelectorAll<HTMLTableCellElement>('tbody td:first-child')];
    const orig = Range.prototype.getBoundingClientRect;
    let interleaved = 0, measured = 0;
    const spy = vi.spyOn(Range.prototype, 'getBoundingClientRect').mockImplementation(function (this: Range) {
      if (measured > 0 && cells[0]!.style.whiteSpace !== 'nowrap') interleaved++;
      measured++;
      return orig.call(this);
    });
    try { container.querySelector<HTMLElement>('[role="separator"]')!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); } finally { spy.mockRestore(); }
    expect([measured > 1, interleaved]).toEqual([true, 0]);
  });
});
