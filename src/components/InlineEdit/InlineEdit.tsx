'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { useControlSize } from '../../internal/controlSize';
import { announce, ensureAnnouncer } from '../../internal/announce';
import { cn, domId, omit, oneOf, SIZES, useLatest } from '../../internal/cn';
import { named } from '../../internal/component';
import { deepActive } from '../../internal/root';
import { useAutoFocus } from '../../internal/focus';
import { isComposing } from '../../internal/ime';
import { useSettings } from '../../internal/provider';
import { Icon } from '../Icon/Icon';
import { Input, type InputProps } from '../Input/Input';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import * as icons from '../../material/builtin';
import { en as words } from './labels';

export interface InlineEditProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'> {
  /** What the text is ("Project name"): the field's name while editing, and part of the button's name ("Project name: Apollo, Edit"). */
  label: string;
  /** The text (controlled). Use with onValueChange. */
  value?: string | undefined;
  /** The text at first (uncontrolled). */
  defaultValue?: string | undefined;
  /** Called with the new text when it's saved (Enter, or leaving the field) and has changed. */
  onValueChange?: ((value: string) => void) | undefined;
  /** Called when editing ends without saving (Escape). */
  onCancel?: (() => void) | undefined;
  /** Checks the text before it's saved: return an error message to keep the field open and show it, or nothing to save. It can return a Promise for a check on the server: the field stays open, aria-busy, until it settles. Leaving the field with a failing text keeps it open with the message, which is said, and leaves focus where it went. */
  validate?: ((value: string) => React.ReactNode | Promise<React.ReactNode>) | undefined;
  /** Shown (in the muted color) when the text is empty. */
  placeholder?: string | undefined;
  /** 'sm', 'md' (default) or 'lg': Input's heights and text sizes, in both modes, so nothing moves when it opens. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** Whether the field is open (controlled). Use with onEditingChange. */
  editing?: boolean | undefined;
  /** Open at first (uncontrolled), with the field focused, such as a new row's name. Default: false. */
  defaultEditing?: boolean | undefined;
  /** Called with true when it opens and false when it closes. */
  onEditingChange?: ((editing: boolean) => void) | undefined;
  /** Shows the text without an edit button. */
  disabled?: boolean | undefined;
  /** Shows the text without an edit button, in the full text color. */
  readOnly?: boolean | undefined;
  /** The word after the text in the button's name. Default: "Edit" (from SerupaProvider labels). */
  editLabel?: string | undefined;
  /** Props for the <input> while editing: maxLength, autoComplete, spellCheck, inputMode… */
  inputProps?: Omit<InputProps, 'value' | 'defaultValue' | 'size' | 'aria-label'> | undefined;
}

const isThenable = (v: unknown): v is Promise<React.ReactNode> => !!v && typeof (v as { then?: unknown }).then === 'function';

function InlineEditRender({ ref, ...props }: InlineEditProps & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, { label: 1, value: 1, defaultValue: 1, onValueChange: 1, onCancel: 1, validate: 1, placeholder: 1, size: 1, editing: 1, defaultEditing: 1,
    onEditingChange: 1, disabled: 1, readOnly: 1, editLabel: 1, inputProps: 1, className: 1, autoFocus: 1 } as const);
  const sds = useSettings(words);
  const size = oneOf(SIZES, useControlSize(props.size), 'md');
  const [value, setOwn, controlled] = useControllable<string>(props.value, props.defaultValue ?? '', 'InlineEdit', 'value');
  const [editingIn, setOwnEditing, editingControlled] = useControllable<boolean>(props.editing, !!props.defaultEditing, 'InlineEdit', 'editing');
  const locked = !!props.disabled || !!props.readOnly;
  const editing = !locked && !!editingIn;
  const [draft, setDraft] = React.useState(value);
  const [error, setError] = React.useState<React.ReactNode>(null);
  // Opened by the editing prop rather than open(): the field starts from the text as it is now, not from a draft left
  // when it was last closed from outside, or the text at first (L8E53).
  const [checking, setChecking] = React.useState(false);
  const [wasEditing, setWasEditing] = React.useState(editing);
  if (wasEditing !== editing) {
    setWasEditing(editing);
    if (editing) { setDraft(value); setError(null); }
    setChecking(false);   // a check still running was for the edit the prop ended (the effect below drops its answer)
  }
  const field = React.useRef<HTMLInputElement | null>(null);
  const view = React.useRef<HTMLButtonElement | null>(null);
  const refocus = React.useRef(false);   // a keyboard save or cancel puts focus back on the button
  const closing = React.useRef(false);   // saved or canceled: the blur from the field going away saves nothing
  const errorId = domId('srp-ie', React.useId()) + '-error';
  // A failed save keeps focus in the field, and screen readers don't read a focused field's description again, so
  // the error is said (politely, as Field says its errors), on every failed try, even with the same words.
  const [tries, setTries] = React.useState(0);
  const errorText = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => { ensureAnnouncer(); }, []);   // no cleanup: the region is shared
  React.useEffect(() => { const t = errorText.current && errorText.current.textContent; if (tries && t) announce(t); }, [tries]);

  const setEditing = (on: boolean) => {
    if (!editingControlled) setOwnEditing(on);
    if (props.onEditingChange) props.onEditingChange(on);
  };
  // Disabled or made read-only mid-edit, the edit ends, and says so: it doesn't come back (and take focus) when the
  // lock lifts.
  const stopEditing = useLatest(() => setEditing(false));
  React.useEffect(() => { if (locked && editingIn) stopEditing.current(); }, [locked, editingIn, stopEditing]);
  const open = () => { if (locked) return; closing.current = false; setDraft(value); setError(null); setEditing(true); };
  // Opening (by a click, a key or the editing prop) focuses the field with its text selected.
  React.useEffect(() => { if (editing && field.current) { closing.current = false; field.current.focus(); field.current.select(); } }, [editing]);
  useAutoFocus(props.autoFocus, () => field.current || view.current);
  // Closed by a key, focus goes back to the button, unless it went somewhere else meanwhile (the editing prop closed it
  // later, after someone moved on).
  React.useEffect(() => {
    if (editing || !refocus.current) return;
    refocus.current = false;
    const a = deepActive();
    if (view.current && (!a || a === document.body)) view.current.focus();
  }, [editing]);

  // An async validate: each save, edit or cancel bumps check, so only the latest check's answer counts.
  const check = React.useRef(0);
  React.useEffect(() => () => { check.current++; }, []);
  // The editing prop opened or closed the field: a check still running belongs to the edit before, and its answer
  // would save that old text or close the new edit.
  const firstEditing = React.useRef(true);
  React.useEffect(() => { if (firstEditing.current) firstEditing.current = false; else check.current++; }, [editing]);
  const finish = (problem: React.ReactNode, text: string, keyboard: boolean) => {
    if (problem != null && problem !== false && problem !== '') { setError(problem); setTries((n) => n + 1); return; }
    refocus.current = keyboard; closing.current = true;
    if (text !== value) {
      if (!controlled) setOwn(text);
      if (props.onValueChange) props.onValueChange(text);
    }
    setError(null); setEditing(false);
  };
  // The text a check is running on: Enter again on the same text waits for that answer rather than asking again.
  const checkingText = React.useRef<string | null>(null);
  const save = (keyboard: boolean) => {
    if (checking && checkingText.current === draft) return;
    const mine = ++check.current, text = draft;
    const problem = props.validate ? props.validate(text) : null;
    if (!isThenable(problem)) { setChecking(false); finish(problem, text, keyboard); return; }
    setChecking(true);
    checkingText.current = text;
    // A rejected check keeps the field open without a message: return one to say what went wrong.
    // Focus goes back to the button only if it's still in the field (or nowhere) when the check settles: someone who
    // tabbed away while it ran stays where they went.
    const here = () => { const a = deepActive(); return !a || a === document.body || a === field.current; };
    problem.then((p) => { if (mine === check.current) { setChecking(false); finish(p, text, keyboard && here()); } },
      () => { if (mine === check.current) setChecking(false); });
  };
  const cancel = () => {
    check.current++; setChecking(false);
    refocus.current = true; closing.current = true;
    setDraft(value); setError(null); setEditing(false);
    if (props.onCancel) props.onCancel();
  };
  const ip = props.inputProps || {};
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (ip.onKeyDown) ip.onKeyDown(e);
    if (e.defaultPrevented || isComposing(e)) return;
    if (e.key === 'Enter') { e.preventDefault(); save(true); }
    // Escape cancels the edit only: a Dialog or Drawer around it stays open.
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
  };
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (ip.onBlur) ip.onBlur(e);
    // Switching to another window or tab blurs the field but leaves it focused there: that isn't leaving it, and
    // the edit stays open for when they come back (L8E25). Focus is read through shadow roots, so inside one it's the
    // field, not the host (GR95).
    if (editing && !closing.current && !checking && deepActive() !== e.currentTarget) save(false);
  };

  const empty = value === '';
  const text = <span className={cn('srp-inline-edit__text', empty && 'srp-inline-edit__text--placeholder')}>{empty ? props.placeholder : value}</span>;
  const cls = cn('srp-inline-edit', 'srp-inline-edit--size-' + size, editing && 'srp-inline-edit--editing', props.disabled && 'srp-inline-edit--disabled', error != null && 'srp-inline-edit--invalid', props.className);
  return (
    <div {...rest} ref={ref} className={cls} data-disabled={props.disabled ? '' : undefined} data-component="inline-edit" data-size={size} data-state={editing ? 'editing' : 'viewing'}>
      {editing ? (
        <Input {...ip} ref={field} size={size} aria-label={props.label} value={draft} invalid={error != null || ip.invalid}
          aria-describedby={cn(ip['aria-describedby'], error != null && errorId) || undefined}
          aria-busy={checking || undefined}
          onChange={(e) => { closing.current = false; setDraft(e.target.value); if (checking) { check.current++; setChecking(false); } if (error != null) setError(null); if (ip.onChange) ip.onChange(e); }} onKeyDown={onKeyDown} onBlur={onBlur} />
      ) : locked ? (
        <span className="srp-inline-edit__view srp-inline-edit__view--static">{text}</span>
      ) : (
        <button type="button" ref={view} className={cn('srp-inline-edit__view', empty && !props.placeholder && 'srp-inline-edit__view--blank')} onClick={open}>
          <VisuallyHidden>{props.label}: </VisuallyHidden>
          {text}
          <VisuallyHidden>, {props.editLabel || sds.labels.edit}</VisuallyHidden>
          <Icon icon={icons.Edit} className="srp-inline-edit__icon" />
        </button>
      )}
      {editing && error != null ? <div className="srp-inline-edit__error" id={errorId}><Icon icon={icons.Error} className="srp-inline-edit__error-icon" /><span ref={errorText}>{error}</span></div> : null}
    </div>
  );
}

/* InlineEdit: text that turns into a field in place. It shows the text in a button (with a pencil); a click, Enter or
   Space opens an Input with the text selected. Enter or leaving the field saves (after validate, which can keep it
   open with an error), Escape puts the text back. Keyboard saves and cancels return focus to the button. Both modes
   share Input's height and padding, so the page doesn't move. className and other props go to the outer <div>. */
/** Text people can click to edit in place: Enter or leaving saves, Escape cancels. */
export const InlineEdit = /* @__PURE__ */ named('InlineEdit', InlineEditRender);
