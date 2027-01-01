'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { useMergedRef, cn, domId, oneOf, SIZES, useIsoLayoutEffect } from '../../internal/cn';
import { named } from '../../internal/component';
import { useLocale, useSettings } from '../../internal/provider';
import { displayNumber } from '../../internal/numbers';
import { useFormReset } from '../../internal/useFormReset';
import { useFieldsetDisabled } from '../../internal/useFieldsetDisabled';
import { useServerStyles } from '../../internal/serverStyles';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { FieldContext, useFieldControl } from '../../internal/field';
import { delegateFocus, useAutoFocus } from '../../internal/focus';
import { en as words } from './labels';
import { isRtl } from '../../internal/position';
import { useHandleDrag, type HandlePointer } from '../../internal/handleDrag';

export interface RatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The rating (controlled), or null for none. Use with onValueChange. */
  value?: number | null | undefined;
  /** The rating at first (uncontrolled). */
  defaultValue?: number | null | undefined;
  /** Called with the picked rating, or null when it's cleared. */
  onValueChange?: ((value: number | null) => void) | undefined;
  /** How many stars, up to 20. Default: 5. */
  max?: number | undefined;
  /** Half stars can be picked too (each star is two choices). Default: false. */
  allowHalf?: boolean | undefined;
  /** Picking the current rating again (a click, Space), Backspace or Delete clears it. Default: false. */
  clearable?: boolean | undefined;
  /** Shows the rating without choices: a role="img" named "4.5 out of 5", for reviews and averages. Any fraction is drawn. */
  readOnly?: boolean | undefined;
  /** Disables every choice. */
  disabled?: boolean | undefined;
  /** Sends the rating with a form (a native radio per choice; read-only, one hidden value). */
  name?: string | undefined;
  /** The id of a form elsewhere on the page that the radios belong to. */
  form?: string | undefined;
  /** Marks a rating required (on the radios). */
  required?: boolean | undefined;
  /** Marks the rating invalid (aria-invalid on the group). Field sets it from its error. */
  invalid?: boolean | undefined;
  /** 'sm' (20px stars), 'md' (24px, default) or 'lg' (32px). */
  size?: 'sm' | 'md' | 'lg' | undefined;
}

// Material Symbols "star", drawn twice per star: the empty outline color under, the fill clipped to the star's share.
const STAR = 'm233-120 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Z';
const Star = () => <svg width="1em" height="1em" viewBox="0 -960 960 960" aria-hidden focusable="false"><path d={STAR} /></svg>;
const round = (n: number, by: number) => Math.round(n / by) * by;

function RatingRender({ ref, ...given }: RatingProps & React.RefAttributes<HTMLDivElement>) {
  const props = useFieldControl(given);   // a surrounding Field's id, hint, required, invalid and disabled
  const fieldLabel = React.useContext(FieldContext)?.labelId;   // a Field's <label for> can't name a group, so it's aria-labelledby
  const { invalid, value: valueIn, defaultValue, onValueChange, max: maxIn, allowHalf, clearable, readOnly, disabled, name, form, required, size: sizeIn, className, onKeyDown, onPointerLeave, onPointerDown, autoFocus, ...rest } = props;
  const nameRef = useNameCheck('Rating', NAME_HOW.group);
  const sds = useSettings(words), locale = useLocale();
  const size = oneOf(SIZES, sizeIn, 'md');
  // At most 20: a count from data gone wrong (a total, an id) drew that many stars, and a page froze on millions.
  const max = typeof maxIn === 'number' && maxIn >= 1 && Number.isFinite(maxIn) ? Math.min(20, Math.floor(maxIn)) : 5;
  const step = allowHalf ? 0.5 : 1;
  // A number as text ("3", as a Form's draft gives an answer back) is that number.
  const fit = (v: unknown) => { const n = typeof v === 'string' && v.trim() ? Number(v) : v; return typeof n === 'number' && isFinite(n) && n > 0 ? Math.min(max, n) : null; };
  const [chosen, setOwn, controlled] = useControllable<number | null>(valueIn, fit(defaultValue), 'Rating', 'value');
  // Kept within max both ways: a defaultValue above a max that later shrinks would read "5 out of 3".
  const value = fit(chosen);
  const [hover, setHover] = React.useState<number | null>(null);
  const root = React.useRef<HTMLDivElement | null>(null);
  const auto = domId('srp-rating', React.useId());
  // form: a rating outside the form it names is reset with that form too, as Slider and SegmentedControl are.
  useFormReset(root, () => { if (!controlled) setOwn(fit(defaultValue)); }, form);
  // A disabled <fieldset> around it turns the radios off natively; the stars then act and look disabled too (L8E71).
  const inDisabledFieldset = useFieldsetDisabled(root);
  const off = !!disabled || inDisabledFieldset;
  // Disabled wins over read-only: given both, it's a disabled rating, not one that says it's read-only.
  const readOnlyNow = !!readOnly && !disabled;
  // Turned off under the pointer, no pointerleave comes: the preview goes, and the stars show the rating again.
  if (off && hover != null) setHover(null);

  // The value a second quick press starts from: the one just set, before React draws it, so a double press on the
  // picked star of a clearable rating clears it and picks it again, not clears it twice. A controlled value stays
  // the app's until it renders it.
  const live = React.useRef(value);
  useIsoLayoutEffect(() => { live.current = value; }, [value]);
  const set = (n: number | null) => {
    if (n === live.current) return;
    if (!controlled) { live.current = n; setOwn(n); }
    if (onValueChange) onValueChange(n);
  };
  // A finger (or the mouse, held down) slid across the stars lights them up to where it is, and letting go picks that
  // rating, once. Before the first star it's the lowest one: a slide never clears. A tap or a click is the radios' own.
  const { begin, pointerRef, cancel } = useHandleDrag();
  React.useEffect(() => { if (off) cancel(); }, [off, cancel]);
  const under = (p: HandlePointer) => {
    const el = root.current, all = el ? [...el.querySelectorAll('.srp-rating__star')].map((s) => s.getBoundingClientRect()) : [];
    const flip = !!el && isRtl(el);
    let n = step;
    all.forEach((b, i) => {
      const along = flip ? b.right - p.x : p.x - b.left;
      if (along >= 0) n = i + (allowHalf && along < b.width / 2 ? 0.5 : 1);
    });
    return n;
  };
  const slide = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = root.current;
    if (!el || off || e.button !== 0 || !e.isPrimary) return;
    begin('star', e, el, {
      axis: 'x', scroll: () => false,
      place: (p) => setHover(under(p)),
      end: (p, dropped) => {
        setHover(null);
        if (dropped) return;
        const n = under(p);
        set(n);
        // The arrow keys and Tab go on from the star picked, not from the one the slide started on.
        const input = el.querySelector<HTMLElement>(`input[value="${n}"]`);
        if (input) input.focus({ preventScroll: true });
      },
    });
  };
  // The choice the stars draw: a value between the choices (3.3, or 3.7 with halves) checks the radio of the star it shows (L8E61).
  const picked = value == null ? null : round(value, step);
  const shown = readOnlyNow || off ? value : hover ?? picked;
  const stars = Array.from({ length: max }, (_, i) => {
    const share = shown == null ? 0 : Math.min(1, Math.max(0, shown - i));
    return { i, fill: Math.round(share * 100) + '%' };
  });
  const box = (children: React.ReactNode, i: number, fill: string) => (
    <span key={i} className="srp-rating__star" style={{ '--srp-rating-share': fill } as React.CSSProperties}>
      <span className="srp-rating__empty"><Star /></span>
      <span className="srp-rating__fill"><Star /></span>
      {children}
    </span>
  );
  const styled = useServerStyles<HTMLDivElement>();   // each star's share, from server HTML under a strict CSP (GR10)
  // A Field's label click and ref.current.focus() (a form library focusing the first invalid field) land on the
  // star in the Tab order, the picked one or else the first; the <div> took no focus (L8E89).
  // A read-only Rating has no inputs, so the delegated focus finds nothing there and does nothing, as the <div>'s own.
  const ref2 = useMergedRef(ref, (n: HTMLDivElement | null) => { root.current = n; delegateFocus(n, () => n && (n.querySelector<HTMLElement>('input:checked:enabled') || n.querySelector<HTMLElement>('input:enabled'))); nameRef(n); styled(n); });
  useAutoFocus(autoFocus, () => root.current);   // through the delegation above; the <div> ignored it (L8E92)
  const classes = cn('srp-rating', 'srp-rating--size-' + size, readOnlyNow && 'srp-rating--readonly', off && 'srp-rating--disabled', className);

  if (readOnlyNow) {
    const said = value == null ? 0 : Math.round(value * 10) / 10;
    return <div {...rest} ref={ref2} role="img" aria-label={rest['aria-label'] ? rest['aria-label'] + ', ' + sds.labels.ratingValue(said, max, displayNumber(said, locale), displayNumber(max, locale)) : sds.labels.ratingValue(said, max, displayNumber(said, locale), displayNumber(max, locale))}
      className={classes} data-readonly="" data-disabled={off ? '' : undefined} data-component="rating" data-size={size}>{stars.map((s) => box(null, s.i, s.fill))}
      {/* Read-only, it still goes with its form, as a read-only input does: one value, nothing to pick. */}
      {name && value != null ? <input type="hidden" name={name} form={form} value={value} /> : null}</div>;
  }
  // With allowHalf the whole star's radio takes the presses (the half's is for keys and screen readers, Rating.css):
  // a press in the star's start half picks the half. A click from a key (Space, an arrow) has no pointer (detail 0).
  const startHalf = (t: HTMLElement, clientX: number) => {
    const r = (t.parentElement || t).getBoundingClientRect(), x = clientX - r.left;
    return isRtl(t) ? x > r.width / 2 : x < r.width / 2;
  };
  const radios = (i: number) => {
    const choices = allowHalf ? [i + 0.5, i + 1] : [i + 1];
    return choices.map((v) => {
      const whole = v === i + 1, split = allowHalf && whole;
      return <input key={v} type="radio" className={cn('srp-rating__choice', allowHalf && !whole && 'srp-rating__choice--half')}
        name={name || auto} form={form} value={v} checked={picked === v} disabled={disabled} required={required} aria-label={sds.labels.ratingStars(v, displayNumber(v, locale))}
        onChange={held}
        data-star={i}
        onPointerMove={split ? (e) => { if (!off && e.pointerType !== 'touch') setHover(e.clientX && startHalf(e.currentTarget, e.clientX) ? i + 0.5 : v); } : undefined}
        onPointerEnter={split ? undefined : (e) => { if (!off && e.pointerType !== 'touch') setHover(v); }} />;
    });
  };
  // The radios' changes and presses are handled on the group (onChange, onClick below), which reads the value just set.
  const held = () => {};
  // A Field's required arrives as aria-required (L8E88): it was dropped, since the group's own attribute came after rest.
  return (
    <div {...rest} ref={ref2} role="radiogroup" aria-labelledby={rest['aria-labelledby'] || (rest['aria-label'] ? undefined : fieldLabel)}
      aria-invalid={invalid || undefined} aria-disabled={off || undefined} aria-required={required || rest['aria-required'] === true || rest['aria-required'] === 'true' || undefined} className={classes} data-disabled={off ? '' : undefined}
      data-component="rating" data-size={size}
      onPointerDown={(e) => { if (onPointerDown) onPointerDown(e); if (!e.defaultPrevented) slide(e); }}
      onPointerLeave={(e) => { if (onPointerLeave) onPointerLeave(e); if (!pointerRef.current?.moved) setHover(null); }}
      onChange={(e) => {
        const t = e.target as HTMLInputElement, i = Number(t.dataset.star);
        if (t.type !== 'radio' || !Number.isFinite(i)) return;
        const v = Number(t.value), split = allowHalf && v === i + 1;
        // A pointer press on a split star is the click's to place (start half or whole); a key's change is the value.
        if (!split || !((e.nativeEvent as MouseEvent).detail > 0)) set(v);
      }}
      onClick={(e) => {
        if (rest.onClick) rest.onClick(e);
        // A press on a star's radio (handled here, for all of them: it reads the value just set, see live).
        const t = e.target as HTMLInputElement, i = Number(t.dataset.star);
        if (t.type !== 'radio' || !Number.isFinite(i)) return;
        const v = Number(t.value), whole = v === i + 1, split = allowHalf && whole;
        const pointer = e.detail > 0, want = split && pointer && startHalf(t, e.clientX) ? i + 0.5 : v;
        const now = live.current == null ? null : round(live.current, step);
        if (clearable && now === want) set(null);
        else if (split && pointer) set(want);
        // The half picked by a press takes focus from the whole star's radio, so Tab and the arrow keys go on from it.
        if (want !== v) { const half = t.previousElementSibling as HTMLElement | null; if (half) half.focus(); }
      }}
      onKeyDown={(e) => {
        if (onKeyDown) onKeyDown(e);
        if (!e.defaultPrevented && clearable && !off && (e.key === 'Backspace' || e.key === 'Delete'
          // a browser clicks a radio on Space only when it isn't checked yet, so Space on the picked star clears it here
          || (e.key === ' ' && (e.target as HTMLInputElement).checked))) { e.preventDefault(); set(null); }
      }}>
      {stars.map((s) => box(radios(s.i), s.i, s.fill))}
    </div>
  );
}

/* Rating: stars to pick a score, or to show one. In a Field, the label names the group (aria-labelledby). Interactive, it's a role="radiogroup" of native radios, one per
   star (two per star with allowHalf), each named by the ratingStars label ("3 stars") and laid over its star (or
   half), so the arrow keys, Tab, forms and screen readers work as for any radio group; the stars up to the
   pointer light up while it hovers, and a finger slid across them picks the one it's let go on. With clearable, picking the current rating again, Backspace or Delete clears
   it. readOnly draws the stars as one role="img" named by the ratingValue label ("4.5 out of 5"). */
/** Stars to pick a rating (a radio group) or to show one (readOnly: an image named "4.5 out of 5"). */
export const Rating = /* @__PURE__ */ named('Rating', RatingRender);
