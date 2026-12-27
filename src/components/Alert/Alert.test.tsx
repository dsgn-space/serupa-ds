import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, fillOf, layered } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { Link } from '../Link/Link';
import { Alert, type AlertTone } from './Alert';

const TONES: AlertTone[] = ['info', 'success', 'warning', 'danger', 'neutral'];
const el = (id: string) => document.getElementById(id) as HTMLElement;
const tone = (t: string) => document.querySelector(`[data-t="${t}"]`) as HTMLElement;
const iconName = (e: Element) => (e.querySelector<HTMLElement>(':scope > span[aria-hidden] [data-icon]'))?.dataset.icon;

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

const Tones = () => <>{TONES.map((t) => <Alert key={t} data-t={t} tone={t} title={'Title ' + t} actions={<Button size="sm" variant="secondary">Act</Button>}>{'Message ' + t}</Alert>)}</>;
const Box = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '480px' }}>{children}</div>;

describe('Alert', () => {
  // 191: a long word breaks where its language hyphenates it, before overflow-wrap cuts it anywhere.
  test('the title and message hyphenate in the language around them, and a long word still never overflows (191)', async () => {
    await render(<div lang="de" style={{ width: '240px' }}><Alert id="hy" title="Donaudampfschifffahrtsgesellschaftskapitän">Rechtsschutzversicherungsgesellschaften</Alert></div>);
    const a = el('hy');
    const parts = [...a.querySelectorAll<HTMLElement>('*')].filter((e) => e.children.length === 0 && /Donau|Rechts/.test(e.textContent ?? ''));
    expect([parts.length, ...parts.map((e) => css(e).hyphens), parts[0]!.closest('[lang]')!.getAttribute('lang'), parts.every((e) => e.scrollWidth <= e.clientWidth), a.scrollWidth <= a.clientWidth]).toEqual([2, 'auto', 'auto', 'de', true, true]);
    // WebKit writes it shortest, "10 4": a missing third value is the second (CSS Text 4).
    expect(['10 4 4', '10 4']).toContain(css(parts[0]!).getPropertyValue('hyphenate-limit-chars'));
  });

  test('defaults: an info alert (role status) with the info icon, hidden from screen readers; no title or close button; ref, className and props reach it', async () => {
    const r = React.createRef<HTMLDivElement>();
    await render(<Alert id="def" ref={r} className="extra" data-x="y">Plain message</Alert>);
    const e = el('def');
    expect([e.tagName, e.className, e.dataset.component, e.dataset.tone, e.getAttribute('role'), r.current === e, e.dataset.x]).toEqual(['DIV', 'srp-alert srp-alert--info extra', 'alert', 'info', 'status', true, 'y']);
    expect([iconName(e), e.querySelector(':scope > span[aria-hidden]')!.getAttribute('aria-hidden'), !!e.querySelector(':scope > div > p'), e.textContent, !!e.querySelector('button')])
      .toEqual(['info', 'true', false, 'Plain message', false]);
  });

  test('tones: only danger is alert, the rest are status (danger interrupts, the rest wait); each has its own icon', async () => {
    await render(<Tones />);
    expect(TONES.map((t) => tone(t).getAttribute('role') + ':' + iconName(tone(t)))).toEqual(['status:info', 'status:check_circle', 'status:warning', 'alert:error', 'status:info']);
  });

  test('an unknown tone falls back to info; role can be overridden; icon={false} removes it, an icon name replaces it; no children means no message', async () => {
    await render(<>
      {/* @ts-expect-error: an unknown tone, as plain JavaScript could pass */}
      <Alert id="bad" tone="gold">Bad</Alert>
      <Alert id="noicon" icon={false} title="No icon" />
      <Alert id="named" icon="bolt">Named icon</Alert>
      <Alert id="role" tone="danger" role="status">Quiet danger</Alert>
    </>);
    expect([el('bad').dataset.tone, el('role').getAttribute('role')]).toEqual(['info', 'status']);
    expect([el('noicon').querySelector(':scope > span[aria-hidden]'), iconName(el('named')), el('noicon').textContent]).toEqual([null, 'bolt', 'No icon']);
  });

  test('layout: 12px by 16px padding, a 1px border, 8px corners, 12px between icon and content, text-sm; the icon is 20px, as tall as the first line', async () => {
    await render(<Alert id="def">Plain message</Alert>);
    const s = css(el('def'));
    expect([s.paddingTop, s.paddingLeft, s.borderTopWidth, s.borderTopLeftRadius, s.columnGap, s.fontSize, s.lineHeight, s.display]).toEqual(['12px', '16px', '1px', '8px', '12px', '14px', '20px', 'flex']);
    expect(css(el('def').querySelector(':scope > span[aria-hidden] > [data-icon]')).fontSize).toBe('20px');
  });

  test('title: font-semibold, no margin; actions in a row under the message; backgrounds: each tone\'s color at 8% · 20% (neutral: fill-tertiary)', async () => {
    await render(<Box><Tones /></Box>);
    const ti = css(tone('info').querySelector(':scope > div > p'));
    expect([ti.fontWeight, ti.marginTop, css(tone('info').querySelector('button')!.parentElement).display]).toEqual(['600', '0px', 'flex']);
    for (const [t, bg] of [['info', 'var(--info-subtle)'], ['success', 'var(--success-subtle)'], ['warning', 'var(--warning-subtle)'], ['danger', 'var(--danger-subtle)'], ['neutral', 'var(--fill-tertiary)']]) {
      expect([t, css(tone(t!)).backgroundColor]).toEqual([t, color(bg!)]);
    }
  });

  test('dismiss: a 24×24 ghost button named "Dismiss" (dismissLabel changes it) with a close icon; Enter calls onDismiss', async () => {
    let dismissed = 0;
    function App() {
      const [shown, setShown] = React.useState(true);
      return <Box>
        {shown ? <Alert id="dis" tone="success" onDismiss={() => { dismissed++; setShown(false); }}>Saved</Alert> : null}
        <Alert id="dl" onDismiss={() => {}} dismissLabel="Close notice">Label</Alert>
      </Box>;
    }
    await render(<App />);
    const b = el('dis').querySelector('button')!, r = b.getBoundingClientRect();
    expect([b.getAttribute('aria-label'), b.type, (b.querySelector('[data-icon]') as HTMLElement).dataset.icon, r.width, r.height, el('dl').querySelector('button')!.getAttribute('aria-label')])
      .toEqual(['Dismiss', 'button', 'close', 24, 24, 'Close notice']);
    await expect.element(page.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    b.focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => dismissed).toBe(1);
    expect(document.getElementById('dis')).toBe(null);
  });

  test('component tokens (--alert-bg-info, --alert-radius, --alert-padding-x) override one alert', async () => {
    await render(<Alert id="tok" style={{ '--alert-bg-info': 'rgb(1, 2, 3)', '--alert-radius': '3px', '--alert-padding-x': '7px' } as React.CSSProperties}>Tokens</Alert>);
    const s = css(el('tok'));
    expect([s.backgroundColor, s.borderTopLeftRadius, s.paddingLeft]).toEqual(['rgb(1, 2, 3)', '3px', '7px']);
  });

  test('contrast: title and message 4.5:1, icon 3:1, on all five tones in every theme', async () => {
    await render(<Box><Tones /></Box>);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const t of TONES) {
        const e = tone(t), bg = css(e).backgroundColor;
        for (const [sel, min] of [['.srp-alert__title', 4.5], ['.srp-alert__message', 4.5], ['.srp-alert__icon', 3]] as const) {
          const r = contrast(css(e.querySelector(sel)).color, bg); n++;
          if (r < min) low.push(`${th} ${t} ${sel}: ${r.toFixed(2)}`);
        }
      }
    }
    expect([low, n]).toEqual([[], 90]);
  });

  test('a link in an alert reads 4.5:1 in every theme, on the page and on bg-sunken: the text color, underlined, since the brand color falls under it on a status tint', async () => {
    await render(<div id="under" style={{ background: 'var(--bg-sunken)', padding: 8 }}><Box>{TONES.map((t) => <Alert key={t} data-t={t} tone={t} actions={<Link href="#card">Update card</Link>}>{'Message ' + t}</Alert>)}</Box></div>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const under of ['var(--bg)', 'var(--bg-sunken)']) {
        el('under').style.background = under;
        for (const t of TONES) {
          const a = tone(t).querySelector('a[href="#card"]')!, r = contrast(css(a).color, css(tone(t)).backgroundColor, under);
          if (r < 4.5 || css(a).textDecorationLine !== 'underline') low.push(`${th} ${under} ${t}: ${r.toFixed(2)} ${css(a).textDecorationLine}`);
        }
      }
    }
    expect(low).toEqual([]);
  });

  test('a secondary action reads 4.5:1 in every theme, resting and hovered, on the page and in a card: it sits on bg-raised, since the brand color falls under it on a status tint', async () => {
    await render(<div id="under" style={{ background: 'var(--bg)', padding: 8 }}><Box><Tones /></Box></div>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const under of ['var(--bg)', 'var(--bg-raised)']) {
        el('under').style.background = under;
        for (const t of TONES) {
          const b = tone(t).querySelector('button')!;
          for (const state of ['rest', 'hover'] as const) {
            if (state === 'hover') await userEvent.hover(b); else await userEvent.unhover(b);
            const r = contrast(css(b).color, layered(fillOf(b), layered(css(tone(t)).backgroundColor, color(under))), under);
            if (r < 4.5) low.push(`${th} ${under} ${t} ${state}: ${r.toFixed(2)}`);
          }
        }
      }
    }
    expect(low).toEqual([]);
  });

  test('an outline action is solid: no status tint shows through it, in any theme', async () => {
    await render(<Box>{TONES.map((t) => <Alert key={t} data-t={t} tone={t} actions={<><Button size="sm" variant="outline">Act</Button><Button size="sm" variant="outline" destructive>Delete</Button></>}>{'Message ' + t}</Alert>)}</Box>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const solid = color('var(--bg-raised)');
      for (const t of TONES) for (const b of tone(t).querySelectorAll('button')) expect(css(b).backgroundColor, `${th} ${t}`).toBe(solid);
    }
  });

  test('an outline action, the one the guide asks for, reads 4.5:1 on every tone in every theme, resting and hovered', async () => {
    await render(<Box>{TONES.map((t) => <Alert key={t} data-t={t} tone={t} actions={<Button size="sm" variant="outline">Act</Button>}>{'Message ' + t}</Alert>)}</Box>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const t of TONES) {
        const b = tone(t).querySelector('button')!;
        for (const state of ['rest', 'hover'] as const) {
          if (state === 'hover') await userEvent.hover(b); else await userEvent.unhover(b);
          const r = contrast(css(b).color, layered(fillOf(b), layered(css(tone(t)).backgroundColor, color('var(--bg)'))));
          if (r < 4.5) low.push(`${th} ${t} ${state}: ${r.toFixed(2)}`);
        }
      }
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('forced colors: a visible border', async () => {
    const restore = forcedColors();
    try {
      await render(<Alert id="def">Plain message</Alert>);
      const s = css(el('def'));
      expect(s.borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(s.borderTopStyle).toBe('solid');
    } finally { restore(); }
  });

  test('no errors or React warnings', async () => {
    const error = vi.spyOn(console, 'error');
    await render(<Box><Tones /><Alert onDismiss={() => {}}>x</Alert></Box>);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});

describe('the close button\'s balance', () => {
  test('the × sits as far in from the end edge as the icon from the start, level with the first line, in a short alert and a long one', async () => {
    await render(<div style={{ width: '360px' }}>
      <Alert id="short" tone="success" onDismiss={() => {}}>Changes saved.</Alert>
      <Alert id="long" title="Your payment method was declined by the bank, so the renewal didn't go through" onDismiss={() => {}}>We tried the card ending 4242 three times.</Alert>
    </div>);
    const got = ['short', 'long'].map((id) => {
      const a = document.getElementById(id)!, b = a.getBoundingClientRect();
      const icons = [...a.querySelectorAll('[data-icon]')], x = icons.find((i) => i.closest('button'))!.getBoundingClientRect();
      const icon = icons.find((i) => !i.closest('button'))!.getBoundingClientRect();
      const text = document.createTreeWalker(a, NodeFilter.SHOW_TEXT, (n) => n.textContent!.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT).nextNode()!.parentElement!;
      const line = text.getBoundingClientRect().top + parseFloat(css(text).lineHeight) / 2;
      return [Math.round((b.right - x.right) - (icon.left - b.left)), Math.round(x.top + x.height / 2 - line)];
    });
    expect(got).toEqual([[0, 0], [0, 0]]);
  });
});

describe('focus after dismissing (DQ1)', () => {
  function Page({ keep, move }: { keep?: boolean; move?: boolean }) {
    const [shown, setShown] = React.useState(true);
    return <>
      <button type="button" id="before">Before</button>
      {shown ? <Alert title="Saved" onDismiss={() => { if (move) document.getElementById('before')!.focus(); if (!keep) setShown(false); }} /> : null}
      <button type="button" id="after">After</button>
    </>;
  }
  const dismiss = () => (document.querySelector('[aria-label="Dismiss"]') as HTMLElement);

  test('the focused × moves focus to the next focusable element after the alert, not the page', async () => {
    await render(<Page />);
    dismiss().focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement?.id).toBe('after');
  });

  test('skips what isn\'t in the Tab order: tabs after it go to the selected one, not the first (L8E23)', async () => {
    function Tabbed() {
      const [shown, setShown] = React.useState(true);
      return <>{shown ? <Alert title="Saved" onDismiss={() => setShown(false)} /> : null}
        <div role="tablist" aria-label="Views"><button type="button" role="tab" id="t1" tabIndex={-1}>One</button><button type="button" role="tab" id="t2" aria-selected="true">Two</button></div></>;
    }
    await render(<Tabbed />);
    dismiss().focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement?.id).toBe('t2');
  });

  test('L8E75 skips a control that can\'t take focus, in a disabled <fieldset>: focus goes to the next one that can', async () => {
    function Fenced() {
      const [shown, setShown] = React.useState(true);
      return <>{shown ? <Alert title="Saved" onDismiss={() => setShown(false)} /> : null}
        <fieldset disabled><legend>Locked</legend><button type="button" id="off">Off</button></fieldset><button type="button" id="on">On</button></>;
    }
    await render(<Fenced />);
    dismiss().focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement?.id).toBe('on');
  });

  test('with nothing after it, focus goes to the element before it', async () => {
    function Last() {
      const [shown, setShown] = React.useState(true);
      return <><button type="button" id="before">Before</button>{shown ? <Alert title="Saved" onDismiss={() => setShown(false)} /> : null}</>;
    }
    await render(<Last />);
    dismiss().focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement?.id).toBe('before');
  });

  test('leaves focus alone when onDismiss moves it, or keeps the alert', async () => {
    await render(<Page move />);
    dismiss().focus();
    await userEvent.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 30));
    expect(document.activeElement?.id).toBe('before');
    await render(<Page keep />);
    const x = document.querySelectorAll<HTMLElement>('[aria-label="Dismiss"]');
    x[x.length - 1]!.focus();
    await userEvent.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 30));
    expect(document.activeElement).toBe(x[x.length - 1]);
  });
});

describe('Alert inside a shadow root (GR60)', () => {
  test('dismissing with the focused × moves focus to the next control in the shadow root, not to the page', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    function Own() {
      const [shown, setShown] = React.useState(true);
      return <>{shown ? <Alert onDismiss={() => setShown(false)}>Saved</Alert> : null}<button>After</button></>;
    }
    try {
      await render(<Own />, { container: inner });
      const root = host.shadowRoot!;
      (root.querySelector('button') as HTMLElement).focus();   // the Alert's ×, the first button
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => root.activeElement && root.activeElement.textContent).toBe('After');
    } finally { host.remove(); }
  });
  test('a long action label wraps onto more lines in a narrow box (240px), whole, not cut with an ellipsis (GR74)', async () => {
    const label = 'Review the three invoices that failed to send';
    await render(<div style={{ width: '240px' }}><Alert id="aw" title="Sync failed" actions={<><Button size="sm" variant="secondary">Retry</Button><Button size="sm" id="awreview">{label}</Button></>}>Some items didn’t sync.</Alert></div>);
    const b = el('awreview'), r = b.getBoundingClientRect(), q = el('aw').getBoundingClientRect();
    const text = [...b.querySelectorAll('*')].find((x) => x.textContent === label) as HTMLElement;
    expect([r.right <= q.right + 0.5, text.scrollWidth <= text.clientWidth + 1, r.height > 30, b.textContent]).toEqual([true, true, true, label]);
    expect(b.previousElementSibling!.getBoundingClientRect().height).toBe(24);
  });
  test('across a wide page the title and message keep a reading measure, about 65 characters a line; the box spans the width', async () => {
    const long = 'Your card ending 4242 expires next month, so add a new one before the 14th to keep the team plan running without a break in service.';
    await render(<div style={{ width: 1600 }}><Alert id="w" title={long}>{long}</Alert></div>);
    const lines = [...el('w').querySelectorAll('*')].filter((n) => n.children.length === 0 && n.textContent === long);
    const ch = (n: Element) => { const z = document.createElement('span'); z.textContent = '0'; n.append(z); const w = z.getBoundingClientRect().width; z.remove(); return w; };
    expect(lines.length).toBe(2);
    for (const n of lines) expect(Math.round(n.getBoundingClientRect().width / ch(n))).toBeLessThanOrEqual(65);
    expect(Math.round(el('w').getBoundingClientRect().width)).toBe(1600);
  });
});

describe('Alert: × pressed twice', () => {
  test('two quick presses before the app removes the alert call onDismiss once', async () => {
    const onDismiss = vi.fn();
    function App() {
      const [open, setOpen] = React.useState(true);
      return open ? <Alert tone="warning" title="Heads up" dismissLabel="Dismiss" onDismiss={() => { onDismiss(); setOpen(false); }}>Check your email.</Alert> : null;
    }
    await render(<App />);
    const b = page.getByRole('button', { name: 'Dismiss' }).element() as HTMLButtonElement;
    b.click();
    b.click();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  test('an Alert that stays and shows the next notice, with the same onDismiss, is dismissed again by its ×', async () => {
    const notices = ['Maintenance tonight', 'New billing page', 'Survey'];
    function App() {
      const [i, setI] = React.useState(0);
      const next = React.useCallback(() => setI((n) => n + 1), []);
      return i < notices.length ? <Alert title={notices[i]} dismissLabel="Dismiss" onDismiss={next}>Read more in the changelog.</Alert> : <p>All read</p>;
    }
    await render(<App />);
    await userEvent.click(page.getByRole('button', { name: 'Dismiss' }));
    await expect.element(page.getByText('New billing page')).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Dismiss' }));
    await expect.element(page.getByText('Survey')).toBeVisible();
  });
});
