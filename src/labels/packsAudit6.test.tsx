import { expect, test } from 'vitest';
import * as cs from './cs';
import * as da from './da';
import * as el from './el';
import * as fi from './fi';
import * as he from './he';
import * as hi from './hi';
import * as it from './it';
import * as nb from './nb';
import * as ro from './ro';
import * as sv from './sv';

// Audit round 3: a count of one, as a reader of each language meets it. tools/test/label-packs.mjs checks that 1 and
// 5 each say something; these check that 1 is worded as one, where the language words it differently from many.
test('one unread notification is singular', () => {
  expect(da.labels.notificationsUnread(1)).toBe('Notifikationer, 1 ulæst');
  expect(nb.labels.notificationsUnread(1)).toBe('Varsler, 1 ulest');
  expect(sv.labels.notificationsUnread(1)).toBe('Aviseringar, 1 oläst');
  expect(fi.labels.notificationsUnread(1)).toBe('Ilmoitukset, 1 lukematon');
  expect(el.labels.notificationsUnread(1)).toBe('Ειδοποιήσεις, 1 μη αναγνωσμένη');
  expect(ro.labels.notificationsUnread(1)).toBe('Notificări, 1 necitită');
  expect(he.labels.notificationsUnread(1)).toBe('התראות, התראה אחת שלא נקראה');
  // Many stays as it was.
  expect(da.labels.notificationsUnread(5)).toBe('Notifikationer, 5 ulæste');
  expect(he.labels.notificationsUnread(5)).toBe('התראות, 5 שלא נקראו');
});
test('one more result, and one more person, are singular', () => {
  expect(cs.labels.moreResults(1, '1')).toBe('+1 další, pokračujte v psaní');
  expect(it.labels.moreResults(1, '1')).toBe('+1 altro, continua a scrivere');
  expect(fi.labels.moreResults(1, '1')).toBe('+1 muu, jatka kirjoittamista');
  expect(it.labels.avatarMore(1, '1')).toBe('un altro');
  expect(fi.labels.avatarMore(1, '1')).toBe('+1 muu');
  expect(cs.labels.moreResults(3, '3')).toBe('+3 další, pokračujte v psaní');
  expect(cs.labels.moreResults(5, '5')).toBe('+5 dalších, pokračujte v psaní');
});
test('one character left, and up to one file, are singular', () => {
  expect(fi.labels.charactersLeft(1)).toBe('1 merkki jäljellä.');
  expect(fi.labels.charactersLeft(5)).toBe('5 merkkiä jäljellä.');
  expect(hi.labels.fileTooMany('a.png', 1)).toBe('a.png नहीं जोड़ी गई: ज़्यादा से ज़्यादा 1 फ़ाइल।');
  expect(hi.labels.fileTooMany('a.png', 3)).toBe('a.png नहीं जोड़ी गई: ज़्यादा से ज़्यादा 3 फ़ाइलें।');
});
