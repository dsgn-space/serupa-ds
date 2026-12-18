// A component's name in prose, such as <Avatar> in a prop's description, is text, not a tag to draw: only the HTML
// the docs do use stays HTML, and a doc comment (plain) has none at all. Code spans and fences are left alone: a span
// opens and closes with the same run of backticks (`` a`b ``), and may go on to the next line, not past a blank one.
const HTML = new Set(['a', 'b', 'br', 'code', 'details', 'div', 'em', 'i', 'img', 'kbd', 'p', 'picture', 'pre', 'source', 'span', 'strong', 'sub', 'summary', 'sup']);
const CODE = /```[\s\S]*?```|~~~[\s\S]*?~~~|(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)/g;
// Outside code, two things Markdown would draw wrong are tidied first. An HTML comment is left out: a README's
// "<!-- token-table:end -->" right under its table was drawn as an empty last row, a row with no cells on a phone
// (axe's aria-required-children). And a scheme on its own, the "https://" a field's prefix shows, keeps its slashes as
// text rather than becoming a link to https://%22.
/** The text without its HTML comments; a comment alone on its line goes with its line, and one left open (no "-->")
 *  stays as text rather than hiding the rest of the page. */
function dropComments(text: string): string {
  let out = '', at = 0;
  for (;;) {
    const open = text.indexOf('<!--', at);
    if (open < 0) return out + text.slice(at);
    const close = text.indexOf('-->', open + 4);
    if (close < 0) return out + text.slice(at, open) + '&lt;!--' + text.slice(open + 4);
    const before = text.slice(at, open), after = /^[ \t]*(?:\n|$)/.exec(text.slice(close + 3));
    const alone = after && /(?:^|\n)[ \t]*$/.test(out + before);
    out += alone ? before.replace(/[ \t]*$/, '') : before;
    at = close + 3 + (alone ? after[0].length : 0);
  }
}
const tidy = (part: string) => dropComments(part).replace(/\b(https?):\/\/(?![\w%[-])/g, '$1:\\/\\/');
const escape = (part: string, none: boolean) => tidy(part).replace(/<(?=\/?([A-Za-z][\w.-]*))/g, (lt, tag: string) => (!none && HTML.has(tag) ? lt : '&lt;'));
export function proseTags(text: string, none: boolean): string {
  let out = '', at = 0;
  for (const m of text.matchAll(CODE)) { out += escape(text.slice(at, m.index), none) + m[0]; at = m.index + m[0].length; }
  return out + escape(text.slice(at), none);
}
