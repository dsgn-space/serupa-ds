// The docs' own helper: how the label table shows a label (docs/labelWord.ts).
//   node tools/test/docs-helpers.mjs
import { done, report } from './lib.mjs';
import { BUILT, labelWord } from '../../docs/labelWord.ts';

const R = [];
const t = (name, ok, detail) => R.push({ name, ok: !!ok, detail });

// A label that is a function is shown with a letter for each argument; one that can't be shown that way says so.
t('a label shown with a letter for each argument', labelWord((n, total) => `Step ${n} of ${total}`) === 'Step n of m' && labelWord((a, b, c) => `${a}–${b} of ${c}`) === 'n–m of k', labelWord((n, total) => `Step ${n} of ${total}`));
t('a string label as it is', labelWord('Close') === 'Close');
t('a label that looks a word up, gives nothing or throws is "(built from its arguments)"', [labelWord((k) => ({ bar: 'Bar chart' })[k]), labelWord(() => ''), labelWord((list) => list.join(' / ')), labelWord((c) => `${String({ red: 'Red' }[c]).replace(/^./, (x) => x.toUpperCase())}`)].every((w) => w === BUILT));

done(report('Docs helpers', R));
