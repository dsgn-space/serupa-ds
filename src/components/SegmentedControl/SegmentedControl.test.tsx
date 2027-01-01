import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, forcedColors, press, withMotion, disabledLook } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { SegmentedControl, type SegmentedControlOption } from './SegmentedControl';

const PERIODS: SegmentedControlOption[] = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year', disabled: true }];
const el = (id: string) => document.getElementById(id) as HTMLElement;
const seg = (id: string, v: string) => el(id).querySelector<HTMLButtonElement>(`[data-value="${v}"]`)!;
const items = (id: string) => [...el(id).querySelectorAll('button')];
const checked = (id: string) => el(id).querySelector<HTMLElement>('[aria-checked=true]')?.dataset.value ?? null;
const focused = () => (document.activeElement as HTMLElement).dataset.value;
// How far the sliding selection is from the checked segment: [left, width] differences in px.
const off = (id: string) => {
  const i = el(id).querySelector(':scope > span[aria-hidden]')!.getBoundingClientRect(), c = el(id).querySelector('[aria-checked=true]')!.getBoundingClientRect();
  return [Math.round(i.left - c.left) || 0, Math.round(i.width - c.width) || 0]; // || 0: no -0
};
// Transitions still running (a theme change can cancel one and start another, so poll rather than await .finished).
const settled = () => expect.poll(() => document.getAnimations().length).toBe(0);

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); });

const Col = ({ children }: { children: React.ReactNode }) => <div style={{ width: '480px', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start' }}>{children}</div>;
const Period = ({ sref }: { sref?: React.Ref<HTMLDivElement> }) => <>
  <button id="before">Before</button>
  <SegmentedControl id="per" aria-label="Period" options={PERIODS} ref={sref} className="extra" />
  <button id="after">After</button>
</>;
function Controlled({ calls, api }: { calls: string[]; api: { set?: (v: string) => void; view?: string } }) {
  const [v, setV] = React.useState('list');
  api.set = setV; api.view = v;
  return <SegmentedControl id="ctl" aria-label="View" value={v} onValueChange={(x) => { calls.push(x); setV(x); }} name="view"
    options={[{ value: 'list', icon: 'list', label: 'List' }, { value: 'board', icon: 'view_kanban', label: 'Board' }]} />;
}

const modified = (t: Element, key = 'ArrowRight') => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });

describe('SegmentedControl', () => {
  test('a value no option has, even one named after an object\'s method ("toString"), renders with nothing selected', async () => {
    await render(<SegmentedControl id="ts" aria-label="Mode" options={[{ value: 'a', label: 'A' }]} value="toString" />);
    expect([...document.querySelectorAll('#ts [role=radio]')].map((b) => b.getAttribute('aria-checked'))).toEqual(['false']);
  });

  test('with Alt, Ctrl or ⌘ the arrow keys are left to the browser (Alt+← goes back a page) (L8E28)', async () => {
    await render(<SegmentedControl id="mk" aria-label="Period" options={PERIODS} defaultValue="day" />);
    const t = document.querySelector('#mk button') as HTMLElement;
    t.focus();
    const before = t.outerHTML;
    expect([modified(t), modified(t, 'ArrowLeft'), document.activeElement === t, t.outerHTML === before]).toEqual([[false, false, false], [false, false, false], true, true]);
  });

  test('your onKeyDown runs first, with the root as currentTarget: preventDefault() on a key keeps the selection; onFocus and onBlur fire only entering and leaving, not while arrowing between segments', async () => {
    const seen: string[] = [], targets: (EventTarget | null)[] = [];
    await render(<><SegmentedControl id="ev" aria-label="Period" options={PERIODS} defaultValue="day"
      onValueChange={(v) => seen.push('change ' + v)} onFocus={() => seen.push('focus')} onBlur={() => seen.push('blur')}
      onKeyDown={(e) => { targets.push(e.currentTarget); if (e.key === 'End') e.preventDefault(); }} /><button id="after">After</button></>);
    seg('ev', 'day').focus();
    await userEvent.keyboard('{End}');
    expect(seg('ev', 'day').getAttribute('aria-checked')).toBe('true');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.tab();
    expect([document.activeElement!.id, seen]).toEqual(['after', ['focus', 'change week', 'blur']]);
    expect(targets.length > 0 && targets.every((t) => t === el('ev'))).toBe(true);
  });

  test('a radiogroup of role="radio" buttons, the first checked by default and the only Tab stop; ref and className reach the root; md is 32px; the selection sits exactly on the checked segment', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Col><Period sref={ref} /></Col>);
    const e = el('per'), it = items('per');
    expect([e.getAttribute('role'), e.getAttribute('aria-label'), ref.current === e, e.dataset.component, e.getBoundingClientRect().height]).toEqual(['radiogroup', 'Period', true, 'segmented-control', 32]);
    expect(e.className).toMatch(/extra/);
    expect([it.map((x) => x.getAttribute('role')).join(), it.map((x) => x.getAttribute('aria-checked')).join(), it.map((x) => x.tabIndex).join(), it[3]!.disabled])
      .toEqual(['radio,radio,radio,radio', 'true,false,false,false', '0,-1,-1,-1', true]);
    await expect.poll(() => off('per')).toEqual([0, 0]);
  });

  test('the segments are 2px apart, 3px in from the track\'s edge (its padding and the 1px where its border was), and the selection still sits on its segment', async () => {
    await render(<Col><Period /></Col>);
    const e = el('per'), it = items('per'), pad = parseFloat(getComputedStyle(e).paddingLeft);
    const gaps = it.slice(1).map((b, i) => Math.round((b.getBoundingClientRect().left - it[i]!.getBoundingClientRect().right) * 100) / 100);
    expect([pad, gaps]).toEqual([3, [2, 2, 2]]);
    await expect.poll(() => off('per')).toEqual([0, 0]);
  });

  test('keys: Tab lands on the checked segment; ArrowRight selects and focuses the next, skips disabled ones and wraps; ArrowLeft back; End and Home; one Tab stop: Tab leaves from the newly checked segment', async () => {
    await render(<Col><Period /></Col>);
    el('before').focus();
    await userEvent.keyboard('{Tab}');
    const seen: Array<string | null | undefined> = [focused()];
    await userEvent.keyboard('{ArrowRight}'); seen.push(checked('per'), focused());
    await userEvent.keyboard('{ArrowRight}{ArrowRight}'); seen.push(checked('per'));
    await userEvent.keyboard('{ArrowLeft}'); seen.push(checked('per'));
    await userEvent.keyboard('{End}'); seen.push(checked('per'));
    await userEvent.keyboard('{Home}'); seen.push(checked('per'));
    expect(seen).toEqual(['day', 'week', 'week', 'day', 'month', 'month', 'day']);
    await userEvent.keyboard('{ArrowRight}{Tab}');
    expect(document.activeElement!.id).toBe('after');
    expect(items('per').map((x) => x.tabIndex).join()).toBe('-1,0,-1,-1');
  });

  test('keys: ArrowDown selects the next segment and ArrowUp the one before, as ArrowRight and ArrowLeft do, skipping disabled ones and wrapping (FH1)', async () => {
    await render(<Col><Period /></Col>);
    seg('per', 'day').focus();
    const seen: Array<string | null | undefined> = [];
    for (const k of ['{ArrowDown}', '{ArrowDown}', '{ArrowDown}', '{ArrowUp}']) { await userEvent.keyboard(k); seen.push(checked('per') + '/' + focused()); }
    expect(seen).toEqual(['week/week', 'month/month', 'day/day', 'month/month']);   // Year is disabled
  });

  test('L8E72 nothing checked that can be chosen (null, or a disabled segment): the arrows go from the focused segment, as in a native radio group', async () => {
    const seen: Array<string | null | undefined> = [];
    for (const v of [null, 'year']) {
      const { unmount } = await render(<SegmentedControl id="nc" aria-label="Period" options={PERIODS} value={v as string} onValueChange={(x) => seen.push(x)} />);
      seg('nc', 'day').focus();
      await userEvent.keyboard('{ArrowRight}');
      seg('nc', 'day').focus();
      await userEvent.keyboard('{ArrowLeft}');
      await unmount();
    }
    expect(seen).toEqual(['week', 'month', 'week', 'month']);
  });

  test('a click selects, and the selection moves to it; a disabled segment can\'t be chosen', async () => {
    await render(<Col><Period /></Col>);
    await userEvent.click(seg('per', 'month'));
    await expect.poll(() => checked('per')).toBe('month');
    // The selection slides over 200ms.
    await expect.poll(() => off('per')).toEqual([0, 0]);
    await userEvent.click(seg('per', 'year'), { force: true });
    expect(checked('per')).toBe('month');
  });

  test('in a Field: the label names the radiogroup and the hint describes it; its own aria-label still wins', async () => {
    await render(<>
      <Field label="Period" hint="Shown on the chart"><SegmentedControl data-testid="sg1" options={PERIODS} /></Field>
      <Field label="Period"><SegmentedControl data-testid="sg2" aria-label="Chart period" options={PERIODS} /></Field>
    </>);
    const root = (t: string) => document.querySelector<HTMLElement>(`[data-testid=${t}]`)!;
    const text = (ids: string | null) => (ids || '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' / ');
    expect([text(root('sg1').getAttribute('aria-labelledby')), text(root('sg1').getAttribute('aria-describedby'))]).toEqual(['Period', 'Shown on the chart']);
    expect([root('sg2').getAttribute('aria-label'), root('sg2').getAttribute('aria-labelledby')]).toEqual(['Chart period', null]);
  });

  test('ref.current.focus() and autoFocus land on the selected segment, or else the first one that isn\'t disabled; all disabled, nothing is focused', async () => {
    const sel = React.createRef<HTMLDivElement>(), none = React.createRef<HTMLDivElement>(), off = React.createRef<HTMLDivElement>();
    const later: SegmentedControlOption[] = [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B' }];
    await render(<>
      <SegmentedControl id="sfa" aria-label="Period" options={PERIODS} defaultValue="week" autoFocus />
      <SegmentedControl id="sfr" ref={sel} aria-label="Period" options={PERIODS} defaultValue="month" />
      <SegmentedControl id="sfn" ref={none} aria-label="Period" options={later} defaultValue="a" />
      <SegmentedControl id="sfd" ref={off} aria-label="Period" options={PERIODS} disabled />
    </>);
    await expect.poll(() => document.activeElement).toBe(seg('sfa', 'week'));
    expect(el('sfa').hasAttribute('autofocus')).toBe(false);
    sel.current!.focus();
    expect(document.activeElement).toBe(seg('sfr', 'month'));
    none.current!.focus();
    expect(document.activeElement).toBe(seg('sfn', 'b'));
    off.current!.focus();
    expect(document.activeElement).toBe(seg('sfn', 'b'));
    expect(sel.current).toBe(el('sfr'));
  });

  test('forced colors: the checked segment\'s text is HighlightText on the Highlight selection, kept as is (no backplate hides it), also on hover', async () => {
    await render(<SegmentedControl id="hc" aria-label="Period" options={PERIODS} />);
    const day = seg('hc', 'day');
    const r = await forcedColors(async (active) => {
      if (!active) return null;
      const label = css(day).color;
      // The segment paints nothing itself, so its label sits on the Highlight indicator; hovering it keeps HighlightText.
      await userEvent.hover(day);
      await new Promise((go) => setTimeout(go, 200));
      return [css(day).forcedColorAdjust, css(seg('hc', 'week')).forcedColorAdjust, css(day).backgroundColor, css(day).color === label];
    });
    if (r) expect(r).toEqual(['none', 'auto', 'rgba(0, 0, 0, 0)', true]);
  });

  test('controlled: onValueChange once (not again for the same segment); the hidden input follows; icons show before labels; a new value from outside moves the selection', async () => {
    const calls: string[] = [], api: { set?: (v: string) => void; view?: string } = {};
    await render(<Col><Controlled calls={calls} api={api} /></Col>);
    await userEvent.click(seg('ctl', 'board'));
    await userEvent.click(seg('ctl', 'board'));
    const hidden = el('ctl').querySelector<HTMLInputElement>('input[type=hidden]')!;
    expect([calls.join(), api.view, hidden.name + '=' + hidden.value, (seg('ctl', 'board').querySelector<HTMLElement>('[data-icon]'))?.dataset.icon])
      .toEqual(['board', 'board', 'view=board', 'view_kanban']);
    api.set!('list');
    await expect.poll(() => checked('ctl')).toBe('list');
    await expect.poll(() => off('ctl')[0]).toBe(0);
  });

  test('icon-only, sm: 24px tall, 24px-wide segments (centers 24px apart, WCAG 2.5.8) named by aria-label, defaultValue chosen; md stays square at 26px', async () => {
    await render(<Col><SegmentedControl id="ico" aria-label="Align" size="sm" defaultValue="c" options={[
      { value: 'l', icon: 'format_align_left', 'aria-label': 'Left' }, { value: 'c', icon: 'format_align_center', 'aria-label': 'Center' }, { value: 'r', icon: 'format_align_right', 'aria-label': 'Right' },
    ]} /></Col>);
    const it = items('ico');
    expect([el('ico').getBoundingClientRect().height, it.map((x) => x.getAttribute('aria-label')).join(), it.map((x) => Math.round(x.getBoundingClientRect().width)).join(), Math.round(it[0]!.getBoundingClientRect().height), checked('ico')])
      .toEqual([24, 'Left,Center,Right', '24,24,24', 18, 'c']);
    const centers = it.map((x) => { const r = x.getBoundingClientRect(); return r.left + r.width / 2; });
    expect(Math.round(centers[1]! - centers[0]!)).toBeGreaterThanOrEqual(24);
    // The selection sits exactly on the checked segment.
    const ind = el('ico').querySelector(':scope > span[aria-hidden]')!.getBoundingClientRect(), c = it[1]!.getBoundingClientRect();
    expect([Math.round(ind.left), Math.round(ind.width)]).toEqual([Math.round(c.left), Math.round(c.width)]);
    await render(<SegmentedControl id="icomd" aria-label="Align" options={[{ value: 'l', icon: 'format_align_left', 'aria-label': 'Left' }, { value: 'r', icon: 'format_align_right', 'aria-label': 'Right' }]} />);
    expect(items('icomd').map((x) => Math.round(x.getBoundingClientRect().width)).join()).toBe('26,26');
  });

  test('lg: 44px tall like a lg Input or Button, 16px label padding, a base-size label and 38px-square icon-only segments', async () => {
    await render(<Col>
      <SegmentedControl id="lg" aria-label="Period" size="lg" options={PERIODS.slice(0, 2)} />
      <SegmentedControl id="lgi" aria-label="Align" size="lg" options={[{ value: 'l', icon: 'format_align_left', 'aria-label': 'Left' }, { value: 'r', icon: 'format_align_right', 'aria-label': 'Right' }]} />
    </Col>);
    const it = items('lg')[0]!;
    expect([el('lg').getBoundingClientRect().height, el('lg').dataset.size, css(it).paddingLeft, css(el('lg')).fontSize, items('lgi').map((x) => Math.round(x.getBoundingClientRect().width)).join()])
      .toEqual([44, 'lg', '16px', '16px', '38,38']);
  });

  test('fullWidth with a label too long for its equal share: the segments share by content instead, still filling the width, so "Kisi" gives its spare room to the long ones; wide enough, equal again (GR50)', async () => {
    const opts = [{ value: 'list', label: 'Daftar lengkap' }, { value: 'grid', label: 'Kisi' }, { value: 'map', label: 'Peta lokasi toko' }, { value: 'cal', label: 'Kalender' }];
    let setW: (w: number) => void = () => {};
    // 326: 320 and the 6px of gaps between the four segments.
    function Box() { const [w, set] = React.useState(326); setW = set; return <div style={{ width: w + 'px' }}><SegmentedControl id="fit" aria-label="View" fullWidth options={opts} defaultValue="list" /></div>; }
    await render(<Box />);
    const widths = () => items('fit').map((b) => Math.round(b.getBoundingClientRect().width));
    const whole = (v: string) => { const l = seg('fit', v).firstElementChild as HTMLElement; return l.scrollWidth <= l.clientWidth; };
    await expect.poll(() => whole('cal')).toBe(true);
    const w = widths();
    expect([whole('grid'), w[1]! < w[0]!, Math.abs(w.reduce((a, b) => a + b, 0) + 3 * parseFloat(css(el('fit')).columnGap) - el('fit').clientWidth) <= 6]).toEqual([true, true, true]);
    setW(900);
    await expect.poll(() => new Set(widths()).size).toBe(1);
  });

  test('fullWidth: fills its container with equal segments; disabled: every segment disabled and out of the Tab order, in disabled-text', async () => {
    await render(<Col>
      <div style={{ width: '300px' }}><SegmentedControl id="full" aria-label="Full" fullWidth options={PERIODS.slice(0, 3)} /></div>
      <SegmentedControl id="dis" aria-label="Dis" disabled options={PERIODS.slice(0, 2)} />
    </Col>);
    expect(el('full').getBoundingClientRect().width).toBe(300);
    expect(new Set(items('full').map((x) => Math.round(x.getBoundingClientRect().width))).size).toBe(1);
    expect([el('dis').getAttribute('aria-disabled'), items('dis').every((x) => x.disabled && x.tabIndex === -1), disabledLook(items('dis')[0]!)]).toEqual(['true', true, 'neutral']);
  });

  test('long labels in 320px: the segments share the width by content, so short labels stay whole and the long one gives way, its full label as its title; the selection still sits on its segment (EU1)', async () => {
    const opts: SegmentedControlOption[] = [{ value: 'n', label: 'Notifications' }, { value: 'i', label: 'Internationalisation-preferences' }, { value: 's', label: 'Security' }];
    await render(<div style={{ width: '320px' }}><SegmentedControl id="lg" aria-label="Settings" options={opts} defaultValue="s" /><SegmentedControl id="ok" aria-label="Period" options={PERIODS} /></div>);
    const label = (v: string) => seg('lg', v).lastElementChild as HTMLElement;
    const whole = (v: string) => label(v).scrollWidth <= label(v).clientWidth;
    await expect.poll(() => seg('lg', 'i').title).toBe('Internationalisation-preferences');
    expect([Math.round(el('lg').getBoundingClientRect().width) <= 320, whole('n'), whole('s'), whole('i'), seg('lg', 'n').title, seg('lg', 's').title])
      .toEqual([true, true, true, false, '', '']);
    // The selection follows the last layout change (a late font can still move the columns), so poll for it.
    await expect.poll(() => off('lg')).toEqual([0, 0]);
    // Room to spare: no label cut, no title, and the control as wide as its segments need.
    const l = items('ok').map((b) => b.lastElementChild as HTMLElement);
    expect([l.every((x) => x.scrollWidth <= x.clientWidth), items('ok').every((b) => !b.title), Math.round(el('ok').getBoundingClientRect().width) < 320]).toEqual([true, true, true]);
  });

  test('right-to-left: segments run right to left and ArrowLeft goes to the next one', async () => {
    await render(<Col><div dir="rtl"><SegmentedControl id="rtl" aria-label="RTL" options={PERIODS.slice(0, 3)} /></div></Col>);
    seg('rtl', 'day').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(seg('rtl', 'day').getBoundingClientRect().left).toBeGreaterThan(seg('rtl', 'week').getBoundingClientRect().left);
    expect(checked('rtl')).toBe('week');
    await expect.poll(() => off('rtl')[0]).toBe(0);
  });

  test('the page\'s direction flipped after it mounts: the indicator stays under the selected segment', async () => {
    await render(<Col><div id="flip" dir="ltr"><SegmentedControl id="dirflip" aria-label="Period" options={PERIODS.slice(0, 3)} defaultValue="day" /></div></Col>);
    await expect.poll(() => off('dirflip')).toEqual([0, 0]);
    el('flip').setAttribute('dir', 'rtl');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(off('dirflip')).toEqual([0, 0]);
    el('flip').setAttribute('dir', 'ltr');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(off('dirflip')).toEqual([0, 0]);
  });

  test('disabled, the selected segment keeps the faint outline it has at rest: turning a control off never makes its edge darker', async () => {
    await render(<><Period /><SegmentedControl id="off" aria-label="Period" options={PERIODS} defaultValue="day" disabled /></>);
    const edge = (id: string) => css(el(id).querySelector(':scope > span[aria-hidden]')).borderTopColor;
    expect([edge('off'), edge('per')]).toEqual([color('var(--border-subtle)'), color('var(--border-subtle)')]);
  });

  test('contrast: the outline is a faint hairline (border-subtle, soft on the page by design, 3:1 with more contrast), labels 4.5:1, in every theme', async () => {
    await render(<Col><Period /></Col>);
    const e = el('per'), indi = e.querySelector(':scope > span[aria-hidden]')!;
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      // Colors ease after a theme change; read the end state.
      for (const x of [e, ...e.querySelectorAll('*')]) void css(x).color;
      await settled();
      const bg = css(e).backgroundColor;
      const pairs: Array<[string, string, string, number]> = [
        ['label on bg', css(seg('per', 'day')).color, bg, 4.5],
        ['selected label', css(e.querySelector('[aria-checked=true]')).color, css(indi).backgroundColor, 4.5],
        ['selection outline on bg, soft by design', css(indi).borderTopColor, bg, 1.2],
      ];
      for (const [k, fg, on, min] of pairs) { const r = contrast(fg, on); n++; if (r < min) low.push(`${th} ${k} ${r.toFixed(2)}`); }
    }
    expect(low).toEqual([]);
    expect(n).toBe(18);
    // The track has no border (fill-secondary, as Slider's and Progress's).
    expect(css(e).borderTopWidth).toBe('0px');
    document.documentElement.setAttribute('data-contrast', 'more');
    try {
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        void css(e).color; await settled();
        // A label beside the selection sits on the track: 4.5:1 on it with more contrast too.
        const other = [...e.querySelectorAll('button')].find((b) => b.getAttribute('aria-checked') !== 'true' && b.getAttribute('aria-pressed') !== 'true')!;
        const t = contrast(css(other).color, css(e).backgroundColor, 'var(--bg-raised)');
        if (t < 4.5) low.push(`more contrast, ${th} label ${t.toFixed(2)}`);
      }
    } finally { document.documentElement.removeAttribute('data-contrast'); }
    expect(low).toEqual([]);
  });

  test('--segmented-control-bg overrides one control', async () => {
    await render(<SegmentedControl id="tok" aria-label="Tok" options={PERIODS.slice(0, 2)} style={{ '--segmented-control-bg': 'rgb(1, 2, 3)' } as React.CSSProperties} />);
    expect(css(el('tok')).backgroundColor).toBe('rgb(1, 2, 3)');
  });

  test('readOnly: aria-readonly on the group; a click and the arrows move focus but not the selection; the form still gets the value', async () => {
    const calls: string[] = [];
    await render(<form id="ro-form"><SegmentedControl id="ro" aria-label="Period" options={PERIODS} defaultValue="week" readOnly name="p" onValueChange={(v) => { calls.push(v); }} /></form>);
    expect([el('ro').getAttribute('aria-readonly'), el('ro').hasAttribute('readonly'), items('ro').map((b) => b.tabIndex)]).toEqual(['true', false, [-1, 0, -1, -1]]);
    await userEvent.click(seg('ro', 'day'));
    expect([checked('ro'), focused()]).toEqual(['week', 'day']);
    seg('ro', 'week').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect([checked('ro'), focused()]).toEqual(['week', 'month']);
    await userEvent.keyboard('{ArrowRight}{End}');
    expect([checked('ro'), focused(), calls]).toEqual(['week', 'month', []]);
    expect(new FormData(el('ro-form') as HTMLFormElement).get('p')).toBe('week');
  });

  test('invalid (going in 22.0.0) and required: aria-invalid and aria-required on the group, and a danger outline that keeps 3:1 on the page in every theme', async () => {
    await render(<SegmentedControl id="bad" aria-label="Period" options={PERIODS} invalid required />);
    expect([el('bad').getAttribute('aria-invalid'), el('bad').getAttribute('aria-required'), el('bad').hasAttribute('invalid'), el('bad').hasAttribute('required')]).toEqual(['true', 'true', false, false]);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const r = contrast(/rgba?\([^)]*\)/.exec(css(el('bad')).boxShadow)![0], 'var(--bg-raised)'); if (r < 3) low.push(`${th}: ${r.toFixed(2)}`);
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('in a Field, which stretches what it holds, the track is as wide as its segments; fullWidth still fills it', async () => {
    await render(<div style={{ width: 600 }}><Field label="Period"><SegmentedControl id="own-w" options={PERIODS} /></Field><Field label="Whole"><SegmentedControl id="full-w" options={PERIODS} fullWidth /></Field></div>);
    const items = [...el('own-w').querySelectorAll('[role=radio]')], last = items.at(-1)!.getBoundingClientRect(), box = el('own-w').getBoundingClientRect();
    expect([box.right - last.right < 8, Math.round(el('full-w').getBoundingClientRect().width)]).toEqual([true, 600]);
  });

  test('in a Field with required and an error: aria-invalid and aria-required on the group, no red edge (the message says it), and no invalid attribute or React warning', async () => {
    const warned: unknown[] = [], warn = console.error;
    console.error = (...a: unknown[]) => { warned.push(a[0]); };
    try {
      await render(<Field label="Period" required error="Pick one"><SegmentedControl id="fs" aria-label="Period" options={PERIODS} /></Field>);
    } finally { console.error = warn; }
    expect([el('fs').getAttribute('aria-invalid'), el('fs').getAttribute('aria-required'), el('fs').hasAttribute('invalid')]).toEqual(['true', 'true', false]);
    expect(warned.filter((w) => /invalid|required/i.test(String(w)))).toEqual([]);
    expect(css(el('fs')).boxShadow).toBe('none');
  });

  test('pressed: a held segment takes the hover text, with no fill, and stays full size; not when read-only (ED1)', async () => {
    await render(<><SegmentedControl id="sp" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board' }]} defaultValue="a" />
      <SegmentedControl id="sr" aria-label="Locked" readOnly options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board' }]} defaultValue="a" /></>);
    const seg = (id: string) => el(id).querySelectorAll('button')[1]!;
    const look = (id: string) => [css(seg(id)).backgroundColor, css(seg(id)).color, css(seg(id)).scale.replace('none', '1')];
    const rest = look('sr');
    const held = await press(seg('sp'), () => look('sp'));
    expect(held).toEqual([rest[0], color('var(--fg)'), '1']);
    expect(await press(seg('sr'), () => look('sr'))).toEqual(rest);
  });
  test('the selected segment shows no pressed state: a press on it changes nothing, so it keeps its look', async () => {
    await render(<SegmentedControl id="ss" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board' }]} defaultValue="a" />);
    const sel = el('ss').querySelectorAll('button')[0]!;
    const look = () => [css(sel).backgroundColor, css(sel).color];
    const rest = look();
    expect(await press(sel, look)).toEqual(rest);
  });

  test('the track is fill-secondary, as Slider\'s and Progress\'s, in every theme, and in a dark theme the selected segment is solid zinc-500, with its text at 4.5:1', async () => {
    await render(<SegmentedControl id="tc" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board' }]} defaultValue="a" />);
    const got: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      if (css(el('tc')).backgroundColor !== color('var(--fill-secondary)')) got.push(`${th} track ${css(el('tc')).backgroundColor}`);
      if (th.endsWith('-dark')) {
        const ind = getComputedStyle(el('tc').firstElementChild!, '::after').backgroundColor === 'rgba(0, 0, 0, 0)' ? css(el('tc').firstElementChild).backgroundColor : getComputedStyle(el('tc').firstElementChild!, '::after').backgroundColor;
        if (ind !== color('var(--fill)')) got.push(`${th} indicator ${ind}`);
        const r = contrast(css(el('tc').querySelectorAll('button')[0]!).color, ind); if (r < 4.5) got.push(`${th} text ${r.toFixed(2)}`);
      }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(got).toEqual([]);
  });

  test('a segment picked by a press held as long as a finger holds it: the indicator comes to rest on the whole segment', async () => {
    await withMotion(async () => {
      await render(<SegmentedControl id="hp" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board view' }, { value: 'c', label: 'Calendar' }]} defaultValue="a" />);
      await expect.poll(async () => { await document.fonts.ready; return document.fonts.status; }).toBe('loaded');
      await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
      const ind = el('hp').firstElementChild as HTMLElement;
      for (const i of [2, 0, 1]) {
        const b = items('hp')[i]!;
        // Held until its held text color has come in, as long as a finger holds it.
        await press(b, () => expect.poll(() => css(b).color).toBe(color('var(--fg)')));
        await expect.poll(() => [b.getAttribute('aria-checked') ?? b.getAttribute('aria-pressed'), css(b).scale, ind.hasAttribute('data-slide')]).toEqual(['true', 'none', false]);
        const r = b.getBoundingClientRect(), at = ind.getBoundingClientRect();
        expect([Math.abs(at.left - r.left) < 0.6, Math.abs(at.width - r.width) < 0.6]).toEqual([true, true]);
      }
    });
  });
  test('a new choice slides the indicator itself from the last one by translate (compositor) and width, never scale, so its border and corners keep their shape between segments of different widths; it comes to rest on the segment (EG1, GL1)', async () => {
    await withMotion(async () => {
      await render(<SegmentedControl id="sl" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board view' }]} defaultValue="a" />);
      // The component measures the segments as they are when the choice is made, and this test measures them after.
      // A web font that arrives in between widens the labels (by 1 to 5px), and the slide is measured again and
      // settled early. So the fonts are in, and the control has measured them, before the click.
      await expect.poll(async () => { await document.fonts.ready; return document.fonts.status; }).toBe('loaded');
      await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
      const [a, b] = items('sl');
      const ind = el('sl').firstElementChild as HTMLElement;
      // A click from the page itself, and the transitions read as soon as React has drawn the choice (a microtask
      // later; reading them resolves the styles that start them). A driver click (userEvent) comes back after a round
      // trip, and even a frame's wait outlasted the 200ms slide on a busy runner in WebKit, leaving nothing to read.
      // One press (detail 1), as a mouse's: a click with none is a key's, which puts it there at once (KW1).
      const slides = () => document.getAnimations().filter((x): x is CSSTransition => x instanceof CSSTransition && (x.effect as KeyframeEffect).target === ind);
      b!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      for (let i = 0; i < 20 && !slides().length; i++) await Promise.resolve();
      const moves = slides();
      expect(moves.map((x) => x.transitionProperty).sort()).toEqual(['translate', 'width']);
      // It starts on the first segment (moved back by its distance, at its width) and ends on the second.
      const px = (v: unknown) => Math.round(parseFloat(String(v)) || 0);
      const kf = (prop: string) => (moves.find((x) => x.transitionProperty === prop)!.effect as KeyframeEffect).getKeyframes().map((k) => px(k[prop]));
      expect([kf('translate'), kf('width')]).toEqual([[Math.round(a!.offsetLeft - b!.offsetLeft), 0], [a!.offsetWidth, b!.offsetWidth]]);
      // Half way nothing is scaled, so the border is 1px and the corners round.
      moves.forEach((x) => { x.pause(); x.currentTime = Number(x.effect!.getComputedTiming().duration) / 2; });
      expect([css(ind).scale, css(ind).transform, css(ind).borderTopWidth]).toEqual(['none', 'none', '1px']);
      moves.forEach((x) => x.play());
      // The component settles on a timer of the transition's length, which the pause above doesn't hold back: when it
      // fires first (WebKit), taking data-slide off cancels the transitions and finished rejects with AbortError. Either
      // way the slide is over, and where it came to rest is checked below.
      await Promise.all(moves.map((x) => x.finished.catch(() => {})));
      await expect.poll(() => ind.hasAttribute('data-slide')).toBe(false);
      expect(off('sl')).toEqual([0, 0]);
    });
  });
  test('the selection looks the same while it slides as at rest: its own outline, fill and shadow, in every theme and with brand-tinted shadows (the slide drew a darker hairline and a different shadow)', async () => {
    const root = document.documentElement, got: string[] = [];
    try {
      for (const shadow of ['neutral', 'brand']) {
        root.setAttribute('data-shadow', shadow);
        for (const th of THEMES) {
          root.setAttribute('data-theme', th);
          await withMotion(async () => {
            const r = await render(<SegmentedControl id="lk" aria-label="View" options={[{ value: 'a', label: 'Day' }, { value: 'b', label: 'Week' }]} defaultValue="a" />);
            await new Promise(requestAnimationFrame);
            const ind = el('lk').firstElementChild as HTMLElement;
            // What the selection is drawn with: its own box (outline over its fill, its shadow), the layers a slide drew
            // it with before, and any filter.
            const look = () => {
              const s = css(ind), b = getComputedStyle(ind, '::before'), f = getComputedStyle(ind, '::after');
              return [s.borderTopColor, s.backgroundColor, s.boxShadow, s.filter, b.content === 'none' ? '' : b.backgroundColor, f.content === 'none' ? '' : f.backgroundColor].join(' | ');
            };
            const rest = look();
            items('lk')[1]!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
            await expect.poll(() => ind.hasAttribute('data-slide')).toBe(true);
            const moving = look();
            if (moving !== rest) got.push(`${shadow} ${th}: ${moving} sliding, ${rest} at rest`);
            await expect.poll(() => ind.hasAttribute('data-slide')).toBe(false);
            await r.unmount();
          });
        }
      }
    } finally { root.removeAttribute('data-shadow'); root.setAttribute('data-theme', 'blue-light'); }
    expect(got).toEqual([]);
  });
  test('a new choice mid-slide (clicks in quick succession) slides on from where the indicator is, rather than jumping to where the last slide was going first', async () => {
    await withMotion(async () => {
      await render(<SegmentedControl id="qs" aria-label="View" options={[{ value: 'a', label: 'Day' }, { value: 'b', label: 'Week' }, { value: 'c', label: 'Month' }]} defaultValue="a" />);
      await expect.poll(async () => { await document.fonts.ready; return document.fonts.status; }).toBe('loaded');
      await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
      const ind = el('qs').firstElementChild as HTMLElement, [, b, c] = items('qs');
      const slides = () => document.getAnimations().filter((x): x is CSSTransition => x instanceof CSSTransition && (x.effect as KeyframeEffect).target === ind);
      // Where the indicator is drawn now, as [left, right] in the control.
      const drawn = () => { const i = ind.getBoundingClientRect(), r = el('qs').getBoundingClientRect(); return [i.left - r.left, i.right - r.left]; };
      const click = (t: HTMLElement) => t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      click(c!);
      // Both slides, translate and width: Firefox can start the width one a moment after the other, and a width
      // left running then starts the next slide from wherever it had got to.
      for (let i = 0; i < 20 && slides().length < 2; i++) await Promise.resolve();
      for (let i = 0; i < 5 && slides().length < 2; i++) await new Promise(requestAnimationFrame);
      // Half way from Day to Month, held there, Week is clicked.
      slides().forEach((x) => { x.pause(); x.currentTime = Number(x.effect!.getComputedTiming().duration) / 2; });
      const mid = drawn();
      click(b!);
      for (let i = 0; i < 20 && !slides().some((x) => x.playState === 'running'); i++) await Promise.resolve();
      const next = slides().filter((x) => x.playState === 'running');
      next.forEach((x) => { x.pause(); x.currentTime = 0; });
      // It starts where it was (main jumped to Month first, about 40px on), within a pixel. Firefox has drawn the
      // right edge elsewhere: the slides, the width the style gives and the one drawn are said if it's off.
      const now = drawn(), slid = { mid, now, slides: slides().map((x) => [x.transitionProperty, x.playState, x.currentTime]), width: [getComputedStyle(ind).width, ind.getBoundingClientRect().width], style: ind.getAttribute('style') };
      expect(now.map((n, i) => Math.abs(n - mid[i]!) < 1), JSON.stringify(slid)).toEqual([true, true]);
      next.forEach((x) => x.play());
      await expect.poll(() => ind.hasAttribute('data-slide')).toBe(false);
      expect(off('qs')).toEqual([0, 0]);
    });
  });
  test('the indicator sits exactly on its segment, to the fraction of a pixel, at any text width', async () => {
    const labels = ['Board view', 'Timeline', 'Calendar views', 'Mi', 'Ünïcödé widths', 'Week', 'Agenda list', 'Quarterly'];
    await document.fonts.ready;
    // A little letter spacing, so every control is a fraction of a pixel wide on any machine: with hinted fonts the
    // labels can come out whole pixels, and a rounding bug (offsetWidth) wouldn't show.
    await render(<div style={{ letterSpacing: '0.0137em' }}>{labels.map((l, i) => <SegmentedControl key={l} id={'fr' + i} aria-label="View" options={[{ value: 'a', label: 'List ' + i }, { value: 'b', label: l }]} defaultValue="b" />)}</div>);
    // A font face these labels need first (Ünïcödé's) can arrive after the first measure and widen them; the control
    // measures again when its segments resize. Measured once the fonts are in and that's done (CI read 1 to 8px off).
    await expect.poll(async () => { await document.fonts.ready; return document.fonts.status; }).toBe('loaded');
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
    const gaps = labels.flatMap((_, i) => {
      const ind = el('fr' + i).querySelector(':scope > span[aria-hidden]')!.getBoundingClientRect(), c = el('fr' + i).querySelector('[aria-checked=true]')!.getBoundingClientRect();
      return [Math.abs(ind.left - c.left), Math.abs(ind.width - c.width)];
    });
    expect(gaps.every((g) => g < 0.02), gaps.map((g) => g.toFixed(3)).join(' ')).toBe(true);
  });
  test('inside a scaled container, the indicator still sits on its segment', async () => {
    await render(<div style={{ transform: 'scale(0.5)', transformOrigin: '0 0' }}><SegmentedControl id="sc" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board' }, { value: 'c', label: 'Timeline' }]} defaultValue="c" /></div>);
    // A web font that arrives after the first measure widens the labels, and the control measures again when its
    // segments resize (ar-EG on CI read 72.5/39 against 74.5/42.5). Measured once the fonts are in and that's done.
    await expect.poll(async () => { await document.fonts.ready; return document.fonts.status; }).toBe('loaded');
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
    const ind = el('sc').querySelector(':scope > span[aria-hidden]')!.getBoundingClientRect(), c = el('sc').querySelector('[aria-checked=true]')!.getBoundingClientRect();
    expect([Math.abs(ind.left - c.left) < 0.5, Math.abs(ind.width - c.width) < 0.5], `${ind.left}/${ind.width} against ${c.left}/${c.width}`).toEqual([true, true]);
  });
  test('from the keyboard (KW1): an arrow moves the indicator at once, with no slide', async () => {
    await withMotion(async () => {
      await render(<SegmentedControl id="sk" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board view' }]} defaultValue="a" />);
      // As in the slide test: a web font that arrives after the arrow widens the labels, and the indicator is measured
      // again a frame later, so it read a few pixels off (ar-EG on CI, [-2, -5]). The fonts are in, and the control
      // has measured them, before the key.
      await expect.poll(async () => { await document.fonts.ready; return document.fonts.status; }).toBe('loaded');
      await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
      const ind = el('sk').firstElementChild as HTMLElement;
      items('sk')[0]!.focus();
      await userEvent.keyboard('{ArrowRight}');
      const moves = document.getAnimations().filter((x) => (x.effect as KeyframeEffect).target === ind);
      expect([checked('sk'), moves.length, ind.hasAttribute('data-slide'), off('sk')]).toEqual(['b', 0, false, [0, 0]]);
    });
  });
  test('before the script runs, the selected segment carries the indicator\'s surface itself (FC1)', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToString(<SegmentedControl id="ssr" aria-label="View" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Board' }]} defaultValue="b" />);
    document.body.append(host);
    try {
      expect([el('ssr').firstElementChild!.tagName, css(seg('ssr', 'b')).backgroundColor, css(seg('ssr', 'a')).backgroundColor]).toEqual(['BUTTON', color('var(--bg-raised)'), 'rgba(0, 0, 0, 0)']);
    } finally { host.remove(); }
  });
  test('L8E85 in a Field, a level down (a row with a note after it): the label, the error (in the hint\'s place), required and disabled still reach it', async () => {
    await render(<Field label="Period" hint="Shown on the chart" error="Pick one" required disabled><div><SegmentedControl data-testid="sd1" options={PERIODS} /><span>UTC</span></div></Field>);
    const g = document.querySelector<HTMLElement>('[data-testid=sd1]')!;
    const text = (ids: string | null) => (ids || '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' / ');
    expect([text(g.getAttribute('aria-labelledby')), text(g.getAttribute('aria-describedby')), g.getAttribute('aria-invalid'), g.getAttribute('aria-required'), g.getAttribute('aria-disabled')])
      .toEqual(['Period*', 'Pick one', 'true', 'true', 'true']);   // the * is aria-hidden
    expect([...g.querySelectorAll('button')].every((b) => b.disabled)).toBe(true);
  });

  test('the selection\'s corners nest in the track\'s: its radius less the gap around it, with the default corners and with data-radius="round" (GR269)', async () => {
    const nest = (outer: Element, inner: Element) => { const o = getComputedStyle(outer), i = getComputedStyle(inner); return [parseFloat(i.borderStartStartRadius), Math.max(0, parseFloat(o.borderStartStartRadius) - (inner.getBoundingClientRect().left - outer.getBoundingClientRect().left))]; };
    await render(<div id="sn-host"><Col><Period /></Col></div>);
    const e = el('per'), first = items('per')[0]!;
    expect(nest(e, first)).toEqual([3, 3]);
    el('sn-host').setAttribute('data-radius', 'round');
    const [r, want] = nest(e, first);
    expect([r, r]).toEqual([want, 9]);
  });
});

describe('Gemini, 24 December, BUG-011', () => {
test('uncontrolled SegmentedControl clears stale hidden input when options drop selected value', async () => {
  const view = await render(
    <form id="fv-sc1-form">
      <SegmentedControl
        id="fv-sc1"
        name="period"
        aria-label="Period"
        defaultValue="week"
        options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
      />
    </form>,
  );
  expect(new FormData(document.getElementById('fv-sc1-form') as HTMLFormElement).get('period')).toBe('week');
  await view.rerender(
    <form id="fv-sc1-form">
      <SegmentedControl
        id="fv-sc1"
        name="period"
        aria-label="Period"
        defaultValue="week"
        options={[{ value: 'day', label: 'Day' }, { value: 'month', label: 'Month' }]}
      />
    </form>,
  );
  expect(new FormData(document.getElementById('fv-sc1-form') as HTMLFormElement).get('period')).not.toBe('week');
});

});

describe('Gemini, 24 December, BUG-012', () => {
test('two rapid ArrowRight keydowns before re-render advance two segments', async () => {
  const onValueChange = vi.fn();
  await render(<SegmentedControl id="fv-sc2" aria-label="Period" options={PERIODS} defaultValue={PERIODS[0]!.value} onValueChange={onValueChange} />);
  const first = items('fv-sc2')[0]!;
  first.focus();
  first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
  expect(onValueChange.mock.calls.map((c) => c[0] as string)).toEqual([PERIODS[1]!.value, PERIODS[2]!.value]);
});

});

describe('Gemini, 24 December, BUG-023', () => {
test('disabled and readOnly together should not expose aria-readonly or data-readonly', async () => {
  await render(<SegmentedControl id="fv-sc3" aria-label="View" options={PERIODS} disabled readOnly />);
  const g = el('fv-sc3');
  expect([g.hasAttribute('aria-readonly'), g.hasAttribute('data-readonly')]).toEqual([false, false]);
});

});
