import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, server, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, drag, finger, forcedColors } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { Rating } from './Rating';
import { idLabels } from '../../internal/labels';
import { Field } from '../Field/Field';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const radios = (id: string) => [...el(id).querySelectorAll<HTMLInputElement>('input[type=radio]')];
const stars = (id: string) => [...el(id).children] as HTMLElement[];
// How many px of each star are filled: the star's second layer is the fill, clipped to its share.
const filled = (id: string) => stars(id).map((s) => Math.round((s.children[1] as HTMLElement).getBoundingClientRect().width));
const picked = (id: string) => radios(id).filter((r) => r.checked).map((r) => r.value);

describe('Rating', () => {
  test('a max that is Infinity is none: five stars, where it threw "Invalid array length"', async () => {
    await render(<Rating aria-label="Score" max={Infinity} />);
    expect(page.getByRole('radiogroup', { name: 'Score' }).element().querySelectorAll('input[type=radio]')).toHaveLength(5);
  });

  test('a role="radiogroup" of native radios, one per star, named "1 star"…"5 stars"; a click picks; the stars up to it fill; ref, className and other props reach the group', async () => {
    const ref = React.createRef<HTMLDivElement>();
    const calls: (number | null)[] = [];
    await render(<SerupaProvider locale="en-US"><Rating id="r" aria-label="Your rating" ref={ref} className="extra" data-x="y" onValueChange={(v) => calls.push(v)} /></SerupaProvider>);
    const group = page.getByRole('radiogroup', { name: 'Your rating' }).element();
    expect([group === el('r'), ref.current === group, el('r').className, el('r').dataset.x, el('r').dataset.component]).toEqual([true, true, 'srp-rating srp-rating--size-md extra', 'y', 'rating']);
    expect(radios('r').map((r) => r.getAttribute('aria-label'))).toEqual(['1 star', '2 stars', '3 stars', '4 stars', '5 stars']);
    expect([stars('r')[0]!.offsetWidth, filled('r')]).toEqual([24, [0, 0, 0, 0, 0]]);
    await userEvent.click(page.getByRole('radio', { name: '3 stars' }));
    expect([calls, picked('r'), filled('r')]).toEqual([[3], ['3'], [24, 24, 24, 0, 0]]);
  });

  test('keyboard: Tab reaches the group and the arrow keys pick, as in any radio group; sizes sm and lg are 20 and 32px', async () => {
    await render(<div><button id="before">Before</button><Rating id="k" aria-label="Keys" defaultValue={2} /><Rating id="s" aria-label="S" size="sm" /><Rating id="l" aria-label="L" size="lg" /></div>);
    el('before').focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(radios('k')[1]);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}');
    expect([picked('k'), filled('k')]).toEqual([['3'], [24, 24, 24, 0, 0]]);
    expect([stars('s')[0]!.offsetWidth, stars('l')[0]!.offsetWidth]).toEqual([20, 32]);
  });

  test('keyboard table: ArrowDown picks the next star and ArrowUp the one before; Space picks the focused star, and with clearable clears the picked one (FH1)', async () => {
    const calls: (number | null)[] = [];
    await render(<div><Rating id="ku" aria-label="Up down" defaultValue={2} /><Rating id="ks" aria-label="Space" clearable onValueChange={(v) => calls.push(v)} /></div>);
    radios('ku')[1]!.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const down = picked('ku');
    await userEvent.keyboard('{ArrowUp}');
    expect([down, picked('ku')]).toEqual([['4'], ['3']]);
    radios('ks')[2]!.focus();   // nothing picked yet
    await userEvent.keyboard(' ');
    const first = picked('ks');
    await userEvent.keyboard(' ');
    expect([first, picked('ks'), calls]).toEqual([['3'], [], [3, null]]);
  });

  test('allowHalf: two choices per star ("2.5 stars"), the start half of a star picks the half; right to left, the half fills from the right', async () => {
    await render(<SerupaProvider locale="en-US"><div><Rating id="h" aria-label="Half" allowHalf max={4} /><div dir="rtl"><Rating id="rt" aria-label="RTL" allowHalf defaultValue={1.5} max={3} /></div></div></SerupaProvider>);
    expect(radios('h').map((r) => r.getAttribute('aria-label'))).toEqual(['0.5 stars', '1 star', '1.5 stars', '2 stars', '2.5 stars', '3 stars', '3.5 stars', '4 stars']);
    await userEvent.click(stars('h')[2]!, { position: { x: 4, y: 12 } });
    expect([picked('h'), filled('h')]).toEqual([['2.5'], [24, 24, 12, 0]]);
    expect(document.activeElement).toBe(radios('h')[4]);
    const s = stars('rt')[1]!.getBoundingClientRect(), f = (stars('rt')[1]!.children[1] as HTMLElement).getBoundingClientRect();
    expect([filled('rt'), Math.round(s.right - f.right), stars('rt')[0]!.getBoundingClientRect().left > s.left]).toEqual([[24, 12, 0], 0, true]);
  });

  test('clearable: picking the current rating again, Backspace or Delete clears it; without clearable they don\'t', async () => {
    const calls: (number | null)[] = [];
    await render(<div><Rating id="c" aria-label="Clear" clearable defaultValue={4} onValueChange={(v) => calls.push(v)} /><Rating id="n" aria-label="Keep" defaultValue={4} /></div>);
    await userEvent.click(radios('c')[3]!);
    expect(picked('c')).toEqual([]);   // the stars under the pointer stay lit until it leaves
    await userEvent.click(radios('c')[1]!);
    await userEvent.keyboard('{Backspace}');
    await userEvent.click(radios('c')[0]!);
    await userEvent.keyboard('{Delete}');
    expect(calls).toEqual([null, 2, null, 1, null]);
    await userEvent.click(radios('n')[3]!);
    await userEvent.keyboard('{Backspace}');
    expect(picked('n')).toEqual(['4']);
  });

  test('hovering a star lights up the stars up to it without picking; leaving shows the rating again', async () => {
    await render(<Rating id="v" aria-label="Hover" defaultValue={1} />);
    await userEvent.hover(radios('v')[3]!);
    expect([filled('v'), picked('v')]).toEqual([[24, 24, 24, 24, 0], ['1']]);
    await userEvent.unhover(radios('v')[3]!);
    await userEvent.hover(document.body);
    await expect.poll(() => filled('v')).toEqual([24, 0, 0, 0, 0]);
  });

  test('L8E71 disabled, or in a disabled <fieldset>: hovering a star lights nothing, as nothing can be picked; aria-disabled on the group', async () => {
    await render(<div><Rating id="dh" aria-label="Off" disabled defaultValue={1} /><fieldset disabled><Rating id="df" aria-label="Fieldset" defaultValue={1} /></fieldset></div>);
    await userEvent.hover(el('dh').children[3]!);
    await userEvent.hover(el('df').children[3]!);
    expect([filled('dh'), filled('df'), el('df').getAttribute('aria-disabled')]).toEqual([[24, 0, 0, 0, 0], [24, 0, 0, 0, 0], 'true']);
  });

  test('readOnly: one role="img" named "4.3 out of 5" (after its own aria-label), any fraction drawn, no radios', async () => {
    await render(<SerupaProvider locale="en-US"><div><Rating id="ro" readOnly value={4.3} /><Rating id="ra" readOnly aria-label="Average" value={3.5} /></div></SerupaProvider>);
    expect([page.getByRole('img', { name: '4.3 out of 5' }).element() === el('ro'), radios('ro').length, filled('ro')]).toEqual([true, 0, [24, 24, 24, 24, 7]]);
    expect(el('ra').getAttribute('aria-label')).toBe('Average, 3.5 out of 5');
    // With base.css (svg max-width: 100%), the star in a share-wide fill is still drawn whole and clipped, not shrunk (GI1).
    expect(stars('ro').map((s) => Math.round((s.children[1]!.firstElementChild as Element).getBoundingClientRect().width))).toEqual([24, 24, 24, 24, 24]);
  });

  test('ten lg stars in 320px shrink alike to fit, square and drawn whole, down to the sm size; with room they stay 32px (GK2)', async () => {
    await render(<div><div style={{ width: '320px' }}><Rating id="nar" readOnly max={10} size="lg" value={7.5} /></div>
      <div style={{ width: '600px' }}><Rating id="wid" readOnly max={10} size="lg" value={7.5} /></div>
      <div style={{ width: '100px' }}><Rating id="tiny" readOnly max={10} size="lg" value={7.5} /></div></div>);
    const w = (e: Element) => Math.round(e.getBoundingClientRect().width * 10) / 10;
    const box = (id: string) => stars(id).map((s) => [w(s), Math.round(s.getBoundingClientRect().height * 10) / 10, w(s.children[1]!.firstElementChild as Element)]);
    const nar = box('nar');
    expect(el('nar').getBoundingClientRect().width).toBeLessThanOrEqual(320);
    expect(nar.every(([sw, sh, draw]) => sw === nar[0]![0] && sh === sw && draw === sw && sw! < 32 && sw! >= 20)).toBe(true);
    expect(box('wid').every(([sw, sh, draw]) => sw === 32 && sh === 32 && draw === 32)).toBe(true);
    expect(box('tiny').every(([sw]) => sw === 20)).toBe(true);
  });

  test('in a 320px grid column (a form layout) the ten lg stars shrink too, rather than widen the column (GM1)', async () => {
    await render(<div style={{ display: 'grid', width: '320px' }}><div><Rating id="gr" readOnly max={10} size="lg" value={7.5} /></div></div>);
    const sw = stars('gr').map((s) => Math.round(s.getBoundingClientRect().width * 10) / 10);
    expect([el('gr').parentElement!.getBoundingClientRect().width <= 320, el('gr').getBoundingClientRect().right - el('gr').parentElement!.getBoundingClientRect().left <= 320, sw.every((x) => x === sw[0] && x < 32 && x >= 20)]).toEqual([true, true, true]);
  });

  test('in a form: name sends the rating; form reset brings the default back; disabled and required reach the radios', async () => {
    await render(<form id="f"><Rating id="fr" aria-label="Form" name="stars" defaultValue={2} required /><Rating id="d" aria-label="Off" disabled defaultValue={3} /></form>);
    const form = el('f') as HTMLFormElement;
    await userEvent.click(radios('fr')[3]!);
    expect(new FormData(form).get('stars')).toBe('4');
    form.reset();
    await expect.poll(() => picked('fr')).toEqual(['2']);
    expect([radios('fr').every((r) => r.required), radios('d').every((r) => r.disabled), el('d').getAttribute('aria-disabled')]).toEqual([true, true, 'true']);
  });

  test('a value between the choices (3.3, or 3.7 with halves) checks the star it draws, so the radios, a screen reader and the form agree with the stars (L8E61)', async () => {
    await render(<div><Rating id="w" aria-label="Whole" value={3.3} /><Rating id="h" aria-label="Halves" allowHalf defaultValue={3.7} /></div>);
    expect([picked('w'), filled('w'), picked('h')]).toEqual([['3'], [24, 24, 24, 0, 0], ['3.5']]);
  });

  test('form: outside its form, its reset brings the default back too, in the stars as in the radios', async () => {
    await render(<><form id="of" /><Rating id="or" aria-label="Outside" name="stars" form="of" defaultValue={2} /></>);
    const form = el('of') as HTMLFormElement;
    const full = filled('or')[0];
    await userEvent.click(radios('or')[3]!);
    await userEvent.unhover(el('or'));
    expect(new FormData(form).get('stars')).toBe('4');
    form.reset();
    await expect.poll(() => filled('or').map((w) => w === full)).toEqual([true, true, false, false, false]);
    expect(picked('or')).toEqual(['2']);
  });

  test('in a Field: the label names the group and the hint describes it; an error takes the hint\'s place and marks it invalid', async () => {
    await render(<>
      <Field label="How was your stay?" hint="Pick again to clear."><Rating clearable /></Field>
      <Field label="How was the food?" hint="Pick again to clear." error="Pick a rating."><Rating clearable /></Field>
    </>);
    const said = (name: string) => { const g = page.getByRole('radiogroup', { name }).element(); return [g.getAttribute('aria-invalid'), g.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent)]; };
    expect([said('How was your stay?'), said('How was the food?')]).toEqual([[null, ['Pick again to clear.']], ['true', ['Pick a rating.']]]);
  });

  test('invalid shows on the stars: the empty ones take the danger color, 3:1 on the page in every theme', async () => {
    await render(<><Rating id="ok" aria-label="Fine" defaultValue={1} /><Rating id="bad" aria-label="Wrong" invalid defaultValue={1} /></>);
    const empty = (id: string) => css(stars(id)[4]!.children[0]!).color;
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const r = contrast(empty('bad'), css(document.body).backgroundColor);
      if (empty('bad') === empty('ok') || r < 3) low.push(`${th}: ${empty('bad')} ${r.toFixed(2)}`);
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
    // Outlines, not solid stars: an empty invalid row must not read as a full red rating.
    const svg = (id: string) => css(stars(id)[4]!.children[0]!.querySelector('svg'));
    const path = css(stars('bad')[4]!.children[0]!.querySelector('path'));
    // 2 screen pixels at every size: without non-scaling-stroke the 2px is 2 of the star's 960 drawing units, a hairline.
    expect([svg('ok').fill === 'none', svg('bad').fill, path.strokeWidth, path.vectorEffect]).toEqual([false, 'none', '2px', 'non-scaling-stroke']);
  });

  test('the filled stars are the bright yellow and the empty ones the gray fill, disabled too, in every theme', async () => {
    await render(<><Rating id="t" aria-label="Theme" defaultValue={1} /><Rating id="toff" aria-label="Off" defaultValue={1} disabled /></>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const paint = (id: string, star: number, layer: number) => css(stars(id)[star]!.children[layer]!).color;
      expect([paint('t', 0, 1), paint('t', 0, 0), paint('toff', 1, 0)], th).toEqual([color('var(--yellow)'), color('var(--fill)'), color('var(--fill)')]);
    }
    document.documentElement.removeAttribute('data-theme');
  });
  test('Indonesian names ("2,5 bintang", "4,5 dari 5")', () => {
    expect([idLabels.ratingStars(2.5, '2,5'), idLabels.ratingValue(4.5, 5, '4,5', '5'), idLabels.ratingStars(1, '1')]).toEqual(['2,5 bintang', '4,5 dari 5', '1 bintang']);
  });
  test('translated label packs honor locale-formatted decimals in ratingStars and ratingValue', async () => {
    const [{ labels: deLabels }, { labels: arLabels }] = await Promise.all([import('../../labels/de'), import('../../labels/ar')]);
    await render(
      <SerupaProvider locale="de-DE" labels={deLabels}>
        <div>
          <Rating id="rde" aria-label="Bewertung" allowHalf max={3} />
          <Rating id="rdero" readOnly value={4.5} />
        </div>
      </SerupaProvider>,
    );
    expect(radios('rde')[0]!.getAttribute('aria-label')).toBe('0,5 Sterne');
    expect(el('rdero').getAttribute('aria-label')).toBe('4,5 von 5');
    expect([arLabels.ratingStars(2.5, '٢٫٥'), arLabels.ratingValue(4.5, 5, '٤٫٥', '٥')]).toEqual(['٢٫٥ نجمة', '٤٫٥ من ٥']);
  });
  test('L8E88 in a required Field (or with aria-required): the radiogroup says it is required', async () => {
    await render(<><Field label="How was your stay?" required><Rating /></Field><Rating aria-label="Food" aria-required /></>);
    expect([page.getByRole('radiogroup', { name: 'How was your stay?' }).element().getAttribute('aria-required'), page.getByRole('radiogroup', { name: 'Food' }).element().getAttribute('aria-required')]).toEqual(['true', 'true']);
  });
  test('L8E89 a click on a Field\'s label, or ref.current.focus() (a form library focusing the first invalid field), focuses the picked star, else the first', async () => {
    const r = React.createRef<HTMLDivElement>();
    await render(<><Field label="How was your stay?"><Rating defaultValue={3} /></Field><Rating ref={r} aria-label="Food" /></>);
    const stay = page.getByRole('radiogroup', { name: 'How was your stay?' }).element();
    await userEvent.click(document.querySelector('label')!);
    expect(document.activeElement === stay.querySelectorAll('input')[2]).toBe(true);
    r.current!.focus();
    expect(document.activeElement === r.current!.querySelectorAll('input')[0]).toBe(true);
  });
  test('L8E92 autoFocus focuses the picked star (else the first), as it does on SegmentedControl and Slider', async () => {
    await render(<><button>Before</button><Rating aria-label="Stay" defaultValue={2} autoFocus /></>);
    await expect.poll(() => document.activeElement === page.getByRole('radiogroup', { name: 'Stay' }).element().querySelectorAll('input')[1]).toBe(true);
  });

  describe('target size (WCAG 2.5.8, GR104)', () => {
    // Each radio that takes presses: its box, and the distance between neighbours' centres.
    const targets = (id: string) => radios(id).filter((r) => getComputedStyle(r).pointerEvents !== 'none').map((r) => r.getBoundingClientRect());
    const pitch = (rs: DOMRect[]) => rs.slice(1).map((r, i) => Math.round((r.left + r.width / 2 - (rs[i]!.left + rs[i]!.width / 2)) * 10) / 10);
    test('every size, with and without halves: one target per star, at least 24px apart centre to centre, with no gap between them', async () => {
      await render(<div>{(['sm', 'md', 'lg'] as const).flatMap((sz) => [<Rating key={sz} id={'t-' + sz} aria-label={sz} size={sz} />, <Rating key={sz + 'h'} id={'th-' + sz} aria-label={sz + ' half'} size={sz} allowHalf />])}</div>);
      for (const id of ['t-sm', 'th-sm', 't-md', 'th-md', 't-lg', 'th-lg']) {
        const rs = targets(id);
        expect(rs.length, id).toBe(5);
        expect(pitch(rs).every((d) => d >= 24), id + ': ' + pitch(rs).join(' ')).toBe(true);
        expect(rs.slice(1).every((r, i) => Math.abs(r.left - rs[i]!.right) < 0.5), id).toBe(true);
      }
      expect(Math.round(stars('t-sm')[0]!.getBoundingClientRect().width)).toBe(20);
    });
    test('allowHalf: the start half of a star picks the half and the end half the whole, also right to left; hovering shows which', async () => {
      await render(<div><Rating id="hp" aria-label="Halves" allowHalf size="md" /><div dir="rtl"><Rating id="hr" aria-label="RTL" allowHalf size="md" /></div></div>);
      await userEvent.hover(stars('hp')[1]!, { position: { x: 5, y: 12 } });
      expect(filled('hp')).toEqual([24, 12, 0, 0, 0]);
      await userEvent.click(stars('hp')[1]!, { position: { x: 19, y: 12 } });
      expect(picked('hp')).toEqual(['2']);
      expect(document.activeElement).toBe(radios('hp')[3]);
      await userEvent.click(stars('hp')[3]!, { position: { x: 5, y: 12 } });
      expect(picked('hp')).toEqual(['3.5']);
      await userEvent.click(stars('hr')[0]!, { position: { x: 19, y: 12 } });
      expect(picked('hr')).toEqual(['0.5']);
      await userEvent.click(stars('hr')[0]!, { position: { x: 5, y: 12 } });
      expect(picked('hr')).toEqual(['1']);
    });
    test('a press in the gap between two stars picks the nearer one', async () => {
      await render(<Rating id="gp" aria-label="Gap" size="sm" />);
      const a = stars('gp')[1]!.getBoundingClientRect(), b = stars('gp')[2]!.getBoundingClientRect();
      expect(Math.round(b.left - a.right)).toBe(4);
      await userEvent.click(document.body, { position: { x: a.right + 1, y: a.top + 10 } });
      expect(picked('gp')).toEqual(['2']);
      await userEvent.click(document.body, { position: { x: b.left - 1, y: a.top + 10 } });
      expect(picked('gp')).toEqual(['3']);
    });
    test('allowHalf with clearable: pressing the picked half again clears it; the keys still reach every half', async () => {
      await render(<Rating id="hc" aria-label="Clear" allowHalf clearable defaultValue={1.5} />);
      await userEvent.click(stars('hc')[1]!, { position: { x: 4, y: 12 } });
      expect(picked('hc')).toEqual([]);
      radios('hc')[0]!.focus();
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      expect(picked('hc')).toEqual(['1.5']);
    });
    test('ten md stars in a narrow box stop shrinking at 22px, so they stay 24px apart', async () => {
      await render(<div style={{ width: '100px' }}><Rating id="nm" aria-label="Narrow" max={10} /></div>);
      const w = stars('nm').map((s) => Math.round(s.getBoundingClientRect().width * 10) / 10);
      expect(w.every((x) => x === 22), w.join(' ')).toBe(true);
      expect(pitch(targets('nm')).every((d) => d >= 24), pitch(targets('nm')).join(' ')).toBe(true);
    });
  });
});

describe('Rating in forced colors (GR270)', () => {
  test('an empty star is an outline in the text color, not GrayText, which means disabled; a disabled Rating is all GrayText', async () => {
    await render(<><Rating id="on" aria-label="Score" defaultValue={2} /><Rating id="off" aria-label="Off" defaultValue={2} disabled /></>);
    const empty = (id: string) => document.getElementById(id)!.querySelectorAll<HTMLElement>('[class$="__empty"]')[4]!, svg = (id: string) => empty(id).querySelector('svg')!;
    const r = await forcedColors(async (active) => (active ? {
      grayText: css(Object.assign(document.body.appendChild(document.createElement('span')), { style: 'color: GrayText' })).color,
      on: [css(empty('on')).color, css(svg('on')).stroke !== 'none', css(svg('on')).strokeWidth],
      off: css(empty('off')).color,
    } : null));
    if (r) {
      expect(r.on[0]).not.toBe(r.grayText);
      expect([r.on[1], r.on[2]]).toEqual([true, '56px']);
      expect(r.off).toBe(r.grayText);
    }
  });
  test('max is at most 20 stars: a count gone wrong (1000) draws 20, not a thousand', async () => {
    await render(<Rating aria-label="Score" max={1000} />);
    expect(page.getByRole('radio').elements().length).toBe(20);
  });
});

describe('Rating: Gemini, 24 December', () => {
  test('BUG-001: turned off under the pointer, it shows the rating again, not the preview', async () => {
    const view = await render(<Rating id="fv-rt1" aria-label="Score" defaultValue={1} />);
    await userEvent.hover(radios('fv-rt1')[3]!);
    expect(filled('fv-rt1')).toEqual([24, 24, 24, 24, 0]);
    await view.rerender(<Rating id="fv-rt1" aria-label="Score" defaultValue={1} disabled />);
    expect(filled('fv-rt1')).toEqual([24, 0, 0, 0, 0]);
  });
  test('BUG-002: a rating above a max that shrinks reads as the max', async () => {
    const view = await render(<SerupaProvider locale="en-US"><Rating id="fv-rt2" readOnly defaultValue={5} max={5} /></SerupaProvider>);
    expect(el('fv-rt2').getAttribute('aria-label')).toBe('5 out of 5');
    await view.rerender(<SerupaProvider locale="en-US"><Rating id="fv-rt2" readOnly defaultValue={5} max={3} /></SerupaProvider>);
    expect(el('fv-rt2').getAttribute('aria-label')).toBe('3 out of 3');
  });
  test('BUG-003: two quick presses on the picked star of a clearable rating clear it once', async () => {
    const calls: (number | null)[] = [];
    await render(<Rating id="fv-rt3" aria-label="Score" clearable defaultValue={3} onValueChange={(v) => calls.push(v)} />);
    const third = radios('fv-rt3')[2]!;
    third.click();
    third.click();
    expect(calls).not.toEqual([null, null]);
    expect(calls[0]).toBeNull();
  });
  test('BUG-009: disabled and read-only together is a disabled rating', async () => {
    await render(<Rating id="fv-rt4" aria-label="Score" disabled readOnly value={3} />);
    expect(el('fv-rt4').hasAttribute('data-readonly')).toBe(false);
    expect(el('fv-rt4').hasAttribute('data-disabled')).toBe(true);
  });
  test('a read-only rating with a name is still sent with its form, as read-only fields are', async () => {
    await render(<form id="rt-ro-form"><Rating aria-label="Score" name="score" readOnly value={4} /></form>);
    const sent = new FormData(document.getElementById('rt-ro-form') as HTMLFormElement);
    expect(sent.get('score')).toBe('4');
    // Still one image, with nothing to pick.
    expect(document.querySelectorAll('#rt-ro-form input:not([type="hidden"])')).toHaveLength(0);
  });
});

describe('Rating: slid across', () => {
  const spot = (id: string, star: number, share = 0.5) => { const b = stars(id)[star - 1]!.getBoundingClientRect(); return { x: b.left + b.width * share, y: b.top + b.height / 2 }; };
  const within = (id: string, p: { x: number; y: number }) => { const b = el(id).getBoundingClientRect(); return { x: p.x - b.left, y: p.y - b.top }; };

  test('with the mouse held down: letting go picks that star, once; back over the start, before the first star, picks the lowest and never clears', async () => {
    const calls: (number | null)[] = [];
    await render(<div style={{ padding: 40 }}><Rating id="r" aria-label="Score" clearable onValueChange={(v) => calls.push(v)} /></div>);
    await drag(el('r'), within('r', spot('r', 1)), within('r', spot('r', 4)));
    expect([calls, picked('r'), (document.activeElement as HTMLInputElement).value]).toEqual([[4], ['4'], '4']);
    // Away and back to the star it's on: the same rating, not cleared by the click a slide ends in.
    await drag(el('r'), within('r', spot('r', 4, 0.2)), within('r', spot('r', 4, 0.8)));
    expect(calls).toEqual([4]);
    await drag(el('r'), within('r', spot('r', 4)), { x: -20, y: 10 });
    expect([calls, picked('r')]).toEqual([[4, 1], ['1']]);
    await userEvent.keyboard('{ArrowRight}');
    expect(picked('r')).toEqual(['2']);
  });

  test('disabled, a slide picks nothing', async () => {
    const calls: (number | null)[] = [];
    await render(<Rating id="r" aria-label="Score" disabled defaultValue={2} onValueChange={(v) => calls.push(v)} />);
    await drag(el('r'), within('r', spot('r', 1)), within('r', spot('r', 4)));
    expect([calls, picked('r')]).toEqual([[], ['2']]);
  });

  test.runIf(server.browser === 'chromium')('with a finger: the stars light up as it goes, halves too, right to left too; up and down it scrolls and picks nothing', async () => {
    const calls: (number | null)[] = [];
    await render(<div dir="rtl" style={{ padding: 40, blockSize: 2000 }}><Rating id="r" aria-label="Score" size="lg" allowHalf onValueChange={(v) => calls.push(v)} /></div>);
    const lit = new Set<string>(), look = new MutationObserver(() => lit.add(filled('r').join()));
    look.observe(el('r'), { subtree: true, attributes: true, attributeFilter: ['style'] });
    await finger(spot('r', 1), spot('r', 4, 0.75));   // the start half of the fourth star, from the right
    look.disconnect();
    expect([calls, picked('r')]).toEqual([[3.5], ['3.5']]);
    expect(lit.size).toBeGreaterThan(3);
    const p = spot('r', 1);
    await finger(p, { x: p.x, y: p.y - 80 });
    expect(calls).toEqual([3.5]);
    window.scrollTo(0, 0);
  });
});
