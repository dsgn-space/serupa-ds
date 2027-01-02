"use client";

// src/components/Combobox/Combobox.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControlSize } from "../../internal/controlSize.js";
import { pressFocuses } from "../../internal/affix.js";
import { useMergedRef, useLatest, useIsoLayoutEffect, cn, domId, isInvalid, omit, oneOf, SIZES } from "../../internal/cn.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { warnOnce } from "../../internal/warn.js";
import { Icon } from "../Icon/Icon.js";
import { asIcon } from "../Icon/asIcon.js";
import { LoaderRing } from "../../internal/loaderRing.js";
import { InputAction } from "../Input/Input.js";
import { named } from "../../internal/component.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { displayNumber } from "../../internal/numbers.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { isComposing } from "../../internal/ime.js";
import { fieldName } from "../../internal/fieldName.js";
import * as icons from "../../material/builtin.js";
import { fold } from "../../internal/fold.js";
import { announce } from "../../internal/announce.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { Badge } from "../Badge/Badge.js";
import { Highlight } from "../Highlight/Highlight.js";
import { en as words } from "./labels.js";
import { en as checkboxWords } from "../Checkbox/labels.js";
import { windowBlur } from "../../internal/focus.js";
import { announcePause, typingPause } from "../../internal/timing.js";
import { useVirtual } from "../../internal/virtual.js";
import { useControllable } from "../../internal/controllable.js";
var list = (v) => Array.isArray(v) ? v : [];
var GAP = 4;
var ROW = 32 + GAP;
var isGroup = (o) => typeof o === "object" && o !== null && Array.isArray(o.options);
function toOpts(source) {
  const out = [];
  const add = (o, g, gl, off) => {
    const x = typeof o === "string" ? {
      value: o,
      label: o
    } : {
      value: String(o.value),
      label: String(o.label ?? o.value),
      description: o.description
    };
    out.push({
      ...x,
      disabled: typeof o !== "string" && !!o.disabled || !!off,
      i: out.length,
      folded: fold(x.label),
      g,
      gl
    });
  };
  (source || []).forEach((o, k) => {
    if (isGroup(o)) for (const x of o.options) add(x, k, String(o.label), o.disabled);
    else add(o);
  });
  return out;
}
var Row = /* @__PURE__ */ React.memo(function Row2(p) {
  const $ = _c(40);
  const o = p.o;
  const t0 = p.id;
  const t1 = p.slot;
  let t2;
  if ($[0] !== p.top) {
    t2 = p.top == null ? void 0 : {
      position: "absolute",
      insetInline: 0,
      top: p.top
    };
    $[0] = p.top;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const t3 = p.selected;
  const t4 = p.index + 1;
  const t5 = p.size;
  const t6 = o.disabled || void 0;
  const t7 = typeof o.description === "string" && o.description ? o.description : void 0;
  const t8 = p.active && "srp-combobox__option--active";
  const t9 = p.selected && "srp-combobox__option--selected";
  let t10;
  if ($[2] !== t8 || $[3] !== t9) {
    t10 = cn("srp-combobox__option", t8, t9);
    $[2] = t8;
    $[3] = t9;
    $[4] = t10;
  } else {
    t10 = $[4];
  }
  const t11 = p.active ? "" : void 0;
  const t12 = p.index + 1 === p.size ? "" : void 0;
  let t13;
  if ($[5] !== o.disabled || $[6] !== o.i || $[7] !== p) {
    t13 = () => {
      if (!o.disabled && !p.active) {
        p.onMove(o.i);
      }
    };
    $[5] = o.disabled;
    $[6] = o.i;
    $[7] = p;
    $[8] = t13;
  } else {
    t13 = $[8];
  }
  let t14;
  if ($[9] !== o.i || $[10] !== p) {
    t14 = () => p.onPick(o.i);
    $[9] = o.i;
    $[10] = p;
    $[11] = t14;
  } else {
    t14 = $[11];
  }
  let t15;
  if ($[12] !== o.label || $[13] !== p.query) {
    t15 = p.query ? /* @__PURE__ */ React.createElement(Highlight, { query: p.query }, o.label) : o.label;
    $[12] = o.label;
    $[13] = p.query;
    $[14] = t15;
  } else {
    t15 = $[14];
  }
  let t16;
  if ($[15] !== t15) {
    t16 = /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__label" }, t15);
    $[15] = t15;
    $[16] = t16;
  } else {
    t16 = $[16];
  }
  let t17;
  if ($[17] !== o.description) {
    t17 = o.description != null && o.description !== "" ? /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__description", "aria-hidden": typeof o.description === "string" || void 0 }, o.description) : null;
    $[17] = o.description;
    $[18] = t17;
  } else {
    t17 = $[18];
  }
  let t18;
  if ($[19] !== t16 || $[20] !== t17) {
    t18 = /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__text" }, t16, t17);
    $[19] = t16;
    $[20] = t17;
    $[21] = t18;
  } else {
    t18 = $[21];
  }
  let t19;
  if ($[22] !== p.selected) {
    t19 = p.selected ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Check, className: "srp-combobox__check" }) : null;
    $[22] = p.selected;
    $[23] = t19;
  } else {
    t19 = $[23];
  }
  let t20;
  if ($[24] !== p.id || $[25] !== p.selected || $[26] !== p.size || $[27] !== p.slot || $[28] !== t10 || $[29] !== t11 || $[30] !== t12 || $[31] !== t13 || $[32] !== t14 || $[33] !== t18 || $[34] !== t19 || $[35] !== t2 || $[36] !== t4 || $[37] !== t6 || $[38] !== t7) {
    t20 = /* @__PURE__ */ React.createElement("div", { id: t0, role: "option", "data-index": t1, style: t2, "aria-selected": t3, "aria-posinset": t4, "aria-setsize": t5, "aria-disabled": t6, "aria-description": t7, className: t10, "data-active": t11, "data-last": t12, onMouseMove: t13, onClick: t14 }, t18, t19);
    $[24] = p.id;
    $[25] = p.selected;
    $[26] = p.size;
    $[27] = p.slot;
    $[28] = t10;
    $[29] = t11;
    $[30] = t12;
    $[31] = t13;
    $[32] = t14;
    $[33] = t18;
    $[34] = t19;
    $[35] = t2;
    $[36] = t4;
    $[37] = t6;
    $[38] = t7;
    $[39] = t20;
  } else {
    t20 = $[39];
  }
  return t20;
});
function labelsOf(opts, into) {
  for (const o of opts) into.set(o.value, o.label);
  return into;
}
function ComboboxRender(t0) {
  const $ = _c(230);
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
  const nameRef = useNameCheck("Combobox", NAME_HOW.field);
  const props = useFieldControl(given);
  const fieldLabel = React.useContext(FieldContext)?.labelId;
  const sds = useSettings(words);
  const pickOne = useSettings(checkboxWords).labels.selectAtLeastOne;
  const locale = useLocale();
  const rest = omit(props, {
    size: 1,
    invalid: 1,
    startIcon: 1,
    className: 1,
    style: 1,
    options: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    onInputValueChange: 1,
    inputValue: 1,
    defaultInputValue: 1,
    filter: 1,
    clearable: 1,
    loading: 1,
    emptyText: 1,
    loadingText: 1,
    toggleLabel: 1,
    clearLabel: 1,
    name: 1,
    multiple: 1,
    loadOptions: 1,
    debounce: 1,
    open: 1,
    defaultOpen: 1,
    onOpenChange: 1,
    onCreate: 1,
    limit: 1,
    freeText: 1,
    inlineComplete: 1
  });
  const multi = props.multiple === true;
  const free = !multi && props.freeText === true;
  const inline = free && !!props.inlineComplete;
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  if (invalid) {
    rest["aria-invalid"] = true;
  }
  const base = domId("srp-cbx", React.useId());
  const [loaded, setLoaded] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const later = React.useRef(null);
  const source = props.loadOptions && loaded ? loaded : props.options;
  let t1;
  if ($[3] !== source) {
    t1 = toOpts(source);
    $[3] = source;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  const opts = t1;
  let t2;
  if ($[5] !== opts) {
    t2 = () => labelsOf(opts, /* @__PURE__ */ new Map());
    $[5] = opts;
    $[6] = t2;
  } else {
    t2 = $[6];
  }
  const [seenHeld, setSeen] = React.useState(t2);
  let seen = seenHeld;
  if (opts.some((o_0) => seenHeld.get(o_0.value) !== o_0.label)) {
    let next;
    let t310;
    if ($[7] !== opts || $[8] !== seenHeld) {
      next = labelsOf(opts, new Map(seenHeld));
      t310 = opts.some((o) => next.get(o.value) !== seenHeld.get(o.value));
      $[7] = opts;
      $[8] = seenHeld;
      $[9] = next;
      $[10] = t310;
    } else {
      next = $[9];
      t310 = $[10];
    }
    if (t310) {
      setSeen(next);
      seen = next;
    }
  }
  let t3;
  let t4;
  if ($[11] !== opts) {
    t3 = () => {
      if (process.env.NODE_ENV !== "production") {
        const had = /* @__PURE__ */ new Set();
        const twice = opts.find((o_1) => had.has(o_1.value) ? true : (had.add(o_1.value), false));
        if (twice) {
          warnOnce("combobox-duplicate-value", `Combobox: more than one option has the value "${twice.value}", so picking one shows the first one's label and marks them all as selected. Give every option its own value.`);
        }
      }
    };
    t4 = [opts];
    $[11] = opts;
    $[12] = t3;
    $[13] = t4;
  } else {
    t3 = $[12];
    t4 = $[13];
  }
  React.useEffect(t3, t4);
  const creatable = !!props.onCreate && !free;
  const loader = React.useRef({
    timer: 0,
    ctl: null,
    n: 0,
    q: null
  });
  const loadFnRef = useLatest(props.loadOptions);
  const load = (q, wait) => {
    const l = loader.current;
    const fn = loadFnRef.current;
    if (!fn) {
      return;
    }
    window.clearTimeout(l.timer);
    if (l.ctl) {
      l.ctl.abort();
    }
    l.ctl = null;
    l.q = q;
    setBusy(true);
    setFailed(false);
    const go = () => {
      const ctl = new AbortController();
      const n = l.n = l.n + 1;
      l.ctl = ctl;
      let answer;
      ;
      try {
        answer = Promise.resolve(fn(q, {
          signal: ctl.signal
        }));
      } catch (t5) {
        const err = t5;
        answer = Promise.reject(err instanceof Error ? err : new Error(String(err)));
      }
      answer.then((list$0) => {
        if (n !== l.n || ctl.signal.aborted) {
          return;
        }
        const got = Array.isArray(list$0) ? list$0 : [];
        setLoaded(got);
        setBusy(false);
        const o_2 = toOpts(got);
        const t = fold(q.trim());
        const first = t ? o_2.findIndex(_temp) : -1;
        setActive(first < 0 && t && creatable && !props.loading && !o_2.some((x_0) => x_0.folded === t) ? o_2.length : first);
      }, () => {
        if (n === l.n && !ctl.signal.aborted) {
          setFailed(true);
          setBusy(false);
        }
      });
    };
    if (wait > 0) {
      l.timer = window.setTimeout(go, wait);
    } else {
      go();
    }
  };
  let t6;
  if ($[14] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = [];
    $[14] = t6;
  } else {
    t6 = $[14];
  }
  React.useEffect(() => () => {
    const l_0 = loader.current;
    window.clearTimeout(l_0.timer);
    if (l_0.ctl) {
      l_0.ctl.abort();
    }
  }, t6);
  const pause = typeof props.debounce === "number" && props.debounce >= 0 ? props.debounce : typingPause;
  const loading = !!props.loading || busy;
  let t7;
  if ($[15] !== multi) {
    t7 = (v) => multi || typeof v !== "string" ? null : v;
    $[15] = multi;
    $[16] = t7;
  } else {
    t7 = $[16];
  }
  const one = t7;
  let t8;
  if ($[17] !== multi || $[18] !== one || $[19] !== props.defaultValue) {
    t8 = multi ? list(props.defaultValue) : one(props.defaultValue);
    $[17] = multi;
    $[18] = one;
    $[19] = props.defaultValue;
    $[20] = t8;
  } else {
    t8 = $[20];
  }
  const [held, setHeld, controlled] = useControllable(props.value, t8, "Combobox", "value");
  const value = multi ? null : one(held);
  const values = multi ? list(held) : [];
  const chosen = new Set(values);
  const selected = multi ? null : opts.find((o_3) => free ? o_3.label === value : o_3.value === value) || null;
  const pickedLabel = free ? value ?? "" : selected ? selected.label : value != null ? seen.get(value) ?? "" : "";
  const [textHeld, setOwnText] = useControllable(props.inputValue, props.defaultInputValue ?? pickedLabel, "Combobox", "inputValue");
  const text = textHeld;
  const textNowRef = useLatest(text);
  const toldRef = useLatest(props.onInputValueChange);
  let t9;
  if ($[21] !== setOwnText || $[22] !== textNowRef || $[23] !== toldRef) {
    t9 = (t_0) => {
      if (t_0 === textNowRef.current) {
        return;
      }
      setOwnText(t_0);
      textNowRef.current = t_0;
      if (toldRef.current) {
        toldRef.current(t_0);
      }
    };
    $[21] = setOwnText;
    $[22] = textNowRef;
    $[23] = toldRef;
    $[24] = t9;
  } else {
    t9 = $[24];
  }
  const setText = t9;
  const [synced, setSynced] = React.useState(null);
  let t10;
  let t11;
  if ($[25] !== synced || $[26] !== toldRef) {
    t10 = () => {
      if (synced === null) {
        return;
      }
      setSynced(null);
      if (toldRef.current) {
        toldRef.current(synced);
      }
    };
    t11 = [synced, toldRef];
    $[25] = synced;
    $[26] = toldRef;
    $[27] = t10;
    $[28] = t11;
  } else {
    t10 = $[27];
    t11 = $[28];
  }
  React.useEffect(t10, t11);
  const [typed, setTyped] = React.useState(false);
  const [openHeld, setOwnOpen] = useControllable(props.open, !!props.defaultOpen, "Combobox", "open");
  const open = !(rest.disabled || rest.readOnly) && !!openHeld;
  const openNowRef = useLatest(open);
  const askOpenRef = useLatest(props.onOpenChange);
  let t12;
  if ($[29] !== askOpenRef || $[30] !== openNowRef || $[31] !== setOwnOpen) {
    t12 = (v_0, reason) => {
      setOwnOpen(v_0);
      if (v_0 === openNowRef.current) {
        return;
      }
      openNowRef.current = v_0;
      if (askOpenRef.current) {
        askOpenRef.current(v_0, {
          reason
        });
      }
    };
    $[29] = askOpenRef;
    $[30] = openNowRef;
    $[31] = setOwnOpen;
    $[32] = t12;
  } else {
    t12 = $[32];
  }
  const setOpen = t12;
  const [active, t13] = React.useState(-1);
  const setActive = t13;
  const box = React.useRef(null);
  const input = React.useRef(null);
  let t14;
  if ($[33] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t14 = [];
    $[33] = t14;
  } else {
    t14 = $[33];
  }
  React.useEffect(() => {
    const d = input.current?.closest("dialog");
    if (!d) {
      return;
    }
    const stop = () => {
      const l_1 = loader.current;
      window.clearTimeout(l_1.timer);
      if (l_1.ctl) {
        l_1.ctl.abort();
      }
      setBusy(false);
    };
    d.addEventListener("close", stop);
    return () => d.removeEventListener("close", stop);
  }, t14);
  let t15;
  if ($[34] !== nameRef) {
    t15 = (n_0) => {
      input.current = n_0;
      nameRef(n_0);
    };
    $[34] = nameRef;
    $[35] = t15;
  } else {
    t15 = $[35];
  }
  const mergedRef = useMergedRef(ref, t15);
  const pop = React.useRef(null);
  const locked = !!rest.disabled || !!rest.readOnly;
  const showClear = !!props.clearable && (multi ? values.length > 0 : value != null) && !locked;
  const [name, setName] = React.useState("");
  let t16;
  let t17;
  if ($[36] !== showClear) {
    t16 = () => {
      if (showClear) {
        setName(fieldName(input.current));
      }
    };
    t17 = [showClear];
    $[36] = showClear;
    $[37] = t16;
    $[38] = t17;
  } else {
    t16 = $[37];
    t17 = $[38];
  }
  React.useEffect(t16, t17);
  useFormReset(input, () => {
    if (controlled) {
      return;
    }
    const v_1 = one(props.defaultValue);
    const o_4 = opts.find((x_1) => x_1.value === v_1);
    setHeld(multi ? list(props.defaultValue) : v_1);
    setText(free ? v_1 ?? "" : o_4 ? o_4.label : v_1 != null ? seen.get(v_1) ?? "" : "");
    setTyped(false);
    setOpen(false, "api");
  });
  const unpicked = !!rest.required && !multi && !free && value == null && text.trim() !== "" ? pickOne : "";
  let t18;
  let t19;
  if ($[39] !== unpicked) {
    t18 = () => {
      if (input.current) {
        input.current.setCustomValidity(unpicked);
      }
    };
    t19 = [unpicked];
    $[39] = unpicked;
    $[40] = t18;
    $[41] = t19;
  } else {
    t18 = $[40];
    t19 = $[41];
  }
  useIsoLayoutEffect(t18, t19);
  const label = pickedLabel;
  let t20;
  if ($[42] !== label || $[43] !== value) {
    t20 = [value, label];
    $[42] = label;
    $[43] = value;
    $[44] = t20;
  } else {
    t20 = $[44];
  }
  const [shownFor, setShownFor] = React.useState(t20);
  if (shownFor[0] !== value || shownFor[1] !== label) {
    setShownFor([value, label]);
    if ((!open || !typed) && label !== text) {
      setOwnText(label);
      setSynced(label);
    }
  }
  const filter = props.loadOptions ? false : props.filter;
  let t21;
  bb0: {
    if (!typed || filter === false) {
      t21 = opts;
      break bb0;
    }
    if (typeof filter === "function") {
      let t223;
      if ($[45] !== filter || $[46] !== opts || $[47] !== text) {
        let t232;
        if ($[49] !== filter || $[50] !== text) {
          t232 = (o_5) => filter({
            value: o_5.value,
            label: o_5.label
          }, text);
          $[49] = filter;
          $[50] = text;
          $[51] = t232;
        } else {
          t232 = $[51];
        }
        t223 = opts.filter(t232);
        $[45] = filter;
        $[46] = opts;
        $[47] = text;
        $[48] = t223;
      } else {
        t223 = $[48];
      }
      t21 = t223;
      break bb0;
    }
    let t222;
    if ($[52] !== opts || $[53] !== text) {
      const q_0 = fold(text.trim());
      t222 = opts.filter((o_6) => o_6.folded.includes(q_0));
      $[52] = opts;
      $[53] = text;
      $[54] = t222;
    } else {
      t222 = $[54];
    }
    t21 = t222;
  }
  const matches = t21;
  let t22;
  if ($[55] !== text) {
    t22 = text.trim();
    $[55] = text;
    $[56] = t22;
  } else {
    t22 = $[56];
  }
  const addText = t22;
  let t23;
  bb1: {
    if (!creatable || !typed || !addText || loading) {
      t23 = null;
      break bb1;
    }
    let t242;
    if ($[57] !== addText) {
      t242 = fold(addText);
      $[57] = addText;
      $[58] = t242;
    } else {
      t242 = $[58];
    }
    const t_1 = t242;
    let t252;
    if ($[59] !== addText || $[60] !== opts || $[61] !== t_1) {
      t252 = opts.some((o_7) => o_7.folded === t_1) ? null : {
        value: "",
        label: "",
        i: opts.length,
        folded: "",
        add: addText
      };
      $[59] = addText;
      $[60] = opts;
      $[61] = t_1;
      $[62] = t252;
    } else {
      t252 = $[62];
    }
    t23 = t252;
  }
  const adding = t23;
  const cap = typeof props.limit === "number" && props.limit >= 1 ? Math.floor(props.limit) : Infinity;
  const more = Math.max(0, matches.length - cap);
  let t24;
  if ($[63] !== cap || $[64] !== matches) {
    t24 = cap < matches.length ? matches.slice(0, cap) : matches;
    $[63] = cap;
    $[64] = matches;
    $[65] = t24;
  } else {
    t24 = $[65];
  }
  const few = t24;
  let t25;
  if ($[66] !== adding || $[67] !== few) {
    t25 = adding ? few.concat(adding) : few;
    $[66] = adding;
    $[67] = few;
    $[68] = t25;
  } else {
    t25 = $[68];
  }
  const shown = t25;
  let t26;
  if ($[69] !== adding || $[70] !== opts) {
    t26 = (i) => adding && i === adding.i ? adding : opts[i];
    $[69] = adding;
    $[70] = opts;
    $[71] = t26;
  } else {
    t26 = $[71];
  }
  const byIndex = t26;
  let t27;
  if ($[72] !== shown) {
    t27 = shown.filter(_temp2);
    $[72] = shown;
    $[73] = t27;
  } else {
    t27 = $[73];
  }
  const usable = t27;
  const changed = props.onValueChange;
  const commit = (v_2) => {
    if (!controlled) {
      setHeld(v_2);
    }
    if (v_2 !== value && changed) {
      changed(v_2);
    }
  };
  let t28;
  if ($[74] !== changed || $[75] !== controlled || $[76] !== setHeld) {
    t28 = (next_0, said) => {
      if (!controlled) {
        setHeld(next_0);
      }
      if (changed) {
        changed(next_0);
      }
      if (said) {
        announce(said);
      }
    };
    $[74] = changed;
    $[75] = controlled;
    $[76] = setHeld;
    $[77] = t28;
  } else {
    t28 = $[77];
  }
  const commitMany = t28;
  const labelOf = (v_3) => seen.get(v_3) ?? v_3;
  const remove = (v_4) => commitMany(values.filter((x_2) => x_2 !== v_4), sds.labels.valueRemoved(labelOf(v_4)));
  const show = (to) => {
    if (locked) {
      return;
    }
    later.current = null;
    setOpen(true, "trigger");
    if (loader.current.q !== "") {
      load("", 0);
    }
    const list_0 = opts.filter(_temp3);
    const sel = selected && !selected.disabled ? selected.i : -1;
    setActive(to === "last" ? sel >= 0 ? sel : list_0.at(-1)?.i ?? -1 : to === "first" ? sel >= 0 ? sel : list_0[0]?.i ?? -1 : sel);
  };
  const hide = (reason_0, t29) => {
    const revert = t29 === void 0 ? true : t29;
    later.current = null;
    setOpen(false, reason_0);
    setActive(-1);
    setTyped(false);
    if (revert) {
      setText(pickedLabel);
    }
  };
  const pick = (o_10, t30) => {
    const reason_1 = t30 === void 0 ? "select" : t30;
    if (o_10.disabled) {
      return;
    }
    later.current = null;
    if (free) {
      commit(o_10.label);
      setText(o_10.label);
      setOpen(false, reason_1);
      setActive(-1);
      setTyped(false);
      return;
    }
    if (o_10.add != null) {
      const made = props.onCreate ? props.onCreate(o_10.add) : void 0;
      if (typeof made !== "string") {
        hide(reason_1, !multi);
        if (multi) {
          setText("");
        }
        return;
      }
      const added = o_10.add;
      setSeen((m) => new Map(m).set(made, added));
      pick({
        value: made,
        label: added,
        i: -1,
        folded: fold(added)
      }, reason_1);
      return;
    }
    if (multi) {
      if (chosen.has(o_10.value)) {
        if (o_10.i >= 0) {
          remove(o_10.value);
        }
      } else {
        commitMany(values.concat(o_10.value), sds.labels.valueAdded(o_10.label));
      }
      setActive(o_10.i);
      setTyped(false);
      if (text) {
        setText("");
        load("", 0);
      }
      return;
    }
    commit(o_10.value);
    setText(o_10.label);
    setOpen(false, reason_1);
    setActive(-1);
    setTyped(false);
  };
  const onPaste = (e) => {
    if (rest.onPaste) {
      rest.onPaste(e);
    }
    if (!multi || e.defaultPrevented || locked) {
      return;
    }
    const pasted = e.clipboardData.getData("text");
    if (!/[,;\t\n]/.test(pasted)) {
      return;
    }
    const parts = pasted.split(/[,;\t\r\n]+/).map(_temp4).filter(Boolean);
    const next_1 = values.slice();
    const added_0 = [];
    const left = [];
    for (const t_3 of parts) {
      const f = fold(t_3);
      const o_11 = opts.find((x_3) => !x_3.disabled && x_3.add == null && (x_3.folded === f || fold(x_3.value) === f));
      if (!o_11) {
        left.push(t_3);
        continue;
      }
      if (next_1.indexOf(o_11.value) < 0) {
        next_1.push(o_11.value);
        added_0.push(o_11.label);
      }
    }
    if (!added_0.length) {
      return;
    }
    e.preventDefault();
    commitMany(next_1, sds.labels.valueAdded(added_0.join(", ")));
    setText(left.join(", "));
    if (left.length) {
      setTyped(true);
      load(left.join(", "), 0);
    }
  };
  let t31;
  if ($[78] !== opts || $[79] !== text || $[80] !== typed) {
    t31 = () => {
      const t_4 = fold(text.trim());
      const same = typed && t_4 ? opts.filter((o_12) => !o_12.disabled && o_12.folded === t_4) : [];
      return same.length === 1 ? same[0] : null;
    };
    $[78] = opts;
    $[79] = text;
    $[80] = typed;
    $[81] = t31;
  } else {
    t31 = $[81];
  }
  const exact = t31;
  const move = (by) => {
    if (!usable.length) {
      return;
    }
    const i_0 = usable.findIndex((o_13) => o_13.i === active);
    const n_1 = i_0 < 0 ? by > 0 ? 0 : usable.length - 1 : (i_0 + by + usable.length) % usable.length;
    setActive(usable[n_1]?.i ?? -1);
  };
  const page = (dir) => {
    if (!usable.length) {
      return;
    }
    const lb = listbox.current;
    const row = lb && lb.querySelector("[role=option]");
    const h = row ? row.offsetHeight : 0;
    const by_0 = h && lb ? Math.max(1, Math.floor((lb.clientHeight + GAP) / (h + GAP))) : 10;
    const i_1 = usable.findIndex((o_14) => o_14.i === active);
    const n_2 = i_1 < 0 ? dir > 0 ? 0 : usable.length - 1 : Math.min(usable.length - 1, Math.max(0, i_1 + dir * by_0));
    setActive(usable[n_2]?.i ?? -1);
  };
  const waiting = () => {
    if (!busy || !props.loadOptions || !typed || !text.trim()) {
      return false;
    }
    if (!loader.current.ctl) {
      load(text, 0);
    }
    return true;
  };
  React.useEffect(() => {
    const why = later.current;
    if (!why || busy) {
      return;
    }
    later.current = null;
    if (failed) {
      if (why === "blur") {
        hide("blur");
      }
      return;
    }
    const x_4 = exact();
    if (why === "blur") {
      if (x_4) {
        pick(x_4, "blur");
      } else {
        hide("blur");
      }
      return;
    }
    const o_15 = x_4 || usable[0];
    if (o_15) {
      pick(o_15);
    } else {
      hide("select");
    }
  });
  const complete = (el, t_5) => {
    const head = fold(t_5);
    const o_16 = inline && t_5 ? opts.find((x_5) => !x_5.disabled && x_5.folded.startsWith(head) && fold(x_5.label.slice(0, t_5.length)) === head) : void 0;
    if (!o_16 || o_16.label.length <= t_5.length) {
      return t_5;
    }
    const n_3 = t_5.length;
    t_5 = t_5 + o_16.label.slice(n_3);
    select.current = [n_3, t_5.length];
    el.value = t_5;
    el.setSelectionRange(n_3, t_5.length);
    return t_5;
  };
  const onCompositionEnd = (e_0) => {
    if (rest.onCompositionEnd) {
      rest.onCompositionEnd(e_0);
    }
    if (!free || !inline) {
      return;
    }
    const el_0 = e_0.currentTarget;
    const t_6 = complete(el_0, el_0.value);
    if (t_6 !== text) {
      commit(t_6 === "" ? null : t_6);
      setText(t_6);
    }
  };
  const onChange = (e_1) => {
    later.current = null;
    let t_7 = e_1.target.value;
    if (free) {
      const kind = e_1.nativeEvent.inputType || "";
      const composing = isComposing(e_1) || kind === "insertCompositionText";
      if (!kind.startsWith("delete") && !composing) {
        t_7 = complete(e_1.target, t_7);
      }
      commit(t_7 === "" ? null : t_7);
    }
    setText(t_7);
    setTyped(true);
    if (!locked) {
      setOpen(true, "trigger");
    }
    const q_1 = fold(t_7.trim());
    const first_0 = opts.find((o_17) => !o_17.disabled && (filter === false || (typeof filter === "function" ? filter({
      value: o_17.value,
      label: o_17.label
    }, t_7) : o_17.folded.includes(q_1))));
    setActive(free ? first_0 && first_0.label === t_7 ? first_0.i : -1 : t_7.trim() && first_0 ? first_0.i : t_7.trim() && props.onCreate && !props.loadOptions && !props.loading && !opts.some((o_18) => o_18.folded === q_1) ? opts.length : -1);
    load(t_7, pause);
  };
  const onKeyDown = (e_2) => {
    if (rest.onKeyDown) {
      rest.onKeyDown(e_2);
    }
    if (e_2.defaultPrevented || locked || isComposing(e_2)) {
      return;
    }
    if ((e_2.ctrlKey || e_2.metaKey) && /^(Arrow|Page)/.test(e_2.key)) {
      return;
    }
    if (e_2.key === "ArrowDown") {
      e_2.preventDefault();
      if (!open) {
        show(e_2.altKey ? "selected" : "first");
      } else {
        move(1);
      }
    } else {
      if (e_2.key === "ArrowUp") {
        e_2.preventDefault();
        if (!open) {
          show("last");
        } else {
          move(-1);
        }
      } else {
        if (e_2.key === "Enter" && open && waiting()) {
          e_2.preventDefault();
          later.current = "select";
        } else {
          if (e_2.key === "Enter" && open && free) {
            const o_19 = byIndex(active);
            if (o_19 && shown.includes(o_19)) {
              e_2.preventDefault();
              pick(o_19);
            } else {
              hide("select", false);
            }
          } else {
            if (e_2.key === "Enter" && open) {
              e_2.preventDefault();
              const o_20 = byIndex(active);
              if (o_20 && shown.includes(o_20)) {
                pick(o_20);
              } else {
                const x_6 = exact() || adding;
                if (x_6) {
                  pick(x_6);
                } else {
                  hide("select");
                }
              }
            } else {
              if (e_2.key === "Escape" && open) {
                e_2.preventDefault();
                e_2.stopPropagation();
                hide("escape", !free);
              } else {
                if ((e_2.key === "PageDown" || e_2.key === "PageUp") && open) {
                  e_2.preventDefault();
                  page(e_2.key === "PageDown" ? 1 : -1);
                } else {
                  if (e_2.key === "Backspace" && multi && text === "") {
                    const last = values.at(-1);
                    if (last !== void 0) {
                      remove(last);
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  };
  const onBlur = (e_3) => {
    if (rest.onBlur) {
      rest.onBlur(e_3);
    }
    if (windowBlur(e_3)) {
      return;
    }
    if (multi) {
      hide("blur");
      return;
    }
    if (free) {
      hide("blur", false);
      return;
    }
    if (waiting()) {
      later.current = "blur";
      setOpen(false, "blur");
      return;
    }
    const x_7 = exact();
    if (text.trim() === "" && value != null) {
      commit(null);
      setOpen(false, "blur");
      setActive(-1);
      setTyped(false);
      setText("");
      setShownFor([null, ""]);
    } else {
      if (x_7) {
        pick(x_7, "blur");
      } else {
        hide("blur");
      }
    }
  };
  const clear = () => {
    if (multi) {
      commitMany([]);
    } else {
      commit(null);
    }
    setText("");
    setTyped(false);
    setActive(-1);
    if (text) {
      load("", 0);
    }
    if (input.current) {
      input.current.focus();
    }
  };
  const count = usable.length - (adding ? 1 : 0);
  const empty = typeof props.emptyText === "string" ? props.emptyText : sds.labels.noResults;
  let t32;
  if ($[82] !== locale || $[83] !== more || $[84] !== sds.labels) {
    t32 = more ? sds.labels.moreResults(more, displayNumber(more, locale)) : "";
    $[82] = locale;
    $[83] = more;
    $[84] = sds.labels;
    $[85] = t32;
  } else {
    t32 = $[85];
  }
  const moreText = t32;
  let t33;
  if ($[86] !== adding || $[87] !== count || $[88] !== empty || $[89] !== failed || $[90] !== locale || $[91] !== more || $[92] !== moreText || $[93] !== sds.labels || $[94] !== shown.length) {
    t33 = failed ? sds.labels.loadFailed : shown.length === 0 ? empty : count ? sds.labels.resultsCount(count + more, displayNumber(count + more, locale)) + (moreText ? ". " + moreText : "") : adding ? sds.labels.createOption(adding.add) : moreText;
    $[86] = adding;
    $[87] = count;
    $[88] = empty;
    $[89] = failed;
    $[90] = locale;
    $[91] = more;
    $[92] = moreText;
    $[93] = sds.labels;
    $[94] = shown.length;
    $[95] = t33;
  } else {
    t33 = $[95];
  }
  const said_0 = t33;
  let t34;
  if ($[96] !== loading || $[97] !== open || $[98] !== said_0 || $[99] !== typed) {
    t34 = () => {
      if (!open || !typed || loading || !said_0) {
        return;
      }
      const t_8 = setTimeout(() => announce(said_0), announcePause);
      return () => clearTimeout(t_8);
    };
    $[96] = loading;
    $[97] = open;
    $[98] = said_0;
    $[99] = typed;
    $[100] = t34;
  } else {
    t34 = $[100];
  }
  let t35;
  if ($[101] !== loading || $[102] !== open || $[103] !== said_0 || $[104] !== text || $[105] !== typed) {
    t35 = [open, typed, loading, said_0, text];
    $[101] = loading;
    $[102] = open;
    $[103] = said_0;
    $[104] = text;
    $[105] = typed;
    $[106] = t35;
  } else {
    t35 = $[106];
  }
  React.useEffect(t34, t35);
  const openedRef = useLatest(() => {
    if (!typed && loader.current.q !== "") {
      load("", 0);
    }
  });
  let t36;
  let t37;
  if ($[107] !== open || $[108] !== openedRef) {
    t36 = () => {
      if (open) {
        openedRef.current();
      }
    };
    t37 = [open, openedRef];
    $[107] = open;
    $[108] = openedRef;
    $[109] = t36;
    $[110] = t37;
  } else {
    t36 = $[109];
    t37 = $[110];
  }
  React.useEffect(t36, t37);
  const exit = useExit(open, pop);
  const shownList = open || exit.leaving;
  let t38;
  if ($[111] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t38 = {
      placement: "bottom-start",
      offsetVar: "--srp-combobox-offset",
      matchWidth: true
    };
    $[111] = t38;
  } else {
    t38 = $[111];
  }
  useAnchoredLayer(open, pop, box, t38);
  const listbox = React.useRef(null);
  let t39;
  if ($[112] !== shown) {
    const items = [];
    const slot = [];
    let g;
    shown.forEach((o_21, n_4) => {
      if (o_21.g !== void 0 && o_21.g !== g) {
        items.push({
          n: -1,
          g: o_21.g,
          gl: o_21.gl
        });
      }
      g = o_21.g;
      slot.push(items.length);
      items.push({
        n: n_4,
        g: o_21.g,
        gl: o_21.gl
      });
    });
    t39 = {
      items,
      slot
    };
    $[112] = shown;
    $[113] = t39;
  } else {
    t39 = $[113];
  }
  const lay = t39;
  const t40 = shownList ? lay.items.length : 0;
  let t41;
  if ($[114] !== t40) {
    t41 = {
      count: t40,
      estimate: ROW
    };
    $[114] = t40;
    $[115] = t41;
  } else {
    t41 = $[115];
  }
  const win = useVirtual(t41);
  const attach = win.ref;
  const setListbox = (n_5) => {
    listbox.current = n_5;
    attach(n_5);
  };
  const at = active >= 0 ? shown.findIndex((o_22) => o_22.i === active) : -1;
  const toActiveRef = useLatest(() => {
    const s = lay.slot[at];
    if (open && s !== void 0) {
      win.scrollToIndex(s);
    }
  });
  let t42;
  if ($[116] !== toActiveRef) {
    t42 = () => toActiveRef.current();
    $[116] = toActiveRef;
    $[117] = t42;
  } else {
    t42 = $[117];
  }
  let t43;
  if ($[118] !== active || $[119] !== open || $[120] !== toActiveRef) {
    t43 = [active, open, toActiveRef];
    $[118] = active;
    $[119] = open;
    $[120] = toActiveRef;
    $[121] = t43;
  } else {
    t43 = $[121];
  }
  React.useEffect(t42, t43);
  const select = React.useRef(null);
  React.useLayoutEffect(() => {
    const r = select.current;
    const el_1 = input.current;
    select.current = null;
    if (r && el_1 && el_1.value.length >= r[1]) {
      el_1.setSelectionRange(r[0], r[1]);
    }
  });
  let t44;
  if ($[122] !== props.startIcon) {
    t44 = asIcon(props.startIcon);
    $[122] = props.startIcon;
    $[123] = t44;
  } else {
    t44 = $[123];
  }
  const left_0 = t44;
  const keep = _temp5;
  const listId = base + "-list";
  const t45 = pick;
  let t46;
  if ($[124] !== byIndex || $[125] !== t45) {
    t46 = {
      pick: t45,
      byIndex
    };
    $[124] = byIndex;
    $[125] = t45;
    $[126] = t46;
  } else {
    t46 = $[126];
  }
  const latestRef = useLatest(t46);
  const onMove = setActive;
  let t47;
  if ($[127] !== latestRef) {
    t47 = (i_2) => {
      const l_2 = latestRef.current;
      const o_23 = l_2.byIndex(i_2);
      if (o_23) {
        l_2.pick(o_23);
      }
    };
    $[127] = latestRef;
    $[128] = t47;
  } else {
    t47 = $[128];
  }
  const onPick = t47;
  const activeShown = at >= 0;
  let t48;
  if ($[129] !== filter || $[130] !== text || $[131] !== typed) {
    t48 = typed && filter === void 0 ? text.trim() : "";
    $[129] = filter;
    $[130] = text;
    $[131] = typed;
    $[132] = t48;
  } else {
    t48 = $[132];
  }
  const mark = t48;
  const row_0 = (n_6, top) => {
    let o_24 = shown[n_6];
    if (!o_24) {
      return null;
    }
    if (o_24.add != null) {
      o_24 = {
        ...o_24,
        label: sds.labels.createOption(o_24.add)
      };
    }
    return /* @__PURE__ */ React.createElement(Row, { key: o_24.add != null ? "\0add" : o_24.value, o: o_24, id: base + "-opt-" + o_24.i, index: n_6, slot: lay.slot[n_6] ?? n_6, top, active: o_24.i === active, selected: o_24.add == null && (multi ? chosen.has(o_24.value) : free ? o_24.label === value : o_24.value === value), size: shown.length, query: o_24.add != null ? "" : mark, onMove, onPick });
  };
  const rows = [];
  const inGroup = _temp6;
  if (shownList) {
    const a = lay.slot[at] ?? -1;
    const out = a >= 0 && (a < win.start || a >= win.end);
    const lone = () => inGroup("ga", shown[at]?.g, shown[at]?.gl, [row_0(at, win.offsetOf(a))]);
    if (out && a < win.start) {
      rows.push(...lone());
    }
    let seg = [];
    let g_1;
    let gl_0;
    const flush = () => {
      if (seg.length) {
        rows.push(...inGroup("g" + g_1, g_1, gl_0, seg));
      }
      seg = [];
    };
    for (let k = win.start; k < win.end; k++) {
      const it = lay.items[k];
      if (!it) {
        continue;
      }
      if (it.g !== g_1) {
        flush();
        g_1 = it.g;
        gl_0 = it.gl;
      }
      seg.push(it.n >= 0 ? row_0(it.n) : /* @__PURE__ */ React.createElement("div", { key: "h" + it.g, "data-index": k, role: "presentation", "aria-hidden": true, className: "srp-combobox__group-label" }, it.gl));
    }
    flush();
    if (out && a >= win.end) {
      rows.push(...lone());
    }
  }
  const field = /* @__PURE__ */ React.createElement("input", { ...rest, ref: mergedRef, type: "text", role: "combobox", "aria-expanded": open, "aria-controls": open ? listId : void 0, "aria-autocomplete": inline ? "both" : "list", "aria-haspopup": "listbox", "aria-activedescendant": open && activeShown ? base + "-opt-" + active : void 0, autoComplete: rest.autoComplete || "off", autoCorrect: "off", autoCapitalize: rest.autoCapitalize ?? "off", spellCheck: false, className: "srp-input__field", value: text, required: multi && values.length ? false : rest.required, "aria-required": rest["aria-required"] ?? (rest.required || void 0), onChange, onCompositionEnd, onKeyDown, onBlur, onPaste, onClick: (e_5) => {
    if (rest.onClick) {
      rest.onClick(e_5);
    }
    if (!open) {
      show("selected");
    }
  } });
  const t49 = cn("srp-input srp-combobox", multi && "srp-combobox--multiple", "srp-input--size-" + size, invalid && "srp-input--invalid", rest.disabled && "srp-input--disabled", rest.readOnly && !rest.disabled && "srp-input--readonly", props.className);
  const t50 = invalid ? "" : void 0;
  const t51 = rest.disabled ? "" : void 0;
  const t52 = rest.readOnly && !rest.disabled ? "" : void 0;
  const t53 = open ? "open" : "closed";
  let t54;
  if ($[133] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t54 = (e_6) => pressFocuses(input)(e_6);
    $[133] = t54;
  } else {
    t54 = $[133];
  }
  let t55;
  if ($[134] !== left_0) {
    t55 = left_0 != null && left_0 !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-input__icon srp-input__icon--start", "aria-hidden": true }, left_0) : null;
    $[134] = left_0;
    $[135] = t55;
  } else {
    t55 = $[135];
  }
  const t56 = multi ? /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__values" }, values.length ? /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__tags", onMouseDown: keep }, values.map((v_5) => /* @__PURE__ */ React.createElement(Badge, { key: v_5, className: "srp-combobox__tag", removeLabel: sds.labels.remove, onRemove: locked ? void 0 : () => {
    remove(v_5);
    if (input.current) {
      input.current.focus();
    }
  } }, labelOf(v_5)))) : null, field) : field;
  let t57;
  if ($[136] !== clear || $[137] !== keep || $[138] !== name || $[139] !== props.clearLabel || $[140] !== sds || $[141] !== showClear) {
    t57 = showClear ? /* @__PURE__ */ React.createElement(InputAction, { tabIndex: -1, className: "srp-combobox__button srp-combobox__clear", icon: icons.Close, label: props.clearLabel || sds.labels.clearValue(name || ""), onMouseDown: keep, onClick: clear }) : null;
    $[136] = clear;
    $[137] = keep;
    $[138] = name;
    $[139] = props.clearLabel;
    $[140] = sds;
    $[141] = showClear;
    $[142] = t57;
  } else {
    t57 = $[142];
  }
  const t58 = props.toggleLabel || sds.labels.showOptions;
  const t59 = open ? listId : void 0;
  let t60;
  if ($[143] !== hide || $[144] !== open || $[145] !== show) {
    t60 = () => {
      if (open) {
        hide("trigger");
      } else {
        show("selected");
      }
      if (input.current) {
        input.current.focus();
      }
    };
    $[143] = hide;
    $[144] = open;
    $[145] = show;
    $[146] = t60;
  } else {
    t60 = $[146];
  }
  let t61;
  if ($[147] !== keep || $[148] !== locked || $[149] !== open || $[150] !== t58 || $[151] !== t59 || $[152] !== t60) {
    t61 = /* @__PURE__ */ React.createElement(InputAction, { tabIndex: -1, className: "srp-combobox__button srp-combobox__toggle", icon: icons.ExpandMore, label: t58, "aria-expanded": open, "aria-controls": t59, disabled: locked, onMouseDown: keep, onClick: t60 });
    $[147] = keep;
    $[148] = locked;
    $[149] = open;
    $[150] = t58;
    $[151] = t59;
    $[152] = t60;
    $[153] = t61;
  } else {
    t61 = $[153];
  }
  let t62;
  if ($[154] !== t57 || $[155] !== t61) {
    t62 = /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions" }, t57, t61);
    $[154] = t57;
    $[155] = t61;
    $[156] = t62;
  } else {
    t62 = $[156];
  }
  let t63;
  if ($[157] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t63 = {
      popover: "manual"
    };
    $[157] = t63;
  } else {
    t63 = $[157];
  }
  const t64 = !open || void 0;
  const t65 = !open || void 0;
  const t66 = exit.instant ? "" : void 0;
  let t67;
  if ($[158] !== loading || $[159] !== props.loadingText || $[160] !== sds) {
    t67 = loading ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message", role: "status" }, /* @__PURE__ */ React.createElement(LoaderRing, { size: "sm" }), props.loadingText || sds.labels.loadingResults) : null;
    $[158] = loading;
    $[159] = props.loadingText;
    $[160] = sds;
    $[161] = t67;
  } else {
    t67 = $[161];
  }
  let t68;
  if ($[162] !== win.after || $[163] !== win.before) {
    t68 = win.before || win.after ? {
      "--srp-cbx-before": win.before + "px",
      "--srp-cbx-after": win.after + "px"
    } : void 0;
    $[162] = win.after;
    $[163] = win.before;
    $[164] = t68;
  } else {
    t68 = $[164];
  }
  const t69 = multi || void 0;
  const t70 = rest["aria-labelledby"] || (rest["aria-label"] ? void 0 : fieldLabel);
  const t71 = rest["aria-labelledby"] ? void 0 : rest["aria-label"];
  const t72 = shownList ? rows : null;
  let t73;
  if ($[165] !== listId || $[166] !== setListbox || $[167] !== t68 || $[168] !== t69 || $[169] !== t70 || $[170] !== t71 || $[171] !== t72) {
    t73 = /* @__PURE__ */ React.createElement("div", { ref: setListbox, id: listId, role: "listbox", className: "srp-combobox__listbox", style: t68, "aria-multiselectable": t69, "aria-labelledby": t70, "aria-label": t71 }, t72);
    $[165] = listId;
    $[166] = setListbox;
    $[167] = t68;
    $[168] = t69;
    $[169] = t70;
    $[170] = t71;
    $[171] = t72;
    $[172] = t73;
  } else {
    t73 = $[172];
  }
  let t74;
  if ($[173] !== failed || $[174] !== loading || $[175] !== more || $[176] !== moreText) {
    t74 = more && !loading && !failed ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message" }, moreText) : null;
    $[173] = failed;
    $[174] = loading;
    $[175] = more;
    $[176] = moreText;
    $[177] = t74;
  } else {
    t74 = $[177];
  }
  let t75;
  if ($[178] !== failed || $[179] !== loading || $[180] !== sds) {
    t75 = !loading && failed ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message" }, sds.labels.loadFailed) : null;
    $[178] = failed;
    $[179] = loading;
    $[180] = sds;
    $[181] = t75;
  } else {
    t75 = $[181];
  }
  let t76;
  if ($[182] !== failed || $[183] !== loading || $[184] !== props.emptyText || $[185] !== sds || $[186] !== shown) {
    t76 = !loading && !failed && shown.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message" }, props.emptyText ?? sds.labels.noResults) : null;
    $[182] = failed;
    $[183] = loading;
    $[184] = props.emptyText;
    $[185] = sds;
    $[186] = shown;
    $[187] = t76;
  } else {
    t76 = $[187];
  }
  let t77;
  if ($[188] !== keep || $[189] !== t64 || $[190] !== t65 || $[191] !== t66 || $[192] !== t67 || $[193] !== t73 || $[194] !== t74 || $[195] !== t75 || $[196] !== t76) {
    t77 = /* @__PURE__ */ React.createElement("div", { ref: pop, className: "srp-combobox__popup", ...t63, hidden: t64, inert: t65, "data-instant": t66, onMouseDown: keep }, t67, t73, t74, t75, t76);
    $[188] = keep;
    $[189] = t64;
    $[190] = t65;
    $[191] = t66;
    $[192] = t67;
    $[193] = t73;
    $[194] = t74;
    $[195] = t75;
    $[196] = t76;
    $[197] = t77;
  } else {
    t77 = $[197];
  }
  let t78;
  if ($[198] !== multi || $[199] !== props.name || $[200] !== rest.disabled || $[201] !== rest.form || $[202] !== values) {
    t78 = props.name && multi ? values.map((v_6) => /* @__PURE__ */ React.createElement("input", { key: v_6, type: "hidden", name: props.name, form: rest.form, value: v_6, disabled: rest.disabled })) : null;
    $[198] = multi;
    $[199] = props.name;
    $[200] = rest.disabled;
    $[201] = rest.form;
    $[202] = values;
    $[203] = t78;
  } else {
    t78 = $[203];
  }
  let t79;
  if ($[204] !== multi || $[205] !== props.name || $[206] !== rest.disabled || $[207] !== rest.form) {
    t79 = props.name && multi ? /* @__PURE__ */ React.createElement("input", { type: "hidden", "data-srp-list": props.name, form: rest.form, disabled: rest.disabled }) : null;
    $[204] = multi;
    $[205] = props.name;
    $[206] = rest.disabled;
    $[207] = rest.form;
    $[208] = t79;
  } else {
    t79 = $[208];
  }
  let t80;
  if ($[209] !== multi || $[210] !== props.name || $[211] !== rest.disabled || $[212] !== rest.form || $[213] !== value) {
    t80 = props.name && !multi ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: props.name, form: rest.form, value: value ?? "", disabled: rest.disabled }) : null;
    $[209] = multi;
    $[210] = props.name;
    $[211] = rest.disabled;
    $[212] = rest.form;
    $[213] = value;
    $[214] = t80;
  } else {
    t80 = $[214];
  }
  let t81;
  if ($[215] !== props.style || $[216] !== size || $[217] !== t49 || $[218] !== t50 || $[219] !== t51 || $[220] !== t52 || $[221] !== t53 || $[222] !== t55 || $[223] !== t56 || $[224] !== t62 || $[225] !== t77 || $[226] !== t78 || $[227] !== t79 || $[228] !== t80) {
    t81 = /* @__PURE__ */ React.createElement("span", { ref: box, className: t49, "data-invalid": t50, "data-disabled": t51, "data-readonly": t52, style: props.style, "data-component": "combobox", "data-size": size, "data-state": t53, onMouseDown: t54 }, t55, t56, t62, t77, t78, t79, t80);
    $[215] = props.style;
    $[216] = size;
    $[217] = t49;
    $[218] = t50;
    $[219] = t51;
    $[220] = t52;
    $[221] = t53;
    $[222] = t55;
    $[223] = t56;
    $[224] = t62;
    $[225] = t77;
    $[226] = t78;
    $[227] = t79;
    $[228] = t80;
    $[229] = t81;
  } else {
    t81 = $[229];
  }
  return t81;
}
function _temp6(key, g_0, gl, kids) {
  return g_0 === void 0 ? kids : [/* @__PURE__ */ React.createElement("div", { key, role: "group", "aria-label": gl, className: "srp-combobox__group" }, kids)];
}
function _temp5(e_4) {
  return e_4.preventDefault();
}
function _temp4(t_2) {
  return t_2.trim();
}
function _temp3(o_9) {
  return !o_9.disabled;
}
function _temp2(o_8) {
  return !o_8.disabled;
}
function _temp(x) {
  return !x.disabled;
}
var Combobox = /* @__PURE__ */ named("Combobox", ComboboxRender);
export {
  Combobox
};
//# sourceMappingURL=Combobox.js.map
