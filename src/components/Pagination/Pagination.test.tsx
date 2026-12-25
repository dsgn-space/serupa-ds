import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, press, iconPoints, disabledLook } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { IconButton } from '../IconButton/IconButton';
import { Pagination, paginationRange } from './Pagination';

// The tests that read digits say they mean en-US: with no locale, a count is in the browser's digits ("٣" in ar-EG).
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;

const el = (id: string) => document.getElementById(id) as HTMLElement;
const q = (id: string, sel: string) => el(id).querySelector(sel) as HTMLElement;
const named = (id: string, name: string) => q(id, `[aria-label="${name}"]`);
// The row as text: "(<)" a disabled arrow, "<" ">" live arrows, "[n]" the current page, "…" a gap.
const shown = (id: string) => [...el(id).querySelectorAll('li')].map((li) => {
  const e = li.firstElementChild as HTMLButtonElement | null;
  if (!e) return li.textContent;
  if (e.classList.contains('srp-pagination__arrow')) {
    const dir = li.previousElementSibling ? '>' : '<';
    return e.disabled || e.getAttribute('aria-disabled') ? `(${dir})` : dir;
  }
  return e.getAttribute('aria-current') ? `[${e.textContent}]` : e.textContent;
}).join(' ');

let errors: MockInstance<typeof console.error>;
afterEach(() => {
  expect(errors).not.toHaveBeenCalled();
  errors.mockRestore();
});
beforeEach(() => { errors = vi.spyOn(console, 'error'); });

describe('Pagination', () => {
  test('only the current page is marked current: the arrows look like the other pages, not like the page you are on', async () => {
    await render(<Pagination id="pc" count={12} page={6} onPageChange={() => {}} />);
    const marked = [...el('pc').querySelectorAll('[data-current]')];
    expect(marked.map((e) => e.getAttribute('aria-current'))).toEqual(['page']);
    const next = el('pc').querySelector('li:last-child > button')!;   // the next arrow
    expect(css(next).backgroundColor).not.toBe(css(marked[0]!).backgroundColor);
  });
  test('jump: a "Go to page" field after the pages; Enter goes to the page typed, one past the end to the last, and says it; focus stays in the field', async () => {
    const seen: number[] = [];
    await render(<EnUS><Pagination id="pj" count={400} jump onPageChange={(n) => seen.push(n)} /></EnUS>);
    const field = el('pj').querySelector('input')!;
    expect(field.labels![0]!.textContent).toBe('Go to page');
    field.focus();
    await userEvent.keyboard('120{Enter}');
    expect([seen, q('pj', '[aria-current="page"]').textContent, field.value, document.activeElement]).toEqual([[120], '120', '', field]);
    await expect.poll(() => (document.querySelector('[data-srp-announcer]') as HTMLElement).textContent).toBe('Page 120');
    await userEvent.keyboard('9999{Enter}');
    expect(seen).toEqual([120, 400]);
    await userEvent.keyboard('abc{Enter}');
    expect(seen).toEqual([120, 400]);
  });

  test('jump: reads the page in the digits the pages show, and in full width, and waits for an IME to finish', async () => {
    // The pages are in the locale's digits ("١٢" in ar-EG), so that's what people type back; a Japanese IME in
    // full-width mode types "１２". Enter that ends a composition picks the text, it doesn't go anywhere yet.
    const seen: number[] = [];
    await render(<><SerupaProvider locale="ar-EG"><Pagination id="pja" count={40} jump onPageChange={(n) => seen.push(n)} /></SerupaProvider>
      <SerupaProvider locale="ja"><Pagination id="pjj" count={40} jump onPageChange={(n) => seen.push(n)} /></SerupaProvider></>);
    const ar = el('pja').querySelector('input')!, ja = el('pjj').querySelector('input')!;
    ar.focus();
    await userEvent.keyboard('١٢{Enter}');
    ja.focus();
    await userEvent.keyboard('３');
    const ime = new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
    ja.dispatchEvent(ime);
    expect([seen, ime.defaultPrevented, ja.value]).toEqual([[12], false, '３']);
    await userEvent.keyboard('{Enter}');
    expect(seen).toEqual([12, 3]);
    await userEvent.keyboard('2.5{Enter}');
    expect(seen).toEqual([12, 3]);
    await userEvent.clear(ja);
    await userEvent.keyboard('1,000{Enter}');
    expect(seen).toEqual([12, 3, 40]);
  });

  test('jump: no field for a single page; Indonesian words under an id provider', async () => {
    await render(<><Pagination id="pj1" count={1} jump /><SerupaProvider labels={idLabels}><Pagination id="pj2" count={30} jump /></SerupaProvider></>);
    expect(el('pj1').querySelector('input')).toBeNull();
    expect(el('pj2').querySelector('input')!.labels![0]!.textContent).toBe('Ke halaman');
  });

  test('jump with getHref and no onPageChange follows the page\'s link', async () => {
    const before = location.hash;
    try {
      await render(<EnUS><Pagination id="pj3" count={50} jump getHref={(n) => '#p' + n} /></EnUS>);
      el('pj3').querySelector('input')!.focus();
      await userEvent.keyboard('7{Enter}');
      expect(location.hash).toBe('#p7');
    } finally { history.replaceState(null, '', location.pathname + location.search + before); }
  });

  test('jump with a getHref that gives a javascript: URL runs nothing: only a web page is followed', async () => {
    const w = window as unknown as { __jumpRan?: number };
    w.__jumpRan = 0;
    try {
      await render(<EnUS><Pagination id="pj4" count={50} jump getHref={(n) => 'javascript:window.__jumpRan=' + n} /></EnUS>);
      el('pj4').querySelector('input')!.focus();
      await userEvent.keyboard('7{Enter}');
      await new Promise((r) => setTimeout(r, 50));
      expect(w.__jumpRan).toBe(0);
    } finally { delete w.__jumpRan; }
  });

  test('the arrows are the icon of an icon-only Button of the same size: 14, 16 and 20px (GR420)', async () => {
    await render(<>
      {(['sm', 'md', 'lg'] as const).map((size) => <span key={size} id={'pg' + size}><Pagination size={size} count={5} /><IconButton size={size} icon="chevron_right" label="Next thing" /></span>)}
    </>);
    const sizes = (id: string) => [...el(id).querySelectorAll<HTMLElement>('[data-icon]')].map((i) => getComputedStyle(i).fontSize);
    expect([sizes('pgsm'), sizes('pgmd'), sizes('pglg')]).toEqual([['14px', '14px', '14px'], ['16px', '16px', '16px'], ['20px', '20px', '20px']]);
  });

  test('paginationRange: boundaries, siblings and … keep seven slots; short ranges show every page', () => {
    const f = (a: ReturnType<typeof paginationRange>) => a.map((x) => typeof x === 'number' ? x : '…').join(' ');
    expect([f(paginationRange(1, 10)), f(paginationRange(5, 10)), f(paginationRange(10, 10)), f(paginationRange(4, 10)), f(paginationRange(1, 5)),
      f(paginationRange(2, 1)), f(paginationRange(1, 0)), f(paginationRange(10, 20, 2, 2))]).toEqual([
      '1 2 3 4 5 … 10', '1 … 4 5 6 … 10', '1 … 6 7 8 9 10', '1 2 3 4 5 … 10', '1 2 3 4 5', '1', '', '1 2 … 8 9 10 11 12 … 19 20',
    ]);
  });

  test('page numbers are written in the digits of the locale, as Calendar writes its days, and the names say them so: "Page ٥" (WCAG 2.5.3)', async () => {
    await render(<>
      <SerupaProvider locale="ar-EG"><Pagination id="par" count={10} page={5} /></SerupaProvider>
      <SerupaProvider locale="fa"><Pagination id="pfa" count={3} page={2} /></SerupaProvider>
    </>);
    const d = (l: string, n: number) => new Intl.NumberFormat(l).format(n);
    expect(shown('par')).toBe(`< ${d('ar-EG', 1)} … ${d('ar-EG', 4)} [${d('ar-EG', 5)}] ${d('ar-EG', 6)} … ${d('ar-EG', 10)} >`);
    expect([shown('par').includes('٥'), shown('pfa')]).toEqual([true, '< ۱ [۲] ۳ >']);
    expect(named('par', 'Page ' + d('ar-EG', 5)).getAttribute('aria-current')).toBe('page');
    expect(named('pfa', 'Page ۳')).toBeTruthy();
  });

  test('a pageLabel keeps its other numbers: only the page is written in the locale\'s digits', async () => {
    await render(<SerupaProvider locale="ar-EG"><Pagination id="pl" count={12} page={1} pageLabel={(n) => 'Page ' + n + ' of 12'} /></SerupaProvider>);
    expect(named('pl', 'Page ١ of 12').getAttribute('aria-current')).toBe('page');
  });

  test('a <nav aria-label="Pagination"> with a list; ref, className and props reach the nav; buttons are named and the ellipsis is hidden', async () => {
    const ref = React.createRef<HTMLElement>();
    await render(<Pagination id="pdef" count={10} ref={ref} className="extra" data-x="y" />, { wrapper: EnUS });
    const n = el('pdef');
    expect([n.tagName, n.getAttribute('aria-label'), n.className, n.dataset.component, ref.current === n, n.dataset.x, n.firstElementChild!.tagName])
      .toEqual(['NAV', 'Pagination', 'srp-pagination extra', 'pagination', true, 'y', 'UL']);
    expect([...n.querySelectorAll('button')].map((b) => b.getAttribute('aria-label')).join())
      .toBe('Previous page,Page 1,Page 2,Page 3,Page 4,Page 5,Page 10,Next page');
    expect(q('pdef', '.srp-pagination__ellipsis').getAttribute('aria-hidden')).toBe('true');
  });

  test('uncontrolled: starts on page 1 with previous disabled; clicking a page moves there; next moves one page on', async () => {
    await render(<Pagination id="pdef" count={10} />, { wrapper: EnUS });
    expect(shown('pdef')).toBe('(<) [1] 2 3 4 5 … 10 >');
    await userEvent.click(named('pdef', 'Page 5'));
    expect(shown('pdef')).toBe('< 1 … 4 [5] 6 … 10 >');
    await userEvent.click(named('pdef', 'Next page'));
    // Settled before the second click: in Firefox, one that lands mid-update can be lost.
    await expect.poll(() => shown('pdef')).toBe('< 1 … 5 [6] 7 … 10 >');
    await userEvent.click(named('pdef', 'Next page'));
    await expect.poll(() => shown('pdef')).toBe('< 1 … 6 [7] 8 9 10 >');
  });

  test('controlled: onPageChange gets the page and the parent sets it; clicking the current page does nothing; without updating it stays on its page', async () => {
    const calls: Array<number | string> = [];
    function Controlled() {
      const [p, setP] = React.useState(5);
      return <Pagination id="pc" count={10} page={p} onPageChange={(n) => { calls.push(n); setP(n); }} />;
    }
    await render(<><Controlled /><Pagination id="pfixed" count={10} page={3} onPageChange={(n) => { calls.push('fixed' + n); }} /></>, { wrapper: EnUS });
    await userEvent.click(named('pc', 'Previous page'));
    expect(shown('pc')).toBe('< 1 2 3 [4] 5 … 10 >');
    expect(calls.join()).toBe('4');
    await userEvent.click(q('pc', '[aria-current]'));
    expect(calls.join()).toBe('4');
    await userEvent.click(named('pfixed', 'Page 4'));
    expect(shown('pfixed')).toBe('< 1 2 [3] 4 5 … 10 >');
    expect(calls.join()).toBe('4,fixed4');
  });

  test('linkAs is typed (GR276): a component that takes href passes, one that needs to (React Router\'s Link) doesn\'t', async () => {
    const HrefLink = (p: { href: string; className?: string; children?: React.ReactNode }) => <a {...p} data-mine="" />;
    const ToLink = (p: { to: string; children?: React.ReactNode }) => <a href={p.to}>{p.children}</a>;
    await render(<>
      <Pagination id="pla" count={3} page={2} getHref={(n) => '#l' + n} linkAs={HrefLink} />
      {/* @ts-expect-error Pagination passes href, never to */}
      <Pagination id="plb" count={3} page={2} getHref={(n) => '#m' + n} linkAs={ToLink} />
    </>);
    expect(document.querySelector('#pla a[data-mine][href="#l3"]')).not.toBeNull();
  });

  test('getHref: pages are links with your labels and rel prev/next; the next link at the end has no href and aria-disabled; a click follows the link and moves the page', async () => {
    await render(<Pagination id="plink" count={20} defaultPage={20} getHref={(n) => '#page-' + n} previousLabel="Newer" nextLabel="Older"
      pageLabel={(n) => 'Go to ' + n} aria-label="Results" />, { wrapper: EnUS });
    const n = el('plink');
    expect(n.getAttribute('aria-label')).toBe('Results');
    expect([...n.querySelectorAll('a')].map((a) => [a.getAttribute('aria-label'), a.getAttribute('href'), a.getAttribute('aria-disabled'), a.getAttribute('rel')].join(':')).join(' '))
      .toBe('Newer:#page-19::prev Go to 1:#page-1:: Go to 16:#page-16:: Go to 17:#page-17:: Go to 18:#page-18:: Go to 19:#page-19:: Go to 20:#page-20:: Older::true:next');
    await userEvent.click(named('plink', 'Go to 18'));
    expect(location.hash).toBe('#page-18');
    expect(shown('plink')).toContain('[18]');
    history.replaceState(null, '', location.pathname + location.search);
  });

  test('keyboard: Tab to a page and Enter picks it; keyboard focus shows a 2px ring', async () => {
    await render(<Pagination id="psm" count={3} size="sm" />, { wrapper: EnUS });
    named('psm', 'Page 1').focus();
    await userEvent.keyboard('{Tab}{Enter}');
    expect(shown('psm')).toBe('< 1 [2] 3 >');
    expect(css(named('psm', 'Page 3')).outlineStyle).toBe('none');
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(named('psm', 'Page 3'));
    expect([css(named('psm', 'Page 3')).outlineStyle, css(named('psm', 'Page 3')).outlineWidth]).toEqual(['solid', '2px']);
  });

  test('size md is 32px square, sm 24px; the current page is primary with on-primary text, semibold', async () => {
    // Also in DejaVu Sans, where Inter isn't installed (CI's runners): its "1" is 8.36px, which made a 24.36px page
    // when sm kept md's 8px sides. And with the widest digits, two of them.
    await render(<><Pagination id="pdef" count={10} /><Pagination id="psm" count={3} size="sm" /><div style={{ fontFamily: '"DejaVu Sans"' }}><Pagination id="pdv" count={3} size="sm" /><Pagination id="p88" count={88} page={88} size="sm" siblings={0} /></div></>, { wrapper: EnUS });
    const sq = (id: string, page = 'Page 1') => { const r = named(id, page).getBoundingClientRect(); return r.width + 'x' + r.height; };
    expect([sq('pdef'), sq('psm'), sq('pdv'), sq('p88', 'Page 88')]).toEqual(['32x32', '24x24', '24x24', '24x24']);
    const cur = q('pdef', '[aria-current]');
    // The page buttons ease their background for 150ms.
    await expect.poll(() => css(cur).backgroundColor).toBe(color('var(--accent)'));
    expect([css(cur).color, css(cur).fontWeight]).toEqual([color('var(--fg-on-accent)'), '600']);
  });

  test('size lg: 44px squares with 16px text, and a large page-size select, like the other large controls', async () => {
    await render(<Pagination id="plg" count={3} size="lg" total={60} pageSize={20} pageSizeOptions={[20, 50]} />, { wrapper: EnUS });
    const r = named('plg', 'Page 1').getBoundingClientRect();
    const select = el('plg').querySelector('select')!;
    expect([r.width + 'x' + r.height, css(named('plg', 'Page 1')).fontSize, Math.round(select.parentElement!.getBoundingClientRect().height)]).toEqual(['44x44', '16px', 44]);
  });

  test('arrows with nowhere to go turn disabled-text; a bad count, page, size and siblings fall back: no pages, both arrows disabled', async () => {
    // @ts-expect-error: an unknown size, as plain JavaScript could pass
    await render(<Pagination id="pbad" count={-4} defaultPage={99} size="xl" siblings={-1} />);
    const s = css(named('pbad', 'Previous page'));
    expect([disabledLook(named('pbad', 'Previous page')), s.cursor]).toEqual(['neutral', 'not-allowed']);
    expect(shown('pbad')).toBe('(<) (>)');
    expect(el('pbad').className).toBe('srp-pagination');
  });

  test('the row stays on one line: in 320px the defaults drop siblings, then boundaries, until it fits; with room again they come back (ET1)', async () => {
    const Box = ({ w }: { w: number }) => <div style={{ width: w + 'px' }}><Pagination id="fit" count={20} defaultPage={10} /></div>;
    const s = await render(<Box w={600} />, { wrapper: EnUS });
    const fits = () => { const l = q('fit', 'ul'), a = [named('fit', 'Previous page'), named('fit', 'Next page')].map((x) => x.getBoundingClientRect()); return l.scrollWidth <= l.clientWidth && a[0]!.top === a[1]!.top && a[1]!.right <= l.getBoundingClientRect().right + 0.5; };
    expect([shown('fit'), fits()]).toEqual(['< 1 … 9 [10] 11 … 20 >', true]);
    await s.rerender(<Box w={320} />);
    await vi.waitFor(() => expect(fits()).toBe(true));
    const narrow = shown('fit');
    expect(narrow).toContain('[10]');
    expect(narrow.split(' ').length).toBeLessThan(9);
    await s.rerender(<Box w={200} />);
    await vi.waitFor(() => expect(shown('fit')).toBe('< … [10] … >'));
    await s.rerender(<Box w={600} />);
    await vi.waitFor(() => expect(shown('fit')).toBe('< 1 … 9 [10] 11 … 20 >'));
    // A shrink and a grow back in the same frame, before any resize is reported, still end with the full row.
    await s.rerender(<Box w={200} />);
    await s.rerender(<Box w={600} />);
    await vi.waitFor(() => expect(shown('fit')).toBe('< 1 … 9 [10] 11 … 20 >'));
  });

  test('GR66: when web fonts load, the cuts start over and the row is measured again, though its box keeps its size', async () => {
    const wide = document.createElement('style');
    wide.textContent = '#gr66 li { padding-inline: 24px !important; }';   // stands in for a wider fallback font
    document.head.append(wide);
    await render(<div id="gr66" style={{ width: '600px' }}><Pagination id="f66" count={20} defaultPage={10} /></div>, { wrapper: EnUS });
    await vi.waitFor(() => expect(shown('f66')).not.toBe('< 1 … 9 [10] 11 … 20 >'));   // cut to fit the wide font
    wide.remove();   // the web font arrives, narrower; the box is still 600px
    document.fonts.dispatchEvent(new Event('loadingdone'));
    await vi.waitFor(() => expect(shown('f66')).toBe('< 1 … 9 [10] 11 … 20 >'));
  });

  test('right to left: the arrows point the other way', async () => {
    await render(<div dir="rtl"><Pagination id="prtl" count={3} /></div>);
    expect([...el('prtl').querySelectorAll('button [data-icon]')].map((i) => iconPoints(i)).join()).toBe('right,left');
  });

  test('Pagination tokens (--pagination-bg-current, --pagination-text-current, --pagination-size) override one pagination; the old names, state first (--pagination-current-bg), are gone since 15.0.0', async () => {
    await render(<>
      <Pagination id="ptok" count={3} style={{ '--pagination-bg-current': 'rgb(1, 2, 3)', '--pagination-text-current': 'rgb(4, 5, 6)', '--pagination-size': '40px' } as React.CSSProperties} />
      <Pagination id="ptok-old" count={3} style={{ '--pagination-current-bg': 'rgb(1, 2, 3)', '--pagination-current-text': 'rgb(4, 5, 6)' } as React.CSSProperties} />
    </>);
    const e = q('ptok', '[aria-current]'), o = q('ptok-old', '[aria-current]');
    await expect.poll(() => [css(e).backgroundColor, css(e).color].join(' / ')).toBe('rgb(1, 2, 3) / rgb(4, 5, 6)');
    expect([css(o).backgroundColor, css(o).color]).not.toContain('rgb(1, 2, 3)');
    expect(e.getBoundingClientRect().height).toBe(40);
  });

  test('contrast: pages (also on hover), the current page and the ellipsis keep 4.5:1 in every theme', async () => {
    // On page 7, as the script left it: page 1 is a plain page and there is an ellipsis.
    await render(<Pagination id="pdef" count={10} defaultPage={7} />, { wrapper: EnUS });
    const pg = named('pdef', 'Page 1'), cur = q('pdef', '[aria-current]'), ell = q('pdef', '.srp-pagination__ellipsis');
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      // Colors ease for 150ms after a theme change; wait until the current page has its new background.
      await expect.poll(() => css(cur).backgroundColor).toBe(color('var(--accent)'));
      for (const [name, fg, bg] of [['page', css(pg).color, 'var(--bg-raised)'], ['page on hover', css(pg).color, 'var(--fill-secondary)'],
        ['current', css(cur).color, css(cur).backgroundColor], ['ellipsis', css(ell).color, 'var(--bg-raised)']]) {
        const r = contrast(fg!, bg!); n++;
        if (r < 4.5) low.push(`${th} ${name} ${r.toFixed(2)}`);
      }
    }
    expect(low).toEqual([]);
    expect(n).toBe(24);
  });

  test('pressed: a page held down fills with pressed, one step past hover', async () => {
    await render(<Pagination id="pprs" count={10} defaultPage={7} />, { wrapper: EnUS });
    const pg = named('pprs', 'Page 1');
    await press(pg, () => expect.poll(() => css(pg).backgroundColor).toBe(color('var(--fill)')));
  });

  test('an arrow that reaches the first or last page hands focus to the other arrow, buttons and links alike (FJ1)', async () => {
    await render(<>
      <Pagination id="pfb" count={3} defaultPage={2} />
      <Pagination id="pfl" count={3} defaultPage={2} getHref={(n) => '#p' + n} />
    </>, { wrapper: EnUS });
    for (const id of ['pfb', 'pfl']) {
      const prev = named(id, 'Previous page'), next = named(id, 'Next page');
      next.focus();
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => [shown(id), document.activeElement === prev]).toEqual(['< 1 2 [3] (>)', true]);
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => [shown(id), document.activeElement === next]).toEqual(['(<) [1] 2 3 >', true]);
    }
  });


  // O7: with total and pageSize, which items the page shows, in the locale's digits and grouping.
  test('total and pageSize: a muted "21–30 of 245" before the pages, the last page cut to the total, one item alone, none at all; Indonesian under id-ID (O7)', async () => {
    const summary = (id: string) => el(id).querySelector('p')?.textContent;
    await render(<EnUS>
      <Pagination id="s1" count={25} page={3} total={245} pageSize={10} />
      <Pagination id="s2" count={25} page={25} total={245} pageSize={10} />
      <Pagination id="s3" count={2} page={2} total={11} pageSize={10} />
      <Pagination id="s4" count={0} total={0} pageSize={10} />
      <Pagination id="s5" count={1235} page={101} total={12345} pageSize={10} />
      <Pagination id="s6" count={25} page={3} total={245} />
    </EnUS>);
    expect(['s1', 's2', 's3', 's4', 's5', 's6'].map(summary)).toEqual(['21–30 of 245', '241–245 of 245', '11 of 11', '0 of 0', '1,001–1,010 of 12,345', undefined]);
    // Before the list, inside the nav, muted at 4.5:1.
    expect([el('s1').firstElementChild!.tagName, css(el('s1').firstElementChild).color === css(el('s1')).color]).toEqual(['P', false]);
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><Pagination id="s7" count={1235} page={101} total={12345} pageSize={10} /></SerupaProvider>);
    expect(summary('s7')).toBe('1.001–1.010 dari 12.345');
  });

  test('total and pageSize: the pages sit at the end of the row, and wrap under the summary before showing fewer (O7)', async () => {
    await render(<EnUS>
      <div style={{ width: '560px' }}><Pagination id="w1" count={25} page={3} total={245} pageSize={10} /></div>
      <div style={{ width: '300px' }}><Pagination id="w2" count={25} page={12} total={245} pageSize={10} /></div>
    </EnUS>);
    const [p1, l1] = [el('w1').querySelector('p')!, el('w1').querySelector('ul')!], last1 = l1.lastElementChild!.getBoundingClientRect();
    expect([Math.round(p1.getBoundingClientRect().top) === Math.round(l1.getBoundingClientRect().top) || p1.getBoundingClientRect().bottom > l1.getBoundingClientRect().top, Math.round(last1.right), shown('w1')])
      .toEqual([true, Math.round(el('w1').getBoundingClientRect().right), '< 1 2 [3] 4 5 … 25 >']);
    const [p2, l2] = [el('w2').querySelector('p')!, el('w2').querySelector('ul')!];
    // At 300px the summary and the full row don't fit on one line: the pages go under it, and fit.
    await expect.poll(() => l2.getBoundingClientRect().top >= p2.getBoundingClientRect().bottom).toBe(true);
    expect([l2.scrollWidth <= l2.clientWidth + 1, el('w2').scrollWidth <= 300]).toEqual([true, true]);
  });

  // O7 part 2: the page-size select.
  test('pageSizeOptions: a select labelled "Items per page" after the summary; a new size keeps the first item in view (page 5 at 10 is page 2 at 25) and calls onPageSizeChange (O7)', async () => {
    const calls: Array<[number, number]> = [];
    function App() {
      const [per, setPer] = React.useState(10);
      return <Pagination id="ps" count={Math.ceil(245 / per)} defaultPage={5} total={245} pageSize={per} pageSizeOptions={[10, 25, 50]} onPageSizeChange={(n, { page: p }) => { calls.push([n, p]); setPer(n); }} />;
    }
    await render(<App />, { wrapper: EnUS });
    const sel = el('ps').querySelector('select')!;
    expect([sel.labels?.[0]?.textContent, sel.value, [...sel.options].map((o) => o.textContent), el('ps').querySelector('p')?.textContent]).toEqual(['Items per page', '10', ['10', '25', '50'], '41–50 of 245']);
    await userEvent.selectOptions(sel, '25');
    await expect.poll(() => el('ps').querySelector('p')?.textContent).toBe('26–50 of 245');
    expect([calls, el('ps').querySelector('[aria-current="page"]')?.textContent, sel.value]).toEqual([[[25, 2]], '2', '25']);
  });

  // GR56: with justify-content: flex-end the pages that didn't fit spilled past the start edge, unmeasured and never
  // cut: at 288px Previous sat at x -99, page 1 and the ellipsis off screen, and Tab focused Previous there.
  test('total and pageSize, too narrow for every page (288px, LTR and RTL): the pages are cut to fit, none past either edge (GR56)', async () => {
    await render(<EnUS>
      <div style={{ width: '288px' }}><Pagination id="n1" count={1235} defaultPage={1000} total={12345} pageSize={10} /></div>
      <div dir="rtl" style={{ width: '288px' }}><Pagination id="n2" count={1235} defaultPage={1000} total={12345} pageSize={10} /></div>
    </EnUS>);
    for (const id of ['n1', 'n2']) {
      await expect.poll(() => { const l = el(id).querySelector('ul')!; return l.scrollWidth <= l.clientWidth + 1; }).toBe(true);
      const box = el(id).getBoundingClientRect(), items = [...el(id).querySelectorAll('li')].map((li) => li.getBoundingClientRect());
      expect([items.every((r) => r.left >= box.left - 0.5 && r.right <= box.right + 0.5), shown(id).startsWith('<'), shown(id).endsWith('>')]).toEqual([true, true, true]);
    }
  });
});

describe('Pagination before the script runs (GR62)', () => {
  test('server HTML at 320px: the row wraps rather than run off the page, and no page number breaks across lines; once mounted it fits on one line', async () => {
    const ui = <Pagination count={120} defaultPage={10} />;
    const host = document.createElement('div');
    host.style.width = '320px';
    host.innerHTML = renderToString(ui);
    document.body.append(host);
    try {
      const l = host.querySelector<HTMLElement>('ul')!, items = [...l.querySelectorAll<HTMLElement>('li > *')];
      const h = items[0]!.getBoundingClientRect().height;
      expect([l.hasAttribute('data-fit'), l.scrollWidth <= l.clientWidth + 1, items.every((i) => i.getBoundingClientRect().height === h), new Set(items.map((i) => i.offsetTop)).size > 1])
        .toEqual([false, true, true, true]);
    } finally { host.remove(); }
    await render(<div style={{ width: '320px' }} id="gr62">{ui}</div>);
    const l = document.querySelector<HTMLElement>('#gr62 ul')!, items = [...l.querySelectorAll<HTMLElement>('li > *')];
    expect([l.hasAttribute('data-fit'), l.scrollWidth <= l.clientWidth + 1, new Set(items.map((i) => i.offsetTop)).size]).toEqual([true, true, 1]);
  });
});

// Gemini's bug hunt of 24 December: each test failed on main before its fix.
describe('Pagination: Gemini, 24 December (1)', () => {
  const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
  const named = (id: string, name: string) => document.getElementById(id)!.querySelector(`[aria-label="${name}"]`) as HTMLElement;

  describe('Pagination', () => {
    test('rapid double-click on Next page in uncontrolled mode advances 1 -> 3 instead of emitting 2 twice', async () => {
      const calls: number[] = [];
      await render(<EnUS><Pagination id="pg-dbl" count={10} onPageChange={(n) => calls.push(n)} /></EnUS>);
      const next = named('pg-dbl', 'Next page') as HTMLButtonElement;
      next.click();
      next.click();
      expect(calls).toEqual([2, 3]);
    });
  });
});

// Gemini's bug hunt of 24 December: each test failed on main before its fix.
describe('Pagination: Gemini, 24 December (2)', () => {
  const el = (id: string) => document.getElementById(id) as HTMLElement;

  describe('Pagination', () => {
    test('passing aria-labelledby does not also keep aria-label="Pagination" on nav', async () => {
      await render(<><h2 id="pg-h">Search results</h2><Pagination id="pg-lbl" count={5} aria-labelledby="pg-h" /></>);
      expect(el('pg-lbl').hasAttribute('aria-label')).toBe(false);
      expect(el('pg-lbl').getAttribute('aria-labelledby')).toBe('pg-h');
    });
  });
});

describe('Pagination: Gemini, 25 December (the kind of Breadcrumb AUD-003)', () => {
  test('its list keeps role="list", as its markers are off (Safari drops a list\'s role then)', async () => {
    await render(<Pagination id="g-p" count={5} />);
    const l = document.querySelector('#g-p ul')!;
    expect([getComputedStyle(l).listStyleType, l.getAttribute('role')]).toEqual(['none', 'list']);
  });
});

describe('Pagination: Gemini, 25 December, evening', () => {
  test('AUD-002: Ctrl or ⌘ on a getHref page link or arrow opens it elsewhere and leaves this page', async () => {
    const onPageChange = vi.fn();
    await render(<Pagination id="g-mod" count={5} defaultPage={1} getHref={(n) => '#page-' + n} onPageChange={onPageChange} />, { wrapper: EnUS });
    const prevent = (e: MouseEvent) => e.preventDefault();
    document.addEventListener('click', prevent);
    try {
      named('g-mod', 'Page 3').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
      named('g-mod', 'Next page').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }));
      named('g-mod', 'Page 4').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true }));
    } finally {
      document.removeEventListener('click', prevent);
    }
    expect(onPageChange.mock.calls).toEqual([]);
    expect(named('g-mod', 'Page 1').getAttribute('aria-current')).toBe('page');
  });
});
