'use client';
import * as React from 'react';
import { useControlSize } from '../../internal/controlSize';
import { onFontsLoaded } from '../../internal/fontsLoaded';
import { useValidityMessages } from '../../internal/validity';
import { cn, domId, isInvalid, oneOf, omit, useMergedRef, SIZES, useIsoLayoutEffect } from '../../internal/cn';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { named } from '../../internal/component';
import { useFieldControl } from '../../internal/field';
import { displayNumber } from '../../internal/numbers';
import { useLocale } from '../../internal/provider';
import { useTextLimit } from '../../internal/textLimit';
import { pressFocuses } from '../../internal/affix';
import { useServerStyles } from '../../internal/serverStyles';

const PLAIN = { useGrouping: false } as const;

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows' | 'children'> {
  /** 'sm' (text-xs), 'md' (text-sm, default) or 'lg' (text-base): Input's text sizes and side padding. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** Visible lines of text: the starting height, and the smallest one with autoResize. Default: 3. */
  rows?: number | undefined;
  /** Grows with the text, from rows up to maxRows, and scrolls past that. Turns off the resize handle. Default: false. */
  autoResize?: boolean | undefined;
  /** With autoResize: the most lines it grows to before it scrolls. Unset: no limit. */
  maxRows?: number | undefined;
  /** 'vertical' (default): a handle to drag the height. 'none': a fixed height. Read-only, disabled and autoResize textareas have none. */
  resize?: 'vertical' | 'none' | undefined;
  /** A danger border and focus ring, and aria-invalid. Say what's wrong in text next to it, linked with aria-describedby. */
  invalid?: boolean | undefined;
  /** A character count under the box, at its end, "12 / 200" with maxLength (text-colored once it's reached); in a
      Field it shares the row of the hint or error. Linked to the field with aria-describedby. Default: false. */
  showCount?: boolean | undefined;
  /** A row under the text, inside the box: buttons such as Send or Attach, at the end (a toolbar can start the row with
      className="me-auto"). They come after the field in the Tab order, and are disabled with it. With showCount, the
      count moves into this row, at the start. */
  actions?: React.ReactNode | undefined;
}

/* Textarea: a multi-line text field, Input's sibling. size "sm", "md" (default) or "lg" (Input's text sizes and
   side padding); rows (default 3); autoResize (grows with the text from rows up to maxRows, then scrolls);
   resize "vertical" (default) or "none"; invalid; showCount (a character count under the box, at its end,
   "12 / 200" with maxLength); maxLength (in characters as people see them, like the count, applied by Textarea rather than the
   browser). Renders <span class="srp-textarea"> around a native <textarea>: className and style go to the box,
   every other prop (value, onChange, placeholder, disabled, readOnly, aria-*…) and ref to the <textarea>. With
   showCount (and no actions), a <span class="srp-textarea__wrap"> holds the box and the count under it. */
const OWN = { size: 1, invalid: 1, rows: 1, autoResize: 1, maxRows: 1, resize: 1, showCount: 1, actions: 1, className: 1, style: 1 } as const;

// Whether the browser sizes a field to its content (field-sizing: content: Chromium 123+, Safari 26+). False on the
// server, which only decides the effects there (they don't run), not the markup.
// module state: what the browser supports, the same for every request.
let cssSizing: boolean | undefined;
function sizesInCss(): boolean {
  if (cssSizing === undefined) cssSizing = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('field-sizing', 'content');
  return cssSizing;
}

function TextareaRender({ ref, ...props }: TextareaProps & React.RefAttributes<HTMLTextAreaElement>) {
  const nameRef = useNameCheck('Textarea', NAME_HOW.field);   // warns when it has no accessible name
  props = useFieldControl(props);   // the props a surrounding Field hands it, at any depth
  let rest = omit(props, OWN);
  const size = oneOf(SIZES, useControlSize(props.size), 'md');
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  const rows = (props.rows as number) > 0 && Number.isFinite(props.rows) ? Math.floor(props.rows as number) : 3;
  const auto = !!props.autoResize;
  const maxRows = (props.maxRows as number) > 0 && Number.isFinite(props.maxRows) ? Math.max(rows, Math.floor(props.maxRows as number)) : 0;
  const resize = auto || props.resize === 'none' ? 'none' : 'vertical';
  const own = React.useRef<HTMLTextAreaElement | null>(null);
  // The count and maxLength in characters as people see them; near the limit the count is read out (useTextLimit).
  const limited = useTextLimit(rest, own, { announce: !!props.showCount }), { length, max } = limited;
  rest = useValidityMessages(limited.props, own);   // the browser's message for a failed constraint, in the provider's words
  const countId = domId('srp-ta', React.useId());
  const locale = useLocale();
  const num = (n: number) => displayNumber(n, locale, PLAIN);   // the locale's digits, as Calendar's

  /* Auto-resize: CSS does it where the browser sizes a field to its content (field-sizing, Textarea.css), with no
     measuring and no frame at height auto. Elsewhere: measure the text and set the height, between rows and maxRows lines. */
  const js = auto && !sizesInCss();
  const fit = React.useCallback(function () {
    const el = own.current;
    if (!js || !el) return;
    const cs = getComputedStyle(el), line = parseFloat(cs.lineHeight) || 0, pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = 'auto';
    const need = el.scrollHeight, max = maxRows ? maxRows * line + pad : Infinity;
    el.style.height = Math.min(need, max) + 'px';
    el.style.overflowY = need > max ? 'auto' : 'hidden';
  }, [js, maxRows]);
  // A new value (controlled, or a form reset), size or row count; typing refits from the change event, so a
  // replacement of the same length that wraps differently is caught too.
  useIsoLayoutEffect(fit, [fit, rest.value, length, size, rows]);
  // Set on the <textarea> beside rest, not written into rest, which the layout effect above has read.
  const changed = rest.onChange;
  const onChange = js ? function (e: React.ChangeEvent<HTMLTextAreaElement>) { if (changed) changed(e); fit(); } : changed;
  React.useEffect(function () {
    if (!js || typeof ResizeObserver === 'undefined' || !own.current) return;
    let w = own.current.offsetWidth, raf = 0;
    // Re-wrap when the width changes, on the next frame: resizing the observed element inside the callback
    // raises "ResizeObserver loop completed with undelivered notifications" on window.
    const ro = new ResizeObserver(function () { const nw = own.current && own.current.offsetWidth; if (nw !== w) { w = nw as number; cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); } });
    ro.observe(own.current);
    // A web font that arrives after the first paint wraps the text differently in a box that keeps its width.
    const stop = onFontsLoaded(fit);
    return function () { cancelAnimationFrame(raf); ro.disconnect(); stop(); };
  }, [js, fit]);

  const setRefs = useMergedRef(ref, nameRef, own);
  // The field's rows (--srp-ta-rows, for the CSS auto-resize) are a style attribute, which a strict CSP drops from
  // server HTML: applied again right after hydration.
  const restyle = useServerStyles<HTMLSpanElement>();
  const describedBy = props.showCount ? cn(rest['aria-describedby'], countId) : rest['aria-describedby'];
  const acts = props.actions != null && props.actions !== false;
  const count = <span className={cn('srp-textarea__count', max != null && length >= max && 'srp-textarea__count--full')} id={countId} key="count" data-field-end={acts ? undefined : ''}>{max != null ? num(length) + ' / ' + num(max) : num(length)}</span>;
  const box = (
    <span className={cn('srp-textarea', 'srp-textarea--size-' + size, invalid && 'srp-textarea--invalid', rest.disabled && 'srp-textarea--disabled', rest.readOnly && !rest.disabled && 'srp-textarea--readonly', resize === 'none' && 'srp-textarea--resize-none', auto && 'srp-textarea--auto', acts && 'srp-textarea--actions', props.className)} data-invalid={invalid ? '' : undefined} data-disabled={rest.disabled ? '' : undefined} data-readonly={rest.readOnly && !rest.disabled ? '' : undefined} ref={restyle} style={props.style} data-component="textarea" data-size={size} onMouseDown={(e) => pressFocuses(own)(e)}>
      <textarea {...rest} aria-invalid={invalid || rest['aria-invalid']} aria-describedby={describedBy} onChange={onChange} ref={setRefs} rows={rows} className="srp-textarea__field" key="field"
        style={{ '--srp-ta-rows': rows, '--srp-ta-max-rows': auto ? maxRows || undefined : undefined } as React.CSSProperties} />
      {/* A fieldset, so a disabled Textarea disables every button in the row as well; role none, since it groups nothing for a screen reader. */}
      {acts ? <fieldset className="srp-textarea__actions" role="none" disabled={!!rest.disabled} key="actions">{props.showCount ? count : null}{props.actions}</fieldset> : null}
    </span>
  );
  // The count under the box, at its end; in a Field, on the row of the hint or error (data-field-row, Field.css).
  return props.showCount && !acts ? <span className="srp-textarea__wrap" data-field-row="">{box}{count}</span> : box;
}

/** A multi-line text field: a native <textarea> (ref, value, onChange and every textarea attribute go to it) in a box, with the count under it; className and style go to the box. Label it with <label htmlFor> or aria-label. */
export const Textarea = /* @__PURE__ */ named('Textarea', TextareaRender);
