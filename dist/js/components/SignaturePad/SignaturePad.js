"use client";

// src/components/SignaturePad/SignaturePad.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, domId, isInvalid, omit, useMergedRef } from "../../internal/cn.js";
import { ariaName } from "../../internal/ariaOn.js";
import { named } from "../../internal/component.js";
import { useSettings } from "../../internal/provider.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { useFieldsetDisabled } from "../../internal/useFieldsetDisabled.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { useRequired } from "../../internal/required.js";
import { useFieldLabel } from "../../internal/fieldLabel.js";
import { delegateFocus, useAutoFocus, useFocusHandover } from "../../internal/focus.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { Button } from "../Button/Button.js";
import { Input } from "../Input/Input.js";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl.js";
import { en as words } from "./labels.js";
var OWN = {
  value: 1,
  defaultValue: 1,
  onValueChange: 1,
  defaultMethod: 1,
  name: 1,
  form: 1,
  required: 1,
  disabled: 1,
  readOnly: 1,
  invalid: 1,
  "aria-invalid": 1,
  "aria-required": 1,
  "aria-errormessage": 1,
  autoFocus: 1,
  className: 1
};
var r1 = (n) => Math.round(n * 10) / 10;
var pathOf = (s) => {
  if (!s.length || !s[0]) return "";
  if (s.length === 1) return `M${s[0][0]} ${s[0][1]}h0`;
  if (s.length === 2 && s[1]) return `M${s[0][0]} ${s[0][1]}L${s[1][0]} ${s[1][1]}`;
  let d = `M${s[0][0]} ${s[0][1]}`;
  for (let i = 1; i < s.length - 1; i++) {
    const a = s[i], b = s[i + 1];
    d += `Q${a[0]} ${a[1]} ${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}`;
  }
  const end = s[s.length - 1];
  return `${d}L${end[0]} ${end[1]}`;
};
var strokesOf = (svg) => [...svg.matchAll(/<path d="M([^"]+)"/g)].map(([, d = ""]) => d.replace(/h0$/, "").split(/[LQ]/).map((p) => {
  const [x = NaN, y = NaN] = p.trim().split(/[\s,]+/).map(Number);
  return [x, y];
}).filter((p) => isFinite(p[0]) && isFinite(p[1]))).filter((s) => s.length);
var xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var SVG = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
var TYPED_FONT = "italic 30px Georgia, 'Times New Roman', serif";
var typedSize = (name, w) => {
  try {
    const c = document.createElement("canvas").getContext("2d");
    if (!c || w <= 32) return 30;
    c.font = TYPED_FONT;
    const len = c.measureText(name).width;
    return len > w - 32 ? r1(30 * (w - 32) / len) : 30;
  } catch {
    return 30;
  }
};
var typedSvg = (name, w, h) => SVG(w, h, `<text x="16" y="${r1(h * 0.68)}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${typedSize(name, w)}" fill="#000">${xml(name)}</text>`);
var drawnSvg = (strokes, w, h) => SVG(w, h, `<g fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${strokes.map((s) => `<path d="${pathOf(s)}"/>`).join("")}</g>`);
function signatureToPng(svg, scale = 2) {
  if (typeof document === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const g = c.getContext("2d");
      if (!g) {
        resolve(null);
        return;
      }
      g.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => resolve(b), "image/png");
    };
    img.onerror = () => resolve(null);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}
function SignaturePadRender(t0) {
  const $ = _c(173);
  let given;
  let ref;
  if ($[0] !== t0) {
    ({
      ref,
      ...given
    } = t0);
    $[0] = t0;
    $[1] = given;
    $[2] = ref;
  } else {
    given = $[1];
    ref = $[2];
  }
  const props = useFieldControl(given);
  const nameRef = useNameCheck("SignaturePad", NAME_HOW.group);
  const fieldLabel = useFieldLabel(props.id);
  let t1;
  if ($[3] !== props) {
    t1 = omit(props, OWN);
    $[3] = props;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  const rest = t1;
  const sds = useSettings(words);
  const L = sds.labels;
  const base = domId("srp-sig", React.useId());
  const root = React.useRef(null);
  const area = React.useRef(null);
  const inDisabledFieldset = useFieldsetDisabled(root);
  const disabled = !!props.disabled || inDisabledFieldset;
  const readOnly = !!props.readOnly && !disabled;
  const t2 = props["aria-invalid"];
  let t3;
  if ($[5] !== props.invalid || $[6] !== t2) {
    t3 = isInvalid(props.invalid, t2);
    $[5] = props.invalid;
    $[6] = t2;
    $[7] = t3;
  } else {
    t3 = $[7];
  }
  const own = t3;
  const required = !!props.required;
  const first = props.defaultMethod === "type" ? "type" : "draw";
  const controlled = props.value !== void 0;
  const start = controlled ? props.value : props.defaultValue;
  const [method, setMethod] = React.useState(start ? start.method === "type" ? "type" : "draw" : first);
  let t4;
  if ($[8] !== start) {
    t4 = () => start && start.method !== "type" ? strokesOf(start.svg) : [];
    $[8] = start;
    $[9] = t4;
  } else {
    t4 = $[9];
  }
  const [strokes, setStrokes] = React.useState(t4);
  const [typed, setTyped] = React.useState(start && start.method === "type" ? start.name : "");
  const liveRef = React.useRef(null);
  const rafRef = React.useRef(0);
  const [drawing, setDrawing] = React.useState(null);
  let t5;
  if ($[10] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t5 = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
    $[10] = t5;
  } else {
    t5 = $[10];
  }
  const cancelDraw = t5;
  let t6;
  let t7;
  if ($[11] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = () => cancelDraw;
    t7 = [];
    $[11] = t6;
    $[12] = t7;
  } else {
    t6 = $[11];
    t7 = $[12];
  }
  React.useEffect(t6, t7);
  let t8;
  if ($[13] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t8 = (v, empty) => {
      cancelDraw();
      liveRef.current = null;
      setDrawing(null);
      if (!v) {
        setStrokes([]);
        setTyped("");
        setMethod(empty);
        return;
      }
      const m = v.method === "type" ? "type" : "draw";
      setMethod(m);
      if (m === "type") {
        setTyped(v.name);
      } else {
        setStrokes(strokesOf(v.svg));
      }
    };
    $[13] = t8;
  } else {
    t8 = $[13];
  }
  const show = t8;
  let t9;
  if ($[14] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = [0, 0];
    $[14] = t9;
  } else {
    t9 = $[14];
  }
  const [size, setSize] = React.useState(t9);
  const handover = useFocusHandover();
  let t10;
  if ($[15] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t10 = () => root.current && root.current.querySelector('.srp-signature-pad__method [role=radio][tabindex="0"]');
    $[15] = t10;
  } else {
    t10 = $[15];
  }
  const methodStop = t10;
  useAutoFocus(props.autoFocus, methodStop);
  const typedRef = React.useRef(null);
  const [fit, setFit] = React.useState(1);
  let t11;
  if ($[16] !== fit) {
    t11 = () => {
      const t = typedRef.current;
      const a = area.current;
      if (!t || !a) {
        return;
      }
      const room = a.getBoundingClientRect().width - 32;
      const natural = t.getComputedTextLength() / fit;
      const next = natural > room && room > 0 ? Math.floor(room / natural * 1e3) / 1e3 : 1;
      if (Math.abs(next - fit) > 1e-3) {
        setFit(next);
      }
    };
    $[16] = fit;
    $[17] = t11;
  } else {
    t11 = $[17];
  }
  let t12;
  if ($[18] !== fit || $[19] !== size || $[20] !== typed) {
    t12 = [typed, size, fit];
    $[18] = fit;
    $[19] = size;
    $[20] = typed;
    $[21] = t12;
  } else {
    t12 = $[21];
  }
  React.useLayoutEffect(t11, t12);
  let t13;
  if ($[22] !== size) {
    t13 = () => {
      const b = area.current && area.current.getBoundingClientRect();
      return b ? [Math.round(b.width), Math.round(b.height)] : size;
    };
    $[22] = size;
    $[23] = t13;
  } else {
    t13 = $[23];
  }
  const measure = t13;
  let t14;
  if ($[24] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t14 = () => {
      const b_0 = area.current && area.current.getBoundingClientRect();
      if (b_0) {
        setSize([Math.round(b_0.width), Math.round(b_0.height)]);
      }
    };
    $[24] = t14;
  } else {
    t14 = $[24];
  }
  let t15;
  if ($[25] !== method) {
    t15 = [method];
    $[25] = method;
    $[26] = t15;
  } else {
    t15 = $[26];
  }
  React.useLayoutEffect(t14, t15);
  const valueOf = _temp;
  let t16;
  if ($[27] !== method || $[28] !== size || $[29] !== strokes || $[30] !== typed) {
    t16 = valueOf(method, strokes, typed, size);
    $[27] = method;
    $[28] = size;
    $[29] = strokes;
    $[30] = typed;
    $[31] = t16;
  } else {
    t16 = $[31];
  }
  const value = t16;
  let t17;
  if ($[32] !== measure || $[33] !== props) {
    t17 = (m_1, s_0, t_1, reason) => {
      if (props.onValueChange) {
        props.onValueChange(valueOf(m_1, s_0, t_1, measure()), {
          reason
        });
      }
    };
    $[32] = measure;
    $[33] = props;
    $[34] = t17;
  } else {
    t17 = $[34];
  }
  const tell = t17;
  const want = controlled ? props.value ?? null : void 0;
  let t18;
  if ($[35] !== want) {
    const wantStrokes = want && want.method !== "type" ? strokesOf(want.svg) : [];
    t18 = want === void 0 ? "" : !want || (want.method === "type" ? !want.name.trim() : !wantStrokes.length) ? "-" : want.method === "type" ? "t:" + want.name.trim() : "d:" + JSON.stringify(wantStrokes);
    $[35] = want;
    $[36] = t18;
  } else {
    t18 = $[36];
  }
  const wantKey = t18;
  const haveKey = !value ? "-" : value.method === "type" ? "t:" + value.name : "d:" + JSON.stringify(strokes);
  let t19;
  if ($[37] !== haveKey || $[38] !== method || $[39] !== want || $[40] !== wantKey) {
    t19 = () => {
      if (want !== void 0 && !liveRef.current && wantKey !== haveKey) {
        show(want, method);
      }
    };
    $[37] = haveKey;
    $[38] = method;
    $[39] = want;
    $[40] = wantKey;
    $[41] = t19;
  } else {
    t19 = $[41];
  }
  React.useLayoutEffect(t19);
  let t20;
  if ($[42] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t20 = () => methodStop()?.focus();
    $[42] = t20;
  } else {
    t20 = $[42];
  }
  const {
    missing,
    onInvalid,
    reset: unmark
  } = useRequired(!!value, t20);
  let t21;
  if ($[43] !== controlled || $[44] !== first || $[45] !== measure || $[46] !== props || $[47] !== unmark) {
    t21 = () => {
      unmark();
      if (controlled) {
        return;
      }
      setStrokes([]);
      setTyped("");
      show(props.defaultValue, first);
      if (props.onValueChange) {
        props.onValueChange(props.defaultValue ? valueOf(props.defaultValue.method === "type" ? "type" : "draw", props.defaultValue.method === "type" ? [] : strokesOf(props.defaultValue.svg), props.defaultValue.name, measure()) : null, {
          reason: "reset"
        });
      }
    };
    $[43] = controlled;
    $[44] = first;
    $[45] = measure;
    $[46] = props;
    $[47] = unmark;
    $[48] = t21;
  } else {
    t21 = $[48];
  }
  useFormReset(root, t21, props.form);
  const pt = _temp2;
  const pointerRef = React.useRef(null);
  let t22;
  if ($[49] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t22 = () => {
      pointerRef.current = null;
      cancelDraw();
      liveRef.current = null;
      setDrawing(null);
    };
    $[49] = t22;
  } else {
    t22 = $[49];
  }
  const drop = t22;
  if ((disabled || readOnly) && drawing) {
    setDrawing(null);
  }
  let t23;
  if ($[50] !== disabled || $[51] !== readOnly) {
    t23 = (e_0) => {
      if (disabled || readOnly || e_0.pointerType === "mouse" && e_0.button !== 0) {
        return;
      }
      if (liveRef.current && pointerRef.current !== e_0.pointerId) {
        return;
      }
      pointerRef.current = e_0.pointerId;
      e_0.preventDefault();
      try {
        e_0.currentTarget.setPointerCapture(e_0.pointerId);
      } catch {
      }
      cancelDraw();
      liveRef.current = [pt(e_0, e_0.currentTarget.getBoundingClientRect())];
      setDrawing(liveRef.current.slice());
    };
    $[50] = disabled;
    $[51] = readOnly;
    $[52] = t23;
  } else {
    t23 = $[52];
  }
  const onDown = t23;
  let t24;
  if ($[53] !== disabled || $[54] !== readOnly) {
    t24 = (e_1) => {
      const s_1 = liveRef.current;
      if (!s_1 || e_1.pointerId !== pointerRef.current) {
        return;
      }
      if (disabled || readOnly) {
        drop();
        return;
      }
      const b_2 = e_1.currentTarget.getBoundingClientRect();
      const raw = typeof e_1.nativeEvent.getCoalescedEvents === "function" ? e_1.nativeEvent.getCoalescedEvents() : [];
      const list = raw.length ? raw : [e_1];
      let added = false;
      for (const ev of list) {
        const p = pt(ev, b_2);
        const q = s_1[s_1.length - 1];
        if (q && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1) {
          continue;
        }
        s_1.push(p);
        added = true;
      }
      if (added && !rafRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = 0;
          if (liveRef.current) {
            setDrawing(liveRef.current.slice());
          }
        });
      }
    };
    $[53] = disabled;
    $[54] = readOnly;
    $[55] = t24;
  } else {
    t24 = $[55];
  }
  const onMove = t24;
  let t25;
  if ($[56] !== disabled || $[57] !== measure || $[58] !== readOnly || $[59] !== strokes || $[60] !== tell || $[61] !== typed) {
    t25 = (e_2) => {
      const s_2 = liveRef.current;
      if (!s_2 || e_2.pointerId !== pointerRef.current) {
        return;
      }
      if (disabled || readOnly) {
        drop();
        return;
      }
      pointerRef.current = null;
      cancelDraw();
      liveRef.current = null;
      setDrawing(null);
      const next_0 = [...strokes, s_2];
      setSize(measure());
      setStrokes(next_0);
      tell("draw", next_0, typed, "draw");
    };
    $[56] = disabled;
    $[57] = measure;
    $[58] = readOnly;
    $[59] = strokes;
    $[60] = tell;
    $[61] = typed;
    $[62] = t25;
  } else {
    t25 = $[62];
  }
  const onUp = t25;
  let t26;
  if ($[63] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t26 = (e_3) => {
      if (!liveRef.current || e_3.pointerId !== pointerRef.current) {
        return;
      }
      drop();
    };
    $[63] = t26;
  } else {
    t26 = $[63];
  }
  const onCancel = t26;
  let t27;
  if ($[64] !== handover || $[65] !== strokes || $[66] !== tell || $[67] !== typed) {
    t27 = (e_4) => {
      const next_1 = strokes.slice(0, -1);
      if (!next_1.length) {
        handover(e_4.currentTarget, methodStop);
      }
      setStrokes(next_1);
      tell("draw", next_1, typed, "undo");
    };
    $[64] = handover;
    $[65] = strokes;
    $[66] = tell;
    $[67] = typed;
    $[68] = t27;
  } else {
    t27 = $[68];
  }
  const undo = t27;
  let t28;
  if ($[69] !== handover || $[70] !== tell || $[71] !== typed) {
    t28 = (e_5) => {
      handover(e_5.currentTarget, methodStop);
      setStrokes([]);
      tell("draw", [], typed, "clear");
    };
    $[69] = handover;
    $[70] = tell;
    $[71] = typed;
    $[72] = t28;
  } else {
    t28 = $[72];
  }
  const clear = t28;
  let t29;
  if ($[73] !== strokes || $[74] !== tell || $[75] !== typed) {
    t29 = (m_2) => {
      const next_2 = m_2 === "type" ? "type" : "draw";
      setMethod(next_2);
      tell(next_2, strokes, typed, "method");
    };
    $[73] = strokes;
    $[74] = tell;
    $[75] = typed;
    $[76] = t29;
  } else {
    t29 = $[76];
  }
  const pick = t29;
  let t30;
  if ($[77] !== drawing || $[78] !== strokes) {
    t30 = drawing ? [...strokes, drawing] : strokes;
    $[77] = drawing;
    $[78] = strokes;
    $[79] = t30;
  } else {
    t30 = $[79];
  }
  const shown = t30;
  let t31;
  if ($[80] !== method || $[81] !== shown || $[82] !== typed) {
    t31 = method === "draw" ? !shown.length : !typed.trim();
    $[80] = method;
    $[81] = shown;
    $[82] = typed;
    $[83] = t31;
  } else {
    t31 = $[83];
  }
  const empty_0 = t31;
  const invalid = own || missing;
  const errorMessage = own ? props["aria-errormessage"] : void 0;
  let t32;
  if ($[84] !== fieldLabel || $[85] !== props) {
    t32 = ariaName(props["aria-labelledby"]) || (ariaName(props["aria-label"]) ? void 0 : fieldLabel);
    $[84] = fieldLabel;
    $[85] = props;
    $[86] = t32;
  } else {
    t32 = $[86];
  }
  const labelledBy = t32;
  let t33;
  if ($[87] !== base || $[88] !== props || $[89] !== readOnly) {
    t33 = cn(!readOnly && base + "-how", props["aria-describedby"]) || void 0;
    $[87] = base;
    $[88] = props;
    $[89] = readOnly;
    $[90] = t33;
  } else {
    t33 = $[90];
  }
  const describedBy = t33;
  let t34;
  if ($[91] !== nameRef) {
    t34 = (n) => {
      root.current = n;
      delegateFocus(n, methodStop);
      nameRef(n);
    };
    $[91] = nameRef;
    $[92] = t34;
  } else {
    t34 = $[92];
  }
  const mergedRef = useMergedRef(ref, t34);
  const t35 = disabled && "srp-signature-pad--disabled";
  const t36 = readOnly && "srp-signature-pad--readonly";
  const t37 = invalid && "srp-signature-pad--invalid";
  let t38;
  if ($[93] !== props.className || $[94] !== t35 || $[95] !== t36 || $[96] !== t37) {
    t38 = cn("srp-signature-pad", t35, t36, t37, props.className);
    $[93] = props.className;
    $[94] = t35;
    $[95] = t36;
    $[96] = t37;
    $[97] = t38;
  } else {
    t38 = $[97];
  }
  const t39 = disabled ? "" : void 0;
  const t40 = readOnly ? "" : void 0;
  const t41 = invalid ? "" : void 0;
  const t42 = invalid || void 0;
  let t43;
  if ($[98] !== L.signatureDraw) {
    t43 = {
      value: "draw",
      label: L.signatureDraw
    };
    $[98] = L.signatureDraw;
    $[99] = t43;
  } else {
    t43 = $[99];
  }
  let t44;
  if ($[100] !== L.signatureType) {
    t44 = {
      value: "type",
      label: L.signatureType
    };
    $[100] = L.signatureType;
    $[101] = t44;
  } else {
    t44 = $[101];
  }
  let t45;
  if ($[102] !== t43 || $[103] !== t44) {
    t45 = [t43, t44];
    $[102] = t43;
    $[103] = t44;
    $[104] = t45;
  } else {
    t45 = $[104];
  }
  let t46;
  if ($[105] !== L.signatureMethod || $[106] !== disabled || $[107] !== errorMessage || $[108] !== method || $[109] !== pick || $[110] !== readOnly || $[111] !== t42 || $[112] !== t45) {
    t46 = /* @__PURE__ */ React.createElement(SegmentedControl, { className: "srp-signature-pad__method", size: "sm", "aria-label": L.signatureMethod, disabled, readOnly, invalid: t42, "aria-errormessage": errorMessage, "aria-describedby": errorMessage, value: method, onValueChange: pick, options: t45 });
    $[105] = L.signatureMethod;
    $[106] = disabled;
    $[107] = errorMessage;
    $[108] = method;
    $[109] = pick;
    $[110] = readOnly;
    $[111] = t42;
    $[112] = t45;
    $[113] = t46;
  } else {
    t46 = $[113];
  }
  let t47;
  if ($[114] !== L.signatureDrawHint || $[115] !== L.signatureTypeHint || $[116] !== base || $[117] !== method || $[118] !== readOnly) {
    t47 = readOnly ? null : /* @__PURE__ */ React.createElement("p", { className: "srp-signature-pad__how", id: base + "-how" }, method === "draw" ? L.signatureDrawHint : L.signatureTypeHint);
    $[114] = L.signatureDrawHint;
    $[115] = L.signatureTypeHint;
    $[116] = base;
    $[117] = method;
    $[118] = readOnly;
    $[119] = t47;
  } else {
    t47 = $[119];
  }
  let t48;
  if ($[120] !== L.signatureClear || $[121] !== L.signatureDrawn || $[122] !== L.signatureEmpty || $[123] !== L.signatureName || $[124] !== L.signatureUndo || $[125] !== base || $[126] !== clear || $[127] !== disabled || $[128] !== empty_0 || $[129] !== errorMessage || $[130] !== fit || $[131] !== invalid || $[132] !== method || $[133] !== onDown || $[134] !== onMove || $[135] !== onUp || $[136] !== props || $[137] !== readOnly || $[138] !== required || $[139] !== shown || $[140] !== strokes || $[141] !== tell || $[142] !== typed || $[143] !== undo) {
    t48 = method === "draw" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "srp-signature-pad__box" }, /* @__PURE__ */ React.createElement("svg", { ref: area, className: "srp-signature-pad__area", role: "img", "aria-label": empty_0 ? L.signatureEmpty : L.signatureDrawn, onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onCancel, onLostPointerCapture: onUp }, /* @__PURE__ */ React.createElement("g", { className: "srp-signature-pad__strokes" }, shown.map(_temp3))), /* @__PURE__ */ React.createElement("span", { className: "srp-signature-pad__line", "aria-hidden": true })), readOnly ? null : /* @__PURE__ */ React.createElement("div", { className: "srp-signature-pad__actions" }, /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "sm", disabled: disabled || !strokes.length, onClick: undo }, L.signatureUndo), /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "sm", disabled: disabled || !strokes.length, onClick: clear }, L.signatureClear))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "srp-signature-pad__label", htmlFor: base + "-name" }, L.signatureName), /* @__PURE__ */ React.createElement(Input, { id: base + "-name", className: "srp-signature-pad__input", autoComplete: "name", spellCheck: false, disabled, readOnly, invalid: invalid || void 0, "aria-errormessage": errorMessage, "aria-describedby": errorMessage, "aria-required": props["aria-required"] ?? (required || void 0), value: typed, onChange: (e_6) => {
      const was = typed;
      setTyped(e_6.target.value);
      if (e_6.target.value.trim() !== was.trim()) {
        tell("type", strokes, e_6.target.value, "type");
      }
    } }), /* @__PURE__ */ React.createElement("div", { className: "srp-signature-pad__box", "aria-hidden": true }, /* @__PURE__ */ React.createElement("svg", { ref: area, className: "srp-signature-pad__area srp-signature-pad__area--typed", role: "presentation" }, typed.trim() ? /* @__PURE__ */ React.createElement("text", { ref: typedRef, className: "srp-signature-pad__typed", x: "16", y: "68%", style: fit < 1 ? {
      fontSize: `calc(var(--text-3xl) * ${fit})`
    } : void 0 }, typed.trim()) : null), /* @__PURE__ */ React.createElement("span", { className: "srp-signature-pad__line" })));
    $[120] = L.signatureClear;
    $[121] = L.signatureDrawn;
    $[122] = L.signatureEmpty;
    $[123] = L.signatureName;
    $[124] = L.signatureUndo;
    $[125] = base;
    $[126] = clear;
    $[127] = disabled;
    $[128] = empty_0;
    $[129] = errorMessage;
    $[130] = fit;
    $[131] = invalid;
    $[132] = method;
    $[133] = onDown;
    $[134] = onMove;
    $[135] = onUp;
    $[136] = props;
    $[137] = readOnly;
    $[138] = required;
    $[139] = shown;
    $[140] = strokes;
    $[141] = tell;
    $[142] = typed;
    $[143] = undo;
    $[144] = t48;
  } else {
    t48 = $[144];
  }
  let t49;
  if ($[145] !== t46 || $[146] !== t47 || $[147] !== t48) {
    t49 = /* @__PURE__ */ React.createElement(FieldContext.Provider, { value: null }, t46, t47, t48);
    $[145] = t46;
    $[146] = t47;
    $[147] = t48;
    $[148] = t49;
  } else {
    t49 = $[148];
  }
  let t50;
  if ($[149] !== disabled || $[150] !== props.form || $[151] !== props.name || $[152] !== value) {
    t50 = props.name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: props.name, form: props.form, value: value ? value.svg : "", disabled }) : null;
    $[149] = disabled;
    $[150] = props.form;
    $[151] = props.name;
    $[152] = value;
    $[153] = t50;
  } else {
    t50 = $[153];
  }
  let t51;
  if ($[154] !== disabled || $[155] !== onInvalid || $[156] !== props.form || $[157] !== readOnly || $[158] !== required || $[159] !== value) {
    t51 = required ? /* @__PURE__ */ React.createElement("input", { key: value ? "filled" : "empty", className: "srp-signature-pad__validity", tabIndex: -1, "aria-hidden": true, required: true, defaultValue: value ? "filled" : "", disabled: disabled || readOnly, form: props.form, onInvalid }) : null;
    $[154] = disabled;
    $[155] = onInvalid;
    $[156] = props.form;
    $[157] = readOnly;
    $[158] = required;
    $[159] = value;
    $[160] = t51;
  } else {
    t51 = $[160];
  }
  let t52;
  if ($[161] !== describedBy || $[162] !== labelledBy || $[163] !== mergedRef || $[164] !== rest || $[165] !== t38 || $[166] !== t39 || $[167] !== t40 || $[168] !== t41 || $[169] !== t49 || $[170] !== t50 || $[171] !== t51) {
    t52 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: mergedRef, role: "group", "aria-labelledby": labelledBy, "aria-describedby": describedBy, className: t38, "data-disabled": t39, "data-readonly": t40, "data-invalid": t41, "data-component": "signature-pad" }, t49, t50, t51);
    $[161] = describedBy;
    $[162] = labelledBy;
    $[163] = mergedRef;
    $[164] = rest;
    $[165] = t38;
    $[166] = t39;
    $[167] = t40;
    $[168] = t41;
    $[169] = t49;
    $[170] = t50;
    $[171] = t51;
    $[172] = t52;
  } else {
    t52 = $[172];
  }
  return t52;
}
function _temp3(s_3, i) {
  return /* @__PURE__ */ React.createElement("path", { key: i, d: pathOf(s_3) });
}
function _temp2(e, b_1) {
  return [r1(Math.min(b_1.width, Math.max(0, e.clientX - b_1.left))), r1(Math.min(b_1.height, Math.max(0, e.clientY - b_1.top)))];
}
function _temp(m_0, s, t_0, wh) {
  const w = wh[0] || 600;
  const h = wh[1] || 160;
  const name = t_0.trim();
  if (m_0 === "type") {
    return name ? {
      method: m_0,
      svg: typedSvg(name, w, h),
      name
    } : null;
  }
  return s.length ? {
    method: m_0,
    svg: drawnSvg(s, w, h),
    name: ""
  } : null;
}
var SignaturePad = /* @__PURE__ */ named("SignaturePad", SignaturePadRender);
export {
  SignaturePad,
  signatureToPng
};
//# sourceMappingURL=SignaturePad.js.map
