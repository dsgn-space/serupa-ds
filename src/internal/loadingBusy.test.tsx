import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { parts } from '../../tools/test/vitest/stories';

/* A page that is loading says it's busy, and stops once the load has failed (WCAG 4.1.3): a screen reader waits for
   the content rather than reading the placeholders, then reads the failure. Every pattern with a Loading and a
   LoadFailed story is checked, so a new one that leaves aria-busy out, or keeps it on a failure, fails here. */

const both = parts.filter(([, list]) => list.some(([s]) => s === 'Loading') && list.some(([s]) => s === 'LoadFailed'));
const busy = (root: Element) => root.querySelector('[aria-busy="true"]');

describe('a loading page says it is busy, and a failed load does not', () => {
  test.each(both)('%s', async (name, list) => {
    const story = (s: string) => list.find(([n]) => n === s)![1];
    const loading = await render(story('Loading'));
    const onLoad = !!busy(loading.container);
    await loading.unmount();
    const failed = await render(story('LoadFailed'));
    const onFail = busy(failed.container)?.outerHTML.slice(0, 80) ?? null;
    await failed.unmount();
    expect({ name, onLoad, onFail }).toEqual({ name, onLoad: true, onFail: null });
  });
});
