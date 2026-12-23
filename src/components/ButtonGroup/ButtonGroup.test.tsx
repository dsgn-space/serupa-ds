import * as React from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, fillOf, layered } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { Menu, MenuItem } from '../Menu/Menu';
import { Tooltip } from '../Tooltip/Tooltip';
import { ButtonGroup } from './ButtonGroup';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const rects = (id: string) => [...el(id).children].map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: Math.round(r.width) }; });
const corners = (e: Element) => { const s = getComputedStyle(e); return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].join(' '); };

// Measured at rest, as the script did: no transitions or animations.
beforeAll(() => {
  const still = document.createElement('style');
  still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
  document.head.appendChild(still);
});

describe('ButtonGroup', () => {
  test('role="group" named by aria-label; ref and className reach it', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<ButtonGroup id="gatt" aria-label="View" ref={ref} className="extra"><Button variant="outline">Day</Button></ButtonGroup>);
    const e = el('gatt');
    expect([e.getAttribute('role'), e.getAttribute('aria-label'), e.className, e.dataset.component]).toEqual(['group', 'View', 'srp-button-group srp-button-group--attached extra', 'button-group']);
    expect(ref.current).toBe(e);
  });

  test('attached: the borders make one line (outline buttons side by side: the second has no first edge, so they touch); only the group\'s outer corners are rounded; a hovered button comes to the front, so its border shows whole', async () => {
    await render(<ButtonGroup id="gatt" aria-label="View">
      <Button variant="outline" id="b1">Day</Button><Button variant="outline" id="b2">Week</Button><Button variant="outline" id="b3">Month</Button>
    </ButtonGroup>);
    const r = rects('gatt');
    expect([r[1]!.l - r[0]!.r, r[2]!.l - r[1]!.r, getComputedStyle(el('b2')).borderLeftWidth, getComputedStyle(el('b1')).borderRightWidth]).toEqual([0, 0, '0px', '1px']);
    expect(['b1', 'b2', 'b3'].map((id) => corners(el(id)))).toEqual(['6px 0px 0px 6px', '0px 0px 0px 0px', '0px 6px 6px 0px']);
    await userEvent.hover(el('b2'));
    expect(['b1', 'b2'].map((id) => getComputedStyle(el(id)).zIndex)).toEqual(['auto', '10']);
  });

  test('a joined group keeps its size as its toggles turn on, off and take focus, in a row and in a column, at every size', async () => {
    const Icons = (p: { id: string; size?: 'sm' | 'md' | 'lg'; vertical?: boolean; on: readonly number[] }) => (
      <ButtonGroup id={p.id} size={p.size} orientation={p.vertical ? 'vertical' : 'horizontal'} aria-label="Style">
        {['format_bold', 'format_italic', 'format_underlined'].map((icon, i) => <ToggleButton key={icon} pressed={p.on.includes(i)} icon={icon} aria-label={icon} />)}
      </ButtonGroup>
    );
    const all = (on: readonly number[]) => <>{(['sm', 'md', 'lg'] as const).flatMap((s) => [<Icons key={s} id={'r' + s} size={s} on={on} />, <Icons key={'v' + s} id={'c' + s} size={s} vertical on={on} />])}</>;
    const sizes = () => ['rsm', 'csm', 'rmd', 'cmd', 'rlg', 'clg'].map((id) => { const r = el(id).getBoundingClientRect(); return id[0] === 'r' ? r.width : r.height; });
    const r = await render(all([]));
    const rest = sizes();
    for (const on of [[0], [1], [2], [1, 2], [0, 1, 2]]) { await r.rerender(all(on)); expect(sizes(), 'on: ' + on.join(', ')).toEqual(rest); }
    await r.rerender(all([]));
    for (const id of ['rmd', 'cmd']) { (el(id).querySelectorAll('button')[1] as HTMLElement).focus({ focusVisible: true }); expect(sizes(), id + ' focused').toEqual(rest); }
  });

  test('size: every Button, IconButton and ToggleButton in it without a size of its own takes the group\'s (sm 24, md 32, lg 44px); one with its own keeps it; none leaves them at md', async () => {
    const Group = (p: { id: string; size?: 'sm' | 'md' | 'lg' }) => (
      <ButtonGroup id={p.id} size={p.size} aria-label="Edit">
        <Button variant="secondary">Cut</Button><IconButton icon="content_copy" label="Copy" variant="secondary" /><ToggleButton>Bold</ToggleButton><Button variant="secondary" size="sm">Own</Button>
      </ButtonGroup>
    );
    await render(<><Group id="gsm" size="sm" /><Group id="gmd" size="md" /><Group id="glg" size="lg" /><Group id="gnone" /></>);
    const heights = (id: string) => [...document.getElementById(id)!.querySelectorAll('button')].map((b) => b.getBoundingClientRect().height);
    expect(['gsm', 'gmd', 'glg', 'gnone'].map(heights)).toEqual([[24, 24, 24, 24], [32, 32, 32, 24], [44, 44, 44, 24], [32, 32, 32, 24]]);
    expect(document.getElementById('glg')!.querySelector('button')!.dataset.size).toBe('lg');
  });

  test('attached={false}: 8px apart, own corners; --button-group-gap sets the gap', async () => {
    await render(<>
      <ButtonGroup id="gsp" attached={false}><Button variant="outline">Cancel</Button><Button>Save</Button></ButtonGroup>
      <ButtonGroup id="gtok" attached={false} style={{ '--button-group-gap': '13px' } as React.CSSProperties}><Button>A</Button><Button>B</Button></ButtonGroup>
    </>);
    const s = rects('gsp'), t = rects('gtok');
    expect(s[1]!.l - s[0]!.r).toBe(8);
    expect(getComputedStyle(el('gsp').lastElementChild!).borderTopLeftRadius).toBe('6px');
    expect(t[1]!.l - t[0]!.r).toBe(13);
  });

  test('vertical: stacked into one line between them, the same width, inner corners square, data-orientation="vertical"', async () => {
    await render(<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <ButtonGroup id="gv" orientation="vertical"><Button variant="outline">Top</Button><Button variant="outline">Bottom</Button></ButtonGroup>
    </div>);
    const r = rects('gv'), c = el('gv').children;
    expect([r[1]!.t - r[0]!.b, r[0]!.l === r[1]!.l, r[0]!.w === r[1]!.w]).toEqual([0, true, true]);
    expect([el('gv').dataset.orientation, getComputedStyle(c[0]!).borderBottomLeftRadius, getComputedStyle(c[1]!).borderTopRightRadius]).toEqual(['vertical', '0px', '0px']);
  });
  test('split button: a Menu trigger at the end (its menu comes after it) and a Tooltip at the start still get the outer corners', async () => {
    await render(<ButtonGroup id="gs" attached aria-label="Publish">
      <Tooltip content="Publish now"><Button id="gs1">Publish</Button></Tooltip>
      <Menu trigger={<IconButton id="gs2" variant="primary" icon="expand_more" label="More publish options" />}><MenuItem>Schedule</MenuItem></Menu>
    </ButtonGroup>);
    const r = getComputedStyle(el('gs1')).borderTopLeftRadius;
    expect(r).not.toBe('0px');
    expect(corners(el('gs1'))).toBe([r, '0px', '0px', r].join(' '));
    expect(corners(el('gs2'))).toBe(['0px', r, r, '0px'].join(' '));
    expect(el('gs2').getBoundingClientRect().left).toBeLessThan(el('gs1').getBoundingClientRect().right);   // the borders overlap
  });

  test('attached, a row wider than its container (six buttons at 320px) wraps as separate buttons, each whole, and joins again once there\'s room (EL1)', async () => {
    await page.viewport(320, 640);
    const labels = ['Bold', 'Italic', 'Underline', 'Strike', 'Code', 'Link'];
    const { rerender } = await render(<div style={{ width: '288px' }}><ButtonGroup id="gw" aria-label="Format">{labels.map((t) => <Button key={t} variant="outline">{t}</Button>)}</ButtonGroup></div>);
    const g = el('gw');
    await expect.poll(() => g.hasAttribute('data-wrapped')).toBe(true);
    const kids = [...g.children] as HTMLElement[];
    expect([document.documentElement.scrollWidth <= 320, g.getBoundingClientRect().width <= 288, kids.every((k) => k.scrollWidth <= k.clientWidth + 1)]).toEqual([true, true, true]);
    expect(new Set(kids.map((k) => Math.round(k.getBoundingClientRect().top))).size).toBeGreaterThan(1);   // more than one line
    expect([g.classList.contains('srp-button-group--attached'), corners(kids[1]!) === corners(kids[0]!)]).toEqual([false, true]);   // separate buttons, every corner rounded
    await rerender(<div style={{ width: '600px' }}><ButtonGroup id="gw" aria-label="Format">{labels.map((t) => <Button key={t} variant="outline">{t}</Button>)}</ButtonGroup></div>);
    await page.viewport(800, 640);
    await expect.poll(() => g.hasAttribute('data-wrapped')).toBe(false);
    expect([g.classList.contains('srp-button-group--attached'), new Set(kids.map((k) => Math.round(k.getBoundingClientRect().top))).size]).toEqual([true, 1]);
  });

  test('two attached primary buttons have an edge between them, in their text color, in every theme; outline buttons keep their shared border (EL1)', async () => {
    await render(<ButtonGroup id="gp"><Button id="p1">Save</Button><Button id="p2">Save as</Button><Button id="p3" variant="outline">Cancel</Button></ButtonGroup>);
    // The edge is a 1px line drawn over the start of the second one's clear border (a colored border would notch its ends).
    const edge = (id: string) => getComputedStyle(el(id)).backgroundImage;
    expect([edge('p1'), edge('p2').startsWith('linear-gradient'), getComputedStyle(el('p2')).borderInlineStartColor]).toEqual(['none', true, 'rgba(0, 0, 0, 0)']);
    // The edge keeps 3:1 on the button's fill (lowest: blue-dark, 3.35).
    const low: string[] = [];
    for (const t of THEMES) {
      document.documentElement.setAttribute('data-theme', t);
      const r = contrast('color-mix(in srgb, var(--fg-on-accent) 75%, var(--accent))', 'var(--accent)');
      if (r < 3) low.push(`${t} ${r.toFixed(2)}`);
    }
    expect(low).toEqual([]);
    expect(getComputedStyle(el('p3')).borderInlineStartColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('two attached primary buttons: the edge between them stays in sight while the first is hovered, as a split button\'s main half is', async () => {
    await render(<ButtonGroup id="gs" aria-label="Publish"><Button id="s1">Publish</Button><IconButton id="s2" variant="primary" icon="expand_more" label="More publish options" /></ButtonGroup>);
    await userEvent.hover(el('s1'));
    // The edge is the start of the second one; the first, hovered, mustn't come in front of it.
    expect([getComputedStyle(el('s1')).zIndex, getComputedStyle(el('s2')).backgroundImage.startsWith('linear-gradient')]).toEqual(['auto', true]);
    await userEvent.unhover(el('s1'));
  });

  test('outline and disabled buttons: the resting fill under the border follows its rounded corners, and no shadow falls across the shared line', async () => {
    await render(<>
      <ButtonGroup id="ro" aria-label="View"><Button variant="outline" id="o1">Day</Button><Button variant="outline" id="o2">Week</Button><Button variant="outline" id="o3">Month</Button></ButtonGroup>
      <ButtonGroup id="rd" aria-label="Publish"><Button id="d1" disabled>Publish</Button><IconButton id="d2" variant="primary" disabled icon="expand_more" label="More" /></ButtonGroup>
    </>);
    for (const id of ['o1', 'o2', 'o3', 'd1', 'd2']) {
      const s = getComputedStyle(el(id));
      // One layer clipped to the border's own shape, curves and all (where the browser can; elsewhere the plain fill
      // reaches under the border); never straight strips laid along the edges.
      expect([id, s.backgroundClip.split(', ')[0], s.backgroundSize.split(', ').every((v) => v === 'auto')]).toEqual([id, CSS.supports('background-clip', 'border-area') ? 'border-area' : 'border-box', true]);
    }
    // Each one's shadow is cut off 1px past where it meets its neighbor (not at the edge itself, where a cut at a
    // fraction of a pixel lets the page show through a hairline), so it can't show through the neighbor's fill.
    const sides = (id: string) => {
      const v = (/inset\(([^)]*)\)/.exec(getComputedStyle(el(id)).clipPath)?.[1] ?? '').split(' ').map((x) => x === '-1px');
      return [v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]];   // top, right, bottom, left, written short when equal
    };
    expect(['o1', 'o2', 'o3'].map(sides)).toEqual([[false, true, false, false], [false, true, false, true], [false, false, false, true]]);
  });

  test('outline buttons: the shared line and the edges look the same hovered and held as at rest, across and down, in every theme', async () => {
    await render(<>
      <ButtonGroup id="gl" aria-label="Clipboard"><Button variant="outline" id="l1">Copy</Button><Button variant="outline" id="l2">Cut</Button><Button variant="outline" id="l3">Paste</Button></ButtonGroup>
      <ButtonGroup id="gv" aria-label="Align" orientation="vertical"><ToggleButton id="v1">Top</ToggleButton><ToggleButton id="v2">Middle</ToggleButton><ToggleButton id="v3">Bottom</ToggleButton></ButtonGroup>
    </>);
    // What the screen shows on a border: each button there, lowest first, lays what it has under its border (its fill,
    // when that reaches under it, or the resting fill clipped to the border's shape) and then its border. The
    // --separator line is see-through, so a darker fill under it darkens it.
    const under = (e: HTMLElement) => {
      const s = getComputedStyle(e), clips = s.backgroundClip.split(', ');
      if (clips.at(-1) === 'border-box') return fillOf(e);
      return (clips[0] === 'border-area' && /^linear-gradient\((rgba?\([^)]*\)|color\([^)]*\))/.exec(s.backgroundImage)?.[1]) || 'rgba(0, 0, 0, 0)';
    };
    const drawn = (layers: Array<[HTMLElement, 'Top' | 'Left' | 'Right' | 'Bottom']>) => layers
      .map(([e, side], i) => ({ e, side, i, z: Number.parseInt(getComputedStyle(e).zIndex, 10) || 0 }))
      .sort((a, b) => a.z - b.z || a.i - b.i)
      // A button with no border on that side (the second of a pair leaves the line to the first) lays nothing there.
      .reduce((below, { e, side }) => getComputedStyle(e)[`border${side}Width`] === '0px' ? below : layered(getComputedStyle(e)[`border${side}Color`], layered(under(e), below)), 'rgb(255, 255, 255)')
      .replace(/[\d.]+/g, (n) => String(Math.round(Number(n) * 100) / 100));
    const lines = () => [
      drawn([[el('l2'), 'Top']]), drawn([[el('l1'), 'Right'], [el('l2'), 'Left']]), drawn([[el('l2'), 'Right'], [el('l3'), 'Left']]),
      drawn([[el('v2'), 'Left']]), drawn([[el('v1'), 'Bottom'], [el('v2'), 'Top']]), drawn([[el('v2'), 'Bottom'], [el('v3'), 'Top']]),
    ].join(' / ');
    const off: string[] = [];
    for (const t of THEMES) {
      document.documentElement.setAttribute('data-theme', t);
      await userEvent.unhover(el('l2'));
      const rest = lines();
      // And the shared line is the outer edge's color.
      if (drawn([[el('l1'), 'Right'], [el('l2'), 'Left']]) !== drawn([[el('l1'), 'Top']])) off.push(`${t} rest: shared line isn't the edge's color`);
      await userEvent.hover(el('l2'));
      const hoverAcross = lines().split(' / ').slice(0, 3).join(' / ');
      await userEvent.hover(el('v2'));
      const hoverDown = lines().split(' / ').slice(3).join(' / ');
      // A browser that can't clip the resting fill to the border's shape lets a hovered or held fill darken the lines.
      await userEvent.unhover(el('v2'));
      if (!CSS.supports('background-clip', 'border-area')) continue;
      if (`${hoverAcross} / ${hoverDown}` !== rest) off.push(`${t} hovered: ${hoverAcross} / ${hoverDown}, at rest ${rest}`);
      el('l2').setAttribute('data-pressed', '');
      el('v2').setAttribute('data-pressed', '');
      if (lines() !== rest) off.push(`${t} held: ${lines()}, at rest ${rest}`);
      el('l2').removeAttribute('data-pressed');
      el('v2').removeAttribute('data-pressed');
    }
    document.documentElement.removeAttribute('data-theme');
    expect(off).toEqual([]);
  });
});

describe('ButtonGroup with a label longer than its container (GR108)', () => {
  // German at 320px with a 16px gutter: one word wider than the 288px box.
  const LONG = 'Datenschutzgrundverordnungskonformitätsprüfung';
  for (const attached of [true, false]) {
    test(`${attached ? 'attached' : 'not attached'}: the long label is cut with an ellipsis and a title, and the page doesn't scroll sideways`, async () => {
      await page.viewport(320, 640);
      await render(<div lang="de" style={{ width: '288px' }}><ButtonGroup id="gl" aria-label="Aktionen" attached={attached}>
        <Button id="gl1" variant="outline">{LONG}</Button><Button id="gl2" variant="outline">Zahlungsverkehrsbestätigung anfordern</Button>
      </ButtonGroup></div>);
      const g = el('gl'), box = g.parentElement!.getBoundingClientRect();
      await expect.poll(() => [...g.children].every((b) => b.getBoundingClientRect().right <= box.right + 0.5)).toBe(true);
      expect([document.documentElement.scrollWidth, g.getBoundingClientRect().width <= 288]).toEqual([320, true]);
      await expect.poll(() => el('gl1').getAttribute('title')).toBe(LONG);   // Button sets its title only when its label is cut
      await page.viewport(800, 640);
    });
  }
});

describe('ButtonGroup in a grid (GP2)', () => {
  test('an attached row wider than its grid column wraps instead of widening the track', async () => {
    await render(<div id="gp2" style={{ width: '288px', display: 'grid' }}>
      <ButtonGroup id="gp2-g" aria-label="Project"><Button variant="outline">Duplicate project</Button><Button variant="outline">Archive project</Button><Button variant="outline">Delete</Button></ButtonGroup>
    </div>);
    await expect.poll(() => document.getElementById('gp2-g')!.dataset.wrapped).toBe('true');
    expect(document.getElementById('gp2')!.scrollWidth).toBe(288);
  });
});
