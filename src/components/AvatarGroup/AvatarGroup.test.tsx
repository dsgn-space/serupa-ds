import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, fillOf, layered, press, withMotion } from '../../../tools/test/vitest/helpers';
import { Avatar, type AvatarSize } from '../Avatar/Avatar';
import { Tooltip } from '../Tooltip/Tooltip';
import { AvatarGroup } from './AvatarGroup';
import { Card } from '../Card/Card';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';

const P = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Linus Torvalds'];
const av = (n: number) => P.slice(0, n).map((x) => <Avatar key={x} name={x} size="lg" />);
const SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const el = (id: string) => document.getElementById(id) as HTMLElement;
const kids = (e: Element) => [...e.children] as HTMLElement[];
// The "+N" is an avatar too, but without a shape (data-shape), which every Avatar has. An avatar holds its frame, then
// its status dot.
const AV = '[data-component=avatar]', FACE = '[data-component=avatar][data-shape]', MORE = '[data-component=avatar]:not([data-shape])';
const FRAME = ':scope > span:first-child', STATUS = `${AV} > span + span`;
const more = (id: string) => el(id).querySelector<HTMLElement>(MORE);
const lap = (a: Element, b: Element) => Math.round(a.getBoundingClientRect().right - b.getBoundingClientRect().left);

/** Applies the stylesheets' @media (forced-colors: active) rules, as Windows High Contrast would, until the returned function is called. */
function forcedColors(): () => void {
  const flipped: Array<[MediaList, string]> = [];
  const walk = (rules: CSSRuleList) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSMediaRule && /forced-colors:\s*active/.test(r.media.mediaText)) { flipped.push([r.media, r.media.mediaText]); r.media.mediaText = 'all'; }
      if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules);
    }
  };
  for (const s of Array.from(document.styleSheets)) { try { walk(s.cssRules); } catch { /* cross-origin */ } }
  return () => { for (const [m, t] of flipped) m.mediaText = t; };
}

// The English digits these tests read, whatever SERUPA_LOCALE the run uses: "+N" is in the locale's digits (GR22).
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
const Col = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>{children}</div>;

describe('AvatarGroup', () => {
  test('the 2px gap between overlapping avatars shows whatever is behind the group, on the page, a Card or a colored box that sets no --surface-behind, so dark mode shows no doubled ring', async () => {
    const group = (id: string) => <AvatarGroup id={id}><Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /></AvatarGroup>;
    await render(<div data-theme="blue-dark">{group('g-page')}<Card>{group('g-card')}</Card><div style={{ background: 'rgb(120, 20, 20)' }}>{group('g-box')}</div></div>);
    const frames = (id: string) => kids(el(id)).map((i) => css(i.querySelector(`${AV} > span:first-child`)));
    for (const id of ['g-page', 'g-card', 'g-box']) {
      const [first, second] = frames(id);
      // No painted ring to match the background: the outer shadow is clear, and the avatar underneath is cut out instead.
      expect([id, first!.boxShadow.match(/rgba?\([^)]*\)/g)?.at(-1)]).toEqual([id, 'rgba(0, 0, 0, 0)']);
      expect([id, second!.maskImage]).toEqual([id, expect.stringContaining('radial-gradient')]);
    }
  });

  test('initials avatars stand off the page in every theme (the fill at least 1.2:1 against it, with a hairline edge like a photo\'s), and "+N" is a lighter chip with a stronger edge', async () => {
    await render(<div style={{ background: 'var(--bg)', padding: '8px' }}><AvatarGroup id="fill" max={2}>{av(4)}</AvatarGroup></div>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const [person, , plus] = kids(el('fill')).map((i) => i.querySelector(`${AV} > span:first-child`)!);
      const r = contrast(fillOf(person!), 'var(--bg)', 'var(--bg)');
      if (r < 1.2) low.push(`${th}: ${r.toFixed(2)}`);
      expect([th, css(person!).boxShadow]).toEqual([th, expect.stringContaining('inset')]);
      expect([th, contrast(fillOf(plus!), 'var(--bg)', 'var(--bg)') < r, css(plus!).boxShadow.split(' inset')[0] !== css(person!).boxShadow.split(' inset')[0]]).toEqual([th, true, true]);
    }
    expect(low).toEqual([]);
  });

  test('"+N" is set in tabular figures, so it keeps its width as the count changes', async () => {
    await render(<SerupaProvider locale="en-US"><AvatarGroup id="tab" max={2}>{av(5)}</AvatarGroup></SerupaProvider>);
    expect(css([...el('tab').querySelectorAll('span')].filter((s) => s.textContent === '+3').pop()!).fontVariantNumeric).toBe('tabular-nums');
  });

  test('"+N" is written in the locale\'s digits, as Badge\'s count is: "+٣" and "٩٩+" in ar-EG, "+3" in en-US (GR22)', async () => {
    await render(<Col>
      <SerupaProvider locale="ar-EG"><AvatarGroup id="ar" max={2}>{av(5)}</AvatarGroup><AvatarGroup id="arcap" max={0} total={150}>{av(1)}</AvatarGroup></SerupaProvider>
      <SerupaProvider locale="en-US"><AvatarGroup id="en" max={2}>{av(5)}</AvatarGroup></SerupaProvider>
    </Col>);
    expect([more('ar')!.textContent, more('arcap')!.textContent, more('en')!.textContent]).toEqual(['+٣', '٩٩+', '+3']);
    // The name says the count as the face shows it, so a voice user can say what they see (WCAG 2.5.3).
    expect([more('ar')!.getAttribute('aria-label'), more('en')!.getAttribute('aria-label')]).toEqual(['٣ more', '3 more']);
  });

  test('the "+N" avatar is named in the provider\'s words: "2 lainnya" under id-ID', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><AvatarGroup aria-label="Tim" max={3}>{av(5)}</AvatarGroup></SerupaProvider>);
    expect(document.querySelector(MORE)!.getAttribute('aria-label')).toBe('2 lainnya');
  });

  test('a role="group" <div> named by label, with each avatar keeping its own name; no "+N" when all fit; ref, className and props reach it', async () => {
    const r = React.createRef<HTMLDivElement>();
    await render(<AvatarGroup id="all" aria-label="Assigned to" ref={r} className="extra" data-x="y">{av(3)}</AvatarGroup>);
    const g = el('all'), a = kids(g).map((i) => i.querySelector(AV)!);
    expect([g.tagName, g.getAttribute('role'), g.getAttribute('aria-label'), a.length, a.map((e) => e.getAttribute('aria-label')).join('|'), !!more('all'), r.current === g, g.dataset.x, g.dataset.component])
      .toEqual(['DIV', 'group', 'Assigned to', 3, 'Ada Lovelace|Grace Hopper|Alan Turing', false, true, 'y', 'avatar-group']);
    expect(g.className).toMatch(/extra/);
  });

  test('max={3} of 5: three avatars, then "+2" (role img, "2 more") at the end; max={0}: only "+2"; avatars in a fragment count one by one', async () => {
    await render(<EnUS><Col>
      <AvatarGroup id="max" max={3}>{av(5)}</AvatarGroup>
      <AvatarGroup id="zero" max={0}>{av(2)}</AvatarGroup>
      <AvatarGroup id="frag" max={2}><>{av(4)}</></AvatarGroup>
    </Col></EnUS>);
    const g = el('max'), m = more('max')!;
    expect([g.querySelectorAll(FACE).length, m.textContent, m.getAttribute('role'), m.getAttribute('aria-label'), m.querySelector('[aria-hidden="true"]') !== null, g.lastElementChild!.contains(m)])
      .toEqual([3, '+2', 'img', '2 more', true, true]);
    expect([el('zero').children.length, el('zero').textContent]).toEqual([1, '+2']);
    expect([el('frag').querySelectorAll(FACE).length, more('frag')!.textContent]).toEqual([2, '+2']);
  });

  test('total={120} with 4 avatars: 116 more (written "99+"), and moreLabel names it; at xs, past 9, "+N" reads "9+" so it fits, and its name keeps the exact count', async () => {
    await render(<EnUS><Col>
      <AvatarGroup id="tot" total={120} moreLabel={(n) => n + ' other members'}>{av(4)}</AvatarGroup>
      <AvatarGroup id="big" size="xs" total={120}>{av(4)}</AvatarGroup>
    </Col></EnUS>);
    expect([more('tot')!.textContent, more('tot')!.getAttribute('aria-label')]).toEqual(['99+', '116 other members']);
    const m = more('big')!, s = m.querySelector(`${FRAME} > [aria-hidden]`)!;
    expect([s.textContent, m.getAttribute('aria-label'), s.getBoundingClientRect().width <= m.getBoundingClientRect().width]).toEqual(['9+', '116 more', true]);
  });

  test('a negative max shows all, a total below the count is ignored, other children are dropped, and an unknown size is md', async () => {
    // @ts-expect-error: an unknown size, as plain JavaScript could pass
    await render(<AvatarGroup id="neg" max={-2} total={1} size="huge">{av(2)}text{null}</AvatarGroup>);
    const g = el('neg');
    expect([g.children.length, more('neg'), g.dataset.size, g.hasAttribute('aria-label')]).toEqual([2, null, 'md', false]);
  });

  test('size wins over each avatar\'s own (lg) and sets the "+N" too; overlap is 0 at xs, 2px at sm, 4px at md, 8px at lg and 12px at xl', async () => {
    await render(<Col>{SIZES.map((s) => <AvatarGroup key={s} data-s={s} size={s} max={2}>{av(3)}</AvatarGroup>)}</Col>);
    const want: Record<string, [number, number]> = { xs: [24, 0], sm: [32, 2], md: [40, 4], lg: [48, 8], xl: [64, 12] };
    for (const s of SIZES) {
      const g = document.querySelector(`[data-s="${s}"]`)!, a = kids(g);
      expect([s, Math.round(a[0]!.getBoundingClientRect().width), lap(a[0]!, a[1]!), lap(a[1]!, a[2]!), [...g.querySelectorAll<HTMLElement>(AV)].map((e) => e.dataset.size).join('')])
        .toEqual([s, want[s]![0], want[s]![1], want[s]![1], s.repeat(3)]);
    }
  });

  test('at every size the avatar before, with its ring, stops short of the next one\'s initials, so "GH" never reads as "H"', async () => {
    const names = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Budi Santoso'];
    await render(<>{SIZES.map((s) => <AvatarGroup key={s} id={'read-' + s} size={s}>{names.map((x) => <Avatar key={x} name={x} />)}</AvatarGroup>)}</>);
    const covered = SIZES.flatMap((s) => {
      const frames = [...el('read-' + s).querySelectorAll(FACE)].map((a) => a.querySelector(FRAME) as HTMLElement);
      return frames.slice(1).flatMap((f, i) => {
        const text = document.createRange();
        text.selectNodeContents(f);
        const ring = parseFloat(getComputedStyle(frames[i]!).boxShadow.split(' ').at(-1)!) || 0;
        // Where the ink of the first letter starts: the text's box, less the space the font leaves before it.
        const ctx = document.createElement('canvas').getContext('2d')!;
        ctx.font = getComputedStyle(f).font;
        const ink = text.getBoundingClientRect().left - ctx.measureText(f.textContent).actualBoundingBoxLeft;
        const over = frames[i]!.getBoundingClientRect().right + ring - ink;
        return over > 0 ? [`${s} ${f.textContent}: ${over.toFixed(1)}px`] : [];
      });
    });
    expect(covered).toEqual([]);
  });

  test('every avatar after the first, "+N" included, is cut out 2px clear of the one before; earlier avatars sit on top of the next one; every status dot shows, not only the last one', async () => {
    await render(<Col>
      <AvatarGroup id="max" max={3}>{av(5)}</AvatarGroup>
      <AvatarGroup id="all">{av(3)}</AvatarGroup>
      <AvatarGroup id="st">{P.slice(0, 3).map((x) => <Avatar key={x} name={x} status="online" />)}</AvatarGroup>
    </Col>);
    kids(el('max')).forEach((i, n) => {
      const f = css(i.querySelector(`${AV} > span:first-child`));
      expect(f.boxShadow).toMatch(/0px 0px 0px 2px/);
      expect(f.maskImage).toMatch(n ? /radial-gradient/ : /^none$/);
    });
    const a = kids(el('all')), r = a[0]!.getBoundingClientRect();
    expect(a[0]!.contains(document.elementFromPoint(r.right - 3, r.top + r.height / 2))).toBe(true);
    expect([...el('st').querySelectorAll(STATUS)].map((d) => { const b = d.getBoundingClientRect(); return d === document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); })).toEqual([true, true, true]);
  });

  test('avatars wrapped in a Tooltip or a link still overlap, get the ring and take the group size; the Tooltip still opens on hover', async () => {
    await render(<AvatarGroup id="wrap" size="sm">
      <Tooltip content="Ada Lovelace"><Avatar name="Ada Lovelace" tabIndex={0} /></Tooltip>
      <a href="#g"><Avatar name="Grace Hopper" size="xl" /></a>
      <Avatar name="Alan Turing" />
    </AvatarGroup>);
    const a = [...el('wrap').querySelectorAll<HTMLElement>(AV)];
    expect([a.length, a.map((e) => e.dataset.size).join(), lap(a[0]!, a[1]!), lap(a[1]!, a[2]!), css(a[0]!.querySelector(FRAME)).boxShadow !== 'none', Math.round(a[0]!.getBoundingClientRect().width)])
      .toEqual([3, 'sm,sm,sm', 2, 2, true, 32]);
    await userEvent.hover(a[0]!);
    await expect.poll(() => (el('wrap').querySelector<HTMLElement>('[role="tooltip"]'))?.hidden).toBe(false);
  });

  test('RTL: the row runs right to left with the same overlap', async () => {
    await render(<div dir="rtl"><AvatarGroup id="rtl">{av(2)}</AvatarGroup></div>);
    const a = kids(el('rtl')).map((e) => e.getBoundingClientRect());
    expect([Math.round(a[1]!.right - a[0]!.left), a[1]!.left < a[0]!.left]).toEqual([4, true]);
  });

  test('component tokens (--avatar-group-overlap-md, --avatar-group-ring) override one group', async () => {
    await render(<AvatarGroup id="tok" style={{ '--avatar-group-overlap-md': '20px', '--avatar-group-ring': 'rgb(1, 2, 3)' } as React.CSSProperties}>{av(2)}</AvatarGroup>);
    const a = kids(el('tok'));
    expect([lap(a[0]!, a[1]!), css(a[0]!.querySelector(`${AV} > span:first-child`)).boxShadow.includes('rgb(1, 2, 3)')]).toEqual([20, true]);
  });

  test('contrast: the "+N" text keeps 4.5:1 on its background in every theme', async () => {
    await render(<AvatarGroup id="max" max={3}>{av(5)}</AvatarGroup>);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const f = css(more('max')!.querySelector(FRAME)), r = contrast(f.color, f.backgroundColor); n++;
      if (r < 4.5) low.push(`${th} +N: ${r.toFixed(2)}`);
    }
    expect([low, n]).toEqual([[], 6]);
  });

  test('the popover\'s "N more" for the unloaded people is in the locale\'s digits and grouping: "١٬٢٣٤ more" in ar-EG, "1,234 more" in en-US', async () => {
    await render(<Col>
      <SerupaProvider locale="ar-EG"><AvatarGroup id="arl" max={1} total={1236} showMore>{av(2)}</AvatarGroup></SerupaProvider>
      <SerupaProvider locale="en-US"><AvatarGroup id="enl" max={1} total={1236} showMore>{av(2)}</AvatarGroup></SerupaProvider>
    </Col>);
    const last = async (id: string) => {
      const b = more(id)!;
      await userEvent.click(b);
      await expect.poll(() => b.getAttribute('aria-expanded')).toBe('true');
      const items = document.getElementById(b.getAttribute('aria-controls')!)!.querySelectorAll('li');
      const text = items[items.length - 1]!.textContent;
      await userEvent.keyboard('{Escape}');
      return text;
    };
    expect([await last('arl'), await last('enl')]).toEqual(['١٬٢٣٤ more', '1,234 more']);
  });

  // DS1: "+N" was a span, so keyboard and touch users could never see who's behind it.
  test('showMore: "+2" is a button with the same name that Tab reaches; it opens a popover listing the hidden people by name, then "N more" for the unloaded ones', async () => {
    await render(<><button>before</button><AvatarGroup id="sm" aria-label="Team" max={3} total={7} showMore>{av(5)}</AvatarGroup></>, { wrapper: EnUS });
    const b = more('sm')!;
    expect([b.tagName, b.getAttribute('aria-label'), b.getAttribute('aria-expanded')]).toEqual(['BUTTON', '4 more', 'false']);
    await userEvent.click(document.querySelector('button')!);
    await userEvent.tab();
    expect(document.activeElement).toBe(b);
    expect(css(b).outlineStyle).toBe('solid');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => b.getAttribute('aria-expanded')).toBe('true');
    const pop = document.getElementById(b.getAttribute('aria-controls')!)!;
    expect([pop.getAttribute('aria-label'), [...pop.querySelectorAll('li')].map((li) => li.lastChild!.textContent)]).toEqual(['4 more', ['Katherine Johnson', 'Linus Torvalds', '2 more']]);
    // The list's avatars have alt="", so each name is read once.
    expect(pop.querySelectorAll('[role="img"]').length).toBe(0);
    // Unstyled, it keeps its list role in Safari too (FU1).
    expect(pop.querySelector('ul')!.getAttribute('role')).toBe('list');
  });

  test('onMore: "+N" is a button that calls it (and wins over showMore); without either it stays one image', async () => {
    const onMore = vi.fn();
    await render(<><AvatarGroup id="om" max={3} onMore={onMore} showMore>{av(5)}</AvatarGroup><AvatarGroup id="st" max={3}>{av(5)}</AvatarGroup></>);
    await userEvent.click(more('om')!);
    expect([onMore.mock.calls.length, more('om')!.getAttribute('aria-expanded'), more('st')!.tagName, more('st')!.getAttribute('role')]).toEqual([1, null, 'SPAN', 'img']);
  });

  test('contrast: the "+N" button keeps 4.5:1 on hover in every theme', async () => {
    await render(<AvatarGroup id="hv" max={3} onMore={() => {}}>{av(5)}</AvatarGroup>);
    await userEvent.hover(more('hv')!);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const f = css(more('hv')!.firstElementChild), r = contrast(f.color, f.backgroundColor);
      if (r < 4.5) low.push(`${th}: ${r.toFixed(2)}`);
    }
    expect(low).toEqual([]);
  });

  test('forced colors: no ring, each avatar keeps its border', async () => {
    const restore = forcedColors();
    try {
      await render(<AvatarGroup id="max" max={3}>{av(5)}</AvatarGroup>);
      const c = css(el('max').querySelector(`${AV} > span:first-child`));
      expect([c.boxShadow, c.borderTopStyle]).toEqual(['none', 'solid']);
    } finally { restore(); }
  });

  test('no errors on the page (nor console errors)', async () => {
    const error = vi.spyOn(console, 'error');
    await render(<Col>
      <AvatarGroup max={3}>{av(5)}</AvatarGroup>
      <AvatarGroup max={-2} total={1}>{av(2)}text{null}</AvatarGroup>
      <AvatarGroup size="sm"><Tooltip content="Ada"><Avatar name="Ada Lovelace" tabIndex={0} /></Tooltip><a href="#g"><Avatar name="Grace Hopper" /></a></AvatarGroup>
      <AvatarGroup max={2}><>{av(4)}</></AvatarGroup>
    </Col>);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});

describe('AvatarGroup at 320px (GR4)', () => {
  test('ten xl avatars wrap onto more lines inside the box, in a block and a grid, LTR and RTL; every line starts at the same edge', async () => {
    const names = ['Ana Lima', 'Budi Santoso', 'Chen Wei', 'Dewi Lestari', 'Eko Prasetyo', 'Fatima Zahra', 'Gita Putri', 'Hana Sato', 'Indra Wijaya', 'Joko Susilo'];
    const group = (id: string) => <AvatarGroup id={id} size="xl" aria-label="Reviewers">{names.map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>;
    await render(<div id="gr4" style={{ width: '320px' }}>
      {group('gr4-b')}
      <div style={{ display: 'grid' }}><p id="gr4-sib">Reviewers</p>{group('gr4-g')}</div>
      <div dir="rtl">{group('gr4-r')}</div>
    </div>);
    const box = el('gr4').getBoundingClientRect();
    for (const id of ['gr4-b', 'gr4-g', 'gr4-r']) {
      const items = [...el(id).children].map((c) => c.getBoundingClientRect());
      expect(items.every((r) => r.left >= box.left - 0.5 && r.right <= box.right + 0.5)).toBe(true);
      const lines = [...new Set(items.map((r) => Math.round(r.top)))];
      expect(lines.length).toBeGreaterThan(1);
      // Each line's first avatar sits at the group's start edge.
      const starts = lines.map((t) => items.filter((r) => Math.round(r.top) === t)).map((row) => id === 'gr4-r' ? Math.max(...row.map((r) => r.right)) : Math.min(...row.map((r) => r.left)));
      expect(starts.every((s) => Math.abs(s - starts[0]!) < 0.5)).toBe(true);
    }
    expect([el('gr4').scrollWidth, el('gr4-sib').getBoundingClientRect().width <= 320]).toEqual([320, true]);
  });
});

describe('AvatarGroup token names', () => {
  test('the "+N" button reads --avatar-group-more-bg-hover on hover (the state last); the old --avatar-group-more-hover-bg is gone since 15.0.0', async () => {
    const people = (k: string) => ['Ana Putri', 'Budi', 'Citra', 'Dewi', 'Eko'].map((n) => <Avatar key={k + n} name={n} />);
    await render(<>
      <AvatarGroup id="tk-new" max={3} onMore={() => {}} style={{ '--avatar-group-more-bg-hover': 'rgb(1, 2, 3)' } as React.CSSProperties}>{people('n')}</AvatarGroup>
      <AvatarGroup id="tk-old" max={3} onMore={() => {}} style={{ '--avatar-group-more-hover-bg': 'rgb(4, 5, 6)' } as React.CSSProperties}>{people('o')}</AvatarGroup>
    </>);
    await userEvent.hover(more('tk-new')!);
    await expect.poll(() => css(more('tk-new')!.firstElementChild).backgroundImage).toContain('rgb(1, 2, 3)');
    await userEvent.hover(more('tk-old')!);
    await expect.poll(() => css(more('tk-old')!.firstElementChild).backgroundImage).not.toContain('rgb(4, 5, 6)');
  });
});

describe('AvatarGroup held state', () => {
  test('held down: the "+N" button fills one step past its hover (--avatar-group-more-bg-pressed) in every theme, dark too, and its text or icon keeps 4.5:1 on it', async () => {
    await render(<AvatarGroup id="held" max={3} onMore={() => {}}>{av(5)}</AvatarGroup>);
    const b = more('held')!;
    const f = () => b.firstElementChild;
    const low = await press(b, async () => {
      // Held lays the pressed layer (fill) over the "+N" chip's own fill-tertiary, as over every neutral item.
      await expect.poll(() => fillOf(f()!)).toBe(layered(color('var(--fill)'), color('var(--fill-tertiary)')));
      const out: string[] = [];
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        const r = contrast(css(f()).color, fillOf(f()!));
        if (r < 4.5) out.push(`${th}: ${r.toFixed(2)}`);
        // pressed was secondary-hover's own zinc-600 in dark, so holding the button changed nothing.
        if (fillOf(f()!) === layered(color('var(--fill-secondary)'), color('var(--fill-secondary)'))) out.push(`${th}: held is the hover fill`);
      }
      document.documentElement.removeAttribute('data-theme');
      return out;
    });
    expect(low).toEqual([]);
  });
});

describe('AvatarGroup motion', () => {
  test('the "+N" fades to its hover fill over motion-hover (150ms) as the controls beside it do, and fills at once while held', async () => {
    await render(<AvatarGroup id="fade" max={3} onMore={() => {}}>{av(5)}</AvatarGroup>);
    const f = more('fade')!.firstElementChild!;
    await withMotion(async () => {
      expect([css(f).transitionProperty, css(f).transitionDuration]).toEqual(['background-color', '0.15s']);
      const held = await press(more('fade')!, () => css(f).transitionDuration);
      expect(held).toBe('0s');
    });
  });
});
