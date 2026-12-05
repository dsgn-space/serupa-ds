import { describe, expect, test } from 'vitest';
import * as React from 'react';
import { render } from 'vitest-browser-react';
import { getPath, merge, readFlat, toNested } from './formValues';
import { Combobox } from '../components/Combobox/Combobox';
import { TransferList } from '../components/TransferList/TransferList';

describe('form values', () => {
  test('merge keeps a Date or a File as it is, and a list from the draft keeps its own length (an item removed stays removed)', () => {
    const file = new File(['world'], 'b.txt'), when = new Date('2026-06-15T00:00:00Z');
    const m = merge({ when: new Date(0), file: new File(['hello'], 'a.txt'), tags: ['a', 'b', 'c'], none: ['a'], deep: { a: 1, b: 2 } },
      { when, file, tags: ['x'], none: [], deep: { b: 3 } }) as Record<string, unknown>;
    expect([m.when, m.file, m.tags, m.none, m.deep]).toEqual([when, file, ['x'], [], { a: 1, b: 3 }]);
    expect([m.when === when, m.file === file]).toEqual([true, true]);
  });

  test('getPath reads own values only: a field named "toString" or "constructor" has none', () => {
    expect([getPath({}, 'toString'), getPath({ a: {} }, 'a.constructor'), getPath({ toString: 'x' }, 'toString')]).toEqual([undefined, undefined, 'x']);
  });

  test('a field that holds a list (Combobox multiple, TransferList) reads as a list with none, one or more chosen', async () => {
    const opts = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
    const read = async (chosen: string[]) => {
      const screen = await render(
        <form>
          <Combobox aria-label="Tags" multiple name="tags" options={opts} defaultValue={chosen} />
          <TransferList aria-label="Team" name="team" options={opts} defaultValue={chosen} />
          <Combobox aria-label="Off" multiple name="off" options={opts} defaultValue={chosen} disabled />
        </form>,
      );
      const { tags, team, off } = toNested(readFlat(document.querySelector('form')!));
      await screen.unmount();
      return { tags, team, off };
    };
    expect(await read([])).toEqual({ tags: [], team: [], off: undefined });
    expect(await read(['a'])).toEqual({ tags: ['a'], team: ['a'], off: undefined });
    expect(await read(['a', 'b'])).toEqual({ tags: ['a', 'b'], team: ['a', 'b'], off: undefined });
  });
});
