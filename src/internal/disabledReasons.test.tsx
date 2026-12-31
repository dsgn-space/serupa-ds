import { describe, expect, test } from 'vitest';

/* A button a block or pattern turns off says why. Button's guide: "Prefer disabledReason to a bare disabled: people
   can reach the button and find out what to do instead of guessing." A bare disabled drops the button from the Tab
   order without a word, so a keyboard or screen reader user meets a form with its Back or Decline gone while it
   sends; with disabledReason it stays reachable (aria-disabled) and says why, as Checkout's and MultiStepForm's
   Change buttons already did. */
// Not yet, each with why, until its own change lands (both in the work queue):
const LATER: Record<string, string> = {
  // Regenerate is off while a reply streams; its reason needs a label in every language pack.
  AIChat: 'a new label in every pack',
  // An action's disabled comes from the app, so its reason has to as well: a new disabledReason on PageHeaderAction.
  PageHeader: 'an API addition',
};
const sources = import.meta.glob<string>(['../patterns/*/*.tsx', '../blocks/*/*.tsx', '!../**/*.stories.tsx', '!../**/*.test.tsx'], { eager: true, query: '?raw', import: 'default' });

/** Each `<Button …>` and `<IconButton …>` opening tag in a source, read to the `>` outside any `{…}`. */
export function buttonTags(src: string): string[] {
  const tags: string[] = [];
  for (const m of src.matchAll(/<(?:Icon)?Button(?![\w.])/g)) {
    let depth = 0, j = m.index + 1;
    for (; j < src.length; j++) {
      const c = src[j];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0 && src[j - 1] !== '=') break;
    }
    tags.push(src.slice(m.index, j + 1));
  }
  return tags;
}

describe('a block or pattern button that is turned off says why', () => {
  test('reads a tag to its own end, past arrows and JSX inside its props', () => {
    expect(buttonTags('<Button onClick={() => go(1)} disabled={busy}>Back</Button> <ButtonGroup>')).toEqual(['<Button onClick={() => go(1)} disabled={busy}>']);
  });

  test('every disabled one has a disabledReason', () => {
    const bare = Object.entries(sources).flatMap(([path, src]) => buttonTags(src)
      .filter(() => !LATER[path.split('/').at(-2)!])
      .filter((t) => /\sdisabled=\{/.test(t) && !/\sdisabledReason=/.test(t))
      .map((t) => `${path.split('/').at(-2)}: ${t.replace(/\s+/g, ' ').slice(0, 90)}`));
    expect(bare).toEqual([]);
  });
});
