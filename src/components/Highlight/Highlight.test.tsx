import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { THEMES, contrast, css } from '../../../tools/test/vitest/helpers';
import { Highlight, highlightRanges } from './Highlight';

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); });

const el = (id: string) => document.getElementById(id) as HTMLElement;
const marks = (id: string) => [...el(id).querySelectorAll('mark')].map((m) => m.textContent);

describe('Highlight', () => {
  test('marks the match in <mark>, keeps the rest as text; ref, className and props reach the <span>', async () => {
    const ref = React.createRef<HTMLSpanElement>();
    await render(<Highlight id="h" ref={ref} className="extra" data-x="y" query="pau">São Paulo</Highlight>);
    expect([el('h').tagName, el('h').className, el('h').dataset.component, el('h').dataset.x, ref.current === el('h'), el('h').innerHTML])
      .toEqual(['SPAN', 'srp-highlight extra', 'highlight', 'y', true, 'São <mark class="srp-highlight__mark">Pau</mark>lo']);
  });

  test('ignores case, accents and width, and marks the text as written: lodz → Łódź, strasse → Straße, sao → São, a decomposed é whole, full-width tokyo', async () => {
    await render(<>
      <Highlight id="a" query="lodz">Łódź, Poland</Highlight>
      <Highlight id="b" query="strasse">Straße des 17. Juni</Highlight>
      <Highlight id="c" query="SAO">São Paulo</Highlight>
      <Highlight id="d" query="cafe">{'Café Nero'}</Highlight>
      <Highlight id="e" query="tokyo">ｔｏｋｙｏ tower</Highlight>
    </>);
    expect(['a', 'b', 'c', 'd', 'e'].map(marks)).toEqual([['Łódź'], ['Straße'], ['São'], ['Café'], ['ｔｏｋｙｏ']]);
  });

  test('every match, not only the first (touching ones as one mark); words marks each word wherever it is; a list of terms; overlapping matches merge; an empty query marks nothing', async () => {
    await render(<>
      <Highlight id="all" query="an">Banana plantation</Highlight>
      <Highlight id="words" query="york new" words>New York, New Jersey</Highlight>
      <Highlight id="list" query={['ber', 'lin']}>Berlin</Highlight>
      <Highlight id="phrase" query="york new">New York</Highlight>
      <Highlight id="none" query="  ">Nothing</Highlight>
    </>);
    expect(['all', 'words', 'list', 'phrase', 'none'].map(marks)).toEqual([['anan', 'an'], ['New', 'York', 'New'], ['Berlin'], [], []]);
    expect(el('none').textContent).toBe('Nothing');
  });

  test('Greek capitals and a decomposed Cyrillic й are marked as the query reads them (L8E14)', () => {
    expect([highlightRanges('ΟΔΟΣ ΑΘΗΝΑΣ', 'οδος'), highlightRanges('ΑΣΤΥ', 'ΑΣ'), highlightRanges('мои мо\u0438\u0306', 'мой')]).toEqual([[[0, 4]], [[0, 2]], [[4, 8]]]);
  });

  test('highlightRanges: [start, end) offsets into the text, sorted and merged', () => {
    expect([highlightRanges('Łódź, Poland', 'lodz'), highlightRanges('Straße', 'ss'), highlightRanges('aaaa', ['aa', 'a']), highlightRanges('', 'x'), highlightRanges('x', '')])
      .toEqual([[[0, 4]], [[4, 5]], [[0, 4]], [], []]);
  });

  test('a match is semibold, not only tinted; its text keeps 4.5:1 on the tint in every theme; Mark and MarkText would apply in forced colors', async () => {
    await render(<p style={{ background: 'var(--bg-raised)' }}><Highlight id="c" query="match">a match here</Highlight></p>);
    const m = el('c').querySelector('mark')!;
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const r = contrast(css(m).color, css(m).backgroundColor);
      if (r < 4.5) low.push(`${th} ${r.toFixed(2)}`);
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect([low, css(m).fontWeight]).toEqual([[], '600']);
  });

  test('in an option or menu item a match keeps the text\'s weight (typing doesn\'t widen the letters) and is underlined instead', async () => {
    await render(<div role="listbox" aria-label="Cities">
      <div role="option" aria-selected="false" style={{ fontWeight: 400 }}><Highlight id="o" query="par">Paris</Highlight></div>
      <div role="menuitem" style={{ fontWeight: 500 }}><Highlight id="i" query="par">Parma</Highlight></div>
    </div>);
    const o = el('o').querySelector('mark')!, i = el('i').querySelector('mark')!;
    await document.fonts.ready;   // under load the font can still be on its way, and the swap changes the width
    const before = el('o').getBoundingClientRect().width;
    expect([css(o).fontWeight, css(o).textDecorationLine, css(i).fontWeight, css(i).textDecorationLine]).toEqual(['400', 'underline', '500', 'underline']);
    await render(<div role="option" aria-selected="false" style={{ fontWeight: 400 }}><Highlight id="w" query="">Paris</Highlight></div>);
    expect(Math.abs(el('w').getBoundingClientRect().width - before)).toBeLessThan(0.25);   // splitting the text can move it by a subpixel (5/32 px in WebKit); a bolder match adds whole pixels
  });

  test('a word longer than its box wraps, so at 320px the page doesn\'t scroll sideways (RF1, WCAG 1.4.10)', async () => {
    await page.viewport(320, 640);
    await render(<div id="box" style={{ width: '200px' }}><Highlight id="lt" query="kapitän">Donaudampfschifffahrtsgesellschaftskapitänskajüte, a cabin</Highlight></div>);
    expect([el('box').scrollWidth <= 201, el('lt').getBoundingClientRect().width <= 201]).toEqual([true, true]);
    expect(marks('lt')).toEqual(['kapitän']);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  });
});

describe('highlightRanges: a long text with no match', () => {
  test('is read once, not a letter at a time', () => {
    const text = 'The quick brown fox jumps over the lazy dog. '.repeat(23).slice(0, 1000);
    const was = String.prototype.normalize;
    let calls = 0;
    String.prototype.normalize = function (this: string, form?: string) { if (form === 'NFKD') calls++; return was.call(this, form); };
    try {
      expect(highlightRanges(text, 'zzqxj')).toEqual([]);
      expect(calls).toBeLessThanOrEqual(10);
    } finally {
      String.prototype.normalize = was;
    }
    expect(highlightRanges(text, 'LAZY')[0]).toEqual([35, 39]);
  });
});

describe('Highlight: kana voicing and flags (Gemini 1 Jan)', () => {
  test('unvoiced か doesn\'t match inside voiced が, ガ or ｶﾞ; が still matches them', () => {
    expect(highlightRanges('が', 'か')).toEqual([]);
    expect(highlightRanges('ガ', 'カ')).toEqual([]);
    expect(highlightRanges('ｶﾞ', 'か')).toEqual([]);
    expect(highlightRanges('が', 'が')).toEqual([[0, 1]]);
    expect(highlightRanges('ｶﾞ', 'が')).toEqual([[0, 2]]);
  });

  test('half a flag marks nothing; ß is still found by s', () => {
    expect(highlightRanges('Go 🇺🇸 now', '🇺')).toEqual([]);
    expect(highlightRanges('Go 🇺🇸 now', '🇺🇸')).toEqual([[3, 7]]);
    expect(highlightRanges('Straße', 'strasse')).toEqual([[0, 6]]);
  });
});
