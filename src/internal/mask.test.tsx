// The input mask's text and value (Input's mask, PhoneInput), and two small helpers beside it.
import { describe, expect, test } from 'vitest';
import { applyMask, parseMask, unmask } from './mask';
import { toMs } from './cssTime';
import { leave } from './leave';

describe('mask (Audit 5 CMP-08, bug hunt C08)', () => {
  test('a stray space or mark typed among the digits moves nothing: the plain 0 of 99-0-99 is not read as typed', () => {
    expect(unmask(parseMask('99-0-99'), '12 -0-34')).toBe('1234');
  });
  test('an emoji in the mask is one slot, so a leading typed 0 is kept', () => {
    const s = parseMask('📞-099');
    expect(unmask(s, applyMask(s, '05').text)).toBe('05');
  });
});

describe('toMs (Audit 5 CMP-07)', () => {
  test('reads the first of a list, in any case', () => {
    expect([toMs('200MS'), toMs('200ms, 0s'), toMs('.2s'), toMs('0.3S')]).toEqual([200, 200, 200, 300]);
  });
});

describe('leave (bug hunt C09)', () => {
  test('no URL, or only spaces, goes nowhere', () => {
    const was = window.location.href;
    expect([leave(''), leave('   ')]).toEqual([false, false]);
    expect(window.location.href).toBe(was);
  });
});
