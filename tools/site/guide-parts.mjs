// What the docs site shows of a component's guide (its README.md). The README is the whole reference: GitHub, Storybook,
// `npx serupa-docs` and "Copy for AI" give all of it. A component's page on the site shows only what someone choosing or
// using the component needs, so it reads in a minute (site/src/ComponentPage.tsx):
//   the first sentence, "When to use", "When not to use", "### Good to know", "### Do and don't", "### Keyboard" and the
//   token table. The examples come from the stories and the props from the types.
// tools/test/guides.mjs holds each of these to LIMITS, so a page can't grow back.
// The page runs this in the browser, so nothing here reads a file or imports what does.

/** The first sentence of a guide (README.md), without its Markdown links, code ticks or emphasis: what the component is for. */
export function summaryOf(guide) {
  const intro = (/^# .*\n+([^\n#`|<{-][^\n]*)/m.exec(guide) || [])[1] ?? '';
  return (/^.*?[.!?](?=\s|$)/.exec(intro) || [intro])[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/`/g, '').replace(/\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g, '$1$2');
}

/** The components whose page is the short one. The others still show their whole guide. */
export const SHORT_PAGES = ['Switch'];

/** How long each part may be: `words` in the whole part or in one bullet, `items` how many bullets. */
export const LIMITS = {
  lead: { words: 20 },
  use: { items: 4, words: 20 },
  instead: { items: 5, words: 16 },
  know: { items: 5, words: 24 },
};

const LINK = /\[([^\]]+)\]\(\.\.\/(\w+)\/README\.md(?:#[\w-]+)?\)/;

/** The text under a heading, up to the next heading of its level or higher. */
function section(md, level, name) {
  const mark = '#'.repeat(level);
  const lines = md.split('\n');
  const at = lines.findIndex((l) => l.trim() === `${mark} ${name}`);
  if (at < 0) return '';
  let fenced = false;
  const end = lines.findIndex((l, i) => {
    if (i <= at) return false;
    if (l.startsWith('```')) fenced = !fenced;
    return !fenced && new RegExp(`^#{1,${level}} `).test(l);
  });
  return lines.slice(at + 1, end < 0 ? undefined : end).join('\n').trim();
}
/** A list's top-level bullets, each on one line. */
const bullets = (text) => text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());

/**
 * The parts of a guide the site shows.
 * @param {string} guide the README's text
 * @returns {{ lead: string, use: string[], instead: { when: string, name: string | null, text: string }[], know: string[], keys: { keys: string, does: string }[], tokens: string }}
 */
export function guideParts(guide) {
  const instead = bullets(section(guide, 2, 'When not to use')).map((text) => {
    const link = LINK.exec(text);
    // "A form that waits for Save: use [Checkbox](…)." gives the situation and the component to use in it.
    const when = /^(.+?): use /.exec(text)?.[1];
    // The situation is a card's description, so it is plain words: no link inside the card's own link, no code.
    return link && when ? { when: when.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/`/g, ''), name: link[2] ?? null, text } : { when: text, name: null, text };
  });
  const keys = section(guide, 3, 'Keyboard').split('\n').filter((l) => /^\|(?! *(?:Key|---))/.test(l.trim()))
    .map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim()))
    .map(([k = '', does = '']) => ({ keys: k.replace(/`/g, ''), does }));
  return {
    lead: summaryOf(guide), use: bullets(section(guide, 2, 'When to use')), instead, know: bullets(section(guide, 3, 'Good to know')), keys,
    tokens: /<!-- token-table:start[^>]*-->\n([\s\S]*?)<!-- token-table:end -->/.exec(guide)?.[1]?.trim() ?? '',
  };
}

const words = (text) => (text.replace(/\]\([^)]*\)/g, ']').match(/[\p{L}\p{N}][^\s]*/gu) ?? []).length;

/** What is over its limit in a guide's parts, in words an author can act on. */
export function overLimit(guide) {
  const p = guideParts(guide), over = [];
  if (words(p.lead) > LIMITS.lead.words) over.push(`the first sentence has ${words(p.lead)} words (at most ${LIMITS.lead.words})`);
  const list = /** @type {[string, string[], { items: number, words: number }][]} */ ([
    ['When to use', p.use, LIMITS.use], ['When not to use', p.instead.map((i) => i.when), LIMITS.instead], ['Good to know', p.know, LIMITS.know]]);
  for (const [name, items, max] of list) {
    if (items.length > max.items) over.push(`"${name}" has ${items.length} bullets (at most ${max.items})`);
    for (const item of items) if (words(item) > max.words) over.push(`"${name}": "${item.slice(0, 40)}…" has ${words(item)} words (at most ${max.words})`);
  }
  return over;
}
