import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, press, withMotion, disabledLook, fillOf, layered, plain, settled } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { Switch } from './Switch';

const el = (id: string) => document.getElementById(id) as HTMLInputElement;
// The input (track), its label and thumb, measured. The label is the text with an id that doesn't describe the input.
const box = (id: string) => {
  const i = el(id), w = i.closest('label') as HTMLElement, c = css(i), lc = css(w), ir = i.getBoundingClientRect(), th = w.querySelector('input + span')!, tr = th.getBoundingClientRect(), tx = [...w.querySelectorAll('span[id]')].find((s) => !(i.getAttribute('aria-describedby') ?? '').split(' ').includes(s.id)), xr = tx && tx.getBoundingClientRect();
  return {
    tag: i.tagName + ':' + i.type + ':' + i.getAttribute('role'), root: w.tagName, wrap: w.className, w: ir.width, h: ir.height, app: c.appearance, bg: c.backgroundColor, r: c.borderTopLeftRadius, bs: c.boxShadow,
    fs: lc.fontSize, op: lc.opacity, cur: lc.cursor, size: w.dataset.size, comp: w.dataset.component, checked: i.checked, disabled: i.matches(':disabled'), thumb: tr.width, thumbBg: css(th).backgroundColor,
    startGap: Math.round((tr.left - ir.left) * 10) / 10, endGap: Math.round((ir.right - tr.right) * 10) / 10, vGap: Math.abs((tr.top + tr.height / 2) - (ir.top + ir.height / 2)),
    mid: xr ? Math.abs((ir.top + ir.height / 2) - (xr.top + Math.min(xr.height, parseFloat(lc.lineHeight)) / 2)) : 0, labelLeft: xr ? xr.left < ir.left : null,
  };
};
const away = () => userEvent.hover(document.body, { position: { x: 800, y: 650 } });
const still = () => { const s = document.createElement('style'); s.textContent = '.srp-switch * { transition: none !important; }'; document.head.appendChild(s); return s; };

let changes: boolean[] = [];
function App(props: { iref?: React.Ref<HTMLInputElement> }) {
  const [v, set] = React.useState(false);
  return <div style={{ display: 'grid', gap: '12px', width: '380px', justifyItems: 'start' }}>
    {/* @ts-expect-error: type and role, which plain JavaScript could pass, can't be changed */}
    <Switch id="md" ref={props.iref} checked={v} onChange={(e) => { changes.push(e.target.checked); set(e.target.checked); }} name="wifi" className="extra" data-x="y" type="radio" role="button">Wi-Fi</Switch>
    <Switch id="sm" size="sm">Small</Switch>
    <Switch id="lg" size="lg" defaultChecked>Large</Switch>
    {/* @ts-expect-error: an unknown size, as plain JavaScript could pass */}
    <Switch id="bad" size="xl">Bad size</Switch>
    <Switch id="desc" description="Pause notifications at night.">Quiet hours</Switch>
    <Switch id="start" labelPlacement="start">Autoplay</Switch>
    <Switch id="bare" aria-label="Enable row" />
    <Switch id="inv" invalid>Two-step sign-in</Switch>
    <Switch id="dis" disabled>Disabled</Switch>
    <div dir="rtl"><Switch id="rtl" defaultChecked>RTL</Switch></div>
    <Field label="Backups" hint="Every night at 2 am."><Switch id="fld">Back up automatically</Switch></Field>
  </div>;
}
const setup = async (iref?: React.Ref<HTMLInputElement>) => { changes = []; await render(<App iref={iref} />); await document.fonts.ready; };

describe('Switch', () => {
  test('onCheckedChange gets the new state and the event after onChange; not while read-only or pending', async () => {
    const calls: string[] = [];
    await render(<div>
      <Switch id="occ" onChange={() => calls.push('change')} onCheckedChange={(v, { event: e }) => calls.push(v + ' ' + e.type)}>Wi-Fi</Switch>
      <Switch id="ocr" readOnly onCheckedChange={(v) => calls.push('ro ' + v)}>Locked</Switch>
      <Switch id="ocp" loading onCheckedChange={(v) => calls.push('busy ' + v)}>Saving</Switch>
    </div>);
    const sw = (id: string) => document.getElementById(id) as HTMLInputElement;
    await userEvent.click(sw('occ'));
    await userEvent.click(sw('occ'));
    await userEvent.click(sw('ocr'));
    await userEvent.click(sw('ocp'));
    expect(calls).toEqual(['change', 'true change', 'change', 'false change']);
  });

  test('a native checkbox with role="switch" (type and role can\'t be changed; no system look) in a <label class="srp-switch">; md: a 36 by 20px round track in track (the light gray Apple uses), a 16px white thumb with a small shadow and no edge, 2px from the start, centered on the label\'s first line', async () => {
    await setup();
    const s = still(), md = box('md');
    expect([md.tag, md.root, md.comp, md.app, md.w, md.h, md.bg, md.thumb, md.thumbBg, md.startGap, md.fs]).toEqual(['INPUT:checkbox:switch', 'LABEL', 'switch', 'none', 36, 20, color('var(--fill)'), 16, color('var(--white)'), 2, '14px']);
    // One pill under the thumb, as wide as it at rest, carries the shadow: no copy of the thumb beside it.
    const pill = getComputedStyle(el('md').closest('label')!.querySelector('input + span')!, '::before');
    expect([pill.width, pill.boxShadow]).toEqual(['16px', expect.stringMatching(/^rgba\(0, 0, 0, [0-9.]+\) 0px 1px/)]);
    expect(parseFloat(md.r)).toBeGreaterThanOrEqual(10);
    expect(md.vGap).toBeLessThan(0.5);
    expect(md.mid).toBeLessThan(1);
    s.remove();
  });

  test('carries the native switch attribute (Safari 18 gives a haptic tick on iOS), which a prop can\'t remove, and keeps its drawn look', async () => {
    const { container } = await render(<Switch {...({ switch: undefined } as object)}>Wi-Fi</Switch>);
    const input = container.querySelector('input')!;
    expect(input.getAttribute('switch')).toBe('');
    expect(getComputedStyle(input).appearance).toBe('none');
  });
  test('sizes: sm 28 by 16 with a 12px thumb and text-xs, lg 44 by 24 with a 20px thumb and text-base, each centered on the first line; an unknown size falls back to md', async () => {
    await setup();
    const sm = box('sm'), lg = box('lg');
    expect([sm.w, sm.h, sm.thumb, sm.fs]).toEqual([28, 16, 12, '12px']);
    expect([lg.w, lg.h, lg.thumb, lg.fs]).toEqual([44, 24, 20, '16px']);
    expect([sm.mid < 1, lg.mid < 1, box('bad').size]).toEqual([true, true, 'md']);
  });

  test('ref, name and attributes go to the <input>, className to the label; named by its label alone (not the description), or aria-label', async () => {
    const ref = React.createRef<HTMLInputElement>();
    await setup(ref);
    const i = el('md');
    expect([ref.current === i, i.closest('label')!.classList.contains('extra'), i.dataset.x, i.name]).toEqual([true, true, 'y', 'wifi']);
    expect(page.getByRole('switch', { name: 'Wi-Fi', exact: true }).elements().length).toBe(1);
    expect(page.getByRole('switch', { name: 'Quiet hours', exact: true }).elements().length).toBe(1);
    expect(page.getByRole('switch', { name: 'Enable row', exact: true }).elements().length).toBe(1);
  });

  test('a click on the label turns a controlled switch on through onChange; on: a primary track and the thumb at the end (2px in), white', async () => {
    await setup();
    await userEvent.click(document.querySelector('label.extra > span + span > span:first-child')!);
    await away();
    expect([changes.join(), el('md').checked]).toEqual(['true', true]);
    await expect.poll(() => { const b = box('md'); return [b.bg, b.endGap, b.thumbBg]; }).toEqual([color('var(--accent)'), 2, color('var(--white)')]);
    document.documentElement.setAttribute('data-theme', 'blue-dark');
    try { expect([box('md').thumbBg, css(document.querySelector('label:has(#md) input + span')).backgroundColor]).toEqual([color('var(--white)'), color('var(--white)')]); } finally { document.documentElement.setAttribute('data-theme', 'blue-light'); }
  });

  test('Space flips it from the keyboard; it is announced as a checked switch', async () => {
    await setup();
    el('sm').focus();
    await userEvent.keyboard(' ');
    expect(el('sm').checked).toBe(true);
    await expect.element(page.getByRole('switch', { name: 'Small', checked: true })).toBeInTheDocument();
  });

  test('description: a muted second line in aria-describedby', async () => {
    await setup();
    const i = el('desc'), d = i.closest('label')!.querySelector(':scope > span + span > span:last-child')!;
    expect([i.getAttribute('aria-describedby'), css(d).color]).toEqual([d.id, color('var(--fg-secondary)')]);
  });

  test('labelPlacement="start" puts the label before the track; without a label, just the track (20px tall)', async () => {
    await setup();
    const st = box('start'), bare = box('bare');
    expect([st.labelLeft, box('md').labelLeft]).toEqual([true, false]);
    expect(st.wrap).toMatch(/srp-switch--label-start/);
    expect(bare.wrap).toMatch(/srp-switch--bare/);
    expect(el('bare').closest('label')!.getBoundingClientRect().height).toBe(20);
  });

  test('right-to-left: the thumb starts on the right and ends on the left', async () => {
    await setup();
    const i = el('rtl'), t = i.nextElementSibling!;
    await expect.poll(() => t.getBoundingClientRect().left - i.getBoundingClientRect().left).toBe(2);
    expect(i.checked).toBe(true);
  });

  test('hover: off, the track takes track-hover; on, the accent at 88% opacity', async () => {
    await setup();
    await userEvent.hover(el('bad'));
    await expect.poll(() => box('bad').bg).toBe(color('var(--fill)'));
    expect(box('bad').bg).toBe(color('var(--fill)'));
    await away();
    await userEvent.hover(el('lg'));
    await expect.poll(() => box('lg').bg).toBe(color('color-mix(in srgb, var(--accent) 88%, transparent)'));
    await away();
  });

  test('keyboard focus: a 2px focus-ring outline 2px out, like Button, with a transparent gap', async () => {
    await setup();
    el('bad').focus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Tab}');
    const ring = color('var(--srp-focus-ring, var(--fg-accent))');
    const a = document.activeElement!;
    await expect.poll(() => css(a).outlineColor).toBe(ring);
    const c = css(a);
    expect([a.id, c.outlineStyle, c.outlineWidth, c.outlineOffset, box('bad').bs]).toEqual(['bad', 'solid', '2px', '2px', 'none']);
  });

  test('invalid: aria-invalid, and a 2px danger edge around the outside of the grey off track, so the track keeps its whole fill and still reads as off', async () => {
    await setup();
    await expect.poll(() => box('inv').bg).toBe(color('var(--fill)'));
    expect(css(el('inv')).boxShadow).toBe(`${color('var(--danger)')} 0px 0px 0px 2px`);
    expect(el('inv').getAttribute('aria-invalid')).toBe('true');
  });

  test('disabled: native disabled, neutral colors, not-allowed; clicks do nothing', async () => {
    await setup();
    await userEvent.click(el('dis'), { force: true });
    const d = box('dis');
    expect([d.disabled, d.op, d.cur, d.checked, disabledLook(el('dis').closest('label'))]).toEqual([true, '1', 'not-allowed', false, 'neutral']);
  });

  test('readOnly: focusable with aria-readonly; a click on the label or track and Space leave it as it was, onClick still runs, onChange doesn\'t, and an on switch is submitted', async () => {
    const onChange = vi.fn(), onClick = vi.fn();
    await render(<form id="ro-form"><Switch id="ro" name="wifi" readOnly defaultChecked onChange={onChange} onClick={onClick}>Wi-Fi</Switch><Switch id="ro2" readOnly>Bluetooth</Switch></form>);
    const lab = (id: string) => el(id).closest('label') as HTMLElement;
    expect([el('ro').getAttribute('aria-readonly'), lab('ro').className.includes('srp-switch--readonly'), css(lab('ro')).cursor]).toEqual(['true', true, 'default']);
    await userEvent.click(lab('ro'));
    await userEvent.click(el('ro2'));
    el('ro').focus();
    await userEvent.keyboard(' ');
    expect([el('ro').checked, el('ro2').checked, document.activeElement === el('ro'), onChange.mock.calls.length, onClick.mock.calls.length]).toEqual([true, false, true, 0, 2]);
    expect(new FormData(document.getElementById('ro-form') as HTMLFormElement).get('wifi')).toBe('on');
  });

  test('loading: aria-busy and a ring turning on the thumb; clicks and Space leave it, onChange doesn\'t run, it stays focusable and submitted, and the ring keeps 3:1 on the thumb on and off in every theme', async () => {
    const onChange = vi.fn();
    function Saving() {
      const [on, setOn] = React.useState(false), [busy, setBusy] = React.useState(false);
      return <form id="pd-form">
        <Switch id="pd" name="sync" checked={on} loading={busy} onChange={(e) => { onChange(); setOn(e.currentTarget.checked); setBusy(true); }}>Sync</Switch>
        <Switch id="pd-on" defaultChecked loading>Backup</Switch>
        <button type="button" id="pd-done" onClick={() => { setBusy(false); }}>Saved</button>
      </form>;
    }
    await render(<Saving />);
    const lab = (id: string) => el(id).closest('label') as HTMLElement;
    expect([el('pd').hasAttribute('aria-busy'), lab('pd').querySelector('input + span > span')]).toEqual([false, null]);
    await userEvent.click(lab('pd'));
    expect([el('pd').checked, el('pd').getAttribute('aria-busy'), el('pd').hasAttribute('aria-readonly'), css(lab('pd')).cursor, el('pd').tabIndex]).toEqual([true, 'true', false, 'progress', 0]);
    expect(withMotion(() => css(lab('pd').querySelector('input + span > span')).animationName)).toBe('srp-switch-spin');
    await userEvent.click(lab('pd'));
    el('pd').focus();
    await userEvent.keyboard(' ');
    expect([el('pd').checked, onChange.mock.calls.length, document.activeElement === el('pd')]).toEqual([true, 1, true]);
    expect(new FormData(document.getElementById('pd-form') as HTMLFormElement).get('sync')).toBe('on');
    await userEvent.click(el('pd-done'));
    expect([el('pd').hasAttribute('aria-busy'), lab('pd').querySelector('input + span > span')]).toEqual([false, null]);
    await userEvent.click(lab('pd'));
    expect(el('pd').checked).toBe(false);
    // The ring sits inside the thumb.
    const t = lab('pd-on').querySelector('input + span')!.getBoundingClientRect(), r = lab('pd-on').querySelector('input + span > span')!.getBoundingClientRect();
    expect([r.width > 0, r.left >= t.left, r.right <= t.right, r.top >= t.top, r.bottom <= t.bottom]).toEqual([true, true, true, true, true]);
    const low: string[] = [];
    function Off() { return <Switch id="pd-off" loading>Off</Switch>; }
    await render(<Off />);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const id of ['pd-on', 'pd-off']) {
        const w = lab(id), ring = css(w.querySelector('input + span > span')).borderBlockStartColor, bg = css(w.querySelector('input + span')).backgroundColor;
        const c = contrast(ring, bg); if (c < 3) low.push(`${th} ${id}: ${c.toFixed(2)}`);
      }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('icon: a check sits on the thumb only while on, in primary at 3:1 or more on the thumb in every theme, and the name stays the label', async () => {
    await render(<Switch id="ic" icon>Dark mode</Switch>);
    const box = el('ic').closest('label') as HTMLElement, thumb = box.querySelector('input + span')!;
    // The check is the thumb's only child.
    const shown = () => (thumb.firstElementChild ? css(thumb.firstElementChild).display : 'none');
    const check = () => thumb.querySelector<SVGElement>('svg');
    expect(shown()).toBe('none');
    await userEvent.click(box);
    expect(el('ic').checked).toBe(true);
    await expect.poll(shown).not.toBe('none');
    const t = thumb.getBoundingClientRect(), i = check()!.getBoundingClientRect();
    expect([i.width > 0, i.left >= t.left, i.right <= t.right, i.top >= t.top, i.bottom <= t.bottom]).toEqual([true, true, true, true, true]);
    await expect.element(page.getByRole('switch', { name: 'Dark mode' })).toBeInTheDocument();
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const c = contrast(css(check()).color, css(thumb).backgroundColor); if (c < 3) low.push(`${th}: ${c.toFixed(2)}`);
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('L8E74 loading and controlled (checked with onChange): no React warning while it waits, and it stays as it was', async () => {
    const warned: unknown[] = [], warn = console.error;
    console.error = (...a: unknown[]) => { warned.push(a[0]); };
    try { await render(<Switch id="pdc" checked loading onChange={() => {}}>Saving</Switch>); } finally { console.error = warn; }
    expect([el('pdc').checked, warned]).toEqual([true, []]);
  });

  test('readOnly and controlled (checked without onChange): no React warning, and it stays on', async () => {
    const warned: unknown[] = [], warn = console.error;
    console.error = (...a: unknown[]) => { warned.push(a[0]); };
    try { await render(<Switch id="roc" checked readOnly>Locked</Switch>); } finally { console.error = warn; }
    await userEvent.click(el('roc').closest('label') as HTMLElement);
    expect([el('roc').checked, warned]).toEqual([true, []]);
  });

  test('in a Field: labelled and described by the hint', async () => {
    await setup();
    const i = el('fld');
    expect([...i.labels!].map((l) => l.textContent).join('|')).toMatch(/Back up automatically/);
    expect(document.getElementById(i.getAttribute('aria-describedby')!)!.textContent).toBe('Every night at 2 am.');
  });

  test('the thumb slides and stretches in 100ms (motion-press: feedback for a toggle is 100ms or less, FI1), a press on it springs back over motion-release, and nothing animates with reduced motion', async () => {
    await setup();
    const dur = () => withMotion(() => css(document.querySelector('input + span')).transitionDuration + '|' + css(document.querySelector('[role=switch]')).transitionDuration);
    expect(dur()).toBe('0.1s, 0.1s, 0.3s|0.1s, 0.1s');
    if (server.browser === 'chromium') {
      const session = cdp() as unknown as { send: (method: string, params: object) => Promise<unknown> };
      await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      try { expect(dur()).toBe('0s|0s'); } finally { await session.send('Emulation.setEmulatedMedia', { features: [] }); }
    } else {
      // No media emulation outside Chromium: apply the reduced-motion rules as written, unconditionally.
      const rules = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } });
      const flat = (rs: CSSRule[]): CSSRule[] => rs.flatMap((r) => ('cssRules' in r ? [r, ...flat([...(r as CSSGroupingRule).cssRules])] : [r]));
      const rm = flat(rules).filter((r): r is CSSMediaRule => r instanceof CSSMediaRule && /prefers-reduced-motion:\s*reduce/.test(r.conditionText) && /srp-switch/.test(r.cssText));
      const s = document.createElement('style'); s.textContent = '@layer srp.components {' + rm.map((r) => [...r.cssRules].map((x) => x.cssText).join('')).join('') + '}'; document.head.appendChild(s);
      try { expect([rm.length, dur()]).toEqual([1, '0s|0s']); } finally { s.remove(); }
    }
  });

  test('flipped under the pointer, the pointer\'s tint on the track fades with it: no jump to another color in the first frame', async () => {
    await withMotion(async () => {
      await render(<Switch id="blink">Blink</Switch>);
      const i = el('blink');
      await userEvent.hover(i.closest('label') as HTMLElement);
      for (const on of [true, false]) {
        await settled();
        const tint = () => plain(css(i).getPropertyValue('--srp-switch-layer')), before = tint();
        i.click();
        const runs = i.getAnimations();
        runs.forEach((a) => { a.pause(); a.currentTime = 0; });
        expect([i.checked, runs.length > 0, tint()]).toEqual([on, true, before]);
        runs.forEach((a) => a.finish());
      }
    });
  });

  test('contrast in every theme: label and description 4.5:1; the on track on the page (not Yellow Light), thumbs on their tracks (rest and hover) and the focus ring 3:1', () => {
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const pairs: Array<[string, string, string, number]> = [['label', 'var(--fg)', 'var(--bg-raised)', 4.5], ['description', 'var(--fg-secondary)', 'var(--bg-raised)', 4.5], ['invalid edge', 'var(--danger)', 'var(--bg-raised)', 3], ['focus', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3]];
      for (const [n, fg, bg, need] of pairs) { const r = contrast(fg, bg); if (r < need) low.push(`${th} ${n} ${r.toFixed(2)}`); }
      // The on track has no edge (Diki, 4 December 2026), as the off track never had: its fill is 3:1 on the page in
      // every theme but Yellow Light (about 1.9:1), where the thumb's place says on or off, as it does for the light
      // gray off track everywhere.
      if (th !== 'yellow-light' && contrast(color('var(--accent)'), color('var(--bg-raised)')) < 3) low.push(`${th} on track`);
    }
    expect(low).toEqual([]);
  });

  test('no React warnings', async () => {
    const error = vi.spyOn(console, 'error'), warn = vi.spyOn(console, 'warn');
    await setup();
    await userEvent.click(document.querySelector('label.extra > span + span > span:first-child')!);
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    error.mockRestore(); warn.mockRestore();
  });

  test('no edge on the track, on or off, at rest, on hover or held, in every theme: just its fill', async () => {
    await render(<><Switch id="ne-off">Off</Switch><Switch id="ne-on" defaultChecked>On</Switch></>);
    const seen: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const id of ['ne-off', 'ne-on']) if (css(el(id)).boxShadow !== 'none') seen.push(`${th} ${id} rest: ${css(el(id)).boxShadow}`);
    }
    document.documentElement.removeAttribute('data-theme');
    await userEvent.hover(el('ne-on'));
    if (css(el('ne-on')).boxShadow !== 'none') seen.push('hover: ' + css(el('ne-on')).boxShadow);
    const held = await press(el('ne-on').closest('label')!, () => css(el('ne-on')).boxShadow);
    if (held !== 'none') seen.push('held: ' + held);
    expect(seen).toEqual([]);
  });

  test('the icon hides while the thumb is stretched, and comes back when it is let go', async () => {
    await render(<Switch id="ih" icon defaultChecked>Dark mode</Switch>);
    const check = () => css(el('ih').closest('label')!.querySelector('svg')).visibility;
    expect(check()).toBe('visible');
    (document.activeElement as HTMLElement | null)?.blur();
    expect(await press(el('ih').closest('label')!, check)).toBe('hidden');
    expect(check()).toBe('visible');
  });

  test('the off track is fill, translucent so it sits a step into any surface; hover lays fill-secondary over it and held lays fill, a step past hover: zinc-500 at 20% in light and 52% in dark', () => {
    const at = (th: string) => {
      document.documentElement.setAttribute('data-theme', th);
      const track = color('var(--fill)');
      return [track, layered(color('var(--fill-secondary)'), track), layered(color('var(--fill)'), track)];
    };
    const got = [at('blue-light'), at('blue-dark')];
    document.documentElement.removeAttribute('data-theme');
    expect([got[0]![0], got[1]![0]]).toEqual(['#71717a29', '#71717a85'].map(color));
    expect(got.map((g) => new Set(g).size)).toEqual([3, 3]);
  });

  test('pressed: while the row is held the track keeps the color it has under the pointer, on and off, and the thumb grows 4px wider toward the middle as one pill (its far edge stays put); not when disabled (ED1)', async () => {
    await render(<><Switch id="ps">Press me</Switch><Switch id="pk" defaultChecked>On</Switch><Switch id="pd" disabled>Off</Switch></>);
    const thumb = (id: string) => el(id).nextElementSibling as HTMLElement;
    const edges = (id: string) => { const t = thumb(id).getBoundingClientRect(), k = el(id).getBoundingClientRect(); return [Math.round(t.left - k.left), Math.round(k.right - t.right)]; };
    // How far the pill reaches past the thumb: + toward the end, - toward the start.
    const reach = (id: string) => { const t = thumb(id).getBoundingClientRect(), p = getComputedStyle(thumb(id), '::before'); return parseFloat(p.left) < 0 ? -(parseFloat(p.width) - t.width) + 'px' : (parseFloat(p.width) - t.width) + 'px'; };
    const look = (id: string) => [plain(fillOf(el(id))), css(thumb(id)).scale.replace('none', '1'), css(thumb(id)).width, reach(id), ...edges(id)];
    const rest = look('pd');
    // Each press starts with focus on the page. Under Playwright, Firefox doesn't make a label :active when the press
    // takes focus from another switch's input (it does from the page, and from its own input); that one is in the work queue.
    const fresh = () => (document.activeElement as HTMLElement | null)?.blur();
    fresh();
    expect(await press(el('ps').closest('label')!, () => look('ps'))).toEqual([plain(layered(color('var(--fill-secondary)'), color('var(--fill)'))), '1', '16px', '4px', 2, 18]);
    fresh();
    expect(await press(el('pk').closest('label')!, () => look('pk'))).toEqual([plain(color('color-mix(in srgb, var(--accent) 88%, transparent)')), '1', '16px', '-4px', 18, 2]);
    fresh();
    expect(await press(el('pd').closest('label')!, () => look('pd'))).toEqual(rest);
  });

  test('the stretch is smooth: while a press stretches the thumb and after it lets go, the thumb\'s far edge stays put frame by frame, on and off, in ltr and rtl', async () => {
    // Held in place (checked and no change), so letting go only ends the stretch and the thumb doesn't slide across.
    const still = () => {};
    await render(<><Switch id="sm" checked={false} onChange={still}>Off</Switch><Switch id="sk" checked onChange={still}>On</Switch><div dir="rtl"><Switch id="sr" checked onChange={still}>On</Switch></div></>);
    const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    // The edge away from the middle: the start edge while off, the end edge while on (the left one in rtl).
    const far = (id: string, end: boolean) => { const t = (el(id).nextElementSibling as HTMLElement).getBoundingClientRect(), k = el(id).getBoundingClientRect(); return Math.round(end ? k.right - t.right : t.left - k.left); };
    const watch = async (id: string, end: boolean) => {
      const seen = new Set<number>();
      await withMotion(async () => {
        await press(el(id).closest('label')!, async () => { for (let i = 0; i < 12; i++) { seen.add(far(id, end)); await frame(); } });
        for (let i = 0; i < 24; i++) { seen.add(far(id, end)); await frame(); }
      });
      return [id, ...seen];
    };
    expect([await watch('sm', false), await watch('sk', true), await watch('sr', false)]).toEqual([['sm', 2], ['sk', 2], ['sr', 2]]);
  });
});

describe('read-only, inside a form', () => {
  test("a click tells the form's onChange nothing, as nothing changed", async () => {
    const onChange = vi.fn();
    const screen = await render(<form onChange={onChange}><Switch readOnly>Wi-Fi</Switch></form>);
    const box = screen.getByRole('switch', { name: 'Wi-Fi' });
    await userEvent.click(box);
    box.element().focus();
    await userEvent.keyboard(' ');
    expect([onChange.mock.calls.length, (box.element() as HTMLInputElement).checked]).toEqual([0, false]);
  });
});

