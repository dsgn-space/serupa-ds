import * as React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, press, withMoreContrast, disabledLook, plain } from '../../../tools/test/vitest/helpers';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { Card as SurfaceCard } from '../Card/Card';
import { Input } from '../Input/Input';
import { IconButton } from '../IconButton/IconButton';
import { page } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { List, ListItem, ListLoadingItems, ListSection, ListSelectAll } from './List';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const q = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector(sel) as T;
// A row: the link, button or div first, then the trailing span. Inside it the leading span, then the text span
// holding the title and the description.
const main = <T extends HTMLElement = HTMLElement>(id: string) => q<T>(`#${id} > :first-child`);
const titleOf = (id: string) => q(`#${id} > :first-child > span:last-child > span:first-child`);
const bg = (v: string) => { const d = document.createElement('div'); d.style.background = v; document.body.appendChild(d); const c = plain(getComputedStyle(d).backgroundColor); d.remove(); return c; };
const RouterLink = React.forwardRef<HTMLAnchorElement, { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>>(function RouterLink({ to, ...p }, ref) {
  return <a {...p} ref={ref} href={'#router' + to} data-router="" />;
});
// Clicking the links changes the page's hash; put it back after each test.
afterEach(() => { history.replaceState(null, '', location.pathname + location.search); });

function People({ r, ir }: { r?: React.Ref<HTMLUListElement>; ir?: React.Ref<HTMLLIElement> }) {
  return <div style={{ width: '420px' }}>
    <List id="ldef" ref={r} className="extra" aria-label="People">
      <ListItem id="iada" ref={ir} title="Ada Lovelace" description="ada@example.com" leading={<Avatar name="Ada Lovelace" size="sm" />} trailing={<Badge>Admin</Badge>} />
      <ListItem id="iicon" title="Report.pdf" description="2 MB" leading="description" />
      <ListItem id="ionly" title="Just a title" />
    </List>
  </div>;
}

function Card({ clicks }: { clicks: string[] }) {
  return <div style={{ width: '420px' }}>
    <List id="lcard" variant="card" as="ol">
      <ListItem id="ilink" href="#files" title="Files" description="All your files" leading="folder" trailing={<IconButton icon="more_horiz" label="More" id="more" onClick={() => clicks.push('more')} />} />
      <ListItem id="ibtn" title="Open settings" onClick={() => clicks.push('btn')} selected={false} />
      <ListItem id="isel" href="#sel" title="Selected" selected />
      <ListItem id="irouter" as={RouterLink} linkProps={{ to: '/team' }} title="Team" />
      <ListItem id="idis" href="#dis" title="Disabled" disabled />
    </List>
  </div>;
}

describe('List', () => {
  test('a <ul> without bullets or padding; ref, className and props reach it; ListItem is an <li>', async () => {
    const r = React.createRef<HTMLUListElement>(), ir = React.createRef<HTMLLIElement>();
    await render(<People r={r} ir={ir} />);
    const l = el('ldef'), s = css(l);
    expect([l.tagName, l.className, l.dataset.component, r.current === l, ir.current?.tagName, l.getAttribute('aria-label'), s.listStyleType, s.paddingLeft])
      .toEqual(['UL', 'srp-list srp-list--divided extra', 'list', true, 'LI', 'People', 'none', '0px']);
  });

  test('an item: leading avatar, a text-sm font-medium title over a text-sm description, trailing meta at the end; 12px padding', async () => {
    await render(<People />);
    const li = el('iada'), m = main('iada'), t = titleOf('iada'), tr = li.querySelector(':scope > span')!;
    const left = [m.querySelector(':scope > span:first-child')!, t, tr].map((e) => Math.round(e.getBoundingClientRect().left));
    expect([m.tagName, `${css(m).paddingTop} ${css(m).paddingLeft}`, css(t).fontSize, css(t).fontWeight, css(t.nextElementSibling).fontSize, !!m.querySelector(':scope > span:first-child > [data-component="avatar"]')])
      .toEqual(['DIV', '12px 12px', '14px', '500', '14px', true]);
    expect(Math.round(li.getBoundingClientRect().right - tr.getBoundingClientRect().right)).toBe(12);
    expect(left[0]! < left[1]! && left[1]! < left[2]!).toBe(true);
  });

  test('divided: a 1px line between items, none above the first', async () => {
    await render(<People />);
    expect([...el('ldef').children].map((li) => css(li).borderTopWidth)).toEqual(['0px', '1px', '1px']);
  });

  test('divided="inset": each line starts where the row\'s text starts and ends where its amount does', async () => {
    await render(<div style={{ width: '420px' }}><List id="linset" divided="inset" aria-label="People">
      <ListItem title="Ada Lovelace" leading={<Avatar name="Ada Lovelace" size="sm" />} />
      <ListItem title="Grace Hopper" leading={<Avatar name="Grace Hopper" size="sm" />} trailing="Owner" />
      <ListItem title="Report.pdf" leading="description" />
    </List></div>);
    const rows = [...el('linset').children] as HTMLElement[];
    expect(rows.map((li) => css(li).borderTopWidth)).toEqual(['0px', '0px', '0px']);
    const rule = (li: HTMLElement) => {
      const text = li.querySelector(':scope > :first-child > span:last-child')!, b = getComputedStyle(text, '::before'), r = li.getBoundingClientRect(), t = text.getBoundingClientRect();
      const ltr = getComputedStyle(li).direction !== 'rtl', start = ltr ? parseFloat(b.left) : r.width - parseFloat(b.right);
      return { line: b.content !== 'none' && b.borderTopWidth === '1px', start: Math.round(start), text: Math.round(ltr ? t.left - r.left : t.right - r.left), end: Math.round(r.width - (ltr ? start + parseFloat(b.width) : parseFloat(b.left))) };
    };
    expect(getComputedStyle(rows[0]!.querySelector(':scope > :first-child > span:last-child')!, '::before').content).toBe('none');
    for (const li of rows.slice(1)) { const x = rule(li); expect([x.line, x.end, x.start]).toEqual([true, 12, x.text]); }
  });

  test('on a narrow phone a field moves under its label, and a label beside a value keeps its words whole', async () => {
    const lines = (text: string) => { const r = document.createRange(); r.selectNodeContents(page.getByText(text, { exact: true }).element()); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; };
    const top = (e: Element) => e.getBoundingClientRect().top;
    const rows = (width: string) => <div style={{ width }}><List variant="card" divided="inset" aria-label="Settings">
      <ListItem title="Nickname" trailing={<div style={{ width: '176px' }}><Input aria-label="Nickname" /></div>} />
      <ListItem leading="dark_mode" title="Appearance" detail="Same as device" indicator="choose" onClick={() => {}} />
    </List></div>;
    const view = await render(rows('238px'));
    expect([lines('Nickname'), lines('Appearance')]).toEqual([1, 1]);
    const label = page.getByText('Nickname', { exact: true }).element(), field = page.getByRole('textbox', { name: 'Nickname' }).element();
    expect(top(field)).toBeGreaterThanOrEqual(label.getBoundingClientRect().bottom);
    await view.rerender(rows('480px'));
    expect(top(field)).toBeLessThan(label.getBoundingClientRect().bottom);   // side by side where there's room
  });

  test('an icon name as leading: a 20px muted icon', async () => {
    await render(<People />);
    const i = q('#iicon > :first-child > span:first-child > [data-icon]');
    expect([i.dataset.icon, css(i).fontSize]).toEqual(['description', '20px']);
  });

  test('variant card, as ol: a bordered frame with 8px corners and 16px side padding', async () => {
    await render(<Card clicks={[]} />);
    const l = el('lcard'), s = css(l);
    expect([l.tagName, s.borderTopWidth, s.borderTopLeftRadius, css(l.querySelector(':scope > li > :first-child')).paddingLeft]).toEqual(['OL', '1px', '8px', '16px']);
  });

  test('href: the main area is a link; trailing actions stay outside it (no nested controls)', async () => {
    await render(<Card clicks={[]} />);
    const m = main('ilink');
    expect([m.tagName, m.getAttribute('href'), m.contains(el('more')), m.textContent, m.querySelector<HTMLElement>('[data-icon]')?.dataset.icon]).toEqual(['A', '#files', false, 'FilesAll your files', 'folder']);
  });

  test('link and button items shade on hover; static items don\'t', async () => {
    await render(<><People /><Card clicks={[]} /></>);
    const shade = bg('var(--fill-secondary)');
    expect(plain(css(el('ilink')).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    await userEvent.hover(titleOf('ilink'));
    await expect.poll(() => plain(css(el('ilink')).backgroundColor)).toBe(shade);
    await userEvent.hover(el('iada'));
    await expect.poll(() => plain(css(el('ilink')).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    expect(plain(css(el('iada')).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  });

  test('clicking the trailing action doesn\'t follow the link; clicking the row does', async () => {
    const clicks: string[] = [];
    await render(<Card clicks={clicks} />);
    await userEvent.click(el('more'));
    expect([clicks.join(), location.hash]).toEqual(['more', '']);
    await userEvent.click(titleOf('ilink'));
    expect([clicks.join(), location.hash]).toEqual(['more', '#files']);
  });

  test('the whole row works where it lights up: a press on trailing meta ("3 days ago") follows the link or presses the button; a trailing action stays its own (GF2)', async () => {
    const clicks: string[] = [];
    await render(<div style={{ width: '420px' }}><List>
      <ListItem id="mlink" href="#doc" title="Doc" trailing={<span id="mmeta">3 days ago</span>} />
      <ListItem id="mbtn" title="Settings" onClick={() => clicks.push('row')} trailing={<span id="bmeta">Edited</span>} />
      <ListItem id="mboth" href="#both" title="Both" trailing={<><span id="cmeta">Today</span><IconButton icon="more_horiz" label="More" id="more2" onClick={() => clicks.push('more')} /></>} />
    </List></div>);
    const at = (id: string) => { const r = el(id).getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)!; };
    expect([at('mmeta').closest('a')?.getAttribute('href'), at('bmeta').closest('button')?.textContent, at('cmeta').closest('a')?.getAttribute('href'), at('more2').closest('button')?.id])
      .toEqual(['#doc', 'Settings', '#both', 'more2']);
    await userEvent.click(el('bmeta'), { force: true });
    await userEvent.click(el('more2'));
    await userEvent.click(el('mmeta'), { force: true });
    expect([clicks.join(), location.hash]).toEqual(['row,more', '#doc']);
  });

  test('onClick: the main area is a button (aria-pressed with selected), and Enter presses it', async () => {
    const clicks: string[] = [];
    await render(<Card clicks={clicks} />);
    const b = main<HTMLButtonElement>('ibtn');
    expect([b.tagName, b.type, b.getAttribute('aria-pressed')]).toEqual(['BUTTON', 'button', 'false']);
    b.focus();
    await userEvent.keyboard('{Enter}');
    expect(clicks).toEqual(['btn']);
  });

  test('keyboard focus: a 2px ring inside the row', async () => {
    await render(<Card clicks={[]} />);
    const b = main('ibtn');
    // Arrive by keyboard (Tab away and back) so it matches :focus-visible.
    b.focus();
    await userEvent.keyboard('{Tab}');
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect([document.activeElement === b, css(b).outlineStyle, css(b).outlineWidth, css(b).outlineOffset]).toEqual([true, 'solid', '2px', '-2px']);
  });

  test('selected: aria-current and on the accent tint, with no bar; more contrast draws a 2px bar at the start (GR407, GR413)', async () => {
    await render(<Card clicks={[]} />);
    const li = el('isel'), s = css(li);
    expect([li.querySelector('a')!.getAttribute('aria-current'), s.backgroundColor]).toEqual(['true', bg('var(--accent-subtle)')]);
    expect(s.boxShadow).toMatch(/\) 0px 0px 0px 0px inset$/);   // no width: nothing drawn, whatever the fill
    await withMoreContrast(() => { expect(s.boxShadow).toMatch(/\) 2px 0px 0px 0px inset$/); expect(s.boxShadow).toContain(color('var(--fg)')); });
    // Under the pointer a selected row keeps its tint: hover shades only the rows that aren't selected.
    await userEvent.hover(li);
    await expect.poll(() => css(li).backgroundColor).toBe(bg('var(--accent-subtle)'));
    await userEvent.hover(document.body, { position: { x: 880, y: 680 } });
  });

  test('an Avatar keeps its color in a selected row, resting and hovered', async () => {
    await render(<List aria-label="People">
      <ListItem id="ap" title="Ada Lovelace" leading={<Avatar id="avp" name="Ada Lovelace" size="sm" />} />
      <ListItem id="as" href="#grace" title="Grace Hopper" selected leading={<Avatar id="avs" name="Grace Hopper" size="sm" />} />
    </List>);
    const fill = (id: string) => plain(css(el(id).firstElementChild).backgroundColor);   // the Avatar's frame
    expect([fill('avp'), fill('avs')]).toEqual([bg('var(--fill-secondary)'), bg('var(--fill-secondary)')]);
    await userEvent.hover(el('as'));
    expect(fill('avs')).toBe(bg('var(--fill-secondary)'));
  });

  test('linkProps\' aria-current wins over selected\'s "true", so a nav list can mark the current page (GF3)', async () => {
    await render(<List aria-label="Pages">
      <ListItem id="gp" href="#home" title="Home" selected linkProps={{ 'aria-current': 'page' }} />
      <ListItem id="gs" href="#docs" title="Docs" selected />
      <ListItem id="gn" href="#blog" title="Blog" linkProps={{ 'aria-current': 'page' }} />
      <ListItem id="go" href="#about" title="About" />
    </List>);
    expect(['gp', 'gs', 'gn', 'go'].map((id) => el(id).querySelector('a')!.getAttribute('aria-current'))).toEqual(['page', 'true', 'page', null]);
  });

  test('as with linkProps: a router link', async () => {
    await render(<Card clicks={[]} />);
    const a = main('irouter');
    expect([a.hasAttribute('data-router'), a.getAttribute('href'), a.className]).toEqual([true, '#router/team', 'srp-list__main']);
  });

  test('disabled: no href, aria-disabled, out of the tab order, in disabled-text, clicks do nothing', async () => {
    await render(<Card clicks={[]} />);
    const a = main('idis');
    expect([a.getAttribute('href'), a.getAttribute('aria-disabled'), a.tabIndex, disabledLook(a)]).toEqual([null, 'true', -1, 'neutral']);
    await userEvent.click(titleOf('idis'));
    expect(location.hash).toBe('');
  });

  test('disabled with a router link (as, linkProps.to): still no href, so a middle or Ctrl click can\'t open it either (L8E67)', async () => {
    await render(<List><ListItem id="irdis" as={RouterLink} linkProps={{ to: '/team', 'aria-label': 'Team page' }} title="Team" disabled /></List>);
    const a = main('irdis');
    expect([a.tagName, a.getAttribute('href'), a.getAttribute('aria-disabled'), a.getAttribute('aria-label'), a.tabIndex]).toEqual(['A', null, 'true', 'Team page', -1]);
  });

  test('linkProps is typed by as (GR276): a router link\'s props, an <a>\'s by default, and data-* on either', async () => {
    await render(<List>
      <ListItem id="ity-r" as={RouterLink} linkProps={{ to: '/team', 'data-row': 'team' }} title="Team" />
      <ListItem id="ity-a" href="#a" linkProps={{ target: '_self', 'aria-current': 'page' }} title="A" />
      {/* @ts-expect-error RouterLink has no tooo */}
      <ListItem id="ity-x" as={RouterLink} linkProps={{ tooo: '/x' }} title="X" />
      {/* @ts-expect-error an <a> has no to */}
      <ListItem id="ity-y" href="#y" linkProps={{ to: '/y' }} title="Y" />
    </List>);
    expect([main('ity-r').getAttribute('href'), main('ity-r').dataset.row, main('ity-a').getAttribute('target')]).toEqual(['#router/team', 'team', '_self']);
  });

  test('divided={false}: no lines; unknown variant and as fall back to plain and ul', async () => {
    await render(<List id="lnodiv" divided={false} variant={'boxed' as never} as={'table' as never}><ListItem title="A" /><ListItem title="B" /></List>);
    const l = el('lnodiv');
    expect([l.tagName, l.className, css(l.children[1]!).borderTopWidth]).toEqual(['UL', 'srp-list', '0px']);
  });

  test('tokens (--list-padding-y, --list-title-color) override one list', async () => {
    await render(<List id="ltok" style={{ '--list-padding-y': '5px', '--list-title-color': 'rgb(1, 2, 3)' } as React.CSSProperties}><ListItem title="T" /></List>);
    expect([css(q('#ltok > li > :first-child')).paddingTop, css(q('#ltok > li > :first-child > span:last-child > span:first-child')).color]).toEqual(['5px', 'rgb(1, 2, 3)']);
  });

  test('a selected row shows on a filled, elevated or outline Card, on a muted panel and on a floating surface, as on the page, with its text at 4.5:1, in every theme', async () => {
    await render(<div style={{ width: '420px' }}>
      <SurfaceCard id="filled" variant="filled"><List aria-label="On a filled card"><ListItem id="sfill" title="Ada Lovelace" description="ada@example.com" onClick={() => {}} selected /></List></SurfaceCard>
      <div id="muted" className="bg-bg-sunken"><List aria-label="On a muted panel"><ListItem id="smuted" title="Ada Lovelace" description="ada@example.com" onClick={() => {}} selected /></List></div>
      <div id="raised" className="bg-bg-sunken"><SurfaceCard id="inner"><List aria-label="On a card on a muted panel"><ListItem id="sinner" title="Ada Lovelace" description="ada@example.com" onClick={() => {}} selected /></List></SurfaceCard></div>
      <SurfaceCard id="elev" variant="elevated"><List aria-label="On an elevated card"><ListItem id="selev" title="Ada Lovelace" description="ada@example.com" onClick={() => {}} selected /></List></SurfaceCard>
      <div id="float" className="bg-bg-raised"><List aria-label="On a floating surface"><ListItem id="sfloat" title="Ada Lovelace" description="ada@example.com" onClick={() => {}} selected /></List></div>
    </div>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const [row, under] of [['sfill', 'filled'], ['smuted', 'muted'], ['sinner', 'inner'], ['selev', 'elev'], ['sfloat', 'float']] as const) {
        const fill = css(el(row)).backgroundColor, back = css(el(under)).backgroundColor;
        if (contrast(fill, back) < 1.03) low.push(`${th} ${row}: fill ${fill} on ${back}`);
        const desc = css(titleOf(row).nextElementSibling).color;
        if (contrast(desc, fill) < 4.5) low.push(`${th} ${row}: description ${contrast(desc, fill).toFixed(2)}`);
      }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('contrast: titles and descriptions keep 4.5:1 on plain and shaded rows, the selected bar 3:1, in every theme', async () => {
    await render(<People />);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const title = css(titleOf('iada')).color, desc = css(titleOf('iada').nextElementSibling).color;
      for (const [name, fg, back, need] of [
        ['title', title, 'var(--bg-raised)', 4.5], ['description', desc, 'var(--bg-raised)', 4.5],
        ['title on a shaded row', title, 'var(--fill-secondary)', 4.5], ['description on a shaded row (text-muted-shaded)', 'var(--fg-secondary)', 'var(--fill-secondary)', 4.5],
      ] as const) {
        const r = contrast(fg, back);
        if (r < need) low.push(`${th} ${name} ${r.toFixed(2)}`);
      }
    }
    expect(low).toEqual([]);
  });

  test('pressed: a link row held down fills with pressed; holding its trailing action doesn\'t', async () => {
    await render(<><People /><Card clicks={[]} /></>);
    const row = el('ilink');
    await press(titleOf('ilink'), () => expect.poll(() => css(row).backgroundColor).toBe(color('var(--fill)')));
    await press(el('more'), () => expect.poll(() => css(row).backgroundColor).not.toBe(color('var(--fill)')));
  });

});

describe('List loading (GR316)', () => {
  test('loading sets aria-busy; ListLoadingItems rows are as tall as the rows that replace them, with or without a description, icon or Avatar, and the wait is said once', async () => {
    type Lead = 'icon' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | undefined;
    const CASES: Array<{ id: string; description: boolean; leading: Lead }> = [
      { id: 'plain', description: false, leading: undefined },
      { id: 'desc-md', description: true, leading: 'md' },
      { id: 'desc-icon', description: true, leading: 'icon' },
      { id: 'sm', description: false, leading: 'sm' },
      { id: 'xs', description: false, leading: 'xs' },
      { id: 'lg', description: true, leading: 'lg' },
      { id: 'xl', description: true, leading: 'xl' },
    ];
    function Lists(props: { loading: boolean }) {
      return <div style={{ width: '400px' }}>{CASES.map((c) => (
        <List key={c.id} id={c.id} loading={props.loading} aria-label={c.id}>
          {props.loading ? <ListLoadingItems rows={2} showDescription={c.description} leading={c.leading} label={'Loading ' + c.id} />
            : <ListItem title="Ada Lovelace" description={c.description ? 'Admin' : undefined}
              leading={c.leading === 'icon' ? 'person' : c.leading ? <Avatar name="Ada Lovelace" size={c.leading} /> : undefined} />}
        </List>
      ))}</div>;
    }
    const { rerender } = await render(<Lists loading />);
    expect(CASES.map((c) => [el(c.id).getAttribute('aria-busy'), el(c.id).children.length])).toEqual(CASES.map(() => ['true', 2]));
    // The placeholders are hidden from screen readers; each list's label is said once, after the loader's delay.
    expect(page.getByRole('progressbar').all().length).toBe(0);
    expect(CASES.every((c) => [...el(c.id).querySelectorAll('li > div > *')].every((x) => x.querySelector('[aria-hidden="true"]') || x.getAttribute('aria-hidden') === 'true'))).toBe(true);
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent || '', { timeout: 3000 }).toContain('Loading desc-md');
    const loading = CASES.map((c) => el(c.id).firstElementChild!.getBoundingClientRect().height);
    await rerender(<Lists loading={false} />);
    expect(CASES.map((c) => el(c.id).firstElementChild!.getBoundingClientRect().height)).toEqual(loading);
    expect(el('plain').hasAttribute('aria-busy')).toBe(false);
  });
});

describe('List with selectionMode', () => {
  const files = ['Budget.xlsx', 'Notes.md', 'Photo.jpg', 'Plan.pdf'];
  function Files({ log = [] as string[][], start = [] as string[], mode = 'multiple' as 'single' | 'multiple', locale = 'en-US' }) {
    const [sel, setSel] = React.useState<string[]>(start);
    const on = (x: string[]) => { log.push(x); setSel(x); };
    return (
      <SerupaProvider locale={locale} labels={locale === 'id-ID' ? idLabels : undefined}>
        <button type="button">Before</button>
        {mode === 'multiple' ? <ListSelectAll values={files.filter((f) => f !== 'Plan.pdf')} selected={sel} onSelectedChange={on} /> : null}
        <List aria-label="Files" selectionMode={mode} selected={sel} onSelectedChange={on}>
          {files.map((f) => (
            <ListItem key={f} value={f} title={f} description="2 MB" disabled={f === 'Plan.pdf'} href={f === 'Notes.md' ? '#notes' : undefined}
              trailing={<IconButton icon="more_vert" label={'More for ' + f} />} />
          ))}
        </List>
        <button type="button">After</button>
      </SerupaProvider>
    );
  }
  const row = (name: string) => page.getByRole('row', { name }).element() as HTMLElement;
  const box = (name: string) => page.getByRole('checkbox', { name }).element() as HTMLInputElement;
  const at = () => document.activeElement as HTMLElement;

  test('a grid of rows named by their titles, each with a checkbox of the same name; aria-selected and the checkbox follow what is picked', async () => {
    await render(<Files start={['Photo.jpg']} />);
    await expect.element(page.getByRole('grid', { name: 'Files' })).toBeVisible();
    const grid = page.getByRole('grid', { name: 'Files' }).element();
    expect([grid.tagName, grid.getAttribute('aria-multiselectable')]).toEqual(['DIV', 'true']);   // a <div>: a <ul> can't be a grid
    expect(page.getByRole('row').elements().map((r) => r.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true', 'false']);
    expect([box('Photo.jpg').checked, box('Budget.xlsx').checked, box('Plan.pdf').disabled]).toEqual([true, false, true]);
    expect(row('Photo.jpg').classList.contains('srp-list__item--selected')).toBe(true);
    expect(page.getByRole('gridcell').elements().length).toBe(12);
  });

  test('one Tab stop: Down and Up move between rows, Right and Left reach the checkbox, the link and the actions in a row', async () => {
    await render(<Files />);
    await userEvent.click(page.getByRole('checkbox', { name: 'Select all' }));
    await userEvent.click(page.getByRole('checkbox', { name: 'Select all' }));
    await userEvent.keyboard('{Tab}');
    expect(at()).toBe(row('Budget.xlsx'));
    await userEvent.keyboard('{ArrowDown}');
    expect(at()).toBe(row('Notes.md'));
    // Alt with an arrow is the browser's Back or Forward, not a move.
    await userEvent.keyboard('{Alt>}{ArrowDown}{ArrowRight}{/Alt}');
    expect(at()).toBe(row('Notes.md'));
    await userEvent.keyboard('{ArrowRight}');
    expect(at()).toBe(box('Notes.md'));
    await userEvent.keyboard('{ArrowRight}');
    expect(at().getAttribute('href')).toBe('#notes');
    await userEvent.keyboard('{ArrowRight}');
    expect(at().getAttribute('aria-label')).toBe('More for Notes.md');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    expect(at()).toBe(row('Notes.md'));
    await userEvent.keyboard('{End}');
    expect(at()).toBe(row('Plan.pdf'));
    await userEvent.keyboard('{Home}{Tab}');
    expect(at().textContent).toBe('After');
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(at()).toBe(row('Budget.xlsx'));
  });

  test('Space picks the focused row, Shift+Down extends the run, Ctrl+A picks every enabled row; a disabled row is never picked', async () => {
    const log: string[][] = [];
    await render(<Files log={log} />);
    row('Budget.xlsx').focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}');
    expect(log).toEqual([['Budget.xlsx'], ['Budget.xlsx', 'Notes.md'], ['Budget.xlsx', 'Notes.md', 'Photo.jpg']]);
    await userEvent.keyboard('{ArrowDown} ');
    expect(log.length).toBe(3);
    await userEvent.keyboard('{ArrowUp} ');
    expect(log.at(-1)).toEqual(['Budget.xlsx', 'Notes.md']);
    await userEvent.keyboard('{Control>}{A}{/Control}');
    expect(log.at(-1)).toEqual(['Budget.xlsx', 'Notes.md', 'Photo.jpg']);
    expect(page.getByRole('checkbox', { name: 'Select all' }).element()).toHaveProperty('checked', true);
  });

  test('a press on a row or its checkbox picks it, Shift+press picks the run; the link and the actions do their own thing', async () => {
    const log: string[][] = [];
    await render(<Files log={log} />);
    await userEvent.click(page.getByText('Budget.xlsx'));
    await userEvent.click(box('Budget.xlsx'));
    await userEvent.click(box('Notes.md'));
    await userEvent.click(page.getByText('Photo.jpg'), { modifiers: ['Shift'] });
    expect(log).toEqual([['Budget.xlsx'], [], ['Notes.md'], ['Notes.md', 'Photo.jpg']]);
    await userEvent.click(page.getByRole('button', { name: 'More for Budget.xlsx' }));
    await userEvent.click(page.getByText('Plan.pdf'));
    expect(log.length).toBe(4);
    row('Notes.md').focus();
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#notes');
    history.replaceState(null, '', location.pathname);
  });

  test('ListSelectAll is checked when every row is picked, a dash when some are, and clears them', async () => {
    await render(<Files start={['Photo.jpg']} />);
    const all = page.getByRole('checkbox', { name: 'Select all' });
    expect((all.element() as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(all);
    expect(page.getByRole('row').elements().map((r) => r.getAttribute('aria-selected'))).toEqual(['true', 'true', 'true', 'false']);
    await userEvent.click(all);
    expect(page.getByRole('row').elements().map((r) => r.getAttribute('aria-selected'))).toEqual(['false', 'false', 'false', 'false']);
  });

  test('single: no checkboxes, a press or Space picks one row and clears the other; Indonesian says "Pilih semua"', async () => {
    const log: string[][] = [];
    const r = await render(<Files mode="single" log={log} />);
    expect(page.getByRole('checkbox').elements().length).toBe(0);
    expect(page.getByRole('grid').element().hasAttribute('aria-multiselectable')).toBe(false);
    await userEvent.click(page.getByText('Budget.xlsx'));
    row('Photo.jpg').focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard(' ');
    expect(log).toEqual([['Budget.xlsx'], ['Photo.jpg'], []]);
    await r.rerender(<Files locale="id-ID" />);
    await expect.element(page.getByRole('checkbox', { name: 'Pilih semua' })).toBeInTheDocument();
  });

  test('right to left, Left moves into the row', async () => {
    await render(<div dir="rtl"><Files /></div>);
    await expect.element(page.getByRole('row', { name: 'Budget.xlsx' })).toBeVisible();
    row('Budget.xlsx').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(at()).toBe(box('Budget.xlsx'));
  });

  test('a picked row reads 4.5:1 with its focus ring 3:1 in every theme', async () => {
    await render(<Files start={['Budget.xlsx']} />);
    row('Budget.xlsx').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowUp}');
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const r = row('Budget.xlsx'), title = document.getElementById(r.getAttribute('aria-labelledby')!)!;
      expect(contrast(css(title).color, css(r).backgroundColor), th).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(r).outlineColor, css(document.body).backgroundColor), th + ' ring').toBeGreaterThanOrEqual(3);
    }
    document.documentElement.removeAttribute('data-theme');
  });
});

describe('List: quick presses (Gemini, 24 December, the kind of ToggleGroup BUG-006)', () => {
  test('two rows picked before the list redraws are both picked', async () => {
    const calls: string[][] = [];
    await render(
      <List aria-label="Files" selectionMode="multiple" onSelectedChange={(v) => calls.push(v)}>
        <ListItem value="a" title="A" />
        <ListItem value="b" title="B" />
      </List>,
    );
    const rows = [...document.querySelectorAll<HTMLElement>('[data-list-value]')];
    rows[0]!.click();
    rows[1]!.click();
    expect(calls.at(-1)).toEqual(['a', 'b']);
  });
});

describe('List: Gemini, 25 December (the kind of SaveStatus BUG-017)', () => {
  test('an empty description draws no empty line', async () => {
    await render(<List aria-label="Files"><ListItem id="g-i" title="Report" description="" /><ListItem id="g-j" title="Notes" /></List>);
    expect(el('g-i').querySelectorAll('*').length).toBe(el('g-j').querySelectorAll('*').length);
  });
});

describe('List: Gemini, 25 December, evening', () => {
  const rows = (calls: string[][]) => (
    <List aria-label="Files" selectionMode="multiple" values={['a', 'b', 'c']} onSelectedChange={(v) => calls.push(v)}>
      <ListItem value="a" title="A" />
      <ListItem value="b" title="B" disabled />
      <ListItem value="c" title="C" />
    </List>
  );
  test('BUG-006: Ctrl+A with values leaves out a disabled row it draws', async () => {
    const calls: string[][] = [];
    await render(rows(calls));
    document.querySelector<HTMLElement>('[data-list-value="a"]')!.focus();
    await userEvent.keyboard('{Control>}a{/Control}');
    expect(calls.at(-1)).toEqual(['a', 'c']);
  });
  test('BUG-010: Ctrl+Shift+A and Ctrl+Alt+A are not Select all', async () => {
    const calls: string[][] = [];
    await render(rows(calls));
    document.querySelector<HTMLElement>('[data-list-value="a"]')!.focus();
    await userEvent.keyboard('{Control>}{Shift>}a{/Shift}{/Control}{Control>}{Alt>}a{/Alt}{/Control}');
    expect(calls).toEqual([]);
  });
});

describe('List with selectionMode: the roles are ones its elements allow (docs site review)', () => {
  test('a selectable list is a grid of rows that axe allows: no grid on a <ul>, no row on an <li>', async () => {
    const { default: axe } = await import('axe-core');
    const screen = await render(<>
      <List aria-label="Files" selectionMode="multiple"><ListItem value="a" title="A" /><ListItem value="b" title="B" /></List>
      <List aria-label="Pick one" selectionMode="single"><ListItem value="c" title="C" /></List>
    </>);
    const r = await axe.run(screen.container, { runOnly: ['aria-allowed-role', 'aria-required-children', 'aria-required-parent', 'list', 'listitem'] });
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    expect(screen.getByRole('grid', { name: 'Files' }).getByRole('row').elements().length).toBe(2);
  });
});

describe('ListSection, detail and indicator', () => {
  test('detail is part of the link, read with the title and pressed with it; each indicator draws its own hidden mark', async () => {
    await render(<List aria-label="Settings">
      <ListItem title="Language" detail="English" indicator="choose" href="#lang" />
      <ListItem title="Profile" indicator="next" href="#profile" />
      <ListItem title="Help" indicator="external" href="#help" />
      <ListItem title="About" detail="" href="#about" />
    </List>);
    await expect.element(page.getByRole('link', { name: 'Language English' })).toBeVisible();
    await userEvent.click(page.getByText('English'));
    expect(location.hash).toBe('#lang');
    const marks = [...document.querySelectorAll('li [data-icon]')];
    expect([marks.length, new Set(marks.map((m) => m.innerHTML)).size, marks.every((m) => m.getAttribute('aria-hidden') === 'true')]).toEqual([3, 3, true]);
  });

  test('a section: a header with its total, over a list named by its title; ref, className and props reach the <li>', async () => {
    const ref = React.createRef<HTMLLIElement>();
    await render(<List aria-label="Transactions"><ListSection ref={ref} className="extra" data-x="y" title="October" detail="$12" headingLevel={3}><ListItem title="Metro" /><ListItem title="Mokafe" /></ListSection><ListSection title="September"><ListItem title="Heytea" /></ListSection></List>);
    expect([ref.current!.tagName, ref.current!.className, ref.current!.dataset.x]).toEqual(['LI', 'srp-list__section extra', 'y']);
    const rows = page.getByRole('list', { name: 'October', exact: true });
    expect(rows.element().children.length).toBe(2);
    await expect.element(page.getByRole('heading', { name: 'October', level: 3 })).toBeVisible();
    await expect.element(page.getByText('$12')).toBeVisible();
    expect(page.getByRole('heading', { name: 'September' }).elements().length).toBe(0);
    expect(css(rows.element().children[1]!).borderTopWidth).toBe('1px');
  });

  test('variant card: the frame goes round each section\'s rows, not the whole list', async () => {
    await render(<List id="framed" variant="card"><ListSection title="A"><ListItem title="1" /></ListSection><ListSection title="B"><ListItem title="2" /></ListSection></List>);
    const list = document.getElementById('framed')!;
    expect([css(list).borderTopWidth, ...[...list.querySelectorAll('li > [role="list"]')].map((r) => css(r).borderTopWidth)]).toEqual(['0px', '1px', '1px']);
  });

  test('selectable: rowgroups named by their titles, and the arrows, Shift runs and Ctrl+A go through every section', async () => {
    const changed = vi.fn();
    await render(<List aria-label="Files" selectionMode="multiple" onSelectedChange={changed}><ListSection title="New"><ListItem value="a" title="a" /><ListItem value="b" title="b" /></ListSection><ListSection title="Old"><ListItem value="c" title="c" /></ListSection></List>);
    await expect.element(page.getByRole('rowgroup', { name: 'Old' })).toBeVisible();
    await userEvent.click(page.getByRole('row', { name: 'b' }));
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    expect(document.activeElement!.getAttribute('data-list-value')).toBe('c');
    expect(changed.mock.calls.at(-1)).toEqual([['b', 'c']]);
    await userEvent.keyboard('{Control>}a{/Control}');
    expect(changed.mock.calls.at(-1)).toEqual([['a', 'b', 'c']]);
  });
});
