'use client';
import * as React from 'react';
import { cn, oneOf, omit, useMergedRef, type DataAttributes } from '../../internal/cn';
import { useCut } from '../../internal/useCut';
import { config } from '../../internal/config';
import { displayNumber } from '../../internal/numbers';
import { useLocale, useSettings } from '../../internal/provider';
import { useShowAfter } from '../../internal/showAfter';
import { announce, ensureAnnouncer } from '../../internal/announce';
import { block, both, chain, pressKey, releaseKey } from '../../internal/interactions';
import { warnOnce } from '../../internal/warn';
import { removeAndRefocus } from '../../internal/removeFocus';
import { Icon, type IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import { LoaderRing } from '../../internal/loaderRing';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { named } from '../../internal/component';
import * as icons from '../../material/builtin';

export type BadgeVariant = 'subtle' | 'solid' | 'outline';
export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
  | 'red' | 'orange' | 'amber' | 'yellow' | 'lime' | 'green' | 'emerald' | 'teal' | 'cyan' | 'sky' | 'blue' | 'indigo' | 'violet' | 'purple' | 'fuchsia' | 'pink' | 'rose';
export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onClick'> {
  /** 'subtle' (default): a tint with colored text. 'solid': a full fill, for strong emphasis. 'outline': a colored border and text. */
  variant?: BadgeVariant | undefined;
  /** 'neutral' (default) and 'primary' use the alias colors; 'success' (green), 'warning' (amber), 'danger' (red) and 'info' (sky) are statuses; the palette families are for categories and tags. Every tone and variant keeps 4.5:1 text in light and dark, but white on solid success and warning, held to 3:1 like every status fill. */
  tone?: BadgeTone | undefined;
  /** A small status dot before the label, in the badge's text color. Ignored with startIcon or count. With no label, icon or count, renders a lone indicator dot ("something new"): decorative unless given aria-label. */
  dot?: boolean | undefined;
  /** With dot (in a label or the lone indicator): a copy of the dot grows and fades every second (the system's ping animation), for live states. Off under reduced motion. Ignored without a dot. Default false. */
  ping?: boolean | undefined;
  /** A Material Symbols (or custom) icon name, or an element, before the label. Decorative. */
  startIcon?: IconSource | undefined;
  /** Makes it a count badge: a round pill with the number. 0 renders nothing unless showZero. */
  count?: number | undefined;
  /** With count: above this, shows "max+" (default 99: "99+"). */
  max?: number | undefined;
  /** With count: show the badge at 0. */
  showZero?: boolean | undefined;
  /** Adds a remove (×) button at the end that calls this. */
  onRemove?: ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined;
  /** The remove button's accessible name, before the label: "Remove" (default) → "Remove Design". */
  removeLabel?: string | undefined;
  /** Makes it interactive: renders a <button type="button"> with hover, focus and active states. onRemove is ignored then. */
  onClick?: React.MouseEventHandler<HTMLElement> | undefined;
  /** Makes it a link (the component set with Serupa.configure({ link }), <a> by default), with hover, focus and active states. */
  href?: string | undefined;
  /** Where the link opens, as on <a>; with "_blank", rel defaults to "noopener noreferrer". */
  target?: string | undefined;
  /** The link's relation to the page, as on <a>. */
  rel?: string | undefined;
  /** Turns an interactive badge off. A link has no disabled state in HTML: a disabled link badge renders without href, with role="link" and aria-disabled, and can't be focused or followed. */
  disabled?: boolean | undefined;
  /** 'button' (default, never submits by accident), 'submit' or 'reset', when interactive. */
  type?: 'button' | 'submit' | 'reset' | undefined;
  /** A ring replaces the content (the width stays); aria-busy, and an interactive badge ignores clicks but keeps focus. */
  loading?: boolean | undefined;
  /** Said to screen readers when loading starts, not shown. Default: "Loading…" (labels.loading); "" says nothing. */
  loadingLabel?: string | undefined;
}

/* Badge: a short label for status, counts and categories. variant "subtle" (default: a tint), "solid" (a full
   fill) or "outline" (a border); tone "neutral" (default), "primary", "success", "warning", "danger", "info" or a
   palette family for categories ("violet", "teal"…). One size: 20px tall, text-xs, 12px icons. Extras: a status
   dot (dot; with no label, icon or count, dot alone renders a lone indicator dot; ping adds the system's ping animation to the dot), a leading icon (startIcon: a Material Symbols or custom icon name, or an element), a count (count,
   max: shows "99+" past max, and nothing at 0 unless showZero) and a remove button (onRemove; its accessible
   name is removeLabel + the label, "Remove Design"). Interactive: with onClick it renders a <button type="button">,
   with href a link (the configured link component, like Button), and only then has hover, focus and active
   states and Button's micro-interactions (the press). loading cross-fades the content to a centered ring (the width stays), sets aria-busy, announces
   loadingLabel ("Loading…") and, on an interactive badge, blocks clicks while keeping focus. */
const VARIANTS: readonly BadgeVariant[] = ['subtle', 'solid', 'outline'];
const TONES: readonly BadgeTone[] = ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
const PLAIN = { useGrouping: false } as const;
const OWN = { variant: 1, tone: 1, dot: 1, ping: 1, startIcon: 1, count: 1, max: 1, showZero: 1, onRemove: 1, removeLabel: 1, loading: 1, loadingLabel: 1, className: 1, children: 1 } as const;

function BadgeRender({ ref, ...props }: BadgeProps & React.RefAttributes<HTMLElement>) {
  const sds = useSettings();
  const locale = useLocale();
  const rest = omit(props, OWN);
  const variant = oneOf(VARIANTS, props.variant, 'subtle');
  const tone = oneOf(TONES, props.tone, 'neutral');
  // Once it shows, the ring stays at least spinnerMinShown, so loading that ends a moment later doesn't flash it (EB1).
  const loading = useShowAfter(!!props.loading, 0);
  const loadingText = props.loadingLabel ?? sds.labels.loading;
  // Hooks first: a count of 0 renders nothing below, and hooks must run on every render.
  React.useEffect(function () { ensureAnnouncer(); }, []);   // no cleanup: the region is shared
  // Announces only when loading starts: a new loadingLabel while it loads re-runs this but announces nothing.
  const wasLoading = React.useRef(false);
  React.useEffect(function () {
    if (loading && !wasLoading.current && loadingText) announce(loadingText);
    wasLoading.current = loading;
  }, [loading, loadingText]);
  const isCount = props.count != null;
  // A text label cut with an ellipsis shows in full as the badge's title on hover, as Button's does (DV1): the same
  // words as its text, so nothing is read twice. Not for a count, or a badge with a title or name of its own, or a
  // Tooltip (its aria-describedby), which shows the cut label itself.
  const text = !isCount && (typeof props.children === 'string' || typeof props.children === 'number') ? String(props.children) : '';
  const tipOk = !!text && rest.title == null && !rest['aria-label'] && !rest['aria-labelledby'] && !rest['aria-describedby'];
  const node = React.useRef<HTMLElement | null>(null);
  const cut = useCut(tipOk, text, () => node.current && node.current.querySelector<HTMLElement>('.srp-badge__label'));
  const setNode = useMergedRef(ref, (n: HTMLElement | null) => { node.current = n; });
  let label: React.ReactNode = props.children;
  if (isCount) {
    const n = Math.max(0, Math.floor(Number(props.count)) || 0);
    const max = props.max != null && Number.isFinite(Number(props.max)) ? Math.max(1, Math.floor(Number(props.max))) : 99;   // 0 is 1, not the default
    if (n === 0 && !props.showZero) return null;   // nothing to count: no badge
    label = displayNumber(Math.min(n, max), locale, PLAIN) + (n > max ? '+' : '');   // the locale's digits, as Calendar's
    if (n > max) {
      // "99+" is what shows; screen readers and the tooltip get the real count.
      const full = displayNumber(n, locale, PLAIN);
      label = <><span aria-hidden="true">{label}</span><VisuallyHidden>{full}</VisuallyHidden></>;
      if (rest.title == null) rest.title = full;
    }
  }
  const isLink = rest.href != null, interactive = isLink || typeof rest.onClick === 'function';
  let removable = !isCount && typeof props.onRemove === 'function';
  if (removable && interactive) {   // a button inside a button (or link) isn't valid: the badge's own click wins
    if (process.env.NODE_ENV !== 'production') warnOnce('badge-remove-interactive', "Badge: onRemove is ignored on a badge with onClick or href (a button can't hold another button).");
    removable = false;
  }
  // Indicator: dot with no label, icon or count is a lone dot ("something new", no number): a solid circle in the
  // tone with a ring in the surface color, for the corner of an icon or avatar. Decorative unless you name it.
  const hasLabel = !(label == null || label === false || label === '');
  if (!isCount && props.dot && !hasLabel && (props.startIcon == null || props.startIcon === false)) {
    if (process.env.NODE_ENV !== 'production' && (interactive || typeof props.onRemove === 'function')) warnOnce('badge-indicator', "Badge: a dot indicator can't be clicked or removed (it's too small to target); name and handle the control it sits on.");
    delete rest.href; delete rest.onClick; delete rest.type; delete rest.disabled; delete rest.target; delete rest.rel;
    rest['data-component'] = 'badge';
    rest['data-variant'] = 'indicator';
    rest['data-tone'] = tone;
    if (rest['aria-label'] || rest['aria-labelledby']) rest.role = rest.role || 'img'; else rest['aria-hidden'] = true;
    return <span {...rest} ref={ref} className={cn('srp-badge', 'srp-badge--indicator', 'srp-badge--tone-' + tone, props.ping && 'srp-badge--ping', props.className)} />;
  }
  if (cut && tipOk) rest.title = text;
  rest['data-component'] = 'badge';
  rest['data-variant'] = variant;
  rest['data-tone'] = tone;
  if (interactive) rest['data-interactive'] = '';
  if (loading) {
    rest['aria-busy'] = true;
    rest['data-loading'] = '';
    if (interactive) {
      rest['aria-disabled'] = true;   // stays focusable, announced as unavailable
      rest.onClick = block;           // clicks, Space and Enter do nothing while it loads
    }
  }
  const icon = !isCount && props.startIcon != null && props.startIcon !== false
    ? <span className="srp-badge__icon" aria-hidden key="icon">{asIcon(props.startIcon)}</span> : null;
  const dot = !isCount && !icon && props.dot   // in an icon-sized box, so a dot badge lines up with icon badges
    ? <span className="srp-badge__icon srp-badge__icon--dot" aria-hidden key="dot"><span className="srp-badge__dot" /></span> : null;
  const named = typeof label === 'string' || typeof label === 'number' ? ' ' + label : '';
  const remove = removable
    ? <button type="button" className="srp-badge__remove" key="remove" onClick={(e) => removeAndRefocus(e, props.onRemove!, '.srp-badge', '.srp-badge__remove')} disabled={loading || undefined}
        aria-label={(props.removeLabel || sds.labels.remove) + named}><Icon icon={icons.Close} /></button>
    : null;
  // Loading: a ring centered over the hidden content, so the badge keeps its width (decorative: the badge announces loadingLabel)
  const spin = loading ? <span className="srp-badge__loader" aria-hidden key="loader"><LoaderRing /></span> : null;
  const classes = cn('srp-badge', 'srp-badge--' + variant, 'srp-badge--tone-' + tone, isCount && 'srp-badge--count', (icon || dot) && 'srp-badge--lead', dot && props.ping && 'srp-badge--ping', removable && 'srp-badge--removable', interactive && 'srp-badge--interactive', loading && 'srp-badge--loading', props.className);
  const content = <>{dot}{icon}<span className="srp-badge__label">{label}</span>{remove}{spin}</>;
  if (loading) (rest as DataAttributes)['data-loading'] = '';
  if (interactive) {
    // Micro-interactions, as on Button: Enter shows the press like Space (your handlers run first)
    rest.onKeyDown = chain(rest.onKeyDown, pressKey);
    rest.onKeyUp = both(rest.onKeyUp, releaseKey);
    rest.onBlur = both(rest.onBlur, releaseKey);
  }
  if (isLink) {
    if (rest.target === '_blank' && rest.rel == null) rest.rel = 'noopener noreferrer';
    delete rest.type;
    if (rest.disabled) {
      // Links have no disabled state: as Button does, drop href so it can't be followed or focused, and say what it is
      // with role="link" and aria-disabled (L8E73).
      delete rest.href; delete rest.disabled;
      rest.role = 'link';
      rest['aria-disabled'] = true;
      rest.onClick = block;
      return React.createElement('a', Object.assign(rest, { ref: setNode, className: classes }), content);
    }
    return React.createElement(config.link, Object.assign(rest, { ref: setNode, className: classes }), content);
  }
  if (interactive && rest.type === undefined) rest.type = 'button';   // never submits a form by accident
  return React.createElement(interactive ? 'button' : 'span', Object.assign(rest, { ref: setNode, className: classes }), content);
}

/** A short label for status, counts and categories. A <span>; a <button> with onClick, a link with href. */
export const Badge = /* @__PURE__ */ named('Badge', BadgeRender);
