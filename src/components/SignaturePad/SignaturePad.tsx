'use client';
import * as React from 'react';
import { cn, domId, isInvalid, omit, useMergedRef } from '../../internal/cn';
import { ariaName } from '../../internal/ariaOn';
import { named } from '../../internal/component';
import { useSettings } from '../../internal/provider';
import { useFormReset } from '../../internal/useFormReset';
import { useFieldsetDisabled } from '../../internal/useFieldsetDisabled';
import { FieldContext, useFieldControl } from '../../internal/field';
import { useRequired } from '../../internal/required';
import { useFieldLabel } from '../../internal/fieldLabel';
import { delegateFocus, useAutoFocus, useFocusHandover } from '../../internal/focus';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { en as words } from './labels';

/** How the signature was given: drawn with a pointer, or typed as a name. */
export type SignatureMethod = 'draw' | 'type';

/** A signature: how it was given, its picture as SVG markup, and the typed name (empty for a drawn one). */
export interface SignatureValue {
  method: SignatureMethod;
  /** The signature as a standalone SVG document, sized to the pad: the strokes, or the typed name as text. */
  svg: string;
  /** The typed name, trimmed: the signature itself with method "type", "" with "draw". */
  name: string;
}

/** What changed the signature. */
export interface SignatureChangeDetails {
  reason: 'draw' | 'undo' | 'clear' | 'type' | 'method' | 'reset';
}

export interface SignaturePadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The signature (controlled), or null for none: one onValueChange gave, or one saved before. A drawn one is read
   *  back from its SVG's paths, so give the SVG SignaturePad made. Use with onValueChange. */
  value?: SignatureValue | null | undefined;
  /** The signature at first (uncontrolled), such as one saved before; form.reset() goes back to it. */
  defaultValue?: SignatureValue | null | undefined;
  /** Called with the signature after each stroke, undo, clear, typed change or switch of method; null when it's empty. */
  onValueChange?: ((value: SignatureValue | null, details: SignatureChangeDetails) => void) | undefined;
  /** How it starts: drawing ("draw", the default) or typing a name ("type"). People can switch either way. */
  defaultMethod?: SignatureMethod | undefined;
  /** Sends the signature's SVG markup with a form, in a hidden input ("" while it's empty). */
  name?: string | undefined;
  /** The id of a form elsewhere on the page that the hidden input belongs to. */
  form?: string | undefined;
  /** Turns drawing, typing and every button off. */
  disabled?: boolean | undefined;
  /** Shows the signature without letting it change, such as one already given: nothing draws, the method switch and a typed name are read-only (still focusable and read out), Undo, Clear and the how-to text are left out, and a form still sends it, unlike disabled. */
  readOnly?: boolean | undefined;
  /** Marks the signature invalid: a danger outline, and aria-invalid on the method switch and the typed name (a group can't carry it). Field sets it from its error. */
  invalid?: boolean | undefined;
  /** A signature must be given: a form isn't sent without one (the pad is marked invalid and its first control takes
   *  focus), and the typed name is aria-required. A required Field's aria-required reaches the typed name too. */
  required?: boolean | undefined;
}

type Point = readonly [number, number];
type Stroke = Point[];

const OWN = { value: 1, defaultValue: 1, onValueChange: 1, defaultMethod: 1, name: 1, form: 1, required: 1, disabled: 1, readOnly: 1, invalid: 1, 'aria-invalid': 1, 'aria-required': 1, 'aria-errormessage': 1, autoFocus: 1, className: 1 } as const;
const r1 = (n: number) => Math.round(n * 10) / 10;
const pathOf = (s: Stroke) => {
  if (!s.length || !s[0]) return '';
  if (s.length === 1) return `M${s[0][0]} ${s[0][1]}h0`;
  if (s.length === 2 && s[1]) return `M${s[0][0]} ${s[0][1]}L${s[1][0]} ${s[1][1]}`;
  let d = `M${s[0][0]} ${s[0][1]}`;
  for (let i = 1; i < s.length - 1; i++) {
    const a = s[i]!, b = s[i + 1]!;
    d += `Q${a[0]} ${a[1]} ${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}`;
  }
  const end = s[s.length - 1]!;
  return `${d}L${end[0]} ${end[1]}`;
};
// The strokes back from an SVG this pad made: each <path d="M x y…"> is one stroke ("h0" ends a dot; L or Q between points).
const strokesOf = (svg: string): Stroke[] => [...svg.matchAll(/<path d="M([^"]+)"/g)].map(([, d = '']) =>
  d.replace(/h0$/, '').split(/[LQ]/).map((p) => { const [x = NaN, y = NaN] = p.trim().split(/[\s,]+/).map(Number); return [x, y] as const; }).filter((p) => isFinite(p[0]) && isFinite(p[1])),
).filter((s) => s.length);
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SVG = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
// The typed name as a signature, as the pad shows it: slanted serif, 30px, on the line; a name too long for the
// width is set smaller so all of it shows (measured on a canvas; 30px where there's none, on the server).
const TYPED_FONT = "italic 30px Georgia, 'Times New Roman', serif";
const typedSize = (name: string, w: number) => {
  try {
    const c = document.createElement('canvas').getContext('2d');
    if (!c || w <= 32) return 30;
    c.font = TYPED_FONT;
    const len = c.measureText(name).width;
    return len > w - 32 ? r1((30 * (w - 32)) / len) : 30;
  } catch { return 30; }
};
const typedSvg = (name: string, w: number, h: number) => SVG(w, h, `<text x="16" y="${r1(h * 0.68)}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${typedSize(name, w)}" fill="#000">${xml(name)}</text>`);
const drawnSvg = (strokes: Stroke[], w: number, h: number) => SVG(w, h, `<g fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${strokes.map((s) => `<path d="${pathOf(s)}"/>`).join('')}</g>`);

/** A signature's SVG markup as a PNG image, drawn in the browser at `scale` times its size (default 2), for an app
 *  that stores or prints pictures. Resolves to null where there's no canvas (on the server).
 *  @beta New with SignaturePad. */
export function signatureToPng(svg: string, scale = 2): Promise<Blob | null> {
  if (typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const g = c.getContext('2d');
      if (!g) { resolve(null); return; }
      g.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => resolve(b), 'image/png');
    };
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

function SignaturePadRender({ ref, ...given }: SignaturePadProps & React.RefAttributes<HTMLDivElement>) {
  const props = useFieldControl(given);
  const nameRef = useNameCheck('SignaturePad', NAME_HOW.group);
  const fieldLabel = useFieldLabel(props.id);
  const rest = omit(props, OWN);
  const sds = useSettings(words), L = sds.labels;
  const base = domId('srp-sig', React.useId());
  const root = React.useRef<HTMLDivElement | null>(null);
  const area = React.useRef<SVGSVGElement | null>(null);
  const inDisabledFieldset = useFieldsetDisabled(root);
  const disabled = !!props.disabled || inDisabledFieldset, readOnly = !!props.readOnly && !disabled;
  const own = isInvalid(props.invalid, props['aria-invalid']);
  const required = !!props.required;
  const first: SignatureMethod = props.defaultMethod === 'type' ? 'type' : 'draw';
  const controlled = props.value !== undefined;
  const start = controlled ? props.value : props.defaultValue;
  const [method, setMethod] = React.useState<SignatureMethod>(start ? (start.method === 'type' ? 'type' : 'draw') : first);
  const [strokes, setStrokes] = React.useState<Stroke[]>(() => (start && start.method !== 'type' ? strokesOf(start.svg) : []));
  const [typed, setTyped] = React.useState(start && start.method === 'type' ? start.name : '');
  // The stroke being drawn: the handlers add to it in place, and redraws batch to one frame via rAF.
  const liveRef = React.useRef<Stroke | null>(null);
  const rafRef = React.useRef(0);
  const [drawing, setDrawing] = React.useState<Stroke | null>(null);
  const cancelDraw = () => { if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = 0; } };
  React.useEffect(() => cancelDraw, []);
  // Shows a given value: its method, and its strokes or name; null empties what's shown and keeps the method.
  const show = (v: SignatureValue | null | undefined, empty: SignatureMethod) => {
    cancelDraw(); liveRef.current = null; setDrawing(null);
    if (!v) { setStrokes([]); setTyped(''); setMethod(empty); return; }
    const m: SignatureMethod = v.method === 'type' ? 'type' : 'draw';
    setMethod(m);
    if (m === 'type') setTyped(v.name); else setStrokes(strokesOf(v.svg));
  };
  const [size, setSize] = React.useState<[number, number]>([0, 0]);
  const handover = useFocusHandover();

  const methodStop = () => root.current && root.current.querySelector<HTMLElement>('.srp-signature-pad__method [role=radio][tabindex="0"]');
  useAutoFocus(props.autoFocus, methodStop);

  // A typed name too long for the box is set smaller, so all of it shows (16px in from each side, as it starts).
  const typedRef = React.useRef<SVGTextElement | null>(null);
  const [fit, setFit] = React.useState(1);
  React.useLayoutEffect(() => {
    const t = typedRef.current, a = area.current;
    if (!t || !a) return;
    const room = a.getBoundingClientRect().width - 32, natural = t.getComputedTextLength() / fit;
    const next = natural > room && room > 0 ? Math.floor((room / natural) * 1000) / 1000 : 1;
    if (Math.abs(next - fit) > 0.001) setFit(next);
  }, [typed, size, fit]);
  const measure = () => { const b = area.current && area.current.getBoundingClientRect(); return b ? [Math.round(b.width), Math.round(b.height)] as [number, number] : size; };
  // The box's size, again whenever the method shows the other box.
  React.useLayoutEffect(() => { const b = area.current && area.current.getBoundingClientRect(); if (b) setSize([Math.round(b.width), Math.round(b.height)]); }, [method]);

  const valueOf = (m: SignatureMethod, s: Stroke[], t: string, wh: [number, number]): SignatureValue | null => {
    const w = wh[0] || 600, h = wh[1] || 160, name = t.trim();
    if (m === 'type') return name ? { method: m, svg: typedSvg(name, w, h), name } : null;
    return s.length ? { method: m, svg: drawnSvg(s, w, h), name: '' } : null;
  };
  const value = valueOf(method, strokes, typed, size);
  const tell = (m: SignatureMethod, s: Stroke[], t: string, reason: SignatureChangeDetails['reason']) => {
    if (props.onValueChange) props.onValueChange(valueOf(m, s, t, measure()), { reason });
  };

  // Controlled: what's shown follows value, so a change the app doesn't take back goes away again.
  const want = controlled ? props.value ?? null : undefined;
  // A value with nothing in it (an empty drawing, a blank name) shows as no value does: '-', as haveKey says it.
  const wantStrokes = want && want.method !== 'type' ? strokesOf(want.svg) : [];
  const wantKey = want === undefined ? '' : !want || (want.method === 'type' ? !want.name.trim() : !wantStrokes.length) ? '-' : want.method === 'type' ? 't:' + want.name.trim() : 'd:' + JSON.stringify(wantStrokes);
  const haveKey = !value ? '-' : value.method === 'type' ? 't:' + value.name : 'd:' + JSON.stringify(strokes);
  // every render: a value the app didn't take back has to undo, before paint, what the render that showed it drew or typed.
  React.useLayoutEffect(() => {
    if (want !== undefined && !liveRef.current && wantKey !== haveKey) show(want, method);
  });

  const { missing, onInvalid, reset: unmark } = useRequired(!!value, () => methodStop()?.focus());
  useFormReset(root, () => {
    unmark();
    if (controlled) return;   // the app's value stays; a controlled field's reset is the app's, as with a native one
    setStrokes([]); setTyped(''); show(props.defaultValue, first);
    if (props.onValueChange) props.onValueChange(props.defaultValue ? valueOf(props.defaultValue.method === 'type' ? 'type' : 'draw', props.defaultValue.method === 'type' ? [] : strokesOf(props.defaultValue.svg), props.defaultValue.name, measure()) : null, { reason: 'reset' });
  }, props.form);

  const pt = (e: { clientX: number; clientY: number }, b: DOMRect): Point => [
    r1(Math.min(b.width, Math.max(0, e.clientX - b.left))),
    r1(Math.min(b.height, Math.max(0, e.clientY - b.top))),
  ];
  // The pointer drawing the stroke: a second finger neither starts another nor adds to this one.
  const pointerRef = React.useRef<number | null>(null);
  // A stroke dropped, not signed: one the browser took away, or one still drawing as the pad turns disabled or read-only.
  const drop = () => { pointerRef.current = null; cancelDraw(); liveRef.current = null; setDrawing(null); };
  if ((disabled || readOnly) && drawing) setDrawing(null);
  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled || readOnly || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (liveRef.current && pointerRef.current !== e.pointerId) return;
    pointerRef.current = e.pointerId;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer has no capture */ }
    cancelDraw();
    liveRef.current = [pt(e, e.currentTarget.getBoundingClientRect())];
    setDrawing(liveRef.current.slice());
  };
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const s = liveRef.current;
    if (!s || e.pointerId !== pointerRef.current) return;
    if (disabled || readOnly) { drop(); return; }
    const b = e.currentTarget.getBoundingClientRect();
    const raw = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : [];
    const list = raw.length ? raw : [e];
    let added = false;
    for (const ev of list) {
      const p = pt(ev, b), q = s[s.length - 1];
      if (q && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1) continue;
      s.push(p);
      added = true;
    }
    if (added && !rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (liveRef.current) setDrawing(liveRef.current.slice());
      });
    }
  };
  const onUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const s = liveRef.current;
    if (!s || e.pointerId !== pointerRef.current) return;
    if (disabled || readOnly) { drop(); return; }
    pointerRef.current = null;
    cancelDraw();
    liveRef.current = null; setDrawing(null);
    const next = [...strokes, s];
    setSize(measure());
    setStrokes(next);
    tell('draw', next, typed, 'draw');
  };
  // A stroke the browser took away (a scroll, a palm, the system) is dropped.
  const onCancel = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!liveRef.current || e.pointerId !== pointerRef.current) return;
    drop();
  };
  const undo = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = strokes.slice(0, -1);
    if (!next.length) handover(e.currentTarget, methodStop);
    setStrokes(next);
    tell('draw', next, typed, 'undo');
  };
  const clear = (e: React.MouseEvent<HTMLButtonElement>) => {
    handover(e.currentTarget, methodStop);
    setStrokes([]);
    tell('draw', [], typed, 'clear');
  };
  const pick = (m: string) => {
    const next: SignatureMethod = m === 'type' ? 'type' : 'draw';
    setMethod(next);
    tell(next, strokes, typed, 'method');
  };

  const shown = drawing ? [...strokes, drawing] : strokes;
  const empty = method === 'draw' ? !shown.length : !typed.trim();
  const invalid = own || missing;
  // The message that says why (a Field's error): the controls that carry aria-invalid point at it and are described
  // by it, as the group can't carry it and the message isn't live.
  const errorMessage = own ? props['aria-errormessage'] : undefined;
  const labelledBy = ariaName(props['aria-labelledby']) || (ariaName(props['aria-label']) ? undefined : fieldLabel);
  const describedBy = cn(!readOnly && base + '-how', props['aria-describedby']) || undefined;
  const mergedRef = useMergedRef(ref, (n) => { root.current = n; delegateFocus(n, methodStop); nameRef(n); });
  return (
    <div {...rest} ref={mergedRef} role="group"
      aria-labelledby={labelledBy} aria-describedby={describedBy}
      className={cn('srp-signature-pad', disabled && 'srp-signature-pad--disabled', readOnly && 'srp-signature-pad--readonly', invalid && 'srp-signature-pad--invalid', props.className)} data-disabled={disabled ? '' : undefined} data-readonly={readOnly ? '' : undefined} data-invalid={invalid ? '' : undefined} data-component="signature-pad">
      <FieldContext.Provider value={null}>
        <SegmentedControl className="srp-signature-pad__method" size="sm" aria-label={L.signatureMethod} disabled={disabled} readOnly={readOnly} invalid={invalid || undefined} aria-errormessage={errorMessage} aria-describedby={errorMessage} value={method} onValueChange={pick}
          options={[{ value: 'draw', label: L.signatureDraw }, { value: 'type', label: L.signatureType }]} />
        {readOnly ? null : <p className="srp-signature-pad__how" id={base + '-how'}>{method === 'draw' ? L.signatureDrawHint : L.signatureTypeHint}</p>}
        {method === 'draw' ? (
          <>
            <div className="srp-signature-pad__box">
              <svg ref={area} className="srp-signature-pad__area" role="img" aria-label={empty ? L.signatureEmpty : L.signatureDrawn}
                onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel} onLostPointerCapture={onUp}>
                <g className="srp-signature-pad__strokes">{shown.map((s, i) => <path key={i} d={pathOf(s)} />)}</g>
              </svg>
              <span className="srp-signature-pad__line" aria-hidden />
            </div>
            {readOnly ? null : <div className="srp-signature-pad__actions">
              <Button variant="ghost" size="sm" disabled={disabled || !strokes.length} onClick={undo}>{L.signatureUndo}</Button>
              <Button variant="ghost" size="sm" disabled={disabled || !strokes.length} onClick={clear}>{L.signatureClear}</Button>
            </div>}
          </>
        ) : (
          <>
            <label className="srp-signature-pad__label" htmlFor={base + '-name'}>{L.signatureName}</label>
            <Input id={base + '-name'} className="srp-signature-pad__input" autoComplete="name" spellCheck={false} disabled={disabled} readOnly={readOnly} invalid={invalid || undefined} aria-errormessage={errorMessage} aria-describedby={errorMessage}
              aria-required={props['aria-required'] ?? (required || undefined)}
              value={typed} onChange={(e) => {
                // A space before or after the name changes no signature (it is signed trimmed): nothing to say.
                const was = typed;
                setTyped(e.target.value);
                if (e.target.value.trim() !== was.trim()) tell('type', strokes, e.target.value, 'type');
              }} />
            <div className="srp-signature-pad__box" aria-hidden>
              <svg ref={area} className="srp-signature-pad__area srp-signature-pad__area--typed" role="presentation">
                {typed.trim() ? <text ref={typedRef} className="srp-signature-pad__typed" x="16" y="68%" style={fit < 1 ? { fontSize: `calc(var(--text-3xl) * ${fit})` } : undefined}>{typed.trim()}</text> : null}
              </svg>
              <span className="srp-signature-pad__line" />
            </div>
          </>
        )}
      </FieldContext.Provider>
      {props.name ? <input type="hidden" name={props.name} form={props.form} value={value ? value.svg : ''} disabled={disabled} /> : null}
      {/* required: a hidden-from-view field the form checks (remade when it fills or empties, so no change handler); the pad is marked and takes focus instead of a bubble. */}
      {required ? <input key={value ? 'filled' : 'empty'} className="srp-signature-pad__validity" tabIndex={-1} aria-hidden required defaultValue={value ? 'filled' : ''}
        disabled={disabled || readOnly} form={props.form} onInvalid={onInvalid} /> : null}
    </div>
  );
}

/* SignaturePad: a signature, drawn or typed. The two methods are a SegmentedControl (Draw, Type) at the top. Draw is
   a box people draw in with a mouse, pen or finger (pointer events; the page doesn't scroll under a finger there),
   with a line to sign on, and Undo (the last stroke) and Clear under it. Type is a text field for the full name,
   shown in a handwriting face: the alternative that keyboard, switch and speech users need (WCAG 2.5.7 dragging
   movements, 2.1.1 keyboard), and that anyone may prefer. The drawing box isn't focusable: nothing in it works by
   keyboard, so the group's description points to Type. In a Field, the label names the group. The value is
   { method, svg, name }; signatureToPng turns the SVG into a PNG. */
/** A signature drawn with a pointer or typed as a name: the value is its SVG and the typed name.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const SignaturePad = /* @__PURE__ */ named('SignaturePad', SignaturePadRender);
