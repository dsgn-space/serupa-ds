// A component's name in prose, such as <Avatar> in a prop's description, is text, not a tag to draw: only the HTML
// the docs do use stays HTML, and a doc comment (plain) has none at all. Code spans and fences are left alone: a span
// opens and closes with the same run of backticks (`` a`b ``), and may go on to the next line, not past a blank one.
const HTML = new Set(['a', 'b', 'br', 'code', 'details', 'div', 'em', 'i', 'img', 'kbd', 'p', 'picture', 'pre', 'source', 'span', 'strong', 'sub', 'summary', 'sup']);
const CODE = /```[\s\S]*?```|~~~[\s\S]*?~~~|(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)/g;
// Outside code, two things Markdown would draw wrong are tidied first. An HTML comment is left out: a README's
// "<!-- token-table:end -->" right under its table was drawn as an empty last row, a row with no cells on a phone
// (axe's aria-required-children). And a scheme on its own, the "https://" a field's prefix shows, keeps its slashes as
// text rather than becoming a link to https://%22.
const tidy = (part: string) => part.replace(/^[ \t]*<!--[\s\S]*?-->[ \t]*(?:\n|$)/gm, '').replace(/<!--[\s\S]*?-->/g, '')
  // One left open (no "-->") stays text, rather than hiding the rest of the page.
  .replace(/<!--/g, '&lt;!--')
  .replace(/\b(https?):\/\/(?![\w%[-])/g, '$1:\\/\\/');
const escape = (part: string, none: boolean) => tidy(part).replace(/<(?=\/?([A-Za-z][\w.-]*))/g, (lt, tag: string) => (!none && HTML.has(tag) ? lt : '&lt;'));
export function proseTags(text: string, none: boolean): string {
  let out = '', at = 0;
  for (const m of text.matchAll(CODE)) { out += escape(text.slice(at, m.index), none) + m[0]; at = m.index + m[0].length; }
  return out + escape(text.slice(at), none);
}
