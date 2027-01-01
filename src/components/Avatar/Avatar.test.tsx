import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { THEMES, color, contrast, css, withMotion } from '../../../tools/test/vitest/helpers';
import { Avatar, initials, type AvatarSize, type AvatarStatus } from './Avatar';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';
import { Card } from '../Card/Card';

// A 10×10 red PNG rather than an SVG data URL: WebKit's loaded check failed on the SVG (no 10px natural width).
const IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGM4w8CAB+GTG8HSAJNGT7H9UgyzAAAAAElFTkSuQmCC';
const SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const STATUSES: AvatarStatus[] = ['online', 'busy', 'away', 'offline'];
const el = (id: string) => document.getElementById(id) as HTMLElement;
const q = (sel: string) => document.querySelector(sel) as HTMLElement;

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

const Row = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>{children}</div>;

describe('Avatar', () => {
  test('the status is read in the provider\'s words: "Ana Lim, daring" under id-ID; statusLabel still wins', async () => {
    await render(<><SerupaProvider locale="id-ID" labels={idLabels}><Avatar id="as-id" name="Ana Lim" status="online" /><Avatar id="as-own" name="Ana Lim" status="busy" statusLabel="rapat" /></SerupaProvider></>);
    expect([el('as-id').getAttribute('aria-label'), el('as-own').getAttribute('aria-label')]).toEqual(['Ana Lim, daring', 'Ana Lim, rapat']);
  });

  test('picture: a 40px circle (role img, named by name), the <img> covers it and is decorative; ref, className and props reach it', async () => {
    const r = React.createRef<HTMLSpanElement>();
    await render(<Avatar id="img" src={IMG} name="Ada Lovelace" ref={r} className="extra" data-x="y" />);
    const e = el('img'), i = e.querySelector('img')!;
    await expect.poll(() => i.complete && i.naturalWidth).toBe(10);
    const b = e.getBoundingClientRect();
    expect([e.tagName, e.getAttribute('role'), e.getAttribute('aria-label'), i.getAttribute('alt'), css(i).objectFit, b.width, b.height, r.current === e, e.dataset.x, e.dataset.component])
      .toEqual(['SPAN', 'img', 'Ada Lovelace', '', 'cover', 40, 40, true, 'y', 'avatar']);
    expect(e.className).toMatch(/extra/);
    expect(parseFloat(css(e.firstElementChild).borderTopLeftRadius)).toBeGreaterThanOrEqual(20);
  });

  test('initials: first and last words ("GH"), one word gives one letter, and a picture that fails to load falls back to initials', async () => {
    await render(<Row><Avatar id="ini" name="grace brewster hopper" /><Avatar id="one" name="Linus" /><Avatar id="broken" src="/nowhere.png" name="Alan Turing" /></Row>);
    const m = (id: string) => { const e = el(id), s = e.querySelector(':scope > span:first-child > span[aria-hidden]:not([data-icon])'); return [s && s.textContent, s && s.getAttribute('aria-hidden'), !!e.querySelector('img')].join(':'); };
    await expect.poll(() => m('broken')).toBe('AT:true:false');
    expect([m('ini'), m('one')]).toEqual(['GH:true:false', 'L:true:false']);
  });

  test('initials: one character a person sees per word, from its first letter, digit or pictograph (CD1)', () => {
    expect(['ßen Müller', '"Ada" Lovelace', '(Grace) Hopper', '— Ada —', '👩🏽‍💻 Dev', 'émile zola', 'e\u0301mile zola', 'ǆemal bijedić', '42 Club', '...'].map((n) => initials(n)))
      .toEqual(['SM', 'AL', 'GH', 'A', '👩🏽‍💻D', 'ÉZ', 'E\u0301Z', 'ǄB', '4C', '']);
  });

  test('initials in a joining script stay two letters, kept apart by a zero-width non-joiner, not joined into a word (GR28)', () => {
    expect(['محمد عبد الله', 'فاطمة الزهراء', 'ܐܦܪܝܡ ܣܘܪܝܝܐ', 'محمد', 'محمد Ali', 'Ada Lovelace', 'דוד לוי'].map((n) => initials(n)))
      .toEqual(['م\u200cا', 'ف\u200cا', 'ܐ\u200cܣ', 'م', 'مA', 'AL', 'דל']);
  });

  test('no picture and no name: the person icon, hidden from screen readers; alt="" hides it (the name is written beside it); alt replaces the name', async () => {
    await render(<Row><Avatar id="none" /><Avatar id="alt" name="Ada Lovelace" alt="" /><Avatar id="alt2" name="Atlas" alt="Atlas project" shape="square" /></Row>);
    expect([el('none').getAttribute('aria-hidden'), el('none').getAttribute('role'), (el('none').querySelector('[data-icon]') as HTMLElement).dataset.icon]).toEqual(['true', null, 'person']);
    expect([el('alt').getAttribute('aria-hidden'), el('alt').getAttribute('role'), el('alt2').getAttribute('aria-label')]).toEqual(['true', null, 'Atlas project']);
  });

  test('a name of only spaces counts as none: the icon, hidden, no aria-label of spaces (AU1)', async () => {
    await render(<Row><Avatar id="blank" name="   " /></Row>);
    expect([el('blank').getAttribute('aria-hidden'), el('blank').getAttribute('aria-label'), el('blank').getAttribute('role'), !!el('blank').querySelector('[data-icon]')]).toEqual(['true', null, null, true]);
  });

  test('the <img> loads lazily and decodes async by default; imgProps reach it, can make it eager, and its onError still falls back (BJ1)', async () => {
    const err = vi.fn();
    await render(<Row>
      <Avatar id="lazy" src={IMG} name="Ada Lovelace" />
      <Avatar id="eager" src={IMG} name="Grace Hopper" imgProps={{ loading: 'eager', referrerPolicy: 'no-referrer', className: 'mine' }} />
      <Avatar id="bad" src="data:image/png;base64,broken" name="Linus T" imgProps={{ onError: err }} />
    </Row>);
    const img = (id: string) => el(id).querySelector('img')!;
    expect([img('lazy').loading, img('lazy').decoding, img('eager').loading, img('eager').referrerPolicy, img('eager').className]).toEqual(['lazy', 'async', 'eager', 'no-referrer', 'srp-avatar__img mine']);
    await expect.poll(() => el('bad').querySelector(':scope > span:first-child > span[aria-hidden]:not([data-icon])')?.textContent).toBe('LT');
    expect(err).toHaveBeenCalledTimes(1);
  });

  test('sizes: 24/12, 32/12, 40/14, 48/16 and 64/20 (box/initials, px); the person icon scales with the size (14 to 40px); shape square: 8px corners', async () => {
    await render(<Row>
      {SIZES.map((s) => <Avatar key={s} data-s={s} size={s} name="Ada Lovelace" />)}
      {SIZES.map((s) => <Avatar key={'i' + s} data-is={s} size={s} />)}
      <Avatar id="alt2" name="Atlas" alt="Atlas project" shape="square" />
    </Row>);
    expect(SIZES.map((s) => { const e = q(`[data-s="${s}"]`); return Math.round(e.getBoundingClientRect().width) + '/' + css(e).fontSize; }))
      .toEqual(['24/12px', '32/12px', '40/14px', '48/16px', '64/20px']);
    expect(SIZES.map((s) => css(q(`[data-is="${s}"] .srp-icon`)).fontSize)).toEqual(['14px', '20px', '24px', '28px', '40px']);
    expect(css(q('#alt2 .srp-avatar__frame')).borderTopLeftRadius).toBe('8px');
  });

  test('unknown size, shape and status fall back to md, circle and none', async () => {
    // @ts-expect-error: unknown values, as plain JavaScript could pass
    await render(<Avatar id="bad" size="huge" shape="blob" status="party" name="X Y" />);
    const e = el('bad');
    expect([e.dataset.size, e.dataset.shape, !!e.querySelector(':scope > span + span'), e.getAttribute('aria-label')]).toEqual(['md', 'circle', false, 'X Y']);
  });

  test('status: a 10px dot at the bottom end in a 2px surface ring, hidden itself but added to the name ("Ada Lovelace, online"); statusLabel changes what it says', async () => {
    await render(<Row>
      {STATUSES.map((s) => <Avatar key={s} data-st={s} status={s} name="Ada Lovelace" />)}
      <Avatar id="stl" status="busy" statusLabel="in a meeting" name="Ada Lovelace" />
    </Row>);
    const sts = STATUSES.map((s) => { const e = q(`[data-st="${s}"]`), d = e.querySelector(':scope > span + span') as HTMLElement, r = d.getBoundingClientRect(), o = e.getBoundingClientRect();
      return { name: e.getAttribute('aria-label'), w: r.width, end: Math.round(o.right - r.right), bottom: Math.round(o.bottom - r.bottom), ring: /0px 0px 0px 2px/.test(css(d).boxShadow), hidden: d.getAttribute('aria-hidden'), bg: css(d).backgroundColor }; });
    STATUSES.forEach((s, i) => expect({ ...sts[i], bg: undefined }).toEqual({ name: 'Ada Lovelace, ' + s, w: 10, end: 0, bottom: 0, ring: true, hidden: 'true', bg: undefined }));
    expect(new Set(sts.map((s) => s.bg)).size).toBeGreaterThan(1);
    expect(el('stl').getAttribute('aria-label')).toBe('Ada Lovelace, in a meeting');
  });

  test('dark: the status dot\'s ring is the fill behind it, the page\'s or a Card\'s, not a lighter halo on the page (BUG-R1)', async () => {
    await render(<div data-theme="blue-dark" id="dark-page"><Avatar id="on-page" status="online" name="Ada Lovelace" /><Card><Avatar id="on-card" status="online" name="Ada Lovelace" /></Card></div>);
    const ring = (id: string) => css(el(id).querySelector(':scope > span + span')).boxShadow.match(/rgba?\([^)]*\)/)![0];
    const fill = (e: Element) => css(e).backgroundColor;
    expect([ring('on-page'), ring('on-card')]).toEqual([fill(el('dark-page')), fill(el('on-card').closest('[data-component=card]')!)]);
    expect(ring('on-page')).not.toBe(ring('on-card'));   // dark: the page is a step below its cards
  });

  // DR1: color alone failed 1.4.1, and forced colors turned all four into the same dot.
  test('each status has its own shape (filled, bar, ring with a dot, empty ring), still four shapes in forced colors', async () => {
    await render(<Row>{STATUSES.map((s) => <Avatar key={s} data-st={s} status={s} name="Ada Lovelace" />)}</Row>);
    const shape = (s: AvatarStatus) => { const d = q(`[data-st="${s}"] [aria-hidden="true"]:not(.srp-avatar__frame *)`), a = getComputedStyle(d, '::after');
      return [css(d).borderTopWidth !== '0px', a.width !== '0px' && a.backgroundColor !== 'rgba(0, 0, 0, 0)' ? Math.round(parseFloat(a.width) / parseFloat(a.height)) : 0].join(); };
    expect(STATUSES.map(shape)).toEqual(['false,0', 'false,2', 'true,1', 'true,0']);
    const restore = forcedColors();
    try {
      expect(STATUSES.map(shape)).toEqual(['false,0', 'false,2', 'true,1', 'true,0']);
      const d = q('[data-st="busy"] [aria-hidden="true"]:not(.srp-avatar__frame *)');
      expect(getComputedStyle(d, '::after').backgroundColor).not.toBe(css(d).backgroundColor);
    } finally { restore(); }
  });

  test('alt="" with a status: the picture is hidden but the status is still read ("online"), in the provider\'s words or statusLabel', async () => {
    await render(<Row><Avatar data-a="1" alt="" name="Ada Lovelace" status="away" /><Avatar data-a="2" alt="" status="busy" statusLabel="in a meeting" /><Avatar data-a="3" alt="" name="Ada Lovelace" /></Row>);
    const a = (n: string) => q(`[data-a="${n}"]`);
    expect([a('1').getAttribute('aria-hidden'), a('1').getAttribute('role')]).toEqual([null, null]);
    expect(a('1').querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('away');
    expect(a('2').querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('in a meeting');
    expect(a('3').getAttribute('aria-hidden')).toBe('true');
  });

  test('component tokens (--avatar-bg, --avatar-size-md) override one avatar', async () => {
    await render(<Avatar id="tok" name="T K" style={{ '--avatar-bg': 'rgb(1, 2, 3)', '--avatar-size-md': '50px' } as React.CSSProperties} />);
    expect([css(el('tok').firstElementChild).backgroundColor, el('tok').getBoundingClientRect().width]).toEqual(['rgb(1, 2, 3)', 50]);
  });

  test('contrast: initials and the icon keep 4.5:1 on their background in every theme', async () => {
    await render(<Avatar id="ini" name="grace brewster hopper" />);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const f = css(el('ini').firstElementChild), r = contrast(f.color, f.backgroundColor); n++;
      if (r < 4.5) low.push(`${th} initials: ${r.toFixed(2)}`);
    }
    expect([low, n]).toEqual([[], 6]);
  });

  test('a failed src falls back to initials; a new src shows its picture; a new failing one falls back again', async () => {
    let setSrc: (s: string) => void = () => {};
    function App() { const [s, set] = React.useState('/nowhere.png'); setSrc = set; return <Avatar id="sw" src={s} name="Alan Turing" />; }
    await render(<App />);
    const kind = () => (el('sw').querySelector('img') ? 'img' : el('sw').textContent);
    await expect.poll(kind).toBe('AT');
    setSrc(IMG);
    await expect.poll(kind).toBe('img');
    setSrc('/elsewhere.png');
    await expect.poll(kind).toBe('AT');
  });

  test('a server-rendered picture that failed before the page hydrated falls back to initials (L8E44)', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const ui = <Avatar id="hy" src={`/nowhere-${crypto.randomUUID()}.png`} name="Grace Hopper" imgProps={{ loading: 'eager' }} />;
    host.innerHTML = renderToString(ui);
    const img = host.querySelector('img')!;
    await expect.poll(() => img.complete).toBe(true);   // failed while no React was listening
    const root = hydrateRoot(host, ui);
    await expect.poll(() => (el('hy').querySelector('img') ? 'img' : el('hy').textContent)).toBe('GH');
    root.unmount();
    host.remove();
  });

  test('a server-rendered picture that loaded before the page hydrated stays', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const ui = <Avatar id="hy2" src={IMG} name="Grace Hopper" imgProps={{ loading: 'eager' }} />;
    host.innerHTML = renderToString(ui);
    const img = host.querySelector('img')!;
    await expect.poll(() => img.complete && img.naturalWidth > 0).toBe(true);
    const root = hydrateRoot(host, ui);
    await new Promise((r) => setTimeout(r, 200));
    expect(el('hy2').querySelector('img')).toBe(img);
    root.unmount();
    host.remove();
  });

  test('forced colors: the frame gets a border', async () => {
    const restore = forcedColors();
    try {
      await render(<Avatar id="ini" name="grace brewster hopper" />);
      expect(css(el('ini').firstElementChild).borderTopStyle).toBe('solid');
    } finally { restore(); }
  });

  test('no errors or React warnings', async () => {
    const error = vi.spyOn(console, 'error');
    await render(<Row><Avatar src={IMG} name="Ada Lovelace" /><Avatar src="/nowhere.png" name="Alan Turing" /><Avatar status="online" /></Row>);
    await expect.poll(() => document.querySelectorAll('img').length).toBe(1);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  test('a photo has a hairline just inside its circle (separator: zinc-500 at 20%, 28% in dark), so a face on white keeps its shape on a white page (GR269)', async () => {
    await render(<Avatar id="ae" src={IMG} name="Ada Lovelace" size="xl" />);
    const img = () => document.getElementById('ae')!.querySelector('img')!;
    await expect.poll(() => img().complete).toBe(true);
    const edge = (th: string) => { document.documentElement.setAttribute('data-theme', th); const s = css(img()); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor, s.borderTopLeftRadius]; };
    try {
      expect(edge('blue-light')).toEqual(['solid', '1px', '-1px', color('var(--separator)'), '9999px']);
      expect(edge('emerald-dark')).toEqual(['solid', '1px', '-1px', color('var(--separator)'), '9999px']);
    } finally { document.documentElement.removeAttribute('data-theme'); }
  });

  test('initials skips leading honorifics and trailing suffixes when other words remain', () => {
    expect([initials('Dr. Martin Luther King Jr.'), initials('Prof. Ada Lovelace PhD'), initials('Dr.')]).toEqual(['MK', 'AL', 'D']);
  });
});

describe('Avatar: a picture that is slow to arrive (GR410)', () => {
  const slow = () => `/__slow-picture__.svg?${crypto.randomUUID()}`;
  const under = (id: string) => el(id).querySelector('[aria-hidden="true"], [data-icon]');

  test('the initials (or the icon) show under a late picture, which fades in over them; then they go', () => withMotion(async () => {
    await render(<Row><Avatar id="late" src={slow()} name="Ada Lovelace" imgProps={{ loading: 'eager' }} /><Avatar id="anon" src={slow()} imgProps={{ loading: 'eager' }} /></Row>);
    const i = el('late').querySelector('img')!;
    // At first only the picture's place, as before: no initials flash under one that arrives quickly.
    expect([under('late'), under('anon'), css(i).position]).toEqual([null, null, 'static']);
    await expect.poll(() => under('late') && under('late')!.textContent).toBe('AL');
    await expect.poll(() => !!under('anon')).toBe(true);
    const f = el('late').firstElementChild!.getBoundingClientRect(), b = i.getBoundingClientRect();
    expect([css(i).position, b.width, b.height, b.left - f.left, b.top - f.top, i.complete]).toEqual(['absolute', 40, 40, 0, 0, false]);
    // It arrives: it fades in over the initials, and once it has they leave the page.
    await expect.poll(() => i.complete && /--in/.test(i.className), { timeout: 5000 }).toBe(true);
    expect([css(i).animationName, !!under('late')]).toEqual(['srp-avatar-in', true]);
    await expect.poll(() => [under('late'), under('anon'), css(i).position, i.className], { timeout: 5000 }).toEqual([null, null, 'static', 'srp-avatar__img']);
  }));

  test('a quick picture never shows them, and imgProps.onLoad still runs', async () => {
    const onLoad = vi.fn();
    await render(<Avatar id="quick" src={IMG} name="Ada Lovelace" imgProps={{ onLoad }} />);
    await expect.poll(() => onLoad.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 400));
    expect([under('quick'), el('quick').querySelector('img')!.className]).toEqual([null, 'srp-avatar__img']);
  });

  test('initials follow the locale\'s capitals: in Turkish, "ilkay ışık" is "İI", not "II"', async () => {
    await render(<SerupaProvider locale="tr-TR"><Avatar id="tr" name="ilkay ışık" /></SerupaProvider>);
    expect(document.getElementById('tr')!.textContent).toBe('İI');
  });
});

describe('Avatar: Gemini, 26 December', () => {
  test('AUD-004: an aria-label of its own is kept over name; with alt="" it is hidden and carries no aria-label', async () => {
    await render(<><Avatar id="av-al" name="Ada Lovelace" aria-label="Author photo of Ada" /><Avatar id="av-alt" name="Ada Lovelace" alt="" aria-label="Ada" /></>);
    expect([el('av-al').getAttribute('aria-label'), el('av-al').getAttribute('role'), el('av-alt').getAttribute('aria-hidden'), el('av-alt').hasAttribute('aria-label')]).toEqual(['Author photo of Ada', 'img', 'true', false]);
  });
});

test('initials read each word once, only up to its first letter (Gemini 31 Dec)', () => {
  const segment = Intl.Segmenter.prototype.segment;
  let calls = 0;
  Intl.Segmenter.prototype.segment = function (this: Intl.Segmenter, input: string) { calls++; return segment.call(this, input); };
  try {
    expect(initials('Ada Byron Lovelace', 'en-US')).toBe('AL');
    expect(calls).toBeLessThanOrEqual(4);
  } finally { Intl.Segmenter.prototype.segment = segment; }
  expect(initials('ßeta straße', 'de-DE')).toBe('SS');
  expect(initials('“Dewi” 👩🏽 Lestari', 'en-US')).toBe('DL');
});
