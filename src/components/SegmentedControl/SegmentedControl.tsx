'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { useControlSize } from '../../internal/controlSize';
import { cn, isInvalid, omit, useMergedRef, useIsoLayoutEffect } from '../../internal/cn';
import type { IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import { named } from '../../internal/component';
import { useFormReset } from '../../internal/useFormReset';
import { lastInputKeyboard, listenForInput } from '../../internal/lastInput';
import { useFieldLabel } from '../../internal/fieldLabel';
import { FieldContext, useFieldControl } from '../../internal/field';
import { delegateFocus, useAutoFocus } from '../../internal/focus';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { reflow } from '../../internal/reflow';
import { isRtl } from '../../internal/position';

export interface SegmentedControlOption<V extends string = string> {
  value: V;
  /** The segment's text. With only an icon, pass aria-label instead. */
  label?: React.ReactNode | undefined;
  /** An icon name or element before the label. */
  icon?: IconSource | undefined;
  /** The segment's name when it shows only an icon. */
  'aria-label'?: string | undefined;
  /** Turns this segment off. */
  disabled?: boolean | undefined;
}
/** V is the segments' values, inferred from options or given, such as SegmentedControl<'list' | 'board'>. */
export interface SegmentedControlProps<V extends string = string> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The segments, in order: 2 to about 5. */
  options: readonly SegmentedControlOption<V>[];
  /** The selected value (controlled). Use with onValueChange. */
  value?: V | undefined;
  /** The value selected at first (uncontrolled). Default: the first segment that isn't disabled. */
  defaultValue?: V | undefined;
  /** Called with the new value when a segment is chosen. */
  onValueChange?: ((value: V) => void) | undefined;
  /** 'sm' (24px), 'md' (32px, default) or 'lg' (44px): the control heights. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** Stretches to its container, with equal segments. Default: false. */
  fullWidth?: boolean | undefined;
  /** Turns every segment off, as a disabled native control. */
  disabled?: boolean | undefined;
  /** Submits the value with a form, in a hidden input. */
  name?: string | undefined;
  /** The id of a form to submit and reset with, when it isn't inside one, as the form attribute of an input. */
  form?: string | undefined;
  /** @deprecated Removed in 22.0.0: one segment is always chosen, so there's no wrong answer to mark. For a question that can go unanswered, use RadioGroup. */
  invalid?: boolean | undefined;
  /** Sets aria-required on the group. */
  required?: boolean | undefined;
  /** Focusable and read out, and arrows move focus, but nothing changes the selection; the value is still submitted. */
  readOnly?: boolean | undefined;
}

const OWN = { options: 1, value: 1, defaultValue: 1, onValueChange: 1, size: 1, fullWidth: 1, disabled: 1, name: 1, form: 1, invalid: 1, required: 1, readOnly: 1, 'aria-invalid': 1, 'aria-required': 1, 'aria-readonly': 1, autoFocus: 1, className: 1 } as const;

function SegmentedControlRender({ ref, ...props }: SegmentedControlProps & React.RefAttributes<HTMLDivElement>) {
  const nameRef = useNameCheck('SegmentedControl', NAME_HOW.group);   // warns when it has no accessible name
  // A surrounding Field's id, hint, error, required and disabled, at any depth: one in a row with a note after it
  // (<div><SegmentedControl /><span>UTC</span></div>) was left unnamed, undescribed and enabled (L8E85).
  // The red edge is for its own invalid only, going in 22.0.0: a Field's error (which hands it one) shows as its message.
  const field = React.useContext(FieldContext), marked = !!props.invalid && !(field && field.invalid);
  props = useFieldControl(props);
  const rest = omit(props, OWN);
  const options = props.options || [];
  const disabled = !!props.disabled;
  const invalid = isInvalid(props.invalid, props['aria-invalid']);
  const truthy = (a: unknown) => a === true || a === 'true';
  // Disabled says it all: a disabled control isn't also read-only.
  const readOnly = !disabled && (!!props.readOnly || truthy(props['aria-readonly']));
  const required = !!props.required || truthy(props['aria-required']);
  const usable = options.filter((o) => !o.disabled && !disabled);
  const [value, setOwn, controlled] = useControllable<string | undefined>(props.value, props.defaultValue ?? (options.find((o) => !o.disabled) || {}).value, 'SegmentedControl', 'value');
  // The value as last rendered, or as the last key or click set it (uncontrolled): two quick arrows move two segments.
  const live = React.useRef(value);
  useIsoLayoutEffect(() => { live.current = value; }, [value]);
  const root = React.useRef<HTMLDivElement | null>(null);
  useFormReset(root, () => { if (!controlled) setOwn(props.defaultValue ?? (options.find((o) => !o.disabled) || {}).value); }, props.form);
  const buttons = React.useRef<Record<string, HTMLButtonElement | null>>(Object.create(null) as Record<string, HTMLButtonElement | null>);   // no prototype: a value "toString" is no button
  const [box, setBox] = React.useState<{ x: number; w: number } | null>(null);
  const sized = useControlSize(props.size);
  const size = (sized === 'sm' || sized === 'lg' ? sized : 'md');
  // In a Field, its label names the group (Field's <label for> can't reach a radiogroup); its own name wins.
  const fieldLabel = useFieldLabel(props.id);
  // ref.current.focus() and autoFocus land on the segment in the Tab order: the selected one, or else the first
  // that isn't disabled (none when all are).
  const tabStop = () => root.current && root.current.querySelector<HTMLElement>('[role=radio][tabindex="0"]');
  useAutoFocus(props.autoFocus, tabStop);

  const choose = (v: string, focus?: boolean) => {
    if (focus) { const b = buttons.current[v]; if (b) b.focus(); }
    if (v === live.current || readOnly) return;
    if (!controlled) { live.current = v; setOwn(v); }   // controlled, the value is the app's until it renders it
    if (props.onValueChange) props.onValueChange(v);
  };
  // A label cut with an ellipsis shows in full as its segment's title on hover (the same words as its name, so nothing
  // is read twice), as Button does.
  const [cut, setCut] = React.useState('');
  // fullWidth: equal segments while every label fits its equal share; when one doesn't, they share by content as
  // without it, still filling the width, so a short label leaves its spare room to a long one (GR50).
  const [tight, setTight] = React.useState(false);
  const fullWidth = !!props.fullWidth;
  const measure = React.useCallback(() => {
    const r = root.current, b = value != null ? buttons.current[value] : null;
    let c = '', total = 0, n = 0, most = 0;
    for (const k in buttons.current) {
      const btn = buttons.current[k], l = btn?.querySelector<HTMLElement>('.srp-segmented__label');
      if (!btn) continue;
      total += btn.offsetWidth; n++;
      if (fullWidth) {   // the width its content asks for: padding, then the icon and the whole label, gap apart
        const cs = getComputedStyle(btn), kids = [...btn.children] as HTMLElement[];
        let need = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + (parseFloat(cs.columnGap) || 0) * Math.max(0, kids.length - 1);
        for (const kid of kids) need += kid === l ? l.scrollWidth : kid.offsetWidth;
        most = Math.max(most, need);
      }
      if (l && l.scrollWidth > l.clientWidth) c += k + '\n';
    }
    setCut(c);
    setTight(!!fullWidth && n > 0 && most > total / n + 0.5);
    if (!r || !b) { setBox(null); return; }
    // From the boxes, not offsetLeft and offsetWidth: those round to whole pixels, and segments are as wide as their
    // text, so the indicator sat up to half a pixel off its segment. The boxes include any scale on an ancestor (a
    // zoomed preview), and left and width are in the control's own pixels, so they're scaled back (k). offsetWidth is
    // rounded, so a control as wide as its text differs from its box by up to half a pixel with no scale at all: under a
    // pixel apart is no scale (k is exactly 1), and a real one is read from the unrounded computed width.
    const rb = r.getBoundingClientRect(), bb = b.getBoundingClientRect();
    const k = !rb.width || Math.abs(r.offsetWidth - rb.width) < 1 ? 1 : (parseFloat(getComputedStyle(r).width) || r.offsetWidth) / rb.width;
    // A segment just let go is still springing back from its pressed size (scale, about its center), and its box is
    // that much smaller: the indicator took the pressed size and kept it. Its own scale is taken back out.
    const own = parseFloat(getComputedStyle(b).scale) || 1;
    // x is from the control's inline start (inset-inline-start), so the page's direction flipping after this (nothing
    // resizes then, so nothing measures again) leaves the indicator on its segment, as the segments mirror with it.
    const mid = bb.left + bb.width / 2, w = bb.width * k / own, x = (isRtl(r) ? rb.right - mid : mid - rb.left) * k - w / 2 - r.clientLeft;
    setBox((p) => (p && p.x === x && p.w === w ? p : { x, w }));   // the same box when nothing moved, so a slide under way runs on
  }, [value, fullWidth]);
  useIsoLayoutEffect(measure, [measure, options.length, size, tight]);
  // A new choice slides the indicator from the last one (CSS above it, EG1, GL1): React has already put it on the new
  // segment by its inline start and width, so it is moved back to where the last one was by translate and width at once (data-flip,
  // no transition), and both then ease to nothing and the new width. When they have arrived (or straight away, when
  // nothing animates) the slide's styles come off. A new choice mid-slide starts from where the indicator is drawn
  // then. Chosen from the keyboard (an arrow), it is there at once (KW1).
  const indicator = React.useRef<HTMLSpanElement | null>(null);
  const last = React.useRef<{ x: number; w: number; v: string | undefined } | null>(null);
  const sliding = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Where a sliding indicator is drawn this moment: the left it slides to, moved by its translate so far. That left is
  // kept, since React has already put the new choice's left on it by now.
  const to = React.useRef(0);
  // translate is physical: right to left, a move toward the inline end is a negative one.
  const drawnAt = (el: HTMLElement) => {
    const cs = getComputedStyle(el);
    return { x: to.current + (parseFloat(cs.translate) || 0) * (isRtl(el) ? -1 : 1), w: parseFloat(cs.width) };
  };
  // Where it is drawn as the new choice comes in, before React puts the new segment's width on it: Firefox starts a
  // new width slide from elsewhere the moment that width lands, so it can't be read after (Cross-browser, 1 January).
  const drawnThen = React.useRef<{ x: number; w: number } | null>(null);
  useIsoLayoutEffect(() => {
    const el = indicator.current;
    drawnThen.current = el?.hasAttribute('data-slide') ? drawnAt(el) : null;
  }, [value]);
  const settle = (el: HTMLElement, at: { x: number; w: number }) => { el.removeAttribute('data-slide'); el.style.translate = ''; el.style.insetInlineStart = at.x + 'px'; el.style.width = at.w + 'px'; };
  useIsoLayoutEffect(() => {
    const el = indicator.current;
    let was = last.current;
    last.current = box ? { ...box, v: value } : null;
    clearTimeout(sliding.current);
    if (el && box && el.hasAttribute('data-slide')) {
      // A new choice mid-slide (quick clicks): it goes on from where it is drawn now, part way, not from where the last
      // slide was going, which made it jump there first and seem to skip a move.
      if (was) was = { ...was, ...(drawnThen.current ?? drawnAt(el)) };
      settle(el, box);
    }
    if (!el || !box || !was || was.v === value || !box.w || (was.x === box.x && was.w === box.w) || lastInputKeyboard()) return;
    el.setAttribute('data-flip', '');
    el.setAttribute('data-slide', '');
    to.current = box.x;
    el.style.insetInlineStart = box.x + 'px';
    el.style.translate = (was.x - box.x) * (isRtl(el) ? -1 : 1) + 'px';
    el.style.width = was.w + 'px';
    reflow(el);
    el.removeAttribute('data-flip');
    const t = getComputedStyle(el), ms = (Math.max(...t.transitionDuration.split(',').map(parseFloat)) + parseFloat(t.transitionDelay)) * 1000 || 0;
    el.style.translate = '0px';
    el.style.width = box.w + 'px';
    if (ms > 0) sliding.current = setTimeout(() => settle(el, box), ms); else settle(el, box);
  }, [box]);
  React.useEffect(() => () => clearTimeout(sliding.current), []);
  useIsoLayoutEffect(listenForInput, []);
  React.useEffect(() => {
    const r = root.current;
    if (!r || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(r);
    for (const k in buttons.current) { const b = buttons.current[k]; if (b) ro.observe(b); }
    return () => ro.disconnect();
  }, [measure, options.length]);

  // Your onKeyDown runs first, on the root as the key goes down to the focused part (the capture phase), so its
  // currentTarget is the root its type names, and preventDefault() in it keeps the control's own handling of that key
  // from running.
  const onKeyDownCapture = (e: React.KeyboardEvent<HTMLDivElement>) => { if (rest.onKeyDownCapture) rest.onKeyDownCapture(e); if (rest.onKeyDown) rest.onKeyDown(e); };
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    // With Alt, Ctrl or ⌘ the keys are the browser's or the system's (Alt+← goes back a page): leave them (L8E28).
    if (!usable.length || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const rtl = isRtl(e.currentTarget);
    // Read-only, the arrows move focus from the focused segment and leave the selection where it is. With nothing
    // checked that can be chosen (no value, or a disabled one), they go from the focused segment too (L8E72).
    const now = live.current;
    const from = readOnly || !usable.some((o) => o.value === now) ? e.currentTarget.dataset.value : now;
    const i = usable.findIndex((o) => o.value === from);
    let n: number;
    switch (e.key) {
      case 'ArrowRight': n = i + (rtl ? -1 : 1); break;
      case 'ArrowDown': n = i + 1; break;
      case 'ArrowLeft': n = i + (rtl ? 1 : -1); break;
      case 'ArrowUp': n = i - 1; break;
      case 'Home': n = 0; break;
      case 'End': n = usable.length - 1; break;
      default: return;
    }
    e.preventDefault();
    { const o = usable[(n + usable.length) % usable.length]; if (o) choose(o.value, true); }
  };
  // onFocus and onBlur fire when focus enters or leaves the control, not as the arrow keys move it between segments.
  const crossing = (e: React.FocusEvent<HTMLDivElement>) => !(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget));
  const onFocus = (e: React.FocusEvent<HTMLDivElement>) => { if (rest.onFocus && crossing(e)) rest.onFocus(e); };
  const onBlur = (e: React.FocusEvent<HTMLDivElement>) => { if (rest.onBlur && crossing(e)) rest.onBlur(e); };
  const checkedUsable = usable.some((o) => o.value === value);
  const mergedRef = useMergedRef(ref, (n) => { root.current = n; nameRef(n); delegateFocus(n, tabStop); });
  return (
    <div {...rest} ref={mergedRef}
      role="radiogroup" aria-disabled={disabled || undefined}
      aria-invalid={invalid || undefined} aria-required={required || undefined} aria-readonly={readOnly || undefined}
      aria-labelledby={props['aria-labelledby'] ?? (props['aria-label'] ? undefined : fieldLabel)}
      className={cn('srp-segmented', 'srp-segmented--size-' + size, props.fullWidth && 'srp-segmented--full', props.fullWidth && tight && 'srp-segmented--fit', disabled && 'srp-segmented--disabled', marked && 'srp-segmented--invalid', readOnly && 'srp-segmented--readonly', props.className)} data-disabled={disabled ? '' : undefined} data-invalid={marked ? '' : undefined} data-readonly={readOnly ? '' : undefined}
      data-component="segmented-control" data-size={size} onKeyDown={undefined} onKeyDownCapture={onKeyDownCapture} onFocus={onFocus} onBlur={onBlur}>
      {box ? <span ref={indicator} className="srp-segmented__indicator" aria-hidden style={{ insetInlineStart: box.x, width: box.w }} /> : null}
      {options.map((o) => {
        const on = o.value === value, off = disabled || !!o.disabled;
        const icon = asIcon(o.icon);
        const hasLabel = o.label != null && o.label !== false && o.label !== '';
        const tab = off ? -1 : on || (!checkedUsable && usable[0] && usable[0].value === o.value) ? 0 : -1;
        return (
          <button key={o.value} ref={(n) => { buttons.current[o.value] = n; }} type="button" role="radio" aria-checked={on}
            aria-label={o['aria-label']} title={typeof o.label === 'string' && !o['aria-label'] && cut.split('\n').includes(o.value) ? o.label : undefined} disabled={off} tabIndex={tab} data-value={o.value}
            className={cn('srp-segmented__item', on && 'srp-segmented__item--selected', !hasLabel && 'srp-segmented__item--icon-only')} data-selected={on ? '' : undefined}
            onClick={() => choose(o.value)} onKeyDown={onKeyDown}>
            {icon != null && icon !== false ? <span className="srp-segmented__icon" aria-hidden>{icon}</span> : null}
            {hasLabel ? <span className="srp-segmented__label">{o.label}</span> : null}
          </button>
        );
      })}
      {/* A value no option has any more (the options changed) isn't sent: the form gets what's shown, nothing checked. */}
      {props.name ? <input type="hidden" name={props.name} form={props.form} value={value != null && options.some((o) => o.value === value) ? value : ''} disabled={disabled} /> : null}
    </div>
  );
}

/* SegmentedControl: picks one of a few options shown side by side, such as a view (List, Board) or a period
   (Day, Week, Month). It's a radio group: one Tab stop, arrow keys move and select (Home and End too), and
   each segment is role="radio" with aria-checked. The selection is a raised surface that slides to the chosen
   segment. For switching panels of content, use Tabs; for independent on/off buttons, ButtonGroup with
   ToggleButton. */
/** Picks one of a few options shown side by side: a radio group drawn as segments. */
export const SegmentedControl = /* @__PURE__ */ named('SegmentedControl', SegmentedControlRender) as (<V extends string = string>(props: SegmentedControlProps<V> & React.RefAttributes<HTMLDivElement>) => React.ReactElement | null) & { displayName?: string };
