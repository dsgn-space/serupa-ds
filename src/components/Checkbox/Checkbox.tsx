'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { useControlSize } from '../../internal/controlSize';
import { cn, domId, isInvalid, oneOf, omit, useMergedRef, SIZES, useIsoLayoutEffect, useLatest } from '../../internal/cn';
import { useFormReset } from '../../internal/useFormReset';
import { Icon, type IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import { named } from '../../internal/component';
import { useFieldControl } from '../../internal/field';
import { useSettings } from '../../internal/provider';
import * as icons from '../../material/builtin';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { warnOnce } from '../../internal/warn';
import { markKeyFocus } from '../../internal/keyFocus';
import { listenForInput } from '../../internal/lastInput';
import { delegateFocus, useAutoFocus } from '../../internal/focus';
import { en as words } from './labels';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** 'sm' (14px box, text-xs), 'md' (16px, text-sm, default) or 'lg' (20px, text-base). */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** The label, next to the box; a click on it toggles the box. Without one, give the checkbox an aria-label. */
  children?: React.ReactNode | undefined;
  /** A second, muted line under the label, linked to the checkbox with aria-describedby. */
  description?: React.ReactNode | undefined;
  /** The "some" state, such as a select-all box when only some rows are picked: a dash, announced as mixed. Set it from your state; a click clears it natively. */
  indeterminate?: boolean | undefined;
  /** A danger border (while unchecked) and focus ring, and aria-invalid. */
  invalid?: boolean | undefined;
  /** 'plain' or 'card': the box, label and description in a bordered card that's pressed as a whole, with a
   *  primary border and tint once checked. 'tile' is a small centered card with no box. In a CheckboxGroup, the
   *  group's variant by default. */
  variant?: 'plain' | 'card' | 'tile' | undefined;
  /** 'end' (the label after the box, default) or 'start' (the box at the end of the row or card). In a CheckboxGroup, the group's by default. */
  labelPlacement?: 'start' | 'end' | undefined;
  /** An icon before the label, in a column of its own, so the label and description share one edge: an Icon's icon,
   *  or any element, such as a logo. Decoration only: the label says it too. */
  icon?: IconSource | undefined;
  /** Focusable and read out (aria-readonly), but a click or Space doesn't change it; a checked box is still submitted. */
  readOnly?: boolean | undefined;
  /** In a CheckboxGroup: the box that checks or clears every other box. It's checked when all are, and indeterminate when some are. Leave out value. */
  selectAll?: boolean | undefined;
  /** Called with the new checked state and details (event: the change event), after onChange: the same shape as ToggleButton's onPressedChange. */
  onCheckedChange?: ((checked: boolean, details: { event: React.ChangeEvent<HTMLInputElement> }) => void) | undefined;
}

/** V is the boxes' value type: string (or number) as you use them, inferred from value, defaultValue or onValueChange. */
export interface CheckboxGroupProps<V extends string | number = string | number> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /** The checked boxes' values (controlled). Use with onValueChange. */
  value?: readonly V[] | undefined;
  /** The values checked at first (uncontrolled). Default: none. */
  defaultValue?: readonly V[] | undefined;
  /** Called with the new list of checked values (in the boxes' order) and details (event: the change event). */
  onValueChange?: ((value: V[], details: { event: React.ChangeEvent<HTMLInputElement> }) => void) | undefined;
  /** The boxes' name, so each checked one is submitted with its value; a generated one by default. */
  name?: string | undefined;
  /** 'vertical' (stacked, default) or 'horizontal' (a wrapping row). */
  orientation?: 'vertical' | 'horizontal' | undefined;
  /** The boxes' size, unless a Checkbox sets its own. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** 'plain' (a box beside its label) or 'card' (each box a bordered card, for add-ons, features and other choices
   *  with a description) or 'tile' (a small centered card with no box, for short answers such as a topic or a day),
   *  unless a Checkbox sets its own. Default: 'plain'. */
  variant?: 'plain' | 'card' | 'tile' | undefined;
  /** 'end' (each label after its box, default) or 'start' (the box at the end of the row or card, every one in
   *  a line at the edge), unless a Checkbox sets its own. */
  labelPlacement?: 'start' | 'end' | undefined;
  /** A danger border on every unchecked box, and aria-invalid on the group. Field sets it from its error. */
  invalid?: boolean | undefined;
  /** Disables every box. */
  disabled?: boolean | undefined;
  /** At least one box must be checked: aria-required on the group, and the browser won't submit the form until one is. */
  required?: boolean | undefined;
  /** Every box shows its state without letting it change: focusable and read out (aria-readonly), and a form still
   *  sends the checked ones, unlike disabled. */
  readOnly?: boolean | undefined;
  /** The Checkbox elements, at any depth. */
  children?: React.ReactNode | undefined;
}

interface GroupState {
  name: string;
  values: readonly string[];
  /** values as a set, made once a render: each box asks whether it's in, so a 1,000-box group doesn't scan 1,000 times. */
  on: ReadonlySet<string>;
  /** No box of the group is checked (a value with no box doesn't count): worked out once a render too. */
  none: boolean;
  size: unknown;
  variant: unknown;
  labelPlacement: unknown;
  invalid: boolean;
  /** While invalid, the id of the message that says why: each box points at it and is described by it, as each carries aria-invalid. */
  errorMessage: string | undefined;
  disabled: boolean;
  required: boolean;
  readOnly: boolean;
  /** Counts the form's resets: a reset puts each box's checked back to its default, so every box draws again. */
  resets: number;
  /** The boxes in the group, in the order they mounted, and which are disabled (select-all leaves those as they are). */
  boxes: Map<string, boolean>;
}
/** The group as a store each box subscribes to for its own part, so a toggle draws again only the boxes whose
 *  checked state (or select-all's count) changed, not all of them: a context value would draw every box. */
interface GroupContextValue {
  get: () => GroupState;
  subscribe: (listener: () => void) => () => void;
  register: (value: string | number, disabled: boolean) => () => void;
  /** A registered box turned disabled or back, in its place: registering it again would move it to the end. */
  setDisabled: (value: string | number, disabled: boolean) => void;
  toggle: (value: string, on: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  toggleAll: (on: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
}

/** What a box draws from the group, as one string: it changes only when that box has to draw again. */
function boxView(g: GroupState, key: string, all: boolean): string {
  const head = [g.name, g.size, g.variant, g.labelPlacement, g.invalid, g.errorMessage, g.disabled, g.required, g.readOnly, g.resets].join('|');
  if (all) {
    let enabled = 0, on = 0;
    g.boxes.forEach((dis, k) => { if (!dis) { enabled++; if (g.on.has(k)) on++; } });
    return head + '|' + enabled + '/' + on;
  }
  return head + '|' + g.on.has(key) + '|' + (g.required && g.none);
}

const VARIANTS = ['plain', 'card', 'tile'] as const;
const PLACEMENTS = ['end', 'start'] as const;
const noSubscribe = () => () => {};
const GroupContext = /* @__PURE__ */ React.createContext<GroupContextValue | null>(null);

/* CheckboxGroup: any number of choices from a set of Checkboxes. It names them (name, or a generated one), holds the
   checked values (value with onValueChange, or defaultValue), and passes size, invalid, disabled, required and readOnly down.
   A Checkbox with selectAll checks or clears the rest. Renders <div role="group">: label it with Field group (a
   fieldset and legend), aria-label or aria-labelledby. role="group" supports neither aria-invalid nor
   aria-required, so invalid goes on each box and required is each box's native required while none is checked
   (Field group says "Required" in the legend too). */
const GROUP_OWN = { name: 1, value: 1, defaultValue: 1, onValueChange: 1, orientation: 1, size: 1, variant: 1, labelPlacement: 1, invalid: 1, disabled: 1, required: 1, readOnly: 1, children: 1, className: 1, autoFocus: 1 } as const;

/** The value boxes among a group's children (inside plain elements too), with whether each is disabled. */
function childBoxes(children: React.ReactNode, disabled: boolean, out = new Map<string, boolean>()): Map<string, boolean> {
  React.Children.forEach(children, (c) => {
    if (!React.isValidElement<CheckboxProps & { children?: React.ReactNode }>(c)) return;
    if (c.type === Checkbox) { if (!c.props.selectAll && c.props.value != null && String(c.props.value) !== '') out.set(String(c.props.value), disabled || !!c.props.disabled); }
    else childBoxes(c.props.children, disabled, out);
  });
  return out;
}

type GroupApi = Pick<GroupContextValue, 'register' | 'setDisabled' | 'toggle' | 'toggleAll'>;

/** The store a group's boxes subscribe to: get gives the last published state, publish replaces it and tells them. */
function groupStore(first: GroupState, live: { readonly current: GroupApi }) {
  let state = first;
  const listeners = new Set<() => void>();
  const ctx: GroupContextValue = {
    get: () => state,
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    register: (v, dis) => live.current.register(v, dis),
    setDisabled: (v, dis) => live.current.setDisabled(v, dis),
    toggle: (v, on, e) => live.current.toggle(v, on, e),
    toggleAll: (on, e) => live.current.toggleAll(on, e),
  };
  return { ctx, publish(next: GroupState) { state = next; listeners.forEach((l) => l()); } };
}

function CheckboxGroupRender({ ref, ...props }: CheckboxGroupProps & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, GROUP_OWN);
  const autoName = domId('srp-cbg', React.useId());
  const [chosen, setOwn, controlled] = useControllable<readonly (string | number)[]>(props.value, props.defaultValue || [], 'CheckboxGroup', 'value');
  const raw = chosen || [];
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  delete rest['aria-invalid'];   // it goes on the boxes
  const errorMessage = invalid ? rest['aria-errormessage'] : undefined;
  delete rest['aria-errormessage'];   // so does the message that says why, as role="group" can't carry it either
  const orientation = props.orientation === 'horizontal' ? 'horizontal' : 'vertical';
  const root = React.useRef<HTMLDivElement | null>(null);
  const [resets, rerender] = React.useState(0);
  useFormReset(root, function () { if (!controlled) setOwn(props.defaultValue || []); rerender(function (n) { return n + 1; }); });
  // The boxes register as they mount, so select-all knows them all and the values come out in their order.
  const [boxes, setBoxes] = React.useState(() => new Map<string, boolean>());
  // The values as the boxes hold them (numbers stay numbers), looked up by their text, which is what an <input> holds.
  const [held, setHeld] = React.useState(() => new Map<string, string | number>());
  // ...and as the caller gave them.
  const typed = new Map(held);
  for (const v of raw) typed.set(String(v), v);
  const latest = useLatest(raw);
  const emit = function (next: Set<string>, e: React.ChangeEvent<HTMLInputElement>) {
    const order = [...boxes.keys()].filter((k) => next.has(k)).concat([...next].filter((k) => !boxes.has(k)));
    const out = order.map((k) => (typed.has(k) ? typed.get(k)! : k));
    if (!controlled) setOwn(out);
    if (props.onValueChange) props.onValueChange(out, { event: e });
  };
  // Until they have (on the server, and in the first render that hydrates it), the Checkboxes among the children
  // stand in, so select-all is enabled, and checked or mixed, from the first paint.
  const known = boxes.size ? boxes : childBoxes(props.children, !!props.disabled);
  const around = useControlSize(props.size);   // its own size, else a SerupaProvider's around it
  const values = raw.map(String);
  const state: GroupState = { name: props.name || autoName, values, on: new Set(values), none: !values.some((v) => known.has(v)), size: around, variant: props.variant, labelPlacement: props.labelPlacement, invalid, errorMessage, disabled: !!props.disabled, required: !!props.required, readOnly: !!props.readOnly && !props.disabled, resets, boxes: known };
  const api: GroupApi = {
    register(v: string | number, dis: boolean) {
      const k = String(v);
      setBoxes((m) => new Map(m).set(k, dis));
      setHeld((m) => (m.get(k) === v ? m : new Map(m).set(k, v)));
      return () => setBoxes((m) => { const n = new Map(m); n.delete(k); return n; });
    },
    setDisabled(v: string | number, dis: boolean) {
      const k = String(v);
      setBoxes((m) => (!m.has(k) || m.get(k) === dis ? m : new Map(m).set(k, dis)));
    },
    toggle(v: string, on: boolean, e: React.ChangeEvent<HTMLInputElement>) { const next = new Set(latest.current.map(String)); if (on) next.add(v); else next.delete(v); emit(next, e); },
    toggleAll(on: boolean, e: React.ChangeEvent<HTMLInputElement>) {
      const next = new Set(latest.current.map(String));
      boxes.forEach((dis, k) => { if (!dis) { if (on) next.add(k); else next.delete(k); } });
      emit(next, e);
    },
  };
  const live = useLatest(api);
  // One store for the group's life: the boxes read the state it holds and draw again only when their part of it
  // changes. The first render's state is there from the start; each later one is published once committed.
  const [st] = React.useState(() => groupStore(state, live));
  // every render: the state is new each render, and the boxes compare their own part of it.
  useIsoLayoutEffect(function () { st.publish(state); });
  useAutoFocus(props.autoFocus, () => root.current);   // through the delegation below; the <div> ignored it
  // ref.current.focus() (a form library focusing the first invalid field) lands on the first box that can be
  // checked; the <div> took no focus (L8E91).
  const groupRef = useMergedRef(ref, function (n: HTMLDivElement | null) {
    root.current = n; delegateFocus(n, () => n && n.querySelector<HTMLElement>('input:enabled'));
  });
  return (
    <div {...rest} ref={groupRef} role="group" aria-disabled={props.disabled || undefined}
      className={cn('srp-checkbox-group', 'srp-checkbox-group--' + orientation, (props.variant === 'card' || props.variant === 'tile') && 'srp-checkbox-group--card', props.variant === 'tile' && 'srp-checkbox-group--tile', props.variant !== 'tile' && props.labelPlacement === 'start' && 'srp-checkbox-group--label-start', invalid && 'srp-checkbox-group--invalid', props.className)} data-component="checkbox-group" data-orientation={orientation}>
      <GroupContext.Provider value={st.ctx}>{props.children}</GroupContext.Provider>
    </div>
  );
}

/** Any number of choices from a set of Checkboxes: a <div role="group"> that names them, holds the checked values and passes size, invalid, disabled and required down. A Checkbox with selectAll checks or clears the rest. */
export const CheckboxGroup = /* @__PURE__ */ named('CheckboxGroup', CheckboxGroupRender) as (<V extends string | number = string | number>(props: CheckboxGroupProps<V> & React.RefAttributes<HTMLDivElement>) => React.ReactElement | null) & { displayName?: string };

/* Checkbox: a native checkbox and its label. size "sm", "md" (default) or "lg"; children (the label);
   description (a second, muted line, linked with aria-describedby); indeterminate (the "some" state of a
   select-all box, drawn as a dash and announced as mixed); invalid. Renders <label class="srp-checkbox"> around the
   box and the text, so a click anywhere on it toggles: className and style go to the label, every other prop
   (checked, defaultChecked, onChange, name, value, disabled, required, aria-*…) and ref to the <input>. */
const OWN = { size: 1, icon: 1, variant: 1, labelPlacement: 1, invalid: 1, indeterminate: 1, selectAll: 1, onCheckedChange: 1, description: 1, children: 1, className: 1, style: 1, type: 1 } as const;

function CheckboxRender({ ref, ...props }: CheckboxProps & React.RefAttributes<HTMLInputElement>) {
  const nameRef = useNameCheck('Checkbox', NAME_HOW.label);   // warns when it has no accessible name
  if (process.env.NODE_ENV !== 'production' && (props as { label?: unknown }).label != null) warnOnce('label-prop', "Checkbox: label isn't one of its props, so it lands on the <input> as an attribute and names nothing. Put the text in children.", 'label-prop:Checkbox');
  const store = React.useContext(GroupContext);
  const key = props.value == null ? '' : String(props.value);
  const all = !!(store && props.selectAll);
  // Subscribed to its own part of the group: another box's toggle doesn't draw this one again.
  React.useSyncExternalStore(store ? store.subscribe : noSubscribe, () => (store ? boxView(store.get(), key, all) : ''), () => (store ? boxView(store.get(), key, all) : ''));
  const group = store ? Object.assign({}, store.get(), { register: store.register, setDisabled: store.setDisabled, toggle: store.toggle, toggleAll: store.toggleAll }) : null;
  // In a group, the group's Field labels and describes the group, not each box.
  const fromField = useFieldControl(props);
  if (!group) props = fromField;
  const rest = omit(props, OWN);
  const outer = useControlSize<'sm' | 'md' | 'lg'>(undefined);   // a SerupaProvider's size, for one outside a group
  const size = oneOf(SIZES, props.size, oneOf(SIZES, group ? group.size : outer, 'md'));
  const variant = oneOf(VARIANTS, props.variant, oneOf(VARIANTS, group && group.variant, 'plain')), card = variant !== 'plain';
  const labelFirst = variant !== 'tile' && oneOf(PLACEMENTS, props.labelPlacement, oneOf(PLACEMENTS, group && group.labelPlacement, 'end')) === 'start';
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  // A group's invalid goes on each box: role="group" can't carry aria-invalid (TF1a).
  if (invalid || (group && group.invalid)) rest['aria-invalid'] = true;
  // ...with the message that says why, in its description too: the message isn't live, and not every screen reader reads aria-errormessage yet.
  if (group && group.invalid && group.errorMessage && rest['aria-errormessage'] == null) {
    rest['aria-errormessage'] = group.errorMessage;
    rest['aria-describedby'] = cn(rest['aria-describedby'], group.errorMessage);
  }
  let mixed = !!props.indeterminate;
  let need = false;
  const counted = !!group && !all && key !== '';
  const labels = useSettings(words).labels;
  const boxDisabled = !!(rest.disabled || (group && group.disabled));
  // Registered once per value, so the box keeps its place in the group's order (the values come out in it); turning
  // disabled on or off only marks it, where registering again moved it to the end.
  const disabledNow = useLatest(boxDisabled);
  useIsoLayoutEffect(function () { return counted && group ? group.register(props.value as string | number, disabledNow.current) : undefined; }, [counted, key]);
  useIsoLayoutEffect(function () { if (counted && group) group.setDisabled(props.value as string | number, boxDisabled); }, [counted, key, boxDisabled]);
  if (group) {
    const ownChange = rest.onChange;
    delete rest.defaultChecked;
    if (group.disabled) rest.disabled = true;
    if (group.readOnly) rest.readOnly = true;
    if (all) {
      // Checked when every enabled box is, indeterminate when some are; a click checks them all, or clears them when all are.
      const enabled = [...group.boxes].filter(([, dis]) => !dis).map(([k]) => k), on = enabled.filter((k) => group.on.has(k)).length;
      rest.checked = enabled.length > 0 && on === enabled.length;
      mixed = on > 0 && on < enabled.length;
      if (!enabled.length) rest.disabled = true;
      delete rest.name;
      rest.onChange = function (e: React.ChangeEvent<HTMLInputElement>) { if (ownChange) ownChange(e); group.toggleAll(on < enabled.length, e); };
    } else {
      rest.name = group.name;
      rest.checked = group.on.has(key);
      rest.onChange = function (e: React.ChangeEvent<HTMLInputElement>) { if (ownChange) ownChange(e); group.toggle(key, e.currentTarget.checked, e); };
      // Required means at least one: every box is required while none is checked, so the browser asks for one.
      if (group.required && group.none) rest.required = true;
      // The browser's message is for one box ("check this box if you want to proceed"), which reads as if every
      // box were mandatory, so each says the group's instead (EW1).
      need = !!rest.required;
    }
  }
  const checkedChange = props.onCheckedChange;
  if (checkedChange) {
    const before = rest.onChange;
    rest.onChange = function (e: React.ChangeEvent<HTMLInputElement>) { if (before) before(e); checkedChange(e.currentTarget.checked, { event: e }); };
  }
  // Read-only: the native readonly does nothing on a checkbox, so a click (Space clicks too) is canceled, which
  // puts the box back, and aria-readonly says why. Your onClick still runs first; onChange doesn't, since nothing changes.
  // React still makes a change event from the click, so it stops here: a form's onChange around it hears nothing either.
  const readOnly = !!rest.readOnly && !rest.disabled;
  if (readOnly) {
    rest['aria-readonly'] = true;
    rest.onChange = (e) => { e.stopPropagation(); };
    const onClick = rest.onClick;
    rest.onClick = (e) => { if (onClick) onClick(e); e.preventDefault(); };
  }
  const own = React.useRef<HTMLInputElement | null>(null);
  const setRefs = useMergedRef(ref, function (node: HTMLInputElement | null) {
    own.current = node;
    nameRef(node);
  });
  // The server markup can't carry the DOM property, so the box also renders data-indeterminate, which draws the
  // dash until this runs (GI3); from then on the property alone draws it.
  useIsoLayoutEffect(function () { const i = own.current; if (i) { i.indeterminate = mixed; i.removeAttribute('data-indeterminate'); } });   // every render: a click clears it natively
  // A click clears the dash natively, and when the parent keeps its state no render follows to put it back: so the
  // dash is put back once the click's change is done (a render that follows sets it again from the new state).
  const mixedNow = useLatest(mixed);
  React.useEffect(function () {
    const i = own.current;
    if (!i) return;
    const put = () => { queueMicrotask(function () { i.indeterminate = mixedNow.current; }); };
    i.addEventListener('change', put);
    return () => { i.removeEventListener('change', put); };
  }, [mixedNow]);
  const said = React.useRef(false);   // only clears a message it set
  // every render: whether the group needs a box checked changes with any box's state, not with this box's props.
  useIsoLayoutEffect(function () {
    if (!own.current || (!need && !said.current)) return;
    own.current.setCustomValidity(need ? labels.selectAtLeastOne : '');
    said.current = need;
  });
  // The ring for keyboard focus where the browser's :focus-visible leaves one out (internal/keyFocus.ts).
  markKeyFocus(rest);
  useIsoLayoutEffect(listenForInput, []);
  const base = domId('srp-cb', React.useId()), labelId = base + '-label', descId = base + '-desc';
  const hasLabel = props.children != null && props.children !== false && props.children !== '';
  const hasDesc = props.description != null && props.description !== false && props.description !== '';
  if (hasDesc) rest['aria-describedby'] = cn(rest['aria-describedby'], descId);
  // the description sits inside the <label> (so it's clickable too); naming by the label text alone keeps it out of the name
  if (hasDesc && hasLabel && rest['aria-label'] == null && rest['aria-labelledby'] == null) rest['aria-labelledby'] = labelId;
  return (
    <label className={cn('srp-checkbox', 'srp-checkbox--size-' + size, card && 'srp-checkbox--card', variant === 'tile' && 'srp-checkbox--tile', labelFirst && 'srp-checkbox--label-start', (invalid || (group && group.invalid)) && 'srp-checkbox--invalid', rest.disabled && 'srp-checkbox--disabled', readOnly && 'srp-checkbox--readonly', !hasLabel && !hasDesc && 'srp-checkbox--bare', props.className)} data-invalid={(invalid || (group && group.invalid)) ? '' : undefined} data-readonly={readOnly ? '' : undefined} style={props.style} data-component="checkbox" data-size={size}>
      <span className="srp-checkbox__control" key="control">
        <input {...rest} ref={setRefs} type="checkbox" className="srp-checkbox__input" data-indeterminate={mixed ? '' : undefined} key="input" />
        <span className="srp-checkbox__icon" aria-hidden key="icon"><Icon icon={mixed ? icons.Remove : icons.Check} /></span>
      </span>
      {props.icon != null && (hasLabel || hasDesc) ? <span className="srp-checkbox__lead" aria-hidden key="lead">{asIcon(props.icon)}</span> : null}
      {hasLabel || hasDesc ? <span className="srp-checkbox__text" key="text">
        {hasLabel ? <span className="srp-checkbox__label" id={labelId} key="label">{props.children}</span> : null}
        {hasDesc ? <span className="srp-checkbox__description" id={descId} key="desc">{props.description}</span> : null}
      </span> : null}
    </label>
  );
}

/** A native checkbox with its label (ref, checked, onChange and every input attribute go to the <input>); className and style go to the <label> around it. */
export const Checkbox = /* @__PURE__ */ named('Checkbox', CheckboxRender);
