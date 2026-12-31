'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { cn, omit, useIsoLayoutEffect } from '../../internal/cn';
import { named } from '../../internal/component';
import { announce } from '../../internal/announce';
import { useSettings } from '../../internal/provider';
import { Button } from '../Button/Button';
import { Icon, type IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import * as icons from '../../material/builtin';
import { en as words } from './labels';
import { en as comboWords } from '../Combobox/labels';
import { en as moreWords } from '../ShowMore/labels';
import { isRtl } from '../../internal/position';
import { modified } from '../../internal/roving';
import { isComposing } from '../../internal/ime';
import { activeIn } from '../../internal/root';

const allWords = /* @__PURE__ */ Object.assign({}, words, comboWords, moreWords);

/** One tag: its id, the words it shows, and whether it can be acted on. */
export interface TagItem {
  id: string;
  /** The tag's words, which name it and its × button. */
  label: string;
  /** Shown but not removable or selectable. */
  disabled?: boolean | undefined;
  /** A small icon before the words, such as a label's kind. Decorative: the words name the tag. A selected tag shows
   *  its check here instead. */
  icon?: IconSource | undefined;
  /** A picture before the words, such as a recipient's <Avatar size="xs" />. Decorative: the words name the tag. */
  avatar?: React.ReactNode | undefined;
}

export interface TagGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
  /** The tags, in order. */
  items: readonly TagItem[];
  /** The group's visible label, above the tags. Without it, give aria-label or aria-labelledby. */
  label?: React.ReactNode;
  /** Called with a tag's id when its × is pressed, or Delete or Backspace on it. Each tag shows a × while this is set.
   *  Take the tag out of items: once it's gone, focus moves to the next one and "Design removed" is said (an app that
   *  asks first, or waits on a server, keeps the tag and focus on it until then). */
  onRemove?: ((id: string) => void) | undefined;
  /** 'single' or 'multiple': a press or Space picks tags, shown with a tick and said as selected. Default: 'none'. */
  selectionMode?: 'none' | 'single' | 'multiple' | undefined;
  /** The ids picked (controlled). Use with onSelectedChange. */
  selected?: readonly string[] | undefined;
  /** The ids picked at first (uncontrolled). */
  defaultSelected?: readonly string[] | undefined;
  /** Called with the ids picked, as they now are. */
  onSelectedChange?: ((ids: string[]) => void) | undefined;
  /** Shows the first this many, and a "Show more" button for the rest. Default: all of them. */
  max?: number | undefined;
  /** Shown in place of the tags when there are none, such as "No labels yet". Default: nothing. */
  emptyText?: React.ReactNode;
}

function TagGroupRender({ ref, ...props }: TagGroupProps & React.RefAttributes<HTMLDivElement>) {
  const L = useSettings(allWords).labels;
  const rest = omit(props, { items: 1, label: 1, onRemove: 1, selectionMode: 1, selected: 1, defaultSelected: 1, onSelectedChange: 1, max: 1, emptyText: 1, className: 1, 'aria-label': 1, 'aria-labelledby': 1, onKeyDown: 1 } as const);
  const emptyText = props.emptyText;
  const id = React.useId(), labelId = `${id}-label`;
  const mode = props.selectionMode || 'none';
  const [picked, setOwn] = useControllable<readonly string[]>(props.selected, props.defaultSelected || [], 'TagGroup', 'selected');
  const [all, setAll] = React.useState(false);
  const max = props.max != null && props.max >= 0 ? Math.floor(props.max) : Infinity;
  const shown = all ? props.items : props.items.slice(0, max);
  const hidden = props.items.length - shown.length;
  // The tag that holds the Tab stop, by id: the first one until the reader moves.
  const [active, setActive] = React.useState<string | null>(null);
  const current = shown.some((t) => t.id === active) ? active : shown[0] ? shown[0].id : null;
  const grid = React.useRef<HTMLDivElement | null>(null);
  // A removal asked for: the tag, and the one to focus once items no longer hold it (or the grid, when none is left).
  // It waits for the app: one that asks first, or waits on a server, keeps the tag (and focus on it) meanwhile.
  const pending = React.useRef<{ id: string; label: string; next: string | null } | null>(null);
  const rowOf = (tid: string) => grid.current && grid.current.querySelector<HTMLElement>(`[data-tag-id="${CSS.escape(tid)}"]`);

  // A removal is seen once items no longer hold the tag, whatever changed them, and whenever.
  React.useLayoutEffect(() => {
    const p = pending.current;
    if (!p || props.items.some((x) => x.id === p.id)) return;
    pending.current = null;
    announce(L.valueRemoved(p.label));
    const to = p.next != null && props.items.some((x) => x.id === p.next) ? p.next : null;
    if (to) setActive(to);
    // Focus follows only from where it was: in the group, or dropped to the page with the removed tag.
    const now = activeIn(grid.current);
    const root = grid.current && grid.current.parentElement;
    if (now && now !== now.ownerDocument.body && !(root && root.contains(now))) return;
    const row = to != null ? rowOf(to) : null;
    // None left: the empty text when there is one, so the reader hears "No labels yet", else the (empty) grid.
    const none = !row && grid.current && grid.current.parentElement && grid.current.parentElement.querySelector<HTMLElement>('.srp-tag-group__empty');
    (row || none || grid.current)?.focus();
  }, [props.items, L]);

  // The selection a second quick press starts from: the one just set, before React draws it, so two tags picked at
  // once are both picked. A controlled selection stays the app's until it renders it.
  const now = React.useRef(picked);
  useIsoLayoutEffect(() => { now.current = picked; }, [picked]);
  const select = (t: TagItem) => {
    if (mode === 'none' || t.disabled) return;
    // Only tags still in items count: a removed tag's id would otherwise ride along in every later change.
    const ids = new Set(props.items.map((o) => o.id));   // once, not a scan of items for every picked tag
    const live = now.current.filter((x) => ids.has(x)), on = live.includes(t.id);
    const next = mode === 'single' ? (on ? [] : [t.id]) : on ? live.filter((x) => x !== t.id) : [...live, t.id];
    if (props.selected === undefined) { now.current = next; setOwn(next); }
    if (props.onSelectedChange) props.onSelectedChange(next);
  };
  const remove = (t: TagItem) => {
    if (!props.onRemove || t.disabled) return;
    // The next tag in items, not only among those shown: past max, the first hidden one takes the removed one's place.
    const i = props.items.findIndex((x) => x.id === t.id);
    const next = props.items[i + 1] || props.items[i - 1];
    pending.current = { id: t.id, label: t.label, next: next ? next.id : null };
    props.onRemove(t.id);
  };
  // Your onKeyDown runs first, so preventDefault() in it (or in a listener before it) keeps the tags from acting on that
  // key. A key on a tag reaches it from the tag's own handler, before the tag acts; any other, from the group's.
  const sent = React.useRef(new WeakSet<Event>());
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, t: TagItem, i: number) => {
    sent.current.add(e.nativeEvent);
    props.onKeyDown?.(e);
    if (e.defaultPrevented || isComposing(e) || modified(e)) return;
    const rtl = grid.current ? isRtl(grid.current) : false;
    const step = (d: number) => { const n = shown[Math.min(Math.max(i + d, 0), shown.length - 1)]; if (n) { setActive(n.id); const r = rowOf(n.id); if (r) r.focus(); } };
    switch (e.key) {
      case 'ArrowRight': step(rtl ? -1 : 1); break;
      case 'ArrowLeft': step(rtl ? 1 : -1); break;
      case 'ArrowDown': step(1); break;
      case 'ArrowUp': step(-1); break;
      case 'Home': step(-shown.length); break;
      case 'End': step(shown.length); break;
      // Keys the tags can't use (nothing to remove, nothing to pick) are left to the page.
      case 'Delete': case 'Backspace': if (!props.onRemove) return; remove(t); break;
      // On the × (focused by a press), Space and Enter press it, as on any button: they don't pick the tag.
      case ' ': case 'Enter': if (e.target !== e.currentTarget || mode === 'none') return; select(t); break;
      default: return;
    }
    e.preventDefault();
  };

  const pickedSet = mode === 'none' ? null : new Set(picked);   // with nothing to pick, nothing looks picked
  // label="" is no label: the grid takes aria-label, rather than the name of an empty one.
  const labelled = props.label != null && props.label !== '';
  const named = labelled ? labelId : props['aria-labelledby'];
  return (
    <div {...rest} ref={ref} className={cn('srp-tag-group', props.className)} data-component="tag-group" {...{ onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => { if (!sent.current.has(e.nativeEvent)) props.onKeyDown?.(e); } }}>
      {labelled ? <div className="srp-tag-group__label" id={labelId}>{props.label}</div> : null}
      {props.items.length === 0 && emptyText != null ? <div className="srp-tag-group__empty" tabIndex={-1}>{emptyText}</div> : null}
      <div ref={grid} role="grid" className="srp-tag-group__tags" tabIndex={shown.length ? undefined : -1}
        aria-labelledby={named} aria-label={named ? undefined : props['aria-label']}
        aria-multiselectable={mode === 'multiple' || undefined}>
        {shown.map((t, i) => {
          const on = pickedSet !== null && pickedSet.has(t.id);   // with nothing to pick, nothing looks picked
          return (
            <div key={t.id} role="row" data-tag-id={t.id} tabIndex={t.id === current ? 0 : -1}
              className={cn('srp-tag-group__tag', on && 'srp-tag-group__tag--selected')} data-selected={on ? '' : undefined}
              aria-selected={mode !== 'none' ? on : undefined} aria-disabled={t.disabled || undefined}
              onFocus={() => setActive(t.id)} onKeyDown={(e) => onKeyDown(e, t, i)} onClick={() => select(t)}>
              <span role="gridcell" className="srp-tag-group__text" aria-colspan={props.onRemove && t.disabled ? 2 : undefined /* no ×: it spans both columns, so every row is two wide */}>
                {mode !== 'none' && on ? <Icon icon={icons.Check} className="srp-tag-group__check" />
                  : t.icon != null ? <span className="srp-tag-group__icon" aria-hidden="true">{asIcon(t.icon)}</span> : null}
                {t.avatar != null ? <span className="srp-tag-group__avatar" aria-hidden="true">{t.avatar}</span> : null}
                {t.label}
              </span>
              {props.onRemove && !t.disabled ? (
                <span role="gridcell" className="srp-tag-group__cell">
                  <button type="button" tabIndex={-1} className="srp-tag-group__remove" aria-label={L.tagRemove(t.label)}
                    onClick={(e) => { e.stopPropagation(); remove(t); }}>
                    <Icon icon={icons.Close} />
                  </button>
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      {hidden > 0 || (all && props.items.length > max) ? (
        <Button variant="link" size="sm" className="srp-tag-group__more" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? L.showLess : L.showMore}
        </Button>
      ) : null}
    </div>
  );
}

/* TagGroup: short labels people remove or pick, as one grid (role="grid", a row per tag) with a single Tab stop. The
   arrow keys move between tags (Home and End to the ends), Delete or Backspace removes the focused one with focus
   moving to the next, and Space or a press picks it when selectionMode allows. The × is the tag's second cell, a
   button kept out of the Tab order. Past max, the rest wait behind "Show more". */
/** Short labels people remove or pick, such as the labels on a ticket or the skills on a profile, with one Tab stop and the arrow keys between them.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const TagGroup = /* @__PURE__ */ named('TagGroup', TagGroupRender);
