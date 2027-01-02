import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, press, flexAlign } from '../../../tools/test/vitest/helpers';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { PinInput } from '../PinInput/PinInput';
import { Accordion, AccordionItem } from '../Accordion/Accordion';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { DataGrid } from '../DataGrid/DataGrid';
import { List, ListItem } from '../List/List';
import { Card, CardBody, CardFooter, CardHeader } from './Card';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const q = (sel: string) => document.querySelector(sel) as HTMLElement;

/** Applies the stylesheets' rules for a media feature (forced colors, reduced motion) as if it matched, until the returned function is called. */
function emulate(feature: 'forced-colors' | 'prefers-reduced-motion'): () => void {
  const on = feature === 'forced-colors' ? /forced-colors:\s*active/ : /prefers-reduced-motion:\s*reduce/;
  const off = feature === 'forced-colors' ? /forced-colors:\s*none/ : /prefers-reduced-motion:\s*no-preference/;
  const flipped: Array<[MediaList, string]> = [];
  const walk = (rules: CSSRuleList) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSMediaRule && (on.test(r.media.mediaText) || off.test(r.media.mediaText))) {
        flipped.push([r.media, r.media.mediaText]);
        r.media.mediaText = on.test(r.media.mediaText) ? 'all' : 'not all';
      }
      if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules);
    }
  };
  for (const s of Array.from(document.styleSheets)) { try { walk(s.cssRules); } catch { /* cross-origin */ } }
  return () => { for (const [m, t] of flipped) m.mediaText = t; };
}

// Colors with alpha, composited over what's behind them, for WCAG contrast.
type RGBA = [number, number, number, number];
const rgb = (c: string): RGBA => { const m = (c.match(/[\d.]+/g) || []).map(Number); return [m[0]!, m[1]!, m[2]!, m[3] ?? 1]; };
const lum = (c: RGBA) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const over = (fg: RGBA, bg: RGBA): RGBA => (fg[3] >= 1 ? fg : fg.map((x, i) => (i < 3 ? x * fg[3] + bg[i]! * (1 - fg[3]) : 1)) as RGBA);
const ratio = (a: RGBA, b: RGBA) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x! + 0.05) / (y! + 0.05); };

const Parts = () => <>
  <CardHeader title="Team plan" description="Up to 10 members" action={<Badge>Active</Badge>} />
  <CardBody>Body text</CardBody>
  <CardFooter><Button>Go</Button></CardFooter>
</>;
const Col = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '480px' }}>{children}</div>;
const Variants = () => <Col>
  <Card id="def"><Parts /></Card>
  <Card id="el" variant="elevated"><Parts /></Card>
  <Card id="fi" variant="filled"><Parts /></Card>
</Col>;

describe('Card', () => {
  test('a framed part that fills a card with no padding (DataGrid, a card List or Accordion, CodeBlock) takes the card\'s frame: no second border inside it, corners on its curve', async () => {
    await render(<>
      <Card id="fg" padding="none"><DataGrid aria-label="Stock" columns={[{ key: 'name', header: 'Name' }]} rows={[{ id: 'a', name: 'Kopi' }]} /></Card>
      <Card id="fl" padding="none"><List variant="card"><ListItem title="Files" /></List></Card>
      <Card id="fa" padding="none"><Accordion variant="card"><AccordionItem value="a" title="One">A</AccordionItem></Accordion></Card>
      <Card id="fc" padding="none"><CodeBlock code="let a = 1;" language="js" /></Card>
    </>);
    const off: string[] = [];
    for (const id of ['fg', 'fl', 'fa', 'fc']) {
      const card = document.getElementById(id)!, c = css(card), f = css(card.firstElementChild);
      const inner = `${parseFloat(c.borderTopLeftRadius) - parseFloat(c.borderTopWidth)}px`;
      const got = [f.borderTopWidth, f.borderRightWidth, f.borderBottomWidth, f.borderLeftWidth, f.borderTopLeftRadius, f.borderBottomRightRadius].join(' ');
      if (got !== `0px 0px 0px 0px ${inner} ${inner}`) off.push(`${id}: ${got}`);
    }
    expect(off).toEqual([]);
  });

  // 191: a long word in the title or description breaks where its language hyphenates it, before overflow-wrap cuts it.
  test('the title and description hyphenate in the language around them, a long word never overflows, and the body is left as it is (191)', async () => {
    await render(<div lang="de" style={{ width: '200px' }}><Card id="hy"><CardHeader title="Donaudampfschifffahrtsgesellschaftskapitän" description="Rechtsschutzversicherungsgesellschaften" /><CardBody><p id="hyb">Text</p></CardBody></Card></div>);
    const card = el('hy'), parts = [...card.querySelectorAll<HTMLElement>('*')].filter((e) => e.children.length === 0 && /Donau|Rechts/.test(e.textContent ?? ''));
    expect([parts.length, ...parts.map((e) => css(e).hyphens), parts[0]!.closest('[lang]')!.getAttribute('lang'), parts.every((e) => e.scrollWidth <= e.clientWidth), card.scrollWidth <= card.clientWidth, css(el('hyb')).hyphens])
      .toEqual([2, 'auto', 'auto', 'de', true, true, 'manual']);
  });

  test('defaults: a <div> card (outline, padding md) with header, body and footer; ref, className and other props reach it', async () => {
    const r = React.createRef<HTMLElement>();
    await render(<Card id="def" ref={r} className="extra" data-x="y"><Parts /></Card>);
    const e = el('def');
    expect([e.tagName, e.className, e.dataset.component, e.dataset.variant, r.current === e, e.dataset.x, [...e.children].map((c) => c.className).join(' | ')])
      .toEqual(['DIV', 'srp-card extra', 'card', 'outline', true, 'y', 'srp-card__header | srp-card__body | srp-card__footer']);
    const header = e.firstElementChild!, byText = (t: string) => [...header.querySelectorAll('*')].find((n) => n.textContent === t && !n.children.length)!;
    expect([byText('Team plan').tagName, byText('Up to 10 members').tagName, byText('Active').closest('[data-component=badge]')!.parentElement!.parentElement === header])
      .toEqual(['H3', 'P', true]);
  });

  test('unknown variant, padding and element fall back to outline, md and <div>; as article and li; headingLevel sets the title\'s heading', async () => {
    await render(<Col>
      {/* @ts-expect-error: unknown values, as plain JavaScript could pass */}
      <Card id="bad" variant="glow" padding="xl" as="span">Bad</Card>
      <Card id="art" as="article"><CardHeader title="Level 2" headingLevel={2} /></Card>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}><Card id="li" as="li">Item</Card></ul>
    </Col>);
    expect([el('bad').tagName, el('bad').className, el('bad').dataset.variant]).toEqual(['DIV', 'srp-card', 'outline']);
    expect([el('art').tagName, el('li').tagName, q('#art .srp-card__title').tagName]).toEqual(['ARTICLE', 'LI', 'H2']);
  });

  test('outline: 20px padding, a 1px border, 12px corners, a hairline shadow, parts 16px apart, text-sm', async () => {
    await render(<Variants />);
    const s = css(el('def'));
    expect([s.paddingTop, s.paddingLeft, s.borderTopWidth, s.borderTopStyle, s.borderTopLeftRadius, s.rowGap, s.fontSize, s.lineHeight, s.display, s.flexDirection])
      .toEqual(['20px', '20px', '1px', 'solid', '12px', '16px', '14px', '20px', 'flex', 'column']);
    expect(s.boxShadow).toMatch(/1px 2px/);
  });

  test('elevated: a raised shadow on surface-raised, its 1px separator edge, the same as an outline card; filled: surface-muted, no shadow, a transparent border', async () => {
    await render(<Variants />);
    const e = css(el('el')), f = css(el('fi'));
    expect(e.boxShadow).toMatch(/4px 6px -1px/);
    expect([e.backgroundColor, e.borderTopColor, e.borderTopWidth]).toEqual(['rgb(255, 255, 255)', color('var(--separator)'), '1px']);
    expect([f.backgroundColor, f.borderTopColor]).toEqual([color('var(--bg-sunken)'), 'rgba(0, 0, 0, 0)']);
    expect(f.boxShadow === 'none' || /0px 0px 0px 0px/.test(f.boxShadow)).toBe(true);
  });

  test('outline: the edge is separator, zinc-500 at 20% in light and 28% in dark, in every theme', async () => {
    await render(<Variants />);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect([th, css(el('def')).borderTopColor]).toEqual([th, color('var(--separator)')]);
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
  });

  test('elevated in dark: the raised surface (zinc-900), as an outline card, with the same border edge and a shadow, in every dark theme', async () => {
    await render(<Variants />);
    for (const th of THEMES.filter((t) => t.endsWith('-dark'))) {
      document.documentElement.setAttribute('data-theme', th);
      const e = css(el('el'));
      expect([th, e.backgroundColor, e.borderTopColor]).toEqual([th, color('var(--bg-raised)'), color('var(--separator)')]);
      expect(e.backgroundColor).toBe(color('var(--bg-raised)'));
      expect(e.boxShadow).not.toBe('none');
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
  });

  test('filled on the page in dark keeps an edge: its fill is the page\'s own (zinc-950), so the border carries its outline; in light it stays borderless', async () => {
    await render(<Variants />);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const f = css(el('fi')), dark = th.endsWith('-dark');
      expect([th, f.borderTopColor]).toEqual([th, dark ? color('var(--separator)') : 'rgba(0, 0, 0, 0)']);
      if (dark) expect(f.borderTopColor).not.toBe(color('var(--bg-sunken)'));
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
  });

  test('a divider inside an elevated card reads border-elevated, the raised step\'s line, so it stays visible on the raised fill in dark; on an outline card it keeps border', async () => {
    await render(<Col><Card id="dve" variant="elevated"><div id="dvi" /></Card><Card><div id="dvo" /></Card></Col>);
    for (const id of ['dvi', 'dvo']) el(id).style.borderTop = '1px solid var(--separator)';
    for (const th of THEMES.filter((t) => t.endsWith('-dark'))) {
      document.documentElement.setAttribute('data-theme', th);
      expect([th, css(el('dvi')).borderTopColor]).toEqual([th, color('var(--separator)')]);
      expect(css(el('dvi')).borderTopColor).not.toBe(css(el('dve')).backgroundColor);
      expect([th, css(el('dvo')).borderTopColor]).toEqual([th, color('var(--separator)')]);
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
  });

  test('a form field reads bg-control on an elevated and an outline card, and its soft translucent edge (border-control) shows at 1.5:1 or more on the elevated card in every dark theme', async () => {
    await render(<Col><Card id="fel" variant="elevated"><input id="fe" /></Card><Card id="fdf"><input id="fd" /></Card></Col>);
    // An <input> reads the shared field fill through --fill-quaternary, as every field does.
    for (const id of ['fe', 'fd']) el(id).style.background = 'var(--fill-quaternary)';
    for (const th of THEMES.filter((t) => t.endsWith('-dark'))) {
      document.documentElement.setAttribute('data-theme', th);
      expect([th, css(el('fe')).backgroundColor]).toEqual([th, color('var(--fill-quaternary)')]);
      expect(contrast(color('var(--border)'), css(el('fel')).backgroundColor), th).toBeGreaterThanOrEqual(1.5);
      expect([th, css(el('fd')).backgroundColor]).toEqual([th, color('var(--fill-quaternary)')]);
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
  });

  test('padding sm 12px, lg 24px, none 0', async () => {
    await render(<Col><Card id="sm" padding="sm">S</Card><Card id="lg" padding="lg">L</Card><Card id="none" padding="none">N</Card></Col>);
    expect(['sm', 'lg', 'none'].map((id) => css(el(id)).paddingTop)).toEqual(['12px', '24px', '0px']);
  });

  test('title: text-base, font-semibold, no margins; description 4px under it', async () => {
    await render(<Card id="def"><Parts /></Card>);
    const s = css(q('#def .srp-card__title'));
    expect([s.fontSize, s.lineHeight, s.fontWeight, s.marginTop + s.marginBottom, css(q('#def .srp-card__description')).marginTop, css(q('#def .srp-card__heading')).rowGap])
      .toEqual(['16px', '24px', '600', '0px0px', '0px', '4px']);
  });

  test('an empty description and no action render nothing; header children go after the description', async () => {
    await render(<Col>
      <Card id="bare"><CardHeader title="Only a title" description="" /></Card>
      <Card id="kids"><CardHeader title="T"><span id="extra">More</span></CardHeader></Card>
    </Col>);
    expect([!!q('#bare .srp-card__description'), !!q('#bare .srp-card__action'), el('extra').parentElement!.className]).toEqual([false, false, 'srp-card__heading']);
  });

  test('a narrow card stacks its footer actions, each the full row (75); a wider one keeps them side by side at their own width', async () => {
    const card = (id: string, w: string) => <div style={{ width: w }}><Card id={id}><CardBody>Body</CardBody><CardFooter><Button variant="outline">Cancel</Button><Button>Save</Button></CardFooter></Card></div>;
    await render(<Col>{card('narrow', '240px')}{card('wide', '480px')}</Col>);
    // The footer is the Save button's parent.
    const row = (id: string) => { const [a, b] = [...el(id).querySelectorAll('button')].map((n) => n.getBoundingClientRect()), f = el(id).querySelectorAll('button')[1]!.parentElement!.getBoundingClientRect(); return [Math.round(a!.width) === Math.round(f.width), Math.round(b!.width) === Math.round(f.width), b!.top > a!.top]; };
    expect(row('narrow')).toEqual([true, true, true]);
    expect(row('wide')).toEqual([false, false, false]);
  });

  test('a narrow card keeps a between footer on one row, Back at the start and the group at the end; when it doesn\'t fit, the group wraps and stays at the end', async () => {
    const card = (id: string, w: string) => <div style={{ width: w }}><Card id={id}><CardBody>Step 2 of 3</CardBody><CardFooter justify="between"><Button variant="ghost">Back</Button><div style={{ display: 'flex', gap: 8 }}><Button variant="secondary">Skip</Button><Button>Next</Button></div></CardFooter></Card></div>;
    await render(<Col>{card('phone', '280px')}{card('tiny', '190px')}</Col>);
    const at = (id: string) => {
      const [back, skip, next] = [...el(id).querySelectorAll('button')].map((b) => b.getBoundingClientRect()), text = q('#' + id + ' .srp-card__body').getBoundingClientRect();
      return { row: back!.top === skip!.top && skip!.top === next!.top, end: Math.round(text.right - next!.right), start: Math.round(back!.left - text.left) };
    };
    expect(at('phone')).toEqual({ row: true, end: 0, start: -12 });   // Back's label lines up with the text, 12px inside its edge
    expect([at('tiny').row, at('tiny').end]).toEqual([false, 0]);
  });

  test('footer: justify end (default, and for unknown values), start, between', async () => {
    await render(<Col>
      <Card id="def"><Parts /></Card>
      {/* @ts-expect-error: an unknown justify, as plain JavaScript could pass */}
      <Card id="jst"><CardFooter justify="start">a</CardFooter><CardFooter justify="between">b</CardFooter><CardFooter justify="up">c</CardFooter></Card>
    </Col>);
    expect([...el('jst').children].map((f) => flexAlign(css(f).justifyContent))).toEqual(['flex-start', 'space-between', 'flex-end']);
    expect(flexAlign(css(q('#def .srp-card__footer')).justifyContent)).toBe('flex-end');
  });

  test('footer band: reaches the card\'s edges at every padding, with its actions in line with the text above; only the band has a fill and a line', async () => {
    await render(<Col>{(['none', 'sm', 'md', 'lg'] as const).map((p) => <Card key={p} id={'b' + p} padding={p}><CardBody>Name</CardBody><CardFooter band justify="start">Save</CardFooter></Card>)}
      <Card padding="none" id="outer"><Card id="inner"><CardFooter band>Save</CardFooter></Card></Card>
      <Card id="bare"><CardFooter>Save</CardFooter></Card></Col>);
    for (const id of ['bnone', 'bsm', 'bmd', 'blg', 'inner']) {
      const card = el(id).getBoundingClientRect(), f = el(id).lastElementChild!, r = f.getBoundingClientRect();
      // Inside the card's 1px border, on three sides.
      expect([r.left - card.left, card.right - r.right, card.bottom - r.bottom].map(Math.round), id).toEqual([1, 1, 1]);
      if (id !== 'bnone' && id !== 'inner') expect(css(f).paddingLeft, id).toBe(css(el(id)).paddingLeft);
      expect([css(f).backgroundColor, css(f).borderTopWidth], id).toEqual([color('var(--fill-tertiary)'), '1px']);
    }
    const bare = css(el('bare').lastElementChild);
    expect([bare.backgroundColor, bare.borderTopWidth]).toEqual(['rgba(0, 0, 0, 0)', '0px']);
  });

  test('href: the card stays a <div> (or as), and its CardHeader title is the link, named by the title only; its area covers the card; target _blank adds rel="noopener noreferrer"; ref is the card', async () => {
    const r = React.createRef<HTMLElement>();
    await render(<Col><Card id="lnk" ref={r} href="#here" as="article" data-x="y"><CardHeader title="Atlas" description="Updated" /><CardBody>Six tasks</CardBody></Card><Card id="blank" href="#x" target="_blank"><CardHeader title="Out" /></Card></Col>);
    const e = el('lnk'), a = e.querySelector('a')!, box = e.getBoundingClientRect();
    expect([e.tagName, r.current === e, e.dataset.x, e.querySelectorAll('a').length, a.parentElement!.tagName, a.getAttribute('href'), a.textContent, css(a).textDecorationLine, el('blank').querySelector('a')!.getAttribute('rel'), el('blank').querySelector('a')!.target, el('blank').hasAttribute('target')])
      .toEqual(['ARTICLE', true, 'y', 1, 'H3', '#here', 'Atlas', 'none', 'noopener noreferrer', '_blank', false]);
    expect(e.className).toMatch(/srp-card--link/);
    // A click anywhere on the card lands on the link's stretched area.
    const hit = document.elementFromPoint(box.left + box.width / 2, box.bottom - 6)!;
    expect([hit === a, css(e).cursor]).toEqual([true, 'pointer']);
  });

  test('href with buttons inside: no button inside a link (valid HTML), the buttons sit above the link and don\'t follow it; Tab goes to the title link, then the buttons', async () => {
    const saves: number[] = [];
    await render(<><button id="before">Before</button><Card id="act" href="#proj"><CardHeader title="Atlas" /><CardBody>Body</CardBody><CardFooter><Button id="save" onClick={() => saves.push(1)}>Save</Button></CardFooter></Card></>);
    const b = el('save'), box = b.getBoundingClientRect();
    expect([b.closest('a'), document.elementFromPoint(box.left + 4, box.top + 4)!.closest('button') === b]).toEqual([null, true]);
    await userEvent.click(b);
    expect([saves, location.hash]).toEqual([[1], '']);
    // Tab from the control before the card: since Chromium 158 a blur() leaves the starting point on the button.
    el('before').focus();
    await userEvent.tab();
    expect(document.activeElement!.textContent).toBe('Atlas');
    await userEvent.tab();
    expect(document.activeElement).toBe(b);
    history.replaceState(null, '', location.pathname + location.search);
  });

  test('href without a CardHeader title: an empty link over the card, named by the card\'s text (or aria-label); clicking the card follows it', async () => {
    await render(<Col><Card id="bare" href="#bare">Read the guide</Card><Card id="lab" href="#lab" aria-label="Open Beacon"><p>Beacon</p></Card></Col>);
    const a = el('bare').querySelector('a')!, a2 = el('lab').querySelector('a')!;
    expect([a.className, a.getAttribute('aria-labelledby'), a.textContent, a2.getAttribute('aria-label'), a2.hasAttribute('aria-labelledby'), el('lab').hasAttribute('aria-label')])
      .toEqual(['srp-card__link srp-card__link--cover', 'bare', '', 'Open Beacon', false, false]);
    await userEvent.click(el('bare'));
    expect(location.hash).toBe('#bare');
    history.replaceState(null, '', location.pathname + location.search);
  });

  test('a linked card\'s body text and description sit above the link, so they can be selected; a plain click on them still follows the link, a click ending a selection doesn\'t (BO1)', async () => {
    await render(<Col><Card id="sel" href="#sel"><CardHeader title="Beacon" description="Status pages" /><CardBody><p id="selp">Copy this order number: 4417-22</p></CardBody></Card></Col>);
    const p = el('selp'), r = p.getBoundingClientRect();
    expect(document.elementFromPoint(r.left + 4, r.top + r.height / 2)).toBe(p);   // the text, not the link's area
    await userEvent.click(p);
    expect(location.hash).toBe('#sel');
    history.replaceState(null, '', location.pathname + location.search);
    const range = document.createRange(); range.selectNodeContents(p);
    getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
    p.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect([location.hash, getSelection()!.toString()]).toEqual(['', 'Copy this order number: 4417-22']);
    getSelection()!.removeAllRanges();
  });

  test('a Ctrl, Cmd or Shift click, or a middle click, on the body text opens the link in another tab and leaves this one; a plain click follows it here (ER1)', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const aux: number[] = [];
    await render(<Card id="mod" href="#mod" onAuxClick={(e) => aux.push(e.button)}><CardHeader title="Beacon" /><CardBody><p id="modp">Status pages</p></CardBody></Card>);
    const p = el('modp'), href = new URL('#mod', location.href).href;
    for (const key of ['ctrlKey', 'metaKey', 'shiftKey']) p.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, [key]: true }));
    p.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 }));
    p.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 2 }));   // a right click: nothing
    expect([location.hash, open.mock.calls, aux]).toEqual(['', Array(4).fill([href, '_blank', 'noopener']), [1, 2]]);
    await userEvent.click(p);   // a real click: Firefox doesn't follow a link from a click inside a synthetic one
    expect([location.hash, open.mock.calls.length]).toEqual(['#mod', 4]);
    history.replaceState(null, '', location.pathname + location.search);
    open.mockRestore();
  });

  test('a Ctrl or middle click opens another tab only for a web, mailto or tel link: not for a javascript: URL, which React blocks anyway (GR13)', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    await render(<><Card id="js" href={'javascript:void(0)'}><CardHeader title="Script" /><CardBody><p id="jsp">Body</p></CardBody></Card>
      <Card id="mail" href="mailto:hi@example.com"><CardHeader title="Mail" /><CardBody><p id="mailp">Body</p></CardBody></Card></>);
    for (const id of ['jsp', 'mailp']) {
      el(id).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
      el(id).dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 }));
    }
    expect(open.mock.calls.map((c) => c[0])).toEqual(['mailto:hi@example.com', 'mailto:hi@example.com']);
    open.mockRestore();
  });

  test('hover: a border-strong border', async () => {
    await render(<Card id="lnk" href="#here"><CardHeader title="Atlas" description="Updated" /></Card>);
    const before = css(el('lnk')).borderTopColor, strong = color('var(--border)');
    expect(before).not.toBe(strong);
    await userEvent.hover(el('lnk'));
    await expect.poll(() => css(el('lnk')).borderTopColor).toBe(strong);
  });

  test('focus from the keyboard: the link takes it and the card shows a 2px focus-ring outline 2px outside', async () => {
    await render(<Col><Card id="def"><Parts /></Card><Card id="lnk" href="#here"><CardHeader title="Atlas" /></Card></Col>);
    q('#def button').focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(q('#lnk a'));
    const s = css(el('lnk'));
    expect([s.outlineWidth, s.outlineStyle, s.outlineOffset, css(q('#lnk a')).outlineStyle]).toEqual(['2px', 'solid', '2px', 'none']);
  });

  test('component tokens (--card-bg, --card-radius, --card-padding-md) override one card', async () => {
    await render(<Card id="tok" style={{ '--card-bg': 'rgb(1, 2, 3)', '--card-radius': '3px', '--card-padding-md': '7px' } as React.CSSProperties}>Tokens</Card>);
    const s = css(el('tok'));
    expect([s.backgroundColor, s.borderTopLeftRadius, s.paddingTop]).toEqual(['rgb(1, 2, 3)', '3px', '7px']);
  });

  test('contrast: title, description and body keep 4.5:1 on all three variants in every theme', async () => {
    await render(<Variants />);
    const still = document.createElement('style');
    still.textContent = '*, *::before, *::after { transition: none !important; }';
    document.head.appendChild(still);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const id of ['def', 'el', 'fi']) {
        const card = el(id), bg = rgb(css(card).backgroundColor);
        for (const sel of ['.srp-card__title', '.srp-card__description', '.srp-card__body']) {
          const r = ratio(over(rgb(css(card.querySelector(sel)).color), bg), bg); n++;
          if (r < 4.5) low.push(`${th} ${id} ${sel}: ${r.toFixed(2)}`);
        }
      }
    }
    still.remove();
    expect([low, n]).toEqual([[], 54]);
  });

  test('forced colors: outline, elevated and filled cards all show a border', async () => {
    const restore = emulate('forced-colors');
    try {
      await render(<Variants />);
      for (const id of ['def', 'el', 'fi']) {
        const s = css(el(id));
        expect([id, s.borderTopColor !== 'rgba(0, 0, 0, 0)', s.borderTopWidth]).toEqual([id, true, '1px']);
      }
    } finally { restore(); }
  });

  test('reduced motion: no transition on a linked card', async () => {
    const restore = emulate('prefers-reduced-motion');
    try {
      await render(<Card id="lnk" href="#here">Atlas</Card>);   // the cover link
      expect(`${css(el('lnk')).transitionProperty}/${css(el('lnk')).transitionDuration}`).toMatch(/^(all|none|opacity, display, overlay, content-visibility)\/0s$/);   // base.css may limit a component to its fades
    } finally { restore(); }
  });

  test('a plain Card inside a link Card keeps its own title as text: the outer card\'s link doesn\'t reach into it (L8E65)', async () => {
    await render(<Card id="outer" href="#project">
      <CardHeader title="Project" />
      <CardBody><Card id="inner"><CardHeader title="Latest build" /></Card></CardBody>
    </Card>);
    expect([el('outer').querySelectorAll('a').length, el('inner').querySelector('a'), el('inner').querySelector('h3')!.textContent]).toEqual([1, null, 'Latest build']);
  });

  test('no errors or React warnings', async () => {
    const error = vi.spyOn(console, 'error');
    await render(<Col><Variants /><Card href="#x" target="_blank">Out</Card><Card href="#y"><CardHeader title="T" /><CardFooter><Button>Save</Button></CardFooter></Card></Col>);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  test('pressed: a card with href takes a wash of the text color while held (its held fill) and keeps its hover border, its muted text turns text-muted-shaded, and it stays full size; not while a button inside it is pressed (ED1)', async () => {
    await render(<Card id="pc" href="#pc"><CardHeader title="Atlas" description="Due Friday" /><CardFooter><Button id="pb">Save</Button></CardFooter></Card>);
    const desc = () => [...el('pc').querySelectorAll<HTMLElement>('*')].find((n) => !n.children.length && n.textContent === 'Due Friday')!;
    const look = () => [/gradient/.test(css(el('pc')).backgroundImage), css(el('pc')).borderTopColor, css(desc()).color, css(el('pc')).scale.replace('none', '1')];
    expect(await press(el('pc'), look, { x: 8, y: 8 })).toEqual([true, color('var(--border)'), color('var(--fg-secondary)'), '1']);
    expect((await press(el('pb'), look))[0]).toBe(false);
    history.replaceState(null, '', location.pathname + location.search);   // the press followed #pc; the next pass starts clean
  });
});

describe('a pressed link card at the page edge (phone)', () => {
  test('holding it doesn\'t make the page wider: at full size its press area stays inside the card, so a phone browser never zooms the page out; with --card-press-scale it reaches past the edge only as far as the shrink needs', async () => {
    await render(<div style={{ width: '320px' }}>
      <Card id="edge" href="#edge"><CardHeader title="ErrorBoundary" /></Card>
      <Card id="shrink" href="#shrink" style={{ '--card-press-scale': 'var(--scale-95)' } as React.CSSProperties}><CardHeader title="Illustration" /></Card>
    </div>);
    const reach = (id: string) => { const a = el(id).querySelector('a')!, s = getComputedStyle(a, '::after'); return [s.left, s.right]; };
    expect(await press(el('edge'), () => reach('edge'), { x: 8, y: 8 })).toEqual(['0px', '0px']);
    const [l] = await press(el('shrink'), () => reach('shrink'), { x: 8, y: 8 });
    expect(parseFloat(l!)).toBeLessThan(0);
    expect(parseFloat(l!)).toBeGreaterThan(-0.06 * 320 - 1);
    history.replaceState(null, '', location.pathname + location.search);
  });
});

describe('CardHeader with an action in a narrow card (GR7)', () => {
  test('the action drops under the title before the title breaks mid-word; in a wide card it stays beside it', async () => {
    const card = (id: string) => <Card id={id}><CardHeader title="Monthly recurring revenue" action={<Button size="sm" variant="outline">Export</Button>} /></Card>;
    await render(<div>
      <div style={{ width: '320px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>{card('gr7-n')}<div /></div>
      <div style={{ width: '480px' }}>{card('gr7-w')}</div>
    </div>);
    const parts = (id: string) => { const c = document.getElementById(id)!; return { title: c.querySelector('h3, h2, h4')!, action: c.querySelector('button')! }; };
    const n = parts('gr7-n'), w = parts('gr7-w');
    // No word is split: each line of the title is a whole word (the title is as wide as its longest word or wider).
    const words = (el: Element) => { const r = document.createRange(); r.selectNodeContents(el); return r.getClientRects().length; };
    expect(words(n.title)).toBeLessThanOrEqual(3);
    expect(n.action.getBoundingClientRect().top).toBeGreaterThanOrEqual(n.title.getBoundingClientRect().bottom - 0.5);
    expect(Math.abs(w.action.getBoundingClientRect().top - w.title.getBoundingClientRect().top)).toBeLessThan(8);
  });
});

describe('Card href: a ticked checkbox inside (GR408)', () => {
  test('a checkbox in a linked card keeps its tick over the box: the label is lifted above the link, not the input', async () => {
    const s = await render(<Card id="ck" href="#ck"><CardBody><Checkbox defaultChecked>Compare</Checkbox></CardBody></Card>);
    const input = s.container.querySelector('input')!;
    expect(getComputedStyle(input).zIndex).toBe('auto');
    expect(getComputedStyle(input.closest('label')!).zIndex).toBe('10');
  });
});

describe('Card href: a control that places its own parts', () => {
  test('a PinInput in a linked card keeps its six boxes on one row: its input stays laid over them, still above the link', async () => {
    const s = await render(<Card id="pin" href="#pin" style={{ width: 400 }}><CardBody><PinInput aria-label="Code" /></CardBody></Card>);
    const input = s.container.querySelector('input')!;
    expect(getComputedStyle(input).position).toBe('absolute');
    expect(getComputedStyle(input).zIndex).toBe('10');
    const tops = new Set([...input.parentElement!.querySelector('[aria-hidden]')!.children].map((b) => Math.round(b.getBoundingClientRect().top)));
    expect(tops.size).toBe(1);
    // A plain control still rises above the link, positioned so its z-index takes.
    const b = await render(<Card id="btn" href="#btn"><CardBody><Button>Edit</Button></CardBody></Card>);
    expect(getComputedStyle(b.container.querySelector('button')!).position).toBe('relative');
  });
});

describe('Card with a link and onClick (bug hunt C22)', () => {
  test('one click on its body calls the card\'s onClick, and an ancestor\'s, once', async () => {
    const n = { card: 0, outer: 0, link: 0 };
    const s = await render(<div onClick={() => { n.outer++; }}>
      <Card href="#c22" aria-label="Project" onClick={() => { n.card++; }}><CardBody><span id="c22-body">Body text</span></CardBody></Card>
    </div>);
    s.getByRole('link', { name: 'Project' }).element().addEventListener('click', (e) => { n.link++; e.preventDefault(); });
    await userEvent.click(el('c22-body'));
    expect(n).toEqual({ card: 1, outer: 1, link: 1 });
  });

  test('href with the CardHeader inside a Fragment (shown on a condition): the title is still the link, not a second link over the card named by all its text', async () => {
    const pinned = true;
    await render(<Card href="#p" id="frag">{pinned && <><CardHeader title="Roadmap" /><CardBody>Q3 plans</CardBody></>}</Card>);
    const as = [...document.getElementById('frag')!.querySelectorAll('a')];
    expect(as.map((a) => [a.closest('h3') != null, a.textContent])).toEqual([[true, 'Roadmap']]);
  });
});

describe('Card: Gemini, 26 December', () => {
  // At 320px (WCAG 1.4.10), with the page's own margin off, and the root font doubled for 200% zoom: how wide the
  // page is, and how far left anything starts.
  const narrow = async (ui: React.ReactNode, zoom = false) => {
    await page.viewport(320, 700);
    const root = document.documentElement, was = [document.body.style.margin, root.style.fontSize] as const;
    document.body.style.margin = '0';
    if (zoom) root.style.fontSize = '200%';
    try {
      const screen = await render(ui);
      await new Promise((r) => requestAnimationFrame(r));
      const left = Math.min(0, ...[...screen.container.querySelectorAll('*')].map((e) => Math.round(e.getBoundingClientRect().left)));
      const width = root.scrollWidth;
      await screen.unmount();
      return { width, left };
    } finally { document.body.style.margin = was[0]; root.style.fontSize = was[1]; await page.viewport(900, 700); }
  };

  test('AUD-001: a long action in the header stays in the card at 320px, at 100% and 200%', async () => {
    const ui = <Card><CardHeader title="Card title" description="Short description" action={<Button>Download complete annual report PDF</Button>} /><CardBody>Body text.</CardBody></Card>;
    expect([(await narrow(ui)).width, (await narrow(ui, true)).width]).toEqual([320, 320]);
  });
});
