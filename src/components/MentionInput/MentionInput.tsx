'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { cn, domId, useIsoLayoutEffect, useMergedRef, hasContent } from '../../internal/cn';
import { named } from '../../internal/component';
import { announce } from '../../internal/announce';
import { FieldContext } from '../../internal/field';
import { isComposing } from '../../internal/ime';
import { displayNumber } from '../../internal/numbers';
import { useLocale, useSettings } from '../../internal/provider';
import { announcePause } from '../../internal/timing';
import { useAnchoredLayer } from '../../internal/useAnchoredLayer';
import { useFormReset } from '../../internal/useFormReset';
import { Avatar } from '../Avatar/Avatar';
import { fold } from '../../internal/fold';
import { Textarea, type TextareaProps } from '../Textarea/Textarea';
import { en as words } from '../Combobox/labels';

/** Someone (or something) that can be mentioned. */
export interface MentionOption {
  /** A stable id: what mentionsIn gives back, for the app to notify. */
  id: string;
  /** The name as it's written into the text after the trigger: "Ayu Lestari" becomes "@Ayu Lestari". */
  label: string;
  /** A second line in the list, such as a role or an email address. */
  description?: React.ReactNode;
  /** A picture for the Avatar beside the name. Without it, the Avatar shows initials. */
  avatar?: string | undefined;
  /** Shown but can't be picked, such as someone who can't see this page. */
  disabled?: boolean | undefined;
}

export interface MentionInputProps extends Omit<TextareaProps, 'value' | 'defaultValue'> {
  /** The people (or things) that can be mentioned. Pass all of them, or, for a large directory, the ones that match
      the query onSearch last gave (with filter={false}). */
  options: readonly MentionOption[];
  /** The text (controlled). Use with onValueChange, which picking a mention also calls. */
  value?: string | undefined;
  /** The text at first. Default: ''. */
  defaultValue?: string | undefined;
  /** Called with the new text on every change, typing or a mention put in. */
  onValueChange?: ((value: string) => void) | undefined;
  /** Called with what's typed after the trigger while the list is open, and with null when it closes: for loading
      matches from a server. */
  onSearch?: ((query: string | null) => void) | undefined;
  /** Called when a mention is put in. */
  onMention?: ((option: MentionOption) => void) | undefined;
  /** The character that starts a mention. Default: "@". */
  triggerChar?: string | undefined;
  /** Narrows options to those whose label holds the query, ignoring case and accents. Turn it off when the app
      filters (onSearch). Default: true. */
  filter?: boolean | undefined;
  /** The most options the list shows. Default: 8. */
  maxOptions?: number | undefined;
}

type Query = { start: number; text: string };
const MAX_QUERY = 40;

// The trigger at `at` can start a mention: at the start, or after a space or an opening bracket (not in "ayu@x").
const startsMention = (text: string, at: number) => !at || /[\s([{"'“‘]/.test(text.charAt(at - 1));

/** Where the open mention starts and what's typed after its trigger, or null. The trigger counts only at the start
    or after a space or an opening bracket, so an email address ("ayu@example.com") doesn't open the list, and a
    space at the caret ends the mention (one inside, "@Ayu L", doesn't). */
export function mentionQuery(text: string, caret: number, trigger = '@'): Query | null {
  const start = text.lastIndexOf(trigger, caret - 1);
  if (start < 0 || caret < start + trigger.length || caret - start - trigger.length > MAX_QUERY) return null;
  if (!startsMention(text, start)) return null;
  const q = text.slice(start + trigger.length, caret);
  if (/[\n\r]/.test(q) || /^\s|\s$/.test(q)) return null;   // a space ends it: "@Ayu L" goes on, "@Ayu " stops
  return { start, text: q };
}

/** The options mentioned in a text: each one whose trigger and label ("@Ayu Lestari") appear in it, in the order
    they first appear. For the app to notify them when the text is sent. */
export function mentionsIn(text: string, options: readonly MentionOption[], trigger = '@'): MentionOption[] {
  const found: MentionOption[] = [];
  for (const m of mentionSpans(text, byLength(options), trigger)) if (!found.includes(m.option)) found.push(m.option);
  return found;
}

type Named = { label: string; option: MentionOption };
// The options with their labels read once, longest first, for mentionSpans.
function byLength(options: readonly MentionOption[]): Named[] {
  return options.map((option) => ({ label: option.label, option })).sort((a, b) => b.label.length - a.label.length);
}

// Each mention in a text, where it starts and ends ("@Ayu Lestari", trigger and name), in order. At each trigger,
// the longest name written there whole: "@Ayu Lestari" is Ayu Lestari, not Ayu as well, and "@Ayub" is nobody,
// while an "@Ayu" further on still counts.
function mentionSpans(text: string, longest: readonly Named[], trigger: string): { start: number; end: number; option: MentionOption }[] {
  const spans: { start: number; end: number; option: MentionOption }[] = [];
  if (!trigger) return spans;   // an empty trigger is found everywhere and never moves on
  for (let at = text.indexOf(trigger); at >= 0; at = text.indexOf(trigger, at + trigger.length)) {
    if (!startsMention(text, at)) continue;   // "me@Ayu Lestari" is an address, as mentionQuery reads it
    const o = longest.find((x) => x.label && text.startsWith(x.label, at + trigger.length) && !/[\p{L}\p{N}]/u.test(text.charAt(at + trigger.length + x.label.length)));
    if (o) spans.push({ start: at, end: at + trigger.length + o.label.length, option: o.option });
  }
  return spans;
}

// The mentions in the field's text, the labels read once per options given, not on every key.
function useSpans(text: string, options: readonly MentionOption[], trigger: string) {
  const longest = React.useMemo(() => byLength(options), [options]);
  return React.useMemo(() => mentionSpans(text, longest, trigger), [text, longest, trigger]);
}

// The textarea's caret, in pixels from its padding box's corner: a copy of the field with the text up to the caret
// and a marker where the caret is, laid out the same way (font, padding, width, wrapping) and read back.
const COPIED = ['boxSizing', 'width', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'paddingTop', 'paddingRight',
  'paddingBottom', 'paddingLeft', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight', 'textTransform', 'wordSpacing',
  'textIndent', 'tabSize', 'direction'] as const;
// module state: browser only (caretAt runs in a layout effect): the last copy's answer, keyed on all it depends on (the
// text before the caret, the field's width and font). Typing after the @ leaves the place where the list hangs as it
// was, so the copy isn't laid out again.
let lastCaret: { key: string; left: number; top: number; height: number } | null = null;
function caretAt(el: HTMLTextAreaElement, index: number): { left: number; top: number; height: number } {
  const cs = getComputedStyle(el), before = el.value.slice(0, index);
  const key = [before, el.clientWidth, cs.font, cs.letterSpacing, cs.wordSpacing, cs.direction, cs.paddingLeft, cs.paddingRight, cs.paddingTop].join('\u0000');
  if (lastCaret && lastCaret.key === key) return { left: lastCaret.left - el.scrollLeft, top: lastCaret.top - el.scrollTop, height: lastCaret.height };
  const copy = document.createElement('div'), mark = document.createElement('span');
  for (const k of COPIED) copy.style[k] = cs[k];
  Object.assign(copy.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', overflow: 'hidden' });
  copy.textContent = before;
  mark.textContent = '​';
  copy.appendChild(mark);
  document.body.appendChild(copy);
  const line = parseFloat(cs.lineHeight) || mark.offsetHeight;
  lastCaret = { key, left: mark.offsetLeft, top: mark.offsetTop, height: line };
  copy.remove();
  return { left: lastCaret.left - el.scrollLeft, top: lastCaret.top - el.scrollTop, height: line };
}

// The options a mention's text finds: each name is matched once, and the ones starting with the text come first, in
// their order. Up to max of them; all of them, up to max, when filter is off or nothing is typed after the trigger yet.
// Matched as Highlight matches (case, accents and width ignored), with each name folded once, when the options change,
// and the text once a keystroke.
function matching(options: readonly MentionOption[], folded: readonly string[], qText: string | null, filter: boolean, max: number): MentionOption[] {
  if (qText == null) return [];
  if (!filter || !qText) return options.slice(0, max);
  const t = fold(qText.trim());
  if (!t) return [];
  const starts: MentionOption[] = [], inside: MentionOption[] = [];
  options.forEach((o, i) => {
    const at = (folded[i] ?? '').indexOf(t);
    if (at >= 0) (at === 0 ? starts : inside).push(o);
  });
  return starts.concat(inside).slice(0, max);
}

// matching, kept until one of its inputs changes. A hook of its own: in the component, the compiler counts an option
// handed to onMention as maybe changed, and won't keep a memo that depends on the options.
function useMatching(options: readonly MentionOption[], qText: string | null, filter: boolean, max: number) {
  const folded = React.useMemo(() => options.map((o) => fold(o.label)), [options]);
  return React.useMemo(() => matching(options, folded, qText, filter, max), [options, folded, qText, filter, max]);
}

function MentionInputRender({ ref, ...props }: MentionInputProps & React.RefAttributes<HTMLTextAreaElement>) {
  const { options, value, defaultValue, onValueChange, onSearch, onMention, triggerChar: triggerIn, filter: filterIn, maxOptions: maxIn, className, style, onKeyDown: onKeyDownProp, onChange: onChangeProp, onSelect: onSelectProp, onBlur: onBlurProp, ...rest } = props;
  // Defaults set here, not in the destructuring above, which the React Compiler can't take.
  const trigger = triggerIn ?? '@', filter = filterIn ?? true, maxOptions = maxIn ?? 8;
  const L = useSettings(words).labels, locale = useLocale();
  const field = React.useRef<HTMLTextAreaElement | null>(null);
  const [text, setOwn, controlled] = useControllable<string>(value, defaultValue || '', 'MentionInput', 'value');
  const [query, setQuery] = React.useState<Query | null>(null);
  const [dismissed, setDismissed] = React.useState(-1);   // the mention Escape closed: stays closed until another
  const [active, setActive] = React.useState(0);
  const caret = React.useRef<number | null>(null);
  // The textarea's value comes from state, so a form reset puts the text back to defaultValue here.
  useFormReset(field, () => { if (!controlled) setOwn(defaultValue || ''); setQuery(null); setDismissed(-1); }, rest.form);   // where to put the caret after a pick, once the text is rendered
  const base = domId('srp-mention', React.useId()), listId = base + '-list';
  const fieldLabel = React.useContext(FieldContext)?.labelId;

  // Turned disabled or read-only, an open mention closes, and doesn't open by itself when the field is back.
  if ((rest.disabled || rest.readOnly) && query) setQuery(null);
  const q = query && query.start !== dismissed ? query : null;
  const max = Math.max(1, Math.floor(maxOptions) || 8);
  const qText = q ? q.text : null;
  // Searched once per mention typed, not on every render (a key that moves the highlight, a caret move).
  const shown = useMatching(options, qText, filter, max);
  const open = !!q && !rest.disabled && !rest.readOnly;
  const pickable = shown.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  const current = pickable.indexOf(active) >= 0 ? active : (pickable[0] ?? -1);

  const onQuery = React.useRef(onSearch);
  // every render: keeps the latest onSearch without making the query effect run again.
  useIsoLayoutEffect(() => { onQuery.current = onSearch; });
  const lastQuery = React.useRef<string | null>(null);
  // Only while the list can open: a read-only or disabled field asks for nothing as the caret moves through its text.
  const searched = open ? qText : null;
  React.useEffect(() => {
    if (searched === lastQuery.current) return;   // not on mount, while nothing is open
    lastQuery.current = searched;
    if (onQuery.current) onQuery.current(searched);
  }, [searched]);

  // How many match, said after a pause in typing, as Combobox says it.
  const said = !open ? '' : shown.length ? L.resultsCount(shown.length, displayNumber(shown.length, locale)) : L.noResults;
  React.useEffect(() => {
    if (!said) return;
    const t = setTimeout(() => announce(said), announcePause);
    return () => clearTimeout(t);
  }, [said]);

  const read = (el: HTMLTextAreaElement) => {
    const at = el.selectionStart === el.selectionEnd ? el.selectionStart : -1;
    const next = at < 0 ? null : mentionQuery(el.value, at, trigger);
    setQuery((was) => (was && next && was.start === next.start && was.text === next.text ? was : next));
    if (!next || (query && (next.start !== query.start || next.text !== query.text))) setActive(0);   // typed on: the best match again
    // That mention is gone (its trigger deleted, or the caret back at or before it): a new trigger there opens the list.
    // Words typed after it (a space, then more) don't bring it back.
    if (dismissed >= 0 && (at <= dismissed || !el.value.startsWith(trigger, dismissed))) setDismissed(-1);
  };
  const change = (next: string) => { if (!controlled) setOwn(next); if (onValueChange) onValueChange(next); };

  const pick = (o: MentionOption) => {
    const el = field.current;
    if (!q || !el || o.disabled) return;
    const end = q.start + trigger.length + q.text.length;
    const after = text.slice(end).replace(/^[\p{L}\p{M}\p{N}_-]*/u, '');   // the rest of a half-typed word goes too, not the ) or , after it
    // A space after it, unless one is there or punctuation follows ("@Ayu Lestari, thanks").
    const spaced = /^[\s,.;:!?)\]}'"”’…]/u.test(after);
    const put = trigger + o.label + (spaced ? '' : ' ');
    const next = text.slice(0, q.start) + put + after;
    caret.current = q.start + put.length + (/^\s/.test(after) ? 1 : 0);
    setQuery(null);
    setDismissed(q.start);   // a picked mention is done: typing on after it ("@Ayu Lestari hello") doesn't search again
    change(next);
    if (onMention) onMention(o);
  };
  // every render: a pick sets caret.current; the caret goes after the mention once the new text has rendered.
  useIsoLayoutEffect(() => {
    const el = field.current;
    if (caret.current == null || !el) return;
    el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  // The anchor: an empty box at the caret, inside the field's wrapper, that the list is placed against.
  const wrap = React.useRef<HTMLSpanElement | null>(null), anchor = React.useRef<HTMLSpanElement | null>(null), pop = React.useRef<HTMLDivElement | null>(null);
  useIsoLayoutEffect(() => {
    const el = field.current, a = anchor.current;
    if (!open || !el || !a || !q) return;
    const c = caretAt(el, q.start);
    a.style.insetInlineStart = '';
    a.style.left = el.offsetLeft + el.clientLeft + Math.max(0, Math.min(c.left, el.clientWidth)) + 'px';
    a.style.top = el.offsetTop + el.clientTop + Math.max(0, Math.min(c.top, el.clientHeight - c.height)) + 'px';
    a.style.height = c.height + 'px';
  }, [open, q && q.start, text]);
  // The tints behind the mentions: a copy of the text, laid out as the field lays it out, over the field's box and
  // under its text, with each mention marked. Kept on the field's size and scroll.
  const marks = React.useRef<HTMLDivElement | null>(null);
  const spans = useSpans(text, options, trigger);
  const hasMarks = spans.length > 0;
  useIsoLayoutEffect(() => {
    const el = field.current, m = marks.current;
    if (!el || !m) return;
    const place = () => {
      m.hidden = false;
      const cs = getComputedStyle(el);
      for (const k of COPIED) if (k !== 'width' && !k.startsWith('border')) m.style[k] = cs[k];
      Object.assign(m.style, { left: el.offsetLeft + el.clientLeft + 'px', top: el.offsetTop + el.clientTop + 'px', width: el.clientWidth + 'px', height: el.clientHeight + 'px' });
      m.scrollTop = el.scrollTop;
      m.scrollLeft = el.scrollLeft;
    };
    place();
    const sync = () => { m.scrollTop = el.scrollTop; m.scrollLeft = el.scrollLeft; };
    el.addEventListener('scroll', sync);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    if (ro) ro.observe(el);
    return () => { el.removeEventListener('scroll', sync); if (ro) ro.disconnect(); };
  }, [hasMarks, text]);
  useAnchoredLayer(open, pop, anchor, { placement: 'bottom-start', offsetVar: '--srp-mention-input-offset', watch: shown.length,
    onOutside: () => setQuery(null), onFocusOutside: () => setQuery(null), inside: field });

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (onKeyDownProp) onKeyDownProp(e);
    if (e.defaultPrevented || !open || isComposing(e)) return;
    const at = pickable.indexOf(current);
    // With Shift, Alt, Ctrl or ⌘ the arrows select or move through the text; with Alt, Ctrl or ⌘, Enter is the app's
    // (⌘+Enter sends a comment).
    const mod = e.altKey || e.ctrlKey || e.metaKey;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !mod && !e.shiftKey) {
      e.preventDefault();
      if (!pickable.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive(pickable[(at + step + pickable.length) % pickable.length] ?? -1);
    } else if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && !mod && shown[current]) {
      e.preventDefault();
      pick(shown[current]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();   // a dialog the field is in stays open
      setDismissed(q ? q.start : -1);
    }
  };

  const setRefs = useMergedRef(ref, (n: HTMLTextAreaElement | null) => { field.current = n; });
  const keep = (e: React.MouseEvent) => e.preventDefault();   // a press in the list leaves focus in the field
  return (
    <span ref={wrap} className={cn('srp-mention-input', className)} style={style} data-component="mention-input" data-state={open ? 'open' : 'closed'}>
      {hasMarks ? (
        <div ref={marks} className="srp-mention-input__marks" aria-hidden="true" hidden>
          {spans.map((m, i) => [text.slice(i ? spans[i - 1]!.end : 0, m.start), <mark key={m.start} className="srp-mention-input__mention">{text.slice(m.start, m.end)}</mark>])}
          {text.slice(spans[spans.length - 1]!.end)}{'\u200b'}
        </div>
      ) : null}
      <Textarea {...rest} ref={setRefs} value={text}
        aria-autocomplete="list" aria-controls={open ? listId : undefined}
        aria-activedescendant={open && current >= 0 ? base + '-opt-' + current : undefined}
        onChange={(e) => { if (onChangeProp) onChangeProp(e); change(e.target.value); read(e.target); }}
        onSelect={(e) => { if (onSelectProp) onSelectProp(e); read(e.currentTarget); }}
        onKeyDown={onKeyDown}
        onBlur={(e) => { if (onBlurProp) onBlurProp(e); setQuery(null); }} />
      <span ref={anchor} className="srp-mention-input__anchor" aria-hidden />
      <div ref={pop} className="srp-mention-input__popup" {...{ popover: 'manual' }} hidden={!open || undefined} onMouseDown={keep}>
        <div id={listId} role="listbox" className="srp-mention-input__listbox"
          aria-labelledby={rest['aria-labelledby'] || (rest['aria-label'] ? undefined : fieldLabel)} aria-label={rest['aria-labelledby'] ? undefined : rest['aria-label']}>
          {open ? shown.map((o, i) => (
            <div key={o.id} id={base + '-opt-' + i} role="option" aria-selected={i === current} aria-disabled={o.disabled || undefined}
              className={cn('srp-mention-input__option', i === current && 'srp-mention-input__option--active')} data-active={(i === current) ? '' : undefined}
              onMouseMove={() => { if (!o.disabled && i !== current) setActive(i); }} onClick={() => pick(o)}>
              <Avatar size="xs" name={o.label} src={o.avatar} alt="" />
              <span className="srp-mention-input__text">
                <span>{o.label}</span>
                {hasContent(o.description) ? <span className="srp-mention-input__description">{o.description}</span> : null}
              </span>
            </div>
          )) : null}
        </div>
        {open && !shown.length ? <div className="srp-mention-input__message">{L.noResults}</div> : null}
      </div>
    </span>
  );
}

/* MentionInput: a Textarea where typing the trigger ("@") opens a list of people to mention, at the caret.
   - The textarea stays a textbox (role=combobox isn't allowed on <textarea>): aria-autocomplete="list", aria-controls
     and aria-activedescendant point to the listbox while it's open, and how many match is said politely, after a
     pause, as Combobox does (4.1.3).
   - Keys while the list is open: Down and Up move through it, Enter or Tab puts the active one in, Escape closes it
     until the next mention. Everything else is typing. Nothing is taken while an IME is composing.
   - Picking writes "@Label " into the text and leaves the caret after it, so typing goes on.
   - The list is a layer anchored to the caret, in the top layer, so a dialog or a scrolling box doesn't clip it. */
/** A multi-line text field where typing "@" suggests people to mention, at the caret; picking one writes "@Name" into the text.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const MentionInput = /* @__PURE__ */ named('MentionInput', MentionInputRender);
