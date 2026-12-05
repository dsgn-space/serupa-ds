import { describe, expect, test } from 'vitest';
import { bidi, isolate } from './bidi';
import { labels as arLabels } from '../labels/ar';

const FSI = '⁨', PDI = '⁩';

describe('bidi isolation of caller text', () => {
  test('an Arabic page isolates a Latin file name or column it reads out, so punctuation around it stays in place; Arabic text is left alone', () => {
    expect(arLabels.filterContains('Email', 'gmail.com')).toBe(`${FSI}Email${PDI} يحتوي على «${FSI}gmail.com${PDI}»`);
    expect(arLabels.filterContains('البريد', 'نص')).toBe('البريد يحتوي على «نص»');
  });
  test('a left-to-right page isolates Arabic or Hebrew text only; empty and already isolated text is unchanged', () => {
    expect([bidi('שלום'), bidi('مرحبا'), bidi('hello'), bidi(''), bidi(`${FSI}שלום${PDI}`)])
      .toEqual([`${FSI}שלום${PDI}`, `${FSI}مرحبا${PDI}`, 'hello', '', `${FSI}שלום${PDI}`]);
  });
  test('isolate gives text its own direction (LRI or RLI … PDI), and leaves it as it is without one', () => {
    expect([isolate('+62', 'ltr'), isolate('عربي', 'rtl'), isolate('x', undefined)]).toEqual(['⁦+62' + PDI, '⁧عربي' + PDI, 'x']);
  });
  test('a right-to-left page isolates any left-to-right letters, not only Latin: Cyrillic, Greek, Chinese, accented', () => {
    expect([bidi('Москва', 'rtl'), bidi('Αθήνα', 'rtl'), bidi('東京', 'rtl'), bidi('É', 'rtl'), bidi('שלום', 'rtl'), bidi('123', 'rtl')])
      .toEqual([`${FSI}Москва${PDI}`, `${FSI}Αθήνα${PDI}`, `${FSI}東京${PDI}`, `${FSI}É${PDI}`, 'שלום', '123']);
  });
  test('a left-to-right page isolates right-to-left scripts outside the first plane too', () => {
    expect(bidi('\u{10900}\u{10901}')).toBe(`${FSI}\u{10900}\u{10901}${PDI}`);
  });
});
