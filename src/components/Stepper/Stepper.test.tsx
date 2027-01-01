import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css, forcedColors, press, seen, planFill, planBright, color } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { Stepper, type StepperStep } from './Stepper';

// The tests that read digits say they mean en-US: with no locale, a count is in the browser's digits ("٣" in ar-EG).
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;

const STEPS: StepperStep[] = [{ title: 'Account', description: 'Email and password' }, { title: 'Profile', optional: true }, { title: 'Billing' }, { title: 'Review' }];
const el = (id: string) => document.getElementById(id) as HTMLElement;
// A step (li) holds its head (a div, or a button when it can be pressed) and, after it, the connector line (a
// span). The head holds the indicator circle, then the text: the title, the description and "Optional".
const HEAD = ':scope > :first-child', CONN = ':scope > span', IND = `${HEAD} > span:first-child`, TEXT = `${HEAD} > span:last-child`;
// The same part in any step, from the nav.
const inStep = (sel: string) => sel.replace(':scope', 'li');
const TITLE = `${TEXT} > span:first-child`, DESC = `${TEXT} > span:nth-child(2)`, OPT = `${TEXT} > span:last-child`;
const lis = (id: string) => [...el(id).querySelectorAll('li')];
const rect = (e: Element) => e.getBoundingClientRect();
const steps = (id: string) => lis(id).map((li) => ({
  state: li.dataset.state, cur: li.getAttribute('aria-current'),
  ind: li.querySelector<HTMLElement>(`${IND} > [data-icon]`)?.dataset.icon || li.querySelector(IND)!.textContent,
  text: li.querySelector(TITLE)!.textContent, btn: !!li.querySelector('button'),
}));

let clicks: number[] = [], setCur: (n: number) => void = () => {};
function App(props: { sref?: React.Ref<HTMLElement> }) {
  const [c, set] = React.useState(2); setCur = set;
  return <div style={{ width: '640px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
    <Stepper id="st" steps={STEPS} current={c} ref={props.sref} className="extra" onStepClick={(i) => { clicks.push(i); set(i); }} />
    <Stepper id="err" steps={[{ title: 'Upload' }, { title: 'Check', status: 'error' }, { title: 'Done' }]} current={1} aria-label="Import" labels={{ error: 'needs attention' }} />
    <Stepper id="warn" steps={[{ title: 'Details' }, { title: 'Photos', status: 'warning' }, { title: 'Publish' }]} current={2} />
    <Stepper id="any" steps={STEPS} current={1} clickable="all" onStepClick={(i) => { clicks.push(i); }} />
    <Stepper id="ver" orientation="vertical" steps={STEPS} current={1} />
    <Stepper id="sm" size="sm" steps={STEPS} current={4} />
    <div dir="rtl"><Stepper id="rtl" steps={STEPS.slice(0, 3)} current={1} /></div>
    <Stepper id="tok" steps={STEPS.slice(0, 2)} current={0} style={{ '--stepper-bg-active': 'rgb(1, 2, 3)', '--stepper-text-active': 'rgb(4, 5, 6)' } as React.CSSProperties} />
    <Stepper id="tok-old" steps={STEPS.slice(0, 2)} current={0} style={{ '--stepper-active-bg': 'rgb(1, 2, 3)', '--stepper-active-text': 'rgb(4, 5, 6)' } as React.CSSProperties} />
    <Stepper id="tok-err" steps={[{ title: 'Upload', status: 'error' }, { title: 'Done' }]} current={1} style={{ '--stepper-bg-error': 'rgb(7, 8, 9)', '--stepper-text-error': 'rgb(4, 5, 6)' } as React.CSSProperties} />
  </div>;
}
const setup = async (sref?: React.Ref<HTMLElement>) => { clicks = []; await render(<App sref={sref} />, { wrapper: EnUS }); };

describe('Stepper', () => {
  test('the last step\'s title keeps its words whole on one line when the row has room, in a column as in a flex container', async () => {
    await render(<EnUS><div style={{ width: '868px' }}><Stepper id="ls" steps={STEPS} current={0} /></div>
      <div style={{ width: '868px', display: 'flex', flexDirection: 'column' }}><Stepper id="lc" steps={STEPS} current={0} onStepClick={() => {}} /></div></EnUS>);
    for (const id of ['ls', 'lc']) {
      const t = lis(id)[3]!.querySelector<HTMLElement>(inStep(TITLE))!, a = lis(id)[0]!.querySelector<HTMLElement>(inStep(TITLE))!;
      expect([id, t.textContent, Math.round(rect(t).height)]).toEqual([id, 'Review', Math.round(rect(a).height)]);
    }
  });

  test('step numbers are written in the digits of the locale, as Calendar writes its days: ٣ ٤ in ar-EG', async () => {
    await render(<SerupaProvider locale="ar-EG"><Stepper id="sar" current={1} steps={[{ title: 'One' }, { title: 'Two' }, { title: 'Three' }, { title: 'Four' }]} /></SerupaProvider>);
    const shown = [...el('sar').querySelectorAll(inStep(IND))].map((e) => e.textContent);
    expect(shown.slice(2)).toEqual(['٣', '٤']);
  });

  test('a <nav aria-label="Progress"> around an <ol> of 4 steps, 3 lines between them; description and "Optional"; ref and className reach the nav', async () => {
    const ref = React.createRef<HTMLElement>();
    await setup(ref);
    const n = el('st'), li = lis('st');
    expect([n.tagName, n.getAttribute('aria-label'), n.firstElementChild!.tagName, li.length, ref.current === n, n.dataset.component]).toEqual(['NAV', 'Progress', 'OL', 4, true, 'stepper']);
    expect(n.className).toMatch(/extra/);
    expect([li[0]!.querySelector(DESC)!.textContent, li[1]!.querySelector(OPT)!.textContent, n.querySelectorAll(inStep(CONN)).length]).toEqual(['Email and password', 'Optional', 3]);
  });

  test('current=2: steps 1 and 2 complete with a check (read as "…, completed"), step 3 current with aria-current="step", step 4 upcoming with its number; with onStepClick only completed steps are buttons', async () => {
    await setup();
    const s = steps('st');
    expect(s.map((x) => x.state)).toEqual(['complete', 'complete', 'current', 'upcoming']);
    expect(s.map((x) => x.ind)).toEqual(['check', 'check', '3', '4']);
    expect([s[0]!.text, s[2]!.cur, s.filter((x) => x.cur).length]).toEqual(['Account, completed', 'step', 1]);
    expect(s.map((x) => x.btn)).toEqual([true, true, false, false]);
  });

  test('forced colors: the current and completed circles are Highlight with HighlightText, kept as is (no backplate hides the number or check)', async () => {
    await render(<Stepper id="hc" steps={STEPS} current={1} />);
    const ind = (i: number) => lis('hc')[i]!.querySelector(IND)!;
    const r = await forcedColors((active) => active && [0, 1, 2].map((i) => css(ind(i)).forcedColorAdjust));
    if (r) expect(r).toEqual(['none', 'none', 'auto']);
  });

  test('clicking a completed step calls onStepClick with its index; it works from the keyboard too', async () => {
    await setup();
    await userEvent.click(el('st').querySelector('li:first-child button')!);
    expect([clicks.join(), steps('st')[0]!.state]).toEqual(['0', 'current']);
    React.act(() => setCur(2));
    el('st').querySelector<HTMLElement>('li:nth-child(2) button')!.focus();
    await userEvent.keyboard('{Enter}');
    expect(clicks.join()).toBe('0,1');
  });

  test('going back to a step keeps focus on it: the step it becomes holds focus, not the page, and Tab goes on from there (GN1)', async () => {
    function Back() { const [c, set] = React.useState(2); return <Stepper id="gn1" steps={STEPS} current={c} onStepClick={set} />; }
    await render(<Back />);
    el('gn1').querySelector<HTMLElement>('li:nth-child(2) button')!.focus();
    await userEvent.keyboard('{Enter}');
    const head = lis('gn1')[1]!.querySelector('[tabindex="-1"]')!;
    expect([steps('gn1')[1]!.state, document.activeElement === head, head.tagName, head.getAttribute('tabindex')]).toEqual(['current', true, 'DIV', '-1']);
    await userEvent.click(lis('gn1')[0]!.querySelector('button')!);
    expect([steps('gn1')[0]!.state, document.activeElement === lis('gn1')[0]!.querySelector('[tabindex="-1"]')]).toEqual(['current', true]);
  });

  test('going to a step whose onStepClick moves focus to a field of the app leaves focus there', async () => {
    function Back() {
      const [c, set] = React.useState(2), field = React.useRef<HTMLInputElement>(null);
      return <><Stepper id="mv" steps={STEPS} current={c} onStepClick={(i) => { set(i); field.current!.focus(); }} /><input ref={field} id="mvfield" aria-label="Name" /></>;
    }
    await render(<Back />);
    await userEvent.click(lis('mv')[0]!.querySelector('button')!);
    expect([steps('mv')[0]!.state, document.activeElement!.id]).toEqual(['current', 'mvfield']);
  });

  test('inside a shadow root, going to a step leaves focus where the click moved it, and otherwise keeps it on the step (GR95)', async () => {
    function Back() {
      const [c, set] = React.useState(2), field = React.useRef<HTMLInputElement>(null);
      return <><Stepper id="sgn" steps={STEPS} current={c} onStepClick={(i) => { set(i); if (i === 0) field.current!.focus(); }} /><input ref={field} id="sfield" aria-label="Name" /></>;
    }
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Back />, { container: inner });
      const root = host.shadowRoot!, items = () => [...root.getElementById('sgn')!.querySelectorAll('li')];
      items()[1]!.querySelector('button')!.focus();
      await userEvent.keyboard('{Enter}');
      expect(root.activeElement === items()[1]!.querySelector('[tabindex="-1"]')).toBe(true);
      // The app moved focus to a field of its own: it stays there.
      await userEvent.click(items()[0]!.querySelector('button')!);
      expect(root.activeElement?.id).toBe('sfield');
    } finally { host.remove(); }
  });

  test('keyboard table: Tab goes to each completed step\'s button and skips the rest; Space on one goes to that step; without onStepClick nothing takes focus (FH1)', async () => {
    const got: number[] = [];
    await render(<div><button id="kb-before">before</button><Stepper id="kb-st" steps={STEPS} current={2} onStepClick={(i) => got.push(i)} /><Stepper id="kb-plain" steps={STEPS} current={2} /><button id="kb-after">after</button></div>);
    el('kb-before').focus();
    const order: string[] = [];
    for (let i = 0; i < 3; i++) { await userEvent.tab(); order.push(document.activeElement?.closest('li')?.textContent?.slice(0, 7) || document.activeElement!.id); }
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(' ');
    expect([order, got]).toEqual([['Account', 'Profile', 'kb-after'], [1]]);
  });

  test('horizontal: 32px circles; each 2px line sits level with the circles\' middle, 8px from the text and the next circle', async () => {
    await setup();
    const geo = lis('st').slice(0, 3).map((li) => {
      const i = rect(li.querySelector(IND)!), c = rect(li.querySelector(CONN)!), nx = rect(li.nextElementSibling!.querySelector(IND)!), head = rect(li.querySelector(HEAD)!);
      return [Math.round((c.top + c.bottom) / 2 - (i.top + i.bottom) / 2), c.height, Math.round(c.left - head.right), Math.round(nx.left - c.right), Math.round(i.width)];
    });
    expect(geo).toEqual([[0, 2, 8, 8, 32], [0, 2, 8, 8, 32], [0, 2, 8, 8, 32]]);
  });

  test('lines after completed steps are primary, others the gray fill, as the circles they lead to, which have no edge; the current circle has no ring, and a warning is filled with a white mark', async () => {
    await setup();
    const li = lis('st'), c = (l: Element, s: string) => css(l.querySelector(s));
    expect(c(li[0]!, CONN).backgroundColor).not.toBe(c(li[2]!, CONN).backgroundColor);
    const fill = color('var(--fill)'), clear = 'rgba(0, 0, 0, 0)';
    expect([c(li[2]!, CONN).backgroundColor, c(li[3]!, IND).backgroundColor, c(li[3]!, IND).borderTopColor]).toEqual([fill, fill, clear]);
    expect(li.map((l) => c(l, IND).outlineStyle)).toEqual(['none', 'none', 'none', 'none']);
    const warn = css(lis('warn')[1]!.querySelector(IND));
    expect([warn.backgroundColor, warn.color]).toEqual([color('var(--warning)'), color('var(--white)')]);
  });

  test('status="error": danger circle with a mark, read as "…, needs attention" (labels); aria-label names the nav', async () => {
    await setup();
    const e = steps('err');
    expect([e[1]!.state, e[1]!.ind, e[1]!.text, el('err').getAttribute('aria-label')]).toEqual(['error', 'priority_high', 'Check, needs attention', 'Import']);
  });

  test('status="warning": a warning circle with a mark, read as "…, needs attention"; it wins over complete', async () => {
    await setup();
    const w = steps('warn');
    expect([w[1]!.state, w[1]!.ind, w[1]!.text, w[0]!.state]).toEqual(['warning', 'warning', 'Photos, needs attention', 'complete']);
    expect(css(lis('warn')[1]!.querySelector(IND)).backgroundColor).not.toBe(css(lis('err')[1]!.querySelector(IND)).backgroundColor);
  });

  test('clickable="all": every step but the current one is a button, upcoming ones too, and clicking one calls onStepClick', async () => {
    await setup();
    expect(steps('any').map((s) => s.btn)).toEqual([true, false, true, true]);
    await userEvent.click(lis('any')[3]!.querySelector('button')!);
    await userEvent.click(lis('any')[0]!.querySelector('button')!);
    expect(clicks).toEqual([3, 0]);
  });

  test('vertical: a 2px line runs down the middle of each circle, 8px from it and from the next', async () => {
    await setup();
    const v = lis('ver').slice(0, 3).map((li) => {
      const i = rect(li.querySelector(IND)!), c = rect(li.querySelector(CONN)!), nx = rect(li.nextElementSibling!.querySelector(IND)!);
      return [Math.round((c.left + c.right) / 2 - (i.left + i.right) / 2), c.width, Math.round(c.top - i.bottom), Math.round(nx.top - c.bottom)];
    });
    expect(v).toEqual([[0, 2, 8, 8], [0, 2, 8, 8], [0, 2, 8, 8]]);
  });

  test('sm: 24px circles, text-xs; current=steps.length marks every step complete, with no current step', async () => {
    await setup();
    expect([rect(el('sm').querySelector(inStep(IND))!).width, lis('sm').every((li) => li.dataset.state === 'complete'), !!el('sm').querySelector('[aria-current]'), css(el('sm').querySelector(inStep(TITLE))).fontSize]).toEqual([24, true, false, '12px']);
  });

  test('an upcoming step\'s number, title and line are fg-tertiary in both variants, and the title of one that can be clicked comes up to fg under the pointer; the current step and one that\'s loading keep theirs', async () => {
    const steps: StepperStep[] = [{ title: 'Account' }, { title: 'Billing', description: 'Card or invoice' }, { title: 'Check', description: 'A minute', status: 'loading' }];
    await render(<><Stepper id="up" steps={steps} current={0} clickable="all" onStepClick={() => {}} /><Stepper id="upbar" variant="bar" steps={steps} current={0} /></>);
    const ink = (li: Element, s: string) => css(li.querySelector(s)).color, t = (n: string) => color(`var(--${n})`);
    for (const id of ['up', 'upbar']) {
      const [now, next, busy] = lis(id);
      expect([ink(now!, TITLE), ink(next!, TITLE), ink(next!, DESC), ink(busy!, DESC)], id).toEqual([t('fg'), t('fg-tertiary'), t('fg-tertiary'), t('fg-secondary')]);
    }
    expect(ink(lis('up')[1]!, IND)).toBe(t('fg-tertiary'));
    await userEvent.hover(lis('up')[1]!.querySelector('button')!);
    expect(ink(lis('up')[1]!, TITLE)).toBe(t('fg'));
  });

  test('right-to-left: steps run from the right', async () => {
    await setup();
    const li = lis('rtl');
    expect(rect(li[0]!).left).toBeGreaterThan(rect(li[1]!).left);
  });

  test('contrast: numbers and text keep 4.5:1 (an upcoming step\'s are fg-tertiary, which Diki chose at 3:1), circles and the error mark 3:1, in every theme', async () => {
    await setup();
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const page = css(document.body).backgroundColor, li = lis('st'), err = lis('err')[1]!, c = (l: Element, s: string) => css(l.querySelector(s));
      const pairs: Array<[string, string, string, number]> = [
        ['upcoming number', c(li[3]!, IND).color, c(li[3]!, IND).backgroundColor, 3],
        ['current number', c(li[2]!, IND).color, c(li[2]!, IND).backgroundColor, 4.5],
        ['complete circle', seen(li[0]!.querySelector(IND)!), page, 3],
        ['error mark', c(err, IND).color, c(err, IND).backgroundColor, 3],
        ['title', c(li[0]!, TITLE).color, page, 4.5],
        ['description', c(li[0]!, DESC).color, page, 4.5]];
      for (const [k, fg, bg, min] of pairs) { const r = contrast(fg, bg); n++; if (r < min) low.push(`${th} ${k}: ${r.toFixed(2)}`); }
    }
    expect([planBright(planFill(low)), n]).toEqual([[], 36]);
  });

  test('--stepper-bg-active, --stepper-text-active, --stepper-bg-error and --stepper-text-error override one stepper; the old names, state first (--stepper-active-bg), are gone since 15.0.0', async () => {
    await setup();
    const look = (id: string) => { const c = css(el(id).querySelector(inStep(IND))); return `${c.backgroundColor} / ${c.color}`; };
    expect([look('tok'), look('tok-err')]).toEqual(['rgb(1, 2, 3) / rgb(4, 5, 6)', 'rgb(7, 8, 9) / rgb(4, 5, 6)']);
    expect(look('tok-old')).not.toContain('rgb(1, 2, 3)');
  });
  test('centered in a narrow box (a centered grid, as the guide\'s examples), a horizontal stepper takes the whole width: its circles never overlap, and the lines between them show', async () => {
    const steps = [{ title: 'Account', description: 'Email and password' }, { title: 'Profile', optional: true }, { title: 'Billing', description: 'Card or invoice' }, { title: 'Review' }];
    await render(<EnUS><div style={{ width: '440px', display: 'grid', placeItems: 'center' }}><Stepper id="cg" steps={steps} current={1} /></div></EnUS>);
    await expect.poll(() => el('cg').className).toMatch(/srp-stepper--compact/);
    const rects = [...el('cg').querySelectorAll(inStep(IND))].map((c) => c.getBoundingClientRect());
    const gaps = rects.slice(1).map((r, i) => Math.round(r.left - rects[i]!.right));
    expect([Math.round(el('cg').getBoundingClientRect().width), gaps.every((g) => g >= 24)]).toEqual([440, true]);
  });
  test('a long single word in a title wraps, in the line under the circles and in a vertical stepper, so 320px never scrolls sideways (RF1, WCAG 1.4.10)', async () => {
    const long = [{ title: 'Account' }, { title: 'Donaudampfschifffahrtsgesellschaftskapitänskajüte', optional: true }, { title: 'Review' }];
    await render(<div style={{ width: '320px' }}><Stepper id="lh" steps={long} current={1} /><Stepper id="lv" orientation="vertical" steps={long} current={1} /></div>);
    expect([el('lh').className.includes('srp-stepper--compact'), el('lh').scrollWidth <= 320, el('lv').scrollWidth <= 320]).toEqual([true, true, true]);
  });

  test('too narrow for the titles side by side (320px): circles only, "Step 3 of 4: Billing" under them, no sideways scroll; wide again: titles back', async () => {
    let setW: (w: number) => void = () => {};
    function Narrow() {
      const [w, set] = React.useState(320); setW = set;
      return <div id="box" style={{ width: w + 'px' }}><Stepper id="nar" steps={STEPS} current={2} /><Stepper id="nv" orientation="vertical" steps={STEPS} current={2} /></div>;
    }
    await render(<SerupaProvider locale="en"><Narrow /></SerupaProvider>);
    const n = el('nar');
    expect(n.className).toMatch(/srp-stepper--compact/);
    expect(n.scrollWidth).toBeLessThanOrEqual(320);
    const circles = [...n.querySelectorAll(inStep(IND))].map(rect);
    for (let i = 1; i < circles.length; i++) expect(circles[i]!.left).toBeGreaterThanOrEqual(circles[i - 1]!.right);
    const summary = n.querySelector(':scope > p') as HTMLElement;
    expect([summary.textContent, summary.getAttribute('aria-hidden')]).toEqual(['Step 3 of 4: Billing', 'true']);
    // The titles stay in the list for screen readers: clipped to 1px, not removed.
    const title = lis('nar')[0]!.querySelector(TEXT) as HTMLElement;
    expect([title.textContent, rect(title).width <= 1, css(title).display !== 'none']).toEqual(['Account, completedEmail and password', true, true]);
    expect(el('nv').className).not.toMatch(/compact/);
    setW(720);
    await expect.poll(() => n.className).not.toMatch(/compact/);
    expect(n.querySelector(':scope > p')).toBeNull();
    setW(320);
    await expect.poll(() => n.className).toMatch(/compact/);
  });

  test('eight steps in a 288px column: the lines shrink to 4px and the circles take the sm size, so the row fits; four steps keep the md circles (GN2)', async () => {
    const EIGHT = Array.from({ length: 8 }, (_, i) => ({ title: 'Step title ' + (i + 1) }));
    await render(<div style={{ width: '288px' }}><Stepper id="eight" steps={EIGHT} current={3} /><Stepper id="four" steps={STEPS} current={2} /></div>);
    const n = el('eight'), dots = (id: string) => [...el(id).querySelectorAll('li > * > :first-child')].map(rect);
    expect(n.className).toMatch(/srp-stepper--compact.*srp-stepper--tight/);
    expect(n.scrollWidth).toBeLessThanOrEqual(288);
    const d = dots('eight');
    expect(d.map((r) => r.width)).toEqual(Array(8).fill(24));
    for (let i = 1; i < d.length; i++) expect(d[i]!.left - d[i - 1]!.right).toBeGreaterThanOrEqual(8);
    expect(el('four').className).toMatch(/srp-stepper--compact/);
    expect(el('four').className).not.toMatch(/tight/);
    expect(dots('four').map((r) => r.width)).toEqual(Array(4).fill(32));
  });

  test('eight steps in a grid or flex item of a 320px page with 16px gutters fit too: the stepper takes the 288px it is given, LTR and RTL (GN2b)', async () => {
    const EIGHT = Array.from({ length: 8 }, (_, i) => ({ title: 'Step ' + (i + 1), description: 'Details for step ' + (i + 1) }));
    const page = (id: string, style: React.CSSProperties, dir?: string) => <div id={id + '-page'} dir={dir} style={{ width: '320px', padding: '0 16px', boxSizing: 'border-box', ...style }}><Stepper id={id} steps={EIGHT} current={3} /></div>;
    await render(<div>{page('gg', { display: 'grid' })}{page('gr', { display: 'grid' }, 'rtl')}{page('gf', { display: 'flex', flexDirection: 'column' })}</div>);
    for (const id of ['gg', 'gr', 'gf']) {
      await expect.poll(() => el(id).className).toMatch(/srp-stepper--tight/);
      expect([el(id).clientWidth, el(id).scrollWidth, el(id + '-page').scrollWidth]).toEqual([288, 288, 320]);
    }
  });

  test('pressed: while a step\'s head is held its indicator takes a wash of the text color over its fill (its held fill), and stays full size (ED1)', async () => {
    await render(<Stepper id="sp" steps={STEPS} current={2} onStepClick={() => {}} />);
    const head = document.querySelector('#sp button') as HTMLButtonElement, dot = head.firstElementChild as HTMLElement;
    const rest = css(dot).backgroundImage;
    const held = await press(head, () => [css(dot).backgroundImage, css(dot).scale.replace('none', '1')]);
    expect([rest, /gradient/.test(held[0]!), held[1]]).toEqual(['none', true, '1']);
  });
});

describe('Stepper before the script runs (GR62)', () => {
  const steps: StepperStep[] = [{ title: 'Account' }, { title: 'Profile', description: 'Your name and photo' }, { title: 'Review everything and confirm' }, { title: 'Done' }];
  // Lines in an element: its height over the line height.
  const lines = (e: HTMLElement) => Math.round(e.getBoundingClientRect().height / parseFloat(css(e).lineHeight));
  const words = (e: HTMLElement) => e.textContent.trim().split(/\s+/).length;
  test('server HTML on a 320px phone: no title breaks inside a word (one letter a line), and the row doesn\'t run off the page; once mounted it goes compact', async () => {
    await page.viewport(320, 640);
    const ui = <SerupaProvider locale="en-US"><Stepper steps={steps} current={1} /></SerupaProvider>;
    const host = document.createElement('div');
    host.style.width = '320px';
    host.innerHTML = renderToString(ui);
    document.body.append(host);
    try {
      const nav = host.querySelector<HTMLElement>('[data-component="stepper"]')!, titles = [...nav.querySelectorAll<HTMLElement>('ol *')].filter((e) => steps.some((st) => st.title === e.firstChild?.nodeValue));   // each title, by the text it starts with
      expect([nav.hasAttribute('data-fit'), titles.length, titles.every((t) => lines(t) <= words(t)), nav.scrollWidth <= 321]).toEqual([false, steps.length, true, true]);
    } finally { host.remove(); }
    await render(<div style={{ width: '320px' }} id="gr62">{ui}</div>);
    const nav = document.querySelector<HTMLElement>('#gr62 [data-component="stepper"]')!;
    expect([nav.hasAttribute('data-fit'), nav.classList.contains('srp-stepper--compact')]).toEqual([true, true]);
    await page.viewport(900, 700);
  });
});

describe('Stepper when web fonts load (GR65)', () => {
  test('titles that grow when the real font arrives fit again: the row goes compact though its own width never changed', async () => {
    const steps: StepperStep[] = [{ title: 'Account' }, { title: 'Profile' }, { title: 'Review' }, { title: 'Done' }];
    await render(<div style={{ width: '560px' }} id="gr65"><Stepper steps={steps} current={1} /></div>);
    const nav = document.querySelector<HTMLElement>('#gr65 [data-component="stepper"]')!;
    expect(nav.classList.contains('srp-stepper--compact')).toBe(false);
    // Stand in for the swap: the titles get wider (a wider face), the nav stays 560px, then the fonts report loaded.
    nav.style.letterSpacing = '0.6em';
    document.fonts.dispatchEvent(new Event('loadingdone'));
    await expect.poll(() => nav.classList.contains('srp-stepper--compact')).toBe(true);
  });
});

describe('Gemini, 24 December, BUG-013', () => {
test('a blocked onStepClick does not leave going ref stale to later steal focus', async () => {
  function Demo() {
    const [c, setC] = React.useState(0);
    const [showJump, setShowJump] = React.useState(true);
    return (
      <div>
        <Stepper
          id="fv-st1"
          steps={STEPS}
          current={c}
          clickable="all"
          onStepClick={() => {}}
        />
        {showJump ? (
          <button type="button" id="fv-st1-jump" onClick={() => { setShowJump(false); setC(2); }}>
            Jump
          </button>
        ) : null}
      </div>
    );
  }
  await render(<Demo />);
  await userEvent.click(lis('fv-st1')[2]!.querySelector('button')!);
  expect(document.activeElement).toBe(lis('fv-st1')[2]!.querySelector('button'));
  await userEvent.click(el('fv-st1-jump'));
  await expect.poll(() => steps('fv-st1')[2]!.state).toBe('current');
  expect(document.activeElement).toBe(document.body);
});

});

describe('Stepper: Gemini, 25 December (the kind of Breadcrumb AUD-003)', () => {
  test('its list keeps role="list", as its markers are off (Safari drops a list\'s role then)', async () => {
    await render(<Stepper id="g-s" steps={STEPS} current={1} />);
    const l = document.querySelector('#g-s ol')!;
    expect([getComputedStyle(l).listStyleType, l.getAttribute('role')]).toEqual(['none', 'list']);
  });
});

describe('Stepper: loading and bars', () => {
  test('status="loading": a spinner in place of the number or check, read as "…, Loading…"; a step already passed isn\'t complete until it ends', async () => {
    const at = (current: number) => <Stepper id="l" steps={[{ title: 'Upload' }, { title: 'Check', status: 'loading' }, { title: 'Import' }]} current={current} />;
    const { rerender } = await render(at(1), { wrapper: EnUS });
    const seen = () => { const li = lis('l')[1]!; return [li.dataset.state, li.querySelector(`${IND} [data-component="loader"]`) !== null, li.querySelector(IND)!.textContent, li.querySelector(TITLE)!.textContent]; };
    expect(seen()).toEqual(['current', true, '', 'Check, Loading…']);
    await rerender(at(2));
    expect(seen()).toEqual(['upcoming', true, '', 'Check, Loading…']);
    expect(rect(lis('l')[1]!.querySelector(`${IND} svg`)!).width).toBe(16);
  });

  const BARS: StepperStep[] = [{ title: 'Details' }, { title: 'Photos', status: 'warning' }, { title: 'Price', status: 'error' }, { title: 'Review' }, { title: 'Publish', status: 'loading' }];
  test('variant="bar": a 4px bar over each title, all as wide, in the state\'s color, with a mark by the title and no numbers or lines', async () => {
    await render(<div style={{ width: 700 }}><Stepper id="b" variant="bar" orientation="vertical" steps={BARS} current={3} onStepClick={() => {}} /></div>, { wrapper: EnUS });
    const bars = lis('b').map((li) => li.querySelector<HTMLElement>(IND)!);
    expect(new Set(bars.map((b) => [Math.round(rect(b).width), rect(b).height].join())).size).toBe(1);
    expect([rect(bars[0]!).height, new Set(bars.map((b) => rect(b).top)).size]).toEqual([4, 1]);
    expect(bars.map((b) => css(b).backgroundColor)).toEqual(['--accent', '--warning', '--danger', '--accent', '--fill'].map((t) => color(`var(${t})`)));
    expect(lis('b').map((li) => [li.querySelector<HTMLElement>('[data-icon]')?.dataset.icon ?? (li.querySelector('[data-component="loader"]') ? 'loader' : null), li.getAttribute('aria-current'), li.querySelector(TITLE)!.textContent])).toEqual([
      ['check', null, 'Details, completed'], ['warning', null, 'Photos, needs attention'], ['priority_high', null, 'Price, has an error'], [null, 'step', 'Review'], ['loader', null, 'Publish, Loading…']]);
    expect([el('b').querySelectorAll(inStep(CONN)).length, el('b').dataset.orientation]).toEqual([0, 'horizontal']);
    // The current title is in the text color, the others a step back.
    expect(lis('b').slice(2, 4).map((li) => css(li.querySelector(TITLE)).color)).toEqual([color('var(--fg-secondary)'), color('var(--fg)')]);
  });

  test('variant="bar" too narrow for its titles: the bars stay, one line under them, and each is still pressed over 24px', async () => {
    await render(<div style={{ width: 288 }}><Stepper id="b" variant="bar" steps={BARS} current={3} onStepClick={() => {}} /></div>, { wrapper: EnUS });
    await expect.poll(() => el('b').textContent).toContain('Step 4 of 5: Review');
    expect([el('b').scrollWidth <= 288, rect(lis('b')[0]!.querySelector('button')!).height >= 24]).toEqual([true, true]);
  });

  test('variant="bar": titles and marks keep their contrast in every theme', async () => {
    const low: string[] = [];
    try { for (const t of THEMES) { document.documentElement.dataset.theme = t; for (const [c, min] of [['--fg-secondary', 4.5], ['--fg', 4.5], ['--fg-accent', 3], ['--fg-danger', 3], ['--fg-warning', 3]] as const) { const r = contrast(`var(${c})`, css(document.body).backgroundColor); if (r < min) low.push(`${t} ${c} ${r.toFixed(2)}`); } } } finally { delete document.documentElement.dataset.theme; }
    expect(low).toEqual([]);
  });
});
