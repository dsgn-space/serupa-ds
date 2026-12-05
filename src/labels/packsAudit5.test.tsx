import { expect, test } from 'vitest';
import * as ar from './ar';
import * as fa from './fa';
import * as hi from './hi';
import * as id from './id';

// The language-pack bugs of audit 5 and bug hunt v20, as a reader of each language meets them.
// tools/test/label-packs.mjs checks the same over every label; these are a sample that fails without the fix.
test('Arabic isolates a Latin name in what it says, so "Fix login" doesn\'t reorder the sentence', () => {
  expect(ar.labels.kanbanMoveTo('Fix login')).toContain('⁨Fix login⁩');
  expect(ar.labels.cascadePath(['Jawa Barat', 'Bogor'])).toContain('⁨');
});
test('Hindi counts put the total first: "5 में से 3" is 3 of 5', () => {
  expect(hi.labels.kanbanCount('3', '5')).toBe('5 में से 3');
});
test('Persian writes the slide count and a page number in Persian digits', () => {
  expect(fa.labels.slideOf(1, 5)).not.toMatch(/[0-9]/);
  expect(fa.labels.page(3)).not.toMatch(/[0-9]/);
});
test('Indonesian names a bad URL, and says nothing for a reason it doesn\'t know', () => {
  expect(id.labels.invalidValue({ reason: 'typeMismatch', type: 'url', length: 3 })).toMatch(/URL/);
  // A reason the browser may add later, outside the ones the type lists.
  const unknown = { reason: 'customError', type: 'text', length: 3 } as unknown as Parameters<typeof id.labels.invalidValue>[0];
  expect(id.labels.invalidValue(unknown)).toBe('');
});
